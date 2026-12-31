import * as THREE from 'three';
import { NOISE, LD_VERT_PARS, LD_VERT, LD_FRAG_PARS, LD_FRAG } from './glsl.js';

/**
 * Combat effects on one GPU particle system. Particles are written once,
 * when spawned (a ring buffer), and the shader works out where each one is
 * and how it looks from its age, so there's no per-frame work on the CPU.
 *
 * Kinds: flash (a hot, brief glow), burst (a hollow shell of gas, cooling as
 * it thins), spark (a streak along its velocity that cools as it flies),
 * shockwave (an expanding ring), bolt (a tracer round flying a straight
 * line), beam (a railgun's instant line, fading).
 *
 * In vacuum there's no smoke and nothing hangs about: explosions are a
 * flash, a thin shell of gas flying straight out, and fine glowing grit that
 * keeps going. No orange fireballs and no shock rings (there is no air).
 */
const FLASH = 0, FIRE = 1, SPARK = 2, RING = 3, BOLT = 4, BEAM = 5;

export function createFx(scene, max = 4096) {
  const uT = { value: 0 };
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const A = {};
  const attr = (name, size) => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(max * size), size);
    a.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute(name, a);
    A[name] = a;
  };
  attr('aP0', 3); attr('aVel', 3); attr('aDrift', 3); attr('aDir', 3); attr('aCol', 3); attr('aTime', 3); attr('aSize', 2); attr('aKind', 2);
  // Start everything long dead.
  A.aTime.array.fill(-1e6);
  geo.instanceCount = max;

  const mat = new THREE.ShaderMaterial({
    uniforms: { uT, uG: { value: 0 }, uPx: { value: 0.002 } },
    vertexShader: /* glsl */ `${LD_VERT_PARS}
      attribute vec3 aP0, aVel, aDrift, aDir, aCol; attribute vec3 aTime; attribute vec2 aSize, aKind;
      uniform float uT, uPx, uG;
      varying vec2 vQ; varying vec3 vCol; varying float vAge; varying float vKind; varying float vSeed; varying float vLen; varying float vFade;
      void main() {
        float age = (uT - aTime.x) / aTime.y; // 0..1 over its life
        vAge = age;
        vKind = aKind.x; vSeed = aKind.y; vCol = aCol; vQ = position.xy;
        if (age < 0.0 || age > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float t = age * aTime.y;
        // Debris and sparks slow a little (a tidy look, not physics).
        float drag = aKind.x == ${SPARK}.0 ? 0.25 : 0.0;
        float travel = drag > 0.0 ? (1.0 - exp(-drag * t)) / drag : t;
        bool beam = aKind.x == ${BEAM}.0; // (a beam does not travel: its aVel is how fast its far end moves against the near one)
        vec3 p = aP0 + (beam ? vec3(0.0) : aVel * travel) + aDrift * (uG - aTime.z); // drift: carried along with the ship or world it is at, by the game's clock (which can run fast, or stop)
        float size = mix(aSize.x, aSize.y, age);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        // Far away, a flash only a pixel or two across fades rather than sparkles.
        vFade = aKind.x == ${FLASH}.0 || aKind.x == ${FIRE}.0 || aKind.x == ${RING}.0 ? clamp(size / (uPx * -mv.z) / 4.0, 0.12, 1.0) : 1.0;
        // Rounds, beams and sparks never get thinner than about a pixel.
        if (aKind.x == ${SPARK}.0 || aKind.x == ${BOLT}.0 || aKind.x == ${BEAM}.0) size = max(size, uPx * -mv.z * (aKind.x == ${BEAM}.0 ? 2.0 : 1.3));
        vec3 dirW = aDir;
        if (aKind.x == ${SPARK}.0) dirW = -aVel * 0.035;
        if (beam) dirW += aVel * (uG - aTime.z);
        float len = length(dirW);
        vLen = len;
        if (len > 1e-5) {
          // A streak from p back along dirW, a fixed width across.
          vec4 mv2 = modelViewMatrix * vec4(p + dirW, 1.0);
          vec2 d = mv2.xy - mv.xy;
          float dl = length(d);
          vec2 ax = dl > 1e-6 ? d / dl : vec2(1.0, 0.0);
          vec2 side = vec2(-ax.y, ax.x);
          float u = position.y * 0.5 + 0.5; // 0 at the head, 1 at the tail
          vec3 base = mix(mv.xyz, mv2.xyz, u);
          // Across by the width, and past both ends by it so the caps are round.
          base.xy += side * position.x * size + ax * position.y * size;
          mv = vec4(base, 1.0);
        } else {
          mv.xy += position.xy * size;
        }
        gl_Position = projectionMatrix * mv;
        ${LD_VERT}
      }`,
    fragmentShader: /* glsl */ `${LD_FRAG_PARS}
      ${NOISE}
      varying vec2 vQ; varying vec3 vCol; varying float vAge; varying float vKind; varying float vSeed; varying float vLen; varying float vFade;
      void main() {
        ${LD_FRAG}
        if (vAge < 0.0 || vAge > 1.0) discard;
        float r = length(vQ);
        vec3 col;
        if (vKind < 0.5) {
          // Flash: hot core, soft halo, gone fast.
          float k = (exp(-r * r * 6.0) * 1.5 + exp(-r * 3.5) * 0.35) * smoothstep(1.0, 0.6, r);
          col = vCol * k * pow(abs(1.0 - vAge), 2.0);
        } else if (vKind < 1.5) {
          // A burst in vacuum: a shell of gas and grit flying straight out, so it is drawn as a hollow ball, brightest
          // where you look along its skin, torn into fingers that keep their direction. It thins and cools; it never billows.
          if (r > 1.0) discard;
          float z = sqrt(1.0 - r * r), skin = min(0.32 / max(z, 0.16), 1.6);
          vec3 n = vec3(vQ, z), o = vec3(vSeed * 37.0);
          float fine = snoise(n * 9.0 + o), a = 0.0;
          for (int k = 0; k < 2; k++) { n.z = k == 0 ? z : -z; a += pow(clamp(0.46 + 0.4 * snoise(n * 5.0 + o) + 0.38 * snoise(n * 16.0 - o), 0.0, 1.0), 3.2); }
          float core = exp(-r * r * 26.0) * pow(1.0 - vAge, 6.0) * 2.0;
          float dens = a * skin * (1.0 - smoothstep(0.55 + 0.3 * fine, 1.0, r)) * pow(1.0 - vAge, 3.2);
          float temp = (1.0 - vAge) * (1.0 - vAge);
          vec3 ramp = mix(vec3(0.2, 0.19, 0.2), vec3(1.0, 0.7, 0.42), smoothstep(0.02, 0.4, temp));
          ramp = mix(ramp, vec3(1.0, 0.95, 0.88), smoothstep(0.35, 0.8, temp));
          col = vCol * (ramp * dens * 0.75 + vec3(1.0, 0.94, 0.84) * core);
        } else if (vKind < 2.5) {
          // Spark: a thin hot streak, cooling.
          float tail = vQ.y * 0.5 + 0.5, k = exp(-vQ.x * vQ.x * (4.0 + 14.0 * tail)) * pow(1.0 - tail, 1.6) * smoothstep(-1.0, -0.9, vQ.y); // (sharp at the head, drawn out behind)
          vec3 hot = mix(vCol, vec3(1.0, 0.95, 0.85), 1.0 - vAge);
          col = hot * k * pow(1.0 - vAge, 1.4) * 3.2;
        } else if (vKind < 3.5) {
          // Shockwave: a thin bright ring.
          float k = exp(-pow(abs((r - 0.85) / 0.06), 2.0));
          col = vCol * k * pow(max(1.0 - vAge, 0.0), 1.5);
        } else if (vKind < 4.5) {
          // Tracer round: a short bright dash with a hotter head.
          float across = exp(-vQ.x * vQ.x * 3.0);
          float along = smoothstep(1.0, 0.2, vQ.y) * smoothstep(-1.0, -0.85, vQ.y);
          float head = exp(-pow(abs((vQ.y + 0.8) / 0.2), 2.0));
          col = (vCol * along + vec3(1.0, 0.95, 0.9) * head * 1.5) * across * 1.6;
        } else {
          // Railgun beam: a white-hot core in a coloured sheath, fading fast.
          float core = exp(-vQ.x * vQ.x * 30.0);
          float sheath = exp(-vQ.x * vQ.x * 3.0);
          float fade = pow(abs(1.0 - vAge), 2.0);
          col = (vec3(1.0) * core * 4.0 + vCol * sheath * 1.2) * fade * smoothstep(1.0, 0.85, abs(vQ.y));
        }
        gl_FragColor = vec4(col * vFade, 1.0);
      }`,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide, // streaks can face either way
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  scene.add(mesh);

  let next = 0;
  const org = new THREE.Vector3(); // particles are placed from here: near the camera, so they are exact however far out the fight is
  let dirty = false;
  const c = new THREE.Color();
  /** Spawn one particle. */
  function emit(kind, p, vel, dir, color, life, s0, s1, delay = 0, intensity = 1) {
    const i = next;
    next = (next + 1) % max;
    A.aP0.setXYZ(i, p.x - org.x, p.y - org.y, p.z - org.z);
    A.aVel.setXYZ(i, vel ? vel.x : 0, vel ? vel.y : 0, vel ? vel.z : 0);
    A.aDrift.setXYZ(i, drift.x, drift.y, drift.z);
    A.aDir.setXYZ(i, dir ? dir.x : 0, dir ? dir.y : 0, dir ? dir.z : 0);
    c.set(color).multiplyScalar(intensity);
    A.aCol.setXYZ(i, c.r, c.g, c.b);
    A.aTime.setXYZ(i, uT.value + delay, life, mat.uniforms.uG.value);
    A.aSize.setXY(i, s0, s1);
    A.aKind.setXY(i, kind, Math.random());
    dirty = true;
  }
  const v = new THREE.Vector3();
  const d = new THREE.Vector3();
  // Explosions and hits at a world drift with it (set per world by the view).
  const drift = new THREE.Vector3();
  const rnd = () => v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();

  return {
    uT,
    drift,
    /** Keep the origin near the view, taking whatever is still alight along. */
    centre(o) {
      if (o.distanceToSquared(org) < 250000) return;
      const a = A.aP0.array, dx = o.x - org.x, dy = o.y - org.y, dz = o.z - org.z;
      for (let i = 0; i < a.length; i += 3) { a[i] -= dx; a[i + 1] -= dy; a[i + 2] -= dz; }
      org.copy(o); mesh.position.copy(o); dirty = true;
    },
    /** The game's clock, for this frame: set before anything is added. */
    clock(g) { mat.uniforms.uG.value = g; },
    update(t, px) {
      uT.value = t;
      if (px) mat.uniforms.uPx.value = px;
      if (dirty) {
        for (const k in A) A[k].needsUpdate = true;
        dirty = false;
      }
    },
    /** Something blowing up at p, `scale` ~ 1 for a ship: a white flash, a shell of gas, and grit that flies on. */
    explosion(p, scale = 1) {
      emit(FLASH, p, null, null, '#ffffff', 0.1, 0.15 * scale, 0.5 * scale, 0, 3);
      emit(FLASH, p, null, null, '#ffdcb0', 0.4, 0.2 * scale, 0.4 * scale, 0.03, 0.9);
      emit(FIRE, p, null, null, '#ffffff', 0.8 + Math.random() * 0.3, 0.08 * scale, 1.25 * scale, 0, 0.8);
      emit(FIRE, d.copy(p).add(rnd().multiplyScalar(0.12 * scale)), rnd().multiplyScalar(0.25 * scale), null, '#ffe9cf', 0.5, 0.05 * scale, 0.6 * scale, 0.07, 0.8);
      // Most of the grit is fine and quick; a few pieces are slow, and glow longest.
      for (let k = 0; k < 40; k++) { const q = Math.random(); emit(SPARK, p, rnd().multiplyScalar((0.5 + 4.2 * q * q) * scale), null, k % 5 ? '#ffb066' : '#fff0d8', 0.5 + Math.random() * 1.3 * (1.2 - q), (0.0015 + 0.0025 * (1 - q)) * scale, 0.001 * scale, 0, 2.2); }
      for (let k = 0; k < 7; k++) emit(FLASH, p, rnd().multiplyScalar((0.15 + Math.random() * 0.5) * scale), null, '#ffc49a', 1.4 + Math.random() * 1.8, 0.006 * scale, 0.003 * scale, 0.05, 2.4);
    },
    /** A round hitting something: a spit of sparks. */
    impact(p, color, big = false) {
      emit(FLASH, p, null, null, color, 0.15, 0.1, big ? 0.6 : 0.35, 0, 1.6);
      for (let k = 0; k < (big ? 10 : 5); k++) emit(SPARK, p, rnd().multiplyScalar(1.5 + Math.random() * 3), null, '#ffd8a8', 0.25 + Math.random() * 0.3, 0.008, 0.004, 0, 2.5);
    },
    /** Point defence swatting a round. */
    intercept(p) { emit(FLASH, p, null, null, '#dff4ff', 0.12, 0.05, 0.3, 0, 3); },
    /** A tracer or slug from a toward b, arriving after `life` seconds. */
    bolt(a, b, color, life, tail, width, delay = 0) {
      d.subVectors(b, a);
      const vel = v.copy(d).divideScalar(life);
      const dir = d.clone().normalize().multiplyScalar(-tail);
      emit(BOLT, a, vel, dir, color, life, width, width, delay, 1.6);
    },
    /** A railgun shot: the whole line at once, fading. `from` is the shooter's speed: each end stays with its own ship. */
    beam(a, b, color, life, k, from) {
      d.subVectors(b, a);
      emit(BEAM, b, v.copy(from).sub(drift), d.clone().negate(), color, life, 0.03 * k, 0.014 * k, 0, 1.4);
    },
    /** Gas or fire streaming out of a hole in a hull: p on the hull, dir (unit) out of it, size about the ship's width. */
    vent(p, dir, size, hot) {
      v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.5).add(dir).multiplyScalar(size * (1 + Math.random() * 1.4));
      if (hot) {
        emit(FLASH, p, v, null, '#ffb27a', 0.3 + Math.random() * 0.3, size * 0.07, size * 0.4, 0, 0.55);
        if (Math.random() < 0.3) emit(SPARK, p, v.multiplyScalar(1.6), null, '#ff9a40', 0.4 + Math.random() * 0.5, size * 0.014, size * 0.008, 0, 2.5);
      } else emit(FLASH, p, v, null, '#a9c4d8', 0.5 + Math.random() * 0.3, size * 0.06, size * 0.45, 0, 0.16);
    },
    /** A rail firing: a hard flash at the muzzle and a short spray along the shot. */
    muzzle(p, dir, size) {
      emit(FLASH, p, null, null, '#cfe4ff', 0.12, size * 0.5, size * 1.6, 0, 2.2);
      for (let k = 0; k < 5; k++) emit(SPARK, p, v.copy(dir).multiplyScalar(4 + Math.random() * 5).add(d.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(1.6)), null, '#bcd8ff', 0.12 + Math.random() * 0.14, size * 0.016, size * 0.008, 0, 2);
    },
    /** A slug striking plate: metal thrown back the way it came. */
    strike(p, from, size) {
      emit(FLASH, p, null, null, '#ffe2b8', 0.2, size * 0.25, size * 1.1, 0, 2.2);
      emit(FIRE, p, v.copy(from).multiplyScalar(size * 0.8), null, '#ffffff', 0.6, size * 0.1, size * 1.0, 0.01, 0.9);
      for (let k = 0; k < 26; k++) emit(SPARK, p, v.copy(from).multiplyScalar(1 + Math.random() * 3).add(d.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(3.2)).multiplyScalar(size * 1.5), null, '#ffb060', 0.35 + Math.random() * 0.7, size * 0.008, size * 0.005, 0, 3);
    },
    /** An expanding ring (a capture, say). */
    ring(p, color, size, life = 1.2) { emit(RING, p, null, null, color, life, size * 0.3, size, 0, 1.5); },
  };
}

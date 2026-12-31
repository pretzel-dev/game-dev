import * as THREE from 'three';
import { singleHull, bakedHullMaterial } from './ships.js';
import { whenModel, sized } from './models.js';
import { stationMesh } from './stations.js';
import { BARE_WORLDS } from './structures.js';
import { NOISE, LD_VERT_PARS, LD_VERT, LD_FRAG_PARS, LD_FRAG } from './glsl.js';

/**
 * What stands at the capitals of the new powers: things on the scale of a city, so that coming in on one feels like it.
 * Modelled in Blender in the game's own units (tools/blender/union_station.py), each with a far version for when it is small.
 */

/** Plating repeats per unit: small plates make a big hull. */
const PLATE_D = 9;

/** A hull that swaps to its far version by itself (the renderer sees to it). `far`: how far off that is. */
function twoLevels(near, away, mat, uT, far) {
  const lod = new THREE.LOD(), hulls = [near, away].map((g) => {
    const m = singleHull(sized(g, 1, PLATE_D), uT);
    m.material = mat;
    m.computeBoundingSphere(); m.frustumCulled = true;
    return m;
  });
  lod.addLevel(hulls[0], 0); lod.addLevel(hulls[1], far, 0.05);
  lod.userData.set = (...a) => { for (const m of hulls) m.userData.set(...a); };
  return lod;
}

/**
 * The Deepwell Union's home. The old home station stands in until the file is here. `stationMesh` made the
 * mesh everything else hangs from (what is built there goes on its axis), so that stays and its hull is hidden.
 */
export function unionStation(size, uT) {
  const root = new THREE.Group(), stand = stationMesh(size * 0.8, 1, uT);
  root.add(stand);
  let last = ['#6a7080', 1, false], parts = [stand];
  root.userData.spin = 0.004;
  root.userData.set = (...a) => { last = a; for (const p of parts) p.userData.set(...a); };
  whenModel('union', (m) => {
    const mat = bakedHullMaterial(uT, m.bake);
    const yard = twoLevels(m.parts[0], m.parts[2], mat, uT, 34), band = twoLevels(m.parts[1], m.parts[3], mat, uT, 34);
    stand.removeFromParent();
    root.add(yard, band);
    band.userData.spin = 0.03; // (a turn in three and a half minutes)
    root.userData.rotor = band;
    parts = [yard, band];
    root.userData.set(...last);
  });
  return root;
}

/**
 * Mirrors: they show the black sky, the world below in pieces, the laser head, and the sun when it catches them.
 * Everything is worked out in the camera's space, on the processor, so it holds at true scale.
 */
function mirrorMaterial(world, tone) {
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uWorld: { value: new THREE.Vector4() }, uSun: { value: new THREE.Vector3() }, uHead: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uTone: { value: tone }, uLit: { value: 1 }, uOn: { value: 1 } },
    vertexShader: `${LD_VERT_PARS}
      varying vec3 vP, vN;
      void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p;
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      uniform vec4 uWorld; uniform vec3 uSun, uHead, uUp, uTone; uniform float uLit, uOn;
      varying vec3 vP, vN;
      ${NOISE}
      void main() {
        ${LD_FRAG}
        vec3 n = normalize(vN), e = normalize(vP), sun = normalize(uSun - vP);
        if (!gl_FrontFacing) {
          float d = max(dot(-n, sun), 0.0) * uLit;
          gl_FragColor = vec4(vec3(0.05, 0.055, 0.06) * (0.2 + d), 1.0);
          return;
        }
        vec3 r = reflect(e, n);
        float g = 1.0 - max(dot(-e, n), 0.0);
        vec3 c = vec3(0.003, 0.005, 0.009) + uTone * 0.012 * smoothstep(-0.6, 0.9, dot(r, uUp));
        // the world below, seen in the mirror
        vec3 o = vP - uWorld.xyz;
        float b = dot(o, r), k = b * b - dot(o, o) + uWorld.w * uWorld.w;
        float miss = sqrt(max(dot(o, o) - b * b, 0.0)) / uWorld.w;
        if (b < 0.0) {
          if (k > 0.0) {
            vec3 q = normalize(o + r * (-b - sqrt(k)));
            float day = smoothstep(-0.1, 0.5, dot(q, normalize(uSun - uWorld.xyz)));
            float cloud = smoothstep(0.0, 0.6, snoise(q * 2.6) + 0.5 * snoise(q * 6.5));
            c = mix(uTone, vec3(0.8, 0.84, 0.88), cloud) * day * 0.85 + 0.003;
          } else c += vec3(0.25, 0.45, 0.8) * exp(-(miss - 1.0) * 26.0) * 0.6 * smoothstep(-0.2, 0.4, dot(normalize(o + r * -b), normalize(uSun - uWorld.xyz)));
        }
        // the sun, sharp, with a little spill from the film's flaws
        float s = max(dot(r, sun), 0.0);
        c += vec3(1.0, 0.96, 0.9) * uLit * (3.5 * smoothstep(0.9993, 0.9998, s) + 0.5 * pow(s, 700.0) + 0.07 * pow(s, 24.0));
        c += vec3(0.5, 0.75, 1.0) * uOn * 0.5 * smoothstep(0.9988, 0.9996, dot(r, normalize(uHead - vP)));
        c += vec3(0.05, 0.06, 0.075) * uLit * max(dot(n, sun), 0.0);
        gl_FragColor = vec4(c * mix(0.9, 1.0, g), 1.0);
      }`,
  });
  return m;
}

const UP = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), mv = new THREE.Vector3();

/**
 * Beside the world and above it, a quarter turn from the sun: in the same view as the world, in side light, and
 * north of the band where ships park (their orbits lean up to 0.45 of a radian) and works circle.
 */
function beside(g, p, out, up) {
  const a = Math.atan2(-p.x, -p.z) + 1.75;
  g.position.set(Math.sin(a) * out, up, Math.cos(a) * out);
}

/**
 * The League's mirrors, facing the sun: small fields strung out along one leaning orbit, each about a tenth as
 * wide as the world. (One field nearly the world's width made the world look like a toy; the owner found it comical.)
 * For each: how far round from the sun, how high above the ships' band (radians), and its size against the others.
 */
const FIELDS = [[0.72, 0.5, 0.85], [1.28, 0.62, 1], [1.95, 0.72, 0.9], [2.75, 0.66, 1]];
const FIELD_SIZE = 0.042; // a field's scale for each unit of the world's radius

function mirrorField(b, uT) {
  const g = new THREE.Group(), mat = mirrorMaterial(b.size, new THREE.Color(b.biome === 'ocean' ? '#0b3a5e' : '#1d4a58'));
  const fields = FIELDS.map(([round, high, k]) => { const f = new THREE.Group(); f.scale.setScalar(FIELD_SIZE * b.size * k); f.userData = { round, high }; g.add(f); return f; });
  whenModel('mirrors', (m) => {
    const hull = bakedHullMaterial(uT, m.bake), away = 30 * FIELD_SIZE * b.size;
    for (const f of fields) {
      const lod = new THREE.LOD();
      f.userData.frame = twoLevels(m.parts[0], m.parts[2], hull, uT, away);
      [m.parts[1], m.parts[3]].forEach((p, i) => {
        const o = new THREE.Mesh(p, mat);
        o.onBeforeRender = (r, sc, cam) => {
          const u = mat.uniforms, V = cam.matrixWorldInverse;
          g.parent.getWorldPosition(mv).applyMatrix4(V); u.uWorld.value.set(mv.x, mv.y, mv.z, b.size);
          u.uSun.value.set(0, 0, 0).applyMatrix4(V);
          u.uHead.value.set(0, 0, 2.2).applyMatrix4(f.matrixWorld).applyMatrix4(V);
          u.uUp.value.copy(UP).transformDirection(V);
          mat.uniformsNeedUpdate = true;
        };
        lod.addLevel(o, i ? away : 0, i ? 0.05 : 0);
      });
      f.add(f.userData.frame, lod);
    }
  });
  g.userData.update = (p, color, sun, on) => {
    const a0 = Math.atan2(-p.x, -p.z), R = b.size * 2;
    // Square to the sun, leaning back a little toward the world they light.
    dir.set(-p.x, -p.y, -p.z).normalize().addScaledVector(UP, -0.25).normalize();
    for (const f of fields) {
      const { round, high, frame } = f.userData, a = a0 + round;
      f.position.set(Math.sin(a) * Math.cos(high) * R, Math.sin(high) * R, Math.cos(a) * Math.cos(high) * R);
      f.quaternion.setFromUnitVectors(AHEAD, dir);
      frame?.userData.set(color, sun, on);
    }
    mat.uniforms.uLit.value = sun; mat.uniforms.uOn.value = on ? 1 : 0;
  };
  return g;
}
const AHEAD = new THREE.Vector3(0, 0, 1);

/** The Vigil's listening tower, standing beside its world, its back to the sun and its curtains to the dark. */
function listeningTower(b, uT) {
  const g = new THREE.Group();
  let hull = null;
  whenModel('tower', (m) => {
    for (const q of m.parts) if (!q.userData.black) { // (painted black: the shader's hulls are pale)
      const a = q.attributes.tint, k = q.attributes.kind;
      for (let i = 0; i < a.count; i++) if (k.getX(i) < 3) a.setX(i, a.getX(i) * 0.4);
      q.userData.black = true;
    }
    hull = twoLevels(m.parts[0], m.parts[1], bakedHullMaterial(uT, m.bake), uT, 10);
    hull.rotation.x = -Math.PI / 2; // (modelled lying along z)
    g.add(hull);
  });
  g.scale.setScalar(b.size * 0.13); // (about a third of the world's height: any more and the world looks small)
  g.userData.update = (p, color, sun, on) => {
    beside(g, p, b.size * 1.4, b.size * 1.1);
    g.rotation.y = Math.atan2(p.x, p.z);
    hull?.userData.set(color, sun, on);
  };
  return g;
}

const LANDMARKS = { mirror: mirrorField, vigil: listeningTower };

/** The landmark at a capital, or null. It stays with the world it was made for, and goes dark if that is lost. */
export function landmark(game, b, uT) {
  const make = !BARE_WORLDS && b.home && b.owner >= 0 && b.kind === 'planet' && LANDMARKS[game.factions[b.owner]];
  if (!make) return null;
  const g = make(b, uT), owner = b.owner;
  g.visible = false;
  /** `px`: how big the world is on screen. */
  g.userData.step = (p, px, color, sun, now) => {
    g.visible = px > 9;
    if (g.visible) g.userData.update(p, color, sun, b.home && b.owner === owner && !(b.stun > now));
  };
  return g;
}

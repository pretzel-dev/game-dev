// How the comet looks (its path is in ../comet.js): a dark lump of ice, the haze round it, and two tails. The blue one
// is gas, blown straight away from the star; the pale one is dust, which lags behind and curves. Both grow as it nears the star.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, cometOf } from '../sim.js';
import { cometAt, cometPath } from '../comet.js';
import { NOISE, LD_VERT_PARS, LD_VERT, LD_FRAG_PARS, LD_FRAG } from './glsl.js';

const N = 40, ACROSS = 10; // points along a tail, and strips across it (a tail that widens fast shows its triangles with only one)
const JETS = [[0.5, 0.3, 0.2, 1], [-0.45, 0.55, -0.1, 0.7], [0.1, -0.5, 0.6, 0.8], [-0.2, 0.05, -0.75, 0.55], [0.8, -0.1, -0.3, 0.6], [-0.7, -0.2, 0.4, 0.85], [0.15, 0.8, 0.3, 0.5], [0.3, -0.7, -0.4, 0.6], [-0.3, 0.3, 0.7, 0.9]]; // where gas breaks out of it, and how hard
const SIZE = 0.5, GRAINS = 420;

// ---- The solid part: two lumps that once drifted together, joined at a narrow neck, dark as coal, with ice in the neck and the pits.
const hash = (x, y, z, k) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683) ^ Math.imul(k, 974634777); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise3(x, y, z, k) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), mix = (a, b, t) => a + (b - a) * t, h = (i, j, l) => hash(X + i, Y + j, Z + l, k);
  return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v), mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w) * 2 - 1;
}
/** How far out the ground is in a direction, and how much bare ice shows there. */
function ground(seed) {
  const r = rng(seed * 31 + 7), k = seed % 997, pits = [];
  for (let i = 0; i < 16; i++) { const z = r() * 2 - 1, a = r() * Math.PI * 2, q = Math.sqrt(1 - z * z); pits.push([q * Math.cos(a), z, q * Math.sin(a), 0.1 + r() * 0.2, r()]); }
  const lobes = [[-0.4 - r() * 0.08, 0.04, 0.02, 0.6 + r() * 0.06], [0.46 + r() * 0.08, -0.08, 0.06, 0.5 + r() * 0.05]];
  return (x, y, z) => {
    let out = [0, 0];
    lobes.forEach(([a, b, c, R], i) => { const d = x * a + y * b * 1.0 + z * c; out[i] = d + Math.sqrt(Math.max(0.01, d * d - (a * a + b * b + c * c) + R * R)); });
    const [p, q] = out, s = 0.09, m = Math.max(p, q), h = s * Math.log(Math.exp((p - m) / s) + Math.exp((q - m) / s)) + m, neck = Math.exp(-(((p - q) / 0.16) ** 2));
    const X = x * h, Y = y * h, Z = z * h;
    let t = noise3(X * 1.3 + 9, Y * 1.3, Z * 1.3, k + 5) * 0.2 + noise3(X * 2.4, Y * 2.4, Z * 2.4, k) * 0.11 + noise3(X * 5, Y * 5, Z * 5, k + 1) * 0.034, ice = neck * 0.6;
    const step = noise3(X * 3.3, Y * 3.3, Z * 3.3, k + 2) * 5; t += (Math.floor(step) + Math.min(1, (step - Math.floor(step)) * 3.5)) * 0.012; // (ledges)
    t += (1 - Math.abs(noise3(X * 11, Y * 11, Z * 11, k + 3))) * 0.018 + noise3(X * 24, Y * 24, Z * 24, k + 4) * 0.008;
    for (const [a, b, c, w, e] of pits) { const d = Math.acos(Math.min(1, x * a + y * b + z * c)) / w; if (d < 1.25) { const f = d < 0.72 ? 1 : d < 1 ? 1 - (d - 0.72) / 0.28 : 0; t -= f * w * 0.32; if (d > 1) t += (1.25 - d) * w * 0.12; if (e > 0.45) ice += f * (0.62 + 0.5 * noise3(X * 7, Y * 7, Z * 7, k + 6)); } }
    return [h + t - neck * 0.05, Math.min(1, ice)];
  };
}
function nucleus(seed) {
  const geo = mergeVertices(new THREE.IcosahedronGeometry(1, 44).deleteAttribute('uv').deleteAttribute('normal'), 1e-5), P = geo.attributes.position, ice = new Float32Array(P.count), at = ground(seed), v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const [h, c] = at(v.x, v.y, v.z); ice[i] = c; v.multiplyScalar(h * SIZE); P.setXYZ(i, v.x, v.y, v.z); }
  geo.setAttribute('ice', new THREE.BufferAttribute(ice, 1)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { uSun: { value: new THREE.Vector3() }, uHeat: { value: 1 } },
    vertexShader: `${LD_VERT_PARS}
      attribute float ice; varying vec3 vP, vO, vN, vV; varying float vI;
      void main() { vP = position / ${SIZE.toFixed(2)}; vO = normal; vN = normalMatrix * normal; vI = ice; vec4 p = modelViewMatrix * vec4(position, 1.0); vV = p.xyz; gl_Position = projectionMatrix * p;
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      uniform vec3 uSun; uniform float uHeat; uniform mat3 normalMatrix; varying vec3 vP, vO, vN, vV; varying float vI;
      ${NOISE}
      float bump(vec3 p) { return snoise(p * 11.0) * 0.016 + snoise(p * 29.0 + 3.0) * 0.007; }
      void main() {
        ${LD_FRAG}
        float n1 = snoise(vP * 9.0), n2 = snoise(vP * 27.0 + 3.0), n3 = snoise(vP * 70.0), fine = 1.0 - smoothstep(0.004, 0.02, length(fwidth(vP)));
        // Bumps too small for the mesh: how the ground rises to each side.
        float e = 0.012, h0 = bump(vP);
        vec3 O = normalize(vO), g = (vec3(bump(vP + vec3(e, 0, 0)), bump(vP + vec3(0, e, 0)), bump(vP + vec3(0, 0, e))) - h0) / e;
        vec3 N = normalize(normalMatrix * normalize(O - (g - O * dot(g, O)) * 0.9));
        vec3 V = normalize(-vV);
        float ndl = dot(N, uSun), lit = smoothstep(-0.02, 0.12, ndl) * max(ndl, 0.0), smoothN = dot(normalize(vN), uSun);
        lit *= smoothstep(-0.12, 0.1, smoothN);
        float frost = smoothstep(0.5, 0.78, vI + n1 * 0.3 + n2 * 0.2), dusty = 0.5 + 0.5 * snoise(vP * 3.0 + 8.0);
        vec3 crust = mix(vec3(0.12, 0.105, 0.09), vec3(0.25, 0.225, 0.2), dusty) * (0.8 + 0.22 * n2 + 0.16 * n3 * fine);
        vec3 c = mix(crust, vec3(0.74, 0.84, 0.92) * (0.88 + 0.12 * n2), frost * 0.85);
        vec3 light = vec3(1.0, 0.97, 0.92) * lit * 3.4 + vec3(0.1, 0.15, 0.17) * (0.35 + 0.65 * smoothstep(-0.9, 0.6, smoothN)) * (0.5 + 0.5 * uHeat);
        // Gas lifting off the ground, brightest seen edge-on over the warm side.
        float rim = pow(1.0 - max(dot(normalize(vN), V), 0.0), 3.0);
        gl_FragColor = vec4(c * light + vec3(0.55, 0.78, 0.86) * rim * smoothstep(-0.4, 0.5, smoothN) * 0.3 * uHeat, 1.0);
      }`,
  }));
  m.userData.at = at;
  return m;
}
/** The glow of its own gas round it, seen from close to: behind the solid part, stronger toward the star. */
function shroud() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uR: { value: 5 }, uA: { value: 0 }, uTo: { value: new THREE.Vector2() }, uT: { value: 0 } },
    vertexShader: `${LD_VERT_PARS}
      uniform float uR; varying vec2 vQ;
      void main() { vQ = position.xy; vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); p.xy += position.xy * uR; gl_Position = projectionMatrix * p;
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      uniform float uA, uT; uniform vec2 uTo; varying vec2 vQ;
      ${NOISE}
      void main() {
        ${LD_FRAG}
        float r = length(vQ); if (r > 1.0) discard;
        float s = dot(vQ / max(r, 1e-3), uTo), wisp = 0.8 + 0.2 * snoise(vec3(vQ / max(r, 0.05) * 2.2, r * 3.0 - uT * 0.05));
        float h = exp(-r * 7.5) * pow(1.0 - r, 1.2) * (0.62 + 0.38 * s) * wisp;
        gl_FragColor = vec4(mix(vec3(0.42, 0.56, 0.64), vec3(0.95, 0.96, 0.94), exp(-r * 8.0)) * h * uA, 1.0);
      }`,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  }));
  m.frustumCulled = false; m.renderOrder = -1;
  return m;
}
/** Grains of dust and ice lifted off by the gas and carried away from the star. */
function grains() {
  const r = rng(77), at = [], k = [];
  for (let i = 0; i < GRAINS; i++) { const z = r() * 2 - 1, a = r() * Math.PI * 2, q = Math.sqrt(1 - z * z); at.push(q * Math.cos(a), z, q * Math.sin(a)); k.push(r(), r()); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geo.setAttribute('k', new THREE.Float32BufferAttribute(k, 2));
  const m = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uAway: { value: new THREE.Vector3() }, uA: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `${LD_VERT_PARS}
      attribute vec2 k; uniform float uT, uPx; uniform vec3 uAway; varying float vA;
      void main() {
        float f = fract(k.x + uT * (0.012 + 0.02 * k.y));
        vec3 d = normalize(position - uAway * 0.7), p = d * (0.4 + f * 2.6) + uAway * f * f * 3.4;
        vA = smoothstep(0.0, 0.08, f) * (1.0 - f) * (0.4 + 0.6 * k.y);
        vec4 q = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * q; gl_PointSize = clamp((0.6 + k.y * 1.4) * uPx * 4.0 / max(-q.z, 0.4), 1.0, 4.0 * uPx);
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      uniform float uA; varying float vA;
      void main() {
        ${LD_FRAG}
        float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
        gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * vA * uA * (1.0 - r * r), 1.0);
      }`,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  }));
  m.frustumCulled = false; m.renderOrder = 1;
  return m;
}

/** A ribbon turned to the camera. Its points are worked out on the processor in the camera's own space: at true scale the graphics card cannot hold them. */
function ribbon(kind) {
  const at = [], idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j <= ACROSS; j++) { at.push(i, (j / ACROSS) * 2 - 1, 0); if (i < N - 1 && j < ACROSS) { const k = i * (ACROSS + 1) + j, n = k + ACROSS + 1; idx.push(k, k + 1, n, k + 1, n + 1, n); } }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    defines: kind === 1 ? { DUST: 1 } : kind === 2 ? { JET: 1 } : {},
    uniforms: { uP: { value: Array.from({ length: N }, () => new THREE.Vector3()) }, uW: { value: new THREE.Vector2() }, uA: { value: 0 }, uFlow: { value: 0 } },
    vertexShader: `${LD_VERT_PARS}
      uniform vec3 uP[${N}]; uniform vec2 uW; varying vec2 vU;
      void main() {
        int i = int(position.x + 0.5);
        float u = position.x / ${(N - 1).toFixed(1)};
        vec3 p = uP[i], d = uP[min(i + 1, ${N - 1})] - uP[max(i - 1, 0)], s = cross(d, p);
        s /= max(length(s), 1e-6);
        vU = vec2(u, position.y);
        gl_Position = projectionMatrix * vec4(p + s * position.y * mix(uW.x, uW.y, pow(u, 0.8)), 1.0);
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      uniform float uA, uFlow; varying vec2 vU;
      ${NOISE}
      void main() {
        ${LD_FRAG}
        float u = vU.x, a = abs(vU.y);
        #ifdef JET
          float x = vU.y * (1.0 + 0.25 * snoise(vec3(u * 5.0 - uFlow * 9.0, vU.y, 2.0)));
          vec3 c = vec3(0.86, 0.94, 1.0) * exp(-x * x * 5.0) * (1.0 - smoothstep(0.7, 1.0, a)) * exp(-u * 4.0) * (1.0 - smoothstep(0.5, 1.0, u)) * (0.75 + 0.25 * snoise(vec3(vU.y * 4.0, u * 6.0 - uFlow * 12.0, 5.0)));
        #elif defined(DUST)
          float across = pow(max(1.0 - a, 0.0), 1.5) * mix(1.0, 0.75 + 0.25 * vU.y, u);
          float bands = 0.9 + 0.1 * snoise(vec3(vU.y * 5.0 + u * 2.0, u * 1.5, 3.0));
          float along = exp(-u * 3.4) * (1.0 - smoothstep(0.55, 1.0, u));
          vec3 c = vec3(1.0, 0.93, 0.83) * across * bands * along;
        #else
          float x = vU.y + 0.1 * snoise(vec3(u * 3.0 - uFlow, 0.0, 7.0)) * u;
          float fil = 0.5 + 0.5 * snoise(vec3(x * 6.0, u * 2.2 - uFlow, 1.0));
          fil = 0.45 + 0.55 * fil * (0.6 + 0.4 * snoise(vec3(x * 15.0, u * 5.0 - uFlow * 2.0, 4.0)));
          float across = exp(-x * x * 7.0) * (1.0 - smoothstep(0.8, 1.0, a));
          float along = exp(-u * 2.6) * (1.0 - smoothstep(0.6, 1.0, u));
          vec3 c = vec3(0.34, 0.6, 1.0) * across * fil * along;
        #endif
        gl_FragColor = vec4(c * uA, 1.0);
      }`,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false; m.renderOrder = -1;
  return m;
}
/** The haze round the head: bright in the middle, and never smaller than a star on screen. */
function haze() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uR: { value: 1 }, uA: { value: 0 }, uCore: { value: 0 } },
    vertexShader: `${LD_VERT_PARS}
      uniform float uR; varying vec2 vQ;
      void main() { vQ = position.xy; vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); p.xy += position.xy * uR; gl_Position = projectionMatrix * p;
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      uniform float uA, uCore; varying vec2 vQ;
      void main() {
        ${LD_FRAG}
        float r = length(vQ); if (r > 1.0) discard;
        float h = 0.05 / (r + 0.05) * pow(1.0 - r, 1.8);
        gl_FragColor = vec4((mix(vec3(0.5, 0.85, 0.8), vec3(1.0, 0.95, 0.86), exp(-r * 7.0)) * h + vec3(1.0, 0.96, 0.9) * uCore * exp(-r * r * 900.0)) * uA, 1.0);
      }`,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  }));
  m.frustumCulled = false; m.renderOrder = 1;
  return m;
}

export function createComet(scene) {
  const jets = JETS.map(() => ribbon(2));
  const gas = ribbon(0), dust = ribbon(1), head = haze(), shell = shroud(), dirt = grains(), group = new THREE.Group();
  const pos = new THREE.Vector3(), away = new THREE.Vector3(), back = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Quaternion(), dir = new THREE.Vector3();
  let rock = null, path = null, body = null;
  group.add(gas, dust, head, shell, dirt, ...jets); scene.add(group);
  return {
    pos,
    get name() { return path ? path.name : ''; },
    /** Its solid part, in the game's units: far too small to see until the view comes in on it. */
    get size() { return SIZE; },
    build(game) {
      path = cometPath(game);
      body = cometOf(game);
      if (rock) { rock.removeFromParent(); rock.geometry.dispose(); rock.material.dispose(); rock = null; } // (made when first seen from near: see update)
    },
    update(game, now, camera, t, h) {
      const c = cometAt(game, now), au = path.au;
      pos.set(c.x, c.y, c.z);
      head.position.copy(pos);
      const d = camera.position.distanceTo(pos), px = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * d) / h; // (units to a pixel, out there)
      if (!rock && d < 200) { rock = nucleus(game.seed || 1); group.add(rock); }
      if (rock) { rock.visible = d < 200; rock.position.copy(pos); rock.rotation.set(t * 0.013, t * 0.021, 0.3); rock.updateMatrixWorld(); }
      // How hard the star is boiling it: by the square of the distance, as the light goes.
      const heat = Math.min(3.2, (au / c.r) ** 2) * (body && body.ice <= 0 ? 0.35 : 1), up = THREE.MathUtils.smoothstep(heat, 0.05, 0.8);
      const coma = Math.max(3, au * 0.0009) * (0.6 + 0.4 * heat);
      head.material.uniforms.uR.value = Math.max(coma, 26 * px);
      // (inside the haze it thins out, or it would hide what you came to see)
      head.material.uniforms.uA.value = (0.3 + 0.45 * up) * THREE.MathUtils.smoothstep(d, coma * 0.3, coma * 4);
      head.material.uniforms.uCore.value = THREE.MathUtils.smoothstep(d, coma * 3, coma * 12) * 1.6;
      away.copy(pos).normalize(); back.set(-c.vx, -c.vy, -c.vz).normalize();
      back.addScaledVector(away, -back.dot(away)); // (only the part across: how far it lags)
      const inv = q.copy(camera.quaternion).invert(), L = au * (0.1 + 0.34 * up) , slow = Math.min(1, Math.sqrt((2 * path.gm) / c.r) / Math.sqrt((2 * path.gm) / au));
      const lay = (m, len, bend, w0, w1, a) => {
        const u = m.material.uniforms;
        m.visible = a > 0.004;
        for (let i = 0; i < N; i++) {
          const s = (i / (N - 1)) ** 1.7; // (closer together near the head)
          p.copy(pos).addScaledVector(away, len * s * (1 - bend * 0.25 * s)).addScaledVector(back, len * bend * s * s * slow).sub(camera.position).applyQuaternion(inv);
          u.uP.value[i].copy(p);
        }
        u.uW.value.set(w0, w1); u.uA.value = a; u.uFlow.value = t * 0.012;
      };
      const near = THREE.MathUtils.smoothstep(d, coma * 3, coma * 12);
      lay(gas, L, 0.05, coma * 0.5, L * 0.045, 0.5 * up * near);
      lay(dust, L * 0.7, 0.6, coma * 0.6, L * 0.115, 0.5 * up * near);
      // Close to: jets from the side the star is warming, turning with it and bending away from the light.
      const close = 1 - THREE.MathUtils.smoothstep(d, 25, 60), warm = Math.min(1, 0.3 + heat * 0.4);
      shell.visible = dirt.visible = close > 0.01;
      if (close > 0.01) {
        p.copy(away).negate().applyQuaternion(inv);
        if (rock) { rock.material.uniforms.uSun.value.copy(p); rock.material.uniforms.uHeat.value = warm; }
        shell.position.copy(pos); shell.material.uniforms.uTo.value.set(p.x, p.y); shell.material.uniforms.uA.value = 0.5 * warm * close; shell.material.uniforms.uT.value = t;
        dirt.position.copy(pos); dirt.material.uniforms.uAway.value.copy(away); dirt.material.uniforms.uT.value = t; dirt.material.uniforms.uA.value = 0.9 * warm * close * (1 - THREE.MathUtils.smoothstep(d, 8, 22)); dirt.material.uniforms.uPx.value = h / 844;
      }
      jets.forEach((m, k) => {
        if (!rock || close < 0.01) { m.visible = false; return; }
        const [x, y, z, s0] = JETS[k], u = m.material.uniforms;
        dir.set(x, y, z).normalize(); const r0 = rock.userData.at(dir.x, dir.y, dir.z)[0] * SIZE - 0.03; dir.applyQuaternion(rock.quaternion);
        const lit = THREE.MathUtils.smoothstep(-dir.dot(away), -0.15, 0.7), a = 0.42 * lit * s0 * close * warm;
        m.visible = a > 0.004; if (!m.visible) return;
        for (let i = 0; i < N; i++) {
          const s = i / (N - 1), len = 3.2 * s0;
          p.copy(pos).addScaledVector(dir, r0 + len * s).addScaledVector(away, len * 0.55 * s * s).sub(camera.position).applyQuaternion(inv);
          u.uP.value[i].copy(p);
        }
        u.uW.value.set(0.02, 0.6 * s0); u.uA.value = a; u.uFlow.value = t * 0.03;
      });
    },
  };
}

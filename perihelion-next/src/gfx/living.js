import { BARE_WORLDS } from './structures.js';
import * as THREE from 'three';
import { NOISE, LD_VERT_PARS, LD_VERT, LD_FRAG_PARS, LD_FRAG } from './glsl.js';

/**
 * Small signs of life on and round worlds, for when the view is close: aurora round the night-side poles, lightning
 * inside cloud, city lights that follow what is built, and small craft going about a world that is held.
 * Scenery only, worked out from the clocks alone (nothing is remembered but the lights easing up and down).
 */

/** A steady pseudo-random number, 0 to 1, from up to three numbers. */
const hash = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const smooth = THREE.MathUtils.smoothstep;
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), q1 = new THREE.Quaternion(), m1 = new THREE.Matrix4();
const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

// ---- Aurora ----------------------------------------------------------------------

/** Two thin curtains round each pole, wandering slowly: dim from above, brighter where they are seen edge-on at the limb. */
function auroraMesh(b, look) {
  const N = 300, M = 5, pos = [], idx = [];
  for (const pole of [1, -1]) for (const layer of [0, 1, 2]) { // (2: the soft glow lying under them)
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) pos.push((i / N) * Math.PI * 2, j / M, pole * (1 + layer));
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = base + i * (M + 1) + j; idx.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); // (angle round the pole, height, which curtain)
  geo.setIndex(idx);
  const giant = look.kind === 3;
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uT: { value: 0 }, uR: { value: b.size }, uSeed: { value: hash(b.id, 3) * 40 }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uK: { value: 1 },
      uTall: { value: giant ? 0.02 : 0.034 },
      uLow: { value: giant ? new THREE.Vector3(0.16, 0.34, 0.75) : new THREE.Vector3(0.17, 0.82, 0.42) },
      uHigh: { value: giant ? new THREE.Vector3(0.42, 0.2, 0.7) : new THREE.Vector3(0.36, 0.16, 0.62) },
    },
    vertexShader: `${LD_VERT_PARS}
      uniform float uT, uR, uSeed, uTall; uniform vec3 uSun;
      varying float vA, vH, vL, vP, vNight, vEdge;
      void main() {
        float a = position.x, pole = sign(position.z), layer = abs(position.z) - 1.0, flat_ = step(1.5, layer);
        float q = a + uSeed + (flat_ > 0.5 ? 0.0 : layer * 0.35) + pole;
        // The oval wanders and folds a little.
        float fold = 0.035 * sin(q * 2.0 + uT * 0.011) + 0.02 * sin(q * 5.0 - uT * 0.017) + (0.0045 * sin(q * 13.0 + uT * 0.04) + 0.002 * sin(q * 29.0 - uT * 0.07)) * (1.0 - flat_);
        float slope = 0.07 * cos(q * 2.0 + uT * 0.011) + 0.10 * cos(q * 5.0 - uT * 0.017) + 0.058 * cos(q * 13.0 + uT * 0.04) + 0.058 * cos(q * 29.0 - uT * 0.07);
        float th = 0.33 + fold + (flat_ > 0.5 ? (position.y - 0.36) * 0.17 : layer * 0.04);
        vec3 d = vec3(sin(th) * cos(a), cos(th) * pole, sin(th) * sin(a));
        float tall = uTall * (0.75 + 0.35 * sin(q * 3.0 + 1.0) + 0.2 * sin(q * 11.0));
        vec4 mv = modelViewMatrix * vec4(d * uR * (1.007 + tall * position.y * (1.0 - flat_)), 1.0);
        // How edge-on the curtain is: its face looks along the world, away from the pole, turned by the folds.
        vec3 out1 = vec3(cos(th) * cos(a), -sin(th) * pole, cos(th) * sin(a)), along = vec3(-sin(a), 0.0, cos(a));
        vec3 n = normalize(normalMatrix * normalize(out1 - along * slope / sin(th)));
        vEdge = flat_ > 0.5 ? 1.0 : 1.0 / (abs(dot(n, normalize(mv.xyz))) + 0.38);
        // From overhead a curtain is only a line: let the soft glow under it carry it instead.
        vEdge *= flat_ > 0.5 ? 1.0 : smoothstep(0.3, 0.8, 1.0 - abs(dot(normalize(normalMatrix * d), normalize(mv.xyz))));
        vNight = smoothstep(0.02, -0.4, dot(d, uSun));
        vA = a; vH = position.y; vL = layer; vP = pole;
        gl_Position = projectionMatrix * mv;
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      uniform float uT, uSeed, uK; uniform vec3 uLow, uHigh;
      varying float vA, vH, vL, vP, vNight, vEdge;
      ${NOISE}
      void main() {
        ${LD_FRAG}
        if (vNight <= 0.0) discard;
        vec2 c = vec2(cos(vA), sin(vA));
        // Long arcs with gaps, and fine upright rays in them.
        float arc = smoothstep(-0.55, 0.6, snoise(vec3(c * 1.6, uSeed + vP * 5.0 + uT * 0.006)));
        if (vL > 1.5) {
          float w = smoothstep(0.0, 0.38, vH) * pow(1.0 - vH, 1.6) * 1.9, m = 0.62 + 0.25 * snoise(vec3(c * 14.0, uSeed + uT * 0.02)) + 0.16 * snoise(vec3(c * 48.0, uSeed + uT * 0.04));
          gl_FragColor = vec4(uLow * w * m * arc * vNight * uK * 0.3, 1.0);
          return;
        }
        float ray = 0.55 + 0.45 * snoise(vec3(c * 26.0, uSeed + vL * 9.0 + uT * 0.03));
        ray *= 0.75 + 0.25 * snoise(vec3(c * 95.0, vL + uT * 0.05));
        float foot = smoothstep(0.0, 0.10, vH), top = pow(1.0 - vH, mix(2.6, 1.3, clamp(ray, 0.0, 1.0)));
        vec3 col = mix(uLow, uHigh, smoothstep(0.12, 0.7, vH));
        gl_FragColor = vec4(col * arc * ray * foot * top * vNight * vEdge * uK, 1.0);
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false; m.renderOrder = 2;
  return m;
}

// ---- Lightning -------------------------------------------------------------------

const CELLS = 22, BEAT = 1.7; // storm cells on a world; at most one new flash starts in each beat (seconds)
/** The flash showing now on a world, in the turning world's own frame: `out` is where, and how bright (w). */
function lightning(b, giant, t, out) {
  out.w = 0;
  const T = t / BEAT + hash(b.id, 1) * 9, n = Math.floor(T), x = (T - n) * BEAT;
  if (hash(n, b.id, 2) > 0.62) return;
  const at = x - hash(n, b.id, 5) * 0.9;
  if (at < 0 || at > 0.75) return;
  // Two to four strokes, each a sharp rise and a softer fall.
  let k = 0;
  const strokes = 2 + Math.floor(hash(n, b.id, 6) * 3);
  for (let i = 0; i < strokes; i++) { const s = at - i * (0.09 + 0.08 * hash(n, i, 7)); if (s >= 0) k += Math.exp(-s * 16) * (0.5 + 0.5 * hash(n, i, 8)); }
  if (k < 0.01) return;
  const c = Math.floor(hash(n, b.id, 9) * CELLS), lo = hash(c, b.id, 10) * Math.PI * 2, side = c % 2 ? 1 : -1;
  const la = giant ? side * (0.25 + hash(c, b.id, 11) * 0.55) : c % 3 ? (hash(c, b.id, 11) - 0.5) * 0.3 : side * (0.7 + hash(c, b.id, 12) * 0.25);
  out.set(Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo), Math.min(1.3, k));
}

// ---- Small craft -----------------------------------------------------------------

const CRAFT = 13, LONG = 0.03; // how many, and how long each is (a corvette is about eight times that)

function craftGeo() {
  const parts = [], add = (g, kind) => { g = g.toNonIndexed(); g.deleteAttribute('uv'); g.setAttribute('kind', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(kind), 1)); parts.push(g); };
  add(new THREE.CylinderGeometry(0.09, 0.13, 0.26, 8).rotateX(Math.PI / 2).translate(0, 0, 0.36), 0); // cabin
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 5).rotateX(Math.PI / 2).translate(0, 0, -0.05), 0.4); // spine
  for (const [x, y] of [[1, 0], [-0.5, 0.87], [-0.5, -0.87]]) add(new THREE.CapsuleGeometry(0.075, 0.24, 3, 7).rotateX(Math.PI / 2).translate(x * 0.12, y * 0.12, -0.04), 0.1); // tanks
  add(new THREE.CylinderGeometry(0.05, 0.1, 0.14, 7).rotateX(Math.PI / 2).translate(0, 0, -0.44), 0.7); // bell
  add(new THREE.BoxGeometry(0.62, 0.008, 0.16).translate(0, 0, 0.12), 0.75); // panels
  add(new THREE.BoxGeometry(0.1, 0.05, 0.03).translate(0, 0.05, 0.49), 2); // cabin windows
  const n = parts.reduce((s, g) => s + g.attributes.position.count, 0), out = new THREE.InstancedBufferGeometry();
  for (const [name, size] of [['position', 3], ['normal', 3], ['kind', 1]]) {
    const a = new Float32Array(n * size); let at = 0;
    for (const g of parts) { a.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(a, size));
  }
  return out;
}

function createCraft() {
  const root = new THREE.Group();
  const lit = new THREE.InstancedBufferAttribute(new Float32Array(CRAFT), 1);
  const hullGeo = craftGeo(); hullGeo.setAttribute('lit', lit);
  const uSun = { value: new THREE.Vector3() }, uWorld = { value: 0 };
  const hulls = new THREE.InstancedMesh(hullGeo, new THREE.ShaderMaterial({
    uniforms: { uSun, uWorld },
    vertexShader: `${LD_VERT_PARS}
      attribute float kind, lit; uniform vec3 uSun; uniform float uWorld; varying vec3 vN, vD; varying float vK, vS;
      void main() { vK = kind; vS = lit;
        // Light thrown back by the day side of the world under it.
        vec3 up = normalize(normalMatrix * instanceMatrix[3].xyz); vD = -up * uWorld * smoothstep(-0.1, 0.8, dot(up, uSun));
        vN = normalMatrix * (mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * (instanceMatrix * vec4(position, 1.0));
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      uniform vec3 uSun; varying vec3 vN, vD; varying float vK, vS;
      void main() {
        ${LD_FRAG}
        if (vK > 1.5) { gl_FragColor = vec4(1.3, 0.95, 0.6, 1.0); return; }
        gl_FragColor = vec4(vec3(0.78, 0.77, 0.74) * (1.0 - vK) * (max(dot(normalize(vN), uSun), 0.0) * vS * 1.25 + max(dot(normalize(vN), vD), 0.0) + 0.03), 1.0);
      }`,
  }), CRAFT);
  // The drive: a short thread of light behind it, never thinner than about a pixel.
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const aP = new THREE.InstancedBufferAttribute(new Float32Array(CRAFT * 4), 4), aD = new THREE.InstancedBufferAttribute(new Float32Array(CRAFT * 3), 3);
  g.setAttribute('aP', aP); g.setAttribute('aD', aD); // (place and strength; way it points, as long as it is)
  const uPx = { value: 0.002 };
  const jets = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uPx },
    vertexShader: `${LD_VERT_PARS}
      attribute vec4 aP; attribute vec3 aD; uniform float uPx; varying vec2 vQ; varying float vB;
      void main() {
        vec4 a = modelViewMatrix * vec4(aP.xyz, 1.0), b = modelViewMatrix * vec4(aP.xyz + aD, 1.0);
        vec3 s = normalize(cross(b.xyz - a.xyz, a.xyz) + vec3(1e-9));
        float w = max(length(aD) * (0.03 + 0.035 * position.y), uPx * -a.z * 1.1);
        vQ = position.xy; vB = aP.w;
        vec4 p = mix(a, b, position.y); p.xyz += s * position.x * w;
        gl_Position = projectionMatrix * p;
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      varying vec2 vQ; varying float vB;
      void main() {
        ${LD_FRAG}
        float f = pow(1.0 - vQ.y, 3.0) * (exp(-vQ.x * vQ.x * 5.0) - 0.0067);
        gl_FragColor = vec4(vec3(0.62, 0.8, 1.0) * f * vB * 1.5, 1.0);
      }`,
  }));
  hulls.frustumCulled = jets.frustumCulled = false; jets.renderOrder = 2;
  root.add(hulls, jets);
  g.instanceCount = 0;
  return { root, hulls, jets, lit, aP, aD, uSun, uWorld, uPx };
}

/** How far along a hop is, for `u` of its time: a burn, a long coast, a burn to stop. */
const BURN = 0.16;
const hop = (u) => (u < BURN ? (u * u) / (2 * BURN) : u > 1 - BURN ? 1 - BURN - ((1 - u) * (1 - u)) / (2 * BURN) : u - BURN / 2) / (1 - BURN);

/**
 * Where craft go round a world, in its frame. Even stops are at something (a landmark, the station, the works in
 * orbit); odd ones are an orbit or the ground. `ground` ones turn with the world, and the craft is lost in the air there.
 */
function stops(v, bodyPos, bodies) {
  const b = v.b, R = b.size, p = bodyPos[b.id], hubs = [], rest = [];
  const spot = (r, i, high) => { const a = hash(b.id, i, 20) * 6.283, h = (hash(b.id, i, 21) - 0.5) * high; return new THREE.Vector3(Math.cos(a) * Math.cos(h) * r, Math.sin(h) * r, Math.sin(a) * Math.cos(h) * r); };
  if (v.mark) { v.mark.updateMatrix(); const kids = v.mark.children.filter((c) => c.isGroup && c.position.lengthSq() > 0.01); for (const c of kids.length ? kids : [v.mark]) hubs.push({ p: kids.length ? c.position.clone().applyMatrix4(v.mark.matrix) : v.mark.position.clone() }); }
  if (b.kind === 'station') {
    for (let i = 0; i < 4; i++) hubs.push({ p: spot(R * 0.95, i, 1.2) });
    const q = bodyPos[b.parent], d = v1.set(q.x - p.x, q.y - p.y, q.z - p.z).normalize();
    for (let i = 0; i < 3; i++) rest.push({ p: d.clone().multiplyScalar(R * 5.5).add(spot(R * 1.4, i + 9, 1)), gone: true });
  } else {
    for (const c of bodies) if (c.parent === b.id && c.kind === 'station' && c.owner === b.owner && c.r < R * 9) { const q = bodyPos[c.id]; hubs.push({ p: new THREE.Vector3(q.x - p.x, q.y - p.y + c.size * 0.6, q.z - p.z) }); }
    if (hubs.length < 2) for (let i = 0; i < 2; i++) hubs.push({ p: spot(R * 1.62, i, 0.7) });
    for (let i = 0; i < 6; i++) rest.push({ p: spot(R * 1.003, i + 30, 1.5), ground: true, gone: true });
  }
  for (let i = 0; i < 4; i++) rest.push({ p: spot(R * (b.kind === 'station' ? 2.1 : 1.38), i + 50, 0.8) });
  return { hubs, rest };
}

// ---- All of it -------------------------------------------------------------------

export function createLiving() {
  const craft = createCraft();
  let near = null, nearSr = 0, lit = [];
  const from = new THREE.Vector3(), to = new THREE.Vector3(), pos = new THREE.Vector3(), nose = new THREE.Vector3();

  function reset() { for (const m of lit) { m.geometry.dispose(); m.material.dispose(); } lit = []; craft.root.removeFromParent(); near = null; }

  /** One world, each frame. `c`: { t (the wall clock), dt, high, flare }. */
  function world(v, c) {
    const b = v.b, look = v.look, u = v.body.material?.uniforms;
    // City lights follow what is built (a capital has its own millions).
    if (u?.uCity) {
      const built = b.owner < 0 ? 0 : Math.min(1.7, (b.home ? 0.6 : 0.14) + b.structures.reduce((n, s) => n + (s.left > 0 ? 0 : s.level * (s.type === 'habitat' ? 0.3 : 0.15)), 0));
      u.uCity.value = v.lights === undefined ? built : u.uCity.value + (built - u.uCity.value) * Math.min(1, c.dt * 0.5);
      v.lights = built;
    }
    if (look) {
      const giant = look.kind === 3, far = v.sr < 26 || !v.on;
      if (look.atmo && look.atmoK > 0.5) {
        if (!v.aurora && !far && c.high) { v.aurora = auroraMesh(b, look); lit.push(v.aurora); v.aurora.rotation.z = v.body.rotation.z; v.g.add(v.aurora); }
        if (v.aurora) {
          v.aurora.visible = !far && c.high;
          if (v.aurora.visible) {
            const a = v.aurora.material.uniforms;
            a.uT.value = c.t; a.uK.value = 0.2 * smooth(v.sr, 26, 70) * (c.flare ? 2.6 : 1);
            a.uSun.value.copy(v.g.position).negate().normalize().applyQuaternion(q1.copy(v.aurora.quaternion).invert());
          }
        }
      }
      // Living worlds flash in their cloud deck, giants and thick air in the ground they are drawn with.
      const cl = look.clouds ? v.body.getObjectByName('clouds') : null, w = cl ? cl.material.uniforms.uBolt : u?.uBolt;
      if (w && (cl || giant || look.type === 2)) { if (far || !c.high) w.value.w = 0; else lightning(b, giant, c.t, w.value); }
    }
    if (b.owner >= 0 && !b.blockaded && b.kind !== 'asteroid' && v.sr > nearSr) { near = v; nearSr = v.sr; }
  }

  /** The small craft, round the nearest held world. `now` is the game's clock: they stop when it does. */
  function finish(now, c, bodyPos, bodies, sunlit) {
    const v = near, sr = nearSr, r = craft;
    near = null; nearSr = 0;
    const least = v && v.b.kind === 'station' ? 40 : 95;
    if (!v || sr < least || (BARE_WORLDS && v.b.kind !== 'station')) { // (between buildings that are not there, they were only specks)
      r.root.visible = false; return; }
    if (r.root.parent !== v.g) v.g.add(r.root);
    r.root.visible = true;
    const b = v.b, R = b.size, P = bodyPos[b.id], ppu = sr / R, { hubs, rest } = stops(v, bodyPos, bodies);
    const n = c.high ? Math.min(CRAFT, b.home ? CRAFT : 5 + b.structures.length * 2) : 5, shown = smooth(sr, least, least * 1.6);
    const place = (i, k, out) => {
      const list = k & 1 ? rest : hubs, s = list[Math.floor(hash(i, k, b.id + 40) * list.length)];
      out.copy(s.p);
      if (s.ground) out.applyQuaternion(v.body.quaternion);
      return s;
    };
    const lie = R * (b.kind === 'station' ? 0.7 : 0.16);
    const path = (x, out) => { // round the world, never through it
      const a = from.length(), z = to.length(), ang = from.angleTo(to), s = Math.sin(ang);
      if (s < 0.02) out.copy(from).lerp(to, x); else out.copy(from).multiplyScalar(Math.sin((1 - x) * ang) / s / a).addScaledVector(to, Math.sin(x * ang) / s / z);
      return out.normalize().multiplyScalar(a + (z - a) * x + lie * Math.min(1, ang) * Math.sin(Math.PI * x));
    };
    for (let i = 0; i < n; i++) {
      const T = now / (46 + hash(i, b.id, 41) * 40) + hash(i, b.id, 42) * 50, k = Math.floor(T), wait = 0.18, u = Math.max(0, (T - k - wait) / (1 - wait));
      const A = place(i, k, from), B = place(i, k + 1, to), x = hop(u);
      path(x, pos); path(Math.min(1, x + 0.01), nose).sub(path(Math.max(0, x - 0.01), v2)).normalize();
      // It turns over in the coast to slow down tail first.
      const turn = smooth(u, 0.46, 0.56) * Math.PI;
      v3.crossVectors(nose, Y).normalize(); nose.applyAxisAngle(v3, turn);
      const gone = Math.min(A.gone ? smooth(x, 0, 0.1) : 1, B.gone ? smooth(1 - x, 0, 0.1) : 1) * shown;
      const L = LONG * Math.min(2, Math.max(1, 3 / (LONG * ppu))) * gone;
      const burn = u > 0 && (u < BURN || u > 1 - BURN) ? gone : 0;
      r.hulls.setMatrixAt(i, m1.compose(pos, q1.setFromUnitVectors(Z, nose), v4.setScalar(L)));
      const sun = sunlit(v2.set(P.x + pos.x, P.y + pos.y, P.z + pos.z));
      r.lit.setX(i, sun);
      r.aP.setXYZW(i, pos.x - nose.x * L * 0.5, pos.y - nose.y * L * 0.5, pos.z - nose.z * L * 0.5, burn);
      const J = -L * 4.5 * burn; r.aD.setXYZ(i, nose.x * J, nose.y * J, nose.z * J);
    }
    r.hulls.count = r.jets.geometry.instanceCount = n;
    r.hulls.instanceMatrix.needsUpdate = r.lit.needsUpdate = r.aP.needsUpdate = r.aD.needsUpdate = true;
    r.uSun.value.set(-P.x, -P.y, -P.z).transformDirection(c.camera.matrixWorldInverse);
    r.uWorld.value = b.kind === 'station' ? 0 : 0.35; r.uPx.value = c.px;
  }
  return { reset, world, finish };
}

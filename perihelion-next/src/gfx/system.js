// What each kind of system looks like: the star's colours and the light it gives, a red dwarf's flares, a white
// dwarf's glare and the reach of its heat, and a young system's lanes of dust. The rules are in sim.js (`SYSTEMS`).
import * as THREE from 'three';
import { LD_VERT_PARS, LD_VERT, LD_FRAG_PARS, LD_FRAG } from './glsl.js';
import { rng, starOf, flaring } from '../sim.js';
import { createBelt } from './rocks.js';

// light: what falls on hulls and stations; col: the same for the worlds' own shading (a little over 1 is ordinary daylight).
const LOOKS = {
  yellow: {
    sun: { deep: [0.95, 0.62, 0.32], base: [1, 0.8, 0.55], hot: [1.05, 0.95, 0.8], white: [1.1, 1.06, 1], rimA: [1, 0.72, 0.42], rimB: [1, 0.9, 0.72], gain: 1.7, corona: 1, loops: 1, glows: ['#ffc080', '#ff9a50', '#ff7a30'], glow: 1 },
    light: '#fff8ef', col: [1.22, 1.19, 1.14], lens: '#fff0dc',
  },
  red: {
    sun: { deep: [0.2, 0.008, 0.004], base: [0.6, 0.055, 0.014], hot: [0.95, 0.24, 0.07], white: [1, 0.6, 0.38], rimA: [0.8, 0.09, 0.025], rimB: [1, 0.3, 0.12], gain: 0.85, corona: 0.8, loops: 1, glows: ['#ff5a34', '#f03416', '#b4220c'], glow: 0.9 },
    light: '#ffb488', col: [1.28, 0.84, 0.58], lens: '#ff9a78',
  },
  white: {
    sun: { deep: [0.6, 0.78, 1.15], base: [0.85, 0.98, 1.3], hot: [1.2, 1.3, 1.5], white: [1.5, 1.55, 1.7], rimA: [0.3, 0.5, 1], rimB: [0.75, 0.88, 1], gain: 1.9, corona: 1.1, loops: 0, glows: ['#eef4ff', '#9dbcff', '#4f7dff'], glow: 2.6 },
    light: '#e2ebff', col: [1.12, 1.2, 1.36], lens: '#c4d8ff',
  },
  dust: {
    sun: { deep: [0.8, 0.25, 0.04], base: [1, 0.5, 0.12], hot: [1, 0.8, 0.45], white: [1, 0.95, 0.82], rimA: [1, 0.42, 0.1], rimB: [1, 0.75, 0.4], gain: 1.05, corona: 1.2, loops: 1.2, glows: ['#ffc48a', '#ff9c58', '#ff8038'], glow: 1.35 },
    light: '#ffecd2', col: [1.24, 1.13, 0.98], lens: '#ffdcaa',
  },
};
const FLARE_LIGHT = new THREE.Color('#ffd8c4'), FLARE_COL = new THREE.Vector3(1.6, 1.25, 1.05);

/** Clumps and streaks for the dust, baked once: round the ring by across it, and seamless round it. */
let streaks = null;
function streakTexture() {
  if (streaks) return streaks;
  const W = 1024, H = 128, out = new Float32Array(W * H), r = rng(97);
  // Value noise at a few scales, long round the ring and short across it.
  for (const [nx, ny, amp] of [[7, 3, 0.8], [19, 8, 0.6], [46, 22, 0.42], [120, 52, 0.26]]) {
    const g = Float32Array.from({ length: nx * (ny + 2) }, () => r());
    for (let y = 0; y < H; y++) {
      const v = (y / H) * ny, j = Math.floor(v), fy = v - j, sy = fy * fy * (3 - 2 * fy);
      for (let x = 0; x < W; x++) {
        const u = (x / W) * nx, i = Math.floor(u), fx = u - i, sx = fx * fx * (3 - 2 * fx), i2 = (i + 1) % nx;
        const a = g[j * nx + i], b = g[j * nx + i2], c = g[(j + 1) * nx + i], d = g[(j + 1) * nx + i2];
        out[y * W + x] += amp * ((a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy);
      }
    }
  }
  const px = new Uint8Array(W * H * 4);
  for (let i = 0; i < out.length; i++) { const v = Math.max(0, Math.min(1, (out[i] - 0.55) / 0.95)) * 255; px.set([v, v, v, 255], i * 4); }
  streaks = new THREE.DataTexture(px, W, H);
  streaks.wrapS = THREE.RepeatWrapping; streaks.magFilter = THREE.LinearFilter; streaks.minFilter = THREE.LinearMipmapLinearFilter;
  streaks.generateMipmaps = true; streaks.anisotropy = 4; streaks.needsUpdate = true;
  return streaks;
}

/** One lane of dust: thin sheets one above another, so it has some depth from the side. */
function dustLane({ r0, r1 }, quality) {
  const N = 256, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    for (const [k, r] of [[0, r0], [1, r1]]) { pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); uv.push(i / N, k); }
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const group = new THREE.Group(), sheets = quality === 'high' ? 5 : 3, mats = [];
  for (let i = 0; i < sheets; i++) {
    const f = sheets > 1 ? (i / (sheets - 1)) * 2 - 1 : 0; // -1 (bottom) to 1 (top)
    const mat = new THREE.ShaderMaterial({
      uniforms: { tMap: { value: streakTexture() }, uTurn: { value: 0 }, uShift: { value: i * 0.137 }, uA: { value: ((1 - f * f * 0.55) * 1.1) / sheets }, uR: { value: new THREE.Vector2(r0, r1) } },
      vertexShader: /* glsl */ `${LD_VERT_PARS}
        varying vec2 vU; varying vec3 vW;
        void main() {
          vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          ${LD_VERT}
        }`,
      fragmentShader: /* glsl */ `${LD_FRAG_PARS}
        uniform sampler2D tMap; uniform float uTurn, uShift, uA; uniform vec2 uR; varying vec2 vU; varying vec3 vW;
        void main() {
          ${LD_FRAG}
          float a = texture2D(tMap, vec2(vU.x * 2.0 + uTurn + uShift, vU.y)).r;
          float b = texture2D(tMap, vec2(vU.x * 7.0 + uTurn * 3.5 - uShift, fract(vU.y * 3.0 + uShift))).r;
          float d = a * 0.72 + b * 0.38;
          // A clear edge on both sides: where the dust stops matters to whoever is hiding in it.
          float edge = smoothstep(0.0, 0.05, vU.y) * smoothstep(1.0, 0.95, vU.y);
          float near = smoothstep(4.0, 45.0, distance(cameraPosition, vW)); // (a sheet right by the camera would show as a sheet)
          float k = clamp((0.25 + d * 0.95) * edge * near * uA, 0.0, 1.0);
          // Lit from the star: brighter close in, and brighter still looking towards it through the dust.
          vec3 V = normalize(vW - cameraPosition);
          float fwd = pow(max(dot(V, normalize(-vW)), 0.0), 4.0);
          float lit = mix(1.0, 0.55, smoothstep(150.0, 1100.0, length(vW.xz))) * (0.75 + fwd * 0.7);
          vec3 c = mix(vec3(0.13, 0.075, 0.045), vec3(0.5, 0.345, 0.21), d) * lit;
          gl_FragColor = vec4(c, k * 0.62);
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.y = f * 5; m.frustumCulled = false; m.renderOrder = -2;
    group.add(m); mats.push(mat);
  }
  return { group, mats, geo };
}

/** `sun`, `scene` and the shared lights are the view's own; this only dresses them for the kind of system. */
export function createSystemLook({ scene, sun, starLights, lens, quality }) {
  const lamp = scene.children.find((x) => x.isPointLight), light = new THREE.Color(), col = new THREE.Vector3();
  let look = LOOKS.yellow, lanes = [], belts = [], k = 0, last = 0;
  function clear() {
    for (const l of lanes) { l.group.removeFromParent(); l.geo.dispose(); for (const m of l.mats) m.dispose(); }
    for (const b of belts) { b.group.removeFromParent(); b.dispose(); }
    lanes = []; belts = [];
  }
  return {
    build(game, world, uT) {
      clear();
      look = LOOKS[game.system] || LOOKS.yellow; k = flaring(game) ? 1 : 0;
      sun.setLook(look.sun);
      lens.set(look.lens); light.set(look.light); col.set(...look.col);
      if (!game.lanes) return;
      for (const l of game.lanes) {
        const d = dustLane(l, quality());
        d.turn = 1 / (2 * Math.PI * Math.sqrt((((l.r0 + l.r1) / 2) ** 3) / starOf(game).gm));
        world.add(d.group); lanes.push(d);
        // Rocks in every lane (the view already draws them in the belt itself).
        if (l.r0 < game.belt.r && l.r1 > game.belt.r) continue;
        const b = createBelt(l.r0 + 6, l.r1 - 6, (r) => 2 * Math.PI * Math.sqrt((r * r * r) / starOf(game).gm), quality(), uT);
        world.add(b.group); belts.push(b);
      }
    },
    update(game, now, t) {
      const dt = Math.min(0.1, Math.max(0, t - last)); last = t;
      // A flare: the star and its light grow paler and brighter, over a couple of seconds, and stay so until it ends.
      const goal = flaring(game) ? 1 : 0;
      k += (goal - k) * Math.min(1, dt * 1.2);
      if (Math.abs(goal - k) < 0.002) k = goal;
      sun.setFlare(k);
      if (lamp) lamp.color.copy(light).lerp(FLARE_LIGHT, k * 0.7);
      starLights.col.value[0].copy(col).lerp(FLARE_COL, k * 0.7);
      for (const l of lanes) for (const m of l.mats) m.uniforms.uTurn.value = (now * l.turn * 2) % 2;
      for (const b of belts) b.update(now);
    },
    /** The rule's edges on the plot: where the dust starts and stops, and how far the star's heat reaches. */
    plot(game, dist, { ringOn, proj, label, hot }) {
      const heat = starOf(game).heat;
      if (heat) {
        let x0 = Infinity, x1 = -Infinity, low = -Infinity, all = true;
        for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, q = proj(Math.cos(a) * heat, 0, Math.sin(a) * heat); if (!q.ok) { all = false; break; } x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); low = Math.max(low, q.y); }
        if (!all || x1 - x0 < 24) return;
        ringOn(0, 0, 0, heat, hot, 0.6, [4, 4]);
        label('Heat', (x0 + x1) / 2, low + 11, hot, 0.85, 9);
      }
      if (!game.lanes || dist < 40) return;
      const W = window.innerWidth, H = window.innerHeight;
      for (const l of game.lanes) {
        for (const r of [l.r0, l.r1]) ringOn(0, 0, 0, r, '#d9b48a', 0.4, [2, 5]);
        // Named once, at the highest place on screen in the middle of the lane.
        const r = (l.r0 + l.r1) / 2;
        let best = null;
        for (let i = 0; i < 48; i++) {
          const a = (i / 48) * Math.PI * 2, q = proj(Math.cos(a) * r, 0, Math.sin(a) * r);
          if (!q.ok || q.x < 40 || q.x > W - 40 || q.y < 110 || q.y > H * 0.6) continue;
          if (!best || q.y < best.y) best = { x: q.x, y: q.y };
        }
        if (best) label('Dust', best.x, best.y, '#e6c8a4', 0.8, 9);
      }
    },
  };
}

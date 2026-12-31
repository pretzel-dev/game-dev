// The people: real bodies moved by recorded movement. Built by tools/people (see its README).
// Every person is one instance. The bones of every frame of every movement sit in one texture; a person's own row numbers pick two frames and blend them.
import * as T from 'three';
import { MeshoptDecoder as D } from 'three/addons/libs/meshopt_decoder.module.js';
import url from './assets/people.bin?url';
const NEAR = matchMedia('(pointer: coarse)').matches ? [11, 42] : [22, 75], BLEND = .4; // metres where the detail drops; seconds to go from one movement to another
let H, cam = { x: 0, y: 0, z: 0 }, tex, herd; const parts = {}, rows = {}, tools = {}, m4 = new T.Matrix4(), ma = new T.Matrix4(), v = new T.Vector3(), w = new T.Vector3(), u = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion(), one = new T.Vector3(1, 1, 1), Y = new T.Vector3(0, 1, 0);
const pack = c => { const f = x => Math.round(Math.min(1, Math.max(0, x)) ** (1 / 2.2) * 255); return f(c[0]) * 65536 + f(c[1]) * 256 + f(c[2]); };
const HEAD = `attribute vec4 ji; attribute vec4 jw; attribute vec4 info; attribute vec3 fat; attribute vec4 row; attribute vec4 cols; attribute vec4 more; uniform highp sampler2D bones;
  mat4 bone(float r, float j){ float k = floor((r + .5)/ROWS); int y = int(r - k*ROWS + .5), x = int(j + .5)*3 + int(k)*WIDE; vec4 a = texelFetch(bones, ivec2(x, y), 0), b = texelFetch(bones, ivec2(x + 1, y), 0), c = texelFetch(bones, ivec2(x + 2, y), 0); return mat4(a.x, b.x, c.x, 0., a.y, b.y, c.y, 0., a.z, b.z, c.z, 0., a.w, b.w, c.w, 1.); }
  mat4 pose(float r){ return bone(r, ji.x)*jw.x + bone(r, ji.y)*jw.y + bone(r, ji.z)*jw.z + bone(r, ji.w)*jw.w; }`;
const SKIN = `mat4 B = pose(row.x)*(1. - row.z) + pose(row.y)*row.z;`, PLACE = `vec3 transformed = (B*vec4(position*2.34047 + fat*.2*row.w, 1.)).xyz;`; // 32767 / 14000
function dress(m, depth, tex, ROWS, WIDE) {
  m.onBeforeCompile = s => {
    s.uniforms.bones = { value: tex };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n#define ROWS ${ROWS}.\n#define WIDE ${WIDE}\n${HEAD}` + (depth ? '' : `
      varying vec3 vC; varying vec3 vR; varying float vA; varying float vS; vec3 un(float c){ vec3 p = vec3(floor(c/65536.), mod(floor(c/256.), 256.), mod(c, 256.))/255.; return pow(p, vec3(2.2)); }`)).replace('#include <begin_vertex>', (depth ? SKIN : '') + PLACE);
    if (depth) return;
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `${SKIN} vec3 objectNormal = mat3(B)*normal;
      float S = floor(info.x*255. + .5), red = info.y, hair = info.z*more.y; vec3 skin = un(more.x), hc = un(cols.w); vR = position*2.34047; vA = info.w; vS = S;
      vC = S < .5 ? mix(skin*(1. - red*vec3(.05, .42, .38)), hc*.8, hair) : S < 1.5 ? un(cols.x) : S < 2.5 ? un(cols.y) : S < 3.5 ? un(cols.z) : S < 4.5 ? vec3(.085, .052, .03) : S < 5.5 ? hc : S < 6.5 ? un(more.z) : mix(vec3(.62, .6, .56), vec3(.05, .03, .02), red);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vC; varying vec3 vR; varying float vA; varying float vS;
      float h3(vec3 p){ p = fract(p*vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y)*p.z); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `vec3 c = vC; if (vS > .5 && vS < 6.6) { float worn = n3(vR*9.) - .5, weave = n3(vR*vec3(260., 420., 260.)) - .5, px = fwidth(vR.y)*420.; bool hr = vS > 4.6 && vS < 5.6; if (hr) weave = n3(vR*vec3(300., 30., 300.)) - .5; c *= 1. + worn*.3 + weave*(hr ? .7 : .3)*(1. - smoothstep(.6, 2., px)); if (!hr) c = mix(c, vec3(.17, .12, .07), .5*(1. - smoothstep(.0, .42, vR.y + worn*.2))); } c *= mix(.32, 1., vA*vA); if (!gl_FrontFacing) c *= .35; diffuseColor.rgb *= c;`);
  }; m.customProgramCacheKey = () => 'people' + depth + ROWS; return m;
}
export async function load(scene, max) {
  await D.ready; const buf = await (await fetch(url)).arrayBuffer(), n = new DataView(buf).getUint32(0, true); H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); const base = 4 + Math.ceil(n / 4) * 4, bytes = o => new Uint8Array(buf, base + o.at, o.len);
  poses(new Int16Array(buf.slice(base + H.moves.at, base + H.moves.at + H.moves.len)));
  const suit = (t, rows, wide) => [dress(new T.MeshLambertMaterial({ side: T.DoubleSide }), false, t, rows, wide), dress(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }), true, t, rows, wide)], folk = suit(tex, H.rows, H.bones.length * 3); beasts(bytes); const wild = suit(herd, H.beasts.rows, H.beasts.bones.length * 3), WILD = { horse: 20, ox: 90, sheep: 700, dog: 12, packs: 3 };
  for (const k in H.meshes) parts[k] = H.meshes[k].map((L, l) => { const [mat, dm] = WILD[k] ? wild : folk;
    const vb = new Uint8Array(L.n * 28), ib = new Uint8Array(L.t * 4); D.decodeVertexBuffer(vb, L.n, 28, bytes(L.v)); D.decodeIndexBuffer(ib, L.t, 4, bytes(L.i));
    const g = new T.BufferGeometry(), i8 = new T.InterleavedBuffer(new Int8Array(vb.buffer), 28), u8 = new T.InterleavedBuffer(vb, 28), P = new Int16Array(L.n * 3), src = new DataView(vb.buffer); for (let i = 0; i < L.n; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = src.getInt16(i * 28 + j * 2, true);
    g.setIndex(new T.BufferAttribute(new Uint32Array(ib.buffer), 1)); g.setAttribute('position', new T.BufferAttribute(P, 3, true)); g.setAttribute('normal', new T.InterleavedBufferAttribute(i8, 3, 8, true)); g.setAttribute('fat', new T.InterleavedBufferAttribute(i8, 3, 12, true)); g.setAttribute('ji', new T.InterleavedBufferAttribute(u8, 4, 16, false)); g.setAttribute('jw', new T.InterleavedBufferAttribute(u8, 4, 20, true)); g.setAttribute('info', new T.InterleavedBufferAttribute(u8, 4, 24, true));
    const cap = l === 0 ? 70 : l === 1 ? 260 : WILD[k] || max, at = {}; for (const a of ['row', 'cols', 'more']) { at[a] = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); at[a].setUsage(T.DynamicDrawUsage); g.setAttribute(a, at[a]); }
    const m = new T.InstancedMesh(g, mat, cap); m.customDepthMaterial = dm; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(m); return { m, at, n: 0, cap };
  });
  makeTools(scene); return H;
}
// Works out where every bone is in every frame for each of the four builds: turn by turn from the hips out, then feet onto the ground.
function poses(raw) {
  const N = H.bones.length, F = H.rows, W = N * 4 + 3, names = Object.keys(H.skel), data = new Uint16Array(N * 3 * F * names.length * 4), hf = T.DataUtils.toHalfFloat, I = n => H.bones.indexOf(n), feet = ['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'].map(I), hands = [I('RightHand'), I('LeftHand')], X = new Float32Array(N * 3), A = Array.from({ length: N }, () => new T.Quaternion()), M = new T.Matrix4();
  names.forEach((k, s) => { const S = H.skel[k], fix = S.fix.map(f => new T.Quaternion(...f)), R = S.rest, hold = []; S.at = s * F; S.hold = hold;
    for (let f = 0; f < F; f++) {
      const o = f * W; for (let j = 0; j < N; j++) { A[j].set(raw[o + j * 4], raw[o + j * 4 + 1], raw[o + j * 4 + 2], raw[o + j * 4 + 3]).normalize().multiply(fix[j]); const p = H.parent[j]; if (p < 0) for (let c = 0; c < 3; c++) X[c] = raw[o + N * 4 + c] / 500 * S.leg; else { v.set(R[j][0] - R[p][0], R[j][1] - R[p][1], R[j][2] - R[p][2]).applyQuaternion(A[p]); X[j * 3] = X[p * 3] + v.x; X[j * 3 + 1] = X[p * 3 + 1] + v.y; X[j * 3 + 2] = X[p * 3 + 2] + v.z; } }
      let low = 9; for (const j of feet) { v.set(0, -R[j][1], j === feet[2] || j === feet[3] ? .03 : -.05).applyQuaternion(A[j]); low = Math.min(low, X[j * 3 + 1] + v.y); }
      for (let j = 0; j < N; j++) { M.makeRotationFromQuaternion(A[j]); const e = M.elements, b = ((f * names.length + s) * N * 3 + j * 3) * 4; for (let r = 0; r < 3; r++) { const t = X[j * 3 + r] - (e[r] * R[j][0] + e[4 + r] * R[j][1] + e[8 + r] * R[j][2]) - (r === 1 ? low : 0); data[b + r * 4] = hf(e[r]); data[b + r * 4 + 1] = hf(e[4 + r]); data[b + r * 4 + 2] = hf(e[8 + r]); data[b + r * 4 + 3] = hf(t); } }
      const h = hands.map(j => { const g = new T.Vector3(j === hands[0] ? -.035 : .035, -.075, .025).applyQuaternion(A[j]); return g.add(new T.Vector3(X[j * 3], X[j * 3 + 1] - low, X[j * 3 + 2])); }), th = hands.map(j => new T.Vector3(0, -.25, 1).normalize().applyQuaternion(A[j])); hold.push({ r: h[0], l: h[1], tr: th[0], tl: th[1] });
    }
  });
  tex = new T.DataTexture(data, N * 3 * names.length, F, T.RGBAFormat, T.HalfFloatType); tex.needsUpdate = true;
}
function beasts(bytes) { // these come with every bone of every frame worked out already
  const B = H.beasts, N = B.bones.length, raw = new Uint8Array(B.rows * N * 24), hf = T.DataUtils.toHalfFloat; D.decodeVertexBuffer(raw, B.data.n, 24, bytes(B.data)); const s = new Int16Array(raw.buffer), d = new Uint16Array(B.rows * N * 12); for (let j = 0; j < N; j++) for (let f = 0; f < B.rows; f++) for (let i = 0; i < 12; i++) d[(f * N + j) * 12 + i] = hf(s[(j * B.rows + f) * 12 + i] / 8000);
  herd = new T.DataTexture(d, N * 3, B.rows, T.RGBAFormat, T.HalfFloatType); herd.needsUpdate = true;
}
/** q: { a: coat, b: legs, c: horns or mane } as straight colours; go: metres walked, or null; graze: head down */
export function beast(kind, q, x, y, z, a, size, far, go, graze, clock, ph) {
  const B = H.beasts.kinds[kind === 'packs' ? 'horse' : kind], name = go != null ? 'walk' : graze ? 'graze' : 'stand', C = B.clips[name], b = q.body ??= { fat: 0, cols: [pack(q.a), pack(q.b || [.1, .08, .06]), pack(q.c || [.6, .55, .45]), pack(kind === 'horse' ? q.a.map(v => v * .3) : [.1, .08, .06])], more: [0, 0, pack(q.b || q.a), 0] }, row = (n, f) => { const c = B.clips[n]; f = fr(f) * c.n; const i = Math.floor(f) % c.n; return [B.at + c.row + i, B.at + c.row + (i + 1) % c.n, f - Math.floor(f)]; };
  if (b.name !== name) { b.was = b.last; b.name = name; b.since = clock; } let [r0, r1, mix] = row(name, go != null ? go / (C.travel * size) + ph : (clock + ph * 9) / C.sec); const now = mix > .5 ? r1 : r0, age = (clock - b.since) / .7; if (b.was != null && age < 1 && age >= 0) { r1 = now; r0 = b.was; mix = age * age * (3 - 2 * age); } else { b.was = null; b.last = now; }
  const s = size * far, dd = Math.hypot(cam.x - x, cam.y - y, cam.z - z) / far / (kind === 'horse' || kind === 'ox' || kind === 'packs' ? 1.6 : 1); m4.compose(v.set(x, y, z), q0.setFromAxisAngle(Y, a), w.set(s, s, s)); put(kind, dd < NEAR[0] ? 0 : dd < NEAR[1] ? 1 : 2, r0, r1, mix, b);
}
const q0 = new T.Quaternion();
// --- what they hold -------------------------------------------------------------------------------------------
const WOOD = [.3, .2, .11], IRON = [.2, .2, .21];
function stick(list) { const P = [], N = [], C = []; for (const [g0, c] of list) { const g = g0.toNonIndexed(); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(...c); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; }
function makeTools(scene) { // y runs along the handle towards the working end, which is at y = 0
  const rod = (l, r = .016) => [new T.CylinderGeometry(r, r * 1.1, l, 7).translate(0, -l / 2, 0), WOOD], box = (x, y, z, a, b, c, m = IRON) => [new T.BoxGeometry(a, b, c).translate(x, y, z), m], blade = () => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.45, .02, .8, -.2); s.quadraticCurveTo(.42, -.06, 0, -.08); return [new T.ExtrudeGeometry(s, { depth: .006, bevelEnabled: false, curveSegments: 7 }).rotateX(Math.PI / 2).translate(0, -.03, 0), IRON]; };
  const wedge = new T.CylinderGeometry(.075, .035, .15, 4, 1).rotateY(Math.PI / 4).scale(1, 1, .28).rotateZ(Math.PI / 2).translate(.08, -.05, 0);
  const G = { axe: [rod(.85), [wedge, IRON]], hoe: [rod(1.45), box(.07, -.01, 0, .16, .012, .13)], rake: [rod(1.75), box(0, -.01, 0, .03, .03, .56, WOOD), ...[-3, -2, -1, 0, 1, 2, 3].map(i => box(.035, -.03, i * .085, .07, .012, .012, WOOD))], scythe: [rod(1.6, .018), blade(), box(.05, -.62, 0, .1, .025, .025, WOOD), box(.05, -1.15, 0, .1, .025, .025, WOOD)], hammer: [rod(.36, .013), box(0, -.03, 0, .13, .05, .05)], staff: [rod(1.75, .015)] };
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); for (const k in G) { const m = new T.InstancedMesh(stick(G[k]), mat, 260); m.castShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); tools[k] = m; }
}
const HOW = { axe: [.62, 1], hammer: [.3, 1], hoe: [.62, -1], rake: [.8, -1], scythe: [.85, -1] }; // how far from the working end the hands are, and whether that end is up from the thumbs or down
function hold(tool, k, r, x, y, z, a, s) {
  const m = tools[tool]; if (m.count >= 260) return; const h = H.skel[k].hold[r - H.skel[k].at]; if (!h) return;
  if (tool === 'staff') { v.copy(h.r); u.set(-.06, 1, .1).normalize(); w.copy(v).addScaledVector(u, .5); w.y = Math.max(w.y, v.y + .3); }
  else { const [far, side] = HOW[tool]; u.copy(h.tr).multiplyScalar(side); if (tool !== 'hammer') { w.subVectors(h.r, h.l); const d = w.length(); if (d > .1) { if (w.dot(u) < 0) w.negate(); u.lerp(w.multiplyScalar(1 / d), Math.min(1, d * 3)); } if (side < 0 && u.y > -.35) u.y = -.35; } u.normalize(); v.copy(h.r); w.copy(v).addScaledVector(u, far); if (side < 0 && w.y < .03) w.y = .03; }
  u.subVectors(w, v).normalize(); q.setFromUnitVectors(Y, u); if (tool !== 'staff') { v.set(1, 0, 0).applyQuaternion(q); const want = tool === 'scythe' ? [-1, 0, .25] : tool === 'axe' ? [0, -.7, .8] : [0, -.6, -1], t = new T.Vector3(...want).addScaledVector(u, -(want[0] * u.x + want[1] * u.y + want[2] * u.z)).normalize(); q2.setFromUnitVectors(v, t); q.premultiply(q2); }
  m4.compose(v.set(x, y, z), q2.setFromAxisAngle(Y, a), w.clone().set(s, s, s)); ma.compose(TIP.copy(tool === 'staff' ? h.r : h.r).addScaledVector(u, tool === 'staff' ? .5 : HOW[tool][0]), q, one); m.setMatrixAt(m.count++, m4.multiply(ma));
}
const TIP = new T.Vector3();
// --- which movement goes with which work ------------------------------------------------------------------------
const DO = [[/Cutting wheat/, 'scythe', 'scythe'], [/Splitting|Dressing a block/, 'chop', 'axe'], [/Breaking|Weeding|herb garden|Levering/, 'dig', 'hoe'], [/dung|Stacking|charcoal/, 'rake', 'rake'], [/Mending a fence|Working at the door/, 'hammer', 'hammer'], [/sheaves|Gleaning|nets|Packing|Unloading|grain|Drawing/, 'gather'], [/Selling|Haggling|Visiting|Buying|delivery/, ['talk', 'talk2', 'wait']], [/Drinking/, ['drink', 'talk', 'talk2']], [/Resting/, 'sit'], [/Watching|watch|Checking|stalls|Reading/, ['look', 'wait']]], did = {};
const task = a => did[a ?? ''] ??= DO.find(d => d[0].test(a)) || [0, ['idle', 'wait']];
const HAIRS = [[.05, .032, .02], [.1, .06, .032], [.17, .1, .05], [.28, .17, .08], [.2, .075, .03], [.21, .19, .165]], fr = x => x - Math.floor(x);
function person(p) { // looks that never change, from what the valley already knows of them
  const r = fr(p.ph * 7.13), r2 = fr(p.ph * 13.7), r3 = fr(p.ph * 29.3), f = p.sex === 'f', kid = p.kid, k = kid ? (f ? 'girl' : 'boy') : f ? 'woman' : 'man', long = /Monk|Friar|Clerk|Tax|Groom/.test(p.trade || ''), old = /^Old/.test(p.name) || p.age > 53;
  const hat = p.kind === 'hat' ? 'straw' : kid ? (f ? (r < .5 ? 'long' : 'coif') : 'hair') : f ? (p.trade === 'Bride' || r < .1 ? 'long' : r < .62 ? 'veil' : r < .8 ? 'straw' : 'coif') : long ? (r < .5 ? 'hood' : 'hair') : /Guard/.test(p.trade || '') ? 'coif' : r < .5 ? 'hood' : 'hair';
  const tall = kid ? (p.h * 1.75) / H.skel[k].tall : p.h, t = (p.skin || 1) * .92, tint = hat === 'straw' ? [.62, .47, .2] : p.c || [.6, .55, .45], cl = p.a;
  return { k, body: long && !f ? 'gown' : k, hat: `${k}-${hat}`, s: tall, fat: kid ? 0 : r2 * r2 * .95 - .18, walk: kid ? 'walk' : f ? (r3 < .5 ? 'walkf' : 'walkf2') : ['walk', 'walk2', 'walk3'][Math.floor(r3 * 3)], cols: [pack(cl), pack(p.b && !f ? p.b : [.2, .16, .12]), pack(tint), pack(old ? HAIRS[5] : HAIRS[Math.floor(r2 * 5)])], more: [pack([.68 * t, .445 * t * (1 - .1 * r), .33 * t * (1 - .15 * r)]), kid || f ? 0 : r3 < .45 ? .8 : r3 < .75 ? .3 : .05, pack(p.b && f ? p.b : [.62, .57, .47]), 0], clip: null, pick: fr(p.ph * 17.9) };
}
export function begin(eye) { cam = eye; for (const k in parts) for (const b of parts[k]) b.n = 0; for (const k in tools) tools[k].count = 0; }
/** walk: metres walked so far, or null; act: what they are doing; clock: seconds that pass while the world runs; rush: the world runs too fast to match steps */
export function draw(p, x, y, z, dir, far, walk, act, clock, rush) {
  const b = p.body ??= person(p), S = H.skel[b.k], job = walk == null ? task(act) : null, name = !job ? b.walk : Array.isArray(job[1]) ? job[1][Math.floor(b.pick * job[1].length)] : job[1], C = H.clips[name], s = b.s * far; if (b.clip !== name) { b.was = b.clip && rowOf(b, S, b.clip, b.d ?? 0, clock, p.ph, false)[0]; b.clip = name; b.since = clock; } b.d = walk ?? 0;
  if (b.dir == null || Math.abs(clock - b.seen) > .5) b.dir = dir; else { let d = dir - b.dir; d -= Math.round(d / 6.28318) * 6.28318; b.dir += d * Math.min(1, (clock - b.seen) * 7); } b.seen = clock;
  let [r0, r1, mix] = rowOf(b, S, name, walk ?? 0, clock, p.ph, rush); const age = (clock - b.since) / BLEND; if (b.was && age < 1 && age >= 0) { r1 = mix > .5 ? r1 : r0; r0 = b.was; mix = age * age * (3 - 2 * age); } else b.was = 0;
  const dd = Math.hypot(cam.x - x, cam.y - y, cam.z - z) / far, l = dd < NEAR[0] ? 0 : dd < NEAR[1] ? 1 : 2; m4.compose(v.set(x, y, z), q.setFromAxisAngle(Y, b.dir), w.set(s, s, s)); put(b.body, l, r0, r1, mix, b); put(b.hat, l, r0, r1, mix, b);
  if (dd < 160) { const t = job ? job[2] : p.staff ? 'staff' : null; if (t || p.staff && !/talk|drink|sit/.test(name)) hold(t || 'staff', b.k, mix > .5 ? r1 : r0, x, y, z, b.dir, s); }
}
function rowOf(b, S, name, walk, clock, ph, rush) { const C = H.clips[name]; let f = C.travel ? (rush ? clock * 1.3 : walk / (C.travel * S.leg * b.s)) + ph : (clock + ph * 40) / C.sec; f = fr(f) * C.n; const i = Math.floor(f) % C.n, o = S.at + C.row; return [o + i, o + (i + 1) % C.n, f - Math.floor(f)]; }
function put(k, l, r0, r1, mix, b) { let B = parts[k][l]; while (B.n >= B.cap && l < 2) B = parts[k][++l]; if (B.n >= B.cap) return; const i = B.n++; B.m.setMatrixAt(i, m4); B.at.row.setXYZW(i, r0, r1, mix, b.fat); B.at.cols.setXYZW(i, ...b.cols); B.at.more.setXYZW(i, ...b.more); }
export function end() { for (const k in parts) for (const B of parts[k]) { B.m.count = B.n; B.m.visible = B.n > 0; if (!B.n) continue; for (const a of [B.m.instanceMatrix, B.at.row, B.at.cols, B.at.more]) { a.clearUpdateRanges(); a.addUpdateRange(0, B.n * a.itemSize); a.needsUpdate = true; } } for (const k in tools) { tools[k].visible = tools[k].count > 0; tools[k].instanceMatrix.needsUpdate = true; } }
export const info = () => ({ H, parts, tools, tex });

/** Makes every mesh ready to draw for one frame, for the first picture. */
export function warm() { for (const k in parts) for (const b of parts[k]) { b.m.visible = true; b.m.count = Math.max(1, b.m.count); } for (const k in tools) { tools[k].visible = true; tools[k].count = Math.max(1, tools[k].count); } }

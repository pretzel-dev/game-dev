// The land: heights, river, roads, fields, houses. Pure data, no drawing except paint().
export const SIZE = 5600, HALF = SIZE / 2, N = 448, CELL = SIZE / N;
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
export function fbm(x, y, o = 4) { let s = 0, a = .5, n = 0; for (let k = 0; k < o; k++) { s += a * noise(x, y); n += a; x = x * 2.03 + 17; y = y * 2.03 + 31; a *= .5; } return s / n; }

export function spline(pts, step = 12) {
  const out = [], P = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push([f(0), f(1)]); }
  }
  out.push([...pts[pts.length - 1]]); return out;
}
function distTo(line, x, z) { let m = 1e18; for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t; const d = ex * ex + ez * ez; if (d < m) m = d; } return Math.sqrt(m); }

export const river = spline([[-9000, -1600], [-4500, -1000], [-2700, -720], [-1800, -260], [-1000, -340], [-560, -150], [-200, 60], [250, 10], [600, 40], [1050, 330], [1800, 480], [2600, 980], [4500, 1400], [9000, 1700]], 45);
export const waterY = x => 16 - clamp(x, -5000, 5000) * .004;
export const LAKE = { x: 1720, z: -760, r: 270 }; LAKE.y = waterY(LAKE.x) + 12;
const KNOLL = [[900, -440, 130, 26], [-930, 450, 130, 13], [-330, -480, 120, 5]];
const lakeR = (x, z) => { const a = Math.atan2(z - LAKE.z, x - LAKE.x); return LAKE.r * (1 + .16 * Math.sin(a * 2 + 1) + .09 * Math.sin(a * 5)); };
export function rawHeight(x, z) {
  const d = distTo(river, x, z), w = waterY(x), side = z > 0 ? 1 : 0;
  let h = w + 3 + Math.min(d, 900) * .011 + (fbm(x / 210, z / 210, 3) - .5) * 5 * smooth(40, 200, d);
  const up = smooth(560, 2300, d + (fbm(x / 700 + 5, z / 700, 2) - .5) * 620);
  const ridge = 1 - Math.abs(fbm(x / 900 + 9, z / 900 + side * 40, 4) * 2 - 1);
  h += up * (110 + 230 * ridge * ridge + 70 * (fbm(x / 260, z / 260, 4) - .4)) + smooth(1800, 5200, d) * 240 * fbm(x / 1500, z / 1500 + 3, 3);
  for (const k of KNOLL) { const q = Math.hypot(x - k[0], z - k[1]) / k[2]; if (q < 1) h += k[3] * (1 - smooth(.25, 1, q)); }
  const lr = lakeR(x, z), ld = Math.hypot(x - LAKE.x, z - LAKE.z);
  if (ld < lr + 260) h = lerp(LAKE.y - 6 + 9 * smooth(lr - 55, lr + 35, ld), h, smooth(lr + 20, lr + 260, ld));
  if (d < 40) h = lerp(w - 3, h, smooth(12, 38, d));
  return h;
}
const H = new Float32Array((N + 1) * (N + 1));
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = rawHeight(i * CELL - HALF, j * CELL - HALF);
export const heights = H;
export function ground(x, z) { // same two triangles as the mesh
  const fx = clamp((x + HALF) / CELL, 0, N - .001), fz = clamp((z + HALF) / CELL, 0, N - .001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * (N + 1) + i;
  const a = H[k], b = H[k + 1], c = H[k + N + 1], d = H[k + N + 2];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
export const slope = (x, z) => Math.hypot(ground(x + 14, z) - ground(x - 14, z), ground(x, z + 14) - ground(x, z - 14)) / 28;

// --- roads -----------------------------------------------------------------
export const BRIDGE = { x: 600, z: 40, len: 104, w: 7 };
export function walkY(x, z) { const g = ground(x, z), b = BRIDGE; if (Math.abs(x - b.x) < b.w / 2 + 1 && Math.abs(z - b.z) < b.len / 2) return Math.max(g, deckY(z)); return g; }
export const deckY = z => { const q = (z - BRIDGE.z) / (BRIDGE.len / 2), e = lerp(ground(BRIDGE.x, BRIDGE.z - BRIDGE.len / 2), ground(BRIDGE.x, BRIDGE.z + BRIDGE.len / 2), (q + 1) / 2); return e + (1 - q * q) * 3.6 + .1; };
export const roads = [], nodes = [];
const near = (x, z, max, skip) => { let m = max, r = -1; for (let i = 0; i < (skip ?? nodes.length); i++) { const d = Math.hypot(nodes[i].x - x, nodes[i].z - z); if (d < m) { m = d; r = i; } } return r; };
const link = (a, b) => { if (a === b) return; const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].z - nodes[b].z); nodes[a].to.push([b, d]); nodes[b].to.push([a, d]); };
function road(w, pts, step = 11) {
  const line = spline(pts, step), first = nodes.length; let prev = -1;
  roads.push({ w, line, box: box(line) });
  line.forEach((p, i) => { const id = nodes.length; nodes.push({ x: p[0], z: p[1], to: [], w }); if (prev >= 0) link(prev, id); const o = near(p[0], p[1], i === 0 || i === line.length - 1 ? 24 : 8, first); if (o >= 0) link(id, o); prev = id; });
}
const box = l => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of l) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } return [a, b, c, d]; };
road(6, [[-2790, 330], [-2000, 210], [-1300, 290], [-830, 190], [-640, 150], [-440, 175], [-180, 270], [100, 330], [380, 300], [600, 190], [600, 110], [600, -30], [600, -215]]);
road(5, [[600, -215], [600, -390], [760, -520], [1050, -560], [1330, -560], [1430, -640]]);
road(5, [[600, -215], [430, -215], [180, -260], [-120, -390], [-330, -400], [-760, -560], [-1120, -800], [-1330, -900], [-1560, -1010]]);
road(5, [[100, 330], [130, 520], [60, 760], [190, 1010], [120, 1230], [260, 1420], [330, 1560]]);
road(5, [[100, 330], [420, 430], [850, 640], [1250, 800], [1500, 890], [1900, 1010], [2350, 1330], [2790, 1560]]);
road(3.5, [[-180, 270], [-150, 190], [-120, 112]]);
road(4, [[600, -390], [480, -560], [330, -760], [300, -960]]);
road(3.5, [[600, -300], [720, -330], [800, -380], [880, -415]], 9);
road(3, [[-640, 150], [-690, 60], [-700, -60], [-690, -130]]);
road(3, [[-640, 150], [-620, 250], [-690, 360], [-860, 420]]);
road(3, [[-740, 170], [-790, 80], [-700, 20]]);
road(3, [[-1330, -900], [-1370, -800], [-1330, -730]]);
road(3, [[-1560, -1010], [-1720, -1080], [-1790, -1190]]);
road(3, [[1500, 890], [1470, 790], [1500, 700]]); road(3, [[1500, 890], [1540, 980], [1500, 1070]]);
road(3, [[1430, -640], [1410, -760], [1420, -850]]);
road(3, [[260, 1420], [160, 1450], [90, 1430]]);
// town streets
road(4, [[600, -215], [690, -205], [752, -190]], 9);
road(3.5, [[500, -215], [505, -290], [560, -325], [600, -325], [680, -300], [690, -205], [680, -130], [600, -105], [520, -130], [500, -215]], 9);
road(3, [[430, -215], [440, -150], [500, -100], [520, -130]], 9); road(3, [[505, -290], [470, -300], [450, -260], [430, -215]], 9);
road(3, [[680, -300], [715, -270], [738, -230], [752, -190], [735, -130], [680, -90], [600, -80]], 9); road(3, [[560, -325], [570, -352], [600, -350]], 9);
export function roadDist(x, z, pad = 40) { let m = 1e9; for (const r of roads) { const b = r.box; if (x < b[0] - pad || x > b[2] + pad || z < b[1] - pad || z > b[3] + pad) continue; const d = distTo(r.line, x, z) - r.w / 2; if (d < m) m = d; } return m; }
export const riverDist = (x, z) => distTo(river, x, z);
const lakeDist = (x, z) => Math.hypot(x - LAKE.x, z - LAKE.z) - lakeR(x, z);

export function route(a, b) {
  const s = near(a.x, a.z, 1e9), e = near(b.x, b.z, 1e9);
  if (s === e || Math.hypot(a.x - b.x, a.z - b.z) < 30) return [[a.x, a.z], [b.x, b.z]];
  const D = new Float64Array(nodes.length).fill(1e18), P = new Int32Array(nodes.length).fill(-1), heap = [[0, s]]; D[s] = 0;
  while (heap.length) { // small binary heap
    const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } }
    const u = top[1]; if (u === e) break; if (top[0] > D[u]) continue;
    for (const [v, w] of nodes[u].to) { const d = D[u] + w; if (d < D[v]) { D[v] = d; P[v] = u; heap.push([d, v]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } } }
  }
  const out = [[b.x, b.z]]; let c = e, n = 0; while (c >= 0 && n++ < 2000) { out.push([nodes[c].x, nodes[c].z]); c = P[c]; } out.push([a.x, a.z]); return out.reverse();
}

// --- settlements -----------------------------------------------------------
export const TOWN = { id: 'town', name: 'Stannerby', x: 600, z: -215, r: 165 };
export const villages = [
  { id: 'thorn', name: 'Thornhay', x: -650, z: 150, r: 190, homes: 34, field: 560 },
  { id: 'cross', name: 'Penny Cross', x: 100, z: 330, r: 95, homes: 9, field: 330 },
  { id: 'ash', name: 'Ashwold', x: -1330, z: -890, r: 140, homes: 16, field: 240 },
  { id: 'fold', name: 'Upper Fold', x: 240, z: 1410, r: 135, homes: 14, field: 260 },
  { id: 'barrow', name: 'Low Barrow', x: 1500, z: 890, r: 170, homes: 25, field: 480 },
  { id: 'mere', name: 'Mereside', x: 1410, z: -660, r: 150, homes: 19, field: 330 },
];
const R = rng(77);
// lone farms along the roads, wherever there is open land and nobody else
{ const spots = [[TOWN.x, TOWN.z, 330], [-330, -462, 230], ...villages.map(v => [v.x, v.z, v.r + 230])]; let n = 0;
  for (const r of roads) for (let i = 8; i < r.line.length - 4; i += 7) { const [x, z] = r.line[i]; if (Math.abs(x) > 2600 || Math.abs(z) > 2600 || r.w < 5 || riverDist(x, z) < 110 || slope(x, z) > .16 || spots.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2])) continue; spots.push([x, z, 300]); let near = [1e9]; for (const v of [TOWN, ...villages]) { const d = Math.hypot(v.x - x, v.z - z); if (d < near[0] && v.r > 60) near = [d, v.name]; } villages.push({ id: 'farm' + n++, name: `A farm near ${near[1]}`, farm: true, x, z, r: 48, homes: 3, field: 215 }); } }
export const houses = [], fields = [], gardens = [], stooks = [], stalls = [], hedges = [];
export const SPECIAL = { church: [-612, 205], tchurch: [560, -262], mill: [-104, 98], windmill: [-930, 450], priory: [-330, -462], keep: [900, -440], inn: [128, 298], alehouse: [-600, 128], quarry: [300, -1010], burners: [-1810, -1215], jetty: [1462, -760], shearing: [330, 1470] };
const blocked = [[SPECIAL.church, 26], [SPECIAL.tchurch, 24], [SPECIAL.mill, 14], [SPECIAL.priory, 62], [SPECIAL.inn, 17], [SPECIAL.alehouse, 13], [[600, -215], 26]];
const free = (x, z, r) => blocked.every(b => Math.hypot(b[0][0] - x, b[0][1] - z) > b[1] + r) && houses.every(h => Math.hypot(h.x - x, h.z - z) > h.r + r - 1.5);
function frontages(v, step, setback, kinds, max) {
  const spots = [];
  for (const rd of roads) { let acc = R() * step; for (let i = 0; i < rd.line.length - 1; i++) { const a = rd.line[i], b = rd.line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += L; if (acc < step) continue; acc -= step; const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, d = Math.hypot(x - v.x, z - v.z); if (d > v.r) continue; const nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; for (const s of [1, -1]) spots.push({ x, z, nx: nx * s, nz: nz * s, w: rd.w, d: d + R() * 40 }); } }
  spots.sort((a, b) => a.d - b.d); let n = 0;
  for (const s of spots) {
    if (n >= max) break; const kind = kinds[Math.floor(R() * kinds.length)], K = KIND[kind], back = s.w / 2 + setback * (.8 + R() * .5) + K.d / 2, x = s.x + s.nx * back, z = s.z + s.nz * back;
    if (!free(x, z, K.r) || roadDist(x, z) < K.d / 2 - .3 || riverDist(x, z) < 44 || lakeDist(x, z) < 34) continue;
    const jit = v.id === 'town' ? 0 : (R() - .5) * .22;
    houses.push({ x, z, a: Math.atan2(-s.nx, -s.nz) + jit, kind, r: K.r, v, s: .94 + R() * .14, tint: R(), door: [x - s.nx * (K.d / 2 + .8), z - s.nz * (K.d / 2 + .8)] }); n++;
    { const gx = x + s.nx * (K.d / 2 + 13), gz = z + s.nz * (K.d / 2 + 13); if (roadDist(gx, gz) > (v.id === 'town' ? 7 : 11) && free(gx, gz, 6) && (v.id !== 'town' || Math.hypot(gx - v.x, gz - v.z) < v.r - 14)) gardens.push({ x: gx, z: gz, a: Math.atan2(-s.nx, -s.nz), w: v.id === 'town' ? 8 : 12 + R() * 6, d: v.id === 'town' ? 12 : 15 + R() * 4, k: R() }); }
  }
}
export const KIND = { cot: { w: 9.5, d: 5.6, r: 5.6 }, long: { w: 14, d: 6, r: 7.6 }, barn: { w: 15, d: 8, r: 8.6 }, th1: { w: 6.4, d: 10, r: 4.5 }, th2: { w: 7.4, d: 10.5, r: 4.8 } };
frontages(TOWN, 7.8, .5, ['th1', 'th1', 'th2', 'th2'], 230);
for (const v of villages) frontages(v, 15, 4.5, ['cot', 'cot', 'cot', 'long', 'barn'], v.homes);
for (const h of houses) h.v.count = (h.v.count || 0) + 1;
// fields: three-field system, one corn, one barley, one resting
const FK = ['wheat', 'barley', 'fallow'];
for (const v of villages) {
  const rot = R() * .5 - .25, ca = Math.cos(rot), sa = Math.sin(rot), turn = R() * 0 + (v.id === 'thorn' ? .55 : hash(v.x | 0, v.z | 0) * 6.28);
  for (let gx = -9; gx <= 9; gx++) for (let gz = -11; gz <= 11; gz++) {
    const w = 74, d = 58, lx = gx * (w + 5) + (gz % 2) * 20, lz = gz * (d + 5), x = v.x + lx * ca - lz * sa, z = v.z + lx * sa + lz * ca, dist = Math.hypot(lx, lz);
    if (dist > v.field || dist < (v.farm ? 45 : 70)) continue; let ok = true;
    for (let i = -2; i <= 2 && ok; i++) for (let j = -2; j <= 2 && ok; j++) { const px = x + (i / 2 * w / 2) * ca - (j / 2 * d / 2) * sa, pz = z + (i / 2 * w / 2) * sa + (j / 2 * d / 2) * ca; if (Math.abs(px) > HALF - 30 || roadDist(px, pz) < 3.5 || riverDist(px, pz) < 52 || lakeDist(px, pz) < 45 || slope(px, pz) > (v.id === "fold" ? .27 : .15) || !free(px, pz, 2)) ok = false; }
    if (!ok || gardens.some(g => Math.hypot(g.x - x, g.z - z) < 48) || fields.some(f => f.v !== v && Math.hypot(f.x - x, f.z - z) < 82) || Math.hypot(x - 600, z + 215) < 230 || Math.hypot(x + 330, z + 462) < 110) continue;
    const sec = Math.floor(((Math.atan2(lz, lx) + turn + 12.56) % 6.283) / 2.0945) % 3, up = R() > .5;
    let type = FK[sec]; if (type === 'wheat' && R() < .45) type = 'stubble'; if (v.id === 'fold') type = R() < .7 ? 'pasture' : type; if (R() < .12) type = 'pasture';
    fields.push({ x, z, a: rot, w, d, type, up, v, k: R() });
  }
}
for (const f of fields) {
  const ca = Math.cos(f.a), sa = Math.sin(f.a);
  if (f.type === 'stubble') for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) if (R() < .85) { const lx = i * 10, lz = j * 11 + 2; stooks.push([f.x + lx * ca - lz * sa, f.z + lx * sa + lz * ca, R() * 3]); }
  if (f.k > .45) { const lz = f.d / 2 + 2.5; for (let i = -f.w / 2; i < f.w / 2; i += 2.6) if (R() < .93) hedges.push([f.x + i * ca - lz * sa, f.z + i * sa + lz * ca, .8 + R() * .5]); }
}
for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + .17, r = 13 + (i % 2) * 6; const x = 600 + Math.cos(a) * r, z = -215 + Math.sin(a) * r; if (roadDist(x, z) > 1.2) stalls.push([x, z, Math.atan2(-Math.cos(a), -Math.sin(a)), i]); }

const inField = (x, z, pad) => fields.some(f => { const dx = x - f.x, dz = z - f.z; if (dx * dx + dz * dz > 2800) return false; const c = Math.cos(f.a), s = Math.sin(f.a); return Math.abs(dx * c + dz * s) < f.w / 2 + pad && Math.abs(-dx * s + dz * c) < f.d / 2 + pad; });
export const forest = (x, z) => { const n = fbm(x / 420 + 3, z / 420 + 8, 4), d = riverDist(x, z); let f = n - .53 + smooth(500, 1300, d) * .13 + (z < 0 ? .03 : -.03); if (Math.hypot(x + 1450, z + 950) < 800) f += .16; if (Math.hypot(x - 280, z - 1450) < 520) f -= .2; return f; };
export const trees = [];
{ const st = 19; for (let z = -HALF + 10; z < HALF - 10; z += st) for (let x = -HALF + 10; x < HALF - 10; x += st) {
  const px = x + (R() - .5) * 16, pz = z + (R() - .5) * 16, f = forest(px, pz), lone = R() < .012, d = riverDist(px, pz), willow = d > 36 && d < 60 && R() < .22;
  if (f < .02 + R() * .05 && !lone && !willow) continue;
  if (d < 34 || lakeDist(px, pz) < 26 || slope(px, pz) > .85 || roadDist(px, pz) < 5) continue;
  if (Math.hypot(px - 600, pz + 215) < 205 || Math.hypot(px - 900, pz + 440) < 90 || Math.hypot(px - 300, pz + 1040) < 85 || Math.hypot(px + 930, pz - 450) < 60 || Math.hypot(px + 1810, pz + 1215) < 24) continue;
  if (villages.some(v => Math.hypot(px - v.x, pz - v.z) < v.r * .8 && R() < .9) || inField(px, pz, 4) || !free(px, pz, 5)) continue;
  if (blocked.some(b => Math.hypot(b[0][0] - px, b[0][1] - pz) < b[1])) continue;
  const high = ground(px, pz) > 150 + R() * 70; trees.push({ x: px, z: pz, s: (.9 + R() * .65) * (high ? .8 : 1), pine: high || R() < .06, t: R() });
} }
for (const g of gardens) if (g.k > .72) for (let i = 0; i < 4; i++) trees.push({ x: g.x + (i % 2 ? 3 : -3) + R() * 2, z: g.z + (i > 1 ? 5 : -4) + R() * 2, s: .38 + R() * .1, t: R() });

// --- painting the ground (canvas 2D, metres in, any window) ----------------
export function baseColour(x, z, h, sl) {
  const n = fbm(x / 160, z / 160, 4), m = noise(x / 31, z / 31), hi = smooth(130, 260, h + n * 60);
  let r = 88 + n * 46 + m * 12, g = 98 + n * 34 + m * 9, b = 58 + n * 22;
  r = lerp(r, 134, hi * .75); g = lerp(g, 122, hi * .75); b = lerp(b, 78, hi * .75);
  const rock = smooth(.5, .85, sl); r = lerp(r, 138, rock); g = lerp(g, 132, rock); b = lerp(b, 116, rock);
  const f = smooth(0, .05, forest(x, z)); r = lerp(r, 58, f * .85); g = lerp(g, 62, f * .85); b = lerp(b, 40, f * .85);
  return [r, g, b];
}
let base;
export function makeBase(doc) {
  const n = 800; base = doc.createElement('canvas'); base.width = base.height = n; const c = base.getContext('2d', { willReadFrequently: true }), im = c.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / n * SIZE - HALF, z = (j + .5) / n * SIZE - HALF, q = baseColour(x, z, ground(x, z), slope(x, z)), k = (j * n + i) * 4; im.data[k] = q[0]; im.data[k + 1] = q[1]; im.data[k + 2] = q[2]; im.data[k + 3] = 255; }
  c.putImageData(im, 0, 0);
}
const FC = { wheat: [196, 162, 92], stubble: [184, 164, 116], barley: [142, 142, 84], fallow: [122, 102, 78], pasture: [108, 118, 68] };
export const MASK = { none: 0, grass: 50, wheat: 100, barley: 150, stubble: 200, fallow: 250 };
export function paint(c, W, x0, z0, span, mask) {
  const s = W / span, fine = s > 1.6, X1 = x0 + span, Z1 = z0 + span, seen = (x, z, r) => x > x0 - r && x < X1 + r && z > z0 - r && z < Z1 + r;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round';
  if (mask) { c.fillStyle = `rgb(${MASK.grass},0,0)`; c.fillRect(0, 0, W, W); }
  else { c.imageSmoothingQuality = 'high'; const k = 800 / SIZE; c.drawImage(base, (x0 + HALF) * k, (z0 + HALF) * k, span * k, span * k, 0, 0, W, W); }
  c.setTransform(s, 0, 0, s, -x0 * s, -z0 * s);
  const line = (l, w, col, a = 1) => { c.globalAlpha = mask ? 1 : a; c.lineWidth = w; c.strokeStyle = mask ? 'rgb(0,0,0)' : col; c.beginPath(); l.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.globalAlpha = 1; };
  if (!mask) { line(river, 96, '#7f9048', .35); line(river, 70, '#8a7c55', .55); } line(river, 58, '#6b6248');
  { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.2832, r = lakeR(LAKE.x + Math.cos(a), LAKE.z + Math.sin(a)) + 14; c.lineTo(LAKE.x + Math.cos(a) * r, LAKE.z + Math.sin(a) * r); } c.fillStyle = mask ? 'rgb(0,0,0)' : '#8a7f5a'; c.fill(); }
  for (const v of [TOWN, ...villages]) if (seen(v.x, v.z, v.r) && !mask) { const g = c.createRadialGradient(v.x, v.z, 0, v.x, v.z, v.r); g.addColorStop(0, v === TOWN ? 'rgba(140,122,92,1)' : 'rgba(142,128,84,.55)'); g.addColorStop(v === TOWN ? .92 : .4, v === TOWN ? 'rgba(134,120,88,1)' : 'rgba(132,128,78,.3)'); g.addColorStop(1, 'rgba(130,128,78,0)'); c.fillStyle = g; c.fillRect(v.x - v.r, v.z - v.r, v.r * 2, v.r * 2); }
  if (mask) { c.fillStyle = 'rgb(0,0,0)'; c.beginPath(); c.arc(TOWN.x, TOWN.z, TOWN.r, 0, 7); c.fill(); }
  for (const f of fields) {
    if (!seen(f.x, f.z, 60)) continue; c.save(); c.translate(f.x, f.z); c.rotate(f.a);
    if (mask) { c.fillStyle = `rgb(${f.type === 'pasture' ? 50 : MASK[f.type]},0,0)`; c.fillRect(-f.w / 2, -f.d / 2, f.w, f.d); c.restore(); continue; }
    const q = FC[f.type], n = f.up ? 9 : 7, r = rng(f.k * 1e6), sw = (f.up ? f.w : f.d) / n;
    if (f.type !== 'pasture') { c.fillStyle = 'rgba(96,104,52,.8)'; c.fillRect(-f.w / 2 - 2, -f.d / 2 - 2, f.w + 4, f.d + 4); }
    for (let i = 0; i < n; i++) { const m = .9 + r() * .2; c.fillStyle = `rgba(${q[0] * m | 0},${q[1] * m | 0},${q[2] * m | 0},${f.type === 'pasture' ? .45 : 1})`; if (f.up) c.fillRect(-f.w / 2 + i * sw, -f.d / 2, sw - (f.type === 'pasture' ? 0 : .55), f.d); else c.fillRect(-f.w / 2, -f.d / 2 + i * sw, f.w, sw - (f.type === 'pasture' ? 0 : .55)); }
    if (fine && f.type !== 'pasture') { c.strokeStyle = 'rgba(60,42,20,.2)'; c.lineWidth = .28; c.beginPath(); if (f.up) for (let i = -f.w / 2 + .5; i < f.w / 2; i += .95) { c.moveTo(i, -f.d / 2); c.lineTo(i, f.d / 2); } else for (let i = -f.d / 2 + .5; i < f.d / 2; i += .95) { c.moveTo(-f.w / 2, i); c.lineTo(f.w / 2, i); } c.stroke(); }
    c.restore();
  }
  for (const g of gardens) { if (!seen(g.x, g.z, 20)) continue; c.save(); c.translate(g.x, g.z); c.rotate(-g.a); c.fillStyle = mask ? `rgb(${MASK.grass},0,0)` : g.k > .72 ? 'rgba(100,112,62,.6)' : 'rgba(108,94,68,.75)'; c.fillRect(-g.w / 2, -g.d / 2, g.w, g.d); if (!mask && g.k <= .72) { const r = rng(g.k * 1e6); for (let y = -g.d / 2 + .9; y < g.d / 2 - .5; y += 1.25) { const q = [[92, 104, 54], [104, 110, 62], [82, 98, 56], [120, 114, 70]][r() * 4 | 0]; c.fillStyle = `rgb(${q})`; if (!fine) c.fillRect(-g.w / 2 + .8, y - .3, g.w - 1.6, .6); else for (let x = -g.w / 2 + .9; x < g.w / 2 - .6; x += .62) if (r() < .9) { c.globalAlpha = .7 + r() * .3; c.beginPath(); c.arc(x, y, .22 + r() * .16, 0, 7); c.fill(); } c.globalAlpha = 1; } } c.restore(); }
  for (const h of houses) { if (!seen(h.x, h.z, 14)) continue; c.fillStyle = mask ? 'rgb(0,0,0)' : 'rgba(132,112,80,.5)'; c.beginPath(); c.ellipse(h.x + Math.sin(h.a) * 2, h.z + Math.cos(h.a) * 2, KIND[h.kind].w * .62, KIND[h.kind].d * .85, -h.a, 0, 7); c.fill(); }
  const spot = (x, z, r, col) => { if (!seen(x, z, r)) return; if (mask) { c.fillStyle = 'rgb(0,0,0)'; c.beginPath(); c.arc(x, z, r * .8, 0, 7); c.fill(); return; } const g = c.createRadialGradient(x, z, r * .4, x, z, r); g.addColorStop(0, col + 'f0'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x - r, z - r, r * 2, r * 2); };
  spot(300, -1040, 92, '#c4bba4'); spot(-1810, -1215, 24, '#3d352b'); spot(900, -440, 46, '#9a8d6e'); spot(128, 310, 24, '#97835f'); spot(-110, 108, 22, '#96825d'); spot(330, 1470, 34, '#8f8357'); spot(-330, -440, 46, '#a39a76'); spot(-600, 140, 16, '#97835f'); spot(1455, -755, 34, '#978763');
  for (const r of roads) { const b = r.box; if (b[2] < x0 - 9 || b[0] > X1 + 9 || b[3] < z0 - 9 || b[1] > Z1 + 9) continue; line(r.line, r.w + 2.6, '#8c8050', .5); line(r.line, r.w, '#a48f68', .95); if (fine && !mask) { line(r.line, r.w * .32, '#b7a37c', .55); for (const o of [-1, 1]) { const l = r.line.map((p, i) => { const q = r.line[Math.min(i + 1, r.line.length - 1)], u = r.line[Math.max(i - 1, 0)], L = Math.hypot(q[0] - u[0], q[1] - u[1]) || 1; return [p[0] - (q[1] - u[1]) / L * o * .75, p[1] + (q[0] - u[0]) / L * o * .75]; }); line(l, .3, '#6f5b3c', .5); } } }
  if (!mask) spot(600, -215, 32, '#a4987c'); else spot(600, -215, 40, '');
}

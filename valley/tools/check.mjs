// Walks everyone through a whole day without a browser: `npm run check`.
import * as L from '../src/land.js';
import * as F from '../src/folk.js';
import fs from 'node:fs';
let bad = 0; const check = (name, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${more ? `  (${more})` : ''}`); if (!ok) bad++; };
check('settlements have houses', [L.TOWN, ...L.villages.filter(v => !v.farm)].every(v => v.count >= 5));
check('the valley is lived in', F.people.length > 400, `${F.people.length} people, ${F.groups.length} parties`);
let nan = 0, wet = 0, jump = 0; const last = new Map();
for (let t = 5.5; t < 20.9; t += .05) {
  for (const p of F.people) {
    const o = F.place(p, t); if (!Number.isFinite(o.x + o.z + o.dir)) { nan++; continue; }
    if (!o.hide && L.riverDist(o.x, o.z) < 20 && Math.abs(o.x - L.BRIDGE.x) > 6) wet++;
    const q = last.get(p); if (q && Math.hypot(q[0] - o.x, q[1] - o.z) > .05 * F.PACE * 1.1 + 14) jump++; last.set(p, [o.x, o.z]);
  }
  for (const g of F.groups) { F.placeParty(g, t); for (const m of g.members) if (!Number.isFinite(m.now.x + m.now.z)) nan++; }
}
check('everyone is somewhere all day', nan === 0, `${nan}`);
check('nobody walks on the river', wet === 0, `${wet}`);
check('nobody jumps across the map', jump === 0, `${jump}`);
check('your party reaches the market today', F.YOU.t0 + F.YOU.len / F.PACE / F.YOU.pace < 18);

// --- the people themselves: every movement must loop, keep its feet still on the ground and its hands where hands go
const bin = fs.readFileSync(new URL('../src/assets/people.bin', import.meta.url)), hl = bin.readUInt32LE(0), H = JSON.parse(bin.subarray(4, 4 + hl)), base = 4 + Math.ceil(hl / 4) * 4, code = fs.readFileSync(new URL('../src/people.js', import.meta.url), 'utf8');
check('people download is small', bin.length < 1.6e6, `${(bin.length / 1e6).toFixed(2)} MB`);
const N = H.bones.length, W = N * 4 + 3, raw = new Int16Array(bin.buffer.slice(bin.byteOffset + base + H.moves.at, bin.byteOffset + base + H.moves.at + H.moves.len)), I = n => H.bones.indexOf(n), S = H.skel.man;
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], turn = (q, v) => { const [x, y, z, w] = q, [a, b, c] = v, tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx]; };
function joints(f) { const o = f * W, A = [], X = []; for (let j = 0; j < N; j++) { A[j] = mul([0, 1, 2, 3].map(c => raw[o + j * 4 + c] / 32767), S.fix[j]); const p = H.parent[j]; X[j] = p < 0 ? [0, 1, 2].map(c => raw[o + N * 4 + c] / 500 * S.leg) : turn(A[p], S.rest[j].map((v, c) => v - S.rest[p][c])).map((v, c) => v + X[p][c]); } return X; }
const far = (a, b) => Math.max(...a.map((p, j) => Math.hypot(p[0] - b[j][0], p[1] - b[j][1], p[2] - b[j][2]))), rough = [], slide = [], wave = [];
for (const [n, c] of Object.entries(H.clips)) {
  const X = Array.from({ length: c.n }, (_, i) => joints(c.row + i)), step = X.map((x, i) => i ? far(x, X[i - 1]) : 0), seam = far(X[c.n - 1], X[0]); if (seam > Math.max(...step) * 1.5 + .02) rough.push(`${n} ${seam.toFixed(2)} m`);
  if (c.travel) { const v = c.travel * S.leg / c.n; let s = 0; for (let i = 1; i < c.n; i++) { const low = [I('LeftToeBase'), I('RightToeBase')].sort((a, b) => X[i][a][1] - X[i][b][1])[0]; s += Math.abs(X[i][low][2] - X[i - 1][low][2] + v); } if (s / c.n > v * .35) slide.push(`${n} ${(s / c.n / v * 100).toFixed(0)}%`); }
  if (/talk|idle|wait|look|drink/.test(n)) { const up = X.filter(x => Math.min(x[I('LeftHand')][1], x[I('RightHand')][1]) > x[I('Head')][1]).length; if (up) wave.push(n); }
}
check('movements loop without a jerk', !rough.length, rough.join(', ')); check('feet stay put while walking', !slide.length, slide.join(', ')); check('nobody talks with both hands in the air', !wave.length, wave.join(', '));
const used = [...code.slice(code.indexOf('const DO ='), code.indexOf('did = {}')).matchAll(/'([a-z0-9]+)'/g)].map(m => m[1]).filter(n => !/axe|hoe/.test(n)); check('every job has a movement', used.every(n => H.clips[n] || n === 'rake' || n === 'hammer' || n === 'scythe'), used.filter(n => !H.clips[n]).join());
process.exit(bad ? 1 : 0);

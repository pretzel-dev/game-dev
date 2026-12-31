// Walks everyone through a whole day without a browser: `npm run check`.
import * as L from '../src/land.js';
import * as F from '../src/folk.js';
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
process.exit(bad ? 1 : 0);

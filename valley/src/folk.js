// Everyone in the valley and what they do today. A person's place is a function of the time alone.
import * as L from './land.js';
const { rng, route, houses, fields, villages, TOWN, SPECIAL: S } = L;
export const PACE = 190, REAL = 100; // metres an hour on foot; real seconds in an hour
const R = rng(1204), pick = a => a[Math.floor(R() * a.length)], rand = (a, b) => a + R() * (b - a);
const MEN = 'Wat Hob Adam Hugh Ralf Piers Simon Giles Robin Tom Will Perkin Odo Gregory Martin Osbert Stephen Alan Jankin Rolf Edmund Colin Bennet Drew Ivo Lambert Miles Noll Roger Saer'.split(' '), WOMEN = 'Maud Joan Agnes Tib Alys Edith Isolde Cecily Emma Hawise Marjory Avice Beatrix Christian Denise Ellen Goda Helewise Ida Juliana Kit Lettice Mabel Nest Petronel Sabin Thea Wymark'.split(' ');
const BY = 'Attwell Hayward Longacre Brook Reed Underhill Fuller Marsh Hollis Pike Greenleaf Barley Croft Redhead Stile Gosling Thorne Wren Barrow Sharp Winter Rudd Coppin Dale Fenn Garth Lark Mudd Nettle Oxley'.split(' ');
const DYE = [[.32, .2, .11], [.28, .26, .2], [.42, .33, .2], [.2, .24, .14], [.16, .2, .28], [.36, .12, .08], [.48, .42, .3], [.24, .17, .13], [.45, .3, .1], [.13, .16, .2]], RICH = [[.34, .07, .05], [.08, .13, .26], [.1, .2, .11], [.42, .28, .08], [.2, .08, .15]], LINEN = [[.72, .68, .58], [.62, .55, .42], [.78, .75, .68]], HOSE = [[.2, .15, .1], [.28, .24, .18], [.14, .15, .17]], STRAW = [.62, .47, .2];
export const people = [], groups = [], herds = [];
function look(sex, rich) { const kind = sex === 'f' ? 'woman' : R() < .45 ? 'hat' : 'man'; return { kind, a: rich ? pick(RICH) : pick(DYE), b: sex === 'f' ? pick(LINEN) : pick(HOSE), c: sex === 'f' ? pick(LINEN) : kind === 'hat' ? STRAW : pick(DYE), skin: rand(.75, 1.15), h: rand(.94, 1.05) }; }
const spot = (x, z, r = 0) => ({ x: x + rand(-r, r), z: z + rand(-r, r) });
const inField = f => { const u = rand(-.42, .42) * f.w, v = rand(-.42, .42) * f.d, c = Math.cos(f.a), s = Math.sin(f.a); return { x: f.x + u * c - v * s, z: f.z + u * s + v * c, dir: f.a + (R() < .5 ? 0 : Math.PI), roam: 5 }; };
function plan(p, home, list) { // list: [time, place, words, pose, hidden]
  let from = home; p.day = [{ t: 0, at: home, path: null, len: 0, act: 'At home', hide: true }];
  for (let [t, to, act, pose, hide] of list) { const was = p.day[p.day.length - 1]; t = Math.max(t, was.t + was.len / PACE); const path = to === from ? null : route(from, to); let len = 0, cum = [0]; if (path) for (let i = 1; i < path.length; i++) { len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); cum.push(len); } p.day.push({ t, at: to, path, cum, len, act, pose, hide }); from = to; }
}
const WORK = { wheat: [['Cutting wheat', 1.0, 'm'], ['Binding sheaves', 1.15, 'f'], ['Gathering sheaves', 1.1]], stubble: [['Stacking sheaves', .5], ['Gleaning fallen grain', 1.2, 'f']], barley: [['Weeding the barley', 1.1], ['Checking the barley', 0]], fallow: [['Spreading dung', .5], ['Breaking clods', .6, 'm']] };
const houseOf = new Map();
for (const v of [TOWN, ...villages]) {
  const mine = houses.filter(h => h.v === v && h.kind !== 'barn'), town = v === TOWN;
  const fs = fields.filter(f => f.v === v && f.type !== 'pasture').sort((a, b) => Math.hypot(a.x - v.x, a.z - v.z) - Math.hypot(b.x - v.x, b.z - v.z)).slice(0, 14), wheat = fs.filter(f => f.type === 'wheat');
  mine.forEach((h, hi) => {
    if (town && hi % 5 > 2) return; const by = pick(BY), n = town ? 2 : 2 + Math.floor(R() * 3), home = { x: h.door[0], z: h.door[1] }; h.folk = []; h.by = by;
    for (let i = 0; i < n; i++) {
      const sex = i === 0 ? 'm' : i === 1 ? 'f' : pick(['m', 'f']), kid = i > 1 && R() < .6, p = { name: `${pick(sex === 'm' ? MEN : WOMEN)} ${by}`, sex, kid, home: h, v, age: kid ? Math.floor(rand(6, 13)) : i > 1 ? Math.floor(rand(15, 22)) : Math.floor(rand(24, 58)), ...look(sex, town && R() < .22), ph: R() * 6 }; if (kid) p.h = .5 + p.age * .032;
      const leave = rand(5.7, 7.3), noon = rand(11.8, 12.6), dusk = rand(17.2, 18.4), bed = dusk + rand(1, 2);
      if (town) {
        const jobs = ['Baker', 'Weaver', 'Chandler', 'Cooper', 'Tanner', 'Potter', 'Clerk', 'Fuller', 'Spicer', 'Cordwainer', 'Porter', 'Mason'], sq = () => { const a = R() * 6.28, r = rand(6, 24); return { ...spot(600 + Math.cos(a) * r, -215 + Math.sin(a) * r), roam: 2 }; };
        p.trade = kid ? 'Child' : pick(jobs); const lane = pick(mine), other = { x: lane.door[0], z: lane.door[1] };
        plan(p, home, kid ? [[leave + 1, sq(), 'Playing in the market', .1], [noon, home, 'Eating', 0, true], [noon + 1, sq(), 'Watching the stalls', 0], [dusk, home, 'At home', 0, true]] : R() < .5 ? [[leave, sq(), p.trade === 'Porter' ? 'Unloading carts' : 'Selling at the market', .15], [noon + rand(0, 1), other, 'Visiting', 0], [noon + 2, sq(), 'Haggling over the price', 0], [dusk, home, 'At home', 0, true]] : [[leave + rand(0, 2), other, 'Making a delivery', 0], [noon - rand(0, 1.5), sq(), 'Buying bread', 0], [noon + 1, { ...home, roam: 1 }, 'Working at the door', .4], [dusk, spot(S.tchurch[0] + 8, S.tchurch[1] + 14, 5), 'Going to church', 0], [bed, home, 'At home', 0, true]]);
      } else {
        const f = kid || !fs.length ? null : pick(v.id === 'thorn' && R() < .5 && wheat.length ? wheat.slice(0, 2) : fs); let w = f && pick(WORK[f.type].filter(q => !q[2] || q[2] === sex)), place = f && inField(f);
        p.trade = kid ? 'Child' : pick(['Farmhand', 'Farmhand', 'Free tenant', 'Ploughman', 'Hedger']);
        const common = v.id === 'thorn' ? { x: S.alehouse[0] + 2, z: S.alehouse[1] + 9 } : v.id === 'cross' ? { x: S.inn[0] - 4, z: S.inn[1] + 12 } : { x: v.x + 3, z: v.z + 5 };
        if (v.id === 'mere' && R() < .55 && !kid) { p.trade = 'Fisher'; place = { ...spot(S.jetty[0], S.jetty[1] + 6, 9), roam: 2 }; w = ['Mending nets', .7]; }
        if (v.id === 'ash' && R() < .5 && !kid) { p.trade = 'Woodcutter'; place = { ...spot(-1400, -760, 26), roam: 1 }; w = ['Splitting logs', .8]; }
        if (v.id === 'fold' && R() < .6 && !kid) { p.trade = 'Shearer'; place = { ...spot(S.shearing[0], S.shearing[1], 14), roam: 1 }; w = ['Packing wool', .7]; }
        if (!place) { place = { ...spot(v.x, v.z, 28), roam: 3 }; w = kid ? [pick(['Chasing geese', 'Fetching water', 'Playing', 'Scaring crows']), .1] : ['Mending a fence', .5]; }
        plan(p, home, [[leave, place, w[0], w[1]], [noon, i % 2 ? place : home, i % 2 ? 'Resting in the shade' : 'Eating', 0, !(i % 2)], [noon + .9, place, w[0], w[1]], ...(R() < .45 && !kid ? [[dusk, { ...spot(common.x, common.z, 5) }, 'Drinking with neighbours', 0]] : []), [bed, home, 'At home', 0, true]]);
      }
      people.push(p); h.folk.push(p);
    }
  });
}
function solo(name, trade, lk, home, list, extra) { const p = { name, trade, sex: lk.kind === 'woman' ? 'f' : 'm', ...lk, ph: R() * 6, ...extra }; plan(p, home, list); people.push(p); return p; }
const at = (k, r = 3) => ({ ...spot(S[k][0], S[k][1], r) });
solo('Gerard Quill', 'Miller', { ...look('m'), a: [.6, .57, .5] }, { x: S.mill[0] + 3, z: S.mill[1] + 8 }, [[5.8, { x: S.mill[0] - 2, z: S.mill[1] + 10, roam: 2 }, 'Weighing grain', .3], [19, { x: S.mill[0] + 3, z: S.mill[1] + 8 }, 'At home', 0, true]]);
for (let i = 0; i < 9; i++) solo(`Brother ${['Anselm', 'Cuthred', 'Bede', 'Oswin', 'Felix', 'Aldric', 'Godric', 'Wulf', 'Luke'][i]}`, 'Monk', { kind: 'man', a: [.13, .1, .08], b: [.13, .1, .08], c: [.13, .1, .08], skin: 1, h: 1 }, at('priory'), [[5.6 + i * .06, { x: -331 + (i % 3) * 5, z: -441 + (i % 4) * 4, roam: 4 }, 'Tending the herb garden', .8], [9 + i * .02, { x: -326, z: -450 }, 'At prayer', 0, true], [10, { x: -334 + i * 2.4, z: -436, roam: 5 }, i % 2 ? 'Reading' : 'Drawing water', .1], [18, at('priory'), 'At prayer', 0, true]]);
for (let i = 0; i < 11; i++) solo(`${pick(MEN)} ${pick(BY)}`, 'Quarryman', look('m'), { x: 300, z: -968 }, [[5.5, { ...spot(300, -1035, 34), roam: 1 }, pick(['Splitting stone', 'Dressing a block', 'Levering stone']), .7], [18.5, { x: 300, z: -968 }, 'At home', 0, true]]);
for (let i = 0; i < 4; i++) solo(`${pick(i % 2 ? WOMEN : MEN)} Collier`, 'Charcoal burner', { ...look(i % 2 ? 'f' : 'm'), a: [.1, .09, .08], skin: .6 }, at('burners', 6), [[5.5, { ...spot(...S.burners, 9), roam: 2 }, 'Watching the charcoal', .2], [20, at('burners', 6), 'Asleep', 0, true]]);
for (let i = 0; i < 6; i++) solo(`${pick(MEN)} ${pick(BY)}`, 'Guard', { ...look('m'), kind: 'man', a: [.34, .05, .05], c: [.2, .21, .23] }, { x: 604, z: -60 }, [[5.5, i < 2 ? { x: 596 + i * 8, z: -44 } : i < 4 ? { x: 594 + i * 3, z: -384 } : { x: 890 + i * 2, z: -418 }, i < 4 ? 'Watching the gate' : 'On watch', 0]]);

// travellers: a party walks one road all day
function party(o) { const pts = []; for (let i = 1; i < o.via.length; i++) { const r = route({ x: o.via[i - 1][0], z: o.via[i - 1][1] }, { x: o.via[i][0], z: o.via[i][1] }); pts.push(...(i > 1 ? r.slice(1) : r)); } let len = 0; const cum = [0]; for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(len); } const g = { pace: 1, t0: 6, ...o, path: pts, cum, len }; g.members.forEach(m => { m.group = g; m.ph = R() * 6; }); const load = g.members.find(m => m.kind === 'packs'); if (load) load.of = g.members.find(m => m.kind === 'horse'); groups.push(g); return g; }
const M = (name, trade, back, lat, lk, x = {}) => ({ name, trade, back, lat, ...lk, sex: lk.kind === 'woman' ? 'f' : 'm', ...x }), beast = (kind, back, lat, a, b = [.08, .06, .05], c = [.7, .66, .55]) => ({ kind, back, lat, a, b, c, skin: 1, h: 1, animal: true }), cart = (back, load, lat = 0) => ({ kind: 'cart', back, lat, a: [.27, .19, .12], b: load, c: load, skin: 1, h: 1, animal: true, still: true });
const sq = [600, -215], thorn = [-650, 150], cross = [100, 330], fold = [260, 1420], barrow = [1500, 890], ash = [-1330, -900], mere = [1430, -640], west = [-2790, 330], east = [2790, 1560], pri = [-330, -400], qy = [300, -960], mill = [-120, 112];
export const YOU = party({ id: 'you', title: 'You and three friends', what: 'Taking wool to market', from: 'Thornhay', to: 'Stannerby', carry: '4 packs of wool', via: [thorn, sq], t0: 6.6, members: [
  M('You', 'Hired hand', 0, .7, { kind: 'man', a: [.13, .2, .26], b: [.24, .18, .12], c: [.36, .15, .08], skin: 1, h: 1.02 }, { me: true, staff: true }),
  M('Tib Rudd', 'Cook and healer', 1.4, -.6, { kind: 'woman', a: [.36, .27, .1], b: LINEN[0], c: LINEN[2], skin: .9, h: .97 }, { note: 'Joined you in spring' }),
  M('Old Saer', 'Former soldier', 5.6, 1, { kind: 'man', a: [.2, .19, .17], b: HOSE[2], c: [.16, .17, .2], skin: 1, h: 1.04 }, { note: 'Fought in the north', staff: true }),
  M('Perkin', 'Runaway, aged 13', 4.4, -1.1, { kind: 'hat', a: [.42, .33, .2], b: HOSE[1], c: STRAW, skin: 1.05, h: .85 }, { note: 'Hungry when you met' }),
  beast('horse', 3.4, .1, [.2, .15, .11]), { ...beast('packs', 3.4, .1, [.5, .45, .35], [.62, .57, .45]), still: true }, beast('dog', -2, -1, [.3, .22, .12])] });
const carter = (title, what, from, to, carry, via, t0, load, ox) => party({ title, what, from, to, carry, via, t0, pace: ox ? .75 : .95, members: [cart(3.4, load), ...(ox ? [beast('ox', 0, .5, [.3, .17, .09]), beast('ox', 0, -.5, [.36, .26, .16])] : [beast('horse', 0, 0, pick([[.16, .1, .07], [.3, .2, .12], [.4, .37, .33]]))]), M(title, 'Carter', .2, 1.6, look('m'), { staff: true })] });
carter('Bennet Dale', 'Hauling grain to the mill', 'Thornhay', 'The watermill', '14 sacks of wheat', [thorn, mill], 7.2, [.55, .46, .3], true);
carter('Ivo Lark', 'Taking flour to the bakers', 'The watermill', 'Stannerby', '10 sacks of flour', [mill, sq], 6.2, [.72, .69, .6]);
carter('Rolf Winter', 'Bringing stone for the church', 'The quarry', 'Stannerby', '3 cut blocks', [qy, sq], 6.8, [.55, .52, .46], true);
carter('Emma Fuller', 'Delivering ale', 'Penny Cross', 'Low Barrow', '6 barrels', [cross, barrow], 5.6, [.3, .19, .1]);
carter('Hugh Pike', 'Taking fish to market', 'Mereside', 'Stannerby', '5 baskets of eels', [mere, sq], 6.4, [.32, .35, .33]);
carter('Colin Reed', 'Taking charcoal to the smiths', 'Ashwold', 'Stannerby', '20 bags of charcoal', [ash, sq], 5.8, [.06, .055, .05]);
carter('Joan Garth', 'Carting hay', 'Low Barrow', 'Penny Cross', 'A load of hay', [barrow, cross], 7, [.55, .45, .2], true);
carter('Drew Coppin', 'Bringing salt from the coast', 'The east road', 'Stannerby', '8 sacks of salt', [east, cross, sq], 5.2, [.75, .74, .7]);
carter('Alan Stile', 'Taking wool down the hill', 'Upper Fold', 'Stannerby', '12 packs of wool', [fold, cross, sq], 6.1, [.66, .62, .52]);
party({ title: 'Pilgrims', what: "Walking to the saint's bones", from: 'The west road', to: "St Orrin's Priory", via: [west, thorn, cross, sq, pri], t0: 4.9, carry: 'Bread and candles', pace: 1.25, members: Array.from({ length: 9 }, (_, i) => { const f = i % 2; return M(`${pick(f ? WOMEN : MEN)} ${pick(BY)}`, pick(['Pilgrim', 'Pilgrim', 'Widow', 'Penitent']).replace('Widow', f ? 'Widow' : 'Pilgrim'), i * 1.5, (i % 3 - 1) * .9, look(f ? 'f' : 'm'), { staff: i % 3 !== 1 }); }) });
party({ title: 'A wedding party', what: 'Walking to church', from: 'Penny Cross', to: 'Thornhay church', via: [cross, thorn, [-615, 192]], t0: 6.9, pace: .9, carry: 'Flowers and a cake', members: Array.from({ length: 14 }, (_, i) => { const f = i % 2; return M(i === 0 ? 'Miles Croft' : i === 1 ? 'Avice Hollis' : `${pick(f ? WOMEN : MEN)} ${pick(['Croft', 'Hollis'])}`, i === 0 ? 'Groom' : i === 1 ? 'Bride' : 'Wedding guest', (i >> 1) * 1.7, f ? .6 : -.6, { ...look(f ? 'f' : 'm', true), ...(i === 1 ? { a: [.13, .24, .4], c: [.85, .82, .74] } : {}) }); }) });
party({ title: 'The tax collector', what: 'Counting what each village owes', from: 'Stannerby', to: 'Upper Fold', via: [sq, cross, fold], t0: 6.5, pace: 1.1, carry: 'A locked chest', members: [cart(3.2, [.14, .1, .07]), beast('horse', 0, 0, [.12, .09, .08]), M('Lambert Sharp', 'Tax collector', 1, 1.6, { kind: 'man', a: [.06, .1, .28], b: HOSE[2], c: [.06, .06, .08], skin: 1, h: 1 }), M('Roger Mudd', 'Guard', -2.6, .9, { kind: 'man', a: [.34, .05, .05], b: HOSE[2], c: [.2, .21, .23], skin: 1, h: 1.04 }, { staff: true }), M('Osbert Fenn', 'Guard', 6.2, -.8, { kind: 'man', a: [.34, .05, .05], b: HOSE[2], c: [.2, .21, .23], skin: 1, h: 1.02 }, { staff: true })] });
party({ title: 'A drover', what: 'Driving cattle to market', from: 'The west road', to: 'Stannerby', via: [west, thorn, cross, sq], t0: 4.4, pace: .85, carry: '9 cattle', members: [...Array.from({ length: 9 }, (_, i) => beast('ox', i * 1.5, (i % 3 - 1) * 1.3, pick([[.3, .17, .09], [.12, .09, .07], [.5, .42, .32], [.36, .24, .13]]))), M('Noll Barrow', 'Drover', 14.5, .4, look('m'), { staff: true }), beast('dog', 13, -1.4, [.1, .09, .08])] });
party({ title: 'A friar', what: 'Preaching at the crossroads', from: "St Orrin's Priory", to: 'Low Barrow', via: [pri, sq, cross, barrow], t0: 5.5, carry: 'Nothing', members: [M('Brother Tancred', 'Friar', 0, .3, { kind: 'man', a: [.3, .27, .22], b: [.3, .27, .22], c: [.3, .27, .22], skin: 1, h: 1 }, { staff: true })] });
party({ title: 'Players', what: 'Going to the fair', from: 'The east road', to: 'Thornhay', via: [east, cross, thorn], t0: 4.6, carry: 'Masks, drums and a bear skin', members: [cart(3.3, [.5, .1, .08]), beast('horse', 0, 0, [.42, .4, .36]), M('Juliana Wren', 'Singer', -2, .6, { ...look('f', true), a: [.42, .28, .08] }), M('Piers Nettle', 'Juggler', 6, -.5, { ...look('m', true) }), M('Kit Oxley', 'Drummer', 6.6, .8, look('m', true))] });

// flocks and cattle
const flock = (n, kind, x, z, r, cols, who) => { herds.push({ x, z, r, kind, who, list: Array.from({ length: n }, () => { const a = R() * 6.28, d = Math.sqrt(R()) * r; return { x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, dir: R() * 6.28, a: pick(cols), ph: R() * 6.28, s: rand(.9, 1.1) }; }) }); };
const WOOL = [[.66, .62, .52], [.6, .55, .45], [.72, .69, .6], [.2, .16, .13]], COW = [[.3, .17, .09], [.12, .09, .07], [.5, .42, .32]];
fields.filter(f => f.type === 'fallow' || f.type === 'pasture').forEach((f, i) => { if (i % 4 === 0) flock(16, 'sheep', f.x, f.z, 24, WOOL); else if (i % 9 === 1) flock(6, 'ox', f.x, f.z, 24, COW); });
for (const [x, z] of [[420, 1330], [120, 1560], [430, 1560], [-20, 1330], [330, 1475]]) flock(x === 330 ? 34 : 26, 'sheep', x, z, x === 330 ? 15 : 34, WOOL);
[['Hawise Lark', 420, 1330], ['Martin Garth', 120, 1560], ['Edmund Garth', 430, 1560]].forEach(([n, x, z]) => solo(n, 'Shepherd', { ...look(n[0] === 'H' ? 'f' : 'm') }, { x: 260, z: 1420 }, [[5.4, { x: x + 5, z: z + 6, roam: 6 }, 'Watching the sheep', 0], [19, { x: 260, z: 1420 }, 'At home', 0, true]], { staff: true }));

export function along(path, cum, s, lat, out) { let a = 0, b = cum.length - 1; s = Math.max(0, Math.min(cum[b], s)); while (b - a > 1) { const m = (a + b) >> 1; cum[m] <= s ? a = m : b = m; } const p = path[a], q = path[b], L = cum[b] - cum[a] || 1, t = (s - cum[a]) / L, dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L; out.x = p[0] + dx * L * t + dz * -lat; out.z = p[1] + dz * L * t + dx * lat; out.dir = Math.atan2(dx, dz); return out; }
// At work: stand and work, now and then walk a few steps to the next spot. Still a function of the time alone.
const STAY = .16, th = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
function settle(p, d, t, o) {
  const roam = d.at.roam || 0, base = d.at.dir ?? p.ph; o.pose = d.pose || 0; o.hide = !!d.hide; o.act = d.act; o.going = null; o.walk = 0; o.dist = 0; o.x = d.at.x; o.z = d.at.z; o.dir = base; if (!roam || d.hide) return;
  const since = t - (d.t + d.len / PACE), n = Math.floor(since / STAY), at = k => k < 0 ? [0, 0] : [(th(k + p.ph * 91) * 2 - 1) * roam, (th(k * 3 + p.ph * 57) * 2 - 1) * roam * .6], a = at(n - 1), b = at(n), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), s = (since - n * STAY) * PACE * .7, f = L ? Math.min(1, s / L) : 1;
  o.x += a[0] + dx * f; o.z += a[1] + dz * f; if (f < 1) { o.walk = 1; o.dist = s; o.dir = Math.atan2(dx, dz); } else o.dir = base + (th(n + p.ph * 33) - .5) * 1.6;
}
// a grazing beast: head down for a while, then a few slow steps to fresh grass
export function wander(a, c) {
  const T = 19, W = 5, u = c / T + a.ph * 3, n = Math.floor(u), s = (u - n) * T, at = k => [(th(k + a.ph * 17) * 2 - 1) * 1.5, (th(k * 3 + a.ph * 29) * 2 - 1) * 1.5], p = at(n - 1), q = at(n), dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz), f = Math.min(1, s / W), e = th(n + a.ph * 7) > .22, was = at(n - 2), d0 = Math.atan2(p[0] - was[0], p[1] - was[1]), d1 = Math.atan2(dx, dz), t = Math.min(1, s / 2);
  a.nx = a.x + p[0] + dx * f; a.nz = a.z + p[1] + dz * f; a.nd = d0 + Math.atan2(Math.sin(d1 - d0), Math.cos(d1 - d0)) * t * t * (3 - 2 * t); a.go = f < 1 ? len * f : null; a.eat = e;
}
// fills p.now = { x, z, dir, walk, dist, pose, hide, act, going }
export function place(p, t) {
  const o = p.now ??= {}; let i = p.day.length - 1; while (i && p.day[i].t > t) i--; const d = p.day[i], s = (t - d.t) * PACE * (p.kid ? 1.1 : 1);
  if (d.path && s < d.len) { along(d.path, d.cum, s, (p.ph % 1.6) + .3, o); o.walk = 1; o.dist = s; o.pose = 0; o.hide = false; o.act = 'Walking'; o.going = d.act; }
  else settle(p, d, t, o);
  return o;
}
export function placeParty(g, t) { let s = (t - g.t0) * PACE * g.pace; g.s = s; g.state = s < 0 ? 'before' : s > g.len ? 'done' : 'going'; for (const m of g.members) { const o = m.now ??= {}, q = s - m.back; along(g.path, g.cum, q, m.lat, o); if (g.state === 'done') { o.x += Math.sin(m.ph * 7) * 3; o.z += Math.cos(m.ph * 7) * 3; } o.walk = m.still || g.state !== 'going' ? 0 : 1; o.dist = q; o.pose = 0; o.hide = g.state === 'before' && !g.id; } }

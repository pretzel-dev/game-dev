// The rules: goods, prices, your company, work, property and the road. Plain data and functions, no graphics, so it can be tested alone.
import { rng, route, riverDist, BRIDGE } from './land.js';
export const SAVE_V = 1, DAWN = 5.5, DUSK = 20.9, PACE = 190, DAYLEN = DUSK - DAWN;
// weight is what one takes up; base is the usual price in pence
export const GOODS = {
  wheat: { n: 'Wheat', u: 'sack', w: 3, base: 12 }, flour: { n: 'Flour', u: 'sack', w: 3, base: 18 }, barley: { n: 'Barley', u: 'sack', w: 3, base: 8 }, ale: { n: 'Ale', u: 'barrel', w: 4, base: 20 },
  wool: { n: 'Wool', u: 'pack', w: 3, base: 46 }, cloth: { n: 'Cloth', u: 'bolt', w: 2, base: 84 }, fish: { n: 'Fish', u: 'basket', w: 2, base: 14 }, timber: { n: 'Timber', u: 'load', w: 5, base: 15 },
  charcoal: { n: 'Charcoal', u: 'bag', w: 2, base: 12 }, iron: { n: 'Iron', u: 'bar', w: 3, base: 38 }, tools: { n: 'Tools', u: 'crate', w: 2, base: 62 }, salt: { n: 'Salt', u: 'sack', w: 2, base: 24 } };
// makes and uses are per day. turns: [what goes in, what comes out, most batches a day]
export const PLACES = {
  town: { n: 'Stannerby', x: 608, z: -190, uses: { flour: 8, ale: 4, fish: 5, salt: 1.5, cloth: .6, timber: 3, tools: .5 }, turns: [[{ wool: 1 }, { cloth: 1 }, 3.2], [{ iron: 1, charcoal: 2 }, { tools: 1.2 }, 2]] },
  thorn: { n: 'Thornhay', x: -648, z: 146, makes: { wheat: 17 }, uses: { ale: 1.4, fish: 1, salt: .5, tools: .4, cloth: .3, timber: .8 } },
  mill: { n: 'Watermill', x: -118, z: 114, turns: [[{ wheat: 1 }, { flour: 1 }, 15]] },
  cross: { n: 'Penny Cross', x: 104, z: 326, uses: { ale: 1.4, flour: 1.5, fish: 1, tools: .3, charcoal: .6 }, turns: [[{ barley: 1 }, { ale: 1 }, 11]] },
  ash: { n: 'Ashwold', x: -1330, z: -896, makes: { timber: 7, charcoal: 7 }, uses: { flour: 1.6, ale: 1, tools: .5, salt: .3, cloth: .2 } },
  fold: { n: 'Upper Fold', x: 262, z: 1416, makes: { wool: 3.6 }, uses: { flour: 1.6, ale: .8, salt: .5, tools: .3, timber: .6 } },
  barrow: { n: 'Low Barrow', x: 1498, z: 888, makes: { barley: 13 }, uses: { ale: 1.2, fish: .8, tools: .4, salt: .4, cloth: .2, timber: .6 } },
  mere: { n: 'Mereside', x: 1428, z: -644, makes: { fish: 8 }, uses: { flour: 1.6, ale: 1, salt: 1.2, timber: .8, tools: .3, cloth: .2 } } };
for (const p of Object.values(PLACES)) { p.makes ??= {}; p.uses ??= {}; p.turns ??= []; const flow = {}; const add = (g, v) => { flow[g] = Math.max(flow[g] || 0, v); }; for (const o of [p.makes, p.uses]) for (const g in o) add(g, o[g]); for (const [a, b, m] of p.turns) { for (const g in a) add(g, a[g] * m); for (const g in b) add(g, b[g] * m); } p.ideal = {}; for (const g in GOODS) if (flow[g]) p.ideal[g] = Math.max(3, flow[g] * 3); }
// carts seen on the roads: whose, from, to, what, how much they can load
export const CARTS = { 'Bennet Dale': ['thorn', 'mill', 'wheat', 14], 'Ivo Lark': ['mill', 'town', 'flour', 11], 'Emma Fuller': ['cross', 'barrow', 'ale', 7], 'Hugh Pike': ['mere', 'town', 'fish', 7], 'Colin Reed': ['ash', 'town', 'charcoal', 9], 'Joan Garth': ['barrow', 'cross', 'barley', 10], 'Alan Stile': ['fold', 'town', 'wool', 4], 'Drew Coppin': ['away', 'town', 'salt', 5] };
export const HOLD = {
  strips: { n: 'Two strips of land', at: 'thorn', cost: 240, known: 8, out: { wheat: 2.4 } }, flock: { n: 'A flock of sheep', at: 'fold', cost: 420, known: 12, out: { wool: .9 } }, boat: { n: 'A fishing boat', at: 'mere', cost: 280, known: 8, out: { fish: 2.4 } },
  kiln: { n: 'A charcoal kiln', at: 'ash', cost: 230, known: 8, out: { charcoal: 2.4 } }, brew: { n: 'A brewhouse', at: 'cross', cost: 480, known: 14, in: { barley: 2 }, out: { ale: 2 } }, loom: { n: 'A weaving shop', at: 'town', cost: 680, known: 20, in: { wool: 1 }, out: { cloth: 1 } }, smithy: { n: 'A smithy', at: 'town', cost: 960, known: 30, in: { iron: 1, charcoal: 2 }, out: { tools: 1.4 } } };
export const RANKS = [['Hired hand', 'Be worth 350', g => worth(g) >= 350], ['Trader', 'Own a property', g => Object.keys(g.hold).length >= 1], ['Freeholder', 'Be worth 1500', g => worth(g) >= 1500], ['Merchant', 'Own 3 properties', g => Object.keys(g.hold).length >= 3], ['Burgess', '', () => false]];
// what a trade is good for in your company
export const SKILL = { load: 'Carries more', deal: 'Better prices', fight: 'Good in a fight', cook: 'Food costs less', heal: 'Heals the hurt', none: 'None yet' };
const TRADES = [[/Carter|Drover|Porter/, 'load'], [/Clerk|Spicer|Chandler|Weaver|Miller/, 'deal'], [/Guard|Quarry|Woodcutter|soldier|Mason/, 'fight'], [/Baker|Cook/, 'cook'], [/healer/, 'heal']];
export const skillOf = t => (TRADES.find(q => q[0].test(t)) || [0, 'none'])[1];
export const LIMIT = { party: 8, horses: 4 }, COST = { horse: 110, cart: 95 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sum = o => Object.values(o).reduce((a, b) => a + b, 0);

export function newGame(seed = 7) {
  const g = { v: SAVE_V, seed, n: 0, day: 1, hour: 6.6, money: 38, goods: { wool: 4 }, horses: 1, cart: false, at: 'thorn', trip: null, x: PLACES.thorn.x, z: PLACES.thorn.z, unpaid: 0, rank: 0, stock: {}, back: {}, load: {}, known: { thorn: 10 }, seen: {}, jobs: [], mine: [], hold: {}, store: {}, log: [], event: null, calm: 3, first: 0, news: [], stats: { sold: 0, jobs: 0, days: 0 },
    party: [{ id: 'you', name: 'You', trade: 'Hired hand', skill: 'none', wage: 0, hurt: 0 }, { id: 'tib', name: 'Tib Rudd', trade: 'Cook and healer', skill: 'heal', wage: 1, hurt: 0 }, { id: 'saer', name: 'Old Saer', trade: 'Former soldier', skill: 'fight', wage: 1, hurt: 0 }, { id: 'perkin', name: 'Perkin', trade: 'Runaway, aged 13', skill: 'none', wage: 0, hurt: 0 }] };
  for (const k in PLACES) { const p = PLACES[k], s = g.stock[k] = {}; for (const q in p.ideal) s[q] = p.ideal[q] * (p.makes[q] || p.turns.some(t => t[1][q]) ? 2 : .8); }
  see(g); board(g); say(g, 'You have 4 packs of wool to sell. Stannerby pays best.'); return g;
}
export function rand(g) { const r = rng((g.seed * 7919 + g.n++ * 104729) >>> 0); r(); return r(); }
const pick = (g, a) => a[Math.floor(rand(g) * a.length)];
export function say(g, t) { g.log.unshift([g.day, t]); g.log.length = Math.min(g.log.length, 40); g.news.push(t); }
// --- prices -------------------------------------------------------------------------------------
/** The going price where stock is s: the base price when a place holds what it likes to hold, more when short, less when full. */
export const priceAt = (k, q, s) => { const I = PLACES[k].ideal[q]; return I ? GOODS[q].base * clamp(Math.pow(1.15 * I / (Math.max(0, s) + .15 * I), .55), .45, 2.2) : 0; };
const has = (g, s) => g.party.filter(p => p.skill === s && !p.hurt).length, edge = (g, k) => Math.min(.05, has(g, 'deal') * .025) + Math.min(.04, (g.known[k] || 0) / 1500);
export const buyPrice = (g, k, q) => Math.max(1, Math.ceil(priceAt(k, q, g.stock[k][q] - .5) * (1.07 - edge(g, k))));
export const sellPrice = (g, k, q) => Math.floor(priceAt(k, q, g.stock[k][q] + .5) * (.93 + edge(g, k)));
export const room = g => { let r = g.party.reduce((a, p) => a + (p.hurt ? 0 : 2 + (p.skill === 'load' ? 5 : 0)), 0) + g.horses * 12 + (g.cart && g.horses ? 26 : 0); return r; };
export const freight = g => g.mine.filter(j => j.kind === 'haul').reduce((a, j) => a + j.n * GOODS[j.good].w, 0);
export const loadOf = g => Object.entries(g.goods).reduce((a, [q, n]) => a + n * GOODS[q].w, 0) + freight(g);
export function worth(g) { let v = g.money + g.horses * 60 + (g.cart ? 50 : 0); for (const q in g.goods) v += g.goods[q] * GOODS[q].base; for (const k in g.store) for (const q in g.store[k]) v += g.store[k][q] * GOODS[q].base * .7; for (const h in g.hold) v += HOLD[h].cost * (1 + (g.hold[h].level - 1) * .8) * .8; return Math.round(v); }
/** What you remember of a place's prices, from when you were last there. */
export function see(g) { const k = g.at; if (!k) return; const o = g.seen[k] = { day: g.day, p: {} }; for (const q in PLACES[k].ideal) o.p[q] = Math.round(priceAt(k, q, g.stock[k][q])); }
const meet = (g, k, v) => { g.known[k] = clamp((g.known[k] || 0) + v, 0, 100); };
// --- orders. Each gives back '' when done, or why it cannot be ---------------------------------------------
export const ACT = {
  buy(g, q, n = 1) { const k = g.at; if (!k || !(q in PLACES[k].ideal)) return 'Not sold here'; for (let i = 0; i < n; i++) { const c = buyPrice(g, k, q); if (g.stock[k][q] < 1) return i ? '' : 'None left'; if (g.money < c) return i ? '' : 'Not enough money'; if (loadOf(g) + GOODS[q].w > room(g)) return i ? '' : 'No room'; g.money -= c; g.stock[k][q]--; g.goods[q] = (g.goods[q] || 0) + 1; meet(g, k, c / 160); } see(g); return ''; },
  sell(g, q, n = 1) { const k = g.at; if (!k || !(q in PLACES[k].ideal)) return 'Not wanted here'; for (let i = 0; i < n; i++) { if (!(g.goods[q] >= 1)) return i ? '' : 'You have none'; const c = sellPrice(g, k, q); g.money += c; g.stats.sold += c; g.stock[k][q]++; if (!--g.goods[q]) delete g.goods[q]; meet(g, k, c / 80); } if (g.first === 0) g.first = 1; see(g); promote(g); return ''; },
  go(g, to, x, z) { if (g.event) return 'First decide what to do'; const p = PLACES[to] || { x, z }; if (g.at === to) return 'You are there'; const path = route({ x: g.x, z: g.z }, p); if (!path?.length) return 'No way there'; const cum = [0]; for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); if (loadOf(g) > room(g)) return 'Too much to carry'; if (!PLACES[to]) { const [q, r] = path.slice(-2); for (let i = 0; i <= 20; i++) { const x = q[0] + (r[0] - q[0]) * i / 20, z = q[1] + (r[1] - q[1]) * i / 20; if (riverDist(x, z) < 26 && Math.abs(x - BRIDGE.x) > 8) return 'No way there'; } } g.trip = { to, path, cum, s: 0, len: cum[cum.length - 1] }; g.at = null; return ''; },
  stop(g) { if (!g.trip) return 'You are not on the road'; g.trip = null; return ''; },
  hire(g, who) { const o = offer(g, who); if (o.no) return o.no; g.money -= o.fee; g.party.push({ id: who.id, name: who.name, trade: who.trade, skill: o.skill, wage: o.wage, hurt: 0 }); say(g, `${who.name} joined you.`); return ''; },
  part(g, id) { const i = g.party.findIndex(p => p.id === id); if (i < 1) return 'You cannot'; const [p] = g.party.splice(i, 1); say(g, `${p.name} went home.`); return ''; },
  horse(g) { if (g.at !== 'town' && g.at !== 'cross') return 'Not sold here'; if (g.horses >= LIMIT.horses) return 'You have enough'; if (g.money < COST.horse) return 'Not enough money'; g.money -= COST.horse; g.horses++; return ''; },
  cart(g) { if (g.at !== 'town' && g.at !== 'cross') return 'Not sold here'; if (g.cart) return 'You have one'; if (!g.horses) return 'You need a horse'; if (g.money < COST.cart) return 'Not enough money'; g.money -= COST.cart; g.cart = true; return ''; },
  labour(g) { if (g.at === null || !LABOUR[g.at]) return 'No work here'; if (g.hour > 14) return 'Too late today'; const k = clamp((18 - g.hour) / 11, .4, 1), n = g.party.filter(p => !p.hurt).length, pay = Math.round(n * 4 * k); g.busy = { till: 18, pay, act: LABOUR[g.at] }; return ''; },
  take(g, id) { const j = g.jobs.find(j => j.id === id); if (!j || j.at !== g.at) return 'Not offered here'; if (g.mine.length >= 4) return 'You have 4 jobs already'; if (j.kind === 'haul' && loadOf(g) + j.n * GOODS[j.good].w > room(g)) return 'No room'; g.jobs.splice(g.jobs.indexOf(j), 1); g.mine.push(j); return ''; },
  give(g, id) { const j = g.mine.find(j => j.id === id); if (!j || j.to !== g.at) return 'Not here'; if (j.kind === 'want') { if (!(g.goods[j.good] >= j.n)) return `You need ${j.n}`; if (!(g.goods[j.good] -= j.n)) delete g.goods[j.good]; } g.stock[j.to][j.good] = (g.stock[j.to][j.good] || 0) + j.n; g.money += j.pay; g.stats.jobs++; g.mine.splice(g.mine.indexOf(j), 1); meet(g, j.to, 7); if (j.at !== j.to) meet(g, j.at, 5); say(g, `Paid ${j.pay} for the ${GOODS[j.good].n.toLowerCase()}.`); promote(g); return ''; },
  own(g, h) { const d = HOLD[h], o = g.hold[h], c = holdCost(g, h); if (g.at !== d.at) return 'Not here'; if (o?.level >= 3) return 'As large as it can be'; if ((g.known[d.at] || 0) < d.known) return 'They do not know you well enough'; if (g.money < c) return 'Not enough money'; g.money -= c; if (o) o.level++; else { g.hold[h] = { level: 1, sell: true, made: 0 }; say(g, `You own ${d.n.toLowerCase()} at ${PLACES[d.at].n}.`); } promote(g); return ''; },
  keep(g, h) { if (!g.hold[h]) return 'Not yours'; g.hold[h].sell = !g.hold[h].sell; return ''; },
  fetch(g, q) { const s = g.store[g.at]; if (!(s?.[q] >= 1)) return 'None in store'; if (loadOf(g) + GOODS[q].w > room(g)) return 'No room'; while (s[q] >= 1 && loadOf(g) + GOODS[q].w <= room(g)) { s[q]--; g.goods[q] = (g.goods[q] || 0) + 1; } return ''; },
  leave(g, q) { if (!Object.values(HOLD).some((d, i) => d.at === g.at && g.hold[Object.keys(HOLD)[i]])) return 'You have no store here'; if (!g.goods[q]) return 'You have none'; const s = g.store[g.at] ??= {}; s[q] = (s[q] || 0) + g.goods[q]; delete g.goods[q]; return ''; },
  choose(g, i) { const e = eventOf(g), o = e?.opts[i]; if (!o) return 'No such choice'; if (o.can && !o.can(g, g.event)) return 'You cannot'; const t = o.do(g, g.event); g.event = null; g.calm = 5; say(g, t); promote(g); return ''; } };
export const LABOUR = { thorn: 'Bringing in the harvest', barrow: 'Bringing in the barley', fold: 'Shearing', ash: 'Felling trees', mere: 'Hauling nets' };
export const holdCost = (g, h) => Math.round(HOLD[h].cost * (1 + (g.hold[h]?.level || 0) * .6));
/** Would they join you, and for what? */
export function offer(g, p) { const skill = skillOf(p.trade || ''), wage = skill === 'none' ? 1 : 2, fee = skill === 'none' ? 6 : 14; let no = ''; if (p.kid) no = 'Too young'; else if (/Monk|Bride|Groom|Tax|Friar|Shepherd|Guard/.test(p.trade || '') || p.group) no = 'Has other duties'; else if (g.party.some(q => q.id === p.id)) no = 'With you already'; else if (g.party.length >= LIMIT.party) no = 'Your company is full'; else if (!p.where || g.at !== p.where) no = 'Too far away to ask'; else if ((g.known[p.where] || 0) < 4) no = 'Does not know you yet'; else if (g.money < fee) no = 'Not enough money'; return { skill, wage, fee, no }; }
// --- time -----------------------------------------------------------------------------------------
export const speedOf = g => PACE * (g.cart ? .92 : 1) * (loadOf(g) > room(g) * .9 ? .93 : 1);
/** Moves the world on by h hours. Stops early at anything that needs you; returns what stopped it. */
export function step(g, h) {
  let left = h; while (left > 1e-9) {
    if (g.event) return 'event'; const d = Math.min(left, .1, DUSK - g.hour + 1e-6); left -= d; g.hour += d; trade(g, d); carts(g);
    if (g.busy && g.hour >= g.busy.till) { g.money += g.busy.pay; meet(g, g.at, 2); say(g, `Paid ${g.busy.pay} for the day's work.`); g.busy = null; promote(g); if (g.hour < DUSK) return 'paid'; }
    if (g.trip) { const t = g.trip; t.s += speedOf(g) * d; g.calm -= d; put(g); if (t.s >= t.len) { g.trip = null; g.at = PLACES[t.to] ? t.to : null; if (g.at) { arrive(g); return 'arrived'; } return 'stopped'; } if (g.calm < 0 && rand(g) < .13 * d) { if (meetRoad(g)) return 'event'; } }
    if (g.hour >= DUSK) { night(g); return 'night'; }
  } return '';
}
function put(g) { const { path, cum, s } = g.trip; let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const a = path[i - 1], b = path[i] || a, k = clamp((s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), 0, 1); g.x = a[0] + (b[0] - a[0]) * k; g.z = a[1] + (b[1] - a[1]) * k; }
function arrive(g) { see(g); g.known[g.at] ??= 0; meet(g, g.at, .5); say(g, `You reached ${PLACES[g.at].n}.`); }
function trade(g, h) { // everyone makes and uses goods through the day
  const f = h / DAYLEN; for (const k in PLACES) { const p = PLACES[k], s = g.stock[k]; for (const q in p.makes) s[q] += p.makes[q] * f * clamp((3.4 - s[q] / p.ideal[q]) / 1.4, 0, 1); for (const q in p.uses) s[q] = Math.max(0, s[q] - p.uses[q] * f * clamp(s[q] / (.3 * p.ideal[q]), 0, 1));
    for (const [a, b, m] of p.turns) { let n = m * f; for (const q in a) n = Math.min(n, s[q] / a[q] * .5); for (const q in b) n *= clamp((3.4 - s[q] / p.ideal[q]) / 1.4, 0, 1); for (const q in a) s[q] -= a[q] * n; for (const q in b) s[q] += b[q] * n; } }
  for (const h2 in g.hold) work(g, h2, f);
}
function work(g, h, f) { const d = HOLD[h], o = g.hold[h], s = g.stock[d.at]; let n = o.level * f; if (d.in) { let cost = 0; for (const q in d.in) { const own = g.store[d.at]?.[q] || 0; n = Math.min(n, (own + s[q] * .8) / d.in[q]); } for (const q in d.in) { let need = d.in[q] * n; const st = g.store[d.at], own = Math.min(st?.[q] || 0, need); if (own) st[q] -= own; need -= own; s[q] -= need; cost += need * priceAt(d.at, q, s[q]); } o.due = (o.due || 0) + cost; } for (const q in d.out) { const m = d.out[q] * n; if (o.sell) { o.due = (o.due || 0) - m * priceAt(d.at, q, s[q]) * .93; s[q] += m; } else { const st = g.store[d.at] ??= {}; st[q] = (st[q] || 0) + m; } } }
export const timing = {}; // when each cart sets out and arrives, filled in from the roads
function carts(g) { // the carts on the road carry the goods from one place to the next
  for (const n in CARTS) { const [a, b, q, cap] = CARTS[n], t = timing[n]; if (!t) continue; const key = n, l = g.load[key];
    if (!l && g.hour >= t[0] && g.hour < t[0] + 1 && g.left?.[n] !== g.day) { (g.left ??= {})[n] = g.day; let good = q, m = cap; if (a === 'away') { good = g.day % 2 ? 'salt' : 'iron'; m = good === 'salt' ? 7 : 5; } else { m = Math.floor(Math.min(cap, g.stock[a][q] - PLACES[a].ideal[q] * .5)); if (priceAt(b, q, g.stock[b][q] || 0) < priceAt(a, q, g.stock[a][q])) m = Math.floor(m / 3); if (m > 0) g.stock[a][q] -= m; } g.load[key] = { q: good, n: Math.max(0, m), day: g.day }; }
    else if (l && (g.hour >= t[1] || l.day < g.day)) { if (l.n) g.stock[b][l.q] = (g.stock[b][l.q] || 0) + l.n; delete g.load[key];
      // and take home what sells best there
      if (a === 'away') { const m = Math.max(0, Math.floor(g.stock[b].cloth - PLACES[b].ideal.cloth * .8)); g.stock[b].cloth -= Math.min(m, 5); const w = Math.max(0, Math.floor(g.stock[b].tools - PLACES[b].ideal.tools * 1.6)); g.stock[b].tools -= Math.min(w, 2); }
      else { const bag = g.back[key] = {}; let space = cap * GOODS[q].w * .6; for (let i = 0; i < 24 && space > 0; i++) { let best = 0, w = null; for (const r in PLACES[a].ideal) { const s = g.stock[b][r]; if (!(s > (PLACES[b].ideal[r] || 0) * .3 + 1)) continue; const gain = (priceAt(a, r, (g.stock[a][r] || 0) + (bag[r] || 0)) - priceAt(b, r, s) * 1.08) / GOODS[r].w; if (gain > best) { best = gain; w = r; } } if (!w) break; g.stock[b][w]--; bag[w] = (bag[w] || 0) + 1; space -= GOODS[w].w; } } } }
}
function night(g) {
  g.day++; g.hour = DAWN; g.stats.days++; g.busy = null; for (const n in g.back) { const a = CARTS[n][0]; for (const q in g.back[n]) g.stock[a][q] = (g.stock[a][q] || 0) + g.back[n][q]; } g.back = {};
  for (const k in PLACES) for (const q in PLACES[k].ideal) g.stock[k][q] += (PLACES[k].ideal[q] - g.stock[k][q]) * .035; // trade with the world outside
  pedlars(g);
  let made = 0; for (const h in g.hold) { const o = g.hold[h]; o.made = -Math.round(o.due || 0); made += o.made; o.due = 0; } g.money += made;
  const c = costs(g), due = c.food + c.wages; if (g.money >= due) { g.money -= due; g.unpaid = 0; } else { g.money = 0; g.unpaid++; say(g, 'You could not pay for food and wages.'); if (g.unpaid > 2 && g.party.length > 2) { const p = g.party[g.party.length - 1]; g.party.pop(); say(g, `${p.name} left you.`); g.unpaid = 1; } }
  g.spent = due; g.earned = made; for (const p of g.party) if (p.hurt) p.hurt = Math.max(0, p.hurt - (has(g, 'heal') ? 2 : 1));
  for (const j of [...g.mine]) if (j.due < g.day) { g.mine.splice(g.mine.indexOf(j), 1); meet(g, j.to, -8); if (j.kind === 'haul') { const v = Math.min(g.money, Math.round(j.n * GOODS[j.good].base * .8)); g.money -= v; say(g, `The ${GOODS[j.good].n.toLowerCase()} came too late. You paid ${v}.`); } else say(g, `${PLACES[j.to].n} no longer needs the ${GOODS[j.good].n.toLowerCase()}.`); }
  g.jobs = g.jobs.filter(j => j.due > g.day + 1); board(g); if (g.at) see(g); promote(g);
}
/** Overnight, people on foot take a little from where there is plenty to where there is hardly any. Nothing is made up. */
function pedlars(g) { const full = (k, q) => g.stock[k][q] / PLACES[k].ideal[q]; for (const q in GOODS) { const l = Object.keys(PLACES).filter(k => PLACES[k].ideal[q]); for (const k of l) { if (full(k, q) > .65) continue; const from = l.reduce((a, b) => full(a, q) > full(b, q) ? a : b); if (full(from, q) < .9) continue; const n = Math.min(PLACES[k].ideal[q] * .22, g.stock[from][q] * .15); g.stock[from][q] -= n; g.stock[k][q] += n; } } }
export const costs = g => ({ food: Math.ceil(g.party.length * (has(g, 'cook') ? .5 : 1) + g.horses), wages: g.party.reduce((a, p) => a + p.wage, 0) });
function promote(g) { while (g.rank < RANKS.length - 1 && RANKS[g.rank][2](g)) { g.rank++; g.party[0].trade = RANKS[g.rank][0]; say(g, `You are now a ${RANKS[g.rank][0].toLowerCase()}.`); } }
function board(g) { // work on offer comes from what places are really short of
  for (const k in PLACES) { if (g.jobs.filter(j => j.at === k).length >= 2) continue; const p = PLACES[k];
    const short = Object.keys(p.uses).filter(q => g.stock[k][q] < p.ideal[q] * .7 && !g.jobs.some(j => j.to === k && j.good === q)); if (short.length && rand(g) < .5) { const good = pick(g, short), n = Math.max(1, Math.round((8 + rand(g) * 10) / GOODS[good].w)); g.jobs.push({ id: g.n, kind: 'want', at: k, to: k, good, n, pay: Math.round(n * GOODS[good].base * (1.35 + rand(g) * .3)), due: g.day + 4 }); continue; }
    if (rand(g) < .4) { const own = Object.keys(p.ideal).filter(q => p.makes[q] || p.turns.some(t => t[1][q])), good = own.length && pick(g, own), to = pick(g, Object.keys(PLACES).filter(q => q !== k && q !== 'mill')); const n = good && Math.max(1, Math.round((6 + rand(g) * 8) / GOODS[good].w)); if (good && g.stock[k][good] > n + 2) { const far = Math.hypot(PLACES[to].x - p.x, PLACES[to].z - p.z); g.stock[k][good] -= n; g.jobs.push({ id: g.n, kind: 'haul', at: k, to, good, n, pay: Math.round(6 + far / 110 + n * GOODS[good].base * .1), due: g.day + 3 + Math.round(far / 1500) }); } } }
}
// --- what happens on the road --------------------------------------------------------------------------
export const might = g => g.party.reduce((a, p) => a + (p.hurt || p.id === 'perkin' ? 0 : p.skill === 'fight' ? 2.4 : 1), 0);
const lose = (g, f) => { let v = 0; for (const q in { ...g.goods }) { const n = Math.ceil(g.goods[q] * f); g.goods[q] -= n; v += n; if (!g.goods[q]) delete g.goods[q]; } return v; }, hurt = (g, d) => { const p = pick(g, g.party.filter(p => p.id !== 'perkin')); p.hurt = Math.max(p.hurt, d); return p.name; }, coin = (g, n) => { const v = Math.min(g.money, n); g.money -= v; return v; }, hire = n => n === 'You' ? 'You were' : `${n} was`;
export const EVENTS = {
  robbers: { t: 'Robbers', s: (g, e) => `${e.n} armed men step out of the trees.`, f: (g, e) => [['They have', e.n], ['You have', g.party.filter(p => !p.hurt && p.id !== 'perkin').length], ['They want', `${e.ask} pence`]], when: g => g.goods && loadOf(g) > 6 && (g.day > 2), make: g => ({ n: 2 + Math.floor(rand(g) * (g.day > 20 ? 5 : 3)), ask: Math.round(10 + worth(g) * .05) }), w: 1.1,
    opts: [{ n: 'Stand and fight', do(g, e) { const odds = might(g) / (might(g) + e.n * 1.05); if (rand(g) < odds) { const c = 6 + Math.floor(rand(g) * 14); g.money += c; const w = rand(g) < .4 ? ` ${hire(hurt(g, 4))} hurt.` : ''; return `You drove them off and found ${c} pence.${w}`; } const w = hurt(g, 7), n = lose(g, .5); return `They beat you and took ${n || 'none'} of your goods. ${hire(w)} hurt.`; } }, { n: 'Pay them', can: (g, e) => g.money >= e.ask, do(g, e) { return `You paid ${coin(g, e.ask)} pence and they let you by.`; } }, { n: 'Run', do(g) { if (rand(g) < (g.cart ? .35 : .65)) return 'You got away.'; return `You got away, but ${lose(g, .3) || 'nothing'} of your goods fell behind.`; } }] },
  wheel: { t: 'A broken wheel', s: () => 'A carter is stuck across the road with a broken wheel.', f: () => [], when: () => true, w: 1, opts: [{ n: 'Help mend it', do(g) { late(g, 1.5); const k = g.trip.to in PLACES ? g.trip.to : 'town'; meet(g, k, 5); return `It took a while. The carter will speak well of you in ${PLACES[k].n}.`; } }, { n: 'Ask 6 pence to help', do(g) { late(g, 1.5); g.money += 6; return 'You were paid 6 pence.'; } }, { n: 'Go round', do() { return 'You left them to it.'; } }] },
  pilgrim: { t: 'A sick pilgrim', s: () => 'An old pilgrim sits by the road and cannot go on.', f: () => [], when: () => true, w: 1, opts: [{ n: 'Treat them', can: g => has(g, 'heal') > 0, do(g) { late(g, .5); g.money += 9; meet(g, 'town', 3); return 'They were better within the hour and gave you 9 pence.'; } }, { n: 'Carry them along', do(g) { late(g, .8); meet(g, 'town', 4); meet(g, 'thorn', 4); return 'You brought them along. People heard of it.'; } }, { n: 'Walk on', do() { return 'You walked on.'; } }] },
  toll: { t: 'A toll', s: () => "The lord's men have put a bar across the road.", f: (g, e) => [['Toll', `${e.ask} pence`]], when: g => g.day > 1, make: g => ({ ask: 2 + Math.ceil(loadOf(g) / 8) }), w: .9, opts: [{ n: 'Pay', can: (g, e) => g.money >= e.ask, do(g, e) { return `You paid ${coin(g, e.ask)} pence.`; } }, { n: 'Argue', do(g, e) { if (rand(g) < .4 + has(g, 'deal') * .2) return 'They let you through for nothing.'; late(g, 1); return `It took an hour, and you paid ${coin(g, e.ask + 2)} pence.`; } }, { n: 'Take the field path', do(g) { late(g, 1.2); return 'You went round by the fields.'; } }] },
  pedlar: { t: 'A pedlar', s: (g, e) => `A pedlar has ${e.n} ${GOODS[e.q].n.toLowerCase()} to sell cheaply.`, f: (g, e) => [['Price for all', e.ask], ['Usual price', e.n * GOODS[e.q].base]], when: g => room(g) - loadOf(g) >= 6 && g.money > 40, make: g => { const q = pick(g, ['cloth', 'salt', 'tools', 'fish', 'iron']), n = Math.max(1, Math.min(3, Math.floor((room(g) - loadOf(g)) / GOODS[q].w), Math.floor(g.money / GOODS[q].base))); return { q, n, ask: Math.round(n * GOODS[q].base * .7) }; }, w: 1, opts: [{ n: 'Buy', can: (g, e) => g.money >= e.ask, do(g, e) { coin(g, e.ask); g.goods[e.q] = (g.goods[e.q] || 0) + e.n; return `You bought ${e.n} ${GOODS[e.q].n.toLowerCase()} for ${e.ask}.`; } }, { n: 'No', do() { return 'You wished them well.'; } }] },
  rain: { t: 'Heavy rain', s: () => 'The road is turning to mud.', f: () => [], when: () => true, w: .7, opts: [{ n: 'Wait under the trees', do(g) { late(g, 1.6); return 'You waited it out.'; } }, { n: 'Push on', do(g) { if (rand(g) < .3) return `${hire(hurt(g, 3))} hurt on the wet road.`; return 'You were soaked, but lost no time.'; } }] },
  stray: { t: 'A stray horse', s: () => 'A horse stands loose on the road with a brand on it.', f: () => [], when: g => g.day > 4 && g.horses < LIMIT.horses, w: .35, opts: [{ n: 'Take it back', do(g) { late(g, 1.5); g.money += 15; meet(g, 'thorn', 5); return 'The owner gave you 15 pence.'; } }, { n: 'Keep it', do(g) { if (rand(g) < .5) { g.horses++; return 'You kept the horse.'; } for (const k in g.known) meet(g, k, -4); return `The owner found you. You paid ${coin(g, 20)} pence, and people talk.`; } }, { n: 'Leave it', do() { return 'You left it there.'; } }] } };
const late = (g, h) => { g.hour = Math.min(DUSK - .05, g.hour + h); };
export const eventOf = g => g.event && EVENTS[g.event.id];
function meetRoad(g) { const l = Object.entries(EVENTS).filter(([k, e]) => k !== g.lastEvent && e.when(g)); let r = rand(g) * l.reduce((a, [, e]) => a + e.w, 0); for (const [k, e] of l) if ((r -= e.w) <= 0) { g.event = { id: k, ...(e.make?.(g) || {}) }; g.lastEvent = k; return true; } return false; }
// --- saving ---------------------------------------------------------------------------------------------
export const pack = g => JSON.stringify({ ...g, news: [] });
export function unpack(t) { try { const g = JSON.parse(t); return g?.v === SAVE_V ? g : null; } catch { return null; } }
/** The one next thing worth doing, for someone who has just started. */
export function hint(g) { if (g.first === 0) return g.at === 'town' ? 'Sell the wool at the market' : g.trip ? '' : 'Tap Map, then Stannerby, and go there'; if (g.first === 1 && !g.mine.length && !g.stats.jobs && !Object.keys(g.hold).length && g.day < 12) return g.at ? 'Buy what is cheap here, or look for work' : ''; const r = RANKS[g.rank]; return r[1] ? `Next: ${r[1].toLowerCase()}` : ''; }

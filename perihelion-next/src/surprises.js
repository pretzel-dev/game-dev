// Things that turn up in the middle of a match. Everyone is told and everyone can go for them. Pure rules, no DOM.
// The list is `game.surprises`: { id, kind, t0, until, at?, ship?, ships?, ... }, plain data (saved, and sent to guests).
//   derelict  a warship adrift: board it and it is yours       convoy  an independent freighter: board it for the cargo
//   liner     passengers adrift: reach them and they join you, which raises the ship limit by one
//   rock      a rock falling on someone's world: push it off or lose buildings
//   raiders   ships of nobody's that blockade a world: a bounty for each
//   plea      an independent world that joins whoever gets a warship there first
//   vein      a small world that earns far more for a while
//   ship      a crewed warship for sale                        minds   scientists who finish your current research
import { NEUTRAL, CLASSES, RULES, spawnShip, note, starOf, unitOf, shipById, armed, giveOrder, capture, fleetCap, fleetSize, placesOf } from './sim.js';

export const SURPRISE = {
  first: [170, 60], every: [230, 130], most: 3, // seconds: a base and a random part; and how many at once
  derelict: { name: 'Derelict', last: 1500 },
  convoy: { name: 'Convoy', last: 1200 },
  liner: { name: 'Liner adrift', last: 900 },
  rock: { name: 'Rock on course', last: 720, off: 34, hold: 14, stun: 160 }, // off: how far away it starts; hold: seconds beside it to push it off
  raiders: { name: 'Raiders', last: 560, bounty: 250 },
  plea: { name: 'World asks to join', last: 900, hold: 8 },
  vein: { name: 'Rich find', last: 900, income: 2.5 },
  ship: { name: 'Ship for sale', last: 200 },
  minds: { name: 'Scientists for hire', last: 200, price: 450 },
};
export const surpriseOf = (game, id) => (game.surprises || []).find((e) => e.id === id) || null;
export const surpriseAt = (game, b) => (game.surprises || []).find((e) => e.at === b.id) || null;
export const surpriseShip = (game, s) => (s.ev ? (game.surprises || []).find((e) => e.ship === s.id || (e.ships && e.ships.includes(s.id))) || null : null);
/** The kinds that are bought. */
export const forSale = (e) => e.kind === 'ship' || e.kind === 'minds';

const pickOf = (game, list) => list[Math.floor(game.rand() * list.length)];
const living = (game) => game.homes.filter((h, o) => h && game.alive[o]);
/** How unevenly far a place is from the capitals (0: the same for all), so that one player is not simply handed it. */
function uneven(game, p) {
  const d = living(game).map((h) => { const q = game.bp[h.id]; return Math.hypot(q.x - p.x, q.z - p.z); });
  return (Math.max(...d) - Math.min(...d)) / Math.max(1, Math.max(...d));
}
/** Somewhere in open space, on an orbit of its own, about as far from everyone. */
function drift(game) {
  const rs = game.planets.map((p) => p.r), lo = Math.min(...rs), hi = Math.max(...living(game).map((h) => (h.parent !== null ? game.bodies[h.parent].r : h.r)), lo * 1.5);
  let best = null, bv = 1e9;
  for (let i = 0; i < 8; i++) {
    const r = lo + (hi - lo) * (0.15 + game.rand() * 0.75), a = game.rand() * Math.PI * 2, p = { x: Math.cos(a) * r, z: Math.sin(a) * r }, u = uneven(game, p);
    if (u < bv) { bv = u; best = { r, a }; }
  }
  const { r, a } = best, v = Math.sqrt(starOf(game).gm / r);
  return { x: Math.cos(a) * r, y: 0, z: Math.sin(a) * r, vx: -Math.sin(a) * v, vy: 0, vz: Math.cos(a) * v };
}
const free = (game, b) => b.kind !== 'comet' && !(game.surprises || []).some((e) => e.at === b.id);
const nobody = (game, b) => !game.ships.some((s) => s.at === b.id && s.owner >= 0 && armed(s));
/** Of these worlds, one of the few most evenly placed. */
const even = (game, list, n = 4) => pickOf(game, list.map((b) => [uneven(game, game.bp[b.id]), b]).sort((x, y) => x[0] - y[0] || x[1].id - y[1].id).slice(0, n).map((x) => x[1]));

// Each returns what goes in the list, or null when it cannot happen now.
const START = {
  derelict(game) {
    if (game.ships.filter((s) => s.derelict).length >= 2) return null;
    const s = spawnShip(game, NEUTRAL, game.rand() < 0.25 ? 'battleship' : game.rand() < 0.5 ? 'escort' : 'frigate', null);
    Object.assign(s, drift(game), { derelict: true, beacon: true, ev: 'derelict', torps: 0 });
    s.hull = s.st.hull * 0.5; s.dv = s.st.dv * 0.3; s.out.reactor = 1e9;
    return { ship: s.id };
  },
  convoy(game) {
    const ports = game.bodies.filter((b) => b.owner === NEUTRAL && b.parent === null && b.kind !== 'comet');
    if (ports.length < 2) return null;
    const from = pickOf(game, ports), to = ports.filter((b) => b !== from).sort((x, y) => Math.abs(y.r - from.r) - Math.abs(x.r - from.r))[0];
    const f = spawnShip(game, NEUTRAL, 'freighter', from, { cargo: 300 + Math.round(game.rand() * 20) * 10, src: null, beacon: true, ev: 'convoy' });
    f.name = 'Convoy';
    giveOrder(game, f, { type: 'orbit', body: to.id, profile: 'cruise', amax: f.st.accel }, 0);
    return { ship: f.id };
  },
  liner(game) {
    const s = spawnShip(game, NEUTRAL, 'freighter', null, { cargo: 0, src: null, beacon: true, ev: 'liner' });
    Object.assign(s, drift(game), { name: `Liner ${pickOf(game, LINERS)}` });
    s.dv = 0;
    return { ship: s.id };
  },
  rock(game) {
    // The more that has been built on a world, the likelier it is: whoever is ahead has the most to lose.
    const list = game.bodies.filter((b) => b.owner >= 0 && !b.home && !b.giant && free(game, b) && b.structures.some((x) => x.left <= 0)).flatMap((b) => b.structures.map(() => b));
    if (!list.length) return null;
    const b = pickOf(game, list), a = game.rand() * Math.PI * 2, d = SURPRISE.rock.off * unitOf(game);
    const s = spawnShip(game, NEUTRAL, 'freighter', null, { cargo: 0, src: null, beacon: true, ev: 'rock', off: { x: Math.cos(a) * d, y: d * (0.1 + game.rand() * 0.15), z: Math.sin(a) * d } });
    s.name = 'Rock'; s.dv = 0;
    return { ship: s.id, at: b.id };
  },
  raiders(game) {
    const prey = game.bodies.filter((b) => b.owner >= 0 && !b.home && free(game, b) && nobody(game, b)), dens = game.bodies.filter((b) => b.owner === NEUTRAL && b.kind !== 'comet');
    if (!prey.length || !dens.length) return null;
    const b = pickOf(game, prey), n = game.time > 3000 ? 3 : 2;
    const far = (x) => { const p = game.bp[x.id], q = game.bp[b.id]; return Math.hypot(p.x - q.x, p.z - q.z); };
    const from = dens.sort((x, y) => far(x) - far(y) || x.id - y.id)[Math.min(dens.length - 1, Math.floor(dens.length / 2))];
    const ships = [];
    for (let i = 0; i < n; i++) {
      const s = spawnShip(game, NEUTRAL, i === 2 ? 'frigate' : 'corvette', from, { beacon: true, ev: 'raider' });
      s.name = 'Raider';
      giveOrder(game, s, { type: 'orbit', body: b.id, profile: 'cruise', amax: s.st.accel * 0.7 }, 0);
      ships.push(s.id);
    }
    return { ships, at: b.id, from: from.id, last: SURPRISE.raiders.last + 500 };
  },
  plea(game) {
    const list = game.bodies.filter((b) => b.owner === NEUTRAL && free(game, b) && nobody(game, b) && (b.trait || b.kind === 'planet'));
    if (!list.length) return null;
    const b = even(game, list);
    b.open = true;
    return { at: b.id };
  },
  vein(game) {
    const list = game.bodies.filter((b) => (b.kind === 'asteroid' || b.kind === 'moon') && !b.home && free(game, b) && b.owner === NEUTRAL);
    if (!list.length) return null;
    const b = even(game, list);
    b.rich = game.time + SURPRISE.vein.last;
    return { at: b.id };
  },
  ship(game) {
    const cls = game.time > 2400 && game.rand() < 0.5 ? 'battleship' : game.rand() < 0.5 ? 'escort' : 'frigate';
    return { cls, xp: 18, price: Math.round((CLASSES[cls].cost * 1.5) / 50) * 50 };
  },
  minds: () => ({ price: SURPRISE.minds.price }),
};
const LINERS = ['Halcyon', 'Amity', 'Larkspur', 'Meridiana', 'Evensong', 'Tern', 'Solace', 'Corona', 'Wayfarer'];
const EASY = ['derelict', 'convoy', 'liner', 'plea'], ALL = Object.keys(START);

/** Why this player cannot take an offer, or null. */
export function cantTake(game, o, e) {
  if (!e || !forSale(e)) return 'Gone';
  if (game.credits[o] < e.price) return 'Not enough credits';
  if (e.kind === 'ship') return !game.homes[o] ? 'No capital' : fleetSize(game, o) + placesOf(e.cls) > fleetCap(game, o) ? 'Fleet is full' : null;
  return game.tech[o].project ? null : 'Nothing being researched';
}
export function takeOffer(game, o, id) {
  const e = surpriseOf(game, id);
  if (cantTake(game, o, e)) return false;
  game.credits[o] -= e.price;
  if (e.kind === 'ship') { const s = spawnShip(game, o, e.cls, game.homes[o]); s.xp = e.xp; note(game, { type: 'surpriseWon', kind: 'ship', owner: o, ship: s.id }); }
  else { game.tech[o].project.left = 0; note(game, { type: 'surpriseWon', kind: 'minds', owner: o }); }
  end(game, e);
  return true;
}
function end(game, e) {
  if (e.at != null) { const b = game.bodies[e.at]; if (e.kind === 'plea') b.open = false; if (e.kind === 'vein') b.rich = 0; }
  e.gone = true;
}
/** Someone has come alongside one of these ships (called when a boarding is done). True when it was one of ours to deal with. */
export function reached(game, s, by) {
  if (s.ev === 'liner') {
    game.crewUp ||= Array(game.players).fill(0);
    game.crewUp[by] += 1; s.dead = true;
    note(game, { type: 'surpriseWon', kind: 'liner', owner: by, x: s.x, y: s.y, z: s.z });
    return true;
  }
  if (s.ev === 'rock') {
    s.missed = game.time; s.board = 0;
    note(game, { type: 'surpriseWon', kind: 'rock', owner: by, ship: s.id, at: surpriseShip(game, s)?.at });
    return true;
  }
  return false;
}
/** How long someone has to stay beside it. */
export const boardTime = (s) => (s.ev === 'rock' ? SURPRISE.rock.hold : s.st.civil ? RULES.board.freighter : RULES.board.warship);
/** Raiders pay for being shot down. */
export function bounty(game, s, by) {
  if (s.ev !== 'raider' || by < 0) return;
  game.credits[by] += SURPRISE.raiders.bounty; game.stats[by].earned += SURPRISE.raiders.bounty;
  note(game, { type: 'surpriseWon', kind: 'raiders', owner: by, n: SURPRISE.raiders.bounty, x: s.x, y: s.y, z: s.z });
}
/** A falling rock keeps pace with its world and closes on it steadily, so it can be reached and never misses by itself. */
function fall(game, e, s) {
  const b = game.bodies[e.at], p = game.bp[b.id], v = game.bv[b.id], T = SURPRISE.rock.last, k = Math.max(0, 1 - (game.time - e.t0) / T);
  const o = s.off, l = Math.hypot(o.x, o.z) || 1, side = s.missed ? (game.time - s.missed) * 0.05 * unitOf(game) * 0.1 : 0, sv = s.missed ? 0.05 * unitOf(game) * 0.1 : 0;
  const m = s.missed ? 1 - (game.time - e.t0) / T : k; // (one that has been pushed off goes on past)
  s.x = p.x + o.x * m - (o.z / l) * side; s.y = p.y + o.y * m; s.z = p.z + o.z * m + (o.x / l) * side;
  s.vx = v.x - o.x / T - (o.z / l) * sv; s.vy = v.y - o.y / T; s.vz = v.z - o.z / T + (o.x / l) * sv;
  s.burn = 0; s.at = null;
  if (s.missed) { if (game.time > e.t0 + T + 60) { s.dead = true; end(game, e); } return; }
  if (k > 0 && Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z) > b.size) return;
  // It lands: every building loses a level, the battery is out and nothing is earned for a while.
  for (const x of b.structures) { x.level -= x.type === 'yard' && x.level === 1 ? 0 : 1; if (x.next) { delete x.next; x.left = 0; } }
  b.structures = b.structures.filter((x) => x.level > 0);
  b.bhp = 0; b.stock = 0; b.stun = game.time + SURPRISE.rock.stun; b.queue = b.queue.slice(0, 1);
  s.dead = true; end(game, e);
  if (game.fx.length < 400) game.fx.push({ type: 'boom', x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, v: { x: v.x, y: v.y, z: v.z }, size: 4, owner: NEUTRAL });
  note(game, { type: 'rockHit', owner: b.owner, at: b.id });
}

export function stepSurprises(game) {
  if (game.noEvents) return;
  const t = game.time;
  game.surprises ||= [];
  for (const e of game.surprises) {
    const s = e.ship != null ? shipById(game, e.ship) : null, b = e.at != null ? game.bodies[e.at] : null;
    if (e.ship != null && (!s || !s.ev)) { end(game, e); continue; } // boarded, shot, or in port
    if (e.kind === 'rock') { fall(game, e, s); continue; }
    if (e.kind === 'raiders') {
      const left = game.ships.filter((x) => x.ev === 'raider' && e.ships.includes(x.id));
      if (!left.length) { end(game, e); continue; }
      if (t > e.until && !e.home) { e.home = true; for (const x of left) if (!x.derelict) { x.leaving = true; giveOrder(game, x, { type: 'orbit', body: e.from, profile: 'cruise', amax: x.st.accel * 0.7 }, 0); } }
      if (t > e.until + 900) { for (const x of left) x.dead = true; end(game, e); }
      continue;
    }
    if (e.kind === 'plea') {
      if (b.owner !== NEUTRAL) { end(game, e); continue; }
      const here = game.ships.filter((x) => x.at === b.id && x.owner >= 0 && armed(x)), o = here.length ? here[0].owner : NEUTRAL;
      if (o < 0 || here.some((x) => x.owner !== o) || e.by !== o) { e.by = here.some((x) => x.owner !== o) ? NEUTRAL : o; e.since = t; }
      else if (t - e.since >= SURPRISE.plea.hold) {
        const hp = b.bhp;
        capture(game, b, o); b.bhp = hp; // (nobody had to silence its battery)
        note(game, { type: 'surpriseWon', kind: 'plea', owner: o, at: b.id });
        end(game, e); continue;
      }
    }
    if (t > e.until) {
      if (s) { s.dead = true; if (e.kind === 'liner') note(game, { type: 'surpriseLost', kind: e.kind }); }
      end(game, e);
    }
  }
  if (game.surprises.some((e) => e.gone)) game.surprises = game.surprises.filter((e) => !e.gone);

  const [f0, f1] = SURPRISE.first, [e0, e1] = SURPRISE.every;
  if (game.evT === undefined) game.evT = f0 + game.rand() * f1;
  if (t < game.evT) return;
  game.evT = t + e0 + game.rand() * e1;
  if (game.surprises.length >= SURPRISE.most || !living(game).length) return;
  // Not one of the last three kinds, nor one that is still going; the first is always one that only gives.
  game.evLast ||= [];
  const kinds = (game.evLast.length ? ALL : EASY).filter((k) => !game.evLast.includes(k) && !game.surprises.some((e) => e.kind === k));
  while (kinds.length) {
    const kind = kinds.splice(Math.floor(game.rand() * kinds.length), 1)[0], made = START[kind](game);
    if (!made) continue;
    const e = { id: game.nextId++, kind, t0: t, until: t + (made.last || SURPRISE[kind].last), ...made };
    game.surprises.push(e);
    game.evLast = [...game.evLast, kind].slice(-3);
    if (kind === 'rock') fall(game, e, shipById(game, e.ship));
    note(game, { type: 'event', kind, id: e.id, ship: e.ship ?? (e.ships ? e.ships[0] : undefined), at: e.at });
    return;
  }
}

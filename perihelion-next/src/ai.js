// AI admirals. Each plays by the player's rules and sees only what its own
// sensors show. Every few seconds it "thinks": spends money, sends damaged
// ships home, answers threats, raids freighters, takes worlds, and when it
// judges itself strong enough goes for an enemy capital.
// Difficulty is how often it thinks, how reliably it follows through (skill),
// and how well its economy runs (eco).
import {
  shipById, cantTake, takeOffer, cometOf, cometPays, isBeacon, NEUTRAL, RULES, CLASSES, FACTIONS, statsFor, TECH, TECH_COST, knows, agentAt, cantSendAgent, sendAgent, setAgentOp, reportOn, scan, cantTrain, trainAgent, cantWatch, watchWorld, freeAgents, cantGuard, guardWorld, cantSabotage, sabotage, cantBuyWorld, buyWorld, worldPrice, rng, posAt, setOrder, setStance, cunning, intercepts, placesOf, perkChoice, choosePerk, cantRefit, refit, refitCost, cantMega, startMega, MEGA, cantStrike, fireStrike, cantBlackout, startBlackout, routes, strength, armed, crippled, shipsAt, has, structure, working,
  cantBuild, buildStructure, cantUpgrade, upgrade, upgradeCost, cantOrderShip, orderShip, shipCost, cantResearch, research,
  tiersOf, fleetCap, fleetSize, flareWithin, inDust, starOf, incomeOf, batteryMax, batteryGuns, unitOf, facOf, looksLike, plotted, shownDest, agentReport, readiness, suspicious, startSearch, foundAgent, arrestAgent, feedAgent, setEmbargo, warshipsOf, worldsOf,
} from './sim.js';

export const LEVELS = {
  cadet: { name: 'Cadet', think: 9, skill: 0.35, eco: 0.6, calm: 720, margin: 1.6 },
  easy: { name: 'Easy', think: 6, skill: 0.6, eco: 0.8, calm: 400, margin: 1.4 },
  normal: { name: 'Normal', think: 3.5, skill: 0.8, eco: 1, calm: 180, margin: 1.25 },
  hard: { name: 'Hard', think: 2, skill: 0.95, eco: 1.3, calm: 0, margin: 1.15, smart: true },
  brutal: { name: 'Brutal', think: 1.2, skill: 1, eco: 1.7, calm: 0, margin: 1.1, smart: true },
};
export const LEVEL_KEYS = Object.keys(LEVELS);

// What each power likes to field, as shares of its fleet.
const MIX = {
  concord: { frigate: 0.35, escort: 0.3, battleship: 0.25, corvette: 0.1 },
  boreal: { frigate: 0.45, corvette: 0.2, battleship: 0.2, escort: 0.15 },
  holds: { corvette: 0.45, frigate: 0.4, escort: 0.15, battleship: 0 },
};
// Research: each power works its lines in its own order, and has its own taste in doctrines.
const LINE_ORDER = {
  concord: ['weapons', 'industry', 'drives', 'sensors', 'intel'],
  boreal: ['drives', 'weapons', 'industry', 'sensors', 'intel'],
  holds: ['sensors', 'weapons', 'industry', 'intel', 'drives'],
};
const DOCTRINE = {
  concord: ['plate', 'flak', 'tanks', 'torch', 'network', 'longwatch', 'deepmine', 'wareco', 'sabot', 'fifth'],
  boreal: ['flash', 'torch', 'plate', 'swarm', 'coldrun', 'longwatch', 'bulk', 'wareco', 'rings', 'cipher'],
  holds: ['wolfpack', 'swarm', 'tanks', 'coldjets', 'coldrun', 'jammers', 'deepmine', 'arcology', 'rings', 'cipher'],
};

/** Switches for trying AI variations (tools/tune.mjs). */
export const AITUNE = {
  generic: true, // work out fleet, research and doctrine from the power's own numbers instead of the tables above
  claim: true, // lone fast ships go and take undefended independent worlds
};
// What each doctrine leans on. A power picks the one that suits what it already is.
const LEANS = {
  tanks: 'range', flash: 'speed', coldjets: 'stealth', torch: 'speed', wolfpack: 'small', plate: 'tough', swarm: 'small', flak: 'tough',
  coldrun: 'stealth', network: 'worlds', jammers: 'stealth', longwatch: 'guns', deepmine: 'worlds', bulk: 'worlds', arcology: 'numbers', wareco: 'capital',
  sabot: 'spy', rings: 'worlds', fifth: 'spy', cipher: 'guns',
  firecon: 'guns', cruise: 'speed', guided: 'guns', hardened: 'small', filters: 'range', baffles: 'stealth', radar: 'worlds',
};
/** How much a power leans each way, from its own multipliers and what it holds. Around 1 is ordinary. */
function leanings(game, o, fleet, mine) {
  const F = FACTIONS[game.factions[o]], n = Math.max(1, fleet.length);
  return {
    speed: F.accel || 1, range: 1 / (F.dv || 1), tough: (F.hull || 1) + (F.armour || 0) / 10, stealth: 1 / (F.sig || 1), guns: F.rail || 1,
    small: 0.6 + fleet.filter((s) => s.cls === 'corvette' || s.cls === 'frigate').length / n, numbers: 1 / ((F.cost || 1) * (F.time || 1)) + (F.cap || 0) * 0.2,
    capital: F.income || 1, worlds: 0.7 + mine.length / 10, spy: 0.9,
  };
}
/** The order a power works its research lines in: what it is already best at first. */
function lineOrder(game, o) {
  const F = FACTIONS[game.factions[o]];
  const v = { drives: (F.accel || 1) * (F.dv || 1), weapons: (F.rail || 1) * ((F.hull || 1) + (F.armour || 0) / 10), sensors: 1 / (F.sig || 1), industry: 1 / ((F.cost || 1) * (F.time || 1)), intel: 0.9 };
  return Object.keys(v).sort((a, b) => v[b] - v[a]);
}
/** What a class is worth in a fight for this power, from its real stats. */
function worth(game, o, cls) {
  const st = statsFor(game, o, cls);
  const fire = st.rails.reduce((a, b) => a + b, 0) * st.railHit + st.tubes * 2.5 + st.pdc * 0.8 * st.flak;
  return fire * Math.sqrt((st.hull + st.armour * 12) / 100);
}
export function createAI(game, owner, level = 'normal', seed = 1) {
  const d = LEVELS[level] || LEVELS.normal;
  game.eco[owner] = d.eco;
  return { owner, level, d, clock: 2 + owner, rand: rng(seed * 31 + owner * 977), known: new Map() };
}

const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const isDark = (game, o) => !!facOf(game, o).hush; // a power that travels dark by habit

export function stepAI(game, ai, dt) {
  if (!game.alive[ai.owner] || game.over) return;
  ai.clock -= dt;
  if (ai.clock > 0) return;
  ai.clock = ai.d.think * (0.8 + ai.rand() * 0.4);
  think(game, ai);
}

/** Send ships to a world: past the star when there is a pass that pays (white dwarf), else at cruise. */
function send(game, o, ids, body) {
  const r = starOf(game).heat ? routes(game, ids, body).find((x) => x.key === 'star' && x.ok && x.scorch < 15) : null;
  setOrder(game, o, ids, r ? { type: 'orbit', body, profile: r.profile, via: r.via, side: r.side, pass: r.pass } : { type: 'orbit', body, profile: isDark(game, o) ? 'dark' : 'cruise' });
}
const FLARE_HOLD = 80; // no fleet leaves this long before a flare, or during one
function think(game, ai) {
  const o = ai.owner, d = ai.d, will = () => ai.rand() < d.skill;
  const home = game.homes[o];
  if (!home) return;
  const mine = worldsOf(game, o);
  const fleet = warshipsOf(game, o).filter((s) => !s.fake);
  const t = game.time, U = unitOf(game), near = U > 1 ? U / 10 : 1; // (how much further apart things are; near: for what counts as close to a world)
  // A flare is on or close (red dwarf): fleets stay in the shelter of their worlds. Lone ships still go, as nobody sees them.
  const storm = flareWithin(game, FLARE_HOLD);

  // What it knows of the enemy: every warship it can see now, remembered for two minutes.
  for (const s of game.ships) {
    if (s.owner === o || s.st.civil || !s.seen[o]) continue;
    if (looksLike(s, o) !== s.owner) continue; // (false colours: it takes it for a trader)
    const q = plotted(s, o, t), to = knows(game, o, 'signals') && s.seen[o] === 2 ? shownDest(game, s) : null;
    ai.known.set(s.id, { owner: s.owner, str: s.seen[o] === 2 ? strength(s) : 2, t, x: q.x, y: q.y, z: q.z, at: s.at, to });
  }
  // What its agents report, which may be a lie.
  const lies = new Map();
  for (const a of game.agents) {
    if (a.owner !== o || a.at > t || game.bodies[a.body].owner < 0) continue;
    const b = game.bodies[a.body], rep = agentReport(game, o, b);
    lies.set(b.id, rep);
    if (!a.fed || scan(game, o, b)) continue;
    for (const [id, k] of ai.known) if (k.at === b.id) ai.known.delete(id);
    if (rep.ships) { const p = game.bp[b.id]; ai.known.set(-1 - b.id, { owner: b.owner, str: rep.ships * 2, t, x: p.x, y: p.y, z: p.z, at: b.id, to: null }); }
  }
  // An array turned on a world settles it: what an agent there says no longer counts.
  for (const b of game.bodies) { const t2 = b.owner >= 0 && b.owner !== o ? scan(game, o, b) : null; if (t2) { lies.set(b.id, t2); ai.known.delete(-1 - b.id); } }
  const guns = (b) => (lies.has(b.id) ? lies.get(b.id).bhp : b.bhp);
  for (const [id, k] of ai.known) if (t - k.t > 300 || (id >= 0 ? !game.ships.some((s) => s.id === id) : t - k.t > 20)) ai.known.delete(id);
  const enemyStr = (owner) => { let v = 0; for (const k of ai.known.values()) if (owner === undefined || k.owner === owner) v += k.str; return v; };

  crews(game, ai, fleet);
  spend(game, ai, home, mine, fleet, will);

  // ---- The fleet ----
  const service = (s) => s.dv < Math.max(s.st.dv * 0.3, 6) || s.hull < s.st.hull * 0.45 || (s.st.mag > 0 && s.torps === 0 && s.st.mag >= 8) || Object.values(s.out).some((v) => v > 1e8);
  const base = (s) => {
    // Nearest friendly world, a yard if it needs real repairs.
    let best = home, bd = 1e9;
    for (const b of mine) {
      if (b.blockaded) continue;
      const p = game.bp[b.id], dd = dist2(p, s) + (has(b, 'yard') || b.home ? 0 : 200 * U);
      if (dd < bd) { bd = dd; best = b; }
    }
    return best;
  };
  const free = [];
  const adrift = fleet.filter((s) => s.at === null && (s.dv <= 0.01 || s.out.drive > 1e8 || s.out.reactor > 1e8)); // dry, or too badly hurt to mend herself
  const tenders = fleet.filter((s) => s.st.stores && s.out.drive <= 0 && s.out.reactor <= 0);
  for (const s of adrift) {
    // Out of fuel: send a tender if there is one free. (No scuttling: players cannot either.)
    s.dry = s.dry || t;
    const tn = tenders.find((x) => x.dv > 20 && (!x.order || x.order.ship === s.id));
    if (tn && !tn.order) setOrder(game, o, [tn.id], { type: 'attack', ship: s.id, mode: 'match', d0: 1.5, profile: 'cruise' });
  }
  for (const s of fleet) {
    if (adrift.includes(s)) continue;
    s.dry = 0;
    // A ship holding a hostile orbit stays on station unless she is badly hurt.
    // (So does a ship on its way into a siege: out of torpedoes or scratched is no reason to turn round at the door.)
    const sieging = (s.at !== null && game.bodies[s.at].owner !== o) || (ai.siege != null && s.order && (s.order.body ?? s.order.then?.body) === ai.siege);
    const needs = sieging ? s.hull < s.st.hull * 0.3 : service(s);
    if (needs) {
      const b = base(s);
      if (s.at === b.id) continue; // being seen to
      if (!s.order || s.order.body !== b.id) {
        // The cheapest way home the tank allows.
        const rs = routes(game, [s.id], b.id).filter((r) => r.reach).sort((a, c) => a.dv - c.dv);
        const r = rs.find((x) => x.ok) || rs[0];
        if (r) setOrder(game, o, [s.id], { type: 'orbit', body: b.id, profile: r.profile, via: r.via, side: r.side, pass: r.pass });
      }
      continue;
    }
    if (s.st.stores) { if (s.order && s.order.type === 'attack' && !adrift.some((a) => a.id === s.order.ship)) setOrder(game, o, [s.id], { type: 'orbit', body: home.id, profile: 'cruise' }); continue; }
    free.push(s);
  }
  if (!free.length) return;

  // Raiders: corvettes run down any freighter they can see.
  // Mustering: well ahead on worlds, or the fleet is as big as it can get and the bank is full. Nothing more is gained
  // by waiting, so every armed ship (the raiders too) gathers for one push on the nearest enemy capital.
  const foeHome = game.homes.filter((h, i) => h && i !== o && game.alive[i]).sort((x, y) => dist2(game.bp[x.id], game.bp[home.id]) - dist2(game.bp[y.id], game.bp[home.id]))[0];
  // An enemy Ark well on its way, or finished and counting down, has to be stopped now.
  const arkThreat = game.bodies.some((b) => b.owner >= 0 && b.owner !== o && b.mega && b.mega.key === 'ark' && (b.mega.done || b.mega.left < b.mega.total * 0.5));
  if (will()) {
    // Fire the strike at the strongest rival; go dark while an assault is on its way.
    const rivals = game.homes.filter((h, i) => h && i !== o && game.alive[i]).sort((x, y) => worldsOf(game, y.owner).length - worldsOf(game, x.owner).length);
    const aim = rivals.find((h) => !cantStrike(game, o, h));
    if (aim) fireStrike(game, o, aim);
    if (ai.siege != null && !cantBlackout(game, o) && fleet.some((s) => s.order && s.order.body === ai.siege && s.at === null)) startBlackout(game, o);
  }
  const mustering = t > 900 && !!foeHome && (arkThreat || mine.length >= 2 * worldsOf(game, foeHome.owner).length || (fleetSize(game, o) >= fleetCap(game, o) - 1 && game.credits[o] > 3000));
  // Things that turn up. One ship goes for each, the nearest that can be there in time.
  for (const e of game.surprises || []) {
    if ((e.kind === 'ship' || e.kind === 'minds') && t > e.t0 + 60 && game.credits[o] > e.price + 250 && !cantTake(game, o, e) && will()) { takeOffer(game, o, e.id); continue; }
    const own = e.at != null && game.bodies[e.at].owner === o;
    const T = e.kind === 'liner' || e.kind === 'derelict' || (e.kind === 'rock' && own) ? shipById(game, e.ship) : null, w = e.kind === 'plea' ? game.bodies[e.at] : null;
    if (!T && !w || T && (T.missed || !T.seen[o]) || (mustering || ai.siege != null) && e.kind !== 'rock' || d.skill < 0.5 || !will()) continue;
    if (fleet.some((s) => s.order && (T ? s.order.type === 'attack' && s.order.ship === T.id : s.order.body === w.id) || w && s.at === w.id)) continue;
    const p = T || game.bp[w.id];
    for (const s of free.filter((s) => !s.order || !(s.order.type === 'attack' || s.order.type === 'form')).sort((x, y) => dist2(x, p) - dist2(y, p) || x.id - y.id).slice(0, 3)) {
      const q = (T ? intercepts(game, [s.id], T.id) : routes(game, [s.id], w.id)).filter((x) => x.ok && x.reach && x.dv < s.dv * 0.6 && t + x.time + 20 < e.until).sort((x, y) => x.time - y.time)[0];
      if (!q) continue;
      setOrder(game, o, [s.id], T ? { type: 'attack', ship: T.id, mode: 'match', d0: 1.2, profile: q.profile } : { type: 'orbit', body: w.id, profile: q.profile });
      free.splice(free.indexOf(s), 1);
      break;
    }
  }
  const raiders = mustering || ai.siege != null ? [] : free.filter((s) => s.cls === 'corvette');
  const line = free.filter((s) => !raiders.includes(s) || raiders.length === free.length);
  // The comet: ships there come home when it is spent, or when the fleet is called together.
  const comet = cometOf(game);
  if (comet) for (const s of free) if (s.at === comet.id && (!raiders.includes(s) || !cometPays(game, comet))) setOrder(game, o, [s.id], { type: 'orbit', body: home.id, profile: 'cruise' });
  if (will()) {
    for (const s of raiders) {
      if (s.order && s.order.type === 'attack') continue;
      let prey = null, pd = 320 * U;
      for (const f of game.ships) {
        if (f.owner === o || !f.st.civil || !f.seen[o]) continue;
        const dd = dist2(f, s) * (f.owner < 0 ? 3 : 1); // an independent convoy is only worth a short chase
        if (dd < pd) { pd = dd; prey = f; }
      }
      // At true scale: the undefended moons of its own planet before anything far away.
      if (U > 1 && !s.order && s.at !== null && game.bodies[s.at].owner === o) {
        const w = game.bodies.filter((b) => b.owner === NEUTRAL && b.kind !== 'comet' && batteryMax(b) <= 0 && dist2(game.bp[b.id], s) < U && !game.ships.some((x) => x.owner === o && (x.at === b.id || x.order?.body === b.id)))
          .sort((x, y) => dist2(game.bp[x.id], s) - dist2(game.bp[y.id], s))[0];
        if (w) { setOrder(game, o, [s.id], { type: 'orbit', body: w.id, profile: 'cruise' }); continue; }
      }
      // The comet, while it pays: one or two ships load ice there.
      if (comet && s.at === comet.id) continue;
      if (comet && !s.order && cometPays(game, comet, t + 200) && game.ships.filter((x) => x.owner === o && (x.at === comet.id || x.order?.body === comet.id)).length < (d.smart ? 2 : 1)) {
        const r = routes(game, [s.id], comet.id).filter((x) => x.ok && x.dv < s.dv * 0.55).sort((a, c) => a.time - c.time)[0];
        if (r && r.time < 600) { setOrder(game, o, [s.id], { type: 'orbit', body: comet.id, profile: r.profile, via: r.via, side: r.side }); continue; }
      }
      if (prey && t > d.calm) { setOrder(game, o, [s.id], { type: 'attack', ship: prey.id, mode: 'match', d0: 1.2, profile: 'hard' }); continue; }
      // Nothing to chase: go and take an independent world that has no guns and nobody over it.
      if (AITUNE.claim && !s.order && (s.at === null || game.bodies[s.at].owner === o)) {
        let w = null, wd = 1e9;
        for (const b of game.bodies) {
          if (b.owner !== NEUTRAL || b.kind === 'comet' || batteryMax(b) > 0 || game.ships.some((x) => x.owner === o && (x.at === b.id || (x.order && x.order.body === b.id)))) continue;
          const dd = dist2(game.bp[b.id], s);
          if (dd < wd) { wd = dd; w = b; }
        }
        if (w) { const r = routes(game, [s.id], w.id).filter((x) => x.ok && x.dv < s.dv * 0.5).sort((a, c) => a.time - c.time)[0]; if (r) setOrder(game, o, [s.id], { type: 'orbit', body: w.id, profile: r.profile, via: r.via, side: r.side, pass: r.pass }); }
        else if (game.lanes && !w) {
          // Nothing left to claim: wait at a rock in the dust, near the enemy, for a freighter to come by.
          const foe = game.homes.find((h, i) => h && i !== o && game.alive[i]);
          const hide = foe && game.bodies.filter((b) => b.kind === 'asteroid' && inDust(game, game.bp[b.id]) && (b.owner === o || batteryMax(b) <= 0) && !game.ships.some((x) => x !== s && x.owner === o && x.at === b.id))
            .sort((a, b) => dist2(game.bp[a.id], game.bp[foe.id]) - dist2(game.bp[b.id], game.bp[foe.id]))[0];
          if (hide && s.at !== hide.id && !(s.at !== null && game.bodies[s.at].kind === 'asteroid')) { const r = routes(game, [s.id], hide.id).filter((x) => x.ok && x.dv < s.dv * 0.5).sort((a, c) => a.dv - c.dv)[0]; if (r) setOrder(game, o, [s.id], { type: 'orbit', body: hide.id, profile: r.profile, via: r.via, side: r.side }); }
        }
      }
    }
  }

  // Threats: enemy warships close to one of my worlds.
  let threat = null, threatStr = 0;
  for (const [id, k] of ai.known) {
    if (t - k.t > 12) continue;
    for (const b of mine) {
      const p = game.bp[b.id];
      if (dist2(p, k) < (b.home ? 200 : 110) * near || (k.to === b.id && dist2(p, k) < 420 * U)) {
        const here = [...ai.known.values()].filter((q) => t - q.t < 12 && dist2(q, k) < 40 * near).reduce((v, q) => v + q.str, 0);
        if (here > threatStr) { threatStr = here; threat = { id, k, b }; }
      }
    }
  }
  const idle = (s) => !s.order || (s.order.type === 'orbit' && s.at === null && false);
  const myStr = (list) => list.reduce((v, s) => v + strength(s), 0);
  // (While mustering only the capital is worth breaking the fleet up for: batteries see to raiders elsewhere.)
  if (threat && will() && (!mustering || threat.b.home) && (!storm || threat.b.home)) {
    // Send a detachment big enough for the job (the nearest ships), not the whole fleet.
    const T = game.ships.find((s) => s.id === threat.id);
    const cand = line.filter((s) => dist2(s, threat.k) < 600 * U && !(s.order && s.order.type === 'attack') && !(s.at !== null && game.bodies[s.at].owner !== o) && !(s.order && (s.order.body === ai.siege || s.order.type === 'form')) && !(ai.siege != null && s.grp === ai.siegeGrp))
      .sort((x, y) => dist2(x, threat.k) - dist2(y, threat.k));
    const det = [];
    let v = 0;
    for (const s of cand) { if (v >= threatStr * 1.5 + 0.5) break; det.push(s); v += strength(s); }
    if (T && det.length && (v >= threatStr * 0.8 || threat.b.home)) setOrder(game, o, det.map((s) => s.id), { type: 'attack', ship: T.id, mode: 'match', d0: 3, profile: 'hard' });
  }
  // The Union shuts off the fuel while it is at an enemy capital.
  if (facOf(game, o).tap && !!game.embargo?.[o]?.on !== (ai.siege != null)) setEmbargo(game, o, ai.siege != null);

  // The main group: the biggest stack sitting idle together in one orbit.
  const stacks = new Map();
  for (const s of line) if (s.at !== null && !s.order) stacks.set(s.at, [...(stacks.get(s.at) || []), s]);
  let main = null;
  for (const list of stacks.values()) if (!main || myStr(list) > myStr(main)) main = list;
  if (mustering && ai.siege == null) main = stacks.get(home.id) || null; // the push leaves from the capital
  /** Where a ship is headed (a ship keeping station takes its leader's destination). */
  const dest = (s) => (s.order ? s.order.body ?? s.order.then?.body ?? null : null);
  // Well ahead: stop waiting. Every ship that can fight goes for the nearest enemy capital, and stays. They go as one
  // formation from one place: ships sent as they come arrive one at a time and die one at a time.
  if (ai.siege == null && mustering && t > (ai.allInT || 0) && line.length >= 4 && !storm && will()) {
    const foe = foeHome;
    if (main && game.bodies[main[0].at].owner === o && main.length >= Math.max(4, Math.ceil(line.length * 0.6))) {
      const ids = [...main, ...tenders.filter((s) => s.at === main[0].at && !s.order)].map((s) => s.id);
      send(game, o, ids, foe.id);
      ai.siege = foe.id; ai.siegeGrp = main[0].grp; ai.allIn = true; ai.allInT = t + 420;
      return;
    }
  }
  // A siege in progress: is it still on? Then new ships go straight to it.
  if (ai.siege != null) {
    const sb = game.bodies[ai.siege];
    const there = fleet.filter((s) => armed(s) && (s.at === sb.id || dest(s) === sb.id));
    // Won, or too few left to take it: break off and build the fleet up again.
    if (sb.owner === o || there.length < (sb.home ? 3 : 1)) {
      if (sb.owner !== o && there.length) setOrder(game, o, there.map((s) => s.id), { type: 'orbit', body: home.id, profile: 'hard' });
      ai.siege = null; ai.allIn = false; ai.allInT = t + 240;
      return;
    }
  }
  // Where to gather: the siege, else wherever the main group sits if that's a world of mine, else home.
  // New ships gather at a world of mine (never at the siege itself: they would arrive alone).
  // While mustering it is always the capital, so the fleet ends up in one place and not chasing itself round.
  const rally = !mustering && main && game.bodies[main[0].at].owner === o ? game.bodies[main[0].at] : home;
  for (const s of line) {
    if (s.order || (main && main.includes(s)) || s.at === rally.id || (s.at !== null && game.bodies[s.at].owner !== o)) continue; // (a ship taking a world finishes the job)
    setOrder(game, o, [s.id], { type: 'orbit', body: rally.id, profile: 'cruise' });
  }
  if (!main || !will()) return;
  const at = game.bodies[main[0].at];
  // Sitting on a world that hasn't yielded yet: stay and finish the job (or pull out if it's going badly).
  if (at.owner !== o) {
    const foes = shipsAt(game, at).filter((s) => s.owner !== o && armed(s)).reduce((v, s) => v + strength(s), 0) + at.bhp / 60;
    // (Count the ships still closing in behind the leader: a formation arrives a few seconds apart.)
    const mineHere = line.filter((s) => s.at === at.id || (s.order && s.order.body === at.id));
    if (foes > myStr(mineHere) * 1.6 && !(ai.allIn && at.id === ai.siege)) setOrder(game, o, mineHere.map((s) => s.id), { type: 'orbit', body: home.id, profile: 'hard' });
    return;
  }
  const str = myStr(main);
  // A siege is on and a second group has gathered: send it in together.
  if (ai.siege != null && at.id !== ai.siege && game.bodies[ai.siege].owner !== o) {
    if (main.length >= 3 && !storm) send(game, o, [...main, ...tenders.filter((s) => s.at === at.id && !s.order)].map((s) => s.id), ai.siege);
    return;
  }
  if (storm) return; // (nothing new sets out into a flare)
  // Pressure rises as the game goes on, so matches end.
  const push = t > 3000 ? 0.25 : t > 2100 ? 0.4 : t > 1500 ? 0.6 : t > 900 ? 0.85 : 1;
  const margin = d.margin * push;
  // Go as one fleet: wait until most of the line has gathered.
  if (str < myStr(line) * 0.7) return;
  const withFleet = tenders.filter((s) => s.at === at.id && !s.order);

  // Choose a target: an enemy capital if strong enough, else the best world to take.
  let best = null, bestV = 0;
  const here = game.bp[at.id];
  for (const b of game.bodies) {
    if (b.owner === o || b.kind === 'comet') continue;
    const enemy = b.owner !== NEUTRAL;
    if (enemy && t < d.calm) continue;
    const p = game.bp[b.id];
    const def = guns(b) / 60 + [...ai.known.values()].filter((k) => k.at === b.id && t - k.t < 60).reduce((v, k) => v + k.str, 0);
    // Against another navy, go in strength: most of the line together, and not while badly outnumbered.
    if (enemy && str < enemyStr(b.owner) * 0.7 * push) continue;
    if (b.home && enemy && main.length < 4) continue; // a capital only yields to three ships or more, and some will be lost
    if (b.home && enemy) {
      const ahead = mine.length >= 2 * worldsOf(game, b.owner).length && t > 1200;
      const need = (guns(b) / 150 + batteryGuns(b) * 0.9 + Math.max(2, enemyStr(b.owner))) * margin * (ahead ? 0.7 : 1);
      if (str < need) continue;
      const v = ((ahead ? 500 : 50) * (b.mega ? (b.mega.key === 'ark' ? 20 : 3) : 1)) / (1 + dist2(p, here) / (800 * U)); // (a megaproject is worth going for)
      if (v > bestV) { bestV = v; best = b; }
      continue;
    }
    if (str < def * margin + 0.5) continue;
    const worth = incomeOf(b) + (b.kind === 'planet' ? 1.2 : b.kind === 'station' ? 0.8 : 0.3) + (enemy ? 0.4 : 0) + (structure(b, 'yard') ? 1 : 0) + (isBeacon(game, b) ? 8 : 0) + (b.rich > t + 300 ? 2 : 0);
    // At true scale a moon next door is minutes away and the next planet the best part of a year: what is close comes first.
    const v = worth / ((U > 1 ? 0.2 : 1) + dist2(p, here) / (220 * U) + def * 0.6);
    if (v > bestV) { bestV = v; best = b; }
  }
  if (!best) return;
  const ids = [...main, ...withFleet].map((s) => s.id);
  // Pick a route the tanks can afford (with enough left to get home).
  const opts = routes(game, ids, best.id).filter((r) => r.ok && r.dv < Math.min(...main.map((s) => s.dv)) * (best.home ? 0.8 : 0.6));
  if (!opts.length) return;
  const pick = opts.find((r) => r.key === 'star' && r.scorch < 15) || (d.smart && opts.find((r) => r.key === 'sling')) || (isDark(game, o) && opts.find((r) => r.key === 'dark')) || opts.find((r) => r.key === (best.home ? 'hard' : 'cruise')) || opts[0];
  setOrder(game, o, ids, { type: 'orbit', body: best.id, profile: pick.profile, via: pick.via, side: pick.side, pass: pick.pass });
  if (best.home && best.owner !== NEUTRAL) { ai.siege = best.id; ai.siegeGrp = main[0].grp; } // (ships on their way to a siege are not called off to chase raiders)
}

/** Specialities as crews earn them, and what the rails go for: guns first when the other side is the stronger. */
const MODULE = { battleship: 'plating', frigate: 'coils', escort: 'mounts', corvette: 'rack', tender: 'tanks' };
function crews(game, ai, fleet) {
  for (const s of fleet) {
    const c = perkChoice(s);
    if (!c) continue;
    const small = s.cls === 'corvette', guns = s.st.rails.length > 0;
    choosePerk(game, ai.owner, s.id, [guns && !small ? 'marksman' : 'helm', small ? 'navigator' : 'engineer', small || !guns ? 'marines' : 'loader'][(s.perks || []).length]);
  }
  if (!ai.d.smart) return;
  for (const s of fleet) {
    if (!armed(s)) continue;
    let foes = 0, own = 0, big = 0;
    for (const x of game.ships) {
      if (x.st.civil || x.derelict || dist2(x, s) > 25) continue;
      if (x.owner === s.owner) own += strength(x); else if (x.seen[s.owner]) { foes += strength(x); big = Math.max(big, x.st.power); }
    }
    const aim = big >= 6 && foes > own ? 'weapons' : 'hull';
    if ((s.aim || 'hull') !== aim) setStance(game, ai.owner, [s.id], { aim });
  }
}

const t2 = (game) => game.time > 900;
/** Send any decoys to a world of an enemy that the fleet is not after, and let the fleet's signals name another world. */
function deceive(game, ai, home, fleet) {
  const o = ai.owner;
  if (!cunning(game, o) || ai.d.skill < 0.6) return;
  const idle = fleet.filter((s) => s.fake && s.at !== null && !s.order);
  if (idle.length && ai.siege != null) {
    const to = game.bodies.filter((b) => b.owner >= 0 && b.owner !== o && b.id !== ai.siege && b.kind === 'planet')[0];
    if (to) setOrder(game, o, idle.map((s) => s.id), { type: 'orbit', body: to.id, profile: 'cruise' });
  }
  const honest = fleet.filter((s) => !s.fake && !s.lie && s.order && s.order.body != null).map((s) => s.id);
  if (honest.length) setStance(game, o, honest, { lie: true });
}

/** Signs of an agent: search. One that is found is arrested, or (by the better admirals) left there to report the opposite of the truth. */
function counterspy(game, ai, mine, fleet) {
  for (const b of mine) {
    if (suspicious(game, b) && !cantGuard(game, b) && freeAgents(game, ai.owner).length > 1) guardWorld(game, b);
    if (suspicious(game, b) && !(b.search > 0) && game.credits[ai.owner] > 350 && ai.rand() < ai.d.skill) startSearch(game, b);
    const a = foundAgent(game, b);
    if (!a || a.fed) continue;
    if (ai.d.skill > 0.7 && ai.rand() < 0.5) feedAgent(game, b, fleet.filter((s) => s.at === b.id).length < 3 ? 'strong' : 'weak'); else arrestAgent(game, b);
  }
}

/** Money: ships first until there's a fleet, then mines, research and more ships in turn. */
function spend(game, ai, home, mine, fleet, will) {
  counterspy(game, ai, mine, fleet);
  deceive(game, ai, home, game.ships.filter((s) => s.owner === ai.owner && !s.st.civil));
  const guns = (b) => { const rep = reportOn(game, ai.owner, b); return rep ? rep.bhp : b.bhp; };
  const o = ai.owner, f = game.factions[o];
  const credits = () => game.credits[o];
  const yards = mine.filter((b) => has(b, 'yard') && !b.blockaded);
  const cap = fleetCap(game, o), size = fleetSize(game, o);
  // Ships.
  const want = () => {
    if (AITUNE.generic) {
      // The best fight for what is short. Short of money: worth per credit. Short of places in the fleet: worth per ship.
      // No class above 45% of the fleet, and an escort for every six ships so torpedoes get shot down.
      const counts = {};
      for (const s of fleet) counts[s.cls] = (counts[s.cls] || 0) + 1;
      for (const b of mine) for (const q of b.queue) counts[q.cls] = (counts[q.cls] || 0) + 1;
      if (size >= 4 && !counts.tender && ai.d.skill > 0.7) return 'tender';
      if (size >= 5 && (counts.escort || 0) < size / 6) return 'escort';
      const tight = size >= cap - 2 || credits() > 2500 ? 1 : 0; // 1: places are what is short
      let best = 'frigate', bv = -1e9;
      for (const cls of ['corvette', 'frigate', 'escort', 'battleship']) {
        const C = CLASSES[cls];
        if (C.needs && !knows(game, o, C.needs)) continue;
        const share = (counts[cls] || 0) / Math.max(1, size);
        const w = worth(game, o, cls);
        const v = (tight ? w / placesOf(cls) : (w / shipCost(game, o, cls)) * 300) * (share > 0.45 ? 0.2 : 1 - share * 0.8);
        if (v > bv) { bv = v; best = cls; }
      }
      return best;
    }
    const mix = MIX[f] || MIX.concord;
    const counts = {};
    for (const s of fleet) counts[s.cls] = (counts[s.cls] || 0) + 1;
    for (const b of mine) for (const q of b.queue) counts[q.cls] = (counts[q.cls] || 0) + 1;
    if (size >= 4 && !counts.tender && ai.d.skill > 0.7) return 'tender';
    let best = 'frigate', bv = -1e9;
    for (const cls in mix) {
      if (!mix[cls]) continue;
      const C = CLASSES[cls];
      if (C.needs && !knows(game, o, C.needs)) continue;
      const v = mix[cls] - (counts[cls] || 0) / Math.max(1, size);
      if (v > bv) { bv = v; best = cls; }
    }
    return best;
  };
  if (size < cap && yards.length) {
    const cls = want();
    const y = yards.reduce((a, b) => (b.queue.length < a.queue.length ? b : a));
    if (y.queue.length < 2 && !cantOrderShip(game, y, cls) && (size < 4 || credits() > shipCost(game, o, cls) + 100)) { orderShip(game, y, cls); return; }
  }
  if (!will()) return;
  // The fleet is about full: refit what is sitting at a yard with nothing to do.
  if (size >= cap - 1) {
    const s = fleet.find((x) => !x.mod && !x.refit && x.at !== null && !x.order && !cantRefit(game, x, MODULE[x.cls]) && credits() > refitCost(game, x) + 400);
    if (s) { refit(game, o, s.id, MODULE[s.cls]); return; }
  }
  // Megaprojects: once the fleet is about full, the bank goes on one. In the Ark mode the Ark comes first.
  const arkMode = game.winBy === 'ark', building = (key) => game.bodies.some((b) => b.owner === o && b.mega && b.mega.key === key);
  if (arkMode || size >= cap - 1) {
    const keys = arkMode && !building('ark') && game.megaDone.ark == null ? ['ark'] : ['spire', 'strike', 'fuelnet', 'ansible', 'blackout'];
    for (const key of keys) for (const b of [home, ...mine.filter((x) => x !== home)]) if (!cantMega(game, b, key)) { startMega(game, b, key); return; }
  }
  const saving = arkMode && game.time > 1200 && !building('ark') && game.megaDone.ark == null && credits() > MEGA.ark.cost * 0.3;
  // At the limit with money to spare: habitats let the fleet grow.
  if (size >= cap && credits() > 450) {
    for (const b of mine) {
      if (b.blockaded) continue;
      if (!cantBuild(game, b, 'habitat')) { buildStructure(game, b, 'habitat'); return; }
      const h = structure(b, 'habitat');
      if (h && !cantUpgrade(game, b, h)) { upgrade(game, b, h); return; }
    }
  }
  // Mines and refineries pay for themselves quickly.
  for (const b of mine) {
    if (b.blockaded) continue;
    for (const type of ['mine', 'refinery']) {
      if (!cantBuild(game, b, type)) { buildStructure(game, b, type); return; }
      const x = structure(b, type);
      if (x && size >= 3 && !cantUpgrade(game, b, x) && credits() > upgradeCost(x) + 150) { upgrade(game, b, x); return; }
    }
  }
  if (saving) return; // (putting money by for the Ark)
  // Research: the line that is furthest behind, in this power's order, and its favoured doctrine.
  const tech = game.tech[o];
  if (!tech.project && size >= 3) {
    const line = (AITUNE.generic ? lineOrder(game, o) : LINE_ORDER[f] || LINE_ORDER.concord).filter((l) => tech[l] < TECH[l].tiers.length).sort((x, y) => tech[x] - tech[y])[0];
    if (line) {
      const opts = tiersOf(game, line)[tech[line]];
      const lean = AITUNE.generic ? leanings(game, o, fleet, mine) : null;
      const pick = lean ? [...opts].sort((x, y) => (lean[LEANS[y.key]] || 1) - (lean[LEANS[x.key]] || 1))[0] : opts.find((x) => (DOCTRINE[f] || DOCTRINE.concord).includes(x.key)) || opts[0];
      if (!cantResearch(game, o, line, pick.key) && credits() > TECH_COST[tech[line]] + 120) { research(game, o, line, pick.key); return; }
    }
  }
  // Sensor arrays look at the nearest enemy capital, or at the one under attack.
  if (ai.d.skill > 0.4) {
    const foes = game.homes.filter((h, i) => h && i !== o && game.alive[i]).sort((x, y) => (y.id === ai.siege) - (x.id === ai.siege) || Math.abs(x.r - home.r) - Math.abs(y.r - home.r));
    for (const f of foes) if (!cantWatch(game, o, f)) { watchWorld(game, o, f); break; }
  }
  // One agency and one array, away from the capital's few places where it can be.
  if (credits() > 550 && size >= 3 && ai.d.skill > 0.5) {
    const away = mine.filter((b) => !b.blockaded).sort((x, y) => !!x.home - !!y.home || (x.kind === 'planet') - (y.kind === 'planet'));
    for (const type of ['agency', 'array']) {
      if (mine.some((b) => structure(b, type)) || (type === 'array' && credits() < 750)) continue;
      const at = away.find((b) => !cantBuild(game, b, type) && (!b.home || b.structures.length < 4));
      if (at) { buildStructure(game, at, type); return; }
    }
    for (const b of mine) if (credits() > 700 && !cantTrain(game, b)) { trainAgent(game, b); return; }
  }
  // Laboratories and an exchange once the basics are up.
  if (credits() > 500 && size >= 3) {
    for (const b of mine) {
      if (b.blockaded) continue;
      for (const type of ['lab', 'exchange']) if (!cantBuild(game, b, type) && b.structures.length < 4) { buildStructure(game, b, type); return; }
    }
  }
  // Agents: one to watch the nearest enemy capital, the rest to bring independent worlds over.
  if (ai.d.skill > 0.5) {
    for (const a of game.agents) {
      if (a.owner !== o || a.at > game.time) continue;
      const b = game.bodies[a.body];
      if (b.owner === NEUTRAL) { if (!cantBuyWorld(game, o, b) && credits() > worldPrice(game, b) + 250) { buyWorld(game, o, b); return; } continue; }
      const mineHere = game.ships.some((x) => x.at === b.id && x.owner === o), n = readiness(a);
      if (mineHere && guns(b) > 0 && !cantSabotage(game, o, b, 'battery')) { sabotage(game, o, b, 'battery'); return; }
      // Nothing to time it for: do the big job once it is ready, if the traces allow.
      if (n === 3 && !mineHere && ai.siege !== b.id && (a.trace || 0) < 0.45) for (const what of ['plans', 'yard', 'lab']) if (!cantSabotage(game, o, b, what)) { sabotage(game, o, b, what); return; }
      const want = mineHere && knows(game, o, 'fifth') ? 'incite' : (a.trace || 0) > (a.op === 'low' ? 0.15 : 0.6) ? 'low' : n < 1 ? 'watch' : knows(game, o, 'rings') ? 'steal' : 'watch';
      if (a.op !== want) setAgentOp(game, o, b, want);
    }
    // Decoys: a couple of them go out ahead, to somewhere the fleet is not going.
    if (credits() > 700 && ai.d.skill > 0.6 && t2(game) && !cantOrderShip(game, home, 'decoy') && home.queue.length === 0 && ai.siege == null && will()) { orderShip(game, home, 'decoy'); return; }
    if (credits() > 600) {
      const foe = game.homes.find((h, i) => h && i !== o && game.alive[i] && !agentAt(game, o, h));
      if (foe && !cantSendAgent(game, o, foe) && !game.agents.some((a) => a.owner === o && game.bodies[a.body].owner !== NEUTRAL)) { sendAgent(game, o, foe); return; }
      const targets = game.bodies.filter((b) => b.owner === NEUTRAL && !cantSendAgent(game, o, b) && credits() > worldPrice(game, b) + 400).sort((x, y) => worldPrice(game, x) - worldPrice(game, y));
      if (targets.length) { sendAgent(game, o, targets[0]); return; }
    }
  }
  // A second yard and frontier batteries once the money is there.
  if (credits() > 700 && size >= cap - 1) {
    for (const b of mine) {
      if (!b.home && b.kind === 'planet' && !cantBuild(game, b, 'yard') && yards.length < 2) { buildStructure(game, b, 'yard'); return; }
      if (!cantBuild(game, b, 'battery') && (b.kind === 'planet' || b.kind === 'station')) { buildStructure(game, b, 'battery'); return; }
      const y = structure(b, 'yard');
      if (y && !cantUpgrade(game, b, y)) { upgrade(game, b, y); return; }
      for (const t of ['agency', 'array']) { const x = structure(b, t); if (x && credits() > 1000 && x.level < 2 && !cantUpgrade(game, b, x)) { upgrade(game, b, x); return; } }
    }
  }
}

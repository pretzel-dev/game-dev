// Headless checks of the rules: flight, fuel, seeing, battle, worlds, economy,
// multiplayer snapshots, scenarios and one whole AI match. Run: npm run check
import * as S from '../src/sim.js';
import { createAI, stepAI } from '../src/ai.js';
import { pack, unpack } from '../src/save.js';
import { SCENARIOS, SCENARIO_KEYS } from '../src/scenarios.js';
import { filmFor, ownersAt } from '../src/film.js';
import * as C from '../src/campaign.js';

let failed = 0;
const ok = (cond, msg) => { if (!cond) { failed++; console.log('FAIL', msg); } };
const run = (g, secs) => { for (let i = 0; i < secs; i++) S.step(g, 1); };
const two = [{ faction: 'concord' }, { faction: 'boreal' }];
const free = (g, owner, cls, x, z, vx = 0, vz = 0) => { const s = S.spawnShip(g, owner, cls, null); Object.assign(s, { x, y: 0, z, vx, vy: 0, vz }); return s; };

// Systems: the same seed gives the same system; sizes stay playable.
{
  const a = S.createGame({ seed: 7, players: two }), b = S.createGame({ seed: 7, players: two });
  ok(JSON.stringify(a.bodies) === JSON.stringify(b.bodies), 'same seed, same system');
  for (let seed = 1; seed <= 40; seed++) {
    const g = S.createGame({ seed, players: seed % 2 ? two : [...two, { faction: 'holds' }], empty: true });
    const outer = Math.max(...g.planets.map((p) => p.r));
    ok(outer < 2400, `system ${seed} too wide (${outer.toFixed(0)})`);
    ok(g.homes.every((h) => h && g.bodies.some((m) => m.parent === (h.kind === 'station' ? h.parent : h.id) && m.kind === 'moon')), `system ${seed}: every capital has a moon nearby`);
    ok(g.homes.every((h, o) => (g.factions[o] === 'holds') === (h.kind === 'station')), `system ${seed}: the Holds start on a station, the others on a world`);
    ok(g.planets.some((p) => p.giant), `system ${seed}: has a gas giant`);
  }
}
// Routes: a hard burn always reaches; cruise nearly always.
{
  let n = 0, cruise = 0, sling = 0;
  for (let seed = 1; seed <= 25; seed++) {
    const g = S.createGame({ seed, players: two });
    const ids = g.ships.filter((s) => s.owner === 0).map((s) => s.id);
    for (const b of g.bodies) {
      if (b === g.homes[0]) continue;
      const r = S.routes(g, ids, b.id);
      n++;
      ok(r.find((x) => x.key === 'hard').reach, `seed ${seed}: hard burn reaches ${b.name}`);
      if (r.some((x) => (x.key === 'cruise' || x.key === 'dark') && x.reach)) cruise++;
      const sl = r.find((x) => x.key === 'sling');
      if (sl) { sling++; ok(sl.dv < r.find((x) => x.key === 'cruise').dv, 'a slingshot on offer saves fuel'); }
    }
  }
  ok(cruise / n > 0.95, `cruise reaches ${cruise}/${n}`);
  void sling; // (with giants far out, a slingshot that pays is rare)
}
// Flight: ships arrive, burn about what the plan said, and a dry ship drifts.
{
  const g = S.createGame({ seed: 3, players: two, empty: true });
  const s = S.spawnShip(g, 0, 'frigate', g.homes[0]);
  const moon = g.bodies.find((b) => b.parent === g.homes[0].id);
  const plan = S.routes(g, [s.id], moon.id).find((r) => r.key === 'cruise');
  const dv0 = s.dv;
  S.setOrder(g, 0, [s.id], { type: 'orbit', body: moon.id, profile: 'cruise' });
  for (let i = 0; i < plan.time * 1.3 + 5 && s.at === null; i++) S.step(g, 1);
  ok(s.at === moon.id, 'ship reaches the moon');
  ok(Math.abs(dv0 - s.dv - plan.dv) < plan.dv * 0.3 + 0.3, `fuel burnt (${(dv0 - s.dv).toFixed(1)}) matches the plan (${plan.dv.toFixed(1)})`);
  const far = g.bodies.find((b) => b.kind === 'planet' && b !== g.homes[0] && b.owner === S.NEUTRAL);
  s.dv = 0.3;
  S.setOrder(g, 0, [s.id], { type: 'orbit', body: far.id, profile: 'hard' });
  ok(s.at === moon.id && s.pending, 'a ship that has just made orbit waits before it leaves again');
  run(g, S.RULES.turnaround + 1); s.dv = 0.3;
  run(g, 60);
  ok(s.dv <= 0 && s.at === null && S.crippled(s) && s.phase === 'adrift', 'a ship that runs dry is adrift');
}
// Formation: ships ordered together stay together; loose, the fast ones run ahead. One ship can join another.
{
  const spread = (loose) => {
    const g = S.createGame({ seed: 3, players: two, empty: true });
    const ships = ['corvette', 'escort', 'battleship'].map((c) => S.spawnShip(g, 0, c, g.homes[0]));
    const far = g.planets.filter((p) => p.owner === S.NEUTRAL).sort((a, b) => b.r - a.r)[0];
    S.setOrder(g, 0, ships.map((x) => x.id), { type: 'orbit', body: far.id, profile: 'hard', loose });
    run(g, 150);
    return Math.max(...ships.map((a) => Math.max(...ships.map((b) => S.dist(a, b)))));
  };
  const tight = spread(false), wide = spread(true);
  ok(tight < 6, `a formation holds together (${tight.toFixed(1)} apart)`);
  ok(wide > tight * 3, `loose ships string out (${wide.toFixed(1)} apart)`);
  const g = S.createGame({ seed: 3, players: two, empty: true });
  const adrift = free(g, 0, 'frigate', 600, 0, 0, 0.4);
  adrift.dv = 0;
  const tender = S.spawnShip(g, 0, 'tender', g.homes[0]);
  ok(S.setOrder(g, 0, [tender.id], { type: 'form', lead: adrift.id }), 'a ship can be told to join another');
  for (let i = 0; i < 900 && adrift.dv < 5; i++) S.step(g, 1);
  ok(S.dist(tender, adrift) < 4 && adrift.dv >= 5, `a tender sent to a dry ship reaches it and refuels it (${S.dist(tender, adrift).toFixed(1)} apart)`);
}
// Ships go round worlds, not through them, and arrive without overshooting.
{
  let through = 0, over = 0, legs = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const g = S.createGame({ seed, players: [{ faction: 'concord' }, { faction: 'holds' }], empty: true }); g.noEvents = true;
    const targets = g.bodies.filter((b) => b.parent !== null).slice(0, 5);
    for (const to of targets) {
      const s = S.spawnShip(g, 0, 'frigate', g.homes[0]);
      S.setOrder(g, 0, [s.id], { type: 'orbit', body: to.id, profile: 'hard' });
      legs++;
      let near = 1e9, passed = false;
      for (let i = 0; i < 1500 && s.at === null; i++) {
        S.step(g, 1);
        for (const b of g.blockers) { const p = g.bp[b.id]; if (Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z) < b.size * 0.98) through++; }
        const p = g.bp[to.id], d = Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z);
        if (d < near) near = d; else if (d > near + 6 && near < 12) passed = true;
      }
      if (passed || s.at !== to.id) over++;
      g.ships = g.ships.filter((x) => x !== s);
    }
  }
  ok(through <= 2, `ships go round worlds (${through} steps inside one)`);
  ok(over <= 1, `ships arrive without overshooting (${over} of ${legs} legs)`);
}
// Taking a structure down; boarding a ship that can still fight; what it takes to take a capital.
{
  const g = S.createGame({ seed: 5, players: two, empty: true }); g.noEvents = true;
  const home = g.homes[0];
  g.credits[0] = 1000;
  S.buildStructure(g, home, 'lab'); run(g, 70);
  const c0 = g.credits[0];
  ok(S.demolish(g, home, 'lab') && S.structure(home, 'lab') && !S.has(home, 'lab'), 'a structure being removed stops working but is still there');
  run(g, S.RULES.scrapTime + 2);
  ok(!S.structure(home, 'lab') && g.credits[0] > c0 + 100, 'a structure can be removed for part of its cost');
  const prey = free(g, 1, 'corvette', 3000, 3000);
  prey.hull = prey.st.hull * 0.3;
  const hunters = [free(g, 0, 'battleship', 3001, 3000), free(g, 0, 'frigate', 3000, 3001)];
  ok(S.boardChance(prey, hunters) > 0.5 && S.boardChance(hunters[0], [prey]) < 0.2, 'boarding favours big ships against small damaged ones');
  for (const h of hunters) { h.fireFree = false; h.torpsFree = false; }
  prey.fireFree = false; prey.torpsFree = false;
  S.setOrder(g, 0, hunters.map((h) => h.id), { type: 'attack', ship: prey.id, mode: 'board', profile: 'hard', loose: true });
  for (let i = 0; i < 400 && prey.owner === 1; i++) { for (const x of g.ships) x.seen = [2, 2]; S.step(g, 1); }
  ok(prey.owner === 0, 'a ship that can still fight can be boarded');
  let alone = 0, fleet = 0;
  for (let seed = 1; seed <= 6; seed++) {
    for (const [list, add] of [[['corvette', 'corvette'], () => { alone++; }], [['frigate', 'frigate', 'frigate', 'escort'], () => { fleet++; }]]) {
      const h = S.createGame({ seed, players: two, empty: true }); h.noEvents = true;
      const cap = h.homes[1];
      for (const c of list) S.spawnShip(h, 0, c, cap);
      for (let i = 0; i < 500 && cap.owner === 1 && h.ships.some((x) => x.owner === 0); i++) S.step(h, 1);
      if (cap.owner === 0) add();
    }
  }
  ok(alone === 0 && fleet >= 5, `two corvettes cannot take a capital (${alone}/6), a real fleet can (${fleet}/6)`);
}
// Seeing: a cold ship is hidden beyond short range, a burning one shows anywhere, a world blocks the view.
{
  const g = S.createGame({ seed: 5, players: two, empty: true });
  const watcher = free(g, 0, 'frigate', 3000, 3000);
  const cold = free(g, 1, 'frigate', 3000 + 60, 3000);
  run(g, 2);
  ok(cold.seen[0] === 0, 'a cold ship 60 away is unseen');
  cold.x = 3000 + 5; run(g, 2);
  ok(cold.seen[0] === 2, 'a cold ship close by is identified');
  cold.x = 3000 + 250; cold.seen[0] = 0;
  S.setOrder(g, 1, [cold.id], { type: 'burn', x: 0, y: 0, z: 1, left: 30 });
  run(g, 2);
  ok(cold.seen[0] === 1, 'a burning ship far off is a contact');
  const p = g.planets.find((x) => x.owner === S.NEUTRAL), pp = S.posAt(g, p, g.time);
  Object.assign(watcher, { x: pp.x - p.size - 6, y: pp.y, z: pp.z, vx: 0, vz: 0 });
  Object.assign(cold, { x: pp.x + p.size + 6, y: pp.y, z: pp.z, vx: 0, vz: 0, seen: [0, 2], order: null, burn: 0, lit: 0 });
  S.step(g, 0.4);
  ok(cold.seen[0] === 0, 'a world blocks the line of sight');
  void watcher;
}
// Battle: closing speed kills; escorts stop torpedoes.
{
  const duel = (v, d, clsB = 'frigate', nB = 1, seed = 1) => {
    const g = S.createGame({ seed, players: [{ faction: 'boreal' }, { faction: 'boreal' }], empty: true });
    const a = free(g, 0, 'frigate', 3000, 3000, v / 2, 0);
    const bs = Array.from({ length: nB }, (_, i) => free(g, 1, i ? 'escort' : clsB, 3000 + d, 3000 + i * 1.5, -v / 2, 0));
    let t = 0;
    while (t < 200 && g.ships.includes(a) && bs.every((b) => g.ships.includes(b))) { for (const s of g.ships) s.seen = [2, 2]; S.step(g, 1); t++; }
    return { t, a: g.ships.includes(a) ? a.hull : 0, b: bs.map((b) => (g.ships.includes(b) ? b.hull : 0)) };
  };
  let slow = 0, fast = 0, bare = 0, covered = 0;
  for (let seed = 1; seed <= 12; seed++) {
    slow += duel(0, 5, 'frigate', 1, seed).t;
    fast += duel(4, 110, 'frigate', 1, seed).t - 110 / 4;
    bare += duel(3, 90, 'frigate', 1, seed).b[0];
    covered += duel(3, 90, 'frigate', 2, seed).b[0];
  }
  ok(fast < slow * 0.6, `a fast pass is decided sooner (${(fast / 12).toFixed(0)}s) than a matched fight (${(slow / 12).toFixed(0)}s)`);
  ok(covered > bare + 60, `an escort saves the ship beside it (${(covered / 12).toFixed(0)} hull left vs ${(bare / 12).toFixed(0)})`);
}
// Worlds: an undefended world yields to a ship in orbit; a live battery prevents it; taking the capital wins.
{
  const g = S.createGame({ seed: 9, players: two, empty: true });
  const moon = g.bodies.find((b) => b.parent === g.homes[0].id);
  const s = S.spawnShip(g, 0, 'frigate', moon);
  run(g, Math.ceil(S.yieldTime(moon)) + 3);
  ok(moon.owner === 0, 'an undefended moon yields');
  const cap = g.homes[1];
  for (const cls of ['battleship', 'battleship', 'frigate', 'frigate']) S.spawnShip(g, 0, cls, cap);
  run(g, 20);
  ok(cap.owner === 1, 'a capital with a live battery does not yield at once');
  run(g, 600);
  ok(g.over && g.over.winner === 0, 'taking the capital wins the game');
  void s;
}
// Economy: mines, yards, research, freighters, boarding.
{
  const g = S.createGame({ seed: 4, players: two, empty: true });
  const home = g.homes[0], moon = g.bodies.find((b) => b.parent === home.id);
  g.credits[0] = 5000;
  moon.owner = 0;
  ok(S.buildStructure(g, moon, 'mine') && !S.buildStructure(g, moon, 'mine'), 'a mine builds once');
  ok(S.cantOrderShip(g, home, 'battleship'), 'the battleship needs research');
  ok(S.orderShip(g, home, 'frigate'), 'a frigate can be ordered');
  ok(S.research(g, 0, 'weapons', 'guided') && !S.research(g, 0, 'drives', 'nozzles'), 'one project at a time');
  const c0 = g.credits[0];
  run(g, 400);
  ok(g.ships.some((s) => s.owner === 0 && s.cls === 'frigate'), 'the yard launches the frigate');
  ok(g.tech[0].weapons === 1 && S.knows(g, 0, 'guided'), 'research completes');
  ok(g.stats[0].hauled >= 1 && g.credits[0] > c0 + 300, 'freighters carry the moon\'s earnings home');
  ok(!S.research(g, 0, 'weapons', 'swarm'), 'a later step cannot be taken early');
  S.research(g, 0, 'weapons', 'spinal'); run(g, 90);
  ok(!S.cantOrderShip(g, home, 'battleship'), 'spinal mounts unlock the battleship');
  g.credits[0] = 5000; S.research(g, 0, 'weapons', 'wolfpack'); run(g, 200);
  ok(g.tech[0].weapons === 3 && S.knows(g, 0, 'wolfpack') && !S.knows(g, 0, 'plate') && S.cantResearch(g, 0, 'weapons', 'plate'), 'choosing one doctrine closes the other');
  // A raider alongside a freighter takes her cargo.
  moon.stock = 200; moon.hauler = 0; run(g, 2);
  const f = g.ships.find((s) => s.st.civil);
  ok(f, 'a freighter sails');
  if (f) {
    const r = free(g, 1, 'corvette', f.x + 1, f.z, f.vx, f.vz);
    const before = g.credits[1];
    for (let i = 0; i < 12; i++) { r.x = f.x + 1; r.z = f.z; r.vx = f.vx; r.vz = f.vz; r.y = f.y; r.vy = f.vy; S.step(g, 1); }
    ok(g.credits[1] > before + 100, 'boarding a freighter takes the cargo');
  }
}
// Resupply, the income breakdown, and habitats raising the ship limit.
{
  const g = S.createGame({ seed: 8, players: two, empty: true });
  const home = g.homes[0];
  const s = S.spawnShip(g, 0, 'frigate', home);
  s.dv = 2; s.torps = 0;
  const c0 = g.credits[0];
  run(g, 60);
  ok(s.dv > 10 && s.torps > 0 && g.credits[0] >= c0, 'ships refuel and rearm at home, free');
  ok(S.incomeBreakdown(g, 0).total > 1.9, 'the income breakdown adds up');
  g.credits[0] = 2000;
  const cap0 = S.fleetCap(g, 0);
  S.buildStructure(g, home, 'habitat'); run(g, 70);
  ok(S.fleetCap(g, 0) === cap0 + 1, 'a habitat raises the ship limit by one');
  S.upgrade(g, home, S.structure(home, 'habitat')); run(g, 70);
  ok(S.fleetCap(g, 0) === cap0 + 2, 'and its upgrade by one more');
  ok(S.buildStructure(g, home, 'lab') && S.buildStructure(g, home, 'exchange'), 'a laboratory and an exchange build on the capital');
}
// World traits, laboratories, agents, veterans.
{
  const g = S.createGame({ seed: 12, players: two, empty: true });
  const home = g.homes[0];
  g.credits[0] = 9000;
  ok(g.bodies.filter((b) => b.trait).length >= 5, 'most systems have several special worlds');
  const seam = g.bodies.find((b) => b.trait === 'seam');
  if (seam) { seam.owner = 0; S.buildStructure(g, seam, 'mine'); run(g, 50); ok(S.incomeOf(seam, g) >= S.RULES.income[seam.kind] + 2, 'a mine on a rich seam pays double'); }
  ok(S.cantBuild(g, home, 'depot') && !S.cantBuild(g, home, 'lab') && !S.cantBuild(g, home, 'exchange'), 'what can be built depends on the world');
  const sp0 = S.researchSpeed(g, 0);
  S.buildStructure(g, home, 'lab'); run(g, 70);
  ok(S.researchSpeed(g, 0) > sp0, 'a laboratory speeds research');
  const foe = g.homes[1], indie = g.bodies.find((b) => b.owner === S.NEUTRAL && !S.batteryMax(b));
  ok(S.cantSendAgent(g, 0, foe) === 'No agents free' && S.cantTrain(g, home) === 'Needs an agency' && S.agentCap(g, 0) === 0, 'agents need an agency');
  S.buildStructure(g, home, 'agency'); run(g, 60);
  ok(S.trainAgent(g, home) && S.cantTrain(g, home) === 'Already training', 'an agency trains an agent'); run(g, 65);
  ok(S.freeAgents(g, 0).length === 1 && S.freeAgents(g, 0)[0].name && S.cantTrain(g, home) === 'No room for another agent', 'one place for each level');
  ok(S.sendAgent(g, 0, indie) && S.cantBuyWorld(g, 0, indie), 'an agent takes time to arrive');
  for (let i = 0; i < 400 && g.agents[0].ship != null; i++) S.step(g, 5);
  ok(S.buyWorld(g, 0, indie) && indie.owner === 0 && !g.agents.length && g.spies[0].length === 1 && g.spies[0][0].xp === 1, 'an independent world can be bought through an agent');
  ok(!S.freeAgents(g, 0).length, 'it needs time to get home'); run(g, 45);
  ok(S.sendAgent(g, 0, foe), 'and one sent to an enemy world');
  for (let i = 0; i < 400 && g.agents[0] && g.agents[0].ship != null; i++) S.step(g, 5);
  const spy = S.spawnShip(g, 1, 'frigate', foe);
  S.step(g, 1);
  ok(spy.seen[0] === 2, 'an agent sees the ships over her world');
  ok(!S.setAgentOp(g, 0, foe, 'steal') && S.cantSabotage(g, 0, foe, 'battery'), 'stealing and sabotage need their research');
  const v = S.spawnShip(g, 0, 'frigate', home);
  v.xp = 20;
  ok(S.rankOf(v) === 2, 'ships earn ranks');
}
// Spying: couriers, getting ready, traces, searches and lies.
{
  const mk = (extra = {}) => { const g = S.createGame({ seed: 12, players: two, empty: true, ...extra }); g.noEvents = true; g.credits = [9000, 9000]; g.tech[0].picks = { signals: true, sabot: true, rings: true }; g.tech[0].intel = 2; staff(g); return g; };
  const staff = (g) => { g.spies[0] = [{ id: 90, name: 'Wren', xp: 0 }]; };
  const land = (g, b) => { S.sendAgent(g, 0, b); for (let i = 0; i < 600 && g.agents[0] && g.agents[0].ship != null; i++) S.step(g, 5); return g.agents[0]; };
  let g = mk(), foe = g.homes[1];
  ok(S.sendAgent(g, 0, foe) && g.ships.some((s) => s.courier === foe.id && s.st.civil), 'an agent leaves on a courier');
  g.ships.find((s) => s.courier != null).dead = true; g.ships = g.ships.filter((s) => !s.dead); S.step(g, 1);
  ok(!g.agents.length && g.events.some((e) => e.type === 'agentLost'), 'and is lost with it'); ok(!g.spies[0].length, 'for good'); staff(g);
  let a = land(g, foe);
  ok(a && a.at <= g.time, 'a courier that gets through lands its agent');
  ok(S.cantSabotage(g, 0, foe, 'battery') === 'Not ready yet', 'a new agent is not ready for sabotage');
  run(g, 90); ok(S.readiness(a) === 1 && !S.cantSabotage(g, 0, foe, 'battery'), 'after a while it is ready for a small job');
  run(g, 330); ok(S.readiness(a) === 3, 'and later for a large one');
  const cost = S.sabotageCost(a), had = g.credits[0], t0 = a.trace;
  ok(S.sabotage(g, 0, foe, 'battery') && foe.bhp === 0 && Math.abs(had - g.credits[0] - cost) < 1e-6 && a.trace > t0 + 0.4 && S.readiness(a) === 0, 'a large job costs more, leaves more traces and starts it over');
  a.trace = 0.49; S.setAgentOp(g, 0, foe, 'steal'); run(g, 20);
  ok(S.suspicious(g, foe) && g.events.some((e) => e.type === 'suspicion' && e.owner === 1), 'traces make the owner suspicious');
  S.setAgentOp(g, 0, foe, 'low'); const tr = a.trace; run(g, 20); ok(a.trace < tr, 'lying low lets them fade');
  a.trace = 0.95; for (let i = 0; i < 8 && !a.found; i++) { S.startSearch(g, foe); run(g, 45); }
  ok(S.foundAgent(g, foe) === a, 'a search finds it');
  ok(S.feedAgent(g, foe, 'weak') && S.agentReport(g, 0, foe).ships === 0 && S.agentReport(g, 0, foe).bhp === 0, 'a found agent can be fed a false report');
  const mine = S.snapshot(g, 0).agents[0]; ok(mine.fed === undefined && mine.found === undefined && mine.report, 'and its side is not told');
  ok(S.snapshot(g, 1).agents[0].found && S.snapshot(g, 1).agents[0].trace === undefined, 'the finder sees only that it is there');
  a.prep = 400; ok(S.cantSabotage(g, 0, foe, 'battery') === 'Nothing to hit', 'an agent told there is no battery has none to hit');
  S.feedAgent(g, foe, 'strong'); foe.bhp = 100; a.prep = 400; ok(S.sabotage(g, 0, foe, 'battery') && foe.bhp === 100, 'its sabotage does nothing');
  ok(S.arrestAgent(g, foe) && !g.agents.length, 'or it can be arrested');
  // Guards, copied research, recall.
  g = mk(); foe = g.homes[1]; a = land(g, foe); a.prep = 80;
  ok(S.cantSabotage(g, 0, foe, 'plans') === 'Start some research first', 'copying research needs a project'); S.research(g, 0, 'drives', S.TECH.drives.tiers[0][0].key);
  const left = g.tech[0].project.left; ok(S.sabotage(g, 0, foe, 'plans') && g.tech[0].project.left < left && a.xp === 1, 'and moves it on');
  g.spies[1] = [{ id: 91, name: 'Heron', xp: 0 }]; ok(S.guardWorld(g, foe) && S.cantGuard(g, foe) === 'Already guarded' && !S.freeAgents(g, 1).length, 'an agent can guard a world of its own side');
  a.trace = 0.36; run(g, 2); ok(a.found && g.spies[1][0].xp === 1, 'and finds others there');
  ok(S.recallAgent(g, 0, foe) && g.spies[0][0].xp === 1 && !S.freeAgents(g, 0).length, 'a recalled agent keeps what it learned');
  // Sensor arrays.
  g = mk(); foe = g.homes[1]; const post = g.bodies.find((b) => b.owner === S.NEUTRAL && !b.giant && b.parent === null); post.owner = 0; post.structures = [{ type: 'array', level: 1, left: 0 }];
  ok(S.watchWorld(g, 0, foe) && S.cantWatch(g, 0, g.bodies.find((b) => b.owner === S.NEUTRAL)) === 'No array free', 'an array watches one world a level');
  const lurk = S.spawnShip(g, 1, 'frigate', foe); S.step(g, 1); ok(!S.scan(g, 0, foe) && lurk.seen[0] < 2, 'it takes a while to turn');
  run(g, 30); ok(lurk.seen[0] === 2 && S.scan(g, 0, foe).ships >= 1 && S.snapshot(g, 0).bodies[foe.id].bhp > 0, 'then it sees what is there');
  a = land(g, foe); a.found = true; S.feedAgent(g, foe, 'weak'); ok(S.agentReport(g, 0, foe).ships === 0 && S.reportOn(g, 0, foe).ships >= 1, 'even when an agent there is fed lies');
  S.capture(g, post, 1); ok(!S.scan(g, 0, foe) && !post.watch, 'and stops when it is lost');
  // Decoys and false signals.
  g = mk(); const d = S.spawnShip(g, 0, 'decoy', null), eye = free(g, 1, 'frigate', 700, 0, 0, 0);
  Object.assign(d, { x: 700, y: 0, z: 45, lit: 1e9 }); S.step(g, 1);
  ok(d.seen[1] === 1, 'a decoy reads as a contact where a warship would be made out');
  Object.assign(d, { x: eye.x, y: 0, z: eye.z + 5 }); S.step(g, 1); ok(d.seen[1] === 2, 'until someone comes close');
  ok(S.fleetSize(g, 0) === 0, 'decoys take no place in the fleet');
  const f = free(g, 0, 'frigate', 700, 400, 0, 0); f.lit = 1e9; S.setStance(g, 0, [f.id], { flag: true }); S.step(g, 1);
  ok(f.seen[1] === 1 && S.looksLike(f, 1) === S.NEUTRAL && S.snapshot(g, 1).ships.find((s) => s.id === f.id).owner === S.NEUTRAL, 'false colours make a contact look like a trader');
  f.x = eye.x; f.z = eye.z + 5; f.y = 0; S.step(g, 1); ok(!f.flag, 'until it is made out');
  S.setOrder(g, 0, [f.id], { type: 'orbit', body: g.homes[1].id, profile: 'cruise' }); S.setStance(g, 0, [f.id], { lie: true });
  ok(S.shownDest(g, f) !== g.homes[1].id && S.shownDest(g, f) !== null, 'a false course hides where a ship is bound');
}
// The new powers, and the old ones kept beside them.
{
  ok(S.POWERS.old.join() === 'concord,boreal,holds' && [...S.POWERS.old, ...S.POWERS.new].every((k) => S.FACTIONS[k]), 'both sets of powers are there');
  const trio = S.POWERS.new.map((faction) => ({ faction }));
  for (let seed = 1; seed <= 12; seed++) for (const system of ['yellow', 'red', 'dust', 'vast']) {
    const g = S.createGame({ seed, players: trio, system });
    const at = g.homes.map((h) => (h.parent === null ? h : g.bodies[h.parent]).r);
    ok(at[0] < at[1] && at[1] < at[2], `${system} ${seed}: League inside, Union at a giant, Vigil outside`);
  }
  let g = S.createGame({ seed: 3, players: trio, empty: true }); g.noEvents = true;
  const h = g.homes[0], G = S.wells(g, 0), p = g.bp[h.id];
  ok(S.beam(g, { owner: 0, x: p.x + 5, y: 0, z: p.z }, G) > 1.7 && S.beam(g, { owner: 0, x: -p.x * 4, y: 0, z: -p.z * 4 }, G) === 1 && S.beam(g, { owner: 1, x: p.x, y: 0, z: p.z }, G) === 1, 'the lasers push the League near home, and only the League');
  const L = S.spawnShip(g, 0, 'frigate', h), r1 = S.routes(g, [L.id], g.homes[1].id).find((r) => r.key === 'hard');
  g.factions[0] = 'concord'; const r2 = S.routes(g, [L.id], g.homes[1].id).find((r) => r.key === 'hard'); g.factions[0] = 'mirror';
  ok(r1.reach && r1.time < r2.time, 'and get its ships there sooner');
  const s = S.spawnShip(g, 0, 'frigate', h); s.dv = 5; const c0 = g.credits[1]; run(g, 4); const paid = g.credits[1] - c0, up = s.dv;
  S.setEmbargo(g, 1, true); ok(S.embargoed(g, 0) && !S.embargoed(g, 1) && S.cantEmbargo(g, 1) === 'Not ready', 'the Union can hold back fuel');
  ok(paid > 20 && up > 5, 'and earns when others take it on');
  ok(!S.cantSendAgent(g, 2, h) && S.agentCap(g, 2) === 1 && g.spies[2].length === 1 && S.cantSendAgent(g, 0, g.homes[2]), 'the Vigil starts with an agent');
}
// How true-scale systems are laid out: many shapes, always fair, and the same for the same seed.
{
  const pair = [{ faction: 'mirror' }, { faction: 'deep' }], shapes = new Set(), counts = [], far = { near: 0, far: 0 }, many = { few: 0, many: 0 };
  let good = true;
  for (let seed = 1; seed <= 40; seed++) {
    const g = S.createGame({ seed, players: pair, system: 'vast' }); shapes.add(g.layout); counts.push(g.bodies.length);
    good = good && g.homes.every((h) => h) && S.cometOf(g) === g.bodies.at(-1) && new Set(g.bodies.map((b) => b.name)).size === g.bodies.length;
    for (const k of ['near', 'far']) { const h = S.createGame({ seed, players: pair, system: 'vast', map: { worlds: 'any', spread: k } }); far[k] += Math.max(...h.bodies.filter((b) => b.kind === 'planet').map((b) => b.r)); }
    for (const k of ['few', 'many']) many[k] += S.createGame({ seed, players: pair, system: 'vast', map: { worlds: k, spread: 'any' } }).bodies.length;
  }
  ok(good && shapes.size === Object.keys(S.SHAPES).length, 'every shape of system turns up, with its capitals and a comet');
  ok(Math.max(...counts) > Math.min(...counts) * 1.6, 'and they differ in size');
  ok(far.far > far.near * 1.3 && many.many > many.few * 1.2, 'the menu settings lean on the map');
  const m = { worlds: 'many', spread: 'far' }, look = (g) => JSON.stringify(g.bodies.map((b) => [b.name, b.r, b.size, b.phase]));
  ok(look(S.createGame({ seed: 8, players: pair, system: 'vast', map: m })) === look(S.createGame({ seed: 8, players: pair, system: 'vast', map: m })), 'the same seed and settings give the same map (guests need it)');
}
// The comet's ice: ships there load it, nobody does while two powers are there, and it runs out.
{
  const g = S.createGame({ seed: 4, players: [{ faction: 'mirror' }, { faction: 'deep' }], system: 'vast', empty: true }), c = S.cometOf(g); g.noEvents = true;
  let t = 0; while (!S.cometPays(g, c, t) && t < 1e4) t += 20;
  g.time = t + 40; S.step(g, 1);
  const a = S.spawnShip(g, 0, 'corvette', c); a.dv *= 0.5; const d0 = a.dv, c0 = g.credits[0], i0 = c.ice, plain = S.incomeBreakdown(g, 0);
  run(g, 20); ok(c.ice < i0 && a.dv > d0 && g.credits[0] > c0 && plain.ice > 0, 'a ship at the comet loads ice, for credits and fuel');
  const b = S.spawnShip(g, 1, 'corvette', c); b.fireFree = a.fireFree = false; const i1 = c.ice; S.step(g, 1); ok(c.ice === i1 && S.incomeBreakdown(g, 0).ice === 0, 'nobody loads while two powers are there');
  ok(Math.abs(S.snapshot(g, 0).bodies.at(-1).ice - c.ice) < 1, 'guests see how much is left');
  g.ships = g.ships.filter((s) => s !== b); c.ice = 1; run(g, 6); ok(c.ice === 0 && !S.cometPays(g, c), 'and it runs out');
}
// Formations: ships that leave from all round a world close up at once, and stay together the whole way.
for (const [seed, cls] of [[3, ['frigate', 'frigate', 'corvette', 'escort']], [5, ['battleship', 'corvette', 'corvette', 'frigate', 'escort', 'frigate']], [11, ['corvette', 'corvette', 'corvette']]]) {
  const g = S.createGame({ seed, players: [{ faction: 'mirror' }, { faction: 'deep' }], system: 'vast', empty: true }), foe = g.homes[1]; g.noEvents = true;
  const ss = cls.map((c) => S.spawnShip(g, 0, c, g.homes[0])); run(g, 20);
  const plan = S.routes(g, ss.map((s) => s.id), foe.id).find((r) => r.key === 'hard'), t0 = g.time;
  S.setOrder(g, 0, ss.map((s) => s.id), { type: 'orbit', body: foe.id, profile: 'hard' });
  const L = ss.find((s) => s.order.type === 'orbit'), gap = () => Math.max(...ss.filter((s) => s !== L).map((s) => Math.hypot(s.x - L.x, s.y - L.y, s.z - L.z)));
  let formed = 0, widest = 0;
  while (L.at === null && g.time - t0 < plan.time * 1.4) { S.step(g, 1); const d = gap(), t = g.time - t0; if (!formed && d < 8) formed = t; if (t > 60 && t < plan.time * 0.9) widest = Math.max(widest, d); }
  ok(formed > 0 && formed < 60 && widest < 12, `${cls.length} ships form up within a minute (${formed.toFixed(0)} s) and stay together (${widest.toFixed(1)})`);
  ok(L.at !== null && g.time - t0 < plan.time * 1.15, `and arrive about when the plan said (${(g.time - t0).toFixed(0)} of ${plan.time.toFixed(0)})`);
}
// Beacons: three worlds give a point a day each.
{
  for (const system of ['yellow', 'red', 'dust', 'vast', 'white']) for (let seed = 1; seed < 8; seed++) { const g = S.createGame({ seed, players: two, system, winBy: 'beacons' }); if (new Set(g.beacons).size !== 3 || !g.beacons.every((id) => g.bodies[id].owner === S.NEUTRAL)) ok(false, `${system} ${seed} has three free beacons`); }
  const g = S.createGame({ seed: 5, players: two, empty: true, winBy: 'beacons' }), plain = S.createGame({ seed: 5, players: two, empty: true }); g.noEvents = true;
  ok(!plain.beacons && JSON.stringify(plain.bodies) === JSON.stringify(g.bodies), 'beacons change nothing else');
  g.bodies[g.beacons[0]].owner = 0; g.bodies[g.beacons[1]].owner = 0; g.bodies[g.beacons[2]].owner = 1; run(g, S.DAY * 10);
  ok(Math.abs(g.score[0] - 20) < 0.5 && Math.abs(g.score[1] - 10) < 0.5 && S.snapshot(g, 1).score[0] === g.score[0], 'two score twice as fast as one');
  g.score[1] = S.BEACON.win - 1; run(g, S.DAY * 2); ok(g.over && g.over.winner === 1 && g.over.how === 'beacons', 'the first to the full count wins');
}
// True scale.
{
  const g = S.createGame({ seed: 300, players: two, system: 'vast' }); g.noEvents = true;
  const h = g.homes[0]; ok(h.r / h.size > 15000, 'worlds are as small against their orbits as our own');
  const ids = g.ships.filter((s) => s.owner === 0).map((s) => s.id), foe = g.homes[1];
  const R = S.routes(g, ids, foe.id); ok(R.length === 3 && R.every((r) => r.reach) && R[0].time < 700, 'every course gets there in minutes');
  S.setOrder(g, 0, ids, { type: 'orbit', body: foe.id, profile: 'cruise' }); let n = 0;
  foe.structures = []; foe.bhp = 0; g.ships = g.ships.filter((s) => s.owner === 0);
  while (n++ < 400 && g.ships.some((s) => s.at === null || s.at === h.id)) S.step(g, 4);
  ok(g.ships.every((s) => s.at === foe.id), 'a fleet flown there arrives together'); ok(Math.abs(n * 4 - R.find((r) => r.key === 'cruise').time) < 120, 'about when the plan said');
  const v = S.spawnShip(g, 1, 'frigate', null); Object.assign(v, { x: h.r * 0.5, y: 0, z: -h.r * 1.5, vx: 40, vz: 10, lit: 1e9, at: null }); S.step(g, 1);
  ok(v.seen[0] === 1 && v.fix[0], 'a far contact is plotted'); v.vx = -300; S.step(g, 4);
  ok(Math.abs(S.plotted(v, 0, g.time).vx - 40) < 0.1, 'on the course it was last seen on');
}
// Things that turn up (surprises.js): each kind, on the true-scale map.
{
  const kinds = Object.keys(S.SURPRISE).filter((k) => S.SURPRISE[k].name);
  /** A game in which this kind has just turned up. */
  const with_ = (kind, seed = 14, prep = () => {}) => {
    const g = S.createGame({ seed, players: [{ faction: 'mirror' }, { faction: 'deep' }], system: 'vast' });
    prep(g); g.evT = 0; g.evLast = kinds.filter((k) => k !== kind); S.step(g, 0.25); g.evT = 1e9; S.step(g, 1);
    return [g, (g.surprises || [])[0]];
  };
  const colony = (g) => { const b = g.bodies.find((x) => x.owner < 0 && x.kind === 'planet' && !x.giant); b.owner = 0; b.structures = [{ type: 'mine', level: 2, left: 0 }, { type: 'yard', level: 1, left: 0 }]; return b; };
  /** A warship held beside another ship until `done`. */
  const beside = (g, T, done, n = 240) => { const b = S.spawnShip(g, 0, 'frigate', null); while (n-- > 0 && !done()) { Object.assign(b, { x: T.x + 1, y: T.y, z: T.z, vx: T.vx, vy: T.vy, vz: T.vz, at: null }); S.step(g, 0.25); } return b; };
  const all = kinds.map((k) => with_(k, 14, colony)[1]);
  ok(all.every((e, i) => e && e.kind === kinds[i]), `all ${kinds.length} kinds of surprise can turn up`, all.map((e) => e && e.kind).join());
  {
    const [g, e] = with_('derelict'), d = S.shipById(g, e.ship);
    ok(d.derelict && d.seen[0] === 2 && d.seen[1] === 2, 'a derelict turns up and everyone sees it');
    beside(g, d, () => d.owner === 0, 200);
    ok(d.owner === 0 && !d.derelict && S.rankOf(d) >= 2, 'boarding a derelict makes it yours, a veteran');
    S.step(g, 1); ok(!g.surprises.length, 'and it is over');
  }
  {
    const [g, e] = with_('liner'), T = S.shipById(g, e.ship), cap = S.fleetCap(g, 0);
    beside(g, T, () => T.dead); ok(S.fleetCap(g, 0) === cap + 1, 'passengers from a liner raise the ship limit');
  }
  {
    let b; const [g, e] = with_('rock', 14, (x) => { b = colony(x); }), T = S.shipById(g, e.ship);
    run(g, S.SURPRISE.rock.last + 5);
    ok(b.structures.length === 2 && b.structures[0].level === 1 && T.dead && !g.surprises.length, 'a rock lands: buildings lose a level, a yard stays');
    const [g2, e2] = with_('rock', 14, colony), T2 = S.shipById(g2, e2.ship), b2 = g2.bodies[e2.at];
    run(g2, 300); beside(g2, T2, () => T2.missed); run(g2, S.SURPRISE.rock.last);
    ok(T2.missed && b2.structures[0].level === 2 && !g2.surprises.length, 'pushed off, it goes past');
  }
  {
    const [g, e] = with_('plea'), b = g.bodies[e.at], f = S.spawnShip(g, 1, 'corvette', b), hp = b.bhp;
    run(g, 12); ok(b.owner === 1 && !b.open && b.bhp >= hp && f.hull === f.st.hull, 'a world that asks to join does, without a shot');
  }
  {
    const [g, e] = with_('vein'), b = g.bodies[e.at], was = S.incomeOf(b, g);
    ok(was > S.SURPRISE.vein.income, 'a rich find pays'); run(g, S.SURPRISE.vein.last + 5); ok(S.incomeOf(b, g) < was, 'for a while');
  }
  {
    const [g, e] = with_('raiders', 14, colony), b = g.bodies[e.at], r = e.ships.map((id) => S.shipById(g, id));
    let shut = false; for (let i = 0; i < 1000 && !shut; i += 5) { run(g, 5); shut = b.blockaded; }
    ok(shut && b.owner === 0, 'raiders stop a world\'s trade'); const c = g.credits[0];
    for (let i = 0; i < 4; i++) S.spawnShip(g, 0, 'frigate', b);
    const hurt = g.ships.filter((s) => s.owner === 0 && s.at === b.id); run(g, 150);
    ok(r.every((s) => s.dead || s.owner === 0) && g.credits[0] > c + S.SURPRISE.raiders.bounty, 'and pay a bounty when they are shot down'); ok(hurt.some((s) => s.hurtT), 'they shoot back');
  }
  {
    const [g, e] = with_('ship'); g.credits[0] = 0; ok(!S.takeOffer(g, 0, e.id), 'an offer needs the money'); g.credits[0] = 5000;
    const n = S.warshipsOf(g, 0).length; ok(S.takeOffer(g, 0, e.id) && S.warshipsOf(g, 0).length === n + 1 && !S.takeOffer(g, 0, e.id), 'a ship is bought once');
    const [h, m] = with_('minds'); h.credits[0] = 5000; ok(S.cantTake(h, 0, m), 'scientists need something to work on'); S.research(h, 0, 'drives', 'nozzles'); h.credits[0] = 5000; S.takeOffer(h, 0, m.id); S.step(h, 1); ok(S.knows(h, 0, 'nozzles'), 'and finish it');
  }
  // Flown for real: a ship sent the way a player sends one gets close enough, and stays (at world speed it once stopped just out of reach).
  for (const [kind, seed] of [['rock', 20], ['liner', 21], ['derelict', 22]]) {
    let b; const [g, e] = with_(kind, seed, (x) => { b = colony(x); }), T = S.shipById(g, e.ship), s = S.spawnShip(g, 0, 'frigate', kind === 'rock' ? b : g.homes[0]);
    run(g, 25); S.setOrder(g, 0, [s.id], { type: 'attack', ship: T.id, mode: 'match', d0: 1.2, profile: 'hard' });
    let n = 0; while (n++ < 600 && !T.missed && !T.dead && T.owner < 0) S.step(g, 1);
    ok(n < 600 && (T.missed || T.dead || T.owner === 0), `a ship sent to a ${kind} gets alongside`);
  }
  // Saved and sent as they are.
  {
    const [g, e] = with_('rock', 14, colony), snap = JSON.parse(JSON.stringify(S.snapshot(g, 1)));
    ok(snap.surprises[0].id === e.id && snap.ships.some((s) => s.ev === 'rock'), 'guests are told of them');
  }
}
// Multiplayer: a snapshot hides what the player cannot see and survives a round trip.
{
  const g = S.createGame({ seed: 6, players: two });
  run(g, 5);
  const snap = JSON.parse(JSON.stringify(S.snapshot(g, 1)));
  ok(snap.ships.every((s) => s.owner === 1), 'unseen enemy ships are not sent');
  const guest = S.createGame({ seed: 6, players: two });
  S.applySnapshot(guest, snap, 1);
  ok(guest.ships.length === snap.ships.length && guest.ships.every((s) => s.st && s.seen[1] === 2), 'a guest rebuilds its ships');
  ok(guest.bodies.every((b, i) => b.owner === g.bodies[i].owner), 'a guest sees who holds each world');
}
// Scenarios: each sets up and reports a state; the first one can be won.
for (const k of SCENARIO_KEYS) {
  const m = SCENARIOS[k].make();
  const st = SCENARIOS[k].state(m.game, 0);
  ok(st && st.text && !st.done, `scenario ${k} starts`);
  run(m.game, 30);
  ok(SCENARIOS[k].state(m.game, 0).text, `scenario ${k} runs`);
}
{
  const m = SCENARIOS.first.make(), g = m.game, sc = SCENARIOS.first;
  const moon = g.bodies[g.scn.moon];
  S.setOrder(g, 0, g.ships.filter((s) => s.owner === 0).map((s) => s.id), { type: 'orbit', body: moon.id, profile: 'hard' });
  let done = null;
  for (let t = 0; t < 2400 && !done; t++) {
    S.step(g, 1);
    const st = sc.state(g, 0);
    if (g.scn.step === 2 && moon.owner === 0 && !S.structure(moon, 'mine')) S.buildStructure(g, moon, 'mine');
    done = st.done;
  }
  ok(done === 'win', `the first scenario can be won (${done}, step ${g.scn.step})`);
}
// Half an hour between two AI admirals: both build, expand and fight, and nothing breaks.
// This round: dark is the slowest course; one ship can leave a formation; ships cost money to run; conquest moves the capital.
{
  let n = 0, slow = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = S.createGame({ seed, players: two });
    const ids = g.ships.filter((x) => x.owner === 0 && !x.st.civil).map((x) => x.id);
    for (const b of g.bodies.filter((x) => x.kind !== 'station' && x !== g.homes[0]).slice(0, 6)) {
      const r = S.routes(g, ids, b.id), c = r.find((x) => x.key === 'cruise'), d = r.find((x) => x.key === 'dark');
      if (d && d.reach) { n++; if (!c || !c.reach || d.time >= c.time) slow++; }
    }
  }
  ok(n > 20 && slow === n, `dark is never quicker than cruise (${slow}/${n})`);
  const g = S.createGame({ seed: 5, players: two });
  const mine = g.ships.filter((x) => x.owner === 0 && !x.st.civil);
  const far = g.planets.filter((p) => p !== g.homes[0]).sort((a, b) => b.r - a.r)[0], near = g.planets.filter((p) => p !== g.homes[0] && p !== far)[0];
  S.setOrder(g, 0, mine.map((x) => x.id), { type: 'orbit', body: far.id, profile: 'hard' });
  run(g, 20);
  const lead = mine.find((x) => x.order.type === 'orbit');
  S.setOrder(g, 0, [lead.id], { type: 'orbit', body: near.id, profile: 'hard' });
  const rest = mine.filter((x) => x !== lead);
  ok(lead.order.body === near.id && rest.filter((x) => x.order.type === 'orbit' && x.order.body === far.id).length === 1 && rest.every((x) => x.order.type === 'orbit' || rest.some((y) => y.id === x.order.lead)), 'ordering the leader away leaves the others on course under a new leader');
  const c0 = g.credits[0]; g.credits[1] = 0;
  const inc = S.incomeBreakdown(g, 0);
  ok(inc.upkeep > 0 && Math.abs(inc.total - (inc.gross - inc.upkeep)) < 1e-9, 'ships cost money to run');
  ok(S.TRAITS.deut.kinds.every((k) => k === 'giant'), 'a deuterium sea is only found where a refinery can be built');
  void c0;
  const q = S.createGame({ seed: 5, players: two, conquest: true });
  const other = q.bodies.find((b) => b.owner === S.NEUTRAL && b.kind !== 'station');
  S.capture(q, other, 1);
  S.capture(q, q.homes[1], 0);
  ok(q.alive[1] && q.homes[1] === other && other.home, 'conquest: a power that loses its capital moves to another world');
  S.capture(q, other, 0);
  ok(!q.alive[1], 'conquest: with no worlds left it is out');
}
{
  // The same structure more than once (off in play; kept as a switch): two yards build two ships at the same time; two mines earn twice.
  S.TUNE.dup = true;
  const g = S.createGame({ seed: 3, players: [{ faction: 'concord' }, { faction: 'boreal' }] });
  const h = g.homes[0]; g.credits[0] = 1e5;
  h.structures = h.structures.filter((x) => x.type !== 'yard');
  h.structures.push({ type: 'yard', level: 1, left: 0 }, { type: 'yard', level: 1, left: 0 }, { type: 'habitat', level: 1, left: 0 });
  ok(S.slipsOf(h) === 2, 'two yards, two ships at once');
  S.orderShip(g, h, 'corvette'); S.orderShip(g, h, 'corvette');
  const n0 = g.ships.filter((x) => x.owner === 0).length;
  for (let t = S.shipTime(g, 0, 'corvette', h) + 2; t > 0; t--) S.step(g, 1);
  ok(g.ships.filter((x) => x.owner === 0).length === n0 + 2, 'both ships come out together');
  const m = g.bodies.find((b) => b.owner === S.NEUTRAL && b.kind === 'planet' && !b.giant && !b.trait);
  if (m) {
    S.capture(g, m, 0); m.structures = []; const i0 = S.incomeOf(m, g);
    m.structures.push({ type: 'mine', level: 1, left: 0 }); const i1 = S.incomeOf(m, g);
    m.structures.push({ type: 'mine', level: 1, left: 0 }); const i2 = S.incomeOf(m, g);
    ok(Math.abs((i2 - i1) - (i1 - i0)) < 1e-9 && i1 > i0, 'a second mine earns as much as the first');
    const before = m.structures.length; S.demolish(g, m, 'mine', 1);
    ok(m.structures[1].scrap && !m.structures[0].scrap && m.structures.length === before, 'removing picks the one asked for');
  }
  S.TUNE.dup = false;
}
{
  // No mines on a capital or a garden world; a garden world takes an exchange; labs go on moons.
  const g = S.createGame({ seed: 4, players: [{ faction: 'concord' }, { faction: 'boreal' }] });
  g.credits[0] = 1e5;
  ok(S.cantBuild(g, g.homes[0], 'mine') === 'Not here', 'no mines on a capital');
  const gw = g.bodies.find((b) => b.kind === 'planet' && !b.giant && !b.home); gw.trait = 'garden'; gw.owner = 0; gw.structures = [];
  ok(S.cantBuild(g, gw, 'mine') && !S.cantBuild(g, gw, 'exchange'), 'a garden world takes an exchange, not a mine');
  const moon = g.bodies.find((b) => b.kind === 'moon' && !b.trait); moon.owner = 0; moon.structures = [];
  ok(!S.cantBuild(g, moon, 'lab'), 'labs on moons');
  // A battleship can take two places in the fleet.
  S.TUNE.bigShips = true;
  ok(S.placesOf('battleship') === 2 && S.placesOf('frigate') === 1, 'a battleship takes two places');
  S.TUNE.bigShips = false;
}
{
  // Megaprojects: unlocked by the last research step, once per game, the race loser gets half back.
  const g = S.createGame({ seed: 6, players: [{ faction: 'concord' }, { faction: 'holds' }, { faction: 'boreal' }] });
  const [h0, h1, h2] = g.homes;
  for (const o of [0, 1, 2]) { g.credits[o] = 1e6; g.tech[o].picks.spire = true; g.tech[o].picks.strike = true; g.tech[o].picks.blackout = true; g.tech[o].picks.ansible = true; g.tech[o].picks.fuelnet = true; }
  ok(S.cantMega(g, h0, 'ark') === 'Ark games only', 'no Ark outside the Ark mode');
  const cap0 = S.fleetCap(g, 0);
  ok(S.startMega(g, h0, 'spire') && S.startMega(g, h1, 'spire'), 'two powers race for the same megaproject');
  const c1 = g.credits[1];
  for (let t = 0; t < S.MEGA.spire.time + 2; t++) S.step(g, 1);
  ok(h0.mega.done && !h1.mega && g.credits[1] > c1 + S.MEGA.spire.cost / 2 - 500 && g.events.some((e) => e.type === 'megaLost' && e.owner === 1), 'the first to finish wins it; the other gets half back');
  ok(S.fleetCap(g, 0) === cap0 + 4, 'the Arcology spire adds four ships');
  ok(S.cantMega(g, h2, 'spire') === 'Already built', 'once per game');
  // Strike: flies, then wrecks an undefended capital.
  h2.mega = { key: 'strike', by: 2, left: 0, total: 1, done: true };
  const target = h1; g.ships = g.ships.filter((s) => s.owner !== 1); target.bhp = 0; target.structures = target.structures.filter((x) => x.type !== 'battery');
  ok(S.fireStrike(g, 2, target) && g.strikes.length === 1, 'a strike is fired at an enemy capital');
  ok(S.cantStrike(g, 2, h0) === 'Not ready', 'and has to reload');
  for (let t = 0; t < S.MEGA.strike.flight + 2; t++) S.step(g, 1);
  ok(!g.strikes.length && target.structures.every((x) => x.type === 'yard') && target.stun > g.time, 'an undefended capital loses its structures and its income');
  // Blackout hides every ship; an Ansible array sees every ship.
  h1.mega = { key: 'blackout', by: 1, left: 0, total: 1, done: true };
  const sh0 = g.ships.find((s) => s.owner === 0 && !s.st.civil);
  ok(S.startBlackout(g, 0) === false && S.cantBlackout(g, 1) === null, 'Blackout needs the megaproject');
  h0.mega = { key: 'ansible', by: 0, left: 0, total: 1, done: true };
  S.step(g, 1);
  ok(g.ships.filter((s) => s.owner === 2 && !s.st.civil).every((s) => s.seen[0] === 2), 'the Ansible array sees every ship');
  h0.mega = { key: 'blackout', by: 0, left: 0, total: 1, done: true }; h1.mega = null;
  S.startBlackout(g, 0); S.step(g, 1);
  ok(sh0.seen[2] === 0 && S.cantBlackout(g, 0) === 'On', 'Blackout hides your ships');
  for (let t = 0; t < S.MEGA.blackout.last + 2; t++) S.step(g, 1);
  ok(S.cantBlackout(g, 0) === 'Not ready', 'then it has to recharge');
}
{
  // The Ark mode: build the Ark at your capital and hold it until it leaves.
  const g = S.createGame({ seed: 7, players: [{ faction: 'boreal' }, { faction: 'concord' }], winBy: 'ark' });
  g.credits[0] = 1e6;
  ok(!S.cantMega(g, g.homes[0], 'ark') && S.cantMega(g, g.bodies.find((b) => b.owner === S.NEUTRAL), 'ark'), 'the Ark is built at a capital');
  g.homes[0].mega = { key: 'ark', by: 0, left: 0, total: 1, done: true, hold: 5 };
  for (let t = 0; t < 8 && !g.over; t++) S.step(g, 1);
  ok(g.over && g.over.winner === 0 && g.over.how === 'ark', 'holding the Ark wins');
}
{
  // Catching a ship: each drive gives a time and fuel, hard fastest and dark cheapest. Each fleet keeps its own formation.
  const g = S.createGame({ seed: 3, players: [{ faction: 'concord' }, { faction: 'boreal' }] });
  for (let i = 0; i < 30; i++) S.step(g, 1);
  const mine = g.ships.filter((s) => s.owner === 0 && !s.st.civil), foe = g.ships.find((s) => s.owner === 1 && !s.st.civil);
  foe.seen[0] = 2;
  const ic = S.intercepts(g, mine.map((s) => s.id), foe.id);
  ok(ic.length === 3 && ic.every((r) => r.reach), 'every drive can catch a ship parked at a far world');
  ok(ic[0].time < ic[1].time && ic[1].time < ic[2].time && ic[0].dv > ic[2].dv, 'a hard burn is quickest, running dark the cheapest');
  S.setStance(g, 0, [mine[0].id], { shape: 'column' });
  ok(mine[0].shape === 'column' && !mine[1].shape, 'a formation belongs to the ships it was set on');
  // A fuel depot rearms torpedoes.
  const moon = g.bodies.find((b) => b.kind === 'moon' && !b.trait); S.capture(g, moon, 0); moon.structures = [{ type: 'depot', level: 1, left: 0 }];
  const f = mine.find((s) => s.st.mag); f.at = moon.id; f.order = null; f.torps = 0; f.ready = 0;
  for (let i = 0; i < 12; i++) S.step(g, 1);
  ok(f.torps > 0, 'a fuel depot rearms torpedoes');
}
{
  // Torpedoes go round a world between them and the target instead of into it.
  const g = S.createGame({ seed: 3, players: [{ faction: 'concord' }, { faction: 'boreal' }] });
  S.step(g, 1);
  const pl = g.bodies.find((b) => b.kind === 'planet' && !b.giant && b.owner === S.NEUTRAL), p = g.bp[pl.id], v = g.bv[pl.id];
  const a = g.ships.find((s) => s.owner === 0 && s.st.tubes), b = g.ships.find((s) => s.owner === 1 && !s.st.civil), r = pl.size * 2.2;
  Object.assign(a, { x: p.x + r, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, at: null, order: null, torpsFree: false, fireFree: false });
  Object.assign(b, { x: p.x - r, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, at: null, order: null, torpsFree: false, fireFree: false });
  b.seen[0] = 2; b.st = { ...b.st, pdc: 0 };
  const h0 = b.hull;
  S.salvo(g, 0, [a.id], { ship: b.id });
  for (let i = 0; i < 300 && g.torps.length; i++) S.step(g, 0.2);
  ok(b.hull < h0, 'torpedoes steer round a world in the way');
}
{
  // A structure being upgraded keeps working at its present level.
  const g = S.createGame({ seed: 3, players: [{ faction: 'concord' }, { faction: 'boreal' }] });
  const h = g.homes[0]; g.credits[0] = 1e5;
  h.structures.push({ type: 'habitat', level: 1, left: 0 });
  const cap = S.fleetCap(g, 0), hab = h.structures.find((x) => x.type === 'habitat');
  S.upgrade(g, h, hab);
  ok(hab.left > 0 && S.fleetCap(g, 0) === cap, 'a habitat being upgraded still counts');
  ok(S.cantUpgrade(g, h, hab) === 'Still building', 'and cannot be upgraded twice at once');
  // A ship with its drive out that meets a world skims past it instead of rattling on the surface.
  S.step(g, 1);
  const pl = g.bodies.find((b) => b.kind === 'planet' && !b.giant && b.owner === S.NEUTRAL), p = g.bp[pl.id], v = g.bv[pl.id];
  const a = g.ships.find((s) => s.owner === 0 && !s.st.civil);
  Object.assign(a, { x: p.x + pl.size * 3, y: p.y, z: p.z + pl.size * 0.3, vx: v.x - 0.8, vy: v.y, vz: v.z, at: null, order: null });
  a.out.drive = 1e9;
  let inward = 0;
  for (let i = 0; i < 200; i++) {
    S.step(g, 0.2);
    const q = g.bp[pl.id], w = g.bv[pl.id], dx = a.x - q.x, dy = a.y - q.y, dz = a.z - q.z, d = Math.hypot(dx, dy, dz);
    if (d < pl.size * 1.06 && ((a.vx - w.x) * dx + (a.vy - w.y) * dy + (a.vz - w.z) * dz) / d < -0.05) inward++;
  }
  ok(inward <= 1, 'a drifting ship that touches a world loses its inward speed');
}
{
  // Attacking a defended world while an enemy ship sits at its moon (in torpedo reach, out of rail reach):
  // the rails go to the battery instead of waiting on the ship.
  const g = S.createGame({ seed: 3, players: [{ faction: 'concord' }, { faction: 'boreal' }] });
  S.step(g, 1);
  const pl = g.bodies.find((b) => b.kind === 'planet' && !b.giant && g.bodies.some((m) => m.parent === b.id && m.kind === 'moon'));
  const moon = g.bodies.find((m) => m.parent === pl.id && m.kind === 'moon');
  S.capture(g, pl, 1); S.capture(g, moon, 1);
  pl.structures = [{ type: 'battery', level: 1, left: 0 }]; pl.bhp = S.batteryMax(pl);
  const a = g.ships.find((s) => s.owner === 0 && !s.st.civil), b = g.ships.find((s) => s.owner === 1 && !s.st.civil);
  const pp = g.bp[pl.id], pv = g.bv[pl.id], mp = g.bp[moon.id], mv = g.bv[moon.id];
  const r = pl.size * 2.2;
  Object.assign(a, { x: pp.x + r, y: pp.y, z: pp.z, vx: pv.x, vy: pv.y, vz: pv.z, at: null, order: { type: 'orbit', body: pl.id, profile: 'cruise' }, torpsFree: false, fireFree: true });
  Object.assign(b, { x: mp.x, y: mp.y + moon.size * 2, z: mp.z, vx: mv.x, vy: mv.y, vz: mv.z, at: null, order: null, fireFree: false, torpsFree: false });
  b.beacon = true; // (kept in sight, as it would be with the world's own sensors)
  b.seen[0] = 2; a.seen[1] = 2;
  const dAB = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const h0 = pl.bhp;
  for (let i = 0; i < 40; i++) { a.order = { type: 'orbit', body: pl.id, profile: 'cruise' }; a.x = g.bp[pl.id].x + r; a.y = g.bp[pl.id].y; a.z = g.bp[pl.id].z; a.vx = g.bv[pl.id].x; a.vy = g.bv[pl.id].y; a.vz = g.bv[pl.id].z; b.seen[0] = 2; S.step(g, 0.2); }
  ok(dAB > a.st.railRange && pl.bhp < h0, `the rails hit the battery while an enemy ship waits out of reach (${dAB.toFixed(1)} away)`);
}
{
  // A salvo only leaves ships within torpedo range of the target.
  const g = S.createGame({ seed: 10, players: [{ faction: 'concord' }, { faction: 'boreal' }] });
  g.noEvents = true; S.step(g, 1);
  const a = g.ships.find((s) => s.owner === 0 && s.st.tubes), b = g.ships.find((s) => s.owner === 1 && !s.st.civil);
  const z = g.belt.r + 20;
  Object.assign(a, { x: 0, y: 30, z, vx: 0, vy: 0, vz: 0, at: null, order: null, torpsFree: false, fireFree: false });
  Object.assign(b, { x: S.RULES.torpRange * 3, y: 30, z, vx: 0, vy: 0, vz: 0, at: null, order: null, torpsFree: false, fireFree: false });
  b.seen[0] = 2;
  ok(!S.salvo(g, 0, [a.id], { ship: b.id }) && !g.torps.length, 'no salvo at a ship out of torpedo range');
  b.x = S.RULES.torpRange * 0.8;
  ok(S.salvo(g, 0, [a.id], { ship: b.id }) && g.torps.length > 0, 'a salvo at a ship in range');
}
// (Whether AI-only games reach a winner is measured by check:matches; the AI is still poor at taking a defended capital.)
{
  const players = [{ faction: 'concord', ai: 'normal' }, { faction: 'holds', ai: 'normal' }];
  const g = S.createGame({ seed: 2, players });
  const ais = players.map((p, i) => createAI(g, i, p.ai, 2));
  while (!g.over && g.time < 1800) { S.step(g, 1); for (const a of ais) stepAI(g, a, 1); }
  ok(g.stats.every((st) => st.built >= 1 && st.captured >= 1), 'both AI admirals build ships and take worlds');
  ok(g.stats[0].lost + g.stats[1].lost >= 1, 'and they fight');
  ok(g.ships.every((x) => Number.isFinite(x.x) && Number.isFinite(x.vx)), 'no ship ends up nowhere');
}
{
  // Saving: a match put away as text and brought back is the same match, and plays on exactly as the original would.
  const players = [{ faction: 'concord', ai: 'normal' }, { faction: 'boreal', ai: 'hard' }];
  const g = S.createGame({ seed: 5, players });
  const ais = players.map((p, i) => createAI(g, i, p.ai, 5));
  for (let i = 0; i < 900; i++) { S.step(g, 1); for (const a of ais) stepAI(g, a, 1); }
  const text = pack(g, ais, players), back = unpack(text);
  ok(back && back.ais.length === 2 && back.ais[1].known.size === ais[1].known.size && back.game.eco[1] === g.eco[1], 'a saved match comes back with its AIs');
  ok(pack(back.game, back.ais, players).replace(/"at":\d+/, '') === text.replace(/"at":\d+/, ''), 'and saves again as the same text');
  S.prepare(g); // (loading restarts the dice from the clock)
  for (let i = 0; i < 120; i++) { S.step(g, 1); S.step(back.game, 1); }
  const where = (x) => JSON.stringify(x.ships.map((s) => [s.id, s.x, s.z, s.hull, s.dv]));
  ok(where(g) === where(back.game) && g.credits.join() === back.game.credits.join(), 'and plays on the same as the original');
  for (let i = 0; i < 200; i++) { S.step(back.game, 1); for (const a of back.ais) stepAI(back.game, a, 1); }
  ok(unpack('{"v":0}') === null && unpack('nonsense') === null, 'an unreadable save is refused');
  ok(text.length < 1.5e6, `a save fits in the browser (${(text.length / 1024).toFixed(0)} KB)`);
}
{
  // Specialities: one of two at each promotion, kept for good, and felt in the ship's numbers.
  const g = S.createGame({ seed: 12, players: two });
  const s = S.spawnShip(g, 0, 'frigate', g.homes[0]);
  ok(S.perkChoice(s) === null && !S.choosePerk(g, 0, s.id, 'helm'), 'a new crew has nothing to choose');
  s.xp = 20;
  ok(!S.choosePerk(g, 1, s.id, 'helm') && !S.choosePerk(g, 0, s.id, 'engineer'), 'only the owner chooses, and in order');
  const dv0 = s.st.dv;
  ok(S.choosePerk(g, 0, s.id, 'helm') && s.st.dodge < 1 && !S.choosePerk(g, 0, s.id, 'marksman'), 'one of the first two');
  ok(S.choosePerk(g, 0, s.id, 'navigator') && s.st.dv > dv0 * 1.2 && S.perkChoice(s) === null, 'then one of the next two, and no more until the next rank');
  // Refits: at a yard, one at a time, the new one in place of the old.
  g.credits[0] = 5000;
  const hull0 = s.st.hull, cost = S.refitCost(g, s);
  ok(S.refit(g, 0, s.id, 'plating') && g.credits[0] === 5000 - cost && !S.refit(g, 0, s.id, 'coils'), 'a refit is paid for and takes the ship');
  run(g, S.REFIT_TIME + 2);
  ok(s.mod === 'plating' && s.st.hull === Math.round(hull0 * 1.3) && s.st.dodge < 1, 'the plating is on and the crew kept its speciality');
  const c0 = g.credits[0];
  S.refit(g, 0, s.id, 'coils');
  s.ready = 0; S.setOrder(g, 0, [s.id], { type: 'orbit', body: g.bodies.find((b) => b.parent === g.homes[0].id).id, profile: 'cruise' }); run(g, 1);
  ok(!s.refit && s.mod === 'plating' && g.credits[0] > c0 - 10, 'leaving calls a refit off and pays it back');
  const tender = S.spawnShip(g, 0, 'tender', g.homes[0]);
  ok(S.cantRefit(g, tender, 'coils') === 'Not for this ship', 'a tender takes no guns');
  // A guest sees the same ship.
  const g2 = S.createGame({ seed: 12, players: two, mp: true });
  S.applySnapshot(g2, JSON.parse(JSON.stringify(S.snapshot(g, 0))), 0);
  const s2 = S.shipById(g2, s.id);
  ok(s2 && s2.mod === 'plating' && s2.st.hull === s.st.hull && s2.st.dodge === s.st.dodge, 'a guest has the same numbers for a refitted ship');
}
{
  // Aiming: going for the reactor stops a ship sooner and leaves more of it than going for the hull.
  const duel = (aim) => {
    let alive = 0, out = 0;
    for (let seed = 0; seed < 40; seed++) {
      const g = S.createGame({ seed: 30 + seed, players: two, empty: true }); g.noEvents = true;
      const z = g.belt.r + 20;
      const a = free(g, 0, 'battleship', 0, z), b = free(g, 1, 'battleship', 4, z);
      a.st.hull = a.hull = 9999; b.fireFree = false; a.torpsFree = false;
      S.setStance(g, 0, [a.id], { aim });
      for (let i = 0; i < 90 && !b.dead; i++) S.step(g, 1);
      if (!b.dead) alive++;
      if (b.out.reactor > 0) out++;
    }
    return { alive, out };
  };
  const hull = duel('hull'), core = duel('reactor');
  ok(core.out > hull.out * 1.5 && core.alive >= hull.alive, `aiming at the reactor stops ships (${core.out} against ${hull.out} of 40) and spares them (${core.alive} against ${hull.alive})`);
}
// The film: it records the match, stays small, survives saving, changes nothing, and guests get it only at the end.
{
  const players = [{ faction: 'boreal', ai: 'normal' }, { faction: 'holds', ai: 'normal' }];
  const play = (noFilm) => {
    const g = S.createGame({ seed: 101, players });
    if (noFilm) g.noFilm = true;
    const ais = players.map((p, i) => createAI(g, i, p.ai, 101));
    while (!g.over && g.time < 1200) { S.step(g, 1); for (const a of ais) stepAI(g, a, 1); }
    return g;
  };
  const g = play(false), plain = play(true), f = g.film;
  const state = ({ film, noFilm, ...rest }) => JSON.stringify(rest);
  ok(!plain.film && state(g) === state(plain) && g.rand() === plain.rand(), 'a match goes the same with and without the film');
  ok(f.frames.length > 57 && f.frames.length < 64 && f.frames[0][0] === 0, `a frame every 20 seconds (${f.frames.length})`);
  ok(f.moments.filter((m) => m.k === 'take').length === g.stats.reduce((n, s) => n + s.captured, 0), 'every world taken is in the film');
  ok(f.moments.some((m) => m.k === 'lost'), 'ships lost are in the film');
  ok(ownersAt(f, g.time).every((o, i) => o === g.bodies[i].owner), 'the film ends with the worlds as they are');
  ok(JSON.stringify(ownersAt(f, 0)) === JSON.stringify(f.own0), 'and starts as they were');
  ok(f.frames.every(([, fly, orbit]) => fly.length % 3 === 0 && orbit.length % 2 === 0 && [...fly, ...orbit].every(Number.isInteger)), 'ship places are whole numbers');
  const size = JSON.stringify(f).length, rate = (size / g.time) * 5400;
  ok(rate < 250e3, `90 minutes of film would be under 250 KB (${Math.round(rate / 1000)} KB)`);
  ok(JSON.stringify(JSON.parse(JSON.stringify(f))) === JSON.stringify(f), 'the film survives saving');
  // A loaded game goes on recording where it stopped.
  const { rand, ...saved } = g, back = JSON.parse(JSON.stringify(saved));
  S.prepare(back);
  const b = back.bodies.find((x) => x.owner === 1 && !x.home), n = back.film.own.length;
  S.capture(back, b, 0); run(back, 25);
  ok(back.film.own.length >= n + 3 && ownersAt(back.film, back.time)[b.id] === back.bodies[b.id].owner && back.film.frames.length > f.frames.length, 'a loaded game goes on with its film');
  ok(!('film' in S.snapshot(g, 1)) && filmFor(g) === null, 'no film for a guest while the match runs');
  S.capture(g, g.homes[0], 1); S.step(g, 1);
  ok(g.over && !('film' in S.snapshot(g, 1)) && filmFor(g) === f, 'the film goes out on its own once the match is over');
}
{
  // A very long match: older frames are thinned, the film still covers all of it.
  const g = S.createGame({ seed: 5, players: two });
  g.noEvents = true;
  run(g, 9000);
  const f = g.film;
  ok(f.frames.length <= 360 && f.every === 40 && f.frames[0][0] === 0 && f.frames[f.frames.length - 1][0] > 8950, `a long film is thinned (${f.frames.length} frames)`);
}
// The kinds of system: a yellow star is the game as it was; each of the others is playable and has its one rule.
{
  const plain = S.createGame({ seed: 7, players: two }), y = S.createGame({ seed: 7, players: two, system: 'yellow' });
  ok(plain.system === 'yellow' && !plain.flare && !plain.lanes, 'a yellow star unless asked');
  run(plain, 60); run(y, 60);
  ok(JSON.stringify(plain.bodies) === JSON.stringify(y.bodies) && plain.rand() === y.rand(), 'asking for a yellow star changes nothing');
  ok(new Set(Array.from({ length: 40 }, (_, i) => S.pickSystem('random', i + 1))).size === S.LISTED.length - 1 && !S.LISTED.includes('white'), 'random gives every kind on the menu');
  ok(S.pickSystem('random', 12) === S.createGame({ seed: 12, players: two, system: 'random' }).system, 'random follows the seed');
  for (const system of S.SYSTEM_KEYS.slice(1)) {
    const a = S.createGame({ seed: 7, players: two, system });
    ok(JSON.stringify(a.bodies) === JSON.stringify(S.createGame({ seed: 7, players: two, system }).bodies), `${system}: same seed, same system`);
    for (let seed = 1; seed <= 24; seed++) {
      const g = S.createGame({ seed, players: seed % 2 ? two : [...two, { faction: 'holds' }], empty: true, system });
      ok(Math.max(...g.planets.map((p) => p.r)) < 2400 * S.unitOf(g), `${system} ${seed}: not too wide`);
      ok(g.homes.every((h) => h && g.bodies.some((m) => m.parent === (h.kind === 'station' ? h.parent : h.id) && m.kind === 'moon')), `${system} ${seed}: every capital has a moon nearby`);
      ok(g.planets.some((p) => p.giant), `${system} ${seed}: has a gas giant`);
      if (seed > 6) continue;
      const w = S.createGame({ seed, players: two, system }), ids = w.ships.filter((s) => s.owner === 0).map((s) => s.id);
      for (const b of w.planets) if (b !== w.homes[0]) ok(S.routes(w, ids, b.id, null).find((r) => r.key === 'hard').reach, `${system} ${seed}: hard burn reaches ${b.name}`);
    }
    // Saved and loaded: the same kind, and it plays on the same.
    const g = S.createGame({ seed: 5, players: two, system });
    run(g, 100);
    const back = unpack(pack(g, [], [])).game;
    ok(back.system === system && JSON.stringify(back.flare) === JSON.stringify(g.flare) && JSON.stringify(back.lanes) === JSON.stringify(g.lanes), `${system}: a save keeps it`);
    run(back, 5);
    ok(back.time > g.time, `${system}: and it plays on`);
  }
  // A save from before there were kinds of system.
  const d = JSON.parse(pack(S.createGame({ seed: 5, players: two }), [], []));
  delete d.g.system; delete d.g.flare; delete d.g.lanes;
  const old = unpack(JSON.stringify(d)).game;
  run(old, 5);
  ok(S.starOf(old) === S.SYSTEMS.yellow, 'an old save has a yellow star');
}
// Research that only one kind of system has.
{
  const keys = (g) => S.TECH_KEYS.flatMap((l) => S.tiersOf(g, l).flat().map((o) => o.key));
  const mk = (system) => { const g = S.createGame({ seed: 3, players: two, empty: true, system }); g.credits[0] = 1e5; return g; };
  const y = mk('yellow'), r = mk('red'), d = mk('dust');
  ok(S.TECH_KEYS.every((l) => S.tiersOf(y, l) === S.TECH[l].tiers), 'a yellow star has the usual research');
  ok(keys(r).length === keys(y).length + 2 && keys(d).length === keys(y).length + 2, 'red and young systems have two more choices');
  ok(!S.research(y, 0, 'weapons', 'hardened') && !S.research(d, 0, 'weapons', 'hardened') && S.research(r, 0, 'weapons', 'hardened'), 'hardened seekers are for the red dwarf');
  ok(!S.research(r, 0, 'weapons', 'guided'), 'and stand in place of guided slugs');
  const T = { id: -5, owner: 1, at: null, x: 0, y: 0, z: 0 };
  r.time = r.flare.t0 + 1;
  ok(S.unguided(r, T, 0) && S.unguided(r, T, 1), 'no torpedo finds a ship in a flare');
  r.tech[0].picks.hardened = true;
  ok(!S.unguided(r, T, 0) && S.unguided(r, T, 1), 'but hardened ones do');
  ok(S.sightOf(r, T) < 1, 'a flare cuts sight'); r.tech[1].picks.filters = true; ok(S.sightOf(r, T) === 1, 'filters give it back');
  const l = d.lanes[0], q = { id: -6, owner: 1, at: null, x: (l.r0 + l.r1) / 2, y: 0, z: 0 }, was = S.showsOf(d, q);
  ok(S.sightOf(d, q) < 1 && S.worldVeil(d, { owner: 1 }, q) < 1, 'dust cuts sight');
  d.tech[1].picks.radar = true; ok(S.sightOf(d, q) === 1 && S.worldVeil(d, { owner: 1 }, q) === 1, 'dust radar gives it back');
  d.tech[1].picks.baffles = true; ok(S.showsOf(d, q) < was, 'baffles hide a ship better');
}
// Red dwarf: flares are forecast, cut sight and torpedo guidance in open space, and leave ships in orbit alone.
{
  const g = S.createGame({ seed: 3, players: two, empty: true, system: 'red' });
  g.noEvents = true;
  const first = { ...g.flare }, F = S.SYSTEMS.red.flare;
  ok(first.t0 >= F.gap[0] && first.t1 - first.t0 === F.last, 'the first flare is known from the start');
  ok(JSON.stringify(S.snapshot(g, 1).flare) === JSON.stringify(g.flare), 'a guest is told the forecast');
  const guest = S.createGame({ seed: 3, players: two, empty: true, system: 'red' });
  guest.flare = null; S.applySnapshot(guest, JSON.parse(JSON.stringify(S.snapshot(g, 1))), 1);
  ok(guest.flare && guest.flare.t0 === first.t0, 'and takes it from the host');
  // A look-out in open space, and a hostile a little inside its normal range.
  const eye = free(g, 0, 'frigate', 900, 900), foe = free(g, 1, 'frigate', 900 + eye.st.cold * 0.7, 900);
  const hold = () => { Object.assign(eye, { x: 900, y: 0, z: 900, vx: 0, vz: 0, torpsFree: false, fireFree: false }); Object.assign(foe, { x: 900 + eye.st.cold * 0.7, y: 0, z: 900, vx: 0, vz: 0, torpsFree: false, fireFree: false }); };
  hold(); run(g, 1);
  ok(foe.seen[0] > 0, 'before the flare it is seen');
  g.time = first.t0 - F.warn + 0.5; hold(); run(g, 1);
  ok(g.events.some((e) => e.type === 'flare' && e.what === 'soon') && foe.seen[0] > 0, 'warned, and still seen');
  foe.seen[0] = 2;
  ok(!S.unguided(g, foe), 'torpedoes guide');
  g.time = first.t0 + 1; hold(); run(g, 1);
  ok(S.flaring(g) && S.sightOf(g, eye) === F.sight && foe.seen[0] === 0, 'in the flare it is not');
  ok(S.unguided(g, foe), 'torpedoes cannot guide on a ship in open space');
  const safe = S.spawnShip(g, 1, 'frigate', g.homes[1]);
  ok(!S.exposed(g, safe) && S.sightOf(g, safe) === 1 && !S.unguided(g, safe), 'a ship in orbit is sheltered');
  g.time = first.t1 + 1; hold(); run(g, 1);
  ok(!S.flaring(g) && g.flare.t0 >= first.t1 + F.gap[0] - S.DAY && foe.seen[0] > 0, 'afterwards it sees again, and the next one is forecast');
}
// White dwarf: a close pass is offered, saves time over a cruise and fuel over a hard burn, and flies as planned; too close costs hull.
{
  let offered = 0, asked = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const g = S.createGame({ seed, players: two, system: 'white' }), mineAll = g.ships.filter((s) => s.owner === 0), ids = mineAll.map((s) => s.id);
    for (const b of g.planets) {
      if (b === g.homes[0]) continue;
      asked++;
      const rs = S.routes(g, ids, b.id), st = rs.find((r) => r.key === 'star'), cr = rs.find((r) => r.key === 'cruise');
      ok(['hard', 'cruise', 'dark'].every((profile) => S.dryRun(g, mineAll[0], { type: 'orbit', body: b.id, profile }).scorch < 1), `white ${seed} ${b.name}: no ordinary course goes through the heat`);
      if (!st) continue;
      offered++;
      ok(!cr || !cr.reach || st.time <= cr.time * 0.9, `white ${seed} ${b.name}: the pass is faster than a cruise`);
      ok(st.dv < rs.find((r) => r.key === 'hard').dv, `white ${seed} ${b.name}: and lighter on fuel than a hard burn`);
      if (offered > 4) continue;
      // Fly it, to a world with nothing to shoot at the ships.
      const h = S.createGame({ seed, players: two, system: 'white' });
      h.noEvents = true;
      for (const x of h.bodies) if (x.id !== h.homes[0].id) x.structures = [];
      h.bodies[b.id].bhp = 0; h.ships = h.ships.filter((s) => s.owner === 0); h.torps = [];
      S.setOrder(h, 0, ids, { type: 'orbit', body: b.id, profile: st.profile, via: st.via, side: st.side, pass: st.pass });
      let near = 1e9;
      for (let i = 0; i < st.time * 1.2 + 20 && h.ships.some((s) => ids.includes(s.id) && s.at !== b.id); i++) { S.step(h, 1); for (const s of h.ships) if (s.owner === 0) near = Math.min(near, Math.hypot(s.x, s.y, s.z)); }
      const there = h.ships.filter((s) => ids.includes(s.id));
      ok(there.length === ids.length && there.every((s) => s.at === b.id), `white ${seed} ${b.name}: the fleet arrives together (${there.map((s) => s.at)}; planned ${st.time.toFixed(0)})`);
      ok(near < 130, `white ${seed} ${b.name}: by way of the star (${near.toFixed(0)})`);
      ok(there.every((s) => s.hull > s.st.hull * 0.66), `white ${seed} ${b.name}: without cooking`);
    }
  }
  ok(offered >= asked * 0.2, `a pass is offered for ${offered} of ${asked} worlds`);
  const g = S.createGame({ seed: 3, players: two, empty: true, system: 'white' }), heat = S.SYSTEMS.white.heat;
  const wide = free(g, 0, 'frigate', heat * 3, 0, 0, 14), close = free(g, 0, 'frigate', heat * 0.7, 0, 0, 26);
  run(g, 1);
  ok(wide.hull === wide.st.hull && close.hull < close.st.hull, 'too close costs hull, further out does not');
}
// Young system: ships in dust are found late and see less.
{
  const g = S.createGame({ seed: 3, players: two, empty: true, system: 'dust' });
  g.noEvents = true;
  ok(g.lanes.length > 0 && g.bodies.some((b) => b.kind === 'asteroid' && S.inDust(g, g.bp[b.id])), 'there are lanes, with rocks to wait at');
  ok(g.homes.every((h) => !S.inDust(g, g.bp[h.id])), 'no capital starts in the dust');
  const l = g.lanes[g.lanes.length - 1], mid = (l.r0 + l.r1) / 2;
  const hider = free(g, 0, 'frigate', mid, 0), gap = hider.st.cold * 0.8, passer = free(g, 1, 'frigate', mid, gap);
  for (const s of [hider, passer]) s.torpsFree = s.fireFree = false;
  run(g, 1);
  ok(S.sightOf(g, hider) === 0.6 && hider.seen[1] === 0 && passer.seen[0] === 0, 'at a range where they would see each other, neither does');
  const h = S.createGame({ seed: 3, players: two, empty: true });
  const a = free(h, 0, 'frigate', mid, 0), b = free(h, 1, 'frigate', mid, gap);
  for (const s of [a, b]) s.torpsFree = s.fireFree = false;
  run(h, 1);
  ok(a.seen[1] > 0 && b.seen[0] > 0, 'under a yellow star both do');
}
// Campaign: five wars, ships and prizes carried on, one second try.
{
  const flat = (g) => JSON.stringify(g, (k, v) => (k === 'st' ? undefined : v));
  const vs = [{ faction: 'mirror' }, { faction: 'deep', ai: 'easy' }], plain = S.createGame({ seed: 9, players: vs, system: 'vast' }), none = S.createGame({ seed: 9, players: vs, system: 'vast', carry: null });
  ok(flat(plain) === flat(none) && plain.rand() === none.rand() && !('extra' in plain), 'a match with nothing carried is the plain match');
  for (let seed = 1; seed <= 60; seed++) {
    const c = C.newCampaign({ seed, faction: ['mirror', 'deep', 'vigil', 'concord', 'boreal', 'holds'][seed % 6], ladder: C.LADDER_KEYS[seed % 3] }), all = c.wars.flat();
    ok(c.wars.length === 5 && all.every((o) => S.LISTED.includes(o.system) && !o.rivals.includes(c.faction)) && all.filter((o) => o.system === 'vast').length === 10, `campaign ${seed}: systems and rivals are fair, all at true scale`);
    ok(new Set(all.map((o) => o.name)).size === 10 && c.wars.every((p, i) => p.every((o) => (i < 4) === !!o.prize)), `campaign ${seed}: ten names, a prize in every war but the last`);
    ok(new Set(all.filter((o) => o.prize?.kind === 'tech').map((o) => o.prize.line)).size === 2, `campaign ${seed}: no research prize twice`);
  }
  ok(JSON.stringify(C.newCampaign({ seed: 4, faction: 'deep' })) === JSON.stringify(C.newCampaign({ seed: 4, faction: 'deep' })), 'the same seed is the same campaign');
  let c = C.newCampaign({ seed: 5, faction: 'mirror' });
  const keep = () => { const b = C.unpackCamp(C.packCamp(c)); ok(b && C.packCamp(b) === C.packCamp(c), 'a campaign saves and loads as it was'); c = b; };
  const go = () => { const w = C.warSetup(c), g = S.createGame(w); g.campaign = { id: c.id, war: c.war }; C.startWar(c); return g; };
  const pickKind = (k) => { const i = C.choices(c).findIndex((o) => o.prize?.kind === k); C.pickSystemAt(c, i < 0 ? 0 : i); C.toFleet(c); };
  ok(!C.toFleet(c) && !C.startWar(c) && !C.retryWar(c), 'nothing starts before a system is picked');
  pickKind('tech');
  let g = go();
  ok(g.ships.filter((s) => s.owner === 0).length === 3 && g.credits[0] === 300, 'the first war starts as any match');
  // One ship earns a name for itself, one is lost, and there are things that cannot come along.
  const [a, b] = g.ships.filter((s) => s.owner === 0);
  Object.assign(a, { xp: 20, perks: ['marksman', 'navigator'], mod: 'plating', kills: 3, hull: 5 });
  g.ships = g.ships.filter((s) => s !== b);
  S.spawnShip(g, 0, 'decoy', g.homes[0]); S.spawnShip(g, 0, 'freighter', g.homes[0]); S.spawnShip(g, 0, 'corvette', g.homes[0]); S.spawnShip(g, 0, 'tender', g.homes[0]);
  ok(!C.finishWar(c, S.createGame(C.warSetup(c)), true), 'another match does not count for the campaign');
  const saved = unpack(pack(g, [], [])).game;
  ok(C.isWarOf(c, saved), 'a saved war still belongs to its campaign');
  ok(C.finishWar(c, saved, true) && !C.finishWar(c, saved, true), 'a war counts once');
  ok(c.war === 1 && c.stage === 'pick' && c.prizes.length === 1 && c.roster.length === 4 && !c.roster.some((s) => ['decoy', 'freighter'].includes(s.cls)) && !c.roster.some((s) => s.name === b.name), 'the ships that lived go on, the lost one does not');
  keep();
  pickKind('ship');
  ok(c.take.length === 2 && c.roster[c.take[0]].name === a.name, 'the best ships are picked to begin with');
  const out = c.roster.findIndex((s, i) => !c.take.includes(i));
  ok(!C.toggleShip(c, out), 'no more than the places there are');
  C.toggleShip(c, c.take[1]); ok(C.toggleShip(c, out) && c.take.length === 2 && C.toMap(c), 'ships can be swapped, and the map gone back to');
  pickKind('ship');
  const before = C.newShips(c).length;
  g = go();
  const was = S.createGame({ ...C.warSetup(c), carry: null }), mine = g.ships.filter((s) => s.owner === 0), A = mine.find((s) => s.name === a.name), dull = S.spawnShip(g, 0, a.cls, g.homes[0]);
  {
    const last = S.createGame({ ...C.warSetup({ ...c, war: 4 }) });
    ok(last.homes.every((b) => S.structure(b, 'battery').level === 4 && b.bhp === S.batteryMax(b)) && g.homes.every((b) => S.structure(b, 'battery').level === 2), 'every capital has stronger guns in the last war');
  }
  ok(g.ships.filter((s) => s.owner > 0).length === C.foeCount(c, C.current(c)) && C.foesOf(c, C.current(c)).length > 0, 'the rivals have more ships in later wars, as many as the map says');
  ok(mine.length === 3 && before === 1 && new Set(g.ships.map((s) => s.name)).size === g.ships.length, 'they take the places of starting ships, and no two share a name');
  ok(A && A.cls === a.cls && A.xp === 20 && A.kills === 3 && A.mod === 'plating' && A.perks.join() === 'marksman,navigator' && A.hull === A.st.hull && A.st.hull > dull.st.hull && A.dv > dull.dv, 'with their crew and module, repaired and full of fuel');
  ok(g.tech[0][c.prizes[0].line] === 1 && Object.keys(g.tech[0].picks).length === 1 && !Object.keys(g.tech[1].picks).length, 'the research won is known from the start');
  ok(flat(g.bodies) === flat(was.bodies) && flat(g.ships.filter((s) => s.owner > 0 && was.ships.some((w) => w.id === s.id))) === flat(was.ships.filter((s) => s.owner > 0)) && g.credits[1] === was.credits[1], 'and the worlds and the ships they would have had anyway are unchanged');
  run(g, 60);
  ok(g.ships.every((s) => Number.isFinite(s.x)), 'and it plays');
  // Lost: once more with the ships from before it, then it is over.
  const crew = JSON.stringify(c.roster), seed = C.warSetup(c).seed;
  C.finishWar(c, g, false); keep();
  ok(c.stage === 'lost' && c.war === 1 && C.retryWar(c) && c.stage === 'fleet' && !C.toMap(c) && JSON.stringify(c.roster) === crew && C.warSetup(c).seed === seed, 'a lost war can be tried again as it was');
  const again = JSON.parse(JSON.stringify(c));
  g = go(); C.finishWar(c, g, false);
  ok(c.stage === 'over' && !c.won && !C.retryWar(c), 'only once');
  c = again; g = go(); C.finishWar(c, g, true);
  ok(c.war === 2 && !c.retry, 'the second try stays used');
  for (const [kind, places] of [['agent', 3], ['ship', 3], ['', 4]]) {
    pickKind(kind); ok(C.places(c) === places, 'places grow');
    const W = C.warSetup(c), P = c.prizes; g = go();
    const n = (k) => P.filter((p) => p.kind === k).length, cap = S.fleetCap(S.createGame({ ...W, carry: null }), 0);
    ok(S.fleetCap(g, 0) === cap + n('ship') && S.freeAgents(g, 0).length === n('agent') && S.agentCap(g, 0) >= n('agent') && g.credits[0] === 300 + 300 * n('credits') && g.ships.filter((s) => s.owner === 0).length === c.take.length + C.newShips(c).length, 'every prize is there at the start');
    C.finishWar(c, g, true); keep();
  }
  ok(c.stage === 'over' && c.won && c.path.length === 5, 'five wars won is the campaign');
  ok(C.unpackCamp('nonsense') === null && C.unpackCamp('{"v":0}') === null, 'an unreadable campaign is refused');
}
// Flying at true scale: what the owner saw go wrong (December 2026).
{
  const V = (a, b, seed) => { const g = S.createGame({ seed, players: [{ faction: a }, { faction: b }], system: 'vast' }); g.noEvents = g.noFilm = true; g.ships = []; return g; };
  const fleet = (g, o, list) => list.map((c) => S.spawnShip(g, o, c, g.homes[o]));
  const near = (g, list, p, v, d) => list.forEach((s, i) => Object.assign(s, { at: null, x: p.x + d + i * 3, y: p.y + i, z: p.z + d * 0.2, vx: v.x, vy: v.y, vz: v.z }));
  const off = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  // A Dark run coasts, and gets there when it said.
  {
    const g = V('vigil', 'deep', 14), L = fleet(g, 0, ['frigate', 'frigate', 'corvette']), h = g.homes[0]; run(g, 30);
    const to = g.planets.filter((b) => b.owner < 0).sort((a, b) => Math.abs(a.r - h.r) - Math.abs(b.r - h.r))[0], ids = L.map((s) => s.id);
    const plan = S.routes(g, ids, to.id).find((r) => r.key === 'dark'); S.setOrder(g, 0, ids, { type: 'orbit', body: to.id, profile: 'dark' });
    const t0 = g.time, ld = L.find((s) => s.order.type === 'orbit'); let on = 0, n = 0; const said = [];
    while (g.time - t0 < plan.time * 1.2 && L.some((s) => s.at !== to.id)) { S.step(g, S.DT); if (ld.at === null) { n++; on += ld.burn; } if (n % 500 === 0 && ld.at === null) said.push(S.flight(g, L[1]).time + g.time - t0); }
    ok(on / n < 0.65, `a Dark run has its drive on for ${Math.round((on / n) * 100)}% of the way`);
    ok(L.every((s) => s.at === to.id) && Math.abs(g.time - t0 - plan.time) < plan.time * 0.05, `Dark: planned ${Math.round(plan.time)} s, took ${Math.round(g.time - t0)}`);
    ok(said.length > 2 && said.every((t) => Math.abs(t - plan.time) < plan.time * 0.06), `the arrival shown on the way holds (${said.map(Math.round)} against ${Math.round(plan.time)})`);
  }
  // A fleet attacking a world: nobody flies into the ground, nobody is left behind, and a formation that loses its leader's drive goes on.
  for (const lame of [false, true]) {
    const g = V('vigil', 'mirror', 45), L = fleet(g, 0, ['frigate', 'frigate', 'escort', 'corvette', 'battleship']); fleet(g, 1, ['frigate', 'corvette']);
    const to = g.homes[1]; near(g, L, g.bp[to.id], g.bv[to.id], 900); S.setOrder(g, 0, L.map((s) => s.id), { type: 'orbit', body: to.id, profile: 'hard' });
    const t0 = g.time; let low = 9, shots = 0, loose = 0; run(g, 20);
    const ld = L.find((s) => s.order.type === 'orbit');
    if (lame) ld.out.drive = 1e4;
    while (g.time - t0 < 260 && !g.over) { S.step(g, S.DT); for (const s of L) if (g.ships.includes(s)) low = Math.min(low, off(s, g.bp[to.id]) / to.size); for (const e of g.fx.splice(0)) if (e.type === 'rail') { shots++; if (!e.v) loose++; } }
    ok(low > 1.03, `a ship went ${low.toFixed(2)} of the way out from a planet's middle`);
    ok(shots > 5 && !loose, `${loose} of ${shots} rail shots are not carried along with what they are fired at`);
    ok(L.filter((s) => s !== ld && g.ships.includes(s)).every((s) => off(s, g.bp[to.id]) < 80), `the fleet reaches the world it was sent to${lame ? ' without its leader' : ''}`);
  }
  // A ship that is taken joins those that took it: nobody goes on chasing it.
  {
    const g = V('vigil', 'deep', 7), L = fleet(g, 0, ['corvette', 'frigate']), [D] = [S.spawnShip(g, -1, 'escort', null)], h = g.homes[0], v = g.bv[h.id];
    Object.assign(D, { x: g.bp[h.id].x + 4000, y: 0, z: g.bp[h.id].z, vx: v.x, vy: 0, vz: v.z, derelict: true, beacon: true, dv: 1 }); for (const k in D.out) D.out[k] = 1e9;
    near(g, L, D, { x: v.x, y: 0, z: v.z }, 60); run(g, 1);
    ok(S.setOrder(g, 0, L.map((s) => s.id), { type: 'attack', ship: D.id, mode: 'board', profile: 'hard' }), 'a derelict can be boarded');
    for (let i = 0; i < 300 && D.owner !== 0; i++) S.step(g, 1);
    S.step(g, S.DT);
    ok(D.owner === 0 && L.every((s) => !s.order || s.order.type !== 'attack') && D.order?.type === 'form', 'the prize flies with the ships that took it');
    ok(D.dv > D.st.dv * 0.5, 'and has the fuel to get home');
  }
  // Parked ships go round slowly.
  { const g = V('deep', 'vigil', 3), G = g.planets.find((b) => b.giant), s = S.spawnShip(g, 0, 'corvette', G), at = (t) => { const p = S.parkedAt(g, s, t), q = S.posAt(g, G, t); return { x: p.x - q.x, y: p.y - q.y, z: p.z - q.z }; }; ok(off(at(0), at(30)) > 0.5 && off(at(0), at(120)) < 0.2, 'once round a giant takes two minutes'); }
}
console.log(failed ? `${failed} check(s) failed` : 'All checks passed');
process.exit(failed ? 1 : 0);

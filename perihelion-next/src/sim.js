// Perihelion: the whole game as plain data and functions (no DOM, no Three.js),
// so it runs headless in Node for tests and AI-only matches.
//
// One generated solar system. Worlds ride fixed orbits. Ships are real bodies:
// they have a position, a velocity and a tank, feel the pull of the sun and the
// planets, and only change course by burning. A handful of named hulls per
// side; battles happen wherever ships meet and are decided by range, closing
// speed, torpedoes against point defence and who saw whom first.
import { PLANET_NAMES, MOON_NAMES, STATION_NAMES, ROCK_NAMES, SHIP_NAMES, AGENT_NAMES } from './names.js';
import { record, filmNote } from './film.js';
import { layOut } from './layout.js';
export { MAP_OPTS, SHAPES } from './layout.js';
import { cometAt, cometPath } from './comet.js';
import { SURPRISE, stepSurprises, reached, boardTime, bounty } from './surprises.js';
export { SURPRISE, surpriseOf, surpriseAt, surpriseShip, forSale, cantTake, takeOffer, boardTime } from './surprises.js';

export const NEUTRAL = -1;
export const DT = 0.2; // the sim advances in fixed steps of this many seconds
export const GM_SUN = 100;
/** Distances between worlds, against their sizes: space is mostly empty. */
export const SPREAD = 5; // the sun's pull (G times its mass), world units^3 / s^2
export const SUN_R = 18;
/**
 * Kinds of system. Each has one rule of its own; the yellow star is the plain game (and what older saves are).
 * r: the star's size, gm: its pull, spread: how far out the worlds are against the yellow star's.
 */
export const SYSTEMS = {
  yellow: { name: 'Yellow star', text: 'No special rule.', r: SUN_R, gm: GM_SUN, spread: 1 },
  // A small dim star with its worlds close in. A flare blinds sensors and torpedoes in open space; orbit is shelter.
  red: { name: 'Red dwarf', text: 'Flares cut sensors and torpedo guidance. Orbit is shelter.', r: 10, gm: 60, spread: 0.72, flare: { gap: [360, 600], last: 96, warn: 80, sight: 0.25 } },
  // A dead star: tiny, four times the pull, nothing left close in. Ships fall past it to gain speed; too close burns.
  white: { name: 'White dwarf', text: 'Fly close to the star to go faster. Too close damages ships.', r: 3, gm: 400, spread: 1.3, heat: 14, burn: 20 },
  // A disc of dust with gaps where the planets are, few planets. (With many rocks and its fourth ship the Republic won 23 of 24 duels.)
  dust: { name: 'Young system', text: 'Ships in dust are harder to see, and see less. The Republic starts with three ships.', r: SUN_R, gm: GM_SUN, spread: 1, dust: 0.6, start: 3 },
  // The real thing: worlds as small against their orbits as our own, a star 220 across. Near a planet everything is as in
  // the other systems; the main drive runs only outside the wells (`push`), so the empty stretches take minutes, not hours.
  // well: how far a planet's well reaches (times its size); k: how fast the drive builds past it; top: its limit; fuel: tank used against the plain drive.
  vast: { name: 'True scale', text: 'Worlds are tiny and very far apart. Main drives only run far from planets.', r: 220, gm: 6.6e7, spread: 220, vast: { well: 6, k: 12, top: 300, fuel: 0.9, ident: 3 } },
};
export const SYSTEM_KEYS = Object.keys(SYSTEMS);
/** Those on the menu and in Random. The white dwarf waits until the Holds stop winning nearly every match there. */
export const LISTED = SYSTEM_KEYS.filter((k) => k !== 'white');
const RANDOM = LISTED.filter((k) => k !== 'vast'); // (true scale is the main map: random picks among the others)
export const starOf = (game) => SYSTEMS[game.system] || SYSTEMS.yellow;
/** How many times further apart the worlds are than in the plain game (only true scale is far off 1). */
export const unitOf = (game) => (starOf(game).vast ? starOf(game).spread : 1);
/** A named kind, or for 'random' the one this seed gives. */
export const pickSystem = (kind, seed) => (SYSTEMS[kind] ? kind : kind === 'random' ? RANDOM[Math.floor(rng(seed ^ 0x2545f491)() * RANDOM.length)] : 'yellow');
/** Game seconds in a day. The calendar is only how time is shown: a living world's year comes out near 365 days. */
export const DAY = 8;
/** The comet at true scale: ships beside it load ice, which sells at once and fills their tanks. rate: credits a second for each ship; reach: how far out it still pays, against the second world's distance. */
export const COMET = { ice: 3000, rate: 1.5, most: 3, fuel: 0.006, reach: 2.3 };

export const RULES = {
  startCredits: 300,
  homeIncome: 2, // credits per second straight into the treasury at a capital
  // Credits per second a held world sets aside; freighters haul it home.
  income: { planet: 0.8, giant: 1.0, moon: 0.4, station: 0.5, asteroid: 0.3 },
  load: 120, // a freighter sails once this much is waiting
  stockCap: 400,
  structures: {
    // What can be built depends on the kind of world: that is much of what makes each one worth having.
    yard: { name: 'Yard', cost: 350, time: 60, where: ['planet', 'station'], maxLevel: 2 },
    mine: { name: 'Mine', cost: 200, time: 40, where: ['planet', 'moon', 'asteroid'], rocky: true, notHome: true, maxLevel: 2, income: 1 },
    refinery: { name: 'Refinery', cost: 300, time: 50, where: ['planet'], giant: true, maxLevel: 2, income: 1.5 },
    battery: { name: 'Battery', cost: 250, time: 45, where: ['planet', 'moon', 'station', 'asteroid'], maxLevel: 3 },
    habitat: { name: 'Habitat', cost: 300, time: 60, where: ['planet', 'station'], rocky: true, maxLevel: 2 },
    lab: { name: 'Lab', cost: 300, time: 60, where: ['planet', 'moon', 'station'], rocky: true, maxLevel: 2 },
    exchange: { name: 'Exchange', cost: 400, time: 70, where: ['station'], home: true, garden: true, maxLevel: 2, income: 1.5 },
    array: { name: 'Sensor array', cost: 250, time: 45, where: ['planet', 'moon', 'station', 'asteroid'], maxLevel: 2 },
    agency: { name: 'Agency', cost: 300, time: 50, where: ['planet', 'moon', 'station'], rocky: true, maxLevel: 3 },
    depot: { name: 'Fuel depot', cost: 250, time: 45, where: ['moon', 'station', 'asteroid'], maxLevel: 1 },
  },
  batteryHp: 140, // per level
  batteryRegen: 1.5,
  yield: { asteroid: 18, moon: 20, station: 22, planet: 30, giant: 36, home: 50 }, // seconds of unchallenged orbit
  refuel: 0.5, // delta-v per second in orbit of a world you hold (x3 at a refinery or capital)
  repair: 1.5, // hull per second at a yard (a third of that elsewhere, or beside a tender)
  rearm: 4, // seconds per torpedo at a yard or capital
  selfRepair: 50, // seconds for damage control to bring a system back
  pdcRange: 3,
  railRange: 7,
  railCool: 4,
  torpRange: 20, // ships loose torpedoes inside this, on their own or as an ordered salvo
  torp: { accel: 0.4, dv: 8, dmg: 28, life: 60, reload: 14, hit: 0.55 },
  cold: 14, // range at which a cold (coasting) ship is spotted
  ident: 60, // range at which a burning ship is identified, not just seen
  worldSensor: 1.4, // a held world sees this much further than a ship
  board: { freighter: 6, warship: 20, range: 2.4, speed: 0.5 },
  scrapTime: 30, // seconds to take a structure down (stopped if the world is taken)
  turnaround: 20, // seconds a ship that has just made orbit needs before it can leave again
  upkeep: { corvette: 0.05, frigate: 0.1, escort: 0.1, tender: 0.08, battleship: 0.35 }, // credits a second to keep a ship in service
  capBase: 4, capMax: 12, // ships you may field: the base, plus one per habitat level
  arrayReach: 180, // a sensor array sees every burning drive this far off, per level (and a coasting ship at `arrayCold` of it)
  arrayCold: 0.15, arraySwing: 24, // seconds to turn it on a world
};

// Ship classes. accel in units/s^2, dv is the tank as a total speed change.
export const CLASSES = {
  corvette: { name: 'Corvette', cost: 260, time: 50, hull: 60, armour: 0, accel: 0.065, dv: 26, size: 0.6, sig: 0.55, sensor: 1.4, rails: [5], pdc: 1, tubes: 2, mag: 4, power: 1 },
  frigate: { name: 'Frigate', cost: 450, time: 75, hull: 110, armour: 2, accel: 0.05, dv: 20, size: 0.9, sig: 1, sensor: 1, rails: [9], pdc: 2, tubes: 4, mag: 12, power: 2.2 },
  escort: { name: 'Escort', cost: 420, time: 75, hull: 100, armour: 2, accel: 0.045, dv: 20, size: 0.9, sig: 1, sensor: 1.1, rails: [5], pdc: 6, tubes: 0, mag: 0, power: 1.8 },
  battleship: { name: 'Battleship', cost: 1100, time: 150, hull: 300, armour: 8, accel: 0.035, dv: 18, size: 1.6, sig: 1.5, sensor: 1, rails: [16, 16], pdc: 4, tubes: 4, mag: 8, power: 6, needs: 'spinal' },
  tender: { name: 'Tender', cost: 320, time: 60, hull: 90, armour: 0, accel: 0.04, dv: 70, size: 1.2, sig: 1.2, sensor: 0.8, rails: [], pdc: 1, tubes: 0, mag: 0, power: 0, stores: 24 },
  // A drone with a big drive and nothing behind it: on sensors it is a warship until someone comes close.
  decoy: { name: 'Decoy', cost: 90, time: 20, hull: 12, armour: 0, accel: 0.05, dv: 30, size: 0.4, sig: 1.4, sensor: 0.3, rails: [], pdc: 0, tubes: 0, mag: 0, power: 0 },
  freighter: { name: 'Freighter', cost: 0, time: 0, hull: 55, armour: 0, accel: 0.03, dv: 1e6, size: 1.3, sig: 1.3, sensor: 0.5, rails: [], pdc: 0, tubes: 0, mag: 0, power: 0, civil: true },
};
export const BUILDABLE = ['corvette', 'frigate', 'escort', 'battleship', 'tender', 'decoy'];

// Each promotion gives the crew one of two specialities, for as long as the ship is yours.
export const PERKS = [
  [{ key: 'marksman', name: 'Marksman', text: 'Rails hit 20% more often.' }, { key: 'helm', name: 'Helm', text: '20% harder to hit.' }],
  [{ key: 'engineer', name: 'Engineer', text: 'Repairs in flight. Systems come back twice as fast.' }, { key: 'navigator', name: 'Navigator', text: '25% more fuel.' }],
  [{ key: 'loader', name: 'Loader', text: 'Rails fire 25% faster.' }, { key: 'marines', name: 'Marines', text: 'Boards twice as fast, and wins more often.' }],
];
// Refits: one module a ship, fitted at one of your yards. A new one replaces the old.
export const REFITS = {
  plating: { name: 'Plating', text: '30% more hull, 10% less thrust.' },
  coils: { name: 'Heavy rails', text: 'Rails do 30% more damage.', rails: true },
  rack: { name: 'Torpedoes', text: 'Two more tubes, six more torpedoes.', war: true },
  mounts: { name: 'Flak guns', text: 'Three more point defence guns.' },
  tanks: { name: 'Fuel tanks', text: '40% more fuel.' },
  baffles: { name: 'Baffles', text: '40% harder to see.' },
};
export const REFIT_KEYS = Object.keys(REFITS);
export const REFIT_COST = 0.6; // of what the ship cost
export const REFIT_TIME = 64;
/** What the rails go for: the hull, or one system (fewer hits and less damage, but far more likely to knock it out). */
export const AIMS = ['hull', 'drive', 'weapons', 'reactor'];
export const AIM = { hit: 0.85, dmg: 0.7, sys: 2.2 };

/** Switches for trying out rule variations (tools/tune.mjs sets them; the shipped values are these defaults). */
export const TUNE = {
  dup: false, // the same kind of structure may be built more than once on a world; each working yard builds its own ship
  bigShips: false, // a battleship takes two places in the fleet
  holdsMoons: 2, // moons round the Holds' home giant (0: as generated, two to four)
};
const DUP_OK = ['mine', 'refinery', 'yard', 'lab', 'habitat', 'exchange'];
// The three powers. Multipliers on the class table above.
export const FACTIONS = {
  concord: { name: 'Meridian Concord', short: 'Concord', text: 'Tough ships. The capital earns more.', hull: 1.4, armour: 4, cost: 1, accel: 0.95, income: 1.8, start: ['frigate', 'escort', 'corvette'] },
  boreal: { name: 'Boreal Republic', short: 'Republic', text: 'Fast ships, strong rails. Starts with four ships.', accel: 1.2, rail: 1.3, hull: 1, dv: 1.1, start: ['frigate', 'frigate', 'corvette', 'corvette'] },
  holds: { name: 'Lantern Holds', short: 'Holds', text: 'Cheap ships, hard to see. Starts on a station with moons nearby. The capital earns less.', cost: 0.95, time: 0.9, sig: 0.6, hull: 0.75, cap: 1, income: 0.9, start: ['frigate', 'frigate', 'corvette'] },
};
// The new powers (December 2026), each built on how it lives. `art`: whose ships, stations and strike it is drawn with.
// The original three above stay whole: `POWERS` says which set a match offers, and any mix of them plays.
//   push: lasers at the capital drive its ships, `most` times harder there, fading to nothing at `reach`.
//   tap: earns this much for each unit of fuel another power takes on, and may hold it back (`setEmbargo`).
//   skim: its ships refuel at any gas giant without a battery against them. hush: Dark runs show no plume, and are this much faster.
Object.assign(FACTIONS, {
  mirror: { name: 'Mirror League', short: 'League', art: 'concord', text: 'Lives close to the star. Lasers at the capital push its ships: very fast near home, slower far away.', accel: 0.9, hull: 1.1, armour: 1, cost: 1, income: 1.5, vastIncome: 1.9, home: 'inner', push: { most: 1.8, reach: 420 }, start: ['frigate', 'escort', 'corvette'] },
  deep: { name: 'Deepwell Union', short: 'Union', art: 'holds', text: 'Lives at a gas giant. Earns when others refuel, and can slow their refuelling.', accel: 1, dv: 1.25, hull: 1, armour: 1, cost: 0.95, cap: 1, income: 1, vastIncome: 1.1, home: 'giant', tap: 6, skim: true, start: ['frigate', 'frigate', 'corvette'] },
  vigil: { name: 'Far Vigil', short: 'Vigil', art: 'boreal', text: 'Lives far out in the cold. Slow ships that are very hard to see. Starts with one agent.', accel: 0.95, dv: 1.3, hull: 1.25, armour: 2, rail: 1.2, sig: 0.5, income: 2.2, vastIncome: 1.38, home: 'far', hush: 1.5, agents: 1, start: ['frigate', 'frigate', 'corvette'] },
});
export const POWERS = { new: ['mirror', 'deep', 'vigil'], old: ['concord', 'boreal', 'holds'] };
export const artOf = (key) => (FACTIONS[key] && FACTIONS[key].art) || key;
export const facOf = (game, owner) => (owner >= 0 && FACTIONS[game.factions[owner]]) || {};
export const FACTION_KEYS = Object.keys(FACTIONS);

// Research: five lines of four steps. The second and fourth step of every line is a choice
// between two doctrines; taking one closes the other for the rest of the game.
export const TECH = {
  drives: { name: 'Drives', tiers: [
    [{ key: 'nozzles', name: 'High-thrust nozzles', text: "+20% thrust." }],
    [{ key: 'tanks', name: 'Drop tanks', text: "+35% fuel." }, { key: 'flash', name: 'Flash burn', text: "Hard burn has 40% more thrust." }],
    [{ key: 'cruise', name: 'Efficient cruise', text: "Cruise is 33% faster." }],
    [{ key: 'coldjets', name: 'Cold thrusters', text: "Dark runs show no drive plume." }, { key: 'torch', name: 'Torch drive', text: "+25% thrust." }],
    [{ key: 'fuelnet', name: 'Fuel network', text: "Lets you build the Fuel network.", mega: true }],
  ] },
  weapons: { name: 'Weapons', tiers: [
    [{ key: 'guided', name: 'Guided slugs', text: "Rails hit 25% more often." }],
    [{ key: 'spinal', name: 'Spinal mounts', text: "Lets you build battleships." }],
    [{ key: 'wolfpack', name: 'Wolfpack tubes', text: "Corvettes and frigates carry 50% more torpedoes and reload faster." }, { key: 'plate', name: 'Layered plate', text: "+25% hull." }],
    [{ key: 'swarm', name: 'Swarm warheads', text: "Point defence stops half as many of your torpedoes." }, { key: 'flak', name: 'Flak curtain', text: "Your point defence is twice as strong." }],
    [{ key: 'strike', name: 'Strike', text: "Lets you build the strike megaproject.", mega: true }],
  ] },
  sensors: { name: 'Sensors', tiers: [
    [{ key: 'passive', name: 'Passive arrays', text: "See coasting ships 40% further away." }],
    [{ key: 'coldrun', name: 'Cold running', text: "Your ships are 40% harder to see." }, { key: 'network', name: 'Deep-space network', text: "Your worlds see twice as far." }],
    [{ key: 'firecon', name: 'Fire-control link', text: "Rails reach 25% further." }],
    [{ key: 'jammers', name: 'Jammers', text: "30% of torpedoes fired at your ships miss." }, { key: 'longwatch', name: 'Long watch', text: "Identify ships 60% further away." }],
    [{ key: 'ansible', name: 'Ansible array', text: "Lets you build the Ansible array.", mega: true }],
  ] },
  industry: { name: 'Industry', tiers: [
    [{ key: 'fabs', name: 'Orbital fabricators', text: "Build 20% faster." }],
    [{ key: 'deepmine', name: 'Deep mining', text: "Mines earn 50% more." }, { key: 'bulk', name: 'Bulk freight', text: "Freighters are faster and twice as tough." }],
    [{ key: 'modular', name: 'Modular yards', text: "Ships cost 15% less." }],
    [{ key: 'arcology', name: 'Arcologies', text: "Habitats give twice as many ships." }, { key: 'wareco', name: 'War economy', text: "Your capital earns twice as much." }],
    [{ key: 'spire', name: 'Arcology spire', text: "Lets you build the Arcology spire.", mega: true }],
  ] },
  intel: { name: 'Intelligence', tiers: [
    [{ key: 'signals', name: 'Signals intercept', text: "One more agent. Lets you use decoys and false signals. Shows where enemy ships are going." }],
    [{ key: 'sabot', name: 'Saboteurs', text: "Agents can sabotage batteries, yards and research." }, { key: 'rings', name: 'Spy rings', text: "Agents can take a third of a world's income, or copy research." }],
    [{ key: 'counter', name: 'Counter-intelligence', text: "Agents leave more traces on your worlds. Searches find them more often." }],
    [{ key: 'fifth', name: 'Fifth column', text: "Worlds with your agent yield twice as fast." }, { key: 'cipher', name: 'Broken cipher', text: "Identify any enemy ship while its drive burns." }],
    [{ key: 'blackout', name: 'Blackout', text: "Lets you build Blackout.", mega: true }],
  ] },
};
export const TECH_KEYS = Object.keys(TECH);
export const TECH_COST = [250, 450, 750, 1200, 2000];
export const TECH_TIME = [50, 80, 120, 170, 260];
// Steps that are a choice only in one kind of system: line, step (from 0) and the other option there.
export const SYSTEM_TECH = {
  red: [
    ['weapons', 0, { key: 'hardened', name: 'Hardened seekers', text: "Your torpedoes work in a flare." }],
    ['sensors', 2, { key: 'filters', name: 'Flare filters', text: "Your ships see normally in a flare." }],
  ],
  dust: [
    ['drives', 2, { key: 'baffles', name: 'Exhaust baffles', text: "Your ships are even harder to see in dust." }],
    ['sensors', 2, { key: 'radar', name: 'Dust radar', text: "Your ships and worlds see normally in dust." }],
  ],
};
/** A line's steps in this match, with what its kind of system adds. */
export const tiersOf = (game, line) => { const add = (SYSTEM_TECH[game.system] || []).filter((x) => x[0] === line); return add.length ? TECH[line].tiers.map((t, i) => [...t, ...add.filter((x) => x[1] === i).map((x) => x[2])]) : TECH[line].tiers; };
const BAFFLED = 0.35; // how far off a ship in dust is seen with Exhaust baffles, against normal
export const techOption = (key) => { for (const l of TECH_KEYS) for (const t of TECH[l].tiers) for (const o of t) if (o.key === key) return o; for (const k in SYSTEM_TECH) for (const x of SYSTEM_TECH[k]) if (x[2].key === key) return x[2]; return null; };
export const knows = (game, owner, key) => owner >= 0 && !!game.tech[owner].picks[key];

// Megaprojects: the last step of each research line lets you build one. Each kind can be finished once
// per game; powers can race for the same one, and the losers get half back. Labs speed them up.
// The effect belongs to whoever holds the world. The Ark only exists in the Ark mode and wins it.
export const MEGA = {
  fuelnet: { name: 'Fuel network', cost: 8000, time: 200, text: 'Ships refuel and rearm at any of your worlds.' },
  strike: { name: 'Strike', cost: 10000, time: 240, text: 'Wrecks the structures of an enemy capital and stops its income.', cooldown: 480, flight: 160, hp: 1600, stun: 240, reach: 30 },
  ansible: { name: 'Ansible array', cost: 8000, time: 200, text: 'See every ship in the system and where it is going.' },
  spire: { name: 'Arcology spire', cost: 8000, time: 200, text: 'Four more ships, above the usual limit.', crew: 4 },
  blackout: { name: 'Blackout', cost: 8000, time: 200, text: 'Hide all your ships for a while.', last: 120, cooldown: 720 },
  ark: { name: 'Ark', cost: 15000, time: 480, text: 'Hold it until it leaves to win.', hold: 480 },
};
export const MEGA_KEYS = Object.keys(MEGA);
/** The strike looks and is named differently for each power; it does the same thing. */
export const STRIKE_NAME = { concord: 'Comet tug', boreal: 'Long rail', holds: 'Moon hammer' };
export const megaName = (game, owner, key) => (key === 'strike' && owner >= 0 ? STRIKE_NAME[artOf(game.factions[owner])] || MEGA.strike.name : MEGA[key].name);

// What makes a world worth having. Most independent worlds have one of these.
export const TRAITS = {
  seam: { name: 'Rich seam', text: "Mines earn double.", kinds: ['asteroid', 'moon'], boost: 'mine' },
  relay: { name: 'Old relay', text: "Sees four times as far.", kinds: ['asteroid', 'moon', 'station'] },
  deut: { name: 'Deuterium sea', text: "Fast refuelling. A refinery earns 50% more.", kinds: ['giant'], boost: 'refinery' },
  fortress: { name: 'Fortress rock', text: "A battery here is twice as strong.", kinds: ['asteroid', 'moon'], boost: 'battery' },
  archive: { name: 'Ancient archive', text: "Research is 30% faster. A lab here counts double.", kinds: ['planet', 'moon'], boost: 'lab' },
  hulk: { name: 'Drydock hulk', text: "Has a yard that builds 50% faster. Its ships start with a rank.", kinds: ['station', 'moon'], boost: 'yard' },
  forge: { name: 'Tidal forge', text: "Everything builds twice as fast. No labs.", kinds: ['moon'], no: ['lab'] },
  garden: { name: 'Garden world', text: "Earns 4.8 more a day. A habitat here gives 2 ships a level. Exchanges, no mines.", kinds: ['planet'], boost: 'habitat', no: ['mine'] },
  listening: { name: 'Listening post', text: "Identifies ships far away while their drives burn. A sensor array here sees twice as far.", kinds: ['asteroid', 'moon', 'station'], boost: 'array' },
};
export const AGENT = {
  cost: 200, train: 60, home: 40, // to train one, the seconds it takes, and the seconds one needs to get home
  ranks: [2, 6], // experience for each rank: a better agent gets ready faster and leaves fewer traces
  plans: 0.15, // share of your own research project that a small job copies (two and three times that for the larger)
  opCost: 150, skim: 0.33,
  ready: [80, 200, 400], // seconds on the ground before it is ready for a small, a medium and a large job
  quiet: [50, 110, 200], stall: [40, 100], // what each does to a battery (seconds silent) and a yard (seconds lost; the largest loses the ship)
  traces: { watch: 0.0005, steal: 0.0016, incite: 0.002, low: -0.003 }, // a second
  search: 100, searchTime: 40,
};
export const MAX_DECOYS = 3;

// How a ship flies a leg: share of full thrust, cruising speed (relative to the
// destination), and how far off course it lets itself drift before correcting.
export const PROFILES = {
  hard: { name: 'Hard burn', a: 1, cap: Infinity, lat: 0.03 },
  cruise: { name: 'Cruise', a: 0.7, cap: 2, lat: 0.1 },
  dark: { name: 'Dark', a: 0.5, cap: 1.2, lat: 0.35 },
};

// ---- Small helpers ------------------------------------------------------------

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const kepler = (r, gm) => 2 * Math.PI * Math.sqrt((r * r * r) / gm);
// Moons and stations circle no faster than a ship can comfortably match (close-in ones would whip round).
const moonPeriod = (r, gm) => Math.max(kepler(r, gm), 2 * Math.PI * Math.sqrt(r / 0.012));
const DENSITY = { rock: 0.06, gas: 0.07 };
const HILL = 0.5;

export function note(game, e) {
  e.t = game.time;
  game.events.push(e);
  if (game.events.length > 240) game.events.splice(0, 60);
  filmNote(game, e);
}
/** Things to draw and hear (shots, hits, explosions). The view drains this list. */
function fx(game, e) {
  if (game.fx.length < 400) game.fx.push(e);
}
export function tally(game, owner, key, n = 1) {
  if (owner >= 0) game.stats[owner][key] = (game.stats[owner][key] || 0) + n;
}

/** The day's shared system: same seed for everyone. */
export function dailySeed(date = new Date()) {
  const key = date.toISOString().slice(0, 10);
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return { seed: h >>> 0, key };
}

// ---- Orbits -------------------------------------------------------------------

export function orbitOffset(b, th) {
  const u = th - (b.node || 0);
  let a, c;
  if (b.e) {
    // An ellipse (b.r is its long half-width): faster near the sun, slower far out. Kepler's equation by Newton.
    let E = u;
    for (let k = 0; k < 4; k++) E -= (E - b.e * Math.sin(E) - u) / (1 - b.e * Math.cos(E));
    a = (Math.cos(E) - b.e) * b.r; c = Math.sqrt(1 - b.e * b.e) * Math.sin(E) * b.r;
  } else { a = Math.cos(u) * b.r; c = Math.sin(u) * b.r; }
  const cn = Math.cos(b.node || 0), sn = Math.sin(b.node || 0), ci = Math.cos(b.incl), si = Math.sin(b.incl);
  return { x: a * cn - c * sn * ci, y: c * si, z: a * sn + c * cn * ci };
}
/** A body's position at time t (moons ride along with their planet). */
export function posAt(game, b, t) {
  if (b.kind === 'comet') { const c = cometAt(game, t); return { x: c.x, y: c.y, z: c.z }; }
  const p = orbitOffset(b, b.phase + (2 * Math.PI * t) / b.period);
  if (b.parent !== null) {
    const q = posAt(game, game.bodies[b.parent], t);
    p.x += q.x; p.y += q.y; p.z += q.z;
  }
  return p;
}
export function velAt(game, b, t) {
  const e = 0.5;
  const a = posAt(game, b, t - e), c = posAt(game, b, t + e);
  return { x: (c.x - a.x) / (2 * e), y: (c.y - a.y) / (2 * e), z: (c.z - a.z) / (2 * e) };
}
export const starPos = () => ({ x: 0, y: 0, z: 0 });
/** Where ships hold station around a body. */
export const parkRadius = (b) => b.size * 1.8 + 0.5;
// (At true scale never faster than once round in two minutes: a fleet whipping round in half a minute made a planet look small.)
const parkRate = (b, game) => { const w = b.gm ? Math.sqrt(b.gm / parkRadius(b)) / parkRadius(b) : 0.1; return starOf(game).vast ? Math.min(w, (2 * Math.PI) / 120) : w; };

// ---- A new system ---------------------------------------------------------------

/**
 * players: [{ faction, name, ai }] (ai: a level name, or falsy for a human).
 * Every game rolls a fresh system from the seed.
 */
export function createGame({ seed = Date.now(), players = [{ faction: 'concord' }, { faction: 'boreal', ai: 'normal' }], mp = false, empty = false, conquest = false, winBy = null, system = 'yellow', carry = null, map = null } = {}) {
  system = pickSystem(system, seed);
  const star = SYSTEMS[system], young = !!star.dust, U = star.vast ? star.spread : 1, periodAt = (r) => kepler(r, star.gm);
  winBy = winBy || (conquest ? 'conquest' : 'capital'); conquest = winBy === 'conquest';
  const rand = rng(seed);
  const n = players.length;
  const pick = (list, used) => {
    const free = list.filter((x) => !used.has(x));
    const v = free[Math.floor(rand() * free.length)] ?? `${list[0]} ${used.size}`;
    used.add(v);
    return v;
  };
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const names = new Set();
  const bodies = [];
  const add = (b) => {
    b.id = bodies.length;
    b.owner = NEUTRAL;
    b.structures = []; // { type, level, left } (left > 0 while building)
    b.queue = []; // ships on order at the yard: { cls, left, total }
    b.stock = 0; // credits waiting for a freighter
    b.bhp = 0; // battery strength
    b.yt = 0; b.yo = NEUTRAL; // yielding: seconds so far, and to whom
    b.node = (b.id * 2.39996) % (Math.PI * 2);
    bodies.push(b);
    return b;
  };

  // Laid out like our own system: a few rocky worlds close in, a belt, then giants far apart.
  // Each orbit is roughly half as far out again as the last, and none is a perfect circle.
  // Where a power starts suits it: the Concord on a living world, the Republic on a dry one,
  // the Holds on a station over a gas giant.
  const facs = players.map((p) => p.faction || 'concord');
  // (The League lives on the second world out, the Vigil on a small cold one beyond the giants.)
  const placeOf = (f) => FACTIONS[f].home || (f === 'holds' ? 'giant' : 'rocky');
  const stationHomes = facs.map((f, i) => (placeOf(f) === 'giant' ? i : -1)).filter((i) => i >= 0);
  const farHomes = facs.map((f, i) => (placeOf(f) === 'far' ? i : -1)).filter((i) => i >= 0);
  const rockyHomes = facs.map((f, i) => (['rocky', 'inner'].includes(placeOf(f)) ? i : -1)).filter((i) => i >= 0);
  const newPowers = facs.some((f) => FACTIONS[f].home);
  const plan = star.vast ? layOut(rand, { inner: rockyHomes.filter((i) => placeOf(facs[i]) === 'inner'), rocky: rockyHomes.filter((i) => placeOf(facs[i]) !== 'inner'), giant: stationHomes, far: farHomes }, U, 31 * SPREAD, map || {}) : null;
  const specs = plan ? plan.specs : [];
  let beltR = 0, beltW = 0;
  if (plan) { for (const sp of specs) sp.stationR = sp.size * 3 + 3; if (plan.belts.length) ({ r: beltR, w: beltW } = plan.belts[0]); } else {
  const nInner = Math.max(2, Math.min(4, rockyHomes.length + 1 + (young ? 0 : Math.floor(rand() * 2))));
  const nGiant = Math.max(stationHomes.length, 1 + (young ? 0 : Math.floor(rand() * 2)));
  const court = rand() < 0.3; // one great giant with a crowd of moons
  const moonsOf = (size, k) => Array.from({ length: k }, (_, m) => ({ r: (size * 4 + 9 + m * 10 + rand() * 2) * (star.vast ? (size > 3 ? 2.2 : 4) : 1), size: 0.5 + rand() * 0.5 }));
  const innerSlots = shuffle(Array.from({ length: nInner - 1 }, (_, i) => i + 1)); // the innermost world is nobody's home
  if (newPowers) rockyHomes.sort((a, b) => (placeOf(facs[b]) === 'inner') - (placeOf(facs[a]) === 'inner'));
  if (rockyHomes.length && placeOf(facs[rockyHomes[0]]) === 'inner') innerSlots.sort((a, b) => (b === 1) - (a === 1));
  for (let i = 0; i < nInner; i++) {
    const k = innerSlots.indexOf(i);
    const owner = k >= 0 && k < rockyHomes.length ? rockyHomes[k] : NEUTRAL;
    const size = i === 0 ? 1.2 + rand() * 0.6 : 1.7 + rand() * 0.9;
    specs.push({ owner, giant: false, size, moons: moonsOf(size, owner !== NEUTRAL ? 1 : i === 0 ? 0 : Math.floor(rand() * 2)), station: false, e: i === 0 ? 0.12 + rand() * 0.08 : 0.02 + rand() * 0.07, incl: (rand() - 0.5) * (i === 0 ? 0.1 : 0.04) });
  }
  for (let i = 0; i < nGiant; i++) {
    const owner = i < stationHomes.length ? stationHomes[i] : NEUTRAL;
    const big = court && i === 0;
    const size = big ? 5.2 : 3.4 + rand() * 1.2;
    specs.push({ owner, giant: true, size, moons: moonsOf(size, owner !== NEUTRAL && TUNE.holdsMoons ? TUNE.holdsMoons + (rand() * 0 | 0) : big ? 4 : 2 + Math.floor(rand() * 2)), station: owner !== NEUTRAL, stationHome: owner !== NEUTRAL, e: 0.02 + rand() * 0.04, incl: (rand() - 0.5) * 0.04 });
  }
  for (const owner of farHomes) { const size = 1.6 + rand() * 0.5; specs.push({ owner, giant: false, size, moons: moonsOf(size, 3), station: false, e: 0.03, incl: (rand() - 0.5) * 0.05, far: true }); }
  if (!farHomes.length && !young && rand() < 0.4) { const size = 1.2 + rand() * 0.5; specs.push({ owner: NEUTRAL, giant: false, size, moons: moonsOf(size, Math.floor(rand() * 2)), station: false, e: 0.14 + rand() * 0.1, incl: (rand() - 0.5) * 0.14, dwarf: true }); }
  const hosts = shuffle(specs.filter((s) => s.owner === NEUTRAL && !s.dwarf)).slice(0, 1 + Math.floor(rand() * 2));
  for (const s of hosts) s.station = true;
  for (const sp of specs) {
    sp.stationR = sp.size * 3 + 3;
    sp.reach = Math.max(sp.size * 1.6, sp.station ? sp.stationR + 1 : 0, ...sp.moons.map((m) => m.r + m.size));
  }
  let prev = null;
  beltW = (8 + rand() * 12) * (young ? 7 : 3) * U;
  specs.forEach((sp, i) => {
    if (!prev) sp.r = (28 + rand() * 6) * SPREAD * star.spread;
    else if (i === nInner) { beltR = prev.r * (1.25 + rand() * 0.15); sp.r = (beltR + beltW) * (1.25 + rand() * 0.15); }
    else sp.r = Math.max(prev.r * ((sp.giant ? 1.45 : sp.far ? 1.2 : sp.dwarf ? 1.35 : 1.38) + rand() * 0.25), prev.r + prev.reach + sp.reach + 20);
    prev = sp;
  });
  if (specs[specs.length - 1].dwarf && specs[specs.length - 1].r > 1900 * U) specs.pop(); // (too far out to matter)
  }
  for (const sp of specs) {
    sp.gm = DENSITY[sp.giant ? 'gas' : 'rock'] * sp.size ** 3 * (star.vast ? 3 : 1);
    const out = Math.max(0, ...sp.moons.map((m) => m.r), sp.station ? sp.stationR : 0);
    if (out && !star.vast) sp.gm = Math.max(sp.gm, 3 * GM_SUN * (out / (HILL * sp.r)) ** 3);
  }
  const homes = []; // capital body per owner, and the planet whose place round the sun sets where it starts
  for (const sp of specs) {
    const planet = add({
      kind: 'planet', name: pick(PLANET_NAMES, names), parent: null, r: sp.r, e: sp.e, period: periodAt(sp.r), phase: rand() * Math.PI * 2,
      incl: sp.incl, size: sp.size, baseSize: sp.size, giant: sp.giant, gm: sp.gm, hue: rand(),
    });
    if (sp.owner !== NEUTRAL && !sp.stationHome) { homes[sp.owner] = { body: planet, planet }; planet.biome = facs[sp.owner] === 'boreal' ? 'desert' : sp.far ? 'ice' : rand() < 0.5 ? 'temperate' : 'ocean'; }
    for (const m of sp.moons) {
      add({
        kind: 'moon', name: pick(MOON_NAMES, names), parent: planet.id, r: m.r, period: moonPeriod(m.r, sp.gm), phase: rand() * Math.PI * 2,
        incl: (rand() - 0.5) * 0.25, size: m.size, baseSize: m.size, gm: DENSITY.rock * m.size ** 3, hue: rand(),
      });
    }
    if (sp.station) {
      const st = add({ kind: 'station', name: pick(STATION_NAMES, names), parent: planet.id, r: sp.stationR, period: moonPeriod(sp.stationR, sp.gm), phase: rand() * Math.PI * 2, incl: 0.2, size: sp.stationHome ? 1.8 : 0.45, baseSize: 0.45, hue: 0 });
      if (sp.stationHome) homes[sp.owner] = { body: st, planet };
    }
  }
  // Dust lies in lanes between the planets, which keep their own orbits clear of it.
  const lanes = [];
  if (young) {
    for (let i = 2; i < specs.length; i++) {
      const a = specs[i - 1], b = specs[i];
      lanes.push({ r0: a.r * (1 + a.e) + a.reach + 12, r1: b.r * (1 - b.e) - b.reach - 12 });
    }
    if (lanes.length === 1) lanes.unshift({ r0: specs[0].r * (1 + specs[0].e) + specs[0].reach + 12, r1: specs[1].r * (1 - specs[1].e) - specs[1].reach - 12 });
  }
  const troop = []; // rocks that share a giant's path
  for (const k of plan ? plan.rocks : []) {
    const G = k.with != null ? bodies.filter((b) => b.kind === 'planet')[k.with] : null, R = G ? G.r : k.r;
    const b = add({ kind: 'asteroid', name: pick(ROCK_NAMES, names), parent: null, r: R, e: G ? G.e : k.e, period: periodAt(R), phase: k.turn || 0, incl: G ? G.incl : k.incl, size: k.size, baseSize: k.size, gm: 0.04 * k.size ** 3, hue: rand() });
    if (G) { b.node = G.node; troop.push([b, G, k.lead]); }
  }
  const rocks = plan ? 0 : young ? 4 + Math.floor(rand() * 3) : 3 + Math.floor(rand() * 4);
  for (let k = 0; k < rocks; k++) {
    const L = young && k % 3 === 2 ? lanes[Math.floor(k / 3) % lanes.length] : null; // (a young system has rocks in every lane)
    const r = L ? L.r0 + (L.r1 - L.r0) * (0.2 + rand() * 0.6) : beltR + rand() * beltW;
    const size = 0.5 + rand() * 0.4;
    add({ kind: 'asteroid', name: pick(ROCK_NAMES, names), parent: null, r, e: rand() * 0.05, period: periodAt(r), phase: (k / rocks) * Math.PI * 2 + rand() * 0.8, incl: (rand() - 0.5) * 0.06, size, baseSize: size, gm: 0.04 * size ** 3, hue: rand() });
  }

  const game = {
    seed, system, mp, conquest, winBy, megaDone: {}, strikes: [], time: 0, acc: 0, players: n, bodies, ships: [], torps: [], events: [], fx: [], nextId: 1,
    stars: [{ r: 0, period: 1, phase: 0, size: star.r / 6, gm: star.gm }], belt: { r: beltR, w: beltW }, ...(plan ? { belts: plan.belts, layout: plan.shape, map } : {}),
    ...(young ? { lanes } : {}), ...(star.flare ? { flare: nextFlare(seed, star.flare, 0, 0) } : {}),
    factions: facs,
    names: players.map((p, i) => p.name || FACTIONS[p.faction || 'concord'].short || `Player ${i + 1}`),
    credits: players.map(() => RULES.startCredits),
    tech: players.map(() => ({ drives: 0, weapons: 0, sensors: 0, industry: 0, intel: 0, picks: {}, project: null })),
    agents: [], spies: players.map(() => []),
    blackout: players.map(() => ({ until: 0, ready: 0 })), strikeReady: players.map(() => 0),
    alive: players.map(() => true), eco: players.map(() => 1),
    stats: players.map(() => ({ built: 0, lost: 0, killed: 0, captured: 0, worldsLost: 0, hauled: 0, raided: 0, earned: 0 })),
    over: null, usedNames: [],
  };
  players.forEach((p, i) => { for (let k = 0; k < (FACTIONS[p.faction || 'concord'].agents || 0); k++) game.spies[i].push(newAgent(game)); });
  // Capitals start spread round the sun.
  const base = rand() * Math.PI * 2;
  homes.forEach((hm, owner) => {
    const h = hm.body;
    hm.planet.phase = base + (owner * Math.PI * 2) / n;
    h.owner = owner; h.home = true;
    h.structures.push({ type: 'yard', level: 1, left: 0 }, { type: 'battery', level: 2, left: 0 });
    h.bhp = batteryMax(h);
    if (!empty) for (const cls of FACTIONS[game.factions[owner]].start.slice(0, star.start)) spawnShip(game, owner, cls, h);
  });
  for (const [b, G, lead] of troop) b.phase = G.phase + lead;
  // Independents: the richer worlds keep a militia battery.
  for (const b of bodies) {
    if (b.owner !== NEUTRAL) continue;
    const armed = b.kind === 'planet' ? (b.giant ? true : rand() < 0.5) : b.kind === 'station' ? rand() < 0.5 : false;
    if (armed) { b.structures.push({ type: 'battery', level: 1, left: 0 }); b.bhp = batteryMax(b); }
  }
  // Climate follows distance from the sun: hot close in, mild where the living capital is, cold beyond.
  {
    const live = homes.find((h) => h && h.body.kind === 'planet' && !['desert', 'ice'].includes(h.body.biome)), dry = homes.find((h) => h && h.body.kind === 'planet' && h.body.biome === 'desert');
    const hab = live ? live.planet.r * (placeOf(facs[live.body.owner]) === 'inner' ? 1.25 : 1) : dry ? dry.planet.r / 1.3 : 250 * U;
    for (const b of bodies) if (b.kind === 'planet') b.zone = b.r < hab * 0.7 ? 'hot' : b.r > hab * 1.6 ? 'cold' : 'mild';
  }
  // Most independent worlds have something that makes them worth the trip.
  // (At true scale how many, and which, varies: some kinds are missing, and in a large system some turn up twice.)
  let kinds = shuffle(Object.keys(TRAITS));
  if (plan) { const n = Math.round(bodies.length * (0.26 + rand() * 0.14)); kinds = [...kinds, ...kinds].slice(0, Math.max(5, n)); }
  for (const key of kinds) {
    const T = TRAITS[key];
    const spots = bodies.filter((b) => b.owner === NEUTRAL && !b.trait && T.kinds.includes(b.giant ? 'giant' : b.kind) && !(b.kind === 'planet' && !b.giant && T.kinds.includes('giant') && !T.kinds.includes('planet'))
      && (key !== 'forge' && key !== 'deut' || b.giant || (b.parent !== null && bodies[b.parent].giant)));
    if (!spots.length) continue;
    const b = spots[Math.floor(rand() * spots.length)];
    b.trait = key;
    if (key === 'garden') b.biome = b.zone === 'hot' ? 'jungle' : b.zone === 'cold' ? 'ice' : 'temperate';
    if (key === 'fortress' && !structure(b, 'battery')) b.structures.push({ type: 'battery', level: 1, left: 0 });
    if (key === 'fortress') b.bhp = batteryMax(b);
    if (key === 'hulk') b.structures.push({ type: 'yard', level: 1, left: 0 });
  }
  if (winBy === 'beacons') { game.beacons = pickBeacons(game); game.score = players.map(() => 0); }
  if (plan) { const c = cometPath(game); add({ kind: 'comet', name: c.name, parent: null, r: c.au, period: 1e9, phase: 0, incl: 0, size: 0.6, baseSize: 0.6, gm: 0.01, hue: 0.5, ice: COMET.ice }); }
  prepare(game);
  if (carry) bring(game, carry);
  return game;
}
/**
 * What a campaign brings to a match (see campaign.js). Ships from earlier wars take the places of starting ones; the
 * rest of the starting fleet is new. `extra` frigates and `agents` come on top, and raise those limits for this match.
 */
function bring(game, { owner = 0, ships = [], credits = 0, extra = 0, agents = 0, tech = [], foes = [], guns = 2 }) {
  const h = game.homes[owner], T = game.tech[owner], fresh = FACTIONS[game.factions[owner]].start.slice(0, starOf(game).start), n = fresh.length;
  game.extra = { owner, ships: extra, agents, foes: foes.length };
  for (const b of game.homes) { structure(b, 'battery').level = guns; b.bhp = batteryMax(b); }
  // (what the other side has more of, war by war)
  for (let o = 0; o < game.players; o++) if (o !== owner) for (const cls of foes) spawnShip(game, o, cls, game.homes[o]);
  game.credits[owner] += credits;
  for (const line of tech) if (!T[line]) { T[line] = 1; T.picks[TECH[line].tiers[0][0].key] = true; }
  game.ships = game.ships.filter((s) => s.owner !== owner);
  game.usedNames = [...game.ships.map((s) => s.name), ...ships.map((s) => s.name)];
  for (const { name, cls, xp, perks, mod, kills } of ships) {
    const named = game.usedNames.length, s = spawnShip(game, owner, cls, h, { xp, perks: [...perks], mod, kills });
    game.usedNames.length = named; s.name = name; // (it has a name)
    const st = setStats(game, s);
    Object.assign(s, { hull: st.hull, dv: st.dv, torps: st.mag, stores: st.stores, cd: st.rails.map(() => 0) });
    const i = fresh.indexOf(cls);
    if (i >= 0) fresh.splice(i, 1);
  }
  for (const cls of fresh.slice(0, Math.max(0, n - ships.length))) spawnShip(game, owner, cls, h);
  for (let i = 0; i < extra; i++) spawnShip(game, owner, 'frigate', h);
  for (let i = 0; i < agents; i++) game.spies[owner].push({ ...newAgent(game), xp: AGENT.ranks[0] });
}
const extraOf = (game, owner, k) => (game.extra && game.extra.owner === owner ? game.extra[k] : game.extra && k === 'ships' ? game.extra.foes || 0 : 0);

// ---- Economy ----------------------------------------------------------------------

/** In use: built (one being upgraded keeps working at its present level) and not being removed. */
export const working = (x) => (x.left <= 0 || !!x.next) && !x.scrap;
/** A structure of this type on a world: the one at index `i` when given (a world can hold more than one), else the first. */
export const structure = (b, type, i = null) => (i != null && b.structures[i] && b.structures[i].type === type ? b.structures[i] : b.structures.find((x) => x.type === type));
export const has = (b, type) => b.structures.some((x) => x.type === type && working(x));
const levelOf = (b, type) => { let n = 0; for (const x of b.structures) if (x.type === type && working(x)) n += x.level; return n; }; // (all of that kind, when more than one is allowed)
/** How far a held world sees, against a ship's sensors. */
export const worldSight = (b, game = null) => RULES.worldSensor * (b.trait === 'relay' ? 4 : 1) * (game && knows(game, b.owner, 'network') ? 2 : 1);
/** How far a sensor array makes out a burning drive. */
export const arrayReach = (game, b, lv = levelOf(b, 'array')) => lv * RULES.arrayReach * unitOf(game) * (b.trait === 'listening' ? 2 : 1) * (knows(game, b.owner, 'network') ? 2 : 1);
// An array can also be turned on worlds, one a level: what is there is then seen as it is, whatever an agent says.
const aimed = (b) => (b.watch || []).slice(0, levelOf(b, 'array'));
/** The array a power has turned on this world: { array, at }, or null. It sees once `at` has passed. */
export function watchOn(game, owner, b) {
  for (const w of game.bodies) if (w.owner === owner && w.watch) { const e = aimed(w).find((x) => x.id === b.id); if (e) return { array: w, at: e.at }; }
  return null;
}
export const watching = (game, owner, b) => { const w = watchOn(game, owner, b); return !!w && w.at <= game.time; };
const freeArray = (game, owner, b) => game.bodies.filter((w) => w.owner === owner && !w.blockaded && aimed(w).length < levelOf(w, 'array')).sort((x, y) => Math.abs(x.r - b.r) - Math.abs(y.r - b.r))[0] || null;
export function cantWatch(game, owner, b) {
  if (b.kind === 'comet') return 'Not here';
  if (b.owner === owner) return 'Your own world';
  if (!game.bodies.some((w) => w.owner === owner && levelOf(w, 'array'))) return 'Needs a sensor array';
  if (watchOn(game, owner, b)) return 'Already watched';
  return freeArray(game, owner, b) ? null : 'No array free';
}
export function watchWorld(game, owner, b, on = true) {
  if (!on) { const w = watchOn(game, owner, b); if (!w) return false; w.array.watch = w.array.watch.filter((x) => x.id !== b.id); return true; }
  if (cantWatch(game, owner, b)) return false;
  const w = freeArray(game, owner, b);
  w.watch = [...aimed(w), { id: b.id, at: game.time + RULES.arraySwing }];
  return true;
}
/** What an array turned on this world sees: the same facts as an agent's report, and always true. */
export function scan(game, owner, b) {
  if (!watching(game, owner, b)) return null;
  return { ships: game.ships.filter((s) => s.at === b.id && s.owner === b.owner && !s.st.civil && !s.fake).length, bhp: Math.round(b.bhp), building: b.queue.map((q) => q.cls) };
}
/** The best word there is on a world: an array's, or else an agent's (which may be a lie). */
export const reportOn = (game, owner, b) => scan(game, owner, b) || agentReport(game, owner, b);
export const batteryMax = (b) => RULES.batteryHp * levelOf(b, 'battery') * (b.trait === 'fortress' ? 2 : 1) * (b.home ? 2 : 1);
/** Rail guns a battery fires: one per level, and one more at a capital. */
export const batteryGuns = (b) => (levelOf(b, 'battery') ? levelOf(b, 'battery') + (b.home ? 1 : 0) : 0);
export const BATTERY_DMG = 10;
/** Armed ships that must hold a capital's orbit together before it will yield. */
export const CAPITAL_SHIPS = 3;
/** How fast things are built at a world, against the standard. */
export const buildSpeed = (game, owner, b) => (knows(game, owner, 'fabs') ? 1.2 : 1) * (b && b.trait === 'forge' ? 2 : 1);
/** How fast a power's research runs: laboratories, and the archive. */
export const researchSpeed = (game, owner) => (1 + 0.5 * game.bodies.reduce((n, b) => n + (b.owner === owner ? levelOf(b, 'lab') * (b.trait === 'archive' ? 2 : 1) : 0), 0)) * (game.bodies.some((b) => b.owner === owner && b.trait === 'archive') ? 1.3 : 1);
export function slotsOf(b) {
  if (b.home) return 5;
  if (b.kind === 'planet') return 3;
  if (b.kind === 'station' || b.kind === 'moon') return 2;
  return 1;
}
export const kindOf = (b) => (b.home ? 'home' : b.giant ? 'giant' : b.kind);
/** What a power's capital earns against the standard: true scale has its own numbers (being far out costs less there). */
const capitalRate = (game, o) => { const F = facOf(game, o); return (starOf(game).vast && F.vastIncome) || F.income || 1; };
/** Credits per second a world makes (a capital banks it; the rest wait for a freighter). */
export function incomeOf(b, game = null) {
  const o = b.owner, K = (k) => !!game && knows(game, o, k);
  const base = b.home ? RULES.homeIncome * (o >= 0 && game ? capitalRate(game, o) : 1) * (K('wareco') ? 2 : 1) : RULES.income[b.giant ? 'giant' : b.kind] + (b.trait === 'garden' ? 0.6 : 0);
  return base + levelOf(b, 'mine') * RULES.structures.mine.income * (b.trait === 'seam' ? 2 : 1) * (K('deepmine') ? 1.5 : 1)
    + levelOf(b, 'refinery') * RULES.structures.refinery.income * (b.trait === 'deut' ? 1.5 : 1) + levelOf(b, 'exchange') * RULES.structures.exchange.income + (game && b.rich > game.time ? SURPRISE.vein.income : 0);
}
/** Cargo is worth more the further it is carried: up to double from the far side of the system. */
export function haulBonus(game, b) {
  const home = game.homes[b.owner];
  if (!home || b.home || b === home) return 1;
  const p = posAt(game, b, game.time), q = posAt(game, home, game.time);
  return 1 + Math.min(1, Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) / (1200 * unitOf(game)));
}
/** What a power's ships cost to run, in credits a second. */
export const upkeepOf = (game, owner) => game.ships.reduce((n, x) => n + (x.owner === owner ? RULES.upkeep[x.cls] || 0 : 0), 0);
/** Where a power's money comes from: [{ body, rate, how: 'capital' | 'freight' | 'blockaded' }] and the total reaching the treasury. */
export function incomeBreakdown(game, owner) {
  const lines = game.bodies.filter((b) => b.owner === owner).map((b) => ({ body: b.id, rate: incomeOf(b, game) * haulBonus(game, b) * (skimming(game, b) ? 1 - AGENT.skim : 1), how: b.blockaded ? 'blockaded' : b.home ? 'capital' : 'freight' }));
  const gross = lines.reduce((n, l) => n + (l.how === 'blockaded' ? 0 : l.rate), 0) * (game.eco[owner] || 1), upkeep = upkeepOf(game, owner);
  const crew = cometPays(game) ? cometCrew(game) : null, ice = crew && crew.owner === owner ? COMET.rate * crew.n * (game.eco[owner] || 1) : 0;
  return { lines, gross, upkeep, ice, total: gross + ice - upkeep };
}
export const homeOf = (game, owner) => game.homes[owner];
export const worldsOf = (game, owner) => game.bodies.filter((b) => b.owner === owner);
export const warshipsOf = (game, owner) => game.ships.filter((s) => s.owner === owner && !CLASSES[s.cls].civil);
export function fleetCap(game, owner) {
  const f = FACTIONS[game.factions[owner]];
  // Crews come from habitats: each level lets you field one more ship.
  return Math.min(RULES.capMax, RULES.capBase + (f.cap || 0) + worldsOf(game, owner).reduce((n, b) => n + levelOf(b, 'habitat') * (b.trait === 'garden' ? 2 : 1) * (knows(game, owner, 'arcology') ? 2 : 1), 0)) + (megaOf(game, owner, 'spire') ? MEGA.spire.crew : 0) + extraOf(game, owner, 'ships') + (game.crewUp ? game.crewUp[owner] : 0);
}
/** Places a ship of this class takes in the fleet. */
export const placesOf = (cls) => (cls === 'decoy' ? 0 : TUNE.bigShips && cls === 'battleship' ? 2 : 1);
export const fleetSize = (game, owner) => warshipsOf(game, owner).reduce((k, s) => k + placesOf(s.cls), 0) + game.bodies.reduce((k, b) => k + (b.owner === owner ? b.queue.reduce((n, q) => n + placesOf(q.cls), 0) : 0), 0);
export const shipCost = (game, owner, cls) => Math.round((CLASSES[cls].cost * (FACTIONS[game.factions[owner]].cost || 1) * (knows(game, owner, 'modular') ? 0.85 : 1)) / 10) * 10;
export const shipTime = (game, owner, cls, b = null) => (CLASSES[cls].time * (FACTIONS[game.factions[owner]].time || 1)) / ((b && b.structures.some((x) => x.type === 'yard' && working(x) && x.level >= 2) ? 1.5 : 1) * (b && b.trait === 'hulk' ? 1.5 : 1) * buildSpeed(game, owner, b));

/** How many ships a world builds at once: one for each working yard. */
export const slipsOf = (b) => (TUNE.dup ? Math.max(1, b.structures.filter((x) => x.type === 'yard' && working(x)).length) : 1);

export function cantBuild(game, b, type) {
  const S = RULES.structures[type];
  if (!S) return 'Unknown';
  if (!S.where.includes(b.kind) && !(S.home && b.home) && !(S.garden && b.trait === 'garden')) return 'Not here';
  if (S.notHome && b.home) return 'Not here';
  if (b.trait && (TRAITS[b.trait].no || []).includes(type)) return 'Not here';
  if (S.giant && !b.giant) return 'Gas giants only';
  if (S.rocky && b.giant) return 'Not on a gas giant';
  if (structure(b, type) && !(TUNE.dup && DUP_OK.includes(type))) return 'Already built';
  if (b.structures.length >= slotsOf(b)) return 'No room';
  if (game.credits[b.owner] < S.cost) return 'Not enough credits';
  return null;
}
export function buildStructure(game, b, type) {
  if (cantBuild(game, b, type)) return false;
  const S = RULES.structures[type];
  game.credits[b.owner] -= S.cost;
  const t = S.time / buildSpeed(game, b.owner, b);
  b.structures.push({ type, level: 1, left: t, total: t });
  return true;
}
/** What you get back for taking a structure down: 40% of what it cost. */
export const scrapValue = (x) => Math.round((RULES.structures[x.type].cost + (x.level - 1) * upgradeCost(x)) * 0.4 / 10) * 10;
export function cantDemolish(game, b, type, i = null) {
  const x = structure(b, type, i);
  if (!x) return 'Not built';
  if (b.blockaded) return 'Under blockade';
  if (x.scrap) return 'Being removed';
  return null;
}
/** Take a structure down. One still being built goes at once for its full price; a finished one stops working now and is gone, with its refund, after `scrapTime`. */
export function demolish(game, b, type, i = null) {
  if (cantDemolish(game, b, type, i)) return false;
  const x = structure(b, type, i);
  if (type === 'yard' && !b.structures.some((y) => y !== x && y.type === 'yard' && !y.scrap)) while (b.queue.length) cancelShip(game, b);
  if (x.left > 0 && !x.next) { game.credits[b.owner] += RULES.structures[type].cost; b.structures = b.structures.filter((y) => y !== x); return true; }
  if (x.next) { delete x.next; x.left = 0; }
  x.scrap = RULES.scrapTime;
  if (type === 'battery') b.bhp = 0;
  return true;
}
export const upgradeCost = (x) => Math.round(RULES.structures[x.type].cost * 0.8);
export function cantUpgrade(game, b, x) {
  const S = RULES.structures[x.type];
  if (!working(x) || x.left > 0) return 'Still building';
  if (x.level >= S.maxLevel) return 'Fully upgraded';
  if (game.credits[b.owner] < upgradeCost(x)) return 'Not enough credits';
  return null;
}
export function upgrade(game, b, x) {
  if (cantUpgrade(game, b, x)) return false;
  game.credits[b.owner] -= upgradeCost(x);
  x.left = x.total = RULES.structures[x.type].time / buildSpeed(game, b.owner, b); x.next = true;
  return true;
}
export function cantOrderShip(game, b, cls) {
  const C = CLASSES[cls];
  if (!C || C.civil) return 'Unknown';
  if (!has(b, 'yard')) return 'Needs a yard';
  if (C.needs && !knows(game, b.owner, C.needs)) return `Needs ${techOption(C.needs).name}`;
  if (cls === 'decoy') { if (!cunning(game, b.owner)) return 'Needs Signals intercept'; if (game.ships.filter((s) => s.owner === b.owner && s.fake).length + game.bodies.reduce((n, w) => n + (w.owner === b.owner ? w.queue.filter((q) => q.cls === 'decoy').length : 0), 0) >= MAX_DECOYS) return 'Three at most'; }
  if (placesOf(cls) && fleetSize(game, b.owner) + placesOf(cls) > fleetCap(game, b.owner)) return 'Fleet at its limit';
  if (game.credits[b.owner] < shipCost(game, b.owner, cls)) return 'Not enough credits';
  return null;
}
export function orderShip(game, b, cls) {
  if (cantOrderShip(game, b, cls)) return false;
  game.credits[b.owner] -= shipCost(game, b.owner, cls);
  const t = shipTime(game, b.owner, cls, b);
  b.queue.push({ cls, left: t, total: t });
  return true;
}
export function cancelShip(game, b, i = b.queue.length - 1) {
  const q = b.queue[i];
  if (!q) return false;
  game.credits[b.owner] += Math.round(shipCost(game, b.owner, q.cls) * 0.8);
  b.queue.splice(i, 1);
  return true;
}

export function cantResearch(game, owner, line, key) {
  const T = TECH[line], tech = game.tech[owner];
  if (!T) return 'Unknown';
  if (tech.project) return 'Already researching';
  if (tech[line] >= T.tiers.length) return 'Complete';
  if (!tiersOf(game, line)[tech[line]].some((o) => o.key === key)) return 'Not yet';
  if (game.credits[owner] < TECH_COST[tech[line]]) return 'Not enough credits';
  return null;
}
export function research(game, owner, line, key) {
  if (cantResearch(game, owner, line, key)) return false;
  const lv = game.tech[owner][line];
  game.credits[owner] -= TECH_COST[lv];
  game.tech[owner].project = { line, key, left: TECH_TIME[lv], total: TECH_TIME[lv] };
  return true;
}

// ---- Agents -------------------------------------------------------------------------
// An agent goes out on a courier, which can be caught on the way. On a world that is not yours the agent shows you the
// place and its sky, and gets ready (`prep`): the longer it has been there the bigger the job it can do. Everything it does
// leaves traces (`trace`, 0 to 1): half way the owner is told something is wrong and can search; at 1 it is caught.
// Whoever finds an agent may arrest it, or leave it in place and feed it a false picture (`fed`), which its side is not told.

// Agents are people: each has a name and gets better with work (`xp`). The free ones, and those guarding a world of yours, are in
// `game.spies[owner]`; the ones out on a job are in `game.agents`. Agencies train them, and each level of one is a place.
export const agentCap = (game, owner) => game.bodies.reduce((n, b) => n + (b.owner === owner ? levelOf(b, 'agency') : 0), 0) + (knows(game, owner, 'signals') ? 1 : 0) + (facOf(game, owner).agents || 0) + extraOf(game, owner, 'agents');
export const agentCount = (game, owner) => game.spies[owner].length + game.agents.filter((a) => a.owner === owner).length;
export const agentRank = (a) => AGENT.ranks.filter((x) => (a.xp || 0) >= x).length;
export const isFree = (game, a) => a.guard == null && !((a.back || 0) > game.time);
/** The agents that can be sent now, the best first. */
export const freeAgents = (game, owner) => game.spies[owner].filter((a) => isFree(game, a)).sort((x, y) => (y.xp || 0) - (x.xp || 0));
function newAgent(game) {
  const n = (game.agentNo = (game.agentNo || 0) + 1);
  return { id: n, name: AGENT_NAMES[(game.seed + n * 7) % AGENT_NAMES.length], xp: 0 };
}
/** One comes home from the field. */
const comeHome = (game, a, xp = 0) => { game.agents = game.agents.filter((x) => x !== a); game.spies[a.owner].push({ id: a.id, name: a.name, xp: (a.xp || 0) + xp, back: game.time + AGENT.home }); };
export function cantTrain(game, b) {
  if (!levelOf(b, 'agency')) return 'Needs an agency';
  if (b.train) return 'Already training';
  if (agentCount(game, b.owner) + game.bodies.filter((w) => w.owner === b.owner && w.train).length >= agentCap(game, b.owner)) return 'No room for another agent';
  if (game.credits[b.owner] < AGENT.cost) return 'Not enough credits';
  return null;
}
export function trainAgent(game, b) {
  if (cantTrain(game, b)) return false;
  game.credits[b.owner] -= AGENT.cost;
  b.train = { left: AGENT.train, total: AGENT.train };
  return true;
}
/** The agent guarding this world for its owner, or null. */
export const guardOf = (game, b) => (b.owner >= 0 && game.spies[b.owner].find((a) => a.guard === b.id)) || null;
export function cantGuard(game, b) { return guardOf(game, b) ? 'Already guarded' : freeAgents(game, b.owner).length ? null : 'No agents free'; }
/** Keep an agent on a world of your own (or let it go): others leave more traces there, and it finds them by itself. */
export function guardWorld(game, b, on = true) {
  const g = guardOf(game, b);
  if (!on) { if (g) g.guard = null; return !!g; }
  if (cantGuard(game, b)) return false;
  freeAgents(game, b.owner).at(-1).guard = b.id; // (the least experienced: the best are for the field)
  return true;
}
/** Decoys, false colours and false courses come with the first step of Intelligence (the Vigil has them from the start). */
export const cunning = (game, owner) => knows(game, owner, 'signals') || !!facOf(game, owner).agents;
export const agentAt = (game, owner, b) => game.agents.find((a) => a.owner === owner && a.body === b.id) || null;
const agentIn = (game, owner, b) => { const a = agentAt(game, owner, b); return a && a.at <= game.time ? a : null; };
export function cantSendAgent(game, owner, b) {
  if (b.kind === 'comet') return 'Not here';
  if (b.owner === owner) return 'Your own world';
  if (agentAt(game, owner, b)) return 'Already there';
  if (!freeAgents(game, owner).length) return 'No agents free';
  if (!game.homes[owner] || game.homes[owner].blockaded) return 'Under blockade';
  return null;
}
const UNDERWAY = 1e12; // (an agent still aboard its courier; a number, so it survives being saved and sent)
export function sendAgent(game, owner, b) {
  if (cantSendAgent(game, owner, b)) return false;
  const who = freeAgents(game, owner)[0];
  game.spies[owner] = game.spies[owner].filter((a) => a !== who);
  const home = game.homes[owner], f = spawnShip(game, owner, 'freighter', home, { cargo: 0, src: null, courier: b.id });
  f.name = 'Courier'; setStats(game, f);
  const order = { type: 'orbit', body: b.id, profile: 'cruise', amax: f.st.accel };
  const plan = dryRun(game, f, order);
  giveOrder(game, f, order, game.nextId++);
  game.agents.push({ id: who.id, name: who.name, xp: who.xp || 0, owner, body: b.id, at: UNDERWAY, eta: game.time + plan.time, ship: f.id, op: 'watch', cool: 0, prep: 0, trace: 0 });
  return true;
}
/** A courier has made orbit: its agent goes down. */
function landAgent(game, s, b) {
  const a = game.agents.find((x) => x.ship === s.id);
  if (!a) return;
  if (b.owner === s.owner) { comeHome(game, a); return; }
  a.at = game.time; a.ship = null;
  note(game, { type: 'agentIn', owner: s.owner, at: b.id });
}
export function recallAgent(game, owner, b) {
  const a = game.agents.find((x) => x.owner === owner && x.body === b.id && x.ship == null);
  if (a) comeHome(game, a);
  return !!a;
}
/** Standing work: 'watch' (getting ready), 'low' (nothing, and the traces fade), 'steal' (needs Spy rings), 'incite' (needs Fifth column). */
export function setAgentOp(game, owner, b, op) {
  const a = agentIn(game, owner, b);
  if (!a || b.owner === NEUTRAL) return false;
  if (op === 'steal' && !knows(game, owner, 'rings')) return false;
  if (op === 'incite' && !knows(game, owner, 'fifth')) return false;
  if (!['watch', 'low', 'steal', 'incite'].includes(op)) return false;
  a.op = op;
  return true;
}
/** How big a job an agent is ready for: 0 (none yet) to 3. */
export const readiness = (a) => AGENT.ready.filter((t) => (a.prep || 0) >= t).length;
export const sabotageCost = (a) => AGENT.opCost * Math.max(1, readiness(a));
export function cantSabotage(game, owner, b, what) {
  const a = agentIn(game, owner, b);
  if (!a) return 'No agent in place';
  if (!knows(game, owner, what === 'plans' ? 'rings' : 'sabot')) return what === 'plans' ? 'Needs Spy rings' : 'Needs Saboteurs';
  if (!readiness(a)) return 'Not ready yet';
  if (what === 'plans') { if (b.owner < 0 || !(b.home || has(b, 'lab'))) return 'Nothing to copy'; if (!game.tech[owner].project) return 'Start some research first'; return game.credits[owner] < sabotageCost(a) ? 'Not enough credits' : null; }
  const rep = agentReport(game, owner, b); // (what the agent sees, which may be a lie; a guest does not know the other side's research)
  if (what === 'battery' ? rep.bhp <= 0 : what === 'lab' ? b.owner < 0 || !(b.home || has(b, 'lab')) || (!game.isGuest && !game.tech[b.owner].project) : !rep.building.length) return 'Nothing to hit';
  if (game.credits[owner] < sabotageCost(a)) return 'Not enough credits';
  return null;
}
/** One act of sabotage, as big as the agent is ready for: silence the battery, set the yard back, or set research back. */
export function sabotage(game, owner, b, what) {
  if (cantSabotage(game, owner, b, what)) return false;
  const a = agentIn(game, owner, b), n = readiness(a);
  game.credits[owner] -= sabotageCost(a);
  a.prep = 0;
  // An agent being fed lies is told it worked. Nothing happened.
  note(game, { type: 'sabotaged', owner, at: b.id, what });
  if (a.fed) return true;
  if (what === 'plans') { const p = game.tech[owner].project; p.left = Math.max(0.1, p.left - p.total * AGENT.plans * n); }
  else if (what === 'battery') { b.bhp = 0; b.bquiet = game.time + AGENT.quiet[n - 1]; }
  else if (what === 'lab') { const p = game.tech[b.owner].project; p.left = Math.min(p.total, p.left + p.total * 0.2 * n); }
  else if (n === 3) b.queue.shift();
  else b.queue[0].left += AGENT.stall[n - 1];
  if (what !== 'plans') note(game, { type: 'sabotage', owner: b.owner, by: owner, at: b.id, what });
  a.trace = (a.trace || 0) + (0.2 + 0.1 * n) * wary(game, b) * care(a); a.xp = (a.xp || 0) + n;
  if (a.trace >= 1) catchAgent(game, a, b);
  return true;
}
/** How quickly traces are noticed on a world. */
const wary = (game, b) => (knows(game, b.owner, 'counter') ? 1.6 : 1) * (b.trait === 'listening' ? 1.6 : 1) * (guardOf(game, b) ? 1.8 : 1);
/** A better agent leaves fewer. */
const care = (a) => 1 - 0.2 * agentRank(a);
/** Something is wrong here: an agent has left enough traces for the owner to notice. */
export const suspicious = (game, b) => b.owner >= 0 && game.agents.some((a) => a.body === b.id && a.owner !== b.owner && a.at <= game.time && !a.found && (a.trace || 0) >= 0.5);
/** The agent its owner knows about on this world, or null. */
export const foundAgent = (game, b) => game.agents.find((a) => a.body === b.id && a.found && a.owner !== b.owner) || null;
export function cantSearch(game, b) {
  if (b.owner < 0) return 'Unknown';
  if (b.search > 0) return 'Searching';
  if (game.credits[b.owner] < AGENT.search) return 'Not enough credits';
  return null;
}
export function startSearch(game, b) {
  if (cantSearch(game, b)) return false;
  game.credits[b.owner] -= AGENT.search;
  b.search = AGENT.searchTime;
  return true;
}
export function arrestAgent(game, b) {
  const a = foundAgent(game, b);
  if (!a) return false;
  catchAgent(game, a, b);
  return true;
}
/** Leave a found agent in place and choose what it reports: 'weak' (nothing here), 'strong' (a fleet here), or null for the truth. */
export function feedAgent(game, b, what) {
  const a = foundAgent(game, b);
  if (!a || ![null, 'weak', 'strong'].includes(what)) return false;
  a.fed = what;
  return true;
}
/** What an agent says about its world: ships in orbit, the battery, and what the yard is building. True unless it is being fed. */
export function agentReport(game, owner, b) {
  const a = agentIn(game, owner, b);
  if (!a) return null;
  if (a.report && game.isGuest) return a.report;
  const ships = game.ships.filter((s) => s.at === b.id && s.owner === b.owner && !s.st.civil && !s.fake).length, max = batteryMax(b);
  if (a.fed === 'weak') return { ships: 0, bhp: 0, building: [] };
  if (a.fed === 'strong') return { ships: ships + 4 + (b.id % 3), bhp: max || RULES.batteryHp, building: ['battleship', 'frigate'] };
  return { ships, bhp: Math.round(b.bhp), building: b.queue.map((q) => q.cls) };
}
/** What an independent world asks to come over to you (with an agent there to arrange it). */
export const worldPrice = (game, b) => Math.round((300 + incomeOf(b, game) * 260 + (b.trait ? 250 : 0) + batteryMax(b) * 1.5) / 10) * 10;
export function cantBuyWorld(game, owner, b) {
  if (b.owner !== NEUTRAL) return 'Not independent';
  if (!agentIn(game, owner, b)) return 'No agent in place';
  if (game.ships.some((s) => s.at === b.id && s.owner !== owner && armed(s))) return 'Another fleet holds the orbit';
  if (game.credits[owner] < worldPrice(game, b)) return 'Not enough credits';
  return null;
}
export function buyWorld(game, owner, b) {
  if (cantBuyWorld(game, owner, b)) return false;
  game.credits[owner] -= worldPrice(game, b);
  const keep = b.bhp;
  capture(game, b, owner);
  b.bhp = keep; // (she came over willingly: the guns are intact)
  comeHome(game, agentAt(game, owner, b), 1);
  note(game, { type: 'bought', owner, at: b.id });
  return true;
}
function catchAgent(game, a, b) {
  game.agents = game.agents.filter((x) => x !== a);
  note(game, { type: 'agentCaught', owner: a.owner, by: b.owner, at: b.id });
}
function stepAgents(game, dt) {
  for (const b of game.bodies) {
    if (!b.train || b.blockaded) continue;
    if (!levelOf(b, 'agency')) { game.credits[b.owner] += AGENT.cost; b.train = null; continue; }
    b.train.left -= dt;
    if (b.train.left > 0) continue;
    const a = newAgent(game); b.train = null; game.spies[b.owner].push(a);
    note(game, { type: 'agentReady', owner: b.owner, at: b.id, name: a.name });
  }
  for (const list of game.spies) for (const a of list) if (a.guard != null) {
    const b = game.bodies[a.guard];
    if (b.owner !== game.spies.indexOf(list)) { a.guard = null; a.back = game.time + AGENT.home; continue; } // (it slips away when the world falls)
    const x = game.agents.find((q) => q.body === b.id && q.owner !== b.owner && q.at <= game.time && !q.found && (q.trace || 0) >= 0.35);
    if (x) { x.found = true; a.xp = (a.xp || 0) + 1; note(game, { type: 'searched', owner: b.owner, at: b.id, hit: true }); }
  }
  for (const a of game.agents.slice()) {
    const b = game.bodies[a.body];
    if (!game.alive[a.owner]) { game.agents = game.agents.filter((x) => x !== a); continue; }
    if (a.ship != null) {
      // Aboard a courier: lost with it.
      if (!game.ships.some((s) => s.id === a.ship)) { game.agents = game.agents.filter((x) => x !== a); note(game, { type: 'agentLost', owner: a.owner, at: a.body }); }
      continue;
    }
    if (a.at > game.time) continue;
    if (b.owner === a.owner) { comeHome(game, a, 1); continue; }
    if (b.owner === NEUTRAL) { a.op = 'watch'; a.found = false; a.fed = null; continue; } // nobody is hunting it on an independent world
    a.prep = Math.min(AGENT.ready[2], (a.prep || 0) + (a.op === 'watch' ? dt : a.op === 'low' ? 0 : dt * 0.4) * (1 + 0.25 * agentRank(a)));
    if (a.found) continue; // (its keepers let it carry on)
    const was = a.trace || 0;
    a.trace = Math.max(0, was + AGENT.traces[a.op] * (a.op === 'low' ? 1 : wary(game, b) * care(a)) * dt);
    if (was < 0.5 && a.trace >= 0.5) note(game, { type: 'suspicion', owner: b.owner, at: b.id });
    if (a.trace >= 1) catchAgent(game, a, b);
  }
  for (const b of game.bodies) {
    if (!(b.search > 0)) continue;
    b.search = Math.max(0, b.search - dt);
    if (b.search > 0) continue;
    // The more traces, the surer the search.
    let hit = false;
    for (const a of game.agents) if (a.body === b.id && a.owner !== b.owner && a.at <= game.time && !a.found && game.rand() < 0.2 + (a.trace || 0) + (knows(game, b.owner, 'counter') ? 0.25 : 0)) { a.found = true; hit = true; }
    note(game, { type: 'searched', owner: b.owner, at: b.id, hit });
  }
}
const inciting = (game, owner, b) => { const a = agentIn(game, owner, b); return !!a && a.op === 'incite' && !a.fed; };
const skimming = (game, b) => game.agents.find((a) => a.body === b.id && a.op === 'steal' && a.at <= game.time && a.owner !== b.owner && !a.fed) || null;
/** The chance a boarding takes a ship that can still fight: bigger, more seasoned boarders against a smaller, weaker, damaged ship. */
export function boardChance(s, boarders) {
  const A = boarders.reduce((n, T) => n + T.st.size * (1 + 0.3 * rankOf(T)) * T.st.marines, 0);
  const D = s.st.size * (1 + 0.3 * rankOf(s)) * s.st.marines * (0.3 + 0.7 * Math.max(0, s.hull / s.st.hull)) * (crippled(s) || s.out.weapons > 0 ? 0.5 : 1);
  return clamp(A / (A + D) - 0.25, 0.05, 0.85);
}
export const rankOf = (s) => ((s.xp || 0) >= 40 ? 3 : (s.xp || 0) >= 18 ? 2 : (s.xp || 0) >= 6 ? 1 : 0);
function gainXp(game, s, n) {
  const was = rankOf(s);
  s.xp = (s.xp || 0) + n;
  if (rankOf(s) > was && !s.st.civil) note(game, { type: 'promoted', owner: s.owner, ship: s.id, rank: rankOf(s) });
}

/** The two specialities a ship may choose between now, or null. */
export const perkChoice = (s) => (s.st.civil || s.derelict || (s.perks || []).length >= rankOf(s) ? null : PERKS[(s.perks || []).length]);
export const hasPerk = (s, key) => !!s.perks && s.perks.includes(key);
export function choosePerk(game, owner, id, key) {
  const s = shipById(game, id), c = s && s.owner === owner && perkChoice(s);
  if (!c || !c.some((p) => p.key === key)) return false;
  s.perks = [...(s.perks || []), key];
  setStats(game, s);
  return true;
}
export const refitCost = (game, s) => Math.round((shipCost(game, s.owner, s.cls) * REFIT_COST) / 10) * 10;
export function cantRefit(game, s, key) {
  const R = REFITS[key], b = s.at !== null ? game.bodies[s.at] : null;
  if (!R || s.st.civil || s.owner < 0) return 'Unknown';
  if ((R.rails && !CLASSES[s.cls].rails.length) || (R.war && !CLASSES[s.cls].power)) return 'Not for this ship';
  if (!b || b.owner !== s.owner || !has(b, 'yard')) return 'Needs a yard';
  if (s.refit) return 'Refitting';
  if (s.mod === key) return 'Fitted';
  if (game.credits[s.owner] < refitCost(game, s)) return 'Not enough credits';
  return null;
}
export function refit(game, owner, id, key) {
  const s = shipById(game, id);
  if (!s || s.owner !== owner || cantRefit(game, s, key)) return false;
  const cost = refitCost(game, s);
  game.credits[owner] -= cost;
  s.refit = { key, left: REFIT_TIME, total: REFIT_TIME, cost };
  return true;
}
function stepRefit(game, s, dt) {
  const b = s.at !== null ? game.bodies[s.at] : null;
  // Leaving, or losing the yard, calls the work off and pays it back.
  if (!b || b.owner !== s.owner || !has(b, 'yard')) { if (s.owner >= 0) game.credits[s.owner] += s.refit.cost; s.refit = null; return; }
  s.refit.left -= dt;
  if (s.refit.left > 0) return;
  s.mod = s.refit.key; s.refit = null;
  setStats(game, s);
  note(game, { type: 'refitted', owner: s.owner, ship: s.id, key: s.mod, at: b.id });
}
/** A ship's numbers: its class for its power, then its crew's specialities and its refit. */
function setStats(game, s) {
  const st = statsFor(game, s.owner, s.cls), P = (k) => hasPerk(s, k), M = s.mod;
  if (P('marksman')) st.railHit *= 1.2;
  if (P('helm')) st.dodge = 0.8;
  if (P('engineer')) st.mend = 1;
  if (P('navigator')) st.dv *= 1.25;
  if (P('loader')) st.cool = 0.8;
  if (P('marines')) st.marines = 2;
  if (M === 'plating') { st.hull = Math.round(st.hull * 1.3); st.accel *= 0.9; }
  if (M === 'coils') st.rails = st.rails.map((d) => d * 1.3);
  if (M === 'rack') { st.tubes += 2; st.mag += 6; }
  if (M === 'mounts') st.pdc += 3;
  if (M === 'tanks') st.dv *= 1.4;
  if (M === 'baffles') st.sig *= 0.6;
  if (s.courier != null) { st.accel *= 1.8; st.sig *= 0.35; }
  s.st = st;
  s.hull = Math.min(s.hull, st.hull); s.dv = Math.min(s.dv, st.dv); s.torps = Math.min(s.torps, st.mag);
  return st;
}

// ---- Ships --------------------------------------------------------------------------

/** A class's numbers for one power, with its research applied. */
export function statsFor(game, owner, cls) {
  const C = CLASSES[cls], F = owner >= 0 ? FACTIONS[game.factions[owner]] : {}, K = (k) => knows(game, owner, k);
  const war = !C.civil && C.power > 0, small = cls === 'corvette' || cls === 'frigate';
  return {
    hull: Math.round(C.hull * (F.hull || 1) * (war && K('plate') ? 1.25 : 1) * (C.civil && K('bulk') ? 2 : 1)), armour: C.armour + (war ? F.armour || 0 : 0),
    accel: C.accel * (F.accel || 1) * (K('nozzles') ? 1.2 : 1) * (K('torch') ? 1.25 : 1) * (C.civil && K('bulk') ? 1.5 : 1), flash: K('flash') ? 1.4 : 1,
    cruise: K('cruise') ? 1.33 : 1, coldDark: K('coldjets') || !!F.hush, hush: F.hush || 1,
    dv: C.dv * (F.dv || 1) * (K('tanks') ? 1.35 : 1),
    size: C.size, sig: C.sig * (F.sig || 1) * (K('coldrun') ? 0.6 : 1),
    cold: RULES.cold * C.sensor * (K('passive') ? 1.4 : 1), ident: RULES.ident * C.sensor * (K('longwatch') ? 1.6 : 1),
    rails: C.rails.map((d) => d * (F.rail || 1)), railHit: K('guided') ? 1.25 : 1, railRange: RULES.railRange * (K('firecon') ? 1.25 : 1),
    pdc: C.pdc, flak: K('flak') ? 2 : 1, tubes: C.tubes, mag: Math.round(C.mag * (small && K('wolfpack') ? 1.5 : 1)), reload: small && K('wolfpack') ? 0.7 : 1,
    swarm: K('swarm'), jam: K('jammers'), power: C.power, stores: C.stores || 0, civil: !!C.civil,
    dodge: 1, cool: 1, mend: 0, marines: 1,
  };
}
function refreshStats(game, owner) {
  for (const s of game.ships) if (s.owner === owner) setStats(game, s);
}
function shipName(game, owner) {
  const list = SHIP_NAMES[game.factions[owner]] || SHIP_NAMES[artOf(game.factions[owner])] || SHIP_NAMES.concord;
  const free = list.filter((x) => !game.usedNames.includes(x));
  const v = free.length ? free[(game.nextId * 7 + game.usedNames.length * 3) % free.length] : `${list[game.nextId % list.length]} ${game.nextId}`;
  game.usedNames.push(v);
  return v;
}
export function spawnShip(game, owner, cls, b, extra = {}) {
  const st = statsFor(game, owner, cls);
  const s = {
    id: game.nextId++, owner, cls, name: st.civil ? 'Freighter' : cls === 'decoy' ? 'Decoy' : shipName(game, owner),
    x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, tx: 0, ty: 0, tz: 0, burn: 0, lit: 0,
    at: b ? b.id : null, ph: ((game.nextId * 2.39996) % (Math.PI * 2)),
    hull: st.hull, out: { drive: 0, reactor: 0, weapons: 0, sensors: 0 }, dv: st.dv, torps: st.mag, stores: st.stores,
    order: null, grp: 0, torpsFree: true, fireFree: true, evade: false, cd: st.rails.map(() => 0), tcd: 0,
    seen: Array(game.players).fill(0), kills: 0, phase: 'orbit', board: 0, boardBy: NEUTRAL, st, ...(cls === 'decoy' ? { fake: true } : {}), ...extra,
  };
  if (b) ride(game, s, game.time);
  game.ships.push(s);
  return s;
}
/** A ship's own parking orbit: how much higher than the lowest (k) and the two axes of its tilted plane. */
function parkOf(s) {
  const h = (n) => { const x = Math.sin(s.id * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  const k = 1 + h(1) * 0.3, tilt = (h(2) - 0.5) * 0.9, node = h(3) * Math.PI * 2;
  return { k, ux: Math.cos(node), uz: Math.sin(node), vx: -Math.sin(node) * Math.cos(tilt), vy: Math.sin(tilt), vz: Math.cos(node) * Math.cos(tilt) };
}
/** A ship in orbit rides its world's rails. */
/** Where a parked ship is at time t (for drawing between steps; changes nothing). */
export function parkedAt(game, s, t) {
  const b = game.bodies[s.at];
  const { k, ux, uz, vx, vy, vz } = parkOf(s);
  const p = posAt(game, b, t), R = parkRadius(b) * k, ph = s.ph + parkRate(b, game) * (t - game.time);
  const c = Math.cos(ph), sn = Math.sin(ph);
  return { x: p.x + (c * ux + sn * vx) * R, y: p.y + sn * vy * R, z: p.z + (c * uz + sn * vz) * R };
}
function ride(game, s, t) {
  const b = game.bodies[s.at];
  // Each ship keeps its own orbit (a little higher or lower, tilted its own way), so ships over a world are spread round it.
  const { k, ux, uz, vx, vy, vz } = parkOf(s);
  const p = posAt(game, b, t), v = velAt(game, b, t), R = parkRadius(b) * k, w = parkRate(b, game) / k ** 1.5;
  const c = Math.cos(s.ph), sn = Math.sin(s.ph);
  s.x = p.x + (c * ux + sn * vx) * R; s.y = p.y + sn * vy * R; s.z = p.z + (c * uz + sn * vz) * R;
  s.vx = v.x + (-sn * ux + c * vx) * R * w; s.vy = v.y + c * vy * R * w; s.vz = v.z + (-sn * uz + c * vz) * R * w;
}
export const shipById = (game, id) => game.ships.find((s) => s.id === id);
export const crippled = (s) => s.out.drive > 0 || s.out.reactor > 0 || s.dv <= 0;
export const armed = (s) => s.st.power > 0 && s.out.reactor <= 0;
export const shipsAt = (game, b, owner) => game.ships.filter((s) => s.at === b.id && (owner === undefined || s.owner === owner));
/** A rough fighting value, for the AI and for odds. */
export const strength = (s) => (s.out.reactor > 0 ? 0 : s.st.power * (0.4 + 0.6 * (s.hull / s.st.hull)) * (s.out.weapons > 0 ? 0.3 : 1));

// ---- Orders -------------------------------------------------------------------------
// All of these are plain data so they can cross the wire in multiplayer.

/** order: { type: 'orbit', body, profile, via?, side? } | { type: 'attack', ship, mode: 'pass'|'match', profile } |
 *  { type: 'strike', body, profile } | { type: 'burn', x, y, z, left } | null (cut the drive and coast). */
export function giveOrder(game, s, o, g) {
  s.order = o;
  s.grp = g; s.tau = 0; s.coast = false; s.inSoi = false; s.term = false; s.av = 0;
  if (s.at !== null && o) { s.depart = planetOf(game, game.bodies[s.at]).id; s.at = null; }
}
export function setOrder(game, owner, ids, order) {
  const list = game.ships.filter((s) => ids.includes(s.id) && s.owner === owner && !s.st.civil);
  if (!list.length) return false;
  if (order && order.type === 'orbit' && !game.bodies[order.body]) return false;
  if (order && order.type === 'attack' && !shipById(game, order.ship)) return false;
  const grp = game.nextId++;
  const prof = PROFILES[order && order.via === STAR ? 'hard' : (order && order.profile) || 'cruise']; // (past the star the drive runs full)
  const amax = Math.min(...list.map((s) => s.st.accel * prof.a * (prof === PROFILES.hard && order ? s.st.flash : 1)));
  const set = (s, o, g = grp) => {
    // A ship that has only just made orbit is not ready to leave: the order waits for it.
    if (s.at !== null && o && game.time < (s.ready || 0)) { s.pending = { o, g }; return; }
    s.pending = null;
    giveOrder(game, s, o, g);
  };
  // Places beside a leader: pairs to either side, each pair a little further back. Escorts take the nearest.
  // Places round a leader. Wedge: pairs to either side, each pair further back. Column: one behind another.
  // An unarmed leader (a tender sets the pace because it is slowest) is kept at the back: the others go ahead of it.
  const column = order && order.shape === 'column';
  const slot = (i, ahead = false) => {
    const row = Math.floor(i / 2) + 1;
    const sl = column ? { side: 0, back: (i + 1) * 1.4 } : { side: (i % 2 ? 1 : -1) * row * 1.3, back: row * 0.9 };
    if (ahead) sl.back = -sl.back;
    return sl;
  };
  // Ships being given new orders may be leading others who are not: those carry on under a new leader.
  for (const s of list) {
    const left = game.ships.filter((x) => x.order && x.order.type === 'form' && x.order.lead === s.id && !list.includes(x));
    if (!left.length) continue;
    const heir = left.reduce((a, b) => (b.st.accel < a.st.accel ? b : a));
    const was = heir.order;
    heir.order = s.order && s.order.type !== 'form' ? { ...s.order } : s.order ? { ...s.order } : was.then ? { ...was.then } : null;
    heir.tau = 0; heir.coast = false; heir.term = false;
    for (const x of left) if (x !== heir) x.order.lead = heir.id;
  }
  const byCover = (a, b) => b.st.pdc - a.st.pdc || a.id - b.id;
  if (order && order.type === 'form') {
    // Join another of your ships: fly to it, match it, and keep station beside it.
    const lead = shipById(game, order.lead);
    if (!lead || lead.owner !== owner) return false;
    const taken = game.ships.filter((x) => x.order && x.order.type === 'form' && x.order.lead === lead.id && !list.includes(x)).length;
    list.filter((x) => x !== lead).sort(byCover).forEach((x, i) => set(x, { type: 'form', lead: lead.id, profile: 'hard', ...slot(taken + i) }, lead.grp));
    return true;
  }
  if (order && order.via === STAR && list.length > 1) {
    // Past the star every ship flies the same pass for itself (the pull is too uneven there to keep station), then they form up.
    const lead = list.reduce((a, b) => (b.st.accel < a.st.accel ? b : a));
    set(lead, { ...order, amax });
    list.filter((x) => x !== lead).sort(byCover).forEach((x, i) => set(x, { ...order, amax, ...(order.loose ? {} : { lead: lead.id, slot: slot(i, !lead.st.power) }) }));
    return true;
  }
  if (order && !order.loose && list.length > 1 && order.type !== 'burn') {
    // In formation: the slowest ship leads at a pace the rest can hold, and the others keep station on it.
    const lead = list.reduce((a, b) => (b.st.accel < a.st.accel ? b : a));
    set(lead, { ...order, amax: amax * IN_STEP, full: amax });
    list.filter((x) => x !== lead).sort(byCover).forEach((x, i) => set(x, { type: 'form', lead: lead.id, profile: 'hard', then: { ...order, amax }, ...slot(i, !lead.st.power) }));
    return true;
  }
  // Loose: every ship at its own best pace.
  for (const s of list) set(s, order ? { ...order, amax: order.loose ? undefined : amax } : null);
  return true;
}
export function setStance(game, owner, ids, st) {
  for (const s of game.ships) {
    if (!ids.includes(s.id) || s.owner !== owner) continue;
    if ('torpsFree' in st) s.torpsFree = !!st.torpsFree;
    if ('fireFree' in st) s.fireFree = !!st.fireFree;
    if ('evade' in st) s.evade = !!st.evade;
    if ('aim' in st) s.aim = AIMS.includes(st.aim) ? st.aim : 'hull';
    // False colours: a contact flying them looks like a trader. It holds its fire while it does. A false course is what others read of where it is bound.
    if ('flag' in st) s.flag = !!st.flag && cunning(game, owner);
    if ('lie' in st) s.lie = !!st.lie && cunning(game, owner);
    if ('shape' in st) s.shape = ['wedge', 'column', 'loose'].includes(st.shape) ? st.shape : 'wedge'; // (each fleet keeps its own formation)
  }
  return true;
}
/** Whose ship this looks like to a power. */
export const looksLike = (s, o) => (s.flag && s.owner !== o && s.seen[o] === 1 ? NEUTRAL : s.owner);
/** Where others who read its signals think a ship is bound: the truth, or with a false course some other world. */
export function shownDest(game, s) {
  const o = s.order && s.order.type === 'form' ? s.order.then : s.order, to = o && o.body != null ? o.body : null;
  if (!s.lie || to === null) return to;
  const list = game.planets.filter((b) => b.id !== planetOf(game, game.bodies[to]).id && b.owner !== s.owner);
  return list.length ? list[s.grp % list.length].id : to;
}
/** Where a power has this ship on its plot at time t. At true scale a far contact is old news, carried on along the course it was last seen on. */
export function plotted(s, o, t) {
  const f = s.owner !== o && s.seen[o] === 1 && s.fix && s.fix[o];
  if (!f) return s;
  const k = t - f.t;
  return { x: f.x + f.vx * k, y: f.y + f.vy * k, z: f.z + f.vz * k, vx: f.vx, vy: f.vy, vz: f.vz };
}
/** The Union's hold on fuel: while it is on, others refuel at half speed except at a refinery or depot, and the Union earns nothing from them. */
export function cantEmbargo(game, owner) {
  if (!facOf(game, owner).tap) return 'Unknown';
  if ((game.embargo?.[owner]?.ready || 0) > game.time) return 'Not ready';
  return null;
}
export function setEmbargo(game, owner, on) {
  if (cantEmbargo(game, owner)) return false;
  (game.embargo ||= {})[owner] = { on: !!on, ready: game.time + EMBARGO_WAIT };
  note(game, { type: 'embargo', owner, on: !!on });
  return true;
}
export const EMBARGO_WAIT = 120;
export const embargoed = (game, owner) => !!game.embargo && game.factions.some((f, o) => o !== owner && FACTIONS[f].tap && game.alive[o] && game.embargo[o] && game.embargo[o].on);
/** Loose a salvo now at a chosen ship or battery, at any range. */
/** How far a ship is from a salvo's target (a ship, or the surface of a world). */
export function salvoDist(game, s, target) {
  if (target.ship != null) { const T = shipById(game, target.ship); return T ? Math.hypot(T.x - s.x, T.y - s.y, T.z - s.z) : Infinity; }
  const b = game.bodies[target.body], p = b && game.bp[b.id];
  return p ? Math.max(0, Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z) - b.size) : Infinity;
}
/** Fire all torpedoes now at a chosen ship or battery. Only ships within torpedo range of it fire. */
export function salvo(game, owner, ids, target) {
  let any = false;
  for (const s of game.ships) {
    if (!ids.includes(s.id) || s.owner !== owner) continue;
    if (salvoDist(game, s, target) > RULES.torpRange) continue;
    if (launchTorps(game, s, target)) any = true;
  }
  return any;
}
/** Abandon ships (a crew takes to the boats): they are gone, and their place in the fleet is free. */
export function scuttle(game, owner, ids) {
  for (const s of game.ships) {
    if (!ids.includes(s.id) || s.owner !== owner || s.st.civil) continue;
    s.dead = true;
    note(game, { type: 'scuttled', owner, ship: s.id, name: s.name });
  }
  game.ships = game.ships.filter((s) => !s.dead);
  return true;
}
const planetOf = (game, b) => (b.parent === null ? b : game.bodies[b.parent]);

// ---- Flight -------------------------------------------------------------------------

/** The bodies that pull on ships, where they are at time t: the sun, then each planet. */
export function wells(game, t) {
  const star = starOf(game), G = [{ x: 0, y: 0, z: 0, gm: star.gm, soft: star.heat ? star.r * 1.2 : star.r * 1.5, clear: star.heat ? star.heat * 1.6 : star.r * 2.8, id: -1 }];
  for (const b of game.planets) {
    const p = posAt(game, b, t);
    G.push({ x: p.x, y: p.y, z: p.z, gm: b.gm, soft: b.size * 1.3, clear: b.size * 1.25 + 0.6, hollow: b.size * 1.6 + 1, size: b.size, id: b.id });
  }
  // Moons have no pull worth counting, but they are solid: ships steer round them too.
  for (const b of game.moons) {
    const p = posAt(game, b, t);
    G.push({ x: p.x, y: p.y, z: p.z, gm: 0, soft: 1, clear: b.size * 1.3 + 0.5, hollow: 0, size: b.size, id: b.id });
  }
  return G;
}
function refreshBodies(game) {
  game.planets = game.bodies.filter((b) => b.kind === 'planet');
  game.moons = game.bodies.filter((b) => b.kind === 'moon');
  game.blockers = game.bodies.filter((b) => b.kind === 'planet' || b.kind === 'moon');
}
function tgo(dd, c, A, Ab, cap, brake) {
  const c0 = Math.max(0, c);
  if (!brake) return dd / Math.max(0.4, c0 + 0.5 * A * Math.min(30, dd / Math.max(c0, 0.4)));
  let vp = Math.sqrt((2 * A * Ab * dd + Ab * c0 * c0) / (A + Ab));
  if (cap < vp) vp = cap;
  if (c0 >= vp) return Math.max(0, dd - (c0 * c0) / (2 * Ab)) / Math.max(c0, 0.05) + c0 / Ab;
  const da = (vp * vp - c0 * c0) / (2 * A), db = (vp * vp) / (2 * Ab);
  return (vp - c0) / A + vp / Ab + Math.max(0, dd - da - db) / Math.max(vp, 0.05);
}

const HELD = 30; // true scale: this near an enemy warship the main drive is shut down
const vel = (o) => [o.vx ?? o.x, o.vy ?? o.y, o.vz ?? o.z].map((n) => Math.round(n * 100) / 100); // what a shot, flash or blast is carried along with
/** True scale: how much harder the main drive pushes here than near a planet (1 inside a well, or with an enemy warship close). */
export function push(game, s, G) {
  const V = starOf(game).vast;
  if (!V || s.held) return 1;
  let m = Infinity;
  for (const w of G) if (w.id >= 0 && w.soft !== 1) m = Math.min(m, Math.hypot(w.x - s.x, w.y - s.y, w.z - s.z) - w.size * V.well);
  return Math.min(V.top, Math.max(s.tow || 1, 1 + Math.max(0, m) / V.k));
}
/**
 * Keeping a formation together. The drive builds up with distance from a planet, so whoever is ahead would run away from
 * the rest: ships in formation have the drive of the one that leads (`tow`). The leader flies at IN_STEP of the pace all
 * of them could make, so the rest can keep up; not close to a planet, where a weak drive needs everything to climb out.
 */
const IN_STEP = 0.85;
/** A formation whose leader is lost, or can no longer steer, goes on under another: it used to follow the wreck off into space. */
function handOver(game) {
  let gone = null;
  for (const s of game.ships) {
    if (s.dead || !s.order || s.order.type !== 'form') continue;
    const L = shipById(game, s.order.lead);
    if (L && !L.dead && L.owner === s.owner && (L.at !== null || !L.order || !(L.out.drive > 0 || L.out.reactor > 0 || L.dv <= 0))) continue;
    (gone ||= new Map()).set(s.order.lead, [...(gone.get(s.order.lead) || []), s]);
  }
  if (!gone) return;
  for (const [id, list] of gone) {
    const L = shipById(game, id), ours = L && !L.dead && L.owner === list[0].owner, fit = list.filter((s) => s.out.drive <= 0 && s.out.reactor <= 0 && s.dv > 0);
    if (!fit.length) continue; // (nobody can steer: they drift together until something is mended)
    const heir = fit.reduce((a, b) => (b.st.accel < a.st.accel ? b : a)), place = heir.order;
    heir.order = ours && L.order.type !== 'form' ? { ...L.order } : place.then ? { ...place.then } : null;
    heir.tau = 0; heir.coast = false; heir.term = false;
    for (const x of list) if (x !== heir) x.order.lead = heir.id;
    if (ours) { L.order = { ...place, lead: heir.id }; L.tau = 0; L.coast = false; L.term = false; } // (mended, it catches up)
  }
}
/** True scale: a ship about to fly into the ground turns away from it on full drive, whatever its orders. */
function keepOff(game, s, t, G) {
  if (s.out.drive > 0 || s.out.reactor > 0 || s.dv <= 0) return;
  for (const w of G) {
    if (w.id < 0 || w.soft === 1) continue;
    const x = s.x - w.x, y = s.y - w.y, z = s.z - w.z, r = Math.hypot(x, y, z) || 1e-6, floor = w.size * 1.25;
    if (r > w.size * 8) continue;
    const v = velAt(game, game.bodies[w.id], t), vx = s.vx - v.x, vy = s.vy - v.y, vz = s.vz - v.z, sink = -(vx * x + vy * y + vz * z) / r;
    const vv = vx * vx + vy * vy + vz * vz, miss = Math.sqrt(Math.max(0, r * r - (sink * r) ** 2 / (vv || 1e-9))), A = s.st.accel * s.st.flash, alt = r - floor;
    if (alt > 0 && (sink <= 0 || miss > floor || sink * sink < 1.2 * A * alt)) continue;
    if (alt <= 0 && sink < -0.25) continue; // (already on its way up)
    s.tx = (x / r) * A; s.ty = (y / r) * A; s.tz = (z / r) * A; s.coast = false; s.phase = 'burn';
    return;
  }
}
function gather(game, G) {
  const all = starOf(game).vast; // (there anything may be chased, and has to be aimed at where it is before anyone moves)
  for (const s of game.ships) { s.tow = 0; s.was = all && s.at === null ? { t: game.time, x: s.x, y: s.y, z: s.z, vx: s.vx, vy: s.vy, vz: s.vz } : null; }
  for (const s of game.ships) {
    const L = s.at === null && s.order && s.order.type === 'form' ? shipById(game, s.order.lead) : null;
    if (!L || L.at !== null || L.owner !== s.owner || s.out.drive > 0 || s.out.reactor > 0 || s.dv <= 0) continue;
    const d = dist(s, L);
    if (d > 4000) continue; // (coming from another world: it catches up on its own)
    s.tow = push(game, L, G);
    L.was = { t: game.time, x: L.x, y: L.y, z: L.z, vx: L.vx, vy: L.vy, vz: L.vz }; // (before anyone moves: see guide)
  }
}
/** The League's lasers: how much harder its ships are pushed here (1: no help). Not in the shadow of anything: kept simple. */
export function beam(game, s, G) {
  const L = s.owner >= 0 && facOf(game, s.owner).push, h = L && game.homes[s.owner];
  if (!h || (h.stun || 0) > game.time || h.blockaded) return 1;
  const w = (G && G.find((g) => g.id === h.id)) || game.bp[h.id];
  return 1 + (L.most - 1) * Math.max(0, 1 - Math.hypot(w.x - s.x, w.y - s.y, w.z - s.z) / (L.reach * (starOf(game).vast ? 215 : starOf(game).spread)));
}
/** The same distance in plain drive: what the drive can do between here and a world `dd` away, added up along the way. */
const QUIET = 0.4; // how fast a Dark run coasts, against the most it could reach
function reachOf(V, dd, well) {
  if (dd <= well) return dd;
  const x = dd - well, X = V.k * (V.top - 1);
  return well + (x < X ? x + (x * x) / (2 * V.k) : X + (X * X) / (2 * V.k) + (x - X) * V.top);
}

/**
 * The autopilot: sets the ship's thrust (s.tx, ty, tz) for this instant.
 * It flies "rest to rest" in a frame that falls with the sun's pull and arrives
 * with the destination: accelerate toward it, coast at the profile's speed,
 * brake to match. Sun and planets in the way are steered round.
 */
function guide(game, s, t, G, lookup) {
  s.tx = s.ty = s.tz = 0;
  const o = s.order;
  if (s.out.drive > 0 || s.out.reactor > 0 || s.dv <= 0) { s.phase = 'adrift'; return; }
  if (!o) { s.phase = 'coast'; return; }
  const st = s.st;
  if (o.type === 'burn') {
    if (o.left <= 0) { s.order = null; s.phase = 'coast'; return; }
    const A = st.accel * st.flash * push(game, s, G);
    s.tx = o.x * A; s.ty = o.y * A; s.tz = o.z * A; s.phase = 'burn';
    return;
  }
  const prof = PROFILES[o.profile] || PROFILES.cruise;
  let A = Math.min((o.full && starOf(game).vast && push(game, s, G) < 1.5 ? o.full : o.amax) || 1, st.accel * prof.a * (o.profile === 'hard' ? st.flash : 1));
  // Where a white dwarf out-pulls a gentle burn, the drive runs full: it is that or fall in.
  if (starOf(game).heat && prof.a < 1 && s.x * s.x + s.z * s.z < starOf(game).gm / (PULL * A)) A = Math.min((o.amax || 1) / prof.a, st.accel);
  const VS = starOf(game).vast, lift = beam(game, s, G), boost = (VS ? push(game, s, G) : 1) * lift;
  let A0 = A, dock = null;
  // Docking at a moon or station: it swings round its planet about as hard as a gentle burn can turn, so the last stretch is flown on full drive.
  if (VS && s.term && o.type === 'orbit') { const b = game.bodies[o.body], p = posAt(game, b, t); if (b.parent !== null && Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z) < 400) { A = Math.max(A, st.accel); A0 = A; dock = b; } }
  A *= boost;
  const Ab = 0.7 * A;
  let cap = prof.cap * (o.profile === 'cruise' ? st.cruise || 1 : o.profile === 'dark' ? st.hush || 1 : 1) * (1 + 2.5 * (boost - 1)), brake = true, d0 = 0, skip = -2, tau = s.tau > 0 ? s.tau : 0;
  const quiet = VS && o.profile === 'dark' && (o.type === 'orbit' || o.type === 'attack' && o.mode !== 'pass');
  let foe = false;
  let P, V, ff = null; // ff: the thrust of a ship being matched, added to our own so we keep up with it
  // Everything is flown relative to the target as it is now: both ship and target
  // fall round the sun together, so that frame is close to a quiet one.
  const bodyRef = (b) => {
    const pl = planetOf(game, b);
    const w = G.find((g) => g.id === pl.id);
    const pp = w ? { x: w.x, y: w.y, z: w.z } : posAt(game, pl, t);
    const pv = velAt(game, pl, t);
    if (pl === b) { P = pp; V = pv; return; }
    // A moon or station: fly to where it will be round its planet when the ship
    // gets there; once close, chase the moon itself and match its orbit.
    const m0 = posAt(game, b, t);
    if (VS && !s.term) { if (Math.hypot(m0.x - s.x, m0.y - s.y, m0.z - s.z) < 500) s.term = true; else { P = m0; V = pv; return; } }
    if (!s.term && (tau < 30 || Math.hypot(m0.x - s.x, m0.y - s.y, m0.z - s.z) < 20)) s.term = true;
    if (s.term) { P = m0; V = velAt(game, b, t); return; }
    const m1 = posAt(game, b, t + tau), p1 = posAt(game, pl, t + tau);
    P = { x: pp.x + m1.x - p1.x, y: pp.y + m1.y - p1.y, z: pp.z + m1.z - p1.z };
    V = pv;
  };
  const offset = (q, side) => {
    const lx = P.x - s.x, lz = P.z - s.z, ll = Math.hypot(lx, lz) || 1;
    P = { x: P.x + (-lz / ll) * q * side, y: P.y, z: P.z + (lx / ll) * q * side };
  };
  const swung = o.via === STAR;
  if (swung && !o.done) return starPass(game, s, o, Math.min(o.amax || 1, st.accel * st.flash));
  if (o.type === 'orbit' && o.via != null && !o.done) {
    // A slingshot: aim to skim past the heavy world, cut the drive and let it bend the path.
    const vb = game.bodies[o.via];
    const now = G.find((g) => g.id === vb.id);
    const dn = Math.hypot(now.x - s.x, now.y - s.y, now.z - s.z);
    if (dn < vb.size * 4.5) { s.inSoi = true; s.phase = 'coast'; return; }
    if (s.inSoi) { o.done = true; s.inSoi = false; s.tau = 0; s.coast = false; s.term = false; return guide(game, s, t, G, lookup); }
    bodyRef(vb); offset(vb.size * 1.7 + 0.8, o.side);
    brake = false; skip = vb.id;
    if (cap === Infinity) cap = 1e9;
  } else if (o.type === 'orbit' || o.type === 'strike') {
    const b = game.bodies[o.body];
    if (!tau) { const p = posAt(game, b, t); tau = Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z) / 1.2 + 5; }
    bodyRef(b);
    skip = b.id;
    if (o.type === 'orbit') d0 = parkRadius(b);
    else { brake = false; offset(parkRadius(b) + 2, 1); if (cap === Infinity) cap = 1e9; } // a firing pass: skim it at speed
  } else if (o.type === 'attack') {
    const T = lookup(o.ship);
    if (!T) {
      // True scale: it is gone, but others of its side are here. Turn to the nearest, rather than drift out of the fight.
      const next = VS && s.seen && o.mode !== 'pass' && game.ships.reduce((a, q) => { if (q.dead || q.owner === s.owner || q.owner < 0 || !armed(q) || q.seen[s.owner] !== 2) return a; const m = Math.hypot(q.x - s.x, q.y - s.y, q.z - s.z); return m < a.m ? { m, q } : a; }, { m: HELD * 1.5, q: null }).q;
      if (next) { s.order = { ...o, ship: next.id, mode: 'match', d0: 3 }; s.tau = 0; } else s.order = null;
      s.phase = 'coast'; return;
    }
    foe = T.owner !== s.owner && T.owner >= 0 && armed(T); // (the main drive shuts down near it: brake in time)
    // Lost sight of it: hold course for a while in case it shows again.
    if (T.owner !== s.owner && !T.seen[s.owner]) { o.blind = (o.blind || 0) + 1; if (o.blind > 150) s.order = null; s.phase = 'coast'; return; }
    o.blind = 0;
    // (At true scale, where it was at this same moment: it may have been moved already in this step. A ship coming alongside stopped short by that much.)
    { const q = T.fix ? plotted(T, s.owner, t) : VS && T.was && T.was.t === t ? T.was : T; P = { x: q.x, y: q.y, z: q.z }; V = { x: q.vx, y: q.vy, z: q.vz }; }
    if (o.mode === 'pass') { brake = false; if (cap === Infinity) cap = 1e9; } else { d0 = o.mode === 'board' ? 1.2 : o.d0 || 3; if (T.at === null) ff = T; }
  } else if (o.type === 'form') {
    const Lq = lookup(o.lead);
    if (!Lq || Lq.owner !== s.owner) { s.order = o.then || null; s.tau = 0; s.phase = 'coast'; return; }
    // Where it is at this same moment: it may have been moved already in this step, and at speed that is 200 units.
    const Ld = Lq.was && Lq.was.t === t ? { ...Lq, ...Lq.was } : Lq;
    const sp = Math.hypot(Ld.vx, Ld.vz) || 1;
    const fx = Ld.vx / sp, fz = Ld.vz / sp;
    P = { x: Ld.x - fz * o.side - fx * o.back, y: Ld.y, z: Ld.z + fx * o.side - fz * o.back };
    V = { x: Ld.vx, y: Ld.vy, z: Ld.vz };
    // A place in the formation that would be inside a planet is moved out over it.
    if (VS) for (const w of G) if (w.id >= 0) { const x = P.x - w.x, y = P.y - w.y, z = P.z - w.z, m = Math.hypot(x, y, z) || 1e-6, up = w.size * 1.6 + 0.4; if (m < up) P = { x: w.x + (x / m) * up, y: w.y + (y / m) * up, z: w.z + (z / m) * up }; }
    if (Ld.at === null) ff = Ld;
    if (cap === Infinity) cap = 1e9;
  } else { s.order = null; return; }

  let climb = false;
  if (VS && o.type !== 'form') {
    // Still in a well that is not the one it is bound for: climb out of it first, going by the planet it is leaving.
    // (Going by the target's motion from the start, a gentle course spent itself matching a world half a system away.)
    const goal = o.type === 'attack' ? -2 : planetOf(game, game.bodies[o.body]).id;
    const near = G.reduce((a, w) => { if (w.id < 0 || !w.gm || w.id === goal) return a; const m = Math.hypot(w.x - s.x, w.y - s.y, w.z - s.z) - w.size * VS.well; return m < a.m ? { m, w } : a; }, { m: 40, w: null }).w;
    if (near && Math.hypot(P.x - s.x, P.y - s.y, P.z - s.z) > 400) { V = velAt(game, game.bodies[near.id], t); climb = true; }
    else cap += Math.hypot(V.x, V.y, V.z) * 1.5; // (worlds move fast here: a cruise has to be able to catch one)
  }
  let rx = P.x - s.x, ry = P.y - s.y, rz = P.z - s.z;
  const rvx = s.vx - V.x, rvy = s.vy - V.y, rvz = s.vz - V.z;
  const d = Math.hypot(rx, ry, rz) || 1e-6;
  const dd = Math.max(0, d - d0);
  // Dark at true scale: a burn, a long coast with the drive off, and a burn to stop. (The speed is set by the length of the trip, once.)
  if (quiet) {
    if (o.top === undefined) o.top = dd > 500 ? QUIET * (st.hush ? 1.15 : 1) * Math.sqrt(1.4 * A0 * reachOf(VS, dd / 2, 20)) : 0;
    if (o.top) cap = o.top;
  }
  // Steer round the sun and any planet in the way (whichever comes first along the line).
  let hit = null, hitT = 2, hitClear = 0, hx = 0, hz = 0;
  for (const w of G) {
    if (w.id === skip) continue;
    const wx = w.x - s.x, wy = w.y - s.y, wz = w.z - s.z;
    const tt = clamp((wx * rx + wy * ry + wz * rz) / (d * d), 0, 1);
    if ((VS ? tt * d < 0.3 : tt < 0.02) || tt >= hitT) continue; // (2% of a trip at true scale is the whole neighbourhood)
    const ox = rx * tt - wx, oy = ry * tt - wy, oz = rz * tt - wz;
    // (Keep far enough from the sun that the drive can still out-pull it.)
    const clear = w.id === -1 ? Math.max(w.clear, Math.sqrt(w.gm / (0.55 * (VS ? A0 * VS.top : A)))) : w.clear;
    if (Math.hypot(ox, oy, oz) >= clear) continue;
    hit = w; hitT = tt; hitClear = clear; hx = ox; hz = oz;
  }
  if (hit) {
    // Pass on one side and stick with it (or the ship would dither as the line swings across).
    const px = -rz / d, pz = rx / d;
    if (!s.av || s.avId !== hit.id) { s.avId = hit.id; s.av = hx * px + hz * pz >= 0 ? 1 : -1; }
    const k = hitClear * 1.3 * s.av;
    const tx = rx / d, ty = ry / d, tz = rz / d;
    rx = hit.x - s.x + px * k; ry = hit.y - s.y; rz = hit.z - s.z + pz * k;
    // At that point, go on toward the target: a ship that only made for the point stopped there, and hung over the planet for minutes.
    if (VS) { const on = hitClear * 1.6 * clamp(1.3 - Math.hypot(rx, ry, rz) / hitClear, 0, 1); rx += tx * on; ry += ty * on; rz += tz * on; }
  } else s.av = 0;
  const rl = Math.hypot(rx, ry, rz) || 1e-6;
  const ux = rx / rl, uy = ry / rl, uz = rz / rl;
  const c = rvx * ux + rvy * uy + rvz * uz; // speed along the line to the target
  if (swung) cap = Math.max(cap, c); // (keep what the star gave, until it is time to brake)
  // True scale: brake for what the drive will be able to do on the way in, not for what it can do here.
  const way = !VS ? dd : foe ? Math.min(dd, HELD + 4) + Math.max(0, dd - HELD - 4) * Math.min(boost, push(game, P, G)) : o.type === 'orbit' || o.type === 'strike' ? reachOf(VS, dd, planetOf(game, game.bodies[o.body]).size * VS.well) : dd * Math.min(boost, push(game, P, G));
  const Al = lift > 1 ? Ab / Math.max(1, lift / beam(game, { owner: s.owner, x: P.x, y: P.y, z: P.z }, G)) : Ab; // (brake for the push there is where it is going)
  let sdes = brake && !climb ? Math.min(cap, VS ? Math.sqrt(1.4 * A0 * way) : Math.sqrt(2 * Al * dd)) : Math.min(cap, c + A * 4);
  // Coming alongside at true scale: close the last few lengths, or it coasts just outside boarding range.
  const last = VS && o.type === 'attack' && brake && !climb && d0 < 2 && dd > 0.4 && dd < 12;
  if (last) sdes = Math.max(sdes, Math.min(0.4, dd * 0.4));
  const ex = ux * sdes - rvx, ey = uy * sdes - rvy, ez = uz * sdes - rvz;
  if (starOf(game).heat && shunStar(game, s, st.accel * st.flash)) return;
  const e = Math.hypot(ex, ey, ez);
  const lat = Math.hypot(rvx - ux * c, rvy - uy * c, rvz - uz * c);
  const over = c - sdes;
  if (over <= 0.02) {
    if (s.coast) { if (sdes - c > 0.3 * Math.min(sdes, 2) + 0.08 || lat > prof.lat) s.coast = false; }
    else if (sdes - c < 0.04 && lat < prof.lat * 0.3) s.coast = true;
  } else s.coast = false;
  if (last) s.coast = false;
  // (On the long coast the drive stays off until it is well off its line, then puts that right in one short burn.)
  if (quiet && o.top && sdes >= cap) s.coast = s.coast ? e < cap * 0.05 : e < cap * 0.008;
  s.tau = clamp(tgo(dd, c, A, Ab, cap, brake), 0.4, 900);
  if (s.coast && !(ff && ff.burn) && !dock) { s.phase = 'coast'; return; }
  const a = Math.min(A, e / 1.2);
  if (e > 1e-6) { s.tx = (ex / e) * a; s.ty = (ey / e) * a; s.tz = (ez / e) * a; }
  if (dock) { // (turn with it)
    const p = velAt(game, dock, t - 1), q = velAt(game, dock, t + 1);
    s.tx += (q.x - p.x) / 2; s.ty += (q.y - p.y) / 2; s.tz += (q.z - p.z) / 2;
    const m = Math.hypot(s.tx, s.ty, s.tz), top = st.accel * st.flash * boost;
    if (m > top) { s.tx *= top / m; s.ty *= top / m; s.tz *= top / m; }
  }
  if (ff && ff.burn) {
    s.tx += ff.tx; s.ty += ff.ty; s.tz += ff.tz;
    const m = Math.hypot(s.tx, s.ty, s.tz), top = st.accel * st.flash * boost;
    if (m > top) { s.tx *= top / m; s.ty *= top / m; s.tz *= top / m; }
  }
  s.phase = over > 0.02 ? 'brake' : 'burn';
}


/**
 * Keep an ordinary course clear of a white dwarf. A ship falling on a path that comes too close burns sideways until it
 * would miss, then along its path as it goes by, and steers for its target again once it is well out on the other side.
 * (The pull is too strong to steer round late, as the ordinary autopilot does with worlds.)
 */
function shunStar(game, s, A) {
  const { gm } = starOf(game), r = Math.hypot(s.x, s.y, s.z), out = (s.x * s.vx + s.y * s.vy + s.z * s.vz) / r;
  if (r > 350 || (r > SHUN_OUT && out >= 0)) { s.shun = false; return false; }
  const vx = s.vx - (s.x / r) * out, vy = s.vy - (s.y / r) * out, vz = s.vz - (s.z / r) * out, v = Math.hypot(vx, vy, vz);
  const h2 = (r * v) ** 2, E = (out * out + v * v) / 2 - gm / r, near = h2 / (gm * (1 + Math.sqrt(Math.max(0, 1 + (2 * E * h2) / (gm * gm))))); // the closest it would come
  if (near < SHUN_IN) s.shun = true;
  if (!s.shun) return false;
  s.coast = false; s.phase = 'burn';
  if (near < SHUN_IN && out < 0) {
    const k = v > 1e-3 ? A / v : 0;
    s.tx = k ? vx * k : (-s.z / r) * A; s.ty = k ? vy * k : 0; s.tz = k ? vz * k : (s.x / r) * A;
  } else if (r < SHUN_OUT) {
    const w = A / (Math.hypot(s.vx, s.vy, s.vz) || 1);
    s.tx = s.vx * w; s.ty = s.vy * w; s.tz = s.vz * w;
  } else s.phase = 'coast';
  return true;
}
const SHUN_IN = 30, SHUN_OUT = 120; // the closest an ordinary course may come, and where it goes back to steering

const PULL = 0.55;
/** The star, as something to swing past (`via`). */
export const STAR = -1;
/**
 * A pass close by the star (white dwarf). The ship drops onto a path that will miss the star by `pass.q`, falls, and
 * burns as it goes by, where it is fastest and a burn gains the most. After that the ordinary autopilot takes over.
 */
function starPass(game, s, o, A) {
  const gm = starOf(game).gm, { q, v } = o.pass;
  const r = Math.hypot(s.x, s.y, s.z), out = (s.x * s.vx + s.y * s.vy + s.z * s.vz) / r;
  if (r < q * 3 && out >= 0) o.past = true;
  if (o.past) {
    if (r > PASS_BURN) {
      o.done = true; s.tau = 0; s.coast = false; s.term = false; s.phase = 'coast';
      // Ships that went by together form up again on the other side.
      const Ld = o.lead != null ? shipById(game, o.lead) : null;
      if (Ld && Ld.at === null && Ld.order && Ld.order.via === STAR) { const { lead, slot, ...rest } = o; s.order = { type: 'form', lead, profile: 'hard', then: rest, ...slot }; }
      return;
    }
    const w = Math.hypot(s.vx, s.vy, s.vz) || 1;
    s.tx = (s.vx / w) * A; s.ty = (s.vy / w) * A; s.tz = (s.vz / w) * A; s.phase = 'burn';
    return;
  }
  // The velocity that falls to `q` from here, arriving with speed `v` to spare.
  const speed = Math.sqrt(v * v + (2 * gm) / r), across = (q * Math.sqrt(v * v + (2 * gm) / q)) / r, inward = Math.sqrt(Math.max(0, speed * speed - across * across));
  const l = Math.hypot(s.x, s.z) || 1, tx = (-s.z / l) * o.side, tz = (s.x / l) * o.side;
  const ex = (-s.x / r) * inward + tx * across - s.vx, ey = (-s.y / r) * inward - s.vy, ez = (-s.z / r) * inward + tz * across - s.vz, e = Math.hypot(ex, ey, ez);
  s.tau = r / speed;
  if (s.coast ? e < 0.06 : e < 0.015) { s.coast = true; s.phase = 'coast'; return; }
  s.coast = false;
  const a = Math.min(A, e / 1.2);
  s.tx = (ex / e) * a; s.ty = (ey / e) * a; s.tz = (ez / e) * a; s.phase = 'burn';
}
const PASS_BURN = 60; // how far out the burn past the star goes on
const PASS_WIDE = 75; // the widest pass worth calling one
/** The best way past the star to a world, flown forward like any other route, or null when it is no better than the ordinary ones. */
function starRoute(game, ship, target, amax, tank, hull, hard, cruise, last) {
  if (ship.at !== null && planetOf(game, game.bodies[ship.at]) === planetOf(game, target)) return null;
  const fly = (o, h) => {
    const order = { type: 'orbit', body: target.id, profile: 'cruise', via: STAR, side: o.side, pass: o.pass, amax };
    const r = dryRun(game, ship, order, { maxT: hard.time * 1.6 + 60, h });
    // Time and fuel against a hard burn; heat counts against it, and a pass that would cost a third of a hull is out.
    return { ...r, side: o.side, pass: o.pass, score: !r.ok || r.scorch > hull / 3 ? Infinity : r.time / hard.time + r.dv / hard.dv + (r.scorch / hull) * 2 };
  };
  let starts = last ? [last] : [];
  if (!last) {
    const rough = starPasses(game, ship, target, amax);
    // (Round numbers as well: the sums above know nothing of the planets or of the ship's own turn at the end.)
    for (const side of [1, -1]) for (const [q, v] of [[16, 1.8], [22, 3], [45, 3], [70, 3], [70, 4.2]]) rough.push({ side, pass: { q, v } });
    // The three most promising from a rough flight are flown again with care.
    starts = rough.map((o) => fly(o, 4)).filter((r) => r.score < 2.2).sort((a, b) => a.score - b.score).slice(0, 3);
  }
  let best = null;
  for (const { side, pass } of starts) for (const k of [1, 0.85, 1.18]) {
    const r = fly({ side, pass: { v: pass.v, q: Math.round(clamp(pass.q * k, starOf(game).heat * 0.8, PASS_WIDE * 1.2) * 100) / 100 } }, 1.5);
    if (r.score < (best ? best.score : 1.85)) best = r;
  }
  if (!best || (cruise.reach && best.time > cruise.time * 0.9)) return null;
  return { key: 'star', profile: 'cruise', via: STAR, side: best.side, pass: best.pass, time: best.time, dv: best.dv, scorch: best.scorch, ok: best.dv <= tank, reach: true, path: best.path };
}
/** The passes that would throw a ship towards a world: for a few falling speeds, how close to go so the path bends the right way. */
function starPasses(game, ship, target, A) {
  const star = starOf(game), gm = star.gm, out = [];
  const r1 = Math.hypot(ship.x, ship.z), a1 = Math.atan2(ship.z, ship.x);
  const swing = (r, q, v2) => { const e = 1 + (q * v2) / gm; return Math.acos(clamp(((q * (1 + e)) / r - 1) / e, -1, 1)); }; // the angle round the star between r and the closest point
  const timeTo = (r, q, v2) => { let t = 0; const h2 = q * q * (v2 + (2 * gm) / q), N = 24; for (let i = 0; i < N; i++) { const x = q + (r - q) * ((i + 0.5) / N) ** 2, dx = ((r - q) * (2 * i + 1)) / (N * N); t += dx / Math.sqrt(Math.max(0.02, v2 + (2 * gm) / x - h2 / (x * x))); } return t; };
  for (const v of [1.8, 3, 4.2]) for (const side of [1, -1]) {
    let q = 20, ok = false;
    for (let k = 0, T = 200; k < 3; k++) {
      const p = posAt(game, target, game.time + T), r2 = Math.hypot(p.x, p.z);
      const want = (((Math.atan2(p.z, p.x) - a1) * side) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const after = (x) => { const vp = Math.sqrt(v * v + (2 * gm) / x); return (vp + (A * PASS_BURN * 0.8) / vp) ** 2 - (2 * gm) / x; };
      let lo = star.heat * 0.8, hi = Math.min(PASS_WIDE, r1 * 0.6, r2 * 0.6);
      const f = (x) => swing(r1, x, v * v) + swing(r2, x, after(x)) - want;
      ok = f(lo) > 0 && f(hi) < 0;
      if (!ok && f(hi) >= 0 && f(hi) < 0.6) { q = hi; ok = true; break; } // (a little wide of it: the autopilot makes up the rest)
      if (!ok) break;
      for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
      q = lo;
      T = timeTo(r1, q, v * v) + timeTo(r2, q, after(q)) + (v / A) * 0.7;
    }
    if (ok) out.push({ side, pass: { q: Math.round(q * 100) / 100, v } });
  }
  return out;
}

/** Where another ship will be at time t if it carries on as it is: what a plan chases. (Chasing where it is now drew circles all over the map.) */
function aheadOf(game, owner) {
  const t0 = game.time, seen = new Map();
  return (id, t) => {
    let m = seen.get(id);
    if (m === undefined) { const T = shipById(game, id); m = T ? { ...T, ...(T.fix ? (({ x, y, z, vx, vy, vz }) => ({ x, y, z, vx, vy, vz }))(plotted(T, owner, t0)) : {}), fix: null, was: null } : null; if (m) m.from = { x: m.x, y: m.y, z: m.z, vx: m.vx, vy: m.vy, vz: m.vz }; seen.set(id, m); }
    if (!m) return null;
    const q = m.from, dt = t - t0;
    if (m.at !== null) { const b = game.bodies[m.at], p = posAt(game, b, t), p0 = game.bp[m.at], v = velAt(game, b, t); m.x = q.x - p0.x + p.x; m.y = q.y - p0.y + p.y; m.z = q.z - p0.z + p.z; m.vx = v.x; m.vy = v.y; m.vz = v.z; } // (in port: it goes round with its world)
    else { m.x = q.x + q.vx * dt; m.y = q.y + q.vy * dt; m.z = q.z + q.vz * dt; }
    return m;
  };
}
/** The rest of a ship's flight as ordered: its course, and when it gets there (null when it is bound nowhere). A ship in formation has its leader's. */
export function flight(game, s) {
  if (s.at !== null) return null;
  if (s.order && s.order.type === 'form') { const L = shipById(game, s.order.lead); if (!L || L.at !== null || L.order?.type === 'form') return null; s = L; }
  const o = s.order;
  if (!o || o.type === 'burn') { const r = dryRun(game, s, o || { type: 'burn', x: 1, y: 0, z: 0, left: 0 }, { maxT: 700, h: 3, every: 2, coast: 600 }); return { path: r.path, time: null }; }
  const ahead = aheadOf(game, s.owner), T = o.type === 'attack' ? o.ship : null;
  if (T !== null && !ahead(T, game.time)) return null;
  const until = T === null ? null : (q, t) => { const g = ahead(T, t); return Math.hypot(g.x - q.x, g.y - q.y, g.z - q.z) < 6 && (o.mode === 'pass' || Math.hypot(g.vx - q.vx, g.vy - q.vy, g.vz - q.vz) < 0.6); };
  const r = dryRun(game, s, o, { maxT: 3000, h: 2, every: 3, lookupAt: ahead, until });
  return { path: r.path, time: r.ok ? r.time : null };
}

/** Move one ship on by h seconds: autopilot, thrust, gravity, arrival. */
export function advance(game, s, t, h, G, lookup) {
  const star = starOf(game);
  if (star.heat) {
    // Close to a white dwarf the pull changes fast: smaller steps, the same ones for the plan and for the flight.
    const r = Math.max(star.r, Math.hypot(s.x, s.y, s.z)), n = r < 120 ? Math.min(40, Math.ceil(h / (0.04 * Math.sqrt((r * r * r) / star.gm)))) : 1;
    for (let i = 0; i < n && s.at === null; i++) fly(game, s, t + (h * i) / n, h / n, G, lookup);
    if (r < star.heat) s.scorch = (s.scorch || 0) + star.burn * (star.heat / r - 1) * h;
  } else if (star.vast) {
    // Fast and far: steps short against the distance left to the nearest planet, the worlds placed afresh for each.
    let d = Infinity;
    for (const w of G) if (w.id >= 0 && w.gm) d = Math.min(d, Math.hypot(w.x - s.x, w.y - s.y, w.z - s.z));
    const n = Math.min(8, Math.max(d < 260 ? Math.ceil(h / 0.4) : 1, Math.ceil((h * Math.hypot(s.vx, s.vy, s.vz)) / (0.1 * d + 4))));
    for (let i = 0; i < n && s.at === null; i++) fly(game, s, t + (h * i) / n, h / n, i ? wells(game, t + (h * i) / n) : G, lookup);
  } else fly(game, s, t, h, G, lookup);
}
function fly(game, s, t, h, G, lookup) {
  guide(game, s, t, G, lookup);
  if (starOf(game).vast && !(s.order && (s.order.type === 'strike' || s.order.type === 'burn' || (s.order.via != null && !s.order.done)))) keepOff(game, s, t, G);
  let a = Math.hypot(s.tx, s.ty, s.tz);
  if (s.order && s.order.type === 'burn') s.order.left -= h;
  const V = starOf(game).vast, use = a > 0 ? (V ? V.fuel / push(game, s, G) : 1) / beam(game, s, G) : 1; // (the main drive is as thrifty as it is strong)
  if (a * h * use > s.dv) { const k = s.dv / (a * h * use); s.tx *= k; s.ty *= k; s.tz *= k; a *= k; }
  s.dv -= a * h * use;
  if (s.dv < 1e-6) s.dv = 0;
  s.burn = a > 0.004 ? 1 : 0;
  let gx = 0, gy = 0, gz = 0;
  const o = s.order;
  const final = o && (o.type === 'orbit' || o.type === 'strike') && (o.via == null || o.done) ? planetOf(game, game.bodies[o.body]).id : -2;
  for (const w of G) {
    if (w.id === final || w.id === s.depart) {
      if (w.id === s.depart && Math.hypot(w.x - s.x, w.y - s.y, w.z - s.z) > (V ? w.size * V.well + 40 : (w.hollow || 1) * 2)) s.depart = undefined;
      continue;
    }
    const dx = w.x - s.x, dy = w.y - s.y, dz = w.z - s.z;
    const dr = Math.hypot(dx, dy, dz);
    // Close in to a planet is thruster work, not modelled, unless the ship is there to slingshot.
    if (w.id >= 0 && dr < w.hollow && !(o && o.via === w.id && !o.done)) continue;
    const r = Math.max(w.soft, dr);
    const f = w.gm / (r * r * r);
    gx += dx * f; gy += dy * f; gz += dz * f;
  }
  s.vx += (s.tx + gx) * h; s.vy += (s.ty + gy) * h; s.vz += (s.tz + gz) * h;
  s.x += s.vx * h; s.y += s.vy * h; s.z += s.vz * h;
  for (const w of G) {
    if (w.id < 0 || !w.size) continue;
    // (At true scale a planet moves several of its own widths in a second: where it is now, not where it was before this step.)
    const go = V && Math.hypot(w.x - s.x, w.y - s.y, w.z - s.z) < 60 ? velAt(game, game.bodies[w.id], t) : null, X = w.x + (go ? go.x * h : 0), Y = w.y + (go ? go.y * h : 0), Z = w.z + (go ? go.z * h : 0);
    const dx = s.x - X, dy = s.y - Y, dz = s.z - Z, dr = Math.hypot(dx, dy, dz);
    if (dr < w.size * 1.05) {
      const k = (w.size * 1.05) / (dr || 1); s.x = X + dx * k; s.y = Y + dy * k; s.z = Z + dz * k;
      // It skims past: lose the speed that carries it into the world (measured against the world's own motion),
      // keep the rest. Without this a ship with its drive out kept its inward speed and jittered on the surface.
      const wv = velAt(game, game.bodies[w.id], t), nx = dx / (dr || 1), ny = dy / (dr || 1), nz = dz / (dr || 1);
      const vn = (s.vx - wv.x) * nx + (s.vy - wv.y) * ny + (s.vz - wv.z) * nz;
      if (vn < 0) { s.vx -= nx * vn; s.vy -= ny * vn; s.vz -= nz * vn; }
    }
  }
  // Never inside the sun.
  const rs = Math.hypot(s.x, s.y, s.z);
  if (rs < starOf(game).r * 1.3) { const k = (starOf(game).r * 1.3) / (rs || 1); s.x *= k; s.y *= k; s.z *= k; }
  if (o && o.type === 'orbit' && (o.via == null || o.done)) {
    const b = game.bodies[o.body];
    const p = posAt(game, b, t + h), v = velAt(game, b, t + h);
    const dp = Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z), R = parkRadius(b);
    const rv = Math.hypot(v.x - s.vx, v.y - s.vy, v.z - s.vz);
    if (dp < R + 0.7 && rv < 0.45) {
      s.at = b.id; { const o = parkOf(s), dx = s.x - p.x, dy = s.y - p.y, dz = s.z - p.z; s.ph = Math.atan2(dx * o.vx + dy * o.vy + dz * o.vz, dx * o.ux + dz * o.uz); } s.ready = game.time + RULES.turnaround;
      s.order = null; s.depart = undefined; s.burn = 0; s.tx = s.ty = s.tz = 0; s.phase = 'orbit'; s.arrived = true;
    }
  } else if (o && o.type === 'strike') {
    const p = posAt(game, game.bodies[o.body], t + h);
    const dp = Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z);
    if (o.near === undefined || dp < o.near) o.near = dp;
    else if (dp > o.near + 25) { s.order = null; s.coast = false; }
  } else if (o && o.type === 'attack' && o.mode === 'pass') {
    const T = lookup(o.ship);
    if (T) {
      const dp = Math.hypot(T.x - s.x, T.y - s.y, T.z - s.z);
      if (o.near === undefined || dp < o.near) o.near = dp;
      else if (dp > o.near + 12) { s.order = null; s.coast = false; }
    }
  }
}

/**
 * Fly an order forward without touching the game: how long it takes, how much
 * fuel it burns, and the path, for the route panel and the AI.
 */
export function dryRun(game, s0, order, { maxT = 2400, h = 1.5, every = 4, coast = 0, lookupAt = null, until = null } = {}) {
  const s = {
    id: s0.id, owner: s0.owner, x: s0.x, y: s0.y, z: s0.z, vx: s0.vx, vy: s0.vy, vz: s0.vz, tx: 0, ty: 0, tz: 0,
    st: s0.st, out: { drive: 0, reactor: 0 }, dv: 1e9, order: { ...order }, at: null, tau: 0, scorch: 0, coast: false, inSoi: false, term: s0.at === null && !!s0.term && s0.order === order, av: 0,
    depart: s0.at !== null ? planetOf(game, game.bodies[s0.at]).id : s0.depart,
  };
  let t = game.time, used = 0, k = 0;
  const lookup = lookupAt ? (id) => lookupAt(id, t) : (id) => shipById(game, id);
  const path = [{ x: s.x, y: s.y, z: s.z }];
  while (t - game.time < maxT) {
    const G = wells(game, t);
    const before = s.dv;
    advance(game, s, t, h, G, lookup);
    used += before - s.dv;
    t += h;
    if (++k % every === 0) path.push({ x: s.x, y: s.y, z: s.z });
    if (s.at !== null) break;
    if (until && until(s, t)) { s.caught = true; break; }
    if (!s.order && (coast -= h) <= 0) break;
  }
  path.push({ x: s.x, y: s.y, z: s.z });
  return { time: t - game.time, dv: used, scorch: s.scorch, scraped: !!s.scraped, ok: until ? !!s.caught : s.at !== null || order.type !== 'orbit', path, end: { x: s.x, y: s.y, z: s.z } };
}

/**
 * The ways to catch a ship: hard burn, cruise or dark, with the time and fuel to come alongside it,
 * reckoned as if it keeps its present course. Each: { key, profile, time, dv, ok }.
 */
export function intercepts(game, ids, shipId) {
  const list = game.ships.filter((s) => ids.includes(s.id));
  const T = shipById(game, shipId);
  if (!list.length || !T) return [];
  const lead = list.reduce((a, b) => (b.st.accel < a.st.accel ? b : a));
  const tank = Math.min(...list.map((s) => s.dv));
  const lookupAt = aheadOf(game, list[0].owner);
  const until = (s, t) => { const g = lookupAt(T.id, t); return Math.hypot(g.x - s.x, g.y - s.y, g.z - s.z) < 6 && Math.hypot(g.vx - s.vx, g.vy - s.vy, g.vz - s.vz) < 0.6; };
  return ['hard', 'cruise', 'dark'].map((profile) => {
    const amax = Math.min(...list.map((s) => s.st.accel * PROFILES[profile].a * (profile === 'hard' ? s.st.flash : 1)));
    const r = dryRun(game, lead, { type: 'attack', ship: T.id, mode: 'match', d0: 3, profile, amax }, { maxT: 3000, lookupAt, until });
    return { key: profile, profile, time: r.time, dv: r.dv, ok: r.ok && r.dv <= tank, reach: r.ok };
  });
}

/**
 * The ways to reach a world: hard burn, cruise, dark, and a slingshot past a
 * heavy world when one saves fuel. Each: { key, profile, via, side, time, dv, ok, path }.
 * `last` saves work when asking again for the same trip: the pass by the star found before (only checked and nudged),
 * or null to leave the star out.
 */
export function routes(game, ids, bodyId, last) {
  const list = game.ships.filter((s) => ids.includes(s.id));
  if (!list.length) return [];
  const lead = list.reduce((a, b) => (b.st.accel < a.st.accel ? b : a));
  const tank = Math.min(...list.map((s) => s.dv));
  const out = [];
  const amaxOf = (p) => Math.min(...list.map((s) => s.st.accel * PROFILES[p].a * (p === 'hard' ? s.st.flash : 1)));
  const inStep = list.length > 1 && starOf(game).vast && !list.some((s) => s.shape === 'loose') ? IN_STEP : 1;
  for (const profile of ['hard', 'cruise', 'dark']) {
    const r = dryRun(game, lead, { type: 'orbit', body: bodyId, profile, amax: amaxOf(profile) * inStep, full: amaxOf(profile) });
    out.push({ key: profile, profile, time: r.time, dv: r.dv, ok: r.ok && r.dv <= tank, reach: r.ok, path: r.path });
  }
  // Slingshots: any heavy world roughly on the way, either side, flown at cruise.
  const target = game.bodies[bodyId];
  const here = lead, there = posAt(game, target, game.time + out[1].time);
  const span = Math.hypot(there.x - here.x, there.z - here.z);
  let best = null;
  for (const b of game.planets) {
    if (starOf(game).vast || b.gm < 1.5 || b.id === planetOf(game, target).id || (lead.at !== null && planetOf(game, game.bodies[lead.at]).id === b.id)) continue;
    const p = posAt(game, b, game.time + out[1].time * 0.5);
    if (Math.hypot(p.x - here.x, p.z - here.z) + Math.hypot(p.x - there.x, p.z - there.z) > span * 1.9 + 60) continue;
    for (const side of [1, -1]) {
      const r = dryRun(game, lead, { type: 'orbit', body: bodyId, profile: 'cruise', via: b.id, side, amax: amaxOf('cruise') }, { maxT: 3000 });
      if (r.ok && (!best || r.dv < best.dv)) best = { key: 'sling', profile: 'cruise', via: b.id, side, time: r.time, dv: r.dv, ok: r.dv <= tank, reach: true, path: r.path };
    }
  }
  if (best && best.dv < out[1].dv * 0.93) out.push(best);
  if (starOf(game).heat && last !== null) { const r = starRoute(game, lead, target, amaxOf('hard'), tank, Math.min(...list.map((s) => s.hull)), out[0], out[1], last); if (r) out.push(r); }
  // Now and then the cruise plan is a poor one and dark beats it on time as well as fuel: then cruise is not worth offering.
  if (out[2].reach && out[1].reach && out[2].time < out[1].time) out.splice(1, 1);
  return out;
}

// ---- Flares and dust ---------------------------------------------------------------

/** The flare after number `n`, worked out from the seed alone so everyone gets the same forecast. */
function nextFlare(seed, F, n, after) {
  const r = rng((seed ^ 0x51ab7e) + n * 7919), t0 = Math.round((after + F.gap[0] + r() * (F.gap[1] - F.gap[0])) / DAY) * DAY;
  return { n, t0, t1: t0 + F.last, told: false, on: false };
}
export const flaring = (game) => !!game.flare && game.time >= game.flare.t0 && game.time < game.flare.t1;
/** Is there a flare at any time in the next `span` seconds? */
export const flareWithin = (game, span) => !!game.flare && game.time + span >= game.flare.t0 && game.time < game.flare.t1;
/** Out of shelter during a flare: in flight, not in orbit. */
export const exposed = (game, s) => s.at === null && flaring(game);
export const inDust = (game, p) => { if (!game.lanes) return false; const r = Math.hypot(p.x, p.z); return game.lanes.some((l) => r > l.r0 && r < l.r1); };
/** How far a ship sees, and how far off it is seen, against normal (1): what the flare or the dust leaves it. */
export const sightOf = (game, s) => (exposed(game, s) && !knows(game, s.owner, 'filters') ? starOf(game).flare.sight : 1) * (inDust(game, s) && !knows(game, s.owner, 'radar') ? starOf(game).dust : 1);
export const showsOf = (game, s) => (inDust(game, s) ? (knows(game, s.owner, 'baffles') ? BAFFLED : starOf(game).dust) : 1);
/** The same for a world's sensors. */
export const worldVeil = (game, b, p) => (inDust(game, p) && !knows(game, b.owner, 'radar') ? starOf(game).dust : 1);
function stepFlares(game) {
  const f = game.flare, F = starOf(game).flare;
  if (!f || !F) return;
  if (!f.told && game.time >= f.t0 - F.warn) { f.told = true; note(game, { type: 'flare', what: 'soon' }); }
  if (!f.on && game.time >= f.t0) { f.on = true; note(game, { type: 'flare', what: 'on' }); }
  if (game.time >= f.t1) { game.flare = nextFlare(game.seed, F, f.n + 1, f.t1); note(game, { type: 'flare', what: 'off' }); }
}

// ---- Seeing ---------------------------------------------------------------------------

/** Is the straight line a to b blocked by the sun, a planet or a moon? (skipA/skipB: bodies the two ends orbit.) */
export function blocked(game, a, b, skipA = -1, skipB = -1) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  const L2 = dx * dx + dy * dy + dz * dz;
  if (L2 < 1e-6) return false;
  const hit = (cx, cy, cz, r) => {
    const tt = clamp(((cx - a.x) * dx + (cy - a.y) * dy + (cz - a.z) * dz) / L2, 0, 1);
    const px = a.x + dx * tt - cx, py = a.y + dy * tt - cy, pz = a.z + dz * tt - cz;
    return px * px + py * py + pz * pz < r * r;
  };
  if (hit(0, 0, 0, starOf(game).r)) return true;
  for (const w of game.blockers) {
    if (w.id === skipA || w.id === skipB) continue;
    const p = game.bp[w.id];
    if (hit(p.x, p.y, p.z, w.size)) return true;
  }
  return false;
}

/** Who sees what: each ship's `seen[owner]` becomes 0 (hidden), 1 (a contact) or 2 (identified). */
function detect(game) {
  const eyes = Array.from({ length: game.players }, () => []), V = starOf(game).vast, wide = V ? V.ident : 1;
  for (const s of game.ships) {
    if (s.owner < 0 || s.out.sensors > 0 || s.out.reactor > 0) continue;
    const k = sightOf(game, s);
    eyes[s.owner].push({ x: s.x, y: s.y, z: s.z, cold: s.st.cold * k * wide, ident: s.st.ident * k * wide, skip: s.at ?? -1, near: k < 1 });
  }
  for (const b of game.bodies) {
    if (b.owner < 0) continue;
    const p = game.bp[b.id];
    eyes[b.owner].push({ x: p.x, y: p.y, z: p.z, cold: RULES.cold * wide * worldSight(b, game), ident: RULES.ident * wide * worldSight(b, game) * (b.trait === 'listening' ? 6 : 1), skip: b.id, near: false });
    { const k = worldVeil(game, b, p); if (k < 1) { const e = eyes[b.owner][eyes[b.owner].length - 1]; e.cold *= k; e.ident *= k; e.near = true; } }
  }
  // Sensor arrays: a wide look round, and a close look at whatever each is turned on.
  for (const b of game.bodies) {
    if (b.owner < 0 || !levelOf(b, 'array') || (b.stun || 0) > game.time) continue;
    const p = game.bp[b.id], k = worldVeil(game, b, p), R = arrayReach(game, b) * k;
    eyes[b.owner].push({ x: p.x, y: p.y, z: p.z, cold: R * RULES.arrayCold, ident: R, skip: b.id, near: k < 1 });
    for (const w of aimed(b)) if (w.at <= game.time) { const q = game.bp[w.id]; eyes[b.owner].push({ x: q.x, y: q.y, z: q.z, cold: RULES.cold * RULES.worldSensor * wide, ident: 0, skip: w.id, near: true, clear: true }); }
  }
  // An agent is a pair of eyes on the world she is on.
  for (const a of game.agents) {
    if (a.at > game.time || a.fed) continue; // (one that is being fed sees what it is shown)
    const p = game.bp[a.body];
    eyes[a.owner].push({ x: p.x, y: p.y, z: p.z, cold: RULES.cold * RULES.worldSensor, ident: RULES.ident * RULES.worldSensor, skip: a.body });
  }
  const cipher = Array.from({ length: game.players }, (_, o) => knows(game, o, 'cipher'));
  const all = Array.from({ length: game.players }, (_, o) => !!megaOf(game, o, 'ansible'));
  const dark = Array.from({ length: game.players }, (_, o) => blackedOut(game, o));
  // True scale: a warship with an enemy warship close by keeps its main drive shut down.
  if (V) for (const s of game.ships) s.held = !s.st.civil && s.at === null && game.ships.some((T) => T.owner !== s.owner && T.owner >= 0 && armed(T) && s.seen[T.owner] > 0 && Math.abs(T.x - s.x) < HELD && Math.hypot(T.x - s.x, T.y - s.y, T.z - s.z) < HELD);
  for (const s of game.ships) {
    const hot = s.lit > game.time || (s.burn && !(s.st.coldDark && s.order && s.order.profile === 'dark'));
    const lit = hot;
    // In dust, or in open space during a flare, a burning drive shows only close to, not across the system.
    const veil = showsOf(game, s), hid = veil < 1 || exposed(game, s);
    for (let o = 0; o < game.players; o++) {
      if (o === s.owner || (s.beacon && game.alive[o])) { s.seen[o] = 2; continue; } // (a beacon is known to all)
      if (!game.alive[o]) { s.seen[o] = 0; continue; }
      if (s.owner >= 0 && dark[s.owner] && !s.st.civil) { s.seen[o] = 0; continue; } // blackout
      let far = Infinity;
      let lv = all[o] ? 2 : 0; // (an ansible array sees everything)
      for (const e of lv ? [] : eyes[o]) {
        const d = Math.hypot(e.x - s.x, e.y - s.y, e.z - s.z);
        if (d < far) far = d;
        if (e.clear) { if (d < e.cold && !blocked(game, e, s, e.skip, s.at ?? -1)) { lv = 2; break; } continue; }
        const near = s.fake ? d < e.cold * 0.8 : lit ? d < e.ident * veil : d < e.cold * s.st.sig * veil;
        if (!near && (!lit || hid || e.near)) continue;
        if (blocked(game, e, s, e.skip, s.at ?? -1)) continue;
        if (near && (lit || s.fake || d < e.cold * s.st.sig * veil * 0.6)) { lv = 2; break; }
        lv = 1;
      }
      const was = s.seen[o];
      if (lv && was === 2) lv = 2; // once made out, a tracked ship stays known
      if (hot && cipher[o] && !s.st.civil && !hid) lv = 2; // their signals are an open book
      if (lv) (s.lastSeen ||= {})[o] = game.time;
      if (s.flag && lv === 2) s.flag = false; // (made out for what it is)
      if (V) {
        // Old news: the further off a contact is, the longer between sightings.
        if (lv !== 1) { if (s.fix) s.fix[o] = null; }
        else { const f = (s.fix ||= {})[o]; if (!f || game.time - f.t > Math.min(48, far / 1500)) s.fix[o] = { x: s.x, y: s.y, z: s.z, vx: s.vx, vy: s.vy, vz: s.vz, t: game.time }; }
      }
      if (lv && (!was || (lv === 2 && was === 1 && s.told?.[o] === undefined)) && !(lv === 1 && s.flag) && !s.st.civil && !s.beacon && (s.told?.[o] === undefined || game.time - (s.gone?.[o] ?? game.time) > 120)) {
        (s.told ||= {})[o] = game.time;
        note(game, { type: 'contact', owner: o, ship: s.id });
      }
      if (!lv && was) (s.gone ||= {})[o] = game.time; else if (lv && !was && s.gone) { /* seen again */ }
      if (lv && s.gone && was) s.gone[o] = undefined;
      s.seen[o] = lv;
    }
  }
}

// ---- Battle ---------------------------------------------------------------------------

function hurt(game, s, dmg, by, shooter = null, aim = 'hull') {
  const at = aim !== 'hull';
  const d = Math.max(1, dmg * 0.4, dmg - s.st.armour) * (at ? AIM.dmg : 1); // armour stops most of a light hit, never all of it
  s.hull -= d; s.flag = false;
  s.lit = game.time + 3; s.hurtT = game.time;
  // A solid hit can knock a system out: any of them, or the one it was aimed at.
  if (game.rand() < clamp((d / s.st.hull) * 1.3 * (at ? AIM.sys : 1), 0, 0.8)) {
    const keys = ['drive', 'reactor', 'weapons', 'sensors'];
    const any = keys[Math.floor(game.rand() * 4)], k = at ? aim : any;
    if (s.out[k] <= 0) note(game, { type: 'system', owner: s.owner, ship: s.id, sys: k });
    s.out[k] = s.hull < s.st.hull * 0.25 ? 1e9 : RULES.selfRepair;
  }
  if (s.hull <= 0) { if (shooter && !s.dead && !s.st.civil) shooter.kills = (shooter.kills || 0) + 1; destroy(game, s, by); }
}
function destroy(game, s, by) {
  if (s.dead) return;
  s.dead = true; bounty(game, s, by);
  fx(game, { type: 'boom', x: s.x, y: s.y, z: s.z, vx: s.vx, vy: s.vy, vz: s.vz, size: s.st.size, owner: s.owner, id: s.id });
  if (s.ev === 'rock') { note(game, { type: 'surpriseWon', kind: 'rock', owner: by }); return; }
  note(game, { type: s.st.civil ? 'raided' : 'lost', owner: s.owner, by, ship: s.id, name: s.name, cls: s.cls, x: s.x, y: s.y, z: s.z });
  if (s.st.civil) { tally(game, by, 'raided'); freeHauler(game, s); } else { tally(game, s.owner, 'lost'); tally(game, by, 'killed'); }
}
function freeHauler(game, s) {
  if (s.src != null && game.bodies[s.src].hauler === s.id) game.bodies[s.src].hauler = 0;
}
/** During a flare a torpedo cannot follow a ship in open space, unless its owner has Hardened seekers. */
export const unguided = (game, T, owner) => !!T && exposed(game, T) && !knows(game, owner, 'hardened');
/** True scale: speeds here can be more than a torpedo can make up. Would one loosed now have the fuel, and the time, to hit? */
function canReach(game, s, target) {
  const T = target.ship != null ? shipById(game, target.ship) : game.bp[target.body], v = target.ship != null ? T && { x: T.vx, y: T.vy, z: T.vz } : game.bv[target.body];
  if (!T) return false;
  const rx = T.x - s.x, ry = T.y - s.y, rz = T.z - s.z, d = Math.hypot(rx, ry, rz) || 1e-6;
  const wx = s.vx - v.x, wy = s.vy - v.y, wz = s.vz - v.z, c = (wx * rx + wy * ry + wz * rz) / d; // (closing speed)
  const side = Math.sqrt(Math.max(0, wx * wx + wy * wy + wz * wz - c * c)), R = RULES.torp;
  if (Math.hypot(side, Math.min(0, c)) > R.dv * 0.5) return false;
  return c < 1 || side < (R.accel * d) / c / 2 + 0.3;
}
function launchTorps(game, s, target) {
  if (s.out.weapons > 0 || s.out.reactor > 0 || s.torps <= 0 || s.tcd > game.time) return false;
  const k = Math.min(s.st.tubes, s.torps);
  if (!k) return false;
  if (target.ship != null && unguided(game, shipById(game, target.ship), s.owner)) return false;
  const aim = target.ship != null ? shipById(game, target.ship) : null;
  if (starOf(game).vast && !canReach(game, s, target)) return false; // (it waits, tubes loaded)
  const jam = !!aim && aim.st.jam; // jammed: some never find their lock
  s.flag = false; s.torps -= k; s.tcd = game.time + RULES.torp.reload * (s.st.reload || 1); s.lit = game.time + 4;
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2;
    game.torps.push({
      id: game.nextId++, owner: s.owner, x: s.x, y: s.y, z: s.z,
      vx: s.vx + Math.cos(a) * 0.12, vy: s.vy + (i % 2 ? 0.06 : -0.06), vz: s.vz + Math.sin(a) * 0.12,
      ship: target.ship ?? null, body: target.body ?? null, dv: jam && game.rand() < 0.3 ? 0 : RULES.torp.dv, born: game.time, swarm: s.st.swarm, from: s.id, burn: 1,
    });
  }
  fx(game, { type: 'launch', x: s.x, y: s.y, z: s.z, n: k, owner: s.owner, f: s.id });
  note(game, { type: 'salvo', owner: s.owner, ship: s.id, n: k, to: target.ship != null ? shipById(game, target.ship)?.owner ?? null : target.body != null ? game.bodies[target.body].owner : null });
  return true;
}
function stepTorps(game, dt) {
  const R = RULES.torp;
  for (const m of game.torps) {
    let T = null, tx, ty, tz, tvx, tvy, tvz, hitR = 0.6;
    if (m.ship != null) {
      T = shipById(game, m.ship);
      if ((!T || T.dead) && starOf(game).vast) {
        // Its target is gone: on to the nearest other enemy it could still reach.
        T = game.ships.reduce((a, q) => { if (q.dead || q.owner === m.owner || q.owner < 0 || q.st.civil || q.derelict || q.seen[m.owner] !== 2) return a; const l = Math.hypot(q.x - m.x, q.y - m.y, q.z - m.z); return l < a.l ? { l, q } : a; }, { l: 15, q: null }).q;
        if (T) { m.ship = T.id; m.near = undefined; }
      }
      if (!T || T.dead) { m.dead = true; continue; }
      tx = T.x; ty = T.y; tz = T.z; tvx = T.vx; tvy = T.vy; tvz = T.vz;
    } else {
      const b = game.bodies[m.body], p = game.bp[b.id], v = game.bv[b.id];
      tx = p.x; ty = p.y; tz = p.z; tvx = v.x; tvy = v.y; tvz = v.z; hitR = b.size + 0.3;
    }
    const rx = tx - m.x, ry = ty - m.y, rz = tz - m.z, d = Math.hypot(rx, ry, rz) || 1e-6;
    const wx = tvx - m.vx, wy = tvy - m.vy, wz = tvz - m.vz;
    const closing = -(rx * wx + ry * wy + rz * wz) / d;
    // Did it reach the target inside this step?
    const w2 = wx * wx + wy * wy + wz * wz;
    const tc = w2 > 1e-9 ? clamp(-(rx * wx + ry * wy + rz * wz) / w2, 0, dt) : 0;
    const cx = rx + wx * tc, cy = ry + wy * tc, cz = rz + wz * tc;
    if (Math.hypot(cx, cy, cz) < hitR) {
      m.dead = true;
      const rel = Math.sqrt(w2);
      const dmg = R.dmg * clamp((rel / 3) ** 2, 0.25, 3.5); // a slow torpedo barely scratches; a fast one guts a ship
      const sh = shipById(game, m.from);
      fx(game, { type: 'torpHit', x: tx, y: ty, z: tz, owner: m.owner, f: m.from, g: T ? T.id : undefined, v: vel({ x: tvx, y: tvy, z: tvz }) });
      if (T) { hurt(game, T, dmg, m.owner, sh && sh.owner === m.owner ? sh : null); if (sh && sh.owner === m.owner) gainXp(game, sh, 2.5); }
      else hitBattery(game, game.bodies[m.body], dmg, m.owner);
      continue;
    }
    if (game.time - m.born > R.life) { m.dead = true; continue; }
    // At true scale one that has gone by is finished: left to turn round, it ran off into space with its drive lit.
    if (starOf(game).vast) { m.near = Math.min(m.near ?? d, d); if (d > m.near + 3 && m.near < 10) { m.dead = true; continue; } }
    // Out of fuel and no longer closing (a miss, or one that never found its lock): it is finished. Before, these
    // coasted on for minutes, right across the system.
    const lost = T && unguided(game, T, m.owner); // (in a flare it flies straight on)
    if (m.dv <= 0 || lost) { m.coast = (m.coast || 0) + dt; if ((closing <= 0 && m.coast > (starOf(game).vast ? 0.6 : 3)) || m.coast > 15) { m.dead = true; continue; } }
    m.burn = 0;
    if (m.dv > 0 && !lost) {
      const tau = clamp(d / Math.max(0.5, closing), 0.5, 40);
      let ax = (rx + wx * tau) / tau + (rx / d) * 0.6, ay = (ry + wy * tau) / tau + (ry / d) * 0.6, az = (rz + wz * tau) / tau + (rz / d) * 0.6;
      // A world between it and the target (say, both ships in orbit on opposite sides): steer round it.
      for (const w of game.blockers) {
        if (w.id === m.body) continue;
        const p = game.bp[w.id], ox = p.x - m.x, oy = p.y - m.y, oz = p.z - m.z;
        const along = (ox * rx + oy * ry + oz * rz) / d;
        if (along <= 0 || along >= d) continue;
        const px = ox - (rx / d) * along, py = oy - (ry / d) * along, pz = oz - (rz / d) * along, miss = Math.hypot(px, py, pz);
        const clear = w.size * 1.6;
        if (miss >= clear) continue;
        // Push sideways, away from the world's centre, harder the closer the line runs to it.
        const k = (1 - miss / clear) * 3 / (miss || 1e-6);
        ax -= px * k; ay -= py * k; az -= pz * k;
        if (miss < 1e-3) { ax += rz / d; az -= rx / d; } // (dead centre: pick a side)
      }
      const al = Math.hypot(ax, ay, az) || 1;
      ax *= R.accel / al; ay *= R.accel / al; az *= R.accel / al;
      m.vx += ax * dt; m.vy += ay * dt; m.vz += az * dt; m.dv -= R.accel * dt; m.burn = 1;
    }
    m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt;
    // Anything solid in the way stops it.
    for (const w of game.blockers) {
      if (w.id === m.body) continue;
      const p = game.bp[w.id];
      if (Math.hypot(p.x - m.x, p.y - m.y, p.z - m.z) < w.size) { m.dead = true; fx(game, { type: 'torpHit', x: m.x, y: m.y, z: m.z, owner: m.owner, v: vel(game.bv[w.id]) }); break; }
    }
    if (Math.hypot(m.x, m.y, m.z) < starOf(game).r) m.dead = true;
  }
  if (game.torps.some((m) => m.dead)) game.torps = game.torps.filter((m) => !m.dead);
}
function hitBattery(game, b, dmg, by) {
  if (b.bhp <= 0) return;
  b.bhp = Math.max(0, b.bhp - dmg);
  b.bquiet = game.time + 20;
  if (b.bhp <= 0) { fx(game, { type: 'boom', x: game.bp[b.id].x, y: game.bp[b.id].y, z: game.bp[b.id].z, vx: 0, vy: 0, vz: 0, v: vel(game.bv[b.id]), size: 1.2, owner: b.owner }); note(game, { type: 'silenced', owner: b.owner, by, at: b.id }); }
}
/** Has this side seen that ship? Raiders belong to nobody and see whatever is in reach. */
const sees = (T, owner) => owner < 0 || T.seen[owner];
/** Would this world's battery fire on that ship? Independents only defend themselves. */
function batteryHates(game, b, s) {
  if (s.owner === b.owner) return false;
  if (b.owner !== NEUTRAL) return true;
  if (b.open) return false; // (it has asked to join)
  return !s.st.civil && (s.at === b.id || (s.order && s.order.body === b.id) || s.hitWorld === b.id);
}
/** One rail shot: the chance falls with range and crossing speed; the damage grows with closing speed. */
function railShot(game, from, fromV, T, dmg, hitMul, range, owner, evade, fixed = 0, shooter = null) {
  const rx = T.x - from.x, ry = T.y - from.y, rz = T.z - from.z, d = Math.hypot(rx, ry, rz) || 1e-6;
  const wx = T.vx - fromV.x, wy = T.vy - fromV.y, wz = T.vz - fromV.z;
  const rate = (rx * wx + ry * wy + rz * wz) / d; // range rate: negative when closing
  const lat = Math.sqrt(Math.max(0, wx * wx + wy * wy + wz * wz - rate * rate)) / d;
  const aim = (shooter && shooter.aim) || 'hull';
  let p = 0.75 * (1 - (0.6 * d) / range) * T.st.size * hitMul * T.st.dodge * (aim === 'hull' ? 1 : AIM.hit) * (1 - 0.06 * rankOf(T)) / (1 + lat * 6);
  if (T.evade && !crippled(T)) p *= 0.5;
  if (evade) p *= 0.7;
  const hit = game.rand() < clamp(p, 0.03, 0.95);
  fx(game, { type: 'rail', x: from.x, y: from.y, z: from.z, tx: T.x, ty: T.y, tz: T.z, hit, owner, f: shooter ? shooter.id : undefined, g: T.id, d: Math.round(dmg), v: vel(T), u: shooter ? undefined : vel({ vx: fromV.x, vy: fromV.y, vz: fromV.z }) });
  if (hit) hurt(game, T, dmg * (fixed || clamp(0.5 + (Math.max(0, -rate) / 1.6) ** 2, 0.5, 5)), owner, shooter, aim);
  return hit;
}
function combat(game, dt) {
  const ships = game.ships, t = game.time;
  // Ships: rails, torpedoes, point defence.
  for (const s of ships) {
    if (s.dead || s.st.civil || s.out.reactor > 0) continue;
    const st = s.st, weaponsUp = s.out.weapons <= 0;
    const skipS = s.at ?? -1;
    // Point defence swats torpedoes near this ship, and rakes ships at knife range.
    if (st.pdc) {
      let guns = st.pdc * (weaponsUp ? 1 : 0.5);
      for (const m of game.torps) {
        if (guns <= 0) break;
        if (m.dead || m.owner === s.owner) continue;
        const d = Math.hypot(m.x - s.x, m.y - s.y, m.z - s.z);
        if (d > RULES.pdcRange) continue;
        const rel = Math.hypot(m.vx - s.vx, m.vy - s.vy, m.vz - s.vz);
        const use = Math.min(guns, 2); guns -= use;
        if (game.rand() < 1 - Math.exp(-use * st.flak * (1.7 / (1 + rel / 6)) * (m.swarm ? 0.5 : 1) * dt)) {
          m.dead = true;
          fx(game, { type: 'pdcKill', x: m.x, y: m.y, z: m.z, fx: s.x, fy: s.y, fz: s.z, owner: s.owner, f: s.id, v: vel(s) });
        } else if (game.rand() < 0.5) fx(game, { type: 'pdc', x: s.x, y: s.y, z: s.z, tx: m.x, ty: m.y, tz: m.z, owner: s.owner, f: s.id, v: vel(s) });
        s.lit = t + 2;
      }
      if (guns > 0 && s.fireFree && weaponsUp && !s.flag) {
        for (const T of ships) {
          if (T.dead || T.derelict || T.owner === s.owner || !sees(T, s.owner)) continue;
          if (T.st.civil && !(s.order && s.order.ship === T.id && s.order.mode === 'pass')) continue;
          const d = Math.hypot(T.x - s.x, T.y - s.y, T.z - s.z);
          if (d > RULES.pdcRange * 0.6) continue;
          T.hull -= Math.max(0, guns * 0.6 - T.st.armour * 0.1) * dt; // armour shrugs off most of it
          T.lit = t + 3;
          T.hurtT = t;
          if (T.hull <= 0) { s.kills = (s.kills || 0) + 1; destroy(game, T, s.owner); }
          if (game.rand() < 0.3) fx(game, { type: 'pdc', x: s.x, y: s.y, z: s.z, tx: T.x, ty: T.y, tz: T.z, owner: s.owner, f: s.id, g: T.id, v: vel(s) });
          s.lit = t + 2;
          break;
        }
      }
    }
    if (!weaponsUp || !s.fireFree || s.flag) continue;
    // Pick the best target in rail range: the one most likely to be hurt.
    let best = null, bestV = 0, bat = null;
    for (const T of ships) {
      if (T.dead || T.derelict || T.owner === s.owner || !sees(T, s.owner)) continue;
      if (T.st.civil && !(s.order && s.order.type === 'attack' && s.order.ship === T.id && s.order.mode === 'pass')) continue;
      let d = Math.hypot(T.x - s.x, T.y - s.y, T.z - s.z);
      if (s.at !== null && T.at === s.at) d = Math.min(d, st.railRange * 0.8); // ships sharing an orbit can always engage
      if (d > Math.max(st.railRange, RULES.torpRange)) continue;
      if (blocked(game, s, T, skipS, T.at ?? -1)) continue;
      const v = (T.st.power + 0.3) / (d + 4) * (s.order && s.order.ship === T.id ? 3 : 1);
      if (v > bestV) { bestV = v; best = T; }
    }
    // Or a hostile battery it has been sent against.
    const tb = s.at !== null ? game.bodies[s.at] : s.order && s.order.body != null ? game.bodies[s.order.body] : null;
    if (tb && tb.owner !== s.owner && tb.bhp > 0 && !tb.open) {
      const p = game.bp[tb.id];
      if (Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z) < st.railRange + tb.size) bat = tb;
    }
    if (best) {
      let d = Math.hypot(best.x - s.x, best.y - s.y, best.z - s.z);
      if (s.at !== null && best.at === s.at) d = Math.min(d, st.railRange * 0.8);
      if (d < st.railRange) {
        for (let i = 0; i < st.rails.length; i++) {
          if (s.cd[i] > t || best.dead) continue;
          s.cd[i] = t + RULES.railCool * st.cool * (0.9 + game.rand() * 0.2);
          s.lit = t + 3;
          if (railShot(game, s, { x: s.vx, y: s.vy, z: s.vz }, best, st.rails[i], st.railHit * (1 + 0.08 * rankOf(s)) * (s.out.sensors > 0 ? 0.5 : 1), st.railRange, s.owner, s.evade, 0, s)) gainXp(game, s, best.st.civil ? 0.3 : 1);
        }
      }
      if (s.torpsFree && !best.dead && best.st.power > 0 && (s.owner < 0 || best.seen[s.owner] === 2) && d < RULES.torpRange && st.tubes) launchTorps(game, s, { ship: best.id });
      if (d >= st.railRange) best = null; // (out of rail reach: the rails go to the battery instead of sitting idle)
    }
    if (!best && bat) {
      const p = game.bp[bat.id], v = game.bv[bat.id];
      const rx = p.x - s.x, ry = p.y - s.y, rz = p.z - s.z, d = Math.hypot(rx, ry, rz) || 1;
      const rate = (rx * (v.x - s.vx) + ry * (v.y - s.vy) + rz * (v.z - s.vz)) / d;
      for (let i = 0; i < st.rails.length; i++) {
        if (s.cd[i] > t) continue;
        s.cd[i] = t + RULES.railCool * st.cool * (0.9 + game.rand() * 0.2);
        s.lit = t + 3; s.hitWorld = bat.id;
        fx(game, { type: 'rail', x: s.x, y: s.y, z: s.z, tx: p.x, ty: p.y, tz: p.z, hit: true, owner: s.owner, f: s.id, d: Math.round(st.rails[i]), v: vel(v) });
        hitBattery(game, bat, st.rails[i] * clamp(1 + (Math.max(0, -rate) / 1.6) ** 2, 1, 5), s.owner); // a battery can't dodge
      }
      if (s.torpsFree && st.tubes && bat.bhp > 60) launchTorps(game, s, { body: bat.id });
    }
    // Jinking burns fuel.
    if (s.evade && s.at === null && s.dv > 0 && (best || bat)) s.dv = Math.max(0, s.dv - st.accel * 0.3 * dt);
  }
  // Batteries: rails and point defence from the ground.
  for (const b of game.bodies) {
    if (b.bhp <= 0) {
      if (batteryMax(b) > 0 && (b.bquiet || 0) < t && !ships.some((s) => s.at === b.id && s.owner !== b.owner && armed(s))) b.bhp = Math.min(batteryMax(b), b.bhp + RULES.batteryRegen * dt);
      continue;
    }
    const p = game.bp[b.id], v = game.bv[b.id], lv = levelOf(b, 'battery');
    if ((b.bquiet || 0) < t) b.bhp = Math.min(batteryMax(b), b.bhp + RULES.batteryRegen * dt);
    let guns = 3;
    for (const m of game.torps) {
      if (guns <= 0) break;
      if (m.dead || m.owner === b.owner) continue;
      if (b.owner === NEUTRAL && m.body !== b.id) continue;
      if (Math.hypot(m.x - p.x, m.y - p.y, m.z - p.z) > RULES.pdcRange + b.size) continue;
      guns -= 1;
      const rel = Math.hypot(m.vx - v.x, m.vy - v.y, m.vz - v.z);
      if (game.rand() < 1 - Math.exp(-(1.7 / (1 + rel / 6)) * (m.swarm ? 0.5 : 1) * dt)) { m.dead = true; fx(game, { type: 'pdcKill', x: m.x, y: m.y, z: m.z, fx: p.x, fy: p.y, fz: p.z, owner: b.owner, v: vel(game.bv[b.id]) }); }
    }
    b.bcd ||= [0, 0, 0, 0];
    let best = null, bestD = 1e9;
    for (const T of ships) {
      if (T.dead || T.derelict || !batteryHates(game, b, T) || T.st.civil) continue;
      const d = Math.hypot(T.x - p.x, T.y - p.y, T.z - p.z);
      if (d < RULES.railRange + b.size && d < bestD && !blocked(game, p, T, b.id, T.at ?? -1)) { best = T; bestD = d; }
    }
    if (best) {
      for (let i = 0; i < batteryGuns(b); i++) {
        if (b.bcd[i] > t || best.dead) continue;
        b.bcd[i] = t + RULES.railCool * (0.9 + game.rand() * 0.2);
        railShot(game, p, v, best, BATTERY_DMG, 1, RULES.railRange + b.size, b.owner, false, 1);
      }
    }
  }
  if (ships.some((s) => s.dead)) game.ships = ships.filter((s) => !s.dead);
}

// ---- Worlds change hands ------------------------------------------------------------------

export const yieldTime = (b) => RULES.yield[kindOf(b)] * (b.owner === NEUTRAL ? 0.5 : 1);
/** Beacon games: three worlds spread from the inner system to the outer. Each gives whoever holds it a point a day; first to `BEACON.win` wins. */
export const BEACON = { count: 3, win: 300 };
function pickBeacons(game) {
  const far = (b) => (b.parent === null ? b : game.bodies[b.parent]).r;
  const free = game.bodies.filter((b) => b.owner === NEUTRAL && b.kind === 'planet').sort((x, y) => far(x) - far(y) || x.id - y.id);
  const list = free.length >= BEACON.count ? free : game.bodies.filter((b) => b.owner === NEUTRAL).sort((x, y) => far(x) - far(y) || x.id - y.id);
  return Array.from({ length: BEACON.count }, (_, i) => list[Math.round((i * (list.length - 1)) / (BEACON.count - 1))].id);
}
export const isBeacon = (game, b) => !!game.beacons && game.beacons.includes(b.id);
function stepBeacons(game, dt) {
  if (!game.beacons || game.over) return;
  for (const id of game.beacons) {
    const o = game.bodies[id].owner;
    if (o < 0 || !game.alive[o] || game.over) continue;
    const was = game.score[o]; game.score[o] += dt / DAY;
    if (game.score[o] >= BEACON.win) { game.over = { winner: o, t: game.time, how: 'beacons' }; note(game, { type: 'won', owner: o }); }
    else if (Math.floor(was / 100) < Math.floor(game.score[o] / 100)) note(game, { type: 'score', owner: o, n: Math.floor(game.score[o] / 100) * 100 });
  }
}
function eliminate(game, owner, by) {
  if (!game.alive[owner]) return;
  game.alive[owner] = false;
  for (const b of game.bodies) if (b.owner === owner) { b.owner = NEUTRAL; b.queue = []; b.yt = 0; }
  game.ships = game.ships.filter((s) => s.owner !== owner);
  game.torps = game.torps.filter((m) => m.owner !== owner);
  note(game, { type: 'eliminated', owner, by });
  const left = game.alive.map((a, i) => (a ? i : -1)).filter((i) => i >= 0);
  if (left.length === 1) { game.over = { winner: left[0], t: game.time }; note(game, { type: 'won', owner: left[0] }); }
}
/** The comet, when it is a place to go (true scale), or null. */
export const cometOf = (game) => { const b = game.bodies[game.bodies.length - 1]; return b && b.kind === 'comet' ? b : null; };
/** Still worth the trip: ice left, and not yet far out again. */
export const cometPays = (game, b = cometOf(game), t = game.time) => !!b && b.ice > 0 && cometAt(game, t).r < b.r * COMET.reach;
/** Who is loading ice, with how many ships: nobody while two powers are there. */
export function cometCrew(game, b = cometOf(game)) {
  let owner = NEUTRAL, n = 0;
  for (const s of game.ships) if (b && s.at === b.id && s.owner >= 0 && !s.st.civil && !s.fake) { if (owner >= 0 && owner !== s.owner) return { owner: NEUTRAL, n: 0, fought: true }; owner = s.owner; n++; }
  return { owner, n: Math.min(n, COMET.most) };
}
function stepComet(game, dt) {
  const b = cometOf(game);
  if (!cometPays(game, b)) return;
  const { owner, n } = cometCrew(game, b);
  if (owner < 0) return;
  const got = Math.min(b.ice, COMET.rate * n * dt);
  b.ice -= got;
  game.credits[owner] += got * game.eco[owner]; game.stats[owner].earned += got * game.eco[owner];
  for (const s of game.ships) if (s.at === b.id && s.owner === owner) s.dv = Math.min(s.st.dv, s.dv + s.st.dv * COMET.fuel * dt);
  if (b.ice <= 0) { b.ice = 0; note(game, { type: 'comet', owner, at: b.id }); }
}
function stepWorlds(game, dt) {
  const nets = Array.from({ length: game.players }, (_, o) => !!megaOf(game, o, 'fuelnet'));
  for (const b of game.bodies) {
    if (b.kind === 'comet') continue; // (nobody can hold it)
    // Building.
    for (const x of b.structures) {
      if (x.scrap) { x.scrap -= dt; if (x.scrap <= 0) { if (b.owner >= 0) game.credits[b.owner] += scrapValue(x); x.gone = true; } continue; }
      if (x.left > 0) {
        x.left -= dt;
        if (x.left <= 0) {
          x.left = 0;
          if (x.next) { x.level += 1; delete x.next; }
          if (x.type === 'battery') b.bhp = Math.max(b.bhp, batteryMax(b) * 0.5);
          note(game, { type: 'built', owner: b.owner, at: b.id, what: x.type });
        }
      }
    }
    if (b.structures.some((x) => x.gone)) b.structures = b.structures.filter((x) => !x.gone);
    // Who is in orbit?
    let occ = NEUTRAL, contested = false, defended = false, enemyHere = false, occN = 0;
    for (const s of game.ships) {
      if (s.at !== b.id || !armed(s)) continue;
      if (s.owner === b.owner) defended = true;
      else if (s.owner < 0) enemyHere = contested = true; // raiders: they stop its trade and never take it
      else { enemyHere = true; occN++; if (occ === NEUTRAL) occ = s.owner; else if (occ !== s.owner) contested = true; }
    }
    b.blockaded = enemyHere;
    if (b.owner !== NEUTRAL) {
      const o = b.owner;
      // Yard.
      if (b.queue.length && has(b, 'yard') && !enemyHere) {
        // One ship at a time for each working yard.
        for (const q of b.queue.slice(0, slipsOf(b))) {
          q.left -= dt;
          if (q.left > 0) continue;
          b.queue.splice(b.queue.indexOf(q), 1);
          const s = spawnShip(game, o, q.cls, b);
          if (b.trait === 'hulk') s.xp = 6; // the hulk's old hands
          tally(game, o, 'built');
          note(game, { type: 'launched', owner: o, ship: s.id, at: b.id });
        }
      }
      // Income: a capital banks it, everything else waits for a freighter.
      let inc = incomeOf(b, game) * dt * (enemyHere || (b.stun || 0) > game.time ? 0 : 1);
      const thief = skimming(game, b);
      if (thief) { game.credits[thief.owner] += inc * AGENT.skim; inc *= 1 - AGENT.skim; }
      if (b.home) { game.credits[o] += inc * game.eco[o]; game.stats[o].earned += inc * game.eco[o]; }
      else {
        b.stock = Math.min(RULES.stockCap, b.stock + inc);
        const home = game.homes[o];
        if (b.stock >= RULES.load && !b.hauler && !enemyHere && home) {
          const f = spawnShip(game, o, 'freighter', b, { cargo: b.stock * haulBonus(game, b), src: b.id });
          b.stock = 0; b.hauler = f.id;
          f.order = { type: 'orbit', body: home.id, profile: 'cruise', amax: f.st.accel };
          f.depart = planetOf(game, b).id; f.at = null;
        }
      }
      // Ships in orbit of a friendly world take on fuel, and at a yard, repairs and torpedoes.
      const net = nets[o];
      const fast = net || b.home || has(b, 'refinery') || has(b, 'depot') || b.trait === 'deut' ? 3 : 1, yard = has(b, 'yard');
      if (!enemyHere) {
        for (const s of game.ships) {
          if (s.at !== b.id || s.owner !== o) continue;
          const held = fast < 3 && embargoed(game, o) ? 0.5 : 1, was = s.dv;
          resupply(game, s, dt, RULES.refuel * fast * held, RULES.repair * (yard ? 1 : 0.33), yard || b.home || net || has(b, 'depot') ? 1 / RULES.rearm : 0, yard);
          // The Union is paid for the fuel others take on.
          if (s.dv > was) for (let u = 0; u < game.players; u++) { const F = facOf(game, u); if (u !== o && F.tap && game.alive[u] && !game.embargo?.[u]?.on) { game.credits[u] += (s.dv - was) * F.tap; game.stats[u].earned += (s.dv - was) * F.tap; tally(game, u, 'fuel', (s.dv - was) * F.tap); } }
        }
      }
    }
    if (b.giant && !defended) for (const s of game.ships) if (s.at === b.id && s.owner !== b.owner && s.owner >= 0 && facOf(game, s.owner).skim && !contested) resupply(game, s, dt, RULES.refuel, 0, 0, false);
    // Yielding: one side alone in orbit, the battery silent, nobody defending.
    if (occ !== NEUTRAL && !contested && !defended && b.bhp <= 0 && (!b.home || occN >= CAPITAL_SHIPS)) {
      if (b.yo !== occ) { b.yo = occ; b.yt = 0; }
      b.yt += dt * (inciting(game, occ, b) ? 2 : 1);
      if (b.yt >= yieldTime(b)) capture(game, b, occ);
    } else if (b.yt > 0) b.yt = Math.max(0, b.yt - dt * 0.5);
  }
}
/** Fuel, repairs and torpedoes for a ship in orbit of a friendly world. */
function resupply(game, s, dt, fuel, hull, torps, deep) {
  s.dv = Math.min(s.st.dv, s.dv + fuel * dt);
  s.hull = Math.min(s.st.hull, s.hull + hull * dt);
  if (torps && s.torps < s.st.mag) { s.rearm = (s.rearm || 0) + torps * dt; if (s.rearm >= 1) { s.rearm -= 1; s.torps += 1; } }
  if (s.st.stores && deep) s.stores = Math.min(s.st.stores, s.stores + torps * dt);
  for (const k in s.out) if (s.out[k] > 0 && (deep || s.out[k] < 1e8)) s.out[k] = Math.min(s.out[k], deep ? 8 : RULES.selfRepair);
}
export function capture(game, b, to) {
  const from = b.owner;
  tally(game, from, 'worldsLost'); tally(game, to, 'captured');
  game.credits[to] += b.stock; b.stock = 0;
  b.owner = to; b.yt = 0; b.yo = NEUTRAL; b.queue = []; b.train = null; b.watch = null; b.bhp = 0; b.bquiet = game.time + 30;
  if (b.mega && b.mega.done && b.mega.key === 'ark') b.mega.hold = MEGA.ark.hold; // (a captured Ark starts its count again)
  b.structures = b.structures.filter((x) => x.left <= 0 || x.next);
  for (const x of b.structures) { if (x.next) { delete x.next; x.left = 0; } delete x.scrap; }
  note(game, { type: 'captured', owner: to, from, at: b.id });
  if (b.home && from !== NEUTRAL && game.homes[from] === b) {
    b.home = false; b.fallen = true; game.homes[from] = null;
    // Conquest: the government moves to the best world left. Otherwise, or with nowhere to go, the power is finished.
    const next = game.conquest ? game.bodies.filter((x) => x.owner === from).sort((x, y) => (y.kind === 'planet') - (x.kind === 'planet') || incomeOf(y) - incomeOf(x))[0] : null;
    if (next) {
      next.home = true; game.homes[from] = next;
      if (!structure(next, 'yard')) next.structures.push({ type: 'yard', level: 1, left: 0 });
      note(game, { type: 'moved', owner: from, at: next.id });
    } else eliminate(game, from, to);
  }
}

function stepShips(game, dt) {
  const G = wells(game, game.time);
  handOver(game);
  gather(game, G);
  const lookup = (id) => shipById(game, id);
  for (const s of game.ships) {
    if (s.off) { s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; continue; } // a falling rock keeps its own path (surprises.js), but has to be in step with whoever is beside it
    if (s.refit) stepRefit(game, s, dt);
    if (s.st.mend && s.hull < s.st.hull && game.time > (s.hurtT || 0) + 10) s.hull = Math.min(s.st.hull, s.hull + RULES.repair * 0.33 * dt);
    // Damage control.
    for (const k in s.out) if (s.out[k] > 0 && s.out[k] < 1e8) { s.out[k] -= dt * (s.st.mend ? 2 : 1); if (s.out[k] <= 0) { s.out[k] = 0; note(game, { type: 'repaired', owner: s.owner, ship: s.id, sys: k }); } }
    if (s.at !== null) {
      s.ph += parkRate(game.bodies[s.at], game) * dt;
      ride(game, s, game.time + dt);
      s.burn = 0; s.tx = s.ty = s.tz = 0; s.phase = 'orbit';
      continue;
    }
    if (s.order && s.order.type === 'form') {
      // The leader has made orbit: follow it in. The leader is gone: carry on with the fleet's orders.
      const Ld = lookup(s.order.lead);
      if (!Ld || Ld.owner !== s.owner) { s.order = s.order.then || null; s.tau = 0; }
      else if (Ld.at !== null) { s.order = { type: 'orbit', body: Ld.at, profile: 'hard', amax: s.st.accel }; s.tau = 0; s.term = false; }
    }
    advance(game, s, game.time, dt, G, lookup);
    if (s.scorch) { s.hull -= s.scorch; s.scorch = 0; s.lit = game.time + 3; s.hurtT = game.time; if (s.hull <= 0) { destroy(game, s, NEUTRAL); continue; } }
    if (s.arrived) {
      s.arrived = false;
      const b = game.bodies[s.at];
      if (s.courier != null) { landAgent(game, s, b); s.dead = true; }
      else if (s.owner < 0) { if (s.ev !== 'raider' || s.leaving) s.dead = true; } // an independent convoy reaches port, or raiders are home
      else if (s.st.civil && b.owner === s.owner) {
        game.credits[s.owner] += s.cargo * game.eco[s.owner];
        game.stats[s.owner].earned += s.cargo; tally(game, s.owner, 'hauled');
        note(game, { type: 'freight', owner: s.owner, at: b.id, n: Math.round(s.cargo) });
        freeHauler(game, s); s.dead = true;
      } else if (!s.st.civil) note(game, { type: 'arrived', owner: s.owner, ship: s.id, at: b.id });
    }
    if (!s.order && !s.warned && s.dv < s.st.dv * 0.2 && !s.st.civil) { s.warned = true; note(game, { type: 'fuel', owner: s.owner, ship: s.id }); }
    if (s.dv > s.st.dv * 0.4) s.warned = false;
  }
  // No two ships in the same place: ships in one orbit keep their distance round it, ships in flight ease apart.
  for (let i = 0; i < game.ships.length; i++) {
    const a = game.ships[i];
    for (let j = i + 1; j < game.ships.length; j++) {
      const b = game.ships[j];
      if (a.at !== null && a.at === b.at) {
        const gap = 1.6 / parkRadius(game.bodies[a.at]);
        let d = ((b.ph - a.ph) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
        if (Math.abs(d) < gap) { const k = (gap - Math.abs(d)) * 0.5 * Math.min(1, dt * 2) * (d >= 0 ? 1 : -1); a.ph -= k; b.ph += k; }
      } else if (a.at === null && b.at === null) {
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz);
        if (d < 1.2 && Math.hypot(b.vx - a.vx, b.vy - a.vy, b.vz - a.vz) < 0.6) {
          const k = ((1.2 - d) * 0.5 * Math.min(1, dt * 1.5)) / (d > 1e-3 ? d : 1); // (in the very same place: a plain step apart, not one divided by nothing)
          const ux = d > 1e-3 ? dx : (a.id % 2 ? 1 : -1), uz = d > 1e-3 ? dz : 0.5;
          a.x -= ux * k; a.y -= dy * k; a.z -= uz * k; b.x += ux * k; b.y += dy * k; b.z += uz * k;
        }
      }
    }
  }
  // Tenders top up anything flying alongside; boarders take crippled ships and freighters.
  const B = RULES.board, taken = [];
  for (const s of game.ships) {
    if (s.dead) continue;
    if (s.st.stores && s.out.reactor <= 0) {
      for (const T of game.ships) {
        if (T === s || T.owner !== s.owner || T.st.civil || T.st.stores) continue;
        if (Math.hypot(T.x - s.x, T.y - s.y, T.z - s.z) > 3 || Math.hypot(T.vx - s.vx, T.vy - s.vy, T.vz - s.vz) > 0.5) continue;
        const give = Math.min(0.6 * dt, s.dv - 8, T.st.dv - T.dv);
        if (give > 0) { s.dv -= give; T.dv += give; }
        if (T.torps < T.st.mag && s.stores >= 1) { T.rearm = (T.rearm || 0) + dt / 6; if (T.rearm >= 1) { T.rearm -= 1; T.torps += 1; s.stores -= 1; } }
        T.hull = Math.min(T.st.hull, T.hull + RULES.repair * 0.33 * dt);
        for (const k in T.out) if (T.out[k] > RULES.selfRepair) T.out[k] = RULES.selfRepair;
      }
    }
    const takeable = s.st.civil || s.out.reactor > 0 || (s.out.drive > 0 && s.out.weapons > 0);
    // Who is alongside? Anyone may take a helpless ship; a ship that can still fight must be boarded on purpose.
    const near = game.ships.filter((T) => T.owner !== s.owner && T.owner >= 0 && armed(T) && !T.dead
      && Math.hypot(T.x - s.x, T.y - s.y, T.z - s.z) < B.range && Math.hypot(T.vx - s.vx, T.vy - s.vy, T.vz - s.vz) < B.speed
      && (takeable || (T.order && T.order.type === 'attack' && T.order.ship === s.id && T.order.mode === 'board')));
    if (!near.length || s.derelict && !takeable || s.missed) { s.board = Math.max(0, s.board - dt); continue; }
    const by = near[0].owner;
    if (s.boardBy !== by) { s.boardBy = by; s.board = 0; }
    s.board += dt * Math.max(...near.map((T) => T.st.marines));
    if (s.board < boardTime(s)) continue;
    if (s.courier != null) {
      // The agent goes with its courier (stepAgents tells its side).
      note(game, { type: 'agentCaught', owner: s.owner, by, at: s.courier, ship: s.id }); game.agents = game.agents.filter((a) => a.ship !== s.id); s.dead = true;
      continue;
    }
    if (s.ev && reached(game, s, by)) continue;
    if (s.st.civil) {
      game.credits[by] += s.cargo; tally(game, by, 'raided');
      note(game, { type: 'seized', owner: by, from: s.owner, n: Math.round(s.cargo), x: s.x, y: s.y, z: s.z });
      freeHauler(game, s); s.dead = true;
      continue;
    }
    if (!takeable && game.rand() > boardChance(s, near.filter((T) => T.owner === by))) {
      // Thrown back: the boarders pay for it and must start again.
      s.board = 0;
      for (const T of near) if (T.owner === by) { T.hull -= T.st.hull * 0.12; if (T.hull <= 0) destroy(game, T, s.owner); }
      note(game, { type: 'repelled', owner: by, from: s.owner, ship: s.id, name: s.name });
      continue;
    }
    note(game, { type: 'boarded', owner: by, from: s.owner, ship: s.id, name: s.name });
    tally(game, s.owner, 'lost');
    const found = !!s.derelict;
    if (s.derelict) { s.derelict = false; s.beacon = false; s.xp = Math.max(s.xp || 0, 18); s.name = shipName(game, by); }
    if (s.ev) { s.ev = null; s.beacon = false; if (s.name === 'Raider') s.name = shipName(game, by); }
    s.owner = by; s.perks = []; s.refit = null; s.aim = 'hull'; setStats(game, s); s.order = null; s.board = 0;
    if (found) s.dv = Math.max(s.dv, s.st.dv * 0.7); // (given fuel by those that found it: on its own tank it ran dry halfway home)
    taken.push([s, near.filter((T) => T.owner === by)]);
    for (const k in s.out) if (s.out[k] > 30) s.out[k] = 30;
    s.seen = s.seen.map(() => 0);
  }
  // A ship that is taken joins those that took it, and nobody goes on chasing it.
  for (const [s, near] of taken) {
    for (const x of game.ships) if (x.owner === s.owner && x.order && x.order.type === 'attack' && x.order.ship === s.id) { x.order = null; x.tau = 0; x.coast = false; }
    if (s.at !== null || !near.length) continue;
    const by = near[0], L = by.order && by.order.type === 'form' && shipById(game, by.order.lead) || by;
    if (L.at === null) setOrder(game, s.owner, [s.id], { type: 'form', lead: L.id });
  }
  if (game.ships.some((s) => s.dead)) game.ships = game.ships.filter((s) => !s.dead);
}

function stepResearch(game, dt) {
  for (let o = 0; o < game.players; o++) {
    const p = game.tech[o].project;
    if (!p || !game.alive[o]) continue;
    p.left -= dt * researchSpeed(game, o);
    if (p.left <= 0) {
      game.tech[o][p.line] += 1; game.tech[o].picks[p.key] = true; game.tech[o].project = null;
      tally(game, o, 'research');
      refreshStats(game, o);
      note(game, { type: 'research', owner: o, line: p.line, key: p.key });
    }
  }
}

/** Advance the game by dt seconds of game time (in fixed steps). */
export function step(game, dt) {
  if (!game.rand) prepare(game);
  game.acc += dt;
  let n = 0;
  while (game.acc >= DT && !game.over && n++ < 80) {
    game.acc -= DT;
    tick(game);
  }
  if (game.over) game.acc = 0;
}
/** Set up the derived, unsaved parts of a game (also after loading one). */
export function prepare(game) {
  game.spies ||= Array.from({ length: game.players }, () => []); // (a game saved before agents were trained)
  game.rand = rng((game.seed ^ 0x9e3779b9) + Math.floor(game.time * 5));
  refreshBodies(game);
  game.homes = Array.from({ length: game.players }, (_, o) => game.bodies.find((b) => b.home && b.owner === o) || null);
  game.bp = []; game.bv = [];
  place(game);
  for (const s of game.ships) if (!s.st) setStats(game, s);
}
function place(game) {
  for (const b of game.bodies) { game.bp[b.id] = posAt(game, b, game.time); game.bv[b.id] = velAt(game, b, game.time); }
  game.placedAt = game.time;
}
function tick(game) {
  if (!game.film) record(game, true);
  if (game.placedAt !== game.time) place(game); // (the end of the last step already placed them, unless something moved the clock)
  stepShips(game, DT);
  stepTorps(game, DT);
  game.time += DT;
  place(game);
  game.k = (game.k || 0) + 1;
  if (game.k % 2 === 0) detect(game);
  combat(game, DT);
  stepWorlds(game, DT);
  stepBeacons(game, DT);
  stepComet(game, DT);
  stepResearch(game, DT);
  stepMegas(game, DT);
  for (const s of game.ships) if (s.pending && game.time >= (s.ready || 0)) { const p = s.pending; s.pending = null; if (s.at !== null) giveOrder(game, s, p.o, p.g); }
  for (let o = 0; o < game.players; o++) if (game.alive[o]) game.credits[o] = Math.max(0, game.credits[o] - upkeepOf(game, o) * DT);
  stepAgents(game, DT);
  if (game.k % 100 === 0) {
    game.series ||= [];
    const of = (f) => Array.from({ length: game.players }, (_, o) => Math.round(f(o) * 10) / 10);
    game.series.push({ t: Math.round(game.time), pow: of((o) => game.ships.reduce((n, x) => n + (x.owner === o ? strength(x) : 0), 0)), worlds: of((o) => game.bodies.filter((b) => b.owner === o).length), inc: of((o) => incomeBreakdown(game, o).total) });
    if (game.series.length > 600) game.series.splice(0, 1);
    record(game);
  }
  stepSurprises(game);
  stepFlares(game);
  if (game.over) record(game, true);
}

// ---- Megaprojects -------------------------------------------------------------------------

/** The world holding a finished megaproject of this kind for this power, or null. */
export const megaOf = (game, owner, key) => (owner < 0 ? null : game.bodies.find((b) => b.owner === owner && b.mega && b.mega.done && b.mega.key === key) || null);
export const blackedOut = (game, owner) => owner >= 0 && game.blackout && game.blackout[owner].until > game.time;
/** Labs speed a megaproject half as much as they speed research. */
export const megaSpeed = (game, owner) => 1 + (researchSpeed(game, owner) - 1) * 0.5;
export function cantMega(game, b, key) {
  const M = MEGA[key], o = b.owner;
  if (!M || o < 0) return 'Unknown';
  if (key === 'ark' ? game.winBy !== 'ark' : !knows(game, o, key)) return key === 'ark' ? 'Ark games only' : `Needs ${M.name}`;
  if (key === 'ark' && !b.home) return 'Capital only';
  if (game.megaDone[key] != null) return 'Already built';
  if (b.mega) return 'World taken';
  if (game.bodies.some((x) => x.owner === o && x.mega && x.mega.key === key)) return 'Already building';
  if (b.blockaded) return 'Under blockade';
  if (game.credits[o] < M.cost) return 'Not enough credits';
  return null;
}
export function startMega(game, b, key) {
  if (cantMega(game, b, key)) return false;
  game.credits[b.owner] -= MEGA[key].cost;
  b.mega = { key, by: b.owner, left: MEGA[key].time, total: MEGA[key].time, done: false };
  note(game, { type: 'megaStart', owner: b.owner, at: b.id, key });
  return true;
}
/** Fire the strike at an enemy capital. It flies for a while and can be shot down near any enemy ship or battery. */
export function cantStrike(game, owner, target) {
  const from = megaOf(game, owner, 'strike');
  if (!from) return 'Not built';
  if (!target || !target.home || target.owner === owner || target.owner < 0) return 'Enemy capitals only';
  if (game.strikeReady[owner] > game.time) return 'Not ready';
  if (game.strikes.some((k) => k.owner === owner)) return 'Already on its way';
  return null;
}
export function fireStrike(game, owner, target) {
  if (cantStrike(game, owner, target)) return false;
  const M = MEGA.strike, from = megaOf(game, owner, 'strike'), t1 = game.time + M.flight;
  const p0 = game.bp[from.id], p1 = posAt(game, target, t1);
  // The path bends round the sun: its middle is kept out at about the nearer world's distance.
  const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2, mz = (p0.z + p1.z) / 2, ml = Math.hypot(mx, my, mz);
  const D = Math.min(Math.hypot(p0.x, p0.y, p0.z), Math.hypot(p1.x, p1.y, p1.z)) * 0.8;
  let ux = mx / (ml || 1), uy = my / (ml || 1), uz = mz / (ml || 1);
  if (ml < 1) { const dx = p1.x - p0.x, dz = p1.z - p0.z, l = Math.hypot(dx, dz) || 1; ux = -dz / l; uy = 0; uz = dx / l; }
  const T = Math.max(ml, D), cx = 2 * ux * T - mx, cy = 2 * uy * T - my, cz = 2 * uz * T - mz;
  game.strikes.push({ id: game.nextId++, owner, kind: artOf(game.factions[owner]), from: from.id, to: target.id, t0: game.time, t1, x0: p0.x, y0: p0.y, z0: p0.z, cx, cy, cz, x1: p1.x, y1: p1.y, z1: p1.z, hp: M.hp });
  game.strikeReady[owner] = game.time + M.cooldown;
  note(game, { type: 'strike', owner, at: target.id, to: target.owner });
  return true;
}
/** Where a strike is at time t: a curve from launch, round the control point, to where the target will be. */
export const strikePos = (k, t) => {
  const f = Math.min(1, Math.max(0, (t - k.t0) / (k.t1 - k.t0))), a = (1 - f) * (1 - f), b = 2 * (1 - f) * f, c = f * f;
  const cx = k.cx ?? (k.x0 + k.x1) / 2, cy = k.cy ?? (k.y0 + k.y1) / 2, cz = k.cz ?? (k.z0 + k.z1) / 2;
  return { x: a * k.x0 + b * cx + c * k.x1, y: a * k.y0 + b * cy + c * k.y1, z: a * k.z0 + b * cz + c * k.z1 };
};
export function cantBlackout(game, owner) {
  if (!megaOf(game, owner, 'blackout')) return 'Not built';
  if (blackedOut(game, owner)) return 'On';
  if (game.blackout[owner].ready > game.time) return 'Not ready';
  return null;
}
export function startBlackout(game, owner) {
  if (cantBlackout(game, owner)) return false;
  game.blackout[owner] = { until: game.time + MEGA.blackout.last, ready: game.time + MEGA.blackout.cooldown };
  note(game, { type: 'blackout', owner });
  return true;
}
function stepMegas(game, dt) {
  for (const b of game.bodies) {
    const m = b.mega;
    if (!m || b.owner < 0) continue;
    if (!m.done) {
      if (b.blockaded) continue;
      m.left -= dt * megaSpeed(game, b.owner);
      if (m.left > 0) continue;
      m.left = 0; m.done = true; game.megaDone[m.key] = b.id;
      if (m.key === 'ark') m.hold = MEGA.ark.hold;
      note(game, { type: 'megaDone', owner: b.owner, at: b.id, key: m.key });
      // The race is over: the others get half back.
      for (const x of game.bodies) if (x !== b && x.mega && x.mega.key === m.key) { if (x.owner >= 0) game.credits[x.owner] += MEGA[m.key].cost / 2; note(game, { type: 'megaLost', owner: x.owner, at: x.id, key: m.key }); x.mega = null; }
    } else if (m.key === 'ark' && !game.over) {
      m.hold -= dt;
      if (m.hold <= 0) { game.over = { winner: b.owner, t: game.time, how: 'ark' }; note(game, { type: 'won', owner: b.owner }); }
    }
  }
  // Strikes in flight: shot at by anything hostile close by; on arrival they wreck the capital.
  if (!game.strikes.length) return;
  const M = MEGA.strike;
  for (const k of game.strikes) {
    const p = strikePos(k, game.time);
    for (const s of game.ships) {
      if (s.owner === k.owner || s.owner < 0 || !armed(s) || s.out.weapons > 0) continue;
      if (Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z) > M.reach) continue;
      k.hp -= (s.st.rails.reduce((a, d) => a + d, 0) + s.st.pdc) * dt;
    }
    for (const b of game.bodies) {
      if (b.owner < 0 || b.owner === k.owner || b.bhp <= 0) continue;
      const q = game.bp[b.id];
      if (Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < M.reach) k.hp -= batteryGuns(b) * BATTERY_DMG * dt;
    }
    if (k.hp <= 0) { k.gone = true; note(game, { type: 'strikeDown', owner: k.owner, at: k.to }); fx(game, { type: 'boom', x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, size: 2, owner: k.owner }); continue; }
    if (game.time < k.t1) continue;
    k.gone = true;
    const b = game.bodies[k.to];
    fx(game, { type: 'boom', x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, v: vel(game.bv[k.to]), size: 4, owner: k.owner });
    if (b.owner === k.owner || b.owner < 0) continue;
    // Everything but a bare yard is gone, and the world earns nothing for a while.
    b.structures = b.structures.some((x) => x.type === 'yard') ? [{ type: 'yard', level: 1, left: 0 }] : [];
    b.bhp = 0; b.queue = b.queue.slice(0, 1); b.stun = game.time + M.stun;
    if (b.mega && !b.mega.done) b.mega = null;
    note(game, { type: 'struck', owner: k.owner, at: b.id, to: b.owner });
  }
  game.strikes = game.strikes.filter((k) => !k.gone);
}

// ---- Things that turn up: see surprises.js ----

// ---- Multiplayer: what a guest is sent ------------------------------------------------------

/** The state one player may see, as plain JSON. */
export function snapshot(game, owner) {
  const r2 = (v) => Math.round(v * 100) / 100;
  return {
    time: game.time, over: game.over, credits: game.credits[owner], tech: game.tech[owner], megaDone: game.megaDone, strikes: game.strikes, blackout: game.blackout, strikeReady: game.strikeReady, flare: game.flare, score: game.score, spies: game.spies[owner], alive: game.alive, stats: game.stats, series: game.over ? game.series : undefined, agents: game.agents.filter((a) => a.owner === owner || (a.found && game.bodies[a.body].owner === owner)).map((a) => (a.owner === owner ? { ...a, fed: undefined, found: undefined, report: agentReport(game, owner, game.bodies[a.body]) } : { owner: a.owner, body: a.body, at: a.at, found: true, fed: a.fed })), embargo: game.embargo,
    bodies: game.bodies.map((b) => ({ owner: b.owner, open: b.open, rich: b.rich, structures: b.structures, queue: b.owner === owner || watching(game, owner, b) ? b.queue : [], train: b.owner === owner ? b.train || null : null, watch: b.owner === owner ? b.watch || null : null, stock: b.owner === owner ? r2(b.stock) : 0, bhp: r2(b.bhp), yt: r2(b.yt), yo: b.yo, home: !!b.home, ice: b.kind === 'comet' ? r2(b.ice) : undefined, blockaded: !!b.blockaded, mega: b.mega || null, stun: b.stun || 0, search: b.owner === owner ? b.search || 0 : 0, hint: b.owner === owner && suspicious(game, b) })),
    ships: game.ships.filter((s) => s.seen[owner]).map((s) => {
      const mine = s.owner === owner, id2 = s.seen[owner] === 2, q = plotted(s, owner, game.time), old = s.fix && s.fix[owner] ? Math.round(game.time - s.fix[owner].t) : 0;
      return {
        id: s.id, owner: looksLike(s, owner), old, cls: id2 ? s.cls : null, name: id2 ? s.name : null, x: r2(q.x), y: r2(q.y), z: r2(q.z), vx: r2(q.vx), vy: r2(q.vy), vz: r2(q.vz),
        tx: s.tx, ty: s.ty, tz: s.tz, burn: s.burn, at: s.at, ph: s.ph, hull: id2 ? r2(s.hull) : 0, derelict: !!s.derelict, ev: s.ev || undefined, missed: s.missed, cargo: s.owner < 0 ? s.cargo : undefined, xp: id2 ? s.xp || 0 : 0, mod: id2 ? s.mod || null : null, perks: id2 ? s.perks || [] : [], kills: id2 ? s.kills || 0 : 0, dest: id2 && !mine && (knows(game, owner, 'signals') || megaOf(game, owner, 'ansible')) ? shownDest(game, s) : null, out: id2 ? s.out : null, seen: s.seen[owner], phase: s.phase,
        ...(mine ? { cargo: s.cargo, src: s.src, dv: r2(s.dv), torps: s.torps, stores: s.stores, order: s.order, ready: s.ready, pend: s.pending ? (s.pending.o.body ?? -1) : undefined, grp: s.grp, torpsFree: s.torpsFree, fireFree: s.fireFree, evade: s.evade, aim: s.aim, flag: s.flag, lie: s.lie, fake: s.fake, courier: s.courier, held: s.held, refit: s.refit || null, shape: s.shape, board: s.board, tau: s.tau } : {}),
      };
    }),
    surprises: game.surprises, crewUp: game.crewUp,
    torps: game.torps.map((m) => ({ id: m.id, owner: m.owner, x: r2(m.x), y: r2(m.y), z: r2(m.z), vx: r2(m.vx), vy: r2(m.vy), vz: r2(m.vz), burn: m.burn, ship: m.ship, body: m.body })),
    events: game.events.filter((e) => e.t > game.time - 1.5), fx: game.fx.slice(),
  };
}
/** Guest side: fold a snapshot into the local game, keeping body objects in place. */
export function applySnapshot(game, snap, owner) {
  game.time = snap.time; game.over = snap.over; game.credits[owner] = snap.credits; game.tech[owner] = snap.tech;
  if (snap.flare) game.flare = snap.flare; game.megaDone = snap.megaDone || {}; game.strikes = snap.strikes || []; if (snap.blackout) game.blackout = snap.blackout; if (snap.strikeReady) game.strikeReady = snap.strikeReady; game.agents = snap.agents || []; game.embargo = snap.embargo; game.isGuest = true; game.score = snap.score; if (snap.spies) game.spies[owner] = snap.spies; if (snap.series) game.series = snap.series; game.alive = snap.alive; game.stats = snap.stats;
  snap.bodies.forEach((sb, i) => Object.assign(game.bodies[i], sb));
  for (const b of game.bodies) if (b.home && b.owner >= 0) game.homes[b.owner] = b; // a capital can move (conquest)
  const old = new Map(game.ships.map((s) => [s.id, s]));
  game.ships = snap.ships.map((ss) => {
    const s = old.get(ss.id) || { seen: Array(game.players).fill(0), out: { drive: 0, reactor: 0, weapons: 0, sensors: 0 }, cd: [], kills: 0 };
    Object.assign(s, ss);
    if (!ss.out) s.out = { drive: 0, reactor: 0, weapons: 0, sensors: 0 };
    s.seen = Array(game.players).fill(0); s.seen[owner] = ss.seen; s.seen[s.owner] = 2;
    s.cls = ss.cls || 'frigate'; s.unknown = !ss.cls;
    setStats(game, s);
    return s;
  });
  game.torps = snap.torps; game.surprises = snap.surprises || []; game.crewUp = snap.crewUp;
  const seenT = game.lastEvT || -1;
  for (const e of snap.events) if (e.t > seenT) game.events.push(e);
  if (snap.events.length) game.lastEvT = Math.max(seenT, ...snap.events.map((e) => e.t));
  for (const f of snap.fx) fx(game, f);
  game.homes = Array.from({ length: game.players }, (_, o) => game.bodies.find((b) => b.home && b.owner === o) || null);
}

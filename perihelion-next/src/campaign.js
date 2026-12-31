// The campaign: five wars, one after another, each a normal match in a system of its own. No DOM here.
// `camp` is plain JSON. Its map is made whole from the seed, so nothing on it changes while you play.
//
//   war      which war is next, from 0        path     the side picked in each war so far (0 or 1)
//   stage    'pick' a system, 'fleet' pick ships, 'war' under way, 'lost' (may try again), 'over'
//   roster   your ships that are still alive  take     the ones coming along (indexes into roster)
//   prizes   what has been won: it is there at the start of every later war
import { rng, tiersOf, CLASSES, SYSTEMS, POWERS, FACTIONS, TECH_KEYS, rankOf } from './sim.js';
import { LEVEL_KEYS } from './ai.js';

export const WARS = 5;
/** How many ships may come along to each war. */
export const PLACES = [0, 2, 3, 3, 4];
export const PRIZE = {
  credits: { name: '+300 credits', text: 'You start every later war with them.' },
  agent: { name: 'Trained agent', text: 'One more agent in every later war.' },
  ship: { name: '+1 frigate', text: 'One more ship in every later war.' },
  tech: { name: 'Research' },
};
/** Where the AI starts, and what it has come to by the last war. */
export const LADDERS = {
  easy: ['cadet', 'easy', 'easy', 'normal', 'normal'],
  normal: ['easy', 'normal', 'normal', 'hard', 'hard'],
  hard: ['normal', 'hard', 'hard', 'hard', 'brutal'],
};
/** Extra ships each rival starts with, war by war: without them your veterans rush the capital in the last wars. */
const FOES = [[], ['frigate'], ['frigate', 'escort'], ['frigate', 'frigate', 'escort'], ['battleship', 'frigate', 'frigate', 'escort']];
/** Level of every capital's battery, war by war (yours too): the big fleets of the last wars would end them in minutes. */
const GUNS = [2, 2, 3, 3, 4];
export const foesOf = (c, o) => { const f = FOES[c.war]; return o.rivals.length > 1 ? f.slice(0, Math.ceil(f.length / 2)) : f; };
/** How many ships the rivals start with, all told. */
export const foeCount = (c, o) => o.rivals.reduce((n, f) => n + FACTIONS[f].start.slice(0, SYSTEMS[o.system].start).length + foesOf(c, o).length, 0);
export const LADDER_KEYS = Object.keys(LADDERS);
const STARS = ['Almach', 'Mirach', 'Kaus', 'Sabik', 'Unuk', 'Zosma', 'Tureis', 'Avior', 'Merak', 'Phact', 'Alhena', 'Caph', 'Diphda', 'Enif', 'Gienah',
  'Furud', 'Matar', 'Naos', 'Porrima', 'Sheratan', 'Wezen', 'Zaurak', 'Alkes', 'Biham', 'Errai', 'Homam'];

/**
 * A new campaign. Every war is a choice of two: one plainer, one harder with the better prize (a ship or a research step).
 * Most are at true scale: always both of the first, third and last, and one of the others.
 */
export function newCampaign({ seed, faction, ladder = 'normal', name = 'You' }) {
  const r = rng(seed ^ 0x3c6ef372), pull = (list) => list.splice(Math.floor(r() * list.length), 1)[0];
  const set = Object.values(POWERS).find((p) => p.includes(faction)), foes = set.filter((f) => f !== faction);
  const names = [...STARS], lines = [...TECH_KEYS], levels = LADDERS[ladder] || LADDERS.normal;
  const wars = levels.map((level, i) => {
    const last = i === WARS - 1, swap = r() < 0.5, flip = r() < 0.5 ? 1 : 0;
    const plain = { level, rivals: [foes[flip]], prize: r() < 0.5 ? { kind: 'credits' } : { kind: 'agent' } };
    const hard = { level, rivals: [foes[1 - flip]], prize: i % 2 ? { kind: 'ship' } : { kind: 'tech', line: pull(lines) } };
    // Harder by a better AI in the even wars, by a second rival in the others.
    const up = LEVEL_KEYS[LEVEL_KEYS.indexOf(level) + 1];
    if (up && i % 2 === 0) hard.level = up; else hard.rivals = [...foes];
    plain.winBy = i === 2 ? 'beacons' : 'capital'; hard.winBy = i === 3 ? 'beacons' : last ? 'ark' : 'capital';
    plain.system = 'vast'; hard.system = 'vast'; // (the kinds of system are in cold storage; how each is laid out comes from its seed)
    const pair = swap ? [hard, plain] : [plain, hard];
    return pair.map((o) => ({ ...o, prize: last ? null : o.prize, name: pull(names), seed: Math.floor(r() * 1e9) }));
  });
  return { v: 1, id: seed, faction, name, ladder, wars, war: 0, path: [], stage: 'pick', pick: null, roster: [], take: [], prizes: [], retry: true, log: [], won: false };
}
export const choices = (c) => c.wars[c.war];
export const current = (c) => (c.pick == null ? null : c.wars[c.war][c.pick]);
export const places = (c) => PLACES[c.war];
/** The research step a prize gives: the first of its line. */
export const prizeStep = (p) => (p.kind === 'tech' ? tiersOf({ system: 'vast' }, p.line)[0][0] : null);
export const prizeName = (p) => (p.kind === 'tech' ? prizeStep(p).name : PRIZE[p.kind].name);

/** What it does, for the picked system. */
export const prizeText = (p) => (p.kind === 'tech' ? `Already researched in every later war. ${prizeStep(p).text}` : PRIZE[p.kind].text);

export function pickSystemAt(c, i) {
  if (c.stage !== 'pick' || !choices(c)[i]) return false;
  c.pick = i;
  return true;
}
/** On from the map: to the ships, or straight to the war when there are none to choose. */
export function toFleet(c) {
  if (c.stage !== 'pick' || c.pick == null) return false;
  c.stage = 'fleet';
  c.take = best(c);
  return true;
}
/** Back to the map (not when trying a lost war again: that is the same war). */
export function toMap(c) { if (c.stage !== 'fleet' || c.again) return false; c.stage = 'pick'; return true; }
const worth = (s) => rankOf(s) * 10 + (s.xp || 0) * 0.1 + CLASSES[s.cls].power + (s.mod ? 1 : 0);
/** The ships most worth taking, for a start. */
const best = (c) => c.roster.map((s, i) => i).sort((a, b) => worth(c.roster[b]) - worth(c.roster[a]) || a - b).slice(0, places(c)).sort((a, b) => a - b);
export function toggleShip(c, i) {
  if (c.stage !== 'fleet' || !c.roster[i]) return false;
  if (c.take.includes(i)) c.take = c.take.filter((x) => x !== i);
  else if (c.take.length < places(c)) c.take = [...c.take, i].sort((a, b) => a - b);
  else return false;
  return true;
}
/** What createGame needs for the war picked: the match, and what you bring to it (`carry`). */
export function warSetup(c) {
  const o = current(c), n = (k) => c.prizes.filter((p) => p.kind === k).length;
  return {
    seed: o.seed, system: o.system, winBy: o.winBy,
    players: [{ faction: c.faction, name: c.name }, ...o.rivals.map((f) => ({ faction: f, name: FACTIONS[f].short, ai: o.level }))],
    carry: {
      owner: 0, guns: GUNS[c.war], foes: foesOf(c, o), ships: c.take.map((i) => c.roster[i]), credits: 300 * n('credits'), extra: n('ship'), agents: n('agent'),
      tech: c.prizes.filter((p) => p.kind === 'tech').map((p) => p.line),
    },
  };
}
export function startWar(c) {
  if (c.stage !== 'fleet') return false;
  c.stage = 'war';
  return true;
}
/** Is this match the war the campaign is on? */
export const isWarOf = (c, game) => !!c && !!game?.campaign && c.stage === 'war' && game.campaign.id === c.id && game.campaign.war === c.war;
/** Your ships that can go on to the next war: named warships and tenders, with their crews and modules. */
export const survivors = (game, owner = 0) => game.ships
  .filter((s) => s.owner === owner && !s.st.civil && !s.fake && s.courier == null && !s.derelict && s.hull > 0)
  .map((s) => ({ name: s.name, cls: s.cls, xp: s.xp || 0, perks: [...(s.perks || [])], mod: s.mod || null, kills: s.kills || 0 }));
/** The war is over. Won: the prize and the ships that lived come along. Lost: once, it may be tried again as it was. */
export function finishWar(c, game, won) {
  if (!isWarOf(c, game)) return false;
  const o = current(c);
  c.log.push({ name: o.name, won, time: Math.round(game.time) });
  if (!won) { c.stage = c.retry ? 'lost' : 'over'; return true; }
  if (o.prize) c.prizes.push(o.prize);
  c.roster = survivors(game); c.take = []; c.again = false;
  c.path.push(c.pick); c.pick = null; c.war += 1;
  if (c.war >= WARS) { c.stage = 'over'; c.won = true; } else c.stage = 'pick';
  return true;
}
/** Try the lost war again: the same system, with the ships you had before it. */
export function retryWar(c) {
  if (c.stage !== 'lost' || !c.retry) return false;
  c.retry = false; c.again = true; c.stage = 'fleet';
  return true;
}

// ---- Kept in the browser, beside the saved match -------------------------------------------------
const KEY = 'perihelion2-campaign';
export const packCamp = (c) => JSON.stringify(c);
export function unpackCamp(text) {
  try { const c = JSON.parse(text); return c && c.v === 1 && Array.isArray(c.wars) && c.wars.length === WARS && FACTIONS[c.faction] ? c : null; } catch { return null; }
}
export function storeCamp(c) { try { localStorage.setItem(KEY, packCamp(c)); return true; } catch { return false; } }
export function loadCamp() { try { const t = localStorage.getItem(KEY); return t ? unpackCamp(t) : null; } catch { return null; } }
export function clearCamp() { try { localStorage.removeItem(KEY); } catch { /* private mode */ } }
/** The classes of new ships that come with you: what is left of the starting fleet, then the extra frigates won. */
export function newShips(c) {
  const o = current(c), fresh = FACTIONS[c.faction].start.slice(0, SYSTEMS[o.system].start), n = fresh.length;
  for (const i of c.take) { const k = fresh.indexOf(c.roster[i].cls); if (k >= 0) fresh.splice(k, 1); }
  return [...fresh.slice(0, Math.max(0, n - c.take.length)), ...c.prizes.filter((p) => p.kind === 'ship').map(() => 'frigate')];
}

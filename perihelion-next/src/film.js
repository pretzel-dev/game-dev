// The film of a match: what the end screen needs to play the whole war back
// (src/filmview.js draws it). Kept in game.film as plain JSON and written by the
// sim as it runs. It only reads the game: no dice, nothing changed.
//
// film = {
//   every    seconds between frames (doubles, dropping every other frame, when a match runs long)
//   own0     who held each world at the start; own: every change since, flat [t, world, owner, ...]
//   homes    each side's capital at the start
//   ships    { id: [owner, class] } as first seen
//   frames   [t, [id, x, z, ...] in flight, [id, world, ...] in orbit]
//   moments  what happened, as it happened: { t, k: kind, ... }
// }
// Worlds' places are not kept: posAt() gives them for any time.
const EVERY = 20, MAX_FRAMES = 360, MAX_SPARKS = 400;
export const FILM_CLASSES = ['corvette', 'frigate', 'escort', 'battleship', 'tender', 'freighter'];

/** The film of this game, begun on first use. */
function filmOf(game) {
  if (!game.film) {
    game.film = {
      every: EVERY, own0: game.bodies.map((b) => b.owner), own: [], homes: game.bodies.filter((b) => b.home).map((b) => b.id),
      ships: {}, frames: [], moments: [], sparks: 0,
    };
    owners.set(game.film, game.film.own0.slice());
  }
  return game.film;
}
// Who holds what as far as the film knows; worked out again for a loaded game.
const owners = new WeakMap();
function changes(game, f) {
  let now = owners.get(f);
  if (!now) { now = ownersAt(f, Infinity); owners.set(f, now); }
  for (const b of game.bodies) if (b.owner !== now[b.id]) { now[b.id] = b.owner; f.own.push(r1(game.time), b.id, b.owner); }
}
/** Who held each world at time t. */
export function ownersAt(film, t) {
  const now = film.own0.slice();
  for (let i = 0; i < film.own.length && film.own[i] <= t; i += 3) now[film.own[i + 1]] = film.own[i + 2];
  return now;
}
const r1 = (v) => Math.round(v * 10) / 10;

/** Keep a frame if one is due (or now, at the start and the end). */
export function record(game, now = false) {
  if (game.noFilm) return; // (for tests)
  const f = filmOf(game), last = f.frames[f.frames.length - 1];
  if (last && (now ? game.time <= last[0] : game.time - last[0] < f.every - 0.5)) return;
  changes(game, f);
  const fly = [], orbit = [];
  for (const s of game.ships) {
    if (s.dead) continue;
    if (!f.ships[s.id]) f.ships[s.id] = [s.owner, FILM_CLASSES.indexOf(s.cls)];
    if (s.at !== null) orbit.push(s.id, s.at); else fly.push(s.id, Math.round(s.x), Math.round(s.z));
  }
  f.frames.push([r1(game.time), fly, orbit]);
  if (f.frames.length > MAX_FRAMES) { f.frames = f.frames.filter((_, i) => i % 2 === 0); f.every *= 2; }
}

/** Called for every event as it is noted: the ones worth seeing again are kept. */
export function filmNote(game, e) {
  if (game.noFilm) return;
  const f = filmOf(game), t = r1(game.time);
  const keep = (k, o, rest) => f.moments.push({ t, k, o, ...rest });
  const at = (p) => ({ x: Math.round(p.x), z: Math.round(p.z) });
  switch (e.type) {
    case 'captured': changes(game, f); keep('take', e.owner, { b: e.at, from: e.from, ...(game.bodies[e.at].home ? { cap: 1 } : {}) }); break;
    case 'moved': keep('moved', e.owner, { b: e.at }); break;
    case 'eliminated': changes(game, f); keep('out', e.owner, { by: e.by }); break;
    case 'lost': keep('lost', e.owner, { by: e.by, s: e.ship, n: e.name, ...at(e) }); break;
    case 'raided': keep('raid', e.owner, { by: e.by, s: e.ship, ...at(e) }); break;
    case 'boarded': { const s = game.ships.find((x) => x.id === e.ship); if (s) keep('board', e.owner, { from: e.from, s: e.ship, n: e.name, ...at(s) }); break; }
    case 'megaDone': keep('mega', e.owner, { b: e.at, key: e.key }); break;
    case 'strike': { const k = game.strikes[game.strikes.length - 1]; keep('strike', e.owner, { b: e.at, t1: r1(k.t1), p: [k.x0, k.z0, k.cx, k.cz, k.x1, k.z1].map(Math.round) }); break; }
    case 'struck': keep('hit', e.owner, { b: e.at }); break;
    case 'rockHit': keep('hit', e.owner, { b: e.at, rock: 1 }); break;
    case 'strikeDown': keep('down', e.owner, { b: e.at }); break;
    // Shots and damage: where a battle is going on. One every few seconds in a place is enough.
    case 'system': case 'salvo': {
      const s = game.ships.find((x) => x.id === e.ship);
      if (!s || f.sparks >= MAX_SPARKS) break;
      const p = at(s);
      for (let i = f.moments.length - 1; i >= 0 && f.moments[i].t > t - 8; i--) { const m = f.moments[i]; if (m.k === 'spark' && Math.hypot(m.x - p.x, m.z - p.z) < 25) return; }
      f.sparks++; keep('spark', e.owner, p);
      break;
    }
    default:
  }
}

/** The film, for sending to other players: only once the match is over (until then it would give everything away). */
export const filmFor = (game) => (game.over && game.film) || null;

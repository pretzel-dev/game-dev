// Saved solo games: the whole match as text, kept in the browser, so a closed tab or a locked phone loses
// nothing. No DOM here; main.js decides when to save and shows Continue.
import { prepare, rng } from './sim.js';
import { createAI } from './ai.js';

const KEY = 'perihelion2-game';
/** Raise when a change to the game's data would break an older save: older ones are then dropped. */
export const SAVE_V = 2;
// Worked out again on loading, or only for drawing.
const DERIVED = new Set(['rand', 'homes', 'bp', 'bv', 'fx', 'planets', 'moons', 'blockers', 'placedAt']);
const RECENT = 120; // seconds of events worth keeping

export function pack(game, ais, players) {
  const g = {};
  for (const k of Object.keys(game)) if (!DERIVED.has(k)) g[k] = game[k];
  g.events = game.events.filter((e) => e.t > game.time - RECENT);
  const ai = ais.map((a) => { const { rand, d, known, ...rest } = a; void rand; void d; return { ...rest, known: [...known] }; });
  return JSON.stringify({ v: SAVE_V, at: Date.now(), players, g, ai }, (k, v) => (k === 'st' || k === 'was' ? undefined : v));
}
/** The game, its AIs and the players, ready to play on; null when the text is not a save this version can read. */
export function unpack(text) {
  try {
    const d = JSON.parse(text);
    if (!d || d.v !== SAVE_V || !d.g || !Array.isArray(d.g.bodies)) return null;
    const game = d.g;
    game.fx = [];
    prepare(game);
    const eco = game.eco.slice();
    const ais = d.ai.map((a) => {
      const { known, ...rest } = a;
      return Object.assign(createAI(game, a.owner, a.level, game.seed), rest, { known: new Map(known), rand: rng(game.seed * 31 + a.owner * 977 + Math.floor(game.time)) });
    });
    game.eco = eco;
    return { game, ais, players: d.players, at: d.at };
  } catch { return null; }
}

// Two slots: the campaign's war has its own, so an ordinary match never replaces it.
const slot = (war) => (war ? `${KEY}-war` : KEY);
export function store(game, ais, players) { try { localStorage.setItem(slot(game.campaign), pack(game, ais, players)); return true; } catch { return false; } } // (private mode, or no room)
export function has(war = false) { try { return !!localStorage.getItem(slot(war)); } catch { return false; } }
export function clear(war = false) { try { localStorage.removeItem(slot(war)); } catch { /* private mode */ } }
/** The saved game, or null. */
export function load(war = false) {
  try { const t = localStorage.getItem(slot(war)); const s = t && unpack(t); if (t && !s) clear(war); return s || null; } catch { return null; }
}

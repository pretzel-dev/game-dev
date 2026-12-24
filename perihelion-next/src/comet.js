// The comet: one crosses every system, once, round the star and out again. It is worked out from the seed and the
// clock alone (no state, nothing to save or send), and the rules never look at it. Drawing is in gfx/comet.js.
import { rng, starOf, posAt } from './sim.js';

const NAMES = ['Ardent', 'Calloway', 'Dray', 'Ellery', 'Farrow', 'Hallam', 'Imber', 'Jessamy', 'Lorne', 'Marrack', 'Orrin', 'Pell', 'Quill', 'Rook', 'Selwyn', 'Tamsin', 'Vane', 'Yarrow'];
const paths = new WeakMap();

/** Its path: `q` closest distance to the star, `T` when it is there, and the directions of the closest point and of travel there. */
export function cometPath(game) {
  let c = paths.get(game);
  if (c) return c;
  const r = rng((game.seed || 1) * 7 + 90001), gm = starOf(game).gm;
  const near = game.bodies.filter((b) => b.kind === 'planet').sort((a, b) => a.r - b.r), world = near[Math.min(1, near.length - 1)];
  const au = world.r, name = `Comet ${NAMES[Math.floor(r() * NAMES.length)]}`;
  let best = Infinity;
  // Of a few dozen such paths, the one that comes by the second world at about a quarter of its distance from the star.
  for (let k = 0; k < 40; k++) {
    const q = au * (0.4 + r() * 0.22), year = 2 * Math.PI * Math.sqrt(au ** 3 / gm), T = year * (0.11 + r() * 0.09);
    const w = r() * Math.PI * 2, node = r() * Math.PI * 2, inc = (0.3 + r() * 0.6) * (r() < 0.5 ? 1 : -1);
    const turn = (x, z) => { const y = z * Math.sin(inc), z2 = z * Math.cos(inc); return { x: x * Math.cos(node) - z2 * Math.sin(node), y, z: x * Math.sin(node) + z2 * Math.cos(node) }; };
    const p = { q, T, gm, au, name, P: turn(Math.cos(w), Math.sin(w)), Q: turn(-Math.sin(w), Math.cos(w)) };
    let d = Infinity;
    for (let i = 0; i <= 24; i++) { const t = (T * 2 * i) / 24, a = at(p, t), b = posAt(game, world, t); d = Math.min(d, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)); }
    const miss = Math.abs(d / au - 0.25);
    if (miss < best) { best = miss; c = p; }
  }
  paths.set(game, c);
  return c;
}
/** Barker's equation: a fall from very far away, so the path is a parabola and has an exact answer. */
function at(p, t) {
  const A = 1.5 * Math.sqrt(p.gm / (2 * p.q ** 3)) * (t - p.T), B = Math.cbrt(A + Math.sqrt(A * A + 1)), s = B - 1 / B;
  const x = p.q * (1 - s * s), y = 2 * p.q * s, r = p.q * (1 + s * s), ds = Math.sqrt(p.gm / (2 * p.q)) * (2 / (r / p.q)) / (2 * p.q);
  const vx = -2 * p.q * s * ds, vy = 2 * p.q * ds;
  return { x: p.P.x * x + p.Q.x * y, y: p.P.y * x + p.Q.y * y, z: p.P.z * x + p.Q.z * y, vx: p.P.x * vx + p.Q.x * vy, vy: p.P.y * vx + p.Q.y * vy, vz: p.P.z * vx + p.Q.z * vy, r };
}
/** Where it is, how fast, and how far from the star (`r`). */
export const cometAt = (game, t = game.time) => at(cometPath(game), t);

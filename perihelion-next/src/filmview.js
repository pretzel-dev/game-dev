// Plays the film of a match (src/film.js) on a flat map of the system, seen from above, with
// a band of each side's share of the worlds under it that is also the scrubber, and makes a video of it.
// Everything is drawn from the time alone, so any moment can be shown in any order.
import { orbitOffset, posAt, strikePos, megaName, parkRadius } from './sim.js';
import { ownersAt, FILM_CLASSES } from './film.js';
import { shipMark, INK, DIM, NEUTRAL_COLOR } from './render.js';
import { icon } from './icons.js';

const TAU = Math.PI * 2;
const TAIL = 1.4; // film seconds after the last frame, so the last flash plays out
const STAR = { yellow: ['#ff9a4a', '#ffd9a0', '#fff4de'], red: ['#d8401c', '#ff7a4c', '#ffc2a0'], white: ['#5f8cff', '#cfe0ff', '#ffffff'], dust: ['#ff9a4a', '#ffd9a0', '#fff4de'] };
const SQUEEZE = 0.6; // distance from the sun on the map is distance to this power, so the inner worlds have room
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sans = (w, px) => `${w} ${px}px 'Saira Semi Condensed', system-ui, sans-serif`;
const mono = (px) => `500 ${px}px 'IBM Plex Mono', monospace`;
const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

/** What the film shows at any time: draw(ctx, w, h, f) and band(ctx, w, h, f), f in film seconds. */
export function createPainter(game, { colors, names, dateOf }) {
  const film = game.film, frames = film.frames, T = frames[frames.length - 1][0] || 1;
  const dur = clamp(T / 60, 12, 40);
  const color = (o) => (o >= 0 ? colors[o] : NEUTRAL_COLOR);
  const timeOf = (f) => clamp(f / dur, 0, 1) * T, filmOfT = (t) => (t / T) * dur;
  const planets = game.bodies.filter((b) => b.kind === 'planet');
  // The map reaches past the last world as far as ships went, within reason.
  const rMax = (() => {
    const worlds = Math.max(...game.bodies.filter((b) => b.parent === null).map((b) => b.r * (1 + (b.e || 0)))) * 1.02;
    let ships = 0;
    for (const [, fly] of frames) for (let j = 0; j < fly.length; j += 3) ships = Math.max(ships, Math.hypot(fly[j + 1], fly[j + 2]));
    return clamp(ships, worlds, worlds * 1.08);
  })();

  // ---- Ships: one track each, over the frames it is in ----
  const tracks = new Map();
  frames.forEach(([, fly, orbit], i) => {
    const add = (id, p) => { let tr = tracks.get(id); if (!tr) { const [o, c] = film.ships[id]; tracks.set(id, tr = { id, o, cls: FILM_CLASSES[c], from: i, p: [], turns: [], end: null }); } tr.p[i - tr.from] = p; };
    for (let k = 0; k < fly.length; k += 3) add(fly[k], { x: fly[k + 1], z: fly[k + 2] });
    for (let k = 0; k < orbit.length; k += 2) add(orbit[k], { b: orbit[k + 1] });
  });
  for (const m of film.moments) {
    const tr = tracks.get(m.s);
    if (!tr) continue;
    if (m.k === 'board') tr.turns.push([m.t, m.o]);
    if (m.k === 'lost' || m.k === 'raid') tr.end = m;
  }
  const frameAt = (t) => { let a = 0, b = frames.length - 1; while (a < b) { const c = (a + b + 1) >> 1; if (frames[c][0] <= t) a = c; else b = c - 1; } return a; };
  /** A ship at time t: place, how much it is in flight (0 to 1), the world it is over, how solid it is. Null when it is not there. */
  function shipAt(tr, t, i) {
    const n = tr.p.length, t0 = frames[i][0], t1 = i + 1 < frames.length ? frames[i + 1][0] : t0 + 1, u = clamp((t - t0) / (t1 - t0), 0, 1);
    const k = i - tr.from;
    const put = (p, tt) => (p.b !== undefined ? posAt(game, game.bodies[p.b], tt) : p);
    if (tr.end && t >= tr.end.t) return null;
    if (k < -1 || k >= n) return null;
    if (k === -1) { const p = put(tr.p[0], t); return { x: p.x, z: p.z, fly: tr.p[0].b === undefined ? 1 : 0, b: tr.p[0].b, a: u }; }
    const A = tr.p[k];
    if (k === n - 1) {
      if (i === frames.length - 1) { const p = put(A, t); return { x: p.x, z: p.z, fly: A.b === undefined ? 1 : 0, b: A.b, a: 1 }; }
      const p = put(A, t);
      if (!tr.end) return { x: p.x, z: p.z, fly: A.b === undefined ? 1 : 0, b: A.b, a: 1 - u };
      const v = clamp((t - t0) / Math.max(0.1, tr.end.t - t0), 0, 1);
      return { x: p.x + (tr.end.x - p.x) * v, z: p.z + (tr.end.z - p.z) * v, fly: 1, b: undefined, a: 1 };
    }
    const B = tr.p[k + 1], pa = put(A, t), pb = put(B, t), fa = A.b === undefined ? 1 : 0, fb = B.b === undefined ? 1 : 0;
    let x, z;
    if (fa && fb) {
      // In flight on both sides: a smooth curve through the frames around it.
      const P = tr.p[k - 1], N = tr.p[k + 2], p0 = P && P.b === undefined ? P : A, p3 = N && N.b === undefined ? N : B;
      const u2 = u * u, u3 = u2 * u;
      const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (3 * b - a - 3 * c + d) * u3);
      x = cr(p0.x, A.x, B.x, p3.x); z = cr(p0.z, A.z, B.z, p3.z);
    } else { x = pa.x + (pb.x - pa.x) * u; z = pa.z + (pb.z - pa.z) * u; }
    return { x, z, fly: fa + (fb - fa) * u, b: u < 0.5 ? A.b ?? B.b : B.b ?? A.b, a: 1 };
  }
  const ownerOf = (tr, t) => { let o = tr.o; for (const [tt, oo] of tr.turns) if (tt <= t) o = oo; return o; };

  // ---- The map ----
  // Near a planet with moons the map opens out a little, or its moons (and the ships at them) would sit on top of it.
  const reach = new Map(planets.map((p) => [p.id, Math.max(0, ...game.bodies.filter((b) => b.parent === p.id).map((b) => b.r + parkRadius(b)))]));
  const count = new Map(planets.map((p) => [p.id, game.bodies.filter((b) => b.parent === p.id).length]));
  let M = 160, cx = 0, cy = 0, k = 1; // half-width of the map, its middle, and the size of marks
  const flat = (x, z) => { const r = Math.hypot(x, z) || 1e-6, R = (M * Math.pow(r / rMax, SQUEEZE)) / r; return { x: cx + x * R, y: cy + z * R }; };
  const lensAt = (t) => planets.filter((p) => reach.get(p.id) > 0).map((p) => {
    const q = posAt(game, p, t), D = reach.get(p.id), r = Math.hypot(q.x, q.z), g = (M * Math.pow(r / rMax, SQUEEZE)) / r;
    return { x: q.x, z: q.z, D, far: Math.min(D * 6, r * 0.6), A: Math.max(0, (8 + 3 * count.get(p.id)) * k - g * D) };
  });
  function project(x, z, lens) {
    const q = flat(x, z);
    for (const L of lens) {
      const dx = x - L.x, dz = z - L.z, d = Math.hypot(dx, dz);
      if (d < 0.01 || d > L.far) continue;
      const e = d < L.D ? Math.pow(d / L.D, 0.6) : 1 - (d - L.D) / (L.far - L.D);
      q.x += (dx / d) * L.A * e; q.y += (dz / d) * L.A * e;
    }
    return q;
  }
  const sizeOf = (b) => k * (b.kind === 'planet' ? (b.giant ? 4.2 + b.size * 0.4 : 2.4 + b.size * 0.6) : b.kind === 'station' ? (b.size > 1 ? 3 : 1.9) : b.kind === 'moon' ? 1.9 : 1.3);

  // ---- Words ----
  const nameOf = (id) => game.bodies[id].name;
  const captions = (() => {
    const list = [];
    const say = (m, text, o, rank) => list.push({ f: filmOfT(m.t), text, o, rank, m });
    for (const m of film.moments) {
      if (m.k === 'take') say(m, m.cap ? `Capital ${nameOf(m.b)} taken` : `${nameOf(m.b)} taken`, m.o, m.cap ? 6 : m.from >= 0 ? 3 : 1);
      else if (m.k === 'lost') {
        // Several of a side's ships lost to the same enemy at about the same time read as one line.
        const by = m.by ?? -1, prev = [...list].reverse().find((c) => c.m.k === 'lost' && c.o === by && c.m.o === m.o && filmOfT(m.t) - c.f < 0.9);
        if (prev) { prev.n++; prev.text = m.o >= 0 ? `${prev.n} ${names[m.o]} ships lost` : `${prev.n} ships lost`; prev.rank = 3; } else { say(m, `${m.n} lost`, by, 2); list[list.length - 1].n = 1; }
      } else if (m.k === 'board') say(m, `${m.n} boarded`, m.o, 3);
      else if (m.k === 'mega') say(m, `${megaName(game, m.o, m.key)} built`, m.o, 4);
      else if (m.k === 'strike') say(m, `Strike sent to ${nameOf(m.b)}`, m.o, 4);
      else if (m.k === 'hit') say(m, `${m.rock ? 'Rock' : 'Strike'} hits ${nameOf(m.b)}`, m.rock ? -1 : m.o, 5);
      else if (m.k === 'down') say(m, 'Strike shot down', -1, 4);
      else if (m.k === 'out') say(m, `${names[m.o]} is out`, m.by ?? -1, 6);
    }
    // At most three at once: the lesser ones give way.
    const kept = [];
    for (const c of [...list].sort((a, b) => b.rank - a.rank || a.f - b.f)) if (kept.filter((x) => Math.abs(x.f - c.f) < HOLD).length < 3) kept.push(c);
    return kept.sort((a, b) => a.f - b.f);
  })();

  const spot = new Map(); // world -> which side its name is on

  // ---- The still parts, drawn once for each size ----
  let back = null, backKey = '';
  function backdrop(w, h, sc) {
    const key = [w, h, sc, M, cx, cy].join();
    if (key === backKey) return back;
    backKey = key;
    back = document.createElement('canvas'); back.width = Math.round(w * sc); back.height = Math.round(h * sc);
    const g = back.getContext('2d'); g.scale(sc, sc);
    g.fillStyle = '#030404'; g.fillRect(0, 0, w, h);
    const v = g.createRadialGradient(cx, cy, 0, cx, cy, M * 1.25);
    v.addColorStop(0, 'rgba(70,60,48,0.34)'); v.addColorStop(0.3, 'rgba(34,38,46,0.3)'); v.addColorStop(1, 'rgba(10,12,16,0)');
    g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.fillStyle = '#dfe6ff';
    const n = Math.round((w * h) / 900);
    for (let i = 0; i < n; i++) { g.globalAlpha = 0.08 + hash(i + 0.7) ** 4 * 0.5; const s = hash(i + 0.9) < 0.08 ? 1.1 : 0.6; g.fillRect(hash(i + 0.1) * w, hash(i + 0.4) * h, s, s); }
    // Lanes of dust (a young system).
    for (const l of game.lanes || []) {
      g.fillStyle = '#a5815a'; g.globalAlpha = 0.2; g.beginPath();
      for (const [r, back2] of [[l.r1, false], [l.r0, true]]) for (let i = 0; i <= 96; i++) { const a = ((back2 ? 96 - i : i) / 96) * TAU, p = flat(Math.cos(a) * r, Math.sin(a) * r); if (i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); }
      g.fill('evenodd');
    }
    for (const belt of game.belts || [game.belt]) {
      if (!belt || !belt.w) continue;
      g.fillStyle = '#b9ae98';
      for (let i = 0; i < 700; i++) { const a = hash(i + 0.2) * TAU, r = belt.r + (hash(i + 0.5) + hash(i + 0.8)) * 0.5 * belt.w, p = flat(Math.cos(a) * r, Math.sin(a) * r); g.globalAlpha = 0.08 + hash(i + 0.6) * 0.24; const s = k * (0.4 + hash(i + 0.3) * 0.5); g.fillRect(p.x, p.y, s, s); }
    }
    return back;
  }

  function glow(g, x, y, r, c, a) {
    if (a <= 0 || r <= 0) return;
    const s = halo(c);
    g.globalAlpha = Math.min(1, a); g.drawImage(s, x - r, y - r, r * 2, r * 2);
  }
  // Soft round glows, one small picture per colour (cheaper than a gradient each time).
  const halos = new Map();
  function halo(c) {
    let s = halos.get(c);
    if (!s) {
      s = document.createElement('canvas'); s.width = s.height = 128;
      const g = s.getContext('2d'), v = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (let i = 0; i <= 8; i++) v.addColorStop(i / 8, c + Math.round(255 * (1 - i / 8) ** 2.4).toString(16).padStart(2, '0'));
      g.fillStyle = v; g.fillRect(0, 0, 128, 128); halos.set(c, s);
    }
    return s;
  }
  const ring = (g, x, y, r, c, a, w) => { if (a <= 0) return; g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, TAU); g.stroke(); };

  /** The picture at f film seconds, w by h in page pixels (sc device pixels to each). */
  function draw(g, w, h, sc, f, { top = 0, words = 1 } = {}) {
    const t = timeOf(f), wide = w > h * 1.25;
    M = Math.min(w / 2 - 10, (h - top) / 2 - 10); cx = w / 2; cy = top + (h - top) / 2; k = clamp(M / 165, 0.85, 1.5);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(backdrop(w, h, sc), 0, 0);
    g.setTransform(sc, 0, 0, sc, 0, 0);
    g.lineCap = 'butt'; g.lineJoin = 'round'; // (round ends would show as beads where faint pieces of a line meet)
    const lens = lensAt(t), own = ownersAt(film, t), age = (m) => f - filmOfT(m.t);

    // Orbits: a line behind each world that fades round the turn.
    for (const b of game.bodies) {
      if (b.parent !== null || b.kind === 'comet') continue;
      const rock = b.kind === 'asteroid', th = b.phase + (TAU * t) / b.period, span = rock ? 0.5 : 4.6, N = rock ? 8 : 90;
      g.strokeStyle = own[b.id] >= 0 ? color(own[b.id]) : '#aab3b8'; g.lineWidth = rock ? 0.6 : 0.9;
      let p = null;
      for (let i = 0; i <= N; i++) {
        const o = orbitOffset(b, th - (i / N) * span), q = flat(o.x, o.z);
        if (p) { g.globalAlpha = (rock ? 0.25 : 0.55) * (1 - (i - 0.5) / N) ** 1.8; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); }
        p = q;
      }
    }
    // The sun.
    g.globalCompositeOperation = 'lighter';
    const [far, close, disc] = STAR[game.system] || STAR.yellow;
    glow(g, cx, cy, 46 * k, far, 0.5); glow(g, cx, cy, 20 * k, close, 0.9);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1; g.fillStyle = disc; g.beginPath(); g.arc(cx, cy, (game.system === 'white' ? 2.4 : 4.2) * k, 0, TAU); g.fill();

    // Worlds, in their holder's colour.
    const at = game.bodies.map((b) => { const p = posAt(game, b, t); return project(p.x, p.z, lens); });
    const caps = new Set(film.homes);
    for (const m of film.moments) { if (m.t > t) break; if (m.k === 'take' && m.cap) caps.delete(m.b); if (m.k === 'moved') caps.add(m.b); }
    g.globalCompositeOperation = 'lighter';
    for (const b of game.bodies) if (own[b.id] >= 0) glow(g, at[b.id].x, at[b.id].y, sizeOf(b) * (b.kind === 'planet' ? 3.6 : 4.2), color(own[b.id]), 0.4);
    g.globalCompositeOperation = 'source-over';
    for (const b of game.bodies) {
      const p = at[b.id], r = sizeOf(b), o = own[b.id];
      g.globalAlpha = 1; g.fillStyle = o >= 0 ? color(o) : b.kind === 'planet' ? '#8d8b84' : '#6f6d67';
      if (b.kind === 'station') { g.save(); g.translate(p.x, p.y); g.rotate(Math.PI / 4); g.fillRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6); g.restore(); }
      else {
        g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill();
        if (b.kind === 'planet') {
          // Lit by the sun: the far side falls into shade.
          const d = Math.hypot(p.x - cx, p.y - cy) || 1, ux = (p.x - cx) / d, uy = (p.y - cy) / d;
          const v = g.createLinearGradient(p.x - ux * r, p.y - uy * r, p.x + ux * r, p.y + uy * r);
          v.addColorStop(0, 'rgba(255,255,255,0.4)'); v.addColorStop(0.4, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.72)');
          g.fillStyle = v; g.beginPath(); g.arc(p.x, p.y, r + 0.3, 0, TAU); g.fill();
        }
      }
      if (caps.has(b.id)) ring(g, p.x, p.y, r + 3 * k, o >= 0 ? color(o) : INK, 0.9, 1.1 * k);
    }

    // Ships: where each is, then nudged apart so a fleet reads as several marks.
    const i = frameAt(t), marks = [];
    for (const tr of tracks.values()) {
      const s = shipAt(tr, t, i);
      if (!s || s.a <= 0.02) continue;
      const q = project(s.x, s.z, lens), civil = tr.cls === 'freighter', a0 = hash(tr.id) * TAU + f * 0.25;
      const out = s.b !== undefined ? (sizeOf(game.bodies[s.b]) + 6 * k) * (1 - s.fly) + 1.6 * s.fly : 1.6;
      marks.push({ tr, s, q, civil, x: q.x + Math.cos(a0) * out, y: q.y + Math.sin(a0) * out, a0, o: ownerOf(tr, t) });
    }
    const war = marks.filter((m) => !m.civil), gap = 6.6 * k;
    for (let n = 0; n < 10; n++) {
      for (let a = 0; a < war.length; a++) for (let b = a + 1; b < war.length; b++) {
        const A = war[a], B = war[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01;
        if (d >= gap) continue;
        const push = ((gap - d) / d) * 0.25; A.x -= dx * push; A.y -= dy * push; B.x += dx * push; B.y += dy * push;
      }
      for (const m of war) {
        if (m.s.b === undefined || m.s.fly > 0.5) continue;
        const c = at[m.s.b], min = sizeOf(game.bodies[m.s.b]) + 5.5 * k, dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy) || 0.01;
        if (d < min) { m.x += (dx / d) * (min - d); m.y += (dy / d) * (min - d); }
      }
    }
    // Wakes: where each warship has just been.
    const J = 16, back1 = (1.5 * T) / dur / J, past = [];
    for (let j = 1; j <= J; j++) { const tt = t - j * back1; if (tt < 0) break; past.push({ t: tt, i: frameAt(tt), lens: lensAt(tt) }); }
    for (const m of marks) {
      const c = color(m.o), size = (m.tr.cls === 'battleship' ? 3.5 : m.tr.cls === 'corvette' ? 3.3 : 3.1) * k;
      let head = null, prev = { x: m.x, y: m.y }, pf = m.s.fly;
      const ox = m.x - m.q.x, oy = m.y - m.q.y;
      g.strokeStyle = c;
      for (let j = 0; j < past.length; j++) {
        const P = past[j], s = shipAt(m.tr, P.t, P.i);
        if (!s) break;
        const q = project(s.x, s.z, P.lens), x = q.x + ox, y = q.y + oy;
        if (!head && j < 3 && Math.hypot(prev.x - x, prev.y - y) > 0.4) head = Math.atan2(prev.y - y, prev.x - x);
        const flying = Math.min(pf, s.fly);
        if (flying > 0.02) {
          g.globalAlpha = (m.civil ? 0.16 : 0.62) * flying * (1 - j / J) ** 1.6 * m.s.a; g.lineWidth = (m.civil ? 0.8 : 1.7 * (1 - (j / J) * 0.7)) * k;
          g.beginPath(); g.moveTo(prev.x, prev.y); g.lineTo(x, y); g.stroke();
        }
        prev = { x, y }; pf = s.fly;
      }
      if (m.civil) { g.globalAlpha = 0.55 * m.s.a; g.fillStyle = c; g.beginPath(); g.arc(m.x, m.y, 0.95 * k, 0, TAU); g.fill(); continue; }
      if (m.s.fly < 0.3 || head === null) head = m.s.b !== undefined ? Math.atan2(m.y - at[m.s.b].y, m.x - at[m.s.b].x) + Math.PI / 2 : m.a0;
      shipMark(g, m.tr.cls, m.x, m.y, head, size + 1.1 * k, '#030404', false, 0.85 * m.s.a); // a dark edge keeps marks apart
      shipMark(g, m.tr.cls, m.x, m.y, head, size, c, false, m.s.a);
    }

    // What happened: flashes where it happened, fading.
    g.globalCompositeOperation = 'lighter';
    for (const m of film.moments) {
      const a = age(m);
      if (a < 0) break;
      if (m.k === 'strike') {
        // A strike under way: a bright head and the curve it has flown.
        const end = film.moments.find((x) => (x.k === 'hit' || x.k === 'down') && x.o === m.o && x.t > m.t), t1 = Math.min(m.t1, end ? end.t : m.t1);
        const past1 = a - filmOfT(t1 - m.t), fade = past1 > 0 ? 1 - past1 / 0.8 : 1;
        if (fade <= 0) continue;
        const [x0, z0, sx, sz, x1, z1] = m.p, K = { t0: m.t, t1: m.t1, x0, z0, cx: sx, cz: sz, x1, z1, y0: 0, cy: 0, y1: 0 }, now = Math.min(t, t1);
        g.strokeStyle = color(m.o); g.lineWidth = 2 * k;
        let p = null;
        for (let j = 0; j <= 40; j++) { const s = strikePos(K, m.t + ((now - m.t) * j) / 40), q = flat(s.x, s.z); if (p) { g.globalAlpha = 0.9 * fade * (j / 40) ** 1.5; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); } p = q; }
        if (past1 <= 0) { glow(g, p.x, p.y, 12 * k, color(m.o), 1); glow(g, p.x, p.y, 5 * k, '#ffffff', 1); }
        else if (end && end.k === 'down') glow(g, p.x, p.y, 16 * k, '#ffd9a0', fade);
        continue;
      }
      if (a > 1.8 || m.k === 'moved') continue;
      let p;
      if (m.b !== undefined) p = at[m.b];
      else if (m.x !== undefined) p = project(m.x, m.z, lensAt(m.t));
      else continue;
      const out = (life) => 1 - clamp(a / life, 0, 1), grow = (life) => 1 - out(life) ** 3;
      if (m.k === 'spark') { const s = out(0.45); glow(g, p.x, p.y, 9 * k * (0.5 + s * 0.5), '#ffc070', s * 0.75); glow(g, p.x, p.y, 3.5 * k, '#ffffff', s); }
      else if (m.k === 'lost') {
        glow(g, p.x, p.y, 20 * k * (0.4 + 0.6 * grow(0.4)), '#ff9540', out(0.8) ** 1.5); glow(g, p.x, p.y, 10 * k, '#ffffff', out(0.4));
        ring(g, p.x, p.y, 16 * k * grow(0.9), '#ffd2a0', out(0.9) ** 1.5, 1.1 * k);
        g.strokeStyle = '#ffe2bd'; g.lineWidth = 1 * k; g.globalAlpha = out(0.7);
        g.beginPath(); for (let j = 0; j < 6; j++) { const an = hash(m.t + j) * TAU, r1 = (4 + 12 * hash(m.t + j + 9)) * k * grow(0.7); g.moveTo(p.x + Math.cos(an) * r1 * 0.6, p.y + Math.sin(an) * r1 * 0.6); g.lineTo(p.x + Math.cos(an) * r1, p.y + Math.sin(an) * r1); } g.stroke();
      } else if (m.k === 'raid') { glow(g, p.x, p.y, 9 * k, '#ff9540', out(0.7) * 0.7); }
      else if (m.k === 'board') { ring(g, p.x, p.y, (14 - 8 * grow(0.8)) * k, color(m.o), out(1.4), 1.4 * k); glow(g, p.x, p.y, 12 * k, color(m.o), out(0.8)); }
      else if (m.k === 'take') {
        const big = m.cap ? 2.3 : 1, r = sizeOf(game.bodies[m.b]);
        glow(g, p.x, p.y, (r + 20 * big) * k, color(m.o), out(1.2)); ring(g, p.x, p.y, r + 24 * big * k * grow(1.3), color(m.o), out(1.3), 1.6 * k);
        if (m.cap) { ring(g, p.x, p.y, r + 34 * k * grow(1.7), '#ffffff', out(1.7) * 0.8, 1.2 * k); glow(g, p.x, p.y, 30 * k, '#ffffff', out(0.5)); }
      } else if (m.k === 'hit') { glow(g, p.x, p.y, 60 * k * (0.4 + 0.6 * grow(0.5)), '#ff9540', out(1.6)); glow(g, p.x, p.y, 26 * k, '#ffffff', out(0.6)); ring(g, p.x, p.y, 46 * k * grow(1.4), '#ffe2bd', out(1.4), 1.8 * k); }
      else if (m.k === 'mega') { for (const d of [0, 6]) ring(g, p.x, p.y, (10 + d + 14 * grow(1.6)) * k, color(m.o), out(1.6), 1.2 * k); }
    }
    g.globalCompositeOperation = 'source-over';

    // Names: capitals always, a world while it changes hands, every planet when there is room.
    const z = words;
    const say = (text, x, y, c, a, font, align = 'left', gapPx = '0px') => {
      g.font = font; g.textAlign = align; g.textBaseline = 'alphabetic';
      try { g.letterSpacing = gapPx; } catch { /* older browsers */ }
      g.globalAlpha = a; g.lineWidth = 3; g.strokeStyle = 'rgba(3,4,4,0.85)'; g.strokeText(text, x, y); g.fillStyle = c; g.fillText(text, x, y);
      try { g.letterSpacing = '0px'; } catch { /* older browsers */ }
    };
    const lab = new Map();
    for (const b of planets) if (M > 200) lab.set(b.id, [DIM, 0.8]);
    for (const id of caps) lab.set(id, [own[id] >= 0 ? color(own[id]) : INK, 1]);
    for (const m of film.moments) { const a = age(m); if (a < 0) break; if (a < 2 && (m.k === 'take' || m.k === 'hit' || m.k === 'mega')) lab.set(m.b, [color(m.o), Math.max(clamp((2 - a) * 2, 0, 1), caps.has(m.b) ? 1 : 0)]); }
    // Beside the world, where it covers the least; a name stays where it was unless somewhere else is clearly better.
    const boxes = [], busy = [...at.map((p, id) => [p.x, p.y, sizeOf(game.bodies[id]) + k]), ...war.map((m) => [m.x, m.y, 3.4 * k])];
    for (const [id, [c, a]] of [...lab].sort((x, y) => caps.has(y[0]) - caps.has(x[0]) || y[1][1] - x[1][1])) {
      const p = at[id], text = nameOf(id).toUpperCase(), font = sans(600, 9 * z), hh = 7 * z;
      g.font = font; const tw = g.measureText(text).width + text.length * z;
      let best = null;
      for (let n = 0; n < 16; n++) {
        const an = ((n % 8) / 8) * TAU + Math.PI / 2, r = sizeOf(game.bodies[id]) + (n < 8 ? 6 : 15) * k, ux = Math.cos(an), uy = Math.sin(an);
        const x = clamp(p.x + ux * r + (ux * 0.5 - 0.5) * tw, 4, w - tw - 4), y = clamp(p.y + uy * r + (uy * 0.5 + 0.5) * hh, top + 12 * z, h - 4);
        let cost = n < 8 ? 0 : 0.8;
        for (const [bx, by, br] of busy) if (bx + br > x - 1 && bx - br < x + tw && by + br > y - hh - 1 && by - br < y + 1) cost += 1;
        for (const q of boxes) if (x < q[2] + 3 && x + tw > q[0] - 3 && y - hh < q[3] + 2 && y > q[1] - 2) cost += 6;
        if (spot.get(id) === n) cost -= 1.5;
        if (!best || cost < best.cost) best = { cost, x, y, n };
      }
      spot.set(id, best.n);
      if (best.cost >= 4 && !caps.has(id)) continue;
      boxes.push([best.x, best.y - hh, best.x + tw, best.y]);
      say(text, best.x, best.y, c, a, font, 'left', `${z}px`);
    }

    // Corners: the date, each side's worlds, and what just happened.
    const pad = 10 * z;
    say(dateOf(t), pad, top + 17 * z, INK, 1, mono(10.5 * z));
    names.forEach((n, o) => {
      const y = top + (17 + o * 15) * z, num = String(own.filter((x) => x === o).length);
      say(num, w - pad, y, color(o), 1, mono(11 * z), 'right'); say(n, w - pad - 20 * z, y, color(o), 1, sans(600, 11.5 * z), 'right');
    });
    const live = captions.filter((c) => f >= c.f && f < c.f + HOLD).reverse();
    live.forEach((c, j) => {
      const a = f - c.f, y = h - pad - j * 17 * z;
      say(c.text, pad + (1 - clamp(a / 0.2, 0, 1)) * -6, y, c.o >= 0 ? color(c.o) : INK, clamp(a / 0.2, 0, 1) * clamp((HOLD - a) / 0.5, 0, 1), sans(600, (wide ? 15 : 13.5) * z));
    });
    g.globalAlpha = 1;
  }

  // ---- The band: each side's share of the worlds over time ----
  const steps = [[0, film.own0.slice()]];
  for (let j = 0; j < film.own.length; j += 3) {
    const [tt, b, o] = film.own.slice(j, j + 3), was = steps[steps.length - 1];
    if (was[0] === tt) was[1][b] = o; else { const next = was[1].slice(); next[b] = o; steps.push([tt, next]); }
  }
  const total = game.bodies.filter((b) => b.kind !== 'comet').length;
  function band(g, x, y, w, h, f) {
    g.globalAlpha = 1; g.fillStyle = '#15181a'; g.fillRect(x, y, w, h);
    // The first side grows from the bottom, the others from the top; what nobody holds is the dark between.
    steps.forEach(([tt, own], j) => { // (a hair of overlap hides the seams)
      const x0 = x + (tt / T) * w, x1 = x + ((j + 1 < steps.length ? steps[j + 1][0] : T) / T) * w;
      let topY = y;
      names.forEach((_, o) => {
        const q = (own.reduce((n, v) => n + (v === o), 0) / total) * h;
        g.fillStyle = color(o);
        if (o === 0) g.fillRect(x0, y + h - q, Math.min(x1 + 0.4, x + w) - x0, q); else { g.fillRect(x0, topY, Math.min(x1 + 0.4, x + w) - x0, q); topY += q; }
      });
    });
    const px = x + clamp(f / dur, 0, 1) * w;
    g.fillStyle = 'rgba(3,4,4,0.62)'; g.fillRect(px, y, x + w - px, h);
    g.fillStyle = '#ffffff'; g.fillRect(clamp(px - 1, x, x + w - 2), y - 3, 2, h + 6);
  }
  return { draw, band, dur, end: dur + TAIL, T, timeOf };
}
const HOLD = 2.4; // film seconds a caption stays

/** The kinds of video this browser can record, best first. */
const KINDS = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
export const videoKind = () => {
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null;
  return KINDS.find((t) => MediaRecorder.isTypeSupported(t)) || null;
};

/** Put the film into `root`. Returns { stop, seek, play, pause }; call stop() when the screen closes. */
export function createFilm(root, game, opts) {
  const paint = createPainter(game, opts), kind = videoKind();
  const btn = (cls, ic, word) => `<button class="fbtn ${cls}">${icon(ic)}<span>${word}</span></button>`;
  root.innerHTML = `<canvas class="fmap"></canvas><div class="fbar">${btn('fplay', 'play', 'Play')}<canvas class="fband" tabindex="0" role="slider" aria-label="Time" aria-valuemin="0" aria-valuemax="100"></canvas>${kind ? btn('fsave', 'arrived', 'Video') : ''}</div>`;
  const map = root.querySelector('.fmap'), strip = root.querySelector('.fband'), playB = root.querySelector('.fplay'), saveB = root.querySelector('.fsave');
  const g = map.getContext('2d', { alpha: false }), sg = strip.getContext('2d');
  let f = 0, on = false, raf = 0, last = 0, gone = false, job = null, drag = false;
  const set = (b, ic, word) => { b.innerHTML = `${icon(ic)}<span>${word}</span>`; };

  function show() {
    if (gone) return;
    const sc = clamp(window.devicePixelRatio || 1, 1, 3);
    for (const c of [map, strip]) { const w = Math.round(c.clientWidth * sc), h = Math.round(c.clientHeight * sc); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } }
    if (!map.clientWidth) return;
    paint.draw(g, map.width / sc, map.height / sc, sc, f, { words: map.clientWidth > 560 ? 1.15 : 1 });
    const w = strip.width / sc, h = strip.height / sc;
    sg.setTransform(sc, 0, 0, sc, 0, 0); sg.clearRect(0, 0, w, h);
    paint.band(sg, 0, 6, w, h - 12, f);
    strip.setAttribute('aria-valuenow', Math.round(clamp(f / paint.dur, 0, 1) * 100)); strip.setAttribute('aria-valuetext', opts.dateOf(paint.timeOf(f)));
  }
  function tick(now) {
    raf = 0;
    if (gone || !on) return;
    if (!drag) f += Math.min(0.25, (now - last) / 1000);
    last = now;
    if (f >= paint.end) { f = paint.end; pause(); }
    show();
    if (on) raf = requestAnimationFrame(tick);
  }
  function play() { if (gone || on) return; if (f >= paint.end - 0.05) f = 0; on = true; last = performance.now(); set(playB, 'pause', 'Pause'); raf = requestAnimationFrame(tick); }
  function pause() { on = false; cancelAnimationFrame(raf); raf = 0; set(playB, 'play', 'Play'); }
  function seek(x) { f = clamp(x, 0, paint.end); if (!on) show(); }
  const toggle = () => (on ? pause() : play());

  playB.addEventListener('click', toggle);
  map.addEventListener('click', toggle);
  const scrub = (e) => { const r = strip.getBoundingClientRect(); seek(clamp((e.clientX - r.left) / r.width, 0, 1) * paint.dur); show(); };
  strip.addEventListener('pointerdown', (e) => { drag = true; try { strip.setPointerCapture(e.pointerId); } catch { /* already up */ } scrub(e); });
  strip.addEventListener('pointermove', (e) => { if (drag) scrub(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) strip.addEventListener(n, () => { drag = false; });
  strip.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (d) { e.preventDefault(); seek(f + d); show(); } else if (e.key === 'Home') seek(0); else if (e.key === 'End') seek(paint.end); else if (e.key === ' ') { e.preventDefault(); toggle(); }
  });

  // ---- The video: the film played through once on a canvas of its own while the browser records it ----
  function makeVideo() {
    const W = 380, H = 470, sc = 1080 / 380, c = document.createElement('canvas');
    c.width = 1080; c.height = 2 * Math.round((H * sc) / 2);
    const cg = c.getContext('2d', { alpha: false }), vp = createPainter(game, opts);
    const frame = (x) => {
      vp.draw(cg, W, H - 44, sc, x);
      cg.setTransform(sc, 0, 0, sc, 0, 0); cg.globalAlpha = 1; cg.fillStyle = '#030404'; cg.fillRect(0, H - 44, W, 44);
      vp.band(cg, 10, H - 36, W - 20, 24, x);
    };
    frame(0);
    const rec = new MediaRecorder(c.captureStream(30), { mimeType: kind, videoBitsPerSecond: 5e6 }), parts = [];
    const my = { rec, raf: 0, stop() { cancelAnimationFrame(my.raf); if (rec.state !== 'inactive') rec.stop(); for (const tr of rec.stream.getTracks()) tr.stop(); } };
    let x = 0, was = performance.now(), pc = -1;
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    rec.onerror = () => { if (job === my) { my.stop(); job = null; set(saveB, 'arrived', 'Video'); } };
    rec.onstop = () => {
      if (gone || job !== my) return; // stopped part way
      job = null;
      const type = kind.split(';')[0], file = new File(parts, `perihelion.${type.endsWith('mp4') ? 'mp4' : 'webm'}`, { type });
      // Sharing has to come straight from a tap, and the tap that began this was a while ago: ask for another.
      let canShare = false;
      try { canShare = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch { /* no */ }
      if (canShare) { ready = file; set(saveB, 'arrived', 'Share'); } else { opts.download(file); set(saveB, 'arrived', 'Video'); }
    };
    const step = (now) => {
      if (job !== my) return;
      if (rec.state === 'recording') x += Math.min(0.5, (now - was) / 1000);
      was = now;
      if (x >= vp.end) { my.stop(); return; }
      frame(x);
      const p = Math.floor((x / vp.end) * 100);
      if (p !== pc) { pc = p; set(saveB, 'close', `${p}%`); }
      my.raf = requestAnimationFrame(step);
    };
    job = my;
    rec.start(1000);
    my.raf = requestAnimationFrame(step);
  }
  let ready = null;
  if (saveB) saveB.addEventListener('click', async () => {
    if (ready) { await opts.share(ready); return; }
    if (job) { const j = job; job = null; j.stop(); set(saveB, 'arrived', 'Video'); return; }
    pause();
    try { await fonts(); if (!gone && !job) makeVideo(); } catch { job = null; set(saveB, 'arrived', 'Video'); }
  });

  let resume = false;
  const hidden = () => {
    if (document.hidden) { resume = on; pause(); if (job && job.rec.state === 'recording') job.rec.pause(); }
    else { if (resume) play(); if (job && job.rec.state === 'paused') job.rec.resume(); }
  };
  document.addEventListener('visibilitychange', hidden);
  const ro = new ResizeObserver(() => { if (!on) show(); });
  ro.observe(map);
  function stop() {
    if (gone) return;
    gone = true; on = false; cancelAnimationFrame(raf);
    document.removeEventListener('visibilitychange', hidden); ro.disconnect();
    if (job) { const j = job; job = null; j.stop(); }
  }
  const fonts = () => Promise.all([sans(600, 12), mono(12)].map((x) => document.fonts.load(x))).catch(() => {});
  fonts().then(show);
  show();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden) play();
  return { stop, seek, play, pause, get at() { return f; }, get playing() { return on; }, end: paint.end };
}

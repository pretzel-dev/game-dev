// How a true-scale system is laid out: how many worlds, how big, how far apart, and where the rocks are. Each match rolls
// one of several shapes, and two settings from the menu (`map`) lean on the numbers. Plain data from the seed; sim.js
// turns it into bodies. The other kinds of system keep their own older layout in sim.js.

/** Shapes, with how often each turns up. inner, giants: how many (from, to); gap: how much further out each world is than the last. */
export const SHAPES = {
  ordered: { name: 'Ordered', w: 2, inner: [2, 4], giants: [1, 3], gap: [1.36, 1.62], out: [1.4, 1.7], rocks: [3, 6], belts: 1 },
  crowded: { name: 'Crowded', w: 2, inner: [5, 7], giants: [1, 1], gap: [1.17, 1.3], out: [1.4, 1.6], rocks: [1, 4], belts: 1, small: true },
  giants: { name: 'Giants', w: 2, inner: [2, 2], giants: [3, 4], gap: [1.4, 1.6], out: [1.28, 1.5], rocks: [2, 5], belts: 1, moons: 5 },
  broken: { name: 'Broken', w: 2, inner: [2, 3], giants: [1, 2], gap: [1.45, 1.75], out: [1.5, 1.8], rocks: [10, 14], belts: 2 },
  inward: { name: 'Hot giant', w: 2, inner: [2, 4], giants: [1, 2], gap: [1.32, 1.55], out: [1.4, 1.7], rocks: [2, 5], belts: 1, hot: true },
  scattered: { name: 'Scattered', w: 2, inner: [3, 5], giants: [1, 3], gap: [1.24, 1.9], out: [1.3, 1.95], rocks: [3, 7], belts: 1, wild: true },
  twins: { name: 'Twin worlds', w: 2, inner: [3, 4], giants: [1, 2], gap: [1.36, 1.6], out: [1.4, 1.65], rocks: [2, 4], belts: 0, twin: true },
};
export const MAP_OPTS = { worlds: ['any', 'few', 'many'], spread: ['any', 'near', 'far'] };
const HOME_MAX = 1150, ALL_MAX = 1800; // how far out a capital, and any world, may lie (in the plain game's units)

/**
 * homes: { inner: [owners], rocky: [owners], giant: [owners], far: [owners] }, by where each power lives.
 * Returns { shape, specs, belts, rocks }: planets from the star outward, bands of rock, and where each rock goes.
 */
export function layOut(rand, homes, U, base, { worlds = 'any', spread = 'any' } = {}) {
  const between = (a, b) => a + rand() * (b - a), whole = (a, b) => a + Math.floor(rand() * (b - a + 1));
  const keys = Object.keys(SHAPES).filter((k) => !(worlds === 'few' && k === 'crowded') && !(worlds === 'many' && k === 'ordered'));
  let n = rand() * keys.reduce((s, k) => s + SHAPES[k].w, 0), shape = keys[0];
  for (const k of keys) { n -= SHAPES[k].w; if (n <= 0) { shape = k; break; } }
  const S = SHAPES[shape], more = worlds === 'many' ? 1 : worlds === 'few' ? -1 : 0;
  const rocky = [...homes.inner, ...homes.rocky];
  const nInner = Math.max(rocky.length + 1, whole(...S.inner) + more), nGiant = Math.max(homes.giant.length, 1, whole(...S.giants) + more);

  // Moons stand well clear of the planet, and of each other.
  const moonsOf = (size, k, big = 0) => Array.from({ length: k }, (_, m) => ({ r: (size * 4 + 9 + m * 10 + rand() * 4) * (size > 3 ? 2.2 : 4), size: m === 0 && big ? big : between(0.4, 1.1) }));
  const some = (a, b) => Math.max(0, whole(a, b) + (more < 0 ? -1 : more && rand() < 0.5 ? 1 : 0));
  const specs = [], ecc = () => (S.wild ? between(0.08, 0.34) : between(0.01, 0.1)), tilt = () => (rand() - 0.5) * (S.wild ? 0.34 : 0.06);
  const put = (o) => specs.push({ owner: -1, giant: false, station: false, e: ecc(), incl: tilt(), ...o });

  if (S.hot) { const size = between(3.2, 4.4); put({ giant: true, size, moons: moonsOf(size, some(1, 2)), e: 0.02, incl: 0 }); }
  // The power that lives close in takes the second rocky world or the third; others take what is left.
  const free = Array.from({ length: nInner - 1 }, (_, i) => i + 1), place = new Map();
  for (const o of homes.inner) place.set(free.splice(Math.min(free.length - 1, rand() < 0.6 ? 0 : 1), 1)[0], o);
  for (const o of homes.rocky) place.set(free.splice(Math.floor(rand() * free.length), 1)[0], o);
  for (let i = 0; i < nInner; i++) {
    const owner = place.get(i) ?? -1, home = owner >= 0;
    const size = home ? between(1.7, 2.6) : S.small ? between(0.9, 1.9) : i === 0 ? between(1, 1.8) : between(1.2, 2.9);
    const twin = S.twin && !home && rand() < 0.75 ? size * between(0.55, 0.8) : 0;
    put({ owner, size, moons: moonsOf(size, home ? whole(1, 2) : twin ? 1 : some(0, S.small ? 1 : 2), twin), ...(home ? { e: between(0.02, 0.09), incl: (rand() - 0.5) * 0.05 } : {}) });
  }
  // (the power on a giant takes the first or the second)
  const seats = homes.giant.map((o, k) => [Math.min(nGiant - homes.giant.length + k, k + (rand() < 0.5 ? 1 : 0)), o]), great = rand() < 0.45 || S.moons ? whole(0, nGiant - 1) : -1;
  for (let k = 1; k < seats.length; k++) seats[k][0] = Math.max(seats[k][0], seats[k - 1][0] + 1);
  for (let i = 0; i < nGiant; i++) {
    const seat = seats.find((s) => s[0] === i), owner = seat ? seat[1] : -1, court = i === great && owner < 0;
    const size = court ? between(4.8, 5.6) : between(3.1, 4.7);
    put({ owner, giant: true, size, moons: moonsOf(size, owner >= 0 ? 2 : court ? some(4, 5) : some(1, 3)), station: owner >= 0, stationHome: owner >= 0, e: owner >= 0 ? between(0.02, 0.06) : ecc() * 0.7, incl: tilt() * 0.6 });
  }
  for (const owner of homes.far) { const size = between(1.6, 2.1); put({ owner, size, moons: moonsOf(size, 3), e: 0.03, incl: (rand() - 0.5) * 0.05, far: true }); }
  for (let k = whole(0, 1) + Math.max(0, more); k > 0; k--) { const size = between(0.9, 1.7); put({ size, moons: moonsOf(size, some(0, 1)), e: between(0.12, 0.28), incl: (rand() - 0.5) * 0.3, dwarf: true }); }

  // How far out each one is. Bands of rock lie where a gap is left for them.
  const k = spread === 'near' ? between(0.68, 0.82) : spread === 'far' ? between(1.22, 1.42) : between(0.76, 1.28), first = base * between(0.86, 1.16) * U * k;
  const lead = S.hot ? 1 : 0, gaps = [];
  if (S.belts) gaps.push(lead + nInner - 1);
  if (S.belts > 1) gaps.push(rand() < 0.5 && nInner > 2 ? lead + nInner - 2 : lead + nInner);
  if (S.belts === 1 && rand() < 0.3) gaps.push(specs.length - 2); // (a second band, far out)
  const bands = new Set(gaps.filter((g) => g >= 0 && g < specs.length - 1));
  let r = first * (S.hot ? 0.62 : 1);
  specs.forEach((sp, i) => {
    if (i) r *= (sp.far || sp.dwarf ? between(1.2, 1.5) : between(...(sp.giant ? S.out : S.gap))) * (bands.has(i - 1) ? 1.35 : 1);
    sp.r = r;
  });
  // Too wide: drawn in by the same power all through, so near worlds hardly move.
  const last = specs[specs.length - 1].r, seat = Math.max(first, ...specs.filter((s) => s.owner >= 0).map((s) => s.r));
  const lim = Math.min(1, ...[[seat, HOME_MAX], [last, ALL_MAX]].map(([v, m]) => (v > m * U ? Math.log((m * U) / specs[0].r) / Math.log(v / specs[0].r) : 1)));
  if (lim < 1) for (const sp of specs) sp.r = specs[0].r * (sp.r / specs[0].r) ** lim;
  // No orbit crosses the next: the rounder world keeps its path, the other is made rounder.
  for (let i = 1; i < specs.length; i++) {
    const a = specs[i - 1], b = specs[i], room = (b.r - a.r) * 0.9, need = a.r * a.e + b.r * b.e;
    if (need > room) { a.e *= room / need; b.e *= room / need; }
  }
  const belts = [...bands].sort((a, b) => a - b).map((g) => { const a = specs[g], b = specs[g + 1], lo = a.r * (1 + a.e), hi = b.r * (1 - b.e), w = (hi - lo) * between(0.3, 0.6); return { r: lo + (hi - lo - w) * between(0.35, 0.65), w }; });

  const hosts = specs.filter((s) => s.owner < 0 && !s.dwarf);
  for (let i = hosts.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [hosts[i], hosts[j]] = [hosts[j], hosts[i]]; }
  for (const s of hosts.slice(0, Math.max(1, whole(1, S.twin ? 4 : 3) + more))) s.station = true;

  // Rocks: spread round the bands, or in two groups on a giant's own path, a sixth of a turn ahead of it and behind.
  const rocks = [], nRock = Math.max(2, whole(...S.rocks) + more * 2), giants = specs.map((s, i) => i).filter((i) => specs[i].giant);
  const troop = !belts.length || rand() < 0.35 ? giants[Math.floor(rand() * giants.length)] : null;
  for (let i = 0; i < nRock; i++) {
    const size = between(0.45, 1), e = rand() * 0.05, incl = (rand() - 0.5) * 0.06, turn = (i / nRock) * Math.PI * 2 + rand() * 0.8;
    if (troop !== null && (!belts.length || i % 2)) rocks.push({ size, with: troop, lead: (i % 4 < 2 ? 1 : -1) * (Math.PI / 3 + (rand() - 0.5) * 0.36), incl });
    else { const b = belts[i % belts.length]; rocks.push({ size, r: b.r + b.w * between(0.1, 0.9), e: Math.min(e, (b.w / b.r) * 0.3), incl, turn }); }
  }
  return { shape, specs, belts, rocks };
}

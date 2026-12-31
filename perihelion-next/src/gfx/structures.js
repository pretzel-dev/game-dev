import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { kit, singleHull, HULL, DARK, PAINT, WINDOW, NAV_R, NAV_G, STROBE, THROAT, RAD, SOLAR, GROUND } from './ships.js';
import { ghost } from './megastructures.js';
import { SHADOW_LAYER } from './shadow.js';
import { STATION_CORES } from './stations.js';
import { NEUTRAL, RULES, rng } from '../sim.js';

/**
 * Buildings on worlds, ported from the first game: the same parts kit as
 * ships and stations (plating, owner's paint, lit windows, ceramic
 * radiators, solar cells).
 *
 * On the ground (mine, battery, habitat, lab, exchange, sensor array, fuel
 * depot) each is a site: drawn near real scale in one shared unit (SITE_U),
 * laid over the terrain (asteroids are probed), its earthworks painted with
 * the world's own surface (see SITES and siteKit). On a gas giant a site
 * stands on a floating deck. A yard and a refinery are built in orbit
 * (ORBITS), and on a station everything is a module on a truss off its ends
 * (MODULES). Each level adds equipment rather than scaling up. What makes a
 * special world special (`b.trait`) is there from the start (TRAIT_WORKS).
 *
 * `createWorks` looks after all of it: a world's works are made only once
 * the camera is near enough to see them, one a frame, and freed when it has
 * been away for a while. A building going up is solid as far as the work has
 * got and a hologram for the rest; one being taken down goes the other way.
 */

/** Order of the buildings on a world: each type keeps its own spot, whatever else comes and goes. */
const TYPES = ['mine', 'battery', 'habitat', 'lab', 'exchange', 'array', 'depot', 'yard', 'refinery', 'agency'];
/** Weathered grey, for what nobody holds. */
const OLD = '#6a7080';
/** Works smaller than this on screen (radius, pixels) are not drawn; bigger than FINE_PX, every part is. */
const MIN_PX = 1.6, FINE_PX = 30;
/** Seconds out of sight before a world's works are freed. */
const KEEP = 40;

/**
 * Worlds carry no buildings (December 2026, the owner: "if we can't make it super sexy then it needs to be removed").
 * Beside a planet this good, a dockyard a third as wide read as a toy, and what stood on the ground was too small to
 * find. How built-up a world is shows in its lights at night (gfx/living.js). Stations keep their modules. false: as before.
 */
export const BARE_WORLDS = true;

export function createWorks(renderer, uT) {
  let made = false; // one building is made a frame, so coming in on a busy world does not stall
  let closest = null, closestAlt = Infinity;
  const all = new Set();
  const at = new THREE.Vector3(), yAxis = new THREE.Vector3(0, 1, 0);

  function drop(w, key) {
    const p = w.parts.get(key);
    p.g.removeFromParent();
    p.g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); } });
    w.parts.delete(key);
  }
  function free(w) { for (const k of [...w.parts.keys()]) drop(w, k); w.sig = null; w.todo = []; }

  /** What should stand on world v: key -> what to build. The key holds all that changes its shape. */
  function wanted(v, b) {
    const out = new Map(), n = {};
    for (const t of (TRAIT_WORKS[b.trait] || [])) {
      if (b.kind === 'station' ? !MODULES[t] && (BARE_WORLDS || !ORBITS[t]) : b.giant && SITES[t]) continue;
      out.set(t, { id: t, type: t, level: 1, slot: 50, old: true });
    }
    for (const x of b.structures) {
      if (BARE_WORLDS && !MODULES[x.type]) continue;
      const dup = (n[x.type] = (n[x.type] || 0) + 1) - 1;
      const id = `${x.type}.${dup}`;
      out.set(`${id}:${x.level}`, { id, type: x.type, level: x.level, slot: TYPES.indexOf(x.type) + dup * TYPES.length });
    }
    return out;
  }

  /** How much of a building stands (1: all of it). An upgrade works on at its old level until it is done. */
  const standing = (x) => (x.scrap ? x.scrap / RULES.scrapTime : x.left > 0 && !x.next ? 1 - x.left / (x.total || RULES.structures[x.type].time) : 1);

  /** Show the first part of a mesh solid and the rest as a hologram (parts are merged in the order they are built). */
  function show(p, mesh, on, f) {
    mesh.visible = on;
    let gh = mesh.userData.ghost;
    if (f >= 1) { mesh.geometry.setDrawRange(0, Infinity); if (gh) gh.visible = false; return; }
    if (!on) { if (gh) gh.visible = false; return; }
    if (!gh) {
      const geo = new THREE.BufferGeometry();
      for (const k of ['position', 'normal']) geo.setAttribute(k, mesh.geometry.attributes[k]);
      geo.boundingSphere = mesh.geometry.boundingSphere;
      gh = mesh.userData.ghost = new THREE.Mesh(geo, ghost(uT));
      mesh.add(gh);
    }
    const n = mesh.geometry.attributes.position.count, cut = Math.floor((n * Math.max(0, f)) / 3) * 3;
    mesh.geometry.setDrawRange(0, cut);
    gh.geometry.setDrawRange(cut, Infinity);
    gh.visible = true;
  }

  return {
    /** A new game: forget everything (the old worlds have left the scene). */
    reset() { for (const w of all) free(w); all.clear(); sites.clear(); closest = null; },
    begin() { made = false; closest = null; closestAlt = Infinity; },
    /** The world whose works the sun shadows should be framed on, if the camera is close to one. */
    near: () => closest,
    /**
     * One world, each frame: `ppu` is pixels per world unit there, `o` has
     * { camera, me, dt, color, sunlit }.
     */
    update(v, ppu, o) {
      const b = v.b;
      if (BARE_WORLDS && b.kind !== 'station') return;
      let w = v.works;
      if (!v.on || ppu * 0.12 < MIN_PX) {
        if (w && w.parts.size) {
          for (const p of w.parts.values()) p.g.visible = false;
          if ((w.idle += o.dt) > KEEP) free(w);
        }
        return;
      }
      if (!w) { w = v.works = { parts: new Map(), todo: [], sig: null, idle: 0, slots: [], clouds: v.body.getObjectByName('clouds') || null }; all.add(w); }
      w.idle = 0;
      let sig = b.trait || '';
      for (const x of b.structures) sig += `,${x.type}${x.level}`;
      if (sig !== w.sig) {
        w.sig = sig;
        w.want = wanted(v, b);
        w.todo = [...w.want.keys()].filter((k) => !w.parts.has(k));
        // Gone at once, unless it is a level being replaced: that waits for its successor.
        for (const k of [...w.parts.keys()]) if (!w.want.has(k) && !w.todo.some((t) => t.split(':')[0] === k.split(':')[0])) drop(w, k);
      }
      if (w.todo.length && !made) {
        made = true;
        const k = w.todo.shift(), s = w.want.get(k);
        for (const old of [...w.parts.keys()]) if (!w.want.has(old) && old.split(':')[0] === k.split(':')[0]) drop(w, old);
        const p = makeWork(s, v, w, uT, renderer);
        if (p) { p.key = k; w.parts.set(k, p); (p.orbital ? v.g : v.body).add(p.g); }
        if (!w.todo.length) v.env?.done?.(); // (the copy of the world's map read back to find dry land)
      }
      if (!w.parts.size) return;
      const alt = o.camera.position.distanceTo(v.g.position) - b.size;
      if (b.kind !== 'station' && alt < closestAlt) { closest = v; closestAlt = alt; }
      // How each one stands now.
      const n = {}, state = {};
      for (const x of b.structures) { const d = (n[x.type] = (n[x.type] || 0) + 1) - 1; state[`${x.type}.${d}`] = x; }
      let hole = 0;
      const H = w.clouds && w.clouds.material.uniforms.uHoles.value;
      for (const p of w.parts.values()) {
        const x = state[p.key.split(':')[0]], f = x ? standing(x) : 1;
        const px = p.r * ppu, on = px > MIN_PX, fine = px > FINE_PX;
        p.g.visible = on;
        if (on) {
          show(p, p.fine, fine, f);
          show(p, p.coarse, !fine, f);
          for (const s of p.spins) { s.mesh.visible = f >= 1; s.mesh.rotation[s.axis] += o.dt * s.rate; }
          // A yard shows the hull it is working on: the frame, then plating, then the drive.
          const job = p.wip.length && f >= 1 && b.owner === o.me && b.queue && b.queue[0];
          p.wip.forEach((m, i) => { m.visible = !!job && 1 - job.left / job.total >= i / 3; });
          const color = p.old || b.owner === NEUTRAL ? OLD : o.color, sun = o.sunlit(b.kind === 'station' && !p.orbital ? v.g.position : p.g.getWorldPosition(at)); // (a station goes dark as one)
          if (color !== p.color || Math.abs(sun - p.sun) > 0.01) { p.color = color; p.sun = sun; for (const m of p.hulls) m.userData.set(color, sun, true); }
        }
        // Clear sky over each site (in the cloud shell's own turning frame).
        if (H && on && p.hole && hole < H.length) {
          at.copy(p.hole.dir).applyAxisAngle(yAxis, -w.clouds.rotation.y);
          H[hole++].set(at.x, at.y, at.z, p.hole.cos);
        }
      }
      if (H) for (; hole < H.length; hole++) H[hole].w = 2;
    },
  };
}

/** What a site needs to know of its world: the ground's map and brightness, air, and where the sea is. */
function siteEnv(v, renderer) {
  if (v.env) return v.env;
  const look = v.look || {}, env = { body: v.body, air: !!look.atmo, cloudy: look.kind === 1 && look.type === 2 };
  if (v.alb && !v.b.giant) {
    env.tex = v.alb.texture;
    env.groundK = GROUND_K;
    if (look.kind === 0 && look.type !== 1) {
      const W = v.alb.width, H = v.alb.height;
      let px = null;
      env.wet = (d) => {
        if (!px) { px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(v.alb, 0, 0, W, H, px); }
        const u = (((Math.atan2(d.z, -d.x) / (2 * Math.PI)) % 1) + 1) % 1;
        const t = 1 - Math.acos(THREE.MathUtils.clamp(d.y, -1, 1)) / Math.PI;
        return px[(Math.min(H - 1, Math.floor(t * H)) * W + Math.min(W - 1, Math.floor(u * W))) * 4 + 3] < 130; // height under sea level (0.5), with a shore
      };
      env.done = () => { px = null; };
    }
  }
  return (v.env = env);
}
/** Brings the painted ground to the brightness the world's own shader gives it. */
const GROUND_K = [1.22 / (1.0 * 3 / Math.PI), 1.17 / (0.879 * 3 / Math.PI), 1.08 / (0.723 * 3 / Math.PI)].map((k) => k * 0.9);

/** Works in orbit all lie in one tilted plane round their world. */
const ORBIT_TILT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2 + 0.35);

/**
 * One building (or feature of a special world): its meshes, near and far
 * versions, turning parts and, for a yard, the hull in it.
 */
function makeWork({ id, type, level, slot, old }, v, w, uT, renderer) {
  const b = v.b;
  const K = kit(b.id * 17 + slot * 101 + level);
  const p = { g: new THREE.Group(), spins: [], wip: [], hulls: [], old: !!old, color: null, sun: 1, orbital: false };
  const hull = (geo, tex, ground) => {
    const m = singleHull(geo, uT, tex);
    if (ground) m.userData.ground(ground);
    m.computeBoundingSphere(); m.frustumCulled = true; // (singleHull turns culling off)
    m.layers.enable(SHADOW_LAYER);
    p.hulls.push(m);
    p.g.add(m);
    return m;
  };
  const spinner = (geo, axis, rate, tex, ground) => { const m = hull(geo, tex, ground); p.spins.push({ mesh: m, axis, rate }); return m; };

  if (b.kind === 'station' && MODULES[type]) {
    // On a station: a module on a truss off one of its ends, turning with it.
    const ctx = { level, spins: [], wip: [], join: null };
    // Takes the first free place, and keeps it.
    const held = new Set([...w.want.values()].map((x) => x.id));
    for (let i = 0; i < w.slots.length; i++) if (!held.has(w.slots[i])) w.slots[i] = null;
    let i = w.slots.indexOf(id);
    if (i < 0) { i = w.slots.indexOf(null); if (i < 0) i = w.slots.length; w.slots[i] = id; }
    const [z, dir] = stationSlot(b, i);
    MODULES[type](K, level, ctx);
    let fine = K.build(1, 7, 0.006, true), coarse = fine.userData.coarse;
    if (ctx.join) {
      // Part of it was built lying another way (a yard's cradle): turned into place here.
      const [kit2, turn] = ctx.join, f2 = kit2.build(1, 7, 0.006, true), c2 = f2.userData.coarse;
      fine = mergeGeometries([fine, f2.applyMatrix4(turn)]);
      coarse = mergeGeometries([coarse, c2.applyMatrix4(turn)]);
    }
    fine.userData = {};
    p.g.position.z = z;
    if (dir < 0) p.g.rotation.x = Math.PI;
    p.fine = hull(fine); p.coarse = hull(coarse);
    for (const s of ctx.spins) spinner(s.K.build(1, 7), 'z', s.rate).position.z = s.z;
    for (const X of ctx.wip) p.wip.push(hull(X.build(1, 7).applyMatrix4(ctx.join[1])));
    p.r = 0.3;
    return p;
  }
  if (ORBITS[type]) {
    // In orbit round the world, not turning with it: built round the
    // group's own middle, so its light is judged where it is.
    const sun = v.g.position.clone().negate().applyQuaternion(ORBIT_TILT.clone().invert());
    // Of a spot and the one opposite it, the one in daylight.
    const ctx = { level, wip: [], day: (a) => (Math.cos(a) * sun.x + Math.sin(a) * sun.y >= 0 ? a : a + Math.PI) };
    const m4 = ORBITS[type](K, b, ctx);
    const fine = K.build(1, 7, 0.006, true), coarse = fine.userData.coarse;
    delete fine.userData.coarse;
    p.fine = hull(fine); p.coarse = hull(coarse);
    for (const X of ctx.wip) p.wip.push(hull(X.build(1, 7)));
    new THREE.Matrix4().makeRotationFromQuaternion(ORBIT_TILT).multiply(m4).decompose(p.g.position, p.g.quaternion, p.g.scale);
    p.orbital = true;
    p.r = ctx.r || 0.35;
    return p;
  }
  const def = SITES[type];
  if (!def) return null;
  const env = siteEnv(v, renderer), site = siteOn(b, slot, env);
  const U = site.U, siteR = def.r[Math.min(level, def.r.length) - 1] * U;
  const ctx = { rock: b.kind === 'asteroid', deck: site.deck, air: env.air, sink: site.sink / U, rise: Math.min(1, (0.42 * b.size) / (EX_TOP * U)), spins: [] };
  const S = siteKit(K, ctx);
  if (ctx.deck && !OWN_DECK.has(type)) S.deck(def.r[Math.min(level, def.r.length) - 1] * 0.92);
  def.build(S, K, level, ctx);
  // Two levels of detail: everything up close, and from further out only the
  // parts big enough to see (the rest would be under a pixel).
  const fine = K.build(1, 7 * U, SITE_COARSE, true), coarse = fine.userData.coarse;
  delete fine.userData.coarse;
  for (const geo of [fine, coarse]) {
    // Laid over the ground: every point raised or lowered to the terrain
    // under it (a site is built on a flat plane; worlds curve away and rocks
    // are lumpy). Then unit-sized, in a mesh scaled to the site, so the
    // shader's on-screen size (running lights, fine detail) is the site's own.
    geo.rotateY(site.spin);
    const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + site.lift(P.getX(i), P.getZ(i)));
    groundAttrs(geo, site);
    geo.scale(U / siteR, U / siteR, U / siteR);
  }
  p.fine = hull(fine, site.tex, site.ground); p.coarse = hull(coarse, site.tex, site.ground);
  // Parts that turn on their own (a drum, a gravity ring): built about their
  // own axle, then stood in place (turned with the site, on the ground).
  const c = Math.cos(site.spin), sn = Math.sin(site.spin);
  for (const sp of ctx.spins) {
    const m = spinner(sp.K.build(1, 7 * U).scale(U / siteR, U / siteR, U / siteR), sp.axis, sp.rate, site.tex, site.ground);
    const [x, y, z] = sp.at, px = x * c + z * sn, pz = -x * sn + z * c;
    m.position.set(px * U, (y + site.lift(px, pz)) * U, pz * U);
    m.rotation.order = 'YXZ';
    m.rotation.y = site.spin;
  }
  for (const m of p.hulls) m.scale.setScalar(siteR);
  p.g.position.copy(site.p);
  p.g.quaternion.setFromUnitVectors(UP, site.n);
  p.r = Math.max(siteR, def.tall ? EX_PORT * ctx.rise * U * 0.4 : 0);
  if (!site.deck) p.hole = { dir: site.p.clone().normalize(), cos: Math.cos(Math.min(0.6, (siteR * 1.4) / b.size)) };
  return p;
}

/**
 * A spot in orbit, as a matrix: radius R in the XY plane at angle a, with
 * local +x along the orbit, +y away from the world and +z across the plane.
 */
function orbitFrame(R, a) {
  const u = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
  const t = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0);
  const n = new THREE.Vector3(0, 0, -1); // t, u, n right-handed (a mirrored frame turns faces inside out)
  return new THREE.Matrix4().makeBasis(t, u, n).setPosition(u.clone().multiplyScalar(R));
}

/**
 * Scale for sites (buildings drawn at something like real scale; the mine
 * first). One unit, U, for everything built on a world: about a ship's
 * length. A site is measured in U and is the same size on every world, so a
 * big moon makes a mine look small and an asteroid makes it look like it
 * has eaten into the rock. Still larger than life (a real mine would be
 * invisible from orbit), but restrained: a level III mine is about a tenth
 * of a moon across. At the usual zoom it's a small, distinct silhouette;
 * the world's ring and label do the work of finding it.
 */
const SITE_U = 0.09;
/** A little larger on planets, which are seen from further off. */
const siteUnit = (b) => (b.kind === 'planet' ? 0.12 : SITE_U);
/** The biggest footprint radius of any site, in U (a slot's spot is chosen for it). */
const SITE_MAX_R = 1.4;
/** These lay their own deck where there is no ground. */
const OWN_DECK = new Set(['battery', 'lab', 'habitat', 'agency']);
/** Parts smaller than this (radius, in U) are left off the far-off version. */
const SITE_COARSE = 0.045;

/**
 * Where a site sits: its centre `p` and up `n` in the world's own frame
 * (buildings turn with it), `lift(x, z)` (the height of the ground under a
 * point of the site, in U, so the whole site can be laid over it), `sink`
 * (how far footings reach below that, for the bumps between samples, world
 * units), `ground` (linear RGB of the surface there) and `spin` (its turn
 * about up). Worlds are spheres; an asteroid is probed for its real
 * surface, trying a few spots and keeping the flattest.
 */
const sites = new Map();
const UP = new THREE.Vector3(0, 1, 0), megaDir = new THREE.Vector3(), edge = new THREE.Vector3();
function siteOn(b, k, env) {
  const body = env && env.body;
  const rock = b.kind === 'asteroid' && body && body.geometry && body.geometry.attributes.color ? body.geometry : null;
  // One spot per building slot, whatever is built there and its level:
  // probed for the biggest footprint, so an upgrade grows the site in place.
  const key = `${b.id}:${k}:${rock ? rock.uuid : b.size}:`;
  if (sites.has(key)) return sites.get(key);
  const U = siteUnit(b), R = SITE_MAX_R * U;
  const rr = rng(b.id * 17 + k * 101 + 5);
  const field = rock && rockField(rock);
  const others = [...sites.values()].filter((o) => o.bid === b.id);
  let best = null;
  for (let i = 0; i < (field ? 6 : env && env.wet ? 600 : 24); i++) {
    const dir = new THREE.Vector3(rr() - 0.5, (rr() - 0.5) * 0.9, rr() - 0.5).normalize();
    const st = field ? probeRock(field, dir, R) : { p: dir.clone().multiplyScalar(b.size), n: dir, rough: 0 };
    // Keep clear of the other buildings here, and (on a world with seas) off the water.
    let score = st.rough, wet = 0;
    for (const o of others) if (o.p.distanceTo(st.p) < R * 2.1) score += 100;
    if (env && env.wet) {
      if (env.wet(dir)) { score += 1000; if (best) continue; }
      // All of it on dry land, out to its shore.
      const ax = new THREE.Vector3().crossVectors(dir, UP).normalize(), az = new THREE.Vector3().crossVectors(dir, ax);
      for (const f of [1.05, 0.7, 0.35]) for (let j = 0; j < 12; j++) { const a = ((j + f) / 12) * Math.PI * 2; if (env.wet(edge.copy(st.p).addScaledVector(ax, Math.cos(a) * R * f).addScaledVector(az, Math.sin(a) * R * f).normalize())) { score += 60; wet++; } }
    }
    // Clear of where a megaproject on the ground stands (gfx/megastructures.js puts it in this direction).
    if (b.kind === 'planet' && !b.giant && dir.angleTo(megaDir.set(Math.sin(b.id * 1.7), 0.3 * Math.cos(b.id * 2.3), Math.cos(b.id * 1.7))) < 1.45 / b.size) score += 50;
    if (!best || score < best.score) best = { ...st, score, wet };
    if (!field && score === 0) break;
  }
  best.bid = b.id;
  best.U = U;
  const rU = b.size / U;
  if (b.giant || (env && env.cloudy) || best.wet > 9) {
    // No ground on a gas giant or under thick cloud: a floating deck just over the cloud tops. At sea, a platform.
    best.deck = true;
    best.p.multiplyScalar((b.size + (best.wet > 9 ? 0.012 : 0.05)) / b.size);
    best.lift = () => 0;
    best.sink = 0;
  } else if (field) {
    Object.assign(best, liftOver(field, best.p, best.n, R * 1.3));
    best.sink = 0.03; // (deep: a rock is lumpier than the grid it is probed on)
  } else {
    best.lift = (x, z) => -(rU - Math.sqrt(Math.max(0, rU * rU - x * x - z * z)));
    best.sink = 0.0015;
  }
  best.spin = rr() * Math.PI * 2;
  best.key = key;
  // The earthworks' colour: the world's own map (and a brightness to match
  // its lighting), or the rock's colours (per point, colAt), or a plain grey.
  if (env && env.tex && !best.deck) {
    best.tex = env.tex;
    best.ground = env.groundK;
    best.u0 = Math.atan2(best.n.z, -best.n.x) / (2 * Math.PI);
  } else best.ground = field ? best.mean.map((c) => c * 0.8) : [0.16, 0.15, 0.14]; // (rock is shaded darker than plain lighting)
  sites.set(key, best);
  return best;
}

/**
 * Per point of a site's geometry (in U, laid over the ground), packed in one
 * attribute (a shader has only sixteen): where on the world's map it is
 * (xy), and how light the rock is there against its mean (z).
 */
function groundAttrs(geo, site) {
  const P = geo.attributes.position, n = P.count;
  const g = new Float32Array(n * 3);
  const ao = footShade(geo, site);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, site.n), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), z = P.getZ(i);
    if (site.tex) {
      v.set(x, P.getY(i), z).multiplyScalar(site.U).applyQuaternion(q).add(site.p).normalize();
      // Where THREE.SphereGeometry puts that direction in its uv; unwrapped
      // round the site's own longitude so a site on the seam doesn't tear.
      const u = Math.atan2(v.z, -v.x) / (2 * Math.PI);
      g[i * 3] = site.u0 + ((((u - site.u0 + 0.5) % 1) + 1) % 1) - 0.5;
      g[i * 3 + 1] = 1 - Math.acos(THREE.MathUtils.clamp(v.y, -1, 1)) / Math.PI;
    }
    g[i * 3 + 2] = (site.shadeAt ? site.shadeAt(x, z) : 1) * ao(x, z);
  }
  geo.setAttribute('gnd', new THREE.BufferAttribute(g, 3));
}

/**
 * A rock as a height field: it's a lumpy sphere, so the surface along any
 * direction from its centre is near the vertices pointing that way. Much
 * cheaper than casting rays at twenty thousand triangles.
 */
const fields = new WeakMap();
function rockField(geo) {
  if (fields.has(geo)) return fields.get(geo);
  const P = geo.attributes.position, C = geo.attributes.color, n = P.count;
  const dir = new Float32Array(n * 3), rad = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, y, z);
    dir[i * 3] = x / r; dir[i * 3 + 1] = y / r; dir[i * 3 + 2] = z / r; rad[i] = r;
  }
  const near = [0, 0, 0], dots = [-2, -2, -2];
  // The surface point along unit direction u (written into out), from the
  // three vertices closest in direction; and (optional) their mean colour.
  const at = (u, out, col) => {
    dots[0] = dots[1] = dots[2] = -2;
    for (let i = 0; i < n; i++) {
      const d = dir[i * 3] * u.x + dir[i * 3 + 1] * u.y + dir[i * 3 + 2] * u.z;
      if (d <= dots[2]) continue;
      if (d > dots[0]) { dots[2] = dots[1]; near[2] = near[1]; dots[1] = dots[0]; near[1] = near[0]; dots[0] = d; near[0] = i; }
      else if (d > dots[1]) { dots[2] = dots[1]; near[2] = near[1]; dots[1] = d; near[1] = i; }
      else { dots[2] = d; near[2] = i; }
    }
    let w = 0, r = 0;
    for (let j = 0; j < 3; j++) { const wj = 1 / (1.0000001 - dots[j]); w += wj; r += rad[near[j]] * wj; if (col) { col[0] += C.getX(near[j]) / 3; col[1] += C.getY(near[j]) / 3; col[2] += C.getZ(near[j]) / 3; } }
    return out.copy(u).multiplyScalar(r / w);
  };
  const f = { at };
  fields.set(geo, f);
  return f;
}

/** A spot on a rock: centre, the lie of the land, how rough it is, its colour. */
function probeRock(field, dir, R) {
  const c = field.at(dir, new THREE.Vector3());
  const t1 = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize();
  const t2 = new THREE.Vector3().crossVectors(dir, t1);
  const gr = [0, 0, 0];
  const q = new THREE.Vector3(), s = new THREE.Vector3();
  const height = (a, b, col) => { q.copy(c).addScaledVector(t1, a).addScaledVector(t2, b).normalize(); return field.at(q, s, col).sub(c).dot(dir); };
  // Slope from the footprint's edges, leaned towards straight up (it's a building, not a limpet).
  const hx = (height(R, 0, gr) - height(-R, 0, gr)) / (2 * R), hz = (height(0, R, gr) - height(0, -R, gr)) / (2 * R);
  const n = dir.clone().addScaledVector(t1, -hx).addScaledVector(t2, -hz).normalize().multiplyScalar(0.6).addScaledVector(dir, 0.4).normalize();
  let lo = 0, hi = 0;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    q.copy(c).addScaledVector(t1, Math.cos(a) * R).addScaledVector(t2, Math.sin(a) * R).normalize();
    const h = field.at(q, s).sub(c).dot(n);
    lo = Math.min(lo, h); hi = Math.max(hi, h);
  }
  return { p: c, n, rough: hi - lo, ground: [gr[0] / 4, gr[1] / 4, gr[2] / 4] };
}

/**
 * Contact shade: the ground darkens at the foot of whatever stands on it
 * (less sky reaches it), which is what makes a building look set down
 * rather than floating. Marks the footprint of every part low enough to
 * touch the ground on a grid round the site, blurs it, and returns the
 * shade at a point (x, z in U).
 */
const AO_N = 64, AO_SPAN = 2;
function footShade(geo, site) {
  const P = geo.attributes.position, kind = geo.attributes.kind;
  const G = new Float32Array(AO_N * AO_N), cell = (2 * AO_SPAN) / AO_N;
  const ix = (v) => Math.floor((v + AO_SPAN) / cell);
  for (let t = 0; t < P.count; t += 3) {
    if (kind.getX(t) === GROUND) continue;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, low = Infinity;
    for (let j = t; j < t + 3; j++) {
      const x = P.getX(j), z = P.getZ(j);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      low = Math.min(low, P.getY(j) - site.lift(x, z));
    }
    if (low > 0.06 || x1 - x0 > 1 || z1 - z0 > 1) continue; // only what stands on the ground (not long struts and cables)
    for (let i = Math.max(0, ix(x0)); i <= Math.min(AO_N - 1, ix(x1)); i++) for (let k = Math.max(0, ix(z0)); k <= Math.min(AO_N - 1, ix(z1)); k++) G[i * AO_N + k] = 1;
  }
  // Blur twice with a 5-cell box (a soft falloff about a tenth of a U wide).
  const B = new Float32Array(AO_N * AO_N);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < AO_N; i++) for (let k = 0; k < AO_N; k++) {
      let s = 0, c = 0;
      for (let d = -2; d <= 2; d++) { const kk = k + d; if (kk >= 0 && kk < AO_N) { s += G[i * AO_N + kk]; c++; } }
      B[i * AO_N + k] = s / c;
    }
    for (let i = 0; i < AO_N; i++) for (let k = 0; k < AO_N; k++) {
      let s = 0, c = 0;
      for (let d = -2; d <= 2; d++) { const ii = i + d; if (ii >= 0 && ii < AO_N) { s += B[ii * AO_N + k]; c++; } }
      G[i * AO_N + k] = s / c;
    }
  }
  return (x, z) => {
    const i = ix(x), k = ix(z);
    if (i < 0 || k < 0 || i >= AO_N || k >= AO_N) return 1;
    return 1 - 0.6 * Math.min(1, G[i * AO_N + k] * 1.8);
  };
}

/** The rock round a site (in the site's frame) on a grid: its height (lift) and colour (colAt), as functions of x, z in U. */
function liftOver(field, p, n, span) {
  const qn = new THREE.Quaternion().setFromUnitVectors(UP, n);
  const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(qn), az = new THREE.Vector3(0, 0, 1).applyQuaternion(qn);
  const N = 9, H = new Float32Array(N * N), C = new Float32Array(N * N * 3), q = new THREE.Vector3(), s = new THREE.Vector3(), c = [0, 0, 0];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = (i / (N - 1) - 0.5) * 2 * span, z = (j / (N - 1) - 0.5) * 2 * span;
    q.copy(p).addScaledVector(ax, x).addScaledVector(az, z).normalize();
    c[0] = c[1] = c[2] = 0;
    H[i * N + j] = field.at(q, s, c).sub(p).dot(n) / SITE_U;
    C.set(c, (i * N + j) * 3);
  }
  const g = (N - 1) / ((2 * span) / SITE_U);
  const at = (x, z, A, k, w) => {
    const fx = THREE.MathUtils.clamp(x * g + (N - 1) / 2, 0, N - 1.001), fz = THREE.MathUtils.clamp(z * g + (N - 1) / 2, 0, N - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const a = (ii, jj) => A[(ii * N + jj) * w + k];
    return (a(i, j) * (1 - u) + a(i + 1, j) * u) * (1 - v) + (a(i, j + 1) * (1 - u) + a(i + 1, j + 1) * u) * v;
  };
  // The rock's mean colour, and how much lighter or darker each point is (rocks keep one tint throughout).
  const mean = [0, 0, 0];
  for (let i = 0; i < N * N; i++) for (let j = 0; j < 3; j++) mean[j] += C[i * 3 + j] / (N * N);
  const m = mean[0] + mean[1] + mean[2] || 1;
  return { lift: (x, z) => at(x, z, H, 0, 1), shadeAt: (x, z) => (at(x, z, C, 0, 3) + at(x, z, C, 1, 3) + at(x, z, C, 2, 3)) / m, mean };
}

/**
 * The parts of a site, in site units (U) with +y up and the ground at y = 0.
 * `ctx.sink` (U) is how far below 0 the ground may fall away under the
 * site's edge: anything standing on the ground reaches down that far. On a
 * gas giant (`ctx.deck`) there's no ground: earthworks are left out and the
 * site stands on a floating deck.
 */
function siteKit(K, ctx) {
  const X = Math.PI / 2;
  const sink = ctx.sink, deck = ctx.deck;
  const put = (geo, x, y, z, rot = 0) => geo.rotateY(rot).translate(x, y, z);
  // A ragged edge for ground that's been worked or dumped: not a circle.
  const ragged = (geo, from, amp) => {
    const P = geo.attributes.position, ph = K.r() * 6, ph2 = K.r() * 6;
    for (let i = 0; i < P.count; i++) {
      const px = P.getX(i), pz = P.getZ(i), rho = Math.hypot(px, pz);
      if (rho < from) continue;
      const a = Math.atan2(pz, px), f = 1 + ((rho - from) / from) * amp * (Math.sin(3 * a + ph) + 0.5 * Math.sin(5 * a + ph2) + 0.3 * Math.sin(11 * a + ph * 2));
      P.setX(i, px * f); P.setZ(i, pz * f);
    }
    return geo;
  };
  const S = {
    /** A footing slab, its top at y = h. */
    foot(x, z, w, d, h = 0.015, rot = 0, kind = DARK, tint = 0.55) {
      K.add(put(new THREE.BoxGeometry(w, h + sink, d), x, (h - sink) / 2, z, rot), kind, tint);
    },
    /** A pressurised module lying on saddles, along local x (turned by rot). */
    can(x, z, r, len, rot = 0, paint = false, y = 0) {
      const cy = y + r * 1.25;
      K.add(put(new THREE.CylinderGeometry(r, r, len, 14).rotateZ(X), x, cy, z, rot), HULL);
      for (const e of [-1, 1]) {
        K.add(put(new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, 0, X).scale(1, 0.45, 1).rotateZ(-e * X).translate(e * len / 2, 0, 0), x, cy, z, rot), HULL, 0.95);
        // Saddle down to the ground.
        K.add(put(new THREE.BoxGeometry(r * 0.35, r * 1.25 + y + sink, r * 1.6).translate(e * len * 0.3, (r * 1.25 + y - sink) / 2 - y, 0), x, y, z, rot), DARK, 0.6);
      }
      if (paint) K.add(put(new THREE.CylinderGeometry(r * 1.02, r * 1.02, len * 0.22, 14, 1, true).rotateZ(X), x, cy, z, rot), PAINT);
      // A row of windows down one side.
      for (let i = 0; i < 4; i++) K.add(put(new THREE.BoxGeometry(len * 0.09, r * 0.22, r * 0.08).translate((i - 1.5) * len * 0.18, 0, r * 0.98), x, cy + r * 0.2, z, rot), WINDOW);
      return cy;
    },
    /** A covered link between two modules (a pressurised walkway). */
    tube(x0, z0, x1, z1, y, r = 0.02) {
      K.strut(x0, y, z0, x1, y, z1, r * 2.4, HULL, 0.85);
    },
    /** A storage silo: shell, cone roof, a band, a ladder, a ring footing. */
    silo(x, z, r, h, paint = false) {
      K.add(new THREE.CylinderGeometry(r * 1.15, r * 1.2, 0.015 + sink, 12).translate(x, (0.015 - sink) / 2, z), DARK, 0.55);
      K.add(new THREE.CylinderGeometry(r, r, h, 14).translate(x, h / 2, z), HULL, 0.95);
      K.add(new THREE.CylinderGeometry(r * 0.15, r, r * 0.6, 14).translate(x, h + r * 0.3, z), HULL, 0.9);
      K.add(new THREE.CylinderGeometry(r * 1.02, r * 1.02, h * 0.12, 14, 1, true).translate(x, h * 0.78, z), paint ? PAINT : DARK, paint ? 1 : 0.7);
      K.box(r * 0.12, h, r * 0.06, x + r, h / 2, z, DARK, 0.6);
      return h + r * 0.6;
    },
    /** A lattice tower: four legs leaning in, rings and cross-bracing. Returns its top. */
    tower(x, z, w, h, t = 0.008, kind = DARK) {
      const top = w * 0.45;
      const L = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (const [a, c] of L) K.strut(x + a * w / 2, -sink, z + c * w / 2, x + a * top / 2, h, z + c * top / 2, t, kind);
      const bays = Math.max(2, Math.round(h / (w * 1.2)));
      for (let i = 0; i <= bays; i++) {
        const f = i / bays, y = f * h, hw = (w + (top - w) * f) / 2;
        for (let j = 0; j < 4; j++) { const [a, c] = L[j], [a2, c2] = L[(j + 1) % 4]; K.strut(x + a * hw, y, z + c * hw, x + a2 * hw, y, z + c2 * hw, t * 0.7, kind); }
        if (i < bays) {
          const f2 = (i + 1) / bays, y2 = f2 * h, hw2 = (w + (top - w) * f2) / 2;
          for (let j = 0; j < 4; j++) { const [a, c] = L[j], [a2, c2] = L[(j + 1) % 4]; K.strut(x + a * hw, y, z + c * hw, x + a2 * hw2, y2, z + c2 * hw2, t * 0.6, kind, 0.85); }
        }
      }
      return h;
    },
    /** A floodlight on a pole: warm, small, and only lit once the site is held. */
    lamp(x, z, h = 0.14) {
      K.strut(x, -sink, z, x, h, z, 0.008, DARK);
      K.box(0.03, 0.012, 0.02, x, h, z, DARK, 0.7);
      K.box(0.022, 0.006, 0.014, x, h - 0.008, z, WINDOW);
    },
    /** A comms mast: a lattice tower, a dish and a beacon. */
    mast(x, z, h) {
      S.tower(x, z, 0.05, h, 0.006);
      K.dish(0.05, x + 0.03, h * 0.75, z, [0.6, 0.7, 0.3]);
      K.box(0.012, 0.012, 0.012, x, h + 0.008, z, STROBE);
    },
    /** A row of solar panels on posts, tipped towards the sky. */
    solar(x, z, len, n, rot = 0, tilt = 0.45) {
      const step = len / n;
      for (let i = 0; i < n; i++) {
        const px = (i - (n - 1) / 2) * step;
        K.add(put(new THREE.BoxGeometry(step * 0.92, 0.006, 0.14).rotateX(tilt).translate(px, 0.07, 0), x, 0, z, rot), SOLAR);
        K.add(put(new THREE.BoxGeometry(0.008, 0.07 + sink, 0.008).translate(px, (0.07 - sink) / 2, 0), x, 0, z, rot), DARK, 0.6);
      }
      K.add(put(new THREE.BoxGeometry(len, 0.008, 0.008).translate(0, 0.07, 0), x, 0, z, rot), DARK, 0.7);
    },
    /** A bank of radiator panels standing on edge, with their manifold. */
    radiators(x, z, len, h, n, rot = 0) {
      const step = len / n;
      for (let i = 0; i < n; i++) K.add(put(new THREE.BoxGeometry(step * 0.9, h, 0.006).translate((i - (n - 1) / 2) * step, h / 2 + 0.03, 0), x, 0, z, rot), RAD, 0.9 + K.r() * 0.15);
      K.add(put(new THREE.BoxGeometry(len * 1.04, 0.03 + sink, 0.03).translate(0, (0.03 - sink) / 2, 0), x, 0, z, rot), DARK, 0.6);
      K.add(put(new THREE.CylinderGeometry(0.008, 0.008, len, 6).rotateZ(X).translate(0, h + 0.035, 0), x, 0, z, rot), HULL, 0.8);
    },
    /** A conveyor gallery on trestles (or an enclosed tube, on low-gravity rock). */
    conveyor(x0, y0, z0, x1, y1, z1, closed = false) {
      const d = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0);
      const len = d.length();
      if (closed) K.pipe(x0, y0, z0, x1, y1, z1, 0.018, HULL);
      else K.boom(x0, y0, z0, [d.x, d.y, d.z], len, 0.03, HULL, 0.85);
      const n = Math.max(1, Math.floor(len / 0.18));
      for (let i = 1; i <= n; i++) {
        const f = i / (n + 1), px = x0 + d.x * f, py = y0 + d.y * f, pz = z0 + d.z * f;
        if (py > 0.02) K.strut(px, -sink, pz, px, py, pz, 0.012, DARK);
      }
    },
    /** A haul truck (or, rot'd, parked): cab, tipper bed, wheels. */
    truck(x, z, rot = 0, y = 0) {
      K.add(put(new THREE.BoxGeometry(0.035, 0.03, 0.04).translate(0.035, 0.03, 0), x, y, z, rot), HULL);
      K.add(put(new THREE.BoxGeometry(0.06, 0.03, 0.045).translate(-0.015, 0.035, 0), x, y, z, rot), DARK, 0.85);
      for (const [wx, wz] of [[-0.03, -1], [-0.03, 1], [0.035, -1], [0.035, 1]]) K.add(put(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 8).rotateX(X).translate(wx, 0.014, wz * 0.025), x, y, z, rot), DARK, 0.5);
    },
    /**
     * An open pit: benches stepping down to a floor, the spoil thrown up as
     * a berm round the rim. The world can't be dug into, so the rim and
     * benches rise round a floor at ground level; from above it reads the
     * same. `oval` squashes it.
     */
    pit(x, z, R, n, oval = 0.85, rot = 0) {
      if (deck) return { H: 0, r0: R * 0.32, step: 0, hb: 0 };
      const pts = [new THREE.Vector2(0, 0)];
      const hb = 0.014, r0 = R * 0.32, step = (R - r0) / n;
      pts.push(new THREE.Vector2(r0, 0));
      for (let i = 0; i < n; i++) {
        const ri = r0 + i * step, y = (i + 1) * hb;
        pts.push(new THREE.Vector2(ri + step * 0.35, y), new THREE.Vector2(ri + step, y));
      }
      const H = n * hb;
      // A low berm at the rim, then a long apron of spoil fading into the ground.
      if (ctx.rock) pts.push(new THREE.Vector2(R * 1.04, H + 0.004), new THREE.Vector2(R * 1.12, H * 0.2), new THREE.Vector2(R * 1.26, -sink * 0.5), new THREE.Vector2(R * 1.4, -sink * 1.2)); // (straight down into the lumps)
      else pts.push(new THREE.Vector2(R * 1.04, H + 0.004), new THREE.Vector2(R * 1.14, H * 0.6), new THREE.Vector2(R * 1.3, H * 0.15), new THREE.Vector2(R * 1.4, -sink));
      // Lathe profiles run bottom to top; outward and down needs the faces flipped.
      const geo = new THREE.LatheGeometry(pts.reverse(), 30).scale(1, 1, oval);
      // A ragged edge to the spoil: dumped where the trucks went, not a circle.
      const P = geo.attributes.position, ph = K.r() * 6, ph2 = K.r() * 6;
      for (let i = 0; i < P.count; i++) {
        const px = P.getX(i), pz = P.getZ(i), rho = Math.hypot(px, pz);
        if (rho < R * 1.06) continue;
        const a = Math.atan2(pz, px), f = 1 + ((rho - R * 1.06) / R) * (0.5 * Math.sin(3 * a + ph) + 0.3 * Math.sin(7 * a + ph2));
        P.setX(i, px * f); P.setZ(i, pz * f);
      }
      K.add(put(geo, x, 0, z, rot), GROUND, 0.92);
      // Fresh-cut floor and bench faces are darker than the weathered surface.
      K.add(put(new THREE.CircleGeometry(r0 * 1.02, 20).rotateX(-X).scale(1, 1, oval), x, 0.002, z, rot), GROUND, 0.7);
      return { H, r0, step, hb };
    },
    /** A haul road of compacted ground, from (x0, y0, z0) up to (x1, y1, z1). */
    ramp(x0, y0, z0, x1, y1, z1, w = 0.05) {
      if (deck) return;
      const d = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0), len = d.length();
      const geo = new THREE.BoxGeometry(w, 0.006, len).translate(0, 0.003, len / 2);
      geo.lookAt(d); // (BufferGeometry.lookAt turns +z to face d)
      K.add(geo.translate(x0, y0, z0), GROUND, 1.15);
    },
    /** A spoil heap. */
    heap(x, z, r, h, tint = 1.02) {
      if (deck) return;
      const pts = [new THREE.Vector2(r * 1.08, -sink), new THREE.Vector2(r, 0), new THREE.Vector2(r * 0.7, h * 0.55), new THREE.Vector2(r * 0.35, h * 0.92), new THREE.Vector2(0, h)];
      K.add(new THREE.LatheGeometry(pts, 16).scale(1, 1, 0.75 + K.r() * 0.2).rotateY(K.r() * 3).translate(x, 0, z), GROUND, tint);
    },
    /** A drill rig: crawler, cab, mast with its drill string. */
    rig(x, z, h, y = 0, rot = 0) {
      K.add(put(new THREE.BoxGeometry(0.1, 0.025, 0.07).translate(0, 0.0125, 0), x, y, z, rot), DARK, 0.6);
      K.add(put(new THREE.BoxGeometry(0.05, 0.035, 0.05).translate(0.02, 0.042, 0), x, y, z, rot), HULL, 0.9);
      K.add(put(new THREE.BoxGeometry(0.04, 0.03, 0.004).translate(0.02, 0.045, 0.026), x, y, z, rot), WINDOW);
      // The mast, a slim lattice leaning over the hole.
      const c = Math.cos(rot), sn = Math.sin(rot);
      const mx = x - 0.03 * c, mz = z + 0.03 * sn;
      for (const [a, b2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.strut(mx + a * 0.012, y + 0.025, mz + b2 * 0.012, mx + a * 0.006, y + h, mz + b2 * 0.006, 0.006, DARK);
      for (let i = 1; i < 5; i++) K.box(0.022 - i * 0.002, 0.004, 0.022 - i * 0.002, mx, y + 0.025 + (h - 0.025) * (i / 5), mz, DARK, 0.7);
      K.box(0.02, 0.016, 0.02, mx, y + h, mz, HULL);
      K.strut(mx, y - 0.02, mz, mx, y + h, mz, 0.006, HULL, 0.7);
    },
    /** A processing plant: a hall, a taller crusher house, roof machinery. */
    plant(x, z, w, d, h, rot = 0) {
      S.foot(x, z, w * 1.12, d * 1.15, 0.012, rot);
      K.add(put(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), x, 0, z, rot), HULL, 0.95);
      K.add(put(new THREE.BoxGeometry(w * 1.01, h * 0.12, d * 1.01).translate(0, h * 0.82, 0), x, 0, z, rot), PAINT);
      K.add(put(new THREE.BoxGeometry(w * 0.38, h * 0.75, d * 0.7).translate(-w * 0.25, h * 1.35, 0), x, 0, z, rot), HULL, 0.9);
      for (let i = 0; i < 5; i++) K.add(put(new THREE.BoxGeometry(w * 0.12, h * 0.08, 0.004).translate((i - 2) * w * 0.18, h * 0.5, d / 2 + 0.002), x, 0, z, rot), WINDOW);
      for (let i = 0; i < 3; i++) K.add(put(new THREE.BoxGeometry(w * 0.12, h * 0.18, d * 0.2).translate(w * (0.08 + i * 0.13), h + h * 0.09, (i - 1) * d * 0.25), x, 0, z, rot), DARK, 0.7);
    },
    /** A landing pad: a ring-marked slab with edge lights. */
    pad(x, z, r) {
      K.add(new THREE.CylinderGeometry(r, r * 1.04, 0.012 + sink, 20).translate(x, (0.012 - sink) / 2, z), DARK, 0.5);
      K.add(new THREE.RingGeometry(r * 0.6, r * 0.7, 20).rotateX(-X).translate(x, 0.0125, z), PAINT);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; K.box(0.01, 0.01, 0.01, x + Math.cos(a) * r * 0.92, 0.016, z + Math.sin(a) * r * 0.92, NAV_G); }
    },
    /** An ore lander on its legs. */
    lander(x, z, y = 0.012) {
      K.add(new THREE.CapsuleGeometry(0.032, 0.05, 2, 10).translate(x, y + 0.085, z), HULL);
      K.add(new THREE.CylinderGeometry(0.034, 0.034, 0.02, 10, 1, true).translate(x, y + 0.1, z), PAINT);
      K.add(new THREE.CylinderGeometry(0.012, 0.026, 0.03, 10, 1, true).translate(x, y + 0.035, z), DARK, 0.6);
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.6; K.strut(x + Math.cos(a) * 0.025, y + 0.07, z + Math.sin(a) * 0.025, x + Math.cos(a) * 0.065, y, z + Math.sin(a) * 0.065, 0.006, DARK); }
    },
    /** A tank lying in a cradle. */
    tank(x, z, r, len, rot = 0, paint = false) {
      K.add(put(new THREE.CapsuleGeometry(r, len, 3, 12).rotateZ(X), x, r * 1.1, z, rot), HULL, 0.95);
      if (paint) K.add(put(new THREE.CylinderGeometry(r * 1.03, r * 1.03, len * 0.25, 12, 1, true).rotateZ(X), x, r * 1.1, z, rot), PAINT);
      for (const e of [-0.3, 0.3]) K.add(put(new THREE.BoxGeometry(r * 0.3, r * 1.1 + sink, r * 1.6).translate(e * len, (r * 1.1 - sink) / 2, 0), x, 0, z, rot), DARK, 0.6);
    },
    /** A reactor: a half-buried vault, a containment dome, radiator wings. */
    reactor(x, z, rot = 0) {
      K.add(put(new THREE.CylinderGeometry(0.08, 0.09, 0.05 + sink, 12).translate(0, (0.05 - sink) / 2, 0), x, 0, z, rot), DARK, 0.6);
      K.add(put(new THREE.SphereGeometry(0.065, 14, 6, 0, Math.PI * 2, 0, X).translate(0, 0.05, 0), x, 0, z, rot), HULL, 1.05);
      for (const e of [-1, 1]) S.radiators(x + Math.cos(rot) * e * 0.22, z - Math.sin(rot) * e * 0.22, 0.28, 0.09, 4, rot);
    },
    /** Guy cables from a height down to anchors in the rock (low gravity). */
    guys(x, z, h, r) {
      for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; K.strut(x, h, z, x + Math.cos(a) * r, -sink * 0.5, z + Math.sin(a) * r, 0.003, DARK, 0.8); }
    },
    /**
     * Worked ground: a ragged apron of disturbed regolith, a little darker,
     * under a site. Not on worlds with air: seen through their haze, flat
     * ground painted outside it reads as a plate.
     */
    worked(x, z, r, tint = 0.8) {
      if (deck || ctx.air || ctx.rock) return;
      K.add(ragged(new THREE.RingGeometry(r * 0.005, r, 48, 14).rotateX(-X), r * 0.6, 0.12).translate(x, 0.004, z), GROUND, tint);
    },
    /** Vehicle tracks: a faint line of compacted ground. */
    tracks(x0, z0, x1, z1, w = 0.03) {
      if (deck) return;
      const len = Math.hypot(x1 - x0, z1 - z0);
      K.add(new THREE.BoxGeometry(len, 0.004, w).translate(len / 2, 0.006, 0).rotateY(-Math.atan2(z1 - z0, x1 - x0)).translate(x0, 0, z0), GROUND, 0.8);
    },
    /** A berm: a ring of piled regolith (a blast wall, or shielding). */
    berm(x, z, r, h, w) {
      if (deck) return;
      const pts = [new THREE.Vector2(r + w, -sink), new THREE.Vector2(r + w * 0.35, h), new THREE.Vector2(r - w * 0.35, h), new THREE.Vector2(r - w, -sink)];
      K.add(new THREE.LatheGeometry(pts, 32).translate(x, 0, z), GROUND, 0.95);
    },
    /** A module under a mound of regolith (the shielding), its two ends with their airlocks showing. */
    mound(x, z, r, len, rot = 0) {
      const cy = S.can(x, z, r, len, rot, false);
      K.add(put(new THREE.BoxGeometry(r * 0.7, r * 0.9, r * 0.7).translate(len / 2 + r * 0.45, r * 0.45, 0), x, 0, z, rot), DARK, 0.7);
      K.add(put(new THREE.BoxGeometry(r * 0.3, r * 0.25, r * 0.72).translate(len / 2 + r * 0.45, r * 0.55, 0), x, 0, z, rot), WINDOW);
      if (deck) return cy;
      K.add(put(new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, X).scale(len * 0.46, r * 2.6, r * 2.2), x, -sink, z, rot), GROUND, 0.97);
      return cy;
    },
    /** A bunker: a squat vault under a mound, its door showing. */
    bunker(x, z, w, d, h, rot = 0) {
      K.add(put(new THREE.BoxGeometry(w, h + sink, d).translate(0, (h - sink) / 2, 0), x, 0, z, rot), DARK, 0.65);
      K.add(put(new THREE.BoxGeometry(w * 0.3, h * 0.7, 0.01).translate(0, h * 0.35, d / 2 + 0.004), x, 0, z, rot), PAINT, 0.8);
      if (!deck) K.add(put(new THREE.SphereGeometry(1, 16, 7, 0, Math.PI * 2, 0, X).scale(w * 0.8, h * 1.7, d * 0.62), x, -sink, z, rot), GROUND, 0.95);
    },
    /** A pressurised dome (a greenhouse or a commons), ribbed, with a lit band at its foot. */
    dome(x, z, r, glass = true) {
      K.add(new THREE.CylinderGeometry(r * 1.04, r * 1.08, 0.02 + sink, 20).translate(x, (0.02 - sink) / 2, z), DARK, 0.6);
      K.add(new THREE.SphereGeometry(r, 20, 8, 0, Math.PI * 2, 0, X).translate(x, 0.02, z), glass ? SOLAR : HULL, glass ? 0.8 : 1.05);
      if (glass) for (let i = 0; i < 6; i++) K.add(new THREE.TorusGeometry(r * 1.005, r * 0.012, 3, 24, Math.PI).rotateY((i / 6) * Math.PI).translate(x, 0.02, z), HULL, 0.9);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; K.box(r * 0.18, r * 0.06, r * 0.05, x + Math.cos(a) * r * 0.98, 0.03, z + Math.sin(a) * r * 0.98, WINDOW); }
    },
    /** A gun mount: a ring base, an armoured turret, twin long barrels, aimed outward along angle a. */
    turret(x, z, a) {
      K.add(new THREE.CylinderGeometry(0.045, 0.055, 0.03 + sink, 10).translate(x, (0.03 - sink) / 2, z), DARK, 0.6);
      K.add(put(new THREE.BoxGeometry(0.08, 0.04, 0.07).translate(-0.01, 0.05, 0), x, 0, z, -a), HULL, 0.95);
      K.add(put(new THREE.BoxGeometry(0.012, 0.004, 0.072).translate(-0.03, 0.071, 0), x, 0, z, -a), PAINT);
      for (const o of [-0.016, 0.016]) K.add(put(new THREE.BoxGeometry(0.2, 0.011, 0.011).translate(0.1, 0, 0).rotateZ(0.32).translate(0.02, 0.055, o), x, 0, z, -a), DARK, 0.55);
    },
    /** A radome: a sensor sphere on a short drum. */
    radome(x, z, r, h = 0.06) {
      K.add(new THREE.CylinderGeometry(r * 0.6, r * 0.75, h + sink, 10).translate(x, (h - sink) / 2, z), DARK, 0.65);
      K.add(new THREE.SphereGeometry(r, 16, 10).translate(x, h + r * 0.8, z), HULL, 1.1);
    },
    /** A big dish on a pedestal, looking up at the sky. */
    bigDish(x, z, r, dir = [0.35, 1, 0.3]) {
      K.add(new THREE.CylinderGeometry(r * 0.25, r * 0.35, r * 0.7 + sink, 8).translate(x, (r * 0.7 - sink) / 2, z), DARK, 0.65);
      K.dish(r, x, r * 0.85, z, dir);
    },
    /** An observatory: a drum with a domed roof and its slit. */
    observatory(x, z, r) {
      K.add(new THREE.CylinderGeometry(r, r * 1.05, r * 0.9 + sink, 16).translate(x, (r * 0.9 - sink) / 2, z), HULL, 0.95);
      K.add(new THREE.SphereGeometry(r * 1.02, 16, 8, 0, Math.PI * 2, 0, X).translate(x, r * 0.9, z), HULL, 1.1);
      K.add(new THREE.BoxGeometry(r * 0.3, r * 1.1, r * 0.4).translate(x, r * 1.4, z + r * 0.75), DARK, 0.35);
      K.add(new THREE.CylinderGeometry(r * 1.02, r * 1.02, r * 0.14, 16, 1, true).translate(x, r * 0.6, z), PAINT);
    },
    /** A block (an operations hall), bermed up its walls where there's ground. */
    block(x, z, w, d, h, rot = 0, paint = true) {
      K.add(put(new THREE.BoxGeometry(w, h + sink, d).translate(0, (h - sink) / 2, 0), x, 0, z, rot), HULL, 0.95);
      if (paint) K.add(put(new THREE.BoxGeometry(w * 1.01, h * 0.14, d * 1.01).translate(0, h * 0.8, 0), x, 0, z, rot), PAINT);
      for (let i = 0; i < 4; i++) K.add(put(new THREE.BoxGeometry(w * 0.14, h * 0.12, 0.004).translate((i - 1.5) * w * 0.22, h * 0.55, d / 2 + 0.002), x, 0, z, rot), WINDOW);
      for (const [ox, oz] of [[-0.25, 0.1], [0.2, -0.15]]) K.add(put(new THREE.BoxGeometry(w * 0.2, h * 0.25, d * 0.3).translate(ox * w, h * 1.12, oz * d), x, 0, z, rot), DARK, 0.7);
      // Regolith banked against the walls (shielding), a slope out from them.
      const bh = Math.min(h * 0.55, 0.045), k = 1 + (1.4 * bh) / Math.min(w, d);
      if (!deck) K.add(put(new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2 * k, bh + sink, 4, 1).rotateY(Math.PI / 4).scale(w, 1, d).translate(0, (bh - sink) / 2, 0), x, 0, z, rot), GROUND, 0.95);
    },
    /** A perimeter fence: posts and a top wire, round a circle. */
    fence(x, z, r, n) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, a2 = ((i + 1) / n) * Math.PI * 2;
        K.strut(x + Math.cos(a) * r, -sink, z + Math.sin(a) * r, x + Math.cos(a) * r, 0.05, z + Math.sin(a) * r, 0.005, DARK);
        K.strut(x + Math.cos(a) * r, 0.05, z + Math.sin(a) * r, x + Math.cos(a2) * r, 0.05, z + Math.sin(a2) * r, 0.003, DARK, 0.8);
      }
    },
    /** A floating deck for a gas giant: a platform on a truss, lift envelopes below in the clouds. */
    deck(r) {
      // Plates in two rings with gaps between, on a rim girder; a raised walkway; lights round the edge.
      const n = 12;
      K.add(new THREE.CylinderGeometry(r * 1.0, r * 0.94, 0.035, 36).translate(0, -0.03, 0), DARK, 0.45);
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2, da = (Math.PI * 2) / n - 0.035;
        for (const [r0, r1, y, tint] of [[r * 0.08, r * 0.52, 0, 0.62], [r * 0.54, r * 0.97, -0.004, i % 3 ? 0.8 : 0.7]]) {
          K.add(new THREE.RingGeometry(r0, r1, 6, 1, a0, da).rotateX(-X).translate(0, y, 0), HULL, tint);
        }
        if (i % 3 === 0) K.add(new THREE.RingGeometry(r * 0.88, r * 0.95, 6, 1, a0 + 0.03, da - 0.06).rotateX(-X).translate(0, 0.002, 0), PAINT);
        const a = a0 + da / 2, c = Math.cos(a), sn = Math.sin(a);
        K.box(0.012, 0.012, 0.012, c * r, 0.004, sn * r, i % 2 ? NAV_G : WINDOW);
      }
      K.add(new THREE.TorusGeometry(r * 1.01, 0.014, 5, 40).rotateX(X), HULL, 0.95);
      K.add(new THREE.TorusGeometry(r * 1.03, 0.005, 4, 40).rotateX(X).translate(0, 0.045, 0), DARK, 0.8);
      for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; K.strut(Math.cos(a) * r * 1.01, 0, Math.sin(a) * r * 1.01, Math.cos(a) * r * 1.03, 0.045, Math.sin(a) * r * 1.03, 0.004, DARK); }
      // Four outriggers with lift envelopes, which show past the edge.
      for (let i = 0; i < 4; i++) {
        const a = (i / 4 + 0.125) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), d = r * 1.28;
        for (const e of [-0.09, 0.09]) K.strut(Math.cos(a + e) * r, -0.02, Math.sin(a + e) * r, c * d, -0.05, sn * d, 0.012, DARK);
        K.add(new THREE.SphereGeometry(r * 0.24, 16, 10).scale(1, 0.72, 1).translate(c * d, -0.09, sn * d), HULL, 1.02);
        K.add(new THREE.CylinderGeometry(r * 0.243, r * 0.243, r * 0.06, 20, 1, true).translate(c * d, -0.09, sn * d), PAINT);
        K.add(new THREE.CylinderGeometry(r * 0.06, r * 0.08, 0.03, 10).translate(c * d, -0.09 + r * 0.175, sn * d), DARK, 0.7);
      }
    },
    /** A part that turns on its own (built in its own kit about its own axle at x, y, z). */
    spinner(x, y, z, axis, rate, build) {
      const K2 = kit(Math.floor(K.r() * 1e6));
      build(K2);
      ctx.spins.push({ K: K2, at: [x, y, z], axis, rate });
    },
  };
  return S;
}

/**
 * A mine. On a moon: an open pit of terraced benches with spoil heaps, drill
 * rigs and haul trucks in it, a ramp up the side, and the ore going by
 * conveyor to the plant; a crew module, power and comms beside. On an
 * asteroid (next to no gravity) the same plant, but the cut is shallow and
 * hooded, conveyors are sealed tubes, ore goes into spherical tanks and
 * tall things are guyed down.
 *
 *  I: a small pit with one rig, a hopper and a silo, a crew module, a few
 *     solar panels and a mast.
 *  II: the pit widened and deepened, a second rig, a processing plant and
 *     silos on a conveyor, a second module, radiators, more trucks.
 *  III: a big pit, a refinery and a reactor with radiator wings, a tank
 *     farm, a third module, and a landing pad (or, on rock, a tug berth)
 *     where the ore leaves.
 */
function mineSite(S, K, level, c) {
  const rock = c.rock, sink = c.sink;
  const L2 = level >= 2, L3 = level >= 3;
  // The pit, west of centre; the works east of it.
  const R = [0.34, 0.46, 0.6][level - 1];
  const px = -0.2 - (level - 1) * 0.08, pz = 0.02;
  const benches = rock ? 2 : level + 2;
  const pit = S.pit(px, pz, R, benches, rock ? 0.95 : 0.82, 0.3);
  const rimY = pit.H;
  // Spoil heaps, beyond the rim.
  S.heap(px - R * 1.45, pz + R * 0.6, 0.16 + level * 0.02, 0.025 + level * 0.005, 0.94);
  if (L2) S.heap(px - R * 0.6, pz - R * 1.5, 0.18, 0.03, 0.9);
  if (L3) S.heap(px + R * 0.3, pz + R * 1.5, 0.2, 0.035, 0.97);
  // Rigs on the floor and benches; trucks on the ramp.
  S.rig(px + 0.04, pz - 0.03, 0.2, 0, 0.6);
  if (L2) S.rig(px - pit.r0 * 0.9 - pit.step, pz + 0.1, 0.17, pit.hb, 2.2);
  if (L3) S.rig(px + 0.05, pz + pit.r0 + pit.step * 1.2, 0.18, pit.hb * 2, 4.1);
  if (rock) {
    // A capture hood over the cut: in microgravity the spoil would fly off.
    K.add(new THREE.CylinderGeometry(R * 0.4, R * 0.6, 0.035, 18, 1, true).translate(px, 0.09, pz), DARK, 0.6);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; K.strut(px + Math.cos(a) * R * 0.8, 0.07, pz + Math.sin(a) * R * 0.8, px + Math.cos(a) * R * 1.05, -sink, pz + Math.sin(a) * R * 1.05, 0.012, DARK); }
  } else {
    S.ramp(px + pit.r0 * 0.8, 0.004, pz - pit.r0 * 0.5, px + R * 1.05, rimY + 0.008, pz - R * 0.75);
    S.truck(px + pit.r0 * 1.6, pz - R * 0.45, -0.65, rimY * 0.45);
    if (L2) S.truck(px + R * 1.25, pz - R * 0.95, 0.4, 0);
    if (L3) S.truck(px - pit.r0 * 0.6, pz - pit.r0 * 0.2, 1.9, 0);
  }
  // Ore handling: a hopper at the rim, a conveyor to the silos (and plant).
  const hx = px + R * 1.25, hz = pz + 0.02;
  S.foot(hx, hz, 0.1, 0.1, rimY);
  K.add(new THREE.CylinderGeometry(0.065, 0.025, 0.07, 4).rotateY(Math.PI / 4).translate(hx, rimY + 0.07, hz), HULL, 0.9);
  K.add(new THREE.CylinderGeometry(0.067, 0.067, 0.012, 4).rotateY(Math.PI / 4).translate(hx, rimY + 0.1, hz), PAINT);
  const sx = L2 ? 0.72 : 0.42, sz = L2 ? -0.28 : -0.06;
  if (rock) {
    for (let i = 0; i < level; i++) {
      const tx = sx + (i % 2) * 0.12, tz = sz + Math.floor(i / 2) * 0.13 - (L2 ? 0 : 0.0);
      K.add(new THREE.SphereGeometry(0.06, 14, 10).translate(tx, 0.075, tz), HULL, 0.95);
      K.add(new THREE.CylinderGeometry(0.062, 0.062, 0.015, 14, 1, true).translate(tx, 0.075, tz), i === 0 ? PAINT : DARK, i === 0 ? 1 : 0.7);
      S.foot(tx, tz, 0.07, 0.07, 0.02);
    }
    S.conveyor(hx, rimY + 0.05, hz, sx, 0.08, sz, true);
  } else {
    S.silo(sx, sz, 0.055, 0.2, true);
    if (L2) S.silo(sx, sz + 0.16, 0.055, 0.2);
    S.conveyor(hx + 0.03, rimY + 0.08, hz, sx - 0.06, 0.2, sz, false);
  }
  if (L2) {
    // The processing plant between the hopper and the silos.
    S.plant(0.42, 0.06, 0.24, 0.15, 0.09, 0.15);
    S.conveyor(hx + 0.05, rimY + 0.06, hz + 0.02, 0.3, 0.1, 0.05, rock);
  }
  // Crew: modules linked by covered walkways, on footings.
  const cans = [[0.3, 0.38, 0.4], [0.58, 0.42, -0.3], [0.48, 0.66, 1.2]].slice(0, level);
  let prev = null;
  for (const [cx, cz, rot] of cans) {
    S.foot(cx, cz, 0.3, 0.12, 0.012, rot);
    const cy = S.can(cx, cz, 0.05, 0.2, rot, prev === null);
    if (prev) S.tube(prev[0], prev[1], cx, cz, cy);
    prev = [cx, cz];
  }
  // Power and comms.
  S.solar(0.02, 0.62, 0.42, 4, 0.15);
  if (L2) S.solar(0.08, 0.82, 0.42, 4, 0.15);
  S.radiators(0.72, 0.18, 0.16 + level * 0.06, 0.06, 2 + level, Math.PI / 2);
  S.mast(0.78, 0.55, 0.32);
  if (rock) S.guys(0.78, 0.55, 0.25, 0.14);
  S.lamp(px + R * 0.9, pz + R * 0.75);
  if (L2) S.lamp(px - R * 0.2, pz - R * 1.1);
  S.lamp(0.55, -0.02);
  if (L3) {
    // A reactor and its radiators, a tank farm, and where the ore leaves.
    S.reactor(-0.25, 0.9, 0.2);
    for (let i = 0; i < 4; i++) S.tank(0.95 + (i % 2) * 0.1, 0.2 + Math.floor(i / 2) * 0.13, 0.04, 0.14, Math.PI / 2, i === 0);
    // A refinery column beside the plant.
    K.add(new THREE.CylinderGeometry(0.035, 0.04, 0.3, 12).translate(0.62, 0.15, 0.12), HULL, 0.95);
    K.add(new THREE.CylinderGeometry(0.037, 0.037, 0.04, 12, 1, true).translate(0.62, 0.24, 0.12), PAINT);
    S.tower(0.62, 0.12, 0.1, 0.33, 0.006);
    if (rock) {
      // A tug berth: a guyed tower with a docking collar, a tug on it.
      S.tower(1.0, -0.4, 0.09, 0.42, 0.008);
      S.guys(1.0, -0.4, 0.35, 0.2);
      K.add(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12).translate(1.0, 0.43, -0.4), DARK);
      K.add(new THREE.CapsuleGeometry(0.028, 0.08, 2, 10).translate(1.0, 0.5, -0.4), HULL);
      K.add(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 10, 1, true).translate(1.0, 0.5, -0.4), PAINT);
      S.conveyor(sx + 0.1, 0.08, sz, 1.0, 0.3, -0.4, true);
    } else {
      S.pad(1.0, -0.45, 0.17);
      S.lander(1.0, -0.45);
      S.conveyor(sx + 0.05, 0.16, sz + 0.16, 0.86, 0.1, -0.35, false);
    }
    S.lamp(0.85, -0.7);
    S.lamp(-0.05, 1.05);
  }
}

/**
 * Guns: a hardened battery. A berm round the position, a magazine bunker in
 * the middle, and two gun mounts per level (each one gun, so the mounts are
 * the guns it adds), each a turret with twin barrels aimed outward. Fire
 * control on its own mast; level II adds a capacitor bank and radiators,
 * level III a second sensor dome.
 */
function batterySite(S, K, level, c) {
  const R = [0.5, 0.6, 0.7][level - 1];
  if (c.deck) S.deck(R + 0.18);
  S.worked(0, 0, R + 0.14);
  S.berm(0, 0, R * 0.92, 0.04, 0.08);
  S.bunker(0, 0, 0.18, 0.12, 0.05, 0.4);
  const n = level * 2;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3; S.turret(Math.cos(a) * R * 0.58, Math.sin(a) * R * 0.58, a); }
  // Fire control: a radar on a lattice mast, outside the berm.
  const mx = R + 0.08, mz = -0.12;
  S.tower(mx, mz, 0.045, 0.24, 0.005);
  K.dish(0.045, mx, 0.25, mz, [0.4, 1, -0.3]);
  K.box(0.012, 0.012, 0.012, mx, 0.29, mz, STROBE);
  if (c.rock) S.guys(mx, mz, 0.2, 0.12);
  S.foot(mx - 0.02, mz + 0.14, 0.09, 0.07, 0.04);
  if (level >= 2) {
    // A capacitor bank for the guns, with its radiators.
    S.foot(-R - 0.06, 0.1, 0.1, 0.18, 0.05, 0, HULL, 0.9);
    S.radiators(-R - 0.06, 0.1, 0.18, 0.05, 3, Math.PI / 2 + 0.2);
  }
  if (level >= 3) S.radome(0.1, R + 0.1, 0.05, 0.05);
  S.lamp(R * 0.3, -R - 0.05, 0.12);
  S.lamp(-R * 0.4, R + 0.02, 0.12);
  S.tracks(0, 0, -R - 0.25, -0.2);
}

/**
 * Research station: a growing campus. I: two lab modules on footings, a big
 * dish, solar and a mast. II: an observatory, a third module and a power
 * and cooling block. III: a dish array, an open experiment deck and a
 * landing pad with a lander for the samples.
 */
function labSite(S, K, level, c) {
  const L2 = level >= 2, L3 = level >= 3;
  if (c.deck) S.deck([0.55, 0.7, 0.9][level - 1]);
  S.worked(0, 0, [0.5, 0.65, 0.85][level - 1]);
  S.foot(-0.02, 0.06, 0.3, 0.12, 0.012, 0.2);
  const cy = S.can(-0.02, 0.06, 0.05, 0.22, 0.2, true);
  S.foot(0.24, 0.24, 0.24, 0.1, 0.012, 1.3);
  S.can(0.24, 0.24, 0.045, 0.18, 1.3);
  S.tube(0.06, 0.1, 0.2, 0.18, cy);
  S.bigDish(-0.3, -0.2, 0.12);
  S.solar(0.12, -0.32, 0.3, 3, 0.1);
  S.mast(0.42, -0.06, 0.24);
  if (c.rock) S.guys(0.42, -0.06, 0.2, 0.1);
  S.lamp(-0.16, 0.3, 0.12);
  if (L2) {
    S.observatory(0.08, 0.5, 0.08);
    S.foot(-0.3, 0.32, 0.24, 0.1, 0.012, 2.4);
    S.can(-0.3, 0.32, 0.045, 0.18, 2.4);
    S.tube(-0.12, 0.14, -0.24, 0.26, cy);
    S.foot(0.5, 0.25, 0.12, 0.1, 0.06, 0.4, HULL, 0.85);
    S.radiators(0.5, 0.25, 0.16, 0.05, 3, 0.4);
  }
  if (L3) {
    for (let i = 0; i < 3; i++) S.bigDish(-0.55 + i * 0.14, -0.5 + i * 0.05, 0.06, [0.2, 1, 0.5]);
    // An open experiment deck on legs, instruments on it.
    K.frame(0.22, 0.05, 0.16, -0.58, 0.07, 0.2, 0.006);
    K.box(0.22, 0.006, 0.16, -0.58, 0.095, 0.2, DARK, 0.6);
    K.box(0.05, 0.04, 0.05, -0.62, 0.12, 0.18, HULL);
    K.sphere(0.025, -0.52, 0.12, 0.24, HULL, 1.1, 10);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.strut(-0.58 + dx * 0.1, -c.sink, 0.2 + dz * 0.07, -0.58 + dx * 0.1, 0.045, 0.2 + dz * 0.07, 0.008, DARK);
    if (!c.deck) { S.pad(0.62, -0.42, 0.14); S.lander(0.62, -0.42); S.tracks(0.5, -0.32, 0.2, -0.05); }
    S.lamp(0.45, -0.6, 0.12);
  }
}

/**
 * Habitat. On a moon or planet the crew live under the ground they've piled
 * over their modules (the regolith is the radiation shielding): mounds with
 * airlocks showing, a greenhouse dome, walkways; II adds more modules and a
 * big commons dome; III a tower and, on low-gravity worlds, a turning
 * gravity ring. On an asteroid: drums on an axle that spin for gravity,
 * one per level.
 */
function habitatSite(S, K, level, c) {
  if (c.rock) {
    const len = 0.22 + level * 0.12;
    for (const sx of [-1, 1]) {
      K.add(new THREE.CylinderGeometry(0.03, 0.05, 0.2 + c.sink, 8).translate(sx * (len / 2 + 0.04), (0.2 - c.sink) / 2, 0), DARK, 0.65);
      S.guys(sx * (len / 2 + 0.04), 0, 0.18, 0.12);
    }
    K.add(new THREE.CylinderGeometry(0.018, 0.018, len + 0.12, 8).rotateZ(Math.PI / 2).translate(0, 0.2, 0), DARK, 0.7);
    S.spinner(0, 0.2, 0, 'x', 0.5, (D) => {
      for (let i = 0; i < level; i++) {
        const x = (i - (level - 1) / 2) * 0.13;
        D.add(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 22).rotateZ(Math.PI / 2).translate(x, 0, 0), i === 1 ? PAINT : HULL);
        for (let j = 0; j < 12; j++) { const a = (j / 12) * Math.PI * 2; D.box(0.04, 0.01, 0.012, x, Math.cos(a) * 0.111, Math.sin(a) * 0.111, WINDOW); }
      }
    });
    S.solar(0, 0.32, 0.36, 3, 0, 0.6);
    S.mast(0.3, -0.25, 0.22);
    S.guys(0.3, -0.25, 0.18, 0.1);
    S.lamp(-0.25, -0.22, 0.12);
    return;
  }
  const L2 = level >= 2, L3 = level >= 3;
  if (c.deck) S.deck([0.55, 0.75, 0.95][level - 1]);
  S.worked(0, 0, [0.5, 0.68, 0.88][level - 1]);
  S.mound(-0.12, 0.1, 0.05, 0.26, 0.35);
  S.mound(0.16, -0.12, 0.05, 0.24, 1.9);
  S.dome(0.2, 0.2, 0.08);
  S.tube(0.02, 0.0, 0.14, 0.14, 0.05);
  S.solar(-0.15, -0.34, 0.32, 3, 0.2);
  S.radiators(0.4, -0.05, 0.14, 0.05, 2, Math.PI / 2);
  S.lamp(-0.32, 0.12, 0.12);
  if (L2) {
    S.dome(-0.18, 0.42, 0.12, false);
    S.mound(-0.45, 0.05, 0.05, 0.24, 2.6);
    S.mound(0.1, 0.5, 0.05, 0.22, 0.1);
    S.tube(-0.12, 0.2, -0.16, 0.32, 0.05);
    S.lamp(0.3, 0.42, 0.12);
  }
  if (L3) {
    // A tower of quarters, and a gravity ring turning on its hub.
    S.block(0.45, 0.3, 0.1, 0.1, 0.36, 0.3, true);
    for (let f = 0; f < 6; f++) K.add(new THREE.BoxGeometry(0.104, 0.008, 0.104).rotateY(0.3).translate(0.45, 0.06 + f * 0.05, 0.3), WINDOW);
    K.add(new THREE.CylinderGeometry(0.03, 0.045, 0.08 + c.sink, 10).translate(-0.4, (0.08 - c.sink) / 2, -0.32), DARK, 0.65);
    S.spinner(-0.4, 0.1, -0.32, 'y', 0.35, (D) => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        D.add(new THREE.BoxGeometry(0.05, 0.035, 0.042).rotateY(-a).translate(Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16), i % 8 === 3 ? PAINT : HULL, 0.95);
        if (i % 2 === 0) D.box(0.012, 0.01, 0.02, Math.cos(a) * 0.186, 0, Math.sin(a) * 0.186, WINDOW);
      }
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; D.strut(0, 0, 0, Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14, 0.01, DARK); }
      D.add(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10), HULL);
    });
  }
}

/**
 * Orbital exchange: a space elevator, the bond market's freight line. A wide
 * ground terminal with its freight halls, twin tethers past a port high up
 * to a counterweight, climbers on the way. Level I: the port is a hub with
 * two freight arms; level II adds a docking ring with berths and a cargo
 * annex. (Far shorter than a real one, which would reach geostationary
 * orbit: the port is what reads from a distance.)
 */
const EX_PORT = 8.5, EX_TOP = 12;
function exchangeSite(S, K, level, c) {
  // (shorter on a small world, to stay below the yard and the parking orbits)
  const PORT = EX_PORT * c.rise, TOP = EX_TOP * c.rise;
  S.worked(0, 0, 0.82);
  K.add(new THREE.CylinderGeometry(0.28, 0.32, 0.06 + c.sink, 16).translate(0, (0.06 - c.sink) / 2, 0), DARK, 0.6);
  K.add(new THREE.CylinderGeometry(0.2, 0.24, 0.08, 16).translate(0, 0.1, 0), HULL, 0.95);
  K.add(new THREE.CylinderGeometry(0.205, 0.205, 0.02, 16, 1, true).translate(0, 0.12, 0), PAINT);
  K.add(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 12).translate(0, 0.29, 0), HULL);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; K.box(0.04, 0.012, 0.01, Math.cos(a) * 0.243, 0.1, Math.sin(a) * 0.243, WINDOW); }
  // Freight halls and the lines out to them.
  S.block(0.5, 0.15, 0.2, 0.12, 0.07, 0.3);
  S.block(-0.45, -0.3, 0.18, 0.12, 0.06, -0.6);
  S.tracks(0.25, 0.05, 0.42, 0.13);
  S.tracks(-0.22, -0.12, -0.38, -0.26);
  S.radiators(0.15, -0.5, 0.24, 0.06, 3, 0.3);
  S.lamp(0.36, -0.3, 0.14);
  S.lamp(-0.3, 0.38, 0.14);
  // The tethers, the climbers, the port, the counterweight.
  for (const sx of [-1, 1]) K.strut(sx * 0.03, 0.44, 0, sx * 0.03, TOP, 0, 0.045, DARK);
  for (const y of [2.2, 4.8, 7.1, 10.2]) { K.box(0.14, 0.2, 0.12, 0, y * c.rise, 0, HULL, 0.9); K.box(0.1, 0.03, 0.004, 0, y * c.rise, 0.062, WINDOW); }
  const P = 0.45;
  K.add(new THREE.CylinderGeometry(P * 0.8, P * 0.8, P, 16).translate(0, PORT, 0), HULL);
  K.add(new THREE.CylinderGeometry(P * 0.82, P * 0.82, P * 0.25, 16, 1, true).translate(0, PORT + P * 0.1, 0), PAINT);
  for (const sx of [-1, 1]) {
    const [ex, ey] = K.boom(sx * P * 0.75, PORT, 0, [sx, 0, 0], P * 1.1, P * 0.14, HULL, 0.9);
    K.box(P * 0.12, P * 0.35, P * 0.35, ex, ey, 0, DARK);
    K.strapped(P * 0.16, P * 0.4, sx * P * 1.2, PORT - P * 0.3, 0, sx > 0);
  }
  K.solar(0, PORT + P * 0.5, 0, P * 2.2, P * 0.8, Math.PI / 2 + 0.3, 0.01);
  if (level >= 2) {
    K.add(new THREE.TorusGeometry(P * 2.4, P * 0.16, 8, 48).rotateX(Math.PI / 2).translate(0, PORT, 0), HULL);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.26;
      K.strut(Math.cos(a) * P * 0.8, PORT, Math.sin(a) * P * 0.8, Math.cos(a) * P * 2.3, PORT, Math.sin(a) * P * 2.3, P * 0.08);
      K.frame(P * 0.6, P * 0.4, P * 0.6, Math.cos(a) * P * 2.8, PORT, Math.sin(a) * P * 2.8, P * 0.04);
      if (i % 2 === 0) K.sphere(P * 0.2, Math.cos(a) * P * 2.8, PORT, Math.sin(a) * P * 2.8, i === 0 ? PAINT : HULL, 1, 10);
    }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; K.box(P * 0.1, P * 0.06, P * 0.12, Math.cos(a) * P * 2.58, PORT, Math.sin(a) * P * 2.58, WINDOW); }
    K.add(new THREE.CylinderGeometry(P * 0.9, P * 0.9, P * 0.7, 16).translate(0, PORT - P * 1.2, 0), HULL);
  }
  K.box(0.6, 0.4, 0.5, 0, TOP, 0, DARK, 0.7);
  K.box(0.35, 0.3, 0.3, 0.25, TOP + 0.3, 0.1, DARK, 0.6);
  K.box(0.03, 0.03, 0.03, 0, TOP + 0.25, 0, STROBE);
}

/**
 * Sensor array: a field of dishes on three arms (a wide baseline sees finer
 * than one big dish), all turned the same way, cable runs back to the
 * control block and its radome.
 */
function arraySite(S, K, level, c) {
  S.worked(0, 0, 0.34);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5, ux = Math.cos(a), uz = Math.sin(a);
    S.tracks(ux * 0.2, uz * 0.2, ux * 0.98, uz * 0.98, 0.025);
    for (let j = 0; j < 3; j++) { const d = 0.38 + j * 0.27; S.bigDish(ux * d - uz * 0.05, uz * d + ux * 0.05, 0.115 - j * 0.008, [0.35, 1, 0.25]); }
  }
  S.block(-0.06, 0.06, 0.2, 0.13, 0.065, 0.4);
  S.radome(0.13, -0.1, 0.06, 0.06);
  S.mast(-0.16, -0.14, 0.3);
  if (c.rock) S.guys(-0.16, -0.14, 0.24, 0.12);
  S.solar(0.62, -0.32, 0.36, 3, 0.9);
  S.lamp(0.14, 0.16, 0.12);
  if (level >= 2) {
    // One great dish off between two arms, its plant beside it, and a second radome.
    const a = 0.5 + Math.PI / 3, x = Math.cos(a) * 0.72, z = Math.sin(a) * 0.72;
    S.worked(x, z, 0.36);
    S.bigDish(x, z, 0.27, [0.3, 1, 0.2]);
    S.block(x + 0.3, z - 0.1, 0.12, 0.09, 0.06, a);
    S.tube(x + 0.25, z - 0.08, x + 0.1, z - 0.03, 0.03, 0.012);
    S.tracks(0.1, 0.1, x * 0.72, z * 0.72, 0.03);
    S.radome(-0.36, -0.42, 0.09, 0.07);
    S.lamp(x - 0.1, z + 0.3, 0.12);
  }
}
/**
 * Agency: a low closed compound. A long hall with few windows behind a fence, antennas on the roof, and a pad
 * for couriers. Level two adds a wing and a signals mast; level three a tower and a second pad.
 */
function agencySite(S, K, level, c) {
  const L2 = level >= 2, L3 = level >= 3;
  if (c.deck) S.deck([0.62, 0.78, 0.95][level - 1]);
  S.worked(0, 0, [0.56, 0.72, 0.9][level - 1]);
  S.block(-0.1, 0, 0.36, 0.15, 0.1, 0.2);
  S.block(-0.02, -0.17, 0.2, 0.11, 0.06, 0.2, false);
  S.radome(-0.22, 0.17, 0.05, 0.05);
  S.mast(0.13, -0.17, 0.2);
  if (c.rock) S.guys(0.13, -0.17, 0.16, 0.09);
  S.pad(0.36, 0.14, 0.13);
  S.lander(0.36, 0.14);
  if (!c.deck) S.tracks(0.24, 0.1, 0.08, 0.06, 0.03);
  S.can(-0.36, -0.12, 0.035, 0.14, 0.2);
  S.radiators(-0.2, -0.3, 0.2, 0.05, 3, 0.2);
  S.lamp(0.18, 0.28, 0.12);
  S.lamp(-0.34, 0.06, 0.12);
  if (L2) {
    S.block(-0.3, 0.38, 0.26, 0.12, 0.08, -0.5);
    S.tube(-0.16, 0.07, -0.24, 0.31, 0.04, 0.016);
    S.bigDish(0.06, 0.45, 0.08, [0.5, 1, 0.2]);
    S.mast(-0.52, 0.18, 0.32);
    if (c.rock) S.guys(-0.52, 0.18, 0.26, 0.12);
    S.solar(0.1, -0.46, 0.3, 3, 0.2);
  }
  if (L3) {
    S.block(0.36, -0.28, 0.12, 0.12, 0.34, 0.2, true);
    S.foot(0.36, -0.28, 0.24, 0.24, 0.03, 0.2, HULL, 0.85);
    S.tube(0.08, -0.17, 0.26, -0.26, 0.035, 0.016);
    S.radome(-0.55, -0.3, 0.075, 0.06);
    S.pad(0.42, 0.52, 0.13);
    if (!c.deck) S.tracks(0.4, 0.38, 0.36, 0.28, 0.03);
    S.lamp(0.58, -0.36, 0.12);
  }
}

/**
 * Fuel depot: a tank farm. Rows of long tanks and four pressure spheres
 * behind a bund, a pump house with pipes to all of them, and a pad where
 * tenders fill up.
 */
function depotSite(S, K, level, c) {
  S.worked(-0.1, 0.05, 0.75);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
    S.tank(-0.55 + i * 0.36, -0.24 + j * 0.16, 0.055, 0.2, 0, (i + j) % 3 === 0);
    K.pipe(-0.55 + i * 0.36, 0.06, -0.24 + j * 0.16, -0.37, 0.03, -0.24 + j * 0.16, 0.008);
  }
  K.pipe(-0.37, 0.03, -0.3, -0.37, 0.03, 0.42, 0.013);
  for (let i = 0; i < 4; i++) {
    const x = 0.12 + (i % 2) * 0.24, z = 0.3 + Math.floor(i / 2) * 0.24;
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; K.strut(x + Math.cos(a) * 0.075, -c.sink, z + Math.sin(a) * 0.075, x + Math.cos(a) * 0.082, 0.1, z + Math.sin(a) * 0.082, 0.009, DARK); }
    K.sphere(0.09, x, 0.12, z, HULL, 1.02, 18);
    K.add(new THREE.CylinderGeometry(0.0915, 0.0915, 0.014, 20, 1, true).translate(x, 0.12, z), i === 0 ? PAINT : DARK, i === 0 ? 1 : 0.75);
    K.pipe(x, 0.03, z, 0.02, 0.03, z, 0.009);
  }
  K.pipe(0.02, 0.03, 0.56, 0.02, 0.03, -0.1, 0.013);
  K.pipe(-0.37, 0.03, 0.06, 0.02, 0.03, 0.06, 0.013);
  S.plant(0.12, -0.14, 0.2, 0.12, 0.07, 0.1);
  S.radiators(0.12, -0.38, 0.26, 0.06, 4, 0.1);
  S.can(-0.2, -0.52, 0.045, 0.18, 0.3, true);
  S.pad(0.62, -0.18, 0.15);
  S.lander(0.62, -0.18);
  K.pipe(0.24, 0.03, -0.14, 0.48, 0.02, -0.17, 0.01);
  S.mast(0.42, 0.02, 0.22);
  if (c.rock) S.guys(0.42, 0.02, 0.18, 0.1);
  S.lamp(0.45, -0.38, 0.12);
  S.lamp(-0.18, 0.6, 0.12);
}

/**
 * The buildings drawn as sites: footprint radius by level (in U, for their
 * level of detail and cloud clearing), how tall they reach (U, if more than
 * that), and what builds them.
 */
const SITES = {
  mine: { r: [1.0, 1.2, 1.4], build: mineSite },
  battery: { r: [0.75, 0.85, 0.95], build: batterySite },
  lab: { r: [0.7, 0.85, 1.05], build: labSite },
  habitat: { r: [0.65, 0.85, 1.0], build: habitatSite },
  exchange: { r: [1.0, 1.1], build: exchangeSite, tall: true },
  array: { r: [1.05, 1.3], build: arraySite },
  agency: { r: [0.7, 0.85, 1.0], build: agencySite },
  depot: { r: [0.95], build: depotSite },
};

// ---- Special worlds -------------------------------------------------------
// What makes a special world special is there before anyone builds on it:
// a surface site (in a slot of its own, so buildings keep clear of it)
// and, for some, works in orbit. Neutral weathered grey, the same parts
// kit, so they belong to the same history as everything else.

/** What each trait shows: sites, works in orbit, or a module on a station. */
const TRAIT_WORKS = { seam: ['seam'], relay: ['relay', 'relayRing'], deut: ['tankers'], fortress: ['fortress'], archive: ['archive'], hulk: ['hulk'], forge: ['forge'], listening: ['post'] };

/** Rich seam: veins of ore across the ground, crystals where they break the surface, survey stakes and a test pit. */
function seamSite(S, K, level, c) {
  for (let i = 0; i < 6; i++) {
    const a = K.r() * Math.PI, len = 0.5 + K.r() * 0.7, x = (K.r() - 0.5) * 0.9, z = (K.r() - 0.5) * 0.9;
    K.add(new THREE.BoxGeometry(len, 0.03 + c.sink, 0.045 + K.r() * 0.03).translate(0, (0.03 - c.sink) / 2, 0).rotateY(a).translate(x, 0, z), GROUND, 1.5);
    for (let j = 0; j < 3; j++) {
      const f = (j / 2 - 0.5) * len * 0.8, px = x + Math.cos(a) * f, pz = z - Math.sin(a) * f;
      K.add(new THREE.OctahedronGeometry(0.015 + K.r() * 0.015).scale(1, 1.4, 1).rotateZ((K.r() - 0.5) * 0.8).rotateY(K.r() * 3).translate(px, 0.03, pz), SOLAR, 1.4);
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, x = Math.cos(a) * 0.75, z = Math.sin(a) * 0.75;
    K.strut(x, -c.sink, z, x, 0.08, z, 0.008, DARK);
    K.box(0.014, 0.014, 0.014, x, 0.085, z, NAV_R);
  }
  S.pit(0.4, -0.35, 0.14, 2, 0.9);
}

/** Old relay: a vast weathered dish on its lattice mount, one segment gone; its mast fallen beside it. */
function relaySite(S, K, level, c) {
  K.add(new THREE.CylinderGeometry(0.22, 0.3, 0.06 + c.sink, 10).translate(0, (0.06 - c.sink) / 2, 0), DARK, 0.4);
  S.tower(0, 0, 0.2, 0.34, 0.012, DARK);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.45, 1, 0.2).normalize());
  K.add(new THREE.CylinderGeometry(0.55, 0.07, 0.17, 26, 1, true, 0, Math.PI * 1.7).translate(0, 0.085, 0).applyQuaternion(q).translate(0, 0.38, 0), HULL, 0.5);
  K.add(new THREE.TorusGeometry(0.55, 0.012, 4, 26, Math.PI * 1.7).rotateX(Math.PI / 2).translate(0, 0.17, 0).applyQuaternion(q).translate(0, 0.38, 0), DARK, 0.45);
  const feed = new THREE.Vector3(0, 0.42, 0).applyQuaternion(q);
  K.strut(0, 0.38, 0, feed.x, 0.38 + feed.y, feed.z, 0.012, DARK, 0.5);
  K.box(0.05, 0.05, 0.05, feed.x, 0.38 + feed.y, feed.z, HULL, 0.5);
  // The fallen mast, and wreckage.
  K.truss(0.55, 0.05, -0.75, 0.25, 0.07, 6, 0.008, DARK);
  for (let i = 0; i < 5; i++) K.box(0.04 + K.r() * 0.06, 0.02, 0.04 + K.r() * 0.05, (K.r() - 0.5) * 1.3, 0.01, (K.r() - 0.5) * 1.3, HULL, 0.45);
}

/** Listening post: a long-baseline line of dishes, a radome and an operations block, cable runs between. */
function postSite(S, K, level, c) {
  for (let i = 0; i < 6; i++) S.bigDish(-0.8 + i * 0.32, -0.15 + (i % 2) * 0.08, 0.1, [0.25, 1, 0.35]);
  S.tracks(-0.8, -0.15, 0.8, -0.1, 0.015);
  S.radome(0.15, 0.35, 0.09, 0.06);
  S.block(-0.25, 0.38, 0.18, 0.12, 0.06, 0.2);
  S.mast(0.55, 0.4, 0.3);
  S.lamp(-0.5, 0.25, 0.12);
}

/** Fortress rock: gun casemates cut into the rock, trenches between, a big radar dome in the middle. */
function fortressSite(S, K, level, c) {
  S.radome(0, 0, 0.12, 0.06);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4, x = Math.cos(a) * 0.6, z = Math.sin(a) * 0.6;
    S.bunker(x, z, 0.22, 0.16, 0.07, -a + Math.PI / 2);
    K.add(new THREE.BoxGeometry(0.34, 0.025, 0.025).translate(0.17, 0, 0).rotateY(-a).translate(x + Math.cos(a) * 0.08, 0.05, z + Math.sin(a) * 0.08), DARK, 0.5); // the gun through its embrasure
    S.tracks(0, 0, x * 0.85, z * 0.85, 0.04);
    S.berm(x, z, 0.2, 0.04, 0.05);
  }
  S.mast(-0.25, 0.3, 0.28);
}

/**
 * Ancient archive: not built by anyone here. A ring of dark glassy spires
 * round a low pyramid, faint light in their seams; and beside it, the
 * small camp of the people studying it.
 */
function archiveSite(S, K, level, c) {
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, x = Math.cos(a) * 0.5, z = Math.sin(a) * 0.5, h = 0.32 + ((i * 37) % 5) * 0.05;
    K.add(new THREE.OctahedronGeometry(1).scale(0.055, h, 0.055).rotateY(a).translate(x, h * 0.75 - c.sink, z), SOLAR, 0.45);
    K.add(new THREE.BoxGeometry(0.006, h * 0.8, 0.006).translate(x * 1.11, h * 0.6, z * 1.11), THROAT, 1);
  }
  K.add(new THREE.ConeGeometry(0.22, 0.2, 4).rotateY(Math.PI / 4).translate(0, 0.1 - c.sink * 0.5, 0), SOLAR, 0.5);
  // The research camp.
  S.foot(0.85, -0.25, 0.26, 0.12, 0.012, 0.4);
  S.can(0.85, -0.25, 0.045, 0.2, 0.4, true);
  S.lamp(0.7, -0.05, 0.12);
  S.lamp(0.95, 0.05, 0.12);
  S.tracks(0.75, -0.2, 0.35, -0.05, 0.02);
}

/** Tidal forge: heat-exchanger towers over the tidal vents, radiator walls, a foundry with its doors aglow. */
function forgeSite(S, K, level, c) {
  for (let i = 0; i < 3; i++) {
    const x = -0.45 + i * 0.3, z = -0.25;
    K.add(new THREE.CylinderGeometry(0.06, 0.08, 0.42 + c.sink, 12).translate(x, (0.42 - c.sink) / 2, z), HULL, 0.9);
    K.add(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12, 1, true).translate(x, 0.34, z), PAINT);
    for (let j = 0; j < 4; j++) K.add(new THREE.BoxGeometry(0.004, 0.3, 0.07).translate(0.08, 0.2, 0).rotateY((j / 4) * Math.PI * 2).translate(x, 0, z), RAD, 0.95);
    // The vent under it, glowing.
    K.add(new THREE.CylinderGeometry(0.05, 0.05, 0.006, 10).translate(x + 0.1, 0.004, z + 0.08), WINDOW);
  }
  S.radiators(0.1, 0.25, 0.6, 0.12, 6, 0.1);
  S.radiators(0.1, 0.45, 0.6, 0.12, 6, 0.1);
  S.plant(0.55, -0.25, 0.26, 0.18, 0.12, 0.3);
  for (let i = 0; i < 3; i++) K.box(0.05, 0.05, 0.004, 0.47 + i * 0.07, 0.035, -0.15, WINDOW);
  for (let i = 0; i < 3; i++) K.pipe(-0.45 + i * 0.3, 0.12, -0.25, 0.42, 0.06, -0.25, 0.012);
  S.lamp(-0.7, 0.1, 0.14);
}

for (const [k, r, build] of [['seam', 0.95, seamSite], ['relay', 1.0, relaySite], ['post', 1.0, postSite], ['fortress', 0.9, fortressSite], ['archive', 1.0, archiveSite], ['forge', 1.0, forgeSite]]) SITES[k] = { r: [r], build };

/** Works in orbit, each building its parts and returning where they sit (local +x along the orbit, +y away from the world). */
/** A rounder propellant tank than the kit's, along z, for the big ones seen up close; straps, and the owner's band if painted (null: bare). */
function rtank(K, rad, len, x, y, z, paint = false) {
  const X = Math.PI / 2, geo = K.add(new THREE.CapsuleGeometry(rad, len, 5, 20).rotateX(X).translate(x, y, z), HULL);
  geo.userData.lo = () => new THREE.CapsuleGeometry(rad, len, 1, 8).rotateX(X).translate(x, y, z);
  if (paint === null) return;
  for (const f of [-0.32, 0.32]) K.add(new THREE.CylinderGeometry(rad * 1.04, rad * 1.04, rad * 0.14, 20, 1, true).rotateX(X).translate(x, y, z + f * len), DARK, 0.8);
  if (paint) K.add(new THREE.CylinderGeometry(rad * 1.02, rad * 1.02, len * 0.3, 20, 1, true).rotateX(X).translate(x, y, z), PAINT);
}

const ORBITS = {
  /** The old relay's ring: most of a great truss ring round the world, broken, its nodes dark. */
  relayRing: (K, b, ctx) => {
    const R = b.kind === 'station' ? 2.1 : b.size * 2.1; // (a station's: outside where ships park)
    ctx.r = R * 0.5;
    K.add(new THREE.TorusGeometry(R, 0.012, 4, 120, Math.PI * 1.35).rotateX(Math.PI / 2), DARK, 0.5);
    K.add(new THREE.TorusGeometry(R, 0.007, 3, 120, Math.PI * 1.2).rotateX(Math.PI / 2).translate(0, 0.035, 0), DARK, 0.45);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 1.2, cx = Math.cos(a) * R, cz = -Math.sin(a) * R;
      K.strut(cx, 0, cz, cx, 0.035, cz, 0.006, DARK, 0.45);
      if (i % 8 === 0) K.box(0.06, 0.05, 0.06, cx, 0.02, cz, HULL, 0.45);
    }
    return new THREE.Matrix4();
  },
  /** Fuel depot: a tank farm on a truss, transfer arms, a tanker at its berth. */
  tankers: (K, b, ctx) => {
    const c = 0.078;
    K.truss(0, 0, -c * 3, c * 3, c * 0.4, 6, c * 0.05);
    for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) rtank(K, c * 0.32, c * 0.6, sx * c * 0.6, 0, -c * 2.4 + i * c * 0.95, i % 3 === 0 && sx > 0);
    K.add(new THREE.CylinderGeometry(c * 0.4, c * 0.4, c * 1.0, 14).rotateX(Math.PI / 2).translate(0, c * 0.6, c * 3.2), HULL);
    for (let i = 0; i < 6; i++) K.box(c * 0.05, c * 0.1, c * 0.02, (i - 2.5) * c * 0.12, c * 0.6, c * 3.71, WINDOW);
    for (const sx of [-1, 1]) {
      const [ex, ey, ez] = K.boom(sx * c * 0.3, c * 0.4, c * 1.2, [sx, 0.6, 0.2], c * 1.2, c * 0.06, HULL, 0.9);
      K.box(c * 0.15, c * 0.15, c * 0.15, ex, ey, ez, DARK, 0.7);
    }
    rtank(K, c * 0.3, c * 1.3, c * 2.2, c * 0.4, c * 1.6, null);
    K.radiator(0, -c * 0.4, 0, c * 1.5, c * 3, -Math.PI / 2, 4, c * 0.04);
    K.light(0, c * 0.9, c * 3.2, STROBE, c * 0.12);
    return orbitFrame(b.size * 1.8, ctx.day(0.5)); // (clear of the rings, if it has them)
  },
  /** Drydock hulk: a huge derelict warship, plates gone in places, wrapped in scaffolding and being worked on. */
  hulk: (K, b, ctx) => {
    const c = 0.078, L = c * 9, R = c * 0.75;
    for (let i = 0; i < 9; i++) {
      const x = -L / 2 + (i + 0.5) * (L / 9);
      const open = i % 3 === 1;
      K.add(new THREE.CylinderGeometry(R, R, L / 9 * 0.96, 16, 1, true, open ? 0.6 : 0, open ? Math.PI * 1.3 : Math.PI * 2).rotateZ(Math.PI / 2).translate(x, 0, 0), HULL, 0.55 + (i % 2) * 0.1);
      K.add(new THREE.TorusGeometry(R * 0.98, c * 0.05, 4, 18).rotateY(Math.PI / 2).translate(x - L / 18, 0, 0), DARK, 0.5);
    }
    K.add(new THREE.CylinderGeometry(R * 0.7, R * 1.2, c * 1.5, 16, 1, true).rotateZ(Math.PI / 2).translate(-L / 2 - c * 0.7, 0, 0), DARK, 0.5);
    K.add(new THREE.CylinderGeometry(R * 0.3, R, c * 0.9, 16).rotateZ(-Math.PI / 2).translate(L / 2 + c * 0.45, 0, 0), HULL, 0.5);
    // Scaffolding round the middle, a crane, work lights.
    for (let i = 0; i < 3; i++) K.frame(L * 0.18, R * 2.8, R * 2.8, -L * 0.2 + i * L * 0.2, 0, 0, c * 0.03);
    K.boom(0, R * 1.4, R * 1.4, [0.6, 0.4, 0], c * 2, c * 0.08, HULL, 0.9);
    for (let i = 0; i < 6; i++) K.light(-L * 0.3 + i * L * 0.12, R * 1.45, (i % 2 ? 1 : -1) * R * 1.4, WINDOW, c * 0.06);
    return orbitFrame(b.kind === 'station' ? 2.2 : b.size * 1.9, ctx.day(4.0));
  },
  /** A yard: the drydock, on its own in orbit. */
  yard: (K, b, ctx) => {
    drydock(K, ctx);
    if (ctx.level >= 2) wing(K);
    return orbitFrame(b.size * 1.5, ctx.day(1.3)); // (below the parking orbits, clear of rings and of megaprojects)
  },
  /** A refinery over a gas giant. */
  refinery: (K, b, ctx) => {
    // A gas-harvesting system, all on one side so it reads as one
    // installation: aerostat collectors riding the cloud tops (one group
    // per level), an orbital storage and transfer platform above them
    // (more tankage per level), and a transfer craft between. Nothing
    // hangs down into the atmosphere.
    const c = 0.079, level = ctx.level;
    const r0 = b.size * 1.03;
    ctx.r = c * 5;
    for (let i = 0; i < level; i++) {
      const x = (i - (level - 1) / 2) * 5 * c;
      const y = Math.sqrt(r0 * r0 - x * x) - r0 + c * 0.6;
      K.add(new THREE.SphereGeometry(c, 40, 24).scale(2.4, 0.95, 0.95).translate(x, y + c * 0.9, 0), HULL, 1.05); // envelope
      K.add(new THREE.CylinderGeometry(c * 0.99, c * 0.99, c * 0.7, 40, 1, true).rotateZ(Math.PI / 2).scale(1, 0.96, 0.96).translate(x, y + c * 0.9, 0), PAINT); // envelope band
      K.box(c * 1.4, c * 0.35, c * 0.45, x, y, 0, HULL, 0.85); // gondola
      K.add(new THREE.CylinderGeometry(c * 0.45, c * 0.2, c * 0.8, 14, 1, true).rotateZ(Math.PI / 2).translate(x + c * 1.0, y - c * 0.05, 0), DARK, 0.7); // intake scoop
      rtank(K, c * 0.16, c * 0.5, x - c * 0.25, y - c * 0.28, 0, false);
      for (const sx of [-1, 1]) K.strut(x + sx * c * 0.5, y + c * 0.15, 0, x + sx * c * 0.8, y + c * 0.55, 0, c * 0.05);
      K.light(x, y - c * 0.2, c * 0.25, STROBE, c * 0.1);
      // Grilles in the intake, and the collector's cable up to the platform.
      for (let j = 0; j < 3; j++) K.add(new THREE.TorusGeometry(c * (0.42 - j * 0.07), c * 0.02, 3, 14).rotateY(Math.PI / 2).translate(x + c * (1.35 - j * 0.12), y - c * 0.05, 0), DARK, 0.6);
      K.strut(x, y + c * 1.85, 0, x * 0.2, c * 5.5 - c * 0.45, 0, c * 0.03, DARK, 0.8);
    }
    // Orbital platform: a spine with tank clusters, radiators and a dock.
    const py = c * 5.5, len = c * (3 + level * 1.8);
    K.truss(0, py, -len / 2, len / 2, c * 0.45, 3 + level, c * 0.05);
    K.add(new THREE.CylinderGeometry(c * 0.4, c * 0.4, c * 0.9, 14).rotateX(Math.PI / 2).translate(0, py, len / 2 + c * 0.4), HULL);
    K.add(new THREE.CylinderGeometry(c * 0.28, c * 0.28, c * 0.1, 14).rotateX(Math.PI / 2).translate(0, py, len / 2 + c * 0.9), DARK);
    for (let i = 0; i < level + 1; i++) {
      const z = -len / 2 + c * 1.1 + i * c * 1.5;
      for (const sx of [-1, 1]) rtank(K, c * 0.36, c * 0.7, sx * c * 0.6, py, z, i % 2 === 0 && sx > 0);
    }
    K.radiator(0, py + c * 0.3, -len * 0.1, c * 2, len * 0.6, Math.PI / 2, 2 + level, c * 0.04);
    // A transfer craft between the collectors and the platform.
    rtank(K, c * 0.18, c * 0.5, c * 1.4, py * 0.55, 0, null);
    K.light(0, py + c * 0.5, len / 2 + c * 0.9, NAV_G, c * 0.12);
    // The crew can on the platform, and a tanker at the dock taking on fuel.
    K.add(new THREE.CylinderGeometry(c * 0.3, c * 0.3, c * 1.2, 14).rotateZ(Math.PI / 2).translate(0, py + c * 0.65, -len * 0.3), HULL);
    for (let i = 0; i < 6; i++) K.box(c * 0.08, c * 0.05, c * 0.02, (i - 2.5) * c * 0.18, py + c * 0.65, -len * 0.3 + c * 0.3, WINDOW);
    rtank(K, c * 0.28, c * 1.2, 0, py, len / 2 + c * 1.9, null);
    K.add(new THREE.CylinderGeometry(c * 0.3, c * 0.3, c * 0.35, 12, 1, true).rotateX(Math.PI / 2).translate(0, py, len / 2 + c * 1.9), PAINT);
    K.add(new THREE.CylinderGeometry(c * 0.12, c * 0.22, c * 0.3, 12, 1, true).rotateX(Math.PI / 2).translate(0, py, len / 2 + c * 2.9), DARK, 0.6);
    return orbitFrame(r0, ctx.day(4.4));
  },
};

const YC = 0.078; // a yard's scale: the hull in its cradle is as long as a finished ship
/** A yard's cradle, with the hull in it as build stages (ctx.wip). Long side along x. */
function cradle(K, ctx) {
  // One orbital drydock: a big open cradle (one hull at a time), a
  // control and power hub at one end, a gantry, solar and radiators.
  // Local frame: +x along the orbit, +y away from the world, +z across.
  const c = YC;
  const L = 7 * c, Wd = 1.2 * c, Hh = 1.0 * c, t = c * 0.1;
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) K.box(L, t, t, 0, sy * Hh, sz * Wd, DARK);
  for (let i = 0; i <= 7; i++) {
    const x = -L / 2 + (L * i) / 7;
    for (const sy of [-1, 1]) K.box(t, t, Wd * 2, x, sy * Hh, 0, DARK);
    for (const sz of [-1, 1]) K.box(t, Hh * 2, t, x, 0, sz * Wd, DARK);
    if (i < 7) for (const sz of [-1, 1]) K.strut(x, -Hh, sz * Wd, x + L / 7, Hh, sz * Wd, t * 0.7);
  }
  for (const e of [-1, 1]) K.box(L * 0.03, t * 1.4, Wd * 2.02, e * L * 0.47, e * Hh, 0, PAINT); // yard markings on the end beams
  // Gantry riding the top rails, its arm reaching in.
  K.box(c * 0.35, c * 0.25, Wd * 2.3, c * 0.8, Hh + c * 0.18, 0, HULL);
  K.box(c * 0.2, c * 0.2, c * 0.3, c * 0.8, Hh, c * 0.3, DARK);
  K.box(c * 0.08, Hh * 0.8, c * 0.08, c * 0.8, Hh * 0.55, c * 0.3, DARK);
  K.light(L / 2, Hh, Wd, NAV_G, c * 0.12); K.light(L / 2, -Hh, -Wd, NAV_R, c * 0.12);
  // Robot arms on the side rails, reaching in to the work: shoulder, upper
  // arm, elbow, forearm, a tool head.
  for (const [ax, sz] of [[-0.18, 1], [0.12, -1], [0.3, 1]]) {
    const x0 = L * ax, z0 = sz * Wd;
    K.box(c * 0.16, c * 0.12, c * 0.16, x0, Hh * 0.2, z0, DARK, 0.8);
    const [ex, ey, ez] = K.boom(x0, Hh * 0.2, z0, [0.3, 0.5, -sz * 0.8], c * 0.55, c * 0.07, HULL, 0.9);
    K.sphere(c * 0.06, ex, ey, ez, DARK, 0.7, 8);
    const [tx, ty, tz] = K.boom(ex, ey, ez, [0.2, -0.7, -sz * 0.6], c * 0.45, c * 0.05, HULL, 0.85);
    K.box(c * 0.08, c * 0.08, c * 0.08, tx, ty, tz, DARK, 0.6);
    K.light(tx, ty - c * 0.05, tz, WINDOW, c * 0.035);
  }
  // Floodlights on the cradle's corners.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.light(sx * L * 0.48, Hh + t, sz * Wd, WINDOW, c * 0.05);
  // The hull in the cradle: shown only while a ship is being built.
  // In three stages, shown as the build progresses: frame, plating, drive.
  const W = kit(3), W1 = kit(4), W2 = kit(5);
  W.add(new THREE.CylinderGeometry(c * 0.18, c * 0.18, L * 0.7, 10).rotateZ(Math.PI / 2), DARK);
  for (const [x, z] of [[-0.2, 1], [0.05, -1], [0.25, 1]]) W.light(L * x, Hh * 0.6, Wd * 0.5 * z, STROBE, c * 0.1); // work lights
  for (let i = 0; i < 7; i++) W.add(new THREE.TorusGeometry(c * 0.62, c * 0.05, 4, 18, i < 4 ? Math.PI * 2 : Math.PI * 1.1).rotateY(Math.PI / 2).translate(-L * 0.3 + i * L * 0.09, 0, 0), DARK, 0.9);
  for (let i = 0; i < 4; i++) W1.add(new THREE.CylinderGeometry(c * 0.66, c * 0.66, L * 0.08, 16, 1, true, 0, Math.PI * 1.3).rotateZ(Math.PI / 2).translate(-L * 0.28 + i * L * 0.09, 0, 0), i === 1 ? PAINT : HULL);
  for (let i = 4; i < 7; i++) W2.add(new THREE.CylinderGeometry(c * 0.66, c * 0.66, L * 0.08, 16, 1, true, 0, Math.PI * 2).rotateZ(Math.PI / 2).translate(-L * 0.28 + i * L * 0.09, 0, 0), i === 5 ? PAINT : HULL);
  W2.add(new THREE.CylinderGeometry(c * 0.3, c * 0.55, c * 0.7, 16, 1, true).rotateZ(Math.PI / 2).translate(-L * 0.4, 0, 0), DARK, 0.7);
  ctx.wip.push(W, W1, W2);
}
/** The cradle with its control and power hub: a yard on its own. */
function drydock(K, ctx) {
  cradle(K, ctx);
  const c = YC, L = 7 * c;
  // Control and power hub, on a truss from the cradle's back end.
  const hx = -L / 2 - 1.9 * c;
  K.strut(-L / 2, 0, 0, hx + c * 0.6, 0, 0, c * 0.22, DARK);
  K.add(new THREE.CylinderGeometry(c * 0.6, c * 0.6, c * 1.6, 16).rotateX(Math.PI / 2).translate(hx, 0, 0), HULL);
  K.add(new THREE.CylinderGeometry(c * 0.62, c * 0.62, c * 0.4, 16).rotateX(Math.PI / 2).translate(hx, 0, 0), PAINT);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; K.box(c * 0.12, c * 0.06, c * 0.06, hx + Math.cos(a) * c * 0.61, Math.sin(a) * c * 0.61, c * 0.5, WINDOW); }
  K.solar(hx, c * 0.6, 0, c * 2.2, c * 1.0, Math.PI / 2, c * 0.04);
  K.radiator(hx, -c * 0.6, 0, c * 1.6, c * 0.9, -Math.PI / 2, 3, c * 0.04);
  K.dish(c * 0.45, hx - c * 0.5, 0, c * 0.9, [-0.4, 0.3, 1]);
  K.light(hx, c * 0.7, 0, STROBE, c * 0.14);
  // The crew's quarters across the hub, a supply depot of tanks on its
  // truss, and a tug parked alongside.
  K.add(new THREE.CylinderGeometry(c * 0.32, c * 0.32, c * 1.6, 14).translate(hx, 0, 0), HULL, 0.95);
  for (let i = 0; i < 5; i++) K.box(c * 0.05, c * 0.14, c * 0.05, hx + c * 0.32, (i - 2) * c * 0.28, 0, WINDOW);
  K.truss(hx - c * 0.2, -c * 0.9, -c * 0.4, c * 2.6, c * 0.35, 4, c * 0.04);
  for (let i = 0; i < 4; i++) K.strapped(c * 0.22, c * 0.55, hx - c * 0.2 + ((i % 2) ? 0.3 : -0.3) * c, -c * 0.9, c * (0.4 + Math.floor(i / 2) * 1.1), i === 0);
  K.tank(c * 0.16, c * 0.6, hx + c * 1.4, c * 0.9, c * 1.2, HULL);
  K.box(c * 0.3, c * 0.2, c * 0.25, hx + c * 1.4, c * 0.9, c * 1.75, DARK, 0.7);
}
/** The second level of a yard: a fabrication hall under the cradle, with stock racks and more power. */
function wing(K) {
  const c = YC, y = -2.3 * c;
  K.box(4.6 * c, 0.9 * c, 1.7 * c, -0.4 * c, y, 0, HULL, 0.95);
  K.box(4.62 * c, 0.16 * c, 1.72 * c, -0.4 * c, y + 0.2 * c, 0, PAINT);
  for (const sz of [-1, 1]) {
    for (let i = 0; i < 9; i++) K.box(0.16 * c, 0.09 * c, 0.02 * c, (-2.3 + i * 0.48) * c, y - 0.12 * c, sz * 0.86 * c, WINDOW);
    for (const x of [-2.2, 1.4]) K.strut(x * c, y + 0.45 * c, sz * 0.7 * c, x * c, -c, sz * 1.2 * c, 0.1 * c);
  }
  for (let i = 0; i < 4; i++) K.box(0.5 * c, 0.2 * c, 0.8 * c, (-2 + i * 1.05) * c, y - 0.55 * c, 0, DARK, 0.7);
  K.frame(1.5 * c, 0.9 * c, 1.4 * c, 2.75 * c, y, 0, 0.05 * c);
  for (let i = 0; i < 4; i++) K.box(0.55 * c, 0.3 * c, 0.5 * c, (2.4 + (i % 2) * 0.65) * c, y + (i < 2 ? -0.2 : 0.2) * c, (i % 3 ? 0.3 : -0.3) * c, i === 1 ? PAINT : HULL, 0.8);
  for (const sz of [-1, 1]) K.add(new THREE.BoxGeometry(2.6 * c, 0.03 * c, 1.5 * c).translate(-0.6 * c, y, sz * 1.8 * c), sz > 0 ? SOLAR : RAD);
}

// ---- On stations ------------------------------------------------------------
// Each building is a module on a truss off one end of the station: +z leads
// away from it, 0 is where the truss meets it (or the module before). They
// are the same real size on every station, SLOT_LEN apart.
const SLOT_LEN = 0.6;
/** Where place i is on a station: how far along its axis, and which way it leads. */
function stationSlot(b, i) {
  if (b.size > 1) return i % 2 ? [-(1.06 + Math.floor(i / 2) * SLOT_LEN), -1] : [0.6 + Math.floor(i / 2) * SLOT_LEN, 1]; // the Holds' home (its reactor is aft)
  if (b.id % STATION_CORES === 1 && i === 0) return [-0.47, -1]; // the hub kind: off its keel mast, then up among the antennas
  if (b.id % STATION_CORES === 1) return [0.14 + (i - 1) * SLOT_LEN, 1];
  return i % 2 ? [-(0.42 + Math.floor(i / 2) * SLOT_LEN), -1] : [0.42 + Math.floor(i / 2) * SLOT_LEN, 1];
}
const spine = (K, len = SLOT_LEN) => {
  K.truss(0, 0, -0.02, len, 0.045, 9, 0.004);
  K.cyl(0.036, 0.036, 0.02, 0.01, DARK, 14);
  K.pipe(0.03, 0.03, 0, 0.03, 0.03, len, 0.005, HULL);
};
const MODULES = {
  yard: (K, level, ctx) => {
    // The cradle lies along the truss, held off it on two frames.
    const H = kit(9), up = 0.17;
    cradle(H, ctx);
    if (level >= 2) wing(H);
    const turn = new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(0, level >= 2 ? 0.3 : up, 0.3);
    ctx.join = [H, turn];
    spine(K);
    for (const z of [0.12, 0.3, 0.48]) for (const sx of [-1, 1]) K.strut(sx * 0.02, 0.02, z, sx * 0.07, up - 0.07, z, 0.008);
    K.cyl(0.05, 0.05, 0.16, 0.3, HULL, 14, 0, -0.07);
    K.cyl(0.051, 0.051, 0.03, 0.3, PAINT, 14, 0, -0.07);
    for (let i = 0; i < 5; i++) K.box(0.004, 0.008, 0.014, 0.05, -0.07, 0.24 + i * 0.03, WINDOW);
  },
  battery: (K, level) => {
    spine(K);
    // An armoured casemate per level, a twin gun on each of two sides.
    for (let i = 0; i < level; i++) {
      const z = 0.13 + i * 0.17, a = i * 1.05, ux = Math.cos(a), uy = Math.sin(a);
      K.cyl(0.06, 0.06, 0.1, z, HULL, 6, 0, 0, 0.9);
      K.cyl(0.062, 0.062, 0.018, z + 0.03, PAINT, 6);
      for (const s of [-1, 1]) {
        K.boom(s * ux * 0.04, s * uy * 0.04, z, [s * ux, s * uy, 0], 0.075, 0.04, DARK, 0.8);
        K.sphere(0.034, s * ux * 0.125, s * uy * 0.125, z, HULL, 0.9, 12);
        for (const o of [-0.012, 0.012]) K.boom(s * ux * 0.13 - uy * o, s * uy * 0.13 + ux * o, z, [s * ux, s * uy, 0.35], 0.16, 0.009, DARK, 0.55);
        K.light(s * ux * 0.1, s * uy * 0.1, z - 0.035, NAV_R, 0.007);
      }
    }
    K.boom(0, 0.03, 0.57, [0.3, 1, 0.2], 0.1, 0.007);
    K.dish(0.04, 0.03, 0.12, 0.59, [0.2, 0.6, 1]);
    K.box(0.09, 0.006, 0.07, -0.07, -0.03, 0.55, RAD);
  },
  habitat: (K, level, ctx) => {
    spine(K);
    // A crew ring per level, turning on its own bearing.
    for (let i = 0; i < level; i++) {
      const z = 0.2 + i * 0.2, D = kit(91 + i);
      K.cyl(0.045, 0.045, 0.08, z, DARK, 16);
      D.hoop(0.23, 0.045, 0.07, 36, 0, 5, 0.045, 0.004);
      ctx.spins.push({ K: D, z, rate: i % 2 ? -0.25 : 0.25 });
    }
    K.sphere(0.055, 0, 0, 0.52, HULL, 1.05, 16);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; K.box(0.01, 0.01, 0.012, Math.cos(a) * 0.053, Math.sin(a) * 0.053, 0.52, WINDOW); }
  },
  lab: (K, level) => {
    spine(K);
    K.cyl(0.055, 0.055, 0.2, 0.2, HULL, 16, 0.09, 0);
    K.cyl(0.056, 0.056, 0.04, 0.16, PAINT, 16, 0.09, 0);
    K.cyl(0.035, 0.055, 0.03, 0.315, HULL, 16, 0.09, 0);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) K.box(0.012, 0.004, 0.012, 0.09, s * 0.055, 0.13 + i * 0.024, WINDOW);
    K.boom(-0.02, 0, 0.3, [-1, 0.5, 0.2], 0.2, 0.008);
    K.dish(0.07, -0.18, 0.09, 0.34, [-0.5, 0.6, 0.6]);
    K.boom(0, -0.02, 0.42, [0.1, -1, 0.1], 0.17, 0.006); K.sphere(0.022, 0.02, -0.2, 0.44, HULL, 1.1, 10);
    if (level >= 2) {
      // A second drum, and a telescope under its own sunshade.
      K.cyl(0.045, 0.045, 0.16, 0.2, HULL, 16, -0.02, -0.09);
      K.cyl(0.046, 0.046, 0.03, 0.2, PAINT, 16, -0.02, -0.09);
      K.cyl(0.035, 0.03, 0.2, 0.5, HULL, 16, 0.02, 0.09);
      K.cyl(0.042, 0.042, 0.04, 0.6, DARK, 16, 0.02, 0.09);
      K.solar(-0.02, 0, 0.5, 0.2, 0.1, Math.PI, 0.004);
    }
    K.light(0.09, 0.06, 0.32, STROBE, 0.008);
  },
  exchange: (K, level) => {
    spine(K);
    // The trading hall, and racks of containers down both sides.
    K.cyl(0.085, 0.085, 0.09, 0.12, HULL, 20);
    K.cyl(0.087, 0.087, 0.02, 0.14, PAINT, 20);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; K.box(0.01, 0.01, 0.016, Math.cos(a) * 0.085, Math.sin(a) * 0.085, 0.1, WINDOW); }
    for (let s = 0; s < level * 2; s++) {
      const a = (s / (level * 2)) * Math.PI * 2, x = Math.cos(a) * 0.1, y = Math.sin(a) * 0.1;
      K.frame(0.085, 0.085, 0.32, x, y, 0.38, 0.005);
      for (let j = 0; j < 4; j++) if ((s * 3 + j) % 5 !== 2) K.box(0.07, 0.07, 0.07, x, y, 0.26 + j * 0.08, (s + j) % 3 ? HULL : PAINT, 0.7 + K.r() * 0.4);
    }
    for (const s of [-1, 1]) K.light(0, s * 0.09, 0.57, s > 0 ? NAV_G : NAV_R, 0.008);
  },
  array: (K, level = 1) => {
    spine(K);
    if (level >= 2) { const [x, y, z] = K.boom(0, 0, 0.38, [0.6, 0.8, 0.1], 0.22, 0.012); K.dish(0.17, x, y, z, [0.3, 0.6, 1]); K.sphere(0.03, 0, -0.06, 0.38, HULL, 1, 12); }
    for (const [z, a] of [[0.14, 0.3], [0.3, 1.87], [0.46, 0.3]]) for (const s of [-1, 1]) {
      const ux = Math.cos(a) * s, uy = Math.sin(a) * s;
      const [x, y] = K.boom(0, 0, z, [ux, uy, 0], 0.17, 0.008);
      K.dish(0.065, x, y, z, [ux * 0.3, uy * 0.3, 1]);
    }
    K.sphere(0.05, 0, 0, 0.6, HULL, 1.1, 16);
    K.cyl(0.04, 0.04, 0.07, 0.06, PAINT, 14);
    K.light(0, 0.055, 0.6, STROBE, 0.008);
  },
  agency: (K, level) => {
    spine(K);
    // Closed drums with few windows, a radome each, and a dock for couriers.
    for (let i = 0; i < level; i++) {
      const z = 0.14 + i * 0.15, s = i % 2 ? -1 : 1;
      K.cyl(0.068, 0.068, 0.11, z, HULL, 8, s * 0.03, 0, 0.8);
      K.cyl(0.07, 0.07, 0.016, z + 0.03, PAINT, 8, s * 0.03, 0);
      for (let j = 0; j < 3; j++) K.box(0.004, 0.008, 0.02, s * 0.093, (j - 1) * 0.022, z - 0.02, WINDOW);
      const [x, y] = K.boom(0, 0, z, [-s * 0.6, 0.8, 0], 0.13, 0.008);
      K.sphere(0.03, x, y, z, HULL, 1.1, 14);
    }
    K.boom(0, -0.02, 0.52, [0.1, -1, 0.1], 0.12, 0.014, DARK, 0.7); K.cyl(0.03, 0.03, 0.05, 0.53, DARK, 12, 0.01, -0.15);
    K.boom(0, 0.02, 0.56, [-0.2, 1, 0.3], 0.16, 0.005); K.light(0, 0.05, 0.58, NAV_G, 0.007);
  },
  depot: (K) => {
    spine(K);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
      const a = (j / 4) * Math.PI * 2 + i * 0.4, x = Math.cos(a) * 0.09, y = Math.sin(a) * 0.09, z = 0.13 + i * 0.13;
      K.sphere(0.052, x, y, z, HULL, 0.9 + K.r() * 0.15, 16);
      K.cyl(0.0535, 0.0535, 0.01, z, (i + j) % 4 ? DARK : PAINT, 16, x, y);
      K.strut(0, 0, z, x * 0.6, y * 0.6, z, 0.012);
    }
    for (const s of [-1, 1]) { K.boom(0, 0, 0.52, [s, 0.2, 0.1], 0.16, 0.012, HULL, 0.9); K.box(0.03, 0.03, 0.03, s * 0.16, 0.03, 0.535, DARK, 0.7); K.light(s * 0.16, 0.05, 0.535, s > 0 ? NAV_G : NAV_R, 0.007); }
  },
};
MODULES.post = MODULES.array; // an old listening post on a station: the same dishes, weathered

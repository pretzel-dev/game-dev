// The view: a Three.js scene of the system (sun, worlds, ships, weapons fire)
// with a 2D "plot table" drawn over it: orbits, range rings, velocity vectors,
// plotted routes, contact markers and the few words the game shows.
// Reads game state every frame; owns the camera.
import * as THREE from 'three';
import { boardTime, cometOf, starOf, arrayReach, reportOn, artOf, unitOf, plotted, looksLike, NEUTRAL, RULES, DT, parkedAt, posAt, velAt, orbitOffset, parkRadius, crippled, yieldTime, batteryMax, worldSight, rankOf, strikePos, megaName, MEGA, sightOf, worldVeil } from './sim.js';
import { megaMesh, megaProgress } from './gfx/megastructures.js';
import { createPost } from './gfx/post.js';
import { createSky } from './gfx/sky.js';
import { createSun, createGlare } from './gfx/sun.js';
import { createSystemLook } from './gfx/system.js';
import { createComet } from './gfx/comet.js';
import { cometAt } from './comet.js';
import * as shipLib from './gfx/ships.js';
import { stationMesh, STATION_CORES } from './gfx/stations.js';
import { unionStation, landmark } from './gfx/capitals.js';
import { asteroidMesh, createBelt } from './gfx/rocks.js';
import { createDamage } from './gfx/damage.js';
import { createFx } from './gfx/fx.js';
import { createWorks } from './gfx/structures.js';
import { createShadows } from './gfx/shadow.js';
import { createLiving } from './gfx/living.js';
import { createBaker, lookOf, surfaceMaterial, cloudMaterial, atmosphereMesh, ringMesh, starLights, fineRelief } from './gfx/planets.js';

export const INK = '#eceff0'; // the plot's white
export const AMBER = '#ff7a2e';
export const DIM = '#868d8f';
export const HOSTILE = '#ff4a3d';
const ROCK_SIZE = 0.42;
export const NEUTRAL_COLOR = '#8b8776';
export const FACTION_COLORS = { concord: '#7fb6ff', boreal: '#ff8757', holds: '#d8d36a', mirror: '#ffd76a', deep: '#5fd0c0', vigil: '#b9a4ff' };
const ALT_COLORS = ['#9be0c8', '#d59bff', '#ffd1a1'];
/** A colour per player: their power's, or an alternate if two play the same power. */
export function playerColors(game) {
  const used = new Set();
  return game.factions.map((f, i) => {
    let c = FACTION_COLORS[f] || FACTION_COLORS.concord;
    if (used.has(c)) c = ALT_COLORS[i % ALT_COLORS.length];
    used.add(c);
    return c;
  });
}

/** A ship's mark on the plot: a shape per class, pointing where the ship points. */
export function shipMark(ctx, cls, x, y, ang, size, color, hollow, alpha = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.3; ctx.lineJoin = 'miter';
  const s = size;
  ctx.beginPath();
  if (cls === 'corvette') { ctx.moveTo(s, 0); ctx.lineTo(-s * 0.7, s * 0.45); ctx.lineTo(-s * 0.7, -s * 0.45); }
  else if (cls === 'frigate') { ctx.moveTo(s * 1.1, 0); ctx.lineTo(-s * 0.8, s * 0.7); ctx.lineTo(-s * 0.35, 0); ctx.lineTo(-s * 0.8, -s * 0.7); }
  else if (cls === 'escort') { ctx.moveTo(s, 0); ctx.lineTo(0, s * 0.8); ctx.lineTo(-s, 0); ctx.lineTo(0, -s * 0.8); }
  else if (cls === 'battleship') { ctx.moveTo(s * 1.5, 0); ctx.lineTo(s * 0.5, s * 0.8); ctx.lineTo(-s * 1.2, s * 0.8); ctx.lineTo(-s * 1.2, -s * 0.8); ctx.lineTo(s * 0.5, -s * 0.8); }
  else if (cls === 'tender') { ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2); }
  else if (cls === 'freighter') { ctx.rect(-s * 0.7, -s * 0.45, s * 1.4, s * 0.9); }
  else { ctx.moveTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0); ctx.lineTo(0, -s); } // an unidentified contact
  ctx.closePath();
  if (hollow) ctx.stroke(); else { ctx.fill(); }
  if (cls === 'tender') { ctx.strokeStyle = '#05060a'; ctx.beginPath(); ctx.moveTo(-s * 0.5, 0); ctx.lineTo(s * 0.5, 0); ctx.moveTo(0, -s * 0.5); ctx.lineTo(0, s * 0.5); ctx.stroke(); }
  ctx.restore();
}

const SUN_RADIUS = 6;
const SHIP_SCALE = 0.24; // ships against worlds: small, so worlds feel vast (it was 0.45, a tenth of a planet's width)
const FXK = SHIP_SCALE / 0.45; // explosions, flashes and wakes were sized for ships at 0.45
const MAX_SHIPS = 160;
const UP = new THREE.Vector3(0, 1, 0);
const CLASS_SIZE = { corvette: 0.8, frigate: 1, escort: 1, battleship: 1.35, tender: 1.1, freighter: 1 }; // on top of the size built into each hull
const CLASS_SCALE = { corvette: 0.6, frigate: 1, escort: 0.95, battleship: 1.7, tender: 1.2, freighter: 1.3 };

const screenRes = { value: new THREE.Vector2(1, 1) };
/** An orbit as a hairline that is brightest just behind the world and fades round the turn. */
function orbitLine(b) {
  const N = b.parent !== null ? 160 : 400;
  const pos = [], next = [], ang = [], side = [], idx = [];
  const at = (a) => { const q = orbitOffset(b, a); return [q.x, q.y, q.z]; };
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    for (const sd of [-1, 1]) { pos.push(...at(a)); next.push(...at(a + 0.01)); ang.push(a); side.push(sd); }
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('nextPos', new THREE.Float32BufferAttribute(next, 3));
  geo.setAttribute('ang', new THREE.Float32BufferAttribute(ang, 1));
  geo.setAttribute('side', new THREE.Float32BufferAttribute(side, 1));
  geo.setIndex(idx);
  const moon = b.parent !== null;
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { uTh: { value: 0 }, uRes: screenRes, uWidth: { value: moon ? 1.4 : 2.2 }, uColor: { value: new THREE.Color(moon ? '#586067' : '#76828b') }, uOpacity: { value: moon ? 0.55 : 0.75 } },
    vertexShader: `attribute vec3 nextPos; attribute float ang; attribute float side;
      uniform float uTh; uniform vec2 uRes; uniform float uWidth;
      varying float vF; varying float vSide;
      void main() {
        vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec4 n = projectionMatrix * modelViewMatrix * vec4(nextPos, 1.0);
        vec2 dir = normalize((n.xy / n.w - c.xy / c.w) * uRes + 1e-6);
        vF = fract((uTh - ang) / 6.2831853);
        float w = uWidth * pow(max(1.0 - vF, 0.0), 0.9);
        c.xy += vec2(-dir.y, dir.x) * side * w / uRes * c.w;
        vSide = side;
        gl_Position = c;
      }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vF; varying float vSide;
      void main() {
        float a = uOpacity * pow(max(1.0 - vF, 0.0), 1.3) * smoothstep(1.0, 0.35, abs(vSide));
        gl_FragColor = vec4(uColor, a);
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }));
  mesh.frustumCulled = false;
  return mesh;
}

/**
 * Device pixels per CSS pixel. Safari (WebKit) leaves devicePixelRatio alone under its page zoom (the aA menu) and
 * under pinch zoom, so a canvas sized by it alone is stretched and soft. On iPhone and iPad the zoom shows as the page
 * being narrower or wider than the screen; a pinch shows in visualViewport.scale.
 */
export function deviceScale() {
  let d = window.devicePixelRatio || 1;
  const ua = navigator.userAgent || '';
  const ios = /iP(hone|ad|od)/.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua));
  if (ios && screen.width && window.innerWidth) {
    const portrait = window.innerHeight >= window.innerWidth;
    const sw = portrait ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
    const z = sw / window.innerWidth;
    if ((z > 1.02 || z < 0.98) && z > 0.5 && z < 3) d *= z;
  }
  const vs = window.visualViewport ? window.visualViewport.scale : 1;
  if (vs > 1.01) d *= Math.min(vs, 3);
  return Math.min(d, 4);
}
export function createView(canvas, plot, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  let quality = opts.quality || 'high';
  // Never more dots than the graphics memory can take: each costs about 50 bytes with its smoothing. A phone gets 1.9 million, a computer 6.
  const MOST = matchMedia('(pointer: coarse)').matches ? 1.9e6 : 6e6;
  const maxPR = () => Math.min(deviceScale(), quality === 'high' ? 2.5 : 1.5, Math.max(1, Math.sqrt(MOST / Math.max(1, window.innerWidth * window.innerHeight))));
  let pixelRatio = maxPR();
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.02, 20000);
  const post = createPost(renderer);
  post.setSamples(4);
  post.setLevel(quality);
  const ctx = plot.getContext('2d');

  const sky = createSky(renderer, quality);
  scene.add(sky.stars);
  scene.environmentIntensity = 0.9;
  scene.backgroundIntensity = 1;

  // Dust motes that travel with the camera: moving the view shows parallax, a sense of depth.
  const DUST = quality === 'high' ? 900 : 400;
  const dustGeo = new THREE.BufferGeometry();
  {
    const a = new Float32Array(DUST * 3);
    for (let i = 0; i < a.length; i++) a[i] = Math.random();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(a, 3));
  }
  const dustMat = new THREE.ShaderMaterial({
    uniforms: { uBox: { value: 50 }, uPR: { value: 1 } },
    vertexShader: `uniform float uBox, uPR; varying float vA;
      void main() {
        vec3 rel = (fract(position - cameraPosition / uBox) - 0.5) * uBox;
        vec4 mv = viewMatrix * vec4(cameraPosition + rel, 1.0);
        float d = -mv.z;
        vA = smoothstep(uBox * 0.5, uBox * 0.3, length(rel)) * smoothstep(uBox * 0.02, uBox * 0.08, d);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uBox * 0.06 / max(d, 0.001), 1.0, 3.0) * uPR;
      }`,
    fragmentShader: `varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float a = (1.0 - r * r) * vA * 0.2;
        if (a <= 0.002) discard;
        gl_FragColor = vec4(vec3(0.7, 0.78, 0.86) * a, 1.0);
      }`,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  const sun = createSun(SUN_RADIUS, quality);
  scene.add(sun.group);
  const glare = createGlare(); // (true scale only)
  scene.add(glare.mesh);
  scene.add(new THREE.PointLight('#fff8ef', 3.4, 0, 0));
  scene.add(new THREE.AmbientLight('#222a36', 0.35));

  const kind = createSystemLook({ scene, sun, starLights, lens: post.flare.color, quality: () => quality }); // the look of each kind of system

  const comet = createComet(scene), cometAtPx = { x: 0, y: 0, on: false };
  const world = new THREE.Group();
  scene.add(world);
  let views = [];
  let farClip = 6000;
  const orbit = { az: 0.4, pol: 0.95, dist: 300, minDist: 0.8, maxDist: 1400, target: new THREE.Vector3(), vaz: 0, vpol: 0, follow: null, ship: null, goalDist: null };
  let belts = [], intro = null, glide = null, wide1 = null; // (glide: what is left of an opening cut short; wide1: how far to draw back, once, when ships are first picked)
  const bake = createBaker(renderer, () => quality);
  const baked = [];
  const sphereGeos = new Map();
  const sphereGeo = (r, fine) => {
    const k = `${r}:${fine}`;
    if (!sphereGeos.has(k)) sphereGeos.set(k, new THREE.SphereGeometry(r, fine ? 128 : 96, fine ? 80 : 56));
    return sphereGeos.get(k);
  };
  const shipR = shipLib.createShipRenderer(scene, MAX_SHIPS);
  const fx = createFx(scene);
  const dmg = createDamage(scene, fx, shipR);
  const works = createWorks(renderer, shipR.uT); // what is built on the worlds
  const shadows = createShadows(renderer, scene);
  const living = createLiving(); // aurora, lightning, city lights, small craft
  const hullType = (faction, cls, id) => (shipLib.hullIndex ? shipLib.hullIndex(faction, cls) : id % shipR.hulls);

  function build(game) {
    sky.bake((game.seed || 1) + 1);
    scene.background = sky.background;
    scene.environment = sky.env;
    for (const rt of baked) rt.dispose();
    baked.length = 0;
    works.reset(); living.reset();
    // Give back what the last system was made of. Without this every new match left its worlds in the graphics card's memory, until a phone gave up.
    world.traverse((o) => { if (!o.geometry) return; o.geometry.dispose(); o.userData.ring?.tex.dispose(); for (const m of [].concat(o.material || [])) m.dispose(); });
    sphereGeos.clear();
    world.clear();
    heads.clear(); ghosts.clear(); trails.clear(); dmg.clear(); fights.clear(); watch = null;
    views = game.bodies.map((b) => {
      const g = new THREE.Group();
      let body, ring = null, atmo = null, look = null, alb = null;
      if (b.kind === 'station' && b.size > 1 && game.factions.includes('deep')) body = unionStation(b.size, shipR.uT); // (a giant's capital: only the Union's, in the new set)
      else if (b.kind === 'station') body = stationMesh(b.size * 0.8, b.home && artOf(game.factions[b.owner]) === 'holds' ? 3 : b.id % STATION_CORES, shipR.uT);
      else if (b.kind === 'asteroid') body = asteroidMesh(b);
      else if (b.kind === 'comet') body = new THREE.Group(); // (drawn by gfx/comet.js)
      else {
        look = lookOf(b);
        const maps = bake(b, look);
        baked.push(...maps.rts);
        alb = maps.rts[0]; alb.texture.userData = { R: b.size, bare: look.kind === 0 }; // (for the fine ground of the sites on it)
        const tilt = 0.2 + b.hue * 0.3;
        if (b.giant && b.hue > 0.4) {
          ring = ringMesh(b);
          ring.rotation.x = Math.PI / 2;
          const holder = new THREE.Group();
          holder.rotation.z = tilt;
          holder.add(ring);
          g.add(holder);
        }
        body = new THREE.Mesh(sphereGeo(b.size, look.kind === 0 || look.kind === 3 ? 1 : 0), surfaceMaterial(b, look, maps, ring && ring.userData.ring));
        body.rotation.order = 'ZYX';
        body.rotation.z = tilt;
        if (look.atmo) { atmo = atmosphereMesh(b, look, quality); g.add(atmo); }
        if (look.clouds) {
          const clouds = new THREE.Mesh(sphereGeo(b.size * 1.008, 1), cloudMaterial(maps));
          clouds.name = 'clouds';
          body.add(clouds);
        }
      }
      g.add(body);
      world.add(g);
      const line = orbitLine(b);
      const lineHolder = new THREE.Group();
      lineHolder.add(line);
      world.add(lineHolder);
      const mark = landmark(game, b, shipR.uT);
      if (mark) g.add(mark);
      return { b, g, body, line, lineHolder, ring, atmo, look, alb, mark, owner: null, occ: [], sx: 0, sy: 0, sr: 0, on: false, show: 1 };
    });
    for (const b of belts) { b.group.removeFromParent(); b.dispose(); } belts = [];
    const rocks = game.bodies.filter((x) => x.kind === 'asteroid');
    for (const w of game.belts || (rocks.length ? [game.belt] : [])) {
      const ref = rocks[0], b = createBelt(w.r - 2, w.r + w.w + 2, (r) => ref.period * Math.pow(r / ref.r, 1.5), quality, shipR.uT);
      belts.push(b); world.add(b.group);
    }
    kind.build(game, world, shipR.uT); comet.build(game); orbit.comet = false;
    for (const v of views) {
      const b = v.b;
      if (b.kind !== 'planet' && b.kind !== 'moon') continue;
      const fam = b.kind === 'planet' ? game.bodies.filter((x) => x.parent === b.id && x.kind === 'moon')
        : game.bodies.filter((x) => x.id === b.parent || (x.parent === b.parent && x.kind === 'moon' && x.id !== b.id));
      v.occ = fam.slice(0, 4).map((x) => x.id);
    }
    const outer = Math.max(...game.bodies.filter((b) => b.kind === 'planet').map((b) => b.r));
    sysR = outer; unit = unitOf(game); starR = starOf(game).r;
    auR = starR * 215; // (the real sun is 1/215 of the Earth's distance)
    orbit.maxDist = outer * 4;
    farClip = outer * 30;
  }

  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();
  const bodyPos = [];
  const ppuAt = (p) => window.innerHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.max(1e-3, camera.position.distanceTo(p)));

  let sizedW = 0, sizedH = 0, sizedScale = 0;
  // The plot is drawn in CSS pixels; lines and text are snapped to whole device pixels so they stay sharp on
  // ordinary (1x) screens, where anything between two pixels smears into a soft grey band.
  let dpr = 1;
  const snap = (v) => Math.round(v * dpr) / dpr;
  const lw = (w) => Math.max(1, Math.round(w * dpr)) / dpr;
  /** Where to put an axis-aligned line of width w near v so that it covers whole device pixels. */
  const crisp = (v, w) => { const n = Math.max(1, Math.round(w * dpr)); return (Math.round(v * dpr - n / 2) + n / 2) / dpr; };
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    sizedW = w; sizedH = h;
    renderer.setSize(Math.round(w * pixelRatio), Math.round(h * pixelRatio), false);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    post.setSize(w, h, pixelRatio);
    screenRes.value.set(w, h);
    dpr = deviceScale();
    sizedScale = dpr;
    plot.width = Math.round(w * dpr); plot.height = Math.round(h * dpr);
    plot.style.width = w + 'px'; plot.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    camera.aspect = w / h; lifted = 0; camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  const sunNdc = new THREE.Vector3();
  function updateFlare(dt) {
    sunNdc.set(0, 0, 0).project(camera);
    let vis = sunNdc.z < 1 && Math.abs(sunNdc.x) < 1.1 && Math.abs(sunNdc.y) < 1.1 ? 1 : 0;
    if (vis) {
      const o = camera.position;
      tmp3.set(0, 0, 0).sub(o);
      const len = tmp3.length();
      tmp3.divideScalar(len);
      for (const v of views) {
        tmp2.copy(v.g.position).sub(o);
        const along = tmp2.dot(tmp3);
        if (along < 0 || along > len) continue;
        if (Math.sqrt(Math.max(0, tmp2.lengthSq() - along * along)) < v.b.size) { vis = 0; break; }
      }
      vis *= THREE.MathUtils.clamp((1.1 - Math.max(Math.abs(sunNdc.x), Math.abs(sunNdc.y))) * 4, 0, 1);
    }
    const f = post.flare;
    f.vis += (vis * 0.9 - f.vis) * Math.min(1, dt * 8 + 0.05);
    f.pos.set(sunNdc.x * 0.5 + 0.5, sunNdc.y * 0.5 + 0.5);
    if (unit > 1) glare.update(camera.position.length(), auR, starR * ppuAt(tmp3.set(0, 0, 0)), f.vis / 0.9, W, H);
    else glare.mesh.visible = false;
  }
  /** How much sunlight reaches p (0 in a world's shadow). */
  function sunlit(p) {
    let vis = 1;
    let lx = -p.x, ly = -p.y, lz = -p.z;
    const ld = Math.hypot(lx, ly, lz) || 1;
    lx /= ld; ly /= ld; lz /= ld;
    for (const v of views) {
      if (v.b.kind !== 'planet' && v.b.kind !== 'moon') continue;
      const q = bodyPos[v.b.id];
      const ox = q.x - p.x, oy = q.y - p.y, oz = q.z - p.z;
      const t = ox * lx + oy * ly + oz * lz;
      if (t <= 0 || t > ld) continue;
      const m = Math.hypot(ox - lx * t, oy - ly * t, oz - lz * t);
      const r = v.b.size, pen = r * 0.08 + t * 0.012;
      if (m < r + pen) vis *= THREE.MathUtils.smoothstep(m, r - pen, r + pen);
    }
    return vis;
  }

  const hash = (a, b) => {
    let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35);
    x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d);
    return ((x ^ (x >>> 12)) >>> 0) / 4294967296;
  };
  // Attitude jets (as in the first game). A ship turns the way a real one does: paired jets at
  // nose and tail fire on opposite sides to start a turn and the opposite pair to stop it.
  const spin = new Map();
  const jA = new THREE.Vector3(), jN = new THREE.Vector3(), jP = new THREE.Vector3(), jD = new THREE.Vector3(), tmp5 = new THREE.Vector3();
  function attitudeJets(id, p, n, s, gt, t, px, J = null, sc = 0) {
    let st = spin.get(id);
    if (!st) { spin.set(id, { n: n.clone(), w: new THREE.Vector3(), a: new THREE.Vector3(), t: gt }); return; }
    const dt = gt - st.t;
    if (dt <= 1e-4) { if (dt < -1) st.t = gt; return; }
    if (dt > 2) { st.n.copy(n); st.w.set(0, 0, 0); st.a.set(0, 0, 0); st.t = gt; return; }
    jA.crossVectors(st.n, n).divideScalar(dt);
    const k = 1 - Math.exp(-dt * 6);
    jN.copy(jA).sub(st.w).divideScalar(dt);
    st.w.lerp(jA, k); st.a.lerp(jN, k); st.n.copy(n); st.t = gt;
    if (px < 8) return;
    const alpha = st.a.length();
    const rate = 5 + hash(id, 17) * 5;
    const u = t * rate + hash(id, 23) * 9;
    const slot = Math.floor(u);
    const r1 = hash(id * 7 + slot, 31), r2 = hash(slot, id * 3 + 1);
    const frac = u - slot;
    let pow;
    if (alpha >= 0.04) {
      pow = Math.min(1, (alpha - 0.04) * 3);
      if (r1 > 0.45 + 0.35 * pow || frac > 0.35 + r2 * 0.6) return;
    } else {
      if (r1 > 0.05 || frac > 0.3) return;
      pow = 0.15 + r2 * 0.2;
      jN.set(r2 - 0.5, hash(slot, id) - 0.5, hash(id, slot * 5) - 0.5);
    }
    const L = s * 0.32;
    jD.crossVectors(alpha >= 0.04 ? st.a : jN, n);
    if (jD.lengthSq() < 1e-10) return;
    jD.normalize();
    const p0 = (0.35 + 0.5 * pow) * (0.8 + r1 * 0.4);
    const which = r2 < 0.18 ? 1 : r2 > 0.86 ? 2 : 3;
    // A Blender-made hull says where its jets are (aft z, how far out, fore z, how far out, in hull
    // units); its puffs are sized to the fittings, not the hull. Otherwise guess from the size.
    const len = (J ? sc * (0.03 + 0.045 * pow) : s * (0.06 + 0.1 * pow)) * (0.75 + r2 * 0.5), wid = J ? sc * 0.024 : s * 0.05;
    const zf = J ? J[2] * sc : L, rf = J ? J[3] * sc : s * 0.06, za = J ? J[0] * sc : -L * 0.85, ra = J ? J[1] * sc : s * 0.06;
    if (which & 1) { jP.copy(p).addScaledVector(n, zf).addScaledVector(jD, -rf); shipR.jet(jP, tmp5.copy(jD).negate(), len, wid, p0, id); }
    if (which & 2) { jP.copy(p).addScaledVector(n, za).addScaledVector(jD, ra); shipR.jet(jP, jD, len * (0.85 + r1 * 0.3), wid, p0, id + 0.5); }
  }
  // What the view remembers between frames.
  const heads = new Map(); // ship id -> facing (unit vector), turned smoothly
  // A rock on its way to someone's world (surprises.js): the same stone as the asteroids, turning end over end.
  const stone = { id: -1, mesh: null };
  function fallen(s, p, t) {
    if (stone.id !== s.id || !stone.mesh) { if (stone.mesh) { scene.remove(stone.mesh); stone.mesh.geometry.dispose(); } stone.id = s.id; stone.mesh = asteroidMesh({ id: s.id, size: ROCK_SIZE }); scene.add(stone.mesh); }
    stone.mesh.position.copy(p); stone.mesh.rotation.set(t * 0.05, t * 0.13, 0.4);
  }
  const ghosts = new Map(); // enemy ship id -> last known { x, y, z, vx, vy, vz, t, owner, cls, known }
  const trails = new Map(); // torpedo id -> recent screen points
  const shipScreen = new Map(); // ship id -> { x, y, r } this frame, for picking
  const fights = new Map(); // ship id -> { t (game time of its last shot or hit), x, y, z (where the other end was) }
  const hold = { id: null, off: new THREE.Vector3() }; // the ship the view is locked to, and what is left to close
  const keep = { id: null, off: new THREE.Vector3() }; // (the same for a world)
  let watchK = 0, lifted = 0, liftK = 0, goalAz = null;
  let watch = null; // the fight camera: { id, foe, free, lost }
  let W = 1, H = 1, colors = [], heat = 0;
  const sp = { x: 0, y: 0, ok: false };
  /** Project a world point to CSS pixels. */
  function proj(x, y, z, out = sp) {
    tmp.set(x, y, z).project(camera);
    out.ok = tmp.z < 1 && tmp.z > -1;
    out.x = (tmp.x * 0.5 + 0.5) * W; out.y = (-tmp.y * 0.5 + 0.5) * H;
    return out;
  }
  const colorOf = (o) => (o === NEUTRAL ? NEUTRAL_COLOR : colors[o] || INK);

  /** A circle lying in the plane of the orbits, as the plot draws range rings. */
  function ringOn(cx, cy, cz, r, color, alpha, dash, width = 1) {
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const q = proj(cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r);
      if (!q.ok) { started = false; continue; }
      if (started) ctx.lineTo(q.x, q.y); else { ctx.moveTo(q.x, q.y); started = true; }
    }
    ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = width; ctx.setLineDash(dash || []);
    ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }
  function pathOn(pts, color, alpha, dash, width = 1) {
    ctx.beginPath();
    let started = false;
    for (const p of pts) {
      const q = proj(p.x, p.y, p.z);
      if (!q.ok) { started = false; continue; }
      if (started) ctx.lineTo(q.x, q.y); else { ctx.moveTo(q.x, q.y); started = true; }
    }
    ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = width; ctx.setLineDash(dash || []);
    ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }
  /** Square corner brackets round a point, q from the centre to a side, arms k long. */
  function brackets(x, y, q, k, color, width = 1.5) {
    ctx.globalAlpha = 1; ctx.lineWidth = lw(width); ctx.strokeStyle = color; ctx.lineCap = 'square';
    ctx.beginPath();
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const cx = crisp(x + dx * q, width), cy = crisp(y + dy * q, width), ex = crisp(x + dx * (q - k), width), ey = crisp(y + dy * (q - k), width);
      ctx.moveTo(cx, ey); ctx.lineTo(cx, cy); ctx.lineTo(ex, cy);
    }
    ctx.stroke(); ctx.lineCap = 'butt';
  }
  /** A small filled tag with dark text, as on the course and the callouts. */
  function tag(text, x, y, bg) {
    ctx.font = "500 10px 'IBM Plex Mono', monospace";
    try { ctx.letterSpacing = '0.5px'; } catch { /* older browsers */ }
    const w = Math.round(ctx.measureText(text).width + 10);
    x = snap(x); y = snap(y);
    ctx.globalAlpha = 1; ctx.fillStyle = bg; ctx.fillRect(x, y - 8, w, 16);
    ctx.fillStyle = '#000'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(text, x + 5, y + 4);
    try { ctx.letterSpacing = '0px'; } catch { /* older browsers */ }
    return w;
  }
  const glyph = (...a) => shipMark(ctx, ...a);
  function label(text, x, y, color, alpha = 1, size = 10, align = 'center') {
    ctx.font = `600 ${size}px 'Saira Semi Condensed', system-ui, sans-serif`;
    try { ctx.letterSpacing = '1.5px'; } catch { /* older browsers */ }
    ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.fillText(text.toUpperCase(), snap(x), snap(y + size * 0.36));
    ctx.globalAlpha = 1;
  }
  const hexA = (hex, a) => { const c = new THREE.Color(hex); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; };

  let tNow = 0, unit = 1, starR = 6, auR = 278, sysR = 500, far = false;
  const report = { battle: 0, burn: 0, zoom: 0 };

  const along = { id: null, x: 0, y: 0, z: 0 };
  const smooth = new Map(); // ship id -> its last step and the offset being blended out
  function render(game, ui, dt, t) {
    const realDt = Math.min(0.1, Math.max(0, t - tNow));
    tNow = t;
    W = window.innerWidth; H = window.innerHeight;
    if (W !== sizedW || H !== sizedH || Math.abs(deviceScale() - sizedScale) > 0.01) resize(); // phone browsers change the page height without always saying so
    colors = ui.colors || playerColors(game);
    const me = ui.me;
    const now = game.time + (game.acc || 0);
    const lead = game.acc || 0;
    fx.clock(now);
    starLights.pos.value[0].set(0, 0, 0);
    starLights.col.value[1].set(0, 0, 0);
    sun.group.scale.setScalar(game.stars[0].size);
    sun.update(t);
    kind.update(game, now, t);
    for (const b of belts) b.update(now);
    sky.update(t, pixelRatio);
    for (const v of views) bodyPos[v.b.id] = posAt(game, v.b, now);

    // ---- Camera ----
    const sees = (s) => ui.dev || s.owner === me || s.seen[me] > 0;
    // Ships move in steps of DT; draw them between steps on the curve they are on. Parked ships follow their orbit
    // exactly; flying ones follow their last acceleration. Whatever is left over at a step (a change of thrust, a
    // snapshot from the host, making orbit) is blended out over a few frames instead of jumping.
    shipPos = new Map(); const fade = Math.exp(-realDt * 9);
    const predict = (m, t) => {
      const l = t - m.t0, c = l * (DT / 2 + l / 2);
      return [m.x + m.vx * l + m.ax * c, m.y + m.vy * l + m.ay * c, m.z + m.vz * l + m.az * c];
    };
    for (const s of game.ships) {
      let m = smooth.get(s.id);
      const fresh = !m || m.sx !== s.x || m.sy !== s.y || m.sz !== s.z;
      let tx, ty, tz;
      if (s.at !== null) ({ x: tx, y: ty, z: tz } = parkedAt(game, s, now));
      else if (fresh && m && !m.parked && game.time > m.t0) {
        const k = 1 / (game.time - m.t0);
        m.ax = (s.vx - m.vx) * k; m.ay = (s.vy - m.vy) * k; m.az = (s.vz - m.vz) * k;
      }
      if (fresh) {
        // Where the old curve would have put it now, against where the new one does: keep the difference as an offset.
        const old = m ? (m.parked ? [m.rx, m.ry, m.rz] : predict(m, now)) : null;
        if (!m) { m = { ox: 0, oy: 0, oz: 0, ax: 0, ay: 0, az: 0 }; smooth.set(s.id, m); }
        if (s.at !== null && !m.parked) m.ax = m.ay = m.az = 0;
        m.sx = s.x; m.sy = s.y; m.sz = s.z; m.vx = s.vx; m.vy = s.vy; m.vz = s.vz; m.x = s.x; m.y = s.y; m.z = s.z; m.t0 = game.time;
        const wasParked = m.parked; m.parked = s.at !== null;
        if (s.at === null) [tx, ty, tz] = predict(m, now);
        if (old && !(wasParked && m.parked)) { m.ox = old[0] + m.ox - tx; m.oy = old[1] + m.oy - ty; m.oz = old[2] + m.oz - tz; }
        if (Math.hypot(m.ox, m.oy, m.oz) > 40) m.ox = m.oy = m.oz = 0; // (a jump, not a wobble)
      } else if (s.at === null) [tx, ty, tz] = predict(m, now);
      m.ox *= fade; m.oy *= fade; m.oz *= fade;
      m.rx = tx + m.ox; m.ry = ty + m.oy; m.rz = tz + m.oz;
      // True scale: a far contact is drawn along the course it was last seen on, not where it is.
      if (s.fix && s.fix[me] && !ui.dev) { const q = plotted(s, me, now); if (q !== s) { m.rx = q.x; m.ry = q.y; m.rz = q.z; } }
      shipPos.set(s.id, m);
    }
    for (const id of smooth.keys()) if (!shipPos.has(id)) smooth.delete(id);
    const livePos = (s, out) => { const m = shipPos.get(s.id); return m ? out.set(m.rx, m.ry, m.rz) : out.set(s.x, s.y, s.z); };
    ui0 = ui;
    if (ui.showcase) showcase(game, realDt);
    if (watch) stepWatch(game, me, now, realDt, livePos);
    if (orbit.ship != null) {
      const s = game.ships.find((x) => x.id === orbit.ship);
      if (!s || !sees(s)) orbit.ship = null;
      else {
        // The middle of the hull, not the model's origin. Whatever is left to close is an offset that fades out: easing
        // toward a moving ship instead always trails it, by more than its own length at speed.
        livePos(s, tmp);
        const r = dmg.get(s.id), h = heads.get(s.id);
        if (r && h) tmp.addScaledVector(h, r.mid || 0);
        if (hold.id !== s.id) { hold.id = s.id; hold.off.copy(orbit.target).sub(tmp); }
        hold.off.multiplyScalar(Math.exp(-realDt * 6));
        orbit.target.copy(tmp).add(hold.off);
      }
    }
    if (orbit.ship == null) hold.id = null;
    // A free view near a planet goes along with it: at true scale it moves 40 units a second, and left the view behind within moments.
    if (unit > 1 && orbit.follow === null && orbit.ship == null && !orbit.comet && !watch) {
      let id = null, m = Math.max(500, orbit.dist * 1.2);
      if (orbit.dist < 4000) for (const v of views) if (v.b.parent === null && v.b.kind !== 'comet') { const q = bodyPos[v.b.id], d = Math.hypot(q.x - orbit.target.x, q.y - orbit.target.y, q.z - orbit.target.z); if (d < m) { m = d; id = v.b.id; } }
      if (id !== null) { const q = bodyPos[id]; if (along.id === id) orbit.target.add(tmp.set(q.x - along.x, q.y - along.y, q.z - along.z)); along.x = q.x; along.y = q.y; along.z = q.z; }
      along.id = id;
    } else along.id = null;
    if (orbit.follow === null) keep.id = null;
    if (orbit.follow !== null || orbit.ship != null || watch) orbit.comet = false;
    if (orbit.comet) { const c = cometAt(game, now); orbit.target.set(c.x, c.y, c.z); }
    if (orbit.follow !== null) {
      // With the world exactly, as with a ship: easing after it would trail it by more than its own width at true scale.
      const p = bodyPos[orbit.follow]; tmp.set(p.x, p.y, p.z);
      if (keep.id !== orbit.follow) { keep.id = orbit.follow; keep.off.copy(orbit.target).sub(tmp); }
      keep.off.multiplyScalar(Math.exp(-realDt * 8));
      orbit.target.copy(tmp).add(keep.off);
    }
    // Free view: settle back onto the plane of the orbits, but only from far out. Close in, a world or ship that
    // sits off the plane would slide off screen the moment a pinch let go of it.
    else if (orbit.ship == null && !orbit.comet) orbit.target.y *= 1 - Math.min(1, realDt * 2) * THREE.MathUtils.smoothstep(orbit.dist, 40 * unit, 160 * unit);
    if (watch && watch.gone) {
      // With the wreck exactly, as with a live ship: easing after it would leave it off the screen at true scale.
      dmg.where(watch.gone, game.time, bodyPos, tmp);
      const o = watch.gone.look || (watch.gone.look = orbit.target.clone().sub(tmp));
      o.multiplyScalar(Math.exp(-realDt * 6));
      orbit.target.copy(tmp).add(o);
    }
    const extent = orbit.maxDist * 0.35;
    const flat = Math.hypot(orbit.target.x, orbit.target.z);
    if (flat > extent && !orbit.comet) { orbit.target.x *= extent / flat; orbit.target.z *= extent / flat; }
    if (watch && watch.free && !ui.dragging) { orbit.vaz *= 0.9; orbit.vpol *= 0.9; }
    if (!ui.dragging) { orbit.az += orbit.vaz; orbit.pol += orbit.vpol; orbit.vaz *= 0.92; orbit.vpol *= 0.92; }
    if (goalAz !== null) {
      const d = Math.atan2(Math.sin(goalAz - orbit.az), Math.cos(goalAz - orbit.az));
      if (ui.dragging || (orbit.follow === null && orbit.ship == null) || watch || Math.abs(d) < 0.01) goalAz = null;
      else { orbit.az += d * Math.min(1, realDt * 2.2); orbit.pol += (1.2 - orbit.pol) * Math.min(1, realDt * 2.2); }
    }
    // The opening: from the night side, with the star coming up over the edge, round to the day side. Any touch ends it.
    if (intro) {
      intro.t += Math.min(realDt, 0.1);
      if (goalAz !== null || watch) intro = null;
      // Straight to work: go quickly to where it was heading, whatever was pressed. (Turning the view by hand ends that too.)
      else if (ui.dragging || orbit.goalDist || orbit.follow !== intro.id || ui.sel.size || ui.selBody != null) { glide = { id: intro.id, a: intro.a[1], p: intro.p[1], d: intro.d[1] }; intro = null; }
      else {
        // First a slow drift while the star comes up, then the turn.
        const k = THREE.MathUtils.clamp((intro.t - 4.5) / 10, 0, 1), e = k * k * k * (k * (k * 6 - 15) + 10), slow = intro.drift * THREE.MathUtils.smoothstep(intro.t, 0, 7);
        orbit.az = intro.a[0] + slow + (intro.a[1] - intro.a[0] - slow) * e; orbit.pol = intro.p[0] + (intro.p[1] - intro.p[0]) * e; orbit.dist = intro.d[0] * (intro.d[1] / intro.d[0]) ** e;
        if (k >= 1) intro = null;
      }
    }
    if (glide) {
      const g = glide, k = Math.min(1, realDt * 3.5);
      if (goalAz !== null || watch) glide = null;
      else {
        orbit.az += (g.a - orbit.az) * k; orbit.pol += (g.p - orbit.pol) * k;
        if (orbit.goalDist || orbit.follow !== g.id) g.d = null;
        if (g.d) orbit.dist += (g.d - orbit.dist) * k;
        if (Math.abs(g.a - orbit.az) < 0.004 && (!g.d || Math.abs(g.d / orbit.dist - 1) < 0.004)) glide = null;
      }
    }
    if (!orbit.goalDist) orbit.slow = false;
    if (orbit.goalDist) {
      orbit.dist += (orbit.goalDist - orbit.dist) * Math.min(1, realDt * (orbit.slow ? 0.5 : 4));
      if (Math.abs(orbit.goalDist - orbit.dist) < 0.01 * orbit.dist) { orbit.goalDist = null; orbit.slow = false; }
    }
    orbit.pol = THREE.MathUtils.clamp(orbit.pol, 0.12, Math.PI - 0.12);
    const minGoal = orbit.comet ? 0.9 : orbit.follow !== null ? game.bodies[orbit.follow].size * 1.3 + 0.3 : watch ? 0.16 : orbit.ship != null ? 0.5 : 0.8;
    if (orbit.minDist < minGoal * 0.99 || orbit.dist > orbit.minDist * 1.5) orbit.minDist = minGoal; // (nothing to ease from here: a big world's limit used to hang on after the view had left it)
    orbit.minDist += (minGoal - orbit.minDist) * Math.min(1, realDt * 3);
    orbit.dist = THREE.MathUtils.clamp(orbit.dist, orbit.minDist, orbit.maxDist);
    camera.position.setFromSphericalCoords(orbit.dist, orbit.pol, orbit.az).add(orbit.target);
    camera.lookAt(orbit.target);
    const near = THREE.MathUtils.clamp(orbit.dist * 0.02, 0.01, 12);
    if (Math.abs(near - camera.near) > camera.near * 0.05) { camera.near = near; camera.far = farClip; camera.updateProjectionMatrix(); }
    // The fight camera keeps its ship in the middle of what the panel leaves free.
    watchK += ((watch ? 1 : 0) - watchK) * Math.min(1, realDt * 4);
    const lens = Math.round((WIDE + (NARROW - WIDE) * watchK) * 20) / 20;
    if (lens !== camera.fov) {
      // Leaving the long lens: step in as it widens, so what you are looking at keeps its size.
      if (!watch && !orbit.goalDist) orbit.dist *= Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.tan(THREE.MathUtils.degToRad(lens / 2));
      camera.fov = lens; camera.updateProjectionMatrix(); }
    // Close in on a ship there is no map: its lines and names clear away.
    plain += ((intro || (watch && watch.view) ? 1 : 0) - plain) * Math.min(1, realDt * 5);
    const po = (1 - plain).toFixed(2);
    if (plot.style.opacity !== po) plot.style.opacity = po;
    lightShips(game);
    // (and so does a world seen close)
    const close = orbit.follow !== null ? 1 - THREE.MathUtils.smoothstep(orbit.dist, bodyScale() * 14, bodyScale() * 30) : 0;
    liftK += ((watch ? 1 : close) - liftK) * Math.min(1, realDt * 4);
    const lift = liftK > 0.01 ? Math.round(((H - Math.min(H, ui.panelTop || H)) / 2) * liftK) : 0;
    if (lift !== lifted) { lifted = lift; if (lift) camera.setViewOffset(W, H, 0, lift, W, H); else camera.clearViewOffset(); }
    shipLib.fill.value = 1 + watchK * (watch && !watch.view ? 2.4 : 0.5); // (in a fight the camera cannot choose its light)
    camera.updateMatrixWorld();

    // ---- Worlds ----
    comet.update(game, now, camera, t, H);
    works.begin();
    // A capital on a station is the main place of its planet: from afar it stands for all of them, and the planet itself
    // gets its own mark and name as you come in.
    const seats = [];
    const onWorld = { camera, me, dt: realDt, color: null, sunlit };
    const alive = { camera, t, dt: realDt, high: quality === 'high', flare: !!game.flare && now >= game.flare.t0 && now < game.flare.t1, px: 0 };
    for (const v of views) {
      const b = v.b, p = bodyPos[b.id];
      v.g.position.set(p.x, p.y, p.z);
      if (b.parent !== null) { const q = bodyPos[b.parent]; v.lineHolder.position.set(q.x, q.y, q.z); }
      v.lineHolder.visible = !watch && b.kind !== 'comet';
      // (at true scale the line is drawn too coarsely to come in on: it clears away with the view)
      if (unit > 1 && b.parent === null) v.line.material.uniforms.uOpacity.value = 0.6 * THREE.MathUtils.smoothstep(orbit.dist, b.r * 0.004, b.r * 0.03);
      v.line.material.uniforms.uTh.value = b.phase + (2 * Math.PI * now) / b.period;
      if (b.kind === 'station') {
        v.body.rotation.z += realDt * (v.body.userData.spin ?? 0.5);
        const rotor = v.body.userData.rotor;
        if (rotor) rotor.rotation.z += realDt * rotor.userData.spin;
        v.body.userData.set(colorOf(b.owner), sunlit(p), b.owner !== NEUTRAL ? 1 : 0.5);
      } else if (b.kind === 'asteroid') { v.body.rotation.x += realDt * 0.3; v.body.rotation.y += realDt * 0.2; }
      else if (b.kind !== 'comet') {
        v.body.rotation.y += realDt * 0.05;
        const cl = v.body.getObjectByName('clouds');
        if (cl) cl.rotation.y += realDt * 0.012;
        const u = v.body.material.uniforms;
        if (u) {
          u.uT.value = t;
          if (cl) u.uCloudShift.value = -cl.rotation.y / (Math.PI * 2);
          const from = (x) => { x.uCenter.value.set(p.x, p.y, p.z); x.uEye.value.copy(camera.position).sub(p); };
          from(u);
          v.occ.forEach((id, k) => { const q = bodyPos[id]; u.uOcc.value[k].set(q.x - p.x, q.y - p.y, q.z - p.z, game.bodies[id].size); });
          if (cl) { from(cl.material.uniforms); cl.material.uniforms.uOcc.value = u.uOcc.value; }
          if (v.atmo) { from(v.atmo.material.uniforms); v.atmo.material.uniforms.uOcc.value = u.uOcc.value; }
          if (v.ring) {
            v.ring.updateMatrixWorld(true);
            u.uRingN.value.set(0, 0, 1).transformDirection(v.ring.matrixWorld);
            u.uRingIn.value = v.ring.userData.ring.inner;
            u.uRingOut.value = v.ring.userData.ring.outer;
            from(v.ring.material.uniforms);
          }
        }
      }
      v.owner = b.owner;
      // A megaproject: the structure goes up in stages, the rest shown as a hologram (gfx/megastructures.js).
      const mkey = b.mega ? b.mega.key : null;
      if (v.megaKey !== mkey) {
        v.megaKey = mkey;
        if (v.megaObj) { v.megaObj.removeFromParent(); v.megaObj = null; }
        if (mkey) {
          const m = megaMesh(mkey, b, shipR.uT);
          if (m.userData.surface && b.kind !== 'station') {
            // Surface works stand on the world and turn with it.
            const dir = new THREE.Vector3(Math.sin(b.id * 1.7), 0.3 * Math.cos(b.id * 2.3), Math.cos(b.id * 1.7)).normalize();
            m.position.copy(dir).multiplyScalar(b.size * 0.995);
            m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
            v.body.add(m);
          } else { if (m.userData.surface) m.position.set(b.size * 1.6, 0, 0); v.g.add(m); }
          v.megaObj = m;
        }
      }
      if (v.megaObj) {
        megaProgress(v.megaObj, b.mega.done ? 1 : 1 - b.mega.left / b.mega.total, b.mega.done);
        v.megaObj.userData.set(colorOf(b.owner), sunlit(p));
        if (v.megaObj.userData.faceSun) v.megaObj.lookAt(0, 0, 0);
        v.megaObj.userData.spinner?.rotateZ(realDt * 0.25);
      }
      // A planet's family (moons, station) appears as you come in on it, or when one of them is picked.
      if (b.parent !== null) {
        const pp = bodyPos[b.parent];
        const span = b.r * ppuAt(tmp2.set(pp.x, pp.y, pp.z));
        v.show = (game.beacons && game.beacons.includes(b.id)) || ui.selBody === b.id || ui.target === b.id || orbit.follow === b.id ? 1 : THREE.MathUtils.smoothstep(span, 16, 34);
        v.apart = THREE.MathUtils.smoothstep(span, 16, 34);
        if (b.home) { v.show = 1; seats.push(v); }
        v.lineHolder.visible = (b.home ? v.apart : v.show) > 0.05;
        v.line.material.uniforms.uOpacity.value = 0.55 * (b.home ? v.apart : v.show);
      } else { v.show = 1; v.seat = null; }
      const q = proj(p.x, p.y, p.z);
      v.on = q.ok; v.sx = q.x; v.sy = q.y; v.sr = b.size * ppuAt(tmp2.set(p.x, p.y, p.z));
      onWorld.color = colorOf(b.owner);
      v.mark?.userData.step(p, v.sr, onWorld.color, sunlit(p), now);
      works.update(v, v.sr / b.size, onWorld);
      living.world(v, alive);
    }
    alive.px = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / (window.innerHeight * pixelRatio); living.finish(now, alive, bodyPos, game.bodies, sunlit);

    // ---- Effects from the sim (shots, hits, explosions) ----
    const inSight = (x, y, z) => {
      if (ui.dev) return true;
      for (const s of game.ships) if (s.owner === me && Math.hypot(s.x - x, s.y - y, s.z - z) < 140) return true;
      for (const b of game.bodies) if (b.owner === me) { const p = bodyPos[b.id]; if (Math.hypot(p.x - x, p.y - y, p.z - z) < 160) return true; }
      return false;
    };
    const sound = (type, x, y, z, gain = 1) => {
      if (!opts.onSound) return;
      const q = proj(x, y, z);
      const d = camera.position.distanceTo(tmp2.set(x, y, z));
      opts.onSound(type, THREE.MathUtils.clamp((q.x / W) * 2 - 1, -1, 1), THREE.MathUtils.clamp(gain * 40 / (d + 30), 0.08, 1));
    };
    fx.centre(orbit.target);
    heat = Math.max(0, heat - realDt * 0.35);
    for (const e of ui.fx || []) {
      if (!inSight(e.x, e.y, e.z)) continue;
      const c = colorOf(e.owner);
      // Everything here is moving: a shot or a blast is placed where its fight is now, and carried along with it.
      const [vx, vy, vz] = e.v || [e.vx || 0, e.vy || 0, e.vz || 0];
      const at = (x, y, z) => new THREE.Vector3(x + vx * lead, y + vy * lead, z + vz * lead);
      fx.drift.set(vx, vy, vz);
      const a = at(e.x, e.y, e.z);
      const F = e.f != null ? dmg.get(e.f) : null, G = e.g != null ? dmg.get(e.g) : null;
      // (A hull's record is from the last frame. How far it has come since: at true scale that is its own length and more.)
      const since = (rec, id) => { const s = game.ships.find((q) => q.id === id); return s ? livePos(s, new THREE.Vector3()).sub(rec.p) : new THREE.Vector3(vx, vy, vz).multiplyScalar(now - rec.t); };
      const dF = F ? since(F, e.f) : null, dG = G ? since(G, e.g) : null;
      if (e.type !== 'launch' && e.type !== 'boom') {
        if (e.f != null) inFight(e.f, now, e.g, e.tx ?? e.x, e.ty ?? e.y, e.tz ?? e.z);
        if (e.g != null && e.type !== 'torpHit') inFight(e.g, now, e.f, e.x, e.y, e.z);
        else if (e.g != null) { const f = fights.get(e.g); if (f) f.t = now; }
      }
      if (e.type === 'rail') {
        const b = at(e.tx, e.ty, e.tz), hard = Math.min(1.6, 0.6 + (e.d || 8) / 16);
        if (F) a.copy(F.p).add(dF).addScaledVector(F.h, F.len * 0.3);
        if (G) b.copy(G.p).add(dG);
        const back = a.clone().sub(b).normalize();
        if (e.hit && G) { dmg.onHull(G, b, tmp2); b.add(dG).addScaledVector(back, G.len * 0.04); }
        if (!e.hit) b.add(tmp2.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar((G ? G.len : 0.5) * (0.7 + Math.random()))).addScaledVector(back, -(G ? G.len : 0.5) * 2); // (a near miss, a little way past)
        // The gun's end stays with the gun, the other with what it was fired at: ships pass each other at many lengths a second.
        const S = e.f != null ? game.ships.find((q) => q.id === e.f) : null, own = S ? tmp3.set(S.vx, S.vy, S.vz) : e.f != null ? tmp3.copy(fx.drift) : tmp3.set(...(e.u || [vx, vy, vz]));
        fx.beam(a, b, '#dfeaff', 0.3, FXK, own);
        fx.bolt(a, b, '#ffffff', 0.12, 1.2, 0.05 * FXK);
        const w = (F ? F.len : 0.5) * 0.35;
        fx.drift.copy(own); fx.muzzle(a, back.clone().negate(), w); fx.drift.set(vx, vy, vz);
        dmg.light(a, '#cfe0ff', 5 * hard, 0.16);
        if (e.hit) { fx.strike(b, back, (G ? G.len : 0.6) * 0.22 * hard); dmg.light(b.addScaledVector(back, 0.15), '#ffc890', 9 * hard, 0.3); }
        sound('rail', e.x, e.y, e.z); if (e.hit) sound('railHit', e.tx, e.ty, e.tz, 0.8);
        heat = Math.min(1, heat + 0.12);
      } else if (e.type === 'pdc') {
        const b = at(e.tx, e.ty, e.tz);
        if (F) a.copy(F.p).add(dF);
        for (let k = 0; k < 5; k++) fx.bolt(a, tmp2.copy(b).add(tmp3.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.5)), '#ffc46b', 0.22, 0.25, 0.016 * FXK, k * 0.04);
        sound('pdc', e.x, e.y, e.z, 0.7);
        heat = Math.min(1, heat + 0.04);
      } else if (e.type === 'pdcKill') {
        const f = F ? F.p.clone().add(dF) : at(e.fx, e.fy, e.fz);
        for (let k = 0; k < 6; k++) fx.bolt(f, tmp2.copy(a).add(tmp3.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.4)), '#ffc46b', 0.2, 0.25, 0.016 * FXK, k * 0.03);
        fx.intercept(a); fx.explosion(a, 0.25 * FXK);
        sound('pdc', e.fx, e.fy, e.fz, 0.7); sound('pdcKill', e.x, e.y, e.z, 0.7);
        heat = Math.min(1, heat + 0.06);
      } else if (e.type === 'torpHit') { if (G) a.copy(G.p).add(dG); dmg.light(a, '#ffd2a0', 30, 0.6);
        fx.explosion(a, 1.3 * FXK); sound('torpHit', e.x, e.y, e.z); heat = Math.min(1, heat + 0.3); }
      else if (e.type === 'boom') {
        if (e.id != null) dmg.breakUp(e, now);
        dmg.light(a, '#ffd9b0', 60 * e.size, 1.1);
        fx.explosion(a, (1.2 + e.size) * FXK * 1.2);
        for (let k = 0; k < 3; k++) fx.explosion(tmp2.copy(a).add(tmp3.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(e.size * FXK)), (0.5 + Math.random() * 0.5) * FXK);
        sound('boom', e.x, e.y, e.z); heat = 1;
      } else if (e.type === 'launch') sound('torpLaunch', e.x, e.y, e.z);
    }
    // Strikes in flight: the Concord's comet trails a tail away from the sun, the Republic's slug a hot streak,
    // the Holds' moonlet a cloud of dust. Everyone sees them.
    fx.drift.set(0, 0, 0);
    for (const k of game.strikes || []) {
      if ((k.emitT || 0) > t - 0.05) continue;
      k.emitT = t;
      const a = strikePos(k, now), head = tmp.set(a.x, a.y, a.z);
      const ah = strikePos(k, now + 1), dir = tmp2.set(ah.x - a.x, ah.y - a.y, ah.z - a.z).normalize();
      if (k.kind === 'concord') {
        fx.ring(head, '#cfe8ff', 1.2, 0.12);
        const away = tmp3.copy(head).normalize();
        fx.bolt(head, head.clone().addScaledVector(away, 6 + Math.random() * 3).addScaledVector(dir, -2), '#9fd4ff', 2.2, 1.5, 0.2);
      } else if (k.kind === 'boreal') {
        fx.ring(head, '#ffe2b0', 0.6, 0.1);
        fx.bolt(head, head.clone().addScaledVector(dir, -4), '#ffd090', 0.5, 3, 0.12);
      } else {
        fx.ring(head, '#d8c4a0', 1.0, 0.12);
        fx.bolt(head, head.clone().add(tmp3.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(2)).addScaledVector(dir, -1.5), '#b8a080', 1.6, 0.6, 0.25);
      }
    }
    fx.update(t, (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / H);

    // ---- The plot ----
    ctx.clearRect(0, 0, W, H);
    const sel = ui.sel || new Set();
    const zoomedOut = orbit.dist > 260 * (unit > 1 ? 4 : 1);
    // Seen from far out the plot keeps to the essentials: who holds what, and where the fleets are.
    far = orbit.dist > sysR * 0.45;

    // Routes on offer for the chosen destination.
    courseBox = null;
    if (ui.routes) {
      for (const r of ui.routes) {
        const on = r.key === ui.routeKey;
        pathOn(r.path, r.ok ? (on ? AMBER : INK) : HOSTILE, on ? 0.95 : 0.25, on ? [7, 5] : [3, 5], on ? 1.7 : 1);
        if (on && ui.courseTag && r.path.length > 2) {
          const m = r.path[Math.floor(r.path.length * 0.45)], q = proj(m.x, m.y, m.z);
          if (q.ok) { const w = tag(ui.courseTag.toUpperCase(), q.x + 8, q.y, AMBER); courseBox = { x: q.x + 8, y: q.y - 8, w, h: 16 }; }
        }
      }
    }
    // Courses of selected ships.
    if (ui.paths) for (const [id, pts] of ui.paths) if (sel.has(id) || ui.targetShip === id || game.ships.some((s) => sel.has(s.id) && s.order?.type === 'form' && s.order.lead === id)) pathOn(pts, colorOf(me), 0.55, [6, 4], 1.1);
    for (const v of seats) {
      const host = views[v.b.parent], id = host.b.id;
      host.seat = v;
      host.show = ui.selBody === id || ui.target === id || orbit.follow === id || (game.beacons && game.beacons.includes(id)) ? 1 : v.apart;
    }

    kind.plot(game, orbit.dist, { ringOn, proj, label, hot: HOSTILE });
    // Worlds: a ring in the holder's colour; arcs for the battery, a yield in progress, the yard.
    for (const v of views) {
      if (!v.on || watch) continue;
      const b = v.b;
      if (v.show < 0.05) continue;
      if (far && b.kind === 'asteroid' && ui.selBody !== b.id && ui.target !== b.id) {
        if (b.owner !== NEUTRAL) { ctx.fillStyle = colorOf(b.owner); ctx.fillRect(v.sx - 1.5, v.sy - 1.5, 3, 3); }
        continue;
      }
      const R = Math.max(v.sr * 1.25 + 4, b.kind === 'planet' || b.home ? 9 : 6);
      // From afar a planet carries a dot for each world of its family, in the holder's colour.
      if (b.kind === 'planet' || (b.home && b.parent !== null)) {
        const at = b.kind === 'planet' ? b.id : b.parent, fam = views.filter((x) => x !== v && (x.b.parent === at || x.b.id === at)), shown = fam.find((x) => x.b.parent === at)?.show ?? 1;
        if (fam.length && shown < 0.5 && !(v.seat && v.seat !== v)) {
          fam.forEach((x, i) => { ctx.fillStyle = colorOf(x.b.owner); ctx.globalAlpha = 0.9 * (1 - shown * 2); ctx.fillRect(v.sx - (fam.length * 6 - 2) / 2 + i * 6, v.sy + R + 19, 4, 4); });
          ctx.globalAlpha = 1;
        }
      }
      const c = colorOf(b.owner);
      const picked = ui.selBody === b.id, aimed = ui.target === b.id;
      const big = v.sr > 60, near = 1 - THREE.MathUtils.smoothstep(v.sr, 45, 95); // (close to, a world is a place, not a mark: the rings clear away)
      ctx.lineWidth = picked || aimed ? 1.8 : 1.1;
      ctx.strokeStyle = picked ? INK : c;
      ctx.globalAlpha = (b.owner === NEUTRAL ? 0.45 : 0.9) * near;
      ctx.beginPath(); ctx.arc(v.sx, v.sy, R, 0, Math.PI * 2); ctx.stroke();
      if (b.home) { ctx.beginPath(); ctx.arc(v.sx, v.sy, R + 3, 0, Math.PI * 2); ctx.stroke(); }
      if (ui.tutWorld === b.id) { ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.strokeStyle = AMBER; ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(v.sx, v.sy, R + 13, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
      if ((picked && near > 0.5) || aimed) {
        // Corner brackets round the world that is picked (white) or named as the target (orange).
        const q = R + (aimed && picked ? 16 : 10) + (b.home ? 3 : 0);
        brackets(v.sx, v.sy, q, Math.max(5, q * 0.32), aimed ? AMBER : INK);
        if (picked && !big) {
          // A reticle: fine ticks round the world and four longer ones through the gaps in the brackets.
          ctx.strokeStyle = INK; ctx.lineWidth = 1;
          for (let i = 0; i < 48; i++) {
            const a = (i / 48) * Math.PI * 2, card = i % 12 === 0;
            if (!card && i % 2) continue;
            const r0 = card ? q - 4 : q - 3, r1 = card ? q + 6 : q - 0.5;
            ctx.globalAlpha = card ? 0.9 : 0.35;
            ctx.lineWidth = card ? lw(1) : 1;
            const ca = Math.round(Math.cos(a)), sa = Math.round(Math.sin(a));
            ctx.beginPath();
            if (card) { const lx = ca ? null : crisp(v.sx, 1), ly = sa ? null : crisp(v.sy, 1); ctx.moveTo(lx ?? snap(v.sx + ca * r0), ly ?? snap(v.sy + sa * r0)); ctx.lineTo(lx ?? snap(v.sx + ca * r1), ly ?? snap(v.sy + sa * r1)); }
            else { ctx.moveTo(v.sx + Math.cos(a) * r0, v.sy + Math.sin(a) * r0); ctx.lineTo(v.sx + Math.cos(a) * r1, v.sy + Math.sin(a) * r1); }
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }
      ctx.globalAlpha = 1;
      const bm = batteryMax(b);
      if (bm > 0 && !far && near > 0.02) {
        // The battery: ticks round the top, lit while it can still fire.
        const n = Math.round(bm / RULES.batteryHp) * 3, rep = reportOn(game, me, b), lit = Math.ceil(((rep ? rep.bhp : b.bhp) / bm) * n);
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.22;
          ctx.strokeStyle = i < lit ? c : DIM; ctx.globalAlpha = (i < lit ? 0.95 : 0.5) * near; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(v.sx, v.sy, R + (b.home ? 7 : 4), a - 0.07, a + 0.07); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (b.mega) {
        // A megaproject, for everyone to see: a gold arc as far round as the work (or the Ark's wait) has got.
        const m = b.mega, f = m.done ? (m.key === 'ark' ? 1 - m.hold / MEGA.ark.hold : 1) : 1 - m.left / m.total;
        ctx.strokeStyle = AMBER; ctx.lineWidth = m.key === 'ark' ? 3 : 1.5; ctx.globalAlpha = 0.9;
        ctx.setLineDash(m.done && m.key !== 'ark' ? [] : [3, 3]);
        ctx.beginPath(); ctx.arc(v.sx, v.sy, R + 15, -Math.PI / 2, -Math.PI / 2 + Math.max(0.02, f) * Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        if (!far) label(megaName(game, b.owner, m.key), v.sx, v.sy - R - 21, AMBER, 0.9, 9);
        ctx.globalAlpha = 1;
      }
      if (b.yt > 0) {
        ctx.strokeStyle = colorOf(b.yo); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(v.sx, v.sy, R + (b.home ? 11 : 8), -Math.PI / 2, -Math.PI / 2 + (b.yt / yieldTime(b)) * Math.PI * 2); ctx.stroke();
      }
      if (b.owner === me && b.queue.length && !far) {
        const q = b.queue[0];
        ctx.strokeStyle = INK; ctx.globalAlpha = 0.8; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(v.sx, v.sy, Math.max(3, R - 3), Math.PI / 2, Math.PI / 2 + (1 - q.left / q.total) * Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (b.blockaded && b.owner === me) { ctx.strokeStyle = HOSTILE; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(v.sx, v.sy, R + 5, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
      // A beacon: three short bars standing round the world, in its holder's colour, and its name for it.
      if (game.beacons && game.beacons.includes(b.id)) {
        ctx.strokeStyle = b.owner === NEUTRAL ? INK : c; ctx.lineWidth = 2; ctx.globalAlpha = 1;
        for (let i = 0; i < 3; i++) { const an = -Math.PI / 2 + (i * Math.PI * 2) / 3; ctx.beginPath(); ctx.moveTo(v.sx + Math.cos(an) * (R + 6), v.sy + Math.sin(an) * (R + 6)); ctx.lineTo(v.sx + Math.cos(an) * (R + 14), v.sy + Math.sin(an) * (R + 14)); ctx.stroke(); }
        label('BEACON', v.sx, v.sy - R - 20, b.owner === NEUTRAL ? INK : c, 0.9, 9);
      }
      // Asking to join, or a rich find: a dashed gold ring, and the word when there is room.
      if (b.open || b.rich > now) {
        ctx.strokeStyle = AMBER; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.9; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.arc(v.sx, v.sy, R + 7, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        label(b.open ? 'Asks to join' : 'Rich find', v.sx, v.sy - R - 14, AMBER, 0.9, 9);
      }
      // A special world carries a small gold diamond; a world with one of your agents on it, a small eye.
      if (b.trait && !far) { ctx.fillStyle = AMBER; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(v.sx + R + 6, v.sy - 3); ctx.lineTo(v.sx + R + 9, v.sy); ctx.lineTo(v.sx + R + 6, v.sy + 3); ctx.lineTo(v.sx + R + 3, v.sy); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
      if (game.agents && game.agents.some((a) => a.owner === me && a.body === b.id)) { ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(v.sx - R - 7, v.sy, 4, 2.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = INK; ctx.fillRect(v.sx - R - 8, v.sy - 1, 2, 2); }
      // Names: planets always; moons and the rest once there is room.
      const parent = b.parent !== null ? views[b.parent] : null;
      const crowded = parent && Math.hypot(parent.sx - v.sx, parent.sy - v.sy) < 46;
      if (!crowded && !(b.kind === 'asteroid' && (watch || orbit.dist > 900 * unit)) && !big) label(b.name, v.sx, v.sy + R + (b.yt > 0 ? 18 : 11), picked ? INK : b.owner === NEUTRAL ? DIM : c, picked ? 1 : 0.8, b.kind === 'planet' ? 10.5 : 9);
    }

    // ---- Ships ----
    shipR.begin(t, pixelRatio, orbit.target);
    dmg.update(now, realDt, bodyPos, (id) => velAt(game, game.bodies[id], now), sunlit, ppuAt);
    shipScreen.clear();
    const names = []; // ship names, drawn after the marks and only where they do not overlap
    let burnSum = 0, drawn = 0;
    const live = new Set();
    // Ships sitting in a small orbit are listed in a row over their world instead of piled on it.
    const rows = new Map();
    for (const s of game.ships) {
      if (!sees(s)) continue;
      live.add(s.id);
      const known = ui.dev || s.owner === me || s.seen[me] === 2;
      if (s.owner !== me) ghosts.set(s.id, { x: shipPos.get(s.id).rx, y: shipPos.get(s.id).ry, z: shipPos.get(s.id).rz, vx: s.vx, vy: s.vy, vz: s.vz, t: now, owner: looksLike(s, me), cls: known && !s.unknown ? s.cls : null });
      livePos(s, tmp);
      const p = tmp.clone();
      // Facing: along the thrust while burning, else as it was; turned smoothly.
      let h = heads.get(s.id);
      if (!h) { h = new THREE.Vector3(s.vx, s.vy, s.vz); if (h.lengthSq() < 1e-6) h.set(1, 0, 0); h.normalize(); heads.set(s.id, h); }
      const thrust = Math.hypot(s.tx, s.ty, s.tz);
      // Ships in formation point the way their leader does, and small corrections are the jets' work: turning the hull for each one made it shake.
      const L = s.at === null && s.order?.type === 'form' ? game.ships.find((x) => x.id === s.order.lead) : null, beside = L && L.at === null && Math.hypot(L.x - s.x, L.y - s.y, L.z - s.z) < 12;
      const D = beside ? L : s, push = beside ? Math.hypot(L.tx, L.ty, L.tz) : thrust;
      if (D.burn && push > 1e-4 && push > D.st.accel * 0.12) {
        tmp2.set(D.tx, D.ty, D.tz).divideScalar(push);
        h.lerp(tmp2, Math.min(1, realDt * 1.6 * Math.max(1, (ui.warp || 1)))).normalize();
      } else if (s.at !== null) {
        const bp = bodyPos[s.at];
        tmp2.set(-(p.z - bp.z), 0, p.x - bp.x).normalize();
        h.lerp(tmp2, Math.min(1, realDt * 2)).normalize();
      }
      const ppu = ppuAt(p);
      const scale = SHIP_SCALE * (CLASS_SCALE[s.cls] || 1);
      const hullPx = scale * ppu;
      const c = s.ev === 'raider' ? HOSTILE : s.ev ? AMBER : known ? colorOf(s.owner) : looksLike(s, me) === NEUTRAL ? NEUTRAL_COLOR : AMBER;
      if (s.owner === me && s.burn) burnSum += thrust / s.st.accel;
      if (s.ev === 'rock') fallen(s, p, t);
      else if (drawn < MAX_SHIPS && known) {
        drawn++;
        const fade = 1 - THREE.MathUtils.smoothstep(hullPx, 4, 16);
        const glint = fade <= 0 ? null : [s.burn ? 7 : 4.5, (s.burn ? 0.9 : 0.5) * fade, !!s.burn];
        const hull = 0.85 + ((s.id * 37) % 20) / 100 - (crippled(s) ? 0.2 : 0);
        const loss = known && s.st.hull ? THREE.MathUtils.clamp(1 - s.hull / s.st.hull, 0, 1) : 0, dead = s.out.reactor > 0 || s.derelict;
        // (The hulls carry their class size in the model; one made at its true size needs nothing more.)
        const type = hullType(game.factions[s.owner], s.cls, s.id), gU = shipR.geometries[type]?.userData;
        const sc = shipLib.hullIndex ? SHIP_SCALE * (gU?.trueSize ? 1 : CLASS_SIZE[s.cls] || 1) : scale;
        shipR.add(type, p, h, [sc, sc, sc], c, hull, s.id, !!s.burn, (0.45 + 0.55 * Math.min(1, thrust / (s.st.accel || 0.1))) * (0.8 + Math.sin(t * 40 + s.id) * 0.05), glint, hullPx, sunlit(p), Math.max(0, loss - 0.08), !dead);
        dmg.ship(s, type, p, h, sc, c, hullPx, loss, realDt, now, s.at !== null ? bodyPos[s.at] : null);
        attitudeJets(s.id, p, h, sc * (CLASS_SCALE[s.cls] || 1), now, t, hullPx, gU?.jets, sc);
      } else if (s.burn) shipR.add(0, p, h, [0.01, 0.01, 0.01], c, 1, s.id, true, 1.4, [7, 0.9, true], 0, 1);
      const q = proj(p.x, p.y, p.z);
      if (!q.ok) continue;
      const sx = q.x, sy = q.y;
      let b = s.at !== null ? views[s.at] : null;
      if (b && b.show < 0.5) b = b.b.parent === null ? b.seat : views[b.b.parent].seat || views[b.b.parent]; // her moon isn't drawn from this far out: list her at the planet
      if (b && b.on && (b.b.id !== s.at || parkRadius(b.b) * ppu < 22)) {
        const key = b.b.id;
        if (!rows.has(key)) rows.set(key, []);
        rows.get(key).push({ s, known, c });
        continue;
      }
      const q2 = proj(p.x + h.x, p.y + h.y, p.z + h.z);
      drawShipMark(s, sx, sy, Math.atan2(q2.y - sy, q2.x - sx), hullPx, known, c, ppu);
    }
    if (stone.mesh && !live.has(stone.id)) { scene.remove(stone.mesh); stone.mesh.geometry.dispose(); stone.mesh = null; }
    for (const [bid, list] of rows) {
      const v = views[bid];
      // Just outside whatever is drawn round the world at this zoom, so the marks never drift away from it.
      const rock = far && v.b.kind === 'asteroid' && ui.selBody !== v.b.id && ui.target !== v.b.id;
      const ring = rock ? 1 : Math.max(v.sr * 1.25 + 4, v.b.kind === 'planet' || v.b.home ? 9 : 6) + (v.b.home ? 3 : 0);
      const up = ring + (batteryMax(v.b) && !far ? (v.b.home ? 7 : 4) + 2 : 0) + 6;
      list.sort((a, b) => a.s.owner - b.s.owner || a.s.id - b.s.id);
      const step = far ? 10 : 15, x0 = v.sx - ((list.length - 1) * step) / 2;
      list.forEach((it, i) => drawShipMark(it.s, x0 + i * step, v.sy - up, -Math.PI / 2, 0, it.known, it.c, 0, true));
    }
    function drawShipMark(s, sx, sy, ang, hullPx, known, c, ppu, docked = false) {
      const mine = s.owner === me, picked = sel.has(s.id), aimed = ui.targetShip === s.id;
      const cls = known && !s.unknown ? s.cls : null;
      const gs = cls === 'battleship' ? 6.5 : cls === 'corvette' ? 4.5 : 5.5;
      if (far && cls === 'freighter' && !picked && !aimed && !s.ev) return; // freighters are left off the far view (and what is not drawn cannot be tapped)
      shipScreen.set(s.id, { x: sx, y: sy, r: Math.max(16, hullPx * 0.6), civil: cls === 'freighter' && !s.ev, at: s.at, park: mine && s.at !== null && !s.st.civil ? `p${s.at}` : null });
      // The mark fades as the real hull grows on screen.
      const ga = docked ? 1 : 1 - THREE.MathUtils.smoothstep(hullPx, 18, 40);
      if (ga > 0.02) glyph(s.ev === 'rock' ? 'tender' : cls, sx, sy, ang, far ? gs * 0.75 : gs, c, !mine && !known, ga * (crippled(s) ? 0.6 : 1));
      // Rank: a short gold bar per step, over the mark.
      const rk = known && !far ? rankOf(s) : 0;
      for (let k = 0; k < rk; k++) { ctx.fillStyle = AMBER; ctx.fillRect(sx - (rk * 4 - 1) / 2 + k * 4, sy - gs - 5, 3, 1.5); }
      // In the fight camera: a warship's name and hull over it.
      if (watch && known && !docked && !s.st.civil && s.id !== watch.id && ppu > 14) {
        const y = sy - Math.max(14, hullPx * 0.5) - 6, w = 44, f = Math.max(0, s.hull / s.st.hull);
        ctx.globalAlpha = 0.9; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(sx - w / 2 - 1, y - 1, w + 2, 4);
        ctx.fillStyle = mine ? INK : HOSTILE; ctx.fillRect(sx - w / 2, y, w * f, 2);
        const down = ['drive', 'reactor', 'weapons', 'sensors'].filter((k) => s.out[k] > 0);
        names.push([s.name || '', sx, y - 8, mine ? INK : HOSTILE]);
        if (down.length) names.push([`${down.join(', ')} out`, sx, y - 21, DIM]);
        ctx.globalAlpha = 1;
        return;
      }
      if (watch && s.id === watch.id) return;
      if (picked || aimed) {
        ctx.strokeStyle = aimed && !mine ? HOSTILE : INK; ctx.lineWidth = 1.2;
        const r = Math.max(11, hullPx * 0.7);
        // Corner brackets, as on worlds.
        brackets(sx, sy, r, Math.max(4, r * 0.4), aimed && !mine ? HOSTILE : aimed ? AMBER : INK, 1.2);
      }
      if (mine && cls !== 'freighter') {
        // Fuel (amber) and hull (white) as two short bars; a cross if she's adrift.
        const w = 14, y0 = sy + (docked ? -13 : Math.max(10, hullPx * 0.7) + 3);
        if (picked || (!far && (s.dv < s.st.dv * 0.3 || s.hull < s.st.hull * 0.6))) {
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(sx - w / 2, y0, w, 5);
          ctx.fillStyle = s.hull < s.st.hull * 0.35 ? HOSTILE : INK; ctx.fillRect(sx - w / 2, y0, w * Math.max(0, s.hull / s.st.hull), 2);
          ctx.fillStyle = AMBER; ctx.fillRect(sx - w / 2, y0 + 3, w * Math.max(0, Math.min(1, s.dv / s.st.dv)), 2);
          ctx.globalAlpha = 1;
        }
        if (crippled(s)) { ctx.strokeStyle = HOSTILE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx - 9, sy - 9); ctx.lineTo(sx - 4, sy - 4); ctx.moveTo(sx - 4, sy - 9); ctx.lineTo(sx - 9, sy - 4); ctx.stroke(); }
      }
      if (s.board > 0) { ctx.strokeStyle = colorOf(s.boardBy); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, 14, -Math.PI / 2, -Math.PI / 2 + Math.min(1, s.board / boardTime(s)) * Math.PI * 2); ctx.stroke(); }
      if (s.ev && !picked && !aimed && !watch && s.name) names.push([s.name, sx, sy - (docked ? 22 : Math.max(16, hullPx * 0.7) + 2), c]);
      if ((picked || aimed) && known && (cls !== 'freighter' || s.ev)) names.push([s.name || '', sx, sy - (docked ? 22 : Math.max(16, hullPx * 0.7) + 8), aimed && !mine ? HOSTILE : INK]);
    }
    report.burn = Math.min(1, burnSum / 2);

    // Last known positions of contacts that have dropped off the sensors.
    for (const [id, gh] of ghosts) {
      if (live.has(id)) continue;
      const age = now - gh.t;
      if (age > 90 || !game.ships.some((s) => s.id === id) && !game.mp) { ghosts.delete(id); continue; }
      if (age > 90) { ghosts.delete(id); continue; }
      const q = proj(gh.x + gh.vx * age, gh.y + gh.vy * age, gh.z + gh.vz * age);
      if (!q.ok) continue;
      glyph(gh.cls, q.x, q.y, 0, 5, colorOf(gh.owner), true, 0.5 * (1 - age / 90));
      // The longer since it was seen, the wider the circle it could be in.
      ctx.strokeStyle = colorOf(gh.owner); ctx.globalAlpha = 0.25 * (1 - age / 90); ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.arc(q.x, q.y, 8 + age * 0.25, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }

    // Strikes: where they are and where they will land.
    for (const k of game.strikes || []) {
      const a = strikePos(k, now), c = k.owner === me ? INK : HOSTILE;
      const rest = []; for (let i = 0; i <= 24; i++) { const q = strikePos(k, now + ((k.t1 - now) * i) / 24); rest.push(new THREE.Vector3(q.x, q.y, q.z)); }
      pathOn(rest, c, 0.6, [5, 5], 1.2);
      const q = proj(a.x, a.y, a.z);
      if (!q.ok) continue;
      ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.moveTo(q.x, q.y - 6); ctx.lineTo(q.x + 6, q.y); ctx.lineTo(q.x, q.y + 6); ctx.lineTo(q.x - 6, q.y); ctx.closePath(); ctx.stroke();
      label(megaName(game, k.owner, 'strike'), q.x, q.y - 12, c, 0.9, 9);
    }
    {
      const used = [];
      for (const [text, x, y, color] of names) {
        const w = text.length * 7 + 8;
        if (used.some((u) => Math.abs(u.x - x) < (u.w + w) / 2 && Math.abs(u.y - y) < 13)) continue;
        used.push({ x, y, w });
        label(text, x, y, color, 0.95, 10);
      }
    }
    // The comet: its name, on the map (from close to a world it is only something in the sky).
    { const q = proj(comet.pos.x, comet.pos.y, comet.pos.z);
      cometAtPx.on = q.ok && !ui.showcase && !cometOf(game); // (at true scale it is a world like the others)
      cometAtPx.x = q.x; cometAtPx.y = q.y;
      if (!cometOf(game) && cometAtPx.on && !orbit.comet && !watch && close < 0.5 && plain < 0.5) label(comet.name, q.x, q.y + 20, DIM, 0.8, 9); }
    // Torpedoes: a hot point with a short wake.
    const liveT = new Set();
    for (const m of game.torps) {
      if (!ui.dev && m.owner !== me && !inSight(m.x, m.y, m.z)) continue;
      liveT.add(m.id);
      const p = tmp.set(m.x + m.vx * lead, m.y + m.vy * lead, m.z + m.vz * lead).clone();
      // Its heading and wake are shown against what it is chasing: across the system both are moving far faster than that.
      const T = m.ship != null ? game.ships.find((s) => s.id === m.ship) : null, bv = !T && m.body != null ? game.bv[m.body] : null;
      const o = T ? livePos(T, new THREE.Vector3()) : bv ? new THREE.Vector3(bodyPos[m.body].x, bodyPos[m.body].y, bodyPos[m.body].z) : new THREE.Vector3();
      tmp2.set(m.vx - (T ? T.vx : bv ? bv.x : 0), m.vy - (T ? T.vy : bv ? bv.y : 0), m.vz - (T ? T.vz : bv ? bv.z : 0));
      if (tmp2.lengthSq() < 1e-6) tmp2.set(0, 0, 1); else tmp2.normalize();
      shipR.add(0, p, tmp2, [0.01, 0.01, 0.01], '#ffd9b0', 1, m.id, !!m.burn, 0.7, [m.burn ? 5 : 2.5, m.burn ? 1 : 0.5, !!m.burn], Math.min(40, ppuAt(p) * 0.3), 1);
      const q = proj(p.x, p.y, p.z);
      if (!q.ok) continue;
      let tr = trails.get(m.id);
      if (!tr) { tr = []; trails.set(m.id, tr); }
      tr.push(p.clone().sub(o)); if (tr.length > 14) tr.shift();
      pathOn(tr.map((q) => q.clone().add(o)), m.owner === me ? INK : HOSTILE, 0.7, null, 1);
      ctx.fillStyle = m.owner === me ? INK : HOSTILE; ctx.fillRect(q.x - 1.5, q.y - 1.5, 3, 3);
    }
    for (const id of trails.keys()) if (!liveT.has(id)) trails.delete(id);
    shipR.end();

    // Reach of the selected ships: rails (solid), torpedoes (dashed), cold sensors (dotted).
    if (sel.size && sel.size <= 4 && !zoomedOut && !watch) {
      for (const s of game.ships) {
        if (!sel.has(s.id) || s.st.civil) continue;
        const { x, y, z } = livePos(s, tmp);
        if (s.st.rails.length) ringOn(x, y, z, s.st.railRange, INK, 0.35, null);
        if (s.st.tubes) ringOn(x, y, z, RULES.torpRange, AMBER, 0.3, [6, 6]);
        ringOn(x, y, z, s.st.cold * sightOf(game, s), INK, 0.2, [1, 5]);
      }
    }
    // A selected world of yours: how far its sensors and battery reach.
    if (ui.selBody != null && game.bodies[ui.selBody].owner === me && !zoomedOut) {
      const b = game.bodies[ui.selBody], p = bodyPos[b.id];
      // Named where they cross the right of the ring: Sensors (how far a coasting ship is seen), Guns (the battery's reach).
      const named = (r, text, color, alpha) => {
        // Named at the highest point of the ring that is on screen, clear of the edges.
        let best = null;
        for (let i = 0; i < 48; i++) {
          const an = (i / 48) * Math.PI * 2, q = proj(p.x + Math.cos(an) * r, p.y, p.z + Math.sin(an) * r);
          if (!q.ok || q.x < 40 || q.x > W - 40 || q.y < 70 || q.y > H * 0.6) continue;
          if (!best || q.y < best.y) best = { x: q.x, y: q.y };
        }
        if (best) label(text, best.x, best.y - 8, color, alpha, 9);
      };
      const sight = RULES.cold * worldSight(b, game) * worldVeil(game, b, p);
      ringOn(p.x, p.y, p.z, sight, INK, 0.3, [1, 5]); named(sight, 'Sensors', INK, 0.55);
      // A sensor array's reach, or the reach it would have while it is being picked to build.
      const far = arrayReach(game, b, ui.armed === 'build:array' ? 1 : undefined);
      if (far) { const on = ui.armed === 'build:array'; ringOn(p.x, p.y, p.z, far, on ? AMBER : INK, on ? 0.7 : 0.3, [4, 4]); named(far, 'Sensor array', on ? AMBER : INK, on ? 0.85 : 0.55); }
      if (batteryMax(b)) { ringOn(p.x, p.y, p.z, RULES.railRange + b.size, INK, 0.35, null); named(RULES.railRange + b.size, 'Guns', INK, 0.55); }
    }
    // A burn being plotted by hand: the arrow from the ship.
    if (ui.plot) {
      const s = game.ships.find((x) => x.id === ui.plot.ship);
      if (s) {
        const a = proj(s.x, s.y, s.z), ax = a.x, ay = a.y;
        ctx.strokeStyle = AMBER; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ui.plot.x, ui.plot.y); ctx.stroke();
        ctx.beginPath(); ctx.arc(ui.plot.x, ui.plot.y, 5, 0, Math.PI * 2); ctx.stroke();
        if (ui.plot.path) pathOn(ui.plot.path, AMBER, 0.8, [5, 4], 1.2);
      }
    }

    drawCallouts(ui);
    updateFlare(realDt);
    shipLib.hullPx.value = (H * pixelRatio) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    dustMat.uniforms.uBox.value = orbit.dist * 0.9;
    dustMat.uniforms.uPR.value = pixelRatio;
    post.uniforms.uFocus.value = orbit.dist;
    post.uniforms.uDof.value = quality === 'high' ? (watch ? 0 : 1 - THREE.MathUtils.smoothstep(orbit.dist, 10, 40)) : 0;
    report.battle = heat;
    // A fight of yours to watch: the ship of yours that last fired or was hit.
    lastNow = now;
    report.fight = fightOf(game, me, now);
    report.watching = !!watch;
    report.zoom = 1 - THREE.MathUtils.smoothstep(orbit.dist, 15, 300);
    // Sun shadows, close to a world with something built on it.
    {
      const v = works.near(), R = v ? v.b.size : 0;
      const close = v && camera.position.distanceTo(v.g.position) - R < R * 2.5 + 0.4, res = quality === 'high' ? 2048 : 1024;
      // On a ship or a station, its own shadows: they are what shows its shape.
      const st = orbit.follow != null && !watch ? views[orbit.follow] : null, hull = watch || orbit.ship != null ? shipPos.get(watch ? watch.id : orbit.ship) : null;
      if (hull && orbit.dist < 6) shadows.update(vA.set(hull.rx, hull.ry, hull.rz), 0, sun.group.position, camera, res, 0.62 * Math.max(0.1, dmg.get(watch ? watch.id : orbit.ship)?.len || SHIP_SCALE));
      else if (st && st.b.kind === 'station' && orbit.dist < st.b.size * 16) shadows.update(st.g.position, 0, sun.group.position, camera, res, st.b.size * 3.2);
      else shadows.update(close ? v.g.position : null, R, sun.group.position, camera, res);
    }
    adapt(t);
    post.render(scene, camera, t);
    return report;
  }

  /**
   * Readouts on leader lines (ui.callouts, filled in by main.js): a tag and a name over a hairline, then label and
   * value rows. Each sits to the open side of what it reads, kept between the top bar and the panel and off the others.
   */
  const placed = [];
  // Where each readout was last frame: it keeps its side and its place in the stack until that no longer fits, so a mark on
  // the middle line (a followed world always is) cannot throw it from side to side.
  const seats = new Map();
  let courseBox = null; // the course's time tag, which readouts keep clear of
  function drawCallouts(ui) {
    const list = ui.callouts || [], now0 = performance.now() / 1000;
    placed.length = 0;
    if (courseBox) placed.push(courseBox);
    const top = 92, bottom = Math.min(H, ui.panelTop || H) - 10;
    const anchors = list.map((c) => {
      if (c.comet) return cometAtPx.on ? { x: cometAtPx.x, y: cometAtPx.y, r: 14 } : null;
      if (c.body != null) { const v = views[c.body]; return v && v.on && v.show >= 0.5 ? { x: v.sx, y: v.sy, r: Math.max(v.sr * 1.25 + 4, 9) + 12 } : null; }
      const q = shipScreen.get(c.ship); return q ? { x: q.x, y: q.y, r: Math.max(12, q.r * 0.7) } : null;
    });
    // The marks themselves, with the name under each: no readout goes over one (a world that fills the view aside).
    const marks = anchors.filter((a) => a && a.r < 60).map((a) => ({ x: a.x - Math.max(a.r, 34), y: a.y - a.r - 4, w: Math.max(a.r, 34) * 2, h: a.r * 2 + 24 }));
    for (const [ci, c] of list.entries()) {
      const an = anchors[ci];
      if (!an) continue;
      // Off screen (or under the panel): the readout stays, pinned to the nearest edge, with no leader line.
      const off = an.x < 0 || an.x > W || an.y < top || an.y > bottom;
      const ax = Math.max(20, Math.min(W - 20, an.x)), ay = Math.max(top, Math.min(bottom, an.y)), ar = off ? 0 : an.r;
      const accent = c.accent ? AMBER : INK;
      ctx.font = "600 13px 'Saira Semi Condensed', system-ui, sans-serif";
      try { ctx.letterSpacing = '0px'; } catch { /* older browsers */ }
      const nameW = ctx.measureText(c.name).width;
      ctx.font = "500 10px 'IBM Plex Mono', monospace";
      const tagW = ctx.measureText(c.tag.toUpperCase()).width + 10;
      let rowsW = 0;
      for (const [l, val] of c.rows) {
        ctx.font = "500 11px 'Saira Semi Condensed', system-ui, sans-serif"; const lw = ctx.measureText(l).width;
        ctx.font = "400 11px 'IBM Plex Mono', monospace"; rowsW = Math.max(rowsW, lw + ctx.measureText(val).width + 18);
      }
      const w = Math.max(tagW + 6 + nameW + 4, rowsW, 120), h = 22 + c.rows.length * 16 + 4;
      // The side away from the other readouts' marks, else the side with more room.
      const others = anchors.filter((a, k) => a && k !== ci && Math.abs(a.x - ax) > 4);
      const mid = others.length ? others.reduce((n, a) => n + a.x, 0) / others.length : ax, lean = others.length ? ax - mid : W / 2 - ax;
      const key = c.comet ? 'comet' : c.body != null ? `b${c.body}` : `s${c.ship}`;
      let seat = seats.get(key);
      if (!seat || now0 - seat.t > 0.6) seats.set(key, seat = { right: lean >= 0, dy: 0, t: 0 });
      // It changes sides only when the other side is clearly the better one, or this one has run out of room.
      const fits = seat.right ? ax + ar + 40 + w <= W - 8 : ax - ar - 40 - w >= 8, other = seat.right ? ax - ar - 40 - w >= 8 : ax + ar + 40 + w <= W - 8;
      if ((seat.right ? lean < -W * 0.12 : lean > W * 0.12) && other || !fits && other) seat.right = !seat.right;
      const right = seat.right, fresh = !seat.t;
      seat.t = now0;
      let x = right ? ax + ar + 40 : ax - ar - 40 - w;
      const y0 = Math.max(top, Math.min(bottom - h, ay - ar - h - 14));
      let y = Math.max(top, Math.min(bottom - h, y0 + seat.dy)); // (where it settled last time)
      x = Math.max(8, Math.min(W - 8 - w, x));
      const taken = [...placed, ...marks];
      const clash = (Y) => taken.some((p) => x < p.x + p.w + 6 && x + w + 6 > p.x && Y < p.y + p.h + 6 && Y + h + 6 > p.y);
      const gap = (Y) => taken.some((p) => x < p.x + p.w + 16 && x + w + 16 > p.x && Y < p.y + p.h + 16 && Y + h + 16 > p.y);
      if (seat.dy && !gap(y0)) y = y0; // (there is room, and to spare, where it would rather be)
      if (clash(y)) for (let pass = 0; pass < 4; pass++) {
        const hit = taken.find((p) => x < p.x + p.w + 6 && x + w + 6 > p.x && y < p.y + p.h + 6 && y + h + 6 > p.y);
        if (!hit) break;
        y = hit.y + hit.h + 8 > bottom - h ? hit.y - h - 8 : hit.y + hit.h + 8;
      }
      if (y < top - 1) continue;
      seat.dy = y - y0;
      // It slides to a new place rather than jumping there.
      const ox = x - ax, oy = y - ay, e = fresh ? 1 : 1 - Math.exp(-Math.min(0.1, now0 - (seat.at || now0)) * 14);
      seat.ox = fresh ? ox : seat.ox + (ox - seat.ox) * e; seat.oy = fresh ? oy : seat.oy + (oy - seat.oy) * e; seat.at = now0;
      x = Math.max(8, Math.min(W - 8 - w, ax + seat.ox)); y = Math.max(top, Math.min(bottom - h, ay + seat.oy));
      x = snap(x); y = snap(y);
      placed.push({ x, y, w, h });
      // Behind the rows, a little dark so they read over a bright world.
      ctx.globalAlpha = 0.74; ctx.fillStyle = '#000'; ctx.fillRect(x - 4, y + 20, w + 8, h - 18); ctx.globalAlpha = 1;
      // Header: tag, name, and the hairline the leader line comes in on.
      const tw = tag(c.tag.toUpperCase(), x, y + 9, accent);
      ctx.font = "600 13px 'Saira Semi Condensed', system-ui, sans-serif";
      ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(c.name, x + tw + 6, y + 13);
      const hy = crisp(y + 18.5, 1);
      ctx.strokeStyle = accent; ctx.lineWidth = lw(1); ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.moveTo(x, hy); ctx.lineTo(x + w, hy); ctx.stroke();
      // Leader: from the edge of the mark to the near end of the hairline.
      const ex = x + w / 2 > ax ? x : x + w, ey = hy;
      const dx = ex - ax, dy = ey - ay, d = Math.hypot(dx, dy) || 1;
      if (!off && d > ar + 4) {
        ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(ax + (dx / d) * ar, ay + (dy / d) * ar); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = accent; ctx.fillRect(snap(ax + (dx / d) * ar - 1.5), snap(ay + (dy / d) * ar - 1.5), 3, 3);
      }
      ctx.globalAlpha = 1;
      c.rows.forEach(([l, val], i) => {
        const ry = y + 34 + i * 16;
        ctx.font = "500 11px 'Saira Semi Condensed', system-ui, sans-serif"; ctx.fillStyle = '#a2a9ab'; ctx.textAlign = 'left'; ctx.fillText(l, x, ry);
        ctx.font = "400 11px 'IBM Plex Mono', monospace"; ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.fillText(val, x + w, ry);
      });
    }
    ctx.globalAlpha = 1;
  }
  /** What is under the finger: a ship (if one is close), else a world. */
  /**
   * Everything a tap here could mean, likeliest first: worlds, then warships, then freighters, each by how near it is.
   * Your own ships parked together are one entry. Come in on a world until it fills the view and a ship under the
   * finger goes before the ground behind it.
   */
  function pickAll(x, y) {
    const out = [], docked = new Set(), under = new Set(); // (under: worlds under the finger, whose parked ships are drawn just above them)
    for (const v of views) {
      if (!v.on || v.show < 0.5) continue;
      const d = Math.hypot(v.sx - x, v.sy - y);
      if (d < Math.max(26, v.sr + 12)) { out.push({ hit: { body: v.b.id }, rank: v.sr > 40 ? 1 : 0, d }); under.add(v.b.id); }
    }
    for (const [id, q] of shipScreen) {
      const d = Math.hypot(q.x - x, q.y - y);
      if (d >= (under.has(q.at) ? 60 : Math.max(20, q.r))) continue;
      out.push({ hit: { ship: id }, rank: (q.civil ? 2.5 : 1.5) - (d < Math.max(16, q.r) ? 1 : 0) * (out.some((o) => o.hit.body != null && o.rank === 1) ? 1 : 0), d, park: q.park });
    }
    out.sort((a, b) => a.rank - b.rank || a.d - b.d);
    const list = out.filter((o) => { if (!o.park) return true; if (docked.has(o.park)) return false; docked.add(o.park); return true; }).map((o) => o.hit);
    if (!list.length && cometAtPx.on && Math.hypot(cometAtPx.x - x, cometAtPx.y - y) < 24) list.push({ comet: true });
    return list;
  }
  function pick(x, y, shipsFirst = true) {
    if (shipsFirst) return pickAll(x, y)[0] || null;
    let best = null, bestD = Infinity;
    for (const v of views) {
      if (!v.on || v.show < 0.5) continue;
      const d = Math.hypot(v.sx - x, v.sy - y);
      const r = Math.max(26, v.sr + 12);
      if (d < r && d < bestD) { bestD = d; best = { body: v.b.id }; }
    }
    return best;
  }
  /** Come in on the capital: with `play`, by way of a sunrise. */
  function open(game, home, play, map) {
    release(); keep.id = null; orbit.follow = home.id; orbit.slow = false; orbit.goalDist = null; intro = null;
    const p = posAt(game, home, game.time), g = home.parent !== null ? game.bodies[home.parent] : null, sunward = Math.atan2(-p.x, -p.z), wide = Math.min(1, window.innerWidth / window.innerHeight);
    orbit.target.set(p.x, p.y, p.z);
    // It ends as near as still shows the ships parked there.
    const fits = Math.max(home.size * (g ? 8 : 7), (parkRadius(home) * 1.2) / (Math.tan(THREE.MathUtils.degToRad(WIDE / 2)) * wide));
    let a, d, pol, drift = 0;
    if (g) { // a station: its giant fills the sky behind it
      const q = posAt(game, g, game.time), out = Math.atan2(p.x - q.x, p.z - q.z), side = Math.sin(sunward - out) >= 0 ? 1 : -1;
      a = [out + side * 1.5, out + side * 0.5]; pol = [1.35, 1.25]; d = [home.size * 5, fits];
    } else {
      // (as near as the edge of the world is still on the screen, with the star just behind that edge)
      const edge = Math.min(0.38, Math.atan(Math.tan(THREE.MathUtils.degToRad(WIDE / 2)) * wide) * 0.8);
      a = [sunward - Math.PI - edge * 0.88, sunward - Math.PI * 2 + 0.95]; pol = [1.5, 1.12]; d = [home.size / Math.sin(edge), fits];
      drift = -edge * 0.4;
    }
    glide = null; wide1 = play && map ? { id: home.id, dist: map } : null;
    if (play) intro = { id: home.id, t: 0, a, p: pol, d, drift };
    const k = play ? 0 : 1;
    orbit.az = a[k]; orbit.pol = pol[k]; orbit.dist = d[k];
  }
  /** Let the view go with the comet. */
  function followComet(zoom) { release(); watch = null; orbit.follow = null; orbit.ship = null; orbit.comet = true; orbit.slow = false; if (zoom) orbit.goalDist = comet.size * 9 * Math.max(1, (window.innerHeight / window.innerWidth) * 0.9); }
  function groundAt(x, y) {
    const ndc = new THREE.Vector3((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1, 0.5).unproject(camera);
    const ray = new THREE.Ray(camera.position, ndc.sub(camera.position).normalize());
    const ecliptic = new THREE.Plane(UP.clone(), -orbit.target.y);
    const hit = ray.intersectPlane(ecliptic, new THREE.Vector3());
    if (hit && hit.distanceTo(camera.position) < orbit.dist * 4) return hit;
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()), orbit.target);
    return ray.intersectPlane(plane, new THREE.Vector3());
  }
  // ---- The fight camera ----
  // Close behind one of your ships, looking past it at what it is fighting. A drag turns it by hand; when the ship
  // is lost it stays on the wreck a moment and then goes to the next of yours still fighting.
  const RECENT = 14;
  /** Ship `id` fired or was fired on. It keeps one enemy in view while that one is about; a shot at a torpedo names no enemy. */
  function inFight(id, now, foe, x, y, z) {
    const f = fights.get(id);
    if (!f) { fights.set(id, { t: now, foe: foe ?? null, ft: now, x, y, z }); return; }
    f.t = now;
    if (foe == null) return;
    if (f.foe === foe || f.foe === null || now - f.ft > 8) { f.foe = foe; f.ft = now; f.x = x; f.y = y; f.z = z; }
  }
  let lastNow = 0, plain = 0, ui0 = {}, shipPos = new Map();
  function fightOf(game, me, now) {
    let best = null, bt = now - RECENT;
    for (const s of game.ships) { if (s.owner !== me || s.st.civil) continue; const f = fights.get(s.id); if (f && f.t > bt) { bt = f.t; best = s.id; } }
    return best;
  }
  function watchFight(id) {
    orbit.follow = null; orbit.ship = id; orbit.vaz = orbit.vpol = 0;
    watch = { id, free: false, gone: null, t: 0, foe: null, dist: null };
  }
  const bodyScale = () => { const v = views[orbit.follow]; return v ? v.b.size : 1; };
  const fighting = (id) => { const f = fights.get(id); return !!f && lastNow - f.t < RECENT; };
  /** Sunlight thrown back by the nearest world: it lights the side of a ship turned to it. */
  function lightShips() {
    const w = nearWorld(orbit.target), u = shipLib.shine;
    if (!w || orbit.dist > 60) { u.at.value.w = 0; return; }
    const q = bodyPos[w.b.id], l = w.look, a = l.atmo || [0.6, 0.58, 0.55];
    u.at.value.set(q.x, q.y, q.z, w.b.size);
    u.color.value.setRGB(0.45 + a[0] * 0.45, 0.45 + a[1] * 0.45, 0.45 + a[2] * 0.45).multiplyScalar(l.kind === 0 ? 1 : l.kind === 3 ? 0.85 : 0.5);
  }
  function endWatch() { watch = null; }
  // ---- The ship camera ----
  // One ship, close, through a long lens so the world behind it looms. The camera finds the angle where the sun is on
  // the ship and the lit side of the world is behind it, holds that as they move, and moves on slowly when it is spoilt.
  // A drag takes over.
  const NARROW = 27, WIDE = 45, NEAR_SHIP = 3;
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3(), vD = new THREE.Vector3(), vE = new THREE.Vector3(), vLook = new THREE.Vector3();
  function watchShip(id, cut = false) {
    orbit.follow = null; orbit.ship = id; orbit.vaz = orbit.vpol = 0;
    watch = { id, view: true, cut, free: false, gone: null, t: 0, foe: null, dist: null, pick: null, wait: 0 };
  }
  /** Behind the menu: one ship after another, those with a sunlit world behind them first. */
  let showT = 0, shown = [];
  function showcase(game, dt) {
    showT -= dt;
    if (showT > 0 && watch && !watch.gone) return;
    const dir = new THREE.Vector3(), p = new THREE.Vector3();
    let best = null, bs = -Infinity;
    for (const s of game.ships) {
      if (s.st.civil || s.derelict || !shipPos.has(s.id)) continue;
      const m = shipPos.get(s.id); p.set(m.rx, m.ry, m.rz);
      const w = nearWorld(p);
      let k = -1;
      if (w) for (let i = -4; i <= 4; i++) k = Math.max(k, shot({ roll: i * 0.33, off: -0.09 }, p, heads.get(s.id) || UP, w, dir));
      k += (sunlit(p) - 1) * 2 + (CLASS_SCALE[s.cls] || 1) * 0.3 - (shown.includes(s.id) ? 0.8 : 0) - (shown[0] === s.id ? 3 : 0);
      if (k > bs) { bs = k; best = s; }
    }
    if (!best) return;
    shown = [best.id, ...shown].slice(0, 3);
    showT = 16;
    watchShip(best.id, true); watchK = plain = 1; // (a cut, not a flight)
  }
  /** The world that fills most of the sky from p, if one is near enough to matter. */
  function nearWorld(p) {
    let best = null, k = 0.06;
    for (const v of views) {
      if (v.b.kind !== 'planet' && v.b.kind !== 'moon') continue;
      const q = bodyPos[v.b.id], a = v.b.size / Math.max(v.b.size, Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z));
      if (a > k) { k = a; best = v; }
    }
    return best;
  }
  /** The way to look (camera to ship) for one candidate angle, into `out`, and how good a picture it makes. */
  function shot(c, p, h, w, out) {
    const sun = vA.copy(p).negate().normalize();
    let score = 0;
    if (w) {
      const q = bodyPos[w.b.id], P = vB.set(q.x - p.x, q.y - p.y, q.z - p.z), d = P.length(), rho = Math.asin(Math.min(0.99, w.b.size / d));
      P.divideScalar(d);
      const side = vC.crossVectors(P, UP).normalize(), up = vD.crossVectors(side, P).normalize();
      up.multiplyScalar(Math.cos(c.roll)).addScaledVector(side, Math.sin(c.roll)); // which way the world's edge lies
      const th = rho + c.off;
      out.copy(P).multiplyScalar(Math.cos(th)).addScaledVector(up, Math.sin(th));
      // How much sun the ground in the picture gets.
      let lit = 0;
      for (const k of [0.94, 0.75, 0.55]) {
        const b = d * Math.cos(rho * k), hit = b - Math.sqrt(Math.max(0, w.b.size ** 2 - (d * Math.sin(rho * k)) ** 2));
        vE.copy(P).multiplyScalar(Math.cos(rho * k) * hit).addScaledVector(up, Math.sin(rho * k) * hit).addScaledVector(P, -d);
        lit += Math.min(0.5, Math.max(0, vE.dot(sun) / w.b.size)) / 1.5;
      }
      score += lit * 1.6 - Math.abs(c.roll) * 0.12;
    } else {
      out.setFromSphericalCoords(1, c.pol, c.az).negate();
      score -= Math.abs(c.pol - 1.25) * 0.5;
    }
    const face = -out.dot(sun), along = out.dot(h);
    score += 1.1 * THREE.MathUtils.smoothstep(face, -0.35, 0.4) - 1.1 * Math.max(0, face - 0.6); // (sun from the side: it shows the shape)
    score -= 1.3 * Math.max(0, Math.abs(Math.abs(along) - 0.42) - 0.15) + (Math.abs(out.y) > 0.75 ? 1 : 0);
    return score;
  }
  function stepShip(game, s, now, dt, p) {
    const r = dmg.get(s.id), w = nearWorld(p), h = heads.get(s.id) || UP, look = vLook;
    const len = r ? r.len : SHIP_SCALE * (CLASS_SCALE[s.cls] || 1);
    const free = Math.min(H, ui0.panelTop || H) / H; // (how much of the height the panel leaves)
    watch.dist = Math.max(len * 1.35, (len * 1.1) / (2 * Math.tan(THREE.MathUtils.degToRad(NARROW / 2)) * Math.min(W / H, 1.5) * (W < H ? 0.95 : 0.7) * Math.min(1, free + 0.25)));
    // The distance follows the hull (its model may still be loading) and the panel until you zoom.
    if (!watch.zoomed && !watch.free) { if (watch.cut) orbit.dist = watch.dist; else orbit.goalDist = watch.dist; }
    if (watch.free) return;
    const wid = w ? w.b.id : -1, dir = new THREE.Vector3();
    watch.wait -= dt;
    if (watch.wait <= 0 || !watch.pick || watch.pick.w !== wid) {
      watch.wait = 1.5;
      let best = null, bs = -Infinity;
      if (w) for (let i = -4; i <= 4; i++) for (const off of [-0.17, -0.09, -0.02]) { const c = { roll: i * 0.33, off, w: wid }, k = shot(c, p, h, w, dir); if (k > bs) { bs = k; best = c; } }
      else for (let i = 0; i < 16; i++) for (const pol of [1.0, 1.25, 1.5]) { const c = { az: (i / 16) * Math.PI * 2, pol, w: wid }, k = shot(c, p, h, null, dir); if (k > bs) { bs = k; best = c; } }
      if (!watch.pick || watch.pick.w !== wid || bs > shot(watch.pick, p, h, w, dir) + 0.3) watch.pick = best;
    }
    shot(watch.pick, p, h, w, look);
    const az = Math.atan2(-look.x, -look.z), pol = Math.acos(THREE.MathUtils.clamp(-look.y, -1, 1));
    let da = (az - orbit.az) % (Math.PI * 2); if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
    // (quickly on arrival, then so slowly that a change of angle reads as a camera move)
    watch.age = (watch.age || 0) + dt;
    const k = watch.cut ? 1 : 1 - Math.exp(-dt * (watch.age < 2.5 ? 2.6 : 0.7));
    watch.cut = false;
    orbit.az += da * k; orbit.pol += (pol - orbit.pol) * k;
  }
  function stepWatch(game, me, now, dt, livePos) {
    const s = game.ships.find((x) => x.id === watch.id);
    if (s && watch.view) { stepShip(game, s, now, dt, livePos(s, new THREE.Vector3())); return; }
    if (!s || s.owner !== me) {
      orbit.ship = null;
      // (the wreck turns up a frame after the ship goes; one that leaves none is followed from where it was last seen)
      const wreck = dmg.wrecks.find((w) => w.id === watch.id), r = dmg.get(watch.id);
      if (wreck) watch.gone = wreck;
      else if (!watch.gone) watch.gone = r ? { at: r.at, off: r.body, p: r.p.clone(), v: r.v.clone(), t0: r.t } : { at: null, off: null, p: orbit.target.clone(), v: new THREE.Vector3(), t0: now };
      watch.t += dt;
      if (watch.t > 4) { const n = watch.view ? null : fightOf(game, me, now); if (n !== null) watchFight(n); else watch = null; }
      return;
    }
    const f = fights.get(s.id), r = dmg.get(s.id);
    if (f) {
      const T = f.foe != null ? game.ships.find((x) => x.id === f.foe) : null;
      const p = T ? livePos(T, tmp3) : tmp3.set(f.x, f.y, f.z);
      if (!watch.foe) watch.foe = p.clone(); else watch.foe.lerp(p, 1 - Math.exp(-dt * 1.2));
    }
    if (watch.dist === null) { watch.dist = (r ? r.len : SHIP_SCALE * (CLASS_SCALE[s.cls] || 1)) * 3.4 + 0.4 * FXK; orbit.goalDist = watch.dist; }
    if (watch.free || !watch.foe) return;
    // Behind the ship, a little above and to one side, so the enemy sits above it on screen.
    const d = tmp2.copy(watch.foe).sub(orbit.target);
    if (d.lengthSq() < 0.05) return;
    d.normalize();
    // (leaning to whichever side has the sun)
    const base = Math.atan2(-d.x, -d.z), T = orbit.target, lean = W < H ? 0.14 : 0.34;
    if (!watch.side) watch.side = -(Math.sin(base + 0.5) * T.x + Math.cos(base + 0.5) * T.z) > -(Math.sin(base - 0.5) * T.x + Math.cos(base - 0.5) * T.z) ? 1 : -1;
    const az = base + watch.side * lean, pol = THREE.MathUtils.clamp(Math.acos(THREE.MathUtils.clamp(-d.y, -1, 1)) - 0.13, 0.35, 2.6);
    let da = (az - orbit.az) % (Math.PI * 2); if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
    const k = 1 - Math.exp(-dt * (watch.settled ? 1.1 : 3));
    if (Math.abs(da) < 0.1) watch.settled = true;
    orbit.az += da * k; orbit.pol += (pol - orbit.pol) * k;
  }

  /** The player has taken the view: an opening under way stops here (after a zoom it still comes round to the day side). */
  function byHand(zoomed = false) {
    if (intro && zoomed) glide = { id: null, a: intro.a[1], p: intro.p[1], d: null };
    else if (glide && zoomed) glide.d = null;
    else glide = null;
    intro = null;
  }
  const release = () => { goalAz = null; orbit.comet = false; orbit.follow = null; orbit.ship = null; watch = null; };
  /** The world nearest to a place on the screen, if there is one about there (a pinch is not as exact as a tap). */
  function worldBy(x, y, reach = 110) {
    let best = null, m = reach;
    for (const v of views) { if (!v.on || v.show < 0.5) continue; const d = Math.max(0, Math.hypot(v.sx - x, v.sy - y) - v.sr); if (d < m) { m = d; best = v; } }
    return best;
  }
  /**
   * A pinch while the view holds on to something, but with the fingers on another world: go to that one instead. What is
   * picked stays picked. (It used to come in on the held one, reach its limit there, and seem stuck.)
   */
  function zoomHeld(x, y, factor) {
    if (factor < 1 && !watch) {
      const v = worldBy(x, y), at = orbit.follow !== null ? views[orbit.follow] : null, q = orbit.ship != null ? shipScreen.get(orbit.ship) : at ? { x: at.sx, y: at.sy } : null;
      const off = q ? Math.hypot(q.x - x, q.y - y) - (at ? at.sr : 0) : Infinity;
      if (v && v !== at && off > 90 && Math.hypot(v.sx - x, v.sy - y) - v.sr < off * 0.6) { release(); orbit.follow = v.b.id; wide1 = null; }
    }
    zoomBy(factor);
  }
  function zoomAt(x, y, factor, hold = true) {
    if (watch) { zoomBy(factor); return; }
    const near = factor < 1 ? worldBy(x, y) : null;
    if (near) {
      // Toward the world itself: the plane of the orbits can pass well above or below it, and the view stopped short there.
      release(); orbit.goalDist = null; wide1 = null; byHand(true);
      const next = THREE.MathUtils.clamp(orbit.dist * factor, near.b.size * 1.3 + 0.3, orbit.maxDist);
      orbit.target.lerp(near.g.position, 1 - Math.min(1, next / orbit.dist));
      orbit.dist = next;
      if (hold && orbit.dist < near.b.size * 40 + 20) orbit.follow = near.b.id; // (they move: hold on to it)
      return;
    }
    release(); orbit.goalDist = null; wide1 = null; byHand(true);
    const before = groundAt(x, y);
    const next = THREE.MathUtils.clamp(orbit.dist * factor, orbit.minDist, orbit.maxDist);
    const k = next / orbit.dist;
    orbit.dist = next;
    if (before) orbit.target.lerp(before, 1 - k);
  }
  function pan(dx, dy) {
    release(); wide1 = null;
    const perPx = (2 * orbit.dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / window.innerHeight;
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const fwd = new THREE.Vector3().crossVectors(UP, right).normalize();
    orbit.target.addScaledVector(right, -dx * perPx).addScaledVector(fwd, dy * perPx);
  }
  /** The nearer way to turn the view so that what is at p is lit from the side. */
  function sunSide(p) {
    const az = Math.atan2(-p.x, -p.z), a = az + 1.05, z = az - 1.05, turn = (x) => Math.abs(Math.atan2(Math.sin(x - orbit.az), Math.cos(x - orbit.az)));
    return turn(a) < turn(z) ? a : z;
  }
  function focus(game, id, zoom = true) {
    orbit.ship = null; orbit.follow = id; watch = null; if (zoom) orbit.slow = false;
    if (id === null || !zoom) return;
    // Near enough that the world fills the width of the screen, seen from the side the sun is on.
    const b = game.bodies[id], fit = Math.max(1.2, Math.min(2.1, H / W));
    orbit.goalDist = Math.max(orbit.minDist, b.size * 2.9 * fit + 0.8);
    goalAz = sunSide(bodyPos[id]);
  }
  /** The point a drag should turn around: the world under the cursor, else where the cursor meets the plane. */
  function pivotAt(x, y) {
    const h = pick(x, y, false);
    if (h) return views[h.body].g.position.clone();
    return groundAt(x, y) || orbit.target.clone();
  }
  /** Turn the view about what it is on. From then on the angle is yours: nothing turns it back. */
  function turn(daz, dpol) {
    byHand();
    goalAz = null;
    if (watch) { watch.free = true; orbit.goalDist = null; }
    orbit.az += daz; orbit.pol = THREE.MathUtils.clamp(orbit.pol + dpol, 0.12, Math.PI - 0.12);
  }
  /** Turn the view around a pivot (camera and look-at point both swing). */
  function rotateAround(pivot, daz, dpol) {
    byHand();
    if (watch) { turn(daz, dpol); return; }
    release(); orbit.goalDist = null;
    const off = new THREE.Vector3().subVectors(camera.position, orbit.target);
    const sph = new THREE.Spherical().setFromVector3(off);
    const pol = THREE.MathUtils.clamp(sph.phi + dpol, 0.15, Math.PI - 0.15);
    dpol = pol - sph.phi;
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    const q = new THREE.Quaternion().setFromAxisAngle(UP, daz).multiply(new THREE.Quaternion().setFromAxisAngle(right, dpol));
    const cam = camera.position.clone().sub(pivot).applyQuaternion(q).add(pivot);
    orbit.target.sub(pivot).applyQuaternion(q).add(pivot);
    sph.setFromVector3(cam.clone().sub(orbit.target));
    orbit.az = sph.theta; orbit.pol = sph.phi; orbit.dist = sph.radius;
  }
  function followShip(id, zoom = false) {
    if (watch && watch.view && !zoom && id !== watch.id) { watchShip(id); return; } // (looking at ships one by one)
    const first = wide1 && orbit.follow === wide1.id;
    orbit.slow = false; watch = null; orbit.follow = null; orbit.ship = id;
    if (first && !zoom && orbit.dist < wide1.dist) orbit.goalDist = wide1.dist; // (from the opening view: show where they could go)
    wide1 = null;
    if (zoom) { orbit.goalDist = NEAR_SHIP; const m = shipPos.get(id); if (m) goalAz = sunSide({ x: m.rx, z: m.rz }); } }
  const following = () => orbit.comet || orbit.follow !== null || orbit.ship != null;
  function zoomBy(factor) {
    wide1 = null; byHand(true);
    orbit.goalDist = null; goalAz = null;
    if (watch) watch.zoomed = watch.free = true;
    const next = THREE.MathUtils.clamp(orbit.dist * factor, orbit.minDist, orbit.maxDist);
    // Coming right in on a ship slides into the ship camera; backing well out of it returns to the map.
    if (!watch && orbit.ship != null && factor < 1 && next < 1.4) { watchShip(orbit.ship); watch.free = watch.zoomed = true; orbit.goalDist = null; orbit.dist = next; return; } // (at the angle you had)
    if (watch && watch.view && factor > 1 && watch.dist && next > watch.dist * 3) { const id = watch.id; watch = null; orbit.ship = id; }
    orbit.dist = next;
  }
  function zoomToward(x, y, factor) {
    if (following()) { zoomBy(factor); return; }
    const h = pick(x, y, false);
    orbit.goalDist = null;
    if (!h) { zoomAt(x, y, factor); return; }
    const p = views[h.body].g.position;
    const next = THREE.MathUtils.clamp(orbit.dist * factor, orbit.minDist, orbit.maxDist);
    orbit.target.lerp(p, 1 - next / orbit.dist);
    orbit.dist = next;
  }
  function screenOf(id) { const v = views[id]; return { x: v.sx, y: v.sy }; }
  function screenOfShip(id) { return shipScreen.get(id) || null; }
  /** The point on the plane of the orbits under a screen position (for plotting burns by hand). */
  function worldAt(x, y) { const p = groundAt(x, y); return p ? { x: p.x, y: p.y, z: p.z } : null; }

  function setQuality(q) { fineRelief.value = q === 'high' ? 1 : 0;
    quality = q;
    pixelRatio = maxPR();
    post.setSamples(4);
    post.setLevel(q);
    resize();
  }
  // Dynamic resolution: render fewer pixels if frames run slow, more again when there's room.
  let perfN = 0, perfAcc = 0, lastT = null, holdUntil = 0, trial = null, capped = false;
  function adapt(t) {
    if (lastT !== null) { const ft = t - lastT; if (ft > 0 && ft < 0.5) { perfAcc += ft; perfN++; } }
    lastT = t;
    if (perfN < 90) return;
    const avg = perfAcc / perfN;
    perfAcc = 0; perfN = 0;
    const max = maxPR();
    const min = max >= 1.5 ? Math.max(1.25, max * 0.8) : max * 0.9;
    if (trial) { if (avg > trial.avg * 0.9) { pixelRatio = trial.pr; capped = true; resize(); } trial = null; return; }
    if (!capped && avg > 1 / 45 && pixelRatio > min) { trial = { pr: pixelRatio, avg }; pixelRatio = Math.max(min, pixelRatio - 0.25); holdUntil = t + 20; resize(); }
    else if (avg < 1 / 57 && pixelRatio < max && t > holdUntil) { pixelRatio = Math.min(max, pixelRatio + 0.25); resize(); }
  }

  return { _debug: { intro: (s) => { if (intro) intro.t = s; }, fx, scene, renderer, camera, smooth, views: () => views, px: () => ({ dpr: window.devicePixelRatio, scale: dpr, plotW: plot.width, cssW: W, screenW: screen.width, innerW: window.innerWidth, vv: window.visualViewport ? window.visualViewport.scale : 1, gl: pixelRatio }) }, build, render, resize, setQuality, pick, pickAll, orbit, open, followComet, cometPos: comet.pos, zoomAt, zoomHeld, zoomBy, pan, focus, followShip, following, zoomToward, screenOf, screenOfShip, worldAt, pivotAt, turn, rotateAround, watchFight, endWatch, fighting, watchShip, get viewing() { return !!(watch && watch.view); }, get watching() { return watch ? watch.id : null; }, damage: dmg };
}

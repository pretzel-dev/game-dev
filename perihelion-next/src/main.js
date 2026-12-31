// Perihelion: interface, input, the game loop and multiplayer glue.
// Every player order goes through act(): applied directly in a solo game or on
// the host, sent to the host from a guest. The local player is `me`.
import '@fontsource/saira-semi-condensed/latin-400.css';
import '@fontsource/saira-semi-condensed/latin-500.css';
import '@fontsource/saira-semi-condensed/latin-600.css';
import '@fontsource/saira-semi-condensed/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './style.css';
import { cometAt, cometPath } from './comet.js';
import { icon, glyph } from './icons.js';
import * as S from './sim.js';
import { NEUTRAL, RULES, CLASSES, BUILDABLE, FACTIONS, FACTION_KEYS, TECH, TECH_KEYS, TECH_COST, TRAITS, AGENT, PROFILES } from './sim.js';
import { createAI, stepAI, LEVELS, LEVEL_KEYS } from './ai.js';
import { createView, playerColors, AMBER, INK, HOSTILE, NEUTRAL_COLOR, FACTION_COLORS } from './render.js';
import { hostRoom, joinRoom, MAX_SEATS, cleanName } from './net.js';
import * as saved from './save.js';
import * as faults from './faults.js';
import { SCENARIOS, SCENARIO_KEYS } from './scenarios.js';
import { STEPS, firstTarget } from './tutorial.js';
import { filmFor } from './film.js';
import { createFilm } from './filmview.js';
import * as C from './campaign.js';
import * as CUI from './campaignui.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Time is shown as a calendar: S.DAY game seconds to a day. Durations read in hours, days, months or years.
const mmss = (t) => {
  const d = t / S.DAY;
  if (d < 1) return `${Math.max(1, Math.round(d * 24))}h`;
  if (d < 100) return `${Math.round(d)}d`;
  const m = d / 30.4;
  return m < 24 ? `${m < 10 ? m.toFixed(1) : Math.round(m)}mo` : `${(d / 365).toFixed(1)}y`;
};
const dateOf = (t) => { const d = Math.floor(t / S.DAY); return `Year ${Math.floor(d / 365) + 1} \u00b7 Day ${(d % 365) + 1}`; };

// Panels redraw a few times a second. Swapping a button out from under a
// finger loses the tap, so a panel being pressed waits until the tap is done.
let pressed = null, pressedAt = 0;
const held = new Set();
const setHTML = (el, html) => {
  if (pressed && performance.now() - pressedAt < 1500 && el.contains(pressed)) { el._pending = html; held.add(el); return; }
  el._pending = undefined;
  if (el._html !== html) { el._html = html; morph(el, html); }
};
/** Replace only the top-level parts that changed, so a row of buttons survives a change in the numbers below it. */
function morph(el, html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  const next = [...tpl.content.childNodes], cur = [...el.childNodes];
  if (next.length !== cur.length) { el.innerHTML = html; return; }
  next.forEach((n, i) => {
    const c = cur[i];
    if (c.nodeType !== n.nodeType || (n.nodeType === 1 ? n.outerHTML !== c.outerHTML : n.textContent !== c.textContent)) el.replaceChild(n, c);
  });
}
const flush = () => { pressed = null; for (const el of held) { held.delete(el); if (el._pending !== undefined) setHTML(el, el._pending); } };
window.addEventListener('pointerdown', (e) => { pressed = e.target; pressedAt = performance.now(); }, true);
window.addEventListener('pointerup', () => setTimeout(flush, 300), true);
window.addEventListener('pointercancel', flush, true);

const prefs = (() => {
  const d = { faction: 'concord', rivals: 1, level: 'normal', sound: true, music: true, ui: 1, gfx: 'high', conquest: false, winBy: null, worlds: 'any', spread: 'any', powers: 'new', dev: false, name: '', done: {} };
  try { return { ...d, ...JSON.parse(localStorage.getItem('perihelion2') || '{}') }; } catch { return d; }
})();
const save = () => { try { localStorage.setItem('perihelion2', JSON.stringify(prefs)); } catch { /* private mode */ } };
const token = (() => {
  try { let t = localStorage.getItem('perihelion2-key'); if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('perihelion2-key', t); } return t; } catch { return ''; }
})();
document.documentElement.style.setProperty('--ui-mult', prefs.ui);

let audio = { unlock() {}, setEnabled() {}, setMusic() {}, hasMusic: false, setVolume() {}, update() {}, play() {} };
{
  const mods = import.meta.glob('./audio.js');
  if (mods['./audio.js']) mods['./audio.js']().then((m) => { audio = m.createAudio(); audio.setEnabled(prefs.sound); audio.setMusic(prefs.music); if (audio.hasMusic) titleNav(); }).catch(() => {});
}
const sfx = (type, o) => audio.play(type, o); // (the Sound switch is the audio module's: the music still listens for alarms)
window.addEventListener('pointerdown', () => audio.unlock(), { once: false, capture: true });
window.addEventListener('touchend', () => audio.unlock(), { capture: true }); // iOS counts the end of a touch, not the start, as the user's say-so

const q = new URLSearchParams(location.search);
const lowEnd = (navigator.deviceMemory && navigator.deviceMemory <= 4 && Math.min(screen.width, screen.height) < 500);
const gfx = () => q.get('gfx') || (prefs.gfx === 'low' ? 'low' : 'high');
faults.listen();
const view = createView($('scene'), $('plot'), {
  quality: gfx(),
  onSound: (type, pan, gain) => sfx(type, { pan, gain }),
});
view.resize();
window.addEventListener('resize', () => view.resize());

// ---- State --------------------------------------------------------------------
let tut = null; // the guided first game, while it runs
let game = null, ais = [], me = 0, mode = 'demo'; // demo | solo | host | guest
let keepOld = false; // the tutorial never replaces a saved game
let seats = [], saveT = 0; // who is playing, and seconds since the last save
let paused = false, warp = 1, room = null, scn = null, ended = false, netFx = [], lastSnap = 0, notesT = 0;
const filmSent = new Set(); // seats that have been sent the film of the finished match
const ui = { me: 0, sel: new Set(), selBody: null, target: null, targetShip: null, routes: null, routeKey: null, paths: new Map(), colors: [], fx: [], dev: false, plot: null, warp: 1, dragging: false, build: false, amode: 'match', plotMode: false };
const inGame = () => mode === 'solo' || mode === 'host' || mode === 'guest';
const live = () => inGame() && game && !ended;
const mine = (s) => s.owner === me;
const selShips = () => game.ships.filter((s) => ui.sel.has(s.id) && s.owner === me);

function start(g, opts = {}) {
  stopFilm(); filmSent.clear();
  game = g;
  inbound.clear(); inboundT = -99;
  me = opts.me ?? 0;
  mode = opts.mode || 'solo';
  scn = opts.scn || null;
  ais = [];
  saveT = 0; keepOld = !!opts.tutorial && saved.has();
  seats = opts.players || [];
  if (opts.ais) ais = opts.ais;
  else (opts.players || []).forEach((p, i) => { if (p.ai && mode !== 'guest') ais.push(createAI(game, i, p.ai, game.seed)); });
  ended = false; paused = false; warp = opts.warp || 1; netFx = [];
  ui.showcase = mode === 'demo';
  ui.me = me; ui.dev = mode === 'demo' || (prefs.dev && mode === 'solo');
  ui.colors = playerColors(game);
  document.documentElement.style.setProperty('--me', ui.colors[me] || INK);
  clearSel(); ui.selBody = null;
  for (const e of game.events) e.seen = true;
  view.build(game);
  const home = game.homes[me] || game.bodies.find((b) => b.owner === me) || game.bodies[0];
  if (mode === 'demo') { view.orbit.follow = null; view.orbit.target.set(0, 0, 0); view.orbit.dist = 1100; view.orbit.pol = 1.05; }
  else if (opts.look) { view.orbit.follow = null; view.orbit.ship = null; view.orbit.target.set(opts.look.x, 0, opts.look.z); view.orbit.dist = opts.look.dist; }
  else {
    const reach = Math.max(12, ...game.bodies.filter((b) => b.parent === home.id).map((b) => b.r), home.parent !== null ? home.r * 1.6 : 0);
    view.open(game, home, !opts.tutorial && game.time < 5, reach * 4.5);
    if (opts.tutorial) view.orbit.dist = reach * 5.5; // (the first steps are about the map)
  }
  ui.fight = null; $('fight').hidden = true;
  $('hud').hidden = mode === 'demo'; $('date').hidden = mode === 'demo';
  tut = null; ui.tutWorld = null; $('tutglow').textContent = '';
  if (opts.tutorial) startTutorial();
  $('title').hidden = mode !== 'demo';
  $('panel').hidden = true; $('sheet').hidden = true; $('strip').hidden = true;
  $('feed').innerHTML = '';
  $('brief').hidden = !scn && !(tut && !tut.free);
  window.__perihelion = { get audio() { return audio; }, game, view, ui, S, act, start, get me() { return me; } };
}
function demo() {
  const fs = [...S.POWERS[powersPref()]].sort(() => Math.random() - 0.5);
  const players = [{ faction: fs[0], ai: 'hard' }, { faction: fs[1], ai: 'hard' }];
  start(S.createGame({ seed: (Math.random() * 1e9) | 0, players }), { mode: 'demo', players, me: -2, warp: 3 });
}

// ---- Orders ---------------------------------------------------------------------
function act(cmd) {
  if (!live() || paused && mode !== 'solo') return;
  if (mode === 'guest') { room.send({ t: 'cmd', cmd }); return; }
  apply(me, cmd);
  if (tut && !tut.free) { tut.did.add(cmd.t === 'order' && !cmd.order ? 'stop' : cmd.t); syncTutorial(); }
}
/** A pass by the star, checked: only at a white dwarf, and only with sensible numbers. */
const starPass = (o) => (o.via === S.STAR && S.starOf(game).heat && o.pass && o.pass.q > 0 && o.pass.v > 0 ? { via: S.STAR, side: o.side < 0 ? -1 : 1, pass: { q: Math.min(120, Math.max(4, +o.pass.q)), v: Math.min(6, Math.max(0.3, +o.pass.v)) } } : {});
function apply(owner, c) {
  if (!game || !game.alive[owner]) return;
  const b = c.body != null ? game.bodies[c.body] : null;
  if (b && b.owner !== owner) return;
  const ids = Array.isArray(c.ids) ? c.ids.filter((x) => Number.isInteger(x)).slice(0, 20) : [];
  switch (c.t) {
    case 'order': {
      const o = c.order;
      if (o === null) return S.setOrder(game, owner, ids, null);
      if (!o || typeof o !== 'object') return;
      const profile = PROFILES[o.profile] ? o.profile : 'cruise';
      if (o.type === 'orbit' && game.bodies[o.body]) S.setOrder(game, owner, ids, { type: 'orbit', body: o.body, profile, loose: !!o.loose, shape: o.shape === 'column' ? 'column' : 'wedge', ...(game.bodies[o.via] && game.bodies[o.via].kind === 'planet' ? { via: o.via, side: o.side < 0 ? -1 : 1 } : {}), ...starPass(o) });
      else if (o.type === 'strike' && game.bodies[o.body]) S.setOrder(game, owner, ids, { type: 'strike', body: o.body, profile, loose: !!o.loose, shape: o.shape === 'column' ? 'column' : 'wedge' });
      else if (o.type === 'attack') { const T = S.shipById(game, o.ship); if (T && T.seen[owner]) S.setOrder(game, owner, ids, { type: 'attack', loose: !!o.loose, shape: o.shape === 'column' ? 'column' : 'wedge', ship: o.ship, mode: o.mode === 'pass' || o.mode === 'board' ? o.mode : 'match', d0: T.st.civil || S.crippled(T) ? 1.2 : 3, profile }); }
      else if (o.type === 'form') { const Ld = S.shipById(game, o.lead); if (Ld && Ld.owner === owner) S.setOrder(game, owner, ids, { type: 'form', lead: Ld.id }); }
      else if (o.type === 'burn') { const l = Math.hypot(o.x, o.y, o.z) || 1; S.setOrder(game, owner, ids, { type: 'burn', x: o.x / l, y: o.y / l, z: o.z / l, left: Math.min(60, Math.max(1, +o.left || 1)) }); }
      return;
    }
    case 'stance': return S.setStance(game, owner, ids, c.st || {});
    case 'perk': return S.choosePerk(game, owner, c.id, c.key);
    case 'refit': return S.refit(game, owner, c.id, c.key);
    case 'salvo': { const T = c.ship != null ? S.shipById(game, c.ship) : null; if (T && T.seen[owner]) S.salvo(game, owner, ids, { ship: T.id }); else if (game.bodies[c.at]) S.salvo(game, owner, ids, { body: c.at }); return; }
    case 'build': return b && S.buildStructure(game, b, c.type);
    case 'upgrade': { const x = b && S.structure(b, c.type, c.i ?? null); return x && S.upgrade(game, b, x); }
    case 'ship': return b && S.orderShip(game, b, c.cls);
    case 'cancel': return b && S.cancelShip(game, b, c.i);
    case 'demolish': return b && S.demolish(game, b, c.type, c.i ?? null);
    case 'mega': return b && S.startMega(game, b, c.key);
    case 'mstrike': { const w = game.bodies[c.at]; return w && S.fireStrike(game, owner, w); } // (the target is an enemy world: it travels as `at`, not `body`)
    case 'dark': return S.startBlackout(game, owner);
    case 'research': return S.research(game, owner, c.line, c.key);
    case 'agent': { const w = game.bodies[c.at]; return w && S.sendAgent(game, owner, w); }
    case 'train': return b && S.trainAgent(game, b);
    case 'guard': return b && S.guardWorld(game, b, !!c.on);
    case 'watch': { const w = game.bodies[c.at]; return w && S.watchWorld(game, owner, w, !!c.on); }
    case 'search': return b && S.startSearch(game, b);
    case 'arrest': return b && S.arrestAgent(game, b);
    case 'feed': return b && S.feedAgent(game, b, c.what === 'weak' || c.what === 'strong' ? c.what : null);
    case 'offer': return S.takeOffer(game, owner, c.id);
    case 'embargo': return S.setEmbargo(game, owner, !!c.on);
    case 'recall': { const w = game.bodies[c.at]; return w && S.recallAgent(game, owner, w); }
    case 'op': { const w = game.bodies[c.at]; return w && S.setAgentOp(game, owner, w, c.op); }
    case 'sabotage': { const w = game.bodies[c.at]; return w && S.sabotage(game, owner, w, ['yard', 'lab', 'plans'].includes(c.what) ? c.what : 'battery'); }
    case 'buy': { const w = game.bodies[c.at]; return w && S.buyWorld(game, owner, w); }
    default:
  }
}

// ---- Selection -------------------------------------------------------------------
/** Every ship flying with this one: its formation (leader and followers) and anything sent off with it. */
function fleetOf(s) {
  const root = s.order && s.order.type === 'form' ? S.shipById(game, s.order.lead) || s : s;
  return game.ships.filter((x) => mine(x) && !x.st.civil && x.at === null && (x === root || x === s || x.grp === root.grp || (x.order && x.order.type === 'form' && x.order.lead === root.id)));
}
function clearSel() { ui.armed = null; ui.refits = false; ui.struct = null; ui.sel = new Set(); ui.target = null; ui.targetShip = null; ui.routes = null; ui.routeKey = null; ui.comet = false; ui.build = false; ui.plotMode = false; ui.plot = null; }
function selectShips(list) { clearSel(); ui.selBody = null; for (const s of list) ui.sel.add(s.id); sfx('select'); }
/** The ways to catch a ship (time and fuel per drive), worked out again every few game seconds. */
function icptFor(ships, T) {
  const key = `${ships.map((x) => x.id)}:${T.id}`;
  if (ui.icptKey !== key || Math.abs(game.time - ui.icptT) > 4) { ui.icpt = S.intercepts(game, ships.map((x) => x.id), T.id); ui.icptKey = key; ui.icptT = game.time; }
  return ui.icpt;
}
/**
 * Mouse right-click: the order button. With ships selected it names the target (a world, another ship, or one of
 * your own to join) and the panel shows the courses with their time and fuel. Nothing leaves until a course is
 * pressed, so two fleets can be timed against the same target before either is sent.
 */
function rightClick(x, y) {
  if (!live()) return;
  if (!$('sheet').hidden) { $('sheet').hidden = true; sfx('close'); return; }
  if (!ui.sel.size) return;
  const ships = selShips();
  // What can be a target there: not the ships being ordered, nor where they already are.
  const all = view.pickAll(x, y), list = all.filter((h) => {
    if (h.body != null) return !ships.every((k) => k.at === h.body);
    const T = h.ship != null && S.shipById(game, h.ship);
    return !!T && !(mine(T) && !T.st.civil && (ui.sel.has(T.id) || (T.at !== null && ships.every((k) => k.at === T.at))));
  });
  const i = list.findIndex((h) => (h.body != null ? ui.target === h.body : ui.targetShip === h.ship)), hit = list[(i + 1) % (list.length || 1)] || null; // (again: the next thing there)
  if (hit && hit.ship != null) {
    const T = S.shipById(game, hit.ship);
    if (T) { ui.targetShip = T.id; ui.target = null; ui.routes = null; ui.sentKey = null; sfx('tap'); refreshUI(); return; }
  }
  if (hit) { setTarget(hit.body); refreshUI(); return; }
  if (!all.length) { ui.target = null; ui.targetShip = null; ui.routes = null; sfx('close'); refreshUI(); }
}
/** Mouse left-click: only ever selects (a world, a ship, or nothing). Shift-click adds or drops one of your ships. */
function clickSelect(hit, double) {
  if (hit && hit.ship != null) {
    const s = S.shipById(game, hit.ship);
    if (!s) return;
    if (mine(s) && !s.st.civil) {
      if (shiftDown && ui.sel.size) { if (!ui.sel.has(s.id)) ui.sel.add(s.id); else if (ui.sel.size > 1) ui.sel.delete(s.id); ui.routes = null; ui.routeKey = null; ui.target = null; ui.targetShip = null; sfx('tap'); return; }
      if (ui.sel.has(s.id) && ui.sel.size > 1) selectShips([s]);
      else selectShips(s.at !== null ? game.ships.filter((x) => mine(x) && !x.st.civil && x.at === s.at) : fleetOf(s));
      if (double) view.watchShip(s.id); else view.followShip(s.id);
      return;
    }
    clearSel(); ui.selBody = null; ui.targetShip = s.id; sfx('tap'); if (double) view.followShip(s.id, true);
    return;
  }
  if (hit && hit.comet) { pickComet(double); return; }
  if (hit && hit.body != null) { clearSel(); ui.selBody = hit.body; sfx('select'); view.focus(game, hit.body, double); return; }
  if (ui.target != null || ui.targetShip != null) { ui.target = null; ui.targetShip = null; ui.routes = null; return; }
  clearSel(); ui.selBody = null;
}
/** The comet is only to look at: its readout, and a second tap flies in on it. */
function pickComet(double) { const b = S.cometOf(game); if (b) { clearSel(); ui.selBody = b.id; sfx('select'); view.focus(game, b.id, double); return; } const again = ui.comet; clearSel(); ui.selBody = null; ui.comet = true; view.followComet(double || again); sfx('select'); }
function setTarget(bodyId) { ui.target = bodyId; ui.targetShip = null; ui.routeKey = null; ui.sentKey = null; refreshRoutes(); sfx('tap'); }
function refreshRoutes() {
  if (ui.target == null || !ui.sel.size) { ui.routes = null; return; }
  // Past a white dwarf the search is long: look afresh when the trip changes or now and then, else only check the pass found before.
  const key = `${[...ui.sel]}:${ui.target}`, same = ui.starKey === key && ui.starPass !== undefined && Math.abs(game.time - ui.starT) < (ui.starPass ? 60 : 24);
  ui.routes = S.routes(game, [...ui.sel], ui.target, same ? ui.starPass : undefined).filter((r) => r.reach);
  const st = ui.routes.find((r) => r.key === 'star');
  if (!same) { ui.starKey = key; ui.starT = game.time; }
  ui.starPass = st ? { side: st.side, pass: st.pass } : same && ui.starPass ? undefined : null;
}
function tap(hit, double) {
  if (!live()) return;
  // Clicking the map closes the research or income sheet.
  if (!$('sheet').hidden) { $('sheet').hidden = true; sfx('close'); return; }
  if (!touchInput) { clickSelect(hit, double); return; } // (a mouse selects with the left button and orders with the right)
  if (hit && hit.ship != null) {
    const s = S.shipById(game, hit.ship);
    if (!s) return;
    if (mine(s) && !s.st.civil && ui.sel.size && !ui.sel.has(s.id) && !(s.at !== null && selShips().every((x) => x.at === s.at))) { ui.targetShip = s.id; ui.target = null; ui.routes = null; sfx('tap'); }
    else if (mine(s) && !s.st.civil) {
      if (ui.sel.has(s.id) && ui.sel.size > 1) selectShips([s]);
      else selectShips(s.at !== null ? game.ships.filter((x) => mine(x) && !x.st.civil && x.at === s.at) : fleetOf(s));
      if (double) view.watchShip(s.id); else view.followShip(s.id);
    } else if (mine(s)) { clearSel(); ui.selBody = null; ui.targetShip = s.id; sfx('tap'); view.followShip(s.id, double); }
    else {
      ui.targetShip = s.id; ui.target = null; ui.routes = null; if (!ui.sel.size) ui.selBody = null; sfx('tap'); if (double) view.followShip(s.id, true);
    }
    return;
  }
  if (hit && hit.comet) { pickComet(double); return; }
  if (hit && hit.body != null) {
    const b = game.bodies[hit.body];
    const ships = selShips();
    if (double) view.focus(game, b.id, true);
    if (ships.length && !ships.every((s) => s.at === b.id)) { setTarget(b.id); return; }
    clearSel(); ui.selBody = b.id; sfx('select');
    if (!double) view.focus(game, b.id, false);
    return;
  }
  if (ui.target != null || ui.targetShip != null) { ui.target = null; ui.targetShip = null; ui.routes = null; return; }
  clearSel(); ui.selBody = null;
}

// ---- The strip (what is selected) ---------------------------------------------------
const bar = (v) => `style="--v:${Math.round(Math.max(0, Math.min(1, v)) * 25) * 4}%"`;
const SYSTEMS = ['drive', 'reactor', 'weapons', 'sensors'];
const SYS_NAME = { drive: 'Drive', reactor: 'Reactor', weapons: 'Weapons', sensors: 'Sensors' };
function chip(s, on = true) {
  const hurt = SYSTEMS.some((k) => s.out[k] > 0);
  return `<button class="chip ${on ? 'on' : ''}" data-a="chip" data-v="${s.id}" title="${esc(s.name)}">${glyph(s.cls, ui.colors[s.owner])}<em>${esc(s.name)}</em><small>${CLASSES[s.cls].name}</small><span class="bars"><i class="${s.hull < s.st.hull * 0.35 ? 'low' : ''}" ${bar(s.hull / s.st.hull)}></i><i class="f" ${bar(s.dv / s.st.dv)}></i></span>${hurt ? '<span class="dmg"></span>' : ''}${S.rankOf(s) ? `<span class="rk">${'<i></i>'.repeat(S.rankOf(s))}</span>` : ''}${S.perkChoice(s) ? '<span class="new"></span>' : ''}</button>`;
}
const L = (ic, word) => `${ic}<em>${word}</em>`;
const ROUTE_NAME = { hard: 'Hard burn', cruise: 'Cruise', dark: 'Dark', sling: 'Slingshot', star: 'Star pass' };
const ROUTE_ICON = { star: 'pass' };
const MODE_NAME = { match: 'Match', pass: 'Pass', board: 'Board' };
// What a button does: a few plain words, and the numbers as stats. Shown in the bar when the button is picked
// (touch: first tap shows it, second does it) and as the tooltip for a mouse. Nothing else on screen explains.
const HINT = {
  'go:hard': 'Fastest. Easy to see.',
  'go:cruise': 'Uses less fuel.',
  'go:dark': 'Slowest. Hard to see.',
  'go:sling': 'Round a planet to save fuel.',
  'go:star': 'Close past the star. Fast for the fuel it uses.',
  strike: 'Fly past and shoot the battery.',
  pass: 'Fly past at speed and shoot.',
  match: 'Pull alongside and fight.',
  board: 'Pull alongside and take the ship.',
  salvo: 'Fire all torpedoes. Needs the target inside the dashed ring.',
  music: 'Turns the music on or off.',
  faults: 'Copies what went wrong, to paste into a message.',
  cancel: 'Stop building this ship.',
  join: 'Fly to this ship and stay with it.',
  pick: 'Select this ship.',
  fleet: 'Select these ships.',
  follow: 'See this ship close up.',
  torps: 'Ships fire torpedoes when they can.',
  fire: 'Ships shoot when they can.',
  evade: 'Harder to hit. Uses fuel.',
  plot: 'Drag from the ship.',
  cut: 'Stop the drive.',
  retreat: 'Go to your nearest world.',
  demolish: 'Remove this.',
  yard: 'Builds, repairs and rearms ships.',
  mine: 'Earns credits.',
  refinery: 'Earns credits. Refuels ships faster.',
  battery: 'Shoots enemy ships in orbit.',
  habitat: 'Raises your ship limit.',
  lab: 'Speeds up research.',
  exchange: 'Earns credits.',
  array: 'Shows ships over a very large area. Can watch one world a level.',
  agency: 'Trains agents. One place for an agent a level.',
  train: 'Train a new agent here.',
  guard: 'An agent stays here and finds others.',
  watch: 'Turn a sensor array on this world. Shows what is really there.',
  depot: 'Refuels ships faster. Rearms torpedoes.',
  'ship:corvette': 'Small and fast. Hard to see.',
  'ship:frigate': 'All-round warship.',
  'ship:escort': 'Shoots down torpedoes near it.',
  'ship:battleship': 'Big guns. Heavy armour. Slow.',
  'ship:tender': 'Refuels and rearms ships next to it.',
  agent: 'Shows this world and the ships near it.',
  recall: 'Bring the agent back.',
  search: 'Look for an agent on this world.',
  arrest: 'Remove the agent.',
  'feed:': 'It reports what is here.',
  'feed:weak': 'It reports no ships and no battery.',
  'feed:strong': 'It reports a fleet here.',
  embargo: 'Others refuel at half speed. You stop earning from it.',
  signals: 'What others read from these ships.',
  flag: 'A contact looks like a trader. These ships hold fire.',
  lie: 'Others read a different destination.',
  'ship:decoy': 'Looks like a warship from far away. No weapons.',
  buy: 'This world joins you.',
  'sab:battery': 'Turns the battery off.',
  'sab:lab': 'Sets back its research.',
  'sab:plans': 'Copies research into your own project.',
  'sab:yard': 'Delays the ship being built.',
  'op:steal': 'Takes part of this world\'s income.',
  'op:incite': 'This world yields faster.',
  'op:watch': 'Gets ready for sabotage.',
  'op:low': 'Does nothing. Traces fade.',
  'formation:wedge': 'Side by side behind the leader.',
  'formation:column': 'One behind another.',
  'formation:loose': 'Each ship at its own speed.',
};
const PERK = Object.fromEntries(S.PERKS.flat().map((p) => [p.key, p]));
const PERK_ICON = { marksman: 'fire', helm: 'evade', engineer: 'wrench', navigator: 'fuel', loader: 'salvo', marines: 'flag' };
const REFIT_ICON = { plating: 'shield', coils: 'weapons', rack: 'torp', mounts: 'fire', tanks: 'fuel', baffles: 'dark' };
/** What the rails go for: the hull, or one system. */
const AIM_HINT = { hull: 'Rails do full damage.', drive: 'Stops it running. Fewer hits, less damage.', weapons: 'Stops it shooting. Fewer hits, less damage.', reactor: 'Stops it. Then you can board it. Fewer hits, less damage.' };
const aimRow = (ships) => {
  const guns = ships.filter((s) => s.st.rails.length);
  if (!guns.length) return '';
  const cur = guns.every((s) => (s.aim || 'hull') === (guns[0].aim || 'hull')) ? guns[0].aim || 'hull' : null;
  return `<div class="segl"><i>Aim</i><div class="seg">${S.AIMS.map((k) => `<button class="${k === cur ? 'on' : ''}" data-a="aim" data-v="${k}" title="${esc(AIM_HINT[k])}">${k === 'hull' ? 'Hull' : SYS_NAME[k]}</button>`).join('')}</div></div>`;
};
const SHAPE = { wedge: 'Wedge', column: 'Column', loose: 'Off' };
/** A selection's formation: each fleet keeps its own (stored on the ships). */
const shapeOf = (ships) => (ships[0] && ships[0].shape) || 'wedge';
const num = (x) => (Math.round(x * 10) / 10).toString();
const perDay = (x) => { const v = Math.abs(x) * S.DAY; return v >= 10 ? Math.round(v).toString() : num(v); };
const rate = (x) => `${x < 0 ? '−' : '+'}${perDay(x)}/d`;
/** One stat: a dim label and its value. */
const stat = (label, value, cls = '', attr = '') => `<span class="st ${cls}" ${attr}><i>${label}</i>${value}</span>`;
// Real units, for the curious. The calendar makes a living world's year about 365 days, so its orbit is about 1 AU.
let auGame = null, auU = 278;
const AU_KM = 1.496e8, SEC = 86400 / S.DAY; // real seconds in a game second
function au() {
  if (auGame !== game) { auGame = game; const b = game.bodies.find((x) => x.parent === null && x.kind === 'planet' && x.r && x.period); auU = S.starOf(game).vast ? 48000 : b ? b.r * ((365 * S.DAY) / b.period) ** (2 / 3) : 278; }
  return auU;
}
const kms = (v) => (v * AU_KM) / au() / SEC;
const gee = (a) => (a * AU_KM * 1000) / au() / SEC ** 2 / 9.81;
const speedTxt = (v) => { const k = kms(v); return `${k < 10 ? k.toFixed(2) : k < 100 ? k.toFixed(1) : Math.round(k)} km/s`; };
const geeTxt = (a) => { const g = gee(a); return g <= 0 ? '0 g' : `${g < 0.1 ? g.toFixed(3) : g.toFixed(2)} g`; };
const distTxt = (d) => { const a = d / au(); return a >= 0.1 ? `${a.toFixed(2)} AU` : `${((a * AU_KM) / 1e6).toFixed(1)} Mkm`; };
/** When a ship of yours gets where it is going: worked out by flying the rest of its course, so it stays true as it slows down. */
const etaOf = (s) => ui.eta?.get(s.order?.type === 'form' ? s.order.lead : s.id) || null;
const thrustOf = (s) => (s.tx != null ? Math.hypot(s.tx, s.ty, s.tz) : s.burn ? s.st.accel : 0);
const dayTxt = (t) => `Day ${Math.floor(t / S.DAY) % 365 + 1}`;
/** A gauge on the name plate: a small label, the value, and eight segments when there is a fraction to show. */
function gauge(label, value, f = null, cls = '') {
  const n = f == null ? -1 : Math.max(0, Math.min(8, Math.round(f * 8)));
  return `<span class="gg ${cls}"><i>${label}</i><b>${value}</b>${n < 0 ? '' : `<s>${Array.from({ length: 8 }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</s>`}</span>`;
}
/** The name plate at the top of the panel: the name, a line under it, a few gauges and the close button. */
const plate = (name, sub, color, gauges = '') => `<div class="head"><span class="nm"><b${color ? ` style="color:${color}"` : ''}>${name}</b><small>${sub}</small></span>${gauges}<button class="x" data-a="clear">${icon('close')}</button></div>`;
// What the big button says once a button is picked.
const VERB = { perk: 'Choose', refit: 'Refit', build: 'Build', ship: 'Build', go: 'Send', chase: 'Send', upgrade: 'Upgrade', demolish: 'Remove', cancel: 'Cancel', buy: 'Buy', train: 'Train', guard: 'OK', watch: 'OK', agent: 'Send', recall: 'Recall', search: 'Search', arrest: 'Arrest', embargo: 'OK', join: 'Join', retreat: 'Retreat', cut: 'Stop', salvo: 'Fire', board: 'Board', mega: 'Start', mstrike: 'Fire', dark: 'Go dark', strike: 'Attack', sab: 'Do it', op: 'Do it' };
/** What a structure gives on this world at a level, as [label, value] pairs. */
function structStats(type, b, level = 1) {
  const K = (k) => S.knows(game, me, k), t = b.trait, R = RULES.structures[type];
  switch (type) {
    case 'mine': return [['Income', rate(R.income * level * (t === 'seam' ? 2 : 1) * (K('deepmine') ? 1.5 : 1))]];
    case 'refinery': return [['Income', rate(R.income * level * (t === 'deut' ? 1.5 : 1))], ['Refuel', '×3']];
    case 'exchange': return [['Income', rate(R.income * level)]];
    case 'habitat': return [['Ships', `+${level * (t === 'garden' ? 2 : 1) * (K('arcology') ? 2 : 1)}`]];
    case 'lab': return [['Research', `+${level * (t === 'archive' ? 100 : 50)}%`]];
    case 'battery': return [['Strength', RULES.batteryHp * level * (t === 'fortress' ? 2 : 1) * (b.home ? 2 : 1)], ['Guns', level + (b.home ? 1 : 0)]];
    case 'yard': return level > 1 || t === 'hulk' ? [['Build speed', `+${(level > 1 ? 50 : 0) + (t === 'hulk' ? 50 : 0)}%`]] : [];
    case 'array': return [['Reach', distTxt(S.arrayReach(game, b, level))], ['Watches', level]];
    case 'agency': return [['Agents', `+${level}`]];
    case 'depot': return [['Refuel', '×3'], ['Torpedoes', 'rearmed']];
    default: return [];
  }
}
function shipStats(cls) {
  const st = S.statsFor(game, me, cls), C = CLASSES[cls];
  const b = ui.selBody != null ? game.bodies[ui.selBody] : null;
  return [['Hull', st.hull], st.rails.length ? ['Rails', st.rails.length] : null, st.mag ? ['Torpedoes', st.mag] : null, C.stores ? ['Spares', C.stores] : null, ['Defence', st.pdc], ['Thrust', Math.round(st.accel * 1000)], ['Fuel', Math.round(st.dv)], ['Build', mmss(S.shipTime(game, me, cls, b))], ['Upkeep', `${perDay(RULES.upkeep[cls])}/d`], S.placesOf(cls) > 1 ? ['Fleet places', S.placesOf(cls)] : null].filter(Boolean);
}
/** A world's megaproject, or the ones it could start. */
function megaRow(b) {
  const m = b.mega;
  if (m) {
    const nm = S.megaName(game, b.owner, m.key);
    let small = 'Done', bar = '';
    if (!m.done) { small = mmss(Math.ceil(m.left / S.megaSpeed(game, b.owner) / 8) * 8); bar = `<span class="prog" style="width:${Math.round((1 - m.left / m.total) * 20) * 5}%"></span>`; }
    else if (m.key === 'ark') small = mmss(Math.ceil(m.hold / 8) * 8);
    else if (m.key === 'strike') { const rd = game.strikeReady[b.owner] - game.time; small = game.strikes.some((k) => k.owner === b.owner) ? 'Fired' : rd > 0 ? mmss(Math.ceil(rd / 8) * 8) : 'Ready'; }
    let h = `<div class="row">${tile('megaInfo', m.key, L(icon('star'), nm), small, 'mega', bar)}`;
    if (m.done && m.key === 'blackout') { const why = S.cantBlackout(game, me), bl = game.blackout[me]; h += tile('dark', '', L(icon('dark'), 'Go dark'), why === 'On' ? mmss(Math.ceil((bl.until - game.time) / 8) * 8) : why === 'Not ready' ? mmss(Math.ceil((bl.ready - game.time) / 8) * 8) : 'Ready', why === 'On' ? 'on' : why ? 'no' : ''); }
    return h + '</div>';
  }
  const keys = S.MEGA_KEYS.filter((k) => { const w = S.cantMega(game, b, k); return !w || w === 'Not enough credits'; });
  if (!keys.length) return '';
  return `<div class="row">${keys.map((k) => tile('mega', k, L(icon('star'), S.megaName(game, me, k)), S.MEGA[k].cost, `mega ${S.cantMega(game, b, k) ? 'no' : ''}`)).join('')}</div>`;
}
// Structure buttons carry "type.index" so two of a kind on one world stay apart.
const stype = (v) => String(v).split('.')[0];
const sidx = (v) => { const i = String(v).split('.')[1]; return i == null ? null : +i; };
const sref = (b, v) => S.structure(b, stype(v), sidx(v));
/** A picked button: a line of plain words and its numbers. */
function infoOf(a, v) {
  const b = ui.selBody != null && game ? game.bodies[ui.selBody] : null;
  const speed = b && S.buildSpeed ? S.buildSpeed(game, me, b) : 1;
  if (a === 'trait') return { text: TRAITS[v]?.text || '', stats: [] };
  if (a === 'build' && b) return { text: HINT[v], stats: [...structStats(v, b, 1), ['Build', mmss(RULES.structures[v].time / speed)]] };
  if (a === 'upgrade' && b) { const t = stype(v), lv = (sref(b, v)?.level || 1) + 1; return { text: `${RULES.structures[t].name} level ${lv}`, stats: [...structStats(t, b, lv), ['Build', mmss(RULES.structures[t].time / speed)]] }; }
  if (a === 'demolish' && b) { const x = sref(b, v); return { text: HINT.demolish, stats: x ? [['Refund', S.scrapValue(x)], ['Takes', mmss(RULES.scrapTime)]] : [] }; }
  if (a === 'struct' && b) { const x = sref(b, v), t = stype(v); return { text: '', stats: x ? [[RULES.structures[t].name, RULES.structures[t].maxLevel > 1 ? `level ${x.level}` : ''], ...structStats(t, b, x.level)] : [] }; }
  if (a === 'ship') return { text: HINT[`ship:${v}`], stats: shipStats(v) };
  if (a === 'mega' || a === 'megaInfo') { const M = S.MEGA[v]; return { text: M.text, stats: a === 'mega' ? [['Cost', M.cost], ['Build', mmss(M.time / S.megaSpeed(game, me))]] : [] }; }
  if (a === 'mstrike') return { text: 'Fire at this capital.', stats: [['Flight', mmss(S.MEGA.strike.flight)], ['Reload', mmss(S.MEGA.strike.cooldown)]] };
  if (a === 'dark') return { text: 'Hide all your ships.', stats: [['Lasts', mmss(S.MEGA.blackout.last)], ['Recharge', mmss(S.MEGA.blackout.cooldown)]] };
  if (a === 'cancel' && b) { const q = b.queue[+v]; return { text: HINT.cancel, stats: q ? [['Refund', Math.round(S.shipCost(game, me, q.cls) * 0.8)]] : [] }; }
  if (a === 'board') { const T = S.shipById(game, +v); return { text: HINT.board, stats: T ? [['Chance', `${Math.round(S.boardChance(T, selShips()) * 100)}%`]] : [] }; }
  if (a === 'agent') { const x = S.freeAgents(game, me)[0]; return { text: HINT.agent, stats: [...(x ? [['Agent', x.name], ['Rank', AGENT_RANK[S.agentRank(x)]]] : []), ['Goes by', 'courier']] }; }
  if (a === 'train') return { text: HINT.train, stats: [['Cost', AGENT.cost], ['Takes', mmss(AGENT.train)]] };
  if (a === 'guard') return { text: b && S.guardOf(game, b) ? 'Free this agent.' : HINT.guard, stats: [] };
  if (a === 'watch') return { text: b && S.watchOn(game, me, b) ? 'Stop watching.' : HINT.watch, stats: b && S.watchOn(game, me, b) ? [] : [['Ready in', mmss(RULES.arraySwing)]] };
  if (a === 'search') return { text: HINT.search, stats: [['Takes', mmss(AGENT.searchTime)]] };
  if (a === 'sab' && b) {
    const ag = S.agentAt(game, me, b), n = Math.max(1, ag ? S.readiness(ag) : 1);
    return { text: HINT[`sab:${v}`], stats: [['Job', JOB[n]], v === 'battery' ? ['Off for', mmss(AGENT.quiet[n - 1])] : v === 'lab' ? ['Lost', `${n * 20}%`] : v === 'plans' ? ['Gain', `${Math.round(n * AGENT.plans * 100)}%`] : n === 3 ? ['Ship', 'lost'] : ['Delay', mmss(AGENT.stall[n - 1])], ['Traces', `+${20 + 10 * n}%`]] };
  }
  if (a === 'op' && v === 'steal') return { text: HINT['op:steal'], stats: [['Share', `${Math.round(AGENT.skim * 100)}%`]] };
  if (a === 'op' && v === 'incite') return { text: HINT['op:incite'], stats: [['Yield', '×2']] };
  if (a === 'aim') return { text: AIM_HINT[v], stats: [] };
  if (a === 'perk') return { text: PERK[v].text, stats: [] };
  if (a === 'refit') { const s = selShips()[0]; return { text: S.REFITS[v].text, stats: s ? [['Cost', S.refitCost(game, s)], ['Takes', mmss(S.REFIT_TIME)], ...(s.mod ? [['Replaces', S.REFITS[s.mod].name]] : [])] : [] }; }
  if (a === 'refits') return { text: ui.refits ? 'One module a ship.' : '', stats: [] };
  if (a === 'formation') return { text: HINT[`formation:${shapeOf(selShips())}`], stats: [] };
  if (a === 'go') { const r = (ui.routes || []).find((x) => x.key === v); return { text: HINT[`go:${v}`], stats: r ? [...(r.scorch >= 1 ? [['Heat', `\u2212${Math.ceil(r.scorch / 5) * 5} hull`]] : []), ...(S.flareWithin(game, r.time) ? [['Flare', 'on the way']] : [])] : [] }; }
  if (a === 'chase') return { text: HINT[`go:${v}`], stats: [] };
  if (a === 'amode') return { text: HINT[v], stats: [] };
  return { text: HINT[`${a}:${v}`] || HINT[a] || '', stats: [] };
}
const statsHTML = (list) => (list.length ? `<div class="sts">${list.map(([l, x]) => stat(l, x)).join('')}</div>` : '');
const infoHTML = (i) => `${i.text ? `<p>${esc(i.text)}</p>` : ''}${statsHTML(i.stats)}`;
/** The same as plain text, for a mouse tooltip. */
function hintOf(a, v) { const i = infoOf(a, v); return [i.text, ...i.stats.map(([l, x]) => `${l} ${x}`)].filter(Boolean).join(' · '); }
// Buttons that spend something or cannot be undone ask for a second tap. The rest act at once.
const TWO_STEP = new Set(['chase', 'mega', 'mstrike', 'dark', 'go', 'strike', 'pass', 'match', 'board', 'salvo', 'join', 'retreat', 'cut', 'build', 'ship', 'upgrade', 'demolish', 'agent', 'train', 'guard', 'watch', 'recall', 'search', 'arrest', 'embargo', 'buy', 'sab', 'op', 'cancel', 'perk', 'refit']);
let touchInput = false;
let shiftDown = false;
window.addEventListener('pointerdown', (e) => { touchInput = e.pointerType !== 'mouse'; shiftDown = e.shiftKey; }, true);
const tile = (a, v, ic, small, cls = '', extra = '') => `<button class="tile ${cls} ${ui.armed === `${a}:${v}` && ui.armedLabel ? 'arm' : ''}" title="${esc(hintOf(a, v))}" data-a="${a}" data-v="${v}">${ic}${small ? `<small>${small}</small>` : ''}${extra}</button>`;
/** The bar when no button is picked: the stats of what is selected. Stats only, no sentences. */
function selStats() {
  const ships = selShips(), out = [];
  if (ships.length === 1) {
    const s = ships[0];
    if (s.st.mag) out.push(stat('Torpedoes', `${s.torps}/${s.st.mag}`));
    if (s.st.stores) out.push(stat('Spares', `${Math.floor(s.stores)}/${s.st.stores}`));
    out.push(stat('Upkeep', `${perDay(RULES.upkeep[s.cls])}/d`));
    for (const k of SYSTEMS) if (s.out[k] > 0) out.push(stat(SYS_NAME[k], 'out', 'bad'));
    const wait = (s.ready || 0) - game.time;
    if (s.at !== null && wait > 0) out.push(stat(s.pending || s.pend !== undefined ? 'Leaves in' : 'Ready in', mmss(Math.ceil(wait / 4) * 4)));
  } else if (ships.length) {
    const mag = ships.reduce((n, s) => n + s.st.mag, 0);
    out.push(stat('Upkeep', `${perDay(ships.reduce((n, s) => n + RULES.upkeep[s.cls], 0))}/d`));
    const down = ships.filter((s) => SYSTEMS.some((k) => s.out[k] > 0)).length;
    if (down) out.push(stat('Systems out', `${down} ship${down > 1 ? 's' : ''}`, 'bad'));
    const wait = Math.max(...ships.map((s) => (s.at !== null ? (s.ready || 0) - game.time : 0)));
    if (wait > 0) out.push(stat(ships.some((s) => s.pending || s.pend !== undefined) ? 'Leaves in' : 'Ready in', mmss(Math.ceil(wait / 4) * 4)));
  } else if (ui.selBody != null) {
    const b = game.bodies[ui.selBody], bm = S.batteryMax(b);
    out.push(...newsStats(S.surpriseAt(game, b)));
    if (b.kind === 'comet') { out.push(...cometStats(b)); return `<div class="sts">${out.join('')}</div>`; }
    if (b.owner === me && b.blockaded) out.push(stat('Income', 'blockaded', 'bad'));
    else if (b.owner === me && (b.stun || 0) > game.time) out.push(stat('Income', 'stopped', 'bad'));
    if (b.mega && b.owner !== me) out.push(b.mega.done ? stat(S.megaName(game, b.owner, b.mega.key), b.mega.key === 'ark' ? `leaves in ${mmss(Math.ceil(b.mega.hold / 8) * 8)}` : 'done') : stat(S.megaName(game, b.owner, b.mega.key), `${Math.floor((1 - b.mega.left / b.mega.total) * 10) * 10}%`));
    if (b.owner === me && !b.home) out.push(stat('Waiting', Math.round(b.stock / 5) * 5));
    if (S.isBeacon(game, b)) out.push(stat('Beacon', '+1/d'));
    if (bm) out.push(stat('Guns', S.batteryGuns(b)));
    if (b.owner !== me && b.home) out.push(stat('Ships needed', S.CAPITAL_SHIPS));
    if (b.trait) out.push(`<button class="st gold" data-a="trait" data-v="${b.trait}">${icon('star')}${TRAITS[b.trait].name}</button>`);
  } else if (ui.targetShip != null) {
    const T = S.shipById(game, ui.targetShip);
    if (T && T.ev && T.ev !== 'convoy') out.push(...newsStats(S.surpriseShip(game, T)));
    else if (T && T.st.civil && T.cargo != null && (T.owner === me || T.owner < 0)) out.push(stat('Cargo', Math.round(T.cargo)));
  }
  return out.length ? `<div class="sts">${out.join('')}</div>` : '';
}
function stripHTML() {
  if (!live()) return '';
  const ships = selShips();
  if (ships.length) {
    const one = ships.length === 1 ? ships[0] : null;
    const fuelF = Math.min(...ships.map((s) => s.dv / s.st.dv)), mag = ships.reduce((n, s) => n + s.st.mag, 0), torps = ships.reduce((n, s) => n + s.torps, 0);
    const gg = (one ? gauge('Hull', `${Math.min(one.st.hull, Math.round(one.hull / 5) * 5)}/${one.st.hull}`, one.hull / one.st.hull, one.hull < one.st.hull * 0.35 ? 'bad' : '') : '')
      + gauge('Fuel', `${Math.round(fuelF * 20) * 5}%`, fuelF) + (!one && mag ? gauge('Torp', `${torps}/${mag}`, torps / mag, 'acc') : '');
    let h = plate(one ? esc(one.name) : `${ships.length} ships`, one ? [CLASSES[one.cls].name, RANKS[S.rankOf(one)]].filter(Boolean).join(' · ') : SHAPE[shapeOf(ships)], '', gg);
    // The fleet's squares, then (dim) your other warships in the same place: tap one to add it; hold a lit one to drop it.
    const others = game.ships.filter((x) => mine(x) && !x.st.civil && !ui.sel.has(x.id) && ships.some((s) => (s.at !== null ? x.at === s.at : x.at === null && x.grp != null && x.grp === s.grp)));
    if (ships.length > 1 || others.length) h += `<div class="row ships ${ships.length + others.length > 6 ? 'many' : ''}">${ships.map((s) => chip(s)).join('')}${others.map((s) => chip(s, false)).join('')}</div>`;
    if (one && ui.target == null && ui.targetShip == null) {
      const about = [...(one.perks || []).map((k) => PERK[k].name)], pc = S.perkChoice(one);
      if (about.length || one.mod || one.kills || one.refit) h += `<div class="sts">${one.kills ? stat('Kills', one.kills) : ''}${about.length ? stat('Crew', about.join(', ')) : ''}${one.mod ? stat('Module', S.REFITS[one.mod].name) : ''}${one.refit ? stat('Refit', `${S.REFITS[one.refit.key].name} ${mmss(Math.ceil(one.refit.left / 4) * 4)}`) : ''}</div>`;
      if (pc) h += `<div class="segl"><i>Pick one</i><div class="row">${pc.map((p) => tile('perk', p.key, L(icon(PERK_ICON[p.key]), p.name), '', 'wide')).join('')}</div></div>`;
    }
    if (ui.targetShip != null || (ui.target == null && ships.some((s) => ui.fighting && ui.fighting(s.id)))) { const T = ui.targetShip != null ? S.shipById(game, ui.targetShip) : null; if (!T || (T.owner !== me && !T.st.civil && !T.derelict)) h += aimRow(ships); }
    if (ui.target != null) {
      const b = game.bodies[ui.target];
      const tank = Math.min(...ships.map((s) => s.dv));
      h += '<div class="row g4">';
      const full = Math.min(...ships.map((x) => x.st.dv));
      for (const r of ui.routes || []) {
        const over = r.dv > tank;
        h += tile('go', r.key, L(icon(ROUTE_ICON[r.key] || r.key), ROUTE_NAME[r.key]), `${mmss(Math.round(r.time / 5) * 5)} · <b class="${over ? 'bad' : ''}">${Math.round((r.dv / Math.max(0.01, full)) * 20) * 5}%</b>`, `wide ${over ? 'no' : ''} ${ui.sentKey === `${ui.target}:${r.key}` ? 'on' : ''}`);
      }
      if (b.owner !== me && S.batteryMax(b) > 0 && b.bhp > 0) h += tile('strike', b.id, L(icon('strike'), 'Firing pass'), '', 'wide');
      if (!(ui.routes || []).length) h += `<span class="hint">No course</span>`;
      h += '</div>';
    } else if (ui.targetShip != null) {
      const T = S.shipById(game, ui.targetShip);
      if (T && T.owner === me && !T.st.civil) {
        h += `<div class="sub">${icon('match')} ${esc(T.name)}</div><div class="row">${tile('join', T.id, L(icon('match'), 'Join'), '', 'wide')}${tile('pick', T.id, L(icon('check'), 'Select'), '', 'wide')}</div>`;
      } else if (T && (ui.dev || T.seen[me])) {
        const known = T.seen[me] === 2;
        // What to do when there (a setting: joined buttons, one lit), then the courses (the order: time and fuel, press to go).
        const modes = ['match', 'pass', ...(known && T.owner >= 0 && !T.st.civil ? ['board'] : [])];
        if (!modes.includes(ui.amode)) ui.amode = 'match';
        h += `<div class="seg">${modes.map((m) => `<button class="${ui.amode === m ? 'on' : ''}" data-a="amode" data-v="${m}" title="${esc(HINT[m])}">${MODE_NAME[m]}</button>`).join('')}</div><div class="row g4">`;
        const full = Math.min(...ships.map((x) => x.st.dv)), tank = Math.min(...ships.map((x) => x.dv));
        for (const r of icptFor(ships, T)) h += tile('chase', r.key, L(icon(r.key), ROUTE_NAME[r.key]), r.reach ? `${mmss(Math.round(r.time / 5) * 5)} · <b class="${r.dv > tank ? 'bad' : ''}">${Math.round((r.dv / Math.max(0.01, full)) * 20) * 5}%</b>` : '? · ?', `wide ${r.reach && r.dv > tank ? 'no' : ''} ${ui.sentKey === `${T.id}:${r.key}` ? 'on' : ''}`);
        if (ships.some((x) => x.torps > 0)) h += tile('salvo', T.id, L(icon('salvo'), 'Salvo'), '', `wide ${ships.some((x) => x.torps > 0 && S.salvoDist(game, x, { ship: T.id }) <= RULES.torpRange) && !S.unguided(game, T, me) ? '' : 'no'}`);
        h += '</div>';
      } else ui.targetShip = null;
    } else {
      const all = (k) => ships.every((s) => s[k]);
      const dock = one && one.at !== null ? game.bodies[one.at] : null;
      const yard = dock && dock.owner === me && S.has(dock, 'yard') && !one.refit;
      if (yard && ui.refits) {
        // The modules take the place of the orders while you choose one.
        return `${h}<div class="row g4">${S.REFIT_KEYS.filter((k) => S.cantRefit(game, one, k) !== 'Not for this ship').map((k) => tile('refit', k, L(icon(REFIT_ICON[k]), S.REFITS[k].name), one.mod === k ? 'Fitted' : S.refitCost(game, one), `wide ${one.mod === k ? 'on' : S.cantRefit(game, one, k) ? 'no' : ''}`)).join('')}${tile('refits', '', L(icon('back'), 'Back'), '')}</div>`;
      }
      if (ui.signals && S.cunning(game, me)) return `${h}<div class="row g4">${tile('flag', '', L(icon('flag'), 'Disguise'), all('flag') ? 'On' : 'Off', all('flag') ? 'on' : '')}${tile('lie', '', L(icon('match'), 'Feint'), all('lie') ? 'On' : 'Off', all('lie') ? 'on' : '')}${tile('signals', '', L(icon('back'), 'Back'), '')}</div>`;
      h += '<div class="row g4">';
      if (ships.some((s) => s.st.tubes)) h += tile('torps', '', L(icon('torp'), 'Torpedoes'), all('torpsFree') ? 'Free' : 'Held', all('torpsFree') ? 'on' : '');
      h += tile('fire', '', L(icon('fire'), 'Guns'), all('fireFree') ? 'Free' : 'Held', all('fireFree') ? 'on' : '');
      h += tile('evade', '', L(icon('evade'), 'Evade'), all('evade') ? 'On' : 'Off', all('evade') ? 'on' : '');
      const watching = view.watching != null; // (the fight camera keeps the panel to one row of orders)
      if (view.viewing) return h.slice(0, h.lastIndexOf('<div class="row g4">')); // (the ship camera: only the name plate)
      if (watching) return h + tile('retreat', '', L(icon('retreat'), 'Retreat'), '') + '</div>';
      h += tile('plot', '', L(icon('plot'), 'Plot burn'), '', ui.plotMode ? 'on' : '');
      if (ships.some((s) => s.order)) h += tile('cut', '', L(icon('cut'), 'Stop'), '');
      h += tile('retreat', '', L(icon('retreat'), 'Retreat'), '');
      if (ships.length > 1) h += tile('formation', '', L(icon('match'), 'Formation'), SHAPE[shapeOf(ships)], shapeOf(ships) === 'loose' ? '' : 'on');
      if (S.cunning(game, me)) h += tile('signals', '', L(icon('contact'), 'Signals'), ships.some((s) => s.flag || s.lie) ? 'False' : 'True', ships.some((s) => s.flag || s.lie) ? 'on' : '');
      h += tile('follow', '', L(icon('focus'), 'View'), '');
      if (yard) h += tile('refits', '', L(icon('wrench'), 'Refit'), one.mod ? S.REFITS[one.mod].name : '', ui.refits ? 'on' : '');
      h += '</div>';
    }
    return h;
  }
  if (ui.targetShip != null) {
    const T = S.shipById(game, ui.targetShip);
    if (!T || !(ui.dev || T.seen[me])) { ui.targetShip = null; return ''; }
    if (T.ev === 'rock') { const x = S.surpriseShip(game, T), w = x && game.bodies[x.at]; return `${plate('Rock', T.missed ? 'Pushed off' : w ? `On course for ${esc(w.name)}` : '', AMBER)}${T.missed ? '' : '<div class="sub">Get a warship beside it to push it off.</div>'}`; }
    if (T.ev === 'liner') return `${plate(esc(T.name), 'Adrift', AMBER)}<div class="sub">Get a warship beside it to take the passengers.</div>`;
    if (T.ev === 'raider') return plate('Raider', CLASSES[T.cls].name, HOSTILE, gauge('Hull', Math.round(T.hull), T.hull / T.st.hull));
    if (T.st.civil) return freighterHTML(T);
    if (S.looksLike(T, me) === NEUTRAL && !T.derelict) return `${plate('Freighter', 'Independent', AMBER, gauge('Speed', speedTxt(Math.round(Math.hypot(T.vx, T.vy, T.vz) * 20) / 20)))}${seenHTML(T)}`;
    if (T.derelict) return `${plate(esc(T.name), `Derelict ${CLASSES[T.cls].name.toLowerCase()}`, '')}<div class="sub">No power. Match it to board. It joins your fleet.</div>`;
    const bound = T.owner !== me && (S.knows(game, me, 'signals') || S.megaOf(game, me, 'ansible')) ? (T.dest ?? S.shownDest(game, T)) : null;
    const tg = gauge('Speed', speedTxt(Math.round(Math.hypot(T.vx, T.vy, T.vz) * 20) / 20));
    if (bound != null && T.seen[me] === 2) return `${plate(esc(T.name), CLASSES[T.cls].name, ui.colors[T.owner], tg)}<div class="sub">${icon('arrived')} Bound for ${esc(game.bodies[bound].name)}</div>`;
    const known = T.seen[me] === 2 || ui.dev;
    return plate(known ? esc(T.name) : 'Contact', known ? CLASSES[T.cls].name : 'Unidentified', known ? ui.colors[T.owner] : AMBER, tg) + seenHTML(T);
  }
  if (ui.selBody != null) {
    const b = game.bodies[ui.selBody];
    const own = b.owner === me;
    const who = b.owner === NEUTRAL ? 'Independent' : game.names[b.owner];
    const bm = S.batteryMax(b);
    const inc = own && !b.blockaded && !((b.stun || 0) > game.time) ? S.incomeOf(b, game) * S.haulBonus(game, b) : null;
    const gg = (inc != null ? gauge('Income', rate(inc).replace('/d', '')) : '') + (bm ? gauge('Battery', `${Math.round(hpOf(b) / 10) * 10}`, hpOf(b) / bm, hpOf(b) <= 0 ? 'bad' : '') : '');
    if (b.kind === 'comet') return plate(esc(b.name), 'Comet', '', gauge('Ice', `${Math.ceil((b.ice / S.COMET.ice) * 20) * 5}%`, b.ice / S.COMET.ice));
    let h = plate(esc(b.name), `${b.home ? 'Capital' : b.giant ? 'Gas giant' : b.kind} · ${own ? 'Yours' : esc(who)}`, b.owner === NEUTRAL ? '' : ui.colors[b.owner], gg);
    const here = game.ships.filter((s) => s.at === b.id && mine(s) && !s.st.civil);
    // Your world: tabs for what is built, the shipyard and the ships in orbit.
    let tab = 'base';
    if (own) {
      const tabs = [['base', 'Buildings'], ...(S.has(b, 'yard') ? [['yard', b.queue.length ? `Shipyard ${b.queue.length}` : 'Shipyard']] : []), ...(S.has(b, 'agency') ? [['spies', 'Agents']] : []), ...(here.length ? [['orbit', `In orbit ${here.length}`]] : [])];
      if (ui.wtabFor !== b.id) { ui.wtabFor = b.id; ui.wtab = 'base'; }
      if (!tabs.some((x) => x[0] === ui.wtab)) ui.wtab = 'base';
      tab = ui.wtab;
      if (tabs.length > 1) h += `<div class="tabs">${tabs.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-a="wtab" data-v="${k}">${n}</button>`).join('')}</div>`;
    }
    if (!own) {
      if (b.home && b.owner >= 0 && S.megaOf(game, me, 'strike')) { const why = S.cantStrike(game, me, b), rd = game.strikeReady[me] - game.time; h += `<div class="row">${tile('mstrike', b.id, L(icon('fire'), S.megaName(game, me, 'strike')), why === 'Not ready' ? mmss(Math.ceil(rd / 8) * 8) : why ? '' : 'Ready', why ? 'no' : '')}</div>`; }
      const ag = S.agentAt(game, me, b), eye = S.watchOn(game, me, b);
      if (eye && !(ag && ag.at <= game.time && b.owner !== NEUTRAL)) h += reportHTML(S.scan(game, me, b), eye);
      if (ag && ag.at > game.time) h += `<div class="sub">${icon('agent')} Agent on the way<span class="num">${mmss(Math.max(5, Math.ceil((ag.eta - game.time) / 5) * 5))}</span></div>`;
      else if (ag && b.owner !== NEUTRAL) h += agentHTML(b, ag);
      else if (ag) {
        h += '<div class="row">';
        if (b.owner === NEUTRAL) h += tile('buy', b.id, L(icon('credits'), 'Buy'), S.worldPrice(game, b), S.cantBuyWorld(game, me, b) ? 'no' : '');
        else {
          if (S.knows(game, me, 'sabot')) h += tile('sab', 'battery', L(icon('battery'), 'Sabotage'), AGENT.opCost, S.cantSabotage(game, me, b, 'battery') ? 'no' : '') + tile('sab', 'yard', L(icon('yard'), 'Stall yard'), AGENT.opCost, S.cantSabotage(game, me, b, 'yard') ? 'no' : '');
          if (S.knows(game, me, 'rings')) h += tile('op', ag.op === 'steal' ? 'watch' : 'steal', L(icon('credits'), 'Steal'), '', ag.op === 'steal' ? 'on' : '');
          if (S.knows(game, me, 'fifth')) h += tile('op', ag.op === 'incite' ? 'watch' : 'incite', L(icon('flag'), 'Incite'), '', ag.op === 'incite' ? 'on' : '');
        }
        h += watchTile(b) + tile('recall', b.id, L(icon('agent'), 'Recall'), '') + '</div>';
        if (b.owner !== NEUTRAL && b.queue && b.queue.length) h += `<div class="sts">${stat('Building', b.queue.map((q) => CLASSES[q.cls].name).join(' '))}</div>`;
      } else {
        const t = (S.agentCap(game, me) || game.spies[me].length ? tile('agent', b.id, L(icon('agent'), 'Send agent'), '', S.cantSendAgent(game, me, b) ? 'no' : '') : '') + watchTile(b);
        if (t) h += `<div class="row">${t}</div>`;
      }
    }
    if (own && tab === 'base') {
      h += spyHTML(b);
      const slots = S.slotsOf(b);
      h += '<div class="row">';
      const boost = b.trait ? TRAITS[b.trait].boost : null;
      for (const [si, x] of b.structures.entries()) {
        const S0 = RULES.structures[x.type], sv = `${x.type}.${si}`;
        h += tile('struct', sv, L(icon(x.type), S0.name), x.scrap ? 'Removing' : '', `${ui.struct === sv ? 'on' : ''} ${boost === x.type ? 'boost' : ''} ${x.scrap ? 'no' : ''}`, `${S0.maxLevel > 1 ? `<span class="lv">${x.level > 3 ? 'IV' : 'I'.repeat(x.level)}</span>` : ''}${x.scrap ? `<span class="prog" style="width:${Math.round((1 - x.scrap / RULES.scrapTime) * 20) * 5}%"></span>` : x.left > 0 ? `<span class="prog" style="width:${Math.round((1 - x.left / x.total) * 20) * 5}%"></span>` : ''}`);
      }
      for (let i = b.structures.length; i < slots; i++) h += tile('slot', '', L(icon('add'), 'Build'), '', `empty ${ui.build ? 'on' : ''}`);
      h += '</div>';
      const px = ui.struct ? sref(b, ui.struct) : null;
      if (px && !px.scrap) {
        const S0 = RULES.structures[px.type], can = S.working(px) && !(px.left > 0) && px.level < S0.maxLevel;
        h += `<div class="row">${can ? tile('upgrade', ui.struct, L(icon('up'), 'Upgrade'), S.upgradeCost(px), S.cantUpgrade(game, b, px) ? 'no' : '') : ''}${tile('demolish', ui.struct, L(icon('close'), 'Remove'), `+${S.scrapValue(px)}`, S.cantDemolish(game, b, px.type, sidx(ui.struct)) ? 'no' : '')}</div>`;
      } else if (!px) ui.struct = null;
      if (b.home && S.facOf(game, me).tap) { const E = game.embargo?.[me], w = (E?.ready || 0) - game.time; h += `<div class="row">${tile('embargo', '', L(icon('fuel'), 'Hold fuel'), w > 0 ? mmss(Math.ceil(w / 8) * 8) : E?.on ? 'On' : 'Off', `${E?.on ? 'on' : ''} ${w > 0 ? 'no' : ''}`)}</div>`; }
      h += megaRow(b);
      if (ui.build) {
        h += '<div class="row">';
        for (const type in RULES.structures) {
          const why = S.cantBuild(game, b, type);
          if (why && why !== 'Not enough credits') continue;
          h += tile('build', type, L(icon(type), RULES.structures[type].name), RULES.structures[type].cost, `${why ? 'no' : ''} ${boost === type ? 'boost' : ''}`);
        }
        h += '</div>';
      }
    }
    if (own && tab === 'spies') {
      const t = b.train;
      h += `<div class="row">${tile('train', '', L(icon('add'), 'Train agent'), t ? mmss(Math.ceil(t.left / 8) * 8) : AGENT.cost, `${t ? 'on' : S.cantTrain(game, b) ? 'no' : ''}`, t ? `<span class="prog" style="width:${Math.round((1 - t.left / t.total) * 20) * 5}%"></span>` : '')}${guardTile(b)}</div>`;
    }
    if (own && tab === 'yard') {
      {
        h += '<div class="row">';
        for (const cls of BUILDABLE) {
          const why = S.cantOrderShip(game, b, cls);
          if (why && why.startsWith('Needs') && cls === 'battleship' && !S.knows(game, me, 'spinal')) { h += tile('none', '', L(glyph(cls, DIMC), CLASSES[cls].name), 'research', 'no'); continue; }
          h += tile('ship', cls, L(glyph(cls, ui.colors[me]), CLASSES[cls].name), S.shipCost(game, me, cls), why ? 'no' : '').replace('<button', `<button title="${CLASSES[cls].name}"`);
        }
        h += '</div>';
        if (b.queue.length) h += `<div class="row">${b.queue.map((qq, i) => tile('cancel', i, L(glyph(qq.cls, AMBER), CLASSES[qq.cls].name), i < S.slipsOf(b) ? mmss(Math.ceil(qq.left / 5) * 5) : '', 'on', i < S.slipsOf(b) ? `<span class="prog" style="width:${Math.round((1 - qq.left / qq.total) * 20) * 5}%"></span>` : '')).join('')}</div>`;
      }
    } else if (!own && b.structures.length) {
      h += `<div class="sub">${b.structures.filter(S.working).map((x) => RULES.structures[x.type].name).join(' \u00b7 ')}</div>`;
    }
    if (here.length && (!own || tab === 'orbit')) h += `<div class="row ships ${here.length > 5 ? 'many' : ''}">${here.map((s) => chip(s, false)).join('')}${tile('fleet', b.id, L(icon('check'), 'Select all'), '')}</div>`;
    return h;
  }
  return '';
}
/** How old the last sighting of a far contact is. */
const seenHTML = (T) => { const old = T.old ?? (T.fix && T.fix[me] ? game.time - T.fix[me].t : 0); return old > 4 ? `<div class="sts">${stat('Last seen', `${mmss(Math.floor(old / 8) * 8)} ago`)}</div>` : ''; };
const DIMC = '#7f8688';
/** A battery's strength as you know it: what your agent there says, if you have one. */
const hpOf = (b) => { const R = S.reportOn(game, me, b); return R ? R.bhp : b.bhp; };
const AGENT_RANK = ['New', 'Trained', 'Expert'];
/** What is known of another power's world: from an array turned on it, or from an agent. */
const reportHTML = (R, eye) => (R ? `<div class="sts">${stat('Ships', R.ships)}${R.building.length ? stat('Building', R.building.map((c) => CLASSES[c].name).join(' ')) : ''}</div>` : `<div class="sub">${icon('array')} Array turning<span class="num">${mmss(Math.max(1, Math.ceil(((eye.at - game.time)) / 4) * 4))}</span></div>`);
const watchTile = (b) => { if (!game.bodies.some((w) => w.owner === me && S.has(w, 'array'))) return ''; const on = S.watchOn(game, me, b); return tile('watch', b.id, L(icon('array'), 'Watch'), on ? 'On' : '', on ? 'on' : S.cantWatch(game, me, b) ? 'no' : ''); };
const guardTile = (b) => { const g = S.guardOf(game, b); return tile('guard', b.id, L(icon('shield'), 'Guard'), g ? g.name : '', g ? 'on' : S.cantGuard(game, b) ? 'no' : ''); };
const JOB = ['None', 'Small', 'Medium', 'Large'];
/** Your agent on a world of another power: what it reports, what it is ready for, and its standing work. */
function agentHTML(b, ag) {
  const eye = S.watchOn(game, me, b), R = S.reportOn(game, me, b), n = S.readiness(ag), next = AGENT.ready[n], pc = Math.min(99, Math.round((ag.trace || 0) * 20) * 5);
  let h = `<div class="sub">${icon('agent')} ${esc(ag.name || 'Agent')}<span class="num">${AGENT_RANK[S.agentRank(ag)]}</span></div>${reportHTML(R, eye)}`;
  h += `<div class="sts">${stat('Job ready', JOB[n])}${next ? stat(`${JOB[n + 1]} in`, ag.op === 'low' ? 'paused' : mmss(Math.ceil((next - (ag.prep || 0)) / (ag.op === 'watch' ? 1 : 0.4) / 8) * 8)) : ''}${stat('Traces', `${pc}%`, pc >= 50 ? 'bad' : '')}</div>`;
  const ops = [['watch', 'Prepare'], ['low', 'Lie low'], ...(S.knows(game, me, 'rings') ? [['steal', 'Steal']] : []), ...(S.knows(game, me, 'fifth') ? [['incite', 'Incite']] : [])];
  h += `<div class="seg">${ops.map(([k, t]) => `<button class="${ag.op === k ? 'on' : ''}" data-a="op" data-v="${k}" title="${esc(HINT[`op:${k}`])}">${t}</button>`).join('')}</div><div class="row">`;
  if (S.knows(game, me, 'sabot')) for (const [k, ic, t] of [['battery', 'battery', 'Cut battery'], ['yard', 'yard', 'Stall yard'], ['lab', 'lab', 'Hit lab']]) {
    if (k === 'lab' && !b.home && !S.has(b, 'lab')) continue;
    h += tile('sab', k, L(icon(ic), t), S.sabotageCost(ag), S.cantSabotage(game, me, b, k) ? 'no' : '');
  }
  if (S.knows(game, me, 'rings') && (b.home || S.has(b, 'lab'))) h += tile('sab', 'plans', L(icon('book'), 'Copy plans'), S.sabotageCost(ag), S.cantSabotage(game, me, b, 'plans') ? 'no' : '');
  return `${h}${watchTile(b)}${tile('recall', b.id, L(icon('agent'), 'Recall'), '')}</div>`;
}
/** An agent of someone else's on a world of yours: signs of it, a search, and what to do with one that is found. */
function spyHTML(b) {
  const a = S.foundAgent(game, b);
  if (a) return `<div class="sub">${icon('agent')} Agent found<span class="num">${esc(game.names[a.owner])}</span></div><div class="segl"><i>It reports</i><div class="seg">${[['', 'Truth'], ['weak', 'Weak'], ['strong', 'Strong']].map(([k, t]) => `<button class="${(a.fed || '') === k ? 'on' : ''}" data-a="feed" data-v="${k}" title="${esc(HINT[`feed:${k}`])}">${t}</button>`).join('')}</div></div><div class="row">${tile('arrest', b.id, L(icon('agent'), 'Arrest'), '')}</div>`;
  const signs = b.hint ?? S.suspicious(game, b);
  const guard = S.has(b, 'agency') ? '' : S.guardOf(game, b) || S.freeAgents(game, me).length ? guardTile(b) : '';
  if (!signs && !(b.search > 0) && !S.knows(game, me, 'counter')) return guard ? `<div class="row">${guard}</div>` : '';
  return `${signs ? `<div class="sub">${icon('agent')} Signs of an agent</div>` : ''}<div class="row">${tile('search', b.id, L(icon('contact'), 'Search'), b.search > 0 ? mmss(Math.ceil(b.search / 5) * 5) : AGENT.search, S.cantSearch(game, b) ? 'no' : '')}${guard}</div>`;
}

const RANKS = ['', 'Seasoned', 'Veteran', 'Elite'];
/** A freighter, in a few words: whose, where from, where to, what she carries, when she's due. */
function freighterHTML(T) {
  const to = T.order && T.order.body != null ? game.bodies[T.order.body].name : '', from = T.src != null && game.bodies[T.src] ? game.bodies[T.src].name : '';
  if (T.courier != null && T.owner === me) return `${plate('Courier', 'Yours', ui.colors[me])}<div class="sub">${icon('agent')} ${esc(game.bodies[T.courier].name)}<span class="num">${etaOf(T) ? mmss(Math.max(8, Math.ceil((etaOf(T) - game.time) / 8) * 8)) : ''}</span></div>`;
  let h = plate(T.owner < 0 ? 'Convoy' : T.courier != null && T.seen[me] === 2 ? 'Courier' : 'Freighter', T.owner < 0 ? 'Independent' : esc(game.names[T.owner]), T.owner < 0 ? AMBER : ui.colors[T.owner], T.cargo != null && (T.owner === me || T.owner < 0) ? gauge('Cargo', Math.round(T.cargo)) : '');
  if (to && (T.owner === me || T.owner < 0)) h += `<div class="sub">${icon('freight')} ${from ? `${esc(from)} to ` : ''}${esc(to)}<span class="num">${T.owner === me && etaOf(T) ? mmss(Math.max(8, Math.ceil((etaOf(T) - game.time) / 8) * 8)) : ''}</span></div>`;
  return h;
}
function clickStrip(a, v) {
  // Touch: the first tap on a button says what it does; the second does it.
  const key = `${a}:${v}`;
  if (a === 'disarm') { ui.armed = null; sfx('close'); refreshUI(); return; }
  if (a === 'confirm') { if (!ui.armed) return; const [a2, ...r] = ui.armed.split(':'); ui.confirmed = true; clickStrip(a2, r.join(':')); return; }
  if (touchInput && TWO_STEP.has(a) && ui.armed !== key && !ui.confirmed) { ui.armed = key; ui.armedLabel = VERB[a] || arguments[2] || 'OK'; sfx('tap'); refreshUI(); return; }
  ui.confirmed = false;
  ui.armed = TWO_STEP.has(a) || !infoOf(a, v).text ? (a === 'struct' ? key : null) : key; ui.armedLabel = '';
  const ships = selShips(), ids = ships.map((s) => s.id);
  const b = ui.selBody != null ? game.bodies[ui.selBody] : null;
  const sh = shapeOf(ships);
  const order = (o) => { act({ t: 'order', ids, order: o ? { ...o, loose: sh === 'loose', shape: sh } : o }); sfx('confirm'); };
  switch (a) {
    case 'clear': clearSel(); ui.selBody = null; sfx('close'); break;
    case 'chip': {
      const id = +v;
      const s = S.shipById(game, id);
      if (!s || !mine(s)) break;
      if (ui.sel.size && !ui.sel.has(id)) { ui.sel.add(id); ui.routes = null; ui.routeKey = null; }
      else if (ui.sel.size > 1 || !ui.sel.has(id)) { selectShips([s]); view.followShip(s.id); }
      sfx('tap');
      break;
    }
    case 'fleet': selectShips(game.ships.filter((s) => s.at === +v && mine(s) && !s.st.civil)); break;
    case 'go': {
      const r = (ui.routes || []).find((x) => x.key === v);
      if (!r || r.dv > Math.min(...ships.map((s) => s.dv))) { sfx('deny'); break; }
      order({ type: 'orbit', body: ui.target, profile: r.profile, via: r.via, side: r.side, pass: r.pass });
      ui.target = null; ui.routes = null;
      break;
    }
    case 'strike': order({ type: 'strike', body: +v, profile: 'hard' }); ui.target = null; ui.routes = null; break;
    case 'salvo': if (!S.unguided(game, S.shipById(game, +v), me) && ships.some((x) => x.torps > 0 && S.salvoDist(game, x, { ship: +v }) <= RULES.torpRange)) { act({ t: 'salvo', ids, ship: +v }); sfx('confirm'); } else sfx('deny'); break;
    case 'torps': act({ t: 'stance', ids, st: { torpsFree: !ships.every((s) => s.torpsFree) } }); sfx('tap'); break;
    case 'fire': act({ t: 'stance', ids, st: { fireFree: !ships.every((s) => s.fireFree) } }); sfx('tap'); break;
    case 'evade': act({ t: 'stance', ids, st: { evade: !ships.every((s) => s.evade) } }); sfx('tap'); break;
    case 'flag': case 'lie': act({ t: 'stance', ids, st: { [a]: !ships.every((s) => s[a]) } }); sfx('tap'); break;
    case 'signals': ui.signals = !ui.signals; sfx('tap'); break;
    case 'aim': act({ t: 'stance', ids, st: { aim: v } }); sfx('tap'); break;
    case 'perk': if (ships.length === 1) { act({ t: 'perk', id: ships[0].id, key: v }); sfx('research'); } break;
    case 'refits': ui.refits = !ui.refits; sfx('tap'); break;
    case 'refit': if (ships.length === 1 && !S.cantRefit(game, ships[0], v)) { act({ t: 'refit', id: ships[0].id, key: v }); ui.refits = false; sfx('confirm'); } else sfx('deny'); break;
    case 'cut': order(null); break;
    case 'plot': ui.plotMode = !ui.plotMode; ui.plot = null; sfx('tap'); break;
    case 'follow': ui.armed = null; if (ships[0]) view.watchShip(ships[0].id); break;
    case 'formation': {
      const next = sh === 'wedge' ? 'column' : sh === 'column' ? 'loose' : 'wedge';
      act({ t: 'stance', ids, st: { shape: next } });
      // Ships already under way together take the new shape now.
      const lead = ships.find((x) => x.at === null && x.order && ['orbit', 'strike', 'attack'].includes(x.order.type));
      if (lead && ships.length > 1) act({ t: 'order', ids, order: { ...lead.order, loose: next === 'loose', shape: next } });
      sfx('tap');
      break;
    }
    case 'join': order({ type: 'form', lead: +v }); ui.targetShip = null; break;
    case 'amode': ui.amode = v; ui.sentKey = null; sfx('tap'); break;
    case 'chase': {
      const T = S.shipById(game, ui.targetShip), r = (ui.icpt || []).find((x) => x.key === v);
      if (!T || !r || (r.reach && r.dv > Math.min(...ships.map((s) => s.dv)))) { sfx('deny'); break; } // (no estimate, as for a ship under way: the chase still steers after it)
      order({ type: 'attack', ship: T.id, mode: ui.amode, profile: r.profile });
      ui.targetShip = null;
      break;
    }
    case 'pick': { const T = S.shipById(game, +v); if (T) { selectShips([T]); view.followShip(T.id); } break; }
    case 'retreat': {
      // Nearest friendly world, by a hard burn if the tanks allow, else as they can.
      let best = null, bd = 1e9;
      for (const w of game.bodies) { if (w.owner !== me) continue; const p = game.bp ? game.bp[w.id] : S.posAt(game, w, game.time); const d = Math.hypot(p.x - ships[0].x, p.z - ships[0].z) + (S.has(w, 'yard') || w.home ? 0 : 40); if (d < bd) { bd = d; best = w; } }
      if (best) {
        const rs = S.routes(game, ids, best.id).filter((r) => r.ok);
        const r = rs.find((x) => x.key === 'hard') || rs[0];
        if (r) order({ type: 'orbit', body: best.id, profile: r.profile, via: r.via, side: r.side }); else sfx('deny');
      }
      break;
    }
    case 'wtab': ui.wtab = v; ui.build = false; ui.struct = null; sfx('tap'); break;
    case 'slot': ui.build = !ui.build; ui.struct = null; sfx('tap'); break;
    case 'struct': ui.struct = ui.struct === v ? null : v; ui.build = false; sfx('tap'); break;
    case 'mega': if (b && !S.cantMega(game, b, v)) { act({ t: 'mega', body: b.id, key: v }); sfx('confirm'); } else sfx('deny'); break;
    case 'mstrike': if (b && !S.cantStrike(game, me, b)) { act({ t: 'mstrike', at: b.id }); sfx('confirm'); } else sfx('deny'); break;
    case 'dark': if (!S.cantBlackout(game, me)) { act({ t: 'dark' }); sfx('confirm'); } else sfx('deny'); break;
    case 'megaInfo': sfx('tap'); break;
    case 'demolish': if (b && !S.cantDemolish(game, b, stype(v), sidx(v))) { act({ t: 'demolish', body: b.id, type: stype(v), i: sidx(v) }); ui.struct = null; sfx('close'); } else sfx('deny'); break;
    case 'trait': break;
    case 'agent': if (b && !S.cantSendAgent(game, me, b)) { act({ t: 'agent', at: b.id }); sfx('confirm'); } else sfx('deny'); break;
    case 'train': if (b && !S.cantTrain(game, b)) { act({ t: 'train', body: b.id }); sfx('confirm'); } else sfx('deny'); break;
    case 'guard': if (b) { const on = !S.guardOf(game, b); if (on && S.cantGuard(game, b)) sfx('deny'); else { act({ t: 'guard', body: b.id, on }); sfx('confirm'); } } break;
    case 'watch': if (b) { const on = !S.watchOn(game, me, b); if (on && S.cantWatch(game, me, b)) sfx('deny'); else { act({ t: 'watch', at: b.id, on }); sfx('confirm'); } } break;
    case 'search': if (b && !S.cantSearch(game, b)) { act({ t: 'search', body: b.id }); sfx('confirm'); } else sfx('deny'); break;
    case 'arrest': if (b) { act({ t: 'arrest', body: b.id }); sfx('confirm'); } break;
    case 'feed': if (b) { act({ t: 'feed', body: b.id, what: v || null }); sfx('tap'); } break;
    case 'embargo': if (!S.cantEmbargo(game, me)) { act({ t: 'embargo', on: !game.embargo?.[me]?.on }); sfx('confirm'); } else sfx('deny'); break;
    case 'recall': if (b) { act({ t: 'recall', at: b.id }); sfx('close'); } break;
    case 'buy': if (b && !S.cantBuyWorld(game, me, b)) { act({ t: 'buy', at: b.id }); sfx('confirm'); } else sfx('deny'); break;
    case 'sab': if (b && !S.cantSabotage(game, me, b, v)) { act({ t: 'sabotage', at: b.id, what: v }); sfx('confirm'); } else sfx('deny'); break;
    case 'op': if (b) { act({ t: 'op', at: b.id, op: v }); sfx('tap'); } break;
    case 'build': if (b && !S.cantBuild(game, b, v)) { act({ t: 'build', body: b.id, type: v }); ui.build = false; sfx('confirm'); } else sfx('deny'); break;
    case 'upgrade': { const x = b && sref(b, v); if (x && !S.cantUpgrade(game, b, x)) { act({ t: 'upgrade', body: b.id, type: stype(v), i: sidx(v) }); sfx('confirm'); } else sfx('deny'); break; }
    case 'ship': if (b && !S.cantOrderShip(game, b, v)) { act({ t: 'ship', body: b.id, cls: v }); sfx('confirm'); } else sfx('deny'); break;
    case 'cancel': if (b) { act({ t: 'cancel', body: b.id, i: +v }); sfx('close'); } break;
    default:
  }
  refreshUI();
}
const delegate = (el, fn) => el.addEventListener('click', (e) => { const t = e.target.closest('[data-a]'); if (t) { e.stopPropagation(); fn(t.dataset.a, t.dataset.v, t); } });
delegate($('strip'), (a, v, el) => clickStrip(a, v, el.querySelector('em')?.textContent));
// Holding a lit ship square (or shift-clicking it) drops that ship from the selection.
{
  let hold = null, swallow = false;
  const drop = (id) => { if (ui.sel.size > 1 && ui.sel.delete(id)) { ui.routes = null; ui.routeKey = null; sfx('tap'); refreshUI(); } };
  $('strip').addEventListener('pointerdown', (e) => {
    const c = e.target.closest('[data-a="chip"].on');
    if (!c) return;
    const id = +c.dataset.v;
    clearTimeout(hold);
    hold = setTimeout(() => { hold = null; swallow = true; drop(id); }, 450);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('strip').addEventListener(ev, () => { clearTimeout(hold); hold = null; });
  $('strip').addEventListener('click', (e) => {
    if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); return; }
    const c = e.target.closest('[data-a="chip"].on');
    if (c && (e.shiftKey || e.metaKey || e.ctrlKey)) { e.stopPropagation(); drop(+c.dataset.v); }
  }, true);
}

// ---- Research sheet ------------------------------------------------------------------
const signed = (x) => `${x < 0 ? '\u2212' : '+'}${Math.abs(x).toFixed(1)}`;
function incomeHTML() {
  const inc = S.incomeBreakdown(game, me);
  const how = { capital: 'Capital', freight: 'Freighter', blockaded: 'Blockaded' };
  let h = `<div class="head"><b>Income</b><small>${rate(inc.total)}</small><button class="x" data-a="closeSheet">${icon('close')}</button></div>`;
  for (const l of inc.lines.sort((a, b) => b.rate - a.rate)) {
    const b = game.bodies[l.body];
    h += `<div class="line"><div class="what"><b>${esc(b.name)}</b><span${l.how === 'blockaded' ? ` style="color:${HOSTILE}"` : ''}>${how[l.how]}</span></div><span class="num">${l.how === 'blockaded' ? '0' : rate(l.rate)}</span></div>`;
  }
  if (inc.ice) h += `<div class="line"><div class="what"><b>${esc(S.cometOf(game).name)}</b><span>Ice</span></div><span class="num">${rate(inc.ice)}</span></div>`;
  if (inc.upkeep) h += `<div class="line"><div class="what"><b>Ships</b><span>Upkeep</span></div><span class="num">${rate(-inc.upkeep)}</span></div>`;
  const fr = game.ships.filter((x) => x.owner === me && x.st.civil);
  const waiting = game.bodies.reduce((n, b) => n + (b.owner === me ? b.stock : 0), 0);
  h += `<div class="sts pad">${stat('Freighters', fr.length)}${stat('In transit', Math.round(fr.reduce((n, x) => n + (x.cargo || 0), 0) / 10) * 10)}${stat('Waiting', Math.round(waiting / 10) * 10)}</div>`;
  return h;
}
/** Every agent: who, how good, where and doing what. A tap goes to where it is. */
const OPS = { watch: 'Preparing', low: 'Lying low', steal: 'Stealing', incite: 'Inciting' };
function agentsHTML() {
  const cap = S.agentCap(game, me), out = game.agents.filter((a) => a.owner === me), home = game.spies[me];
  const row = (a, what, right, at) => `<button class="line tap" data-a="goAgent" data-v="${at ?? ''}"><div class="what"><b>${esc(a.name || 'Agent')}</b><span>${what}</span></div><span class="num">${right || AGENT_RANK[S.agentRank(a)]}</span></button>`;
  let h = `<div class="head"><b>Agents</b><small>${S.agentCount(game, me)}/${cap}</small><button class="x" data-a="closeSheet">${icon('close')}</button></div>`;
  for (const a of out) {
    const b = game.bodies[a.body], pc = Math.round((a.trace || 0) * 20) * 5;
    h += a.at > game.time ? row(a, `On the way to ${esc(b.name)}`, mmss(Math.max(8, Math.ceil((a.eta - game.time) / 8) * 8)), b.id) : row(a, `${esc(b.name)} \u00b7 ${b.owner === NEUTRAL ? 'In place' : OPS[a.op]}`, b.owner === NEUTRAL ? '' : `Traces ${pc}%`, b.id);
  }
  for (const a of home) h += a.guard != null ? row(a, `Guarding ${esc(game.bodies[a.guard].name)}`, '', a.guard) : (a.back || 0) > game.time ? row(a, 'Coming home', mmss(Math.ceil((a.back - game.time) / 8) * 8)) : row(a, 'Free');
  for (const b of game.bodies) if (b.owner === me && b.train) h += row({ name: 'New agent' }, `Training at ${esc(b.name)}`, mmss(Math.ceil(b.train.left / 8) * 8), b.id);
  const at = game.bodies.find((b) => b.owner === me && S.has(b, 'agency'));
  if (at && !at.train && S.agentCount(game, me) < cap) h += row({ name: 'Empty place' }, `Train one at ${esc(at.name)}`, String(AGENT.cost), at.id);
  return h;
}
function sheetHTML() {
  if (ui.sheet === 'income') return incomeHTML();
  if (ui.sheet === 'agents') return agentsHTML();
  if (ui.sheet === 'offer') return offerHTML();
  const tech = game.tech[me], sp = S.researchSpeed(game, me), pr = tech.project;
  let h = `<div class="head"><b>Research</b><small>${sp > 1 ? `Speed ${Math.round(sp * 100)}%` : ''}</small><button class="x" data-a="closeSheet">${icon('close')}</button></div><div class="tree">`;
  const state = (line, i, o) => (tech.picks[o.key] ? 'done' : pr && pr.key === o.key ? 'now' : i < tech[line] || (pr && pr.line === line && i === tech[line]) ? 'skip' : i === tech[line] ? (game.credits[me] < TECH_COST[i] ? 'open poor' : 'open') : 'lock');
  for (const line of TECH_KEYS) {
    h += `<div class="tr"><div class="tn">${icon(line)}<span>${TECH[line].name}</span></div>`;
    S.tiersOf(game, line).forEach((t, i) => {
      h += `<div class="tc">${t.map((o) => `<button class="nd ${state(line, i, o)} ${o.mega ? 'mega' : ''} ${ui.techSel === `${line}:${o.key}` ? 'sel' : ''}" data-a="node" data-v="${line}:${o.key}">${o.mega ? S.megaName(game, me, o.key) : o.name}</button>`).join('')}</div>`;
    });
    h += '</div>';
  }
  h += '</div>';
  if (ui.techSel) { const [l, k] = ui.techSel.split(':'); if (!S.tiersOf(game, l).some((t) => t.some((o) => o.key === k))) ui.techSel = null; } // (from a match in another kind of system)
  if (!ui.techSel) { const l0 = TECH_KEYS.find((l) => tech[l] < TECH[l].tiers.length) || TECH_KEYS[0]; ui.techSel = `${l0}:${TECH[l0].tiers[Math.min(tech[l0], TECH[l0].tiers.length - 1)][0].key}`; }
  if (ui.techSel) {
    const [line, key] = ui.techSel.split(':'), i = S.tiersOf(game, line).findIndex((t) => t.some((o) => o.key === key)), o = S.techOption(key), st = state(line, i, o).split(' ')[0];
    const right = st === 'done' ? 'Done' : st === 'now' ? mmss(Math.ceil(pr.left / sp / 5) * 5) : st === 'skip' ? 'Not chosen' : st === 'lock' ? 'Later' : `<button class="tile ${S.cantResearch(game, me, line, key) ? 'no' : 'go'}" data-a="research" data-v="${line}:${key}"><em>Research</em><small>${TECH_COST[i]}</small></button>`;
    h += `<div class="td"><div class="what"><b>${o.mega ? S.megaName(game, me, key) : o.name}</b><span>${o.mega ? `Unlocks a megaproject. ${S.MEGA[key].text}` : o.text}</span></div><span class="num">${right}</span></div>`;
  }
  return h;
}
delegate($('sheet'), (a, v) => {
  if (a === 'closeSheet') { $('sheet').hidden = true; sfx('close'); }
  if (a === 'goAgent') { if (v === '') sfx('tap'); else { const b = game.bodies[+v]; $('sheet').hidden = true; clearSel(); ui.selBody = b.id; if (b.owner === me && S.has(b, 'agency')) { ui.wtabFor = b.id; ui.wtab = 'spies'; } view.focus(game, b.id, false); sfx('select'); } }
  if (a === 'takeOffer') { if (S.cantTake(game, me, S.surpriseOf(game, +v))) sfx('deny'); else { act({ t: 'offer', id: +v }); sfx('confirm'); $('sheet').hidden = true; } }
  if (a === 'node') { ui.techSel = v; sfx('tap'); }
  if (a === 'research') { const [line, key] = v.split(':'); if (!S.cantResearch(game, me, line, key)) { act({ t: 'research', line, key }); sfx('confirm'); } else sfx('deny'); }
  refreshUI();
});

// ---- Things that turn up ------------------------------------------------------------
// An icon and a word or two for the button that stays on screen while each one lasts.
const NEWS = {
  derelict: ['star', 'Derelict'], convoy: ['freight', 'Convoy'], liner: ['people', 'Liner'], rock: ['rock', 'Rock'], raiders: ['skull', 'Raiders'],
  plea: ['flag', 'Asks to join'], vein: ['mine', 'Rich find'], ship: ['yard', 'For sale'], minds: ['lab', 'Scientists'],
};
/** What the notice says when it turns up. */
function newsText(e) {
  const b = e.at != null ? game.bodies[e.at].name : '';
  if (e.kind === 'derelict') { const s = S.shipById(game, e.ship); return `Derelict ${s ? CLASSES[s.cls].name.toLowerCase() : ''}`; }
  return { convoy: 'Convoy', liner: 'Liner adrift', rock: `Rock on course for ${b}`, raiders: `Raiders heading for ${b}`, plea: `${b} asks to join`, vein: `Rich find at ${b}`, ship: 'Ship for sale', minds: 'Scientists for hire' }[e.kind];
}
const newsLeft = (e) => mmss(Math.max(8, Math.ceil((e.until - game.time) / 8) * 8));
/** Its button: with ships picked it becomes their target, else the view goes there. Offers open their sheet. */
function goNews(e) {
  if (!S.surpriseOf(game, e.id)) return;
  if (S.forSale(e)) { const open = !$('sheet').hidden && ui.sheet === 'offer' && ui.offer === e.id; ui.sheet = 'offer'; ui.offer = e.id; $('sheet').hidden = open; sfx(open ? 'close' : 'open'); return; }
  $('sheet').hidden = true;
  const s = e.ship != null ? S.shipById(game, e.ship) : null;
  if (s) {
    if (!ui.sel.size) { clearSel(); ui.selBody = null; }
    ui.targetShip = s.id; ui.target = null; ui.routes = null; sfx('tap');
    if (!ui.sel.size) view.followShip(s.id);
  } else if (e.at != null) {
    const b = game.bodies[e.at];
    if (ui.sel.size && !selShips().every((x) => x.at === b.id)) { setTarget(b.id); return; }
    clearSel(); ui.selBody = b.id; sfx('select'); view.focus(game, b.id, false);
  }
}
function newsHTML() {
  return (game.surprises || []).map((e) => {
    const on = e.ship != null ? ui.targetShip === e.ship : e.at != null ? (ui.sel.size ? ui.target : ui.selBody) === e.at : ui.sheet === 'offer' && ui.offer === e.id && !$('sheet').hidden;
    const bad = e.at != null && game.bodies[e.at].owner === me && (e.kind === 'rock' || e.kind === 'raiders');
    return `<button class="nw ${on ? 'on' : ''}" data-a="news" data-v="${e.id}" style="--c:${bad ? HOSTILE : AMBER}">${icon(NEWS[e.kind][0])}${NEWS[e.kind][1]}<b>${newsLeft(e)}</b></button>`;
  }).join('');
}
delegate($('news'), (a, v) => { const e = S.surpriseOf(game, +v); if (e) goNews(e); refreshUI(); });
/** An offer: what it is, its numbers and the button. */
function offerHTML() {
  const e = S.surpriseOf(game, ui.offer);
  if (!e) { $('sheet').hidden = true; return ''; }
  const why = S.cantTake(game, me, e), ship = e.kind === 'ship', pr = game.tech[me].project;
  return `<div class="head"><b>${ship ? `${CLASSES[e.cls].name} for sale` : 'Scientists for hire'}</b><small>${newsLeft(e)}</small><button class="x" data-a="closeSheet">${icon('close')}</button></div>
    <div class="sub">${ship ? 'It comes with its crew. The first to pay gets it.' : 'They finish your current research. The first to pay gets them.'}</div>
    <div class="sts pad">${ship ? stat('Rank', RANKS[2]) + stat('Hull', S.statsFor(game, me, e.cls).hull) + stat('Fleet', `${S.fleetSize(game, me)}/${S.fleetCap(game, me)}`) : stat('Research', pr ? esc(S.techOption(pr.key).name) : 'None')}</div>
    <button class="cta" data-a="takeOffer" data-v="${e.id}" ${why ? 'disabled' : ''}>${why && why !== 'Not enough credits' ? why : `${ship ? 'Buy' : 'Hire'} · ${e.price}`}</button>`;
}
/** What the panel says of a world or ship that is part of one. */
function newsStats(e) {
  if (!e) return [];
  const left = newsLeft(e);
  if (e.kind === 'plea') return [stat('Joins', 'first warship'), stat('Time left', left)];
  if (e.kind === 'vein') return [stat('Rich find', rate(S.SURPRISE.vein.income * game.eco[me])), stat('Time left', left)];
  if (e.kind === 'rock') return [stat('Lands in', left, 'bad'), stat('Push off', mmss(S.SURPRISE.rock.hold))];
  if (e.kind === 'raiders') return [stat('Raiders', game.ships.filter((s) => s.ev === 'raider').length, 'bad'), stat('Bounty', S.SURPRISE.raiders.bounty)];
  if (e.kind === 'liner') return [stat('Ship limit', '+1'), stat('Air for', left)];
  return [];
}

// ---- Notices (icons under the top bar) -----------------------------------------------
function notice(ic, color, text, jump) {
  const el = document.createElement('button');
  el.className = 'note';
  el.style.setProperty('--c', color);
  el.innerHTML = icon(ic) + (text ? `<span>${esc(text)}</span>` : '');
  if (jump) el.onclick = () => { jump(); sfx('tap'); };
  const feed = $('feed');
  feed.prepend(el);
  while (feed.children.length > 5) feed.lastChild.remove();
  setTimeout(() => el.classList.add('out'), 5200);
  setTimeout(() => el.remove(), 5900);
}
/** Told once, on the day the comet comes in close enough to show a tail. */
let cometT = 0;
function watchComet() {
  const t = game.time, was = cometT; cometT = t;
  if (!live() || (tut && !tut.free) || !(t > was && t - was < 60)) return;
  const near = (x) => cometAt(game, x).r < cometPath(game).au * 1.25;
  if (near(t) && !near(was)) notice('sun', INK, cometPath(game).name, () => pickComet(false));
}
/** When the comet is near enough to the star for its ice to be loaded: from, to. */
const iceDays = new WeakMap();
function iceTimes(b) {
  let d = iceDays.get(game);
  if (!d) { const { T } = cometPath(game); let w = 0; while (w < T * 3 && cometAt(game, T + w).r < b.r * S.COMET.reach) w += 8; iceDays.set(game, (d = [T - w, T + w])); }
  return d;
}
/** Its numbers: what it pays now, or when it will. */
function cometStats(b) {
  const [t0, t1] = iceTimes(b), c = S.cometCrew(game, b), one = `+${perDay(S.COMET.rate * game.eco[me])}/d`;
  if (b.ice <= 0) return [stat('Ice', 'none left')];
  if (game.time > t1) return [stat('Ice', 'frozen')];
  if (game.time < t0) return [stat('Ice from', dayTxt(t0)), stat('A ship', one), stat('Most', '3 ships')];
  return [c.fought ? stat('Loading', 'contested', 'bad') : c.owner === me ? stat('Loading', `+${perDay(S.COMET.rate * c.n * game.eco[me])}/d`) : c.owner >= 0 ? stat('Loading', esc(game.names[c.owner]), 'bad') : stat('A ship', one), stat('Ships', `${c.owner === me ? c.n : 0}/${S.COMET.most}`), stat('Until', dayTxt(t1))];
}
let lastContact = -99, lastAlarm = -99;
// Enemy warships known to be making for your capital: one alert for each group as it is found out. It needs what
// the game already asks for to know a course: the ship identified, and signals intercept or an Ansible array.
const inbound = new Set();
let inboundT = -99;
function watchCapital() {
  if (!inGame() || !live()) return;
  const home = game.homes[me];
  if (!home || !(S.knows(game, me, 'signals') || S.megaOf(game, me, 'ansible'))) { inbound.clear(); return; }
  const now = new Set();
  let fresh = null;
  for (const T of game.ships) {
    if (T.owner === me || T.owner < 0 || T.st.civil || T.seen[me] !== 2 || T.at === home.id) continue;
    const dest = T.dest ?? S.shownDest(game, T);
    if (dest !== home.id) continue;
    now.add(T.id);
    if (!inbound.has(T.id)) fresh = fresh || T;
  }
  for (const id of inbound) if (!now.has(id)) inbound.delete(id);
  for (const id of now) inbound.add(id);
  if (fresh && game.time - inboundT > 10) {
    inboundT = game.time;
    notice('contact', HOSTILE, `${now.size} ${now.size > 1 ? 'ships' : 'ship'} heading for ${home.name}`, () => view.followShip(fresh.id));
    sfx('alarm');
  }
}
function drainEvents() {
  for (const e of game.events) {
    if (e.seen) continue;
    e.seen = true;
    if (!inGame()) continue;
    const s = e.ship != null ? S.shipById(game, e.ship) : null;
    const toShip = s ? () => view.followShip(s.id) : null;
    const b = e.at != null ? game.bodies[e.at] : null;
    const toBody = b ? () => view.focus(game, b.id, false) : null;
    const toPoint = e.x !== undefined ? () => { view.endWatch(); view.orbit.comet = false; view.orbit.follow = null; view.orbit.ship = null; view.orbit.target.set(e.x, e.y, e.z); } : null;
    const mineC = ui.colors[me];
    switch (e.type) {
      case 'contact': if (e.owner === me && !(s && s.ev) && game.time - lastContact > 20) { lastContact = game.time; notice('contact', AMBER, 'Ship sighted', toShip); sfx('contact'); } break;
      case 'salvo': if (e.owner !== me && e.to === me && s && game.time - lastAlarm > 6) { lastAlarm = game.time; notice('torp', HOSTILE, 'Torpedoes', toShip); sfx('alarm'); } break;
      case 'system': if (e.owner === me && s) { notice('bolt', HOSTILE, `${s.name}: ${e.sys} out`, toShip); sfx('system'); } break;
      case 'repaired': if (e.owner === me) sfx('repaired'); break;
      case 'lost': if (e.owner === me) { notice('lost', HOSTILE, `${e.name} lost`, toPoint); sfx('lost'); } else if (e.by === me) notice('lost', INK, `${e.name} destroyed`, toPoint); break;
      case 'raided': case 'seized': if ((e.owner === me && e.type === 'raided') || e.from === me) { notice('raided', HOSTILE, 'Freighter lost', toPoint); sfx('deny'); } else if (e.by === me || (e.type === 'seized' && e.owner === me)) { notice('freight', AMBER, e.n ? `+${e.n}` : '', toPoint); sfx('freight'); } break;
      case 'captured': if (e.owner === me) { notice('captured', mineC, `${b.name} taken`, toBody); sfx('captured'); } else if (e.from === me) { notice('captured', HOSTILE, `${b.name} lost`, toBody); sfx('lostWorld'); } break;
      case 'silenced': if (e.by === me) sfx('silenced'); else if (e.owner === me) { notice('battery', HOSTILE, `${b.name}: battery down`, toBody); sfx('silenced'); } break;
      case 'moved': if (e.owner === me) { notice('captured', HOSTILE, `Capital moved to ${b.name}`, toBody); sfx('lostWorld'); } else notice('captured', ui.colors[e.owner], `${game.names[e.owner]} moved to ${b.name}`, toBody); break;
      case 'built': if (e.owner === me) { notice(e.what, mineC, b.name, toBody); sfx('built'); } break;
      case 'launched': if (e.owner === me && s) { notice('yard', mineC, `${s.name} launched`, toShip); sfx('launched'); } break;
      case 'research': if (e.owner === me) { notice(e.line, AMBER, S.techOption(e.key).name, null); sfx('research'); } break;
      case 'event': {
        // Your own world in danger is an alarm; anything else is news.
        const x = S.surpriseOf(game, e.id), bad = b && b.owner === me && (e.kind === 'rock' || e.kind === 'raiders');
        if (x) { notice(NEWS[e.kind][0], bad ? HOSTILE : AMBER, newsText(x), () => { goNews(x); refreshUI(); }); sfx(bad ? 'alarm' : 'contact'); }
        break;
      }
      case 'surpriseWon': {
        const won = e.owner === me, who = won ? '' : e.owner >= 0 ? game.names[e.owner] : '';
        if (e.kind === 'plea') { notice('captured', ui.colors[e.owner], won ? `${b.name} joined you` : `${b.name} joined ${who}`, toBody); }
        else if (e.kind === 'liner') notice('people', ui.colors[e.owner], won ? 'Passengers aboard: ship limit +1' : `${who} reached the liner`, toPoint);
        else if (e.kind === 'rock') { if (e.owner !== undefined) notice('rock', won ? mineC : INK, 'Rock pushed off', toShip); }
        else if (e.kind === 'raiders') { if (won) notice('credits', mineC, `Bounty +${e.n}`, toPoint); }
        else if (e.kind === 'ship') notice('yard', ui.colors[e.owner], won && s ? `${s.name} joined you` : `${who} bought the ship`, won ? toShip : null);
        else if (e.kind === 'minds' && !won) notice('lab', ui.colors[e.owner], `${who} hired the scientists`, null);
        if (won) sfx('captured');
        break;
      }
      case 'surpriseLost': notice('people', INK, 'Liner lost', null); break;
      case 'rockHit': notice('rock', e.owner === me ? HOSTILE : INK, `Rock hit ${b.name}`, toBody); if (e.owner === me) sfx('lostWorld'); break;
      case 'agentCaught': if (e.owner === me) { notice('agent', HOSTILE, `Agent caught at ${b.name}`, toBody); sfx('lost'); } else if (e.by === me) { notice('agent', mineC, `Caught an agent at ${b.name}`, toBody); sfx('repaired'); } break;
      case 'comet': notice('sun', e.owner === me ? mineC : INK, `${b.name}: no ice left`, toBody); break;
      case 'score': notice('flag', e.owner === me ? mineC : ui.colors[e.owner], `${game.names[e.owner]} at ${e.n} of ${S.BEACON.win}`, null); break;
      case 'agentReady': if (e.owner === me) { notice('agent', mineC, `Agent ready at ${b.name}`, toBody); sfx('confirm'); } break;
      case 'agentIn': if (e.owner === me) { notice('agent', mineC, `Agent in place at ${b.name}`, toBody); sfx('confirm'); } break;
      case 'agentLost': if (e.owner === me) { notice('agent', HOSTILE, 'Courier lost', toBody); sfx('lost'); } break;
      case 'suspicion': if (e.owner === me) { notice('agent', AMBER, `Signs of an agent at ${b.name}`, toBody); sfx('contact'); } break;
      case 'searched': if (e.owner === me) { notice('agent', e.hit ? mineC : INK, e.hit ? `Agent found at ${b.name}` : `Nothing found at ${b.name}`, toBody); sfx(e.hit ? 'repaired' : 'close'); } break;
      case 'sabotaged': if (e.owner === me) notice('bolt', mineC, `Sabotage done at ${b.name}`, toBody); break;
      case 'embargo': if (e.owner !== me) { notice('fuel', ui.colors[e.owner], `${game.names[e.owner]}: fuel ${e.on ? 'held' : 'released'}`, null); if (e.on) sfx('alarm'); } break;
      case 'bought': if (e.owner === me) { notice('captured', mineC, `${b.name} joined you`, toBody); sfx('captured'); } else if (e.owner !== NEUTRAL) notice('captured', ui.colors[e.owner], `${b.name} joined ${game.names[e.owner]}`, toBody); break;
      case 'sabotage': if (e.owner === me) { notice('bolt', HOSTILE, `Sabotage at ${b.name}`, toBody); sfx('alarm'); } break;
      case 'promoted': if (e.owner === me && s) { notice('star', AMBER, `${s.name}: ${RANKS[e.rank].toLowerCase()}`, () => { selectShips([s]); view.followShip(s.id); refreshUI(); }); sfx('research'); } break;
      case 'refitted': if (e.owner === me && s) { notice('wrench', mineC, `${s.name}: ${S.REFITS[e.key].name.toLowerCase()}`, toShip); sfx('built'); } break;
      case 'freight': if (e.owner === me) sfx('freight', { gain: 0.5 }); break;
      case 'fuel': if (e.owner === me && s) { notice('fuel', AMBER, `${s.name}: low fuel`, toShip); sfx('fuel'); } break;
      case 'repelled': if (e.owner === me) { notice('flag', HOSTILE, `Boarding of ${e.name} failed`, toShip); sfx('deny'); } else if (e.from === me) notice('flag', mineC, `${e.name} fought off boarders`, toShip); break;
      case 'boarded': if (e.owner === me) { notice('flag', mineC, e.name, toShip); sfx('captured'); } else if (e.from === me) { notice('flag', HOSTILE, e.name, toShip); sfx('lost'); } break;
      case 'megaStart': if (e.owner !== me) notice('star', ui.colors[e.owner], `${S.megaName(game, e.owner, e.key)} begun at ${b.name}`, toBody); break;
      case 'megaDone': notice('star', e.owner === me ? mineC : ui.colors[e.owner], `${S.megaName(game, e.owner, e.key)} done`, toBody); sfx(e.owner === me ? 'research' : 'alarm'); break;
      case 'megaLost': if (e.owner === me) { notice('star', HOSTILE, `${S.megaName(game, me, e.key)} lost the race`, toBody); sfx('deny'); } break;
      case 'strike': if (e.to === me) { notice('fire', HOSTILE, `${S.megaName(game, e.owner, 'strike')} on its way`, toBody); sfx('alarm'); } else if (e.owner === me) notice('fire', mineC, 'Strike fired', toBody); break;
      case 'struck': if (e.to === me) { notice('fire', HOSTILE, `${b.name} struck`, toBody); sfx('lostWorld'); } else if (e.owner === me) { notice('fire', mineC, `${b.name} struck`, toBody); sfx('captured'); } break;
      case 'strikeDown': if (e.owner === me) { notice('fire', HOSTILE, 'Strike shot down', toBody); sfx('deny'); } else notice('fire', mineC, 'Strike shot down', toBody); break;
      case 'blackout': if (e.owner === me) sfx('confirm'); else { notice('dark', ui.colors[e.owner], `${game.names[e.owner]} went dark`, null); sfx('alarm'); } break;
      case 'flare': notice('sun', AMBER, e.what === 'soon' ? `Flare in ${mmss(game.flare ? game.flare.t0 - e.t : 80)}` : e.what === 'on' ? 'Flare' : 'Flare over', null); if (e.what !== 'off') sfx('contact'); break;
      case 'eliminated': if (e.owner !== me) notice('skull', ui.colors[e.owner], game.names[e.owner], null); break;
      default:
    }
  }
}

// ---- Top bar ------------------------------------------------------------------------
$('rnd').innerHTML = icon('research') + '<i class="bar"></i>';
$('sys').innerHTML = icon('system');
$('menuBtn').innerHTML = icon('menu');
/** What sets a target world apart. (The panel is showing your ships by then, so it cannot say.) */
function worldFacts(b) {
  const out = [];
  if (b.kind === 'comet') return [['Ice', `${Math.ceil((b.ice / S.COMET.ice) * 20) * 5}%`]];
  if (b.trait) out.push(['Special', TRAITS[b.trait].name]);
  { const e = S.surpriseAt(game, b); if (e) out.push([NEWS[e.kind][1], newsLeft(e)]); }
  if (S.isBeacon(game, b)) out.push(['Beacon', '+1/d']);
  if (b.home && b.owner !== me && b.owner >= 0) out.push(['Ships needed', `${S.CAPITAL_SHIPS}`]);
  if (b.mega) out.push([S.megaName(game, b.owner, b.mega.key), b.mega.done ? 'Done' : `${Math.floor((1 - b.mega.left / b.mega.total) * 10) * 10}%`]);
  return out;
}
/** The same for a ship you have identified: how seasoned its crew is, or what it carries. */
function shipFacts(s) {
  const rank = s.derelict || s.st.civil ? '' : RANKS[S.rankOf(s)];
  if (rank) return [['Rank', rank]];
  if (s.ev === 'rock' || s.ev === 'liner') return [];
  return s.st.civil && s.cargo != null && (s.owner === me || s.owner < 0) ? [['Cargo', `${Math.round(s.cargo)}`]] : [];
}
/**
 * The map's readouts: a callout on a leader line beside the selected world, the selected ships and the target, and
 * the time on the chosen course. main.js says what they read; render.js places and draws them every frame.
 */
function hudCallouts() {
  const out = [];
  if (view.watching != null) { ui.callouts = out; ui.courseTag = null; const st = $('strip'); ui.panelTop = st.hidden ? window.innerHeight : st.getBoundingClientRect().top; return; }
  const ships = selShips();
  const shown = !$('strip').hidden;
  const card = shown && $('strip').querySelector('.card');
  ui.panelTop = shown ? (card || $('strip')).getBoundingClientRect().top : window.innerHeight;
  // The course drawn as chosen: the one picked, else the one sent, else cruise.
  const rs = (ui.routes || []).filter((r) => r.ok);
  const armedGo = ui.armed && ui.armed.startsWith('go:') ? ui.armed.slice(3) : null;
  const chosen = rs.find((r) => r.key === armedGo) || rs.find((r) => ui.sentKey === `${ui.target}:${r.key}`) || rs.find((r) => r.key === 'cruise') || rs[0] || null;
  ui.routeKey = chosen ? chosen.key : null;
  ui.courseTag = chosen ? mmss(Math.round(chosen.time / 5) * 5) : null;
  if (ui.comet) {
    const c = cometAt(game), p = cometPath(game);
    out.push({ comet: true, tag: 'Comet', name: p.name.slice(6), rows: [['Speed', speedTxt(Math.hypot(c.vx, c.vy, c.vz))], ['From star', distTxt(c.r)], ['Closest', `${dayTxt(p.T)}, ${distTxt(p.q)}`]] });
  }
  if (!shown || !live()) { ui.callouts = out; return; }
  if (ships.length) {
    const ld = ships.find((s) => s.at === null) || ships[0];
    const rows = [['Speed', speedTxt(Math.hypot(ld.vx, ld.vy, ld.vz))], ['Thrust', geeTxt(thrustOf(ld))]];
    if (ships.length === 1) rows.push(['Delta-v', speedTxt(ld.dv)]);
    // In dust or a flare: how much of its usual range it sees, and is seen at.
    { const see = S.sightOf(game, ld), show = S.showsOf(game, ld); if (see < 1) rows.push(['Sight', `${Math.round(see * 100)}%`]); if (show < 1) rows.push(['Seen at', `${Math.round(show * 100)}%`]); }
    const o = ld.at === null ? ld.order : null;
    if (o && o.type === 'form') rows.push(['With', S.shipById(game, o.lead)?.name || '']);
    else if (o && o.type !== 'burn') {
      const to = o.body != null ? game.bodies[o.body].name : o.type === 'attack' ? (S.shipById(game, o.ship)?.seen?.[me] === 2 ? S.shipById(game, o.ship).name : 'Contact') : '';
      if (to) rows.push(['To', to]);
      if (etaOf(ld)) rows.push(['Arrives', dayTxt(etaOf(ld))]);
    }
    out.push({ ship: ld.id, tag: ships.length > 1 ? 'Fleet' : 'Ship', name: ships.length > 1 ? `${ships.length} ships` : ld.name, rows });
    const T = ui.target != null ? game.bodies[ui.target] : null, TS = ui.targetShip != null ? S.shipById(game, ui.targetShip) : null;
    const tp = T ? S.posAt(game, T, game.time) : TS && !ui.dev ? S.plotted(TS, me, game.time) : TS; // (a far contact: where it is plotted, as drawn)
    if (tp) {
      const trows = [['Range', distTxt(Math.hypot(tp.x - ld.x, tp.y - ld.y, tp.z - ld.z))]];
      if (chosen && T) trows.push(['Arrive', dayTxt(game.time + chosen.time)]);
      if (T) { const bm = S.batteryMax(T); if (T.kind !== 'comet') trows.push(['Battery', bm ? `${Math.round(hpOf(T))}/${bm}` : 'None']); trows.push(...worldFacts(T)); }
      if (TS) trows.push(['Closing', speedTxt(Math.max(0, -((tp.x - ld.x) * (tp.vx - ld.vx) + (tp.y - ld.y) * (tp.vy - ld.vy) + (tp.z - ld.z) * (tp.vz - ld.vz)) / Math.max(1e-6, Math.hypot(tp.x - ld.x, tp.y - ld.y, tp.z - ld.z))))]);
      const known = T || TS.seen[me] === 2 || ui.dev;
      if (TS) trows.unshift(['Class', TS.derelict ? `Derelict ${(CLASSES[TS.cls]?.name || '').toLowerCase()}` : TS.ev === 'rock' ? 'Rock' : TS.ev === 'liner' ? 'Liner' : TS.ev === 'raider' ? CLASSES[TS.cls].name : S.looksLike(TS, me) === NEUTRAL ? 'Convoy' : known ? CLASSES[TS.cls].name : 'Unknown'], ...(known ? shipFacts(TS) : []));
      out.push({ ...(T ? { body: T.id } : { ship: TS.id }), tag: 'Target', name: T ? T.name : known ? TS.name : 'Contact', rows: trows, accent: true });
    }
  } else if (ui.selBody != null && game.bodies[ui.selBody].kind === 'comet') {
    const c = cometAt(game), p = cometPath(game), b = game.bodies[ui.selBody];
    out.push({ body: b.id, tag: 'Comet', name: b.name.slice(6), rows: [['Speed', speedTxt(Math.hypot(c.vx, c.vy, c.vz))], ['From star', distTxt(c.r)], ['Closest', `${dayTxt(p.T)}, ${distTxt(p.q)}`]] });
  } else if (ui.selBody != null) {
    const b = game.bodies[ui.selBody];
    const root = b.parent !== null ? game.bodies[b.parent] : b, rp = S.posAt(game, root, game.time);
    const rows = [['Orbit', distTxt(Math.hypot(rp.x, rp.y, rp.z))], ['Year', `${Math.round(root.period / S.DAY)} d`]];
    const mineHere = game.ships.filter((s) => s.at === b.id && mine(s) && !s.st.civil).length;
    const theirs = game.ships.filter((s) => s.at === b.id && s.owner !== me && s.owner >= 0 && !s.st.civil && (ui.dev || s.seen[me])).length;
    if (mineHere || theirs) rows.push(['Ships', theirs ? `${mineHere} v ${theirs}` : `${mineHere}`]);
    if (b.trait) rows.unshift(['Special', TRAITS[b.trait].name]);
    out.push({ body: b.id, tag: b.home ? 'Capital' : 'World', name: b.name, rows });
  } else if (ui.targetShip != null) {
    const T = S.shipById(game, ui.targetShip);
    const known = T && (T.seen[me] === 2 || ui.dev), rank = known && !T.derelict ? RANKS[S.rankOf(T)] : '';
    if (T) out.push({ ship: T.id, tag: 'Contact', name: known ? T.name : 'Contact', rows: [...(rank ? [['Rank', rank]] : []), ['Speed', speedTxt(Math.hypot(T.vx, T.vy, T.vz))], ['Thrust', geeTxt(thrustOf(T))]], accent: T.owner !== me });
  }
  ui.callouts = out;
}
function refreshUI() {
  if (!game || !inGame()) return;
  $('cr').textContent = Math.floor(game.credits[me] || 0).toLocaleString('en-US');
  $('rate').textContent = rate(S.incomeBreakdown(game, me).total).replace('/d', '');
  const ark = game.bodies.find((x) => x.mega && x.mega.key === 'ark' && x.mega.done && x.owner >= 0);
  { const d = Math.floor(game.time / S.DAY); $('dateT').textContent = `Y${Math.floor(d / 365) + 1} · Day ${String((d % 365) + 1).padStart(3, '0')}`; }
  { const el = $('scoreT'); el.hidden = !game.score; if (game.score) setHTML(el, game.score.map((n, i) => `<span style="color:${ui.colors[i]}">${Math.floor(n)}</span>`).join('') + `<i>/${S.BEACON.win}</i>`); }
  if (ark) $('dateT').textContent += ` · Ark ${mmss(Math.ceil(ark.mega.hold / 8) * 8)}`;
  {
    // A red dwarf's flares: when the next one comes, or how long this one lasts.
    const f = game.flare, on = S.flaring(game), el = $('flareT');
    el.hidden = !f;
    if (f) { el.textContent = on ? `Flare ends ${mmss(f.t1 - game.time)}` : `Flare in ${mmss(f.t0 - game.time)}`; el.classList.toggle('near', S.flareWithin(game, 80)); }
  }
  $('dayBar').style.width = `${Math.floor(((game.time / S.DAY) % 1) * 20) * 5}%`;
  const cap = S.fleetCap(game, me), n = S.warshipsOf(game, me).reduce((k, s) => k + S.placesOf(s.cls), 0), qd = S.fleetSize(game, me) - n;
  let pips = '';
  for (let i = 0; i < cap; i++) pips += `<i class="${i < n ? 'on' : i < n + qd ? 'q' : ''}"></i>`;
  setHTML($('pips'), pips);
  $('shipsN').textContent = `${n}/${cap}`;
  {
    // Agents: a place each. Solid is free or guarding at home, an outline is out on a job.
    const ac = S.agentCap(game, me), out = game.agents.filter((a) => a.owner === me).length, all = S.agentCount(game, me), el = $('spies');
    el.hidden = !ac && !all;
    if (!el.hidden) setHTML(el, `<i>Agents</i><b>${all}/${ac}</b><span class="pips">${Array.from({ length: Math.max(ac, all) }, (_, i) => `<i class="${i < all - out ? 'on' : i < all ? 'out' : ''}"></i>`).join('')}</span>`);
  }
  setHTML($('news'), newsHTML());
  const tech = game.tech[me];
  const rnd = $('rnd');
  rnd.querySelector('.bar').style.width = tech.project ? `${(1 - tech.project.left / tech.project.total) * 100}%` : '0';
  rnd.classList.toggle('idle', !tech.project && TECH_KEYS.some((l) => tech[l] < TECH[l].tiers.length && S.tiersOf(game, l)[tech[l]].some((o) => !S.cantResearch(game, me, l, o.key))));
  $('warp').textContent = `${warp}×`;
  $('warp').hidden = mode !== 'solo';
  $('fight').hidden = ui.fight == null && view.watching == null;
  setHTML($('fight'), view.watching != null ? `${icon('system')}<span>Map</span>` : `${icon('watch')}<span>Fight</span>`);
  $('pause').innerHTML = icon(paused ? 'play' : 'pause');
  $('pause').hidden = mode === 'guest';
  for (const b of game.bodies) {
    if (b.owner === me && b.yt > 1 && !b.warnedYield) { b.warnedYield = true; notice('captured', HOSTILE, `${b.name} under siege`, () => view.focus(game, b.id, false)); sfx('alarm'); }
    else if (b.yt <= 0) b.warnedYield = false;
  }
  let sh = stripHTML();
  const slim = view.watching != null && !ui.armed;
  // The bar: always there, so the panel does not jump. It says what the picked button does, with OK and cancel when it needs them.
  if (sh) {
    const ask = ui.armed && ui.armedLabel;
    const [aa, ...ar] = (ui.armed || '').split(':');
    const info = ui.armed ? infoOf(aa, ar.join(':')) : null;
    // Picked button: its words beside OK and cancel, its numbers underneath across the full width.
    sh += !info ? (slim ? '' : `<div class="bar">${selStats()}</div>`)
      // (Its numbers float in a card just above the panel, so the panel keeps its height.)
      : `<div class="bar" ${ask ? '' : 'data-a="disarm"'}>${info.stats.length ? `<div class="card">${statsHTML(info.stats)}</div>` : ''}<div class="b1"><p>${esc(info.text)}</p>${ask ? `<button class="bx" data-a="disarm">${icon('close')}</button><button class="bok" data-a="confirm">${esc(ui.armedLabel)}</button>` : ''}</div></div>`;
  }
  $('strip').hidden = !sh || !$('sheet').hidden;
  setHTML($('strip'), sh);
  hudCallouts();
  // The word on the panel's tab.
  $('strip').dataset.code = ui.sel.size > 1 ? 'Fleet' : ui.sel.size ? 'Ship' : ui.selBody != null ? (game.bodies[ui.selBody].kind === 'comet' ? 'Comet' : 'World') : 'Target';
  $('sheet').dataset.code = ui.sheet === 'income' ? 'Income' : ui.sheet === 'agents' ? 'Agents' : ui.sheet === 'offer' ? 'Offer' : 'Research';
  if (!$('sheet').hidden) setHTML($('sheet'), sheetHTML());
  if (scn) setHTML($('brief'), briefHTML());
  syncTutorial();
}
$('brief').onclick = (e) => {
  if (tut && !tut.free) {
    const k = e.target.closest('[data-t]')?.dataset.t;
    if (k === 'next') { if (STEPS[tut.i].last) endTutorial(); else { tut.i += 1; tutCamera(); syncTutorial(); } sfx('tap'); }
    else if (k === 'end') { endTutorial(); sfx('close'); }
    else if (k === 'show' && ui.tutWorld != null) { view.focus(game, ui.tutWorld, false); sfx('tap'); }
    return;
  }
  ui.briefShut = !ui.briefShut; refreshUI();
};

// ---- Tutorial (the steps are in tutorial.js; the card and the outlines are here, as in the first game) ---------
function startTutorial() {
  game.credits[me] += 800; game.evT = 1200; // (nothing turns up while the steps are being learnt)
  tut = { i: 0, free: false, did: new Set(), target: firstTarget(game, me), held0: game.bodies.filter((b) => b.owner === me).length };
  tutCamera();
  $('brief').hidden = false;
  syncTutorial();
}
function tutCamera() { const o = view.orbit; tut.cam = { az: o.az, pol: o.pol, dist: o.dist, x: o.target.x, y: o.target.y, z: o.target.z }; }
function tutContext() {
  const o = view.orbit, c0 = tut.cam;
  const moved = 2 * (Math.abs(o.az - c0.az) + Math.abs(o.pol - c0.pol) + Math.abs(Math.log(o.dist / c0.dist))) + (3 * Math.hypot(o.target.x - c0.x, o.target.y - c0.y, o.target.z - c0.z)) / c0.dist;
  if (!tut.target || (tut.target.owner !== NEUTRAL && tut.target.owner !== me)) tut.target = firstTarget(game, me) || tut.target;
  return { game, ui, me, warp: ui.warp, moved, touch: touchInput, target: tut.target, home: game.homes[me], gained: game.bodies.filter((b) => b.owner === me).length - tut.held0, sheet: !$('sheet').hidden && ui.sheet === 'research' };
}
function endTutorial(quiet = false) {
  if (!tut) return;
  tut.free = true; ui.tutWorld = null; $('tutglow').textContent = '';
  prefs.done.tutorial = true; save();
  if (!quiet) { $('brief').hidden = true; notice('contact', AMBER, 'Your rival is moving', null); }
}
function syncTutorial() {
  if (!tut || tut.free || !live()) return;
  let c = tutContext();
  if (!c.home || !c.target) { endTutorial(); return; }
  for (let st = STEPS[tut.i]; !st.last && ((st.on && tut.did.has(st.on)) || (st.done && st.done(c))); st = STEPS[tut.i]) { tut.i += 1; tutCamera(); c = tutContext(); }
  const st = STEPS[tut.i];
  const point = typeof st.point === 'function' ? st.point(c) : st.point;
  // A style rule, not a class: panels redraw and the rule still applies. A steady outline; nothing pulses.
  $('tutglow').textContent = point ? `${point} { outline: 2px solid var(--amber); outline-offset: 2px; }` : '';
  ui.tutWorld = st.world ? st.world(c) : null;
  setHTML($('brief'), `<b>${st.title}<span class="t">${tut.i + 1}/${STEPS.length}</span></b><p>${st.text(c)}</p><div class="tb">${ui.tutWorld != null ? '<button data-t="show">Show</button>' : ''}<button data-t="next">${st.last ? 'Play' : st.on || st.done ? 'Skip' : 'Next'}</button><button data-t="end">Close</button></div>`);
}
$('purse').onclick = () => { const open = !$('sheet').hidden && ui.sheet === 'income'; ui.sheet = 'income'; $('sheet').hidden = open; sfx(open ? 'close' : 'open'); refreshUI(); };
$('spies').onclick = () => { const open = !$('sheet').hidden && ui.sheet === 'agents'; ui.sheet = 'agents'; $('sheet').hidden = open; sfx(open ? 'close' : 'open'); refreshUI(); };
$('rnd').onclick = () => { const open = !$('sheet').hidden && ui.sheet === 'research'; ui.sheet = 'research'; $('sheet').hidden = open; sfx($('sheet').hidden ? 'close' : 'open'); refreshUI(); };
/** The fight camera: goes to the ship of yours that is fighting, with its fleet selected so its orders are to hand. */
function toggleWatch() {
  if (view.watching != null) { const id = view.watching; view.endWatch(); view.followShip(id, true); } else if (ui.fight == null && ui.sel.size) view.watchShip([...ui.sel][0]);
  else if (ui.fight != null) {
    const s = S.shipById(game, ui.fight);
    if (!s) return;
    if (!ui.sel.has(s.id)) selectShips(fleetOf(s));
    if (mode === 'solo') warp = 1;
    view.watchFight(s.id);
  }
  sfx('tap'); refreshUI();
}
$('fight').innerHTML = `${icon('watch')}<span>Fight</span>`;
$('fight').title = 'Watch the fight (V)';
$('fight').onclick = toggleWatch;
$('sys').onclick = () => { view.endWatch(); view.orbit.comet = false; view.orbit.follow = null; view.orbit.ship = null; view.orbit.target.set(0, 0, 0); view.orbit.slow = false; view.orbit.goalDist = view.orbit.maxDist * 0.3; sfx('tap'); };
$('warp').onclick = () => { warp = warp >= 8 ? 1 : warp * 2; sfx('tap'); refreshUI(); };
$('pause').onclick = () => { if (mode === 'guest') return; paused = !paused; if (mode === 'host') room.broadcast({ t: 'paused', paused }); sfx('tap'); refreshUI(); };
$('menuBtn').onclick = () => pauseMenu();

// ---- Scenario briefing ------------------------------------------------------------------
function briefHTML() {
  const st = scn.state(game, me);
  return `<b>${esc(scn.name)}${st.clock != null ? `<span class="t">${mmss(Math.max(0, st.clock))}</span>` : ''}</b>${ui.briefShut ? '' : esc(st.text)}`;
}

// ---- Menus --------------------------------------------------------------------------------
const panel = $('panel');
function showPanel(html) { stopFilm(); panel.innerHTML = html; panel.hidden = false; panel.scrollTop = 0; panel.dataset.screen = ''; $('title').hidden = true; }
function hidePanel() { stopFilm(); panel.hidden = true; $('title').hidden = mode !== 'demo'; }
const head = (t, back = 'title') => `<div class="ph"><button class="sq" data-a="${back}">${icon('back')}</button><h2>${t}</h2></div>`;
const POWER_LABEL = { new: 'New', old: 'Original' };
const powersPref = () => (S.POWERS[prefs.powers] ? prefs.powers : 'new');
/** Your side: always one of the set of powers in play. */
const side = () => { const set = S.POWERS[powersPref()]; return set.includes(prefs.faction) ? prefs.faction : set[Math.max(0, S.POWERS[powersPref() === 'new' ? 'old' : 'new'].indexOf(prefs.faction))]; };
const factionOpts = (cur) => `<p class="lbl">Powers</p>${seg('powers', Object.keys(POWER_LABEL), powersPref(), (k) => POWER_LABEL[k])}<p class="lbl">Side</p><div class="opts">${S.POWERS[powersPref()].map((k) => `<button class="opt ${k === cur ? 'on' : ''}" data-a="faction" data-v="${k}" style="--c:${FACTION_COLORS[k]}"><i class="sw"></i><div><b>${FACTIONS[k].name}</b><span>${FACTIONS[k].text}</span></div><span class="mark">${icon('check')}</span></button>`).join('')}</div>`;
const seg = (a, list, cur, lab = (x) => x) => `<div class="seg">${list.map((x) => `<button class="${String(x) === String(cur) ? 'on' : ''}" data-a="${a}" data-v="${x}">${lab(x)}</button>`).join('')}</div>`;

function titleNav() {
  const day = S.dailySeed().key.slice(5);
  const old = saved.load();
  $('nav').innerHTML = `${old ? `<button data-a="continue">Continue<small>${esc(old.game.names[0] === 'You' ? FACTIONS[old.game.factions[0]].name : old.game.names[0])} · ${mmss(old.game.time)}</small></button>` : ''}<button data-a="setup">New game</button><button data-a="campaign">Campaign${campNote()}</button><button data-a="tutorial">Tutorial</button><button data-a="daily">Daily<small>${day}</small></button><button data-a="mp">Multiplayer</button><button data-a="manual">Manual</button>`;
  $('fine').innerHTML = `<button data-a="sound">Sound ${prefs.sound ? 'on' : 'off'}</button>${audio.hasMusic ? `<button data-a="music" title="${HINT.music}">Music ${prefs.music ? 'on' : 'off'}</button>` : ''}<button data-a="text">Text ${prefs.ui === 1 ? 'standard' : prefs.ui > 1 ? 'large' : 'small'}</button><button data-a="gfx">Graphics ${prefs.gfx === 'low' ? 'low' : 'high'}</button>${faults.count() ? `<button data-a="faults" title="${HINT.faults}">Copy error report</button>` : ''}`;
}
/** How the map is made: two settings, and the one it has rolled, drawn small. Tap it for another. */
const MAP_LABEL = { any: 'Any', few: 'Few', many: 'Many', near: 'Near', far: 'Far' };
const mapPref = () => ({ worlds: S.MAP_OPTS.worlds.includes(prefs.worlds) ? prefs.worlds : 'any', spread: S.MAP_OPTS.spread.includes(prefs.spread) ? prefs.spread : 'any' });
const newSeed = () => (Math.random() * 1e9) | 0;
let rolled = newSeed(), rolledMap = { key: '', html: '' };
function soloPlayers(seed) {
  const others = S.POWERS[powersPref()].filter((k) => k !== side());
  const r = S.rng(seed);
  if (r() < 0.5) others.reverse();
  const players = [{ faction: side(), name: prefs.name || 'You' }];
  for (let i = 0; i < prefs.rivals; i++) players.push({ faction: others[i], ai: prefs.level });
  return players;
}
function mapRow(seed, players) {
  const m = mapPref();
  return `<p class="lbl">Worlds</p>${seg('worlds', S.MAP_OPTS.worlds, m.worlds, (k) => MAP_LABEL[k])}<p class="lbl">Distances</p>${seg('spread', S.MAP_OPTS.spread, m.spread, (k) => MAP_LABEL[k])}${mapStrip(seed, players, m)}`;
}
/** The system from the star outward: worlds by size, moons over them, rock as dots, capitals in their colours. */
function mapStrip(seed, players, map) {
  const key = JSON.stringify([seed, players.map((p) => p.faction), map]);
  if (rolledMap.key === key) return rolledMap.html;
  const g = S.createGame({ seed, players, system: 'vast', map }), top = g.bodies.filter((b) => b.parent === null && b.kind !== 'comet'), planets = top.filter((b) => b.kind !== 'asteroid');
  const W = 340, H = 62, far = Math.max(...top.map((b) => b.r)), x = (r) => 16 + 312 * Math.sqrt(r / far), n = (v) => v.toFixed(1), r = S.rng(seed + 5);
  let d = `<circle cx="-4" cy="34" r="12" fill="#fff"/><path d="M10 34H${W}" stroke="rgba(255,255,255,.18)"/>`;
  for (const b of g.belts) for (let i = 0; i < 44; i++) d += `<circle cx="${n(x(b.r + (r() - 0.5) * 2 * b.w))}" cy="${n(34 + (r() - 0.5) * 34)}" r=".6" fill="#9aa"/>`;
  for (const b of top) if (b.kind === 'asteroid') d += `<circle cx="${n(x(b.r))}" cy="${n(34 + (r() - 0.5) * 24)}" r="1.1" fill="#cdd"/>`;
  for (const b of planets) {
    const R = 1.4 + b.size * 1.25, moons = g.bodies.filter((m) => m.parent === b.id && m.kind === 'moon'), home = g.homes.find((h) => h === b || h.parent === b.id), c = home ? FACTION_COLORS[g.factions[home.owner]] : '';
    d += `<circle cx="${n(x(b.r))}" cy="34" r="${n(R)}" fill="${c || (b.giant ? '#a9b0b3' : '#e8eded')}"/>`;
    moons.forEach((m, k) => { d += `<circle cx="${n(x(b.r))}" cy="${n(34 - R - 4 - k * 3.6)}" r="${n(0.7 + m.size * 0.6)}" fill="#cdd"/>`; });
    if (c) d += `<path d="M${n(x(b.r) - 4)} 56h8" stroke="${c}" stroke-width="2"/>`;
  }
  const count = g.bodies.filter((b) => b.kind !== 'comet').length;
  return (rolledMap = { key, html: `<button class="mapv" data-a="reroll" title="Another map"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${d}</svg><span class="sts">${stat('Map', S.SHAPES[g.layout].name)}${stat('Worlds', count)}<em>Another</em></span></button>` }).html;
}
function setupPanel(daily = false) {
  showPanel(`${head(daily ? 'Daily system' : 'New game')}${factionOpts(side())}`
    + `<p class="lbl">Rivals</p>${seg('rivals', [1, 2], prefs.rivals)}<p class="lbl">AI</p>${seg('level', LEVEL_KEYS, prefs.level, (k) => LEVELS[k].name)}`
    + (daily ? '' : `<p class="lbl">Win by</p>${seg('winby', WIN_BY, winBy(), (k) => WIN_LABEL[k])}<p class="hint sysr">${WIN_TEXT[winBy()]}</p>`)
    + (daily ? '' : mapRow(rolled, soloPlayers(rolled)))
    + (saved.has() ? '<p class="hint">Replaces your saved game</p>' : '')
    + `<button class="cta" data-a="${daily ? 'launchDaily' : 'launch'}">Start</button>`);
  panel.dataset.screen = daily ? 'daily' : 'setup';
}
function launch(seed, daily = false) {
  const players = soloPlayers(seed);
  start(S.createGame({ seed, players, winBy: daily ? 'capital' : winBy(), system: 'vast', map: daily ? null : mapPref() }), { players, mode: 'solo' });
  rolled = newSeed(); // (the next New game shows a map of its own)
  game.daily = daily ? S.dailySeed().key : null;
}
/** Solo matches (not the tutorial or a scenario) are saved as you play, and picked up from the title. */
const canSave = () => mode === 'solo' && live() && !game.over && !scn && !keepOld && (!tut || tut.free);
function saveGame() { saveT = 0; if (canSave()) saved.store(game, ais, seats); }
/** (Continue is always the ordinary match: a campaign goes on from its own button, so neither can hide the other.) */
function resumeSaved(s = saved.load()) {
  if (!s) { titleNav(); return; }
  start(s.game, { players: s.players, ais: s.ais, mode: 'solo' });
  pauseMenu(); // (opens paused: you may have been away a while)
}
// ---- Campaign (rules in campaign.js, screens in campaignui.js) ----
let campSure = false; // End was pressed once
const warTag = (c = C.loadCamp()) => (c ? { id: c.id, war: c.war } : null);
/** The saved war of this campaign, if there is one to go on with. */
const savedWar = (c) => { const s = saved.load(true); return s && C.isWarOf(c, s.game) ? s : null; };
const campNote = () => { const c = C.loadCamp(); return c && c.stage !== 'over' ? `<small>War ${c.war + 1}/${C.WARS}</small>` : ''; };
function campaignPanel(sure = false) {
  const c = C.loadCamp();
  campSure = sure;
  if (!c) { campaignNew(); return; }
  if (c.stage === 'fleet') { showPanel(CUI.fleetPanel(c, head('Ships', c.again ? 'title' : 'cmap'), sure)); panel.dataset.screen = 'camp'; return; }
  showPanel(CUI.mapPanel(c, head(c.stage === 'over' ? (c.won ? 'Campaign won' : 'Campaign over') : 'Campaign'), !!savedWar(c), sure));
  panel.dataset.screen = 'camp';
}
function campaignNew() {
  showPanel(CUI.newPanel(head('New campaign'), factionOpts(side()), seg, prefs.ladder || 'normal'));
  panel.dataset.screen = 'campnew';
}
function campaignWar(c) {
  const w = C.warSetup(c);
  C.storeCamp(c); saved.clear(true);
  start(S.createGame(w), { players: w.players, mode: 'solo' });
  game.campaign = warTag(c);
  hidePanel();
}
function clickCampaign(a, v) {
  const c = C.loadCamp(), top = panel.scrollTop;
  if (a === 'cladder') { prefs.ladder = v; save(); campaignNew(); panel.scrollTop = top; return; }
  if (a === 'cfresh') { C.clearCamp(); campaignNew(); return; }
  if (a === 'cnew') C.storeCamp(C.newCampaign({ seed: (Math.random() * 1e9) | 0, faction: side(), ladder: prefs.ladder || 'normal', name: prefs.name || 'You' }));
  else if (!c) { campaignNew(); return; }
  else if (a === 'cresume') { const s = savedWar(c); if (s) resumeSaved(s); else campaignWar(c); return; }
  else if (a === 'cagain') { campaignWar(c); return; }
  else if (a === 'cstart') { if (c.stage === 'pick') C.toFleet(c); if (C.startWar(c)) campaignWar(c); return; }
  else if (a === 'cend') { if (!campSure) { campaignPanel(true); panel.scrollTop = top; return; } C.clearCamp(); saved.clear(true); titleNav(); hidePanel(); return; }
  else {
    if (a === 'cpick') C.pickSystemAt(c, +v);
    else if (a === 'cfleet') C.toFleet(c);
    else if (a === 'cmap') C.toMap(c);
    else if (a === 'cship') C.toggleShip(c, +v);
    else if (a === 'cretry') C.retryWar(c);
    C.storeCamp(c);
  }
  if (inGame()) { demo(); } // (from the end screen)
  campaignPanel();
  if (a === 'cpick' || a === 'cship') panel.scrollTop = top;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
window.addEventListener('pagehide', saveGame);
function scenariosPanel() {
  showPanel(`${head('Scenarios')}<div class="opts">${SCENARIO_KEYS.map((k) => `<button class="opt" data-a="scenario" data-v="${k}"><i class="sw" style="background:${prefs.done[k] ? AMBER : 'var(--dim)'}"></i><div><b>${SCENARIOS[k].name}</b><span>${SCENARIOS[k].text}</span></div><span class="mark" style="visibility:${prefs.done[k] ? 'visible' : 'hidden'}">${icon('check')}</span></button>`).join('')}</div>`);
}
function startScenario(k) {
  const sc = SCENARIOS[k];
  const made = sc.make();
  start(made.game, { players: made.players, mode: 'solo', scn: { key: k, name: sc.name, state: sc.state }, look: made.look, me: 0 });
}
function manualPanel() {
  const k = (ic, t) => `<div class="k">${icon(ic)}<div>${t}</div></div>`;
  showPanel(`${head('Manual')}<div class="prose">
    <p>Take the enemy <b>capital</b> (double ring) to win.</p>
    ${k('contact', 'Tap a ship, then tap a world to go there or a ship to attack or join it.')}
    ${k('add', 'On a phone the first tap on a button shows what it does. The second tap does it.')}
    ${k('fuel', 'Flying uses fuel. Ships refuel at your worlds. A tender refuels ships next to it.')}
    ${k('match', 'Ships sent together fly in formation. Tap one ship\'s square to order it alone.')}
    ${k('strike', 'Shots do more damage the faster the ships close.')}
    ${k('dark', 'A burning drive is easy to see. A coasting ship is not. Planets block the view.')}
    ${k('fire', 'Aim picks what your rails go for. A ship with its reactor out can be boarded.')}
    ${k('watch', 'Fight shows your ship in battle.')}
    ${k('wrench', 'Refit a ship at a yard. One module a ship.')}
    ${k('battery', 'A world yields when its battery is down and only your ships are in orbit.')}
    ${k('freight', 'Freighters carry income to the capital. A ship in orbit blocks a world\'s income.')}
    ${k('habitat', 'Each habitat level allows one more ship.')}
    ${k('star', 'Gold marks a world with a bonus. A ship picks a crew skill at each rank.')}
    ${k('agent', 'An Agency trains agents. They travel by courier. The longer one is in place, the bigger the job it can do. Traces give it away. One can also guard a world of yours.')}
    ${k('array', 'A Sensor array shows ships over a very large area. Use Watch on another world to see what is really there.')}
    ${k('contact', 'With Signals intercept you can build decoys and send false signals.')}
    ${k('sun', 'A comet passes the star in every match. Keep ships at it to load ice for credits and fuel. Three ships load at once. Nobody loads while two powers are there.')}
    ${k('sun', 'The main drive gets much stronger away from planets.')}
    <p>Mouse: drag to move, right-drag to turn, wheel to zoom. Keys: WASD move, Q/E turn, Space pause, 1 to 4 speed, H system, R research, F view ship, V fight, Esc back.</p></div>`);
}
const END_ROWS = [['Ships built', 'built'], ['Ships lost', 'lost'], ['Ships destroyed', 'killed'], ['Worlds taken', 'captured'], ['Worlds lost', 'worldsLost'], ['Freighters home', 'hauled'], ['Freighters raided', 'raided'], ['Research', 'research']];
let endWon = false, endWhy = '';
/** The end screen as one tall picture, to send to someone. */
function reportImage() {
  const W = 1080, H = 1560, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d'), N = game.players, cols = Array.from({ length: N }, (_, o) => o);
  const font = (w, px) => `${w} ${px}px 'Saira Semi Condensed', system-ui, sans-serif`;
  g.fillStyle = '#050506'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(236,240,240,0.25)'; g.lineWidth = 2; g.strokeRect(28, 28, W - 56, H - 56);
  g.textAlign = 'left';
  g.fillStyle = DIMC; g.font = font(500, 34); g.fillText('Perihelion', 80, 110);
  g.fillStyle = endWon ? AMBER : HOSTILE; g.font = font(600, 104); g.fillText(endWon ? 'Victory' : 'Defeat', 80, 220);
  g.fillStyle = INK; g.font = font(500, 34);
  g.fillText([FACTIONS[game.factions[me]]?.name, endWhy || (game.daily ? `Daily ${game.daily}` : ''), mmss(game.time)].filter(Boolean).join('  ·  '), 80, 276);
  const x0 = 80, colW = 190, x1 = W - 80;
  let y = 370;
  g.font = font(600, 30); g.textAlign = 'right';
  cols.forEach((o, i) => { g.fillStyle = ui.colors[o]; g.fillText(String(game.names[o]).slice(0, 12), x1 - colW * (N - 1 - i), y, colW - 20); });
  for (const [label, k] of END_ROWS) {
    y += 56;
    g.strokeStyle = 'rgba(236,240,240,0.14)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y - 38); g.lineTo(x1, y - 38); g.stroke();
    g.textAlign = 'left'; g.fillStyle = DIMC; g.font = font(500, 30); g.fillText(label, x0, y);
    g.textAlign = 'right'; g.font = font(500, 32);
    cols.forEach((o, i) => { g.fillStyle = ui.colors[o]; g.fillText(String(Math.round(game.stats[o][k] || 0)), x1 - colW * (N - 1 - i), y); });
  }
  const ser = game.series || [];
  if (ser.length > 1) {
    const cw = (W - 160 - 60) / 3, ch = 330, cy = y + 110, t1 = ser[ser.length - 1].t || 1;
    [['Fleet strength', 'pow'], ['Worlds', 'worlds'], ['Income', 'inc']].forEach(([title, k], i) => {
      const cx = 80 + i * (cw + 30), top = cy + 24, bot = top + ch;
      const max = Math.max(1, ...ser.map((p) => Math.max(...p[k])));
      g.textAlign = 'left'; g.fillStyle = INK; g.font = font(500, 30); g.fillText(title, cx, cy);
      g.strokeStyle = 'rgba(236,240,240,0.14)'; g.lineWidth = 1;
      for (const f of [0, 1]) { g.beginPath(); g.moveTo(cx, bot - f * ch); g.lineTo(cx + cw, bot - f * ch); g.stroke(); }
      for (const o of cols) {
        g.strokeStyle = ui.colors[o]; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath();
        ser.forEach((p, j) => { const px = cx + (p.t / t1) * cw, py = bot - (p[k][o] / max) * ch; if (j) g.lineTo(px, py); else g.moveTo(px, py); });
        g.stroke();
      }
    });
  }
  g.textAlign = 'left'; g.fillStyle = DIMC; g.font = font(500, 26);
  g.fillText('pretzel-dev.github.io/game-dev/perihelion-next', 80, H - 70);
  return c;
}
async function shareReport() {
  if (!game) return;
  try { await document.fonts.load("600 30px 'Saira Semi Condensed'"); await document.fonts.load("500 30px 'Saira Semi Condensed'"); } catch { /* draw with the fallback */ }
  const blob = await new Promise((r) => reportImage().toBlob(r, 'image/png'));
  if (!blob) return;
  await shareFile(new File([blob], 'perihelion.png', { type: 'image/png' }));
}
async function shareFile(file) {
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  download(file);
}
function download(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// The film of the match, on the end screen. A guest's arrives from the host when the match is over.
let film = null;
const stopFilm = () => { if (film) { film.stop(); film = null; } };
function showFilm() {
  const box = panel.querySelector('.film');
  if (!box || film || !game.film || game.film.frames.length < 3) return;
  box.hidden = false;
  film = createFilm(box, game, { colors: ui.colors, names: game.names, dateOf, download, share: shareFile });
  window.__perihelion.film = film;
}
function endPanel(won, why) {
  // A campaign's war counts the moment it ends, so closing the page here changes nothing.
  let camp = game.campaign ? C.loadCamp() : null;
  if (camp) { if (C.finishWar(camp, game, won)) C.storeCamp(camp); else camp = null; }
  if (mode === 'solo' && !scn && !keepOld) { saved.clear(!!game.campaign); titleNav(); }
  ended = true; endWon = won; endWhy = why || '';
  $('strip').hidden = true; $('sheet').hidden = true; $('hud').hidden = true; $('fight').hidden = true; $('date').hidden = true; $('brief').hidden = true; if (tut) endTutorial(true);
  sfx(won ? 'won' : 'defeat');
  const N = game.players, cols = Array.from({ length: N }, (_, o) => o);
  // Who led each row (from the first game): ties share it, nobody leads a row of zeros, and fewer is better for losses.
  const LOWER = new Set(['lost', 'worldsLost']);
  const bestIn = (k) => {
    const v = cols.map((o) => Math.round(game.stats[o][k] || 0)), best = LOWER.has(k) ? Math.min(...v) : Math.max(...v);
    return (!LOWER.has(k) && best <= 0) || v.every((x) => x === best) ? [] : cols.filter((o) => v[o] === best);
  };
  const row = (label, k) => { const top = bestIn(k); return `<span>${label}</span>${cols.map((o) => `<b ${top.includes(o) ? 'class="best"' : `style="color:${ui.colors[o]}"`}>${Math.round(game.stats[o][k] || 0)}</b>`).join('')}`; };
  // A line chart per measure (from the first game): a line for each side, a faint grid, and a touch readout.
  const chart = (label, k, fmtV = (v) => Math.round(v)) => {
    const ser = game.series || [];
    if (ser.length < 2) return '';
    const W = 320, H = 120, Lm = 30, Rm = 8, T = 8, B = 18;
    const t1 = ser[ser.length - 1].t || 1, top = Math.max(1, ...ser.map((p) => Math.max(...p[k])));
    const x = (t) => Lm + (t / t1) * (W - Lm - Rm), y = (v) => T + (1 - v / top) * (H - T - B);
    const lines = cols.map((o) => `<polyline fill="none" stroke="${ui.colors[o]}" stroke-width="2" stroke-linejoin="round" points="${ser.map((p) => `${x(p.t).toFixed(1)},${y(p[k][o]).toFixed(1)}`).join(' ')}"/>`).join('');
    const grid = [0, 0.5, 1].map((f) => `<line x1="${Lm}" x2="${W - Rm}" y1="${y(top * f)}" y2="${y(top * f)}" stroke="rgba(236,240,240,0.12)"/><text x="${Lm - 4}" y="${y(top * f) + 3}" font-size="9" fill="${DIMC}" text-anchor="end">${fmtV(top * f)}</text>`).join('');
    const axis = `<text x="${Lm}" y="${H - 4}" font-size="9" fill="${DIMC}">0</text><text x="${W - Rm}" y="${H - 4}" font-size="9" fill="${DIMC}" text-anchor="end">${mmss(t1)}</text>`;
    return `<div class="chart" data-key="${k}"><span>${label}</span><svg viewBox="0 0 ${W} ${H}" data-l="${Lm}" data-r="${W - Rm}" data-w="${W}">${grid}${axis}${lines}<line class="cross" y1="${T}" y2="${H - B}" stroke="${INK}" stroke-opacity="0.5" visibility="hidden"/></svg><div class="readout">&nbsp;</div></div>`;
  };
  showPanel(`<div class="mast"><h1 style="font-size:2rem;color:${won ? AMBER : HOSTILE}">${won ? 'Victory' : 'Defeat'}</h1><p class="tag">${[why || (game.daily ? `Daily ${game.daily}` : camp ? CUI.endTag(camp, game.campaign.war) : ''), mmss(game.time)].filter(Boolean).map(esc).join(' · ')}</p></div>${camp ? CUI.endBits(camp, won) : ''}<div class="film" hidden></div>`
    + `<div class="tally" style="grid-template-columns:1fr ${'auto '.repeat(N)}"><span></span>${cols.map((o) => `<b style="color:${ui.colors[o]}">${esc(game.names[o])}</b>`).join('')}${row('Ships built', 'built')}${row('Ships lost', 'lost')}${row('Ships destroyed', 'killed')}${row('Worlds taken', 'captured')}${row('Worlds lost', 'worldsLost')}${row('Freighters home', 'hauled')}${row('Freighters raided', 'raided')}${row('Research', 'research')}</div>`
    + chart('Fleet strength', 'pow') + chart('Worlds', 'worlds') + chart('Income a day', 'inc', (v) => perDay(v))
    + `<button class="cta ghost" data-a="share">Share</button>${camp ? CUI.endButton(camp) : game.campaign ? '' : '<button class="cta" data-a="again">Again</button>'}<button class="cta ghost" data-a="quit">Title</button>`);
  if (scn && won) { prefs.done[scn.key] = true; save(); }
  showFilm();
  // Touch or hover a chart: a line at that moment and every side's value then. All three charts move together.
  const charts = [...panel.querySelectorAll('.chart')], ser = game.series || [];
  const show = (e, svg0) => {
    const r = svg0.getBoundingClientRect(), l = +svg0.dataset.l, rr = +svg0.dataset.r;
    const f = Math.min(1, Math.max(0, (((e.clientX - r.left) / r.width) * +svg0.dataset.w - l) / (rr - l)));
    const p = ser[Math.round(f * (ser.length - 1))], cx = l + (p.t / (ser[ser.length - 1].t || 1)) * (rr - l);
    for (const c of charts) {
      const cross = c.querySelector('.cross'), k = c.dataset.key;
      cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', 'visible');
      c.querySelector('.readout').innerHTML = `${dateOf(p.t)}${cols.map((o) => `<b style="color:${ui.colors[o]}">${k === 'inc' ? perDay(p[k][o]) : Math.round(p[k][o])}</b>`).join('')}`;
    }
  };
  for (const c of charts) { const svg0 = c.querySelector('svg'); svg0.addEventListener('pointerdown', (e) => show(e, svg0)); svg0.addEventListener('pointermove', (e) => show(e, svg0)); }
}
function pauseMenu() {
  if (!live()) return;
  saveGame();
  if (mode === 'solo') paused = true;
  showPanel(`<div class="ph"><h2>Paused</h2></div><button class="cta" data-a="resume">Resume</button><button class="cta ghost" data-a="sound">Sound ${prefs.sound ? 'on' : 'off'}</button>${audio.hasMusic ? `<button class="cta ghost" data-a="music" title="${HINT.music}">Music ${prefs.music ? 'on' : 'off'}</button>` : ''}<button class="cta ghost" data-a="gfx">Graphics ${prefs.gfx === 'low' ? 'low' : 'high'}</button><button class="cta ghost" data-a="manual2">Manual</button>${faults.count() ? `<button class="cta ghost" data-a="faults" title="${HINT.faults}">Copy error report</button>` : ''}<button class="cta ghost" data-a="quit">${canSave() ? 'Save and quit' : mode === 'solo' ? 'Quit' : 'Leave'}</button>`);
  panel.dataset.screen = 'pause';
  refreshUI();
}

// ---- Multiplayer -------------------------------------------------------------------------
let lobby = null;
function mpPanel(msg = '') {
  showPanel(`${head('Multiplayer')}<p class="lbl">Name</p><input id="mpname" maxlength="16" value="${esc(prefs.name)}" placeholder="Your name" autocomplete="off" />`
    + `${factionOpts(side())}<button class="cta" data-a="host">Host a game</button>`
    + `<p class="lbl">Join with a code</p><input id="mpcode" maxlength="5" placeholder="Code" autocomplete="off" autocapitalize="characters" /><button class="cta ghost" data-a="join">Join</button><p class="hint">${esc(msg)}</p>`);
  panel.dataset.screen = 'mp';
}
function lobbyPanel() {
  if (!lobby) return;
  const host = mode === 'hostLobby';
  showPanel(`${head('Lobby', 'leaveLobby')}<p class="lbl">Room code</p><div class="code">${lobby.code || '·····'}</div><div class="opts">`
    + lobby.seats.map((s, i) => `<div class="opt" style="--c:${FACTION_COLORS[s.faction] || '#888'}"><i class="sw"></i><div><b>${esc(s.name)}${i === lobby.you ? ' (you)' : ''}</b><span>${FACTIONS[s.faction]?.name || ''}${s.online ? '' : ' · away'}</span></div>${host && i > 0 ? `<button class="mark" style="visibility:visible" data-a="kick" data-v="${i}">${icon('close')}</button>` : ''}</div>`).join('')
    + `</div>${host ? `<p class="lbl">Win by</p>${seg('winby', WIN_BY, winBy(), (k) => WIN_LABEL[k])}${mapRow(rolled, lobbyPlayers())}<p class="lbl">Add an AI</p>${seg('lobbyLevel', LEVEL_KEYS, prefs.level, (k) => LEVELS[k].name)}<button class="cta ghost" data-a="addAI">Add AI</button><button class="cta" data-a="startMP">Start</button>` : '<p class="hint">Waiting for the host to start</p>'}`);
}
const lobbyPlayers = () => (lobby.seats.length > 1 ? lobby.seats : [{ faction: side() }, { faction: S.POWERS[powersPref()].find((k) => k !== side()) }]).map((s) => ({ faction: s.faction }));
function hostGame() {
  prefs.name = cleanName($('mpname').value); save();
  lobby = { code: '', seats: [], you: 0 };
  mode = 'hostLobby';
  room = hostRoom(prefs.name, {
    open: (code) => { lobby.code = code; lobbyPanel(); },
    seats: (seats) => { lobby.seats = seats; if (mode === 'hostLobby') lobbyPanel(); },
    cmd: (i, cmd) => { if (mode === 'host' && !paused) apply(i, cmd); },
    error: (t) => { closeRoom(); mpPanel(t); },
    left: () => {},
    rejoin: (i) => { filmSent.delete(i); room.sendTo(i, { t: 'start', seed: game.seed, players: game.mpPlayers, you: i, winBy: game.winBy, system: game.system, map: game.map }); },
  }, side());
  lobbyPanel();
}
function joinGame() {
  prefs.name = cleanName($('mpname').value); save();
  const code = $('mpcode').value.trim().toUpperCase();
  if (code.length !== 5) { mpPanel('Enter the five-letter code'); return; }
  lobby = { code, seats: [], you: 0 };
  mode = 'guestLobby';
  room = joinRoom(code, prefs.name, token, {
    message: (m) => {
      if (m.t === 'lobby') { lobby.seats = m.seats; lobby.you = m.you; lobby.code = m.code; if (mode === 'guestLobby') lobbyPanel(); }
      else if (m.t === 'full' || m.t === 'kicked') { closeRoom(); mpPanel(m.why || 'Removed from the room'); }
      else if (m.t === 'start') { start(S.createGame({ seed: m.seed, players: m.players, mp: true, winBy: m.winBy, system: m.system, map: m.map }), { players: m.players, mode: 'guest', me: m.you }); }
      else if (m.t === 'snap' && mode === 'guest') { S.applySnapshot(game, m.s, me); game.acc = 0; if (m.fx) ui.pendingFx = (ui.pendingFx || []).concat(m.fx); }
      else if (m.t === 'film' && mode === 'guest') { game.film = JSON.parse(m.film); if (ended) showFilm(); }
      else if (m.t === 'paused') paused = m.paused;
    },
    error: (t) => { closeRoom(); mpPanel(t); },
    closed: () => { if (mode === 'guest' && !ended) { closeRoom(); demo(); mpPanel('The host left the game'); } },
  }, side());
  lobbyPanel();
}
function startMP() {
  const players = room.seats.map((s) => ({ faction: s.faction, name: s.name, ai: s.kind === 'ai' ? s.difficulty : null }));
  if (players.length < 2) return;
  room.start();
  const seed = rolled, map = mapPref(); rolled = newSeed();
  const g = S.createGame({ seed, players, mp: true, winBy: winBy(), system: 'vast', map });
  g.mpPlayers = players;
  room.seats.forEach((s, i) => { if (s.kind === 'human' && i > 0) room.sendTo(i, { t: 'start', seed, players, you: i, winBy: winBy(), system: g.system, map }); });
  start(g, { players, mode: 'host', me: 0 });
}
const WIN_BY = ['capital', 'conquest', 'beacons', 'ark'];
const WIN_LABEL = { capital: 'Capital', conquest: 'Every world', beacons: 'Beacons', ark: 'The Ark' };
const WIN_TEXT = { capital: 'Take the enemy capital.', conquest: 'Take every enemy world.', beacons: 'Three worlds have beacons. Each gives a point a day to its holder. First to 300 wins.', ark: 'Build the Ark at your capital and hold it.' };
const winBy = () => (WIN_BY.includes(prefs.winBy) ? prefs.winBy : prefs.conquest ? 'conquest' : 'capital');
function closeRoom() { if (room) { try { room.close(); } catch { /* gone */ } room = null; } lobby = null; }

function clickPanel(a, v) {
  if (/^c(ladder|new|fresh|pick|fleet|map|ship|start|again|resume|retry|end)$/.test(a)) { clickCampaign(a, v); sfx(['cnew', 'cstart', 'cagain'].includes(a) ? 'confirm' : 'tap'); return; }
  switch (a) {
    case 'campaign': if (inGame()) demo(); campaignPanel(); break;
    case 'title': hidePanel(); break;
    case 'setup': setupPanel(); break;
    case 'daily': setupPanel(true); break;
    case 'faction': prefs.faction = v; save(); if (panel.dataset.screen === 'campnew') campaignNew(); else if (panel.dataset.screen === 'mp') { const n = $('mpname').value, c = $('mpcode').value; prefs.name = cleanName(n); mpPanel(); $('mpcode').value = c; } else setupPanel(panel.dataset.screen === 'daily'); break;
    case 'rivals': prefs.rivals = +v; save(); setupPanel(panel.dataset.screen === 'daily'); break;
    case 'level': prefs.level = v; save(); setupPanel(panel.dataset.screen === 'daily'); break;
    case 'launch': launch(rolled); break;
    case 'launchDaily': launch(S.dailySeed().seed, true); break;
    case 'scenarios': scenariosPanel(); break;
    case 'scenario': startScenario(v); break;
    case 'manual': manualPanel(); break;
    case 'manual2': manualPanel(); panel.querySelector('[data-a="title"]').dataset.a = 'pauseBack'; break;
    case 'pauseBack': pauseMenu(); break;
    case 'mp': mpPanel(); break;
    case 'host': hostGame(); break;
    case 'join': joinGame(); break;
    case 'lobbyLevel': prefs.level = v; save(); lobbyPanel(); break;
    case 'addAI': { const taken = room.seats.map((s) => s.faction); room.addAI(prefs.level, S.POWERS[powersPref()].find((k) => !taken.includes(k)) || S.POWERS[powersPref()][1]); break; }
    case 'kick': room.remove(+v); break;
    case 'startMP': startMP(); break;
    case 'leaveLobby': closeRoom(); mode = 'demo'; mpPanel(); break;
    case 'titleMP': closeRoom(); mode = 'demo'; hidePanel(); break;
    case 'resume': paused = false; hidePanel(); break;
    case 'reload': faults.reload(lostSlot); break;
    case 'faults': copyFaults(); break;
    case 'again': if (scn) startScenario(scn.key); else if (mode === 'solo') launch(game.daily ? S.dailySeed().seed : (Math.random() * 1e9) | 0, !!game.daily); else { closeRoom(); demo(); } break;
    case 'continue': resumeSaved(); break;
    case 'quit': saveGame(); closeRoom(); hidePanel(); demo(); titleNav(); break;
    case 'sound': prefs.sound = !prefs.sound; save(); audio.setEnabled(prefs.sound); titleNav(); if (panel.dataset.screen === 'pause' && !panel.hidden) pauseMenu(); break;
    case 'music': prefs.music = !prefs.music; save(); audio.setMusic(prefs.music); titleNav(); if (panel.dataset.screen === 'pause' && !panel.hidden) pauseMenu(); break;
    case 'text': prefs.ui = prefs.ui === 1 ? 1.15 : prefs.ui > 1 ? 0.9 : 1; save(); document.documentElement.style.setProperty('--ui-mult', prefs.ui); titleNav(); break;
    case 'gfx': prefs.gfx = prefs.gfx === 'low' ? 'high' : 'low'; save(); view.setQuality(gfx()); titleNav(); if (panel.dataset.screen === 'pause' && !panel.hidden) pauseMenu(); break;
    case 'tutorial': { const players = [{ faction: 'concord', name: prefs.name || 'You' }, { faction: 'boreal', ai: LEVEL_KEYS[0] }]; start(S.createGame({ seed: 4, players }), { players, mode: 'solo', tutorial: true }); hidePanel(); break; }
    case 'winby': prefs.winBy = v; prefs.conquest = v === 'conquest'; save(); if (lobby) lobbyPanel(); else setupPanel(panel.dataset.screen === 'daily'); break;
    case 'powers': { const at = S.POWERS[powersPref()].indexOf(side()); prefs.powers = v; prefs.faction = S.POWERS[v][Math.max(0, at)]; save(); if (panel.dataset.screen === 'campnew') campaignNew(); else if (panel.dataset.screen === 'mp') mpPanel(); else setupPanel(panel.dataset.screen === 'daily'); break; }
    case 'reroll': rolled = newSeed(); if (lobby) lobbyPanel(); else setupPanel(false); break;
    case 'worlds': case 'spread': prefs[a] = v; save(); if (lobby) lobbyPanel(); else setupPanel(false); break;
    case 'share': shareReport(); break;
    default:
  }
  sfx('tap');
}
delegate(panel, clickPanel);
delegate($('title'), clickPanel);

// ---- Input: one finger turns, two pan and pinch, a tap selects and locks on, double-tap flies in ----
// (The same handling as the first Perihelion.)
const canvas = $('scene');
const pointers = new Map();
let gesture = null;
let lastTap = { t: 0, x: -99, y: -99, hit: null, list: [] };
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
const plotBurn = () => {
  const s = S.shipById(game, ui.plot.ship);
  const w = view.worldAt(ui.plot.x, ui.plot.y);
  const a = s && view.screenOfShip(s.id);
  if (!s || !w || !a) return null;
  const px = Math.hypot(ui.plot.x - a.x, ui.plot.y - a.y);
  if (px < 14) return null;
  const dx = w.x - s.x, dz = w.z - s.z, l = Math.hypot(dx, dz) || 1;
  return { type: 'burn', x: dx / l, y: 0, z: dz / l, left: Math.min(60, px / 4) };
};
let lastPreview = 0;
function plotPreview() {
  const now = performance.now();
  if (now - lastPreview < 120) return;
  lastPreview = now;
  const o = plotBurn();
  const s = S.shipById(game, ui.plot.ship);
  ui.plot.path = o && s ? S.dryRun(game, s, o, { coast: 600, maxT: 700, h: 2, every: 3 }).path : null;
}
const startPlot = (e) => {
  if (!ui.plotMode || !selShips().length) return false;
  ui.plot = { ship: selShips()[0].id, x: e.clientX, y: e.clientY, path: null };
  gesture = { kind: 'plot', mouse: e.pointerType === 'mouse' };
  return true;
};
const endPlot = (cancel) => {
  const o = !cancel && plotBurn();
  if (o) { act({ t: 'order', ids: selShips().map((s) => s.id), order: o }); sfx('confirm'); ui.plotMode = false; }
  ui.plot = null; gesture = null; ui.dragging = false;
  refreshUI();
};
/** Is this what is picked now (or, on touch with ships selected, what they are aimed at)? */
function picked(h) {
  const aim = touchInput && ui.sel.size && (ui.target != null || ui.targetShip != null);
  if (h.comet) return ui.comet;
  if (h.body != null) return aim ? ui.target === h.body : !ui.sel.size && ui.selBody === h.body;
  return ui.sel.size && !aim ? ui.sel.has(h.ship) : ui.targetShip === h.ship;
}
/**
 * What a tap means where several things are drawn over each other: the first in the list (worlds, then ships, then
 * freighters), and each tap in the same place after that the next one. The view may have glided to the first since.
 */
function choose(x, y, now) { // (now: when the finger did it, not when a busy phone got round to it)
  const L = lastTap, near = Math.hypot(x - L.x, y - L.y) < 30;
  if (L.hit && near && now - L.t < 350) { lastTap = { t: 0, x: -99, y: -99, hit: null, list: [] }; return { hit: L.hit, double: true }; }
  let list = view.pickAll(x, y), i = list.findIndex(picked), hit = list[0] || null;
  if (i < 0 && !list.length && near && now - L.t < 4000 && L.list.length > 1 && L.hit && picked(L.hit)) { list = L.list; i = list.indexOf(L.hit); hit = null; }
  // With ships selected, a world means "go there", even with one of your own ships drawn over it.
  else if (i < 0 && touchInput && ui.sel.size && hit && hit.ship != null && mine(S.shipById(game, hit.ship) || {})) hit = list.find((h) => h.body != null && !selShips().every((s) => s.at === h.body)) || hit;
  if (shiftDown && !touchInput) hit = list.find((h) => h.ship != null && mine(S.shipById(game, h.ship) || {})) || hit; // (adding to a fleet)
  else if (i === 0 || (i > 0 && near)) hit = list[(i + 1) % list.length];
  lastTap = { t: now, x, y, hit, list };
  return { hit, double: false };
}
const doTap = (x, y, t) => {
  if (live() && $('sheet').hidden) { const c = choose(x, y, t); tap(c.hit, c.double); } else tap(null, false);
  refreshUI();
};
/** Two fingers moving the map, not zooming: both have gone well over the same way, and stayed about as far apart. */
function draggedAway(g, a, b) {
  const [p, q] = g.from, ax = a.x - p.x, ay = a.y - p.y, bx = b.x - q.x, by = b.y - q.y;
  const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), least = Math.min(la, lb);
  return least > 80 && ax * bx + ay * by > 0.8 * la * lb && g.spread < least * 0.5;
}
canvas.addEventListener('pointerdown', (e) => {
  if (!game) return;
  e.preventDefault();
  try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  view.orbit.vaz = view.orbit.vpol = 0;
  if (e.pointerType === 'mouse') {
    if (e.button === 0 && startPlot(e)) return;
    // Mouse: left drags pan, right or middle drags turn the view around whatever is under the cursor.
    const turn = e.button === 2 || e.button === 1 || e.altKey;
    gesture = { kind: turn ? 'turn' : 'click', right: e.button === 2, moved: false, mouse: true, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY,
      pivot: turn && !view.following() ? view.pivotAt(e.clientX, e.clientY) : null };
    ui.dragging = true;
    return;
  }
  // The first finger down starts afresh: a finger whose lift was never reported would
  // otherwise linger and turn every one-finger drag into a pinch.
  if (e.isPrimary) pointers.clear();
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) { if (!startPlot(e)) gesture = { kind: 'tap', x0: e.clientX, y0: e.clientY }; }
  else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    ui.plot = null;
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    gesture = { kind: 'pinch', d, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, d0: d, spread: 0, from: [a, b].map((p) => ({ x: p.x, y: p.y })) };
  }
  ui.dragging = true;
});
canvas.addEventListener('pointermove', (e) => {
  if (gesture?.kind === 'plot') { ui.plot.x = e.clientX; ui.plot.y = e.clientY; plotPreview(); const p = pointers.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY; } return; }
  if (gesture?.mouse) {
    const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
    gesture.x = e.clientX; gesture.y = e.clientY;
    if (Math.hypot(e.clientX - gesture.x0, e.clientY - gesture.y0) > 5) { gesture.moved = true; if (gesture.kind === 'click') gesture.kind = 'pan'; }
    if (gesture.kind === 'pan') view.pan(dx, dy);
    if (gesture.kind === 'turn') {
      if (gesture.pivot) view.rotateAround(gesture.pivot, -dx * 0.006, -dy * 0.006);
      else view.turn(-dx * 0.006, -dy * 0.006);
    }
    return;
  }
  if (e.pointerType === 'mouse' && game) canvas.style.cursor = view.pick(e.clientX, e.clientY) ? 'pointer' : 'grab';
  const p = pointers.get(e.pointerId);
  if (!p || !gesture) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  if (gesture.kind === 'pinch') {
    if (pointers.size < 2) return;
    const [a, b] = [...pointers.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    // Two fingers drag the map and zoom toward themselves. While locked onto a world or ship,
    // a pinch just zooms about it, however fast or lopsided, until both fingers drag the map away together.
    gesture.spread = Math.max(gesture.spread, Math.abs(d - gesture.d0));
    if (view.following() && !draggedAway(gesture, a, b)) view.zoomHeld(mx, my, gesture.d / Math.max(1, d));
    else { view.pan(mx - gesture.mx, my - gesture.my); view.zoomAt(mx, my, gesture.d / Math.max(1, d), d > gesture.d0 * 1.2); } // (a drag with a little spread in it is still a drag)
    gesture.d = d; gesture.mx = mx; gesture.my = my;
    return;
  }
  if (gesture.kind === 'tap' && Math.hypot(e.clientX - gesture.x0, e.clientY - gesture.y0) > 10) gesture.kind = 'orbit';
  if (gesture.kind === 'orbit') {
    const k = 4 / window.innerHeight;
    view.turn(-dx * k, -dy * k);
    view.orbit.vaz = -dx * k; view.orbit.vpol = -dy * k;
  }
});
function endPointer(e) {
  if (gesture?.kind === 'plot') { pointers.delete(e.pointerId); endPlot(e.type === 'pointercancel'); return; }
  if (gesture?.mouse) {
    const g = gesture;
    gesture = null; ui.dragging = false;
    if (g.kind === 'click' && e.type !== 'pointercancel') doTap(e.clientX, e.clientY, e.timeStamp);
    // A right-click that did not drag: target what is under the cursor (as in the first game).
    if (g.kind === 'turn' && g.right && !g.moved && e.type !== 'pointercancel') rightClick(e.clientX, e.clientY);
    return;
  }
  if (!pointers.delete(e.pointerId)) return;
  if (gesture?.kind === 'tap' && pointers.size === 0 && e.type !== 'pointercancel') doTap(e.clientX, e.clientY, e.timeStamp);
  if (pointers.size === 0) { gesture = null; ui.dragging = false; } else gesture = { kind: 'orbit' };
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', (e) => { endPointer(e); gesture = null; ui.dragging = false; });
// Lifts the canvas doesn't hear about (released over a panel, capture lost) still end that finger.
const dropPointer = (e) => {
  if (!pointers.delete(e.pointerId)) return;
  if (gesture?.kind === 'plot') { endPlot(true); return; }
  if (pointers.size === 0) { gesture = null; ui.dragging = false; } else gesture = { kind: 'orbit' };
};
window.addEventListener('pointerup', dropPointer);
window.addEventListener('pointercancel', dropPointer);
canvas.addEventListener('lostpointercapture', dropPointer);
const resetPointers = () => { pointers.clear(); gesture = null; ui.dragging = false; ui.plot = null; pressed = null; };
window.addEventListener('blur', resetPointers);
document.addEventListener('visibilitychange', resetPointers);
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
  view.zoomToward(e.clientX, e.clientY, Math.exp(Math.max(-0.5, Math.min(0.5, dy * (e.ctrlKey ? 0.01 : 0.0015)))));
}, { passive: false });
const keys = new Set();
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'Escape') { if (!$('sheet').hidden) $('sheet').hidden = true; else if (!panel.hidden && panel.dataset.screen === 'pause') { paused = false; hidePanel(); } else if (ui.sel.size || ui.selBody != null || ui.targetShip != null || ui.comet) { clearSel(); ui.selBody = null; } else pauseMenu(); refreshUI(); return; }
  if (!live()) return;
  const k = e.key.toLowerCase();
  if ('wasdqe'.includes(k) || k.startsWith('arrow') || k === '+' || k === '=' || k === '-') { keys.add(k); e.preventDefault(); return; }
  if (e.key === ' ') { e.preventDefault(); $('pause').click(); }
  else if (e.key >= '1' && e.key <= '4' && mode === 'solo') { warp = 2 ** (+e.key - 1); refreshUI(); }
  else if (k === 'h') $('sys').click();
  else if (k === 'v') toggleWatch();
  else if (k === 'r') $('rnd').click();
  else if (k === 'f') { const s = selShips()[0]; if (s) view.watchShip(s.id); else if (ui.selBody != null) view.focus(game, ui.selBody, true); }
});
function keyNav(dt) {
  if (!keys.size) return;
  const has = (...ks) => ks.some((k) => keys.has(k));
  const sp = 600 * dt;
  if (has('a', 'arrowleft')) view.pan(sp, 0);
  if (has('d', 'arrowright')) view.pan(-sp, 0);
  if (has('w', 'arrowup')) view.pan(0, sp);
  if (has('s', 'arrowdown')) view.pan(0, -sp);
  if (has('q')) view.turn(dt * 1.2, 0);
  if (has('e')) view.turn(-dt * 1.2, 0);
  if (has('+', '=')) view.zoomBy(Math.exp(-dt * 1.5));
  if (has('-')) view.zoomBy(Math.exp(dt * 1.5));
}

// ---- The loop ---------------------------------------------------------------------------------
let last = performance.now(), uiT = 0, pathT = 0, routeT = 0, audioT = 0;
let lastRep = null, restT = 0;
function frame(nowMs) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (nowMs - last) / 1000);
  last = nowMs;
  const t = nowMs / 1000;
  if (!game) return;
  keyNav(dt);
  const hold = paused || ended || (!panel.hidden && mode === 'solo' && panel.dataset.screen === 'pause');
  let gdt = 0;
  if (mode === 'guest') { if (!paused) game.acc = Math.min(0.6, (game.acc || 0) + dt); }
  else if (!hold) {
    gdt = dt * (mode === 'solo' || mode === 'demo' ? warp : 1);
    if (!game.over) { S.step(game, gdt); if (!tut || tut.free) for (const a of ais) stepAI(game, a, gdt); }
    if ((saveT += dt) > 15) saveGame();
  }
  ui.fx = game.fx.splice(0);
  if (ui.pendingFx) { ui.fx = ui.fx.concat(ui.pendingFx); ui.pendingFx = null; }
  if (mode === 'host') {
    netFx.push(...ui.fx);
    if (nowMs - lastSnap > 250) {
      lastSnap = nowMs;
      room.seats.forEach((s, i) => { if (i > 0 && s.kind === 'human' && s.online) room.sendTo(i, { t: 'snap', s: S.snapshot(game, i), fx: netFx.slice(0, 120) }); });
      netFx = [];
      const whole = filmFor(game); // once each, and only when the match is over (as text: the network library fails on long lists)
      if (whole) room.seats.forEach((s, i) => { if (i > 0 && s.kind === 'human' && s.online && !filmSent.has(i)) { filmSent.add(i); room.sendTo(i, { t: 'film', film: JSON.stringify(whole) }); } });
    }
  }
  if (!inGame()) view.orbit.az += dt * 0.015;
  ui.warp = warp;
  if (ui.showcase) ui.panelTop = $('title').hidden ? window.innerHeight : $('nav').getBoundingClientRect().top;
  // Behind the end screen the system stands still, and the film needs the phone more: a picture a second is enough.
  if (!ended || !lastRep || nowMs - restT > 1000) { restT = nowMs; lastRep = view.render(game, ui, gdt, t); }
  const rep = lastRep;
  ui.fight = inGame() ? rep.fight : null; ui.fighting = view.fighting;
  drainEvents();
  watchComet();
  watchCapital();
  if (live()) {
    if (nowMs - pathT > 900) {
      pathT = nowMs;
      ui.paths = new Map();
      ui.eta = new Map();
      const own = ui.targetShip != null ? S.shipById(game, ui.targetShip) : null, leads = new Set();
      for (const s of [...selShips(), ...(own && own.owner === me ? [own] : [])]) {
        const L = s.order && s.order.type === 'form' ? S.shipById(game, s.order.lead) || s : s;
        if (L.at !== null || leads.has(L.id) || leads.size >= 6) continue;
        leads.add(L.id);
        const f = S.flight(game, L);
        if (!f) continue;
        ui.paths.set(L.id, f.path);
        if (f.time !== null) ui.eta.set(L.id, game.time + f.time);
      }
    }
    if (ui.target != null && nowMs - routeT > 3000) { routeT = nowMs; refreshRoutes(); }
    if (scn) { const st = scn.state(game, me); if (st.done) endPanel(st.done === 'win', st.why); }
    if (!ended && game.over) endPanel(game.over.winner === me, '');
    else if (!ended && !game.alive[me]) endPanel(false, '');
  }
  if (nowMs - uiT > 220) { uiT = nowMs; refreshUI(); }
  if (nowMs - audioT > 120) { audioT = nowMs; audio.update({ menu: !inGame() || ended, burn: inGame() ? rep.burn : 0, battle: inGame() ? rep.battle : rep.battle * 0.4, zoom: rep.zoom, paused: hold }); }
}
/** Hands over the error report and forgets it once it is copied. */
async function copyFaults() {
  const b = (panel.hidden ? $('fine') : panel).querySelector('[data-a="faults"]');
  try { await navigator.clipboard.writeText(faults.report()); faults.clear(); b.textContent = 'Copied'; } catch { b.textContent = 'Could not copy'; }
}
let noPicture = false; // (the graphics went while the end screen was up)
addEventListener('click', (e) => { if (noPicture && e.target.closest?.('[data-a="again"], [data-a="quit"], [data-a^="c"]')) { e.stopImmediatePropagation(); location.reload(); } }, true);
let lostSlot = null; // where the match was saved when the graphics went
faults.guard($('scene'), () => {
  if (mode === 'demo') return lostSlot = 'title';
  return lostSlot = canSave() && saved.store(game, ais, seats) ? (game.campaign ? 'war' : 'solo') : null;
}, () => {
  if (ended) { noPicture = true; return; } // (the result and the film are drawn without them: leave those up, and load the page again on the way out)
  if (mode === 'solo') paused = true;
  showPanel('<div class="ph"><h2>Graphics stopped</h2></div><button class="cta" data-a="reload">Reload</button>');
});
titleNav();
demo();
{ const back = faults.comeBack(); if (back === 'solo' || back === 'war') resumeSaved(saved.load(back === 'war')); }
requestAnimationFrame(frame);
// ?px: a small readout of the screen numbers, to check why something looks soft on a given phone.
if (new URLSearchParams(location.search).has('px')) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:9;font:11px/1.3 monospace;color:#fff;background:#000c;padding:4px 6px;pointer-events:none;white-space:pre';
  document.body.appendChild(el);
  setInterval(() => { const p = view._debug.px(); el.textContent = Object.entries(p).map(([k, v]) => `${k} ${typeof v === 'number' ? +v.toFixed(3) : v}`).join('\n'); }, 500);
}

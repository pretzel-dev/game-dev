// What a tap picks when things are drawn over each other: the world first, then ships, then freighters, one further each tap.
// Needs `npm run preview`. Usage: node tools/tap-check.mjs [baseUrl]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
page.setDefaultTimeout(60000);
await page.goto((process.argv[2] || 'http://localhost:4173/') + '?gfx=low');
for (const a of ['setup', 'launch']) { await page.waitForSelector(`[data-a="${a}"]`); await page.$eval(`[data-a="${a}"]`, (e) => e.click()); }
await page.waitForFunction(() => window.__perihelion && window.__perihelion.me === 0);
await page.waitForTimeout(1200);
let bad = 0;
const ok = (x, what, got) => { if (!x) bad++; console.log(`${x ? 'ok  ' : 'FAIL'} ${what}${x ? '' : ` (${JSON.stringify(got)})`}`); };
const picked = () => page.evaluate(() => { const { ui, game } = window.__perihelion; const T = ui.targetShip != null && game.ships.find((s) => s.id === ui.targetShip); return { world: ui.selBody, target: ui.target, ships: ui.sel.size, other: T ? (T.st.civil ? 'freighter' : 'ship') : null }; });
/** Where a power's capital is on the screen, once the view has stopped moving. */
async function at(who = 0) {
  let last = null;
  for (let i = 0; i < 40; i++) {
    const p = await page.evaluate((k) => { const { view, game } = window.__perihelion, p = view.screenOf(game.homes[k].id); return { x: Math.round(p.x), y: Math.round(p.y), id: game.homes[k].id, list: view.pickAll(p.x, p.y) }; }, who);
    if (last && p.list.length && Math.hypot(p.x - last.x, p.y - last.y) < 2) return p;
    last = p; await page.waitForTimeout(250);
  }
  return last;
}
const tap = async (p) => { await page.touchscreen.tap(p.x, p.y); await page.waitForTimeout(500); return picked(); };
// The capital from far enough out that its ships and a freighter are drawn on top of it.
const set = (far) => page.evaluate((d) => {
  const { view, game, ui } = window.__perihelion, h = game.homes[0], f = game.ships.find((s) => s.owner === 0 && s.st.civil && s.at !== null) || game.ships.find((s) => s.owner === 0 && s.st.civil);
  view.turn(0, 0); view.endWatch(); view.orbit.goalDist = null; view.focus(game, h.id, false); view.orbit.dist = d;
  ui.sel.clear(); ui.selBody = null; ui.target = null; ui.targetShip = null;
  if (f) { f.order = null; f.at = h.id; }
  return !!f;
}, far);
await set(240); await page.waitForTimeout(400);
const p = await at();
ok(p.list.length >= 2 && p.list[0].body != null, 'the world is first in the list, with ships after it', p);
const home = p.list[0].body;
let r = await tap(p); ok(r.world === home && !r.ships, 'the first tap picks the world', r);
r = await tap(p); ok(r.ships > 0 && r.world == null, 'the second picks the ships there', r);
const seen = [];
for (let i = 0; i < p.list.length; i++) { r = await tap(p); seen.push(r.world === home ? 'world' : r.ships ? 'ships' : r.other); }
ok(seen.includes('world'), 'and further taps come round to the world again', seen);
// Quick double tap: comes in on the first thing, not on to the next.
await set(240); await page.waitForTimeout(400);
const q = await at();
// (sent with the times a finger would make, or a slow test machine turns it into two taps)
const cdp = await page.context().newCDPSession(page), t0 = Date.now() / 1000;
await Promise.all([[0, 1], [0.05, 0], [0.16, 1], [0.21, 0]].map(([dt, down]) => cdp.send('Input.dispatchTouchEvent', { type: down ? 'touchStart' : 'touchEnd', touchPoints: down ? [{ x: q.x, y: q.y }] : [], timestamp: t0 + dt })));
await page.waitForTimeout(400);
r = await picked(); ok(r.world === home, 'a double tap stays with the world', r);
// With ships selected, a tap on another world aims at it, and one more at the ship there.
await page.evaluate(() => { const { view, game, ui } = window.__perihelion, w = game.homes[1]; view.endWatch(); view.focus(game, w.id, false); view.orbit.goalDist = null; view.orbit.dist = 240; ui.selBody = null; ui.targetShip = null; ui.dev = true; for (const s of game.ships) if (s.owner === 0 && !s.st.civil) ui.sel.add(s.id); });
await page.waitForTimeout(400);
const e = await at(1);
r = await tap(e); ok(r.target === e.id && r.ships > 0, 'with ships selected, a tap on a world aims at it', r);
r = await tap(e); ok(r.target == null ? r.other === 'ship' || r.other === 'freighter' : r.target === e.id, 'and again aims at what is there', r);
await browser.close();
process.exit(bad ? 1 : 0);

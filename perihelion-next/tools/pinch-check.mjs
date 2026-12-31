// Two fingers on a phone: a pinch keeps hold of what is picked however fast or lopsided it is, and a two-finger drag lets go.
// Needs `npm run preview`. Usage: node tools/pinch-check.mjs [baseUrl] [hold|moon] (one half only; both without)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
page.setDefaultTimeout(60000);
await page.goto((process.argv[2] || 'http://localhost:4173/') + '?gfx=low');
await page.waitForSelector('[data-a="setup"]');
await page.$eval('[data-a="setup"]', (e) => e.click());
await page.waitForSelector('[data-a="launch"]');
await page.$eval('[data-a="launch"]', (e) => e.click());
await page.waitForFunction(() => window.__perihelion && window.__perihelion.me === 0);
await page.waitForTimeout(1500);
const cdp = await page.context().newCDPSession(page);
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
/** Two fingers from one pair of places to another, in a few big steps (a quick flick). */
async function fingers(a, b, steps = 4) {
  await touch('touchStart', [a[0]]); await touch('touchStart', a);
  for (let i = 1; i <= steps; i++) await touch('touchMove', a.map((p, n) => p.map((v, k) => v + (b[n][k] - v) * i / steps)));
  await touch('touchEnd', [a[0]].map(() => b[0])); await touch('touchEnd', []);
  await page.waitForTimeout(250);
}
const M = [195, 330];
const CASES = [
  ['thumb still, finger flicks out', [M, [205, 300]], [M, [350, 90]], true],
  ['thumb still, finger flicks in', [[60, 560], [340, 100]], [[60, 560], [90, 500]], true],
  ['both apart, hand drifting', [[180, 330], [210, 300]], [[120, 260], [370, 80]], true],
  ['thumb still, long stretch across the screen', [[60, 560], [100, 500]], [[60, 560], [360, 100]], true],
  ['both fingers drag the map', [[120, 200], [200, 200]], [[220, 420], [300, 420]], false],
];
const picks = { world: () => { const { view, game } = window.__perihelion; view.focus(game, game.homes[0], false); }, ship: () => { const { view, game } = window.__perihelion; view.followShip(game.ships.find((s) => s.owner === 0).id); } };
let bad = 0;
const part = process.argv[3];
if (part !== 'moon') for (const [what, pick] of Object.entries(picks)) for (const [name, a, b, holds] of CASES) {
  await page.evaluate(() => { const v = window.__perihelion.view; v.endWatch(); v.orbit.goalDist = null; v.orbit.dist = 40; });
  await page.evaluate(`(${pick.toString()})()`);
  await page.waitForTimeout(500);
  const d0 = await page.evaluate(() => window.__perihelion.view.orbit.dist);
  await fingers(a, b);
  const r = await page.evaluate(() => { const v = window.__perihelion.view; return { held: v.following(), d: v.orbit.dist }; });
  const ok = r.held === holds; if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}: ${name}: ${r.held ? 'held' : 'let go'}, distance ${d0.toFixed(1)} to ${r.d.toFixed(1)}`);
}
// A fleet picked, the view dragged over to a moon: pinching there comes right in on the moon, and the fleet stays picked.
if (part !== 'hold') {
await page.evaluate(() => {
  const P = window.__perihelion, { view, game, ui } = P, mine = game.ships.filter((s) => s.owner === 0 && !s.st.civil).map((s) => s.id);
  ui.sel = new Set(mine); view.followShip(mine[0]);
  const m = game.bodies.find((b) => b.kind === 'moon' && b.parent === (game.homes[0].parent ?? game.homes[0].id)); window.MOON = m.id;
  view.orbit.goalDist = null; view.orbit.dist = 260;
});
await page.waitForTimeout(600);
const moon = () => page.evaluate(() => { const v = window.__perihelion.view, q = v.screenOf(window.MOON); return { x: q.x, y: q.y, d: v.orbit.dist, on: v.orbit.follow === window.MOON, size: window.__perihelion.game.bodies[window.MOON].size, picked: window.__perihelion.ui.sel.size }; });
for (const drag of [true, false]) {
  // (from above, with the moon up the screen, clear of the panel, and as far out as shows the moon: systems differ)
  await page.evaluate(() => { const { view, ui, game } = window.__perihelion; view.followShip([...ui.sel][0]); view.turn(0, 0); view.orbit.goalDist = null; view.orbit.pol = 0.3; { const s = game.ships.find((x) => ui.sel.has(x.id)), q = game.bp[window.MOON]; view.orbit.az = Math.atan2(q.x - s.x, q.z - s.z) + Math.PI; } view.orbit.dist = game.bodies[window.MOON].r * 3.2; });
  await page.waitForTimeout(700);
  let m = await moon();
for (let n = 0; drag && n < 3; n++) { await page.evaluate(([x, y]) => window.__perihelion.view.pan(x, y), [195 - m.x, 300 - m.y]); await page.waitForTimeout(150); m = await moon(); } // (let go of the fleet, over the moon)
  for (let i = 0; i < 9; i++) { m = await moon(); if (m.on && m.d < m.size * 3) break; const x = Math.max(60, Math.min(330, m.x)), y = Math.max(120, Math.min(600, m.y)); await fingers([[x - 20, y], [x + 20, y]], [[x - 50, y], [x + 50, y]]); }
  m = await moon();
  const ok = m.on && m.d < m.size * 4 + 1 && m.picked > 0; if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} fleet picked, pinch on a moon${drag ? ' after dragging to it' : ''}: ${JSON.stringify(m)}`);
}
}
await browser.close();
process.exit(bad ? 1 : 0);

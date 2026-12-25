// Two fingers on a phone: a pinch keeps hold of what is picked however fast or lopsided it is, and a two-finger drag lets go.
// Needs `npm run preview`. Usage: node tools/pinch-check.mjs [baseUrl]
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
for (const [what, pick] of Object.entries(picks)) for (const [name, a, b, holds] of CASES) {
  await page.evaluate(() => { const v = window.__perihelion.view; v.endWatch(); v.orbit.goalDist = null; v.orbit.dist = 40; });
  await page.evaluate(`(${pick.toString()})()`);
  await page.waitForTimeout(500);
  const d0 = await page.evaluate(() => window.__perihelion.view.orbit.dist);
  await fingers(a, b);
  const r = await page.evaluate(() => { const v = window.__perihelion.view; return { held: v.following(), d: v.orbit.dist }; });
  const ok = r.held === holds; if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}: ${name}: ${r.held ? 'held' : 'let go'}, distance ${d0.toFixed(1)} to ${r.d.toFixed(1)}`);
}
await browser.close();
process.exit(bad ? 1 : 0);

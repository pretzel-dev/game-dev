// A phone drops the page's graphics: the match must come back where it was. And an error must end up in the report.
// Needs `npm run preview`. Usage: node tools/recover-check.mjs [baseUrl]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
page.setDefaultTimeout(150000); // (the release machine draws in software and has taken over a minute to load)
const click = async (a) => { await page.waitForSelector(`[data-a="${a}"]`); await page.$eval(`[data-a="${a}"]`, (e) => e.click()); };
const lose = () => page.evaluate(() => { const c = document.getElementById('scene'); (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context').loseContext(); });
const playing = () => page.waitForFunction(() => window.__perihelion?.game?.time > 0 && window.__perihelion.me === 0);
const results = [];
const t0 = Date.now();
const say = (name, ok, more = '') => { results.push(ok); console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${ok ? 'ok  ' : 'FAIL'} ${name} ${more}`); };
await page.goto((process.argv[2] || 'http://localhost:4173/') + '?gfx=low');
await click('setup'); await click('launch'); await playing();
await page.waitForTimeout(3000);
const was = await page.evaluate(() => { const { game } = window.__perihelion; game.credits[0] = 4321; window.old = true; return { seed: game.seed, t: game.time }; });
await lose();
await page.waitForFunction(() => !window.old && document.querySelector('[data-a="resume"]'));
const now = await page.evaluate(() => { const { game } = window.__perihelion; return { seed: game.seed, t: game.time, cr: game.credits[0] }; });
say('the match comes back, paused, where it was', now.seed === was.seed && now.t >= was.t - 1 && now.cr >= 4321, JSON.stringify(now));
await page.waitForTimeout(1500);
// As if the load had taken two minutes: the wait must count from when the match was back, or a slow phone reloads for ever.
await page.evaluate(() => { const now = Date.now; Date.now = () => now() + 120000; });
await lose();
await page.waitForSelector('[data-a="reload"]');
say('a second loss straight away asks instead of going round in circles', true);
await click('reload');
await page.waitForFunction(() => document.querySelector('[data-a="resume"]'));
await page.evaluate(() => { setTimeout(() => { throw new Error('made for the test'); }, 0); });
await page.waitForTimeout(300);
await click('resume'); await page.evaluate(() => document.getElementById('menuBtn').click());
await page.waitForSelector('#panel [data-a="faults"]'); // (the title has one too, out of sight)
await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
const kept = await page.evaluate(() => localStorage.getItem('perihelion2-faults'));
say('errors are kept for the report', kept.includes('made for the test') && kept.includes('Graphics lost'));
await page.$eval('#panel [data-a="faults"]', (e) => e.click());
await page.waitForTimeout(400);
const copied = await page.evaluate(async () => ({ text: await navigator.clipboard.readText(), left: localStorage.getItem('perihelion2-faults') }));
say('the report copies, and is then forgotten', copied.text.includes('made for the test') && !copied.left);
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);

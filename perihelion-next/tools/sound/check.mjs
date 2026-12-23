// Plays every sound in a real browser: decoding, voices, the score, and the game with the audio files blocked.
// Needs the built game served (npm run build && npx vite preview --port 4188).
//   node tools/sound/check.mjs [baseUrl] [sounds|score|blocked]   (one part at a time: rendering in software is slow)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = (process.argv[2] || 'http://localhost:4188/') + '?gfx=low';
const part = process.argv[3] || 'all', wants = (k) => part === 'all' || part === k;
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const fails = [];
const ok = (what, pass, info = '') => { console.log(`${pass ? 'ok  ' : 'FAIL'} ${what} ${info}`); if (!pass) fails.push(what); };
const dbg = (page) => page.evaluate(() => window.__perihelion.audio._debug());

async function open(block) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  const errors = [], asked = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !(block && /Failed to load resource/.test(m.text()))) errors.push(m.text().slice(0, 200)); });
  page.on('request', (r) => { if (/\.m4a/.test(r.url())) asked.push(r.url()); });
  if (block) await page.route('**/*.m4a', (r) => r.abort());
  await page.goto(base);
  await page.waitForFunction(() => window.__perihelion && window.__perihelion.audio._debug);
  return { page, errors, asked };
}
const click = (page, sel) => page.$eval(sel, (el) => el.click());
const until = (page, f, arg, timeout = 40000) => page.waitForFunction(f, arg, { timeout }).then(() => true, () => false);

if (wants('sounds')) {
  const { page, errors, asked } = await open(false);
  await page.waitForTimeout(1500);
  ok('nothing fetched before a tap', asked.length === 0, `${asked.length} files`);
  await page.touchscreen.tap(195, 60);
  const loaded = await until(page, () => { const d = window.__perihelion.audio._debug(); return d.types.every((t) => d.takes[t]) && d.loops.length === 3; });
  let d = await dbg(page);
  ok('every type has takes', loaded, `${Object.values(d.takes).reduce((a, b) => a + b, 0)} takes, loops ${d.loops.join(' ')}`);
  ok('menu music plays', await until(page, () => window.__perihelion.audio._debug().score.playing === 'menu'));
  ok('only one track fetched', asked.filter((u) => /music-/.test(u)).length === 1);
  const silent = [];
  for (const t of d.types) {
    const n = await page.evaluate((x) => { const a = window.__perihelion.audio, b = a._debug().voices; a.play(x, { pan: 0.3, gain: 0.8 }); return a._debug().voices - b; }, t);
    if (n !== 1) silent.push(`${t}(${n})`);
    await page.waitForTimeout(350);
  }
  ok('every type plays', !silent.length, silent.join(' '));
  // a battle's worth of sound, faster than any real one
  const most = await page.evaluate(async () => {
    const a = window.__perihelion.audio, k = ['rail', 'railHit', 'pdc', 'pdcKill', 'torpLaunch', 'torpHit', 'boom', 'silenced', 'lost', 'alarm', 'system']; let voices = 0, nodes = 0;
    for (let i = 0; i < 300; i++) { for (let j = 0; j < 4; j++) a.play(k[(i * 3 + j * 5) % k.length], { pan: Math.random() * 2 - 1, gain: Math.random() }); const d = a._debug(); voices = Math.max(voices, d.voices); nodes = Math.max(nodes, d.nodes); await new Promise((r) => setTimeout(r, 25)); }
    return { voices, nodes };
  });
  ok('voices stay bounded', most.voices <= 30, JSON.stringify(most));
  await page.waitForTimeout(10000);
  d = await dbg(page);
  ok('voices are let go', d.voices <= 2 && d.nodes < 20, `${d.voices} voices, ${d.nodes} nodes`);
  ok('no errors', !errors.length, errors.join(' | '));
  await page.context().close();
}
if (wants('score')) { // the score follows the game
  const { page, errors } = await open(false);
  await page.touchscreen.tap(195, 60);
  await click(page, '[data-a="setup"]'); await click(page, '[data-a="launch"]');
  const plays = (k) => until(page, (x) => window.__perihelion.audio._debug().score.playing === x, k);
  ok('calm in a new game', await plays('calm'));
  await page.evaluate(() => window.__perihelion.audio.play('alarm'));
  ok('tense after an alarm', await plays('tense'));
  // a real fight: their warships put beside ours
  await page.evaluate(() => { const { game } = window.__perihelion; const m = game.ships.find((s) => s.owner === 0 && !s.st.civil); let i = 0;
    for (const s of game.ships) if (s.owner === 1 && !s.st.civil) { Object.assign(s, { at: m.at, order: null, x: m.x + 1 + i, y: m.y, z: m.z, vx: m.vx, vy: m.vy, vz: m.vz }); i++; } });
  ok('battle music in a fight', await plays('battle'), JSON.stringify((await dbg(page)).score));
  let top = 0; for (let i = 0; i < 20; i++) { top = Math.max(top, (await dbg(page)).voices); await page.waitForTimeout(250); }
  ok('voices in the fight', top <= 30, String(top));
  // the two switches
  await page.evaluate(() => document.getElementById('menuBtn').click());
  await page.waitForSelector('#panel [data-a="music"]');
  await click(page, '#panel [data-a="music"]');
  ok('music switch', await until(page, () => window.__perihelion.audio._debug().score.playing === null) && /Music off/.test(await page.textContent('#panel')) && await page.evaluate(() => JSON.parse(localStorage.getItem('perihelion2')).music === false));
  await click(page, '#panel [data-a="sound"]');
  ok('both off stops the sound clock', await until(page, () => window.__perihelion.audio._debug().state === 'suspended'));
  await click(page, '#panel [data-a="music"]');
  ok('music alone runs it again', await until(page, () => window.__perihelion.audio._debug().state === 'running'));
  ok('no errors', !errors.length, errors.join(' | '));
  await page.context().close();
}
if (wants('blocked')) {
  const { page, errors } = await open(true);
  await page.touchscreen.tap(195, 60);
  await page.waitForTimeout(3000);
  await page.evaluate(() => { const a = window.__perihelion.audio; for (const t of a._debug().types) a.play(t); });
  await click(page, '[data-a="setup"]'); await click(page, '[data-a="launch"]');
  const t0 = await page.evaluate(() => window.__perihelion.game.time);
  ok('files blocked: the game runs', await until(page, (t) => window.__perihelion.game.time > t + 1, t0));
  const d = await dbg(page);
  ok('files blocked: silence and no errors', d.voices === 0 && !errors.length, errors.join(' | '));
}
await browser.close();
console.log(fails.length ? `${fails.length} failed` : 'all passed');
process.exit(fails.length ? 1 : 0);

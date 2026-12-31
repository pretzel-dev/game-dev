// Rules that code must keep, checked by reading it (about a second; part of `npm run check`, so a break blocks the deploy).
// When a mistake is fixed that could come back, add a rule here with the reason in its message.
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const files = walk(join(root, 'src')), src = files.filter((f) => f.endsWith('.js'));
const name = (f) => f.slice(root.length + 1);
// Comments out, so that a rule named in one does not count (a // after a colon is a web address).
const bare = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const code = new Map(src.map((f) => [name(f), bare(readFileSync(f, 'utf8'))]));
const bad = [];
/** No match of `re` in these files. */
function never(list, re, why) {
  for (const f of list) code.get(f).split('\n').forEach((l, i) => { if (re.test(l)) bad.push(`${f}:${i + 1} ${why}\n    ${l.trim().slice(0, 120)}`); });
}
const all = [...code.keys()];
const rules = ['sim', 'ai', 'campaign', 'comet', 'layout', 'film', 'names', 'scenarios'].map((f) => `src/${f}.js`);

// The rules run without a page, and the same seed gives the same match (saves, the daily system and guests need it).
never(rules, /\b(document|window|navigator)\s*\./, 'the rules must not touch the page');
never(rules, /from '(three|\.\/render|\.\/gfx)/, 'the rules must not draw');
never(rules, /Math\.random|performance\.now/, 'use game.rand or game.time, or a seed plays differently each time');
// True scale: the graphics card cannot hold places that far out.
never(all.filter((f) => f.startsWith('src/gfx') || f === 'src/render.js'), /viewMatrix\s*\*\s*modelMatrix/, 'use modelViewMatrix * position, or it shakes at true scale');
// Every player order goes through act(), or guests in multiplayer cannot give it.
{
  const m = code.get('src/main.js'), from = m.indexOf('\nfunction apply('), to = m.indexOf('\n}\n', from);
  if (from < 0) bad.push('src/main.js: apply() has moved, so the orders rule no longer knows where to look');
  code.set('src/main.js (outside apply)', m.slice(0, from) + m.slice(from, to).replace(/[^\n]/g, ' ') + m.slice(to));
  never(['src/main.js (outside apply)'], /\bS\.(setOrder|orderShip|startResearch|sendAgent|sabotage|demolish|buyWorld)\(/, 'orders go through act()');
}
// The wording the owner asked for.
never(['src/main.js', 'src/tutorial.js', 'src/campaignui.js'], /`[^`]*\}\s?\/s(ec)?\b[^`]*`/, 'show times and rates by the calendar (mmss, rate), not in seconds');
never(all, /\b(Rocinante|Donnager|Epstein|Protogen|Protomolecule|Belter|Beltalowda|MCRN|Tycho Station|Canterbury|Nauvoo|Medina)\b/i, 'no names from The Expanse');

// Every button a player presses to do something says what it does on the first tap.
{
  const m = code.get('src/main.js'), at = m.indexOf('const HINT = {'), block = m.slice(at, m.indexOf('\n};', at));
  const hints = new Set([...block.matchAll(/^\s*'?([\w:]+)'?:/gm)].map((x) => x[1].split(':')[0]));
  const info = m.slice(m.indexOf('function infoOf'), m.indexOf('function infoOf') + 6000);
  const plain = new Set(['slot', 'none']); // (open a list, or are not buttons)
  for (const [, a] of m.matchAll(/\btile\('(\w+)'/g)) if (!hints.has(a) && !plain.has(a) && !new RegExp(`a === '${a}'`).test(info)) { bad.push(`src/main.js: the button '${a}' has no line in HINT`); plain.add(a); }
}
// A planet's shaders measure from its own centre: in plain world places its thin air came out as grain at true scale.
{
  const planets = code.get('src/gfx/planets.js'), live = planets.slice(planets.indexOf('export function surfaceMaterial'));
  if (/cameraPosition/.test(live) || /vWorld = wp/.test(live)) bad.push('src/gfx/planets.js: use uEye and places from the centre (vWorld), not cameraPosition or world places');
  if (/pmrem\.fromCubemap\(cubeRT/.test(code.get('src/gfx/sky.js'))) bad.push('src/gfx/sky.js: make the sky light from the small copy (the big one takes 190 MB)');
}
// A rail shot's two ends each stay with their own ship (the owner saw them shoot off sideways).
if (/fx\.beam\((?![^;]*\bown\))/.test(code.get('src/render.js'))) bad.push("src/render.js: fx.beam needs the shooter's speed as well (own)");
for (const l of code.get('src/sim.js').split('\n')) if (/type: 'rail'/.test(l) && !/\bv: /.test(l)) bad.push("src/sim.js: a rail shot needs v, the speed of what it is fired at");
// What a player downloads: each file and the lot. Raise a limit on purpose, not by accident.
{
  const MB = 1048576, assets = walk(join(root, 'src/assets')).map((f) => [name(f), statSync(f).size]);
  for (const [f, n] of assets) if (n > 3.6 * MB) bad.push(`${f} is ${(n / MB).toFixed(1)} MB (limit 3.6)`);
  const sum = assets.reduce((n, a) => n + a[1], 0);
  if (sum > 58 * MB) bad.push(`src/assets is ${(sum / MB).toFixed(1)} MB in all (limit 58)`);
  // A model whose shade map is missing draws flat, and nothing says so.
  for (const [f] of assets) if (f.endsWith('.glb') && !assets.some(([g]) => g === f.replace('.glb', '-bake.webp'))) bad.push(`${f} has no shade map beside it`);
}
// Nothing installed that is not used.
{
  const text = [...code.values()].join('\n'), deps = Object.keys(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies);
  for (const d of deps) if (!text.includes(`'${d}`)) bad.push(`package.json: ${d} is not used`);
}
if (bad.length) console.log(bad.join('\n'));
console.log(bad.length ? `${bad.length} rule(s) broken` : 'All rules kept');
process.exit(bad.length ? 1 : 0);

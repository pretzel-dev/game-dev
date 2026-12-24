// The campaign's screens, as text for the panel in main.js, which owns the buttons (`data-a="c…"`).
// Rules and data are in campaign.js.
import { icon, glyph } from './icons.js';
import { SYSTEMS, CLASSES, FACTIONS, PERKS, REFITS, rankOf } from './sim.js';
import { LEVELS } from './ai.js';
import { FACTION_COLORS } from './render.js';
import * as C from './campaign.js';

export const CAMP_HINT = {
  cladder: 'How good the AI is in the first war. It gets better.',
  cpick: 'Pick this system.',
  cship: 'Take or leave this ship.',
  cfleet: 'Choose which ships come along.',
  cstart: 'Start the war.',
  cretry: 'The same war, with the ships you had before it.',
  cend: 'Ends the campaign.',
};
const RANKS = ['', 'Seasoned', 'Veteran', 'Elite'];
const PERK = Object.fromEntries(PERKS.flat().map((p) => [p.key, p.name]));
const WIN = { capital: 'Capital', beacons: 'Beacons', ark: 'The Ark' };
const KIND = { vast: 'True scale', red: 'Red dwarf', dust: 'Young' };
const STAR = { vast: '#fff6e4', red: '#ff7a55', dust: '#e8b98a' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const stat = (label, value) => `<span class="st"><i>${label}</i>${value}</span>`;
const cta = (a, label, ghost = false) => `<button class="cta ${ghost ? 'ghost' : ''}" data-a="${a}" title="${CAMP_HINT[a] || ''}">${label}</button>`;

/** The star map: five steps from left to right, two systems at each. */
function map(c) {
  const W = 340, H = 150, h = (n) => { const x = Math.sin((c.id % 9973) + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  const at = (w, i) => ({ x: 34 + w * 68 + (h(w * 2 + i) - 0.5) * 16, y: (i ? 106 : 40) + (h(w * 2 + i + 40) - 0.5) * 22 });
  let far = '', lines = '', nodes = '';
  for (let i = 0; i < 70; i++) far += `<circle cx="${(h(i + 100) * W).toFixed(1)}" cy="${(h(i + 300) * H).toFixed(1)}" r="${(0.3 + h(i + 500) * 0.45).toFixed(2)}" fill="#cfd8dc" opacity="${(0.15 + h(i + 700) * 0.35).toFixed(2)}"/>`;
  const here = c.war < C.WARS ? c.war : -1;
  for (let w = 1; w < C.WARS; w++) {
    for (const a of [0, 1]) for (const b of [0, 1]) {
      const gone = w <= c.path.length && c.path[w - 1] === a, done = gone && c.path[w] === b, next = gone && w === here;
      if (!done && !next && w <= here) continue; // (ways not taken)
      const p = at(w - 1, a), q = at(w, b), l = Math.hypot(q.x - p.x, q.y - p.y), k = 9 / l;
      const lit = done || (next && c.pick === b);
      lines += `<line x1="${(p.x + (q.x - p.x) * k).toFixed(1)}" y1="${(p.y + (q.y - p.y) * k).toFixed(1)}" x2="${(q.x - (q.x - p.x) * k).toFixed(1)}" y2="${(q.y - (q.y - p.y) * k).toFixed(1)}" stroke="#eceff0" stroke-width="${lit ? 1.1 : 0.6}" opacity="${lit ? 0.95 : next ? 0.45 : 0.13}"/>`;
    }
  }
  c.wars.forEach((pair, w) => pair.forEach((o, i) => {
    const p = at(w, i), won = c.path[w] === i, open = w === here && c.stage !== 'over', picked = open && c.pick === i, fell = w === here && c.stage === 'over' && c.pick === i, on = won || open || fell;
    const b = 9, t = 4;
    nodes += `<g ${open && c.stage === 'pick' ? `data-a="cpick" data-v="${i}" class="tapn"` : ''}><circle cx="${p.x}" cy="${p.y}" r="20" fill="transparent"/>`
      + (on ? `<circle cx="${p.x}" cy="${p.y}" r="7.5" fill="${STAR[o.system]}" opacity="0.12"/><circle cx="${p.x}" cy="${p.y}" r="${o.system === 'red' ? 2.6 : 3.3}" fill="${STAR[o.system]}"/>` : `<circle cx="${p.x}" cy="${p.y}" r="1.7" fill="#959c9e" opacity="${w < here || here < 0 ? 0.35 : 0.8}"/>`)
      + (won ? `<circle cx="${p.x}" cy="${p.y}" r="6.5" fill="none" stroke="#eceff0" stroke-width="0.9"/>` : '')
      + (picked || fell ? `<path d="${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => `M${p.x + x * b},${p.y + y * (b - t)}V${p.y + y * b}H${p.x + x * (b - t)}`).join('')}" fill="none" stroke="${fell ? '#ff4a3d' : '#fff'}" stroke-width="1.2"/>` : '')
      + (on ? `<text x="${p.x}" y="${p.y + (i ? 21 : -14)}" text-anchor="middle" fill="${fell ? '#ff4a3d' : open && !picked ? '#959c9e' : '#eceff0'}">${o.name}</text>` : '') + '</g>';
  }));
  return `<svg class="cmap" viewBox="0 0 ${W} ${H}">${far}${lines}${nodes}</svg>`;
}
const rivals = (o) => o.rivals.map((f) => `<em style="color:${FACTION_COLORS[f]}">${FACTIONS[f].short}</em>`).join(' ');
const war = (c, o, i, on, tap) => `<button class="opt camp ${on ? 'on' : ''}" ${tap ? `data-a="cpick" data-v="${i}" title="${CAMP_HINT.cpick}"` : 'disabled'}><div><b>${o.name}</b><div class="sts">${stat(o.rivals.length > 1 ? 'Rivals' : 'Rival', rivals(o))}${stat('AI', LEVELS[o.level].name)}${stat('Fleet', C.foeCount(c, o))}${stat('System', KIND[o.system] || SYSTEMS[o.system].name)}${stat('Win by', WIN[o.winBy])}</div>${o.prize ? `<div class="sts prize">${stat('Prize', C.prizeName(o.prize))}</div>${on ? `<span class="sub2">${C.prizeText(o.prize)}</span>` : ''}` : ''}</div><span class="mark">${icon('check')}</span></button>`;
const won = (c) => (c.prizes.length ? `<p class="lbl">Prizes</p><div class="sts">${c.prizes.map((p) => (p.kind === 'tech' ? stat(p.line === 'intel' ? 'Intelligence' : p.line, C.prizeStep(p).name) : `<span class="st">${C.prizeName(p)}</span>`)).join('')}</div>` : '');
const ship = (c, s, i, pick) => {
  const on = pick && c.take.includes(i), about = [CLASSES[s.cls].name, RANKS[rankOf(s)]].filter(Boolean).join(' · ');
  const more = [s.perks.length ? stat('Crew', s.perks.map((k) => PERK[k]).join(', ')) : '', s.mod ? stat('Module', REFITS[s.mod].name) : '', s.kills ? stat('Kills', s.kills) : ''].join('');
  return `<${pick ? 'button' : 'div'} class="opt camp ${on ? 'on' : ''} ${pick && !on && c.take.length >= C.places(c) ? 'full' : ''}" ${pick ? `data-a="cship" data-v="${i}" title="${CAMP_HINT.cship}"` : ''}>${glyph(s.cls, FACTION_COLORS[c.faction])}<div><b>${esc(s.name)}</b><span>${about}</span>${more ? `<div class="sts">${more}</div>` : ''}</div><span class="mark">${icon('check')}</span></${pick ? 'button' : 'div'}>`;
};

/** A new campaign: your side and how hard. */
export const newPanel = (head, sides, seg, ladder) => `${head}${sides}<p class="lbl">AI at the start</p>${seg('cladder', C.LADDER_KEYS, ladder, (k) => k[0].toUpperCase() + k.slice(1))}<div class="sts">${stat('Wars', C.WARS)}${stat('Retries', 1)}</div>${cta('cnew', 'Start')}`;

/** The map, and what comes next. `saved`: the war under way is there to go on with. `sure`: End was pressed once. */
export function mapPanel(c, head, saved, sure) {
  const o = C.current(c), over = c.stage === 'over';
  let h = head + map(c) + `<div class="sts">${over ? '' : stat('War', `${c.war + 1}/${C.WARS}`)}${over ? stat('Wars won', `${c.path.length}/${C.WARS}`) : ''}${c.war ? stat('Ships', c.roster.length) : ''}${over ? '' : stat('Retries', c.retry ? 1 : 0)}</div>`;
  if (over) {
    h += `<p class="lbl">Wars</p><div class="tally camp">${c.log.map((l) => `<span>${l.name}</span><b class="${l.won ? 'best' : ''}">${l.won ? 'Won' : 'Lost'}</b>`).join('')}</div>` + won(c);
    if (c.roster.length) h += `<p class="lbl">Ships</p><div class="opts">${c.roster.map((s, i) => ship(c, s, i, false)).join('')}</div>`;
    return h + cta('cfresh', 'New campaign');
  }
  if (c.stage === 'pick') h += `<div class="opts">${C.choices(c).map((x, i) => war(c, x, i, c.pick === i, true)).join('')}</div>`;
  else h += `<div class="opts">${war(c, o, c.pick, true, false)}</div>`;
  h += won(c);
  if (c.stage === 'pick') h += c.pick == null ? '' : c.roster.length ? cta('cfleet', 'Choose ships') : cta('cstart', 'Start');
  else if (c.stage === 'lost') h += cta('cretry', 'Try again');
  else if (c.stage === 'fleet') h += cta('cfleet', 'Choose ships');
  else h += cta(saved ? 'cresume' : 'cagain', saved ? 'Continue' : 'Start');
  return h + cta('cend', sure ? 'End it now' : 'End campaign', true);
}
/** Which ships come along. */
export function fleetPanel(c, head, sure = false) {
  const fresh = C.newShips(c), n = (k) => c.prizes.filter((p) => p.kind === k).length;
  const also = Object.entries(fresh.reduce((m, k) => ({ ...m, [k]: (m[k] || 0) + 1 }), {}));
  return `${head}<div class="sts">${c.roster.length ? stat('Taking', `${c.take.length}/${Math.min(C.places(c), c.roster.length)}`) : ''}${stat('To', C.current(c).name)}</div><div class="opts">${c.roster.map((s, i) => ship(c, s, i, true)).join('')}</div>`
    + `<p class="lbl">Also</p><div class="sts">${also.map(([k, v]) => stat(`New ${CLASSES[k].name.toLowerCase()}`, v)).join('')}${stat('Credits', 300 + 300 * n('credits'))}${n('agent') ? stat('Agents', n('agent')) : ''}</div>`
    + cta('cstart', 'Start') + (c.again ? cta('cend', sure ? 'End it now' : 'End campaign', true) : '');
}
/** The line under Victory or Defeat, and its buttons. */
export const endTag = (c, warNo) => `War ${warNo + 1}/${C.WARS}`;
export function endBits(c, didWin) {
  const p = didWin && c.stage !== 'over' ? c.prizes[c.prizes.length - 1] : null;
  return `<div class="sts">${p ? stat('Prize', C.prizeName(p)) : ''}${didWin ? stat('Ships left', c.roster.length) : stat('Retries', c.stage === 'lost' ? 1 : 0)}</div>`;
}
export const endButton = (c) => (c.stage === 'lost' ? cta('cretry', 'Try again') : cta('campaign', c.stage === 'over' ? 'Campaign' : 'Next war'));

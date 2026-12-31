// When something goes wrong on a player's device: errors are kept to copy out from the menu, and a phone that drops
// the page's graphics (Safari does this to pages in the background) gets the page loaded again where the match was.
const KEY = 'perihelion2-faults', BACK = 'perihelion2-back';
const MOST = 8;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const write = (l) => { try { if (l.length) localStorage.setItem(KEY, JSON.stringify(l)); else localStorage.removeItem(KEY); } catch { /* private mode */ } };
const build = typeof __BUILD__ === 'string' ? __BUILD__ : 'dev';
const seen = new Map(); // (one line per kind of error: a broken frame would otherwise report 60 times a second)

export function note(what, where = '') {
  const text = String(what).slice(0, 300), n = (seen.get(text) || 0) + 1;
  seen.set(text, n);
  if (n > 1) return;
  write([...read().filter((f) => f.text !== text), { text, where: String(where).slice(0, 900), at: new Date().toISOString(), build }].slice(-MOST));
}
export const count = () => read().length;
export const clear = () => { seen.clear(); write([]); };
export const report = () => [`Perihelion ${build}`, navigator.userAgent, `${innerWidth}x${innerHeight} @${devicePixelRatio}`, ...read().map((f) => `\n${f.at} (${f.build})\n${f.text}\n${f.where}`)].join('\n');

/** Not faults: a browser refusing sound before the first tap, or a request we called off. */
const usual = (e) => e && (e.name === 'NotAllowedError' || e.name === 'AbortError');
export function listen() {
  addEventListener('error', (e) => { if (e.message) note(e.message, e.error?.stack || `${e.filename}:${e.lineno}`); });
  addEventListener('unhandledrejection', (e) => { if (!usual(e.reason)) note(e.reason?.message || e.reason, e.reason?.stack); });
}

/**
 * Graphics lost. Worlds and sky are painted once into the graphics card's memory, so a restored context comes back
 * empty: loading the page again is the only sound way. `save` stores the match and says which slot it is in (null for
 * none); `ask` shows a button instead when a reload would lose something, or has just been tried.
 */
export function guard(canvas, save, ask) {
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    note('Graphics lost', document.hidden ? 'in the background' : 'in view');
    const slot = save();
    if (!slot || came && (!up || performance.now() - up < 60000)) { ask(); return; }
    const go = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', go); reload(slot); };
    document.addEventListener('visibilitychange', go);
    go();
  });
}
export function reload(slot) {
  try { if (slot) sessionStorage.setItem(BACK, slot); sessionStorage.setItem(`${BACK}-t`, Date.now()); } catch { /* it opens on the title instead */ }
  location.reload();
}
// Whether this page is such a reload, and since when it has been drawing. The minute runs from there, not from the loss:
// a slow phone can take longer than that to load, and would go round in circles.
let came = false, up = 0;
/** The slot to carry on from after such a reload ('solo' or 'war'), once. */
export function comeBack() {
  try {
    const s = sessionStorage.getItem(BACK);
    came = !!sessionStorage.getItem(`${BACK}-t`);
    sessionStorage.removeItem(BACK); sessionStorage.removeItem(`${BACK}-t`);
    if (came) requestAnimationFrame(() => requestAnimationFrame(() => { up = performance.now(); }));
    return s;
  } catch { return null; }
}

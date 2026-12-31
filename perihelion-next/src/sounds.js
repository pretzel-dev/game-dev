// The recordings, found by file name in src/assets/sound (made by tools/sound/prep.mjs):
//   <type>-<n>.m4a     takes of a one-shot in TYPES (audio.js), picked at random
//   loop-<name>.m4a    bed (inside the ship), drive (burning), orbit (close to a world)
//   music-<mood>.m4a   menu, calm, tense, battle; more for a mood are music-<mood>-2.m4a and so on
// Anything missing is simply not there: one-shots and loops fall back to the synth, a mood without music is silent.
const files = import.meta.glob('./assets/sound/*.m4a', { query: '?url', import: 'default', eager: true });

/** Sort file names into takes, loops and music. */
export function sortSounds(map) {
  const out = { takes: {}, loops: {}, music: {} };
  for (const path of Object.keys(map).sort()) {
    const t = /music-([a-z]+)(-\d+)?\.m4a$/.exec(path);
    if (t) { (out.music[t[1]] = out.music[t[1]] || []).push(map[path]); continue; }
    const m = /([a-zA-Z]+)-([a-z0-9]+)\.m4a$/.exec(path);
    if (!m) continue;
    if (m[1] === 'loop') out.loops[m[2]] = map[path];
    else (out.takes[m[1]] = out.takes[m[1]] || []).push(map[path]);
  }
  return out;
}
export const SOUND_FILES = sortSounds(files);

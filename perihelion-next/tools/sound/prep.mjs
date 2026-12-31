// Turn downloaded takes into the game's sound files: measure, trim, level, encode.
//   node tools/sound/prep.mjs <raw folder> [out folder] [pictures folder]
// Raw files are named as the game wants them (rail-1.mp3, loop-bed.mp3, music-calm.mp3); see src/sounds.js.
// A take that is near silent, clipped, or a pitched weapon is reported and left out. Needs ffmpeg.
import { execFileSync } from 'child_process';
import { readdirSync, mkdirSync, statSync } from 'fs';
import { basename, extname, join } from 'path';
import { fileURLToPath } from 'url';

const [raw, out = fileURLToPath(new URL('../../src/assets/sound', import.meta.url)), pics] = process.argv.slice(2);
if (!raw) { console.error('usage: prep.mjs <raw folder> [out folder] [pictures folder]'); process.exit(2); }
const SR = 48000;
// How loud the loudest 50 ms of an effect should be (dB, full scale). Interface quiet, weapons heavy, a ship's end heaviest.
const LEVEL = { tap: -30, select: -29, confirm: -26, deny: -27, open: -30, close: -30, freight: -29, contact: -22, alarm: -20, system: -21, repaired: -24, fuel: -23,
  rail: -14, railHit: -14, pdc: -18, pdcKill: -22, torpLaunch: -16, torpHit: -11, boom: -9, silenced: -14,
  launched: -20, built: -22, research: -23, captured: -20, lostWorld: -19, lost: -18, won: -18, defeat: -18 };
const LOOP = { bed: -40, orbit: -42, drive: -28 };          // average level of a loop
const MUSIC = -23;                                         // LUFS
const LONGEST = { tap: 0.3, select: 0.3, open: 0.5, close: 0.4, freight: 0.4, confirm: 0.5, deny: 0.5 }; // seconds: what follows an interface sound is only room noise
const UNPITCHED = new Set(['rail', 'railHit', 'pdc', 'pdcKill', 'torpHit', 'boom']);
const db = (x) => 20 * Math.log10(Math.max(x, 1e-7)), amp = (d) => 10 ** (d / 20);
const ff = (args, o = {}) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 1 << 29, ...o });

function read(file) {
  const b = ff(['-i', file, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-']);
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.byteLength & ~3)));
}
/** Share of the power in the strongest narrow band (a tone: near 1), and above 6 kHz (hiss), at the loudest moment. */
function spectrum(x, at) {
  const N = 4096, re = new Float64Array(N), p = new Float64Array(N / 2);
  for (let i = 0; i < N; i++) re[i] = (x[at + i] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  let sum = 0, high = 0;
  for (let k = 1; k < N / 2; k++) { // plain Goertzel: slow and simple, and there are few files
    const c = 2 * Math.cos((2 * Math.PI * k) / N); let a = 0, b = 0;
    for (let i = 0; i < N; i++) { const y = re[i] + c * a - b; b = a; a = y; }
    p[k] = a * a + b * b - c * a * b; sum += p[k]; if ((k * SR) / N > 6000) high += p[k];
  }
  let top = 0;
  for (let k = 2; k < N / 2 - 2; k++) top = Math.max(top, p[k - 1] + p[k] + p[k + 1]);
  return { tone: top / (sum || 1), high: high / (sum || 1) };
}

mkdirSync(out, { recursive: true }); if (pics) mkdirSync(pics, { recursive: true });
let total = 0, bad = 0;
for (const f of readdirSync(raw).filter((n) => /\.(mp3|wav|m4a|ogg|flac)$/i.test(n)).sort()) {
  const src = join(raw, f), name = basename(f, extname(f)), [kind, sub] = name.split('-'), x = read(src);
  const isLoop = kind === 'loop', isMusic = kind === 'music';
  let peak = 0, clipped = 0, sq = 0; // (a few samples over 1 are the mp3 decoder overshooting, and go when the level is set)
  for (const v of x) { const a = Math.abs(v); if (a > peak) peak = a; if (a > 0.999) clipped++; sq += v * v; }
  const win = SR / 20; let best = 0, bestAt = 0;
  for (let i = 0; i < x.length; i += win / 2) { let s = 0; for (let j = i; j < Math.min(i + win, x.length); j++) s += x[j] * x[j]; s = Math.sqrt(s / win); if (s > best) { best = s; bestAt = i; } }
  let head = 0, tail = x.length - 1; // silence is 30 dB under the peak before the sound, 40 after
  while (head < x.length && Math.abs(x[head]) < peak * 0.03) head++;
  while (tail > head && Math.abs(x[tail]) < peak * 0.01) tail--;
  tail = Math.min(tail, head + SR * (LONGEST[kind] || 99));
  const sp = spectrum(x, bestAt), why = [];
  if (db(peak) < -40) why.push('near silent');
  if (clipped > (isMusic ? 1000 : 60)) /* (minutes of loud music overshoot here and there) */ why.push(`${clipped} clipped samples`);
  if (UNPITCHED.has(kind) && sp.tone > 0.5) why.push('pitched');
  if (!isLoop && !isMusic && LEVEL[kind] === undefined) why.push('not a sound the game has');
  if ((isLoop && LOOP[sub] === undefined)) why.push('not a loop the game has');
  console.log(`${name.padEnd(16)} ${(x.length / SR).toFixed(2)}s  peak ${db(peak).toFixed(1)}  loudest ${db(best).toFixed(1)}  average ${db(Math.sqrt(sq / (x.length || 1))).toFixed(1)}  silent head ${((head / SR) * 1000).toFixed(0)}ms  tone ${sp.tone.toFixed(2)}  above 6k ${sp.high.toFixed(2)}${why.length ? `  LEFT OUT: ${why.join(', ')}` : ''}`);
  if (pics) ff(['-i', src, '-lavfi', 'showspectrumpic=s=900x320:legend=1:fscale=log', join(pics, `${name}.png`)]);
  if (why.length) { bad++; continue; }
  const to = join(out, `${name}.m4a`), limit = 'alimiter=limit=0.89:level=false';
  const enc = (rate, ch, sr) => ['-ac', String(ch), '-ar', String(sr), '-c:a', 'aac', '-b:a', rate, '-map_metadata', '-1', '-movflags', '+faststart', to];
  if (isMusic) ff(['-i', src, '-af', `highpass=f=30,${sub === 'calm' ? 'bass=g=-6:f=110,' : sub === 'tense' ? 'bass=g=-4:f=110,' : ''}loudnorm=I=${MUSIC}:TP=-2:LRA=20`, ...enc('112k', 2, 44100)]);
  else if (isLoop) ff(['-i', src, '-af', `volume=${(LOOP[sub] - db(Math.sqrt(sq / x.length))).toFixed(2)}dB,${limit}`, ...enc('32k', 1, 24000)]);
  else {
    const a = Math.max(0, head / SR - 0.005), d = (tail - head) / SR + 0.01, fade = Math.min(0.25, d * 0.2);
    ff(['-ss', String(a), '-t', String(d), '-i', src, '-af', `highpass=f=28,afade=t=out:st=${(d - fade).toFixed(3)}:d=${fade.toFixed(3)},volume=${(LEVEL[kind] - db(best)).toFixed(2)}dB,${limit}`, ...enc('56k', 1, 32000)]);
  }
  total += statSync(to).size;
}
console.log(`${(total / 1024).toFixed(0)} KB written, ${bad} left out`);
process.exit(bad ? 1 : 0);

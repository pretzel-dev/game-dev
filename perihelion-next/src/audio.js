// Perihelion audio: recordings (src/sounds.js finds the files), heard as if through the
// hull of a warship. Weapons are low-passed, weighty and wet; interface sounds are dry,
// close and quiet. Each play picks another take and moves its pitch and level a little.
// The score is in src/score.js. How the files were made: tools/sound/README.md.
//
// Signal path:
//   take -> pan -> bus (ui | fx -> hull low-pass) --+--> saturation -> compressor -> Sound switch --+
//              \--> send -> convolution reverb -----+                                              |
//   loops (bed, orbit, drive) ----------------------+                              score ----------+-> limiter -> master
//
// Usage: createAudio() is cheap and touches no Web Audio. Call unlock() from a user
// gesture, update() a few times a second, play() for one-shots. A file that has not
// loaded, or never does, is silence: every method is safe without it.

import { SOUND_FILES } from './sounds.js';
import { createScore } from './score.js';

const T60 = 6.91; // time constants in a 60 dB decay
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0); // NaN -> 0
const semis = (n) => Math.pow(2, n / 12);

// ---------------------------------------------------------------- buffers

// A synthetic impulse response: three noise bands with their own decay times
// (lows ring longest, highs die at once: a steel compartment, not a hall),
// a few early reflections, and a handful of faint decaying modes for the
// metallic colour of a hull. Normalised for roughly unity gain inside its own
// pass band (o.bw, Hz), so a send of 0.3 really is about 30% wet.
function makeIR(ctx, o) {
  const sr = ctx.sampleRate;
  const n = Math.floor(sr * o.dur);
  const buf = ctx.createBuffer(2, n, sr);
  const aLow = 1 - Math.exp((-2 * Math.PI * o.lowHz) / sr);
  const aMid = 1 - Math.exp((-2 * Math.PI * o.midHz) / sr);
  // Per-sample decay multipliers instead of Math.exp in the loop: this runs on
  // the first tap, on a phone, so it has to be quick.
  const kLow = Math.exp(-T60 / (o.lowT * sr)), kMid = Math.exp(-T60 / (o.midT * sr)), kHigh = Math.exp(-T60 / (o.highT * sr));
  const preN = Math.max(1, Math.floor(o.pre * sr));
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let l1 = 0, l2 = 0, eLow = o.low, eMid = o.mid, eHigh = o.high;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      l1 += aLow * (w - l1); l2 += aMid * (w - l2);
      const x = l1 * eLow + (l2 - l1) * eMid + (w - l2) * eHigh;
      d[i] = i < preN ? (x * i) / preN : x;
      eLow *= kLow; eMid *= kMid; eHigh *= kHigh;
    }
    for (let k = 0; k < o.taps; k++) { // early reflections
      const at = Math.floor(sr * rnd(0.004, o.tapSpan));
      const amp = rnd(0.25, 0.6) * (Math.random() < 0.5 ? -1 : 1) * o.tapGain;
      for (let j = 0; j < 24 && at + j < n; j++) d[at + j] += amp * Math.sin((Math.PI * j) / 24) * 0.25;
    }
    for (let k = 0; k < o.modes; k++) { // hull modes: decaying sines from a two-multiply resonator
      const f = rnd(o.modeLo, o.modeHi), dt = rnd(0.4, 1) * o.lowT, a = o.modeGain * rnd(0.4, 1);
      const m = Math.min(n, Math.floor(sr * dt)), inN = Math.floor(sr * 0.02);
      const w0 = (2 * Math.PI * f) / sr, c = 2 * Math.cos(w0), kd = Math.exp(-T60 / (dt * sr));
      let y1 = Math.sin(rnd(0, 6.28)), y2 = Math.sin(Math.asin(y1) - w0), env = a;
      for (let i = 0; i < m; i++) {
        const y = c * y1 - y2; y2 = y1; y1 = y;
        d[i] += (i < inN ? (env * i) / inN : env) * y;
        env *= kd;
      }
    }
    const fade = Math.floor(sr * 0.05);
    for (let i = 0; i < fade; i++) d[n - 1 - i] *= i / fade;
    let e = 0;
    for (let i = 0; i < n; i++) e += d[i] * d[i];
    const g = Math.sqrt(o.bw / (sr / 2)) / Math.sqrt(e || 1);
    for (let i = 0; i < n; i++) d[i] *= g;
  }
  return buf;
}

function shaperCurve(fn, n = 2049) {
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) c[i] = fn((i / (n - 1)) * 2 - 1);
  return c;
}

// ---------------------------------------------------------------- one-shot table
// bus: ui (dry, close) | fx (through the hull). send: reverb amount.
// rev: which reverb. (Levels are set when the files are made: tools/sound/prep.mjs.) gap: minimum seconds between two plays of
// the type. max: voices of the type alive at once (oldest is stolen).
// tune: random pitch spread in semitones. pri: who survives when voices run out.
const TYPES = {
  tap:        { bus: 'ui', rev: 'room', send: 0.05, gap: 0.03, max: 3, tune: 0.5, pri: 2 },
  select:     { bus: 'ui', rev: 'room', send: 0.06, gap: 0.04, max: 2, tune: 0.2, pri: 2 },
  confirm:    { bus: 'ui', rev: 'room', send: 0.08, gap: 0.06, max: 2, tune: 0.3, pri: 2 },
  deny:       { bus: 'ui', rev: 'room', send: 0.06, gap: 0.10, max: 2, tune: 0.1, pri: 2 },
  open:       { bus: 'ui', rev: 'room', send: 0.06, gap: 0.06, max: 2, tune: 0.3, pri: 2 },
  close:      { bus: 'ui', rev: 'room', send: 0.06, gap: 0.06, max: 2, tune: 0.3, pri: 2 },

  contact:    { bus: 'ui', rev: 'hull', send: 0.45, gap: 0.35, max: 2, tune: 0.15, pri: 3 },
  alarm:      { bus: 'ui', rev: 'hull', send: 0.10, gap: 0.70, max: 1, tune: 0, pri: 3 },
  system:     { bus: 'ui', rev: 'hull', send: 0.10, gap: 0.30, max: 2, tune: 0.4, pri: 3 },
  repaired:   { bus: 'ui', rev: 'hull', send: 0.10, gap: 0.30, max: 2, tune: 0.2, pri: 3 },
  fuel:       { bus: 'ui', rev: 'hull', send: 0.10, gap: 0.80, max: 1, tune: 0, pri: 3 },

  rail:       { bus: 'fx', rev: 'hull', send: 0.0, gap: 0.05, max: 4, tune: 0.1, pri: 1 },
  railHit:    { bus: 'fx', rev: 'hull', send: 0.08, gap: 0.05, max: 4, tune: 0.1, pri: 1 },
  pdc:        { bus: 'fx', rev: 'hull', send: 0.22, gap: 0.09, max: 3, tune: 1.0, pri: 0 },
  pdcKill:    { bus: 'fx', rev: 'hull', send: 0.55, gap: 0.05, max: 4, tune: 2.0, pri: 0 },
  torpLaunch: { bus: 'fx', rev: 'hull', send: 0.30, gap: 0.12, max: 3, tune: 1.0, pri: 1 },
  torpHit:    { bus: 'fx', rev: 'hull', send: 0.50, gap: 0.12, max: 3, tune: 1.5, pri: 2 },
  boom:       { bus: 'fx', rev: 'hull', send: 0.55, gap: 0.25, max: 2, tune: 1.5, pri: 3 },
  silenced:   { bus: 'fx', rev: 'hull', send: 0.40, gap: 0.20, max: 2, tune: 1.0, pri: 2 },

  launched:   { bus: 'ui', rev: 'hull', send: 0.30, gap: 0.30, max: 2, tune: 0, pri: 2 },
  built:      { bus: 'ui', rev: 'hull', send: 0.26, gap: 0.30, max: 2, tune: 0, pri: 2 },
  research:   { bus: 'ui', rev: 'hull', send: 0.40, gap: 0.30, max: 2, tune: 0, pri: 2 },
  freight:    { bus: 'ui', rev: 'room', send: 0.10, gap: 0.15, max: 2, tune: 0.3, pri: 1 },
  captured:   { bus: 'ui', rev: 'hull', send: 0.38, gap: 0.50, max: 2, tune: 0, pri: 3 },
  lostWorld:  { bus: 'ui', rev: 'hull', send: 0.38, gap: 0.50, max: 2, tune: 0, pri: 3 },
  lost:       { bus: 'ui', rev: 'hull', send: 0.42, gap: 0.40, max: 2, tune: 0, pri: 3 },
  won:        { bus: 'ui', rev: 'hull', send: 0.45, gap: 2.00, max: 1, tune: 0, pri: 4 },
  defeat:     { bus: 'ui', rev: 'hull', send: 0.45, gap: 2.00, max: 1, tune: 0, pri: 4 },
};

const MAX_VOICES = 18;

export function createAudio(opts = {}) {
  const FILES = opts.files || SOUND_FILES;
  const injected = opts.context || null; // tests pass an OfflineAudioContext
  const wantBed = opts.ambient !== false;
  let ctx = null;
  let G = null; // graph, built once on unlock
  let dead = false; // Web Audio unavailable or setup failed: everything is a no-op
  let enabled = true;  // effects and the bed
  let musicOn = true;
  let score = null;
  const takes = {};    // type -> decoded takes
  const lastTake = {};
  const loops = {};    // name -> gain node of a playing loop
  let fetching = false;
  let volume = 0.8;
  let suspendTimer = 0;
  const st = { burn: 0, battle: 0, zoom: 0.5, paused: false, menu: true };
  const voices = [];
  const lastPlay = {};
  let liveNodes = 0;

  // -------------------------------------------------------------- graph

  function build() {
    const g = {};
    // Master: sum -> saturation -> compressor -> make-up trim -> safety limiter -> master gain
    g.sum = ctx.createGain(); g.sum.gain.value = 1 / 3; // the shaper's -1..1 covers +-3 of bus signal
    g.sat = ctx.createWaveShaper();
    g.sat.curve = shaperCurve((u) => Math.tanh(1.15 * 3 * u) / 1.15); // unity gain when quiet, rounds off peaks
    g.sat.oversample = '2x';
    g.comp = ctx.createDynamicsCompressor();
    g.comp.threshold.value = -10; g.comp.knee.value = 8; g.comp.ratio.value = 2.5;
    g.comp.attack.value = 0.012; g.comp.release.value = 0.25; // slow enough to let the first crack of a hit through
    g.trim = ctx.createGain(); g.trim.gain.value = 0.7; // undoes the compressor's built-in make-up gain
    g.limit = ctx.createWaveShaper(); // only bends the top 3 dB; never lets a sample past 0.94
    g.limit.curve = shaperCurve((x) => {
      const a = Math.abs(x), k = 0.7;
      return a <= k ? x : Math.sign(x) * (k + (0.94 - k) * Math.tanh((a - k) / (0.94 - k)));
    }, 4097);
    g.master = ctx.createGain(); g.master.gain.value = 0;
    g.snd = ctx.createGain(); g.snd.gain.value = enabled ? 1 : 0; // the Sound switch: everything but the music
    g.music = ctx.createGain(); g.music.gain.value = 0.7;         // music skips the saturation and compressor, not the limiter
    g.sum.connect(g.sat); g.sat.connect(g.comp); g.comp.connect(g.trim); g.trim.connect(g.snd);
    g.snd.connect(g.limit); g.music.connect(g.limit);
    g.limit.connect(g.master); g.master.connect(ctx.destination);

    // Buses
    g.bus = { ui: ctx.createGain(), fx: ctx.createGain() };
    g.bus.ui.gain.value = 0.8; g.bus.fx.gain.value = 0.9;
    // Through the hull: a low-pass that opens as the camera closes in, plus a
    // little chest resonance low down.
    g.hullLP = ctx.createBiquadFilter(); g.hullLP.type = 'lowpass'; g.hullLP.frequency.value = 4500; g.hullLP.Q.value = 0.6;
    g.hullRes = ctx.createBiquadFilter(); g.hullRes.type = 'peaking'; g.hullRes.frequency.value = 150; g.hullRes.Q.value = 1.1; g.hullRes.gain.value = 2;
    g.bus.fx.connect(g.hullLP); g.hullLP.connect(g.hullRes); g.hullRes.connect(g.sum);
    g.bus.ui.connect(g.sum);

    // Reverbs: a long dark hull and a tiny dry compartment for the console.
    const conv = (ir, ret) => {
      const input = ctx.createBiquadFilter(); // keep the sub out of the reverb: it only turns to mud
      input.type = 'highpass'; input.frequency.value = 110; input.Q.value = 0.5;
      const c = ctx.createConvolver(); c.normalize = false; c.buffer = ir;
      const r = ctx.createGain(); r.gain.value = ret;
      input.connect(c); c.connect(r); r.connect(g.sum);
      return input;
    };
    g.rev = {
      hull: conv(makeIR(ctx, { bw: 900, dur: 3.0, pre: 0.012, lowHz: 320, midHz: 1500, low: 1.7, mid: 1.0, high: 0.16,
        lowT: 2.7, midT: 1.5, highT: 0.35, taps: 9, tapSpan: 0.07, tapGain: 0.5, modes: 7, modeLo: 90, modeHi: 620, modeGain: 0.012 }), 1.6),
      room: conv(makeIR(ctx, { bw: 3500, dur: 0.2, pre: 0.002, lowHz: 400, midHz: 2400, low: 1.5, mid: 1.0, high: 0.4,
        lowT: 0.16, midT: 0.12, highT: 0.06, taps: 6, tapSpan: 0.02, tapGain: 0.6, modes: 0, modeLo: 0, modeHi: 0, modeGain: 0 }), 1.2),
    };
    g.pan = typeof ctx.createStereoPanner === 'function';
    return g;
  }

  function masterTarget() { return enabled || musicOn ? Math.pow(clamp01(volume), 1.5) : 0; }

  function ready() {
    if (dead || !ctx || !G) return false;
    return injected ? true : ctx.state === 'running';
  }

  // -------------------------------------------------------------- recordings

  const getBuffer = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status}`); return r.arrayBuffer(); })
    .then((a) => new Promise((ok, no) => { const p = ctx.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(no); })); // (old Safari only has the callbacks)

  // Join a loop's end to its start: the ends are cut off (the encoder pads them with silence) and overlapped.
  function seamless(buf) {
    const sr = buf.sampleRate, cut = Math.floor(sr * 0.08), n = buf.length - 2 * cut;
    const f = Math.min(Math.floor(sr * 1.5), n >> 2), len = n - f;
    if (len < sr) return buf;
    const out = ctx.createBuffer(buf.numberOfChannels, len, sr);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c), o = out.getChannelData(c);
      for (let i = 0; i < len; i++) {
        const x = d[cut + i];
        if (i >= f) { o[i] = x; continue; }
        const k = ((i / f) * Math.PI) / 2;
        o[i] = x * Math.sin(k) + d[cut + len + i] * Math.cos(k);
      }
    }
    return out;
  }

  function startLoop(name, buf) {
    const src = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    src.buffer = seamless(buf); src.loop = true;
    g.gain.value = 0;
    lp.type = 'lowpass'; lp.frequency.value = name === 'drive' ? 1800 : 1200; // fixed: a loop never gets brighter
    src.connect(lp); lp.connect(g); g.connect(G.sum); src.start();
    loops[name] = g;
    applyState();
  }

  // Fetch the effects a few at a time, once there is a gesture and Sound is on. A file that fails is skipped.
  function loadEffects() {
    if (fetching || !enabled || !ctx) return;
    fetching = true;
    const jobs = [];
    for (const type of Object.keys(FILES.takes)) for (const url of FILES.takes[type]) jobs.push(() => getBuffer(url).then((b) => { (takes[type] = takes[type] || []).push(b); }));
    if (wantBed) for (const name of Object.keys(FILES.loops)) jobs.push(() => getBuffer(FILES.loops[name]).then((b) => startLoop(name, b)));
    const next = () => { const j = jobs.shift(); if (j) j().catch(() => {}).then(next); };
    for (let i = 0; i < 4; i++) next();
  }

  // One take as a voice: never the same one twice running, its pitch and level moved a little.
  function playTake(v, t, type) {
    const list = takes[type];
    let i = Math.floor(Math.random() * list.length);
    if (list.length > 1 && i === lastTake[type]) i = (i + 1) % list.length;
    lastTake[type] = i;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = list[i]; src.playbackRate.value = v.tune;
    g.gain.value = rnd(0.88, 1);
    src.connect(g); g.connect(v.out);
    v.nodes.push(src, g);
    reg(v, src, t, t + list[i].duration / v.tune);
  }

  function reg(v, src, t, end) {
    src.start(t); src.stop(end + 0.03);
    v.srcs.push(src);
    if (end >= v.end) { v.end = end; v.lastSrc = src; }
  }

  // -------------------------------------------------------------- voices

  function dispose(v) {
    if (v.done) return;
    v.done = true;
    const i = voices.indexOf(v);
    if (i >= 0) voices.splice(i, 1);
    for (const n of v.nodes) { try { n.disconnect(); } catch (e) { /* already gone */ } }
    for (const s of v.srcs) s.onended = null;
    liveNodes -= v.nodes.length;
    v.nodes.length = 0; v.srcs.length = 0;
  }

  function steal(v) {
    if (v.stolen || v.done) return;
    v.stolen = true;
    const now = ctx.currentTime;
    try {
      v.out.gain.cancelScheduledValues(now);
      v.out.gain.setTargetAtTime(0, now, 0.012);
      for (const s of v.srcs) s.stop(now + 0.07);
    } catch (e) { dispose(v); }
  }

  function play(type, o) {
    if (score && (type === 'contact' || type === 'alarm')) score.alert(); // the music hears it with Sound off too
    if (!ready() || !enabled) return;
    const def = TYPES[type];
    if (!def || !takes[type]) return;
    const now = ctx.currentTime;
    if (lastPlay[type] !== undefined && now - lastPlay[type] < def.gap) return; // rate limit
    let same = 0, oldestSame = null;
    for (const v of voices) {
      if (v.type !== type || v.stolen) continue;
      same++;
      if (!oldestSame) oldestSame = v;
    }
    if (same >= def.max) { steal(oldestSame); same--; }
    let active = 0;
    for (const v of voices) if (!v.stolen) active++;
    if (active >= MAX_VOICES) {
      let victim = null;
      for (const v of voices) if (!v.stolen && (!victim || v.pri < victim.pri)) victim = v; // lowest priority, oldest first
      if (victim.pri > def.pri) return;
      steal(victim);
    }
    lastPlay[type] = now;

    const pan = o && typeof o.pan === 'number' ? Math.max(-1, Math.min(1, o.pan)) || 0 : 0;
    const gain = o && typeof o.gain === 'number' ? clamp01(o.gain) : 1;
    if (gain <= 0.001) return;
    const t = now + 0.012;
    const v = { type, pri: def.pri, nodes: [], srcs: [], end: 0, lastSrc: null, done: false, stolen: false,
      tune: def.tune ? semis(rnd(-def.tune, def.tune)) : 1, out: ctx.createGain() };
    // Repeats pile up: each extra copy of a sound already ringing comes in a little lower.
    v.out.gain.value = gain / (1 + 0.3 * same);
    v.nodes.push(v.out);
    let tail = v.out;
    if (G.pan) {
      const p = ctx.createStereoPanner(); p.pan.value = pan * 0.75;
      v.out.connect(p); v.nodes.push(p); tail = p;
    }
    tail.connect(G.bus[def.bus]);
    const send = ctx.createGain();
    send.gain.value = def.send * (1 + (1 - gain) * 0.8); // further away = more of the room, less of the source
    tail.connect(send); send.connect(G.rev[def.rev]); v.nodes.push(send);
    voices.push(v);
    try {
      playTake(v, t, type);
      liveNodes += v.nodes.length;
      if (v.lastSrc) {
        // Any source ending after the scheduled end means the voice is over
        // (normally the last one; all of them at once when stolen).
        const fin = () => { if (v.stolen || ctx.currentTime >= v.end) dispose(v); };
        for (const s of v.srcs) s.onended = fin;
      } else dispose(v);
    } catch (e) {
      liveNodes += v.nodes.length;
      for (const s of v.srcs) { try { s.stop(); } catch (e2) { /* never started */ } }
      dispose(v);
    }
  }

  // -------------------------------------------------------------- state

  function applyState() {
    if (!G || !ctx) return;
    const now = ctx.currentTime;
    const set = (p, val, tau) => p.setTargetAtTime(val, now, tau);
    const z = st.zoom, bt = st.battle, bn = st.burn, p = st.paused;
    set(G.hullLP.frequency, 2400 + 1400 * z, 0.5); // (opened wide up close, the air noise turned to a loud hiss)
    // The bed gives way to the orbit loop close in, so the two together never get louder or brighter.
    if (loops.bed) set(loops.bed.gain, (p ? 0.5 : 1) * (loops.orbit ? 1 - 0.55 * z : 1 - 0.2 * z) * (1 - 0.3 * bt), 1.0);
    if (loops.orbit) set(loops.orbit.gain, (p ? 0.5 : 1) * 0.5 * z, 1.5);
    if (loops.drive) set(loops.drive.gain, p ? 0 : Math.pow(bn, 0.8) * (0.4 + 0.6 * z), 0.4);
  }

  // -------------------------------------------------------------- lifecycle

  const audible = () => enabled || musicOn;

  function onVisibility() {
    if (!ctx || injected) return;
    try {
      if (document.hidden) { ctx.suspend(); return; }
      // Back on screen. After a switch to another app, iOS can report the sound as running while it is silent,
      // so do not trust the state: restart it now, again shortly, and once more on the next touch.
      stale = true;
      if (audible()) { cycle(); setTimeout(() => { if (ctx && audible() && !document.hidden) cycle(); }, 400); }
    } catch (e) { /* ignore */ }
  }
  let stale = false;
  /** Stop and start the sound clock: what a tab switch does, and what brings iOS sound back. */
  function cycle() {
    try {
      const pr = ctx.suspend();
      if (pr && pr.then) pr.then(() => wake()).catch(() => wake()); else wake();
    } catch (e) { wake(); }
  }

  /** Start the clock again and put the volume back (after the page was hidden, the old fades are stuck in the past). */
  function wake() {
    const done = () => { try { G.master.gain.cancelScheduledValues(ctx.currentTime); G.master.gain.setValueAtTime(masterTarget(), ctx.currentTime); } catch (e) { /* ignore */ } };
    const pr = ctx.resume();
    if (pr && pr.then) pr.then(done).catch(() => {}); else done();
  }
  function unlock() {
    if (dead) return;
    try {
      if (!ctx) {
        if (injected) ctx = injected;
        else {
          const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
          if (!AC) { dead = true; return; }
          ctx = new AC({ latencyHint: 'interactive' });
        }
        G = build();
        G.master.gain.setValueAtTime(masterTarget(), ctx.currentTime);
        score = createScore(ctx, G.music, FILES.music, getBuffer);
        score.enable(musicOn);
        applyState();
        loadEffects();
        if (!injected) {
          // iOS wants a source started inside the gesture before it will make sound.
          const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
          s.connect(ctx.destination); s.start(0);
          s.onended = () => s.disconnect();
          if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility);
          if (typeof window !== 'undefined') { window.addEventListener('pageshow', onVisibility); window.addEventListener('focus', () => { stale = true; }); }
        }
      }
      // 'suspended' before the first gesture, 'interrupted' after a call or a tab switch on iOS.
      if (!injected && audible() && !(typeof document !== 'undefined' && document.hidden)) {
        if (stale) {
          stale = false;
          const b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
          b.connect(ctx.destination); b.start(0); b.onended = () => b.disconnect();
          cycle();
        } else if (ctx.state !== 'running') wake();
      }
    } catch (e) {
      dead = true; ctx = null; G = null;
    }
  }

  function setEnabled(on) {
    enabled = !!on;
    if (dead || !ctx || !G) return;
    try { G.snd.gain.setTargetAtTime(enabled ? 1 : 0, ctx.currentTime, 0.06); } catch (e) { /* ignore */ }
    loadEffects();
    runClock();
  }

  function setMusic(on) {
    musicOn = !!on;
    if (dead || !ctx || !G) return;
    if (score) score.enable(musicOn);
    applyState();
    runClock();
  }

  /** Run the sound clock only while something is switched on: stopping it saves the battery. */
  function runClock() {
    try {
      G.master.gain.setTargetAtTime(masterTarget(), ctx.currentTime, 0.06);
      if (injected) return;
      clearTimeout(suspendTimer);
      if (audible()) { const pr = ctx.resume(); if (pr && pr.catch) pr.catch(() => {}); }
      else suspendTimer = setTimeout(() => { if (!audible() && ctx) { const pr = ctx.suspend(); if (pr && pr.catch) pr.catch(() => {}); } }, 400);
    } catch (e) { /* ignore */ }
  }

  function setVolume(x) {
    volume = clamp01(x);
    if (dead || !ctx || !G) return;
    try { G.master.gain.setTargetAtTime(masterTarget(), ctx.currentTime, 0.05); } catch (e) { /* ignore */ }
  }

  let lastUpdate = -1, dirty = false;
  function update(s) {
    if (!s) return;
    st.menu = !!s.menu;
    if (score && ready()) score.tick({ menu: st.menu, battle: clamp01(s.battle) });
    const burn = clamp01(s.burn), battle = clamp01(s.battle), zoom = s.zoom === undefined ? st.zoom : clamp01(s.zoom), paused = !!s.paused;
    if (Math.abs(burn - st.burn) > 0.004 || Math.abs(battle - st.battle) > 0.004 ||
      Math.abs(zoom - st.zoom) > 0.004 || paused !== st.paused) {
      st.burn = burn; st.battle = battle; st.zoom = zoom; st.paused = paused;
      dirty = true;
    }
    if (!dirty || !ready()) return;
    const now = ctx.currentTime;
    if (lastUpdate >= 0 && now - lastUpdate < 0.03 && now >= lastUpdate) return; // at most ~30 param updates a second
    lastUpdate = now; dirty = false;
    applyState();
  }

  return {
    unlock,
    setEnabled,
    setMusic,
    hasMusic: Object.keys(FILES.music).length > 0, // no switch for music that is not there
    setVolume,
    update(s) { try { update(s); } catch (e) { /* never break the frame loop */ } },
    play(type, o) { try { play(type, o); } catch (e) { /* never break the game */ } },
    // For tests and tuning only.
    _debug() { return { voices: voices.length, nodes: liveNodes, state: ctx ? ctx.state : 'none', dead,
      takes: Object.fromEntries(Object.entries(takes).map(([k, l]) => [k, l.length])), loops: Object.keys(loops), score: score && score.state(), types: Object.keys(TYPES) }; },
  };
}

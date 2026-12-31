// The score: one track at a time, chosen by what is happening, with long fades and silence after each track.
// Tracks are fetched only when wanted and let go when they end (a decoded track is tens of megabytes).
const FADE_IN = { menu: 3, calm: 8, tense: 5, battle: 2.5 };
const FADE_OUT = 6;
const REST = { menu: [20, 40], calm: [60, 150], tense: [25, 60], battle: [6, 14] }; // seconds of silence after a track
const TENSE_FOR = 75;   // seconds the tension lasts after a sighting or an alarm
const BATTLE_ON = 0.3;  // how hot a fight has to be
const BATTLE_FOR = 14;  // seconds a battle track holds on after the shooting stops

/**
 * tracks: a list for each mood; each is played before any comes round again.
 * load(url) gives a decoded buffer; out is the node to play into. Time is the audio clock.
 * Call tick() a few times a second.
 */
export function createScore(ctx, out, tracks, load) {
  const left = {}, before = {}; // what is still to play of each mood, and what it played last
  function next(key) {
    if (!left[key] || !left[key].length) left[key] = [...tracks[key]];
    let from = left[key].filter((u) => u !== before[key]);
    if (!from.length) from = left[key];
    const u = from[Math.floor(Math.random() * from.length)];
    left[key].splice(left[key].indexOf(u), 1);
    return (before[key] = u);
  }
  let cur = null, loading = null, restUntil = 0, tenseUntil = -1, battleUntil = -1, on = true;

  function mood(now, s) {
    if (s.menu) return 'menu';
    if (s.battle > BATTLE_ON) battleUntil = now + BATTLE_FOR;
    if (now < battleUntil) return 'battle';
    return now < tenseUntil ? 'tense' : 'calm';
  }
  function stop() {
    if (!cur) return;
    const c = cur, now = ctx.currentTime;
    cur = null;
    c.src.onended = () => { c.src.disconnect(); c.g.disconnect(); };
    c.g.gain.cancelScheduledValues(now);
    c.g.gain.setTargetAtTime(0, now, FADE_OUT / 4);
    c.src.stop(now + FADE_OUT + 1);
  }
  function start(key, buffer) {
    const src = ctx.createBufferSource(), g = ctx.createGain(), now = ctx.currentTime;
    src.buffer = buffer;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(1, now + FADE_IN[key]);
    src.connect(g); g.connect(out); src.start(now);
    const c = { key, src, g };
    src.onended = () => {
      src.disconnect(); g.disconnect();
      if (cur !== c) return;
      cur = null;
      const [a, b] = REST[key];
      restUntil = ctx.currentTime + a + Math.random() * (b - a);
    };
    cur = c;
  }
  return {
    /** Something worrying happened: a sighting, an alarm. */
    alert() { tenseUntil = ctx.currentTime + TENSE_FOR; },
    enable(x) { on = x; if (!on) { stop(); restUntil = 0; } },
    tick(s) {
      if (!on) return;
      const now = ctx.currentTime, want = mood(now, s);
      if (cur && cur.key !== want) { stop(); restUntil = 0; }
      if (this.want !== want) { this.want = want; restUntil = 0; }
      if (cur || loading || now < restUntil || !(tracks[want] || []).length) return;
      loading = want;
      load(next(want)).then((b) => { loading = null; if (on && !cur && this.want === want) start(want, b); })
        .catch(() => { // no network: try again in a while
          loading = null; restUntil = ctx.currentTime + 60; });
    },
    want: null,
    state() { return { want: this.want, playing: cur ? cur.key : null, loading }; },
  };
}

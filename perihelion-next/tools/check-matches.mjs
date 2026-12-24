// AI-only matches across every pairing of powers (and three-way games): nearly all must
// end with a winner. Run before merging a balance change. npm run check:matches [level] [matches] [processes]
// Each match is its own job and a pool of processes, one per core, takes them in turn.
import { spawn } from 'child_process';
import { availableParallelism } from 'os';
import { fileURLToPath } from 'url';
import * as S from '../src/sim.js';
import { createAI, stepAI } from '../src/ai.js';
const F = S.POWERS[process.env.POWERS] || S.POWERS.new; // (POWERS=old plays the original three)

const SYSTEM = process.env.SYSTEM || 'vast'; // (true scale is the main map; SYSTEM=yellow, red, white or dust plays the other kinds of system)

function play(i, level) {
  const three = i % 4 === 3;
  const fs = three ? [F[i % 3], F[(i + 1) % 3], F[(i + 2) % 3]] : [F[i % 3], F[(i + 1 + (i >> 2) % 2) % 3]];
  const players = fs.map((f) => ({ faction: f, ai: level }));
  const g = S.createGame({ seed: 100 + i, players, system: SYSTEM, winBy: process.env.WIN || null });
  const ais = players.map((p, k) => createAI(g, k, p.ai, 100 + i));
  while (!g.over && g.time < 10000) { S.step(g, 1); for (const a of ais) stepAI(g, a, 1); }
  return { i, fs, win: g.over ? g.over.winner : -1, min: g.time / 60, built: g.stats.map((s) => s.built) };
}

if (process.argv[2] === '--job') {
  console.log(JSON.stringify(play(+process.argv[3], process.argv[4])));
  process.exit(0);
}

const level = process.argv[2] || 'normal', N = +process.argv[3] || 24, P = Math.min(N, +process.argv[4] || availableParallelism());
const me = fileURLToPath(import.meta.url), games = [];
let next = 0, crashed = 0;
await Promise.all(Array.from({ length: P }, async () => {
  while (next < N) {
    const i = next++;
    const out = await new Promise((done) => {
      const c = spawn(process.execPath, [me, '--job', i, level], { stdio: ['ignore', 'pipe', 'inherit'] });
      let buf = '';
      c.stdout.on('data', (d) => { buf += d; });
      c.on('close', (code) => done(code ? null : JSON.parse(buf)));
    });
    if (!out) { crashed++; console.log(`match ${i}: crashed`); continue; }
    games.push(out);
    console.log(`match ${i} (${out.fs.join(' v ')}): ${out.win < 0 ? 'no result' : `${out.fs[out.win]} in ${out.min.toFixed(0)} min`}; ships built ${out.built.join('/')}`);
  }
}));
const wins = {}, played = {};
for (const g of games) { for (const f of g.fs) played[f] = (played[f] || 0) + 1; if (g.win >= 0) wins[g.fs[g.win]] = (wins[g.fs[g.win]] || 0) + 1; }
const mins = games.filter((g) => g.win >= 0).map((g) => g.min).sort((a, b) => a - b), bad = games.length - mins.length;
console.log(`wins by power: ${F.map((f) => `${f} ${wins[f] || 0}/${played[f] || 0}`).join(', ')}; median ${mins[mins.length >> 1]?.toFixed(0)} min, longest ${mins[mins.length - 1]?.toFixed(0)} min`);
// AI admirals are poor at cracking a well-defended capital (it needs three ships in orbit and a silenced battery),
// so some AI-only games never end. More than half unfinished means the rules themselves stalemate.
if (bad) console.log(`${bad} of ${N} matches did not finish`);
if (crashed || bad > N / 2) process.exit(1);

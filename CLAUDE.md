# game-dev: notes for agents

Small browser games, each in its own folder with its own `package.json`
(Vite + Three.js). Mobile-first, touch-optimised, minimal UI.

| Folder | What | Status |
|---|---|---|
| `perihelion/` | Hard-sci-fi strategy in one solar system, solo vs AI or host-in-browser multiplayer | Live; being replaced |
| `perihelion-next/` | The rebuilt Perihelion: a handful of named ships, real fuel and flight, battles in open space | Active (in testing) |
| `starfall/` | 3D space strategy across star systems | Finished |
| `covewind/` | Free-flight toy | Finished |
| `dustline/` | Toy rally car in a stunt canyon (no goal) | Active |
| `bellbrook/` | Toy fire engine in a cute town: put out fires, everyone cheers (for small children, no lose state) | Active |
| `shellsong/` | Charlotte's mermaid game: choose your colours, swim, find treasure, ride dolphins, the palace and your throne | Active |
| `valley/` | Medieval life game in one valley: trade, work, hire, own property; every person has a day of their own | Active |
| `site/` | Landing page linking the games | Static |

Live site: https://pretzel-dev.github.io/game-dev/ (each game in its own path).

## Workflow

- Work on a branch, commit, push, open a PR against `main`, then **merge it
  yourself**. The owner has asked for every change to be merged, not left open.
- Merging to `main` deploys automatically: `.github/workflows/pages.yml` runs
  `npm ci && npm run check && npm run build` for every game and publishes all
  of them to the `gh-pages` branch. **A failing `npm run check` blocks the deploy.**
  Perihelion's 20 AI-only matches (`npm run check:matches`, slow) run in the
  deploy only when `src/sim.js` or `src/ai.js` changed; run them by hand before
  merging a balance change.
- Keep changes small and focused; the owner tests on a phone and a desktop.
- **Look before building** (December 2026, the owner sent a post about this). Before a new system (saves, audio,
  controls, multiplayer, a new kind of art), spend a few minutes finding how others solve it now, and whether free
  (CC0) models, sounds or animations exist, then compare with the plan below. Say in the pull request what was found.
- **A fix brings its guard.** When a mistake could come back, add a rule to `perihelion-next/tools/check-rules.mjs`
  (reads the code, a second), a check to `check-sim.mjs`, or a browser test. The deploy plays the built game by
  touch (`smoke`, `tap-check`, `pinch-check`, `recover-check`) and stops if a test fails twice.

## Perihelion

Read `perihelion/README.md` for the rules and controls. Code map:

- `src/sim.js`: the whole game as pure data and functions (no DOM, no Three.js),
  so it runs headless. Orbits, two-burn rendezvous transfers, gravity assists,
  economy (credits, slots, structures, upgrades), research (`TECH`), fog
  (`visibility`), battles (`fight`), veterancy, events (`game.events`), stats.
- `src/ai.js`: AI players. One action per "think"; difficulty is think rate
  plus `skill` (the chance it follows through on each smart move).
- `src/render.js`: Three.js view. Reads game state every frame; owns the camera
  (`orbit`, `pan`, `zoomAt`, `zoomToward`, `rotateAround`, `focus`).
- `src/gfx/`: the graphics, all procedural (no image assets): HDR post
  (`post.js`), baked nebula sky (`sky.js`), sun, GPU-baked worlds with
  atmospheres, clouds, rings and eclipses (`planets.js`), instanced ships and
  plumes (`ships.js`), stations, asteroids and the belt (`rocks.js`), and a
  GPU particle system for weapons and explosions (`fx.js`). Custom shaders
  must include the log-depth chunks from `gfx/glsl.js`. Graphics level is
  `prefs.gfx` (auto/high/low); `?gfx=low` forces it.
- `src/main.js`: UI, input (touch, mouse, keyboard), notifications, end report
  and share image, and multiplayer glue.
- `src/net.js`: host-in-browser multiplayer over WebRTC (PeerJS for the
  handshake only). 5-letter room codes, lobby, max 3 seats, AI seats.

Rules that keep things working:

- Keep `sim.js` free of DOM and rendering; `tools/check-sim.mjs` imports it in Node.
- **All player orders go through `act()` in `main.js`** (applied directly in solo
  or on the host, sent to the host from a guest). Don't call `launch`,
  `orderShip`, `upgrade` and so on straight from UI code.
- In UI code the local player is `me`, never the constant `PLAYER` (they differ
  for multiplayer guests). The renderer uses `ui.me`.
- The renderer keeps references to body objects, so **update bodies in place**
  (see `applySnapshot`), never replace `game.bodies`.
- Guests don't run the sim: they advance `game.time` and apply host snapshots
  four times a second. Anything a guest must see has to be in `snapshot()`.
- Balance changes must keep all 20 AI-only matches finishing in `npm run check:matches`.

Testing:

```sh
cd perihelion
npm ci
npm run check        # headless sim tests (seconds)
npm run check:matches  # 20 AI-only matches, every map (minutes; run before balance changes)
npm run build && npm run preview   # serves on :4173
node tools/smoke.mjs out/          # phone-sized touch test (needs Playwright + Chromium)
node tools/mp-smoke.mjs out/       # two-browser multiplayer test (needs a local PeerJS server)
```

Multiplayer uses the free public PeerJS broker by default. Sandboxes often
block it; append `?peer=127.0.0.1:9000` to the URL to use a local
`peer` server bound to 127.0.0.1 (IPv6 may be unavailable).

## Perihelion (new build): `perihelion-next/`

The overhaul agreed with the owner (November 2026): an empire game where the
fleet is a handful of named ships that fight real battles, in real time,
multiplayer intact. Read `perihelion-next/README.md` for the rules. It lives
beside the old game and deploys to `/perihelion-next/`; when the owner says so
it replaces `perihelion/`. Cut from the old game, and possibly coming back
after testing: agents, crews and upkeep, megaprojects, timed events, fixed maps.

- `src/sim.js`: pure data and functions. Ships are integrated bodies (gravity
  from the sun and planets, thrust from the autopilot `guide`). Routes are
  found by flying an order forward (`dryRun`), so the plan and the flight use
  the same code. Tunables are at the top (`RULES`, `CLASSES`, `FACTIONS`).
- `src/render.js`: the 3D scene plus a 2D "plot table" canvas over it for all
  linework and names. `src/main.js`: UI; **all orders go through `act()`**;
  the local player is `me`.
- The look (December 2026, the owner chose it from mock-ups after finding the
  old one "obviously designed by an AI": outlined boxes, amber borders) is a
  ship's console, not friendly: black glass, white hairlines lit from above,
  **white fill for what is picked, orange only for the button that commits**
  (`.bok`, `.cta`). Buttons are raised with a white corner mark (`--raised`),
  names are large and plain (`.head`), panels carry one small word at the top
  (`data-code`) over a hairline. Small labels are capitals (`.lbl`, `.st i`); names are not.
  Saira Semi Condensed for words, IBM Plex Mono for numbers. On the map a
  picked world gets white corner brackets and a tick ring, a target orange ones.
  Map HUD (from the owner's chosen mock-up): callouts on leader lines beside the
  selection and the target (`hudCallouts` in `main.js` says what they read,
  `drawCallouts` in `render.js` places them clear of each other and the panel),
  and the chosen course in orange with its time. The readouts carry the live
  and travel facts (speed, thrust, delta-v, where to, arrival, range), so the
  panel does not repeat them; a target's readout also says what sets it apart (`worldFacts`, `shipFacts`:
  special type, beacon, ships needed, rank, cargo); a readout whose mark is off screen sticks to the
  edge. The name plate (`plate`,
  `gauge`) carries the two key gauges; your world's panel has tabs (Buildings,
  Shipyard, In orbit: `ui.wtab`; the tutorial points at a tab first). Ship
  telemetry is in real units (`kms`, `gee`: the calendar makes a living
  world's orbit about 1 AU, a game second 3 hours), so drives read about
  0.01-0.03 g. All of it is
  in `style.css`; keep class names. **Every button has a plain word under its
  icon** (the owner found icon-only buttons unreadable). Keep copy short and
  literal: no taglines, no flavour sentences, no accent bars, nothing that
  pulses.
- **Scale matters to the owner**: space must feel vast and travel slow. Worlds
  are spread by `SPREAD` in `sim.js`; don't shrink it to shorten games.
- Touch and mouse handling in `main.js` is a port of the first game's; keep
  the two in step. A pinch must never lose what is picked (the owner saw it fly off): only two fingers
  travelling together let go (`draggedAway`). Check with `node tools/pinch-check.mjs`.
- What a tap picks (December 2026, the owner kept hitting freighters): `view.pickAll` lists everything under the finger,
  worlds, then warships, then freighters, and `choose` in `main.js` takes the first; tapping the same place again takes
  the next. A double tap stays with the first. What is not drawn cannot be tapped. Check: `tools/tap-check.mjs`.
- Desktop (`@media (min-width: 900px)`, at the end of `style.css`): one centred
  column (menus too), smaller text than the phone scale. Mouse follows RTS
  basics (the owner asked): left-click only ever selects (`clickSelect`),
  right-click names the target (`rightClick`) and the panel shows the courses;
  nothing is sent until a course is pressed (the owner wants to compare
  times for several fleets before launching). Touch keeps tap the target,
  then pick a course. Keep the phone untouched.
- Explaining without clutter: on touch the first tap on a button shows a
  one-line hint (`HINT` in `main.js`) and the second tap does it; mouse users
  hover. Add a hint for every new button rather than text on screen.
- Moons and stations are hidden until the view comes in on their planet
  (`v.show` in `render.js`), as in NASA's solar system viewer. Ship scale,
  drive plumes and attitude jets follow the first game, which the owner liked.
- The ship limit grows only by building habitats. The owner tried paying for
  fuel, torpedoes and repairs and rejected it: money vanishing while ships sit
  in orbit made no sense to them. Don't bring it back. Money can pile up late;
  a sink the owner accepts is still an open question.
- The owner likes small touches from the first game (credits with their rate,
  tap for a breakdown, tap anything to see what it is and what it is doing)
  and wants less on screen from far out. Orbits are fading trails, not rings.
- Systems follow our solar system (rocky worlds in, belt, giants out,
  eccentric orbits: `b.e`). Each power starts on its own kind of world.
- The owner wants an epic with things to do now, in the mid term and in the
  long term, and worlds that feel like places, not only ships. So: world
  traits (`TRAITS`) and per-kind structures make each world different;
  research (`TECH`) is five lines with either/or doctrine choices; agents
  (`sendAgent`, `sabotage`, `buyWorld`) are the espionage side; derelicts and
  convoys (`stepEvents`) turn up to chase; ships earn rank (`rankOf`).
  The owner said to have fun and not be conservative: prefer adding a system
  with real choices over tuning numbers.
- **Wording.** The owner dislikes "Claude speak": intense or dramatic
  phrasing, flavour, and more text than needed. Write every on-screen string
  in short plain words ("Mines earn double.", "Pick one of the two."). No
  "she" for ships, no colons-for-effect, no stakes language ("for good",
  "may cost the agent"). If a line can go, remove it.
- **Stats are stats, not sentences.** The owner has asked for this many times
  and is tired of repeating it. Anything that is a number or a state is shown
  as a short label and a value (`stat()` in `main.js`: "Income +2.5/s",
  "Battery 40/60", "Yields in 30s"). No explainers on screen ("A freighter
  carries it home", "Tap a world to go there"). A description appears only
  when a button is picked, before you commit: a few plain words (`HINT`) plus
  its numbers as stats (`infoOf`, `structStats`, `shipStats`, computed from
  the rules). Follow the first game's world panel (chips, cells) for economy
  of space; nothing that looks like a button may do nothing. Check new panels
  with phone-sized screenshots before sending them.
- The strip ends in a fixed bar (`.bar`), one row: numbers for the selection,
  or what the picked button does, with cancel and the big button for
  `TWO_STEP` actions. The picked button's numbers float in a card above the
  panel (`.card`), so the bar stays one fixed, low row and the panel does not
  jump (the owner wants the panel low to keep more of the map).
- Ships ordered together fly in formation (`type: 'form'` orders keep station
  on a leader); `loose` turns it off. `form` is also how one ship joins another.
  The shape is kept on the ships (`s.shape`, set with `setStance`), so each
  fleet has its own. Your other warships in the same place show dim beside a
  selection: tap to add, hold (or shift-click) a lit one to drop it.
- Settings look like a joined row with one lit (`.seg`: Match/Pass/Board);
  orders look like boxes with time and fuel (course tiles `go`, `chase`). A
  ship target shows the mode row, then course tiles from `intercepts()`.
- Research is drawn as a board (rows are lines, columns are steps, forks are
  two stacked boxes); tapping a box shows one line about it and the button.
- Panels redraw several times a second: keep their HTML steady (round times
  and bars) or taps get lost.
- Ships cost credits a second to run (`RULES.upkeep`); the owner asked for this
  (not the same as paying for fuel or repairs, which stays out).
- Orders given to some ships of a formation take only those ships; the rest
  carry on under a new leader (`setOrder`). Tapping a ship's square picks it alone.
- Scenarios are off the menu ("cold storage"): keep `scenarios.js` working but
  unlisted. A tutorial waits until movement and selection stop changing.
- The white dwarf is off the menu and out of Random (`LISTED` in `sim.js`): in
  48 AI-only matches the Holds won 11 of 12 duels with the Republic. Tried
  without success: worlds closer (`spread` 1.0, 1.15: worse), no star pass for
  the AI, a weaker pull (`gm` 250). Red dwarf (18 a power): Concord 7, Republic
  9, Holds 8 (with its research 10, 7, 7). The young system once had 9-12 rocks
  and the Republic won 23 of 24 duels; with 4-6 rocks and three starting ships
  (`start` in `SYSTEMS`), 48 matches gave 16, 13, 19 of 36. Keep both.
- Kinds of system (`SYSTEMS` in `sim.js`, December 2026: the owner found maps
  samey). `game.system` is yellow, red, white or dust; one rule each. Read the
  star through `starOf(game)`, never `SUN_R` or `GM_SUN`. Yellow must stay
  exactly as it was (seeds, `game.rand`). Flares (`game.flare`) come from the
  seed alone and go in `snapshot()`; dust is `game.lanes`. A pass by a white
  dwarf is an order with `via: STAR` and `pass: { q, v }`: every ship flies its
  own (`starPass`) and forms up after; `routes(..., last)` re-checks a pass
  already found, since a fresh search is slow. The AI holds its fleets in port
  round a flare (`FLARE_HOLD`), takes star passes (`send`) and hides idle
  raiders in the dust. Looks (star colours, light, dust, plot lines) are all in
  `gfx/system.js`. Matches: `SYSTEM=red npm run check:matches` (`WIN=beacons` for that mode).
- New-game option `conquest`: losing the capital moves it; out only with no worlds.
- No payback times, no comma-joined fragments ("120 credits, paid on arrival"):
  whole short sentences, torpedoes as n/m, fuel as a percentage.
- Time is shown as a calendar (`S.DAY` = 8 game seconds; `mmss` and `rate` in
  `main.js` do the conversion). Never show raw seconds or "/s".
- Before inventing a feature the first game had, read how `perihelion/` did it
  and port that (the owner asked: demolish timer, turnaround, chart scrub and
  the tutorial all came across this way). Tutorial steps live in
  `src/tutorial.js`; keep them in step when buttons or flows change.
- Planet looks follow `b.zone` (hot, mild, cold by distance from the sun).
- Course choices are tiles like the other buttons (the owner tried a table and
  preferred the tiles).
- Rail sounds must stay unpitched (pitched thumps read as drums to the owner).
- The ambient bed must not get brighter or louder close in (the owner heard
  it as a loud hiss near planets): the bed gives way to the orbit loop, both
  behind a fixed low-pass (`applyState`, `startLoop` in `audio.js`).
- Guests don't run the sim; anything a guest must see goes in `snapshot()`.
- Sound (December 2026, the owner asked for a full overhaul; they dislike cheap
  synth sound): every sound is a generated recording, there are no synth voices.
  `src/audio.js` plays them (takes picked at random, small pitch and level
  spread, voice limits, hull filter), `src/sounds.js` finds files by name in
  `src/assets/sound`, `src/score.js` is the music: menu, calm, tense (75 s after
  a sighting or alarm), battle (while the fight is hot, and 14 s after), with
  long fades and silence after each track. A mood can have several tracks (`music-calm-2.m4a`); all are heard before one repeats. A missing file is silence, never an
  error. Interface sounds are switches and relays, never beeps. Sound and Music
  are separate switches (`prefs.sound`, `prefs.music`). Levels, prompts and how
  to add a take: `tools/sound/README.md`; check with `tools/sound/check.mjs`.
  Nobody but the owner can judge these by ear: ask before replacing one they like.
- Tests: `npm run check`, `npm run check:matches` (24 AI-only matches; about
  2 do not finish, and the run fails above half), `node tools/smoke.mjs`,
  `node tools/mp-smoke.mjs`. The matches take over ten minutes in one process.
- AI assaults (`ai.js`): a fleet that arrives together takes a capital; one
  that trickles in dies. So the AI musters every armed ship at its capital
  (`mustering`), leaves as one formation, reinforces only in groups of three,
  keeps assaulting ships on station (no going home to rearm mid-siege) and
  breaks off below three ships. Keep those properties when changing it.
- The AI has no per-power plan: it reads each power's numbers (`FACTIONS`) to
  pick ship classes (worth per credit), research order and doctrines
  (`leanings`, `lineOrder`) and sends lone corvettes to claim empty worlds
  (`AITUNE` switches). A free raider goes to board a derelict (`intercepts`).
- Balance is measured with `node tools/tune.mjs <variant>[+variant] 96 normal 4 9000`
  (variants in `tools/variants.mjs`; 9000 plays matches out, since calling them
  early favours the Holds). About 13 minutes per 96 matches; noise is about ±6
  points per power. November 2026 result, with megaprojects: Concord 39,
  Republic 50, Holds 44 (share of games won), from Concord capital income x1.8
  and two moons round the Holds' giant (`TUNE.holdsMoons`). Megaprojects favour
  whoever is richest early; the Holds' early money is their moons, not their
  capital (cutting their capital income did nothing). The Republic still leads; trimming its rails or drives
  did not help. Battleships taking two fleet places (`TUNE.bigShips`) left a
  fifth of matches without a winner, so it is off.
- One of each structure per world. The owner tried allowing repeats
  (`TUNE.dup`, still a switch) and turned it off: it let players pile up habitats.
  UI addresses a structure as `type.index` all the same.
- No scuttling, for players or the AI: a ship that runs dry waits for a tender
  or stays adrift. The owner sees that as the price of getting fuel wrong.
- Megaprojects (`MEGA` in `sim.js`): the fifth research step of each line
  unlocks one; once per game, a race with half back for the losers, no win
  from them. Late money and labs are what they are for, so keep them dear.
  The owner chose them: Fuel network (torpedoes too), a strike on an enemy
  capital with a different name and look per power (`STRIKE_NAME`; same
  effect), Ansible array, Arcology spire (crew above the cap), Blackout (you
  choose when, long recharge). Models come from the first game
  (`gfx/megastructures.js`, `MEGA_LOOK`). Ship crew sizes stay at one place
  each for now (the owner's call).
- Models made in Blender (November 2026; the owner liked the trial and asked
  for the rest). `tools/blender/kit.py` is the shared kit (parts, bevels,
  unwrap, bake, export); each model file has its own script, run headless in
  seconds: `/Applications/Blender.app/Contents/MacOS/Blender -b
  --factory-startup --python tools/blender/holds_ships.py` (add `-- build
  preview` for renders in `tools/blender/out/`). A script writes
  `src/assets/<name>.glb` (meshopt-compressed) and `<name>-bake.webp` (red is
  ambient occlusion, green weathering). `gfx/models.js` loads them and turns
  the file's colour attribute into the hull shader's `kind` and `tint` (blue
  is the part index when a file holds several models); the shade map's
  coordinates ride in `gnd` (no spare attribute), and the shader reads it
  under `#ifdef BAKED`. The kit-built model stands in until the file loads.
  Done: the Holds' home station (`holds_station.py`; docking arm ends are
  listed twice, `PORTS` there and `HOLD_PORTS` in `gfx/stations.js`) and all
  eighteen ships (`holds_ships.py`, `concord_ships.py`, `boreal_ships.py`:
  parts 0-5 are the classes, 6-11 their far-off versions; a faction's file,
  about 1.1 to 1.8 MB with its shade map, is fetched when one of its ships is
  first drawn, `SHIP_MODELS` in `gfx/ships.js`). The owner then asked
  for new designs "without fear of the old ones", sent reference pictures
  (thick armoured wedges in white with bold owner stripes; wheel-and-spine
  stations with copper panels; exposed glowing reactors) and wants ships to
  feel epic and large. The rule that came out of it: fittings (ports, guns,
  plates, masts) stay the same real size on every class, hulls are about six
  times as long as wide, the tower is small and aft. The Concord is rebuilt
  that way (`concord_ships.py`), on shaped hulls (`Hull` in the kit: chamfered
  sections at stations, skinned) after the owner found a box stern with a
  triangle bow too square: hulls swell round housed engines (`cowl`), pinch at
  the waist and taper. Each class has a character the owner named: corvette
  nimble, frigate intimidating, battleship formidable, escort shows its guns,
  tender shows its tanks. `concepts.py -- concord_a concord_b` draws the real
  models on a side/top/angled sheet. The owner's one-line brief per power:
  **Concord sleek and agile; Republic utilitarian and intimidating; Holds
  practical and functional.** Classes of one power must not share an outline
  (the owner found frigate and escort too alike: the escort is now a broad
  flat arrowhead). Concord models are made at their true size (`true_size`
  in the file's extras: drawn without `CLASS_SIZE`, lengths in `LEN`), and the
  file lists each housed engine (one torch each) and where the attitude jets
  sit (`engines`, `jets`; `K.engines`, `K.jets` in the kit), because flares
  placed by guesswork floated off the tapered hulls. The Holds and the
  Republic are rebuilt the same way (`fleet()` in the kit does the plumbing):
  the Holds on a truss spine with cages of hoops (tug, lantern, gun wheel,
  two cages and a slung mass driver, a cage of ball tanks, an ore train); the
  Republic as a slab engine block, an open reactor in a frame and gun rails
  or a blunt head (one gun, twin rails, a flak tower in a cross, a hammer with
  three rails, a frame of ball tanks, a frame of cargo drums).
  `concepts.py -- holds_a holds_b boreal_a boreal_b` draws them.
  Neutral stations (`stations.py`: a wheel on a spine with the wheel as its
  own turning part, a hub with arms, a yard) are drawn `NEUTRAL_SCALE` (2.6)
  times the sim's size, still inside where ships park. Megaprojects
  (`megas.py`) are pieces the game assembles (`MODELLED` in
  `gfx/megastructures.js`): stages for the array, ark and spire; one battle
  platform and one picket repeated round the world; one ring bay, hub and
  berth repeated for the fuel network; the strike driver's trestle feet (far
  below, at `FOOT`) are stood on the curving ground. A file with more than 16
  pieces packs the part index as part / 63 (`part_div`). Still kit-built:
  probes, the Holds' home station's stand-in, and the hologram of unbuilt
  stages uses the same geometry. `tools/blender/concepts.py` draws rough
  outline sheets to pick a direction before building; the owner liked the
  Holds "Lantern" (a cage of mismatched modules round a spine), found thin
  blades too thin and squat bricks too squat, and did not like radiator-wing
  Republic ships. Still kit-built: probes and what is built on stations
  (`MODULES` in `gfx/structures.js`; the old `setStationModules` is not used). The owner wants ships and
  stations to look as good as the planets; a dark unlit side is fine, with
  small lights showing.
- True scale (`SYSTEMS.vast`) is **the only map on the menus** (December 2026, the owner: "the
  correct way to play", then "only one type of map for now" with far more variety). The other systems are in cold
  storage: keep them working (saves, tests), unlisted. Its layouts are `src/layout.js`: seven shapes (`SHAPES`), and two
  menu settings (`MAP_OPTS`, passed as `map` to `createGame`, to guests in `start` and `rejoin`, and saved). Homes keep
  their order from the star (League, Union, Vigil). On the first new layouts the League won 2 to 4 of
  18 and more income did not help: rivals were further out than its lasers reach, and its ships hung over home. With both
  put right 24 matches gave League 5, Union 7, Vigil 11 of 18 each, and the Vigil's `vastIncome` was then cut to 1.25 (see the AI's moons, below). A change there changes every seed, so measure balance again. Judge balance and new features here first. Capital
  income there is `vastIncome`. How it works: distances times 220 (`unitOf(game)`; scale any fixed distance by
  it), worlds the same size. `push(game, s, G)` multiplies the main drive by how
  far the ship is from any planet, so near a planet everything plays as usual.
  Far contacts are drawn and chased from `plotted(s, owner, t)`, never `s.x`.
  Drawing: the graphics card cannot hold places that far out, so ships, plumes
  and particles are placed from an origin near the camera (`shipR.begin(.., o)`,
  `fx.centre`) and every shader must use `modelViewMatrix * position`, never
  `viewMatrix * modelMatrix`. Shadow lookups are in view space (`vShW`).
  The star is its real size there (`starR`, about half a degree wide from home):
  the owner found it a tiny dot, so its glare (`createGlare` in `gfx/sun.js`) is
  sized to the screen and weakens with distance. Never enlarge the star itself.
  Fights there: everything moves about 40 units a second, so a shot, flash, light
  or wake must be placed where its ships are *this frame* and carried along with
  them on the game's clock (`e.v` on the event, `fx.drift`, `fx.clock`), or it
  looks as if it flies off (the owner saw this). Attackers brake for the drive
  shutting down near an enemy (`HELD`), and torpedoes wait until they could reach (`canReach`).
- The AI's moons (December 2026): with varied maps the League won only 2 of 18 because the AI ranked a moon next door about
  the same as a planet half a year away. It now settles undefended moons round its own planet first (`ai.js`), and with
  incomes set again (`vastIncome`: League 1.9, Union 1.1, Vigil 1.38) 24 matches gave League 6, Union 9, Vigil 8 of 18
  each, median 65 min, one unfinished. When a power looks weak, watch what its AI does in the first 15 minutes before
  changing its numbers.
- Surprises (`src/surprises.js`, December 2026, the owner asked for more mid match): nine kinds, listed in the README. One
  every 4 to 6 minutes, three at most, never one of the last three kinds; the first only gives. They are in
  `game.surprises`, saved and in `snapshot()`; ships carry `s.ev`, worlds `b.open` and `b.rich`. Places are chosen about as
  far from every capital (`even`, `drift`). A new kind needs `SURPRISE`, `START`, its step, `NEWS` and `newsText` in `main.js`,
  the AI's list in `ai.js` and a check. Each shows as a button with its time left until it ends (`#news`), since a notice fades.
- Ships move one after another within a step, and at true scale a step is several ship lengths: anything that follows a
  ship must aim at `was`, where it was before anyone moved. Without it a ship sent to a convoy or derelict stopped just out of reach.
- Powers come in two sets (`POWERS` in `sim.js`): `new` (mirror, deep, vigil) and
  `old` (concord, boreal, holds). The owner found the old ones too close to The
  Expanse but **asked for them to be kept in case they go back**: `prefs.powers`
  picks the set, and the default is one word in `main.js`. New powers borrow the
  old ones' stations, ship names and strikes through `art` (`artOf`), but have ships
  of their own (below). `POWERS=old npm run check:matches` plays the originals.
- Agents are a resource (December 2026, the owner asked for it): named people with
  `xp`, trained at an Agency, counted beside ships (`#spies`, `agentsHTML`). Free,
  returning and guarding ones are in `game.spies[owner]`; those on a job in
  `game.agents`. Never drop one from `game.agents` without `comeHome` unless it was
  caught or lost. Sensor arrays were useless to the owner, so they are strong now
  (`arrayReach`, `watchWorld`, `scan`): what an array sees is always true, so read a
  world through `reportOn`, which puts it before an agent's report.
- The new powers have their own ships (December 2026; the owner approved the look of each).
  Designs and shared parts are in `tools/blender/new_powers.py`, one function per class (`FLEETS`);
  `mirror_ships.py`, `deep_ships.py` and `vigil_ships.py` build the game files (then `pack.mjs`), about
  five minutes for all three at once. `new_powers.py -- union union_2` renders pictures (`_2` is escort, tender, freighter).
  League: white hulls in one great open ring on struts, armour outside and gold inside (`drive_ring`). It replaced hexagonal gold
  mirrors round the stern, which the owner saw as "dresses or a lizard"; the owner chose the ring from three mock-ups (a split hull
  and side pods were the others). Each class carries it differently: astern, amidships with guns on it (escort), near the bow (freighter). Union: bone wedges in dark yard frames, copper tanks, one teal frame,
  the battleship is a dock with a corvette in it. Vigil: near-black armour in broken slabs over hidden aerials
  (the frigate had a radio dish for a bow, which the owner found very odd: it is now a raked knife with the panels in its seams).
  The owner turned down a Union bow scoop ("a big mouth"). Ships are drawn by `game.factions`, not `artOf`; stations,
  names and the strike still go by `artOf`. Gold, copper and ice are part kinds 11 to 13, and `HULL_LOOK` in
  `gfx/ships.js` sets each fleet's hull tone. Have new designs reviewed by a fresh pair of eyes before showing the owner.
- **What makes the models look real** (December 2026; the owner found them "a bit cartoonish" and sent pictures of
  weathered wedge warships with lit machinery inside). Every fleet, old and new, and the stations have all of it:
  - *Armour.* `tools/blender/dress.py` lays plates, vents and open machinery bays over bare hull after the bake, set per
    file by `K.dress` (`size` in that file's units; None for none). It is flagged (colour alpha 0.5) so the game leaves it
    off ships that are small on screen (`BARE_PX`, `bare()` in `gfx/models.js`). To change only the armour, run a script
    with `-- build export` and then `pack.mjs`: seconds, and the baked map still fits. A change to the hull needs the bake.
  - *Light inside.* Part kind 14 (`GLOW`) glows by its `tint`, brightest under a lamp; colour per fleet is `GLOW` in
    `gfx/ships.js`. The owner likes this "subtle internal glow": keep it falling off, never a flat light box. Burning
    drives light the stern (`iLit` above 2).
  - *Shadows on themselves.* `gfx/shadow.js` fits its map to the ship or station followed (`HULL_LAYER`), else to the ground.
  - *Surface.* `src/assets/plating.webp` (made by `tools/textures/plating.py`): height, tone, wear. The bake's blue is
    the edges that stand out, worn to metal. Fill and rim light are low on purpose: a bright rim is what looked like a toy.
  - Part kind 15 (`TANK`) is smooth welded skin: tanks and balls use it by themselves. Guns are `turret()` and masts
    `mast()` in the kit (sloped house, round barrels, lattice); boxes with sticks on read as toys. Bays per ship are
    `bays` in `K.dress` (about 0.15 to 0.2: at 0.25 the whole flank lit up and it was too much).
- Readouts also keep off each other's marks (`marks` in `drawCallouts`).
- Map readouts keep their side (`seats` in `drawCallouts`): the side was worked out afresh each frame, so a followed
  world, which sits on the middle line, threw its readout from side to side.
- Landmarks at the new powers' capitals (`gfx/capitals.js`, the owner asked for a
  grander home station): the Union's dockyard, the League's mirror field, the Vigil's
  listening tower. Scripts `union_station.py`, `mirror_field.py`, `listening_tower.py`
  in `tools/blender/`; `pack.mjs` compresses the files when Blender runs as a Python
  module (needs `meshoptimizer`, not a dependency). The old powers keep the old station.
  Keep these small against the world: a mirror field nearly the planet's width looked comical to the
  owner, so there are now four, each about a tenth as wide, and the tower is about a third of its height.
- Beacons (`winBy: 'beacons'`): `game.beacons`, `game.score`; the owner suggested more
  modes on the true-scale map.
- Spying (December 2026): agents travel by courier, prepare, and leave traces;
  found ones can be fed lies (`a.fed`). Anything a player learns through an agent
  must come from `agentReport`, and anything about a contact from `looksLike`,
  `plotted` and `shownDest`, or the lie leaks out (check the panel, the callouts,
  the plot and `snapshot()`).
- Faults (`src/faults.js`): errors are kept on the device, and the menus then offer "Copy error report". When a phone
  drops the graphics (Safari does it to pages in the background) the match is saved and the page loads again into it,
  paused; if that would lose the match, or it happens twice in a minute, a Reload button. Check: `tools/recover-check.mjs`.
- Saves (`src/save.js`): solo only, one slot. `pack` drops what `prepare(game)`
  rebuilds; anything new on `game` is saved unless it is in `DERIVED`. Raise
  `SAVE_V` when an old save would no longer play.
- Ship numbers come from `setStats(game, s)` (class, faction, research, crew
  skills, module), never `statsFor` directly. Crew skills are `PERKS`, modules
  `REFITS`, what rails go for `AIMS`.
- **The feeling is the point, not a camera view.** The owner sent pictures and
  then said they had been taken too literally: what they want everywhere is
  massive scale and realistic ships in cold space. So: ships are small against
  worlds (`SHIP_SCALE` 0.24; effects sized for the old 0.45 go through `FXK`),
  a world you come in on fills the screen in side light with its rings and
  brackets cleared away (`focus`, `near`), the sky is black with steady pinpoint
  stars and a faint cold Milky Way, the yellow star is white-hot, ambient light
  is low, and a match opens close over the capital and draws slowly back. The
  panel has no box: it darkens the view behind it. Do not bring back coloured
  nebulae, twinkling, big ships or panel chrome.
- Research per kind of system (`SYSTEM_TECH`, read through `tiersOf(game, line)`,
  never `TECH[line].tiers`): two steps in the red dwarf and two in the young
  system become a choice. The yellow star's tree must stay as it is.
- **The picture the ship camera makes** (the owner sent pictures, December 2026): a pale,
  detailed ship large in the frame, in hard sunlight, with a bright world
  filling the sky behind it. The ship camera (`watchShip`, `stepShip`, `shot`
  in `render.js`) makes that picture: a long lens (`NARROW`), about 27 angles
  scored for sun on the ship and lit ground behind it, map lines cleared away
  (`plain`), and sunlight thrown back by the world (`shine` in `gfx/ships.js`).
  The View button, a double tap, F, or zooming right in on a ship opens it;
  zooming out returns to the map.
  It picks its angle only until the player turns or zooms (`turn`, `watch.free`),
  then never again (the owner disliked it springing back); drags must go
  through `view.turn`, not `orbit.az`. The title screen uses it (`showcase`).
  Judge ship and world art in this view, over the day side.
- A match opens on a sunrise over the capital (`open` in `render.js`: night side, the star over the edge, round to
  the day side in 14 s; any touch ends it) and stays near. The end distance must show the parked ships on a phone.
  The first time ships are picked the view draws back once (`wide1`) to show where they could go.
- The camera sits exactly on the world or ship it follows, plus an offset that fades (`keep`, `hold`). Never ease
  `orbit.target` toward something that moves: at true scale it trails by more than a planet's width.
- The comet (`src/comet.js`, `gfx/comet.js`): one per match, on a true parabola, from the seed and clock alone. At true
  scale it is also the last body in the list (`kind: 'comet'`, `cometOf`): ships there load ice (`COMET`, `stepComet`),
  nobody owns it, and anything that goes through all worlds must leave it out. Only `b.ice` is saved and sent. Up close
  it is two dark lumps joined at a neck, with ice in the pits, jets on the warm side and drifting grains.
- Formations close up at once and stay together (the owner found them slow): the main drive builds up with distance from
  a planet, so ships in a formation use their leader's (`tow`), the leader flies at 85% of what all could do except close to a planet (`IN_STEP`, and plans count on it),
  and they steer by where it was at the start of the step (`was`: at speed, half a step is 200 units). `check-sim.mjs` times it.
  A ship going round its own planet used to stop at the turning point and hang there for minutes (`on` in `guide`).
  Docking at a moon or station uses full drive and turns with it, or a gentle course circled it until the fuel ran out.
- Explosions (`gfx/fx.js`) are what a vacuum allows: a short white flash, a thin hollow shell of gas, fine sparks. No
  orange fireballs, no shock rings, no fat streaks: they looked like a cartoon beside these ships.
- `gfx/living.js`: aurora, lightning, city lights (from `b.structures`) and small craft near worlds. Scenery worked
  out from the clocks. Craft find their stops from `v.mark`'s child groups. `${LD_FRAG}` needs its own line in a shader.
- Campaign (`src/campaign.js` rules, no DOM; `src/campaignui.js` screens; solo): five wars, a choice of two systems
  each, up to four ships and every prize carried on, one retry. It reaches a match only through
  `createGame({ carry })`; without `carry` a match must stay exactly as it was (a check compares them). `game.campaign`
  ties a match to it and `save.js` has a slot of its own for it. Rivals start with more ships each war (`FOES`):
  without that the last wars were the easiest, since veterans rushed the capital in 12 minutes.
  Every capital's battery is stronger in the later wars (`GUNS`, up to level 4): else those wars end in a rush at 12 minutes.
- The fight camera (`watchFight`, `endWatch`, `fightOf` in `render.js`): code that moves
  the view directly must call `endWatch()` first. Hull damage and wreckage are
  `gfx/damage.js` and the hull shader (damage rides in the instance colour's
  whole part, `vDmg`: the shader has no spare attribute).
- The film (end screen): the war played back on a flat map in about 40
  seconds. `src/film.js` records it from the sim into `game.film` (plain JSON,
  about 60-130 KB; ship places every 20 s, plus moments caught in `note()`; it
  must never touch `game.rand`). `src/filmview.js` draws it from the time
  alone, so scrubbing works, and records the video. A new kind of event worth
  seeing again goes in `filmNote` and in the painter's captions. Guests get the
  film once, as its own message (a string), after `game.over` (`filmFor`); never put it in
  `snapshot()`. `game.noFilm` turns recording off (tests).
- The owner once had visible buildings removed because they looked bad: they
  stay only while they look really good. What made them good was the ground:
  the same fine relief close up on worlds, rocks and worked ground
  (`GROUND_DETAIL` in `gfx/glsl.js`), smooth coasts, sites wholly on dry land,
  bare earth where a living world is dug, decks where there is no ground.
  Photograph any new one close up on a living world, a moon, an asteroid and a
  gas giant before merging.
- **No buildings on or round worlds now** (December 2026, the owner: "if we can't make it super sexy then it needs to be
  removed"). `BARE_WORLDS` in `gfx/structures.js` leaves out ground sites, works in orbit, capital landmarks and small craft;
  city lights show how built-up a world is. Stations keep their modules, and megaprojects stay. The two notes below are for if they return.
- Flying at true scale (December 2026, all from one round of the owner's testing; each has a check in `check-sim.mjs`):
  a prize joins the fleet that took it and every attack order on it ends; a formation whose leader is lost goes to a new
  one with the leader's order (`handOver`); ships turn away from ground (`keepOff`); Dark burns, coasts and burns
  (`QUIET`); arrival times come from flying the rest of the trip (`flight`), never from `tau`; parked ships take at
  least two minutes to go round (`parkRate`); a torpedo that has passed its target ends. Hulls in formation point as
  their leader does: turning each to its own small corrections was the "judder" the owner saw.
- A rail shot's ends each move with their own ship (`fx.beam(.., own)`): carried at the target's speed alone it slid off
  the gun sideways. Planet shaders measure from the planet's centre (`uEye`, `vWorld`): world places gave a grainy edge.
- A station capital stands for its planet from far out (`v.seat`, `v.apart` in `render.js`): its mark, name and taps; the
  giant gets its own mark on coming in. Zooming heads for the world under the fingers and keeps the fleet picked (`zoomAt`).
- Memory: the sky's light is baked from a small copy, `build()` frees the last system, and behind the end screen the
  scene is drawn once a second. Phones closed the page for using too much.
- Buildings (`gfx/structures.js`, ported from the first game; `render.js` only
  calls `createWorks`): a new structure type needs an entry in `SITES` (on the
  ground), `ORBITS` (round the world) or `MODULES` (on a truss off a station's
  end), and in `TYPES`, which gives each type its own spot. Traits show through
  `TRAIT_WORKS`. Meshes are made one a frame when the camera is near, freed
  after `KEEP` seconds away, and keyed by type and level, never by object
  (snapshots replace `b.structures`). Work in progress is solid as far as it
  has got (draw range) and a hologram for the rest. Works in orbit stand still
  at angles chosen to miss rings, megaprojects and parked ships. Sun shadows
  (`gfx/shadow.js`) on the ground run only close to a world with works on it.
- Win option `winBy: 'ark'`: the Ark is built at any capital (not only gas
  giants: that would favour the Holds), held for a count everyone sees.

## The valley: `valley/`

- Built like the other games: Three.js and Vite, played from a link. Models are made here with Blender's Python module
  (`pip install bpy`), so no desktop engine is needed.
- The owner found the first people "stick figures looking very stiff". **People and animals must move from real recordings or
  worked-out gaits, never hinged boxes.** Bodies are MakeHuman (CC0), movement is Carnegie Mellon motion capture, and
  `src/people.js` draws them as instances from one texture of bones. How to rebuild or add a movement: `tools/people/README.md`.
- A place is a function of the time alone (`place`, `placeParty`, `settle`, `wander` in `src/folk.js`). Steps are matched to
  the distance walked, so feet do not slide: always pass metres walked to `draw` and `beast`.
- It is a game now (December 2026, first playable). `src/game.js` is the rules (no DOM), `src/play.js` the screens;
  **all orders go through `act()`**. Prices come only from what a place holds against what it likes to hold (`priceAt`).
  Goods are really moved: the carts on the road carry them (`CARTS`), pedlars even things out at night. If a good is
  short somewhere for ever, give it a way to get there, never a bigger number. `tools/check-game.mjs` runs the valley
  120 days and plays six traders; keep it passing when changing any number. Raise `SAVE_V` when old saves would break.
- Agreed with the owner: one person and 3 to 8 named companions, a long game with saves, no last boss, no magic, an heir
  if you die (small), battles watched on the map with a few big calls, money always has a use. What is not in yet is in the README.
- **Zooming must stay smooth** (the owner found it choppy; they love the number of people, so never cut it). Nothing big in one
  frame: the close-up ground is painted a tile at a time (`paintSome`), grass a few rows at a time (`growSome`), shadows
  are redrawn only when needed, and everything is drawn once behind the title. Never let the graphics card rebuild a big picture's smaller
  copies (`generateMipmaps`) in play. `tools/smoke.mjs` times a zoom; `valley.yml` runs it on GitHub's slower machine for
  every pull request, so wait for that before merging.
- Rows in a list never change places while the player is tapping (`order` in `play.js`).
- `npm run check` walks everyone through a day and checks each movement (loops, feet, hands). Run it, and the build,
  without piping to `tail`: a pipe hid a failure once and a broken page was merged.
- Look at new people or animals from 5 metres in the running page before merging.

## Owner's preferences

- Hard sci-fi feel, in the spirit of The Expanse, but **no names from The
  Expanse**. Planet and moon names should feel celestial.
- **Minimal UI**: don't add extra numbers or maths to screens; keep panels compact
  on mobile. Consoles use hairline borders, chamfered corners, small-caps labels.
- Mobile first, but mouse and keyboard must work well too.
- Explain decisions plainly; the owner is new to hosting and infrastructure.

## Planned next

- **Building overhaul (in progress).** Brief: redraw every building, station,
  special world and megaproject at believable scale, mobile-friendly. Done:
  surface buildings as "sites" (`SITES` in `gfx/structures.js`: `SITE_U`
  scale, laid over the terrain, `GROUND` parts painted with the world's map
  via the `gnd` attribute; the hull shader is at the 16-attribute limit, so
  pack anything new), contact shade, near/far detail, eclipse dimming,
  decks on gas giants; sun shadows up close (`gfx/shadow.js`); a closer
  camera on small worlds; orbital yard/harvester and station detail;
  special-world features (`perkMeshes`, `ORBITS`); megaprojects reworked
  (`gfx/megastructures.js`). The first pass of the overhaul is complete.
- Move multiplayer to a server on Cloudflare (Durable Objects): the game keeps
  running without the host, and nobody can pause. Add a TURN relay for strict
  networks. The owner has a Cloudflare account and a Cloudflare MCP connector,
  which can manage storage but not deploy code; deploys need Git integration in the
  dashboard or an API token.
- Public lobby: a list of open games to tap and join, no code needed (on the
  same Cloudflare server; codes stay for private games).
- Stats and leaderboards (on the same Cloudflare server, with a D1 database):
  - Anonymous player ID per browser plus their chosen name; no logins, emails
    or tracking cookies. Add a short privacy note and a name filter first.
  - Per match: mode, AI level, system, length, winner, and each player's
    summary (worlds, ships built/lost, research, megaprojects, spies caught),
    mostly from the existing end-report stats. Key moments too (first capture,
    megaproject done, knocked out, quit part-way) to spot drop-off and balance.
  - Leaderboards: daily system (fastest win per AI level), all-time wins and
    streaks per level, a multiplayer rating once there are enough players.
    Solo results come from the browser, so they can be faked; fine for a
    casual board, and multiplayer is trustworthy once the server runs games.
  - A password-protected owner page: players per day, matches, win rates by
    AI level, match length, popular systems.
  - In game: a leaderboard button on the menu, and your placing on the end screen.
- Possibly move hosting from GitHub Pages to Cloudflare with a custom domain,
  and one repo per project.

# Perihelion (new build)

Fleet actions in a single star system. You command a handful of named ships.
Take orbit over the enemy capital and hold it until it yields.

This is the rebuilt game, tested beside the current one (`../perihelion/`)
until it replaces it. Ideas cut from the old game (agents, crews, megaprojects,
timed events) are still there to lift back if testing asks for them.

## The game in one page

- **One generated system every game**, laid out like our own: two to four
  rocky worlds close in, a belt, then gas giants far apart, sometimes a small
  cold world beyond. Each orbit is roughly half as far out again as the last,
  and none is a perfect circle. Space is mostly empty: a hop to a moon takes
  about a minute, crossing the system many. Solo games have time speeds to 8x.
- **True scale is the map.** Every system has a layout of its own (`src/layout.js`): one of seven shapes (ordered,
  crowded, giants, broken, hot giant, scattered, twin worlds), from about 12 to 50 worlds, one or two belts or none, and
  orbits near or far, round or stretched. New game has two settings, Worlds (any, few, many) and Distances (any, near,
  far), and draws the map it has rolled; tap it for another.
- **Other kinds of system** are in the code but off the menu (`SYSTEMS` in `sim.js`). Saves and campaigns begun in one
  still play. Each has its own star and one rule:
  - *Yellow star*: no special rule. The tutorial and older
    saves always use it.
  - *Red dwarf*: worlds lie closer in, and the star flares every 45 to 75 days
    or so for 12 days. The time to the next one is beside the date, with an
    alert 10 days ahead. During a flare a ship in open space sees a quarter as
    far, its drive no longer shows across the system, and torpedoes cannot be
    fired at it (those in flight lose their guidance). Ships in orbit are not
    affected.
  - *White dwarf* (built, but off the menu until it is balanced): small and very heavy. When a world is on the far side, a
    *Star pass* is offered with the other courses: down past the star, burning
    at the closest point. It is about as fast as a hard burn for around half
    the fuel. Inside the red *Heat* ring ships lose hull.
  - *Young system*: one or two wide lanes of dust and fewer planets. The
    Republic starts with three ships. A ship in the dust is seen from 60% of the usual range and sees
    60% as far, and a burning drive there shows only close to.
  - *True scale*: the same system with worlds as small against the distances as
    our own. Main drives only run far from planets (`push`), so round a planet
    ships move and fight as usual, and between planets they cross in 6 to 13
    minutes of game time. A warship with an enemy close by cannot run its main
    drive. A far contact is old news: it is plotted along the course it was last
    seen on, with how long ago that was.
- **Where you start suits your power.** The Concord on a living world (its
  capital earns 80% more), the Republic on a dry one (it starts with
  four ships), the Holds on a large station over a gas giant with two moons close
  by (its capital earns 10% less).
- **Ships are real bodies.** Each has a position, a velocity and a tank. The sun
  and the planets pull on them. They change course only by burning, and every
  burn spends fuel (shown as an amber bar; in the rules it is a total speed
  change, `dv`).
- **Five classes**, the same for every power:

  | Class | Role |
  |---|---|
  | Corvette | Small, fast, hard to see. Scout and raider |
  | Frigate | The workhorse: torpedo tubes and a rail |
  | Escort | Point defence for the ships beside her |
  | Battleship | Spinal rails and armour. Needs the Spinal mounts research |
  | Tender | Unarmed. Refuels, rearms and patches ships flying alongside |

  Freighters are civilian and fly themselves.
- **Two sets of three powers**, picked in New game under Powers. Any mix of the
  six can meet in multiplayer.

  | New | Feel |
  |---|---|
  | Mirror League | Lives close to the star. Lasers at the capital push its ships: up to 1.8 times the thrust near home for the same fuel, nothing far away or while the capital is blockaded |
  | Deepwell Union | Lives at a gas giant. Paid for the fuel others take on. *Hold fuel* halves their refuelling away from refineries and depots, and stops that income. Refuels at any gas giant |
  | Far Vigil | Lives far out in the cold. Hard to see, faster than others when dark, starts with an agent |

  The original three:

  | Power | Feel |
  |---|---|
  | Meridian Concord | Heavy plate and armour, dearer, a little slower |
  | Boreal Republic | Faster drives, harder-hitting rails, bigger tanks, thin skins |
  | Lantern Holds | Cheaper and quicker to build, run cold (hard to spot), fragile, one more ship allowed |

- **Flying.** Select ships, tap a world, pick a course. Each choice shows its
  time and the fuel it costs:
  - *Hard burn*: fastest, seen across the system, thirsty.
  - *Cruise*: a measured burn and a coast.
  - *Dark*: half thrust, a burn at each end and a long cold coast with the drive off between. Always the slowest.
  - *Slingshot*: skim a heavy world and let it bend the path. Offered only when
    it saves fuel over cruising.
  - Or plot a burn by hand: drag from the ship; the dashed line is where she
    will coast.

  Ships ordered together fly in formation: the slowest sets the pace and the
  rest keep station on it, escorts closest, so point defence covers the group.
  The Formation button cycles Wedge, Column and Off (each ship at its own
  pace); each fleet keeps its own. An unarmed leader such as a tender flies behind the warships. Tap one
  ship's square to pick it alone; your other warships in the same place show
  dim beside the selection: tap one to add it, hold a lit one (or shift-click
  it) to drop it; an order then takes only that ship out of
  the formation and the rest carry on. With ships selected, tap
  another of your ships and choose Join to fly to it and stay with it (this is
  how a tender reaches a ship that has run dry).
- **Fuel.** Worlds you hold refill ships in orbit; a refinery, a fuel depot or
  your capital does it three times as fast. A dry ship is adrift until a tender
  matches her.
- **Seeing.** A burning drive (or a firing ship) shows anywhere there is a
  clear line of sight. A cold ship is seen only up close. The sun, planets and
  moons block sight and fire. A contact too far to identify is an amber diamond;
  one that drops off the sensors leaves a fading last-known mark.
- **Battle** happens wherever ships meet. Ships work their own rails, torpedoes
  and point defence. You make the calls: *pass* (charge through at speed) or
  *match* (come alongside), torpedoes free or held, guns free or held, evade,
  loose a salvo now, break off.
  - **Closing speed decides how deadly it is.** Rail and torpedo damage grow
    with the speed the two sides close at. A head-on pass is over in seconds; a
    matched fight grinds.
  - **Point defence** stops slow torpedoes easily and fast ones rarely. It
    covers any ship within its reach, so escorts protect their neighbours.
  - **Hits knock out systems** (drive, reactor, weapons, sensors). Crews bring
    them back in under a minute, unless the hull is below a quarter: then it
    needs a yard or a tender.
  - **Boarding.** Match a freighter, or a warship with her reactor out, and
    hold alongside: the cargo or the ship is yours.
  - **Aim.** Rails go for the hull, or for one system (drive, weapons,
    reactor): that knocks it out sooner, with fewer hits and less damage. A ship
    whose reactor is out can be boarded.
  - **The Fight button** (V) appears while one of your ships is fighting. It
    takes the view to it and keeps the orders for that fleet in the panel. Hulls
    show their damage, and a lost ship breaks up and leaves wreckage for a while.
- **Worlds.** A world yields to the one side holding its orbit, once its
  battery is silent and no defender is left there. Capitals take longest.
  Independent worlds yield in half the time.
- **Economy.** A capital banks its income. Every other world sets its earnings
  aside until a freighter carries them home; freighters can be destroyed or
  boarded, and a hostile ship in orbit blockades the world (no income, no yard).
  Ten structures, and what a world can take depends on what it is:

  | Structure | Where | Does |
  |---|---|---|
  | Yard (2 levels) | Planets, stations | Builds, repairs and rearms ships |
  | Mine (2) | Rocky planets (not capitals or garden worlds), moons, asteroids | Income |
  | Refinery (2) | Gas giants | Income; quick refuelling |
  | Battery (2) | Anywhere | Guns and point defence |
  | Habitat (2) | Rocky planets, stations | One more ship per level |
  | Laboratory (2) | Rocky planets, moons, stations | Research half as fast again per level |
  | Exchange (2) | Stations, capitals, garden worlds | Income paid straight in |
  | Sensor array (2) | Anywhere | Identifies burning drives over a very large area; watches one world per level |
  | Agency (3) | Rocky planets, moons, stations | Trains agents; one more agent per level |
  | Fuel depot | Moons, stations, asteroids | Quick refuelling; rearms torpedoes |

  A capital has five slots, a planet three, a moon or station two, an asteroid one.
  One of each structure per world.
- **Special worlds.** Most independent worlds have a trait (a gold diamond on
  the plot; tap the gold tile to read it): rich seam (mines double), old
  relay (sees four times as far), deuterium sea (gas giants only: quick refuelling, better
  refinery), fortress rock (battery twice as tough), ancient archive (research
  a third faster; laboratory counts double), drydock hulk (comes with a yard;
  its ships are veterans), tidal forge (everything builds twice as fast),
  garden world (earns more; habitats count double), listening post (identifies
  burning ships across most of the system).
- **Time is a calendar.** Eight game seconds are a day, so a living world's
  year is about a year. Durations read in hours, days, months and years
  (a hop to a moon is a few days, a capital to a gas giant two months on a
  hard burn), income and upkeep are per day, and the date shows top right.
- **Turnaround.** A ship that has just made orbit needs 20 seconds (2 to 3
  days) before it can leave again; an order given sooner waits.
- **Removing a structure** takes 30 seconds. It stops working at once and the
  refund comes when it is gone; if the world is taken first it stays.
- **Cargo** is worth more the further it is carried: up to double.
- **Climate** follows distance from the sun: hot worlds inside the living
  capital's orbit, cold ones well beyond it. A garden world far out is an ice world.
- **Tutorial.** A guided first game from the title screen (`src/tutorial.js`).
- **Orbits.** Each ship keeps its own parking orbit (height and tilt), so
  ships over a world are spread round it.
- **System damage** shows as a red corner on a ship's square; select the ship
  to read which systems are out.
- **Running costs.** Every ship costs credits a second while it is in service
  (corvette 0.05, frigate and escort 0.1, tender 0.08, battleship 0.35). The
  income sheet shows it as its own line.
- **Winning.** Take the enemy capital, or (new-game options) take every
  world (a power that loses its capital moves it to its best world left), or
  the Ark: build it at your capital (15,000 credits, 60 days) and hold it for
  another 60 days until it leaves. Everyone sees the count; a captured Ark
  starts its count again for the captor. In *Beacons*, three worlds from the
  inner system to the outer have a beacon. Each gives its holder a point a day,
  and the first to 300 wins; the score is under the date. Taking a capital still wins.
- **Fleet limit.** Four ships (five for the Holds), plus one for every habitat
  level you build, up to twelve. Pips under the credits show it.
- **Research.** Five lines (drives, weapons, sensors, industry, intelligence)
  of five steps, costing 250, 450, 750, 1200 and 2000. Some steps are a choice between two doctrines, and taking one closes the
  other for the rest of the game (wolfpack tubes or layered plate; swarm
  warheads or flak curtain; cold running or a deep-space network; and so on).
  Battleships (spinal mounts) are a plain step anyone can take.
  One project at a time; laboratories and the archive speed it up.
  In a red dwarf system there are two more choices: hardened seekers in place
  of guided slugs (your torpedoes work in a flare) and flare filters in place
  of the fire-control link (your ships see normally in a flare). In a young
  system: exhaust baffles in place of efficient cruise (your ships are even
  harder to see in dust) and dust radar in place of the fire-control link
  (your ships and worlds see normally in dust).
- **Megaprojects.** The fifth step of each line lets you build one, at any
  world you hold (one per world). Each kind can be finished once per game:
  powers can race for the same one, and the losers get half back. Everyone is
  told when one starts and finishes, a gold arc round the world shows how far
  it has got, and whoever holds the world has its effect. Labs speed them up
  half as much as research.

  | Line | Megaproject | Cost | Does |
  |---|---|---|---|
  | Drives | Fuel network | 8000 | Ships refuel fast and rearm torpedoes at any of your worlds |
  | Weapons | Comet tug (Concord), Long rail (Republic), Moon hammer (Holds) | 10000 | Fire at an enemy capital: it flies for 20 days on a curve everyone can see, can be shot down by enemy ships and batteries within reach, and on arrival wrecks every structure but a bare yard and stops the world's income for 30 days. Reloads in 60 days |
  | Sensors | Ansible array | 8000 | See every ship in the system and where it is going |
  | Industry | Arcology spire | 8000 | Four more ships, above the usual limit |
  | Intelligence | Blackout | 8000 | Go dark when you choose: nobody sees your ships for 15 days. Recharges in 90 days |
- **Agents** are people, counted at the top like ships (tap the counter for the
  list: who, where, doing what). An *Agency* trains one for 200 credits in 7 days
  and each level is a place for one; Signals intercept gives another place, and the
  Vigil starts with an agent and a place. Jobs, purchases and captures give
  experience: a *Trained* or *Expert* agent gets ready faster and leaves fewer
  traces. One called home, or whose world becomes yours, is free again after 5
  days. One that is caught or shot down is gone. A free agent can *Guard* a world
  of yours: enemy agents leave more traces there and are found without a search.
  Spy rings also lets an agent *copy plans*: a share of your own research project.
- **Sending an agent.** It goes out on a *courier*, a quiet, quick, unarmed ship. Lose the
  courier and you lose the agent. In place, it reports the ships there, the
  battery and what the yard is building. An independent world with your agent on
  it can be bought outright.
  - *Preparing*: 10, 25 and 50 days make it ready for a small, medium and large
    job. Sabotage silences the battery, stalls the yard (a large job loses the
    ship) or sets back research, and starts the preparing over. Bigger jobs cost more.
  - *Traces*: everything it does leaves some, sabotage most. Lying low lets them
    fade. At 50% the owner is told there are signs of an agent; at 100% it is caught.
  - *Searching* (100 credits, 5 days): the more traces, the surer. An agent that
    is found can be arrested, or left there to report the truth, a weak world or a
    strong one. Its own side is not told, and its sabotage and theft do nothing.
- **Deception** (Signals intercept, or the Vigil from the start). *Decoys* are
  cheap unarmed ships, three at most and outside the ship limit, which stay a
  Contact until someone is close. *Disguise* makes a contact look like an
  independent trader; the ship holds fire, and is found out when identified.
  *Feint* shows another destination to whoever reads your signals.
- **Chasing a ship.** Picking another ship as the target shows a row to pick
  what to do there (Match, Pass, Board: a setting) and the courses, hard burn,
  cruise and dark, with the time and fuel to come alongside (reckoned as if it
  keeps its course; ? when it cannot be reckoned). Pressing a course gives the
  order, as for a world. Joined buttons are settings; boxes with time and fuel
  are orders.
- **Torpedoes** reach as far as the dashed ring round selected ships, whether
  fired on their own or as an ordered salvo; a salvo needs the target inside it.
  They steer round a world between them and their target. One that
  runs out of fuel and is no longer closing is finished (it does not coast on).
- **Upgrades.** A structure being upgraded keeps working at its present level.
- **Capital alert.** An alert when enemy warships are known to be heading for
  your capital. It needs the ships identified and their course readable
  (Signals intercept or an Ansible array).
- **Drifting ships.** A ship with its drive out that meets a world skims past it.
- **Rings round your world.** Picking one of your worlds shows how far it sees
  a coasting ship (Sensors) and its battery's reach (Guns); a sensor
  array adds its own, much larger ring, shown before you build it.
- **Sensor arrays.** Every drive burning inside the ring is identified, and coasting
  ships closer in. *Watch* on another power's world turns an array on it (3 days):
  you see the ships, the battery and the yard as they are, even if your agent
  there is being fed lies.
- **Boarding.** Board is an order against any enemy warship: pull alongside
  and after 20 seconds there is a chance to take it (bigger and more seasoned
  boarders, a smaller or damaged target, raise it). A failed try costs the
  boarders 12% of their hull.
- **Batteries** have three levels. A capital's is twice as strong and has an
  extra gun, and a capital yields only when three or more of your armed ships
  hold its orbit together.
- **Rearming.** Torpedoes come back at a yard, a fuel depot or your capital, or from a
  tender flying alongside (it carries 24 and refills at a yard or capital).
- **Trait limits.** A garden world takes no mines; a tidal forge takes no labs.
- **Worlds are solid.** Ships steer round planets and moons, including the
  planet a moon or station belongs to.
- **Veterans.** Ships earn rank from hits scored (three steps, a gold bar
  each): better aim, harder to hit. At each rank the crew picks one of two
  skills: marksman or helm, engineer or navigator, loader or marines (`PERKS`).
  A captured ship starts again with none.
- **Refits.** A ship at one of your yards can be fitted with one module
  (`REFITS`): plating, heavy rails, torpedoes, flak guns, fuel tanks or
  baffles. It costs 60% of the ship and takes 8 days. Leaving early, or losing the yard,
  calls it off and pays it back. A new module replaces the old one.
- **Continue.** A solo match is saved in the browser as you play (one save) and
  Continue on the title screen goes on with it. The tutorial never replaces it.
- **Surprises** (`src/surprises.js`). Every four to six minutes something turns up, and everyone is told at once. A
  button under the top bar shows what it is and how long is left; tap it to go there, or to aim the ships you have
  picked. Rivals go after them too. At most three at a time.

  | What | What to do | What you get |
  |---|---|---|
  | Derelict | Get a warship beside it | A veteran ship |
  | Convoy | Get a warship beside it | Its cargo |
  | Liner adrift | Get a warship beside it | Ship limit +1 |
  | Rock on course for a world | Hold a warship beside it, or shoot it | The world is spared: else every building loses a level |
  | Raiders | Shoot them down at the world they are blockading | A bounty for each, and trade again |
  | World asks to join | Be the first with a warship there | The world, without a fight |
  | Rich find | Hold that world | More income for a while |
  | Ship for sale | Pay first | A crewed warship |
  | Scientists for hire | Pay first | Your current research, finished |
- **Campaign.** Five wars in a row. Before each, pick one of two systems; the map shows the rival, its fleet, how to
  win and the prize. Up to four ships that lived come along with their crews and modules, and every prize lasts for the
  rest of the campaign. Rivals start with more ships as it goes on. One lost war can be tried again.
- **The comet.** One crosses every system, round the star and out again. While it is near enough to the star, warships
  parked at it load ice: credits and a little fuel for each ship, three ships at most, until the ice is gone. Nobody
  loads while two powers are there. Nobody can own it.
- **Scenarios** are off the menu for now (the code is kept in `src/scenarios.js`).
- **Daily.** Everyone gets the same system that day.
- **Multiplayer.** Host in the browser, up to three powers, AI seats. Guests
  send orders and receive only what their sensors see, four times a second.

## Reading the screen

- **The bar at the bottom of the panel** shows stats for what is selected
  (a ship: hull, fuel, torpedoes, upkeep; a world: income, battery, guns, and
  a gold chip for its trait). Tap a button and the bar shows a few words about
  it and its numbers; buttons that spend something then show OK and a cancel.
  Nothing else on screen is an explanation.
- **Courses** are a table: one row each, with time and fuel.
- **Gold buttons** are structures the world's trait makes better.
- **Tap a built structure** to upgrade it or remove it (40% back).
- **The film.** The end screen plays the whole war back in about 40 seconds:
  worlds changing hands, fleets, battles and losses. The band under it is each
  side's share of the worlds; drag it to move through the film. Video saves or
  shares it (mp4 where the browser can, else webm).
- **The end screen** has a table for every side and charts of fleet strength,
  worlds and income over the game, and a Share button that makes one picture of it.

- **Credits** show with the rate they come in. Tap them for where the income
  comes from, world by world, and what is at sea in freighters.
- **Freighters.** Tap one to see whose she is, where she is going, what she
  carries and when she is due.
- **Orbits** are drawn as a trail behind each world that fades away, not as
  full rings. From far out the plot keeps to the essentials: who holds what
  and where the fleets are.
- **Ships keep clear of each other**, in orbit and in formation.

- **Planet families.** From far out a planet shows alone, with a dot for each
  moon or station it has (in the holder's colour). Come in on it, or tap it,
  and its family and their orbits appear.
- **What a button does.** On touch, the first tap on a button shows one line
  saying what it does and the second tap does it. With a mouse, hover.

## Controls

- Touch (as in the first Perihelion): tap to select and lock the view on it,
  drag to turn, two fingers to move and zoom (while locked, a pinch zooms about
  the locked world or ship), double-tap to fly in.
- Mouse: click to select, drag to move the map, right-drag to turn, wheel to zoom.
  Left-click only selects (a world, a ship, or empty space to clear;
  shift-click adds or drops one of your ships). Right-click names the target
  for the ships selected (a world, another ship, or one of your own to join)
  and the panel shows the courses with their time and fuel. Nothing leaves
  until a course is pressed, so fleets can be timed before they are sent.
  Clicking the map closes the research sheet.
- Desktop: the interface is one centred column (top bar, panel at the bottom
  middle), and its text grows less with the screen than on a phone.
- Keys: WASD or arrows move, Q/E turn, +/- zoom, Space pause, 1 to 4 time speed, H whole system, R research, F view ship, V fight, Esc back.

## Run

```sh
npm ci
npm run dev
npm run check           # headless rules checks (seconds)
npm run check:matches   # 24 AI-only matches; a couple may not finish (ten minutes or more)
npm run build && npm run preview
node tools/smoke.mjs    # phone-sized touch test (needs the preview server and Playwright)
node tools/mp-smoke.mjs # two-browser multiplayer test (also needs a local PeerJS server)
```

Graphics are high unless set to low (title screen or the in-game menu); `?gfx=low` forces it. `?peer=127.0.0.1:9000`
points multiplayer at a local PeerJS server (`npx peerjs --port 9000 --host 127.0.0.1`).

## Code

- `src/sim.js`: the whole game as plain data and functions (no DOM, no
  Three.js). System generation, the autopilot (`guide`), flight (`advance`),
  route planning by flying an order forward (`dryRun`, `routes`), seeing
  (`detect`), battle (`combat`, `stepTorps`), worlds and economy
  (`stepWorlds`), and what a multiplayer guest is sent (`snapshot`).
  The numbers to tune are at the top: `RULES`, `CLASSES`, `FACTIONS`, `TECH`,
  `PROFILES`.
- `src/save.js`: a solo match as text and back. Raise `SAVE_V` when the shape of the
  game's data changes.
- `src/gfx/damage.js`: scorched hulls, break-up and wreckage.
- `src/film.js`: records the match for the end screen (`game.film`, plain JSON).
  `src/filmview.js` plays it and makes the video.
- `src/ai.js`: AI admirals. Honest sight, same rules. Difficulty is think
  rate, follow-through (`skill`) and economy (`eco`).
- `src/scenarios.js`: the scenarios, each a setup and a state check.
- `src/render.js`: the Three.js scene plus the 2D plot drawn over it (rings,
  vectors, routes, ship marks, names). Owns the camera.
- `src/gfx/`: procedural graphics. `ships.js` holds the 18 hulls (three
  powers by six classes; `hullIndex(faction, cls)`).
- `src/audio.js`: plays the sound effects and loops, as heard through the hull.
  `src/score.js` picks the music from what is happening; `src/sounds.js` finds
  the files in `src/assets/sound`. How they were made: `tools/sound/README.md`.
- `src/main.js`: interface, input, the loop, multiplayer glue. Every order
  goes through `act()`.
- `src/net.js`: WebRTC rooms (PeerJS for the handshake).

## Known gaps

- In the last 24 AI-only matches all ended: Concord 9 of 18, Republic 9 of 18, Holds 6 of 18 (too few to read much into).
- With giants far out, a slingshot that saves fuel is rare.
- Weapons reach a few ship-lengths (rails 7, torpedoes 20, against worlds
  hundreds apart); ships sharing an orbit can always engage each other.
- AI-only matches run long (median about 60 minutes of game time).
- Worlds show what is built on them by their lights at night, not by models. Stations show their modules.
- AI admirals do not use firing passes on batteries or run dark.
- The recordings and the music were chosen by measurement, not by ear.

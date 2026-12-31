# The valley

A medieval life game in one living valley: start as a hired hand with three friends, a horse and four packs of wool.

`npm ci`, then `npm run dev`. `npm run check` walks everyone through a day and plays the rules for months, without a browser. `npm run build && node tools/smoke.mjs out/` plays the built game by touch and times a zoom (needs Playwright).

## What you can do

- Go anywhere by tapping it. Buy where things are cheap and sell where they are short.
- Take work: a day's labour, goods to deliver, goods a place is looking for.
- Hire people you meet, once a place knows you. Buy horses and a cart to carry more.
- Buy a property (land, sheep, a boat, a kiln, a brewhouse, a loom, a smithy), enlarge it, and sell what it makes or keep it for yourself.
- Answer what happens on the road. Food and wages are paid each night. The game saves itself.

## Where things are

- `src/game.js`: the rules, plain data and functions. Prices come from what each place really holds.
- `src/play.js`: screens and orders (`act()`), and your company on the map.
- `src/main.js`: view, light, controls. `src/people.js`: people and animals. `src/folk.js`: everyone's day.
- `src/land.js`: heights, river, roads, fields, houses. `src/models.js`: buildings, trees, textures.

## Not in yet

Tournaments and pilgrimages, raising men for a lord, battles watched on the map, seasons and years, growing old and carrying on as someone close to you.

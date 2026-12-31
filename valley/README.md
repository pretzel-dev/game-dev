# Valley: concept mock-up

A look at an idea for a medieval life game: one valley on an ordinary day. Not a game yet.

`npm ci`, then `npm run dev`; `npm run check` walks everyone through a day without a browser.

- `src/land.js`: heights, river, roads, fields, houses (pure data) and the painted ground.
- `src/folk.js`: everyone's day. Where a person is depends only on the time, so the clock can be dragged either way.
- `src/models.js`: buildings, people, animals, trees and textures, all made in code.
- `src/main.js`: view, light, controls and the panel.

What is shown is a timetable. Goods are not really made or sold yet.

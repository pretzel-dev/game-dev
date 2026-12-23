# Sound files

Every sound is a generated recording (ElevenLabs: `eleven_text_to_sound_v3` for
effects and loops, `eleven_music_v2_5` for the score), then trimmed and levelled
by `prep.mjs`. `manifest.json` lists, for each file in `src/assets/sound`, the
prompt and the generation id it came from. Download links are signed and expire:
never commit them.

To replace or add a take:

1. Generate it. Short, literal prompts work; "no beep" and "dry" help.
2. Name it as the game wants it (`rail-5.mp3`, `loop-bed.mp3`, `music-calm.mp3`;
   see `src/sounds.js`) and put it in a folder.
3. `node tools/sound/prep.mjs <folder>` measures it, leaves out bad takes and
   writes the `.m4a`. Levels per sound are the `LEVEL` table there. Add a third
   argument for spectrum pictures.
4. Add it to `manifest.json`.
5. Build, serve on port 4188, and run `node tools/sound/check.mjs` (needs Playwright).

# RHYME MINE — dig the words that sound alike

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kavivenn-blip/rhyme-mine/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kavivenn-blip/rhyme-mine/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game for the make.fun bounty "Build a Word Game People Want to Play".
Read the seam word on the board, hunt its rhymes in a 5×5 letter grid, spell
one to mine a gem. Three seams — LIGHT, STONE, CLOUD — eight rhymes each.
Lantern oil is the only resource: a hint costs 10, a wrong guess costs 15,
and an empty lantern ends the run.

## How to play

1. Read the seam word on the board (LIGHT, then STONE, then CLOUD).
2. Click tiles — or type letters — to spell a word that rhymes with it.
3. Press Enter to submit. A rhyme you mine lights a gem and scores
   length × 10, times a streak multiplier (up to ×2).
4. Click the lantern for a hint (−10 oil): it shows the first letter and
   length of one rhyme you have not found yet.
5. A wrong guess costs −15 oil and resets your streak. Spelling the seam
   word itself is free — it is not a rhyme of itself.
6. Mine 8 rhymes to clear a seam (+100 points, +20 oil carried on).

Valid rhymes outside the eight target words still count — they light a gem
and score the same, so a correct player is never turned away.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder and open
http://localhost:8080. No build step, no network: everything the game needs
(fonts included) lives inside `game/`.

Screenshots are staged deterministically:
`game/index.html?shot=start|play|decision|end` renders the title, a
mid-round frame, the low-oil decision, and a cleared seam.

## Files

- `game/index.html` — the page (canvas + embedded fonts)
- `game/src/config.js` — tuning numbers, palette, layout
- `game/src/words.js` — the three seams, their rhyme sets and grids
- `game/src/rhymes.js` — rhyme validation (family + spellable + not found)
- `game/src/grid.js` — the 5×5 grid model
- `game/src/state.js` — the rules: oil, score, streaks, hints, seams
- `game/src/render.js` — all Canvas drawing
- `game/src/input.js` — mouse + keyboard
- `game/src/shots.js` — deterministic screenshot staging
- `game/src/main.js` — boot + loop
- `main.ts` — the hand-in program (copies game/ + screenshots/, writes
  dossier.json via the vendored make.fun library)

## Fonts

- Fredoka (display) and Nunito (body), both from Google Fonts under the
  SIL Open Font License 1.1, embedded in `game/fonts/` (license text:
  `game/fonts/OFL-1.1.txt`).

## License

MIT — see `LICENSE`.

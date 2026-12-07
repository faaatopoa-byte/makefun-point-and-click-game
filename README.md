[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/faaatopoa-byte/makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/faaatopoa-byte/makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Clockmaker's Cat

A point-and-click miniature in a clockmaker's workshop at dusk. The great
clock has stopped at five fifty-seven, the town bells ring at six, and the
winding crank is missing. Mira the apprentice has one sunset to fix it —
but Miso the cat has the crank, and Miso does not surrender. Miso trades.

Talk to Master Bram, learn the terms, and solve the chain the way the story
tells it: a fresh fish from the basket buys the crank back (try grabbing it
first and Miso will slap your hand — she remembers), winding the clock
strikes six and springs the bench drawer, and the tower key inside opens
the tower door for the sunset bells. Pour Bram a tea on the way; he notices.

## How it plays

- **Mouse**: click the floor to walk, click a hotspot to act. The cursor
  always names what a click will do ("Use Fresh Fish with Miso the Cat").
  Right-click looks. Click an object in the inventory strip to carry it
  to a hotspot.
- **Verb bar**: Look / Talk / Take / Use, or keys 1–4.
- **Keyboard**: arrows or WASD walk, E or Enter acts on the nearest
  hotspot, Tab cycles hotspots, number keys pick dialogue choices.
- **Dialogue**: Master Bram remembers what you have done — the slap, the
  trade, the tea — and his conversation changes with it.

Everything is drawn and sounded in code: a layered canvas painting of the
workshop (sunset window, grandfather clock, gear-strewn bench, tower door),
characters who read by silhouette, and WebAudio synthesis for the chime,
the purr, the slap and the tower bells. No images, no audio files, no
libraries, no network.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```
node serve.ts
```

Then visit http://localhost:8080.

## Layout

- `game/index.html` — the page; `game/src/` holds one job per file:
  `main.js` (boot, loop, walking), `scene-workshop.js` (the painted room),
  `characters.js` (Mira, Bram, Miso), `hotspots.js`, `puzzles.js` (the
  story engine), `dialogue.js`, `inventory.js`, `input.js`, `audio.js`,
  `shots.js` (screenshot staging via `?shot=cover|dialogue|chime|ending`).
- `playtest.mjs` — a headless playthrough: `node playtest.mjs` drives the
  puzzle chain end to end, including the wrong paths.
- `main.ts` — the hand-in program; `vendor/makefun-game.ts` is the kit's
  dossier library.

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entered in make.fun's [Best Point-and-Click Game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty.

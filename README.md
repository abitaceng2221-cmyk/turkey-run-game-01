# Turkey Run — Escape the Farm

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/abitaceng2221-cmyk/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/abitaceng2221-cmyk/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Entry for the make.fun bounty [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01).

You are a turkey on Thanksgiving morning, and the farmer is coming for
you with a pitchfork. Run for the forest, 1000 metres away: jump hay
bales, fences and the oven, slide under the hanging carving knives, eat
corn (+10) and golden feathers (+50), and do not stumble three times —
each stumble lets the farmer close in.

## How to play

- **SPACE / ↑ / click** — jump. Press again in the air for a double jump.
- **↓ / S** — slide under hanging knives.
- **R** — restart after you are caught or escape.
- The best score is kept in your browser (localStorage).

## How it is built

Plain static files under `game/` — `index.html` plus ES modules, no
library, no build step, no network request, all art drawn with canvas
shapes. The rules live in `world.js`, the drawing in `render.js`, the
input in `input.js`, the seeded screenshot scenes in `shots.js`.

`?shot=start|play|end&seed=1` stages one fixed frame of the real game,
so screenshots are deterministic renders of the game's own code.

## Play it locally

```sh
node serve.ts
```

then open http://localhost:8080. Or open `game/index.html` from any
static server.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

// Entry for make.fun bounty "Make the best turkey escape game"
// (turkey-run-game-01). Node 22, standard library only.
//
// The game is the static files in game/ beside this file (index.html and
// its ES modules, no library, no network request), and the screenshots in
// screenshots/ are real renders of that game. This program copies both
// folders to /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The scorer's own caps: the dossier text is capped at 160 KiB, at most
// 4 screenshots of 256 KiB each, game/ at most 993 files and 48 MiB.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));

// Confirm the hand-in landed whole: the dossier must exist and the game
// must have its entry page, or the run has failed loudly, not silently.
const dossierBytes = statSync(join(out, 'dossier.json')).size;
const indexBytes = statSync(join(out, 'game', 'index.html')).size;
if (dossierBytes === 0 || indexBytes === 0) {
  throw new Error('main.ts: empty dossier.json or game/index.html in the output');
}
console.log(`main.ts: handed in game/ and screenshots/ to ${out} (dossier ${dossierBytes} bytes)`);

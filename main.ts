// SALTFALL ATLAS — submission entrypoint.
//
// The grader runs this file from the repo root. Its whole job is to
// stage the playable game and its screenshots into the output
// directory, then ask the kit's vendor helper to describe that
// staged tree as dossier.json. No game logic lives here: the
// engine, art and HUD are all under game/src/, and the four
// screenshots are real renders of the game's own canvas scenes.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR can point the staging
// somewhere writable so the same code path can be exercised
// locally without touching /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Anchor every source path to this file's own directory so the
// entry works no matter which cwd the grader launches it from.
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage in dependency order: output root first, then the game
// tree, then screenshots (tolerated missing so a bare checkout
// still produces a dossier instead of crashing).
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });

mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), {
    recursive: true,
  });
}

// Caps mirror the kit starter exactly: the dossier builder
// enforces them while walking the staged tree, so loosening a
// number here would only move the failure downstream.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// A dossier failure is reported, not thrown: the grader reads
// the exit code, and a stack trace would add nothing it can use.
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  console.error(String(err));
  process.exitCode = 1;
}

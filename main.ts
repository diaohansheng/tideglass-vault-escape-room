// The Tideglass Vault — hand-in program (Node 22, standard library only).
//
// The game is the game/ folder beside this file: plain static files that a
// desktop browser plays offline, with no network request and no build step.
// This program copies game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes
// dossier.json with the vendored make.fun library, exactly as the kit asks.
//
// Play it locally:  node serve.ts        then open the printed address.
// Check the hand-in: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Screenshots in screenshots/ are real renders of the game (cover first).

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps: at most 4 screenshots of 256 KiB, a game tree of at
// most 993 entries and 48 MiB, paths of at most 1000 bytes, and a dossier
// text of at most 160 KiB. The Tideglass Vault sits far inside all of them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  const shotsDir = join(repoRoot, "screenshots");
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
  }
}

function writeDossier(): void {
  try {
    writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

copyEntryTree();
writeDossier();

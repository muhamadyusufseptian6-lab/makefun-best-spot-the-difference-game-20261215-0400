// main.ts — hand in Twin Tides of Port Sable: copy game/ and screenshots/ to
// the output directory (MAKEFUN_OUTPUT_DIR outside the grader, /output inside
// it) and write dossier.json with buildDossier from vendor/makefun-game.ts.
// Deterministic: sorted walk, no timestamps, dotfiles skipped, the output
// folder itself is emptied entry by entry and never deleted.
import { buildDossier } from "./vendor/makefun-game.ts";
import {
  copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function emptyDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(from: string, to: string): number {
  let files = 0;
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from).sort()) {
    if (name.startsWith(".")) continue;
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) files += copyTree(src, dst);
    else { copyFileSync(src, dst); files += 1; }
  }
  return files;
}

emptyDir(out);
const gameFiles = copyTree(join(root, "game"), join(out, "game"));
const shotFiles = copyTree(join(root, "screenshots"), join(out, "screenshots"));
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`twin-tides: handed in ${gameFiles} game files, ${shotFiles} screenshots, dossier ${dossier.length} bytes -> ${out}`);
if (!existsSync(join(out, "game", "index.html"))) throw new Error("game/index.html missing from output");

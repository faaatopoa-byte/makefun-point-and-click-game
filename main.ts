// main.ts — hands The Clockmaker's Cat in. Copies game/ and screenshots/
// beside this file into the output directory (/output in the grader,
// MAKEFUN_OUTPUT_DIR locally) and writes dossier.json with the vendored
// make.fun library. Node 22, standard library only; running it twice
// writes the same bytes twice.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log('dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`No dossier written: ${err.message}`);
  for (const line of explainRefusal(outputDir)) console.error(`  ${line}`);
  process.exitCode = 1;
}

// A short, plain-words list of the usual reasons buildDossier refuses, so a
// local run says what to fix without needing the grader's report.
function explainRefusal(dir: string): string[] {
  const notes: string[] = [];
  const gameDir = join(dir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) {
    notes.push('game/index.html is missing — the page a browser opens must sit at the root of game/.');
  }
  let entries = 0;
  let bytes = 0;
  const walk = (path: string): void => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      entries++;
      const full = join(path, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) bytes += statSync(full).size;
      else notes.push(`${full} is a link or special file; game/ holds plain files only.`);
    }
  };
  if (existsSync(gameDir)) walk(gameDir);
  if (entries > 993) notes.push(`game/ holds ${entries} files and folders; the cap is 993.`);
  if (bytes > 50331648) notes.push(`game/ weighs ${bytes} bytes; the cap is 50331648 (48 MiB).`);
  const shotsDir = join(dir, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort()
    : [];
  if (shots.length < 3 || shots.length > 4) {
    notes.push(`screenshots/ holds ${shots.length} image(s); it needs 3 or 4.`);
  }
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > 262144) notes.push(`screenshots/${name} is ${size} bytes; each screenshot caps at 262144 (256 KiB).`);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      notes.push(`screenshots/${name}: names use letters, digits and . _ -, and never start with . or -.`);
    }
  }
  if (notes.length === 0) notes.push('Nothing obvious is over a cap; read the refusal above for the exact rule.');
  return notes;
}

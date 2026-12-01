// Starlight Salvage — the entry program (Node 22, standard library only).
// It hands the game in: copies game/ and screenshots/ from beside this file
// to /output and writes /output/dossier.json with the vendored make.fun
// library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// If buildDossier refuses the entry, this program prints every refusal it
// can find on its own (its own walk of the same caps) and exits 1, so the
// failure is readable in a local run instead of only in the grader.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countTree(root: string): { entries: number; bytes: number; problems: string[] } {
  let entries = 0;
  let bytes = 0;
  const problems: string[] = [];
  const stack: string[] = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    let listing;
    try {
      listing = readdirSync(rel === '' ? root : join(root, rel), { withFileTypes: true });
    } catch {
      problems.push(`cannot read ${rel === '' ? root : join(root, rel)}`);
      continue;
    }
    for (const entry of listing) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      entries += 1;
      if (Buffer.byteLength(path) > caps.game_path_max_bytes) {
        problems.push(`game/${path}: path is ${Buffer.byteLength(path)} bytes (max ${caps.game_path_max_bytes})`);
      }
      const full = join(root, path);
      const stat = lstatSync(full);
      if (stat.isDirectory()) stack.push(path);
      else if (stat.isFile()) bytes += stat.size;
      else problems.push(`game/${path}: not a plain file or directory`);
    }
  }
  return { entries, bytes, problems };
}

function checkScreenshots(dir: string): string[] {
  const problems: string[] = [];
  if (!existsSync(dir)) return ['screenshots/ is missing'];
  const names = readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (names.length < 3 || names.length > 4) {
    problems.push(`screenshots/ holds ${names.length} images (need 3 or 4)`);
  }
  for (const name of names) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`screenshots/${name}: bad file name`);
    }
    const size = lstatSync(join(dir, name)).size;
    if (size > 262144) problems.push(`screenshots/${name}: ${size} bytes (max 262144)`);
  }
  return problems;
}

function refusalReport(): string {
  const lines: string[] = [];
  const gameRoot = join(outDir, 'game');
  if (!existsSync(gameRoot)) {
    lines.push('game/ is missing from the output');
  } else {
    const tree = countTree(gameRoot);
    lines.push(...tree.problems);
    if (tree.entries > caps.game_max_files) {
      lines.push(`game/ has ${tree.entries} entries (max ${caps.game_max_files})`);
    }
    if (tree.bytes > caps.game_max_bytes) {
      lines.push(`game/ totals ${tree.bytes} bytes (max ${caps.game_max_bytes})`);
    }
    if (!existsSync(join(gameRoot, 'index.html'))) {
      lines.push('game/index.html is missing');
    }
  }
  lines.push(...checkScreenshots(join(outDir, 'screenshots')));
  return lines.length === 0
    ? 'no dossier.json written: buildDossier refused, and no local check found why'
    : `no dossier.json written: buildDossier refused (${lines.length} reason${lines.length === 1 ? '' : 's'}):\n${lines.map((l) => `  ${l}`).join('\n')}`;
}

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: ${refusalReport()}\n(buildDossier stopped at: ${err.message})`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

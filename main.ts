// PEMBURU SINYAL v3 — main.ts (Node 22, stdlib saja)
// Menyalin game/ + screenshots/ dari samping file ini ke MAKEFUN_OUTPUT_DIR
// (env, default /output) lalu menulis dossier.json via vendor make.fun.
// TIDAK pernah menghapus outDir itu sendiri — hanya children-nya —
// supaya dir output yang sudah disiapkan grader tetap hidup.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Bersihkan children outDir (bukan outDir-nya): run deterministik,
// sisa run lama tak boleh bercampur dengan hasil baru.
mkdirSync(out, { recursive: true });
for (const child of readdirSync(out)) {
  rmSync(join(out, child), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Caps scorer (gate.json): hanya text_max_bytes membentuk bytes;
// sisanya menolak entry yang scorer akan tolak.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}

// Catatan: buildDossier deterministik — 2 run ke dir berbeda menulis
// dossier.json yang byte-identik bila game/ + screenshots/ sama.

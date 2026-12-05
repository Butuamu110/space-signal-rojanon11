// PEMBURU SINYAL v2 — entrypoint (Node 22, stdlib saja).
// Tugas file ini: salin game/ + screenshots/ dari repo ke direktori output,
// lalu tulis dossier.json lewat pustaka vendor make.fun.
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// Direktori repo ini (tempat main.ts berada) dan direktori output.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps penilai (reference/gate.json): teks dossier dibatasi 160 KiB,
// maksimal 4 screenshot @ 256 KiB, game maksimal 993 file / 48 MiB,
// tiap path di bawah game/ maksimal 1000 byte.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier menolak entri yang melanggar cap: laporkan alasannya dan gagal.
    // Batas-batas di atas (dan konstanta vendor) yang memutuskan penolakan itu.
    console.error(
      'main.ts: dossier.json tidak ditulis — buildDossier menolak: ' + err.message +
      ' (caps: teks ' + caps.text_max_bytes + ' B, screenshot ' + DOSSIER_MAX_IMAGES +
      ' x ' + DOSSIER_MAX_BYTES + ' B, path game ' + GAME_PATH_MAX_BYTES +
      ' B, index.html ' + INDEX_HTML_MAX_BYTES + ' B)',
    );
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// Catatan determinisme: file ini hanya menyalin berkas dan memanggil buildDossier —
// tidak ada jam, tidak ada acak, tidak ada network. Dua run menulis byte yang sama.

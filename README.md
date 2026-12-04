# PEMBURU SINYAL — Kapal TELINGA

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Butuamu110/space-signal-rojanon11/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Butuamu110/space-signal-rojanon11/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Pemburu sinyal deep-space untuk kompetisi **Make the best space exploration game**
(`best-space-exploration-game-20261204-1200`). Dibangun oleh @rojanon11.

## Cara main

Kamu kapten kapal pendengar **TELINGA**. Tiga anomali — **SUARA 7**, **BISIKAN KACA**,
**GEMA TUA** — menyembunyikan transmisi. Terbang ke tiga **Titik Dengar**, tekan **E**
untuk merekam arah sinyal, lalu ikuti tiga garis triangulasi ke **Zona Sumber**.
Di sana sinyal jernih (>82%) — tekan **E** dan cocokkan pola gelombang untuk
mendekode fragmen transmisi. Tiap fragmen membuka petunjuk lokasi berikutnya.

- **WASD / panah** — thrust & belok (drift Newton, tanpa gesekan)
- **SPASI / klik** — scan ping (sinyal menjawab makin kuat saat mendekat)
- **E** — dengar di Titik Dengar / dekode di Zona Sumber
- **1–4 / klik** — cocokkan pola gelombang di panel dekode
- **M** — peta deep space penuh · **L** — log transmisi penuh · **R** — main lagi

Sumber daya: **WAKTU** (jendela sinyal 8 menit) dan **FUEL** (thrust membakarnya).
Dekode 3 fragmen sebelum jendela tertutup untuk menyelesaikan misi.

## Jalankan lokal

```sh
node serve.ts --port 8134
# buka http://127.0.0.1:8134
```

Game murni HTML5 + canvas 2D vanilla (ES modules, tanpa library, tanpa network,
tanpa build step). Suara disintesis WebAudio di dalam kode. RNG ber-seed tetap
(mulberry32, seed 4404) — peta dan sinyal identik di setiap load.

## Struktur source

| File | Tugas |
|---|---|
| `game/main.js` | Boot, loop, input, status screenshot |
| `game/hunter.js` | Gerak kapal TELINGA (thrust + drift) |
| `game/signals.js` | Anomali, sumber tersembunyi, kekuatan sinyal |
| `game/triangulate.js` | Titik dengar, bearing, perpotongan zona |
| `game/decoder.js` | Mini-puzzle cocokkan pola gelombang |
| `game/fuel.js` | Fuel + hitungan mundur jendela sinyal |
| `game/transmissionLog.js` | Log transmisi terdekode |
| `game/deepMap.js` | Peta deep space, bintang, minimap |
| `game/render.js` | Semua gambar canvas + HUD |
| `game/audio.js` | Suara WebAudio (ping, dekode, statik) |
| `game/rng.js` | RNG ber-seed deterministik |

## Lisensi

MIT — lihat [LICENSE](LICENSE).

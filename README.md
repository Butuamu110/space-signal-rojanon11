# PEMBURU SINYAL v3 — Planet SUARA 7

[![MakeFun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Butuamu110/space-signal-rojanon11/rank.svg)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Butuamu110/space-signal-rojanon11/reward.svg)](https://make.fun/competitions/best-space-exploration-game-20261204-1200)

Kapal **TELINGA** mendengar planet **SUARA 7** yang memanggil. Terbang, scan, dan kumpulkan **5 fragmen sinyal** sebelum fuel atau waktu habis — lalu dengarkan koor planet itu menjawab.

## Cara main

- **WASD / panah** — dorong kapal (thrust menguras fuel)
- **E / Spasi** — scan: gelombang melingkar menemukan fragmen dalam radius 190 km
- **Enter** — mulai / main lagi · **R** — ulang misi

Fuel dan waktu membuat setiap rute jadi keputusan: fragmen yang jauh bernilai lebih, tapi pulang-pergi menghabiskan fuel. Setiap discovery mengubah langkah berikut — kartu pesan fragmen memberi petunjuk lokasi berikutnya, dan log transmisi mencatat semua yang ditemukan.

## Yang baru di v3

- Planet SUARA 7 **lebih besar**: mengisi separuh kanan frame, bercincin, gradien atmosfer, pita awan, badai, dan kawah.
- Kapal TELINGA **2× lebih besar**, dengan parabola penangkap sinyal dan cincin sinyal konsentris.
- Tengah-kiri frame yang dulu kosong kini terisi **relay derelict KV-9** + **busur sinyal melengkung** berdenyut ke planet.
- Kartu pesan **FRAGMEN 1** terbaca penuh, banner discovery, dan log transmisi lengkap — nol teks tumpang/terpotong.
- Dua varian adegan: **A** planet close-up, **B** deep-space listening.

## Struktur source

- `game/src/config.js` — angka, warna, data fragmen
- `game/src/random.js` — RNG deterministik + langit tetap
- `game/src/world.js` — state misi, fisika, scan, discovery
- `game/src/render.js` — semua gambar canvas (planet, kapal, relay, HUD)
- `game/src/input.js` — keyboard
- `game/src/shots.js` — preset adegan deterministik untuk screenshot
- `game/src/main.js` — boot + loop
- `main.ts` — entrypoint: salin `game/` + `screenshots/`, tulis `dossier.json`

Game 100% offline (vanilla JS canvas, tanpa network). Jalankan: `MAKEFUN_OUTPUT_DIR=out node main.ts`, lalu buka `game/index.html` di desktop Chrome.

<!-- v3 — PEMBURU SINYAL: triangulasi + dekode pola gelombang, HUD zona ketat. -->

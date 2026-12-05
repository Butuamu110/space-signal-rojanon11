[![PEMBURU SINYAL](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Butuamu110/space-signal-rojanon11/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Butuamu110/space-signal-rojanon11/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

# PEMBURU SINYAL — Kapal TELINGA

Pemburu sinyal deep-space. Terbang ke 3 titik dengar untuk mempersempit sumber
anomali, lalu dekode transmisi dengan mencocokkan pola gelombang.

## Cara main

- **WASD** — thrust kapal (drift Newton, fuel terbakar 1,0/dtk saat thrust).
- **SPASI** — scan: ping meluas, sinyal menjawab.
- **E** — dengar / dekode, bila sudah <100 px dari sumber yang terungkap.
- **1–4** — pilih pola gelombang saat puzzle dekode (3 ronde, 3 detik per ronde).
- **M** — buka/tutup peta deep space penuh.

## Misi

Tiga anomali menunggu: **SUARA 7**, **GEMA 3**, **BISIK 9**. Kunjungi ketiga titik
dengar di sekitar tiap anomali — lingkaran sumber menyempit 400 → 200 → 80 px —
sampai sumber terungkap. Dekode fragmennya, baca pesannya, ikuti petunjuk ke
anomali berikut. Jendela sinyal 6:28 — habis, anomali pindah.

## Resource

- **WAKTU** — hitung mundur jendela sinyal (06:28).
- **FUEL** — 100 unit, terbakar saat thrust.

## Struktur source

- `game/main.js` — bootstrap, state, input, loop, staging screenshot.
- `game/hunter.js` — gerak kapal TELINGA (thrust + drift + jejak).
- `game/signals.js` — tiga anomali + rumus kekuatan sinyal.
- `game/triangulate.js` — titik dengar + lingkaran sumber.
- `game/decoder.js` — puzzle cocokkan pola gelombang.
- `game/fuel.js` — fuel + waktu jendela sinyal.
- `game/transmissionLog.js` — log transmisi + kartu pesan fragmen.
- `game/deepMap.js` — mini-map + peta deep space penuh.
- `game/render.js` — semua gambar (latar, planet, kapal, HUD).
- `game/audio.js` — suara sintetis WebAudio (statik + nada dekode).

Dibangun untuk [make.fun](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
— kompetisi *best-space-exploration-game-20261204-1200*.

## Deterministik

Semua acak memakai seed tetap (mulberry32 1107) dan posisi anomali/titik dengar
ditulis tetap di source. Dua run `main.ts` menghasilkan byte yang identik.

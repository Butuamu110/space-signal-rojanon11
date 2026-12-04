// signals.js — the three anomalies and the hidden sources behind them.
// Each decoded fragment opens the next link of the story chain, so the
// discovery changes where the hunter flies next. Sources sit far apart:
// the map rewards whoever flies further into the dark.

import { gameRandom, signalNoise } from './rng.js';

// The story chain: one fragment per anomaly. The log text of each fragment
// is the clue that points at the next anomaly.
export const FRAGMENTS = [
  {
    id: 1,
    anomaly: 'SUARA 7',
    title: 'Pesan #01 — Kapten',
    text: '“Kami mendengar denting dari balik SUARA 7. Ikuti bisikan kaca.”',
    clue: 'Bisikan datang dari timur jauh — cari BISIKAN KACA.',
  },
  {
    id: 2,
    anomaly: 'BISIKAN KACA',
    title: 'Pesan #02 — Navigator',
    text: '“Kaca bergetar menyebut nama GEMA TUA. Ia menunggu di utara gelap.”',
    clue: 'Gema tertua bersembunyi di utara — cari GEMA TUA.',
  },
  {
    id: 3,
    anomaly: 'GEMA TUA',
    title: 'Pesan #03 — Suara Asing',
    text: '“Terima kasih sudah mendengar. Kami pulang. Sinyal ini milikmu.”',
    clue: 'Semua fragmen terdekode — misi selesai.',
  },
];

// Anomaly bodies on the deep map: fixed seeded positions, far from the start
// so each leg of the hunt is longer than the last.
export function buildAnomalies() {
  return [
    { name: 'SUARA 7', x: 1500, y: 900, r: 150, hue: 190, seed: 11 },
    { name: 'BISIKAN KACA', x: 2750, y: 1750, r: 170, hue: 280, seed: 23 },
    { name: 'GEMA TUA', x: 900, y: 2200, r: 190, hue: 45, seed: 37 },
  ];
}

// Hidden source of the current fragment: near its anomaly, offset by the
// seeded stream so the exact point is found by listening, not by looking.
export function sourceForFragment(index) {
  const a = buildAnomalies()[index];
  const dx = (gameRandom() - 0.5) * 260;
  const dy = (gameRandom() - 0.5) * 260;
  return { x: a.x + dx, y: a.y + dy, anomaly: a };
}

// Signal strength at a point: 0..100, rising steeply as the ship closes in,
// with a deterministic static wobble so the meter feels alive.
export function signalAt(state, x, y) {
  const s = state.source;
  const d = Math.hypot(x - s.x, y - s.y);
  const base = 100 * Math.exp(-d / 620);
  const wobble = signalNoise(state.tick, x, y);
  return Math.max(0, Math.min(100, base + wobble));
}

// The ship is close enough to decode when the signal is strong and clear.
export function canDecode(state) {
  return state.signal >= 82 && state.zone !== null;
}

// Short label for the HUD: which anomaly the current fragment belongs to.
export function currentAnomalyName(index) {
  return FRAGMENTS[index].anomaly;
}

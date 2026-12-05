// signals.js — tiga anomali deep space + kekuatan sinyal (gradien panas-dingin).
// Satu tugas: data anomali dan rumus kekuatan sinyal dari jarak kapal ke sumber.
// Seed tetap: mulberry32(1107) — tidak ada Math.random() tak ber-seed di file ini.

// Tiga anomali yang diburu, berurutan sesuai cerita berantai fragmen.
export const ANOMALIES = [
  { name: 'SUARA 7', x: 860, y: 430, color: '#57e6ff', pulse: 1.0 },
  { name: 'GEMA 3', x: 300, y: 210, color: '#b78cff', pulse: 0.8 },
  { name: 'BISIK 9', x: 1010, y: 330, color: '#ffb35e', pulse: 1.2 },
];

// Kekuatan sinyal 0-100%: 100% di <80 px, 0% di >900 px, lurus di antaranya.
export function signalStrength(shipX, shipY, target) {
  const d = Math.hypot(target.x - shipX, target.y - shipY);
  if (d <= 80) return 100;
  if (d >= 900) return 0;
  return Math.round(100 * (1 - (d - 80) / 820));
}

// Kata sifat kekuatan sinyal — tampil di bawah bar HUD tengah.
export function signalWord(pct) {
  if (pct >= 80) return 'JERNIH';
  if (pct >= 50) return 'CUKUP JERNIH';
  if (pct >= 25) return 'LEMAH';
  return 'HAMPIR HILANG';
}

// Panah panas-dingin: +1 bila jarak mengecil (mendekat), -1 bila menjauh, 0 bila diam.
export function heatArrow(prevDist, dist) {
  if (prevDist === null) return 0;
  if (dist < prevDist - 2) return 1;
  if (dist > prevDist + 2) return -1;
  return 0;
}

// Intensitas statik tepi layar: makin kuat sinyal, makin ramai garis bergelombang.
export function staticLevel(pct) {
  return pct / 100;
}

// Jarak kapal ke anomali target — dipakai panah panas-dingin dan logika dekode.
export function distanceTo(shipX, shipY, target) {
  return Math.hypot(target.x - shipX, target.y - shipY);
}

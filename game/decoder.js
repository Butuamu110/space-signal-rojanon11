// decoder.js — mini-puzzle dekode: cocokkan pola gelombang yang tampil.
// Satu tugas: mesin puzzle 3 ronde (3 detik per ronde, tombol 1-4).
// Pola yang tampil dipilih deterministik dari nomor fragmen + ronde (tanpa acak bebas).

// Empat pola gelombang yang bisa dipilih pemain (tombol 1-4).
export const PATTERNS = [
  { name: 'GELOMBANG 1', kind: 'sine1' },
  { name: 'GELOMBANG 2', kind: 'sine2' },
  { name: 'GELOMBANG 3', kind: 'kotak' },
  { name: 'GELOMBANG 4', kind: 'ganda' },
];

// Nilai gelombang pada posisi x (0..1) untuk satu jenis pola.
export function waveValue(kind, x) {
  if (kind === 'sine1') return Math.sin(x * Math.PI * 2);
  if (kind === 'sine2') return Math.sin(x * Math.PI * 4);
  if (kind === 'kotak') return Math.sin(x * Math.PI * 2) > 0 ? 0.85 : -0.85;
  return Math.sin(x * Math.PI * 2) * 0.7 + Math.sin(x * Math.PI * 4) * 0.3;
}

// Pola yang ditampilkan di ronde ini — deterministik dari fragmen + ronde.
export function shownPattern(fragmentIdx, round) {
  return (fragmentIdx * 2 + round) % 4;
}

export function createDecoder() {
  return { active: false, round: 0, shown: 0, timer: 0, solved: 0 };
}

export function startDecode(dec, fragmentIdx) {
  dec.active = true;
  dec.round = 1;
  dec.solved = 0;
  dec.shown = shownPattern(fragmentIdx, 1);
  dec.timer = 3; // 3 detik per ronde
}

// Pilihan pemain (0-3). Kembalikan 'benar' | 'salah' | 'selesai' | 'tutup'.
export function choosePattern(dec, n, fragmentIdx) {
  if (!dec.active) return 'tutup';
  if (n === dec.shown) {
    dec.solved++;
    if (dec.solved >= 3) {
      dec.active = false;
      return 'selesai';
    }
    dec.round++;
    dec.shown = shownPattern(fragmentIdx, dec.round);
    dec.timer = 3;
    return 'benar';
  }
  return 'salah';
}

// Waktu ronde habis (3 detik lewat): ronde diacak ulang dengan pola baru yang sama
// deterministiknya — pemain mengulang ronde itu, bukan mengulang dari ronde 1.
export function decoderTimeout(dec, fragmentIdx) {
  dec.shown = shownPattern(fragmentIdx, dec.round);
  dec.timer = 3;
}

// Batalkan dekode (pemain terbang menjauh dari sumber).
export function cancelDecode(dec) {
  dec.active = false;
  dec.round = 0;
  dec.timer = 0;
}

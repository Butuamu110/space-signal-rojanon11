// fuel.js — dua resource: FUEL kapal dan WAKTU jendela sinyal.
// Satu tugas: angka resource + format tampilan + aturan bakar/habis.
// Jendela sinyal: 6:28 (388 detik) — habis = anomali pindah ke target berikut.

export const WINDOW_SECONDS = 388; // 6:28
export const FUEL_MAX = 100;
export const FUEL_BURN_PER_SEC = 1.0; // bakar 1,0/dtk saat thrust

export function createResources() {
  return { fuel: FUEL_MAX, timeLeft: WINDOW_SECONDS };
}

// Bakar fuel selama thrust menyala; kembalikan fuel sesudah dibakar.
export function burnFuel(res, dt, thrusting) {
  if (thrusting && res.fuel > 0) {
    res.fuel = Math.max(0, res.fuel - FUEL_BURN_PER_SEC * dt);
  }
  return res.fuel;
}

// Hitung mundur jendela; kembalikan true tepat saat waktu habis.
export function tickTime(res, dt) {
  res.timeLeft -= dt;
  if (res.timeLeft <= 0) {
    res.timeLeft = WINDOW_SECONDS;
    return true;
  }
  return false;
}

// Format "06:28" dari detik tersisa.
export function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

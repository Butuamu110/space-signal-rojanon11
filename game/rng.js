// rng.js — deterministic random stream for PEMBURU SINYAL (seed 4404).
// Every random choice in the game comes from here; the game never calls
// Math.random() or Date.now() for logic, so two runs render identically.

// mulberry32: small fast seeded PRNG with a clean 32-bit period.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Game-wide stream: one instance, created once at boot from the fixed seed.
export const gameRandom = mulberry32(4404);

// Integer in [min, max) from the game stream — used for star fields and
// anomaly placement so the deep map is identical on every load.
export function rangeInt(min, max) {
  return min + Math.floor(gameRandom() * (max - min));
}

// Pick one item from an array using the game stream.
export function pickFrom(list) {
  return list[Math.floor(gameRandom() * list.length)];
}

// Deterministic wobble for the signal meter: a pure function of tick and
// position, so the same frame always shows the same static.
export function signalNoise(tick, x, y) {
  return Math.sin(tick * 0.11 + x * 0.013 + y * 0.007) * 3.5
    + Math.sin(tick * 0.031 + x * 0.004) * 2.5;
}

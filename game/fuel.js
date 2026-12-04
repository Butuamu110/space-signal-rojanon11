// fuel.js — the two resources that make every route a decision:
// FUEL (burned by thrust) and WAKTU (the signal window counting down).
// Both are plain numbers on the shared state; this file only owns their rules.

export const FUEL_MAX = 100;
export const WINDOW_SECONDS = 480;

// Thrust burns fuel fast; coasting burns a trickle for life support.
export function burnFuel(state, thrusting, dt) {
  if (state.phase !== 'play') return;
  const rate = thrusting ? 1.15 : 0.12;
  state.fuel = Math.max(0, state.fuel - rate * dt);
}

// The signal window ticks down in real seconds while playing.
export function tickWindow(state, dt) {
  if (state.phase !== 'play') return;
  state.time = Math.max(0, state.time - dt);
  if (state.time <= 0) {
    state.phase = 'lost';
    state.lostReason = 'JENDELA SINYAL TERTUTUP — transmisi hilang di gelap.';
  }
}

// Fuel left as a 0..1 fraction, for the HUD bar width.
export function fuelFraction(state) {
  return state.fuel / FUEL_MAX;
}

// Whole seconds left, for the big HUD readout.
export function secondsLeft(state) {
  return Math.ceil(state.time);
}

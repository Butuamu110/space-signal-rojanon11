// decoder.js — the decode mini-puzzle: match the wave pattern.
// The fragment shows a target row of four wave glyphs; the hunter taps the
// matching glyphs in order (click or keys 1–4). A wrong tap bursts static
// and clears the row; a full match decodes the fragment.

import { gameRandom } from './rng.js';

export const GLYPHS = ['▲', '●', '◆', '▼'];

// Fresh target pattern for a fragment, drawn from the seeded stream.
export function newTarget() {
  const out = [];
  for (let i = 0; i < 4; i++) out.push(GLYPHS[Math.floor(gameRandom() * 4)]);
  return out;
}

// Open the decoder on the current fragment.
export function openDecoder(state) {
  state.decoder.open = true;
  state.decoder.target = newTarget();
  state.decoder.picked = [];
  state.decoder.wrong = 0;
}

// Tap one glyph: returns 'match' | 'wrong' | 'done'.
export function tapGlyph(state, glyph) {
  const d = state.decoder;
  if (!d.open) return 'match';
  const want = d.target[d.picked.length];
  if (glyph !== want) {
    d.picked = [];
    d.wrong += 1;
    state.time = Math.max(0, state.time - 5);
    return 'wrong';
  }
  d.picked.push(glyph);
  if (d.picked.length >= d.target.length) {
    d.open = false;
    return 'done';
  }
  return 'match';
}

// How many glyphs of the pattern are already matched — HUD progress dots.
export function matchedCount(state) {
  return state.decoder.picked.length;
}

// Close the decoder without decoding (the fragment stays waiting).
export function closeDecoder(state) {
  state.decoder.open = false;
  state.decoder.picked = [];
}

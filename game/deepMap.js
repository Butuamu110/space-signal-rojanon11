// deepMap.js — the deep-space map itself: seeded stars, nebula veils and
// the three anomaly bodies, plus the minimap. The map is the same on every
// load because every placement comes from the seeded stream.

import { gameRandom, rangeInt } from './rng.js';

export const WORLD_W = 3600;
export const WORLD_H = 2600;

// Build the static scenery once at boot: 420 stars and 9 nebula veils.
export function buildScenery() {
  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({
      x: rangeInt(0, WORLD_W),
      y: rangeInt(0, WORLD_H),
      r: 0.6 + gameRandom() * 1.7,
      tw: gameRandom() * 6.28,
      warm: gameRandom() < 0.22,
    });
  }
  const veils = [];
  for (let i = 0; i < 9; i++) {
    veils.push({
      x: rangeInt(200, WORLD_W - 200),
      y: rangeInt(200, WORLD_H - 200),
      r: 320 + gameRandom() * 420,
      hue: [210, 265, 320, 190][i % 4],
    });
  }
  return { stars, veils };
}

// Convert a world point to minimap pixels (minimap rect given by caller).
export function toMinimap(wx, wy, rect) {
  return {
    x: rect.x + (wx / WORLD_W) * rect.w,
    y: rect.y + (wy / WORLD_H) * rect.h,
  };
}

// Camera that follows the ship, clamped to the world edges.
export function followCamera(ship, vw, vh) {
  return {
    x: Math.max(0, Math.min(WORLD_W - vw, ship.x - vw / 2)),
    y: Math.max(0, Math.min(WORLD_H - vh, ship.y - vh / 2)),
  };
}

// Distance from the ship to the nearest anomaly edge — the "how far have
// you gone" figure the map rewards with stronger, richer signals.
export function depthFlown(state) {
  let best = Infinity;
  for (const a of state.anomalies) {
    best = Math.min(best, Math.hypot(state.ship.x - a.x, state.ship.y - a.y));
  }
  return best;
}

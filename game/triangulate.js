// triangulate.js — triangulation: fly to three listen points, record a
// bearing at each, and the three lines narrow the source to one zone.
// A bearing is only as good as the ear that took it, so each line carries
// a small fixed error and the zone is the honest overlap of all three.

import { gameRandom } from './rng.js';

// The three listen points, spread across the map so the hunter must travel.
export function buildListenPoints() {
  return [
    { id: 'A', x: 420, y: 500, done: false, bearing: null },
    { id: 'B', x: 3100, y: 620, done: false, bearing: null },
    { id: 'C', x: 1750, y: 2350, done: false, bearing: null },
  ];
}

// How many bearings are recorded so far — drives the HUD progress "1/3".
export function bearingsTaken(state) {
  return state.bearings.length;
}

// Near enough to a listen point to take a bearing (generous radius so the
// mechanic is reachable, tight enough that the player must actually fly).
export function nearListenPoint(state) {
  for (const p of state.listen) {
    if (!p.done && Math.hypot(state.ship.x - p.x, state.ship.y - p.y) < 190) return p;
  }
  return null;
}

// Record a bearing from a listen point toward the hidden source. The error
// is drawn once from the seeded stream, so the same play always triangulates
// to the same zone.
export function recordBearing(state, point) {
  const trueAngle = Math.atan2(state.source.y - point.y, state.source.x - point.x);
  const error = (gameRandom() - 0.5) * 0.21;
  point.done = true;
  point.bearing = trueAngle + error;
  state.bearings.push({ x: point.x, y: point.y, angle: point.bearing });
  if (state.bearings.length >= 3) state.zone = intersectBearings(state.bearings);
  return point.bearing;
}

// Intersection of the first two bearing lines, pulled toward the third line's
// closest point: the honest centre of three imperfect ears.
export function intersectBearings(lines) {
  const [a, b, c] = lines;
  const p = lineIntersection(a, b) || { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const q = closestOnLine(c, p);
  return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, r: 240 };
}

function lineIntersection(a, b) {
  const dx1 = Math.cos(a.angle), dy1 = Math.sin(a.angle);
  const dx2 = Math.cos(b.angle), dy2 = Math.sin(b.angle);
  const det = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(det) < 0.0001) return null;
  const t = ((b.x - a.x) * dy2 - (b.y - a.y) * dx2) / det;
  return { x: a.x + dx1 * t, y: a.y + dy1 * t };
}

function closestOnLine(line, p) {
  const dx = Math.cos(line.angle), dy = Math.sin(line.angle);
  const t = (p.x - line.x) * dx + (p.y - line.y) * dy;
  return { x: line.x + dx * t, y: line.y + dy * t };
}

// hunter.js — the ship TELINGA: Newtonian thrust and drift.
// No friction in the dark: thrust adds velocity, the ship keeps gliding,
// and the trail shows the drift so thrust is visible on screen.

export const SHIP_RADIUS = 16;

export function newShip(x, y) {
  return { x, y, vx: 0, vy: 0, angle: -Math.PI / 2, trail: [] };
}

// One physics step: accelerate along the facing angle, cap speed, drift.
export function stepShip(ship, thrusting, dt) {
  if (thrusting) {
    const accel = 260;
    ship.vx += Math.cos(ship.angle) * accel * dt;
    ship.vy += Math.sin(ship.angle) * accel * dt;
  }
  const speed = Math.hypot(ship.vx, ship.vy);
  const max = 320;
  if (speed > max) {
    ship.vx = (ship.vx / speed) * max;
    ship.vy = (ship.vy / speed) * max;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // Soft world edge: the deep map pushes the ship back instead of a wall.
  ship.x = Math.max(60, Math.min(3540, ship.x));
  ship.y = Math.max(60, Math.min(2540, ship.y));
  // Trail: keep the last 26 positions for the drift ribbon.
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 26) ship.trail.shift();
}

// Steer with A/D or arrow keys: rotate the facing angle.
export function steerShip(ship, dir, dt) {
  ship.angle += dir * 2.9 * dt;
}

// Current speed in world units per second — shown on the HUD as velocity.
export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

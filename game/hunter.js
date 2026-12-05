// hunter.js — gerak kapal TELINGA: thrust WASD + drift, parabola menghadap sinyal.
// Satu tugas: fisika kapal dan jejak thrust. Gambar kapal ada di render.js.
export const THRUST_ACCEL = 130; // px/s^2 — sesuai spek v2
export const MAX_SPEED = 260; // px/s
export const DRIFT_DAMP = 0.22; // redaman ringan: kapal meluncur (drift), tidak berhenti mendadak

export function createShip(x, y) {
  return {
    x: x, y: y, vx: 0, vy: 0,
    angle: -Math.PI / 2, // hadap awal: ke atas
    thrusting: false,
    trail: [], // jejak thrust: {x, y, life}
    ringPhase: 0, // fase gelombang sinyal yang memancar dari kapal
  };
}

// keys: {up, down, left, right} boolean. Kembalikan true bila thrust menyala.
export function updateShip(ship, keys, dt) {
  let ax = 0, ay = 0;
  if (keys.left) ax -= 1;
  if (keys.right) ax += 1;
  if (keys.up) ay -= 1;
  if (keys.down) ay += 1;
  const mag = Math.hypot(ax, ay);
  ship.thrusting = mag > 0;
  if (mag > 0) {
    ship.vx += (ax / mag) * THRUST_ACCEL * dt;
    ship.vy += (ay / mag) * THRUST_ACCEL * dt;
  }
  // Drift: kecepatan bertahan, hanya melambat pelan.
  const damp = Math.exp(-DRIFT_DAMP * dt);
  ship.vx *= damp;
  ship.vy *= damp;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    ship.vx = (ship.vx / speed) * MAX_SPEED;
    ship.vy = (ship.vy / speed) * MAX_SPEED;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // Pantul lembut di tepi dunia (1280x720): kapal tidak keluar frame.
  if (ship.x < 30) { ship.x = 30; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > 1250) { ship.x = 1250; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 140) { ship.y = 140; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > 690) { ship.y = 690; ship.vy = -Math.abs(ship.vy) * 0.5; }
  // Hadap kapal mengikuti arah gerak bila sedang melaju.
  if (speed > 24) ship.angle = Math.atan2(ship.vy, ship.vx);
  // Jejak thrust: titik api di belakang kapal, memudar.
  if (ship.thrusting) {
    const bx = ship.x - Math.cos(ship.angle) * 26;
    const by = ship.y - Math.sin(ship.angle) * 26;
    ship.trail.push({ x: bx, y: by, life: 1 });
  }
  for (const p of ship.trail) p.life -= dt * 2.2;
  ship.trail = ship.trail.filter((p) => p.life > 0);
  if (ship.trail.length > 26) ship.trail.splice(0, ship.trail.length - 26);
  // Gelombang sinyal memancar tiap 1,2 detik.
  ship.ringPhase = (ship.ringPhase + dt / 1.2) % 1;
  return ship.thrusting;
}

// Sudut parabola: selalu menghadap sumber sinyal yang sedang diburu.
export function dishAngleTo(ship, tx, ty) {
  return Math.atan2(ty - ship.y, tx - ship.x);
}

// Kecepatan kapal saat ini (px/s) — dipakai HUD kecil dan uji tabrakan lunak.
export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

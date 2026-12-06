// PEMBURU SINYAL v3 — world.js
// Satu tugas: state misi + fisika kapal + scan + discovery.
// Tidak menggambar apa pun; render.js yang menggambar state ini.

import { FRAGMENTS, PLANET_A, RELAY, SHIP_START_A, SHIP_START_B, TUNING } from './config.js';

export function createState(scene) {
  const start = scene === 'B' ? SHIP_START_B : SHIP_START_A;
  return {
    scene, // 'A' planet close-up | 'B' deep-space listening
    mode: 'title', // title | play | won | lost
    ship: { x: start.x, y: start.y, vx: 0, vy: 0, angle: start.angle, thrusting: false },
    trail: [],
    fuel: TUNING.startFuel,
    timeLeft: TUNING.timeLimit,
    sinyal: 0,
    found: [], // id fragmen yang sudah ditemukan
    log: ['Misi dimulai: cari 5 fragmen sinyal di SUARA 7'],
    banner: null, // { title, sub, t }
    scan: null, // { x, y, r, maxR, alpha }
    scanCooldown: 0,
    card: null, // fragmen terakhir yang kartunya tampil
    elapsed: 0,
    frozen: false, // mode screenshot: waktu beku, frame deterministik
    hint: '',
  };
}

// Jarak kapal ke titik.
function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Fragmen terdekat yang belum ditemukan, untuk petunjuk arah.
export function nextFragment(state) {
  let best = null;
  let bestD = Infinity;
  for (const f of FRAGMENTS) {
    if (state.found.includes(f.id)) continue;
    const d = dist(state.ship, f);
    if (d < bestD) { bestD = d; best = f; }
  }
  return best;
}

export function addLog(state, text) {
  state.log.push(text);
  if (state.log.length > TUNING.logMax) state.log.shift();
}

export function showBanner(state, title, sub) {
  state.banner = { title, sub, t: TUNING.bannerSecs };
}

// Menemukan fragmen: sinyal naik, kartu tampil, banner, log.
export function collectFragment(state, frag) {
  if (state.found.includes(frag.id)) return;
  state.found.push(frag.id);
  state.sinyal += frag.value;
  state.card = frag;
  showBanner(state, `FRAGMEN ${frag.id} DITEMUKAN`, frag.name.split('—')[1].trim());
  addLog(state, frag.log);
  if (state.found.length === FRAGMENTS.length) {
    state.mode = 'won';
    addLog(state, 'KOOR SUARA 7 LENGKAP — misi selesai!');
  }
}

// Scan: gelombang melingkar dari kapal; fragmen dalam radius ketemu.
export function doScan(state) {
  if (state.scanCooldown > 0 || state.fuel < TUNING.scanCost) return;
  state.fuel -= TUNING.scanCost;
  state.scanCooldown = TUNING.scanCooldown;
  state.scan = { x: state.ship.x, y: state.ship.y, r: 12, maxR: TUNING.scanRadius, alpha: 0.9 };
  let hit = 0;
  for (const f of FRAGMENTS) {
    if (state.found.includes(f.id)) continue;
    if (dist(state.ship, f) <= TUNING.scanRadius) { collectFragment(state, f); hit++; }
  }
  if (hit === 0) addLog(state, 'Scan: hanya dengung bintang, tak ada fragmen');
}

// Satu langkah simulasi. input: { up, down, left, right, scan }.
export function update(state, input, dt) {
  if (state.frozen || state.mode !== 'play') return;
  state.elapsed += dt;
  const s = state.ship;

  // Thrust: WASD/panah. Kapal menghadap arah gerak terakhir.
  let ax = 0;
  let ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  const len = Math.hypot(ax, ay);
  s.thrusting = len > 0;
  if (len > 0) {
    ax /= len; ay /= len;
    s.vx += ax * TUNING.thrust * dt;
    s.vy += ay * TUNING.thrust * dt;
    s.angle = Math.atan2(ay, ax);
    state.fuel -= TUNING.fuelDrainThrust * dt;
  } else {
    state.fuel -= TUNING.fuelDrainIdle * dt;
  }
  // Drag + batas kecepatan.
  s.vx *= Math.max(0, 1 - TUNING.drag * dt);
  s.vy *= Math.max(0, 1 - TUNING.drag * dt);
  const sp = Math.hypot(s.vx, s.vy);
  if (sp > TUNING.maxSpeed) { s.vx = (s.vx / sp) * TUNING.maxSpeed; s.vy = (s.vy / sp) * TUNING.maxSpeed; }
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  // Pantul lembut di tepi peta.
  if (s.x < 30) { s.x = 30; s.vx = Math.abs(s.vx) * 0.5; }
  if (s.x > 1250) { s.x = 1250; s.vx = -Math.abs(s.vx) * 0.5; }
  if (s.y < 90) { s.y = 90; s.vy = Math.abs(s.vy) * 0.5; }
  if (s.y > 770) { s.y = 770; s.vy = -Math.abs(s.vy) * 0.5; }

  // Jejak api pendorong.
  state.trail.push({ x: s.x, y: s.y, a: 0.5 });
  if (state.trail.length > 26) state.trail.shift();
  for (const p of state.trail) p.a -= dt * 0.35;

  // Scan.
  state.scanCooldown = Math.max(0, state.scanCooldown - dt);
  if (input.scan) doScan(state);
  if (state.scan) {
    state.scan.r += 260 * dt;
    state.scan.alpha -= dt * 0.8;
    if (state.scan.r >= state.scan.maxR || state.scan.alpha <= 0) state.scan = null;
  }

  // Banner memudar.
  if (state.banner) {
    state.banner.t -= dt;
    if (state.banner.t <= 0) state.banner = null;
  }

  // Waktu misi.
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    if (state.mode === 'play') { state.mode = 'lost'; addLog(state, 'Waktu habis — SUARA 7 kembali diam'); }
  }
  if (state.fuel <= 0) {
    state.fuel = 0;
    if (state.mode === 'play') { state.mode = 'lost'; addLog(state, 'Bahan bakar habis — kapal hanyut'); }
  }

  // Petunjuk arah ke fragmen terdekat.
  const nf = nextFragment(state);
  state.hint = nf ? `Sinyal terdekat: ${nf.name} — ${Math.round(dist(s, nf))} km` : 'Semua fragmen ditemukan';
}

// Planet dipakai render untuk tabrakan visual: kapal tak boleh masuk planet.
export function planetOf(state) {
  return state.scene === 'B' ? { x: 1160, y: 170, r: 118 } : PLANET_A;
}
export function relayOf() { return RELAY; }

// Catatan: world.js sengaja tanpa canvas dan tanpa DOM —
// state bisa diuji/diulang tanpa browser.

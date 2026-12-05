// main.js — bootstrap PEMBURU SINYAL: state, input, loop, staging screenshot.
// Satu tugas: merangkai semua modul menjadi game yang bisa dimainkan.
// Seed RNG: mulberry32(1107) — dipakai render.js untuk bintang/debu; logika game
// memakai posisi tetap + rumus deterministik (tidak ada Date.now()/Math.random()).

import { createShip, updateShip, dishAngleTo } from './hunter.js';
import { ANOMALIES, signalStrength, heatArrow, distanceTo } from './signals.js';
import { pointsFor, sourceRadius, sourceRevealed, visitCheck, visitedCount } from './triangulate.js';
import { createDecoder, startDecode, choosePattern, decoderTimeout, cancelDecode } from './decoder.js';
import { createResources, burnFuel, tickTime, fmtTime } from './fuel.js';
import { FRAGMENTS, createLog, addLog } from './transmissionLog.js';
import { drawGame, W, H } from './render.js';
import { initAudio, setStatic, playTone, playDecodeSuccess, playVisit } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function createState() {
  const res = createResources();
  const target = ANOMALIES[0];
  const points = pointsFor(target.name);
  return {
    t: 0,
    ship: createShip(640, 360),
    target: target,
    targetIdx: 0,
    anomalies: ANOMALIES,
    points: points,
    sourceRadius: sourceRadius(0),
    visitedCount: 0,
    fragments: 0,
    fuel: res.fuel,
    timeLeft: res.timeLeft,
    strength: 0,
    heat: 0,
    prevDist: null,
    log: createLog(),
    banner: null,
    card: null,
    decode: createDecoder(),
    scan: { active: false, r: 0 },
    showMap: false,
    bigLog: false,
    shot: null, // '?shot=...' aktif: waktu + fuel dibekukan supaya angka panggung tetap
    flash: 0,
    dishAngle: -Math.PI / 2,
    keys: {},
  };
}

const S = createState();

// ---- Staging screenshot (?shot=cover|play|log|map) ----
// Keadaan panggung yang PERSIS seperti spek v2 — posisi kapal, angka HUD,
// banner, kartu pesan, dan panel log diatur langsung (bukan dimainkan).
function applyShot(shot) {
  S.shot = shot; // bekukan waktu + fuel selama mode panggung
  if (shot === 'cover') {
    S.ship.x = 700; S.ship.y = 340; S.ship.vx = 0; S.ship.vy = 0;
    S.ship.angle = Math.atan2(430 - 340, 860 - 700);
    S.points[0].visited = true;
    S.points[1].visited = true;
    S.visitedCount = 2;
    S.sourceRadius = sourceRadius(2);
    S.fragments = 1;
    S.fuel = 73;
    S.timeLeft = 388;
    S.banner = { text: '★ SINYAL TERDEKODE — FRAGMEN 1/3 ★', until: 1e9 };
    S.card = FRAGMENTS[0];
    S.log = [
      "[FRAGMEN 1] Pesan #01 — Kapten: 'Sinyal ini bukan gema…'",
      '[NAV] Petunjuk: cari GEMA 3 — sumber berdenyut tiga kali.',
      '[SCAN] Kekuatan sinyal 87% — sumber SUARA 7 kian dekat.',
    ];
  } else if (shot === 'play') {
    S.targetIdx = 1;
    S.target = ANOMALIES[1];
    S.points = pointsFor(S.target.name);
    S.points[1].visited = true;
    S.visitedCount = 1;
    S.sourceRadius = sourceRadius(1);
    S.ship.x = 566; S.ship.y = 476; S.ship.vx = 0; S.ship.vy = 0;
    S.fragments = 1;
    S.fuel = 61;
    S.timeLeft = 312;
    S.log = [
      '[NAV] Titik dengar #2 tercapai — lingkaran sumber menyempit.',
      '[SCAN] GEMA 3 di kejauhan — sinyal 64%, masih lemah.',
      '[NAV] Satu titik dengar lagi sebelum sumber terungkap.',
    ];
  } else if (shot === 'log') {
    S.targetIdx = 2;
    S.target = ANOMALIES[2];
    S.points = pointsFor(S.target.name);
    S.fragments = 3;
    S.fuel = 44;
    S.timeLeft = 201;
    S.bigLog = true;
    S.log = [
      "[FRAGMEN 3] Pesan #03 — Suara Asing: 'Kami mendengar…'",
      "[FRAGMEN 2] Pesan #02 — Bimo: 'Gema ini memantulkan…'",
      "[FRAGMEN 1] Pesan #01 — Kapten: 'Sinyal ini bukan gema…'",
    ];
  } else if (shot === 'map') {
    S.ship.x = 700; S.ship.y = 340; S.ship.vx = 0; S.ship.vy = 0;
    S.points[0].visited = true;
    S.points[1].visited = true;
    S.points[2].visited = true;
    S.visitedCount = 3;
    S.sourceRadius = sourceRadius(3);
    S.fragments = 2;
    S.fuel = 58;
    S.timeLeft = 264;
    S.showMap = true;
    S.log = [
      '[NAV] Sumber SUARA 7 terungkap — tekan E untuk DEKODE.',
      '[SCAN] Peta penuh dibuka — tiga anomali, tiga titik dengar.',
      '[NAV] Triangulasi lengkap: 3/3 titik dengar dikunjungi.',
    ];
  }
}

// ---- Input ----
const KEYMAP = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
};

window.addEventListener('keydown', (e) => {
  initAudio();
  if (KEYMAP[e.code]) {
    S.keys[KEYMAP[e.code]] = true;
    e.preventDefault();
  }
  if (e.code === 'Space') {
    if (!S.scan.active) { S.scan.active = true; S.scan.r = 0; playTone(1200, 0.2, 'sine', 0.06); }
    e.preventDefault();
  }
  if (e.code === 'KeyM') S.showMap = !S.showMap;
  if (e.code === 'KeyE') tryDecode();
  if (e.code.startsWith('Digit')) {
    const n = Number(e.code.slice(5));
    if (n >= 1 && n <= 4) pickPattern(n - 1);
  }
});
window.addEventListener('keyup', (e) => {
  if (KEYMAP[e.code]) S.keys[KEYMAP[e.code]] = false;
});
window.addEventListener('mousedown', () => initAudio());

// E di <100 px dari sumber yang sudah terungkap -> buka puzzle dekode.
function tryDecode() {
  const dec = S.decode;
  if (dec.active) return;
  if (!sourceRevealed(S.visitedCount)) {
    addLog(S.log, '[DEKODE] Sumber belum terungkap — kunjungi 3 titik dengar.');
    playTone(220, 0.12, 'square', 0.05);
    return;
  }
  const d = distanceTo(S.ship.x, S.ship.y, S.target);
  if (d > 100) {
    addLog(S.log, '[DEKODE] Terlalu jauh dari sumber — dekati sampai <100 px.');
    playTone(220, 0.12, 'square', 0.05);
    return;
  }
  startDecode(dec, S.fragments);
  playTone(740, 0.1, 'sine', 0.07);
}

// Pilihan pola 1-4 saat puzzle dekode aktif.
function pickPattern(n) {
  const dec = S.decode;
  if (!dec.active) return;
  const res = choosePattern(dec, n, S.fragments);
  if (res === 'benar') {
    playTone(880, 0.12, 'sine', 0.08);
  } else if (res === 'salah') {
    playTone(220, 0.15, 'square', 0.06);
    addLog(S.log, '[DEKODE] Pola tidak cocok — coba lagi.');
  } else if (res === 'selesai') {
    fragmentDecoded();
  }
}

// Satu fragmen terdekode: banner + kartu pesan + log + target berikut menyala.
function fragmentDecoded() {
  const idx = S.fragments;
  S.fragments++;
  S.flash = 1;
  S.banner = { text: '★ SINYAL TERDEKODE — FRAGMEN ' + S.fragments + '/3 ★', until: S.t + 5 };
  S.card = FRAGMENTS[idx];
  addLog(S.log, FRAGMENTS[idx].log);
  playDecodeSuccess();
  if (S.fragments < 3) {
    S.targetIdx = S.fragments;
    S.target = ANOMALIES[S.targetIdx];
    S.points = pointsFor(S.target.name);
    S.visitedCount = 0;
    S.sourceRadius = sourceRadius(0);
    addLog(S.log, '[NAV] Petunjuk: anomali berikut — ' + S.target.name + ' menyala.');
  } else {
    S.banner = { text: '★ SEMUA FRAGMEN TERDEKODE — MISI SELESAI ★', until: S.t + 8 };
  }
}

// ---- Loop ----
let last = performance.now();
let firstFrame = true;

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  S.t += dt;
  // Gerak kapal + fuel (dibekukan saat mode panggung supaya angka HUD tetap).
  const thrusting = updateShip(S.ship, S.keys, dt);
  if (thrusting && !S.shot) burnFuel(S, dt, true);
  S.fuel = Math.max(0, S.fuel);
  // Waktu jendela: habis = anomali pindah ke target berikut (bukan saat panggung).
  if (!S.shot && tickTime(S, dt)) {
    S.targetIdx = (S.targetIdx + 1) % ANOMALIES.length;
    S.target = ANOMALIES[S.targetIdx];
    S.points = pointsFor(S.target.name);
    S.visitedCount = 0;
    S.sourceRadius = sourceRadius(0);
    addLog(S.log, '[SISTEM] Jendela sinyal habis — anomali pindah ke ' + S.target.name + '.');
    playTone(330, 0.25, 'sawtooth', 0.05);
  }
  // Triangulasi: kunjungi titik dengar.
  const hit = visitCheck(S.points, S.ship.x, S.ship.y);
  if (hit >= 0) {
    S.visitedCount = visitedCount(S.points);
    S.sourceRadius = sourceRadius(S.visitedCount);
    addLog(S.log, '[NAV] Titik dengar #' + (hit + 1) + ' tercapai — lingkaran sumber menyempit.');
    playVisit();
  }
  // Kekuatan sinyal + panah panas-dingin.
  const dist = distanceTo(S.ship.x, S.ship.y, S.target);
  S.strength = signalStrength(S.ship.x, S.ship.y, S.target);
  S.heat = heatArrow(S.prevDist, dist);
  S.prevDist = dist;
  S.dishAngle = dishAngleTo(S.ship, S.target.x, S.target.y);
  setStatic(S.strength / 100);
  // Scan ping membesar.
  if (S.scan.active) {
    S.scan.r += 300 * dt;
    if (S.scan.r >= 300) S.scan.active = false;
  }
  // Puzzle dekode: timer ronde + batal bila terbang menjauh.
  const dec = S.decode;
  if (dec.active) {
    dec.timer -= dt;
    if (dec.timer <= 0) {
      decoderTimeout(dec, S.fragments);
      addLog(S.log, '[DEKODE] Waktu habis — pola diacak ulang.');
    }
    if (dist > 140) {
      cancelDecode(dec);
      addLog(S.log, '[DEKODE] Terlalu jauh — dekode dibatalkan.');
    }
  }
  if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 1.5);
  drawGame(ctx, S);
  if (firstFrame) {
    firstFrame = false;
    window.__ready = true;
  }
  requestAnimationFrame(frame);
}

// Staging dari URL (?shot=cover|play|log|map) — tanpa itu, game mulai normal.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);
requestAnimationFrame(frame);

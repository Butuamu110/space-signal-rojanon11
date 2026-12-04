// main.js — PEMBURU SINYAL: boot, game loop, input and the deterministic
// screenshot states (?shot=cover|play|log|map). The loop owns the shared
// state; every other file owns one job on it.

import { buildScenery, followCamera } from './deepMap.js';
import { buildAnomalies, sourceForFragment, signalAt, canDecode, FRAGMENTS } from './signals.js';
import { buildListenPoints, nearListenPoint, recordBearing } from './triangulate.js';
import { newShip, stepShip, steerShip } from './hunter.js';
import { burnFuel, tickWindow } from './fuel.js';
import { emptyLog, addLog } from './transmissionLog.js';
import { openDecoder, tapGlyph, closeDecoder, GLYPHS } from './decoder.js';
import { drawFrame } from './render.js';
import { playPing, playDecode, playStatic, playBearing } from './audio.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const LAYOUT = params.get('layout') || 'A';

// Fresh state for one run. The seeded stream is consumed in a fixed order
// (scenery, then the first source), so the map is identical on every load.
function newGame() {
  const state = {
    tick: 0,
    time: 480,
    fuel: 100,
    phase: 'play',
    lostReason: '',
    ship: newShip(600, 750),
    thrusting: false,
    anomalies: buildAnomalies(),
    listen: buildListenPoints(),
    bearings: [],
    zone: null,
    fragmentIndex: 0,
    fragmentsDecoded: 0,
    fragments: FRAGMENTS,
    source: null,
    signal: 0,
    ping: null,
    decoder: { open: false, target: [], picked: [], wrong: 0 },
    log: emptyLog(),
    scenery: buildScenery(),
    cam: { x: 0, y: 0 },
    banner: null,
    nearPoint: null,
    showMap: false,
    showLog: false,
    layout: LAYOUT,
    shot: SHOT,
    frozen: false,
    ui: { decoderButtons: [] },
  };
  state.source = sourceForFragment(0);
  state.cam = followCamera(state.ship, 1280, 720);
  return state;
}

let state = newGame();

// Advance one frame of play: physics, resources, signal, ping, prompts.
function update(dt) {
  state.tick += 1;
  const keys = state.keys;
  const steer = (keys['KeyA'] || keys['ArrowLeft'] ? -1 : 0)
    + (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
  const forward = keys['KeyW'] || keys['ArrowUp'];
  const reverse = keys['KeyS'] || keys['ArrowDown'];
  if (steer !== 0) steerShip(state.ship, steer, dt);
  state.thrusting = (!!forward || !!reverse) && state.fuel > 0;
  if (state.thrusting) {
    // Forward thrust along the nose; S brakes and reverses for fine docking.
    const dir = forward ? 1 : -1;
    state.ship.vx += Math.cos(state.ship.angle) * 260 * dir * dt;
    state.ship.vy += Math.sin(state.ship.angle) * 260 * dir * dt;
  }
  stepShip(state.ship, false, dt);
  burnFuel(state, state.thrusting, dt);
  tickWindow(state, dt);
  state.signal = signalAt(state, state.ship.x, state.ship.y);
  if (state.ping) {
    state.ping.r += 620 * dt;
    state.ping.alpha -= 0.9 * dt;
    if (state.ping.alpha <= 0) state.ping = null;
  }
  state.nearPoint = nearListenPoint(state);
  state.cam = followCamera(state.ship, 1280, 720);
  if (state.phase === 'lost' && state.fuel <= 0) {
    state.lostReason = 'BAHAN BAKAR HABIS — TELINGA hanyut di gelap.';
  }
}

// Scan ping: a ring from the ship that answers with the signal reading.
function doScan() {
  if (state.phase !== 'play' || state.decoder.open) return;
  state.ping = { x: state.ship.x, y: state.ship.y, r: 20, alpha: 1 };
  playPing(state.signal);
  addLog(state, 'SCAN', 'Ping menjawab: sinyal ' + Math.round(state.signal)
    + '% dari ' + state.fragments[state.fragmentIndex].anomaly + '.');
}

// The E key: listen at a point, or decode inside the source zone.
function doAction() {
  if (state.phase !== 'play' || state.decoder.open) return;
  const near = state.nearPoint;
  if (near) {
    recordBearing(state, near);
    playBearing();
    addLog(state, 'DENGAR', 'Arah dari Titik ' + near.id + ' terekam ('
      + state.bearings.length + '/3). Garis triangulasi ditarik.');
    if (state.zone) {
      addLog(state, 'NAV', 'Tiga arah bersilangan — ZONA SUMBER ditandai di peta.');
    }
    return;
  }
  if (canDecode(state)) openDecoder(state);
}

// A decoded fragment lands: log the story, retarget the next anomaly.
function completeFragment() {
  const frag = state.fragments[state.fragmentIndex];
  state.fragmentsDecoded += 1;
  addLog(state, 'FRAGMEN ' + frag.id, frag.title + ': ' + frag.text);
  addLog(state, 'NAV', frag.clue);
  state.banner = { text: '★ SINYAL TERDEKODE — FRAGMEN ' + frag.id + '/3 ★', until: state.tick + 240 };
  playDecode();
  if (state.fragmentsDecoded >= 3) {
    state.phase = 'won';
    return;
  }
  state.fragmentIndex += 1;
  state.source = sourceForFragment(state.fragmentIndex);
  state.listen = buildListenPoints();
  state.bearings = [];
  state.zone = null;
}

// ---- input ----

state.keys = {};
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') e.preventDefault();
  state.keys[e.code] = true;
  if (e.code === 'Space') doScan();
  if (e.code === 'KeyE') doAction();
  if (e.code === 'KeyM') state.showMap = !state.showMap;
  if (e.code === 'KeyL') state.showLog = !state.showLog;
  if (e.code === 'Escape') {
    closeDecoder(state);
    state.showMap = false;
    state.showLog = false;
  }
  if (e.code === 'KeyR' && state.phase !== 'play') {
    const keepLayout = state.layout;
    state = newGame();
    state.layout = keepLayout;
    state.keys = {};
  }
  if (state.decoder.open && e.code.startsWith('Digit')) {
    const n = Number(e.code.slice(5));
    if (n >= 1 && n <= 4) resolveGlyph(GLYPHS[n - 1]);
  }
});
window.addEventListener('keyup', (e) => {
  state.keys[e.code] = false;
});

function resolveGlyph(glyph) {
  const result = tapGlyph(state, glyph);
  if (result === 'wrong') playStatic();
  if (result === 'done') completeFragment();
}

const canvas = document.getElementById('game');
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  if (state.decoder.open) {
    for (const b of state.ui.decoderButtons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        resolveGlyph(b.glyph);
        return;
      }
    }
    return;
  }
  doScan();
});

// ---- deterministic screenshot states ----
// Each ?shot= value stages one real frame of the game (same render code,
// same HUD) and freezes the simulation so the capture is reproducible.

function stageShot() {
  if (!SHOT) return;
  state.frozen = true;
  state.tick = 240;
  if (SHOT === 'cover') {
    // Hero: TELINGA closing on SUARA 7, two bearings in, zone marked,
    // first fragment just decoded, signal strong and clear.
    state.ship.x = 1330;
    state.ship.y = 760;
    state.ship.angle = Math.PI / 4;
    state.ship.vx = 120;
    state.ship.vy = 90;
    for (let i = 0; i < 14; i++) {
      state.ship.trail.push({ x: 1330 - i * 9, y: 760 - i * 7 });
    }
    recordBearing(state, state.listen[0]);
    recordBearing(state, state.listen[1]);
    state.zone = state.zone || { x: state.source.x, y: state.source.y, r: 240 };
    state.signal = 87;
    state.fuel = 73;
    state.time = 388;
    state.fragmentsDecoded = 1;
    state.ping = { x: state.ship.x, y: state.ship.y, r: 190, alpha: 0.85 };
    state.thrusting = true;
    addLog(state, 'FRAGMEN 1', 'Pesan #01 — Kapten: “Kami mendengar denting dari balik SUARA 7.”');
    addLog(state, 'NAV', 'Bisikan datang dari timur jauh — cari BISIKAN KACA.');
    addLog(state, 'SCAN', 'Ping menjawab: sinyal 87% dari SUARA 7.');
    state.banner = { text: '★ SINYAL TERDEKODE — FRAGMEN 1/3 ★', until: 99999 };
  } else if (SHOT === 'play') {
    // Action: mid-flight scan ping near BISIKAN KACA, one bearing in.
    state.ship.x = 2480;
    state.ship.y = 1480;
    state.ship.angle = Math.PI / 4;
    state.ship.vx = 200;
    state.ship.vy = -60;
    for (let i = 0; i < 14; i++) {
      state.ship.trail.push({ x: 2480 - i * 12, y: 1480 + i * 4 });
    }
    recordBearing(state, state.listen[0]);
    state.signal = 64;
    state.fuel = 81;
    state.time = 421;
    state.ping = { x: state.ship.x, y: state.ship.y, r: 130, alpha: 0.9 };
    state.thrusting = true;
    addLog(state, 'DENGAR', 'Arah dari Titik A terekam (1/3). Garis triangulasi ditarik.');
    addLog(state, 'SCAN', 'Ping menjawab: sinyal 64% dari SUARA 7.');
  } else if (SHOT === 'log') {
    // Log view: the transmission log open over the deep map.
    state.ship.x = 1500;
    state.ship.y = 900;
    state.showLog = true;
    state.signal = 58;
    state.fuel = 66;
    state.time = 352;
    addLog(state, 'FRAGMEN 1', 'Pesan #01 — Kapten: “Kami mendengar denting dari balik SUARA 7.”');
    addLog(state, 'NAV', 'Bisikan datang dari timur jauh — cari BISIKAN KACA.');
    addLog(state, 'DENGAR', 'Arah dari Titik B terekam (2/3). Garis triangulasi ditarik.');
    addLog(state, 'SCAN', 'Ping menjawab: sinyal 58% dari BISIKAN KACA.');
  } else if (SHOT === 'map') {
    // Full map: all three anomalies, listen points and the ship's route.
    state.ship.x = 1900;
    state.ship.y = 1400;
    state.showMap = true;
    state.signal = 41;
    state.fuel = 88;
    state.time = 440;
    recordBearing(state, state.listen[0]);
  }
  state.cam = followCamera(state.ship, 1280, 720);
  if (SHOT === 'map') state.cam = { x: 0, y: 0 };
}

stageShot();

// ---- loop ----

const ctx = canvas.getContext('2d');
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen && state.phase === 'play') update(dt);
  drawFrame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

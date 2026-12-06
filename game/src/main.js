// PEMBURU SINYAL v3 — main.js
// Satu tugas: boot + loop. Membaca ?scene= dan ?shot=, membangun langit
// deterministik, menjalankan update + render tiap frame.

import { RELAY, VIEW } from './config.js';
import { makeDebris, makeNebulae, makeStars } from './random.js';
import { createState, update } from './world.js';
import { draw } from './render.js';
import { attachInput, createInput } from './input.js';
import { applyShotPreset, sceneTitle } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene') === 'B' ? 'B' : 'A';

const state = createState(scene);
const input = createInput();

// Langit deterministik: seed 7, sama di setiap run.
const sky = {
  stars: makeStars(7, 220, VIEW.w, VIEW.h),
  nebulae: makeNebulae(7, 5, VIEW.w, VIEW.h),
  debris: makeDebris(7, RELAY.x, RELAY.y, 26),
};

const isShot = applyShotPreset(state, params);
document.title = sceneTitle(scene, params.get('shot'));
status.textContent = document.title;

function restart() {
  const fresh = createState(scene);
  Object.assign(state, fresh);
  if (isShot) applyShotPreset(state, params);
}

attachInput(input, {
  onEnter: () => {
    if (state.mode === 'title') { state.mode = 'play'; status.textContent = 'Misi berjalan: cari 5 fragmen sinyal'; }
    else if (state.mode === 'won' || state.mode === 'lost') restart();
  },
  onRestart: () => restart(),
});

// Loop: dt tetap 1/60 agar fisika stabil; mode shot membekukan waktu.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(state, input, dt);
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  draw(ctx, state, sky);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Catatan: restart() memakai Object.assign ke state yang sama supaya
// referensi yang dipegang loop tetap hidup.

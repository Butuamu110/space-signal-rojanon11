// PEMBURU SINYAL v3 — shots.js
// Satu tugas: preset adegan deterministik untuk screenshot.
// ?scene=A|B memilih varian; ?shot=1..4 membekukan satu momen misi.
// Tanpa parameter: game live normal (mulai dari layar judul).
// Waktu dibekukan (elapsed tetap) supaya tiap render identik.

import { FRAGMENTS } from './config.js';
import { collectFragment } from './world.js';

function setFound(state, ids) {
  for (const id of ids) {
    const frag = FRAGMENTS.find((f) => f.id === id);
    if (frag) collectFragment(state, frag);
  }
  // collectFragment terakhir menaikkan mode won bila 5; preset tak pernah 5.
  state.mode = 'play';
}

export function applyShotPreset(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  state.frozen = true;
  state.mode = 'play';
  state.elapsed = 1.2; // waktu beku: kelip bintang + pulsa deterministik
  const ship = state.ship;

  if (shot === '1') {
    // COVER varian A: kapal BESAR di tengah-kiri, planet mengisi kanan,
    // relay + busur sinyal di kiri, banner + kartu FRAGMEN 1 terbaca.
    ship.x = 430; ship.y = 430; ship.angle = -0.5;
    setFound(state, [1]);
    state.fuel = 87; state.timeLeft = 312; // 05:12
    state.banner = { title: 'FRAGMEN 1 DITEMUKAN', sub: 'DENYUT PERTAMA', t: 3.5 };
  } else if (shot === '2') {
    // Varian A di relay: scan aktif, kapal dekat relay derelict.
    ship.x = 320; ship.y = 360; ship.angle = 2.6;
    setFound(state, [1, 2]);
    state.fuel = 74; state.timeLeft = 258; // 04:18
    state.scan = { x: ship.x, y: ship.y, r: 150, maxR: 190, alpha: 0.85 };
    state.banner = { title: 'FRAGMEN 2 DITEMUKAN', sub: 'GEMA CINCIN', t: 3.5 };
  } else if (shot === '3') {
    // Varian B: deep-space listening — kapal di tengah, cincin sinyal
    // konsentris menyeberang frame, planet kecil di kanan-atas.
    ship.x = 640; ship.y = 400; ship.angle = -Math.PI / 2;
    setFound(state, [1, 2, 3]);
    state.fuel = 61; state.timeLeft = 201; // 03:21
    state.banner = { title: 'FRAGMEN 3 DITEMUKAN', sub: 'SUARA DALAM', t: 3.5 };
  } else if (shot === '4') {
    // Varian A, akhir misi: 4/5 fragmen, log penuh, sinyal 600.
    ship.x = 700; ship.y = 520; ship.angle = 0.4;
    setFound(state, [1, 2, 3, 4]);
    state.fuel = 42; state.timeLeft = 124; // 02:04
    state.banner = { title: 'FRAGMEN 4 DITEMUKAN', sub: 'PESAN TERBUKA', t: 3.5 };
  } else {
    return false;
  }
  return true;
}

// Judul misi per adegan, untuk <title> dan status aksesibilitas.
export function sceneTitle(scene, shot) {
  if (shot) return `PEMBURU SINYAL v3 — adegan ${shot} (varian ${scene})`;
  return scene === 'B'
    ? 'PEMBURU SINYAL v3 — deep-space listening di SUARA 7'
    : 'PEMBURU SINYAL v3 — planet SUARA 7';
}

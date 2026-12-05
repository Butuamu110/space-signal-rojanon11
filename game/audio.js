// audio.js — suara sintetis WebAudio: statik yang menjernih saat mendekat + nada dekode.
// Satu tugas: semua suara game. Tanpa file aset, tanpa network. Aman di headless:
// semua pemanggilan dibungkus try/catch dan diam bila AudioContext tidak tersedia.

let actx = null;
let noiseGain = null;
let started = false;

// Panggil dari gestur pertama pemain (klik / tombol) — browser menuntut itu.
export function initAudio() {
  if (started) return;
  started = true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    actx = new AC();
    // Statik: buffer noise putih 2 detik, di-loop lewat gain (volume diatur setStatic).
    const len = actx.sampleRate * 2;
    const buf = actx.createBuffer(1, len, actx.sampleRate);
    const data = buf.getChannelData(0);
    let seed = 1107;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 4294967296) * 2 - 1;
    }
    const src = actx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = actx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.6;
    noiseGain = actx.createGain();
    noiseGain.gain.value = 0;
    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(actx.destination);
    src.start();
  } catch (e) {
    actx = null;
  }
}

// Volume statik mengikuti kekuatan sinyal: dekat = jernih (statik pelan + nada tinggi).
export function setStatic(level) {
  try {
    if (noiseGain && actx) noiseGain.gain.value = Math.max(0, 0.045 * (1 - level));
  } catch (e) { /* diam */ }
}

// Satu nada pendek (sine) — dipakai untuk klik, kunjungan, dan deret dekode.
export function playTone(freq, dur, type, vol) {
  try {
    if (!actx) return;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.08, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + (dur || 0.15));
    o.connect(g);
    g.connect(actx.destination);
    o.start();
    o.stop(actx.currentTime + (dur || 0.15));
  } catch (e) { /* diam */ }
}

// Deret nada sukses dekode: tiga nada naik — discovery "mendarat" di telinga.
export function playDecodeSuccess() {
  playTone(660, 0.16, 'sine', 0.09);
  setTimeout(function () { playTone(880, 0.16, 'sine', 0.09); }, 120);
  setTimeout(function () { playTone(990, 0.3, 'sine', 0.1); }, 240);
}

// Nada kunjungan titik dengar: satu denting pendek.
export function playVisit() {
  playTone(520, 0.12, 'triangle', 0.07);
}

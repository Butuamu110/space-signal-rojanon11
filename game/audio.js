// audio.js — all sound is synthesized with WebAudio inside this file:
// no audio assets, no network. A ping blip, a decode arpeggio, a static
// burst for a wrong glyph, and a soft hum that clears as the signal rises.

let ctx = null;
let humNodes = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Short sine blip, pitch sliding down — the scan ping answering back.
export function playPing(strength) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const freq = 620 + strength * 4;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(240, ac.currentTime + 0.35);
  gain.gain.setValueAtTime(0.12, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.4);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + 0.42);
}

// Rising four-note arpeggio when a fragment decodes — the discovery landing.
export function playDecode() {
  const ac = ensureContext();
  if (!ac) return;
  [523, 659, 784, 1047].forEach((f, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = ac.currentTime + i * 0.09;
    osc.frequency.setValueAtTime(f, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.55);
  });
}

// Harsh static burst for a wrong glyph in the decoder.
export function playStatic() {
  const ac = ensureContext();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * 0.18);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.connect(ac.destination);
  src.start();
}

// Soft two-note chime when a bearing is recorded at a listen point.
export function playBearing() {
  const ac = ensureContext();
  if (!ac) return;
  [392, 587].forEach((f, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = ac.currentTime + i * 0.07;
    osc.frequency.setValueAtTime(f, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.1, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.45);
  });
}

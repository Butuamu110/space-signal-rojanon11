// render.js — every pixel of PEMBURU SINYAL: the deep-space view, the ship
// TELINGA, the pulsing anomalies, the triangulation lines, the HUD with its
// big resource numbers, the transmission log, the decoder panel, the minimap
// and the full-map view. One canvas, no images, no network.

import { WORLD_W, WORLD_H, toMinimap } from './deepMap.js';
import { secondsLeft, fuelFraction } from './fuel.js';
import { lastThree, shortLine } from './transmissionLog.js';
import { shipSpeed } from './hunter.js';
import { GLYPHS } from './decoder.js';

const W = 1280;
const H = 720;

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function panel(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = `rgba(6,12,26,${alpha})`;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(90,200,255,0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.5, y + 0.5, w, h);
}

// ---- world layer (camera space) ----

export function drawWorld(ctx, state) {
  const cam = state.cam;
  const t = state.tick;
  ctx.fillStyle = '#04060f';
  ctx.fillRect(0, 0, W, H);
  // Nebula veils.
  for (const v of state.scenery.veils) {
    const x = v.x - cam.x, y = v.y - cam.y;
    if (x < -v.r || x > W + v.r || y < -v.r || y > H + v.r) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, v.r);
    g.addColorStop(0, `hsla(${v.hue},70%,32%,0.20)`);
    g.addColorStop(1, 'hsla(220,70%,20%,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - v.r, y - v.r, v.r * 2, v.r * 2);
  }
  // Stars, twinkling on a fixed rhythm.
  for (const s of state.scenery.stars) {
    const x = s.x - cam.x, y = s.y - cam.y;
    if (x < 0 || x > W || y < 0 || y > H) continue;
    const a = 0.45 + 0.4 * Math.sin(t * 0.05 + s.tw);
    ctx.fillStyle = s.warm ? `rgba(255,220,170,${a})` : `rgba(200,225,255,${a})`;
    ctx.fillRect(x, y, s.r, s.r);
  }
  drawAnomalies(ctx, state);
  drawListenPoints(ctx, state);
  drawBearings(ctx, state);
  drawZone(ctx, state);
  drawPing(ctx, state);
  drawShip(ctx, state);
}

function drawAnomalies(ctx, state) {
  const cam = state.cam;
  const t = state.tick;
  for (const a of state.anomalies) {
    const x = a.x - cam.x, y = a.y - cam.y;
    // Pulsing signal rings — the anomaly breathing.
    for (let k = 0; k < 3; k++) {
      const ph = ((t * 0.35 + k * 40) % 120) / 120;
      ctx.strokeStyle = `hsla(${a.hue},85%,65%,${0.5 * (1 - ph)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, a.r * 0.55 + ph * a.r * 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(x - a.r * 0.3, y - a.r * 0.3, 6, x, y, a.r);
    g.addColorStop(0, `hsl(${a.hue},70%,62%)`);
    g.addColorStop(0.6, `hsl(${a.hue},65%,30%)`);
    g.addColorStop(1, `hsl(${a.hue},70%,12%)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, a.r, 0, Math.PI * 2);
    ctx.fill();
    // Craters so the body reads as a place, not a ball.
    ctx.fillStyle = `hsla(${a.hue},60%,18%,0.8)`;
    for (let k = 0; k < 6; k++) {
      const cx = x + Math.sin(a.seed * 7 + k * 2.1) * a.r * 0.55;
      const cy = y + Math.cos(a.seed * 5 + k * 1.7) * a.r * 0.55;
      ctx.beginPath();
      ctx.arc(cx, cy, a.r * (0.08 + (k % 3) * 0.05), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = `hsla(${a.hue},80%,75%,0.8)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, a.r * 1.35, a.r * 0.32, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#eaf6ff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(a.name, x, y - a.r - 16);
  }
}

function drawListenPoints(ctx, state) {
  const cam = state.cam;
  const t = state.tick;
  for (const p of state.listen) {
    const x = p.x - cam.x, y = p.y - cam.y;
    const pulse = 1 + 0.12 * Math.sin(t * 0.12);
    ctx.strokeStyle = p.done ? '#7dffb0' : '#ffd75e';
    ctx.lineWidth = 2.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    const s = 15 * pulse;
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    ctx.restore();
    ctx.fillStyle = p.done ? '#7dffb0' : '#ffd75e';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TITIK DENGAR ' + p.id, x, y - 30);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = 'rgba(220,240,255,0.8)';
    ctx.fillText(p.done ? 'arah terekam ✓' : 'terbang ke sini · tekan E', x, y + 34);
  }
}

function drawBearings(ctx, state) {
  const cam = state.cam;
  ctx.setLineDash([10, 8]);
  for (const b of state.bearings) {
    const x = b.x - cam.x, y = b.y - cam.y;
    ctx.strokeStyle = 'rgba(125,255,176,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(b.angle) * 1400, y + Math.sin(b.angle) * 1400);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawZone(ctx, state) {
  if (!state.zone) return;
  const cam = state.cam;
  const t = state.tick;
  const x = state.zone.x - cam.x, y = state.zone.y - cam.y;
  const r = state.zone.r * (1 + 0.03 * Math.sin(t * 0.08));
  ctx.strokeStyle = 'rgba(255,215,94,0.95)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([14, 8]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ZONA SUMBER — SINYAL KUAT DI SINI', x, y - r - 12);
}

// Scan ping: an expanding ring from the ship that answers the scan.
function drawPing(ctx, state) {
  if (!state.ping) return;
  const cam = state.cam;
  const p = state.ping;
  const x = p.x - cam.x, y = p.y - cam.y;
  ctx.strokeStyle = `rgba(90,200,255,${Math.max(0, p.alpha)})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, p.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(90,200,255,${Math.max(0, p.alpha * 0.6)})`;
  ctx.beginPath();
  ctx.arc(x, y, p.r * 0.6, 0, Math.PI * 2);
  ctx.stroke();
}

// TELINGA: a hull with a big parabolic listening dish — one silhouette.
function drawShip(ctx, state) {
  const cam = state.cam;
  const s = state.ship;
  const x = s.x - cam.x, y = s.y - cam.y;
  // Drift trail ribbon.
  if (s.trail.length > 1) {
    ctx.strokeStyle = 'rgba(90,200,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.trail[0].x - cam.x, s.trail[0].y - cam.y);
    for (const p of s.trail) ctx.lineTo(p.x - cam.x, p.y - cam.y);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(s.angle + Math.PI / 2);
  // Thrust flame.
  if (state.thrusting) {
    const fl = 16 + 8 * Math.sin(state.tick * 0.6);
    ctx.fillStyle = 'rgba(255,170,60,0.9)';
    ctx.beginPath();
    ctx.moveTo(-6, 14);
    ctx.lineTo(0, 14 + fl);
    ctx.lineTo(6, 14);
    ctx.closePath();
    ctx.fill();
  }
  // Hull.
  ctx.fillStyle = '#dfe9f5';
  ctx.strokeStyle = '#5ac8ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(11, 12);
  ctx.lineTo(0, 6);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // The big ear dish on the nose.
  ctx.strokeStyle = '#ffd75e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -20, 13, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.fillStyle = '#ffd75e';
  ctx.beginPath();
  ctx.arc(0, -20, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TELINGA', x, y + 34);
}

// ---- HUD + overlays (screen space) ----
// Layout A (default): log bottom-left, minimap top-right, signal top-centre.
// Layout B (duel variant): log top-left under the title, minimap bottom-right,
// objective banner centred — same game, different emphasis.

export function drawHUD(ctx, state) {
  const layout = state.layout || 'A';
  const t = state.tick;
  // Title block.
  ctx.textAlign = 'left';
  panel(ctx, 16, 14, 330, 86, 0.82);
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 27px sans-serif';
  ctx.fillText('PEMBURU SINYAL', 30, 46);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '15px sans-serif';
  ctx.fillText('Kapal TELINGA · @rojanon11', 30, 70);
  ctx.fillStyle = 'rgba(220,240,255,0.8)';
  ctx.font = '13px sans-serif';
  ctx.fillText('Target: ' + state.fragments[state.fragmentIndex].anomaly
    + '  ·  Fragmen ' + state.fragmentsDecoded + '/3', 30, 90);

  // Signal meter, top centre — the biggest number on screen.
  const sig = Math.round(state.signal);
  panel(ctx, 470, 14, 340, 86, 0.82);
  ctx.fillStyle = '#9be7ff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('KEKUATAN SINYAL', 486, 38);
  ctx.fillStyle = sig >= 82 ? '#7dffb0' : '#eaf6ff';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(sig + '%', 486, 80);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(600, 52, 190, 16);
  ctx.fillStyle = sig >= 82 ? '#7dffb0' : '#5ac8ff';
  ctx.fillRect(600, 52, 190 * (sig / 100), 16);
  ctx.fillStyle = 'rgba(220,240,255,0.8)';
  ctx.font = '12px sans-serif';
  ctx.fillText(sig >= 82 ? 'JERNIH — tekan E untuk DEKODE' : 'makin dekat makin jernih', 600, 86);

  // Time + fuel, top right: two columns so nothing overlaps.
  const timeLeft = secondsLeft(state);
  const urgent = timeLeft < 90;
  panel(ctx, 1026, 14, 238, 86, 0.82);
  ctx.fillStyle = urgent ? '#ff7d6e' : '#eaf6ff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WAKTU JENDELA', 1040, 36);
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText(fmtTime(timeLeft), 1040, 76);
  ctx.fillStyle = '#9be7ff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('FUEL', 1180, 36);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(String(Math.round(state.fuel)), 1180, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(1180, 70, 70, 12);
  ctx.fillStyle = state.fuel < 20 ? '#ff7d6e' : '#7dffb0';
  ctx.fillRect(1180, 70, 70 * fuelFraction(state), 12);

  // Minimap + log swap places between layouts A and B.
  if (layout === 'A') {
    drawMinimap(ctx, state, 1026, 112);
    drawLogPanel(ctx, state, 16, 560);
  } else {
    drawMinimap(ctx, state, 1026, 556);
    drawLogPanel(ctx, state, 16, 112);
  }

  // Context prompt, bottom right (clear of the log panel on the left).
  const prompt = (state.showMap || state.showLog) ? '' : contextPrompt(state);
  if (prompt) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px sans-serif';
    const pw = ctx.measureText(prompt).width + 36;
    panel(ctx, 1264 - pw, 668, pw, 36, 0.85);
    ctx.fillStyle = '#ffd75e';
    ctx.fillText(prompt, 1264 - pw / 2, 691);
  }

  // Controls hint, bottom right (layout A) — kept short so it never crowds.
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(220,240,255,0.75)';
  ctx.font = '13px sans-serif';
  if (layout === 'A') {
    ctx.fillText('WASD terbang · SPASI scan · E dengar/dekode · M peta · 1-4 pola gelombang', 1264, 648);
  }

  // Decode banner.
  if (state.banner && t < state.banner.until) {
    const bw = 620;
    const alpha = Math.min(1, (state.banner.until - t) / 30);
    ctx.globalAlpha = alpha;
    panel(ctx, (W - bw) / 2, 120, bw, 56, 0.92);
    ctx.fillStyle = '#7dffb0';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.banner.text, W / 2, 156);
    ctx.globalAlpha = 1;
  }
  // End screens.
  if (state.phase === 'won') drawEndScreen(ctx, state, true);
  if (state.phase === 'lost') drawEndScreen(ctx, state, false);
  // Decoder + map overlays sit above the HUD.
  if (state.decoder.open) drawDecoder(ctx, state);
  if (state.showMap) drawFullMap(ctx, state);
  if (state.showLog) drawLogOverlay(ctx, state);
}

function contextPrompt(state) {
  if (state.phase !== 'play' || state.decoder.open) return '';
  const near = state.nearPoint;
  if (near) return '◆ Tekan E — DENGAR di Titik ' + near.id + ' (' + state.bearings.length + '/3 arah terekam)';
  if (state.signal >= 82 && state.zone) return '◆ Tekan E — DEKODE fragmen ' + state.fragments[state.fragmentIndex].anomaly;
  if (state.zone) return 'Terbang ke ZONA SUMBER — sinyal menguat saat mendekat';
  if (state.bearings.length > 0) return 'Arah ' + state.bearings.length + '/3 terekam — cari Titik Dengar berikutnya';
  return 'Terbang ke TITIK DENGAR — tekan E untuk merekam arah sinyal';
}

function drawMinimap(ctx, state, x, y) {
  const rect = { x, y, w: 238, h: 150 };
  panel(ctx, x, y, 238, 150, 0.82);
  ctx.fillStyle = '#9be7ff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PETA DEEP SPACE', x + 10, y + 18);
  for (const a of state.anomalies) {
    const p = toMinimap(a.x, a.y, { x: x + 8, y: y + 26, w: 222, h: 116 });
    ctx.fillStyle = `hsl(${a.hue},70%,60%)`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const lp of state.listen) {
    const p = toMinimap(lp.x, lp.y, { x: x + 8, y: y + 26, w: 222, h: 116 });
    ctx.fillStyle = lp.done ? '#7dffb0' : '#ffd75e';
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  }
  if (state.zone) {
    const p = toMinimap(state.zone.x, state.zone.y, { x: x + 8, y: y + 26, w: 222, h: 116 });
    ctx.strokeStyle = '#ffd75e';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  const sp = toMinimap(state.ship.x, state.ship.y, { x: x + 8, y: y + 26, w: 222, h: 116 });
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, 7, 0, Math.PI * 2);
  ctx.stroke();
}

function drawLogPanel(ctx, state, x, y) {
  panel(ctx, x, y, 460, 140, 0.82);
  ctx.fillStyle = '#9be7ff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LOG TRANSMISI — apa yang ditemukan', x + 12, y + 20);
  const lines = lastThree(state);
  ctx.font = '13px sans-serif';
  lines.forEach((e, i) => {
    const yy = y + 44 + i * 30;
    ctx.fillStyle = '#ffd75e';
    ctx.fillText('[' + e.tag + ']', x + 12, yy);
    ctx.fillStyle = '#eaf6ff';
    ctx.fillText(shortLine(e, 44), x + 112, yy);
  });
  ctx.fillStyle = 'rgba(220,240,255,0.7)';
  ctx.font = '12px sans-serif';
  ctx.fillText('Fragmen terdekode: ' + state.fragmentsDecoded + '/3  ·  M = peta penuh · L = log penuh', x + 12, y + 128);
}

function drawDecoder(ctx, state) {
  const d = state.decoder;
  const pw = 600, ph = 300;
  const x = (W - pw) / 2, y = (H - ph) / 2;
  ctx.fillStyle = 'rgba(2,4,10,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, x, y, pw, ph, 0.97);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('DEKODE FRAGMEN — ' + state.fragments[state.fragmentIndex].anomaly, W / 2, y + 42);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '15px sans-serif';
  ctx.fillText('Cocokkan pola gelombang — klik / tekan 1-4 sesuai urutan', W / 2, y + 70);
  // Target pattern row.
  ctx.font = 'bold 30px sans-serif';
  d.target.forEach((g, i) => {
    const gx = W / 2 - 105 + i * 70;
    ctx.fillStyle = i < d.picked.length ? '#7dffb0' : 'rgba(234,246,255,0.9)';
    ctx.fillText(g, gx, y + 128);
    ctx.strokeStyle = 'rgba(90,200,255,0.5)';
    ctx.strokeRect(gx - 26, y + 96, 52, 44);
  });
  // Clickable glyph buttons; rects stored for the click handler.
  state.ui.decoderButtons = [];
  ctx.font = 'bold 34px sans-serif';
  GLYPHS.forEach((g, i) => {
    const bx = W / 2 - 165 + i * 84, by = y + 168;
    state.ui.decoderButtons.push({ glyph: g, x: bx, y: by, w: 68, h: 68 });
    panel(ctx, bx, by, 68, 68, 0.9);
    ctx.fillStyle = '#eaf6ff';
    ctx.fillText(g, bx + 34, by + 46);
    ctx.fillStyle = 'rgba(220,240,255,0.7)';
    ctx.font = '13px sans-serif';
    ctx.fillText(String(i + 1), bx + 34, by + 62);
    ctx.font = 'bold 34px sans-serif';
  });
  ctx.fillStyle = d.wrong > 0 ? '#ff7d6e' : 'rgba(220,240,255,0.75)';
  ctx.font = '14px sans-serif';
  ctx.fillText(d.wrong > 0 ? 'Statik! Pola salah — coba lagi (−5 dtk)' : 'ESC untuk menutup', W / 2, y + 272);
}

function drawFullMap(ctx, state) {
  ctx.fillStyle = 'rgba(2,4,10,0.88)';
  ctx.fillRect(0, 0, W, H);
  const scale = Math.min((W - 120) / WORLD_W, (H - 160) / WORLD_H);
  const ox = (W - WORLD_W * scale) / 2, oy = 90;
  ctx.strokeStyle = 'rgba(90,200,255,0.5)';
  ctx.strokeRect(ox, oy, WORLD_W * scale, WORLD_H * scale);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PETA DEEP SPACE — tiga anomali, tiga titik dengar', W / 2, 52);
  for (const a of state.anomalies) {
    const x = ox + a.x * scale, y = oy + a.y * scale;
    ctx.fillStyle = `hsl(${a.hue},70%,60%)`;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eaf6ff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(a.name, x, y - 20);
  }
  for (const lp of state.listen) {
    const x = ox + lp.x * scale, y = oy + lp.y * scale;
    ctx.fillStyle = lp.done ? '#7dffb0' : '#ffd75e';
    ctx.fillRect(x - 5, y - 5, 10, 10);
    ctx.fillStyle = '#eaf6ff';
    ctx.font = '13px sans-serif';
    ctx.fillText('Titik ' + lp.id, x, y + 24);
  }
  if (state.zone) {
    const x = ox + state.zone.x * scale, y = oy + state.zone.y * scale;
    ctx.strokeStyle = '#ffd75e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, state.zone.r * scale, 0, Math.PI * 2);
    ctx.stroke();
  }
  const sx = ox + state.ship.x * scale, sy = oy + state.ship.y * scale;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sx, sy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,240,255,0.8)';
  ctx.font = '14px sans-serif';
  ctx.fillText('TELINGA di sini · tekan M untuk menutup', W / 2, H - 24);
}

function drawLogOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(2,4,10,0.88)';
  ctx.fillRect(0, 0, W, H);
  const x = 240, y = 90, w = 800, h = 520;
  panel(ctx, x, y, w, h, 0.97);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('LOG TRANSMISI — semua yang ditemukan', x + 24, y + 44);
  ctx.font = '15px sans-serif';
  state.log.forEach((e, i) => {
    const yy = y + 84 + i * 34;
    if (yy > y + h - 30) return;
    ctx.fillStyle = '#ffd75e';
    ctx.fillText('[' + e.tag + ']', x + 24, yy);
    ctx.fillStyle = '#eaf6ff';
    ctx.fillText(e.text, x + 130, yy);
  });
  ctx.fillStyle = 'rgba(220,240,255,0.75)';
  ctx.font = '14px sans-serif';
  ctx.fillText('Fragmen terdekode: ' + state.fragmentsDecoded + '/3  ·  tekan L untuk menutup', x + 24, y + h - 20);
}

function drawEndScreen(ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(4,20,10,0.82)' : 'rgba(20,4,6,0.82)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#7dffb0' : '#ff7d6e';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(won ? '★ MISI SELESAI — SEMUA SINYAL TERDEKODE ★' : 'MISI GAGAL', W / 2, 300);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '20px sans-serif';
  ctx.fillText(won ? 'Tiga fragmen pulang bersama TELINGA. Deep space akhirnya bersuara.'
    : state.lostReason || 'Bahan bakar habis di tengah gelap.', W / 2, 344);
  ctx.font = '18px sans-serif';
  ctx.fillText('Fragmen ' + state.fragmentsDecoded + '/3  ·  Waktu tersisa ' + fmtTime(secondsLeft(state))
    + '  ·  Fuel ' + Math.round(state.fuel) + '  ·  tekan R untuk main lagi', W / 2, 388);
}

// Top-level frame: world first, HUD on top.
export function drawFrame(ctx, state) {
  drawWorld(ctx, state);
  drawHUD(ctx, state);
}

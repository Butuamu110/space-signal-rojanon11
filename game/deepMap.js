// deepMap.js — peta deep space: mini-map HUD + tampilan peta penuh (tombol M).
// Satu tugas: menggambar peta (anomali, titik dengar, garis triangulasi, kapal).
// Skala mini-map: dunia 1280x720 dipetakan ke kotak 170x170 (letterbox vertikal).

export const MINIMAP = { x: 1094, y: 130, w: 170, h: 170 };

// Posisi di mini-map untuk satu titik dunia.
export function mapPoint(wx, wy) {
  const s = MINIMAP.w / 1280;
  const mh = 720 * s;
  return {
    x: MINIMAP.x + wx * s,
    y: MINIMAP.y + (MINIMAP.h - mh) / 2 + wy * s,
  };
}

// Mini-map: bingkai + 3 anomali + 3 titik dengar + lingkaran sumber + kapal.
export function drawMinimap(ctx, state) {
  const { x, y, w, h } = MINIMAP;
  ctx.save();
  ctx.fillStyle = 'rgba(6,12,26,0.88)';
  ctx.strokeStyle = 'rgba(120,180,255,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#9fc4ff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('PETA DEEP SPACE', x + 10, y + 8);
  // Lingkaran sumber (radius dipetakan) + garis triangulasi.
  const s = w / 1280;
  const pts = state.points;
  const src = state.target;
  const rad = state.sourceRadius * s;
  const sp = mapPoint(src.x, src.y);
  ctx.strokeStyle = 'rgba(57,217,138,0.55)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, Math.max(6, rad), 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const p of pts) {
    const pp = mapPoint(p.x, p.y);
    ctx.strokeStyle = 'rgba(57,217,138,0.7)';
    ctx.beginPath();
    ctx.moveTo(pp.x, pp.y);
    ctx.lineTo(sp.x, sp.y);
    ctx.stroke();
  }
  // Anomali: titik pijar berwarna.
  for (const a of state.anomalies) {
    const ap = mapPoint(a.x, a.y);
    ctx.fillStyle = a.color;
    ctx.beginPath();
    ctx.arc(ap.x, ap.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Titik dengar: lingkaran kecil + nomor.
  for (const p of pts) {
    const pp = mapPoint(p.x, p.y);
    ctx.fillStyle = p.visited ? '#39d98a' : '#0a1424';
    ctx.strokeStyle = p.visited ? '#39d98a' : '#8fb8e8';
    ctx.beginPath();
    ctx.arc(pp.x, pp.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Kapal: segitiga putih.
  const kp = mapPoint(state.ship.x, state.ship.y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(kp.x, kp.y - 5);
  ctx.lineTo(kp.x + 4, kp.y + 4);
  ctx.lineTo(kp.x - 4, kp.y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Peta penuh (tombol M / shot 4-map): seluruh layar jadi peta deep space.
// 3 anomali + 3 titik dengar + garis triangulasi + lingkaran sumber + legenda.
export function drawFullMap(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,5,12,0.94)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('PETA DEEP SPACE — SEKTOR TELINGA', 640, 52);
  ctx.fillStyle = '#9fc4ff';
  ctx.font = '15px sans-serif';
  ctx.fillText('Tiga anomali · tiga titik dengar · garis hijau = triangulasi menuju sumber', 640, 80);
  // Area peta: 100..1180 x 110..600 (skala 1080/1280).
  const ox = 100, oy = 110, s = 1080 / 1280;
  const P = (wx, wy) => ({ x: ox + wx * s, y: oy + wy * s });
  // Garis orbit elips redup sebagai latar peta.
  ctx.strokeStyle = 'rgba(120,160,255,0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(640, 355, 420 - i * 110, 190 - i * 45, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Lingkaran sumber + garis triangulasi dari titik dengar.
  const src = state.target;
  const sp = P(src.x, src.y);
  ctx.strokeStyle = 'rgba(57,217,138,0.8)';
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, state.sourceRadius * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const p of state.points) {
    const pp = P(p.x, p.y);
    ctx.strokeStyle = 'rgba(57,217,138,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pp.x, pp.y);
    ctx.lineTo(sp.x, sp.y);
    ctx.stroke();
  }
  // Anomali: titik pijar + cincin + nama di bawah (satu label tiap anomali).
  ctx.textAlign = 'center';
  for (const a of state.anomalies) {
    const ap = P(a.x, a.y);
    const glow = ctx.createRadialGradient(ap.x, ap.y, 0, ap.x, ap.y, 34);
    glow.addColorStop(0, a.color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ap.x, ap.y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ap.x, ap.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(4,8,18,0.85)';
    const label = a.name + (a === src ? ' — TARGET' : '');
    ctx.font = 'bold 15px sans-serif';
    const tw = ctx.measureText(label).width;
    ctx.fillRect(ap.x - tw / 2 - 8, ap.y + 26, tw + 16, 24);
    ctx.fillStyle = '#e8f2ff';
    ctx.fillText(label, ap.x, ap.y + 43);
  }
  // Titik dengar: lingkaran bernomor.
  for (const p of state.points) {
    const pp = P(p.x, p.y);
    ctx.fillStyle = p.visited ? '#39d98a' : '#0a1424';
    ctx.strokeStyle = p.visited ? '#39d98a' : '#8fb8e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pp.x, pp.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.visited ? '#04120a' : '#cfe4ff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(String(p.n), pp.x, pp.y + 5);
  }
  // Label lingkaran sumber — di bawah lingkaran, jauh dari label anomali.
  ctx.fillStyle = '#39d98a';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('ZONA SUMBER — radius ' + state.sourceRadius + ' px', sp.x, sp.y + state.sourceRadius * s + 28);
  // Kapal: segitiga putih besar + label.
  const kp = P(state.ship.x, state.ship.y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(kp.x, kp.y - 12);
  ctx.lineTo(kp.x + 10, kp.y + 9);
  ctx.lineTo(kp.x - 10, kp.y + 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8f2ff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('TELINGA', kp.x, kp.y + 28);
  // Legenda bawah — satu baris, tidak menabrak apa pun.
  ctx.fillStyle = '#9fc4ff';
  ctx.font = '14px sans-serif';
  ctx.fillText('● Anomali   ○ Titik dengar (hijau = sudah dikunjungi)   - - Garis triangulasi   △ Kapal TELINGA   M = tutup peta', 640, 668);
  ctx.restore();
}

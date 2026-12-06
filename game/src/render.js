// PEMBURU SINYAL v3 — render.js
// Satu tugas: menggambar state ke canvas. Tidak ada logika game.
// Semua teks memakai posisi tetap dengan ruang sendiri:
// HUD di atas, banner di bawah HUD, kartu kiri-bawah, log kanan-bawah.

import { FRAGMENTS, PALETTE, PLANET_A, PLANET_B, RELAY, VIEW } from './config.js';

const TAU = Math.PI * 2;

function fmtTime(s) {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---- latar: bintang + nebula -------------------------------------------
export function drawBackground(ctx, stars, nebulae, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, PALETTE.space1);
  g.addColorStop(1, PALETTE.space0);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  for (const n of nebulae) {
    ctx.save();
    ctx.globalAlpha = n.alpha;
    ctx.fillStyle = n.color;
    ctx.beginPath();
    ctx.ellipse(n.x, n.y, n.rx, n.ry, 0.4, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  for (const s of stars) {
    const tw = 0.55 + 0.45 * Math.sin(t * 1.6 + s.phase);
    ctx.globalAlpha = tw;
    ctx.fillStyle = s.warm ? '#ffe9c4' : '#cfe8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---- planet SUARA 7: besar, bercincin, gradien atmosfer ----------------
export function drawPlanet(ctx, p, t) {
  // Halo atmosfer.
  const halo = ctx.createRadialGradient(p.x, p.y, p.r * 0.85, p.x, p.y, p.r * 1.28);
  halo.addColorStop(0, 'rgba(127, 212, 255, 0.28)');
  halo.addColorStop(0.6, 'rgba(127, 212, 255, 0.10)');
  halo.addColorStop(1, 'rgba(127, 212, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r * 1.28, 0, TAU);
  ctx.fill();

  // Separuh cincin belakang (di balik planet).
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.ringTilt);
  ctx.strokeStyle = 'rgba(200, 170, 255, 0.55)';
  ctx.lineWidth = p.r * 0.10;
  ctx.beginPath();
  ctx.ellipse(0, 0, p.r * 1.55, p.r * 0.42, 0, Math.PI, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 210, 140, 0.35)';
  ctx.lineWidth = p.r * 0.045;
  ctx.beginPath();
  ctx.ellipse(0, 0, p.r * 1.32, p.r * 0.36, 0, Math.PI, TAU);
  ctx.stroke();
  ctx.restore();

  // Badan planet: gradien cahaya dari kiri-atas.
  const body = ctx.createRadialGradient(p.x - p.r * 0.45, p.y - p.r * 0.5, p.r * 0.1, p.x, p.y, p.r);
  body.addColorStop(0, PALETTE.planetLight);
  body.addColorStop(0.35, PALETTE.planetBand);
  body.addColorStop(0.7, PALETTE.planetMid);
  body.addColorStop(1, PALETTE.planetDeep);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, TAU);
  ctx.fill();

  // Pita awan + kawah, terpotong lingkaran planet.
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, TAU);
  ctx.clip();
  const bands = [
    { y: -0.55, h: 0.16, c: 'rgba(255, 200, 140, 0.35)' },
    { y: -0.28, h: 0.10, c: 'rgba(255, 255, 255, 0.18)' },
    { y: -0.05, h: 0.18, c: 'rgba(200, 107, 255, 0.30)' },
    { y: 0.22, h: 0.12, c: 'rgba(255, 179, 107, 0.28)' },
    { y: 0.48, h: 0.14, c: 'rgba(20, 10, 50, 0.35)' },
    { y: 0.72, h: 0.10, c: 'rgba(127, 212, 255, 0.22)' },
  ];
  for (const b of bands) {
    ctx.fillStyle = b.c;
    ctx.fillRect(p.x - p.r, p.y + b.y * p.r - (b.h * p.r) / 2, p.r * 2, b.h * p.r);
  }
  // Badai: pusaran elips di kiri-bawah planet.
  ctx.save();
  ctx.translate(p.x - p.r * 0.35, p.y + p.r * 0.35);
  ctx.rotate(0.5);
  ctx.strokeStyle = 'rgba(255, 230, 180, 0.55)';
  ctx.lineWidth = Math.max(3, p.r * 0.02);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * (0.22 - i * 0.05), p.r * (0.11 - i * 0.025), 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  // Kawah.
  ctx.fillStyle = 'rgba(30, 12, 60, 0.35)';
  const craters = [[0.3, -0.4, 0.09], [0.5, 0.1, 0.06], [-0.1, 0.6, 0.07], [0.15, -0.15, 0.05]];
  for (const [cx, cy, cr] of craters) {
    ctx.beginPath();
    ctx.arc(p.x + cx * p.r, p.y + cy * p.r, cr * p.r, 0, TAU);
    ctx.fill();
  }
  // Terminator: sisi gelap kanan-bawah.
  const dark = ctx.createRadialGradient(p.x + p.r * 0.6, p.y + p.r * 0.6, p.r * 0.2, p.x, p.y, p.r * 1.1);
  dark.addColorStop(0, 'rgba(2, 4, 16, 0.55)');
  dark.addColorStop(1, 'rgba(2, 4, 16, 0)');
  ctx.fillStyle = dark;
  ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
  ctx.restore();

  // Separuh cincin depan (di depan planet).
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.ringTilt);
  ctx.strokeStyle = 'rgba(220, 195, 255, 0.75)';
  ctx.lineWidth = p.r * 0.10;
  ctx.beginPath();
  ctx.ellipse(0, 0, p.r * 1.55, p.r * 0.42, 0, 0, Math.PI);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 220, 150, 0.5)';
  ctx.lineWidth = p.r * 0.045;
  ctx.beginPath();
  ctx.ellipse(0, 0, p.r * 1.32, p.r * 0.36, 0, 0, Math.PI);
  ctx.stroke();
  ctx.restore();

  // Label planet: di atas planet bila muat, kalau tidak di permukaan atas planet.
  ctx.save();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold ${Math.round(p.r * 0.085)}px sans-serif`;
  ctx.textAlign = 'center';
  const labelY = p.y - p.r * 1.42;
  if (labelY > 66) {
    ctx.fillText(p.name, p.x, labelY);
  } else if (p.r > 200) {
    ctx.fillText(p.name, p.x, p.y - p.r * 0.72);
  } else {
    ctx.fillText(p.name, p.x, p.y + p.r * 1.45);
  }
  ctx.restore();
}

// ---- relay derelict + busur sinyal (mengisi tengah-kiri) ---------------
export function drawRelay(ctx, debris, t) {
  const { x, y } = RELAY;
  // Puing di sekitar relay.
  ctx.fillStyle = 'rgba(160, 175, 195, 0.7)';
  for (const d of debris) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, TAU);
    ctx.fill();
  }
  // Badan stasiun rusak: panel gelap + rangka.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#3a4356';
  roundRect(ctx, -78, -26, 156, 52, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.relayHull;
  roundRect(ctx, -62, -18, 124, 36, 6);
  ctx.fill();
  ctx.fillStyle = '#2c3444';
  ctx.fillRect(-40, -18, 10, 36);
  ctx.fillRect(8, -18, 10, 36);
  ctx.fillRect(48, -18, 6, 36);
  // Antena patah miring.
  ctx.strokeStyle = '#aab6c8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(60, -10);
  ctx.lineTo(108, -52);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(108, -52, 12, 0, TAU);
  ctx.stroke();
  // Panel surya retak di kiri.
  ctx.fillStyle = '#1d3a6e';
  ctx.save();
  ctx.translate(-96, 6);
  ctx.rotate(0.35);
  ctx.fillRect(-34, -12, 68, 24);
  ctx.strokeStyle = '#5f8fd0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(34, 0);
  ctx.moveTo(0, -12); ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.restore();
  // Lampu darurat berkedip.
  const blink = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.2));
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ff5a5a';
  ctx.beginPath();
  ctx.arc(-58, -22, 6, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
  // Label relay.
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RELAY DERELICT — KV-9', x, y + 52);
}

// Busur sinyal melengkung dari relay ke planet + pulsa berjalan.
export function drawSignalArc(ctx, planet, t) {
  const x0 = RELAY.x + 70;
  const y0 = RELAY.y - 20;
  const x1 = planet.x - planet.r * 0.75;
  const y1 = planet.y - planet.r * 0.35;
  const cx = (x0 + x1) / 2;
  const cy = Math.min(y0, y1) - 120;
  ctx.save();
  ctx.strokeStyle = 'rgba(63, 210, 255, 0.65)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 14]);
  ctx.lineDashOffset = -t * 30;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);
  // Tiga pulsa berjalan di sepanjang busur.
  for (let i = 0; i < 3; i++) {
    const u = ((t * 0.18 + i / 3) % 1);
    const ix = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
    const iy = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
    ctx.fillStyle = '#8fe6ff';
    ctx.beginPath();
    ctx.arc(ix, iy, 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(143, 230, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(ix, iy, 11, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// ---- kapal TELINGA: 2x lebih besar, cincin sinyal -----------------------
export function drawShip(ctx, ship, t) {
  const { x, y, angle } = ship;
  // Jejak api.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = PALETTE.shipAccent;
  ctx.beginPath();
  ctx.arc(x - Math.cos(angle) * 62, y - Math.sin(angle) * 62, ship.thrusting ? 14 : 7, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Cincin sinyal konsentris di sekitar kapal (telinga yang mendengar).
  ctx.save();
  ctx.strokeStyle = 'rgba(63, 210, 255, 0.5)';
  ctx.lineWidth = 2;
  const pulse = (t * 40) % 40;
  ctx.beginPath();
  ctx.arc(x, y, 78 + pulse * 0.4, 0, TAU);
  ctx.globalAlpha = 0.55 - pulse * 0.012;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.setLineDash([6, 10]);
  ctx.lineDashOffset = -t * 18;
  ctx.strokeStyle = 'rgba(255, 215, 94, 0.45)';
  ctx.beginPath();
  ctx.arc(x, y, 96, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Badan kapal, menghadap angle.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Lambung utama: panjang ~120 px.
  ctx.fillStyle = PALETTE.shipHull;
  ctx.beginPath();
  ctx.moveTo(62, 0);
  ctx.lineTo(30, -20);
  ctx.lineTo(-38, -22);
  ctx.lineTo(-58, -10);
  ctx.lineTo(-58, 10);
  ctx.lineTo(-38, 22);
  ctx.lineTo(30, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.shipDark;
  ctx.fillRect(-38, -22, 68, 7);
  ctx.fillRect(-38, 15, 68, 7);
  // Telinga: parabola penangkap sinyal di atas lambung.
  ctx.strokeStyle = PALETTE.shipAccent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(8, -30, 26, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(8, -30, 5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.shipDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, -24);
  ctx.lineTo(8, -14);
  ctx.stroke();
  // Jendela kokpit + lampu.
  ctx.fillStyle = '#123a5e';
  ctx.beginPath();
  ctx.arc(38, 0, 9, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.green;
  ctx.fillRect(-48, -4, 8, 8);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-20, -3, 6, 6);
  ctx.fillRect(-6, -3, 6, 6);
  ctx.restore();
}

// ---- fragmen: suar berdenyut -------------------------------------------
export function drawFragments(ctx, state, t) {
  for (const f of FRAGMENTS) {
    const found = state.found.includes(f.id);
    const pulse = 0.6 + 0.4 * Math.sin(t * 3 + f.id);
    if (found) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = PALETTE.green;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 14, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = PALETTE.green;
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`F${f.id} ✓`, f.x, f.y - 22);
      ctx.restore();
      continue;
    }
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(f.x, f.y - 16);
    ctx.lineTo(f.x + 12, f.y);
    ctx.lineTo(f.x, f.y + 16);
    ctx.lineTo(f.x - 12, f.y);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.35 * pulse;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 26, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0a1030';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`F${f.id}`, f.x, f.y + 4);
    ctx.restore();
  }
}

// ---- HUD atas: judul kiri, angka kanan, tanpa tumpang -------------------
export function drawHUD(ctx, state) {
  ctx.save();
  ctx.fillStyle = PALETTE.hudBg;
  ctx.fillRect(0, 0, VIEW.w, 56);
  ctx.strokeStyle = PALETTE.hudLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(VIEW.w, 56);
  ctx.stroke();

  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('PEMBURU SINYAL v3', 16, 20);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '15px sans-serif';
  ctx.fillText('Misi deep-space · Planet SUARA 7', 16, 42);

  // Blok angka kanan: posisi tetap, jarak antar blok lega.
  ctx.textAlign = 'left';
  // FUEL + bar.
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FUEL', 560, 18);
  ctx.fillStyle = '#12334a';
  roundRect(ctx, 560, 28, 150, 14, 7);
  ctx.fill();
  const fw = Math.max(0, (state.fuel / 100) * 150);
  ctx.fillStyle = state.fuel > 30 ? PALETTE.green : PALETTE.red;
  if (fw > 0) { roundRect(ctx, 560, 28, fw, 14, 7); ctx.fill(); }
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`${Math.ceil(state.fuel)}%`, 718, 35);
  // WAKTU.
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('WAKTU', 790, 18);
  ctx.fillStyle = state.timeLeft < 60 ? PALETTE.red : PALETTE.text;
  ctx.font = 'bold 20px monospace';
  ctx.fillText(fmtTime(state.timeLeft), 790, 40);
  // SINYAL.
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('SINYAL', 920, 18);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px monospace';
  ctx.fillText(String(state.sinyal), 920, 40);
  // FRAGMEN.
  ctx.fillStyle = PALETTE.dim;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FRAGMEN', 1060, 18);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`${state.found.length}/5`, 1060, 40);
  ctx.restore();
}

// ---- banner discovery: di bawah HUD, tengah -----------------------------
export function drawBanner(ctx, banner) {
  if (!banner) return;
  const w = 660;
  const x = (VIEW.w - w) / 2;
  const y = 70;
  ctx.save();
  ctx.globalAlpha = Math.min(1, banner.t);
  ctx.fillStyle = 'rgba(10, 26, 10, 0.88)';
  roundRect(ctx, x, y, w, 58, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 58, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`★ ${banner.title} ★`, VIEW.w / 2, y + 19);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '16px sans-serif';
  ctx.fillText(banner.sub, VIEW.w / 2, y + 43);
  ctx.restore();
}

// ---- kartu pesan fragmen: kiri-bawah, teks terbaca ----------------------
export function drawCard(ctx, frag) {
  const x = 16;
  const y = VIEW.h - 166;
  const w = 384;
  const h = 150;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 12, 28, 0.88)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudLine;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(frag ? frag.name : 'KARTU PESAN — BELUM ADA FRAGMEN', x + 16, y + 12);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '14px sans-serif';
  const lines = frag ? frag.card : ['Terbang ke suar emas (F1–F5),',
    'tekan E untuk scan. Fragmen yang',
    'ditemukan akan tampil di sini.'];
  lines.forEach((ln, i) => ctx.fillText(ln, x + 16, y + 42 + i * 22));
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '13px sans-serif';
  ctx.fillText(frag ? `Nilai sinyal: +${frag.value}` : 'Scan radius 190 km · biaya 5 fuel', x + 16, y + 118);
  ctx.restore();
}

// ---- log transmisi: kanan-bawah -----------------------------------------
export function drawLog(ctx, state) {
  const x = VIEW.w - 416;
  const y = VIEW.h - 166;
  const w = 400;
  const h = 150;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 12, 28, 0.88)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudLine;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.hudLine;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('LOG TRANSMISI', x + 16, y + 12);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '13px monospace';
  const entries = state.log.slice(-4);
  entries.forEach((ln, i) => ctx.fillText(`› ${ln}`, x + 16, y + 40 + i * 22));
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '13px sans-serif';
  ctx.fillText(state.hint, x + 16, y + 122);
  ctx.restore();
}

// ---- cincin scan + petunjuk kontrol -------------------------------------
export function drawScan(ctx, scan) {
  if (!scan) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, scan.alpha);
  ctx.strokeStyle = '#8fe6ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(scan.x, scan.y, scan.r, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = Math.max(0, scan.alpha) * 0.4;
  ctx.beginPath();
  ctx.arc(scan.x, scan.y, scan.r * 0.7, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

export function drawHint(ctx) {
  ctx.save();
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WASD / panah: dorong   ·   E / Spasi: scan   ·   R: ulang misi', VIEW.w / 2, VIEW.h - 8);
  ctx.restore();
}

// ---- overlay judul / menang / kalah -------------------------------------
function drawOverlay(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 5, 16, 0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent;
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText(title, VIEW.w / 2, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '19px sans-serif';
  lines.forEach((ln, i) => ctx.fillText(ln, VIEW.w / 2, 320 + i * 32));
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('TEKAN ENTER UNTUK MULAI', VIEW.w / 2, 500);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '15px sans-serif';
  ctx.fillText('WASD / panah: dorong  ·  E / Spasi: scan  ·  R: ulang misi', VIEW.w / 2, 540);
  ctx.restore();
}

// ---- gambar utama --------------------------------------------------------
export function draw(ctx, state, sky) {
  const planet = state.scene === 'B' ? PLANET_B : PLANET_A;
  drawBackground(ctx, sky.stars, sky.nebulae, state.elapsed);
  drawPlanet(ctx, planet, state.elapsed);
  if (state.scene === 'A') {
    drawSignalArc(ctx, planet, state.elapsed);
    drawRelay(ctx, sky.debris, state.elapsed);
  }
  // Varian B: cincin pendengar konsentris menyeberang frame.
  if (state.scene === 'B') {
    ctx.save();
    ctx.strokeStyle = 'rgba(63, 210, 255, 0.35)';
    ctx.lineWidth = 2;
    for (const r of [150, 260, 380, 510]) {
      ctx.beginPath();
      ctx.arc(state.ship.x, state.ship.y, r, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    drawRelay(ctx, sky.debris, state.elapsed);
  }
  drawFragments(ctx, state, state.elapsed);
  drawScan(ctx, state.scan);
  drawShip(ctx, state.ship, state.elapsed);
  drawHUD(ctx, state);
  drawBanner(ctx, state.banner);
  drawCard(ctx, state.card);
  drawLog(ctx, state);
  drawHint(ctx);
  if (state.mode === 'title') {
    drawOverlay(ctx, 'PEMBURU SINYAL', [
      'Kapal TELINGA mendengar planet SUARA 7 yang memanggil.',
      'Kumpulkan 5 fragmen sinyal sebelum fuel atau waktu habis.',
      'Fuel dan waktu membuat setiap rute jadi keputusan.',
    ], PALETTE.hudLine);
  } else if (state.mode === 'won') {
    drawOverlay(ctx, 'KOOR SUARA 7 LENGKAP', [
      `Sinyal terkumpul: ${state.sinyal} — semua fragmen ditemukan.`,
      'Planet SUARA 7 menjawab. Misi selesai.',
    ], PALETTE.gold);
  } else if (state.mode === 'lost') {
    drawOverlay(ctx, 'SINYAL HILANG', [
      `Fragmen ${state.found.length}/5 · Sinyal ${state.sinyal}.`,
      'SUARA 7 kembali diam. Coba rute yang lebih hemat fuel.',
    ], PALETTE.red);
  }
}

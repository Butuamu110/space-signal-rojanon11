// render.js — semua gambar: latar deep space, planet, anomali, kapal, HUD.
// Satu tugas: menggambar satu frame dari state. Tidak ada logika game di sini.
// RNG ber-seed (mulberry32 1107) untuk bintang + debu — gambar deterministik.

import { ANOMALIES } from './signals.js';
import { waveValue, PATTERNS } from './decoder.js';
import { fmtTime } from './fuel.js';
import { FRAGMENTS, fullLogLines } from './transmissionLog.js';
import { drawMinimap, drawFullMap, MINIMAP } from './deepMap.js';

export const W = 1280;
export const H = 720;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Bintang: 260, 5% besar berpijar. Debu: 40 partikel melayang pelan.
const rngStars = mulberry32(1107);
const STARS = [];
for (let i = 0; i < 260; i++) {
  STARS.push({
    x: rngStars() * W, y: rngStars() * H,
    r: rngStars() < 0.05 ? 2.2 + rngStars() * 1.2 : 0.6 + rngStars() * 0.9,
    big: rngStars() < 0.05,
    tw: rngStars() * Math.PI * 2,
  });
}
const rngDust = mulberry32(1109);
const DUST = [];
for (let i = 0; i < 40; i++) {
  DUST.push({ x: rngDust() * W, y: rngDust() * H, s: 4 + rngDust() * 10, a: 0.25 + rngDust() * 0.4 });
}

function panel(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.fillStyle = fill || 'rgba(6,12,26,0.85)';
  ctx.strokeStyle = 'rgba(120,180,255,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Potong teks dengan "…" bila melebihi lebar maksimum.
function fitText(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}

// Label dunia dengan chip gelap di belakangnya — selalu terbaca, tidak menabrak.
function worldLabel(ctx, text, cx, y, color) {
  ctx.save();
  ctx.font = 'bold 14px sans-serif';
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(4,8,18,0.85)';
  ctx.fillRect(cx - tw / 2 - 8, y - 16, tw + 16, 22);
  ctx.fillStyle = color || '#e8f2ff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, cx, y);
  ctx.restore();
}

function drawBackground(ctx, t) {
  ctx.fillStyle = '#04060f';
  ctx.fillRect(0, 0, W, H);
  // Nebula ungu/biru sangat redup.
  const neb = [
    { x: 220, y: 150, r: 300, c: 'rgba(88,60,180,0.10)' },
    { x: 1050, y: 180, r: 260, c: 'rgba(40,90,180,0.10)' },
    { x: 640, y: 620, r: 340, c: 'rgba(60,40,140,0.08)' },
  ];
  for (const n of neb) {
    const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    g.addColorStop(0, n.c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }
  // Bintang.
  for (const s of STARS) {
    const a = s.big ? 0.55 + 0.45 * Math.sin(t * 1.4 + s.tw) : 0.85;
    ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    if (s.big) {
      ctx.fillStyle = 'rgba(160,200,255,0.25)';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Garis orbit elips redup.
  ctx.strokeStyle = 'rgba(120,160,255,0.13)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(640, 380, 520, 230, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 380, 380, 160, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Debu bintang melayang.
  for (const d of DUST) {
    const dx = (d.x + t * d.s) % W;
    ctx.fillStyle = 'rgba(180,210,255,' + d.a.toFixed(2) + ')';
    ctx.fillRect(dx, d.y, 1.5, 1.5);
  }
}

// Planet SUARA 7: besar, bercincin, bergradasi + atmosfer glow. Dua planet kecil jauh.
function drawPlanets(ctx, t) {
  // Planet kecil abu di kiri atas, oranye di kanan tengah.
  const small = [
    { x: 200, y: 160, r: 38, c1: '#8a8f98', c2: '#3a3f47' },
    { x: 1180, y: 420, r: 28, c1: '#c97e3e', c2: '#5e3016' },
  ];
  for (const p of small) {
    const g = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.1, p.x, p.y, p.r);
    g.addColorStop(0, p.c1);
    g.addColorStop(1, p.c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.arc(p.x - p.r * 0.3, p.y + p.r * 0.2, p.r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  // SUARA 7 — hero kanan bawah: gradien teal + glow atmosfer + cincin 2 lapis.
  const px = 1030, py = 580, pr = 125;
  const glow = ctx.createRadialGradient(px, py, pr * 0.7, px, py, pr * 1.5);
  glow.addColorStop(0, 'rgba(46,160,180,0.20)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(px, py, pr * 1.5, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(px - 40, py - 45, 10, px, py, pr);
  g.addColorStop(0, '#1e6f7a');
  g.addColorStop(0.55, '#14606c');
  g.addColorStop(1, '#0a2e3a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fill();
  // Tekstur: kawah + pita awan samar.
  ctx.fillStyle = 'rgba(10,40,50,0.5)';
  ctx.beginPath(); ctx.arc(px - 45, py + 20, 16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(px + 30, py - 30, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(px + 55, py + 45, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,235,0.20)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(px, py - 18, pr * 0.92, pr * 0.2, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.strokeStyle = 'rgba(140,220,235,0.12)';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.ellipse(px, py + 26, pr * 0.95, pr * 0.22, 0, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
  // Cincin elips tipis 2 lapis (miring, di belakang + di depan planet).
  ctx.strokeStyle = 'rgba(180,225,240,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(px, py, pr * 1.45, pr * 0.34, -0.18, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.strokeStyle = 'rgba(180,225,240,0.30)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(px, py, pr * 1.62, pr * 0.4, -0.18, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.strokeStyle = 'rgba(180,225,240,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(px, py, pr * 1.45, pr * 0.34, -0.18, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
}

// Anomali + triangulasi: titik pijar, cincin denyut, garis putus-putus hijau,
// lingkaran sumber, simpul titik dengar bernomor, label dunia di bawah sumber.
function drawAnomalies(ctx, S, t) {
  const src = S.target;
  // Garis triangulasi dari 3 titik dengar ke lingkaran sumber (hanya target aktif).
  ctx.save();
  ctx.strokeStyle = 'rgba(57,217,138,0.6)';
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 1.5;
  for (const p of S.points) {
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(src.x, src.y);
    ctx.stroke();
  }
  // Lingkaran sumber: radius menyempit per kunjungan.
  ctx.strokeStyle = S.visitedCount >= 3 ? 'rgba(57,217,138,0.95)' : 'rgba(57,217,138,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(src.x, src.y, S.sourceRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Semua anomali: pijar + cincin denyut.
  for (const a of ANOMALIES) {
    const pulse = 40 + 30 * (0.5 + 0.5 * Math.sin(t * 1.6 * a.pulse));
    const glow = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, pulse + 26);
    glow.addColorStop(0, a.color);
    glow.addColorStop(0.35, a.color + '44');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(a.x, a.y, pulse + 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = a.color;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(a.x, a.y, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(a.x, a.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Label anomali — HANYA di bawah titik sumber, dengan chip gelap.
  // Nama di +96, label zona di +126: jarak 30 px, tidak pernah bertumpuk.
  // Label zona digeser -50 px ke kiri: menjauhi cincin planet SUARA 7.
  // Saat overlay besar (log/peta penuh) menutupi dunia, label dunia disembunyikan.
  if (!S.bigLog && !S.showMap) {
    worldLabel(ctx, src.name, src.x, src.y + 96, '#e8f2ff');
    if (S.visitedCount < 3) {
      worldLabel(ctx, 'ZONA SUMBER', src.x - 50, src.y + 126, '#39d98a');
    } else {
      worldLabel(ctx, 'SUMBER TERUNGKAP — TEKAN E', src.x - 50, src.y + 126, '#39d98a');
    }
  }
  // Titik dengar: lingkaran kecil + nomor 1/2/3.
  for (const p of S.points) {
    ctx.fillStyle = p.visited ? '#39d98a' : '#0a1424';
    ctx.strokeStyle = p.visited ? '#39d98a' : '#8fb8e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (p.visited) {
      ctx.strokeStyle = 'rgba(57,217,138,0.5)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 20 + 4 * Math.sin(t * 3), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = p.visited ? '#04120a' : '#cfe4ff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(p.n), p.x, p.y + 0.5);
  }
  ctx.restore();
}

// Kapal TELINGA 54 px: badan putih-biru + parabola besar + gelombang memancar.
function drawShip(ctx, S, t) {
  const ship = S.ship;
  ctx.save();
  // Jejak thrust (api oranye memudar di belakang kapal).
  for (const p of ship.trail) {
    ctx.fillStyle = 'rgba(255,170,60,' + (p.life * 0.8).toFixed(2) + ')';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5 * p.life + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Gelombang sinyal: 3 cincin cyan memancar tiap 1,2 detik.
  for (let k = 0; k < 3; k++) {
    const ph = (ship.ringPhase + k / 3) % 1;
    const r = 30 + ph * 70;
    ctx.strokeStyle = 'rgba(87,230,255,' + (0.55 * (1 - ph)).toFixed(2) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Scan ping (SPASI): cincin membesar dari kapal.
  if (S.scan.active) {
    ctx.strokeStyle = 'rgba(120,220,255,' + Math.max(0, 1 - S.scan.r / 300).toFixed(2) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, S.scan.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Badan kapal — digambar menghadap arah gerak.
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  ctx.fillStyle = '#dfe9ff';
  ctx.strokeStyle = '#7fb2e8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -27);
  ctx.lineTo(16, 12);
  ctx.lineTo(9, 20);
  ctx.lineTo(-9, 20);
  ctx.lineTo(-16, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2f6fb2';
  ctx.beginPath();
  ctx.arc(0, -6, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#57e6ff';
  ctx.fillRect(-14, 8, 6, 10);
  ctx.fillRect(8, 8, 6, 10);
  // Lampu navigasi berkedip (merah kiri, hijau kanan).
  const blink = Math.sin(t * 4) > 0;
  ctx.fillStyle = blink ? '#ff5a5a' : '#7a2a2a';
  ctx.beginPath(); ctx.arc(-16, 12, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = blink ? '#39d98a' : '#1d5c3a';
  ctx.beginPath(); ctx.arc(16, 12, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Parabola BESAR (piringan 30 px) menghadap sumber sinyal — digambar tanpa rotasi badan.
  const da = S.dishAngle;
  const dx = ship.x + Math.cos(da) * 20;
  const dy = ship.y + Math.sin(da) * 20;
  ctx.save();
  ctx.translate(dx, dy);
  ctx.rotate(da);
  ctx.fillStyle = '#e8f2ff';
  ctx.strokeStyle = '#9fc4ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 15, -Math.PI / 2.6, Math.PI / 2.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#cfe4ff';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(20, 0);
  ctx.stroke();
  ctx.fillStyle = '#57e6ff';
  ctx.beginPath();
  ctx.arc(20, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// HUD — zona label ketat: tiap panel punya tempat sendiri, tidak ada teks tumpang teks.
function drawHUD(ctx, S) {
  const pct = S.strength;
  // Kiri atas — panel judul (HANYA judul, tidak ada teks lain di dekatnya).
  panel(ctx, 16, 14, 340, 92);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('PEMBURU SINYAL', 32, 46);
  ctx.fillStyle = '#cfe4ff';
  ctx.font = '14px sans-serif';
  ctx.fillText('Kapal TELINGA', 32, 68);
  ctx.fillText('Target: ' + S.target.name + ' · Fragmen ' + S.fragments + '/3', 32, 88);
  ctx.restore();
  // Tengah atas — panel kekuatan sinyal.
  panel(ctx, 470, 14, 340, 118);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fc4ff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('KEKUATAN SINYAL', 486, 36);
  ctx.fillStyle = pct >= 80 ? '#39d98a' : pct >= 50 ? '#a8e05f' : '#ffb35e';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(pct + '%', 486, 78);
  // Bar 220x16.
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(486, 86, 220, 16);
  ctx.fillStyle = pct >= 80 ? '#39d98a' : pct >= 50 ? '#a8e05f' : '#ffb35e';
  ctx.fillRect(486, 86, Math.round(220 * pct / 100), 16);
  // Panah panas-dingin di ujung kanan bar.
  const arrow = S.heat === 1 ? '▲ PANAS' : S.heat === -1 ? '▼ DINGIN' : '· STABIL';
  ctx.fillStyle = S.heat === 1 ? '#ff8a7a' : S.heat === -1 ? '#7ab8ff' : '#9fc4ff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(arrow, 716, 99);
  // Petunjuk dekode — kata sifat sinyal + tombol E.
  const word = pct >= 80 ? 'JERNIH' : pct >= 50 ? 'CUKUP JERNIH' : pct >= 25 ? 'LEMAH' : 'HAMPIR HILANG';
  ctx.fillStyle = '#d7e6ff';
  ctx.font = '13px sans-serif';
  ctx.fillText(word + ' — tekan E untuk DEKODE', 486, 122);
  ctx.restore();
  // Kanan atas — panel waktu + fuel (terpisah 20 px dari panel tengah).
  panel(ctx, 924, 14, 340, 92);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('WAKTU JENDELA ' + fmtTime(S.timeLeft), 940, 48);
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('FUEL ' + Math.round(S.fuel), 940, 78);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(1030, 66, 120, 12);
  ctx.fillStyle = S.fuel > 30 ? '#39d98a' : '#ff8a5a';
  ctx.fillRect(1030, 66, Math.round(120 * S.fuel / 100), 12);
  ctx.restore();
  // Kanan tengah — mini-map deep space.
  drawMinimap(ctx, S);
  // Kiri bawah — panel log transmisi 420x140, 3 baris 13 px.
  panel(ctx, 16, 566, 420, 140);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('LOG TRANSMISI — apa yang ditemukan', 32, 588);
  ctx.fillStyle = '#d7e6ff';
  ctx.font = '13px sans-serif';
  for (let i = 0; i < 3; i++) {
    const line = S.log[i] || '';
    ctx.fillText(fitText(ctx, line, 388), 32, 612 + i * 22);
  }
  ctx.restore();
  // Bawah tengah — kontrol (satu baris, tidak menabrak panel log).
  ctx.save();
  ctx.fillStyle = '#8fb8e8';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WASD terbang · SPASI scan · E dekode · M peta · 1–4 pola gelombang', 640, 712);
  ctx.restore();
}

// Banner discovery tengah (640x64, hijau) + kartu pesan fragmen (560x112).
function drawBannerAndCard(ctx, S) {
  if (S.banner && S.t < S.banner.until) {
    ctx.save();
    ctx.fillStyle = 'rgba(16,90,48,0.94)';
    ctx.strokeStyle = '#39d98a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(320, 168, 640, 64, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d8ffe9';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(S.banner.text, 640, 208);
    ctx.restore();
  }
  if (S.card) {
    // Kartu di y 392..504: tidak menabrak label sumber (chip mulai y 510)
    // dan tidak menabrak panel log (mulai y 566).
    panel(ctx, 330, 392, 560, 112, 'rgba(8,18,34,0.92)');
    ctx.save();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd75e';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(S.card.title, 348, 416);
    ctx.fillStyle = '#eaf3ff';
    ctx.font = '15px sans-serif';
    for (let i = 0; i < S.card.lines.length; i++) {
      ctx.fillText(S.card.lines[i], 348, 440 + i * 20);
    }
    ctx.restore();
  }
}

// Panel puzzle dekode: gelombang tampil + 4 tombol pola + timer ronde.
function drawDecoder(ctx, S) {
  const dec = S.decode;
  if (!dec.active) return;
  panel(ctx, 390, 270, 500, 210, 'rgba(8,18,34,0.95)');
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('DEKODE — cocokkan pola gelombang', 410, 296);
  ctx.fillStyle = '#d7e6ff';
  ctx.font = '13px sans-serif';
  ctx.fillText('Ronde ' + dec.round + '/3 · ' + dec.timer.toFixed(1) + ' dtk · tekan 1–4', 410, 318);
  // Gelombang tampil (besar).
  const kind = PATTERNS[dec.shown].kind;
  ctx.strokeStyle = '#57e6ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= 200; x++) {
    const px = 410 + x * 1.4;
    const py = 360 - waveValue(kind, x / 200) * 26;
    if (x === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  // Timer bar.
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(410, 392, 460, 8);
  ctx.fillStyle = '#57e6ff';
  ctx.fillRect(410, 392, Math.round(460 * Math.max(0, dec.timer) / 3), 8);
  // 4 tombol pola.
  for (let i = 0; i < 4; i++) {
    const bx = 410 + i * 118;
    const by = 414;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.strokeStyle = 'rgba(160,200,255,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, 106, 52, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#9fc4ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= 80; x++) {
      const px = bx + 12 + x;
      const py = by + 26 - waveValue(PATTERNS[i].kind, x / 80) * 12;
      if (x === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = '#ffd75e';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(String(i + 1), bx + 8, by + 16);
  }
  ctx.restore();
}

// Gelombang statik di tepi layar saat sinyal kuat.
function drawStatic(ctx, S, t) {
  const lvl = S.strength / 100;
  if (lvl < 0.25) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(87,230,255,' + (0.28 * lvl).toFixed(2) + ')';
  ctx.lineWidth = 1.5;
  for (const edge of ['left', 'right']) {
    ctx.beginPath();
    for (let y = 0; y <= 720; y += 12) {
      const x = edge === 'left'
        ? 6 + Math.sin(y / 26 + t * 6) * 5 * lvl
        : 1274 - Math.sin(y / 26 + t * 6) * 5 * lvl;
      if (y === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Panel log BESAR (shot 3-log): 700x420 dengan 3 fragmen lengkap.
function drawBigLog(ctx, S) {
  panel(ctx, 290, 150, 700, 420, 'rgba(6,12,26,0.95)');
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('LOG TRANSMISI — SEMUA FRAGMEN', 314, 184);
  ctx.fillStyle = '#39d98a';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(S.fragments + '/3 FRAGMEN TERDEKODE', 314, 208);
  ctx.fillStyle = '#d7e6ff';
  ctx.font = '14px sans-serif';
  const lines = fullLogLines(S.fragments);
  let y = 232;
  for (const line of lines) {
    if (y > 524) break;
    ctx.fillText(fitText(ctx, line, 652), 314, y);
    y += 20;
  }
  ctx.fillStyle = '#8fb8e8';
  ctx.font = '13px sans-serif';
  ctx.fillText('Fragmen terdekode mengubah target berikut — cerita berantai Kapal TELINGA.', 314, 552);
  ctx.restore();
}

// Satu frame penuh: dunia, lalu HUD, lalu overlay.
export function drawGame(ctx, S) {
  const t = S.t;
  drawBackground(ctx, t);
  drawPlanets(ctx, t);
  drawAnomalies(ctx, S, t);
  drawShip(ctx, S, t);
  drawStatic(ctx, S, t);
  drawHUD(ctx, S);
  drawBannerAndCard(ctx, S);
  drawDecoder(ctx, S);
  if (S.bigLog) drawBigLog(ctx, S);
  if (S.showMap) drawFullMap(ctx, S);
  if (S.flash > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(57,217,138,' + (S.flash * 0.25).toFixed(2) + ')';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

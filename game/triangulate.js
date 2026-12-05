// triangulate.js — triangulasi: 3 titik dengar mempersempit lingkaran sumber.
// Satu tugas: titik dengar per anomali, radius lingkaran sumber, status terungkap.
// Titik dengar diletakkan tetap per anomali (bukan acak) supaya peta mudah dibaca.

// Titik dengar tiap anomali: [x, y] — tersebar mengelilingi sumbernya.
export const LISTEN_POINTS = {
  'SUARA 7': [[640, 250], [610, 420], [1010, 250]],
  'GEMA 3': [[180, 420], [560, 470], [560, 180]],
  'BISIK 9': [[830, 180], [900, 520], [1080, 180]],
};

export function pointsFor(name) {
  return LISTEN_POINTS[name].map(([x, y], i) => ({ x: x, y: y, n: i + 1, visited: false }));
}

// Radius lingkaran sumber: 400 -> 200 -> 80 px per kunjungan; 40 px saat terungkap.
export function sourceRadius(visitedCount) {
  if (visitedCount <= 0) return 400;
  if (visitedCount === 1) return 200;
  if (visitedCount === 2) return 80;
  return 40;
}

// Sumber terungkap hanya bila 3/3 titik dengar dikunjungi.
export function sourceRevealed(visitedCount) {
  return visitedCount >= 3;
}

// Cek kunjungan: titik dengar tercapai bila kapal masuk radius 42 px.
// Kembalikan indeks titik yang baru dikunjungi, atau -1 bila tidak ada.
export function visitCheck(points, shipX, shipY) {
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (!p.visited && Math.hypot(p.x - shipX, p.y - shipY) < 42) {
      p.visited = true;
      return i;
    }
  }
  return -1;
}

// Hitung titik yang sudah dikunjungi.
export function visitedCount(points) {
  let n = 0;
  for (const p of points) if (p.visited) n++;
  return n;
}

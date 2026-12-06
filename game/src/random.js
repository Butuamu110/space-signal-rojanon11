// PEMBURU SINYAL v3 — random.js
// Satu tugas: RNG deterministik (mulberry32) + bintang/nebula tetap.
// Seed sama -> langit sama di setiap run dan setiap screenshot.

// mulberry32: RNG kecil, cepat, deterministik.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Bintang: posisi, radius, dan fase kelip tetap dari seed.
export function makeStars(seed, count, w, h) {
  const rnd = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rnd() * w,
      y: rnd() * h,
      r: 0.6 + rnd() * 1.7,
      phase: rnd() * Math.PI * 2,
      warm: rnd() > 0.82,
    });
  }
  return stars;
}

// Nebula: gumpalan elips besar yang diam di latar.
export function makeNebulae(seed, count, w, h) {
  const rnd = mulberry32(seed + 101);
  const cols = ['#1b2a6b', '#5b2a6b', '#0e4a5a', '#233a7a'];
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({
      x: rnd() * w,
      y: rnd() * h,
      rx: 160 + rnd() * 260,
      ry: 90 + rnd() * 160,
      color: cols[i % cols.length],
      alpha: 0.10 + rnd() * 0.10,
    });
  }
  return out;
}

// Debu di sekitar relay derelict: puing yang diam.
export function makeDebris(seed, cx, cy, count) {
  const rnd = mulberry32(seed + 202);
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2;
    const d = 40 + rnd() * 130;
    out.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.7, r: 1 + rnd() * 2.4 });
  }
  return out;
}

// Catatan: semua generator di atas murni fungsi seed -> array.
// Tidak ada Math.random di game ini: langit v3 identik tiap dibuka.

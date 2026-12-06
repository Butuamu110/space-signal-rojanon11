// PEMBURU SINYAL v3 — config.js
// Satu tugas: semua angka, warna, dan data cerita game di satu tempat.
// Tidak ada logika di sini; world.js yang memakai nilai-nilai ini.

export const VIEW = { w: 1280, h: 800 };

// Planet SUARA 7: raksasa bercincin di separuh kanan frame (varian A).
export const PLANET_A = { x: 905, y: 395, r: 330, ringTilt: -0.32, name: 'SUARA 7' };
// Varian B: planet yang sama, jauh di tepi kanan sebagai tujuan.
export const PLANET_B = { x: 1160, y: 170, r: 118, ringTilt: -0.32, name: 'SUARA 7' };

// Relay derelict: mengisi tengah-kiri frame yang dulu kosong (varian A).
export const RELAY = { x: 175, y: 295 };

export const PALETTE = {
  space0: '#04060f',
  space1: '#0a1030',
  nebulaA: '#1b2a6b',
  nebulaB: '#5b2a6b',
  nebulaC: '#0e4a5a',
  hudBg: 'rgba(4, 10, 26, 0.82)',
  hudLine: '#3fd2ff',
  text: '#eaf6ff',
  dim: '#9fc3d8',
  gold: '#ffd75e',
  green: '#7dffb0',
  red: '#ff6b6b',
  planetDeep: '#2a1a5e',
  planetMid: '#6b3fa0',
  planetBand: '#c86bff',
  planetLight: '#ffb36b',
  atmo: '#7fd4ff',
  shipHull: '#dfe9f2',
  shipDark: '#5a6b7d',
  shipAccent: '#ff9d45',
  relayHull: '#8a94a6',
};

export const TUNING = {
  thrust: 300,        // px/s^2
  drag: 0.35,         // 1/s
  maxSpeed: 260,
  fuelDrainThrust: 2.6, // per detik saat thrust
  fuelDrainIdle: 0.25,  // per detik
  scanCost: 5,
  scanRadius: 190,
  scanCooldown: 1.2,
  timeLimit: 360,     // detik: 6 menit misi
  startFuel: 100,
  bannerSecs: 3.5,
  logMax: 5,
};

// Lima fragmen sinyal. Mengumpulkan semuanya = misi selesai.
// Nilai sinyal: semakin jauh dari start, semakin besar.
export const FRAGMENTS = [
  {
    id: 1, name: 'FRAGMEN 1 — DENYUT PERTAMA', value: 120, x: 300, y: 330,
    card: ['Sinyal berdenyut 7 kali, lalu diam.',
      'Pola ini bukan noise: ia berulang',
      'dengan jeda yang sama persis.'],
    log: 'Fragmen 1: denyut 7x dari relay derelict',
  },
  {
    id: 2, name: 'FRAGMEN 2 — GEMA CINCIN', value: 140, x: 1015, y: 205,
    card: ['Gema memantul dari cincin SUARA 7.',
      'Seseorang pernah memetakan orbit ini',
      'dan meninggalkan penanda di es cincin.'],
    log: 'Fragmen 2: gema dari cincin SUARA 7',
  },
  {
    id: 3, name: 'FRAGMEN 3 — SUARA DALAM', value: 160, x: 1085, y: 625,
    card: ['Di bawah limb planet, sinyal menguat.',
      'Ada struktur — bukan gunung, bukan kawah —',
      'yang menjawab saat kita memanggil.'],
    log: 'Fragmen 3: struktur menjawab dari limb',
  },
  {
    id: 4, name: 'FRAGMEN 4 — PESAN TERBUKA', value: 180, x: 620, y: 705,
    card: ['Pesan terbuka, tanpa sandi:',
      '"Kami mendengar. Datanglah ke SUARA 7.',
      'Bawa telinga kalian, bukan senjata."'],
    log: 'Fragmen 4: pesan terbuka tanpa sandi',
  },
  {
    id: 5, name: 'FRAGMEN 5 — KOOR SUARA 7', value: 200, x: 92, y: 560,
    card: ['Lima suara menjadi satu koor.',
      'SUARA 7 bukan planet mati — ia paduan',
      'suara yang menunggu didengarkan.'],
    log: 'Fragmen 5: koor SUARA 7 lengkap',
  },
];

export const SHIP_START_A = { x: 430, y: 430, angle: -0.5 };
export const SHIP_START_B = { x: 640, y: 400, angle: -Math.PI / 2 };

// Catatan desain (tetap di file config, bukan logika):
// - Bahan bakar + waktu membuat rute jadi keputusan: thrust boros,
//   scan murah tapi ber-cooldown, fragmen jauh bernilai lebih.
// - Discovery mengubah langkah berikut: tiap fragmen menambah SINYAL
//   dan membuka petunjuk lokasi fragmen berikutnya di kartu pesan.
// - Peta menghadiahi yang pergi lebih jauh: fragmen 2 dan 3 ada di
//   cincin/limb planet (jauh), fragmen 5 di tepi kiri terjauh.

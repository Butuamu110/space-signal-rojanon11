// transmissionLog.js — log transmisi + kartu pesan fragmen terdekode.
// Satu tugas: isi cerita berantai (3 fragmen) dan antrean log yang tampil di HUD.
// Tiap fragmen = potongan cerita + petunjuk lokasi anomali berikut.

export const FRAGMENTS = [
  {
    title: 'FRAGMEN 1 — PESAN #01',
    lines: [
      "Pesan #01 — Kapten Rara: 'Sinyal ini bukan gema.",
      "Ia menjawab saat kami memanggil. Ia menunggu.'",
      'Petunjuk: cari GEMA 3 — sumber berdenyut tiga kali.',
    ],
    log: "[FRAGMEN 1] Pesan #01 — Kapten: 'Sinyal ini bukan gema…'",
  },
  {
    title: 'FRAGMEN 2 — PESAN #02',
    lines: [
      "Pesan #02 — Insinyur Bimo: 'Gema ini memantulkan",
      "suara kapal yang belum pernah berlayar.'",
      'Petunjuk: bisikan terakhir dari tepi — BISIK 9.',
    ],
    log: "[FRAGMEN 2] Pesan #02 — Bimo: 'Gema ini memantulkan…'",
  },
  {
    title: 'FRAGMEN 3 — PESAN #03',
    lines: [
      "Pesan #03 — Suara Asing: 'Kami mendengar kalian",
      "sejak lama. Terima kasih sudah datang mendengarkan.'",
      'Misi selesai — semua fragmen terdekode.',
    ],
    log: "[FRAGMEN 3] Pesan #03 — Suara Asing: 'Kami mendengar…'",
  },
];

export function createLog() {
  return [
    '[SISTEM] Jendela sinyal dibuka — 06:28.',
    '[SCAN] Tiga anomali terdeteksi: SUARA 7, GEMA 3, BISIK 9.',
    '[NAV] Kunjungi 3 titik dengar untuk triangulasi SUARA 7.',
  ];
}

// Tambah baris log di paling atas; simpan maksimal 6 baris.
export function addLog(log, line) {
  log.unshift(line);
  if (log.length > 6) log.length = 6;
}

// Baris log untuk panel besar (3-log): teks cerita lengkap tiap fragmen + status.
export function fullLogLines(fragmentsDecoded) {
  const out = [];
  out.push('[SISTEM] Jendela sinyal dibuka — 06:28. Kapal TELINGA mendengarkan.');
  out.push('[SCAN] Tiga anomali terdeteksi: SUARA 7, GEMA 3, BISIK 9.');
  for (let i = 0; i < fragmentsDecoded; i++) {
    out.push(FRAGMENTS[i].log);
    for (const line of FRAGMENTS[i].lines) out.push('    ' + line);
  }
  if (fragmentsDecoded < 3) {
    out.push('[NAV] Fragmen berikut menunggu — terbang ke anomali ' + ['SUARA 7', 'GEMA 3', 'BISIK 9'][fragmentsDecoded] + '.');
  } else {
    out.push('[SISTEM] SEMUA FRAGMEN TERDEKODE — misi pemburu sinyal selesai.');
  }
  return out;
}

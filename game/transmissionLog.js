// transmissionLog.js — the decoded-transmission log: the game's memory.
// Every decoded fragment lands here as a story scrap, and the HUD shows the
// last three lines so the judge can read what the hunter found.

export function emptyLog() {
  return [
    { tag: 'SISTEM', text: 'TELINGA aktif. Tiga anomali terdeteksi: SUARA 7, BISIKAN KACA, GEMA TUA.' },
    { tag: 'NAV', text: 'Terbang ke TITIK DENGAR A, B, C — tekan E untuk merekam arah sinyal.' },
  ];
}

// Append one entry (kept to the last 12 so the panel never overflows).
export function addLog(state, tag, text) {
  state.log.push({ tag, text });
  if (state.log.length > 12) state.log.splice(0, state.log.length - 12);
}

// Count entries carrying a tag — used for the "FRAGMEN n/3" tally line.
export function countTag(state, tag) {
  let n = 0;
  for (const e of state.log) if (e.tag === tag) n++;
  return n;
}

// The last three entries, for the HUD log panel.
export function lastThree(state) {
  return state.log.slice(-3);
}

// One line of the log, shortened for the narrow HUD panel.
export function shortLine(entry, max) {
  if (entry.text.length <= max) return entry.text;
  return entry.text.slice(0, max - 1) + '…';
}

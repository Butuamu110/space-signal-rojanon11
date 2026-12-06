// PEMBURU SINYAL v3 — input.js
// Satu tugas: keyboard -> state input yang dibaca world.js.
// WASD + panah untuk dorong, E/Spasi scan, Enter mulai, R ulang.

export function createInput() {
  return { up: false, down: false, left: false, right: false, scan: false };
}

export function attachInput(input, hooks) {
  const down = (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') { input.up = true; e.preventDefault(); }
    if (k === 's' || k === 'arrowdown') { input.down = true; e.preventDefault(); }
    if (k === 'a' || k === 'arrowleft') { input.left = true; e.preventDefault(); }
    if (k === 'd' || k === 'arrowright') { input.right = true; e.preventDefault(); }
    if (k === 'e' || k === ' ') { input.scan = true; e.preventDefault(); }
    if (k === 'enter' && hooks.onEnter) hooks.onEnter();
    if (k === 'r' && hooks.onRestart) hooks.onRestart();
  };
  const up = (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') input.up = false;
    if (k === 's' || k === 'arrowdown') input.down = false;
    if (k === 'a' || k === 'arrowleft') input.left = false;
    if (k === 'd' || k === 'arrowright') input.right = false;
    if (k === 'e' || k === ' ') input.scan = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

// Catatan: input.scan dibaca tiap frame oleh world.js; cooldown di
// world.js mencegah scan beruntun saat tombol ditahan.

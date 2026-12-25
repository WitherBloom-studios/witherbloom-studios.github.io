/* HUMANARIUM: hold a finger (or a mouse) on a need bar and it says what it is */
'use strict';
D.needTip = {
  food: ['This drops as it gets hungry.', 'Tap the food to fill it up, or hand over a treat.'], water: ['This drops as it gets thirsty.', 'Tap the water to fill it up.'], sleep: ['This drops as it gets tired.', 'It sleeps at night. Tap the bed for a nap.'],
  fun: ['This drops as it gets bored.', 'Tap a toy, or let it play with a friend or a pet.'], clean: ['This drops as it gets dirty.', 'Tap the bath, then rub the mud off.'], loo: ['This drops as it needs to go.', 'It sorts this out alone. I look away.']
};
const NeedTip = {
  id: null, t: 0,
  show(id) { Hints.did('need'); if (this.id !== id) { this.id = id; if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) { } } this.t = 0; this.draw(); },
  hide(wait = 0) { clearTimeout(this.t); if (wait) this.t = setTimeout(() => this.hide(), wait); else { this.id = null; this.draw(); } },
  draw() {
    const b = $('#needtip'), e = this.id && S && $(`#meters [data-m=${this.id}]`), r = e && e.getBoundingClientRect(); document.querySelectorAll('#meters .meter').forEach(m => m.classList.toggle('on', m === e)); if (!r || !r.width || G0.mode !== 'play' || G0.modal) { b.hidden = true; if (!r || G0.modal) this.id = null; return; }
    const h = Needs.card(this.id);
    if (b._h !== h) b.innerHTML = b._h = h; b.hidden = false; const row = innerHeight <= 520 || !Strip.open, z = (Pad.z || 1) * (Set1.t || 1), bw = b.getBoundingClientRect(), w = bw.width, x = row ? clamp(r.left, 8, innerWidth - w - 8) : clamp(r.right + 12, 8, innerWidth - w - 8), y = row ? r.bottom + 10 : clamp(r.top + r.height / 2 - bw.height / 2, 8, innerHeight - bw.height - 8); b.style.transform = `translate(${x / z}px,${y / z}px)`;
  },
  at(x, y) { let b = null, bd = 1e9; document.querySelectorAll('#meters .meter').forEach(m => { const r = m.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Strip.open ? Math.abs(y - r.top - r.height / 2) : Math.max(r.top - y, 0, y - r.bottom), d = dy + dx; if (d < bd) { bd = d; b = m.dataset.m; } }); return bd < 60 ? b : null; },
  init() {
    const M = $('#meters'); let down = 0; const pick1 = e => { clearTimeout(this.t); const id = this.at(e.clientX, e.clientY); if (id) this.show(id); else if (this.id) this.hide(); };
    M.addEventListener('pointerdown', e => { if (G0.modal) return; e.preventDefault(); down = 1; try { M.setPointerCapture(e.pointerId); } catch (x) { } pick1(e); });
    M.addEventListener('pointermove', e => { if (!G0.modal && (down || e.pointerType === 'mouse')) pick1(e); });
    const up = e => { if (!down) return; down = 0; if (this.id) Needs.find(this.id); if (e.pointerType !== 'mouse') this.hide(2600); }; M.addEventListener('pointerup', up); M.addEventListener('pointercancel', up);
    M.addEventListener('pointerleave', e => { if (!down && e.pointerType === 'mouse') this.hide(); }); M.addEventListener('contextmenu', e => e.preventDefault());
  }
};

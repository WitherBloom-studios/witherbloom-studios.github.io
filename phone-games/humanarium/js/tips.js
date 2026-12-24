/* HUMANARIUM: hold a finger (or a mouse) on a need bar and it says what it is */
'use strict';
D.needTip = {
  food: ['This drops as it gets hungry.', 'Tap the food to fill it up, or hand over a treat.'], water: ['This drops as it gets thirsty.', 'Tap the water to fill it up.'], sleep: ['This drops as it gets tired.', 'It sleeps at night. Tap the bed for a nap.'],
  fun: ['This drops as it gets bored.', 'Tap a toy, or let it play with a friend or a pet.'], clean: ['This drops as it gets dirty.', 'Tap the bath, then rub the mud off.'], loo: ['This drops as it needs to go.', 'It sorts this out alone. I look away.']
};
const NeedTip = {
  id: null, t: 0,
  show(id) { if (this.id !== id) { this.id = id; if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) { } } this.t = 0; this.draw(); },
  hide(wait = 0) { clearTimeout(this.t); if (wait) this.t = setTimeout(() => this.hide(), wait); else { this.id = null; this.draw(); } },
  draw() {
    const b = $('#needtip'), e = this.id && S && $(`#meters [data-m=${this.id}]`), r = e && e.getBoundingClientRect(); document.querySelectorAll('#meters .meter').forEach(m => m.classList.toggle('on', m === e)); if (!r || !r.width || G0.mode !== 'play' || G0.modal) { b.hidden = true; if (!r || G0.modal) this.id = null; return; }
    const id = this.id, n = need(id), v = Math.round(S.meters[id]), [what, how] = D.needTip[id], own = ownsAnywhere(id), h = `<b>${n.meter} <em class="${v < 30 ? 'low' : ''}">${v}%</em></b><span>${what} ${v < 30 ? `<em class="low">${esc(S.name)} needs this now!</em>` : v < 60 ? 'Getting low.' : 'Doing fine.'}</span><small>${own ? how : 'There is nothing at home for this. The shop has one.'}</small>`;
    if (b._h !== h) b.innerHTML = b._h = h; b.hidden = false; const row = innerHeight <= 520, w = b.offsetWidth, x = row ? clamp(r.left, 8, innerWidth - w - 8) : r.right + 12, y = row ? r.bottom + 10 : clamp(r.top + r.height / 2 - b.offsetHeight / 2, 8, innerHeight - b.offsetHeight - 8); b.style.transform = `translate(${x}px,${y}px)`;
  },
  at(x, y) { let b = null, bd = 1e9; document.querySelectorAll('#meters .meter').forEach(m => { const r = m.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Math.abs(y - r.top - r.height / 2), d = dy + dx; if (d < bd) { bd = d; b = m.dataset.m; } }); return bd < 60 ? b : null; },
  init() {
    const M = $('#meters'); let down = 0; const pick1 = e => { clearTimeout(this.t); const id = this.at(e.clientX, e.clientY); if (id) this.show(id); else if (this.id) this.hide(); };
    M.addEventListener('pointerdown', e => { if (G0.modal) return; e.preventDefault(); down = 1; try { M.setPointerCapture(e.pointerId); } catch (x) { } pick1(e); });
    M.addEventListener('pointermove', e => { if (!G0.modal && (down || e.pointerType === 'mouse')) pick1(e); });
    const up = e => { if (!down) return; down = 0; if (e.pointerType !== 'mouse') this.hide(1800); }; M.addEventListener('pointerup', up); M.addEventListener('pointercancel', up);
    M.addEventListener('pointerleave', e => { if (!down && e.pointerType === 'mouse') this.hide(); }); M.addEventListener('contextmenu', e => e.preventDefault());
  }
};

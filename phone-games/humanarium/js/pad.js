/* HUMANARIUM: playing with a game controller. The left stick moves the alien's hand, A presses and holds. */
'use strict';
const PADS = { xbox: ['A', 'B', 'X', 'Y'], ps: ['✕', '○', '□', '△'] };
const Pad = {
  on: false, x: 0, y: 0, was: [], sel: null, down: null, wait: 0, layer: null, native: 0, kb: null, rep: 0, n: PADS.xbox,
  XB: /xbox/i.test(navigator.userAgent),
  get() { let l = null; try { for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected && p.buttons.length > 9) { if (!l || p.timestamp > l.timestamp) l = p; } } catch (e) { } return l; },
  start(p) {
    this.on = true; document.body.classList.add('pad'); const ps = /sony|dualshock|dualsense|playstation|054c/i.test(p.id || ''); this.n = ps ? PADS.ps : PADS.xbox; document.body.style.setProperty('--px', `"${this.n[2]}"`); document.body.style.setProperty('--py', `"${this.n[3]}"`); this.size();
    if (!this.cur) { this.cur = el('div', '', '<svg viewBox="0 0 64 64"><path d="M22 6c4-1 7 1 8 5l4 15 1-1c2-3 7-3 9 0 2-2 7-2 9 1 3-1 6 1 7 5 2 8 0 16-5 22-4 5-10 7-16 7-8 0-14-3-19-10L8 38c-2-3-1-6 1-8 3-2 6-1 8 1l5 6-6-23c-1-4 2-7 6-8z"/></svg>'); this.cur.id = 'padcur'; this.cur.setAttribute('aria-hidden', 'true'); document.body.append(this.cur); }
    if (!this.x) { this.x = innerWidth / 2; this.y = innerHeight * .55; } if (S && G0.mode === 'play' && !S.tips.pad) this.hello();
  },
  hello() { S.tips.pad = 1; think('A controller. It has more buttons than my ship. The list is in the menu.', 1); },
  stop() { if (!this.on) return; this.release(true); this.on = false; document.body.classList.remove('pad'); this.size(); this.hot(null); },
  size() { // on a TV everything is read from a sofa
    const z = this.on && innerWidth > innerHeight && innerHeight >= 600 ? clamp(innerHeight / 700, 1.12, 2.6) : 1; if (z !== this.z) { this.z = z; document.body.style.setProperty('--z', z); document.body.classList.toggle('tv', z > 1); }
  },
  /* what is on top right now; the stick can only reach that */
  top() {
    if (this.kb) return this.kb; const c = $('#card'), s = $('#sheet'), d = document.body.dataset; if (c.classList.contains('on')) return c; if (s.classList.contains('on')) return s; if (d.mode === 'intro') return $('#intro'); if (d.jar) return $('#jar'); if (d.trip) return $('#tr-end').classList.contains('on') ? $('#tr-end') : $('#trip'); if (G0.walk) return $('#w-end').classList.contains('on') ? $('#w-end') : $('#walk'); if (d.mode === 'title') return $('#title'); if (d.dress) return $('#dress'); if (d.show) return $('#show'); if (d.mode === 'choose') return $('#choose'); if (d.photo) return $('#photo'); return document.body;
  },
  ctl(e) { return e && e.closest ? e.closest('button,input,#meters,.tag-price') : null; },
  all(root) {
    const L = [], W1 = innerWidth, H1 = innerHeight, inBox = root !== document.body; root.querySelectorAll('button,input,.meter').forEach(e => {
      if (e.disabled || e.hidden) return; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return; const x = r.left + r.width / 2, y = r.top + r.height / 2, seen = x > 0 && y > 0 && x < W1 && y < H1 && (t => t && (e === t || e.contains(t)))(document.elementFromPoint(x, y)); if (!seen && !(inBox && this.scroller(e, root))) return; L.push({ x, y, r, e });
    });
    if (!inBox && G0.mode === 'play' && !G0.modal) { const add = v => { const p = project(v); if (p[2] < 1 && p[0] > 8 && p[1] > 8 && p[0] < W1 - 8 && p[1] < H1 - 8 && document.elementFromPoint(p[0], p[1]) === $('#c')) L.push({ x: p[0], y: p[1], w: 1 }); }; if (G0.view === 'wall') W.cells.forEach(k => add(k.position)); else { all().forEach(a => a.h.root.visible && add(V3(a.h.pos.x, a.h.pos.y + .9, a.h.pos.z))); if (!G0.mini) Object.values(slots).forEach(s => s.g.visible && add(V3(s.g.position.x, .5, s.g.position.z))); } }
    return L;
  },
  scroller(e, root) { for (let q = e.parentElement; q; q = q.parentElement) { const s = getComputedStyle(q); if (/auto|scroll/.test(s.overflowY + s.overflowX) && (q.scrollHeight > q.clientHeight + 2 || q.scrollWidth > q.clientWidth + 2)) return q; if (q === root) break; } return null; },
  hop(dx, dy) { // the d-pad jumps to the next thing that way
    if (dx && this.sel && this.sel.type === 'range') { const i = this.sel; i.value = +i.value + dx * 5; ['input', 'change'].forEach(q => i.dispatchEvent(new Event(q, { bubbles: true }))); return; }
    const root = this.top(), L = this.all(root); let b = null, bd = 1e9; L.forEach(q => { const X = q.r ? clamp(this.x, q.r.left, q.r.right) : q.x, Y = q.r ? clamp(this.y, q.r.top, q.r.bottom) : q.y, a = dx ? (q.x - this.x) * dx : (q.y - this.y) * dy, s = dx ? Math.abs(Y - this.y) : Math.abs(X - this.x); if (a < 6 || q.e && q.e === this.sel) return; const d = a + s * 2.4; if (d < bd) { bd = d; b = q; } }); if (b) this.goTo(b); else { const sc = this.scroller(this.sel || root.firstElementChild || root, root); if (sc) sc.scrollBy(dx * 90, dy * 90); }
  },
  goTo(q) { if (q.e) { q.e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = q.e.getBoundingClientRect(); this.x = r.left + r.width / 2; this.y = r.top + Math.min(r.height * .66, 70 * this.z); } else { this.x = q.x; this.y = q.y; } this.aim(); this.send('pointermove'); },
  main(root) { const L = this.all(root).filter(q => q.e && q.e.id !== 'sheetx'), g = L.find(q => q.e.matches('.btn.go')); return root.id === 'sheet' ? L.find(q => q.e.matches('.row,.tile,.rt,.face')) || L[0] : g || L[L.length - 1]; },
  /* pressing things */
  send(type, o) { const t = this.down ? this.down.t : document.elementFromPoint(this.x, this.y); if (!t) return; t.dispatchEvent(new PointerEvent(type, Object.assign({ bubbles: true, cancelable: true, pointerId: 990, pointerType: 'mouse', isPrimary: true, clientX: this.x, clientY: this.y, button: 0, buttons: this.down ? 1 : 0 }, o))); },
  aim() { const t = document.elementFromPoint(this.x, this.y), e = this.top().contains(t) || t === $('#c') ? this.ctl(t) : null; this.hot(e); return e; },
  hot(e) { if (e === this.sel) return; if (this.sel) { this.sel.classList.remove('padhot'); if (this.sel.id === 'meters') this.sel.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })); } this.sel = e; if (e) e.classList.add('padhot'); },
  press() {
    if (this.down || this.wait > 0) return; Snd.start(); let e = this.aim(), t = document.elementFromPoint(this.x, this.y); if (!t) return;
    if (!e && this.top() !== document.body && !G0.photo && !G0.walk && this.top().id !== 'trip') { let b = null, bd = 46 * this.z; this.all(this.top()).forEach(q => { const d = Math.hypot(this.x - clamp(this.x, q.r.left, q.r.right), this.y - clamp(this.y, q.r.top, q.r.bottom)); if (d < bd) { bd = d; b = q; } }); if (!b) return; this.goTo(b); e = b.e; t = e; } // close is close enough
    if (t === $('#c') && G0.mini === 'esc' && BO) { let b = null, bd = 120 * this.z; BO.run.forEach(r => { if (r.st !== 'out' && r.st !== 'work') return; const p = project(V3(r.a.h.pos.x, .3, r.a.h.pos.z)), d = Math.hypot(p[0] - this.x, p[1] - this.y); if (d < bd) { bd = d; b = p; } }); if (b) { this.x = b[0]; this.y = b[1]; } }
    if (t.type === 'range') { const r = t.getBoundingClientRect(); t.value = Math.round(clamp((this.x - r.left - 14) / (r.width - 28), 0, 1) * 20) * 5; ['input', 'change'].forEach(q => t.dispatchEvent(new Event(q, { bubbles: true }))); return; } if (t.type === 'file') return; if (t.tagName === 'INPUT') return this.type(t); this.down = { t: e && t !== $('#c') ? t : t, e, at: clock, hold: 0 }; this.cur.classList.add('dn'); if (t === $('#c') && G0.mode === 'play' && !G0.mini && !G0.modal && G0.view !== 'wall' && !G0.photo && !G0.walk) { const h = hitAt(this.x, this.y); this.down.hold = h && (h.human || h.slot) ? .36 : 0; } else if (G0.view === 'wall' && t === $('#c')) this.down.hold = .38;
    this.send('pointerdown');
  },
  release(cancel) { const d = this.down; if (!d) return; this.send(cancel ? 'pointercancel' : 'pointerup', { buttons: 0 }); this.down = null; this.cur.classList.remove('dn'); if (!cancel && d.e && d.e.isConnected && d.e.id !== 'meters') { d.e.click(); after(.02, () => this.aim()); } },
  back() {
    if (this.kb) return this.keys(null); if (press && press.drag) return; const c = $('#card'), d = document.body.dataset, hit = q => { const e = $(q); if (e && e.offsetParent !== null) e.click(); }; if (c.classList.contains('on')) { const L = [...c.querySelectorAll('.btns .btn')], e = L.find(q => q.dataset.no) || (L.length === 1 ? L[0] : null); if (e) e.click(); return; }
    if ($('#sheet').classList.contains('on')) return closeSheet(); if (d.dress) return hit('#d-no'); if (d.trip) return hit('#tr-x'); if (d.mode === 'choose') return hit('#c-no'); if (d.photo) return Photo.close(); if (G0.watch) return stopWatch(); if (G0.mode !== 'play' || G0.mini) return; if (G0.table) return hit('#b-table'); if (G0.view === 'table') return hit('#b-back'); if (G0.view === 'in') return hit('#b-wall');
  },
  quick(q) { const e = $(q); if (e && !e.hidden && getComputedStyle(e).display !== 'none' && G0.mode === 'play' && !G0.modal && !G0.mini && !G0.walk && !G0.photo) e.click(); },
  side(k) { // LB and RB
    const d = document.body.dataset; if (this.kb) return; if (press && press.drag && press.drag.s) return Turn.go(press.drag.s); if (d.dress) { const L = [...document.querySelectorAll('#d-tabs button')], i = L.findIndex(q => q.classList.contains('on')); if (L.length) L[(i + k + L.length) % L.length].click(); return; } if (d.trip) return Stage.pan(k * 2); { const T1 = [...document.querySelectorAll('#sheet.on .tabs button')], i = T1.findIndex(q => q.classList.contains('on')); if (T1.length) { T1[(i + k + T1.length) % T1.length].click(); this.seek = 1.2; return; } } if (d.mode === 'choose') return $(k > 0 ? '#c-next' : '#c-prev').click();
    if (d.photo) { G0.sel = ((G0.sel || 0) + k + all().length) % all().length; if (petOf().h.root.visible) Photo.aim(petOf(), 8); Snd.tap(); return; } if (G0.mode !== 'play' || G0.modal || G0.mini || G0.watch || G0.view === 'wall') return; const n = all().length; if (n < 2) return; Hints.did('swap'); G0.sel = ((G0.sel || 0) + k + n) % n; G0.follow = 2.5; Snd.tap(); hud();
  },
  rumble(s = .5, ms = 90) { const p = this.on && SET.vib && this.get(), v = p && p.vibrationActuator; if (v && v.playEffect) try { v.playEffect('dual-rumble', { duration: ms, strongMagnitude: s * .6, weakMagnitude: s }).catch(() => { }); } catch (e) { } },
  /* once per frame */
  tick(dt) {
    const p = this.get(); if (!p) { if (this.on) this.stop(); return; } const B = i => { const b = p.buttons[i]; return b ? b.pressed || b.value > .5 : false; }, dz = (x, y) => { x = x || 0; y = y || 0; const m = Math.hypot(x, y); if (m < .18) return [0, 0, 0]; const k = Math.min(1, (m - .18) / .78); return [x / m * k, y / m * k, k]; }, L = dz(p.axes[0], p.axes[1]), R = dz(p.axes[2], p.axes[3]), now = p.buttons.map((b, i) => B(i)), hit = i => now[i] && !this.was[i], any = L[2] > .3 || R[2] > .3 || now.some(q => q); if (now.some(Boolean) || L[2] || R[2]) { Look.idle = 0; if (Look.t > 0 && Look.t < 8.6) Look.stop(); } this.stick = L[2];
    if (!this.on) { if (any) this.start(p); this.was = now; return; } if (document.hidden) return; this.size(); if (S && G0.mode === 'play' && !G0.modal && !S.tips.pad) this.hello();
    if (Intro.st) { this.cur.hidden = true; if (hit(0) || hit(2)) Intro.next(); else if (hit(1) || hit(9)) Intro.end(); this.was = now; return; }
    const root = this.top(); if (root !== this.layer) { this.layer = root; this.wait = .3; this.release(true); this.seek = root !== document.body && root.id !== 'photo' && root.id !== 'walk' && root.id !== 'trip' ? 1.2 : 0; } if (this.wait > 0) this.wait -= dt; if (this.seek > 0 && (this.seek -= dt) < 1.1) { const q = this.main(root); if (q) { this.seek = 0; this.goTo(q); } else if (L[2]) this.seek = 0; }
    const walking = G0.walk && root.id === 'walk', w = walking && Walk.st; this.cur.hidden = !!(this.native || walking && !this.free); const m = Math.min(innerWidth, innerHeight * 1.5);
    if (walking && w && !w.done) { if (L[2]) { this.free = 0; w.tx = clamp(w.h.pos.x + L[0] * 2.2, w.x0 - .5, w.x1); w.tz = clamp(w.h.pos.z + L[1] * 2, -2.3, 2.5); this.led = 1; } else if (this.led) { this.led = 0; w.tx = w.h.pos.x; w.tz = clamp(w.h.pos.z, -2.3, 2.5); } if (hit(0) || hit(2)) Walk.liftUp(); }
    else if (!this.native) {
      const held = this.down; if (held) held.t0 = (held.t0 || 0) + dt; if (L[2] && !(held && held.hold && held.t0 < held.hold)) { const v = m * (.16 + 1.05 * L[2] * L[2]) * (this.sel && !held ? .62 : 1) * (G0.mini ? 1.35 : 1); this.x = clamp(this.x + L[0] / (L[2] || 1) * v * dt, 4, innerWidth - 4); this.y = clamp(this.y + L[1] / (L[2] || 1) * v * dt, 4, innerHeight - 4); this.aim(); this.send('pointermove'); } else if (!held) this.aim();
      if (hit(0)) this.press(); if (!now[0] && this.down) this.release();
      const dir = now[12] ? [0, -1] : now[13] ? [0, 1] : now[14] ? [-1, 0] : now[15] ? [1, 0] : null; if (dir) { if ((this.rep -= dt) <= 0) { this.rep = this.rep0 ? .15 : .36; this.rep0 = 1; if (!this.down) this.hop(...dir); } } else { this.rep = 0; this.rep0 = 0; }
    }
    if (hit(1)) this.back(); if (hit(2) && !walking) { if (press && press.drag && press.drag.s) Turn.go(press.drag.s); else if (G0.photo) $('#p-shot').click(); else this.quick('#b-watch'); } if (hit(3)) { if (G0.photo) $('#p-filt').click(); else this.quick(G0.view === 'in' ? '#b-take' : '#b-give'); } if (hit(4)) this.side(-1); if (hit(5)) this.side(1); if (hit(8)) this.quick('#b-shop'); if (hit(11)) this.quick('#b-cam');
    if (hit(9)) { if (this.kb) this.keys(null); else if ($('#card').classList.contains('on') || $('#sheet').classList.contains('on')) this.back(); else if (walking) $('#w-home').click(); else this.quick('#b-menu'); }
    if (R[2]) { if (root.id === 'trip') Stage.pan(R[0] * dt * 6); else if (root !== document.body && root.id !== 'photo' && root.id !== 'walk') { const at = document.elementFromPoint(this.x, this.y), sc = this.scroller(root.contains(at) ? (at.firstElementChild || at) : root.lastElementChild || root, root) || (root.id === 'sheet' ? $('#sheetbody') : null); if (sc) { sc.scrollTop += R[1] * 900 * dt; sc.scrollLeft += (Math.abs(R[0]) > Math.abs(R[1]) || sc.scrollHeight <= sc.clientHeight + 2 ? R[0] : 0) * 900 * dt; } } else this.look(R[0], R[1], dt); }
    const z = (p.buttons[6] ? p.buttons[6].value : 0) - (p.buttons[7] ? p.buttons[7].value : 0); if (Math.abs(z) > .1 && G0.mode === 'play' && !G0.modal && !G0.walk) zoom(1 + z * dt * 1.3);
    this.was = now; this.cur.style.transform = `translate(${this.x}px,${this.y}px)`; this.cur.classList.toggle('on2', !!this.sel);
  },
  look(x, y, dt) { // the right stick looks around
    if (G0.mode !== 'play' || G0.modal || G0.mini || G0.watch || G0.up || G0.walk) return; if (G0.photo) return Photo.turn(-x * dt * 260, -y * dt * 220); if (G0.view === 'wall') { cam.ox += x * dt * 14 * cam.z; cam.oz -= y * dt * 14 * cam.z; return; } if (G0.view === 'in') { cam.ox = clamp((cam.ox || cam.x) + x * dt * 7, -5, 5) || .001; return; }
    if (G0.table) { G0.table = 0; cam.ox = cam.x - W.cx; cam.oz = cam.zz - W.cz; } G0.panT = clock; G0.eye = null; cam.ox = clamp(cam.ox + x * dt * 11, Math.min(-7, xlo() - W.cx + 1.5), Math.max(7, xhi() - W.cx - 1.5)); cam.oz = clamp(cam.oz + y * dt * 11, -6, 9);
  },
  /* names are typed on keys of its own */
  type(i) {
    const k = el('div', 'panel'); k.id = 'padkb'; let up = !i.value; const max = i.maxLength > 0 ? i.maxLength : 18, out = el('div', 'kv'), g = el('div', 'kg'), show = () => { out.textContent = i.value || ' '; g.querySelectorAll('[data-k]').forEach(b => { b.textContent = up ? b.dataset.k.toUpperCase() : b.dataset.k; }); }, put = v => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); up = !v || v.endsWith(' '); show(); Snd.tap(); };
    [...'qwertyuiopasdfghjkl\'zxcvbnm-?!'].forEach(c => { const b = el('button', '', c); b.dataset.k = c; b.onclick = () => { if (i.value.length < max) put(i.value + (up ? c.toUpperCase() : c)); }; g.append(b); }); const r = el('div', 'kr'); [['Shift', () => { up = !up; show(); }], ['Space', () => i.value && i.value.length < max && put(i.value + ' ')], ['Delete', () => put(i.value.slice(0, -1))], ['Done', () => this.keys(null), 'go']].forEach(([t, f, c]) => { const b = el('button', 'btn ' + (c || ''), t); b.onclick = f; r.append(b); }); k.append(out, g, r); document.body.append(k); this.keys(k, i); show();
  },
  keys(k, i) { if (k) { this.kb = k; this.kbi = i; return; } const q = this.kb; this.kb = null; if (q) q.remove(); const inp = this.kbi; this.kbi = null; if (inp && inp.isConnected) inp.dispatchEvent(new Event('change', { bubbles: true })); Snd.tap(); },
  help() { const [a, b, x, y] = this.n, R = (k, t) => `<li><kbd>${k}</kbd><span>${t}</span></li>`; card(`<h2>Controller</h2><ul class="how keys">${R('Left stick', 'Move my hand. The D-pad jumps from thing to thing.')}${R(a, 'Press. Hold it to pick up humans and furniture.')}${R(b, 'Go back')}${R(x, 'Watch. While carrying furniture, turn it.')}${R(y, 'Give')}${R('Right stick', 'Look around, or scroll a list')}${R('Bumpers', 'Next human')}${R('Triggers', 'Zoom')}${R('View', 'Shop')}${R('Menu', 'Pause')}</ul><p class="dim">On walks, the left stick leads and ${a} lifts.</p>`, [['Good. Buttons.', null, 'go']], 'wide'); },
  init() {
    try { if ('gamepadInputEmulation' in navigator) navigator.gamepadInputEmulation = 'gamepad'; } catch (e) { }
    // some browsers steer their own arrow with the stick. If this one does, let it, so nothing is pressed twice
    let odd = 0; addEventListener('pointermove', e => { if (!e.isTrusted) return; if (e.pointerType === 'mouse' && this.on && this.stick > .25) { if (++odd > 6 && !this.native) { this.release(true); this.native = 1; this.hot(null); document.body.classList.add('padn'); } return; } if (this.on && !this.native && (e.movementX || e.movementY) && !this.stick) { this.release(true); this.x = e.clientX; this.y = e.clientY; } }, true);
    addEventListener('pointerdown', e => { if (e.isTrusted && e.pointerType === 'touch') this.stop(); }, true); addEventListener('blur', () => this.release(true)); addEventListener('gamepaddisconnected', () => { if (!this.get()) this.stop(); });
    if (this.XB) { let last = 0; history.pushState({ pad: 1 }, ''); addEventListener('popstate', () => { const n = Date.now(); if (G0.mode === 'play' && n - last > 900) { last = n; history.pushState({ pad: 1 }, ''); } }); } // B also means "leave the page" on an Xbox
    const pet0 = pet; pet = a => { this.rumble(.35, 120); return pet0(a); }; let t0 = 0; const loop1 = t => { requestAnimationFrame(loop1); const dt = Math.min(.05, (t - t0) / 1000 || 0); t0 = t; this.tick(dt); }; requestAnimationFrame(loop1);
  }
};
Pad.init();

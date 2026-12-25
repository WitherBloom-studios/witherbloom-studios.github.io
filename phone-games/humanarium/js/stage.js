/* HUMANARIUM: a place away from home where the whole family can be at once. Outings and the ending happen here */
'use strict';
const tidy = o => { const keep = new Set([...geos.values(), UB]); o.traverse(c => { if (c.geometry && !keep.has(c.geometry)) c.geometry.dispose(); }); }; // give back whatever was made only for this
class Pal { // somebody on an outing: walks where it is sent, does something there, then finds something else to do
  constructor(f, def, look) { this.f = f; this.def = def; this.name = f.name; const h = this.h = new Human(look); W.scene.add(h.root); this.q = null; this.rest = rnd(0, 2); this.bub = el('div', 'bub'); this.bt = 0; $('#tr-world').append(this.bub); }
  go(x, z, o = {}) { this.leave(); this.q = Object.assign({ x, z, pose: 'idle', dur: 5, t: 0 }, o); return this.q; }
  leave() { const q = this.q; this.q = null; this.h.expr = null; if (q && q.y) this.h.pos.y = 0; if (q && q.off) q.off(); }
  say(w, d = 2.4) { this.bub.innerHTML = Array.isArray(w) ? speak(w) : w; this.bt = d; if (Array.isArray(w)) { this.h.talk = 1; Voice.say(this, Math.min(5, 2 + w.length), Voice.mood(w)); } }
  tick(dt) {
    const h = this.h, p = h.pos, q = this.q; h.lookAt = null;
    if (q) {
      const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
      if (!q.on && d > .07) { const v = Math.min(d, dt * (q.run ? 3.6 : 2.1)); p.x += dx / d * v; p.z += dz / d * v; h.wp += v / .92 * PI * 2 * .8; h.set(q.run ? 'run' : 'walk'); h.walkFace = 'smile'; h.yaw += wrapPI(Math.atan2(dx, dz) - h.yaw) * Math.min(1, dt * 8); }
      else { if (!q.on) { q.on = 1; if (q.dish) h.menu(q.dish); if (q.words) this.say(q.words); if (q.start) q.start(this); } if (this.q !== q) return this.show(dt); q.t += dt; if (q.y) p.y += (q.y - p.y) * Math.min(1, dt * 5); h.set(q.pose); const yaw = q.at ? Math.atan2(q.at.x - p.x, q.at.z - p.z) : q.yaw; if (yaw !== undefined) h.yaw += wrapPI(yaw - h.yaw) * Math.min(1, dt * 6); if (q.look) { h.lookAt = q.look; h.lookK = .9; } if (q.t > q.dur) { const e = q.end; this.leave(); this.rest = rnd(.3, 1.4); if (e) e(this); } }
    } else h.set('idle');
    this.show(dt);
  }
  show(dt) { const h = this.h; h.update(dt); h.root.rotation.y = h.yaw; if (this.bt > 0) { this.bt -= dt; const p = project(V3(h.pos.x, h.pos.y + 1.95, h.pos.z)), w = this.bub.offsetWidth / 2 + 6; this.bub.style.opacity = this.bt > 0 ? 1 : 0; this.bub.style.transform = `translate(${clamp(p[0], w, innerWidth - w)}px,${p[1]}px) translate(-50%,-100%)`; } }
  get free() { return !this.q || !this.q.busy; }
  gone() { this.bub.remove(); W.scene.remove(this.h.root); tidy(this.h.root); }
}
const Stage = {
  st: null,
  open(o) { // o: people, look(def, i), bg, night, desk, lim, cam
    if (this.st) this.close(1); Visit.end(1); if (G0.watch) stopWatch(); Look.stop(); Party.clear(); closeSheet(); Iris.snap(); const view = G0.view; if (view && view !== 'table') env('table'); hideWorld(false); AL.g.visible = true; AL.hands.forEach(h => { h.H.visible = h.sl.m.visible = true; h.busy = null; h.carry = null; });
    const s = this.st = Object.assign({ view, g: new T.Group(), t: 0, x: 0, px: 0, lim: 3, d: [31, 20], y: [1.7, 2.2], z: .3, p: [.46, .36], hot: [], msgT: 0, rest: [W.restX, W.restY, W.restZ], bg: null }, o); W.scene.add(s.g); W.deskG.visible = !!o.desk; if (o.bg !== undefined && o.bg !== null) { W.bgDark = true; W.bgC = new T.Color(o.bg); W.sky.visible = false; } W.restX = 3.9; W.restY = .3; W.restZ = -3.1;
    G0.mode = 'choose'; G0.show = 1; G0.snap = 1; document.body.dataset.mode = 'choose'; document.body.dataset.trip = '1'; $('#tr-top').innerHTML = $('#tr-btn').innerHTML = $('#tr-world').innerHTML = ''; $('#tr-end').className = ''; $('#tr-msg').classList.remove('on');
    s.men = (o.people || []).map((f, i) => { const def = D.humans.find(h => h.id === f.def), L = o.look ? o.look(def, i) : looks(def), m = new Pal(f, def, L); if (o.dress) o.dress(m, i); return m; }); s.f = dt => this.tick(dt); ticks.add(s.f); this.wide(); return s;
  },
  wide() { const sc = W.sun.shadow.camera, s = this.st; s.sh = [sc.left, sc.right, sc.top, sc.bottom]; sc.left = -11; sc.right = 11; sc.top = 11; sc.bottom = -11; sc.updateProjectionMatrix(); },
  close(quiet) {
    const s = this.st; if (!s) return; Iris.snap(); this.st = null; ticks.delete(s.f); s.men.forEach(m => m.gone()); W.scene.remove(s.g); tidy(s.g); if (s.off) s.off(); const sc = W.sun.shadow.camera; [sc.left, sc.right, sc.top, sc.bottom] = s.sh; sc.updateProjectionMatrix(); [W.restX, W.restY, W.restZ] = s.rest; if (s.bg !== null) { W.bgDark = false; W.bgC = null; W.sky.visible = true; } delete document.body.dataset.trip; $('#tr-world').innerHTML = ''; G0.show = 0; AL.hands.forEach(h => { if (h.carry) { W.scene.remove(h.carry); h.carry = null; } h.busy = null; }); hideWorld(true); G0.mode = 'play'; document.body.dataset.mode = 'play'; env(s.view); G0.snap = 1; hud(); if (s.view === 'wall') { wallBar(); goal(); } if (!quiet && s.done) s.done();
  },
  say(t, d = 4.6) { const m = $('#tr-msg'); m.innerHTML = t; m.classList.add('on'); if (this.st) this.st.msgT = d; },
  btns(L) { const b = $('#tr-btn'); b.innerHTML = ''; L.forEach(([t, f, c, id]) => { const e = el('button', 'btn ' + (c || ''), t); if (id) e.id = id; e.onclick = () => { Snd.tap(); f(); }; b.append(e); }); },
  tick(dt) { const s = this.st; if (!s) return; s.t += dt; if (s.msgT > 0 && (s.msgT -= dt) <= 0) $('#tr-msg').classList.remove('on'); if (s.each) s.each(dt); if (this.st !== s) return; s.men.forEach(m => m.tick(dt)); const L = s.men.filter(m => m.bt > 0).map(m => { const p = project(V3(m.h.pos.x, m.h.pos.y + 1.95, m.h.pos.z)), w = m.bub.offsetWidth / 2; return { e: m.bub, x: clamp(p[0], w + 6, innerWidth - w - 6), y: p[1], w, h: m.bub.offsetHeight }; }); if (L.length) spread(L); },
  cam(dt) { const s = this.st, i = W.cam.aspect < .8 ? 0 : 1, q = G0.snap ? 1 : 1 - Math.exp(-dt * 3), to = s.shot || {}, d = (to.d || s.d)[i], p = (to.p || s.p)[i], y = (to.y || s.y)[i], x = to.x !== undefined ? to.x : s.px, z = to.z !== undefined ? to.z : s.z; G0.snap = 0; const c = s.c || (s.c = { d, p, y, x, z }); for (const k of 'dpyxz') c[k] = lerp(c[k], { d, p, y, x, z }[k], q); W.cam.position.set(c.x + sin(clock * .2) * .12, c.y + sin(c.p) * c.d, c.z + cos(c.p) * c.d); W.cam.lookAt(c.x, c.y, c.z); },
  light() { const s = this.st; if (!s || !s.night) return; const k = s.night; W.night = Math.max(W.night, k); W.amb.color.lerp(cA.set(0x9a9cd6), k); W.sun.color.lerp(cA.set(0xa7b2ff), k); W.amb.intensity = lerp(W.amb.intensity, .6 * PI, k); W.sun.intensity = lerp(W.sun.intensity, .2 * PI, k); },
  pan(d) { const s = this.st; if (s && !s.shot) s.px = clamp(s.px + d, -s.lim, s.lim); },
  tap(x, y) { // whatever is nearest to the finger
    const s = this.st; let b = null, bd = 1e9; if (!s || s.lock) return; s.hot.forEach(q => { if (q.gone) return; const v = q.p(); if (!v) return; const p = project(v), d = Math.hypot(p[0] - x, p[1] - y), r = Math.max(q.r || 40, 30); if (d < r && d - (q.pri || 0) < bd) { bd = d - (q.pri || 0); b = q; } }); s.men.forEach(m => { const p = project(V3(m.h.pos.x, m.h.pos.y + .95, m.h.pos.z)), t = project(V3(m.h.pos.x, m.h.pos.y + 1.8, m.h.pos.z)), r = Math.max(28, Math.hypot(p[0] - t[0], p[1] - t[1]) * 1.05), d = Math.hypot(p[0] - x, p[1] - y); if (d < r && d < bd) { bd = d; b = { fn: () => s.poke ? s.poke(m) : 0 }; } }); if (b) b.fn(); else if (s.miss) s.miss(x, y);
  },
  /* everyone in rows, looking this way */
  rows() { const s = this.st, L = [...s.men].sort((a, b) => a.h.pos.x - b.h.pos.x), n = L.length, per = n > 10 ? 5 : n > 6 ? 4 : n > 3 ? Math.ceil(n / 2) : n; const z0 = Math.min(5, 3.2 + (Math.ceil(n / per) - 1) * 1.1); L.forEach((m, i) => { const r = Math.floor(i / per), k = Math.min(per, n - r * per), c = i % per; m.spot = [(c - (k - 1) / 2) * 1.12 + (r % 2) * .3, z0 - r * 1.25]; }); return Math.ceil(n / per); },
  photo(text, then) { // hold still. Two of them never do
    const s = this.st, R = this.rows(); s.lock = 1; s.hot = []; this.btns([]); this.say('Everybody stand still! Closer. No, closer to each other.'); s.shot = { x: 0, z: 2, d: [23 + R * 1.5, 16 + R], y: [2.6, 2.5], p: [.24, .2] }; AL.feel('joy', 9); const P = ['wave', 'heart', 'cheer', 'flex', 'clapH', 'wave', 'cheer', 'handstand'];
    s.men.forEach((m, i) => { m.h.pos.y = 0; const o = m.go(m.spot[0], m.spot[1], { pose: P[i % P.length], dur: 99, busy: 1, yaw: rnd(-.25, .25), run: 1 }); o.busy = 1; });
    after(3.4, () => { if (this.st !== s) return; s.men.forEach(m => { m.h.pos.x = m.spot[0]; m.h.pos.z = m.spot[1]; }); this.say('Three. Two. One.'); }); after(5.2, () => { if (this.st !== s) return; const u = this.shoot(text); then(u); });
  },
  shoot(text) {
    W.ren.render(W.scene, W.cam); const c = W.ren.domElement, w = Math.min(c.width, c.height * .8), h = w / .8, o = document.createElement('canvas'); o.width = 480; o.height = 600; const k = c.height / innerHeight, mid = (project(AL.face.clone())[1] + project(V3(0, 0, 4.4))[1]) / 2, y = clamp(mid * k - h * .5, 0, Math.max(0, c.height - h)); let u = ''; try { o.getContext('2d').drawImage(c, (c.width - w) / 2, y, w, Math.min(h, c.height), 0, 0, 480, 600); u = o.toDataURL('image/jpeg', .78); } catch (e) { }
    Snd.tone(1800, .04, { v: .06 }); after(.07, () => Snd.tone(900, .05, { v: .06 })); const f = $('#p-flash'); if (!calm()) { $('#tr-flash').classList.add('on'); setTimeout(() => $('#tr-flash').classList.remove('on'), 90); } if (u) { const L = Photo.list(); L.push({ id: Date.now(), u, t: text, d: S.day, fav: 1 }); while (L.length > PMAX) { const i = L.findIndex(q => !q.fav); L.splice(i < 0 ? 0 : i, 1); } Photo.save(L); } return u;
  },
  init() {
    const c = $('#c'); let d = null; c.addEventListener('pointerdown', e => { if (!this.st) return; e.stopImmediatePropagation(); Snd.start(); d = { x: e.clientX, y: e.clientY, m: 0 }; try { c.setPointerCapture(e.pointerId); } catch (x) { } }, { capture: true });
    c.addEventListener('pointermove', e => { if (!this.st || !d) return; e.stopImmediatePropagation(); const q = e.clientX - d.x; d.m += Math.abs(q) + Math.abs(e.clientY - d.y); if (d.m > 12) this.pan(-q * .022); d.x = e.clientX; d.y = e.clientY; }, { capture: true });
    c.addEventListener('pointerup', e => { if (!this.st || !d) { d = null; return; } e.stopImmediatePropagation(); if (d.m <= 12) this.tap(e.clientX, e.clientY); d = null; }, { capture: true });
  }
};
/* fairness: everybody's trust, wherever they live */
const trustAll = n => { S.trust = clamp(S.trust + n, 0, 100); if (S.friend) S.friend.trust = clamp((S.friend.trust || 0) + n, 0, 100); mateList().forEach(g => { g.trust = clamp((g.trust || 0) + n, 0, 100); }); };

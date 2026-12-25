/* HUMANARIUM: soft changes of scene, and a proper fuss for the big moments */
'use strict';
const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
/* The picture that was there closes like an eye, and the new one is already behind it */
const Iris = {
  snap() {
    const e = $('#iris'); if (!e || !W.ren || document.hidden) return; const c = W.ren.domElement; try { W.ren.render(W.scene, W.cam); const k = Math.min(1, 900 / Math.max(c.width, c.height)); e.width = Math.max(1, Math.round(c.width * k)); e.height = Math.max(1, Math.round(c.height * k)); e.getContext('2d').drawImage(c, 0, 0, e.width, e.height); } catch (x) { return; }
    this.aim(); clearTimeout(this.h); e.classList.remove('go'); e.classList.add('on'); void e.offsetWidth; e.classList.add('go'); this.h = setTimeout(() => e.classList.remove('on', 'go'), 700);
  },
  aim() { // it closes on whoever we were looking at
    let x = 50, y = 50; const a = typeof S !== 'undefined' && S && agents[0] && G0.mode === 'play' && G0.view !== 'wall' && petOf(); if (a && a.h.root.visible) { const p = project(headPos(a)); if (p[0] > 0 && p[0] < innerWidth && p[1] > 0 && p[1] < innerHeight) { x = p[0] / innerWidth * 100; y = p[1] / innerHeight * 100; } } document.body.style.setProperty('--ix', x + '%'); document.body.style.setProperty('--iy', y + '%');
  }
};
/* A banner, two paper cannons and everyone cheering */
const Party = {
  q: [], t: 0, on: null,
  big(o) { if (this.q.length < 2) this.q.push(o); },
  clear() { this.q = []; this.t = 0; this.on = null; $('#party').classList.remove('on'); },
  tick(dt) {
    if (this.t > 0) { const o = this.on; this.t -= dt; if (o && o.fo && this.t < 1.1 && G0.focus === o.fo) G0.focus = null; if (o && o.pop > 0 && (o.pop -= dt) <= 0) this.pop(o, 16); if (this.t <= 0 || G0.modal === 2 || G0.mode !== 'play') { if (o && o.fo && G0.focus === o.fo) G0.focus = null; $('#party').classList.remove('on'); this.t = Math.min(this.t, 0); this.on = null; } return; }
    const o = this.q[0]; if (!o || G0.mode !== 'play' || G0.modal || G0.up || G0.mini || G0.watch || press && press.drag) return; this.q.shift(); Look.stop(); this.on = o; this.t = 3.4; const e = $('#party'); e.innerHTML = `<div class="rays"></div><div class="rib"><small>${o.sub || ''}</small><b>${o.title}</b></div>`; e.classList.add('on'); Music.sting(o.k); AL.feel('joy', 4); this.pop(o, 24); o.pop = .75;
    if (G0.view === 'wall') return; if (o.at && !G0.focus) o.fo = G0.focus = { o: o.at.clone().setY(0), d: o.d || 10.5 };
    all().filter(a => Crowd.can(a) && !(a.task && (a.task.duo || a.task.duet)) && !(o.skip || []).includes(a)).forEach((a, i) => after(.15 + i * .16, () => { if (a.mode === 'free' && Crowd.can(a) && !(a.task && (a.task.duo || a.task.duet))) a.go(a.h.pos.x, a.h.pos.z, { pose: ['cheer', 'clapH', 'dance', 'hop'][i % 4], dur: 3, kind: 'idle', you: i % 4 === 0 ? 1 : undefined, yaw: i % 4 ? rnd(-.4, .4) : undefined }); }));
  },
  pop(o, n) { // paper from both sides, whatever the screen is looking at
    if (calm()) n = 6; if (W.fx.length > 90) return; const c = W.cam, h = Math.tan(c.fov * PI / 360) * 11, w = h * c.aspect, F = V3(0, 0, -1).applyQuaternion(c.quaternion), R = V3(1, 0, 0).applyQuaternion(c.quaternion), U = V3(0, 1, 0).applyQuaternion(c.quaternion); [-1, 1].forEach(s => { for (let i = 0; i < n; i++) { const m = noCast(box(.13, .13, .02, confC[i % 5], 0, 0, 0)); m.receiveShadow = false; m.position.copy(c.position).addScaledVector(F, 11).addScaledVector(R, s * (w + .3)).addScaledVector(U, -h * .45); W.scene.add(m); W.fx.push({ m, v: V3().addScaledVector(R, -s * rnd(.5, w * 1.1 + 1)).addScaledVector(U, rnd(5, 9.5)).addScaledVector(F, rnd(-1.5, 1)), l: rnd(2, 2.7), t: 0, g: 7, spin: rnd(5, 11) }); } });
  },
  room(i) { this.big({ k: 'room', title: 'New room!', sub: `${['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][i] || i + 1} rooms now`, at: (c => V3(c.x, 0, c.z))(rc(i)), d: 13 }); },
  human(name, def, a) { const h = D.humans.find(q => q.id === def); this.big({ k: 'human', title: `Welcome home, ${esc(name)}!`, sub: h ? h.trait : '', at: a && a.h.pos, d: 9.5 }); },
  pals(a, b, best) { this.big({ k: best ? 'best' : 'friend', title: best ? 'Best friends!' : 'First friendship!', sub: `${esc(a.name)} and ${esc(b.name)}`, at: a.h && a.h.pos, d: 9.5, skip: [a, b] }); }
};
/* Zibs roll up instead of jumping */
const Roll = { v: null, set(n) { const e = $('#coins'); if (this.v === null || Math.abs(n - this.v) < 2 || calm()) { this.v = n; e.textContent = n; } this.to = n; }, tick(dt) { if (this.to === undefined || this.v === this.to) return; const d = this.to - this.v, s = Math.sign(d) * Math.max(1, Math.ceil(Math.abs(d) * Math.min(1, dt * 7))); this.v = Math.abs(s) >= Math.abs(d) ? this.to : this.v + s; $('#coins').textContent = this.v; } };

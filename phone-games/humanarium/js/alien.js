/* HUMANARIUM: what you do with yourself while you watch them */
'use strict';
Object.assign(AMOOD, { yawn: { mc: 0, mw: .4, mo: .62, b: -.3, by: .22, ear: -.3, h: .08 }, doze: { mc: .1, mw: .3, mo: 0, b: 0, by: -.02, ear: -.35, h: .1 }, hum: { mc: .3, mw: .3, mo: .1, b: -.12, by: .1, ear: .3, h: .16, ar: 1 }, giggle: { mc: .3, mw: .44, mo: .16, b: -.14, by: .12, ear: .3, h: .14, ar: 1 }, hmm: { mc: -.04, mw: .24, mo: 0, b: .22, by: .02, ear: .1, h: .7, mx: .12 }, proud: { mc: .34, mw: .6, mo: 0, b: -.04, by: .1, ear: .3, h: .7 } });
const Eye = { // who the alien is looking at: everybody gets a turn
  at: null, t: 0, seen: new Map(), p: V3(0, 0, 1),
  list() { return all().filter(a => a.h.root.visible && a.mode !== 'tube').map(a => ({ a, o: a.h.pos })); },
  pick(L) { // whoever has waited longest, with a nudge toward anyone doing something interesting
    let b = null, bs = -1e9; L.forEach(q => { const t = q.a.task, w = clock - (this.seen.get(q.a) || clock - 30) + (t && t.started && ['duo', 'habit', 'mystery', 'meet', 'petplay', 'trick', 'ride'].includes(t.kind) ? 4 : 0) + (q.a === petOf() ? 1.5 : 0) + Math.random() * 3; if (q.a !== this.at && w > bs) { bs = w; b = q.a; } }); return b || (L[0] && L[0].a);
  },
  tick(dt) {
    const dec = BO && BO.dec && BO.dec.on && !BO.dec.bust && !BO.chase ? BO.dec.a : null, lu = BO && BO.lu && BO.lu.g && !BO.chase ? BO.lu : null; if (lu) return this.p.set(lu.x, 0, lu.z); const urgent = dec || BO && BO.run[0] && BO.run[0].a || G0.watch && G0.watch.a || all().find(a => a.mode === 'held' || a.react || a.mode === 'show' && a.main) || all().find(a => a.task && a.task.started && a.task.you && a.task.t < 2.5), L = this.list(); if (urgent) { if (this.at !== urgent) { this.at = urgent; this.t = 1.2; } } else if ((this.t -= dt) < 0 || !L.some(q => q.a === this.at)) { this.at = L.length ? this.pick(L) : null; this.t = rnd(2.4, 4.8); this.nb = VIS && VIS.n && !VIS.leaving && Math.random() < .2 ? 1 : 0; }
    if (this.at) this.seen.set(this.at, clock); if (!VIS || VIS.leaving) this.nb = 0; if (this.nb && !urgent) return this.p.copy(VIS.n.g.position).setY(0).setZ(-1); return this.at ? this.p.set(this.at.h.pos.x, 0, this.at.h.pos.z) : this.p.set(sin(clock * .5) * 2, 0, 1);
  }
};
/* small habits. Each gets: u seconds in, d its length, A head offsets, L and R hands, s a side, x where the body is. */
const up2 = (u, d, i = .5, o = .5) => ss(0, i, u) * (1 - ss(d - o, d, u)), hnd = (h, x, y, z, o) => { h.idle = Object.assign({ p: (h._p = h._p || V3()).set(x, y, z), g: 0, up: 1 }, o); };
const HABITS = {
  drum: { d: 2.2, w: 1, f(u, d, A, L, R, s) { const h = s < 0 ? L : R; h.idle = { p: (h._p = h._p || V3()).copy(h.rest), g: .12, up: 0, dr: up2(u, d, .3, .3) }; } },
  scratch: { d: 3.6, w: 2, m: 'hmm', f(u, d, A, L, R, s, x) { hnd(s < 0 ? L : R, x + s * 2.25, 5.75 + sin(u * 15) * .13, -4.95 + cos(u * 15) * .08, { g: .35 + sin(u * 15) * .25, rz: -s * .55 }); A.hz = -s * .16; A.hy = s * .1; } },
  chin: { d: 7.5, w: 2.2, f(u, d, A, L, R, s, x) { hnd(L, x - 1.8, 3.75, -4.35, { g: .5, rz: -.3 }); hnd(R, x + 1.8, 3.75, -4.35, { g: .5, rz: .3 }); A.ln = .35; A.hx = .1; A.hz = sin(u * .9) * .11; } },
  onechin: { d: 6, w: 2, m: 'hmm', f(u, d, A, L, R, s, x) { hnd(s < 0 ? L : R, x + s * 1.05, 3.5, -4.1, { g: .75, rz: s * .15 }); A.hz = s * .13; A.hx = .06; if (u > 2.4 && u < 4) A.hy = -s * .2; } },
  yawn: { d: 3.4, w: 1, m: 'yawn', f(u, d, A, L, R, s, x) { hnd(s < 0 ? L : R, x + s * .7, 3.8, -4.05, { g: -.1, rz: s * .5 }); A.hx = -.2 * up2(u, d, .8, .9); } },
  stretch: { d: 4.2, w: 1, m: 'yawn', f(u, d, A, L, R, s, x) { const k = up2(u, d, .9, .8); hnd(L, x - 4.3, 5.2 + k * 2.6 + sin(u * 9) * .05, -5.4, { g: .3, rz: .2 }); hnd(R, x + 4.3, 5.2 + k * 2.6 + sin(u * 9 + 1) * .05, -5.4, { g: .3, rz: -.2 }); A.hx = -.16 * k; A.by = .22 * k; } },
  giggle: { d: 2.8, w: 1.4, m: 'giggle', f(u, d, A, L, R, s, x) { hnd(L, x - .85, 3.55, -4.0, { g: .1, rz: -.55 }); hnd(R, x + .85, 3.55, -4.0, { g: .1, rz: .55 }); A.by = abs(sin(u * 11)) * .09; A.hx = .1; } },
  hum: { d: 6, w: 1.8, m: 'hum', f(u, d, A, L, R, s, x) { A.hz = sin(u * 3.1) * .15; A.gx = sin(u * 3.1) * .28; A.by = abs(sin(u * 3.1)) * .06; [L, R].forEach((h, i) => { h.idle = { p: (h._p = h._p || V3()).copy(h.rest).add(_e.set(0, Math.max(0, sin(u * 6.2 + i * PI)) * .34, 0)), g: .1, up: 0 }; }); if (Math.random() < .035) W.puff('note', V3(x + rnd(-2.4, 2.4), 6.7, -4.6), { s: .5, l: 2, w: .8 }); } },
  boing: { d: 3, w: 1.2, m: 'oh', f(u, d, A, L, R, s, x, o) { const h = s < 0 ? L : R; if (u < 1.4) hnd(h, x + s * .55, 7.3 + (u > .95 ? .25 : 0), -5.5, { g: u > .8 && u < 1.05 ? .8 : .1, rz: -s * .2 }); else h.idle = null; if (u > 1.02 && !o.did) { o.did = 1; ['s1', 's3'].forEach(k => { if (AL.v[k]) AL.v[k].v -= s * 9; }); Snd.tone(300, .3, { to: 520, v: .05 }); } A.hx = u < 1.2 ? -.12 : .04; } },
  peek: { d: 5, w: 2, m: 'oh', f(u, d, A, L, R, s) { const k = up2(u, d, .8, .7); A.ln = 1.35 * k; A.hx = .16 * k; A.hz = sin(u * 1.5) * .08; } },
  sway: { d: 4.5, w: 1, f(u, d, A) { const k = up2(u, d, .8, .8); A.gx = sin(u * 1.5) * .7 * k; A.hz = -sin(u * 1.5) * .12 * k; } },
  clap: { d: 2.7, w: 1.1, m: 'joy', f(u, d, A, L, R, s, x) { const c = .5 + abs(sin(u * 8.5)) * .75; hnd(L, x - c, 3.5, -3.7, { g: -.15, rz: -.25 }); hnd(R, x + c, 3.5, -3.7, { g: -.15, rz: .25 }); A.by = abs(sin(u * 8.5)) * .06; } },
  count: { d: 5, w: 1.3, m: 'hmm', f(u, d, A, L, R, s, x) { const h = s < 0 ? L : R, n = Math.floor(Math.max(0, u - .8) / .7); hnd(h, x + s * 1.9, 4.0, -3.9, { g: 0, rz: -s * .1, fs: n }); A.hz = s * .08; A.hy = s * .12; A.hx = .06 + (((u - .8) % .7) < .16 && u > .8 ? .07 : 0); } },
  sniff: { d: 2.4, w: .8, m: 'oh', f(u, d, A) { A.hx = -.12 + abs(sin(u * 7)) * .07; A.hy = sin(u * 2) * .2; } },
  ears: { d: 2, w: 1, m: 'proud', f(u, d, A) { A.ear = sin(u * 16) * .34 * up2(u, d, .3, .4); } },
  tidy: { d: 4.4, w: 1.2, f(u, d, A, L, R, s) { const h = s < 0 ? L : R; h.idle = { p: (h._p = h._p || V3()).copy(h.rest).add(_e.set(sin(u * 3.4) * .75, .12, .1)), g: .02, up: 0 }; A.hy = s * .14; A.hx = .1; A.hz = s * .06; } },
  nudge: { d: 4, w: 0, m: 'giggle', f(u, d, A, L, R, s, x) { const v = VIS && VIS.side || 1; A.hy = v * .5; A.gx = v * .3 * up2(u, d); A.hx = sin(u * 5) * .05; const h = v > 0 ? R : L; hnd(h, x + v * 2.5, 3.9 + sin(u * 6) * .12, -3.8, { g: -.1, rz: -v * .25 }); if (VIS) VIS.n.talk = Math.max(VIS.n.talk || 0, .3); } },
  doze: { d: 7, w: 0, m: 'doze', f(u, d, A) { const k = (u % 3.5) / 3.5, n = k < .8 ? ss(0, .8, k) : 1 - ss(.8, .9, k); A.hx = .26 * n; A.hz = .08 * n; A.by = -.08 * n; if (Math.random() < .012) W.puff('z', V3(AL.g.position.x + 1.6, 6.4, -4.7), { s: .6, l: 2.6, w: .6 }); } }
};
const Idle = {
  c: null, n: 3, last: [],
  stop() { this.c = null; AL.im = null; AL.hands.forEach(h => { h.idle = null; }); },
  pool() { if (Title.on) return ['hum', 'hum', 'sway', 'ears', 'sniff', 'sway', 'peek'].filter(k => !this.last.includes(k)); if (W.night > .55) return ['doze', 'doze', 'yawn', 'chin', 'stretch']; const o = []; for (const k in HABITS) { const w = k === 'nudge' ? (VIS && !VIS.leaving && VIS.on ? 5 : 0) : HABITS[k].w; for (let i = 0; i < w * 5; i++) o.push(k); } if (all().some(a => a.h.pose === 'dance')) for (let i = 0; i < 14; i++) o.push('hum', 'clap'); return o.filter(k => !this.last.includes(k)); },
  start(k, s) { this.c = { k, h: HABITS[k], t: 0, s: s || (Math.random() < .5 ? -1 : 1), did: 0 }; this.last.push(k); if (this.last.length > 5) this.last.shift(); },
  tick(dt) {
    const A = AL.A, T0 = { hx: 0, hy: 0, hz: 0, gx: 0, ln: 0, by: 0, ear: 0 }, busy = AL.hands.some(h => h.busy || h.carry) || AL.moodT > 0 || AL.lean > .6 || G0.mode !== 'play' && !Title.on || G0.view === 'wall' || !AL.g.visible;
    if (busy) { if (this.c) this.stop(); this.n = Math.max(this.n, .8); } else if (this.c) { const c = this.c; c.t += dt; if (c.t >= c.h.d) { this.stop(); this.n = rnd(1.6, 4.6); } else { AL.im = c.h.m || null; c.h.f(c.t, c.h.d, T0, AL.hands[0], AL.hands[1], c.s, AL.g.position.x, c); } } else if ((this.n -= dt) < 0) this.start(pick(this.pool()));
    const k = 1 - Math.exp(-dt * 7); for (const n in T0) A[n] += (T0[n] - A[n]) * k;
  }
};

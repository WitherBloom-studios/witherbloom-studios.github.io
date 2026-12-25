/* HUMANARIUM: tunes that fit the moment, the weather you can hear, and fourteen small voices. Nothing is recorded, it is all played live */
'use strict';
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], HMIN = [0, 2, 3, 5, 7, 8, 11], LYD = [0, 2, 4, 6, 7, 9, 11];
/* len: seconds a step. n: steps in a bar. m: the tune in steps of the scale (a = 10, b = 11), c: the chord under each bar. form: the order they are played in, - lets the tune rest */
const SONGS = {
  day: { len: .31, n: 8, key: 261.6, sc: MAJ, lead: 'pluck', comp: 'x..x..x.', bass: '1...5...', pad: 1, form: 'AB-AC-', p: {
    A: ['5.3.5.6.|5.3.1...|6.4.6.8.|7.5.2...|5.3.5.8.|7.5.3...|6.5.4.2.|1.......', '16451341'], B: ['6.8.a.8.|9.7.5...|7.5.3.5.|6...8...|4.6.8.6.|5.7.9.7.|8...5.3.|1.......', '45362511'], C: ['1.2.3...|5.3.6...|5.4.3.1.|2.......|1.2.3...|5.8.6...|5.3.2.3.|1.......', '16151651'], '-': ['', '16254511'] } },
  summer: { len: .27, n: 8, key: 293.7, sc: MAJ, lead: 'whistle', comp: 'x.xx.x.x', bass: '1..15..5', soft: 'x...x..x', hat: '..x...x.', form: 'AB-A-', p: { A: ['..5.6.5.|3.....1.|..4.5.4.|2.......|..5.6.8.|9...7...|6.5.4.2.|1.......', '16251651'], B: ['8...6.5.|6.......|6...5.3.|5.......|4.3.4.6.|5.3.1...|2.3.4.7.|8.......', '44112551'], '-': ['', '16251625'] } },
  rain: { len: .37, n: 8, key: 220, sc: MIN, lead: 'keys', comp: 'x.x.x.x.', bass: '1.......', pad: 1, form: 'A-B-', p: { A: ['5...3.2.|1.......|..3.5.7.|5...4...|3...5.3.|1...6...|4.3.2.1.|2.......', '16371647'], B: ['8...7.5.|6.......|7...5.3.|4.......|..3.4.5.|6.5.3...|2...3.2.|1.......', '46374651'], '-': ['', '16371645'] } },
  snow: { len: .3, n: 6, key: 392, sc: MAJ, lead: 'bell', comp: 'x.x.x.', bass: '1.....', low: 1, pad: 1, form: 'AB-', p: { A: ['5..3.5|7..5..|6..5.3|3.....|4..6.8|5..3..|4.3.2.|2.....|5..3.5|8..7..|6..5.6|3.....|4..3.2|5..2..|1.....|......', '1563415516634511'], B: ['8..6.4|5.....|6..4.2|3.....|4.5.6.|7..5..|8.....|......', '41254511'], '-': ['', '16451645'] } },
  night: { len: .47, n: 8, key: 349.2, sc: MAJ, lead: 'bell', comp: 'x...x...', bass: '1.......', low: 1, pad: 1, form: 'A-B-', p: { A: ['3...5...|8.......|6...5...|2.......|3...5...|9...8...|6...5.3.|1.......', '16451341'], B: ['5.......|4...3...|6.......|5...3...|4...6...|8...7...|5.......|........', '14146251'], '-': ['', '16451645'] } },
  escape: { len: .19, n: 8, key: 293.7, sc: HMIN, lead: 'pizz', comp: '..x...x.', bass: '1...5...', low: 1, wood: 'x..x..x.', hat: 'x.x.x.x.', form: 'ABAC', p: { A: ['1..3..1.|5.4.3...|4..6..4.|5...7...|1..3..1.|5.4.3...|2.7.5.4.|1.1.1...', '11451151'], B: ['8..7..8.|5.......|8..7..8.|6.......|6.5.4.3.|4.3.2.1.|2..4..7.|8...8...', '11444155'], C: ['1.......|1.......|1..2..3.|2.......|1.......|1.......|7..5..2.|1.......', '11451151'] } },
  visit: { len: .23, n: 8, key: 349.2, sc: MAJ, lead: 'squeeze', comp: '..x...x.', bass: '1...5...', low: 1, soft: 'x...x...', hat: '..x...x.', form: 'ABAB-', p: { A: ['5.5.3.5.|6.5.4...|4.4.2.4.|5.4.3...|8.8.6.8.|5.3.5...|4.6.5.2.|1...1...', '15514151'], B: ['3.4.5.8.|7.6.6...|2.3.4.7.|6.5.5...|3.4.5.8.|a.9.8.6.|5.7.9.7.|8...8...', '14511451'], '-': ['', '15514151'] } },
  park: { len: .2, n: 6, key: 261.6, sc: MAJ, lead: 'organ', comp: '..x.x.', bass: '1.....', soft: 'x.....', hat: '..x.x.', form: 'ABAB', p: { A: ['5.3.5.|8.7.6.|5.4.5.|9.8.7.|4.2.4.|7.6.5.|3.5.8.|8.....', '11555511'], B: ['6.4.6.|8.6.4.|5.3.5.|8.5.3.|4.6.8.|a.8.6.|7.9.7.|5.....', '44112255'] } },
  walk: { len: .25, n: 8, key: 392, sc: MAJ, lead: 'whistle', low: 1, comp: '..x...x.', bass: '1...5...', wood: 'x...x.x.', form: 'AB-', p: { A: ['1.3.5...|6.8.6...|5.3.5.3.|2.......|1.3.5...|6.8.a...|9.7.5.7.|8.......', '14151451'], B: ['6...6.5.|4...6...|5...5.3.|1...3...|2.4.6.4.|3.5.8.5.|4.3.2.5.|1.......', '44112151'], '-': ['', '14151451'] } },
  show: { len: .215, n: 8, key: 233.1, sc: MAJ, lead: 'brass', comp: 'x.x.x.x.', bass: '1.5.1.5.', soft: 'x...x...', hat: 'x.xxx.xx', form: 'AB', p: { A: ['1.1.3.5.|8...5...|6.6.4.6.|5...2...|1.1.3.5.|8...a...|9.7.5.7.|8...8...', '11451151'], B: ['4.4.6.8.|6...4...|3.3.5.8.|5.......|2.4.6.4.|3.5.8.5.|7.6.5.4.|5.......', '44112155'] } },
  beach: { len: .24, n: 8, key: 261.6, sc: MAJ, lead: 'pluck', comp: 'x.xxx.xx', bass: '1...5...', hat: '..x...x.', form: 'AB-', p: { A: ['5...6.5.|3...5...|6...8.6.|5.......|5...6.5.|3...1...|2.3.4.2.|1.......', '11441151'], B: ['8...8.6.|5...3...|4...6.4.|3.......|8.9.8.6.|5...3...|4.2.7.2.|1.......', '41414151'], '-': ['', '11441151'] } },
  camp: { len: .36, n: 6, key: 196, sc: MAJ, lead: 'pluck', comp: 'x.x.x.', bass: '1.....', pad: 1, form: 'AB-', p: { A: ['5..3.5|6..5..|4..2.4|3.....|5..3.5|8..6..|5..4.2|1.....', '14511451'], B: ['8..7.6|5..3..|6..5.4|2.....|8..7.6|5..8..|7..5.2|1.....', '61456151'], '-': ['', '14511451'] } },
  end: { len: .33, n: 8, key: 261.6, sc: MAJ, lead: 'keys', comp: 'x.x.x.x.', bass: '1...5...', pad: 1, soft: 'x...x...', form: 'ABAC', p: { A: ['5...3.5.|8...7...|6...5.6.|5.......|5...3.5.|a...9...|8.7.6.7.|8.......', '13411451'], B: ['6...8.6.|5...3...|4...6.4.|3.......|6...8.a.|9...7...|5.7.9.7.|8.......', '41414151'], C: ['a...9.8.|7...5...|9...8.7.|8.......|6...8...|5...3...|4.3.2.7.|1.......', '15614151'] } },
  wall: { len: .4, n: 8, key: 293.7, sc: MAJ, lead: 'keys', comp: 'x..x....', bass: '1.......', pad: 1, form: 'A-', p: { A: ['5.......|7...5...|6...8...|6.......|8...a...|9...7...|6.5.4...|5.......', '13446545'], '-': ['', '13446545'] } },
  intro: { len: .36, n: 8, key: 261.6, sc: LYD, lead: 'bell', comp: 'x...x.x.', bass: '1.......', pad: 1, form: 'A', p: { A: ['5.......|..4.5...|9...7...|5.......|3...5...|..6.7...|9.....b.|a.......', '12121212'] } }
};
const DEG = c => c >= 'a' ? c.charCodeAt(0) - 87 : +c;
const Music = {
  key: null, now: null, at: {}, duck: 0,
  want() {
    if (typeof G0 === 'undefined') return 'day'; if (Intro.st) return 'intro'; if (typeof Stage !== 'undefined' && Stage.st) return Stage.st.song || { beach: 'beach', picnic: 'walk', camp: 'camp' }[Stage.st.k] || 'end'; if (G0.walk) return 'walk'; if (typeof Show !== 'undefined' && Show.st) return 'show'; if (G0.mode === 'play') { if (BO) return 'escape'; if (G0.view === 'wall') return 'wall'; if (VIS && VIS.on && !VIS.leaving) return VIS.park ? 'park' : 'visit'; if (W.night > .5) return 'night'; }
    const w = Weather.now(); return w === 'rain' || w === 'storm' ? 'rain' : w === 'snow' || Weather.season() === 'winter' ? 'snow' : Weather.season() === 'summer' ? 'summer' : 'day';
  },
  start(k) { // the old tune fades under the new one, and picks up where it was next time
    const c = Snd.ctx, t = c.currentTime, o = this.now; if (o) { o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, k === 'escape' ? .18 : .55); this.at[o.k] = o.i - o.i % (SONGS[o.k].n * 8); setTimeout(() => o.g.disconnect(), 5000); }
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(1, t + .15, k === 'escape' ? .1 : .5); g.connect(Snd.mus); this.key = k; this.now = { k, g, i: this.at[k] || 0, next: t + (o ? .35 : .1) };
  },
  tick() {
    const c = Snd.ctx; if (!c || !Snd.on || !SET.mus || c.state !== 'running') return; const k = this.want(); if (k !== this.key) { if (k !== this.w) { this.w = k; this.wt = c.currentTime; } if (!this.now || c.currentTime - this.wt > .5) this.start(k); } else this.w = null;
    const p = this.now; if (!p) return; if (p.next < c.currentTime - 1) p.next = c.currentTime + .1; while (p.next < c.currentTime + .35) { this.step(p.k, p.i++, p.next, p.g); p.next += SONGS[p.k].len; }
  },
  step(k, i, t, bus) {
    const s = SONGS[k], F = s.form, first = s.p[F[0]], q = Math.floor(i / s.n), i0 = i % s.n; let b = q % F.split('').reduce((a, x) => a + s.p[x][1].length, 0), P = first; for (const x of F) { P = s.p[x]; if (b < P[1].length) break; b -= P[1].length; }
    const f = d => s.key * Math.pow(2, (s.sc[(d - 1) % 7] + 12 * Math.floor((d - 1) / 7)) / 12), r = +P[1][b], L = s.len, seed = Math.sin((q * 31 + i0) * 12.9898) * 43758.5453, x = seed - Math.floor(seed), dn = s.low ? .25 : .5, I = this.ins;
    if (s.bass) { const h = s.bass[i0]; if (h !== '.') { const d = +h === 5 ? r + 4 : r; I.bass(f(d) * dn, t, L * (s.len < .28 ? 2 : s.n * .6), bus, k === 'escape' || k === 'show' ? .2 : .16); } }
    if (s.pad && !i0) [r, r + 2, r + 4].forEach((d, j) => I.pad(f(d) * (dn * 2), t, L * s.n * 1.15, bus, .028 - j * .003));
    if (s.comp[i0] === 'x') { const n = [r, r + 2, r + 4, r + 7]; if (k === 'visit' || k === 'park' || k === 'walk' || k === 'show' || k === 'escape' || k === 'summer') [r + 2, r + 4].forEach(d => I.pizz(f(d) * dn * 2, t, L * 1.3, bus, .035)); else I.soft(f(n[(i0 >> 1) % 4]) * dn * 2, t + x * .012, L * 3, bus, .038); }
    const T0 = P[0] && P[0].split('|')[b % (P[0].split('|').length)], h = T0 && T0[i0]; if (h && h !== '.') { let z = 1; while (i0 + z < s.n && T0[i0 + z] === '.') z++; const d = DEG(h), v = i0 ? .92 : 1; I[s.lead](f(d), t + x * .008, L * Math.min(z, 6), bus, v); if (x > .9 && s.len > .26 && z > 1) I[s.lead](f(d + 2), t + L * (z > 2 ? 2 : 1), L * 1.4, bus, .5); }
    if (s.soft && s.soft[i0] === 'x') I.kick(t, bus); if (s.hat && s.hat[i0] === 'x') I.hat(t, bus, i0 % 4 ? .5 : .8); if (s.wood && s.wood[i0] === 'x') I.wood(t, bus, i0 % 4 ? 620 : 820);
  },
  env(g, t, a, v, d, hold) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); if (hold) g.gain.setValueAtTime(v, t + Math.max(a, d - .06)); g.gain.exponentialRampToValueAtTime(.0006, t + d + (hold ? .08 : 0)); },
  osc(f, type, t, d, bus, v, a = .006, hold = 0, o = {}) { const c = Snd.ctx, w = c.createOscillator(), g = c.createGain(); w.type = type; w.frequency.setValueAtTime(f, t); if (o.det) w.detune.value = o.det; if (o.to) w.frequency.exponentialRampToValueAtTime(o.to, t + d); if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * o.vib, t + Math.min(.3, d)); l.connect(lg); lg.connect(w.frequency); l.start(t); l.stop(t + d + .15); } this.env(g, t, a, v, d, hold); let n = w; if (o.lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.lp; n.connect(q); n = q; } n.connect(g); g.connect(bus); w.start(t); w.stop(t + d + .15); },
  hiss(t, d, f, v, bus, type = 'highpass') { const c = Snd.ctx, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = Amb.white(); s.loop = true; q.type = type; q.frequency.value = f; this.env(g, t, .003, v, d); s.connect(q); q.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + d + .05); },
  ins: {
    bass: (f, t, d, b, v) => Music.osc(f, 'triangle', t, d, b, v, .015), pad: (f, t, d, b, v) => { Music.osc(f, 'sine', t, d, b, v, d * .3, 0, { det: -5 }); Music.osc(f, 'sine', t, d, b, v, d * .3, 0, { det: 6 }); }, soft: (f, t, d, b, v) => Music.osc(f, 'sine', t, d, b, v, .02),
    pluck: (f, t, d, b, v) => { Music.osc(f, 'triangle', t, Math.max(.5, d * 1.4), b, .085 * v); Music.osc(f * 2, 'sine', t, .25, b, .02 * v); },
    pizz: (f, t, d, b, v) => { Music.osc(f, 'triangle', t, Math.min(.2, d), b, v > .5 ? .13 * v : v); },
    bell: (f, t, d, b, v) => { Music.osc(f, 'sine', t, Math.max(1.2, d * 1.8), b, .07 * v, .003); Music.osc(f * 2.01, 'sine', t, .7, b, .02 * v, .003); Music.osc(f * 5.4, 'sine', t, .16, b, .007 * v, .002); },
    keys: (f, t, d, b, v) => { Music.osc(f, 'sine', t, Math.max(.9, d * 1.5), b, .09 * v, .01); Music.osc(f * 2, 'triangle', t, .5, b, .018 * v, .006); },
    whistle: (f, t, d, b, v) => Music.osc(f * 2, 'sine', t, d * .92, b, .05 * v, .04, 1, { vib: .006 }), brass: (f, t, d, b, v) => { Music.osc(f, 'sawtooth', t, d * .85, b, .05 * v, .02, 1, { lp: 1500 }); Music.osc(f * 2, 'sawtooth', t, d * .85, b, .02 * v, .02, 1, { lp: 1900 }); },
    squeeze: (f, t, d, b, v) => { Music.osc(f, 'square', t, d * .85, b, .034 * v, .02, 1, { lp: 1700, det: -7 }); Music.osc(f, 'square', t, d * .85, b, .034 * v, .02, 1, { lp: 1700, det: 8 }); }, organ: (f, t, d, b, v) => [[1, .05], [2, .035], [3, .012], [4, .015]].forEach(([m, a]) => Music.osc(f * m, 'sine', t, d * .9, b, a * v, .012, 1)),
    kick: (t, b) => Music.osc(110, 'sine', t, .14, b, .16, .003, 0, { to: 48 }), hat: (t, b, v) => Music.hiss(t, .04, 6500, .03 * v, b), wood: (t, b, f) => Music.osc(f, 'sine', t, .06, b, .06, .001, 0, { to: f * .8 })
  },
  sting(k) { // the short tune for a big moment. The music steps back to let it through
    const c = Snd.ctx; if (!c || !Snd.on) return; const t = c.currentTime + .03, S1 = { room: [[1, 0], [3, .12], [5, .24], [8, .36], [5, .5], [8, .62, 1]], human: [[5, 0], [5, .14], [8, .28], [7, .46], [8, .58], [10, .72, 1]], friend: [[3, 0], [5, .16], [6, .32], [5, .48], [8, .66, 1]], best: [[1, 0], [3, .1], [5, .2], [8, .3], [6, .46], [8, .58], [10, .7], [12, .84, 1]] }[k] || [[1, 0], [5, .15], [8, .3, 1]], f = d => 261.6 * Math.pow(2, (MAJ[(d - 1) % 7] + 12 * Math.floor((d - 1) / 7)) / 12);
    if (this.now) { const g = this.now.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.15, t, .08); g.setTargetAtTime(1, t + 1.9, .5); }
    S1.forEach(([d, at, end]) => { this.osc(f(d), 'triangle', t + at, end ? 1.3 : .3, Snd.fx, .13); this.osc(f(d) * 2, 'sine', t + at, end ? 1 : .22, Snd.fx, .04); if (end) [1, 3, 5].forEach(q => this.osc(f(q), 'triangle', t + at, 1.5, Snd.fx, .05, .02)); }); this.hiss(t + S1[S1.length - 1][1], .7, 5200, .035, Snd.fx);
  }
};

/* ================= the sky, as heard from inside ================= */
const Amb = {
  L: null, white() { if (this.wb) return this.wb; const c = Snd.ctx, b = this.wb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; return b; },
  build() {
    const c = Snd.ctx, loop = (type, f, q, rate) => { const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.white(); s.loop = true; s.playbackRate.value = rate; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; s.connect(k); k.connect(g); g.connect(Snd.fx); s.start(); return { k, g }; };
    this.L = { rain: loop('lowpass', 2200, .3, 1), roof: loop('bandpass', 520, .5, .5), wind: loop('bandpass', 260, 1.4, .25) };
  },
  t: 0, tick(dt, v, on) { // v: how wet and windy it is, on: how well it can be heard from here
    const c = Snd.ctx; if (!c || c.state !== 'running') return; if (!this.L) { if (v.wet < .02 && v.wind < .02) return this.little(dt, v, on); this.build(); } const t = c.currentTime, set = (g, x) => g.gain.setTargetAtTime(x, t, .4);
    if ((this.t -= dt) < 0) { this.t = .25; set(this.L.rain.g, .05 * v.wet * on); set(this.L.roof.g, .07 * v.wet * on); set(this.L.wind.g, .16 * v.wind * on * (.6 + .4 * Math.sin(clock * .7) * Math.sin(clock * .31))); this.L.wind.k.frequency.setTargetAtTime(260 + 120 * Math.sin(clock * .5), t, .5); } this.little(dt, v, on);
    if (v.wet > .3 && Math.random() < dt * 3 * v.wet * on) Snd.tone(900 + Math.random() * 1400, .05, { to: 500, v: .012 * on });
  },
  n: 3, little(dt, v, on) { // birds in the morning, crickets at night, when it is warm enough for either
    if ((this.n -= dt) > 0 || on < .5) return; const s = Weather.season(), warm = s === 'spring' || s === 'summer'; this.n = 2 + Math.random() * 5; if (v.wet > .15 || !warm || G0.mode !== 'play') return;
    if (W.night > .7) { const f = 3900 + Math.random() * 500; for (let i = 0; i < 4; i++) Snd.tone(f, .035, { v: .009, delay: i * .06 }); this.n = 1.4 + Math.random() * 2.4; } else if (W.night < .1 && S && S.t < .3) { const f = 1900 + Math.random() * 1100; for (let i = 0; i < 2 + Math.random() * 3; i++) Snd.tone(f * (1 + Math.random() * .2), .08, { to: f * (1.2 + Math.random() * .4), v: .014, delay: i * .13 }); }
  },
  thunder(near = 1) { const c = Snd.ctx; if (!c || !Snd.on) return; const t = c.currentTime, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.white(); s.loop = true; s.playbackRate.value = .3; q.type = 'lowpass'; q.frequency.setValueAtTime(420 * near, t); q.frequency.exponentialRampToValueAtTime(70, t + 2.6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3 * near, t + .09); g.gain.linearRampToValueAtTime(.13 * near, t + .5); g.gain.linearRampToValueAtTime(.2 * near, t + .8); g.gain.exponentialRampToValueAtTime(.001, t + 3); s.connect(q); q.connect(g); g.connect(Snd.fx); s.start(t); s.stop(t + 3.1); }
};

/* ================= everyone sounds like themselves ================= */
/* g: levels everyone out, so nobody shouts. p: how high, w: the buzz in it, k: size of the mouth, d: how long a syllable takes, c: which way the words go, v: wobble, j: how much it jumps about */
const VOX = {
  juniper: { p: 285, w: 'sawtooth', k: 1.12, d: .085, c: .06, v: 0, j: .16, g: 0.64 }, otis: { p: 150, w: 'sawtooth', k: .92, d: .14, c: -.05, v: 0, j: .07, g: 0.75 }, mabel: { p: 215, w: 'sawtooth', k: 1.02, d: .13, c: -.03, v: .035, j: .1, g: 0.73 }, kit: { p: 350, w: 'square', k: 1.25, d: .065, c: .1, v: 0, j: .22, g: 0.51 },
  rosa: { p: 235, w: 'triangle', k: 1.06, d: .12, c: .04, v: .01, j: .08, g: 0.29 }, bruno: { p: 118, w: 'sawtooth', k: .82, d: .11, c: .03, v: 0, j: .14, g: 0.81 }, zuri: { p: 262, w: 'triangle', k: 1.1, d: .1, c: .08, v: .015, j: .2, g: 0.25 }, hank: { p: 100, w: 'sawtooth', k: .85, d: .2, c: -.1, v: .008, j: .05, g: 0.84 },
  priya: { p: 246, w: 'triangle', k: 1.14, d: .115, c: .02, v: .012, j: .12, g: 0.35 }, finn: { p: 300, w: 'square', k: 1.15, d: .075, c: .12, v: 0, j: .2, g: 0.51 }, luna: { p: 226, w: 'triangle', k: 1.08, d: .16, c: -.04, v: .02, j: .16, g: 0.36 }, dex: { p: 172, w: 'sawtooth', k: .98, d: .08, c: .09, v: 0, j: .13, g: 0.81 },
  opal: { p: 256, w: 'sawtooth', k: 1, d: .13, c: -.12, v: .022, j: .1, g: 0.69 }, wes: { p: 138, w: 'square', k: .9, d: .12, c: .07, v: 0, j: .06, g: 0.76 }
};
const ME = { p: 92, w: 'triangle', k: .75, v: .01 }; // that is my own voice, when I hum
const VOW = [[760, 1250], [520, 1900], [340, 2350], [500, 920], [360, 780]];
const EMO = { // what comes out when words are not enough
  laugh: (V, v) => [0, 1, 2, 3, 4].forEach(i => Voice.syl(V, i * .13, .08, 1.35 - i * .07, .9, 0, v, 1.02)), cheer: (V, v) => { Voice.syl(V, 0, .12, 1.2, 1.2, 3, v); Voice.syl(V, .14, .36, 1.35, 1.7, 0, v); }, yawn: (V, v) => { Voice.syl(V, 0, .5, .85, 1.25, 0, v * .8); Voice.syl(V, .5, .7, 1.05, .55, 3, v * .7); }, huff: (V, v) => { if (Snd.ctx) Music.hiss(Snd.ctx.currentTime, .22, 900, v * .5, Snd.fx, 'bandpass'); Voice.syl(V, .1, .2, .8, .6, 4, v); },
  scared: (V, v) => { Voice.syl(V, 0, .1, 1.7, 2.1, 2, v); Voice.syl(V, .13, .22, 2, 1.7, 2, v); }, snore: (V, v) => { Voice.syl(V, 0, .7, .42, .5, 3, v * .5); if (Snd.ctx) Music.hiss(Snd.ctx.currentTime + .95, .6, 1500, v * .1, Snd.fx, 'bandpass'); }, hum: (V, v) => { const r = pick([[1, 1.25, 1.5, 1.25], [1.5, 1.33, 1.25, 1], [1, 1.12, 1.25, 1.5]]); r.forEach((q, i) => Voice.syl(V, i * .24, .2, q, q, 4, v * .6)); }, yum: (V, v) => { Voice.syl(V, 0, .2, 1, 1.25, 4, v); Voice.syl(V, .22, .3, 1.25, .95, 4, v); }, brr: (V, v) => { for (let i = 0; i < 7; i++) Voice.syl(V, i * .055, .045, 1.2, 1.1, 1, v * .8); }, gasp: (V, v) => { Voice.syl(V, 0, .28, .9, 1.7, 3, v); }
};
const FACE1 = { laugh: 'laugh', cheer: 'cheer', yawn: 'yawn', huff: 'huff', scared: 'scared', yum: 'yum', shiver: 'brr', tut: 'huff', offend: 'huff', dangle: 'scared', slump: 'huff' }, CHATS = { chat: 1, argue: 1, whisperA: .35, whisperB: .35, scheme: .4, tut: .7 }, HUMS = { cook: 1, garden: 1, bathe: 1, dance: 1, sweep: 1, muse: 1, piano: 0 };
const Voice = {
  of: a => VOX[a && a.def ? a.def.id : a] || VOX.rosa,
  syl(V, at, d, f0, f1, vw, v, stretch = 1) { // one little syllable: a buzz through a mouth of the right shape
    const c = Snd.ctx; if (!c || !Snd.on) return; const t = c.currentTime + .01 + at, o = c.createOscillator(), g = c.createGain(), F = VOW[vw] || VOW[0]; d *= stretch; o.type = V.w; o.frequency.setValueAtTime(V.p * f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(40, V.p * f1), t + d);
    if (V.v) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 6.5; lg.gain.value = V.p * V.v; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + .05); }
    F.forEach((f, i) => { const b = c.createBiquadFilter(), q = c.createGain(); b.type = 'bandpass'; b.frequency.value = f * V.k; b.Q.value = 4; q.gain.value = i ? .55 : 1; o.connect(b); b.connect(q); q.connect(g); }); const m = v * (V.w === 'triangle' ? 3.4 : V.w === 'square' ? 1 : 1.35) * (V.g || .5);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(m, t + Math.min(.02, d * .25)); g.gain.setValueAtTime(m, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d); g.connect(Snd.fx); o.start(t); o.stop(t + d + .03);
  },
  say(a, n = 4, mood = '', v = .11) { // mood bends it: up for a question, low for a no, bright for something good
    const V = this.of(a), up = mood === 'ask' ? .4 : mood === 'no' ? -.25 : mood === 'glad' ? .2 : 0, base = mood === 'glad' ? 1.12 : mood === 'no' ? .88 : 1; let t = 0; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 1, f = base * (1 + V.c * (u - .5) * 2 + (Math.random() - .5) * V.j * 2 + (up > 0 ? up * u * u : up * u)), d = V.d * (.8 + Math.random() * .5) * (i === n - 1 ? 1.4 : 1); this.syl(V, t, d, f, f * (i === n - 1 ? 1 + up * .6 + V.c : 1 + (Math.random() - .5) * .16), Math.floor(Math.random() * 5), v); t += d * 1.12; } return t;
  },
  mood: w => !Array.isArray(w) ? '' : w.includes('NO') ? 'no' : w.includes('WHAT') ? 'ask' : w.some(q => q === 'GOOD' || q === 'BIG' || q === 'MY') ? 'glad' : '',
  busy: 0, tick(dt) { // the sounds that go with what they are really doing
    this.busy -= dt; if (!Snd.ctx || !Snd.on || G0.mode !== 'play' || G0.view === 'wall' || G0.modal === 2) return; const L = all(), w = G0.watch && G0.watch.a; if (AL.im === 'hum' && AL.g.visible) { if ((this.al = (this.al || 0) - dt) < 0) { this.al = .5; this.syl(ME, 0, .42, pick([1, 1.125, 1.25, 1.5]), 1, 4, .06); } }
    for (const a of L) {
      const p = a.h.pose, t = a.task, on = a.h.root.visible && a.mode !== 'tube'; if (a.vp !== p) { a.vp = p; a.vt = on && (!t || t.started) ? rnd(.05, .3) : .4; a.vn = 0; } if (!on || (a.vt -= dt) > 0) continue; const k = FACE1[p], loud = (w === a ? .12 : .075) / Math.sqrt(Math.max(1, L.length / 3));
      if (k && !a.vn) { a.vn = 1; a.vt = 9; if (this.busy <= 0) { this.busy = .5; EMO[k](this.of(a), loud); } } else if (CHATS[p] && t && t.started) { a.vt = rnd(1.1, 2.1); if (this.busy <= 0) this.busy = this.say(a, 3 + Math.floor(Math.random() * 4), p === 'argue' ? 'no' : pick(['', 'ask', 'glad']), loud * CHATS[p]) + .1; } else if (p.includes('leep') && a.def.id !== 'opal') { a.vt = rnd(4.5, 7.5); if (this.busy <= 0 && ['hank', 'otis', 'bruno', 'mabel'].includes(a.def.id)) EMO.snore(this.of(a), loud * .6); } else if (HUMS[p] && t && t.started) { a.vt = rnd(4, 8); if (this.busy <= 0) { this.busy = 1; EMO.hum(this.of(a), loud * .7); } } else a.vt = .3;
    }
  }
};

/* HUMANARIUM: all sound is made on the spot */
'use strict';
const Snd = {
  on: true, ctx: null,
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { this.ctx = new A(); } catch (e) { return; }
    this.out = this.ctx.createGain(); this.out.connect(this.ctx.destination); this.fx = this.ctx.createGain(); this.fx.connect(this.out);
    this.mus = this.ctx.createGain(); this.mus.connect(this.out); this.level(1);
    this.next = this.ctx.currentTime + .4; this.step = 0;
  },
  level(now) { // 70 on the sliders is how it always sounded
    this.on = SET.on !== false; if (!this.out) return; const t = this.ctx.currentTime, k = v => Math.pow(v / 70, 1.5); [[this.out, this.on ? .8 : 0], [this.fx, k(SET.sfx)], [this.mus, .32 * k(SET.mus)]].forEach(([g, v]) => now ? g.gain.value = v : g.gain.setTargetAtTime(v, t, .04));
  },
  tone(f, d, o = {}) {
    if (!this.ctx || !this.on) return; const c = this.ctx, t = (o.at || c.currentTime) + (o.delay || 0), v = c.createOscillator(), g = c.createGain();
    v.type = o.type || 'sine'; v.frequency.setValueAtTime(f, t); if (o.to) v.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .15, t + (o.a || .008)); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    v.connect(g); g.connect(o.bus || this.fx); v.start(t); v.stop(t + d + .05);
  },
  noise(d, f, v = .1, q = 1) {
    if (!this.ctx || !this.on) return; const c = this.ctx, b = c.createBuffer(1, Math.max(1, c.sampleRate * d), c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; g.gain.value = v; s.connect(l); l.connect(g); g.connect(this.fx); s.start();
  },
  tap() { this.tone(520, .07, { type: 'triangle', v: .1 }); },
  coin() { this.tone(988, .1, { type: 'triangle', v: .12 }); this.tone(1319, .22, { type: 'triangle', v: .12, delay: .07 }); },
  place() { this.tone(170, .14, { to: 70, v: .28 }); this.noise(.07, 700, .13); },
  pour() { for (let i = 0; i < 6; i++) this.tone(500 + Math.random() * 500, .06, { v: .06, delay: i * .06, type: 'triangle' }); },
  splash() { this.noise(.16, 1600, .12, .7); },
  squish() { this.tone(300 + Math.random() * 200, .07, { to: 700, v: .05 }); },
  good() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .3, { type: 'triangle', v: .13, delay: i * .08 })); },
  big() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, .5, { type: 'triangle', v: .12, delay: i * .1 })); },
  bad() { this.tone(300, .18, { to: 230, type: 'triangle', v: .12 }); this.tone(230, .3, { to: 160, type: 'triangle', v: .12, delay: .16 }); },
  boop() { this.tone(420, .12, { to: 640, v: .16 }); },
  slam() { this.tone(130, .2, { to: 45, v: .4 }); this.noise(.12, 300, .3); },
  foot() { this.noise(.035, 900 + Math.random() * 500, .022, 1.5); }, crunch() { this.noise(.06, 2600, .07, 1); setTimeout(() => this.noise(.05, 2100, .05, 1), 90); },
  knock() { this.tone(520, .05, { to: 300, type: 'triangle', v: .1 }); this.noise(.03, 2400, .05, 1); }, page() { this.noise(.14, 3400, .035, .6); }, sweep() { this.noise(.18, 3000, .022, .5); },
  sizzle() { this.noise(.35, 5200, .04, .5); }, sneeze() { this.tone(500, .12, { to: 900, type: 'square', v: .02 }); setTimeout(() => { this.noise(.16, 1800, .13, .6); this.tone(800, .14, { to: 260, type: 'square', v: .03 }); }, 40); },
  /* tiny human voice */
  chat(n = 4, pitch = 1) { for (let i = 0; i < n; i++) { const f = (330 + Math.random() * 190) * pitch; this.tone(f, .09, { to: f * (.8 + Math.random() * .5), type: 'square', v: .022, delay: i * .1 }); } },
  tick(night) {
    if (!this.ctx || !this.on || !SET.mus || this.ctx.state !== 'running') return;
    const c = this.ctx; if (this.next < c.currentTime - 1) this.next = c.currentTime + .1;
    while (this.next < c.currentTime + .3) {
      const s = this.step++, bar = Math.floor(s / 8) % 8, beat = s % 8, len = night ? .46 : .34;
      const roots = [130.8, 110, 146.8, 98, 130.8, 164.8, 146.8, 98], r = roots[bar], sc = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
      if (beat === 0) { this.tone(r, len * 6, { type: 'triangle', v: .16, a: .03, at: this.next, bus: this.mus }); [1.5, 2, 2.5].forEach(m => this.tone(r * m, len * 8, { v: .035, a: .5, at: this.next, bus: this.mus })); }
      if (beat === 4) this.tone(r * 1.5, len * 3, { type: 'triangle', v: .09, a: .02, at: this.next, bus: this.mus });
      const seed = Math.sin(s * 12.9898) * 43758.5453, x = seed - Math.floor(seed);
      if (x < (night ? .22 : .5)) this.tone(261.6 * sc[Math.floor(x * 997) % (night ? 5 : 8)], len * 2.2, { type: 'triangle', v: .075, at: this.next, bus: this.mus });
      this.next += len;
    }
  }
};

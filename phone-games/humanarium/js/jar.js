/* HUMANARIUM: the cloud jar. Weather for indoors, until everybody moves to the Wall */
'use strict';
const WXJ = { // what I write down when the weather came out of my jar
  rainlisten: '{n} is listening to the rain land on the floor. The floor keeps saying the same thing.', raindance: 'Water falls out of my cloud and {n} dances. I should have opened this jar sooner.',
  stormscared: 'My cloud shouted and {n} left the floor. All of it. At once.', snowshiver: '{n} is cold. It is snowing in its house. I do see the link.',
  leavescatch: '{n} is chasing a leaf. The leaf is winning.', leavessneeze: 'I let a cloud of leaves out, and now {n} is sneezing. This may be my fault.', leaveslookout: '{n} is watching leaves fall with no tree above them. It touched its own hair, to check.',
  petalsstars: '{n} is watching flowers fall out of a cloud, very prettily.', petalsposy: '{n} caught a flower and will not give it back.', bowcheer: '{n} is shouting at the stripe above its house. A good kind of shouting.', bowheart: 'There is a rainbow over the habitat and {n} is making a heart at it. Possibly at me. I am taking it.'
};
const JARS = { // cap: the last line of the scene. c: the color of the clouds. n: how many of the clouds come out
  rain: { cap: 'Small rain, for small humans.', c: 0xb9c6da, n: 1 }, snow: { cap: 'Snow. Indoors. Nobody can stop me.', c: 0xeaf0f8, n: 1 }, storm: { cap: 'Oh. Those are the angry ones.', c: 0x7c88a8, n: 1 },
  hot: { cap: 'There was a small sun at the bottom.', c: 0xfff3dc, n: .6 }, leaves: { cap: 'This one is full of leaves. Who packed this?', c: 0xf5ecdc, n: 1 }, petals: { cap: 'These clouds are full of flowers.', c: 0xf7dde4, n: 1 }, bow: { cap: '', c: 0xffffff, n: 1 }
};
G['ui:jar'] = () => { const g = Jar.model(); g.scale.setScalar(.5); g.add(noCast(sph(.5, C.white, 0, .95, 0, 1.1, .8, 1, 12))); return g; };
const Jar = {
  C: [], st: null, g: null, wait: 0, lift: 0, bolt: 0, on: () => !!(typeof S !== 'undefined' && S && S.wx && S.wx.in),
  /* ---- brass, glass, and a knob for big hands ---- */
  model() {
    const br = 0xd9a441, bd = 0xb07c2c, g = new T.Group(), lid = new T.Group(), n = noCast;
    g.add(cyl(1.02, 1.12, .3, br, 0, .15, 0, 28), cyl(.95, .95, .1, bd, 0, .35, 0, 28), n(tor(.95, .075, br, 0, 1.5, 0, PI * 2, 30).rotateX(PI / 2))); at3(4, i => g.add(sph(.15, bd, cos(i * PI / 2 + .78) * .98, .06, sin(i * PI / 2 + .78) * .98, 1, .7, 1, 10), cyl(.045, .045, 1.14, br, cos(i * PI / 2 + .78) * .98, .94, sin(i * PI / 2 + .78) * .98, 8)));
    g.add(n(cyl(.92, .92, 1.1, M(0xcfe8ee, { transparent: true, opacity: .3, depthWrite: false, glow: .15 }), 0, .95, 0, 28)), n(rot(cyl(.27, .27, .06, C.cream, 0, .62, 1.0, 18), PI / 2, 0, 0)), n(box(.035, .19, .02, C.coral, .03, .67, 1.04)), n(sph(.045, C.ink, 0, .62, 1.045))); [-.42, .42].forEach(x => g.add(n(sph(.06, C.coral, x, .16, 1.04, 1, 1, .6, 8))));
    lid.add(cyl(1.08, 1.08, .16, br, 0, 0, 0, 28), sph(.98, br, 0, .06, 0, 1, .42, 1, 22), n(tor(.8, .04, bd, 0, .28, 0).rotateX(PI / 2)), cyl(.13, .17, .22, bd, 0, .52, 0, 12), sph(.24, C.coral, 0, .72, 0, 1, .85, 1, 14)); lid.position.y = 1.66; g.add(lid); g.lid = lid; return g;
  },
  cloud(m) { const g = new T.Group(); [[0, 0, 0, .82], [.78, -.12, .1, .58], [-.8, -.14, .05, .6], [.34, .34, -.1, .56], [-.36, .28, .08, .6], [1.24, -.24, 0, .34], [-1.24, -.25, 0, .36]].forEach(q => { const o = new T.Mesh(geo('puffy', () => { const q = new T.SphereGeometry(1, 18, 13), p = q.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const u = ss(-.9, .35, p.getY(i)); c.set([lerp(.72, 1, u), lerp(.76, 1, u), lerp(.88, 1, u)], i * 3); } q.setAttribute('color', new T.BufferAttribute(c, 3)); return q; }), m); o.position.set(q[0], q[1], q[2]); o.scale.set(q[3], q[3] * .8, q[3] * .85); o.raycast = () => { }; g.add(o); }); return g; },
  /* ---- high above, but never in front of anybody: the further forward a cloud hangs, the higher it hangs ---- */
  high: (z, e) => (z - e) / 1.46,
  spots(k) {
    const w = W.maxX - W.minX, n = Math.max(2, Math.round(clamp(2.4 + w / 2.4 + W.frontZ / 5, 4, 9) * JARS[k].n)), L = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : .5, z = lerp(-1.2, Math.max(.6, W.frontZ - 2), (i * .618) % 1); L.push({ x: lerp(W.minX + .9, W.maxX - .9, u), z, y: this.high(z, -5.7 - (i % 2) * 1.15 - (i % 3) * .3), s: (.74 + ((i * 7) % 5) * .08) * (w < 6 ? .82 : 1) }); } return L;
  },
  build() {
    if (this.g) return; const g = this.g = new T.Group(), no = o => { o.raycast = () => { }; o.frustumCulled = false; o.visible = false; g.add(o); return o; }; W.deskG.add(g); this.m = new T.MeshToonMaterial({ color: 0xffffff, vertexColors: true, gradientMap: softRamp, emissive: 0xffffff, emissiveIntensity: .06 }); this.o = new T.Object3D();
    const n = this.n = calm() ? 60 : 190; this.p = []; for (let i = 0; i < n; i++) this.p.push({ x: 0, y: -1, z: 0, s: rnd(.75, 1.25), a: rnd(0, 7) });
    this.rain = no(new T.InstancedMesh(new T.PlaneGeometry(.05, .56), new T.MeshBasicMaterial({ color: 0xa6cdec, transparent: true, opacity: 0, depthWrite: false, side: 2 }), n)); this.snow = no(new T.InstancedMesh(new T.IcosahedronGeometry(.075, 0), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), n));
    const s = new T.Shape(); s.moveTo(0, -.5); s.quadraticCurveTo(.42, -.1, 0, .5); s.quadraticCurveTo(-.42, -.1, 0, -.5); this.leaf = no(new T.InstancedMesh(new T.ShapeGeometry(s, 5), new T.MeshBasicMaterial({ color: 0xffffff, side: 2 }), n)); this.leaf.setColorAt(0, cA.set(0xffffff));
    this.wet = no(new T.InstancedMesh(new T.CircleGeometry(1, 18).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x8fb4d2, transparent: true, opacity: 0, depthWrite: false }), 40)); this.wet.renderOrder = 2; this.q = []; for (let i = 0; i < 40; i++) this.q.push([Math.random(), rnd(-2.1, 2.1), rnd(-2.1, 2.1), rnd(.14, .42), rnd(0, 7)]);
    this.sun = no(new T.Group()); this.sun.add(noCast(sph(.72, M(0xffd76a, { glow: .75 }), 0, 0, 0, 1, 1, 1, 22))); this.ray = new T.Group(); at3(9, i => this.ray.add(noCast(rot(cyl(.02, .13, .42, M(0xffc24d, { glow: .7 }), cos(i * PI / 4.5) * 1.12, sin(i * PI / 4.5) * 1.12, 0, 7), 0, 0, i * PI / 4.5 - PI / 2)))); this.sun.add(this.ray);
    this.bowG = no(new T.Group()); this.bm = [0xe58a7d, 0xefb277, 0xf3d98b, 0x9fcf9f, 0x8fbfdf, 0xb8a3d6].map((c, i) => { const m = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false }), o = new T.Mesh(new T.TorusGeometry(1 - i * .042, .023, 6, 48, PI), m); o.raycast = () => { }; this.bowG.add(o); return m; });
    { const b = new T.Shape(); [[.1, 1], [-.32, .08], [-.02, .08], [-.2, -.9], [.34, .24], [.05, .24], [.34, 1]].forEach((q, i) => i ? b.lineTo(q[0], q[1]) : b.moveTo(q[0], q[1])); this.zap = no(new T.Mesh(new T.ShapeGeometry(b), new T.MeshBasicMaterial({ color: 0xffe27a, side: 2 }))); }
  },
  /* ---- when ---- */
  free: () => G0.mode === 'play' && !S.wall && G0.view !== 'in' && G0.view !== 'wall' && !G0.modal && !G0.mini && !G0.watch && !G0.up && !G0.table && !G0.photo && !G0.focus && !G0.lower && !BO && !VIS && !press && !Party.on && !Party.q.length && !Stage.st && !G0.walk && !G0.show && !(Look.t > 0) && !AL.hands.some(h => h.busy || h.carry) && !all().some(a => a.mode === 'fall' || a.react),
  pick() { S.jar || (S.jar = {}); const L = Object.keys(JARS).filter(k => k !== 'bow'), n = L.filter(k => !S.jar[k]); return !S.jar.rain ? 'rain' : pick(n.length && Math.random() < .7 ? n : L.filter(k => k !== S.jarK)); },
  ask(k, film) { S.wx = { k: 'clear', t: 900, w: k || this.pick(), f: film ? 1 : 0 }; this.wait = film ? .35 : 1.6; },
  button() { closeSheet(); if (this.st) return; if (this.C.length || this.on()) { S.wx = { k: 'clear', t: rnd(50, 90) }; think('Back in the jar, everybody. Clouds too.', 1); this.wait = .3; return; } if (W.night > .5) return think('They are switched off. I will not rain on anybody who is asleep.', 1); this.ask(null, 1); },
  /* ---- the scene ---- */
  start(k, film, back) {
    this.build(); const st = this.st = { k, film, back, t: 0, ev: 0, h: AL.hands[1], c: this.model(), y: 0, rx: 0, lidT: 0 }, out = Object.values(slots).map(s => s.g.position).filter(p => p.z > W.frontZ + .3), xs = [1.3, -1.3, 0, 2.8, -2.8, 4, -4].map(x => clamp(W.cx + x, W.cx - 4.4, W.cx + 4.4)); st.z = W.frontZ + 1.95; st.x = xs.find(x => out.every(p => abs(p.x - x) > 1.9)); if (st.x === undefined) st.x = 1.3 + W.cx; st.h = AL.hands[st.x > AL.g.position.x ? 1 : 0]; st.h.jar = 1; st.puff = this.cloud(this.m); st.puff.position.y = .92; st.puff.scale.setScalar(back ? .001 : .42); st.c.add(st.puff); st.c.visible = false; W.scene.add(st.c); if (!back) this.paint(k, 1); st.h.vel.set(0, 0, 0); st.h.pos.set(W.cx + st.h.s * 9.5, 7, st.z - 1);
    if (!film) return; G0.mini = 'jar'; Look.stop(); NeedTip.id && NeedTip.hide(); document.body.dataset.jar = '1'; $('#jar').classList.add('on'); S.jar[k] = 1; AL.feel('hum', 3); this.cap(S.jar.n ? pick(['The jar again. It has been knocking.', 'I shook the jar. Something shook back.', 'Time to let some sky in.']) : 'This is my cloud jar. I was saving it.'); S.jar.n = (S.jar.n || 0) + 1;
  },
  cap(t) { const c = $('#j-cap'); if (!t) return c.classList.remove('on'); c.textContent = t; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); },
  paint(k, now) { const c = cA.set(JARS[k].c); this.to = c.clone(); if (now) this.m.color.copy(c); },
  out(i, s, from) { const c = { g: this.cloud(this.m), s, i, a: from ? 0 : 1, f: from, sp: rnd(0, 7) }; c.g.position.set(s.x, s.y, s.z); c.g.scale.setScalar(.001); this.g.add(c.g); this.C.push(c); return c; },
  spill() { // out they come, one after another
    const s = this.st, m = V3(s.x, 1.7, s.z), L = this.spots(s.k); s.puff.visible = false; L.sort((a, b) => abs(a.x - s.x) - abs(b.x - s.x)).forEach((p, i) => { const c = this.out(i, p, m); c.d = i * .2; }); this.sunT = s.k === 'hot' ? -L.length * .2 - .2 : null;
  },
  look(sec) { // everybody in there stops and looks up
    const ok = a => Crowd.can(a) && !a.off && !(a.task && (a.task.duo || a.task.duet || a.isNew())); all().filter(ok).forEach((a, i) => after(.25 + i * .14, () => { if (ok(a)) a.go(a.h.pos.x, a.h.pos.z, { pose: 'stars', kind: 'idle', dur: sec, yaw: toAlien(a.h.pos, .7), words: i === 0 ? ['WHAT', 'IS', 'THIS'] : i === 1 ? ['BIG', 'BIG'] : undefined }); }));
  },
  pour() { const s = this.st; if (s.fell) return; s.fell = 1; S.jarK = s.k; Weather.set(s.k, rnd(70, 110), 1); if (s.film) { this.cap(JARS[s.k].cap); AL.feel(s.k === 'storm' ? 'oh' : 'joy', 3); store.set(); } },
  end(cut) { // the jar is put away, or somebody skipped
    const s = this.st; if (!s) return; if (cut && !s.back) { if (!s.open) this.spill(); this.C.forEach(c => { c.a = Math.max(c.a, .6); c.d = 0; }); if (this.sunT !== null && this.sunT < 1) this.sunT = 1; this.pour(); } if (cut && s.back) this.poof(); this.st = null; W.scene.remove(s.c); tidy(s.c); s.h.jar = 0; if (!s.h.carry && !s.lost) { s.h.busy = null; s.h.spd = 7; s.h.grip = .12; }
    if (s.film) { if (G0.mini === 'jar') G0.mini = null; delete document.body.dataset.jar; $('#jar').classList.remove('on'); this.cap(''); Look.idle = 0; hud(); }
  },
  poof() { this.C.forEach(c => { if (this.g.visible) for (let i = 0; i < 3; i++) W.puff('steam', c.g.position.clone().add(V3(rnd(-.8, .8), rnd(-.2, .4), 0)), { s: .7, l: 1 }); this.g.remove(c.g); }); this.C = []; this.sunT = null; },
  clear() { if (this.st) { const s = this.st; s.back = 1; this.end(1); } this.poof(); },
  tickScene(dt) {
    const s = this.st, h = s.h, t = s.t += dt, at = (n, f) => { if (s.ev < n) { s.ev = n; f(); } }; if (!s.film && (G0.mini || BO || VIS || G0.up || S.wall || Stage.st || G0.walk || G0.show || G0.mode !== 'play' || h.carry || G0.view === 'in' || G0.view === 'wall')) { s.lost = !!h.carry; return this.end(1); } if (s.film && (G0.modal || S.wall || G0.mode !== 'play')) return this.end(1);
    h.busy = 1; const T1 = 1.25, OPEN = s.film ? 3.5 : 2.5, SHUT = OPEN + (s.back ? 2.6 : 4), GO = SHUT + .8, G1 = 2.62; let x = s.x, y = G1, z = s.z, lid = 0, tw = 0; s.c.visible = true;
    if (t < T1) { const u = ss(0, T1, t); h.spd = 9; h.grip = .9; x = lerp(W.cx + h.s * 7, s.x, u); y = lerp(6.5, G1, ss(.35, T1, t)); z = lerp(s.z - 2, s.z, u); }
    else if (t < GO) { at(1, () => { Snd.slam(); [-1, 1].forEach(q => W.puff('dust', V3(s.x + q, .1, s.z + .7), { s: .5, l: .8, gr: 1.2 })); }); s.down = 1; h.spd = 10; }
    if (t > T1 + .35 && t < OPEN - .9 && !s.back) { const w = sin(t * 34) * ss(T1 + .35, OPEN - 1, t); s.c.rotation.z = w * .05; s.c.position.x = s.x + w * .05; x += w * .08; if (t > T1 + .5) at(2, () => { Snd.noise(.8, 180, .16, .7); Snd.tone(120, .8, { to: 210, v: .07 }); if (s.film) this.cap('Something in there wants to come out.'); AL.feel('oh', 1.6); }); } else s.c.rotation.z *= .8;
    if (t > OPEN - .85 && t < OPEN) { tw = sin((t - OPEN + .85) * 14) * .5; x += tw * .25; at(3, () => { [0, .22, .44].forEach(d => Snd.tone(420 + d * 500, .12, { to: 620 + d * 500, v: .06, type: 'triangle', delay: d })); }); }
    if (t > OPEN) { at(4, () => { s.open = 1; Snd.tone(260, .25, { to: 900, v: .16 }); Snd.noise(.5, 900, .14, .5); for (let i = 0; i < 9; i++) W.puff('steam', V3(s.x + rnd(-.6, .6), 1.8, s.z + rnd(-.3, .5)), { s: rnd(.6, 1.1), l: 1.5, v: V3(rnd(-1.2, 1.2), rnd(1, 2.6), 0) }); if (s.back) { this.C.forEach((c, i) => { c.b = 0; c.d = i * .13; c.f = c.g.position.clone(); }); this.sunT = null; } else { this.spill(); if (s.film) { this.cap(''); this.look(5.5); } } AL.feel('joy', 3); }); lid = ss(OPEN, OPEN + .45, t) * (1 - ss(SHUT - .5, SHUT, t)); }
    if (!s.back && t > OPEN + 2.7) at(5, () => this.pour()); if (t > SHUT) at(6, () => { Snd.knock(); s.c.lid.rotation.z = 0; if (s.back) { s.puff.visible = true; AL.feel('proud', 2); } });
    x += lid * h.s * 1.75; y += lid * 1.5; z -= lid * .3; if (t > GO) { const u = ss(GO, GO + 1.1, t); h.spd = 9; x = lerp(s.x, W.cx + h.s * 10, u); y = lerp(G1, 8, u); z = lerp(s.z, s.z - 3, u); if (s.film && t > GO + .35) this.cap(''); if (t > GO + 1.15) return this.end(); } h.tgt.set(x, y, z);
    const L = s.c.lid, up = lid > .01 || t > OPEN && t < SHUT; if (up) { L.position.set(h.pos.x - s.x, Math.max(1.66, h.pos.y - G1 + 1.66), h.pos.z - s.z); L.rotation.y = 0; L.rotation.z = -h.s * lid * .22; } else { L.position.set(0, 1.66, 0); L.rotation.y = tw; }
    if (!s.down || t > GO) s.c.position.set(h.pos.x, Math.max(-.1, h.pos.y - G1 - .1), h.pos.z); else { s.c.position.y = -.1; s.c.position.z = s.z; if (!(t < OPEN - .9)) s.c.position.x = s.x; } s.puff.rotation.y += dt * 1.6; if (!s.back && s.puff.visible) s.puff.scale.setScalar(.42 + sin(t * 9) * .03);
  },
  shot(p, base) { // where the camera would like to be: close to the jar, then up to see the clouds
    const s = this.st; if (!s || !s.film) return null; if (s.t < 3.65) return { x: lerp(s.x, W.cx, .25), z: s.z - 1.4, y: p ? 2.2 : 2.5, d: p ? 21 : 17, p: .36 }; return { x: W.cx, z: W.cz, y: (p ? 3.5 : 3.6) + W.frontZ * .1, d: base * (p ? 1.1 : 1.16), p: p ? .56 : .5 };
  },
  /* ---- every frame ---- */
  tick(dt) {
    if (typeof S === 'undefined' || !S || !W.hab) return; if (S.wall) { if (this.C.length || this.st) this.clear(); if (S.wx && (S.wx.in || S.wx.w)) S.wx = { k: 'clear', t: 30 }; if (this.g) this.g.visible = false; return; }
    const w = S.wx; if (this.st) this.tickScene(dt); else if (G0.mode === 'play' && w) {
      if (w.w) { if (this.free() && (W.night < .5)) { if ((this.wait -= dt) <= 0) { const k = w.w, f = w.f || !(S.jar && S.jar[k]); S.jar || (S.jar = {}); this.poof(); this.start(k, f); } } else this.wait = Math.max(this.wait, .8); }
      else if (!w.in && this.C.length) { this.gone = (this.gone || 0) + dt; if (this.gone > 9) { this.gone = 0; this.poof(); } else if (this.free() && (this.wait -= dt) <= 0) { this.gone = 0; this.start('bow', 0, 1); } }
      else if (w.in && !this.C.length) { this.build(); this.paint(w.k, 1); this.spots(w.k).forEach((p, i) => this.out(i, p)); this.sunT = w.k === 'hot' ? 2 : null; }
    }
    this.draw(dt);
  },
  draw(dt) {
    const g = this.g; if (!g) return; const V = Weather.j, busy = !this.st && (G0.watch || G0.focus || G0.photo || G0.table); g.visible = W.hab.visible && G0.view !== 'in' && G0.view !== 'wall' && !Stage.st && !G0.walk; this.lift = lerp(this.lift, busy ? 1 : 0, 1 - Math.exp(-dt * 2.4)); if (this.on() && this.kk !== S.wx.k) { this.kk = S.wx.k; this.paint(this.kk); } if (this.to) this.m.color.lerp(this.to, 1 - Math.exp(-dt * .9)); this.m.emissiveIntensity = lerp(.07, .03, W.night) + this.bolt * .5; if (!g.visible) return;
    const L = this.lift * (7 + W.frontZ * .5), key = W.minX + '|' + W.maxX + '|' + W.frontZ; if (this.key !== key) { this.key = key; if (this.C.length && !this.st) { const k = this.on() ? S.wx.k : 'bow', P = this.spots(k); while (this.C.length < P.length) this.out(this.C.length, P[this.C.length]); this.C.forEach((c, i) => { if (P[i]) c.s = P[i]; }); } }
    for (let i = this.C.length - 1; i >= 0; i--) {
      const c = this.C[i], b = c.g, q = c.s, bx = q.x + sin(clock * .23 + c.sp) * .32, by = q.y + sin(clock * .7 + c.sp) * .13 + L, bz = q.z; if (c.d > 0) { c.d -= dt; if (c.b === undefined) { b.visible = false; continue; } } else b.visible = true;
      if (c.b !== undefined) { if (c.d <= 0) c.b += dt / 1.35; const u = ss(0, 1, c.b), s = this.st; if (c.b >= 1 || !s) { g.remove(b); this.C.splice(i, 1); if (s) Snd.tone(500 + i * 60, .12, { to: 300, v: .05 }); continue; } b.position.set(lerp(c.f.x, s.x, u), lerp(c.f.y, 1.5, u * u) + sin(u * PI) * .8, lerp(c.f.z, s.z, u)); b.scale.setScalar(q.s * (1 - u * .93)); b.rotation.y = u * 4; continue; }
      if (c.a < 1) { if (!c.a && c.f) Snd.tone(320 + c.i * 70, .3, { to: 620 + c.i * 60, v: .05 }); c.a = Math.min(1, c.a + dt / 2.1); const f = c.f || q, u = c.a, e = ss(0, 1, u), up = 1 - (1 - u) ** 2.2; b.position.set(lerp(f.x, bx, e) + sin(u * 9 + c.sp) * .5 * (1 - u) * u * 2, lerp(f.y, by, up), lerp(f.z, bz, e)); b.scale.setScalar(q.s * (.12 + .88 * ss(0, .85, u)) * (1 + sin(u * PI) * .12)); } else { b.position.set(bx, by, bz); const k = q.s * (1 + sin(clock * 1.1 + c.sp) * .018 + this.bolt * .05), z0 = b.scale.x; b.scale.setScalar(z0 < k * .9 ? lerp(z0, k, 1 - Math.exp(-dt * 4)) : k); }
    }
    { const a = this.sunT; if (a !== null && a !== undefined) { const bk = this.on() && S.wx.k === 'hot' || this.st; this.sunT = bk ? Math.min(2, a + dt / 1.8) : a - dt; if (this.sunT < 0 && !bk) this.sunT = null; const u = clamp(this.sunT || 0, 0, 1), f = this.st && this.sunT < 1 && this.sunT > 0 ? V3(this.st.x, 1.6, this.st.z) : null, tx = W.cx + .4, ty = this.high(.5, -6.1) + L, e = ss(0, 1, u); this.sun.visible = u > .01; this.sun.scale.setScalar(Math.max(.01, e)); this.sun.position.set(f ? lerp(f.x, tx, e) : tx, (f ? lerp(f.y, ty, e) : ty) + sin(clock * .8) * .1, f ? lerp(f.z, .5, e) : .5); this.ray.rotation.z += dt * .35; } else this.sun.visible = false; }
    /* rainbow */ { const o = V.bow, r = clamp((W.maxX - W.minX) / 2 - .1, 2.4, 5.2); this.bowG.visible = o > .02; this.bowG.scale.set(r, r * .72, r); this.bowG.position.set(W.cx, W.restY - .3 + L, -1.9); this.bm.forEach(m => m.opacity = .78 * o); }
    /* bolt */ this.bolt = Math.max(0, this.bolt - dt * 2.6); this.zap.visible = this.bolt > .25;
    this.fall(dt, V); this.floor(dt, V);
  },
  spot() { const c = rc(Math.floor(Math.random() * W.rooms)), k = W.big ? 4.7 : 2.35; return [c.x + rnd(-k, k), c.z + rnd(-2.35, 2.35)]; },
  fall(dt, V) {
    const on = V.wet > .03 ? 'rain' : V.snow > .03 ? 'snow' : V.fly > .03 ? 'leaf' : '', a = V.wet > .03 ? V.wet : V.snow > .03 ? V.snow : V.fly; ['rain', 'snow', 'leaf'].forEach(k => { this[k].visible = k === on; }); if (!on) return; const m = this[on], o = this.o, n = Math.min(this.n, Math.round((on === 'leaf' ? 15 : on === 'snow' ? 26 : 46) * (1 + (W.rooms - 1) * .55))); if (on !== 'leaf') m.material.opacity = (on === 'rain' ? .95 : .95) * a; m.count = n;
    if (on === 'leaf' && this.lk !== S.wx.k && this.on()) { this.lk = S.wx.k; const C1 = this.lk === 'petals' ? [0xf3c2c6, 0xf8dbd8, 0xeaa9b4] : [0xd9713f, 0xe8a04a, 0xc4553d, 0xd9b04a]; for (let i = 0; i < this.n; i++) m.setColorAt(i, cA.set(C1[i % C1.length])); m.instanceColor.needsUpdate = true; }
    const v = on === 'rain' ? 11 + V.wind * 3 : on === 'snow' ? 1.15 : .95; for (let i = 0; i < n; i++) { const p = this.p[i]; p.y -= v * p.s * dt * (on === 'leaf' ? 1 + sin(p.a * 2.1) * .6 : 1); p.a += dt; if (p.y < .04) { if (on === 'rain' && Math.random() < .1) this.ring(p); const c = this.spot(); if (a < .12 && !this.on()) { p.y = -1; } else { p.x = c[0]; p.z = c[1]; const top = this.high(p.z, -5.6); p.y = p.go ? top + rnd(0, 1.2) : rnd(.2, top); p.go = 1; } }
      const w = on === 'rain' ? 0 : sin(p.a * 1.5 + i) * .22; o.position.set(p.x + w, p.y, p.z); if (on === 'rain') o.rotation.set(0, 0, .04); else o.rotation.set(p.a * 1.7, p.a * 1.1 + i, p.a * 2.3); o.scale.setScalar(p.y < 0 ? .0001 : on === 'leaf' ? .3 * Math.min(1, a * 1.5) : p.s); if (on === 'rain') o.scale.x *= 1 - this.lift * .65; o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true;
  },
  ring(p) { const q = this.q[Math.floor(Math.random() * 40)]; q[4] = 0; },
  floor(dt, V) { // small puddles, or a little snow that stays a while
    const sn = V.snow > V.wet, to = Math.max(V.wet, V.snow) > .3 ? 1 : 0; this.fk = clamp((this.fk || 0) + (to ? dt / 14 : -dt / 11), 0, 1); const k = this.fk; this.wet.visible = k > .02; if (!this.wet.visible) return; if (to) this.wet.material.color.set(sn ? 0xffffff : 0x9cc3e0); this.wet.material.opacity = (sn || this.sn && !to ? .85 : .5) * Math.min(1, k * 2); if (to) this.sn = sn; const o = this.o; this.q.forEach((q, i) => { q[4] += dt; const c = rc(Math.floor(q[0] * W.rooms)), rp = !sn && V.wet > .2 ? sin(Math.min(1, q[4] * 2.2) * PI) * .1 : 0, e = i < 7 * W.rooms ? ss(i % 7 * .09, i % 7 * .09 + .45, k) : 0; o.position.set(c.x + q[1], .052 + (i % 5) * .0015, c.z + q[2]); o.rotation.set(0, q[0] * 9, 0); o.scale.set(q[3] * (e + rp) + .0001, 1, q[3] * .72 * (e + rp) + .0001); o.updateMatrix(); this.wet.setMatrixAt(i, o.matrix); }); this.wet.instanceMatrix.needsUpdate = true;
  },
  thunder() { const c = this.C[Math.floor(Math.random() * this.C.length)]; if (!c) return; this.bolt = calm() ? .3 : 1; this.zap.position.copy(c.g.position).add(V3(0, -1.1, .3)); this.zap.scale.setScalar(.95); },
  init() { $('#jar').addEventListener('click', () => { const s = this.st; if (s && s.t > .6) { Snd.tap(); this.end(1); } }); }
};
/* an umbrella, for rain that is either indoors or not */
PROPS.brolly = () => { const g = grp(cyl(.012, .012, .82, C.woodL, 0, .26, 0, 7), noCast(rot(tor(.035, .012, C.woodD, .035, -.15, 0, PI, 10), PI)), noCast(sph(.02, C.sun, 0, .69, 0))); at3(8, i => { const a = i * PI / 4, p = noCast(mesh(geo('brol', () => new T.SphereGeometry(.42, 5, 6, 0, PI / 4, 0, PI * .42)), M(i % 2 ? C.cream : C.coral, { side: 2 }), 0, .27, 0)); p.rotation.y = a; g.add(p); }); g.position.set(-.03, -.13, .05); g.rotation.x = 2.45; g.scale.setScalar(1.15); return g; };
poses.brolly = t => ({ tx: .02, tz: sin(t * 1.3) * .05, pz: sin(t * 1.3) * .04, Rx: -1.15, Re: -1.35, rez: -.3, lx: -.1, le: -.25, hx: -.16 + sin(t * .8) * .06, hz: sin(t * 1.3) * .08, L: -.03, r: -.03, k: 10, f: t % 6 > 4 ? 'wow' : 'smile' });
D.wx.rain.push(['brolly', '{n} has a very small umbrella. I did not give it one.', ['GOOD', 'THIS']]);

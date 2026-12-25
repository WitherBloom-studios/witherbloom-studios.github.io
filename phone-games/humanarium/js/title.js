/* HUMANARIUM: the front door. A lit-up home at night, me looking in, and one human who has become part of the sign */
'use strict';
const TBC = [[.0, 0], [.13, 2], [.26, 4], [.39, 5], [.52, 7], [.65, 9], [.78, 11], [.91, 12], [1, 14]]; // every letter is a note
const Glyph = { // plain block letters, one unit tall. o: outside, h: a hole in it, w: how wide
  poly(p, holes) { const s = new T.Shape(); p.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); s.closePath(); (holes || []).forEach(h => { const k = new T.Path(); h.forEach((q, i) => i ? k.lineTo(q[0], q[1]) : k.moveTo(q[0], q[1])); k.closePath(); s.holes.push(k); }); return s; },
  H: () => [.8, Glyph.poly([[0, 0], [.27, 0], [.27, .36], [.53, .36], [.53, 0], [.8, 0], [.8, 1], [.53, 1], [.53, .64], [.27, .64], [.27, 1], [0, 1]])],
  U() { const s = new T.Shape(); s.moveTo(0, 1); s.lineTo(0, .38); s.absarc(.4, .4, .4, PI, PI * 2, false); s.lineTo(.8, 1); s.lineTo(.53, 1); s.lineTo(.53, .4); s.absarc(.4, .4, .13, 0, PI, true); s.lineTo(.27, 1); s.closePath(); return [.8, s]; },
  M: () => [1, Glyph.poly([[0, 0], [.25, 0], [.25, .56], [.4, .2], [.6, .2], [.75, .56], [.75, 0], [1, 0], [1, 1], [.74, 1], [.5, .5], [.26, 1], [0, 1]])],
  A: () => [.92, Glyph.poly([[0, 0], [.27, 0], [.32, .19], [.6, .19], [.65, 0], [.92, 0], [.63, 1], [.29, 1]], [[[.38, .4], [.46, .72], [.54, .4]]])],
  N: () => [.84, Glyph.poly([[0, 0], [.26, 0], [.26, .52], [.56, 0], [.84, 0], [.84, 1], [.58, 1], [.58, .48], [.28, 1], [0, 1]])],
  R() { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(.27, 0); s.lineTo(.27, .3); s.lineTo(.36, .3); s.lineTo(.53, 0); s.lineTo(.84, 0); s.lineTo(.62, .36); s.absarc(.47, .67, .33, -.72, PI / 2, false); s.lineTo(0, 1); s.closePath(); const k = new T.Path(); k.moveTo(.27, .52); k.lineTo(.27, .78); k.lineTo(.44, .78); k.absarc(.44, .65, .13, PI / 2, -PI / 2, true); k.closePath(); s.holes.push(k); return [.84, s]; }
};
const Title = {
  on: 0, L: [], men: [], t: 0,
  save() { const s = store.get(); return s && s.name ? s : null; },
  open() {
    this.on = 1; this.t = 0; W.buildHab(3, 1); W.restX = 2.75; const sv = this.sv = this.save(), g = this.g = new T.Group(); W.scene.add(g); AL.lean = .55; AL.feel('joy', 3);
    /* the room: somebody clearly lives here */
    [['rug', 0, .55, 0, 1.25], ['sofa', -1.35, -1.55, .12], ['lamp', -2.1, -2.0, 0], ['shelfy', .55, -2.1, 0], ['palm', 2.0, -1.95, 0], ['tank', 1.75, -.55, -.5], ['guitar', -2.05, .35, .7], ['gnome', 2.05, 1.7, -.4], ['radio', -1.9, 1.75, .5]].forEach(([k, x, z, r, s]) => { if (!G[k]) return; const o = G[k](); o.position.set(x, 0, z); o.rotation.y = r; o.scale.setScalar(s || 1); g.add(o); });
    this.glow = [[0, 1.7, -.3, 9.5, .34, 0xffc27a], [-2.05, 1.75, -1.7, 3.4, .6, 0xffdc9a], [0, .2, .8, 6.5, .2, 0xffb868]].map(q => { const m = new T.Sprite(new T.SpriteMaterial({ map: ptex('glow'), color: q[5], transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, opacity: q[4] })); m.position.set(q[0], q[1], q[2]); m.scale.setScalar(q[3]); m.raycast = () => { }; g.add(m); return [m, q[4]]; });
    /* who lives here: yours, if you have some */
    const F = sv ? [{ def: sv.def, name: sv.name }, ...(sv.friend ? [sv.friend] : []), ...(sv.mates || []), ...(sv.wall && sv.wall.guests || [])] : [{ def: 'juniper', name: 'Juniper' }, { def: 'otis', name: 'Otis' }, { def: 'mabel', name: 'Mabel' }], keep = S, df = f => D.humans.find(h => h.id === f.def); this.F = F.filter(df); S = sv; const look = f => looks(df(f));
    const star = this.F[0], room = this.F.length > 3 ? this.F.slice(1, 4) : this.F.length > 1 ? this.F.slice(1) : []; if (!sv) room.push({ def: 'kit', name: 'Kit' }); if (!room.length) room.push(star);
    this.men = room.slice(0, 3).map((f, i) => { const m = new Pal(f, df(f), look(f)); $('#title').append(m.bub); m.h.pos.set([-.7, .8, 0][i], 0, [.7, .3, 1.5][i]); m.h.yaw = PI; m.rest = .4 + i * 1.3; return m; });
    /* the sign */
    const s = this.sign = new T.Group(); W.scene.add(s); const face = new T.MeshToonMaterial({ color: 0xfff6e2, gradientMap: ramp, emissive: 0xfff0cf, emissiveIntensity: .62 }), side = new T.MeshToonMaterial({ color: 0xc9573f, gradientMap: ramp, emissive: 0xa83f30, emissiveIntensity: .4 }); this.mats = [face, side]; this.L = [];
    ['HUMAN', 'ARIUM'].forEach((w, r) => { let x = 0; const R = []; [...w].forEach(c => { if (c === 'I') { R.push({ c, w: .58, x }); x += .58 + .1; return; } const [wd, sh] = Glyph[c](), q = new T.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: true, bevelThickness: .05, bevelSize: .052, bevelSegments: 2, curveSegments: 14 }); q.translate(-wd / 2, 0, -.1); const m = new T.Mesh(q, this.mats); R.push({ c, m, w: wd, x }); x += wd + .15; }); x -= .15; R.forEach((q, i) => { q.r = r; q.i = this.L.length; q.x = q.x + q.w / 2 - x / 2; q.y0 = r ? 0 : 1.22; q.tl = [.05, -.035, .03, -.05, .04][(i + r * 2) % 5]; q.y = 0; q.v = 0; q.a = 0; q.av = 0; if (q.c === 'I') { const h = q.h = new Human(look(star)); q.m = h.root; h.root.scale.setScalar(.7); h.root.traverse(o => { o.castShadow = o.receiveShadow = false; }); this.I = q; } s.add(q.m); this.L.push(q); }); this.w = Math.max(this.w || 0, x); }); S = keep;
    this.L.forEach(q => { q.d = calm() ? 0 : .25 + q.i * .085 + (q.h ? .5 : 0); q.y = calm() ? 0 : 5; q.fall = !calm(); }); this.act = { p: 'idle', y: .3, t: 0, d: 1.2 };
    this.menu(); this.place(); G0.snap = 1;
  },
  menu() {
    const sv = this.sv, b = $('#t-go'), names = this.F.slice(0, 2).map(f => esc(f.name)).join(this.F.length > 2 ? ', ' : ' and '), more = this.F.length - 2; $('#title .tag').hidden = !!sv; const keep = S; S = sv;
    b.innerHTML = sv ? `<span class="t-f">${this.F.slice(0, 3).map(f => `<img alt="" src="${Thumb.get('h:' + f.def)}">`).join('')}</span><span class="t-w"><b>Continue</b><small>Day ${sv.day || 1} with ${names}${more > 0 ? ` and ${more} more` : ''}</small></span><i>${icon('r')}</i>` : `<span class="t-w"><b>Open the crate</b><small>Somebody in there is knocking</small></span><i>${icon('r')}</i>`; S = keep; b.setAttribute('aria-label', sv ? `Continue with ${sv.name}, day ${sv.day || 1}` : 'Open the crate');
    $('#t-new').innerHTML = `${icon('book')}Saved games`; $('#t-set').innerHTML = `${icon('wrench')}Settings`;
  },
  close() {
    if (!this.on) return; this.on = 0; if (G0.mode === 'title') Iris.snap(); this.men.forEach(m => m.gone()); this.men = []; W.scene.remove(this.g, this.sign); this.glow.forEach(q => q[0].material.dispose()); tidy(this.g); tidy(this.sign); this.mats.forEach(m => m.dispose()); this.L = []; this.I = null; AL.lean = 0; Idle.stop(); W.buildHab(0, 1); if (G0.mode !== 'title') W.hab.visible = false; G0.snap = 1;
  },
  /* low, close to the table, looking up at everything */
  side: () => W.cam.aspect > 1.05,
  shot() { const a = W.cam.aspect; if (this.side()) { const d = 21.5; return { x: -Math.tan(W.cam.fov * PI / 360) * a * d * .4, z: -1, y: 3.05, d, p: .235 }; } const h = innerHeight, t2 = Math.tan(W.cam.fov * PI / 360) * 2; if (!this.top0 || this.t > this.nx) { this.nx = this.t + .4; const r = $('#title .acts').getBoundingClientRect(); if (r.height) this.top0 = r.top; } const A = (this.top0 || h * .7) - 20, B = h * .055 + this.pad() * .35 + 2.05 * this.size(h, h * a), vis = Math.max(6.4 / a, 7.3 * h / Math.max(120, A - B)), d = vis / t2; return { x: 0, z: -1, y: (A - h / 2) / h * vis - .75, d, p: .25 }; },
  pad: () => parseFloat(getComputedStyle($('#title')).paddingTop) || 0, size(H, V) { return this.side() ? Math.min(V * .4 / this.w, H * .235) : Math.min(V * .86 / this.w, H * .125); },
  place() { // the sign hangs in front of the lens, so it always fits
    const c = W.cam, D0 = 11, H = Math.tan(c.fov * PI / 360) * D0 * 2, V = H * c.aspect, sd = this.side(), k = this.size(H, V), s = this.sign, x = sd ? -V * .255 : 0, top = sd ? H * (innerHeight < 520 ? .43 : .37) : H * .5 - H * .055 - this.pad() / innerHeight * H * .35; s.quaternion.copy(c.quaternion); s.position.copy(c.position).add(_e.set(x, top - 2.22 * k, -D0).applyQuaternion(c.quaternion)); s.scale.setScalar(k); s.rotateX(-.05); s.rotateY((sd ? .1 : 0) + sin(this.t * .4) * .035);
  },
  fo() { const m = this.men[Math.floor(this.t / 4) % this.men.length]; return m ? m.h.pos : V3(0, 0, 1); },
  tick(dt) {
    if (!this.on) return; if (G0.mode !== 'title') return this.close(); this.t += dt; const vis = $('#title').classList.contains('on'); this.sign.visible = vis; this.glow.forEach(([m, o], i) => { m.material.opacity = o * (1 + sin(this.t * (2.1 + i)) * .05); });
    this.men.forEach((m, i) => { m.tick(dt); if (!m.q && (m.rest -= dt) <= 0) { const p = [[-.9, .8], [.7, .9], [0, 1.6], [1.1, 1.5], [-1.1, 1.6], [.2, .2]].filter(q => this.men.every(o => o === m || Math.hypot((o.q || o.h.pos).x - q[0], (o.q || o.h.pos).z - q[1]) > .8)), q = pick(p.length ? p : [[0, 1]]), a = pick([['wave', 1, ['YOU', 'BIG']], ['dance', 0], ['stars', 1, ['BIG']], ['cheer', 1, ['GOOD', 'GOOD']], ['flex', 1], ['yoga', 0], ['heart', 1, ['YOU', 'GOOD']], ['conduct', 0], ['spin', 0], ['clapH', 1]]); m.go(q[0], q[1], { pose: a[0], dur: rnd(3.5, 6), yaw: a[1] ? PI - q[0] * .25 + (q[0] > 0 ? .75 : -.75) : rnd(-.7, .7), words: a[2] && Math.random() < .55 ? a[2] : undefined }); } });
    /* letters land, hop and settle */
    this.L.forEach(q => {
      if (q.d > 0) { q.d -= dt; q.m.visible = q.d <= 0; if (q.d > 0) return; } q.m.visible = true; if (q.y > 0 || q.v > 0) { q.v -= 24 * dt; q.y += q.v * dt; if (q.y <= 0) { q.y = 0; const hit = -q.v; q.v = hit > 2.2 ? hit * .26 : 0; if (hit > 2.2) { q.av += (q.i % 2 ? 1 : -1) * Math.min(3, hit * .3); if (q.fall && Snd.ctx) { Snd.knock(); } if (q.h) q.h.bump(-2.2); } q.fall = 0; } }
      q.av += (-q.a * 130 - q.av * 9) * dt; q.a += q.av * dt; const br = sin(this.t * 1.1 + q.i * .7) * .012; q.m.position.set(q.x, q.y0 + q.y, q.h ? .1 : 0); if (!q.h) q.m.rotation.set(0, 0, q.tl + q.a * .5); else { const h = q.h, A = this.act; h.root.position.y = q.y0 - .02 + q.y; if (q.y > .3 && q.fall) h.set('fly'); else { if ((A.t += dt) > A.d) this.act = pick([{ p: 'wave', y: 2.3, d: 3.4 }, { p: 'idle', y: .35, d: 2.6 }, { p: 'dance', y: -.3, d: 4.5 }, { p: 'lookout', y: 2.2, d: 3.6 }, { p: 'stars', y: -.5, d: 3 }, { p: 'yawn', y: .3, d: 3.2 }, { p: 'flex', y: 2.4, d: 3 }].filter(o => o.p !== A.p)), this.act.t = 0; h.set(this.act.p); h.yaw += wrapPI(this.act.y - h.yaw) * Math.min(1, dt * 5); } h.lookAt = null; h.update(dt); h.root.rotation.y = h.yaw; h.root.position.x = q.x; h.root.position.z = .1; } if (!q.h) q.m.scale.setScalar(1 + br);
    });
  },
  light() { // night outside, lamps on inside
    if (!this.on) return; W.amb.intensity *= .98; W.amb.color.lerp(cA.set(0xb0a6ea), .5); W.sun.color.lerp(cA.set(0xffca92), .7); W.sun.intensity *= 2; W.sky.material.color.lerp(cA.set(0x262650), .6); },
  tap(x, y) { // everything on the sign makes a noise
    if (!this.on || !$('#title').classList.contains('on')) return; Snd.start(); v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(v2, W.cam); for (const q of this.L) { if (!ray.ray.intersectsBox(new T.Box3().setFromObject(q.m))) continue; if (q.y > .1) return; q.v = 3.2; q.y = .001; q.av += q.i % 2 ? 4 : -4; if (q.h) { q.h.bump(2.4); this.act = { p: 'scared', y: .2, t: 0, d: 1.1 }; Snd.chat(3, 1.3); } else Snd.tone(330 * Math.pow(2, TBC[q.i][1] / 12), .5, { type: 'triangle', v: .16 }); return; }
    let b = null, bd = 60; this.men.forEach(m => { const p = project(V3(m.h.pos.x, .9, m.h.pos.z)), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = m; } }); if (b) { b.go(b.h.pos.x, b.h.pos.z, { pose: pick(['cheer', 'hop', 'wave', 'heart']), dur: 2.6, yaw: PI + (b.h.pos.x > 0 ? .7 : -.7), words: pick([['WHAT'], ['BIG', 'HAND'], ['YOU', 'GOOD'], ['WHO', 'IS', 'THIS']]) }); b.h.bump(1.5); AL.feel('oh', 1.4); }
  }
};

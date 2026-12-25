/* HUMANARIUM: how it all began, and a finger that points at things for the first few days */
'use strict';
const Intro = {
  st: null,
  B: [ // what I think, and how long it takes to think it
    ['I ordered a lamp.', 2.6, s => { AL.feel('joy', 3); }],
    ['The door!', 2.1, s => { Snd.knock(); after(.28, () => Snd.knock()); after(.56, () => Snd.knock()); AL.feel('oh', 2); }],
    ['That is a strange box for a lamp.', 3.1, s => { s.c.visible = true; s.y = 11; s.vy = 0; s.fall = 1; }],
    ['It moved. Lamps do not do that.', 3.4, s => { [0, .5, 1.5, 1.8].forEach(t => s.at(t, () => { s.hop(); Snd.squish(); })); AL.feel('oh', 3); AL.lean = 1; }],
    ['I knocked. Something knocked back.', 4.2, s => { const h = freeHand(1); const k = q => ({ to: V3(1.5 + q, 1.1, 1.2), d: .22, spd: 16, fn: () => { Snd.knock(); s.hop(.35); } }); handSeq(h, [{ to: V3(2.2, 2.2, 1.4), d: .5, grip: .9, spd: 9 }, k(-.1), { to: V3(2, 1.4, 1.3), d: .16, spd: 14 }, k(-.1), { to: V3(2.6, 2.4, 1), d: .3 }]); s.at(2, () => { Snd.knock(); s.hop(.4); }); s.at(2.35, () => { Snd.knock(); s.hop(.4); }); }],
    ['It has a voice!', 3.4, s => { s.at(.1, () => { s.say('skree?'); Snd.chat(4, 1.2); }); s.at(1.6, () => { s.say('HOOB BLIB?!'); Snd.chat(6, 1.35); s.hop(); }); AL.feel('worry', 1.4); s.at(1.7, () => AL.feel('joy', 3)); }],
    ['This is much better than a lamp.', 3, s => { Snd.good(); AL.feel('joy', 4); for (let i = 0; i < 5; i++) s.at(i * .14, () => W.puff('heart', V3(rnd(-1, 1), 2.6, .8), { s: .32, l: 1.4 })); }]
  ],
  run(done) {
    const H1 = 1.15, c = new T.Group(), lid = new T.Group(), L = $('#intro'), s = this.st = { c, done, i: -1, t: 0, q: [], y: 0, vy: 0, sq: 0, sv: 0, rz: 0 }; G0.mode = 'intro'; document.body.dataset.mode = 'intro'; if (W.hab) W.hab.visible = false; if (W.secG) W.secG.visible = false; c.add(crateModel(H1), box(2.62, .68, .1, C.card, 0, 1.4, 1.38)); [-.3, 0, .3].forEach(x => c.add(noCast(rot(cyl(.075, .075, .03, C.ink, x, 1.42, 1.44, 14), PI / 2, 0, 0)))); lid.add(box(2.98, .14, 2.98, C.cardD, 0, 0, 0), noCast(box(.5, .15, 3, C.sun, 0, .006, 0))); lid.position.y = 1.82; c.add(lid); s.lid = lid; s.ly = 0; s.lv = 0; c.visible = false; W.scene.add(c); s.at = (t, f) => s.q.push([s.t + t, f]); s.hop = (k = 1) => { s.sv = 5 * k; s.rv = (Math.random() < .5 ? -1 : 1) * 1.7 * k; s.lv = 2.1 * k; }; s.say = t => { const b = $('#i-say'); b.textContent = t; s.sb = 1.5; b.classList.add('on'); };
    this.f = dt => this.tick(dt); ticks.add(this.f); L.onclick = e => { if (e.target.id === 'i-skip') { Snd.tap(); this.end(); } else this.next(); }; this.next();
  },
  next() { const s = this.st; if (!s) return; if (s.i >= 0 && s.t < .45) return; s.q.forEach(q => q[1]()); s.q = []; if (++s.i >= this.B.length) return this.end(); const b = this.B[s.i]; s.t = 0; if (s.i > 2 && s.fall) { s.fall = 0; s.y = 0; } const c = $('#i-cap'); c.textContent = b[0]; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); b[2](s); },
  tick(dt) {
    const s = this.st; if (!s) return; s.t += dt; for (let i = s.q.length - 1; i >= 0; i--) if (s.t >= s.q[i][0]) { const f = s.q.splice(i, 1)[0][1]; f(); if (this.st !== s) return; }
    if (s.fall) { s.vy -= 26 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.fall = 0; s.sv = -9; Snd.slam(); [-1.5, -.7, .7, 1.5].forEach(x => W.puff('dust', V3(x, .15, 1.5), { s: .55, l: .8, gr: 1.4 })); AL.feel('oh', 2); this.shake = .35; } }
    s.sv += (-s.sq * 260 - s.sv * 11) * dt; s.sq += s.sv * dt; s.rv = (s.rv || 0) + (-s.rz * 240 - (s.rv || 0) * 9) * dt; s.rz += s.rv * dt; s.lv -= 13 * dt; s.ly += s.lv * dt; if (s.ly < 0) { s.ly = 0; s.lv = s.lv < -1 ? -s.lv * .3 : 0; } s.lid.position.y = 1.82 + s.ly; s.lid.rotation.z = s.ly * .5 * (s.rz > 0 ? 1 : -1); const q = clamp(s.sq, -.3, .3); s.c.position.set(0, s.y + Math.max(0, q) * .8 - .1, .3); s.c.rotation.z = s.rz * .6; s.c.scale.set(1 - q * .3, 1 + q * .6, 1 - q * .3);
    if (s.sb > 0) { const b = $('#i-say'), p = project(V3(0, 2.5, 1.2)); b.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-100%)`; if ((s.sb -= dt) <= 0) b.classList.remove('on'); } if (this.shake > 0) this.shake -= dt; if (s.t > this.B[s.i][1]) this.next();
  },
  end() { const s = this.st; if (!s) return; this.st = null; this.shake = 0; ticks.delete(this.f); W.scene.remove(s.c); unbake(s.c); AL.lean = 0; $('#i-say').classList.remove('on'); $('#i-cap').classList.remove('on'); s.done(); }
};

/* ---- one small hint at a time, only while something really can be done ---- */
const Hints = {
  now: null, t: 0, cd: 5, w: {},
  L: [
    ['watch', () => agents[0] && !agents[0].off && agents[0].isNew(), '#b-watch', () => Pad.on ? `It is doing something. Press <b>${Pad.n[2]}</b> to watch.` : 'It is doing something. Tap here to <b>watch</b>.'],
    ['give', () => S.mystery && S.mystery.clues > 0 && !S.solved.length, '#b-give', () => 'I have a clue. Pick something to <b>give</b> it.'],
    ['refill', () => Hints.empty(), () => { const s = Hints.empty(); return s && V3(s.x, .1, s.z + .5); }, () => `Empty! ${Pad.on ? 'Press' : 'Tap'} it to fill it up.`],
    ['pet', () => (S.hints.watch > 8 || S.day > 1) && Hints.calm(), () => Hints.feet(), () => `${Pad.on ? 'Press' : 'Tap'} your human to <b>pet</b> it.`],
    ['home', () => nextRoomReady() && S.rooms < D.tiers[S.tier].max && S.coins >= D.rooms[S.rooms].cost, '#b-home', () => 'Enough zibs for <b>another room</b>!'],
    ['carry', () => S.solved.length > 1 && Hints.calm(), () => Hints.feet(), () => `<b>Hold</b> ${Pad.on ? Pad.n[0] + ' on' : 'your finger on'} your human to pick it up.`],
    ['need', () => S.solved.length > 1 && METERS().some(n => Needs.avg(n.id) < 60), '#meters', () => Pad.on ? 'Point at a circle to see what it means.' : 'Hold a finger on a circle to see what it means.'],
    ['shop', () => S.solved.length > 2 && S.coins >= 40, '#b-shop', () => 'I have zibs to spend. Something nice from the <b>shop</b>?'],
    ['swap', () => all().length > 1, '#b-who', () => `${Pad.on ? 'Press a bumper' : 'Tap the name'} to look after the other one.`]
  ],
  empty: () => Object.values(slots).find(s => s.def.supply && S.items[s.key] && !S.items[s.key].out && S.items[s.key].supply <= 0),
  calm: () => { const a = agents[0]; return a && !a.off && a.mode === 'free' && !a.hold && a.task && a.task.started && ['idle', 'quirk'].includes(a.task.kind) && !a.task.pose.includes('leep') && petT <= 0; },
  feet: () => { const p = agents[0].h.pos; return V3(p.x, .05, p.z + .35); },
  reset() { this.now = null; this.cd = 3; this.w = {}; },
  old() { if (!S.hints) { S.hints = {}; if (S.day > 2 || S.solved.length > 3) this.L.forEach(q => { S.hints[q[0]] = 9; }); } }, // whoever has been playing a while knows all this
  did(k) { if (!S || !S.hints) return; S.hints[k] = 9; if (this.now && this.now[0] === k) { this.now = null; this.cd = 4; } },
  tick(dt) {
    if (!S.hints) this.old(); const ok = G0.mode === 'play' && G0.view !== 'wall' && !G0.modal && !G0.mini && !G0.watch && !G0.photo && !G0.up && !G0.walk && !G0.table && !VIS && !BO && !press && !$('#think').classList.contains('on') && !document.body.dataset.show && !document.body.dataset.dress;
    if (this.now) { if (!ok || !this.now[1]() || (this.t += dt) > 10) { if (this.t > 2) S.hints[this.now[0]] = (S.hints[this.now[0]] || 0) + 1; this.now = null; this.cd = 14; } } else if (ok && (this.cd -= dt) <= 0) { for (const h of this.L) { if ((S.hints[h[0]] || 0) > 2) continue; if (!h[1]()) { this.w[h[0]] = 0; continue; } if ((this.w[h[0]] = (this.w[h[0]] || 0) + .5) >= 1.5) { this.now = h; this.t = 0; this.w = {}; break; } } if (!this.now) this.cd = .5; }
  },
  draw() {
    const b = $('#hint'), h = this.now; if (!h || !S || G0.modal) { b.classList.remove('on'); return; } const t = h[3](); if (b._h !== t) $('#hint span').innerHTML = b._h = t; let x, y, up;
    if (typeof h[2] === 'string') { const e = $(h[2]), r = e && e.getBoundingClientRect(); if (!r || !r.width) { b.classList.remove('on'); return; } x = r.left + r.width / 2; up = r.top > innerHeight / 2; y = up ? r.top - 8 : r.bottom + 8; } else { const v = h[2](); if (!v) return; const p = project(v); x = p[0]; y = p[1] + 6; up = false; }
    const z = (Pad.z || 1) * (Set1.t || 1), w = b.getBoundingClientRect().width, X = clamp(x, w / 2 + 10, innerWidth - w / 2 - 10); b.style.setProperty('--ax', clamp(x - X, -w / 2 + 22, w / 2 - 22) / z + 'px'); b.classList.toggle('up', up); b.style.left = X / z + 'px'; b.style.top = clamp(y, 50, innerHeight - 50) / z + 'px'; b.classList.add('on');
  }
};

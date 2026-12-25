/* HUMANARIUM: turning furniture around, and everybody having an opinion about new things */
'use strict';
const TDEF = {}, QT = PI / 2; Object.keys(D.items).forEach(k => { D.items[k].id0 = k; });
function turned(id, r) { // the same item facing another way: footprint, and where a human stands or sits
  const d = D.items[id]; d.id0 = id; r = ((r || 0) % 4 + 4) % 4; if (!r) return d; const k = id + '|' + r; if (TDEF[k]) return TDEF[k];
  const c = [1, 0, -1, 0][r], s = [0, 1, 0, -1][r], n = Object.assign({}, d, { r, f: r % 2 ? [d.f[1], d.f[0]] : d.f }); if (d.use) { const u = d.use; n.use = Object.assign({}, u, { x: u.x * c + u.z * s, z: -u.x * s + u.z * c, yaw: (u.yaw || 0) + r * QT }); } return TDEF[k] = n;
}
const front = (s, d, side = 0) => { const a = (s.def.r || 0) * QT; return [s.x + sin(a) * d + cos(a) * side, s.z + cos(a) * d - sin(a) * side]; }, deep = s => (s.def.r % 2 ? s.def.f[0] : s.def.f[1]) / 2; // a spot in front of an item, wherever its front is
function useSpot(s) { // where to stand to use it: its front, or the nearest side that is not against a wall or another item
  const u = s.def.use, base = D.items[s.id], b = base.use, r0 = s.def.r || 0, gap = b.z - base.f[1] / 2, rm = roomAt(s.x, s.z), c = rm < 0 ? null : rc(rm), hw = W.big && rm < 20 ? 4.8 : 2.32;
  const clear = (x, z) => (!c || abs(x - c.x) < hw && abs(z - c.z) < 2.32) && !Object.values(slots).some(o => o !== s && !o.out && !o.def.flat && abs(x - o.x) < o.def.f[0] / 2 + .12 && abs(z - o.z) < o.def.f[1] / 2 + .12);
  if (b.z <= 0 || clear(s.x + u.x, s.z + u.z)) return [s.x + u.x, s.z + u.z, u.yaw];
  for (const q of [1, 3, 2]) { const a = (r0 + q) * QT, d = base.f[q % 2 ? 0 : 1] / 2 + gap, x = s.x + sin(a) * d, z = s.z + cos(a) * d; if (clear(x, z)) return [x, z, (b.yaw || 0) + a]; }
  return [s.x + u.x, s.z + u.z, u.yaw];
}
const Turn = {
  s: null, t: 0,
  show(s, t = 6) { this.s = s; this.t = t; if (!s.out && !S.tips.turn && S.tips.sell) { S.tips.turn = 1; think('I can turn furniture to face another way. The button is right above it.'); } },
  go(s) {
    if (!s || s.vis || !slots[s.key] || s.sold || G0.mode !== 'play' || G0.modal || G0.mini) return; const k = rec(s.key), held = press && press.drag && press.drag.s === s; this.show(s);
    if (all().some(a => a.task && a.task.slot === s.key && a.task.started && (a.task.pose.includes('leep') || a.task.kind === 'bath'))) return think('Somebody is using that. I will turn it when they get out.', 1);
    const r0 = k.r || 0, rm = roomAt(s.x, s.z), was = rm < 0 || s.out ? null : span(s.def, rm).map((v, i) => abs((i < 2 ? s.x : s.z) - v) < .06); let done = 0;
    for (let i = 1; i < 4 && !done; i++) {
      const r = (r0 + i) % 4, d = turned(s.id, r); let p = [s.x, s.z];
      if (!held && !s.out) { if (was) { const v = span(d, rm); p = [was[0] ? v[0] : was[1] ? v[1] : s.x, was[2] ? v[2] : was[3] ? v[3] : s.z]; } if (!fits(d, p[0], p[1], s.key)) { p = findSpot(d, p[0], p[1], s.key); if (!p || Math.hypot(p[0] - s.x, p[1] - s.z) > 1.8) continue; } }
      all().forEach(a => { if (a.task && a.task.slot === s.key) a.endTask(); }); k.r = r; s.def = d; done = i; if (!held && !s.out) { s.x = k.x = p[0]; s.z = k.z = p[1]; }
    }
    if (!done) return think('There is no room to turn it here. I should move it first.', 1);
    s.ry = (s.ry === undefined ? r0 * QT : s.ry) + done * QT; s.wobv = 3; Snd.boop(); if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { }
    if (s.out && !held) { const p = tableSpot(s, s.x, s.z); s.x = k.x = p[0]; s.z = k.z = p[1]; } if (!held) { rebuildGrid(); store.set(); }
  },
  tick(dt) {
    Object.values(slots).forEach(s => { if (s.ry === undefined) return; const g = s.g, q = 1 - Math.exp(-dt * 13); g.rotation.y = lerp(g.rotation.y, s.ry, q); if (!(press && press.drag && press.drag.s === s)) { g.position.x = lerp(g.position.x, s.x, q); g.position.z = lerp(g.position.z, s.z, q); } if (abs(g.rotation.y - s.ry) < .004 && (press && press.drag && press.drag.s === s || Math.hypot(g.position.x - s.x, g.position.z - s.z) < .01)) { g.rotation.y = (s.def.r || 0) * QT; if (!(press && press.drag && press.drag.s === s)) { g.position.x = s.x; g.position.z = s.z; } s.ry = undefined; } });
    if (this.s) { this.t -= dt; if (this.t <= 0 || slots[this.s.key] !== this.s || this.s.sold) this.s = null; }
  },
  draw() { // the button floats over the item
    const b = $('#turn'), s = this.s, on = !!(s && G0.mode === 'play' && G0.view !== 'wall' && G0.view !== 'in' && !G0.modal && !G0.mini && !G0.photo && !G0.watch); if (b.hidden === on) b.hidden = !on; if (!on) return;
    const p = project(V3(s.g.position.x, 1.5 + s.g.position.y, s.g.position.z)); b.style.transform = `translate(${clamp(p[0], 62, innerWidth - 120)}px,${clamp(p[1], 120, innerHeight - 150)}px) translate(-50%,-100%)`;
  }
};

/* ---------- everybody reacts ---------- */
const Crowd = {
  now: null, wait: null,
  can(a) { const t = a.task; return a.mode === 'free' && !a.hold && !a.exit && a.h.root.visible && !(G0.watch && G0.watch.a === a) && !(S.sick && S.sick.seen && S.sick.who === a.def.id) && !(t && (['bath', 'break', 'treat', 'present', 'gift', 'mystery', 'sick', 'meet', 'lurk', 'decoy', 'queue', 'bye'].includes(t.kind) || t.pose.includes('leep'))); },
  ok() { return G0.mode === 'play' && G0.view !== 'wall' && !BO && !G0.mini && W.night < .6; },
  gather(at, o = {}) { // come and look
    this.now = null; if (!this.ok()) return; const L = all().filter(a => a !== o.but && this.can(a)); if (!L.length) return;
    const R = o.r || 1.5, face = { h: { pos: V3(at.x, 0, at.z) } }, rm = roomAt(at.x, at.z), c = rm < 0 ? null : rc(rm), m = W.big && rm < 20 ? 4.5 : 2.05, free = [];
    for (const k of [1, 1.5]) for (const q of [-1.25, 1.25, -.62, .62, 0, -1.9, 1.9, -2.6, 2.6]) { // spots around it, front ones first, none on top of each other
      let x = at.x + sin(q) * R * k, z = at.z + cos(q) * R * k; if (c) { x = clamp(x, c.x - m, c.x + m); z = clamp(z, c.z - 2.05, c.z + 2.05); } [x, z] = pathTo(x, z, x, z).pop();
      if (Math.hypot(x - at.x, z - at.z) < .75 || o.but && Math.hypot(x - o.but.h.pos.x, z - o.but.h.pos.z) < .8 || free.some(w => Math.hypot(w[0] - x, w[1] - z) < .7) || free.length > L.length) continue; free.push([x, z]);
    }
    const who = []; L.sort((a, b) => a.h.pos.distanceTo(face.h.pos) - b.h.pos.distanceTo(face.h.pos)).forEach((a, i) => {
      const p = a.h.pos; if (!free.length) free.push([p.x, p.z]); free.sort((q, w) => Math.hypot(q[0] - p.x, q[1] - p.z) - Math.hypot(w[0] - p.x, w[1] - p.z)); const [x, z] = free.shift(); who.push(a);
      a.go(x, z, { pose: i % 2 ? 'idle' : 'petSnail', kind: 'crowd', dur: 9, face, faceOther: 1, tip: 0, words: i ? undefined : ['WHAT', 'IS', 'THIS'] });
    }); this.now = { who, at: face, o };
  },
  react(good, o = {}) { // each in its own way, one after the other
    const n = this.now; this.now = null; if (!n) return 0; let k = 0;
    n.who.forEach((a, i) => after(.12 + i * .28, () => {
      if (a.mode !== 'free' || !a.task || a.task.kind !== 'crowd') return; const p = a.h.pos, A = D.about[a.def.id] || {}, love = good && (o.pet && petTaste(a.def.id, o.pet) === 3 || o.thing && A.thing === o.thing || o.dish && (A.loves || []).includes(o.dish)), hate = o.dish && (A.hates || []).includes(o.dish), h = [...a.def.id].reduce((s, c) => s * 7 + c.charCodeAt(0), i) % 97;
      const P = love ? 'cheer' : hate ? 'yuck' : good ? ['cheer', 'dance', 'wave', 'nod'][(h + S.day + i) % 4] : ['shrug', 'refuse', 'shrug'][(h + i) % 3], you = good && !hate && P !== 'nod' && P !== 'dance';
      a.go(p.x, p.z, { pose: P, kind: 'idle', dur: love ? 3.4 : 2.4 + (h % 5) * .16, you, face: you ? undefined : n.at, faceOther: you ? 0 : 1, end: () => { if (o.thing && good && live(o.thing) && a.mode === 'free' && !(a.guest && a.guest.visit)) { const q = mNow(a); if (q.k === 'use' && q.id === o.thing && !busyBy(o.thing, a)) a.use(o.thing); } }, words: love ? ['MY', 'MY', 'MY'] : hate ? ['NO', 'NO'] : i < 2 ? (o.dish ? ['ME', 'WANT'] : good ? [pick(['GOOD', 'BIG']), 'THIS'] : ['WHAT']) : undefined });
      if (love) { for (let j = 0; j < 3; j++) after(j * .2, () => W.puff('heart', headPos(a), { s: .3, l: 1.6 })); trust(1, a); } else if (good && !hate) trust(.4, a);
    })); k = n.who.length; return k;
  },
  item(key) { if (G0.mode === 'play' && S && !G0.quietItem) this.wait = { key, t: .3 }; }, // something new has been put down
  tick(dt) {
    const w = this.wait; if (w && !G0.modal && (w.t -= dt) < 0) { this.wait = null; const s = slots[w.key]; if (s && !s.out && this.ok()) { this.gather({ x: s.x, z: s.z }, { r: Math.max(...s.def.f) / 2 + .75 }); const n = this.now; if (n) { n.t = 0; n.key = w.key; } } }
    const n = this.now; if (n && n.key) { n.t += dt; if (n.t > 1.6 && n.who.every(a => !a.task || a.task.kind !== 'crowd' || a.task.started) || n.t > 5) this.react(true, { thing: n.key }); }
  }
};

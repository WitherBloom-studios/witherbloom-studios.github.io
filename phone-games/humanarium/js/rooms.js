/* HUMANARIUM: what each room on the Wall is for, who may use it, and everybody travelling between them. */
'use strict';
D.rtypes = [
  { id: '', n: 'No label', i: 'home', c: '#8c8577', w: [] }, { id: 'bed', n: 'Bedroom', i: 'moon', c: '#5c6bb0', w: [['sleep', 'fbed', 'fbed2', 'dbl', 'a bed']] }, { id: 'living', n: 'Living Space', i: 'sofa', c: '#c9573f', w: [['sit', 'sofa', 'beanbag', 'somewhere to sit']] },
  { id: 'kitchen', n: 'Kitchen', i: 'bowl', c: '#c98a1e', w: [['food', 'food'], ['water', 'water'], ['cook', 'a stove']] }, { id: 'dining', n: 'Dining Room', i: 'fork', c: '#a86a4a', w: [['food', 'food'], ['sit', 'sofa', 'somewhere to sit']] }, { id: 'bath', n: 'Restroom', i: 'roll', c: '#2f8a96', w: [['loo', 'a toilet'], ['clean', 'a bath']] },
  { id: 'play', n: 'Playroom', i: 'ball', c: '#d2607f', w: [['fun', 'arcade', 'tramp', 'a toy']] }, { id: 'study', n: 'Study', i: 'book', c: '#6f5a86', w: [['books', 'books']] }, { id: 'garden', n: 'Garden', i: 'leaf', c: '#4e8a4a', w: [['nature', 'fern', 'palm', 'flower', 'a plant']] },
  { id: 'music', n: 'Music Room', i: 'note', c: '#8a5aa8', w: [['music', 'guitar', 'radio', 'music']] }, { id: 'art', n: 'Art Room', i: 'brush', c: '#b5622f', w: [['paint', 'easel', 'an easel']] }, { id: 'gym', n: 'Gym', i: 'gym', c: '#3f6f78', w: [['mill', 'tramp', 'something to run on']] }
];
const LOBBY = -4.2; // where the tube comes in
const Rooms = {
  tm: {}, trips: [], said: 0,
  type: i => D.rtypes.find(t => t.id === (wRoom(i).type || '')) || D.rtypes[0], cap: i => wRoom(i).type === 'bed' ? 2 : 14,
  named: i => `${D.rtypes.some(t => t.id && t.n === wRoom(i).name) ? 'the ' : ''}<b>${esc(wRoom(i).name)}</b>`,
  own: () => S.wall.rooms.map((r, i) => i).filter(i => wRoom(i).own),
  list: i => { const w = wRoom(i).who; return w && w.length ? w : null; }, // null: nobody was picked, so anyone may use it
  may(id, i) { const l = this.list(i); return !!wRoom(i).own && (!l || l.includes(id)); },
  bed(id) { return S.wall ? S.wall.rooms.findIndex(r => r.own && r.type === 'bed' && r.who && r.who.includes(id)) : -1; },
  at(id) { // the room somebody is in right now
    const w = S.wall, A = w.at || (w.at = {}); if (A[id] === undefined || !wRoom(A[id]) || !this.may(id, A[id])) { const g = mateList().find(q => q.def === id), h = g ? g.home : w.pets || 0, b = this.bed(id), o = this.own(); A[id] = h !== undefined && wRoom(h) && this.may(id, h) ? h : b >= 0 ? b : [o.find(i => this.may(id, i) && !this.full(i)), o.find(i => this.may(id, i)), 0].find(q => q !== undefined); } return A[id];
  },
  here(i) { return family().filter(f => this.at(f.def) === i && !this.trips.some(t => t.id === f.def)); },
  count(i) { const A = S.wall.at || {}; return family().filter(f => A[f.def] === i).length + this.trips.filter(t => t.to === i && A[t.id] !== i).length; },
  full(i) { return this.count(i) >= this.cap(i); },
  has: (i, k) => { const r = wRoom(i), it = r.items[k]; return k === 'sleep' ? !!(it || r.decor.dbl || r.decor.fbed || r.decor.fbed2) : !!it && (it.supply === undefined || !D.items[k + it.lv].supply || it.supply > 0); },
  can(id, k) { return this.own().some(i => this.may(id, i) && this.has(i, k)); },
  night: () => W.night > .6,
  dest(id) { // where to next
    const now = this.at(id), b = this.bed(id); if (this.night()) return b >= 0 && b !== now ? b : -1; const m = mOf(id), low = METERS().filter(n => m[n.id] < 50).sort((x, y) => m[x.id] - m[y.id]), here = G0.view !== 'wall' ? S.wall.cur : -1; let L = this.own().filter(i => i !== now && this.may(id, i) && !this.full(i)).map(i => { const r = wRoom(i), n = Object.keys(r.items).length + Object.keys(r.decor).length; let w = n ? 1.4 : r.type ? .8 : .25; if (this.list(i)) w *= 2; else if (r.type) w *= 1.4; if (r.type === 'bed') w *= .4; if (r.type === 'bath') w *= .6; if (i === here && !this.count(i)) w *= 1.6; const k = low.findIndex(q => this.has(i, q.id)); if (k >= 0) w += 6 / (k + 1); return [i, w]; });
    if (!L.length) return -1; let r = Math.random() * L.reduce((t, q) => t + q[1], 0); for (const q of L) if ((r -= q[1]) <= 0) return q[0]; return L[0][0];
  },
  wait(id) { const t = wRoom(this.at(id)).type, wall = G0.view === 'wall'; return (t === 'bath' ? rnd(14, 28) : rnd(45, 120)) * (wall ? .45 : 1); },
  tick(dt) {
    if (!S.wall) return; const F = family(), wall = G0.view === 'wall'; if (!wall && !this.night() && (this.lone = (this.lone || 0) - dt) < 0) { this.lone = 4; const c = S.wall.cur, L = all().filter(a => !a.off && !visitor(a)); if (L.length === 1 && wantsPair(L[0]) && !this.full(c) && !(VIS || BO || G0.mini || G0.watch || G0.photo || G0.up)) { const o = F.filter(f => this.at(f.def) !== c && this.may(f.def, c)); if (o.length) { const f = pick(o), from = this.at(f.def); this.tm[f.def] = this.wait(f.def); this.arrive(f.def, from); this.lone = 20; } } } F.forEach(f => {
      const id = f.def; if (this.tm[id] === undefined) this.tm[id] = rnd(8, 60); if (this.night() && this.bed(id) >= 0 && this.bed(id) !== this.at(id)) this.tm[id] = Math.min(this.tm[id], rnd(.5, 9)); if ((this.tm[id] -= dt) > 0 || this.trips.some(t => t.id === id)) return;
      const from = this.at(id); if (!wall && from === S.wall.cur) return; // somebody in view walks out by itself, see wants()
      const to = this.dest(id); this.tm[id] = this.wait(id); if (to < 0) return; if (wall) { if (this.trips.length < 5 && W.cells) this.send(id, from, to); else this.tm[id] = rnd(1, 4); return; }
      if (to === S.wall.cur) { if (VIS || BO || G0.mini || G0.watch || G0.photo || G0.up) { this.tm[id] = 6; return; } this.arrive(id, from); } else S.wall.at[id] = to;
    });
  },
  wants(a) { // called when somebody in view has nothing to do
    if (!S.wall || a.guest && a.guest.visit || VIS || BO || G0.mini || G0.photo || G0.up || sickOf(a) || a.hold) return false; const id = a.def.id, n = this.night(), due = this.tm[id] <= 0 || n && this.bed(id) >= 0 && this.bed(id) !== S.wall.cur; if (!due) return false; if (!n && all().filter(q => q.mode === 'free').length < 2) { this.tm[id] = rnd(10, 25); return false; } // somebody stays to keep me company
    const to = this.dest(id); if (to < 0) { this.tm[id] = this.wait(id); return false; } this.leave(a, to); return true;
  },
  leave(a, to) { a.go(LOBBY, 0, { pose: 'wave', dur: .5, kind: 'travel', yaw: -PI / 2, end: () => { if (VIS || BO || this.full(to)) { this.tm[a.def.id] = rnd(10, 20); return; } dust(a.h.pos); Snd.boop(); a.mode = 'tube'; a.h.root.visible = false; a.tube = { off: 1 }; a.bubT = 0; S.wall.at[a.def.id] = to; this.tm[a.def.id] = this.wait(a.def.id); this.tell(a, `${nameOf(a)} ${this.night() && this.bed(a.def.id) === to ? 'went to bed in' : 'took the tube to'} ${this.named(to)}.`); after(.02, () => this.drop(a)); } }); },
  drop(a) { const p = petOf(); if (a.guest) { guests = guests.filter(g => g !== a); a.dispose(); } else { a.off = 1; a.bub.style.opacity = a.badge.style.opacity = 0; } G0.sel = Math.max(0, all().indexOf(p)); hud(); },
  arrive(id, from) {
    const p = petOf(); S.wall.at[id] = S.wall.cur; let a = agents.find(q => q.def.id === id); if (a) { a.off = 0; a.endTask(); a.exit = null; } else { const g = mateList().find(q => q.def === id); a = new Agent(D.humans.find(h => h.id === id), g.name, false); a.guest = g; guests.push(a); } tubeOut(a, .15); G0.sel = Math.max(0, all().indexOf(p)); hud(); if (from !== undefined) this.tell(a, `${nameOf(a)} came over from ${this.named(from)}.`); return a;
  },
  tell(a, t) { if (!S.tips.travel) { S.tips.travel = 1; this.said = clock; return think(`${t} They use the tube to visit each other now. Nobody asked me.`, 1); } if (clock - this.said < 45) return; this.said = clock; think(t); },
  /* on the Wall: a glowing ball in the tube for everybody on the move */
  send(id, from, to) { const m = noCast(sph(.14, M(0xffe27a, { glow: .9 }), 0, 0, 0)); W.wallG.add(m); this.trips.push({ id, a: from, to, t: 0, m }); Snd.boop(); },
  clear() { this.trips.forEach(t => { W.wallG.remove(t.m); S.wall.at[t.id] = t.to; }); this.trips = []; if (W.minis) { W.minis.forEach(m => { W.scene.remove(m.root); unbake(m.root); }); W.minis = null; } },
  wallTick(dt) {
    this.tick(dt); const F = family(), sig = F.map(f => f.def).join(); if (!W.minis || W.minis.sig !== sig) { if (W.minis) W.minis.forEach(m => { W.scene.remove(m.root); unbake(m.root); }); W.minis = F.map(f => { const h = new Human(looks(D.humans.find(q => q.id === f.def))); h.id = f.def; h.root.scale.setScalar(.3); W.scene.add(h.root); h.set(pick(['wave', 'dance', 'chat', 'idle'])); for (let i = Math.random() * 9; i > 0; i--) h.update(.04); return h; }); W.minis.sig = sig; }
    const at = {}, n1 = this.night(); W.minis.forEach(m => { const i = this.trips.some(t => t.id === m.id) ? -1 : this.at(m.id); m.root.visible = i >= 0; if (i >= 0) (at[i] || (at[i] = [])).push(m); });
    for (const i in at) { const L = at[i], k = W.cells[i], c = L.length, row = c > 7 ? Math.ceil(c / 2) : c, gap = Math.min(.62, 2.1 / Math.max(1, row)); L.forEach((m, n) => { const r = n >= row ? 1 : 0, j = r ? n - row : n, cnt = r ? c - row : row, x = k.position.x + (j - (cnt - 1) / 2) * gap, y = k.position.y - CH / 2 + .12 + r * .2; if (m.cell !== +i) { m.cell = +i; m.x = x; } m.x = lerp(m.x, x, Math.min(1, dt * 5)); m.root.position.set(k.position.x + (m.x - x) + (x - k.position.x), y, k.position.z + (r ? .1 : .28)); m.root.rotation.y = m.yaw = -clamp((x - k.position.x) * .5, -.5, .5); const slp = n1 && c < 5; if (slp ? m.pose !== 'floorSleep' : m.pose === 'floorSleep' || Math.random() < dt * .1) m.set(slp ? 'floorSleep' : pick(['wave', 'dance', 'chat', 'idle', 'yoga', 'read', 'flex', 'kick'])); m.update(dt); }); }
    this.trips = this.trips.filter(t => { t.t += dt / 1.9; const u = Math.min(1, t.t), A = W.cells[t.a].home, B = W.cells[t.to].home, b = t.m.position; if (u < .25) b.set(lerp(A.x - WX, 0, u * 4), A.y, .2); else if (u < .75) b.set(0, lerp(A.y, B.y, ss(.25, .75, u)), .2); else b.set(lerp(0, B.x - WX, (u - .75) * 4), B.y, .2); if (u < 1) return true; W.wallG.remove(t.m); S.wall.at[t.id] = t.to; Snd.boop(); if ([t.a, t.to].includes(S.wall.sel) && !press) after(0, wallBar); return false; });
  },
  /* who is there when I look in */
  enter(i) { // exactly the ones who are in there. Nobody gets fetched for me.
    this.clear(); const was = {}; family().forEach(f => { was[f.def] = this.at(f.def); }); return was;
  },
  nobody() { if (!S || !S.wall || G0.view === 'wall' || !petOf().off) return false; think(pick(['Nobody is in here right now.', 'It is just me and the furniture in here.', 'Empty. Somebody may come through the tube later.']), 1); return true; },
  /* setting a room up */
  words(L) { return L.map(id => esc((family().find(f => f.def === id) || {}).name || '')).filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1'); },
  need(i) { const r = wRoom(i), miss = this.type(i).w.filter(q => !q.slice(0, -1).some(k => r.items[k] || r.decor[k])).map(q => q[q.length - 1]); return miss.length ? `Still needs ${miss.join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : ''; },
  move() { family().forEach(f => { const A = S.wall.at || {}, i = A[f.def]; if (i !== undefined && !this.may(f.def, i)) { delete A[f.def]; this.at(f.def); } }); }, // nobody stays where they are not allowed
  label(i, t) {
    const R = wRoom(i), was = this.type(i), T1 = D.rtypes.find(q => q.id === t); if (was === T1) return; const auto = R.name === RN[i] || D.rtypes.some(q => q.id && new RegExp(`^${q.n}( \\d+)?$`).test(R.name)), old = was.id === 'bed'; R.type = t; if (t === 'bed') { const L = this.list(i) || []; R.who = []; L.slice(0, 2).forEach(id => { if (this.bed(id) < 0) R.who.push(id); }); this.here(i).slice(R.who.length || 2).forEach(f => { if (!R.who.includes(f.def)) delete S.wall.at[f.def]; }); } else if (old) R.who = null;
    if (auto) { if (!t) R.name = RN[i]; else { const n = S.wall.rooms.filter((r, k) => k !== i && r.own && r.type === t).length; R.name = T1.n + (n ? ` ${n + 1}` : ''); } } this.move();
  },
  toggle(i, id) { // returns a reason when it can't be done
    const R = wRoom(i), bed = R.type === 'bed', all1 = family().map(f => f.def), l = this.list(i); if (bed) { const w = R.who || (R.who = []); if (w.includes(id)) R.who = w.filter(q => q !== id); else { if (w.length >= 2) return 'Two humans is the most a bedroom can hold.'; const b = this.bed(id); if (b >= 0) wRoom(b).who = wRoom(b).who.filter(q => q !== id); w.push(id); const g = mateList().find(q => q.def === id); if (g) g.home = i; } }
    else if (!l) R.who = all1.filter(q => q !== id); else if (l.includes(id)) { if (l.length < 2) return 'Somebody has to be allowed in.'; R.who = l.filter(q => q !== id); } else { if (l.length >= 14) return 'Fourteen is the most a room can hold.'; R.who = [...l, id]; if (R.who.length === all1.length) R.who = null; }
    const lost = all1.find(q => !this.own().some(k => this.may(q, k))); if (lost) { R.who = bed ? R.who : l; return `${this.words([lost])} would have nowhere to go. I can open another room first.`; } this.move();
  },
  sheet(i, back) { openRoom(i, back); }
};
const elsewhere = (id, a) => W.big && Rooms.own().some(i => i !== S.wall.cur && (!a || Rooms.may(a.def.id, i)) && Rooms.has(i, id));

function openRoom(i) {
  const R = wRoom(i), draw = b => {
    const y = b.scrollTop, T1 = Rooms.type(i), bed = T1.id === 'bed', l = Rooms.list(i), F = family(), on = f => bed ? !!l && l.includes(f.def) : !l || l.includes(f.def), n = F.filter(on).length, redo = () => { stale(i); G0.wq = [i]; store.set(); if (G0.view === 'wall') wallBar(); draw(b); }; b.innerHTML = '';
    const f = el('div', 'rename', '<input maxlength="18" aria-label="Room name" autocomplete="off">'), inp = f.firstChild; inp.value = R.name; inp.onchange = () => { R.name = inp.value.trim().slice(0, 18) || RN[i]; inp.value = R.name; stale(i); G0.wq = [i]; store.set(); if (G0.view === 'wall') wallBar(); }; b.append(f);
    b.append(el('h3', '', 'What is this room for?')); const g = el('div', 'rtypes'); D.rtypes.forEach(t => { const e = el('button', 'rt' + (t === T1 ? ' on' : ''), `<i style="background:${t.c}">${icon(t.i)}</i>${t.n}`); e.setAttribute('aria-pressed', t === T1); e.onclick = () => { Rooms.label(i, t.id); Snd.tap(); redo(); }; g.append(e); }); b.append(g); const nd = Rooms.need(i); if (nd) b.append(el('p', 'dim', nd));
    b.append(el('h3', '', `${bed ? 'Who sleeps here?' : 'Who can use it?'} <i>${n} of ${bed ? 2 : Math.min(14, Math.max(F.length, 1))}</i>`)); const q = el('div', 'rwho'), msg = el('p', 'dim rmsg', bed ? 'Up to two. They go to bed here every night, and nobody else comes in.' : l ? 'Only the ones with a tick come in here.' : `Everyone. Tap somebody to keep them out. Up to fourteen fit.`);
    F.forEach(f1 => { const o = on(f1), b1 = Rooms.bed(f1.def), e = el('button', 'rw' + (o ? ' on' : ''), `${pic('h:' + f1.def)}<b>${esc(f1.name)}</b><s>${o ? icon('check') : ''}</s>${bed && b1 >= 0 && b1 !== i ? `<small>${esc(wRoom(b1).name)}</small>` : ''}`); e.setAttribute('aria-pressed', o); e.onclick = () => { const why = Rooms.toggle(i, f1.def); if (why) { Snd.no ? Snd.no() : Snd.tap(); b.querySelector('.rmsg').innerHTML = `<b>${why}</b>`; return; } Snd.tap(); redo(); }; q.append(e); }); b.append(q, msg); if (!bed && l) { const e = el('button', 'btn', 'Let everyone in'); e.onclick = () => { R.who = null; Snd.tap(); redo(); }; b.append(e); }
    if (G0.view === 'wall') { const left = D.humans.length - F.length, more = mateList().length < Mates.cap(), full = bed && n >= 2; b.append(el('h3', '', 'Someone new')); if (left) row(b, 'friend1', 'Adopt another human', full ? 'This bedroom is full' : !more ? 'Unlock another room on the Wall first' : `${left} still waiting at the shelter`, price(homePrice()), () => { closeSheet(); adoptGuest(i); }, full || !more || S.coins < homePrice()); else b.append(el('p', 'dim', 'Every human at the shelter has a home. I did that.')); }
    b.scrollTop = y;
  }; sheet('Set up this room', draw);
}
const roomIcon = {}; // the same icons, drawn on the little pictures of the Wall
function roomTag(x, i) { const T1 = Rooms.type(i); if (!T1.id) return; const p = roomIcon[T1.i] || (roomIcon[T1.i] = new Path2D(document.querySelector(`#i-${T1.i} path`).getAttribute('d'))); x.font = '800 30px Nunito,system-ui,sans-serif'; const s = T1.n, w = x.measureText(s).width + 62; x.fillStyle = T1.c; x.beginPath(); x.roundRect ? x.roundRect(8, 8, w, 46, 23) : x.rect(8, 8, w, 46); x.fill(); x.fillStyle = '#fffaf0'; x.fillText(s, 50, 41); x.save(); x.translate(16, 16); x.scale(1.25, 1.25); x.fill(p, 'evenodd'); x.restore(); }

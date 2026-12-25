/* HUMANARIUM: watch, wonder, learn, build */
'use strict';
const $ = s => document.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const esc = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const need = id => D.needs.find(n => n.id === id), DAY = 300;
const icon = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
let S = null, agents = [], slots = {}, G0 = { mode: 'title', focus: null, watch: null, modal: 0 }, clock = 0, saveT = 0;
const fresh = () => ({ v: 1, def: 'juniper', name: '', friend: null, sec: {}, skill: {}, foiled: {}, dmg: [], ms: {}, bo: 150, coins: 10, trust: 6, solved: [], quirks: [], duos: [], uses: [], mystery: null, wait: 5, rooms: 1, tier: 0, items: {}, decor: {}, meters: {}, t: .06, day: 1, stash: 0, ev: 110, ended: false, tips: {}, snd: true, know: {}, wear: {}, closet: [] });
const store = { get: () => Slots.read(SET.slot), set() { if (!S || !S.name) return; S.last = Date.now(); try { localStorage.setItem(slotKey(SET.slot), JSON.stringify(S)); } catch (e) { } }, clear() { Slots.wipe(SET.slot); } };
const has = id => S.solved.includes(id), lvl = id => (S.items[id] ? S.items[id].lv : 0), itemId = id => id + lvl(id);

/* ================= floor plan ================= */
const N = 70, NZ = 30, blocked = new Uint8Array(N * NZ), roomG = new Int8Array(N * NZ), gi = (x, z) => [clamp(Math.floor((x + 17.5) * 2), 0, N - 1), clamp(Math.floor((z + 2.5) * 2), 0, NZ - 1)], gp = (i, j) => [i / 2 - 17.25, j / 2 - 2.25];
function rebuildGrid() {
  for (let j = 0; j < NZ; j++) for (let i = 0; i < N; i++) { const [x, z] = gp(i, j), r = roomAt(x, z); roomG[j * N + i] = r; blocked[j * N + i] = r < 0 || r >= nR() && r < 20 ? 1 : 0; }
  const rect = (X, Z, w, d) => { const [a, c] = gi(X - w, Z - d), [b, e] = gi(X + w, Z + d); for (let j = c; j <= e; j++) for (let i = a; i <= b; i++) { const [x, z] = gp(i, j); if (abs(x - X) < w && abs(z - Z) < d) blocked[j * N + i] = 2; } };
  Object.values(slots).forEach(s => { if (!s.def.flat && !s.out) rect(s.x, s.z, s.def.f[0] / 2 + .08, s.def.f[1] / 2 + .08); }); XB.forEach(b => rect(b.x, b.z, b.w / 2 + .1, b.d / 2 + .1));
  if (XL) for (let k = -1; k <= 1; k++) { const [i, j] = gi(XL.x + (XC[0].x > XL.x ? -1 : 1) * .25, XL.z + k * .5); if (blocked[j * N + i] === 2 && abs(k) < 1) blocked[j * N + i] = 0; }
}
const doorOK = (i, j, a, b) => { // may we step between these two cells?
  const r = roomG[j * N + i], q = roomG[b * N + a]; if (r === q) return true; if (i !== a && j !== b) return false; const [x, z] = gp(i, j), c = rc(r);
  if ((r < 20) !== (q < 20)) return !!XL && Math.min(r, q) === XL.room && Math.max(r, q) === 20 && i !== a && abs(z - XL.z) < .85; if (r >= 20 && Ext.park) return true; return i !== a ? abs(z - c.z) < 1 : abs(x - c.x) < 1;
};
function pathTo(x0, z0, x1, z1) {
  let [si, sj] = gi(x0, z0); const prev = new Int32Array(N * NZ).fill(-2), q = [];
  if (blocked[sj * N + si]) { let b = 1e9, bi = si, bj = sj; for (let j = 0; j < NZ; j++) for (let i = 0; i < N; i++) if (!blocked[j * N + i]) { const d = (i - si) ** 2 + (j - sj) ** 2; if (d < b) { b = d; bi = i; bj = j; } } si = bi; sj = bj; }
  prev[sj * N + si] = -1; q.push(sj * N + si); let best = q[0], bd = 1e9;
  for (let h = 0; h < q.length; h++) {
    const c = q[h], i = c % N, j = (c / N) | 0, [x, z] = gp(i, j), d = (x - x1) ** 2 + (z - z1) ** 2; if (d < bd - .001) { bd = d; best = c; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const ni = i + a, nj = j + b; if (ni < 0 || nj < 0 || ni >= N || nj >= NZ) continue; const k = nj * N + ni; if (prev[k] !== -2 || blocked[k] || !doorOK(i, j, ni, nj)) continue; if (a && b && (blocked[j * N + ni] || blocked[nj * N + i])) continue; prev[k] = c; q.push(k); }
  }
  const p = []; for (let c = best; c >= 0; c = prev[c]) p.push(gp(c % N, (c / N) | 0)); return p.reverse();
}
const EXT = {}, WL = () => W.big ? 4.95 : 2.45; // how far each model really reaches from its middle: left, right, back, front
function ext(def) {
  if (!def.id0 || !G[def.id0]) return [def.f[0] / 2, def.f[0] / 2, def.f[1] / 2, def.f[1] / 2]; const k = def.id0, r = def.r || 0; let e = EXT[k];
  if (!e) { const g = G[k](), b = new T.Box3(); g.updateMatrixWorld(true); g.traverse(m => { if (m.isMesh && m.visible && !m.material.transparent) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } }); unbake(g); e = EXT[k] = [-b.min.x, b.max.x, -b.min.z, b.max.z]; }
  return r === 1 ? [e[2], e[3], e[1], e[0]] : r === 2 ? [e[1], e[0], e[3], e[2]] : r === 3 ? [e[3], e[2], e[0], e[1]] : e;
}
const span = (def, r) => { const c = rc(r), e = ext(def); return [c.x - WL() + e[0], c.x + WL() - e[1], c.z - 2.45 + e[2], c.z + 2.45 - e[3]]; }; // where its middle can be, touching each wall
function toWall(def, x, z, near = .4) { // slide it flush when it is nearly touching
  let r = roomAt(clamp(x, W.minX + .05, W.maxX - .05), clamp(z, -HALF + .05, W.frontZ - .05)); if (r < 0 || r >= nR()) return [x, z]; const s = span(def, r);
  return [x < s[0] + near ? s[0] : x > s[1] - near ? s[1] : x, z < s[2] + near ? s[2] : z > s[3] - near ? s[3] : z];
}
function fits(def, x, z, skip) {
  const w = def.f[0] / 2, d = def.f[1] / 2, r = roomAt(x, z); if (r < 0 || r >= nR()) return false; const c = rc(r), dx = x - c.x, dz = z - c.z, s = span(def, r), q = .002;
  if (x < s[0] - q || x > s[1] + q || z < s[2] - q || z > s[3] + q) return false; if (W.big && !def.flat && dx - w < -4.1 && abs(dz) - d < .75) return false;
  if (!def.flat && !W.big) { // keep doorways clear, where there is a room to walk into
    const col = CELL[r][0], row = CELL[r][1], door = (a, b) => { const i = CELL.findIndex(k => k[0] === a && k[1] === b); return i >= 0 && i < nR(); };
    if (dx - w < -1.7 && abs(dz) - d < .8 && door(col - 1, row)) return false; if (dx + w > 1.7 && abs(dz) - d < .8 && door(col + 1, row)) return false;
    if (dz - d < -1.7 && abs(dx) - w < .8 && door(col, row - 1)) return false; if (dz + d > 1.7 && abs(dx) - w < .8 && door(col, row + 1)) return false;
  }
  for (const k in slots) { if (k === skip || slots[k].out) continue; const s = slots[k]; if (!!s.def.flat !== !!def.flat) continue; if (abs(s.x - x) < s.def.f[0] / 2 + w + .1 && abs(s.z - z) < s.def.f[1] / 2 + d + .1) return false; }
  return true;
}
function findSpot(def, x, z, skip) { // the nearest place it fits, including right up against the walls
  if (fits(def, x, z, skip)) return [x, z]; let b = null, bd = 1e9;
  for (let r = 0; r < nR(); r++) {
    const s = span(def, r), line = (v, lo, hi) => { const o = [lo, hi, clamp(v, lo, hi)]; for (let q = Math.ceil(lo * 4) / 4; q < hi; q += .25) o.push(q); return o; }; if (s[0] > s[1] || s[2] > s[3]) continue; const zs = line(z, s[2], s[3]);
    line(x, s[0], s[1]).forEach(a => { const p = (a - x) ** 2; if (p < bd) zs.forEach(c => { const d = p + (c - z) ** 2; if (d < bd && fits(def, a, c, skip)) { bd = d; b = [a, c]; } }); });
  }
  return b;
}
function clearDoors() { // a new room means a new doorway: slide anything out of it
  Object.values(slots).forEach(s => { if (s.vis || s.out || fits(s.def, s.x, s.z, s.key)) return; const p = findSpot(s.def, s.x, s.z, s.key), k = rec(s.key); if (!p || !k) return; all().forEach(a => { if (a.task && a.task.slot === s.key) a.endTask(); }); s.x = k.x = p[0]; s.z = k.z = p[1]; s.ry = (s.def.r || 0) * QT; });
}

/* ================= things in the habitat ================= */
function spawn(key, id, x, z) {
  if (slots[key]) removeSlot(key);
  const r0 = (rec(key) || {}).r || 0, g = G[id](), s = { key, id, def: turned(id, r0), g, x, z }; g.position.set(x, 0, z); g.rotation.y = r0 * QT; g.traverse(o => o.userData.slot = key); W.scene.add(g); slots[key] = s;
  if (g.userData.glow || g.userData.flick) { const h = new T.Sprite(new T.SpriteMaterial({ map: ptex('glow'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); h.scale.setScalar(3.6); h.position.set(0, .9, .3); h.raycast = () => { }; g.add(h); W.halos.push(h); s.halo = h; }
  if (G0.mode === 'play') { s.wob = 0; s.wobv = 5; } s.sq = 0; drawFill(s); return s;
}
function removeSlot(k) { const s = slots[k]; if (!s) return; W.scene.remove(s.g); unbake(s.g); if (s.tag) s.tag.remove(); if (s.halo) W.halos = W.halos.filter(h => h !== s.halo); delete slots[k]; }
function drawFill(s) {
  if (!s) return;
  if (s.key === 'food' && S.items.food) plateUp(s); const it = S.items[s.key], f = s.g.userData.fill, L = s.g.userData.lump; if (L) L.visible = S.stash > 0;
  if (!f || !it) return; const u = it.supply / s.def.supply; if (f.isGroup) f.children.forEach((c, i) => c.visible = i < Math.ceil(f.children.length * u)); else { f.visible = it.supply > 0; }
}
function placeNeed(id, lv) {
  const iid = id + lv, old = S.items[id], def = turned(iid, old && old.r), at = def.at || D.items[id + 1].at; let x, z;
  if (old) { x = old.x; z = old.z; removeSlot(id); } else { const r = rc(Math.min(at[0], S.rooms - 1)); x = r.x + at[1] + (W.big ? (at[0] % 3 - 1) * 2.9 : 0); z = r.z + at[2]; }
  const p = findSpot(def, x, z, id) || [x, z]; S.items[id] = { lv, x: p[0], z: p[1], supply: def.supply || 0, r: old && old.r || 0 }; if (old && old.dish) S.items[id].dish = old.dish; const s = spawn(id, iid, p[0], p[1]); rebuildGrid(); Crowd.item(id); return s;
}
function placeDecor(id) { const def = D.items[id], a = agents[0].h.pos, p = findSpot(def, a.x + 1, a.z, id); if (!p) return false; S.decor[id] = { x: p[0], z: p[1] }; spawn(id, id, p[0], p[1]); rebuildGrid(); Crowd.item(id); return true; }

/* ================= the table out front, and selling ================= */
const live = k => !!(slots[k] && !slots[k].out), rec = k => S.items[k] || S.decor[k], worth = id => { const c = D.items[id].cost; return c ? Math.round(c * .6) : 5; }, OLD = 10, TY = -.11; // OLD: price of another junk version
function tableSpot(s, x, z) { // nearest clear place on the table
  const w = s.def.f[0] / 2, d = s.def.f[1] / 2; let b = null, bd = 1e9; for (let i = 0; i < 49; i++) for (let j = 0; j < 9; j++) { const a = W.cx - 6 + i * .25, c = W.frontZ + .75 + d + j * .25; if ((a - x) ** 2 + (c - z) ** 2 >= bd) continue; if (Object.values(slots).some(o => o !== s && o.out && abs(o.x - a) < o.def.f[0] / 2 + w + .12 && abs(o.z - c) < o.def.f[1] / 2 + d + .12)) continue; bd = (a - x) ** 2 + (c - z) ** 2; b = [a, c]; }
  return b || [x, W.frontZ + 1.6];
}
const anyOut = () => Object.values(slots).some(o => o.out);
function putOut(s, x, z, quiet) {
  const p = tableSpot(s, x, z), k = rec(s.key); s.out = k.out = 1; s.x = k.x = p[0]; s.z = k.z = p[1]; s.g.position.set(s.x, TY, s.z); agents.forEach(a => { if (a.task && a.task.slot === s.key) a.endTask(); });
  if (!s.tag) { s.tag = el('button', 'tag-price', `${icon('coin')}${worth(s.id)}`); s.tag.setAttribute('aria-label', `Sell ${s.def.n} for ${worth(s.id)}`); s.tag.onclick = () => { if (G0.mode === 'play' && !G0.modal && !G0.mini && !s.sold) sellCard(s); }; $('#world').append(s.tag); } rebuildGrid(); W.mat(true); if (!quiet) { s.wobv = 4; store.set(); }
}
function bringIn(s, x, z) { const p = findSpot(s.def, ...toWall(s.def, x, z), s.key); if (!p) return false; const k = rec(s.key); s.out = k.out = 0; s.x = k.x = p[0]; s.z = k.z = p[1]; s.g.position.set(s.x, 0, s.z); if (s.tag) { s.tag.remove(); s.tag = null; } s.wobv = 4; rebuildGrid(); W.mat(anyOut()); Snd.place(); store.set(); return true; }
function relayTable() { const o = Object.values(slots).filter(s => s.out); o.forEach(s => s.out = 0); o.forEach(s => putOut(s, s.x, Math.max(s.z, W.frontZ + 1.2), 1)); W.mat(o.length > 0); }
function sellCard(s) {
  const n = worth(s.id), nd = need(s.key), nm = esc(S.name), warn = nd ? (nd.meter ? `${nm} still needs this. You can get another from the shop.` : `${nm} is fond of this one.`) : `${nm} will not mind much.`;
  card(`${pic(s.id)}<h2>Sell the ${s.def.n}?</h2><p>A neighbor will pay ${price(n)} for it.</p><p class="dim">${warn}</p>`, [[`Sell it for ${n}`, () => sell(s), 'go'], ...(S.wall ? [['Put it in storage', () => { stow(s); after(.8, () => { G0.table = 0; }); }]] : []), ['Leave it on the table', () => after(.9, () => { if (!press) G0.table = 0; })], ['Put it back inside', () => { if (!bringIn(s, s.home ? s.home[0] : s.x, s.home ? s.home[1] : W.frontZ - 2)) think('There is no room for it inside.', 1); after(.8, () => G0.table = 0); }]]);
}
function sell(s) {
  const n = worth(s.id), side = s.x >= W.cx ? 1 : -1, a = agents[0]; s.sold = 1; G0.table = 1; cam.tx = s.x; if (s.tag) { s.tag.remove(); s.tag = null; } const B = W.buyer(side), from = V3(W.cx + side * 13, 4.5, s.z + .6), over = V3(s.x, 2.6, s.z), down = V3(s.x, 1.05, s.z), pos = from.clone(); let t = 0, got = 0; Snd.boop();
  const finish = () => { // the sale is recorded at once, so closing the game cannot lose it
    const key = s.key; if (S.items[key]) delete S.items[key]; else delete S.decor[key]; if (key === 'sleep') S.stash = 0; coins(n, V3(over.x, 1, over.z)); store.set(); }, f = dt => {
    t += dt; const k = (p, q, u0, u1) => pos.lerpVectors(p, q, ss(u0, u1, t)); let g = 0; if (t < .9) k(from, over, 0, .9); else if (t < 1.35) k(over, down, .9, 1.35); else if (t < 1.75) { pos.copy(down); g = ss(1.35, 1.6, t); } else if (t < 2.2) { k(down, over, 1.75, 2.2); g = 1; } else { k(over, from, 2.2, 3.2); g = 1; }
    if (t > 1.6 && !got) { got = 1; Snd.place(); finish(); for (let i = 0; i < 6; i++) W.crumb(V3(over.x + rnd(-.3, .3), 1.4, over.z + .4), C.sun, .11); } if (got) { s.g.position.set(pos.x, pos.y - 1.05 + TY, pos.z); s.g.rotation.z = sin(t * 6) * .05 * side; } B.set(pos, g, dt);
    if (t >= 3.2) { ticks.delete(f); B.done(); const key = s.key; removeSlot(key); W.mat(anyOut()); rebuildGrid(); hud(); const nd = need(key); after(.5, () => { if (!press) G0.table = 0; }); AL.feel('joy', 3); if (nd) { trust(nd.meter ? -1.5 : -.5); if (a.mode === 'free') { a.say(['WHAT', 'MY', nd.word]); a.react = 1; after(2.5, () => a.react = 0); } think(nd.meter ? `Sold! Now it has nothing for ${nd.meter.toLowerCase()}. ${icon('shop')} The shop sells new ones.` : pick(['Sold! The neighbor seemed thrilled. It is a very small market.', 'Sold! It watched it go. It waved.']), 1); } else think(pick(['Sold! I am basically a merchant now.', 'Sold! They did not even haggle.', 'Sold! More room, more zibs.']), 1); }
  }; ticks.add(f);
}

/* ================= the pet's mind ================= */
const known = w => { if (D.words[w] !== undefined) return S.solved.length >= D.words[w] * 1.3 + 1; const n = D.needs.find(n => n.word === w); return n ? has(n.id) : S.solved.length > 12; };
const gib = w => { let h = 7; for (const c of w) h = (h * 31 + c.charCodeAt(0)) % 9973; return D.babble[h % 16]; };
const speak = words => words.map(w => known(w) ? `<b>${w}</b>` : gib(w)).join(' ');
/* The human talks to the alien, never to the camera. side: which way it stays open to view. */
const viewSide = p => p.x > W.cx + .5 ? -1 : 1, toAlien = (p, open = .85) => { const f = AL.face; return Math.atan2(f.x - p.x, f.z - p.z) - viewSide(p) * open; }, TO_YOU = ['wave', 'flex', 'heart'];
/* everyone in view: the first two pets, then whoever else lives in this room of the Wall */
let guests = []; const all = () => { const L = agents.some(a => a.off) ? agents.filter(a => !a.off) : agents, R = guests.length ? L.concat(guests) : L; return R.length ? R : agents.slice(0, 1); },  busyBy = (k, me) => all().some(o => o !== me && o.task && o.task.slot === k);
const SEATS = ['sit', 'sitArm', 'loo'];
class Agent {
  constructor(def, name, main) { this.h = new Human(looks(def)); this.def = def; this.name = name; this.main = main; W.scene.add(this.h.root); this.task = null; this.mode = 'free'; this.rest = 1; this.bub = el('div', 'bub'); this.bubT = 0; this.badge = el('div', 'badge', icon('eye')); $('#world').append(this.bub, this.badge); this.vel = 0; this.vy = 0; }
  say(words, d = 3.2) { if (guests.length) all().forEach(o => { if (o !== this) o.bubT = 0; }); this.bub.innerHTML = Array.isArray(words) ? speak(words) : words; this.bubT = d; this.h.talk = Math.min(1.5, d * .5); Voice.say(this, Math.min(6, 2 + (Array.isArray(words) ? words.length : 2)), Voice.mood(words)); Voice.busy = .9; }
  go(x, z, o) { this.endTask(); this.task = Object.assign({ path: this.exit ? pathTo(this.exit.b[0], this.exit.b[1], x, z) : pathTo(this.h.pos.x, this.h.pos.z, x, z), dur: 5, pose: 'idle', t: 0, started: false }, o); }
  endTask() { const t = this.task; this.task = null; this.h.expr = null; if (t && t.started && t.on && t.hop > 0 && this.mode === 'free') this.exit = { a: this.h.pos.clone(), b: t.back, t: 0, seat: SEATS.includes(t.pose) }; else if (t && !this.exit) this.h.pos.y = 0; }
  use(key, o = {}) {
    const s = slots[key], u = live(key) && s.def.use; if (!u) return false; guests.forEach(g => { if (g !== this && g.task && g.task.slot === key) g.endTask(); }); const [x, z, yw] = u.on ? [s.x + u.x, s.z + u.z, u.yaw] : useSpot(s);
    const fr = front(s, deep(s) + .3); this.go(u.on ? fr[0] : x, u.on ? fr[1] : z, Object.assign({ pose: u.pose, dur: u.d, yaw: yw, kind: 'use', id: s.vis || key, on: u.on ? [x, z, u.y || 0] : null, slot: key }, o)); return true;
  }
  randomSpot() { if (XC.length && !(VIS && VIS.leaving) && Math.random() < .42) { const c = pick(XC); return [c.x + rnd(-1.7, 1.7), c.z + rnd(-1.3, 1.9)]; } if (W.big) return [rnd(-4, 4.2), rnd(-1.3, 1.9)]; const r = rc(Math.floor(Math.random() * S.rooms)); return [r.x + rnd(-1.7, 1.7), r.z + rnd(-1.2, 1.9)]; }
  choose() {
    if (Rooms.wants(this)) return;
    const m = S.meters, night = W.night > .6;
    if (VIS && VIS.leaving && VIS.g === this) { this.rest = 1; return; } if (Ext.on && !(night && Beds) && Ext.want(this)) return; if (this.guest) return this.chooseGuest(); if (!this.main) return this.chooseFriend();
    if (G0.guest) return;
    if (night) { if (Beds.night(this)) return; if (Math.random() < .8) { const [x, z] = this.randomSpot(); return this.go(x, z, { pose: 'floorSleep', dur: 999, kind: 'idle', yaw: 0 }); } }
    // needs it already has a thing for
    const list = D.needs.filter(n => n.meter && has(n.id) && n.id !== 'fun').map(n => [m[n.id], n]).filter(a => a[0] < (a[1].id === 'sleep' || a[1].id === 'clean' ? 22 : 45)).sort((a, b) => a[0] - b[0]);
    if (list.length && Math.random() < .9) {
      const n = list[0][1], it = S.items[n.id], s = slots[n.id];
      if (n.id === 'sleep' && Beds.lie(this, 20)) return; if (!live(n.id) && elsewhere(n.id, this)) return tubeGo(this, n.id);
      if (!live(n.id)) { const [x, z] = this.randomSpot(); return this.go(x, z, { pose: n.pose, dur: 8, kind: 'beg', id: n.id, words: ['ME', 'WANT', n.word] }); }
      if (s && s.def.supply && it.supply <= 0) {
        if (n.id === 'food' && live('cook') && Math.random() < .8) return this.use('cook', { fill: 1 });
        const fr = front(s, 1, rnd(-.3, .3)); return this.go(fr[0], fr[1], { pose: n.pose, dur: 7, kind: 'beg', id: n.id, yaw: 0, words: ['YOU', 'WANT', n.word].slice(Math.random() < .5 ? 0 : 1) });
      }
      return this.use(n.id);
    }
    const my = S.mystery; if (my && (G0.newMy || Math.random() < .68)) { const n = need(my.id), [x, z] = this.randomSpot(); return this.go(x, z, { pose: n.pose, dur: 11, kind: 'mystery', id: my.id, yaw: rnd(-.5, .5), words: ['ME', 'WANT', n.word], start: () => { if (!G0.newMy) return; const m = G0.newMy; G0.newMy = 0; think(m); glance(this.h.pos.x, this.h.pos.z); } }); }
    if (agents[1] && Math.random() < (D.duos.some(d => !S.duos.includes(d.id)) ? .36 : .24) && startDuo()) return;
    if (Agent2.own(this)) return; const r = Math.random();
    if (r < .42) { const own = Object.keys(slots).filter(k => live(k) && slots[k].def.use && !['food', 'water', 'sleep', 'loo', ...BEDS].includes(k)); const unseen = own.filter(k => !S.uses.includes(k)); if (own.length) return this.use(m.fun < 55 && live('fun') ? pick(['fun', live('tramp') ? 'tramp' : 'fun', live('radio') ? 'radio' : 'fun']) : pick(unseen.length ? unseen : own)); }
    if (r < .8) { const ok = D.quirks.filter(q => (!q.need || has(q.need)) && (!q.trust || S.trust >= q.trust)), un = ok.filter(q => !S.quirks.includes(q.id)), q = pickQ(this, un.length && Math.random() < .7 ? un : ok), [x, z] = this.randomSpot(); return this.go(x, z, { pose: q.p, dur: 9, kind: 'quirk', id: q.id, you: TO_YOU.includes(q.p), yaw: rnd(-.6, .6), words: Math.random() < .4 ? [pick(['THIS', 'MY', 'THE', 'WHAT']), pick(['BIG', 'GOOD', 'HAND', 'IS'])] : null }); }
    const [x, z] = this.randomSpot(); this.go(x, z, { pose: 'idle', dur: rnd(2, 4), kind: 'idle', yaw: rnd(-1, 1) });
  }
  chooseGuest() { // housemates look after themselves
    const n = guests.indexOf(this); if (W.night <= .6 && Needs.act(this)) return; if (W.night > .6) { if (Beds.night(this)) return; const p = findSpot({ f: [1.2, 1.2] }, guests.length < 4 ? -3 + n * 2.7 : -3.6 + (n % 5) * 1.8, guests.length < 4 || n > 4 ? 1.3 : 0) || this.randomSpot(); return this.go(p[0], p[1], { pose: 'floorSleep', dur: 999, kind: 'idle', yaw: .3 - (n % 5) * .15 }); }
    const r = Math.random();
    if (Agent2.own(this)) return; const near = all().filter(o => o !== this && o.mode === 'free' && !(o.task && (o.task.on || o.task.duo || o.task.pose.includes('leep')))); if (r < .3 && near.length) { const o = pick(near); return this.go(o.h.pos.x + (o.h.pos.x > 3 ? -.9 : .9), clamp(o.h.pos.z + .3, -2, 2), { pose: pick(['chat', 'chat', 'dance', 'wave']), dur: 7, kind: 'idle', face: o, faceOther: 1, words: [pick(['GOOD', 'THIS', 'MY']), pick(['TOAST', 'FRIEND', 'HAND', 'SONG'])] }); }
    const own = Object.keys(slots).filter(k => live(k) && slots[k].def.use && !['food', 'water', 'sleep', 'loo', ...BEDS, 'clean'].includes(k) && !busyBy(k, this)), want = mNow(this); if (own.length && r < .78) return this.use(want.id && own.includes(want.id) && Math.random() < .5 ? want.id : pick(own));
    const q = pickQ(this, D.quirks.filter(q => (!q.need || has(q.need)) && (!q.trust || trOf(this) >= q.trust))), [x, z] = this.randomSpot(); this.go(x, z, { pose: q.p, dur: 8, kind: 'quirk', id: q.id, you: TO_YOU.includes(q.p), yaw: rnd(-.6, .6) });
  }
  chooseFriend() {
    if (W.night > .6) { if (Beds.night(this)) return; const b = agents[0].off ? { x: 0, z: .2 } : agents[0].h.pos; return this.go(b.x + 1.6, b.z + 1.2, { pose: 'floorSleep', dur: 999, kind: 'idle', yaw: .4 }); }
    if (Needs.act(this)) return; const a = agents[0]; const r = Math.random();
    if (Agent2.own(this)) return; if (r < .4 && a.mode === 'free') return this.go(a.h.pos.x + .8, a.h.pos.z + .3, { pose: pick(['chat', 'dance', 'chat', 'wave']), dur: 7, kind: 'idle', faceOther: 1, words: [pick(['GOOD', 'THIS', 'MY']), pick(['TOAST', 'FRIEND', 'HAND', 'SONG'])] });
    const own = Object.keys(slots).filter(k => live(k) && slots[k].def.use && !['food', 'water', 'sleep', 'loo', ...BEDS].includes(k) && !(a.task && a.task.slot === k)); if (r < .75 && own.length) return this.use(pick(own)); const q = pickQ(this, D.quirks.filter(q => (!q.need || has(q.need)) && (!q.trust || trOf(this) >= q.trust))), [x, z] = this.randomSpot(); this.go(x, z, { pose: q.p, dur: 8, kind: 'quirk', id: q.id, you: TO_YOU.includes(q.p), yaw: rnd(-.6, .6) });
  }
  isNew() { const t = this.task; if (!t || !t.started || t.seen) return false; if ((t.duet && t.duet.go || t.duo && t.duo.go) && !visitor(this)) { const o = pairOf(this); if (o && (wantsPair(this) || wantsPair(o))) return true; } if (t.kind === 'mystery') return S.mystery && S.mystery.clues < 3; if (t.kind === 'weather') return !Weather.seen(t); if (t.kind === 'theme') return !Theme.seen(t); if (t.kind === 'quirk') return !S.quirks.includes(t.id); if (t.kind === 'duo') return t.duo.go && !S.duos.includes(t.id); if (t.kind === 'sick') return !!S.sick && !S.sick.seen; if (t.kind === 'habit') return !know(this.def).habit; if (t.kind === 'ride') return !(S.rides && S.rides[t.id]); if (t.kind === 'decoy') return true; if (t.kind === 'use') return !S.uses.includes(t.id) || t.id === D.about[this.def.id].thing && !know(this.def).thing; return t.kind === 'gift'; }
  update(dt) {
    const h = this.h, p = h.pos, w = G0.watch && G0.watch.a === this, carry = AL.hands.find(q => q.carry); const tk = this.task, yours = tk && tk.started && (tk.you || tk.kind === 'beg' || tk.kind === 'gift' || (tk.kind === 'mystery' && tk.t % 5 > 2.2) || (tk.id === 'sweep' && tk.t % 5 > 3.2)), eye = !carry && (yours || this.react || this.mode === 'held' || (this.mode === 'show' && this.main)); h.lookK = eye ? .95 : .62; h.lookAt = carry && this.main ? carry.pos : tk && tk.duo && tk.started ? headPos(agents[this.main ? 1 : 0] || this) : eye ? AL.face : this.mode === 'free' ? (o => o ? headPos(o) : null)(all().find(o => o !== this && o.mode === 'free' && o.h.pos.distanceTo(p) < 2.2)) : null;
    if (this.mode === 'free' && this.exit) { // getting off furniture
      const e = this.exit; e.t += dt / (e.seat ? .55 : .5); const u = Math.min(1, e.t), m = ss(e.seat ? .25 : .12, 1, u); p.x = lerp(e.a.x, e.b[0], m); p.z = lerp(e.a.z, e.b[1], m); p.y = e.a.y * (1 - ss(.15, .95, u)) + (e.seat ? 0 : sin(m * PI) * .32); h.set(e.seat ? 'idle' : u < .2 ? 'sit' : 'climb'); if (u >= 1) { this.exit = null; p.y = 0; h.bump(e.seat ? -.6 : -1.7); if (!e.seat) dust(p); }
    } else if (this.mode === 'free' && this.task) {
      const t = this.task;
      if (t.path.length) {
        const [x, z] = t.path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), end = t.path.length < 2, top = t.pose === 'sneak' || t.tip ? 1.15 : 1.55; let left = d; for (let i = 1; i < Math.min(3, t.path.length); i++) left += Math.hypot(t.path[i][0] - t.path[i - 1][0], t.path[i][1] - t.path[i - 1][1]);
        const want = Math.min(top, .45 + left * 1.7), yaw = Math.atan2(dx, dz), off = abs(wrapPI(yaw - h.yaw)); this.vel += (want * (off > 1.1 ? .25 : 1) - this.vel) * Math.min(1, dt * 7); const v = this.vel * dt; h.set(t.pose === 'sneak' || t.tip ? 'sneak' : 'walk'); h.wp += v / .92 * PI * 2 / 1.0; h.walkFace = trOf(this) > 60 ? 'smile' : 'calm'; const st = Math.floor(h.wp / PI); if (st !== this.st) { this.st = st; if (!G0.focus || w) Snd.foot(); }
        if (d <= Math.max(v, end ? .01 : .14)) { t.path.shift(); if (end) { p.x = x; p.z = z; } } if (d > 1e-4) { const k = Math.min(1, v / d); p.x += dx * k; p.z += dz * k; } if (d > .02) this.turn(yaw, dt, 9); p.y = lerp(p.y, 0, .3);
      } else {
        this.vel = 0; if (!t.started) { t.started = true; if (t.slot === 'food') h.menu(bowlDish()); t.back = [p.x, p.z]; t.hop = t.on ? 0 : 1; if (t.slot && !live(t.slot)) { t.started = false; this.endTask(); return; } if (t.words) this.say(t.words); if (t.you) answer(t.pose, this); if (t.start) t.start(); }
        if (t.hop < 1) {
          const seat = SEATS.includes(t.pose); t.hop = Math.min(1, t.hop + dt * (seat ? 1.15 : 1.5)); const u = t.hop;
          if (seat) { const ty = t.yaw || 0; if (u < .3) { this.turn(ty, dt, 13); h.set('idle'); } else { h.yaw = ty; const m = ss(.3, .72, u); p.x = lerp(t.back[0], t.on[0], m); p.z = lerp(t.back[1], t.on[1], m); p.y = t.on[2] * ss(.42, .85, u); if (u < .5) { h.wp -= dt * 7; h.set('walk'); } else h.set(t.pose); } if (u >= 1) { h.bump(-1.3); const s = slots[t.slot]; if (s) s.wobv = -2.2; } }
          else { const m = ss(.26, .82, u), low = u < .26; if (low && !t.dip) { t.dip = 1; h.bump(-2.1); } p.x = lerp(t.back[0], t.on[0], m); p.z = lerp(t.back[1], t.on[1], m); p.y = t.on[2] * m + sin(m * PI) * .62; h.set(low ? 'squat0' : u < .85 ? 'climb' : t.pose); if (u >= .82 && !t.land) { t.land = 1; h.bump(-2.4); const s = slots[t.slot]; if (s) s.wobv = -3; if (t.pose === 'bathe') { Snd.splash(); for (let i = 0; i < 9; i++) W.puff('drip', V3(p.x + rnd(-.5, .5), .8, p.z + rnd(-.4, .4)), { s: .15, v: V3(rnd(-1.4, 1.4), rnd(1.6, 3), rnd(-1, 1)), g: 8, l: .8, gr: 0 }); } } if (low) this.turn(Math.atan2(t.on[0] - p.x, t.on[1] - p.z), dt, 10); }
        } else if (t.duet) t.duet.tick(this, t, dt);
        else if (t.duo) {
          const D0 = t.duo, me = this.main ? 0 : 1, o = agents[1 - me]; if (!o || o.mode !== 'free' || !o.task || o.task.duo !== D0) t.t = t.dur; // partner left
          else if (!D0.go) { h.set('idle'); t.t = 0; D0.ready[me] = 1; D0.wait += dt; if (D0.wait > 20) t.t = t.dur; if (D0.ready[0] && D0.ready[1]) { D0.go = 1; agents.forEach((q, i) => { q.h.ph = i ? 1.2 : 0; q.h.set('idle'); q.h.set(q.task.pose); q.h.pt = 0; q.task.t = 0; }); } }
          else { h.set(t.pose); const k = Math.min(1, dt * 7); p.x += (D0.x + (me ? 1 : -1) * D0.d.gap / 2 - p.x) * k; p.z += (D0.z - p.z) * k; }
        } else h.set(t.pose);
        let yaw = t.yaw; if (t.you || t.kind === 'beg' || t.kind === 'gift') yaw = toAlien(p); else if (t.kind === 'mystery') yaw = viewSide(p) * 1.5; if (t.faceOther) { const o = (t.face || agents[0]).h.pos; yaw = Math.atan2(o.x - p.x, o.z - p.z); } if (yaw !== undefined && !(t.hop < .82)) this.turn(yaw, dt, 9);
        if (!w || t.t < t.dur - .5) t.t += dt; this.effects(t, dt);
        if (t.t >= t.dur) { const done = t, bit = done.kind === 'use' && done.id === 'food' && S.items.food && S.items.food.supply > 0; if (done.kind === 'use') mission('use', this, done.id); if (done.kind === 'duo' && this.main && agents[1]) Bonds.add(agents[0], agents[1], 4); Agent2.after(this, done); finishTask(this, done); this.endTask(); this.rest = rnd(.5, 1.6); if (bit) ate(this); if (done.end) done.end(); }
      }
    } else if (this.mode === 'free') { h.set('idle'); this.vel = 0; this.rest -= dt; p.y = lerp(p.y, 0, .3); if (this.rest <= 0 && !this.hold) this.choose(); }
    else if (this.mode === 'fall') { this.vy -= 14 * dt; p.y += this.vy * dt; h.set('scared'); if (p.y <= 0) { p.y = 0; this.mode = 'free'; this.rest = .8; h.bump(Math.max(-4.2, this.vy * .8)); dust(p); Snd.place(); if (this.drop > .9) log(this.def.id, 'fell'); if (this.drop > 1.3) { trust(-1); AL.feel('worry'); this.say(['NO', 'BIG', 'HAND']); } } }
    else if (this.mode === 'ride') { Park.carry(this, dt); if (this.mode === 'ride') return; } else if (this.mode === 'esc') escTick(this, dt); else if (this.mode === 'tube') { tubeTick(this, dt); if (this.mode === 'tube') return; }
    if (this.mode === 'show' && this.turnTo !== undefined) this.turn(this.turnTo, dt, 9);
    h.root.rotation.y = h.yaw; h.update(dt);
  }
  turn(y, dt, k) { let d = (y - this.h.yaw) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; this.h.yaw += d * (1 - Math.exp(-dt * k)); }
  effects(t, dt) { // sounds and bits that belong to an exact moment of the animation
    const DU = t.duo || t.duet, lead = t.duet ? t.me === 0 : this.main;
    const h = this.h, q = h.pt, P = h.pose, p = V3(h.pos.x, h.pos.y + 1.7, h.pos.z), fx = sin(h.yaw), fz = cos(h.yaw), at = (f, y, s = 0) => V3(h.pos.x + fx * f + fz * s, h.pos.y + y, h.pos.z + fz * f - fx * s), hit = (per, m) => { const a = Math.floor((q - m) / per), b = Math.floor((q - dt - m) / per); return a !== b && q > m; };
    life(this, P, hit, at, p);
    if ((P === 'sleep' || P === 'floorSleep') && hit(1.6, .4)) W.puff('z', p.add(V3(.1, -.75, -.5)), { s: .2, l: 2.6, w: .5, gr: .9 });
    if (P === 'itch' && hit(.8, .2)) W.puff('stink', p.add(V3(rnd(-.4, .4), -.4, .2)), { s: .3, l: 2 });
    if ((P === 'eat' || P === 'eatTable') && hit(1.7, 1.0)) { Snd.crunch(); for (let i = 0; i < 4; i++) W.crumb(at(.24, 1.02), pick([C.orange, C.sun]), .035); }
    if (P === 'drink' && hit(3.2, 2.45)) { W.puff('steam', at(.3, 1.15), { s: .12, l: .9 }); Snd.tone(420, .22, { to: 300, v: .05 }); }
    if (P === 'garden' && q % 5 < 2.9 && hit(.11, 0)) W.puff('drip', at(.62, .72, sin(q * 1.4) * -.25), { s: .075, v: V3(fx * .35, -.4, fz * .35), g: 5, l: .45, gr: 0 });
    if (P === 'hammer' && q % 4.6 < 3.6 && hit(.92, .56)) { Snd.knock(); W.puff('spark', at(.55, .95, -.12), { s: .22, l: .22, v: V3(0, 0, 0) }); for (let i = 0; i < 3; i++) W.crumb(at(.55, .95, -.12), C.woodL, .03); const s = slots[t.slot]; if (s) s.wobv = -1.1; }
    if (P === 'five' && DU && lead && hit(2.7, .93)) { Snd.knock(); W.puff('spark', V3(DU.x, 1.75, DU.z + .1), { s: .4, l: .3, v: V3(0, 0, 0) }); }
    if (P === 'shake' && DU && lead && q % 4.2 < 2.8 && hit(.42, .21)) Snd.tone(pick([523, 659, 784]), .06, { type: 'triangle', v: .07 }); if (P === 'hugDuo' && DU && lead && hit(1.5, .8)) W.puff('heart', V3(DU.x + rnd(-.2, .2), 1.8, DU.z), { s: .3, l: 1.8 }); if (P === 'catch' && DU && lead && (hit(2.4, 1.0) || hit(2.4, 2.2))) Snd.boop();
    if (P === 'kick' && hit(2.2, .56)) Snd.boop(); if (P === 'sneeze' && hit(3.4, 1.88)) { Snd.sneeze(); for (let i = 0; i < 7; i++) W.puff('dust', at(.3, 1.2), { s: .1, l: .6, v: V3(fx * rnd(1, 2.6) + rnd(-.5, .5), rnd(-.4, .5), fz * rnd(1, 2.6)), gr: 1 }); }
    if (P === 'cook') { if (hit(2.4, 2.02)) Snd.sizzle(); if (hit(.5, 0)) W.puff('steam', at(.6, .95, rnd(-.1, .1)), { s: .16, l: 1.3, gr: 1 }); const s = slots.cook; if (s && s.g.userData.toast && hit(4.8, 3)) { s.g.userData.pop = 1; Snd.tone(1300, .25, { v: .06 }); } }
    if (P === 'read' && hit(3.2, .1)) Snd.page(); if (P === 'sweep' && hit(PI / 3.6, .3)) { Snd.sweep(); W.puff('dust', at(.45, .1, rnd(-.3, .3)), { s: .14, l: .8, v: V3(rnd(-.5, .5), .25, .1), gr: 1.2 }); }
    if (P === 'bounce' && hit(1 / 1.12, 0)) { const s = slots.tramp; if (s) s.g.userData.memv = -5; Snd.tone(180, .16, { to: 330, v: .1 }); } if (P === 'pushup' && hit(1.9, 1.0)) W.puff('drip', p.add(V3(rnd(-.2, .2), -1.2, .5)), { s: .08, l: .5, g: 4, v: V3(0, .3, 0) });
    if (P === 'bathe') { if (hit(1.3, .3)) W.puff('bubble', at(.35, .7, pick([-1, 1]) * rnd(.4, .6)), { s: rnd(.08, .2), l: 2.2, w: .7 }); if (q % 7 > 4 && hit(.5, 0)) W.puff('note', p.add(V3(rnd(-.4, .4), -.3, 0)), { s: .24, w: .8, l: 1.7 }); }
    if (P === 'shiver' && hit(1.1, .4)) W.puff('steam', at(.3, 1.1), { s: .16, l: 1.1, gr: 1.4, v: V3(fx * .3, .25, fz * .3) }); if (P === 'toast' && hit(.6, 0)) W.puff('steam', at(.5, .9), { s: .16, l: 1.2 });
    if (['piano', 'pluck', 'dance', 'conduct'].includes(P) && hit(P === 'dance' ? .95 : .42, 0)) { if (P !== 'conduct' || hit(1, 0)) W.puff('note', p.add(V3(rnd(-.45, .45), 0, 0)), { s: .25, w: .8, l: 1.6 }); if (P === 'piano' || P === 'pluck') Snd.tone(pick([523, 587, 659, 784, 880]), .4, { type: P === 'pluck' ? 'sawtooth' : 'triangle', v: P === 'pluck' ? .03 : .07 }); }
    if (P === 'pluck') { const s = slots.music; if (s && hit(.42, 0)) s.wobv = -.8; }
  }
  dispose() { W.scene.remove(this.h.root); this.bub.remove(); this.badge.remove(); }
}
const dust = p => { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; W.puff('dust', V3(p.x + cos(a) * .18, p.y + .07, p.z + sin(a) * .18), { s: .16, l: .6, v: V3(cos(a) * .9, .25, sin(a) * .9), gr: 1.1 }); } };
/* two humans, one activity: find open floor, walk there, wait for each other, then begin in step */
function startDuo(id) {
  const a = agents[0], b = agents[1]; if (!b || b.mode !== 'free' || a.mode !== 'free' || b.hold || BO || [a, b].some(q => q.task && (q.task.duet || ['break', 'lurk', 'decoy', 'treat', 'sick', 'queue', 'bye', 'bye2', 'present', 'trick', 'petplay', 'crowd'].includes(q.task.kind))) || (b.task && b.task.pose.includes('leep'))) return false; const un = D.duos.filter(d => !S.duos.includes(d.id)), d = id ? D.duos.find(d => d.id === id) : pick(un.length && Math.random() < .75 ? un : D.duos); let spot = null;
  for (let i = 0; i < 60 && !spot; i++) { const [x, z] = a.randomSpot(), rm = roomAt(x, z); let ok = 1; for (let q = -d.gap / 2 - .35; q <= d.gap / 2 + .35; q += .25) { const [ci, cj] = gi(x + q, z); if (roomAt(x + q, z) !== rm || blocked[cj * N + ci]) ok = 0; } if (ok) spot = [x, z]; } if (!spot) return false;
  const D0 = { d, x: spot[0], z: spot[1], ready: [0, 0], wait: 0, go: 0 }, o = i => ({ pose: d.p[i], dur: d.d, kind: 'duo', id: d.id, duo: D0, yaw: i ? -PI / 2 : PI / 2 }); b.go(spot[0] + d.gap / 2, spot[1], o(1)); a.go(spot[0] - d.gap / 2, spot[1], o(0)); b.rest = 0; return true;
}
function tickDuoBall() {
  const t = agents[0] && agents[0].task, on = t && t.duo && t.duo.go && t.id === 'catch' && agents[1] && agents[1].task && agents[1].task.duo === t.duo; if (!on) { if (G0.ball) G0.ball.visible = false; return; }
  if (!G0.ball) { const b = G0.ball = grp(sph(.15, C.sun, 0, 0, 0), noCast(sph(.151, C.coral, 0, 0, 0, 1.01, .28, 1.01))); W.scene.add(b); } const B = G0.ball, D0 = t.duo, u = agents[0].h.pt % 2.4, L = D0.x - D0.d.gap / 2 + .42, R = D0.x + D0.d.gap / 2 - .42; let x, y = 1.0; if (u < .35) { x = L; y = 1.0 - sin(u / .35 * PI) * .2; } else if (u < 1) { const k = (u - .35) / .65; x = lerp(L, R, k); y = 1.05 + sin(k * PI) * .75; } else if (u < 1.55) { x = R; y = 1.0 - sin((u - 1) / .55 * PI) * .2; } else if (u < 2.2) { const k = (u - 1.55) / .65; x = lerp(R, L, k); y = 1.05 + sin(k * PI) * .75; } else x = L; B.visible = true; B.position.set(x, y, D0.z); B.rotation.z -= (u > .35 && u < 1 ? .25 : u > 1.55 && u < 2.2 ? -.25 : 0);
}
function finishTask(a, t) {
  { const m = mOf(a), f = t.duet || t.duo ? 24 : ['dance', 'chat'].includes(t.pose) ? 14 : ['quirk', 'habit'].includes(t.kind) ? 8 : 0; if (f && m.fun !== undefined) m.fun = Math.min(100, m.fun + f); } // company is fun too
  const m = mOf(a); if (t.kind === 'use') {
    if (BEDS.includes(t.id) && m.sleep !== undefined) m.sleep = 100; // any bed will do
    const n = need(t.id), it = S.items[t.id]; if (it && D.items[itemId(t.id)].supply) { if (it.supply > 0) { it.supply--; m[t.id] = Math.min(100, m[t.id] + 65); } drawFill(slots[t.id]); } else if (n && n.meter) m[t.id] = Math.min(100, m[t.id] + (t.id === 'fun' ? 45 : 100)); if (D.items[t.id] && D.items[t.id].fun || ['radio', 'tramp', 'snail', 'music', 'books', 'build', 'nature'].includes(t.id) && m.fun !== undefined) m.fun = Math.min(100, m.fun + 35);
    if (t.fill && S.items.food) { const f = S.items.food; f.supply = lvl('cook') > 1 ? D.items[itemId('food')].supply : Math.min(D.items[itemId('food')].supply, f.supply + 3); drawFill(slots.food); if (!S.tips.selfcook) { S.tips.selfcook = 1; think('It cooked its OWN dinner and carried it to the bowl. I am so proud I could float.'); } }
  }
}

/* ================= trust, coins, thoughts ================= */
const TR = ['Terrified', 'Suspicious', 'Wary', 'Curious', 'Tolerates you', 'Likes you', 'Fond of you', 'Adores you', 'Best friends'];
const petOf = () => all()[G0.sel || 0] || agents[0], nameOf = a => esc(a ? a.name : S.name), trOf = a => a && a.guest ? a.guest.trust || 0 : a && !a.main && S.friend ? S.friend.trust || 0 : S.trust;
function trust(n, a) {
  a = a || agents[0]; const gs = a && a.guest, fr = a && !gs && !a.main && S.friend, d = a && a.def; if (n > 0) n *= (d && d.trust) || 1; const was = gs ? gs.trust || 0 : fr ? S.friend.trust || 0 : S.trust, now = clamp(was + n, 0, 100); if (gs) { gs.trust = now; if (gs.visit && VIS) VIS.mood = clamp(VIS.mood + n * 3.2, 0, 100); } else if (fr) S.friend.trust = now; else S.trust = now; const o = Math.floor(was / 12.01), w = Math.floor(now / 12.01);
  if (w > o && G0.mode === 'play' && a) { think(`${nameOf(a)} trusts me more now: <b>${TR[w]}</b>.`); const p = a.h.pos; for (let i = 0; i < 6; i++) W.puff('heart', V3(p.x + rnd(-.5, .5), p.y + rnd(1.3, 1.9), p.z), { s: .3 }); } hud();
}
function coins(n, at) { S.coins += n; if (n > 0) { Snd.coin(); const e = el('div', 'plus', `+${n}`); const q = at ? project(at) : [innerWidth / 2, innerHeight / 2]; e.style.left = q[0] + 'px'; e.style.top = q[1] + 'px'; $('#world').append(e); setTimeout(() => e.remove(), 1200); } hud(); }
const bonus = () => { const n = allItems(); return 1 + .07 * Math.min(n, 16) + .012 * Math.max(0, n - 16); };
let thinkQ = [], thinkT = 0;
function think(h, now) { if (now) { thinkQ = [h]; thinkT = 0; } else if (thinkQ.length < 3) thinkQ.push(h); }
function tickThink(dt) { thinkT -= dt; const e = $('#think'); if (thinkT <= 0) { if (thinkQ.length) { const h = thinkQ.shift(); e.innerHTML = h; e.classList.add('on'); thinkT = 2.6 + h.length * .045; } else e.classList.remove('on'); } }

/* ================= HUD ================= */
const METIC = { food: 'bowl', water: 'drop', sleep: 'moon', fun: 'ball', clean: 'bubble', loo: 'roll' };
function hud() {
  if (!S) return; Roll.set(S.coins); { const a = petOf(), v = trOf(a); $('#trustfill').style.width = v + '%'; $('#trustname').textContent = TR[Math.floor(v / 12.01)]; $('#pname').textContent = a && a.off ? 'Nobody in here' : a ? a.name : S.name; if (a && a.off) { $('#trustname').textContent = ''; $('#trustfill').style.width = 0; } $('#swap').hidden = all().length < 2; $('#b-who').setAttribute('aria-label', all().length > 1 ? `${a.name}, ${TR[Math.floor(v / 12.01)]}. Tap to switch pet` : S.name); missionChip(); }
  const M = $('#meters'); METERS().forEach(n => Needs.bar(n, M));
  const tb = $('#b-table'), no = Object.values(slots).filter(s => s.out && !s.sold).length; tb.hidden = !no && !G0.table; tb.innerHTML = G0.table ? `${icon('home')}Back to ${esc(S.name)}` : `${icon('coin')}Table: ${no} for sale`;
  goal(); Visit.chip(); Vet.chip(); Bonds.chip(); { const d = $('#b-about'), q = petOf(); d.classList.toggle('dot', !!(q && Diary.found(q.def.id) && Diary.unread(q.def.id))); }
}
let goalNow = '';
function nextRoomReady() { return !G0.up && D.needs.filter(n => !n.optional && n.r <= S.rooms && (n.tier || 0) <= S.tier).every(n => has(n.id)); }
function goal() {
  if (G0.view === 'wall') { if (goalNow !== 'wall') { goalNow = 'wall'; $('#goal').hidden = false; $('#goal').innerHTML = `<b>The Wall.</b> ${unlocked()} of ${WC * WR} rooms open.`; } return; } let g; const my = S.mystery, nm = `<b>${esc(S.name)}</b>`;
  if (G0.mini) return; if (my && my.clues) g = my.clues < 3 ? `${icon('gift')} Give it something, or find clue ${my.clues + 1}.` : `${icon('gift')} Three clues. Time to give ${nm} something!`;
  else if (S.rooms < D.tiers[S.tier].max) { const r = D.rooms[S.rooms]; g = nextRoomReady() ? (S.coins >= r.cost ? `${icon('home')} You can add the <b>${r.n}</b>!` : `Next: <b>${r.n}</b>. Watch for zibs (${S.coins}/${r.cost}).`) : ''; }
  else if (S.tier < 3) { const r = D.tiers[S.tier + 1]; g = nextRoomReady() ? (S.coins >= r.cost ? `${icon('home')} Upgrade to <b>${r.n}</b>!` : `Next: <b>${r.n}</b> (${S.coins}/${r.cost} zibs).`) : ''; }
  else if (S.wall && !my && D.needs.every(n => has(n.id))) g = `<b>${esc(wRoom(S.wall.cur).name)}</b>. ${S.quirks.length}/${D.quirks.length} odd habits seen.`; else g = S.ended ? `Home sweet Humanarium. ${S.quirks.length}/${D.quirks.length} odd habits seen.` : D.needs.every(n => has(n.id)) ? `${nm} is writing something...` : '';
  if (g !== goalNow) { goalNow = g; $('#goal').innerHTML = g; $('#goal').hidden = !g; }
  $('#b-give').classList.toggle('hot', !!(my && my.clues > 0)); const can = nextRoomReady() && ((S.rooms < D.tiers[S.tier].max && S.coins >= D.rooms[S.rooms].cost) || (S.rooms >= D.tiers[S.tier].max && S.tier < 3 && S.coins >= D.tiers[S.tier + 1].cost)); $('#b-home').classList.toggle('hot', can);
}

/* ================= menus ================= */
function sheet(title, build, cls = '') { const d = $('#sheet'); d.className = 'on ' + cls; $('#sheet h2').innerHTML = title; const b = $('#sheetbody'); b.innerHTML = ''; build(b); b.scrollTop = 0; G0.modal = 1; $('#shade').classList.add('on'); Snd.tap(); $('#sheetx').focus({ preventScroll: true }); }
function closeSheet() { $('#sheet').className = ''; if (!$('#card').classList.contains('on')) { $('#shade').classList.remove('on'); G0.modal = 0; } }
function card(html, btns, cls = '') { const c = $('#card'); c.className = 'on ' + cls; c.innerHTML = html; const r = el('div', 'btns'); (btns || [['OK']]).forEach(([t, f, k]) => { const b = el('button', 'btn ' + (k || ''), t); if (!f) b.dataset.no = 1; b.onclick = () => { Snd.tap(); c.className = ''; $('#shade').classList.remove('on'); G0.modal = 0; closeSheet(); if (f) f(); }; r.append(b); }); c.append(r); $('#shade').classList.add('on'); G0.modal = 2; r.lastChild.focus({ preventScroll: true }); }
const pic = id => `<img class="pic" alt="" src="${Thumb.get(id)}">`;
function row(b, id, n, t, right, fn, off) { const e = el('button', 'row' + (off ? ' off' : ''), `${id ? pic(id) : ''}<span><b>${n}</b><small>${t}</small></span><em>${right}</em>`); e.disabled = !!off; e.onclick = fn; b.append(e); return e; }
const price = n => `${icon('coin')}${n}`;
function openGuide() {
  sheet(`Human Field Guide`, b => {
    b.append(el('p', 'lead', `Things I have learned by staring at ${esc(S.name)}.`)); row(b, null, 'Scrapbook', `${Photo.list().length} photos. ${Object.keys(S.shots || {}).length} of ${D.shots.length} special shots`, 'Open', () => { closeSheet(); Photo.album(); }); row(b, null, 'Go out together', !Trip.ready() ? 'Learn a little more about humans first' : Trip.today() ? 'Everyone is still tired from the last one' : 'The beach, a picnic or a night outside', !Trip.ready() || Trip.today() ? 'Later' : 'Choose', () => Trip.sheet(), !Trip.ready()); Shelf.row(b); Last.row(b); b.append(el('h3', '', 'My humans')); all().forEach(a => { const k = know(a.def); row(b, 'h:' + a.def.id, nameOf(a), `${a.def.trait}. ${[k.habit, k.thing, k.wear, k.color].filter(Boolean).length + lovedN(a)} of 6 favorites found`, 'Open', () => openAbout(a)); }); b.append(el('h3', '', `What humans need <i>${S.solved.length}/${D.needs.length}</i>`));
    D.needs.forEach(n => { const k = has(n.id), my = S.mystery && S.mystery.id === n.id; if (!k && !my) return; const e = el('div', 'note' + (k ? '' : ' open'), k ? `${pic(n.id === 'friend' ? 'friend1' : n.id + Math.max(1, lvl(n.id)))}<span><b>${n.name}</b><small>${n.learned}</small></span>` : `<div class="q">?</div><span><b>Mystery</b>${n.clues.slice(0, S.mystery.clues).map(c => `<small>${c}</small>`).join('') || '<small>It is acting strange. Watch it.</small>'}</span>`); b.append(e); });
    const left = D.needs.length - S.solved.length - (S.mystery ? 1 : 0); if (left > 0) b.append(el('p', 'dim', `${left} more ${left > 1 ? 'pages are' : 'page is'} still blank.`));
    b.append(el('h3', '', `Odd habits <i>${S.quirks.length}/${D.quirks.length}</i>`)); const g = el('div', 'habits'); D.quirks.forEach(q => { const k = S.quirks.includes(q.id); g.append(el('div', 'habit' + (k ? '' : ' no'), k ? `<b>${q.n}</b><small>${q.note}</small>` : '<b>Not seen yet</b>')); }); b.append(g);
    if (S.friend) { b.append(el('h3', '', `Together <i>${S.duos.length}/${D.duos.length}</i>`)); const q = el('div', 'habits'); D.duos.forEach(d => { const k = S.duos.includes(d.id); q.append(el('div', 'habit' + (k ? '' : ' no'), k ? `<b>${d.n}</b><small>${d.note}</small>` : '<b>Not seen yet</b>')); }); b.append(q); }
    Weather.guide(b); treasures(b); b.append(el('h3', '', 'Human words I know')); const ws = [...Object.keys(D.words), ...D.needs.map(n => n.word)]; b.append(el('p', 'words', ws.map(w => known(w) ? `<b>${w}</b>` : `<s>${gib(w)}</s>`).join(' ')));
  });
}
function openGive() {
  if (S.wall && G0.view !== 'table') return; const my = S.mystery; if (has('food') && (!my || !my.clues || agents[0].mode !== 'free' || petOf() !== agents[0])) return sheet('Give', b => { if (my && !my.clues) b.append(el('p', 'lead', `Something is wrong with ${esc(S.name)}. I should watch before I guess.`)); openFeed(b); }); if (!my) return think(`${esc(S.name)} is not missing anything I know about. I should keep watching.`, 1); if (!my.clues) return think('I do not even know what is wrong yet. I should watch it first.', 1); if (agents[0].mode !== 'free' || W.night > .6) return think('It is not a good moment. Shh.', 1);
  const n = need(my.id); sheet('What does it want?', b => {
    const c = el('div', 'clues'); n.clues.slice(0, my.clues).forEach(t => c.append(el('p', '', t))); b.append(c, el('p', 'lead', 'I could give it...')); const g = el('div', 'grid');
    const ids = [n.id + 1, ...n.wrong.map(w => w[0])].map((id, i) => [((i + 1) * 7919 + n.id.charCodeAt(0) * 31 + n.id.charCodeAt(1) * 17) % 101, id]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    ids.forEach(id => { const it0 = D.items[id], it = it0.alias ? D.items[it0.alias] : it0, tried = my.tried.includes(id), e = el('button', 'tile' + (tried ? ' off' : ''), `${pic(id)}<b>${it.n}</b><small>${tried ? 'Nope. Tried it.' : it.t}</small>`); e.disabled = tried; e.onclick = () => { closeSheet(); give(id); }; g.append(e); }); b.append(g); if (has('food')) openFeed(b);
  });
}
function openShop() { Hints.did('shop');
  if (S.wall && G0.view !== 'table') return; sheet(`Human Supplies <span class="purse">${price(S.coins)}</span>`, b => {
    if (S.wall) storageRows(b); row(b, 'pet:cat', 'Pet shop', `${Object.keys(D.pets).length} tiny animals. Each human likes different ones`, 'Look', () => { closeSheet(); Pets.shop(petOf().def.id); });
    if (S.wall) row(b, 's_rocket', 'Room themes', 'Four matching sets. A finished one comes alive', 'Look', () => { closeSheet(); Theme.open(); });
    b.append(el('p', 'lead', 'Nicer things earn more zibs each time you watch.'), el('p', 'dim', 'Selling? Hold an item in the habitat and drag it onto the table out front.')); const up = D.needs.filter(n => D.items[n.id + 2] && has(n.id)); b.append(el('h3', '', 'Proper versions'));
    if (!up.length) b.append(el('p', 'dim', 'Find out what your human needs first.'));
    S.solved.filter(k => k !== 'friend' && !S.items[k]).forEach(k => { const id = k + 1, it = D.items[id]; row(b, id, it.n, 'Another one from around the house', price(OLD), () => buy(OLD, () => { closeSheet(); handPlace(id, () => placeNeed(k, 1)); }), S.coins < OLD); });
    up.forEach(n => { const id = n.id + 2, it = D.items[id], got = lvl(n.id) > 1; row(b, id, it.n, it.t, got ? 'Owned' : price(it.cost), () => buy(it.cost, () => { closeSheet(); handPlace(id, () => { placeNeed(n.id, 2); }, live(n.id) ? S.items[n.id] : null); think(`It has a real ${it.n.toLowerCase()} now.`); }), got || S.coins < it.cost); });
    Beds.shop(b); b.append(el('h3', '', 'Cozy extras')); Object.keys(D.items).filter(k => D.items[k].decor && !D.items[k].theme && !D.items[k].bed && (!D.items[k].friend || S.friend) && (!D.items[k].wall || S.wall) && (inSeason(D.items[k]) || S.decor[k])).sort((p, q) => (D.items[q].x || 0) - (D.items[p].x || 0) || (D.items[q].wall || 0) - (D.items[p].wall || 0)).forEach(id => { const it = D.items[id], got = !!S.decor[id]; row(b, id, it.n, it.t, got ? 'Owned' : price(it.cost), () => { if (!findSpot(it, 0, 0)) { closeSheet(); return think('No space left. It needs a bigger home first.', 1); } buy(it.cost, () => { closeSheet(); placeDecor(id); Snd.place(); W.confetti(V3(slots[id].x, 1, slots[id].z), 12); }); }, got || S.coins < it.cost); });
  });
}
const buy = (c, f) => { if (S.coins < c) return; S.coins -= c; hud(); f(); store.set(); };
function openHome() { Hints.did('home');
  if (S.wall && G0.view !== 'table') return; sheet(S.wall ? 'This Room' : 'The Habitat', b => {
    const T0 = D.tiers[S.tier], ready = nextRoomReady(); if (S.wall) roomSheet(b); else { if (houseDone()) row(b, null, 'Move to the Wall', 'Forty empty rooms, built by me, for them', 'Go', () => { closeSheet(); offerWall(); }); b.append(el('div', 'plan', planSVG())); b.append(el('p', 'lead', `<b>${T0.n}</b>. Rooms: ${S.rooms} of ${T0.max}.`));
    const why = !ready ? el('p', 'dim', 'First, work out everything your human is trying to tell you.') : null;
    if (S.rooms < T0.max) { const r = D.rooms[S.rooms]; b.append(el('h3', '', 'Make it bigger')); row(b, null, r.n, r.t, price(r.cost), () => buy(r.cost, () => { closeSheet(); addRoom(); }), !ready || S.coins < r.cost); if (why) b.append(why); const left = T0.max - S.rooms - 1; if (S.tier < 3) b.append(el('p', 'dim', left ? `${left + 1} more rooms until you can upgrade to ${D.tiers[S.tier + 1].n}.` : `After this one you can upgrade to ${D.tiers[S.tier + 1].n}.`)); }
    else if (S.tier < 3) { const r = D.tiers[S.tier + 1]; b.append(el('h3', '', 'A whole new enclosure')); row(b, null, r.n, r.t, price(r.cost), () => buy(r.cost, () => { closeSheet(); upgradeTier(); }), !ready || S.coins < r.cost); if (why) b.append(why); }
    else b.append(el('p', 'dim', 'Nine rooms. It has more space than I do.')); }
    outings(b); b.append(el('h3', '', 'Keeping them in')); if (S.dmg.length) row(b, null, 'Repair everything', `${S.dmg.length} ${S.dmg.length > 1 ? 'ways' : 'way'} out still open`, price(FIXC * S.dmg.length), () => { const n = FIXC * S.dmg.length; if (BO) { closeSheet(); return think('Something is happening in there. I will check first.', 1); } buy(n, () => { closeSheet(); [...S.dmg].forEach(clearDamage); Snd.good(); think('Everything is patched. For now.', 1); }); }, S.coins < FIXC * S.dmg.length);
    D.security.forEach(q => { const l = S.sec[q.id] || 0, c = q.cost[l], need1 = Object.keys(D.breakouts).some(k => D.breakouts[k].sec === q.id && skill(k) > l && l); row(b, null, `${q.n} <u>${'●'.repeat(l)}${'○'.repeat(3 - l)}</u>`, need1 ? 'They have learned to beat this level!' : q.t, l > 2 ? 'Best' : price(c), () => buy(c, () => { closeSheet(); S.sec[q.id] = l + 1; W.secure(S.sec); Snd.slam(); after(.2, () => Snd.good()); AL.feel('smile', 2); FRONTS().forEach(f => W.puff('dust', V3(f.x, .5, f.z), { s: .7, l: .8, gr: 1 })); think(q.id === 'wall' ? pick(['Taller. They both looked up. Then at each other.', 'Let us see them climb THAT.']) : 'Installed. Somebody inside said a word I do not know yet.', 1); }), l > 2 || S.coins < c); });
    b.append(el('h3', '', 'Company')); if (S.friend) b.append(el('p', 'dim', `${family().map(f => esc(f.name)).join(', ').replace(/, ([^,]*)$/, ' and $1')} live here together.`)); else { row(b, 'friend1', 'Adopt a friend', S.rooms < 4 ? 'Needs a fourth room, so nobody is squashed.' : `A second human, to keep ${esc(S.name)} company.`, S.rooms < 4 ? `${S.rooms}/4 rooms` : 'Free', () => { closeSheet(); adoptFriend(); }, S.rooms < 4); } if (!S.wall) Mates.rows(b);
    b.append(el('h3', '', 'Moving things')); b.append(el('p', 'dim', 'Press and hold any object to pick it up, then drag it somewhere new.')); b.append(el('h3', '', 'Selling things')); b.append(el('p', 'dim', 'Drag an object out onto the table in front, and a neighbor will buy it. Things from the shop sell for more than half of what they cost.'));
  });
}
function planSVG() { let s = ''; CELL.forEach((c, i) => { const own = i < S.rooms, nx = i === S.rooms, x = c[0] * 62 + 6, y = c[1] * 42 + 6; s += `<rect x="${x}" y="${y}" width="56" height="36" rx="5" class="${own ? 'own' : nx ? 'nx' : 'no'}"/>` + (own || nx ? `<text x="${x + 28}" y="${y + 22}">${D.rooms[i].n.replace(/ (Room|Kitchen)$/, '').replace('Second Box', 'Box 2')}</text>` : ''); }); return `<svg viewBox="0 0 192 134" role="img" aria-label="Floor plan">${s}</svg>`; }
function openMenu() { card(`<h2>Paused</h2><p>Your game saves by itself.</p>`, [['Settings', () => after(.02, () => Set1.open())], ['Saved games', () => after(.02, () => Slots.open())], ['How to play', help], ...(Pad.on ? [['Controller buttons', () => Pad.help()]] : []), ['Keep playing', null, 'go']]); }
function help() { card(`<h2>How to keep a human</h2><ul class="how"><li>${icon('eye')}<span><b>Watch</b> when it does something. Watching earns zibs and fills your guide.</span></li><li>${icon('gift')}<span>When it acts <b>strange</b>, collect clues, then <b>give</b> it what you think it needs.</span></li><li>${icon('hand')}<span><b>Tap</b> your human to pet it. <b>Press and hold</b> to pick up humans or furniture.</span></li><li>${icon('bowl')}<span><b>Tap</b> an empty bowl or cup to refill it. Tap other things to send your human there.</span></li><li>${icon('wrench')}<span>If they <b>break out</b>, tap to catch them, fix the damage, and buy taller walls in Habitat. Catch them plotting and it never happens.</span></li><li>${icon('home')}<span>Add <b>rooms</b>, then move up to a better enclosure.</span></li></ul><p class="dim">Drag to look around. Pinch or scroll to zoom.</p>`, [['Got it', null, 'go']]); }

/* ================= watching and learning ================= */
function watch() {
  if (G0.watch) return; const sl = petOf(), my0 = agents[0], mys = my0 && my0.mode === 'free' && my0.task && my0.task.started && my0.task.kind === 'mystery' && my0.isNew(), ot = all().find(q => q !== sl && (q.mode === 'free' || q.mode === 'ride') && q.isNew()), a = mys ? my0 : ot && !sl.isNew() ? ot : sl; if (a.mode !== 'free' && a.mode !== 'ride') return; const t = a.task; if (t && ['break', 'lurk'].includes(t.kind) && BO) return foil(a);
  if (!t || !t.started) { G0.follow = 2.5; return think(pick([`${nameOf(a)} is on the move. Wait until it stops.`, 'It is between activities.']), 1); }
  if (t.kind === 'gift') return takeGift();
  if (t.kind === 'duo' && !t.duo.go || t.duet && !t.duet.go) return think('They are up to something. Wait for it.', 1);
  if (t.seen) { G0.follow = 2.5; return think('I have already watched this bit. It will do something else soon.', 1); }
  AL.lean = 1; G0.watch = { a, t, p: 0, p2: pairOf(a) }; G0.focus = t.duet ? { o: V3(t.duet.x, 0, t.duet.z), d: 9.4 } : t.kind === 'duo' ? { o: V3(t.duo.x, 0, t.duo.z), d: 8.5 + t.duo.d.gap } : { o: a.h.pos, d: t.kind === 'ride' ? 13 : 8.5 }; $('#b-watch').classList.add('busy'); Snd.tap();
}
function tickWatch(dt) {
  const w = G0.watch; if (!w) return; if (w.a.task !== w.t || w.a.mode !== 'free' && w.a.mode !== 'ride') return stopWatch();
  w.p += dt / 3; $('#ring').style.strokeDashoffset = 201 * (1 - Math.min(1, w.p)); if (w.p < 1) return; w.t.seen = true; stopWatch(); const at = headPos(w.a), t = w.t; let c = 8;
  if (t.kind === 'mystery' && S.mystery) { const m = S.mystery, n = need(m.id); if (m.clues < 3) { const txt = n.clues[m.clues++]; c = 10; AL.feel('worry', 3); think(`Clue ${m.clues}: ${txt}`, 1); if (m.clues === 1 && !S.tips.give) { S.tips.give = 1; think('Something is missing. I will look for something around the house to give it.'); } Snd.boop(); } else think('Same as before. I have enough clues.', 1); }
  else if (t.kind === 'quirk') { const q = D.quirks.find(q => q.id === t.id); if (!S.quirks.includes(q.id)) { S.quirks.push(q.id); c = 20; Snd.good(); think(`New habit! ${q.note}`, 1); AL.feel('oh', 2); } else think(pick(['Still charming.', 'A classic.', 'It is doing the thing again.', 'I could watch this all day. I do.']), 1); }
  else if (t.kind === 'duo') { const d = t.duo.d; if (!S.duos.includes(d.id)) { S.duos.push(d.id); c = 26; Snd.good(); AL.feel('joy', 3); think(d.note, 1); } else { c = 10; think(pick(['Two of them! Twice as good.', 'I did not know they came in sets.', 'They forgot I was here. Perfect.']), 1); } }
  else if (t.kind === 'ride') { const R = S.rides || (S.rides = {}), r = D.rides[t.id]; if (!R[t.id]) { R[t.id] = 1; c = 28; Snd.good(); AL.feel('joy', 3); think(r.note, 1); } else { c = 12; think(pick(['Its hair goes flat on the way down.', 'I am dizzy just looking.', 'It is holding on with everything it has. Including its feet.']), 1); } }
  else if (t.kind === 'decoy') { c = 14; think(pick([`Bravo. BRAVO. What a performance. ${nameOf(w.a)} keeps checking whether I am still looking.`, `I watched ${nameOf(w.a)} very closely. I watched nothing else. That was the point, I think.`]), 1); }
  else if (t.kind === 'queue') { c = 3; think('It is standing in a line. It loves standing in a line, apparently.', 1); }
  else if (t.kind === 'habit') { const k = know(w.a.def), H0 = D.habitUse(w.a.def.id); if (!k.habit) { k.habit = 1; c = 30; Snd.big(); AL.feel('oh', 3); think(`Only ${nameOf(w.a)} does this! ${H0[2]}`, 1); mission('habit', w.a); } else think(pick([`${H0[0]}. Classic ${nameOf(w.a)}.`, `Nobody else does it like ${nameOf(w.a)}.`]), 1); }
  else if (t.kind === 'sick') { c = 6; if (S.sick && !S.sick.seen) { S.sick.seen = 1; Vet.tell(); } else think('Still sick. The vet will know. Probably. Maybe.', 1); }
  else if (t.kind === 'trick') { c = 11; think(pick([`It did ${D.tricks[t.id].n} without being asked! For me!`, 'I taught it that. Me.', 'It looked at me the whole time to check that I was watching. I was.']), 1); AL.feel('joy', 3); }
  else if (t.kind === 'meet') { c = t.tone < 0 ? 4 : 14; if (VIS) VIS.mood = clamp(VIS.mood + (t.tone < 0 ? 0 : 6), 0, 100); think(t.tone < 0 ? 'I should break this up. After one more minute.' : pick(['They found each other in a very big universe. Under my lamp.', 'I am going to need a bigger notebook.']), 1); }
  else if (t.kind === 'weather') c = Weather.note(w.a, t);
  else if (t.kind === 'theme') c = Theme.note(w.a, t);
  else if (t.kind === 'present') think('Paper everywhere. It is so happy.', 1);
  else if (t.kind === 'treat') think(pick(['Its whole face is involved.', 'I made that. Well. I put it on a plate.']), 1);
  else if (t.kind === 'use' && t.id === D.about[w.a.def.id].thing && !know(w.a.def).thing) { know(w.a.def).thing = 1; if (!S.uses.includes(t.id)) S.uses.push(t.id); c = 26; Snd.big(); AL.feel('joy', 3); const q = slots[t.id]; think(`This is it. ${nameOf(w.a)}'s favorite thing in the whole home: the ${q ? q.def.n : 'thing'}.`, 1); }
  else if (t.kind === 'use') { if (!S.uses.includes(t.id)) { S.uses.push(t.id); c = 18; think(D.useNotes[t.id] || 'Fascinating.', 1); } else think(pick(['Good. It is using the thing.', 'I bought that. For it. I am a wonderful owner.', 'So small. So busy.']), 1); }
  else if (t.kind === 'beg') { think(live(t.id) ? `It wants ${need(t.id).meter.toLowerCase()}. ${t.id === 'food' ? 'The bowl' : 'The cup'} is empty. I should tap it.` : `It wants ${need(t.id).meter.toLowerCase()}, but it has nothing for that. ${icon('shop')} I should get it one.`, 1); c = 2; } else if (t.pose.includes('leep')) think('Off. Completely off. Look at its little face.', 1); else { c = 2; think('It is standing. Standing is allowed.', 1); }
  coins(Math.round(c * bonus()), at); if (t.kind !== 'mystery') trust(.25, w.a); mission('watch', w.a); if (w.p2) { if (w.p2.task && pairOf(w.p2) === w.a) w.p2.task.seen = true; mission('duo', w.a); mission('duo', w.p2); } Hints.did('watch'); store.set();
}
function stopWatch() { AL.lean = 0; G0.watch = null; G0.focus = null; $('#b-watch').classList.remove('busy'); $('#ring').style.strokeDashoffset = 201; }
/* you answer back: wave for a wave, a proud wiggle for a flex, a melt for a heart */
function answer(p, who) {
  AL.feel(p === 'flex' ? 'oh' : 'joy', 4); if (p !== 'wave' && p !== 'cheer') return; const h = freeHand((who || agents[0]).h.pos.x > W.cx ? W.cx - 1 : W.cx + 1); if (h.busy) return; const x = AL.g.position.x + h.s * 3.1, y = 3.7, z = -4.2;
  after(.5, () => { if (h.busy) return; h.wave = 1; handSeq(h, [{ to: V3(x, y, z), d: .5, grip: -.25, spd: 6 }, ...[1, -1, 1, -1, 1].map(k => ({ to: V3(x + k * .5, y + .12, z), d: .24, spd: 9 })), { to: V3(x, y - 1, z), d: .25 }], () => { h.wave = 0; }); });
}
const freeHand = x => AL.hands[x > W.cx ? 1 : 0];
function handSeq(h, steps, done) { h.busy = 1; let i = 0; const nx = () => { if (i >= steps.length) { h.busy = null; h.spd = 7; if (done) done(); return; } const s = steps[i++]; if (s.to) h.tgt.copy(s.to); h.spd = s.spd || 7; if (s.grip !== undefined) h.grip = s.grip; if (s.fn) s.fn(); after(s.d || .5, nx); }; nx(); }
const timers = []; const after = (d, f) => timers.push([d, f]);
function handPlace(id, done, at) { // lower an object into the box
  const h = freeHand(at ? at.x : 0), o = (G[D.items[id].alias || id])(), x = at ? at.x : 0, z = at ? at.z : 0; if (id === 'friend1') o.scale.setScalar(1); W.scene.add(o); h.carry = o; h.grip = .9; h.pos.set(W.cx + h.s * 9, 8, z);
  handSeq(h, [{ to: V3(x, 3, z), d: .65, spd: 7 }, { to: V3(x, .9, z), d: .4, spd: 9 }, { fn: () => { h.carry = null; W.scene.remove(o); h.grip = 0; Snd.place(); done(); }, to: V3(x, 3, z), d: .4 }]);
}
function give(id) {
  const a = agents[0], my = S.mystery, n = need(my.id), right = id === n.id + 1, p = a.h.pos; a.endTask(); a.hold = 1; a.h.expr = null; G0.focus = { o: p, d: 10 };
  const [gx, gz] = pathTo(p.x, p.z, p.x + (p.x > W.cx ? -1.2 : 1.2), p.z + .2).pop(), it0 = D.items[id], src = it0.alias || id, o = (id === 'friend1' ? crateModel(.5) : G[src]()), h = freeHand(gx); W.scene.add(o); h.carry = o; h.grip = .9; h.pos.set(W.cx + h.s * 8, 8, p.z);
  handSeq(h, [{ to: V3(gx, 3.2, gz), d: .7 }, { to: V3(gx, .8, gz), d: .4, spd: 9 }, { to: V3(gx + h.s * .4, 3.4, gz - .6), d: .5, grip: 0, fn: () => { h.carry = null; o.position.set(gx, 0, gz); Snd.place(); } }]);
  after(.5, () => { a.mode = 'show'; a.h.set('idle'); a.h.yaw = Math.atan2(gx - p.x, gz - p.z); });
  after(.7, () => { Crowd.gather({ x: gx, z: gz }, { but: a, r: 1.35 }); if (Crowd.now) G0.focus = { o: p, d: 12 }; }); after(1.6, () => { a.h.set('petSnail'); a.h.expr = 'sus'; a.say(['WHAT', 'IS', 'THIS'], 2); });
  after(3.4, () => {
    a.react = 1; G0.side = a; a.turnTo = toAlien(p); const at = headPos(a);
    Crowd.react(right, right ? { thing: n.id } : {}); if (right) {
      a.h.expr = null; a.h.set('cheer'); a.say([n.word, n.word], 2.6); W.confetti(at); Snd.big(); AL.feel('joy', 4); W.scene.remove(o);
      after(1.9, () => { G0.focus = null; G0.side = null; a.react = 0; a.turnTo = undefined; a.mode = 'free'; a.hold = 0; a.rest = .4; if (n.id === 'friend') return friendArrives(my); solve(n, my); });
    } else {
      a.h.expr = null; a.h.set(pick(['shrug', 'refuse'])); Snd.bad(); AL.feel('worry', 3); my.tried.push(id); think(n.wrong.find(w => w[0] === id)[1], 1); trust(-.5);
      after(2.4, () => { W.scene.remove(o); G0.focus = null; G0.side = null; a.react = 0; a.turnTo = undefined; a.mode = 'free'; a.hold = 0; a.rest = .2; store.set(); goal(); });
    }
  });
}
function solve(n, my) { Hints.did('give');
  const c = Math.max(10, 24 + (3 - my.clues) * 8 - my.tried.length * 5); S.solved.push(n.id); if (S.mystery && S.mystery.id === n.id) S.mystery = null; S.wait = 14; if (n.meter) S.meters[n.id] = 38; if (n.id !== 'friend') { placeNeed(n.id, 1); Crowd.wait = null; }
  trust(5); coins(c); const done = nextRoomReady(); if (n.id !== 'friend') { agents[0].rest = .3; after(.1, () => agents[0].use(n.id)); }
  card(`<div class="eyebrow">New page in your guide</div>${pic(n.id + 1)}<h2>${n.name}</h2><p>${n.learned}</p><p class="gain">${price('+' + c)} &nbsp; Learned the word <b>${n.word}</b></p>`, [['Write it down', () => { if (S.solved.length === 1) think('It can be refilled by tapping the bottle cap. It WILL need refilling.'); if (n.id === 'warm') think('This box is small. When I have enough zibs I could tape a second box on.'); if (done && S.solved.length > 3) think(S.rooms < D.tiers[S.tier].max ? `It is running out of space. ${icon('home')} Time for another room.` : S.tier < 3 ? `The ${D.tiers[S.tier].n.replace('The ', '').toLowerCase()} is full. ${icon('home')} It deserves a better enclosure.` : ''); }, 'go']]); store.set(); hud();
}
function tickMystery(dt) {
  if (BO) return; const open = D.needs.filter(n => !has(n.id) && n.r <= S.rooms && (n.tier || 0) <= S.tier), n = open.find(n => !n.optional) || open[0]; if (S.mystery) { if (need(S.mystery.id).optional && n && !n.optional) { S.lonely = S.mystery; S.mystery = null; S.wait = 4; } return; } if (!n || W.night > .5) return; S.wait -= dt; if (S.wait > 0) return;
  S.mystery = n.optional && S.lonely ? S.lonely : { id: n.id, clues: 0, tried: [] }; const a = agents[0]; if (a.mode === 'free' && !(a.task && a.task.kind === 'use')) { a.endTask(); a.rest = 0; } G0.newMy = (pick([`${esc(S.name)} is doing something new. I should watch.`, 'Hm. That is not normal. Is it? I have no idea.', 'Something is different. I will look closely.'])); goal();
}

/* ================= bigger homes ================= */
const reSecure = () => { S.dmg = []; wipeDamage(); W.secure(S.sec); };
function addRoom() { Visit.end(1); cancelBreakout(); const i = S.rooms; S.rooms++; S.wait = 5; W.buildHab(S.tier, S.rooms); W.hab.scale.y = .9; reSecure(); clearDoors(); rebuildGrid(); relayTable(); frame(true); const c = rc(i); Snd.slam(); W.confetti(V3(c.x, 1.4, c.z), 26); Party.room(i); trust(3); think([, 'More box! It ran in a circle. I think that is good.', 'It smells of shoe in there. It does not seem to mind.', 'A room just for getting wet. Humans are complicated.', 'Now it can make its own food noises.', 'I put dirt in on purpose. My mother would faint.', 'It asked for "tools". What is the worst that could happen?', 'A room for noise. Far from my room.', 'From here you can see everything. Even the small blue one.'][i], 1); if (i === 3 && !S.friend) think(`Four rooms is enough space for TWO humans. ${icon('home')} I could adopt a friend for ${esc(S.name)}.`); if ((i === 5 || i === 7) && S.friend) think(`There is space for ${i === 5 ? 'a THIRD' : 'a FOURTH'} human now! ${icon('home')} The shelter still has some.`); family().forEach(f => log(f.def, 'room')); if (agents[0].mode === 'free') agents[0].go(c.x, c.z + .6, { pose: 'cheer', you: 1, dur: 3.5, kind: 'idle', yaw: 0 }); store.set(); hud(); }
function upgradeTier() { Visit.end(1);
  G0.up = 1; closeSheet(); cancelBreakout();
  const f = $('#flash'), a = agents[0]; Iris.aim(); f.classList.add('on'); Snd.big(); after(.6, () => { S.tier++; W.buildHab(S.tier, S.rooms); reSecure(); rebuildGrid(); relayTable(); frame(true); a.endTask(); a.exit = null; S.wait = 6; trust(6); const p = pathTo(a.h.pos.x, a.h.pos.z, 0, .9).pop(); a.h.pos.set(p[0], 3.5, p[1]); a.mode = 'show'; a.h.yaw = toAlien(a.h.pos, 1.0); a.h.set('dangleHappy'); const h = freeHand(p[0]); h.busy = 1; h.grip = 1; h.pos.copy(headPos(a)); G0.lower = { a, h, y: 3.5 }; guests.forEach((g, n) => { g.endTask(); g.exit = null; const q = pathTo(0, 0, n ? -1.2 : 1.2, 1).pop(); g.h.pos.set(q[0], 0, q[1]); if (g.mode === 'carry' || g.mode === 'show') g.mode = 'free'; }); W.scene.updateMatrixWorld(); });
  after(1.2, () => { f.classList.remove('on'); G0.up = 0; }); after(3.4, () => card(`<div class="eyebrow">New enclosure</div><h2>${D.tiers[S.tier].n}</h2><p>${D.tiers[S.tier].t}</p><p class="dim">${S.tier < 3 ? `Room for ${D.tiers[S.tier].max} rooms now.` : 'Two rooms left to add. Make them good ones.'}</p>`, [['Show it around', null, 'go']])); store.set();
}

/* ================= surprises ================= */
function tickEvents(dt) {
  const a = agents[0]; if (S.solved.length < 3 || W.night > .3 || G0.modal || G0.watch || a.mode !== 'free' || a.hold) return; S.ev -= dt; if (S.ev > 0) return; if (BO || (a.task && a.task.kind === 'use')) return; S.ev = rnd(80, 130);
  const o = agents[1] ? ['gift'] : ['gift', 'esc']; if (live('sleep') && live('food') && S.stash < 3) o.push('stash', 'stash'); if (has('sit')) o.push('mess'); const e = o.filter(x => x !== S.lastEv); S.lastEv = pick(e); EV[S.lastEv](a);
}
const EV = {
  gift(a) { a.go(rc(0).x + rnd(-1, 1), rc(0).z + 1.4, { pose: 'heart', dur: 26, kind: 'gift', id: 'gift', yaw: 0, words: ['YOU', 'GOOD', 'BIG', 'HAND'], start: () => think(`${esc(S.name)} is holding something up to me. Tap it!`, 1) }); },
  stash(a) { const s = slots.food, b = slots.sleep, f1 = front(s, 1), f2 = front(b, 1.4, .2); a.go(f1[0], f1[1], { pose: 'sneak', dur: 1.2, kind: 'idle', yaw: PI, end: () => { a.go(f2[0], f2[1], { pose: 'sneak', dur: 2.5, kind: 'idle', yaw: PI, end: () => { S.stash++; drawFill(slots.sleep); if (!S.tips.stash) { S.tips.stash = 1; think(`It hid something in its bed. It thinks I did not see. <b>Tap the ${lvl('sleep') > 1 ? 'bed' : 'sponge'}.</b>`, 1); } } }); } }); },
  mess(a) { const p = a.h.pos; G0.crumbs = []; for (let i = 0; i < 5; i++) { const q = a.randomSpot(), c = cube(pick([C.orange, C.sun, C.sage]), .2, q[0], .1, q[1]); c.userData.crumb = c; W.scene.add(c); G0.crumbs.push(c); } a.go(p.x, p.z, { pose: 'sweep', you: 1, dur: 22, kind: 'quirk', id: 'sweep', yaw: 0, words: ['YOU', 'WHAT', 'THIS'] }); think(`There are crumbs, and it is pointing the broom at ME. I think I have chores. <b>Tap the crumbs.</b>`, 1); },
  esc() { if (!startBreakout()) S.ev = 8; }
};
function takeGift() { const a = agents[0], g = [['a drawing of me. I have too many arms in it. Perfect.', 22], ['one single button, polished.', 18], ['a paper hat. It fits my smallest finger.', 24], ['a cube it had been saving.', 20], ['a very small medal that says "OK OWNER".', 30]], x = pick(g); a.endTask(); a.go(a.h.pos.x, a.h.pos.z, { pose: 'cheer', you: 1, dur: 2, kind: 'idle', yaw: 0 }); W.confetti(headPos(a), 16); coins(x[1], headPos(a)); trust(2.5); think(`It gave me ${x[0]}`, 1); AL.feel('joy', 3.5); Snd.good(); }
function stashCard() {
  const n = S.stash; card(`${pic('food1')}<h2>A secret snack pile</h2><p>${n} hidden ${n > 1 ? 'cubes' : 'cube'}. ${esc(S.name)} is standing very still and not breathing.</p>`, [
    ['Take it back', () => { S.stash = 0; drawFill(slots.sleep); trust(-4); coins(8); agents[0].h.expr = 'angry'; after(5, () => agents[0].h.expr = null); agents[0].say(['NO', 'MY', 'FOOD']); think('Rules are rules. It is not looking at me now. It is not looking at me very loudly.', 1); }],
    ['Add one more', () => { S.stash = 0; drawFill(slots.sleep); trust(6); hud(); agents[0].say(['WHAT']); after(2, () => agents[0].say(['YOU', 'GOOD'])); W.puff('heart', headPos(agents[0]), { s: .4 }); think('I put an extra one in and tucked the blanket back. It found it later. It looked at me for a long time.', 1); }, 'go'],
    ['Pretend I saw nothing', () => { trust(2); think('I looked at the ceiling. It breathed out.', 1); }]]);
}
/* ================= breakouts ================= */
let BO = null; const secL = m => S.sec[D.breakouts[m].sec] || 0, skill = m => S.skill[m] || 1, open = m => S.dmg.some(d => d.m === m), held = m => !open(m) && secL(m) >= skill(m), tell = (t, a) => t.replace(/\{n\}/g, nameOf(a));
function pickWay(a, pair, not) {
  const ks = Object.keys(D.breakouts).filter(k => !(not || []).includes(k) && !!D.breakouts[k].pair === !!pair && (!D.breakouts[k].needs || live(D.breakouts[k].needs)) && (k !== 'dig' || S.solved.length > 3) && !(k === 'bounce' && BO && BO.run.some(r => r.m === 'bounce' && r.st === 'work'))), w = ks.map(k => (open(k) ? 6 : held(k) ? .8 : 3) * (S.lastWay === k ? .3 : 1)); let x = Math.random() * w.reduce((p, q) => p + q, 0); for (let i = 0; i < ks.length; i++) if ((x -= w[i]) <= 0) return ks[i]; return ks[0];
}
const startBreakout = force => Plot.start(force);
function launch(who, team, x9, m9) { // x9, m9: a chosen spot, and a way out that is already open
  const F = FRONTS().filter(f => f.z === W.frontZ), site = not => { let x, n = 0; do { const f = pick(F); x = f.x + rnd(-1.7, 1.7); } while (not !== undefined && abs(x - not) < 1.9 && n++ < 30); return x; }; let x0; const m0 = m9 || (team ? (Math.random() < .5 && who.length === 2 ? 'boost' : pickWay(who[0])) : null), used = [];
  who.forEach((a, i) => {
    const m = m0 || pickWay(a, 0, used), B = D.breakouts[m], ex = S.dmg.find(d => d.m === m); let x = team && i ? x0 + (m === 'boost' ? .12 : .95) * (x0 > W.cx ? -1 : 1) : ex ? ex.x : x9 !== undefined && !i ? x9 : site(x0); used.push(m); if (!i || !team) x0 = x; const z = m === 'dig' ? (ex ? ex.z : W.frontZ - 1.35) - .55 : W.frontZ - .5, R = { a, m, x, st: 'work' }; BO.run.push(R); a.h.expr = null;
    const o = { pose: m === 'boost' ? (i ? 'climb' : 'hoist') : B.work, dur: ex ? 1.6 : B.d, kind: 'break', id: m, tip: 1, yaw: 0, end: () => breach(R) }; if (m === 'bounce') { a.use('tramp', Object.assign(o, { pose: 'bounce' })); } else a.go(x, z, o); if (!i) a.say(['BIG', 'HAND', 'NO'], 2);
  }); S.lastWay = BO.run[0].m;
}
function breach(R) {
  const a = R.a, m = R.m, B = D.breakouts[m]; if (!BO) return; a.exit = null; const first = BO.run.find(q => q.m === m) === R;
  if (held(m)) { // your security worked
    R.st = 'done'; a.mode = 'show'; a.h.pos.y = m === 'dig' || m === 'saw' ? 0 : .9; const p = a.h.pos, dropY = { v: 0 }, f = dt => { dropY.v -= 11 * dt; p.y = Math.max(0, p.y + dropY.v * dt); if (p.y <= 0) { ticks.delete(f); a.h.bump(-2.5); dust(p); Snd.place(); a.h.set('slump'); after(2.2, () => { a.mode = 'free'; a.rest = .5; }); } }; a.h.set('scared'); if (m === 'bounce') [0, .1, .2, .3].forEach(k => Snd.tone(1200 + k * 900, .5, { v: .07, delay: k })); ticks.add(f);
    if (first) { cnt('foil'); S.cnt.foil = cnt('foil') + 1; S.foiled[m] = (S.foiled[m] || 0) + 1; coins(14, headPos(a)); think(`Foiled! ${tell(B.foil, a)}`); if (S.foiled[m] >= 2 && skill(m) < 3) { S.foiled[m] = 0; S.skill[m] = skill(m) + 1; think(`They are getting better at this. I may need stronger ${D.security.find(q => q.id === B.sec).n.toLowerCase()}.`); } } return;
  }
  if (BO.dec) Plot.follow(R); if (first) { if (!G0.modal || !BO.said) think(tell(B.out, a), BO.said ? 0 : 1); BO.said = 1; } const p = a.h.pos, dx = m === 'dig' ? 1.1 : 0, hole = m === 'dig' ? (S.dmg.find(d => d.m === 'dig') || { x: R.x, z: W.frontZ - 1.35 }) : null;
  if (B.fix && !open(m)) addDamage(m, hole ? hole.x : R.x, hole ? hole.z : W.frontZ); a.mode = 'esc'; a.esc = { ph: 0, t: 0, m, from: p.clone(), hole, to: V3(clamp(m === 'dig' ? hole.x + dx : p.x + rnd(-.3, .3), W.cx - 6, W.cx + 6), TY, W.frontZ + (m === 'bounce' ? 2 : 1.25)), stun: 0, w: null }; R.st = 'out'; Snd.boop();
}
function foil(a) { // you looked at them, or poked them, while they were at it
  const R = BO && BO.run.find(q => q.a === a && (q.st === 'work' || q.st === 'wait')); if (!R) return; const early = R.st === 'wait'; R.st = 'done'; if (BO.dec && !BO.dec.bust && BO.dec.a !== a) after(.8, () => { if (BO && BO.dec) think(`${nameOf(BO.dec.a)} stopped in the middle of the performance. The moment has passed.`); }); a.endTask(); a.exit = null; a.h.pos.y = 0; const [x, z] = pathTo(a.h.pos.x, a.h.pos.z, a.h.pos.x, a.h.pos.z).pop(); a.h.pos.x = x; a.h.pos.z = z; a.mode = 'show'; a.turnTo = toAlien(a.h.pos, 1.1); a.h.set('innocent'); a.say(['WHAT'], 2.4); coins(12, headPos(a)); AL.feel('flat', 3); Snd.good(); think(early ? pick([`${nameOf(a)} was standing by the wall for no reason at all. ${nameOf(a)} said so. Twice.`, `${nameOf(a)} was waiting for something. I do not know what. Now it is not waiting anymore.`]) : pick([`Caught ${nameOf(a)} in the act! It is whistling. It does not normally whistle.`, `${nameOf(a)} saw me looking and became VERY interested in the ceiling.`, `I saw that, ${nameOf(a)}.`]), 1); after(3, () => { a.turnTo = undefined; a.mode = 'free'; a.rest = .4; });
}
function tickBreak(dt) {
  if (crew().length > 1) S.bo -= dt; else S.bo = Math.max(S.bo, 90); if (!BO) { const free = !(W.big && G0.view !== 'table') && !G0.mini && W.night < .3 && S.solved.length > 2 && !G0.table && !(press && press.drag); if (!free) { G0.menuT = 0; return; } G0.menuT = G0.modal === 1 ? (G0.menuT || 0) + dt : 0; if ((G0.menuT > 2 && S.bo < 80) || (S.bo < 0 && !G0.modal && !G0.watch)) { if (!startBreakout()) S.bo = Math.max(S.bo, 6); } return; }
  Plot.tick(dt); if (!BO) return;
  if (BO.plan) { BO.pt = (BO.pt || 0) + dt; if (BO.pt > 45) { Plot.clear(); BO = null; } return; }
  BO.run.forEach(r => { if (r.st === 'work' && !(r.a.task && r.a.task.kind === 'break') || r.st === 'wait' && !(r.a.task && r.a.task.kind === 'lurk')) r.st = 'done'; });
  if (BO.run.length > 1 && BO.run[0].m === 'boost') { // one on the other's shoulders
    const [b, t] = BO.run, w = b.st === 'work' && t.st === 'work'; if (w) { const T0 = b.a.task, T1 = t.a.task; if (T0.started && T1.started) { const k = BO.up = Math.min(1, (BO.up || 0) + dt * 1.6), p = b.a.h.pos, q = t.a.h.pos; q.x = lerp(q.x, p.x, Math.min(1, k * k)); q.z = lerp(q.z, p.z + .03, Math.min(1, k * k)); q.y = ss(0, 1, k) * 1.22 + sin(BO.t2 = (BO.t2 || 0) + dt * 5) * .015; } else { if (T0.started) T0.t = 0; if (T1.started) T1.t = 0; } } else if (b.st === 'work' || t.st === 'work') { const o = b.st === 'work' ? b : t; if ((o === b ? t : b).st === 'done') { o.st = 'done'; o.a.endTask(); o.a.exit = null; o.a.mode = 'fall'; o.a.vy = 0; o.a.drop = 0; } } }
  const outs = BO.run.filter(r => r.st === 'out'), work = BO.run.some(r => r.st === 'work');
  if (outs.length && !BO.chase && !G0.modal && outs.some(r => r.a.esc && r.a.esc.ph === 1)) { BO.chase = 1; if (G0.watch) stopWatch(); Lure.free(); G0.eye = null; G0.mini = 'esc'; G0.table = 0; G0.focus = { o: V3(W.cx + clamp(outs[0].a.h.pos.x - W.cx, -2.4, 2.4) * .5, 0, W.frontZ + 1.6), d: W.cam.aspect < .8 ? 21 : 15 }; goalNow = ''; $('#timer').classList.add('on'); AL.feel('oh', 3); Snd.bad(); }
  if (BO.chase) { if (!G0.modal) BO.t += dt; const g = outs.length > 2 ? '<b>They ALL got out!</b> Tap just ahead of them.' : outs.length > 1 ? '<b>They BOTH got out!</b> Tap just ahead of them.' : outs.length ? `<b>${nameOf(outs[0].a)} got out!</b> Tap just ahead of it.` : 'Keep an eye out...'; if (g !== goalNow) $('#goal').innerHTML = goalNow = g; $('#timer b').style.width = 100 * (1 - BO.t / BO.T) + '%'; if (BO.t > BO.T) { outs.forEach(r => { BO.lost++; bringBack(r, false); }); BO.run.forEach(r => { if (r.st === 'work') { r.st = 'done'; r.a.endTask(); } }); } }
  if (!Plot.busy()) endBreakout();
}
function endBreakout() {
  Plot.clear(); const b = BO; BO = null; if (b.chase) { G0.mini = null; $('#timer').classList.remove('on'); G0.focus = null; if (b.lost) { const n = Math.min(S.coins, 10 * b.lost); S.coins -= n; think(b.lost > 1 ? `They toured my whole desk, ate ${n} zibs worth of cookie, and strolled back in.` : `It ate ${n} zibs worth of my cookie and strolled back in.`, 1); } else { think(b.got > 2 ? 'All of them, in two hands. They took a vote and agreed that it was close.' : b.got > 1 ? 'Got them both. They high-fived. In my hand.' : pick(['Got you. The outside is mostly desk. You would not like it.', 'Back in you go. That was the most fun I have had all week.', 'It was three steps from the mug. THREE.']), 1); AL.feel('joy', 3); } }
  if (S.dmg.length && !S.tips.fix) { S.tips.fix = 1; think(`They left damage. I should <b>tap Fix</b>, or they will use the same way out again.`); think(`${icon('home')} The Habitat menu has security too. Taller walls, for a start.`); } goalNow = ''; goal(); store.set();
}
function cancelBreakout() { if (!BO) return; Plot.clear(); BO.run.forEach(r => { if (r.st !== 'done') { r.a.endTask(); r.a.exit = null; if (r.a.mode === 'esc') { const p = pathTo(0, 1, W.cx, W.frontZ - 1.5).pop(); r.a.h.pos.set(p[0], 0, p[1]); r.a.mode = 'free'; r.a.rest = 1; } } }); if (BO.chase) { G0.mini = null; G0.focus = null; $('#timer').classList.remove('on'); } BO = null; if (G0.chute) G0.chute.visible = false; }
function escTick(a, dt) {
  const e = a.esc, p = a.h.pos, h = a.h; e.t += dt; if (!BO) { a.mode = 'free'; return; }
  if (e.ph === 0) {
    const D1 = { dig: 1.9, saw: 1.3, bounce: 1.9 }[e.m] || .95, u = Math.min(1, e.t / D1); a.turn(0, dt, 10);
    if (e.m === 'dig') { if (u < .45) { const k = u / .45; p.x = lerp(e.from.x, e.hole.x, Math.min(1, k * 2)); p.z = lerp(e.from.z, e.hole.z, Math.min(1, k * 2)); p.y = -ss(.4, 1, k) * 1.7; h.set('scared'); } else { p.x = e.to.x; p.z = e.to.z; p.y = lerp(-1.8, TY, ss(.55, 1, u)); h.set('climb'); } if (u > .5 && u < .55) dust(e.to); }
    else if (e.m === 'saw') { p.lerpVectors(e.from, e.to, u); p.y = lerp(0, TY, u); h.wp += dt * 9; h.set('sneak'); }
    else if (e.m === 'bounce') { p.lerpVectors(e.from, e.to, u); p.y = lerp(e.from.y, TY, u) + 4 * u * (1 - u) * 2.7; h.set('paraglide'); if (!G0.chute) { const c = G0.chute = new T.Group(); c.add(mesh(geo('chu', () => new T.SphereGeometry(.72, 14, 7, 0, 6.29, 0, 1.25)), M(C.white, { side: 2 }), 0, 0, 0)); [[-.6, 0], [.6, 0], [0, .6], [0, -.6]].forEach(k => c.add(noCast(rot(cyl(.01, .01, .95, C.ink, k[0] * .6, -.2, k[1] * .6, 4), k[1] * .8, 0, -k[0] * .8)))); W.scene.add(c); } G0.chute.visible = u < .98; G0.chute.position.set(p.x, p.y + 1.95, p.z); G0.chute.rotation.z = sin(e.t * 2.4) * .12; }
    else { p.lerpVectors(e.from, e.to, u); p.y = lerp(e.from.y, TY, u) + sin(u * PI) * ((W.fenceH || .6) + .95); h.set('climb'); }
    if (u >= 1) { e.ph = 1; e.t = 0; h.bump(-2); dust(p); if (G0.chute) G0.chute.visible = false; } return;
  }
  const X = W.cam.aspect < .8 ? 2.7 : 5, chase = BO.chase; if (!chase && !e.w) e.w = [W.cx + rnd(-X, X) * .6, W.frontZ + rnd(1.2, 2.6)];
  if (e.stun > 0) { e.stun -= dt; h.set(chase ? 'scared' : 'innocent'); } else {
    if (!e.w || Math.hypot(e.w[0] - p.x, e.w[1] - p.z) < .25) { e.w = [W.cx + rnd(-X, X), W.frontZ + rnd(.8, 3.6)]; if (Math.random() < (chase ? .25 : .9)) e.stun = chase ? .45 : 1.6; } const dx = e.w[0] - p.x, dz = e.w[1] - p.z, d = Math.hypot(dx, dz) || 1, v = (chase ? 2.5 + Math.min(1, S.rooms * .11) - (BO.run.length > 1 ? .35 : 0) : 1) * dt; p.x += dx / d * v; p.z += dz / d * v;
    Object.values(slots).forEach(o => { if (!o.out) return; const ox = p.x - o.x, oz = p.z - o.z, m = Math.max(o.def.f[0], o.def.f[1]) / 2 + .3, l = Math.hypot(ox, oz) || 1; if (l < m) { p.x = o.x + ox / l * m; p.z = o.z + oz / l * m; if (Math.random() < .1) e.w = null; } }); a.turn(Math.atan2(dx, dz), dt, 14); h.set(chase ? 'run' : 'sneak'); h.wp += v / (chase ? 1.35 : .9) * PI * 2; if (chase && Math.random() < dt * 7) W.puff('dust', V3(p.x, p.y + .05, p.z), { s: .15, l: .5, v: V3(0, .3, 0), gr: 1.2 });
  }
}
function escTap(pt) {
  const h = freeHand(pt.x).busy ? AL.hands.find(q => !q.busy) : freeHand(pt.x); if (!h || !BO) return; h.grip = 0; handSeq(h, [{ to: V3(pt.x, .15, pt.z), d: .26, spd: 22, grip: .4 }, { d: .3, fn: () => { Snd.slam(); if (!BO) return; const near = (a, q) => Math.hypot(a.h.pos.x - pt.x, a.h.pos.z - pt.z) < q, w = BO.run.find(r => r.st === 'work' && near(r.a, 1)); if (w) return foil(w.a); const r = BO.run.filter(r => r.st === 'out' && r.a.esc.ph === 1 && near(r.a, 1.05))[0]; if (r) { BO.got++; coins(20, headPos(r.a)); trust(1, r.a); mission('catch', r.a); bringBack(r, true); } else BO.run.forEach(r => { if (r.st === 'out' && r.a.esc.ph === 1) { const p = r.a.h.pos; if (Math.hypot(p.x - pt.x, p.z - pt.z) < 2.6) r.a.esc.w = [clamp(p.x * 2 - pt.x, W.cx - 4, W.cx + 4), clamp(p.z * 2 - pt.z, W.frontZ + .7, W.frontZ + 3.6)]; } }); } }]);
}
function bringBack(r, got) {
  const a = r.a; log(a.def.id, 'escape'); r.st = 'done'; a.mode = 'show'; a.h.set(got ? 'dangle' : 'climb'); const tx = clamp(a.h.pos.x, W.minX + .6, W.maxX - .6), fz = FRONTS().filter(f => abs(f.x - tx) <= HALF + .1).map(f => f.z), p = pathTo(W.cx, 1, tx, (fz.length ? Math.max(...fz) : W.frontZ) - 1.6).pop(), f = a.h.pos.clone(), h = got ? freeHand(f.x) : null; let u = 0;
  const step = dt => { u += dt / 1.3; const k = Math.min(1, u); a.h.pos.set(lerp(f.x, p[0], k), lerp(f.y, 0, k) + sin(k * PI) * (2.2 + (W.fenceH || 0)), lerp(f.z, p[1], k)); if (h) { h.busy = 1; h.grip = 1; h.tgt.copy(a.h.pos).add(V3(0, 1.3, 0)); h.pos.copy(h.tgt); h.vel.set(0, 0, 0); } if (k >= 1) { if (h) h.busy = null; ticks.delete(step); a.mode = 'free'; a.rest = 1; a.h.pos.y = 0; a.h.bump(-2); dust(a.h.pos); } }; ticks.add(step);
}
/* damage and repairs */
function addDamage(m, x, z) { const d = { m, x, z }; S.dmg.push(d); drawDamage(d); store.set(); }
const FIXC = 8, dmgV = new Map();
function drawDamage(d) { const g = W.damage(d.m, d.x, d.z), t = el('button', 'tag-price fix', `${icon('wrench')}Fix ${FIXC}`); t.setAttribute('aria-label', `Repair the damage for ${FIXC} zibs`); t.onclick = () => { if (G0.mode === 'play' && !G0.modal && !G0.mini) repair(d); }; $('#world').append(t); dmgV.set(d, { g, t }); }
function wipeDamage() { dmgV.forEach(v => { W.scene.remove(v.g); unbake(v.g); v.t.remove(); }); dmgV.clear(); }
function clearDamage(d) { const v = dmgV.get(d); if (v) { W.scene.remove(v.g); unbake(v.g); v.t.remove(); dmgV.delete(d); } S.dmg = S.dmg.filter(q => q !== d); }
function repair(d) {
  if (d.busy) return; if (S.coins < FIXC) return think(`Tape costs ${FIXC} zibs. I should watch them a bit more first.`, 1); if (all().some(a => a.task && a.task.kind === 'break' && a.task.id === d.m)) return think('Not while they are IN it.', 1); d.busy = 1; S.coins -= FIXC; hud(); const h = freeHand(d.x), p = V3(d.x, .7, d.m === 'dig' ? d.z : W.frontZ);
  const tap = k => ({ to: V3(p.x + k, .55, p.z), d: .2, spd: 14, fn: () => { Snd.knock(); W.puff('dust', V3(p.x + k, .4, p.z + .2), { s: .25, l: .5, gr: 1 }); } }); handSeq(h, [{ to: V3(p.x, 2, p.z), d: .4, grip: .8 }, tap(-.3), { to: V3(p.x, 1.3, p.z), d: .14 }, tap(.3), { to: V3(p.x, 1.3, p.z), d: .14 }, tap(0), { fn: () => { clearDamage(d); Snd.good(); W.puff('star', V3(p.x, 1, p.z), { s: .4 }); store.set(); if (!S.dmg.length) think(pick(['Good as new. Somebody inside sighed.', 'Fixed. They watched me do it. They were taking notes.']), 1); }, d: .2 }]);
}
/* ================= missions ================= */
const visitor = a => !!(a.guest && a.guest.visit), pairOf = a => { const t = a && a.task, D0 = t && (t.duo || t.duet); return D0 ? all().find(q => q !== a && q.task && (q.task.duo === D0 || q.task.duet === D0)) || null : null; }; // whoever somebody is busy with right now, whoever that is
const msOf = a => { if (a.guest) { const g = a.guest; if (!g.ms) g.ms = { i: 0, c: 0, v: 2 }; if (!g.ms.v) { g.ms.v = 2; if (g.ms.i >= (D.missions[a.def.id] || D.missions.kit).findIndex(q => q.k === 'duo')) g.ms.i++; } return g.ms; } const k = a.main ? 0 : 1; return S.ms[k] || (S.ms[k] = { i: 0, c: 0 }); }, mList = a => D.missions[a.def.id] || D.missions.kit, mNow = a => { const m = msOf(a), L = mList(a); return m.i < L.length ? L[m.i] : (F => F[(m.i - L.length + (a.main ? 0 : 1)) % F.length])(D.favors); };
const mCount = a => { const q = mNow(a); return q.k === 'petown' ? Math.min(1, petsOf(a.def.id).length) : q.k === 'petlove' ? (petsOf(a.def.id).some(p => petTaste(a.def.id, p.k) === 3) ? 1 : 0) : q.k === 'own' ? (ownsAnywhere(q.id) ? 1 : 0) : q.k === 'trust' ? Math.floor(trOf(a)) : q.k === 'love' ? lovedN(a) : q.k === 'dress' ? (S.wear && S.wear[a.def.id] ? 1 : 0) : q.k === 'habit' ? (know(a.def).habit ? 1 : 0) : q.k === 'trick' ? learned(a).length : q.k === 'show' ? (S.ribbons && S.ribbons[a.def.id] ? 1 : 0) : msOf(a).c; };
const wantsPair = a => !visitor(a) && (S.friend || a.guest) && mNow(a).k === 'duo';
function mission(k, a, id) { if (!a || visitor(a) || (!S.friend && !a.guest)) return; const q = mNow(a); if (q.k !== k || (q.id && q.id !== id)) return; msOf(a).c++; checkMissions(); }
function checkMissions() { if (G0.modal === 2) return; all().forEach(a => { if (visitor(a) || !a.guest && (!S.friend || agents.length < 2)) return; const q = mNow(a); if (mCount(a) < q.n) return; const m = msOf(a); m.i++; m.c = 0; coins(q.z, headPos(a)); W.confetti(headPos(a), 22); Snd.big(); think(`Mission done for ${nameOf(a)}! <b>+${q.z}</b> zibs. Next: ${tell(mNow(a).t, a)}.`, 1); trust(3, a); store.set(); }); missionChip(); }
function missionChip() { const c = $('#b-mission'); const a = petOf(); c.hidden = !a || a.off || visitor(a) || (!a.guest && (!S.friend || !agents[1])); if (c.hidden) return; const q = mNow(a), h = `${icon('star')}<span>${tell(q.t, a)}</span><b>${Math.min(q.n, mCount(a))}/${q.n}</b>`; if (c._h !== h) c.innerHTML = c._h = h; }
function openMissions() {
  sheet('Missions', b => { b.append(el('p', 'lead', guests.length ? 'Everyone in this room wants something.' : 'They are both my pets now. Each of them wants something.')); all().forEach(a => { if (visitor(a) || !a.guest && !S.friend) return; const m = msOf(a), L = mList(a), q = mNow(a), n = Math.min(q.n, mCount(a)); b.append(el('h3', '', `${nameOf(a)} <i>${a.def.trait}</i>`)); L.forEach((x, i) => { if (i < m.i) b.append(el('div', 'ms done', `${icon('check')}<span>${tell(x.t, a)}</span>`)); }); b.append(el('div', 'ms now', `${icon('star')}<span><b>${tell(q.t, a)}</b><i class="bar"><b style="width:${100 * n / q.n}%"></b></i></span><em>${n}/${q.n}</em><em class="z">${price(q.z)}</em>`)); const left = L.length - m.i - 1; if (left > 0) b.append(el('p', 'dim', `${left} more after this.`)); }); });
}
const ticks = new Set();
/* bath time */
function startBath() {
  const a = Needs.bather(), s = slots.clean; if (!live('clean') || !a || a.mode !== 'free' || G0.watch) return; if (mOf(a).clean > 85) return think(crew().length > 1 ? 'They are all so clean that they squeak.' : 'It is already so clean it squeaks.', 1); if (crew().length > 1) think(`${nameOf(a)} is the muddiest. In you go.`, 1); G0.sel = Math.max(0, all().indexOf(a)); a.use('clean', { dur: 890, kind: 'bath', start: () => { a.h.root.updateMatrixWorld(true); const b = G0.bath = { a, blobs: [], t: 0 }; const spots = [[a.h.H, .1, .12, .235], [a.h.H, -.17, -.06, .2], [a.h.H, .2, -.02, .16], [a.h.H, 0, .26, .12], [a.h.J.torso, .1, .3, .2], [a.h.J.torso, -.11, .22, .21], [a.h.J.torso, .02, .4, .17], [a.h.J.la, 0, -.06, .09], [a.h.J.ra, 0, -.06, .09]]; spots.forEach(q => { const m = noCast(sph(.062, SM(0x7a5b42), q[1], q[2], q[3], 1.25, .95, .5, 8)); m.userData.hp = 1; q[0].add(m); b.blobs.push(m); }); G0.mini = 'bath'; G0.focus = { o: V3(s.x, .5, s.z), d: 6.2 }; $('#goal').innerHTML = '<b>Bath time!</b> Rub the mud off.'; goalNow = ''; $('#timer').classList.add('on'); } });
}
function bathRub(x, y, mv) { const b = G0.bath; if (!b) return; const v = V3(0, 0, 0), h = freeHand(b.a.h.pos.x); h.busy = 1; h.grip = .5; const w = rayPlane(x, y, .9); if (w) { h.tgt.set(w.x + h.s * .5, 1.15, w.z - .25); h.spd = 16; } let hit = 0; b.blobs.forEach(m => { if (!m.parent) return; m.getWorldPosition(v); const q = project(v); if (Math.hypot(q[0] - x, q[1] - y) < Math.max(46, innerHeight * .055)) { m.userData.hp -= mv / 210; hit = 1; m.scale.setScalar(.062 * Math.max(.3, m.userData.hp)); if (m.userData.hp <= 0) { m.parent.remove(m); Snd.squish(); for (let i = 0; i < 5; i++) W.puff('bubble', v.clone().add(V3(rnd(-.2, .2), rnd(0, .3), .1)), { s: rnd(.1, .26), l: 1.6, w: .6 }); } } }); if (hit && Math.random() < .2) { Snd.splash(); W.puff('bubble', V3(b.a.h.pos.x + rnd(-.5, .5), 1, b.a.h.pos.z + .4), { s: rnd(.1, .2) }); } const left = b.blobs.filter(m => m.parent).length; $('#timer b').style.width = 100 * (1 - left / b.blobs.length) + '%'; if (!left) endBath(); }
function endBath() { const b = G0.bath, a = b.a; G0.bath = null; G0.mini = null; $('#timer').classList.remove('on'); AL.hands.forEach(h => h.busy = null); mOf(a).clean = 100; a.endTask(); a.h.pos.y = 0; a.go(a.h.pos.x, a.h.pos.z, { pose: 'cheer', you: 1, dur: 2.5, kind: 'idle', yaw: 0 }); G0.focus = null; coins(15, headPos(a)); trust(3); Snd.good(); think(pick(['Squeaky. Actually squeaky. I tested.', 'It fluffed up like a dandelion.', 'The water is a new color now.']), 1); goal(); }

/* ================= friend and ending ================= */
function adoptFriend() { const a = agents[0]; if (S.friend || a.mode !== 'free' || W.night > .6) return think('It is asleep or busy. I will do this in a moment.', 1); a.endTask(); friendArrives(S.mystery && S.mystery.id === 'friend' ? S.mystery : { id: 'friend', clues: 3, tried: [] }); }
function friendArrives(my) { if (S.mystery && S.mystery.id === 'friend') S.mystery = null; S.lonely = null; S.wait = 999; chooseHuman('friend', (def, name) => { S.friend = { def, name, trust: 6 }; S.ms = {}; S.bo = 130; const n = need('friend'); addFriend(); if (!BEDS.some(k => S.decor[k])) { const m = D.items.matchbox, b = S.items.sleep && !S.items.sleep.out ? S.items.sleep : { x: 0, z: 1 }, p = findSpot(m, b.x + 1.6, b.z); if (p) { S.decor.matchbox = { x: p[0], z: p[1] }; spawn('matchbox', 'matchbox', p[0], p[1]); rebuildGrid(); } } store.set(); after(.6, () => solve(n, my)); after(2, () => { think(`${esc(name)} got a matchbox to sleep in. They are staring at each other.`); think(`They each have <b>missions</b> now. Tap a name up top to switch between them.`); if (agents[0].mode === 'free') startDuo('five'); Party.human(name, def, agents[1]); }); S.endT = 45; }); }
function addFriend() { const f = new Agent(D.humans.find(h => h.id === S.friend.def), S.friend.name, false); const p = pathTo(0, 1, 1, 1.4).pop(); f.h.pos.set(p[0], 0, p[1]); agents[1] = f; }
function tickEnd(dt) { if (BO || (W.big && G0.view !== 'table') || S.ended || !S.friend || !D.needs.every(n => has(n.id)) || G0.modal || W.night > .3 || agents[0].mode !== 'free') return; S.endT = (S.endT === undefined ? 20 : S.endT) - dt; if (S.endT > 0) return; S.ended = true; ending(); }
function ending() {
  const a = agents[0], b = agents[1], nm = esc(S.name), f = esc(S.friend.name); a.go(rc(0).x - .5, 1.5, { pose: 'wave', you: 1, dur: 60, kind: 'idle', yaw: 0 }); b.go(rc(0).x + .5, 1.5, { pose: 'wave', you: 1, dur: 60, kind: 'idle', yaw: 0 }); G0.focus = { o: V3(0, .6, 1.5), d: 11 };
  after(3.5, () => card(`<div class="eyebrow">They are holding up a sign</div><div class="sign">WE CAN UNDERSTAND YOU TOO.<br>WE LEARNED BY WATCHING.</div><p>All this time I was keeping a guide to humans, ${nm} and ${f} were keeping a guide to me. It says I hum when I am happy. It says I run on snacks and must be refilled. The last page says:</p><div class="sign small">IT THINKS IT IS THE OWNER. DO NOT TELL IT.</div><p>The lid has been open since Tuesday. Nobody left.</p>`, [
    ['Offer them a ride home', () => card(`<h2>The small blue one</h2><p>I built a ship out of the old cardboard box. It seemed right. I packed cubes, one sock, and the marble. They waved until I could not see them.</p><p>Nine days later there was a knock on the box.</p><div class="sign small">EARTH IS FINE. YOUR SNACKS ARE BETTER. ALSO WE MISSED YOU.</div>`, [['Put the kettle on', finale, 'go']])],
    ['Ask them to stay', () => card(`<h2>They already had</h2><p>${nm} patted my finger, the way I pat its head. Then ${f} handed me a broom.</p><p>I have so many chores now. I have never been happier.</p>`, [['Pick up the broom', finale, 'go']]), 'go']]));
}
function finale() { W.confetti(V3(0, 2, 1.5), 70); Snd.big(); agents.forEach(a => { a.endTask(); a.go(a.h.pos.x, a.h.pos.z, { pose: 'dance', dur: 9, kind: 'idle', yaw: 0 }); }); G0.focus = null; coins(200); trust(20); after(3, () => card(`<div class="logo sm">${LOGO}</div><p>Day ${S.day}. Habits spotted: ${S.quirks.length} of ${D.quirks.length}.</p><p>That is the end of the guide. It is not the end of them.</p><p class="dim">There is always more to build.</p>`, [['Keep playing', null, 'go']])); store.set(); hud(); }

/* ================= touch ================= */
const ray = new T.Raycaster(), v2 = new T.Vector2();
const project = v => { const p = v.clone().project(W.cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight, p.z]; };
const headPos = a => V3(a.h.pos.x, a.h.pos.y + (a.h.pose.includes('leep') ? .7 : 1.65), a.h.pos.z);
function rayPlane(x, y, h = 0) { v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(v2, W.cam); const o = ray.ray.origin, d = ray.ray.direction, t = (h - o.y) / d.y; return t > 0 ? V3(o.x + d.x * t, h, o.z + d.z * t) : null; }
function hitAt(x, y) {
  { const c = Pets.hit(x, y); if (c) return { pet: c }; }
  for (const a of all()) { if (!a.h.root.visible) continue; const b = project(V3(a.h.pos.x, a.h.pos.y + .8, a.h.pos.z)), t = project(V3(a.h.pos.x, a.h.pos.y + 1.6, a.h.pos.z)), r = Math.max(26, Math.hypot(b[0] - t[0], b[1] - t[1]) * 1.05); if (Math.hypot(b[0] - x, b[1] - y) < r) return { human: a }; }
  v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(v2, W.cam); if (G0.crumbs) for (const c of G0.crumbs) { const q = project(c.position); if (Math.hypot(q[0] - x, q[1] - y) < 34) return { crumb: c }; }
  const o = ray.intersectObjects(Object.values(slots).map(s => s.g), true)[0], rd = Park.hit(x, y); if (rd && (!o || rd.dist < o.distance)) return { ride: rd.ride }; if (o) return { slot: slots[o.object.userData.slot] }; return {};
}
const ptr = new Map(); let press = null, pinch = 0;
function down(e) {
  if (G0.walk) return Walk.tap(e.clientX, e.clientY);
  Snd.start(); if (G0.mode !== 'play' || G0.modal) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); try { e.target.setPointerCapture(e.pointerId); } catch (x) { }
  if (ptr.size === 2) { const p = [...ptr.values()]; pinch = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (press && press.drag && press.drag.s) return Turn.go(press.drag.s); if (press && press.drag) dropIt(); if (G0.wdrag) { G0.wdrag = null; layCells(); } press = null; return; }
  const x = e.clientX, y = e.clientY; if (G0.view === 'wall') { if (!G0.up) press = { x, y, t: 0, moved: 0, wi: wallHit(x, y) }; return; } if (G0.mini === 'esc') { const w = rayPlane(x, y, 0); if (w) escTap(w); return; } if (G0.mini === 'lure') return Lure.poke(x, y); if (G0.mini === 'bath') { press = { x, y, bath: 1 }; return; } if (G0.mini) return;
  press = { x, y, lx: x, ly: y, t: 0, hit: hitAt(x, y), moved: 0 };
}
function move(e) {
  if (!ptr.has(e.pointerId)) return; const old = ptr.get(e.pointerId), x = e.clientX, y = e.clientY; ptr.set(e.pointerId, [x, y]);
  if (ptr.size === 2) { const p = [...ptr.values()], d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (pinch) zoom(pinch / d); pinch = d; return; }
  if (!press) return; if (press.bath) return bathRub(x, y, Math.hypot(x - old[0], y - old[1])); press.moved += Math.hypot(x - old[0], y - old[1]); if (G0.photo) { if (press.moved > 9) { press.pan = 1; Photo.turn(x - old[0], y - old[1]); } return; } if (G0.view === 'wall') return wallMove(x, y, old[0], old[1]); if (G0.view === 'in') { if (press.moved > 9) { press.pan = 1; cam.ox = clamp((cam.ox || cam.x) - (x - old[0]) * .024 * cam.z, -5, 5) || .001; } return; }
  if (press.drag) { press.lx = x; press.ly = y; press.speed = Math.hypot(x - old[0], y - old[1]); return; }
  if (press.moved > 9) { if (G0.table) { G0.table = 0; cam.ox = cam.x - W.cx; cam.oz = cam.zz - W.cz; } press.pan = 1; G0.panT = clock; G0.eye = null; const a = rayPlane(old[0], old[1]), b = rayPlane(x, y); if (a && b) { cam.ox = clamp(cam.ox + clamp(a.x - b.x, -3, 3), Math.min(-7, xlo() - W.cx + 1.5), Math.max(7, xhi() - W.cx - 1.5)); cam.oz = clamp(cam.oz + clamp(a.z - b.z, -3, 3), -6, 9); } }
}
function up(e) { ptr.delete(e.pointerId); pinch = 0; const p = press; press = null; if (!p || p.bath) return; if (G0.view === 'wall') return wallUp(p); if (p.drag) { press = p; const wasS = p.drag.s; dropIt(); press = null; if (wasS) { cam.tx = wasS.x; G0.table = wasS.out ? 1 : 0; } return; } if (!p.pan && G0.mode === 'play' && !G0.modal) tap(p); }
function tickPress(dt) {
  if (G0.photo) return;
  if (!press || press.bath || press.pan) return; press.t += dt; if (!press.drag && press.t > .32 && press.moved < 9 && !G0.mini && !G0.watch) {
    const h = press.hit; if (h.human && h.human.mode === 'free' && !h.human.hold) { const a = h.human; if (a.task && a.task.kind === 'bath') return; a.endTask(); a.exit = null; a.mode = 'held'; Hints.did('carry'); a.h.expr = null; press.drag = { a }; Snd.boop(); a.say(trOf(a) > 40 ? ['BIG', 'HAND'] : ['NO', 'NO', 'NO']); } else if (h.slot && !all().some(a => a.task && a.task.slot === h.slot.key && a.task.started)) { if (h.slot.sold) return; if (h.slot.vis) { press.pan = 1; return think(`That belongs to ${Ext.o.n}. Look with my eyes, not with my hands.`, 1); } press.drag = { s: h.slot, x: h.slot.x, z: h.slot.z, r: rec(h.slot.key).r || 0 }; if (!h.slot.out) h.slot.home = [h.slot.x, h.slot.z]; W.mat(true); if (!S.tips.sell) { S.tips.sell = 1; think('If I put this on the table out front, a neighbor might buy it.', 1); } Snd.boop(); } else return;
    Pad.rumble(.6, 70); if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { }
  }
  const d = press.drag; if (!d) return; if (!d.pan) { d.pan = 1; if (!G0.table) { cam.ox = clamp(cam.x - W.cx, -7, 7) || .001; cam.oz = clamp(cam.zz - W.cz, -6, 9); } } if (!G0.table) { const e = Math.min(70, innerWidth * .17), v = press.lx < e ? press.lx / e - 1 : press.lx > innerWidth - e ? 1 - (innerWidth - press.lx) / e : 0; if (v) cam.ox = clamp(cam.ox + v * dt * 9, W.minX - W.cx + 1.5, W.maxX - W.cx - 1.5) || .001; } // the view slides along when a finger nears the edge
  const w = rayPlane(press.lx, press.ly, d.a ? 1.2 : .6); if (!w) return; w.x = d.s ? clamp(w.x, Math.min(W.minX, W.cx - 6), Math.max(W.maxX, W.cx + 6)) : clamp(w.x, xlo() + .3, xhi() - .3); w.z = clamp(w.z, -HALF + .3, d.s ? W.frontZ + 4 : zhi() - .3); if (d.s) { if (press.ly > innerHeight * .6 && w.z > W.frontZ + .1) G0.table = 1; else if (press.ly < innerHeight * .24 || (press.ly < innerHeight * .46 && w.z < W.frontZ - .6)) G0.table = 0; const o = w.z > W.frontZ + .3; W.mat(true, o); if (o !== !!d.o) { d.o = o; Snd.tap(); } } const h = d.h || (d.h = freeHand(w.x)); h.busy = 1; h.grip = 1; h.spd = 12;
  if (d.a) { h.tgt.set(w.x, 2.7, w.z); d.a.h.pos.set(h.pos.x, Math.max(0, h.pos.y - 1.42), h.pos.z); d.a.h.set(trOf(d.a) > 45 ? 'dangleHappy' : 'dangle'); d.a.turn(toAlien(d.a.h.pos, 1.0), dt, 6); d.a.h.swing = clamp(h.vel.x * .09, -.8, .8); d.a.h.swingX = clamp(h.vel.z * -.09, -.7, .7); if (press.speed > 45) { d.shake = (d.shake || 0) + dt; if (d.shake > .5) { d.shake = 0; trust(-1.5, d.a); d.a.say(['NO', 'BIG', 'HAND']); AL.feel('worry'); } } press.speed = 0; }
  else { h.tgt.set(w.x, 1.8, w.z); d.s.g.position.set(h.pos.x, Math.max(.05, h.pos.y - 1.2), h.pos.z); }
}
function dropIt() {
  const d = press.drag; if (d.h) { d.h.busy = null; d.h.grip = 0; } if (d.a) { const a = d.a, p = pathTo(a.h.pos.x, a.h.pos.z, a.h.pos.x, a.h.pos.z).pop(); a.h.pos.x = p[0]; a.h.pos.z = p[1]; a.drop = a.h.pos.y; a.vy = 0; a.mode = 'fall'; if (a.drop > 1.3) a.drop = 1.25; return; }
  if (d.s.g.position.z > W.frontZ + .3) { const s = d.s, was = s.out; putOut(s, s.g.position.x, s.g.position.z); Snd.place(); if (!was) after(.45, () => { if (s.out && !s.sold && !G0.modal && !press) sellCard(s); }); return; }
  if (d.s.out) { const s = d.s; if (!bringIn(s, s.g.position.x, s.g.position.z)) { putOut(s, d.x, d.z); think('There is no room for it inside.', 1); } return; }
  W.mat(anyOut()); Turn.show(d.s); const s = d.s, gp0 = s.g.position, tx = d.h ? lerp(gp0.x, d.h.tgt.x, .85) : gp0.x, tz = d.h ? lerp(gp0.z, Math.min(d.h.tgt.z, W.frontZ), .85) : gp0.z, w0 = toWall(s.def, tx, tz), p = findSpot(s.def, w0[0], w0[1], s.key), ok = p && Math.hypot(p[0] - tx, p[1] - tz) < 2.2; if (!ok && (rec(s.key).r || 0) !== d.r && !fits(s.def, d.x, d.z, s.key)) { rec(s.key).r = d.r; s.def = turned(s.id, d.r); s.ry = undefined; s.g.rotation.y = d.r * QT; } s.x = ok ? p[0] : d.x; s.z = ok ? p[1] : d.z; gp0.y = 0; if (s.ry === undefined) s.ry = (s.def.r || 0) * QT; const r = S.items[s.key] || S.decor[s.key]; r.x = s.x; r.z = s.z; rebuildGrid(); Snd.place(); if (!ok) think('That does not fit there.', 1); store.set();
}
function tap(p) {
  if (G0.photo) return Photo.tap(p.x, p.y); if (Diary.hit(p.x, p.y)) return; if (!p.hit.human && !p.hit.slot && !p.hit.pet && !p.hit.ride && Shelf.hit(p.x, p.y)) return;
  const h = p.hit; if (h.pet) return Pets.pat(h.pet); if (h.crumb) { const c = h.crumb; W.scene.remove(c); G0.crumbs = G0.crumbs.filter(q => q !== c); Snd.squish(); coins(3, c.position); if (!G0.crumbs.length) { G0.crumbs = null; trust(3); agents[0].say(['GOOD', 'HAND']); think('I did my chores. It nodded at me. I have never felt so proud.', 1); } return; }
  if (h.human && G0.view === 'in' && !(h.human.task && h.human.task.kind === 'gift')) { if (petT > 0) return; petT = 3; const a = h.human; Snd.knock(); G0.sel = all().indexOf(a); hud(); if (a.mode === 'free' && !(a.task && a.task.started && a.task.pose.includes('leep'))) { a.endTask(); a.go(a.h.pos.x, a.h.pos.z, { pose: 'wave', you: 1, dur: 4, kind: 'quirk', id: 'wave' }); } if (!S.tips.glass) { S.tips.glass = 1; think(`I tapped on the glass. To pet them I need to ${icon('out')} take the room out.`, 1); } return; }
  if (h.human) return pet(h.human); if (h.ride) return Park.tap(h.ride); const s = h.slot; if (!s || s.sold) return; if (s.vis) return Ext.tap(s);
  if (G0.view === 'in') { if (s.key === 'xtree') return Winter.open(s); if (s.key === 'clean') return think(`Bath time needs hands. I should ${icon('out')} take the room out first.`, 1); if (s.def.supply && S.items[s.key].supply < s.def.supply) { S.items[s.key].supply = s.def.supply; Snd.pour(); for (let i = 0; i < 9; i++) after(i * .06, () => { W.crumb(V3(s.x + rnd(-.3, .3), 4.6, s.z + rnd(-.2, .2)), s.key === 'food' ? pick([C.orange, C.sun, C.sage]) : C.water, .13); }); after(.6, () => { drawFill(s); s.wobv = 3; Snd.place(); }); trust(.6); if (!S.tips.chute) { S.tips.chute = 1; think('There is a chute in the ceiling for refills. I am very clever.', 1); } const a = agents[0]; if (a.task && a.task.kind === 'beg') a.endTask(); return; } } if (s.out) return sellCard(s); const it = S.items[s.key], a = agents[0]; Snd.tap(); Turn.show(s);
  if (it && s.def.supply) { if (it.supply >= s.def.supply) return s.key === 'food' ? openBowl(s) : think('It is full to the brim.', 1); it.supply = s.def.supply; Hints.did('refill'); const hd = freeHand(s.x); handSeq(hd, [{ to: V3(s.x, 2.4, s.z), d: .5, grip: .8, spd: 9 }, { d: .5, fn: () => { Snd.pour(); drawFill(s); for (let i = 0; i < 5; i++) W.puff('star', V3(s.x + rnd(-.4, .4), .7, s.z), { s: .16 }); } }]); trust(.6); if (s.key === 'food' && !S.tips.bowl) { S.tips.bowl = 1; think('Tap the food again when it is full, and I can choose a different dish.'); } if (a.task && a.task.kind === 'beg') a.endTask(); return; }
  if (s.key === 'sleep' && S.stash) return stashCard(); if (s.key === 'clean') return startBath(); if (s.key === 'closet') return dressUp(petOf()); if (s.key === 'xtree') return Winter.open(s); if (s.key === 'loo') return think('I am NOT looking. I have learned my lesson.', 1);
  if (s.def.use) { const a = FBEDS.includes(s.key) && agents[1] && !petOf().guest ? agents[1] : petOf(); if (a.mode !== 'free' || a.hold || (a.task && a.task.kind === 'break')) return; if (a.task && (a.task.pose.includes('leep') || a.task.slot === s.key || a.task.kind === 'gift')) return; if (BEDS.concat('sleep').includes(s.key) && !(a.guest && a.guest.visit) && mOf(a).sleep > 80 && W.night < .5) return think('It is not tired. It has told me this loudly.', 1); if (trOf(a) < 14 && Math.random() < .5) { a.say(['NO']); return think('I pointed at it. It looked at my finger instead.', 1); } if (s.key === 'dbl') { if (!Beds.lie(a, 14)) think('That bed is full.', 1); } else a.use(s.key); } else think(s.def.t + '.', 1);
}
let petT = 0;
function pet(a) {
  if (a.mode !== 'free' || a.hold) return; const t = a.task; if (t && ['break', 'lurk'].includes(t.kind) && BO) return foil(a); if (t && t.kind === 'decoy') return Plot.bust(a); if (t && t.kind === 'gift') return takeGift(); if (t && t.kind === 'bath') return; if (t && t.started && t.pose.includes('leep')) return think('Shh. It is off.', 1); if (petT > 0) return a.say(['WHAT']);
  petT = 9; a.endTask(); a.mode = 'show'; const p = a.h.pos, h = freeHand(p.x), shy = trOf(a) < 18 && Math.random() < .55; G0.sel = all().indexOf(a); a.h.set(shy ? 'scared' : 'petted'); a.turnTo = toAlien(p, 1.15); handSeq(h, [{ to: V3(p.x + h.s * .15, 1.75, p.z - .1), d: .45, grip: .5, spd: 9 }, { to: V3(p.x - h.s * .15, 1.65, p.z), d: .25, fn: () => Snd.boop() }, { to: V3(p.x + h.s * .15, 1.68, p.z), d: .25 }, { to: V3(p.x - h.s * .1, 1.65, p.z), d: .25 }], () => { a.turnTo = undefined; a.mode = 'free'; a.rest = .6; });
  if (shy) { a.say(['NO', 'BIG', 'HAND']); trust(.5, a); log(a.def.id, 'shy'); think('It flinched. I will be slower next time.', 1); } else { a.say(['BIG', 'HAND', 'GOOD']); trust(1.2, a); log(a.def.id, 'pet'); mission('pet', a); Hints.did('pet'); AL.feel('joy', 3); after(.5, () => { a.h.bump(-.8); for (let i = 0; i < 3; i++) W.puff('heart', headPos(a).add(V3(rnd(-.3, .3), 0, .2)), { s: .28 }); }); }
}
/* ================= camera ================= */
const cam = { ox: 0, oz: 0, z: 1, x: 0, y: 1, zz: 0, d: 24 };
const zoom = k => { if (G0.photo && G0.focus) return Photo.zoom(k); cam.z = clamp(cam.z * k, .45, 1.7); };
function frame(snap) { cam.ox = cam.oz = 0; cam.z = 1; }
function baseDist() { const a = W.cam.aspect, hw = Math.tan(W.cam.fov * PI / 360), w = (W.maxX - W.minX) + 1.1, wantW = a < .8 ? Math.min(w, 9.6) : w + 3, dW = wantW / 2 / (hw * a) + 2, dH = (a < .8 ? 5 : 7.4 + W.frontZ * .45) / hw * .8 + W.cz * .5; return Math.max(dW, dH, 15); }
function tickCam(dt) {
  if (Stage.st) return Stage.cam(dt); if (G0.walk && Walk.st) return Walk.cam(dt); if (G0.photo && G0.focus) return Photo.cam(dt);
  if (G0.view === 'wall' && G0.mode === 'play') return wallCam(dt);
  const portrait = W.cam.aspect < .8, pitch = portrait ? .6 : .56; let x = W.cx + cam.ox, z = W.cz + cam.oz, y = portrait ? 2.7 : 2.5, d = (W.big && portrait ? 41 : baseDist()) * cam.z; const f = G0.focus, tw = G0.watch && G0.watch.t, two = f && !G0.mini && (G0.side || (tw && (tw.you || tw.kind === 'beg' || tw.kind === 'gift')));
  if (G0.mode === 'title') { x = sin(clock * .15) * .6; z = -1.5; y = portrait ? 1.7 : 2.4; d = portrait ? 31 : 20; } if (G0.mode === 'intro') { x = 0; z = -.6; y = portrait ? 1.5 : 2.2; d = portrait ? 29 : 18; } if (G0.mode === 'choose') { x = 0; z = 0; y = portrait ? -.2 : .9; d = portrait ? 20 : 15; } if (G0.show) { x = portrait ? 0 : 1.6; y = portrait ? 1.55 : 2.4; d = portrait ? 24 : 16; }
  if (f) { x = f.o.x; z = f.o.z; y = .9 + (portrait ? -.3 : -.2); d = f.d * (portrait ? 1.25 : 1); if (two) { x = lerp(x, AL.face.x, .3) + viewSide(f.o) * .75; z = lerp(z, AL.face.z, .34); y = portrait ? 2.3 : 2.1; d = portrait ? 22.5 : 15.5; } } else if (G0.follow > 0) { G0.follow -= dt; x = petOf().h.pos.x; z = petOf().h.pos.z; }
  else if (portrait && G0.mode === 'play' && !press && G0.view !== 'in' && !G0.table && G0.eye && (G0.eye.t -= dt) > 0) { const e = W.big ? 4.6 : 3.6; x = clamp(G0.eye.x, xlo() + e, Math.max(xlo() + e, xhi() - e)); z = lerp(z, G0.eye.z, .2); }
  else if (portrait && G0.mode === 'play' && (XC.length || S.rooms > 1 && !W.big) && !press && cam.ox === 0) { const e = W.big ? 4.6 : 3.6; x = clamp(petOf().h.pos.x, xlo() + e, xhi() - e); } else if (!portrait && XC.length && G0.mode === 'play' && !G0.table) { x += (xlo() + xhi()) / 2 - W.cx; d = Math.max(d, ((xhi() - xlo() + 3) / 2 / (Math.tan(W.cam.fov * PI / 360) * W.cam.aspect) + 2) * cam.z); }
  if (Look.t > 0) { x = portrait ? -2.5 : 0; z = -17; y = portrait ? 12.6 : 11.2; d = portrait ? 37 : 32; } if (G0.table && G0.mode === 'play' && !G0.mini && !f) { const o = press && press.drag && press.drag.s; if (o) cam.tx = o.g.position.x; x = portrait ? clamp(cam.tx || W.cx, W.cx - 3.2, W.cx + 3.2) : W.cx; z = W.frontZ + (portrait ? 2.3 : 1.9); y = portrait ? .7 : 1.1; d = portrait ? 21 : 17; }
  if (G0.view === 'in' && G0.mode === 'play') { // inside the wall, looking out through the glass
    const hw = Math.tan(W.cam.fov * PI / 360) * W.cam.aspect, D1 = portrait ? 17 : Math.max(12.5, 5.4 / hw); if (!f) { const lim = Math.max(0, 5.1 - D1 * cam.z * hw * .82), px = petOf() && petOf().h.root.visible ? petOf().h.pos.x : 0; x = clamp((cam.ox || !portrait ? cam.ox : px), -lim, lim); if (cam.ox) cam.ox = clamp(cam.ox, -lim, lim); z = -.5; y = portrait ? 2.75 : 2.5; d = D1 * clamp(cam.z, .5, 1.08); } else { d = Math.min(d, 11.5) * (portrait ? 1 : .95); y = two ? 2.1 : 1.35; x = clamp(x, -3.9, 3.9); z = two ? z : clamp(z, -1.2, 1.4); }
    const q = G0.snap ? 1 : 1 - Math.exp(-dt * 3), wa = G0.watch && G0.watch.a; G0.snap = 0; cam.x = lerp(cam.x, x, q); cam.zz = lerp(cam.zz, z, q); cam.y = lerp(cam.y, y, q); cam.d = lerp(cam.d, d, q); cam.p = lerp(cam.p || .1, f ? .16 : .075, q); cam.a = lerp(cam.a || 0, wa && Math.cos(wa.h.yaw) < -.3 ? viewSide(wa.h.pos) * .42 : 0, q); W.cam.position.set(cam.x + sin(cam.a) * cam.d + sin(clock * .21) * .1, Math.max(.7, cam.y + sin(cam.p) * cam.d), cam.zz + cos(cam.a) * cam.d); W.cam.lookAt(cam.x, cam.y, cam.zz); return;
  }
  const k = G0.snap ? 1 : 1 - Math.exp(-dt * (f ? 3.4 : 2.6)); G0.snap = 0; cam.x = lerp(cam.x, x, k); cam.zz = lerp(cam.zz, z, k); cam.y = lerp(cam.y, y, k); cam.d = lerp(cam.d, d, k); cam.p = lerp(cam.p || pitch, Look.t > 0 ? -.07 : two ? .4 : f ? pitch - .12 : pitch, k);
  const sw = sin(clock * .21) * .012 * cam.d; const wa = (G0.watch && G0.watch.a) || G0.side, side = wa && Math.cos(wa.h.yaw) < -.3 ? viewSide(wa.h.pos) * (two ? .62 : 1.5) : 0; cam.a = lerp(cam.a || 0, side, 1 - Math.exp(-dt * 3)); W.cam.position.set(cam.x + sw + sin(cam.a) * cos(cam.p) * cam.d, cam.y + sin(cam.p) * cam.d + sin(clock * .17) * .05, cam.zz + cos(cam.a) * cos(cam.p) * cam.d); if (Intro.shake > 0) W.cam.position.y += sin(clock * 70) * Intro.shake * .3; W.cam.lookAt(cam.x, cam.y, cam.zz);
}

/* ================= start ================= */
const LOGO = `<span>HUMANAR</span><svg viewBox="0 0 30 62" aria-hidden="true"><circle cx="15" cy="12" r="11"/><path d="M4 28q0-4 4-4h14q4 0 4 4v13q0 3-2.500 3t-2.500-3v18q0 3-2.500 3t-2.500-3V46h-2v13q0 3-2.500 3T9 59V41q0 3-2.500 3T4 41z"/></svg><span>UM</span>`;
function chooseHuman(kind, done, no) {
  G0.mode = 'choose'; const taken = kind === 'first' ? [] : family().map(f => f.def), list = D.humans.filter(h => !taken.includes(h.id)); let i = 0, h = null; const cr = crateModel(1.15), dais = grp(cr); W.scene.add(dais); document.body.dataset.mode = 'choose'; if (W.hab) W.hab.visible = false; Object.values(slots).forEach(s => s.g.visible = false); all().forEach(a => a.h.root.visible = false); if (W.secG) W.secG.visible = false; $('#c-no').hidden = kind !== 'wall' && kind !== 'mate';
  const strip = $('#c-strip'); strip.innerHTML = ''; const tiles = list.map((d, k) => { const e = el('button', 'face'); e.setAttribute('aria-label', d.name); e.onclick = () => { i = k; show(); }; strip.append(e); return e; }); let fi = 0, ft = 0;
  const show = () => { if (h) { W.scene.remove(h.root); unbake(h.root); } const d = list[i]; tiles.forEach((e, k) => { e.classList.toggle('on', k === i); e.setAttribute('aria-pressed', k === i); }); { const e = tiles[i]; strip.scrollTo({ left: e.offsetLeft - strip.clientWidth / 2 + e.clientWidth / 2, behavior: 'smooth' }); } $('#c-count').textContent = `${i + 1} of ${list.length}`; h = new Human(d); h.root.position.set(0, .15, .35); h.root.scale.setScalar(1.25); h.set(pick(['wave', 'refuse', 'scheme', 'shrug'])); W.scene.add(h.root); $('#c-name').value = d.name; $('#c-trait').textContent = d.trait; $('#c-blurb').textContent = d.blurb; Snd.boop(); }; show(); const up = dt => { if (fi < list.length && (ft -= dt) < 0) { ft = .05; tiles[fi].innerHTML = `<img alt="" src="${Thumb.get('h:' + list[fi].id)}">`; fi++; } h.update(dt); h.root.rotation.y = sin(clock * .8) * .35; }; ticks.add(up); const go = k => { i = (i + k + list.length) % list.length; show(); };
  $('#c-title').textContent = kind === 'friend' ? 'Pick a friend from the shelter' : kind === 'wall' || kind === 'mate' ? 'Who is moving in?' : 'Pick your human'; const shut = () => { ticks.delete(up); W.scene.remove(h.root); unbake(h.root); W.scene.remove(dais); W.hab && (W.hab.visible = true); if (W.secG) W.secG.visible = true; Object.values(slots).forEach(s => s.g.visible = true); all().forEach(a => a.h.root.visible = a.mode !== 'tube'); G0.mode = 'play'; document.body.dataset.mode = 'play'; }; $('#c-no').onclick = () => { shut(); if (no) no(); }; $('#c-prev').onclick = () => go(-1); $('#c-next').onclick = () => go(1); $('#c-ok').onclick = () => { const nm = $('#c-name').value.trim().slice(0, 12) || list[i].name; shut(); done(list[i].id, nm); };
}
function loadWorld() {
  Party.clear(); Roll.v = null;
  Pets.fix();
  Object.keys(slots).forEach(removeSlot); all().forEach(a => a.dispose()); agents = []; guests = []; G0.sel = 0; Visit.end(1); if (S.wall) return loadWall(); if (G0.view) env('');  W.buildHab(S.tier, S.rooms); BO = null; W.secure(S.sec); wipeDamage(); S.dmg.forEach(d => { d.busy = 0; drawDamage(d); }); Object.keys(S.items).forEach(k => { const i = S.items[k]; spawn(k, k + i.lv, i.x, i.z); }); Object.keys(S.decor).forEach(k => spawn(k, k, S.decor[k].x, S.decor[k].z)); Object.values(slots).forEach(s => { if (rec(s.key).out) s.out = 1; }); rebuildGrid(); relayTable(); const a = new Agent(D.humans.find(h => h.id === S.def), S.name, true); agents[0] = a; const p = pathTo(0, 1, 0, .9).pop(); a.h.pos.set(p[0], 0, p[1]); if (S.friend) addFriend(); Mates.spawnAll(); $('#meters').innerHTML = ''; hud();
}
function startNew() { S = fresh(); $('#title').classList.remove('on'); if (G0.demo) { W.scene.remove(G0.demo.root); G0.demo = null; } Intro.run(() => chooseHuman('first', (def, name) => { S.def = def; S.name = name; loadWorld(); const a = agents[0]; a.h.pos.y = 3.2; a.mode = 'fall'; a.drop = 0; a.vy = 0; Party.human(name, def, a); think('It is here! I put it in a cardboard box. I believe that is how it is done.'); think(`I know nothing about humans. I will press ${icon('eye')} when ${esc(name)} does something, and take notes.`); store.set(); })); }
function resume() { $('#title').classList.remove('on'); if (G0.demo) { W.scene.remove(G0.demo.root); G0.demo = null; } S = Object.assign(fresh(), store.get()); const away = (Date.now() - (S.last || Date.now())) / 60000; [S.meters, ...Object.values(S.need || {})].forEach(m => Object.keys(m).forEach(k => m[k] = Math.max(38, m[k] - away * .5))); if (S.t > .7) { S.t = .02; S.day++; } G0.mode = 'play'; document.body.dataset.mode = 'play'; loadWorld(); if (has('friend') && !S.friend) { S.friend = { def: D.humans.find(h => h.id !== S.def).id, name: 'Pal' }; addFriend(); } think(away > 60 ? `I was gone a while. ${esc(S.name)} looked after itself and is pretending not to have missed me.` : `${esc(S.name)} looked up when I came in!`); }

function tickLife(dt) {
  const a = all()[0], asleep = !!a.off || a.task && a.task.started && a.task.pose.includes('leep'), fast = asleep && W.night > .6; S.t += dt / DAY * (fast ? 5 : VIS && VIS.on ? .6 : 1); // the day waits a little for guests
  if (S.t >= 1) { S.t -= 1; S.day++; newDay(); Slots.keep(); W.marks(); if (asleep) { a.endTask(); a.rest = .5; } if (has('sleep')) family().forEach(f => { mOf(f.def).sleep = 100; }); think(pick([`Day ${S.day}. ${nameOf(a)} is back on.`, `Day ${S.day}. Its fluff is pointing in new directions.`])); Snd.good(); store.set(); }
  if (asleep && a.task && a.task.dur > 900 && W.night < .1 && S.t < .7) { a.endTask(); a.rest = .5; } if (agents[1]) { const b = agents[1]; if (b.task && b.task.dur > 900 && W.night < .1) b.endTask(); } if (W.night < .1) guests.forEach(b => { if (b.task && b.task.dur > 900) b.endTask(); });
  Needs.tick(dt); Rooms.tick(dt); petT -= dt;
}
let hudT = 0;
function step(dt) {
  if (S) { Turn.tick(dt); Crowd.tick(dt); Pets.tick(dt); } if (S) funTick(dt, G0.mode === 'play' && G0.view !== 'wall' && G0.modal !== 2);
  clock += dt; for (let i = timers.length - 1; i >= 0; i--) { timers[i][0] -= dt; if (timers[i][0] <= 0) { const f = timers.splice(i, 1)[0][1]; f(); } } ticks.forEach(f => f(dt));
  const play = G0.mode === 'play', onWall = play && G0.view === 'wall'; if (onWall && G0.modal !== 2) { tickWall(dt); if (!G0.modal) wallPress(dt); if ((saveT += dt) > 8) { saveT = 0; store.set(); } }
  if (play && houseDone() && !S.tips.offer && !G0.modal && !G0.mini && !BO && !G0.watch && !G0.up && agents[0] && agents[0].mode === 'free' && W.night < .3 && (G0.offT = (G0.offT || 0) + dt) > 9) offerWall();
  if (play && !onWall && G0.modal !== 2) {
    if (!G0.up) tickBreak(dt);
    if (!G0.modal) { tickLife(dt); tickMystery(dt); tickEvents(dt); tickEnd(dt); tickWatch(dt); if (G0.view !== 'in') tickPress(dt); if ((hudT -= dt) < 0) { hudT = .5; hud(); checkMissions(); } Hints.tick(dt); if ((saveT += dt) > 6) { saveT = 0; store.set(); } }
    all().forEach(a => a.update(dt)); if (G0.lower) { const L = G0.lower; L.y = Math.max(0, L.y - dt * 1.7); L.a.h.pos.y = L.y; L.h.tgt.set(L.a.h.pos.x, L.y + 1.42, L.a.h.pos.z); L.h.pos.lerp(L.h.tgt, .5); if (L.y <= 0) { L.h.busy = null; L.a.mode = 'free'; L.a.rest = .1; G0.lower = null; L.a.go(L.a.h.pos.x, L.a.h.pos.z, { pose: 'cheer', you: 1, dur: 3, kind: 'idle', yaw: 0 }); } }
  }
  if (G0.demo) { G0.demo.lookAt = AL.face; G0.demo.lookK = .95; G0.demo.root.rotation.y = G0.demo.yaw; G0.demo.update(dt); } tickThink(dt);
  Ext.frame(dt); const fo = play && agents[0] ? Eye.tick(dt) : V3(sin(clock * .5) * 2, 0, 1); Idle.tick(dt); AL.update(dt, clock, fo); AL.hands.forEach(h => { if (h.carry) h.carry.position.copy(h.pos).add(V3(0, -.75, 0)); });
  if (W.hab && W.hab.scale.y < 1) W.hab.scale.y = Math.min(1, W.hab.scale.y + dt * .4);
  tickDuoBall();
  Object.values(slots).forEach(s => {
    const u = s.g.userData, a = all().find(a => a.task && a.task.slot === s.key && a.task.started && a.mode === 'free'), T1 = clock; { const n = Math.ceil(dt / .01), k = dt / n; for (let i = 0; i < n; i++) { s.wobv = (s.wobv || 0) + (-(s.wob || 0) * 300 - (s.wobv || 0) * 13) * k; s.wob = (s.wob || 0) + s.wobv * k; } const w = clamp(s.wob, -.3, .3); s.g.scale.set(1 - w * .45, 1 + w, 1 - w * .45); }
    if (u.flick) { const B = u.fb || (u.fb = u.flick.scale.clone()); u.flick.scale.set(B.x * (1 + sin(T1 * 9) * .05), B.y * (1 + sin(T1 * 13) * .1 + sin(T1 * 23) * .07), B.z); u.flick.rotation.z = sin(T1 * 7) * .04; if (Math.random() < dt * 1.2) W.puff('spark', (q => V3(q[0], .8, q[1]))(front(s, .4, rnd(-.25, .25))), { s: .07, l: 1, v: V3(rnd(-.2, .2), .8, .1), gr: 0 }); }
    if (u.ball) { const t = a ? a.h.pt % 2.2 : 0, k = a && t > .57 ? Math.min(1, (t - .57) / 1.45) : 0, back = k > .62 ? ss(.62, 1, k) : 0, out = ss(0, .42, k); u.ball.position.z = a ? out * 1.35 * (1 - back) : 0; u.ball.position.y = .3 + (a ? abs(sin(Math.min(1, k * 1.6) * PI * 2)) * .42 * (1 - Math.min(1, k * 1.6)) : 0); u.ball.rotation.x = u.ball.position.z / .3; }
    if (u.toast) { u.pop = Math.max(0, (u.pop || 0) - dt * 1.4); u.toast.position.y = sin((u.pop || 0) * PI) * .6; u.toast.rotation.z = sin((u.pop || 0) * PI) * .12; }
    if (u.flash) u.flash.children.forEach((c, i) => { if (i) c.position.y += sin(T1 * (3 + i) + i) * dt * .12; }); if (u.fish) u.fish.children.forEach((c, i) => { const w = T1 * (.5 + i * .17) + i * 2; c.position.x = sin(w) * .55; c.position.y = [1.1, 1.24, .95][i] + sin(w * 2.3) * .05; c.rotation.y = cos(w) > 0 ? 0 : PI; }); if (u.tiles) u.tiles.children.forEach((c, i) => { const v = Math.floor(T1 * 2.2 + i * 1.7 + (i % 4)) % 5; c.material.color.set([0xe9a6b8, 0xf2cf7a, 0x7fc6b0, 0x8fa3d1, 0xc58ad0][v]); }); if (u.twinkle) { const k = Math.floor(T1 * 1.6); u.twinkle.children.forEach((c, i) => c.scale.setScalar((i + k) % 3 ? .05 : .075)); } if (u.presents) { const n = Winter.left(); u.presents.visible = n > 0; u.presents.children.forEach((c, i) => { c.visible = i < n; }); } if (u.blobs) u.blobs.children.forEach((c, i) => { c.position.y = .68 + sin(T1 * (.4 + i * .13) + i * 2) * .28; });
    if (u.snail) { u.snail.position.x = sin(T1 * .25) * .2; u.snail.scale.x = 1 + sin(T1 * 2.2) * .04; u.snail.rotation.y = cos(T1 * .25) > 0 ? 0 : PI; }
    [['cover', 'cv'], ['cover2', 'cw']].forEach(([k, v], r) => { const q = u[k]; if (!q) return; const on = all().some(a => a.task && a.task.slot === s.key && a.task.hop >= 1 && a.h.pose === 'sleep' && a.mode === 'free' && (!u.cover2 || (a.task.sd > 0) === !!r)); u[v] = clamp((u[v] || 0) + (on ? dt * 1.6 : -dt * 4), 0, 1); q.visible = u[v] > .02; const e = ss(0, 1, u[v]), b = sin(T1 * 1.3 + r) * .035; q.scale.set(.9 + e * .1, Math.max(.05, e * (1 + b * 1.6)), .4 + e * .6); });
    if (u.foam) { const on = a && a.h.pose === 'bathe'; u.fv = clamp((u.fv || 0) + (on ? dt * .7 : -dt * 1.2), 0, 1); u.foam.visible = u.fv > .02; u.foam.children.forEach((b, i) => { const r = b.userData.r || (b.userData.r = b.scale.x); b.scale.setScalar(r * Math.max(.02, ss(i * .05, i * .05 + .4, u.fv)) * (1 + sin(T1 * 2 + i) * .06)); b.position.y = sin(T1 * 1.7 + i * 1.3) * .025; }); }
    if (u.mem) { u.memv = ((u.memv || 0) + (-(u.memx || 0) * 260 - (u.memv || 0) * 9) * Math.min(dt, .03)); u.memx = clamp((u.memx || 0) + u.memv * Math.min(dt, .03), -.22, .15); u.mem.position.y = .33 + u.memx; }
    if (u.jig) { const on = a || all().some(a => a.h.pose === 'dance'), b = on ? abs(sin(T1 * 6.6)) : 0; u.jig.scale.set(1 - b * .04, 1 + b * .1, 1); u.jig.rotation.z = on ? sin(T1 * 6.6) * .05 : 0; }
  });
  W.light(S && play && !onWall ? S.t : Stage.st && Stage.st.hour || .3); W.live(dt, clock); Weather.tick(dt); Weather.tint(); Stage.light(); Theme.tick(dt); Theme.tint(); Shelf.tick(dt); Last.tick(dt); Voice.tick(dt); Party.tick(dt); Roll.tick(dt); W.fxTick(dt); tickCam(dt);
}
function overlay() {
  Vet.mark(); Hints.draw(); Turn.draw(); Lure.draw(); if (NeedTip.id) NeedTip.draw();
  if (G0.mode !== 'play' || G0.view === 'wall') { dmgV.forEach(v => { v.t.style.opacity = 0; v.t.style.pointerEvents = 'none'; }); Object.values(slots).forEach(s => { if (s.tag) { s.tag.style.opacity = 0; s.tag.style.pointerEvents = 'none'; } }); all().forEach(a => { a.bub.style.opacity = a.badge.style.opacity = 0; }); return; } all().forEach(a => { a.bubT -= G0.dt || 1 / 60; const p = project(headPos(a).add(V3(0, .28, 0))); const show = a.bubT > 0; a.bub.style.opacity = show ? 1 : 0; if (show) { const w = a.bub.offsetWidth / 2 + 8; a.bub.style.transform = `translate(${clamp(p[0], w, innerWidth - w)}px,${p[1]}px) translate(-50%,-100%)`; } const br = !show && a.task && a.task.kind === 'break' && a.task.started && !G0.modal; a.badge.classList.toggle('alert', !!br); const n = br || !show && a.isNew() && !G0.watch && !G0.mini && !G0.modal; a.badge.style.opacity = n ? 1 : 0; if (n) a.badge.style.transform = `translate(${p[0]}px,${p[1] + sin(clock * 5) * 4}px) translate(-50%,-100%)`; });
  dmgV.forEach((v, d) => { const p = project(V3(d.x, .1, d.m === 'dig' ? d.z + .3 : W.frontZ + .4)), hide = !!(G0.mini || G0.modal || d.busy || p[1] > innerHeight - 124); v.t.style.opacity = hide ? 0 : 1; v.t.style.pointerEvents = hide ? 'none' : ''; v.t.style.transform = `translate(${clamp(p[0], 44, innerWidth - 44)}px,${p[1]}px) translate(-50%,0)`; });
  Object.values(slots).forEach(s => { if (!s.tag) return; const p = project(V3(s.x, TY + .2, s.z + s.def.f[1] / 2 + .15)), dock = innerHeight - (innerHeight < 520 ? 70 : 104), hide = G0.mini || p[1] > dock - 20 || (press && press.drag && press.drag.s === s); s.tag.style.opacity = hide ? 0 : 1; s.tag.style.pointerEvents = hide ? 'none' : ''; s.tag.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,0)`; });
  $('#b-watch').classList.toggle('hot', !!(all().some(a => a.isNew()) && !G0.watch)); document.body.classList.toggle('lure', G0.mini === 'lure'); document.body.classList.toggle('mini', !!G0.mini); document.body.classList.toggle('nighty', W.night > .5);
}
let last = 0, music = 0, slow = .016, qT = 0; // slow phones get a lighter picture automatically
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (document.hidden) return; G0.dt = dt; if (dt > 0 && dt < .05 || dt === .05) { slow = slow * .97 + dt * .03; if (t > 5000 && SET.gfx === 'auto' && slow > .03 && t - qT > 3000) { qT = t; const p = W.ren.getPixelRatio(); if (p > 1) W.ren.setPixelRatio(Math.max(1, p - .35)); else if (W.sun.shadow.mapSize.x > 1024) { W.sun.shadow.mapSize.set(1024, 1024); if (W.sun.shadow.map) { W.sun.shadow.map.dispose(); W.sun.shadow.map = null; } } W.resize(); slow = .016; } } step(dt); overlay(); W.ren.render(W.scene, W.cam); if ((music += dt) > .1) { music = 0; Music.tick(); } }
function boot() {
  document.querySelectorAll('.logo').forEach(l => l.innerHTML = LOGO); try { W.init($('#c')); } catch (e) { $('#title').innerHTML = '<div class="panel"><h2>This browser cannot draw 3D</h2><p>Try a newer browser, or turn on hardware acceleration in its settings.</p></div>'; return; }
  Set1.init(); Look.init(); Stage.init(); S = null; W.buildHab(0, 1); G0.demo = new Human(D.humans[0]); G0.demo.root.position.set(0, 0, .6); G0.demo.set('wave'); G0.demo.yaw = 2.15; W.scene.add(G0.demo.root); const sv = store.get(); if (sv && sv.name) { $('#t-go').innerHTML = `Continue with ${esc(sv.name)}`; $('#t-go').onclick = () => { Snd.start(); resume(); }; } else $('#t-go').onclick = () => { Snd.start(); startNew(); }; $('#t-new').onclick = () => { Snd.start(); Slots.open(); }; $('#t-set').onclick = () => { Snd.start(); Set1.open(); };
  const c = $('#c'); c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); if (press && press.drag) dropIt(); if (G0.wdrag) { G0.wdrag = null; layCells(); } press = null; pinch = 0; }); c.addEventListener('wheel', e => { e.preventDefault(); if (G0.mode === 'play') zoom(1 + clamp(e.deltaY, -80, 80) * .0015); }, { passive: false }); c.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('resize', W.resize); document.addEventListener('visibilitychange', () => { if (document.hidden) { store.set(); Snd.ctx && Snd.ctx.suspend(); } else Snd.ctx && Snd.ctx.resume(); }); addEventListener('pagehide', () => store.set());
  const act = f => () => { if (G0.mode === 'play' && !G0.mini && !G0.watch) f(); }; ['#b-watch', '#b-give', '#b-dress', '#b-pals'].forEach(q => { const e = $(q); if (e) e.addEventListener('click', ev => { if (G0.mode === 'play' && !G0.modal && Rooms.nobody()) { ev.stopImmediatePropagation(); ev.preventDefault(); } }, true); }); $('#b-guide').onclick = act(openGuide); NeedTip.init(); $('#turn').onclick = act(() => Turn.go(Turn.s)); $('#b-give').onclick = act(openGive); $('#feud').onclick = () => { if (!G0.modal) Bonds.step1(); }; $('#b-cam').onclick = act(() => Photo.open()); $('#p-x').onclick = () => { Snd.tap(); Photo.close(); }; $('#p-shot').onclick = () => Photo.snap(); $('#p-filt').onclick = () => { Photo.f = (Photo.f + 1) % FILT.length; Snd.tap(); Photo.look(); }; $('#p-last').onclick = () => { Photo.close(); Photo.album(); }; $('#w-lift').onclick = () => Walk.liftUp(); $('#w-home').onclick = () => { if (Walk.st && !Walk.st.done) { Snd.tap(); Walk.finish(); } }; $('#vet').onclick = () => Vet.go(); $('#visit').onclick = () => Visit.split(); $('#b-dress').onclick = act(() => { if (!G0.up) dressUp(petOf()); }); $('#b-about').onclick = act(() => openAbout()); $('#b-watch').onclick = act(watch); $('#b-shop').onclick = act(openShop); $('#b-mission').onclick = act(() => { const a = petOf(), q = mNow(a); if (q.k === 'petown' || q.k === 'petlove') { Snd.tap(); Pets.shop(a.def.id); } else openMissions(); }); const go = f => () => { if (G0.mode === 'play' && !G0.modal && !G0.mini && !G0.up && !G0.watch) f(); }; $('#b-wall').onclick = go(goWall); $('#b-take').onclick = go(() => goTable(S.wall.cur)); $('#b-back').onclick = go(() => { if (Object.values(slots).some(s => s.sold)) return; goWall(); }); $('#b-who').onclick = act(() => { const n = all().length; if (n < 2) return; Hints.did('swap'); G0.sel = ((G0.sel || 0) + 1) % n; G0.follow = 2.5; Snd.tap(); hud(); }); $('#b-table').onclick = act(() => { G0.table = G0.table ? 0 : 1; const o = Object.values(slots).find(s => s.out); cam.tx = o ? o.x : W.cx; cam.ox = cam.oz = 0; hud(); Snd.tap(); }); $('#b-home').onclick = act(openHome); $('#b-menu').onclick = act(openMenu); $('#sheetx').onclick = closeSheet; $('#shade').onclick = () => { if ($('#sheet').classList.contains('on')) closeSheet(); };
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'Escape') return $('#sheet').classList.contains('on') ? closeSheet() : 0; if (G0.modal || e.repeat) return; if (e.key.toLowerCase() === 'r') return Turn.go(press && press.drag && press.drag.s || Turn.s); const m = { ' ': '#b-watch', w: '#b-watch', g: '#b-give', b: '#b-guide', s: '#b-shop', h: '#b-home' }[e.key.toLowerCase()]; if (m && G0.mode === 'play') { e.preventDefault(); $(m).click(); } });
  document.body.dataset.mode = 'title'; W.resize(); requestAnimationFrame(loop); Slots.boot(); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
boot();

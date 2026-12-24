/* HUMANARIUM: the room you live in, you, and the habitat on your table */
'use strict';
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const RW = 5, HALF = 2.5;
const CELL = [[1,0],[0,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]];      // order rooms are added
const rc = i => ({ x: (CELL[i][0] - 1) * RW, z: CELL[i][1] * RW });
const roomAt = (x, z) => { const c = Math.floor((x + 7.5) / RW), r = Math.floor((z + 2.5) / RW); if (c < 0 || c > 2 || r < 0 || r > 2) return -1; return CELL.findIndex(a => a[0] === c && a[1] === r); };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const W = { scene: new T.Scene(), hab: null, night: 0 };
W.init = canvas => {
  const r = W.ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  W.cam = new T.PerspectiveCamera(32, 1, 1, 160);
  const s = W.scene;
  W.amb = new T.AmbientLight(0xffffff, 1); W.sun = new T.DirectionalLight(0xffffff, 1);
  W.sun.position.set(-8, 17, 9); W.sun.castShadow = true; W.sun.shadow.mapSize.set(2048, 2048); W.sun.shadow.bias = -.0006; W.sun.shadow.normalBias = .03;
  s.add(W.amb, W.sun, W.sun.target);
  // table
  s.add(W.table = noCast(box(90, 1, 60, 0xd9c2a6, 0, -.62, 17.5)));
  [-26, -13, 0, 13, 26].forEach(x => s.add(noCast(box(.05, .01, 60, 0xc7ad90, x + 2, -.115, 17.5))));
  // your things on the table
  const mug = grp(cyl(2, 1.8, 4.6, C.teal, 0, 2.3, 0, 26), cyl(2.02, 2.02, .3, C.cream, 0, 3.7, 0, 26), tor(1.2, .3, C.teal, 2.3, 2.3, 0), noCast(cyl(1.8, 1.8, .05, 0x7a4f3c, 0, 4.61, 0, 26))); mug.position.set(12.4, -.12, -4.5); s.add(mug);
  const bk = grp(box(5, .7, 3.6, C.rose, 0, .35, 0), box(4.8, .5, 3.45, C.cream, .15, .35, .1), box(4.4, .6, 3.2, C.tealD, .2, 1.0, 0), box(4.25, .42, 3.1, C.cream, .3, 1.0, .1)); bk.position.set(-12.8, -.12, -4); bk.rotation.y = .3; s.add(bk);
  // window, hills, two moons
  W.sky = new T.Mesh(new T.PlaneGeometry(260, 120), new T.MeshBasicMaterial({ color: 0xcfe3e0 })); W.sky.position.set(0, 10, -62); s.add(W.sky);
  const hill = (x, z, r, h, c) => { const m = noCast(mesh(geo('hill', () => new T.IcosahedronGeometry(1, 2)), M(c), x, -9, z)); m.scale.set(r, h, r * .6); s.add(m); };
  [[-34, -48, 14, 21, 0xb9a0b8], [-8, -52, 17, 24, 0xc7afc0], [22, -50, 15, 22, 0xb9a0b8], [44, -48, 13, 19, 0xc7afc0]].forEach(a => hill(...a));
  [[-24, -38, 10, 17, 0x86a99c], [-3, -40, 12, 15.5, 0x9dbda6], [14, -38, 9, 17.5, 0x86a99c], [33, -38, 11, 16, 0x9dbda6]].forEach(a => hill(...a));
  [[-14, -31, 7, 12, 0x6f9689], [8, -31, 8, 12.5, 0x7ea594], [26, -31, 6, 11, 0x6f9689], [-32, -31, 8, 12, 0x7ea594]].forEach(a => hill(...a));
  W.moons = [[-17, 27, 3.1, 0xf6e3b8], [-10.5, 31, 1.4, 0xe9b9a4]].map(a => { const m = new T.Mesh(new T.CircleGeometry(a[2], 32), new T.MeshBasicMaterial({ color: a[3], transparent: true })); m.position.set(a[0], a[1], -58); s.add(m); return m; });
  W.earth = new T.Mesh(new T.CircleGeometry(.62, 24), new T.MeshBasicMaterial({ color: 0x6fb6ee, transparent: true })); W.earth.position.set(13, 30, -57); s.add(W.earth);
  const sp = []; for (let i = 0; i < 90; i++) sp.push((Math.sin(i * 91.7) * .5) * 130, 14 + abs(Math.sin(i * 37.3)) * 36, -60);
  W.stars = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(sp, 3)), new T.PointsMaterial({ color: 0xfff6dd, size: 3, sizeAttenuation: false, transparent: true })); s.add(W.stars);
  const F = 0xf5ead2; [-30, -15, 0, 15, 30].forEach(x => s.add(noCast(box(.7, 44, .7, F, x + 5, 12, -17)))); [2.2, 21].forEach(y => s.add(noCast(box(90, .8, .8, F, 0, y, -17)))); s.add(noCast(box(90, 1.4, 3, 0xe6d6bb, 0, 1, -15.8)), noCast(box(90, 14, 1, 0xb8cdc6, 0, -6.4, -15)));
  buildAlien();
  W.fx = []; W.halos = [];
  W.resize();
};
W.resize = () => { const w = innerWidth, h = innerHeight; W.ren.setSize(w, h, false); W.cam.aspect = w / h; W.cam.updateProjectionMatrix(); };

/* ---- you ---- */
const AL = {};
function buildAlien() {
  const skin = SM(0xa9b4e6), skinD = SM(0x8c98d4), knit = M(0x557a5c), cuff = SM(0xf1e3c4), ink = SM(0x28283c);
  const g = AL.g = new T.Group(); g.position.set(0, -1.75, -6.7); g.scale.setScalar(.8); W.scene.add(g);
  g.add(sph(1, knit, 0, 1.0, 0, 4.7, 4.6, 2.6, 26), noCast(sph(.24, cuff, 0, 3.9, 2.0)), noCast(sph(.24, cuff, 0, 2.8, 2.4)));
  g.add(cyl(1.15, 1.4, 1.6, skin, 0, 5.6, .1, 20), noCast(tor(1.38, .34, cuff, 0, 5.05, .1).rotateX(PI / 2)));
  const h = AL.head = new T.Group(); h.position.set(0, 6.1, .1); g.add(h);
  h.add(sph(1, skin, 0, 1.75, 0, 3.35, 2.15, 2.2, 32), sph(1, skin, 0, 3.1, -.1, 2.3, 1.5, 1.8, 28));
  // floppy side fins + a sprout with a bulb
  AL.fins = [-1, 1].map(s => { const f = new T.Group(); f.position.set(s * 2.95, 2.15, -.1); const a = sph(1, skin, s * .95, -.55, 0, 1.35, .62, .4, 18), b = noCast(sph(1, skinD, s * .95, -.55, .2, .95, .36, .3, 16)); a.rotation.z = b.rotation.z = -s * .55; f.add(a, b); h.add(f); return f; });
  AL.stalk = new T.Group(); AL.stalk.position.set(0, 4.35, -.1); AL.stalk.add(rot(cyl(.09, .15, 1.2, skin, .12, .55, 0, 10), 0, 0, -.2), AL.bulb = sph(.34, M(0xf2c35a, { glow: .35 }), .26, 1.3, 0)); h.add(AL.stalk);
  [[-2.3, 2.5, 1.35], [-2.0, 2.95, 1.35], [2.3, 2.55, 1.35], [1.75, 3.35, 1.15]].forEach((p, i) => h.add(noCast(sph(.2 + .05 * (i % 2), skinD, p[0], p[1], p[2], 1, 1, .35, 10))));
  AL.eyes = [-1.25, 0, 1.25].map((x, i) => { const e = new T.Group(); e.position.set(x, i === 1 ? 2.55 : 1.95, i === 1 ? 2.13 : 1.98); const b = noCast(sph(1, ink, 0, 0, 0, i === 1 ? .3 : .36, i === 1 ? .38 : .46, .12, 18)), sh = noCast(sph(.1, SM(0xffffff), -.1, .15, .12)); e.add(b, sh); h.add(e); return e; });
  AL.brows = [-1.25, 1.25].map(x => { const b = noCast(rot(cap(.07, .55, skinD, x, 2.72, 2.0), 0, 0, PI / 2)); h.add(b); return b; });
  const mm = c => { h.add(noCast(c)); return c; };
  AL.mouth = { smile: mm(rot(tor(.5, .055, ink, 0, 1.12, 2.13, PI, 18), .12, 0, PI)), flat: mm(rot(cap(.05, .7, ink, 0, .82, 2.03), 0, 0, PI / 2)), oh: mm(sph(1, ink, 0, .78, 1.98, .24, .3, .1, 14)), worry: mm(rot(tor(.42, .055, ink, 0, .58, 1.98, PI, 18), 0, 0, 0)) };
  [-1, 1].forEach(s => h.add(noCast(sph(1, SM(0xc9a0d4), s * 2.15, 1.2, 1.6, .4, .22, .12, 12))));
  g.traverse(o => o.castShadow = false);
  AL.mood = 'smile'; AL.moodT = 0; AL.look = V3(0, 0, 0);
  // arms + hands
  AL.hands = [-1, 1].map(s => {
    const H = new T.Group(); W.scene.add(H);
    H.add(sph(1, skin, 0, 1.55, -.05, .72, .78, .5, 20), sph(1, skin, 0, 2.15, -.1, .46, .5, .42, 14));
    const fing = [[-.42, .06], [0, .12], [.42, .06]].map(p => { const f = new T.Group(); f.position.set(p[0], 1.25, p[1]); f.add(cap(.2, .72, skin, 0, -.42, 0), noCast(sph(.16, skinD, 0, -.86, .1, .8, .6, .6, 10))); H.add(f); return f; });
    const th = new T.Group(); th.position.set(-s * .6, 1.55, .25); th.add(cap(.2, .5, skin, 0, -.34, 0)); H.add(th);
    const cf = cyl(.66, .74, .55, cuff, 0, 2.65, -.12, 18), up = cyl(.8, .66, 1, knit, 0, 0, 0, 16), fo = cyl(.68, .62, 1, knit, 0, 0, 0, 16), el = sph(.7, knit, 0, 0, 0); H.add(cf); H.scale.setScalar(.86); W.scene.add(up, fo, el);
    return { s, H, fing, th, up, fo, el, pos: V3(s * 3.6, 2.2, -3), tgt: V3(s * 3.6, 2.2, -3), grip: 0, g: 0, busy: null };
  });
}
const _a = V3(), _b = V3(), _c = V3(), UP = V3(0, 1, 0);
function limb(m, a, b) { m.position.addVectors(a, b).multiplyScalar(.5); _c.subVectors(b, a); const l = _c.length(); m.scale.y = l; m.quaternion.setFromUnitVectors(UP, _c.multiplyScalar(-1 / (l || 1))); }
W.restY = 2.2; W.restX = 3.4;
AL.update = (dt, t, focus) => {
  AL.look.lerp(focus, 1 - Math.exp(-dt * 3));
  const hd = AL.head; hd.rotation.y = lerp(hd.rotation.y, clamp(AL.look.x * .055, -.4, .4), .1); hd.rotation.x = lerp(hd.rotation.x, .3, .1); hd.rotation.z = sin(t * .6) * .035 + (AL.mood === 'worry' ? .1 : 0);
  hd.rotation.x = .22; hd.position.y = 6.1 + sin(t * 1.3) * .06; AL.g.position.x = lerp(AL.g.position.x, clamp(AL.look.x * .12, -.8, .8), .03);
  AL.fins.forEach((f, i) => f.rotation.z = (i ? 1 : -1) * (sin(t * 1.7 + i) * .06 + (AL.mood === 'smile' ? .16 : AL.mood === 'oh' ? .4 : -.18)));
  AL.stalk.rotation.z = sin(t * 2.1) * .1; AL.stalk.rotation.x = sin(t * 1.6) * .07;
  if (AL.moodT > 0 && (AL.moodT -= dt) <= 0) AL.mood = 'smile';
  Object.keys(AL.mouth).forEach(k => AL.mouth[k].visible = k === AL.mood);
  const bl = t % 4.3 < .13 ? .08 : 1; AL.eyes.forEach((e, i) => { e.scale.y = bl * (AL.mood === 'oh' ? 1.18 : 1); });
  AL.brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = PI / 2 + s * (AL.mood === 'worry' ? -.35 : AL.mood === 'flat' ? .25 : -.05); b.position.y = 2.72 + (AL.mood === 'oh' ? .25 : 0); });
  AL.hands.forEach(h => {
    const s = h.s; if (!h.busy) { h.tgt.set(s * W.restX, W.restY - .35 + sin(t * 1.1 + s) * .04, -2.75); h.grip = .15; }
    h.pos.lerp(h.tgt, 1 - Math.exp(-dt * (h.spd || 7))); h.g = lerp(h.g, h.grip, 1 - Math.exp(-dt * 14));
    h.H.position.copy(h.pos); h.H.rotation.set(h.busy ? .12 : .3, s * .12, 0);
    h.fing.forEach((f, i) => { f.rotation.x = .1 - h.g * .55; f.children[0].rotation.x = 0; f.rotation.z = (i - 1) * .14 * (1 - h.g); }); h.th.rotation.set(-.1 + h.g * .15, 0, s * (.45 - h.g * .85) * -1);
    _a.set(AL.g.position.x + s * 2.7, 1.5, -6.6); _b.copy(h.pos).add(V3(0, 2.4, -.12));
    const d = _b.distanceTo(_a), e = V3().addVectors(_a, _b).multiplyScalar(.5); e.x += s * Math.max(.4, 3.2 - d * .2); e.y += Math.max(.4, 1.5 - d * .08);
    limb(h.up, _a, e); limb(h.fo, e, _b); h.el.position.copy(e);
  });
};
AL.feel = (m, d = 3) => { AL.mood = m; AL.moodT = d; };

/* ---- habitat ---- */
const LOOK = [
  { H: 1.7, front: .62, wall: 0xc4956a, wallD: 0xa87650, rim: 0xdcb083, floor: 0xd2a67a, t: .1 },
  { H: 2.0, front: .5, wall: 0x9bb5b4, wallD: 0xb98d62, rim: 0xd8a878, floor: 0xead9b8, skirt: 0x4d7276, t: .16 },
  { H: 2.5, front: .45, wall: 0xf0dcc0, wallD: 0xfbf3d9, rim: 0xfffaf0, floor: 0xd9b48a, skirt: 0xb5604f, t: .16 },
  { H: 2.7, front: .55, wall: 0xcfe9e4, wallD: 0xf2c35a, rim: 0xf2c35a, floor: 0xf1e4cb, skirt: 0x3b6a72, t: .14, glass: 1 }
];
const FLOORS = { 3: 0xb9d9d6, 4: 0xeed9a8, 5: 0xc3cf9f, 6: 0xc9ab8a, 7: 0xcdbbd6, 8: 0x8f9cc4 }, WALLS = { 3: 0x8fc0c0, 4: 0xefcf8e, 5: 0xb5c99a, 6: 0xd3a98a, 7: 0xbfa8cf, 8: 0x7c8abc };
W.buildHab = (tier, rooms) => {
  if (W.hab) W.scene.remove(W.hab);
  const g = W.hab = new T.Group(), L = LOOK[tier], own = i => i >= 0 && i < rooms; W.scene.add(g); W.tier = tier; W.rooms = rooms;
  const at = (c, r) => CELL.findIndex(a => a[0] === c && a[1] === r);
  const maxR = Math.max(...CELL.slice(0, rooms).map(a => a[1])); W.frontZ = maxR * RW + HALF;
  const xs = CELL.slice(0, rooms).map(a => (a[0] - 1) * RW); W.minX = Math.min(...xs) - HALF; W.maxX = Math.max(...xs) + HALF;
  W.restY = L.H; W.restX = rooms > 1 ? 3.7 : 1.75;
  const glassM = L.glass ? M(0xcfeeee, { transparent: true, opacity: .32, depthWrite: false }) : null;
  for (let i = 0; i < rooms; i++) {
    const [c, r] = CELL[i], { x, z } = rc(i), fc = tier ? (FLOORS[i] || L.floor) : [0xd2a67a, 0xcb9d72, 0xd8c3b4][i] || L.floor, wc = tier ? (i > 2 && !L.glass ? WALLS[i] : L.wall) : (i === 2 ? 0xb9756a : L.wall);
    g.add(noCast(box(RW, .2, RW, fc, x, -.1, z)));
    if (tier) for (let k = -2; k <= 2; k++) g.add(noCast(box(i === 3 || i === 5 ? 0 : RW - .1, .004, .02, new T.Color(fc).multiplyScalar(.9).getHex(), x, .003, z + k)));
    else { g.add(noCast(box(.5, .006, RW, 0xe2c294, x, .004, z))); g.add(noCast(box(RW, .005, .03, 0xb58a62, x, .003, z))); }
    if (i === 3 && tier) for (let k = -2; k <= 2; k++) { g.add(noCast(box(.03, .005, RW, 0xdaf0ec, x + k, .004, z)), noCast(box(RW, .005, .03, 0xdaf0ec, x, .004, z + k))); }
    const wallX = (zz, h, back) => { // wall running along x
      const T0 = L.t, o = back ? -T0 / 2 : T0 / 2;
      if (L.glass) { g.add(noCast(box(RW, h, .05, glassM, x, h / 2, zz + o)), box(RW + .1, .14, .2, L.rim, x, h, zz + o), box(RW + .1, .16, .2, L.skirt, x, .08, zz + o)); g.add(box(.12, h, .16, L.rim, x - HALF, h / 2, zz + o), box(.12, h, .16, L.rim, x + HALF, h / 2, zz + o)); return; }
      g.add(box(RW, h, T0, back ? wc : (tier ? L.wallD : 0xb98459), x, h / 2 - .02, zz + o));
      if (tier) { g.add(box(RW + .2, .13, T0 + .14, L.rim, x, h, zz + o)); if (back) { g.add(noCast(box(RW, .24, .05, L.skirt, x, .12, zz + .03)), noCast(box(RW, .05, .07, L.rim, x, .26, zz + .03))); if (tier === 1) [-1, 1].forEach(k => g.add(box(.16, h, .1, L.wallD, x + k * (HALF - .08), h / 2, zz + .04))); if (tier === 2) { for (let k = 0; k < 9; k++) g.add(noCast(box(.12, h - .3, .01, new T.Color(wc).multiplyScalar(.93).getHex(), x - 2.2 + k * .55, h / 2 + .1, zz + .008))); } } }
      else {
        g.add(noCast(box(RW, .03, T0 + .02, L.rim, x, h, zz + o)));
        if (back) { const f = box(RW, .07, 1.5, L.rim, x, h + .28, zz - .72); f.rotation.x = .4; g.add(f, noCast(rot(box(.5, .075, 1.5, 0xe9cf9f, x, h + .285, zz - .72), .4))); }
        else { g.add(noCast(box(.5, h, .02, 0xe9cf9f, x, h / 2, zz + T0 + .005))); if (i !== 2) { const a = grp(box(.6, .04, .02, 0x8a5c3c, 0, -.14, 0), box(.05, .18, .02, 0x8a5c3c, -.15, 0, 0), box(.05, .18, .02, 0x8a5c3c, .15, 0, 0), sph(.08, 0x8a5c3c, -.15, .1, 0, 1, .8, .1, 3), sph(.08, 0x8a5c3c, .15, .1, 0, 1, .8, .1, 3)); a.position.set(x + 1.6, h / 2, zz + T0 + .01); a.children.forEach(noCast); g.add(a, noCast(box(.8, .36, .02, 0xf6ecd2, x - 1.55, h / 2, zz + T0 + .005))); for (let k = 0; k < 8; k++) g.add(noCast(box(.025 + .02 * (k % 3 % 2), .2, .02, C.ink, x - 1.83 + k * .08, h / 2, zz + T0 + .015))); } else g.add(noCast(box(1.3, .3, .02, 0xf6ecd2, x + 1.4, h / 2, zz + T0 + .005))); }
      }
    };
    const wallZ = (xx, h, left) => {
      const T0 = L.t, o = left ? -T0 / 2 : T0 / 2;
      if (L.glass) { g.add(noCast(box(.05, h, RW, glassM, xx + o, h / 2, z)), box(.2, .14, RW + .1, L.rim, xx + o, h, z), box(.2, .16, RW + .1, L.skirt, xx + o, .08, z), box(.16, h, .12, L.rim, xx + o, h / 2, z + HALF)); return; }
      g.add(box(T0, h, RW + (tier ? 0 : T0 * 2), wc, xx + o, h / 2 - .02, z));
      if (tier) { g.add(box(T0 + .14, .13, RW + .2, L.rim, xx + o, h, z), noCast(box(.05, .24, RW, L.skirt, xx - o * .3, .12, z)), box(T0 + .1, h, .16, L.wallD, xx + o, h / 2, z + HALF)); }
      else { const f = box(1.3, .07, RW - .1, L.rim, xx + (left ? -.62 : .62), h + .1, z); f.rotation.z = left ? .28 : -.28; g.add(f); }
    };
    if (!own(at(c, r - 1))) wallX(z - HALF, L.H, true);
    if (!own(at(c, r + 1))) wallX(z + HALF, L.front, false);
    const oH = r === maxR && maxR > 0 ? L.H * .8 : L.H;
    if (!own(at(c - 1, r))) wallZ(x - HALF, c === 0 || rooms < 2 ? oH : L.front, true);
    if (!own(at(c + 1, r))) wallZ(x + HALF, c === 2 || rooms < 2 ? oH : L.front, false);
    const dv = tier ? L.rim : 0xb98459, dh = tier ? .5 : .55;
    if (own(at(c + 1, r))) [-1, 1].forEach(s => g.add(box(.12, dh, 1.45, tier ? L.wallD : dv, x + HALF, dh / 2, z + s * 1.775), tier ? noCast(box(.2, .08, 1.5, L.rim, x + HALF, dh, z + s * 1.775)) : null || new T.Group()));
    if (own(at(c, r + 1))) [-1, 1].forEach(s => g.add(box(1.45, dh * .7, .12, tier ? L.wallD : dv, x + s * 1.775, dh * .35, z + HALF), tier ? noCast(box(1.5, .08, .2, L.rim, x + s * 1.775, dh * .7, z + HALF)) : new T.Group()));
    if (tier >= 2 && r === 0) { const w = grp(box(1.3, 1.0, .08, tier === 3 ? L.rim : C.white, 0, 0, 0), box(1.12, .82, .09, 0xb9dbe0, 0, 0, .005), box(.06, .82, .1, C.white, 0, 0, .01), box(1.12, .06, .1, C.white, 0, 0, .01)); w.children.forEach(noCast); if (tier === 2) { w.position.set(x + (c === 1 ? 0 : (c - 1) * .2), 1.55, -HALF + .04); g.add(w); } }
  }
  if (tier === 3) for (let k = 0; k < 22; k++) { const u = k / 21; g.add(noCast(sph(.09, M(k % 2 ? C.sun : C.coral, { glow: .6 }), W.minX + u * (W.maxX - W.minX), L.H - .12 - abs(sin(u * PI * 3)) * .32, -HALF + .1, 1, 1.2, 1, 8))); }
  if (tier === 0 && rooms > 1) [2.5, -2.5].slice(rooms > 2 ? 0 : 1).forEach(x => g.add(noCast(box(.6, .02, .5, 0xe9e2c6, x, L.H + .03, -HALF - .03)), noCast(box(.55, .4, .015, 0xe9e2c6, x, .3, HALF + .125))));
  const cx = (W.minX + W.maxX) / 2, cz = (W.frontZ - HALF) / 2; W.cx = cx; W.cz = cz;
  const sc = W.sun.shadow.camera, e = 5.5 + rooms * .95; sc.left = -e - 1; sc.right = e + 1; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 60; sc.updateProjectionMatrix(); W.sun.target.position.set(cx, 0, cz); W.sun.position.set(cx - 9, 19, cz + 10);
};

/* ---- light of day. t: 0 morning ... .6 sunset ... .74 night ... 1 ---- */
const KEYS = [
  [0, 0xf6e6d8, 0xffeedd, 0xffd9b0, .60, .44], [.08, 0xcfe3e0, 0xf6f1ff, 0xfffaf0, .62, .43], [.54, 0xcfe3e0, 0xf6f1ff, 0xfffaf0, .62, .43], [.66, 0xf0b99c, 0xf2c4c4, 0xffb98a, .60, .46],
  [.76, 0x3b4272, 0xb3b0dc, 0xb4bcff, .47, .22], [.94, 0x3b4272, 0xb3b0dc, 0xb4bcff, .47, .22], [1, 0xf6e6d8, 0xffeedd, 0xffd9b0, .60, .44]];
const cA = new T.Color(), cB = new T.Color();
W.light = t => {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++; const a = KEYS[i], b = KEYS[i + 1], u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
  W.sky.material.color.copy(cA.set(a[1])).lerp(cB.set(b[1]), u); W.amb.color.copy(cA.set(a[2])).lerp(cB.set(b[2]), u); W.sun.color.copy(cA.set(a[3])).lerp(cB.set(b[3]), u);
  W.amb.intensity = lerp(a[4], b[4], u) * PI; W.sun.intensity = lerp(a[5], b[5], u) * PI;
  W.night = t > .66 && t < .76 ? (t - .66) / .1 : t >= .76 && t < .94 ? 1 : t >= .94 ? 1 - (t - .94) / .06 : 0;
  W.stars.material.opacity = W.night; W.earth.material.opacity = W.night; W.moons.forEach(m => m.material.opacity = .25 + .75 * W.night); W.scene.background = W.sky.material.color;
  W.halos.forEach(h => h.material.opacity = W.night * .34);
};

/* ---- little floating things ---- */
const tex = {};
function ptex(k) {
  if (tex[k]) return tex[k]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.translate(32, 32); x.lineCap = x.lineJoin = 'round';
  if (k === 'heart') { x.fillStyle = '#e0697a'; x.beginPath(); x.moveTo(0, 22); x.bezierCurveTo(-34, -2, -20, -28, 0, -10); x.bezierCurveTo(20, -28, 34, -2, 0, 22); x.fill(); }
  if (k === 'z') { x.strokeStyle = '#fffaf0'; x.lineWidth = 9; x.beginPath(); x.moveTo(-14, -16); x.lineTo(14, -16); x.lineTo(-14, 16); x.lineTo(14, 16); x.stroke(); }
  if (k === 'note') { x.fillStyle = x.strokeStyle = '#6f4d74'; x.lineWidth = 6; x.beginPath(); x.ellipse(-8, 16, 11, 8, -.3, 0, 7); x.fill(); x.beginPath(); x.moveTo(1, 14); x.lineTo(1, -20); x.quadraticCurveTo(16, -14, 16, 0); x.stroke(); }
  if (k === 'glow') { const g = x.createRadialGradient(0, 0, 2, 0, 0, 32); g.addColorStop(0, 'rgba(255,214,140,.9)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(-32, -32, 64, 64); }
  if (k === 'stink') { x.strokeStyle = '#8a9a5a'; x.lineWidth = 6; [-12, 8].forEach(o => { x.beginPath(); x.moveTo(o, 22); x.bezierCurveTo(o + 14, 8, o - 10, -6, o + 4, -22); x.stroke(); }); }
  if (k === 'steam') { x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(0, 0, 18, 0, 7); x.fill(); }
  if (k === 'star') { x.fillStyle = '#f2c35a'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 27, a = i * PI / 5 - PI / 2; x.lineTo(cos(a) * r, sin(a) * r); } x.fill(); }
  if (k === 'bubble') { x.fillStyle = 'rgba(255,255,255,.55)'; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 22, 0, 7); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return tex[k] = t;
}
W.puff = (k, p, o = {}) => {
  if (W.fx.length > 120) return; const m = new T.Sprite(new T.SpriteMaterial({ map: ptex(k), transparent: true, depthWrite: false })); const s = o.s || .3; m.scale.set(s, s, s); m.position.copy(p); m.renderOrder = 5; W.scene.add(m);
  W.fx.push({ m, v: o.v || V3((Math.random() - .5) * .3, .6, 0), l: o.l || 1.4, t: 0, g: o.g || 0, w: o.w || 0 });
};
const confC = [C.coral, C.sun, C.teal, C.plum, C.sage];
W.confetti = (p, n = 26) => { for (let i = 0; i < n; i++) { const m = noCast(box(.1, .1, .02, confC[i % 5], p.x, p.y, p.z)); m.receiveShadow = false; W.scene.add(m); const a = Math.random() * 6.28, s = 1 + Math.random() * 2; W.fx.push({ m, v: V3(cos(a) * s, 3 + Math.random() * 3, sin(a) * s), l: 1.9, t: 0, g: 7, spin: 6 + Math.random() * 6 }); } };
W.fxTick = dt => { for (let i = W.fx.length - 1; i >= 0; i--) { const f = W.fx[i]; f.t += dt; f.v.y -= f.g * dt; f.m.position.addScaledVector(f.v, dt); if (f.w) f.m.position.x += sin(f.t * 5) * f.w * dt; if (f.spin) { f.m.rotation.x += f.spin * dt; f.m.rotation.y += f.spin * dt; } else f.m.material.opacity = Math.min(1, (f.l - f.t) * 2); if (f.t > f.l) { W.scene.remove(f.m); if (!f.spin) f.m.material.dispose(); W.fx.splice(i, 1); } } };

/* ---- pictures of items for menus, drawn from the real models ---- */
const Thumb = { cache: {}, get(id) {
  if (this.cache[id]) return this.cache[id];
  if (!this.r) { this.r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); this.r.setSize(192, 192); this.s = new T.Scene(); this.s.add(new T.AmbientLight(0xf6f1ff, .64 * PI)); const d = new T.DirectionalLight(0xfffaf0, .43 * PI); d.position.set(-4, 8, 6); this.s.add(d); this.c = new T.PerspectiveCamera(24, 1, .1, 60); }
  const o = (G[(D.items[id] && D.items[id].alias) || id] || G.button)(); this.s.add(o); const b = new T.Box3().setFromObject(o), c = b.getCenter(V3()), r = b.getSize(V3()).length() / 2;
  this.c.position.set(c.x - r * .9, c.y + r * 2.4, c.z + r * 4.6); this.c.lookAt(c); this.r.render(this.s, this.c); this.s.remove(o); return this.cache[id] = this.r.domElement.toDataURL();
} };

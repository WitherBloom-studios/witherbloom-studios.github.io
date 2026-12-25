/* HUMANARIUM: the room you live in, you, and the habitat on your table */
'use strict';
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const RW = 5, HALF = 2.5;
const CELL = [[1,0],[0,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]];      // order rooms are added
const rc = i => i >= 20 ? XC[i - 20] || { x: 0, z: 0 } : W.big ? { x: 0, z: 0 } : ({ x: (CELL[i][0] - 1) * RW, z: CELL[i][1] * RW });
const roomAt = (x, z) => { const b = roomAt0(x, z); if (!XC.length || b >= 0 && b < nR()) return b; const i = XC.findIndex(c => abs(x - c.x) <= HALF && abs(z - c.z) <= HALF); return i < 0 ? b : 20 + i; };
const roomAt0 = (x, z) => { if (W.big) return abs(x) < 5 && abs(z) < 2.5 ? 0 : -1; const c = Math.floor((x + 7.5) / RW), r = Math.floor((z + 2.5) / RW); if (c < 0 || c > 2 || r < 0 || r > 2) return -1; return CELL.findIndex(a => a[0] === c && a[1] === r); };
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
  const bg = new T.Group(), B = (...o) => o.forEach(m => bg.add(noCast(m))); let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  // wooden table with planks and grain
  s.add(W.table = noCast(box(90, 1, 60, 0xd9c2a6, 0, -.62, 17.5)));
  for (let z = -11; z < 46; z += 4.6) B(box(90, .01, .05, 0xc5a988, 0, -.114, z)); for (let i = 0; i < 150; i++) { const z = -11 + R() * 40, x = (R() - .5) * 50; B(box(1 + R() * 4, .006, .025 + R() * .03, R() > .5 ? 0xcfb494 : 0xe2cdb3, x, -.116, z)); } for (let i = 0; i < 26; i++) B(box(.05, .01, 4.6, 0xc5a988, (R() - .5) * 60, -.114, -8.7 + Math.floor(R() * 11) * 4.6)); [[-9.5, 9], [10.5, 7.5], [-14, 2], [15, 14]].forEach(k => [1, .68, .36].forEach(q => { const o = rot(tor(.42 * q, .016, 0xc09f7c, k[0], -.112, k[1]), PI / 2, 0, 0); o.scale.set(1.7, 1, 1); B(o); }));
  // your things on the table
  const mug = grp(cyl(2, 1.8, 4.6, C.teal, 0, 2.3, 0, 30), cyl(2.02, 2.02, .3, C.cream, 0, 3.7, 0, 30), cyl(1.93, 1.92, .12, C.cream, 0, 1.2, 0, 30), tor(1.2, .3, C.teal, 2.3, 2.3, 0), tor(1.92, .1, 0x5b9c9e, 0, 4.6, 0).rotateX(PI / 2), noCast(cyl(1.8, 1.8, .05, 0x7a4f3c, 0, 4.4, 0, 30)), noCast(tor(1.1, .05, 0x9a6b50, 0, 4.43, 0).rotateX(PI / 2))); [0, 1.05, 2.1, 3.14, 4.2, 5.25].forEach(a => mug.add(noCast(sph(.24, C.sun, cos(a) * 1.93, 2.5, sin(a) * 1.93, 1, 1, 1, 10)))); mug.position.set(12.4, -.12, -4.5); s.add(bake(mug));
  const bk = grp(box(5, .7, 3.6, C.rose, 0, .35, 0), box(4.8, .5, 3.45, C.cream, .15, .35, .1), box(4.4, .6, 3.2, C.tealD, .2, 1.0, 0), box(4.25, .42, 3.1, C.cream, .3, 1.0, .1), noCast(box(2.2, .02, .35, C.sun, .2, 1.31, .2)), noCast(box(1.4, .02, .18, C.cream, .2, 1.31, .75)), noCast(rot(box(.3, .03, 1.2, C.coral, 1.3, .7, 1.9), .35))); for (let k = 0; k < 4; k++) bk.add(noCast(box(4.7, .02, .02, 0xd9cba4, .15, .2 + k * .1, 1.83))); bk.position.set(-20.5, -.12, 1.6); bk.rotation.y = .3; s.add(bake(bk));
  const nb = grp(box(5.4, .3, 4, C.coral, 0, .15, 0), box(5.1, .28, 3.8, C.white, .1, .2, 0), noCast(box(.05, .01, 3.6, 0xe4b7a8, -1.7, .345, 0))); for (let k = 0; k < 8; k++) nb.add(noCast(box(3.9, .01, .03, 0xc9d6dc, .5, .345, -1.5 + k * .42)), noCast(rot(tor(.17, .035, C.steel, -2.55, .3, -1.6 + k * .45), 0, PI / 2, 0))); // a doodle of a human, badly observed
  const ik = 0x4a5470; nb.add(noCast(tor(.34, .03, ik, .2, .35, -.7).rotateX(PI / 2)), noCast(box(.05, .012, .9, ik, .2, .35, .1)), noCast(rot(box(.05, .012, .8, ik, -.05, .35, .8), 0, -.5)), noCast(rot(box(.05, .012, .8, ik, .45, .35, .8), 0, .5)), noCast(rot(box(.9, .012, .05, ik, .2, .35, -.1), 0, .15)), noCast(box(.8, .012, .05, C.coral, 1.5, .35, -.75)), noCast(rot(box(.9, .012, .04, C.coral, 1.0, .35, -.6), 0, .6))); nb.position.set(-12.2, -.12, 4.6); nb.rotation.y = .22; s.add(bake(nb));
  const pc = grp(rot(cyl(.15, .15, 3.6, C.sun, 0, 0, 0, 6), 0, 0, PI / 2), rot(cyl(.15, .02, .5, 0xf0d9b5, 2.05, 0, 0, 6), 0, 0, PI / 2), rot(cyl(.17, .17, .3, C.rose, -1.95, 0, 0, 10), 0, 0, PI / 2), rot(cyl(.165, .165, .16, C.steel, -1.75, 0, 0, 10), 0, 0, PI / 2)); pc.position.set(-10.4, .05, 8.2); pc.rotation.y = .5; s.add(bake(pc));
  const ck = grp(cyl(2, 1.5, .3, C.cream, 0, .15, 0, 28), noCast(tor(1.8, .04, C.teal, 0, .31, 0).rotateX(PI / 2))); [[-.5, .3, .2], [.6, .3, -.4], [.1, .62, .1]].forEach(k => { ck.add(cyl(.85, .8, .28, 0xd09a5c, k[0], k[1] + .15, k[2], 16)); for (let i = 0; i < 6; i++) ck.add(noCast(sph(.09, 0x6b4634, k[0] + cos(i * 2.4) * .5 * (.4 + i * .12), k[1] + .3, k[2] + sin(i * 2.4) * .5 * (.4 + i * .12), 1, .6, 1, 7))); }); ck.position.set(12.2, -.12, 4.2); s.add(bake(ck));
  const lp = grp(cyl(1.2, 1.35, .3, C.coral, 0, .15, 0, 24), rot(cyl(.12, .12, 4.6, C.brick, .75, 2.3, 0, 10), 0, 0, -.33), sph(.24, C.brick, 1.5, 4.45, 0), rot(cyl(.11, .11, 3, C.brick, .3, 5.2, 0, 10), 0, 0, 1.05), rot(cyl(.45, 1.35, 1.3, C.coral, -1.2, 5.6, 0, 22), 0, 0, -.4), noCast(rot(cyl(1.25, 1.25, .04, M(0xffe6a8, { glow: .75 }), -1.44, 4.98, 0, 22), 0, 0, -.4))); lp.position.set(18.2, -.12, -1.6); lp.scale.setScalar(1.15); s.add(bake(lp)); W.props = [mug, bk, nb, pc, ck, lp]; W.props.forEach(o => { o.x0 = o.position.x; }); W.halos0 = [[16.3, 5, -1.4, 9], [15.4, .1, -.6, 11]];
  const pl = grp(cyl(1.3, .95, 2, C.lilac, 0, 1, 0, 22), cyl(1.42, 1.42, .35, C.plum, 0, 2, 0, 22), noCast(cyl(1.2, 1.2, .05, 0x6e4b3a, 0, 2.18, 0, 20))); W.sway = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, lf = grp(rot(cyl(.05, .08, 2.6, 0x4f8a78, 0, 1.3, 0, 6), 0, 0, 0), noCast(sph(.5, i % 2 ? 0x6fb09a : 0x86c2a4, 0, 2.7, 0, .75, 1.15, .3, 12)), noCast(sph(.2, C.rose, 0, 2.75, .12, .9, 1.2, .4, 10))); lf.position.y = 2.1; lf.rotation.set(sin(a) * .5, -a, cos(a) * .5); bake(lf); pl.add(lf); W.sway.push([lf, lf.rotation.x, lf.rotation.z, i]); } pl.position.set(-18.5, -.12, -5.5); s.add(bake(pl, 0, W.sway.map(q => q[0])));
  // window, hills, trees, clouds, two moons
  W.sky = new T.Mesh(new T.PlaneGeometry(260, 120), new T.MeshBasicMaterial({ color: 0xcfe3e0 })); W.sky.position.set(0, 10, -62); s.add(W.sky);
  // a crooked little alien town on the hills
  [[-26, 7.3, -32, 1], [-20.5, 6.4, -32, .8], [20, 5.5, -32, .9], [1, 6, -34, .8]].forEach((a, i) => { B(cyl(.55 * a[3], .7 * a[3], 2 * a[3], C.cream, a[0], a[1], a[2], 12), sph(.8 * a[3], i % 2 ? C.teal : C.coral, a[0], a[1] + 1.1 * a[3], a[2], 1, .75, 1, 12), cyl(.03, .04, .8, C.woodD, a[0], a[1] + 2 * a[3], a[2], 5)); const w = noCast(sph(.2 * a[3], M(0xffdf94, { glow: .5 }), a[0], a[1] + .3, a[2] + .62 * a[3], 1, 1, .3, 10)); s.add(w); });
  W.moons = [[-8.5, 24.5, 3.1, 0xf6e3b8], [-1.5, 28.5, 1.4, 0xe9b9a4]].map(a => { const m = new T.Mesh(new T.CircleGeometry(a[2], 32), new T.MeshBasicMaterial({ color: a[3], transparent: true })); m.position.set(a[0], a[1], -58); s.add(m); return m; });
  W.earth = new T.Mesh(new T.CircleGeometry(.62, 24), new T.MeshBasicMaterial({ color: 0x6fb6ee, transparent: true })); W.earth.position.set(13, 30, -57); s.add(W.earth);
  W.clouds = [[-20, 17, -54, 1.5], [6, 21, -55, 1.1], [26, 15.5, -54, 1.7], [-38, 22, -55, 1.2]].map(a => { const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 }), g = new T.Group(); [[0, 0, 2, 1], [1.9, -.15, 1.5, .8], [-1.9, -.2, 1.4, .75], [.7, .6, 1.4, .9]].forEach(k => { const c = new T.Mesh(geo('cl', () => new T.CircleGeometry(1, 24)), m); c.scale.set(k[2], k[3], 1); c.position.set(k[0], k[1], 0); g.add(c); }); m.depthWrite = false; m.opacity = .6; g.position.set(a[0], a[1], a[2]); g.scale.setScalar(a[3]); s.add(g); return g; });
  W.birds = [0, 1, 2].map(i => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: 0x6d5a78, side: 2 }); g.w = [-1, 1].map(k => { const p = new T.Group(), q = new T.Mesh(geo('bw' + k, () => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, -.16, 0, 0, .2, k * .95, 0, .1], 3))), m); p.add(q); g.add(p); return p; }); s.add(g); return g; });
  const sp = []; for (let i = 0; i < 130; i++) sp.push((Math.sin(i * 91.7) * .5) * 130, 12 + abs(Math.sin(i * 37.3)) * 38, -60);
  W.stars = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(sp, 3)), new T.PointsMaterial({ color: 0xfff6dd, size: 3, sizeAttenuation: false, transparent: true })); s.add(W.stars);
  const F = 0xf5ead2; [-30, -15, 0, 15, 30].forEach(x => B(box(.7, 44, .7, F, x + 5, 12, -17), box(.2, 44, .1, 0xe3d3b2, x + 5, 12, -16.6))); [2.2, 21].forEach(y => B(box(90, .8, .8, F, 0, y, -17))); B(box(90, 1.4, 3, 0xe6d6bb, 0, 1, -15.8), box(90, .18, 3.3, F, 0, 1.75, -15.7), box(90, 14, 1, 0xb8cdc6, 0, -6.4, -15)); for (let x = -44; x < 45; x += 2.2) B(box(.06, 8, .02, 0xa9c1b9, x, -3.8, -14.48));
  // sill clutter and curtains
  [[-6.5, C.coral], [-4.9, C.sun], [22, C.plum]].forEach(a => B(cyl(.5, .4, .9, a[1], a[0], 2.3, -15.4, 14), sph(.5, C.leaf, a[0], 3.0, -15.4, 1, .9, 1, 10), sph(.32, C.sage, a[0] + .3, 3.35, -15.3, 1, 1, 1, 9), sph(.16, C.rose, a[0] - .2, 3.5, -15.1, 1, 1, 1, 8)));
  s.add(bake(bg)); W.curt = [-1, 1].map(k => { const g = new T.Group(); for (let i = 0; i < 7; i++) g.add(noCast(cyl(.62, .8, 22, i % 2 ? 0xdf9f8d : 0xd38e7e, k * (i * .95), -11, (i % 2) * .35, 10))); g.add(noCast(box(7.6, .7, 1.2, C.sun, k * 2.8, -14.2, .2))); g.position.set(k * 19.5, 24, -14.6); bake(g); s.add(g); return g; });
  // warm window light lying across the table
  W.beam = new T.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: .3, depthWrite: false }); [[-6, 0], [3.4, 0], [12.8, 0]].forEach(a => { const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 7.6, 0, 0, 12.4, 0, 14, 0, 0, 0, 12.4, 0, 14, 4.8, 0, 14].map((v, i) => i % 3 === 2 ? v : v), 3)); const m = new T.Mesh(g, W.beam); W.beam.side = 2; m.position.set(a[0] - 11, -.105, 3); m.renderOrder = 1; s.add(m); });
  W.motes = []; for (let i = 0; i < 26; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: ptex('mote'), transparent: true, depthWrite: false, opacity: 0 })); m.scale.setScalar(.09 + R() * .08); m.raycast = () => { }; s.add(m); W.motes.push([m, (R() - .5) * 18, 1 + R() * 6, -3 + R() * 12, R() * 9]); }
  W.deskG = new T.Group(); [...s.children].forEach(o => { if (!o.isLight && o !== W.sun.target && o !== W.sky) W.deskG.add(o); }); s.add(W.deskG);
  buildAlien();
  W.fx = []; W.halos = []; W.halos0 = W.halos0.map(h => { const m = new T.Sprite(new T.SpriteMaterial({ map: ptex('glow'), transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, opacity: 0 })); m.position.set(h[0], h[1], h[2]); m.scale.setScalar(h[3]); m.raycast = () => { }; s.add(m); return m; });
  W.resize();
};
/* ---- hills and trees, dressed for the season ---- */
W.land = (P, name) => {
  if (W.landG) { W.landG.parent && W.landG.parent.remove(W.landG); unbake(W.landG); } const g = new T.Group(), B = (...o) => o.forEach(m => g.add(noCast(m)));
  const hill = (x, z, r, h, c) => { const m = noCast(mesh(geo('hill', () => new T.SphereGeometry(1, 44, 22)), M(c), x, -9, z)); m.scale.set(r, h, r * .6); g.add(m); };
  [[-34, -48, 14, 21, P.far[0]], [-8, -52, 17, 24, P.far[1]], [22, -50, 15, 22, P.far[0]], [44, -48, 13, 19, P.far[1]]].forEach(a => hill(...a));
  [[-24, -38, 10, 17, P.mid[0]], [-3, -40, 12, 15.5, P.mid[1]], [14, -38, 9, 17.5, P.mid[0]], [33, -38, 11, 16, P.mid[1]]].forEach(a => hill(...a));
  [[-14, -31, 7, 12, P.near[0]], [8, -31, 8, 12.5, P.near[1]], [26, -31, 6, 11, P.near[0]], [-32, -31, 8, 12, P.near[1]]].forEach(a => hill(...a));
  const tree = (x, y, z, k, c) => { B(cyl(.12 * k, .18 * k, 1.6 * k, P.trunk, x, y, z, 7)); if (c % 2) B(sph(1.0 * k, P.ball[0], x, y + 1.5 * k, z, 1, .85, 1, 10), sph(.7 * k, P.ball[1], x + .6 * k, y + 1.1 * k, z + .2, 1, .85, 1, 10), sph(.65 * k, P.ball[2], x - .6 * k, y + 1.2 * k, z + .2, 1, .85, 1, 10)); else B(cyl(.05 * k, .9 * k, 1.5 * k, P.fir[0], x, y + 1.2 * k, z, 9), cyl(.03 * k, .7 * k, 1.3 * k, P.fir[1], x, y + 1.9 * k, z, 9)); };
  [[-17, 2.7, -28, 1.1, 0], [-12.5, 3.1, -28, 1.3, 1], [-9.5, 1.5, -27, .9, 0], [4.5, 2.6, -27, 1.1, 1], [8.5, 3.5, -27, 1.2, 0], [12, 2.3, -27, .9, 1], [24, 1.9, -28, 1.2, 0], [28.5, 1.5, -28, 1, 1], [-29, 2.8, -28, 1.2, 1], [-26, 1.6, -28, 1, 0], [-23, 7.6, -33, .9, 0], [15, 8.2, -33, .9, 0], [17, 7.6, -33, .8, 0], [-4, 6.1, -34, .9, 1]].forEach(a => tree(...a));
  if (name === 'winter') { B(box(90, .34, .9, 0xf6f8fb, 0, 2.72, -17.3)); for (let i = 0; i < 26; i++) B(sph(.7 + (i * 7 % 5) * .12, 0xf6f8fb, -40 + i * 3.2, 2.72, -17.35, 1.5, .42, .6, 9)); [-30, -15, 0, 15, 30].forEach(x => B(sph(.8, 0xf6f8fb, x + 5.9, 2.8, -17.1, 1, .9, .5, 10), sph(.8, 0xf6f8fb, x + 4.1, 2.8, -17.1, 1, .7, .5, 10))); [[-26, 7.3, -32, 1], [-20.5, 6.4, -32, .8], [20, 5.5, -32, .9], [1, 6, -34, .8]].forEach(a => B(sph(.82 * a[3], 0xf6f8fb, a[0], a[1] + 1.32 * a[3], a[2], 1, .6, 1, 12))); }
  if (name === 'spring' || name === 'summer') for (let i = 0; i < 30; i++) B(sph(.17, [0xf3e3a0, 0xf6f1ee, 0xe9a6b8][i % 3], -30 + i * 2.1, 2.2 + sin(i * 2.7) * .5, -24.6, 1, 1, 1, 6));
  bake(g); W.landG = g; (W.deskG || W.scene).add(g);
};
W.resize = () => { const w = innerWidth, h = innerHeight; W.ren.setSize(w, h, false); W.cam.aspect = w / h; W.cam.updateProjectionMatrix(); };

/* ---- the world moves a little ---- */
W.live = (dt, t) => {
  W.matTick(dt);
  W.sway.forEach(q => { q[0].rotation.x = q[1] + sin(t * 1.1 + q[3]) * .05; q[0].rotation.z = q[2] + sin(t * .9 + q[3] * 1.7) * .06; });
  W.clouds.forEach((c, i) => { c.position.x += dt * (.22 + i * .06); if (c.position.x > 48) c.position.x = -48; });
  W.curt.forEach((c, i) => { c.rotation.z = sin(t * .55 + i * 2) * .012; c.scale.x = 1 + sin(t * .8 + i) * .02; });
  W.birds.forEach((b, i) => { const u = (t * .035 + i * .035) % 1.6, day = 1 - W.night; b.visible = u < 1 && day > .4; b.position.set(-46 + u * 92, 16 + sin(u * 9 + i) * 1.6 + i * 1.1, -46 - i * 2); b.rotation.y = PI / 2; b.scale.setScalar(1.5); const f = sin(t * 7 + i * 2) * .6; b.w[0].rotation.z = -f; b.w[1].rotation.z = f; });
  W.beam.opacity = .3 * (1 - W.night) * (.9 + sin(t * .4) * .1); W.halos0.forEach(h => h.material.opacity = W.night * .42);
  W.motes.forEach(m => { const n = W.night > .5; m[0].position.set(m[1] + sin(t * .3 + m[4]) * 1.2, m[2] + sin(t * .4 + m[4] * 2) * .8, m[3] + cos(t * .25 + m[4]) * .9); m[0].material.opacity = n ? Math.max(0, sin(t * 1.4 + m[4] * 3)) * .9 : .4 + sin(t + m[4]) * .2; m[0].material.color.set(n ? 0xffe27a : 0xffffff); });
  if (W.deskG.visible && Math.random() < dt * 1.6) W.puff('steam', V3(W.props[0].position.x + (Math.random() - .5) * 1.6, 4.8, -4.5), { s: .9, l: 3.2, w: .5, v: V3(0, .75, 0), a: .35 });
};

/* ---- you ---- */
const AL = { face: V3(0, 4.6, -5), off: 0, A: { hx: 0, hy: 0, hz: 0, gx: 0, ln: 0, by: 0, ear: 0 } };
/* a bendy sleeve that curves from shoulder to wrist */
class Sleeve {
  constructor(m, r0, r1) { this.N = 18; this.S = 14; this.r0 = r0; this.r1 = r1; const n = (this.N + 1) * (this.S + 1), g = new T.BufferGeometry(), ix = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3)); for (let i = 0; i < this.N; i++) for (let j = 0; j < this.S; j++) { const a = i * (this.S + 1) + j, b = a + this.S + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(ix); this.m = new T.Mesh(g, m); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; }
  set(a, e, b) {
    const P = this.m.geometry.attributes.position, Q = this.m.geometry.attributes.normal, p = V3(), d = V3(), u = V3(), v = V3(); let k = 0;
    for (let i = 0; i <= this.N; i++) { const t = i / this.N, s = 1 - t; p.set(0, 0, 0).addScaledVector(a, s * s).addScaledVector(e, 2 * s * t).addScaledVector(b, t * t); d.set(0, 0, 0).addScaledVector(a, -2 * s).addScaledVector(e, 2 * s - 2 * t).addScaledVector(b, 2 * t).normalize(); u.set(0, .25, 1).cross(d).normalize(); v.crossVectors(d, u); const fold = Math.exp(-((t - .52) ** 2) * 26) * sin(t * 62) * .035 + (t > .8 ? sin(t * 95) * .018 : 0), r = lerp(this.r0, this.r1, t) + (this.r0 < .1 ? 0 : sin(t * PI) * .06 + fold); for (let j = 0; j <= this.S; j++, k++) { const g = j / this.S * PI * 2, c = cos(g), z = sin(g); P.setXYZ(k, p.x + (u.x * c + v.x * z) * r, p.y + (u.y * c + v.y * z) * r, p.z + (u.z * c + v.z * z) * r); Q.setXYZ(k, u.x * c + v.x * z, u.y * c + v.y * z, u.z * c + v.z * z); } }
    P.needsUpdate = Q.needsUpdate = true;
  }
}
const AMOOD = { smile: { mc: .3, mw: .52, mo: 0, b: -.06, by: 0, ear: .16, h: 1 }, joy: { mc: .24, mw: .62, mo: .3, b: -.1, by: .14, ear: .42, h: .16, ar: 1 }, flat: { mc: 0, mw: .36, mo: 0, b: .2, by: -.05, ear: -.12, h: .85 }, oh: { mc: 0, mw: .22, mo: .28, b: -.1, by: .28, ear: .5, h: 1.18 }, worry: { mc: -.2, mw: .4, mo: 0, b: -.34, by: .1, ear: -.42, h: 1.05 }, focus: { mc: .08, mw: .24, mo: 0, b: .1, by: -.04, ear: .3, h: 1.08, mx: .08 } };
const AR = [3.35, 2.15, 2.2, 0, 1.75];
function buildAlien() {
  const skin = SM(0xa9b4e6), skinD = SM(0x8c98d4), skinL = SM(0xbcc5ee), knit = M(0x557a5c), knitD = M(0x47694f), cuff = SM(0xf1e3c4), ink = SM(0x28283c), add = (g, ...o) => o.forEach(m => g.add(m));
  const g = AL.g = new T.Group(); g.position.set(0, -1.75, -6.7); g.scale.setScalar(.8); W.scene.add(g); const bd = AL.bd = new T.Group(); g.add(bd);
  add(bd, sph(1, knit, 0, 1.0, 0, 4.7, 4.6, 2.6, 34)); for (let i = 0; i < 15; i++) { const a = -1.05 + i * .15; for (let k = 0; k < 9; k++) { const e = .98 - k * .13, x = 4.72 * cos(e) * sin(a), y = 1 + 4.62 * sin(e), z = 2.62 * cos(e) * cos(a); if (i % 3 === 1) add(bd, noCast(rot(sph(.13, knitD, x, y, z, .55, 1, .3, 7), 0, a, k % 2 ? .5 : -.5))); } }
  [[3.9, 2.0], [2.8, 2.42], [1.6, 2.62]].forEach(p => add(bd, noCast(sph(.25, cuff, 0, p[0], p[1])), noCast(sph(.05, SM(0xc9b48c), -.07, p[0], p[1] + .23)), noCast(sph(.05, SM(0xc9b48c), .07, p[0], p[1] + .23)))); add(bd, cyl(1.15, 1.4, 1.6, skin, 0, 5.6, .1, 24)); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; add(bd, noCast(rot(cap(.17, .34, cuff, sin(a) * 1.42, 5.08, .1 + cos(a) * 1.42), -cos(a) * .25, 0, sin(a) * .25))); } bake(bd, 0, [], 0);
  const h = AL.head = new T.Group(); h.position.set(0, 6.1, .1); g.add(h);
  add(h, sph(1, skin, 0, 1.75, 0, 3.35, 2.15, 2.2, 40), sph(1, skin, 0, 3.1, -.1, 2.3, 1.5, 1.8, 32), noCast(sph(1, skinL, -.7, 4.02, .75, .75, .3, .45, 14)));
  [[-2.3, 2.5, 1.35, .24], [-2.0, 2.98, 1.35, .18], [-2.62, 2.15, 1.12, .14], [2.3, 2.55, 1.35, .22], [1.75, 3.35, 1.15, .26], [2.25, 3.02, 1.1, .14], [-1.3, 3.75, .95, .16], [.9, 4.05, .8, .13]].forEach(p => add(h, noCast(sph(p[3], skinD, p[0], p[1], p[2], 1, 1, .35, 12)))); [-1, 1].forEach(s => { add(h, noCast(sph(1, SM(0xc9a0d4), s * 2.15, 1.2, 1.6, .42, .24, .12, 14))); [-.16, .02, .2].forEach(k => add(h, noCast(sph(.035, SM(0xb283c2), s * (2.15 + k), 1.2 + (k ? .03 : -.05), 1.74 - abs(k) * .3, 1, 1, .6, 6)))); });
  AL.fins = [-1, 1].map(s => { const f = new T.Group(); f.position.set(s * 2.95, 2.15, -.1); const a = sph(1, skin, s * .95, -.55, 0, 1.35, .62, .4, 22), b = noCast(sph(1, skinD, s * .95, -.55, .2, .95, .36, .3, 18)), c = noCast(sph(1, SM(0xc3a9dc), s * .9, -.52, .3, .55, .18, .24, 14)); a.rotation.z = b.rotation.z = c.rotation.z = -s * .55; f.add(a, b, c); bake(f, 0); h.add(f); return f; });
  AL.stalk = new T.Group(); AL.stalk.position.set(0, 4.35, -.1); AL.stalk.add(rot(cyl(.09, .15, .7, skin, .06, .3, 0, 10), 0, 0, -.16)); const tip = AL.tip = new T.Group(); tip.position.set(.12, .62, 0); tip.add(rot(cyl(.075, .09, .62, skin, .05, .28, 0, 10), 0, 0, -.2), AL.bulb = sph(.34, M(0xf2c35a, { glow: .35 }), .13, .82, 0)); AL.stalk.add(tip); h.add(AL.stalk);
  AL.eyes = [-1.25, 0, 1.25].map((x, i) => { const r = new Ribbon(0x28283c, AR, 15), m = i === 1; h.add(r.m); const gl = [noCast(sph(1, SM(0xffffff), 0, 0, 0, .1, .1, .05, 10)), noCast(sph(1, SM(0xffffff), 0, 0, 0, .045, .045, .03, 8))]; gl.forEach(o => h.add(o)); return { r, gl, x, y: m ? 2.55 : 1.95, w: m ? .29 : .35, hh: m ? .37 : .45 }; });
  AL.brows = [-1.25, 1.25].map(x => { const r = new Ribbon(0x7f8bc9, AR, 11); r.x = x; h.add(r.m); return r; }); AL.lips = new Ribbon(0x28283c, AR, 17); AL.tong = new Ribbon(0xd98aa8, AR, 11); h.add(AL.lips.m, AL.tong.m);
  AL.F = { ...AMOOD.smile, mx: 0, ar: 0 }; AL.v = {}; AL.gx = AL.gy = 0; AL.gt = 0;
  bake(h, 0, [...AL.fins, AL.stalk, ...AL.eyes.flatMap(e => [e.r.m, ...e.gl]), ...AL.brows.map(b => b.m), AL.lips.m, AL.tong.m]); g.traverse(o => o.castShadow = false); AL.mood = 'smile'; AL.moodT = 0; AL.look = V3(0, 0, 0);
  AL.hands = [-1, 1].map(s => {
    const H = new T.Group(); W.scene.add(H); H.scale.setScalar(.86);
    add(H, sph(1, skin, 0, 1.55, -.05, .72, .74, .48, 22), sph(1, skin, 0, 2.15, -.1, .46, .5, .42, 16), noCast(sph(.13, skinD, .2, 1.75, .4, 1, 1, .4, 10)), noCast(sph(.09, skinD, -.12, 1.95, .34, 1, 1, .4, 8)));
    const fing = [[-.44, .06, .95], [0, .13, 1.08], [.44, .06, .95]].map(p => { const f = new T.Group(), k = new T.Group(); f.position.set(p[0], 1.22, p[1]); f.add(cap(.2, .3 * p[2], skin, 0, -.22, 0)); k.position.y = -.46 * p[2]; k.add(cap(.19, .26, skin, 0, -.18, 0), noCast(sph(.15, skinD, 0, -.42, .08, .8, .6, .7, 10)), noCast(tor(.17, .018, skinD, 0, 0, .03, PI, 12).rotateX(PI / 2))); f.add(k); f.k = k; bake(k, 0); H.add(f); bake(f, 0, [k]); return f; });
    const th = new T.Group(); th.position.set(-s * .6, 1.55, .25); th.add(cap(.2, .5, skin, 0, -.34, 0), noCast(sph(.14, skinD, 0, -.72, .06, .8, .6, .7, 10))); bake(th, 0); H.add(th); add(H, cyl(.66, .74, .5, cuff, 0, 2.65, -.12, 22)); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; add(H, noCast(cap(.075, .4, SM(i % 2 ? 0xf1e3c4 : 0xe3d1ac), sin(a) * .7, 2.65, -.12 + cos(a) * .7))); } bake(H, 0, [...fing, th]);
    const sl = new Sleeve(knit, .78, .6); W.scene.add(sl.m); return { s, H, fing, th, sl, pos: V3(s * 3.6, 2.2, -3), vel: V3(), tgt: V3(s * 3.6, 2.2, -3), grip: 0, g: 0, gv: 0, busy: null, tap: Math.random() * 9, rx: 0, rz: 0 };
  });
}
const _a = V3(), _b = V3(), _e = V3(); W.restY = 2.2; W.restX = 3.4;
AL.sp = (n, v, w, z, dt) => { const s = AL.v[n] || (AL.v[n] = { x: v, v: 0 }), k = Math.max(1, Math.ceil(dt * w / .45)), h = dt / k; for (let i = 0; i < k; i++) { s.v += (w * w * (v - s.x) - 2 * z * w * s.v) * h; s.x += s.v * h; } return s.x; };
AL.update = (dt, t, focus) => {
  AL.look.lerp(focus, 1 - Math.exp(-dt * 4)); if (AL.moodT > 0 && (AL.moodT -= dt) <= 0) AL.mood = 'smile'; const A = AL.A, md = AL.lean > .5 && AL.mood === 'smile' ? 'focus' : AL.mood === 'smile' && AL.im ? AL.im : AL.mood, m = AMOOD[md] || AMOOD.smile, F = AL.F, k = 1 - Math.exp(-dt * 11); for (const n of ['mc', 'mw', 'mo', 'b', 'by', 'ear', 'h', 'mx', 'ar']) F[n] += ((m[n] || 0) - F[n]) * k;
  const br = sin(t * 1.25), ln = AL.sp('ln', (AL.lean || 0) + A.ln, 5, .8, dt), lx = AL.look.x; AL.bd.scale.set(1 + br * .008, 1 + br * .012, 1 + br * .02); AL.g.position.x = AL.sp('gx', clamp(lx * .13, -1, 1) + AL.off + A.gx, 3, .9, dt); AL.g.position.z = -6.7 + ln * .9; AL.g.position.y = -1.75 - (AL.drop || 0) + br * .03 - ln * .25 + A.by;
  const hd = AL.head, tilt = md === 'worry' ? .13 : md === 'focus' ? sin(t * .7) * .1 : md === 'oh' ? -.05 : sin(t * .45) * .05; hd.rotation.set(AL.sp('hx', .24 + ln * .14 + (md === 'joy' ? sin(t * 9) * .05 : 0) + clamp((AL.look.z - 1) * .016, -.08, .15) + A.hx, 6, .55, dt), AL.sp('hy', clamp((lx - AL.g.position.x) * .07, -.6, .6) + A.hy, 5, .6, dt), AL.sp('hz', tilt + A.hz, 5, .5, dt)); hd.position.y = 6.1 + br * .05; const vy = AL.v.hx.v, vz = AL.v.hz.v + AL.v.hy.v * .6;
  AL.fins.forEach((f, i) => { const s = i ? 1 : -1; f.rotation.z = s * AL.sp('ear' + i, F.ear + A.ear * (i ? 1 : -1) + sin(t * 1.7 + i) * .05 + (t % 7.3 < .25 && i ? .25 : 0) - vz * s * .12, 9, .3, dt); f.rotation.y = AL.sp('ey' + i, vy * .2, 8, .35, dt); }); AL.stalk.rotation.z = AL.sp('s1', sin(t * 1.4) * .06 - vz * .35, 9, .22, dt); AL.stalk.rotation.x = AL.sp('s2', sin(t * 1.1) * .05 - vy * .5, 9, .22, dt); AL.tip.rotation.z = AL.sp('s3', AL.stalk.rotation.z * 1.6, 11, .16, dt); AL.tip.rotation.x = AL.sp('s4', AL.stalk.rotation.x * 1.6, 11, .16, dt); AL.bulb.scale.setScalar(.34 * (1 + sin(t * 2.6) * .04 + (md === 'joy' || md === 'oh' ? .15 : 0)));
  AL.gt -= dt; if (AL.gt < 0) { AL.gt = .8 + Math.random() * 2; AL.jx = (Math.random() - .5) * .14; AL.jy = (Math.random() - .5) * .08; } const gx = clamp((lx - AL.g.position.x) * .045 - hd.rotation.y * .25, -.36, .36) + (AL.jx || 0), gy = -.1 + clamp(AL.look.z * -.015, -.12, .05) + (AL.jy || 0); AL.gx += (gx - AL.gx) * Math.min(1, dt * 14); AL.gy += (gy - AL.gy) * Math.min(1, dt * 14);
  AL.eyes.forEach((e, i) => { const bt = (t + i * .035) % 4.6, bl = bt < .2 ? 1 - sin(bt / .2 * PI) : 1, op = Math.max(.06, F.h * bl), x = e.x + AL.gx, y = e.y + AL.gy; e.r.set(x, y, e.w * (1 + (1 - Math.min(1, op)) * .2), e.hh * op, (F.ar || 0) * .28, .09, .02); const G = (o, dx, dy) => { const px = x + dx, py = y + dy * op; o.visible = op > .5; o.position.set(px, py, 2.2 * Math.sqrt(Math.max(.05, 1 - (px / 3.35) ** 2 - ((py - 1.75) / 2.15) ** 2)) + .05); }; G(e.gl[0], -.1, .17); G(e.gl[1], .1, -.14); });
  AL.brows.forEach((b, i) => { const s = i ? 1 : -1; b.set(b.x + AL.gx * .4, 2.72 + F.by, .36, 0, .05, .13, .02, -s * F.b * -1); }); const my = .86; AL.lips.set((F.mx || 0) + AL.gx * .3, my + F.mc * .4, F.mw, F.mo, -F.mc, .085, .03, F.mx ? .12 : 0); AL.tong.m.visible = F.mo > .1; if (F.mo > .1) AL.tong.set(AL.gx * .3, my - F.mc * .5 - F.mo * .6, F.mw * .55, F.mo * .3, 0, .02, .045);
  hd.updateWorldMatrix(true, false); hd.localToWorld(AL.face.set(0, 1.9, 1.8));
  AL.hands.forEach(h => {
    const s = h.s; if (!h.busy) { h.tap += dt; (h.rest = h.rest || V3()).set(s * W.restX + AL.off, W.restY - .38 + br * .03 - ln * .1, (W.restZ || -2.75) + .03); const q = h.idle; h.spd = 7; if (q) { h.tgt.copy(q.p); h.grip = q.g; h.dr = q.dr || 0; } else { h.tgt.copy(h.rest); h.grip = .12; h.dr = 0; } } else h.dr = 0; const iq = !h.busy && h.idle || null;
    const w = (h.spd || 7) * 1.75, n = Math.max(1, Math.ceil(dt * w / .4)), dd = dt / n; for (let i = 0; i < n; i++) { _a.subVectors(h.tgt, h.pos).multiplyScalar(w * w).addScaledVector(h.vel, -2 * .82 * w); h.vel.addScaledVector(_a, dd); h.pos.addScaledVector(h.vel, dd); } const gw = 22, gn = Math.max(1, Math.ceil(dt * gw / .4)); for (let i = 0; i < gn; i++) { h.gv += ((h.grip - h.g) * gw * gw - 2 * .55 * gw * h.gv) * dt / gn; h.g += h.gv * dt / gn; }
    h.up = lerp(h.up || 0, h.wave ? 1 : iq ? iq.up : 0, Math.min(1, dt * 7)); h.irz = lerp(h.irz || 0, iq && iq.rz || 0, Math.min(1, dt * 7)); h.rx = lerp(h.rx, (h.busy ? .12 : .28) + clamp(h.vel.z * .02, -.3, .3), Math.min(1, dt * 10)); h.rz = lerp(h.rz, clamp(-h.vel.x * .025, -.35, .35), Math.min(1, dt * 10)); h.H.position.copy(h.pos); h.H.rotation.set(h.rx + h.up * .2, s * .12, h.rz * (1 + h.up) + h.up * PI * .93 * s + h.irz);
    h.fing.forEach((f, i) => { const r = sin(h.tap * 9 - i * 1.1 * s) * .5 + .5; const fc = iq && iq.fs !== undefined && i > iq.fs % 4 - 1 ? .9 : 0; h.fc = h.fc || [0, 0, 0]; h.fc[i] = lerp(h.fc[i], fc, Math.min(1, dt * 12)); f.rotation.x = .08 - h.fc[i] * .8 - h.g * .5 - h.dr * r * .45 + (h.busy ? 0 : sin(t * .9 + i) * .04); f.k.rotation.x = .12 + h.fc[i] * 1.5 + h.g * .75 + h.dr * r * .25; f.rotation.z = (i - 1) * .16 * (1 - h.g); }); h.th.rotation.set(-.1 + h.g * .2, 0, -s * (.45 - h.g * .85));
    _a.set(AL.g.position.x + s * 2.7, 1.5 - (AL.drop || 0) + br * .03, AL.g.position.z + .1); _b.copy(h.pos).add(_e.set(0, 2.42, -.1).applyEuler(h.H.rotation)); const d = _b.distanceTo(_a); _e.addVectors(_a, _b).multiplyScalar(.5); _e.x += s * Math.max(.7, 4.4 - d * .28); _e.y += Math.max(.8, 2.6 - d * .12); h.sl.set(_a, _e, _b);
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
  if (W.hab) { W.scene.remove(W.hab); unbake(W.hab); }
  W.big = 0; const g = W.hab = new T.Group(), L = LOOK[tier], own = i => i >= 0 && i < rooms; W.scene.add(g); W.tier = tier; W.rooms = rooms;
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
    if (tier) for (let k = 0; k < 5; k++) if (i !== 3 && i !== 5) [0, 1].forEach(q => g.add(noCast(box(.02, .005, 1, new T.Color(fc).multiplyScalar(.9).getHex(), x - 2.1 + ((k * 1.7 + q * 2.4) % 4.4), .003, z - 2 + k)))); if (i === 5 && tier) for (let k = 0; k < 26; k++) g.add(noCast(rot(cyl(0, .02, .14, k % 2 ? C.leaf : C.sage, x - 2.3 + (k * 1.37 % 4.6), .07, z - 2.3 + (k * 2.11 % 4.6), 4), 0, 0, .2 * (k % 3 - 1))));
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
  if (tier) roomDeco(g, tier, rooms, L); else boxDeco(g, rooms, L);
  bake(g); W.tally = null; W.marks();
  if (tier === 3) for (let k = 0; k < 22; k++) { const u = k / 21; g.add(noCast(sph(.09, M(k % 2 ? C.sun : C.coral, { glow: .6 }), W.minX + u * (W.maxX - W.minX), L.H - .12 - abs(sin(u * PI * 3)) * .32, -HALF + .1, 1, 1.2, 1, 8))); }
  if (tier === 0 && rooms > 1) [2.5, -2.5].slice(rooms > 2 ? 0 : 1).forEach(x => g.add(noCast(box(.6, .02, .5, 0xe9e2c6, x, L.H + .03, -HALF - .03)), noCast(box(.55, .4, .015, 0xe9e2c6, x, .3, HALF + .125))));
  const cx = (W.minX + W.maxX) / 2, cz = (W.frontZ - HALF) / 2; W.cx = cx; W.cz = cz;
  const sc = W.sun.shadow.camera, e = 5.5 + rooms * .95; sc.left = -e - 1; sc.right = e + 1; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 60; sc.updateProjectionMatrix(); W.sun.target.position.set(cx, 0, cz); W.sun.position.set(cx - 9, 19, cz + 10);
};

/* the selling mat, and the neighbours who buy things */
W.mat = (on, hot) => {
  if (!W.matG) { const g = W.matG = new T.Group(), q = new T.Group(); q.add(noCast(box(9.6, .03, 3.5, C.teal, 0, 0, 0)), noCast(box(9.2, .034, 3.1, 0xf3e3bd, 0, .002, 0))); for (let i = 0; i < 17; i++) q.add(noCast(box(.26, .036, 3.1, i % 2 ? 0xeed39a : 0xf3e3bd, -4.45 + i * .556, .004, 0))); for (let i = 0; i < 24; i++) [-1, 1].forEach(k => q.add(noCast(box(.16, .02, .16, C.teal, -4.65 + i * .404, 0, k * 1.82)))); bake(q);
    const c = document.createElement('canvas'); c.width = 384; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#fbf3d9'; x.fillRect(0, 0, 384, 160); x.strokeStyle = '#c9573f'; x.lineWidth = 12; x.strokeRect(14, 14, 356, 132); x.fillStyle = '#c9573f'; x.font = '900 76px ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FOR SALE', 192, 84, 316); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const sg = grp(box(.1, .95, .1, C.woodD, 0, .45, -.05), box(1.75, .78, .09, C.woodL, 0, 1.0, 0)), f = noCast(new T.Mesh(new T.PlaneGeometry(1.6, .667), new T.MeshToonMaterial({ map: t, gradientMap: softRamp }))); f.position.set(0, 1.0, .052); f.receiveShadow = true; sg.add(f); W.sign = sg; g.add(q, sg); W.scene.add(g); }
  W.matG.position.set(W.cx, -.108, W.frontZ + 2.45); W.sign.position.set(W.cam.aspect < .8 ? 0 : -5.45, 0, W.cam.aspect < .8 ? -1.98 : -.6); W.sign.rotation.set(-.1, W.cam.aspect < .8 ? 0 : .2, .03); W.matOn = on; W.matHot = !!hot; if (on) W.matG.visible = true;
};
W.matTick = dt => { const g = W.matG; if (!g) return; W.matS = clamp((W.matS || 0) + (W.matOn ? dt * 4 : -dt * 4), 0, 1); const e = ss(0, 1, W.matS), h = W.matH = lerp(W.matH || 0, W.matHot && W.matOn ? 1 : 0, Math.min(1, dt * 12)); g.visible = W.matS > .01; g.scale.set((.6 + .4 * e) * (1 + h * .025), e || .001, (e || .001) * (1 + h * .05)); W.matHot = false; };
W.buyer = side => {
  const [c, d, k, k2] = [[0xf0b48a, 0xd9926a, 0x86608a, 0xf3e3bd], [0x9fd3b4, 0x7ab795, 0xc9573f, 0xf6ecd2], [0xf2cf7a, 0xd8ae52, 0x3b6a72, 0xf3e3bd], [0xe9a6b8, 0xcf8299, 0x4d5a90, 0xf2c35a]][Math.floor(Math.random() * 4)], sk = SM(c), sd2 = SM(d), H = new T.Group();
  H.add(sph(1, sk, 0, 1.45, 0, .74, .68, .55, 20), cyl(.62, .7, .5, M(k2), 0, 2.35, 0, 20)); [[-.2, 1.6, .5], [.25, 1.75, .44], [0, 1.95, .4]].forEach(p => H.add(noCast(sph(.09, sd2, p[0], p[1], p[2], 1, 1, .4, 8)))); const F = [[-.42, .28], [0, .36], [.42, .28], [0, -.4]].map((p, i) => { const f = new T.Group(); f.position.set(p[0], 1.15, p[1]); f.add(cap(.2, .62, sk, 0, -.4, 0), noCast(sph(.13, sd2, 0, -.8, i === 3 ? -.12 : .12, .8, .6, .6, 8))); bake(f); H.add(f); return f; }); bake(H, 0, F); const sl = new Sleeve(M(k), .95, .6); W.scene.add(H, sl.m); const last = V3(); let init = 0;
  return { set(p, g, dt) { if (!init) { last.copy(p); init = 1; } const vx = clamp((p.x - last.x) / Math.max(dt, .005) * -.02, -.4, .4); last.copy(p); H.position.set(p.x, p.y - .35, p.z); H.rotation.z = lerp(H.rotation.z, vx, .2); F.forEach((f, i) => { const o = 1 - g; f.rotation.x = i === 3 ? .55 * o - .12 * g : -.5 * o + .12 * g; f.rotation.z = (i === 3 ? 0 : i - 1) * (.3 * o); }); sl.set(V3(W.cx + side * 19, 7.5, p.z + 3), V3(p.x + side * 6, p.y + 6.5, p.z + 1), V3(p.x - sin(H.rotation.z) * 2.2, p.y + 2.1, p.z)); }, done() { W.scene.remove(H, sl.m); unbake(H); sl.m.geometry.dispose(); } };
};

/* security: everything you add to keep them in */
const FRONTS = () => { if (W.big) return [{ i: 0, x: -2.5, z: HALF }, { i: 1, x: 2.5, z: HALF }]; const o = []; for (let i = 0; i < W.rooms; i++) { const [c, r] = CELL[i], b = CELL.findIndex(a => a[0] === c && a[1] === r + 1); if (b < 0 || b >= W.rooms) o.push({ i, x: rc(i).x, z: rc(i).z + HALF }); } return o; };
W.secure = sec => {
  if (W.secG) { W.scene.remove(W.secG); unbake(W.secG); } const g = W.secG = new T.Group(), L = LOOK[W.tier], add = (...o) => o.forEach(m => g.add(m)); W.scene.add(g); if (!sec) return; const pane = M(0xcfeeee, { transparent: true, opacity: .3, depthWrite: false }), wl = sec.wall || 0, H = L.front + wl * .36; W.fenceH = H;
  FRONTS().forEach(f => {
    const z = f.z + L.t / 2; if (wl) { add(noCast(box(RW, wl * .36, .05, pane, f.x, L.front + wl * .18, z)), box(RW + .1, .09, .13, W.tier === 3 ? C.sun : C.teal, f.x, H, z)); for (let k = 0; k <= 4; k++) add(box(.08, wl * .36, .1, W.tier === 3 ? C.sun : C.tealD, f.x - HALF + k * 1.25, L.front + wl * .18, z)); }
    if (sec.rim) { const q = .07 + sec.rim * .025; add(rot(cyl(q, q, RW, C.cream, f.x, H + .1 + q, z, 14), 0, 0, PI / 2)); for (let k = 0; k < 8; k++) add(noCast(rot(cyl(q + .006, q + .006, .16, C.coral, f.x - 2.2 + k * .63, H + .1 + q, z, 14), 0, 0, PI / 2))); }
    if (sec.patch) { const n = [0, 2, 4, 6][sec.patch]; for (let k = 0; k < n; k++) { const x = f.x - 2.1 + k * (4.2 / (n - 1)); add(noCast(box(.42, L.front * .8, .03, C.steel, x, L.front * .5, f.z + L.t + .03)), noCast(sph(.035, 0x7e8d94, x - .13, L.front * .72, f.z + L.t + .05, 1, 1, .6, 7)), noCast(sph(.035, 0x7e8d94, x + .13, L.front * .28, f.z + L.t + .05, 1, 1, .6, 7))); } }
    if (sec.floor) { const n = sec.floor; for (let k = 0; k < 4; k++) for (let j = 0; j < n; j++) { const x = f.x - 1.8 + k * 1.2, zz = f.z - .5 - j * .85; add(noCast(box(1.1, .012, .76, j % 2 ? 0xb4c1c6 : C.steel, x, .008, zz))); [[-.45, -.28], [.45, -.28], [-.45, .28], [.45, .28]].forEach(p => add(noCast(cyl(.03, .03, .012, 0x7e8d94, x + p[0], .016, zz + p[1], 7)))); } }
  });
  if (sec.net) { const n = 2 + sec.net * 2, z0 = -HALF, z1 = W.frontZ, len = z1 - z0; for (let k = 0; k < n; k++) { const x = W.minX + (k + .5) / n * (W.maxX - W.minX), a = L.H, b = H; const s = cyl(.013, .013, Math.hypot(len, a - b), C.coral, x, (a + b) / 2, (z0 + z1) / 2, 5); s.rotation.x = PI / 2 + Math.atan2(a - b, len); if (FRONTS().some(f => abs(f.x - x) < HALF && f.z === z1)) { add(noCast(s)); for (let j = 1; j < 4; j++) { const u = j / 4; add(noCast(cyl(.03, .085, .12, C.sun, x, lerp(a, b, u) - .08, lerp(z0, z1, u), 9))); } } } }
  bake(g);
};
/* what they leave behind */
W.damage = (m, x, z) => {
  const g = new T.Group(), L = LOOK[W.tier], h = Math.min(.5, L.front + .02), dirt = 0x7a5b42; if (m === 'dig') { g.add(noCast(cyl(.42, .42, .02, 0x2b2430, x, .02, z, 20)), noCast(cyl(.4, .4, .02, 0x2b2430, x + 1.1, -.1, W.frontZ + 1.25, 20))); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, q = .1 + (i * 7 % 5) * .018; g.add(sph(q, i % 2 ? dirt : 0x8f6d50, x + cos(a) * .5, .04, z + sin(a) * .5, 1, .8, 1, 7), sph(q, i % 2 ? dirt : 0x8f6d50, x + 1.1 + cos(a) * .48, -.07, W.frontZ + 1.25 + sin(a) * .48, 1, .8, 1, 7)); } g.add(rot(cyl(.02, .02, .5, C.steel, x + .62, .2, z + .1, 6), 0, 0, -.4), sph(.08, C.steel, x + .72, .44, z + .1, .7, 1, .4, 9)); }
  if (m === 'saw') { const zz = W.frontZ + L.t / 2; g.add(noCast(box(.78, h, L.t + .05, 0x2b2430, x, h / 2, zz)), rot(box(.74, h * .95, .06, W.tier ? C.woodL : C.card, x + .75, h * .45, W.frontZ + L.t + .2), .25, -.6, 0)); for (let i = 0; i < 12; i++) g.add(noCast(box(.06, .03, .05, C.woodL, x - .5 + (i * .37 % 1), .02, W.frontZ - .15 - (i * .23 % .5)))); }
  if (m === 'ladder') { const top = (W.fenceH || L.front) + .15, z0 = W.frontZ - .75, z1 = W.frontZ - .02, len = Math.hypot(z1 - z0, top), a = Math.atan2(z1 - z0, top); [-.2, .2].forEach(k => g.add(rot(box(.06, len, .06, C.woodL, x + k, top / 2, (z0 + z1) / 2), a), sph(.05, C.coral, x + k, top, z1, 1, 1, 1, 8))); for (let i = 1; i < 6; i++) { const u = i / 6; g.add(box(.42, .045, .05, C.woodL, x, top * u, lerp(z0, z1, u) - .03)); } }
  if (m === 'climb') { const zz = W.frontZ + L.t / 2; g.add(rot(box(1.1, .12, .12, W.tier ? C.woodL : 0xdcb083, x + .1, L.front + .12, zz + .1), 0, .12, -.32), noCast(box(.9, .1, L.t + .03, 0x5b4238, x, L.front - .04, zz)), rot(box(.3, .04, .1, C.woodD, x - .6, -.08, zz + .6), 0, .7, 0)); }
  const o = bake(g); W.scene.add(o); return o;
};

/* pictures, shelves and hooks, so walls are not just walls */
const frameZ = (w, h, c, ...o) => { const f = grp(box(w, h, .07, C.woodD, 0, 0, 0), noCast(box(w - .1, h - .1, .075, C.cream, 0, 0, .004)), noCast(box(w - .2, h - .2, .08, c, 0, 0, .006))); o.forEach(m => f.add(noCast(m))); return f; };
function roomDeco(g, tier, rooms, L) {
  const Z = -HALF + .07, put = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); }, own = i => i < rooms, top = tier === 1 ? 1.35 : 1.75;
  const clock = grp(rot(cyl(.27, .27, .06, C.woodD, 0, 0, 0, 20), PI / 2), noCast(rot(cyl(.22, .22, .07, C.white, 0, 0, .004, 20), PI / 2)), noCast(box(.025, .15, .02, C.ink, 0, .06, .045)), noCast(rot(box(.025, .1, .02, C.coral, .045, .02, .045), 0, 0, -1.2))); put(clock, tier === 2 ? 1.35 : .55, top + .1, Z);
  const shelf = grp(box(1.1, .07, .26, C.woodL, 0, 0, .1), box(.06, .16, .18, C.woodD, -.4, -.1, .06), box(.06, .16, .18, C.woodD, .4, -.1, .06)); [[-.38, C.coral], [-.12, C.sage], [.14, C.sun], [.4, C.lilac]].forEach((a, i) => shelf.add(cyl(.09, .08, .17 + (i % 2) * .05, a[1], a[0], .12 + (i % 2) * .025, .1, 12), noCast(cyl(.095, .095, .035, C.cream, a[0], .22 + (i % 2) * .05, .1, 12)))); put(shelf, tier === 2 ? -1.6 : -1.5, top - .05, Z);
  if (own(1)) { for (let i = 0; i < 9; i++) { const x = -7.2 + i * .52, y = top + .42 - sin(i / 8 * PI) * .22; if (tier !== 3) g.add(noCast(rot(cyl(.12, 0, .22, [C.coral, C.sun, C.teal, C.lilac][i % 4], x, y, Z + .02, 3), 0, PI, 0))); } put(frameZ(.6, .5, 0xb9d3da, sph(.09, C.sun, .08, .06, .05, 1, 1, .1), box(.38, .1, .02, C.sage, 0, -.1, .045)), tier === 2 ? -6.5 : -5.4, top - .1, Z); }
  if (own(2)) { put(frameZ(.9, .66, 0xe9c9b0, cyl(0, .22, .3, 0x7ba08f, -.12, -.06, .045, 3), cyl(0, .16, .22, 0x54808a, .16, -.1, .05, 3), sph(.07, C.coral, .22, .14, .05, 1, 1, .1)), tier === 2 ? 6.35 : 4.4, top, Z); put(grp(box(.7, .09, .06, C.woodD, 0, 0, 0), ...[-.24, 0, .24].map(x => sph(.045, C.sun, x, -.04, .07)), rot(sph(1, C.coral, -.24, -.28, .08, .13, .24, .06, 10), 0, 0, .1), cyl(.14, .16, .1, C.teal, .24, -.12, .1, 12)), tier === 2 ? 3.4 : 6.6, top, Z); }
  const sideL = -7.5 + .08, sideR = 7.5 - .08;
  if (own(3)) { put(grp(box(1.1, .05, .05, C.sun, 0, 0, .06), box(.6, .55, .05, C.coral, -.12, -.24, .09), noCast(box(.61, .06, .055, C.cream, -.12, -.4, .09)), noCast(rot(cyl(.3, .3, .03, 0xcfeaf0, .15, .62, 0, 20), PI / 2)), rot(tor(.31, .03, C.sun, .15, .62, .01), 0, 0, 0)), sideL, 1.0, 5.2, PI / 2); g.add(noCast(box(1.1, .025, .7, C.white, -4.0, .014, 5.6)), noCast(box(.9, .03, .06, C.teal, -4.0, .016, 5.8)), noCast(box(.9, .03, .06, C.teal, -4.0, .016, 5.4))); }
  if (own(4)) g.add(noCast(box(1.5, .02, 1, 0xd98f6a, .3, .012, 5.6)), noCast(box(1.3, .024, .8, 0xeec89a, .3, .014, 5.6)), noCast(box(1.0, .028, .5, 0xd98f6a, .3, .016, 5.6)));
  if (own(5)) for (let i = 0; i < 7; i++) { const z = 3.0 + i * .68, n = 3 + (i * 5 % 4); for (let k = 0; k < n; k++) g.add(noCast(sph(.1, k % 2 ? C.leaf : C.sage, sideR - .06, L.H - .2 - k * .2, z + sin(k * 2) * .06, .5, .8, 1, 8))); if (i % 2) g.add(noCast(sph(.06, C.rose, sideR - .12, L.H - .35 - n * .1, z + .06, 1, 1, 1, 7))); }
  if (own(6)) put(grp(box(1.8, .9, .05, 0xd9b48a, 0, 0, 0), box(.05, .5, .05, C.woodD, -.6, 0, .05), box(.24, .1, .06, C.steel, -.6, .24, .06), rot(tor(.12, .03, C.steel, -.2, .15, .06), 0, 0, 0), box(.05, .35, .04, C.coral, -.2, -.1, .05), box(.5, .16, .03, C.steel, .4, .12, .05), box(.16, .22, .05, C.sun, .7, .06, .05)), sideL, 1.35, 9.6, PI / 2);
  if (own(7)) g.add(noCast(cyl(1.3, 1.3, .02, 0x8a6aa0, 0, .012, 10.6, 30)), noCast(cyl(1.1, 1.1, .024, 0xe5d3ea, 0, .014, 10.6, 30)), noCast(cyl(.85, .85, .028, 0x8a6aa0, 0, .016, 10.6, 30)));
  if (own(8)) { for (let i = 0; i < 12; i++) g.add(noCast(sph(.05 + .03 * (i % 3), M(0xffe9a8, { glow: .5 }), sideR - .02, .5 + (i * 7 % 10) * .17, 7.8 + i * .37, .3, 1, 1, 6))); g.add(noCast(cyl(1.3, 1.3, .02, 0x4d5a90, 5, .012, 10.8, 30))); for (let i = 0; i < 8; i++) g.add(noCast(sph(.05, C.sun, 5 + cos(i * 2.4) * (.3 + i * .11), .025, 10.8 + sin(i * 2.4) * (.3 + i * .11), 1, .2, 1, 6))); }
}
function boxDeco(g, rooms, L) {
  for (let i = 0; i < rooms; i++) { const x = rc(i).x; for (let k = 0; k < 40; k++) g.add(noCast(box(.05, .035, .1, 0x9c6f49, x - 2.42 + k * .124, L.H + .0, -HALF - .05)), noCast(box(.05, .035, .1, 0x9c6f49, x - 2.42 + k * .124, L.front + .003, HALF + .05))); if (i === 2) { [[-1, 1.1], [.2, 1.2]].forEach(p => g.add(noCast(tor(.22, .03, C.cream, x + p[0], p[1], -HALF + .02)))); continue; } for (let k = 0; k < 5; k++) g.add(noCast(rot(cyl(.085, .085, .02, 0x6b4a33, x - 1.9 + k * .32, 1.42, -HALF + .006, 14), PI / 2))); [[-2, 1.7, .4], [1.4, -.9, .7], [-.9, -1.2, 1.1], [1.9, 1.2, .2]].forEach(p => g.add(noCast(rot(box(.5, .004, .02, 0xb78a61, x + p[0], .006, p[1]), 0, p[2])))); }
  const a = grp(box(.9, .5, .012, 0xf6ecd2, 0, 0, 0), noCast(box(.7, .05, .02, C.coral, 0, .12, 0)), noCast(box(.5, .05, .02, C.ink, -.1, 0, 0)), noCast(box(.6, .05, .02, C.ink, -.05, -.12, 0))); a.position.set(-1.35, .75, -HALF + .012); a.rotation.z = .05; g.add(a);
}
/* your human keeps count of the days, and later draws you */
W.marks = () => {
  if (typeof S === 'undefined' || !S || !W.hab || W.big) return; if (W.tally) { W.hab.remove(W.tally); unbake(W.tally); } const g = new T.Group(), ink = W.tier ? 0x8a7f78 : 0x6b4632, z = -HALF + .02, x0 = .95, y0 = W.tier ? .8 : .95, n = Math.min(25, S.day);
  for (let i = 0; i < n; i++) { const k = Math.floor(i / 5), q = i % 5, x = x0 + (k % 3) * .42, y = y0 - Math.floor(k / 3) * .3; g.add(noCast(q === 4 ? rot(box(.38, .022, .01, ink, x + .1, y, z), 0, 0, .5) : rot(box(.022, .2, .01, ink, x + q * .07, y, z), 0, 0, (i * 7 % 5 - 2) * .05))); }
  if (S.solved.length > 5) { const x = -.35, y = W.tier ? .82 : .92; g.add(noCast(tor(.17, .012, C.coral, x, y, z)), noCast(sph(.022, C.coral, x - .06, y + .02, z, 1, 1, .4, 6)), noCast(sph(.022, C.coral, x + .06, y + .02, z, 1, 1, .4, 6)), noCast(sph(.022, C.coral, x, y + .07, z, 1, 1, .4, 6)), noCast(rot(tor(.07, .01, C.coral, x, y - .04, z, PI, 10), 0, 0, PI)), noCast(rot(box(.012, .14, .01, C.coral, x + .02, y + .24, z), 0, 0, -.2)), noCast(rot(box(.2, .012, .01, C.coral, x - .26, y, z), 0, 0, .3)), noCast(rot(box(.2, .012, .01, C.coral, x + .26, y, z), 0, 0, -.3))); }
  W.tally = bake(g); W.hab.add(g);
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
  W.stars.material.opacity = W.night; W.earth.material.opacity = W.night; W.moons.forEach(m => m.material.opacity = .25 + .75 * W.night); W.scene.background = W.bgDark ? W.bgC || (W.darkC || (W.darkC = new T.Color(0x39424f))) : W.sky.material.color; if (W.bedHalo) W.bedHalo.material.opacity = .12 + W.night * .5;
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
  if (k === 'mote') { const g = x.createRadialGradient(0, 0, 1, 0, 0, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-32, -32, 64, 64); }
  if (k === 'dust') { x.fillStyle = 'rgba(225,205,175,.75)'; x.beginPath(); x.arc(0, 0, 20, 0, 7); x.fill(); }
  if (k === 'drip') { x.fillStyle = '#6cc3cf'; x.beginPath(); x.moveTo(0, -22); x.quadraticCurveTo(18, 4, 0, 18); x.quadraticCurveTo(-18, 4, 0, -22); x.fill(); }
  if (k === 'spark') { x.strokeStyle = '#f2c35a'; x.lineWidth = 7; [0, 1, 2, 3].forEach(i => { x.rotate(PI / 4); x.beginPath(); x.moveTo(-22, 0); x.lineTo(22, 0); x.stroke(); }); }
  if (k === 'star') { x.fillStyle = '#f2c35a'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 27, a = i * PI / 5 - PI / 2; x.lineTo(cos(a) * r, sin(a) * r); } x.fill(); }
  if (k === 'bubble') { x.fillStyle = 'rgba(255,255,255,.55)'; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 22, 0, 7); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return tex[k] = t;
}
W.puff = (k, p, o = {}) => {
  if (W.fx.length > 120) return; const m = new T.Sprite(new T.SpriteMaterial({ map: ptex(k), transparent: true, depthWrite: false })); const s = o.s || .3; m.scale.set(s, s, s); m.position.copy(p); m.renderOrder = 5; W.scene.add(m);
  W.fx.push({ m, v: o.v || V3((Math.random() - .5) * .3, .6, 0), l: o.l || 1.4, t: 0, g: o.g || 0, w: o.w || 0, s, gr: o.gr === undefined ? .35 : o.gr, a: o.a || 1 });
};
const confC = [C.coral, C.sun, C.teal, C.plum, C.sage];
W.confetti = (p, n = 26) => { for (let i = 0; i < n; i++) { const m = noCast(box(.1, .1, .02, confC[i % 5], p.x, p.y, p.z)); m.receiveShadow = false; W.scene.add(m); const a = Math.random() * 6.28, s = 1 + Math.random() * 2; W.fx.push({ m, v: V3(cos(a) * s, 3 + Math.random() * 3, sin(a) * s), l: 1.9, t: 0, g: 7, spin: 6 + Math.random() * 6 }); } };
W.crumb = (p, c, z = .04) => { if (W.fx.length > 120) return; const m = noCast(mesh(UB, mat(c), p.x, p.y, p.z)); m.scale.setScalar(z); W.scene.add(m); W.fx.push({ m, v: V3((Math.random() - .5) * .9, .5 + Math.random() * .7, (Math.random() - .5) * .9), l: .7, t: 0, g: 6, spin: 9 }); };
W.fxTick = dt => { for (let i = W.fx.length - 1; i >= 0; i--) { const f = W.fx[i]; f.t += dt; f.v.y -= f.g * dt; f.m.position.addScaledVector(f.v, dt); if (f.w) f.m.position.x += sin(f.t * 5) * f.w * dt; if (f.spin) { f.m.rotation.x += f.spin * dt; f.m.rotation.y += f.spin * dt; } else { f.m.material.opacity = Math.min(1, (f.l - f.t) * 2) * f.a; const e = Math.min(1, f.t * 7); f.m.scale.setScalar(f.s * (e * (1.25 - .25 * Math.min(1, f.t * 4)) + f.gr * f.t / f.l)); } if (f.t > f.l) { W.scene.remove(f.m); if (!f.spin) f.m.material.dispose(); W.fx.splice(i, 1); } } };

/* ---- pictures of items for menus, drawn from the real models ---- */
const Thumb = { cache: {}, face(id) { // a little portrait
  const df = D.humans.find(d => d.id === id.slice(2)), ck = id + JSON.stringify(typeof S !== 'undefined' && S && S.wear && S.wear[df.id] || 0); if (this.cache[ck]) return this.cache[ck]; this.get('button'); const h = new Human(looks(df)); h.lookAt = null; for (let i = 0; i < 12; i++) h.update(.03); h.root.rotation.y = .3; this.s.add(h.root); h.root.updateMatrixWorld(true); const p = h.H.getWorldPosition(V3()); this.c.position.set(p.x, p.y + .12, p.z + 2.75); this.c.lookAt(p.x, p.y + .05, p.z); this.r.render(this.s, this.c); this.s.remove(h.root); const u = this.cache[ck] = this.r.domElement.toDataURL(); unbake(h.root); return u;
}, get(id) {
  if (id.startsWith('h:')) return this.face(id); if (this.cache[id]) return this.cache[id];
  if (!this.r) { this.r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); this.r.setSize(192, 192); this.s = new T.Scene(); this.s.add(new T.AmbientLight(0xf6f1ff, .64 * PI)); const d = new T.DirectionalLight(0xfffaf0, .43 * PI); d.position.set(-4, 8, 6); this.s.add(d); this.c = new T.PerspectiveCamera(24, 1, .1, 60); }
  const o = (G[(D.items[id] && D.items[id].alias) || id] || G.button)(); this.s.add(o); const b = new T.Box3().setFromObject(o), c = b.getCenter(V3()), r = b.getSize(V3()).length() / 2;
  const q = id.startsWith('pet:') ? .74 : 1; this.c.position.set(c.x - r * .9 * q, c.y + r * (q < 1 ? 1.35 : 2.4), c.z + r * 4.6 * q); this.c.lookAt(c); this.r.render(this.s, this.c); this.s.remove(o); return this.cache[id] = this.r.domElement.toDataURL();
} };

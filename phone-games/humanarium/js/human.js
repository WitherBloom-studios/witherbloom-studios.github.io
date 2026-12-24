/* HUMANARIUM: the pet. Body, poses, faces */
'use strict';
const SM = c => M(c, { soft: 1 });
const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;

class Human {
  constructor(def) {
    this.def = def;
    this.root = new T.Group();            // feet position + yaw
    this.body = new T.Group();            // whole-body tilt
    this.root.add(this.body);
    const skin = SM(def.skin), top = SM(def.top), trim = SM(def.trim), legs = SM(def.legs), shoe = SM(def.shoe), hair = SM(def.hair);
    const J = this.J = {};
    const piv = (p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
    J.hips = piv(this.body, 0, .56, 0);
    J.hips.add(sph(.2, legs, 0, 0, 0, 1, .7, .82));
    J.torso = piv(J.hips, 0, .02, 0);
    J.torso.add(cyl(.185, .235, .4, top, 0, .22, 0, 16), sph(.19, top, 0, .41, 0, 1.12, .55, .9), cyl(.238, .225, .07, trim, 0, .04, 0, 16));
    if (def.stripe) [.14, .26].forEach(y => J.torso.add(noCast(cyl(.228 - y * .1, .232 - y * .1, .05, trim, 0, y, 0, 16))));
    if (def.over) { J.torso.add(noCast(box(.26, .22, .03, SM(def.over), 0, .22, .205)), noCast(box(.05, .3, .03, SM(def.over), -.1, .38, .17)), noCast(box(.05, .3, .03, SM(def.over), .1, .38, .17)), noCast(cyl(.24, .245, .1, SM(def.over), 0, .06, 0, 16)), noCast(sph(.022, M(C.sun), -.1, .3, .23)), noCast(sph(.022, M(C.sun), .1, .3, .23))); }
    J.head = piv(J.torso, 0, .47, 0);
    J.head.add(cyl(.075, .09, .14, skin, 0, .03, 0, 10), tor(.095, .035, trim, 0, 0, 0).rotateX(PI / 2));
    const H = piv(J.head, 0, .3, 0); this.H = H;
    H.add(sph(.27, skin, 0, 0, 0, 1, 1.05, .95, 20), sph(.055, skin, -.265, -.02, -.01, .6, 1, 1), sph(.055, skin, .265, -.02, -.01, .6, 1, 1), noCast(sph(.032, skin, 0, -.035, .262)));
    this.hair(def, H, hair);
    const ink = SM(0x2b2a33);
    this.eyes = [-1, 1].map(s => { const e = noCast(sph(.032, ink, s * .098, .01, .244, .85, 1.25, .5, 10)); H.add(e); return e; });
    this.brows = [-1, 1].map(s => { const b = noCast(box(.085, .017, .02, SM(def.hairStyle === 'bob' ? 0x8d8a92 : def.hair), s * .1, .092, .243)); H.add(b); return b; });
    const mm = (o) => { o.position.z = .245; noCast(o); H.add(o); return o; };
    const mk = c => SM(c);
    this.mouths = {
      flat: mm(box(.075, .013, .012, mk(0x6b3b3b), 0, -.105, 0)),
      smile: mm(rot(tor(.05, .0085, mk(0x6b3b3b), 0, -.082, 0, PI, 12), 0, 0, PI)),
      frown: mm(tor(.045, .0085, mk(0x6b3b3b), 0, -.135, 0, PI, 12)),
      open: mm(sph(.045, mk(0x6b3b3b), 0, -.108, 0, 1, 1, .35, 12)),
      wide: mm(sph(.062, mk(0x6b3b3b), 0, -.105, 0, 1, 1.25, .3, 12)),
      grin: mm(grp(sph(.06, mk(0x6b3b3b), 0, -.1, 0, 1.1, .6, .3, 12), box(.09, .022, .02, SM(0xfffaf0), 0, -.085, .008)))
    };
    if (def.freckles) [[-.15, -.045], [-.12, -.065], [.15, -.045], [.12, -.065]].forEach(p => H.add(noCast(sph(.011, SM(0xc98660), p[0], p[1], .222, 1, 1, .5, 6))));
    this.cheeks = [-1, 1].map(s => { const c = noCast(sph(.042, SM(0xe88f84), s * .155, -.06, .212, 1, .7, .4, 10)); c.visible = false; H.add(c); return c; });
    if (def.glasses) { [-1, 1].forEach(s => H.add(noCast(tor(.068, .011, SM(0x7a4a5c), s * .1, .008, .262, PI * 2, 18)))); H.add(noCast(box(.05, .012, .012, SM(0x7a4a5c), 0, .012, .27))); }
    this.tongue = noCast(sph(.03, SM(0xe08585), 0, -.15, .255, 1, 1.4, .5, 8)); this.tongue.visible = false; H.add(this.tongue);
    const arm = s => {
      const a = piv(J.torso, s * .225, .4, 0);
      a.add(sph(.088, top, 0, 0, 0), cyl(.085, .078, .2, top, 0, -.1, 0, 10));
      const e = piv(a, 0, -.21, 0);
      e.add(sph(.079, top, 0, 0, 0), cyl(.079, .082, .14, top, 0, -.08, 0, 10), cyl(.086, .08, .05, trim, 0, -.155, 0, 10), sph(.07, skin, 0, -.215, 0, .95, 1.05, .95));
      return [a, e];
    };
    [J.la, J.le] = arm(-1); [J.ra, J.re] = arm(1);
    const leg = s => {
      const l = piv(J.hips, s * .105, -.03, 0);
      l.add(cyl(.105, .09, .25, legs, 0, -.12, 0, 10));
      const k = piv(l, 0, -.25, 0);
      k.add(sph(.09, legs, 0, 0, 0), cyl(.09, .08, .2, legs, 0, -.1, 0, 10), sph(.085, shoe, 0, -.225, .045, .95, .62, 1.55));
      return [l, k];
    };
    [J.ll, J.lk] = leg(-1); [J.rl, J.rk] = leg(1);
    this.held = {};                      // props
    this.cur = {};
    this.pose = 'idle'; this.pt = 0;
    this.pos = this.root.position; this.yaw = 0; this.lift = 0;
    this.expr = null;
    this.root.traverse(o => { o.userData.human = this; });
    this.dirt = new T.Group(); J.torso.add(this.dirt); this.dirt.visible = false;
    [[.1, .3, .18], [-.12, .15, .2], [.02, .1, .22]].forEach(p => this.dirt.add(noCast(sph(.05, SM(0x8a6a4c), ...p, 1.2, .8, .4, 8))));
  }
  hair(d, H, m) {
    const add = (...a) => a.forEach(o => H.add(o));
    if (d.hairStyle === 'puffs') { add(sph(.283, m, 0, .055, -.045, 1, .98, .95, 16), sph(.17, m, -.25, .2, -.05), sph(.17, m, .25, .2, -.05), sph(.1, m, -.1, .23, .15), sph(.1, m, .06, .245, .15), sph(.08, m, .18, .18, .15)); add(noCast(sph(.05, SM(C.sun), -.17, .16, -.02)), noCast(sph(.05, SM(C.sun), .17, .16, -.02))); }
    else if (d.hairStyle === 'top') { add(sph(.279, m, 0, .05, -.04, 1, .95, .96, 16), cyl(.25, .235, .24, m, 0, .26, -.02, 14), sph(.25, m, 0, .38, -.02, 1, .3, 1)); }
    else if (d.hairStyle === 'bob') { add(sph(.293, m, 0, .05, -.05, 1.02, .97, .97, 16), sph(.15, m, -.235, -.1, -.03, .62, 1.25, 1), sph(.15, m, .235, -.1, -.03, .62, 1.25, 1), sph(.24, m, 0, -.08, -.13, 1.1, .85, .7), rot(sph(.14, m, -.08, .2, .17, 1.35, .5, .6), 0, 0, .25), rot(sph(.12, m, .13, .19, .17, 1.1, .5, .6), 0, 0, -.45)); }
    else { add(sph(.292, m, 0, .06, -.045, 1.02, .97, .97, 16)); [[-.17, .15, .16, .5], [-.05, .17, .2, .15], [.08, .17, .195, -.2], [.19, .13, .14, -.6], [-.23, .02, .02, .1], [.23, .02, .02, -.1]].forEach(p => add(rot(sph(.1, m, p[0], p[1], p[2], .75, 1.15, .6), 0, 0, p[3]))); add(rot(sph(.1, m, .03, .33, -.04, .4, 1, .4), 0, 0, -.4)); }
  }
  prop(name, make) { // show a held prop by name
    Object.values(this.held).forEach(p => p.visible = false);
    if (!name) return;
    if (!this.held[name]) { const o = make(); this.held[name] = o; this.J.re.add(o); }
    this.held[name].visible = true;
  }
  set(p) { if (p !== this.pose) { this.pose = p; this.pt = 0; this.applyProp(p); } }
  applyProp(p) {
    const mk = {
      read: () => { const g = grp(box(.3, .03, .24, C.coral, 0, 0, 0), box(.27, .035, .21, C.white, 0, .012, 0)); g.position.set(-.12, -.26, .1); g.rotation.set(1.2, 0, 0); return g; },
      hammer: () => { const g = grp(cyl(.018, .018, .3, C.woodD, 0, 0, 0, 6), box(.08, .08, .17, C.steel, 0, .15, 0)); g.position.set(0, -.25, .1); g.rotation.x = PI / 2; return g; },
      sweep: () => { const g = grp(cyl(.017, .017, .95, C.woodL, 0, -.15, 0, 6), box(.24, .16, .08, C.sun, 0, -.65, 0)); g.position.set(-.05, -.2, .08); g.rotation.x = .5; return g; },
      cook: () => { const g = grp(cyl(.13, .11, .04, C.ink, 0, 0, .2, 12), box(.03, .025, .2, C.ink, 0, 0, .04)); g.position.set(0, -.25, .05); g.rotation.x = PI / 2 - .2; return g; },
      eat: () => { const g = cube(C.orange, .12); g.position.set(0, -.28, .04); return g; },
      drink: () => { const g = cyl(.05, .04, .1, C.cream); g.position.set(0, -.27, .05); return g; },
      garden: () => { const g = grp(cyl(.08, .1, .15, C.steel, 0, 0, 0, 10), rot(cyl(.015, .025, .2, C.steel, 0, .02, .14, 6), 1.1)); g.position.set(0, -.3, .06); g.rotation.x = PI / 2; return g; }
    };
    const k = p === 'eatTable' ? 'eat' : p === 'toast' ? 'cook' : p; this.prop(mk[k] ? k : null, mk[k]);
  }
  update(dt, speed = 0) {
    this.pt += dt; const t = this.pt, P = poses[this.pose] || poses.idle, q = P(t, this) || {};
    const c = this.cur, k = 1 - Math.exp(-dt * (q.k || 13));
    const L = (n, v) => (c[n] = c[n] === undefined ? v : c[n] + (v - c[n]) * k);
    const g = n => q[n] || 0, J = this.J;
    this.body.position.y = L('y', g('y')); this.body.rotation.set(L('rx', g('rx')), L('ry', g('ry')), L('rz', g('rz')));
    this.body.position.z = L('bz', g('bz')); this.body.position.x = L('bx', g('bx'));
    J.torso.rotation.set(L('tx', g('tx')), L('ty', g('ty')), L('tz', g('tz')));
    J.torso.scale.y = 1 + sin(t * 2.2) * .012;
    J.head.rotation.set(L('hx', g('hx') - (this.look || 0)), L('hy', g('hy')), L('hz', g('hz')));
    J.la.rotation.set(L('lx', g('lx')), L('ly', g('ly')), -L('lo', q.lo === undefined ? .12 : q.lo)); J.le.rotation.x = L('le', q.le === undefined ? -.15 : q.le);
    J.ra.rotation.set(L('Rx', g('Rx')), L('Ry', g('Ry')), L('ro', q.ro === undefined ? .12 : q.ro)); J.re.rotation.x = L('Re', q.Re === undefined ? -.15 : q.Re);
    J.le.rotation.z = L('lez', g('lez')); J.re.rotation.z = L('rez', g('rez'));
    J.ll.rotation.set(L('L', g('L')), 0, -L('Lo', g('Lo'))); J.lk.rotation.x = L('Lk', g('Lk'));
    J.rl.rotation.set(L('r', g('r')), 0, L('rO', g('rO'))); J.rk.rotation.x = L('rk', g('rk'));
    this.face(this.expr || q.f || 'calm', t);
    this.tongue.visible = this.pose === 'pant' && !this.expr;
  }
  face(f, t) {
    const F = faces[f] || faces.calm; if (this.fc !== f) { this.fc = f; Object.keys(this.mouths).forEach(m => this.mouths[m].visible = m === F.m); }
    const blink = (t + this.def.name.length) % 3.7 < .11 ? .1 : 1;
    this.eyes.forEach((e, i) => { e.scale.set(.032 * .85 * (F.ew || 1), .032 * 1.25 * Math.min(F.e === undefined ? 1 : F.e, blink), .016); });
    this.brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = -s * (F.b || 0) * -1; b.position.y = .092 + (F.by || 0); });
    this.cheeks.forEach(c => c.visible = !!F.c);
  }
}
/* brow b: + = inner ends down (cross), - = worried */
const faces = {
  calm: { m: 'flat' }, happy: { m: 'smile', e: .25, c: 1, by: .012 }, smile: { m: 'smile', by: .01 }, joy: { m: 'grin', e: .22, c: 1, by: .02 }, angry: { m: 'flat', b: .42, e: .8, by: -.018 },
  sad: { m: 'frown', b: -.4, by: .012 }, worry: { m: 'frown', b: -.45, by: .02, e: 1.15 }, scared: { m: 'wide', b: -.5, by: .035, e: 1.4, ew: 1.15 }, sleepy: { m: 'flat', e: .3, by: -.01 }, sleep: { m: 'flat', e: .09, by: -.005 },
  yawn: { m: 'wide', e: .1, by: .03 }, oh: { m: 'open', by: .03, e: 1.2 }, chew: { m: 'smile', e: .8 }, sus: { m: 'flat', b: .25, e: .45, by: -.012 }, sing: { m: 'open', e: .12, c: 1, by: .02 }, wow: { m: 'open', e: 1.35, by: .035, c: 1 }
};
const SITL = { L: -1.45, r: -1.45, Lk: 1.4, rk: 1.4, Lo: .1, rO: .1 };
const sitY = -.44;
const poses = {
  idle: t => ({ y: 0, hy: sin(t * .5) * .35, lx: sin(t * 1.5) * .05, Rx: -sin(t * 1.5) * .05 }),
  walk: t => { const w = sin(t * 9); return { y: abs(cos(t * 9)) * .035, L: w * .65, r: -w * .65, Lk: Math.max(0, -cos(t * 9)) * .8, rk: Math.max(0, cos(t * 9)) * .8, lx: -w * .55, Rx: w * .55, le: -.4, Re: -.4, tz: w * .04, k: 25 }; },
  run: t => { const w = sin(t * 16); return { y: abs(cos(t * 16)) * .07, tx: .2, L: w, r: -w, Lk: .5 + Math.max(0, -cos(t * 16)), rk: .5 + Math.max(0, cos(t * 16)), lx: -w * 1.1, Rx: w * 1.1, le: -1.5, Re: -1.5, k: 30, f: 'scared' }; },
  sneak: t => { const w = sin(t * 4); return { y: -.09, tx: .35, hx: -.3, hy: sin(t * 2) * .6, L: -.5 + w * .4, r: -.5 - w * .4, Lk: .9, rk: .9, lx: -.9, Rx: -.9, le: -1.6, Re: -1.6, bx: 0, f: 'sus' }; },
  /* mystery signals */
  belly: t => ({ hx: .25 + sin(t) * .15, tz: sin(t * 3) * .05, lx: -.5, le: -1.5, lez: .7 + sin(t * 5) * .15, Rx: -.5, Re: -1.5, rez: -.7 + sin(t * 5) * .15, f: sin(t * .9) > .3 ? 'worry' : 'sad' }),
  pant: t => ({ hx: -.12 + sin(t * 9) * .03, tx: .14 + sin(t * 9) * .035, lx: -.3, Rx: sin(t * .8) > .1 ? -2.2 : -.3, Re: sin(t * .8) > .1 ? -1.4 : -.3, f: 'oh' }),
  shiver: t => ({ bx: sin(t * 48) * .014, tx: .18, hx: .15, lx: -.75, le: -1.75, lez: .95, Rx: -.75, Re: -1.75, rez: -.95, Lk: .14, rk: .14, L: -.08, r: -.08, k: 40, f: 'worry' }),
  yawn: t => { const u = t % 6; return u < 2.4 ? { hx: -.35, lx: -2.6, le: -.5, lo: .5, Rx: -2.6, Re: -.5, ro: .5, tx: -.15, k: 5, f: 'yawn' } : { hx: .3 + sin(t * 1.3) * .14, tx: .12, tz: sin(t * 1.1) * .08, k: 5, f: 'sleepy' }; },
  pace: t => ({ ...poses.walk(t * .7), hx: .2, le: -.9, Re: -.9, f: 'angry' }),
  squat: t => { const s = .5 + .5 * sin(t * 1.6); return { y: -.2 * s, bz: -.12 * s, tx: .3 * s, L: -1.1 * s, r: -1.1 * s, Lk: 1.3 * s, rk: 1.3 * s, lx: -1.2 * s, Rx: -1.2 * s, bx: s > .85 ? sin(t * 45) * .008 : 0, f: s > .7 ? 'worry' : 'sad' }; },
  itch: t => { const u = sin(t * .9) > 0; return { hx: .15, hz: u ? .25 : -.2, tz: sin(t * 10) * .03, lx: u ? -.4 : -2.3, le: u ? -1.7 : -2.1, lez: u ? .8 : .3, Rx: u ? -2.4 : -.4, Re: u ? -2.1 + sin(t * 20) * .2 : -1.7 + sin(t * 20) * .2, rez: -.4, L: u ? 0 : -.3, Lk: u ? 0 : .5, f: 'worry', k: 18 }; },
  hop: t => ({ y: abs(sin(t * 8)) * .05, tx: .2, L: -.35, r: -.35, Lk: .5, rk: .5, Lo: -.18, rO: -.18, lx: -.5, le: -.7, lez: .5, Rx: -.5, Re: -.7, rez: -.5, tz: sin(t * 8) * .07, k: 20, f: 'worry' }),
  refuse: t => ({ hx: -.12, hy: .55 + sin(t * .7) * .1, lx: -.8, le: -1.6, lez: 1.0, Rx: -.75, Re: -1.65, rez: -1.0, tx: -.06, r: 0, f: 'angry' }),
  scribble: t => ({ tx: .1, Rx: -1.75 + sin(t * 9) * .07, Re: -.3, rez: sin(t * 6) * .3, ro: sin(t * .6) * .35, lx: -.1, hx: -.05, hy: -.1, f: 'smile' }),
  gaze: t => ({ hx: -.28, hz: .16, lx: .35, le: -.5, Rx: .35, Re: -.5, tz: sin(t * .7) * .03, f: 'sad' }),
  measure: t => { const u = (sin(t * 1.2) + 1) / 2; return { lx: -1.45, Rx: -1.45, lo: .1 + u * .9, ro: .1 + u * .9, le: -.1, Re: -.1, hx: .08, hz: .15, f: 'calm' }; },
  drum: t => ({ ...SITL, y: sitY + .02, L: -1.5, r: -1.5, Lk: 1.9, rk: 1.9, Lo: .4, rO: .4, lx: -.7 + (sin(t * 11) > 0 ? .3 : 0), Rx: -.7 + (sin(t * 11) < 0 ? .3 : 0), le: -.9, Re: -.9, hx: sin(t * 11) * .08, k: 28, f: 'smile' }),
  stars: t => ({ hx: -.55, tx: -.12, Rx: sin(t * .5) > .2 ? -2.5 : 0, Re: -.1, lx: .1, f: 'sad' }),
  lonely: t => ({ ...SITL, y: sitY, Lk: 1.0, rk: 1.0, L: -1.9, r: -1.9, tx: .3, hx: .3, lx: -1.0, le: -.8, lez: .4, Rx: -1.0, Re: -.8, rez: -.4, f: 'sad' }),
  /* using things */
  eat: t => { const u = sin(t * 5); return { tx: .3, hx: u > 0 ? .1 : .35, Rx: u > 0 ? -1.5 : -.9, Re: u > 0 ? -2.0 : -.5, lx: -.5, le: -.4, L: -.3, r: -.3, Lk: .5, rk: .5, y: -.06, f: 'chew' }; },
  eatTable: t => { const u = sin(t * 5); return { tx: .1, hx: u > 0 ? 0 : .2, Rx: u > 0 ? -1.5 : -1.1, Re: u > 0 ? -2.0 : -.4, lx: -.9, le: -.5, f: 'chew' }; },
  drink: t => { const u = sin(t * 2.6) > -.2; return { hx: u ? -.35 : .15, tx: u ? -.08 : .2, Rx: u ? -1.9 : -1.0, Re: u ? -1.7 : -.3, k: 8, f: u ? 'sleepy' : 'happy' }; },
  sockSit: t => ({ ...SITL, y: sitY + .06, bz: -.2, L: -1.5, r: -1.5, Lk: .3, rk: .3, lx: -.7, le: -1.4, lez: .8, Rx: -.7, Re: -1.4, rez: -.8, tz: sin(t) * .04, f: 'happy' }),
  warmHands: t => ({ tx: .12, lx: -1.3, Rx: -1.3, le: -.3, Re: -.3, lez: sin(t * 3) * .15, rez: -sin(t * 3) * .15, f: 'happy' }),
  sleep: t => ({ rx: -PI / 2, y: .08, bz: .55, hx: .1, hz: .25, lx: -.4, le: -1.6, lez: .5, Rx: .05, ro: .3, L: -.1, Lk: .2, tx: sin(t * 1.4) * .012, k: 7, f: 'sleep' }),
  floorSleep: t => ({ rx: -PI / 2, rz: 0, y: .16, bz: .55, L: -1.0, r: -.9, Lk: 1.6, rk: 1.5, lx: -1.0, le: -1.6, Rx: -.9, Re: -1.6, k: 7, f: 'sleep' }),
  kick: t => { const u = t % 2.2; return u < .5 ? { r: .7, rk: .9, tx: -.05, lo: .6, ro: .6, f: 'smile' } : u < .9 ? { r: -1.1, rk: 0, tx: -.12, lo: .8, ro: .8, k: 30, f: 'joy' } : { y: abs(sin(t * 9)) * .06, lx: -2.7, Rx: -2.7, lo: .4, ro: .4, f: 'joy' }; },
  slide: (t, h) => { const u = (t % 3.4) / 3.4; const e = u > .45 && u < .8; const climb = u <= .45; const s = climb ? 0 : Math.min(1, (u - .45) / .3); return climb ? { bz: -1.25, y: u / .45 * 1.3, L: sin(t * 10) * .6 - .5, r: -sin(t * 10) * .6 - .5, Lk: .8, rk: .8, lx: -1.8, Rx: -1.8, k: 22, f: 'smile' } : { bz: -.85 + s * 2.05, y: 1.3 + sitY - s * 1.2 + .1, L: -1.5, r: -1.5, Lk: .1, rk: .1, lx: -2.7, Rx: -2.7, lo: .4, ro: .4, k: 26, f: 'joy' }; },
  sit: t => ({ ...SITL, y: sitY, hy: sin(t * .6) * .4, lx: -.55, le: -.6, Rx: -.55, Re: -.6, f: 'happy' }),
  sitArm: t => ({ ...SITL, y: sitY, tx: -.12, hx: .05, hy: sin(t * .5) * .3, lx: -.7, lo: .5, le: -.8, Rx: -.7, ro: .5, Re: -.8, f: 'happy' }),
  bathe: t => ({ ...SITL, y: sitY + .02, L: -1.7, r: -1.7, Lk: 1.7, rk: 1.7, hx: -.12, hz: sin(t * 2) * .16, lx: -1.0, le: -1.4, lez: .5 + sin(t * 6) * .3, Rx: -1.4, Re: -1.5, rez: -.5 + sin(t * 6) * .3, f: sin(t * 3) > 0 ? 'sing' : 'happy' }),
  loo: t => ({ ...SITL, y: sitY, tx: .22, hx: .2, lx: -.8, le: -1.0, lez: .4, Rx: -.8, Re: -1.0, rez: -.4, f: 'calm' }),
  cook: t => ({ tx: .1, hx: .2, Rx: -1.15 + sin(t * 5) * .15, Re: -.35, lx: -.2, le: -1.5, lo: .5, f: 'smile' }),
  read: t => ({ hx: .28, hy: sin(t * 1.6) * .08, lx: -1.0, le: -1.0, lez: .55, Rx: -1.0, Re: -1.0, rez: -.25, f: t % 5 > 4 ? 'joy' : 'smile' }),
  garden: t => ({ tx: .3, hx: .15, Rx: -1.2, Re: -.4 + sin(t * 2) * .2, lx: -.5, le: -.6, f: 'happy' }),
  hammer: t => { const u = t % .7; return { tx: .18, hx: .2, Rx: u < .35 ? -2.1 : -.9, Re: u < .35 ? -.9 : -.3, lx: -.9, le: -.4, k: 24, f: 'calm' }; },
  pluck: t => ({ tx: .5, hx: -.1, L: -.5, r: -.5, Lk: .8, rk: .8, y: -.1, lx: -1.0, Rx: -1.0 + sin(t * 7) * .12, le: -.3, Re: -.3, f: 'smile' }),
  piano: t => ({ tx: .1 + sin(t * 2) * .04, hz: sin(t * 2) * .16, lx: -1.0 + sin(t * 9) * .08, le: -.55, lez: sin(t * 2.3) * .3, Rx: -1.0 + cos(t * 8) * .08, Re: -.55, rez: sin(t * 1.7) * .3, f: 'sing' }),
  scope: t => ({ tx: .25, hx: -.15, L: -.2, r: -.2, Lk: .35, rk: .35, y: -.03, lx: -1.5, le: -.8, Rx: -1.5, Re: -.8, f: t % 6 > 4 ? 'wow' : 'smile' }),
  petSnail: t => ({ tx: .55, y: -.14, L: -.7, r: -.7, Lk: 1.1, rk: 1.1, Rx: -1.1 + sin(t * 4) * .15, Re: -.2, lx: -.6, le: -.8, f: 'happy' }),
  bounce: t => { const u = abs(sin(t * 3.4)); return { y: u * .95, L: -.5 * u, r: -.5 * u, Lk: .9 * u, rk: .9 * u, lx: -2.6 * u, Rx: -2.6 * u, lo: .5, ro: .5, k: 30, f: 'joy' }; },
  /* quirks */
  wave: t => ({ Rx: -2.7, Re: -.3, rez: sin(t * 9) * .55, hz: .12, f: 'joy', k: 20 }),
  pushup: t => { const u = (sin(t * 3) + 1) / 2; return { rx: 1.35, y: .2 + u * .12, bz: -.5, lx: -1.5, Rx: -1.5, le: -1.3 + u * 1.2, Re: -1.3 + u * 1.2, hx: -.5, f: 'angry' }; },
  yoga: t => ({ rO: .55, r: -.2, rk: 1.9, lx: -2.95, Rx: -2.95, lo: -.12, ro: -.12, tz: sin(t * .8) * .05, k: 4, f: 'sleep' }),
  dance: t => { const s = sin(t * 7), u = t % 4 < 2; return { y: abs(s) * .06, tz: s * .14, ty: s * .3, hz: -s * .15, L: s * .3, r: -s * .3, Lk: .25, rk: .25, lx: u ? -2.4 + s * .4 : -.9, Rx: u ? -2.4 - s * .4 : -.9, le: -1, Re: -1, lo: .4, ro: .4, k: 22, f: 'joy' }; },
  sneeze: t => { const u = t % 3; return u < 1.9 ? { hx: -.3 * u / 1.9, tx: -.1, Rx: -1.6, Re: -2, f: 'yawn', k: 6 } : u < 2.2 ? { hx: .6, tx: .5, y: -.06, L: -.3, r: -.3, Lk: .5, rk: .5, lx: .6, Rx: -1.6, Re: -2, k: 40, f: 'angry' } : { f: 'happy' }; },
  handstand: t => ({ rx: PI, y: 1.45, lx: PI, Rx: PI, lo: 0, ro: 0, le: 0, Re: 0, L: sin(t * 2) * .2, r: -sin(t * 2) * .2, rz: sin(t * 2.4) * .06, k: 8, f: 'wow' }),
  starfish: t => ({ rx: -PI / 2, y: .16, bz: .55, lo: 1.7, ro: 1.7, le: 0, Re: 0, Lo: .5, rO: .5, k: 7, f: 'calm' }),
  argue: t => ({ ...(t % 5 < 2.8 ? { Rx: -1.4 + sin(t * 11) * .25, Re: -.6, lx: 0, lo: .6, le: -1.3, f: sin(t * 13) > 0 ? 'angry' : 'frown' } : { lx: -.9, Rx: -.9, lo: .7, ro: .7, le: -.9, Re: -.9, hz: .2, f: 'oh' }), hx: sin(t * 7) * .06, k: 20 }),
  sweep: t => ({ tx: .22, ty: sin(t * 4) * .35, hx: .2, Rx: -.75, Re: -.6, lx: -.85, le: -.9, lez: .6, f: 'calm' }),
  faces: t => ({ lx: -.6, le: -1.2, lo: .4, hz: sin(t * 2) * .2, f: ['joy', 'angry', 'wow', 'sad', 'sus'][Math.floor(t * 1.1) % 5] }),
  toast: t => ({ tx: .3, hx: .1, y: abs(sin(t * 5)) * .02, lx: -.7, Rx: -.7, le: -1.6, Re: -1.6, lez: .8, rez: -.8, f: 'wow' }),
  conduct: t => ({ lx: -1.7 + sin(t * 4) * .5, Rx: -1.7 + sin(t * 4) * .5, lo: .5 + cos(t * 4) * .3, ro: .5 + cos(t * 4) * .3, hx: -.1, k: 18, f: 'sing' }),
  flex: t => ({ lx: 0, Rx: 0, lo: 1.5, ro: 1.5, le: -2.0 - sin(t * 5) * .2, Re: -2.0 - sin(t * 5) * .2, ly: 1.5, Ry: -1.5, hy: sin(t) * .7, f: 'joy' }),
  scheme: t => ({ tx: .22, hx: .1, hy: sin(t * 1.2) * .5, lx: -.95, le: -1.1, lez: .75 + sin(t * 9) * .15, Rx: -.95, Re: -1.1, rez: -.75 + sin(t * 9) * .15, k: 20, f: 'sus' }),
  heart: t => ({ lx: -2.7, le: -1.1, lez: .9, Rx: -2.7, Re: -1.1, rez: -.9, lo: .3, ro: .3, hx: -.25, tz: sin(t * 3) * .06, f: 'happy' }),
  /* events */
  dangle: t => ({ lx: -2.7, Rx: -2.7, lo: .3, ro: .3, L: sin(t * 7) * .55, r: -sin(t * 7) * .55, Lk: .6, rk: .6, tz: sin(t * 3) * .07, f: 'worry' }),
  dangleHappy: t => ({ lx: -1.1, Rx: -1.1, le: -1.4, Re: -1.4, lez: .6, rez: -.6, L: -.7, r: -.7, Lk: 1, rk: 1, tz: sin(t * 2) * .05, f: 'happy' }),
  scared: t => ({ lx: -2.8, Rx: -2.8, le: -.4 + sin(t * 18) * .3, Re: -.4 - sin(t * 18) * .3, lo: .4, ro: .4, bx: sin(t * 40) * .01, k: 30, f: 'scared' }),
  cheer: t => ({ y: abs(sin(t * 8)) * .16, lx: -2.8, Rx: -2.8, lo: .35, ro: .35, le: -.2, Re: -.2, k: 24, f: 'joy' }),
  shrug: t => ({ lx: -.5, Rx: -.5, le: -1.2, Re: -1.2, lo: .9, ro: .9, hz: .2, f: 'sus' }),
  petted: t => ({ y: -.05, hx: .25, hz: sin(t * 4) * .1, L: -.15, r: -.15, Lk: .3, rk: .3, f: 'happy' }),
  climb: t => ({ lx: -2.8 + sin(t * 9) * .3, Rx: -2.8 - sin(t * 9) * .3, L: -.6 + sin(t * 9) * .5, r: -.6 - sin(t * 9) * .5, Lk: 1, rk: 1, k: 24, f: 'sus' }),
  chat: t => ({ Rx: -.9 + sin(t * 5) * .3, Re: -1.0, ro: .4, lx: -.2, hz: sin(t * 2.5) * .12, hx: sin(t * 6) * .05, f: sin(t * 7) > .2 ? 'grin' : 'happy' }),
  hug: t => ({ tx: .1, lx: -1.4, Rx: -1.4, le: -.6, Re: -.6, lez: .7, rez: -.7, hz: .2, f: 'happy' })
};
faces.grin = faces.joy; faces.frown = faces.sad;

/* HUMANARIUM: every shape in the game, built from simple solids */
'use strict';
const T = THREE;
const G = {};   // builders by item id
const mats = new Map();
const ramp = (() => {
  const t = new T.DataTexture(new Uint8Array([0,110,110,190,190,255,255,255]), 8, 1, T.RedFormat);
  t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t;
})();
const softRamp = (() => {
  const t = new T.DataTexture(new Uint8Array([120,165,215,255,255,255,255,255]), 8, 1, T.RedFormat);
  t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t;
})();
function M(c, o) {
  const k = c + '|' + JSON.stringify(o || 0);
  if (!mats.has(k)) {
    const p = Object.assign({ color:c, gradientMap: o && o.soft ? softRamp : ramp }, o); delete p.soft; delete p.glow;
    if (o && o.glow) { p.emissive = new T.Color(c); p.emissiveIntensity = o.glow; }
    mats.set(k, new T.MeshToonMaterial(p));
  }
  return mats.get(k);
}
const geos = new Map();
const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
const UB = new T.BoxGeometry(1,1,1);
function mesh(g, m, x=0, y=0, z=0) { const o = new T.Mesh(g, m); o.position.set(x,y,z); o.castShadow = o.receiveShadow = true; return o; }
const mat = c => (c && c.isMaterial) ? c : M(c);
function box(w,h,d,c,x,y,z) { const o = mesh(UB, mat(c), x,y,z); o.scale.set(w,h,d); return o; }
function cyl(a,b,h,c,x,y,z,s=14,open=false) { return mesh(geo('c'+[a,b,h,s,open], () => new T.CylinderGeometry(a,b,h,s,1,open)), mat(c), x,y,z); }
function sph(r,c,x,y,z,sx=1,sy=1,sz=1,d=14) { const o = mesh(geo('s'+d, () => new T.SphereGeometry(1,d,Math.ceil(d*.7))), mat(c), x,y,z); o.scale.set(r*sx,r*sy,r*sz); return o; }
function cap(r,l,c,x,y,z) { return mesh(geo('k'+[r,l], () => new T.CapsuleGeometry(r,l,5,12)), mat(c), x,y,z); }
function tor(r,t,c,x,y,z,arc=Math.PI*2,s=24) { return mesh(geo('t'+[r,t,arc,s], () => new T.TorusGeometry(r,t,6,s,arc)), mat(c), x,y,z); }
function grp(...a) { const g = new T.Group(); a.forEach(o => o && g.add(o)); return g; }
const rot = (o,x=0,y=0,z=0) => { o.rotation.set(x,y,z); return o; };
const noCast = o => { o.castShadow = false; return o; };

const C = { cream:0xfbf3d9, wood:0xb98d62, woodD:0x93664a, woodL:0xd8a878, teal:0x4d8a8c, tealD:0x3b6a72, sage:0x8fae7a, leaf:0x5d8a5c, leafD:0x3c6b58,
  coral:0xd9735c, brick:0xb5604f, rose:0xc58a86, sun:0xf2c35a, orange:0xe8893e, water:0x6cc3cf, waterL:0xb8e8e6, plum:0x86608a, lilac:0xb9a3cf, ink:0x2c3440, steel:0x9fb0b8, white:0xfffaf0, card:0xc4956a, cardD:0xa87650 };

/* --- small food --- */
function cube(c,s=.16,x=0,y=0,z=0) { return rot(box(s,s,s,c,x,y,z),0,x*9+z*5,0); }
function snacks(n, r, y) {
  const g = new T.Group(), cs = [C.orange, C.sage, C.coral, C.orange, C.sun, C.sage, C.coral, C.orange];
  for (let i=0;i<n;i++) { const a = i*2.4, d = i ? r*(.45+.5*((i*37%10)/10)) : 0; g.add(cube(cs[i%8], .2, Math.cos(a)*d, y+(i%3)*.05, Math.sin(a)*d)); }
  return g;
}
function leafy(h, n, c1=C.leaf, c2=C.leafD, spread=.35) {
  const g = new T.Group();
  for (let i=0;i<n;i++) { const a = i/n*6.28+.4, l = h*(.7+.3*((i*7%5)/5)), b = sph(1, i%2?c1:c2, 0,l/2,0, .09+h*.06, l/2, .03, 8); const p = grp(b); p.rotation.set(0,a,0); b.rotation.z = -spread; b.position.x = Math.sin(spread)*l/2; g.add(p); }
  return g;
}
const pot = (r=.32,h=.42,c=C.brick) => grp(cyl(r,r*.75,h,c,0,h/2,0), cyl(r*1.12,r*1.12,h*.22,0xcf7a63,0,h*.92,0), noCast(cyl(r*.95,r*.95,.02,0x6e4b3a,0,h*1.04,0)));

/* --- items. Each builder returns a group; userData.fill = parts that show how full it is --- */
G.food1 = () => { const g = grp(cyl(.55,.5,.24,0xd8dde0,0,.12,0,20), noCast(cyl(.47,.47,.02,C.brick,0,.245,0,20))); const f = snacks(8,.36,.3); g.add(f); g.userData.fill = f; for (let i=0;i<16;i++){ const a=i/16*6.28; g.add(noCast(sph(.05,0xc3cbd0,Math.cos(a)*.55,.08,Math.sin(a)*.55)));} return g; };
G.food2 = () => { const g = grp(box(2,.1,1.1,C.wood,0,.72,0), box(1.85,.1,.95,C.woodD,0,.63,0)); [[-.85,-.4],[.85,-.4],[-.85,.4],[.85,.4]].forEach(p=>g.add(box(.13,.6,.13,C.woodD,p[0],.3,p[1]))); g.add(cyl(.46,.4,.05,C.cream,0,.8,.05,24), noCast(tor(.43,.018,C.teal,0,.826,.05).rotateX(Math.PI/2))); const f = snacks(8,.28,.9); f.position.z=.05; g.add(f); g.userData.fill = f; g.add(cyl(.09,.07,.2,C.coral,.72,.87,-.2), cyl(.05,.05,.24,C.cream,-.75,.89,-.25), noCast(sph(.04,0,-.75,1.05,-.25,1,1.6,1).rotateX(0))); g.children[g.children.length-1].material = M(C.sun,{glow:.6}); return g; };
G.water1 = () => { const w = noCast(cyl(.27,.27,.02,C.water,0,.56,0,18)); const g = grp(cyl(.34,.26,.62,0xc9d3d6,0,.31,0,18), tor(.33,.035,0xaebcc2,0,.62,0).rotateX(Math.PI/2)); g.add(noCast(cyl(.29,.29,.012,0x7e8d94,0,.622,0,18))); w.position.y=.634; g.add(w); g.userData.fill = w; for(let i=0;i<10;i++){const a=i/10*6.28;g.add(noCast(sph(.03,0xaebcc2,Math.cos(a)*.31,.3+(i%2)*.14,Math.sin(a)*.31)));} return g; };
G.water2 = () => { const g = grp(cyl(.44,.4,1.15,C.teal,0,.68,0,18), cyl(.46,.46,.07,C.cream,0,.95,0,18), cyl(.44,.44,.07,C.cream,0,.42,0,18), cyl(.48,.44,.1,C.woodD,0,.07,0,18), box(.1,.1,.22,C.sun,0,.62,.46), box(.05,.16,.05,C.sun,0,.7,.52)); const w = noCast(cyl(.38,.38,.03,C.water,0,1.265,0,18)); g.add(w); g.userData.fill = w; return g; };
G.warm1 = () => { const g = grp(rot(cap(.42,.75,C.coral,0,.36,-.05),Math.PI/2,0,0), sph(.5,C.coral,0,.38,.42,.95,.8,.75), rot(cyl(.46,.46,.26,C.cream,0,.38,-.62,16),Math.PI/2,0,0)); [ -.3,-.02,.26].forEach(z=>g.add(noCast(rot(tor(.425,.035,C.cream,0,.36,z),0,0,0)))); g.add(noCast(rot(cyl(.36,.36,.02,0x7c3f37,0,.38,-.755,16),Math.PI/2,0,0))); g.rotation.y=Math.PI; return grp(g); };
G.warm2 = () => { const g = grp(box(1.6,1.3,.6,C.brick,0,.65,0), box(1.8,.14,.8,C.woodL,0,1.36,0), noCast(box(.9,.75,.05,0x3a2a2c,0,.48,.3)), box(1.1,.12,.3,C.steel,0,.06,.42), box(.7,.5,.5,C.brick,0,1.6,-.05)); for(let r=0;r<5;r++)for(let i=0;i<4;i++){const x=-.6+i*.4+(r%2)*.12;if(Math.abs(x)>.5||r>3)g.add(noCast(box(.26,.12,.02,0xc97663,x,.2+r*.24,.305)));} const f = new T.Group(); [[0,.3,.2],[-.2,.24,.14],[.2,.26,.15]].forEach((a,i)=>{const s=sph(1,M(i?C.sun:C.orange,{glow:.7}),a[0],a[1],.36,a[2],a[2]*1.7,.06);f.add(noCast(s));}); g.add(f); g.userData.flick=f; g.add(rot(cyl(.07,.07,.7,C.woodD,0,.14,.4,8),0,0,Math.PI/2)); return g; };
G.sleep1 = () => { const g = grp(box(1.4,.36,2,C.sun,0,.2,0), box(1.4,.1,2,C.leaf,0,.05,0)); for(let i=0;i<14;i++){const x=((i*53)%100)/100*1.2-.6,z=((i*31)%100)/100*1.8-.9;g.add(noCast(sph(.05+.02*(i%3),0xd6a544,x,.38,z,1,.2,1,8)));} return g; };
const bed = (c,c2) => { const g = grp(box(1.44,.16,2.2,C.woodL,0,.34,0), box(1.36,.24,2.1,0xf6e6c0,0,.5,0), box(1.5,1.1,.14,C.woodD,0,.62,-1.1), box(1.58,.1,.2,C.woodL,0,1.2,-1.1), box(1.05,.18,.5,C.white,0,.7,-.74)); [[-.62,-1],[.62,-1],[-.62,1],[.62,1]].forEach(p=>g.add(box(.15,.34,.15,C.woodD,p[0],.17,p[1]))); g.add(box(1.46,.14,1.35,c,0,.64,.42), box(1.47,.02,.1,C.cream,0,.715,-.1), box(1.47,.02,.05,C.cream,0,.715,-.0), box(1.48,.3,.03,c2,0,.52,1.09)); const l = sph(.24,c,.3,.72,.6,1.3,.7,1); l.visible=false; g.add(l); g.userData.lump = l; return g; };
G.sleep2 = () => bed(C.plum,0x6f4d74);
G.fun1 = () => { const b = sph(.3,C.water,0,.3,0); const g = grp(b); const s = noCast(sph(.302,C.coral,0,0,0,1,.18,1)); s.scale.set(1.005,.2,1.005); s.rotation.set(.5,0,.6); b.add(s); g.userData.ball = b; return g; };
G.fun2 = () => { const g = new T.Group(); [-.3,.3].forEach(z=>{g.add(box(.08,1.3,.08,C.tealD,-1.05,.65,z), box(.08,1.3,.08,C.tealD,-.65,.65,z));}); for(let i=0;i<4;i++) g.add(box(.07,.07,.6,C.sun,-1.08,.28+i*.3,0)); g.add(box(.5,.08,.7,C.sun,-.85,1.3,0)); const s = grp(box(1.95,.07,.62,C.coral,0,0,0), box(1.95,.18,.06,C.brick,0,.07,.32), box(1.95,.18,.06,C.brick,0,.07,-.32)); s.position.set(.22,.72,0); s.rotation.z=-.68; g.add(s, box(.4,.07,.62,C.coral,1.08,.1,0)); return g; };
G.sit1 = () => grp(cyl(.42,.42,.12,C.woodL,0,.06,0,18), cyl(.42,.42,.12,C.woodL,0,.55,0,18), cyl(.33,.33,.42,C.coral,0,.3,0,18), tor(.335,.02,C.brick,0,.22,0).rotateX(Math.PI/2), tor(.335,.02,C.brick,0,.34,0).rotateX(Math.PI/2), tor(.335,.02,C.brick,0,.42,0).rotateX(Math.PI/2));
G.sit2 = () => grp(box(1,.32,.9,C.teal,0,.3,0), box(1.3,.9,.26,C.teal,0,.72,-.42), sph(.65,C.teal,0,1.17,-.42,1,.25,.2), box(.24,.62,.95,C.tealD,-.56,.42,0), box(.24,.62,.95,C.tealD,.56,.42,0), rot(cyl(.13,.13,.95,C.tealD,-.56,.73,0,12),Math.PI/2), rot(cyl(.13,.13,.95,C.tealD,.56,.73,0,12),Math.PI/2), box(.82,.1,.7,0x62a3a4,0,.5,.08), ...[[-.5,-.4],[.5,-.4],[-.5,.4],[.5,.4]].map(p=>cyl(.05,.04,.14,C.woodD,p[0],.07,p[1])));
G.clean1 = () => { const w = noCast(cyl(.62,.62,.02,C.water,0,.62,0,24)); const g = grp(mesh(geo('cupo',()=>new T.CylinderGeometry(.72,.46,.76,24,1,true)),M(C.cream,{side:2}),0,.4,0), cyl(.46,.46,.04,C.cream,0,.04,0,24), tor(.72,.045,C.woodL,0,.78,0).rotateX(Math.PI/2), rot(tor(.22,.06,C.cream,.78,.42,0),0,0,0), noCast(tor(.66,.018,C.teal,0,.6,0).rotateX(Math.PI/2)), w, noCast(tor(.4,.012,C.waterL,0,.635,0).rotateX(Math.PI/2))); return g; };
G.clean2 = () => { const sh = mesh(geo('tubo',()=>new T.CylinderGeometry(.62,.5,.62,24,1,true)),M(C.white,{side:2}),0,.46,0); sh.scale.z=1.5; const b = cyl(.5,.5,.05,C.white,0,.17,0,24); b.scale.z=1.5; const r = tor(.62,.05,C.sun,0,0,0); r.rotation.x=Math.PI/2; r.scale.y=1.5; r.position.y=.77; const w = noCast(cyl(.56,.56,.02,C.water,0,.62,0,24)); w.scale.z=1.5; const g = grp(sh,b,r,w, box(.09,.5,.09,C.sun,0,.95,-.95), box(.09,.09,.3,C.sun,0,1.18,-.82)); [[-.35,-.6],[.35,-.6],[-.35,.6],[.35,.6]].forEach(p=>g.add(sph(.12,C.sun,p[0],.1,p[1]))); return g; };
G.loo1 = () => grp(cyl(.36,.3,.12,C.sun,0,.06,0,18), cyl(.1,.16,.3,C.sun,0,.25,0,14), mesh(geo('eggc',()=>new T.CylinderGeometry(.42,.2,.36,18,1,true)),M(C.cream,{side:2}),0,.5,0), tor(.4,.055,C.coral,0,.68,0).rotateX(Math.PI/2));
G.loo2 = () => { const g = grp(cyl(.2,.28,.34,C.white,0,.17,.12,16), cyl(.4,.24,.24,C.white,0,.42,.14,18), tor(.33,.07,C.woodL,0,.55,.14).rotateX(Math.PI/2), box(.72,.62,.28,C.white,0,.84,-.36), box(.8,.08,.34,C.cream,0,1.18,-.36), sph(.05,C.sun,.22,1.02,-.2)); [-1,1].forEach(s=>{const p=box(.06,1.35,.95,s<0?C.rose:C.rose,s*.66,.72,.05);p.rotation.y=s*.12;g.add(p, box(.08,.06,.97,C.woodL,s*.66,1.4,.05));}); return g; };
G.cook1 = () => { const f = noCast(sph(1,M(C.orange,{glow:.8}),0,.46,0,.1,.18,.1)); const g = grp(cyl(.3,.3,.3,C.cream,0,.15,0,18), cyl(.015,.015,.1,C.ink,0,.34,0,6), f, cyl(.36,.3,.16,C.ink,0,.84,0,18), box(.5,.05,.08,C.woodD,.55,.88,0), tor(.4,.03,C.steel,0,.72,0).rotateX(Math.PI/2)); [0,2.1,4.2].forEach(a=>g.add(rot(cyl(.025,.025,.74,C.steel,Math.cos(a)*.42,.36,Math.sin(a)*.42,6),Math.sin(a)*.12,0,-Math.cos(a)*.12))); g.add(cube(C.sun,.16,0,.95,0)); g.userData.flick=f; return g; };
G.cook2 = () => { const g = grp(box(2.2,.8,.8,C.teal,0,.42,0), box(2.3,.09,.9,C.woodL,0,.86,0), box(.62,.5,.03,C.ink,-.62,.42,.41), box(.5,.05,.06,C.steel,-.62,.72,.44), box(.5,.6,.03,C.tealD,.2,.42,.41), box(.5,.6,.03,C.tealD,.78,.42,.41), sph(.035,C.sun,.36,.45,.44), sph(.035,C.sun,.62,.45,.44), box(.52,.36,.32,C.coral,.55,1.1,0), box(.36,.04,.06,C.ink,.55,1.285,-.06), box(.36,.04,.06,C.ink,.55,1.285,.06), cyl(.2,.17,.14,C.steel,-.62,.98,0,16), box(2.2,.9,.08,C.cream,0,1.35,-.4)); const t = grp(box(.3,.26,.05,0xd99a4e,.55,1.34,-.06), box(.3,.26,.05,0xd99a4e,.55,1.34,.06)); g.add(t); g.userData.toast = t; return g; };
G.books1 = () => { const g = new T.Group(); [[C.coral,-.3,0,.2],[C.teal,.12,.06,-.25],[C.sun,.36,-.1,.5]].forEach((a,i)=>{const s=grp(box(.5,.05,.6,C.white,0,0,0),noCast(box(.38,.012,.46,a[0],0,.03,0)));s.position.set(a[1],.04+i*.05,a[2]);s.rotation.y=a[3];g.add(s);}); return g; };
G.books2 = () => { const g = grp(box(1.6,1.75,.08,C.tealD,0,.9,-.26), box(.08,1.8,.55,C.teal,-.78,.9,0), box(.08,1.8,.55,C.teal,.78,.9,0), box(1.7,.08,.62,C.woodL,0,1.82,0)); const cs=[C.coral,C.sun,C.sage,C.plum,C.cream,C.orange,C.teal,C.rose]; [.1,.66,1.22].forEach((y,r)=>{g.add(box(1.5,.07,.5,C.woodL,0,y,0)); for(let i=0;i<9;i++){const h=.3+((i*7+r*3)%4)*.045;if((i+r*2)%8!==5)g.add(box(.12,h,.34,cs[(i*3+r)%8],-.62+i*.155,y+.035+h/2,0));}}); return g; };
G.nature1 = () => { const g = grp(cyl(.7,.66,.16,C.steel,0,.08,0,24), noCast(cyl(.62,.62,.04,0x6e4b3a,0,.16,0,24))); for(let i=0;i<9;i++){const a=i*2.4,d=.13*i**.6*1.1;g.add(sph(.16+.04*(i%3),i%2?C.sage:C.leaf,Math.cos(a)*d,.2,Math.sin(a)*d,1,.7,1,9));} g.add(cyl(.012,.012,.3,C.leafD,.2,.4,.1,5), sph(.06,C.coral,.2,.56,.1)); return g; };
G.nature2 = () => { const g = grp(box(2.2,.36,1.2,C.wood,0,.18,0), noCast(box(2.04,.04,1.04,0x6e4b3a,0,.36,0))); [-.75,-.25,.25,.75].forEach((x,i)=>{const p=leafy(.75,6,C.leaf,C.sage,.4);p.position.set(x,.36,-.18);g.add(p, cyl(.02,.02,.9,C.woodL,x,.8,-.18,5), sph(.09,i%2?C.coral:C.orange,x+.13,.78,-.02), sph(.08,C.coral,x-.12,.62,.02));}); [-.8,-.4,0,.4,.8].forEach(x=>g.add(sph(.12,C.sage,x,.42,.32,1,.8,1,8))); return g; };
G.build1 = () => { const g = grp(cyl(.2,.24,.62,C.white,-.42,.31,-.1,14), cyl(.05,.16,.24,C.coral,-.42,.74,-.1,12), noCast(box(.3,.2,.02,C.teal,-.42,.32,.13))); for(let i=0;i<7;i++){const m=grp(box(.07,.07,.95,C.woodL,0,0,0),box(.1,.1,.14,C.coral,0,0,.5));m.position.set(.3+(i%3)*.12,.05+Math.floor(i/3)*.09,0);m.rotation.y=.12*(i%4-1.5);g.add(m);} return g; };
G.build2 = () => { const g = grp(box(2,.12,.9,C.woodL,0,.78,0), box(1.8,.1,.7,C.woodD,0,.24,0)); [[-.85,-.35],[.85,-.35],[-.85,.35],[.85,.35]].forEach(p=>g.add(box(.15,.74,.15,C.woodD,p[0],.37,p[1]))); g.add(box(1.9,.8,.06,C.cream,0,1.3,-.42), box(.08,.42,.03,C.woodD,-.6,1.3,-.37), box(.26,.12,.05,C.steel,-.6,1.52,-.37), box(.4,.2,.02,C.steel,.1,1.38,-.37), box(.12,.2,.04,C.coral,.36,1.38,-.37), box(.35,.3,.35,C.card,.55,.99,.05), box(.3,.06,.5,C.woodL,-.4,.87,.1)); return g; };
G.music1 = () => { const g = grp(box(1.1,.42,.75,C.card,0,.21,0), noCast(box(.92,.02,.58,0x6a4a3a,0,.425,0))); [C.coral,C.sun,C.teal,C.plum].forEach((c,i)=>g.add(noCast(box(.035,.03,.8,c,-.3+i*.2,.45,0)))); return g; };
G.music2 = () => { const g = grp(box(1.8,.95,.55,C.plum,0,.72,-.18), box(1.9,.08,.65,0x6f4d74,0,1.22,-.18), box(1.8,.12,.4,0x6f4d74,0,.62,.24), noCast(box(1.6,.05,.26,C.white,0,.7,.26)), box(.14,.6,.14,C.woodD,-.8,.3,.36), box(.14,.6,.14,C.woodD,.8,.3,.36), box(.6,.4,.03,C.cream,0,1.02,.12)); for(let i=0;i<11;i++) if(i%7!==2&&i%7!==6) g.add(noCast(box(.06,.04,.15,C.ink,-.7+i*.14,.74,.21))); return g; };
G.stars1 = () => { const l = mesh(geo('lens',()=>new T.CylinderGeometry(.4,.4,.05,24)),M(C.waterL,{transparent:true,opacity:.6}),0,1.15,0); const t = tor(.42,.06,C.sun,0,1.15,0); t.rotation.x=-.5; l.rotation.x=Math.PI/2-.5; return grp(cyl(.3,.36,.1,C.woodD,0,.05,0,16), cyl(.05,.06,.7,C.woodL,0,.42,0,10), t, l); };
G.stars2 = () => { const tube = grp(rot(cyl(.2,.2,.9,C.tealD,0,0,-.1,16),Math.PI/2), rot(cyl(.25,.25,.24,C.sun,0,0,-.62,16),Math.PI/2), rot(cyl(.12,.12,.4,C.sun,0,0,.5,12),Math.PI/2)); tube.position.y=1.28; tube.rotation.x=.5; const g = grp(tube, sph(.13,C.sun,0,1.12,0)); [0,2.1,4.2].forEach(a=>{const l=cyl(.04,.04,1.15,C.woodD,Math.sin(a)*.24,.54,Math.cos(a)*.24,6);l.rotation.set(-Math.cos(a)*.42,0,Math.sin(a)*.42);g.add(l);}); return g; };
G.friend1 = () => crateModel(.55);
G.rug = () => { const g = grp(noCast(box(2,.03,1.3,C.rose,0,.015,0))); [-.8,-.68,.68,.8].forEach(x=>g.add(noCast(box(.05,.012,1.3,C.cream,x,.034,0)))); for(let i=0;i<11;i++)[-1,1].forEach(s=>g.add(noCast(box(.1,.02,.04,C.rose,s*1.04,.012,-.6+i*.12)))); return g; };
G.lamp = () => { const s = sph(.42,M(C.coral,{glow:.35}),0,.85,0,1,.62,1); const g = grp(cyl(.13,.18,.8,C.cream,0,.4,0,14), s); [[.2,.24],[-.22,.18],[0,-.2],[.05,.36],[-.3,-.05]].forEach(p=>g.add(noCast(sph(.06,M(C.cream,{glow:.4}),p[0],.85+.62*Math.sqrt(Math.max(0,.176-p[0]**2-p[1]**2)),p[1],1,.5,1)))); g.userData.glow = 1; return g; };
G.fern = () => { const l = leafy(1,9,C.leaf,C.leafD,.42); l.position.y=.4; return grp(pot(), l); };
G.easel = () => { const p = grp(box(1.1,.82,.06,C.woodD,0,0,0), noCast(box(.98,.7,.02,C.cream,0,0,.035)), noCast(box(.86,.58,.02,0xb9d3da,0,0,.045))); [[-.14,-.1,.26,0x7ba08f],[.2,-.14,.2,0x54808a]].forEach(a=>{const m=noCast(mesh(geo('tri'+a[2],()=>new T.CylinderGeometry(0,a[2],a[2]*1.4,3)),M(a[3]),a[0],a[1],.05));m.scale.z=.05;p.add(m);}); p.add(noCast(sph(.08,C.sun,.24,.14,.055,1,1,.1)), noCast(box(.86,.14,.02,C.sage,0,-.22,.06))); p.position.y=1.05; p.rotation.x=-.12; return grp(p, rot(box(.06,1.5,.06,C.woodL,-.35,.72,.06),0,0,-.1), rot(box(.06,1.5,.06,C.woodL,.35,.72,.06),0,0,.1), rot(box(.06,1.4,.06,C.woodL,0,.68,-.25),.25)); };
G.gnome = () => grp(cyl(.16,.26,.42,C.teal,0,.25,0,14), sph(.17,0xf0b898,0,.55,0), sph(.16,C.white,0,.46,.08,1,1.2,.7), cyl(.01,.2,.5,C.coral,0,.86,0,14), sph(.04,0xe59a86,0,.56,.17), sph(.08,C.ink,-.1,.05,.1), sph(.08,C.ink,.1,.05,.1));
G.radio = () => grp(box(.8,.5,.34,C.sage,0,.3,0), noCast(rot(cyl(.16,.16,.02,C.cream,-.2,.3,.18,16),Math.PI/2)), noCast(box(.26,.08,.02,C.cream,.2,.42,.18)), sph(.04,C.coral,.12,.22,.18), sph(.04,C.sun,.28,.22,.18), rot(cyl(.012,.012,.6,C.steel,.3,.8,0,6),0,0,-.35), box(.6,.04,.06,C.woodD,0,.6,0));
G.snail = () => { const sh = sph(.26,C.lilac,-.05,.32,0,1,1,.7); const s = noCast(tor(.14,.03,C.plum,-.05,.32,.17)); const g = grp(rot(cap(.1,.45,C.sun,0,.1,0),0,0,Math.PI/2), sh, s, noCast(sph(.05,C.plum,-.05,.32,.18)), rot(cap(.07,.18,C.sun,.3,.2,0),0,0,-.4), cyl(.012,.012,.16,C.sun,.36,.38,.05,5), cyl(.012,.012,.16,C.sun,.36,.38,-.05,5), sph(.035,C.ink,.36,.46,.05), sph(.035,C.ink,.36,.46,-.05)); const o = grp(g); o.userData.snail = g; return o; };
G.tramp = () => { const g = grp(tor(.7,.08,C.coral,0,.34,0).rotateX(Math.PI/2), noCast(cyl(.66,.66,.03,C.ink,0,.33,0,24))); [0,1.57,3.14,4.71].forEach(a=>g.add(cyl(.05,.05,.34,C.steel,Math.cos(a+.78)*.62,.17,Math.sin(a+.78)*.62,8))); return g; };
/* decoys */
G.battery = () => rot(grp(cyl(.28,.28,.9,C.leaf,0,.5,0,18), cyl(.28,.28,.3,C.sun,0,.84,0,18), cyl(.1,.1,.1,C.steel,0,1.04,0,12)),0,0,0);
G.button = () => { const g = grp(cyl(.5,.5,.12,C.plum,0,0,0,24), tor(.44,.05,0x6f4d74,0,.06,0).rotateX(Math.PI/2)); [[-.12,-.12],[.12,-.12],[-.12,.12],[.12,.12]].forEach(p=>g.add(noCast(cyl(.06,.06,.02,C.ink,p[0],.07,p[1],10)))); g.rotation.x=1.1; g.position.y=.45; return grp(g); };
G.comb = () => { const g = grp(box(1.3,.22,.1,C.teal,0,.7,0)); for(let i=0;i<11;i++) g.add(box(.05,.5,.08,C.teal,-.6+i*.12,.4,0)); return g; };
G.pepper = () => grp(cyl(.26,.32,.7,C.wood,0,.35,0,16), sph(.28,C.steel,0,.72,0,1,.7,1), sph(.03,C.ink,0,.92,0), sph(.03,C.ink,.1,.89,.05), sph(.03,C.ink,-.1,.89,.05));
G.icecube = () => grp(rot(box(.7,.7,.7,M(C.waterL,{transparent:true,opacity:.8}),0,.38,0),0,.5,0), noCast(cyl(.6,.6,.02,C.water,0,.01,0,18)));
G.magnet = () => { const a = tor(.34,.13,C.coral,0,.62,0,Math.PI); return grp(a, box(.24,.36,.24,C.coral,-.34,.46,0), box(.24,.36,.24,C.coral,.34,.46,0), box(.25,.18,.25,C.steel,-.34,.2,0), box(.25,.18,.25,C.steel,.34,.2,0)); };
G.bell = () => grp(cyl(.14,.4,.55,C.sun,0,.42,0,18), sph(.15,C.sun,0,.7,0), tor(.4,.04,0xd9a53f,0,.16,0).rotateX(Math.PI/2), sph(.1,0xb98435,0,.1,0), tor(.09,.03,C.woodD,0,.9,0));
G.key = () => { const g = grp(tor(.22,.07,C.sun,0,.95,0), box(.1,.75,.08,C.sun,0,.4,0), box(.24,.1,.08,C.sun,.12,.12,0), box(.18,.1,.08,C.sun,.1,.28,0)); return g; };
G.cactus = () => grp(pot(.3,.36), rot(cap(.2,.5,C.leaf,0,.75,0),0,0,0), rot(cap(.09,.2,C.leaf,.28,.8,0),0,0,-.5), rot(cap(.09,.16,C.leaf,-.26,.68,0),0,0,.6), sph(.08,C.rose,0,1.2,0));
G.egg = () => sph(.42,0xf3dcc0,0,.52,0,1,1.25,1) && grp(sph(.42,0xf3dcc0,0,.52,0,1,1.25,1));
G.flower = () => { const g = grp(cyl(.03,.03,.85,C.leafD,0,.42,0,6), sph(.12,C.sun,0,.92,.04)); for(let i=0;i<7;i++){const a=i/7*6.28;g.add(sph(.15,C.rose,Math.cos(a)*.22,.92+Math.sin(a)*.22,0,1,1,.4));} g.add(rot(sph(.18,C.leaf,.16,.35,0,1,.4,.3),0,0,.5)); return g; };
G.coin = () => { const g = grp(rot(cyl(.45,.45,.09,C.sun,0,.5,0,24),Math.PI/2), noCast(tor(.34,.03,0xd9a53f,0,.5,.05)), noCast(box(.08,.32,.02,0xd9a53f,0,.5,.05))); return g; };
G.dice = () => { const d = grp(box(.7,.7,.7,C.white,0,0,0)); [[0,0,.351],[.18,.18,.351],[-.18,-.18,.351],[-.15,.351,-.15],[.15,.351,.15],[.351,0,0]].forEach(p=>d.add(noCast(sph(.06,C.ink,...p)))); d.position.y=.36; d.rotation.y=.4; return grp(d); };

function crateModel(s=1) {
  const g = new T.Group(), a = 2.4, h = 1.5, w = .1;
  g.add(box(a,.1,a,C.cardD,0,.05,0), box(a,h,w,C.card,0,h/2,-a/2), box(a,h*.62,w,C.card,0,h*.31,a/2), box(w,h,a,C.cardD,-a/2,h/2,0), box(w,h,a,C.cardD,a/2,h/2,0));
  [[-1,-1],[1,-1]].forEach(p=>g.add(box(.18,h+.04,.18,C.sun,p[0]*a/2,h/2,p[1]*a/2))); [[-1,1],[1,1]].forEach(p=>g.add(box(.18,h*.62+.04,.18,C.sun,p[0]*a/2,h*.31,p[1]*a/2)));
  g.add(noCast(box(.8,.5,.02,C.cream,-.45,h*.32,a/2+.06))); [0,1,2,3,4,5,6].forEach(i=>g.add(noCast(box(.03+.02*(i%2),.26,.02,C.ink,-.72+i*.09,h*.3,a/2+.075))));
  [.45,.72].forEach(x=>{g.add(noCast(box(.05,.26,.02,C.woodD,x,h*.28,a/2+.06)), noCast(rot(mesh(geo('ar',()=>new T.CylinderGeometry(0,.12,.16,3)),M(C.woodD),x,h*.28+.18,a/2+.06),0,0,0)));});
  g.scale.setScalar(s); return grp(g);
}

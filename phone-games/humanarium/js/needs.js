/* HUMANARIUM: every human has needs of its own. The bars show how the whole family is doing. */
'use strict';
const METERS = () => D.needs.filter(n => n.meter && has(n.id));
const mOf = a => { // one human's own levels. Takes an agent, a family record or an id
  if (!a) return S.meters; if (a.guest && a.guest.visit) return a.vm || (a.vm = { food: 80, water: 80, sleep: 90, fun: 60, clean: 90, loo: 90 }); const id = typeof a === 'string' ? a : a.def.id || a.def; let m; if (id === S.def) m = S.meters; else { const N0 = S.need || (S.need = {}); m = N0[id] || (N0[id] = {}); }
  METERS().forEach(n => { if (m[n.id] === undefined || !isFinite(m[n.id])) m[n.id] = id === S.def ? 60 : rnd(58, 88); }); return m;
};
const Needs = {
  of(k) { return family().map(f => ({ id: f.def, name: f.name, v: mOf(f.def)[k] })).filter(q => q.v !== undefined); },
  avg(k) { const L = this.of(k); return L.length ? L.reduce((t, q) => t + q.v, 0) / L.length : 0; },
  most(k) { // somebody who needs it clearly more than the others do
    const L = this.of(k).sort((a, b) => a.v - b.v); if (L.length < 2) return null; const w = L[0], rest = L.slice(1).reduce((t, q) => t + q.v, 0) / (L.length - 1); return w.v < 62 && rest - w.v >= 16 ? w : null;
  },
  tick(dt) {
    const L = METERS(); family().forEach(f => {
      const a = all().find(q => q.def.id === f.def && !q.off && !(q.guest && q.guest.visit)), m = mOf(f.def), d = D.humans.find(h => h.id === f.def).decay || {}, asleep = a && a.task && a.task.started && a.task.pose.includes('leep');
      L.forEach(n => { const k = n.id; if (!a) { const own = !S.wall || k === 'sleep' || Rooms.can(f.def, k); m[k] = own || !S.wall ? m[k] + (76 - m[k]) * Math.min(1, dt * .012) : Math.max(Math.min(45, m[k]), m[k] - n.rate * .5 * dt); return; } // the ones in other rooms look after themselves
        if (k === 'sleep' && asleep) { m.sleep = Math.min(100, m.sleep + dt * 5); return; } m[k] = Math.max(S.wall && !ownsAnywhere(k) ? Math.min(45, m[k]) : 0, m[k] - n.rate * (d[k] || 1) * dt * (asleep ? .3 : 1)); if (m[k] <= 1) { if (f.main) S.trust = Math.max(0, S.trust - dt * .02); else f.trust = Math.max(0, (f.trust || 0) - dt * .02); } });
      if (a) { const was = a.h.dirt.visible; a.h.dirt.visible = has('clean') && m.clean < 50 && !(G0.bath && G0.bath.a === a); if (a.h.dirt.visible && !was && !S.tips.bath) { S.tips.bath = 1; think(`${nameOf(a)} is getting grubby. <b>Tap the ${lvl('clean') > 1 ? 'bathtub' : 'teacup'}</b> for bath time.`); } }
    });
  },
  act(a) { // housemates and friends see to themselves when something runs low
    const m = mOf(a), L = METERS().filter(n => m[n.id] < (n.id === 'fun' ? 52 : n.id === 'sleep' || n.id === 'clean' ? 24 : 46)).sort((x, y) => m[x.id] - m[y.id]); if (!L.length || Math.random() > .9) return false; const visit = a.guest && a.guest.visit;
    for (const n of L) {
      const k = n.id, s = slots[k], it = S.items[k]; if (k === 'fun') { const L1 = Object.keys(slots).filter(q => live(q) && slots[q].def.use && !busyBy(q, a) && (q === 'fun' || D.items[q] && D.items[q].fun || ['radio', 'tramp', 'music', 'books', 'build', 'nature'].includes(q))); if (L1.length) return a.use(pick(L1)); continue; } if (k === 'sleep') { const b = Beds.lie && live('dbl') && !busyBy('dbl', a) ? 'dbl' : [...FBEDS, 'sleep'].find(q => live(q) && !busyBy(q, a)); if (b === 'dbl') { if (Beds.lie(a, 18)) return true; } else if (b) return a.use(b); const [x, z] = a.randomSpot(); a.go(x, z, { pose: 'floorSleep', dur: 15, kind: 'idle', yaw: .3 }); return true; }
      if (!live(k)) { if (!visit && elsewhere(k, a)) { tubeGo(a, k); return true; } if (visit || Math.random() > .3) continue; const [x, z] = a.randomSpot(); a.go(x, z, { pose: n.pose, dur: 7, kind: 'beg', id: k, words: ['ME', 'WANT', n.word] }); return true; }
      if (s.def.supply && it.supply <= 0) { if (visit || all().some(q => q !== a && q.task && q.task.kind === 'beg' && q.task.id === k)) continue; const fr = front(s, 1, rnd(-.5, .5)); a.go(fr[0], fr[1], { pose: n.pose, dur: 7, kind: 'beg', id: k, yaw: 0, words: ['YOU', 'WANT', n.word] }); return true; }
      if (busyBy(k, a)) continue; return a.use(k);
    } return false;
  },
  bather() { // who gets the bath: the one you picked if it needs one, otherwise the muddiest
    const L = crew().filter(a => a.mode === 'free' && !a.hold && !(a.task && (a.task.pose.includes('leep') || a.task.duet || ['break', 'lurk', 'decoy', 'gift', 'treat', 'queue'].includes(a.task.kind)))), p = petOf(); if (!L.length) return null; if (L.includes(p) && mOf(p).clean <= 60) return p; return L.sort((a, b) => mOf(a).clean - mOf(b).clean)[0];
  },
  bar(n, M) { // one bar on the left
    let e = M.querySelector(`[data-m=${n.id}]`); if (!e) { e = el('div', 'meter', `${icon(METIC[n.id])}<i><b></b></i><span class="who1" hidden></span>`); e.dataset.m = n.id; e.setAttribute('role', 'img'); M.append(e); }
    const v = this.avg(n.id), w = this.most(n.id), q = e.lastChild; e.querySelector('b').style.width = v + '%'; e.style.setProperty('--v', v + '%'); e.classList.toggle('low', v < 30); const h = w ? `${pic('h:' + w.id)}<u>${esc(w.name)}</u>` : ''; if (q._h !== h) { q.innerHTML = q._h = h; q.hidden = !w; } q.classList.toggle('now', !!w && w.v < 30);
    e.setAttribute('aria-label', `${n.meter} ${Math.round(v)}%${family().length > 1 ? ' for everyone together' : ''}${w ? `. ${w.name} needs it most, ${Math.round(w.v)}%` : ''}`);
  },
  card(id) { // what the pop-up says
    const n = need(id), [what, how] = D.needTip[id], own = ownsAnywhere(id), v = Math.round(this.avg(id)), L = this.of(id).sort((a, b) => a.v - b.v), w = this.most(id), low = L.filter(q => q.v < 30), one = L.length < 2, names = low.slice(0, 3).map(q => esc(q.name)), who = names.join(', ').replace(/, ([^,]*)$/, ' and $1') + (low.length > 3 ? ` and ${low.length - 3} more` : '');
    const say = one ? (v < 30 ? `<em class="low">${esc(S.name)} needs this now!</em>` : v < 60 ? 'Getting low.' : 'Doing fine.') : low.length && low.length === L.length ? '<em class="low">Everyone needs this now!</em>' : low.length ? `<em class="low">${who} ${low.length > 1 ? 'need' : 'needs'} this now!</em>` : w ? `<em class="mid">${esc(w.name)} needs it more than the others.</em>` : v < 60 ? 'Getting low for everyone.' : 'Everyone is doing fine.';
    const rows = one ? '' : `<div class="nrows">${L.slice(0, L.length > 5 ? 4 : 5).map(q => `<div class="${q.v < 30 ? 'low' : ''}">${pic('h:' + q.id)}<u>${esc(q.name)}</u><i><b style="width:${Math.round(q.v)}%"></b></i><s>${Math.round(q.v)}%</s></div>`).join('')}${L.length > 5 ? `<p>and ${L.length - 4} more, all doing better</p>` : ''}</div>`;
    return `<b>${n.meter} <em class="${v < 30 ? 'low' : ''}">${v}%</em></b><span>${say}</span>${rows}<small>${what}${one ? '' : ' The bar shows everyone together.'} ${own ? how : 'There is nothing at home for this. The shop has one.'}</small>`;
  },
  find(id) { const w = this.most(id) || this.of(id).sort((a, b) => a.v - b.v)[0], a = w && all().find(q => q.def.id === w.id); if (a && a.h.root.visible && family().length > 1) { G0.panT = -99; cam.ox = 0; cam.oz = 0; glance(a.h.pos.x, a.h.pos.z, 3); W.puff('star', headPos(a), { s: .3, l: 1 }); } }
};

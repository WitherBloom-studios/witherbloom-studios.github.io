/* HUMANARIUM: settings for this device, three save slots, and a backup file */
'use strict';
const SETK = 'humanarium-set', SLOTN = 3, slotKey = n => n > 1 ? `humanarium-slot-${n}` : 'humanarium-save-1', shotKey = n => n > 1 ? `humanarium-photos-${n}` : 'humanarium-photos';
const SET = Object.assign({ mus: 70, sfx: 70, on: null, txt: 0, gfx: 'auto', vib: true, slot: 1 }, (() => { try { return JSON.parse(localStorage.getItem(SETK)) || {}; } catch (e) { return {}; } })());
if (!(SET.slot >= 1 && SET.slot <= SLOTN)) SET.slot = 1;
const TXT = [['Normal', 1], ['Big', 1.14], ['Bigger', 1.28]], GFXN = [['auto', 'Auto'], ['low', 'Faster'], ['high', 'Best']];
const Set1 = {
  save() { try { localStorage.setItem(SETK, JSON.stringify(SET)); } catch (e) { } },
  text() { const z = (TXT[SET.txt] || TXT[0])[1]; document.body.style.setProperty('--t', z); this.t = z; },
  gfx() { // Faster: fewer pixels and a softer shadow. Best: everything the screen can show. Auto steps down by itself when it has to
    if (!W.ren) return; const d = window.devicePixelRatio || 1, p = SET.gfx === 'low' ? Math.min(d, 1) : Math.min(d, SET.gfx === 'high' ? 3 : 2), m = SET.gfx === 'low' ? 1024 : 2048, sh = W.sun.shadow; W.ren.setPixelRatio(p); if (sh.mapSize.x !== m) { sh.mapSize.set(m, m); if (sh.map) { sh.map.dispose(); sh.map = null; } } W.resize();
  },
  init() { if (SET.on === null) { const s = Slots.read(SET.slot); SET.on = !(s && s.snd === false); } this.text(); this.gfx(); const v = navigator.vibrate; if (v) try { navigator.vibrate = function (...a) { return SET.vib ? v.apply(navigator, a) : false; }; } catch (e) { } document.addEventListener('pointerdown', () => Snd.start(), { capture: true }); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); },
  open() {
    sheet('Settings', b => {
      const draw = () => {
        const y = b.scrollTop; b.innerHTML = ''; const h = t => b.append(el('h3', '', t)), slide = (n, k) => { const l = el('label', 'sld', `<span>${n}</span><input type="range" min="0" max="100" step="5" aria-label="${n}"><em></em>`), i = l.children[1], e = l.children[2], show = () => { e.textContent = SET[k] ? SET[k] : 'Off'; i.style.setProperty('--v', SET[k] + '%'); }; i.value = SET[k]; i.oninput = () => { SET[k] = +i.value; show(); Snd.level(); if (k === 'sfx' && !(clock - (this.lt || 0) < .12)) { this.lt = clock; Snd.boop(); } }; i.onchange = () => this.save(); show(); b.append(l); },
          seg = (L, now, f) => { const g = el('div', 'seg' + (L.length > 3 ? ' wrap' : '')); L.forEach(([k, n]) => { const e = el('button', k === now ? 'on' : '', n); e.setAttribute('aria-pressed', k === now); e.onclick = () => { f(k); this.save(); Snd.tap(); draw(); }; g.append(e); }); b.append(g); },
          tog = (n, t, on, f) => { const e = el('button', 'tog' + (on ? ' on' : ''), `<span><b>${n}</b>${t ? `<small>${t}</small>` : ''}</span><i></i>`); e.setAttribute('role', 'switch'); e.setAttribute('aria-checked', !!on); e.onclick = () => { f(); this.save(); Snd.tap(); draw(); }; b.append(e); };
        h('Sound'); slide('Music', 'mus'); slide('Sounds', 'sfx'); tog('Mute everything', '', !SET.on, () => { SET.on = !SET.on; Snd.level(); });
        h('Text size'); seg(TXT.map((t, i) => [i, t[0]]), SET.txt, k => { SET.txt = k; this.text(); }); b.append(el('p', 'dim', 'My notes look like this now.'));
        h('Picture'); seg(GFXN, SET.gfx, k => { SET.gfx = k; this.gfx(); }); b.append(el('p', 'dim', { auto: 'I lower the detail by myself if things get slow.', low: 'Less sharp, but smooth on older phones. Also kinder to the battery.', high: 'As sharp as this screen can go. Uses more battery.' }[SET.gfx]));
        h('Dark menus'); seg([['auto', 'At night'], ['on', 'Always'], ['off', 'Never']], SET.dark || 'auto', k => { SET.dark = k; Dark.tick(); }); h('More'); tog('Vibration', 'A small buzz when I pick something up', SET.vib, () => { SET.vib = !SET.vib; });
        if (S && G0.mode === 'play') { h('Season outside'); seg([['', 'Changes'], ...SEAS.slice(1).map(k => [k, SEAN[k]]), ['winter', 'Winter']], SEAS.includes(S.sea) ? S.sea : '', k => { S.sea = k; S.wx = { k: 'clear', t: k ? 3 : 20 }; store.set(); }); b.append(el('p', 'dim', S.sea ? `It stays ${SEAN[S.sea].toLowerCase()} until I say so.` : `A new season every ${SEAL} days. It is ${SEAN[Weather.season()].toLowerCase()} now.`)); h('Holiday and hints'); tog('Winter decorations', '', HOL(), () => { S.xmas = !HOL(); store.set(); }); const e = el('button', 'btn', 'Show the hints again'); e.onclick = () => { S.hints = {}; Hints.reset(); store.set(); closeSheet(); think('I will point at things again. I enjoy pointing.', 1); }; b.append(e); }
        const F = document.documentElement; if (F.requestFullscreen && document.fullscreenEnabled) { const e = el('button', 'btn fs', document.fullscreenElement ? 'Leave full screen' : 'Full screen'); e.onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : F.requestFullscreen()).catch(() => { }); closeSheet(); }; b.append(e); } b.scrollTop = y;
      }; draw();
    });
  }
};
/* ---- saved games ---- */
const cleanUp = (v, d = 0) => { if (typeof v === 'string') return v.replace(/[<>]/g, '').slice(0, 400); if (d > 12) return null; if (Array.isArray(v)) return v.slice(0, 5000).map(q => cleanUp(q, d + 1)); if (v && typeof v === 'object') { const o = {}; Object.keys(v).slice(0, 5000).forEach(k => { if (k !== '__proto__' && !/[<>]/.test(k)) o[k] = cleanUp(v[k], d + 1); }); return o; } return typeof v === 'number' ? (isFinite(v) ? v : 0) : typeof v === 'boolean' ? v : null; }; // a file from somewhere else is only ever plain words and numbers
const Slots = {
  read(n) { const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return undefined; } }, v = get(slotKey(n)); return v && v.name ? v : v === undefined ? get(slotKey(n) + '-bak') || null : null; }, // a damaged save falls back to yesterday's copy
  free() { for (let n = 1; n <= SLOTN; n++) if (!this.read(n)) return n; return 0; },
  keep() { if (S && S.name) try { localStorage.setItem(slotKey(SET.slot) + '-bak', JSON.stringify(S)); } catch (e) { } }, // once every new day
  wipe(n) { try { [slotKey(n), slotKey(n) + '-bak', shotKey(n)].forEach(k => localStorage.removeItem(k)); } catch (e) { } },
  about(s) { const n = 1 + (s.friend ? 1 : 0) + (s.wall ? (s.wall.guests || []).length : (s.mates || []).length); return `Day ${s.day || 1}, ${n} ${n > 1 ? 'humans' : 'human'}, ${s.wall ? 'The Wall' : (D.tiers[s.tier || 0] || D.tiers[0]).n}`; },
  go(n, how) { // how: play, new or home
    const live1 = S && S.name; if (live1) store.set(); if (n) { SET.slot = n; Set1.save(); } if (!live1 && how !== 'home') { closeSheet(); return how === 'new' ? startNew() : resume(); }
    S = null; G0.mode = 'leave'; try { sessionStorage.setItem('hum-go', how); } catch (e) { } location.reload();
  },
  boot() { let h = null; try { h = sessionStorage.getItem('hum-go'); sessionStorage.removeItem('hum-go'); } catch (e) { } if (h === 'play' && this.read(SET.slot)) resume(); else if (h === 'new') startNew(); },
  open() {
    const live1 = S && S.name; if (live1) store.set(); sheet('Saved games', b => {
      const draw = msg => {
        const y = b.scrollTop; b.innerHTML = ''; b.append(el('p', 'lead', msg || 'Three shelves, one home on each. They save by themselves, on this device.')); for (let n = 1; n <= SLOTN; n++) {
          const s = this.read(n), here = live1 && n === SET.slot, c = el('div', 'slot' + (here ? ' here' : '')); if (!s) { c.innerHTML = `<div class="sl-t"><span class="sl-e">${icon('home')}</span><span><b>Shelf ${n}</b><small>Empty. Very clean.</small></span></div>`; const e = el('button', 'btn go', 'Adopt a new human'); e.onclick = () => { Snd.start(); this.go(n, 'new'); }; c.append(e); b.append(c); continue; }
          c.innerHTML = `<div class="sl-t">${pic('h:' + s.def)}<span><b>${esc(s.name)}</b><small>${this.about(s)}</small>${here ? '<u>Playing now</u>' : ''}</span></div>`; const r = el('div', 'sl-b'), bt = (t, f, k = '') => { const e = el('button', 'btn ' + k, t); e.onclick = f; r.append(e); };
          if (!here) bt('Play', () => { Snd.start(); this.go(n, 'play'); }, 'go'); bt('Back up', () => this.send(n)); bt('Erase', () => { closeSheet(); card(`<h2>Erase ${esc(s.name)}'s home?</h2><p>${this.about(s)}. The photos go too. This cannot be undone, so back it up first if you are not sure.</p>`, [['Erase it', () => { const now = live1 && n === SET.slot; if (now) S = null; this.wipe(n); if (now) this.go(0, 'home'); else after(.05, () => this.open()); }, 'warn'], ['Keep it', null, 'go']]); }); c.append(r); b.append(c);
        }
        const e = el('button', 'btn', 'Restore from a backup file'), i = el('input'); i.type = 'file'; i.accept = '.json,application/json'; i.hidden = true; i.onchange = () => { const f = i.files[0]; if (f) this.load(f, draw); i.value = ''; }; e.onclick = () => i.click(); b.append(e, i); if (live1) { const q = el('button', 'btn', 'Save and go to the title'); q.onclick = () => this.go(0, 'home'); b.append(q); } b.scrollTop = y;
      }; draw();
    });
  },
  pack(n) { let p = []; try { p = JSON.parse(localStorage.getItem(shotKey(n))) || []; } catch (e) { } return JSON.stringify({ app: 'humanarium', v: 1, at: Date.now(), save: this.read(n), photos: p }); },
  send(n) {
    const s = this.read(n); if (!s) return; const nm = `Humanarium ${s.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'backup'} day ${s.day || 1}.json`, f = new Blob([this.pack(n)], { type: 'application/json' }), drop = () => { const a = el('a'); a.href = URL.createObjectURL(f); a.download = nm; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }; Snd.good();
    let F = null; try { F = new File([f], nm, { type: 'application/json' }); } catch (e) { } if (F && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [F] })) navigator.share({ files: [F] }).catch(e => { if (e.name !== 'AbortError') drop(); }); else drop();
  },
  check(t) { let o; try { o = JSON.parse(t); } catch (e) { return null; } if (!o || o.app !== 'humanarium' || !o.save || typeof o.save.name !== 'string' || !o.save.name || !D.humans.some(h => h.id === o.save.def)) return null; const ids = D.humans.map(h => h.id), s = cleanUp(o.save); s.name = s.name.slice(0, 12); if (s.friend && !ids.includes(s.friend.def)) return null; if ([...(s.mates || []), ...(s.wall && s.wall.guests || [])].some(g => !g || !ids.includes(g.def))) return null; const p = Array.isArray(o.photos) ? o.photos.filter(q => q && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(q.u)).slice(-24).map(q => Object.assign(cleanUp(Object.assign({}, q, { u: '' })), { u: q.u })) : []; return { s, p }; },
  async load(f, draw) {
    let o = null; try { if (f.size < 2e7) o = this.check(await f.text()); } catch (e) { } if (!o) { Snd.bad(); return draw('<b>That is not one of my backup files.</b> They start with "Humanarium" and end with ".json".'); }
    const put = n => { try { localStorage.setItem(slotKey(n), JSON.stringify(o.s)); localStorage.removeItem(slotKey(n) + '-bak'); } catch (e) { return false; } try { localStorage.setItem(shotKey(n), JSON.stringify(o.p)); } catch (e) { } return true; }, n = this.free(); if (n) { const ok = put(n); (ok ? Snd.good : Snd.bad).call(Snd); return draw(ok ? `<b>${esc(o.s.name)} is back</b>, on shelf ${n}. ${this.about(o.s)}.` : '<b>There was no room on this device to save it.</b>'); }
    const L = []; for (let k = 1; k <= SLOTN; k++) if (!(S && S.name && k === SET.slot)) L.push([`Replace ${esc(this.read(k).name)}`, () => { put(k); Snd.good(); after(.05, () => this.open()); }, 'warn']); closeSheet(); card(`<h2>All three shelves are full</h2><p>Where should I put ${esc(o.s.name)}? That home is erased to make room.</p>`, [...L, ['Never mind', null, 'go']]);
  }
};

/* HUMANARIUM: a tidy screen. One small strip, bubbles that make room for each other, and darker paper at night */
'use strict';
const Strip = { // closed: six little gauges and a star. Open: everything, the way it used to be
  open: 0, set(v) { SET.hud = this.open = v ? 1 : 0; document.body.classList.toggle('hudopen', !!v); Set1.save(); this.draw(); if (NeedTip.id) NeedTip.hide(); },
  init() { this.open = SET.hud ? 1 : 0; document.body.classList.toggle('hudopen', !!this.open); $('#b-fold').addEventListener('click', () => { if (G0.mode !== 'play' || G0.modal) return; Snd.tap(); this.set(!this.open); }); },
  draw() {
    const f = $('#b-fold'), a = petOf(), m = a && !$('#b-mission').hidden, q = m && mNow(a), h = this.open ? `${icon('up')}<span>Less</span>` : `${q ? `${icon('star')}<span>${Math.min(q.n, mCount(a))}/${q.n}</span>` : ''}${icon('down')}`; if (f._h !== h) f.innerHTML = f._h = h; f.setAttribute('aria-expanded', !!this.open); f.setAttribute('aria-label', this.open ? 'Show less' : q ? `Mission: ${tell(q.t, a).replace(/<[^>]+>/g, '')}, ${mCount(a)} of ${q.n}. Show more` : 'Show more'); const n = $('#meters').children.length; $('#strip').hidden = !n && !m; f.hidden = !n && !m;
    const g = $('#goal'), now = /#i-(gift|home)/.test(goalNow) || S && S.rooms < 2 && !S.wall || G0.mini || BO || G0.view === 'wall'; g.classList.toggle('quiet', !now);
  }
};
/* two bubbles never sit on top of each other */
const spread = L => { L.sort((a, b) => b.y - a.y); const put = []; L.forEach(q => { for (let i = 0; i < 6; i++) { const o = put.find(p => Math.abs(p.x - q.x) < p.w + q.w + 4 && q.y > p.y - p.h - 4 && q.y - q.h < p.y + 4); if (!o) break; q.y = o.y - o.h - 5; } put.push(q); q.e.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-100%)`; }); };
const Dark = { on: null, tick() { const m = SET.dark || 'auto', v = m === 'on' || m === 'auto' && Title.on || m === 'auto' && !!S && G0.mode !== 'title' && G0.mode !== 'intro' && (S.t > .72 && S.t < .955) && !(Stage.st && !Stage.st.night); if (v !== this.on) { this.on = v; document.body.classList.toggle('dark', v); } } };

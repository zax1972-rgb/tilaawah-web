/* Break time! – one shared allowance of play time for all the fruit games, earned by reading today.
   15 minutes of reading → 3 minutes of play · 30 minutes → 5 more · 1 hour → 10 more · 2 hours → 15 more.
   Teachers and Ex-Students: always open, no time limit. */
(function () {
  const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const p2 = (n) => String(n).padStart(2, '0'), today = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const STEPS = [[15 * 60, 3 * 60], [30 * 60, 5 * 60], [60 * 60, 10 * 60], [120 * 60, 15 * 60]];
  // Ramadhaan and Eid ul Fitr in the UK (expected; move a date here if the moon is sighted a day later)
  const RAMADAN = [['2027-02-08', '2027-03-08'], ['2028-01-28', '2028-02-25'], ['2029-01-16', '2029-02-13']], EID = ['2027-03-09', '2028-02-26', '2029-02-14'];
  // Eid ul Adhaa: the three days of Eid (10–12 Dhul Hijjah) — decorations on the menu only
  const ADHA = [['2027-05-16', '2027-05-18'], ['2028-05-05', '2028-05-07'], ['2029-04-24', '2029-04-26']];
  const eid = () => EID.includes(today());
  const free = () => { if (eid()) return true; const OPT = J('qr.opt', {}), CLS = J('qr.cls', {}), FBS = J('qr.fbS', {}); return OPT.role === 'teacher' || !!FBS.tch || /ex[\s-]*students?/i.test(CLS.cname || ''); };
  const read = () => { const d = (J('qr.log', {})[today()]) || {}; return Math.max(0, (d.t || 0) - (d.qg || 0)); };
  const day = () => { const b = J('qr.brk', {}); return b.d === today() ? b : { d: today(), s: 0 }; };
  const earned = (r = read()) => STEPS.reduce((a, [n, g]) => a + (r >= n ? g : 0), 0);
  const left = () => free() ? Infinity : Math.max(0, earned() - day().s);
  const next = () => { const r = read(); const s = STEPS.find(([n]) => r < n); return s ? { need: s[0] - r, at: s[0], mins: s[1] / 60 } : null; };
  const add = (sec) => { if (free() || !(sec > 0)) return; const b = day(); b.s += sec; try { localStorage.setItem('qr.brk', JSON.stringify(b)); } catch (e) { } };
  const nice = (s) => { if (s >= 3600) { const h = s / 3600; return (h === 1 ? '1 hour' : h + ' hours'); } return Math.round(s / 60) + ' minutes'; };
  const lockText = () => { const n = next(); return n ? `Break time is over for now. Read the Qaaidah, the Bridge or the Qur'an until you reach ${nice(n.at)} today (${Math.ceil(n.need / 60)} minutes to go) for ${n.mins} more minutes of play.` : "That's all your break time for today – well done! Your best scores stay in the class league. Come back tomorrow after your reading."; };

  /* the top 5 pupils of each game (kept for good), saved by the app from the league as qr.rec; your own best joins straight away */
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function top3(g, mine) {
    let L = ((J('qr.rec', {}).g || {})[g] || []).slice(); const c = J('qr.cls', {});
    if (c.name && mine > 0 && !free()) { const id = c.name.trim().toLowerCase() + '|' + (c.cname || ''); L = L.filter((x) => (x.n.trim().toLowerCase() + '|' + (x.y || '')) !== id || x.s > mine); if (!L.some((x) => (x.n.trim().toLowerCase() + '|' + (x.y || '')) === id)) L.push({ s: mine, n: c.name, y: c.cname || '', me: 1 }); }
    return L.sort((a, b) => b.s - a.s).slice(0, 5).map((x) => ({ ...x, me: x.me || (c.name && x.n.trim().toLowerCase() === c.name.trim().toLowerCase() && (x.y || '') === (c.cname || '')) }));
  }
  function top3Html(g, mine, title) {
    if (!document.getElementById('t3css')) { const st = document.createElement('style'); st.id = 't3css'; st.textContent = '.t3{margin:10px auto 4px;max-width:360px;width:100%;background:rgba(25,15,55,.62);border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:8px 12px;text-align:left;font-family:Nunito,system-ui,sans-serif;color:#fff}.t3 h4{margin:0 0 4px;font-size:14px;color:#ffe08a}.t3 ol{list-style:none;margin:0;padding:0}.t3 li{display:flex;align-items:center;gap:8px;padding:3px 0;font-size:14.5px}.t3 li .m{width:22px;text-align:center}.t3 li .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:800}.t3 li .y{opacity:.75;font-size:12.5px;white-space:nowrap}.t3 li b{min-width:44px;text-align:right;color:#ffe08a}.t3 li.me .n:after{content:" (you)";font-weight:600;opacity:.8}.t3 .e{opacity:.75;font-size:13px}'; document.head.appendChild(st); }
    const L = top3(g, mine);
    return `<div class="t3"><h4>🏆 Top 5${title ? ' · ' + esc(title) : ''}</h4>${L.length ? `<ol>${L.map((x, i) => `<li class="${x.me ? 'me' : ''}"><span class="m">${['🥇', '🥈', '🥉', '4', '5'][i]}</span><span class="n">${esc(x.n)}</span><span class="y">${esc(x.y || '')}</span><b>${x.s}</b></li>`).join('')}</ol>` : '<p class="e">No scores yet – be the first!</p>'}</div>`;
  }
  /* Fruity Dash's icon: the pupil's own fruit (or the one a teacher, Safar Academy or Ex-Students pupil chose), blurred as it dashes past */
  function dashFruit() { const c = J('qr.cls', {}), o = J('qr.opt', {}), f = J('qr.fs', {}), d = J('qr.fd', {}), choose = o.role === 'teacher' || !!J('qr.fbS', {}).tch || /ex[\s-]*(students?|pupils?)|safar\s*academy/i.test(c.cname || '');
    return (choose && d.pick) || c.fruit || 'apple'; }
  function dashIcon(px) {
    const A = window.FRUITART; if (!A) return '🍋';
    if (!document.getElementById('dashIcCss')) { const st = document.createElement('style'); st.id = 'dashIcCss'; st.textContent = '.dashIc{position:relative;display:inline-block;flex:none;font-size:0;line-height:0;vertical-align:middle;width:var(--s);height:var(--s)}.dashIc>span{position:absolute;inset:0;display:block;margin:0;padding:0;background:none}.dashIc>span svg{width:100%;height:100%;display:block}.dashIc .g1{transform:translateX(-34%) scaleX(1.15);opacity:.22;filter:blur(calc(var(--s)*.07))}.dashIc .g2{transform:translateX(-18%) scaleX(1.08);opacity:.4;filter:blur(calc(var(--s)*.045))}.dashIc .g3{transform:translateX(8%) skewX(-12deg);filter:blur(calc(var(--s)*.022))}.dashIc s{position:absolute;left:-30%;top:22%;width:38%;height:56%;background:repeating-linear-gradient(180deg,rgba(255,255,255,.95) 0 9%,transparent 9% 26%);-webkit-mask:linear-gradient(90deg,transparent,#000);mask:linear-gradient(90deg,transparent,#000);border-radius:4px}'; document.head.appendChild(st); }
    const svg = A.fruit(dashFruit());
    return `<span class="dashIc" style="--s:${px}px" aria-hidden="true"><s></s><span class="g1">${svg}</span><span class="g2">${svg}</span><span class="g3">${svg}</span></span>`;
  }
  window.BREAK = { dashIcon, dashFruit, top3, top3Html, STEPS, RAMADAN, EID, ADHA, get EIDDAY() { return eid(); }, get FREE() { return free(); }, get inClass() { return !!J('qr.cls', {}).cid; }, read, earned, left, next, add, lockText, nice };
})();

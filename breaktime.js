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
    if (c.name && mine > 0 && !free()) { const id = c.name.trim().toLowerCase() + '|' + (c.cname || ''); L = L.filter((x) => (x.n.trim().toLowerCase() + '|' + (x.y || '')) !== id || x.s > mine); if (!L.some((x) => (x.n.trim().toLowerCase() + '|' + (x.y || '')) === id)) L.push({ s: mine, n: c.name, y: c.cname || '', f: c.fruit || '', me: 1 }); }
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
  /* each game's champion: the number 1 pupil's own fruit, jumping up and down with the gold crown on, and their name underneath */
  const GAMES = [['crush', 'qr.fc', 'best', '🍇', 'Fruit Crush', 'Crush'], ['slc', 'qr.fs', 'bestC', '🍉', 'Fruity Slice', 'Slice'], ['fly', 'qr.ff', 'best', '🍓', 'Fruity Flight', 'Flight'], ['dash', 'qr.fd', 'best', '🍋', 'Fruity Dash', 'Dash'], ['merge', 'qr.mf', 'best', '🍒', 'Merge a Fruit', 'Merge'], ['snake', 'qr.sn', 'best', '🐍', 'Fruit Snake', 'Snake'], ['hole', 'qr.hl', 'best', '🕳️', 'Hole Fruit', 'Hole'], ['tiles', 'qr.ft', 'best', '🥝', 'Fruity Tiles', 'Tiles']];
  /* how many times each game has been played: this pupil's own plays (qr.pl), and the whole school's, added up by the app from every class (qr.rec: p) */
  const play = (g) => { const p = J('qr.pl', {}); p[g] = (p[g] || 0) + 1; try { localStorage.setItem('qr.pl', JSON.stringify(p)); } catch (e) { } };
  const plays = (g) => { let n = 0; for (const c of Object.values(J('qr.rec', {}).p || {})) n += +(c || {})[g] || 0; return Math.max(n, +J('qr.pl', {})[g] || 0); };
  const popular = () => GAMES.map((x, i) => [x, plays(x[0]), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map((x) => x[0]);   // most played first
  /* every game's own lettering: a font and colours that match the game */
  function gameFonts() {
    if (document.getElementById('gtCss')) return;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Bangers&family=Bowlby+One&family=Bungee&family=Chewy&family=Lilita+One&family=Pacifico&family=Racing+Sans+One&family=Titan+One&display=swap'; document.head.appendChild(l);
    const st = document.createElement('style'); st.id = 'gtCss';
    st.textContent = '.gt{font-style:normal;font-weight:400;letter-spacing:.02em;line-height:1.05;white-space:nowrap}'
      + '.gt-crush{font-family:"Lilita One",sans-serif;color:#7b2cbf}.gt-slc{font-family:Bangers,sans-serif;letter-spacing:.06em;color:#d6336c;transform:skewX(-8deg);display:inline-block}.gt-fly{font-family:Pacifico,cursive;color:#1971c2;letter-spacing:0}.gt-dash{font-family:"Racing Sans One",sans-serif;font-style:italic;color:#2b8a3e}.gt-merge{font-family:Chewy,sans-serif;color:#c2255c}.gt-snake{font-family:Bungee,sans-serif;color:#087f5b;letter-spacing:0}.gt-hole{font-family:"Bowlby One",sans-serif;color:#5b3413;letter-spacing:0}.gt-tiles{font-family:"Titan One",sans-serif;color:#d9480f}'
      + '.gt.on-dark{color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.25),0 0 12px rgba(255,255,255,.25)}.gt-crush.on-dark{color:#ffe8ff;text-shadow:0 3px 0 #5a189a,0 0 14px #e599f7}.gt-slc.on-dark{color:#fff3bf;text-shadow:2px 2px 0 #c92a2a,4px 4px 0 rgba(0,0,0,.2)}.gt-fly.on-dark{color:#fff;text-shadow:0 2px 0 #1864ab,0 0 14px #a5d8ff}.gt-dash.on-dark{color:#fff;text-shadow:3px 2px 0 #2b8a3e,-4px 0 0 rgba(255,255,255,.25)}.gt-merge.on-dark{color:#fff0f6;text-shadow:0 3px 0 #a61e4d}.gt-snake.on-dark{color:#d3f9d8;text-shadow:0 3px 0 #087f5b}.gt-hole.on-dark{color:#ffe8cc;text-shadow:0 3px 0 #2b1607}.gt-tiles.on-dark{color:#fff9db;text-shadow:0 3px 0 #a33a00}';
    document.head.appendChild(st);
  }
  const gameTitle = (g, short, dark) => { gameFonts(); const G = GAMES.find((x) => x[0] === g) || []; return `<em class="gt gt-${g}${dark ? ' on-dark' : ''}">${esc((short ? G[5] : G[4]) || '')}</em>`; };
  function champ(g, mine, px, i) {
    const A = window.FRUITART, top = top3(g, mine)[0], emo = (GAMES.find((x) => x[0] === g) || [])[3] || '🏆';
    if (!document.getElementById('champCss')) { const st = document.createElement('style'); st.id = 'champCss'; st.textContent = '.champ{display:inline-flex;flex:none;flex-direction:column;align-items:center;vertical-align:middle;min-width:calc(var(--s)*1.3);line-height:1}.champ .cb{position:relative;width:var(--s);height:var(--s);animation:chJump var(--t) ease-in-out var(--d) infinite;transform-origin:50% 100%}.champ .armL,.champ .armR{transform-box:view-box;animation:chCheerL calc(var(--t)*3) ease-in-out var(--d) infinite}.champ .armL{transform-origin:22px 58px}.champ .armR{transform-origin:78px 58px;animation-name:chPunchR}.champ.alt .armL{animation-name:chPunchL}.champ.alt .armR{animation-name:chCheerR}.champ .cb>span:first-child{display:block;width:136%;height:136%;margin:-14% 0 0 -18%}.champ .cb svg{width:100%;height:100%;display:block}.champ .cc{position:absolute;left:32%;top:-8%;width:36%;transform:rotate(-10deg);filter:drop-shadow(0 1px 2px rgba(0,0,0,.35)) drop-shadow(0 0 4px rgba(255,215,0,.7))}.champ .cc svg{width:100%;height:auto;display:block}.champ .cn{margin-top:2px;font:800 calc(var(--s)*.34)/1.1 Nunito,system-ui,sans-serif;white-space:nowrap;overflow:visible;color:inherit}.champ .ce{font-size:var(--s);line-height:1}.chw{display:inline-flex;flex:none;flex-direction:column;align-items:center;line-height:1}.chw .ct{display:block;margin-bottom:calc(var(--s)*.52)}.chw .ct .gt{font-size:inherit}@keyframes chJump{0%,100%{transform:translateY(0) scale(1.1,.9)}14%{transform:translateY(-5%) scale(.94,1.07)}50%{transform:translateY(-36%) scale(1,1)}86%{transform:translateY(-5%) scale(.96,1.04)}}@keyframes chCheerL{0%{transform:rotate(20deg)}9%,21%,33%,45%,57%{transform:rotate(128deg)}15%,27%,39%,51%{transform:rotate(100deg)}66%,100%{transform:rotate(20deg)}}@keyframes chCheerR{0%{transform:rotate(-20deg)}9%,21%,33%,45%,57%{transform:rotate(-128deg)}15%,27%,39%,51%{transform:rotate(-100deg)}66%,100%{transform:rotate(-20deg)}}@keyframes chPunchR{0%,8%{transform:rotate(-20deg)}12%,20%,28%,40%,52%{transform:rotate(-128deg)}16%,24%,34%,46%{transform:rotate(-100deg)}60%{transform:rotate(-40deg)}68%,80%,92%{transform:rotate(-168deg)}74%,86%{transform:rotate(-70deg)}100%{transform:rotate(-20deg)}}@keyframes chPunchL{0%,8%{transform:rotate(20deg)}12%,20%,28%,40%,52%{transform:rotate(128deg)}16%,24%,34%,46%{transform:rotate(100deg)}60%{transform:rotate(40deg)}68%,80%,92%{transform:rotate(168deg)}74%,86%{transform:rotate(70deg)}100%{transform:rotate(20deg)}}@media (prefers-reduced-motion:reduce){.champ .cb,.champ .armL,.champ .armR{animation:none}}'; document.head.appendChild(st); }
    if (!A || !top || !top.f) return `<span class="champ" style="--s:${px}px"><span class="ce">${emo}</span>${top ? `<span class="cn">${esc(top.n.split(' ')[0])}</span>` : ''}</span>`;
    const k = i || 0, T = (0.72 + ((k * 0.17) % 0.42)).toFixed(2), D = (-((k * 0.61) % 2.3)).toFixed(2);
    return `<span class="champ${k % 2 ? ' alt' : ''}" style="--s:${px}px;--t:${T}s;--d:${D}s" title="${esc(top.n)} · ${esc(top.y || '')} · ${top.s}"><span class="cb"><span>${A.fruit(top.f, { limbs: true })}</span>${A.crown ? `<span class="cc">${A.crown('#ffd700')}</span>` : ''}</span><span class="cn">${esc(top.n.split(' ')[0])}</span></span>`;
  }
  const mineOf = (key, f) => J(key, {})[f] || 0;
  function champs(px, short) { return popular().slice(0, 6).map(([g, key, f], i) => `<span class="chw" data-g="${g}" style="--s:${px}px"><span class="ct">${gameTitle(g, short)}</span>${champ(g, mineOf(key, f), px, i)}</span>`).join(''); }
  window.BREAK = { play, plays, popular, champ, champs, gameTitle, gameFonts, GAMES, dashIcon, dashFruit, top3, top3Html, STEPS, RAMADAN, EID, ADHA, get EIDDAY() { return eid(); }, get FREE() { return free(); }, get inClass() { return !!J('qr.cls', {}).cid; }, read, earned, left, next, add, lockText, nice };
})();

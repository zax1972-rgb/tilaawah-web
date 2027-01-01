/* Shared parts of the newer break-time games (Hole Fruit, Fruity Tiles): the screens, scores, sounds, nasheeds and the break-time lock.
   Each game gives its own start / update / draw. Scores are kept in the game's own qr.* key; the app sends the best ones to the class league. */
window.KIT = (G) => {
  const $ = (id) => document.getElementById(id), B = window.BREAK, KEY = G.key;
  const J = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
  const p2 = (n) => String(n).padStart(2, '0'), mmss = (s) => `${Math.floor(s / 60)}:${p2(Math.floor(s % 60))}`;
  document.body.insertAdjacentHTML('afterbegin', `<canvas id="cv"></canvas>
<div id="hud" hidden><span class="pill">${G.icon} <b id="hScore">0</b></span><span class="pill" id="hBest"></span>${G.hud || ''}<span class="pill" id="hArc" hidden></span><span class="pill" id="hClock" style="font-size:16px"></span>
  <button class="pill" id="bNash" aria-label="Nasheeds on or off">🎙️ on</button><button class="pill" id="bSound" aria-label="Sound effects on or off">🔊</button><button class="pill" id="bPause" aria-label="Pause">II</button></div>
${G.tools ? `<div id="tools" hidden>${G.tools}</div>` : ''}
<section class="scr" id="sLock" hidden><div class="box"><div style="font-size:72px" id="lkIcon">🔒</div><h2 class="title" style="font-size:clamp(30px,7vw,46px)" id="lkHead"></h2><p class="sub" id="lkText"></p><div class="row"><button class="big toApp">Back to SchoolTilaawah</button></div></div></section>
<section class="scr" id="sStart"><button class="ghost toApp fix" data-to="../break/index.html">‹ Games</button><div class="box"><h1 class="title">${G.name}</h1><p class="sub">${G.sub}</p>
  <div class="row mrow"><button class="big" id="bPlay">Classic ▸</button><button class="big alt" id="bArcade">Arcade 2 min ▸</button></div>${G.extra || ''}<div id="top3"></div><p class="small" id="sTime"></p><p class="tot">🏆 High score <b id="sBest">0</b></p>
  <div class="nash"><label>🎙️ Nasheed <select id="nashSel"></select></label><label>Volume <input type="range" id="nashVol" min="0" max="100"></label><small id="nowPlaying"></small></div><p class="small">${G.help}</p></div></section>
<section class="scr" id="sPause" hidden><div class="box"><h2 class="title" style="font-size:52px">Paused</h2><div class="row"><button class="big" id="bResume">Carry on ▸</button></div><div class="row"><button class="ghost" id="bQuit">End this game</button></div></div></section>
<section class="scr" id="sEnd" hidden><div class="box"><p class="sub" style="margin:0" id="eHead"></p><h2 class="title" style="font-size:clamp(44px,10vw,70px)" id="eScore">0</h2><p class="sub" id="eInfo"></p><div class="row"><button class="big" id="bAgain">Play again</button></div>
  <div class="row"><button class="ghost" id="bHome">Home</button><button class="ghost toApp" data-to="../break/index.html">‹ Games</button></div><p class="small" style="margin:12px 0 0" id="eTopH"></p><ol class="top5" id="eTop"></ol></div></section>`);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const K = { $, J, clamp, lerp, rnd, mmss, cv, ctx, W: 0, H: 0, DPR: 1, state: 'menu', mode: 'c', t: 0, aT: 0, score: 0 };
  function size() { K.DPR = Math.min(2, devicePixelRatio || 1); K.W = innerWidth; K.H = innerHeight; cv.width = K.W * K.DPR; cv.height = K.H * K.DPR; if (G.resize && K.ready) G.resize(); }
  addEventListener('resize', size); size();

  /* fruit pictures (Fruitful Deeds artwork) and any other drawings, kept as small pictures for speed */
  const FA = window.FRUITART, CLS = J('qr.cls'); K.FA = FA; K.IMG = {};
  K.picture = (k, svg, px = 128) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(im, 0, 0, px, px); K.IMG[k] = c; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); };
  K.fruitPic = (k, px = 128) => K.picture(k, FA.fruit(k).replace('<svg class="fruit"', `<svg width="${px}" height="${px}"`), px);
  K.MY = FA.BY[CLS.fruit] ? CLS.fruit : B.dashFruit();   // the pupil's own tracker fruit (teachers and Ex-Students: the one they chose)
  K.picture('crown', FA.crown('#ffd700').replace('<svg ', '<svg width="96" height="80" '), 96);

  /* saved scores */
  const SAVE = K.SAVE = Object.assign({ best: 0, scores: [], bestA: 0, scoresA: [], games: 0 }, J(KEY)); SAVE.nm = Object.assign({ sel: 'shuffle', vol: 0.5 }, SAVE.nm || {});
  const persist = K.persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };

  /* sounds */
  let AC = null, soundOn = true; try { soundOn = localStorage.getItem(KEY + '.snd') !== '0'; } catch (e) {}
  const audioStart = () => { if (AC || !soundOn) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} };
  const tone = K.tone = (f, d, v, type = 'sine', slide = 0, delay = 0) => { if (!AC || !soundOn) return; const t0 = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t0 + d); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02); };
  K.noise = (d, v, f1, f2) => { if (!AC || !soundOn) return; const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(f1, AC.currentTime); f.frequency.exponentialRampToValueAtTime(f2, AC.currentTime + d); const g = AC.createGain(); g.gain.value = v; s.connect(f).connect(g).connect(AC.destination); s.start(); };
  K.cheer = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 0.08, 'triangle', 0, i * 0.08));

  /* background nasheeds (vocals only) */
  const NASHEEDS = ['Abadan in Naheed', 'Sharab al-Hub', 'Enta Malaak', 'al-Misk Faah', 'Nasheed 5', 'Emsah Dmo‘ak', 'Zalzil', 'Shahid', 'Sanookhoot', 'Matahat al-Hayah', 'Aneen', 'Ramadan Ahlan'].map((n, i) => ({ n, f: `../fruity/nasheeds/n${i + 1}.mp3` }));
  const NA = new Audio(); NA.preload = 'none'; let naIdx = -1;
  const naGo = () => { const p = NA.play(); if (p && p.catch) p.catch(() => {}); };
  function naPick() { const s = SAVE.nm.sel; if (s === 'off') return -1; if (s !== 'shuffle') return +s; let i; do { i = Math.floor(Math.random() * NASHEEDS.length); } while (i === naIdx); return i; }
  function naPlay(again) { const i = again || naIdx < 0 ? naPick() : naIdx; if (i < 0) { NA.pause(); naShow(); return; } if (i !== naIdx || again) { naIdx = i; NA.src = NASHEEDS[i].f; } NA.volume = clamp(SAVE.nm.vol, 0, 1); naGo(); naShow(); }
  function naShow() { const on = SAVE.nm.sel !== 'off'; $('bNash').textContent = on ? '🎙️ on' : '🎙️ off'; $('nowPlaying').textContent = !on ? 'Nasheeds off' : naIdx >= 0 ? 'Now playing: ' + NASHEEDS[naIdx].n : ''; }
  NA.addEventListener('ended', () => naPlay(SAVE.nm.sel === 'shuffle'));
  addEventListener('pointerdown', () => { audioStart(); if (naIdx < 0 && SAVE.nm.sel !== 'off') naPlay(true); }, { once: true });
  function quiet(h) { if (h) { NA.pause(); AC?.suspend?.(); pause(); persist(); } else { AC?.resume?.(); if (naIdx >= 0 && SAVE.nm.sel !== 'off') naGo(); } }
  document.addEventListener('visibilitychange', () => quiet(document.visibilityState !== 'visible')); addEventListener('pagehide', () => quiet(true));

  /* Break time! – shared play time for all the games, earned by reading (breaktime.js) */
  const only = (id) => { ['sLock', 'sStart', 'sPause', 'sEnd'].forEach((s) => ($(s).hidden = s !== id)); const play = !id; $('hud').hidden = !play && id !== 'sPause'; if ($('tools')) $('tools').hidden = !play; };
  function lockCheck() {
    const show = (ic, h, x) => { K.state = 'menu'; only('sLock'); $('lkIcon').textContent = ic; $('lkHead').textContent = h; $('lkText').textContent = x; return true; };
    if (!B.FREE && !B.inClass) return show(G.icon, G.name + ' is for pupils in a class', 'Join your class in SchoolTilaawah first – your teacher gives you the class code.');
    if (B.left() <= 0) return show(B.next() ? '⏳' : '🌙', B.next() ? 'Break time is over – back to reading!' : "That's all your break time today", B.lockText());
    return false;
  }
  const BK = () => (K.mode === 'a' ? 'bestA' : 'best'), SK = () => (K.mode === 'a' ? 'scoresA' : 'scores');
  K.hud = () => { $('hScore').textContent = K.score; $('hBest').textContent = '🏆 ' + Math.max(SAVE[BK()], K.score); $('hArc').textContent = '⏱ ' + Math.ceil(Math.max(0, K.aT)) + 's'; $('hArc').classList.toggle('low', K.aT < 15); };
  function start(m, o) { if (lockCheck()) return; if (B.play) B.play(G.id); K.mode = m === 'a' ? 'a' : 'c'; K.score = 0; K.aT = 120; K.t = 0; $('hArc').hidden = K.mode !== 'a'; only(''); audioStart(); AC?.resume?.(); K.state = 'play'; last = performance.now(); K.hud(); G.start(K.mode, o || {}); }
  K.start = start;
  K.end = (head, info) => {   // the game is over: keep the score and show it
    if (K.state === 'menu') return; K.state = 'menu'; const s = K.score, best = s > SAVE[BK()]; SAVE[BK()] = Math.max(SAVE[BK()], s); SAVE.games++;
    if (s > 0) SAVE[SK()] = [...SAVE[SK()], { s, d: Date.now() }].sort((a, b) => b.s - a.s).slice(0, 5); persist(); only('sEnd');
    $('eHead').textContent = head; $('eScore').textContent = s; $('eInfo').textContent = (best ? '🎉 New high score! · ' : '🏆 Best ' + SAVE[BK()] + ' · ') + (K.mode === 'a' ? '⚡ Arcade · ' : '') + info;
    $('eTopH').textContent = `Your top ${K.mode === 'a' ? 'Arcade' : 'Classic'} games · your best is in the class league`;
    $('eTop').innerHTML = SAVE[SK()].map((x, i) => `<li><span>${['🥇', '🥈', '🥉', '4', '5'][i]}</span><b>${x.s}</b><small>${new Date(x.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></li>`).join('');
  };
  function pause() { if (K.state !== 'play') return; K.state = 'paused'; only('sPause'); }
  const resume = () => { if (K.state !== 'paused' || lockCheck()) return; K.state = 'play'; only(''); last = performance.now(); };
  const top5 = () => { $('top3').innerHTML = B.top3Html(G.id, SAVE.best, 'Classic') + B.top3Html(G.id + 'a', SAVE.bestA, 'Arcade'); };
  const home = () => { K.state = 'menu'; only('sStart'); top5(); const m = Math.ceil(B.left() / 60); $('sTime').textContent = B.FREE ? 'No time limit for you' : `⏱ ${m} minute${m === 1 ? '' : 's'} of break time left`; $('sBest').textContent = SAVE.best + ' · Arcade ' + SAVE.bestA; if (G.home) G.home(); };

  let last = performance.now(), saveT = 0;
  function frame(now) {
    const dt = Math.min(0.033, Math.max(0, (now - last) / 1000)); last = now;
    if (K.state === 'play') {
      K.t += dt;
      if (!B.FREE) { B.add(dt); saveT += dt; if (saveT > 3) { saveT = 0; persist(); } const l = B.left(); $('hClock').textContent = '⏱ ' + mmss(l); $('hClock').classList.toggle('low', l < 60); if (l <= 0) { K.end("Time's up – break time is over!", ''); lockCheck(); } }
      if (K.state === 'play' && K.mode === 'a' && !G.holdClock?.()) { K.aT -= dt; if (K.aT <= 0) { K.aT = 0; K.end("Time's up!", G.info()); } }
      if (K.state === 'play') G.update(dt);
      if (K.state === 'play') K.hud();
    }
    ctx.setTransform(K.DPR, 0, 0, K.DPR, 0, 0); G.draw(dt); requestAnimationFrame(frame);
  }
  K.go = () => {   // everything is ready: join up the buttons and begin
    K.ready = true; if (G.resize) G.resize();
    document.querySelectorAll('.toApp').forEach((b) => (b.onclick = () => { persist(); location.href = b.dataset.to || '../index.html'; }));
    $('hClock').textContent = B.FREE ? '⭐ no limit' : '';
    $('bPlay').onclick = () => start('c'); $('bArcade').onclick = () => start('a'); $('bAgain').onclick = () => start(K.mode); $('bHome').onclick = home;
    $('bPause').onclick = pause; $('bResume').onclick = resume; $('bQuit').onclick = () => K.end('Game ended', G.info());
    addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'p') K.state === 'play' ? pause() : resume(); });
    const sb = () => ($('bSound').textContent = soundOn ? '🔊' : '🔈'); sb(); $('bSound').onclick = () => { soundOn = !soundOn; try { localStorage.setItem(KEY + '.snd', soundOn ? '1' : '0'); } catch (e) {} sb(); audioStart(); };
    $('nashSel').innerHTML = '<option value="shuffle">Shuffle all</option>' + NASHEEDS.map((x, i) => `<option value="${i}">${x.n}</option>`).join('') + '<option value="off">Off</option>';
    $('nashSel').value = SAVE.nm.sel; $('nashVol').value = Math.round(SAVE.nm.vol * 100);
    $('nashSel').onchange = (e) => { SAVE.nm.sel = e.target.value; persist(); naPlay(true); }; $('nashVol').oninput = (e) => { SAVE.nm.vol = e.target.value / 100; NA.volume = SAVE.nm.vol; persist(); };
    $('bNash').onclick = () => { SAVE.nm.sel = SAVE.nm.sel === 'off' ? 'shuffle' : 'off'; $('nashSel').value = SAVE.nm.sel; persist(); naPlay(true); };
    naShow(); home(); lockCheck(); requestAnimationFrame(frame);
  };
  return K;
};

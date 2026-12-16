/* Qaaidah games: a candy button at the top of the Audio Qaaidah. The page spins round into a games room built from the
   page the child is on (its own boxes and their sounds): Sound Catch (falling boxes collected in reading order),
   Match Pairs (each box with its sound), Masjid Rush (run to the masjid collecting the box called out) and
   Balloon Pop (pop the box you hear).
   5 minutes of play, then the room spins away; 10 more minutes of reading the Qaaidah unlocks another 5 minutes.
   Game time counts as reading time (the daily log the league uses). Pupils in a class get it when their teacher has switched
   the Qaaidah on for them in Fruitful Deeds; teachers and ordinary users (not in a class) always have it. */
(function () {
  const PLAY = 300, UNLOCK = 600;
  const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const S = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const allowed = () => { const o = J('qr.opt', {}), ps = J('qr.passes', null), fb = J('qr.fbS', {}), c = J('qr.cls', {}); return !!((ps && ps.qd) || o.role === 'teacher' || (fb && fb.tch) || !(c && c.cid)); };   // pupils in a class: only when their teacher has the Qaaidah on; everyone not in a class can play
  const readSecs = () => { const L = J('qr.log', {}); let n = 0; for (const k in L) n += (L[k] && L[k].qd) || 0; return n; };   // all the Qaaidah reading so far
  function addPlay(n) {   // game time counts towards the day's reading time (and so the league)
    const L = J('qr.log', {}), k = today(), d = L[k] || (L[k] = { t: 0, v: [] }); d.t = (d.t || 0) + n; d.qg = (d.qg || 0) + n; S('qr.log', L);
  }
  const G = Object.assign({ left: PLAY, lock: null }, J('qr.qgame', {}));   // lock: the reading total when the last 5 minutes ran out
  const save = () => S('qr.qgame', G);
  const unlockedIn = () => G.lock == null ? 0 : Math.max(0, UNLOCK - (readSecs() - G.lock));
  if (G.lock != null && unlockedIn() === 0) { G.lock = null; G.left = PLAY; save(); }
  const R = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0], shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- the boxes of the page the child is on ----------
  const IMGS = {};
  function pageNow() { const j = document.getElementById('jump'); return j ? +j.value || 1 : 1; }
  function boxesFrom(pg) {
    const sec = document.getElementById('p' + pg); if (!sec || typeof ordered !== 'function') return [];
    return ordered(sec).map((b) => ({ pg, k: b.dataset.k, x: parseFloat(b.style.left), y: parseFloat(b.style.top), w: parseFloat(b.style.width), h: parseFloat(b.style.height) })).filter((b) => b.k && b.w > 0 && b.h > 0);
  }
  function loadImg(pg) {
    if (IMGS[pg]) return IMGS[pg];
    return (IMGS[pg] = new Promise((res) => { const i = new Image(); i.onload = () => res({ src: i.src, r: i.naturalHeight / i.naturalWidth }); i.onerror = () => res(null); i.src = 'img/p' + String(pg).padStart(2, '0') + '.jpg'; }));
  }
  let POOL = [], PG = 1;
  async function gather() {
    PG = pageNow(); let list = boxesFrom(PG);
    for (let d = 1; list.length < 6 && d < 4; d++) list = list.concat(boxesFrom(PG + d));   // a page with few boxes: take the next ones too
    for (let d = 1; list.length < 6 && d < 4 && PG - d >= 1; d++) list = boxesFrom(PG - d).concat(list);
    const imgs = {}; for (const b of list) if (!imgs[b.pg]) imgs[b.pg] = await loadImg(b.pg);
    POOL = list.filter((b) => imgs[b.pg]).map((b, i) => Object.assign(b, { i, src: imgs[b.pg].src, ar: (b.h * imgs[b.pg].r) / b.w }));
    // very wide boxes (whole lines) are hard to fit: prefer the shorter ones when there are enough
    const small = POOL.filter((b) => b.ar > 0.28); if (small.length >= 5) POOL = small;
  }
  function crop(b, hpx, maxw) {   // the box cut out of the page picture, hpx high
    let h = hpx, w = h / b.ar; if (maxw && w > maxw) { w = maxw; h = w * b.ar; }
    const el = document.createElement('div'); el.className = 'qgCrop';
    el.style.cssText = `width:${w}px;height:${h}px;background-image:url("${b.src}");background-size:${(10000 / b.w).toFixed(2)}% auto;background-position:${(b.x / Math.max(0.01, 100 - b.w) * 100).toFixed(2)}% ${(b.y / Math.max(0.01, 100 - b.h) * 100).toFixed(2)}%`;
    return el;
  }
  const AUD = {};
  function say(b) { if (!b) return; let a = AUD[b.k]; if (!a) a = AUD[b.k] = new Audio('audio/' + b.k + '.mp3'); try { a.currentTime = 0; a.play().catch(() => {}); } catch (e) {} }
  // little sounds made on the spot
  let AC = null; const ac = () => { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
  function blip(f, d = 0.12, type = 'sine', v = 0.15, slide) { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02); }
  const yay = () => { blip(660, 0.1, 'triangle'); setTimeout(() => blip(880, 0.12, 'triangle'), 90); setTimeout(() => blip(1320, 0.18, 'triangle'), 180); };
  const boo = () => blip(220, 0.25, 'sawtooth', 0.08, 140);
  const pop = () => blip(900, 0.08, 'square', 0.08, 300);

  // ---------- the look ----------
  const css = `
#qgCandy{position:relative;width:46px;height:34px;border:0;background:none;padding:0;margin:0 4px;cursor:pointer;flex:none;animation:qgBob 2.4s ease-in-out infinite;-webkit-tap-highlight-color:transparent}
#qgCandy .b{position:absolute;left:9px;top:3px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 9%,transparent 10%),repeating-conic-gradient(from 20deg,#ff2d7a 0 30deg,#ffd23f 30deg 60deg,#2ec4ff 60deg 90deg);box-shadow:inset -3px -4px 6px #0004,0 2px 4px #0005}
#qgCandy .w1,#qgCandy .w2{position:absolute;top:8px;width:0;height:0;border-top:9px solid transparent;border-bottom:9px solid transparent}
#qgCandy .w1{left:0;border-right:12px solid #ff6aa8}#qgCandy .w2{right:0;border-left:12px solid #ff6aa8}
#qgCandy.locked{filter:grayscale(.8) brightness(.95);animation:none}
#qgCandy .lk{position:absolute;right:-2px;bottom:-4px;font-size:14px}
@keyframes qgBob{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-3px) rotate(6deg)}}
.qgSpin{animation:qgSpin .9s cubic-bezier(.6,0,.4,1) forwards}
@keyframes qgSpin{to{transform:rotate(720deg) scale(.05);opacity:0}}
.qgBack{animation:qgBackA .9s cubic-bezier(.6,0,.4,1)}
@keyframes qgBackA{from{transform:rotate(-720deg) scale(.05);opacity:0}to{transform:none;opacity:1}}
#qg{position:fixed;inset:0;z-index:900;display:none;font-family:'Baloo 2','Comic Sans MS','Segoe UI Rounded',system-ui,sans-serif;color:#fff;overflow:hidden;
 background:radial-gradient(circle at 20% 15%,#ff9ad5 0,transparent 35%),radial-gradient(circle at 85% 80%,#7fd6ff 0,transparent 40%),linear-gradient(160deg,#7b2ff7,#f107a3 60%,#ff9a3c);user-select:none;-webkit-user-select:none;touch-action:none}
#qg.open{display:block;animation:qgBackA .9s cubic-bezier(.6,0,.4,1)}
#qg.out{animation:qgSpin .9s cubic-bezier(.6,0,.4,1) forwards}
#qg .top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:max(10px,env(safe-area-inset-top)) 14px 8px;z-index:5}
#qg .top h2{margin:0;font-size:22px;text-shadow:0 2px 0 #0003;flex:1}
#qg .clock{background:#fff;color:#c2185b;border-radius:999px;padding:4px 14px;font-weight:800;font-size:20px;box-shadow:0 3px 0 #0003;font-variant-numeric:tabular-nums}
#qg .clock.low{animation:qgPulse .6s infinite alternate}@keyframes qgPulse{to{transform:scale(1.12);background:#ffe0ec}}
#qg .x{border:0;background:#fff3;color:#fff;border-radius:12px;padding:6px 12px;font:700 16px inherit;cursor:pointer}
#qg .stage{position:absolute;left:0;right:0;top:58px;bottom:0}
#qg .menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px;max-width:760px;margin:20px auto;padding:0 16px}
#qg .menu button{border:0;border-radius:26px;padding:18px 10px 14px;font:800 19px inherit;color:#fff;cursor:pointer;box-shadow:0 7px 0 #0004,inset 0 -6px 0 #0002,inset 0 6px 0 #fff4;transition:transform .1s;display:flex;flex-direction:column;align-items:center;gap:6px}
#qg .menu button:active{transform:translateY(5px);box-shadow:0 2px 0 #0004}
#qg .menu button i{font-style:normal;font-size:44px;filter:drop-shadow(0 3px 0 #0003)}
#qg .menu button small{font:600 13px inherit;opacity:.9}
#qg .hud{position:absolute;left:12px;right:12px;top:6px;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:20px;z-index:4;pointer-events:none}
#qg .hud .pill{background:#0003;border-radius:999px;padding:3px 12px}
#qg .qgCrop{background-repeat:no-repeat;background-color:#fffdf3;border-radius:10px;box-shadow:0 0 0 3px #fff,0 4px 10px #0004}
#qg .tile{position:absolute;cursor:pointer;transition:transform .12s}
#qg .tile:active{transform:scale(.92)}
#qg .slots{position:absolute;left:0;right:0;bottom:14px;display:flex;flex-direction:row-reverse;justify-content:center;gap:10px;padding:10px;z-index:3}
#qg .slot{border-radius:12px;padding:4px;background:#fff3;outline:3px dashed #fff9}
#qg .slot .qgCrop{opacity:.35;filter:grayscale(1)}
#qg .slot.done .qgCrop{opacity:1;filter:none}
#qg .slot.next{outline:3px solid #ffeb3b;animation:qgPulse .7s infinite alternate}
#qg .shake{animation:qgShake .4s}@keyframes qgShake{25%,75%{transform:translateX(-7px)}50%{transform:translateX(7px)}}
#qg .cards{display:grid;gap:10px;margin:10px auto;padding:8px;max-width:640px;grid-template-columns:repeat(4,1fr)}
#qg .card{aspect-ratio:3/4;perspective:600px;cursor:pointer}
#qg .card .in{position:relative;width:100%;height:100%;transition:transform .45s;transform-style:preserve-3d}
#qg .card.up .in{transform:rotateY(180deg)}
#qg .card .f,#qg .card .bk{position:absolute;inset:0;border-radius:16px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;align-items:center;justify-content:center;box-shadow:0 5px 0 #0003}
#qg .card .bk{background:repeating-linear-gradient(45deg,#ff4f9a 0 14px,#ff77b3 14px 28px);font-size:34px}
#qg .card .f{background:#fffdf3;transform:rotateY(180deg);color:#7b2ff7;font-size:46px;padding:6px}
#qg .card.got .f{box-shadow:0 0 0 4px #4caf50,0 5px 0 #0003}
#qg .lanes{position:absolute;left:50%;transform:translateX(-50%);top:40px;bottom:0;width:min(560px,96vw);perspective:420px}
#qg .road{position:absolute;inset:0;transform:rotateX(52deg);transform-origin:50% 100%;background:repeating-linear-gradient(90deg,transparent 0 32.6%,#fff8 32.6% 33.4%),repeating-linear-gradient(0deg,#ffcf6b 0 60px,#ffbf3f 60px 120px);border-radius:12px 12px 0 0;box-shadow:inset 0 0 0 4px #fff6}
#qg .masjid{position:absolute;left:50%;top:-6px;transform:translateX(-50%);font-size:58px;filter:drop-shadow(0 4px 0 #0003)}
#qg .runner{position:absolute;bottom:18px;font-size:56px;transition:left .15s;transform:translateX(-50%) scaleX(-1);filter:drop-shadow(0 4px 0 #0003)}
#qg .want{position:absolute;right:14px;top:44px;background:#fff;border-radius:16px;padding:6px 10px 8px;color:#7b2ff7;font-weight:800;text-align:center;box-shadow:0 5px 0 #0003;z-index:4}
#qg .want small{display:block;font-size:13px}
#qg .bal{position:absolute;cursor:pointer;display:flex;flex-direction:column;align-items:center}
#qg .bal .bb{border-radius:50% 50% 46% 46%;padding:16px 12px 22px;box-shadow:inset -8px -10px 0 #0002,inset 6px 8px 0 #fff5}
#qg .bal .st{width:2px;height:60px;background:#fff9}
#qg .big{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:20px}
#qg .big h3{font-size:34px;margin:0;text-shadow:0 3px 0 #0003}
#qg .big p{font-size:19px;margin:0;max-width:520px}
#qg .bar{width:min(420px,80vw);height:22px;border-radius:999px;background:#fff4;overflow:hidden;box-shadow:inset 0 2px 4px #0003}
#qg .bar i{display:block;height:100%;background:linear-gradient(90deg,#ffeb3b,#ff9800);border-radius:999px}
#qg .go{border:0;border-radius:999px;padding:12px 28px;font:800 20px inherit;color:#7b2ff7;background:#fff;box-shadow:0 6px 0 #0003;cursor:pointer}
#qg .burst{position:absolute;pointer-events:none;font-size:26px;animation:qgUp 0.9s ease-out forwards;z-index:9}
@keyframes qgUp{to{transform:translateY(-70px) scale(1.4);opacity:0}}
#qg .listen{border:0;border-radius:999px;background:#fff;color:#7b2ff7;font-size:30px;width:64px;height:64px;box-shadow:0 5px 0 #0003;cursor:pointer}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- the button ----------
  let btn = null;
  function addButton() {
    if (!allowed() || btn) return;
    btn = document.createElement('button'); btn.id = 'qgCandy'; btn.title = 'Qaaidah games'; btn.setAttribute('aria-label', 'Qaaidah games');
    btn.innerHTML = '<span class="w1"></span><span class="b"></span><span class="w2"></span>';
    const h1 = document.querySelector('header h1'); if (h1 && h1.parentNode) h1.parentNode.insertBefore(btn, h1.nextSibling); else document.body.appendChild(btn);
    btn.onclick = open; refreshBtn(); setInterval(refreshBtn, 15000);
  }
  function refreshBtn() { if (!btn) return; const l = unlockedIn() > 0; btn.classList.toggle('locked', l); btn.innerHTML = '<span class="w1"></span><span class="b"></span><span class="w2"></span>' + (l ? '<span class="lk">🔒</span>' : ''); }

  // ---------- the games room ----------
  let ov = null, timer = 0, game = null, running = false;
  const spinTargets = () => [document.querySelector('main') || document.body.firstElementChild, document.querySelector('header')].filter(Boolean);
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  async function open() {
    ac();
    if (unlockedIn() > 0) return lockedScreen();
    await gather(); if (POOL.length < 3) { alert('There are not enough sounds on this page for the games — try another page.'); return; }
    spinTargets().forEach((e) => { e.classList.remove('qgBack'); e.classList.add('qgSpin'); });
    blip(300, 0.7, 'sine', 0.12, 1200);
    setTimeout(() => {
      if (!ov) { ov = document.createElement('div'); ov.id = 'qg'; document.body.appendChild(ov); }
      ov.className = 'open'; ov.innerHTML = `<div class="top"><h2>🍬 Qaaidah Fun · page ${PG}</h2><span class="clock">${fmt(G.left)}</span><button class="x">Back to the page</button></div><div class="stage"></div>`;
      ov.querySelector('.x').onclick = () => close(false);
      menu(); running = true; let last = performance.now();
      clearInterval(timer); timer = setInterval(() => {
        const now = performance.now(), dt = Math.min(2, (now - last) / 1000); last = now; if (document.hidden) return;
        G.left -= dt; acc += dt; if (acc >= 5) { addPlay(Math.round(acc)); acc = 0; } save();
        const c = ov.querySelector('.clock'); if (c) { c.textContent = fmt(G.left); c.classList.toggle('low', G.left <= 30); }
        if (G.left <= 0) timeUp();
      }, 250);
    }, 850);
  }
  let acc = 0;
  function close(spent) {
    running = false; clearInterval(timer); if (acc > 0) { addPlay(Math.round(acc)); acc = 0; } if (game && game.stop) game.stop(); game = null;
    if (spent) { G.lock = readSecs(); G.left = PLAY; } save(); refreshBtn();
    if (ov) { ov.className = 'open out'; setTimeout(() => { ov.className = ''; ov.innerHTML = ''; }, 880); }
    spinTargets().forEach((e) => { e.classList.remove('qgSpin'); void e.offsetWidth; e.classList.add('qgBack'); setTimeout(() => e.classList.remove('qgBack'), 950); });
    blip(1200, 0.7, 'sine', 0.12, 300);
  }
  function timeUp() {
    clearInterval(timer); if (game && game.stop) game.stop(); game = null;
    const s = stage(); s.innerHTML = `<div class="big"><h3>⏰ Time's up!</h3><p>Well played! Now back to your Qaaidah.<br>Read for <b>10 more minutes</b> to unlock the games again.</p></div>`; yay();
    setTimeout(() => close(true), 2600);
  }
  function lockedScreen() {
    if (!ov) { ov = document.createElement('div'); ov.id = 'qg'; document.body.appendChild(ov); }
    const left = unlockedIn(), done = UNLOCK - left;
    ov.className = 'open'; ov.innerHTML = `<div class="top"><h2>🍬 Qaaidah Fun</h2><button class="x">Close</button></div><div class="stage"><div class="big"><h3>🔒 Read to unlock!</h3>
      <p>Read your Qaaidah for <b>${Math.ceil(left / 60)} more minute${Math.ceil(left / 60) === 1 ? '' : 's'}</b> to unlock 5 minutes of games.</p>
      <div class="bar"><i style="width:${(done / UNLOCK * 100).toFixed(0)}%"></i></div><p style="font-size:15px">Tap the boxes to hear them and read along, or press Read so the time is counted.</p>
      <button class="go">Back to reading</button></div></div>`;
    const shut = () => { ov.className = 'open out'; setTimeout(() => { ov.className = ''; ov.innerHTML = ''; }, 880); };
    ov.querySelector('.x').onclick = shut; ov.querySelector('.go').onclick = shut;
  }
  const stage = () => ov.querySelector('.stage');
  function menu() {
    if (game && game.stop) game.stop(); game = null;
    const s = stage();
    s.innerHTML = `<div class="menu">
      <button data-g="catch" style="background:linear-gradient(#ff5fa2,#e91e63)"><i>🍭</i>Sound Catch<small>Catch the falling boxes in order</small></button>
      <button data-g="match" style="background:linear-gradient(#5fd0ff,#2196f3)"><i>🃏</i>Match Pairs<small>Find each box and its sound</small></button>
      <button data-g="rush" style="background:linear-gradient(#ffd54f,#ff9800)"><i>🕌</i>Masjid Rush<small>Run and collect the right box</small></button>
      <button data-g="pop" style="background:linear-gradient(#9cff7a,#43a047)"><i>🎈</i>Balloon Pop<small>Pop the box you hear</small></button></div>`;
    s.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { pop(); start(b.dataset.g); });
  }
  function start(g) { const s = stage(); s.innerHTML = ''; game = ({ catch: gCatch, match: gMatch, rush: gRush, pop: gPop })[g](s); }
  function hud(s, extra = '') { const h = document.createElement('div'); h.className = 'hud'; h.innerHTML = `<span class="pill">⭐ <b class="sc">0</b></span>${extra}<button class="go" style="pointer-events:auto;font-size:15px;padding:6px 14px">Games</button>`; s.appendChild(h); h.querySelector('.go').onclick = () => { pop(); menu(); }; return h; }
  function burst(s, x, y, txt) { const e = document.createElement('div'); e.className = 'burst'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.textContent = txt; s.appendChild(e); setTimeout(() => e.remove(), 900); }
  function confetti(s) { for (let i = 0; i < 18; i++) burst(s, R(0, s.clientWidth), R(s.clientHeight * 0.3, s.clientHeight * 0.8), pick(['🍬', '⭐', '🍭', '✨', '🎉'])); }

  // 1. Sound Catch: the boxes of a little run of the page fall; tap them in reading order (right to left), faster each round
  function gCatch(s) {
    const h = hud(s, '<span class="pill">Round <b class="rd">1</b></span>'); let score = 0, round = 0, speed = 55, tiles = [], need = [], idx = 0, raf = 0, last = 0, spawnT = 0, alive = true;
    const slots = document.createElement('div'); slots.className = 'slots'; s.appendChild(slots);
    const TH = Math.max(46, Math.min(78, s.clientHeight / 9));
    function newRound() {
      round++; h.querySelector('.rd').textContent = round; speed = 55 + round * 16;
      const n = Math.min(POOL.length, 2 + Math.min(3, Math.ceil(round / 2))), st0 = (Math.random() * Math.max(1, POOL.length - n + 1)) | 0; need = POOL.slice(st0, st0 + n); idx = 0;
      slots.innerHTML = ''; need.forEach((b) => { const d = document.createElement('div'); d.className = 'slot'; d.appendChild(crop(b, TH * 0.8, 150)); slots.appendChild(d); }); mark();
      tiles.forEach((t) => t.el.remove()); tiles = []; setTimeout(() => say(need[0]), 400);
    }
    function mark() { [...slots.children].forEach((d, i) => { d.classList.toggle('done', i < idx); d.classList.toggle('next', i === idx); }); }
    function spawn() {
      const b = Math.random() < 0.55 ? need[idx] : pick(Math.random() < 0.5 ? need : POOL);
      const el = crop(b, TH, 170); el.classList.add('tile'); s.appendChild(el);
      const w = parseFloat(el.style.width), t = { b, el, x: R(8, Math.max(9, s.clientWidth - w - 8)), y: -TH, w };
      el.style.left = t.x + 'px'; el.style.top = t.y + 'px';
      el.onpointerdown = (e) => { e.preventDefault(); if (!alive) return;
        if (need[idx] && t.b.k === need[idx].k) { say(t.b); score += 10 * round; h.querySelector('.sc').textContent = score; burst(s, t.x + w / 2, t.y, '+' + 10 * round); el.remove(); tiles = tiles.filter((x) => x !== t); idx++; mark();
          if (idx >= need.length) { yay(); confetti(s); setTimeout(() => alive && newRound(), 1100); } else setTimeout(() => say(need[idx]), 700); }
        else { boo(); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); say(t.b); } };
      tiles.push(t);
    }
    function loop(t) { if (!alive) return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; spawnT -= dt;
      if (spawnT <= 0 && idx < need.length) { spawn(); spawnT = Math.max(0.55, 1.6 - round * 0.12); }
      const floor = s.clientHeight - TH * 1.6 - 30;
      for (const x of tiles.slice()) { x.y += speed * dt; x.el.style.top = x.y + 'px'; if (x.y > floor) { x.el.remove(); tiles = tiles.filter((y) => y !== x); } }
      raf = requestAnimationFrame(loop); }
    newRound(); raf = requestAnimationFrame(loop);
    return { stop() { alive = false; cancelAnimationFrame(raf); } };
  }
  // 2. Match Pairs: each box has a twin card with its sound; turn two over to find them
  function gMatch(s) {
    hud(s); let score = 0, open = [], lock = false, got = 0, level = 0;
    const grid = document.createElement('div'); grid.className = 'cards'; grid.style.marginTop = '44px'; s.appendChild(grid);
    function deal() {
      level++; const n = Math.min(POOL.length, level === 1 ? 4 : 6); const set = shuffle(POOL.slice()).slice(0, n); got = 0;
      const cards = shuffle(set.flatMap((b) => [{ b, kind: 'pic' }, { b, kind: 'snd' }]));
      grid.style.gridTemplateColumns = `repeat(${cards.length > 8 ? 4 : 4},1fr)`; grid.innerHTML = '';
      const cw = Math.min(140, (Math.min(s.clientWidth, 640) - 60) / 4);
      cards.forEach((c) => {
        const el = document.createElement('div'); el.className = 'card'; el.innerHTML = '<div class="in"><div class="bk">🍬</div><div class="f"></div></div>';
        const f = el.querySelector('.f'); if (c.kind === 'pic') f.appendChild(crop(c.b, cw * 0.6, cw * 0.86)); else f.textContent = '🔊';
        el.onclick = () => { if (lock || el.classList.contains('up')) return; el.classList.add('up'); say(c.b); open.push({ c, el });
          if (open.length === 2) { lock = true; const [a, b] = open;
            if (a.c.b.k === b.c.b.k && a.c.kind !== b.c.kind) { setTimeout(() => { a.el.classList.add('got'); b.el.classList.add('got'); yay(); score += 20; s.querySelector('.sc').textContent = score; open = []; lock = false; if (++got === n) { confetti(s); setTimeout(deal, 1300); } }, 500); }
            else setTimeout(() => { boo(); a.el.classList.remove('up'); b.el.classList.remove('up'); open = []; lock = false; }, 1100); } };
        grid.appendChild(el);
      });
    }
    deal(); return { stop() {} };
  }
  // 3. Masjid Rush: run along three lanes to the masjid; collect the box called out at the top, dodge the others
  function gRush(s) {
    const h = hud(s, '<span class="pill">❤️ <b class="lv">3</b></span>'); let score = 0, lives = 3, lane = 1, speed = 0.28, items = [], want = null, raf = 0, last = 0, spT = 0, alive = true;
    const L = document.createElement('div'); L.className = 'lanes'; L.innerHTML = '<div class="road"></div><div class="masjid">🕌</div><div class="runner">🏃</div>'; s.appendChild(L);
    const W2 = document.createElement('div'); W2.className = 'want'; s.appendChild(W2);
    const road = L.querySelector('.road'), masj = L.querySelector('.masjid'), runner = L.querySelector('.runner'), lx = (i) => (i * 33.3 + 16.7) + '%';
    const setLane = (i) => { lane = Math.max(0, Math.min(2, i)); runner.style.left = lx(lane); };
    function newWant() { want = pick(POOL); W2.innerHTML = '<small>Collect</small>'; W2.appendChild(crop(want, 54, 140)); const b = document.createElement('button'); b.className = 'listen'; b.style.cssText = 'width:38px;height:38px;font-size:18px;margin-top:4px'; b.textContent = '🔊'; b.onclick = () => say(want); W2.appendChild(b); say(want); }
    setLane(1); newWant();
    const key = (e) => { if (e.key === 'ArrowLeft') setLane(lane + 1); if (e.key === 'ArrowRight') setLane(lane - 1); };   // right to left, like the Arabic
    addEventListener('keydown', key);
    L.onpointerdown = (e) => { const r = L.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; setLane(x < 0.33 ? 0 : x < 0.66 ? 1 : 2); };
    function spawn() { const b = Math.random() < 0.45 ? want : pick(POOL); const el = crop(b, 40, 110); el.style.position = 'absolute'; L.appendChild(el); items.push({ b, el, ln: (Math.random() * 3) | 0, z: 0 }); }
    function loop(t) { if (!alive) return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; spT -= dt; speed += dt * 0.006;
      if (spT <= 0) { spawn(); spT = Math.max(0.5, 1.25 - score / 400); }
      const H = L.clientHeight, top = road.offsetTop + road.offsetHeight - road.getBoundingClientRect().height, y0 = Math.max(30, top - 10);
      masj.style.top = (y0 - 66) + 'px';
      for (const it of items.slice()) { it.z += speed * dt; const sc = 0.45 + it.z * 1.25, y = y0 + it.z * (H - y0 - 110), wf = 0.43 + 0.57 * it.z; it.el.style.left = `${50 + (it.ln - 1) * 33.3 * wf}%`; it.el.style.top = y + 'px'; it.el.style.transform = `translateX(-50%) scale(${sc.toFixed(2)})`; it.el.style.zIndex = Math.round(it.z * 10);
        if (it.z >= 0.92 && !it.done) { it.done = 1;
          if (it.ln === lane) { if (it.b.k === want.k) { score += 15; yay(); say(it.b); burst(s, s.clientWidth / 2, H - 120, '+15 🍬'); newWant(); } else { lives--; boo(); runner.classList.remove('shake'); void runner.offsetWidth; runner.classList.add('shake'); h.querySelector('.lv').textContent = Math.max(0, lives); } h.querySelector('.sc').textContent = score; it.el.remove(); items = items.filter((x) => x !== it); }
        }
        if (it.z > 1.05) { it.el.remove(); items = items.filter((x) => x !== it); } }
      if (lives <= 0) { alive = false; const o = document.createElement('div'); o.className = 'big'; o.innerHTML = `<h3>🕌 Well run!</h3><p>You collected <b>${score / 15}</b> boxes.</p><button class="go">Run again</button>`; s.appendChild(o); o.querySelector('.go').onclick = () => { pop(); start('rush'); }; return; }
      raf = requestAnimationFrame(loop); }
    raf = requestAnimationFrame(loop);
    return { stop() { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', key); } };
  }
  // 4. Balloon Pop: listen, then pop the balloon with the box you heard
  function gPop(s) {
    const h = hud(s); let score = 0, want = null, bals = [], raf = 0, last = 0, alive = true, streak = 0;
    const lb = document.createElement('button'); lb.className = 'listen'; lb.textContent = '🔊'; lb.style.cssText += ';position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:5'; s.appendChild(lb); lb.onclick = () => say(want);
    const COLS = ['#ff4f9a', '#ffb300', '#29b6f6', '#66bb6a', '#ab47bc', '#ff7043'];
    function wave() {
      bals.forEach((b) => b.el.remove()); bals = []; const n = Math.min(POOL.length, 4); const set = shuffle(POOL.slice()).slice(0, n); want = pick(set);
      set.forEach((b, i) => { const el = document.createElement('div'); el.className = 'bal'; const bb = document.createElement('div'); bb.className = 'bb'; bb.style.background = COLS[i % COLS.length]; bb.appendChild(crop(b, 46, 120)); el.appendChild(bb); el.insertAdjacentHTML('beforeend', '<div class="st"></div>'); s.appendChild(el);
        const o = { b, el, x: (i + 0.5) / n * s.clientWidth, y: s.clientHeight + R(20, 160), v: R(34, 52) + score * 0.3, ph: R(0, 6) }; bals.push(o);
        el.onpointerdown = (e) => { e.preventDefault(); if (o.b.k === want.k) { pop(); yay(); streak++; score += 10 + streak * 2; h.querySelector('.sc').textContent = score; burst(s, o.x, o.y, streak > 2 ? '🔥+' + (10 + streak * 2) : '+' + (10 + streak * 2)); el.remove(); bals = bals.filter((x) => x !== o); setTimeout(() => alive && wave(), 700); } else { boo(); streak = 0; say(o.b); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } }; });
      setTimeout(() => say(want), 300);
    }
    function loop(t) { if (!alive) return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      for (const o of bals) { o.y -= o.v * dt; o.ph += dt * 2; const w = o.el.offsetWidth; o.el.style.left = (o.x - w / 2 + Math.sin(o.ph) * 14) + 'px'; o.el.style.top = o.y + 'px'; if (o.y < -160) o.y = s.clientHeight + 40; }
      raf = requestAnimationFrame(loop); }
    wave(); raf = requestAnimationFrame(loop);
    return { stop() { alive = false; cancelAnimationFrame(raf); } };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addButton); else addButton();
  window.QGames = { open, unlockedIn };
})();

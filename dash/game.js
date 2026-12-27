{
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = (id) => document.getElementById(id);
let W = 0, H = 0, DPR = 1, LW = 100, HZ = 0, YB = 0;
function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); LW = Math.min(W * 0.27, H * 0.42); HZ = H * 0.34; YB = H * 0.93; }
addEventListener('resize', resize); resize();

/* ---------- SchoolTilaawah: Break time! – shared play time for all the games, earned by reading (breaktime.js) ---------- */
const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const NEED = 2 * 60 * 60, LIMIT = 15 * 60;
const p2 = (n) => String(n).padStart(2, '0'), today = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const OPT = J('qr.opt', {}), CLS = J('qr.cls', {}), FBS = J('qr.fbS', {}), FREE = OPT.role === 'teacher' || !!FBS.tch || /ex[\s-]*students?/i.test(CLS.cname || '') || !!(window.BREAK && BREAK.EIDDAY);   // teachers and Ex-Students: always open, no time limit
const readToday = () => { const d = (J('qr.log', {})[today()]) || {}; return Math.max(0, (d.t || 0) - (d.qg || 0)); };
/* ---------- saved progress: stars, shop and high scores; the app sends the best score ever to the class league ---------- */
const KEY = 'qr.fd';
const DEF = { stars: 0, best: 0, fruit: 'apple', own: { place: ['souk'] }, pup: {}, runs: 0, scores: [], nm: { sel: 'shuffle', vol: 0.5 } };
let SAVE; try { SAVE = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { SAVE = JSON.parse(JSON.stringify(DEF)); }
SAVE.pup = SAVE.pup || {}; SAVE.nm = Object.assign({ sel: 'shuffle', vol: 0.5 }, SAVE.nm || {});
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };
SAVE.fruit = CLS.fruit || SAVE.fruit || 'apple';   // the pupil's own Fruitful Deeds fruit
if (!SAVE.day || SAVE.day.d !== today()) SAVE.day = { d: today(), s: 0 };
const playLeft = () => BREAK.left();

/* ---------- helpers ---------- */
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };
const shade = (h, f) => { const A = hex(h).map((v) => clamp(Math.round(v * f), 0, 255)); return `rgb(${A.join(',')})`; };

/* ---------- the fruit (Fruitful Deeds artwork, body only; legs and arms are drawn running) ---------- */
const FA = window.FRUITART; let fruitImg = null, fruitKey = '';
function loadFruit(k) { if (k === fruitKey && fruitImg) return; fruitKey = k; const svg = FA.fruit(k).replace('<svg class="fruit"', '<svg width="220" height="220"'); const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 220; c.height = 220; c.getContext('2d').drawImage(im, 0, 0, 220, 220); fruitImg = c; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
loadFruit(SAVE.fruit);

/* ---------- places and power-ups (bought with stars) ---------- */
const PLACES = [
  { id: 'souk', name: 'Old City Souk', sub: 'market stalls and lanterns', cost: 0, sky: ['#5b8fd9', '#ffd9a8'], road: '#c9a173', side: '#a8794a', line: '#f3e2c4', night: 0, wall: ['#e8c99a', '#d9a86c', '#f1dcb8'], awn: ['#d9480f', '#2b8a3e', '#1971c2', '#e64980'] },
  { id: 'desert', name: 'Desert Road', sub: 'camels and tents', cost: 150, sky: ['#ff9a5a', '#ffe0a8'], road: '#9c7a5a', side: '#e8b46a', line: '#ffe8b0', night: 0, wall: ['#d99a5a'], awn: ['#c2410c'] },
  { id: 'snow', name: 'Snowy Village', sub: 'sleds and snow banks', cost: 300, sky: ['#7aa6e6', '#e8f1ff'], road: '#a9b8cf', side: '#f4f8ff', line: '#ffffff', night: 0, wall: ['#b5651d', '#8d4b16', '#c97b3a'], awn: ['#ffffff'] },
  { id: 'night', name: 'Night Market', sub: 'lanterns glowing after dark', cost: 500, sky: ['#0c1033', '#3c2f73'], road: '#3b3352', side: '#262040', line: '#ffcf6b', night: 1, wall: ['#4a3a6a', '#3b2d58', '#5a4680'], awn: ['#ffb347', '#ff6b6b', '#ffd43b', '#69db7c'] },
  { id: 'sea', name: 'Seaside Promenade', sub: 'beach huts and ice cream', cost: 700, sky: ['#4dabf7', '#d0ebff'], road: '#d8c3a5', side: '#f3d9a4', line: '#ffffff', night: 0, wall: ['#ff8787', '#74c0fc', '#ffd43b', '#8ce99a'], awn: ['#ffffff'] }
];
const PUPS = [
  { id: 'magnet', name: 'Star magnet', icon: '🧲', base: 8, per: 3, costs: [150, 300, 500], d: 'Pulls stars from every lane' },
  { id: 'carpet', name: 'Magic carpet', icon: '🧞', base: 6, per: 2, costs: [250, 450, 700], d: 'Fly high above everything, collecting stars' },
  { id: 'spring', name: 'Spring shoes', icon: '👟', base: 8, per: 3, costs: [180, 360, 600], d: 'Jump right over the tall stacks of chairs' },
  { id: 'double', name: 'Double stars', icon: '✨', base: 8, per: 3, costs: [200, 380, 600], d: 'Every star counts twice' },
  { id: 'shield', name: 'Shield', icon: '🛡️', base: 6, per: 2, costs: [120, 240, 400], d: 'Crash through anything without losing a heart' },
  { id: 'heart', name: 'Extra heart', icon: '❤️', costs: [300, 600], d: 'Start every run with one more heart', max: 2 }
];
const pupLv = (id) => SAVE.pup[id] || 0, pupDur = (p) => p.base + p.per * (pupLv(p.id) - 1), pupMax = (p) => p.max || 3;

/* ---------- sound ---------- */
let AC = null, soundOn = true; try { soundOn = localStorage.getItem(KEY + '.snd') !== '0'; } catch (e) {}
function audioStart() { if (AC || !soundOn) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
function tone(freq, dur, vol, type = 'sine', slide = 0) {
  if (!AC || !soundOn) return; const now = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, now); if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, now + dur);
  g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g); g.connect(AC.destination); o.start(now); o.stop(now + dur + 0.05);
}
const NOTES = [659.25, 783.99, 880, 1046.5, 1174.7]; let noteI = 0, lastNote = 0;
const chime = () => { if (!AC) return; const n = AC.currentTime; if (n - lastNote < 0.05) return; lastNote = n; noteI = (noteI + 1) % NOTES.length; tone(NOTES[noteI], 0.4, 0.06); };
const whoosh = () => tone(300, 0.18, 0.05, 'triangle', 1.8), jumpSnd = () => tone(380, 0.25, 0.07, 'sine', 2), slideSnd = () => tone(260, 0.25, 0.05, 'triangle', 0.6);
const thud = () => { naDip(); tone(140, 0.4, 0.22, 'triangle', 0.5); tone(80, 0.35, 0.14, 'sine', 0.6); };

/* ---------- background nasheeds (vocals only) ---------- */
const NASHEEDS = [{ f: '../fruity/nasheeds/n1.mp3', n: 'Abadan in Naheed' }, { f: '../fruity/nasheeds/n2.mp3', n: 'Sharab al-Hub' }, { f: '../fruity/nasheeds/n3.mp3', n: 'Enta Malaak' }, { f: '../fruity/nasheeds/n4.mp3', n: 'al-Misk Faah' }, { f: '../fruity/nasheeds/n5.mp3', n: 'Nasheed 5' }, { f: '../fruity/nasheeds/n6.mp3', n: 'Emsah Dmo‘ak' }, { f: '../fruity/nasheeds/n7.mp3', n: 'Zalzil' }, { f: '../fruity/nasheeds/n8.mp3', n: 'Shahid' }, { f: '../fruity/nasheeds/n9.mp3', n: 'Sanookhoot' }, { f: '../fruity/nasheeds/n10.mp3', n: 'Matahat al-Hayah' }, { f: '../fruity/nasheeds/n11.mp3', n: 'Aneen' }, { f: '../fruity/nasheeds/n12.mp3', n: 'Ramadan Ahlan' }];
const NA = new Audio(); NA.preload = 'none'; let naIdx = -1, naDuck = 1, naDuckT = null;
const naVol = () => { NA.volume = clamp(SAVE.nm.vol * naDuck, 0, 1); };
function naPick() { const s = SAVE.nm.sel; if (s === 'off') return -1; if (s !== 'shuffle') return +s; let i; do { i = Math.floor(Math.random() * NASHEEDS.length); } while (i === naIdx && NASHEEDS.length > 1); return i; }
function naPlay(restart) { const i = restart || naIdx < 0 ? naPick() : naIdx; if (i < 0) { NA.pause(); naShow(); return; } if (i !== naIdx || restart) { naIdx = i; NA.src = NASHEEDS[i].f; } naVol(); const p = NA.play(); if (p && p.catch) p.catch(() => {}); naShow(); }
NA.addEventListener('ended', () => { if (SAVE.nm.sel === 'shuffle') naPlay(true); else { NA.currentTime = 0; naPlay(); } });
function naShow() { const on = SAVE.nm.sel !== 'off'; $('bNash').textContent = on ? '🎙️ on' : '🎙️ off'; $('nowPlaying').textContent = on && naIdx >= 0 ? 'Now playing: ' + NASHEEDS[naIdx].n : on ? '' : 'Nasheeds off'; }
function naDip() { naDuck = 0.35; naVol(); clearTimeout(naDuckT); naDuckT = setTimeout(() => { naDuck = 1; naVol(); }, 700); }
addEventListener('pointerdown', () => { audioStart(); if (naIdx < 0 && SAVE.nm.sel !== 'off') naPlay(true); }, { once: true });
// silence everything when the game isn't on screen
function quiet(hidden) { if (hidden) { NA.pause(); AC?.suspend?.(); if (state === 'run') pause(); } else { AC?.resume?.(); if (naIdx >= 0 && SAVE.nm.sel !== 'off') { const p = NA.play(); if (p && p.catch) p.catch(() => {}); } } }
document.addEventListener('visibilitychange', () => quiet(document.visibilityState !== 'visible'));
addEventListener('pagehide', () => quiet(true));

/* ---------- perspective: z is how far ahead (world units), lanes are -1, 0, 1 ---------- */
const Z0 = 5, ZMAX = 75, UNIT = () => LW * 0.75;   // UNIT: screen pixels of one world unit of height, right under the player
const P = (z) => Z0 / (Z0 + Math.max(-2, z));
let camX = 0, camH = 0;   // the camera follows the runner across the lanes and climbs a little when they run along a table
const gy = (z) => HZ + (YB - HZ + camH * UNIT()) * P(z), lx = (l, z) => W / 2 + (l - camX) * LW * P(z);
const pt = (l, z, h) => { const zz = Math.max(z, -0.9), p = P(zz); return [lx(l, zz), gy(zz) - UNIT() * p * h]; };

/* ---------- state ---------- */
let saveT = 0, state = 'menu', t = 0, dist = 0, speed = 12, runT = 0, stars = 0, hearts = 3, inv = 0, shake = 0;
let pl = { lane: 0, x: 0, h: 0, vh: 0, slide: 0, step: 0, floor: 0 }, obs = [], items = [], side = [], parts = [], floats = [], act = {};
let nextRow = 0, nextSide = 0, nextPup = 0, route = [], lastPlace = '';
const LEG = 450;   // distance spent in each place
const placeAt = (d) => { const n = route.length || 1, i = Math.floor(d / LEG); return route[((i % n) + n) % n] || PLACES[0]; };
const blend = (d) => { const n = route.length || 1, i = Math.floor(d / LEG), u = (d - i * LEG) / LEG, a = route[((i % n) + n) % n] || PLACES[0], b = route[(((i + 1) % n) + n) % n] || PLACES[0]; return { a, b, t: clamp((u - 0.9) / 0.1, 0, 1) }; };

function startRun() {
  if (lockCheck()) return;
  route = PLACES.filter((p) => SAVE.own.place.includes(p.id));
  t = 0; dist = 0; speed = 14; runT = 0; stars = 0; hearts = 3 + pupLv('heart'); inv = 0; shake = 0; act = {};
  pl = { lane: 0, x: 0, h: 0, vh: 0, slide: 0, step: 0, floor: 0 }; camX = 0; camH = 0; obs = []; items = []; side = []; parts = []; floats = []; lastPlace = '';
  nextRow = 22; nextSide = 0; nextPup = 120;
  for (let z = 0; z < ZMAX; z += 5) spawnSide(z);
  state = 'run'; ['sStart', 'sEnd', 'sShop', 'sPause'].forEach((id) => ($(id).hidden = true));
  $('hud').hidden = false; $('hint').hidden = false; $('hint').style.opacity = 1; setTimeout(() => ($('hint').style.opacity = 0), 4500);
  drawHearts(); drawPups(); audioStart(); AC?.resume?.();
}
const score = () => Math.floor(dist) + stars * 5;
function endRun(caught, timeUp) {
  if (state !== 'run' && state !== 'over') return;
  state = 'menu'; const sc = score(), isBest = sc > SAVE.best;
  SAVE.stars += stars; SAVE.best = Math.max(SAVE.best, sc); SAVE.runs++;
  if (sc > 0) SAVE.scores = [...(SAVE.scores || []), { s: sc, d: Date.now() }].sort((a, b) => b.s - a.s).slice(0, 5);
  persist();
  $('hud').hidden = true; $('hint').hidden = true; $('place').classList.remove('on');
  $('eHead').textContent = timeUp ? "Time's up for today!" : caught ? 'Out of hearts!' : 'Run finished';
  $('eScore').textContent = sc.toLocaleString('en-GB');
  $('eInfo').textContent = `${Math.floor(dist)} m · ★ ${stars}` + (isBest && sc ? ' · 🏆 New high score!' : ` · best ${SAVE.best.toLocaleString('en-GB')}`);
  $('eTop').innerHTML = (SAVE.scores || []).map((r, i) => `<li><span>${['🥇', '🥈', '🥉', '4', '5'][i]}</span><b>${r.s.toLocaleString('en-GB')}</b><small>${new Date(r.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></li>`).join('');
  $('sEnd').hidden = false; lockCheck();
}
function pause() { if (state !== 'run') return; state = 'paused'; $('sPause').hidden = false; }
function resume() { if (state !== 'paused') return; state = 'run'; $('sPause').hidden = true; frame.last = performance.now(); }

/* ---------- spawning: school furniture – jump over it, run along the top of it, or slide under it ---------- */
// top: height of the top you can land on · under: you can slide underneath · plat: you can land and run on it
const FURN = {
  chair: { top: 0.95, len: 0.55, plat: 1 }, table: { top: 1.05, len: 1.5, plat: 1, under: 1 }, bench: { top: 0.5, len: 3.2, plat: 1 },
  dinner: { top: 1.05, len: 11, plat: 1 }, stack: { top: 2.7, len: 0.6, plat: 1 }, banner: { top: 99, len: 0.3, under: 1, bar: 1.15 }, hurdle: { top: 0.6, len: 0.25 }
};
const put = (k, lane, wz, len) => { const F = FURN[k]; const o = { k, lane, wz, len: len || F.len, top: F.top, plat: !!F.plat, under: !!F.under, v: Math.random() }; obs.push(o); return o; };
function spawnRow(wz) {
  const r = Math.random(), lanes = [-1, 0, 1].sort(() => Math.random() - 0.5);
  if (r < 0.22 && dist > 40) {   // the dinner hall: a bench to step up, a long table to run along, stars on top
    const l = lanes[0], len = rnd(9, 14); put('bench', l, wz, 1.2); const T = put('dinner', l, wz + 1.2, len);
    for (let i = 0; i < Math.floor(len / 1.6); i++) items.push({ k: 'star', lane: l, wz: wz + 2.2 + i * 1.6, h: T.top + 0.1, on: T });
    if (Math.random() < 0.6) put(['chair', 'hurdle', 'table'][Math.floor(Math.random() * 3)], lanes[1], wz + rnd(2, len - 2));
    if (Math.random() < 0.5) put('stack', lanes[2], wz + rnd(4, len));
    return len + 8;
  }
  if (r < 0.36) {   // a long bench to run along
    const l = lanes[0], B = put('bench', l, wz, rnd(3, 5)); starLine(l, wz + 0.4, Math.floor(B.len / 1.4), B.top + 0.1, B);
    if (Math.random() < 0.6) put('chair', lanes[1], wz + 1);
    return B.len + 7;
  }
  const n = Math.random() < (dist < 80 ? 0.35 : 0.55) ? 2 : 1;
  const pool = dist < 60 ? ['chair', 'table', 'hurdle'] : ['chair', 'table', 'hurdle', 'banner', 'stack', 'table'];
  for (let i = 0; i < n; i++) { const k = pool[Math.floor(Math.random() * pool.length)]; const o = put(k, lanes[i], wz);
    if (k === 'table' && Math.random() < 0.5) items.push({ k: 'star', lane: lanes[i], wz: wz + o.len / 2, h: o.top + 0.1, on: o });
    else if ((k === 'chair' || k === 'hurdle') && Math.random() < 0.6) starArc(lanes[i], wz); }
  if (Math.random() < 0.8) starLine(lanes[2], wz - 3, 6, 0);
  return Math.max(8, 13 - speed * 0.12) + rnd(0, 4);
}
function starLine(l, wz, n, h, on) { for (let i = 0; i < n; i++) items.push({ k: 'star', lane: l, wz: wz + i * 1.6, h, on }); }
function starArc(l, wz) { for (let i = 0; i < 5; i++) items.push({ k: 'star', lane: l, wz: wz - 2.4 + i * 1.2, h: 0.4 + Math.sin(i / 4 * Math.PI) * 1.3 }); }
function spawnSide(z) { for (const s of [-1, 1]) side.push({ s, wz: dist + z + rnd(0, 2), v: Math.random(), k: Math.random() }); }

/* ---------- input: swipes, keys ---------- */
let sx = 0, sy = 0, swiped = false, down = false;
const act1 = (dir) => {
  if (state !== 'run') return;
  if (dir === 'L' && pl.lane > -1) { pl.lane--; whoosh(); } else if (dir === 'R' && pl.lane < 1) { pl.lane++; whoosh(); }
  else if (dir === 'U' && !act.carpet && pl.h <= pl.floor + 0.02) { pl.vh = act.spring ? 13 : 9.5; pl.slide = 0; jumpSnd(); }
  else if (dir === 'D' && !act.carpet) { if (pl.h > pl.floor + 0.05) pl.vh = -16; pl.slide = 0.75; slideSnd(); }
};
addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('button,select,input,label')) return; down = true; swiped = false; sx = e.clientX; sy = e.clientY; });
addEventListener('pointermove', (e) => { if (!down || swiped) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.hypot(dx, dy) < 28) return; swiped = true; act1(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'L' : 'R') : (dy < 0 ? 'U' : 'D')); });
addEventListener('pointerup', (e) => { if (down && !swiped && state === 'run' && e.target === cv) act1('U'); down = false; });   // a plain tap jumps
addEventListener('keydown', (e) => { const m = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', Space: 'U', ArrowDown: 'D', KeyS: 'D' }[e.code]; if (m) { e.preventDefault(); if (state === 'run') act1(m); else if (!$('sStart').hidden && m === 'U') startRun(); } if (e.code === 'Escape' || e.code === 'KeyP') state === 'run' ? pause() : resume(); });

/* ---------- update ---------- */
function update(dt) {
  t += dt;
  if (state === 'menu') { dist += 4 * dt; return; }
  if (state === 'over') { inv += dt; if (inv > 1.2) endRun(true); return; }
  if (state !== 'run') return;
  if (!FREE) { if (document.visibilityState === 'visible') BREAK.add(dt); saveT += dt; if (saveT > 3) { saveT = 0; persist(); } const l = playLeft(); $('hClock').textContent = `⏱ ${Math.floor(l / 60)}:${p2(Math.floor(l % 60))}`; $('hClock').classList.toggle('low', l < 60); if (l <= 0) { endRun(false, true); return; } }
  runT += dt; speed = Math.min(32, 14 + runT * 0.1);   // gets faster the longer you run
  for (const k in act) { act[k] -= dt; if (act[k] <= 0) delete act[k]; } drawPups();
  const v = speed * dt; dist += v; $('hDist').textContent = Math.floor(dist);
  // player
  pl.x = lerp(pl.x, pl.lane, Math.min(1, dt * 12)); pl.step += dt * speed * 0.9;
  // the top of any furniture under the runner that they are already above is the floor they land on
  let fl = 0; for (const o of obs) { if (!o.plat || o.smash || Math.abs(pl.x - o.lane) > 0.42) continue; const z = o.wz - dist; if (z > 0.15 || z + o.len < -0.15) continue; if (pl.h >= o.top - 0.3 && o.top < 3) fl = Math.max(fl, o.top); }
  pl.floor = fl;
  if (act.carpet) { pl.h = lerp(pl.h, 2.8, dt * 4); pl.vh = 0; }
  else { pl.vh -= 32 * dt; pl.h += pl.vh * dt; if (pl.h <= fl) { if (pl.vh < -6 && fl > 0) { tone(180, 0.08, 0.06, 'triangle'); } pl.h = fl; pl.vh = 0; } }
  camX = lerp(camX, pl.x * 0.55, Math.min(1, dt * 5)); camH = lerp(camH, Math.min(pl.floor, 1.2) * 0.55 + (act.carpet ? 1 : 0), Math.min(1, dt * 3));
  pl.slide = Math.max(0, pl.slide - dt); inv = Math.max(0, inv - dt); shake = Math.max(0, shake - dt);
  // spawn ahead
  while (nextRow < dist + ZMAX) nextRow += spawnRow(nextRow);
  while (nextSide < dist + ZMAX) { spawnSide(nextSide - dist); nextSide += 5; }
  const owned = PUPS.filter((p) => p.base && pupLv(p.id));
  if (owned.length && dist + ZMAX > nextPup) { const free = [-1, 0, 1][Math.floor(Math.random() * 3)]; items.push({ k: 'pup', id: owned[Math.floor(Math.random() * owned.length)].id, lane: free, wz: nextPup, h: 0.4 }); nextPup += rnd(160, 260); }
  if (act.carpet) for (const l of [-1, 0, 1]) if (Math.random() < dt * 3) items.push({ k: 'star', lane: l, wz: dist + ZMAX * 0.6, h: 2.8 });
  // collisions with obstacles
  const near = Math.round(pl.x);
  for (const o of obs) {
    if (o.hit) continue; const z = o.wz - dist;
    if (z > 0.3 || z + (o.len || 0.4) < -0.3 || Math.abs(pl.x - o.lane) > 0.42) continue;
    const under = o.under && pl.slide > 0 && pl.h < 0.25;              // slid underneath a table or a banner
    const clear = under || (o.k === 'banner' ? pl.h > 2.6 : pl.h >= o.top - 0.3);
    if (clear) continue;
    o.hit = 1;
    if (act.shield || act.carpet) { o.smash = 1; tone(220, 0.2, 0.12, 'square', 0.5); burst(lx(o.lane, 0.5), gy(0.5) - UNIT() * 0.6, '#ffe07a'); continue; }
    if (inv > 0) continue;
    hearts--; inv = 1.6; shake = 0.4; thud(); drawHearts(); burst(lx(pl.x, 0), gy(0) - UNIT() * (pl.h + 0.6), '#ffffff');
    if (o.plat && o.len > 1) pl.lane = pl.lane === near ? (near === 1 ? 0 : near === -1 ? 0 : (Math.random() < 0.5 ? -1 : 1)) : pl.lane;   // bounced to a free lane
    if (hearts <= 0) { state = 'over'; inv = 0; tone(300, 0.9, 0.15, 'triangle', 0.3); return; }
  }
  // stars and power-ups
  for (const it of items) {
    if (it.got) continue; const z = it.wz - dist;
    if (act.magnet && it.k === 'star' && z < 14 && z > -1) { it.lane = lerp(it.lane, pl.x, dt * 6); it.h = lerp(it.h, pl.h + 0.5, dt * 6); it.wz -= dt * 6; }
    if (Math.abs(z) < 0.7 && Math.abs(it.lane - pl.x) < 0.45 && Math.abs(it.h - (pl.h + 0.5)) < 1.2) {
      it.got = 1;
      if (it.k === 'pup') { const p = PUPS.find((q) => q.id === it.id); act[it.id] = pupDur(p); tone(520, 0.2, 0.1, 'triangle', 2); setTimeout(() => tone(780, 0.4, 0.08, 'sine', 1.5), 120); floats.push({ x: W / 2, y: H * 0.42, life: 1.4, s: p.icon + ' ' + p.name + '!' }); continue; }
      const n = act.double ? 2 : 1; stars += n; $('hStars').textContent = stars; chime();
    }
  }
  obs = obs.filter((o) => o.wz + (o.len || 0) - dist > -3); items = items.filter((i) => !i.got && i.wz - dist > -2); side = side.filter((s) => s.wz - dist > -3);
  for (const p of parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; } parts = parts.filter((p) => p.life > 0);
  for (const f of floats) { f.life -= dt; f.y -= 30 * dt; } floats = floats.filter((f) => f.life > 0);
  const P0 = placeAt(dist); if (P0.id !== lastPlace) { lastPlace = P0.id; $('placeName').textContent = P0.name; $('placeSub').textContent = P0.sub; const el = $('place'); el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2800); }
}
function burst(x, y, col) { for (let i = 0; i < 14; i++) parts.push({ x, y, vx: rnd(-220, 220), vy: rnd(-320, -60), life: 0.7, c: col }); }
function drawHearts() { $('hHearts').textContent = '❤️'.repeat(Math.max(0, hearts)) || '💔'; }
let pupSig = '';
function drawPups() { const sig = Object.entries(act).map(([k, v]) => k + Math.ceil(v)).join(); if (sig === pupSig) return; pupSig = sig; $('hPups').innerHTML = Object.entries(act).map(([k, v]) => `<span class="pill pu">${PUPS.find((p) => p.id === k).icon}<b>${Math.ceil(v)}</b></span>`).join(''); }

/* ---------- drawing ---------- */
const SCHOOL = new Image(); SCHOOL.src = 'school-bg.jpg';
function drawWorld() {
  const B = blend(dist), A = B.a, C = B.b, u = B.t, night = lerp(A.night, C.night, u);
  const g = ctx.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, mix(A.sky[0], C.sky[0], u)); g.addColorStop(1, mix(A.sky[1], C.sky[1], u)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ + 2);
  if (night > 0.3) { ctx.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { ctx.globalAlpha = night * (0.4 + 0.6 * Math.abs(Math.sin(t + i))); ctx.fillRect(hash(i) * W, hash(i + 9) * HZ * 0.9, 1.6, 1.6); } ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff4d0'; ctx.beginPath(); ctx.arc(W * 0.8, HZ * 0.35, 22, 0, 7); ctx.fill(); ctx.fillStyle = mix(A.sky[0], C.sky[0], u); ctx.beginPath(); ctx.arc(W * 0.8 + 10, HZ * 0.32, 20, 0, 7); ctx.fill(); }
  else { const sg = ctx.createRadialGradient(W * 0.78, HZ * 0.55, 0, W * 0.78, HZ * 0.55, 120); sg.addColorStop(0, 'rgba(255,245,200,.95)'); sg.addColorStop(0.25, 'rgba(255,230,170,.5)'); sg.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = sg; ctx.fillRect(W * 0.78 - 120, HZ * 0.55 - 120, 240, 240); }
  // our school: Noor Ul Islam Primary School on the horizon, tinted to suit each place and darker at night
  if (SCHOOL.complete && SCHOOL.naturalWidth) {
    const sc = Math.max(W / SCHOOL.naturalWidth, (HZ + 4) / SCHOOL.naturalHeight), iw = SCHOOL.naturalWidth * sc, ih = SCHOOL.naturalHeight * sc;
    ctx.drawImage(SCHOOL, (W - iw) / 2, HZ + 4 - ih, iw, ih);
    const tg = ctx.createLinearGradient(0, 0, 0, HZ); tg.addColorStop(0, mix(A.sky[0], C.sky[0], u)); tg.addColorStop(1, mix(A.sky[1], C.sky[1], u));
    ctx.globalAlpha = 0.22; ctx.fillStyle = tg; ctx.fillRect(0, 0, W, HZ + 4); ctx.globalAlpha = 1;
    if (night > 0) { ctx.fillStyle = `rgba(10,14,45,${0.55 * night})`; ctx.fillRect(0, 0, W, HZ + 4); }
  } else {
  ctx.fillStyle = shade(mix(A.sky[1], C.sky[1], u), 0.78);
  for (let i = 0; i < 14; i++) { const x = ((i * 97 - dist * 0.5) % (W + 200) + W + 200) % (W + 200) - 100, h = 20 + hash(i) * 40; ctx.fillRect(x, HZ - h, 50 + hash(i + 3) * 40, h); if (hash(i + 5) < 0.4) { ctx.beginPath(); ctx.arc(x + 30, HZ - h, 18, Math.PI, 0); ctx.fill(); } if (hash(i + 7) < 0.25) ctx.fillRect(x + 70, HZ - h - 40, 7, h + 40); }
  }
  // ground and road
  ctx.fillStyle = mix(A.side, C.side, u); ctx.fillRect(0, HZ, W, H - HZ);
  const rw = 1.62, road = mix(A.road, C.road, u);
  ctx.fillStyle = road; ctx.beginPath(); ctx.moveTo(lx(-rw, ZMAX), gy(ZMAX)); ctx.lineTo(lx(rw, ZMAX), gy(ZMAX)); ctx.lineTo(lx(rw, -1.5), gy(-1.5)); ctx.lineTo(lx(-rw, -1.5), gy(-1.5)); ctx.fill();
  // paving stripes that move towards you
  ctx.fillStyle = 'rgba(0,0,0,.06)'; for (let z = -((dist) % 4); z < ZMAX; z += 4) { const z2 = z + 2; ctx.beginPath(); ctx.moveTo(lx(-rw, z), gy(z)); ctx.lineTo(lx(rw, z), gy(z)); ctx.lineTo(lx(rw, z2), gy(z2)); ctx.lineTo(lx(-rw, z2), gy(z2)); ctx.fill(); }
  ctx.strokeStyle = mix(A.line, C.line, u); ctx.lineWidth = 2;
  for (const l of [-0.5, 0.5]) for (let z = -((dist) % 3); z < ZMAX; z += 3) { const z2 = z + 1.4; ctx.lineWidth = Math.max(1, 5 * P(z)); ctx.beginPath(); ctx.moveTo(lx(l, z), gy(z)); ctx.lineTo(lx(l, z2), gy(z2)); ctx.stroke(); }
  // fog towards the horizon
  const fg = ctx.createLinearGradient(0, HZ, 0, HZ + (YB - HZ) * 0.25); fg.addColorStop(0, mix(A.sky[1], C.sky[1], u)); fg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = fg; ctx.fillRect(0, HZ, W, (YB - HZ) * 0.25);
}
// buildings and trees along both sides
function drawSide(s) {
  const z = s.wz - dist; if (z < -2.5 || z > ZMAX) return; const p = P(z), P0 = placeAt(s.wz), x = lx(s.s * (2.25 + s.v * 0.4), z), y = gy(z), u = UNIT() * p, w = 2.2 * LW * p * 0.55, kind = P0.id;
  const wallC = P0.wall[Math.floor(s.k * P0.wall.length)], awnC = P0.awn[Math.floor(s.v * P0.awn.length)];
  ctx.save(); ctx.translate(x, y);
  if (kind === 'desert' && s.k < 0.55) { palmT(u, s.s); }
  else if (kind === 'snow' && s.k < 0.4) { pineT(u); }
  else if (kind === 'sea' && s.k < 0.3) { palmT(u, s.s); }
  else {
    const h = u * (2.4 + s.v * 1.6); ctx.fillStyle = wallC; ctx.fillRect(-w / 2, -h, w, h);
    ctx.fillStyle = shade(wallC, 0.8); ctx.fillRect(s.s < 0 ? w / 2 - w * 0.12 : -w / 2, -h, w * 0.12, h);
    if (kind === 'snow') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-w * 0.6, -h); ctx.lineTo(0, -h - u * 1.1); ctx.lineTo(w * 0.6, -h); ctx.fill(); }
    else if (kind === 'sea') { ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) ctx.fillRect(-w / 2 + i * w / 4, -h, w / 8, h); ctx.fillStyle = shade(wallC, 0.7); ctx.beginPath(); ctx.moveTo(-w * 0.6, -h); ctx.lineTo(0, -h - u * 0.8); ctx.lineTo(w * 0.6, -h); ctx.fill(); }
    else if (s.v > 0.6 && kind !== 'desert') { ctx.fillStyle = wallC; ctx.beginPath(); ctx.arc(0, -h, w * 0.35, Math.PI, 0); ctx.fill(); }
    if (kind === 'desert') { ctx.fillStyle = awnC; ctx.beginPath(); ctx.moveTo(-w * 0.6, -h * 0.2); ctx.lineTo(0, -h - u * 0.6); ctx.lineTo(w * 0.6, -h * 0.2); ctx.fill(); }
    else { ctx.fillStyle = awnC; ctx.fillRect(-w / 2 - 2, -u * 1.4, w + 4, u * 0.35); ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) ctx.fillRect(-w / 2 + i * w / 5, -u * 1.4, w / 10, u * 0.35); }
    ctx.fillStyle = P0.night ? 'rgba(255,214,120,.85)' : 'rgba(40,30,30,.45)'; ctx.fillRect(-w * 0.25, -u * 1.0, w * 0.5, u * 1.0);
    if (P0.night || kind === 'souk') { for (let i = 0; i < 3; i++) { const lx2 = -w * 0.35 + i * w * 0.35; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx2, -u * 1.4); ctx.lineTo(lx2, -u * 1.2); ctx.stroke(); ctx.fillStyle = ['#ffb347', '#ff6b6b', '#ffd43b'][i]; ctx.beginPath(); ctx.ellipse(lx2, -u * 1.1, u * 0.09, u * 0.13, 0, 0, 7); ctx.fill(); } }
  }
  ctx.restore();
}
function palmT(u, s) { ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = Math.max(2, u * 0.22); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-s * u * 0.4, -u * 1.6, 0, -u * 3.2); ctx.stroke(); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.55; ctx.save(); ctx.translate(0, -u * 3.2); ctx.rotate(a); ctx.fillStyle = i % 2 ? '#2f9e44' : '#40c057'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(u * 0.7, -u * 0.4, u * 1.3, u * 0.2); ctx.quadraticCurveTo(u * 0.6, 0, 0, u * 0.1); ctx.fill(); ctx.restore(); } }
function pineT(u) { ctx.fillStyle = '#5b3a21'; ctx.fillRect(-u * 0.12, -u * 0.5, u * 0.24, u * 0.5); for (let i = 0; i < 3; i++) { const yb = -u * 0.4 - i * u * 0.8, w = u * (1.1 - i * 0.25); ctx.fillStyle = '#1f6f4a'; ctx.beginPath(); ctx.moveTo(-w, yb); ctx.lineTo(0, yb - u * 1.3); ctx.lineTo(w, yb); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-w * 0.35, yb - u * 0.85); ctx.lineTo(0, yb - u * 1.3); ctx.lineTo(w * 0.35, yb - u * 0.85); ctx.fill(); } }

// obstacles: their look changes with the place, their rule doesn't (barrier = jump, arch = slide, cart / long row = change lane)
function box(l, w, z0, z1, h0, h1, col) {   // a solid block: lane centre l, width w (lanes), from z0 to z1, from height h0 to h1
  if (z1 < -0.9 || z0 > ZMAX) return; z0 = Math.max(z0, -0.9); z1 = Math.min(z1, ZMAX);
  const a = l - w / 2, b = l + w / 2, q = (x, z, h) => pt(x, z, h);
  const poly = (ps, c) => { ctx.fillStyle = c; ctx.beginPath(); ps.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  // the side facing the middle of the view
  if (b < camX) poly([q(b, z0, h0), q(b, z0, h1), q(b, z1, h1), q(b, z1, h0)], shade(col, 0.72));
  else if (a > camX) poly([q(a, z0, h0), q(a, z0, h1), q(a, z1, h1), q(a, z1, h0)], shade(col, 0.72));
  poly([q(a, z0, h1), q(b, z0, h1), q(b, z1, h1), q(a, z1, h1)], shade(col, 1.12));   // top
  if (z0 > -0.9) poly([q(a, z0, h0), q(b, z0, h0), q(b, z0, h1), q(a, z0, h1)], col);   // front
}
function legs(l, w, z0, z1, h, col, t2) { const lw = t2 || 0.07, dz = 0.07; for (const x of [l - w / 2 + lw / 2, l + w / 2 - lw / 2]) for (const z of [z1 - dz, z0 + dz]) box(x, lw, z - dz / 2, z + dz / 2, 0, h, col); }
function drawObs(o) {
  const z = o.wz - dist, zEnd = z + (o.len || 0.4); if (zEnd < -1.5 || z > ZMAX) return;
  const l = o.lane; ctx.save(); if (o.smash) ctx.globalAlpha = 0.35;
  const blue = ['#228be6', '#e03131', '#2f9e44', '#f08c00', '#7048e8'][Math.floor(o.v * 5)];
  if (o.k === 'chair') {   // a classroom chair, back rest at the far end
    legs(l, 0.62, z, z + 0.5, 0.55, '#868e96', 0.06); box(l, 0.66, z, z + 0.5, 0.5, 0.6, blue);
    box(l - 0.3, 0.06, z + 0.44, z + 0.5, 0.6, 0.95, '#868e96'); box(l + 0.3, 0.06, z + 0.44, z + 0.5, 0.6, 0.95, '#868e96'); box(l, 0.66, z + 0.42, z + 0.52, 0.72, 0.98, blue);
  } else if (o.k === 'table') {   // a classroom table – slide under it or jump on it
    legs(l, 0.86, z, z + o.len, 0.95, '#3b5bdb', 0.07); box(l, 0.9, z, z + o.len, 0.95, 1.05, '#f1c27d');
    ctx.fillStyle = 'rgba(0,0,0,.18)'; const [x1, y1] = pt(l - 0.4, z + 0.1, 0.96), [x2] = pt(l + 0.4, z + 0.1, 0.96); ctx.fillRect(x1, y1, x2 - x1, 2);
  } else if (o.k === 'bench') {   // a wooden PE bench – step up and run along it
    legs(l, 0.7, z, z + o.len, 0.42, '#5c3d1e', 0.1); box(l, 0.74, z, z + o.len, 0.4, 0.5, '#c08a4f');
  } else if (o.k === 'dinner') {   // a long dinner-hall table
    legs(l, 0.86, z, z + o.len, 0.95, '#495057', 0.08); for (let k = 2.5; k < o.len - 1; k += 3) box(l, 0.08, z + k, z + k + 0.1, 0, 0.95, '#495057');
    box(l, 0.92, z, z + o.len, 0.95, 1.05, '#dee2e6'); box(l, 0.92, z, z + 0.04, 0.95, 1.05, '#adb5bd');
  } else if (o.k === 'stack') {   // a tall stack of chairs – go round it
    for (let i = 0; i < 6; i++) { const h0 = i * 0.42, c = ['#228be6', '#e03131', '#2f9e44', '#f08c00'][(i + Math.floor(o.v * 4)) % 4]; box(l, 0.66, z, z + 0.5, h0 + 0.3, h0 + 0.4, c); box(l, 0.66, z + 0.42, z + 0.52, h0 + 0.4, h0 + 0.7, c); }
    legs(l, 0.62, z, z + 0.5, 0.3, '#868e96', 0.06); box(l - 0.31, 0.04, z, z + 0.04, 0, 2.7, '#868e96'); box(l + 0.31, 0.04, z, z + 0.04, 0, 2.7, '#868e96');
  } else if (o.k === 'hurdle') {   // a PE hurdle
    box(l - 0.42, 0.05, z, z + 0.05, 0, 0.6, '#f8f9fa'); box(l + 0.42, 0.05, z, z + 0.05, 0, 0.6, '#f8f9fa');
    box(l, 0.9, z, z + 0.06, 0.45, 0.6, '#fa5252'); box(l - 0.22, 0.12, z - 0.01, z + 0.07, 0.45, 0.6, '#fff'); box(l + 0.22, 0.12, z - 0.01, z + 0.07, 0.45, 0.6, '#fff');
  } else if (o.k === 'banner') {   // a school banner between two poles – slide under
    box(l - 0.45, 0.06, z, z + 0.06, 0, 2.5, '#495057'); box(l + 0.45, 0.06, z, z + 0.06, 0, 2.5, '#495057');
    box(l, 0.86, z, z + 0.03, 1.2, 2.3, '#2b8a3e'); const [x1, y1] = pt(l - 0.43, z, 2.3), [x2, y2] = pt(l + 0.43, z, 1.2);
    if (z > -0.9) { ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.max(6, Math.round((y2 - y1) * 0.28))}px 'Baloo 2',sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NOOR UL ISLAM', (x1 + x2) / 2, (y1 + y2) / 2 - (y2 - y1) * 0.12); ctx.font = `700 ${Math.max(5, Math.round((y2 - y1) * 0.18))}px 'Baloo 2',sans-serif`; ctx.fillText('Read · Play · Shine', (x1 + x2) / 2, (y1 + y2) / 2 + (y2 - y1) * 0.22); }
    ctx.fillStyle = 'rgba(255,212,59,.9)'; for (let i = 0; i < 6; i++) { const [bx, by] = pt(l - 0.4 + i * 0.16, z, 1.2); ctx.beginPath(); ctx.moveTo(bx - 3, by); ctx.lineTo(bx + 3, by); ctx.lineTo(bx, by + 6); ctx.fill(); }
  }
  ctx.restore();
}
function star5(x, y, r, rot, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill(); ctx.restore(); }
function drawItem(it) {
  const z = it.wz - dist; if (z < -1 || z > ZMAX) return; const p = P(z), x = lx(it.lane, z), y = gy(z) - UNIT() * p * (it.h + 0.5), r = LW * p * 0.13;
  if (it.k === 'pup') { const p2 = PUPS.find((q) => q.id === it.id); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1, r * 0.18); ctx.beginPath(); ctx.arc(x, y, r * 2, 0, 7); ctx.fill(); ctx.stroke(); ctx.font = `${Math.round(r * 2.4)}px system-ui,'Apple Color Emoji','Segoe UI Emoji'`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p2.icon, x, y + r * 0.1); return; }
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, 'rgba(255,215,120,.5)'); g.addColorStop(1, 'rgba(255,215,120,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  star5(x, y, r * (0.75 + 0.25 * Math.abs(Math.sin(t * 4 + it.wz))), t * 2 + it.wz, '#ffe07a');
}
// the runner: the fruit with running legs and swinging arms, seen from behind on the road
function drawPlayer() {
  const p = P(0), x = lx(pl.x, 0), base = gy(0) - UNIT() * pl.floor, R = LW * 0.3, y = gy(0) - UNIT() * pl.h, F = FA.BY[SAVE.fruit] || FA.FRUITS[0];
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, base - 2, R * (0.9 - Math.min(0.5, pl.h * 0.12)), R * 0.22, 0, 0, 7); ctx.fill();
  if (act.carpet) { ctx.save(); ctx.translate(x, y + R * 0.1); const wv = Math.sin(t * 8) * R * 0.08; ctx.fillStyle = '#c92a2a'; ctx.beginPath(); ctx.moveTo(-R * 1.3, wv); ctx.quadraticCurveTo(0, -R * 0.12 - wv, R * 1.3, wv); ctx.lineTo(R * 1.25, R * 0.28 + wv); ctx.quadraticCurveTo(0, R * 0.15 - wv, -R * 1.25, R * 0.28 + wv); ctx.fill(); ctx.fillStyle = '#ffd43b'; for (let i = -4; i <= 4; i++) ctx.fillRect(i * R * 0.28 - 2, R * 0.05, 4, R * 0.12); ctx.restore(); }
  const sl = pl.slide > 0 && pl.h < 0.1, run = pl.h < 0.05 && !act.carpet && !sl, ph = pl.step * 2.2, bob = run ? Math.abs(Math.sin(ph)) * R * 0.1 : 0;
  ctx.save(); if (inv > 0 && Math.sin(t * 30) > 0) ctx.globalAlpha = 0.4;
  { const lean = clamp((pl.lane - pl.x) * 0.5, -0.35, 0.35); ctx.translate(x, base); ctx.rotate(lean); ctx.translate(-x, -base); }
  ctx.lineCap = 'round'; ctx.strokeStyle = F.d; ctx.lineWidth = R * 0.14;
  const hip = y - R * 0.55 - bob;
  if (sl) { // sliding: legs out in front, low
    ctx.beginPath(); ctx.moveTo(x - R * 0.2, y - R * 0.3); ctx.lineTo(x - R * 0.55, y - R * 0.05); ctx.moveTo(x + R * 0.2, y - R * 0.3); ctx.lineTo(x + R * 0.55, y - R * 0.05); ctx.stroke(); shoe(x - R * 0.6, y - R * 0.02, R); shoe(x + R * 0.6, y - R * 0.02, R);
  } else {
    const a = run ? Math.sin(ph) : 0.6, k1 = run ? 0 : 0.35;
    for (const [sx2, s] of [[-1, a], [1, -a]]) { const fx = x + sx2 * R * 0.28 + s * R * 0.1, fy = y - Math.max(0, s) * R * 0.28 - k1 * R; ctx.beginPath(); ctx.moveTo(x + sx2 * R * 0.22, hip); ctx.lineTo(fx, fy); ctx.stroke(); shoe(fx, fy, R); }
  }
  // arms swing opposite the legs
  const ar = run ? Math.sin(ph) : -0.8, top = (sl ? y - R * 0.7 : hip - R * 0.55);
  for (const [sx2, s] of [[-1, -ar], [1, ar]]) { const hx = x + sx2 * R * 0.95, hy = top + R * 0.25 + s * R * 0.25; ctx.beginPath(); ctx.moveTo(x + sx2 * R * 0.65, top); ctx.quadraticCurveTo(x + sx2 * R * 0.95, top - R * 0.05, hx, hy); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a2a4a'; ctx.lineWidth = R * 0.04; ctx.beginPath(); ctx.arc(hx, hy, R * 0.12, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = F.d; ctx.lineWidth = R * 0.14; }
  if (fruitImg) { const s = R * 2.1, sq = sl ? 0.72 : 1; ctx.drawImage(fruitImg, x - s / 2, (sl ? y - R * 0.2 : hip + R * 0.15) - s * sq, s, s * sq); }
  ctx.restore();
  if (act.shield) { ctx.strokeStyle = `rgba(150,220,255,${act.shield < 1.5 && Math.sin(t * 20) > 0 ? 0.3 : 0.85})`; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(150,220,255,.12)'; ctx.beginPath(); ctx.arc(x, y - R * 0.9, R * 1.45, 0, 7); ctx.fill(); ctx.stroke(); }
  if (act.magnet) { ctx.strokeStyle = 'rgba(255,120,120,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - R * 0.9, R * (1.6 + 0.2 * Math.sin(t * 8)), 0, 7); ctx.stroke(); }
}
function shoe(x, y, R) { ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a2a4a'; ctx.lineWidth = R * 0.04; ctx.beginPath(); ctx.ellipse(x, y, R * 0.17, R * 0.1, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e94d8c'; ctx.fillRect(x - R * 0.15, y - R * 0.02, R * 0.3, R * 0.05); ctx.restore(); }

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000); frame.last = now;
  if (!route.length) route = PLACES.filter((p) => SAVE.own.place.includes(p.id));
  update(dt);
  ctx.save(); if (shake) ctx.translate(Math.sin(t * 60) * 7 * shake, Math.cos(t * 47) * 4 * shake);
  drawWorld();
  // draw from far to near so near things cover far ones
  const under = (o) => o.wz < dist + 0.3 && o.wz + o.len > dist ? dist + 0.31 : o.wz;   // furniture already under the runner is drawn before them
  const list = [...side.map((s) => [s.wz, 0, s]), ...obs.map((o) => [under(o), 1, o]), ...items.map((i) => [i.on ? under(i.on) - 0.001 : i.wz, 2, i])].sort((a, b) => b[0] - a[0]);
  let drewPl = false;
  for (const [wz, k, o] of list) { if (!drewPl && wz - dist < 0.3 && state !== 'menu') { drawPlayer(); drewPl = true; } k === 0 ? drawSide(o) : k === 1 ? drawObs(o) : drawItem(o); }
  if (!drewPl && state !== 'menu') drawPlayer();
  if (state === 'menu') { const R = LW * 0.3; pl.step += 0.12; drawPlayer(); }
  for (const p of parts) { ctx.globalAlpha = clamp(p.life, 0, 1); star5(p.x, p.y, 5, p.x, p.c); } ctx.globalAlpha = 1;
  for (const f of floats) { ctx.globalAlpha = clamp(f.life, 0, 1); ctx.font = `800 ${Math.round(Math.min(34, W / 18))}px 'Baloo 2',sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(60,20,0,.7)'; ctx.strokeText(f.s, f.x, f.y); ctx.fillStyle = '#ffe07a'; ctx.fillText(f.s, f.x, f.y); ctx.globalAlpha = 1; }
  if (inv > 1.3 && state === 'run') { ctx.fillStyle = `rgba(255,60,60,${(inv - 1.3) * 0.6})`; ctx.fillRect(-10, -10, W + 20, H + 20); }
  ctx.restore();
  requestAnimationFrame(frame);
}

/* ---------- shop ---------- */
let tab = 'place';
function openShop() { ['sStart', 'sEnd'].forEach((id) => ($(id).hidden = true)); $('sShop').hidden = false; renderShop(); }
function renderShop() {
  $('shTot').textContent = SAVE.stars; document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  if (tab === 'pup') { $('grid').innerHTML = PUPS.map((p) => { const lv = pupLv(p.id), mx = pupMax(p), max = lv >= mx, cost = p.costs[lv], can = !max && SAVE.stars >= cost;
    return `<button class="it${lv ? ' eq' : ' lock'}${!max && !can ? ' cant' : ''}" data-id="${p.id}"><span class="pi">${p.icon}</span><b>${p.name}</b><small>${p.d}${p.base && lv ? ` · ${pupDur(p)}s` : ''}</small><span class="lv">${Array.from({ length: mx }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><small>${max ? 'Max level' : `${lv ? 'Upgrade' : 'Buy'} ★ ${cost}`}</small></button>`; }).join(''); return; }
  $('grid').innerHTML = PLACES.map((it) => { const has = SAVE.own.place.includes(it.id), can = SAVE.stars >= it.cost; return `<button class="it${has ? ' eq' : ' lock'}${!has && !can ? ' cant' : ''}" data-id="${it.id}"><canvas width="192" height="144" data-prev="${it.id}"></canvas><b>${it.name}</b><small>${has ? 'On your run' : `★ ${it.cost}`}</small></button>`; }).join('');
  document.querySelectorAll('[data-prev]').forEach((c) => { const it = PLACES.find((x) => x.id === c.dataset.prev), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 70); g.addColorStop(0, it.sky[0]); g.addColorStop(1, it.sky[1]); x.fillStyle = g; x.fillRect(0, 0, 192, 70); x.fillStyle = it.side; x.fillRect(0, 70, 192, 74); x.fillStyle = it.road; x.beginPath(); x.moveTo(86, 70); x.lineTo(106, 70); x.lineTo(176, 144); x.lineTo(16, 144); x.fill();
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const sc = 1 - i * 0.28, bx = 96 + s * (40 + 40 * sc), by = 70 + 74 * sc * 0.9; x.fillStyle = it.wall[i % it.wall.length]; x.fillRect(bx - 16 * sc, by - 44 * sc, 32 * sc, 44 * sc); x.fillStyle = it.awn[i % it.awn.length]; x.fillRect(bx - 18 * sc, by - 26 * sc, 36 * sc, 7 * sc); } });
}
$('grid').addEventListener('click', (e) => {
  const b = e.target.closest('[data-id]'); if (!b) return; const id = b.dataset.id, shake2 = () => b.animate?.([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 250);
  if (tab === 'pup') { const p = PUPS.find((q) => q.id === id), lv = pupLv(id); if (lv >= pupMax(p)) return; if (SAVE.stars < p.costs[lv]) return shake2(); SAVE.stars -= p.costs[lv]; SAVE.pup[id] = lv + 1; }
  else { const it = PLACES.find((x) => x.id === id); if (SAVE.own.place.includes(id)) return; if (SAVE.stars < it.cost) return shake2(); SAVE.stars -= it.cost; SAVE.own.place.push(id); route = []; }
  persist(); audioStart(); chime(); renderShop();
});
document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; renderShop(); }));

/* ---------- buttons ---------- */
const home = () => { $('sTime').textContent = FREE ? 'No time limit for you' : (() => { const m = Math.ceil(playLeft() / 60); return `⏱ ${m} minute${m === 1 ? '' : 's'} of break time left`; })(); ['sEnd', 'sShop', 'sPause'].forEach((id) => ($(id).hidden = true)); $('sStart').hidden = false; $('sTot').textContent = SAVE.stars; $('sBest').textContent = SAVE.best.toLocaleString('en-GB'); };
$('bPlay').onclick = startRun; $('bAgain').onclick = startRun; $('bShop').onclick = openShop; $('bShop2').onclick = openShop; $('bShopBack').onclick = home; $('bHome').onclick = home;
$('bPause').onclick = pause; $('bResume').onclick = resume; $('bQuit').onclick = () => { state = 'run'; endRun(false); };
if (FREE) $('hClock').textContent = '⭐ no limit';
$('bSound').onclick = () => { soundOn = !soundOn; try { localStorage.setItem(KEY + '.snd', soundOn ? '1' : '0'); } catch (e) {} $('bSound').textContent = soundOn ? '🔊' : '🔈'; if (soundOn) audioStart(); };
$('bSound').textContent = soundOn ? '🔊' : '🔈';
function lockCheck() {
  const r = readToday(), L = $('sLock'), hideAll = () => ['sStart', 'sEnd', 'sShop', 'sPause'].forEach((id) => ($(id).hidden = true)), show = (ic, h, txt) => { hideAll(); L.hidden = false; $('lkIcon').textContent = ic; $('lkHead').textContent = h; $('lkText').textContent = txt; return true; };
  if (!FREE && !CLS.cid) return show('🏃', 'Fruity Dash is for pupils in a class', 'Join your class in SchoolTilaawah first – your teacher gives you the class code.');
  if (playLeft() <= 0) { ['sStart', 'sEnd', 'sShop', 'sPause'].forEach((id) => $(id) && ($(id).hidden = true)); L.hidden = false; $('lkIcon').textContent = BREAK.next() ? '⏳' : '🌙'; $('lkHead').textContent = BREAK.next() ? 'Break time is over – back to reading!' : "That's all your break time today"; $('lkText').textContent = BREAK.lockText(); return true; }
  return false;
}
document.querySelectorAll('.toApp').forEach((b) => (b.onclick = () => { persist(); location.href = '../index.html'; }));
addEventListener('pagehide', persist);
$('nashSel').innerHTML = `<option value="shuffle">Shuffle all</option>` + NASHEEDS.map((x, i) => `<option value="${i}">${x.n}</option>`).join('') + `<option value="off">Off</option>`;
$('nashSel').value = SAVE.nm.sel; $('nashVol').value = Math.round(SAVE.nm.vol * 100);
$('nashSel').onchange = (e) => { SAVE.nm.sel = e.target.value; persist(); naPlay(true); };
$('nashVol').oninput = (e) => { SAVE.nm.vol = e.target.value / 100; persist(); naVol(); };
$('bNash').onclick = () => { SAVE.nm.sel = SAVE.nm.sel === 'off' ? 'shuffle' : 'off'; $('nashSel').value = SAVE.nm.sel; persist(); naPlay(true); };
naShow(); home(); lockCheck();
requestAnimationFrame(frame);
}

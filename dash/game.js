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
const DEF = { stars: 0, best: 0, fruit: 'apple', own: { place: ['school', 'souk'] }, pup: {}, runs: 0, scores: [], nm: { sel: 'shuffle', vol: 0.5 } };
let SAVE; try { SAVE = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { SAVE = JSON.parse(JSON.stringify(DEF)); }
SAVE.pup = SAVE.pup || {}; SAVE.nm = Object.assign({ sel: 'shuffle', vol: 0.5 }, SAVE.nm || {});
if (!SAVE.own.place.includes('school')) SAVE.own.place.unshift('school');
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };
// pupils dash as their own Fruitful Deeds fruit; teachers, the Safar Academy class and Ex-Students choose theirs
const CHOOSE = OPT.role === 'teacher' || !!FBS.tch || /ex[\s-]*(students?|pupils?)/i.test(CLS.cname || '') || /safar\s*academy/i.test(CLS.cname || '');
SAVE.fruit = CHOOSE ? (SAVE.pick || CLS.fruit || 'apple') : (CLS.fruit || 'apple');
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
function fruitPicker() { const el = document.getElementById('fPick'); if (!el) return; el.hidden = !CHOOSE; if (!CHOOSE) return;
  el.innerHTML = '<p class="small" style="margin:10px 0 4px">Choose your fruit</p><div class="fpRow">' + FA.FRUITS.map((f) => `<button class="fp${f.k === SAVE.fruit ? ' on' : ''}" data-k="${f.k}" aria-label="${f.n}" title="${f.n}">${FA.fruit(f.k)}</button>`).join('') + '</div>';
  el.querySelectorAll('.fp').forEach((b) => (b.onclick = () => { SAVE.pick = SAVE.fruit = b.dataset.k; persist(); loadFruit(SAVE.fruit); fruitPicker(); })); }
fruitPicker();

/* ---------- places and power-ups (bought with stars) ---------- */
const PLACES = [
  { id: 'school', name: 'Our School', sub: 'Noor Ul Islam Primary School playground', cost: 0, sky: ['#8fc1ee', '#e8f1fb'], road: '#4b4e54', side: '#3e4146', line: '#f1f3f5', night: 0, wall: ['#b8a06a', '#a99061'], awn: ['#1971c2', '#2b8a3e'], tex: 1 },
  { id: 'souk', name: 'Old City Souk', sub: 'market stalls and lanterns', cost: 0, sky: ['#5b8fd9', '#ffd9a8'], road: '#c9a173', side: '#a8794a', line: '#f3e2c4', night: 0, wall: ['#e8c99a', '#d9a86c', '#f1dcb8'], awn: ['#d9480f', '#2b8a3e', '#1971c2', '#e64980'] },
  { id: 'desert', name: 'Desert Road', sub: 'camels and tents', cost: 150, sky: ['#ff9a5a', '#ffe0a8'], road: '#9c7a5a', side: '#e8b46a', line: '#ffe8b0', night: 0, wall: ['#d99a5a'], awn: ['#c2410c'] },
  { id: 'snow', name: 'Snowy Village', sub: 'sleds and snow banks', cost: 300, sky: ['#7aa6e6', '#e8f1ff'], road: '#a9b8cf', side: '#f4f8ff', line: '#ffffff', night: 0, wall: ['#b5651d', '#8d4b16', '#c97b3a'], awn: ['#ffffff'] },
  { id: 'night', name: 'Night Market', sub: 'lanterns glowing after dark', cost: 500, sky: ['#0c1033', '#3c2f73'], road: '#3b3352', side: '#262040', line: '#ffcf6b', night: 1, wall: ['#4a3a6a', '#3b2d58', '#5a4680'], awn: ['#ffb347', '#ff6b6b', '#ffd43b', '#69db7c'] },
  { id: 'sea', name: 'Seaside Promenade', sub: 'beach huts and ice cream', cost: 700, sky: ['#4dabf7', '#d0ebff'], road: '#d8c3a5', side: '#f3d9a4', line: '#ffffff', night: 0, wall: ['#ff8787', '#74c0fc', '#ffd43b', '#8ce99a'], awn: ['#ffffff'] }
];
const PUPS = [
  { id: 'magnet', name: 'Star magnet', icon: '🧲', base: 8, per: 3, costs: [150, 300, 500], d: 'Pulls stars from every lane' },
  { id: 'jet', name: 'Jetpack', icon: '🚀', base: 6, per: 2, costs: [150, 300, 500], free: 1, d: 'Found on the path: fly high until the fuel runs out. Upgrades give more fuel' },
  { id: 'carpet', name: 'Magic carpet', icon: '🧞', base: 6, per: 2, costs: [250, 450, 700], d: 'Fly high above everything, collecting stars' },
  { id: 'spring', name: 'Spring shoes', icon: '👟', base: 8, per: 3, costs: [180, 360, 600], d: 'Jump right over the tall stacks of chairs' },
  { id: 'double', name: 'Double stars', icon: '✨', base: 8, per: 3, costs: [200, 380, 600], d: 'Every star counts twice' },
  { id: 'shield', name: 'Shield', icon: '🛡️', base: 6, per: 2, costs: [120, 240, 400], d: 'Crash through anything without losing a heart' },
  { id: 'heart', name: 'Extra heart', icon: '❤️', costs: [300, 600], d: 'Start every run with one more heart', max: 2 }
];
const pupLv = (id) => SAVE.pup[id] || 0, pupDur = (p) => p.base + p.per * Math.max(0, pupLv(p.id) - (p.free ? 0 : 1)), pupMax = (p) => p.max || 3;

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
let camX = 0, camH = 0; const FLY = () => act.carpet || act.jet; const jetH = () => (roofB > dist && roofA - dist < 40 ? 5.7 : 3.2); let jetMax = 1, nextJet = 0;
// the path's bends (in lanes) and hills (in units of height) along the way: straight at the start, then winding
const ENV = (w) => clamp((w - 40) / 120, 0, 1);
const CURV = (w) => ENV(w) * (8 * Math.sin(w / 62) + 3.5 * Math.sin(w / 26 + 1.3));
const HILL = (w) => ENV(w) * (5 * Math.sin(w / 70 + 0.7) + 2 * Math.sin(w / 31));
const rel = (F, z) => { const d = dist, s0 = F(d), sl = (F(d + 0.5) - F(d - 0.5)); return F(d + z) - s0 - z * sl; };   // as seen from the runner, who always faces along the path   // the camera follows the runner across the lanes and climbs a little when they run along a table
const gy = (z) => HZ + (YB - HZ + camH * UNIT()) * P(z) - UNIT() * P(z) * rel(HILL, z), lx = (l, z) => W / 2 + (l - camX + rel(CURV, z)) * LW * P(z);
const pt = (l, z, h) => { const zz = Math.max(z, -0.9), p = P(zz); return [lx(l, zz), gy(zz) - UNIT() * p * h]; };

/* ---------- state ---------- */
let mode = 'c', aT = 0;   // Classic = run until your hearts are gone · Arcade = 90 seconds, faster, a crash costs 5 seconds instead of a heart
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function arcHud() { const e = $('hArc'); e.hidden = mode !== 'a'; e.textContent = '⏱ ' + mmss(Math.max(0, aT)); e.classList.toggle('low', aT < 15); $('hHearts').hidden = mode === 'a'; }
let saveT = 0, state = 'menu', t = 0, dist = 0, speed = 12, runT = 0, stars = 0, hearts = 3, inv = 0, shake = 0;
let pl = { lane: 0, x: 0, h: 0, vh: 0, slide: 0, step: 0, floor: 0 }, obs = [], items = [], side = [], parts = [], floats = [], act = {};
let nextRow = 0, nextSide = 0, nextPup = 0, route = [], lastPlace = '';
const LEG = 450;   // distance spent in each place
const placeAt = (d) => { const n = route.length || 1, i = Math.floor(d / LEG); return route[((i % n) + n) % n] || PLACES[0]; };
const blend = (d) => { const n = route.length || 1, i = Math.floor(d / LEG), u = (d - i * LEG) / LEG, a = route[((i % n) + n) % n] || PLACES[0], b = route[(((i + 1) % n) + n) % n] || PLACES[0]; return { a, b, t: clamp((u - 0.9) / 0.1, 0, 1) }; };

function startRun(m) {
  if (lockCheck()) return; BREAK.play('dash'); mode = m === 'a' ? 'a' : 'c'; aT = 90;
  route = PLACES.filter((p) => SAVE.own.place.includes(p.id));
  t = 0; dist = 0; speed = 14; runT = 0; stars = 0; hearts = 3 + pupLv('heart'); inv = 0; shake = 0; act = {};
  pl = { lane: 0, x: 0, h: 0, vh: 0, slide: 0, step: 0, floor: 0 }; camX = 0; camH = 0; obs = []; items = []; side = []; parts = []; floats = []; lastPlace = '';
  nextRow = 22; nextSide = 0; nextPup = 120; nextJet = rnd(140, 220); roofA = -1; roofB = -1;
  for (let z = 0; z < ZMAX; z += 5) spawnSide(z);
  state = 'run'; ['sStart', 'sEnd', 'sShop', 'sPause'].forEach((id) => ($(id).hidden = true));
  $('hud').hidden = false; $('hint').hidden = false; $('hint').style.opacity = 1; setTimeout(() => ($('hint').style.opacity = 0), 4500);
  if (mode === 'a') speed = 18;
  drawHearts(); drawPups(); arcHud(); audioStart(); AC?.resume?.();
}
const score = () => Math.floor(dist) + stars * 5;
function endRun(caught, timeUp, arcEnd) {
  if (state !== 'run' && state !== 'over') return;
  state = 'menu'; const sc = score(), BK = mode === 'a' ? 'bestA' : 'best', SK = mode === 'a' ? 'scoresA' : 'scores', isBest = sc > (SAVE[BK] || 0);
  SAVE.stars += stars; SAVE[BK] = Math.max(SAVE[BK] || 0, sc); SAVE.runs++;
  if (sc > 0) SAVE[SK] = [...(SAVE[SK] || []), { s: sc, d: Date.now() }].sort((a, b) => b.s - a.s).slice(0, 5);
  persist();
  $('hud').hidden = true; $('hint').hidden = true; $('place').classList.remove('on');
  $('eHead').textContent = timeUp ? "Time's up for today!" : arcEnd ? "⚡ Arcade over – time's up!" : caught ? 'Out of hearts!' : 'Run finished';
  $('eScore').textContent = sc.toLocaleString('en-GB');
  $('eInfo').textContent = `${Math.floor(dist)} m · ★ ${stars}` + (isBest && sc ? ' · 🏆 New high score!' : ` · best ${(SAVE[BK] || 0).toLocaleString('en-GB')}`);
  $('eTopH').textContent = `Your top ${mode === 'a' ? 'Arcade' : 'Classic'} runs – your best ever stays in the class league`; $('eTop').innerHTML = (SAVE[SK] || []).map((r, i) => `<li><span>${['🥇', '🥈', '🥉', '4', '5'][i]}</span><b>${r.s.toLocaleString('en-GB')}</b><small>${new Date(r.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></li>`).join('');
  $('sEnd').hidden = false; lockCheck();
}
function pause() { if (state !== 'run') return; state = 'paused'; $('sPause').hidden = false; }
function resume() { if (state !== 'paused') return; state = 'run'; $('sPause').hidden = true; frame.last = performance.now(); }

/* ---------- spawning: school furniture – jump over it, run along the top of it, or slide under it ---------- */
// top: height of the top you can land on · under: you can slide underneath · plat: you can land and run on it
const FURN = {
  chair: { top: 0.95, len: 0.55, plat: 1 }, table: { top: 1.05, len: 1.5, plat: 1, under: 1 }, bench: { top: 0.5, len: 3.2, plat: 1 },
  dinner: { top: 1.05, len: 11, plat: 1 }, teacher: { top: 1.95, len: 0.45 }, kid: { top: 1.5, len: 0.4 }, bin: { top: 1.3, len: 0.6 }, pot: { top: 0.75, len: 0.45 }, rpot: { top: 5.35, len: 0.45 }, roof: { top: 4.6, len: 60, plat: 1 }, ustaadh: { top: 1.95, len: 0.45 }, ball: { top: 0, len: 0.6 }, stack: { top: 2.7, len: 0.6, plat: 1 }, banner: { top: 99, len: 0.3, under: 1, bar: 1.15 }, hurdle: { top: 0.6, len: 0.25 }
};
let roofA = -1, roofB = -1;
function makeRoof(dur) {
  const z0 = dist + 18, L = Math.max(60, dur * speed + 40); roofA = z0; roofB = z0 + L;
  obs = obs.filter((o) => o.mv || o.wz + o.len < z0 - 1 || o.wz > roofB + 1); items = items.filter((i) => i.k === 'pup' || i.wz < z0 - 1 || i.wz > roofB + 1);
  const R0 = put('roof', 0, z0, L); R0.hw = 1.95;
  for (let z = z0 + 8; z < roofB - 4; z += rnd(5, 9)) { const ls = [-1, 0, 1].sort(() => Math.random() - 0.5), n = Math.random() < 0.4 ? 2 : 1; for (let i = 0; i < n; i++) { const o = put('rpot', ls[i], z); o.base = 4.6; o.on = R0; o.look = Math.floor(Math.random() * 4); } for (let i = 0; i < 3; i++) items.push({ k: 'star', lane: ls[2], wz: z - 1 + i * 1.3, h: 4.65, on: R0 }); }
  if (nextRow < roofB + 6) nextRow = roofB + 6;
}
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
  const kidP = clamp(0.2 + dist / 1400, 0.2, 0.75);   // more and more pupils come towards you the further you run
  if (dist > 40 && r < 0.45 + kidP * 0.35) {   // oncoming: teachers walking towards you and bouncing balls – change lane (or time a jump over a ball)
    const n = Math.random() < (dist < 200 ? 0.45 : 0.7) ? 2 : 1;
    for (let i = 0; i < n; i++) { const k = Math.random() < kidP ? 'kid' : ['ball', 'ball', 'bin', 'bin', 'teacher', 'ustaadh'][Math.floor(Math.random() * 6)]; const o = put(k, lanes[i], wz + ZMAX * 0.35 + i * rnd(3, 8));
      o.mv = k === 'ball' ? rnd(5, 8) : k === 'bin' ? rnd(4, 6) : k === 'kid' ? rnd(2, 4.5) : rnd(2.5, 4); o.ph = Math.random() * 6; o.look = Math.floor(Math.random() * 4);
      if (k === 'kid' && Math.random() < kidP * 0.8) { const o2 = put('kid', lanes[i], o.wz + rnd(1.6, 3)); o2.mv = o.mv; o2.ph = o.ph + 1.5; o2.look = Math.floor(Math.random() * 4); } }   // pupils often walk in pairs
    starLine(lanes[2], wz, 8, 0);
    return 18;
  }
  const n = Math.random() < (dist < 80 ? 0.35 : 0.55) ? 2 : 1;
  const pool = dist < 60 ? ['chair', 'table', 'hurdle', 'pot'] : ['chair', 'table', 'hurdle', 'banner', 'stack', 'table', 'pot'];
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
  else if (dir === 'U' && !FLY() && pl.h <= pl.floor + 0.02) { pl.vh = act.spring ? 13 : 9.5; pl.slide = 0; jumpSnd(); }
  else if (dir === 'D' && !FLY()) { if (pl.h > pl.floor + 0.05) pl.vh = -16; pl.slide = 0.75; slideSnd(); }
};
addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('button,select,input,label')) return; down = true; swiped = false; sx = e.clientX; sy = e.clientY; });
addEventListener('pointermove', (e) => { if (!down || swiped) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.hypot(dx, dy) < 28) return; swiped = true; act1(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'L' : 'R') : (dy < 0 ? 'U' : 'D')); });
addEventListener('pointerup', (e) => { if (down && !swiped && state === 'run' && e.target === cv) act1('U'); down = false; });   // a plain tap jumps
addEventListener('keydown', (e) => { const m = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', Space: 'U', ArrowDown: 'D', KeyS: 'D' }[e.code]; if (m) { e.preventDefault(); if (state === 'run') act1(m); else if (!$('sStart').hidden && m === 'U') startRun(); } if (e.code === 'Escape' || e.code === 'KeyP') state === 'run' ? pause() : resume(); });

/* ---------- update ---------- */
function update(dt) {
  if (mode === 'a' && state === 'run') { const was = Math.floor(aT); aT -= dt; if (Math.floor(aT) !== was) arcHud(); if (aT <= 0) { aT = 0; arcHud(); endRun(false, false, true); return; } }
  t += dt;
  if (state === 'menu') { dist += 4 * dt; return; }
  if (state === 'over') { inv += dt; if (inv > 1.2) endRun(true); return; }
  if (state !== 'run') return;
  if (!FREE) { if (document.visibilityState === 'visible') BREAK.add(dt); saveT += dt; if (saveT > 3) { saveT = 0; persist(); } const l = playLeft(); $('hClock').textContent = `⏱ ${Math.floor(l / 60)}:${p2(Math.floor(l % 60))}`; $('hClock').classList.toggle('low', l < 60); if (l <= 0) { endRun(false, true); return; } }
  runT += dt; speed = mode === 'a' ? Math.min(36, 18 + runT * 0.15) : Math.min(32, 14 + runT * 0.1);   // gets faster the longer you run
  for (const k in act) { act[k] -= dt; if (act[k] <= 0) delete act[k]; } drawPups();
  const v = speed * dt; dist += v; $('hDist').textContent = Math.floor(dist);
  // player
  pl.x = lerp(pl.x, pl.lane, Math.min(1, dt * 12)); pl.step += dt * speed * 0.9;
  // the top of any furniture under the runner that they are already above is the floor they land on
  let fl = 0; for (const o of obs) { if (!o.plat || o.smash || Math.abs(pl.x - o.lane) > (o.hw || 0.42)) continue; const z = o.wz - dist; if (z > 0.15 || z + o.len < -0.15) continue; if (pl.h >= o.top - 0.3 && (o.top < 3 || o.k === 'roof')) fl = Math.max(fl, o.top); }
  if (pl.floor >= 4 && fl < 1) { inv = Math.max(inv, 1.4); floats.push({ x: W / 2, y: H * 0.4, life: 1, s: 'Wheee!' }); }   // jumping down off the roof is safe
  pl.floor = fl;
  if (FLY()) { const end = act.jet && !act.carpet && act.jet < 0.9; if (end) { pl.vh -= 18 * dt; pl.h = Math.max(pl.floor, pl.h + pl.vh * dt); } else { pl.h = lerp(pl.h, act.jet ? jetH() : 2.8, dt * 5); pl.vh = 0; } if (act.jet && act.jet < dt * 1.5) inv = Math.max(inv, 1.2); }
  else { pl.vh -= 32 * dt; pl.h += pl.vh * dt; if (pl.h <= fl) { if (pl.vh < -6 && fl > 0) { tone(180, 0.08, 0.06, 'triangle'); } pl.h = fl; pl.vh = 0; } }
  camX = lerp(camX, pl.x * 0.55, Math.min(1, dt * 5)); camH = lerp(camH, FLY() || pl.floor >= 4 ? Math.max(0, pl.h * 0.8 - 0.4) : Math.min(pl.floor, 1.2) * 0.55, Math.min(1, dt * 3));   // the camera rises with you onto the roof
  pl.slide = Math.max(0, pl.slide - dt); inv = Math.max(0, inv - dt); shake = Math.max(0, shake - dt);
  // spawn ahead
  while (nextRow < dist + ZMAX) { if (nextRow > roofA - 2 && nextRow < roofB + 6) { nextRow = roofB + 6; continue; } nextRow += spawnRow(nextRow); }
  while (nextSide < dist + ZMAX) { spawnSide(nextSide - dist); nextSide += 5; }
  const owned = PUPS.filter((p) => p.base && pupLv(p.id));
  if (owned.length && dist + ZMAX > nextPup) { const free = [-1, 0, 1][Math.floor(Math.random() * 3)]; items.push({ k: 'pup', id: owned[Math.floor(Math.random() * owned.length)].id, lane: free, wz: nextPup, h: 0.4 }); nextPup += rnd(160, 260); }
  if (dist + ZMAX > nextJet) { items.push({ k: 'pup', id: 'jet', lane: [-1, 0, 1][Math.floor(Math.random() * 3)], wz: nextJet, h: 0.4 }); nextJet += rnd(320, 520); }
  if (FLY() && !(act.jet && act.jet < 1.2 && !act.carpet)) for (const l of [-1, 0, 1]) if (Math.random() < dt * 3) items.push({ k: 'star', lane: l, wz: dist + ZMAX * 0.6, h: act.jet ? jetH() : 2.8 });
  for (const o of obs) if (o.mv) { o.wz -= o.mv * dt; o.ph += dt * (o.k === 'ball' ? 5.5 : speed * 0.45); }
  // collisions with obstacles
  const near = Math.round(pl.x);
  for (const o of obs) {
    if (o.hit) continue; const z = o.wz - dist;
    if (z > 0.3 || z + (o.len || 0.4) < -0.3 || Math.abs(pl.x - o.lane) > 0.42) continue;
    const under = o.under && pl.slide > 0 && pl.h < 0.25;              // slid underneath a table or a banner
    if (o.k === 'rpot' && (pl.h < 4.3 || pl.h >= o.top - 0.3)) continue;
    const bh = o.k === 'ball' ? ballH(o) : 0, body = pl.slide > 0 && pl.h < 0.25 ? 0.55 : 1.45;
    const clear = o.k === 'ball' ? (pl.h > bh + 0.62 || pl.h + body < bh + 0.08) : under || (o.k === 'banner' ? pl.h > 2.6 : pl.h >= o.top - 0.3);
    if (clear) continue;
    o.hit = 1;
    if (o.k === 'roof') { if (FLY()) { pl.h = Math.max(pl.h, o.top); continue; } }
    if (act.shield || FLY()) { o.smash = 1; tone(220, 0.2, 0.12, 'square', 0.5); burst(lx(o.lane, 0.5), gy(0.5) - UNIT() * 0.6, '#ffe07a'); continue; }
    if (inv > 0) continue;
    if (mode === 'a') { aT = Math.max(0, aT - 5); arcHud(); floats.push({ x: W / 2, y: H * 0.4, life: 1, s: '−5 seconds' }); } else hearts--; inv = 1.6; shake = 0.4; thud(); drawHearts(); burst(lx(pl.x, 0), gy(0) - UNIT() * (pl.h + 0.6), '#ffffff');
    if (o.plat && o.len > 1) pl.lane = pl.lane === near ? (near === 1 ? 0 : near === -1 ? 0 : (Math.random() < 0.5 ? -1 : 1)) : pl.lane;   // bounced to a free lane
    if (hearts <= 0) { state = 'over'; inv = 0; tone(300, 0.9, 0.15, 'triangle', 0.3); return; }
  }
  // stars and power-ups
  for (const it of items) {
    if (it.got) continue; const z = it.wz - dist;
    if (act.magnet && it.k === 'star' && z < 14 && z > -1) { it.lane = lerp(it.lane, pl.x, dt * 6); it.h = lerp(it.h, pl.h + 0.5, dt * 6); it.wz -= dt * 6; }
    if (Math.abs(z) < 0.7 && Math.abs(it.lane - pl.x) < 0.45 && Math.abs(it.h - (pl.h + 0.5)) < 1.2) {
      it.got = 1;
      if (it.k === 'pup') { const p = PUPS.find((q) => q.id === it.id); act[it.id] = pupDur(p); if (it.id === 'jet') { jetMax = act.jet; makeRoof(act.jet); tone(90, 0.8, 0.12, 'sawtooth', 2.5); } tone(520, 0.2, 0.1, 'triangle', 2); setTimeout(() => tone(780, 0.4, 0.08, 'sine', 1.5), 120); floats.push({ x: W / 2, y: H * 0.42, life: 1.4, s: p.icon + ' ' + p.name + '!' }); continue; }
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
const SCHOOL = new Image(); SCHOOL.src = 'school-bg.jpg'; let schoolFade = null;
const TEX = {};
function lightTex(c, top, foot) { const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, `rgba(255,245,220,${top})`); g.addColorStop(0.45, 'rgba(0,0,0,0)'); g.addColorStop(0.85, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${foot})`); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); return c; }
function mkTex() {
  const U = 48, mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const bricks = (x, w, h, y0, y1, pal, mortar) => { x.fillStyle = mortar; x.fillRect(0, y0, w, y1 - y0); const bw = 15, bh = 6; for (let y = y0, row = 0; y < y1; y += bh, row++) for (let bx = (row % 2) * -bw / 2; bx < w; bx += bw) { x.fillStyle = pal[Math.floor(R() * pal.length)]; x.fillRect(bx + 1, y + 1, bw - 1.5, bh - 1.5); } };
  const LONDON = ['#b8a06a', '#a99061', '#c4ad7a', '#9c8a62', '#b39a6c', '#a5946c', '#c9b27f', '#8f8470'], RED = ['#a3432b', '#b0503a', '#94402c', '#b9573e'];
  // the school building: yellow London stock brick, red brick bands and arches over white windows, a black drainpipe, a painted blue mural wall
  TEX.school = mk(16 * U, Math.round(4.6 * U), (x, w, h) => {
    bricks(x, w, h, 0, h, LONDON, '#d6ccb4');
    for (const yb of [h * 0.08, h * 0.52]) { for (let y = yb; y < yb + 12; y += 6) for (let bx = 0; bx < w; bx += 15) { x.fillStyle = RED[Math.floor(R() * RED.length)]; x.fillRect(bx + 1, y + 1, 13.5, 4.5); } }
    for (const u of [1, 5, 9]) { const wx = u * U, ww = 1.5 * U, wy = h * 0.6 - 1.9 * U, wh = 1.9 * U;
      x.fillStyle = RED[0]; x.beginPath(); x.ellipse(wx + ww / 2, wy + 4, ww / 2 + 8, 16, 0, Math.PI, 0); x.fill(); for (let i = 0; i < 9; i++) { x.strokeStyle = '#d6ccb4'; x.lineWidth = 1; x.beginPath(); const a = Math.PI + i * Math.PI / 8; x.moveTo(wx + ww / 2 + Math.cos(a) * (ww / 2 - 2), wy + 4 + Math.sin(a) * 8); x.lineTo(wx + ww / 2 + Math.cos(a) * (ww / 2 + 8), wy + 4 + Math.sin(a) * 16); x.stroke(); }
      x.fillStyle = '#f1f3f5'; x.fillRect(wx, wy, ww, wh); const g = x.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#9fb8cc'); g.addColorStop(1, '#5b7489'); x.fillStyle = g; x.fillRect(wx + 5, wy + 5, ww - 10, wh - 10);
      x.fillStyle = '#f1f3f5'; x.fillRect(wx + ww / 2 - 3, wy, 6, wh); x.fillRect(wx, wy + wh * 0.4, ww, 5); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(wx + 8, wy + 8, ww * 0.18, wh * 0.3);
      x.fillStyle = '#bfbab0'; x.fillRect(wx - 6, wy + wh, ww + 12, 7); }
    x.fillStyle = '#1e1f22'; x.fillRect(3.6 * U, 0, 6, h); x.fillRect(12.2 * U, 0, 6, h);   // drainpipes
    const m0 = 12.6 * U, mw = 3.4 * U, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2f6fbf'); g.addColorStop(0.6, '#4aa3e0'); g.addColorStop(1, '#1d4f8f'); x.fillStyle = g; x.fillRect(m0, h * 0.25, mw, h * 0.75);
    x.fillStyle = 'rgba(15,40,90,.55)'; for (let i = 0; i < 4; i++) { const tx = m0 + 20 + i * 38; x.fillRect(tx, h * 0.55, 4, h * 0.3); x.beginPath(); x.arc(tx + 2, h * 0.52, 14, 0, 7); x.fill(); }
    x.fillStyle = '#4a3b2c'; x.fillRect(m0 + mw * 0.62, h * 0.48, 0.7 * U, h * 0.52); x.fillStyle = '#f1f3f5'; x.fillRect(m0 + 18, h * 0.4, 0.9 * U, 0.6 * U);
    x.fillStyle = '#4a4d53'; x.fillRect(0, h - 3, w, 3);
  });
  // the wooden climbing wall with its coloured holds
  lightTex(TEX.school, 0.18, 0.45);
  TEX.climb = mk(16 * U, Math.round(2.6 * U), (x, w, h) => {
    const pine = ['#e2cf9c', '#d6bf86', '#e8d6a8', '#cfb57c'], ph = 15;
    for (let y = 0, i = 0; y < h; y += ph, i++) { x.fillStyle = pine[i % 4]; x.fillRect(0, y, w, ph); x.fillStyle = 'rgba(90,60,20,.35)'; x.fillRect(0, y + ph - 1.5, w, 1.5); for (let k = 0; k < 6; k++) { x.fillStyle = 'rgba(140,100,50,.15)'; x.fillRect(R() * w, y + 2 + R() * 7, 20 + R() * 40, 1); } }
    for (let px = 0; px < w; px += 4 * U) { x.fillStyle = 'rgba(70,45,15,.35)'; x.fillRect(px, 0, 2, h); }
    x.fillStyle = '#e3d5b0'; x.fillRect(0, 0, w, 5);
    const HC = ['#d9302b', '#f2c12e', '#1f6fd1', '#1b9e57', '#2bb3a8'];
    for (let i = 0; i < 90; i++) { const hx = R() * w, hy = 10 + R() * (h - 16), r = 5 + R() * 5; x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(hx + 2, hy + 2, r, r * 0.8, 0, 0, 7); x.fill(); x.fillStyle = HC[Math.floor(R() * HC.length)]; x.beginPath(); x.ellipse(hx, hy, r, r * 0.8, R() * 3, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(hx - r * 0.3, hy - r * 0.3, r * 0.3, 0, 7); x.fill(); }
  });
  // behind the climbing wall: an orange wooden fence and the brick backs of houses
  lightTex(TEX.climb, 0.12, 0.4);
  TEX.back = mk(16 * U, Math.round(5.6 * U), (x, w, h) => {
    bricks(x, w, h, 0, h, LONDON, '#d6ccb4');
    for (let u = 0.8; u < 16; u += 3.1) { const wx = u * U, wy = h * 0.12; x.fillStyle = '#f1f3f5'; x.fillRect(wx, wy, 1.1 * U, 1.3 * U); x.fillStyle = '#7f95a8'; x.fillRect(wx + 4, wy + 4, 1.1 * U - 8, 1.3 * U - 8); x.fillStyle = '#f1f3f5'; x.fillRect(wx + 0.55 * U - 2, wy, 4, 1.3 * U); x.fillStyle = RED[1]; x.fillRect(wx - 4, wy - 8, 1.1 * U + 8, 8); }
    x.fillStyle = '#1e1f22'; x.fillRect(5.2 * U, 0, 5, h); x.fillRect(11.7 * U, 0, 5, h);
    const fy = h - 0.9 * U; x.fillStyle = '#b5653a'; x.fillRect(0, fy, w, 0.9 * U); for (let fx = 0; fx < w; fx += 7) { x.fillStyle = fx % 14 ? '#a65a33' : '#c2713f'; x.fillRect(fx, fy, 6, 0.9 * U); }
    for (let fx = 0; fx < w; fx += 2 * U) { x.fillStyle = '#c9c4b8'; x.fillRect(fx, fy - 6, 10, 0.9 * U + 6); }
  });
  lightTex(TEX.back, 0.1, 0.25);
  TEX.road = mk(256, 512, (x, w, h) => { for (let i = 0; i < 2600; i++) { const v = R(); x.fillStyle = v < 0.5 ? `rgba(0,0,0,${0.1 + R() * 0.15})` : `rgba(255,255,255,${0.05 + R() * 0.1})`; x.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); }
    x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 1.2; for (let i = 0; i < 5; i++) { x.beginPath(); let px = R() * w, py = R() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (R() - 0.5) * 30; py += R() * 18; x.lineTo(px, py); } x.stroke(); }
    for (const [dx, dy] of [[0.72, 0.3], [0.2, 0.78]]) { x.fillStyle = 'rgba(25,25,28,.55)'; x.fillRect(dx * w, dy * h, 34, 22); x.strokeStyle = 'rgba(160,160,165,.35)'; x.strokeRect(dx * w, dy * h, 34, 22); for (let k = 1; k < 6; k++) { x.fillStyle = 'rgba(160,160,165,.25)'; x.fillRect(dx * w + k * 5.6, dy * h + 3, 1.5, 16); } } });
  TEX.cloud = mk(220, 110, (x, w, h) => { for (let i = 0; i < 14; i++) { const cx = 30 + R() * 160, cy = 45 + R() * 35, r = 18 + R() * 26; const g = x.createRadialGradient(cx, cy - r * 0.3, r * 0.1, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.7, 'rgba(250,252,255,.8)'); g.addColorStop(1, 'rgba(235,242,250,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } });
}
// one strip of a textured wall (side s at lane X), from z0 to z1, height Hw
let FOGC = '#ffffff';
const fogA = (z) => clamp((z - 28) / 47, 0, 1) * 0.65;
function wallStrip(tex, X, z0, z1, Hw, shadeA) {
  const n = Math.max(1, Math.ceil((z1 - z0) / (0.22 + Math.max(0, z0) * 0.05)));
  for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n, m = (a + b) / 2;
    const xa = lx(X, a), xb = lx(X, b), ya = gy(a), yb = gy(b), ta = ya - UNIT() * P(a) * Hw, tb = yb - UNIT() * P(b) * Hw;
    const su = (((dist + a) * 48) % tex.width + tex.width) % tex.width, sw = Math.max(1, Math.min(tex.width - su, (b - a) * 48));
    if (Math.abs(xa - xb) < 0.2 || Math.min(xa, xb) > W + 50 || Math.max(xa, xb) < -50) continue;
    // drawn as a slanted slice so the top edge of the wall is a smooth line
    const th = tex.height, k = (xb - xa) / sw, ov = Math.sign(xb - xa) * 0.7 / Math.max(0.01, Math.abs(k));
    ctx.save(); ctx.transform(k, (tb - ta) / sw, 0, (ya - ta) / th, xa, ta);
    ctx.drawImage(tex, su, 0, sw, th, 0, 0, sw + Math.abs(ov), th + 1);
    if (shadeA) { ctx.fillStyle = `rgba(0,0,0,${shadeA})`; ctx.fillRect(0, 0, sw + Math.abs(ov), th + 1); }
    const fa = fogA(m); if (fa > 0.01) { ctx.globalAlpha = fa; ctx.fillStyle = FOGC; ctx.fillRect(0, 0, sw + Math.abs(ov), th + 1); }
    ctx.restore();
  }
}
function drawWorld() {
  const B = blend(dist), A = B.a, C = B.b, u = B.t, night = lerp(A.night, C.night, u);
  const yH = gy(ZMAX), xH = lx(0, ZMAX);
  const g = ctx.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, mix(A.sky[0], C.sky[0], u)); g.addColorStop(1, mix(A.sky[1], C.sky[1], u)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (night > 0.3) { ctx.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { ctx.globalAlpha = night * (0.4 + 0.6 * Math.abs(Math.sin(t + i))); ctx.fillRect(hash(i) * W, hash(i + 9) * HZ * 0.9, 1.6, 1.6); } ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff4d0'; ctx.beginPath(); ctx.arc(W * 0.8, HZ * 0.35, 22, 0, 7); ctx.fill(); ctx.fillStyle = mix(A.sky[0], C.sky[0], u); ctx.beginPath(); ctx.arc(W * 0.8 + 10, HZ * 0.32, 20, 0, 7); ctx.fill(); }
  else { const sg = ctx.createRadialGradient(W * 0.78, HZ * 0.55, 0, W * 0.78, HZ * 0.55, 120); sg.addColorStop(0, 'rgba(255,245,200,.95)'); sg.addColorStop(0.25, 'rgba(255,230,170,.5)'); sg.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = sg; ctx.fillRect(W * 0.78 - 120, HZ * 0.55 - 120, 240, 240); }
  if (!TEX.school) mkTex();
  if (night < 0.5) { const sh2 = xH - W / 2; for (let i = 0; i < 6; i++) { const cw = 120 + hash(i + 40) * 160, x = (((hash(i + 20) * (W + 400) - t * (4 + i) - sh2 * 0.3) % (W + 400)) + W + 400) % (W + 400) - 200, y = yH * (0.08 + hash(i + 30) * 0.5); ctx.globalAlpha = 0.85 - i * 0.06; ctx.drawImage(TEX.cloud, x, y, cw, cw / 2); } ctx.globalAlpha = 1; }
  // far skyline behind the school
  {
  ctx.fillStyle = shade(mix(A.sky[1], C.sky[1], u), 0.78);
  for (let i = 0; i < 14; i++) { const x = ((i * 97 - dist * 0.5) % (W + 200) + W + 200) % (W + 200) - 100, h = 20 + hash(i) * 40; ctx.fillRect(x, yH - h, 50 + hash(i + 3) * 40, h); if (hash(i + 5) < 0.4) { ctx.beginPath(); ctx.arc(x + 30, yH - h, 18, Math.PI, 0); ctx.fill(); } if (hash(i + 7) < 0.25) ctx.fillRect(x + 70, yH - h - 40, 7, h + 40); }
  }
  // our school: Noor Ul Islam Primary School far away at the end of the road, standing on the horizon where the road vanishes
  if (SCHOOL.complete && SCHOOL.naturalWidth) {
    const sw = Math.min(W * 0.95, HZ * 3.6), sh = sw * SCHOOL.naturalHeight / SCHOOL.naturalWidth, sx = xH - sw / 2;
    if (!schoolFade || schoolFade.width !== Math.round(sw * DPR)) {   // soften the edges and the top so it sits in this place's sky
      const c = document.createElement('canvas'); c.width = Math.round(sw * DPR); c.height = Math.round(sh * DPR); const x = c.getContext('2d'); x.drawImage(SCHOOL, 0, 0, c.width, c.height);
      x.globalCompositeOperation = 'destination-in'; const gh = x.createLinearGradient(0, 0, c.width, 0); gh.addColorStop(0, 'rgba(0,0,0,0)'); gh.addColorStop(0.12, '#000'); gh.addColorStop(0.88, '#000'); gh.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gh; x.fillRect(0, 0, c.width, c.height);
      const gv = x.createLinearGradient(0, 0, 0, c.height); gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(0.3, '#000'); gv.addColorStop(1, '#000'); x.fillStyle = gv; x.fillRect(0, 0, c.width, c.height); schoolFade = c;
    }
    ctx.drawImage(schoolFade, sx, yH + 2 - sh, sw, sh);
    ctx.globalAlpha = 0.18; ctx.fillStyle = mix(A.sky[1], C.sky[1], u); ctx.fillRect(sx, yH + 2 - sh, sw, sh); ctx.globalAlpha = 1;   // a little haze: it is far away
    if (night > 0) { ctx.fillStyle = `rgba(10,14,45,${0.5 * night})`; ctx.fillRect(sx, yH + 2 - sh, sw, sh); }
  }
  // the ground, the path and the walls, strip by strip from the horizon towards you (so a hill top hides what is behind it)
  if (!TEX.school) mkTex(); FOGC = mix(A.sky[1], C.sky[1], u);
  const rw = 1.62; let zf = ZMAX;
  while (zf > -1.5) {
    const zn = Math.max(-1.5, zf - (0.35 + Math.max(0, zf) * 0.045)), Pl = placeAt(dist + zn), yF = gy(zf), yN = gy(zn), wn = dist + zn;
    const sideC = Pl.side, roadC = Pl.road;
    if (yN > yF - 0.5) {
      ctx.fillStyle = sideC; ctx.fillRect(0, yF, W, yN - yF + 1);
      ctx.fillStyle = Math.floor(wn / 2) % 2 ? roadC : shade(roadC, 0.94); ctx.beginPath(); ctx.moveTo(lx(-rw, zf), yF); ctx.lineTo(lx(rw, zf), yF); ctx.lineTo(lx(rw, zn), yN); ctx.lineTo(lx(-rw, zn), yN); ctx.fill();
      { const xl = (lx(-rw, zf) + lx(-rw, zn)) / 2, xr = (lx(rw, zf) + lx(rw, zn)) / 2, v = ((wn * 40) % 512 + 512) % 512, dv = Math.max(1, (zf - zn) * 40); if (yN - yF > 0.6) ctx.drawImage(TEX.road, 0, v, 256, Math.min(dv, 512 - v), xl, yF, xr - xl, yN - yF + 0.6); }
      if (Pl.tex) { const gq = (x0, x1, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(lx(x0, zf), yF); ctx.lineTo(lx(x1, zf), yF); ctx.lineTo(lx(x1, zn), yN); ctx.lineTo(lx(x0, zn), yN); ctx.fill(); };
        gq(0.75, 1.95, 'rgba(0,0,0,.2)'); gq(1.55, 1.95, 'rgba(0,0,0,.18)'); gq(-1.95, -1.6, 'rgba(0,0,0,.25)'); }   // the school building's shadow across the playground, and dark corners at the foot of the walls
      if (((wn % 3) + 3) % 3 < 1.4) { ctx.strokeStyle = Pl.line; ctx.lineWidth = Math.max(1, 5 * P(zn)); for (const l of [-0.5, 0.5]) { ctx.beginPath(); ctx.moveTo(lx(l, zf), yF); ctx.lineTo(lx(l, zn), yN); ctx.stroke(); } }
      { const fa = fogA(zf); if (fa > 0.01) { ctx.globalAlpha = fa; ctx.fillStyle = FOGC; ctx.fillRect(0, yF, W, yN - yF + 1); ctx.globalAlpha = 1; } }
      if (Pl.tex && ((wn % 70) + 70) % 70 > 24 && ((wn % 70) + 70) % 70 < 31) {   // a blue hopscotch painted on the playground
        const c0 = Math.floor(((wn % 70) + 70) % 70 - 24); ctx.strokeStyle = '#4c8fe0'; ctx.lineWidth = Math.max(1, 3 * P(zn)); ctx.beginPath(); ctx.moveTo(lx(-1.35, zn), yN); ctx.lineTo(lx(-0.65, zn), yN); ctx.moveTo(lx(-1.35, zf), yF); ctx.lineTo(lx(-1.35, zn), yN); ctx.moveTo(lx(-0.65, zf), yF); ctx.lineTo(lx(-0.65, zn), yN); ctx.stroke(); }
    }
    if (Pl.tex) {   // around the school: the climbing wall on one side, the school building on the other
      wallStrip(TEX.back, -2.7, zn, zf, 5.6, 0.3); wallStrip(TEX.climb, -1.95, zn, zf, 2.6, 0); wallStrip(TEX.school, 1.95, zn, zf, 4.6, 0.06);
      // the roofs on top of the walls: the school's flat grey roof on the right, the houses' red tiled roofs on the left
      const tq = (x0, x1, h, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(lx(x0, zf), gy(zf) - UNIT() * P(zf) * h); ctx.lineTo(lx(x1, zf), gy(zf) - UNIT() * P(zf) * h); ctx.lineTo(lx(x1, zn), gy(zn) - UNIT() * P(zn) * h); ctx.lineTo(lx(x0, zn), gy(zn) - UNIT() * P(zn) * h); ctx.closePath(); ctx.fill(); };
      const band = Math.floor(wn / 2) % 2, fa = fogA(zf);
      tq(1.95, 9, 4.6, band ? '#6c7178' : '#656a71'); tq(1.95, 2.15, 4.62, '#a99061');
      if (((wn % 9) + 9) % 9 < 1.6) tq(3.2, 4.0, 4.62, '#a5d8ff');
      tq(-9, -2.7, 5.6, band ? '#8a4b3a' : '#7d4334');
      if (fa > 0.01) { ctx.globalAlpha = fa; tq(1.95, 9, 4.62, FOGC); tq(-9, -2.7, 5.62, FOGC); ctx.globalAlpha = 1; }
    }
    zf = zn;
  }
}
// buildings and trees along both sides
function drawSide(s) {
  const z = s.wz - dist; if (z < -2.5 || z > ZMAX) return; if (placeAt(s.wz).tex) return; const p = P(z), P0 = placeAt(s.wz), x = lx(s.s * (2.25 + s.v * 0.4), z), y = gy(z), u = UNIT() * p, w = 2.2 * LW * p * 0.55, kind = P0.id;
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
const ballH = (o) => Math.abs(Math.sin(o.ph)) * 1.15;   // a ball bouncing as it rolls towards you
// people and balls, drawn standing up and facing the runner
const SKIN = ['#c68642', '#8d5524', '#e0ac69', '#f1c27d'], HIJ = ['#1864ab', '#5f3dc4', '#2b8a3e', '#c2255c'], ABA = ['#212529', '#343a40', '#1b2a4a', '#3b2f2f'];
function person(o, x, y, u) {   // x, y: the feet on the ground, u: one unit of height on screen
  const st = Math.sin(o.ph), f = o.look, sk = SKIN[f % 4], w = u * 0.62;
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.55, u * 0.08, 0, 0, 7); ctx.fill();
  // walking feet
  ctx.fillStyle = '#212529'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * w * 0.18, -u * 0.03 - Math.max(0, st * s2) * u * 0.08, w * 0.13, u * 0.05, 0, 0, 7); ctx.fill(); }
  if (o.k === 'kid') {
    ctx.scale(0.78, 0.78); const girl = f % 2 === 1, blue = '#1f4fb4';
    if (girl) { ctx.fillStyle = '#1b1e2b'; ctx.beginPath(); ctx.moveTo(-w * 0.36, -u * 0.04); ctx.lineTo(w * 0.36, -u * 0.04); ctx.lineTo(w * 0.3, -u * 0.75); ctx.lineTo(-w * 0.3, -u * 0.75); ctx.fill(); }   // long skirt
    else { ctx.strokeStyle = '#3d424a'; ctx.lineWidth = u * 0.17; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s2 * w * 0.14, -u * 0.75); ctx.lineTo(s2 * w * 0.18 + st * s2 * w * 0.05, -u * 0.08); ctx.stroke(); } }   // grey trousers
    ctx.fillStyle = blue; ctx.beginPath(); ctx.moveTo(-w * 0.38, -u * 0.72); ctx.lineTo(w * 0.38, -u * 0.72); ctx.lineTo(w * 0.34, -u * 1.36); ctx.lineTo(-w * 0.34, -u * 1.36); ctx.fill();   // blue jumper
    for (const s2 of [-1, 1]) { ctx.strokeStyle = blue; ctx.lineWidth = u * 0.15; ctx.beginPath(); ctx.moveTo(s2 * w * 0.33, -u * 1.3); ctx.lineTo(s2 * w * 0.45, -u * (0.8 + 0.08 * st * s2)); ctx.stroke(); ctx.fillStyle = sk; ctx.beginPath(); ctx.arc(s2 * w * 0.46, -u * (0.74 + 0.08 * st * s2), u * 0.065, 0, 7); ctx.fill(); }
    // the tree logo on the jumper
    ctx.fillStyle = '#5b3a1e'; ctx.fillRect(-w * 0.2 - 1, -u * 1.08, 2, u * 0.1); for (const [dx, dy, c] of [[-0.05, -1.16, '#e03131'], [0.05, -1.17, '#fab005'], [0, -1.22, '#40c057'], [-0.08, -1.21, '#4dabf7']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-w * 0.2 + dx * w * 2, u * dy, Math.max(1, u * 0.025), 0, 7); ctx.fill(); }
    if (girl) {   // white hijaab covering the hair and neck
      ctx.fillStyle = '#f8f9fa'; ctx.beginPath(); ctx.ellipse(0, -u * 1.4, w * 0.4, u * 0.17, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -u * 1.64, w * 0.3, u * 0.3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = sk; ctx.beginPath(); ctx.ellipse(0, -u * 1.62, w * 0.17, u * 0.19, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f8f9fa'; ctx.beginPath(); ctx.ellipse(0, -u * 1.83, w * 0.24, u * 0.09, 0, 0, 7); ctx.fill();
    } else {   // white shirt collar, short hair and a white topi
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-w * 0.16, -u * 1.38); ctx.lineTo(0, -u * 1.28); ctx.lineTo(w * 0.16, -u * 1.38); ctx.lineTo(0, -u * 1.42); ctx.fill();
      ctx.fillStyle = sk; ctx.beginPath(); ctx.ellipse(0, -u * 1.62, w * 0.2, u * 0.21, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2b1d14'; ctx.beginPath(); ctx.ellipse(0, -u * 1.74, w * 0.2, u * 0.1, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -u * 1.79, w * 0.2, u * 0.09, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-w * 0.2, -u * 1.8, w * 0.4, u * 0.035);
    }
    ctx.fillStyle = '#212529'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(s2 * w * 0.07, -u * 1.64, Math.max(1, u * 0.022), 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = Math.max(1, u * 0.02); ctx.beginPath(); ctx.arc(0, -u * 1.57, w * 0.06, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore(); return;
  }
  if (o.k === 'teacher') {
    // long dress / abaya, a lanyard, hijaab framing the face and covering the hair and neck
    ctx.fillStyle = ABA[f % 4]; ctx.beginPath(); ctx.moveTo(-w * 0.42, -u * 0.04); ctx.lineTo(w * 0.42, -u * 0.04); ctx.lineTo(w * 0.3, -u * 1.35); ctx.lineTo(-w * 0.3, -u * 1.35); ctx.fill();
    for (const s2 of [-1, 1]) { ctx.strokeStyle = ABA[f % 4]; ctx.lineWidth = u * 0.14; ctx.beginPath(); ctx.moveTo(s2 * w * 0.3, -u * 1.3); ctx.lineTo(s2 * w * 0.42, -u * (0.85 + 0.06 * st * s2)); ctx.stroke(); ctx.fillStyle = sk; ctx.beginPath(); ctx.arc(s2 * w * 0.43, -u * (0.8 + 0.06 * st * s2), u * 0.06, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#4dabf7'; ctx.lineWidth = Math.max(1, u * 0.025); ctx.beginPath(); ctx.moveTo(-w * 0.1, -u * 1.4); ctx.lineTo(0, -u * 1.05); ctx.lineTo(w * 0.1, -u * 1.4); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(-w * 0.08, -u * 1.07, w * 0.16, u * 0.1);
    const hc = HIJ[f % 4]; ctx.fillStyle = hc; ctx.beginPath(); ctx.ellipse(0, -u * 1.42, w * 0.42, u * 0.2, 0, 0, 7); ctx.fill();   // drape over the shoulders
    ctx.beginPath(); ctx.ellipse(0, -u * 1.66, w * 0.3, u * 0.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = sk; ctx.beginPath(); ctx.ellipse(0, -u * 1.64, w * 0.17, u * 0.19, 0, 0, 7); ctx.fill();   // face
    ctx.fillStyle = hc; ctx.beginPath(); ctx.ellipse(0, -u * 1.86, w * 0.24, u * 0.09, 0, 0, 7); ctx.fill();
  } else if (o.k === 'ustaadh') {
    // white thobe, topi, a full beard
    ctx.fillStyle = '#f8f9fa'; ctx.beginPath(); ctx.moveTo(-w * 0.4, -u * 0.04); ctx.lineTo(w * 0.4, -u * 0.04); ctx.lineTo(w * 0.34, -u * 1.42); ctx.lineTo(-w * 0.34, -u * 1.42); ctx.fill();
    ctx.strokeStyle = '#dee2e6'; ctx.lineWidth = Math.max(1, u * 0.02); ctx.beginPath(); ctx.moveTo(0, -u * 1.4); ctx.lineTo(0, -u * 0.9); ctx.stroke();
    if (f % 2) { ctx.fillStyle = '#495057'; ctx.beginPath(); ctx.moveTo(-w * 0.36, -u * 1.4); ctx.lineTo(-w * 0.2, -u * 0.6); ctx.lineTo(-w * 0.12, -u * 1.42); ctx.fill(); ctx.beginPath(); ctx.moveTo(w * 0.36, -u * 1.4); ctx.lineTo(w * 0.2, -u * 0.6); ctx.lineTo(w * 0.12, -u * 1.42); ctx.fill(); }   // a waistcoat
    for (const s2 of [-1, 1]) { ctx.strokeStyle = '#f1f3f5'; ctx.lineWidth = u * 0.15; ctx.beginPath(); ctx.moveTo(s2 * w * 0.33, -u * 1.36); ctx.lineTo(s2 * w * 0.45, -u * (0.86 + 0.06 * st * s2)); ctx.stroke(); ctx.fillStyle = sk; ctx.beginPath(); ctx.arc(s2 * w * 0.46, -u * (0.8 + 0.06 * st * s2), u * 0.06, 0, 7); ctx.fill(); }
    ctx.fillStyle = sk; ctx.beginPath(); ctx.ellipse(0, -u * 1.64, w * 0.2, u * 0.21, 0, 0, 7); ctx.fill();
    const bc = f === 3 ? '#adb5bd' : '#212529';
    ctx.fillStyle = bc; ctx.beginPath(); ctx.moveTo(-w * 0.2, -u * 1.66); ctx.quadraticCurveTo(-w * 0.2, -u * 1.33, 0, -u * 1.28); ctx.quadraticCurveTo(w * 0.2, -u * 1.33, w * 0.2, -u * 1.66); ctx.quadraticCurveTo(0, -u * 1.5, -w * 0.2, -u * 1.66); ctx.fill();   // beard
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -u * 1.8, w * 0.21, u * 0.1, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-w * 0.21, -u * 1.81, w * 0.42, u * 0.04);   // topi
  }
  // eyes and a smile
  ctx.fillStyle = '#212529'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(s2 * w * 0.07, -u * 1.67, Math.max(1, u * 0.022), 0, 7); ctx.fill(); }
  ctx.strokeStyle = o.k === 'ustaadh' ? '#f8f9fa' : '#7a3b2e'; ctx.lineWidth = Math.max(1, u * 0.02); ctx.beginPath(); ctx.arc(0, -u * 1.6, w * 0.06, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
}
function ball(o, x, y, u) {
  const h = ballH(o), r = u * 0.32, by = y - u * (h + 0.32), cols = [['#fff', '#212529'], ['#e03131', '#ffd43b'], ['#1c7ed6', '#fff'], ['#f08c00', '#fff']][o.look];
  ctx.fillStyle = `rgba(0,0,0,${0.25 - h * 0.12})`; ctx.beginPath(); ctx.ellipse(x, y, r * (1 - h * 0.25), r * 0.28, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(x, by); const sq = h < 0.08 ? 0.82 : 1; ctx.scale(1 / sq * 0.95 + 0.05, sq); ctx.rotate(-o.ph * 1.3);
  ctx.fillStyle = cols[0]; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.fillStyle = cols[1]; if (o.look === 0) { ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, 7); ctx.fill(); for (let i = 0; i < 5; i++) { const a = i * 1.2566; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78, r * 0.2, 0, 7); ctx.fill(); } }
  else { ctx.lineWidth = r * 0.14; ctx.strokeStyle = cols[1]; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.35, r * 0.25, 0, 7); ctx.fill();
  ctx.restore();
}
function box(l, w, z0, z1, h0, h1, col) {   // a solid block: lane centre l, width w (lanes), from z0 to z1, from height h0 to h1
  if (z1 < -0.9 || z0 > ZMAX) return; z0 = Math.max(z0, -0.9); z1 = Math.min(z1, ZMAX);
  const a = l - w / 2, b = l + w / 2, q = (x, z, h) => pt(x, z, h);
  const poly = (ps, c) => { ctx.fillStyle = c; ctx.beginPath(); ps.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  // the side facing the middle of the view
  if (b < camX) poly([q(b, z0, h0), q(b, z0, h1), q(b, z1, h1), q(b, z1, h0)], shade(col, 0.72));
  else if (a > camX) poly([q(a, z0, h0), q(a, z0, h1), q(a, z1, h1), q(a, z1, h0)], shade(col, 0.72));
  poly([q(a, z0, h1), q(b, z0, h1), q(b, z1, h1), q(a, z1, h1)], shade(col, 1.12));   // top
  if (z0 > -0.9) { poly([q(a, z0, h0), q(b, z0, h0), q(b, z0, h1), q(a, z0, h1)], col); const [ax, ay] = q(a, z0, h1), [bx, by] = q(b, z0, h1); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(1, (by - ay ? 1 : 1)); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }   // front, with a lit top edge
}
function legs(l, w, z0, z1, h, col, t2) { const lw = t2 || 0.07, dz = 0.07; for (const x of [l - w / 2 + lw / 2, l + w / 2 - lw / 2]) for (const z of [z1 - dz, z0 + dz]) box(x, lw, z - dz / 2, z + dz / 2, 0, h, col); }
function drawObs(o) {
  const z = o.wz - dist, zEnd = z + (o.len || 0.4); if (zEnd < -1.5 || z > ZMAX) return;
  const l = o.lane; ctx.save(); if (o.smash) ctx.globalAlpha = 0.35;
  const blue = ['#228be6', '#e03131', '#2f9e44', '#f08c00', '#7048e8'][Math.floor(o.v * 5)];
  if (!o.mv && !o.base && o.k !== 'roof' && o.k !== 'banner') {   // a soft shadow on the ground, cast away from the sun
    const hw = o.k === 'bench' ? 0.38 : 0.46, a0 = Math.max(z, -0.9), b0 = Math.min(zEnd + 0.25, ZMAX), q = (x, zq) => pt(x, zq, 0);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); [q(l - hw - 0.18, a0), q(l + hw - 0.18, a0), q(l + hw - 0.18, b0), q(l - hw - 0.18, b0)].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill();
  }
  if (o.k === 'bin') {   // a wheelie bin rolling towards you
    const c = ['#2f7d3a', '#212529', '#1c5fa8', '#3f6f3a'][o.look]; box(l, 0.62, z, z + 0.56, 0.08, 1.15, c); box(l, 0.7, z - 0.04, z + 0.62, 1.15, 1.25, o.look === 1 ? '#495057' : shade(c, 1.2));
    if (z > -0.9) { const [hx, hy] = pt(l, z - 0.04, 1.2), u = UNIT() * P(Math.max(z, -0.9)); ctx.fillStyle = '#212529'; ctx.fillRect(hx - u * 0.22, hy - u * 0.04, u * 0.44, u * 0.06); for (const s2 of [-0.25, 0.25]) { const [wx, wy] = pt(l + s2, z + 0.5, 0.08); ctx.beginPath(); ctx.arc(wx, wy, Math.max(2, u * 0.09), 0, 7); ctx.fill(); } }
    ctx.restore(); return;
  }
  if (o.k === 'pot' || o.k === 'rpot') {   // a terracotta flower pot full of flowers
    const b0 = o.base || 0, zz = Math.max(z, -0.9), [x, y] = pt(l, zz, b0), u = UNIT() * P(zz), w = u * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x, y, w * 0.6, u * 0.06, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c8643b'; ctx.beginPath(); ctx.moveTo(x - w * 0.42, y - u * 0.5); ctx.lineTo(x + w * 0.42, y - u * 0.5); ctx.lineTo(x + w * 0.3, y); ctx.lineTo(x - w * 0.3, y); ctx.fill(); ctx.fillStyle = '#a84e2c'; ctx.fillRect(x - w * 0.48, y - u * 0.58, w * 0.96, u * 0.1);
    ctx.fillStyle = '#2f9e44'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x - w * 0.3 + i * w * 0.15, y - u * 0.65, w * 0.08, u * 0.12, (i - 2) * 0.3, 0, 7); ctx.fill(); }
    const fc = ['#e64980', '#fab005', '#7950f2', '#fa5252'][(o.look || 0) % 4]; for (let i = 0; i < 4; i++) { const fx = x - w * 0.27 + i * w * 0.18, fy = y - u * (0.72 + (i % 2) * 0.06); ctx.fillStyle = fc; for (let k = 0; k < 5; k++) { const a = k * 1.2566; ctx.beginPath(); ctx.arc(fx + Math.cos(a) * w * 0.05, fy + Math.sin(a) * w * 0.05, w * 0.045, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(fx, fy, w * 0.03, 0, 7); ctx.fill(); }
    ctx.restore(); return;
  }
  if (o.k === 'roof') {   // the school roof: brick front, a grey flat roof with a low brick edge and skylights
    const a0 = Math.max(z, -0.9), b1 = Math.min(zEnd, ZMAX), q = (x, zq, h) => pt(x, zq, h), poly = (ps, c) => { ctx.fillStyle = c; ctx.beginPath(); ps.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
    const hw = o.hw, T = o.top; const segs = []; for (let a = b1; a > a0; a -= 2) segs.push([Math.max(a0, a - 2), a]);
    for (const [a, b] of segs) { const wn = dist + a; poly([q(-hw, a, T), q(hw, a, T), q(hw, b, T), q(-hw, b, T)], Math.floor(wn / 2) % 2 ? '#6c7178' : '#656a71');
      if (((wn % 9) + 9) % 9 < 1.6) { poly([q(-0.35, a, T + 0.02), q(0.35, a, T + 0.02), q(0.35, b, T + 0.02), q(-0.35, b, T + 0.02)], '#a5d8ff'); }
      box(-hw + 0.08, 0.16, a, b, T, T + 0.35, '#a99061'); box(hw - 0.08, 0.16, a, b, T, T + 0.35, '#a99061'); }
    if (z > -0.9) { poly([q(-hw, z, 0), q(hw, z, 0), q(hw, z, T), q(-hw, z, T)], '#b39a6c'); ctx.fillStyle = 'rgba(163,67,43,.85)'; const [x1, y1] = q(-hw, z, T * 0.55), [x2, y2] = q(hw, z, T * 0.48); ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
      for (const wx of [-1.2, 0, 1.2]) { const [wa, wb] = q(wx - 0.4, z, T * 0.88), [wc, wd] = q(wx + 0.4, z, T * 0.62); ctx.fillStyle = '#f1f3f5'; ctx.fillRect(wa, wb, wc - wa, wd - wb); ctx.fillStyle = '#7f95a8'; ctx.fillRect(wa + 2, wb + 2, wc - wa - 4, wd - wb - 4); } }
    ctx.restore(); return;
  }
  if (o.mv) { const zz = Math.max(z, -0.9), [x, y] = pt(l, zz, 0), u = UNIT() * P(zz); (o.k === 'ball' ? ball : person)(o, x, y, u); ctx.restore(); return; }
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
  if (FLY()) { ctx.save(); ctx.translate(x, y + R * 0.1); const wv = Math.sin(t * 8) * R * 0.08; ctx.fillStyle = '#c92a2a'; ctx.beginPath(); ctx.moveTo(-R * 1.3, wv); ctx.quadraticCurveTo(0, -R * 0.12 - wv, R * 1.3, wv); ctx.lineTo(R * 1.25, R * 0.28 + wv); ctx.quadraticCurveTo(0, R * 0.15 - wv, -R * 1.25, R * 0.28 + wv); ctx.fill(); ctx.fillStyle = '#ffd43b'; for (let i = -4; i <= 4; i++) ctx.fillRect(i * R * 0.28 - 2, R * 0.05, 4, R * 0.12); ctx.restore(); }
  const sl = pl.slide > 0 && pl.h < 0.1, run = pl.h - pl.floor < 0.05 && !FLY() && !sl, ph = pl.step * 2.2, bob = run ? Math.abs(Math.sin(ph)) * R * 0.1 : 0;
  ctx.save(); if (inv > 0 && Math.sin(t * 30) > 0) ctx.globalAlpha = 0.4;
  { const lean = clamp((pl.lane - pl.x) * 0.5, -0.35, 0.35); ctx.translate(x, base); ctx.rotate(lean); ctx.translate(-x, -base); }
  const hip = y - R * 0.55 - bob;
  // speed lines streaming past the fruit, and dust puffs from its feet
  if (run || FLY()) { ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const ph2 = (t * 2.6 + i / 6) % 1, sx3 = (i % 2 ? 1 : -1) * R * (1.05 + 0.25 * ((i * 7) % 3)), ly = hip - R * 1.6 + ph2 * R * 2.2; ctx.globalAlpha = (inv > 0 && Math.sin(t * 30) > 0 ? 0.2 : 0.55) * (1 - ph2); ctx.strokeStyle = i % 3 ? '#ffffff' : F.c; ctx.lineWidth = R * 0.07; ctx.beginPath(); ctx.moveTo(x + sx3, ly); ctx.lineTo(x + sx3 * 1.05, ly + R * 0.5); ctx.stroke(); } ctx.globalAlpha = inv > 0 && Math.sin(t * 30) > 0 ? 0.4 : 1; }
  if (run) for (let i = 0; i < 3; i++) { const q = (pl.step * 0.9 + i / 3) % 1; ctx.fillStyle = `rgba(235,225,210,${0.45 * (1 - q)})`; ctx.beginPath(); ctx.arc(x + (i - 1) * R * 0.35, base - R * 0.05 + q * R * 0.25, R * (0.1 + q * 0.22), 0, 7); ctx.fill(); }
  ctx.lineCap = 'round'; ctx.strokeStyle = F.d; ctx.lineWidth = R * 0.12;
  if (!sl) {   // two little feet pattering under the fruit
    const a = run ? Math.sin(ph) : 0.5, k1 = run ? 0 : 0.25;
    for (const [sx2, s] of [[-1, a], [1, -a]]) { const fx = x + sx2 * R * 0.3, fy = y - Math.max(0, s) * R * 0.3 - k1 * R; ctx.beginPath(); ctx.moveTo(x + sx2 * R * 0.24, hip + R * 0.05); ctx.lineTo(fx, fy - R * 0.04); ctx.stroke(); shoe(fx, fy, R); }
  }
  // the fruit itself: squashes as it lands, stretches as it jumps, rolls when it slides
  if (fruitImg) {
    const up = pl.vh > 2 ? Math.min(0.18, pl.vh * 0.012) : 0, sqx = sl ? 1.15 : 1 - up * 0.5 + (run ? Math.abs(Math.cos(ph)) * 0.04 : 0), sqy = sl ? 0.78 : 1 + up - (run ? Math.abs(Math.cos(ph)) * 0.05 : 0), s = R * 2.3;
    const cy = sl ? y - s * 0.4 : hip + R * 0.2 - s * sqy / 2;
    ctx.save(); ctx.translate(x, cy); ctx.rotate(sl ? t * 14 : run ? Math.sin(ph) * 0.07 : 0); ctx.drawImage(fruitImg, -s * sqx / 2, -s * sqy / 2, s * sqx, s * sqy); ctx.restore();
  }
  ctx.restore();
  if (act.jet) {
    const jy = (pl.h < 0.05 ? hip : y - R * 0.55) - R * 0.95, fuel = clamp(act.jet / jetMax, 0, 1), sput = fuel < 0.18 && Math.sin(t * 40) > 0.3;
    for (const s2 of [-1, 1]) { const tx = x + s2 * R * 0.38;
      if (!sput) { const fl = R * (0.55 + 0.25 * Math.sin(t * 50 + s2)); const fg = ctx.createLinearGradient(0, jy + R * 0.9, 0, jy + R * 0.9 + fl); fg.addColorStop(0, '#fff3bf'); fg.addColorStop(0.4, '#ff922b'); fg.addColorStop(1, 'rgba(255,80,40,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(tx - R * 0.14, jy + R * 0.9); ctx.quadraticCurveTo(tx, jy + R * 0.9 + fl * 1.3, tx + R * 0.14, jy + R * 0.9); ctx.fill(); }
      const tg = ctx.createLinearGradient(tx - R * 0.2, 0, tx + R * 0.2, 0); tg.addColorStop(0, '#868e96'); tg.addColorStop(0.45, '#f1f3f5'); tg.addColorStop(1, '#495057'); ctx.fillStyle = tg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(tx - R * 0.2, jy, R * 0.4, R * 0.9, R * 0.18) : ctx.rect(tx - R * 0.2, jy, R * 0.4, R * 0.9); ctx.fill();
      ctx.fillStyle = '#e03131'; ctx.fillRect(tx - R * 0.2, jy + R * 0.18, R * 0.4, R * 0.1); ctx.fillStyle = '#343a40'; ctx.fillRect(tx - R * 0.12, jy + R * 0.82, R * 0.24, R * 0.12); }
    ctx.fillStyle = '#495057'; ctx.fillRect(x - R * 0.2, jy + R * 0.3, R * 0.4, R * 0.14);
    // the fuel gauge
    const gw = R * 1.6, gx = x - gw / 2, gy2 = jy - R * 0.55; ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(gx - 2, gy2 - 2, gw + 4, R * 0.16 + 4); ctx.fillStyle = fuel > 0.5 ? '#40c057' : fuel > 0.2 ? '#fab005' : '#fa5252'; ctx.fillRect(gx, gy2, gw * fuel, R * 0.16);
    ctx.font = `800 ${Math.round(R * 0.26)}px 'Baloo 2',sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('⛽ fuel', x, gy2 - R * 0.08);
  }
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
  const list = [...side.map((s) => [s.wz, 0, s]), ...obs.map((o) => [o.on ? under(o.on) - 0.001 + (o.wz - dist) * 1e-5 : under(o), 1, o]), ...items.map((i) => [i.on ? under(i.on) - 0.001 + (i.wz - dist) * 1e-5 : i.wz, 2, i])].sort((a, b) => b[0] - a[0]);
  let drewPl = false;
  for (const [wz, k, o] of list) { if (!drewPl && wz - dist < 0.3 && state !== 'menu') { drawPlayer(); drewPl = true; } k === 0 ? drawSide(o) : k === 1 ? drawObs(o) : drawItem(o); }
  if (!drewPl && state !== 'menu') drawPlayer();
  if (state === 'menu') { const R = LW * 0.3; pl.step += 0.12; drawPlayer(); }
  for (const p of parts) { ctx.globalAlpha = clamp(p.life, 0, 1); star5(p.x, p.y, 5, p.x, p.c); } ctx.globalAlpha = 1;
  for (const f of floats) { ctx.globalAlpha = clamp(f.life, 0, 1); ctx.font = `800 ${Math.round(Math.min(34, W / 18))}px 'Baloo 2',sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(60,20,0,.7)'; ctx.strokeText(f.s, f.x, f.y); ctx.fillStyle = '#ffe07a'; ctx.fillText(f.s, f.x, f.y); ctx.globalAlpha = 1; }
  if (state === 'run' && (speed > 20 || FLY())) { const k = FLY() ? 1 : (speed - 20) / 12; ctx.strokeStyle = `rgba(255,255,255,${0.12 + 0.25 * k})`; ctx.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const a = hash(i + Math.floor(t * 6)) * Math.PI * 2, r0 = Math.min(W, H) * (0.35 + hash(i + 3) * 0.2), r1 = r0 + 40 + 60 * k, cx = W / 2, cy = H * 0.45; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); } }
  if (!frame.vig || frame.vig.w !== W || frame.vig.h !== H) { const g = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.78); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,30,.38)'); frame.vig = { w: W, h: H, g }; }
  ctx.fillStyle = frame.vig.g; ctx.fillRect(-10, -10, W + 20, H + 20);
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
    return `<button class="it${lv || p.free ? ' eq' : ' lock'}${!max && !can ? ' cant' : ''}" data-id="${p.id}"><span class="pi">${p.icon}</span><b>${p.name}</b><small>${p.d}${p.base && (lv || p.free) ? ` · ${pupDur(p)}s` : ''}</small><span class="lv">${Array.from({ length: mx }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><small>${max ? 'Max level' : `${lv ? 'Upgrade' : 'Buy'} ★ ${cost}`}</small></button>`; }).join(''); return; }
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
const home = () => { $('sTime').textContent = FREE ? 'No time limit for you' : (() => { const m = Math.ceil(playLeft() / 60); return `⏱ ${m} minute${m === 1 ? '' : 's'} of break time left`; })(); ['sEnd', 'sShop', 'sPause'].forEach((id) => ($(id).hidden = true)); $('sStart').hidden = false; $('sTot').textContent = SAVE.stars; $('sBest').textContent = SAVE.best.toLocaleString('en-GB') + ' · Arcade ' + (SAVE.bestA || 0).toLocaleString('en-GB'); };
$('bPlay').onclick = () => startRun('c'); $('bArcade').onclick = () => startRun('a'); $('bAgain').onclick = () => startRun(mode); $('bShop').onclick = openShop; $('bShop2').onclick = openShop; $('bShopBack').onclick = home; $('bHome').onclick = home;
$('bPause').onclick = pause; $('bResume').onclick = resume; $('bQuit').onclick = () => { state = 'run'; endRun(false); };
if (FREE) $('hClock').textContent = '⭐ no limit';
$('bSound').onclick = () => { soundOn = !soundOn; try { localStorage.setItem(KEY + '.snd', soundOn ? '1' : '0'); } catch (e) {} $('bSound').textContent = soundOn ? '🔊' : '🔈'; if (soundOn) audioStart(); };
$('bSound').textContent = soundOn ? '🔊' : '🔈';
function lockCheck() {
  const r = readToday(), L = $('sLock'), hideAll = () => ['sStart', 'sEnd', 'sShop', 'sPause'].forEach((id) => ($(id).hidden = true)), show = (ic, h, txt) => { hideAll(); L.hidden = false; $('lkIcon').textContent = ic; $('lkHead').textContent = h; $('lkText').textContent = txt; return true; };
  if (!FREE && !CLS.cid) return show('🍓', 'Fruity Dash is for pupils in a class', 'Join your class in SchoolTilaawah first – your teacher gives you the class code.');
  if (playLeft() <= 0) { ['sStart', 'sEnd', 'sShop', 'sPause'].forEach((id) => $(id) && ($(id).hidden = true)); L.hidden = false; $('lkIcon').textContent = BREAK.next() ? '⏳' : '🌙'; $('lkHead').textContent = BREAK.next() ? 'Break time is over – back to reading!' : "That's all your break time today"; $('lkText').textContent = BREAK.lockText(); return true; }
  return false;
}
document.querySelectorAll('.toApp').forEach((b) => (b.onclick = () => { persist(); location.href = /menu/i.test(b.textContent) ? '../break/index.html' : '../index.html'; }));
addEventListener('pagehide', persist);
$('nashSel').innerHTML = `<option value="shuffle">Shuffle all</option>` + NASHEEDS.map((x, i) => `<option value="${i}">${x.n}</option>`).join('') + `<option value="off">Off</option>`;
$('nashSel').value = SAVE.nm.sel; $('nashVol').value = Math.round(SAVE.nm.vol * 100);
$('nashSel').onchange = (e) => { SAVE.nm.sel = e.target.value; persist(); naPlay(true); };
$('nashVol').oninput = (e) => { SAVE.nm.vol = e.target.value / 100; persist(); naVol(); };
$('bNash').onclick = () => { SAVE.nm.sel = SAVE.nm.sel === 'off' ? 'shuffle' : 'off'; $('nashSel').value = SAVE.nm.sel; persist(); naPlay(true); };
naShow(); home(); lockCheck();
requestAnimationFrame(frame);
}

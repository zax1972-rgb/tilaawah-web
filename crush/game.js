{
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = (id) => document.getElementById(id);
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const COLS = 8, ROWS = 8;
let W = 0, H = 0, DPR = 1, S = 40, GX = 0, GY = 0, NY = 0, SY = 0, bgCache = null;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const hb = $('hud') && !$('hud').hidden ? $('hud').getBoundingClientRect().bottom : 0, top = Math.max(66, hb + 6), bottom = 16 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab')) || 0);
  S = Math.floor(Math.min((W - 28) / COLS, (H - top - bottom) / (ROWS + 0.9)));
  GX = Math.round((W - S * COLS) / 2); NY = top; GY = NY + S * 0.9 + Math.max(0, (H - top - bottom - S * (ROWS + 0.9)) * 0.2); bgCache = null;
}
addEventListener('resize', resize); resize();


/* ---------- saved progress ---------- */
const KEY = 'qr.fc';   // the app sends the best score ever to the class league (🍇 tab)
const DEF = { stars: 0, best: 0, bestA: 0, scoresA: [], maxLvl: 1, own: { board: ['wicker'] }, eq: { board: 'wicker' }, pup: { rocket: 0, bomb: 0, rain: 0, moves: 0 }, games: 0, scores: [], nm: { sel: 'shuffle', vol: 0.5 } };
let SAVE; try { SAVE = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { SAVE = JSON.parse(JSON.stringify(DEF)); }
SAVE.nm = Object.assign({}, DEF.nm, SAVE.nm || {}); SAVE.pup = Object.assign({}, DEF.pup, SAVE.pup || {}); SAVE.own = Object.assign({ board: ['wicker'] }, SAVE.own || {}); SAVE.eq = Object.assign({ board: 'wicker' }, SAVE.eq || {}); SAVE.scores = SAVE.scores || [];
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };

/* ---------- fruit pictures: from the Fruitful Deeds artwork ---------- */
const FA = window.FRUITART, IMG = {};
function raster(k) { if (IMG[k]) return; IMG[k] = null; const svg = FA.fruit(k).replace('<svg class="fruit"', '<svg width="200" height="200"'); const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 200; c.height = 200; c.getContext('2d').drawImage(im, 0, 0, 200, 200); IMG[k] = c; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
const TYPES = ['apple', 'banana', 'grape', 'lime', 'orange', 'blueberry'];
const NAMES = { apple: 'apples', banana: 'bananas', grape: 'grapes', lime: 'limes', orange: 'oranges', blueberry: 'blueberries', dragon: 'dragon fruits', coconut: 'coconuts' };
const COL = {}; FA.FRUITS.forEach((f) => (COL[f.k] = f.c)); TYPES.forEach(raster);
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

/* ---------- baskets and helpers (bought with stars) ---------- */
const BOARDS = [
  { id: 'wicker', name: 'Wicker basket', cost: 0, sky: ['#3b2463', '#1d1236'], panel: '#7a4a22', line: 'rgba(40,20,6,.35)', hi: 'rgba(255,210,150,.12)', weave: 1 },
  { id: 'crate', name: 'Market crate', cost: 100, sky: ['#7ec8ff', '#2b6aa8'], panel: '#b9824a', line: 'rgba(70,40,10,.45)', hi: 'rgba(255,240,200,.15)', slats: 1 },
  { id: 'garden', name: 'Garden hedge', cost: 180, sky: ['#ffd9a0', '#5a9a5e'], panel: '#2f6b35', line: 'rgba(10,40,10,.35)', hi: 'rgba(200,255,180,.10)', leaves: 1 },
  { id: 'night', name: 'Night sky', cost: 300, sky: ['#16204a', '#05081a'], panel: '#1b2a5e', line: 'rgba(150,170,255,.12)', hi: 'rgba(200,210,255,.06)', stars: 1 },
  { id: 'marble', name: 'Marble courtyard', cost: 420, sky: ['#f3e6cf', '#b89b74'], panel: '#e9e4dc', line: 'rgba(120,110,100,.18)', hi: 'rgba(255,255,255,.3)', marble: 1 }
];
const byId = (a, id) => a.find((x) => x.id === id) || a[0];

function drawTheme(x, id, w, h, gx, gy, gw, gh) {
  const b = byId(BOARDS, id), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, b.sky[0]); g.addColorStop(1, b.sky[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
  let seed = 1; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  if (b.stars) { for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; x.beginPath(); x.arc(r() * w, r() * h, r() * 1.6 + 0.3, 0, 7); x.fill(); } x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(w * 0.84, h * 0.1, Math.min(w, h) * 0.05, 0, 7); x.fill(); x.fillStyle = b.sky[0]; x.beginPath(); x.arc(w * 0.84 + Math.min(w, h) * 0.022, h * 0.1 - 4, Math.min(w, h) * 0.045, 0, 7); x.fill(); }
  else { for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.06})`; x.beginPath(); x.arc(r() * w, r() * h, 8 + r() * Math.min(w, h) * 0.08, 0, 7); x.fill(); } }
  const rad = Math.max(6, gw * 0.04);
  x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = b.panel; rr(x, gx - 8, gy - 8, gw + 16, gh + 16, rad + 6); x.fill(); x.restore();
  x.save(); rr(x, gx, gy, gw, gh, rad); x.clip(); x.fillStyle = b.panel; x.fillRect(gx, gy, gw, gh);
  if (b.weave) { const s = gw / 14; x.lineWidth = s * 0.5; for (let yy = gy; yy < gy + gh + s; yy += s) { x.strokeStyle = b.line; x.beginPath(); x.moveTo(gx, yy); x.lineTo(gx + gw, yy); x.stroke(); } for (let xx = gx; xx < gx + gw + s; xx += s * 2) { x.strokeStyle = b.hi; x.lineWidth = s * 0.28; x.beginPath(); x.moveTo(xx, gy); x.lineTo(xx, gy + gh); x.stroke(); } }
  if (b.slats) { const s = gh / 7; for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; x.fillRect(gx, gy + i * s, gw, s); x.strokeStyle = b.line; x.lineWidth = 2; x.beginPath(); x.moveTo(gx, gy + i * s); x.lineTo(gx + gw, gy + i * s); x.stroke(); for (let k = 0; k < 3; k++) { x.fillStyle = 'rgba(60,35,10,.5)'; x.beginPath(); x.arc(gx + 10 + k * (gw - 20) / 2, gy + i * s + s / 2, 2, 0, 7); x.fill(); } } }
  if (b.leaves) { for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${40 + r() * 60},${110 + r() * 80},${40 + r() * 40},.55)`; x.beginPath(); x.ellipse(gx + r() * gw, gy + r() * gh, 4 + r() * gw * 0.02, 2 + r() * gw * 0.012, r() * 3, 0, 7); x.fill(); } }
  if (b.stars) { for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(220,230,255,${0.15 + r() * 0.4})`; x.beginPath(); x.arc(gx + r() * gw, gy + r() * gh, r() * 1.4 + 0.3, 0, 7); x.fill(); } }
  if (b.marble) { x.lineWidth = 1.2; for (let i = 0; i < 14; i++) { x.strokeStyle = `rgba(140,130,120,${0.12 + r() * 0.2})`; x.beginPath(); let px = gx + r() * gw, py = gy; x.moveTo(px, py); while (py < gy + gh) { px += rnd(-14, 14); py += rnd(10, 26); x.lineTo(px, py); } x.stroke(); } }
  const sh = x.createLinearGradient(0, gy, 0, gy + gh); sh.addColorStop(0, 'rgba(0,0,0,.28)'); sh.addColorStop(0.15, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = sh; x.fillRect(gx, gy, gw, gh);
  x.restore();
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function background() {
  if (bgCache && bgCache.id === SAVE.eq.board) return bgCache.c;
  const c = document.createElement('canvas'); c.width = W * DPR; c.height = H * DPR; const x = c.getContext('2d'); x.scale(DPR, DPR);
  drawTheme(x, SAVE.eq.board, W, H, GX, GY, S * COLS, S * ROWS); bgCache = { id: SAVE.eq.board, c }; return c;
}

/* ---------- sound ---------- */
let AC = null, soundOn = true; try { soundOn = localStorage.getItem(KEY + '.snd') !== '0'; } catch (e) {}
function audioStart() { if (AC || !soundOn) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
function tone(freq, dur, vol, type = 'sine', slide = 0, delay = 0) { if (!AC || !soundOn) return; const now = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(freq, now); if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, now + dur); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, now + dur); o.connect(g).connect(AC.destination); o.start(now); o.stop(now + dur + 0.02); }
function noise(dur, vol, f1, f2) { if (!AC || !soundOn) return; const n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f1, AC.currentTime); f.frequency.exponentialRampToValueAtTime(f2, AC.currentTime + dur); const g = AC.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(AC.destination); s.start(); }
const thud = () => { tone(150, 0.1, 0.12, 'sine', 0.6); noise(0.06, 0.12, 500, 200); };
const POP_NOTES = [523, 659, 784, 988, 1175, 1319, 1568];
const pop = (step) => { const f = POP_NOTES[Math.min(POP_NOTES.length - 1, step)]; tone(f * 0.5, 0.06, 0.2, 'sine', 3); tone(f, 0.22, 0.09, 'triangle', 1.02, 0.03); noise(0.14, 0.35, 2600, 700); };
const boom = () => { naDip(); noise(0.55, 0.8, 500, 60); tone(95, 0.45, 0.25, 'triangle', 0.45); };
const ding = (i = 0) => tone([784, 988, 1175, 1319, 1568][Math.min(4, i)], 0.35, 0.08);
const sparkleSnd = () => { [0, 0.06, 0.12, 0.18].forEach((d, i) => tone(1046 * Math.pow(1.26, i), 0.18, 0.05, 'sine', 1, d)); };

const zoom = () => { noise(0.35, 0.35, 600, 4000); tone(300, 0.3, 0.06, 'sawtooth', 3); };
const whoosh = () => noise(0.12, 0.18, 1200, 3000);
const buzz = () => tone(140, 0.18, 0.08, 'square', 0.8);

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
function quiet(hidden) { if (hidden) { NA.pause(); AC?.suspend?.(); if (state === 'play') pause(); } else { AC?.resume?.(); if (naIdx >= 0 && SAVE.nm.sel !== 'off') { const p = NA.play(); if (p && p.catch) p.catch(() => {}); } } }
document.addEventListener('visibilitychange', () => quiet(document.visibilityState !== 'visible'));
addEventListener('pagehide', () => quiet(true));

/* ---------- SchoolTilaawah: Break time! – shared play time for all the games, earned by reading (breaktime.js) ---------- */
const p2 = (n) => String(n).padStart(2, '0'), playLeft = () => BREAK.left(); let saveT = 0;
function lockCheck() {
  const L = $('sLock'), show = (ic, h, txt) => { ['sStart', 'sEnd', 'sShop', 'sPause', 'sWin'].forEach((id) => ($(id).hidden = true)); $('hud').hidden = true; state = 'menu'; L.hidden = false; $('lkIcon').textContent = ic; $('lkHead').textContent = h; $('lkText').textContent = txt; return true; };
  if (!BREAK.FREE && !BREAK.inClass) return show('🍇', 'Fruit Crush is for pupils in a class', 'Join your class in SchoolTilaawah first – your teacher gives you the class code.');
  if (playLeft() <= 0) return show(BREAK.next() ? '⏳' : '🌙', BREAK.next() ? 'Break time is over – back to reading!' : "That's all your break time today", BREAK.lockText());
  return false;
}
/* ---------- helpers (bought with stars) ---------- */
const PUPS = [
  { id: 'rocket', name: 'Rocket start', i: '🚀', d: 'Each level starts with striped fruits on the board', cost: [70, 140, 220] },
  { id: 'bomb', name: 'Bomb start', i: '💣', d: 'Each level starts with bomb fruits on the board', cost: [90, 180, 280] },
  { id: 'rain', name: 'Rainbow start', i: '🌈', d: 'Each level starts with a rainbow fruit', cost: [260] },
  { id: 'moves', name: 'Extra moves', i: '➕', d: '+2 moves every level', cost: [80, 160, 260] }
];

/* ---------- game state ---------- */
let mode = 'c', aT = 0;   // Classic = levels with moves · Arcade = 90 seconds, no move limit, +10 s for each target reached
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let state = 'menu', phase = 'idle', phaseT = 0, t = 0, score = 0, lvScore = 0, level = 1, moves = 20, target = 1000, combo = 1, shake = 0, idleT = 0, rushing = false, rushLeft = 0, rushT = 0, won = false;
let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null)), sel = null, swapA = null, swapB = null, hint = null;
let parts = [], splats = [], pops = [], texts = [], rings = [], beams = [];
const nTypes = () => (level <= 2 ? 5 : 6);
const movesFor = (l) => 20 + 2 * SAVE.pup.moves;
const targetFor = (l) => 800 + 450 * (l - 1);
const randType = () => TYPES[Math.floor(Math.random() * nTypes())];
const cellX = (c) => GX + c * S + S / 2, cellY = (r) => GY + r * S + S / 2;
const inB = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < COLS;
const mk = (k, r, c, sp = null) => ({ k, sp, px: c, py: r, vy: 0, sc: 1, fall: false });
function hud() { $('hScore').textContent = score; $('hLevel').textContent = level; $('hMoves').textContent = mode === 'a' ? mmss(Math.max(0, aT)) : moves; $('hMovesL').textContent = mode === 'a' ? '⏱' : 'Moves'; $('hMovesP').classList.toggle('low', mode === 'a' && aT < 10); }

function fillBoard() {
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    let k; do { k = randType(); } while ((c >= 2 && grid[r][c - 1]?.k === k && grid[r][c - 2]?.k === k) || (r >= 2 && grid[r - 1][c]?.k === k && grid[r - 2][c]?.k === k));
    grid[r][c] = mk(k, r - ROWS - 1, c); grid[r][c].py = r - ROWS - 1 - (ROWS - r) * 0.3; grid[r][c].fall = true;
  }
  if (!findMove()) fillBoard();
}
function addStartHelpers() {
  const spots = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) spots.push([r, c]); spots.sort(() => Math.random() - 0.5);
  let i = 0; const put = (sp) => { const [r, c] = spots[i++]; const f = grid[r][c]; if (sp === 'rain') { f.k = 'rain'; } f.sp = sp; };
  for (let n = 0; n < SAVE.pup.rocket; n++) put(Math.random() < 0.5 ? 'h' : 'v');
  for (let n = 0; n < SAVE.pup.bomb; n++) put('bomb');
  if (SAVE.pup.rain) put('rain');
}
function startLevel(l) {
  if (lockCheck()) return;
  level = l; lvScore = 0; moves = movesFor(l); target = targetFor(l); combo = 1; sel = null; hint = null; idleT = 0; rushing = false; won = false;
  grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null)); parts = []; splats = []; pops = []; texts = []; rings = []; beams = [];
  fillBoard(); addStartHelpers();
  state = 'play'; phase = 'fall'; ['sStart', 'sEnd', 'sShop', 'sPause', 'sWin'].forEach((id) => ($(id).hidden = true)); $('hud').hidden = false; $('hBest').textContent = '🏆 ' + (mode === 'a' ? SAVE.bestA : SAVE.best); resize();
  hud(); audioStart(); AC?.resume?.();
  texts.push({ x: W / 2, y: GY + S * ROWS * 0.45, s: mode === 'a' ? `⚡ Arcade · 90 seconds · target ${target}` : `Level ${l} · target ${target}`, t: 0, banner: 1 });
}
function startRun(l) { mode = 'c'; score = 0; if (BREAK.left() > 0) BREAK.play('crush'); startLevel(l); }
function startArcade() { mode = 'a'; score = 0; aT = 90; if (BREAK.left() > 0) BREAK.play('crush'); startLevel(1); }

/* ---------- finding matches ---------- */
function runs() {
  const out = [];
  for (let r = 0; r < ROWS; r++) { let c = 0; while (c < COLS) { const k = grid[r][c]?.k; let e = c + 1; if (k && k !== 'rain') while (e < COLS && grid[r][e]?.k === k) e++; if (k && k !== 'rain' && e - c >= 3) out.push({ dir: 'h', k, cells: Array.from({ length: e - c }, (_, i) => [r, c + i]) }); c = e; } }
  for (let c = 0; c < COLS; c++) { let r = 0; while (r < ROWS) { const k = grid[r][c]?.k; let e = r + 1; if (k && k !== 'rain') while (e < ROWS && grid[e][c]?.k === k) e++; if (k && k !== 'rain' && e - r >= 3) out.push({ dir: 'v', k, cells: Array.from({ length: e - r }, (_, i) => [r + i, c]) }); r = e; } }
  return out;
}
function wouldMatch(r1, c1, r2, c2) {
  const a = grid[r1][c1], b = grid[r2][c2]; if (!a || !b) return false;
  if (a.k === 'rain' || b.k === 'rain') return true; if (a.sp && b.sp) return true;
  grid[r1][c1] = b; grid[r2][c2] = a; const ok = runs().length > 0; grid[r1][c1] = a; grid[r2][c2] = b; return ok;
}
function findMove() {
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { if (c + 1 < COLS && wouldMatch(r, c, r, c + 1)) return [[r, c], [r, c + 1]]; if (r + 1 < ROWS && wouldMatch(r, c, r + 1, c)) return [[r, c], [r + 1, c]]; }
  return null;
}
function shuffle() {
  const ks = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!grid[r][c].sp) ks.push(grid[r][c].k);
  for (let tries = 0; tries < 50; tries++) {
    ks.sort(() => Math.random() - 0.5); let i = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!grid[r][c].sp) grid[r][c].k = ks[i++];
    if (!runs().length && findMove()) break;
  }
  texts.push({ x: W / 2, y: GY + S * ROWS * 0.45, s: '🔀 No moves – shuffling!', t: 0, banner: 1 });
}

/* ---------- clearing ---------- */
const id = (r, c) => r * COLS + c, rc = (i) => [Math.floor(i / COLS), i % COLS];
function expand(clear) {
  const q = [...clear], used = new Set();
  while (q.length) {
    const i = q.pop(); if (used.has(i)) continue; used.add(i); const [r, c] = rc(i), f = grid[r][c]; if (!f || !f.sp) continue;
    const add = (rr, cc) => { if (inB(rr, cc) && grid[rr][cc] && !clear.has(id(rr, cc))) { clear.add(id(rr, cc)); q.push(id(rr, cc)); } };
    if (f.sp === 'h') { for (let x = 0; x < COLS; x++) add(r, x); beams.push({ r, dir: 'h', t: 0, col: COL[f.k] }); zoom(); }
    else if (f.sp === 'v') { for (let y = 0; y < ROWS; y++) add(y, c); beams.push({ c, dir: 'v', t: 0, col: COL[f.k] }); zoom(); }
    else if (f.sp === 'bomb') { for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) add(y, x); rings.push({ x: cellX(c), y: cellY(r), t: 0, c: '255,200,90', big: 1 }); boom(); shake = Math.max(shake, 0.45); }
    else if (f.sp === 'rain') { const present = TYPES.filter((k) => grid.some((row) => row.some((g) => g && g.k === k))); const k = present[Math.floor(Math.random() * present.length)]; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (grid[y][x]?.k === k) add(y, x); sparkleSnd(); }
  }
}
function applyClear(clear, creates = []) {
  if (!clear.size) return false;
  const keep = new Set(creates.map((m) => id(m.r, m.c)));
  let n = 0, sx = 0, sy = 0;
  clear.forEach((i) => { const [r, c] = rc(i), f = grid[r][c]; if (!f) return; const x = cellX(c), y = cellY(r); sx += x; sy += y; n++;
    pops.push({ x, y, k: f.k, sp: f.sp, t: 0 }); burst(x, y, f.k === 'rain' ? '#ffffff' : COL[f.k] || '#ffcc66', 12, 0.9);
    if (Math.random() < 0.6) splats.push({ x: x + rnd(-0.2, 0.2) * S, y: y + rnd(-0.2, 0.2) * S, col: f.k === 'rain' ? '#ffd0f0' : COL[f.k] || '#ffcc66', r: S * rnd(0.3, 0.46), t: 0, seed: Math.random() * 99 });
    grid[r][c] = null; });
  if (splats.length > 50) splats.splice(0, splats.length - 50);
  for (const m of creates) { const f = mk(m.k, m.r, m.c, m.sp); f.sc = 1.6; grid[m.r][m.c] = f; rings.push({ x: cellX(m.c), y: cellY(m.r), t: 0, c: '255,240,170', big: 1 }); }
  const pts = n * 10 * combo + creates.length * 20; score += pts; lvScore += pts; hud();
  if (n) texts.push({ x: sx / n, y: sy / n, s: '+' + pts + (combo > 1 ? ' ×' + combo : ''), t: 0, big: combo > 1 });
  if (combo >= 3 && combo <= 6) texts.push({ x: W / 2, y: GY + S * 2, s: ['', '', '', 'Juicy!', 'Fruitastic!', 'Sweet!', 'Amazing!'][combo], t: 0, banner: 1 });
  pop(combo - 1); shake = Math.max(shake, Math.min(0.3, 0.06 + n * 0.012));
  phase = 'clear'; phaseT = 0; return true;
}
function resolveRuns(swapped) {
  const rs = runs(); if (!rs.length) return false;
  const clear = new Set(), creates = [], taken = new Set(), memH = new Map(), memV = new Map();
  rs.forEach((run, ri) => run.cells.forEach(([r, c]) => { clear.add(id(r, c)); (run.dir === 'h' ? memH : memV).set(id(r, c), ri); }));
  const pick = (run) => { for (const s of swapped || []) if (run.cells.some(([r, c]) => r === s[0] && c === s[1])) return s; return run.cells[Math.floor(run.cells.length / 2)]; };
  rs.forEach((run) => { if (run.cells.length >= 5) { const [r, c] = pick(run); creates.push({ r, c, k: 'rain', sp: 'rain' }); taken.add(run); } });
  memH.forEach((hi, i) => { if (memV.has(i)) { const h = rs[hi], v = rs[memV.get(i)]; if (taken.has(h) || taken.has(v)) return; const [r, c] = rc(i); creates.push({ r, c, k: h.k, sp: 'bomb' }); taken.add(h); taken.add(v); } });
  rs.forEach((run) => { if (run.cells.length === 4 && !taken.has(run)) { const [r, c] = pick(run); creates.push({ r, c, k: run.k, sp: run.dir === 'h' ? 'v' : 'h' }); taken.add(run); } });
  // specials already on the board that are part of a match go off
  const fire = new Set([...clear].filter((i) => { const [r, c] = rc(i); return grid[r][c]?.sp; }));
  creates.forEach((m) => { const i = id(m.r, m.c); if (!grid[m.r][m.c]?.sp) clear.delete(i); });
  if (fire.size) { const extra = new Set(fire); expand(extra); extra.forEach((i) => clear.add(i)); creates.forEach((m) => clear.delete(id(m.r, m.c))); }
  return applyClear(clear, creates);
}
function specialSwap(a, b, ra, ca, rb, cb) {
  const clear = new Set([id(ra, ca), id(rb, cb)]);
  const area = (r0, r1, c0, c1) => { for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) if (inB(y, x) && grid[y][x]) clear.add(id(y, x)); };
  if (a.k === 'rain' && b.k === 'rain') { area(0, ROWS - 1, 0, COLS - 1); sparkleSnd(); boom(); shake = 0.7; }
  else if (a.k === 'rain' || b.k === 'rain') {
    const o = a.k === 'rain' ? b : a, k = o.k; sparkleSnd();
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const f = grid[y][x]; if (f && f.k === k) { if (o.sp && !f.sp) f.sp = o.sp === 'bomb' ? 'bomb' : (Math.random() < 0.5 ? 'h' : 'v'); clear.add(id(y, x)); beams.push({ fromX: cellX(a.k === 'rain' ? cb : ca), fromY: cellY(a.k === 'rain' ? rb : ra), x: cellX(x), y: cellY(y), t: 0, zap: 1 }); } }
    (a.k === 'rain' ? a : b).sp = null;
  } else {
    const sa = a.sp, sb = b.sp; a.sp = null; b.sp = null; const r = rb, c = cb;
    const rocket = (s) => s === 'h' || s === 'v';
    if (rocket(sa) && rocket(sb)) { area(r, r, 0, COLS - 1); area(0, ROWS - 1, c, c); beams.push({ r, dir: 'h', t: 0, col: COL[a.k] }, { c, dir: 'v', t: 0, col: COL[b.k] }); zoom(); }
    else if (sa === 'bomb' && sb === 'bomb') { area(r - 2, r + 2, c - 2, c + 2); rings.push({ x: cellX(c), y: cellY(r), t: 0, c: '255,200,90', big: 2 }); boom(); shake = 0.7; }
    else { area(r - 1, r + 1, 0, COLS - 1); area(0, ROWS - 1, c - 1, c + 1); for (const d of [-1, 0, 1]) beams.push({ r: r + d, dir: 'h', t: 0, col: '#ffd27a' }, { c: c + d, dir: 'v', t: 0, col: '#ffd27a' }); boom(); zoom(); shake = 0.6; }
  }
  expand(clear); return applyClear(clear);
}
function collapse() {
  for (let c = 0; c < COLS; c++) {
    let w = ROWS - 1; for (let r = ROWS - 1; r >= 0; r--) { const f = grid[r][c]; if (!f) continue; if (w !== r) { grid[w][c] = f; grid[r][c] = null; f.fall = true; } w--; }
    for (let r = w; r >= 0; r--) { const f = mk(randType(), r - (w + 1) - 0.4, c); f.fall = true; grid[r][c] = f; }
  }
  phase = 'fall'; phaseT = 0;
}
const settled = () => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const f = grid[r][c]; if (f && (Math.abs(f.px - c) > 0.001 || Math.abs(f.py - r) > 0.001)) return false; } return true; };

/* ---------- swapping ---------- */
function trySwap(r1, c1, r2, c2) {
  if (phase !== 'idle' || state !== 'play' || !inB(r2, c2) || Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
  sel = null; hint = null; idleT = 0; const a = grid[r1][c1], b = grid[r2][c2]; grid[r1][c1] = b; grid[r2][c2] = a; swapA = [r1, c1]; swapB = [r2, c2];
  whoosh(); phase = 'swap'; phaseT = 0;
}
function afterSwap() {
  const [r1, c1] = swapA, [r2, c2] = swapB, a = grid[r2][c2], b = grid[r1][c1];   // a moved to (r2,c2), b to (r1,c1)
  const special = a.k === 'rain' || b.k === 'rain' || (a.sp && b.sp);
  if (special) { moves--; hud(); combo = 1; specialSwap(a, b, r2, c2, r1, c1); return; }
  if (runs().length) { moves--; hud(); combo = 1; resolveRuns([[r2, c2], [r1, c1]]); return; }
  grid[r1][c1] = a; grid[r2][c2] = b; buzz(); phase = 'unswap'; phaseT = 0;
}
function backToIdle() {
  combo = 1;
  if (rushing) { const sp = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c]?.sp && grid[r][c].k !== 'rain') sp.push(id(r, c)); if (sp.length) { const s = new Set(sp); expand(s); applyClear(s); return; } return winLevel(); }
  if (mode === 'a' && lvScore >= target) { level++; lvScore = 0; target = targetFor(level); aT += 10; hud(); texts.push({ x: W / 2, y: GY + S * ROWS * 0.45, s: `⏱ +10 seconds! Next target ${target}`, t: 0, banner: 1 }); ding(4); if (!findMove()) shuffle(); phase = 'idle'; idleT = 0; return; }
  if (lvScore >= target && !won) { won = true; rushing = true; rushLeft = Math.min(moves, 12); rushT = 0; phase = 'rush'; texts.push({ x: W / 2, y: GY + S * ROWS * 0.45, s: '🍓 Fruit Rush!', t: 0, banner: 1 }); ding(4); return; }
  if (moves <= 0) return loseLevel();
  if (!findMove()) shuffle();
  phase = 'idle'; idleT = 0;
}
function winLevel() {
  state = 'menu'; phase = 'idle'; const st = lvScore >= target * 1.8 ? 3 : lvScore >= target * 1.4 ? 2 : 1, earned = Math.floor(lvScore / 20);
  SAVE.stars += earned; SAVE.maxLvl = Math.max(SAVE.maxLvl || 1, level + 1); SAVE.best = Math.max(SAVE.best, score); persist(); $('hud').hidden = true;
  $('wHead').textContent = `Level ${level} complete!`; $('wStars').innerHTML = [1, 2, 3].map((i) => `<span style="color:${i <= st ? '#ffc85a' : 'rgba(255,255,255,.2)'}">★</span>`).join('');
  $('wScore').textContent = lvScore; $('wInfo').innerHTML = `Total this run: <b>${score}</b> · +${earned} ★ to spend`; $('sWin').hidden = false; ding(3); setTimeout(() => ding(4), 180);
}
function loseLevel() { state = 'menu'; phase = 'idle'; const earned = Math.floor(lvScore / 20); SAVE.stars += earned; persist(); endRun(`Out of moves on level ${level}`, earned); }
function endRun(reason, earned = 0) {
  $('hud').hidden = true; state = 'menu'; const BK = mode === 'a' ? 'bestA' : 'best', SK = mode === 'a' ? 'scoresA' : 'scores', isBest = score > SAVE[BK]; SAVE[BK] = Math.max(SAVE[BK], score); SAVE.games++;
  if (score > 0) SAVE[SK] = [...(SAVE[SK] || []), { s: score, d: Date.now() }].sort((a, b) => b.s - a.s).slice(0, 5); persist();
  $('eHead').textContent = reason; $('eScore').textContent = score;
  $('eInfo').innerHTML = (isBest && score > 0 ? '🎉 New high score! · ' : '🏆 Best ' + SAVE[BK] + ' · ') + (mode === 'a' ? `⚡ Arcade · reached level ${level}` : `Level ${level} needed ${target}, you got ${lvScore}`) + (earned ? ` · +${earned} ★` : '');
  $('eTopH').textContent = (mode === 'a' ? 'Your top Arcade games' : 'Your top Classic games') + ' · your best score is in the class league'; $('eTop').innerHTML = (SAVE[SK] || []).map((x, i) => `<li><span>${['🥇', '🥈', '🥉', '4', '5'][i]}</span><b>${x.s}</b><small>${new Date(x.d).toLocaleDateString()}</small></li>`).join('') || '<li>No games yet</li>';
  $('sWin').hidden = true; $('sEnd').hidden = false;
}
function pause() { if (state !== 'play') return; state = 'paused'; $('sPause').hidden = false; }
function resume() { if (state !== 'paused') return; state = 'play'; $('sPause').hidden = true; last = performance.now(); }

/* ---------- controls ---------- */
const cellAt = (x, y) => { const c = Math.floor((x - GX) / S), r = Math.floor((y - GY) / S); return inB(r, c) ? [r, c] : null; };
let pd = null;
cv.addEventListener('pointerdown', (e) => { if (state !== 'play') return; const p = cellAt(e.clientX, e.clientY); if (!p) { sel = null; return; } pd = { x: e.clientX, y: e.clientY, p, moved: false }; });
cv.addEventListener('pointermove', (e) => { if (!pd || pd.moved || state !== 'play') return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < S * 0.35) return; pd.moved = true;
  const [r, c] = pd.p; if (Math.abs(dx) > Math.abs(dy)) trySwap(r, c, r, c + Math.sign(dx)); else trySwap(r, c, r + Math.sign(dy), c); });
cv.addEventListener('pointerup', () => { if (!pd || state !== 'play') { pd = null; return; } if (!pd.moved && phase === 'idle') { const [r, c] = pd.p; if (sel && Math.abs(sel[0] - r) + Math.abs(sel[1] - c) === 1) trySwap(sel[0], sel[1], r, c); else sel = sel && sel[0] === r && sel[1] === c ? null : [r, c]; } pd = null; });
addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'p') state === 'play' ? pause() : resume(); });

/* ---------- update ---------- */
function update(dt) {
  t += dt; shake = Math.max(0, shake - dt * 1.8);
  for (const p of parts) { p.t += dt; p.vy += S * 22 * dt; p.vx *= 1 - 1.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.rot !== undefined) p.rot += dt * 8; }
  parts = parts.filter((p) => p.t < p.life && p.y < H + 40);
  splats.forEach((s) => (s.t += dt)); splats = splats.filter((s) => s.t < 5);
  pops.forEach((p) => (p.t += dt)); pops = pops.filter((p) => p.t < 0.22);
  texts.forEach((x) => (x.t += dt)); texts = texts.filter((x) => x.t < (x.banner ? 1.8 : 1));
  rings.forEach((x) => (x.t += dt)); rings = rings.filter((x) => x.t < 0.5);
  beams.forEach((x) => (x.t += dt)); beams = beams.filter((x) => x.t < 0.4);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const f = grid[r][c]; if (!f) continue; f.sc = lerp(f.sc, 1, 1 - Math.exp(-dt * 12));
    if (f.fall && f.py < r) { f.vy += 38 * dt; f.py = Math.min(r, f.py + f.vy * dt); if (f.py >= r) { f.vy = 0; f.fall = false; f.sc = 0.85; } }
    else { const sp = 8 * dt; f.py += clamp(r - f.py, -sp, sp); f.fall = false; f.vy = 0; }
    f.px += clamp(c - f.px, -8 * dt, 8 * dt); }
  if (state !== 'play') return;
  if (!BREAK.FREE) { if (document.visibilityState === 'visible') BREAK.add(dt); saveT += dt; if (saveT > 3) { saveT = 0; persist(); } const l = playLeft(); $('hClock').textContent = `⏱ ${Math.floor(l / 60)}:${p2(Math.floor(l % 60))}`; $('hClock').classList.toggle('low', l < 60); if (l <= 0) { endRun("Time's up – break time is over!"); lockCheck(); return; } }
  if (mode === 'a' && phase !== 'clear') { aT -= dt; if (aT <= 0) { aT = 0; hud(); endRun("Time's up!"); return; } if (Math.floor(aT * 4) !== Math.floor((aT + dt) * 4)) hud(); }
  phaseT += dt;
  if (phase === 'swap' && settled()) afterSwap();
  else if (phase === 'unswap' && settled()) { phase = 'idle'; }
  else if (phase === 'clear' && phaseT > 0.18) collapse();
  else if (phase === 'fall' && settled()) { combo++; if (!resolveRuns(null)) backToIdle(); }
  else if (phase === 'rush') { rushT += dt; if (rushT > 0.14) { rushT = 0; if (rushLeft > 0) { const cand = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] && !grid[r][c].sp) cand.push([r, c]); if (cand.length) { const [r, c] = cand[Math.floor(Math.random() * cand.length)]; grid[r][c].sp = Math.random() < 0.5 ? 'h' : 'v'; grid[r][c].sc = 1.6; tone(700 + (12 - rushLeft) * 60, 0.1, 0.06, 'triangle'); } rushLeft--; moves = Math.max(0, moves - 1); hud(); } else { phase = 'idle'; backToIdle(); } } }
  else if (phase === 'idle') { idleT += dt; if (idleT > 5 && !hint) hint = findMove(); }
  // combo resets when the board stops moving
  if (phase === 'idle') combo = 1;
}

/* ---------- drawing ---------- */
function drawFruit(k, x, y, size, sq = 1, alpha = 1, sp = null) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y + size * (1 - sq) * 0.35); ctx.scale(1 + (1 - sq) * 0.6, sq);
  if (k === 'rain') {
    const r = size * 0.42; for (let i = 0; i < 6; i++) { ctx.fillStyle = `hsl(${(i * 60 + t * 120) % 360},95%,${60 + i * 3}%)`; ctx.beginPath(); ctx.arc(0, 0, r * (1 - i * 0.14), 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.22, r * 0.13, -0.6, 0, 7); ctx.fill();
    for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; star(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, r * 0.16); }
  } else {
    if (sp === 'bomb') { const g = 0.5 + 0.5 * Math.sin(t * 6); ctx.fillStyle = `rgba(255,210,90,${0.35 + 0.25 * g})`; ctx.beginPath(); ctx.arc(0, 0, size * 0.5, 0, 7); ctx.fill(); }
    const im = IMG[k]; if (im) ctx.drawImage(im, -size / 2, -size / 2, size, size); else { ctx.fillStyle = COL[k] || '#f90'; ctx.beginPath(); ctx.arc(0, 0, size * 0.4, 0, 7); ctx.fill(); }
    if (sp === 'h' || sp === 'v') {
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, size * 0.42, 0, 7); ctx.clip(); if (sp === 'v') ctx.rotate(Math.PI / 2);
      ctx.fillStyle = 'rgba(255,255,255,.75)'; for (const yy of [-0.22, 0, 0.22]) ctx.fillRect(-size / 2, size * yy - size * 0.045, size, size * 0.09); ctx.restore();
      ctx.fillStyle = '#fff'; const a = sp === 'h' ? 0 : Math.PI / 2; for (const d of [-1, 1]) { ctx.save(); ctx.rotate(a); ctx.translate(d * size * 0.5, 0); ctx.beginPath(); ctx.moveTo(d * size * 0.1, 0); ctx.lineTo(-d * size * 0.02, -size * 0.08); ctx.lineTo(-d * size * 0.02, size * 0.08); ctx.fill(); ctx.restore(); }
    }
    if (sp === 'bomb') { ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = Math.max(2, size * 0.05); ctx.setLineDash([size * 0.09, size * 0.07]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); ctx.arc(0, 0, size * 0.47, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  }
  ctx.restore();
}
function star(x, y, r) { ctx.fillStyle = '#fff'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * 0.35 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.fill(); }
function splatShape(s) {
  const a = Math.max(0, 1 - s.t / 5) * 0.5; ctx.fillStyle = s.col; ctx.globalAlpha = a; ctx.beginPath();
  for (let i = 0; i <= 16; i++) { const an = i / 16 * Math.PI * 2, q = s.r * (0.75 + 0.35 * Math.sin(an * 3 + s.seed) * Math.cos(an * 2 + s.seed * 2)); ctx.lineTo(s.x + Math.cos(an) * q, s.y + Math.sin(an) * q); }
  ctx.fill(); for (let i = 0; i < 4; i++) { const an = s.seed + i * 1.7; ctx.beginPath(); ctx.arc(s.x + Math.cos(an) * s.r * 1.3, s.y + Math.sin(an) * s.r * 1.3, s.r * 0.12, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function burst(x, y, hex, n, power) {
  const [r, g, b] = rgb(hex);
  for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), v = rnd(2, 7) * S * power; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - S * 3, r: rnd(0.04, 0.1) * S, col: `rgb(${Math.min(255, r + rnd(-20, 40))},${Math.min(255, g + rnd(-20, 40))},${Math.min(255, b + rnd(-20, 30))})`, life: rnd(0.45, 0.9), t: 0 }); }
  for (let i = 0; i < 3; i++) { const a = rnd(0, Math.PI * 2), v = rnd(1.5, 4) * S * power; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - S * 2, r: rnd(0.1, 0.17) * S, col: `rgba(${r},${g},${b},.95)`, life: rnd(0.5, 1), t: 0, chunk: 1, rot: rnd(0, 6) }); }
}
function draw() {
  ctx.save(); if (shake > 0) ctx.translate(rnd(-1, 1) * shake * S * 0.22, rnd(-1, 1) * shake * S * 0.22);
  ctx.drawImage(background(), 0, 0, W, H);
  const gw = S * COLS, gh = S * ROWS;
  // target bar
  if (state !== 'menu' || !$('sWin').hidden) {
    const bx = GX, by = NY + S * 0.12, bw = gw, bh = Math.max(20, S * 0.42), full = target * 1.8, f = clamp(lvScore / full, 0, 1);
    ctx.fillStyle = 'rgba(20,14,40,.6)'; rr(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
    if (f > 0) { const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#ff6b6b'); g.addColorStop(0.5, '#ffc85a'); g.addColorStop(1, '#7be07b'); ctx.fillStyle = g; rr(ctx, bx, by, Math.max(bh, bw * f), bh, bh / 2); ctx.fill(); }
    [1, 1.4, 1.8].forEach((m, i) => { const x = bx + bw * (m / 1.8) - (i === 2 ? bh * 0.6 : 0); ctx.font = `${Math.round(bh * 1.05)}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = lvScore >= target * m ? '#ffd24a' : 'rgba(255,255,255,.45)'; ctx.fillText('★', x, by + bh / 2 + 1); });
    ctx.fillStyle = '#fff7e6'; ctx.font = `800 ${Math.round(bh * 0.72)}px 'Baloo 2',system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.fillText(`🎯 ${lvScore} / ${target}`, bx + bh * 0.5, by + bh / 2 + 1);
  }
  ctx.save(); rr(ctx, GX, GY, gw, gh, Math.max(6, gw * 0.04)); ctx.clip(); splats.forEach(splatShape);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if ((r + c) % 2) { ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(GX + c * S, GY + r * S, S, S); }
  if (sel) { ctx.fillStyle = 'rgba(255,240,170,.28)'; rr(ctx, GX + sel[1] * S + 2, GY + sel[0] * S + 2, S - 4, S - 4, S * 0.2); ctx.fill(); }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const f = grid[r][c]; if (!f) continue;
    let x = GX + f.px * S + S / 2, y = GY + f.py * S + S / 2, z = f.sc;
    if (sel && sel[0] === r && sel[1] === c) z *= 1.1 + 0.04 * Math.sin(t * 10);
    if (hint && hint.some(([hr, hc]) => hr === r && hc === c)) { x += Math.sin(t * 18) * S * 0.05; z *= 1.05; }
    drawFruit(f.k, x, y, S * 0.9 * z, 1, 1, f.sp); }
  for (const b of beams) { const q = b.t / 0.4, a = 1 - q;
    if (b.zap) { ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.fromX, b.fromY); ctx.lineTo(b.x, b.y); ctx.stroke(); continue; }
    const [cr, cg, cb] = rgb(b.col || '#ffffff'); ctx.fillStyle = `rgba(255,255,255,${a * 0.9})`; const th = S * (0.25 + 0.5 * (1 - q));
    if (b.dir === 'h') { ctx.fillRect(GX, cellY(b.r) - th / 2, gw, th); ctx.fillStyle = `rgba(${cr},${cg},${cb},${a * 0.5})`; ctx.fillRect(GX, cellY(b.r) - th, gw, th * 2); }
    else { ctx.fillRect(cellX(b.c) - th / 2, GY, th, gh); ctx.fillStyle = `rgba(${cr},${cg},${cb},${a * 0.5})`; ctx.fillRect(cellX(b.c) - th, GY, th * 2, gh); } }
  ctx.restore();
  for (const p of pops) { const q = p.t / 0.22; drawFruit(p.k, p.x, p.y, S * 0.9 * (1 + q * 0.6), 1, 1 - q, p.sp); }
  for (const g of rings) { const q = g.t / 0.5; ctx.strokeStyle = `rgba(${g.c},${(1 - q) * 0.8})`; ctx.lineWidth = (g.big ? 7 : 4) * (1 - q) + 1; ctx.beginPath(); ctx.arc(g.x, g.y, S * (0.3 + q * (g.big ? 1.6 * g.big : 1.1)), 0, 7); ctx.stroke(); }
  for (const p of parts) { const a = 1 - p.t / p.life; ctx.globalAlpha = a; ctx.fillStyle = p.col; if (p.chunk) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); ctx.restore(); } else { ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * (1 + Math.min(1.5, Math.abs(p.vy) / (S * 20))), Math.atan2(p.vy, p.vx) + Math.PI / 2, 0, 7); ctx.fill(); } }
  ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const x of texts) {
    if (x.banner) { const a = x.t < 0.2 ? x.t / 0.2 : x.t > 1.4 ? (1.8 - x.t) / 0.4 : 1; ctx.globalAlpha = a; ctx.font = `800 ${Math.round(Math.min(S * 0.7, W / 13))}px 'Baloo 2',system-ui,sans-serif`; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(60,20,0,.6)'; ctx.strokeText(x.s, x.x, x.y); ctx.fillStyle = '#ffe3a0'; ctx.fillText(x.s, x.x, x.y); }
    else { const a = 1 - x.t; ctx.globalAlpha = a; ctx.font = `800 ${Math.round(S * (x.big ? 0.55 : 0.42))}px 'Baloo 2',system-ui,sans-serif`; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(50,20,0,.55)'; const y = x.y - x.t * S * 1.1; ctx.strokeText(x.s, x.x, y); ctx.fillStyle = x.big ? '#ffd24a' : '#fff'; ctx.fillText(x.s, x.x, y); }
  }
  ctx.globalAlpha = 1; ctx.restore();
}
let last = performance.now();
function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (state !== 'paused') update(dt); draw(); requestAnimationFrame(frame); }

/* ---------- star shop ---------- */
let tab = 'board';
function openShop() { ['sStart', 'sEnd', 'sWin'].forEach((id) => ($(id).hidden = true)); $('sShop').hidden = false; renderShop(); }
function renderShop() {
  $('shTot').textContent = SAVE.stars; document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  if (tab === 'board') {
    $('grid').innerHTML = BOARDS.map((it) => { const has = SAVE.own.board.includes(it.id), eq = SAVE.eq.board === it.id, can = SAVE.stars >= it.cost;
      return `<button class="it${eq ? ' eq' : ''}${!has ? ' lock' : ''}${!has && !can ? ' cant' : ''}" data-id="${it.id}"><canvas width="192" height="144" data-prev="${it.id}"></canvas><b>${it.name}</b><small>${eq ? '✓ In use' : has ? 'Tap to use' : '★ ' + it.cost}</small></button>`; }).join('');
    document.querySelectorAll('[data-prev]').forEach((c) => { const x = c.getContext('2d'); drawTheme(x, c.dataset.prev, 192, 144, 50, 18, 92, 112);
      const ks = ['apple', 'banana', 'grape', 'lime']; for (let i = 0; i < 7; i++) { const im = IMG[ks[(i * 3) % 4]]; if (im) x.drawImage(im, 50 + (i % 4) * 23, 107 - Math.floor(i / 4) * 23, 22, 22); } });
  } else {
    $('grid').innerHTML = PUPS.map((it) => { const lv = SAVE.pup[it.id], max = lv >= it.cost.length, cost = it.cost[lv], can = !max && SAVE.stars >= cost;
      return `<button class="it${max ? ' eq' : ''}${!max && !can ? ' cant' : ''}" data-id="${it.id}"><span class="pi">${it.i}</span><b>${it.name}</b><span class="lv">${it.cost.map((_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><small>${it.d}</small><small>${max ? '✓ Got it all' : '★ ' + cost}</small></button>`; }).join('');
  }
}
$('grid').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (!b) return; const id = b.dataset.id; audioStart();
  if (tab === 'board') { const it = byId(BOARDS, id); if (!SAVE.own.board.includes(id)) { if (SAVE.stars < it.cost) return nope(b); SAVE.stars -= it.cost; SAVE.own.board.push(id); ding(2); } SAVE.eq.board = id; bgCache = null; }
  else { const it = PUPS.find((q) => q.id === id), lv = SAVE.pup[id]; if (lv >= it.cost.length) return; if (SAVE.stars < it.cost[lv]) return nope(b); SAVE.stars -= it.cost[lv]; SAVE.pup[id]++; ding(2); }
  persist(); renderShop(); });
const nope = (b) => b.animate?.([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 250);
document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; renderShop(); }));

/* ---------- buttons ---------- */
let shopBack = 'home';
const home = () => { $('sTime').textContent = BREAK.FREE ? 'No time limit for you' : (() => { const m = Math.ceil(playLeft() / 60); return `⏱ ${m} minute${m === 1 ? '' : 's'} of break time left`; })(); ['sEnd', 'sShop', 'sPause', 'sWin'].forEach((id) => ($(id).hidden = true)); $('hud').hidden = true; state = 'menu'; $('sStart').hidden = false; $('sTot').textContent = SAVE.stars; $('sBest').textContent = SAVE.best + ' · Arcade ' + SAVE.bestA;
  const m = SAVE.maxLvl || 1; $('bPlay').textContent = m > 1 ? `Classic · level ${m} ▸` : 'Classic ▸'; $('rowRestart').hidden = m <= 1; };
$('bPlay').onclick = () => startRun(SAVE.maxLvl || 1); $('bFrom1').onclick = () => startRun(1); $('bAgain').onclick = () => (mode === 'a' ? startArcade() : startRun(level)); $('bArcade').onclick = startArcade;
$('bNext').onclick = () => startLevel(level + 1);
$('bShop').onclick = () => { shopBack = 'home'; openShop(); }; $('bShop2').onclick = () => { shopBack = 'home'; openShop(); }; $('bShop3').onclick = () => { shopBack = 'win'; openShop(); };
$('bShopBack').onclick = () => { if (shopBack === 'win') { $('sShop').hidden = true; $('sWin').hidden = false; } else home(); };
$('bHome').onclick = home; $('bHome2').onclick = () => { endRun('Well done!'); home(); };
$('bPause').onclick = pause; $('bResume').onclick = resume; $('bQuit').onclick = () => { $('sPause').hidden = true; endRun('Game ended'); };
$('bSound').onclick = () => { soundOn = !soundOn; try { localStorage.setItem(KEY + '.snd', soundOn ? '1' : '0'); } catch (e) {} $('bSound').textContent = soundOn ? '🔊' : '🔈'; if (soundOn) audioStart(); };
$('bSound').textContent = soundOn ? '🔊' : '🔈';
$('nashSel').innerHTML = `<option value="shuffle">Shuffle all</option>` + NASHEEDS.map((x, i) => `<option value="${i}">${x.n}</option>`).join('') + `<option value="off">Off</option>`;
$('nashSel').value = SAVE.nm.sel; $('nashVol').value = Math.round(SAVE.nm.vol * 100);
$('nashSel').onchange = (e) => { SAVE.nm.sel = e.target.value; persist(); naPlay(true); };
$('nashVol').oninput = (e) => { SAVE.nm.vol = e.target.value / 100; persist(); naVol(); };
$('bNash').onclick = () => { SAVE.nm.sel = SAVE.nm.sel === 'off' ? 'shuffle' : 'off'; $('nashSel').value = SAVE.nm.sel; persist(); naPlay(true); };
window.__FC = { get grid() { return grid; }, get phase() { return phase; }, get state() { return state; }, get score() { return score; }, get lv() { return lvScore; }, get moves() { return moves; }, geo: () => [GX, GY, S], findMove, trySwap, setMoves: (m) => (moves = m) };
document.querySelectorAll('.toApp').forEach((b) => (b.onclick = () => { persist(); location.href = /menu/i.test(b.textContent) ? '../break/index.html' : '../index.html'; }));
addEventListener('pagehide', persist);
if (BREAK.FREE) $('hClock').textContent = '⭐ no limit';
naShow(); home(); lockCheck();
requestAnimationFrame(frame);
}

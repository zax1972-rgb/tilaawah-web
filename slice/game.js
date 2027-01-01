{
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = (id) => document.getElementById(id);
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
let W = 0, H = 0, DPR = 1, R = 40, board = null;
function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); R = clamp(Math.max(Math.min(W, H) * 0.11, Math.max(W, H) * 0.045), 34, 80); board = null; }
addEventListener('resize', resize); resize();

/* ---------- SchoolTilaawah: Break time! – shared play time for all the games, earned by reading (breaktime.js) ---------- */
const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const NEED = 15 * 60, LIMIT = 15 * 60;
const p2 = (n) => String(n).padStart(2, '0'), today = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const OPT = J('qr.opt', {}), CLS = J('qr.cls', {}), FBS = J('qr.fbS', {}), FREE = OPT.role === 'teacher' || !!FBS.tch || /ex[\s-]*students?/i.test(CLS.cname || '') || !!(window.BREAK && BREAK.EIDDAY);   // teachers and Ex-Students: always open, no time limit
const readToday = () => { const d = (J('qr.log', {})[today()]) || {}; return Math.max(0, (d.t || 0) - (d.qg || 0)); };
/* ---------- saved progress; the app sends the best Classic and Arcade scores to the class league ---------- */
const KEY = 'qr.fs';
const DEF = { stars: 0, bestC: 0, bestA: 0, fruit: 'apple', own: { blade: ['white'], board: ['wood'] }, eq: { blade: 'white', board: 'wood' }, games: 0, scores: { c: [], a: [] }, nm: { sel: 'shuffle', vol: 0.5 } };
let SAVE; try { SAVE = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { SAVE = JSON.parse(JSON.stringify(DEF)); }
SAVE.nm = Object.assign({ sel: 'shuffle', vol: 0.5 }, SAVE.nm || {}); SAVE.scores = Object.assign({ c: [], a: [] }, SAVE.scores || {});
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };
SAVE.fruit = CLS.fruit || SAVE.fruit || 'apple';   // the pupil's own fruit is the crowned one
if (!SAVE.day || SAVE.day.d !== today()) SAVE.day = { d: today(), s: 0 };
const playLeft = () => BREAK.left();
let saveT = 0;

const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- fruit pictures: every fruit from the Fruitful Deeds artwork ---------- */
const FA = window.FRUITART, IMG = {};
function raster(k) { if (IMG[k]) return; IMG[k] = null; const svg = FA.fruit(k).replace('<svg class="fruit"', '<svg width="200" height="200"'); const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 200; c.height = 200; c.getContext('2d').drawImage(im, 0, 0, 200, 200); IMG[k] = c; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
FA.FRUITS.forEach((f) => raster(f.k));

/* ---------- blades and boards (bought with stars) ---------- */
const BLADES = [
  { id: 'white', name: 'Classic', cost: 0, c: ['255,255,255'] },
  { id: 'fire', name: 'Fire', cost: 80, c: ['255,200,60', '255,90,30'] },
  { id: 'emerald', name: 'Emerald', cost: 160, c: ['120,255,170', '30,160,90'] },
  { id: 'rainbow', name: 'Rainbow', cost: 260, rainbow: 1 },
  { id: 'star', name: 'Starlight', cost: 400, c: ['200,220,255', '120,140,255'], sparkle: 1 }
];
const BOARDS = [
  { id: 'wood', name: 'Wooden board', cost: 0 },
  { id: 'tiles', name: 'Souk tiles', cost: 120 },
  { id: 'marble', name: 'Marble', cost: 220 },
  { id: 'night', name: 'Night sky', cost: 350 }
];
const byId = (a, id) => a.find((x) => x.id === id) || a[0];

/* ---------- sound ---------- */
let AC = null, soundOn = true; try { soundOn = localStorage.getItem(KEY + '.snd') !== '0'; } catch (e) {}
function audioStart() { if (AC || !soundOn) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
function tone(freq, dur, vol, type = 'sine', slide = 0) { if (!AC || !soundOn) return; const now = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(freq, now); if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, now + dur); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, now + dur); o.connect(g); g.connect(AC.destination); o.start(now); o.stop(now + dur + 0.05); }
function noise(dur, vol, f1, f2) { if (!AC || !soundOn) return; const n = AC.sampleRate * dur, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(f1, AC.currentTime); f.frequency.exponentialRampToValueAtTime(f2, AC.currentTime + dur); const g = AC.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); }
let lastSwish = 0;
const swish = () => { if (!AC) return; const n = AC.currentTime; if (n - lastSwish < 0.18) return; lastSwish = n; noise(0.18, 0.25, 800, 3000); };
const splat = () => { noise(0.22, 0.5, 900, 300); tone(220 + Math.random() * 80, 0.12, 0.05, 'triangle', 0.6); };
const boom = () => { naDip(); noise(0.6, 0.9, 400, 60); tone(90, 0.5, 0.25, 'triangle', 0.4); };
const ding = (i = 0) => tone([784, 988, 1175, 1319, 1568][Math.min(4, i)], 0.35, 0.08);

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

/* ---------- state ---------- */
let state = 'menu', mode = 'c', t = 0, gameT = 0, score = 0, lives = 3, timeLeft = 60, slow = 0, frenzy = 0, dbl = 0, nextWave = 1, shake = 0, flash = 0;
let objs = [], halves = [], splats = [], drops = [], pops = [], trail = [], combo = [], comboT = 0, down = false, last = null, sliced = 0, best = 0;
const G = () => H * 1.35;   // gravity (pixels per second²) so throws feel the same on any screen

function startGame(m) {
  if (lockCheck()) return; BREAK.play('slc');
  mode = m; t = 0; gameT = 0; score = 0; lives = 3; timeLeft = 60; slow = 0; frenzy = 0; dbl = 0; nextWave = 0.8; shake = 0; flash = 0;
  objs = []; halves = []; splats = []; drops = []; pops = []; trail = []; combo = []; sliced = 0; best = 0;
  state = 'play'; ['sStart', 'sEnd', 'sShop', 'sPause'].forEach((id) => ($(id).hidden = true)); $('hud').hidden = false;
  $('hTime').hidden = mode !== 'a'; $('hLives').hidden = mode !== 'c'; $('hBest').textContent = '🏆 ' + (mode === 'c' ? SAVE.bestC : SAVE.bestA);
  hud(); audioStart(); AC?.resume?.();
}
function endGame(reason) {
  if (state !== 'play' && state !== 'ending') return;
  state = 'menu'; const k = mode === 'c' ? 'bestC' : 'bestA', isBest = score > SAVE[k], earned = Math.floor(score / 10);
  SAVE[k] = Math.max(SAVE[k], score); SAVE.stars += earned; SAVE.games++;
  if (score > 0) SAVE.scores[mode] = [...(SAVE.scores[mode] || []), { s: score, d: Date.now() }].sort((a, b) => b.s - a.s).slice(0, 5);
  persist();
  $('hud').hidden = true;
  $('eHead').textContent = reason;
  $('eScore').textContent = score;
  $('eInfo').textContent = `${sliced} fruit sliced · best combo ${best} · +${earned} ★` + (isBest && score ? ' · 🏆 New high score!' : '');
  $('eTopHead').textContent = (mode === 'c' ? 'Your top Classic games' : 'Your top Arcade games') + ' – your best ever stays in the class league';
  $('eTop').innerHTML = (SAVE.scores[mode] || []).map((r, i) => `<li><span>${['🥇', '🥈', '🥉', '4', '5'][i]}</span><b>${r.s}</b><small>${new Date(r.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></li>`).join('');
  $('sEnd').hidden = false; lockCheck();
}
function pause() { if (state !== 'play') return; state = 'paused'; $('sPause').hidden = false; }
function resume() { if (state !== 'paused') return; state = 'play'; $('sPause').hidden = true; frame.last = performance.now(); }
function hud() { $('hScore').textContent = score; $('hLives').innerHTML = mode === 'c' ? [0, 1, 2].map((i) => `<span style="opacity:${i < 3 - lives ? 1 : 0.25}">❌</span>`).join('') : ''; if (mode === 'a') $('hTime').innerHTML = `⏱ <b>${Math.ceil(timeLeft)}</b>`; }

/* ---------- throwing fruit ---------- */
const SPECIAL = { freeze: ['#74c0fc', '❄️'], frenzy: ['#ffa94d', '🔥'], double: ['#b197fc', '×2'] };
function toss(opts = {}) {
  const fromSide = opts.side, x = fromSide ? (fromSide < 0 ? -R : W + R) : rnd(W * 0.15, W * 0.85);
  const peak = rnd(H * 0.12, H * 0.42), y0 = fromSide ? rnd(H * 0.35, H * 0.7) : H + R;
  const vy = -Math.sqrt(2 * G() * Math.max(40, y0 - peak)), tUp = -vy / G();
  const tx = fromSide ? rnd(W * 0.3, W * 0.7) : clamp(x + rnd(-W * 0.25, W * 0.25), W * 0.15, W * 0.85), vx = (tx - x) / (tUp * (fromSide ? 1.2 : 1.6));
  const o = { k: opts.k || 'fruit', f: opts.f || FA.FRUITS[Math.floor(Math.random() * FA.FRUITS.length)].k, x, y: y0, vx, vy, rot: rnd(0, 6), vr: rnd(-3, 3), r: R * (opts.k === 'devil' ? 0.95 : rnd(0.85, 1.15)), sp: opts.sp };
  objs.push(o); return o;
}
function wave() {
  const lvl = Math.min(1, gameT / 90), n = 1 + Math.floor(Math.random() * (2 + lvl * 4));
  const devilChance = mode === 'c' ? 0.08 + lvl * 0.14 : 0.12 + lvl * 0.1;
  for (let i = 0; i < n; i++) setTimeout(() => { if (state !== 'play') return; const r = Math.random();
    if (r < devilChance && gameT > 4) toss({ k: 'devil' });
    else if (mode === 'a' && r < devilChance + 0.07) toss({ sp: ['freeze', 'frenzy', 'double'][Math.floor(Math.random() * 3)] });
    else if (r > 0.96) toss({ f: SAVE.fruit, sp: 'mine' });   // the pupil's own fruit, with a crown: 10 points
    else toss(); }, i * rnd(80, 260));
  if (n >= 2) tone(330, 0.15, 0.04, 'triangle', 1.5);
  return Math.max(0.65, 1.7 - lvl * 1.0) + rnd(0, 0.5);
}

/* ---------- slicing ---------- */
function segHits(ax, ay, bx, by, o) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, u = clamp(((o.x - ax) * dx + (o.y - ay) * dy) / L, 0, 1), px = ax + u * dx - o.x, py = ay + u * dy - o.y; return px * px + py * py < o.r * o.r * 0.9; }
/* pieces: every cut fruit piece can be cut again into smaller pieces (up to 4 cuts), each cut worth more points */
const MAXGEN = 4;
const circlePoly = (R) => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [Math.cos(a) * R, Math.sin(a) * R]; });
function clipHalf(poly, nx, ny, d) {   // keep the part where nx*x + ny*y <= d
  const out = []; for (let i = 0; i < poly.length; i++) { const P = poly[i], Q = poly[(i + 1) % poly.length], a = nx * P[0] + ny * P[1] - d, b = nx * Q[0] + ny * Q[1] - d;
    if (a <= 0) out.push(P); if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t, 1]); } }
  return out;
}
const polyArea = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const P = p[i], Q = p[(i + 1) % p.length]; a += P[0] * Q[1] - Q[0] * P[1]; } return Math.abs(a) / 2; };
const centroid = (p) => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
const ALPHA = {};
function alphaOf(k) { if (ALPHA[k] !== undefined) return ALPHA[k]; const c = IMG[k]; if (!c) return null; try { ALPHA[k] = c.getContext('2d').getImageData(0, 0, 200, 200).data; } catch (e) { ALPHA[k] = null; } return ALPHA[k]; }
function insidePoly(poly, x, y) { let inn = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn; } return inn; }
// the part of the cut line that goes through the fruit itself (in the piece's own frame): where the cut face is
function chordOf(h, A, B) {
  const R = h.R0 || h.r, al = alphaOf(h.f), L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
  // a long line through the piece, sampled every 1.5 px
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, span = R * 2.6; let t0 = null, t1 = null;
  for (let t = -span; t <= span; t += 1.5) { const x = mx + ux * t, y = my + uy * t; if (!insidePoly(h.poly, x, y)) continue;
    let solid = true; if (al) { const fx = x - h.ox, fy = y - h.oy, px = Math.round((fx / (R * 2.3) + 0.5) * 200), py = Math.round((fy / (R * 2.3) + 0.5) * 200); solid = px >= 0 && py >= 0 && px < 200 && py < 200 && al[(py * 200 + px) * 4 + 3] > 140; }
    else solid = Math.hypot(x - h.ox, y - h.oy) < R;
    if (solid) { if (t0 === null) t0 = t; t1 = t; } }
  if (t0 === null || t1 - t0 < 4) return null;
  return [[mx + ux * t0, my + uy * t0], [mx + ux * t1, my + uy * t1]];
}
function spray(P, Q, dx, dy, f, gen) {
  const F = FA.BY[f] || FA.FRUITS[0], jc = window.FRUITINSIDE ? FRUITINSIDE(F).juice : F.c, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, n = Math.max(30, 90 - gen * 15);
  for (let i = 0; i < n && drops.length < 1400; i++) { const s = Math.random(), x = P[0] + (Q[0] - P[0]) * s, y = P[1] + (Q[1] - P[1]) * s, side = Math.random() < 0.5 ? -1 : 1, sp = rnd(140, 620);
    drops.push({ x, y, vx: ux * sp + -uy * side * rnd(20, 160), vy: uy * sp + ux * side * rnd(20, 160) - rnd(60, 200), life: rnd(0.7, 1.6), c: jc, r: rnd(1.6, 6), st: 1 }); }
  for (let i = 0; i < 10; i++) { const s = Math.random(); drops.push({ x: P[0] + (Q[0] - P[0]) * s, y: P[1] + (Q[1] - P[1]) * s, vx: ux * rnd(40, 140), vy: uy * rnd(40, 140) - 40, life: rnd(0.25, 0.45), c: jc, r: rnd(8, 14), mist: 1 }); }
}
function cutBeads(q, cx, cy, R) {   // little drops of juice sitting along the new cut edge: [x, y, size, how far it sags]
  const E = q.filter((p) => p[2]); if (E.length < 2) return [];
  const [A, B] = [E[0], E[E.length - 1]], n = Math.max(3, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / (R * 0.22)));
  return Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; return [A[0] + (B[0] - A[0]) * t - cx, A[1] + (B[1] - A[1]) * t - cy, R * rnd(0.05, 0.09), rnd(0.3, 1)]; });
}
function splitPiece(h, ax, ay, bx, by) {
  // the cut line in the piece's own (unrotated) frame
  const c = Math.cos(-h.rot), sn = Math.sin(-h.rot), loc = (x, y) => { const dx = x - h.x, dy = y - h.y; return [dx * c - dy * sn, dx * sn + dy * c]; };
  const A = loc(ax, ay), B = loc(bx, by), L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / L, ny = (B[0] - A[0]) / L, d = nx * A[0] + ny * A[1];
  const parts = [clipHalf(h.poly, nx, ny, d), clipHalf(h.poly, -nx, -ny, -d)];
  if (parts.some((q) => q.length < 3 || polyArea(q) < 30)) return false;
  const ch = chordOf(h, A, B);
  const wc = Math.cos(h.rot), ws = Math.sin(h.rot), wnx = nx * wc - ny * ws, wny = nx * ws + ny * wc;
  parts.forEach((q, i) => { const [cx, cy] = centroid(q), s = i ? 1 : -1, push = rnd(80, 150) * (1 - h.gen * 0.12);
    halves.push({ f: h.f, x: h.x + cx * wc - cy * ws, y: h.y + cx * ws + cy * wc, vx: h.vx * 0.5 + wnx * s * push, vy: Math.min(h.vy, 0) * 0.3 + wny * s * push - 70, rot: h.rot, vr: h.vr * 0.5 + s * rnd(2, 5),
      r: Math.sqrt(polyArea(q) / Math.PI), gen: h.gen + 1, ox: h.ox - cx, oy: h.oy - cy, poly: q.map((p) => [p[0] - cx, p[1] - cy, p[2]]), cool: 0.18, R0: h.R0 || h.r, wet: 1, ooze: 0, cut: ch ? cutBeads([[...ch[0], 1], [...ch[1], 1]], cx, cy, h.R0 || h.r) : [],
      faces: (h.faces || []).map((f) => ({ ...f, a: [f.a[0] - cx, f.a[1] - cy], b: [f.b[0] - cx, f.b[1] - cy] })).concat(ch ? [{ a: [ch[0][0] - cx, ch[0][1] - cy], b: [ch[1][0] - cx, ch[1][1] - cy], nx: i ? nx : -nx, ny: i ? ny : -ny, t0: t }] : []) }); });
  if (ch) { const wc2 = Math.cos(h.rot), ws2 = Math.sin(h.rot), w = (p) => [h.x + p[0] * wc2 - p[1] * ws2, h.y + p[0] * ws2 + p[1] * wc2]; spray(w(ch[0]), w(ch[1]), bx - ax, by - ay, h.f, h.gen); }
  return true;
}
function slicePiece(h, ax, ay, bx, by) {
  if (h.gen >= MAXGEN || h.cool > 0 || h.dead) return;
  if (!splitPiece(h, ax, ay, bx, by)) return;
  h.dead = 1; const F = FA.BY[h.f] || FA.FRUITS[0], jc = window.FRUITINSIDE ? FRUITINSIDE(F).juice : F.c, pts = (h.gen + 1) * (dbl > 0 ? 2 : 1);
  score += pts; hud(); sliced++; tone(500 + h.gen * 160, 0.08, 0.05, 'triangle');
  splats.push({ x: h.x, y: h.y, r: h.r * rnd(0.8, 1.1), c: jc, life: 5, seed: Math.random() * 100 });
  for (let i = 0; i < 6 + h.gen * 2; i++) drops.push({ x: h.x, y: h.y, vx: rnd(-260, 260), vy: rnd(-320, 60), life: rnd(0.4, 0.8), c: jc, r: rnd(2, 4.5) });
  pop(h.x, h.y - 10, (h.gen >= MAXGEN - 1 ? '✨ ' : '') + '+' + pts, h.gen >= MAXGEN - 1 ? '#ffe066' : '#fff', 0.7);
}
function slice(o, ax, ay, bx, by) {
  o.dead = 1; const ang = Math.atan2(by - ay, bx - ax), nx = -Math.sin(ang), ny = Math.cos(ang), F = FA.BY[o.f] || FA.FRUITS[0];
  if (o.k === 'devil') {
    boom(); shake = 0.5; flash = 0.6;
    for (let i = 0; i < 26; i++) drops.push({ x: o.x, y: o.y, vx: rnd(-420, 420), vy: rnd(-520, 120), life: 0.9, c: i % 2 ? '#ff6b3d' : '#ffd43b', r: rnd(3, 8) });
    for (let i = 0; i < 10; i++) drops.push({ x: o.x, y: o.y, vx: rnd(-120, 120), vy: rnd(-180, -40), life: 1.2, c: '#5c5470', r: rnd(10, 22), smoke: 1 });
    if (mode === 'c') { lives--; hud(); pop(o.x, o.y, 'Ouch!', '#ff8787'); if (lives <= 0) { state = 'ending'; setTimeout(() => endGame('Out of lives!'), 900); } }
    else { score = Math.max(0, score - 10); hud(); pop(o.x, o.y, '−10', '#ff8787'); }
    return;
  }
  splat(); sliced++;
  splitPiece({ f: o.f, x: o.x, y: o.y, vx: o.vx, vy: o.vy, rot: o.rot, vr: 0, r: o.r, gen: 0, ox: 0, oy: 0, poly: circlePoly(o.r * 1.15) }, ax, ay, bx, by);
  const jc = window.FRUITINSIDE ? FRUITINSIDE(F).juice : F.c; splats.push({ x: o.x, y: o.y, r: o.r * rnd(0.9, 1.3), c: jc, life: 6, seed: Math.random() * 100 });
  for (let i = 0; i < 30; i++) drops.push({ x: o.x, y: o.y, vx: rnd(-340, 340), vy: rnd(-420, 80), life: rnd(0.6, 1.2), c: jc, r: rnd(2.5, 7), st: 1 });
  let pts = (o.sp === 'mine' ? 10 : 1) * (dbl > 0 ? 2 : 1); score += pts; combo.push(o); comboT = 0.28;
  if (o.sp === 'mine') pop(o.x, o.y, '👑 +' + pts, '#ffe066');
  if (o.sp === 'freeze') { slow = 5; ding(2); pop(o.x, o.y, '❄️ Freeze!', '#a5d8ff'); }
  if (o.sp === 'frenzy') { frenzy = 4; ding(3); pop(o.x, o.y, '🔥 Frenzy!', '#ffc078'); }
  if (o.sp === 'double') { dbl = 7; ding(4); pop(o.x, o.y, '×2 Double!', '#d0bfff'); }
  hud();
}
function endCombo() {
  if (combo.length >= 3) { const n = combo.length, cx = combo.reduce((s, o) => s + o.x, 0) / n, cy = combo.reduce((s, o) => s + o.y, 0) / n, b = n * (dbl > 0 ? 2 : 1); score += b; best = Math.max(best, n); hud(); pop(cx, cy - 30, `${n} fruit combo! +${b}`, '#ffe066', 1.5); for (let i = 0; i < n; i++) setTimeout(() => ding(i), i * 70); }
  else if (combo.length) best = Math.max(best, combo.length);
  combo = [];
}
function pop(x, y, s, c, life = 1) { pops.push({ x: clamp(x, 80, W - 80), y: clamp(y, 80, H - 40), s, c, life, max: life }); }
const cut = (x, y) => {
  if (state !== 'play' || !last) { last = { x, y }; return; }
  const ax = last.x, ay = last.y, d = Math.hypot(x - ax, y - ay); trail.push({ x, y, life: 0.16 });
  if (d > 6) { swish(); for (const o of objs) if (!o.dead && segHits(ax, ay, x, y, o)) slice(o, ax, ay, x, y); for (const h of halves.slice()) if (!h.dead && h.gen < MAXGEN && h.cool <= 0 && segHits(ax, ay, x, y, h)) slicePiece(h, ax, ay, x, y); halves = halves.filter((h) => !h.dead); }
  last = { x, y };
};
addEventListener('pointerdown', (e) => { if (e.target !== cv) return; down = true; last = { x: e.clientX, y: e.clientY }; trail = [{ x: e.clientX, y: e.clientY, life: 0.16 }]; });
addEventListener('pointermove', (e) => { if (!down) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const ev of evs) cut(ev.clientX, ev.clientY); });
const up = () => { down = false; last = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('keydown', (e) => { if (e.code === 'Escape' || e.code === 'KeyP') state === 'play' ? pause() : resume(); });

/* ---------- update ---------- */
function update(dtReal) {
  t += dtReal;
  for (const p of trail) p.life -= dtReal; trail = trail.filter((p) => p.life > 0);
  if (state === 'menu') { if (Math.random() < dtReal * 0.9 && objs.length < 4) toss(); }
  if (state === 'paused') return;
  const dt = dtReal * (slow > 0 ? 0.4 : 1);
  if (state === 'play' && !FREE) { if (document.visibilityState === 'visible') BREAK.add(dtReal); saveT += dtReal; if (saveT > 3) { saveT = 0; persist(); } const l = playLeft(); $('hClock').textContent = `⏱ ${Math.floor(l / 60)}:${p2(Math.floor(l % 60))}`; $('hClock').classList.toggle('low', l < 60); if (l <= 0) { endGame("Time's up for today!"); return; } }
  if (state === 'play') {
    gameT += dtReal; slow = Math.max(0, slow - dtReal); dbl = Math.max(0, dbl - dtReal); frenzy = Math.max(0, frenzy - dtReal);
    if (mode === 'a') { timeLeft -= dtReal; if (timeLeft <= 0) { timeLeft = 0; hud(); state = 'ending'; objs.forEach((o) => (o.dead = o.dead || 0)); setTimeout(() => endGame("Time's up!"), 900); } else if (Math.floor(timeLeft * 4) !== Math.floor((timeLeft + dtReal) * 4)) hud(); }
    nextWave -= dt; if (nextWave <= 0) nextWave = wave();
    if (frenzy > 0 && Math.random() < dtReal * 7) toss({ side: Math.random() < 0.5 ? -1 : 1 });
    if (comboT > 0) { comboT -= dtReal; if (comboT <= 0) endCombo(); }
  }
  for (const o of objs) { o.vy += G() * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt;
    if (!o.dead && o.vy > 0 && o.y > H + o.r * 1.2) { o.dead = 1; if (state === 'play' && mode === 'c' && o.k === 'fruit') { lives--; hud(); pop(clamp(o.x, 60, W - 60), H - 60, 'Missed!', '#ff8787'); tone(180, 0.3, 0.08, 'triangle', 0.7); if (lives <= 0) { state = 'ending'; setTimeout(() => endGame('Out of lives!'), 900); } } } }
  objs = objs.filter((o) => !o.dead);
  for (const h of halves) { h.vy += G() * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; if (h.cool > 0) h.cool -= dt;
    if (h.wet > 0) { h.wet -= dt * 0.32; h.ooze -= dt;
      if (h.ooze <= 0 && h.cut && h.cut.length && drops.length < 1400) { h.ooze = rnd(0.008, 0.02); const b = h.cut[Math.floor(Math.random() * h.cut.length)], c = Math.cos(h.rot), sn = Math.sin(h.rot);
        const F = FA.BY[h.f] || FA.FRUITS[0]; drops.push({ x: h.x + b[0] * c - b[1] * sn, y: h.y + b[0] * sn + b[1] * c, vx: h.vx * 0.8 + rnd(-40, 40), vy: h.vy * 0.8 + rnd(30, 120), life: rnd(0.5, 1.1), c: window.FRUITINSIDE ? FRUITINSIDE(F).juice : F.c, r: rnd(2, 4.8) * clamp(h.wet + 0.4, 0.5, 1.2), st: 1 }); } } } halves = halves.filter((h) => h.y < H + h.r * 2);
  for (const d of drops) { d.life -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += (d.smoke ? -60 : d.mist ? 0 : G() * 0.8) * dt; if (d.st || d.mist) { const dr = 1 - (d.mist ? 3 : 0.9) * dt; d.vx *= dr; d.vy *= d.mist ? dr : 1 - 0.3 * dt; } if (d.mist) d.r += 30 * dt; } drops = drops.filter((d) => d.life > 0);
  for (const s of splats) s.life -= dtReal; splats = splats.filter((s) => s.life > 0);
  for (const p of pops) { p.life -= dtReal; p.y -= 40 * dtReal; } pops = pops.filter((p) => p.life > 0);
  shake = Math.max(0, shake - dtReal); flash = Math.max(0, flash - dtReal);
}

/* ---------- drawing ---------- */
function makeBoard(id, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (id === 'wood') { const n = Math.max(5, Math.round(w / 140)), pw = w / n; for (let i = 0; i < n; i++) { const g = x.createLinearGradient(i * pw, 0, (i + 1) * pw, 0), b = 120 + hash(i) * 30; g.addColorStop(0, `rgb(${b},${b * 0.62 | 0},${b * 0.35 | 0})`); g.addColorStop(0.5, `rgb(${b + 18},${(b + 18) * 0.62 | 0},${(b + 18) * 0.35 | 0})`); g.addColorStop(1, `rgb(${b - 10},${(b - 10) * 0.6 | 0},${(b - 10) * 0.33 | 0})`); x.fillStyle = g; x.fillRect(i * pw, 0, pw, h);
      x.strokeStyle = 'rgba(60,30,10,.18)'; x.lineWidth = 1.2; for (let k = 0; k < 9; k++) { x.beginPath(); const gx = i * pw + pw * (0.1 + 0.8 * hash(i * 9 + k)); x.moveTo(gx, 0); for (let y = 0; y <= h; y += 20) x.lineTo(gx + Math.sin(y * 0.01 + k + i) * 6, y); x.stroke(); }
      x.fillStyle = 'rgba(40,20,5,.5)'; x.fillRect(i * pw, 0, 2, h); }
    const v = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = v; x.fillRect(0, 0, w, h); }
  else if (id === 'tiles') { x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, w, h); const s = 70, cols = ['#1c7ed6', '#0b7285', '#e8590c', '#2f9e44'];
    for (let yy = 0; yy < h + s; yy += s) for (let xx = 0; xx < w + s; xx += s) { const c2 = cols[(xx / s + yy / s) % 4 | 0]; x.save(); x.translate(xx, yy); x.fillStyle = c2; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? s * 0.22 : s * 0.42; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.fill(); x.fillStyle = '#f4ecd8'; x.beginPath(); x.arc(0, 0, s * 0.12, 0, 7); x.fill(); x.restore(); }
    x.fillStyle = 'rgba(30,20,10,.35)'; x.fillRect(0, 0, w, h); }
  else if (id === 'marble') { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f1f3f5'); g.addColorStop(1, '#ced4da'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,120,140,.25)'; for (let k = 0; k < 14; k++) { x.lineWidth = rnd(0.6, 2.4); x.beginPath(); let px = rnd(0, w), py = rnd(0, h); x.moveTo(px, py); for (let i = 0; i < 12; i++) { px += rnd(-60, 120); py += rnd(-40, 80); x.lineTo(px, py); } x.stroke(); } x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, w, h); }
  else { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1230'); g.addColorStop(1, '#2a2160'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { x.globalAlpha = rnd(0.3, 1); x.beginPath(); x.arc(rnd(0, w), rnd(0, h), rnd(0.4, 1.6), 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#fff4d0'; x.beginPath(); x.arc(w * 0.82, h * 0.2, 34, 0, 7); x.fill(); x.fillStyle = '#0d1434'; x.beginPath(); x.arc(w * 0.82 + 14, h * 0.2 - 6, 30, 0, 7); x.fill(); }
  return c;
}
function drawFruit(o) {
  const img = IMG[o.f]; ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot);
  if (o.sp && SPECIAL[o.sp]) { const [c] = SPECIAL[o.sp], g = ctx.createRadialGradient(0, 0, o.r * 0.6, 0, 0, o.r * 1.7); g.addColorStop(0, c + 'cc'); g.addColorStop(1, c + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, o.r * 1.7, 0, 7); ctx.fill(); }
  if (img) ctx.drawImage(img, -o.r * 1.15, -o.r * 1.15, o.r * 2.3, o.r * 2.3); else { ctx.fillStyle = (FA.BY[o.f] || FA.FRUITS[0]).c; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, 7); ctx.fill(); }
  ctx.restore();
  if (o.sp === 'mine') crown(o.x, o.y - o.r * 1.05, o.r);
  if (o.sp && SPECIAL[o.sp]) { ctx.font = `800 ${Math.round(o.r * 0.7)}px 'Baloo 2',system-ui,'Apple Color Emoji','Segoe UI Emoji'`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.strokeText(SPECIAL[o.sp][1], o.x, o.y - o.r * 1.25); ctx.fillStyle = '#fff'; ctx.fillText(SPECIAL[o.sp][1], o.x, o.y - o.r * 1.25); }
}
function crown(x, y, r) { ctx.fillStyle = '#ffd43b'; ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - r * 0.45, y + r * 0.15); ctx.lineTo(x - r * 0.5, y - r * 0.25); ctx.lineTo(x - r * 0.22, y); ctx.lineTo(x, y - r * 0.35); ctx.lineTo(x + r * 0.22, y); ctx.lineTo(x + r * 0.5, y - r * 0.25); ctx.lineTo(x + r * 0.45, y + r * 0.15); ctx.closePath(); ctx.fill(); ctx.stroke(); }
function drawHalf(h) {
  const F = FA.BY[h.f] || FA.FRUITS[0], R = (h.R0 || h.r), IN = window.FRUITINSIDE ? FRUITINSIDE(F) : null;
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot);
  ctx.save(); ctx.beginPath(); h.poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip();
  if (IMG[h.f]) ctx.drawImage(IMG[h.f], h.ox - R * 1.15, h.oy - R * 1.15, R * 2.3, R * 2.3);
  // each cut face: an oval of the fruit's inside, as wide as the fruit is along the cut, opening up as the piece turns
  if (IN && h.faces) for (const f of h.faces) {
    const mx = (f.a[0] + f.b[0]) / 2, my = (f.a[1] + f.b[1]) / 2, hl = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]) / 2; if (hl < 2) continue;
    const e = clamp((t - f.t0) / 0.35, 0, 1), k = 0.1 + 0.26 * (1 - (1 - e) * (1 - e)), ang = Math.atan2(f.b[1] - f.a[1], f.b[0] - f.a[0]);
    // which way is "into the piece" in the face's own frame
    const sgn = Math.sign(-Math.sin(ang) * f.nx + Math.cos(ang) * f.ny) || 1;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(ang); ctx.translate(0, sgn * k * hl * 0.92); ctx.scale(1, k);
    ctx.beginPath(); ctx.arc(0, 0, hl, 0, 7); ctx.save(); ctx.clip(); const z = hl * 2 * 128 / 122; ctx.drawImage(IN.img, -z / 2, -z / 2, z, z);
    // a little shade on the far side of the face, so it sits in the fruit
    const sh = ctx.createLinearGradient(0, -sgn * hl, 0, sgn * hl); sh.addColorStop(0, 'rgba(0,0,0,.22)'); sh.addColorStop(.5, 'rgba(0,0,0,0)'); ctx.fillStyle = sh; ctx.fillRect(-hl, -hl, hl * 2, hl * 2); ctx.restore();
    ctx.lineWidth = 2 / k; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke(); ctx.restore(); }
  ctx.restore();
  // juice beading along the cut edge
  if (false && IN && h.cut && h.cut.length) { ctx.fillStyle = IN.juice; ctx.globalAlpha = 0.85 * clamp(h.wet, 0, 1);
    for (const b of h.cut) { ctx.beginPath(); ctx.ellipse(b[0], b[1] + b[3] * (1 - h.wet) * 6, b[2], b[2] * (1.1 + (1 - h.wet) * .8), 0, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 0.5 * clamp(h.wet, 0, 1); ctx.fillStyle = '#fff'; for (const b of h.cut) { ctx.beginPath(); ctx.arc(b[0] - b[2] * .3, b[1] - b[2] * .3, b[2] * .3, 0, 7); ctx.fill(); } }
  ctx.restore();
}
// a cheeky little devil (slicing it costs a life in Classic, 10 points in Arcade)
function drawDevil(o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot * 0.3); const s = o.r / 20; ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 34); g.addColorStop(0, 'rgba(255,60,60,.45)'); g.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill();
  ctx.strokeStyle = '#b01224'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(12, 10); ctx.quadraticCurveTo(28, 14 + Math.sin(t * 8) * 3, 26, -4); ctx.stroke(); ctx.fillStyle = '#b01224'; ctx.beginPath(); ctx.moveTo(26, -10); ctx.lineTo(31, -1); ctx.lineTo(21, -2); ctx.fill();
  const bg = ctx.createRadialGradient(-5, -6, 2, 0, 0, 20); bg.addColorStop(0, '#ff6b6b'); bg.addColorStop(1, '#d6102a'); ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 0, 17, 19, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe8cc'; ctx.beginPath(); ctx.moveTo(-11, -14); ctx.lineTo(-16, -28); ctx.lineTo(-4, -17); ctx.fill(); ctx.beginPath(); ctx.moveTo(11, -14); ctx.lineTo(16, -28); ctx.lineTo(4, -17); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-6, -4, 5, 5.5, 0, 0, 7); ctx.ellipse(6, -4, 5, 5.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-7, -3, 2.4, 0, 7); ctx.arc(5, -3, 2.4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(-2, -8); ctx.moveTo(11, -11); ctx.lineTo(2, -8); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 6, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // fizzing fuse sparks so it reads as "don't touch"
  for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#ffd43b', '#ff922b', '#fff'][i]; ctx.beginPath(); ctx.arc(Math.cos(t * 20 + i * 2) * 4, -30 + Math.sin(t * 17 + i) * 3, 2.2, 0, 7); ctx.fill(); }
  ctx.restore();
}
function drawSplat(s) {   // a soft, wet juice stain on the board: a few overlapping blobs and some speckles
  const a = clamp(s.life / 2, 0, 1) * 0.42; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = s.c;
  for (let i = 0; i < 7; i++) { const ang = hash(s.seed + i * 5) * 7, d = s.r * 0.45 * hash(s.seed + i * 7), rr = s.r * (0.32 + 0.3 * hash(s.seed + i * 11));
    const x = s.x + Math.cos(ang) * d, y = s.y + Math.sin(ang) * d, gg = ctx.createRadialGradient(x, y, rr * 0.2, x, y, rr); gg.addColorStop(0, s.c); gg.addColorStop(0.75, s.c); gg.addColorStop(1, s.c + '00');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); }
  ctx.fillStyle = s.c; for (let i = 0; i < 12; i++) { const ang = hash(s.seed + i * 3) * 7, d = s.r * (0.8 + 0.9 * hash(s.seed + i * 13)), rr = s.r * 0.05 * (1 + hash(s.seed + i)); ctx.beginPath(); ctx.arc(s.x + Math.cos(ang) * d, s.y + Math.sin(ang) * d, rr, 0, 7); ctx.fill(); }
  ctx.restore();
}
function drawTrail() {
  if (trail.length < 2) return; const B = byId(BLADES, SAVE.eq.blade);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let pass = 0; pass < 2; pass++) for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], f = b.life / 0.16, w = (pass ? 4 : 14) * f + 1;
    const col = B.rainbow ? `hsla(${(i * 25 + t * 300) % 360},95%,${pass ? 85 : 60}%,${f})` : `rgba(${B.c[pass ? 0 : B.c.length - 1]},${pass ? f : f * 0.5})`;
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    if (B.sparkle && pass && Math.random() < 0.3) { ctx.fillStyle = '#fff'; ctx.fillRect(b.x + rnd(-8, 8), b.y + rnd(-8, 8), 2, 2); } }
  ctx.restore();
}
function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000); frame.last = now;
  update(dt);
  ctx.save(); if (shake) ctx.translate(Math.sin(t * 70) * 10 * shake, Math.cos(t * 53) * 6 * shake);
  if (!board || board.id !== SAVE.eq.board) { board = makeBoard(SAVE.eq.board, Math.ceil(W), Math.ceil(H)); board.id = SAVE.eq.board; }
  ctx.drawImage(board, 0, 0, W, H);
  if (slow > 0) { ctx.fillStyle = `rgba(160,210,255,${Math.min(0.25, slow * 0.08)})`; ctx.fillRect(0, 0, W, H); }
  for (const s of splats) drawSplat(s);
  for (const h of halves) drawHalf(h);
  for (const o of objs) o.k === 'devil' ? drawDevil(o) : drawFruit(o);
  for (const d of drops) { ctx.globalAlpha = clamp(d.life * (d.smoke ? 0.6 : d.mist ? 1.1 : 1.4), 0, 1) * (d.mist ? 0.35 : 1); ctx.fillStyle = d.c; ctx.beginPath();
    if (d.st) { const sp = Math.hypot(d.vx, d.vy), l = d.r + Math.min(sp * 0.018, d.r * 3.2); ctx.ellipse(d.x, d.y, l, d.r, Math.atan2(d.vy, d.vx), 0, 7); ctx.fill(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(d.x - d.r * .3, d.y - d.r * .3, d.r * .3, 0, 7); }
    else ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  drawTrail();
  for (const p of pops) { const a = clamp(p.life / p.max * 1.5, 0, 1); ctx.globalAlpha = a; ctx.font = `800 ${Math.round(clamp(W / 20, 22, 40))}px 'Baloo 2',system-ui,'Apple Color Emoji','Segoe UI Emoji'`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(40,15,0,.75)'; ctx.strokeText(p.s, p.x, p.y); ctx.fillStyle = p.c; ctx.fillText(p.s, p.x, p.y); } ctx.globalAlpha = 1;
  if (dbl > 0 && state === 'play') { ctx.font = "800 18px 'Baloo 2',sans-serif"; ctx.textAlign = 'center'; ctx.fillStyle = '#d0bfff'; ctx.fillText(`×2 points · ${Math.ceil(dbl)}s`, W / 2, H - 24); }
  if (flash) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.6})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
  ctx.restore();
  requestAnimationFrame(frame);
}

/* ---------- shop ---------- */
let tab = 'blade';
function openShop() { ['sStart', 'sEnd'].forEach((id) => ($(id).hidden = true)); $('sShop').hidden = false; renderShop(); }
function renderShop() {
  $('shTot').textContent = SAVE.stars; document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  const list = tab === 'blade' ? BLADES : BOARDS, own = SAVE.own[tab];
  $('grid').innerHTML = list.map((it) => { const has = own.includes(it.id), eq = SAVE.eq[tab] === it.id, can = SAVE.stars >= it.cost; return `<button class="it${eq ? ' eq' : ''}${!has ? ' lock' : ''}${!has && !can ? ' cant' : ''}" data-id="${it.id}"><canvas width="192" height="144" data-prev="${it.id}"></canvas><b>${it.name}</b><small>${eq ? 'Using' : has ? 'Tap to use' : `★ ${it.cost}`}</small></button>`; }).join('');
  document.querySelectorAll('[data-prev]').forEach((c) => { const x = c.getContext('2d'), it = list.find((q) => q.id === c.dataset.prev);
    if (tab === 'board') { x.drawImage(makeBoard(it.id, 384, 288), 0, 0, 192, 144); return; }
    x.drawImage(makeBoard(SAVE.eq.board, 384, 288), 0, 0, 192, 144); x.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) for (let i = 1; i < 20; i++) { const f = i / 20, ax = 20 + (i - 1) * 8, ay = 110 - Math.sin((i - 1) / 19 * Math.PI) * 70, bx = 20 + i * 8, by = 110 - Math.sin(i / 19 * Math.PI) * 70;
      x.strokeStyle = it.rainbow ? `hsla(${i * 25},95%,${pass ? 85 : 60}%,${f})` : `rgba(${it.c[pass ? 0 : it.c.length - 1]},${pass ? f : f * 0.5})`; x.lineWidth = (pass ? 3 : 11) * f + 1; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); } });
}
$('grid').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (!b) return; const id = b.dataset.id, list = tab === 'blade' ? BLADES : BOARDS, it = list.find((q) => q.id === id), own = SAVE.own[tab];
  if (!own.includes(id)) { if (SAVE.stars < it.cost) { b.animate?.([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 250); return; } SAVE.stars -= it.cost; own.push(id); audioStart(); ding(2); }
  SAVE.eq[tab] = id; persist(); renderShop(); });
document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; renderShop(); }));

/* ---------- buttons ---------- */
let lastMode = 'c';
const home = () => { $('sTime').textContent = FREE ? 'No time limit for you' : (() => { const m = Math.ceil(playLeft() / 60); return `⏱ ${m} minute${m === 1 ? '' : 's'} of break time left`; })(); ['sEnd', 'sShop', 'sPause'].forEach((id) => ($(id).hidden = true)); $('sStart').hidden = false; $('sTot').textContent = SAVE.stars; $('sBestC').textContent = SAVE.bestC; $('sBestA').textContent = SAVE.bestA; };
$('bClassic').onclick = () => startGame((lastMode = 'c')); $('bArcade').onclick = () => startGame((lastMode = 'a')); $('bAgain').onclick = () => startGame(lastMode);
$('bShop').onclick = openShop; $('bShop2').onclick = openShop; $('bShopBack').onclick = home; $('bHome').onclick = home;
$('bPause').onclick = pause; $('bResume').onclick = resume; $('bQuit').onclick = () => { state = 'play'; endGame('Game ended'); };
$('bSound').onclick = () => { soundOn = !soundOn; try { localStorage.setItem(KEY + '.snd', soundOn ? '1' : '0'); } catch (e) {} $('bSound').textContent = soundOn ? '🔊' : '🔈'; if (soundOn) audioStart(); };
$('bSound').textContent = soundOn ? '🔊' : '🔈';
function lockCheck() {
  const r = readToday(), L = $('sLock'), show = (ic, h, txt) => { ['sStart', 'sEnd', 'sShop', 'sPause'].forEach((id) => ($(id).hidden = true)); L.hidden = false; $('lkIcon').textContent = ic; $('lkHead').textContent = h; $('lkText').textContent = txt; return true; };
  if (!FREE && !CLS.cid) return show('🍉', 'Fruity Slice is for pupils in a class', 'Join your class in SchoolTilaawah first – your teacher gives you the class code.');
  if (playLeft() <= 0) { ['sStart', 'sEnd', 'sShop', 'sPause'].forEach((id) => $(id) && ($(id).hidden = true)); L.hidden = false; $('lkIcon').textContent = BREAK.next() ? '⏳' : '🌙'; $('lkHead').textContent = BREAK.next() ? 'Break time is over – back to reading!' : "That's all your break time today"; $('lkText').textContent = BREAK.lockText(); return true; }
  return false;
}
document.querySelectorAll('.toApp').forEach((b) => (b.onclick = () => { persist(); location.href = /menu/i.test(b.textContent) ? '../break/index.html' : '../index.html'; }));
addEventListener('pagehide', persist);
if (FREE) $('hClock').textContent = '⭐ no limit';
$('nashSel').innerHTML = `<option value="shuffle">Shuffle all</option>` + NASHEEDS.map((x, i) => `<option value="${i}">${x.n}</option>`).join('') + `<option value="off">Off</option>`;
$('nashSel').value = SAVE.nm.sel; $('nashVol').value = Math.round(SAVE.nm.vol * 100);
$('nashSel').onchange = (e) => { SAVE.nm.sel = e.target.value; persist(); naPlay(true); };
$('nashVol').oninput = (e) => { SAVE.nm.vol = e.target.value / 100; persist(); naVol(); };
$('bNash').onclick = () => { SAVE.nm.sel = SAVE.nm.sel === 'off' ? 'shuffle' : 'off'; $('nashSel').value = SAVE.nm.sel; persist(); naPlay(true); };
naShow(); home(); lockCheck();
requestAnimationFrame(frame);
}

{
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
let W = 0, H = 0, DPR = 1;
function resize() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; }
addEventListener('resize', resize); resize();

/* ---------- fruit pictures ---------- */
const FA = window.FRUITART, FK = ['apple', 'banana', 'cherry', 'strawberry', 'grape', 'orange', 'lime', 'lemon', 'peach', 'pear', 'blueberry', 'kiwi', 'mango', 'watermelon', 'pineapple', 'plum'];
const IMG = {}, COL = {};
FK.forEach((k) => { const f = FA.BY[k] || FA.FRUITS[0]; COL[k] = f.c; const svg = FA.fruit(k).replace('<svg class="fruit"', '<svg width="96" height="96"'); const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 96; c.getContext('2d').drawImage(im, 0, 0, 96, 96); IMG[k] = c; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });

/* ---------- saved progress ---------- */
const KEY = 'qr.sn';   // the app sends the best score ever to the class league (🎮 Games tab)
let SAVE; try { SAVE = Object.assign({ best: 0, scores: [], bestA: 0, scoresA: [], games: 0, nm: { sel: 'shuffle', vol: 0.5 } }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { SAVE = { best: 0, scores: [], games: 0, nm: { sel: 'shuffle', vol: 0.5 } }; }
SAVE.nm = Object.assign({ sel: 'shuffle', vol: 0.5 }, SAVE.nm || {});
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };
const MYFRUIT = (() => { try { return (JSON.parse(localStorage.getItem('qr.cls') || '{}') || {}).fruit || ''; } catch (e) { return ''; } })();

/* ---------- sound ---------- */
let AC = null, soundOn = true; try { soundOn = localStorage.getItem(KEY + '.snd') !== '0'; } catch (e) {}
const audioStart = () => { if (AC || !soundOn) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} };
function tone(f, d, v, type = 'sine', slide = 0, delay = 0) { if (!AC || !soundOn) return; const t0 = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t0 + d); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02); }
function noise(d, v, f1, f2) { if (!AC || !soundOn) return; const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(f1, AC.currentTime); f.frequency.exponentialRampToValueAtTime(f2, AC.currentTime + d); const g = AC.createGain(); g.gain.value = v; s.connect(f).connect(g).connect(AC.destination); s.start(); }
let lastChomp = 0, chompI = 0; const CH = [523, 587, 659, 784, 880];
const chomp = () => { if (!AC) return; const n = AC.currentTime; if (n - lastChomp < 0.06) return; lastChomp = n; chompI = (chompI + 1) % CH.length; tone(CH[chompI], 0.09, 0.06, 'triangle', 1.4); };
const crash = () => { noise(0.5, 0.6, 600, 80); tone(200, 0.6, 0.15, 'sawtooth', 0.3); };
const gulp = () => { tone(300, 0.18, 0.08, 'sine', 1.8); noise(0.12, 0.2, 1500, 600); };

/* ---------- background nasheeds (vocals only) ---------- */
const NASHEEDS = [{ f: '../fruity/nasheeds/n1.mp3', n: 'Abadan in Naheed' }, { f: '../fruity/nasheeds/n2.mp3', n: 'Sharab al-Hub' }, { f: '../fruity/nasheeds/n3.mp3', n: 'Enta Malaak' }, { f: '../fruity/nasheeds/n4.mp3', n: 'al-Misk Faah' }, { f: '../fruity/nasheeds/n5.mp3', n: 'Nasheed 5' }, { f: '../fruity/nasheeds/n6.mp3', n: 'Emsah Dmo‘ak' }, { f: '../fruity/nasheeds/n7.mp3', n: 'Zalzil' }, { f: '../fruity/nasheeds/n8.mp3', n: 'Shahid' }, { f: '../fruity/nasheeds/n9.mp3', n: 'Sanookhoot' }, { f: '../fruity/nasheeds/n10.mp3', n: 'Matahat al-Hayah' }, { f: '../fruity/nasheeds/n11.mp3', n: 'Aneen' }, { f: '../fruity/nasheeds/n12.mp3', n: 'Ramadan Ahlan' }];
const NA = new Audio(); NA.preload = 'none'; let naIdx = -1;
const naVol = () => { NA.volume = clamp(SAVE.nm.vol, 0, 1); };
function naPick() { const s = SAVE.nm.sel; if (s === 'off') return -1; if (s !== 'shuffle') return +s; let i; do { i = Math.floor(Math.random() * NASHEEDS.length); } while (i === naIdx && NASHEEDS.length > 1); return i; }
function naPlay(restart) { const i = restart || naIdx < 0 ? naPick() : naIdx; if (i < 0) { NA.pause(); naShow(); return; } if (i !== naIdx || restart) { naIdx = i; NA.src = NASHEEDS[i].f; } naVol(); const p = NA.play(); if (p && p.catch) p.catch(() => {}); naShow(); }
NA.addEventListener('ended', () => naPlay(SAVE.nm.sel === 'shuffle'));
function naShow() { const on = SAVE.nm.sel !== 'off'; $('bNash').textContent = on ? '🎙️ on' : '🎙️ off'; $('nowPlaying').textContent = on && naIdx >= 0 ? 'Now playing: ' + NASHEEDS[naIdx].n : on ? '' : 'Nasheeds off'; }
addEventListener('pointerdown', () => { audioStart(); if (naIdx < 0 && SAVE.nm.sel !== 'off') naPlay(true); }, { once: true });
function quiet(hidden) { if (hidden) { NA.pause(); AC?.suspend?.(); if (state === 'play') pause(); } else { AC?.resume?.(); if (naIdx >= 0 && SAVE.nm.sel !== 'off') { const p = NA.play(); if (p && p.catch) p.catch(() => {}); } } }
document.addEventListener('visibilitychange', () => quiet(document.visibilityState !== 'visible'));
addEventListener('pagehide', () => quiet(true));

/* ---------- SchoolTilaawah: Break time! – shared play time for all the games, earned by reading (breaktime.js) ---------- */
const p2 = (n) => String(n).padStart(2, '0'), playLeft = () => BREAK.left(); let saveT = 0;
function lockCheck() {
  const L = $('sLock'), show = (ic, h, txt) => { ['sStart', 'sEnd', 'sPause'].forEach((id) => ($(id).hidden = true)); ['hud', 'board', 'bBoost'].forEach((id) => ($(id).hidden = true)); state = 'menu'; L.hidden = false; $('lkIcon').textContent = ic; $('lkHead').textContent = h; $('lkText').textContent = txt; return true; };
  if (!BREAK.FREE && !BREAK.inClass) return show('🐍', 'Fruit Snake is for pupils in a class', 'Join your class in SchoolTilaawah first – your teacher gives you the class code.');
  if (playLeft() <= 0) return show(BREAK.next() ? '⏳' : '🌙', BREAK.next() ? 'Break time is over – back to reading!' : "That's all your break time today", BREAK.lockText());
  return false;
}
/* ---------- the world ---------- */
const R = 1700;   // the playground is a big circle
const SKINS = [['#40c057', '#2f9e44'], ['#4dabf7', '#1c7ed6'], ['#ff922b', '#e8590c'], ['#f06595', '#c2255c'], ['#ffd43b', '#f08c00'], ['#845ef7', '#5f3dc4'], ['#20c997', '#087f5b'], ['#ff6b6b', '#c92a2a'], ['#74c0fc', '#1864ab'], ['#a9e34b', '#5c940d'], ['#e599f7', '#9c36b5'], ['#ffa94d', '#d9480f']];
const NAMES = ['Speedy Lime', 'Cheeky Cherry', 'Mighty Mango', 'Zippy Kiwi', 'Grumpy Grape', 'Bouncy Banana', 'Sneaky Plum', 'Happy Peach', 'Wiggly Pear', 'Sunny Lemon', 'Brave Berry', 'Jolly Melon', 'Turbo Apple', 'Swirly Orange'];
let mode = 'c', aT = 0, pts = 0;   // Classic = one life, score is your length · Arcade = 2 minutes, crash and you start again small, every fruit eaten counts
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let state = 'menu', t = 0, snakes = [], fruits = [], parts = [], texts = [], me = null, cam = { x: 0, y: 0, z: 1 }, aim = { x: 0, y: 0, on: false }, boost = false, killedBy = '';
const radOf = (m) => 7 + Math.sqrt(m) * 1.35, lenOf = (m) => Math.floor(10 + m * 1.1);
function mkSnake(x, y, bot, name, skin) {
  const a = rnd(0, 6.283), s = { x, y, a, ta: a, m: 12, segs: [], bot, name, skin, dead: false, boost: false, ate: [], think: 0, wan: rnd(0, 6.283), aggro: Math.random() < 0.2, glow: 0, safe: 0 };
  for (let i = 0; i < lenOf(s.m); i++) s.segs.push({ x: x - Math.cos(a) * i * 5, y: y - Math.sin(a) * i * 5 });
  return s;
}
const randIn = (rr) => { const a = rnd(0, 6.283), d = Math.sqrt(Math.random()) * rr; return [Math.cos(a) * d, Math.sin(a) * d]; };
function addFruit(x, y, v = 1, k) { fruits.push({ x, y, v, k: k || FK[Math.floor(Math.random() * FK.length)], ph: Math.random() * 6, born: t, sz: v > 1 ? 1 + Math.min(1.2, (v - 1) * 0.25) : 1 }); }
function spawnBot() { let x, y, tries = 0; do { [x, y] = randIn(R - 200); tries++; } while (tries < 30 && snakes.some((s) => !s.dead && Math.hypot(s.x - x, s.y - y) < 400)); const b = mkSnake(x, y, true, NAMES[Math.floor(Math.random() * NAMES.length)], SKINS[Math.floor(Math.random() * SKINS.length)]); b.m = rnd(8, 60); snakes.push(b); }
function startGame(m) {
  if (lockCheck()) return; BREAK.play('snake'); mode = m === 'a' ? 'a' : 'c'; aT = 120; pts = 0; $('hArc').hidden = mode !== 'a';
  snakes = []; fruits = []; parts = []; texts = []; t = 0; boost = false;
  const mySkin = MYFRUIT && COL[MYFRUIT] ? [COL[MYFRUIT], shade(COL[MYFRUIT], 0.7)] : SKINS[0];
  me = mkSnake(0, 0, false, 'You', mySkin); me.safe = 3; snakes.push(me);   // a few safe seconds at the start
  for (let i = 0; i < 12; i++) spawnBot();
  for (let i = 0; i < 420; i++) { const [x, y] = randIn(R - 30); addFruit(x, y); }
  cam = { x: 0, y: 0, z: 1 }; aim = { x: W / 2 + 100, y: H / 2, on: false };
  state = 'play'; ['sStart', 'sEnd', 'sPause'].forEach((id) => ($(id).hidden = true)); $('hud').hidden = false; $('board').hidden = false; $('bBoost').hidden = false; audioStart(); AC?.resume?.(); hud();
}
function shade(hex, f) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return `rgb(${Math.round(r * f)},${Math.round(g * f)},${Math.round(b * f)})`; }
const score = (s) => (s === me && mode === 'a' ? Math.floor(pts) : Math.floor(s.m * 10));
function hud() { $('hScore').textContent = me ? score(me) : 0; $('hBest').textContent = '🏆 ' + Math.max(mode === 'a' ? SAVE.bestA : SAVE.best, me ? score(me) : 0); $('hArc').textContent = '⏱ ' + mmss(Math.max(0, aT)); $('hArc').classList.toggle('low', aT < 15); }

/* ---------- a grid of body pieces, to find bumps quickly ---------- */
const CELL = 80; let grid = new Map();
const gk = (x, y) => (Math.floor(x / CELL) + 500) * 2000 + (Math.floor(y / CELL) + 500);
function buildGrid() { grid = new Map(); for (const s of snakes) { if (s.dead) continue; const r = radOf(s.m); for (let i = 3; i < s.segs.length; i += 2) { const p = s.segs[i], k = gk(p.x, p.y); let a = grid.get(k); if (!a) grid.set(k, (a = [])); a.push([p.x, p.y, r, s]); } } }
function hitAt(x, y, rr, self) {   // is there another snake's body (or the edge) at this spot?
  if (x * x + y * y > (R - rr) * (R - rr)) return 'edge';
  const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = grid.get((cx + i + 500) * 2000 + (cy + j + 500)); if (!a) continue; for (const [px, py, r, s] of a) { if (s === self) continue; const d = rr + r * 0.85; if ((px - x) * (px - x) + (py - y) * (py - y) < d * d) return s; } }
  return null;
}

/* ---------- controls: the snake heads towards your finger or mouse ---------- */
cv.addEventListener('pointerdown', (e) => { aim.x = e.clientX; aim.y = e.clientY; aim.on = true; });
cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || aim.on) { aim.x = e.clientX; aim.y = e.clientY; } });
addEventListener('pointerup', (e) => { if (e.target === cv) aim.on = false; });
const bb = $('bBoost'); bb.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); boost = true; bb.classList.add('on'); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => bb.addEventListener(ev, () => { boost = false; bb.classList.remove('on'); }));
addEventListener('keydown', (e) => { if (e.key === ' ') { boost = true; e.preventDefault(); } if (e.key === 'Escape' || e.key === 'p') state === 'play' ? pause() : resume(); });
addEventListener('keyup', (e) => { if (e.key === ' ') boost = false; });

/* ---------- bots ---------- */
function botThink(s, dt) {
  s.think -= dt; if (s.think > 0) return; s.think = rnd(0.08, 0.2);
  const r = radOf(s.m);
  // danger ahead? try a few directions and keep the safest one closest to where it wants to go
  let want = s.ta;
  let best = null, bd = 1e9; for (const f of fruits) { const d = (f.x - s.x) ** 2 + (f.y - s.y) ** 2; if (d < bd && d < 360000) { bd = d; best = f; } }
  if (best) want = Math.atan2(best.y - s.y, best.x - s.x); else { s.wan += rnd(-0.6, 0.6); want = s.wan; }
  if (s.aggro && me && !me.dead) { const dm = Math.hypot(me.x - s.x, me.y - s.y); if (dm < 450 && s.m > me.m * 1.2) { const ax = me.x + Math.cos(me.a) * (120 + radOf(me.m) * 4), ay = me.y + Math.sin(me.a) * (120 + radOf(me.m) * 4); want = Math.atan2(ay - s.y, ax - s.x); s.boost = dm < 260 && s.m > 20; } else s.boost = false; }
  if (Math.hypot(s.x, s.y) > R - 260) want = Math.atan2(-s.y, -s.x);
  let pick = want, safe = false;
  for (const off of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3]) { const a = want + off; let ok = true; for (const d of [r + 30, r + 70, r + 120]) { const h = hitAt(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, r, s); if (h) { ok = false; break; } } if (ok) { pick = a; safe = true; break; } }
  s.ta = pick; if (!safe) s.boost = false;
}

/* ---------- each frame ---------- */
function moveSnake(s, dt) {
  const r = radOf(s.m), turn = (s.bot ? 3.6 : 4.4) / (1 + r / 40);
  s.a += clamp(angDiff(s.a, s.ta), -turn * dt, turn * dt);
  const sp = (s.boost && s.m > 10 ? 330 : 175) * (1 + r / 300);
  s.x += Math.cos(s.a) * sp * dt; s.y += Math.sin(s.a) * sp * dt;
  if (s.boost && s.m > 10) { s.m -= dt * 2.2; if (Math.random() < dt * 6) { const tl = s.segs[s.segs.length - 1]; addFruit(tl.x + rnd(-6, 6), tl.y + rnd(-6, 6), 0.6, s.ate.length ? s.ate[Math.floor(Math.random() * s.ate.length)] : undefined); } }
  // the body follows the head, each piece a little behind the one in front
  const sg = s.segs, gap = Math.max(4, r * 0.42); sg[0].x = s.x; sg[0].y = s.y;
  for (let i = 1; i < sg.length; i++) { const p = sg[i - 1], q = sg[i], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1; if (d > gap) { q.x = p.x + dx / d * gap; q.y = p.y + dy / d * gap; } }
  const n = lenOf(s.m); while (sg.length < n) { const l = sg[sg.length - 1]; sg.push({ x: l.x, y: l.y }); } while (sg.length > n && sg.length > 6) sg.pop();
  s.glow = Math.max(0, s.glow - dt * 3);
}
function eat(s) {
  const r = radOf(s.m), reach = r + 22;
  for (const f of fruits) { if (f.gone) continue; const dx = f.x - s.x, dy = f.y - s.y, d2 = dx * dx + dy * dy;
    if (d2 < reach * reach * 2.2 && t - f.born > 0.3) { f.x -= dx * 0.25; f.y -= dy * 0.25; }   // pulled into the mouth
    if (d2 < (r + 8) * (r + 8) && t - f.born > 0.3) { f.gone = true; s.m += f.v; if (s === me) pts += f.v * 10; s.glow = 1; if (s.ate.length < 40) s.ate.push(f.k); else s.ate[Math.floor(Math.random() * 40)] = f.k;
      if (s === me) { chomp(); if (f.v >= 2) texts.push({ x: f.x, y: f.y, s: '+' + Math.round(f.v * 10), t: 0 }); } } }
}
function die(s, by) {
  s.dead = true; const n = s.segs.length, val = Math.max(1.5, s.m * 0.75 / Math.max(1, Math.floor(n / 3)));
  for (let i = 0; i < n; i += 3) { const p = s.segs[i]; addFruit(p.x + rnd(-8, 8), p.y + rnd(-8, 8), val, s.ate.length ? s.ate[Math.floor(Math.random() * s.ate.length)] : undefined); }
  for (let i = 0; i < 24; i++) { const a = rnd(0, 6.283), v = rnd(60, 260); parts.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: s.skin[0], t: 0, life: rnd(0.4, 0.9), r: rnd(3, 7) }); }
  if (s === me) { killedBy = by === 'edge' ? 'You hit the edge of the playground!' : by ? `You bumped into ${by.name}!` : 'Your snake crashed!'; crash();
    if (mode === 'a' && aT > 1) { texts.push({ x: s.x, y: s.y, s: '💥 Crashed! Off you go again…', t: 0, big: 1 }); setTimeout(() => { if (state !== 'play' || mode !== 'a') return; let x, y, k = 0; do { [x, y] = randIn(R - 300); k++; } while (k < 30 && snakes.some((o) => !o.dead && o !== me && Math.hypot(o.x - x, o.y - y) < 350)); const n = mkSnake(x, y, false, 'You', me.skin); n.safe = 3; Object.assign(me, n); cam.x = x; cam.y = y; }, 1200); }
    else setTimeout(endGame, 1200); }
  else { if (by === me) { texts.push({ x: s.x, y: s.y, s: `💥 ${s.name} crashed into you!`, t: 0, big: 1 }); gulp(); } setTimeout(spawnBot, rnd(1500, 4000)); }
}
function update(dt) {
  t += dt;
  if (state === 'play' && !BREAK.FREE) { if (document.visibilityState === 'visible') BREAK.add(dt); saveT += dt; if (saveT > 3) { saveT = 0; persist(); } const l = playLeft(); $('hClock').textContent = `⏱ ${Math.floor(l / 60)}:${p2(Math.floor(l % 60))}`; $('hClock').classList.toggle('low', l < 60); if (l <= 0) { killedBy = "Time's up – break time is over!"; endGame(); lockCheck(); return; } }
  for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2 * dt; p.vy *= 1 - 2 * dt; } parts = parts.filter((p) => p.t < p.life);
  texts.forEach((x) => (x.t += dt)); texts = texts.filter((x) => x.t < (x.big ? 1.8 : 1));
  if (state !== 'play') return;
  if (!me.dead) { me.ta = Math.atan2(aim.y - H / 2, aim.x - W / 2); me.boost = boost; }
  buildGrid();
  for (const s of snakes) if (!s.dead && s.bot) botThink(s, dt);
  for (const s of snakes) if (!s.dead) moveSnake(s, dt);
  buildGrid();
  for (const s of snakes) { if (s.dead) continue; if (s.safe > 0) { s.safe -= dt; continue; } const h = hitAt(s.x, s.y, radOf(s.m) * 0.75, s); if (h) die(s, h); }
  for (const s of snakes) if (!s.dead) eat(s);
  fruits = fruits.filter((f) => !f.gone);
  snakes = snakes.filter((s) => !s.dead || s === me);
  while (fruits.length < 420) { const [x, y] = randIn(R - 30); addFruit(x, y); }
  if (!me.dead) { const z = clamp(1.05 - radOf(me.m) / 90, 0.5, 1) * Math.min(1, Math.min(W, H) / 620 + 0.25); cam.x = lerp(cam.x, me.x, 1 - Math.exp(-dt * 8)); cam.y = lerp(cam.y, me.y, 1 - Math.exp(-dt * 8)); cam.z = lerp(cam.z, z, 1 - Math.exp(-dt * 2)); }
  if (mode === 'a') { aT -= dt; if (aT <= 0) { aT = 0; killedBy = "Time's up!"; hud(); endGame(); return; } }
  hud(); board();
}
let boardT = 0;
function board() { if (t - boardT < 0.5) return; boardT = t; const list = snakes.filter((s) => !s.dead).sort((a, b) => b.m - a.m), top = list.slice(0, 5); const myRank = list.indexOf(me) + 1;
  $('board').innerHTML = '<b>🏆 Longest</b><br>' + top.map((s, i) => `<span class="${s === me ? 'me' : ''}">${i + 1}. ${s.name} · ${score(s)}</span>`).join('<br>') + (myRank > 5 ? `<br><span class="me">${myRank}. You · ${score(me)}</span>` : ''); }
function endGame() {
  if (state !== 'play') return; state = 'menu'; const sc = score(me), BK = mode === 'a' ? 'bestA' : 'best', SK = mode === 'a' ? 'scoresA' : 'scores', isBest = sc > SAVE[BK]; SAVE[BK] = Math.max(SAVE[BK], sc); SAVE.games++;
  SAVE[SK] = [...(SAVE[SK] || []), { s: sc, d: Date.now() }].sort((a, b) => b.s - a.s).slice(0, 5); persist();
  $('hud').hidden = true; $('board').hidden = true; $('bBoost').hidden = true; $('eHead').textContent = killedBy; $('eScore').textContent = sc;
  $('eInfo').innerHTML = (isBest ? '🎉 Your longest snake ever! · ' : '🏆 Best ' + SAVE[BK] + ' · ') + (mode === 'a' ? '⚡ Arcade · ' : '') + `${me.ate.length >= 40 ? 'lots of' : me.ate.length} fruit eaten`;
  $('eTopH').textContent = (mode === 'a' ? 'Your top Arcade games' : 'Your top Classic games') + ' · your best is in the class league'; $('eTop').innerHTML = (SAVE[SK] || []).map((x, i) => `<li><span>${['🥇', '🥈', '🥉', '4', '5'][i]}</span><b>${x.s}</b><small>${new Date(x.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></li>`).join('');
  $('sEnd').hidden = false;
}
function pause() { if (state !== 'play') return; state = 'paused'; $('sPause').hidden = false; }
function resume() { if (state !== 'paused') return; state = 'play'; $('sPause').hidden = true; last = performance.now(); }

/* ---------- drawing ---------- */
let grass = null;
function grassTile() { if (grass) return grass; const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#2f7d32'; x.fillRect(0, 0, 160, 160);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#2d7830' : '#338535'; x.fillRect(i * 40, j * 40, 40, 40); }
  for (let i = 0; i < 160; i++) { x.strokeStyle = `rgba(${120 + Math.random() * 60},${190 + Math.random() * 50},${90 + Math.random() * 40},.25)`; x.beginPath(); const gx = Math.random() * 160, gy = Math.random() * 160; x.moveTo(gx, gy); x.lineTo(gx + rnd(-2, 2), gy - rnd(3, 7)); x.stroke(); }
  grass = ctx.createPattern(c, 'repeat'); return grass; }
function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#1b3a1d'; ctx.fillRect(0, 0, W, H);
  const z = cam.z; ctx.setTransform(DPR * z, 0, 0, DPR * z, DPR * (W / 2 - cam.x * z), DPR * (H / 2 - cam.y * z));
  const vw = W / z / 2 + 80, vh = H / z / 2 + 80, inView = (x, y, m = 0) => Math.abs(x - cam.x) < vw + m && Math.abs(y - cam.y) < vh + m;
  // the playground: a big round lawn with a fence around it
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = grassTile(); ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(0, 0, R + 13, 0, 7); ctx.stroke(); ctx.strokeStyle = '#c08a4f'; ctx.lineWidth = 6; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.arc(0, 0, R + 13, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  if (me && !me.dead && Math.hypot(me.x, me.y) > R - 350) { ctx.strokeStyle = `rgba(255,80,80,${0.3 + 0.3 * Math.sin(t * 8)})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, R - 5, 0, 7); ctx.stroke(); }
  // fruit
  for (const f of fruits) { if (!inView(f.x, f.y)) continue; const s = 13 * f.sz * (1 + 0.08 * Math.sin(t * 4 + f.ph)), im = IMG[f.k];
    if (f.v >= 1.5) { const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, s * 2.2); g.addColorStop(0, 'rgba(255,240,150,.5)'); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ctx.fillRect(f.x - s * 2.2, f.y - s * 2.2, s * 4.4, s * 4.4); }
    if (im) ctx.drawImage(im, f.x - s, f.y - s, s * 2, s * 2); else { ctx.fillStyle = COL[f.k] || '#f90'; ctx.beginPath(); ctx.arc(f.x, f.y, s * 0.7, 0, 7); ctx.fill(); } }
  // snakes, smallest first so big snakes go on top
  const list = snakes.filter((s) => !s.dead).sort((a, b) => a.m - b.m);
  for (const s of list) drawSnake(s, inView);
  for (const p of parts) { ctx.globalAlpha = 1 - p.t / p.life; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const x of texts) { ctx.globalAlpha = Math.max(0, 1 - x.t / (x.big ? 1.8 : 1)); ctx.font = `800 ${x.big ? 26 : 18}px 'Baloo 2',sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.strokeText(x.s, x.x, x.y - x.t * 40); ctx.fillStyle = '#ffe08a'; ctx.fillText(x.s, x.x, x.y - x.t * 40); } ctx.globalAlpha = 1;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (state === 'play') miniMap();
}
function drawSnake(s, inView) {
  const r = radOf(s.m), sg = s.segs, [c1, c2] = s.skin;
  // a dark outline, then the stripes, then the head with eyes
  ctx.fillStyle = 'rgba(0,0,0,.28)'; for (let i = sg.length - 1; i >= 0; i -= 1) { const p = sg[i]; if (!inView(p.x, p.y, r)) continue; ctx.beginPath(); ctx.arc(p.x + r * 0.18, p.y + r * 0.25, r, 0, 7); ctx.fill(); }
  for (let i = sg.length - 1; i >= 0; i--) { const p = sg[i]; if (!inView(p.x, p.y, r)) continue; const rr = r * (i > sg.length - 6 ? 0.6 + 0.4 * (sg.length - i) / 6 : 1);
    ctx.fillStyle = Math.floor(i / 3) % 2 ? c1 : c2; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 7); ctx.fill();
    if (i % 3 === 0) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(p.x - rr * 0.3, p.y - rr * 0.3, rr * 0.35, 0, 7); ctx.fill(); } }
  if (s.safe > 0) { ctx.strokeStyle = `rgba(160,230,255,${0.4 + 0.4 * Math.sin(t * 12)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(s.x, s.y, r * 1.8, 0, 7); ctx.stroke(); }
  if (s.boost) { ctx.strokeStyle = 'rgba(255,240,170,.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(s.x, s.y, r * 1.4, 0, 7); ctx.stroke(); }
  if (s.glow > 0) { ctx.fillStyle = `rgba(255,255,200,${s.glow * 0.35})`; ctx.beginPath(); ctx.arc(s.x, s.y, r * 1.35, 0, 7); ctx.fill(); }
  const a = s.a, ex = Math.cos(a), ey = Math.sin(a), nx = -ey, ny = ex;
  ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(s.x, s.y, r * 1.08, 0, 7); ctx.fill();
  for (const side of [-1, 1]) { const x = s.x + ex * r * 0.35 + nx * side * r * 0.5, y = s.y + ey * r * 0.35 + ny * side * r * 0.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.38, 0, 7); ctx.fill(); ctx.fillStyle = '#212529'; ctx.beginPath(); ctx.arc(x + ex * r * 0.13, y + ey * r * 0.13, r * 0.19, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + ex * r * 0.05 - r * 0.06, y + ey * r * 0.05 - r * 0.06, r * 0.07, 0, 7); ctx.fill(); }
  if (Math.sin(t * 6 + s.wan) > 0.85) { ctx.strokeStyle = '#e03131'; ctx.lineWidth = Math.max(2, r * 0.12); ctx.beginPath(); ctx.moveTo(s.x + ex * r, s.y + ey * r); ctx.lineTo(s.x + ex * r * 1.6, s.y + ey * r * 1.6); ctx.stroke(); }   // flick of the tongue
  if (s !== me || true) { ctx.font = `700 ${Math.max(12, r * 0.9)}px 'Baloo 2',sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText(s === me ? 'You' : s.name, s.x, s.y - r * 2.1); }
}
function miniMap() {
  const m = 46, cx = 14 + m, cy = H - 14 - m - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab')) || 0);
  ctx.fillStyle = 'rgba(10,30,10,.55)'; ctx.beginPath(); ctx.arc(cx, cy, m, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; ctx.stroke();
  for (const s of snakes) { if (s.dead) continue; ctx.fillStyle = s === me ? '#fff' : s.skin[0]; ctx.beginPath(); ctx.arc(cx + s.x / R * m, cy + s.y / R * m, s === me ? 4 : 2 + Math.min(3, s.m / 40), 0, 7); ctx.fill(); }
}
let last = performance.now();
function frame(now) { const dt = Math.min(0.033, (now - last) / 1000); last = now; if (state !== 'paused') update(dt); if (state !== 'menu' || me) draw(); else { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#1b3a1d'; ctx.fillRect(0, 0, W, H); } requestAnimationFrame(frame); }

/* ---------- buttons ---------- */
const home = () => { $('sTime').textContent = BREAK.FREE ? 'No time limit for you' : (() => { const m = Math.ceil(playLeft() / 60); return `⏱ ${m} minute${m === 1 ? '' : 's'} of break time left`; })(); ['sEnd', 'sPause'].forEach((id) => ($(id).hidden = true)); $('hud').hidden = true; $('board').hidden = true; $('bBoost').hidden = true; state = 'menu'; $('sStart').hidden = false; $('sBest').textContent = SAVE.best + ' · Arcade ' + SAVE.bestA; };
document.querySelectorAll('.toApp').forEach((b) => (b.onclick = () => { persist(); location.href = b.dataset.to || '../index.html'; }));
if (BREAK.FREE) $('hClock').textContent = '⭐ no limit';
$('bPlay').onclick = () => startGame('c'); $('bArcade').onclick = () => startGame('a'); $('bAgain').onclick = () => startGame(mode); $('bHome').onclick = home;
$('bPause').onclick = pause; $('bResume').onclick = () => { if (!lockCheck()) resume(); }; $('bQuit').onclick = () => { $('sPause').hidden = true; state = 'play'; killedBy = 'Game ended'; me.dead = true; endGame(); };
$('bSound').onclick = () => { soundOn = !soundOn; try { localStorage.setItem(KEY + '.snd', soundOn ? '1' : '0'); } catch (e) {} $('bSound').textContent = soundOn ? '🔊' : '🔈'; if (soundOn) audioStart(); };
$('bSound').textContent = soundOn ? '🔊' : '🔈';
$('nashSel').innerHTML = `<option value="shuffle">Shuffle all</option>` + NASHEEDS.map((x, i) => `<option value="${i}">${x.n}</option>`).join('') + `<option value="off">Off</option>`;
$('nashSel').value = SAVE.nm.sel; $('nashVol').value = Math.round(SAVE.nm.vol * 100);
$('nashSel').onchange = (e) => { SAVE.nm.sel = e.target.value; persist(); naPlay(true); };
$('nashVol').oninput = (e) => { SAVE.nm.vol = e.target.value / 100; persist(); naVol(); };
$('bNash').onclick = () => { SAVE.nm.sel = SAVE.nm.sel === 'off' ? 'shuffle' : 'off'; $('nashSel').value = SAVE.nm.sel; persist(); naPlay(true); };
window.__FS = { get me() { return me; }, get snakes() { return snakes; }, get state() { return state; }, get fruits() { return fruits; } };
naShow(); home(); lockCheck();
requestAnimationFrame(frame);
}

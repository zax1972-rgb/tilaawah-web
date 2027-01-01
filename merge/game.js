{
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- the basket ---------- */
let W = 0, H = 0, DPR = 1, BX = 0, BY = 0, BW = 0, BH = 0, LINE = 0;
function resize() {
  DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const top = 150, bot = 24 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab')) || 0);
  BW = Math.min(W - 28, (H - top - bot) / 1.25, 520); BH = Math.min(H - top - bot, BW * 1.55); BX = (W - BW) / 2; BY = top + Math.max(0, (H - top - bot - BH) * 0.5); LINE = BY + BH * 0.12;
}
addEventListener('resize', resize); resize();

/* ---------- the fruits, from the smallest to the biggest ---------- */
const CHAIN = ['cherry', 'strawberry', 'grape', 'clem', 'persimmon', 'apple', 'pear', 'peach', 'pineapple', 'cantaloupe', 'watermelon'];
const SIZE = [0.045, 0.058, 0.073, 0.088, 0.103, 0.122, 0.141, 0.161, 0.184, 0.21, 0.245];
const PTS = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66];
const FA = window.FRUITART, IMG = [], FIT = [], COL = CHAIN.map((k) => (FA.BY[k] || FA.FRUITS[0]).c);
CHAIN.forEach((k, i) => { const svg = FA.fruit(k).replace('<svg class="fruit"', '<svg width="256" height="256"'); const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const cx = c.getContext('2d'); cx.drawImage(im, 0, 0, 256, 256); IMG[i] = c;
    // how big the round part of the fruit is in the picture (stalks and leaves left out): rows and columns that are mostly fruit
    const d = cx.getImageData(0, 0, 256, 256).data, rows = [], cols = new Array(256).fill(0); for (let y = 0; y < 256; y++) { let n = 0; for (let x = 0; x < 256; x++) if (d[(y * 256 + x) * 4 + 3] > 120) { n++; cols[x]++; } rows.push(n); }
    const mr = Math.max(...rows), mc = Math.max(...cols), spanR = rows.filter((n) => n > mr * 0.35).length, spanC = cols.filter((n) => n > mc * 0.35).length;
    FIT[i] = 256 / Math.max(40, (Math.min(spanR, spanC) + Math.max(spanR, spanC)) / 2);   // picture size ÷ fruit body size
    drawChain(); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
const rad = (lv) => SIZE[lv] * BW;

/* ---------- saved progress ---------- */
const KEY = 'qr.mf';   // the app sends the best score ever to the class league (🎮 Games tab)
let SAVE; try { SAVE = Object.assign({ best: 0, scores: [], bestA: 0, scoresA: [], games: 0, nm: { sel: 'shuffle', vol: 0.5 } }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { SAVE = { best: 0, scores: [], games: 0, nm: { sel: 'shuffle', vol: 0.5 } }; }
SAVE.nm = Object.assign({ sel: 'shuffle', vol: 0.5 }, SAVE.nm || {});
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };

/* ---------- sound ---------- */
let AC = null, soundOn = true; try { soundOn = localStorage.getItem(KEY + '.snd') !== '0'; } catch (e) {}
const audioStart = () => { if (AC || !soundOn) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} };
function tone(f, d, v, type = 'sine', slide = 0, delay = 0) { if (!AC || !soundOn) return; const t0 = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t0 + d); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02); }
function noise(d, v, f1, f2) { if (!AC || !soundOn) return; const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(f1, AC.currentTime); f.frequency.exponentialRampToValueAtTime(f2, AC.currentTime + d); const g = AC.createGain(); g.gain.value = v; s.connect(f).connect(g).connect(AC.destination); s.start(); }
const NOTES = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1568];
const popSnd = (lv) => { const f = NOTES[lv] * 0.5; tone(f, 0.08, 0.2, 'sine', 2.6); tone(NOTES[lv], 0.25, 0.08, 'triangle', 1.01, 0.03); noise(0.16, 0.3, 2400 - lv * 120, 600); };
const dropSnd = () => tone(330, 0.12, 0.05, 'triangle', 0.7), bump = () => tone(140, 0.06, 0.04, 'sine', 0.7);
const fanfare = () => [0, 0.1, 0.2, 0.32].forEach((d, i) => tone([784, 988, 1175, 1568][i], 0.35, 0.08, 'triangle', 1, d));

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
  const L = $('sLock'), show = (ic, h, txt) => { ['sStart', 'sEnd', 'sPause'].forEach((id) => ($(id).hidden = true)); $('hud').hidden = true; state = 'menu'; L.hidden = false; $('lkIcon').textContent = ic; $('lkHead').textContent = h; $('lkText').textContent = txt; return true; };
  if (!BREAK.FREE && !BREAK.inClass) return show('🍉', 'Merge a Fruit is for pupils in a class', 'Join your class in SchoolTilaawah first – your teacher gives you the class code.');
  if (playLeft() <= 0) return show(BREAK.next() ? '⏳' : '🌙', BREAK.next() ? 'Break time is over – back to reading!' : "That's all your break time today", BREAK.lockText());
  return false;
}
/* ---------- game state ---------- */
let state = 'menu', t = 0, score = 0, fruits = [], parts = [], texts = [], rings = [], splats = [], held = null, next = 0, aimX = 0, cool = 0, over = 0, danger = 0, combo = 0, comboT = 0, idN = 0;
let mode = 'c', aT = 0;   // Classic = until the basket is full · Arcade = 2 minutes, a full basket gets tipped out (−10 s), combos last longer
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const pickDrop = () => Math.floor(Math.random() * Math.random() * 5.2);   // small fruits come more often
function newHeld() { held = { lv: next, sc: 0 }; next = pickDrop(); drawNext(); }
function startGame(m) {
  if (lockCheck()) return; BREAK.play('merge'); mode = m === 'a' ? 'a' : 'c'; aT = 120; $('hArc').hidden = mode !== 'a';
  fruits = []; parts = []; texts = []; rings = []; splats = []; score = 0; over = 0; danger = 0; combo = 0; cool = 0; t = 0; next = pickDrop(); newHeld(); aimX = BX + BW / 2;
  state = 'play'; ['sStart', 'sEnd', 'sPause'].forEach((id) => ($(id).hidden = true)); $('hud').hidden = false; hud(); audioStart(); AC?.resume?.();
}
function hud() { $('hScore').textContent = score; $('hBest').textContent = '🏆 ' + Math.max(mode === 'a' ? SAVE.bestA : SAVE.best, score); $('hArc').textContent = '⏱ ' + mmss(Math.max(0, aT)); $('hArc').classList.toggle('low', aT < 15); }
function drop() {
  if (state !== 'play' || !held || cool > 0) return;
  const r = rad(held.lv), x = clamp(aimX, BX + r + 2, BX + BW - r - 2);
  fruits.push({ id: idN++, lv: held.lv, x, y: BY - r * 0.2, vx: 0, vy: 60, r, rot: rnd(-0.3, 0.3), va: 0, born: t, sc: 1, merged: false });
  held = null; cool = mode === 'a' ? 0.3 : 0.45; dropSnd();
}

/* ---------- tilt and shake: the device's own gravity sensor moves the fruit ---------- */
let GX = 0, GY = 1, gUp = 1, shakeT = 0, motionOn = false;
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function toScreen(x, y) {   // device axes → screen directions, for whichever way the screen is turned
  const ang = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * Math.PI / 180, sx = IOS ? x : -x, sy = IOS ? -y : y;
  return [sx * Math.cos(ang) + sy * Math.sin(ang), -sx * Math.sin(ang) + sy * Math.cos(ang)];
}
function onMotion(e) {
  const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; motionOn = true;
  const [gx, gy] = toScreen(a.x, a.y), m = Math.hypot(gx, gy);
  if (m > 2.5) { const tx = gx / m, ty = gy / m; GX = lerp(GX, tx, 0.25); GY = lerp(GY, ty, 0.25); } else { GX = lerp(GX, 0, 0.1); GY = lerp(GY, 1, 0.1); }   // lying flat: fall down the screen
  const l = e.acceleration; if (l && l.x != null && state === 'play') { const [lx2, ly2] = toScreen(l.x, l.y), lm = Math.hypot(lx2, ly2, l.z || 0); if (lm > 11 && t - shakeT > 0.12) { shake(-lx2, -ly2, Math.min(2.5, lm / 12)); } }
}
function shake(dx, dy, k) {   // every fruit is thrown the opposite way to the jolt, then gravity brings it back
  shakeT = t; const m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m;
  for (const f of fruits) { const w = 1 / Math.sqrt(1 + f.lv * 0.25); f.vx += (ux * 520 + rnd(-140, 140)) * k * w; f.vy += (uy * 520 + rnd(-200, 60)) * k * w; f.va += rnd(-6, 6); }
  tone(180, 0.12, 0.06, 'triangle', 1.6); noise(0.12, 0.15, 900, 300);
}
async function askMotion() {   // iPhone and iPad ask permission before the game can feel the device move
  if (!askMotion.on) { askMotion.on = 1; addEventListener('devicemotion', onMotion); }
  try { if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') await DeviceMotionEvent.requestPermission(); } catch (e) {}
}
/* ---------- physics: falling, rolling and bumping fruits; two the same join together ---------- */
const G = () => BW * 2.6;
function step(dt) {
  const g = G();
  const gx = GX * g, gy = GY * g;
  for (const f of fruits) { f.vx += gx * dt; f.vy += gy * dt; f.vx *= 1 - 0.6 * dt; f.vy *= 1 - 0.2 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.va * dt; f.va *= 1 - 2.5 * dt; f.sc = lerp(f.sc, 1, 1 - Math.exp(-dt * 14)); }
  const merges = [];
  for (let it = 0; it < 6; it++) {
    for (let i = 0; i < fruits.length; i++) { const a = fruits[i]; if (a.merged) continue;
      for (let j = i + 1; j < fruits.length; j++) { const b = fruits[j]; if (b.merged) continue;
        const dx = b.x - a.x, dy = b.y - a.y, rr = a.r * a.sc + b.r * b.sc, d2 = dx * dx + dy * dy; if (d2 >= rr * rr) continue;
        const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d;
        if (a.lv === b.lv && t - a.born > 0.05 && t - b.born > 0.05) { a.merged = b.merged = true; merges.push([a, b]); continue; }
        const pen = (rr - d), ma = a.r * a.r, mb = b.r * b.r, ka = mb / (ma + mb), kb = ma / (ma + mb);
        a.x -= nx * pen * ka; a.y -= ny * pen * ka; b.x += nx * pen * kb; b.y += ny * pen * kb;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const jimp = -(1.15) * rv; a.vx -= jimp * nx * ka; a.vy -= jimp * ny * ka; b.vx += jimp * nx * kb; b.vy += jimp * ny * kb;
          const tv = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx; a.va += tv * 0.02 / a.r * 10; b.va -= tv * 0.02 / b.r * 10; if (-rv > BW * 0.5 && it === 0) bump(); }
      } }
    for (const f of fruits) { if (f.merged) continue; const r = f.r * f.sc;   // the basket's sides and bottom
      if (f.x - r < BX) { f.x = BX + r; f.vx = Math.abs(f.vx) * 0.3; } if (f.x + r > BX + BW) { f.x = BX + BW - r; f.vx = -Math.abs(f.vx) * 0.3; }
      if (f.y + r > BY + BH) { f.y = BY + BH - r; if (f.vy > 0) f.vy *= -0.15; f.va = f.vx / r; }
      const lid = BY - BH * 0.18; if (f.y - r < lid && t - f.born > 0.6) { f.y = lid + r; if (f.vy < 0) f.vy *= -0.2; } }   // fruit can't fly out of the top when the device is turned over
  }
  for (const [a, b] of merges) join(a, b);
  fruits = fruits.filter((f) => !f.merged);
}
function join(a, b) {
  const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, lv = a.lv;
  for (const f of [a, b]) { burst(f.x, f.y, COL[lv], 10 + lv, 0.7 + lv * 0.05); }
  splats.push({ x, y, r: rad(lv) * 1.3, c: COL[lv], t: 0, seed: Math.random() * 99 }); if (splats.length > 30) splats.shift();
  if (comboT > 0) combo = Math.min(5, combo + 1); else combo = 1; comboT = mode === 'a' ? 1.1 : 0.6;
  const pts = PTS[lv] * (combo > 1 ? combo : 1) + (lv === CHAIN.length - 1 ? 200 : 0); score += pts; hud();
  texts.push({ x, y: y - rad(lv), s: '+' + pts + (combo > 1 ? ' ×' + combo : ''), t: 0, big: combo > 1 || lv >= 7 });
  rings.push({ x, y, r: rad(lv), t: 0, c: COL[lv] });
  if (lv === CHAIN.length - 1) {   // two watermelons: a huge splash and they're gone
    fanfare(); for (let i = 0; i < 4; i++) burst(x + rnd(-40, 40), y + rnd(-40, 40), ['#ff4058', '#2f9e44', '#ffd43b', '#fff'][i], 30, 1.6);
    texts.push({ x: W / 2, y: BY + BH * 0.35, s: '🍉 Watermelon splash! +200', t: 0, banner: 1 }); popSnd(10); return;
  }
  popSnd(lv + 1);
  const n = { id: idN++, lv: lv + 1, x, y, vx: (a.vx + b.vx) / 2, vy: Math.min(a.vy, b.vy) * 0.5 - 40, r: rad(lv + 1), rot: (a.rot + b.rot) / 2, va: 0, born: t, sc: 0.55, merged: false };
  fruits.push(n);
  if (lv + 1 >= 7) texts.push({ x: W / 2, y: BY + BH * 0.3, s: ['', '', '', '', '', '', '', '🍑 A peach!', '🍍 A pineapple!', '🍈 A melon!', '🍉 A WATERMELON!'][lv + 1], t: 0, banner: 1 });
}
function burst(x, y, col, n, power) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(80, 320) * power; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rnd(2, 5) * (0.8 + power * 0.3), c: col, life: rnd(0.4, 0.9), t: 0 }); } }

/* ---------- controls ---------- */
let down = false;
cv.addEventListener('pointerdown', (e) => { if (state !== 'play') return; down = true; aimX = e.clientX; });
cv.addEventListener('pointermove', (e) => { if (state !== 'play') return; if (down || e.pointerType === 'mouse') aimX = e.clientX; });
addEventListener('pointerup', (e) => { if (down && state === 'play') { aimX = e.clientX; drop(); } down = false; });
addEventListener('keydown', (e) => { if (state === 'play') { if (e.key === 'ArrowLeft') aimX -= BW * 0.05; else if (e.key === 'ArrowRight') aimX += BW * 0.05; else if (e.key === ' ' || e.key === 'ArrowDown') drop(); } if (e.key === 'Escape' || e.key === 'p') state === 'play' ? pause() : resume(); });

/* ---------- each frame ---------- */
function update(dt) {
  t += dt; comboT = Math.max(0, comboT - dt);
  for (const p of parts) { p.t += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } parts = parts.filter((p) => p.t < p.life);
  texts.forEach((x) => (x.t += dt)); texts = texts.filter((x) => x.t < (x.banner ? 1.8 : 1));
  rings.forEach((x) => (x.t += dt)); rings = rings.filter((x) => x.t < 0.45);
  splats.forEach((x) => (x.t += dt)); splats = splats.filter((x) => x.t < 6);
  if (state !== 'play') return;
  if (!BREAK.FREE) { if (document.visibilityState === 'visible') BREAK.add(dt); saveT += dt; if (saveT > 3) { saveT = 0; persist(); } const l = playLeft(); $('hClock').textContent = `⏱ ${Math.floor(l / 60)}:${p2(Math.floor(l % 60))}`; $('hClock').classList.toggle('low', l < 60); if (l <= 0) { endGame("Time's up – break time is over!"); lockCheck(); return; } }
  const n = Math.ceil(dt / 0.008); for (let i = 0; i < n; i++) step(dt / n);
  if (cool > 0) { cool -= dt; if (cool <= 0 && !held) newHeld(); }
  if (held) held.sc = lerp(held.sc, 1, 1 - Math.exp(-dt * 12));
  // the basket is full when a settled fruit stays above the red line
  const high = fruits.some((f) => t - f.born > 1.2 && f.y - f.r < LINE);
  danger = high && GY > 0.8 && t - shakeT > 1.5 ? danger + dt : Math.max(0, danger - dt * 2);
  if (mode === 'a') { const was = Math.floor(aT); aT -= dt; if (Math.floor(aT) !== was) hud(); if (aT <= 0) { aT = 0; hud(); endGame("Time's up!"); return; } }
  if (danger > 2.2) { if (mode !== 'a') return endGame();
    // Arcade: tip out every fruit poking over the line and carry on, 10 seconds lighter
    for (const f of fruits) if (f.y - f.r < LINE + 30) { f.merged = true; burst(f.x, f.y, COL[f.lv], 12, 0.8); }
    fruits = fruits.filter((f) => !f.merged); danger = 0; aT = Math.max(0, aT - 10); hud(); texts.push({ x: BX + BW / 2, y: LINE + 80, s: '🧺 Tipped out! −10 s', t: 0, banner: 1, big: 1 }); }
}
function endGame(reason) {
  if (state !== 'play') return; $('eHead').textContent = reason || 'The basket is full!'; state = 'menu'; const BK = mode === 'a' ? 'bestA' : 'best', SK = mode === 'a' ? 'scoresA' : 'scores', isBest = score > SAVE[BK]; SAVE[BK] = Math.max(SAVE[BK], score); SAVE.games++;
  if (score > 0) SAVE[SK] = [...(SAVE[SK] || []), { s: score, d: Date.now() }].sort((a, b) => b.s - a.s).slice(0, 5); persist();
  const big = fruits.reduce((m, f) => Math.max(m, f.lv), 0);
  $('hud').hidden = true; $('eScore').textContent = score; $('eInfo').innerHTML = (isBest && score ? '🎉 New high score! · ' : '🏆 Best ' + SAVE[BK] + ' · ') + (mode === 'a' ? '⚡ Arcade · ' : '') + 'Biggest fruit: ' + (FA.BY[CHAIN[big]] || {}).n;
  $('eTopH').textContent = (mode === 'a' ? 'Your top Arcade games' : 'Your top Classic games') + ' · your best score is in the class league'; $('eTop').innerHTML = (SAVE[SK] || []).map((x, i) => `<li><span>${['🥇', '🥈', '🥉', '4', '5'][i]}</span><b>${x.s}</b><small>${new Date(x.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></li>`).join('');
  $('sEnd').hidden = false; if (isBest && score) fanfare();
}
function pause() { if (state !== 'play') return; state = 'paused'; $('sPause').hidden = false; }
function resume() { if (state !== 'paused') return; state = 'play'; $('sPause').hidden = true; last = performance.now(); }

/* ---------- drawing ---------- */
let bg = null;
function background() {
  if (bg && bg.w === W && bg.h === H) return bg.c;
  const c = document.createElement('canvas'); c.width = W * DPR; c.height = H * DPR; const x = c.getContext('2d'); x.scale(DPR, DPR);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2a6b'); g.addColorStop(0.55, '#6b3f8f'); g.addColorStop(1, '#2a1a3f'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.03 + Math.random() * 0.05})`; x.beginPath(); x.arc(Math.random() * W, Math.random() * H, 10 + Math.random() * 60, 0, 7); x.fill(); }
  // the wicker basket
  x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 30; x.shadowOffsetY = 12; x.fillStyle = '#8a5a2b'; rr(x, BX - 14, BY - 6, BW + 28, BH + 22, 22); x.fill(); x.restore();
  const ig = x.createLinearGradient(0, BY, 0, BY + BH); ig.addColorStop(0, 'rgba(255,240,215,.16)'); ig.addColorStop(1, 'rgba(255,240,215,.28)'); x.fillStyle = '#5a3818'; rr(x, BX, BY, BW, BH, 14); x.fill(); x.fillStyle = ig; rr(x, BX, BY, BW, BH, 14); x.fill();
  x.save(); rr(x, BX, BY, BW, BH, 14); x.clip(); const s = BW / 16;
  for (let yy = BY; yy < BY + BH; yy += s) for (let xx = BX - ((yy / s) % 2) * s; xx < BX + BW; xx += s * 2) { x.fillStyle = 'rgba(255,220,170,.06)'; x.fillRect(xx, yy, s, s * 0.9); }
  x.restore();
  x.strokeStyle = '#c08a4f'; x.lineWidth = 10; for (const sx of [BX - 9, BX + BW + 9]) { x.beginPath(); x.moveTo(sx, BY - 4); x.lineTo(sx, BY + BH + 12); x.stroke(); }
  x.strokeStyle = '#a06b38'; x.lineWidth = 12; x.beginPath(); x.moveTo(BX - 14, BY + BH + 10); x.lineTo(BX + BW + 14, BY + BH + 10); x.stroke();
  bg = { w: W, h: H, c }; return c;
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function drawFruit(lv, x, y, r, rot = 0, a = 1) { const im = IMG[lv]; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); if (im) { const k = (FIT[lv] || 1.25) * 1.03; ctx.drawImage(im, -r * k, -r * k, r * 2 * k, r * 2 * k); } else { ctx.fillStyle = COL[lv]; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); } ctx.restore(); }
function draw() {
  ctx.drawImage(background(), 0, 0, W, H);
  ctx.save(); rr(ctx, BX, BY, BW, BH, 14); ctx.clip();
  for (const s of splats) { ctx.globalAlpha = Math.max(0, 1 - s.t / 6) * 0.35; ctx.fillStyle = s.c; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const an = i / 14 * 6.283, q = s.r * (0.75 + 0.3 * Math.sin(an * 3 + s.seed)); ctx.lineTo(s.x + Math.cos(an) * q, s.y + Math.sin(an) * q); } ctx.fill(); }
  ctx.globalAlpha = 1;
  // the red line and the aiming guide
  const warn = danger > 0 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 8)) : 0.35; ctx.strokeStyle = `rgba(255,90,90,${warn})`; ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(BX, LINE); ctx.lineTo(BX + BW, LINE); ctx.stroke(); ctx.setLineDash([]);
  if (state === 'play' && held) { const r = rad(held.lv), x = clamp(aimX, BX + r + 2, BX + BW - r - 2); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2; ctx.setLineDash([4, 8]); ctx.beginPath(); ctx.moveTo(x, BY); ctx.lineTo(x, BY + BH); ctx.stroke(); ctx.setLineDash([]); }
  for (const f of fruits) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(f.x + f.r * 0.12, f.y + f.r * 0.85, f.r * 0.8, f.r * 0.22, 0, 0, 7); ctx.fill(); }
  for (const f of fruits) drawFruit(f.lv, f.x, f.y, f.r * f.sc, f.rot);
  ctx.restore();
  for (const g of rings) { const q = g.t / 0.45; ctx.strokeStyle = `rgba(255,255,255,${(1 - q) * 0.8})`; ctx.lineWidth = 5 * (1 - q) + 1; ctx.beginPath(); ctx.arc(g.x, g.y, g.r * (1 + q * 0.9), 0, 7); ctx.stroke(); }
  if (state === 'play' && held) { const r = rad(held.lv), x = clamp(aimX, BX + r + 2, BX + BW - r - 2); drawFruit(held.lv, x, BY - r - 6 + Math.sin(t * 4) * 2, r * held.sc); }
  for (const p of parts) { ctx.globalAlpha = 1 - p.t / p.life; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const x of texts) { const a = x.banner ? (x.t < 0.2 ? x.t / 0.2 : x.t > 1.4 ? (1.8 - x.t) / 0.4 : 1) : 1 - x.t; ctx.globalAlpha = Math.max(0, a); ctx.font = `800 ${x.banner ? Math.round(Math.min(34, W / 14)) : x.big ? 28 : 20}px 'Baloo 2',sans-serif`; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(50,20,0,.6)'; const y = x.banner ? x.y : x.y - x.t * 50; ctx.strokeText(x.s, x.x, y); ctx.fillStyle = x.banner || x.big ? '#ffe08a' : '#fff'; ctx.fillText(x.s, x.x, y); }
  ctx.globalAlpha = 1;
}
function drawNext() { const c = $('cNext'), x = c.getContext('2d'); x.clearRect(0, 0, 64, 64); if (IMG[next]) x.drawImage(IMG[next], 4, 4, 56, 56); }
function drawChain() { const el = $('chain'); if (!el || IMG.filter(Boolean).length < CHAIN.length) return; el.innerHTML = ''; CHAIN.forEach((k, i) => { const c = document.createElement('canvas'), s = Math.round(18 + i * 3.4); c.width = c.height = s * 2; c.style.width = c.style.height = s + 'px'; c.getContext('2d').drawImage(IMG[i], 0, 0, s * 2, s * 2); el.appendChild(c); if (i < CHAIN.length - 1) { const a = document.createElement('i'); a.textContent = '›'; el.appendChild(a); } }); }
let last = performance.now();
function frame(now) { const dt = Math.min(0.033, (now - last) / 1000); last = now; if (state !== 'paused') update(dt); draw(); requestAnimationFrame(frame); }

/* ---------- buttons ---------- */
const home = () => { $('sTime').textContent = BREAK.FREE ? 'No time limit for you' : (() => { const m = Math.ceil(playLeft() / 60); return `⏱ ${m} minute${m === 1 ? '' : 's'} of break time left`; })(); ['sEnd', 'sPause'].forEach((id) => ($(id).hidden = true)); $('hud').hidden = true; state = 'menu'; $('sStart').hidden = false; $('sBest').textContent = SAVE.best + ' · Arcade ' + SAVE.bestA; };
$('bPlay').onclick = () => { askMotion(); startGame('c'); }; $('bArcade').onclick = () => { askMotion(); startGame('a'); }; $('bAgain').onclick = () => { askMotion(); startGame(mode); };
$('bShake').onclick = () => { if (state === 'play') shake(rnd(-1, 1), -1, 1.4); }; $('bHome').onclick = home;
$('bPause').onclick = pause; $('bResume').onclick = resume; $('bQuit').onclick = () => { $('sPause').hidden = true; state = 'play'; endGame(); };
$('bSound').onclick = () => { soundOn = !soundOn; try { localStorage.setItem(KEY + '.snd', soundOn ? '1' : '0'); } catch (e) {} $('bSound').textContent = soundOn ? '🔊' : '🔈'; if (soundOn) audioStart(); };
$('bSound').textContent = soundOn ? '🔊' : '🔈';
$('nashSel').innerHTML = `<option value="shuffle">Shuffle all</option>` + NASHEEDS.map((x, i) => `<option value="${i}">${x.n}</option>`).join('') + `<option value="off">Off</option>`;
$('nashSel').value = SAVE.nm.sel; $('nashVol').value = Math.round(SAVE.nm.vol * 100);
$('nashSel').onchange = (e) => { SAVE.nm.sel = e.target.value; persist(); naPlay(true); };
$('nashVol').oninput = (e) => { SAVE.nm.vol = e.target.value / 100; persist(); naVol(); };
$('bNash').onclick = () => { SAVE.nm.sel = SAVE.nm.sel === 'off' ? 'shuffle' : 'off'; $('nashSel').value = SAVE.nm.sel; persist(); naPlay(true); };
document.querySelectorAll('.toApp').forEach((b) => (b.onclick = () => { persist(); location.href = /menu/i.test(b.textContent) ? '../break/index.html' : '../index.html'; }));
addEventListener('pagehide', persist);
if (BREAK.FREE) $('hClock').textContent = '⭐ no limit';
window.__MF = { get g() { return [GX, GY]; }, FIT, get fruits() { return fruits; }, get state() { return state; }, get score() { return score; }, drop: (x) => { aimX = x; drop(); }, geo: () => [BX, BY, BW, BH] };
addEventListener('resize', () => { bg = null; });
naShow(); home(); lockCheck();
requestAnimationFrame(frame);
}

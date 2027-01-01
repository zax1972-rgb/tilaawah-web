/* Hole Fruit – steer a hole round the garden. Fruit that fits falls in and makes the hole bigger, so bigger fruit fits next.
   Classic: three pieces of rubbish and the game is over. Arcade: 2 minutes, each piece of rubbish costs 10 seconds. */
{
const K = KIT({ key: 'qr.hl', id: 'hole', name: 'Hole Fruit', icon: '🕳️', sub: "Swallow fruit to grow – but don't swallow the rubbish!",
  hud: '<span class="pill" id="hLives" aria-label="Lives"></span><span class="pill" id="hSize"></span>',
  help: "Drag your finger anywhere to steer the hole (or use the mouse or arrow keys). Small fruit falls in first. Every fruit makes the hole bigger, so you can swallow bigger and bigger fruit. Your own fruit wears a gold crown and is worth three times the points. Anything with a red ring is rubbish that will fall in – crisp packets, cans, bags, cones and bins. Swallow three and the game is over!",
  start, update, draw, info: () => `size ${sizeN()} · ${eaten} fruit eaten`, home: () => { scene(); } });
const { $, ctx, clamp, lerp, rnd, IMG } = K, Q = 0.74;   // Q: how flat the ground looks

/* ---------- fruit, from the smallest to the biggest ---------- */
const LADDER = [['blueberry', 12], ['cherry', 15], ['grape', 19], ['strawberry', 23], ['lime', 28], ['plum', 33], ['lemon', 39], ['kiwi', 46], ['apple', 55], ['orange', 66], ['pear', 80], ['mango', 97], ['pomegranate', 118], ['pineapple', 145], ['cantaloupe', 180], ['watermelon', 225]];
const COL = Object.fromEntries(K.FA.FRUITS.map((f) => [f.k, f.c]));
LADDER.forEach(([k]) => K.fruitPic(k, 192)); K.fruitPic(K.MY, 192);
/* ---------- rubbish, from the smallest to the biggest ---------- */
const S = (x) => `<svg width="192" height="192" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">${x}</svg>`;
const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#212529"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#adb5bd"/>`;
const RUB = { wrapper: [11, 'a sweet wrapper', S('<path d="M8 34 L30 46 L30 62 L8 76 L16 55Z M92 34 L70 46 L70 62 L92 76 L84 55Z" fill="#9775fa" stroke="#5f3dc4" stroke-width="3"/><rect x="28" y="36" width="44" height="36" rx="9" fill="#b197fc" stroke="#5f3dc4" stroke-width="3"/><path d="M38 38 L34 70 M52 37 L48 71 M66 38 L62 70" stroke="#fff" stroke-width="4" opacity=".8"/>')],
  can: [15, 'a squashed can', S('<path d="M28 18 L74 14 L69 38 L77 58 L72 90 L30 92 L34 62 L25 42Z" fill="#4dabf7" stroke="#1864ab" stroke-width="3"/><path d="M26 40 L70 36 L76 56 L34 62Z" fill="#e7f5ff"/><ellipse cx="51" cy="16" rx="23" ry="7" fill="#dee2e6" stroke="#868e96" stroke-width="3"/><ellipse cx="54" cy="16" rx="8" ry="3" fill="#495057"/>')],
  crisps: [20, 'a crisp packet', S('<path d="M22 12 L78 10 L74 50 L80 90 L20 92 L27 50Z" fill="#748ffc" stroke="#364fc7" stroke-width="3"/><path d="M22 12 L78 10 L77 20 L23 22Z M21 82 L79 80 L80 90 L20 92Z" fill="#dbe4ff"/><ellipse cx="50" cy="50" rx="19" ry="17" fill="#fff"/><path d="M39 52 Q50 38 61 50 Q52 62 39 52Z" fill="#ffd43b" stroke="#e67700" stroke-width="2"/><path d="M33 28 L37 74" stroke="#fff" stroke-width="3" opacity=".45"/>')],
  bottle: [27, 'a plastic bottle', S('<rect x="41" y="4" width="18" height="11" rx="2" fill="#1971c2"/><path d="M43 15 H57 V24 C70 31 70 38 70 46 V86 Q70 95 61 95 H39 Q30 95 30 86 V46 C30 38 30 31 43 24Z" fill="#c5f6fa" stroke="#0c8599" stroke-width="3" opacity=".95"/><rect x="31" y="50" width="38" height="20" fill="#3bc9db"/><path d="M38 34 V88" stroke="#fff" stroke-width="5" opacity=".8"/>')],
  cone: [44, 'a traffic cone', S('<path d="M10 82 H90 L94 94 H6Z" fill="#343a40"/><path d="M43 8 Q50 2 57 8 L78 84 H22Z" fill="#f76707" stroke="#a63c00" stroke-width="2.5"/><path d="M37 32 H63 L68 50 H32Z M28 66 H72 L75 76 H25Z" fill="#fff"/>')],
  tyre: [56, 'an old tyre', S('<circle cx="50" cy="52" r="42" fill="#343a40" stroke="#16191c" stroke-width="4"/><circle cx="50" cy="52" r="34" fill="none" stroke="#5c636a" stroke-width="3" stroke-dasharray="7 6"/><circle cx="50" cy="52" r="20" fill="#adb5bd" stroke="#212529" stroke-width="4"/><circle cx="50" cy="52" r="8" fill="#495057"/>')],
  bag: [72, 'a rubbish bag', S('<path d="M44 24 C20 30 6 60 12 80 C16 97 84 97 88 80 C94 60 80 30 56 24Z" fill="#343a40" stroke="#101214" stroke-width="3"/><path d="M44 25 L34 8 L50 16 L66 7 L56 25Z" fill="#495057" stroke="#101214" stroke-width="3"/><path d="M42 25 H58" stroke="#ffd43b" stroke-width="5"/><path d="M28 48 Q20 66 26 80 M66 42 Q78 58 74 72" stroke="#868e96" stroke-width="4" fill="none" opacity=".7"/>')],
  bin: [95, 'a litter bin', S('<path d="M18 30 H82 L75 94 H25Z" fill="#868e96" stroke="#343a40" stroke-width="3"/><path d="M33 34 L37 90 M50 34 V90 M67 34 L63 90" stroke="#495057" stroke-width="4"/><rect x="12" y="19" width="76" height="13" rx="6" fill="#adb5bd" stroke="#343a40" stroke-width="3"/><path d="M26 19 L30 5 L42 15 L54 4 L62 19" fill="#dbe4ff" stroke="#364fc7" stroke-width="2.5"/>')],
  wheelie: [128, 'a wheelie bin', S(`<path d="M20 24 H80 L74 88 H26Z" fill="#2b8a3e" stroke="#12401d" stroke-width="3"/><path d="M14 12 H82 Q88 12 88 18 V26 H14Z" fill="#37b24d" stroke="#12401d" stroke-width="3"/><rect x="36" y="42" width="28" height="22" rx="3" fill="#fff"/><path d="M43 53 H57 M50 46 V60" stroke="#2b8a3e" stroke-width="4"/>${wheel(30, 88, 9)}${wheel(70, 88, 9)}`)],
  sofa: [170, 'an old sofa', S('<rect x="14" y="22" width="72" height="42" rx="12" fill="#845ef7" stroke="#3b2496" stroke-width="3"/><rect x="4" y="42" width="20" height="40" rx="9" fill="#7048e8" stroke="#3b2496" stroke-width="3"/><rect x="76" y="42" width="20" height="40" rx="9" fill="#7048e8" stroke="#3b2496" stroke-width="3"/><rect x="22" y="54" width="56" height="26" rx="6" fill="#9775fa" stroke="#3b2496" stroke-width="3"/><path d="M50 55 V79 M36 30 l8 8 m0 -8 l-8 8" stroke="#3b2496" stroke-width="3"/><path d="M14 82 V90 M86 82 V90" stroke="#3b2414" stroke-width="6"/>')],
  skip: [230, 'a skip', S('<path d="M20 40 L32 20 L46 34 L60 14 L76 38Z" fill="#a98467" stroke="#4e342e" stroke-width="3"/><path d="M2 38 H98 L84 86 H16Z" fill="#fcc419" stroke="#7a5200" stroke-width="3.5"/><path d="M4 46 H96" stroke="#7a5200" stroke-width="4"/><path d="M26 50 L32 82 M50 50 V82 M74 50 L68 82" stroke="#e67700" stroke-width="5"/>')],
  lorry: [330, 'a bin lorry', S(`<rect x="2" y="18" width="62" height="58" rx="5" fill="#2f9e44" stroke="#12401d" stroke-width="3"/><path d="M66 34 H84 L97 54 V76 H66Z" fill="#f8f9fa" stroke="#343a40" stroke-width="3"/><path d="M72 40 H82 L90 54 H72Z" fill="#74c0fc"/><path d="M12 30 V64 M26 30 V64 M40 30 V64 M54 30 V64" stroke="#237032" stroke-width="5"/>${wheel(18, 80, 11)}${wheel(50, 80, 11)}${wheel(82, 80, 11)}`)] };
Object.entries(RUB).forEach(([k, v]) => K.picture(k, v[2], 192)); const RK = Object.keys(RUB);

/* ---------- the world ---------- */
let hole = { x: 0, y: 0, r: 30, g: 1, vx: 0, vy: 0 }, things = [], parts = [], texts = [], z = 1, lives = 3, eaten = 0, grace = 0, magnet = 0, shake = 0, tooBig = 0, lastEat = -9, run = 0, over = 0;
const rAt = (g) => 30 * Math.pow(1.24, Math.min(g, 15) - 1), sizeN = () => Math.floor(Math.min(15, hole.g));
const scrR = () => lerp(27, 62, 1 - Math.exp(-(hole.g - 1) / 6)) * clamp(Math.min(K.W, K.H) / 420, 0.9, 1.5);   // how big the hole looks on the screen
const half = (m) => [K.W / z / 2 * m, K.H / z / Q / 2 * m];
function pickThing(anyGood) {
  const bad = !anyGood && Math.random() < clamp(0.17 + K.t * 0.0011 + hole.g * 0.008, 0.17, 0.42), u = Math.random();
  if (!bad) { if (!anyGood && magnet <= 0 && Math.random() < 0.008) return { k: 'magnet', r: hole.r * 0.5, v: 0 };
    const want = hole.r * (u < 0.66 ? rnd(0.3, 0.84) : u < 0.88 ? rnd(0.86, 1.3) : rnd(1.3, 2)); let i = 0; while (i < LADDER.length - 1 && LADDER[i + 1][1] <= want * 1.06) i++;
    if (want > 240) i = LADDER.length - 1 - Math.floor(Math.random() * 5); const mine = Math.random() < 0.05;
    return { k: mine ? K.MY : LADDER[i][0], r: want > 240 ? want : LADDER[i][1] * rnd(0.94, 1.06), crown: mine, v: i + 1 }; }
  const want = hole.r * (u < 0.65 ? rnd(0.38, 0.86) : rnd(1, 2)); let b = RK[0]; for (const k of RK) if (Math.abs(Math.log(RUB[k][0] / want)) < Math.abs(Math.log(RUB[b][0] / want))) b = k;
  const mv = hole.g > 3 && Math.random() < 0.22, a = rnd(0, 6.283);   // later on, some rubbish blows about
  return { k: b, r: want > 380 ? want : RUB[b][0], bad: true, v: 0, mx: mv ? Math.cos(a) : 0, my: mv ? Math.sin(a) : 0 };
}
function addThing(first) {
  const [hx, hy] = half(1.5), [vx, vy] = half(1.08), o = pickThing(first && things.length < 14);
  for (let n = 0; n < 14; n++) {
    const x = hole.x + rnd(-hx, hx), y = hole.y + rnd(-hy, hy), dx = Math.abs(x - hole.x), dy = Math.abs(y - hole.y);
    if (!first && dx < vx + o.r && dy < vy + o.r) continue; if (Math.hypot(dx, dy) < hole.r * (o.bad ? 4.5 : 1.7) + o.r) continue;
    if (things.some((q) => Math.hypot(q.x - x, q.y - y) < (q.r + o.r) * 0.95)) continue;
    things.push(Object.assign(o, { x, y, ph: rnd(0, 6.3), lean: 0, tilt: rnd(-0.12, 0.12) })); return;
  }
}
const fill = (first) => { const N = clamp(K.W * K.H / 5200, 50, 165); for (let i = things.length; i < N; i++) addThing(first); };
function reset() { hole = { x: 0, y: 0, r: 30, g: 1, vx: 0, vy: 0 }; things = []; parts = []; texts = []; lives = 3; eaten = 0; grace = 0; magnet = 0; shake = 0; run = 0; over = 0; lastEat = -9; z = scrR() / hole.r; fill(true); }
function scene() { reset(); }
function start() { reset(); stick = null; mouse.on = false; texts.push({ s: K.mode === 'a' ? '⚡ 2 minutes – go!' : 'Small fruit first!', t: 0, big: 1 }); lifeHud(); }
const lifeHud = () => { $('hLives').hidden = K.mode === 'a'; $('hLives').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives); $('hSize').innerHTML = `Size <b>${sizeN()}</b>`; };

/* ---------- steering: drag anywhere like a joystick, or point with the mouse, or use the arrow keys ---------- */
let stick = null; const mouse = { x: 0, y: 0, on: false }, keys = new Set();
K.cv.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; mouse.on = false; } });
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; } else if (stick && e.pointerId === stick.id) { stick.dx = e.clientX - stick.x; stick.dy = e.clientY - stick.y; const d = Math.hypot(stick.dx, stick.dy); if (d > 60) { stick.x += stick.dx * (1 - 60 / d); stick.y += stick.dy * (1 - 60 / d); stick.dx *= 60 / d; stick.dy *= 60 / d; } } });
['pointerup', 'pointercancel'].forEach((v) => addEventListener(v, (e) => { if (stick && e.pointerId === stick.id) stick = null; }));
const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
addEventListener('keydown', (e) => { if (KEYS[e.key] && K.state === 'play') { keys.add(e.key); e.preventDefault(); } }); addEventListener('keyup', (e) => keys.delete(e.key)); addEventListener('blur', () => { keys.clear(); stick = null; mouse.on = false; });
function steer() {
  let x = 0, y = 0;
  if (keys.size) { keys.forEach((k) => { x += KEYS[k][0]; y += KEYS[k][1]; }); mouse.on = false; } else if (stick) { x = stick.dx / 42; y = stick.dy / 42; }
  else if (mouse.on) { x = (mouse.x - K.W / 2) / 130; y = (mouse.y - K.H / 2) / 130; if (Math.hypot(x, y) < 0.12) x = y = 0; }
  const d = Math.hypot(x, y); return d > 1 ? [x / d, y / d] : [x, y];
}

/* ---------- each frame ---------- */
function burst(x, y, c, n, r) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(0.6, 2.6) * r; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - r, c, t: 0, l: rnd(0.35, 0.7), r: rnd(0.06, 0.15) * r }); } }
function swallow(o) {
  if (o.k === 'magnet') { magnet = 7; K.cheer(); texts.push({ s: '🧲 Fruit magnet!', t: 0, big: 1 }); return; }
  if (o.bad) {
    shake = 0.5; grace = 1.2; K.noise(0.4, 0.5, 500, 90); K.tone(180, 0.45, 0.14, 'sawtooth', 0.4); burst(hole.x, hole.y, '#868e96', 18, hole.r); navigator.vibrate?.(120);
    if (K.mode === 'a') { K.aT = Math.max(0.01, K.aT - 10); texts.push({ s: `Yuck – ${RUB[o.k][1]}! −10 seconds`, t: 0, big: 1, bad: 1 }); }
    else { lives--; lifeHud(); if (lives <= 0) { over = 1.1; texts.push({ s: `Yuck – ${RUB[o.k][1]}!`, t: 0, big: 1, bad: 1 }); } else texts.push({ s: `Yuck – ${RUB[o.k][1]}! ${lives} ${lives === 1 ? 'life' : 'lives'} left`, t: 0, big: 1, bad: 1 }); }
    return;
  }
  eaten++; run = K.t - lastEat < 1.1 ? run + 1 : 1; lastEat = K.t; const combo = Math.min(5, 1 + Math.floor(run / 6)), pts = o.v * 5 * (o.crown ? 3 : 1) * combo; K.score += pts;
  texts.push({ x: hole.x + rnd(-0.4, 0.4) * hole.r, y: hole.y - hole.r, s: '+' + pts + (combo > 1 ? ` ×${combo}` : ''), t: 0 }); burst(hole.x, hole.y, COL[o.k] || '#ffd43b', 7, hole.r * 0.7);
  K.tone([392, 440, 523, 587, 659, 784][run % 6], 0.12, 0.07, 'triangle', 1.5); K.tone(150, 0.12, 0.08, 'sine', 0.5);
  const was = sizeN(); hole.g += Math.pow(clamp(o.r / hole.r, 0.1, 1), 1.3) / (4.5 + hole.g * 1.1) * (o.crown ? 1.5 : 1);
  if (sizeN() > was) { K.cheer(); texts.push({ s: `Bigger! Size ${sizeN()}`, t: 0, big: 1 }); burst(hole.x, hole.y, '#ffe066', 26, hole.r * 1.3); lifeHud(); }
}
function update(dt) {
  if (over > 0) { over -= dt; if (over <= 0) { K.end('Three pieces of rubbish!', `size ${sizeN()} · ${eaten} fruit eaten`); return; } }
  const [sx, sy] = over > 0 ? [0, 0] : steer(), sp = 235 * clamp(Math.min(K.W, K.H) / 420, 0.9, 1.5) / z, e = 1 - Math.exp(-dt * 9);
  hole.vx = lerp(hole.vx, sx * sp, e); hole.vy = lerp(hole.vy, sy * sp / Q * 0.86, e); hole.x += hole.vx * dt; hole.y += hole.vy * dt;
  hole.r = lerp(hole.r, rAt(hole.g), 1 - Math.exp(-dt * 6)); z = lerp(z, scrR() / rAt(hole.g), 1 - Math.exp(-dt * 2.5));
  grace = Math.max(0, grace - dt); magnet = Math.max(0, magnet - dt); tooBig -= dt;
  const [fx, fy] = half(1.75);
  for (const o of things) {
    if (o.fall != null) { o.fall += dt / 0.42; const q = 1 - Math.exp(-dt * 11); o.x = lerp(o.x, hole.x, q); o.y = lerp(o.y, hole.y, q); if (o.fall >= 1) { o.gone = 1; swallow(o); } continue; }
    if (o.mx || o.my) { o.x += o.mx * 34 / z * dt; o.y += o.my * 34 / z * dt; }
    const dx = hole.x - o.x, dy = hole.y - o.y, d = Math.hypot(dx, dy) || 1, fits = o.r <= hole.r * 0.92;
    if (magnet > 0 && !o.bad && fits && d < hole.r * 5) { const m = hole.r * 5 * dt * (1.2 - d / (hole.r * 5)); o.x += dx / d * m; o.y += dy / d * m; }
    if (fits && !(o.bad && grace > 0) && over <= 0) {
      if (d < hole.r - o.r * 0.42) { o.fall = 0; o.sx = o.x; continue; }
      if (d < hole.r + o.r * 0.35) { o.lean = lerp(o.lean, clamp(dx / d, -1, 1) * 0.5, 0.25); if (!o.bad) { o.x += dx * dt * 3; o.y += dy * dt * 3; } } else o.lean *= 0.85;
    } else if (!fits && !o.bad && d < hole.r) { o.lean = Math.sin(K.t * 28) * 0.07; if (tooBig <= 0) { tooBig = 4; texts.push({ x: o.x, y: o.y - o.r, s: 'Too big – grow first!', t: 0 }); K.tone(220, 0.12, 0.05, 'sine', 0.8); } } else o.lean *= 0.85;
    if (Math.abs(dx) > fx + o.r || Math.abs(dy) > fy + o.r || o.r < hole.r * 0.1) o.gone = 1;
  }
  things = things.filter((o) => !o.gone); fill(false); fx_(dt);
}
function fx_(dt) { shake = Math.max(0, shake - dt); for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 5 * hole.r * dt; } parts = parts.filter((p) => p.t < p.l); texts.forEach((x) => (x.t += dt)); texts = texts.filter((x) => x.t < (x.big ? 1.9 : 0.9)); }

/* ---------- drawing ---------- */
const hash = (a, b, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 974634777) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function checker(c, al) {   // mown grass in squares
  if (al <= 0.02) return; const s = c * z, sy = s * Q, x0 = K.W / 2 - hole.x * z, y0 = K.H / 2 - hole.y * z * Q; ctx.globalAlpha = al; ctx.fillStyle = '#3d9140'; ctx.beginPath();
  for (let i = Math.floor(-x0 / s); i * s + x0 < K.W; i++) for (let j = Math.floor(-y0 / sy); j * sy + y0 < K.H; j++) if ((i + j) & 1) ctx.rect(i * s + x0, j * sy + y0, s + 0.5, sy + 0.5); ctx.fill();
  for (let i = Math.floor(-x0 / s); i * s + x0 < K.W; i++) for (let j = Math.floor(-y0 / sy); j * sy + y0 < K.H; j++) { const h = hash(i, j, c | 0); if (h > 0.3) continue; const x = (i + 0.2 + h * 2) * s + x0, y = (j + 0.15 + hash(j, i) * 0.7) * sy + y0, r = s * 0.022; ctx.fillStyle = h < 0.1 ? '#fcc2d7' : '#fff'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * 1.257) * r * 1.5, y + Math.sin(k * 1.257) * r * 1.2, r, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}
const SX = (x) => (x - hole.x) * z + K.W / 2, SY = (y) => (y - hole.y) * z * Q + K.H / 2;
function places() {   // picnic blankets, ponds and playgrounds: they stay the same size, so you can see how much the hole has grown
  for (const [cell, kind] of [[2600, 2], [1300, 1], [520, 0]]) { if (cell * z < 55) continue; const [hx, hy] = half(1);
    for (let i = Math.floor((hole.x - hx) / cell) - 1; i <= (hole.x + hx) / cell; i++) for (let j = Math.floor((hole.y - hy) / cell) - 1; j <= (hole.y + hy) / cell; j++) {
      const h = hash(i, j, kind + 7); if (h > 0.42 || (i === 0 && j === 0)) continue; const w = cell * 0.42, x = SX(i * cell + cell * (0.05 + h)), y = SY(j * cell + cell * (0.1 + hash(j, i, kind))), ww = w * z, hh = w * 0.8 * z * Q;
      if (kind === 0) { ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x + ww * 0.02, y + hh * 0.04, ww, hh); ctx.fillStyle = '#fff5f5'; ctx.fillRect(x, y, ww, hh); ctx.fillStyle = h < 0.2 ? 'rgba(224,49,49,.5)' : 'rgba(28,126,214,.5)'; for (let k = 0; k < 7; k += 2) { ctx.fillRect(x + k * ww / 7, y, ww / 7, hh); ctx.fillRect(x, y + k * hh / 7, ww, hh / 7); } }
      else if (kind === 1) { const e = (c, f) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + ww / 2, y + hh / 2, ww / 2 * f, hh / 2 * f, 0, 0, 7); ctx.fill(); }; e('#d8c08a', 1.1); e('#4dabf7', 1); e('#74c0fc', 0.8); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = Math.max(1, ww * 0.008); ctx.beginPath(); ctx.ellipse(x + ww / 2, y + hh / 2, ww * 0.25, hh * 0.25, 0, K.t % 6.28, (K.t % 6.28) + 2); ctx.stroke(); }
      else { ctx.fillStyle = '#6c757d'; ctx.fillRect(x, y, ww, hh); ctx.strokeStyle = '#f8f9fa'; ctx.lineWidth = Math.max(1, ww * 0.012); ctx.strokeRect(x + ww * 0.06, y + hh * 0.08, ww * 0.88, hh * 0.84); ctx.beginPath(); ctx.moveTo(x + ww / 2, y + hh * 0.08); ctx.lineTo(x + ww / 2, y + hh * 0.92); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x + ww / 2, y + hh / 2, ww * 0.12, ww * 0.12 * Q, 0, 0, 7); ctx.stroke(); } } }
}
function drawThing(o) {
  const x = SX(o.x), y = SY(o.y), R = o.r * z; if (x < -R * 2 || x > K.W + R * 2 || y < -R * 2 || y > K.H + R * 3) return;
  const f = o.fall, im = IMG[o.k]; let s = R * 1.22, oy = 0, a = o.tilt + o.lean; const falls = o.r <= hole.r * 0.92;
  if (f == null) {
    ctx.fillStyle = 'rgba(0,0,0,.24)'; ctx.beginPath(); ctx.ellipse(x + R * 0.12, y + R * 0.42, R * 0.92, R * 0.4, 0, 0, 7); ctx.fill();
    if (o.bad && falls && K.state !== 'menu') { ctx.strokeStyle = `rgba(255,60,60,${0.6 + 0.3 * Math.sin(K.t * 6 + o.ph)})`; ctx.lineWidth = Math.max(2, R * 0.1); ctx.beginPath(); ctx.ellipse(x, y + R * 0.38, R * 1.2, R * 0.72, 0, 0, 7); ctx.stroke(); }
    oy = -R * 0.45 - (o.mx ? Math.abs(Math.sin(K.t * 5 + o.ph)) * R * 0.25 : 0); if (o.mx) a += Math.sin(K.t * 5 + o.ph) * 0.2;
  } else { oy = -R * 0.45 + f * f * R * 3.2; s *= 1 - f * 0.35; a += f * 1.6 * (o.sx > hole.x ? -1 : 1); }
  ctx.save(); ctx.translate(x, y + oy); ctx.rotate(a);
  if (o.k === 'magnet') { ctx.font = `${s * 1.5}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = `rgba(255,240,150,${0.55 + 0.25 * Math.sin(K.t * 6)})`; ctx.beginPath(); ctx.arc(0, 0, s * 1.15, 0, 7); ctx.fill(); ctx.fillStyle = '#000'; ctx.fillText('🧲', 0, 0); }
  else if (im) ctx.drawImage(im, -s, -s, s * 2, s * 2);
  if (o.crown && IMG.crown) ctx.drawImage(IMG.crown, -s * 0.5, -s * 1.25, s, s * 0.84);
  ctx.restore();
  if (f != null && f > 0.25) { ctx.globalAlpha = clamp((f - 0.25) * 1.1, 0, 0.8); ctx.fillStyle = '#0b0614'; ctx.beginPath(); ctx.arc(x, y + oy, s * 1.1, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
}
function draw(dt) {
  if (K.state === 'menu') { hole.x += 22 * dt / z; hole.y += 8 * dt / z; const [fx, fy] = half(1.75); things = things.filter((o) => o.fall == null && Math.abs(o.x - hole.x) < fx && Math.abs(o.y - hole.y) < fy); fill(false); fx_(dt); }
  const W = K.W, H = K.H; ctx.save(); if (shake > 0) ctx.translate(rnd(-9, 9) * shake, rnd(-9, 9) * shake);
  ctx.fillStyle = '#37863a'; ctx.fillRect(-10, -10, W + 20, H + 20);
  const L = Math.log2(1 / z) + 4, k = Math.floor(L), fr = L - k, c = 72 * Math.pow(2, k - 4); checker(c, 1 - fr); checker(c * 2, fr); places();
  const X = SX(hole.x), Y = SY(hole.y), R = hole.r * z, ry = R * Q, rim = COL[K.MY] || '#ffd43b', showHole = K.state !== 'menu' || !$('sEnd').hidden;
  if (showHole) {
    if (magnet > 0) { ctx.strokeStyle = `rgba(255,230,120,${0.35 + 0.2 * Math.sin(K.t * 8)})`; ctx.lineWidth = 3; for (const q of [1.5, 2.2, 3]) { const u = q - (K.t * 1.4 % 0.7); ctx.beginPath(); ctx.ellipse(X, Y, R * u, ry * u, 0, 0, 7); ctx.stroke(); } }
    const E = (x, y, a, b, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 7); ctx.fill(); };
    E(X, Y + R * 0.05, R * 1.17, ry * 1.17, 'rgba(0,0,0,.25)'); E(X, Y, R * 1.12, ry * 1.12, grace > 0 && Math.sin(K.t * 30) > 0 ? '#ff6b6b' : rim); E(X, Y, R * 1.03, ry * 1.03, '#2b1a10');
    ctx.save(); ctx.beginPath(); ctx.ellipse(X, Y, R, ry, 0, 0, 7); ctx.clip(); const g = ctx.createLinearGradient(0, Y - ry, 0, Y + ry); g.addColorStop(0, '#8a5a34'); g.addColorStop(0.35, '#3a2213'); g.addColorStop(1, '#0b0614'); ctx.fillStyle = g; ctx.fillRect(X - R, Y - ry, R * 2, ry * 2); E(X, Y + ry * 0.3, R * 0.94, ry * 0.92, '#0b0614'); ctx.restore();
    // how close the next size is
    ctx.lineWidth = Math.max(4, R * 0.09); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(X, Y, R * 1.26, ry * 1.26, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#ffe066'; ctx.beginPath(); ctx.ellipse(X, Y, R * 1.26, ry * 1.26, 0, -1.571, -1.571 + 6.283 * (hole.g % 1)); ctx.stroke();
    // falling in: hidden by the front edge of the hole
    ctx.save(); ctx.beginPath(); ctx.rect(-20, -20, W + 40, Y + 20); ctx.ellipse(X, Y, R, ry, 0, 0, Math.PI); ctx.clip(); things.filter((o) => o.fall != null).forEach(drawThing); ctx.restore();
  }
  things.filter((o) => o.fall == null).sort((a, b) => a.y - b.y).forEach(drawThing);
  for (const p of parts) { ctx.globalAlpha = 1 - p.t / p.l; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(SX(p.x), SY(p.y), Math.max(1.5, p.r * z), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; let n = 0;
  for (const x of texts) { const big = x.big, life = big ? 1.9 : 0.9, px = big ? Math.min(30, W / 15) : 19; ctx.globalAlpha = clamp((life - x.t) * 3, 0, 1); ctx.font = `800 ${px}px 'Baloo 2',sans-serif`; const tx = big ? W / 2 : SX(x.x), ty = big ? H * 0.27 + n++ * px * 1.3 : SY(x.y) - x.t * 46; ctx.lineWidth = 6; ctx.strokeStyle = x.bad ? '#7a1020' : 'rgba(40,20,0,.75)'; ctx.strokeText(x.s, tx, ty); ctx.fillStyle = x.bad ? '#ffe3e3' : '#ffe08a'; ctx.fillText(x.s, tx, ty); } ctx.globalAlpha = 1;
  if (stick && K.state === 'play') { ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(stick.x, stick.y, 46, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(stick.x + stick.dx * 0.6, stick.y + stick.dy * 0.6, 20, 0, 7); ctx.fill(); }
}
window.__HL = { K, get hole() { return hole; }, get things() { return things; }, get lives() { return lives; }, get z() { return z; }, mouse, keys };
K.go();
}

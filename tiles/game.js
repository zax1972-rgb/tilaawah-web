/* Fruity Tiles – tap the free tiles to send them to the bar at the top. Three of the same fruit disappear.
   Classic: if the bar fills up the game is over; clear every tile for the next level. Arcade: 2 minutes, a full bar tips its tiles back and costs 10 seconds. */
{
const SLOTS = 7;
const K = KIT({ key: 'qr.ft', id: 'tiles', name: 'Fruity Tiles', icon: '🥝', sub: "Match three of the same fruit – don't let the bar fill up!",
  hud: '<span class="pill">Level <b id="hLevel">1</b></span>', tools: '<button id="bUndo">↩️ Undo <b id="nUndo"></b></button><button id="bMix">🔀 Shuffle <b id="nMix"></b></button>',
  extra: '<div class="row" id="rowFrom1" hidden style="margin-top:8px"><button class="ghost" id="bFrom1" style="min-height:44px;font-size:15px">Start again from level 1</button></div>',
  help: "Tap a bright tile to send it to the bar at the top. Dark tiles are trapped – free them by taking the tiles on top. Three of the same fruit in the bar disappear. The bar holds 7 tiles: if it fills up, the game is over. Clear every tile to reach the next level. Every level can be cleared! Your own fruit wears a gold crown and is worth double.",
  start, update, draw, resize: lay, info: () => `reached level ${level} · ${sets} sets matched`, holdClock: () => wait > 0, home: () => { K.$('bPlay').textContent = K.SAVE.lvl > 1 ? `Classic · level ${K.SAVE.lvl} ▸` : 'Classic ▸'; K.$('rowFrom1').hidden = !(K.SAVE.lvl > 1); } });
const { $, ctx, clamp, lerp, rnd, IMG } = K; document.body.classList.add('barTop');
K.SAVE.lvl = K.SAVE.lvl || 1;
const KINDS = ['apple', 'banana', 'grape', 'orange', 'strawberry', 'kiwi', 'blueberry', 'watermelon', 'lemon', 'cherry', 'pineapple', 'dragon', 'pear', 'starfruit', 'coconut', 'plum', 'lime', 'papaya', 'ggrape', 'durian'];
const ALL = [K.MY, ...KINDS.filter((k) => k !== K.MY)], COL = Object.fromEntries(K.FA.FRUITS.map((f) => [f.k, f.c])); ALL.forEach((k) => K.fruitPic(k, 160));

let tiles = [], bar = [], hist = [], parts = [], texts = [], level = 1, sets = 0, cols = 6, rows = 7, wait = 0, over = 0, undo = 3, mix = 2, lastSet = -9, combo = 0, bump = 0, T = 50, BX = 0, BY = 0, SW = 44, barY = 110, barX = 0;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- a level: a fruity shape in layers ---------- */
const SHAPES = [
  () => true,                                                              // a crate
  (x, y) => Math.abs(x) + Math.abs(y) <= 1.25,                             // a diamond
  (x, y) => x * x + y * y <= 1.12,                                         // an orange
  (x, y) => Math.abs(x) < 0.42 || Math.abs(y) < 0.38,                      // a plus
  (x, y) => { const u = Math.abs(x), v = y; return v < -0.1 ? u > 0.1 || v > -0.72 : u + v < 1.15; },   // a strawberry (heart)
  (x, y) => Math.abs(x) >= Math.abs(y) * 0.75 - 0.12,                      // a butterfly
  (x, y) => Math.max(Math.abs(x), Math.abs(y)) > 0.45 || Math.abs(x) + Math.abs(y) < 0.3,   // a ring with a pip in the middle
  (x, y) => y > -1.1 && Math.abs(x) <= (y + 1.35) * 0.55,                  // a slice of watermelon
  (x, y) => Math.abs(x) < 0.2 || Math.abs(x) > 0.55                        // three bunches
];
const covers = (a, b) => a.l > b.l && Math.abs(a.x - b.x) < 0.99 && Math.abs(a.y - b.y) < 0.99;
const isFree = (q, set) => !set.some((o) => o !== q && covers(o, q));
function build(l) {
  const want = Math.min(126, [18, 27, 36, 48, 57, 66, 75][l - 1] || 66 + l * 3), G = [[6, 3], [5, 6], [6, 6], [6, 7]][l - 1] || [7, 7 + (l % 2)], sh = SHAPES[(l - 1) % SHAPES.length];
  cols = G[0]; rows = G[1]; const out = [];
  for (let k = 0; k < 12 && out.length < want; k++) {   // each layer sits half a tile across from the one below, and a little smaller
    const off = k % 2 ? 0.5 : 0, n = Math.floor(k / 2) * 0.5, L = [];
    for (let y = off; y <= rows - 1 - off; y++) for (let x = off; x <= cols - 1 - off; x++) { const nx = (x - (cols - 1) / 2) / ((cols - 1) / 2), ny = (y - (rows - 1) / 2) / ((rows - 1) / 2); if (Math.max(Math.abs(nx), Math.abs(ny)) > 1.01 - n * 0.3) continue; if (sh(nx * (1 + n * 0.25), ny * (1 + n * 0.25))) L.push({ x, y, l: k, d: nx * nx + ny * ny }); }
    L.sort((a, b) => a.d - b.d); out.push(...L.slice(0, want - out.length));
  }
  while (out.length % 3) out.pop();
  const types = ALL.slice(0, 1).concat(shuffle(ALL.slice(1)).slice(0, clamp(3 + Math.round(l * 1.1), 4, 17))), need = [];
  for (let i = 0; i < out.length / 3; i++) need.push(types[i < types.length ? i : Math.floor(Math.random() * types.length)]);
  deal(out, shuffle(need).map((k) => [k, 3]), l < 3 ? 1 : l < 7 ? 2 : 3); return out;
}
// puts the fruit on the tiles in an order that can really be played, so a level can always be cleared
function deal(list, groups, open) {
  let left = list.slice(); const now = []; groups = groups.slice();
  while (left.length) { while (now.length < open && groups.length) now.push(groups.shift().slice()); const fr = left.filter((q) => isFree(q, left)), q = fr[Math.floor(Math.random() * fr.length)], i = Math.floor(Math.random() * now.length); q.k = now[i][0]; if (--now[i][1] <= 0) now.splice(i, 1); left = left.filter((o) => o !== q); }
}
function startLevel(l) {
  level = l; tiles = build(l); bar = []; hist = []; undo = 3; mix = 2; wait = 0.5; over = 0; if (K.mode === 'c') { K.SAVE.lvl = l; K.persist(); } lay();
  tiles.forEach((q) => { const [x, y] = spot(q); q.px = x; q.py = -T * 2 - rnd(0, 120); q.fx = x; q.fy = q.py; q.tx = x; q.ty = y; q.a = -0.03 * q.l * 3 - rnd(0, 0.12); q.dur = 0.42; q.s = 1; });
  free(); tools(); $('hLevel').textContent = l; texts.push({ s: `Level ${l}`, t: 0 });
}
function start(m, o) { sets = 0; combo = 0; lastSet = -9; parts = []; texts = []; startLevel(m === 'a' || o.one ? 1 : K.SAVE.lvl); }
const free = () => tiles.forEach((q) => (q.free = isFree(q, tiles)));
const tools = () => { $('nUndo').textContent = undo; $('nMix').textContent = mix; $('bUndo').disabled = !undo || !hist.length; $('bMix').disabled = !mix || tiles.length < 2; };

/* ---------- where things go ---------- */
function lay() {
  const hud = $('hud'), h = hud.hidden ? 100 : hud.offsetHeight, W = K.W, H = K.H; SW = Math.min(62, (W - 34) / SLOTS); barX = W / 2 - SW * SLOTS / 2; barY = h + 16;
  const side = H <= 520 && W > H; if (side && !hud.hidden) { const a = $('hClock').getBoundingClientRect().right + 16, b = $('bNash').getBoundingClientRect().left - 16; SW = Math.min(44, (b - a) / SLOTS); barX = (a + b) / 2 - SW * SLOTS / 2; barY = 14; }   // a phone on its side
  const top = barY + SW * 1.16 + (side ? 18 : 24), bot = H - (side ? 12 : 96); T = Math.max(16, Math.min(78, (W - 18) / cols, (bot - top) / (rows * 1.1 + 0.25))); BX = W / 2 - cols * T / 2; BY = top + Math.max(0, (bot - top - rows * T * 1.1) / 2);
  tiles.forEach((q) => { const [x, y] = spot(q); move(q, x, y, 1, 0.01); }); place(0.01);
}
const spot = (q) => [BX + (q.x + 0.5) * T, BY + (q.y + 0.5) * T * 1.1 - q.l * T * 0.07];
const slot = (i) => [barX + (i + 0.5) * SW, barY + SW * 0.56];
function move(q, x, y, s, dur) { q.fx = q.px ?? x; q.fy = q.py ?? y; q.fs = q.s ?? 1; q.tx = x; q.ty = y; q.ts = s; q.a = 0; q.dur = dur; }
const place = (dur = 0.24) => bar.forEach((q, i) => { const [x, y] = slot(i); move(q, x, y, SW * 0.9 / T, dur); });

/* ---------- playing ---------- */
K.cv.addEventListener('pointerdown', (e) => { if (K.state !== 'play' || wait > 0 || over) return; const x = e.clientX, y = e.clientY;
  const q = tiles.filter((o) => Math.abs(x - o.tx) < T / 2 && Math.abs(y - o.ty) < T * 0.55).sort((a, b) => b.l - a.l)[0]; if (!q) return;
  if (!q.free) { q.no = 0.3; K.tone(190, 0.1, 0.05, 'sine', 0.8); return; } take(q); });
function take(q) {
  if (bar.filter((o) => !o.done).length >= SLOTS) return;
  tiles = tiles.filter((o) => o !== q); let i = bar.length; for (let j = bar.length - 1; j >= 0; j--) if (bar[j].k === q.k && !bar[j].done) { i = j + 1; break; } bar.splice(i, 0, q); hist.push(q); K.tone(520, 0.07, 0.06, 'triangle', 1.3);
  const same = bar.filter((o) => o.k === q.k && !o.done); if (same.length === 3) { same.forEach((o) => { o.done = 0.27; }); hist = hist.filter((o) => !same.includes(o)); }
  place(); free(); tools();
  if (bar.filter((o) => !o.done).length >= SLOTS) over = 0.55;
}
function matched(k, x, y) {
  sets++; combo = K.t - lastSet < 4 ? combo + 1 : 0; lastSet = K.t; const pts = (30 + level * 5 + Math.min(5, combo) * 10) * (k === K.MY ? 2 : 1); K.score += pts;
  texts.push({ x, y: y + SW, s: `+${pts}${combo > 0 ? ` · combo ${combo + 1}` : ''}`, t: 0 }); for (let i = 0; i < 30; i++) { const a = rnd(0, 6.283), v = rnd(40, 260); parts.push({ x: x + rnd(-SW, SW), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, c: i % 5 ? COL[k] : '#fff', t: 0, l: rnd(0.4, 0.8), r: rnd(2.5, 6) }); }
  K.noise(0.16, 0.28, 1800, 500); [0, 4, 7].forEach((n, i) => K.tone(523 * Math.pow(2, (n + Math.min(5, combo) * 2) / 12), 0.16, 0.07, 'triangle', 0, i * 0.05));
}
function back(list) { list.forEach((q) => { bar = bar.filter((o) => o !== q); tiles.push(q); const [x, y] = spot(q); move(q, x, y, 1, 0.3); }); tiles.sort(order); free(); }
const order = (a, b) => a.l - b.l || a.y - b.y || a.x - b.x;
$('bUndo').onclick = () => { if (K.state !== 'play' || !undo || !hist.length || wait > 0 || over) return; undo--; back([hist.pop()]); place(); tools(); K.tone(440, 0.1, 0.06, 'triangle', 0.7); };
$('bMix').onclick = () => { if (K.state !== 'play' || !mix || tiles.length < 2 || wait > 0 || over) return; mix--; remix(); tools(); K.noise(0.3, 0.2, 700, 2000); };
function remix() {   // the fruit that finishes what is in the bar comes first, so the level can still be cleared
  const n = {}, b = {}; tiles.forEach((q) => (n[q.k] = (n[q.k] || 0) + 1)); bar.forEach((q) => { if (!q.done) b[q.k] = (b[q.k] || 0) + 1; }); const first = [], rest = [];
  for (const k in n) { let c = n[k]; if (b[k]) { first.push([k, Math.min(c, 3 - b[k])]); c -= 3 - b[k]; } for (; c > 0; c -= 3) rest.push([k, Math.min(3, c)]); }
  deal(tiles, [...shuffle(first).sort((p, q) => p[1] - q[1]), ...shuffle(rest)], 1); tiles.forEach((q) => (q.spin = 0.4));
}
function update(dt) {
  if (wait > 0) { wait -= dt; if (wait <= 0 && !tiles.length && !bar.length) { startLevel(level + 1); return; } }
  const done = bar.filter((o) => o.done); for (const o of done) o.done -= dt;
  const pop = done.filter((o) => o.done <= 0); if (pop.length) { for (const k of new Set(pop.map((o) => o.k))) { const g = pop.filter((o) => o.k === k); matched(k, g.reduce((s, o) => s + o.tx, 0) / g.length, g[0].ty); } bar = bar.filter((o) => !pop.includes(o)); place(0.18);
    if (!tiles.length && !bar.length) { const bonus = 100 + level * 20 + (undo + mix) * 10; K.score += bonus; K.cheer(); wait = 1.7; if (K.mode === 'a') K.aT += 15; texts.push({ s: `🎉 Level ${level} cleared! +${bonus}${K.mode === 'a' ? ' · +15 seconds' : ''}`, t: 0 }); for (let i = 0; i < 90; i++) parts.push({ x: rnd(0, K.W), y: rnd(-40, K.H * 0.3), vx: rnd(-50, 50), vy: rnd(40, 200), c: COL[ALL[i % 12]], t: 0, l: rnd(1, 1.7), r: rnd(3, 7) }); } }
  if (over > 0) { over -= dt; if (over <= 0) { over = 0; bump = 0.4; K.noise(0.4, 0.4, 500, 90);
    if (K.mode === 'a') { K.aT = Math.max(0.01, K.aT - 10); texts.push({ s: 'Bar full! −10 seconds', t: 0, bad: 1 }); back(bar.filter((o) => !o.done)); hist = []; remix(); place(); tools(); }
    else { K.end('The bar is full!', `reached level ${level} · ${sets} sets matched`); return; } } }
}

/* ---------- drawing ---------- */
const sprites = {}; function tileBase(px) {   // a chunky cream tile on a green back
  const n = Math.round(px); if (sprites[n]) return sprites[n]; const c = document.createElement('canvas'), D = 2; c.width = (n + 12) * D; c.height = (n * 1.22 + 12) * D; const x = c.getContext('2d'); x.scale(D, D); x.translate(6, 4);
  const w = n * 0.96, h = n * 1.06, r = n * 0.17, rr = (X, Y, W, H, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(X, Y, W, H, r); x.fill(); };
  x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 5; x.shadowOffsetY = 3 * D; rr(0, n * 0.1, w, h, '#2b8a3e'); x.shadowColor = 'transparent'; rr(0, n * 0.06, w, h, '#51cf66'); rr(0, n * 0.03, w, h, '#e9d8ae'); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fffdf5'); g.addColorStop(1, '#fdf0cf'); rr(0, 0, w, h - n * 0.03, g); x.strokeStyle = 'rgba(160,120,50,.35)'; x.lineWidth = 1; x.stroke(); return (sprites[n] = c);
}
function drawTile(q, dt) {
  if (q.a == null) return; q.a += dt / q.dur; const u = clamp(q.a, 0, 1), e = 1 - Math.pow(1 - u, 3); q.px = lerp(q.fx, q.tx, e); q.py = lerp(q.fy, q.ty, e); q.s = lerp(q.fs ?? 1, q.ts ?? 1, e);
  let s = q.s, ox = 0; if (q.no > 0) { q.no -= dt; ox = Math.sin(q.no * 50) * 3; } if (q.done && q.a >= 1) s *= 1 + 0.18 * (1 - q.done / 0.27); let sx = 1; if (q.spin > 0) { q.spin -= dt; sx = Math.abs(Math.cos(q.spin / 0.4 * Math.PI)); }
  const b = tileBase(T), w = T; ctx.save(); ctx.translate(q.px + ox, q.py); ctx.scale(s * sx, s); ctx.drawImage(b, -w * 0.48 - 6, -w * 0.53 - 4, b.width / 2, b.height / 2);
  const im = IMG[q.k], f = w * 0.84; if (im) ctx.drawImage(im, -f / 2, -f / 2 + w * 0.01, f, f); if (q.k === K.MY && IMG.crown) ctx.drawImage(IMG.crown, -w * 0.46, -w * 0.5, w * 0.34, w * 0.285);
  if (!q.free && !bar.includes(q)) { ctx.fillStyle = 'rgba(25,20,60,.46)'; ctx.beginPath(); ctx.roundRect(-w * 0.48, -w * 0.53, w * 0.96, w * 1.12, w * 0.17); ctx.fill(); } ctx.restore();
}
const bok = Array.from({ length: 22 }, () => [Math.random(), Math.random(), rnd(12, 62), rnd(0.03, 0.1)]);
function draw(dt) {
  const W = K.W, H = K.H, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4b2c8a'); g.addColorStop(0.55, '#36206b'); g.addColorStop(1, '#1d1236'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const now = performance.now() / 1000; for (const [x, y, r, a] of bok) { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(x * W, ((y - now * 0.006 * (1 + a * 8)) % 1 + 1) % 1 * (H + 140) - 70, r, 0, 7); ctx.fill(); }
  if (K.state === 'menu' && $('sEnd').hidden) return;
  ctx.save(); if (bump > 0) { bump -= dt; ctx.translate(Math.sin(bump * 60) * 7 * bump / 0.4, 0); }
  // the bar: a wooden fruit crate with seven spaces
  const n = bar.filter((o) => !o.done).length, warn = n >= SLOTS - 1, p = 8, bw = SW * SLOTS + p * 2, bh = SW * 1.12 + p * 2; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.roundRect(barX - p, barY - p + 5, bw, bh, 18); ctx.fill();
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.roundRect(barX - p, barY - p, bw, bh, 18); ctx.fill(); ctx.strokeStyle = warn ? `rgba(255,90,90,${0.65 + 0.35 * Math.sin(now * 10)})` : '#c08a4f'; ctx.lineWidth = warn ? 5 : 3; ctx.stroke();
  for (let i = 0; i < SLOTS; i++) { ctx.fillStyle = 'rgba(40,20,5,.45)'; ctx.beginPath(); ctx.roundRect(barX + i * SW + 2, barY + 1, SW - 4, SW * 1.1, SW * 0.17); ctx.fill(); }
  for (const q of tiles) drawTile(q, dt); for (const q of bar) drawTile(q, dt); ctx.restore();
  for (const o of parts) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 420 * dt; ctx.globalAlpha = clamp(1 - o.t / o.l, 0, 1); ctx.fillStyle = o.c; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill(); } parts = parts.filter((o) => o.t < o.l); ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const x of texts) { x.t += dt; const big = x.x == null, life = big ? 1.5 : 1; ctx.globalAlpha = clamp((life - x.t) * 3, 0, 1); let px = big ? 34 : 20; ctx.font = `800 ${px}px 'Baloo 2',sans-serif`; const mw = ctx.measureText(x.s).width; if (mw > W - 30) { px *= (W - 30) / mw; ctx.font = `800 ${px}px 'Baloo 2',sans-serif`; } const X = big ? W / 2 : clamp(x.x, 60, W - 60), Y = big ? H * 0.5 : x.y - x.t * 20; ctx.lineWidth = 7; ctx.strokeStyle = x.bad ? '#7a1020' : 'rgba(30,10,60,.85)'; ctx.strokeText(x.s, X, Y); ctx.fillStyle = '#ffe08a'; ctx.fillText(x.s, X, Y); } texts = texts.filter((x) => x.t < (x.x == null ? 1.5 : 1)); ctx.globalAlpha = 1;
}
$('bFrom1').onclick = () => K.start('c', { one: 1 });
window.__FT = { K, build, isFree, covers, startLevel, get tiles() { return tiles; }, get bar() { return bar; }, get level() { return level; }, get wait() { return wait; }, take };
K.go();
}

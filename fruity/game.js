{
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = (id) => document.getElementById(id);
let W = 0, H = 0, DPR = 1, S = 1;
function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); S = Math.max(0.6, Math.min(1.4, H / 720)); }
addEventListener('resize', resize); resize();

/* ---------- SchoolTilaawah: Break time! – shared play time for all the games, earned by reading (breaktime.js) ---------- */
const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const NEED = 60 * 60, LIMIT = 15 * 60;
const p2 = (n) => String(n).padStart(2, '0'), today = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; }, mon = () => today().slice(0, 7);
const OPT = J('qr.opt', {}), CLS = J('qr.cls', {}), FBS = J('qr.fbS', {}), TEACHER = OPT.role === 'teacher' || !!FBS.tch || /ex[\s-]*students?/i.test(CLS.cname || '') || !!(window.BREAK && BREAK.EIDDAY);   // Eid day: no limit for anyone   // teachers and Ex-Students: always open, no time limit
const readToday = () => { const d = (J('qr.log', {})[today()]) || {}; return Math.max(0, (d.t || 0) - (d.qg || 0)); };
/* ---------- saved progress: stars, shop, high scores; the app sends this month's best to the class league ---------- */
const KEY = 'qr.ff';
const DEF = { stars: 0, best: 0, bestA: 0, scoresA: [], fruit: 'apple', own: { trail: ['glow'], place: ['desert'] }, eq: { trail: 'glow' }, pup: {}, flights: 0, scores: [] };
let SAVE;
try { SAVE = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { SAVE = JSON.parse(JSON.stringify(DEF)); }
SAVE.pup = SAVE.pup || {};
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };
SAVE.fruit = CLS.fruit || SAVE.fruit || 'apple';   // the pupil's own Fruitful Deeds fruit
if (SAVE.mm !== mon()) { SAVE.mm = mon(); SAVE.mb = 0; }   // best score this month, for the league
if (!SAVE.day || SAVE.day.d !== today()) SAVE.day = { d: today(), s: 0 };
const playLeft = () => BREAK.left();

/* ---------- the pupil's fruit, drawn from the Fruitful Deeds artwork ---------- */
const FA = window.FRUITART;
let fruitImg = null, legsImg = null, fruitKey = '';
function raster(svg, done) { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 240; c.height = 268; c.getContext('2d').drawImage(im, 0, 0, 240, 268); done(c); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg class="fruit"', '<svg width="240" height="268"')); }
function loadFruit(k) {
  if (k === fruitKey && fruitImg) return; fruitKey = k;
  raster(FA.fruit(k, { fly: true }), (c) => (fruitImg = c));
  raster(FA.fruit(k, { legsOnly: true }), (c) => (legsImg = c));
}
loadFruit(SAVE.fruit);

const TRAILS = [
  { id: 'glow', name: 'Soft glow', cost: 0 },
  { id: 'spark', name: 'Sparkles', cost: 80 },
  { id: 'petal', name: 'Petals', cost: 160 },
  { id: 'dust', name: 'Stardust', cost: 260 },
  { id: 'bubble', name: 'Bubbles', cost: 380 }
];
const PLACES = [
  { id: 'desert', name: 'Golden Dunes', sub: 'sunset over the desert', cost: 0, sky: ['#3b2a6b', '#ff9a5a'], hills: ['#c0636a', '#8e3f57', '#4d2141'], night: 0.15, kind: 'desert' },
  { id: 'oasis', name: 'Night Oasis', sub: 'stars over the palms', cost: 100, sky: ['#0c1033', '#3c2f73'], hills: ['#33306a', '#241f52', '#140f33'], night: 1, kind: 'desert' },
  { id: 'snow', name: 'Snowy Peaks', sub: 'cold air at dawn', cost: 220, sky: ['#6c8fd6', '#ffd6c2'], hills: ['#c9d6ee', '#8fa6cf', '#56688f'], night: 0, kind: 'snow' },
  { id: 'sea', name: 'Moonlit Sea', sub: 'waves and jumping fish', cost: 350, sky: ['#071a33', '#1f4b7a'], hills: ['#1b3b63', '#12304f', '#0b2440'], night: 1, kind: 'sea' },
  { id: 'garden', name: 'Firefly Garden', sub: 'busy bees at dusk', cost: 500, sky: ['#1d2b52', '#6f5b9c'], hills: ['#3f5a72', '#2b4558', '#18303c'], night: 0.7, kind: 'garden' },
  { id: 'autumn', name: 'Autumn Woods', sub: 'falling leaves and kites', cost: 650, sky: ['#ff8a5c', '#ffd59a'], hills: ['#d9774a', '#b4532a', '#6e2f14'], night: 0, kind: 'autumn' },
  { id: 'canyon', name: 'Red Canyon', sub: 'tumbleweeds and vultures', cost: 800, sky: ['#4a90d9', '#ffd8a8'], hills: ['#e08a5a', '#c0603a', '#7a3418'], night: 0, kind: 'canyon' },
  { id: 'jungle', name: 'Rainforest', sub: 'vines and parrots', cost: 950, sky: ['#1f5f4f', '#9fd8a8'], hills: ['#2f7a55', '#1f5c3e', '#0f3a26'], night: 0.1, kind: 'jungle' },
  { id: 'city', name: 'City of Domes', sub: 'kites over the rooftops', cost: 1100, sky: ['#141a3d', '#e3846a'], hills: ['#4a3a6a', '#2e2350', '#1a1433'], night: 0.6, kind: 'city' },
  { id: 'aurora', name: 'Northern Lights', sub: 'owls under a dancing sky', cost: 1300, sky: ['#04121f', '#103a4a'], hills: ['#2a4a5e', '#1a3446', '#0c2030'], night: 1, kind: 'aurora' }
];
// power-ups: bought with stars, then they float into your flights as bubbles (each level makes them last longer)
const PUPS = [
  { id: 'shield', name: 'Shield', icon: '🛡️', base: 6, per: 2, costs: [120, 240, 400], d: 'Bump into anything with no energy lost' },
  { id: 'magnet', name: 'Star magnet', icon: '🧲', base: 8, per: 3, costs: [150, 300, 500], d: 'Pulls nearby stars to you' },
  { id: 'double', name: 'Double stars', icon: '✨', base: 8, per: 3, costs: [200, 380, 600], d: 'Every star counts twice' },
  { id: 'shrink', name: 'Shrink', icon: '🔹', base: 8, per: 3, costs: [150, 300, 500], d: 'Become small to slip through gaps' },
  { id: 'rocket', name: 'Rocket dash', icon: '🚀', base: 3, per: 1, costs: [250, 450, 700], d: 'Zoom ahead and smash through obstacles' },
  { id: 'battery', name: 'Big battery', icon: '🔋', costs: [180, 360, 600], d: '+25 energy at the start of every flight' }
];
const pupLv = (id) => SAVE.pup[id] || 0, pupDur = (p) => p.base + p.per * (pupLv(p.id) - 1);
const byId = (a, id) => a.find((x) => x.id === id) || a[0];

/* ---------- sound (Web Audio, no files) ---------- */
let AC = null, windGain = null, soundOn = true;
try { soundOn = localStorage.getItem(KEY + '.snd') !== '0'; } catch (e) {}
function audioStart() {
  if (AC || !soundOn) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    windGain = AC.createGain(); windGain.gain.value = 0;
    src.connect(f); f.connect(windGain); windGain.connect(AC.destination); src.start();
    windGain.gain.linearRampToValueAtTime(0.13, AC.currentTime + 2);
  } catch (e) { AC = null; }
}
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
let noteI = 0, lastNote = 0;
function tone(freq, dur, vol, type = 'sine', slide = 0) {
  if (!AC || !soundOn) return; const now = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, now); if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, now + dur);
  g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g); g.connect(AC.destination); o.start(now); o.stop(now + dur + 0.05);
}
function chime() { if (!AC) return; const now = AC.currentTime; if (now - lastNote < 0.06) return; lastNote = now; noteI = (noteI + 1 + (Math.random() < 0.3 ? 1 : 0)) % NOTES.length; tone(NOTES[noteI], 0.8, 0.08); }
const thud = () => { naDip(); tone(150, 0.35, 0.22, 'triangle', 0.5); tone(90, 0.3, 0.15, 'sine', 0.6); };
const slurp = () => { tone(440, 0.25, 0.08, 'sine', 1.8); setTimeout(() => tone(660, 0.3, 0.07, 'sine', 1.5), 90); };
/* ---------- background nasheeds (vocals only) ---------- */
const NASHEEDS = [
  { f: 'nasheeds/n1.mp3', n: 'Abadan in Naheed' },
  { f: 'nasheeds/n2.mp3', n: 'Sharab al-Hub' },
  { f: 'nasheeds/n3.mp3', n: 'Enta Malaak' },
  { f: 'nasheeds/n4.mp3', n: 'al-Misk Faah' },
  { f: 'nasheeds/n5.mp3', n: 'Nasheed 5' }, { f: 'nasheeds/n6.mp3', n: 'Emsah Dmo‘ak' }, { f: 'nasheeds/n7.mp3', n: 'Zalzil' }, { f: 'nasheeds/n8.mp3', n: 'Shahid' }, { f: 'nasheeds/n9.mp3', n: 'Sanookhoot' }, { f: 'nasheeds/n10.mp3', n: 'Matahat al-Hayah' }, { f: 'nasheeds/n11.mp3', n: 'Aneen' }, { f: 'nasheeds/n12.mp3', n: 'Ramadan Ahlan' }
];
SAVE.nm = Object.assign({ sel: 'shuffle', vol: 0.5 }, SAVE.nm || {});
const NA = new Audio(); NA.preload = 'none'; let naIdx = -1, naDuck = 1, naDuckT = null;
const naVol = () => { NA.volume = clamp(SAVE.nm.vol * naDuck, 0, 1); };
function naPick() { const sel = SAVE.nm.sel; if (sel === 'off') return -1; if (sel !== 'shuffle') return +sel; if (NASHEEDS.length < 2) return 0; let i; do { i = Math.floor(Math.random() * NASHEEDS.length); } while (i === naIdx); return i; }
function naPlay(restart) {
  const i = restart || naIdx < 0 ? naPick() : naIdx;
  if (i < 0) { NA.pause(); naShow(); return; }
  if (i !== naIdx || restart) { naIdx = i; NA.src = NASHEEDS[i].f; }
  naVol(); const p = NA.play(); if (p && p.catch) p.catch(() => {}); naShow();
}
NA.addEventListener('ended', () => { if (SAVE.nm.sel === 'shuffle') naPlay(true); else { NA.currentTime = 0; naPlay(); } });
function naShow() { const on = SAVE.nm.sel !== 'off', b = $('bNash'); if (b) b.textContent = on ? '🎙️ on' : '🎙️ off'; const np = $('nowPlaying'); if (np) np.textContent = on && naIdx >= 0 ? 'Now playing: ' + NASHEEDS[naIdx].n : 'Nasheeds off'; }
function naDip() { naDuck = 0.35; naVol(); clearTimeout(naDuckT); naDuckT = setTimeout(() => { naDuck = 1; naVol(); }, 700); }
// silence everything when the game isn't on screen (another tab, the app in the background, the phone locked or leaving the page)
function quiet(hidden) {
  if (hidden) { NA.pause(); AC?.suspend?.(); holding = false; }
  else { AC?.resume?.(); if (naIdx >= 0 && SAVE.nm.sel !== 'off') { const p = NA.play(); if (p && p.catch) p.catch(() => {}); } }
}
document.addEventListener('visibilitychange', () => quiet(document.visibilityState !== 'visible'));
addEventListener('pagehide', () => quiet(true)); addEventListener('blur', () => { if (document.hidden) quiet(true); });
// browsers only allow sound after a tap, so start the nasheed on the first touch
addEventListener('pointerdown', () => { if (naIdx < 0 && SAVE.nm.sel !== 'off') naPlay(true); }, { once: true });
function setSound(on) {
  soundOn = on; try { localStorage.setItem(KEY + '.snd', on ? '1' : '0'); } catch (e) {}
  $('bSound').textContent = on ? '🔊' : '🔈';
  if (on) { audioStart(); AC?.resume?.(); windGain && windGain.gain.setTargetAtTime(0.13, AC.currentTime, 0.4); }
  else if (windGain) windGain.gain.setTargetAtTime(0, AC.currentTime, 0.2);
}

/* ---------- helpers ---------- */
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- the journey through the places ---------- */
const LEG = 5200;
let route = [];
function placeAt(x) { const n = route.length, i = Math.floor(x / LEG), k = ((i % n) + n) % n; return { cur: route[k], next: route[(k + 1) % n], t: (x - i * LEG) / LEG }; }
function blendAt(x) { const p = placeAt(x), b = smooth(clamp((p.t - 0.88) / 0.12, 0, 1)); return { a: p.cur, b: p.next, t: b }; }
const shapes = {
  desert: (x, L) => 0.5 + 0.28 * Math.sin(x * 0.0021 * (1 + L * 0.4) + L) + 0.14 * Math.sin(x * 0.0057 + L * 2.1),
  snow: (x, L) => { const a = Math.abs(Math.sin(x * 0.0024 * (1 + L * 0.3) + L * 1.7)), b = Math.abs(Math.sin(x * 0.0061 + L)); return 0.25 + 0.6 * Math.pow(a, 0.7) * (0.75 + 0.25 * b); },
  sea: (x, L) => L < 2 ? 0.35 + 0.22 * Math.sin(x * 0.0016 + L) * Math.sin(x * 0.0007) : 0.04 + 0.015 * Math.sin(x * 0.02),
  garden: (x, L) => 0.45 + 0.22 * Math.sin(x * 0.0018 * (1 + L * 0.3) + L * 0.7) + 0.09 * Math.sin(x * 0.0049 + L),
  jungle: (x, L) => 0.55 + 0.25 * Math.sin(x * 0.0026 * (1 + L * 0.3) + L) + 0.12 * Math.sin(x * 0.007 + L * 3),
  city: (x, L) => L < 2 ? 0.35 + 0.12 * Math.sin(x * 0.0012 + L) : 0.12 + 0.03 * Math.sin(x * 0.004),
  canyon: (x, L) => { const v = Math.sin(x * 0.0019 * (1 + L * 0.35) + L * 1.3); return 0.3 + 0.55 * smooth(clamp((v + 0.15) * 2.2, 0, 1)); }
};
shapes.autumn = shapes.garden; shapes.aurora = shapes.snow;
const LAYERS = [{ p: 0.15, base: 0.70, amp: 0.20 }, { p: 0.4, base: 0.80, amp: 0.17 }, { p: 1, base: 0.92, amp: 0.13 }];
function hillY(L, wx) { const B = blendAt(cam + wx - cam * LAYERS[L].p),   // which place: by where it is on screen, so far hills change with the near ones
  la = LAYERS[L]; return H * (la.base - la.amp * lerp(shapes[B.a.kind](wx, L), shapes[B.b.kind](wx, L), B.t)); }

/* ---------- state ---------- */
const maxE = () => 100 + 25 * pupLv('battery');
let stk = 0;   // shaytaans hit in a row: from 3, each one is worth +10 until a bomb misses
function stkShow() { const e = $('hStk'); if (!e) return; e.hidden = stk < 3; e.querySelector('b').textContent = stk; }
let devils = [], bombs = [], floats = [], bombCd = 0, nextDevil = 0, nextFire = 0, flyT = 0, act = {}, sizeMul = 1, nextPup = 0, leaves = [], state = 'menu', cam = 0, speed = 150, pl = null, items = [], obs = [], parts = [], skyStars = [], t = 0, flight = 0, lastPlace = '', holding = false, hintT = 0, energy = 100, hurt = 0, shake = 0, nextSpawn = 0, nextObs = 0, endT = 0;
for (let i = 0; i < 140; i++) skyStars.push({ x: Math.random(), y: Math.random() * 0.62, r: Math.random() * 1.4 + 0.3, tw: Math.random() * 6 });
// the fruit grows as it collects stars: from 1× to 2.2× (at 80 stars)
const size = () => (34 + Math.min(80, flight) * 0.45) * S * sizeMul;

let mode = 'c', aT = 0;   // Classic = fly until your energy runs out · Arcade = 90 seconds, a bump costs 5 seconds instead of energy
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function arcHud() { const e = $('hArc'); e.hidden = mode !== 'a'; e.textContent = '⏱ ' + mmss(Math.max(0, aT)); e.classList.toggle('low', aT < 15); document.querySelector('#hud .en').hidden = mode === 'a'; }
function startFlight(m) {
  if (playLeft() <= 0) return lockCheck(); BREAK.play('fly'); mode = m === 'a' ? 'a' : 'c'; aT = 90; arcHud();
  route = PLACES.filter((p) => SAVE.own.place.includes(p.id));
  cam = 0; t = 0; flight = 0; stk = 0; stkShow(); items = []; obs = []; parts = []; lastPlace = ''; energy = maxE(); hurt = 0; shake = 0; speed = 150 * S; endT = 0; flyT = 0; act = {}; sizeMul = 1; leaves = []; devils = []; bombs = []; floats = []; bombCd = 0; nextDevil = W * 0.8; nextFire = W * 5;
  $('bBomb').hidden = false;
  nextPup = W * 2.5; drawPups();
  nextSpawn = W * 0.6; nextObs = W * 1.1;
  pl = { x: W * 0.28, y: H * 0.4, vy: 0, rot: 0 };
  state = 'fly';
  ['sStart', 'sEnd', 'sShop'].forEach((id) => ($(id).hidden = true));
  $('hud').hidden = false; $('hint').hidden = false; $('hint').style.opacity = 1; hintT = 0;
  $('hStars').textContent = 0; drawEnergy();
  audioStart(); AC?.resume?.();
}
function finish(out, timeUp, arcEnd) {
  if (state !== 'fly' && state !== 'falling') return;
  state = 'menu';
  const BK = mode === 'a' ? 'bestA' : 'best', SK = mode === 'a' ? 'scoresA' : 'scores', isBest = flight > SAVE[BK]; SAVE.mb = Math.max(SAVE.mb || 0, flight);
  SAVE.stars += flight; SAVE[BK] = Math.max(SAVE[BK], flight); SAVE.flights++;
  if (flight > 0) SAVE[SK] = [...(SAVE[SK] || []), { s: flight, d: Date.now() }].sort((a, b) => b.s - a.s).slice(0, 5);
  persist();
  $('hud').hidden = true; $('hint').hidden = true; $('bBomb').hidden = true; $('place').classList.remove('on');
  $('eHead').textContent = timeUp ? "Time's up for today!" : arcEnd ? "⚡ Arcade over – time's up!" : out ? 'Out of energy!' : 'Safe landing';
  $('eStars').textContent = flight;
  $('eInfo').textContent = isBest && flight ? '🏆 New high score!' : `Your best${mode === 'a' ? ' (Arcade)' : ''}: ★ ${SAVE[BK]}`;
  $('eTop').innerHTML = (SAVE[SK] || []).map((r, i) => `<li><span>${['🥇', '🥈', '🥉', '4', '5'][i]}</span><b>★ ${r.s}</b><small>${new Date(r.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></li>`).join('');
  $('eTop').previousElementSibling.textContent = `Your top ${mode === 'a' ? 'Arcade' : 'Classic'} flights · best ever ★ ${SAVE[BK]} – it stays in the class league`;
  $('sEnd').hidden = false; lockCheck();
}

/* ---------- stars, energy drops and obstacles ---------- */
function spawnItems() {
  while (nextSpawn < cam + W + 400) {
    const x = nextSpawn, pat = Math.floor(hash(x) * 5), top = H * 0.16, bot = H * 0.7;
    const P = placeAt(x).cur, night = P.night > 0.5 || P.kind === 'garden';
    if (pat === 0) { const cy = lerp(top, bot, hash(x + 1)); for (let i = 0; i < 6; i++) items.push({ x: x + i * 46, y: cy + Math.sin(i / 5 * Math.PI) * -70 * S, k: 'star' }); nextSpawn += 560; }
    else if (pat === 1) { const cy = lerp(top, bot, hash(x + 2)); for (let i = 0; i < 5; i++) items.push({ x: x + i * 52, y: cy + (i % 2 ? 26 : -26) * S, k: 'star' }); nextSpawn += 520; }
    else if (pat === 2 && night) { for (let i = 0; i < 6; i++) items.push({ x: x + hash(x + i) * 300, y: lerp(top, bot, hash(x + i * 3)), k: 'fly', ph: hash(i + x) * 6 }); nextSpawn += 520; }
    else if (pat === 3 && energy < maxE() * 0.85 && hash(x + 9) < 0.55) { items.push({ x: x + 80, y: lerp(top, bot, hash(x + 4)), k: 'drop' }); nextSpawn += 420; }
    else { items.push({ x: x + 60, y: lerp(top, bot, hash(x + 5)), k: 'big' }); nextSpawn += 420; }
  }
}
// obstacle kinds for each place, and how much energy a bump costs
const OBS = { desert: ['palm', 'palm', 'bird', 'cactus', 'balloon', 'cloud'], snow: ['pine', 'pine', 'bird', 'cloud', 'snowball'], sea: ['gull', 'fish', 'fish', 'cloud', 'balloon'], garden: ['tree', 'bees', 'bees', 'balloon', 'bird'],
  autumn: ['atree', 'atree', 'kite', 'bird', 'balloon'], canyon: ['cactus', 'tumble', 'tumble', 'vulture', 'cactus'], jungle: ['vine', 'vine', 'parrot', 'tree', 'bees'], city: ['kite', 'kite', 'pigeon', 'balloon', 'cloud'], aurora: ['pine', 'pine', 'owl', 'snowball', 'cloud'] };
const COST = { zap: 20, fire: 20, palm: 25, pine: 25, tree: 25, atree: 25, cactus: 20, bird: 15, gull: 15, owl: 15, parrot: 15, pigeon: 15, vulture: 15, bees: 15, fish: 15, balloon: 20, cloud: 20, snowball: 20, kite: 20, vine: 20, tumble: 20 };
const BIRDS = new Set(['bird', 'gull', 'owl', 'parrot', 'pigeon', 'vulture']), TREES = new Set(['palm', 'pine', 'tree', 'atree']);
function spawnObs() {
  while (nextObs < cam + W + 300) {
    const x = nextObs, kind = placeAt(x).cur.kind, list = OBS[kind], k = flyT > 12 && Math.random() < 0.2 ? 'zap' : list[Math.floor(Math.random() * list.length)];
    const gy = hillY(2, x);   // ground under it
    const o = { k, x, ph: Math.random() * 6, hit: 0 };
    if (TREES.has(k)) o.h = rnd(0.28, 0.5) * H;
    else if (k === 'cactus') o.h = rnd(0.14, 0.24) * H;
    else if (BIRDS.has(k)) { o.y = rnd(0.15, 0.62) * H; o.vx = -rnd(50, 90); o.n = 1 + Math.floor(Math.random() * 3); }
    else if (k === 'kite') { o.y = rnd(0.16, 0.5) * H; }
    else if (k === 'zap') { o.y = rnd(0.28, 0.62) * H; o.len = rnd(0.2, 0.34) * H; o.a = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4][Math.floor(Math.random() * 4)]; o.spin = Math.random() < 0.3 ? rnd(0.8, 1.6) * (Math.random() < 0.5 ? -1 : 1) : 0; }
    else if (k === 'vine') { o.len = rnd(0.22, 0.42) * H; }
    else if (k === 'tumble') { o.vx = -rnd(60, 110); }
    else if (k === 'bees') { o.y = rnd(0.2, 0.62) * H; o.vx = -30; }
    else if (k === 'balloon') { o.y = rnd(0.2, 0.55) * H; }
    else if (k === 'cloud') { o.y = rnd(0.12, 0.32) * H; }
    else if (k === 'snowball') { o.y = -40; o.vx = -40; o.vy = rnd(60, 110); o.x = x + 200; }
    else if (k === 'fish') { o.t0 = null; o.base = gy; }
    obs.push(o);
    // gaps shrink a little as the flight goes on, but always leave room to pass
    nextObs += Math.max(330, 640 - cam / 60) * S + rnd(0, 260) * S;
  }
}
// circles used for bumping into each obstacle (screen coordinates)
const zapEnds = (o, x) => { const a = o.a + (o.spin ? t * o.spin : 0), dx = Math.sin(a) * o.len / 2, dy = Math.cos(a) * o.len / 2; return [x - dx, o.y - dy, x + dx, o.y + dy]; };
const tumbleY = (o, r) => hillY(2, o.x) - r - Math.abs(Math.sin(t * 3 + o.ph)) * 46 * S;
function hitCircles(o) {
  const x = o.x - cam, c = [];
  if (TREES.has(o.k)) { const gy = hillY(2, o.x), top = gy - o.h; for (let y = gy - 20; y > top + 20; y -= 26) c.push([x, y, 11 * S]); c.push([x + (o.k === 'palm' ? 6 : 0), top + 6, (o.k === 'palm' ? 34 : 30) * S]); }
  else if (o.k === 'cactus') { const gy = hillY(2, o.x); for (let y = gy - 14; y > gy - o.h; y -= 22) c.push([x, y, 13 * S]); }
  else if (BIRDS.has(o.k)) for (let i = 0; i < o.n; i++) c.push([x + i * 30 * S, o.y + (i % 2) * 16 * S + Math.sin(t * 3 + o.ph) * 8, 15 * S]);
  else if (o.k === 'bees') for (let i = 0; i < 3; i++) c.push([x + Math.cos(t * 3 + i * 2.1) * 26 * S, o.y + Math.sin(t * 4 + i * 2.1) * 20 * S, 12 * S]);
  else if (o.k === 'balloon') { const y = o.y + Math.sin(t * 1.2 + o.ph) * 14; c.push([x, y, 36 * S]); c.push([x, y + 54 * S, 12 * S]); }
  else if (o.k === 'cloud') { const y = o.y + Math.sin(t + o.ph) * 6; c.push([x - 30 * S, y, 24 * S], [x, y - 10 * S, 30 * S], [x + 32 * S, y, 24 * S]); }
  else if (o.k === 'snowball') c.push([x, o.y, 18 * S]);
  else if (o.k === 'fish' && o.fy != null) c.push([x, o.fy, 16 * S]);
  else if (o.k === 'kite') { const y = o.y + Math.sin(t * 1.6 + o.ph) * 18 * S; c.push([x, y, 24 * S]); }
  else if (o.k === 'vine') { for (let y = 0; y < o.len; y += 24) c.push([x + Math.sin(t * 1.2 + o.ph + y * 0.01) * 10 * S * (y / o.len), y, 10 * S]); c.push([x + Math.sin(t * 1.2 + o.ph) * 10 * S, o.len, 18 * S]); }
  else if (o.k === 'tumble') { const r = 22 * S; c.push([x, tumbleY(o, r), r]); }
  else if (o.k === 'zap') { const [ax, ay, bx, by] = zapEnds(o, x); for (let u = 0; u <= 1.001; u += 0.08) c.push([lerp(ax, bx, u), lerp(ay, by, u), (u < 0.05 || u > 0.95 ? 14 : 8) * S]); }
  else if (o.k === 'fire' && o.warn <= 0) c.push([x, o.sy, 16 * S]);
  return c;
}

/* ---------- input ---------- */
const down = (e) => { if (state !== 'fly') return; if (e.target.closest && e.target.closest('button')) return; holding = true; audioStart(); };
const up = () => { holding = false; };
addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('keydown', (e) => { if (e.code === 'KeyB' || e.code === 'ArrowDown' || e.code === 'ArrowRight') { e.preventDefault(); dropBomb(); return; } if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (state === 'fly') holding = true; else if (!$('sStart').hidden) startFlight(); } });
addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') holding = false; });
addEventListener('blur', up);
let pupSig = '';
function drawPups() { const sig = Object.entries(act).map(([k, v]) => k + Math.ceil(v)).join(); if (sig === pupSig) return; pupSig = sig;
  $('hPups').innerHTML = Object.entries(act).map(([k, v]) => `<span class="pill pu">${PUPS.find((p) => p.id === k).icon}<b>${Math.ceil(v)}</b></span>`).join(''); }
function drawEnergy() { const f = clamp(energy / maxE(), 0, 1), el = $('eBar'); el.style.width = f * 100 + '%'; el.style.background = f > 0.5 ? 'linear-gradient(90deg,#5be38a,#b6f36a)' : f > 0.25 ? 'linear-gradient(90deg,#ffc247,#ffe07a)' : 'linear-gradient(90deg,#ff5a5a,#ff9a7a)'; }

/* ---------- update ---------- */
let saveT = 0;
function clockTick(dt) {
  if (TEACHER) { $('hClock').textContent = '⭐ no limit'; return; }
  if (document.visibilityState === 'visible') BREAK.add(dt);
  saveT += dt; if (saveT > 3) { saveT = 0; persist(); }
  const l = playLeft(); $('hClock').textContent = `⏱ ${Math.floor(l / 60)}:${p2(Math.floor(l % 60))}`; $('hClock').classList.toggle('low', l < 60);
  if (l <= 0) finish(false, true);
}
function arcTick(dt) { if (mode !== 'a' || state !== 'fly') return; const was = Math.floor(aT); aT -= dt; if (Math.floor(aT) !== was) arcHud(); if (aT <= 0) { aT = 0; arcHud(); finish(false, false, true); } }
function update(dt) {
  t += dt; arcTick(dt);
  if (state === 'fly' || state === 'falling') clockTick(dt);
  if (state === 'menu') { cam += 40 * dt; return; }
  if (state === 'falling') { pl.vy += 500 * S * dt; pl.y += pl.vy * dt; pl.rot += dt * 4; cam += speed * 0.4 * dt; endT += dt; if (endT > 1.4) finish(true); updParts(dt); return; }
  // the world slowly speeds up the longer you fly (up to 2.6× after about 3 minutes)
  flyT += dt; speed = lerp(speed, 150 * S * (1 + Math.min(1.6, flyT / 115)), dt * 0.8);
  for (const k in act) { act[k] -= dt; if (act[k] <= 0) delete act[k]; }
  sizeMul = lerp(sizeMul, act.shrink ? 0.6 : 1, dt * 5); drawPups();
  cam += speed * (act.rocket ? 2.3 : 1) * dt;
  const R = size();
  const ay = holding ? -580 * S : 320 * S;
  pl.vy = clamp(pl.vy + ay * dt, -240 * S, 200 * S); pl.vy *= 1 - 0.6 * dt; pl.y += pl.vy * dt;
  const ground = hillY(2, cam + pl.x) - R * 0.9;
  if (pl.y > ground) { pl.y = ground; pl.vy = Math.min(pl.vy, -90 * S); }
  const roof = R + 64 * S; if (pl.y < roof) { pl.y = roof; pl.vy = Math.max(0, pl.vy); }
  pl.rot = lerp(pl.rot, clamp(pl.vy / (260 * S), -0.5, 0.5) * 0.45, dt * 4);
  hurt = Math.max(0, hurt - dt); shake = Math.max(0, shake - dt);
  if (holding && hintT < 99) { hintT += dt; if (hintT > 1.2) { $('hint').style.opacity = 0; hintT = 99; } }
  spawnItems(); spawnObs();
  // collecting
  for (const it of items) {
    if (it.got) continue;
    const ix = it.x - cam, iy = it.k === 'fly' ? it.y + Math.sin(t * 2 + it.ph) * 14 : it.y;
    if (act.magnet && it.k !== 'drop' && it.k !== 'pup') { const dx = pl.x - ix, dy = pl.y - iy, d = Math.hypot(dx, dy); if (d < 260 * S && d > 1) { const m = Math.min(d, 600 * dt); it.x += dx / d * m; it.y += dy / d * m; } }
    if (Math.hypot(ix - pl.x, iy - pl.y) < R * 0.9 + 12 * S) {
      it.got = 1;
      if (it.k === 'pup') { const p = PUPS.find((q) => q.id === it.p); act[it.p] = pupDur(p); tone(520, 0.2, 0.1, 'triangle', 2); setTimeout(() => tone(780, 0.4, 0.08, 'sine', 1.5), 120); for (let i = 0; i < 16; i++) parts.push({ x: ix, y: iy, vx: rnd(-160, 160), vy: rnd(-160, 160), life: 0.9, k: 'pop' }); continue; }
      if (it.k === 'drop') { energy = Math.min(maxE(), energy + 25); drawEnergy(); slurp(); for (let i = 0; i < 10; i++) parts.push({ x: ix, y: iy, vx: rnd(-120, 120), vy: rnd(-120, 120), life: 0.8, k: 'water' }); continue; }
      const v = (it.k === 'big' ? 3 : 1) * (act.double ? 2 : 1); flight += v; $('hStars').textContent = flight; chime();
      for (let i = 0; i < (it.k === 'big' ? 14 : 7); i++) parts.push({ x: ix, y: iy, vx: rnd(-80, 80), vy: rnd(-80, 80), life: 0.8, k: 'pop' });
    }
  }
  items = items.filter((it) => !it.got && it.x - cam > -80);
  // obstacles move and bump
  for (const o of obs) {
    if (o.vx) o.x += o.vx * dt;
    if (o.k === 'snowball') { o.y += o.vy * dt; }
    if (o.k === 'fish') { const sx = o.x - cam; if (o.t0 == null && sx < W * 0.75) o.t0 = t; if (o.t0 != null) { const u = (t - o.t0) / 1.6; o.fy = u < 1 ? o.base - Math.sin(u * Math.PI) * H * 0.42 : null; o.fu = u; } }
    if (o.k === 'tumble') o.rot = (o.rot || 0) - dt * 6;
    if (o.k === 'fire') { if (o.warn > 0) { o.warn -= dt; if (o.warn > 0.5) o.sy = lerp(o.sy, pl.y, dt * 4); o.x = cam + W + 40; if (o.warn <= 0) tone(220, 0.6, 0.1, 'sawtooth', 2.5); } else o.x -= 620 * S * dt; }
    if (o.smash) { o.sx = (o.sx || 0) + 420 * dt; o.sy = (o.sy || 0) - 300 * dt; continue; }
    if (hurt > 0 || o.hit) continue;
    for (const [cx, cy, cr] of hitCircles(o)) {
      if (Math.hypot(cx - pl.x, cy - pl.y) < cr + R * 0.72) {
        if (act.rocket) { o.smash = 1; o.hit = 1; tone(200, 0.25, 0.15, 'square', 0.5); for (let i = 0; i < 14; i++) parts.push({ x: cx, y: cy, vx: rnd(-200, 200), vy: rnd(-200, 200), life: 0.7, k: 'bump' }); break; }
        if (act.shield) { o.hit = 1; tone(900, 0.2, 0.08, 'sine', 0.6); for (let i = 0; i < 10; i++) parts.push({ x: pl.x, y: pl.y, vx: rnd(-160, 160), vy: rnd(-160, 160), life: 0.6, k: 'water' }); break; }
        o.hit = 1; if (mode === 'a') { aT = Math.max(0, aT - 5); arcHud(); floats.push({ x: pl.x, y: pl.y - R * 1.4, life: 1, k: 'txt', s: '−5 seconds' }); } else energy -= COST[o.k]; hurt = 1.3; shake = 0.35; pl.vy = 120 * S * (cy < pl.y ? 1 : -1); thud(); drawEnergy();
        for (let i = 0; i < 12; i++) parts.push({ x: pl.x, y: pl.y, vx: rnd(-160, 160), vy: rnd(-160, 160), life: 0.6, k: 'bump' });
        if (BIRDS.has(o.k)) o.vy = -140;
        if (energy <= 0) { energy = 0; drawEnergy(); state = 'falling'; holding = false; endT = 0; tone(300, 0.9, 0.15, 'triangle', 0.3); }
        break;
      }
    }
  }
  for (const o of obs) if (o.vy && BIRDS.has(o.k)) o.y += o.vy * dt;
  obs = obs.filter((o) => o.x - cam > -260 && (o.k !== 'snowball' || o.y < H + 60));
  // a devil's fireball: a warning sign first, then it whooshes across at your height
  if (flyT > 18 && cam > nextFire) { obs.push({ k: 'fire', warn: 1.4, sy: pl.y, x: cam + W + 40, ph: 0 }); tone(880, 0.12, 0.06, 'square'); setTimeout(() => tone(880, 0.12, 0.06, 'square'), 250); nextFire = cam + rnd(2600, 4200) * S; }
  updDevils(dt);
  // trail
  const tr = SAVE.eq.trail;
  if (Math.random() < (tr === 'glow' ? 0.5 : 0.9)) parts.push({ x: pl.x - R * 0.6, y: pl.y + rnd(-6, 6), vx: -speed * 0.35 + rnd(-15, 15), vy: (tr === 'bubble' ? -30 : 10) + rnd(-15, 15), life: tr === 'glow' ? 0.9 : 1.6, k: tr, r: Math.random() });
  if (act.rocket) for (let i = 0; i < 3; i++) parts.push({ x: pl.x - size() * 0.9, y: pl.y + rnd(-8, 8), vx: -rnd(250, 400), vy: rnd(-40, 40), life: 0.4, k: 'flame' });
  // power-up bubbles float in now and then (only the ones you have bought)
  const owned = PUPS.filter((p) => p.base && pupLv(p.id));
  if (owned.length && cam > nextPup) { items.push({ x: cam + W + 60, y: rnd(0.2, 0.6) * H, k: 'pup', p: owned[Math.floor(Math.random() * owned.length)].id }); nextPup = cam + rnd(1500, 2400) * S; }
  updParts(dt);
  const P = placeAt(cam + pl.x).cur;
  if (P.id !== lastPlace) { lastPlace = P.id; $('placeName').textContent = P.name; $('placeSub').textContent = P.sub; const el = $('place'); el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 3000); }
}
/* ---------- little devils walking on the ground: drop bombs on them for bonus stars ---------- */
function dropBomb() {
  if (state !== 'fly' || bombCd > 0) return;
  bombCd = 0.55; audioStart();
  bombs.push({ x: cam + pl.x, y: pl.y + size() * 0.5, vx: speed * 0.9, vy: 40 * S, r: 0 });
  tone(600, 0.15, 0.05, 'sine', 0.5);
}
function boom(wx, wy) {
  naDip();
  tone(90, 0.5, 0.25, 'triangle', 0.4); tone(160, 0.3, 0.12, 'sawtooth', 0.3); shake = Math.max(shake, 0.2);
  for (let i = 0; i < 18; i++) parts.push({ x: wx - cam, y: wy, vx: rnd(-220, 220), vy: rnd(-260, 40), life: 0.7, k: 'flame' });
  floats.push({ x: wx - cam, y: wy, life: 0.45, k: 'blast' });
  let n = 0;
  for (const d of devils) if (!d.dead && Math.hypot(d.x - wx, d.y - 28 * S - wy) < 66 * S) { d.dead = 1; n++; for (let i = 0; i < 10; i++) parts.push({ x: d.x - cam, y: d.y - 20 * S, vx: rnd(-120, 120), vy: rnd(-200, -40), life: 0.9, k: 'smoke' }); }
  if (!n) { if (stk >= 3) { floats.push({ x: wx - cam, y: wy - 40 * S, life: 1.2, k: 'txt', s: 'Streak over!' }); tone(220, 0.25, 0.15, 'triangle', 0.3); } stk = 0; stkShow(); return; }
  const was = stk; stk += n; stkShow();
  if (was < 3 && stk >= 3) { setTimeout(() => { tone(660, 0.15, 0.2, 'square', 0.25); tone(880, 0.2, 0.2, 'square', 0.25); }, 300); floats.push({ x: W / 2, y: H * 0.3, life: 1.6, k: 'txt', s: '🔥 Streak! Every shaytaan +10' }); }
  if (n) { const pts = (stk >= 3 ? 10 : 5) * n * n * (act.double ? 2 : 1); flight += pts; $('hStars').textContent = flight; floats.push({ x: wx - cam, y: wy - 40 * S, life: 1.2, k: 'txt', s: (n > 1 ? `${n}× combo! ` : '') + (stk >= 3 ? `🔥${stk} ` : '') + `+${pts} ★` }); setTimeout(chime, 120); setTimeout(chime, 240); }
}
function updDevils(dt) {
  bombCd = Math.max(0, bombCd - dt); bombRing();
  if (cam > nextDevil) { const k = placeAt(cam + W + 60).cur.kind; if (k !== 'sea') { const n = Math.random() < 0.3 ? 2 : 1; for (let i = 0; i < n; i++) devils.push({ x: cam + W + 60 + i * 46 * S, vx: -rnd(15, 45) * S, ph: Math.random() * 6, hop: 0, hv: 0 }); } nextDevil = cam + rnd(520, 1000) * S; }
  for (const d of devils) { d.x += d.vx * dt; const g = hillY(2, d.x); if (d.hop <= 0 && Math.random() < dt * 0.4) d.hv = -rnd(220, 320) * S; d.hop = Math.min(0, d.hop + d.hv * dt); d.hv += 900 * S * dt; if (d.hop >= 0) { d.hop = 0; d.hv = 0; } d.y = g + d.hop + 4; }
  devils = devils.filter((d) => !d.dead && d.x - cam > -60);
  for (const b of bombs) { b.vy += 900 * S * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 8;
    const hitD = devils.find((d) => Math.hypot(d.x - b.x, d.y - 28 * S - b.y) < 34 * S);
    if (hitD || b.y > hillY(2, b.x) - 6) { b.done = 1; boom(b.x, b.y); } }
  bombs = bombs.filter((b) => !b.done);
  for (const f of floats) { f.life -= dt; if (f.k === 'txt') f.y -= 40 * dt; }
  floats = floats.filter((f) => f.life > 0);
}
function bombRing() { const el = $('bBomb'); el.style.setProperty('--cd', (1 - bombCd / 0.55) * 100 + '%'); }
function updParts(dt) { for (const p of parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'petal') p.vx += Math.sin(t * 3 + p.r * 9) * 20 * dt; } parts = parts.filter((p) => p.life > 0); }

/* ---------- drawing the world ---------- */
function drawSky() {
  const B = blendAt(cam + W * 0.5);
  const top = mix(B.a.sky[0], B.b.sky[0], B.t), bot = mix(B.a.sky[1], B.b.sky[1], B.t), night = lerp(B.a.night, B.b.night, B.t);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(0.75, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (night > 0.05) { ctx.fillStyle = '#fff'; for (const s of skyStars) { ctx.globalAlpha = night * (0.5 + 0.5 * Math.sin(t * 1.3 + s.tw)); ctx.beginPath(); ctx.arc(((s.x * W - cam * 0.02) % W + W) % W, s.y * H, s.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  const auroraA = (B.a.kind === 'aurora' ? 1 - B.t : 0) + (B.b.kind === 'aurora' ? B.t : 0);
  if (auroraA > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
    [['80,255,170', 0.18, 0], ['120,160,255', 0.32, 2], ['200,120,255', 0.1, 4]].forEach(([rgb, yy, ph]) => { for (let x = 0; x < W; x += 6) { const y = H * yy + Math.sin(x * 0.006 + t * 0.4 + ph) * 30 * S + Math.sin(x * 0.017 + t * 0.7) * 10 * S, h = (60 + 40 * Math.sin(x * 0.01 + t + ph)) * S;
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.5, `rgba(${rgb},${0.16 * auroraA})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x, y, 6, h); } });
    ctx.restore(); }
  const mx = W * 0.78, my = H * 0.2, mr = 30 * S;
  if (night > 0.4) {
    ctx.save(); ctx.globalAlpha = clamp((night - 0.4) / 0.4, 0, 1);
    const hg = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4); hg.addColorStop(0, 'rgba(255,245,210,.35)'); hg.addColorStop(1, 'rgba(255,245,210,0)'); ctx.fillStyle = hg; ctx.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
    ctx.fillStyle = '#fff4d0'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(mx + mr * 0.45, my - mr * 0.2, mr * 0.9, 0, 7); ctx.fill(); ctx.restore();
  } else {
    ctx.save(); ctx.globalAlpha = 1 - night / 0.4; const sy = H * 0.52, sr = 46 * S;
    const sg = ctx.createRadialGradient(mx, sy, 0, mx, sy, sr * 3.5); sg.addColorStop(0, 'rgba(255,240,190,.9)'); sg.addColorStop(0.3, 'rgba(255,200,140,.35)'); sg.addColorStop(1, 'rgba(255,200,140,0)');
    ctx.fillStyle = sg; ctx.fillRect(mx - sr * 4, sy - sr * 4, sr * 8, sr * 8); ctx.fillStyle = 'rgba(255,236,190,.95)'; ctx.beginPath(); ctx.arc(mx, sy, sr, 0, 7); ctx.fill(); ctx.restore();
  }
}
function drawHills(L) {
  const la = LAYERS[L], off = cam * la.p, step = 10, B = blendAt(cam + W * 0.5), col = mix(B.a.hills[L], B.b.hills[L], B.t);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + step; x += step) ctx.lineTo(x, hillY(L, off + x)); ctx.lineTo(W, H); ctx.fill();
  if (placeAt(cam + W * 0.5).cur.kind === 'sea' && L === 2) { ctx.fillStyle = 'rgba(255,245,210,.25)'; for (let i = 0; i < 20; i++) { const x = W * 0.78 + Math.sin(t * 0.8 + i) * 30 * (i / 20 + 0.3), y = hillY(2, off + W * 0.78) + 6 + i * 7; ctx.fillRect(x - 20 + (i % 3) * 8, y, 30 - i * 0.6, 2); } }
  if (L < 2) decorate(L, off);
}
// far-away scenery silhouettes (not obstacles)
function decorate(L, off) {
  const sp = [520, 300][L], first = Math.floor(off / sp) - 1, last = Math.floor((off + W) / sp) + 1;
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  for (let k = first; k <= last; k++) {
    if (hash(k * 7 + L * 101) < 0.4) continue;
    const wx = k * sp + hash(k + L) * sp * 0.6, sx = wx - off, gy = hillY(L, wx) + 2, sc = S * [0.5, 0.7][L];
    const kind = placeAt(cam + wx - off).cur.kind, pick = hash(k * 13 + L);
    ctx.save(); ctx.translate(sx, gy); ctx.scale(sc, sc);
    if (kind === 'desert') { if (pick < 0.4) sPalm(); else if (pick < 0.65) sMasjid(); else sCamels(); }
    else if (kind === 'snow') sPine();
    else if (kind === 'sea') { if (pick < 0.5) sMasjid(); else sBoat(); }
    else if (kind === 'aurora') sPine();
    else if (kind === 'canyon') { if (pick < 0.6) sCactus(); else sArch(); }
    else if (kind === 'city') sCity(k);
    else if (kind === 'jungle') { ctx.scale(1.4, 1.6); sTree(); }
    else sTree();
    ctx.restore();
  }
}
function sPalm() { ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(6, -35, 2, -70); ctx.lineTo(6, -70); ctx.quadraticCurveTo(10, -35, 3, 0); ctx.fill(); ctx.save(); ctx.translate(4, -70); for (let i = 0; i < 6; i++) { ctx.rotate(1.05); ctx.beginPath(); ctx.ellipse(16, 0, 18, 4, 0.35, 0, 7); ctx.fill(); } ctx.restore(); }
function sMasjid() { ctx.fillRect(-34, -30, 68, 30); ctx.beginPath(); ctx.arc(0, -30, 22, Math.PI, 0); ctx.fill(); ctx.fillRect(-1.5, -62, 3, 12); ctx.fillRect(40, -78, 9, 78); ctx.beginPath(); ctx.moveTo(38, -78); ctx.lineTo(44.5, -94); ctx.lineTo(51, -78); ctx.fill(); ctx.fillRect(-56, -54, 8, 54); ctx.beginPath(); ctx.moveTo(-58, -54); ctx.lineTo(-52, -68); ctx.lineTo(-46, -54); ctx.fill(); }
function sCamels() { for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(i * 34, 0); ctx.beginPath(); ctx.ellipse(0, -16, 12, 6, 0, 0, 7); ctx.ellipse(-2, -21, 6, 5, 0, 0, 7); ctx.fill(); ctx.fillRect(-9, -14, 2, 14); ctx.fillRect(7, -14, 2, 14); ctx.beginPath(); ctx.moveTo(10, -18); ctx.lineTo(16, -30); ctx.lineTo(21, -30); ctx.lineTo(13, -16); ctx.fill(); ctx.restore(); } }
function sPine() { ctx.fillRect(-2, -8, 4, 8); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-16 + i * 3, -6 - i * 14); ctx.lineTo(0, -30 - i * 14); ctx.lineTo(16 - i * 3, -6 - i * 14); ctx.fill(); } }
function sBoat() { ctx.beginPath(); ctx.moveTo(-22, -8); ctx.lineTo(22, -8); ctx.lineTo(14, 0); ctx.lineTo(-14, 0); ctx.fill(); ctx.fillRect(-1, -40, 2, 32); ctx.beginPath(); ctx.moveTo(1, -40); ctx.lineTo(18, -12); ctx.lineTo(1, -12); ctx.fill(); }
function sCactus() { ctx.fillRect(-4, -40, 8, 40); ctx.fillRect(-14, -26, 6, 14); ctx.fillRect(-14, -16, 12, 5); ctx.fillRect(8, -32, 6, 14); ctx.fillRect(2, -22, 12, 5); }
function sArch() { ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-36, -50); ctx.quadraticCurveTo(0, -80, 36, -50); ctx.lineTo(40, 0); ctx.lineTo(24, 0); ctx.quadraticCurveTo(22, -44, 0, -46); ctx.quadraticCurveTo(-22, -44, -24, 0); ctx.fill(); }
// old-city rooftops: domes, minarets and houses with lit windows
function sCity(k) { const f = ctx.fillStyle; const n = 3 + Math.floor(hash(k) * 3);
  for (let i = 0; i < n; i++) { const w = 22 + hash(k + i) * 20, h = 26 + hash(k * 3 + i) * 40, x = i * 30 - 40; ctx.fillStyle = f; ctx.fillRect(x, -h, w, h);
    if (hash(k + i * 7) < 0.35) { ctx.beginPath(); ctx.arc(x + w / 2, -h, w / 2, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,214,120,.55)'; for (let r = 0; r < h / 14 - 1; r++) for (let c = 0; c < w / 10 - 1; c++) if (hash(k * 31 + i * 7 + r * 3 + c) < 0.4) ctx.fillRect(x + 4 + c * 9, -h + 6 + r * 13, 4, 6); }
  ctx.fillStyle = f; if (hash(k * 5) < 0.5) { ctx.fillRect(70, -96, 8, 96); ctx.beginPath(); ctx.moveTo(68, -96); ctx.lineTo(74, -112); ctx.lineTo(80, -96); ctx.fill(); } }
function sTree() { ctx.fillRect(-3, -26, 6, 26); ctx.beginPath(); ctx.arc(0, -36, 18, 0, 7); ctx.arc(-12, -28, 12, 0, 7); ctx.arc(12, -28, 12, 0, 7); ctx.fill(); }

/* ---------- obstacles, drawn in full colour so they stand out ---------- */
function drawObs() {
  for (const o of obs) {
    const x = o.x - cam; if (x < -200 || x > W + 200) continue;
    ctx.save(); if (o.hit) ctx.globalAlpha = 0.75;
    if (o.smash) { ctx.globalAlpha = Math.max(0, 1 - o.sx / 500); ctx.translate(o.sx, o.sy); ctx.translate(x, H * 0.5); ctx.rotate(o.sx * 0.01); ctx.translate(-x, -H * 0.5); }
    if (o.k === 'palm') drawPalm(x, hillY(2, o.x), o.h);
    else if (o.k === 'atree') drawTree(x, hillY(2, o.x), o.h, 1);
    else if (o.k === 'kite') drawKite(x, o.y + Math.sin(t * 1.6 + o.ph) * 18 * S, o.ph);
    else if (o.k === 'vine') drawVine(x, o);
    else if (o.k === 'tumble') drawTumble(x, tumbleY(o, 22 * S), o.rot || 0);
    else if (o.k === 'zap') drawZap(x, o);
    else if (o.k === 'fire') drawFire(x, o);
    else if (o.k === 'pine') drawPine(x, hillY(2, o.x), o.h);
    else if (o.k === 'tree') drawTree(x, hillY(2, o.x), o.h);
    else if (o.k === 'cactus') drawCactus(x, hillY(2, o.x), o.h);
    else if (BIRDS.has(o.k)) for (let i = 0; i < o.n; i++) drawBird(x + i * 30 * S, o.y + (i % 2) * 16 * S + Math.sin(t * 3 + o.ph) * 8, o.k, o.ph + i);
    else if (o.k === 'bees') drawBees(x, o.y);
    else if (o.k === 'balloon') drawBalloon(x, o.y + Math.sin(t * 1.2 + o.ph) * 14, o.ph);
    else if (o.k === 'cloud') drawCloud(x, o.y + Math.sin(t + o.ph) * 6);
    else if (o.k === 'snowball') drawSnowball(x, o.y);
    else if (o.k === 'fish' && o.fy != null) drawFish(x, o.fy, o.fu);
    ctx.restore();
  }
}
function drawPalm(x, gy, h) {
  ctx.lineCap = 'round'; ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 17 * S; ctx.beginPath(); ctx.moveTo(x, gy + 6); ctx.quadraticCurveTo(x + 18 * S, gy - h * 0.5, x + 6 * S, gy - h); ctx.stroke();
  ctx.strokeStyle = '#5c3416'; ctx.lineWidth = 2 * S; for (let i = 1; i < 9; i++) { const u = i / 9, px = lerp(x, x + 6 * S, u) + Math.sin(u * Math.PI) * 9 * S, py = gy - h * u; ctx.beginPath(); ctx.moveTo(px - 7 * S, py); ctx.lineTo(px + 7 * S, py - 3 * S); ctx.stroke(); }
  const cx = x + 6 * S, cy = gy - h;
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.55 + Math.sin(t * 1.5 + i) * 0.04; ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = i % 2 ? '#2f9e44' : '#40c057'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(26 * S, -16 * S, 50 * S, 8 * S); ctx.quadraticCurveTo(24 * S, -2 * S, 0, 4 * S); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = '#6b3f1d'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx - 7 * S + i * 7 * S, cy + 8 * S, 5.5 * S, 0, 7); ctx.fill(); }
}
function drawPine(x, gy, h) {
  ctx.fillStyle = '#5b3a21'; ctx.fillRect(x - 6 * S, gy - 24 * S, 12 * S, 30 * S);
  const n = 4; for (let i = 0; i < n; i++) { const yb = gy - 18 * S - i * (h - 20 * S) / n, w = (46 - i * 8) * S; ctx.fillStyle = '#1f6f4a'; ctx.beginPath(); ctx.moveTo(x - w, yb); ctx.lineTo(x, yb - (h - 20 * S) / n * 1.6); ctx.lineTo(x + w, yb); ctx.fill(); ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.moveTo(x - w * 0.35, yb - (h - 20 * S) / n * 1.05); ctx.lineTo(x, yb - (h - 20 * S) / n * 1.6); ctx.lineTo(x + w * 0.35, yb - (h - 20 * S) / n * 1.05); ctx.fill(); }
}
function drawTree(x, gy, h, autumn) {
  ctx.fillStyle = '#6b4226'; ctx.fillRect(x - 8 * S, gy - h + 20 * S, 16 * S, h);
  const cy = gy - h, C = autumn ? ['#d9480f', '#f08c00', '#f08c00', '#ffd43b'] : ['#2b8a3e', '#37b24d', '#37b24d', '#51cf66'];
  [[C[0], 0, 0, 36], [C[1], -24, 12, 26], [C[2], 24, 12, 26], [C[3], -6, -14, 22]].forEach(([c, dx, dy, r]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + dx * S, cy + dy * S, r * S, 0, 7); ctx.fill(); });
  ctx.fillStyle = autumn ? '#a61e4d' : '#ff6b6b'; [[-14, 4], [12, -6], [20, 18], [-22, 20]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx * S, cy + dy * S, 4 * S, 0, 7); ctx.fill(); });
}
function drawCactus(x, gy, h) {
  ctx.fillStyle = '#2f9e44'; ctx.strokeStyle = '#1f7a33'; ctx.lineWidth = 2 * S;
  const rr = (X, Y, w, hh) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X, Y, w, hh, w / 2) : ctx.rect(X, Y, w, hh); ctx.fill(); ctx.stroke(); };
  rr(x - 12 * S, gy - h, 24 * S, h + 8); rr(x - 34 * S, gy - h * 0.7, 14 * S, h * 0.35); rr(x - 34 * S, gy - h * 0.42, 26 * S, 12 * S); rr(x + 20 * S, gy - h * 0.85, 14 * S, h * 0.4); rr(x + 8 * S, gy - h * 0.5, 26 * S, 12 * S);
  ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.arc(x, gy - h, 6 * S, 0, 7); ctx.fill();
}
const BIRDC = { bird: ['#3b3b58', '#565680'], gull: ['#f1f3f5', '#ced4da'], owl: ['#e9dcc4', '#bfa889'], parrot: ['#e03131', '#1c7ed6'], pigeon: ['#868e96', '#adb5bd'], vulture: ['#5c3d2e', '#3b2418'] };
function drawBird(x, y, kind, ph) {
  const f = Math.sin(t * 10 + ph) * 10 * S, C = BIRDC[kind] || BIRDC.bird, gull = false;
  if (kind === 'parrot') { ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.moveTo(x + 10 * S, y); ctx.lineTo(x + 30 * S, y + 6 * S); ctx.lineTo(x + 10 * S, y + 6 * S); ctx.fill(); }
  ctx.fillStyle = C[0]; ctx.beginPath(); ctx.ellipse(x, y, 13 * S, 8 * S, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 11 * S, y - 4 * S, 6 * S, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffa94d'; ctx.beginPath(); ctx.moveTo(x - 16 * S, y - 5 * S); ctx.lineTo(x - 24 * S, y - 2 * S); ctx.lineTo(x - 16 * S, y - 1 * S); ctx.fill();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x - 12 * S, y - 5 * S, 1.6 * S, 0, 7); ctx.fill();
  if (kind === 'vulture') { ctx.fillStyle = '#f3a3b0'; ctx.beginPath(); ctx.arc(x - 11 * S, y - 4 * S, 5 * S, 0, 7); ctx.fill(); }
  ctx.fillStyle = C[1]; ctx.beginPath(); ctx.moveTo(x - 4 * S, y - 2 * S); ctx.quadraticCurveTo(x + 4 * S, y - 22 * S - f, x + 16 * S, y - 16 * S - f); ctx.lineTo(x + 6 * S, y); ctx.fill();
}
function drawBees(x, y) {
  for (let i = 0; i < 3; i++) { const bx = x + Math.cos(t * 3 + i * 2.1) * 26 * S, by = y + Math.sin(t * 4 + i * 2.1) * 20 * S;
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(bx - 2 * S, by - 9 * S, 6 * S, 9 * S * Math.abs(Math.sin(t * 30 + i)), -0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.ellipse(bx, by, 12 * S, 8 * S, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#212529'; ctx.fillRect(bx - 3 * S, by - 8 * S, 3 * S, 16 * S); ctx.fillRect(bx + 4 * S, by - 7 * S, 3 * S, 14 * S); ctx.beginPath(); ctx.arc(bx - 10 * S, by - 1 * S, 2 * S, 0, 7); ctx.fill(); }
}
function drawBalloon(x, y, ph) {
  const cols = [['#ff6b6b', '#ffd43b'], ['#4dabf7', '#ffffff'], ['#b197fc', '#ffa8a8']][Math.floor(ph) % 3], r = 36 * S;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  for (let i = -3; i <= 3; i++) { ctx.fillStyle = cols[(i + 3) % 2]; ctx.fillRect(x + i * r / 3.5 - r / 7, y - r, r / 3.5, r * 2.2); } ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.4, -0.4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 1.5 * S; ctx.beginPath(); ctx.moveTo(x - r * 0.6, y + r * 0.8); ctx.lineTo(x - 9 * S, y + 48 * S); ctx.moveTo(x + r * 0.6, y + r * 0.8); ctx.lineTo(x + 9 * S, y + 48 * S); ctx.stroke();
  ctx.fillStyle = '#a0522d'; ctx.fillRect(x - 11 * S, y + 46 * S, 22 * S, 16 * S);
}
function drawCloud(x, y) {
  ctx.fillStyle = '#5c6478'; [[-30, 4, 24], [0, -10, 30], [32, 4, 24], [0, 10, 26]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx * S, y + dy * S, r * S, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#7a8299'; ctx.beginPath(); ctx.arc(x - 6 * S, y - 16 * S, 18 * S, 0, 7); ctx.fill();
  if (Math.sin(t * 2.3 + x) > 0.6) { ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3 * S; ctx.beginPath(); ctx.moveTo(x, y + 24 * S); ctx.lineTo(x - 8 * S, y + 40 * S); ctx.lineTo(x + 4 * S, y + 40 * S); ctx.lineTo(x - 6 * S, y + 58 * S); ctx.stroke(); }
}
function drawKite(x, y, ph) {
  const c = ['#e64980', '#4dabf7', '#ffd43b', '#51cf66'][Math.floor(ph * 10) % 4], r = 26 * S;
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y + r); ctx.quadraticCurveTo(x + 30 * S, y + 80 * S, x + 10 * S, H); ctx.stroke();
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.75, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.75, y); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.75, y); ctx.lineTo(x, y); ctx.fill(); ctx.beginPath(); ctx.moveTo(x, y + r); ctx.lineTo(x - r * 0.75, y); ctx.lineTo(x, y); ctx.fill();
  for (let i = 1; i < 5; i++) { ctx.fillStyle = i % 2 ? '#fff' : c; ctx.beginPath(); ctx.arc(x + Math.sin(t * 3 + i) * 6 * S, y + r + i * 12 * S, 4 * S, 0, 7); ctx.fill(); }
}
function drawVine(x, o) {
  ctx.strokeStyle = '#2f9e44'; ctx.lineWidth = 6 * S; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, -10);
  for (let y = 0; y <= o.len; y += 12) ctx.lineTo(x + Math.sin(t * 1.2 + o.ph + y * 0.01) * 10 * S * (y / o.len), y); ctx.stroke();
  for (let y = 20; y < o.len; y += 34) { const vx = x + Math.sin(t * 1.2 + o.ph + y * 0.01) * 10 * S * (y / o.len); ctx.fillStyle = (y / 34) % 2 < 1 ? '#40c057' : '#69db7c'; ctx.beginPath(); ctx.ellipse(vx + ((y / 34) % 2 < 1 ? 10 : -10) * S, y, 10 * S, 5 * S, 0.5, 0, 7); ctx.fill(); }
  const ex = x + Math.sin(t * 1.2 + o.ph) * 10 * S; ctx.fillStyle = '#e64980'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(ex + Math.cos(i * 1.26) * 10 * S, o.len + Math.sin(i * 1.26) * 10 * S, 8 * S, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.arc(ex, o.len, 6 * S, 0, 7); ctx.fill();
}
function drawTumble(x, y, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = '#a5773f'; ctx.lineWidth = 2.2 * S; const r = 22 * S;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(0, 0, r * (0.5 + 0.5 * hash(i)), r * (0.4 + 0.6 * hash(i + 3)), i * 0.7, 0, 7); ctx.stroke(); } ctx.restore();
}
function drawZap(x, o) {
  const [ax, ay, bx, by] = zapEnds(o, x);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) { ctx.strokeStyle = k ? 'rgba(255,255,200,.95)' : 'rgba(120,200,255,.55)'; ctx.lineWidth = (k ? 2.5 : 9) * S; ctx.beginPath(); ctx.moveTo(ax, ay);
    for (let u = 0.1; u < 1; u += 0.1) { const j = (Math.random() - 0.5) * 10 * S; ctx.lineTo(lerp(ax, bx, u) + j * Math.cos(o.a), lerp(ay, by, u) + j * Math.sin(o.a)); } ctx.lineTo(bx, by); ctx.stroke(); }
  ctx.restore();
  for (const [px, py] of [[ax, ay], [bx, by]]) { glow(px, py, 10 * S, '120,200,255'); const g = ctx.createRadialGradient(px - 4 * S, py - 4 * S, 1, px, py, 14 * S); g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#9aa5b8'); g.addColorStop(1, '#3d4658'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 14 * S, 0, 7); ctx.fill(); }
}
function drawFire(x, o) {
  if (o.warn > 0) { if (Math.sin(t * 22) > -0.3) { const wx = W - 34 * S, y = o.sy; ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.moveTo(wx, y - 22 * S); ctx.lineTo(wx + 22 * S, y + 16 * S); ctx.lineTo(wx - 22 * S, y + 16 * S); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(24 * S)}px 'Baloo 2',sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', wx, y + 2 * S); } return; }
  const y = o.sy; for (let i = 0; i < 8; i++) { ctx.fillStyle = `rgba(255,${120 + i * 14},40,${0.6 - i * 0.06})`; ctx.beginPath(); ctx.arc(x + i * 9 * S, y + Math.sin(t * 30 + i) * 2 * S, (16 - i * 1.5) * S, 0, 7); ctx.fill(); }
  glow(x, y, 14 * S, '255,140,40'); ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(x, y, 9 * S, 0, 7); ctx.fill();
}
// a cheeky little devil: red, round, horns, a tail with an arrow tip and a tiny pitchfork
function drawDevil(d) {
  const x = d.x - cam, y = d.y, s = S * 1.35, step = Math.sin(t * 10 + d.ph);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#b01224'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(10, -14); ctx.quadraticCurveTo(26, -10 + step * 3, 24, -28); ctx.stroke();
  ctx.fillStyle = '#b01224'; ctx.beginPath(); ctx.moveTo(24, -34); ctx.lineTo(29, -25); ctx.lineTo(19, -26); ctx.fill();
  ctx.fillStyle = '#7a0a16'; ctx.fillRect(-8 + step * 2, -6, 5, 8); ctx.fillRect(3 - step * 2, -6, 5, 8);
  const g = ctx.createRadialGradient(-5, -26, 2, 0, -20, 18); g.addColorStop(0, '#ff6b6b'); g.addColorStop(1, '#d6102a'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -20, 14, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe8cc'; ctx.beginPath(); ctx.moveTo(-10, -32); ctx.lineTo(-14, -44); ctx.lineTo(-4, -35); ctx.fill(); ctx.beginPath(); ctx.moveTo(10, -32); ctx.lineTo(14, -44); ctx.lineTo(4, -35); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-5, -23, 4, 4.5, 0, 0, 7); ctx.ellipse(5, -23, 4, 4.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-6, -22, 2, 0, 7); ctx.arc(4, -22, 2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-9, -29); ctx.lineTo(-2, -27); ctx.moveTo(9, -29); ctx.lineTo(2, -27); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -15, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(-16, -40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-22, -42); ctx.lineTo(-22, -36); ctx.lineTo(-10, -36); ctx.lineTo(-10, -42); ctx.moveTo(-16, -44); ctx.lineTo(-16, -36); ctx.stroke();
  ctx.fillStyle = '#d6102a'; ctx.beginPath(); ctx.arc(-14, -20, 3.5, 0, 7); ctx.fill();
  ctx.restore();
}
function drawBomb(b) { const x = b.x - cam; ctx.save(); ctx.translate(x, b.y); ctx.rotate(b.r); ctx.fillStyle = '#2b2b3a'; ctx.beginPath(); ctx.arc(0, 0, 10 * S, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(-3 * S, -3 * S, 3 * S, 0, 7); ctx.fill(); ctx.fillStyle = '#6c6c80'; ctx.fillRect(-3 * S, -14 * S, 6 * S, 5 * S); ctx.restore(); glow(x, b.y - 14 * S, 3 * S, '255,200,80'); }
function drawFloats() { for (const f of floats) { if (f.k === 'blast') { const u = 1 - f.life / 0.45; ctx.fillStyle = `rgba(255,${200 - u * 120},60,${1 - u})`; ctx.beginPath(); ctx.arc(f.x, f.y, (20 + 60 * u) * S, 0, 7); ctx.fill(); continue; }
  ctx.globalAlpha = clamp(f.life, 0, 1); ctx.font = `800 ${Math.round(24 * S)}px 'Baloo 2',sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(60,20,0,.7)'; ctx.strokeText(f.s, f.x, f.y); ctx.fillStyle = '#ffe07a'; ctx.fillText(f.s, f.x, f.y); ctx.globalAlpha = 1; } }
function drawSnowball(x, y) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 18 * S, 0, 7); ctx.fill(); ctx.fillStyle = '#d0dcf0'; ctx.beginPath(); ctx.arc(x + 5 * S, y + 5 * S, 10 * S, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.arc(x + i * 8 * S, y - i * 14 * S, (5 - i) * S, 0, 7); ctx.fill(); } }
function drawFish(x, y, u) { ctx.save(); ctx.translate(x, y); ctx.rotate((u - 0.5) * 2.4); ctx.fillStyle = '#ff922b'; ctx.beginPath(); ctx.ellipse(0, 0, 20 * S, 10 * S, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(16 * S, 0); ctx.lineTo(30 * S, -10 * S); ctx.lineTo(30 * S, 10 * S); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-10 * S, -3 * S, 3.5 * S, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-11 * S, -3 * S, 1.8 * S, 0, 7); ctx.fill(); ctx.restore(); }

/* ---------- stars, drops, sparkles ---------- */
function drawItems() {
  for (const it of items) {
    const x = it.x - cam; if (x < -40 || x > W + 40) continue;
    if (it.k === 'fly') { const y = it.y + Math.sin(t * 2 + it.ph) * 14; glow(x, y, 5 * S, '200,255,120'); ctx.fillStyle = '#eaffb0'; ctx.beginPath(); ctx.arc(x, y, 3 * S, 0, 7); ctx.fill(); continue; }
    if (it.k === 'pup') { const y = it.y + Math.sin(t * 2 + it.x) * 6, r = 24 * S, p = PUPS.find((q) => q.id === it.p);
      glow(x, y, r * 0.8, '255,255,255'); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5 * S; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.font = `${Math.round(26 * S)}px system-ui,'Apple Color Emoji','Segoe UI Emoji'`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.icon, x, y + 1); continue; }
    if (it.k === 'drop') { const y = it.y + Math.sin(t * 2.4 + it.x) * 4; glow(x, y, 10 * S, '120,200,255'); ctx.fillStyle = '#4dabf7'; ctx.beginPath(); ctx.moveTo(x, y - 16 * S); ctx.quadraticCurveTo(x + 12 * S, y, x, y + 10 * S); ctx.quadraticCurveTo(x - 12 * S, y, x, y - 16 * S); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x - 3 * S, y, 3 * S, 0, 7); ctx.fill(); continue; }
    const big = it.k === 'big', r = (big ? 15 : 9) * S, y = it.y + Math.sin(t * 2.4 + it.x) * 3;
    glow(x, y, r * 1.1, '255,215,120'); star5(x, y, r, t * (big ? 0.8 : 1.4) + it.x, big ? '#ffe07a' : '#fff1b8');
  }
}
function glow(x, y, r, rgb) { const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, `rgba(${rgb},.55)`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); }
function star5(x, y, r, rot, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot * 0.3); ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill(); ctx.restore(); }
function drawParts() {
  const F = FA.BY[SAVE.fruit] || FA.FRUITS[0], rgb = hex(F.c).join(',');
  for (const p of parts) {
    const a = clamp(p.life, 0, 1);
    if (p.k === 'pop') { ctx.fillStyle = `rgba(255,235,160,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, 2.4 * S, 0, 7); ctx.fill(); }
    else if (p.k === 'water') { ctx.fillStyle = `rgba(120,200,255,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, 3 * S, 0, 7); ctx.fill(); }
    else if (p.k === 'smoke') { ctx.fillStyle = `rgba(90,80,100,${a * 0.6})`; ctx.beginPath(); ctx.arc(p.x, p.y, (14 - 8 * a) * S, 0, 7); ctx.fill(); }
    else if (p.k === 'flame') { ctx.fillStyle = `rgba(255,${Math.round(120 + 120 * a)},40,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, (4 + 10 * a) * S, 0, 7); ctx.fill(); }
    else if (p.k === 'bump') star5(p.x, p.y, 5 * S * a + 1, p.x, `rgba(255,255,255,${a})`);
    else if (p.k === 'glow') { ctx.fillStyle = `rgba(${rgb},${a * 0.35})`; ctx.beginPath(); ctx.arc(p.x, p.y, 7 * S * a + 2, 0, 7); ctx.fill(); }
    else if (p.k === 'spark') star5(p.x, p.y, 4 * S * a + 1, p.r * 9 + t, `rgba(255,250,220,${a})`);
    else if (p.k === 'petal') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 2 + p.r * 9); ctx.fillStyle = `rgba(255,${150 + Math.round(p.r * 60)},190,${a})`; ctx.beginPath(); ctx.ellipse(0, 0, 5 * S, 2.6 * S, 0, 0, 7); ctx.fill(); ctx.restore(); }
    else if (p.k === 'dust') { ctx.fillStyle = `hsla(${(p.r * 360 + t * 60) % 360},90%,75%,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2 * S, 0, 7); ctx.fill(); }
    else if (p.k === 'bubble') { ctx.strokeStyle = `rgba(200,235,255,${a * 0.8})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(p.x, p.y, (3 + p.r * 4) * S, 0, 7); ctx.stroke(); }
  }
}
// the fruit as a little superhero: a flowing cape in its own colour, legs kicking out behind
function drawFruit(c, x, y, R, rot, blink, wind = 1) {
  if (!fruitImg) return;
  const F = FA.BY[SAVE.fruit] || FA.FRUITS[0];
  c.save(); c.translate(x, y); c.rotate(rot);
  if (blink) c.globalAlpha = Math.sin(t * 30) > 0 ? 0.35 : 1;
  const w = R * 2 * 1.2, h = w * 268 / 240, ox = -w / 2, oy = -h * 0.47, vx = (v) => ox + (v + 10) / 120 * w, vy = (v) => oy + (v + 6) / 134 * h;
  // cape: tied at the top of the fruit, rippling behind it
  const a = (6 + 6 * wind) * R / 40, wv = (k) => Math.sin(t * (7 + 3 * wind) - k) * a;
  const g = c.createLinearGradient(vx(60), 0, vx(-60), 0); g.addColorStop(0, F.c); g.addColorStop(1, F.d);
  c.fillStyle = g; c.beginPath(); c.moveTo(vx(62), vy(36)); c.quadraticCurveTo(vx(10), vy(18) + wv(0.5), vx(-55), vy(30) + wv(1.6));
  c.quadraticCurveTo(vx(-62), vy(58) + wv(2.2), vx(-60), vy(84) + wv(2.6)); c.quadraticCurveTo(vx(-40), vy(78) + wv(2.0), vx(-26), vy(92) + wv(1.6)); c.quadraticCurveTo(vx(-6), vy(84) + wv(1.1), vx(30), vy(60)); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = Math.max(1, R / 22); c.stroke();
  if (legsImg) { c.save(); const hx = vx(46), hy = vy(86); c.translate(hx, hy); c.rotate(Math.sin(t * 9) * 0.14 * wind); c.drawImage(legsImg, ox - hx, oy - hy, w, h); c.restore(); }
  c.drawImage(fruitImg, ox, oy, w, h);
  c.restore();
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000); frame.last = now;
  if (!route.length) route = PLACES.filter((p) => SAVE.own.place.includes(p.id));
  update(dt);
  ctx.save(); if (shake) ctx.translate(Math.sin(t * 60) * 6 * shake, Math.cos(t * 50) * 4 * shake);
  drawSky(); drawHills(0); drawHills(1); drawItems(); drawParts();
  if (state === 'fly' || state === 'falling') {
    drawFruit(ctx, pl.x, pl.y, size(), pl.rot, hurt > 0 && state === 'fly', act.rocket ? 2 : 1);
    if (act.shield) { const r = size() * 1.5, sa = act.shield < 1.5 ? (Math.sin(t * 20) > 0 ? 0.3 : 0.8) : 0.8; ctx.strokeStyle = `rgba(150,220,255,${sa})`; ctx.lineWidth = 3 * S; ctx.fillStyle = `rgba(150,220,255,${sa * 0.15})`; ctx.beginPath(); ctx.arc(pl.x, pl.y, r, 0, 7); ctx.fill(); ctx.stroke(); }
  }
  else drawFruit(ctx, W * 0.16, H * 0.42 + Math.sin(t * 1.3) * 10, 46 * S, Math.sin(t * 1.1) * 0.08);
  drawHills(2); for (const d of devils) drawDevil(d); for (const b of bombs) drawBomb(b); drawObs(); drawFloats();
  const kNow = placeAt(cam + W * 0.5).cur.kind;
  if ((kNow === 'autumn' || kNow === 'jungle') && Math.random() < 0.2) leaves.push({ x: rnd(0, W * 1.3), y: -10, vx: -rnd(30, 80), vy: rnd(30, 60), r: Math.random(), c: kNow === 'autumn' ? ['#f08c00', '#d9480f', '#ffd43b'][Math.floor(Math.random() * 3)] : '#69db7c' });
  for (const l of leaves) { l.x += l.vx / 60; l.y += l.vy / 60; ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(t * 2 + l.r * 9); ctx.fillStyle = l.c; ctx.beginPath(); ctx.ellipse(0, 0, 7 * S, 3.5 * S, 0, 0, 7); ctx.fill(); ctx.restore(); }
  leaves = leaves.filter((l) => l.y < H + 20);
  if (hurt > 0.9) { ctx.fillStyle = `rgba(255,60,60,${(hurt - 0.9) * 0.5})`; ctx.fillRect(-10, -10, W + 20, H + 20); }
  ctx.restore();
  requestAnimationFrame(frame);
}

/* ---------- fruit picker (preview only; in the app it's the child's own fruit) ---------- */


/* ---------- shop: trails and places ---------- */
let tab = 'place';
function openShop() { ['sStart', 'sEnd'].forEach((id) => ($(id).hidden = true)); $('sShop').hidden = false; renderShop(); }
function renderShop() {
  $('shTot').textContent = SAVE.stars;
  document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  if (tab === 'pup') {
    $('grid').innerHTML = PUPS.map((p) => { const lv = pupLv(p.id), max = lv >= 3, cost = p.costs[lv], can = !max && SAVE.stars >= cost;
      return `<button class="it pup${lv ? ' eq' : ' lock'}${!max && !can ? ' cant' : ''}" data-id="${p.id}"><span class="pi">${p.icon}</span><b>${p.name}</b><small>${p.d}${p.base && lv ? ` · ${pupDur(p)}s` : ''}</small><span class="lv">${[0, 1, 2].map((i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><small>${max ? 'Max level' : `${lv ? 'Upgrade' : 'Buy'} ★ ${cost}`}</small></button>`; }).join('');
    return;
  }
  const list = tab === 'trail' ? TRAILS : PLACES, own = SAVE.own[tab];
  $('grid').innerHTML = list.map((it) => {
    const has = own.includes(it.id), eq = tab === 'place' ? has : SAVE.eq.trail === it.id, can = SAVE.stars >= it.cost;
    const label = tab === 'place' ? (has ? 'On your journey' : `★ ${it.cost}`) : eq ? 'Using' : has ? 'Tap to use' : `★ ${it.cost}`;
    return `<button class="it${eq ? ' eq' : ''}${!has ? ' lock' : ''}${!has && !can ? ' cant' : ''}" data-id="${it.id}"><canvas width="192" height="144" data-prev="${it.id}"></canvas><b>${it.name}</b><small>${label}</small></button>`;
  }).join('');
  document.querySelectorAll('[data-prev]').forEach((c) => preview(c, list.find((x) => x.id === c.dataset.prev)));
}
function preview(c, it) {
  const x = c.getContext('2d'); x.clearRect(0, 0, 192, 144);
  if (tab === 'place') { const g = x.createLinearGradient(0, 0, 0, 144); g.addColorStop(0, it.sky[0]); g.addColorStop(1, it.sky[1]); x.fillStyle = g; x.fillRect(0, 0, 192, 144); it.hills.forEach((col, L) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, 144); for (let i = 0; i <= 192; i += 6) x.lineTo(i, 144 * (0.62 + L * 0.11) - 144 * 0.16 * shapes[it.kind](i * 3 + L * 200, L)); x.lineTo(192, 144); x.fill(); }); return; }
  const F = FA.BY[SAVE.fruit] || FA.FRUITS[0], rgb = hex(F.c).join(',');
  for (let i = 0; i < 26; i++) { const px = 138 - i * 5, py = 76 + Math.sin(i * 0.6) * 6, a = 1 - i / 26;
    if (it.id === 'glow') { x.fillStyle = `rgba(${rgb},${a * 0.35})`; x.beginPath(); x.arc(px, py, 8 * a + 2, 0, 7); x.fill(); }
    else if (it.id === 'spark') { if (i % 2) { x.fillStyle = `rgba(255,250,220,${a})`; x.beginPath(); x.arc(px, py - 6 + (i % 3) * 6, 2.5, 0, 7); x.fill(); } }
    else if (it.id === 'petal') { x.fillStyle = `rgba(255,170,195,${a})`; x.beginPath(); x.ellipse(px, py + (i % 3) * 5 - 5, 5, 2.6, i, 0, 7); x.fill(); }
    else if (it.id === 'dust') { x.fillStyle = `hsla(${i * 14},90%,72%,${a})`; x.beginPath(); x.arc(px, py + (i % 3) * 5 - 5, 2.4, 0, 7); x.fill(); }
    else { x.strokeStyle = `rgba(200,235,255,${a})`; x.lineWidth = 1.3; x.beginPath(); x.arc(px, py - i * 1.4, 2 + (i % 4), 0, 7); x.stroke(); } }
  drawFruit(x, 150, 74, 24, 0, false);
}
$('grid').addEventListener('click', (e) => {
  const b = e.target.closest('[data-id]'); if (!b) return;
  if (tab === 'pup') { const p = PUPS.find((q) => q.id === b.dataset.id), lv = pupLv(p.id); if (lv >= 3) return; if (SAVE.stars < p.costs[lv]) { b.animate?.([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 250); return; } SAVE.stars -= p.costs[lv]; SAVE.pup[p.id] = lv + 1; persist(); audioStart(); chime(); renderShop(); return; }
  const id = b.dataset.id, list = tab === 'trail' ? TRAILS : PLACES, it = list.find((x) => x.id === id), own = SAVE.own[tab];
  if (!own.includes(id)) { if (SAVE.stars < it.cost) { b.animate?.([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 250); return; } SAVE.stars -= it.cost; own.push(id); audioStart(); chime(); }
  if (tab === 'trail') SAVE.eq.trail = id;
  persist(); route = PLACES.filter((p) => SAVE.own.place.includes(p.id)); renderShop();
});
document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; renderShop(); }));

/* ---------- buttons ---------- */
const home = () => { $('sTime').textContent = TEACHER ? 'No time limit for you' : (() => { const m = Math.ceil(playLeft() / 60); return `⏱ ${m} minute${m === 1 ? '' : 's'} of break time left`; })(); ['sEnd', 'sShop'].forEach((id) => ($(id).hidden = true)); $('sStart').hidden = false; $('sTot').textContent = SAVE.stars; $('sBest').textContent = SAVE.best + ' · Arcade ' + SAVE.bestA; };
$('bPlay').onclick = () => startFlight('c'); $('bArcade').onclick = () => startFlight('a'); $('bAgain').onclick = () => startFlight(mode); $('bLand').onclick = () => finish(false);
$('bShop').onclick = openShop; $('bShop2').onclick = openShop; $('bShopBack').onclick = home; $('bHome').onclick = home; document.querySelectorAll('.toApp').forEach((b) => (b.onclick = () => { persist(); location.href = /menu/i.test(b.textContent) ? '../break/index.html' : '../index.html'; }));
addEventListener('pagehide', persist);
$('bSound').onclick = () => setSound(!soundOn);
$('bBomb').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); dropBomb(); });

$('bSound').textContent = soundOn ? '🔊' : '🔈';
function lockCheck() {
  const r = readToday(), L = $('sLock');
  const hideAll = () => ['sStart', 'sEnd', 'sShop'].forEach((id) => ($(id).hidden = true));
  if (!TEACHER && !CLS.cid) { hideAll(); L.hidden = false; $('lkIcon').textContent = '🍓'; $('lkHead').textContent = 'Fruity Flight is for pupils in a class'; $('lkText').textContent = 'Join your class in SchoolTilaawah first – your teacher gives you the class code.'; return true; }
  if (playLeft() <= 0) { ['sStart', 'sEnd', 'sShop', 'sPause'].forEach((id) => $(id) && ($(id).hidden = true)); L.hidden = false; $('lkIcon').textContent = BREAK.next() ? '⏳' : '🌙'; $('lkHead').textContent = BREAK.next() ? 'Break time is over – back to reading!' : "That's all your break time today"; $('lkText').textContent = BREAK.lockText(); return true; }
  return false;
}
home(); lockCheck();
$('nashSel').innerHTML = `<option value="shuffle">Shuffle all</option>` + NASHEEDS.map((x, i) => `<option value="${i}">${x.n}</option>`).join('') + `<option value="off">Off</option>`;
$('nashSel').value = SAVE.nm.sel; $('nashVol').value = Math.round(SAVE.nm.vol * 100);
$('nashSel').onchange = (e) => { SAVE.nm.sel = e.target.value; persist(); naPlay(true); };
$('nashVol').oninput = (e) => { SAVE.nm.vol = e.target.value / 100; persist(); naVol(); };
$('bNash').onclick = () => { SAVE.nm.sel = SAVE.nm.sel === 'off' ? 'shuffle' : 'off'; $('nashSel').value = SAVE.nm.sel; persist(); naPlay(true); };
naShow();
requestAnimationFrame(frame);
}

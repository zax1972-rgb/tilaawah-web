/* Fruity Slice: what each fruit looks like inside when it is cut — flesh, rind, seeds / stone — and the colour of its juice.
   window.FRUITINSIDE(fruit) gives { img: a 256×256 picture of the cut face (the fruit's circle fills it), juice: colour }. */
(function () {
  const S = 256, C = S / 2, R = 122;
  // [flesh, flesh centre (lighter), rind (null = the fruit's own colour), rind width (share of radius), pattern, seed colour, juice]
  const T = {
    apple: ['#fff1c9', '#fffbea', null, 0.06, 'apple', '#5a3214', '#f6e7a8'],
    pear: ['#fbf3cc', '#fffbe8', null, 0.06, 'pear', '#5a3214', '#f3eab0'],
    citrus: [null, null, null, 0.1, 'citrus', '#f4f0d8', null],
    lemon: [null, null, null, 0.09, 'citrus', '#f8f6e0', null],
    kumquat: [null, null, null, 0.1, 'citrus', '#f8f0d0', null],
    banana: ['#fff4c4', '#fffbe6', null, 0.07, 'banana', '#7a5a2a', '#fff0a8'],
    cherry: ['#b0102c', '#e0405a', null, 0.05, 'pit', '#f0d6b0', '#c3102e'],
    peach: ['#ffb54a', '#ffd690', null, 0.04, 'stone', '#8a4a22', '#ffb347'],
    plum: ['#f2c440', '#ffe28a', null, 0.06, 'stone', '#8a5a22', '#d65aa0'],
    strawberry: ['#ff5a66', '#ffd0d4', null, 0.05, 'strawberry', '#ffe9a8', '#ff3048'],
    drupe: [null, null, null, 0.03, 'drupe', null, null],
    blueberry: ['#c8d8a0', '#e8f2c8', null, 0.08, 'tiny', '#7a6a3a', '#5a3aa8'],
    smallberry: [null, null, null, 0.06, 'tiny', '#d8b070', null],
    grapes: [null, null, null, 0.05, 'grape', '#6a4a1a', null],
    pineapple: ['#ffe066', '#fff3b0', '#a8700a', 0.1, 'pineapple', '#e8c040', '#ffe066'],
    mango: ['#ffb31a', '#ffd34a', null, 0.05, 'mango', '#fff0c0', '#ffb31a'],
    coconut: ['#fffdf6', '#e8f4ff', '#6a3e1c', 0.14, 'coconut', null, '#eef6fa'],
    kiwi: ['#8cc63f', '#d8f0a0', '#7a5a2e', 0.05, 'kiwi', '#1a1408', '#a8d65a'],
    watermelon: ['#ff4058', '#ff6a7a', '#2e8b2e', 0.16, 'watermelon', '#1a0a0a', '#ff3048'],
    melon: [null, null, null, 0.1, 'melon', '#f6e6c0', null],
    pomegranate: ['#ffe6cc', '#fff3e6', null, 0.07, 'pomegranate', '#c8102e', '#d0102e'],
    fig: ['#e0406a', '#ff90a8', '#6a2e6a', 0.1, 'fig', '#f6d06a', '#d03060'],
    papaya: ['#ff8a3a', '#ffb06a', '#6aa82a', 0.06, 'papaya', '#1a1010', '#ff8a3a'],
    passion: ['#ffcf3a', '#ffe38a', '#5a2a6a', 0.18, 'passion', '#1a1010', '#ffcf3a'],
    dragon: ['#fbf6f8', '#ffffff', '#ff3fa4', 0.07, 'dragon', '#141014', '#f0d8e4'],
    lychee: ['#f6f2ea', '#ffffff', null, 0.06, 'lychee', '#5a2e14', '#f4f0e0'],
    star: ['#ffe234', '#fff59a', null, 0.05, 'star', '#c89a3a', '#ffe234'],
    persimmon: ['#ff8a2a', '#ffb060', null, 0.04, 'persimmon', '#ffd08a', '#ff8a2a'],
    mangosteen: ['#fbf8f2', '#ffffff', '#5e1a4a', 0.22, 'mangosteen', '#e8dcd0', '#f0e8e0'],
    date: ['#b8763a', '#d89a5a', null, 0.06, 'date', '#5a3a1a', '#a86a2a'],
    guava: ['#ff7a8a', '#ffb0b8', null, 0.09, 'guava', '#fff0d8', '#ff7a8a'],
    durian: ['#ffe27a', '#fff2b8', '#6a7a1a', 0.14, 'durian', '#c8a040', '#ffe27a'],
    rambutan: ['#f6f2ea', '#ffffff', null, 0.07, 'lychee', '#7a4a1e', '#f4f0e0'],
    jackfruit: ['#ffd23a', '#ffe88a', '#6a7a1a', 0.1, 'jackfruit', '#c8a040', '#ffd23a'],
    kiwano: ['#7cc63a', '#b8e870', null, 0.07, 'kiwano', '#f8f4d8', '#9ad448'],
    currant: [null, null, null, 0.05, 'tiny', '#ffe0a0', null],
    custard: ['#fbf8ee', '#ffffff', null, 0.07, 'custard', '#1a1414', '#f4f0e0']
  };
  // fruits whose inside differs from their family
  const K = {
    apricot: ['#ffb347', '#ffd690', null, 0.04, 'stone', '#8a4a22', '#ffb347'],
    nectarine: ['#ffc04a', '#ffe08a', null, 0.04, 'stone', '#8a3a1a', '#ffb347'],
    blood: ['#c8203a', '#ff6a5a', null, 0.1, 'citrus', '#ffe0d0', '#d0283a'],
    grapefruit: ['#ff7a6a', '#ffb0a0', null, 0.11, 'citrus', '#fff0e0', '#ff7a6a'],
    cantaloupe: ['#ffa64d', '#ffc88a', '#c8a878', 0.1, 'melon', '#f6e6c0', '#ffa64d'],
    honeydew: ['#c8eaa0', '#e8f8d0', '#d8e8b0', 0.08, 'melon', '#f6f0d0', '#c8eaa0'],
    cranberry: ['#f8e0d8', '#fff4f0', null, 0.1, 'tiny', '#d8b070', '#c3102e'],
    gooseberry: ['#d8f0a0', '#eefad0', null, 0.06, 'tiny', '#8a9a5a', '#c8e890'],
    blackberry: ['#3a1f5c', '#6a4a8a', null, 0.03, 'drupe', null, '#4a1a6a'],
    pomelo: ['#ffd0c0', '#fff0e8', null, 0.16, 'citrus', '#fff6f0', '#ffd0c0'],
    gapple: ['#f6f8d0', '#fffff0', null, 0.06, 'apple', '#5a3214', '#e8f0b0'],
    yapple: ['#fff4c0', '#fffbe6', null, 0.06, 'apple', '#5a3214', '#f8eaa0'],
    quince: ['#fff4c8', '#fffbe8', null, 0.06, 'pear', '#5a3214', '#f6eaa8']
  };
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const tear = (g, x, y, a, l, w, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, -l); g.quadraticCurveTo(w, 0, 0, l * .6); g.quadraticCurveTo(-w, 0, 0, -l); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-w * .25, -l * .25, w * .2, l * .3, 0, 0, 7); g.fill(); g.restore(); };
  function make(F) {
    const row = K[F.k] || T[F.t] || T.apple;
    let [flesh, mid, rind, rw, pat, sc, juice] = row;
    flesh = flesh || F.l; mid = mid || '#ffffff'; juice = juice || F.c; sc = sc || F.d;
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); seed = 7 + F.k.length * 31;
    g.save(); g.beginPath(); g.arc(C, C, R, 0, 7); g.clip();
    // rind / skin, then the flesh with a moist lighter centre
    g.fillStyle = rind || F.c; g.fillRect(0, 0, S, S);
    const fr = R * (1 - rw), gr = g.createRadialGradient(C - fr * .15, C - fr * .15, fr * .05, C, C, fr);
    gr.addColorStop(0, mid); gr.addColorStop(.55, flesh); gr.addColorStop(1, flesh);
    g.fillStyle = gr; g.beginPath(); g.arc(C, C, fr, 0, 7); g.fill();
    // a thin pale line just inside the skin (pith / under-skin)
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = R * .025; g.beginPath(); g.arc(C, C, fr - R * .015, 0, 7); g.stroke();
    const P = {
      apple() { g.strokeStyle = 'rgba(190,150,80,.35)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2, b = a + Math.PI / 5; g.lineTo(C + Math.cos(a) * R * .34, C + Math.sin(a) * R * .34); g.lineTo(C + Math.cos(b) * R * .14, C + Math.sin(b) * R * .14); } g.stroke();
        for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; tear(g, C + Math.cos(a) * R * .2, C + Math.sin(a) * R * .2, a + Math.PI / 2, R * .1, R * .06, sc); } },
      pear() { g.fillStyle = 'rgba(230,210,150,.5)'; g.beginPath(); g.ellipse(C, C, R * .22, R * .3, 0, 0, 7); g.fill(); tear(g, C - R * .07, C, -.3, R * .1, R * .055, sc); tear(g, C + R * .07, C, .3, R * .1, R * .055, sc); },
      citrus() { const n = 10, fr2 = fr * .96; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.fillStyle = i % 2 ? flesh : shade(flesh, 10); g.beginPath(); g.moveTo(C, C); g.arc(C, C, fr2, a + .04, a + Math.PI * 2 / n - .04); g.closePath(); g.fill();
          for (let j = 0; j < 7; j++) { const aa = a + .12 + rnd() * (Math.PI * 2 / n - .24), rr = fr2 * (.25 + rnd() * .7); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(C + Math.cos(aa) * rr, C + Math.sin(aa) * rr, R * .05, R * .016, aa, 0, 7); g.fill(); } }
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = R * .025; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.cos(a) * fr2, C + Math.sin(a) * fr2); g.stroke(); }
        dot(g, C, C, R * .07, 'rgba(255,255,255,.85)'); if (F.k !== 'clem' && F.k !== 'kumquat') for (let i = 0; i < 3; i++) { const a = i * 2.2 + .5; tear(g, C + Math.cos(a) * R * .3, C + Math.sin(a) * R * .3, a, R * .07, R * .035, sc); } },
      banana() { g.strokeStyle = 'rgba(200,170,90,.35)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.cos(a) * R * .5, C + Math.sin(a) * R * .5); g.stroke(); } for (let i = 0; i < 9; i++) dot(g, C + (rnd() - .5) * R * .3, C + (rnd() - .5) * R * .3, R * .018, sc); },
      pit() { dot(g, C, C, R * .3, sc); dot(g, C - R * .07, C - R * .08, R * .1, 'rgba(255,255,255,.35)'); },
      stone() { const gg = g.createRadialGradient(C, C, R * .2, C, C, R * .62); gg.addColorStop(0, '#d0402a'); gg.addColorStop(1, 'rgba(208,64,42,0)'); g.fillStyle = gg; g.beginPath(); g.arc(C, C, R * .62, 0, 7); g.fill();
        g.fillStyle = sc; g.beginPath(); g.ellipse(C, C, R * .3, R * .4, .3, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(C, C, R * (.08 + i * .04), R * (.12 + i * .05), .3, 0, 7); g.stroke(); } },
      strawberry() { g.strokeStyle = 'rgba(255,240,240,.8)'; g.lineWidth = R * .03; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.cos(a) * fr * .8, C + Math.sin(a) * fr * .8); g.stroke(); }
        dot(g, C, C, R * .2, 'rgba(255,230,230,.9)'); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; dot(g, C + Math.cos(a) * fr * .93, C + Math.sin(a) * fr * .93, R * .025, sc); } },
      drupe() { for (let i = 0; i < 30; i++) { const a = rnd() * 7, rr = Math.sqrt(rnd()) * fr * .85; dot(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, R * .11, i % 2 ? shade(flesh, 12) : flesh); dot(g, C + Math.cos(a) * rr - 3, C + Math.sin(a) * rr - 3, R * .03, 'rgba(255,255,255,.4)'); } },
      tiny() { for (let i = 0; i < 14; i++) { const a = rnd() * 7, rr = Math.sqrt(rnd()) * fr * .5; tear(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, a, R * .04, R * .025, sc); } },
      grape() { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(C, C, R * .45, R * .55, 0, 0, 7); g.fill(); tear(g, C - R * .1, C, -.2, R * .12, R * .06, sc); tear(g, C + R * .1, C + R * .04, .3, R * .12, R * .06, sc); },
      pineapple() { dot(g, C, C, R * .2, '#fff6c8'); g.strokeStyle = 'rgba(200,150,40,.45)'; g.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.moveTo(C + Math.cos(a) * R * .22, C + Math.sin(a) * R * .22); g.lineTo(C + Math.cos(a) * fr, C + Math.sin(a) * fr); g.stroke(); } for (let i = 0; i < 14; i++) { const a = i / 14 * 7; dot(g, C + Math.cos(a) * fr * .92, C + Math.sin(a) * fr * .92, R * .035, '#8a5a0a'); } },
      mango() { g.fillStyle = sc; g.beginPath(); g.ellipse(C, C, R * .2, R * .5, .4, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,140,20,.6)'; g.lineWidth = 2; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.cos(i) * R * .7, C + Math.sin(i * 1.3) * R * .7); g.stroke(); } },
      coconut() { const gw = g.createRadialGradient(C, C, 0, C, C, fr * .7); gw.addColorStop(0, 'rgba(220,240,255,.95)'); gw.addColorStop(1, 'rgba(230,240,250,.6)'); g.fillStyle = gw; g.beginPath(); g.arc(C, C, fr * .68, 0, 7); g.fill(); },
      kiwi() { dot(g, C, C, R * .22, '#f4f8e0'); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + rnd() * .1, rr = R * (.3 + rnd() * .12); tear(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, a + Math.PI / 2, R * .04, R * .018, sc); }
        g.strokeStyle = 'rgba(230,250,200,.35)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; g.beginPath(); g.moveTo(C + Math.cos(a) * R * .24, C + Math.sin(a) * R * .24); g.lineTo(C + Math.cos(a) * fr * .95, C + Math.sin(a) * fr * .95); g.stroke(); } },
      watermelon() { g.strokeStyle = '#f4ffe8'; g.lineWidth = R * .06; g.beginPath(); g.arc(C, C, fr + R * .02, 0, 7); g.stroke(); for (let i = 0; i < 22; i++) { const a = rnd() * 7, rr = fr * (.3 + rnd() * .5); tear(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, a + Math.PI / 2, R * .055, R * .03, sc); } },
      melon() { g.fillStyle = shade(flesh, -8); g.beginPath(); g.arc(C, C, R * .32, 0, 7); g.fill(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, rr = R * (.12 + rnd() * .16); tear(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, a, R * .05, R * .025, sc); } },
      pomegranate() { for (let i = 0; i < 55; i++) { const a = rnd() * 7, rr = Math.sqrt(rnd()) * fr * .88; dot(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, R * .065, sc); dot(g, C + Math.cos(a) * rr - 2, C + Math.sin(a) * rr - 2, R * .02, 'rgba(255,255,255,.55)'); } },
      fig() { for (let i = 0; i < 70; i++) { const a = rnd() * 7, rr = Math.sqrt(rnd()) * fr * .75; dot(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, R * .02, sc); } g.strokeStyle = '#f8e6d0'; g.lineWidth = R * .08; g.beginPath(); g.arc(C, C, fr * .9, 0, 7); g.stroke(); },
      papaya() { g.fillStyle = 'rgba(255,200,140,.7)'; g.beginPath(); g.ellipse(C, C, R * .3, R * .42, 0, 0, 7); g.fill(); for (let i = 0; i < 40; i++) { const a = rnd() * 7, rr = Math.sqrt(rnd()) * R * .3; dot(g, C + Math.cos(a) * rr * .8, C + Math.sin(a) * rr * 1.1, R * .045, sc); } },
      passion() { g.strokeStyle = '#fff8f0'; g.lineWidth = R * .08; g.beginPath(); g.arc(C, C, fr + R * .03, 0, 7); g.stroke(); for (let i = 0; i < 40; i++) { const a = rnd() * 7, rr = Math.sqrt(rnd()) * fr * .85; dot(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, R * .07, 'rgba(255,230,120,.7)'); dot(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, R * .028, sc); } },
      dragon() { for (let i = 0; i < 160; i++) { const a = rnd() * 7, rr = Math.sqrt(rnd()) * fr * .92; dot(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, R * .015, sc); } },
      lychee() { g.fillStyle = sc; g.beginPath(); g.ellipse(C, C, R * .26, R * .34, .2, 0, 7); g.fill(); dot(g, C - R * .06, C - R * .1, R * .07, 'rgba(255,255,255,.3)'); },
      star() { g.strokeStyle = 'rgba(200,160,0,.5)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? R * .2 : R * .6; g.lineTo(C + Math.cos(a) * rr, C + Math.sin(a) * rr); } g.stroke(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; tear(g, C + Math.cos(a) * R * .32, C + Math.sin(a) * R * .32, a + Math.PI / 2, R * .06, R * .03, sc); } },
      persimmon() { g.strokeStyle = 'rgba(255,220,160,.7)'; g.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.cos(a) * R * .35, C + Math.sin(a) * R * .35); g.stroke(); } dot(g, C, C, R * .08, sc); },
      mangosteen() { const n = 6; g.strokeStyle = 'rgba(200,180,170,.8)'; g.lineWidth = 3; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.cos(a) * fr, C + Math.sin(a) * fr); g.stroke(); } },
      date() { g.fillStyle = sc; g.beginPath(); g.ellipse(C, C, R * .16, R * .45, .5, 0, 7); g.fill(); },
      guava() { g.fillStyle = shade(flesh, 14); g.beginPath(); g.arc(C, C, R * .45, 0, 7); g.fill(); for (let i = 0; i < 40; i++) { const a = rnd() * 7, rr = Math.sqrt(rnd()) * R * .42; dot(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, R * .03, sc); } },
      durian() { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.fillStyle = i % 2 ? flesh : shade(flesh, 8); g.beginPath(); g.ellipse(C + Math.cos(a) * fr * .45, C + Math.sin(a) * fr * .45, R * .26, R * .18, a, 0, 7); g.fill(); } },
      jackfruit() { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; g.fillStyle = shade(flesh, i % 2 ? 0 : 10); g.beginPath(); g.ellipse(C + Math.cos(a) * fr * .55, C + Math.sin(a) * fr * .55, R * .2, R * .12, a, 0, 7); g.fill(); dot(g, C + Math.cos(a) * fr * .55, C + Math.sin(a) * fr * .55, R * .05, '#f0e0b0'); } },
      kiwano() { for (let i = 0; i < 30; i++) { const a = rnd() * 7, rr = Math.sqrt(rnd()) * fr * .85; dot(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, R * .075, 'rgba(190,240,140,.8)'); tear(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, a, R * .045, R * .022, sc); } },
      custard() { for (let i = 0; i < 12; i++) { const a = rnd() * 7, rr = Math.sqrt(rnd()) * fr * .7; tear(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, a, R * .07, R * .035, sc); } }
    };
    (P[pat] || P.apple)();
    // a wet shine across the cut face
    const sh = g.createLinearGradient(C - R, C - R, C + R, C + R); sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.08)');
    g.fillStyle = sh; g.fillRect(0, 0, S, S);
    g.restore();
    return { img: cv, juice };
  }
  function shade(hex, p) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; const f = (v) => Math.max(0, Math.min(255, Math.round(v + (p > 0 ? (255 - v) : v) * p / 100))); return '#' + ((1 << 24) | (f(r) << 16) | (f(gg) << 8) | f(b)).toString(16).slice(1); }
  const cache = {};
  window.FRUITINSIDE = (F) => cache[F.k] || (cache[F.k] = make(F));
})();

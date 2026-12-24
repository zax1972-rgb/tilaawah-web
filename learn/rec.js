/* SchoolTilaawah · Arabic recording studio (Ustaadh Ishaaq only).
   Every Arabic word and sentence of a topic, one after another: tap, say it, and it is trimmed, cleaned and saved.
   Recordings are saved in the database (rec/<name>) and copied to the website as audio/<name>.mp3 every hour,
   where they replace the computer voice for every pupil. <name> is the same one the lessons use to play a text. */
(async function () {
  if (!window.RecClean) { const sc = document.createElement('script'); sc.src = '../rec-clean.js'; document.head.appendChild(sc); }
  const OWNER = '35209b923b4499c0320b19288d6b34ab1df14a526d4a98adde84f1dd2d9f0667';   // his teacher sign-in, hashed
  const FB = { key: 'AIzaSyACA9-sHeoHBYZDbCh-N-KBWXtj0RQECxg', fs: 'https://firestore.googleapis.com/v1/projects/quraan-school/databases/(default)/documents', tok: 'https://securetoken.googleapis.com/v1/token' };
  const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const hex = async (alg, t) => [...new Uint8Array(await crypto.subtle.digest(alg, new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  // his sign-in: made in the app's Teacher page, or in Fruitful Deeds on this device
  const inApp = () => (J('qr.fbS', {}) || {}).tch, inFd = () => J('fd.tilaawah', null); let mine = null;
  if (crypto.subtle) for (const g of [inApp, inFd]) { const s = g(); if (!mine && s && s.email && s.rt && (await hex('SHA-256', String(s.email).trim().toLowerCase())) === OWNER) mine = g; }
  if (!mine) return;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const AR = /[\u0600-\u06FF]/, LAT = /[A-Za-z]/;
  const clean = (t) => String(t).replace(/[….]+/g, ' ').trim();
  const name = async (t) => (await hex('SHA-1', clean(t))).slice(0, 12);

  // ---------- sign-in token, saving ----------
  async function token() {
    const s = mine(); if (!s) throw new Error('Sign in as a teacher first.');
    if (Date.now() < (s.exp || 0)) return s.id;
    const r = await fetch(`${FB.tok}?key=${FB.key}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.rt) });
    const j = await r.json(); if (!r.ok) throw new Error('Please sign in again in the Teacher page.');
    Object.assign(s, { id: j.id_token, rt: j.refresh_token, exp: Date.now() + ((+j.expires_in || 3600) - 120) * 1000 });
    if (mine === inApp) { const all = J('qr.fbS', {}); all.tch = s; localStorage.setItem('qr.fbS', JSON.stringify(all)); } else localStorage.setItem('fd.tilaawah', JSON.stringify(s));
    return s.id;
  }
  async function fs(method, path, body, q = '') {
    const r = await fetch(`${FB.fs}${path}${q}`, { method, headers: { Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(r.status === 403 ? 'Not allowed yet — publish the latest database rules (firestore.rules) in Firebase.' : (j.error && j.error.message) || 'Could not save'); e.code = r.status; throw e; }
    return j;
  }
  // which texts already have his recording: rec index doc, one field per topic
  let DONE = new Set();
  async function loadDone() {
    try { const d = await fs('GET', '/recidx/all'); const m = ((d.fields || {}).m || {}).mapValue || {};
      DONE = new Set(Object.values(m.fields || {}).flatMap((v) => (v.stringValue || '').split(',').filter(Boolean))); } catch (e) { if (e.code !== 404) throw e; }
  }

  // ---------- the topics and their texts ----------
  const DATA = await (await fetch('arabic.json', { cache: 'no-cache' })).json();
  async function textsOf(L) {
    const seen = new Set(), out = [];
    const add = async (t, en) => { if (typeof t !== 'string' || !AR.test(t) || LAT.test(t)) return; const c = clean(t); if (!c) return; const h = await name(c); if (seen.has(h)) return; seen.add(h); out.push({ t: c, en: en || '', h }); };
    for (const [w, en] of L.words || []) await add(w, en);
    for (const [s, en] of L.sent || []) await add(s, en);
    const walk = async (x) => { if (typeof x === 'string') return add(x); if (Array.isArray(x)) { for (const i of x) await walk(i); return; } if (x && typeof x === 'object') for (const v of Object.values(x)) await walk(v); };
    if (L.ar) await add(L.ar, L.title);
    for (const k of Object.keys(L)) if (!['id', 'year', 'n', 'unit', 'title', 'can', 'words', 'sent', 'ar'].includes(k)) await walk(L[k]);
    return out;
  }

  // ---------- sound: record, trim, clean, WAV ----------
  let STREAM = null;
  async function mic() {
    if (STREAM && STREAM.active) return STREAM;
    STREAM = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: false } });
    return STREAM;
  }
  // records until he has spoken and then been quiet for a moment (or he taps again); returns the sound
  function capture(onLevel, stopBtn, ac) {
    return new Promise(async (ok, no) => {
      try {
        const st = await mic(); if (ac.state === 'suspended') await ac.resume().catch(() => {});
        const src = ac.createMediaStreamSource(st), an = ac.createAnalyser();
        an.fftSize = 1024; src.connect(an); const buf = new Float32Array(an.fftSize);
        const mr = new MediaRecorder(st), parts = []; mr.ondataavailable = (e) => e.data.size && parts.push(e.data);
        let floor = 0, nF = 0, spoke = false, quietSince = 0, t0 = Date.now(), done = false;
        const finish = () => { if (done) return; done = true; clearInterval(iv); try { mr.stop(); } catch (e) {} };
        mr.onstop = () => { ac.close(); ok(new Blob(parts, { type: mr.mimeType || 'audio/webm' })); };
        mr.start(100); stopBtn.onclick = finish;
        const iv = setInterval(() => {
          an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const rms = Math.sqrt(s / buf.length); onLevel(rms);
          const el = Date.now() - t0;
          if (el < 300) { floor += rms; nF++; return; }
          const fl = Math.max(0.004, (floor / (nF || 1)) * 2.5);
          if (rms > fl * 2.2) { spoke = true; quietSince = 0; } else if (spoke) { quietSince = quietSince || Date.now(); if (Date.now() - quietSince > 1100) finish(); }
          if (el > 15000) finish();
        }, 50);
      } catch (e) { no(e); }
    });
  }
  async function cleanUp(blob) {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const raw = await ac.decodeAudioData(await blob.arrayBuffer()); ac.close();
    const SR = 24000, off = new OfflineAudioContext(1, Math.ceil(raw.duration * SR), SR), src = off.createBufferSource(); src.buffer = raw;
    const hp = off.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 75; src.connect(hp); hp.connect(off.destination); src.start();
    let x = (await off.startRendering()).getChannelData(0);
    if (window.RecClean) x = RecClean(x, SR);   // background sound and hiss out, voice a little clearer
    // trim: 10 ms frames, keep from a little before the first speech to a little after the last
    const F = SR / 100, n = Math.floor(x.length / F), e = new Float32Array(n); let pk = 0;
    for (let i = 0; i < n; i++) { let s = 0; for (let j = i * F; j < (i + 1) * F; j++) s += x[j] * x[j]; e[i] = Math.sqrt(s / F); pk = Math.max(pk, e[i]); }
    const sorted = [...e].sort((a, b) => a - b), noise = sorted[Math.floor(n * 0.1)] || 0, th = Math.max(pk * 0.05, noise * 3);
    let a = 0, b = n - 1; while (a < n && e[a] < th) a++; while (b > a && e[b] < th) b--;
    if (b - a < 8) throw new Error('Nothing heard — try again a little louder.');
    return padTrim(x, e, a, b, noise, SR);
  }
  // cut the quiet before and after: walk back from the first loud part to where the voice really starts (soft letters such as hamza),
  // keep a little breath each side, and put 0.3 s of true silence at the start so the first sound is not lost when playback starts late
  function padTrim(x, e, a, b, noise, SR) {
    const F = SR / 100, soft = Math.max(noise * 1.6, 1e-5);
    let a2 = a; while (a2 > 0 && a - a2 < 30 && e[a2 - 1] > soft) a2--;
    let b2 = b; while (b2 < e.length - 1 && b2 - b < 40 && e[b2 + 1] > soft) b2++;
    const s0 = Math.max(0, (a2 - 6) * F), s1 = Math.min(x.length, (b2 + 15) * F), v = x.slice(s0, s1), lead = Math.round(SR * 0.3);
    let m = 0; for (const q of v) m = Math.max(m, Math.abs(q)); const g = m ? 0.89 / m : 1, fi = Math.min(v.length >> 2, Math.round(SR * 0.04)), fo = Math.min(v.length >> 2, Math.round(SR * 0.08));
    const y = new Float32Array(lead + v.length);
    for (let i = 0; i < v.length; i++) { let q = v[i] * g; if (i < fi) q *= i / fi; if (i > v.length - fo) q *= (v.length - i) / fo; y[lead + i] = q; }
    return y;
  }
  function wav(y, SR = 24000) {
    const b = new ArrayBuffer(44 + y.length * 2), d = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); d.setUint32(4, 36 + y.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, SR, true); d.setUint32(28, SR * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, y.length * 2, true);
    for (let i = 0; i < y.length; i++) d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, y[i])) * 32767, true);
    return new Uint8Array(b);
  }
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };

  // ---------- the studio ----------
  const css = document.createElement('style');
  css.textContent = `#recBtn{border:0;background:#fff;color:#c2185b;border-radius:999px;padding:6px 12px;font:800 15px inherit;cursor:pointer;margin-left:auto}
  #rec{position:fixed;inset:0;z-index:90;background:#f7f2ff;display:none;flex-direction:column;font-family:inherit}#rec.on{display:flex}
  #rec .rt{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(120deg,#7c4dff,#e91e8c);color:#fff}#rec .rt h2{margin:0;font-size:20px;flex:1}
  #rec .rt button{border:0;background:#fff3;color:#fff;border-radius:12px;padding:8px 12px;font:700 15px inherit;cursor:pointer}
  #rec .rb{flex:1;overflow:auto;padding:14px;max-width:900px;width:100%;margin:0 auto;box-sizing:border-box}
  #rec .r-yt{display:flex;gap:6px;margin-bottom:10px}#rec .r-yt button{border:0;border-radius:999px;padding:8px 14px;font:700 14px inherit;background:#fff;cursor:pointer}#rec .r-yt button.on{background:#7c4dff;color:#fff}
  #rec .r-tl{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
  #rec .r-tp{border:0;border-radius:16px;background:#fff;padding:12px;text-align:left;cursor:pointer;font:inherit;box-shadow:0 2px 6px #0001}
  #rec .r-tp b{display:block;font-size:15px}#rec .r-tp small{opacity:.7}#rec .r-tp i{display:block;height:6px;border-radius:9px;background:#eee;margin-top:8px;overflow:hidden}#rec .r-tp i span{display:block;height:100%;background:#2e9d5b}
  #rec .r-tp.r-full{background:#e6f7ec}
  #rec .r-card{background:#fff;border-radius:22px;padding:22px;text-align:center;box-shadow:0 4px 14px #0001}
  #rec .r-pos{margin-bottom:16px}#rec .r-big{font-family:Amiri,'Traditional Arabic',serif;font-size:min(13vw,64px);direction:rtl;line-height:1.9;margin:4px 0 0;padding-top:.35em}
  #rec .r-en{font-size:17px;opacity:.75}#rec .r-pos{font-size:14px;opacity:.7;margin-bottom:6px}
  #rec .r-ctl{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px}
  #rec .r-ctl button{border:0;border-radius:999px;padding:14px 22px;font:800 18px inherit;cursor:pointer;background:#eee}
  #rec .r-ctl .r-go{background:#e53935;color:#fff;min-width:170px}#rec .r-ctl .r-go.r-live{animation:rp 1s infinite}#rec .r-ctl .r-keep{background:#2e9d5b;color:#fff}
  @keyframes rp{50%{box-shadow:0 0 0 12px #e5393533}}
  #rec .r-lv{height:10px;border-radius:9px;background:#eee;overflow:hidden;margin:14px auto 0;max-width:360px}#rec .r-lv i{display:block;height:100%;width:0;background:#2e9d5b;transition:width .05s}
  #rec .r-msg{min-height:22px;margin-top:10px;font-weight:700}#rec .r-msg.err{color:#c62828}
  #rec .r-dots{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:16px}#rec .r-dots button{width:22px;height:22px;border-radius:50%;border:0;background:#ddd;cursor:pointer;font-size:10px}
  #rec .r-dots .d{background:#2e9d5b}#rec .r-dots .c{outline:3px solid #7c4dff}
  #rec .r-tip{font-size:14px;opacity:.75;line-height:1.5;margin:6px 0 14px}`;
  document.head.appendChild(css);
  const ov = document.createElement('div'); ov.id = 'rec'; document.body.appendChild(ov);
  const hb = document.createElement('button'); hb.id = 'recBtn'; hb.textContent = '🎙 Record'; hb.title = 'Recording studio (only you see this)';
  const pts = document.querySelector('header .pts'); (pts ? pts.parentNode.insertBefore(hb, pts) : document.querySelector('header').appendChild(hb));

  let YEAR = 3;
  const counts = {};
  async function topics() {
    ov.innerHTML = `<div class="rt"><h2>🎙 Recording studio</h2><button id="rX">Close</button></div><div class="rb"><p class="r-tip">Choose a topic. Each word and sentence comes up one at a time: tap <b>Record</b>, say it, and stop talking — it stops by itself. When every word and sentence of a topic is recorded, pupils hear your voice in that topic within about 10 minutes (a topic is never half your voice and half the computer's). Only you can see this.</p><div class="r-msg" id="rM">Loading…</div><div class="r-yt"></div><div class="r-tl"></div></div>`;
    ov.querySelector('#rX').onclick = () => ov.classList.remove('on');
    try { await loadDone(); ov.querySelector('#rM').textContent = ''; } catch (e) { ov.querySelector('#rM').textContent = e.message; ov.querySelector('#rM').className = 'r-msg err'; }
    const years = [...new Set(DATA.map((L) => L.year))].sort();
    const draw = async () => {
      ov.querySelector('.r-yt').innerHTML = years.map((y) => `<button data-y="${y}" class="${y === YEAR ? 'on' : ''}">Year ${y}</button>`).join('');
      const Ls = DATA.filter((L) => L.year === YEAR), rows = [];
      for (const L of Ls) { const T = counts[L.id] || (counts[L.id] = await textsOf(L)), d = T.filter((x) => DONE.has(x.h)).length;
        rows.push(`<button class="r-tp${d === T.length ? ' r-full' : ''}" data-id="${L.id}"><b>${L.n}. ${esc(L.title)}</b><small>${d} of ${T.length} recorded</small><i><span style="width:${Math.round(d / T.length * 100)}%"></span></i></button>`); }
      ov.querySelector('.r-tl').innerHTML = rows.join('');
    };
    ov.querySelector('.r-yt').onclick = (e) => { const b = e.target.closest('[data-y]'); if (b) { YEAR = +b.dataset.y; draw(); } };
    ov.querySelector('.r-tl').onclick = (e) => { const b = e.target.closest('[data-id]'); if (b) studio(DATA.find((L) => L.id === b.dataset.id)); };
    await draw();
  }

  async function studio(L) {
    const T = counts[L.id] || (counts[L.id] = await textsOf(L));
    let i = Math.max(0, T.findIndex((x) => !DONE.has(x.h))); if (i < 0) i = 0;
    let take = null, AUD = null;   // the recording just made, not yet saved
    ov.innerHTML = `<div class="rt"><button id="rB">◀ Topics</button><h2>Year ${L.year} · ${L.n}. ${esc(L.title)}</h2></div><div class="rb"><div class="r-card"><div class="r-pos"></div><div class="r-big"></div><div class="r-en"></div>
      <div class="r-lv"><i></i></div><div class="r-ctl"><button class="r-go">🎙 Record</button><button class="r-play" hidden>▶ Listen</button><button class="r-keep" hidden>✓ Keep</button></div>
      <div class="r-ctl"><button class="r-prev">◀ Back</button><button class="r-now">🔊 What pupils hear now</button><button class="r-next">Skip ▶</button></div><div class="r-msg"></div></div><div class="r-dots"></div></div>`;
    const $ = (s) => ov.querySelector(s), msg = (t, err) => { $('.r-msg').textContent = t; $('.r-msg').className = 'r-msg' + (err ? ' err' : ''); };
    const play = (src) => { if (AUD) AUD.pause(); AUD = new Audio(src); AUD.play().catch(() => {}); };
    const show = () => {
      const x = T[i]; take = null; $('.r-play').hidden = $('.r-keep').hidden = true; $('.r-go').textContent = '🎙 Record';
      $('.r-pos').textContent = `${i + 1} of ${T.length}${DONE.has(x.h) ? ' · ✓ recorded' : ''}`; $('.r-big').textContent = x.t; $('.r-en').textContent = x.en;
      $('.r-dots').innerHTML = T.map((y, k) => `<button data-k="${k}" class="${DONE.has(y.h) ? 'd' : ''}${k === i ? ' c' : ''}" title="${esc(y.t)}"></button>`).join(''); msg('');
    };
    const go = async () => {
      const b = $('.r-go'); if (b.classList.contains('r-live')) return;
      const ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume().catch(() => {});   // started straight from the tap, or the browser keeps it asleep
      b.classList.add('r-live'); b.textContent = '■ Stop'; msg('Listening… say it, then stop talking.');
      try {
        const blob = await capture((r) => { $('.r-lv i').style.width = Math.min(100, Math.sqrt(r) * 260) + '%'; }, b, ac);
        b.classList.remove('r-live'); b.textContent = '🎙 Record again'; $('.r-lv i').style.width = '0';
        const y = await cleanUp(blob); take = wav(y); msg(`${(y.length / 24000).toFixed(1)} seconds — listen, then Keep or record again.`);
        $('.r-play').hidden = $('.r-keep').hidden = false; play(URL.createObjectURL(new Blob([take], { type: 'audio/wav' })));
      } catch (e) { b.classList.remove('r-live'); b.textContent = '🎙 Record'; msg(e.name === 'NotAllowedError' ? 'Allow the microphone for this page, then try again.' : e.message, 1); }
      b.onclick = go;
    };
    $('.r-go').onclick = go;
    $('.r-play').onclick = () => take && play(URL.createObjectURL(new Blob([take], { type: 'audio/wav' })));
    $('.r-keep').onclick = async () => {
      if (!take) return; const x = T[i], kb = $('.r-keep'); kb.disabled = true; msg('Saving…');
      try {
        await fs('PATCH', `/rec/${x.h}`, { fields: { a: { stringValue: b64(take) }, x: { stringValue: x.t }, tp: { stringValue: L.id }, t: { integerValue: String(Date.now()) } } });
        DONE.add(x.h); const mine = T.filter((y) => DONE.has(y.h)).map((y) => y.h).join(','), f = L.id.replace(/[^A-Za-z0-9_]/g, '_');
        await fs('PATCH', '/recidx/all', { fields: { m: { mapValue: { fields: { [f]: { stringValue: mine } } } } } }, `?updateMask.fieldPaths=m.${f}`);
        kb.disabled = false; if (i < T.length - 1) { i++; show(); msg('Saved ✓'); } else { show(); msg(T.every((y) => DONE.has(y.h)) ? 'Saved ✓ — this topic is complete. Pupils will hear your voice in it within about 10 minutes.' : `Saved ✓ — that was the last one, but ${T.filter((y) => !DONE.has(y.h)).length} earlier ones still need recording (grey dots). The topic goes live once they are all done.`); }
      } catch (e) { kb.disabled = false; msg(e.message, 1); }
    };
    $('.r-now').onclick = () => play('audio/' + T[i].h + '.mp3?n=' + Date.now());
    $('.r-prev').onclick = () => { if (i > 0) { i--; show(); } };
    $('.r-next').onclick = () => { if (i < T.length - 1) { i++; show(); } };
    $('.r-dots').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { i = +b.dataset.k; show(); } };
    $('#rB').onclick = () => { if (AUD) AUD.pause(); topics(); };
    show();
  }
  const open = (id) => { const L = id && DATA.find((x) => x.id === id); ov.classList.add('on'); if (!L) return topics(); YEAR = L.year; loadDone().catch(() => {}).then(() => studio(L)); };
  hb.onclick = () => open(window.learnTopic ? window.learnTopic() : '');   // the topic on the screen, or the list of topics
  { const m = /^#record(?:=(.+))?$/.exec(location.hash); if (m) open(m[1] && decodeURIComponent(m[1])); }   // opened from the recordings page or the Super admin page
  // keyboard: space records, Enter keeps, arrows move
  addEventListener('keydown', (e) => { if (!ov.classList.contains('on') || !ov.querySelector('.r-go') || /input|textarea/i.test(e.target.tagName)) return;
    const k = { ' ': '.r-go', Enter: '.r-keep:not([hidden])', ArrowRight: '.r-prev', ArrowLeft: '.r-next' }[e.key]; const b = k && ov.querySelector(k); if (b) { e.preventDefault(); b.click(); } });
})();

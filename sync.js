// Sync across my devices (every version: Tilaawah - Quran Codex, My Quraan, the school app, iPhone, Windows, Linux).
// Signing in with an email and password keeps settings and recitation data the same on every device.
// It uses its own Firebase project, separate from the school's classes. Not signed in = nothing leaves the device.
(function () {
  const SY = { apiKey: 'AIzaSyCSl5UEYbiJUPJgZsuQQuPPSeO2SwfJcDQ', projectId: 'quran-hub-sync', auth: 'https://identitytoolkit.googleapis.com/v1', tok: 'https://securetoken.googleapis.com/v1', fs: 'https://firestore.googleapis.com/v1' };
  try { const t = localStorage.getItem('qrsync.test'); if (t) Object.assign(SY, JSON.parse(t)); } catch (e) {}
  const school = document.body.classList.contains('school');
  const boot = () => import('./app.js');
  if (!SY.apiKey || !SY.projectId) { const b = document.getElementById('syncBox'); if (b) b.hidden = true; boot(); return; }

  // what is kept per device rather than synced
  const LOCAL = new Set(['fbS', 'cls', 'tchName', 'fbTest', 'init', 'gpuBad', 'oneCore', 'modelOnce', 'scanFirst', 'imports', 'rtimer', 'ptab', 'ptabM', 'tfSz', 'tjSz', 'page', 'ptr', 'voice', 'lgCache', 'tchIn', 'tchSch', 'clsAt', 'tchSig', 'pl']);   // (the school's own sign-in and caches stay on each device)
  const synced = (k) => k.startsWith('qr.') && !LOCAL.has(k.slice(3));
  const M = (() => { try { return JSON.parse(localStorage.getItem('qrsync') || '{}'); } catch (e) { return {}; } })();
  M.t = M.t || {}; M.p = M.p || {};
  const saveM = () => { try { localStorage.setItem('qrsync', JSON.stringify(M)); } catch (e) {} };
  const J = (s, d) => { try { return s == null ? d : JSON.parse(s); } catch (e) { return d; } };

  // every change the app saves is stamped, so only newer data is sent or taken
  const rawSet = Storage.prototype.setItem, rawRemove = Storage.prototype.removeItem; let applying = false;
  // a pupil using a shared device (the school app's brother/sister swap) never syncs into the grown-up's account
  const kidNow = () => school && (J(localStorage.getItem('qr.opt'), {}) || {}).role === 'student';
  if (!M.dev) { M.dev = Math.random().toString(36).slice(2, 10); saveM(); }   // this device, for its own share of each day's reading
  Storage.prototype.setItem = function (k, v) { if (window.__qrSwap) return rawSet.call(this, k, v);   // a different person's things being put back: not new reading
    if (k === 'qr.log' && this === localStorage && !applying && !kidNow()) { try { const o = localStorage.getItem(k); ownCount(o, v); v = ownStamp(o, v); } catch (e) {} } rawSet.call(this, k, v); if (this === localStorage && !applying && synced(k) && !kidNow()) { M.t[k.slice(3)] = Date.now(); saveM(); soon(); } };
  Storage.prototype.removeItem = function (k) { rawRemove.call(this, k); if (window.__qrSwap) return; if (this === localStorage && !applying && synced(k)) { M.t[k.slice(3)] = Date.now(); saveM(); soon(); } };

  async function post(url, body, form) {
    let r; try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? body : JSON.stringify(body) }); }
    catch (e) { throw new Error('Could not connect — check the internet.'); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(err(j)); return j;
  }
  function err(j) {
    const m = String((j && j.error && j.error.message) || 'Could not connect — check the internet.'), c = m.split(/[ :]/)[0];
    return ({ EMAIL_EXISTS: 'That email already has an account — sign in instead.', EMAIL_NOT_FOUND: 'No account with that email.', INVALID_PASSWORD: 'Wrong password.', INVALID_LOGIN_CREDENTIALS: 'Wrong email or password.',
      WEAK_PASSWORD: 'Use a password of at least 6 characters.', INVALID_EMAIL: 'That email address is not valid.', MISSING_PASSWORD: 'Type a password.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries — wait a little and try again.',
      TOKEN_EXPIRED: 'Please sign in again.', INVALID_REFRESH_TOKEN: 'Please sign in again.', USER_DISABLED: 'This account has been switched off.', CONFIGURATION_NOT_FOUND: 'Sign-in is not switched on in Firebase yet (Authentication → Get started → Email/Password).' })[c] || m;
  }
  function keep(j) { M.s = Object.assign(M.s || {}, { uid: j.localId || j.user_id, rt: j.refreshToken || j.refresh_token, id: j.idToken || j.id_token, exp: Date.now() + ((+(j.expiresIn || j.expires_in) || 3600) - 120) * 1000 }); if (j.email) M.s.email = j.email; saveM(); }
  async function tok() {
    if (!M.s) throw new Error('Please sign in.');
    if (Date.now() > M.s.exp) { try { keep(await post(`${SY.tok}/token?key=${SY.apiKey}`, 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(M.s.rt), 1)); } catch (e) { if (/sign in again|switched off/i.test(e.message)) { delete M.s; saveM(); render(); } throw e; } }
    return M.s;
  }
  const base = () => `${SY.fs}/projects/${SY.projectId}/databases/(default)/documents/users/${M.s.uid}/k`;
  async function req(method, url, body) {
    const s = await tok(), b = body ? JSON.stringify(body) : undefined;
    const r = await fetch(url, { method, headers: { Authorization: 'Bearer ' + s.id, 'Content-Type': 'application/json' }, body: b, keepalive: !b || b.length < 60000 });
    const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(r.status === 403 ? 'Not allowed.' : err(j)); e.code = r.status; throw e; } return j;
  }

  // the recitation log is stored a month per document; these keys are combined from both sides instead of replaced
  const parts = (k, s) => { if (k !== 'log') return [[k, s]]; const L = J(s, {}), by = {}; for (const d in L) (by[d.slice(0, 7)] = by[d.slice(0, 7)] || {})[d] = L[d]; return Object.entries(by).map(([m, o]) => ['log~' + m, JSON.stringify(o)]); };
  const uniq = (a, b) => [...new Set([...(a || []), ...(b || [])])];
  // A day's reading is added up across devices: each device keeps a count of its own reading (M.own, counted as the app saves it)
  // and sends it as its share (ds), so reading on the phone and then on the laptop the same day gives the total of both
  // (it used to keep only the bigger of the two)
  const LF = ['t', 'qd', 'br', 'qg', 'ar', 'is'];
  function logDay(d, x, y) {
    const o = { ...x, ...y, v: uniq(x.v, y.v) }; if (x.mn || y.mn) o.mn = uniq(x.mn, y.mn).sort((p, q) => p - q);
    const ds = {}, own = (M.own || {})[d] || {};
    for (const S of [x.ds || {}, y.ds || {}]) for (const dv in S) { const a = ds[dv] || (ds[dv] = {}); for (const f of LF) a[f] = Math.max(a[f] || 0, (S[dv] || {})[f] || 0); }
    if (Object.keys(own).length) { const a = ds[M.dev] || (ds[M.dev] = {}); for (const f of LF) a[f] = Math.max(a[f] || 0, own[f] || 0); }
    // reading from before shares were kept (or from a device not updated yet) is kept as one 'old' share: the bigger of the two sides
    const left = (e, f) => { let n = e[f] || 0; for (const dv in (e.ds || {})) n -= (e.ds[dv] || {})[f] || 0; return n; };   // a side's reading not in any share
    { const a = ds.old || (ds.old = {}); for (const f of LF) a[f] = Math.max(a[f] || 0, left(x, f), left(y, f)); }
    for (const dv in ds) { for (const f of LF) if (!(ds[dv][f] > 0)) delete ds[dv][f]; if (!Object.keys(ds[dv]).length) delete ds[dv]; }
    for (const f of LF) { let n = 0; for (const dv in ds) n += ds[dv][f] || 0; if (n) o[f] = n; else delete o[f]; }
    if (Object.keys(ds).length) o.ds = ds; else delete o.ds;
    return o;
  }
  function ownStamp(oldS, newS) {   // this device's share written on each day it read (other devices' shares already here are kept)
    const a = J(oldS, {}) || {}, b = J(newS, null); if (!b || typeof b !== 'object') return newS;
    for (const d in M.own || {}) { const e = b[d]; if (!e) continue; e.ds = { ...((a[d] || {}).ds || {}), ...(e.ds || {}), [M.dev]: { ...M.own[d] } };
      for (const f of LF) { let n = 0; for (const dv in e.ds) n += (e.ds[dv] || {})[f] || 0; if (n > (e[f] || 0)) e[f] = n; } }   // the day's total never drops below all the devices' shares
    return JSON.stringify(b);
  }
  function ownCount(oldS, newS) {   // this device's own new reading, day by day
    if (oldS == null && Object.keys(J(newS, {}) || {}).length > 1) return;   // a whole log put back (a brother or sister swap): nothing new was read
    const a = J(oldS, {}) || {}, b = J(newS, {}) || {}, ow = M.own || (M.own = {});
    for (const d in b) { const x = a[d] || {}, y = b[d] || {}; for (const f of LF) { const n = (y[f] || 0) - (x[f] || 0); if (n > 0 && n < 4 * 3600) (ow[d] || (ow[d] = {}))[f] = (ow[d][f] || 0) + n; } }
    const ks = Object.keys(ow).sort(); while (ks.length > 70) delete ow[ks.shift()];
  }
  function merge(k, mine, theirs) {
    const a = J(mine, null), b = J(theirs, null); if (a == null) return theirs; if (b == null) return mine;
    if (k === 'log') { const o = { ...a }; for (const d in b) { const x = o[d], y = b[d]; o[d] = !x ? y : logDay(d, x, y); } return JSON.stringify(o); }
    if (k === 'mem' && Array.isArray(a) && Array.isArray(b)) return JSON.stringify(uniq(a, b).sort((x, y) => x - y));
    if (k === 'memMon') { const o = { ...a }; for (const m in b) o[m] = Math.max(o[m] || 0, b[m] || 0); return JSON.stringify(o); }
    if (k === 'rvPlan' && b && typeof b === 'object') {
      // the plan itself (order, days, start…): the one edited last wins, whichever device it came from; progress is added together
      const o = (b.pt || 0) >= (a.pt || 0) ? { ...b } : { ...a };
      for (const f of ['done', 'heard', 'looks']) { const x = a[f] || {}, y = b[f] || {}, m = { ...x };
        for (const d in y) m[d] = Array.isArray(m[d]) && Array.isArray(y[d]) ? uniq(m[d], y[d]) : typeof m[d] === 'number' && typeof y[d] === 'number' ? Math.max(m[d], y[d]) : (m[d] || y[d]);
        if (Object.keys(m).length) o[f] = m; }
      o.log = { ...(a.log || {}) }; for (const d in (b.log || {})) { const x = o.log[d], y = b.log[d]; o.log[d] = !x || (y.n || 0) >= (x.n || 0) ? y : x; } o.mAuto = uniq(a.mAuto, b.mAuto).sort((x, y) => x - y); return JSON.stringify(o); }
    if (k === 'opt' && a && b) return JSON.stringify({ ...b, mushaf: a.mushaf });   // each device keeps its own mushaf choice (the scan is only in My Quraan)
    return theirs;
  }
  const hash = (s) => { if (s == null) return 'null'; let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return s.length + ':' + h; };
  const MERGED = new Set(['log', 'mem', 'memMon', 'rvPlan']);

  let busy = false, T = 0;
  function soon() { if (!M.s || T) return; const wait = Math.max(20000, (M.last || 0) + 300000 - Date.now()); T = setTimeout(() => { T = 0; push().catch(() => {}); }, wait); }   // at most every 5 minutes while in use
  // To keep within Firestore's free daily reads, a small index document (_i) lists when each item last changed:
  // a check reads that one document, then only the items that changed. A full read happens at most once a day
  // (and when the index is missing), so changes from older versions of the app are still picked up.
  const IDX = () => `${base()}/_i`;
  const fp = (id) => 'updateMask.fieldPaths=' + encodeURIComponent('t.`' + id.replace(/[`\\]/g, '\\$&') + '`');
  async function getIdx() { try { const d = await req('GET', IDX()); const f = (d.fields && d.fields.t && d.fields.t.mapValue && d.fields.t.mapValue.fields) || {}; const o = {}; for (const k in f) o[k] = +f[k].integerValue || 0; return o; } catch (e) { if (e.code === 404) return null; throw e; } }
  async function putIdx(o) { const ids = Object.keys(o); if (!ids.length) return; const fields = {}; for (const id of ids) fields[id] = { integerValue: String(o[id]) };
    await req('PATCH', IDX() + '?' + ids.map(fp).join('&'), { fields: { t: { mapValue: { fields } } } }); }
  async function pull(only) {
    if (kidNow()) { pull.got = []; return false; }
    let out = []; M.r = M.r || {};
    const idx = (M.full && Date.now() - M.full < 864e5) ? await getIdx() : null;
    if (idx) {
      const want = Object.keys(idx).filter((id) => idx[id] > (M.r[id] || 0) && !LOCAL.has(id.split('~')[0]) && (!only || only.includes(id.split('~')[0])));
      for (let i = 0; i < want.length; i += 100) {
        const r = await req('POST', `${SY.fs}/projects/${SY.projectId}/databases/(default)/documents:batchGet`, { documents: want.slice(i, i + 100).map((id) => `projects/${SY.projectId}/databases/(default)/documents/users/${M.s.uid}/k/${id}`) });
        for (const x of (Array.isArray(r) ? r : [])) if (x.found) out.push(x.found);
      }
    } else {
      let pt = '';
      do { const j = await req('GET', base() + '?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : '')); out.push(...(j.documents || [])); pt = j.nextPageToken; } while (pt);
      out = out.filter((d) => decodeURIComponent(d.name.split('/').pop()) !== '_i');
      if (!only) { M.full = Date.now(); const o = {}; for (const d of out) { const id = decodeURIComponent(d.name.split('/').pop()), f = d.fields || {}; o[id] = f.t ? +f.t.integerValue : 1; } putIdx(o).catch(() => {}); }
    }
    const remote = {};   // key -> { v, t }
    for (const d of out) { const id = decodeURIComponent(d.name.split('/').pop()), f = d.fields || {}, v = f.v && f.v.stringValue, t = f.t ? +f.t.integerValue : 0; M.r[id] = Math.max(M.r[id] || 0, t);
      if (id.startsWith('log~')) { const r = remote.log || (remote.log = { v: {}, t: 0 }); Object.assign(r.v, J(v, {})); r.t = Math.max(r.t, t); } else remote[id] = { v, t }; }
    if (remote.log) remote.log.v = JSON.stringify(remote.log.v);
    let changed = 0; const got = []; applying = true;
    try {
      for (const k in remote) {
        if (LOCAL.has(k) || (only && !only.includes(k))) continue;
        const r = remote[k], lt = M.t[k] || 0, mine = localStorage.getItem('qr.' + k);
        if (MERGED.has(k)) { const v = merge(k, mine, r.v); if (v !== mine) { rawSet.call(localStorage, 'qr.' + k, v); changed++; got.push(k); } if (r.t > lt) M.t[k] = r.t; if (v !== r.v) M.t[k] = Math.max(Date.now(), r.t + 1); }
        else if (r.t > lt) { if (r.v == null) rawRemove.call(localStorage, 'qr.' + k); else { const v = k === 'opt' ? merge('opt', mine, r.v) : r.v; if (v !== mine) { rawSet.call(localStorage, 'qr.' + k, v); changed++; got.push(k); } } M.t[k] = r.t; M.p[k] = r.t; }
      }
    } finally { applying = false; }
    saveM(); pull.got = got; return changed;
  }
  async function push() {
    if (!M.s || busy || kidNow()) return; busy = true;
    try {
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (synced(k) && !M.t[k.slice(3)]) M.t[k.slice(3)] = 1; }
      M.r = M.r || {}; const done = {}, gotIn = new Set();
      const pending = Object.keys(M.t).some((k) => !LOCAL.has(k) && (M.p[k] || 0) < M.t[k]);
      if (!pending) { M.last = Date.now(); saveM(); render(); return; }
      // (added-together data is always fetched and added in before it is sent, below)
      for (const k in M.t) {
        if (LOCAL.has(k) || (M.p[k] || 0) >= M.t[k]) continue;
        const v = localStorage.getItem('qr.' + k), t = MERGED.has(k) ? Math.max(Date.now(), M.t[k] || 0) : M.t[k] || Date.now();   // added-together data is stamped when sent, so the other devices always see it as new
        for (const [id, part] of parts(k, v)) {
          if (part != null && part.length > 900000) continue;   // too big for one document: kept on this device
          const h = hash(part); if (M.h && M.h[id] === h) continue;   // that part has not changed
          let out = part;
          if (MERGED.has(k) && part != null) {   // always add in what the other devices sent (never overwrite it)
             try { const d = await req('GET', `${base()}/${encodeURIComponent(id)}`); const rv = d.fields && d.fields.v && d.fields.v.stringValue; if (rv) out = merge(k, part, rv); } catch (e) { if (e.code !== 404) throw e; } }
          await req('PATCH', `${base()}/${encodeURIComponent(id)}`, { fields: { v: out == null ? { nullValue: null } : { stringValue: out }, t: { integerValue: String(t) } } });
          (M.h = M.h || {})[id] = h; done[id] = t; M.r[id] = Math.max(M.r[id] || 0, t);
          if (MERGED.has(k) && out != null && out !== part) {   // what came in from the other devices is kept here too
            applying = true; try { if (k === 'log') { const L = J(localStorage.getItem('qr.log'), {}) || {}; Object.assign(L, J(out, {})); rawSet.call(localStorage, 'qr.log', JSON.stringify(L)); } else rawSet.call(localStorage, 'qr.' + k, out); } finally { applying = false; }
            gotIn.add(k); }
        }
        M.p[k] = t; saveM();
      }
      await putIdx(done).catch(() => {});
      if (gotIn.size) window.dispatchEvent(new CustomEvent('qh-sync', { detail: { keys: [...gotIn] } }));
      M.last = Date.now(); saveM(); render();
    } finally { busy = false; }
  }
  async function syncNow(reload) {
    if (kidNow()) return false;
    const ch = await pull(); await push(); M.last = Date.now(); saveM();
    if (ch && reload) location.reload(); return ch;
  }

  // the teacher sign-in (school app) also signs in to sync, with the same email and password: the sync login is made the first time
  async function withLogin(email, pw, make) {
    try { return await post(`${SY.auth}/accounts:signInWithPassword?key=${SY.apiKey}`, { email, password: pw, returnSecureToken: true }); }
    catch (e) {
      if (!make || !/wrong email or password|no account/i.test(e.message)) throw e;
      try { return await post(`${SY.auth}/accounts:signUp?key=${SY.apiKey}`, { email, password: pw, returnSecureToken: true }); }
      catch (e2) { throw new Error(/already has an account/i.test(e2.message) ? 'Your sync account uses a different password — tap Forgot password in Settings → Syncing to set it to the same one.' : e2.message); }
    }
  }
  async function startWith(j, note) {
    keep(j); M.t = M.t || {}; M.p = {}; M.h = {}; M.r = {}; M.full = 0; saveM();
    render('Syncing…'); const ch = await syncNow(false); render();
    if (ch) { render('Your data from your other devices is here — reopening…'); if (note) note('Your data from your other devices is here — reopening…'); setTimeout(() => location.reload(), 1500); }
    return ch;
  }
  window.qhSyncOff = () => { if (!M.s) return; delete M.s; M.p = {}; M.h = {}; M.own = {}; saveM(); };   // the teacher signed out on a shared device
  window.qhSyncWith = async (email, pw, note) => {   // called after a teacher signs in
    email = String(email || '').trim(); if (!email || !pw || (M.s && String(M.s.email || '').toLowerCase() === email.toLowerCase())) return false;
    try { return await startWith(await withLogin(email, pw, true), note); } catch (e) { if (note) note('Sync: ' + e.message); return false; }
  };

  // the settings section
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function render(msg) {
    const b = document.getElementById('syncBox'); if (!b) return; b.hidden = false;
    if (!M.s) {
      b.innerHTML = `<p class="note">Sign in on each of your devices to keep your settings, recitation log, memorisation and revision the same everywhere. Without signing in, everything stays on this device only.${school ? ' <b>Teachers:</b> use the same email and password as your teacher sign-in (signing in as a teacher turns this on by itself).' : ''}</p>
        <div class="row"><label for="syEmail">Email</label><input type="text" id="syEmail" inputmode="email" autocomplete="username" autocapitalize="off"></div>
        <div class="row"><label for="syPass">Password</label><input type="password" id="syPass" autocomplete="current-password"></div>
        <p class="note syErr">${esc(msg)}</p>
        <div class="row"><button class="btn" id="syIn">Sign in</button><button class="btn alt" id="syNew">Create an account</button></div>
        <div class="row"><label class="tg"><input type="checkbox" id="syAge"> I am 13 or older, or I am a parent setting this up for my child</label><button class="btn alt" id="syForgot">Forgot password</button></div>`;
      const em = () => document.getElementById('syEmail').value.trim(), pw = () => document.getElementById('syPass').value;
      const go = async (path) => {
        try { await startWith(path === 'signInWithPassword' && school ? await withLogin(em(), pw(), true) : await post(`${SY.auth}/accounts:${path}?key=${SY.apiKey}`, { email: em(), password: pw(), returnSecureToken: true })); }
        catch (e) { render(e.message); }
      };
      document.getElementById('syIn').onclick = () => go('signInWithPassword'); document.getElementById('syNew').onclick = () => { if (!document.getElementById('syAge').checked) return render('Accounts are for people aged 13 or over — if you are younger, please ask a parent to set it up for you.'); go('signUp'); };
      document.getElementById('syPass').onkeydown = (e) => { if (e.key === 'Enter') go('signInWithPassword'); };
      document.getElementById('syForgot').onclick = async () => { if (!em()) return render('Type your email first.'); try { await post(`${SY.auth}/accounts:sendOobCode?key=${SY.apiKey}`, { requestType: 'PASSWORD_RESET', email: em() }); render('An email to reset your password is on its way.'); } catch (e) { render(e.message); } };
      return;
    }
    const when = M.last ? new Date(M.last).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }) : 'not yet';
    b.innerHTML = `<p class="note">Signed in as <b>${esc(M.s.email)}</b> · last synced ${esc(when)}</p><p class="note syErr">${esc(msg)}</p>
      <div class="row"><button class="btn alt" id="syNow">Sync now</button><button class="btn alt" id="syOut">Sign out</button><button class="btn alt danger" id="syDel">Delete account</button></div>`;
    document.getElementById('syNow').onclick = async () => { render('Syncing…'); try { const ch = await syncNow(true); render(ch ? '' : 'Everything is up to date.'); } catch (e) { render(e.message); } };
    document.getElementById('syDel').onclick = () => delAsk();
    document.getElementById('syOut').onclick = () => { delete M.s; M.p = {}; M.h = {}; saveM(); render('Signed out. Your data stays on this device.'); };
  }

  // Delete account (App Store rule): checks the password, removes everything stored online, then the login; this device keeps its own copy
  function delAsk(msg) {
    const b = document.getElementById('syncBox'); if (!b || !M.s) return;
    b.innerHTML = `<p class="note"><b>Delete your sync account?</b> This permanently deletes the login <b>${esc(M.s.email)}</b> and all your settings and recitation data stored online. What is on this device stays here. This cannot be undone.</p>
      <div class="row"><label for="syDelPw">Your password</label><input type="password" id="syDelPw" autocomplete="current-password"></div>
      <p class="note syErr">${esc(msg)}</p>
      <div class="row"><button class="btn danger" id="syDelGo">Delete everything</button><button class="btn alt" id="syDelNo">Cancel</button></div>`;
    document.getElementById('syDelNo').onclick = () => render();
    document.getElementById('syDelGo').onclick = async () => {
      const pw = document.getElementById('syDelPw').value; if (!pw) return delAsk('Type your password to confirm.');
      document.getElementById('syDelGo').disabled = true;
      try {
        keep(await post(`${SY.auth}/accounts:signInWithPassword?key=${SY.apiKey}`, { email: M.s.email, password: pw, returnSecureToken: true }));
        let t = '';
        do { const r = await req('GET', base() + '?pageSize=300' + (t ? '&pageToken=' + encodeURIComponent(t) : '')); for (const x of r.documents || []) await req('DELETE', `${SY.fs}/${x.name}`); t = r.nextPageToken; } while (t);
        await req('DELETE', `${SY.fs}/projects/${SY.projectId}/databases/(default)/documents/users/${M.s.uid}`).catch(() => {});
        await post(`${SY.auth}/accounts:delete?key=${SY.apiKey}`, { idToken: M.s.id });
        delete M.s; M.p = {}; M.h = {}; saveM(); render('Your sync account has been deleted. Your data is still on this device.');
      } catch (e) { delAsk(/password|credential/i.test(e.message) ? 'That password is not right.' : e.message); }
    };
  }

  // on opening: fetch anything newer from the other devices first (up to 4 s), then start the app
  const start = async () => {
    if (M.s && navigator.onLine) { const P = pull().then(() => { if (pull.got.length && (late || pull.got.includes('log'))) window.dispatchEvent(new CustomEvent('qh-sync', { detail: { keys: pull.got } })); }).catch(() => {}); let late = false; try { await Promise.race([P, new Promise((r) => setTimeout(r, 4000))]); } catch (e) {} late = true; }   // a slow fetch that ends after the app has started still reaches it
    boot().then(() => { render(); push().catch(() => {}); });
  };
  const leave = () => { if (M.s) { clearTimeout(T); T = 0; push().catch(() => {}); } };
  window.qhSyncNow = leave;                                   // called by the Android app when it goes into the background
  document.addEventListener('visibilitychange', async () => {
    if (!M.s) return;
    if (document.hidden) return leave();
    if (Date.now() - (M.chk || 0) < 60000) return; M.chk = Date.now();
    try { await pull(['posW', 'rvPlan', 'log']); if (pull.got.length) window.dispatchEvent(new CustomEvent('qh-sync', { detail: { keys: pull.got } })); } catch (e) {}   // the place you were reading, the revision plan and the reading time from your other devices
  });
  window.addEventListener('pagehide', leave);
  window.addEventListener('online', () => { if (M.s) push().catch(() => {}); });
  start();
})();

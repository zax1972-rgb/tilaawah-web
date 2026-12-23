/* How much of every topic has the owner's own recording: used by the owner's panels on SchoolTilaawah's Super admin page and Fruitful Deeds' Admin page.
   recProgress(read) → [{ k, name, done, all, g: [{ h: heading, i: [{ t: title, d: recorded, n: sounds, u: address }] }] }]
   "read" gets a database document (with his sign-in), or null if there is none yet. */
window.recProgress = async function (read, base = '') {   // base: this website's address, when the panel is on another page
  const txt = async (u) => { const r = await fetch(base + u); if (!r.ok) throw new Error('Could not load ' + u); return r.text(); };
  const arr = (s, k) => { const i = s.indexOf('const ' + k + '=') + k.length + 7, e = s.indexOf(';\n', i) > 0 ? s.indexOf(';\n', i) : s.length; return JSON.parse(s.slice(i, e)); };
  const idx = async (b) => { const d = await read('/voiceidx/' + b); try { return JSON.parse((d && d.fields.j.stringValue) || '{}'); } catch (e) { return {}; } };
  const [q, b, du, ar, xq, xb, xd, ri] = await Promise.all([txt('qaaidah/index.html'), txt('bridge/index.html'), txt('duaas/duaas.json'), txt('learn/arabic.json'), idx('qd'), idx('br'), idx('du'), read('/recidx/all')]);
  const item = (t, u, keys, has) => { const K = [...new Set(keys)]; return { t, u: base + u, K, n: K.length, d: K.filter(has).length }; };
  const topic = (k, name, g, has) => { const K = new Set(g.flatMap((x) => x.i.flatMap((y) => y.K))); return { k, name, all: K.size, done: [...K].filter(has).length, g }; };
  const byYear = (list) => [...new Set(list.map((x) => x.y))].sort().map((y) => ({ h: 'Year ' + y, i: list.filter((x) => x.y === y).map((x) => x.i) }));
  // Qaaidah and Bridge
  const T = arr(q, 'TITLES'), hq = (k) => !!xq[k], hb = (k) => !!xb[k], hd = (k) => !!xd[k];
  const qd = arr(q, 'DATA').map((hs, i) => item(`${i + 1}. ${T[i] || 'Page ' + (i + 1)}`, 'recordings/index.html#qd/' + (i + 1), hs.map((h) => h[4]), hq)).filter((x) => x.n);
  const br = arr(b, 'P').map((p, i) => item(`${i + 1}. ${p.words} words`, 'recordings/index.html#br/' + (i + 1), p.cells.map((c) => c[1]), hb));
  // duaas
  const D = JSON.parse(du).map((d) => ({ y: d.year, i: item(`${d.n}. ${d.title}`, 'recordings/index.html#du/' + d.id, d.b.filter((x) => x[0] === 'a').map((x) => x[2]), hd) })).filter((x) => x.i.n);
  // Arabic: the same texts, and names for them, as the recording studio (learn/rec.js)
  const m = (((ri && ri.fields) || {}).m || {}).mapValue || {}, R = new Set(Object.values(m.fields || {}).flatMap((v) => (v.stringValue || '').split(',').filter(Boolean))), hr = (k) => R.has(k);
  const name = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(t)))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 12);
  const A = []; for (const L of JSON.parse(ar)) { const s = new Set();
    const walk = (x) => { if (typeof x === 'string') { const c = x.replace(/[….]+/g, ' ').trim(); if (/[\u0600-\u06FF]/.test(x) && !/[A-Za-z]/.test(x) && c) s.add(c); } else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    (L.words || []).forEach((w) => walk(w[0])); (L.sent || []).forEach((w) => walk(w[0])); walk(L.ar);
    for (const k of Object.keys(L)) if (!['id', 'year', 'n', 'unit', 'title', 'can', 'words', 'sent', 'ar'].includes(k)) walk(L[k]);
    A.push({ y: L.year, i: item(`${L.n}. ${L.title}`, 'learn/index.html#record=' + encodeURIComponent(L.id), await Promise.all([...s].map(name)), hr) }); }
  return [topic('qd', 'Audio Qaaidah', [{ h: '', i: qd }], hq), topic('br', 'Bridge to Quraan', [{ h: '', i: br }], hb), topic('ar', 'Arabic', byYear(A), hr), topic('du', 'Duaas', byYear(D), hd)];
};

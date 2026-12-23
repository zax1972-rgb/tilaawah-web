/* Ustaadh Ishaaq's own recordings for the Audio Qaaidah, the Bridge and the duaas (made in recordings/, kept in the database as voice/<name>).
   They are played instead of the original sounds. The Arabic lessons keep their own recording studio (learn/rec.js). */
(function () {
  var F = { apiKey: 'AIzaSyACA9-sHeoHBYZDbCh-N-KBWXtj0RQECxg', projectId: 'quraan-school' }, cbs = [];
  var J = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var C = J('qr.live', {}), blobs = {}, asked = {};   // { at: last looked, rv: time of the newest recording, x: { qd: {key: time}, br: {}, du: {} } }
  var url = function (p) { return 'https://firestore.googleapis.com/v1/projects/' + F.projectId + '/databases/(default)/documents/' + p + '?key=' + F.apiKey; };
  var get = function (p) { return fetch(url(p)).then(function (r) { if (r.status === 404) return {}; if (!r.ok) throw new Error('live ' + r.status); return r.json(); }).then(function (d) { var o = {}, f = d.fields || {}; for (var k in f) o[k] = 'integerValue' in f[k] ? +f[k].integerValue : 'doubleValue' in f[k] ? f[k].doubleValue : f[k].stringValue; return o; }); };
  var sw = function () { return !!(navigator.serviceWorker && navigator.serviceWorker.controller); };
  var Live = window.Live = {
    at: function (b, k) { return (((C.x || {})[b]) || {})[k] || 0; },
    // the address to play: the owner's recording if there is one (the page's worker fetches it once and keeps it), else the usual file
    src: function (b, k, file) {
      var t = Live.at(b, k); if (!t) return file; var id = b + '_' + k;
      if (sw()) return file + '?lr=' + t + '&id=' + id;
      if (blobs[id + t]) return blobs[id + t];
      Live.fetch(b, k); return file;
    },
    fetch: function (b, k) { var t = Live.at(b, k), id = b + '_' + k; if (!t || asked[id + t]) return asked[id + t]; 
      var name = location.origin + '/live-rec/' + id + '?t=' + t, box = window.caches ? caches.open('tilaawah-audio').catch(function () {}) : Promise.resolve();
      return asked[id + t] = box.then(function (c) { return (c ? c.match(name) : Promise.resolve()).then(function (hit) { if (hit) return hit.blob(); return get('voice/' + id).then(function (d) { if (!d.a) return; var s = atob(d.a), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); var b = new Blob([u], { type: 'audio/mpeg' }); if (c) c.put(name, new Response(b)).catch(function () {}); return b; }); }); })
        .then(function (b) { if (b) blobs[id + t] = URL.createObjectURL(b); }).catch(function () { delete asked[id + t]; }); },
    // where there is no page worker (the Android app): get this book's replaced sounds ready as it opens
    ready: function (b) { if (sw()) return; var L = Object.keys((C.x || {})[b] || {}), next = function () { var k = L.shift(); if (k) Live.fetch(b, k).then(next, next); }; for (var i = 0; i < 4; i++) next(); },
    on: function (f) { cbs.push(f); }
  };
  // looked at once every 10 minutes at most on each device, to stay well inside the free Firebase plan
  if (Date.now() - (C.at || 0) < 6e5) return; C.at = Date.now(); put('qr.live', C);
  get('voiceidx/pub').then(function (d) {
    var rv = d.rv || 0; if (rv === (C.rv || 0)) return;
    return Promise.all(['qd', 'br', 'du'].map(function (b) { return get('voiceidx/' + b); })).then(function (r) {
      C.x = {}; ['qd', 'br', 'du'].forEach(function (b, i) { try { C.x[b] = JSON.parse(r[i].j || '{}'); } catch (e) { C.x[b] = {}; } });
      C.rv = rv; put('qr.live', C); cbs.forEach(function (f) { f(); });
    });
  }).catch(function () {});
})();
/* The owner's own button on these pages: opens the recorder at the page, section or duaa on the screen. Nobody else gets it
   (the button is only made for his sign-in, and the database refuses recordings from anyone else). */
(async function () {
  if (!window.crypto || !crypto.subtle) return;
  var J = function (k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, me = false, L = [J('qr.fbS').tch, J('fd.tilaawah')];
  for (var i = 0; i < 2; i++) { var s = L[i]; if (!s || !s.email || !s.rt) continue;
    var h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s.email).trim().toLowerCase()));
    if (Array.from(new Uint8Array(h)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('') === '35209b923b4499c0320b19288d6b34ab1df14a526d4a98adde84f1dd2d9f0667') me = true; }
  if (!me) return;
  var at = /\/(qaaidah|bridge|duaas)\//.exec(location.pathname); if (!at) return;
  var b = document.createElement('button'); b.id = 'ownRec'; b.type = 'button'; b.textContent = '🎙 Record'; b.title = 'Record this page (only you see this)';
  b.style.cssText = 'flex:none;font:700 15px/1 system-ui,sans-serif;min-height:36px;padding:0 13px;border-radius:99px;border:0;background:#fff;color:#b5134f;box-shadow:0 0 0 1.5px #b5134f;cursor:pointer';
  var shown = function () {   // the section taking up most of the screen
    var best = 0, bv = 0; document.querySelectorAll('main > section[id]').forEach(function (x, i) { var r = x.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 60); if (v > bv) { bv = v; best = i; } }); return best + 1; };
  b.onclick = function () { location.href = '../recordings/index.html#' + (at[1] === 'duaas' ? 'du/' + location.hash.slice(1) : (at[1] === 'bridge' ? 'br/' : 'qd/') + shown()); };
  var bar = document.querySelector('#bar') || document.querySelector('header'), m = document.querySelector('#rdMount'); m && m.parentNode === bar ? bar.insertBefore(b, m) : bar.appendChild(b);
})();

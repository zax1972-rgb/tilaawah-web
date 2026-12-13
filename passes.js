/* Passes from Fruitful Deeds on the Audio Qaaidah and Bridge to Quraan pages.
   The Qur'an part of the app keeps the pupil's passes (copied onto their SchoolTilaawah record by Fruitful Deeds) in
   localStorage "qr.passes". Everything up to the furthest pass is light green; each pass shows its date and teacher;
   a flashing marker shows where to read up to next time, from the pupil's own average a week.
   Usage: Passes.init({ ty: 'q' | 'b', items: () => [elements in reading order], posOf: (test) => index, labelAt: (test) => element }) */
(function () {
  const css = `
.psOk{background:rgba(140,210,145,.16)!important;box-shadow:inset 0 0 0 1px rgba(80,170,100,.18)}
.psLbl{display:inline-block;font:600 11px/1.3 system-ui,sans-serif;background:#e6f6e6;color:#1d6b35;border:1px solid #9fd5a8;border-radius:8px;padding:1px 7px;white-space:nowrap;margin:2px 4px}
.psLbl.abs{position:absolute;top:4px;right:4px;z-index:3}
.psGo{animation:psGo 1s infinite;outline:3px solid #ff8a00!important;outline-offset:-1px}
.psGo::before{content:'Read up to here';position:absolute;top:-20px;left:50%;transform:translateX(-50%);font:700 10px/1.3 system-ui,sans-serif;background:#ff8a00;color:#fff;border-radius:7px;padding:1px 6px;white-space:nowrap;z-index:4}
@keyframes psGo{0%,100%{box-shadow:0 0 0 0 rgba(255,138,0,.7)}50%{box-shadow:0 0 0 10px rgba(255,138,0,0)}}`;
  const date = (d) => { try { return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); } catch (e) { return d; } };
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  window.Passes = {
    init(o) {
      let ps = null; try { ps = JSON.parse(localStorage.getItem('qr.passes')); } catch (e) {}
      const tests = (ps && Array.isArray(ps.t) ? ps.t : []).filter((x) => x[0] === o.ty).map((x) => ({ d: x[1], by: x[2], a: x.slice(3) }));
      if (!tests.length) return;
      const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      const items = o.items(); let far = -1; const pos = tests.map((t) => { const p = o.posOf(t); if (p > far) far = p; return p; });
      for (let i = 0; i <= far && i < items.length; i++) items[i].classList.add('psOk');
      tests.forEach((t) => { const at = o.labelAt(t); if (!at) return; const l = document.createElement('span'); l.className = 'psLbl' + (o.absLabel ? ' abs' : ''); l.textContent = `✓ Passed ${date(t.d)}${t.by ? ' · ' + t.by : ''}`; if (o.absLabel) { const old = at.querySelector(':scope > .psLbl'); if (old) old.remove(); at.appendChild(l); } else at.appendChild(l); });
      // a week's progress: from the last pass before the last 8 weeks (or the first one) to the latest
      const day = 864e5, since = Date.now() - 56 * day, ord = tests.map((t, i) => ({ t: new Date(t.d).getTime(), p: pos[i] })).filter((x) => x.p >= 0).sort((a, b) => a.t - b.t);
      if (!ord.length) return;
      const lastP = Math.max(...ord.map((x) => x.p)), inWin = ord.filter((x) => x.t >= since), before = ord.filter((x) => x.t < since).pop();
      const base = before || (inWin.length > 1 ? inWin[0] : null);
      const from = base ? base.p : -1, t0 = base ? base.t : (inWin[0] || ord[ord.length - 1]).t - 7 * day;
      const per = Math.max(1, Math.round((lastP - from) / Math.max(1, (Date.now() - t0) / (7 * day))));
      const go = items[Math.min(items.length - 1, lastP + per)];
      if (go && lastP + 1 < items.length) { go.classList.add('psGo'); if (getComputedStyle(go).position === 'static') go.style.position = 'relative'; }
    }
  };
})();

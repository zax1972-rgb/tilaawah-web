/* Marking a pupil's Qaaidah, Bridge or Qur'an from their Fruitful Deeds tracker, and what the pupil then sees.
   Fruitful Deeds opens the book in a frame with ?fdmark=1 and leaves the pupil's details in sessionStorage "fd.mark"
   ({ book, name, by, gmax, comments, ps }) – or, on another address, sends them when asked. In that frame the teacher can:
     ✗ Mistakes  – tap a box / word to mark or unmark a mistake (kept on the pupil, shown to them in red)
     ✓ Pass      – tap where the pass reaches: a date, a grade and a canned or own comment; the pupil gets the stamp
     🎯 Target   – tap where they should reach next; the flashing "Read up to here" marker goes there
   Everything is sent back to Fruitful Deeds (postMessage), which saves it and copies it onto the pupil's SchoolTilaawah
   record with their passes. At home the pupil sees the mistakes, passes, stamps, dates, comments and target.
   window.psData() = the passes to draw: the marked pupil's in the frame, otherwise this device's own (qr.passes).
   Mark.init({ book: 'q' | 'b' | 'm', title, hit(ev) → { key, el?, label, pass, target } | null, paint(mistakes:Set, targetKey),
               passForm?(info, ps) → extra form html, passRead?(form, info) → pass data }) */
(function () {
  const ON = new URLSearchParams(location.search).get('fdmark') === '1';
  let M = null; if (ON) { try { M = JSON.parse(sessionStorage.getItem('fd.mark') || 'null'); } catch (e) {} }
  if (ON && !M && window.parent !== window) {   // Fruitful Deeds on another address: ask it for the pupil's details
    addEventListener('message', (e) => { if (e.source === window.parent && e.data && e.data.fdmData) { try { sessionStorage.setItem('fd.mark', JSON.stringify(e.data.fdmData)); } catch (x) {} location.reload(); } });
    window.parent.postMessage({ fdmReq: 1 }, '*');
  }
  window.FDM = M;
  window.psData = () => { if (M) return M.ps || {}; try { return JSON.parse(localStorage.getItem('qr.passes')) || {}; } catch (e) { return {}; } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const css = `html body .mkX{box-shadow:inset 0 0 0 3px #e0242c!important;background:rgba(224,36,44,.14)!important;border-radius:6px}html body .cell.mkX,html body .w.mkX{position:relative}
html body .mkX::after{content:'✗';position:absolute;top:2px;left:4px;color:#e0242c;font:900 15px/1 system-ui,sans-serif;pointer-events:none;z-index:5}
.mkT{outline:3px dashed #ff8a00!important;outline-offset:-2px}.mkSel{outline:4px solid #1f8a4c!important;outline-offset:-2px}
#mkBar{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:2147483000;display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:calc(100% - 16px);
  background:#18324d;color:#fff;border-radius:18px;padding:8px 10px;box-shadow:0 6px 24px #0006;font:600 14px/1.2 system-ui,sans-serif}
#mkBar{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}#mkBar.mv{cursor:grabbing;opacity:.92;box-shadow:0 10px 30px #000a;outline:3px solid #ffd34d}
#mkBar b{padding:0 6px;font-size:14px}#mkBar b::before{content:'⠿ ';opacity:.6}#mkBar button{min-height:40px;padding:6px 12px;border-radius:12px;border:0;background:#2c4a6b;color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer}
#mkBar button.on{background:#ffd34d;color:#18324d}#mkBar .x{background:#e0242c}
#mkSh{position:fixed;inset:0;z-index:2147483001;display:grid;place-items:end center;background:#0006}
#mkSh .c{width:min(560px,100%);max-height:90vh;overflow:auto;background:#fff;color:#1d1d1d;border-radius:18px 18px 0 0;padding:16px;font:500 15px/1.4 system-ui,sans-serif}
#mkSh h3{margin:0 0 8px;font-size:18px}#mkSh label{display:block;margin:8px 0 4px;font-weight:700}
#mkSh input,#mkSh select,#mkSh textarea{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #c9c9c9;border-radius:10px;font:500 15px system-ui,sans-serif}
#mkSh .cc{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}#mkSh .cc button{border:1px solid #9fb6d1;background:#eef4fb;color:#18324d;border-radius:99px;padding:6px 10px;font:600 13px system-ui,sans-serif;cursor:pointer}
#mkSh .row{display:flex;gap:8px;margin-top:12px}#mkSh .row button{flex:1;min-height:46px;border-radius:12px;border:0;font:800 16px system-ui,sans-serif;cursor:pointer}
#mkSh .gr{display:flex;gap:8px}#mkSh .gr button{flex:1;min-height:48px;border-radius:12px;border:2px solid #c9c9c9;background:#fff;font:800 20px system-ui,sans-serif;color:#333;cursor:pointer}#mkSh .gr button.on{background:#1f8a4c;border-color:#1f8a4c;color:#fff}
#mkSh .ok{background:#1f8a4c;color:#fff}#mkSh .no{background:#eee;color:#333}#mkSh .two{display:flex;gap:8px}#mkSh .two>div{flex:1}`;
  let styled = false; const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = css + (M ? '#helpHint,#helpArrow{display:none!important}' : ''); document.head.appendChild(s); };
  const keep = () => { try { sessionStorage.setItem('fd.mark', JSON.stringify(M)); } catch (x) {} };
  const send = (m) => { if (!M) return;   // kept in the frame too, so a reload (after a pass) still shows it
    if (m.type === 'mk') { M.mk = M.mk || {}; M.mk[m.book] = m.keys; keep(); }
    if (m.type === 'tg') { M.ps = M.ps || {}; M.ps.tg = M.ps.tg || {}; if (m.tg) M.ps.tg[m.book] = m.tg; else delete M.ps.tg[m.book]; keep(); }
    if (window.parent !== window) window.parent.postMessage({ fdm: m }, '*'); };
  window.Mark = {
    marks(book) { const all = (M ? M.mk || (M.ps || {}).mk : (window.psData().mk)) || {}; return new Set((all[book] || []).map(String)); },
    target(book) { const t = (window.psData().tg || {})[book]; return t == null ? null : t; },
    init(o) {
      style(); const book = o.book, tk = o.tgKey || book, mk = this.marks(book); let tg = this.target(tk), mode = M ? 'x' : '';   // tk: where the target is kept (the Qur'an has one for memorisation and one for reading)
      const repaint = () => { try { o.paint(mk, tg ? String(tg.k) : null); } catch (e) {} };
      repaint(); if (o.observe) { let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(repaint, 120); }).observe(o.observe, { childList: true, subtree: true }); }
      if (!M || M.book !== book) return { repaint };
      const bar = document.createElement('div'); bar.id = 'mkBar';
      const btn = (m, t) => `<button data-m="${m}" class="${mode === m ? 'on' : ''}">${t}</button>`;
      const draw = () => { const h = `<b>${esc(M.name)} · ${esc(o.title)}</b>${btn('x', '✗ Mistakes')}${btn('p', '✓ Pass')}${btn('t', o.quickTarget ? '🎯 Next week\'s target' : '🎯 Next target')}${btn('', '👆 Just look')}${tg && o.quickTarget ? '<button data-tx="1">Remove target</button>' : ''}${[...mk].some(onPage) ? '<button data-c="1">Clear this page\'s mistakes</button>' : ''}<button class="x" data-done="1">Done</button>`; if (bar.innerHTML !== h) bar.innerHTML = h; };
      setInterval(draw, 1200);   // pages turned in the Qur'an
      draw(); document.body.appendChild(bar);
      // press and hold the dark part of the bar to move it out of the way (kept where it was put, after a reload too)
      const place = (x, y) => { const r = bar.getBoundingClientRect(), X = Math.max(4, Math.min(innerWidth - r.width - 4, x)), Y = Math.max(4, Math.min(innerHeight - r.height - 4, y));
        bar.style.left = X + 'px'; bar.style.top = Y + 'px'; bar.style.bottom = 'auto'; bar.style.transform = 'none'; return [X, Y]; };
      try { const at = JSON.parse(sessionStorage.getItem('fd.markBar') || 'null'); if (at) requestAnimationFrame(() => place(at[0], at[1])); } catch (e) {}
      let drag = null, holdT = 0;
      bar.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; const r = bar.getBoundingClientRect(), d = { dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId, on: false };
        holdT = setTimeout(() => { d.on = true; bar.classList.add('mv'); try { bar.setPointerCapture(d.id); } catch (x) {} }, 220); drag = d; });
      bar.addEventListener('pointermove', (e) => { if (!drag) return; if (!drag.on) { return; } e.preventDefault(); place(e.clientX - drag.dx, e.clientY - drag.dy); });
      const end = () => { clearTimeout(holdT); if (drag && drag.on) { const r = bar.getBoundingClientRect(); try { sessionStorage.setItem('fd.markBar', JSON.stringify([r.left, r.top])); } catch (x) {} } drag = null; bar.classList.remove('mv'); };
      bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
      addEventListener('resize', () => { const r = bar.getBoundingClientRect(); if (bar.style.top) place(r.left, r.top); });
      bar.onclick = (e) => { const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.done) return send({ type: 'close' });
        if (b.dataset.c) return askClear();
        if (b.dataset.tx) { tg = null; send({ type: 'tg', book: tk, tg: null }); repaint(); draw(); return; }
        mode = b.dataset.m; draw(); };
      // only the page on screen (o.onPage(key)); mistakes on other pages stay
      function onPage(k) { try { return o.onPage ? !!o.onPage(String(k)) : true; } catch (e) { return false; } }
      function askClear() {
        const here = [...mk].filter(onPage); if (!here.length) return;
        const sh = document.createElement('div'); sh.id = 'mkSh';
        sh.innerHTML = `<div class="c"><h3>Clear this page's mistakes?</h3><p>${here.length} mistake${here.length === 1 ? '' : 's'} marked on this page will be taken off. Mistakes on other pages stay.</p>
          <div class="row"><button class="no" data-no="1">Cancel</button><button class="ok" data-ok="1">Clear them</button></div></div>`;
        document.body.appendChild(sh);
        sh.onclick = (e) => { const b = e.target.closest('button'); if (e.target !== sh && !b) return; sh.remove(); if (!b || !b.dataset.ok) return;
          for (const k of here) mk.delete(k); send({ type: 'mk', book, keys: [...mk] }); repaint(); draw(); };
      }
      addEventListener('scroll', () => { clearTimeout(drawT); drawT = setTimeout(draw, 250); }, { passive: true }); let drawT = 0;
      // taps on the book: in a marking mode they mark, instead of playing sounds or turning pages
      const block = (e) => { if (!mode || e.target.closest('#mkBar,#mkSh')) return null; const h = o.hit(e); if (!h) return null; e.preventDefault(); e.stopImmediatePropagation(); return h; };
      for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend']) document.addEventListener(ev, (e) => { block(e); }, { capture: true, passive: false });
      document.addEventListener('click', (e) => { const h = block(e); if (!h) return;
        if (mode === 'x') { const k = String(h.key); mk.has(k) ? mk.delete(k) : mk.add(k); send({ type: 'mk', book, keys: [...mk] }); repaint(); draw(); }
        else if (mode === 'p') sheet('p', h);
        else if (mode === 't' && o.quickTarget) { tg = o.targetAdd ? o.targetAdd(tg, h) : { ...h.target, k: h.key }; send({ type: 'tg', book: tk, tg }); repaint(); draw(); note('🎯 Next week\'s target: ' + (tg.label || h.label) + (o.targetAdd ? ' – tap more āyah numbers to add them' : '')); }
        else if (mode === 't') sheet('t', h); }, true);
      function note(t) { let n = document.getElementById('mkNote'); if (!n) { n = document.createElement('div'); n.id = 'mkNote'; n.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483002;background:#d0021b;color:#fff;font:700 15px system-ui,sans-serif;padding:8px 14px;border-radius:12px;box-shadow:0 4px 14px #0005'; document.body.appendChild(n); }
        n.textContent = t; n.hidden = false; clearTimeout(note.t); note.t = setTimeout(() => { n.hidden = true; }, 2200); }
      function sheet(kind, h) {
        if (h.el) h.el.classList.add('mkSel');
        const sh = document.createElement('div'); sh.id = 'mkSh'; const today = ((t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`)(new Date()), gm = +M.gmax || 5;
        sh.innerHTML = kind === 'p' ? `<div class="c"><h3>✓ Pass ${esc(o.passTitle ? o.passTitle(h) : h.passLabel || 'up to ' + h.label)}</h3>${o.passForm ? o.passForm(h, window.psData()) : ''}
          <label>Grade</label><div class="gr" id="mkG">${Array.from({ length: gm }, (_, i) => gm - i).map((g, i) => `<button type="button" data-g="${g}" class="${i ? '' : 'on'}">${g}</button>`).join('')}</div>
          <label>Comment (written in the box on the page)</label><div class="cc">${(M.comments || []).map((c, i) => `<button type="button" data-cc="${i}">${esc(c.length > 40 ? c.slice(0, 38) + '…' : c)}</button>`).join('')}</div>
          <textarea id="mkC" rows="3" maxlength="300" placeholder="Choose a comment above or write your own"></textarea>
          <div class="row"><button class="no" data-no="1">Cancel</button><button class="ok" data-ok="1">Save the pass</button></div></div>`
          : `<div class="c"><h3>🎯 Next target: ${esc(h.label)}</h3><p>The pupil will see a flashing “Read up to here” marker here.</p>
          <div class="row"><button class="no" data-no="1">Cancel</button>${tg ? '<button class="no" data-clr="1">Remove the target</button>' : ''}<button class="ok" data-ok="1">Set the target</button></div></div>`;
        document.body.appendChild(sh);
        const close = () => { sh.remove(); if (h.el) h.el.classList.remove('mkSel'); };
        sh.onclick = (e) => { if (e.target === sh) return close(); const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.cc != null) { const t = sh.querySelector('#mkC'); t.value = M.comments[+b.dataset.cc]; return; }
          if (b.dataset.g) { sh.querySelectorAll('#mkG button').forEach((x) => x.classList.toggle('on', x === b)); return; }
          if (b.dataset.no) return close();
          if (b.dataset.clr) { tg = null; send({ type: 'tg', book: tk, tg: null }); close(); repaint(); return; }
          if (b.dataset.ok) {
            if (kind === 'p') { const d = (o.passRead ? o.passRead(sh, h) : h.pass); if (!d) return;
              send({ type: 'pass', book, pass: d, d: today, g: +((sh.querySelector('#mkG .on') || {}).dataset || {}).g || gm, c: sh.querySelector('#mkC').value.trim() }); }
            else { tg = { ...h.target, k: h.key }; send({ type: 'tg', book: tk, tg }); }
            close(); repaint(); } };
      }
      return { repaint };
    }
  };
  // a new pass shown straight away: Fruitful Deeds sends the pupil's passes again after saving
  if (M) { addEventListener('message', (e) => { if (e.source === window.parent && e.data && e.data.fdmPs) { M.ps = e.data.fdmPs; keep(); try { sessionStorage.setItem('fd.markY', String(scrollY)); } catch (x) {} location.reload(); } });
    let y = null; try { y = sessionStorage.getItem('fd.markY'); sessionStorage.removeItem('fd.markY'); } catch (x) {}
    if (y != null) addEventListener('load', () => setTimeout(() => scrollTo(0, +y), 400)); }
})();

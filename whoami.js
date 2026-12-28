/* A small label in the corner of every SchoolTilaawah page saying which pupil is signed in on this device
   (useful when brothers and sisters share one). Taps go straight through it, so nothing underneath is blocked. */
(function () {
  function who() {
    var o = {}, c = {}; try { o = JSON.parse(localStorage.getItem('qr.opt')) || {}; c = JSON.parse(localStorage.getItem('qr.cls')) || {}; } catch (e) {}
    if (o.role !== 'student' || !c.cid || !c.name) return '';
    return String(c.name) + (c.cname ? ' · ' + String(c.cname) : '');
  }
  var el;
  function draw() {
    var t = who();
    if (!t) { if (el) el.hidden = true; return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'whoAmI'; el.setAttribute('aria-live', 'polite');
      el.style.cssText = 'position:fixed;left:max(6px,env(safe-area-inset-left));bottom:max(6px,env(safe-area-inset-bottom));z-index:2147483000;pointer-events:none;' +
        'max-width:46vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:3px 9px;border-radius:99px;background:rgba(16,48,106,.72);color:#fff;' +
        'font:600 11px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.25);opacity:.9';
      (document.body || document.documentElement).appendChild(el);
    }
    var s = '👤 ' + t; if (el.textContent !== s) el.textContent = s; el.title = 'Signed in as ' + t; el.hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw); else draw();
  addEventListener('storage', function (e) { if (!e.key || e.key === 'qr.cls' || e.key === 'qr.opt') draw(); });
  setInterval(draw, 5000);
})();

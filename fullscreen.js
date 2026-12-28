/* Qaaidah and Bridge pages: full screen (the browser's own bar at the top goes away). Browsers only allow it after a tap,
   so every tap puts it back if it was left (another page, the back gesture, a phone call). */
(function () {
  function full() {
    var d = document, e = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) return;
    if (window.top !== window || /[?&]fdmark=1/.test(location.search)) return;   // inside Fruitful Deeds (marking a pupil's book): no full screen, so no browser notice over the marking bar
    if (matchMedia('(display-mode: fullscreen)').matches || navigator.standalone) return;   // already full screen (an app opened full screen, or an iPhone home-screen app)
    var p = null; try { p = localStorage.getItem('qs.full'); } catch (x) {}
    if (p ? p !== '1' : !matchMedia('(pointer: coarse)').matches) return;   // computers (mouse): only if chosen in Settings; phones and tablets: unless switched off
    try { var r = (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' }); if (r && r.catch) r.catch(function () {}); } catch (x) {}
  }
  addEventListener('pointerup', full, { capture: true });
  addEventListener('keydown', full, { capture: true, once: true });
})();
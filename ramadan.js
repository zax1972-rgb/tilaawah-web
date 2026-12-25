/* Ramadan decorations for the menu page: an evening sky, a crescent moon, twinkling stars, swinging lanterns and string lights.
   They only lie on top of the picture (nothing can be pressed on them), so every button on the menu still works.
   On from 1 Ramadan to the end of Eid day (UK dates below; change them here once the moon is sighted).
   To preview at any time: add ?ramadan=1 to the address (?ramadan=0 hides them). */
(function () {
  const RAMADAN = [
    { from: '2027-02-08', to: '2027-03-10' },   // 1448: expected Mon 8 Feb 2027 – Eid al-Fitr 9 or 10 Mar
    { from: '2028-01-28', to: '2028-02-27' },   // 1449 (expected)
    { from: '2029-01-16', to: '2029-02-15' }    // 1450 (expected)
  ];
  const q = new URLSearchParams(location.search).get('ramadan');
  if (q !== null) { try { q === '1' ? sessionStorage.setItem('ramPrev', '1') : sessionStorage.removeItem('ramPrev'); } catch (e) {} }
  const now = new Date(), day = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  let on = RAMADAN.some((r) => day >= r.from && day <= r.to);
  try { if (sessionStorage.getItem('ramPrev') === '1') on = true; } catch (e) {}
  if (q === '0') on = false;
  if (!on) return;

  const lantern = (c1, c2, glass) => `<svg viewBox="0 0 60 130" aria-hidden="true">
    <defs><radialGradient id="lg${c1.slice(1)}" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="${glass}"/><stop offset="1" stop-color="${glass}" stop-opacity=".35"/></radialGradient>
    <linearGradient id="lm${c1.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="${c2}"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
    <line x1="30" y1="0" x2="30" y2="14" stroke="#c9a14a" stroke-width="1.6"/>
    <circle cx="30" cy="16" r="3.4" fill="none" stroke="url(#lm${c1.slice(1)})" stroke-width="2"/>
    <path d="M18 30 Q30 14 42 30Z" fill="url(#lm${c1.slice(1)})"/><rect x="16" y="29" width="28" height="5" rx="2" fill="url(#lm${c1.slice(1)})"/>
    <path d="M17 34 L43 34 L48 62 Q48 90 38 98 L22 98 Q12 90 12 62Z" fill="url(#lg${c1.slice(1)})" stroke="url(#lm${c1.slice(1)})" stroke-width="2.4"/>
    <path d="M30 34 V98 M21 36 Q16 66 24 97 M39 36 Q44 66 36 97" stroke="url(#lm${c1.slice(1)})" stroke-width="1.4" fill="none" opacity=".85"/>
    <path d="M22 98 L38 98 L35 106 L25 106Z" fill="url(#lm${c1.slice(1)})"/><circle cx="30" cy="111" r="3" fill="url(#lm${c1.slice(1)})"/>
    <path d="M30 114 L30 124" stroke="${c1}" stroke-width="1.6"/><circle cx="30" cy="126" r="2.6" fill="${c1}"/>
    <circle class="fl" cx="30" cy="70" r="6" fill="#fff8d0"/></svg>`;
  const L = [   // place (left %, string length in % of the picture width), colours
    [4, 2, '#e8b84a', '#9a6a18', '#ffb347'], [96, 2, '#e8b84a', '#9a6a18', '#ff7aa8']
  ];
  let h = '<div class="rmSky"></div><div class="rmGlow"></div><div class="rmStars">';
  for (let i = 0; i < 26; i++) { const x = (i * 37.7) % 100, y = 2 + ((i * 53.3) % 26); h += `<i style="left:${x}%;top:${y}%;animation-delay:${(i * 0.37) % 3}s;--s:${0.5 + (i % 4) * 0.25}"></i>`; }
  h += '</div><svg class="rmMoon" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="rmG" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#fff3b0" stop-opacity=".55"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#rmG)"/><path d="M62 18 A34 34 0 1 0 62 82 A27 27 0 1 1 62 18Z" fill="#ffe680"/><path d="M76 34 l2.4 5 5.4.8-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.8z" fill="#ffe680"/></svg>';
  // string lights in two loose swags across the top
  h += '<svg class="rmLights" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 Q250 95 500 10 Q750 95 1000 8" fill="none" stroke="#5b4a2a" stroke-width="2"/>';
  const cols = ['#ffd166', '#ff7aa8', '#7bdff2', '#b8f2a0', '#ffb347'];
  for (let i = 1; i < 40; i++) { const t = i / 40, seg = t < 0.5 ? t * 2 : (t - 0.5) * 2, x = t * 1000, y = 8 + Math.sin(seg * Math.PI) * 44 * (1 - 0) + 0; h += `<circle cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" r="5.5" fill="${cols[i % 5]}" style="animation-delay:${(i % 7) * 0.3}s"/>`; }
  h += '</svg>';
  L.forEach(([x, len, c1, c2, g], i) => { h += `<div class="rmLan" style="left:${x}%;--len:${len}cqw;animation-delay:${-i * 0.7}s;animation-duration:${3.2 + (i % 3) * 0.6}s"><b></b>${lantern(c1, c2, g)}</div>`; });
  // RAMADHAAN KAREEM in golden foil letter balloons, tied to the roof, wavering and shimmering
  const word = 'RAMADHAAN KAREEM'.split(''), n = word.length, x0 = 9.5, x1 = 90.5, step = (x1 - x0) / (n - 1);
  word.forEach((ch, i) => { if (ch === ' ') return; const x = x0 + i * step, top = 3.2 + Math.sin(i / (n - 1) * Math.PI) * -1.4 + (i % 2) * 1.1, len = 15.2 - top - 7.2;
    h += `<div class="rmBal" style="left:${x.toFixed(2)}%;top:${top.toFixed(2)}%;--len:${len.toFixed(2)}%;animation-delay:${(-i * 0.43).toFixed(2)}s;animation-duration:${(2.8 + (i % 4) * 0.45).toFixed(2)}s">
      <svg viewBox="0 0 60 80" aria-hidden="true"><defs>
        <linearGradient id="bg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c0"/><stop offset=".3" stop-color="#ffd84a"/><stop offset=".62" stop-color="#d9a21a"/><stop offset="1" stop-color="#8a5c08"/></linearGradient>
        <linearGradient id="bs${i}" x1="-1" y1="0" x2="0" y2="0" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
          <animateTransform attributeName="gradientTransform" type="translate" from="-1 0" to="2.5 0" dur="${(2.6 + (i % 5) * 0.4).toFixed(1)}s" begin="${((i * 0.37) % 2.4).toFixed(2)}s" repeatCount="indefinite"/></linearGradient></defs>
        <text x="30" y="66" text-anchor="middle" font-size="74" font-weight="900" fill="url(#bg${i})" stroke="#8a5c08" stroke-width="2.2" paint-order="stroke" stroke-linejoin="round">${ch}</text>
        <text x="30" y="66" text-anchor="middle" font-size="74" font-weight="900" fill="url(#bs${i})">${ch}</text>
        <text x="28.5" y="63" text-anchor="middle" font-size="74" font-weight="900" fill="none" stroke="#fff8d8" stroke-opacity=".55" stroke-width="1.4">${ch}</text>
      </svg><b></b></div>`; });

  const css = `
#hubRam{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden;border-radius:18px}
#hubRam *{pointer-events:none}
#hubRam .rmSky{position:absolute;left:0;right:0;top:0;height:27%;background:linear-gradient(180deg,rgba(10,14,52,.92),rgba(36,28,96,.72) 40%,rgba(150,70,120,.32) 75%,rgba(255,140,80,0));mix-blend-mode:multiply}
#hubRam .rmGlow{position:absolute;left:0;right:0;top:12%;height:16%;background:linear-gradient(180deg,rgba(255,170,90,0),rgba(255,160,90,.18),rgba(255,170,90,0));mix-blend-mode:screen}
#hubRam .rmStars i{position:absolute;width:calc(.55cqw * var(--s));aspect-ratio:1;border-radius:50%;background:#fff;box-shadow:0 0 .8cqw #fff8c0;animation:rmTw 3s ease-in-out infinite}
@keyframes rmTw{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}
#hubRam .rmMoon{position:absolute;left:58.1%;top:1.2%;width:5.6cqw;margin-left:-2.8cqw;filter:drop-shadow(0 0 1.4cqw rgba(255,230,140,.7));animation:rmBob 6s ease-in-out infinite alternate}
@keyframes rmBob{to{transform:translateY(.6cqw) rotate(-4deg)}}
#hubRam .rmLights{position:absolute;left:0;top:0;width:100%;height:10%}
#hubRam .rmLights circle{animation:rmBl 2.1s ease-in-out infinite alternate;filter:drop-shadow(0 0 3px currentColor)}
@keyframes rmBl{from{opacity:.45}to{opacity:1}}
#hubRam .rmLan{position:absolute;top:0;width:6.6cqw;margin-left:-3.3cqw;transform-origin:50% 0;animation:rmSw 3.6s ease-in-out infinite alternate}
#hubRam .rmLan b{display:block;width:2px;margin:0 auto;height:var(--len);background:#c9a14a}
#hubRam .rmLan svg{display:block;width:100%;height:auto;filter:drop-shadow(0 0 1.2cqw rgba(255,200,90,.75))}
#hubRam .rmLan .fl{animation:rmFl .9s ease-in-out infinite alternate}
@keyframes rmSw{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
@keyframes rmFl{from{opacity:.55;r:5}to{opacity:1;r:7}}
#hubRam .rmTag{position:absolute;right:31%;top:2.6%;display:flex;flex-direction:column;align-items:center;gap:.2cqw;padding:.7cqw 2.2cqw .8cqw;border-radius:1.6cqw;background:linear-gradient(180deg,rgba(20,24,70,.85),rgba(40,30,90,.8));border:.22cqw solid #d4af37;box-shadow:0 .4cqw 1.4cqw rgba(0,0,0,.45),inset 0 0 1cqw rgba(212,175,55,.35);color:#fff3c4;text-shadow:0 .2cqw .6cqw rgba(0,0,0,.6);font:700 1.7cqw/1.1 Georgia,serif;font-style:italic}
#hubRam .rmTag .ar{font:700 3cqw/1.1 'Amiri','Scheherazade New','Traditional Arabic',serif;font-style:normal;color:#ffe680}
#hubRam .rmBal{position:absolute;width:5.2cqw;margin-left:-2.6cqw;transform-origin:50% calc(100% + 0px);animation:rmWav 3s ease-in-out infinite alternate}
#hubRam .rmBal svg{display:block;width:100%;height:auto;overflow:visible;font-family:'Baloo 2','Arial Rounded MT Bold','Arial Black',system-ui,sans-serif;filter:drop-shadow(0 .35cqw .5cqw rgba(0,0,0,.35)) drop-shadow(0 0 .6cqw rgba(255,214,90,.45))}
#hubRam .rmBal b{position:absolute;left:50%;top:92%;width:1px;height:calc(var(--len) * 6.2);background:linear-gradient(rgba(255,240,200,.9),rgba(255,240,200,.55));transform-origin:top}
@keyframes rmWav{0%{transform:rotate(-4deg) translateY(0)}50%{transform:rotate(1deg) translateY(-.35cqw)}100%{transform:rotate(4deg) translateY(.15cqw)}}
@media (prefers-reduced-motion:reduce){#hubRam *{animation:none!important}}`;
  function put() {
    const po = document.querySelector('#hub .hPoster'); if (!po) return setTimeout(put, 300);
    if (document.getElementById('hubRam')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'hubRam'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = h; po.appendChild(d);
    // the welcome banner can greet with the month too
    window.RAMADAN_ON = true;
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', put) : put();
})();

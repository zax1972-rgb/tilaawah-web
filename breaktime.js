/* Break time! – one shared allowance of play time for all the fruit games, earned by reading today.
   15 minutes of reading → 3 minutes of play · 30 minutes → 5 more · 1 hour → 10 more · 2 hours → 15 more.
   Teachers and Ex-Students: always open, no time limit. */
(function () {
  const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const p2 = (n) => String(n).padStart(2, '0'), today = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const STEPS = [[15 * 60, 3 * 60], [30 * 60, 5 * 60], [60 * 60, 10 * 60], [120 * 60, 15 * 60]];
  const free = () => { const OPT = J('qr.opt', {}), CLS = J('qr.cls', {}), FBS = J('qr.fbS', {}); return OPT.role === 'teacher' || !!FBS.tch || /ex[\s-]*students?/i.test(CLS.cname || ''); };
  const read = () => { const d = (J('qr.log', {})[today()]) || {}; return Math.max(0, (d.t || 0) - (d.qg || 0)); };
  const day = () => { const b = J('qr.brk', {}); return b.d === today() ? b : { d: today(), s: 0 }; };
  const earned = (r = read()) => STEPS.reduce((a, [n, g]) => a + (r >= n ? g : 0), 0);
  const left = () => free() ? Infinity : Math.max(0, earned() - day().s);
  const next = () => { const r = read(); const s = STEPS.find(([n]) => r < n); return s ? { need: s[0] - r, at: s[0], mins: s[1] / 60 } : null; };
  const add = (sec) => { if (free() || !(sec > 0)) return; const b = day(); b.s += sec; try { localStorage.setItem('qr.brk', JSON.stringify(b)); } catch (e) { } };
  const nice = (s) => { if (s >= 3600) { const h = s / 3600; return (h === 1 ? '1 hour' : h + ' hours'); } return Math.round(s / 60) + ' minutes'; };
  const lockText = () => { const n = next(); return n ? `Break time is over for now. Read the Qaaidah, the Bridge or the Qur'an until you reach ${nice(n.at)} today (${Math.ceil(n.need / 60)} minutes to go) for ${n.mins} more minutes of play.` : "That's all your break time for today – well done! Your best scores stay in the class league. Come back tomorrow after your reading."; };
  window.BREAK = { STEPS, get FREE() { return free(); }, get inClass() { return !!J('qr.cls', {}).cid; }, read, earned, left, next, add, lockText, nice };
})();

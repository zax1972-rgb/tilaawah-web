/* Reading timer for the Audio Qaaidah and Bridge to Quraan pages.
   The microphone listens for the child's voice; every second their voice is heard
   (with a short allowance for pauses between words) counts as reading time.
   The time is added to the same daily log the Qur'an part of the app uses (localStorage "qr.log"),
   so it shows in "Reading time today", the statistics and the class league.
   Usage: Reading.init({ book: 'qd', name: 'Qaaidah', mount: element }) */
(function () {
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const getLog = () => { try { return JSON.parse(localStorage.getItem('qr.log')) || {}; } catch (e) { return {}; } };
  function addSecs(book, n) {
    if (!n) return;
    const log = getLog(), k = today(), d = log[k] || (log[k] = { t: 0, v: [] });
    d.t = (d.t || 0) + n; d[book] = (d[book] || 0) + n;
    try { localStorage.setItem('qr.log', JSON.stringify(log)); } catch (e) {}
  }
  const todayOf = (book) => { const d = getLog()[today()] || {}; return { book: d[book] || 0, all: d.t || 0 }; };
  const fmt = (s) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };

  const css = `
#rdBtn{display:inline-flex;align-items:center;gap:6px;font-weight:600;background:#1f4d3a;color:#fff;border-color:#1f4d3a}
#rdBtn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
#rdBtn.on{background:#b3261e;border-color:#b3261e}
#rdBar{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:10px;
 padding:9px 16px 9px 12px;border-radius:999px;background:#fffdf6;color:#1b1b1b;border:1px solid #d9d3c2;box-shadow:0 6px 24px #0003;font:600 14px system-ui,sans-serif;white-space:nowrap}
#rdBar[hidden]{display:none}
#rdBar .dot{width:14px;height:14px;border-radius:50%;background:#b9b3a2;transition:background .15s,box-shadow .15s}
#rdBar.heard .dot{background:#2e9e5b;box-shadow:0 0 0 6px #2e9e5b33}
#rdBar small{font-weight:500;color:#6c6656}
#rdBar b{font-variant-numeric:tabular-nums;font-size:16px}
.hs.rdOn{background:rgba(255,196,0,.38)!important;outline:3px solid #e89a00!important;outline-offset:-1px;box-shadow:0 0 0 4px #ffd34d66;transition:background .15s}
.hs.rdNext{outline:2px dashed #e89a00!important;outline-offset:-1px}
#rdToast{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:60;background:#222;color:#fff;padding:9px 14px;border-radius:10px;font:14px system-ui,sans-serif;max-width:90vw;text-align:center;opacity:0;transition:opacity .25s;pointer-events:none}
#rdToast.show{opacity:1}
@media (prefers-color-scheme:dark){#rdBar{background:#1f2522;color:#eee;border-color:#3a443f}#rdBar small{color:#a9a492}}`;

  function toast(msg, ms) {
    let t = document.getElementById('rdToast'); if (!t) { t = document.createElement('div'); t.id = 'rdToast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms || 3500);
  }

  const Reading = {
    init(o) {
      this.book = o.book; this.name = o.name || 'Reading'; this.o = o;
      // while reading, tapping a box chooses where the highlight starts (it does not play the sound)
      document.addEventListener('click', (e) => {
        if (!this.on || !this.o.seq) return; const b = e.target.closest && e.target.closest('.hs'); if (!b) return;
        e.stopPropagation(); e.preventDefault(); this.setNext(b);
      }, true);
      const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      const b = document.createElement('button'); b.id = 'rdBtn'; b.type = 'button';
      b.innerHTML = '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Read</span>';
      b.title = 'Read aloud: the time you spend reading is counted for today';
      b.onclick = () => (this.on ? this.stop() : this.start());
      (o.mount || document.body).appendChild(b); this.btn = b;
      const bar = document.createElement('div'); bar.id = 'rdBar'; bar.hidden = true;
      bar.innerHTML = '<span class="dot"></span><span><small>' + this.name + ' today</small> <b class="t">0:00</b></span>';
      document.body.appendChild(bar); this.bar = bar;
      addEventListener('pagehide', () => this.flush());
      document.addEventListener('visibilitychange', () => { if (document.hidden && this.on) this.stop(true); });
    },
    async start() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('This browser cannot use the microphone.'); return; }
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      } catch (e) { toast('Please allow the microphone so your reading time can be counted.', 4500); return; }
      const AC = window.AudioContext || window.webkitAudioContext; this.ac = new AC();
      if (this.ac.state === 'suspended') try { await this.ac.resume(); } catch (e) {}
      const src = this.ac.createMediaStreamSource(this.stream), an = this.ac.createAnalyser();
      an.fftSize = 2048; src.connect(an); this.an = an;
      this.buf = new Float32Array(an.fftSize); this.freq = new Uint8Array(an.frequencyBinCount);
      this.floor = 0.004; this.lastVoice = 0; this.started = performance.now(); this.pending = 0; this.acc = 0; this.voicedRun = 0;
      this.seq = o_seq(this.o); this.idx = -1; this.cur = null;
      if (this.seq.length) { const st = this.o.startAt ? this.o.startAt() : this.seq[0]; this.setNext(st || this.seq[0]); }
      this.on = true; this.btn.classList.add('on'); this.btn.querySelector('span').textContent = 'Done';
      this.bar.hidden = false; this.show();
      this.loop = setInterval(() => this.tick(), 100);
      this.sec = setInterval(() => this.second(), 1000);
      toast('Listening — read aloud. Your time counts while your voice is heard.', 3000);
    },
    stop(quiet) {
      if (!this.on) return;
      this.on = false; clearInterval(this.loop); clearInterval(this.sec);
      try { this.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
      try { this.ac.close(); } catch (e) {}
      this.flush(); this.btn.classList.remove('on'); this.btn.querySelector('span').textContent = 'Read';
      this.bar.classList.remove('heard'); this.mark(null); this.markNext(null);
      const s = todayOf(this.book).book;
      if (!quiet) toast(`Well done! ${this.name} time today: ${fmt(s)}`, 3500);
      setTimeout(() => { if (!this.on) this.bar.hidden = true; }, 2500);
    },
    // voice check every 100 ms: loud enough above the room's noise, and with most energy in the voice range (not a clap or a hum)
    tick() {
      const an = this.an; an.getFloatTimeDomainData(this.buf);
      let s = 0; for (let i = 0; i < this.buf.length; i++) s += this.buf[i] * this.buf[i];
      const rms = Math.sqrt(s / this.buf.length);
      an.getByteFrequencyData(this.freq);
      const hz = this.ac.sampleRate / an.fftSize; let voice = 0, all = 0;
      for (let i = 1; i < this.freq.length; i++) { const f = i * hz, e = this.freq[i]; all += e; if (f >= 90 && f <= 3500) voice += e; }
      const voiceShare = all ? voice / all : 0;
      const loud = rms > Math.max(this.floor * 2.6, 0.006);
      if (!loud) this.floor = this.floor * 0.97 + rms * 0.03;          // learn the room's background noise while quiet
      else this.floor = Math.min(this.floor * 1.002, 0.05);
      const voiced = loud && voiceShare > 0.6;
      this.voicedRun = voiced ? this.voicedRun + 1 : 0;
      if (this.voicedRun >= 2) {                                        // at least 0.2 s of voice, so a knock or a clap is ignored
        const now = performance.now();
        // a new word or letter starts after a short silence: the highlight moves on one box (a rough guide, not a check)
        if (now - this.lastVoice > 300 && now - (this.movedAt || 0) > 450) { this.movedAt = now; this.advance(); }
        this.lastVoice = now;
      }
      this.bar.classList.toggle('heard', performance.now() - this.lastVoice < 400);
    },
    second() {
      const now = performance.now(), since = now - this.lastVoice;
      if (this.lastVoice && since < 2500) { this.pending++; this.show(); }   // pauses of up to 2.5 s between words still count
      if (this.pending >= 5) this.flush();
      if ((this.lastVoice ? since : now - this.started) > 30000) {
        this.stop(true); toast('Microphone switched off: no reading heard for 30 seconds. Tap Read to carry on.', 4500);
      }
    },
    // ---- the highlight that follows the reading ----
    setNext(el) { if (!this.seq) return; const i = this.seq.indexOf(el); if (i < 0) return; this.idx = i - 1; this.mark(null); this.markNext(el); },
    advance() {
      if (!this.seq || !this.seq.length) return;
      this.idx = Math.min(this.idx + 1, this.seq.length - 1);
      const el = this.seq[this.idx]; this.mark(el); this.markNext(null);
      const r = el.getBoundingClientRect(), top = 70, bot = innerHeight - 80;
      if (r.top < top || r.bottom > bot) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      if (this.o.onMove) try { this.o.onMove(el); } catch (e) {}
    },
    mark(el) { if (this.cur) this.cur.classList.remove('rdOn'); this.cur = el; if (el) el.classList.add('rdOn'); },
    markNext(el) { if (this.nx) this.nx.classList.remove('rdNext'); this.nx = el; if (el) el.classList.add('rdNext'); },
    flush() { if (this.pending) { addSecs(this.book, this.pending); this.pending = 0; } },
    show() { const t = todayOf(this.book).book + (this.pending || 0); this.bar.querySelector('.t').textContent = fmt(t); }
  };
  function o_seq(o) { try { return o.seq ? Array.from(o.seq()) : []; } catch (e) { return []; } }
  window.Reading = Reading;
})();

/* Cleans a voice recording before it is trimmed and saved (used by the recording panels).
   1. Learns the background sound (hiss, hum, room noise) from the quietest moments of the recording, usually the pauses.
   2. Takes that sound out of every moment (spectral noise reduction, smoothed so it doesn't "warble").
   3. Makes the voice a little clearer: less boom in the low-middle, a little more presence where the letters are formed. */
(function () {
  function fft(re, im) {   // in-place radix-2 FFT
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a), h = len >> 1;
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0;
        for (let k = 0; k < h; k++) { const p = i + k, q = p + h, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
          re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
  }
  function denoise(x, SR) {
    const N = 1024, H = 256, B = N / 2 + 1, w = new Float32Array(N);
    for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
    const T = Math.max(1, Math.ceil((x.length + N) / H)), pad = new Float32Array(T * H + N); pad.set(x, N / 2);
    const P = new Array(T), E = new Float32Array(T), re = new Float32Array(N), im = new Float32Array(N), R = [], I = [];
    for (let t = 0; t < T; t++) {
      for (let i = 0; i < N; i++) { re[i] = pad[t * H + i] * w[i]; im[i] = 0; }
      fft(re, im); const p = new Float32Array(B); let s = 0;
      for (let k = 0; k < B; k++) { p[k] = re[k] * re[k] + im[k] * im[k]; s += p[k]; }
      P[t] = p; E[t] = s; R.push(re.slice(0, B)); I.push(im.slice(0, B));
    }
    // the background: the quietest 15% of moments
    const ord = [...E.keys()].sort((a, b) => E[a] - E[b]), q = ord.slice(0, Math.max(3, Math.floor(T * 0.15))), Nz = new Float32Array(B);
    for (const t of q) for (let k = 0; k < B; k++) Nz[k] += P[t][k] / q.length;
    const out = new Float32Array(pad.length), norm = new Float32Array(pad.length), G = new Float32Array(B), prev = new Float32Array(B).fill(1), floor = 0.06;
    for (let t = 0; t < T; t++) {
      for (let k = 0; k < B; k++) { const snr = P[t][k] / (Nz[k] + 1e-12); G[k] = Math.max(floor, 1 - 2.2 / Math.max(snr, 1e-6)); }
      for (let k = 1; k < B - 1; k++) prev[k] = Math.max((G[k - 1] + 2 * G[k] + G[k + 1]) / 4, prev[k] * 0.55);   // smooth across pitch and time
      for (let i = 0; i < N; i++) { re[i] = 0; im[i] = 0; }
      for (let k = 0; k < B; k++) { const g = prev[k]; re[k] = R[t][k] * g; im[k] = I[t][k] * g; if (k && k < N / 2) { re[N - k] = re[k]; im[N - k] = -im[k]; } }
      for (let i = 0; i < N; i++) im[i] = -im[i]; fft(re, im);   // inverse FFT
      for (let i = 0; i < N; i++) { const o = t * H + i; out[o] += re[i] / N * w[i]; norm[o] += w[i] * w[i]; }
    }
    const y = new Float32Array(x.length);
    for (let i = 0; i < x.length; i++) { const o = i + N / 2; y[i] = norm[o] > 1e-6 ? out[o] / norm[o] : 0; }
    return y;
  }
  function biquad(x, SR, f, gainDb, Q) {   // peaking EQ (RBJ)
    const A = Math.pow(10, gainDb / 40), w0 = 2 * Math.PI * f / SR, al = Math.sin(w0) / (2 * Q), c = Math.cos(w0);
    const b0 = 1 + al * A, b1 = -2 * c, b2 = 1 - al * A, a0 = 1 + al / A, a1 = -2 * c, a2 = 1 - al / A;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = x[i], o = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = v; y2 = y1; y1 = o; x[i] = o; }
    return x;
  }
  window.RecClean = function (x, SR) {
    if (x.length < SR * 0.3) return x;
    let y = denoise(x, SR);
    y = biquad(y, SR, 280, -2.5, 0.9);    // less boom
    y = biquad(y, SR, 3200, 3, 0.8);      // clearer letters
    return y;
  };
})();

// MAPA DECODED · audio en vivo "de uno a muchos" por retransmisión (sin conexión directa entre equipos)
// El presentador graba su micrófono, lo comprime (IMA ADPCM, 12 kHz, ~48 kbit/s) en trozos de 0,5 s
// y los escribe en Firebase Realtime Database; cada espectador los lee y los reproduce con Web Audio.
// Funciona en cualquier red (solo usa HTTPS/WebSocket de Firebase), también en iPhone.

const RATE = 12000;          // muestras por segundo enviadas
const CHUNK = RATE / 2;      // 0,5 s por trozo
const LEAD = 0.45;           // colchón de reproducción (s)

// ---------- IMA ADPCM ----------
const IDX = [-1, -1, -1, -1, 2, 4, 6, 8, -1, -1, -1, -1, 2, 4, 6, 8];
const STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function encode(pcm, st) {
  const out = new Uint8Array(Math.ceil(pcm.length / 2));
  let pred = st.p, idx = st.i;
  for (let n = 0; n < pcm.length; n++) {
    const step = STEP[idx];
    let diff = pcm[n] - pred, code = 0;
    if (diff < 0) { code = 8; diff = -diff; }
    let dq = step >> 3;
    if (diff >= step) { code |= 4; diff -= step; dq += step; }
    if (diff >= step >> 1) { code |= 2; diff -= step >> 1; dq += step >> 1; }
    if (diff >= step >> 2) { code |= 1; dq += step >> 2; }
    pred = clamp(code & 8 ? pred - dq : pred + dq, -32768, 32767);
    idx = clamp(idx + IDX[code], 0, 88);
    if (n & 1) out[n >> 1] |= code << 4; else out[n >> 1] = code;
  }
  st.p = pred; st.i = idx;
  return out;
}
function decode(bytes, n, p, i) {
  const out = new Float32Array(n);
  let pred = p, idx = i;
  for (let k = 0; k < n; k++) {
    const code = k & 1 ? bytes[k >> 1] >> 4 : bytes[k >> 1] & 15;
    const step = STEP[idx];
    let dq = step >> 3;
    if (code & 4) dq += step; if (code & 2) dq += step >> 1; if (code & 1) dq += step >> 2;
    pred = clamp(code & 8 ? pred - dq : pred + dq, -32768, 32767);
    idx = clamp(idx + IDX[code], 0, 88);
    out[k] = pred / 32768;
  }
  return out;
}
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };

// 1 s de silencio en bucle: en iPhone hace que Web Audio suene aunque el interruptor de silencio esté activo
function silentLoop() {
  const n = 8000, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  const a = document.createElement('audio'); a.loop = true; a.playsInline = true; a.setAttribute('playsinline', ''); a.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  return a;
}

// ---------- presentador ----------
export function createRelayBroadcaster(be, { onLevel } = {}) {
  let stream = null, ctx = null, node = null, src = null, sess = 0, seq = 0, monitorEl = null, muted = false;
  return {
    get on() { return !!stream; },
    async start() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC(); await ctx.resume().catch(() => {});
      src = ctx.createMediaStreamSource(stream);
      node = ctx.createScriptProcessor(4096, 1, 1);
      const ratio = ctx.sampleRate / RATE;
      let pos = 0, acc = new Int16Array(CHUNK), fill = 0, last = 0;
      const st = { p: 0, i: 0 };
      sess = Date.now(); seq = 0;
      node.onaudioprocess = (e) => {
        const x = e.inputBuffer.getChannelData(0);
        let peak = 0;
        for (let k = 0; k < x.length; k++) { const a = Math.abs(x[k]); if (a > peak) peak = a; }
        onLevel && onLevel(muted ? 0 : peak);
        // remuestreo lineal a 12 kHz (la posición fraccionaria continúa entre bloques)
        while (pos < x.length) {
          const i0 = Math.floor(pos), f = pos - i0;
          const s0 = i0 >= 0 ? x[i0] : last, s1 = i0 + 1 < x.length ? x[i0 + 1] : x[x.length - 1];
          const v = muted ? 0 : s0 + (s1 - s0) * f;
          acc[fill++] = clamp(Math.round(v * 32767), -32768, 32767);
          if (fill === CHUNK) {
            const head = { p: st.p, i: st.i };
            const data = encode(acc, st);
            be.relayPush({ s: ++seq, sess, p: head.p, i: head.i, n: CHUNK, d: b64(data), t: Date.now() }).catch(() => {});
            fill = 0;
          }
          pos += ratio;
        }
        pos -= x.length; last = x[x.length - 1];
      };
      src.connect(node); node.connect(ctx.destination); // (la salida del nodo es silencio)
      await be.setState({ audio: { on: true, sess, mode: 'relay' } });
    },
    async stop() {
      try { node && node.disconnect(); src && src.disconnect(); } catch (e) {}
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (ctx) ctx.close().catch(() => {});
      stream = ctx = node = src = null; onLevel && onLevel(0);
      this.monitor(false);
      await be.setState({ audio: { on: false, sess: 0, mode: 'relay' } });
    },
    monitor(v) {
      if (!v || !stream) { if (monitorEl) { monitorEl.srcObject = null; monitorEl.remove(); monitorEl = null; } return false; }
      monitorEl = document.createElement('audio'); monitorEl.autoplay = true; monitorEl.srcObject = stream; document.body.appendChild(monitorEl);
      return true;
    },
    peers: () => 0
  };
}

// ---------- espectador ----------
export function createRelayListener(be, { onStatus } = {}) {
  let want = false, sess = 0, ctx = null, unsub = null, lastSeq = 0, nextT = 0, lastAt = 0, watch = 0, loopEl = null, gain = null;
  const status = (s) => onStatus && onStatus(s);
  function play(c) {
    if (!ctx || c.sess !== sess || c.s <= lastSeq) return;
    if (Date.now() - c.t > 6000 && lastSeq === 0) return; // trozo viejo al conectarse
    lastSeq = c.s; lastAt = Date.now();
    const pcm = decode(unb64(c.d), c.n, c.p, c.i);
    const buf = ctx.createBuffer(1, pcm.length, RATE);
    buf.getChannelData(0).set(pcm);
    const node = ctx.createBufferSource(); node.buffer = buf; node.connect(gain);
    const now = ctx.currentTime;
    if (nextT < now + 0.05 || nextT > now + 2.5) nextT = now + LEAD;
    node.start(nextT); nextT += buf.duration;
    if (ctx.state !== 'running') { ctx.resume().catch(() => {}); status('blocked'); } else status('live');
  }
  function connect(s) {
    close();
    if (!want || !s) { status(want ? 'waiting' : 'off'); return; }
    sess = s; lastSeq = 0; lastAt = Date.now(); status('connecting');
    unsub = be.relayOn(play, (e) => { console.warn('relay', e); status('failed'); });
    clearInterval(watch);
    watch = setInterval(() => { if (want && sess && Date.now() - lastAt > 4000) status('connecting'); }, 1000);
  }
  function close() { clearInterval(watch); unsub && unsub(); unsub = null; }
  return {
    get want() { return want; },
    get blocked() { return !!ctx && ctx.state !== 'running'; },
    resume() { if (loopEl) loopEl.play().catch(() => {}); return ctx ? ctx.resume().then(() => status('live')) : Promise.resolve(); },
    update(a) { const s = a && a.on ? a.sess : 0; if (s !== sess || (!unsub && want && s)) connect(s); else if (!s) { close(); sess = 0; status(want ? 'waiting' : 'off'); } },
    // se llama dentro del toque del usuario
    setWant(v, a) {
      want = v;
      if (v) {
        if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 1.4; gain.connect(ctx.destination); }
        ctx.resume().catch(() => {});
        const o = ctx.createBufferSource(); o.buffer = ctx.createBuffer(1, 1, 22050); o.connect(ctx.destination); o.start(0);
        if (!loopEl) loopEl = silentLoop();
        loopEl.play().catch(() => {});
        sess = 0; this.update(a);
      } else { close(); sess = 0; if (loopEl) loopEl.pause(); status('off'); }
    }
  };
}

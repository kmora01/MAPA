// MAPA DECODED · audio en vivo del presentador (WebRTC, señalización por Firestore)
// El espectador pide el audio (oferta solo-recepción) y el presentador responde con su micrófono.
// Sin renegociar: silenciar / reanudar el micrófono es replaceTrack().
const ICE = [
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
  // retransmisión pública y gratuita (Open Relay) para redes que bloquean la conexión directa
  { urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turn:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject' }
];
// 0,1 s de silencio: reproducirlo al tocar el parlante "desbloquea" el audio en Safari (iPhone)
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const BITRATE = 32000;

// espera a que termine la recolección de candidatos (sin trickle: una sola escritura por lado)
function gathered(pc, ms = 4000) {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((res) => {
    const t = setTimeout(res, ms);
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } });
  });
}

// ---------- presentador ----------
export function createBroadcaster(be, { onLevel, onPeers } = {}) {
  const peers = new Map(); // uid -> { pc, sess }
  let stream = null, track = null, sess = 0, unsub = null, meterRAF = 0, monitorEl = null;
  const report = () => onPeers && onPeers([...peers.values()].filter((p) => p.pc.connectionState === 'connected').length);

  async function answer(uid, d) {
    const old = peers.get(uid);
    if (old && old.sess === d.sess && old.offerAt === d.offerAt) return;
    if (old) old.pc.close();
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const rec = { pc, sess: d.sess, offerAt: d.offerAt };
    peers.set(uid, rec);
    pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState) && peers.get(uid) === rec) peers.delete(uid); report(); };
    try {
      await pc.setRemoteDescription({ type: 'offer', sdp: d.offer });
      const tr = pc.getTransceivers().find((t) => t.receiver.track.kind === 'audio');
      if (tr) {
        tr.direction = 'sendonly';
        await tr.sender.replaceTrack(track);
        const p = tr.sender.getParameters(); p.encodings = [{ ...(p.encodings && p.encodings[0]), maxBitrate: BITRATE }];
        tr.sender.setParameters(p).catch(() => {});
      }
      await pc.setLocalDescription(await pc.createAnswer());
      await gathered(pc);
      await be.rtcPut(uid, { answer: pc.localDescription.sdp, sess: d.sess, offerAt: d.offerAt });
    } catch (e) { console.warn('rtc answer', e); pc.close(); peers.delete(uid); }
  }

  function meter() {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const an = ac.createAnalyser(); an.fftSize = 512;
      ac.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize);
      const loop = () => {
        an.getByteTimeDomainData(buf);
        let m = 0; for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128));
        onLevel && onLevel(track && track.enabled ? m / 128 : 0);
        meterRAF = requestAnimationFrame(loop);
      };
      loop();
      return ac;
    } catch (e) { return null; }
  }
  let ac = null;

  return {
    get on() { return !!track; },
    async start() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
      track = stream.getAudioTracks()[0];
      ac = meter();
      sess = Date.now();
      await be.setState({ audio: { on: true, sess, mode: 'rtc' } });
      unsub = be.rtcAll((list) => list.forEach(({ id, data }) => { if (data.offer && data.sess === sess && !data.answer) answer(id, data); }));
    },
    async stop() {
      unsub && unsub(); unsub = null;
      peers.forEach((p) => p.pc.close()); peers.clear(); report();
      if (stream) stream.getTracks().forEach((t) => t.stop());
      stream = track = null; cancelAnimationFrame(meterRAF); onLevel && onLevel(0);
      if (ac) ac.close().catch(() => {}); ac = null;
      this.monitor(false);
      await be.setState({ audio: { on: false, sess: 0 } });
    },
    // escucharse a sí mismo (con audífonos)
    monitor(v) {
      if (!v || !stream) { if (monitorEl) { monitorEl.srcObject = null; monitorEl.remove(); monitorEl = null; } return false; }
      monitorEl = document.createElement('audio'); monitorEl.autoplay = true; monitorEl.srcObject = stream; document.body.appendChild(monitorEl);
      return true;
    },
    peers: () => peers.size
  };
}

// ---------- espectador ----------
export function createListener(be, uid, { onStatus, onDiag } = {}) {
  let pc = null, sess = 0, want = false, unsub = null, retry = 0, watch = 0;
  const el = document.createElement('audio');
  el.autoplay = true; el.playsInline = true; document.body.appendChild(el);
  const status = (s) => onStatus && onStatus(s);

  async function connect(s) {
    close();
    if (!want || !s) { status(want ? 'waiting' : 'off'); return; }
    sess = s; status('connecting');
    pc = new RTCPeerConnection({ iceServers: ICE });
    pc.addTransceiver('audio', { direction: 'recvonly' });
    pc.ontrack = (e) => { el.removeAttribute('src'); el.srcObject = e.streams[0] || new MediaStream([e.track]); el.muted = false; el.play().then(() => { if (pc && pc.connectionState === 'connected') status('live'); }).catch(() => status('blocked')); };
    pc.oniceconnectionstatechange = () => { onDiag && onDiag(pc ? pc.iceConnectionState : 'closed'); };
    pc.onconnectionstatechange = () => {
      const st = pc && pc.connectionState;
      if (st === 'connected') { retry = 0; status(el.paused ? 'blocked' : 'live'); }
      if (st === 'failed' && retry < 3) { retry++; setTimeout(() => connect(sess), 1500 * retry); }
      else if (st === 'failed') status('failed');
    };
    await pc.setLocalDescription(await pc.createOffer());
    await gathered(pc);
    const offerAt = Date.now();
    const mine = pc;
    unsub = be.rtcOn(uid, async (d) => {
      if (!d || mine !== pc || d.sess !== sess || d.offerAt !== offerAt || !d.answer || pc.remoteDescription) return;
      try { await pc.setRemoteDescription({ type: 'answer', sdp: d.answer }); } catch (e) { console.warn('rtc', e); }
    });
    await be.rtcPut(uid, { offer: pc.localDescription.sdp, answer: '', sess, offerAt });
    // si el presentador no responde en 8 s (o no conecta en 15 s), se vuelve a pedir
    clearTimeout(watch);
    watch = setTimeout(() => { if (mine === pc && want && sess && pc.connectionState !== 'connected') connect(sess); }, pc.remoteDescription ? 15000 : 8000);
  }
  function close() { clearTimeout(watch); unsub && unsub(); unsub = null; if (pc) pc.close(); pc = null; el.srcObject = null; }

  return {
    get want() { return want; },
    // estado de la charla: { on, sess }
    update(a) { const s = a && a.on ? a.sess : 0; if (s !== sess || (!pc && want && s)) connect(s); else if (!s) { close(); sess = 0; status(want ? 'waiting' : 'off'); } },
    // se llama dentro del toque del usuario: deja el elemento de audio autorizado para sonar
    unlock() {
      try { if (!el.srcObject) { el.src = SILENT; } el.muted = false; const p = el.play(); if (p) p.catch(() => {}); } catch (e) {}
      try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { const ac = new AC(); ac.resume().then(() => ac.close()).catch(() => {}); } } catch (e) {}
    },
    get blocked() { return !!el.srcObject && el.paused; },
    resume() { el.muted = false; return el.play().then(() => status('live')).catch(() => status('blocked')); },
    setWant(v, a) { want = v; el.muted = !v; if (v) { this.unlock(); this.update(a); } else { close(); sess = 0; status('off'); } }
  };
}

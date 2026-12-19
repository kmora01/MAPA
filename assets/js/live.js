// MAPA DECODED · capa en vivo: Firebase (Auth + Firestore) o modo demo local (?demo)
import { firebaseConfig, ADMIN_USER, USER_DOMAIN } from './firebase-config.js';

export const ADMIN_EMAIL = `${ADMIN_USER}@${USER_DOMAIN}`;
export const toEmail = (u) => `${u.trim().toLowerCase()}@${USER_DOMAIN}`;
const isAdminUser = (u) => !!u && (u.email || '').toLowerCase() === ADMIN_EMAIL;

const ERR = {
  'auth/email-already-in-use': 'Ese usuario ya existe. Elige otro o inicia sesión.',
  'auth/invalid-credential': 'Usuario o contraseña incorrectos.',
  'auth/wrong-password': 'Usuario o contraseña incorrectos.',
  'auth/user-not-found': 'Usuario o contraseña incorrectos.',
  'auth/invalid-email': 'Usuario no válido: usa letras, números, punto o guion.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/too-many-requests': 'Demasiados intentos. Espera un momento.',
  'auth/popup-closed-by-user': 'Se cerró la ventana de Google antes de terminar.',
  'auth/cancelled-popup-request': 'Se canceló el inicio con Google.',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite ventanas emergentes.',
  'auth/unauthorized-domain': 'Este dominio no está autorizado para iniciar sesión con Google.',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet.'
};
export const errText = (e) => ERR[e && e.code] || (e && e.message) || 'Algo salió mal.';

// ================= Firebase =================
async function firebaseBackend() {
  const F = await import('./firebase.bundle.js');
  const app = F.initializeApp(firebaseConfig);
  const auth = F.getAuth(app);
  await F.setPersistence(auth, F.browserLocalPersistence).catch(() => {});
  const db = F.getFirestore(app);
  // ?emu = pruebas locales contra los emuladores de Firebase (no afecta el sitio publicado)
  const EMU = new URLSearchParams(location.search).has('emu') && ['localhost', '127.0.0.1'].includes(location.hostname);
  if (EMU) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  // Realtime Database solo para el audio en vivo (se abre al usarlo)
  let rdb = null;
  const RDB = () => {
    if (rdb) return rdb;
    rdb = F.getDatabase(app);
    if (EMU) F.connectDatabaseEmulator(rdb, '127.0.0.1', 9000);
    return rdb;
  };
  const stateRef = F.doc(db, 'live', 'state');
  const toMs = (v) => (v && typeof v.toMillis === 'function' ? v.toMillis() : v || 0);
  const norm = (d) => {
    if (!d) return {};
    const s = { ...d };
    if (s.poll) s.poll = { ...s.poll, endsAt: toMs(s.poll.endsAt) };
    if (s.adminAt) s.adminAt = toMs(s.adminAt);
    return s;
  };
  let user = null;
  return {
    mode: 'firebase',
    onUser(cb) {
      return F.onAuthStateChanged(auth, (u) => {
        user = u;
        cb(u ? { uid: u.uid, name: u.displayName || (u.email || '').split('@')[0], email: u.email, admin: isAdminUser(u) } : null);
      });
    },
    async register(name, username, pass) {
      const cred = await F.createUserWithEmailAndPassword(auth, toEmail(username), pass);
      await F.updateProfile(cred.user, { displayName: name });
      await F.setDoc(F.doc(db, 'users', cred.user.uid), { name, username: username.toLowerCase(), provider: 'password', created: F.serverTimestamp() }, { merge: true }).catch(() => {});
      return cred.user;
    },
    async login(username, pass) { return (await F.signInWithEmailAndPassword(auth, toEmail(username), pass)).user; },
    async google() {
      const p = new F.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      const cred = await F.signInWithPopup(auth, p);
      await F.setDoc(F.doc(db, 'users', cred.user.uid), { name: cred.user.displayName || '', provider: 'google', lastSeen: F.serverTimestamp() }, { merge: true }).catch(() => {});
      return cred.user;
    },
    logout: () => F.signOut(auth),
    onState(cb) { return F.onSnapshot(stateRef, (s) => cb(norm(s.data())), (e) => console.warn('state', e)); },
    async getState() { const s = await F.getDoc(stateRef); return norm(s.data()); },
    setState(patch) {
      const p = { ...patch };
      if (p.poll) p.poll = { ...p.poll, endsAt: F.Timestamp.fromMillis(p.poll.endsAt || 0) };
      p.updated = F.serverTimestamp();
      return F.setDoc(stateRef, p, { merge: true });
    },
    setResult(caseId, res) { return F.updateDoc(stateRef, { [`results.${caseId}`]: res }); },
    vote(pollId, opt, name) {
      return F.setDoc(F.doc(db, 'polls', pollId, 'votes', user.uid), { opt, at: F.serverTimestamp(), name: (name || '').slice(0, 60) });
    },
    async myVote(pollId) {
      try { const s = await F.getDoc(F.doc(db, 'polls', pollId, 'votes', user.uid)); return s.exists() ? s.data().opt : null; } catch (e) { return null; }
    },
    onVotes(pollId, cb) {
      return F.onSnapshot(F.collection(db, 'polls', pollId, 'votes'), (qs) => { const v = []; qs.forEach((d) => { const x = d.data(); v.push({ id: d.id, opt: x.opt, name: x.name, at: toMs(x.at) }); }); cb(v); }, (e) => console.warn('votes', e));
    },
    onUsers(cb) {
      return F.onSnapshot(F.collection(db, 'users'), (qs) => { const v = []; qs.forEach((d) => { const x = d.data(); v.push({ id: d.id, name: x.name || '', username: x.username || '', provider: x.provider || '', at: toMs(x.created || x.lastSeen) }); }); cb(v); }, (e) => { console.warn('users', e); cb(null, e); });
    },
    heartbeat(name) { return F.setDoc(F.doc(db, 'presence', user.uid), { name: (name || '').slice(0, 60), at: F.serverTimestamp() }, { merge: true }).catch(() => {}); },
    // diferencia entre el reloj de este equipo y el del servidor (para el cronómetro de las votaciones)
    async clockOffset(name) {
      try {
        const t0 = Date.now(); const ref = F.doc(db, 'presence', user.uid);
        await F.setDoc(ref, { name: (name || '').slice(0, 60), at: F.serverTimestamp() }, { merge: true });
        const d = await F.getDoc(ref); const t1 = Date.now();
        const at = toMs(d.data().at); return at ? at - (t0 + t1) / 2 : 0;
      } catch (e) { return 0; }
    },
    // el presentador avisa que está conectado; si deja de avisar, los espectadores vuelven a la diapositiva 1
    adminPing(on = true) { return F.setDoc(stateRef, { adminOn: on, adminAt: F.serverTimestamp() }, { merge: true }).catch(() => {}); },
    resetResults() { return F.updateDoc(stateRef, { results: {}, poll: { open: false, caseId: '', case: '', endsAt: F.Timestamp.fromMillis(0) }, updated: F.serverTimestamp() }); },
    onPresence(cb) {
      return F.onSnapshot(F.collection(db, 'presence'), (qs) => { const v = []; qs.forEach((d) => v.push({ id: d.id, at: toMs(d.data().at) })); cb(v); }, (e) => console.warn('presence', e));
    },
    // señalización WebRTC del audio en vivo
    // Señalización del audio con las reglas ya publicadas (sin colección nueva):
    // la oferta del espectador va en su documento presence/{uid} (solo lo lee el presentador)
    // y la respuesta del presentador en live/rtc-{uid}.
    rtcPut(uid, data) {
      if ('offer' in data) return F.setDoc(F.doc(db, 'presence', uid), { rtc: data }, { merge: true });
      return F.setDoc(F.doc(db, 'live', 'rtc-' + uid), data, { merge: true });
    },
    // audio por retransmisión: anillo de 12 trozos en audio/c/{n}
    relayCheck(ms = 7000) { return Promise.race([F.dbSet(F.dbRef(RDB(), 'audio/ping'), Date.now()).then(() => true), new Promise((r) => setTimeout(() => r(false), ms))]).catch(() => false); },
    relayPush(c) { return F.dbSet(F.dbRef(RDB(), 'audio/c/' + (c.s % 12)), c); },
    relayOn(cb, onErr) {
      const r = F.dbRef(RDB(), 'audio/c');
      const f = (snap) => { const v = snap.val(); if (v) cb(v); };
      const u1 = F.onChildAdded(r, f, onErr), u2 = F.onChildChanged(r, f, onErr);
      return () => { u1(); u2(); };
    },
    rtcOn(uid, cb) { return F.onSnapshot(F.doc(db, 'live', 'rtc-' + uid), (d) => cb(d.data() || null), (e) => console.warn('rtc', e)); },
    rtcAll(cb) { return F.onSnapshot(F.collection(db, 'presence'), (qs) => { const v = []; qs.forEach((d) => { const r = d.data().rtc; if (r) v.push({ id: d.id, data: r }); }); cb(v); }, (e) => console.warn('rtc', e)); }
  };
}

// ================= Demo local (misma API; varias pestañas del mismo navegador) =================
function demoBackend() {
  const bc = new BroadcastChannel('mapa-demo');
  const K = 'mapa-demo-';
  // memoria compartida por mensaje: localStorage entre pestañas puede llegar tarde
  const mem = {};
  const get = (k, d) => { if (k in mem) return mem[k] ?? d; try { return JSON.parse(localStorage.getItem(K + k)) ?? d; } catch (e) { return d; } };
  const put = (k, v, also) => { mem[k] = v; localStorage.setItem(K + k, JSON.stringify(v)); bc.postMessage({ k, v, also }); subs.forEach((s) => (s.k === k || s.k === also) && s.cb()); };
  const subs = [];
  bc.onmessage = (e) => { if ('v' in e.data) mem[e.data.k] = e.data.v; subs.forEach((s) => (s.k === e.data.k || s.k === e.data.also) && s.cb()); };
  const sub = (k, cb) => { const s = { k, cb }; subs.push(s); setTimeout(cb, 0); return () => subs.splice(subs.indexOf(s), 1); };
  const sess = () => JSON.parse(sessionStorage.getItem(K + 'user') || 'null');
  let userCb = null;
  const setUser = (u) => { sessionStorage.setItem(K + 'user', JSON.stringify(u)); userCb && userCb(u); };
  return {
    mode: 'demo',
    onUser(cb) { userCb = cb; setTimeout(() => cb(sess()), 0); return () => {}; },
    async register(name, username) { const u = { uid: 'u-' + username.toLowerCase(), name, email: toEmail(username), admin: toEmail(username) === ADMIN_EMAIL }; const us = get('users', {}); us[u.uid] = { name, username: username.toLowerCase(), provider: 'password', at: Date.now() }; put('users', us); setUser(u); return u; },
    async login(username) { const u = { uid: 'u-' + username.toLowerCase(), name: username, email: toEmail(username), admin: toEmail(username) === ADMIN_EMAIL }; setUser(u); return u; },
    async google() { return this.login('invitado' + Math.floor(Math.random() * 1000)); },
    async logout() { setUser(null); },
    onState(cb) { return sub('state', () => cb(get('state', {}))); },
    async getState() { return get('state', {}); },
    async setState(patch) { const s = get('state', {}); put('state', { ...s, ...patch, results: { ...(s.results || {}), ...(patch.results || {}) } }); },
    async setResult(caseId, res) { const s = get('state', {}); put('state', { ...s, results: { ...(s.results || {}), [caseId]: res } }); },
    async vote(pollId, opt, name) {
      const st = get('state', {}); const u = sess();
      if (!st.poll || st.poll.caseId !== pollId || !st.poll.open || Date.now() > st.poll.endsAt) throw Object.assign(new Error('La votación está cerrada.'), { code: 'closed' });
      const v = get('votes-' + pollId, {}); if (v[u.uid]) throw Object.assign(new Error('Ya votaste.'), { code: 'dup' });
      v[u.uid] = { opt, name, at: Date.now() }; put('votes-' + pollId, v);
    },
    async myVote(pollId) { const u = sess(); const v = get('votes-' + pollId, {}); return v[u.uid] ? v[u.uid].opt : null; },
    onVotes(pollId, cb) { return sub('votes-' + pollId, () => cb(Object.entries(get('votes-' + pollId, {})).map(([id, x]) => ({ id, ...x })))); },
    async clockOffset() { return 0; },
    async adminPing(on = true) { const s = get('state', {}); put('state', { ...s, adminOn: on, adminAt: Date.now() }); },
    async resetResults() { const s = get('state', {}); put('state', { ...s, results: {}, poll: { open: false, caseId: '', case: '', endsAt: 0 } }); },
    onUsers(cb) { return sub('users', () => cb(Object.entries(get('users', {})).map(([id, x]) => ({ id, ...x })))); },
    async heartbeat(name) { const u = sess(); const p = get('presence', {}); p[u.uid] = { name, at: Date.now() }; put('presence', p); },
    onPresence(cb) { return sub('presence', () => cb(Object.entries(get('presence', {})).map(([id, x]) => ({ id, at: x.at })))); },
    async relayCheck() { return !new URLSearchParams(location.search).has('norelay'); },
    async relayPush(c) { bc.postMessage({ relay: c }); },
    relayOn(cb) { const h = (e) => { if (e.data && e.data.relay) cb(e.data.relay); }; bc.addEventListener('message', h); return () => bc.removeEventListener('message', h); },
    // un registro por espectador (como un documento de Firestore) para evitar carreras entre pestañas
    async rtcPut(uid, data) { const k = 'rtc-' + uid; put(k, { ...get(k, {}), ...data }, 'rtc*'); },
    rtcOn(uid, cb) { return sub('rtc-' + uid, () => cb(get('rtc-' + uid, null))); },
    rtcAll(cb) {
      return sub('rtc*', () => {
        const ks = new Set([...Object.keys(mem), ...Object.keys(localStorage).filter((k) => k.startsWith(K)).map((k) => k.slice(K.length))]);
        cb([...ks].filter((k) => k.startsWith('rtc-')).map((k) => ({ id: k.slice(4), data: get(k, {}) })));
      });
    }
  };
}

export async function createBackend() {
  if (new URLSearchParams(location.search).has('demo')) return demoBackend();
  return firebaseBackend();
}

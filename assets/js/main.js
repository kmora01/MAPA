// MAPA DECODED · aplicación: acceso, presentador (Kevin) y espectadores sincronizados con votación en vivo
import { SLIDES, CASES, L } from './slides.js';
import { createDeck } from './deck.js';
import { createBackend, errText } from './live.js';
import { voteLeaf, initialsOf } from './effects.js';
import { createBroadcaster, createListener } from './audio.js';
import { createRelayBroadcaster, createRelayListener } from './relay.js';
import { NOTES } from './notes.js';

const $ = (s, r = document) => r.querySelector(s);
const gsap = window.gsap;
const SITE = 'https://kmora01.github.io/MAPA/';
const POLL_S = 60;
const CASE = Object.fromEntries(CASES.map((c) => [c.id, c]));
const toast = (t, ms = 2600) => { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => (el.hidden = true), ms); };

let be, me = null, deck = null, state = {}, started = false, skew = 0;
const now = () => Date.now() + skew; // hora del servidor

// ---------- QR ----------
function renderQR(root = document) {
  root.querySelectorAll('[data-qr]').forEach((el) => {
    if (el.dataset.done) return;
    const q = window.qrcode(0, 'M'); q.addData(SITE); q.make();
    el.innerHTML = q.createSvgTag({ cellSize: 8, margin: 0, scalable: true });
    el.dataset.done = 1;
  });
  root.querySelectorAll('.qr-url').forEach((el) => (el.textContent = SITE.replace('https://', '')));
}

// ---------- cuenta regresiva (13 ene 2027, 6:30 p. m. hora Colombia = 23:30 UTC) ----------
function countdown() {
  const el = $('#cd'); if (!el) return;
  const T = Date.UTC(2027, 0, 13, 23, 30, 0);
  const box = {}; el.querySelectorAll('b[data-k]').forEach((b) => (box[b.dataset.k] = b));
  const last = {};
  const put = (k, v) => {
    const t = k === 'd' ? String(v) : String(v).padStart(2, '0');
    if (last[k] === t) return; last[k] = t;
    const b = box[k]; b.textContent = t;
    if (window.gsap) gsap.fromTo(b, { yPercent: -45, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: 'back.out(2)' });
  };
  const tick = () => {
    if ($('#auth').hidden && started) return;
    let r = Math.max(0, T - Date.now());
    if (r === 0) { el.classList.add('live-now'); el.querySelector('.cd-h').innerHTML = '<span class="cd-dot"></span>¡Estamos <b>EN VIVO</b>! Entra para seguir la charla'; }
    const d = Math.floor(r / 864e5); r -= d * 864e5;
    const h = Math.floor(r / 36e5); r -= h * 36e5;
    const mi = Math.floor(r / 6e4); r -= mi * 6e4;
    put('d', d); put('h', h); put('m', mi); put('s', Math.floor(r / 1e3));
  };
  tick(); setInterval(tick, 1000);
}

// ---------- acceso ----------
function authUI() {
  let mode = 'login';
  const f = $('#auth-form'), err = $('#auth-err');
  const setMode = (m) => {
    mode = m;
    document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === m));
    $('#f-name-w').hidden = m !== 'register'; $('#f-pass2-w').hidden = m !== 'register';
    $('#auth-go').textContent = m === 'register' ? 'Crear cuenta y entrar' : 'Entrar';
    err.textContent = '';
  };
  document.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => setMode(b.dataset.t)));
  // Sin datos precargados: los campos arrancan vacíos y en solo lectura hasta que la persona los toca,
  // así el navegador no rellena usuario ni contraseña guardados.
  const fields = ['#f-name', '#f-user', '#f-pass', '#f-pass2'].map((q) => $(q));
  const wipe = () => fields.forEach((i) => { if (i && document.activeElement !== i && !i.dataset.typed) i.value = ''; });
  fields.forEach((i) => {
    if (!i) return;
    i.value = '';
    const unlock = () => i.removeAttribute('readonly');
    i.addEventListener('focus', unlock); i.addEventListener('pointerdown', unlock); i.addEventListener('touchstart', unlock, { passive: true });
    i.addEventListener('input', (e) => { if (e.isTrusted) i.dataset.typed = '1'; });
  });
  [0, 250, 900, 2000].forEach((t) => setTimeout(wipe, t));
  addEventListener('pageshow', () => { fields.forEach((i) => { if (i) { i.value = ''; delete i.dataset.typed; i.setAttribute('readonly', ''); } }); });
  countdown();
  const busy = (v) => f.querySelectorAll('button').forEach((b) => (b.disabled = v));
  f.onsubmit = async (e) => {
    e.preventDefault(); err.textContent = '';
    const user = $('#f-user').value.trim().toLowerCase(), pass = $('#f-pass').value;
    if (!/^[a-z0-9._-]{3,30}$/.test(user)) { err.textContent = 'Usuario: 3–30 caracteres (letras, números, punto, guion).'; return; }
    if (pass.length < 6) { err.textContent = 'La contraseña debe tener al menos 6 caracteres.'; return; }
    busy(true);
    try {
      if (mode === 'register') {
        const name = $('#f-name').value.trim();
        if (name.length < 2) throw { message: 'Escribe tu nombre.' };
        if (pass !== $('#f-pass2').value) throw { message: 'Las contraseñas no coinciden.' };
        await be.register(name, user, pass);
        if (me) { me.name = name; const vn = $('#v-name'); if (vn) vn.textContent = name; }
      } else await be.login(user, pass);
    } catch (x) { err.textContent = errText(x); }
    busy(false);
  };
  $('#auth-google').onclick = async () => { err.textContent = ''; busy(true); try { await be.google(); } catch (x) { err.textContent = errText(x); } busy(false); };
  setMode('login');
}

// ---------- votación: pintar resultados ----------
function resultOf(caseId) { return (state.results || {})[caseId] || null; }
function pollPhase(caseId) {
  const p = state.poll;
  if (p && p.case === caseId && p.open && now() < p.endsAt) return 'open';
  const r = resultOf(caseId);
  if (r) return 'closed';
  return 'idle';
}
function paintPoll(el, caseId) {
  if (!el) return;
  const c = CASE[caseId], r = resultOf(caseId) || { counts: c.options.map(() => 0), total: 0 }, ph = pollPhase(caseId);
  const revealed = !!(r && r.revealed);
  el.classList.toggle('revealed', revealed);
  const tot = r.total || 0;
  el.querySelector('.p-total').textContent = tot;
  el.querySelector('.poll-state').textContent = ph === 'open' ? 'Votación abierta · escanea y vota' : ph === 'closed' ? (revealed ? `Respuesta correcta: ${L[c.correct]}` : 'Votación cerrada') : 'Esperando votación…';
  el.querySelectorAll('.opt').forEach((o, i) => {
    const n = (r.counts || [])[i] || 0, pct = tot ? Math.round((n / tot) * 100) : 0;
    o.classList.toggle('correct', revealed && i === c.correct);
    const bar = o.querySelector('.opt-bar i'), b = o.querySelector('.opt-n b'), em = o.querySelector('.opt-n em');
    if (+b.dataset.v !== n || +em.dataset.v !== pct) {
      const from = { n: +b.dataset.v || 0, p: +em.dataset.v || 0 };
      b.dataset.v = n; em.dataset.v = pct;
      gsap.to(bar, { width: pct + '%', duration: .9, ease: 'power3.out' });
      gsap.to(from, { n, p: pct, duration: .9, ease: 'power2.out', onUpdate: () => { b.textContent = Math.round(from.n); em.textContent = Math.round(from.p) + ' %'; } });
      if (n > 0 && el._painted) {
        gsap.fromTo(o.querySelector('.opt-l'), { scale: 1.35 }, { scale: 1, duration: .6, ease: 'back.out(3)' });
        gsap.fromTo(bar, { scaleY: 2.2, filter: 'brightness(1.6)' }, { scaleY: 1, filter: 'brightness(1)', duration: .9, ease: 'elastic.out(1, .35)' });
        o.classList.add('beat'); clearTimeout(o._bt); o._bt = setTimeout(() => o.classList.remove('beat'), 900);
        gsap.fromTo(em, { scale: 1.5, color: '#F3C31A' }, { scale: 1, color: '#ffffff', duration: .8, ease: 'power2.out' });
      }
    }
  });
  // hojas con las iniciales de los nuevos votantes
  const seen = el._seen || (el._seen = new Set()), opts = el.querySelectorAll('.opt');
  (r.feed || []).forEach((f) => { if (!seen.has(f.k)) { seen.add(f.k); if (el._painted && el.closest('.slide.is-active')) voteLeaf(el, opts[f.o], f.n, gsap); } });
  el._painted = true;
  if (revealed && !el._rev) { el._rev = true; const k = el.querySelectorAll('.opt')[c.correct]; gsap.fromTo(k, { scale: .96 }, { scale: 1, duration: .8, ease: 'elastic.out(1, .4)' }); }
  if (!revealed) el._rev = false;
}
function pollLeft(p) { return p.paused ? (p.left || 0) / 1000 : Math.max(0, (p.endsAt - now()) / 1000); }
function tickTimers() {
  const p = state.poll;
  document.querySelectorAll('.timer').forEach((t) => {
    const caseId = t.dataset.case || (t.closest('[data-case]') || {}).dataset?.case;
    const live = p && p.case === caseId && p.open;
    const left = live ? pollLeft(p) : 0;
    t.querySelector('.t-num').textContent = live ? (p.paused ? '❚❚' : Math.ceil(left)) : (resultOf(caseId) ? '✓' : POLL_S);
    t.querySelector('.t-fg').style.strokeDashoffset = (276.46 * (1 - Math.min(1, left / POLL_S))).toFixed(1);
    t.classList.toggle('low', !!live && !p.paused && left > 0 && left < 10);
    t.classList.toggle('paused', !!(live && p.paused));
  });
}
function paintSummary(sl) {
  sl.querySelectorAll('.sm').forEach((s, i) => {
    const c = CASE[s.dataset.case], r = resultOf(c.id);
    const pct = r && r.total ? Math.round((r.counts[c.correct] / r.total) * 100) : 0;
    s.querySelector('em').textContent = r && r.total ? pct + ' %' : '—';
    gsap.fromTo(s.querySelector('i b'), { height: 0 }, { height: pct + '%', duration: 1.2, delay: .4 + i * .08, ease: 'power3.out' });
  });
}
function paintAll() {
  if (!deck) return;
  const s = SLIDES[deck.cur], el = deck.els[deck.cur];
  if (s && s.poll) paintPoll(el.querySelector('.poll'), s.poll);
  if (!me.admin) paintSheet();
  tickTimers();
}

// ---------- espectador: hoja de voto ----------
const voted = JSON.parse(localStorage.getItem('mapa-voted') || '{}');
function paintSheet() {
  const box = $('#vbody'), s = SLIDES[deck.cur];
  if (s && s.poll && pollPhase(s.poll) === 'open' && document.body.classList.contains('v-big') && box.dataset.k !== s.poll) toggleBig(false);
  if (!s || !s.poll) {
    if (box.dataset.k !== 'wait') { box.dataset.k = 'wait'; box.innerHTML = `<div class="vwait"><h3>${s ? s.title : 'MAPA Decoded'}</h3><p>Sigue la presentación. Cuando aparezca un caso, aquí podrás votar.</p><div class="stripe-mini"><i></i><i></i><i></i><i></i><i></i></div></div>`; gsap.from(box.firstChild, { opacity: 0, y: 10, duration: .5 }); }
    return;
  }
  const c = CASE[s.poll], p = state.poll, open = pollPhase(c.id) === 'open', pid = p && p.case === c.id ? p.caseId : (resultOf(c.id) || {}).pollId;
  const mine = pid != null ? voted[pid] : undefined, r = resultOf(c.id) || { counts: [], total: 0 };
  if (box.dataset.k !== c.id) {
    box.dataset.k = c.id;
    box.innerHTML = `<div class="vpoll" data-case="${c.id}"><div class="vhead"><div class="timer" data-case="${c.id}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="t-bg"/><circle cx="50" cy="50" r="44" class="t-fg"/></svg><b class="t-num">60</b></div>
      <div><div class="vstate"></div><h3>Caso ${c.n}: ${c.question}</h3></div></div>
      <div class="vopts">${c.options.map((o, i) => `<button class="vopt" data-i="${i}"><i class="vfill"></i><span class="opt-l">${L[i]}</span><span>${o}</span><em></em></button>`).join('')}</div><p class="vmsg"></p></div>`;
    box.querySelectorAll('.vopt').forEach((b) => (b.onclick = () => castVote(+b.dataset.i)));
    // entrada sin tocar la opacidad: todas las opciones deben verse idénticas
    gsap.fromTo(box.querySelectorAll('.vopt'), { x: -24 }, { x: 0, stagger: .06, duration: .4, ease: 'power2.out', clearProps: 'transform' });
  }
  const vp = box.querySelector('.vpoll'), revealed = !!r.revealed;
  vp.classList.toggle('revealed', revealed);
  box.querySelector('.vstate').textContent = open ? (mine != null ? 'Voto registrado' : 'Vota ahora') : r.total ? (revealed ? 'Respuesta revelada' : 'Votación cerrada') : 'La votación aún no abre';
  const showRes = mine != null || !open;
  box.querySelectorAll('.vopt').forEach((b, i) => {
    b.disabled = !open || mine != null;
    b.classList.toggle('mine', mine === i); b.classList.toggle('correct', revealed && i === c.correct);
    const n = (r.counts || [])[i] || 0, pct = r.total ? Math.round((n / r.total) * 100) : 0;
    b.querySelector('em').textContent = showRes && r.total ? pct + ' %' : '';
    gsap.to(b.querySelector('.vfill'), { width: showRes ? pct + '%' : '0%', duration: .8, ease: 'power3.out' });
  });
  const msg = box.querySelector('.vmsg');
  msg.innerHTML = revealed ? (mine == null ? `Correcta: <b>${L[c.correct]}</b>` : mine === c.correct ? '<b>¡Acertaste!</b> 🎉' : `Correcta: <b>${L[c.correct]}</b>. Tu voto: ${L[mine]}`) : mine != null ? `Tu voto: <b>${L[mine]}</b> · ${r.total} respuestas` : open ? 'Tienes un solo voto.' : '';
}
async function castVote(i) {
  const p = state.poll; const s = SLIDES[deck.cur];
  if (!p || !s.poll || p.case !== s.poll || !p.open || now() > p.endsAt) { toast('La votación está cerrada'); return; }
  if (voted[p.caseId] != null) return;
  voted[p.caseId] = i; localStorage.setItem('mapa-voted', JSON.stringify(voted)); paintSheet();
  try { await be.vote(p.caseId, i, me.name); toast('¡Voto registrado!'); if (navigator.vibrate) navigator.vibrate(30); }
  catch (e) {
    const prev = await be.myVote(p.caseId);
    if (prev != null) { voted[p.caseId] = prev; toast('Ya habías votado en este caso'); }
    else { delete voted[p.caseId]; toast('No se pudo registrar el voto: la votación cerró'); }
    localStorage.setItem('mapa-voted', JSON.stringify(voted)); paintSheet();
  }
}

// ---------- presentador: control de la votación ----------
let unVotes = null, closeT = null, lastWrite = 0, pendingW = null;
function writeCounts(caseId, pollId, votes) {
  const c = CASE[caseId], counts = c.options.map(() => 0);
  votes.forEach((v) => { if (counts[v.opt] != null) counts[v.opt]++; });
  const prev = resultOf(caseId) || {};
  const feed = [...votes].sort((x, y) => (x.at || 0) - (y.at || 0)).slice(-12).map((v) => ({ k: v.id, n: initialsOf(v.name), o: v.opt }));
  const res = { pollId, counts, total: votes.length, revealed: !!prev.revealed, feed };
  state.results = { ...(state.results || {}), [caseId]: res }; paintAll();
  const now = Date.now(), wait = Math.max(0, 1800 - (now - lastWrite));
  clearTimeout(pendingW);
  pendingW = setTimeout(() => { lastWrite = Date.now(); be.setResult(caseId, state.results[caseId]).catch((e) => console.warn(e)); }, wait);
}
function listen(caseId, pollId) {
  unVotes && unVotes();
  unVotes = be.onVotes(pollId, (v) => writeCounts(caseId, pollId, v));
}
async function openPoll(caseId) {
  const pollId = `${caseId}-${Date.now().toString(36)}`;
  const endsAt = now() + POLL_S * 1000 + 1500;
  const res = { pollId, counts: CASE[caseId].options.map(() => 0), total: 0, revealed: false };
  state.poll = { caseId: pollId, case: caseId, open: true, endsAt };
  state.results = { ...(state.results || {}), [caseId]: res };
  await be.setState({ poll: state.poll, results: { [caseId]: res } });
  listen(caseId, pollId);
  clearTimeout(closeT); closeT = setTimeout(() => closePoll(), endsAt - now() + 300);
  paintAll(); toast(`Votación abierta · caso ${CASE[caseId].n}`);
}
// pausar el cronómetro (se sigue pudiendo votar) y sumar 10 segundos
const FAR = 3600 * 1000;
async function pausePoll() {
  const p = state.poll; if (!p || !p.open) return;
  if (p.paused) { const endsAt = now() + (p.left || 0); state.poll = { ...p, paused: false, left: 0, endsAt }; toast('Cronómetro reanudado'); }
  else { state.poll = { ...p, paused: true, left: Math.max(0, p.endsAt - now()), endsAt: now() + FAR }; toast('Cronómetro en pausa · la votación sigue abierta'); }
  armClose(); await be.setState({ poll: state.poll }); paintAll(); hudPos(deck.cur);
}
async function addTime(sec = 10) {
  const p = state.poll; if (!p || !p.open) return toast('No hay votación abierta');
  state.poll = p.paused ? { ...p, left: (p.left || 0) + sec * 1000 } : { ...p, endsAt: p.endsAt + sec * 1000 };
  armClose(); await be.setState({ poll: state.poll }); paintAll(); toast(`+${sec} segundos`);
}
function armClose() { clearTimeout(closeT); const p = state.poll; if (p && p.open && !p.paused) closeT = setTimeout(() => closePoll(), Math.max(0, p.endsAt - now()) + 300); }
async function closePoll() {
  clearTimeout(closeT);
  const p = state.poll; if (!p || !p.open) return;
  state.poll = { ...p, open: false };
  await be.setState({ poll: state.poll });
  setTimeout(() => { if (!state.poll || !state.poll.open) { unVotes && unVotes(); unVotes = null; } }, 2500);
  paintAll();
}
async function reveal() {
  const s = SLIDES[deck.cur]; if (!s.poll) return;
  if (state.poll && state.poll.open && state.poll.case === s.poll) await closePoll();
  const r = { ...(resultOf(s.poll) || { counts: CASE[s.poll].options.map(() => 0), total: 0 }), revealed: true };
  state.results = { ...(state.results || {}), [s.poll]: r };
  await be.setResult(s.poll, r).catch(() => be.setState({ results: { [s.poll]: r } }));
  paintAll();
}
function adminArrive(n) {
  const s = SLIDES[n];
  const p = state.poll;
  if (p && p.open && (!s.poll || p.case !== s.poll)) closePoll();
  be.setState({ slide: n }).catch((e) => toast('Sin conexión con el servidor'));
  const prev = s.poll && resultOf(s.poll);
  if (s.poll && (!prev || (!prev.total && !prev.revealed && !(p && p.open && p.case === s.poll)))) openPoll(s.poll);
  else if (s.poll && p && p.case === s.poll) listen(s.poll, p.caseId);
}

// ---------- HUD del presentador ----------
function hud() {
  const h = $('#hud'); h.hidden = false;
  const menu = $('#menu'), grid = $('#menu-grid');
  grid.innerHTML = SLIDES.map((s, i) => `<button data-i="${i}" class="${s.poll ? 'case' : ''}">${s.poll ? '<small>Caso · votación</small>' : ''}${i + 1}. ${s.title}</button>`).join('');
  grid.onclick = (e) => { const b = e.target.closest('button'); if (b) { menu.hidden = true; deck.go(+b.dataset.i); } };
  const toggleMenu = (v) => { menu.hidden = v === undefined ? !menu.hidden : !v; grid.querySelectorAll('button').forEach((b) => b.classList.toggle('cur', +b.dataset.i === deck.cur)); };
  const fs = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  const act = {
    prev: () => deck.go(deck.cur - 1), next: () => deck.go(deck.cur + 1), menu: () => toggleMenu(), fs,
    restart: () => { const s = SLIDES[deck.cur]; if (s.poll) openPoll(s.poll); }, close: () => closePoll(), reveal: () => reveal(),
    pause: () => pausePoll(), plus: () => addTime(10),
    out: async () => { await be.adminPing(false); be.logout(); }, zoom: () => setZoom(!zoomOn), spot: () => setSpot(!spotOn),
    users: () => toggleUsers(), pres: () => togglePresenter(),
    // borra los resultados de los ensayos: hay que pulsarlo dos veces seguidas
    reset: async () => {
      if (!act._arm) { act._arm = true; setTimeout(() => (act._arm = false), 3500); toast('Pulsa otra vez para borrar TODAS las votaciones'); return; }
      act._arm = false; clearTimeout(closeT); unVotes && unVotes(); unVotes = null;
      state.results = {}; state.poll = null;
      try { await be.resetResults(); toast('Votaciones reiniciadas: cada caso abrirá su votación al llegar'); } catch (e) { toast('No se pudo reiniciar'); }
      paintAll(); hudPos(deck.cur); const s = SLIDES[deck.cur]; if (s.poll) openPoll(s.poll);
    }
  };
  // lupa: acerca la diapositiva alrededor del cursor
  const zoomer = $('#zoomer'), spot = $('#spot');
  let zoomOn = false, spotOn = false, zf = 2.2, mx = innerWidth / 2, my = innerHeight / 2, rad = 190;
  const applyZoom = (d = .35) => { if (zoomOn) gsap.to(zoomer, { duration: d, ease: 'power2.out', x: mx - mx * zf, y: my - my * zf, scale: zf, transformOrigin: '0 0' }); };
  const setZoom = (v) => {
    zoomOn = v; document.body.classList.toggle('zooming', v); $('#hud [data-a=zoom]').classList.toggle('on', v);
    if (v) { if (spotOn) setSpot(false); applyZoom(.5); } else gsap.to(zoomer, { x: 0, y: 0, scale: 1, duration: .5, ease: 'power2.inOut' });
  };
  const applySpot = () => { spot.style.setProperty('--x', mx + 'px'); spot.style.setProperty('--y', my + 'px'); spot.style.setProperty('--r', rad + 'px'); };
  const setSpot = (v) => {
    spotOn = v; document.body.classList.toggle('spotting', v); $('#hud [data-a=spot]').classList.toggle('on', v);
    if (v) { if (zoomOn) setZoom(false); applySpot(); spot.hidden = false; gsap.fromTo(spot, { opacity: 0 }, { opacity: 1, duration: .4 }); }
    else gsap.to(spot, { opacity: 0, duration: .3, onComplete: () => { if (!spotOn) spot.hidden = true; } });
  };
  addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; if (zoomOn) applyZoom(); if (spotOn) applySpot(); });
  addEventListener('wheel', (e) => {
    if (zoomOn) { e.preventDefault(); zf = Math.max(1.4, Math.min(4, zf - e.deltaY * .002)); applyZoom(.2); }
    else if (spotOn) { e.preventDefault(); rad = Math.max(80, Math.min(520, rad - e.deltaY * .3)); applySpot(); }
  }, { passive: false });
  h.onclick = (e) => { const b = e.target.closest('button'); if (b && act[b.dataset.a]) act[b.dataset.a](); };
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input')) return;
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); act.next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); act.prev(); }
    else if (k === 'Home') deck.go(0); else if (k === 'End') deck.go(SLIDES.length - 1);
    else if (k === 'm' || k === 'M') toggleMenu(); else if (k === 'Escape') { toggleMenu(false); toggleUsers(false); if (zoomOn) setZoom(false); if (spotOn) setSpot(false); }
    else if (k === 'z' || k === 'Z') act.zoom(); else if (k === 'l' || k === 'L') act.spot();
    else if (k === 'f' || k === 'F') fs();
    else if (k === 'v' || k === 'V') act.restart(); else if (k === 'x' || k === 'X') act.close(); else if (k === 'r' || k === 'R') act.reveal();
    else if (k === 'p' || k === 'P') act.pause(); else if (k === '+' || k === '=') act.plus();
    else if (k === 'n' || k === 'N') act.pres(); else if (k === 'u' || k === 'U') act.users();
    else if ((k === 's' || k === 'S') && document.body.classList.contains('presenter')) prAuto();
  });
  let ty = null, tx = null;
  addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', (e) => { if (ty === null) return; const dx = tx - e.changedTouches[0].clientX; if (Math.abs(dx) > 60) deck.go(deck.cur + (dx > 0 ? 1 : -1)); ty = null; });
  // barra de cristal: solo aparece con el mouse sobre la franja inferior
  let idle; const show = () => { h.classList.remove('idle'); clearTimeout(idle); };
  const hide = (ms = 900) => { clearTimeout(idle); idle = setTimeout(() => { if (!h.matches(':hover')) h.classList.add('idle'); }, ms); };
  addEventListener('mousemove', (e) => { if (e.clientY > innerHeight - 90 || h.matches(':hover')) show(); else hide(); });
  h.addEventListener('mouseleave', () => hide(600));
  show(); hide(3500);
  // presencia
}

// ---------- registrados (solo presentador) ----------
let usersUn = null, usersData = [], onlineIds = new Set();
function toggleUsers(v) {
  const box = $('#users'); if (!box) return;
  const show = v === undefined ? box.hidden : v;
  box.hidden = !show;
  if (show && !usersUn) {
    usersUn = be.onUsers((list, e) => {
      if (!list) { $('#us-list').innerHTML = `<p class="us-empty">No se pudo leer la lista${e && e.code ? ' (' + e.code + ')' : ''}.</p>`; return; }
      usersData = list.sort((a, b) => (b.at || 0) - (a.at || 0)); paintUsers();
    });
    $('#us-q').oninput = paintUsers; $('#us-x').onclick = () => toggleUsers(false);
    $('#us-q').onkeydown = (e) => { if (e.key === 'Escape') { $('#us-q').blur(); toggleUsers(false); } };
  }
  if (show) { paintUsers(); setTimeout(() => $('#us-q').focus(), 50); }
}
function paintUsers() {
  const box = $('#users'); if (!box || box.hidden) return;
  const q = ($('#us-q').value || '').trim().toLowerCase();
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rows = usersData.filter((u) => !q || (u.name + ' ' + u.username).toLowerCase().includes(q));
  $('#us-n').textContent = usersData.length;
  const on = usersData.filter((u) => onlineIds.has(u.id)).length;
  $('#us-on').textContent = `${on} conectados ahora`;
  const fmtD = (t) => (t ? new Date(t).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');
  $('#us-list').innerHTML = rows.length ? rows.map((u, i) => `<div class="us-r${onlineIds.has(u.id) ? ' on' : ''}"><span class="us-i">${esc(initialsOf(u.name || u.username || '?'))}</span><span class="us-nm"><b>${esc(u.name || '(sin nombre)')}</b><small>${u.provider === 'google' ? 'Google' : '@' + esc(u.username)}</small></span><span class="us-d">${fmtD(u.at)}</span></div>`).join('') : '<p class="us-empty">Todavía no hay registrados.</p>';
}

// ---------- modo presentador: diapositiva a la izquierda, teleprompter a la derecha ----------
const PLAN = (() => { let acc = 0; return SLIDES.map((s) => { const t = (NOTES[s.id] && NOTES[s.id].t) || 0.5; const r = { start: acc, t }; acc += t; return r; }); })();
const TOTAL_MIN = PLAN.reduce((a, r) => a + r.t, 0);
let prT0 = 0, prTick = null, prFont = +(localStorage.getItem('mapa-pr-font') || 30), prRaf = null, prSpeed = 0;
function togglePresenter(v) {
  const on = v === undefined ? !document.body.classList.contains('presenter') : v;
  document.body.classList.toggle('presenter', on);
  $('#prompter').hidden = !on;
  if (on) {
    if (!prT0) prT0 = +(sessionStorage.getItem('mapa-pr-t0') || 0) || Date.now();
    sessionStorage.setItem('mapa-pr-t0', prT0);
    clearInterval(prTick); prTick = setInterval(prClock, 1000); prClock();
    prPaint(deck.cur);
    $('#prompter').onclick = (e) => { const b = e.target.closest('button[data-p]'); if (!b) return; const k = b.dataset.p;
      if (k === 'close') togglePresenter(false);
      else if (k === 'minus' || k === 'plusf') { prFont = Math.max(18, Math.min(56, prFont + (k === 'minus' ? -3 : 3))); localStorage.setItem('mapa-pr-font', prFont); $('#pr-body').style.fontSize = prFont + 'px'; }
      else if (k === 'scroll') prAuto();
      else if (k === 'restart') { prT0 = Date.now(); sessionStorage.setItem('mapa-pr-t0', prT0); prClock(); toast('Cronómetro de la charla en 00:00'); }
    };
  } else { clearInterval(prTick); prStop(); }
  requestAnimationFrame(() => deck && deck.fit());
}
const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
function prClock() {
  const el = Date.now() - prT0; $('#pr-el').textContent = mmss(el);
  const plan = PLAN[deck.cur] ? PLAN[deck.cur].start * 60000 : 0;
  const d = el - plan, pace = $('#pr-pace');
  pace.textContent = Math.abs(d) < 45000 ? 'A tiempo' : d > 0 ? `Vas ${mmss(d)} tarde` : `Vas ${mmss(-d)} adelantado`;
  pace.className = 'pr-pace ' + (Math.abs(d) < 45000 ? 'ok' : d > 0 ? 'late' : 'early');
}
function prPaint(n) {
  if (!document.body.classList.contains('presenter')) return;
  const s = SLIDES[n], nt = NOTES[s.id] || { t: 0.5, p: ['(Sin notas para esta diapositiva.)'] };
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  $('.pr-pos').innerHTML = `<b>${n + 1}</b> / ${SLIDES.length}`;
  $('#pr-kind').textContent = s.poll ? 'Caso · votación en vivo' : s.id.startsWith('interpretacion') ? 'Interpretación' : s.id.startsWith('evidencia') ? 'Evidencia' : '';
  $('#pr-h').textContent = s.title;
  const m = Math.round(nt.t * 60);
  $('#pr-t').textContent = `≈ ${m >= 60 ? Math.floor(m / 60) + ' min' + (m % 60 ? ' ' + (m % 60) + ' s' : '') : m + ' s'} · minuto ${PLAN[n].start.toFixed(0)} de ${Math.round(TOTAL_MIN)}`;
  const body = $('#pr-body');
  body.style.fontSize = prFont + 'px';
  body.innerHTML = nt.p.map((x) => x.startsWith('»') ? `<p class="cue">${esc(x.slice(1).trim())}</p>` : `<p>${esc(x)}</p>`).join('');
  body.scrollTop = 0;
  const nx = SLIDES[n + 1];
  $('#pr-next').textContent = nx ? `${n + 2}. ${nx.title}${nx.poll ? ' · votación' : ''}` : 'Fin de la presentación';
  if (gsap) gsap.fromTo(body.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .45, stagger: .05, ease: 'power2.out' });
  prClock();
}
function prAuto() {
  if (prRaf) return prStop();
  const body = $('#pr-body'), b = $('#prompter button[data-p=scroll]');
  b.textContent = '❚❚ Auto'; b.classList.add('on');
  let last = performance.now();
  const step = (t) => { const dt = (t - last) / 1000; last = t; body.scrollTop += dt * prFont * 0.9; prRaf = requestAnimationFrame(step); };
  prRaf = requestAnimationFrame(step);
}
function prStop() { cancelAnimationFrame(prRaf); prRaf = null; const b = $('#prompter button[data-p=scroll]'); if (b) { b.textContent = '▶ Auto'; b.classList.remove('on'); } }

// ---------- barra EN VIVO: conectados + audio del presentador ----------
let bc = null, ls = null, lastViewers = -1, viewersT = 0;
function setViewers(n) { const b = $('#live .lv-n b'); if (b && b.textContent !== String(n)) { b.textContent = n; gsap.fromTo(b, { scale: 1.5 }, { scale: 1, duration: .4, ease: 'back.out(3)' }); } }
function liveBar() {
  $('#live').hidden = false;
  const mic = $('#lv-mic'), spk = $('#lv-spk'), hint = $('#live .lv-hint');
  if (me.admin) {
    // conectados: presencia en los últimos 2,5 min; se publica para los espectadores
    let pres = [];
    const count = () => {
      const now = Date.now(), n = pres.filter((p) => p.id !== me.uid && now - p.at < 150000).length;
      onlineIds = new Set(pres.filter((p) => now - p.at < 150000).map((p) => p.id)); paintUsers();
      setViewers(n); $('#hud .ppl').textContent = `👁 ${n}`;
      if (n !== lastViewers && now - viewersT > 8000) { lastViewers = n; viewersT = now; be.setState({ viewers: n }).catch(() => {}); }
    };
    be.onPresence((p) => { pres = p; count(); }); setInterval(count, 9000);
    mic.hidden = false;
    spk.title = 'Escucharte a ti mismo (usa audífonos)';
    const onLevel = (v) => mic.style.setProperty('--lv', Math.min(1.6, v * 3).toFixed(2));
    // principal: retransmisión por Realtime Database (funciona en cualquier red); respaldo: WebRTC directo
    const BC = { relay: createRelayBroadcaster(be, { onLevel }), rtc: createBroadcaster(be, { onLevel }) };
    let relayOK = null; bc = BC.relay;
    if (state.audio && state.audio.on) be.setState({ audio: { on: false, sess: 0 } }).catch(() => {});
    mic.onclick = async () => {
      if (bc.on) { await bc.stop(); mic.classList.remove('on'); spk.classList.add('muted'); spk.classList.remove('on'); toast('Micrófono apagado'); return; }
      try {
        if (relayOK === null) { toast('Conectando el audio…'); relayOK = await be.relayCheck(); }
        bc = relayOK ? BC.relay : BC.rtc;
        await bc.start(); mic.classList.add('on');
        toast(relayOK ? '🎙 Estás al aire: los espectadores que activen el parlante te escuchan' : '🎙 Al aire en modo directo: falta activar Realtime Database en Firebase y puede no llegar a todas las redes', relayOK ? 2600 : 6000);
      } catch (e) { console.warn(e); toast('No se pudo usar el micrófono: revisa el permiso del navegador', 4000); }
    };
    spk.onclick = () => { if (!bc.on) return toast('Primero activa el micrófono'); const v = bc.monitor(spk.classList.contains('muted')); spk.classList.toggle('muted', !v); spk.classList.toggle('on', v); };
  } else {
    const diag = $('#lv-diag');
    const onStatus = (st) => {
      if (diag) { diag.hidden = st === 'off'; diag.textContent = { waiting: 'Mic apagado', connecting: 'Conectando…', live: 'Audio en vivo', failed: 'Sin audio', blocked: 'Toca 🔈' }[st] || ''; diag.className = 'lv-diag ' + st; }
      spk.classList.toggle('muted', st === 'off'); spk.classList.toggle('on', st === 'live'); spk.classList.toggle('wait', st === 'waiting' || st === 'connecting');
      spk.title = { off: 'Activar audio del presentador', waiting: 'El presentador aún no ha encendido el micrófono', connecting: 'Conectando audio…', live: 'Escuchando en vivo · toca para silenciar', failed: 'No se pudo conectar el audio en esta red', blocked: 'Toca para reproducir' }[st] || '';
      if (st === 'failed') toast('No se pudo conectar el audio en esta red. Intenta con datos móviles u otra red.', 4500);
      paintHint();
    };
    const LS = { relay: createRelayListener(be, { onStatus }), rtc: createListener(be, me.uid, { onStatus, onDiag: (d) => { if (diag) diag.dataset.ice = d; } }) };
    const pick = (a) => (a && a.mode === 'rtc' ? 'rtc' : 'relay');
    let mode = null, want = false;
    ls = {
      get want() { return want; },
      get blocked() { return !!mode && LS[mode].blocked; },
      resume() { return mode ? LS[mode].resume() : Promise.resolve(); },
      setWant(v, a) {
        want = v;
        if (!v) { ['relay', 'rtc'].forEach((k) => LS[k].want && LS[k].setWant(false)); mode = null; onStatus('off'); return; }
        mode = pick(a); LS[mode].setWant(true, a);
      },
      update(a) {
        if (!want) return;
        const m = pick(a);
        if (a && a.on && m !== mode) { if (mode && LS[mode].want) LS[mode].setWant(false); mode = m; LS[m].setWant(true, a); }
        else if (mode) LS[mode].update(a);
      }
    };
    spk.onclick = () => { if (ls.want && ls.blocked) { ls.resume(); return; } ls.setWant(!ls.want, state.audio); };
  }
}
function paintHint() {
  if (me.admin || !ls) return;
  const on = !!(state.audio && state.audio.on), h = $('#live .lv-hint'), spk = $('#lv-spk');
  h.hidden = !(on && !ls.want); spk.classList.toggle('call', on && !ls.want);
}
function liveState() {
  if (!me.admin) { setViewers(state.viewers || 0); if (ls) { ls.update(state.audio); paintHint(); } }
}
function hudPos(n) {
  if (!me || !me.admin) return;
  const s = SLIDES[n], p = state.poll;
  $('#hud .pos').innerHTML = `<b>${n + 1}</b> / ${SLIDES.length} · ${s.title}`;
  $('#hud .pstat').textContent = s.poll ? (p && p.case === s.poll && p.open ? (p.paused ? 'Votación abierta · en pausa' : 'Votación abierta') : resultOf(s.poll) ? `${resultOf(s.poll).total} votos` : 'Sin votación') : '';
  document.querySelectorAll('#hud .pc').forEach((b) => (b.hidden = !s.poll));
}

// ---------- arranque ----------
function layoutViewer() {
  const W = innerWidth, H = innerHeight;
  const wide = W > H && (W >= 900 || H < 560);
  const caseOn = !!(deck && SLIDES[deck.cur] && SLIDES[deck.cur].poll);
  document.body.classList.toggle('v-wide', wide);
  document.body.classList.toggle('v-nocase', !caseOn);
  document.body.classList.remove('v-land');
  const top = $('#vtop').offsetHeight || 0;
  const st = document.documentElement.style, px = (v) => Math.round(v) + 'px';
  let vp, sh;
  if (wide) {
    const side = caseOn ? (W >= 900 ? Math.max(340, Math.min(440, W * .27)) : W * .4) : 0;
    vp = { top, w: W - side, h: H - top };
    sh = { top, left: W - (side || 380), w: side || 380 };
  } else {
    const h = W * 9 / 16, free = H - top;
    vp = { top: caseOn ? top : top + Math.max(0, (free - h) / 2 - 24), w: W, h };
    sh = { top: top + h, left: 0, w: W };
  }
  st.setProperty('--vh-top', px(top));
  st.setProperty('--vh-stage', px(vp.h));
  st.setProperty('--vp-top', px(vp.top)); st.setProperty('--vp-w', px(vp.w)); st.setProperty('--vp-h', px(vp.h));
  st.setProperty('--sh-top', px(sh.top)); st.setProperty('--sh-left', px(sh.left)); st.setProperty('--sh-w', px(sh.w));
  deck && deck.fit();
}
// tocar la diapositiva: verla en grande (girada si el celular está vertical)
function toggleBig(v) {
  const on = v === undefined ? !document.body.classList.contains('v-big') : v;
  document.body.classList.toggle('v-big', on);
  document.body.classList.toggle('v-rot', on && innerHeight > innerWidth);
  $('#v-big').textContent = on ? '✕' : '⤢';
  requestAnimationFrame(() => deck && deck.fit());
}
// Sin el presentador conectado, todos ven la diapositiva 1
const ADMIN_TTL = 90000;
const adminLive = () => !!state.adminOn && !!state.adminAt && now() - state.adminAt < ADMIN_TTL;
const viewerTarget = () => (adminLive() && Number.isInteger(state.slide) ? state.slide : 0);
async function startApp() {
  if (started) return; started = true;
  document.body.classList.toggle('viewer', !me.admin); document.body.classList.toggle('admin', !!me.admin);
  $('#auth').hidden = true; $('#app').hidden = false;
  if (!me.admin) {
    $('#sheet').hidden = false; $('#vtop').hidden = false; $('#v-big').hidden = false;
    $('#vtop').appendChild($('#live'));
    $('#vtop').appendChild($('.vbar'));
    const hint = document.createElement('p'); hint.id = 'v-hint'; hint.textContent = 'Gira el celular para ver la presentación más grande'; document.body.appendChild(hint);
    if (window.ResizeObserver) { new ResizeObserver(() => layoutViewer()).observe($('#vtop')); new ResizeObserver(() => deck && deck.fit()).observe($('#viewport')); }
    addEventListener('resize', () => { layoutViewer(); if (document.body.classList.contains('v-big')) toggleBig(true); }); layoutViewer();
    $('#v-name').textContent = me.name; $('#v-out').onclick = () => be.logout();
    $('#v-big').onclick = () => toggleBig();
    $('#viewport').addEventListener('click', () => toggleBig());
  }
  deck = createDeck({
    stage: $('#stage'), viewport: $('#viewport'), slides: SLIDES,
    onChange: (n) => { hudPos(n); paintAll(); if (me.admin) { adminArrive(n); prPaint(n); } else layoutViewer(); },
    onEnter: (sl, s) => { renderQR(sl); if (s.summary) paintSummary(sl); if (s.poll) paintPoll(sl.querySelector('.poll'), s.poll); }
  });
  renderQR(); window.__deck = deck;
  state = await be.getState().catch(() => ({})) || {};
  const start = me.admin ? (Number.isInteger(state.slide) ? state.slide : 0) : viewerTarget();
  deck.go(start, { instant: true });
  if (me.admin) hud();
  liveBar();
  be.onState((s) => {
    state = s || {};
    if (!me.admin && viewerTarget() !== deck.cur) deck.go(viewerTarget());
    paintAll(); hudPos(deck.cur); liveState();
  });
  if (me.admin && state.poll && state.poll.open) { listen(state.poll.case, state.poll.caseId); if (state.poll.paused) closeT = 0; else closeT = setTimeout(() => closePoll(), Math.max(0, state.poll.endsAt - now())); }
  setInterval(tickTimers, 250);
  if (!me.admin) { be.heartbeat(me.name); setInterval(() => be.heartbeat(me.name), 60000); }
  if (me.admin) {
    be.adminPing(true); setInterval(() => be.adminPing(true), 20000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') be.adminPing(true); });
    addEventListener('pagehide', () => be.adminPing(false));
  }
  be.clockOffset(me.name).then((o) => { skew = Math.abs(o) > 1500 ? o : 0; paintAll(); });
  if (!me.admin) {
    // el celular no se queda pegado: revisa cada 3 s y al volver a la pestaña
    const resync = (instant) => { const t = viewerTarget(); if (t !== deck.cur) { if (instant || deck.stuck) deck.force(t); else deck.go(t); } };
    setInterval(() => resync(false), 3000);
    document.addEventListener('visibilitychange', async () => {
      if (document.visibilityState !== 'visible') return;
      try { state = (await be.getState()) || state; } catch (e) {}
      resync(true); paintAll(); liveState();
    });
  }
}

(async function boot() {
  try { be = await createBackend(); }
  catch (e) { console.error(e); $('#boot').hidden = true; $('#auth').hidden = false; $('#auth-err').textContent = 'No se pudo conectar con el servidor. Recarga la página.'; return; }
  authUI();
  if (be.mode === 'demo') $('#auth-mode').textContent = 'Modo demostración local';
  be.onUser((u) => {
    $('#boot').hidden = true;
    if (!u) { if (started) location.reload(); $('#auth').hidden = false; return; }
    me = u; startApp();
  });
})();

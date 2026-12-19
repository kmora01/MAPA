// MAPA DECODED · motor de diapositivas: escala 1920×1080 + transición "morph" (Magic Move) con GSAP
import { animateChart } from './mapa.js';
import { startLeaves, stopLeaves, startFloat, stopFloat } from './effects.js';

const BG = { y: '#F3C31A', k: '#111111', c: '#EBDFA8', w: '#FFFFFF' };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createDeck({ stage, viewport, slides, onChange, onEnter }) {
  const gsap = window.gsap;
  const els = slides.map((s, i) => {
    const el = document.createElement('section');
    el.className = `slide bg-${s.bg}${s.bg === 'k' ? ' light' : ''}${s.poll ? ' is-case' : ''}${s.id.startsWith('interpretacion') ? ' is-interp' : ''}`;
    el.dataset.id = s.id; el.dataset.i = i; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = s.html;
    stage.appendChild(el);
    return el;
  });
  let cur = -1, busy = false, queued = null, busyAt = 0;

  function fit() {
    const W = viewport.clientWidth, H = viewport.clientHeight;
    const s = Math.min(W / 1920, H / 1080);
    stage.style.transform = `translate(${(W - 1920 * s) / 2}px, ${(H - 1080 * s) / 2}px) scale(${s})`;
    stage._s = s;
  }
  addEventListener('resize', fit); fit();

  const units = (sl) => [...sl.children];
  const key = (e) => e.dataset.m || null;
  const rectIn = (el, base, s) => { const r = el.getBoundingClientRect(); return { x: (r.left - base.left) / s, y: (r.top - base.top) / s, w: r.width / s, h: r.height / s }; };

  // animaciones internas al entrar
  function enter(sl, morphed, first) {
    const fresh = (el) => !morphed || ![...morphed].some((m) => m.contains(el));
    const D = first ? 0.2 : 0.55;
    // gráficas
    sl.querySelectorAll('.chartcard, .scatter-card').forEach((c) => { if (fresh(c)) animateChart(c, gsap, D + 0.2); });
    sl.querySelectorAll('.mapa-scatter .sc-pts circle').forEach((c, i, a) => { if (fresh(c)) gsap.fromTo(c, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .4, delay: D + i * (1.6 / a.length), ease: 'back.out(3)' }); });
    sl.querySelectorAll('.sc-fit').forEach((l) => { if (fresh(l)) gsap.fromTo(l, { opacity: 0 }, { opacity: 1, delay: D + 1.8, duration: .8 }); });
    // contadores
    sl.querySelectorAll('.count').forEach((el) => {
      if (!fresh(el)) return;
      const to = +el.dataset.to, o = { v: 0 }, dec = 0;
      gsap.to(o, { v: to, duration: 1.6, delay: D, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('es-CO'); } });
    });
    // barras
    sl.querySelectorAll('.hb-t i, .evb i').forEach((b, i) => { if (fresh(b)) gsap.fromTo(b, { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: 1.1, delay: D + i * .15, ease: 'power3.out' }); });
    sl.querySelectorAll('.rise i').forEach((b, i) => { if (fresh(b)) gsap.fromTo(b, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .9, delay: D + i * .12, ease: 'back.out(1.6)' }); });
    // tarjetas y filas en cascada
    const items = [...sl.querySelectorAll('.crd, .evc, .rt, .tbl .tr, .keys li, .mx, .col, .vs > div, .hx, .opt, .mt tr, .sm')].filter(fresh);
    if (items.length) gsap.fromTo(items, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .6, delay: D, stagger: Math.min(.09, 1.2 / items.length), ease: 'power3.out', clearProps: 'transform,opacity' });
    // venn
    sl.querySelectorAll('.vc').forEach((v, i) => { if (fresh(v)) gsap.fromTo(v, { scale: .4, opacity: 0 }, { scale: 1, opacity: 1, duration: .9, delay: D + i * .25, ease: 'back.out(1.5)' }); });
    // cargador de bienvenida
    sl.querySelectorAll('.loader').forEach((ld) => {
      const pct = ld.querySelector('.pct'), bar = ld.querySelector('.ld-bar i'), o = { v: 0 };
      gsap.killTweensOf(ld._o || {});
      ld._o = o; ld.classList.remove('hot');
      gsap.to(o, { v: 100, duration: 32, ease: 'none', repeat: -1, repeatDelay: 2, onUpdate: () => { pct.textContent = Math.round(o.v); bar.style.width = o.v + '%'; ld.classList.toggle('hot', o.v > 80); } });
    });
    sl.querySelectorAll('[data-leaves]').forEach((l) => startLeaves(l, gsap));
    sl.querySelectorAll('.floaty').forEach((f) => setTimeout(() => startFloat(f, gsap, f.classList.contains('seal-xl') ? 46 : 18), 1400));
    onEnter && onEnter(sl, slides[+sl.dataset.i]);
  }
  function fxOff(sl) {
    sl.querySelectorAll('[data-leaves]').forEach(stopLeaves);
    sl.querySelectorAll('.floaty').forEach((f) => stopFloat(f, gsap));
    sl.querySelectorAll('.loader').forEach((ld) => ld._o && gsap.killTweensOf(ld._o));
  }

  function setBg(n, dur) { gsap.to(stage, { backgroundColor: BG[slides[n].bg] || BG.y, duration: dur, ease: 'power2.inOut' }); }

  function show(n) { // sin animación
    els.forEach((e, i) => { if (i !== n) fxOff(e); e.classList.toggle('is-active', i === n); e.classList.remove('is-moving'); e.setAttribute('aria-hidden', i === n ? 'false' : 'true'); });
    gsap.set(stage, { backgroundColor: BG[slides[n].bg] || BG.y });
    cur = n; enter(els[n], null, true); onChange && onChange(n);
  }

  let far = -1;
  // si una transición quedó a medias (p. ej. Safari en segundo plano), salta directo sin animación
  function force(n) {
    gsap.killTweensOf(els); els.forEach((e) => { gsap.killTweensOf(e.querySelectorAll('*')); gsap.set([e, ...e.children], { clearProps: 'all' }); });
    busy = false; far = -1; queued = null; show(n);
  }
  function go(n, opt = {}) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === cur) return;
    if (busy && Date.now() - busyAt > 4000) { force(n); return; }
    if (busy) { queued = n; return; }
    if (cur < 0 || opt.instant || reduce || Math.abs(n - cur) > 6) {
      if (cur >= 0 && !opt.instant) {
        if (far === n) return; far = n; busy = true; busyAt = Date.now();
        const a = els[cur];
        gsap.to(a, { opacity: 0, duration: .3, onComplete: () => { gsap.set(a, { clearProps: 'opacity' }); busy = false; far = -1; show(n); gsap.fromTo(els[n], { opacity: 0 }, { opacity: 1, duration: .45, clearProps: 'opacity' }); if (queued !== null && queued !== n) { const q = queued; queued = null; go(q); } else queued = null; } });
        setBg(n, .6); return;
      }
      show(n); return;
    }
    busy = true; busyAt = Date.now();
    const a = els[cur], b = els[n], dir = n > cur ? 1 : -1;
    b.classList.add('is-moving');
    a.querySelectorAll('.floaty').forEach((f) => stopFloat(f, gsap));
    gsap.set([b, ...b.querySelectorAll('*')], { clearProps: 'transform,opacity,filter,clipPath' });
    const s = stage._s || 1;
    const baseA = a.getBoundingClientRect(), baseB = b.getBoundingClientRect();
    const A = units(a), B = units(b);
    const pool = {}; A.forEach((e) => { const k = key(e); if (k) (pool[k] = pool[k] || []).push(e); });
    const pairs = [], fresh = [], used = new Set(), morphed = new Set();
    B.forEach((e) => { const k = key(e); const o = k && pool[k] && pool[k].shift(); if (o) { pairs.push([o, e]); used.add(o); morphed.add(e); } else fresh.push(e); });
    const gone = A.filter((e) => !used.has(e));
    const rects = pairs.map(([o, e]) => [rectIn(o, baseA, s), rectIn(e, baseB, s)]);
    const D = 1.15, E = 'power3.inOut';
    const done = () => {
      fxOff(a); a.classList.remove('is-active', 'is-moving'); a.setAttribute('aria-hidden', 'true');
      gsap.set([a, ...a.children], { clearProps: 'all' });
      gsap.set(B, { clearProps: 'transform,opacity,filter,clipPath,zIndex' });
      b.classList.add('is-active'); b.classList.remove('is-moving'); b.setAttribute('aria-hidden', 'false');
      busy = false;
      if (queued !== null) { const q = queued; queued = null; go(q); }
    };
    cur = n; onChange && onChange(n);
    const T = gsap.timeline({ onComplete: done });
    setBg(n, D * .8);
    gsap.set(a, { zIndex: 1 }); gsap.set(b, { zIndex: 2 });
    // 1 · elementos compartidos: vuelan y cambian de tamaño (FLIP), con fundido cruzado
    pairs.forEach(([o, e], i) => {
      const [r0, r1] = rects[i];
      let sx = r0.w / Math.max(1, r1.w), sy = r0.h / Math.max(1, r1.h);
      const ar = sx / sy; if (ar > .8 && ar < 1.25) { const u = Math.sqrt(sx * sy); sx = sy = u; }
      gsap.set([o, e], { transformOrigin: '0 0' });
      T.fromTo(e, { x: r0.x - r1.x, y: r0.y - r1.y, scaleX: sx, scaleY: sy, opacity: 0 }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: D, ease: E }, 0)
        .to(e, { opacity: 1, duration: D * .5, ease: 'power1.inOut' }, D * .2)
        .to(o, { x: r1.x - r0.x, y: r1.y - r0.y, scaleX: 1 / sx, scaleY: 1 / sy, duration: D, ease: E }, 0)
        .to(o, { opacity: 0, duration: D * .45, ease: 'power1.in' }, D * .15);
    });
    // 2 · lo que solo existe en la diapositiva anterior se disuelve
    T.to(gone, { opacity: 0, scale: .94, y: -30 * dir, filter: 'blur(8px)', duration: .5, ease: 'power2.in', stagger: .03 }, 0);
    // 3 · lo nuevo se construye progresivamente
    fresh.forEach((e, i) => {
      if (e.classList.contains('stripe') || e.classList.contains('full') || e.classList.contains('flor')) {
        T.fromTo(e, { opacity: 0, scale: e.classList.contains('flor') ? .85 : 1 }, { opacity: 1, scale: 1, duration: .9, ease: 'power2.out' }, .3);
        return;
      }
      T.fromTo(e, { opacity: 0, y: 40 * dir, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .85, ease: 'power3.out' }, .4 + Math.min(i, 8) * .08);
    });
    T.add(() => enter(b, morphed), .3);
  }

  return { go, force, get stuck() { return busy && Date.now() - busyAt > 4000; }, get cur() { return cur; }, els, fit, get N() { return slides.length; } };
}

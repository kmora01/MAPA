// MAPA DECODED · efectos: hojas de guayacán con brisa, sello flotante, hojas de voto
const rnd = (a, b) => a + Math.random() * (b - a);

// hojas de guayacán recortadas de las mismas imágenes de los árboles de la charla
const HOJAS = Array.from({ length: 12 }, (_, i) => `assets/img/hojas/h${i}.webp`);
HOJAS.forEach((src) => { const im = new Image(); im.src = src; });
const hoja = () => `<img src="${HOJAS[Math.floor(Math.random() * HOJAS.length)]}" alt="" draggable="false">`;

// puntos de salida: la copa de los árboles (imágenes de guayacán) de la misma diapositiva
function canopies(layer) {
  const sl = layer.closest('.slide'), st = sl && sl.parentElement;
  if (!sl) return [];
  const sr = sl.getBoundingClientRect(), sc = sr.width / 1920 || 1;
  return [...sl.querySelectorAll('img.flor, img.grove')].map((t) => {
    const r = t.getBoundingClientRect();
    return { x: (r.left - sr.left) / sc, y: (r.top - sr.top) / sc, w: r.width / sc, h: r.height / sc };
  }).filter((b) => b.w > 40 && b.h > 40);
}

// brisa con hojas que se desprenden de los guayacanes; .ground = se posan en el piso y el viento las arrastra
export function startLeaves(layer, gsap) {
  if (!layer || layer._tl) return;
  const n = +layer.dataset.leaves || 20, ground = layer.classList.contains('ground');
  const W = 1920, H = 1080, tweens = [];
  layer.innerHTML = '';
  let trees = null;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('div');
    el.className = 'leaf';
    const s = rnd(36, 72);
    el.style.width = el.style.height = s + 'px';
    el.innerHTML = hoja();
    layer.appendChild(el);
    const run = (first) => {
      if (!trees || !trees.length) trees = canopies(layer);
      let x0, y0;
      if (trees.length && Math.random() < 0.8) {
        const t = trees[Math.floor(Math.random() * trees.length)];
        x0 = t.x + rnd(0.15, 0.85) * t.w; y0 = t.y + rnd(0.1, 0.6) * t.h;
        x0 = Math.max(-40, Math.min(W - 40, x0)); y0 = Math.max(-40, Math.min(H - 200, y0));
      } else { x0 = rnd(-200, W - 100); y0 = -60; }
      const dist = H + 60 - y0, dur = Math.max(5, dist / rnd(70, 115)), drift = rnd(160, 560) * (dist / H + 0.3);
      const floor = H - rnd(14, 60);
      el.firstChild && (el.firstChild.src = HOJAS[Math.floor(Math.random() * HOJAS.length)]);
      gsap.set(el, { x: x0, y: y0, rotation: rnd(0, 360), opacity: 0, scale: 0.6 });
      const tl = gsap.timeline({ delay: first ? rnd(0, 9) : rnd(0, 3), onComplete: () => run(false) });
      tl.to(el, { opacity: 1, scale: 1, duration: 0.8, ease: 'power1.out' }, 0)
        .to(el, { y: ground ? floor : H + 60, duration: dur, ease: ground ? 'power1.in' : 'sine.in' }, 0)
        .to(el, { x: x0 + drift, duration: dur, ease: 'sine.inOut' }, 0)
        .to(el, { rotation: `+=${rnd(200, 620)}`, duration: dur, ease: 'none' }, 0)
        .to(el, { keyframes: [{ rotationX: 60, rotationY: 20, duration: dur / 4 }, { rotationX: 0, rotationY: 0, duration: dur / 4 }, { rotationX: 50, rotationY: -25, duration: dur / 4 }, { rotationX: 0, rotationY: 0, duration: dur / 4 }] }, 0);
      if (ground) tl.to(el, { x: `+=${rnd(120, 380)}`, rotation: `+=${rnd(60, 200)}`, duration: rnd(5, 9), ease: 'sine.out' }).to(el, { opacity: 0, duration: 1.4 }, '-=1.4');
      tweens.push(tl);
      if (tweens.length > n * 3) tweens.splice(0, n);
    };
    run(true);
  }
  layer._tl = tweens;
}
export function stopLeaves(layer) {
  if (!layer || !layer._tl) return;
  layer._tl.forEach((t) => t.kill());
  layer._tl = null; layer.innerHTML = '';
}

// flotación aleatoria suave
export function startFloat(el, gsap, amp = 26) {
  if (el._fl) return;
  const step = () => { el._fl = gsap.to(el, { x: rnd(-amp, amp), y: rnd(-amp * 0.7, amp * 0.7), rotation: rnd(-4, 4), duration: rnd(2.4, 4.4), ease: 'sine.inOut', onComplete: step }); };
  step();
  if (el.classList.contains('repel')) startRepel(el, gsap);
}
export function stopFloat(el, gsap) {
  if (el._fl) { el._fl.kill(); el._fl = null; gsap.set(el, { x: 0, y: 0, rotation: 0 }); }
  if (el._rp) { window.removeEventListener('pointermove', el._rp); el._rp = null; gsap.to(el, { xPercent: 0, yPercent: 0, rotationY: 0, rotationX: 0, duration: 0.6 }); }
}
// el sello huye del cursor y vuelve con rebote (se mueve con el mouse)
function startRepel(el, gsap) {
  gsap.set(el, { transformPerspective: 1000 });
  const qx = gsap.quickTo(el, 'xPercent', { duration: 0.9, ease: 'power3.out' }), qy = gsap.quickTo(el, 'yPercent', { duration: 0.9, ease: 'power3.out' });
  const rx = gsap.quickTo(el, 'rotationX', { duration: 0.9, ease: 'power3.out' }), ry = gsap.quickTo(el, 'rotationY', { duration: 0.9, ease: 'power3.out' });
  el._rp = (e) => {
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy), R = r.width * 0.75;
    if (d < R) {
      const f = (1 - d / R) * 22, ux = d ? dx / d : 0, uy = d ? dy / d : 0;
      qx(-ux * f); qy(-uy * f); ry(dx / r.width * 26); rx(-dy / r.height * 26);
    } else { qx(0); qy(0); rx(0); ry(0); }
  };
  window.addEventListener('pointermove', el._rp);
}

// hoja con las iniciales de quien vota, cae desde la opción elegida
export function voteLeaf(poll, optEl, initials, gsap) {
  const box = poll.querySelector('.leaf-fall'); if (!box || !optEl) return;
  const pr = poll.getBoundingClientRect(), or = optEl.getBoundingClientRect();
  const sc = pr.width / poll.offsetWidth || 1;
  const x = (or.right - pr.left) / sc - rnd(80, 150), y = (or.top - pr.top) / sc + rnd(-6, 10);
  const el = document.createElement('div');
  el.className = 'vleaf';
  el.innerHTML = `${hoja()}<b>${initials}</b>`;
  box.appendChild(el);
  const fall = rnd(160, 300);
  gsap.timeline({ onComplete: () => el.remove() })
    .fromTo(el, { x, y, scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2.5)' })
    .to(el, { y: y + fall, duration: 2.6, ease: 'power1.in' }, .3)
    .to(el, { x: x + rnd(-120, 60), rotation: rnd(-14, 14), duration: 2.6, ease: 'sine.inOut' }, .3)
    .fromTo(el.firstChild, { rotation: rnd(-30, 30) }, { rotation: `+=${rnd(-200, 200)}`, duration: 2.9, ease: 'none' }, 0)
    .to(el, { opacity: 0, duration: .6 }, 2.3);
}
export const initialsOf = (name) => (name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || '?';

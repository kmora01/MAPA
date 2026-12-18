// MAPA DECODED · efectos: hojas y flores de guayacán con brisa, sello flotante, hojas de voto
const COLORS = ['#F3C31A', '#F6D55C', '#E9B10C', '#E28C44', '#FBE38A'];
const rnd = (a, b) => a + Math.random() * (b - a);

// flor/hoja de guayacán amarillo (pétalo arrugado)
function petal(color) {
  const v = Math.random();
  if (v < 0.55) return `<svg viewBox="0 0 40 40"><path d="M20 3c7 5 12 13 9 22-2 7-8 11-9 12-1-1-7-5-9-12C8 16 13 8 20 3z" fill="${color}"/><path d="M20 7v28" stroke="rgba(120,80,0,.35)" stroke-width="1.4" fill="none"/></svg>`;
  return `<svg viewBox="0 0 40 40"><g fill="${color}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="20" cy="11" rx="6.5" ry="9" transform="rotate(${a} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="4" fill="#C98A00"/></svg>`;
}

// brisa con hojas cayendo; .ground = se posan en el piso y el viento las arrastra
export function startLeaves(layer, gsap) {
  if (!layer || layer._tl) return;
  const n = +layer.dataset.leaves || 20, ground = layer.classList.contains('ground');
  const W = 1920, H = 1080, tweens = [];
  layer.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const el = document.createElement('div');
    el.className = 'leaf';
    const s = rnd(16, 42);
    el.style.width = el.style.height = s + 'px';
    el.innerHTML = petal(COLORS[i % COLORS.length]);
    layer.appendChild(el);
    const run = (first) => {
      const x0 = rnd(-200, W - 100), dur = rnd(9, 16), drift = rnd(220, 620);
      const floor = H - rnd(14, 60);
      gsap.set(el, { x: x0, y: -60, rotation: rnd(0, 360), opacity: 1 });
      const tl = gsap.timeline({ delay: first ? rnd(0, 10) : rnd(0, 3), onComplete: () => run(false) });
      tl.to(el, { y: ground ? floor : H + 60, duration: dur, ease: ground ? 'power1.in' : 'none' }, 0)
        .to(el, { x: x0 + drift, duration: dur, ease: 'sine.inOut' }, 0)
        .to(el, { rotation: `+=${rnd(240, 720)}`, duration: dur, ease: 'none' }, 0)
        .to(el, { keyframes: [{ rotationX: 60, duration: dur / 4 }, { rotationX: 0, duration: dur / 4 }, { rotationX: 50, duration: dur / 4 }, { rotationX: 0, duration: dur / 4 }] }, 0);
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
  const step = () => { el._fl = gsap.to(el, { x: rnd(-amp, amp), y: rnd(-amp, amp), rotation: rnd(-3, 3), duration: rnd(2.6, 4.2), ease: 'sine.inOut', onComplete: step }); };
  step();
}
export function stopFloat(el, gsap) { if (el._fl) { el._fl.kill(); el._fl = null; gsap.set(el, { x: 0, y: 0, rotation: 0 }); } }

// hoja con las iniciales de quien vota, cae desde la opción elegida
export function voteLeaf(poll, optEl, initials, gsap) {
  const box = poll.querySelector('.leaf-fall'); if (!box || !optEl) return;
  const pr = poll.getBoundingClientRect(), or = optEl.getBoundingClientRect();
  const sc = pr.width / poll.offsetWidth || 1;
  const x = (or.right - pr.left) / sc - rnd(80, 150), y = (or.top - pr.top) / sc + rnd(-6, 10);
  const el = document.createElement('div');
  el.className = 'vleaf';
  const col = COLORS[Math.floor(Math.random() * 3)];
  el.innerHTML = `<svg viewBox="0 0 60 60"><path d="M30 4c11 7 19 19 14 33-3 10-12 16-14 18-2-2-11-8-14-18C11 23 19 11 30 4z" fill="${col}" stroke="#8a5a00" stroke-width="1.2"/><path d="M30 10v44" stroke="rgba(120,80,0,.35)" stroke-width="1.4"/><text x="30" y="37" text-anchor="middle">${initials}</text></svg>`;
  box.appendChild(el);
  const fall = rnd(160, 300);
  gsap.timeline({ onComplete: () => el.remove() })
    .fromTo(el, { x, y, scale: 0, rotation: rnd(-30, 30), opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2.5)' })
    .to(el, { y: y + fall, duration: 2.6, ease: 'power1.in' }, .3)
    .to(el, { x: x + rnd(-120, 60), rotation: `+=${rnd(-160, 160)}`, duration: 2.6, ease: 'sine.inOut' }, .3)
    .to(el, { opacity: 0, duration: .6 }, 2.3);
}
export const initialsOf = (name) => (name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || '?';

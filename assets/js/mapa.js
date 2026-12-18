// MAPA DECODED · generador de registros simulados, métricas y gráfica animada (SVG)
// Línea de tiempo: minuto 0 = 09:00 (colocación del equipo) → minuto 1440 = 09:00 del día siguiente.
// Sueño por defecto 22:00–06:00 (min 780–1260). Lecturas cada 20 min en vigilia y cada 30 min en sueño.

export const PAL = {
  mustard: '#F3C31A', black: '#111111', cream: '#EBDFA8', brick: '#9D201A',
  orange: '#E4491C', soft: '#E28C44', ink: '#1A1A1A', paper: '#F7EFCF'
};

// ---------- utilidades ----------
function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const sig = (x) => 1 / (1 + Math.exp(-x));
export const clock = (m) => { const t = (540 + m) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
const mean = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, a.length - 1)); };
const r0 = (x) => Math.round(x), r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;

// ---------- generador ----------
// p: { seed, sleep:[780,1260], day:[sys,dia,hr], night:[sys,dia,hr], noise:[sys,dia], hrNoise,
//      mods: [fn(t, v, r) -> v], fail: fn(t, r) -> bool (lectura fallida), schedule: {day:20,night:30}, stopAt }
export function generate(p) {
  const r = rng(p.seed || 7);
  const [s0, s1] = p.sleep || [780, 1260];
  const sch = p.schedule || { day: 20, night: 30 };
  const out = [];
  let t = 0;
  while (t < 1440) {
    const asleep = t >= s0 && t < s1;
    // transición suave vigilia→sueño (≈ 22:00) y sueño→vigilia (≈ 06:00)
    const w = sig((t - s0 - 20) / 25) * (1 - sig((t - s1 + 10) / 22));
    const base = (i) => p.day[i] + (p.night[i] - p.day[i]) * w;
    let v = {
      t, asleep,
      sys: base(0) + gauss(r) * (p.noise ? p.noise[0] : 7),
      dia: base(1) + gauss(r) * (p.noise ? p.noise[1] : 5),
      hr: base(2) + gauss(r) * (p.hrNoise || 5),
      valid: true
    };
    (p.mods || []).forEach((f) => { v = f(t, v, r) || v; });
    if (p.stopAt != null && t >= p.stopAt) v.valid = false;
    if (p.fail && p.fail(t, r, v)) v.valid = false;
    v.sys = r0(v.sys); v.dia = r0(Math.min(v.dia, v.sys - 18)); v.hr = r0(v.hr);
    out.push(v);
    t += asleep ? sch.night : sch.day;
  }
  return out;
}

// ---------- métricas ----------
export function metrics(rd, opts = {}) {
  const ok = rd.filter((x) => x.valid);
  const D = ok.filter((x) => !x.asleep), N = ok.filter((x) => x.asleep);
  const ds = rd.filter((x) => !x.asleep).length, ns = rd.filter((x) => x.asleep).length;
  const S = (a, k) => r0(mean(a.map((x) => x[k])));
  const out = {
    n: { total: rd.length, valid: ok.length, day: D.length, night: N.length, daySched: ds, nightSched: ns, pct: r0((ok.length / rd.length) * 100) },
    h24: { sys: S(ok, 'sys'), dia: S(ok, 'dia'), hr: S(ok, 'hr') },
    day: { sys: S(D, 'sys'), dia: S(D, 'dia'), hr: S(D, 'hr') },
    night: { sys: S(N, 'sys'), dia: S(N, 'dia'), hr: S(N, 'hr') }
  };
  const dS = mean(D.map((x) => x.sys)), nS = mean(N.map((x) => x.sys));
  const dD = mean(D.map((x) => x.dia)), nD = mean(N.map((x) => x.dia));
  out.dip = { sys: r1(((dS - nS) / dS) * 100), dia: r1(((dD - nD) / dD) * 100), ratio: r2(nS / dS) };
  out.pattern = out.dip.sys > 20 ? 'Dipper extremo' : out.dip.sys >= 10 ? 'Dipper' : out.dip.sys >= 0 ? 'No dipper' : 'Riser (dipper reverso)';
  // carga tensional
  const over = (x) => x.asleep ? (x.sys >= 120 || x.dia >= 70) : (x.sys >= 135 || x.dia >= 85);
  out.load = r0((ok.filter(over).length / ok.length) * 100);
  out.loadSys = r0((ok.filter((x) => x.asleep ? x.sys >= 120 : x.sys >= 135).length / ok.length) * 100);
  out.loadDia = r0((ok.filter((x) => x.asleep ? x.dia >= 70 : x.dia >= 85).length / ok.length) * 100);
  // variabilidad
  out.sd = { sys: r1(sd(ok.map((x) => x.sys))), day: r1(sd(D.map((x) => x.sys))), night: r1(sd(N.map((x) => x.sys))) };
  out.wsd = r1((out.sd.day * 16 + out.sd.night * 8) / 24);
  let arv = 0; for (let i = 1; i < ok.length; i++) arv += Math.abs(ok[i].sys - ok[i - 1].sys);
  out.arv = r1(arv / (ok.length - 1));
  // presión de pulso y AASI (1 − pendiente de PAD sobre PAS)
  out.pp = r0(mean(ok.map((x) => x.sys - x.dia)));
  const xs = ok.map((x) => x.sys), ys = ok.map((x) => x.dia), mx = mean(xs), my = mean(ys);
  let num = 0, den = 0; xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
  out.slope = r2(num / den); out.aasi = r2(1 - num / den);
  // pico matutino (sleep-trough): media 2 h tras despertar − media de 3 lecturas centradas en el nadir nocturno
  const wake = opts.wake ?? 1260;
  if (N.length >= 3) {
    let k = 0; N.forEach((x, i) => { if (x.sys < N[k].sys) k = i; });
    const lo = Math.max(1, Math.min(N.length - 2, k));
    const trough = mean([N[lo - 1].sys, N[lo].sys, N[lo + 1].sys]);
    const morn = ok.filter((x) => x.t >= wake && x.t < wake + 120);
    const pre = ok.filter((x) => x.t >= wake - 120 && x.t < wake);
    out.mbps = { trough: r0(trough), morning: r0(mean(morn.map((x) => x.sys))), surge: r0(mean(morn.map((x) => x.sys)) - trough),
      prewake: r0(mean(morn.map((x) => x.sys)) - mean(pre.map((x) => x.sys))), nadirAt: N[k].t };
  }
  // episodios hipotensivos diurnos (SynABPM 1)
  out.hypo = { lt90: D.filter((x) => x.sys < 90).length, lt100: D.filter((x) => x.sys < 100).length };
  // máximo intervalo sin lecturas válidas (min)
  let gap = 0, last = 0; ok.forEach((x) => { gap = Math.max(gap, x.t - last); last = x.t; }); gap = Math.max(gap, 1440 - last);
  out.maxGap = gap;
  return out;
}

// valle/pico e índice de suavidad (efecto = basal − tratamiento, por horas)
export function troughPeak(base, tx, doseAt) {
  const hourly = [];
  for (let h = 0; h < 24; h++) {
    const a = base.filter((x) => x.valid && x.t >= h * 60 && x.t < h * 60 + 60).map((x) => x.sys);
    const b = tx.filter((x) => x.valid && x.t >= h * 60 && x.t < h * 60 + 60).map((x) => x.sys);
    if (a.length && b.length) hourly.push({ h, eff: mean(a) - mean(b) });
  }
  const peak = Math.max(...hourly.map((x) => x.eff));
  const tr = hourly.filter((x) => x.h * 60 >= doseAt - 120 && x.h * 60 < doseAt).map((x) => x.eff);
  const trough = mean(tr);
  const effs = hourly.map((x) => x.eff);
  return { peak: r0(peak), trough: r0(trough), ratio: r0((trough / peak) * 100), si: r2(mean(effs) / sd(effs)), hourly };
}

// ---------- gráfica ----------
const W = 1000, H = 470, L = 58, R = 18, T = 22, B = 46;
const xOf = (t) => L + (t / 1440) * (W - L - R);
export function chartSVG(rd, opt = {}) {
  const yMin = opt.yMin ?? 40, yMax = opt.yMax ?? 200;
  const yOf = (v) => T + (1 - (v - yMin) / (yMax - yMin)) * (H - T - B);
  const [s0, s1] = opt.sleep || [780, 1260];
  const id = opt.id || 'c' + Math.random().toString(36).slice(2, 7);
  const ok = rd.filter((x) => x.valid);
  let g = `<svg class="mapa-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${opt.label || 'Registro MAPA de 24 horas'}">`;
  g += `<defs><linearGradient id="${id}-hot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.orange}" stop-opacity=".75"/><stop offset="1" stop-color="${PAL.brick}" stop-opacity=".35"/></linearGradient>
  <pattern id="${id}-night" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#1d1d1d"/><line x1="0" y1="0" x2="0" y2="10" stroke="#2a2a2a" stroke-width="4"/></pattern></defs>`;
  // fondo y sueño
  g += `<rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="${PAL.paper}"/>`;
  g += `<rect class="ch-night" x="${xOf(s0)}" y="${T}" width="${xOf(s1) - xOf(s0)}" height="${H - T - B}" fill="url(#${id}-night)" opacity=".12"/>`;
  g += `<text class="ch-lbl" x="${(xOf(s0) + xOf(s1)) / 2}" y="${T + 18}" text-anchor="middle">☾ SUEÑO</text>`;
  g += `<text class="ch-lbl" x="${(xOf(0) + xOf(s0)) / 2}" y="${T + 18}" text-anchor="middle">☀ VIGILIA</text>`;
  // rejilla
  for (let v = yMin; v <= yMax; v += 20) g += `<line x1="${L}" x2="${W - R}" y1="${yOf(v)}" y2="${yOf(v)}" class="ch-grid"/><text x="${L - 8}" y="${yOf(v) + 4}" class="ch-ax" text-anchor="end">${v}</text>`;
  for (let t = 0; t <= 1440; t += 120) g += `<line x1="${xOf(t)}" x2="${xOf(t)}" y1="${T}" y2="${H - B}" class="ch-grid"/><text x="${xOf(t)}" y="${H - B + 20}" class="ch-ax" text-anchor="middle">${clock(t)}</text>`;
  g += `<text x="16" y="${(T + H - B) / 2}" class="ch-ax" transform="rotate(-90 16 ${(T + H - B) / 2})" text-anchor="middle">mmHg · lpm</text>`;
  // zonas resaltadas
  (opt.spans || []).forEach((s) => { g += `<rect class="ch-span" x="${xOf(s.from)}" y="${T}" width="${xOf(s.to) - xOf(s.from)}" height="${H - T - B}" fill="${s.color || PAL.mustard}" opacity="${s.op || .28}"/>${s.label ? `<text class="ch-spanlbl" x="${(xOf(s.from) + xOf(s.to)) / 2}" y="${H - B - 10}" text-anchor="middle">${s.label}</text>` : ''}`; });
  // umbrales (escalón día/noche)
  const thr = (dv, nv) => `M${xOf(0)},${yOf(dv)} H${xOf(s0)} V${yOf(nv)} H${xOf(s1)} V${yOf(dv)} H${xOf(1440)}`;
  if (opt.thresholds !== false) {
    g += `<path d="${thr(135, 120)}" class="ch-thr"/><path d="${thr(85, 70)}" class="ch-thr"/>`;
    g += `<text x="${W - R - 4}" y="${yOf(135) - 6}" class="ch-thrl" text-anchor="end">135</text><text x="${W - R - 4}" y="${yOf(85) - 6}" class="ch-thrl" text-anchor="end">85</text>`;
    g += `<text x="${xOf(s1) - 4}" y="${yOf(120) - 6}" class="ch-thrl" text-anchor="end">120</text><text x="${xOf(s1) - 4}" y="${yOf(70) - 6}" class="ch-thrl" text-anchor="end">70</text>`;
  }
  if (opt.hline) opt.hline.forEach((h) => { g += `<line x1="${L}" x2="${W - R}" y1="${yOf(h.v)}" y2="${yOf(h.v)}" class="ch-hline" stroke="${h.color || PAL.brick}"/><text x="${L + 6}" y="${yOf(h.v) - 6}" class="ch-thrl" fill="${h.color || PAL.brick}">${h.label}</text>`; });
  // áreas sobre el umbral (carga)
  const area = (k, dv, nv) => {
    let d = '';
    ok.forEach((x, i) => {
      const th = x.asleep ? nv : dv;
      if (x[k] > th) {
        const w = (x.asleep ? 30 : 20) / 1440 * (W - L - R) / 2;
        d += `M${xOf(x.t) - w},${yOf(th)} V${yOf(x[k])} H${xOf(x.t) + w} V${yOf(th)} Z`;
      }
    });
    return d;
  };
  if (opt.load !== false) g += `<g class="ch-load"><path d="${area('sys', 135, 120)}" fill="url(#${id}-hot)"/><path d="${area('dia', 85, 70)}" fill="url(#${id}-hot)"/></g>`;
  // línea basal (comparación)
  const line = (arr, k) => arr.filter((x) => x.valid).map((x, i) => `${i ? 'L' : 'M'}${xOf(x.t).toFixed(1)},${yOf(x[k]).toFixed(1)}`).join(' ');
  if (opt.baseline) g += `<path d="${line(opt.baseline, 'sys')}" class="ch-base"/><path d="${line(opt.baseline, 'dia')}" class="ch-base"/>`;
  // FC
  if (opt.hr) g += `<path d="${line(rd, 'hr')}" class="ch-hr ch-draw"/>`;
  // series
  g += `<path d="${line(rd, 'sys')}" class="ch-sys ch-draw"/><path d="${line(rd, 'dia')}" class="ch-dia ch-draw"/>`;
  g += '<g class="ch-pts">';
  ok.forEach((x) => { g += `<circle cx="${xOf(x.t).toFixed(1)}" cy="${yOf(x.sys).toFixed(1)}" r="4.2" class="pt-s"/><circle cx="${xOf(x.t).toFixed(1)}" cy="${yOf(x.dia).toFixed(1)}" r="3.6" class="pt-d"/>`; });
  g += '</g>';
  // lecturas fallidas
  g += '<g class="ch-fail">';
  rd.filter((x) => !x.valid).forEach((x) => { const cx = xOf(x.t), cy = H - B - 8; g += `<path d="M${cx - 5},${cy - 5} L${cx + 5},${cy + 5} M${cx + 5},${cy - 5} L${cx - 5},${cy + 5}"/>`; });
  g += '</g>';
  // marcadores (dosis, eventos)
  (opt.marks || []).forEach((m) => { const x = xOf(m.t); g += `<g class="ch-mark"><line x1="${x}" x2="${x}" y1="${T}" y2="${H - B}" stroke="${m.color || PAL.black}"/><rect x="${x - (m.w || 46)}" y="${T + 26}" width="${(m.w || 46) * 2}" height="24" rx="12" fill="${m.color || PAL.black}"/><text x="${x}" y="${T + 43}" text-anchor="middle" class="ch-markt">${m.label}</text></g>`; });
  // anotaciones (flechas/etiquetas sobre puntos)
  (opt.notes || []).forEach((n) => { const x = xOf(n.t), y = yOf(n.v); g += `<g class="ch-note"><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${n.color || PAL.brick}" stroke-width="3"/><line x1="${x}" y1="${y - 13}" x2="${x + (n.dx || 0)}" y2="${y - (n.dy || 46)}" stroke="${n.color || PAL.brick}" stroke-width="2.5"/><text x="${x + (n.dx || 0)}" y="${y - (n.dy || 46) - 8}" text-anchor="middle" class="ch-notet" fill="${n.color || PAL.brick}">${n.label}</text></g>`; });
  // leyenda
  g += `<g class="ch-leg" transform="translate(${L + 8},${H - 12})"><circle r="5" cx="0" cy="-4" class="pt-s"/><text x="10" y="0">PAS</text><circle r="5" cx="62" cy="-4" class="pt-d"/><text x="72" y="0">PAD</text>${opt.hr ? '<line x1="118" x2="140" y1="-4" y2="-4" class="ch-hr"/><text x="146" y="0">FC</text>' : ''}${opt.baseline ? '<line x1="190" x2="214" y1="-4" y2="-4" class="ch-base"/><text x="220" y="0">MAPA basal sin tratamiento</text>' : ''}<rect x="${opt.baseline ? 420 : 196}" y="-12" width="16" height="12" fill="${PAL.orange}" opacity=".7"/><text x="${opt.baseline ? 442 : 218}" y="0">Lectura sobre el umbral</text><path transform="translate(${opt.baseline ? 640 : 410},-5)" d="M-5,-5 L5,5 M5,-5 L-5,5" class="ch-failx"/><text x="${opt.baseline ? 652 : 422}" y="0">Lectura fallida</text></g>`;
  g += '</svg>';
  return g;
}

// animación de entrada de la gráfica
export function animateChart(root, gsap, delay = 0) {
  root.querySelectorAll('.mapa-chart').forEach((svg) => {
    const tl = gsap.timeline({ delay });
    svg.querySelectorAll('.ch-draw').forEach((p) => {
      const len = p.getTotalLength ? p.getTotalLength() : 3000;
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      tl.to(p, { strokeDashoffset: 0, duration: 2.1, ease: 'power2.inOut' }, 0);
    });
    const pts = svg.querySelectorAll('.ch-pts circle');
    tl.fromTo(pts, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .35, ease: 'back.out(3)', stagger: { each: 2.1 / Math.max(1, pts.length), from: 'start' } }, 0.05);
    tl.fromTo(svg.querySelectorAll('.ch-load path'), { opacity: 0 }, { opacity: 1, duration: .9 }, 1.6);
    tl.fromTo(svg.querySelectorAll('.ch-fail path'), { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, stagger: .05, duration: .3 }, 1.2);
    svg.querySelectorAll('.ch-mark, .ch-note, .ch-span, .ch-spanlbl, .ch-base').forEach((el, i) => { const o = +(el.getAttribute('opacity') || 1); tl.fromTo(el, { opacity: 0 }, { opacity: o, duration: .6 }, 1.9 + i * .12); });
  });
}

// dispersión PAD vs PAS (AASI)
export function scatterSVG(rd, m) {
  const ok = rd.filter((x) => x.valid);
  const W2 = 620, H2 = 470, l = 64, b = 54, t = 20, r = 20;
  const xs = [90, 200], ys = [40, 120];
  const X = (v) => l + (v - xs[0]) / (xs[1] - xs[0]) * (W2 - l - r), Y = (v) => t + (1 - (v - ys[0]) / (ys[1] - ys[0])) * (H2 - t - b);
  const mx = mean(ok.map((x) => x.sys)), my = mean(ok.map((x) => x.dia));
  const y1 = my + m.slope * (xs[0] - mx), y2 = my + m.slope * (xs[1] - mx);
  let g = `<svg class="mapa-scatter" viewBox="0 0 ${W2} ${H2}" role="img" aria-label="Dispersión de PAD frente a PAS"><rect x="${l}" y="${t}" width="${W2 - l - r}" height="${H2 - t - b}" fill="${PAL.paper}"/>`;
  for (let v = 100; v <= 200; v += 20) g += `<line x1="${X(v)}" x2="${X(v)}" y1="${t}" y2="${H2 - b}" class="ch-grid"/><text x="${X(v)}" y="${H2 - b + 22}" class="ch-ax" text-anchor="middle">${v}</text>`;
  for (let v = 40; v <= 120; v += 20) g += `<line x1="${l}" x2="${W2 - r}" y1="${Y(v)}" y2="${Y(v)}" class="ch-grid"/><text x="${l - 8}" y="${Y(v) + 5}" class="ch-ax" text-anchor="end">${v}</text>`;
  g += `<text x="${(l + W2 - r) / 2}" y="${H2 - 8}" class="ch-ax" text-anchor="middle">PAS (mmHg)</text><text x="16" y="${(t + H2 - b) / 2}" class="ch-ax" text-anchor="middle" transform="rotate(-90 16 ${(t + H2 - b) / 2})">PAD (mmHg)</text>`;
  g += '<g class="sc-pts">' + ok.map((x) => `<circle cx="${X(x.sys)}" cy="${Y(x.dia)}" r="6" />`).join('') + '</g>';
  g += `<line class="sc-fit" x1="${X(xs[0])}" y1="${Y(y1)}" x2="${X(xs[1])}" y2="${Y(y2)}"/>`;
  // recta de referencia con pendiente 1 (arterias distensibles: PAD acompaña a PAS)
  g += `<line class="sc-ref" x1="${X(110)}" y1="${Y(55)}" x2="${X(165)}" y2="${Y(110)}"/><text x="${X(165) + 6}" y="${Y(110)}" class="ch-thrl">pendiente ≈ 1 (AASI ≈ 0)</text>`;
  g += `<text x="${X(xs[1]) - 6}" y="${Y(y2) - 12}" class="sc-lbl" text-anchor="end">pendiente = ${m.slope.toFixed(2)}</text></svg>`;
  return g;
}

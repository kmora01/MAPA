// MAPA DECODED · contenido de la charla (diapositivas 1–25 del PowerPoint + casos nuevos)
import { CASES, M, TP, READINGS, at } from './cases.js';
import { chartSVG, scatterSVG, clock, PAL } from './mapa.js';

const IMG = 'assets/img/';
const L = ['A', 'B', 'C', 'D', 'E', 'F'];
const C = Object.fromEntries(CASES.map((c) => [c.id, c]));

// ---------- piezas reutilizables ----------
const stripe = (m = 'stripe', cls = '') => `<div class="stripe ${cls}" data-m="${m}"><i></i><i></i><i></i><i></i><i></i></div>`;
const seal = (cls = 'seal-s', m = 'seal') => `<img class="${cls}" data-m="${m}" src="${IMG}sello-un.webp" alt="Sello Universidad del Norte">`;
const ref = (t) => `<p class="ref" data-m="ref">${t}</p>`;
const I = {
  sun: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="9"/><path d="M24 4v7M24 37v7M4 24h7M37 24h7M9.9 9.9l5 5M33.1 33.1l5 5M9.9 38.1l5-5M33.1 14.9l5-5"/></svg>',
  moon: '<svg viewBox="0 0 48 48"><path d="M33 30A15 15 0 0 1 20 9a15 15 0 1 0 19 19 15 15 0 0 1-6 2z"/></svg>',
  h24: '<svg viewBox="0 0 48 48"><path d="M40 24a16 16 0 1 1-5-11.6"/><path d="M36 5v8h-8"/><text x="24" y="29" text-anchor="middle" font-size="12" font-weight="800" stroke="none" fill="currentColor">24h</text></svg>',
  home: '<svg viewBox="0 0 48 48"><path d="M8 22 24 8l16 14M12 19v20h24V19"/><path d="M20 39V28h8v11"/></svg>',
  heart: '<svg viewBox="0 0 48 48"><path d="M24 40S7 29 7 17a8.5 8.5 0 0 1 17-3 8.5 8.5 0 0 1 17 3c0 12-17 23-17 23z"/><path d="M11 24h8l3-5 4 10 3-5h8"/></svg>',
  check: '<svg viewBox="0 0 48 48"><path d="m12 25 8 8 16-17"/></svg>',
  warn: '<svg viewBox="0 0 48 48"><path d="M24 12v15M24 34v1"/></svg>',
  up: '<svg viewBox="0 0 48 48"><path d="M24 38V12M13 22l11-11 11 11"/></svg>',
  clock: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16"/><path d="M24 14v10l7 5"/></svg>',
  chart: '<svg viewBox="0 0 48 48"><path d="M10 38V26M20 38V18M30 38V22M40 38V10"/></svg>',
  target: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="2.5"/></svg>',
  book: '<svg viewBox="0 0 48 48"><path d="M8 12c6-2 11-1 16 3 5-4 10-5 16-3v24c-6-2-11-1-16 3-5-4-10-5-16-3zM24 15v24"/></svg>',
  cuff: '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="20" height="26" rx="4"/><path d="M12 20h8M12 26h8"/><path d="M26 25h6a6 6 0 0 1 6 6v7"/><rect x="34" y="8" width="8" height="12" rx="3"/></svg>',
  bed: '<svg viewBox="0 0 48 48"><path d="M6 36V14M6 28h36v8M42 28v-6a5 5 0 0 0-5-5H22v11"/><circle cx="14" cy="22" r="4"/></svg>',
  run: '<svg viewBox="0 0 48 48"><circle cx="30" cy="9" r="4"/><path d="m18 40 6-11 6 5 2 8M16 22l7-6 7 3 4 7 6 1M24 29l3-10"/></svg>',
  list: '<svg viewBox="0 0 48 48"><rect x="10" y="8" width="28" height="34" rx="3"/><path d="M17 18h14M17 25h14M17 32h9"/></svg>',
  drop: '<svg viewBox="0 0 48 48"><path d="M24 6s13 15 13 24a13 13 0 0 1-26 0C11 21 24 6 24 6z"/></svg>',
  pill: '<svg viewBox="0 0 48 48"><rect x="6" y="17" width="36" height="14" rx="7" transform="rotate(-35 24 24)"/><path d="m19 17 9 14"/></svg>',
  brain: '<svg viewBox="0 0 48 48"><path d="M20 8a6 6 0 0 0-6 6 6 6 0 0 0-5 9 6 6 0 0 0 3 10 6 6 0 0 0 8 5V8zM28 8a6 6 0 0 1 6 6 6 6 0 0 1 5 9 6 6 0 0 1-3 10 6 6 0 0 1-8 5V8z"/></svg>'
};
I.user = '<svg viewBox="0 0 48 48"><circle cx="24" cy="15" r="8"/><path d="M8 42c1-10 8-15 16-15s15 5 16 15"/></svg>';
const ico = (k, cls = '') => `<span class="ico ${cls}">${I[k]}</span>`;
const head = (title, icon = 'chart', m = 'head') => `<div class="head" data-m="${m}">${ico(icon)}<h2>${title}</h2></div>`;
const num = (v, suf = '') => `<b class="count" data-to="${v}">${v}</b>${suf}`;
const fmt = (x) => String(x).replace('.', ',');

const leaves = (n = 22, cls = '') => `<div class="leaf-layer ${cls}" data-leaves="${n}" aria-hidden="true"></div>`;
const DR = '<p class="ct-4">Dr. Kevin Mora<br><small>MD Internista · Cardiólogo</small></p>';

// tabla de valores del MAPA (como el reporte del equipo)
function statsTable(c) {
  const m = c.m, hot = (v, t) => (v >= t ? ' class="hi"' : '');
  const row = (lbl, p, n, ts, td) => `<tr><th>${lbl}</th><td>${n}</td><td${hot(p.sys, ts)}>${p.sys}</td><td${hot(p.dia, td)}>${p.dia}</td><td>${p.hr}</td><td>${p.sys - p.dia}</td></tr>`;
  return `<div class="stats" data-m="stats-${c.id}"><table><thead><tr><th>Periodo</th><th>Lecturas válidas</th><th>PAS media</th><th>PAD media</th><th>FC media</th><th>Presión de pulso</th></tr></thead><tbody>
    ${row('24 horas', m.h24, `${m.n.valid}/${m.n.total} · ${m.n.pct} %`, 130, 80)}
    ${row('Vigilia', m.day, `${m.n.day}/${m.n.daySched}`, 135, 85)}
    ${row('Sueño', m.night, `${m.n.night}/${m.n.nightSched}`, 120, 70)}
  </tbody></table><p class="stats-u">mmHg · lpm. En naranja: por encima del umbral ESH para ese periodo.</p></div>`;
}

// ---------- plantilla de caso (encuesta en vivo) ----------
function caseSlide(c) {
  return {
    id: `caso-${c.n}`, bg: 'y', poll: c.id, title: `Caso ${c.n}`,
    html: `${stripe()}
    <div class="case-top"><span class="tag" data-m="tag-${c.id}">CASO ${c.n} <small>/ ${CASES.length}</small></span><h2 class="case-q" data-m="q-${c.id}">${c.question}</h2></div>
    <div class="case-pt" data-m="pt-${c.id}"><b>${c.patient}</b><p>${c.vignette}</p></div>
    <div class="chartcard" data-m="chart-${c.id}">${c.chartHTML}</div>
    ${statsTable(c)}
    <div class="poll" data-m="poll-${c.id}" data-case="${c.id}">
      <div class="poll-head"><div class="timer"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="t-bg"/><circle cx="50" cy="50" r="44" class="t-fg"/></svg><b class="t-num">60</b></div>
      <div><p class="poll-state">Esperando votación…</p><p class="poll-count"><b class="p-total">0</b> respuestas</p></div></div>
      ${c.options.map((o, i) => `<div class="opt" data-i="${i}"><span class="opt-l">${L[i]}</span><span class="opt-t">${o}</span><span class="opt-bar"><i></i></span><span class="opt-n"><b>0</b> · <em>0 %</em></span></div>`).join('')}
      <div class="leaf-fall"></div>
    </div>`
  };
}

// ---------- plantilla de interpretación ----------
function interpSlide(c, rows, bullets) {
  return {
    id: `interpretacion-${c.n}`, bg: 'c', title: `Interpretación · caso ${c.n}`,
    html: `${stripe()}
    <div class="case-top"><span class="tag dark" data-m="tag-${c.id}">CASO ${c.n} · ${c.tag.toUpperCase()}</span><h2 class="case-q" data-m="q-${c.id}">${c.topic}</h2></div>
    <div class="chartcard sm" data-m="chart-${c.id}">${c.chartAnnot || c.chartHTML}</div>
    <div class="answer" data-m="poll-${c.id}">
      <p class="ans-k">Interpretación correcta</p>
      <p class="ans-v">${ico('check')}<span>${L[c.correct]}) ${c.options[c.correct]}</span></p>
      <table class="mt">${rows.map((r) => `<tr class="${r[2] || ''}"><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
    </div>
    <ul class="keys" data-m="pt-${c.id}">${bullets.map((b, i) => `<li><span class="k-n">${['¿Qué vemos?', '¿Por qué?', '¿Qué hacemos?'][i] || ''}</span><p>${b}</p></li>`).join('')}</ul>`
  };
}
const mrow = (m) => [
  ['24 h', `${m.h24.sys}/${m.h24.dia} mmHg`, m.h24.sys >= 130 || m.h24.dia >= 80 ? 'hi' : 'ok'],
  ['Vigilia', `${m.day.sys}/${m.day.dia} mmHg`, m.day.sys >= 135 || m.day.dia >= 85 ? 'hi' : 'ok'],
  ['Sueño', `${m.night.sys}/${m.night.dia} mmHg`, m.night.sys >= 120 || m.night.dia >= 70 ? 'hi' : 'ok'],
  ['Descenso nocturno PAS', `${fmt(m.dip.sys)} % · ${m.pattern}`, m.dip.sys < 10 || m.dip.sys > 20 ? 'hi' : 'ok']
];
// diapositiva de evidencia con tarjetas
const evCards = (id, title, h, cards, refs) => ({ id, bg: 'k', title, html: `${stripe()}<h2 class="h-left light" data-m="h">${h}</h2>
  <div class="ev-grid ${cards.length === 2 ? 'two' : cards.length === 4 ? 'four' : ''} fill">${cards.map((c) => `<div class="evc"><b class="big">${c[0]}</b><p>${c[1]}</p>${c[2] ? `<small>${c[2]}</small>` : ''}</div>`).join('')}</div>${refs ? ref(refs) : ''}` });
// diapositiva de evidencia con barras
const evBars = (id, title, h, n, nlbl, bars, max, take, refs, fmtv = (v) => `HR ${fmt(v.toFixed(2))}`) => ({ id, bg: 'k', title, html: `${stripe()}<h2 class="h-left light" data-m="h">${h}</h2>
  <div class="ev-hero fill"><p class="ev-n">${num(n)} <small>${nlbl}</small></p>
  <div class="ev-bars">${bars.map((r) => `<div class="evb"><span>${r[0]}</span><i class="${r[2]}" style="--w:${Math.max(4, (r[1] / max) * 100)}%"></i><b>${r[3] || fmtv(r[1])}</b></div>`).join('')}</div>
  <p class="ev-take">${take}</p></div>${ref(refs)}` });

// gráficas (base y anotada) de cada caso
CASES.forEach((c) => { c.chartHTML = chartSVG(c.data, { id: c.id, ...c.chart, hr: !!c.chart.hr }); });
{
  const c = C.c1; c.chartAnnot = chartSVG(c.data, { id: 'a1', spans: [{ from: at(13), to: at(15, 20), label: 'Sin datos 2 h 20 min', color: '#9D201A', op: .18 }, { from: at(1, 30), to: at(6), label: 'Sin datos 4 h 30 min', color: '#9D201A', op: .18 }] });
  const c6 = C.c6; c6.chartAnnot = chartSVG(c6.data, { id: 'a6', notes: [{ t: at(1), v: M.c6.night.sys + 26, label: 'Picos por apnea', dy: 40 }] });
  const c7 = C.c7; c7.chartAnnot = chartSVG(c7.data, { id: 'a7', ...c7.chart, hline: [{ v: 90, label: 'PAS 90', color: '#9D201A' }, { v: 60, label: 'PAD 60', color: '#E4491C' }], notes: [{ t: at(13, 40), v: 86, label: '86', dy: 30 }, { t: at(15), v: 88, label: '88', dy: 30, dx: 30 }] });
  const c8 = C.c8; c8.chartAnnot = chartSVG(c8.data, { id: 'a8', ...c8.chart, baseline: READINGS.c8base, spans: [{ from: at(11), to: at(13), label: 'Pico', op: .3 }, { from: at(5), to: at(7), label: 'Valle', color: '#E4491C', op: .22 }] });
  const c9 = C.c9; const nb = M.c9.mbps; c9.chartAnnot = chartSVG(c9.data, { id: 'a9', ...c9.chart, spans: [{ from: nb.nadirAt - 30, to: nb.nadirAt + 30, label: 'Nadir', color: '#111', op: .14 }, { from: at(6), to: at(8), label: '2 h tras despertar', op: .3 }] });
}

// ---------- la charla ----------
const S = [];
const add = (s) => S.push(s);

// 1 · Sello institucional con brisa
add({ id: 'inicio', bg: 'w', title: 'Inicio', html: `<img class="flor flor-tl" data-m="flor1" src="${IMG}guayacan.webp" alt=""><img class="flor flor-br" data-m="flor2" src="${IMG}guayacan.webp" alt="">
  ${leaves(26)}<img class="seal-xl floaty repel" data-m="seal" src="${IMG}sello-c.webp" alt="Sello Universidad del Norte">` });
// 2 · Bienvenidos (cargando)
add({ id: 'bienvenidos', bg: 'y', title: 'Bienvenidos', html: `${seal('seal-top')}
  <h1 class="welcome" data-m="title">BIENVENIDOS</h1><p class="welcome-sub" data-m="sub">Iniciamos en breve</p>
  <div class="loader" data-m="loader"><p>Cargando<span class="dots">…</span> <b class="pct">0</b><b>%</b></p><div class="ld-bar"><i></i></div></div>` });
// 3 · Ockham (diseñada)
add({ id: 'ockham', bg: 'k', title: 'La navaja de Ockham', html: `<div class="grit" aria-hidden="true"></div>
  <img class="monk" data-m="photo" src="${IMG}ockham-monje.webp" alt="Guillermo de Ockham">
  <div class="ock-t" data-m="quote"><p class="ock-1">LA NAVAJA DE</p><p class="ock-2">OCKHAM</p><p class="ock-3"><span>HA MUERTO</span></p>
  <p class="ock-4">“La explicación más simple suele ser la correcta”: <b>un solo diagnóstico</b> para todos los síntomas.</p></div>` });
// 4 · Saint
add({ id: 'saint', bg: 'k', title: 'Saint', html: `<img class="saint" data-m="photo" src="${IMG}saint-crop.webp" alt="Profesor Charles F. M. Saint">
  <div class="saint-t" data-m="quote"><span class="qmark">“</span><blockquote class="quote">Es más probable que un paciente tenga <em>varias enfermedades comunes</em> a que tenga <em>una sola enfermedad rara</em></blockquote>
  <p class="quote-a">Profesor Charles F. M. Saint</p><p class="quote-s">El dictum de Saint, la respuesta a la navaja de Ockham</p></div>` });
// 5–7 · Matemáticas (morph)
const mt = `<div class="mtitle" data-m="mtitle"><h3>CÓMO LAS MATEMÁTICAS IMITAN A LA VIDA</h3></div>`;
const zebra = (cls) => `<div class="zebra ${cls}" data-m="zebra"><p class="z-l">CEBRA</p><span class="vc vz">C</span><p class="dx">DIAGNÓSTICO</p><p class="dxn">AMILOIDOSIS</p><p class="dxs">3 de cada 100.000 personas</p><p class="dxp">P(C) = 0,003 %</p></div>`;
const venn = (cls) => `<div class="venn ${cls}" data-m="venn"><span class="vc va">A</span><span class="vc vb">B</span><span class="vi"></span></div>`;
add({ id: 'matematicas-1', bg: 'k', title: 'Probabilidad', html: `${mt}${venn('v-center')}
  <p class="formula" data-m="f1">P(A ∩ B) = P(A) · P(B | A)</p><p class="formula-s">La probabilidad de tener <b>A y B</b> a la vez</p>` });
add({ id: 'matematicas-2', bg: 'k', title: 'El paciente', html: `${mt}
  <div class="pt-card" data-m="pt"><div class="pt-id"><span class="male">♂</span><b>74A</b></div><p>DISNEA PROGRESIVA</p><p>EDEMA Y PARESTESIAS DE MIEMBROS INFERIORES</p><p>PROTEINURIA 1,2 g/día</p></div>
  ${zebra('z-right')}` });
add({ id: 'matematicas-3', bg: 'k', title: 'Caballos y cebras', html: `${mt}${zebra('z-left')}
  <p class="z-l horses" data-m="hl">CABALLOS</p>${venn('v-right')}
  <div class="hx hx-a"><p class="dx">DIAGNÓSTICO</p><p class="dxn">FALLA CARDÍACA</p><p class="dxs">10.000 de cada 100.000</p><p class="dxp">P(A) = 10 %</p></div>
  <div class="hx hx-b"><p class="dx">DIAGNÓSTICO</p><p class="dxn">DIABETES MELLITUS</p><p class="dxs">15.000 de cada 100.000</p><p class="dxp">P(B) = 15 %</p></div>
  <div class="hx hx-ab" data-m="f1"><p class="dxn big">P(A ∩ B) = 0,3 %</p><p class="dxs">300 de cada 100.000</p></div>
  <p class="verdict">Los caballos son <b>${num(100)} veces</b> más probables que la cebra</p>` });
// 8 · Multimorbilidad
add({ id: 'multimorbilidad', bg: 'c', title: 'Multimorbilidad', html: `${stripe()}<h2 class="h-left" data-m="h">MULTIMORBILIDAD EN LOS ADULTOS</h2>
  <div class="hbars fill">${[['< 65 años', 50.3, 'Medicare por discapacidad'], ['65–74 años', 62.0], ['75–84 años', 75.7], ['≥ 85 años', 81.5]].map((r, i) => `<div class="hb"><span class="hb-l">${r[0]}${r[2] ? `<small>${r[2]}</small>` : ''}</span><span class="hb-t" style="--w:${r[1]}%"><i class="c${i}"></i><b>${fmt(r[1].toFixed(1))} %</b></span></div>`).join('')}
  <div class="hb-axis"><span></span><span class="ticks">${[0, 20, 40, 60, 80, 100].map((t) => `<i style="left:${t}%">${t} %</i>`).join('')}</span></div>
  <p class="hb-ax">Prevalencia de multimorbilidad (≥ 2 condiciones crónicas)</p></div>
  ${ref('Salive ME. Multimorbidity in older adults. Epidemiol Rev. 2013;35:75–83. doi:10.1093/epirev/mxs009')}` });
// 9 · Error total
add({ id: 'error-total', bg: 'y', title: 'Error total', html: `${stripe()}
  <div class="eq" data-m="eq"><span class="eq-a">ERROR<br>TOTAL</span><span class="eq-s">=</span><span class="eq-f"><span>TASA</span><i></i><span>ERROR</span></span><span class="eq-s">×</span><span class="eq-a">PREVALENCIA<br>ENFERMEDAD</span></div>${stripe('stripe2', 'bottom')}` });
// 10 · Consultorio frente a MAPA (reconstruida en dos pasos con morph)
const obpmHero = (cls) => `<div class="obpm ${cls}" data-m="obpm"><div class="obpm-ic">${ico('cuff', 'xl')}${ico('h24', 'xl')}</div>
  <p>Cuando se depende solo de la <b>PA del consultorio</b> en lugar del <b>MAPA de 24 horas</b>, cerca de <span class="hl">1 de cada 3 pacientes</span> <small>(30–35 %)</small> queda mal clasificado.</p></div>`;
add({ id: 'consultorio-1', bg: 'y', title: 'Consultorio vs MAPA', html: `${stripe()}${obpmHero('hero')}
  <div class="third" data-m="third">${[0, 1, 2].map((i) => `<span class="pp ${i === 2 ? 'bad' : ''}">${I.user}</span>`).join('')}</div>` });
add({ id: 'consultorio-2', bg: 'y', title: 'Precisión del consultorio', html: `${stripe()}${obpmHero('top')}
  <h3 class="sub-h" data-m="sub">${ico('target')} PRECISIÓN DIAGNÓSTICA DEL CONSULTORIO (MAPA COMO REFERENCIA)</h3>
  <div class="tbl tbl-ob fill" data-m="tbl"><div class="tr th"><span>MÉTRICA</span><span>UNA VISITA</span><span>VISITAS CONFIRMATORIAS</span><span>CONSECUENCIA CLÍNICA</span></div>
  ${[['target', 'Sensibilidad', '60–61 %', '69 %', '<b>Falsos negativos:</b> no detecta 30–40 % de los verdaderos hipertensos.'], ['check', 'Especificidad', '80–85 %', '44–54 %', '<b>Falsos positivos:</b> repetir visitas baja la especificidad por la reacción de bata blanca.'], ['chart', 'Valor predictivo positivo', '50–65 %', '55–60 %', '<b>40–50 %</b> de quienes tienen PA alta en consultorio no son hipertensos en el MAPA.']].map((r) => `<div class="tr">${ico(r[0])}<span class="m">${r[1]}</span><b>${r[2]}</b><b>${r[3]}</b><span class="cc">${r[4]}</span></div>`).join('')}
  <div class="tr foot">${ico('book')}<span>Referencia del MAPA: vigilia ≥ 135/85 o 24 h ≥ 130/80 mmHg.</span></div></div>
  ${ref('Piper MA, Evans CV, Burda BU, et al. Diagnostic and predictive accuracy of blood pressure screening methods with consideration of rescreening intervals: a systematic review for the U.S. Preventive Services Task Force. Ann Intern Med. 2015;162:192–204')}` });
// 11–12 · Portada
const titleBlock = (cls) => `<div class="cover-t ${cls}" data-m="cover-t"><p class="ct-1">Monitoreo ambulatorio<br>de la presión arterial</p><h1 class="ct-2">MAPA</h1><p class="ct-3"><span>D</span><span>E</span><span>C</span><span>O</span><span>D</span><span>E</span><span>D</span></p>${DR}</div>`;
add({ id: 'portada', bg: 'y', title: 'MAPA Decoded', html: `<img class="flor flor-cover" data-m="flor1" src="${IMG}guayacan.webp" alt="">${leaves(20, 'ground')}${seal('seal-cover')}<img class="un-logo" data-m="un" src="${IMG}logo-un.webp" alt="Logo UN">
  ${titleBlock('')}<div class="rise" data-m="rise"><i></i><i></i><i></i><i></i><i></i></div>` });
add({ id: 'unete', bg: 'y', title: 'Únete', html: `${seal('seal-cover')}<img class="un-logo" data-m="un" src="${IMG}logo-un.webp" alt="Logo UN">
  ${titleBlock('left')}
  <div class="qr-card" data-m="qr"><div class="qr" data-qr></div><p><b>Escanea · regístrate · vota</b><br><span class="qr-url"></span></p></div>
  <div class="gbar" data-m="rise"></div>` });

// IDACO: umbrales derivados de riesgo (Kikuya 2007), dibujados como escalas
function idacoSVG() {
  const rows = [['24 horas', [116.8, 123.9, 131.0], [74.2, 76.8, 79.4]], ['Vigilia', [121.6, 129.9, 138.2], [78.9, 82.6, 86.4]], ['Sueño', [100.9, 110.2, 119.5], [65.3, 68.1, 70.8]]];
  const W = 1700, X0 = 250, X1 = 1650, S0 = 90, S1 = 150, D0 = 55, D1 = 95;
  const xs = (v) => X0 + (v - S0) / (S1 - S0) * (X1 - X0), xd = (v) => X0 + (v - D0) / (D1 - D0) * (X1 - X0);
  let g = `<svg class="idaco-svg" viewBox="0 0 ${W} 620" role="img" aria-label="Umbrales IDACO">`;
  const band = (y, a, f, lo, hi, lbl) => {
    const [o, n, h] = a;
    g += `<text x="20" y="${y + 30}" class="id-row">${lbl}</text>`;
    g += `<rect class="id-z z0" x="${f(lo)}" y="${y}" width="${f(o) - f(lo)}" height="44" rx="6"/><rect class="id-z z1" x="${f(o)}" y="${y}" width="${f(n) - f(o)}" height="44"/><rect class="id-z z2" x="${f(n)}" y="${y}" width="${f(h) - f(n)}" height="44"/><rect class="id-z z3" x="${f(h)}" y="${y}" width="${f(hi) - f(h)}" height="44" rx="6"/>`;
    a.forEach((v, i) => { g += `<g class="id-mk"><line x1="${f(v)}" x2="${f(v)}" y1="${y - 8}" y2="${y + 52}"/><text x="${f(v)}" y="${y - 14}" text-anchor="middle">${fmt(v.toFixed(1))}</text></g>`; });
  };
  g += `<text x="${X0}" y="36" class="id-h">PRESIÓN SISTÓLICA (mmHg)</text>`;
  rows.forEach((r, i) => band(92 + i * 82, r[1], xs, S0, S1, r[0]));
  g += `<text x="${X0}" y="370" class="id-h">PRESIÓN DIASTÓLICA (mmHg)</text>`;
  rows.forEach((r, i) => band(426 + i * 66, r[2], xd, D0, D1, r[0]));
  g += '</svg>';
  return g;
}

// ===== CASO 1 · El filtro =====
{ const c = C.c1, m = c.m;
  add(caseSlide(c));
  add({ id: 'criterios-tecnicos', bg: 'y', title: 'Criterios técnicos', html: `${stripe()}${head('¿Cuándo es válido un MAPA?', 'cuff')}
    <div class="crit-top"><div class="crit-ic">${ico('cuff', 'xl')}${ico('h24', 'xl')}</div>
    <p class="crit-p">El MAPA es <b>satisfactorio</b> si registra al menos el <b class="r">70 %</b> de las mediciones programadas, con un mínimo de <b class="r">20 válidas en vigilia</b> y <b class="r">7 en sueño</b>. Programación estándar: cada 15–30 min de día y cada 30 min de noche.</p>
    <div class="vs"><div>${ico('sun')}<span class="pill">VIGILIA</span><b>≥ 20</b><small>mediciones válidas</small></div><div>${ico('moon')}<span class="pill">SUEÑO</span><b>≥ 7</b><small>mediciones válidas</small></div></div></div>
    <h3 class="sub-h">${ico('warn')} CRITERIOS QUE INVALIDAN UN MAPA</h3>
    <div class="cards3 fill">
      <div class="crd"><span class="n">1</span>${ico('list', 'lg')}<p>Faltan datos en <b>más de dos intervalos consecutivos de una hora</b>.</p></div>
      <div class="crd"><span class="n">2</span>${ico('bed', 'lg')}<p>El periodo de sueño fue <b>menor de 6 o mayor de 12 horas</b>.</p></div>
      <div class="crd"><span class="n">3</span>${ico('run', 'lg')}<p>Mediciones durante <b>ejercicio, conducción, movimiento excesivo</b> o estrés emocional inusual.</p></div>
    </div>
    ${ref('Parati G, et al. ESH practice guidelines for ABPM. J Hypertens. 2014;32:1359–66 · Stergiou GS, et al. 2021 ESH practice guidelines for office and out-of-office BP measurement. J Hypertens. 2021;39:1293–302')}` });
  add(evCards('evidencia-calidad', 'Evidencia calidad', 'LA EVIDENCIA · DE DÓNDE SALEN LOS CRITERIOS DE CALIDAD', [
    ['70 %', 'Mínimo de lecturas válidas exigido por los documentos de la ESH (2013, 2014 y 2021). Es un <b>consenso de expertos</b>: no viene de un ensayo clínico.', 'O’Brien E, et al. J Hypertens. 2013;31:1731–68'],
    ['≥ 20 / ≥ 7', 'Lecturas mínimas de vigilia y sueño para que las medias sean representativas. Con menos lecturas nocturnas, el <b>patrón de descenso</b> se clasifica mal.', 'Stergiou GS, et al. J Hypertens. 2021;39:1293–302'],
    ['≈ 48', 'Lecturas en 24 h que se necesitan para estimar la variabilidad (ARV) sin perder información pronóstica.', 'Mena LJ, et al. Am J Hypertens. 2014;27:46–55']
  ], null));
  add(interpSlide(c, [
    ['Lecturas válidas', `${m.n.valid} de ${m.n.total} (${m.n.pct} %)`, 'hi'],
    ['Válidas en vigilia', `${m.n.day} (mínimo 20)`, m.n.day >= 20 ? 'ok' : 'hi'],
    ['Válidas en sueño', `${m.n.night} (mínimo 7)`, 'hi'],
    ['Mayor brecha sin datos', `${Math.round(m.maxGap / 6) / 10} h`, 'hi']
  ], [
    `Solo ${m.n.pct} % de lecturas válidas, ${m.n.night} en sueño y un hueco de ${Math.round(m.maxGap / 60)} horas: el registro <b>no cumple</b> los criterios mínimos.`,
    `Aunque las medias "sugieren" hipertensión nocturna (${m.night.sys}/${m.night.dia}), con tan pocas lecturas nocturnas <b>no se puede concluir</b>.`,
    '<b>Repetir el MAPA</b>, revisar el brazalete y explicar al paciente la importancia de no retirarlo en la noche.'
  ]));
}

// ===== CASO 2 · El umbral =====
{ const c = C.c2, m = c.m;
  add(caseSlide(c));
  add({ id: 'umbrales', bg: 'y', title: 'Umbrales', html: `${stripe()}${head('Valores de normalidad del MAPA', 'heart')}
    <div class="tbl tbl-th fill" data-m="tbl"><div class="tr th"><span>CATEGORÍA</span><span>ESC/ESH 2023–2024</span><span>ACC/AHA 2017 · 2025</span></div>
    ${[['h24', 'Promedio 24 horas', '≥ 130 y/o ≥ 80', '≥ 125 y/o ≥ 75'], ['sun', 'Promedio diurno (vigilia)', '≥ 135 y/o ≥ 85', '≥ 130 y/o ≥ 80'], ['moon', 'Promedio nocturno (sueño)', '≥ 120 y/o ≥ 70', '≥ 110 y/o ≥ 65'], ['home', 'Automonitoreo domiciliario (AMPA)', '≥ 135 y/o ≥ 85', '≥ 130 y/o ≥ 80']].map((r) => `<div class="tr">${ico(r[0])}<span>${r[1]}</span><b>${r[2]}</b><b>${r[3]}</b></div>`).join('')}
    <div class="tr foot">${ico('book')}<span>Valores en mmHg. Basta que la sistólica <b>o</b> la diastólica superen el umbral. Los umbrales estadounidenses equivalen a 130/80 en consultorio.</span></div></div>
    ${ref('Mancia G, et al. 2023 ESH Guidelines. J Hypertens. 2023;41:1874–2071 · McEvoy JW, et al. 2024 ESC Guidelines. Eur Heart J. 2024;45:3912–4018 · Whelton PK, et al. Hypertension. 2018;71:e13–115 · Jones DW, et al. 2025 AHA/ACC Guideline. Hypertension. 2025')}` });
  add({ id: 'idaco', bg: 'k', title: 'IDACO', html: `${stripe()}<h2 class="h-left light" data-m="h">LA EVIDENCIA · IDACO: DE DÓNDE SALEN LOS UMBRALES</h2>
    <div class="idaco-wrap fill"><div class="idaco-facts">
      <div><b class="big">${num(5682)}</b><span>personas de 4 poblaciones: Dinamarca, Bélgica, Japón y Suecia</span></div>
      <div><b class="big">9,7 <small>años</small></b><span>de seguimiento: ${num(814)} eventos cardiovasculares (377 ictus, 435 cardíacos)</span></div>
      <div class="id-leg"><span><i class="z0"></i>Óptima · riesgo como 120/80</span><span><i class="z1"></i>Normal · como 130/85</span><span><i class="z2"></i>Limítrofe · como 140/90</span><span><i class="z3"></i>Hipertensión ambulatoria</span></div>
    </div><div class="idaco-chart">${idacoSVG()}</div></div>
    <p class="ev-take center">Umbrales que dan el <b>mismo riesgo cardiovascular a 10 años</b> que la PA de consultorio: redondeados, <b>130/80</b> en 24 h, <b>140/85</b> en vigilia y <b>120/70</b> en sueño.</p>
    ${ref('Kikuya M, Hansen TW, Thijs L, et al. Diagnostic thresholds for ambulatory blood pressure monitoring based on 10-year cardiovascular risk. Circulation. 2007;115:2145–52')}` });
  add(interpSlide(c, mrow(m), [
    `PAS diurna ${m.day.sys} (normal) con PAD diurna ${m.day.dia} mmHg (≥ 85): <b>hipertensión diastólica aislada diurna</b>.`,
    'Más frecuente en jóvenes, con sobrepeso y vida sedentaria; refleja aumento de la resistencia periférica y predice HTA sistodiastólica.',
    'Cambios en el estilo de vida y tratamiento según el riesgo; el sueño está en metas y conserva el patrón dipper.'
  ]));
}

// ===== Portadilla · fenotipos del Dr. Dagnovar Aristizábal =====
add({ id: 'aristizabal', bg: 'k', title: 'Fenotipos del Dr. Dagnovar Aristizábal', html: `${stripe()}
  <div class="ar-div fill"><p class="ar-k">Hecho en Colombia · SICOR, Medellín</p>
  <h2 class="ar-t">Los fenotipos de la hipertensión<br><span>del Dr. Dagnovar Aristizábal</span></h2>
  <p class="ar-s">El MAPA no solo dice <b>cuánta</b> presión hay: con PAS, PAD, presión de pulso y FC también sugiere <b>por qué</b>.</p>
  <div class="ar-steps"><span><b>1</b> Los 5 grupos de hipertensión</span><span><b>2</b> Los fenotipos circulatorios</span></div></div>` });

// ===== CASO · Los 5 grupos de hipertensión (Aristizábal 2023) =====
{ const c = C.g5, m = c.m;
  add(caseSlide(c));
  add({ id: 'cinco-grupos', bg: 'y', title: 'Los 5 grupos de Aristizábal', html: `${stripe()}${head('Los 5 grupos de hipertensión del Dr. Dagnovar Aristizábal', 'heart')}
    <div class="g5 fill"><div class="g5c c"><span class="g5-k">N</span><h4>Normotensión</h4><p class="g5-d">PAS &lt; 130 y PAD &lt; 80</p><b class="g5-p">26,1 %</b><p class="g5-h">Gasto normal · distensibilidad normal</p></div><div class="g5c y"><span class="g5-k">HDA</span><h4>Diastólica aislada</h4><p class="g5-d">PAD ≥ 80 · PAS &lt; 130</p><b class="g5-p">28,2 %</b><p class="g5-h"><b>Gasto cardíaco alto</b> · distensibilidad conservada · jóvenes</p></div><div class="g5c o"><span class="g5-k">HSD-ND</span><h4>Sistodiastólica no divergente</h4><p class="g5-d">PAS ≥ 130 · PAD ≥ 80 · PP &lt; 50</p><b class="g5-p">26,8 %</b><p class="g5-h">Resistencia periférica alta · distensibilidad adecuada</p></div><div class="g5c s"><span class="g5-k">HSD-D</span><h4>Sistodiastólica divergente</h4><p class="g5-d">PAS ≥ 130 · PAD ≥ 80 · PP ≥ 50</p><b class="g5-p">16,2 %</b><p class="g5-h">Resistencia <b>más alta</b> · distensibilidad reducida</p></div><div class="g5c r"><span class="g5-k">HSA</span><h4>Sistólica aislada</h4><p class="g5-d">PAS ≥ 130 · PAD &lt; 80 · PP ≥ 50</p><b class="g5-p">2,7 %</b><p class="g5-h">Distensibilidad <b>más baja</b> · mayores (≈ 59 años)</p></div></div>
    <div class="note-band" data-m="note">${ico('warn')}<p>Se clasifican con las medias de <b>24 h</b> del MAPA. La <b>presión de pulso de 50 mmHg</b> separa la forma divergente (arterias rígidas) de la no divergente.</p></div>
    ${ref('Aristizábal-Ocampo D, Álvarez-Montoya D, Madrid-Muñoz C, Fallon-Giraldo S, Gallo-Villegas J. Hemodynamic profiles of arterial hypertension with ambulatory blood pressure monitoring. Hypertens Res. 2023;46:1482–92')}` });
  add(evBars('evidencia-cinco-grupos', 'Evidencia 5 grupos', 'LA EVIDENCIA · SICOR, MEDELLÍN', 7473, `adultos sin tratamiento con MAPA de 24 h · gasto, distensibilidad y resistencia estimados con un modelo de Windkessel`, [
    ['N · Normotensión', 26.1, 's', '26,1 %'], ['HDA · Diastólica aislada', 28.2, 'y', '28,2 %'], ['HSD-ND · No divergente', 26.8, 'o', '26,8 %'], ['HSD-D · Divergente', 16.2, 'r', '16,2 %'], ['HSA · Sistólica aislada', 2.7, 'r', '2,7 %']
  ], 32, 'La <b>diastólica aislada es el grupo más frecuente</b>: jóvenes con <b>gasto cardíaco alto</b> y arterias distensibles.',
  'Aristizábal-Ocampo D, Álvarez-Montoya D, Madrid-Muñoz C, Fallon-Giraldo S, Gallo-Villegas J. Hemodynamic profiles of arterial hypertension with ambulatory blood pressure monitoring. Hypertens Res. 2023;46:1482–92'));
  add(interpSlide(c, [
    ['PAS 24 h', `${m.h24.sys} mmHg`, 'ok'], ['PAD 24 h', `${m.h24.dia} mmHg`, 'hi'], ['Presión de pulso', `${m.pp} mmHg`, 'ok'], ['FC media 24 h', `${m.h24.hr} lpm`, 'ok']
  ], [
    `PAD de 24 h de <b>${m.h24.dia} mmHg</b> (≥ 80) con PAS de ${m.h24.sys} mmHg (&lt; 130) y presión de pulso de ${m.pp} mmHg.`,
    'Es la <b>hipertensión diastólica aislada</b>, el grupo más frecuente: mujer joven, gasto cardíaco alto y arterias distensibles.',
    'No es "hipertensión leve" para ignorar: confirma el diagnóstico, aplica cambios en el estilo de vida y vigila la progresión a la forma sistodiastólica.'
  ]));
}

// ===== CASO · El motor (fenotipos circulatorios de Aristizábal) =====
{ const c = C.cf, m = c.m;
  add(caseSlide(c));
  add({ id: 'fenotipos-circulatorios', bg: 'y', title: 'Fenotipos circulatorios', html: `${stripe()}${head('Los fenotipos circulatorios del Dr. Dagnovar Aristizábal', 'heart')}
    <div class="phen fill">
      ${[['N', 'Normotensión', 'Referencia', 'FC, PAD y PP normales', '', 'c'],
        ['C1', 'Cardiogénico', 'Gasto y FC altos, arterias normales', 'FC ≈ +10 lpm · PAD normal/alta · PP normal', 'Betabloqueador', 'y'],
        ['C2', 'Vasorresistivo', 'Resistencia vascular aumentada', 'PAD alta con FC baja · índice PAD/FC alto', 'IECA, ARA II o calcioantagonista', 'o'],
        ['C3', 'Mixto', 'FC y PAD altas a la vez', 'Índice PAD/FC más alto · PP alta', 'Combinación de dos fármacos', 's'],
        ['C4', 'Rigidez arterial', 'Distensibilidad arterial baja', 'PP muy alta · PAD baja · índice PP/PAD alto', 'Calcioantagonista, IECA/ARA II o tiazida', 'r']].map((r) => `<div class="ph ${r[5]}"><span class="ph-k">${r[0]}</span><h4>${r[1]}</h4><p class="ph-m">${r[2]}</p><p class="ph-s">${r[3]}</p>${r[4] ? `<p class="ph-t">${ico('pill')}${r[4]}</p>` : ''}</div>`).join('')}
    </div>
    <div class="note-band" data-m="note">${ico('warn')}<p>Las variables salen del propio MAPA: <b>FC, PAD y presión de pulso</b> de 24 h. El tratamiento por fenotipo es una <b>propuesta fisiopatológica</b> que aún no se ha probado en ensayos clínicos.</p></div>
    ${ref('Aristizábal-Ocampo D, Álvarez-Montoya D, Madrid-Muñoz C, Fernández-Ruiz R, Gallo-Villegas J. Circulatory phenotypes in hypertension identified by 24-h ABPM. J Hypertens. 2026;44:100–8 · McEwen JG. Rev Acad Colomb Cienc Ex Fis Nat. 2025;49:925–7')}` });
  add(evBars('evidencia-fenotipos', 'Evidencia fenotipos', 'LA EVIDENCIA · SICOR, MEDELLÍN (2017–2022)', 12876, `adultos sin tratamiento previo de ${num(29743)} MAPA consecutivos · ${num(9195)} hipertensos · análisis de conglomerados (K-means)`, [
    ['C1 · Cardiogénico', 33.7, 'y', '33,7 %'], ['C2 · Vasorresistivo', 29.7, 'o', '29,7 %'], ['C3 · Mixto', 23.6, 's', '23,6 %'], ['C4 · Rigidez arterial', 13, 'r', '13,0 %']
  ], 40, 'El fenotipo <b>cardiogénico es el más frecuente</b>. Los marcadores derivados del MAPA (gasto, resistencia y rigidez) concordaron con la <b>ecocardiografía</b> en 447 pacientes.',
  'Aristizábal-Ocampo D, et al. J Hypertens. 2026;44:100–8 (prevalencias y validación ecocardiográfica según McEwen JG. Rev Acad Colomb Cienc Ex Fis Nat. 2025;49:925–7) · Aristizábal-Ocampo D, et al. Hypertens Res. 2023;46:1482–92'));
  add(interpSlide(c, [
    ['24 h', `${m.h24.sys}/${m.h24.dia} mmHg`, 'hi'], ['FC media 24 h', `${m.h24.hr} lpm`, 'hi'], ['Presión de pulso', `${m.pp} mmHg`, 'ok'], ['Descenso nocturno', `${fmt(m.dip.sys)} % · ${m.pattern}`, 'ok']
  ], [
    `Hipertensión sistodiastólica de 24 h con <b>FC media de ${m.h24.hr} lpm</b> y presión de pulso normal (${m.pp} mmHg).`,
    'FC y gasto cardíaco altos con arterias distensibles: perfil <b>cardiogénico</b> (C1), el más frecuente en la cohorte de Medellín.',
    'Descartar causas de taquicardia (tiroides, estimulantes, ansiedad, apnea). Por fisiopatología, el <b>betabloqueador</b> es una opción razonable.'
  ]));
}

// ===== CASO · El ritmo =====
{ const c = C.c3, m = c.m;
  add(caseSlide(c));
  add({ id: 'patrones-circadianos', bg: 'y', title: 'Patrones circadianos', html: `${stripe()}${head('Patrones del ciclo circadiano', 'clock')}
    <div class="tbl tbl-cp fill" data-m="tbl"><div class="tr th"><span>DESCENSO NOCTURNO DE LA PAS</span><span>RAZÓN NOCHE/DÍA</span><span>PATRÓN</span></div>
    ${[['> 20 %', '< 0,80', '<b>Dipper extremo</b> (reductor extremo)', 'dd'], ['10 a 20 %', '0,80–0,90', '<b>Dipper</b> (reductor normal)', 'd'], ['0 a 10 %', '0,90–1,00', '<b>No dipper</b> (reductor atenuado)', 'nd'], ['< 0 %', '> 1,00', '<b>Riser</b> o dipper reverso (elevador nocturno)', 'r']].map((r) => `<div class="tr"><span class="arrow ${r[3]}"></span><span>${r[0]}</span><b>${r[1]}</b><span>${r[2]}</span></div>`).join('')}
    <div class="tr foot">${ico('book')}<span>Descenso (%) = (PAS vigilia − PAS sueño) / PAS vigilia × 100. Se clasifica con la <b>sistólica</b>; los periodos se definen con el diario del paciente.</span></div></div>
    ${ref('O’Brien E, et al. ESH position paper on ABPM. J Hypertens. 2013;31:1731–68 · Stergiou GS, et al. J Hypertens. 2021;39:1293–302')}` });
  add({ id: 'carga-tensional', bg: 'y', title: 'Carga tensional', html: `${stripe()}${head('Carga tensional: porcentaje de lecturas elevadas', 'chart')}
    <div class="tbl tbl-ld fill" data-m="tbl"><div class="tr th"><span>CATEGORÍA</span><span>DEFINICIÓN</span></div>
    <div class="tr"><span class="badge g">${I.check}</span><b class="gtx">NORMAL</b><span>Menos del <b>15–20 %</b> de las lecturas por encima de los límites.</span></div>
    <div class="tr"><span class="badge y">${I.warn}</span><b class="ytx">INTERMEDIA</b><span>Entre el <b>20 y el 40 %</b> de las lecturas elevadas.</span></div>
    <div class="tr"><span class="badge r">${I.up}</span><b class="rtx">ALTA</b><span>Más del <b>40 %</b> de las lecturas elevadas.</span></div>
    <div class="tr foot warnrow">${ico('warn')}<span><b>Ojo:</b> la ESH 2021 ya <b>no recomienda</b> usar la carga para el diagnóstico: no añade valor pronóstico a las medias de 24 h, vigilia y sueño.</span></div></div>
    ${ref('Stergiou GS, et al. 2021 ESH practice guidelines. J Hypertens. 2021;39:1293–302 · Parati G, et al. J Hypertens. 2014;32:1359–66')}` });
  add(evBars('evidencia-descenso', 'Evidencia descenso nocturno', 'LA EVIDENCIA · ABC-H: EL DESCENSO NOCTURNO PREDICE', 17312, 'hipertensos de 3 continentes · 1.769 eventos cardiovasculares · ajustado por la PAS de 24 h', [
    ['Riser (dipper reverso)', 1.89, 'r', 'HR 1,57–1,89'], ['No dipper: eventos CV', 1.27, 'o'], ['Razón noche/día, por cada 1 DE', 1.23, 's', 'HR 1,12–1,23'], ['Dipper normal (referencia)', 1, 'c', 'HR 1']
  ], 2, 'El patrón de descenso añade pronóstico <b>más allá de la PAS de 24 h</b>. En el dipper extremo el riesgo depende del tratamiento: mayor en no tratados (HR 1,92).',
  'Salles GF, Reboldi G, Fagard RH, et al. Prognostic effect of the nocturnal BP fall in hypertensive patients: the ABC-H meta-analysis. Hypertension. 2016;67:693–700'));
  add(interpSlide(c, mrow(m), [
    `Medias en metas (sueño ${m.night.sys}/${m.night.dia} < 120/70) pero el descenso nocturno es de solo ${fmt(m.dip.sys)} %: <b>no dipper normotenso</b>.`,
    'En diabetes, el patrón no dipper puede anticipar neuropatía autonómica y nefropatía (ya hay microalbuminuria).',
    'Confirmar con un segundo MAPA (reproducibilidad moderada), proteger el riñón y vigilar la albuminuria.'
  ]));
}

// ===== CASO · Bata blanca =====
const matrix = (treated) => `<div class="matrix" data-m="matrix">
  <span class="mx-y">${treated ? 'PA en consultorio (tratado)' : 'PA en consultorio'}</span><span class="mx-x">MAPA 24 h (≥ 130/80)</span>
  <span class="mx-yl hi">≥ 140/90</span><span class="mx-yl lo">< 140/90</span><span class="mx-xl lo">Normal</span><span class="mx-xl hi">Elevada</span>
  <div class="mx q1 ${treated ? '' : 'on'}"><b>${treated ? 'Bata blanca no controlada' : 'Hipertensión de bata blanca'}</b><small>${treated ? 'WUCH' : '10–30 % de quienes tienen PA alta en consultorio'}</small></div>
  <div class="mx q2"><b>${treated ? 'No controlada sostenida' : 'Hipertensión sostenida'}</b><small>${treated ? 'SUCH' : 'Consultorio y MAPA elevados'}</small></div>
  <div class="mx q3"><b>${treated ? 'Controlada' : 'Normotensión'}</b><small>${treated ? 'Consultorio y MAPA en metas' : 'Consultorio y MAPA normales'}</small></div>
  <div class="mx q4 ${treated ? 'on' : ''}"><b>${treated ? 'Enmascarada no controlada' : 'Hipertensión enmascarada'}</b><small>${treated ? 'MUCH · 1 de cada 3 "controlados"' : '10–15 % de la población'}</small></div></div>`;
{ const c = C.c4, m = c.m;
  add(caseSlide(c));
  add({ id: 'fenotipos', bg: 'y', title: 'Fenotipos', html: `${stripe()}${head('Cuatro fenotipos: consultorio frente a MAPA', 'target')}${matrix(false)}
    <div class="side-note" data-m="note"><p><b>Efecto de bata blanca</b> no es lo mismo que hipertensión de bata blanca: es la diferencia consultorio − MAPA en cualquier paciente, tratado o no.</p><p>La HTA de bata blanca no es del todo benigna: más riesgo de progresar a HTA sostenida. <b>Repetir MAPA o AMPA</b> periódicamente.</p></div>
    ${ref('Mancia G, et al. 2023 ESH Guidelines. J Hypertens. 2023;41:1874–2071')}` });
  add(evBars('evidencia-bata-blanca', 'Evidencia bata blanca', 'LA EVIDENCIA · ¿ES BENIGNA LA BATA BLANCA?', 64273, '25.786 personas con bata blanca y 38.487 normotensos · 27 estudios · seguimiento de 3 a 19 años', [
    ['Mortalidad CV · bata blanca sin tratar', 2.09, 'r'], ['Eventos CV · bata blanca sin tratar', 1.36, 'o'], ['Mortalidad total · bata blanca sin tratar', 1.33, 's'], ['Eventos CV · efecto de bata blanca tratado', 1.12, 'c', 'HR 1,12 (NS)']
  ], 2.2, 'Sin tratamiento, la HTA de bata blanca <b>sí aumenta el riesgo</b> frente a la normotensión. En tratados, el efecto de bata blanca no se asoció a más eventos: no intensificar por la cifra del consultorio.',
  'Cohen JB, Lotito MJ, Trivedi UK, et al. Cardiovascular events and mortality in white coat hypertension: a systematic review and meta-analysis. Ann Intern Med. 2019;170:853–62'));
  add(interpSlide(c, mrow(m), [
    `Consultorio ~157/96 con MAPA de 24 h ${m.h24.sys}/${m.h24.dia} (< 130/80): <b>hipertensión de bata blanca</b>.`,
    'Sin daño de órgano blanco ni riesgo alto, el beneficio de iniciar fármacos no está demostrado.',
    'Cambios en el estilo de vida y seguimiento con MAPA o AMPA (anual) por el riesgo de progresión.'
  ]));
}

// ===== CASO · El espejismo =====
{ const c = C.c5, m = c.m;
  add(caseSlide(c));
  add({ id: 'fenotipos-tratados', bg: 'y', title: 'Fenotipos en tratados', html: `${stripe()}${head('En el paciente tratado: ¿controlado de verdad?', 'target')}${matrix(true)}
    <div class="side-note" data-m="note"><p><b>MUCH</b> (masked uncontrolled hypertension): metas en consultorio, MAPA elevado.</p><p>Se asocia a tabaquismo, estrés laboral, diabetes, ERC y apnea del sueño. La PA del consultorio "tranquiliza" al clínico: <b>falso control</b>.</p></div>
    ${ref('Banegas JR, et al. High prevalence of masked uncontrolled hypertension in people with treated hypertension. Eur Heart J. 2014;35:3304–12')}` });
  add(evBars('evidencia-banegas', 'Registro español de MAPA', 'LA EVIDENCIA · REGISTRO ESPAÑOL DE MAPA', 62788, 'hipertensos tratados con MAPA', [
    ['Tratados con MAPA', 62788, 'c', '62.788'], ['Controlados en consultorio (< 140/90)', 14840, 'o', '14.840'], ['MUCH: MAPA 24 h ≥ 130/80', 4608, 'r', '4.608 · 31,1 %']
  ], 62788, '<b>1 de cada 3</b> "controlados" en consultorio no lo estaba en 24 h. La causa más común fue <b>la PA nocturna</b>: MUCH solo nocturna 24,3 % frente a solo diurna 12,9 %.',
  'Banegas JR, Ruilope LM, de la Sierra A, et al. High prevalence of masked uncontrolled hypertension in people with treated hypertension. Eur Heart J. 2014;35:3304–12'));
  add(interpSlide(c, mrow(m), [
    `Consultorio 126/78 pero 24 h ${m.h24.sys}/${m.h24.dia}: <b>hipertensión enmascarada no controlada (MUCH)</b>.`,
    'La hipertrofia en el ECG "delata" la carga real de presión que el consultorio no ve.',
    'Intensificar el tratamiento guiado por MAPA o AMPA, dejar de fumar y buscar apnea del sueño.'
  ]));
}

// ===== CASO · El peligro nocturno =====
{ const c = C.c6, m = c.m;
  add(caseSlide(c));
  add({ id: 'hipertension-nocturna', bg: 'y', title: 'Hipertensión nocturna', html: `${stripe()}${head('La noche manda', 'moon')}
    <div class="cards3 fill">
      <div class="crd">${ico('moon', 'lg')}<h4>Hipertensión nocturna</h4><p>Media de sueño <b>≥ 120 y/o ≥ 70</b> mmHg. Aislada si la vigilia es normal (< 135/85): invisible en el consultorio.</p></div>
      <div class="crd">${ico('up', 'lg')}<h4>Riser</h4><p>La PAS del sueño <b>supera</b> a la de vigilia (razón noche/día > 1): pérdida del retiro simpático nocturno o hipervolemia.</p></div>
      <div class="crd">${ico('brain', 'lg')}<h4>Causas a buscar</h4><p><b>Apnea obstructiva del sueño</b>, enfermedad renal crónica, disautonomía (diabetes, Parkinson), falla cardíaca, exceso de sal.</p></div>
    </div>
    <div class="note-band" data-m="note">${ico('heart')}<p><b>Picos nocturnos en "serrucho"</b>: en la apnea cada hipoxia dispara un pico de PAS. Con monitores activados por la saturación, el pico hipóxico supera en promedio ~25 mmHg a la PAS nocturna media.</p></div>
    ${ref('Kuwabara M, Kario K, et al. Novel triggered nocturnal BP monitoring for sleep apnea syndrome. J Clin Hypertens. 2016 · Mancia G, et al. 2023 ESH Guidelines')}` });
  add(evCards('evidencia-noche', 'Evidencia PA nocturna', 'LA EVIDENCIA · LA PA DEL SUEÑO PREDICE MEJOR', [
    ['IDACO', `${num(7458)} personas de cohortes poblacionales: la PA nocturna predijo mortalidad y eventos cardiovasculares <b>independientemente de la diurna</b>.`, 'Boggia J, et al. Lancet. 2007;370:1219–29'],
    ['ABC-H', `En ${num(17312)} hipertensos, el <b>riser</b> tuvo el mayor riesgo de todos los desenlaces (HR 1,57–1,89), ajustado por la PAS de 24 h.`, 'Salles GF, et al. Hypertension. 2016;67:693–700'],
    ['ESH 2023', 'La PA nocturna y el patrón de descenso deben reportarse siempre: son parámetros de <b>uso rutinario</b>.', 'Mancia G, et al. J Hypertens. 2023;41:1874–2071']
  ], null));
  add(interpSlide(c, mrow(m), [
    `Sueño ${m.night.sys}/${m.night.dia} mmHg, ${Math.abs(m.dip.sys).toFixed(1).replace('.', ',')} % <b>por encima</b> de la vigilia: <b>riser</b> con hipertensión nocturna y picos en serrucho.`,
    'Fenotipo + clínica = <b>apnea obstructiva del sueño grave</b> hasta demostrar lo contrario.',
    'Polisomnografía, CPAP, control de volumen (diurético, sal) y nuevo MAPA.'
  ]));
}

// ===== CASO · El suelo de seguridad =====
{ const c = C.c7, m = c.m;
  add(caseSlide(c));
  add({ id: 'fenotipo-hipotensor', bg: 'y', title: 'Fenotipo hipotensor', html: `${stripe()}${head('Fenotipo hipotensor (susceptibilidad hipotensiva)', 'drop')}
    <div class="cards3 fill">
      <div class="crd big r"><h4>Probable</h4><p class="huge">≥ 1</p><p>PAS diurna <b>< 90 mmHg</b>. Si la PAS media de 24 h es < 125, se exigen ≥ 2 lecturas < 90.</p><p class="sp">Especificidad 91–94 %</p></div>
      <div class="crd big o"><h4>Posible</h4><p class="huge">≥ 2</p><p>PAS diurnas <b>< 100 mmHg</b> en la ventana fija de 10:00 a 22:00.</p><p class="sp">Especificidad 83–84 %</p></div>
      <div class="crd"><h4>${ico('heart')} Curva en J</h4><p>El miocardio se perfunde en diástole: PAD sostenida <b>< 60 mmHg</b> (sueño < 55) aumenta la isquemia silente.</p><h4>${ico('brain')} Cerebro</h4><p>En el anciano la autorregulación cerebral se desplaza a la derecha: mareo, caídas y síncope.</p></div>
    </div>
    ${ref('Rivasi G, et al. Association between hypotension during 24 h ABPM and reflex syncope: the SynABPM 1 study. Eur Heart J. 2022;43:3765–76')}` });
  add(evBars('evidencia-synabpm', 'SynABPM 1', 'LA EVIDENCIA · SynABPM 1', 158, `pacientes con síncope reflejo frente a ${num(329)} controles con PA similar · validación en 164 + 164`, [
    ['≥ 1 PAS diurna < 90 mmHg', 4.6, 'r', 'OR 4,6 · validación 6,2'], ['≥ 2 PAS diurnas < 100 mmHg', 3.5, 'o', 'OR 3,5 · validación 2,6']
  ], 7, 'Las caídas nocturnas tuvieron poco valor diagnóstico; las <b>diurnas</b> discriminan. Conducta propuesta: <b>desprescribir</b> antihipertensivos guiados por MAPA.',
  'Rivasi G, Groppelli A, Brignole M, et al. Eur Heart J. 2022;43:3765–76'));
  add(interpSlide(c, [
    ['PAS diurnas < 90', `${m.hypo.lt90} lecturas`, 'hi'], ['PAS diurnas < 100', `${m.hypo.lt100} lecturas`, 'hi'],
    ['24 h', `${m.h24.sys}/${m.h24.dia} mmHg`, 'hi'], ['Sueño', `${m.night.sys}/${m.night.dia} mmHg (PAD < 55)`, 'hi']
  ], [
    `Medias "perfectas", pero ${m.hypo.lt90} caídas < 90 mmHg después del almuerzo: <b>susceptibilidad hipotensiva probable</b>.`,
    'PAD nocturna de 50–55 mmHg: riesgo de hipoperfusión coronaria y cerebral en una mujer de 78 años con síncopes.',
    '<b>Desprescribir</b> (retirar la tiazida, reducir el amlodipino) y repetir el MAPA. No añadir fármacos.'
  ]));
}

// ===== CASO · La dosis =====
{ const c = C.c8;
  add(caseSlide(c));
  add({ id: 'valle-pico', bg: 'y', title: 'Relación valle/pico', html: `${stripe()}${head('Relación valle/pico (trough-to-peak)', 'pill')}
    <div class="formula-card" data-m="formula"><p class="fx">Valle/Pico (%) = <span class="frac"><span>Δ PA en el valle</span><i></i><span>Δ PA en el pico</span></span> × 100</p>
    <div class="fx-legend"><p><b>Pico:</b> máxima reducción (basal − tratamiento), habitualmente 2–8 h tras la dosis.</p><p><b>Valle:</b> reducción al final del intervalo, justo antes de la siguiente dosis.</p></div></div>
    <div class="cards3 fill">
      <div class="crd g"><h4>≥ 50 %</h4><p>Cobertura de 24 h aceptable para <b>una toma diaria</b> (criterio regulatorio de la FDA).</p></div>
      <div class="crd r"><h4>< 50 %</h4><p>El efecto se agota antes de la siguiente dosis: <b>"valle descubierto"</b>, que suele coincidir con el despertar.</p></div>
      <div class="crd"><h4>Índice de suavidad</h4><p>Media de las reducciones horarias ÷ su desviación estándar. Más alto = control más <b>homogéneo</b> en las 24 h.</p></div>
    </div>
    ${ref('Lipicky RJ. Trough:peak ratio: the rationale behind the US FDA recommendation. J Hypertens Suppl. 1994;12:S17–8 · Parati G, et al. J Hypertens. 1998;16:1685–91')}` });
  add(evBars('evidencia-suavidad', 'Evidencia índice de suavidad', 'LA EVIDENCIA · ¿VALLE/PICO O ÍNDICE DE SUAVIDAD?', 174, 'hipertensos con hipertrofia ventricular tratados con lisinopril ± hidroclorotiazida · 12 meses · MAPA y ecocardiograma', [
    ['Índice de suavidad PAS ↔ regresión de la HVI', 0.35, 'y', 'r = −0,35 · p < 0,001'], ['Índice de suavidad PAD ↔ regresión de la HVI', 0.32, 'o', 'r = −0,32 · p < 0,001'], ['Relación valle/pico ↔ regresión de la HVI', 0.03, 'c', 'Sin relación']
  ], 0.4, 'Un control <b>homogéneo en las 24 horas</b> predijo mejor la regresión de la hipertrofia que el valle/pico, que además es poco reproducible.',
  'Parati G, Omboni S, Rizzoni D, Agabiti-Rosei E, Mancia G. The smoothness index: a new, reproducible and clinically relevant measure of the homogeneity of the BP reduction with treatment. J Hypertens. 1998;16:1685–91'));
  add(interpSlide(c, [
    ['Reducción en el pico', `${TP.peak} mmHg`, 'ok'], ['Reducción en el valle (05–07 h)', `${TP.trough} mmHg`, 'hi'],
    ['Relación valle/pico', `${TP.ratio} %`, 'hi'], ['PAS 05:00–07:00', `${Math.round(c.data.filter((x) => x.t >= at(5) && x.t < at(7)).reduce((s, x, i, a) => s + x.sys / a.length, 0))} mmHg`, 'hi']
  ], [
    `Frente al MAPA basal (línea punteada), el enalapril baja ${TP.peak} mmHg en el pico pero solo ${TP.trough} en el valle: <b>${TP.ratio} %</b>.`,
    'La adherencia está confirmada: no es el paciente, es la <b>farmacodinamia</b> de una molécula de vida media corta.',
    'Fraccionar cada 12 h o cambiar a una molécula de acción prolongada (perindopril, telmisartán, amlodipino) antes de sumar fármacos.'
  ]));
}

// ===== CASO · El amanecer =====
{ const c = C.c9, m = c.m, b = m.mbps;
  add(caseSlide(c));
  add({ id: 'pico-matutino', bg: 'y', title: 'Pico matutino', html: `${stripe()}${head('Pico matutino de la PA (morning surge)', 'sun')}
    <div class="cards3 fill">
      <div class="crd big"><h4>Sleep-trough surge</h4><p class="fx sm">PAS media 2 h tras despertar − PAS media de la hora con la lectura más baja del sueño</p><p>Incluye el descenso nocturno: mide toda la subida desde el fondo del valle.</p></div>
      <div class="crd big"><h4>Prewaking surge</h4><p class="fx sm">PAS media 2 h tras despertar − PAS media 2 h antes de despertar</p><p>Aísla la transición sueño → vigilia: activación simpática, renina-angiotensina, agregación plaquetaria.</p></div>
      <div class="crd"><h4>${ico('warn')} Límites</h4><p>Reproducibilidad pobre día a día, definiciones distintas entre equipos y <b>sin ensayos</b> que traten el pico de forma específica. La ESH no lo recomienda de rutina.</p></div>
    </div>
    ${ref('Kario K, et al. Circulation. 2003;107:1401–6 · Li Y, et al. Hypertension. 2010;55:1040–8 · Mancia G, et al. 2023 ESH Guidelines')}` });
  add(evCards('evidencia-surge', 'Evidencia pico matutino', 'LA EVIDENCIA · PICO MATUTINO', [
    [`${num(55)} <small>mmHg</small>`, `Kario: en ${num(519)} hipertensos japoneses mayores, el decil superior del sleep-trough surge tuvo <b>~2,7 veces</b> más ictus, independiente de la PA de 24 h.`, 'Kario K, et al. Circulation. 2003;107:1401–6'],
    [`${num(37)} <small>mmHg</small>`, `IDACO: en ${num(5645)} personas de 8 poblaciones, el decil superior (≥ 37 mmHg) tuvo <b>32 % más mortalidad total</b> (HR 1,32).`, 'Li Y, et al. Hypertension. 2010;55:1040–8']
  ], null));
  add(interpSlide(c, [
    ['Nadir nocturno', `${b.trough} mmHg · ${clock(b.nadirAt)}`, 'ok'], ['PAS 2 h tras despertar', `${b.morning} mmHg`, 'hi'],
    ['Sleep-trough surge', `${b.surge} mmHg`, 'hi'], ['Prewaking surge', `${b.prewake} mmHg`, 'hi']
  ], [
    `Subida de ${b.surge} mmHg desde el nadir hasta la mañana: <b>pico matutino exagerado</b> (decil superior en Kario e IDACO).`,
    'Coincide con la hora del AIT: la mañana concentra ictus, infarto y muerte súbita.',
    'Asegurar cobertura de 24 h con fármacos de acción prolongada y control global; el pico por sí solo no es un objetivo terapéutico validado.'
  ]));
}

// ===== CASO · El caos oculto =====
{ const c = C.c10, m = c.m;
  add(caseSlide(c));
  add({ id: 'variabilidad', bg: 'y', title: 'Variabilidad', html: `${stripe()}${head('Tres formas de medir la variabilidad a corto plazo', 'chart')}
    <div class="cards3 fill">
      <div class="crd"><h4>SD</h4><p class="fx sm">√ Σ(PASᵢ − media)² / (n − 1)</p><p>Dispersión alrededor de la media de 24 h. <b>Contaminada</b> por el descenso nocturno.</p></div>
      <div class="crd"><h4>wSD</h4><p class="fx sm">(SD<sub>día</sub> × h<sub>día</sub> + SD<sub>noche</sub> × h<sub>noche</sub>) / 24</p><p>Promedia las SD de vigilia y sueño ponderadas por su duración: elimina el efecto del ritmo circadiano.</p></div>
      <div class="crd r"><h4>ARV</h4><p class="fx sm">Σ |PASᵢ₊₁ − PASᵢ| / (n − 1)</p><p>Promedio de los <b>saltos entre lecturas consecutivas</b>: respeta el orden temporal y es más reproducible.</p></div>
    </div>
    <div class="note-band" data-m="note">${ico('warn')}<p><b>No existe un punto de corte validado</b> de ARV para decisiones individuales: se interpreta como variable continua, a mayor ARV mayor riesgo.</p></div>
    ${ref('Mena L, et al. A reliable index for the prognostic significance of BP variability. J Hypertens. 2005;23:505–11 · Bilo G, et al. J Hypertens. 2007;25:2058–66')}` });
  add(evCards('evidencia-arv', 'Evidencia ARV', 'LA EVIDENCIA · VARIABILIDAD', [
    [num(8938), 'IDACO: el ARV predijo mortalidad total (HR 1,11) y cardiovascular (HR 1,16), pero añadió <b>menos del 1 %</b> a la predicción sobre la PA media de 24 h.', 'Hansen TW, et al. Hypertension. 2010;55:1049–57'],
    [`≈ ${num(48)}`, 'Lecturas necesarias en 24 h para estimar el ARV sin perder información pronóstica: los MAPA convencionales a veces no alcanzan.', 'Mena LJ, et al. Am J Hypertens. 2014;27:46–55'],
    ['ESH', 'Variabilidad, pico matutino y AASI: útiles en investigación, <b>no para decisiones de rutina</b>.', 'Mancia G, et al. 2023 ESH Guidelines']
  ], null));
  add(interpSlide(c, [
    ['24 h', `${m.h24.sys}/${m.h24.dia} mmHg`, 'ok'], ['SD PAS', `${fmt(m.sd.sys)} mmHg`, ''], ['wSD PAS', `${fmt(m.wsd)} mmHg`, ''], ['ARV PAS', `${fmt(m.arv)} mmHg`, 'hi']
  ], [
    `Medias en meta (${m.h24.sys}/${m.h24.dia}) con un ARV de ${fmt(m.arv)} mmHg: saltos grandes entre lecturas, <b>variabilidad a corto plazo aumentada</b>.`,
    'En la neuropatía autonómica diabética sugiere disfunción barorrefleja: buscar hipotensión ortostática y posprandial.',
    'Revisar el diario (movimiento, brazalete), tratar la media y evitar fármacos que empeoren la ortostasis.'
  ]));
}

// ===== CASO · El envejecimiento vascular =====
{ const c = C.c11, m = c.m;
  add(caseSlide(c));
  add({ id: 'aasi', bg: 'y', title: 'AASI', html: `${stripe()}${head('Índice de rigidez arterial ambulatoria (AASI)', 'heart')}
    <div class="scatter-card" data-m="scatter">${scatterSVG(c.data, m)}</div>
    <div class="aasi-side"><p class="fx">AASI = 1 − pendiente</p><p>Regresión de la <b>PAD sobre la PAS</b> con todas las lecturas de 24 h.</p>
    <p>Arteria distensible: la PAD acompaña a la PAS, pendiente ≈ 1 y AASI ≈ 0.<br>Arteria rígida: la PAS sube y la PAD no, pendiente baja y <b>AASI alto</b>.</p>
    <p class="big-val">AASI = <b>${fmt(m.aasi.toFixed(2))}</b><small>umbral de riesgo ≥ 0,50</small></p></div>
    ${ref('Li Y, Wang JG, Dolan E, et al. Ambulatory arterial stiffness index derived from 24-hour ABPM. Hypertension. 2006;47:359–64')}` });
  add(evBars('evidencia-aasi', 'Evidencia AASI', 'LA EVIDENCIA · AASI (2026)', 12558, 'personas · 14 cohortes poblacionales · seguimiento 10,7 años', [
    ['Eventos cardiovasculares, AASI ≥ 0,50', 1.13, 'r'], ['Mortalidad total, AASI ≥ 0,50', 1.14, 'o'], ['Eventos CV por cada 1 DE de AASI', 1.13, 's']
  ], 1.4, 'Primer umbral basado en desenlaces: <b>AASI ≥ 0,50</b>, con un riesgo equivalente a una PAS de consultorio de 140 mmHg.',
  'Cheng YB, et al. End point-based threshold for the ambulatory arterial stiffness index. Hypertension. 2026;83:e25442. doi:10.1161/HYPERTENSIONAHA.125.25442'));
  add(interpSlide(c, [
    ['24 h', `${m.h24.sys}/${m.h24.dia} mmHg`, 'hi'], ['Presión de pulso', `${m.pp} mmHg`, 'hi'], ['Pendiente PAD/PAS', fmt(m.slope.toFixed(2)), ''], ['AASI', fmt(m.aasi.toFixed(2)), 'hi']
  ], [
    `PAS alta con PAD baja y AASI ${fmt(m.aasi.toFixed(2))}: <b>rigidez aórtica</b> (pérdida de capacitancia), no exceso de gasto ni de resistencia.`,
    'Es el fenotipo C4 de Aristizábal: bajar la PAS a 120 arrastra la PAD por debajo de 60 mmHg.',
    'Metas individualizadas y descensos graduales; calcioantagonistas y diuréticos tipo tiazida funcionan bien en la HTA sistólica aislada.'
  ]));
}

// ===== Cierre =====
const GRO = `<img class="grove g1" src="${IMG}guayacan.webp" alt=""><img class="grove g2" src="${IMG}guayacan.webp" alt=""><img class="grove g3" src="${IMG}guayacan.webp" alt="">`;
add({ id: 'mensajes', bg: 'c', title: 'Mensajes para llevar', html: `${GRO}${leaves(18)}<h2 class="msg-h" data-m="h">MENSAJES PARA LLEVAR A LA CONSULTA</h2>
  <div class="bubbles">${[
    ['1', 'Primero la <b>calidad</b>: ≥ 70 % válidas, ≥ 20 de día y ≥ 7 de noche.'],
    ['2', 'Lee <b>tres medias</b>: 24 h, vigilia y sueño, con sus umbrales.'],
    ['3', 'La <b>noche</b> predice más que el día: mira el descenso.'],
    ['4', 'Bata blanca y enmascarada: el consultorio <b>engaña</b> a 1 de cada 3.'],
    ['5', 'Busca la <b>hipotensión</b> diurna antes de añadir fármacos.'],
    ['6', 'FC, PAD y presión de pulso revelan el <b>fenotipo circulatorio</b>.'],
    ['7', 'Pico matutino, ARV y AASI: <b>contexto</b>, aún no metas.']
  ].map((b, i) => `<div class="bub b${i}"><span>${b[0]}</span><p>${b[1]}</p></div>`).join('')}</div>` });
add({ id: 'futuro', bg: 'k', title: 'El futuro: GLADIATOR', html: `${stripe()}<h2 class="h-left light" data-m="h">¿QUÉ NOS ESPERA EN EL FUTURO?</h2>
  <div class="gl fill">
    <div class="gl-hero">
      <p class="gl-k">Registro colombiano de MAPA<small>Fundación Valle del Lili · Cali</small></p>
      <h3 class="gl-t">GLADIATOR</h3>
      <p class="gl-n">${num(10713)}<small>registros de MAPA</small></p>
      <p class="gl-q">La <b>misma MAPA</b>, leída con dos guías, produce <b>otro diagnóstico</b> y <b>otro control</b>.</p>
    </div>
    <div class="gl-data">
      <div class="gl-card"><h4>Prevalencia de hipertensión <small>3.716 MAPA diagnósticas</small></h4><div class="gl-row"><span>ESC/ESH</span><div class="gl-bar esc"><i style="--w:57.4%"></i></div><b>57,4 %</b></div><div class="gl-row"><span>ACC/AHA</span><div class="gl-bar aha"><i style="--w:82.9%"></i></div><b>82,9 %</b></div><p class="gl-note">1 de cada 4 con <b>PA elevada</b> por ESC/ESH pasa a <b>hipertenso</b> con ACC/AHA</p></div>
      <div class="gl-card"><h4>Pacientes controlados <small>3.352 MAPA de control</small></h4><div class="gl-row"><span>ESC/ESH</span><div class="gl-bar esc"><i style="--w:58.8%"></i></div><b>58,8 %</b></div><div class="gl-row"><span>ACC/AHA</span><div class="gl-bar aha"><i style="--w:15.2%"></i></div><b>15,2 %</b></div><p class="gl-note">Diferencia de <b>43,6 puntos</b>: el umbral define quién está “controlado”</p></div>
    </div>
  </div>
  <div class="gl-next"><span><b>MASTER</b> tratar guiado por MAPA</span><span><b>Fenotipos</b> fármaco según hemodinámica</span><span><b>Sin brazalete</b> aún sin validar</span></div>
  ${ref('Sotomayor A, Bejarano MC, Vargas D, Reyes MJ, Vesga-Reyes CE, Coca A; GLADIATOR Registry Group. Eur Heart J. 2026;47(Suppl 1):ehag785.3027')}` });
add({ id: 'resultados', bg: 'y', title: 'Resultados de la audiencia', summary: true, html: `${stripe()}${head('¿Cómo le fue al auditorio?', 'chart')}
  <div class="summary fill" data-summary>${CASES.map((c) => `<div class="sm" data-case="${c.id}"><em>—</em><i><b></b></i><span>${c.n}</span><small>${c.tag}</small></div>`).join('')}</div>` });
add({ id: 'preguntas', bg: 'w', title: '¿Preguntas?', html: `<img class="flor flor-tl" data-m="flor1" src="${IMG}guayacan.webp" alt=""><img class="flor flor-br" data-m="flor2" src="${IMG}guayacan.webp" alt="">${leaves(24)}
  ${seal('seal-q floaty', 'seal')}<h1 class="q-t" data-m="title">¿PREGUNTAS?</h1><p class="q-s">Dr. Kevin Mora · MD Internista · Cardiólogo</p>` });

export const SLIDES = S;
export { CASES, L };

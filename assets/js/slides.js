// MAPA DECODED · contenido de la charla (diapositivas 1–25 del PowerPoint + casos nuevos)
import { CASES, M, TP, READINGS, at } from './cases.js';
import { chartSVG, scatterSVG, clock } from './mapa.js';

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
const ico = (k, cls = '') => `<span class="ico ${cls}">${I[k]}</span>`;
const head = (title, icon = 'chart', m = 'head') => `<div class="head" data-m="${m}">${ico(icon)}<h2>${title}</h2></div>`;
const num = (v, suf = '') => `<b class="count" data-to="${v}">${v}</b>${suf}`;
const fmt = (x) => String(x).replace('.', ',');

// ---------- plantilla de caso (encuesta en vivo) ----------
function caseSlide(c) {
  return {
    id: `caso-${c.n}`, bg: 'y', poll: c.id, title: `Caso ${c.n}`,
    notes: `Caso ${c.n} · ${c.tag}. Respuesta correcta: ${L[c.correct]}) ${c.options[c.correct]}. Al llegar aquí se abre la votación (60 s). R = revelar respuesta, V = reiniciar votación.`,
    html: `${stripe()}
    <div class="case-top"><span class="tag" data-m="tag-${c.id}">CASO ${c.n} <small>/ ${CASES.length}</small></span><h2 class="case-q" data-m="q-${c.id}">${c.question}</h2></div>
    <div class="case-pt" data-m="pt-${c.id}"><b>${c.patient}</b><p>${c.vignette}</p></div>
    <div class="chartcard" data-m="chart-${c.id}">${c.chartHTML}</div>
    <div class="poll" data-m="poll-${c.id}" data-case="${c.id}">
      <div class="poll-head"><div class="timer"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="t-bg"/><circle cx="50" cy="50" r="44" class="t-fg"/></svg><b class="t-num">60</b></div>
      <div><p class="poll-state">Esperando votación…</p><p class="poll-count"><b class="p-total">0</b> respuestas</p></div></div>
      ${c.options.map((o, i) => `<div class="opt" data-i="${i}"><span class="opt-l">${L[i]}</span><span class="opt-t">${o}</span><span class="opt-bar"><i></i></span><span class="opt-n"><b>0</b> · <em>0 %</em></span></div>`).join('')}
    </div>`
  };
}

// ---------- plantilla de interpretación ----------
function interpSlide(c, rows, bullets, extra = '') {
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
    <ul class="keys" data-m="pt-${c.id}">${bullets.map((b) => `<li>${b}</li>`).join('')}</ul>${extra}`
  };
}
const mrow = (m) => [
  ['24 h', `${m.h24.sys}/${m.h24.dia} mmHg`, m.h24.sys >= 130 || m.h24.dia >= 80 ? 'hi' : 'ok'],
  ['Vigilia', `${m.day.sys}/${m.day.dia} mmHg`, m.day.sys >= 135 || m.day.dia >= 85 ? 'hi' : 'ok'],
  ['Sueño', `${m.night.sys}/${m.night.dia} mmHg`, m.night.sys >= 120 || m.night.dia >= 70 ? 'hi' : 'ok'],
  ['Descenso nocturno PAS', `${fmt(m.dip.sys)} % · ${m.pattern}`, m.dip.sys < 10 || m.dip.sys > 20 ? 'hi' : 'ok']
];

// gráficas (base y anotada) de cada caso
CASES.forEach((c) => { c.chartHTML = chartSVG(c.data, { id: c.id, ...c.chart, hr: false }); });
{
  const c = C.c1; c.chartAnnot = chartSVG(c.data, { id: 'a1', ...c.chart, spans: [{ from: at(13), to: at(15, 20), label: 'Sin datos 2 h 20 min', color: '#9D201A', op: .18 }, { from: at(1, 30), to: at(6), label: 'Equipo retirado', color: '#9D201A', op: .18 }] });
  const c6 = C.c6; c6.chartAnnot = chartSVG(c6.data, { id: 'a6', notes: [{ t: at(1), v: M.c6.night.sys + 26, label: 'Picos por apnea', dy: 40 }] });
  const c7 = C.c7; c7.chartAnnot = chartSVG(c7.data, { id: 'a7', ...c7.chart, hline: [{ v: 90, label: 'PAS 90', color: '#9D201A' }, { v: 60, label: 'PAD 60', color: '#E4491C' }], notes: [{ t: at(13, 40), v: 86, label: '86', dy: 30 }, { t: at(15), v: 88, label: '88', dy: 30, dx: 30 }] });
  const c8 = C.c8; c8.chartHTML = chartSVG(c8.data, { id: c8.id, ...c8.chart }); c8.chartAnnot = chartSVG(c8.data, { id: 'a8', ...c8.chart, baseline: READINGS.c8base, spans: [{ from: at(11), to: at(13), label: 'Pico', op: .3 }, { from: at(5), to: at(7), label: 'Valle', color: '#E4491C', op: .22 }] });
  const c9 = C.c9; const nb = M.c9.mbps; c9.chartAnnot = chartSVG(c9.data, { id: 'a9', ...c9.chart, spans: [{ from: nb.nadirAt - 30, to: nb.nadirAt + 30, label: 'Nadir', color: '#111', op: .14 }, { from: at(6), to: at(8), label: '2 h tras despertar', op: .3 }] });
}

// ---------- la charla ----------
const S = [];
const add = (s) => S.push(s);

// 1 · Sello institucional
add({ id: 'inicio', bg: 'w', title: 'Inicio', html: `<img class="flor flor-tl" data-m="flor1" src="${IMG}guayacan.webp" alt=""><img class="flor flor-br" data-m="flor2" src="${IMG}guayacan.webp" alt="">${seal('seal-xl')}` });
// 2 · Bienvenidos (cargando)
add({ id: 'bienvenidos', bg: 'y', title: 'Bienvenidos', html: `${seal('seal-top')}
  <h1 class="welcome" data-m="title">BIENVENIDOS</h1><p class="welcome-sub" data-m="sub">Iniciamos en breve</p>
  <div class="loader" data-m="loader"><p>Cargando<span class="dots">…</span> <b class="pct">0</b><b>%</b></p><div class="ld-bar"><i></i></div></div>` });
// 3 · Ockham
add({ id: 'ockham', bg: 'k', title: 'La navaja de Ockham', html: `<img class="full" data-m="photo" src="${IMG}ockham.webp" alt="La navaja de Ockham ha muerto">` });
// 4 · Saint
add({ id: 'saint', bg: 'k', title: 'Saint', html: `<img class="saint" data-m="photo" src="${IMG}saint.webp" alt="Profesor Charles F. M. Saint">
  <blockquote class="quote" data-m="quote">“Es más probable que un paciente tenga <em>varias enfermedades comunes</em> a que tenga <em>una sola enfermedad rara</em>”</blockquote>
  <p class="quote-a" data-m="quote-a">Profesor Charles F. M. Saint</p>` });
// 5–7 · Matemáticas (morph)
const mt = `<div class="mtitle" data-m="mtitle"><h3>CÓMO LAS MATEMÁTICAS IMITAN A LA VIDA</h3></div>`;
add({ id: 'matematicas-1', bg: 'k', title: 'Probabilidad', html: `${mt}
  <div class="venn" data-m="venn" style="left:660px;top:250px"><span class="vc va" data-m="va">A</span><span class="vc vb" data-m="vb">B</span></div>
  <p class="formula f-big" data-m="f1">P(A ∩ B) = P(A) · P(B|A)</p>` });
add({ id: 'matematicas-2', bg: 'k', title: 'El paciente', html: `${mt}
  <div class="pt-card" data-m="pt"><div class="pt-id"><span class="male">♂</span><b>74A</b></div><p>DISNEA PROGRESIVA</p><p>EDEMA Y PARESTESIAS DE MIEMBROS INFERIORES</p><p>PROTEINURIA 1,2 g/día</p></div>
  <div class="zebra" data-m="zebra" style="left:1340px;top:230px"><p class="z-l">CEBRA</p><span class="vc vz">C</span><p class="dx">DIAGNÓSTICO</p><p class="dxn">AMILOIDOSIS</p><p class="dxs">3 de cada 100.000 personas</p><p class="dxp">P(C) = 0,003 %</p></div>` });
add({ id: 'matematicas-3', bg: 'k', title: 'Caballos y cebras', html: `${mt}
  <div class="zebra" data-m="zebra" style="left:90px;top:230px"><p class="z-l">CEBRA</p><span class="vc vz">C</span><p class="dx">DIAGNÓSTICO</p><p class="dxn">AMILOIDOSIS</p><p class="dxs">3 de cada 100.000 personas</p><p class="dxp">P(C) = 0,003 %</p></div>
  <p class="z-l horses" data-m="hl">CABALLOS</p>
  <div class="venn" data-m="venn" style="left:860px;top:300px"><span class="vc va" data-m="va">A</span><span class="vc vb" data-m="vb">B</span></div>
  <div class="hx hx-a"><p class="dx">DIAGNÓSTICO</p><p class="dxn">FALLA CARDÍACA</p><p class="dxs">10.000 de cada 100.000</p><p class="dxp">P(A) = 10 %</p></div>
  <div class="hx hx-b"><p class="dx">DIAGNÓSTICO</p><p class="dxn">DIABETES MELLITUS</p><p class="dxs">15.000 de cada 100.000</p><p class="dxp">P(B) = 15 %</p></div>
  <div class="hx hx-ab" data-m="f1"><p class="dxn big">P(A ∩ B) = 0,3 %</p><p class="dxs">300 de cada 100.000</p></div>
  <p class="verdict">Los caballos son <b>${num(100)} veces</b> más probables que la cebra</p>` });
// 8 · Multimorbilidad
add({ id: 'multimorbilidad', bg: 'c', title: 'Multimorbilidad', html: `${stripe('stripe', 'short')}<h2 class="h-left" data-m="h">MULTIMORBILIDAD EN LOS ADULTOS</h2>
  <div class="hbars">${[['< 65 años', 50.3, 'Medicare (discapacidad)'], ['65–74 años', 62.0], ['75–84 años', 75.7], ['≥ 85 años', 81.5]].map((r, i) => `<div class="hb"><span class="hb-l">${r[0]}${r[2] ? `<small>${r[2]}</small>` : ''}</span><span class="hb-t"><i class="c${i}" style="--w:${r[1]}%"></i><b>${fmt(r[1].toFixed(1))} %</b></span></div>`).join('')}
  <p class="hb-ax">Prevalencia de multimorbilidad (≥ 2 condiciones crónicas)</p></div>
  ${ref('Salive ME. Multimorbidity in older adults. Epidemiol Rev. 2013;35:75–83. doi:10.1093/epirev/mxs009')}` });
// 9 · Error total
add({ id: 'error-total', bg: 'y', title: 'Error total', html: `${stripe()}
  <div class="eq" data-m="eq"><span class="eq-a">ERROR<br>TOTAL</span><span class="eq-s">=</span><span class="eq-f"><span>TASA</span><i></i><span>ERROR</span></span><span class="eq-s">×</span><span class="eq-a">PREVALENCIA<br>ENFERMEDAD</span></div>${stripe('stripe2', 'bottom')}` });
// 10 · Consultorio vs MAPA
add({ id: 'consultorio-vs-mapa', bg: 'y', title: 'Consultorio vs MAPA', html: `<img class="full contain" data-m="photo" src="${IMG}obpm-vs-mapa.webp" alt="Métricas de precisión diagnóstica de la PA de consultorio frente al MAPA">` });
// 11–12 · Portada
const titleBlock = (cls) => `<div class="cover-t ${cls}" data-m="cover-t"><p class="ct-1">Monitoreo ambulatorio<br>de la presión arterial</p><h1 class="ct-2">MAPA</h1><p class="ct-3"><span>D</span><span>E</span><span>C</span><span>O</span><span>D</span><span>E</span><span>D</span></p><p class="ct-4">Dr. Kevin Mora<br><small>Fellow de Cardiología</small></p></div>`;
add({ id: 'portada', bg: 'y', title: 'MAPA Decoded', html: `<img class="flor flor-cover" data-m="flor1" src="${IMG}guayacan.webp" alt="">${seal('seal-cover')}<img class="un-logo" data-m="un" src="${IMG}logo-un.webp" alt="Logo UN">
  ${titleBlock('')}<div class="rise" data-m="rise"><i></i><i></i><i></i><i></i><i></i></div>` });
add({ id: 'unete', bg: 'y', title: 'Únete', html: `${seal('seal-cover')}<img class="un-logo" data-m="un" src="${IMG}logo-un.webp" alt="Logo UN">
  ${titleBlock('left')}
  <div class="qr-card" data-m="qr"><div class="qr" data-qr></div><p><b>Escanea · regístrate · vota</b><br><span class="qr-url"></span></p></div>
  <div class="gbar" data-m="rise"></div>` });
// 13 · Ruta
add({ id: 'ruta', bg: 'k', title: 'La ruta', html: `${stripe()}<h2 class="h-left light" data-m="h">LA RUTA: 11 MAPAS, 11 CONCEPTOS</h2>
  <div class="route">${[['Básico', 'Calidad técnica del registro', 1], ['Básico', 'Valores de normalidad', 2], ['Básico', 'Patrón circadiano y carga', 3], ['Básico', 'Bata blanca', 4], ['Básico', 'Hipertensión enmascarada', 5], ['Intermedio', 'Hipertensión nocturna', 6], ['Intermedio', 'Fenotipo hipotensor', 7], ['Avanzado', 'Relación valle/pico', 8], ['Avanzado', 'Pico matutino', 9], ['Avanzado', 'Variabilidad (SD, wSD, ARV)', 10], ['Avanzado', 'Rigidez arterial (AASI)', 11]].map((r) => `<div class="rt"><b>${r[2]}</b><small>${r[0]}</small><span>${r[1]}</span></div>`).join('')}</div>
  <p class="route-how">Cada caso: <b>el MAPA</b> → <b>tu voto (60 s)</b> → <b>el concepto</b> → <b>la evidencia</b> → <b>la interpretación correcta</b></p>` });

// ===== CASO 1 · El filtro =====
{ const c = C.c1, m = c.m;
  add(caseSlide(c));
  add({ id: 'criterios-tecnicos', bg: 'y', title: 'Criterios técnicos', html: `${stripe()}
    <div class="crit-top"><div class="crit-ic">${ico('cuff', 'xl')}${ico('h24', 'xl')}</div>
    <p class="crit-p">La MAPA es <b>satisfactoria</b> si registra al menos el <b class="r">70 %</b> de las mediciones programadas, con un mínimo de <b class="r">20 válidas en vigilia</b> y <b class="r">7 en sueño</b>.<br><small>Programación estándar: cada 15–30 min de día y cada 30 min de noche.</small></p>
    <div class="vs"><div>${ico('sun')}<span class="pill">VIGILIA</span><b>≥ 20</b><small>mediciones válidas</small></div><div>${ico('moon')}<span class="pill">SUEÑO</span><b>≥ 7</b><small>mediciones válidas</small></div></div></div>
    <h3 class="sub-h">${ico('target')} CRITERIOS QUE INVALIDAN UN MAPA</h3>
    <div class="cards3">
      <div class="crd"><span class="n">1</span>${ico('list', 'lg')}<p>Faltan datos en <b>más de dos intervalos consecutivos de una hora</b>.</p></div>
      <div class="crd"><span class="n">2</span>${ico('bed', 'lg')}<p>El periodo de sueño fue <b>menor de 6 o mayor de 12 horas</b>.</p></div>
      <div class="crd"><span class="n">3</span>${ico('run', 'lg')}<p>Mediciones durante <b>ejercicio, conducción, movimiento excesivo</b> o estrés emocional inusual.</p></div>
    </div>
    ${ref('Parati G, et al. ESH practice guidelines for ABPM. J Hypertens. 2014;32:1359–66 · Stergiou GS, et al. 2021 ESH practice guidelines for office and out-of-office BP measurement. J Hypertens. 2021;39:1293–302')}` });
  add(interpSlide(c, [
    ['Lecturas válidas', `${m.n.valid} de ${m.n.total} (${m.n.pct} %)`, 'hi'],
    ['Válidas en vigilia', `${m.n.day} (mínimo 20)`, m.n.day >= 20 ? 'ok' : 'hi'],
    ['Válidas en sueño', `${m.n.night} (mínimo 7)`, 'hi'],
    ['Mayor brecha sin datos', `${Math.round(m.maxGap / 6) / 10} h`, 'hi']
  ], [
    'Primero se valida el registro, después se interpretan las cifras.',
    `Aunque las medias "sugieren" hipertensión nocturna (${m.night.sys}/${m.night.dia}), con ${m.n.night} lecturas nocturnas <b>no se puede concluir</b>.`,
    'Conducta: <b>repetir el MAPA</b>, explicar al paciente y revisar el brazalete.'
  ]));
}

// ===== CASO 2 · El umbral =====
{ const c = C.c2, m = c.m;
  add(caseSlide(c));
  add({ id: 'umbrales', bg: 'y', title: 'Umbrales', html: `${stripe()}
    <div class="tbl tbl-th" data-m="tbl"><div class="tr th"><span>${ico('heart')} CATEGORÍA</span><span>ESC/ESH 2023–2024</span><span>ACC/AHA 2017 · 2025</span></div>
    ${[['h24', 'Promedio 24 horas', '≥ 130 y/o ≥ 80', '≥ 125 y/o ≥ 75'], ['sun', 'Promedio diurno (vigilia)', '≥ 135 y/o ≥ 85', '≥ 130 y/o ≥ 80'], ['moon', 'Promedio nocturno (sueño)', '≥ 120 y/o ≥ 70', '≥ 110 y/o ≥ 65'], ['home', 'Automonitoreo domiciliario (AMPA)', '≥ 135 y/o ≥ 85', '≥ 130 y/o ≥ 80']].map((r) => `<div class="tr">${ico(r[0])}<span>${r[1]}</span><b>${r[2]}</b><b>${r[3]}</b></div>`).join('')}
    <div class="tr foot">${ico('book')}<span>Valores en mmHg. Basta que la sistólica <b>o</b> la diastólica superen el umbral. Los umbrales estadounidenses son los "equivalentes" de 130/80 en consultorio.</span></div></div>
    ${ref('Mancia G, et al. 2023 ESH Guidelines. J Hypertens. 2023;41:1874–2071 · McEvoy JW, et al. 2024 ESC Guidelines. Eur Heart J. 2024;45:3912–4018 · Whelton PK, et al. 2017 ACC/AHA. Hypertension. 2018;71:e13–115 · Jones DW, et al. 2025 AHA/ACC. Hypertension. 2025')}` });
  add({ id: 'idaco', bg: 'w', title: 'IDACO', html: `<h2 class="h-left" data-m="h">IDACO · DE DÓNDE SALEN LOS UMBRALES</h2><img class="full contain pad" data-m="photo" src="${IMG}idaco.webp" alt="IDACO: incidencia de eventos según PA ambulatoria">
    <p class="ev-note">5.682 participantes de 4 poblaciones (Dinamarca, Bélgica, Japón, Suecia) · seguimiento 9,7 años · umbrales derivados del riesgo cardiovascular a 10 años equivalente al de 120/80 y 140/90 en consultorio.</p>
    ${ref('Kikuya M, et al. Diagnostic thresholds for ABPM based on 10-year cardiovascular risk. Circulation. 2007;115:2145–52')}` });
  add(interpSlide(c, mrow(m), [
    `PAS diurna ${m.day.sys} (normal) con PAD diurna ${m.day.dia} mmHg (≥ 85): <b>hipertensión diastólica aislada diurna</b>.`,
    'Más frecuente en jóvenes, con sobrepeso y vida sedentaria; predice la aparición de HTA sistólica-diastólica.',
    'El sueño está en metas y conserva el patrón dipper.'
  ]));
}

// ===== CASO 3 · El ritmo =====
{ const c = C.c3, m = c.m;
  add(caseSlide(c));
  add({ id: 'patrones-circadianos', bg: 'y', title: 'Patrones circadianos', html: `${stripe()}${head('Patrones del ciclo circadiano', 'chart')}
    <div class="tbl tbl-cp" data-m="tbl"><div class="tr th"><span>${ico('clock')} DESCENSO NOCTURNO DE LA PAS</span><span>RAZÓN NOCHE/DÍA</span><span>${ico('book')} PATRÓN</span></div>
    ${[['> 20 %', '≤ 0,80', '<b>Dipper extremo</b> (reductor extremo)', 'dd'], ['10 a 20 %', '0,80–0,90', '<b>Dipper</b> (reductor normal)', 'd'], ['0 a 10 %', '0,90–1,00', '<b>No dipper</b> (reductor atenuado)', 'nd'], ['< 0 %', '> 1,00', '<b>Riser</b> o dipper reverso (elevador nocturno)', 'r']].map((r) => `<div class="tr"><span class="arrow ${r[3]}"></span><span>${r[0]}</span><b>${r[1]}</b><span>${r[2]}</span></div>`).join('')}
    <div class="tr foot">${ico('book')}<span>Descenso (%) = (PAS vigilia − PAS sueño) / PAS vigilia × 100. Se clasifica con la <b>sistólica</b>; los periodos se definen con el diario del paciente.</span></div></div>
    ${ref('O’Brien E, et al. ESH position paper on ABPM. J Hypertens. 2013;31:1731–68 · Stergiou GS, et al. J Hypertens. 2021;39:1293–302')}` });
  add({ id: 'carga-tensional', bg: 'y', title: 'Carga tensional', html: `${stripe()}${head('Clasificación según el porcentaje de lecturas elevadas', 'chart')}
    <div class="tbl tbl-ld" data-m="tbl"><div class="tr th"><span>${ico('target')} CATEGORÍA</span><span>${ico('list')} DEFINICIÓN</span></div>
    <div class="tr"><span class="badge g">${I.check}</span><b class="gtx">NORMAL</b><span>Menos del <b>15–20 %</b> de las lecturas por encima de los límites.</span></div>
    <div class="tr"><span class="badge y">${I.warn}</span><b class="ytx">INTERMEDIA / LIMÍTROFE</b><span>Entre el <b>20 y el 40 %</b> de las lecturas elevadas.</span></div>
    <div class="tr"><span class="badge r">${I.up}</span><b class="rtx">ANORMAL / ALTA</b><span>Más del <b>40 %</b> de las lecturas elevadas: mayor riesgo de daño cardiovascular.</span></div>
    <div class="tr foot warnrow">${ico('warn')}<span><b>Ojo:</b> la ESH 2021 ya <b>no recomienda</b> usar la carga para el diagnóstico: no añade valor pronóstico a las medias de 24 h, vigilia y sueño.</span></div></div>
    ${ref('Stergiou GS, et al. 2021 ESH practice guidelines. J Hypertens. 2021;39:1293–302 · Parati G, et al. J Hypertens. 2014;32:1359–66')}` });
  add(interpSlide(c, mrow(m), [
    `Medias en metas (sueño ${m.night.sys}/${m.night.dia} < 120/70) pero el descenso nocturno es de solo ${fmt(m.dip.sys)} %: <b>no dipper normotenso</b>.`,
    'En diabetes, un patrón no dipper puede anticipar neuropatía autonómica y nefropatía: vigilar albuminuria.',
    'La reproducibilidad del patrón es moderada: confirmarlo con un segundo MAPA antes de decisiones mayores.'
  ]));
}

// ===== CASO 4 · Bata blanca =====
const matrix = (treated) => `<div class="matrix" data-m="matrix">
  <span class="mx-y">${treated ? 'PA en consultorio (tratado)' : 'PA en consultorio'}</span><span class="mx-x">MAPA 24 h (≥ 130/80)</span>
  <span class="mx-yl hi">≥ 140/90</span><span class="mx-yl lo">< 140/90</span><span class="mx-xl lo">Normal</span><span class="mx-xl hi">Elevada</span>
  <div class="mx q1 ${treated ? '' : 'on'}"><b>${treated ? 'Bata blanca no controlada' : 'Hipertensión de bata blanca'}</b><small>${treated ? 'WUCH' : '10–30 % de quienes tienen PA alta en consultorio'}</small></div>
  <div class="mx q2"><b>${treated ? 'No controlada sostenida' : 'Hipertensión sostenida'}</b><small>${treated ? 'SUCH' : 'Consultorio y MAPA elevados'}</small></div>
  <div class="mx q3"><b>${treated ? 'Controlada' : 'Normotensión'}</b><small>${treated ? 'Consultorio y MAPA en metas' : 'Consultorio y MAPA normales'}</small></div>
  <div class="mx q4 ${treated ? 'on' : ''}"><b>${treated ? 'Enmascarada no controlada' : 'Hipertensión enmascarada'}</b><small>${treated ? 'MUCH · ~1 de cada 3 "controlados"' : '10–15 % de la población'}</small></div></div>`;
{ const c = C.c4, m = c.m;
  add(caseSlide(c));
  add({ id: 'fenotipos', bg: 'y', title: 'Fenotipos', html: `${stripe()}${head('Cuatro fenotipos: consultorio frente a MAPA', 'target')}${matrix(false)}
    <div class="side-note" data-m="note"><p><b>Efecto de bata blanca</b> ≠ hipertensión de bata blanca: es la diferencia consultorio − MAPA (cualquier paciente, tratado o no).</p><p>La HTA de bata blanca no es benigna del todo: más riesgo de progresar a HTA sostenida. <b>Repetir MAPA o AMPA</b> periódicamente.</p></div>
    ${ref('Mancia G, et al. 2023 ESH Guidelines. J Hypertens. 2023;41:1874–2071')}` });
  add(interpSlide(c, mrow(m), [
    `Consultorio ~157/96 con MAPA de 24 h ${m.h24.sys}/${m.h24.dia} (< 130/80): <b>hipertensión de bata blanca</b>.`,
    'Sin daño de órgano blanco ni riesgo alto: no iniciar fármacos; cambios en el estilo de vida.',
    'Seguimiento con MAPA o AMPA (anual) por el riesgo de progresión.'
  ]));
}

// ===== CASO 5 · El espejismo =====
{ const c = C.c5, m = c.m;
  add(caseSlide(c));
  add({ id: 'fenotipos-tratados', bg: 'y', title: 'Fenotipos en tratados', html: `${stripe()}${head('En el paciente tratado: ¿controlado de verdad?', 'target')}${matrix(true)}
    <div class="side-note" data-m="note"><p><b>MUCH</b> (masked uncontrolled hypertension): metas en consultorio, MAPA elevado.</p><p>Se asocia a tabaquismo, estrés laboral, diabetes, ERC y apnea del sueño. La PA del consultorio "tranquiliza" al clínico: <b>falso control</b>.</p></div>
    ${ref('Banegas JR, et al. High prevalence of masked uncontrolled hypertension in people with treated hypertension. Eur Heart J. 2014;35:3304–12')}` });
  add({ id: 'evidencia-banegas', bg: 'k', title: 'Registro español de MAPA', html: `${stripe()}<h2 class="h-left light" data-m="h">LA EVIDENCIA · REGISTRO ESPAÑOL DE MAPA</h2>
    <div class="ev-hero"><p class="ev-n">${num(62788)} <small>hipertensos tratados con MAPA</small></p>
    <div class="ev-bars">${[['Tratados con MAPA', 62788, 'c', '62.788'], ['Controlados en consultorio (< 140/90)', 14840, 'o', '14.840'], ['MUCH: MAPA 24 h ≥ 130/80', 4608, 'r', '4.608 · 31,1 %']].map((r) => `<div class="evb"><span>${r[0]}</span><i class="${r[2]}" style="--w:${Math.max(8, r[1] / 62788 * 100)}%"></i><b>${r[3]}</b></div>`).join('')}</div>
    <p class="ev-take"><b>1 de cada 3</b> "controlados" en consultorio no lo estaba en 24 h. Más frecuente en hombres, fumadores, diabéticos, obesos y con PA limítrofe (130–139/80–89). La causa más común: <b>la PA nocturna</b> (MUCH solo nocturna 24,3 % vs. solo diurna 12,9 %).</p></div>
    ${ref('Banegas JR, et al. High prevalence of masked uncontrolled hypertension in people with treated hypertension. Eur Heart J. 2014;35:3304–12')}` });
  add(interpSlide(c, mrow(m), [
    `Consultorio 126/78 pero 24 h ${m.h24.sys}/${m.h24.dia}: <b>hipertensión enmascarada no controlada (MUCH)</b>.`,
    'La HVI del ECG "delata" la carga real de presión.',
    'Conducta: intensificar tratamiento guiado por MAPA/AMPA, dejar de fumar y buscar apnea del sueño.'
  ]));
}

// ===== CASO 6 · El peligro nocturno =====
{ const c = C.c6, m = c.m;
  add(caseSlide(c));
  add({ id: 'hipertension-nocturna', bg: 'y', title: 'Hipertensión nocturna', html: `${stripe()}${head('La noche manda', 'moon')}
    <div class="cards3 tall">
      <div class="crd">${ico('moon', 'lg')}<h4>Hipertensión nocturna</h4><p>Media de sueño <b>≥ 120 y/o ≥ 70</b> mmHg.</p><p class="s">Aislada: vigilia normal (< 135/85) con sueño elevado. Invisible en consultorio.</p></div>
      <div class="crd">${ico('up', 'lg')}<h4>Riser</h4><p>La PAS del sueño <b>supera</b> a la de vigilia (razón noche/día > 1).</p><p class="s">Pérdida del retiro simpático nocturno o hipervolemia.</p></div>
      <div class="crd">${ico('brain', 'lg')}<h4>Causas a buscar</h4><p><b>Apnea obstructiva del sueño</b>, enfermedad renal crónica, disautonomía (diabetes, Parkinson), falla cardíaca, exceso de sal.</p></div>
    </div>
    <div class="note-band" data-m="note">${ico('heart')}<p><b>Picos nocturnos</b> (patrón en "serrucho"): en la apnea cada hipoxia dispara un pico de PAS. Con monitores activados por la saturación, el pico hipóxico supera en promedio ~25 mmHg a la PAS nocturna media.</p></div>
    ${ref('Kuwabara M, Kario K, et al. Novel triggered nocturnal BP monitoring for sleep apnea syndrome. J Clin Hypertens. 2016 · Mancia G, et al. 2023 ESH Guidelines')}` });
  add({ id: 'evidencia-noche', bg: 'k', title: 'Evidencia PA nocturna', html: `${stripe()}<h2 class="h-left light" data-m="h">LA EVIDENCIA · LA PA DEL SUEÑO PREDICE MEJOR</h2>
    <div class="ev-grid"><div class="evc"><b class="big">IDACO</b><p>${num(7458)} personas de cohortes poblacionales: la PA nocturna predijo mortalidad y eventos cardiovasculares <b>independientemente de la diurna</b>; la razón noche/día también.</p><small>Boggia J, et al. Lancet. 2007;370:1219–29</small></div>
    <div class="evc"><b class="big">ABC-H</b><p>${num(17312)} hipertensos de 3 continentes: ajustado por la PAS de 24 h, la razón noche/día predijo todos los desenlaces; el <b>riser</b> tuvo HR 1,57–1,89 y el no dipper +27 % de eventos.</p><small>Salles GF, et al. Hypertension. 2016;67:693–700</small></div>
    <div class="evc"><b class="big">ESH 2023</b><p>La PA nocturna y el patrón de descenso deben reportarse siempre: son parámetros de <b>uso rutinario</b>.</p><small>Mancia G, et al. J Hypertens. 2023</small></div></div>` });
  add(interpSlide(c, mrow(m), [
    `Sueño ${m.night.sys}/${m.night.dia} mmHg, ${Math.abs(m.dip.sys).toFixed(1).replace('.', ',')} % <b>por encima</b> de la vigilia: <b>riser</b> con hipertensión nocturna y picos en serrucho.`,
    'Fenotipo + clínica = <b>apnea obstructiva del sueño grave</b> hasta demostrar lo contrario: polisomnografía.',
    'CPAP, control de volumen (diurético, sal) y reevaluar con MAPA.'
  ]));
}

// ===== CASO 7 · El suelo de seguridad =====
{ const c = C.c7, m = c.m;
  add(caseSlide(c));
  add({ id: 'fenotipo-hipotensor', bg: 'y', title: 'Fenotipo hipotensor', html: `${stripe()}${head('Fenotipo hipotensor (susceptibilidad hipotensiva)', 'drop')}
    <div class="cards2">
      <div class="crd big r"><h4>Probable</h4><p class="huge">≥ 1</p><p>PAS diurna <b>< 90 mmHg</b></p><p class="s">Si la PAS media de 24 h es < 125: se exigen ≥ 2 lecturas < 90.</p><p class="sp">Especificidad 91–94 %</p></div>
      <div class="crd big o"><h4>Posible</h4><p class="huge">≥ 2</p><p>PAS diurnas <b>< 100 mmHg</b></p><p class="s">Ventana diurna fija 10:00–22:00.</p><p class="sp">Especificidad 83–84 %</p></div>
      <div class="crd"><h4>${ico('heart')} Curva en J</h4><p>El miocardio se perfunde en diástole: PAD sostenida <b>< 60 mmHg</b> (sueño < 55) aumenta la isquemia silente, sobre todo con enfermedad coronaria.</p><h4>${ico('brain')} Cerebro</h4><p>En el anciano la autorregulación cerebral se desplaza a la derecha: mareo, caídas y síncope.</p></div>
    </div>
    ${ref('Rivasi G, et al. Association between hypotension during 24 h ABPM and reflex syncope: the SynABPM 1 study. Eur Heart J. 2022;43:3765–76')}` });
  add({ id: 'evidencia-synabpm', bg: 'k', title: 'SynABPM 1', html: `${stripe()}<h2 class="h-left light" data-m="h">LA EVIDENCIA · SynABPM 1</h2>
    <div class="ev-hero"><p class="ev-n">${num(158)} <small>pacientes con síncope reflejo vs ${num(329)} controles con PA similar · validación en 164 + 164</small></p>
    <div class="ev-bars">${[['≥ 1 PAS diurna < 90 → OR', 4.6, 'r', 6.2], ['≥ 2 PAS diurnas < 100 → OR', 3.5, 'o', 2.6]].map((r) => `<div class="evb"><span>${r[0]}</span><i class="${r[2]}" style="--w:${r[1] / 7 * 100}%"></i><b>${fmt(r[1])} · validación ${fmt(r[3])}</b></div>`).join('')}</div>
    <p class="ev-take">Las caídas nocturnas tuvieron poco valor diagnóstico; las <b>diurnas</b> discriminan. Conducta propuesta: <b>desprescribir</b> antihipertensivos guiados por MAPA.</p></div>
    ${ref('Rivasi G, Groppelli A, Brignole M, et al. Eur Heart J. 2022;43:3765–76')}` });
  add(interpSlide(c, [
    ['PAS diurnas < 90', `${m.hypo.lt90} lecturas`, 'hi'], ['PAS diurnas < 100', `${m.hypo.lt100} lecturas`, 'hi'],
    ['24 h', `${m.h24.sys}/${m.h24.dia} mmHg`, 'hi'], ['Sueño', `${m.night.sys}/${m.night.dia} mmHg (PAD < 55)`, 'hi']
  ], [
    `Medias "perfectas" en consultorio, pero ${m.hypo.lt90} caídas < 90 mmHg después del almuerzo: <b>susceptibilidad hipotensiva probable</b>.`,
    'PAD nocturna en 50–55 mmHg: riesgo de hipoperfusión coronaria y cerebral.',
    'Conducta: <b>desprescribir</b> (retirar tiazida, reducir amlodipino) y repetir MAPA. No añadir fármacos.'
  ], ''));
}

// ===== CASO 8 · El escape =====
{ const c = C.c8;
  add(caseSlide(c));
  add({ id: 'valle-pico', bg: 'y', title: 'Relación valle/pico', html: `${stripe()}${head('Relación valle/pico (trough-to-peak)', 'pill')}
    <div class="formula-card" data-m="formula"><p class="fx">Valle/Pico (%) = <span class="frac"><span>Δ PA en el valle</span><i></i><span>Δ PA en el pico</span></span> × 100</p>
    <div class="fx-legend"><p><b>Pico:</b> máxima reducción (basal − tratamiento), habitualmente 2–8 h tras la dosis.</p><p><b>Valle:</b> reducción al final del intervalo, justo antes de la siguiente dosis (horas 22–24).</p></div></div>
    <div class="cards3">
      <div class="crd g"><h4>≥ 50 %</h4><p>Cobertura de 24 h aceptable para <b>una toma diaria</b> (criterio regulatorio de la FDA).</p></div>
      <div class="crd r"><h4>< 50 %</h4><p>El efecto se agota antes de la siguiente dosis: <b>"valle descubierto"</b>, que coincide con el despertar.</p></div>
      <div class="crd"><h4>Índice de suavidad</h4><p>Media de las reducciones horarias ÷ su desviación estándar. Más alto = control más homogéneo; mejor reproducibilidad que el valle/pico.</p></div>
    </div>
    ${ref('Lipicky RJ. Trough:peak ratio: the rationale behind the US FDA recommendation. J Hypertens Suppl. 1994;12:S17–8 · Parati G, et al. Smoothness index. J Hypertens. 1998;16:1685–91')}` });
  add(interpSlide(c, [
    ['Reducción en el pico', `${TP.peak} mmHg`, 'ok'], ['Reducción en el valle (05–07 h)', `${TP.trough} mmHg`, 'hi'],
    ['Relación valle/pico', `${TP.ratio} %`, 'hi'], ['PAS 05:00–07:00', `${Math.round(c.data.filter((x) => x.t >= at(5) && x.t < at(7)).reduce((s, x, i, a) => s + x.sys / a.length, 0))} mmHg`, 'hi']
  ], [
    `Comparado con el MAPA basal (línea punteada), el enalapril reduce ${TP.peak} mmHg en el pico pero solo ${TP.trough} en el valle: <b>${TP.ratio} %</b>.`,
    'No es falta de adherencia (confirmada): es <b>farmacodinamia</b>.',
    'Conducta: fraccionar cada 12 h o cambiar a una molécula de vida media larga (p. ej., perindopril, telmisartán, amlodipino) antes que sumar fármacos.'
  ]));
}

// ===== CASO 9 · El amanecer =====
{ const c = C.c9, m = c.m, b = m.mbps;
  add(caseSlide(c));
  add({ id: 'pico-matutino', bg: 'y', title: 'Pico matutino', html: `${stripe()}${head('Pico matutino de la PA (morning surge)', 'sun')}
    <div class="cards2">
      <div class="crd big"><h4>Sleep-trough surge</h4><p class="fx sm">Media PAS 2 h tras despertar − media de la hora que incluye la PAS más baja del sueño</p><p class="s">Incluye el descenso nocturno: refleja toda la "subida" desde el fondo del valle.</p></div>
      <div class="crd big"><h4>Prewaking surge</h4><p class="fx sm">Media PAS 2 h tras despertar − media PAS 2 h antes de despertar</p><p class="s">Aísla la transición sueño → vigilia (activación simpática, RAAS, agregación plaquetaria).</p></div>
      <div class="crd"><h4>${ico('warn')} Límites</h4><p>Reproducibilidad pobre día a día, definiciones distintas entre equipos y <b>sin ensayos</b> que traten el pico de forma específica. La ESH no lo recomienda de rutina.</p></div>
    </div>
    ${ref('Kario K, et al. Circulation. 2003;107:1401–6 · Li Y, et al. Hypertension. 2010;55:1040–8 · Mancia G, et al. 2023 ESH Guidelines')}` });
  add({ id: 'evidencia-surge', bg: 'k', title: 'Evidencia pico matutino', html: `${stripe()}<h2 class="h-left light" data-m="h">LA EVIDENCIA · PICO MATUTINO</h2>
    <div class="ev-grid two"><div class="evc"><b class="big">${num(55)} <small>mmHg</small></b><p>Kario (${num(519)} hipertensos japoneses mayores): el decil superior del sleep-trough surge tuvo <b>~2,7 veces</b> más ictus, independiente de la PA de 24 h.</p><small>Kario K, et al. Circulation. 2003;107:1401–6</small></div>
    <div class="evc"><b class="big">${num(37)} <small>mmHg</small></b><p>IDACO (${num(5645)} personas, 8 poblaciones): el decil superior del sleep-trough (≥ 37 mmHg) se asoció a <b>32 % más mortalidad total</b> (HR 1,32).</p><small>Li Y, et al. Hypertension. 2010;55:1040–8</small></div></div>` });
  add(interpSlide(c, [
    ['Nadir nocturno (3 lecturas)', `${b.trough} mmHg · ${clock(b.nadirAt)}`, 'ok'], ['PAS 2 h tras despertar', `${b.morning} mmHg`, 'hi'],
    ['Sleep-trough surge', `${b.surge} mmHg`, 'hi'], ['Prewaking surge', `${b.prewake} mmHg`, 'hi']
  ], [
    `Subida de ${b.surge} mmHg desde el nadir hasta la mañana: <b>pico matutino exagerado</b> (≥ decil superior en Kario e IDACO).`,
    'Coincide con la hora del AIT: la mañana concentra ictus, infarto y muerte súbita.',
    'Conducta: asegurar cobertura de 24 h (fármacos de vida media larga) y control global; el pico por sí solo no es un objetivo terapéutico validado.'
  ]));
}

// ===== CASO 10 · El caos oculto =====
{ const c = C.c10, m = c.m;
  add(caseSlide(c));
  add({ id: 'variabilidad', bg: 'y', title: 'Variabilidad', html: `${stripe()}${head('Tres formas de medir la variabilidad a corto plazo', 'chart')}
    <div class="cards3 tall">
      <div class="crd"><h4>SD</h4><p class="fx sm">√ Σ(PASᵢ − media)² / (n − 1)</p><p>Dispersión alrededor de la media de 24 h. <b>Contaminada</b> por el descenso nocturno.</p><p class="val">Este caso: <b>${fmt(m.sd.sys)}</b> mmHg</p></div>
      <div class="crd"><h4>wSD</h4><p class="fx sm">(SD<sub>día</sub>·h<sub>día</sub> + SD<sub>noche</sub>·h<sub>noche</sub>) / 24</p><p>Promedia las SD de vigilia y sueño ponderadas por su duración: elimina el efecto del ritmo circadiano.</p><p class="val">Este caso: <b>${fmt(m.wsd)}</b> mmHg</p></div>
      <div class="crd r"><h4>ARV</h4><p class="fx sm">Σ |PASᵢ₊₁ − PASᵢ| / (n − 1)</p><p>Promedio de los <b>saltos entre lecturas consecutivas</b>: respeta el orden temporal; mejor pronóstico y reproducibilidad.</p><p class="val">Este caso: <b>${fmt(m.arv)}</b> mmHg</p></div>
    </div>
    <div class="note-band" data-m="note">${ico('warn')}<p><b>No existe un punto de corte validado</b> de ARV para decisiones individuales (el "9,5 mmHg" que circula no proviene de IDACO). Se interpreta como variable continua: a mayor ARV, mayor riesgo.</p></div>
    ${ref('Mena L, et al. A reliable index for the prognostic significance of BP variability. J Hypertens. 2005;23:505–11 · Bilo G, et al. wSD. J Hypertens. 2007;25:2058–66')}` });
  add({ id: 'evidencia-arv', bg: 'k', title: 'Evidencia ARV', html: `${stripe()}<h2 class="h-left light" data-m="h">LA EVIDENCIA · VARIABILIDAD</h2>
    <div class="ev-grid"><div class="evc"><b class="big">${num(8938)}</b><p>IDACO: el ARV predijo mortalidad total (HR 1,11) y CV (HR 1,16), pero añadió <b>menos del 1 %</b> a la predicción sobre la PA media de 24 h.</p><small>Hansen TW, et al. Hypertension. 2010;55:1049–57</small></div>
    <div class="evc"><b class="big">≈ ${num(48)}</b><p>Lecturas necesarias en 24 h para estimar el ARV sin perder información pronóstica: los MAPA convencionales a veces no alcanzan.</p><small>Mena LJ, et al. Am J Hypertens. 2014;27:46–55</small></div>
    <div class="evc"><b class="big">ESH</b><p>Variabilidad, pico matutino y AASI: útiles en investigación, <b>no para decisiones de rutina</b> (reproducibilidad, sin umbrales, sin ensayos).</p><small>Mancia G, et al. 2023 ESH Guidelines</small></div></div>` });
  add(interpSlide(c, [
    ['24 h', `${m.h24.sys}/${m.h24.dia} mmHg`, 'ok'], ['SD PAS', `${fmt(m.sd.sys)} mmHg`, ''], ['wSD PAS', `${fmt(m.wsd)} mmHg`, ''], ['ARV PAS', `${fmt(m.arv)} mmHg`, 'hi']
  ], [
    `Medias en meta (${m.h24.sys}/${m.h24.dia}) con un ARV de ${fmt(m.arv)} mmHg: saltos grandes entre lecturas consecutivas, <b>variabilidad a corto plazo aumentada</b>.`,
    'En neuropatía autonómica diabética sugiere disfunción barorrefleja; buscar hipotensión ortostática y posprandial.',
    'Antes de culpar a la biología: revisar el diario (movimiento, brazalete). Tratar la media; evitar fármacos que empeoren la ortostasis.'
  ]));
}

// ===== CASO 11 · El envejecimiento vascular =====
{ const c = C.c11, m = c.m;
  add(caseSlide(c));
  add({ id: 'aasi', bg: 'y', title: 'AASI', html: `${stripe()}${head('Índice de rigidez arterial ambulatoria (AASI)', 'heart')}
    <div class="scatter-card" data-m="scatter">${scatterSVG(c.data, m)}</div>
    <div class="aasi-side"><p class="fx">AASI = 1 − pendiente</p><p>Regresión de la <b>PAD sobre la PAS</b> con todas las lecturas de 24 h.</p>
    <p>Arteria distensible: la PAD acompaña a la PAS → pendiente ≈ 1 → AASI ≈ 0.<br>Arteria rígida: la PAS sube y la PAD no → pendiente baja → <b>AASI alto</b>.</p>
    <p class="big-val">AASI = <b>${fmt(m.aasi.toFixed(2))}</b><small>umbral de riesgo ≥ 0,50</small></p><p>Presión de pulso 24 h: <b>${m.pp} mmHg</b></p></div>
    ${ref('Li Y, Dolan E, et al. Ambulatory arterial stiffness index derived from 24-hour ABPM. Hypertension. 2006;47:359–64')}` });
  add({ id: 'evidencia-aasi', bg: 'k', title: 'Evidencia AASI', html: `${stripe()}<h2 class="h-left light" data-m="h">LA EVIDENCIA · AASI (2026)</h2>
    <div class="ev-hero"><p class="ev-n">${num(12558)} <small>personas · 14 cohortes poblacionales · seguimiento 10,7 años</small></p>
    <div class="ev-bars">${[['Eventos cardiovasculares, AASI ≥ 0,50', 1.13, 'r'], ['Mortalidad total, AASI ≥ 0,50', 1.14, 'o'], ['Eventos CV por cada 1 DE de AASI', 1.13, 's']].map((r) => `<div class="evb"><span>${r[0]}</span><i class="${r[2]}" style="--w:${(r[1] - 0.9) / 0.4 * 100}%"></i><b>HR ${fmt(r[1].toFixed(2))}</b></div>`).join('')}</div>
    <p class="ev-take">Primer umbral basado en desenlaces: <b>AASI ≥ 0,50</b> = riesgo equivalente a una PAS de consultorio de 140 mmHg; mejora la estratificación más allá de los factores clásicos.</p></div>
    ${ref('Cheng YB, et al. End point-based threshold for the ambulatory arterial stiffness index. Hypertension. 2026;83:e25442. doi:10.1161/HYPERTENSIONAHA.125.25442')}` });
  add(interpSlide(c, [
    ['24 h', `${m.h24.sys}/${m.h24.dia} mmHg`, 'hi'], ['Presión de pulso', `${m.pp} mmHg`, 'hi'], ['Pendiente PAD/PAS', fmt(m.slope.toFixed(2)), ''], ['AASI', fmt(m.aasi.toFixed(2)), 'hi']
  ], [
    `PAS alta con PAD baja y AASI ${fmt(m.aasi.toFixed(2))}: <b>rigidez aórtica</b> (pérdida de capacitancia), no exceso de gasto ni de resistencia.`,
    'Bajar la PAS a 120 arrastra la PAD por debajo de 60: tolerar metas individualizadas y vigilar la PAD.',
    'Preferir descensos graduales; calcio-antagonistas y diuréticos tipo tiazida funcionan bien en HTA sistólica aislada.'
  ]));
}

// ===== Cierre =====
add({ id: 'rutina-vs-investigacion', bg: 'y', title: 'Rutina vs investigación', html: `${stripe()}${head('¿Qué usar el lunes en la consulta?', 'target')}
  <div class="two-col" data-m="tbl"><div class="col g"><h4>${ico('check')} Rutina (decisiones)</h4><ul><li>Validez técnica (≥ 70 %, ≥ 20/≥ 7)</li><li>Medias de 24 h, vigilia y sueño</li><li>Patrón de descenso nocturno</li><li>Fenotipos: bata blanca, enmascarada, MUCH</li><li>Hipertensión nocturna</li><li>Episodios hipotensivos (síncope, ancianos)</li></ul></div>
  <div class="col o"><h4>${ico('book')} Investigación / casos seleccionados</h4><ul><li>Carga tensional (ya no recomendada)</li><li>Pico matutino</li><li>SD, wSD y ARV</li><li>AASI y presión de pulso</li><li>Relación valle/pico e índice de suavidad</li><li>Frecuencia cardíaca nocturna</li></ul></div></div>
  ${ref('Mancia G, et al. 2023 ESH Guidelines · Stergiou GS, et al. 2021 ESH practice guidelines · McEvoy JW, et al. 2024 ESC Guidelines')}` });
add({ id: 'lo-nuevo', bg: 'k', title: 'Lo nuevo', html: `${stripe()}<h2 class="h-left light" data-m="h">LO NUEVO EN MAPA (2022–2026)</h2>
  <div class="ev-grid four"><div class="evc"><b class="big">0,50</b><p>Primer umbral de AASI basado en desenlaces (IDACO, 2026).</p></div>
  <div class="evc"><b class="big">SynABPM</b><p>El MAPA entra al estudio del síncope: fenotipo hipotensor y desprescripción.</p></div>
  <div class="evc"><b class="big">SpO₂</b><p>Monitores nocturnos activados por hipoxia para la apnea del sueño.</p></div>
  <div class="evc"><b class="big">Sin brazalete</b><p>Relojes y dispositivos cuffless: aún <b>sin validación suficiente</b> para diagnóstico (ESH).</p></div></div>` });
add({ id: 'resultados', bg: 'y', title: 'Resultados de la audiencia', summary: true, html: `${stripe()}${head('¿Cómo le fue al auditorio?', 'chart')}
  <div class="summary" data-summary>${CASES.map((c) => `<div class="sm" data-case="${c.id}"><span>${c.n}</span><small>${c.tag}</small><i><b></b></i><em>—</em></div>`).join('')}</div>` });
add({ id: 'preguntas', bg: 'w', title: '¿Preguntas?', html: `<img class="flor flor-tl" data-m="flor1" src="${IMG}guayacan.webp" alt=""><img class="flor flor-br" data-m="flor2" src="${IMG}guayacan.webp" alt="">
  ${seal('seal-q')}<h1 class="q-t" data-m="title">¿PREGUNTAS?</h1><p class="q-s">Dr. Kevin Mora · Fellow de Cardiología</p>` });

export const SLIDES = S;
export { CASES, L };

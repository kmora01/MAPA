// MAPA DECODED · casos clínicos simulados (datos generados con semilla fija → siempre iguales)
import { generate, metrics, troughPeak } from './mapa.js';

const at = (h, m = 0) => ((h * 60 + m) - 540 + 1440) % 1440; // hora del reloj → minuto del registro (inicio 09:00)

// ---------- generación de cada registro ----------
const rd = {};
rd.c1 = generate({ seed: 11, day: [139, 86, 78], night: [131, 79, 67],
  stopAt: at(1, 30),
  fail: (t, r) => (t >= at(13) && t < at(15, 20)) || (t < at(22) && r() < 0.16) || (t >= at(22) && r() < 0.2) });
rd.c1 = rd.c1.map((x) => (x.t >= at(1, 30) && x.t < at(6)) ? { ...x, valid: false } : x);

rd.c2 = generate({ seed: 22, day: [128, 92, 80], night: [111, 66, 63], noise: [6, 4] });
rd.c3 = generate({ seed: 55, day: [127, 81, 78], night: [116, 67, 70], noise: [5, 4] });
rd.c4 = generate({ seed: 33, day: [125, 79, 76], night: [107, 64, 62], noise: [6, 4] });
rd.c5 = generate({ seed: 44, day: [144, 89, 74], night: [127, 75, 62], noise: [7, 5] });
rd.c6 = generate({ seed: 66, day: [133, 85, 80], night: [140, 88, 74], noise: [6, 4],
  mods: [(t, v, r) => { if (v.asleep && [at(23, 30), at(1), at(2, 30), at(3, 30), at(4, 30)].includes(t)) { v.sys += 22 + r() * 8; v.dia += 11; v.hr += 9; } return v; }] });
rd.c7 = generate({ seed: 77, day: [115, 65, 72], night: [90, 50, 60], noise: [6, 4],
  mods: [(t, v) => {
    const dips = { [at(10, 40)]: [96, 58], [at(13, 40)]: [86, 50], [at(14)]: [97, 55], [at(15)]: [88, 51], [at(18, 20)]: [99, 57] };
    if (dips[t]) { v.sys = dips[t][0]; v.dia = dips[t][1]; v.hr += 6; } return v; }] });
const effect = (t) => { const ts = (t - at(7) + 1440) % 1440; return ts < 240 ? 32 * Math.sin((ts / 240) * Math.PI / 2) : 32 * Math.exp(-(ts - 240) / 900); };
rd.c8base = generate({ seed: 87, day: [158, 97, 78], night: [146, 88, 66], noise: [6, 4] });
rd.c8 = generate({ seed: 88, day: [158, 97, 78], night: [146, 88, 66], noise: [6, 4], mods: [(t, v) => { const e = effect(t); v.sys -= e; v.dia -= e * 0.6; return v; }] });
rd.c9 = generate({ seed: 99, day: [138, 84, 76], night: [115, 67, 60], noise: [5, 4],
  mods: [(t, v) => { if (t >= at(2) && t < at(4, 30)) { v.sys -= 7; v.dia -= 4; } if (t >= at(6) && t < at(8, 20)) { v.sys += 31; v.dia += 14; v.hr += 10; } return v; }] });
rd.c10 = generate({ seed: 101, day: [123, 75, 74], night: [110, 66, 64], noise: [4, 3],
  mods: [(t, v, r) => { const k = Math.round(t / (v.asleep ? 30 : 20)); const s = k % 2 ? 1 : -1; v.sys += s * (5 + r() * 6); v.dia += s * (3 + r() * 3); return v; }] });
rd.g5 = generate({ seed: 131, day: [129, 89, 80], night: [111, 73, 66], noise: [5, 4] });
rd.cf = generate({ seed: 121, day: [139, 89, 95], night: [121, 74, 79], noise: [6, 4], hrNoise: 5 });
rd.c11 = generate({ seed: 111, day: [151, 67, 70], night: [134, 58, 60], noise: [9, 3.5] });

export const READINGS = rd;
export const M = {};
Object.keys(rd).forEach((k) => { M[k] = metrics(rd[k]); });
export const TP = troughPeak(rd.c8base, rd.c8, at(7));
export { at };

// ---------- casos ----------
// Formato de la charla: el MAPA a mostrar → la encuesta → el concepto → la evidencia → la interpretación correcta
export const CASES = [
  {
    id: 'c1', n: 1, tag: 'El filtro', topic: 'Calidad técnica del registro',
    patient: 'Mujer de 58 años · HTA en tratamiento',
    vignette: 'Trae su MAPA de 24 horas para ajustar los medicamentos. Programado cada 20 minutos de día y cada 30 minutos de noche.',
    question: '¿Cuál es la interpretación de este monitoreo?',
    options: ['Normal', 'Hipertensión nocturna', 'No interpretable', 'No dipper'], correct: 2,
    chart: {}
  },
  {
    id: 'c2', n: 2, tag: 'El umbral', topic: 'Valores de normalidad',
    patient: 'Hombre de 41 años · sin tratamiento',
    vignette: 'PA en consultorio 132/92 mmHg en dos visitas. Ingeniero, trabajo sedentario, IMC 28. Sin daño de órgano blanco conocido.',
    question: '¿Cuál es la interpretación de este monitoreo?',
    options: ['Hipertensión diastólica aislada', 'Hipertensión nocturna', 'Dipper reverso', 'No dipper'], correct: 0,
    chart: {}
  },
  {
    id: 'c3', n: 3, tag: 'El ritmo', topic: 'Patrón circadiano',
    patient: 'Mujer de 49 años · diabetes tipo 2',
    vignette: 'PA en consultorio 128/78 mmHg. Microalbuminuria reciente. Duerme de 22:00 a 06:00 según el diario.',
    question: '¿Cuál es la interpretación de este monitoreo?',
    options: ['Hipertensión diastólica aislada', 'Hipertensión nocturna', 'Dipper reverso', 'No dipper'], correct: 3,
    chart: {}
  },
  {
    id: 'c4', n: 4, tag: 'La bata blanca', topic: 'Fenotipos consultorio vs MAPA',
    patient: 'Mujer de 52 años · sin tratamiento',
    vignette: 'PA en consultorio 158/96, 154/94 y 160/98 mmHg en tres visitas. Ecocardiograma sin hipertrofia, sin albuminuria. "Me pongo nerviosa con el médico".',
    question: '¿Cuál es el diagnóstico?',
    options: ['HTA sostenida: iniciar tratamiento', 'Hipertensión de bata blanca', 'Hipertensión enmascarada', 'No interpretable'], correct: 1,
    chart: {}
  },
  {
    id: 'c5', n: 5, tag: 'El espejismo', topic: 'Hipertensión enmascarada no controlada',
    patient: 'Hombre de 63 años · losartán 50 mg + HCTZ 12,5 mg',
    vignette: 'En consultorio siempre "controlado": 126/78 mmHg. Fumador activo, trabajo con estrés alto. ECG con criterios de hipertrofia ventricular izquierda.',
    question: '¿Cuál es el fenotipo clínico?',
    options: ['Hipertensión controlada', 'Bata blanca no controlada (WUCH)', 'Enmascarada no controlada (MUCH)', 'Seudorresistencia'], correct: 2,
    chart: {}
  },
  {
    id: 'c6', n: 6, tag: 'El peligro nocturno', topic: 'Riser e hipertensión nocturna',
    patient: 'Hombre de 56 años · HTA con 3 fármacos',
    vignette: 'IMC 34, cuello 44 cm, ronquido intenso y somnolencia diurna. Nicturia. Su esposa refiere pausas respiratorias durante la noche.',
    question: '¿Qué causa secundaria debes descartar primero?',
    options: ['Apnea obstructiva del sueño grave', 'Feocromocitoma', 'Hipertiroidismo', 'Estenosis aórtica'], correct: 0,
    chart: {}
  },
  {
    id: 'c7', n: 7, tag: 'El suelo de seguridad', topic: 'Fenotipo hipotensor',
    patient: 'Mujer de 78 años · amlodipino 10 + valsartán 160 + HCTZ 25',
    vignette: 'Dos síncopes en 6 meses: uno de pie en misa y otro después del almuerzo. Ortostatismo negativo en consultorio. PA en consultorio 132/74 mmHg.',
    question: '¿Cuál es la interpretación y la conducta?',
    options: ['Control óptimo: no cambiar nada', 'Susceptibilidad hipotensiva: desprescribir', 'Hipertensión nocturna: añadir dosis nocturna', 'No interpretable: repetir'], correct: 1,
    chart: { marks: [{ t: at(13), label: 'Almuerzo', w: 48 }] }
  },
  {
    id: 'c8', n: 8, tag: 'La dosis', topic: 'Relación valle/pico',
    patient: 'Hombre de 60 años · enalapril 20 mg una vez al día (07:00)',
    vignette: 'Adherencia confirmada por conteo de tabletas. MAPA basal hace 3 meses (sin tratamiento): 154/94 mmHg. Cefalea al despertar.',
    question: '¿Qué explica este comportamiento de la PA con el tratamiento?',
    options: ['Falta de adherencia', 'Cobertura insuficiente (valle/pico < 50 %)', 'Exceso de sal en la cena', 'Hipertensión de bata blanca'], correct: 1,
    chart: { marks: [{ t: at(7), label: 'Dosis', w: 34 }] }
  },
  {
    id: 'c9', n: 9, tag: 'El amanecer', topic: 'Pico matutino (morning surge)',
    patient: 'Hombre de 72 años · HTA, dislipidemia',
    vignette: 'Ataque isquémico transitorio hace 2 semanas a las 07:30, mientras se arreglaba para salir. Despierta a las 06:00.',
    question: '¿Cuál es el hallazgo principal?',
    options: ['Pico matutino exagerado', 'Hipertensión nocturna', 'Patrón no dipper', 'Fenotipo hipotensor'], correct: 0,
    chart: { marks: [{ t: at(6), label: 'Despierta', w: 50 }] }
  },
  {
    id: 'c10', n: 10, tag: 'El caos oculto', topic: 'Variabilidad a corto plazo',
    patient: 'Mujer de 67 años · DM2 de 20 años con neuropatía',
    vignette: 'Mareos frecuentes y "picos" en el tensiómetro de casa. Medias del MAPA en meta. Hipotensión ortostática leve.',
    question: '¿Qué describe mejor este registro?',
    options: ['Artefactos de movimiento: repetir', 'Variabilidad a corto plazo aumentada', 'Dosis insuficiente de antihipertensivos', 'MAPA normal sin hallazgos'], correct: 1,
    chart: {}
  },
  {
    id: 'c11', n: 11, tag: 'El envejecimiento vascular', topic: 'Rigidez arterial (AASI)',
    patient: 'Mujer de 81 años · HTA sistólica aislada',
    vignette: 'PA en consultorio 162/68 mmHg. Al intentar bajar la PAS a 120 mmHg presentó mareo y caídas. Calcificación aórtica en radiografía.',
    question: '¿Qué propiedad hemodinámica está alterada?',
    options: ['Aumento del gasto cardíaco', 'Rigidez arterial (baja distensibilidad aórtica)', 'Aumento de la resistencia arteriolar', 'Hipovolemia relativa'], correct: 1,
    chart: {}
  },
  {
    id: 'g5', n: 3, tag: 'Los 5 grupos', topic: 'Grupos de hipertensión de Aristizábal',
    patient: 'Mujer de 34 años · sin tratamiento',
    vignette: 'Consulta por cefalea ocasional; en el trabajo le han tomado la presión "en el límite". IMC 24, no fuma, sin antecedentes. Examen físico normal.',
    question: '¿A qué grupo de hipertensión pertenece?',
    options: ['Diastólica aislada', 'Sistodiastólica no divergente', 'Sistodiastólica divergente', 'Sistólica aislada'], correct: 0,
    chart: {}
  },
  {
    id: 'cf', n: 3, tag: 'El motor', topic: 'Fenotipos circulatorios',
    patient: 'Hombre de 36 años · sin tratamiento',
    vignette: 'PA en consultorio 144/90 mmHg en dos visitas. Ejecutivo, IMC 26, sin antecedentes. TSH normal. Sin daño de órgano blanco.',
    question: '¿Qué fenotipo circulatorio sugiere este MAPA?',
    options: ['Cardiogénico', 'Vasorresistivo', 'Mixto', 'Rigidez arterial'], correct: 0,
    chart: { hr: true }
  }
];
CASES.forEach((c, i) => { c.n = i + 1; c.data = rd[c.id]; c.m = M[c.id]; });

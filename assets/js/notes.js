// MAPA DECODED · notas del presentador (modo teleprompter)
// t = minutos previstos para la diapositiva (la charla completa suma ~60 min, sin contar las preguntas).
// Los párrafos que empiezan con "»" son acciones (no se leen en voz alta).
export const NOTES = {
  inicio: { t: 0.25, p: [
    '» Diapositiva de espera mientras entra la gente. Revisa el micrófono (🎙) y que el contador EN VIVO suba.',
  ] },
  bienvenidos: { t: 0.5, p: [
    'Buenas noches a todos y bienvenidos. Gracias por acompañarnos, tanto a quienes están en el auditorio como a quienes nos siguen desde el celular.',
    'En un minuto empezamos. Si todavía no te registraste, ten el celular a mano: hoy vas a votar en doce casos reales de MAPA.',
  ] },
  ockham: { t: 0.75, p: [
    'Quiero empezar con una idea que todos aprendimos en la facultad: la navaja de Ockham. La explicación más simple suele ser la correcta; busquemos un solo diagnóstico que explique todos los síntomas.',
    'Funciona muy bien en el paciente joven. Pero esta noche les propongo que, en el paciente real de nuestra consulta, la navaja de Ockham ha muerto.',
  ] },
  saint: { t: 0.75, p: [
    'La respuesta a Ockham es el dictum de Saint: es más probable que un paciente tenga varias enfermedades comunes a que tenga una sola enfermedad rara.',
    'Y esto no es una opinión: es matemática pura. Déjenme mostrárselo en un minuto.',
  ] },
  'matematicas-1': { t: 0.75, p: [
    'La probabilidad de tener A y B a la vez es la probabilidad de A multiplicada por la probabilidad de B dado A.',
    'Parece una fórmula de colegio, pero es la base de todo lo que vamos a hacer hoy: pensar en probabilidades y no en certezas.',
  ] },
  'matematicas-2': { t: 0.75, p: [
    'Imaginen a este paciente: hombre de 74 años, disnea progresiva, edema, parestesias en las piernas y proteinuria de 1,2 gramos al día.',
    'Muchos pensaríamos en la cebra: amiloidosis, una sola enfermedad que lo explica todo. Pero su prevalencia es de 3 por cada 100.000: 0,003 %.',
  ] },
  'matematicas-3': { t: 1, p: [
    'Ahora miremos los caballos: falla cardíaca, con una prevalencia cercana al 10 %, y diabetes mellitus, cerca del 15 %.',
    'Tener las dos a la vez da 0,3 %: 300 de cada 100.000. Los caballos son cien veces más probables que la cebra.',
    'Eso no significa que la cebra no exista; significa que primero debemos pensar en lo frecuente.',
  ] },
  multimorbilidad: { t: 0.75, p: [
    'Y lo frecuente es la multimorbilidad. Entre los 65 y 74 años, el 62 % tiene dos o más condiciones crónicas; después de los 85 años, más del 80 %.',
    'Nuestros pacientes con hipertensión casi nunca tienen solo hipertensión.',
  ] },
  'error-total': { t: 0.5, p: [
    'Y aquí está la clave de esta noche: el error total es la tasa de error multiplicada por la prevalencia de la enfermedad.',
    'Un error pequeño en una enfermedad muy frecuente, como la hipertensión, se convierte en millones de pacientes mal clasificados.',
  ] },
  'consultorio-1': { t: 0.5, p: [
    'Cuando dependemos solo de la presión del consultorio en lugar del MAPA de 24 horas, cerca de 1 de cada 3 pacientes queda mal clasificado.',
  ] },
  'consultorio-2': { t: 1, p: [
    'Con el MAPA como referencia, una sola visita de consultorio tiene una sensibilidad de apenas 60 %: dejamos sin detectar entre 30 y 40 % de los verdaderos hipertensos.',
    'Y si repetimos visitas, la especificidad cae por la reacción de bata blanca. El valor predictivo positivo ronda el 50 al 65 %: casi la mitad de quienes tienen la presión alta en el consultorio no son hipertensos en el MAPA.',
    'Por eso esta charla se llama así.',
  ] },
  portada: { t: 0.5, p: [
    'Monitoreo ambulatorio de la presión arterial: MAPA decodificado. Soy Kevin Mora, internista y cardiólogo, y esta noche vamos a aprender a leer un MAPA como lo hace un detective.',
  ] },
  unete: { t: 1, p: [
    'Antes de empezar, saquen el celular. Escaneen el código o entren al enlace, regístrense con un usuario o con Google, y quédense en la página.',
    'La presentación se mueve sola en su pantalla. Cuando llegue un caso tendrán 60 segundos para votar, una sola vez. Los resultados aparecen en vivo, de forma anónima.',
    '» Espera unos segundos a que suba el contador de conectados antes de avanzar.',
  ] },

  // ---------- Caso 1 ----------
  'caso-1': { t: 1.5, p: [
    'Primer caso. Mujer de 58 años, hipertensa en tratamiento, que trae su MAPA para ajustar medicamentos. Programado cada 20 minutos de día y cada 30 de noche.',
    'Miren la tabla: 24 horas 138/84 y un sueño de 135/80. ¿Cuál es la interpretación?',
    '» Se abre la votación (60 s). Mientras votan: "Fíjense en todos los números de la tabla, no solo en las medias". Usa ❚❚ Pausa o +10 s si hace falta. Luego ★ Revelar.',
  ] },
  'criterios-tecnicos': { t: 0.75, p: [
    'Antes de interpretar cualquier MAPA hay que pasar un filtro: ¿es válido?',
    'Necesitamos al menos el 70 % de las mediciones programadas, con un mínimo de 20 válidas en vigilia y 7 en sueño.',
    'Y lo invalidan tres cosas: que falten datos en más de dos horas consecutivas, que el sueño haya durado menos de 6 o más de 12 horas, o que las mediciones se tomaran durante ejercicio, conducción o estrés inusual.',
  ] },
  'evidencia-calidad': { t: 0.75, p: [
    '¿De dónde sale ese 70 %? Seamos honestos: es un consenso de expertos de la ESH, no viene de un ensayo clínico.',
    'Las 20 lecturas de día y 7 de noche buscan que las medias sean representativas; con menos lecturas nocturnas, el patrón de descenso se clasifica mal.',
    'Y si queremos medir variabilidad, necesitamos unas 48 lecturas en 24 horas.',
  ] },
  'interpretacion-1': { t: 0.75, p: [
    'La respuesta correcta es C: no interpretable. Solo el 48 % de las lecturas fueron válidas, 6 en sueño y hubo un hueco de 8 horas.',
    'Las medias "sugieren" hipertensión nocturna, pero con tan pocas lecturas no podemos concluir nada.',
    'Conducta: repetir el MAPA, revisar el brazalete y explicarle a la paciente que no se lo retire en la noche. Primer mensaje: antes de leer, filtra.',
  ] },

  // ---------- Caso 2 ----------
  'caso-2': { t: 1.5, p: [
    'Caso 2. Hombre de 41 años, sin tratamiento, con 132/92 en el consultorio en dos visitas. Ingeniero, sedentario, IMC de 28.',
    'El registro es perfecto: 100 % de lecturas válidas. Vigilia 129/91, sueño 114/69. ¿Cuál es la interpretación?',
    '» Votación de 60 s. Pista mientras votan: "Comparen cada media con su umbral, la sistólica y la diastólica por separado".',
  ] },
  umbrales: { t: 0.75, p: [
    'Para interpretar necesitamos los umbrales. Con la guía europea: 24 horas 130/80, vigilia 135/85 y sueño 120/70.',
    'Las guías estadounidenses son 5 mmHg más estrictas: 125/75, 130/80 y 110/65.',
    'Y basta con que la sistólica o la diastólica superen el umbral. Esto será importante al final de la charla.',
  ] },
  idaco: { t: 0.75, p: [
    '¿De dónde salen esos números? Del consorcio IDACO: 5.682 personas de Dinamarca, Bélgica, Japón y Suecia, seguidas casi 10 años, con 814 eventos cardiovasculares.',
    'Buscaron qué presión ambulatoria da el mismo riesgo a 10 años que la presión de consultorio. Redondeando: 130/80 en 24 horas, 140/85 en vigilia y 120/70 en sueño. Son umbrales basados en desenlaces.',
  ] },
  'interpretacion-2': { t: 0.75, p: [
    'Respuesta correcta: A, hipertensión diastólica aislada. La sistólica diurna de 129 es normal, pero la diastólica de 91 supera los 85.',
    'Es más frecuente en jóvenes con sobrepeso y vida sedentaria, refleja aumento de la resistencia periférica y predice hipertensión sistodiastólica.',
    'Conducta: estilo de vida y tratamiento según el riesgo. Su sueño está en metas y conserva el patrón dipper.',
  ] },

  // ---------- Caso 3 ----------
  'caso-3': { t: 1.5, p: [
    'Caso 3. Mujer de 49 años con diabetes tipo 2, 128/78 en el consultorio y microalbuminuria reciente. Duerme de 10 de la noche a 6 de la mañana.',
    'Las medias parecen tranquilas: vigilia 128/80, sueño 118/68. ¿Cuál es la interpretación?',
    '» Votación de 60 s. Pista: "Calculen cuánto baja la sistólica de noche".',
  ] },
  'patrones-circadianos': { t: 0.75, p: [
    'Normalmente la presión baja de noche. El descenso se calcula con la sistólica: vigilia menos sueño, dividido por vigilia.',
    'Entre 10 y 20 % es dipper, lo normal. Más de 20 % es dipper extremo. Entre 0 y 10 % es no dipper. Y si la presión sube de noche, es riser o dipper reverso.',
    'Los periodos se definen con el diario del paciente, no con horarios fijos.',
  ] },
  'carga-tensional': { t: 0.75, p: [
    'Seguramente han visto informes con la carga tensional: el porcentaje de lecturas elevadas. Normal por debajo de 15 a 20 %, alta por encima de 40 %.',
    'Pero ojo: la ESH 2021 ya no recomienda usarla para el diagnóstico, porque no añade pronóstico a las medias. Si la ven en un informe, léanla como contexto.',
  ] },
  'evidencia-descenso': { t: 0.75, p: [
    '¿Importa el patrón? El metaanálisis ABC-H, con 17.312 hipertensos de tres continentes, dice que sí.',
    'Ajustado por la sistólica de 24 horas, el no dipper tiene 27 % más eventos y el riser entre 57 y 89 % más. El patrón añade pronóstico más allá de la media.',
  ] },
  'interpretacion-3': { t: 0.75, p: [
    'Respuesta correcta: D, no dipper. Las medias están en metas, pero la sistólica baja solo 7,9 % de noche: es un no dipper normotenso.',
    'En diabetes, este patrón puede anticipar neuropatía autonómica y nefropatía, y esta paciente ya tiene microalbuminuria.',
    'Conducta: confirmar con un segundo MAPA, porque la reproducibilidad del patrón es moderada, proteger el riñón y vigilar la albuminuria.',
  ] },

  // ---------- Caso 4 ----------
  'caso-4': { t: 1.5, p: [
    'Caso 4. Mujer de 52 años sin tratamiento, con 158/96, 154/94 y 160/98 en tres visitas. Ecocardiograma sin hipertrofia, sin albuminuria. Nos dice: "me pongo nerviosa con el médico".',
    'Su MAPA de 24 horas: 121/75. ¿Cuál es el diagnóstico?',
    '» Votación de 60 s.',
  ] },
  fenotipos: { t: 0.75, p: [
    'Al cruzar consultorio y MAPA salen cuatro fenotipos. Normotensión y sostenida cuando ambos coinciden.',
    'Bata blanca: consultorio alto y MAPA normal, entre 10 y 30 % de quienes tienen la presión alta en el consultorio. Enmascarada: lo contrario, 10 a 15 % de la población.',
    'Y no confundan efecto de bata blanca, que es la diferencia en cualquier paciente, con hipertensión de bata blanca, que es un diagnóstico.',
  ] },
  'evidencia-bata-blanca': { t: 0.75, p: [
    '¿Es benigna la bata blanca? Un metaanálisis con más de 64.000 personas dice que no del todo.',
    'Sin tratamiento, duplica la mortalidad cardiovascular y aumenta 36 % los eventos frente a la normotensión.',
    'Pero en pacientes tratados, el efecto de bata blanca no se asoció a más eventos: no intensifiquen el tratamiento por la cifra del consultorio.',
  ] },
  'interpretacion-4': { t: 0.75, p: [
    'Respuesta correcta: B, hipertensión de bata blanca. Consultorio cerca de 157/96 con un MAPA de 121/75.',
    'Sin daño de órgano blanco ni riesgo alto, iniciar fármacos no ha demostrado beneficio.',
    'Conducta: estilo de vida y seguimiento anual con MAPA o automonitoreo, por el riesgo de progresar.',
  ] },

  // ---------- Caso 5 ----------
  'caso-5': { t: 1.5, p: [
    'Caso 5, el espejo del anterior. Hombre de 63 años con losartán e hidroclorotiazida, siempre "controlado" en el consultorio: 126/78. Fumador, con estrés laboral alto y criterios de hipertrofia en el electrocardiograma.',
    'Su MAPA: 141/86 en 24 horas. ¿Cuál es el fenotipo clínico?',
    '» Votación de 60 s.',
  ] },
  'fenotipos-tratados': { t: 0.75, p: [
    'En el paciente tratado los fenotipos cambian de nombre: controlado, bata blanca no controlada o WUCH, no controlada sostenida o SUCH, y enmascarada no controlada o MUCH.',
    'El MUCH se asocia a tabaquismo, estrés laboral, diabetes, enfermedad renal y apnea del sueño. El consultorio tranquiliza al clínico: es un falso control.',
  ] },
  'evidencia-banegas': { t: 0.75, p: [
    'El registro español de MAPA, con 62.788 hipertensos tratados, lo demostró: de los 14.840 controlados en el consultorio, el 31 % no estaba controlado en 24 horas.',
    'Uno de cada tres. Y la causa más común fue la presión nocturna.',
  ] },
  'interpretacion-5': { t: 0.75, p: [
    'Respuesta correcta: C, hipertensión enmascarada no controlada. 126/78 en el consultorio y 141/86 en 24 horas.',
    'La hipertrofia en el electrocardiograma delata la carga real de presión que el consultorio no ve.',
    'Conducta: intensificar guiados por MAPA o automonitoreo, dejar de fumar y buscar apnea del sueño.',
  ] },

  // ---------- Caso 6 ----------
  'caso-6': { t: 1.5, p: [
    'Caso 6. Hombre de 56 años con tres antihipertensivos. IMC de 34, cuello de 44 cm, ronquido intenso, somnolencia diurna y nicturia. Su esposa dice que deja de respirar de noche.',
    'Miren el sueño: 149/92, más alto que la vigilia. ¿Qué causa secundaria debes descartar primero?',
    '» Votación de 60 s.',
  ] },
  'hipertension-nocturna': { t: 0.75, p: [
    'La noche manda. Hay hipertensión nocturna cuando la media de sueño es de 120/70 o más.',
    'El riser es el extremo: la presión sube de noche por pérdida del retiro simpático o por hipervolemia. Hay que buscar apnea, enfermedad renal, disautonomía, falla cardíaca o exceso de sal.',
    'En la apnea vemos picos en serrucho: cada hipoxia dispara un pico de sistólica, en promedio unos 25 mmHg por encima de la media nocturna.',
  ] },
  'evidencia-noche': { t: 0.75, p: [
    'IDACO, con 7.458 personas, mostró que la presión nocturna predice mortalidad y eventos independientemente de la diurna.',
    'En ABC-H el riser tuvo el mayor riesgo de todos. Por eso la ESH 2023 pide reportar siempre la presión nocturna y el patrón de descenso.',
  ] },
  'interpretacion-6': { t: 0.75, p: [
    'Respuesta correcta: A, apnea obstructiva del sueño grave. Sueño de 149/92, 11,6 % por encima de la vigilia: riser con picos en serrucho. Fenotipo más clínica igual a apnea hasta demostrar lo contrario.',
    'Conducta: polisomnografía, CPAP, control de volumen con diurético y menos sal, y un nuevo MAPA.',
  ] },

  // ---------- Caso 7 ----------
  'caso-7': { t: 1.5, p: [
    'Caso 7. Mujer de 78 años con amlodipino, valsartán e hidroclorotiazida. Dos síncopes en seis meses: uno de pie en misa y otro después del almuerzo. Ortostatismo negativo y 132/74 en el consultorio.',
    'Las medias del MAPA parecen perfectas: 107/61. ¿Cuál es la interpretación y la conducta?',
    '» Votación de 60 s. Pista: "Busquen las lecturas más bajas del día".',
  ] },
  'fenotipo-hipotensor': { t: 0.75, p: [
    'Siempre buscamos la presión alta, pero el MAPA también sirve para encontrar la baja.',
    'Susceptibilidad hipotensiva probable: al menos una sistólica diurna por debajo de 90, con especificidad superior al 90 %. Posible: dos o más lecturas bajas entre las 10 de la mañana y las 10 de la noche.',
    'Recuerden la curva en J: el miocardio se perfunde en diástole, y en el anciano la autorregulación cerebral está desplazada. El resultado: mareo, caídas y síncope.',
  ] },
  'evidencia-synabpm': { t: 0.75, p: [
    'El estudio SynABPM 1 comparó 158 pacientes con síncope reflejo frente a 329 controles con presión similar.',
    'Una sola sistólica diurna baja multiplicó por 4,6 la probabilidad de síncope. Las caídas nocturnas aportaron poco; las diurnas discriminan.',
    'La conducta propuesta fue desprescribir guiados por MAPA.',
  ] },
  'interpretacion-7': { t: 0.75, p: [
    'Respuesta correcta: B, susceptibilidad hipotensiva: desprescribir. Medias perfectas, pero hay caídas diurnas, y la diastólica nocturna está en 50 a 55 mmHg.',
    'En una mujer de 78 años con síncopes, eso es riesgo de hipoperfusión coronaria y cerebral.',
    'Conducta: retirar la tiazida, reducir el amlodipino y repetir el MAPA. No añadir fármacos.',
  ] },

  // ---------- Caso 8 ----------
  'caso-8': { t: 1.5, p: [
    'Caso 8. Hombre de 60 años con enalapril 20 mg una vez al día, a las 7 de la mañana, con adherencia confirmada por conteo de tabletas. Hace tres meses, sin tratamiento, tenía 154/94. Ahora tiene cefalea al despertar.',
    'Miren la curva frente al MAPA basal. ¿Qué explica este comportamiento?',
    '» Votación de 60 s.',
  ] },
  'valle-pico': { t: 0.75, p: [
    'La relación valle/pico compara la reducción de presión justo antes de la siguiente dosis con la reducción máxima.',
    'Para un fármaco de una toma diaria, la FDA pide al menos 50 %. Si no, el efecto se agota antes de la siguiente dosis: el valle descubierto, que suele coincidir con el despertar.',
    'El índice de suavidad es la media de las reducciones horarias dividida por su desviación estándar: cuanto más alto, más homogéneo el control.',
  ] },
  'evidencia-suavidad': { t: 0.75, p: [
    'En 174 hipertensos con hipertrofia tratados durante un año, el índice de suavidad se correlacionó con la regresión de la hipertrofia. El valle/pico no.',
    'Un control homogéneo en las 24 horas importa más que el número aislado.',
  ] },
  'interpretacion-8': { t: 0.75, p: [
    'Respuesta correcta: B, cobertura insuficiente. El enalapril baja 36 mmHg en el pico pero solo 11 en el valle: una relación de 30 %.',
    'La adherencia está confirmada: no es el paciente, es la farmacodinamia de una molécula de vida media corta.',
    'Conducta: fraccionar cada 12 horas o cambiar a una molécula de acción prolongada antes de sumar fármacos.',
  ] },

  // ---------- Caso 9 ----------
  'caso-9': { t: 1.5, p: [
    'Caso 9. Hombre de 72 años con hipertensión y dislipidemia. Tuvo un ataque isquémico transitorio hace dos semanas, a las 7:30 de la mañana, mientras se arreglaba para salir. Despierta a las 6.',
    '¿Cuál es el hallazgo principal de su MAPA?',
    '» Votación de 60 s. Pista: "Miren la hora del evento en la curva".',
  ] },
  'pico-matutino': { t: 0.75, p: [
    'El pico matutino se puede medir de dos formas. El sleep-trough surge va desde la hora más baja del sueño hasta las dos horas después de despertar. El prewaking surge compara las dos horas antes y después de despertar.',
    'Pero tiene límites: reproducibilidad pobre, definiciones distintas y ningún ensayo que lo trate específicamente. La ESH no lo recomienda de rutina.',
  ] },
  'evidencia-surge': { t: 0.75, p: [
    'Kario, en 519 hipertensos japoneses mayores, encontró casi tres veces más ictus en el decil superior del pico, con 55 mmHg, independientemente de la presión de 24 horas.',
    'En IDACO, un pico de 37 mmHg o más se asoció a 32 % más mortalidad total.',
  ] },
  'interpretacion-9': { t: 0.75, p: [
    'Respuesta correcta: A, pico matutino exagerado. Subió 55 mmHg desde el nadir hasta la mañana, y coincide con la hora del AIT. La mañana concentra ictus, infarto y muerte súbita.',
    'Conducta: cobertura de 24 horas con fármacos de acción prolongada y control global. El pico por sí solo todavía no es un objetivo terapéutico validado.',
  ] },

  // ---------- Caso 10 ----------
  'caso-10': { t: 1.5, p: [
    'Caso 10. Mujer de 67 años con 20 años de diabetes y neuropatía. Mareos frecuentes y "picos" en el tensiómetro de casa. Las medias del MAPA están en meta y tiene hipotensión ortostática leve.',
    'Miren la curva más que las medias. ¿Qué describe mejor este registro?',
    '» Votación de 60 s.',
  ] },
  variabilidad: { t: 0.75, p: [
    'Hay tres formas de medir la variabilidad a corto plazo. La desviación estándar, que está contaminada por el descenso nocturno.',
    'La desviación estándar ponderada, que promedia día y noche según su duración.',
    'Y el ARV, el promedio de los saltos entre lecturas consecutivas: respeta el orden temporal y es la más reproducible. No hay punto de corte validado; a mayor ARV, mayor riesgo.',
  ] },
  'evidencia-arv': { t: 0.75, p: [
    'En IDACO, con casi 9.000 personas, el ARV predijo mortalidad total y cardiovascular, pero añadió menos del 1 % a la predicción de la media de 24 horas.',
    'Y se necesitan unas 48 lecturas para estimarlo bien. La ESH lo deja para investigación, no para decisiones de rutina.',
  ] },
  'interpretacion-10': { t: 0.75, p: [
    'Respuesta correcta: B, variabilidad a corto plazo aumentada. Medias de 120/73 con un ARV de 15,8 mmHg: saltos grandes entre lecturas.',
    'En la neuropatía autonómica diabética sugiere disfunción barorrefleja: hay que buscar hipotensión ortostática y posprandial.',
    'Conducta: revisar el diario por artefactos, tratar la media y evitar fármacos que empeoren la ortostasis.',
  ] },

  // ---------- Caso 11 ----------
  'caso-11': { t: 1.5, p: [
    'Caso 11. Mujer de 81 años con hipertensión sistólica aislada, 162/68 en el consultorio. Cuando intentaron bajarle la sistólica a 120 tuvo mareo y caídas. Tiene calcificación aórtica en la radiografía.',
    'Su presión de pulso de 24 horas es de 80 mmHg. ¿Qué propiedad hemodinámica está alterada?',
    '» Votación de 60 s.',
  ] },
  aasi: { t: 0.75, p: [
    'El índice de rigidez arterial ambulatoria, AASI, es 1 menos la pendiente de la regresión de la diastólica sobre la sistólica.',
    'En una arteria distensible, la diastólica acompaña a la sistólica y el AASI se acerca a 0. En una arteria rígida, la sistólica sube y la diastólica no: AASI alto.',
  ] },
  'evidencia-aasi': { t: 0.75, p: [
    'Este año, 2026, se publicó el primer umbral basado en desenlaces: 12.558 personas de 14 cohortes seguidas casi 11 años.',
    'Un AASI de 0,50 o más se asoció a 13 % más eventos cardiovasculares y 14 % más mortalidad, un riesgo equivalente a una sistólica de consultorio de 140.',
  ] },
  'interpretacion-11': { t: 0.75, p: [
    'Respuesta correcta: B, rigidez arterial. Sistólica alta, diastólica baja y un AASI de 0,84: pérdida de capacitancia aórtica, no exceso de gasto ni de resistencia.',
    'Por eso, bajar la sistólica a 120 arrastra la diastólica por debajo de 60.',
    'Conducta: metas individualizadas y descensos graduales. Calcioantagonistas y tiazidas funcionan bien en la sistólica aislada.',
  ] },

  // ---------- Caso 12 · Aristizábal ----------
  'caso-12': { t: 1.5, p: [
    'Último caso, y es colombiano. Mujer de 34 años sin tratamiento, con cefalea ocasional y presiones "en el límite" en el trabajo. IMC de 24, no fuma, examen normal.',
    'MAPA de 24 horas: 125/85, presión de pulso de 40 y frecuencia cardíaca de 77. ¿A qué grupo de hipertensión pertenece?',
    '» Votación de 60 s. Revela la respuesta y pasa a la portadilla del Dr. Aristizábal.',
  ] },
  aristizabal: { t: 0.5, p: [
    'Para responder bien este caso quiero presentarles el trabajo del Dr. Dagnovar Aristizábal, hecho en Colombia, en SICOR, Medellín.',
    'Su idea es sencilla y poderosa: el MAPA no solo dice cuánta presión hay. Con la sistólica, la diastólica, la presión de pulso y la frecuencia cardíaca también sugiere por qué. Vamos a ver los 5 grupos y los 4 fenotipos circulatorios.',
  ] },
  'cinco-grupos': { t: 1, p: [
    'Con las medias de 24 horas se forman 5 grupos. Normotensión: menos de 130/80.',
    'Diastólica aislada: diastólica de 80 o más con sistólica menor de 130; son jóvenes con gasto cardíaco alto y arterias distensibles.',
    'Sistodiastólica no divergente, con presión de pulso menor de 50: predomina la resistencia periférica. Sistodiastólica divergente, con presión de pulso de 50 o más: resistencia más alta y menor distensibilidad.',
    'Y sistólica aislada: la distensibilidad más baja, en personas mayores. La presión de pulso de 50 mmHg es la que separa los grupos divergentes.',
  ] },
  'evidencia-cinco-grupos': { t: 0.75, p: [
    'Lo validó en 7.473 adultos sin tratamiento, estimando gasto, distensibilidad y resistencia con un modelo de Windkessel.',
    'El dato que más sorprende: la diastólica aislada es el grupo más frecuente, con 28 %, por encima de la sistodiastólica. La sistólica aislada fue apenas 2,7 %, porque eran pacientes sin tratamiento y relativamente jóvenes.',
  ] },
  'fenotipos-circulatorios': { t: 1.25, p: [
    'En 2026 dio un paso más: con casi 30.000 MAPA agrupó a los pacientes por frecuencia cardíaca, diastólica y presión de pulso, y los validó con ecocardiografía. Salen 4 fenotipos circulatorios.',
    'C1, cardiogénico, un tercio de los pacientes: gasto y frecuencia altos, arterias normales. Encaja con un betabloqueador.',
    'C2, vasorresistivo: diastólica alta con frecuencia baja. IECA, ARA II o calcioantagonista.',
    'C3, mixto: frecuencia y diastólica altas a la vez; suele necesitar combinación.',
    'Y C4, rigidez arterial: presión de pulso muy alta y diastólica baja; calcioantagonista, IECA o ARA II, o tiazida.',
    'Una aclaración honesta: el tratamiento por fenotipo es una propuesta fisiológica; todavía no tiene ensayos clínicos que lo validen.',
  ] },
  'interpretacion-12': { t: 0.75, p: [
    'Respuesta correcta: A, diastólica aislada. Diastólica de 85 con sistólica de 125 y presión de pulso de 40.',
    'Es el grupo más frecuente: mujer joven, gasto cardíaco alto y arterias distensibles.',
    'No es una "hipertensión leve" para ignorar: confirmen el diagnóstico, apliquen cambios en el estilo de vida y vigilen la progresión a la forma sistodiastólica.',
  ] },

  // ---------- Cierre ----------
  mensajes: { t: 1.5, p: [
    'Me quedo con siete mensajes para llevar a la consulta mañana.',
    'Uno: primero la calidad. Dos: lean tres medias, 24 horas, vigilia y sueño, cada una con su umbral. Tres: la noche predice más que el día; miren el descenso.',
    'Cuatro: el consultorio engaña a uno de cada tres, con bata blanca o enmascarada. Cinco: busquen la hipotensión diurna antes de añadir fármacos.',
    'Seis: la frecuencia cardíaca, la diastólica y la presión de pulso revelan el fenotipo circulatorio. Y siete: pico matutino, ARV y AASI son contexto, todavía no son metas.',
  ] },
  futuro: { t: 1.5, p: [
    '¿Qué nos espera? Les dejo un dato colombiano: el registro GLADIATOR, de la Fundación Valle del Lili, con 10.713 MAPA.',
    'Leyeron las mismas MAPA con las dos guías. La prevalencia de hipertensión pasó de 57 % con la europea a 83 % con la estadounidense: uno de cada cuatro pacientes cambia de etiqueta.',
    'Y el control fue de 59 % frente a 15 %: 43 puntos de diferencia. El umbral que elijamos define quién está "controlado".',
    'El futuro va por tratar guiados por MAPA, elegir el fármaco según la hemodinámica y, quizás, medir sin brazalete, aunque eso todavía no está validado.',
  ] },
  resultados: { t: 0.75, p: [
    'Veamos cómo nos fue como auditorio en los doce casos.',
    '» Comenta el caso con más aciertos y el que más costó. Agradece la participación.',
  ] },
  preguntas: { t: 0.5, p: [
    'Muchas gracias por su atención y por participar. Abrimos el espacio de preguntas.',
    '» Tiempo de preguntas aparte (no está incluido en los 60 minutos).',
  ] },
  proximamente: { t: 0.25, p: [
    'Y antes de despedirme, les dejo la invitación a la próxima charla: hipertensión arterial resistente decodificada. ¿Qué hacer cuando no tenemos toda la data que quisiéramos? Los espero. Buenas noches.',
  ] },
};

// Párrafos de ampliación: se leen después de los anteriores si el ritmo lo permite.
const MAS = {
  ockham: ['Guillermo de Ockham era un fraile franciscano del siglo XIV. Su principio sirvió durante siglos para enseñar a no complicar el diagnóstico. El problema es que nuestros pacientes envejecieron.'],
  'matematicas-3': ['Pónganlo en términos de consulta: por cada paciente con amiloidosis que vean con este cuadro, verán cien con falla cardíaca y diabetes. Pensar en caballos no es pensar simple; es pensar con probabilidad.'],
  'error-total': ['La hipertensión afecta a uno de cada tres adultos. Si la herramienta con la que la diagnosticamos se equivoca en un tercio de los casos, el error total es enorme. Esa herramienta es el tensiómetro del consultorio.'],
  'consultorio-2': ['No es culpa del médico ni del paciente: una sola medición en un momento de estrés no representa las 24 horas. El MAPA mide unas 60 a 70 veces, de día, de noche, en la casa y en el trabajo.'],
  portada: ['El formato es sencillo: cada caso empieza con un MAPA real simulado, ustedes votan, y luego vemos el concepto, la evidencia y la interpretación correcta. Equivocarse está permitido; es la mejor forma de aprender.'],
  'criterios-tecnicos': ['Un consejo práctico: antes de mirar las medias, miren siempre la primera fila del informe, la de lecturas válidas. Toma cinco segundos y evita la mitad de los errores.', 'Y revisen el diario: la hora en que el paciente se acostó y se levantó define qué es vigilia y qué es sueño.'],
  'interpretacion-1': ['Fíjense en la trampa: el informe automático del equipo habría dicho "hipertensión nocturna" y el paciente habría salido con un fármaco más. La máquina calcula medias; el médico decide si esas medias valen.'],
  umbrales: ['Noten que el umbral del MAPA de 24 horas, 130/80, es más bajo que el del consultorio, 140/90. La presión ambulatoria es en promedio menor, porque no tiene la reacción de alerta del consultorio.'],
  idaco: ['Este es un buen ejemplo de cómo se construye un umbral: no se escoge por consenso, se busca el valor que predice el mismo riesgo. Por eso confiamos más en estos números que en el 70 % de calidad.'],
  'interpretacion-2': ['Muchos informes ponen solo la sistólica en negrilla. Si solo miran la sistólica, este paciente es normal. La diastólica también cuenta, sobre todo en menores de 50 años.'],
  'patrones-circadianos': ['Ejemplo rápido: vigilia 130 y sueño 117. La diferencia es 13; 13 dividido por 130 es 10 %. Ese paciente está justo en el límite entre dipper y no dipper.'],
  'evidencia-descenso': ['Un detalle interesante: en el dipper extremo el riesgo depende del tratamiento. En no tratados el riesgo casi se duplica, probablemente porque la presión de vigilia es muy alta.'],
  'interpretacion-3': ['La reproducibilidad del patrón ronda el 60 a 70 %: uno de cada tres pacientes cambia de categoría si repetimos el MAPA. Por eso, ante una decisión importante, confirmen.'],
  fenotipos: ['En la práctica: si el paciente tiene presión alta en el consultorio pero no tiene daño de órgano blanco, piensen en bata blanca. Si tiene daño de órgano blanco con presión normal en el consultorio, piensen en enmascarada.'],
  'interpretacion-4': ['Lo que no debemos hacer es etiquetarla de por vida como hipertensa ni darle el alta. La bata blanca es un estado de transición: hay que seguirla.'],
  'fenotipos-tratados': ['Piensen en cuántos de sus pacientes controlados en el consultorio llevan años con la misma fórmula. Uno de cada tres podría no estar controlado.'],
  'evidencia-banegas': ['Una aclaración importante: hay un artículo posterior del mismo grupo en el New England que fue retractado. El dato que les muestro es el del European Heart Journal de 2014, que sigue vigente.'],
  'interpretacion-5': ['Este es el paciente que más daño sufre por confiar en el consultorio: tiene la presión alta 24 horas al día y nadie lo trata porque "está controlado".'],
  'hipertension-nocturna': ['La nicturia es una pista que se nos escapa: la apnea aumenta el péptido natriurético y el paciente orina de noche. Pregúntenla siempre.'],
  'interpretacion-6': ['Un MAPA así es casi una polisomnografía de pobre: la forma de la curva nocturna ya nos dice qué buscar.'],
  'fenotipo-hipotensor': ['La pregunta que debemos hacernos al leer cualquier MAPA de un anciano no es solo "¿está controlado?", sino también "¿está sobretratado?".'],
  'interpretacion-7': ['Este caso es el más importante de la noche para la consulta de medicina interna: desprescribir también es tratar. Y el MAPA es la herramienta que nos da permiso para hacerlo con seguridad.'],
  'valle-pico': ['En la práctica no necesitan calcularlo: si el paciente está bien al mediodía y mal al despertar, piensen en un valle descubierto.'],
  'interpretacion-8': ['El enalapril tiene una vida media funcional cercana a 11 horas; una dosis diaria no cubre la madrugada. La cefalea al despertar era la pista clínica.'],
  'pico-matutino': ['La mañana es el momento de mayor activación simpática, del sistema renina-angiotensina y de agregación plaquetaria. Por eso los eventos se concentran entre las 6 y las 12.'],
  'interpretacion-9': ['Un error frecuente es pasar todos los fármacos a la noche. Lo que hay que buscar es cobertura de 24 horas; el estudio TIME no mostró beneficio de cambiar la hora de la toma.'],
  variabilidad: ['Piensen en dos pacientes con la misma media de 120: uno se mueve entre 110 y 130, el otro entre 80 y 160. La media es igual, pero sus arterias no viven lo mismo.'],
  'interpretacion-10': ['Antes de diagnosticar variabilidad aumentada, descarten artefactos: un brazalete flojo o el movimiento del brazo producen saltos parecidos.'],
  aasi: ['No necesitan calcularlo a mano: varios programas de MAPA ya lo reportan. Lo importante es saber que existe y qué significa.'],
  'interpretacion-11': ['En esta paciente, la meta no es un número, es la persona: una sistólica de 140 sin caídas es mejor que 120 con fracturas de cadera.'],
  'cinco-grupos': ['Fíjense en algo bonito: con cuatro números del informe que ya tenemos, sin ecocardiograma, podemos acercarnos a la hemodinámica del paciente.'],
  'fenotipos-circulatorios': ['Cómo usarlo mañana: si un hipertenso tiene frecuencia cardíaca alta y presión de pulso normal, piensen en el componente cardiogénico. Si la diastólica está alta con frecuencia baja, piensen en resistencia vascular. Si la presión de pulso es muy alta, piensen en rigidez.'],
  'interpretacion-12': ['Y cierro los casos con una idea: el MAPA no es un número, es una historia de 24 horas. Esta noche aprendimos a leer esa historia.'],
  mensajes: ['Si se van a quedar solo con uno, que sea este: antes de cambiar un tratamiento por una cifra del consultorio, pidan un MAPA.'],
  futuro: ['Este dato es nuestro, de Colombia, y nos obliga a decidir con qué guía vamos a medir a nuestros pacientes. Yo uso los umbrales europeos, pero lo importante es ser coherentes.'],
};
for (const [k, v] of Object.entries(MAS)) if (NOTES[k]) NOTES[k].p.push(...v);

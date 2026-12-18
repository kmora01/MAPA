# MAPA Decoded · charla interactiva

Monitoreo ambulatorio de la presión arterial: 11 casos clínicos simulados con votación en vivo.
Dr. Kevin Mora · Fellow de Cardiología · Universidad del Norte.

**Sitio:** https://kmora01.github.io/MAPA/

## Cómo funciona
- Cada asistente entra con usuario y contraseña (o con Google) y ve la presentación sincronizada.
- Solo la cuenta del presentador controla las diapositivas; los demás siguen en tiempo real.
- Al llegar a un caso se abre una votación de 60 s (un voto por persona); los resultados se animan en vivo.
- Formato de cada caso: MAPA → votación → concepto → evidencia → interpretación correcta.

## Atajos del presentador
| Tecla | Acción |
|---|---|
| → / Espacio / ← | Siguiente / anterior |
| M | Índice de diapositivas |
| F | Pantalla completa |
| V | Reiniciar la votación del caso |
| X | Cerrar la votación |
| R | Revelar la respuesta correcta |

`?demo` abre un modo local sin servidor (varias pestañas del mismo navegador) para ensayar.

## Técnica
HTML/CSS/JS estático (GitHub Pages) + Firebase Auth y Firestore (reglas en `firestore.rules`).
Gráficas MAPA generadas con datos simulados de semilla fija (`assets/js/cases.js`, `assets/js/mapa.js`).

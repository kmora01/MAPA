# MAPA Decoded · charla interactiva

Monitoreo ambulatorio de la presión arterial: 12 casos clínicos simulados con votación en vivo.
Dr. Kevin Mora · MD Internista · Cardiólogo · Universidad del Norte.

**Sitio:** https://kmora01.github.io/MAPA/

## Cómo funciona
- Charla en vivo: 13 de enero de 2027, 6:30 p. m. hora Colombia (cuenta regresiva en la página de acceso).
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
| P | Pausar / reanudar el cronómetro (se puede seguir votando) |
| + | Sumar 10 s al cronómetro |
| Z / L | Zoom / reflector |
| N | Modo presentador: diapositiva a la izquierda y teleprompter con notas a la derecha (S = desplazamiento automático) |
| U | Lista de registrados (con quién está conectado ahora) |

En la barra también está **⟲ Votos** (pulsar dos veces) para borrar los resultados de ensayo.

`?demo` abre un modo local sin servidor (varias pestañas del mismo navegador) para ensayar.

## Técnica
HTML/CSS/JS estático (GitHub Pages) + Firebase Auth y Firestore (reglas en `firestore.rules`).
Gráficas MAPA generadas con datos simulados de semilla fija (`assets/js/cases.js`, `assets/js/mapa.js`).

Ningún usuario ni contraseña viene precargado en el formulario, y el repositorio no guarda contraseñas.

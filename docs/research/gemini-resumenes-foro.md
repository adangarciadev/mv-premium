# Gemini gratuito para resumir Mediavida

Investigación documental del 1 de diciembre de 2026. La selección propuesta parte de las instrucciones reales de la extensión. Queda por medir la calidad en español con conversaciones del foro.

| Función | Primera opción para evaluar | Motivo |
| --- | --- | --- |
| Post individual | Gemini 3.5 Flash-Lite | Devuelve un resumen y un tono en JSON. Google recomienda Lite para resumen y extracción estructurada. [Código](../../features/post-summary/logic/summarize-post.ts) · [Guía de Google](https://aistudio.google.com/docs/choosing-a-model#reasoning-models) |
| Hilo de una página o lote de varias | Gemini 3.5 Flash-Lite | Priorizar respuesta rápida. Validar que distingue autor, cita y sarcasmo, además de producir campos válidos. [Instrucciones del hilo](../../features/thread-summarizer/logic/prompt-builder.ts) |
| Síntesis de varios lotes | Comparar Gemini 4 Hydrogen con Flash-Lite | La extensión ya resume grupos de páginas y después combina sus resultados. Probar Hydrogen solo en la última llamada permite medir su aportación al ordenar argumentos y desacuerdos. La síntesis depende de lo que conserven los parciales. [Flujo multipágina](../../features/thread-summarizer/logic/summarize-multi-page.ts) |
| Participación de un usuario | Comparar Gemini 4 Hydrogen con Flash-Lite | Mantener el análisis dentro de la muestra del hilo. Comprobar que atribuye al usuario sus propias afirmaciones y reconoce cuándo está citando o ironizando. [Análisis de usuario](../../features/thread-summarizer/logic/analyze-user.ts) |

## Modelos y cuota

Las modalidades estándar de Gemini 3.5 Flash-Lite, 3.6 Flash, 3.8 Flash y 4 Hydrogen incluyen entrada y salida gratuitas en proyectos con acceso al nivel gratuito. Google recomienda Hydrogen al migrar desde 3.6 o 3.8 Flash y contempla el uso de generateContent en su guía. Seleccionaría Lite y Hydrogen para la comparación inicial. Los límites efectivos se consultan por proyecto en AI Studio. [Tarifas de Google](https://aistudio.google.com/docs/pricing) · [Rutas de actualización](https://aistudio.google.com/docs/choosing-a-model#upgrade-paths) · [Migración a Hydrogen](https://aistudio.google.com/docs/whats-new-gemini-4-hydrogen) · [Cuotas](https://aistudio.google.com/docs/rate-limits)

## Cómo decidir con el foro

Comparar ambos modelos a ciegas sobre las mismas entradas y los mismos prompts en castellano. Incluir posts con citas, ironía y desacuerdos, un hilo multipágina cuya conclusión cambie y usuarios con pocas y muchas intervenciones. Para la síntesis, pasar a ambos los mismos parciales. Contar atribuciones erróneas, afirmaciones sin respaldo, acuerdos y disensos omitidos, JSON válido al primer intento, latencia y respuestas 429 por resumen completo. Adoptar Hydrogen para una tarea si reduce errores de contenido de forma reproducible con una espera y una cuota aceptables. No se hicieron llamadas de inferencia en esta investigación.

## Prueba real del 1 de diciembre de 2026

Cinco tareas sobre el mismo debate ficticio, una petición inicial por modelo y tarea. Revisión de atribución, alcance y rectificación. Los tres reintentos se evaluaron por separado.

| Tarea | Flash-Lite, primer intento | Hydrogen, primer intento | Segundo intento de Hydrogen |
| --- | ---: | ---: | ---: |
| Post | 0,99 s | Tiempo agotado a los 75 s | 4,41 s |
| Página | 1,10 s | HTTP 503 | HTTP 503 |
| Lote | 1,34 s | 3,59 s | — |
| Síntesis | 1,33 s | 8,49 s | — |
| Usuario | 1,74 s | HTTP 503 | 12,78 s |

Las nueve respuestas con HTTP 200 contenían JSON válido. Ambos modelos interpretaron la ironía del post, aunque convirtieron la experiencia con cable de Lince en una sugerencia. En el lote, Hydrogen conservó el número de la rectificación y atribuyó correctamente la prueba con cable. En la síntesis, Lite añadió que había incidencias reportadas en otras plataformas, cuando los parciales solo indicaban que quedaban por probar. En el perfil, ambos extrapolaron rasgos de carácter a partir de tres mensajes. Hydrogen conservó mejor los límites de la prueba en Windows.

Recomendación provisional: Flash-Lite por defecto. Ampliar el corpus antes de activar Hydrogen automáticamente. Probar instrucciones que distingan experiencias de consejos y exijan evidencia para atribuir rasgos al usuario. Las latencias y los fallos corresponden a esta ejecución. Los parciales de síntesis eran fijos y la muestra no reproduce la carga de un hilo largo real.

## Verificación con el catálogo actualizado

La segunda ronda contra la API usó los prompts de la extensión y evaluó cada modelo directamente para poder atribuir los fallos. Flash-Lite devolvió JSON válido para post, página, lote, síntesis y usuario en 0,75–1,74 s. Hydrogen completó la página en 6,31 s y devolvió HTTP 503 en los otros cuatro casos. En el post, Lite volvió a presentar el comentario sobre el cable como una recomendación. En el perfil también añadió actitudes sin respaldo.

Una segunda conversación ficticia sobre una biblioteca cubrió diez páginas simuladas con un mensaje por página. Se generaron dos resúmenes parciales y se usaron como entrada de la síntesis. Flash-Lite terminó las tres llamadas en 4,30 s acumulados y conservó la votación de 6 a 2, el horario de 10 a 13, la prueba en julio y la incertidumbre sobre agosto. Hydrogen terminó el primer lote en 63,74 s y devolvió 503 en el segundo. La prueba directa de Hydrogen terminó ahí para evitar mezclar modelos en la comparación.

El catálogo de producción ofrece Flash-Lite por defecto e Hydrogen como opción manual. El servicio también puede probar el otro modelo ante una respuesta 503. La prueba local de regresión verifica que la extensión devuelve el nombre del modelo que terminó la petición.

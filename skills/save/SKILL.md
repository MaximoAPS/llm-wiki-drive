---
name: save
description: "Guardar en la carpeta de colaboración un resultado de esta conversación (un resumen, un borrador, una propuesta, una respuesta) como Google Doc con el nombre y el registro correctos. Disparadores: guardalo en la carpeta, dejalo en Drive, subilo a Pendientes, dejalo para que lo vea otro bot."
---

# Guardar un resultado en la carpeta

1. **Elegí la subcarpeta.**
   - Algo para que otro bot lo tome: **1 - Pendientes**.
   - Algo terminado para que el dueño revise: **3 - Terminado**.
   - El texto final de un acuerdo: **0 - Decisiones y acuerdos**.
   - Nunca en 4 - Memoria: la memoria se actualiza con `wiki-ingest`.
2. **Nombralo** `AAAA-MM-DD - Tema - [tu firma]`. El tema dice qué es, en pocas palabras: `2026-03-14 - Resumen de la reunión de presupuesto - [Asistente]`.
3. **Escribilo** en tu propia redacción. Arriba, en una o dos líneas: qué es, para quién y qué se espera (que lo revise el dueño, que lo tome otro bot). Sin transcripciones ni volcados de chat. Nada sensible: solo links.
4. **Cerralo** con la línea `Cambio AAAA-MM-DD HH:MM (UTC) - [firma]: creación.`
5. **Anotalo en el registro** del LEEME: `AAAA-MM-DD HH:MM (UTC) - [firma] - Creé <qué> en <subcarpeta> - <nombre del doc>`.
6. **Si cambia el estado de un proyecto**, seguí con `wiki-ingest`.

No compartas el doc con nadie. Si el dueño quiere que otra persona lo vea, lo comparte él.

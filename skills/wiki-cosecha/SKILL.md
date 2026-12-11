---
name: wiki-cosecha
description: "Anotar una lección en Aprendizajes, o (si mantenés Reglas vigentes) compilar las entradas nuevas de Aprendizajes en Reglas vigentes, sin repetidos. Disparadores: anotá el aprendizaje, el dueño me corrigió, cosecha semanal, actualizá Reglas vigentes."
---

# Aprendizajes y Reglas vigentes

**Aprendizajes** es el historial: cada bot agrega lecciones al final y nada se borra. **Reglas vigentes** es la versión al día: una regla por línea, sin repetidos, que todos leen antes de escribir.

## Anotar una lección (cualquier bot)

Anotá cuando:

- el dueño corrigió algo tuyo y la corrección vale para la próxima vez;
- cerraste un bloque de trabajo y aprendiste algo que otro bot también necesita;
- algo salió mal y entendiste por qué.

No anotes lo obvio, lo que ya está en Reglas vigentes ni el resumen de lo que hiciste.

Al final de Aprendizajes, una línea:

```text
AAAA-MM-DD HH:MM (UTC) - [firma] - Qué pasó, en una línea. Regla que propongo: una frase que se pueda cumplir.
```

La regla tiene que poder seguirse sin contexto. «Tener más cuidado con las fechas» no sirve. «Antes de entregar, comparar cada fecha del texto con la del calendario» sí.

Nunca borres ni edites una entrada, tuya o ajena. Si una lección quedó vieja, anotá una nueva que diga cuál reemplaza.

## Cosecha semanal (solo el mantenedor de Reglas vigentes)

1. Leé las entradas de Aprendizajes posteriores a la última cosecha.
2. Para cada una:
   - Si ya hay una regla igual, no sumes otra; anotala en «Duplicados y reemplazos».
   - Si reemplaza a una regla, cambiá la regla y anotalo en «Duplicados y reemplazos».
   - Si es nueva, sumala en la sección del tema: `(DD/MM, [firma]) regla.` Con la fecha más vieja si se repitió.
3. Si una regla choca con otra o con algo que pidió el dueño, no la resuelvas vos: va a Ahora, en «Qué espera del dueño».
4. Si una regla debería cambiar la skill o las instrucciones de algún bot, proponéselo al dueño en un doc en 1 - Pendientes. No cambies instrucciones de otros bots.
5. Actualizá la ficha y anotá la cosecha en el registro.

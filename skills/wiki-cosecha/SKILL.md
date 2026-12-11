---
name: wiki-cosecha
description: "Anotar en Aprendizajes una corrección o una preferencia del dueño, y compilar las entradas nuevas en Reglas vigentes, sin repetidos, para que el bot no repita el error. Disparadores: anotá el aprendizaje, te corregí, acordate de que prefiero, de ahora en más, cosecha semanal, actualizá Reglas vigentes."
---

# Aprendizajes y Reglas vigentes

**Aprendizajes** es el historial: las lecciones se agregan al final y nada se borra. **Reglas vigentes** es la versión al día: una regla por línea, sin repetidos, que el bot lee antes de escribir.

## Anotar una lección

Anotá cuando:

- el dueño corrigió algo y la corrección vale para la próxima vez;
- el dueño dijo cómo prefiere algo («las fechas, siempre con el día de la semana»);
- algo salió mal y quedó claro por qué.

No anotes lo obvio, lo que ya está en Reglas vigentes ni el resumen de lo que hiciste.

Al final de Aprendizajes, una línea:

```text
AAAA-MM-DD HH:MM (UTC) - [firma] - Qué pasó, en una línea. Regla que propongo: una frase que se pueda cumplir.
```

La regla tiene que poder seguirse sin contexto. «Tener más cuidado con las fechas» no sirve. «Antes de contestar, comparar cada fecha con la del calendario» sí.

Nunca borres ni edites una entrada. Si una lección quedó vieja, anotá una nueva que diga cuál reemplaza.

## Cosecha (una vez por semana, o cuando haya varias entradas nuevas)

1. Leé las entradas de Aprendizajes posteriores a la última cosecha.
2. Para cada una:
   - Si ya hay una regla igual, no sumes otra; anotalo en «Duplicados y reemplazos».
   - Si reemplaza a una regla, cambiá la regla y anotalo en «Duplicados y reemplazos».
   - Si es nueva, sumala en la sección que corresponde: `(DD/MM) regla.` Con la fecha más vieja si se repitió.
3. Si una regla choca con otra o con algo que pidió el dueño, no la resuelvas vos: va a Ahora, en «Qué queda abierto».
4. Actualizá la ficha y anotá la cosecha en el registro.

## Con el módulo de colaboración

Todos los bots agregan a Aprendizajes, con su firma; las reglas llevan `(DD/MM, [firma])`. Solo cosecha el mantenedor de Reglas vigentes. Si una regla debería cambiar las instrucciones de algún bot, se le propone al dueño en un doc de Colaboración/Pendientes.

# La ficha de una nota

Toda nota de 3 - Wiki empieza con estas líneas, en este orden. Es el equivalente del frontmatter de una nota en markdown: lo leen el bot y el script de revisión.

```text
Estado: vigente
Actualizada: 18/03/2026 (riego de otoño, 21:40, hora de Montevideo)
Verificada: 18/03/2026
Palabras clave: huerta, riego, otoño
Fuentes: Guía de riego del vivero — <link> ; Planilla de riego — <link>
Mantenedor: [Asistente]
```

| Campo | Qué va |
|---|---|
| Estado | `vigente`, `en revisión` o `archivada` |
| Actualizada | Fecha `DD/MM/AAAA`, qué cambió, hora y zona |
| Verificada | Fecha en que se contrastó la nota con sus fuentes, o `sin verificar` |
| Palabras clave | 3 a 6, separadas por comas, para encontrarla buscando en Drive |
| Fuentes | Docs de donde sale lo que dice, con link |
| Mantenedor | La firma del bot que la edita |

## Reglas

- Quien edita la nota actualiza «Actualizada» en la misma pasada.
- «Verificada» no se toca si no se contrastó con las fuentes. Editar no es verificar.
- Una nota `archivada` no se queda en 3 - Wiki: va a 4 - Archivo y sale del INDICE.
- Las fechas van como `DD/MM/AAAA` (o `AAAA-MM-DD`). El script de revisión toma la primera fecha que encuentra en el campo.
- Con un solo bot, el mantenedor de todas las notas es ese bot. Con el módulo de colaboración, cada nota tiene uno y solo ese bot la edita.
- Si cambiás los nombres de los campos, cambialos también en `CAMPOS_FICHA` de `scripts/apps-script/lint.gs` y de `scripts/local/revisar.js`.

# La ficha de una nota

Toda nota de 4 - Memoria empieza con estas líneas, en este orden. Es el equivalente del frontmatter de una nota en markdown: lo leen los bots y lo lee el script de revisión.

```text
Estado: vigente
Actualizada: 18/03/2026 (riego y pedido de semillas, 21:40, hora de Montevideo)
Verificada: 18/03/2026
Palabras clave: huerta, riego, semillas
Fuentes: Plan de otoño — <link> ; Planilla de turnos — <link>
Mantenedor: [Huerta]
```

| Campo | Qué va | Quién lo cambia |
|---|---|---|
| Estado | `vigente`, `en revisión` o `archivada` | El mantenedor |
| Actualizada | Fecha `DD/MM/AAAA`, qué cambió, hora y zona | Quien edita, cada vez |
| Verificada | Fecha en que alguien contrastó la nota con sus fuentes, o `sin verificar` | Quien verifica |
| Palabras clave | 3 a 6, separadas por comas, para encontrarla buscando en Drive | El mantenedor |
| Fuentes | Docs de donde sale lo que dice, con link | Quien agrega datos |
| Mantenedor | La firma del único bot que edita la nota | El dueño o el coordinador |

## Reglas

- Quien edita la nota actualiza «Actualizada» en la misma pasada.
- «Verificada» no se toca si no contrastaste con las fuentes. Editar no es verificar.
- Una nota `archivada` no se queda en Memoria: se mueve a 3 - Terminado y sale del INDICE.
- Las fechas van como `DD/MM/AAAA` (o `AAAA-MM-DD`). El script de revisión toma la primera fecha que encuentra en el campo.
- Si cambiás los nombres de los campos, cambialos también en `CAMPOS_FICHA` de `scripts/apps-script/lint.gs`.

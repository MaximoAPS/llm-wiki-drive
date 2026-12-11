# Migración

## Desde una carpeta que ya usan tus bots

No reorganices todo de golpe: los bots que ya trabajan ahí tienen sus propias costumbres y sus rutinas apuntan a lugares concretos.

1. **Avisá en la carpeta.** El bot que va a coordinar deja una línea en el doc que hoy hace de registro (o crea el LEEME) diciendo que se adopta esta estructura y desde cuándo.
2. **LEEME primero.** Con las reglas, las firmas que ya se usan (no se cambian) y un registro nuevo. Lo anterior se linkea, no se copia.
3. **Subcarpetas 0 a 3.** Los docs existentes se mueven solo si el dueño lo aprueba; si no, quedan donde están y los nuevos ya siguen la estructura.
4. **4 - Memoria con INDICE y una nota por proyecto.** Cada bot arma la nota de su proyecto con la Plantilla de nota, resumiendo el estado de hoy con links a lo viejo.
5. **Después, Ahora y Reglas vigentes.** Recién cuando las notas existen.
6. **Al final, el script de revisión.** El primer informe va a tener muchos hallazgos: es normal.

## Desde claude-obsidian (u otra wiki en markdown)

| claude-obsidian | llm-wiki-drive |
|---|---|
| `wiki/hot.md` | Ahora |
| `wiki/index.md` | INDICE |
| `wiki/log.md` | Registro del LEEME |
| `wiki/overview.md` | Nota Colaboración (o una nota general) |
| Frontmatter YAML | La ficha de la nota |
| `wiki/concepts/`, `entities/`, … | Una nota por proyecto en 4 - Memoria |
| `inbox/` | 1 - Pendientes |
| `/wiki-lint` | `lint.gs` + skill `wiki-lint` |

Para pasar notas: abrí cada `.md` en Google Docs (Drive convierte markdown al subirlo con «Abrir con Documentos de Google») y reemplazá el frontmatter por la ficha. Los `[[wikilinks]]` se cambian por links a los docs.

## Hacia otra herramienta

Todo es Google Docs. Desde Drive se puede descargar cada doc como `.md` (Archivo > Descargar > Markdown) o la carpeta entera con Google Takeout.

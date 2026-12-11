# Migración

## Desde documentos sueltos en tu Drive

No muevas todo a la wiki. La idea es que la wiki sepa qué hay y dónde, y que lea a fondo lo que más usás.

1. **Armá la wiki** (ver [guia-instalacion.md](guia-instalacion.md)).
2. **Mapa del Drive primero.** Pedile al bot que liste tus carpetas importantes, con link. Así sabe dónde buscar sin mover nada.
3. **Procesá de a poco.** Empezá por los tres o cuatro docs que más usás: dejalos en 1 - Entrada, o pedile que los procese donde están (los linkea, no los mueve).
4. **Corregí en el chat.** Lo que corrijas queda en Aprendizajes y, después de la primera cosecha, en Reglas vigentes.
5. **Al final, el script de revisión.** El primer informe va a tener hallazgos: es normal.

## Desde una carpeta que ya usan varios bots

Si ya tenés una carpeta compartida con bots trabajando, armá la wiki base al lado (o adentro) y sumá el módulo de colaboración ([colaboracion.md](colaboracion.md)). Las firmas que ya se usan no se cambian. Los docs existentes se mueven solo si el dueño lo aprueba; si no, quedan donde están y se linkean desde las notas.

## Desde claude-obsidian (u otra wiki en markdown)

| claude-obsidian | llm-wiki-drive |
|---|---|
| `inbox/` | 1 - Entrada |
| `.raw/` | 2 - Fuentes |
| `wiki/hot.md` | Ahora |
| `wiki/index.md` | INDICE |
| `wiki/overview.md` | Panorama |
| `wiki/log.md` | Registro del LEEME |
| `wiki/concepts/` | Temas |
| `wiki/entities/` | Entidades |
| `wiki/sources/` | Resúmenes |
| `wiki/questions/` | Preguntas |
| Frontmatter YAML | La ficha de la nota |
| `/wiki-lint` | `lint.gs` + skill `wiki-lint` |

Para pasar notas a Google Drive: subí cada `.md` y abrilo con Documentos de Google (Drive convierte el markdown). En OneDrive podés dejarlos como `.md` (ver [onedrive.md](onedrive.md)). Reemplazá el frontmatter por la ficha y los `[[wikilinks]]` por links a los docs.

## Entre Google Drive y OneDrive

Ver [onedrive.md](onedrive.md#pasar-de-google-drive-a-onedrive). En el otro sentido: subí los `.docx` a Google Drive y abrilos con Documentos de Google; los nombres de carpetas y documentos son los mismos.

## Hacia otra herramienta

En Google Drive, cada doc se descarga como `.md` (Archivo > Descargar > Markdown) o la carpeta entera con Google Takeout. En OneDrive son archivos comunes de Word o markdown.

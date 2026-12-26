# Plantilla de nota

> Copiá esta plantilla a un documento (Google Doc o Word) llamado **Plantilla de nota** dentro de **3 - Wiki**. Para crear una nota nueva, el bot hace una copia de ese doc, la pone en la subcarpeta que corresponde (Temas, Entidades, Resúmenes o Preguntas) y la completa.

Modelo para una nota nueva. Las notas son cortas (una o dos páginas). Lo vigente va arriba; lo que ya no rige se resume o se apunta con un link, y no se borra.

---

**Título:** <nombre de la nota>
**Estado:** <vigente / en revisión / archivada>
**Actualizada:** <DD/MM/AAAA> (<qué cambió>, <HH:MM>, hora de <zona>)
**Verificada:** <DD/MM/AAAA o «sin verificar»>
**Revisar antes del:** <DD/MM/AAAA; opcional, borrá esta línea si la nota no envejece antes ni después que las demás>
**Palabras clave:** <3 a 6, separadas por comas>
**Fuentes:** <nombre del doc — link> ; <nombre del doc — link>
**Mantenedor:** [<firma>]

## En pocas líneas

Lo que vale hoy. Sin historial: el detalle viejo queda en el registro del LEEME o en un link.

## Detalle

Lo que hace falta para contestar bien, con la fuente de cada dato.

## Decisiones con fecha

- AAAA-MM-DD — decisión — quién la tomó o de dónde sale

## Relacionado

- <Otra nota> — <por qué se relaciona>

## Pendiente

- Qué falta averiguar o decidir

---

## Qué significa cada campo de la ficha

| Campo | Qué va |
|---|---|
| Estado | Vigente: se usa. En revisión: se está rehaciendo. Archivada: ya no rige y va a 4 - Archivo |
| Actualizada | Fecha, hora y qué cambió en la última edición |
| Verificada | Fecha en que se contrastó la nota con sus fuentes. Si nadie lo hizo: «sin verificar» |
| Revisar antes del | Opcional. Fecha en la que hay que volver a mirar la nota, cuando envejece antes (un precio) o después (un apunte de química) que las demás. Sin esta línea, la revisión semanal usa sus plazos generales |
| Palabras clave | Para encontrarla buscando en tu nube |
| Fuentes | Los docs de donde sale lo que dice la nota |
| Mantenedor | La firma del bot que la edita |

El script de revisión semanal lee estos campos: si cambiás los nombres, cambialos también en `scripts/apps-script/language.gs`.

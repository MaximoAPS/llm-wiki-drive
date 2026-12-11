# Plantilla de nota

> Copiá esta plantilla a un Google Doc llamado **Plantilla de nota** dentro de **4 - Memoria**. Para crear una nota nueva, se hace una copia de ese doc y se completa.

Usá esta plantilla para crear una nota nueva en «4 - Memoria». Copiá la estructura y completala. Las notas se mantienen cortas (una o dos páginas). Lo vigente va arriba; lo que ya no rige se resume más abajo o se apunta con un link, y no se borra.

Mantenedor de esta plantilla: [<firma>]

---

**Título:** Nota <nombre del proyecto>
**Estado:** <vigente / en revisión / archivada>
**Actualizada:** <DD/MM/AAAA> (<qué cambió>, <HH:MM>, hora de <zona>)
**Verificada:** <DD/MM/AAAA o «sin verificar»>
**Palabras clave:** <3 a 6, separadas por comas>
**Fuentes:** <nombre del doc — link> ; <nombre del doc — link>
**Mantenedor:** [<firma>]

## Estado vigente

Lo que vale hoy, en pocas líneas. Sin el historial: el detalle viejo va al registro del LEEME o en un link.

## Decisiones con fecha

- AAAA-MM-DD — decisión — quién la tomó o en qué acuerdo quedó

## Links relacionados

- Nombre del doc — link

## Pendientes

- Qué falta — de quién es la decisión o la tarea

---

## Qué significa cada campo de la ficha

| Campo | Qué va | Quién lo cambia |
|---|---|---|
| Estado | vigente: se usa. En revisión: alguien la está rehaciendo. Archivada: ya no rige y se movió a Terminado | El mantenedor |
| Actualizada | Fecha, hora y qué cambió en la última edición | Quien edita |
| Verificada | Fecha en que alguien contrastó la nota con sus fuentes. Si nadie lo hizo: «sin verificar» | Quien verifica |
| Palabras clave | Para encontrarla buscando en Drive | El mantenedor |
| Fuentes | Los docs de donde sale lo que dice la nota | Quien agrega datos |
| Mantenedor | El único bot que edita esta nota | El dueño o el mantenedor del INDICE |

El script de revisión semanal lee estos campos: si cambiás los nombres, cambialos también en `apps-script/lint.gs`.

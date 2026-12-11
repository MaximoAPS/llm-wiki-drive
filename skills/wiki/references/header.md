# A note's header

Every note in 3 - Wiki starts with these lines, in this order. It is the equivalent of the frontmatter of a markdown note: the bot and the review script read it.

```text
Status: current
Updated: 2026-03-18 (autumn watering, 21:40, Montevideo time)
Verified: 2026-03-18
Keywords: garden, watering, autumn
Sources: Nursery watering guide — <link> ; Watering sheet — <link>
Maintainer: [Assistant]
```

| Field | What goes there |
|---|---|
| Status | `current`, `under review` or `archived` |
| Updated | Date `YYYY-MM-DD`, what changed, time and time zone |
| Verified | Date the note was checked against its sources, or `not verified` |
| Keywords | 3 to 6, separated by commas, to find it when searching the drive |
| Sources | Documents what it says comes from, with links |
| Maintainer | The signature of the bot that edits it |

In a wiki with Spanish names the fields are `Estado` (`vigente`, `en revisión`, `archivada`), `Actualizada`, `Verificada` (or `sin verificar`), `Palabras clave`, `Fuentes` and `Mantenedor`, and dates are usually written `DD/MM/AAAA`.

## Rules

- Whoever edits the note updates "Updated" in the same pass.
- "Verified" is not touched unless the note was checked against its sources. Editing is not verifying.
- An `archived` note does not stay in 3 - Wiki: it goes to 4 - Archive and leaves the INDEX.
- Write dates as `YYYY-MM-DD`. The review script takes the first date it finds in the field; it also reads `DD/MM/YYYY` in Spanish wikis and `MM/DD/YYYY` in English ones.
- With a single bot, that bot maintains every note. With the collaboration module, each note has one maintainer and only that bot edits it.
- If you rename the fields, rename them in `scripts/apps-script/language.gs` too; both review scripts read them from there.

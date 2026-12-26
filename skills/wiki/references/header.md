# A note's header

Every note in 3 - Wiki starts with these lines, in this order. It is the equivalent of the frontmatter of a markdown note: the bot and the review script read it.

```text
Status: current
Updated: 2026-03-18 (autumn watering, 21:40, Montevideo time)
Verified: 2026-03-18
Review by: 2026-05-01
Keywords: garden, watering, autumn
Sources: Nursery watering guide — <link> ; Watering sheet — <link>
Maintainer: [Assistant]
```

| Field | What goes there |
|---|---|
| Status | `current`, `under review` or `archived` |
| Updated | Date `YYYY-MM-DD`, what changed, time and time zone |
| Verified | Date the note was checked against its sources, or `not verified` |
| Review by | Optional. Date by which the note has to be checked again |
| Keywords | 3 to 6, separated by commas, to find it when searching the drive |
| Sources | Documents what it says comes from, with links |
| Maintainer | The signature of the bot that edits it |

In a wiki with Spanish names the fields are `Estado` (`vigente`, `en revisión`, `archivada`), `Actualizada`, `Verificada` (or `sin verificar`), `Revisar antes del`, `Palabras clave`, `Fuentes` and `Mantenedor`, and dates are usually written `DD/MM/AAAA`.

## Rules

- Whoever edits the note updates "Updated" in the same pass.
- "Verified" is not touched unless the note was checked against its sources. Editing is not verifying.
- A note edited after its "Verified" date counts as not verified, because nobody has checked the new text. Check the part you changed and update "Verified", or leave it for the next review.
- An `archived` note does not stay in 3 - Wiki: it goes to 4 - Archive and leaves the INDEX.
- Write dates as `YYYY-MM-DD`. The review script takes the first date it finds in the field; it also reads `DD/MM/YYYY` in Spanish wikis and `MM/DD/YYYY` in English ones.
- With a single bot, that bot maintains every note. With the collaboration module, each note has one maintainer and only that bot edits it.
- If you rename the fields, rename them in `scripts/apps-script/language.gs` too; both review scripts read them from there.

## Review by

The weekly review uses the same limits for every note: 30 days without an update, 60 since the last check. That is too long for a price and too short for a chemistry note. A note that ages at another pace carries its own date in "Review by" and follows it instead of those limits. Notes without the field work as before.

| What the note holds | A reasonable date |
|---|---|
| Prices, schedules, opening hours, who is in charge | 2 to 4 weeks |
| The state of a project, a plan for the season | The project's next date, or 1 to 3 months |
| How something works, a method, a concept | 1 year |

- Set it when you create the note, or when the owner tells you how long something lasts. If you are not sure the note needs one, leave it out.
- If the source gives the end date ("prices valid until June 30"), use that one.
- When the date arrives, check that the note still holds, correct it if not, and set a new date. Moving the date without checking defeats the point.
- It only takes a date. If the review can't read one, it says so and uses the general limits.

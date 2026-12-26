# Note template

> Copy this template to a document (Google Doc or Word) called **Note template** inside **3 - Wiki**. To create a new note, the bot copies that document, puts the copy in the right subfolder (Topics, Entities, Summaries or Questions) and fills it in.

Model for a new note. Notes are short (one or two pages). The current state goes on top; what no longer applies is summarized or pointed to with a link, and is not deleted.

---

**Title:** <note name>
**Status:** <current / under review / archived>
**Updated:** <YYYY-MM-DD> (<what changed>, <HH:MM>, <time zone>)
**Verified:** <YYYY-MM-DD or "not verified">
**Review by:** <YYYY-MM-DD; optional, delete this line if the note does not expire sooner or later than the rest>
**Keywords:** <3 to 6, separated by commas>
**Sources:** <document name — link> ; <document name — link>
**Maintainer:** [<signature>]

## In a few lines

What holds today. No history: old detail stays in the README log or behind a link.

## Detail

What is needed to answer well, with the source of each fact.

## Dated decisions

- YYYY-MM-DD — decision — who made it or where it comes from

## Related

- <Another note> — <why it is related>

## Open

- What still needs to be found out or decided

---

## What each header field means

| Field | What goes there |
|---|---|
| Status | Current: in use. Under review: being rewritten. Archived: no longer applies and goes to 4 - Archive |
| Updated | Date, time and what changed in the last edit |
| Verified | Date the note was checked against its sources. If nobody has: "not verified" |
| Review by | Optional. The date by which this note has to be checked again, when it ages faster (a price) or slower (a chemistry note) than the rest. Without it, the weekly review uses its general limits |
| Keywords | To find it when searching your cloud storage |
| Sources | The documents what the note says comes from |
| Maintainer | The signature of the bot that edits it |

The weekly review script reads these fields: if you rename them, rename them in `scripts/apps-script/language.gs` too.

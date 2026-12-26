# The Google Apps Script scripts

These are for Google Drive. For OneDrive (or any synced folder) there are `scripts/local/install.js` and `scripts/local/review.js`, which do the same from your computer: see [onedrive.md](onedrive.md).

Four files in `scripts/apps-script/`, pasted into one project at [script.google.com](https://script.google.com):

| File | What it does |
|---|---|
| `language.gs` | Folder, document and header names in English and Spanish, and the report's texts |
| `templates.gs` | The templates in `templates/en/` and `templates/es/`, generated with `make templates`. Don't edit it by hand |
| `install.gs` | `createWiki()` (English names) and `crearWiki()` (Spanish names) build the wiki with its folders and one doc per template. `addCollaboration()` (alias `sumarColaboracion()`) adds the module for several bots to a wiki that already exists, in that wiki's language |
| `lint.gs` | `reviewWiki()` (alias `revisarWiki()`): the weekly review. `installWeeklyTrigger()` and `removeTrigger()` |
| `appsscript.json` | The manifest. Change `timeZone` to your time zone |

## What `reviewWiki()` checks

It reads the Google Docs in "3 - Wiki" and all its subfolders, and leaves a new report at the wiki's root. **It only reads and creates its own report:** it doesn't edit, move or delete any note.

It works out the wiki's language from its document names (INDEX or INDICE) and writes the report in that language. To force one, set `LANGUAGE: 'en'` or `'es'` in `CONFIG`.

| Check | Threshold (in `CONFIG`) |
|---|---|
| Notes that are too long | `MAX_WORDS`: 1200 |
| Incomplete headers | The header fields: Status, Updated, Verified, Keywords, Sources, Maintainer |
| Not verified, edited after it was verified, or verified too long ago | `DAYS_VERIFIED`: 60 |
| Not updated | `DAYS_UPDATED`: 30 |
| The note's own review date has arrived | The optional header field Review by (`Revisar antes del`) |
| Archived notes still in the wiki | Status "archived" |
| Notes missing from the INDEX | By link or by title |
| Broken links to Drive | Doc deleted, in the trash or without access |
| Broken links to the web | `CHECK_EXTERNAL_LINKS`, up to `MAX_EXTERNAL_LINKS` per run |
| Repeated titles | — |
| Notes that lost links since the last review | — |

A note with a valid **Review by** date follows it instead of `DAYS_VERIFIED` and `DAYS_UPDATED`, so a price can be checked every two weeks and a method once a year. Notes without the field work as before. See [header.md](../skills/wiki/references/header.md#review-by).

The Note template is left out of the header and INDEX checks.

### How the report reads

- **Check ids and severity.** Each check has a fixed id, the same in every language, and a severity. The report lists high first, then medium, then low; checks with nothing to report go in one line at the end.

  | Severity | Checks |
  |---|---|
  | high | `broken-link`, `missing-from-index`, `unreadable` (OneDrive only) |
  | medium | `links-lost`, `archived-in-wiki`, `incomplete-header`, `review-due`, `not-verified`, `duplicate-title` |
  | low | `too-long`, `stale`, `unchecked-link` |

- **Health score.** 100 minus 5 points per high finding, 2 per medium and 1 per low, never below 0, with the change since the last review. Each section also says how many it had last time.
- **Accepted exceptions.** A finding the owner decided is fine (a long note with a table, a page that is gone on purpose) goes in the **Accepted exceptions** section at the end of Current rules (Reglas vigentes), one line each: `<check id>: <note title or link> — <why>`. `*` accepts every check for that note. The review skips them and only says how many it skipped, and lists exceptions that no longer match anything. To read them from another document, set `EXCEPTIONS_DOC` in `CONFIG`.
- **Data for bots.** The report ends with a `lint-data:` line: the same findings as JSON (check id, severity, note, detail), the score and the number of links in each note. Other bots read it instead of parsing the text.
- **Last review.** The script keeps the last review's data in the project's script properties (`LINT_DATA_Lint`), so the comparison works even if someone moves the old reports. The first run after updating has nothing to compare with.

## Permissions it asks for

- **Drive and Docs:** to read the notes and create the report.
- **Connect to an external service:** only to check links to web pages. If you don't want that, set `CHECK_EXTERNAL_LINKS: false`.
- **Triggers:** for the weekly review.
- **Gmail (send):** only if you set `SEND_EMAIL: true`, to email you the link to the report.

The script runs under your account and sends no data to any server of this project.

## Known limits

- It compares "Updated" and "Verified" by date, so an edit made later on the same day as the check goes unnoticed.
- It reads the first tab of each doc. If you use tabs, the rest isn't checked.
- A "broken" link may be a doc that exists but that the account running the script can't open.
- Some web pages refuse robots (responses 401, 403 or 429): those links go under "couldn't check", not "broken".
- Apps Script stops runs after 6 minutes. With many notes or many external links, lower `MAX_EXTERNAL_LINKS`.

## For contributors

```bash
make test        # tests for the pure functions, with Node 18+
make templates   # regenerates templates.gs after touching templates/
make check       # fails if templates.gs is out of date or a script doesn't parse
```

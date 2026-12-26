# Changelog

## Unreleased

- **Correct a fact everywhere.** New skill `wiki-correct`: finds every note that repeats the old value, shows each change before writing, corrects the main note, updates or links the copies, and leaves dated records (sources, summaries, lessons, log, past decisions) as they were. `wiki-ingest` hands corrections over to it.
- **Each note can have its own review date.** New optional header field *Review by* (`Revisar antes del`), after Verified. A note that has it follows its own date instead of the general limits, and the new check `review-due` flags it when the date arrives. Existing wikis need no change: notes without the field are reviewed as before.
- **Editing after verifying counts as not verified.** `not-verified` now also flags notes whose Updated date is later than Verified. The first review after updating the script may find more notes and give a lower health score, although nothing in the wiki got worse.
- **Test questions.** Ten questions about the example wiki with known answers, in English and Spanish, and `scripts/local/test-questions.js`, which checks a bot's answers and compares two runs. Guide in [docs/test-questions.md](docs/test-questions.md).
- **A report that is easier to act on.** `lint.gs` and `review.js` now give each check a fixed id (`broken-link`, `missing-from-index`, `too-long`...) and a severity, and list the most serious first. The report opens with a health score out of 100 and its change since the last review, says how many findings each check had last time, and ends with a `lint-data:` line of JSON for other bots. See [docs/apps-script.md](docs/apps-script.md#how-the-report-reads).
- **Accepted exceptions.** Findings the owner decided are fine go in a new section at the end of Current rules (`<check id>: <note> — <why>`). The review skips them, says how many, and lists the ones that no longer match anything.
- **Lost links.** A new check, `links-lost`, flags a note with fewer links than in the last review. `wiki-ingest` writes down a note's links before editing it and compares them after; its agent lists any link a change would drop.
- **Review and fix are separate.** `wiki-lint` only reads unless the owner asks it to fix, and proposes a five-line direction (what, why, what stays, what goes, how to undo) before merging, splitting or archiving notes.
- **Lessons say where the fix goes.** Each entry in Lessons (Aprendizajes) now has two more fields: *Rule already there* (no / yes: which) and *Fix type* (rule / skill / measure / model). `wiki-harvest` classifies each new lesson and routes it: only rules go into Current rules; skill, measure and model fixes are proposed in Now, and the harvest log counts lessons by type. Every fix, small ones included, is proposed in the entry's *Proposed fix* field and routed by the harvest, never applied loose from the entry. Older entries are classified at harvest time without editing them. See the new section in [docs/methodology.md](docs/methodology.md).
- **English first.** Skills, agents, references, docs, script messages and templates are now in English. Each skill tells the bot to answer in the owner's language. The Spanish README is kept as [README.es.md](README.es.md).
- **Two template sets.** `templates/en/` (default) and `templates/es/`, each with `base/` and `collaboration/`. The installers ask which language to use for folder and document names: `createWiki()` / `crearWiki()` in Apps Script, `--language en|es` (or a prompt) in `scripts/local/install.js`.
- **Review in either language.** `lint.gs` and `scripts/local/review.js` detect the wiki's language from its document names and write the report in that language. Names live in `scripts/apps-script/language.gs`.
- **Renames.** `instalar.gs` → `install.gs`, `plantillas.gs` → `templates.gs`, `revisarWiki()` → `reviewWiki()` (the old name stays as an alias), `sumarColaboracion()` → `addCollaboration()` (alias kept), `instalar.js` → `install.js`, `revisar.js` → `review.js`, `make plantillas` → `make templates`. Skills `wiki-ahora`, `wiki-cosecha`, `wiki-mapa`, `wiki-coordinar` → `wiki-now`, `wiki-harvest`, `wiki-map`, `wiki-coordinate`. Agent `verificador` → `verifier`.
- **Examples** in `examples/en/` and `examples/es/`.
- OneDrive: `scripts/local/install.js` builds the wiki in the synced folder, as Word or markdown, and `scripts/local/review.js` runs the weekly review. No dependencies. Guide in `docs/onedrive.md` and a reference for bots in `skills/wiki/references/onedrive.md`.
- The main goal is now a wiki for a single bot, like claude-obsidian: 1 - Inbox, 2 - Sources, 3 - Wiki (with Topics, Entities, Summaries and Questions) and 4 - Archive.
- Work between several bots is now an optional module (`templates/*/collaboration/`, `docs/collaboration.md`).
- **3D demo.** `docs/demo/` draws the example wiki in 3D, to turn, touch and ask, in English and Spanish and in three styles: garden, galaxy and plain. It is plain canvas, with no libraries and nothing loaded from other sites. The README shows a short animation of it.
- **Draw your own wiki.** New skill `wiki-graph` and `scripts/graph/draw.js`: they draw any wiki made with this repo, from a folder or from a listing of Google Drive, in one private HTML page with titles, dates and links and without the text of the notes. Guide in [docs/graph.md](docs/graph.md).

## 0.1.0 — first version

- Skills: `wiki`, `save`, `wiki-ingest`, `wiki-query`, `wiki-lint`, `wiki-ahora`, `wiki-cosecha`, `wiki-coordinar`, `wiki-mapa` (Spanish).
- Read-only agents for Claude Code: `verificador`, `wiki-lint`, `wiki-ingest`.
- Templates, Apps Script install and weekly review, an example folder and guides.
- MIT license.

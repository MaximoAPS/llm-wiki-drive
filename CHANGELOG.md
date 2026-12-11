# Changelog

## Unreleased

- **Lessons say where the fix goes.** Each entry in Lessons (Aprendizajes) now has two more fields: *Rule already there* (no / yes: which) and *Fix type* (rule / skill / measure / model). `wiki-harvest` classifies each new lesson and routes it: only rules go into Current rules; skill, measure and model fixes are proposed in Now, and the harvest log counts lessons by type. Every fix, small ones included, is proposed in the entry's *Proposed fix* field and routed by the harvest, never applied loose from the entry. Older entries are classified at harvest time without editing them. See the new section in [docs/methodology.md](docs/methodology.md).
- **English first.** Skills, agents, references, docs, script messages and templates are now in English. Each skill tells the bot to answer in the owner's language. The Spanish README is kept as [README.es.md](README.es.md).
- **Two template sets.** `templates/en/` (default) and `templates/es/`, each with `base/` and `collaboration/`. The installers ask which language to use for folder and document names: `createWiki()` / `crearWiki()` in Apps Script, `--language en|es` (or a prompt) in `scripts/local/install.js`.
- **Review in either language.** `lint.gs` and `scripts/local/review.js` detect the wiki's language from its document names and write the report in that language. Names live in `scripts/apps-script/language.gs`.
- **Renames.** `instalar.gs` → `install.gs`, `plantillas.gs` → `templates.gs`, `revisarWiki()` → `reviewWiki()` (the old name stays as an alias), `sumarColaboracion()` → `addCollaboration()` (alias kept), `instalar.js` → `install.js`, `revisar.js` → `review.js`, `make plantillas` → `make templates`. Skills `wiki-ahora`, `wiki-cosecha`, `wiki-mapa`, `wiki-coordinar` → `wiki-now`, `wiki-harvest`, `wiki-map`, `wiki-coordinate`. Agent `verificador` → `verifier`.
- **Examples** in `examples/en/` and `examples/es/`.
- OneDrive: `scripts/local/install.js` builds the wiki in the synced folder, as Word or markdown, and `scripts/local/review.js` runs the weekly review. No dependencies. Guide in `docs/onedrive.md` and a reference for bots in `skills/wiki/references/onedrive.md`.
- The main goal is now a wiki for a single bot, like claude-obsidian: 1 - Inbox, 2 - Sources, 3 - Wiki (with Topics, Entities, Summaries and Questions) and 4 - Archive.
- Work between several bots is now an optional module (`templates/*/collaboration/`, `docs/collaboration.md`).

## 0.1.0 — first version

- Skills: `wiki`, `save`, `wiki-ingest`, `wiki-query`, `wiki-lint`, `wiki-ahora`, `wiki-cosecha`, `wiki-coordinar`, `wiki-mapa` (Spanish).
- Read-only agents for Claude Code: `verificador`, `wiki-lint`, `wiki-ingest`.
- Templates, Apps Script install and weekly review, an example folder and guides.
- MIT license.

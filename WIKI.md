# Wiki schema

The compact schema of a wiki built with this repo. The operating detail is in the skills and in `scripts/apps-script/`. The repo is the product; each user's wiki, in their Google Drive or OneDrive, is their data. In Google Drive every document is a Google Doc; in OneDrive, a Word file (.docx) or markdown (.md).

## Structure

```text
My wiki/
├── README                    rules for the bot and change log
├── 1 - Inbox/                what the owner leaves to process
├── 2 - Sources/              processed originals; never edited
├── 3 - Wiki/
│   ├── Now                   context on one page; replaced whole
│   ├── INDEX                 every note, one line each
│   ├── Overview              what the wiki is about
│   ├── Current rules         Lessons, compiled
│   ├── Lessons               log of corrections; append only
│   ├── Note template
│   ├── Drive map
│   ├── Topics/
│   ├── Entities/
│   ├── Summaries/            YYYY-MM-DD - Source title
│   └── Questions/
├── 4 - Archive/              retired material
└── YYYY-MM-DD - Weekly wiki review - [Lint]   (created by lint.gs or review.js)
```

With the collaboration module you also get `Collaboration/` (Collaboration README, Agreements, To do, In progress, Done) and `3 - Wiki/Collaboration note`. See [docs/collaboration.md](docs/collaboration.md).

A wiki installed in Spanish has the same structure with Spanish names (Mi wiki, LEEME, 1 - Entrada, Ahora, INDICE…). The mapping is in [skills/wiki/SKILL.md](skills/wiki/SKILL.md).

## Invariants

- Every note in 3 - Wiki starts with its header: Status, Updated, Verified, Keywords, Sources, Maintainer. A note that ages at its own pace adds an optional Review by date after Verified.
- Every current note is in the INDEX.
- Each fact lives in a single note and cites its source.
- Lessons and the README log only grow at the end.
- Nothing is deleted; retired material goes to 4 - Archive.
- No note copies sensitive data: links only.
- With the module: each note has a single maintainer, the only bot that edits it.

## Reading order

Now → INDEX → the notes that matter. Before writing: Current rules.

## Mapping to claude-obsidian

| llm-wiki-drive | claude-obsidian |
|---|---|
| 1 - Inbox | `inbox/` |
| 2 - Sources | `.raw/` |
| Now | `wiki/hot.md` |
| INDEX | `wiki/index.md` |
| Overview | `wiki/overview.md` |
| README log | `wiki/log.md` |
| Topics, Entities, Summaries, Questions | `wiki/concepts/`, `entities/`, `sources/`, `questions/` |
| Header | YAML frontmatter |
| `lint.gs` or `review.js` | `wiki-lint` |

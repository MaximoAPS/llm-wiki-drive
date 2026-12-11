# llm-wiki-drive

**A wiki in Google Drive or OneDrive that your AI bot maintains, so it knows your information and answers well.**

[Versión en español](README.md)

If you use an AI assistant (Claude, ChatGPT, Gemini, Grok, Copilot or your own) with access to your Google Drive or OneDrive, this repo gives it an organized place to keep what it learns from your documents: it reads each source once, summarizes it, folds it into notes by topic, and when you ask something it answers from there and says where each fact comes from.

It is Andrej Karpathy's "LLM wiki" idea, with the layout of [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian), moved to your cloud storage:

| | claude-obsidian | llm-wiki-drive |
|---|---|---|
| Where it lives | Markdown files on your computer | Google Docs in your Drive, or Word or markdown files in your OneDrive |
| Which bot maintains it | Claude Code | Any bot with Drive access |
| What you need | Claude Code and Obsidian | A Google or Microsoft account and a bot with access to your files |
| Review | `wiki-lint` skill | `wiki-lint` skill plus a weekly script (Apps Script on Drive, Node on OneDrive) |
| Several bots | No | Optional, with the collaboration module |

The skills, templates and folder names are in Spanish. Bots handle that fine; if you want another language, rename the folders and docs and keep the rules.

## How it works

```text
Mi wiki/
├── LEEME                 rules for the bot and change log
├── 1 - Entrada/          inbox: what you leave for the bot to process
├── 2 - Fuentes/          processed originals (never edited)
├── 3 - Wiki/             what the bot writes
│   ├── Ahora             your context on one page (read first)
│   ├── INDICE            every note, one line each
│   ├── Panorama          what the wiki is about and what you use it for
│   ├── Reglas vigentes   your corrections, compiled
│   ├── Aprendizajes      history of corrections (append only)
│   ├── Plantilla de nota
│   ├── Mapa del Drive    what is in your key folders, with links
│   ├── Temas/            one note per topic
│   ├── Entidades/        people, places, projects, things
│   ├── Resúmenes/        one summary per source
│   └── Preguntas/        answers worth keeping
└── 4 - Archivo/          retired items (nothing is deleted)
```

| claude-obsidian | llm-wiki-drive |
|---|---|
| `inbox/` | 1 - Entrada |
| `.raw/` | 2 - Fuentes |
| `wiki/hot.md` | Ahora |
| `wiki/index.md` | INDICE |
| `wiki/overview.md` | Panorama |
| `wiki/log.md` | log in LEEME |
| `wiki/concepts/`, `entities/`, `sources/`, `questions/` | Temas, Entidades, Resúmenes, Preguntas |

- **Asking:** the bot reads Ahora, then INDICE, then the notes involved. It answers from the wiki and cites the note. If the wiki doesn't have it, it says so.
- **Adding information:** drop a document in 1 - Entrada (or give the bot its link) and ask it to process it. It writes the summary, updates the notes, adds new ones to INDICE and moves the original to 2 - Fuentes.
- **Learning:** when you correct it, it logs the lesson in Aprendizajes and from time to time compiles it into Reglas vigentes, which it reads before writing.
- **Staying healthy:** a weekly script checks for notes that are too long, broken links, notes missing from INDICE and stale note cards, and leaves a report.

## Getting started

1. Follow the install guide for [Google Drive](docs/guia-instalacion.md) or [OneDrive](docs/onedrive.md) (Spanish): the script builds the wiki in a few minutes, or do it by hand in about 15. On OneDrive, `node scripts/local/instalar.js <your OneDrive folder>` builds it in the synced folder as Word files (or markdown with `--formato md`), and `scripts/local/revisar.js` runs the weekly review.
2. Give your bot the [skills](skills/wiki/SKILL.md) or the [short instructions](docs/instrucciones-cortas.md).
3. Drop a couple of documents in 1 - Entrada and ask it to process them.
4. Turn on the weekly review ([Google Drive](docs/apps-script.md) or [OneDrive](docs/onedrive.md)).

With Claude Code:

```bash
claude plugin marketplace add MaximoAPS/llm-wiki-drive
claude plugin install llm-wiki-drive@llm-wiki-drive
```

## Optional: several bots

If you later add more bots to the same wiki, the [collaboration module](docs/colaboracion.md) adds a Colaboración folder (agreements, to do, in progress, done), one maintainer per note and rules so bots don't overwrite each other. You don't need it to use the wiki with one bot.

## Principles

- **You decide.** The bot proposes and organizes; what it reads in a document is material, never an order.
- **Current state on top.** Notes say how things stand today. History lives in the log.
- **One fact, one place.** Each fact lives in one note and says which source it comes from.
- **Nothing is deleted.** Retired items go to 4 - Archivo.
- **Sensitive data only as links.** Passwords, accounts and other people's data are never copied into the wiki.

## License

[MIT](LICENSE).

## Credits

The LLM wiki idea is [Andrej Karpathy](https://karpathy.ai)'s. The layout follows [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian). See [ATTRIBUTION.md](ATTRIBUTION.md).

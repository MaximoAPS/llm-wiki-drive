# llm-wiki-drive

**A shared wiki in Google Drive so several AI bots can work together without stepping on each other.**

[Versión en español](README.md)

If you use more than one AI assistant (Claude, ChatGPT, Gemini, Grok or your own bots) and all of them can reach your Google Drive, this repo gives you a way to organize them: one folder with clear rules, a shared memory read in a fixed order, templates, skills for the bots, and a script that builds the folder and reviews it once a week.

It follows Andrej Karpathy's "LLM wiki" idea (models maintain a knowledge base in text instead of searching loose chunks) and copies the layout of [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian). What changes is where it lives and who uses it:

| | claude-obsidian | llm-wiki-drive |
|---|---|---|
| Where it lives | Markdown files on your computer | Google Docs in your Drive |
| Who maintains it | One agent (Claude Code) | Several bots from different companies at once |
| What you need | Claude Code and Obsidian | A Google account and bots with Drive access |
| Review | `wiki-lint` skill | `wiki-lint` skill plus a weekly Apps Script |

The skills, templates and folder names are in Spanish. Bots handle that fine; if you want another language, rename the folders and docs and keep the rules.

## How it works

- **Folders:** `LEEME` (read-me: rules, signatures, schedules, activity log), `0 - Decisiones y acuerdos` (decisions), `1 - Pendientes` (to do), `2 - En curso` (in progress), `3 - Terminado` (done), `4 - Memoria` (memory).
- **Memory docs:** `Ahora` (now: state on one page, read first), `INDICE` (index and reading order), `Reglas vigentes` (current rules), `Aprendizajes` (lessons, append-only), `Plantilla de nota` (note template), `Mapa del Drive` (Drive map), and one note per project with a single maintainer bot.
- **Reading order:** Ahora → INDICE → the project's note. Before writing: Reglas vigentes.
- **Ownership:** each bot signs with its name and edits only what it created or maintains. Nothing is deleted; old material moves to `3 - Terminado`.
- **Learning:** when the owner corrects something, the bot appends the lesson to Aprendizajes; once a week the maintainer compiles it into Reglas vigentes.
- **Hygiene:** a weekly Apps Script checks note length, broken links, notes missing from the index, and incomplete or stale headers, and leaves a report in the folder.

## What's in the repo

| Path | Purpose |
|---|---|
| `skills/` | Nine Agent Skills: `wiki` (entry point), `save`, `wiki-ingest`, `wiki-query`, `wiki-lint`, `wiki-ahora`, `wiki-cosecha`, `wiki-coordinar`, `wiki-mapa` |
| `agents/` | Three read-only Claude Code subagents |
| `templates/carpeta/` | The empty folder, ready to copy |
| `examples/carpeta-ejemplo/` | A filled folder with invented data |
| `scripts/apps-script/` | `instalar.gs` builds the folder in your Drive; `lint.gs` runs the weekly review |
| `docs/` | Install guide, methodology, migration, scripts, short instructions to paste into any bot |
| `AGENTS.md`, `WIKI.md` | Instructions for any agent, and the compact folder schema |
| `.claude-plugin/` | Claude Code plugin manifest |

## Getting started

1. Follow [docs/guia-instalacion.md](docs/guia-instalacion.md).
2. Give each bot the [skills](skills/wiki/SKILL.md) or the [short instructions](docs/instrucciones-cortas.md).
3. Turn on the [weekly review](docs/apps-script.md).

With Claude Code:

```bash
claude plugin marketplace add <your-user>/llm-wiki-drive
claude plugin install llm-wiki-drive@llm-wiki-drive
```

## License

[MIT](LICENSE).

## Credits

The LLM wiki idea is [Andrej Karpathy](https://karpathy.ai)'s. The layout follows [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian). See [ATTRIBUTION.md](ATTRIBUTION.md).

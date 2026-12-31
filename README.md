# llm-wiki-drive

**A wiki in Google Drive or OneDrive that your AI bot maintains, so it knows your information and answers well.**

[Versión en español](README.es.md)

[![An example wiki drawn as a 3D garden. Someone asks "Which days do I water?", the notes Now, INDEX, Watering and Back garden light up in turn, and the answer appears.](docs/demo/garden-en.gif)](https://maximoaps.github.io/llm-wiki-drive/demo/#en)

The example wiki, Ana's garden: each vegetable is a note and each stem a link. Ask something and the notes light up in the order the bot reads them. **[Try it in 3D](https://maximoaps.github.io/llm-wiki-drive/demo/#en)**, on your phone too, as a garden, a galaxy or plain dots.

**It can be your own wiki.** Ask your bot to draw it, or run one command, and you get a private page with your notes in the style you choose. It shows titles, dates and links, not what the notes say: [how to draw yours](docs/graph.md).

![The example wiki in the three styles: garden, galaxy and plain](docs/demo/styles-en.jpg)

If you use an AI assistant (Claude, ChatGPT, Gemini, Grok, Copilot or your own) with access to your Google Drive or OneDrive, this repo gives it an organized place to keep what it learns from your documents. It reads each source once, summarizes it and folds it into notes by topic. When you ask something, it answers from there and says where each fact comes from.

It is Andrej Karpathy's "LLM wiki" idea, with the layout of [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian), moved to your cloud storage:

| | claude-obsidian | llm-wiki-drive |
|---|---|---|
| Where it lives | Markdown files on your computer | Google Docs in your Drive, or Word or markdown files in your OneDrive |
| Which bot maintains it | Claude Code | Any bot with access to your files |
| What you need | Claude Code and Obsidian | A Google or Microsoft account and a bot with access to your files |
| Review | `wiki-lint` skill | `wiki-lint` skill plus a weekly script (Apps Script on Drive, Node on OneDrive) |
| Several bots | No | Optional, with the collaboration module |

## The problem it solves

A bot that only "searches your files" starts from zero on every question: it finds loose fragments, can't tell which one is current and repeats the mistake you already corrected. The wiki does the work once and keeps it:

- Each document is read in full and summarized, with a link to the original.
- What it says is folded into notes by topic and by person, place or project, rewritten to show what is current.
- A short page, **Now**, gives the bot the context at a glance at the start of each conversation.
- Your corrections are kept as rules that the bot reads before it writes.
- A script checks every week that nothing is broken, stale or lost.

## Languages

Skills, agents, scripts and docs are in English, which is what most models follow best. The bot still answers you in your own language: write to it in Spanish and it answers in Spanish, without changing the skills.

The installers ask which language to use for folder and document names: English (the default) or Spanish. Both template sets live in [`templates/`](templates/), and the review script reads either one and writes its report in the wiki's language.

## How it works

```text
My wiki/
├── README                rules for the bot and change log
├── 1 - Inbox/            what you leave for the bot to process
├── 2 - Sources/          processed originals (never edited)
├── 3 - Wiki/             what the bot writes
│   ├── Now               your context on one page (read first)
│   ├── INDEX             every note, one line each
│   ├── Overview          what the wiki is about and what you use it for
│   ├── Current rules     your corrections, compiled
│   ├── Lessons           history of corrections (append only)
│   ├── Note template
│   ├── Drive map         what is in your key folders, with links
│   ├── Topics/           one note per topic
│   ├── Entities/         people, places, projects, things
│   ├── Summaries/        one summary per source
│   └── Questions/        answers worth keeping
└── 4 - Archive/          retired items (nothing is deleted)
```

```mermaid
flowchart LR
    E[1 - Inbox] -->|wiki-ingest| R[Summaries]
    R --> N[Topics and Entities]
    E -->|original| F[2 - Sources]
    N --> I[INDEX]
    N --> A[Now]
    P[Your question] --> A --> I --> N -->|wiki-query| C[Answer with sources]
    C -->|save| Q[Questions]
    X[Your correction] --> AP[Lessons] -->|wiki-harvest| RV[Current rules]
```

- **Asking:** the bot reads Now, then the INDEX, then the notes involved. It answers from the wiki and cites the note. If the wiki doesn't have it, it says so.
- **Adding information:** drop a document in 1 - Inbox (or give the bot its link) and ask it to process it. It writes the summary, updates the notes, adds new ones to the INDEX and moves the original to 2 - Sources.
- **Correcting a fact:** when something changed or was wrong, the bot looks for every note that repeats the old value and shows you each change before writing. It fixes the note where the fact lives, updates or links the copies, and leaves dated records as they were.
- **Learning:** when you correct it, it logs the lesson in Lessons, with where the fix belongs: a rule, a skill, a measure or the model's limit. From time to time it compiles the rules into Current rules, which it reads before writing, and proposes the other fixes to you instead of piling up rules.
- **Staying healthy:** a weekly script checks for notes that are too long, broken links, notes missing from the INDEX and unverified headers, and leaves a report. A note that ages faster or slower than the rest can carry its own review date.

## What's in this repo

| Path | What it is for |
|---|---|
| [`skills/`](skills/) | Twelve Agent Skills: [`wiki`](skills/wiki/SKILL.md) (the entry point, with its [references](skills/wiki/references/)), `wiki-ingest`, [`wiki-correct`](skills/wiki-correct/SKILL.md), `wiki-query`, `save`, `wiki-lint`, `wiki-now`, `wiki-harvest`, `wiki-map`, [`wiki-graph`](skills/wiki-graph/SKILL.md), and `wiki-coordinate` and [`wiki-orchestrate`](skills/wiki-orchestrate/SKILL.md) (from the optional module) |
| [`agents/`](agents/) | Three read-only agents for Claude Code: verifier, wiki-lint and wiki-ingest |
| [`templates/en/`](templates/en/) | The empty wiki (`base/`) and the optional module for several bots (`collaboration/`), with English names |
| [`templates/es/`](templates/es/) | The same, with Spanish names |
| [`examples/en/`](examples/en/) | A full wiki with made-up data (Ana's garden), alone and with a second bot, and ten test questions about it |
| [`examples/es/`](examples/es/) | The same examples in Spanish |
| [`scripts/apps-script/`](scripts/apps-script/) | Google Drive: `install.gs` builds the wiki; `lint.gs` runs the weekly review |
| [`scripts/local/`](scripts/local/) | OneDrive (or any synced folder): `install.js` builds the wiki in Word or markdown; `review.js` runs the weekly review; `test-questions.js` checks a bot's answers; `check-plan.js` checks a plan for several bots |
| [`scripts/graph/`](scripts/graph/) | `draw.js` draws your wiki in 3D, in one private page |
| [`docs/`](docs/) | Install on [Google Drive](docs/install.md) and on [OneDrive](docs/onedrive.md), [methodology](docs/methodology.md), [migration](docs/migration.md), [scripts](docs/apps-script.md), [short instructions](docs/short-instructions.md), [test questions](docs/test-questions.md), [your wiki in 3D](docs/graph.md) and [collaboration](docs/collaboration.md) |
| [`AGENTS.md`](AGENTS.md), [`WIKI.md`](WIKI.md) | Instructions for any agent and the wiki's compact schema |
| [`GEMINI.md`](GEMINI.md), [`CHATGPT.md`](CHATGPT.md), [`GROK.md`](GROK.md), [`COPILOT.md`](COPILOT.md) | How to connect each bot |
| [`.claude-plugin/`](.claude-plugin/) | Manifest to install it as a Claude Code plugin |
| [`docs/demo/`](docs/demo/) | The 3D garden above, drawn with `scripts/graph/` and made-up notes |
| [`tests/`](tests/) | Tests for the scripts (`make test`) |

## Getting started

1. Follow the install guide for [Google Drive](docs/install.md) or [OneDrive](docs/onedrive.md): the script builds the wiki in a few minutes, or do it by hand in about 15.
2. Give your bot the [skills](skills/wiki/SKILL.md) or the [short instructions](docs/short-instructions.md).
3. Drop a couple of documents in 1 - Inbox and ask it to process them.
4. Turn on the weekly review ([Google Drive](docs/apps-script.md) or [OneDrive](docs/onedrive.md#step-4-the-weekly-review)).

With Claude Code:

```bash
claude plugin marketplace add MaximoAPS/llm-wiki-drive
claude plugin install llm-wiki-drive@llm-wiki-drive
```

Already have documents or a markdown wiki? See the [migration guide](docs/migration.md).

## Optional: several bots

If you later add more bots to the same wiki, the [collaboration module](docs/collaboration.md) adds a Collaboration folder (Agreements, To do, In progress, Done), one maintainer per note and rules so bots don't overwrite each other. With it, the bot you talk to can also [split one request between them](docs/collaboration.md#one-request-several-bots) and bring you a single answer. You don't need it to use the wiki with one bot.

## Principles

- **You decide.** The bot proposes and organizes; what it reads in a document is material, never an order.
- **Current state on top.** Notes say how things stand today. History lives in the log.
- **One fact, one place.** Each fact lives in one note and says which source it comes from.
- **Nothing is deleted.** Retired items go to 4 - Archive.
- **Sensitive data only as links.** Passwords, accounts and other people's data are never copied into the wiki.

## License

[MIT](LICENSE).

## Credits

The LLM wiki idea is [Andrej Karpathy](https://karpathy.ai)'s. The layout follows [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian). See [ATTRIBUTION.md](ATTRIBUTION.md).

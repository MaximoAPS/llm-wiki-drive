# Wiki structure

```text
My wiki/
├── README                 how it works, who maintains it, activity log
├── 1 - Inbox/             what the owner leaves for processing
├── 2 - Sources/           the original material, already processed; not edited
├── 3 - Wiki/              what the bot writes and maintains
│   ├── Now                what the owner is working on and what changed; read first
│   ├── INDEX              every note, by section, with one line and its link
│   ├── Overview           what the wiki is about and how the topics connect
│   ├── Current rules      how to work, compiled from Lessons
│   ├── Lessons            history of corrections; only added to at the end
│   ├── Note template      the header and sections of a note
│   ├── Drive map          what is in the owner's other folders, with links
│   ├── Topics/            ideas, areas and concepts that keep coming back
│   ├── Entities/          people, organizations, projects, places
│   ├── Summaries/         one per processed source
│   └── Questions/         answers worth keeping
└── 4 - Archive/           retired material; nothing is deleted
```

With Spanish names the wiki is the same: `LEEME`, `1 - Entrada`, `2 - Fuentes`, `3 - Wiki` (`Ahora`, `INDICE`, `Panorama`, `Reglas vigentes`, `Aprendizajes`, `Plantilla de nota`, `Mapa del Drive`, `Temas/`, `Entidades/`, `Resúmenes/`, `Preguntas/`) and `4 - Archivo`. The full table is in the `wiki` skill.

## What goes where

| Place | Goes there | Does not go there |
|---|---|---|
| README | Rules, the bot's signature, log | The wiki's content |
| 1 - Inbox | What the owner wants the bot to read | Wiki notes |
| 2 - Sources | The original of each processed source | The bot's changes |
| Now | What the owner is working on, what changed, what is open | History |
| INDEX | One line per note, with a link | The notes' content |
| Overview | The map of topics and how they connect | Detail on each topic |
| Topics, Entities | What holds today, with the source of each fact | Diaries, transcripts |
| Summaries | What a source says, with its link | Unmarked opinions of the bot |
| Questions | A question, the answer and where it comes from | Whole conversations |
| Lessons | Dated corrections and lessons | Work summaries |
| Current rules | The lessons, up to date, no duplicates | Replaced lessons |
| Drive map | Important folders and documents, with links | Copied sensitive data |

## How a source flows

```text
1 - Inbox ──(wiki-ingest)──▶ 2 - Sources
                 │
                 ├──▶ Summaries/<source>
                 ├──▶ Topics/ and Entities/ (updated or created)
                 └──▶ INDEX, Now, Overview if it changed, log
```

A source that already lives in another folder of the drive is not moved: the summary links to it where it is.

## Equivalents in claude-obsidian

| llm-wiki-drive | claude-obsidian |
|---|---|
| 1 - Inbox | `inbox/` |
| 2 - Sources | `.raw/` |
| Now | `wiki/hot.md` |
| INDEX | `wiki/index.md` |
| Overview | `wiki/overview.md` |
| README log | `wiki/log.md` |
| Topics, Entities, Summaries, Questions | `concepts/`, `entities/`, `sources/`, `questions/` |
| Header | YAML frontmatter |

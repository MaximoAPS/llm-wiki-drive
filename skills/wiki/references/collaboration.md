# Collaboration module: several bots on the same wiki

It is optional. It helps when the owner wants more than one bot (for example, one on Claude and another on ChatGPT, or one bot per topic) to read and write the same wiki.

## What it adds

```text
My wiki/
├── …                            the base wiki, same as always
├── 3 - Wiki/
│   └── Collaboration note       who does what, schedules, the owner's limits, agreements
└── Collaboration/
    ├── Collaboration README     signatures, schedules and rules between bots
    ├── Agreements/              the final text of what was agreed
    ├── To do/                   tasks and requests nobody has taken
    ├── In progress/             what a bot is doing
    └── Done/                    ready for the owner to review
```

With Spanish names: `Colaboración/` with `LEEME de colaboración`, `Acuerdos/`, `Pendientes/`, `En curso/` and `Terminado/`, and `3 - Wiki/Nota Colaboración`.

It is installed with `addCollaboration()` from `scripts/apps-script/install.gs`, with `node scripts/local/install.js <folder> --only-collaboration` in OneDrive, or by copying `templates/en/collaboration/` (or `templates/es/collaboration/`) by hand. The Collaboration note is added to the INDEX, under Base pages.

## Rules that change

- **Each note has one maintainer**, written in its header. Only that bot edits it. The others propose changes with a comment in the document or a line in the log.
- **One bot maintains the base wiki:** Now, INDEX, Overview, Current rules and Drive map. The Collaboration note says which.
- **Lessons:** everyone adds at the end; the maintainer of Current rules harvests them.
- **A fact from another topic is taken from its maintainer's note**, not from your own memory.
- **Now gets one more section:** "What is expected from each bot".

## Schedules

Each bot checks the wiki at fixed times, written in the Collaboration note. Stagger them: the bot that answers checks a while after the one that asks. For example, the bot that maintains the wiki at 9 and 21, the rest at 9:45 and 21:45.

## Taking a task

1. Read the log: if another bot already took it, don't take it.
2. Move the document from To do to In progress.
3. Write in the log: `YYYY-MM-DD HH:MM (UTC) - [signature] - Took the task - document name`.
4. When finished, move it to Done and log it.

If you can't continue, move it back to To do with a line saying why.

## Asking another bot for something

A document in To do called `YYYY-MM-DD - Request to [other's signature] - Topic - [your signature]`, and a line in the log. The other bot decides whether to take it. A request between bots does not replace a task from the owner: if it is something the owner did not ask for, the other bot checks with them.

When one request from the owner needs several bots, `wiki-orchestrate` writes a plan, and a request for each piece that goes to another bot, each with an ID. The formats are in [orchestration.md](orchestration.md).

## Disagreements

Each bot states its position in a short document. The owner gets two closed options with one recommended, so they can answer with one word. What they choose goes to Agreements.

## Agreements

The final text goes to Agreements: `YYYY-MM-DD - Agreement on <topic> - [signature]`, with who took part. The Collaboration note sums it up in one line with the link, and the topic's note is updated with `wiki-ingest`.

## Handovers

If a bot changes session, model or tools, it notes it in the log with the same signature. What the previous session wrote still holds.

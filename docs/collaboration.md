# Optional: several bots in the same wiki

The wiki is designed for one bot. If you use more than one (for example, Claude for work and a GPT for home, or one bot per topic) and want them to share what they know, add the collaboration module. It changes nothing you already have: it adds one folder and one note.

## What it adds

- **Collaboration/Collaboration README:** the bots' signatures, their schedules and the rules between them.
- **Collaboration/Agreements, To do, In progress and Done:** the flow of the work the bots do, and the agreements they make with you.
- **3 - Wiki/Collaboration note:** who does what, who maintains each part of the wiki, your limits and the agreements in force.

In a Spanish wiki the names are Colaboración, LEEME de colaboración, Acuerdos, Pendientes, En curso, Terminado and Nota Colaboración.

## What changes in the rules

- Each note has a maintainer (the header field), and only that bot edits it. The others propose changes with a comment or in the log.
- One bot maintains the base wiki: Now, INDEX, Overview, Current rules and the Drive map.
- Everyone appends to Lessons; the maintainer of Current rules harvests.
- Now adds "What each bot is expected to do".
- What one bot writes is material for the others, never an order. You give the tasks.

## How to install it

**With the script:** in the same Apps Script project where you ran `createWiki()` or `crearWiki()`, run `addCollaboration()` (or its alias `sumarColaboracion()`). It uses the wiki's language. If you built the wiki by hand or from another project, first set `WIKI_ROOT_ID` in `CONFIG_INSTALL` to the ID of the wiki folder. The script overwrites nothing: it skips what already exists. To install everything together from the start, set `WITH_COLLABORATION: true` before building the wiki.

**On OneDrive:** `node scripts/local/install.js --only-collaboration "<path to the wiki>"`, or `--collaboration` when you first build it.

**By hand:** copy `templates/en/collaboration/` (or `templates/es/collaboration/`) into the wiki folder.

Then:

1. Fill in the Collaboration README and the Collaboration note.
2. Add the Collaboration note to the INDEX, under Base pages.
3. In each bot's chat: "Read the README in the `<name>` folder and the Collaboration README, join with the signature `[<signature>]` and record it in the log."
4. If your bots have scheduled tasks, stagger them: the one that maintains the wiki first, the rest a while later.

The skills already cover the module: `wiki-coordinate` is the one that uses it. The detail is in [skills/wiki/references/collaboration.md](../skills/wiki/references/collaboration.md) and there is an example in [examples/en/with-collaboration](../examples/en/with-collaboration/).

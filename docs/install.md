# Install guide

This guide is for Google Drive. If you use OneDrive, follow [onedrive.md](onedrive.md): the wiki is the same, and the format and scripts change.

About 15 minutes. You need a Google account and an AI bot that can read and write your Google Drive (Claude with the Google Drive connector, ChatGPT with its connector, Gemini, Grok or a bot of your own).

## 1. Build the folder

### With the script (recommended)

1. Go to [script.google.com](https://script.google.com) and create a new project. Name it `llm-wiki-drive`.
2. In **Project settings**, tick "Show appsscript.json manifest file in editor" and choose your time zone.
3. Create four script files and paste the contents of:
   - `scripts/apps-script/language.gs`
   - `scripts/apps-script/templates.gs`
   - `scripts/apps-script/install.gs`
   - `scripts/apps-script/lint.gs`
4. To change the folder's name or where it goes, set `FOLDER_NAME` or `PARENT_FOLDER_ID` in `CONFIG_INSTALL`, at the top of `install.gs`. To add the module for several bots right away, set `WITH_COLLABORATION: true`.
5. Choose the language for folder and document names, then pick the function and press **Run**:
   - `createWiki` builds it with English names (My wiki, README, 1 - Inbox, Now, INDEX…).
   - `crearWiki` builds it with Spanish names (Mi wiki, LEEME, 1 - Entrada, Ahora, INDICE…).

   Google will ask for permission to use your Drive and Docs: it is your own script, running under your account.
6. The **Execution log** shows the link to the new folder.

The bot answers you in your language either way: the names only decide what you see in Drive.

### By hand

1. Create a folder, for example `My wiki`.
2. Inside it, create `1 - Inbox`, `2 - Sources`, `3 - Wiki` and `4 - Archive`. Inside `3 - Wiki`, create `Topics`, `Entities`, `Summaries` and `Questions`.
3. Copy each file from `templates/en/base/` into a Google Doc with the same name, in the same folder. Lines that start with `>` are notes for you: don't copy them.

For Spanish names, use `templates/es/base/` instead.

## 2. Fill in your details

In the new docs, replace what is between `<>`:

- **README:** your name, your bot's name and signature (for example `[Assistant]`), and your time zone.
- **Overview:** what you use the wiki for, in two or three sentences. This is what helps the bot most to understand what matters to you.

The bot fills in the rest as it works.

## 3. Connect your bot

| If the bot… | Do this |
|---|---|
| Loads skills (Claude Code, Claude with skills, others with Agent Skills) | Install the skills in `skills/` (see below) |
| Has custom instructions (GPT, Gem, Grok project, Claude project) | Paste the block from [short-instructions.md](short-instructions.md) |

Then, in the chat: "Read the README in the `<name>` folder and build the Drive map with my important folders."

### Claude Code

```bash
claude plugin marketplace add MaximoAPS/llm-wiki-drive
claude plugin install llm-wiki-drive@llm-wiki-drive
```

The skills show up as `/llm-wiki-drive:wiki`, `/llm-wiki-drive:wiki-ingest`, and so on. Claude Code needs a Google Drive connector to read and write the folder.

### Claude (app) with skills

Upload each folder in `skills/` as a custom skill (zipped) from the skills section of Claude's settings.

### ChatGPT, Gemini, Grok and Copilot

See [CHATGPT.md](../CHATGPT.md), [GEMINI.md](../GEMINI.md), [GROK.md](../GROK.md) and [COPILOT.md](../COPILOT.md).

## 4. Fill it

The wiki is worth what it holds. To start:

1. Drop three or four things you use often in **1 - Inbox**: a PDF, a work doc, notes, a link pasted in a doc.
2. Ask the bot: "Process what's in the Inbox."
3. Check the summaries and notes it created. If something is wrong, correct it in the chat: the bot logs it in Lessons.

From then on, whenever something is worth keeping, drop it in the Inbox or tell the bot "save this to the wiki".

## 5. Turn on the weekly review

In the Apps Script project:

1. If you built the folder by hand, set `WIKI_FOLDER_ID` in `CONFIG` in `lint.gs` (the ID of `3 - Wiki`). If you used `createWiki()` or `crearWiki()`, it is already set.
2. Run `reviewWiki` once, to grant the permissions and see the first report.
3. Run `installWeeklyTrigger`. From then on it runs by itself on Monday mornings (in the project's time zone).

The report appears at the wiki's root as `YYYY-MM-DD - Weekly wiki review - [Lint]` (or `AAAA-MM-DD - Revisión semanal de la wiki - [Lint]` in a Spanish wiki). The bot reads it with the `wiki-lint` skill. More detail in [apps-script.md](apps-script.md).

If your bot has scheduled tasks, you can give it a weekly one: "Read the latest review report of my wiki, fix what needs fixing, harvest Lessons into Current rules and rewrite Now."

## Optional: more than one bot

If you want several bots to use the same wiki, see [collaboration.md](collaboration.md).

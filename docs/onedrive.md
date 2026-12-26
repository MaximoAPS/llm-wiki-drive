# The wiki in OneDrive

The wiki is the same as in Google Drive: same folders, same notes, same rules and the same skills. What changes is how it is built, which format the documents are in and how the weekly review runs.

| | Google Drive | OneDrive |
|---|---|---|
| Documents | Google Docs | Word (.docx) or markdown (.md) |
| Building the wiki | `install.gs` (Apps Script) | `scripts/local/install.js` on the synced folder |
| Weekly review | `lint.gs` with a trigger | `scripts/local/review.js` with the task scheduler |
| Where the script runs | In Google, without your computer | On your computer |

## Why on your computer

OneDrive has no direct equivalent of Apps Script for Word documents. Power Automate can schedule flows on OneDrive, but reading the text of a Word file from a flow depends on connectors that not every account has. The simplest option that works the same for everyone is to work on the folder the OneDrive app syncs: whatever the script creates there, the app uploads by itself.

For the same reason, these scripts work just as well with Dropbox, iCloud Drive or Google Drive for desktop.

## What you need

- The OneDrive app on your computer, signed in.
- [Node.js](https://nodejs.org) 18 or newer.
- This repo on your computer: on GitHub, **Code > Download ZIP**, or `git clone`.

The scripts install nothing and don't connect to the internet, except `review.js` with `--external-links`.

## Step 1: build the wiki

Open a terminal in the repo's folder and run it with your OneDrive's path:

```bash
# Windows
node scripts/local/install.js "C:\Users\<your user>\OneDrive"

# macOS
node scripts/local/install.js ~/Library/CloudStorage/OneDrive-Personal
```

The script asks which language to use for folder and document names: **1** for English (the default) or **2** for Spanish. You can skip the question with `--language en` or `--language es`. The bot answers you in your language either way.

It creates **My wiki** (or **Mi wiki**) with the folders and documents from [`templates/en/base/`](../templates/en/base/) or [`templates/es/base/`](../templates/es/base/). If a folder with that name already exists, it stops without touching anything.

Options:

- `--name "Another name"` for the folder.
- `--format md` for markdown notes instead of Word. Worth it if your bot works on the folder on your computer (see step 3).
- `--collaboration` to add the [module for several bots](collaboration.md) from the start, or `--only-collaboration` to add it to a wiki that already exists (it uses that wiki's language).

You can also build it by hand: create the folders and copy each template into a Word document with the same name, as in the [Google Drive guide](install.md#by-hand).

In File Explorer (or the Finder), right-click **My wiki** and choose **Always keep on this device**. That way the script and the bots that work on your computer can read everything.

## Step 2: fill in the README and the Overview

Same as in Google Drive: open **README** and **3 - Wiki > Overview**, and replace what is between `<>` with your details and your bot's.

## Step 3: connect the bot

Choose by how you use your bot:

- **A bot that works on your computer** (Claude Code, Claude Desktop with file access, Codex, Gemini CLI or another agent). This is the most complete path: it reads and writes the folder with any kind of OneDrive account. Give it access to the wiki folder and the [skills](../skills/wiki/SKILL.md). On this path, `--format md` is the most convenient.
- **Claude with the Microsoft 365 connector.** It reads and searches OneDrive. According to [Anthropic's documentation](https://claude.com/docs/connectors/microsoft/365), it needs a work or school account (a personal outlook.com or hotmail.com account won't do), an admin has to approve it, and writes go to SharePoint only if the admin allows them.
- **ChatGPT, Copilot or another bot with a OneDrive connector.** Connect OneDrive in the bot and check whether the connector can write or only read. If it only reads, the bot can answer from the wiki, but processing sources and updating notes will be up to you or to a bot on your computer.

For bots that don't load skills, use the [short instructions](short-instructions.md): they work the same, because the folder and document names are the same.

## Step 4: the weekly review

Try it once by hand:

```bash
node scripts/local/review.js "C:\Users\<your user>\OneDrive\My wiki"
```

It leaves a document `YYYY-MM-DD - Weekly wiki review - [Lint]` at the wiki's root, in the wiki's language, with the same checks as `lint.gs`: long notes, incomplete headers, notes not verified, stale or past their own Review by date, archived notes, notes missing from the INDEX, broken links, repeated titles and notes that lost links since the last report. It doesn't edit any note. It also warns about any document it couldn't open. Like `lint.gs`, it orders the findings by severity, gives a health score compared with the last report it left at the wiki's root, skips the findings listed under Accepted exceptions in Current rules and ends with a `lint-data:` line of JSON for other bots (see [apps-script.md](apps-script.md#how-the-report-reads)).

Options: `--external-links` also checks web pages, `--max-words N` changes the longest a note can be, `--format docx|md` picks the report's format, `--language en|es` forces the language and `--no-report` only prints it. OneDrive, SharePoint and Google links ask for a sign-in, so they aren't checked.

To make it run by itself once a week:

- **Windows.** Create a file `review-wiki.bat` with this line, changing the paths:

  ```bat
  node "C:\path\to\llm-wiki-drive\scripts\local\review.js" "C:\Users\<your user>\OneDrive\My wiki"
  ```

  And schedule it, for example on Mondays at 10:

  ```bat
  schtasks /Create /SC WEEKLY /D MON /ST 10:00 /TN "Wiki review" /TR "C:\path\to\review-wiki.bat"
  ```

- **macOS or Linux.** Add a line with `crontab -e`:

  ```bash
  0 10 * * 1 /usr/local/bin/node /path/to/llm-wiki-drive/scripts/local/review.js "$HOME/Library/CloudStorage/OneDrive-Personal/My wiki"
  ```

  If macOS doesn't let `cron` read the OneDrive folder, run the command by hand now and then, or ask your bot for the `wiki-lint` skill.

The computer has to be on at that time. If it isn't, the task runs next time.

## Moving from Google Drive to OneDrive

Download the wiki folder from Google Drive (Google Docs download as Word), copy it to your OneDrive folder and run `review.js` to see which links still point to Google. Links between notes have to be redone by hand.

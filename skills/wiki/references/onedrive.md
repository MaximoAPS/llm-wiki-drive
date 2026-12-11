# The wiki in OneDrive

The wiki works the same in OneDrive as in Google Drive: same folders, same names, same rules. What changes is the document format, the tools and the review script.

## Format

- **Word documents (.docx)**, if the owner uses Word or the bot works with a cloud OneDrive connector. It is what `scripts/local/install.js` builds by default.
- **Markdown (.md)**, if the bot works on the synced folder on the computer (Claude Code, Claude Desktop with file access, Codex, Gemini CLI). It is claude-obsidian's format and the easiest for an agent.

Don't mix formats unless the owner asks. If there are already notes in one format, keep using it.

## Tools

- **OneDrive or Microsoft 365 connector in the cloud.** Use it to search and read. Before promising changes, check whether the connector can write: some only read, and others write only to SharePoint or as far as the account's administrator allows. If you can only read, tell the owner.
- **Synced folder.** If you have file access on the owner's computer, work on the wiki folder inside the OneDrive folder. The OneDrive app uploads the changes by itself.
- **Online-only files.** If a file won't open or looks empty from the computer, it may be "online-only". Ask the owner to mark the wiki folder with "Always keep on this device".

## Links

- Between wiki notes, in markdown, use relative paths: `[Watering](../Topics/Watering.md)`.
- In Word, a OneDrive share link works, but don't create new share links: that is sharing, and only the owner decides it.
- A link to a OneDrive folder or file in the Drive map is written as the owner sees it in their browser.

## Weekly review

Instead of `lint.gs`, the owner runs `scripts/local/review.js` on the synced folder (see [docs/onedrive.md](../../../docs/onedrive.md)). The report is left at the root of the wiki, named like the Drive one: `YYYY-MM-DD - Weekly wiki review - [Lint]` (in Spanish wikis, `Revisión semanal de la wiki`).

## Creating a new note

Copy **Note template** to the right subfolder, rename it with the note's title and fill it in. In Word, copy the file; don't build it from scratch, so it keeps its styles.

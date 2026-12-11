# Migration

## From loose documents in your Drive

Don't move everything into the wiki. The idea is that the wiki knows what is where, and reads in depth what you use most.

1. **Build the wiki** (see [install.md](install.md)).
2. **Drive map first.** Ask the bot to list your important folders, with links. That way it knows where to look without moving anything.
3. **Process a little at a time.** Start with the three or four docs you use most: drop them in 1 - Inbox, or ask it to process them where they are (it links them, it doesn't move them).
4. **Correct in the chat.** What you correct goes into Lessons and, after the first harvest, into Current rules.
5. **Finally, the review script.** The first report will have findings: that's normal.

## From a folder several bots already use

If you already have a shared folder with bots working in it, build the base wiki next to it (or inside it) and add the collaboration module ([collaboration.md](collaboration.md)). Signatures already in use don't change. Existing docs are moved only if the owner approves; if not, they stay where they are and are linked from the notes.

## From a Spanish wiki built with an earlier version

Nothing needs to move. The skills recognize the Spanish names (LEEME, Ahora, INDICE…) and the review script detects them. If you used the old Apps Script files, replace them with `language.gs`, `templates.gs`, `install.gs` and `lint.gs`, and run `installWeeklyTrigger()` again (the old `revisarWiki()` trigger is replaced).

## From claude-obsidian (or another markdown wiki)

| claude-obsidian | llm-wiki-drive |
|---|---|
| `inbox/` | 1 - Inbox |
| `.raw/` | 2 - Sources |
| `wiki/hot.md` | Now |
| `wiki/index.md` | INDEX |
| `wiki/overview.md` | Overview |
| `wiki/log.md` | README log |
| `wiki/concepts/` | Topics |
| `wiki/entities/` | Entities |
| `wiki/sources/` | Summaries |
| `wiki/questions/` | Questions |
| YAML frontmatter | The note's header |
| `/wiki-lint` | `lint.gs` + the `wiki-lint` skill |

To move notes to Google Drive: upload each `.md` and open it with Google Docs (Drive converts the markdown). In OneDrive you can keep them as `.md` (see [onedrive.md](onedrive.md)). Replace the frontmatter with the header and the `[[wikilinks]]` with links to the docs.

## Between Google Drive and OneDrive

See [onedrive.md](onedrive.md#moving-from-google-drive-to-onedrive). The other way round: upload the `.docx` files to Google Drive and open them with Google Docs; the folder and document names are the same.

## To another tool

In Google Drive, each doc downloads as `.md` (File > Download > Markdown), or the whole folder with Google Takeout. In OneDrive they are ordinary Word or markdown files.

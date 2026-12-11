---
name: wiki-map
description: "Build and maintain the Drive map: the wiki document that says what is in each important folder of the owner's Google Drive or OneDrive, with links, so the bot knows where to look without going through everything. Triggers: Drive map, where is, what is in my Drive, what is in my OneDrive, update the map."
---

# Keeping the Drive map

The wiki does not copy the whole drive. The map tells the bot where each thing is, so it opens it when a question calls for it. In a wiki with Spanish names it is called **Mapa del Drive**.

Write it in the language the wiki's notes use; talk to the owner in their language.

## How to build it

1. List the top-level folders of the owner's drive and the ones they point out as important. There is no need to go through everything.
2. For each folder: name, what it has in one line, and the link.
3. Add the standalone documents that are used often.
4. Note what is **not** in the drive and where it is (for example, "invoices live in another tool").
5. If a folder has material worth bringing into the wiki, suggest it to the owner: it can go to 1 - Inbox or be processed where it is with `wiki-ingest`.

## Sensitive material

If a folder has personal data, passwords, identity documents, accounts, health data or other people's information, it is named and linked with the mark "sensitive: open only if the task requires it". **Nothing from inside it is ever copied.** If you are not sure, treat it as sensitive.

## When to update it

When the owner creates, moves or renames an important folder, or when the weekly review finds broken links in the map. Update the header and log it.

---
name: save
description: "Save something from this conversation into the wiki in Google Drive or OneDrive: an answer worth keeping, a decision, an explanation, a list, a plan. Leaves it as a note with its header in the right subfolder, and adds it to the INDEX and the log. Triggers: save it, save this to the wiki, write this down, remember this, add it to my notes."
---

# Saving something from the conversation

Talk to the owner in their language. Write the note in the language the wiki's notes already use, unless the owner asks otherwise. Folder names may be English or Spanish (see the table in the `wiki` skill).

1. **Check whether there is already a note.** Look in the INDEX. If the topic already has a note, don't create another: update it with `wiki-ingest`.
2. **Pick the subfolder of 3 - Wiki.**
   - A question with its answer: **Questions/**, with the question as the title.
   - An idea, an area or a concept: **Topics/**.
   - A person, organization, project or place: **Entities/**.
   - A preference or a correction about how to work: it is not a note, it is an entry in Lessons (`wiki-harvest`).
3. **Write it** with the Note template, in your own words. What holds goes on top. No transcripts or chat dumps. In "Sources", where it comes from: "Conversation with the owner, YYYY-MM-DD" and the documents you used. If the answer will stop being true on a known date, set "Review by" ([header.md](../wiki/references/header.md#review-by)).
4. **Nothing sensitive:** passwords, accounts, identity documents or other people's data go only as links, or not at all.
5. **Add it to the INDEX**, in its section, with one line.
6. **Close it** with `Change YYYY-MM-DD HH:MM (UTC) - [signature]: created.` and a line in the README's log.

Don't share the document with anyone. If the owner wants someone else to see it, they share it.

## With the collaboration module

Work for another bot to take is not a note: it goes to **Collaboration/To do** as a document `YYYY-MM-DD - Topic - [signature]`. Something finished for the owner to review goes to **Collaboration/Done**. See `wiki-coordinate`.

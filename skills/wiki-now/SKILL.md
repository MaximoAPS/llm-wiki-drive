---
name: wiki-now
description: "Rewrite the Now page of the wiki in Google Drive or OneDrive: what the owner is working on, what changed recently and what is still open, on one page, so the bot starts every conversation without rereading everything. Triggers: update Now, what am I working on, what changed, summarize the state."
---

# Keeping the Now page

Now is the first thing the bot reads. If it is right, there is no need to reread the log or the notes to know where to pick up. It is the equivalent of `hot.md` in claude-obsidian. In a wiki with Spanish names it is called **Ahora**.

Write it in the language the wiki's notes use; talk to the owner in their language.

## When

At the end of a work session that changed something, after processing sources, or when the owner tells you what they are working on.

## How

1. Read the README's log from the last line the previous version of Now says it considered.
2. Read the notes that changed.
3. **Replace the whole page.** Nothing is appended at the bottom: it is rewritten.
4. Three sections, in this order:
   - **What the owner is working on:** the active topics or projects, one line each, with a link to its note.
   - **What changed recently:** what is new, one line per topic.
   - **What is still open:** unanswered questions, contradictions between sources, decisions waiting for the owner. Whatever has a deadline goes first.
5. On top: the header, and the line "Last log line considered: …".
6. One page at most. What doesn't fit goes in the topic's note, and Now links to it.
7. A line in the log.

## What does not go there

History, long explanations, the notes' content, sensitive data.

## With the collaboration module

Only its maintainer edits it. A fourth section is added, **What is expected from each bot**: one line per signature ("nothing pending" counts too).

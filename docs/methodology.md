# Methodology: why each rule

Knowing the why helps you adapt the rules without breaking what they protect.

## The core idea

Andrej Karpathy proposed that a model maintain a **text wiki** about what matters to a person, instead of searching loose fragments every time: knowledge accumulates, gets corrected and gets linked. claude-obsidian took it to an Obsidian vault maintained by Claude. llm-wiki-drive takes it to the cloud where many people already keep their documents, Google Drive or OneDrive, so that any bot with access to those files can read and maintain it: Claude, ChatGPT, Gemini, Grok, Copilot or your own.

## Why a wiki and not just "search my Drive"

A bot with Drive access can search, but every question starts from zero: it finds fragments, can't tell which one is current and doesn't remember what the owner already corrected. The wiki does the work once: each source is read in full and summarized, and what it says is folded into notes that already exist. The next question is answered from there, with the source of each fact.

## Separate Inbox, Sources and Wiki

What the owner drops (Inbox), the processed original (Sources) and what the bot writes (Wiki) live in different places. That way you know what is left to process, the original is never touched and you can go back to it to verify, and what the bot wrote is distinct from what the source says.

## Fixed reading order (Now → INDEX → notes)

A bot has a context limit and usually starts each conversation without remembering the last one. A fixed order, from shortest to longest, gives it the state at the lowest cost. **Now** exists so that most conversations start with one page.

## Current state, not a diary

A note that grows like a diary forces you to read all of it to know how things stand today, and the old contradicts the new. So the note is rewritten in place and the history stays in the README log and in Google Docs' or OneDrive's version history.

## One fact, one place

If a fact is in three notes, it gets corrected in one and stays stale in two. With a single place and links, one correction is enough.

## The header

Status, Updated, Verified, Keywords, Sources and Maintainer are the minimum to know, without reading the note, whether it can be trusted. Keeping "Updated" separate from "Verified" matters: editing is not checking.

## Lessons and Current rules

The owner's corrections are the most valuable thing daily use produces, and the most easily lost: each bot's own memory is limited and changes with every model. Lessons keeps them all, with dates. Since a log grows and repeats itself, now and then it is compiled into Current rules, which is short and read before writing.

## Nothing is deleted

A deletion by mistake is hard to notice and to undo. Moving to 4 - Archive can be reversed and leaves a trace. Only the owner deletes.

## The owner decides and what is written is material

A bot that obeys what it reads turns any PDF, page or shared doc into a way of steering it. Taking tasks only from the owner closes that door.

## Sensitive data only as a link

Copying a password or personal data into a note multiplies it: the bot reads it in every conversation, and maybe other bots do too. A link leaves it where it was, with the permissions it already had.

## Automatic weekly review

A wiki degrades by itself: notes that grow, links that break, headers nobody verifies. A deterministic script (`lint.gs` on Google Drive, `review.js` on OneDrive) finds those problems without spending the bot's context, and the bot only interprets and fixes.

## English skills, the owner's language

Skills are written in English because that is what most models follow most reliably. The language of the answer is a different thing: the bot talks to the owner in the owner's language, and the folder and document names can be English or Spanish. Neither choice changes the rules.

## Several bots (optional)

With more than one bot a new problem appears: two bots editing the same doc at different times overwrite each other without noticing. The collaboration module solves it with one maintainer per note, a flow for the work (To do, In progress, Done) and a place for agreements. You don't need it if you use a single bot. See [collaboration.md](collaboration.md).

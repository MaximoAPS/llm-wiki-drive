# Lessons

> Template. Copy it to a document (Google Doc or Word) called **Lessons** inside **3 - Wiki**. Delete these quoted lines.

Status: current
Updated: <YYYY-MM-DD>
Verified: <YYYY-MM-DD>
Keywords: lessons, corrections, feedback
Sources: —
Maintainer: [<signature>]

History of lessons. Entries are added **at the end**. Nothing is deleted or edited: if a lesson gets outdated, a new one is added saying it replaces it. The compiled version is in **Current rules**.

## When to add one

- The owner corrected something and the correction applies next time too.
- Something went wrong and it became clear why.
- The owner said how they prefer something.

Do not log the obvious, what is already in Current rules, or a summary of what was done.

## Format

`YYYY-MM-DD HH:MM (UTC) - [signature] - What happened, in one line. Rule already there: no / yes: which. Fix type: rule / skill / measure / model. Proposed fix: one sentence that can be followed.`

The fix has to work without context. "Be more careful with dates" does not help; "Before answering, check each date against the calendar" does.

**Fix type** says where the mistake gets fixed, because a rule does not fix everything:

- **rule:** nobody told the bot, or the rule sits where it is not read. Write, move or delete a line in Current rules.
- **skill:** the bot knew, but a step, a tool or a check failed. Change the skill, the instructions or the script.
- **measure:** nothing showed the mistake. Add a check, a field or a count.
- **model:** beyond the model even with the rule read. Split the task or hand the exact part to a tool.

Every fix, even a small one that needs no yes from the owner, goes in **Proposed fix**; the harvest routes it to its place. It is not applied loose from the entry.

**Rule already there** helps pick the type: no → usually rule; yes but not read → rule (move it); yes and read → skill (or model if it keeps failing).

## Entries

- (Example, delete it when you add the first entry.) 2026-01-05 13:20 (UTC) - [Assistant] - The owner corrected a summary that mixed up two meetings on the same day. Rule already there: no. Fix type: rule. Proposed fix: at the top of a summary, write the date, time and exact title of what is being summarized.
- (Example, delete it when you add the first entry.) 2026-01-12 09:05 (UTC) - [Assistant] - I gave a meeting time from an old summary and the meeting had moved, though I had read the rule. Rule already there: yes: check each date against the calendar. Fix type: skill. Proposed fix: in wiki-query, open the calendar event itself, not a summary of it, before giving a date or time.

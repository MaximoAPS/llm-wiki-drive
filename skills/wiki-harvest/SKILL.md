---
name: wiki-harvest
description: "Log a correction or a preference from the owner in Lessons, and compile the new entries into Current rules, without duplicates, so the bot does not repeat the mistake. Triggers: log the lesson, I corrected you, remember that I prefer, from now on, weekly harvest, update Current rules."
---

# Lessons and Current rules

**Lessons** is the history: lessons are added at the end and nothing is deleted. **Current rules** is the up-to-date version: one rule per line, no duplicates, which the bot reads before writing. In a wiki with Spanish names they are **Aprendizajes** and **Reglas vigentes**.

Write the entries in the language the wiki's notes use; talk to the owner in their language.

## Logging a lesson

Log one when:

- the owner corrected something and the correction applies next time too;
- the owner said how they prefer something ("dates always with the day of the week");
- something went wrong and it became clear why.

Don't log the obvious, what is already in Current rules, or a summary of what you did.

At the end of Lessons, one line:

```text
YYYY-MM-DD HH:MM (UTC) - [signature] - What happened, in one line. Proposed rule: one sentence that can be followed.
```

The rule has to work without context. "Be more careful with dates" does not help. "Before answering, check each date against the calendar" does.

Never delete or edit an entry. If a lesson gets outdated, log a new one that says which it replaces.

## Harvest (once a week, or when there are several new entries)

1. Read the Lessons entries after the last harvest.
2. For each one:
   - If there is already the same rule, don't add another; note it under "Duplicates and replacements".
   - If it replaces a rule, change the rule and note it under "Duplicates and replacements".
   - If it is new, add it to the right section: `(YYYY-MM-DD) rule.` With the oldest date if it was repeated.
3. If a rule clashes with another or with something the owner asked, don't resolve it yourself: it goes to Now, under "What is still open".
4. Update the header and log the harvest.

## With the collaboration module

Every bot adds to Lessons, with its signature; rules carry `(YYYY-MM-DD, [signature])`. Only the maintainer of Current rules harvests. If a rule should change some bot's instructions, it is proposed to the owner in a document in Collaboration/To do.

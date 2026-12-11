---
name: wiki-harvest
description: "Log a correction or a preference from the owner in Lessons, classify each new entry by where it gets fixed (rule, skill, measure or model) and route it: rules go into Current rules, without duplicates; the rest is proposed where it belongs, so the bot does not repeat the mistake and the rule set does not bloat. Triggers: log the lesson, I corrected you, remember that I prefer, from now on, weekly harvest, update Current rules."
---

# Lessons and Current rules

**Lessons** is the history: lessons are added at the end and nothing is deleted. **Current rules** is the up-to-date version: one rule per line, no duplicates, which the bot reads before writing. In a wiki with Spanish names they are **Aprendizajes** and **Reglas vigentes**.

Write the entries in the language the wiki's notes use; talk to the owner in their language.

Not every mistake is fixed with a rule. A rule only helps when nobody told the bot something it had to follow. If the rule was there and the bot didn't read it, if a tool failed, if nothing showed the mistake, or if the task is beyond the model, adding a rule fixes nothing and makes the rule set longer, which is exactly what makes rules go unread. So each lesson says where it gets fixed.

## Fix types

| Type | What went wrong | Where the fix goes |
|---|---|---|
| **rule** | Nobody told the bot; or the rule contradicts another; or it exists but sits where the bot doesn't read it before acting | Current rules: write, move or delete a line. Not always add |
| **skill** | The bot knew what to do but the procedure failed: a step skipped, a tool misused, a result not checked | The skill, the bot's instructions or the script. Not a rule |
| **measure** | Nothing showed the mistake until much later | A check, a field or a count (in the review script or a note). Not a rule |
| **model** | Beyond what the model does reliably, even with the rule present and read | Split the task into smaller steps, or hand the exact part to a deterministic tool (a script, a calculation, a search) |

Quick test with the field **Rule already there**:

- **No:** usually **rule**.
- **Yes, but it wasn't read before acting:** **rule**, moving it to where it is read (Current rules, Now, the skill's first step). Don't write it a second time.
- **Yes, and it was read:** **skill**. If it keeps failing after the skill changed, **model**.
- On top of any of these, if the mistake went unnoticed for a long time, also log a **measure**.

## Logging a lesson

Log one when:

- the owner corrected something and the correction applies next time too;
- the owner said how they prefer something ("dates always with the day of the week");
- something went wrong and it became clear why.

Don't log the obvious, what is already in Current rules, or a summary of what you did.

At the end of Lessons, one line:

```text
YYYY-MM-DD HH:MM (UTC) - [signature] - What happened, in one line. Rule already there: no / yes: which. Fix type: rule / skill / measure / model. Proposed fix: one sentence that can be followed.
```

The fix has to work without context. "Be more careful with dates" does not help. "Before answering, check each date against the calendar" does. For a skill, name the skill and the step; for a measure, say what gets counted or checked and where.

Every fix goes through the Proposed fix field, small ones included. Even a small, operational change that needs no yes from the owner is proposed there, not applied loose from the entry: the harvest routes it to its place. That way a single step decides where each fix lives.

Never delete or edit an entry. If a lesson gets outdated, log a new one that says which it replaces.

## Harvest (once a week, or when there are several new entries)

1. Read the Lessons entries after the last harvest.
2. Classify each one. If it has no fix type or no "Rule already there" (older entries), assign them yourself with the quick test above; don't edit the entry, write the type where you route it. If you can't tell, it goes to Now, under "What is still open".
3. Route each one by its type:
   - **rule:**
     - If there is already the same rule, don't add another; note it under "Duplicates and replacements". If the mistake happened anyway, the rule is not being read: move it to where it is read, or reclassify the lesson as skill.
     - If it replaces a rule, change the rule and note it under "Duplicates and replacements".
     - If it is new, add it to the right section: `(YYYY-MM-DD) rule.` With the oldest date if it was repeated.
   - **skill:** don't add a rule. Write the proposed change (which skill or instructions, which step) in Now, under "What is still open". Changing a skill or a bot's instructions needs the owner's yes.
   - **measure:** don't add a rule. Propose the check, field or count in Now, under "What is still open", and say where it would live (the review script, a note's header, the log).
   - **model:** don't add a rule. Propose how to split the task, or which tool does the exact part, in Now, under "What is still open".
4. If a rule clashes with another or with something the owner asked, don't resolve it yourself: it goes to Now, under "What is still open".
5. Update the header and log the harvest, with the count by type: `Harvest: 3 rule, 1 skill, 0 measure, 0 model`. If skills keep piling up and rules don't, the rules are fine and the procedures are what need work.

## With the collaboration module

Every bot adds to Lessons, with its signature; rules carry `(YYYY-MM-DD, [signature])`. Only the maintainer of Current rules harvests. A skill, measure or model fix for some bot, or anything that should change some bot's instructions, is proposed to the owner in a document in Collaboration/To do, addressed to that bot. Each bot changes only its own skills and instructions, after the owner's yes.

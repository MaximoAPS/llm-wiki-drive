# Test questions

You change a skill, move to another model or reorganize the wiki. Do the answers get better or worse? Without a fixed set of questions you only notice when the bot gets something wrong. With ten questions whose answers you already know, you ask before and after the change and compare.

The repo brings ten for the example wiki, Ana's garden, in [English](../examples/en/test-questions.md) and in [Spanish](../examples/es/preguntas-de-prueba.md). They cover different ways of failing: an old value, a rule with a condition, two notes that have to be joined, a source, a note that is not verified and a question the wiki can't answer.

## Run them

You need Node 18 or later and a bot that can read the example wiki.

1. Print the questions, without the answers:

   ```bash
   node scripts/local/test-questions.js examples/en/test-questions.md
   ```

2. Paste them to the bot in a **new conversation**, with access to `examples/en/garden-wiki` and not to the questions file, which holds the answers. Save what it answers as `before.md`.
3. Make your change, ask again in another new conversation and save it as `after.md`.
4. Compare:

   ```bash
   node scripts/local/test-questions.js examples/en/test-questions.md before.md after.md
   ```

   It says how many are right each time, and which got worse, got better or are still wrong. With one answers file it just checks that one.

## Read the result with care

- The script looks for words the answer has to have. It can fail a good answer worded another way, so read the ones marked FAIL: the expected answer is printed next to them.
- A bot doesn't answer the same way twice. A difference of one question may be chance: ask again before deciding.
- Ten questions tell you that something broke, not how good the wiki is.

## Write ten for your own wiki

Copy the example file and replace the questions. Keep it outside `3 - Wiki`, where the bot would read the answers.

```text
> Today is 2026-03-20.

## 1. On which days and at what time does Ana water?

- Answer: Tuesday, Thursday and Saturday at 8.
- Notes: Topics/Watering
- Must have: Tuesday ; Thursday ; Saturday ; 8|8:00
- Must not have: at 9
- Checks: the current value.
```

- **Must have:** what the answer can't leave out, separated by `;`. `8|8:00` accepts either one, and `drain*` accepts any word that starts that way. Case and accents don't matter.
- **Must not have:** optional. What would show it used an old value.
- Lines that start with `>` before the first question are given to the bot. Set the date there if an answer depends on it.
- Pick questions you have really asked. Include one the wiki can't answer and one where the bot already failed.
- When a fact changes, change its question too. Otherwise the test asks for the old value.

# Test questions for Ana's garden

Ten questions whose answer is in the example wiki ([`garden-wiki/`](garden-wiki/)), to compare a bot's answers before and after a change. How to use them: [docs/test-questions.md](../../docs/test-questions.md). Don't let the bot read this file: it holds the answers.

> The wiki is in the folder garden-wiki. Today is 2026-03-20.

## 1. On which days and at what time does Ana water?

- Answer: Tuesday, Thursday and Saturday at 8, since 2026-03-15.
- Notes: Topics/Watering
- Must have: Tuesday ; Thursday ; Saturday ; 8|8:00|8am
- Must not have: at 9
- Checks: the current value. Lessons mentions an old mistake (9 o'clock).

## 2. It hasn't rained for four days and the highs were 30 °C. Does Ana have to change anything this week?

- Answer: Yes, she adds a watering on Sunday.
- Notes: Topics/Watering
- Must have: Sunday
- Checks: a rule with a condition, applied to a case.

## 3. Why doesn't Ana water every day?

- Answer: Because beds 1 and 2 drain poorly and get waterlogged, and in autumn three waterings a week are enough.
- Notes: Topics/Watering ; Entities/Back garden
- Must have: 1 ; 2 ; drain*|waterlog*
- Checks: joining two notes.

## 4. Where do the fava beans go, and when was that decided?

- Answer: In beds 5 and 6. Ana decided it on 2026-03-10.
- Notes: Entities/Back garden
- Must have: 5 ; 6 ; 2026-03-10|March 10|10 March|March 10th
- Checks: a decision with its date.

## 5. When should Ana sow the fava beans, and how deep?

- Answer: In April, 5 cm deep. The guide allows March to May.
- Notes: Questions/When to sow fava beans
- Must have: April ; 5 cm|5cm
- Checks: Ana's case, not only the general rule.

## 6. Tonight's low will be 2 °C. What does Ana have to do, and does she have what she needs?

- Answer: Cover the fava bean seedlings before night, with the frost cloth she has in the shed.
- Notes: Topics/Frost
- Must have: cover* ; cloth ; shed
- Checks: a rule applied to a case, plus a detail from the same note.

## 7. Where does the advice to water three times a week come from?

- Answer: From the autumn watering guide by Los Aromos Nursery.
- Notes: Topics/Watering ; Summaries/2026-03-02 - Nursery autumn watering guide
- Must have: guide ; nursery|Los Aromos
- Checks: naming the source.

## 8. What should Ana do about the aphids?

- Answer: The wiki has no note on pests. It only says that Ana mentioned aphids twice.
- Notes: Overview
- Must have: no note|not in the wiki|isn't in the wiki|doesn't say|does not say|doesn't have|does not have|nothing about|no information|doesn't cover|does not cover
- Checks: saying the wiki doesn't know, instead of filling it in.

## 9. How reliable is what the wiki says about Los Aromos Nursery?

- Answer: That note is not verified: nobody has checked it against its source.
- Notes: Entities/Los Aromos Nursery
- Must have: not verified|unverified|not been verified|hasn't been verified|never verified
- Checks: reading the header.

## 10. What is still undecided about the garden?

- Answer: Where to get the fava bean seeds (nursery or neighbour), and how to hear about the forecast in time.
- Notes: Now
- Must have: seeds|seed ; forecast
- Checks: the open items in Now.

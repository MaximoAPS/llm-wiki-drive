# Plan: Fava bean sowing

ID: P-20260327-1
Request: "Find me a good day in April to sow the fava beans, and check it won't pour" (2026-03-27, chat with [Assistant])
Understood: Ana wants one date in April to sow beds 5 and 6, with no heavy rain expected around it.
Done when: there is one date with its reason, or Ana knows why there can't be one yet.
Due (UTC): 2026-03-30 23:00
Coordinator: [Assistant]
State: open

## Piece 1 - April rain

Who: [Weather]
Why: it is the only one that can reach the forecast
Reads: Frost
Delivers: whether heavy rain is expected in the first half of April, in the request
Done when: it says yes or no for each week, with the date of the forecast
Waits for: nothing
Tries: 1
State: to do
Checked: not yet

## Piece 2 - The date

Who: [Assistant]
Why: it maintains the garden notes
Reads: When to sow fava beans ; Back garden
Delivers: one date for Ana, with the reason
Done when: the date fits the notes and piece 1
Waits for: 1
Tries: 1
State: to do
Checked: not yet

Change 2026-03-27 11:25 (UTC) - [Assistant]: created.

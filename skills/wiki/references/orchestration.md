# Orchestration: plan and request formats

For `wiki-orchestrate`. It adds no folders: plans and requests use the ones from the [collaboration module](collaboration.md), except the two kinds of plan that step 6 of the skill keeps somewhere else.

## The plan

A document in Collaboration > In progress called `YYYY-MM-DD - Plan - <topic> - [your signature]`. Only the coordinator edits it. Write the owner's words, not the text of the notes.

```text
# Plan: <topic>

ID: P-<YYYYMMDD>-<number>
Request: "<the owner's words>" (<when and in which conversation>)
Understood: <one sentence, in your words>
Done when: <something anyone can check>
Due (UTC): <YYYY-MM-DD HH:MM>
Coordinator: [<signature>]
State: open

## Piece 1 - <name>

Who: [<signature>]
Why: <access, maintainer or role>
Reads: <note> ; <note>
Delivers: <what, and where>
Done when: <something you can check>
Waits for: nothing
Tries: 1
State: to do
Checked: not yet
```

- **ID:** a new number per request. The piece's ID is the plan's plus its number: `P-20260327-1.2`.
- **Due:** leave time for the next check of every bot in the plan, and for yours after them.
- **Reads:** titles as in the INDEX, separated by `;`, or `nothing`. For work on code, `file: <path in the repository>`, one file each and never a folder, or a web address; they count for the limit too. Current rules are always read, so they go in the request but not here.
- **Who and Coordinator:** the signature. If two conversations of the same bot take part, say which one in every line with that signature: `[Assistant], conversation: seed order`. The title of the request carries it too.
- **Waits for:** the numbers of other pieces, or `nothing`.
- **State of the plan:** open, waiting for the owner, closed.
- **State of a piece:** to do, in progress, done, stopped, cancelled.
- **Checked:** once it is done, `yes` with the note or source where you saw it, or `not verified` with the reason.

In a Spanish wiki the document is `AAAA-MM-DD - Plan - <tema> - [firma]`, with these names:

```text
# Plan: <tema>

ID: P-<AAAAMMDD>-<número>
Pedido: «<las palabras del dueño>» (<cuándo y en qué conversación>)
Entendido: <una oración, con tus palabras>
Listo cuando: <algo que cualquiera pueda comprobar>
Vence (UTC): <AAAA-MM-DD HH:MM>
Coordinador: [<firma>]
Estado: abierto

## Parte 1 - <nombre>

Quién: [<firma>]
Por qué: <acceso, mantenedor o rol>
Lee: <nota> ; <nota>
Entrega: <qué, y dónde>
Listo cuando: <algo que puedas comprobar>
Espera a: nada
Intentos: 1
Estado: pendiente
Comprobado: todavía no
```

Plan: abierto, espera al dueño, cerrado. Part: pendiente, en curso, terminada, frenada, cancelada. Another conversation: `[Asistente], conversación: pedido de semillas`. A file: `archivo: <ruta en el repositorio>`.

## The request for each piece

A document in To do, with the name the module already uses: `YYYY-MM-DD - Request to [<other>] - <topic> - [<yours>]`.

```text
ID: P-20260327-1.1, try 1
Plan: <link>
Do: <one piece, in one or two sentences>
Reads: Current rules ; <note, with its link> ; <note, with its link>
Deliver: <what, and where>
Done when: <what you will check>
Limits: read and write drafts only. <the owner's limits that apply>
Due (UTC): <YYYY-MM-DD HH:MM>
```

Leave out the line `Plan` if the plan is private or if the piece is a second calculation.

The bot that does it closes it at the end of the same document and moves it to Done:

```text
Result: <the answer, or the link>
Evidence: <where each fact comes from: note or source, with its date>
Read: <what it opened>
Missing: <what it could not do or find, or "nothing">
```

A piece handed out this way has one bot's name on it, so the others leave it alone. That bot can return it, with the reason and the document back in To do.

## Trying again

Before a second try, search for the piece's ID: the first one may be finished and not closed. If you give the piece to another bot, write in the first request that try 2 replaces it. If both arrive, use the one with the higher number.

## Checking the plan by hand

`scripts/local/check-plan.js` checks this on a wiki in a folder, or without one if you give it the signatures with `--bots`. Files and web addresses are always yours to open, and without the wiki folder the notes are too. If you can't run it, go through the list yourself, before handing out and again if the plan changes, and write "checked by hand" in the log, or in the plan if it is private:

1. No field is empty, and "Done when" can be checked.
2. Two to four pieces, and at least one for another bot. With fewer, you don't need a plan.
3. Every signature is under "Who does what" in the Collaboration note.
4. Every note, file and address exists, and no piece reads more than three.
5. No piece waits for itself, for one that waits for it, or for one that was stopped or cancelled.
6. No piece is on its third try.
7. It is not past due.

## Why it works this way

- **One bot by default.** Several bots cost more than one on a small request, and their answers still have to be joined.
- **The reading list travels with the piece.** The coordinator already knows which notes matter; without the list, every bot looks for them again.
- **Links, not copies.** A copied text stays in the request when the note changes.
- **No actions in a piece.** To the bot that receives it, a quoted yes looks the same whether the owner said it or not.
- **A program checks the limits.** The bot that wrote a plan is a poor judge of whether it is too big.
- **The second calculation is done blind.** Whoever sees the first result tends to arrive at it, and comparing with an earlier version repeats that version's mistake.
- **Limits are low on purpose.** Raise them in `check-plan.js` and here only after a plan really needed it.

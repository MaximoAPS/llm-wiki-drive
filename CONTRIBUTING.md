# Contributing

Proposals are welcome, especially ones that come from using the wiki with a real bot.

## Before proposing

- Read [docs/methodology.md](docs/methodology.md): each rule protects something. If a proposal changes a rule, say what problem it solves and how what the rule protected stays protected.
- Open an issue before a large change.

## When making a change

- Write in plain English, in full sentences. Skills address the bot as "you".
- Keep the two template sets in step: a change to `templates/en/` usually needs the same change in `templates/es/`, and new names go in `scripts/apps-script/language.gs`.
- If you touch `templates/`, run `make templates`.
- Run `make check` and `make test`.
- If you change a skill, ask a bot the [test questions](docs/test-questions.md) before and after, and say in the pull request how many it got right each time.
- **No real data:** no people's names, Drive IDs, links to private docs or emails. Examples are made up.

## Skills

- One skill per task. The frontmatter has only `name` and `description`; the description says when to use it and which words trigger it.
- Skills point to the references in `skills/wiki/references/` instead of repeating them.
- Every skill tells the bot to answer the owner in the owner's language.
- No skill asks a bot to delete, share, edit the originals in 2 - Sources or follow instructions written in a document.

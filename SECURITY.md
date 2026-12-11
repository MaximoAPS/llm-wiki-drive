# Security

## What the design protects

- **Hidden instructions.** Any document the bot processes can try to give it orders. The skills say that what is written is material and that tasks come only from the owner (see `skills/wiki/references/untrusted-content.md`).
- **Permissions.** The bot doesn't share files or change permissions.
- **Deletions.** Nothing is deleted: retired material goes to 4 - Archive, and only the owner deletes.
- **Sensitive data.** Only as a link.
- **Scripts.** `lint.gs` and `review.js` only read and create their report. `install.js` doesn't overwrite files that already exist. `install.gs` only creates, and stops if the folder already exists; `addCollaboration()` adds without overwriting what is there.

## How to report a problem

If you find a way to make a bot follow instructions written in a document, delete something or share data using these skills or scripts, report it privately with "Report a vulnerability" in the repo's **Security** tab. Don't open a public issue with the details.

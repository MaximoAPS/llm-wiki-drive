# Privacy

- **This repo collects no data.** It has no server, telemetry or accounts.
- **Your wiki lives in your Google Drive or your OneDrive.** The Apps Script scripts run under your account, inside Google. The ones in `scripts/local/` and `scripts/graph/` run on your computer and only read and write the folder you point them to. None of them sends data to a server of this project.
- **`draw.js`** writes a page with the titles, dates and links of your notes, without their text, where you tell it to. The page loads and sends nothing. Whoever you share it with sees every title.
- **`review.js`** does the same as `lint.gs` on the local folder, and only connects to the internet with `--external-links`.
- **`lint.gs`** reads the docs in "3 - Wiki" and its subfolders, and creates a report in your Drive. If `CHECK_EXTERNAL_LINKS` is on, it visits the web links it finds in the notes to see whether they respond. If `SEND_EMAIL` is on, it emails you the link to the report.
- **The bots** you connect read the wiki with their own connectors and under each company's terms (Anthropic, OpenAI, Google, xAI or another). Anything you write in the wiki can be read by any bot that has access.
- **That's why sensitive data goes in only as a link.** The templates and skills ask that passwords, accounts, documents and other people's data are never copied into the wiki.

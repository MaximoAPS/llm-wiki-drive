# Your wiki in 3D

![The same wiki in the three styles: garden, galaxy and plain](demo/styles-en.jpg)

`scripts/graph/draw.js` draws your own wiki like the [demo](https://maximoaps.github.io/llm-wiki-drive/demo/): each note is a vegetable, a star or a dot, and each link a line. You can turn it, search by title, open a note and ask it four things: where the bot starts, what changed this week, what needs a check and what is not linked. You choose among three styles, and the page has a button to switch.

## What the page shows, and who sees it

The page is one HTML file. It carries the **titles** of your notes, their dates, the signature of the bot that keeps them and which note links to which. The text of the notes is not in it. It loads nothing from other sites and sends nothing.

It is yours alone until you share it. Whoever you give it to sees every title, so look at them first if some say more than you would tell.

## With your bot

Ask it: "Draw my wiki". It follows the [`wiki-graph`](../skills/wiki-graph/SKILL.md) skill. The bot has to be able to run Node 18 or later, besides reading your wiki.

| Where | State |
|---|---|
| Claude with a code environment, wiki in Google Drive | The script was tried on what Claude's Google Drive connector returns. The whole skill, from the request to the page, not yet |
| A folder on your computer (OneDrive or another), markdown or Word | Tried with the example wikis, from the command line |
| Codex, Gemini CLI, Copilot or Grok with access to a terminal | Should work, because it is the same command. Not tried |
| ChatGPT, Gemini, Grok or Copilot in a chat that can't run this repo's scripts | Can't draw it. Use the command below |

If you try it with another bot, tell us in an issue how it went.

## Without a bot that runs scripts

You need [Node](https://nodejs.org) 18 or later and this repo on your computer.

```bash
node scripts/graph/draw.js "<your wiki's folder>" --out my-wiki.html --style galaxy
```

Then open `my-wiki.html` in your browser.

If your wiki is in Google Drive, download its folder first: Google turns the documents into Word files, and the script reads them. Links between notes come out as links to Google, which can't be matched with the files, so only the notes that name each other by title appear linked. Delete the downloaded copy when you are done.

| Option | What it does |
|---|---|
| `--style garden`, `galaxy` or `plain` | The style it opens with (default: `galaxy`) |
| `--title "..."` | The page's title |
| `--language en` or `es` | Default: what the names of your notes say |

It never changes the wiki. If the output file already exists and is not one of these pages, it doesn't touch it.

## Adding a style

A style is an entry in `STYLES`, at the end of [`scripts/graph/graph.js`](../scripts/graph/graph.js): its colors, how the links look and two functions that paint the background and a note. The places, the camera, the touch and the labels are shared. Add its colors and its name to `scripts/graph/page.html`, run `make demo` to rebuild the demo and `make test`.

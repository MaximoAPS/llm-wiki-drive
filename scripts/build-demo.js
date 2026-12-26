#!/usr/bin/env node
'use strict';
/**
 * llm-wiki-drive — builds docs/demo/index.html
 *
 * The demo is the same page that scripts/graph/draw.js makes for any wiki, with
 * the notes of docs/demo/notes.js and in two languages.
 *
 * Usage: node scripts/build-demo.js [--check]
 */

const fs = require('fs');
const path = require('path');
const { DEMO_NOTES, DEMO_QUESTIONS, DEMO_TODAY, notesToReview } = require('../docs/demo/notes.js');
const { buildPage } = require('./graph/draw.js');

const TARGET = path.join(__dirname, '..', 'docs', 'demo', 'index.html');

/** The demo's notes and questions, as the page wants them. */
function demoData() {
  return {
    languages: ['en', 'es'], style: 'garden', today: DEMO_TODAY, repo: true,
    text: {
      en: { title: "Ana's garden wiki", docTitle: "Ana's garden wiki in 3D", about: 'Made-up data.' },
      es: { title: 'La wiki de la huerta de Ana', docTitle: 'La huerta de Ana en 3D', about: 'Datos inventados.' },
    },
    // The INDEX lists every note.
    notes: DEMO_NOTES.map(({ example, ...n }) => (n.id === 'index' ? { ...n, links: DEMO_NOTES.map(x => x.id).filter(id => id !== 'index') } : n)),
    questions: DEMO_QUESTIONS.map(({ review, ...q }) => (review ? { ...q, marks: notesToReview(DEMO_NOTES, DEMO_TODAY) } : q)),
  };
}

const HEAD = [
  '<meta name="description" content="An example wiki drawn in 3D: each vegetable is a note and each stem a link. Ask it something and watch which notes the bot reads.">',
  '<!-- Built by scripts/build-demo.js: change that, notes.js or scripts/graph/ and run `make demo`. -->',
];

if (require.main === module) {
  const page = buildPage(demoData(), HEAD);
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(TARGET) || fs.readFileSync(TARGET, 'utf8') !== page) {
      console.error('docs/demo/index.html is out of date. Run `make demo`.');
      process.exit(1);
    }
    console.log('docs/demo/index.html is up to date.');
  } else {
    fs.writeFileSync(TARGET, page);
    console.log('docs/demo/index.html written.');
  }
}

module.exports = { demoData, HEAD };

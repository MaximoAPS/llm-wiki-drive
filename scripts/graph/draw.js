#!/usr/bin/env node
'use strict';
/**
 * llm-wiki-drive — draws a wiki as a 3D graph, in one HTML file
 *
 * Reads the notes in "3 - Wiki" and writes a page that opens in any browser,
 * with nothing else to install and nothing loaded from other sites. The page
 * carries the notes' titles, dates and links and what needs a review; the text
 * of the notes stays out. It never changes the wiki.
 *
 * Usage:
 *   node scripts/graph/draw.js <wiki folder> --out my-wiki.html [options]
 *   node scripts/graph/draw.js <listing.json>... --out my-wiki.html [options]
 *
 * The first form reads a folder on the computer (OneDrive or any other), with
 * .docx, .md or .txt notes. The second one reads what a bot listed from Google
 * Drive: see skills/wiki-graph/SKILL.md for what the listing has to bring.
 *
 * Options:
 *   --style garden|galaxy|plain   the one it opens with (default: galaxy)
 *   --title "..."                 (default: "My wiki in 3D")
 *   --language en|es              (default: detected from INDEX or INDICE)
 */

const fs = require('fs');
const path = require('path');
const { LANGUAGES, getLanguage, detectLanguage } = require('../apps-script/language.gs');
const { checkNotes, parseHeader, parseDate, daysBetween, countWords, extractUrls, googleId, normalize } = require('../apps-script/lint.gs');
const { readNotes, CONFIG } = require('../local/review.js');
const { STYLES } = require('./graph.js');

const FOLDERS = {
  topic: ['topics', 'temas'], entity: ['entities', 'entidades'], summary: ['summaries', 'resumenes'], question: ['questions', 'preguntas'],
};
const NOW = ['now', 'ahora'];
const OVERVIEW = ['overview', 'panorama'];

const TEXT = {
  en: {
    title: 'My wiki in 3D', about: d => 'As it was on ' + d + '.', notes: k => (k === 1 ? '1 note' : k + ' notes'),
    start: ['Where does the bot start?', 'It reads Now, then the INDEX, and from there it goes to the notes the question is about.'],
    recent: ['What changed this week?', k => k + ' updated in the last 7 days.'],
    review: ['What needs a check?', k => k + ' to check: '],
    loose: ['What is not linked?', k => k + ' that no other note links to, apart from the INDEX: '],
    more: k => ' and ' + k + ' more',
  },
  es: {
    title: 'Mi wiki en 3D', about: d => 'Como estaba el ' + d + '.', notes: k => (k === 1 ? '1 nota' : k + ' notas'),
    start: ['¿Por dónde empieza el bot?', 'Lee Ahora, después el INDICE, y de ahí va a las notas que trata la pregunta.'],
    recent: ['¿Qué cambió esta semana?', k => k + ' con cambios en los últimos 7 días.'],
    review: ['¿Qué hay que revisar?', k => k + ' para revisar: '],
    loose: ['¿Qué quedó suelto?', k => k + ' que ninguna otra enlaza, sin contar el INDICE: '],
    more: k => ' y ' + k + ' más',
  },
};

// ─── Reading ────────────────────────────────────────────────────────────────

/** The notes of a wiki on the computer. */
function notesFromFolder(root) {
  const names = fs.readdirSync(root);
  const lang = Object.values(LANGUAGES).find(l => names.includes(l.wikiFolder));
  // The wiki's root, or "3 - Wiki" itself.
  const folder = lang ? path.join(root, lang.wikiFolder) : root;
  const { notes, unreadable } = readNotes(folder, '');
  return { notes, unread: unreadable.map(u => u.title) };
}

/**
 * The notes in one or more listings of Google Drive files. Each file brings
 * id, name or title, parentId or parents, mimeType, its text and its address;
 * the folders come in the listing too, because they say what kind each note is.
 */
function notesFromListings(listings) {
  const files = new Map();
  const next = [];
  listings.forEach(l => {
    next.push(l.nextPageToken || '');
    (Array.isArray(l) ? l : l.files || []).forEach(f => files.set(f.id, f));
  });
  if (!next.includes('')) throw new Error('The listing is not complete: it says there is another page (nextPageToken). Ask for it and pass every page.');
  const name = f => String(f.title || f.name || '');
  const parent = f => files.get(f.parentId || (f.parents || [])[0]);
  const wikiFolders = Object.values(LANGUAGES).map(l => normalize(l.wikiFolder));
  const notes = [];
  const unread = [];
  files.forEach(f => {
    if (f.trashed || !/document|markdown|text\/plain/.test(f.mimeType || 'document')) return;
    // Up to "3 - Wiki"; what is not inside it is not a note.
    const folders = [];
    let at = parent(f);
    while (at && !wikiFolders.includes(normalize(name(at))) && folders.length < 9) { folders.unshift(name(at)); at = parent(at); }
    if (!at || folders.length > 8) return;
    // Some connectors give the text as markdown, with \ before the signs.
    const text = String(f.text || f.contentSnippet || '').replace(/\\([\\`*_{}[\]()#+\-.!~|<>])/g, '$1');
    const title = name(f).replace(/\.(docx|md|txt)$/i, '');
    if (!text) unread.push(title);
    notes.push({ id: f.id, title, path: folders.join('/'), text, words: countWords(text), links: extractUrls(text), url: f.url || f.viewUrl || f.webViewLink || '' });
  });
  return { notes, unread };
}

// ─── Links ──────────────────────────────────────────────────────────────────

const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Which notes each note links to: by a real link, or by naming its title. A
 * title of one word is also an ordinary word, so it only counts at the start
 * of a list item ("- Watering — when") or after See or Ver.
 */
function findLinks(notes) {
  const byId = new Map(notes.map((n, i) => [n.id, i]));
  const byFile = new Map(notes.filter(n => n.file).map((n, i) => [path.resolve(n.file), i]));
  const titles = notes.map(n => {
    const title = n.title.normalize('NFC');
    const bare = title.replace(/^\d{4}-\d{2}-\d{2} - /, '');
    const t = escapeRegex(bare);
    const open = '(?<![\\p{L}\\p{N}])';
    const close = '(?![\\p{L}\\p{N}])';
    return /\s/.test(bare)
      ? new RegExp(open + t + close, 'u')
      : new RegExp('(?:^\\s*(?:[-*•]|\\d+\\.)\\s+[*_[]*|(?<![\\p{L}])(?:[Ss]ee|[Vv]er)\\s+[*_[]*)' + t + close, 'mu');
  });
  return notes.map((n, i) => {
    const to = new Set();
    n.links.forEach(url => {
      const drive = googleId(url);
      if (drive) { if (byId.has(drive)) to.add(byId.get(drive)); return; }
      if (!n.file || /^[a-z]+:/i.test(url)) return;
      let target;
      try { target = path.resolve(path.dirname(n.file), decodeURI(url.split('#')[0])); } catch (e) { return; }
      if (byFile.has(target)) to.add(byFile.get(target));
    });
    const text = n.text.normalize('NFC');
    titles.forEach((re, k) => { if (re.test(text)) to.add(k); });
    to.delete(i);
    return [...to].sort((a, b) => a - b);
  });
}

// ─── The page's data ────────────────────────────────────────────────────────

const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

/** What the page needs to draw these notes. */
function wikiData(found, opts) {
  const today = opts.today || new Date();
  const lang = getLanguage(opts.language || detectLanguage(found.map(n => n.title)));
  const t = TEXT[lang.code] || TEXT.en;
  const is = (n, names) => !n.path && names.includes(normalize(n.title));
  const skip = lang.excluded.map(normalize);
  const notes = found.filter(n => !skip.includes(normalize(n.title)))
    .sort((a, b) => (a.path + '/' + a.title).localeCompare(b.path + '/' + b.title));
  if (!notes.some(n => is(n, [normalize(lang.index)]))) {
    throw new Error('I did not find "' + lang.index + '" in "' + lang.wikiFolder + '", so this may not be the whole wiki. Nothing was drawn.');
  }
  const ids = notes.map((n, i) => (is(n, [normalize(lang.index)]) ? 'index' : is(n, NOW) ? 'now' : is(n, OVERVIEW) ? 'overview' : 'n' + i));
  const findings = checkNotes(notes, { lang, today, maxWords: CONFIG.MAX_WORDS, daysUpdated: CONFIG.DAYS_UPDATED, daysVerified: CONFIG.DAYS_VERIFIED });
  const why = {};
  ['reviewDue', 'notVerified', 'stale'].forEach(kind => findings[kind].forEach(x => { why[x.note.id] = why[x.note.id] || x.detail; }));

  const links = findLinks(notes);
  const fields = [lang.fields.updated, lang.fields.reviewBy, lang.fields.maintainer];
  const recent = [];
  const out = notes.map((n, i) => {
    const header = parseHeader(n.text, fields);
    const updated = header[fields[0]] && parseDate(header[fields[0]], lang.dayFirst);
    const reviewBy = header[fields[1]] && parseDate(header[fields[1]], lang.dayFirst);
    if (updated && daysBetween(updated, today) >= 0 && daysBetween(updated, today) <= 7) recent.push(ids[i]);
    const folder = normalize(n.path.split('/')[0]);
    const m = n.title.match(/^(\d{4}-\d{2}-\d{2}) - (.+?)(?: - \[[^\]]+\])?$/);
    const date = m ? m[1] : updated ? iso(updated) : '';
    const note = {
      id: ids[i],
      type: !folder ? 'base' : Object.keys(FOLDERS).find(k => FOLDERS[k].includes(folder)) || 'topic',
      title: m ? m[2] : n.title,
      links: links[i].map(k => ids[k]),
    };
    if (date) note.date = date;
    if (/^\[.+\]$/.test(header[fields[2]] || '')) note.by = header[fields[2]].slice(1, -1);
    if (/^https:/.test(n.url || '')) note.url = n.url;
    if (reviewBy) note.reviewBy = iso(reviewBy);
    if (why[n.id]) note.why = why[n.id];
    return note;
  });

  const touched = new Set();
  out.forEach(n => n.links.forEach(id => { if (n.id !== 'index' && id !== 'index') { touched.add(n.id); touched.add(id); } }));
  const review = out.filter(n => n.why);
  const loose = out.filter(n => n.id !== 'index' && !touched.has(n.id));
  const list = (xs, say) => xs.slice(0, 4).map(say).join('; ') + (xs.length > 4 ? t.more(xs.length - 4) : '') + '.';
  const base = ['now', 'index', 'overview'].filter(id => ids.includes(id));
  const questions = [
    base.length > 1 && { id: 'start', ask: t.start[0], answer: t.start[1], path: base },
    recent.length && { id: 'recent', ask: t.recent[0], answer: t.recent[1](t.notes(recent.length)), marks: recent },
    review.length && { id: 'review', ask: t.review[0], answer: t.review[1](t.notes(review.length)) + list(review, n => n.title + ' (' + n.why + ')'), marks: review.map(n => n.id) },
    loose.length && { id: 'loose', ask: t.loose[0], answer: t.loose[1](t.notes(loose.length)) + list(loose, n => n.title), marks: loose.map(n => n.id) },
  ].filter(Boolean);
  return {
    languages: [lang.code], style: opts.style || 'galaxy', today: iso(today),
    text: { [lang.code]: { title: opts.title || t.title, about: t.about(today.toLocaleDateString(lang.locale, { day: 'numeric', month: 'long', year: 'numeric' })) } },
    notes: out, questions,
  };
}

/** The whole page. `head` adds lines to its <head>. */
function buildPage(wiki, head) {
  const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
  const lang = wiki.languages[0];
  const text = wiki.text[lang];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const data = JSON.stringify(wiki).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const parts = {
    '<!--LANG-->': lang, '<!--STYLE-->': wiki.style, '<!--TITLE-->': esc(text.docTitle || text.title),
    '<!--HEAD-->': ['<meta name="generator" content="llm-wiki-drive">'].concat(head || '<meta name="robots" content="noindex">').join('\n'),
    '/*WIKI*/': 'const WIKI = ' + data + ';', '/*GRAPH*/': read('graph.js').trim(),
  };
  return read('page.html').replace(/<!--(?:LANG|STYLE|TITLE|HEAD)-->|\/\*(?:WIKI|GRAPH)\*\//g, m => parts[m]);
}

// ─── Command line ───────────────────────────────────────────────────────────

function parseArgs(argv) {
  const o = { from: [], out: '', opts: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') o.out = argv[++i] || '';
    else if (a === '--style') o.opts.style = String(argv[++i] || '').toLowerCase();
    else if (a === '--title') o.opts.title = argv[++i];
    else if (a === '--language') o.opts.language = String(argv[++i] || '').toLowerCase();
    else if (a === '--help' || a === '-h') o.help = true;
    else if (a.startsWith('--')) throw new Error('I do not understand "' + a + '".');
    else o.from.push(a);
  }
  if (o.opts.style !== undefined && !STYLES[o.opts.style]) throw new Error('The style must be one of: ' + Object.keys(STYLES).join(', ') + '.');
  if (o.opts.language !== undefined && !LANGUAGES[o.opts.language]) throw new Error('The language must be one of: ' + Object.keys(LANGUAGES).join(', ') + '.');
  return o;
}

function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help || !o.from.length || !o.out) {
    console.log('Usage: node scripts/graph/draw.js <wiki folder | listing.json...> --out my-wiki.html ' +
      '[--style garden|galaxy|plain] [--title "..."] [--language en|es]');
    process.exit(o.help ? 0 : 1);
  }
  if (!/\.html?$/i.test(o.out)) throw new Error('The page has to end in .html.');
  if (fs.existsSync(o.out) && !fs.readFileSync(o.out, 'utf8').includes('content="llm-wiki-drive"')) {
    throw new Error(o.out + ' already exists and is not one of these pages. Choose another name.');
  }
  const { notes, unread } = fs.statSync(o.from[0]).isDirectory()
    ? notesFromFolder(o.from[0])
    : notesFromListings(o.from.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))));
  const wiki = wikiData(notes, o.opts);
  fs.writeFileSync(o.out, buildPage(wiki));
  const links = wiki.notes.reduce((a, n) => a + n.links.length, 0);
  console.log('Page created: ' + o.out + ' (' + wiki.notes.length + ' notes, ' + links + ' links). It shows titles, dates and links, not the text of the notes.');
  if (unread.length) console.log('Without text, so drawn without their links: ' + unread.join(', ') + '.');
  wiki.questions.forEach(q => console.log('- ' + q.ask + ' ' + q.answer));
}

if (require.main === module) {
  try {
    main();
  } catch (e) {
    console.error('Could not draw the wiki: ' + e.message);
    process.exit(1);
  }
}

module.exports = { notesFromFolder, notesFromListings, findLinks, wikiData, buildPage, parseArgs };

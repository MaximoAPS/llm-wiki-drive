'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { notesFromFolder, notesFromListings, wikiData, buildPage } = require('../scripts/graph/draw.js');
const { openPage } = require('./support/page.js');

const ROOT = path.resolve(__dirname, '..');
const example = l => path.join(ROOT, 'examples', l, 'garden-wiki');
const TODAY = new Date(2026, 2, 20, 12);
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'graph-'));

/** The example wiki as a bot lists it from Google Drive: ids for the files, folders apart. */
function listing(l) {
  const files = [];
  const walk = (dir, parentId) => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const id = 'id_' + String(files.length).padStart(24, '0');
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      files.push({ id, title: e.name, parentId, mimeType: 'application/vnd.google-apps.folder' });
      walk(full, id);
    } else if (e.name.endsWith('.md')) {
      files.push({
        id, title: e.name.replace(/\.md$/, ''), parentId, mimeType: 'application/vnd.google-apps.document',
        contentSnippet: fs.readFileSync(full, 'utf8').replace(/([-*])/g, '\\$1'), viewUrl: 'https://docs.google.com/document/d/' + id + '/edit',
      });
    }
  });
  walk(example(l), 'root');
  return { files };
}

test('it reads the kind, the links and what needs a review of each note, in both languages', () => {
  [['en', 'Watering', 'Back garden', 'Los Aromos Nursery'], ['es', 'Riego', 'Huerta del fondo', 'Vivero Los Aromos']].forEach(([l, watering, garden, nursery]) => {
    const wiki = wikiData(notesFromFolder(example(l)).notes, { today: TODAY });
    assert.deepStrictEqual(wiki.languages, [l]);
    const by = title => wiki.notes.find(n => n.title === title);
    const count = {};
    wiki.notes.forEach(n => { count[n.type] = (count[n.type] || 0) + 1; });
    assert.deepStrictEqual(count, { base: 6, entity: 2, question: 1, summary: 1, topic: 2 });
    assert.ok(by(watering).links.includes(by(garden).id));
    assert.strictEqual(by(watering).reviewBy, '2026-05-01');
    assert.ok(!by(watering).why);
    assert.match(by(nursery).why, l === 'en' ? /not verified/ : /sin verificar/);
    assert.strictEqual(wiki.notes.find(n => n.type === 'summary').date, '2026-03-02');
    assert.ok(wiki.notes.find(n => n.id === 'index').links.length >= 10);
    assert.deepStrictEqual(wiki.questions.map(q => q.id), ['start', 'recent', 'review', 'loose']);
    assert.deepStrictEqual(wiki.questions.find(q => q.id === 'review').marks, [by(nursery).id]);
  });
});

test('a listing from Google Drive gives the same wiki as the folder', () => {
  const folder = wikiData(notesFromFolder(example('es')).notes, { today: TODAY });
  const drive = wikiData(notesFromListings([listing('es')]).notes, { today: TODAY });
  assert.ok(drive.notes.every(n => n.url.startsWith('https://docs.google.com/')));
  drive.notes.forEach(n => delete n.url);
  assert.deepStrictEqual(drive, folder);
});

test('links written as addresses count, and what is outside "3 - Wiki" stays out', () => {
  const l = listing('es');
  const at = title => l.files.find(f => f.title === title);
  assert.ok(at('LEEME') && at('Aprendizajes'));
  at('Aprendizajes').contentSnippet += '\n[otra cosa](' + at('Heladas').viewUrl + ')';
  const { notes } = notesFromListings([l]);
  assert.ok(!notes.some(n => n.title === 'LEEME'));
  const wiki = wikiData(notes, { today: TODAY });
  const by = title => wiki.notes.find(n => n.title === title);
  assert.ok(by('Aprendizajes').links.includes(by('Heladas').id));
});

test('it refuses a listing that is not complete', () => {
  const l = listing('es');
  assert.throws(() => notesFromListings([{ ...l, nextPageToken: 'x' }]), /not complete/);
  assert.ok(notesFromListings([{ files: l.files.slice(0, 5), nextPageToken: 'x' }, { files: l.files.slice(5) }]).notes.length > 10);
  const noIndex = notesFromListings([{ files: l.files.filter(f => f.title !== 'INDICE') }]).notes;
  assert.throws(() => wikiData(noIndex, { today: TODAY, language: 'es' }), /INDICE/);
});

test('the page carries titles and links, not the text, and nothing in a title runs', () => {
  const { notes } = notesFromFolder(example('es'));
  notes.find(n => n.title === 'Heladas').title = 'Heladas </script><script>alert(1)</script>';
  const html = buildPage(wikiData(notes, { today: TODAY, style: 'plain', title: 'Wiki de <Ana>' }));
  assert.ok(!html.includes('alert(1)</script>') && html.includes('Wiki de &lt;Ana>'));
  assert.ok(html.includes('noindex'));
  // Words that are in the notes and not in any title.
  ['28 °C', 'encharca', 'martes, jueves'].forEach(x => assert.ok(!html.includes(x), x));
  const page = openPage(html);
  assert.deepStrictEqual([page.root.dataset.style, page.root.lang, page.byId.language.hidden, page.byId.repo.hidden], ['plain', 'es', true, true]);
  assert.ok(page.run(1).length > 3);
  page.press('ask', '¿Por dónde empieza el bot?');
  assert.ok(page.run(5).includes('INDICE'));
  page.press('ask', '¿Qué hay que revisar?');
  assert.match(page.card().body, /Vivero Los Aromos/);
  page.press('notes', 'Riego');
  page.run(2);
  assert.match(page.card().meta, /enlaces · Revisar antes del/);
});

test('from the command line: draws, updates its own page and does not write over another file', () => {
  const dir = temp();
  const out = path.join(dir, 'wiki.html');
  const script = path.join(ROOT, 'scripts/graph/draw.js');
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  assert.match(execFileSync(process.execPath, [script, example('en'), '--out', out], { encoding: 'utf8' }), /12 notes/);
  assert.strictEqual(run(example('en'), '--out', out, '--style', 'garden').status, 0);
  assert.match(fs.readFileSync(out, 'utf8'), /data-style="garden"/);
  const other = path.join(dir, 'mine.html');
  fs.writeFileSync(other, '<p>mine</p>');
  assert.match(run(example('en'), '--out', other).stderr, /already exists/);
  assert.strictEqual(fs.readFileSync(other, 'utf8'), '<p>mine</p>');
  assert.match(run(example('en'), '--out', out, '--style', 'neon').stderr, /garden, galaxy, plain/);
  const json = path.join(dir, 'drive.json');
  fs.writeFileSync(json, JSON.stringify(listing('es')));
  assert.match(run(json, '--out', path.join(dir, 'es.html')).stdout, /12 notes/);
  fs.rmSync(dir, { recursive: true });
});

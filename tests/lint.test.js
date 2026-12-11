'use strict';
const test = require('node:test');
const assert = require('node:assert');
const L = require('../scripts/apps-script/lint.gs');
const { LANGUAGES } = require('../scripts/apps-script/language.gs');

const EN = LANGUAGES.en;
const ES = LANGUAGES.es;
const fieldsOf = lang => Object.values(lang.fields);

test('parseHeader reads the fields from the first lines, in English and Spanish', () => {
  const en = L.parseHeader([
    'Club garden note',
    'Status: current',
    'Updated: 2026-03-18 (watering, 21:40, Montevideo time)',
    'Verified: not verified',
    'Keywords: garden, watering',
    'Sources: Autumn plan — https://docs.google.com/document/d/EXAMPLE',
    'Maintainer: [Garden]',
  ].join('\n'), fieldsOf(EN));
  assert.strictEqual(en.Status, 'current');
  assert.strictEqual(en.Verified, 'not verified');
  assert.strictEqual(en.Maintainer, '[Garden]');

  const es = L.parseHeader('Estado: vigente\nVerificada: sin verificar', fieldsOf(ES));
  assert.strictEqual(es.Estado, 'vigente');
  assert.strictEqual(es.Verificada, 'sin verificar');
});

test('parseHeader ignores bold markup and fields still to fill in', () => {
  const h = L.parseHeader('**Status:** current\n**Sources:** <document name — link>', fieldsOf(EN));
  assert.strictEqual(h.Status, 'current');
  assert.strictEqual(h.Sources, undefined);
});

test('parseDate reads ISO dates, slash dates in the language\'s order, and rejects impossible dates', () => {
  assert.strictEqual(L.parseDate('2026-03-18').getMonth(), 2);
  assert.strictEqual(L.parseDate('18/03/2026 (something)', true).getDate(), 18);
  assert.strictEqual(L.parseDate('03/04/2026', true).getMonth(), 3);
  assert.strictEqual(L.parseDate('03/04/2026', false).getMonth(), 2);
  assert.strictEqual(L.parseDate('18/03/2026', false).getDate(), 18);
  assert.strictEqual(L.parseDate('2026-02-31'), null);
  assert.strictEqual(L.parseDate('not verified'), null);
});

test('daysBetween counts whole days', () => {
  assert.strictEqual(L.daysBetween(new Date(2026, 0, 1), new Date(2026, 0, 31)), 30);
});

test('extractUrls trims trailing punctuation and does not repeat', () => {
  const urls = L.extractUrls('See https://example.org/a. And https://example.org/a, again (https://example.org/b).');
  assert.deepStrictEqual(urls, ['https://example.org/a', 'https://example.org/b']);
});

test('googleId gets the ID from docs, folders and ?id= links', () => {
  const id = 'AbCdEfGhIjKlMnOpQrStUvWxYz012345';
  assert.strictEqual(L.googleId('https://docs.google.com/document/d/' + id + '/edit'), id);
  assert.strictEqual(L.googleId('https://drive.google.com/drive/folders/' + id), id);
  assert.strictEqual(L.googleId('https://drive.google.com/open?id=' + id), id);
  assert.strictEqual(L.googleId('https://example.org/d/' + id), null);
  assert.strictEqual(L.googleId('https://docs.google.com/document/d/EXAMPLE'), null);
});

test('isInIndex finds the note by link or by title, ignoring accents and case', () => {
  const id = 'AbCdEfGhIjKlMnOpQrStUvWxYz012345';
  const index = { links: ['https://docs.google.com/document/d/' + id + '/edit'], text: '- Nota Colaboracion — reparto' };
  assert.ok(L.isInIndex({ id, title: 'Other' }, index));
  assert.ok(L.isInIndex({ id: 'x', title: 'Nota Colaboración' }, index));
  assert.ok(!L.isInIndex({ id: 'x', title: 'Garden note' }, index));
});

test('countWords', () => {
  assert.strictEqual(L.countWords('  one two\nthree  '), 3);
});

const note = (title, text, path) => ({ id: (path ? path + '/' : '') + title, title, path: path || '', text, words: L.countWords(text), links: [] });

test('checkNotes and reportMarkdown work in the wiki\'s language', () => {
  const today = new Date(2026, 0, 15);
  const opts = lang => ({ lang, today, maxWords: 1200, daysUpdated: 30, daysVerified: 60 });

  const en = [
    note('INDEX', 'Status: current\n- Soil'),
    note('Soil', 'Status: archived\nUpdated: 2020-01-01\nVerified: not verified\nKeywords: soil\nSources: x\nMaintainer: [A]', 'Topics'),
    note('Frost', 'Status: current', 'Topics'),
    note('Note template', 'nothing'),
  ];
  const f = L.checkNotes(en, opts(EN));
  const titles = list => list.map(i => i.note.title);
  assert.deepStrictEqual(titles(f.missingFromIndex), ['Frost']);
  assert.ok(titles(f.stale).includes('Soil'));
  assert.ok(titles(f.notVerified).includes('Soil'));
  assert.ok(titles(f.archived).includes('Soil'));
  assert.ok(!titles(f.incompleteHeader).includes('Note template'));
  L.addLinkFinding(f, en[1], 'https://example.org/x', L.linkResultFromStatus(404, EN));
  const r = L.reportMarkdown({ notes: en, findings: f, externalChecked: 1 }, EN, { signature: 'Lint', localTime: '2026-01-15 10:00', zone: 'UTC', utcTime: '2026-01-15 10:00' });
  assert.match(r.text, /^# Weekly wiki review/);
  assert.match(r.text, /## Missing from the INDEX \(1\)/);
  assert.match(r.text, /https:\/\/example\.org\/x — responded 404/);
  assert.strictEqual(L.reportName('2026-01-15', EN, 'Lint'), '2026-01-15 - Weekly wiki review - [Lint]');

  const es = [note('INDICE', '- Suelo'), note('Suelo', 'Estado: vigente', 'Temas'), note('Riego', 'Estado: vigente', 'Temas')];
  const g = L.checkNotes(es, opts(ES));
  assert.deepStrictEqual(titles(g.missingFromIndex), ['Riego']);
  const s = L.reportMarkdown({ notes: es, findings: g }, ES, { signature: 'Lint', localTime: '15/01/2026 10:00', zone: 'UTC', utcTime: '2026-01-15 10:00' });
  assert.match(s.text, /## Faltan en el INDICE \(1\)/);
});

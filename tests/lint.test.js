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

test('the report lists the most serious checks first, with their id and severity', () => {
  const today = new Date(2026, 0, 15);
  const notes = [
    note('INDEX', '- Soil'),
    note('Soil', 'Status: current\nUpdated: 2020-01-01\nVerified: 2026-01-10\nKeywords: soil\nSources: x\nMaintainer: [A]', 'Topics'),
    note('Frost', 'Status: current\nUpdated: 2026-01-10\nVerified: 2026-01-10\nKeywords: frost\nSources: x\nMaintainer: [A]', 'Topics'),
  ];
  const f = L.checkNotes(notes, { lang: EN, today, maxWords: 1200, daysUpdated: 30, daysVerified: 60 });
  const r = L.reportMarkdown({ notes, findings: f }, EN, { signature: 'Lint', localTime: 'x', zone: 'UTC', utcTime: '2026-01-15 10:00' });
  const high = r.text.indexOf('## Missing from the INDEX (1) · severity high · missing-from-index');
  const low = r.text.indexOf('## Not updated for a while (1) · severity low · stale');
  assert.ok(high !== -1 && low !== -1 && high < low, r.text);
  assert.match(r.text, /Health: 92\/100 \(no earlier review/);
  assert.match(r.text, /Nothing found in: .*Broken links/);
  assert.strictEqual(r.data.score, 92);
  assert.strictEqual(r.data.counts['missing-from-index'], 1);
  assert.strictEqual(r.data.findings[0].rule, 'missing-from-index');
});

test('accepted exceptions are read from Current rules and skipped', () => {
  const rules = 'Current rules\nAccepted exceptions\nFindings the owner accepted.\n' +
    'too-long: Soil — it has a table\n- *: Topics/Frost\n- stale: Gone note\n- <too-long>: <placeholder>';
  const ex = L.parseExceptions(rules, EN);
  assert.deepStrictEqual(ex.map(e => e.rule + '|' + e.target), ['too-long|Soil', '*|Topics/Frost', 'stale|Gone note']);
  assert.deepStrictEqual(L.parseExceptions('no section here\ntoo-long: Soil', EN), []);

  const soil = note('Soil', 'x', 'Topics');
  const frost = note('Frost', 'x', 'Topics');
  const f = { long: [{ note: soil, detail: '1500 words' }], stale: [{ note: frost, detail: '' }, { note: soil, detail: '' }] };
  L.applyExceptions(f, ex);
  assert.strictEqual(f.long.length, 0);
  assert.deepStrictEqual(f.stale.map(i => i.note.title), ['Soil']);
  assert.strictEqual(f.exceptions.skipped, 2);
  assert.deepStrictEqual(f.exceptions.unused, ['stale: Gone note']);

  const link = { brokenLinks: [{ note: soil, detail: 'https://example.org/x — responded 404' }] };
  L.applyExceptions(link, L.parseExceptions('Accepted exceptions\nbroken-link: https://example.org/x — the page is gone on purpose', EN));
  assert.strictEqual(link.brokenLinks.length, 0);
});

test('the data line survives being written as markdown and is read back for the next comparison', () => {
  const soil = Object.assign(note('Soil [draft]', '**bold** `code`', 'Topics'), { links: ['a', 'b', 'c'] });
  const notes = [note('INDICE', '- Soil [draft]'), soil];
  const f = L.checkNotes(notes, { lang: ES, today: new Date(2026, 0, 15), maxWords: 1200, daysUpdated: 30, daysVerified: 60 });
  const opts = { signature: 'Lint', localTime: 'x', zone: 'UTC', utcTime: '2026-01-15 10:00' };
  const first = L.reportMarkdown({ notes, findings: f }, ES, opts);
  const line = first.text.split('\n').find(l => l.startsWith('lint-data:'));
  assert.strictEqual(require('../scripts/apps-script/install.gs').parseInline(line).text, line);
  const previous = L.parseReportData(first.text);
  assert.strictEqual(previous.linkCounts['Topics/Soil [draft]'], 3);

  soil.links = ['a'];
  const g = L.checkNotes(notes, { lang: ES, today: new Date(2026, 0, 22), maxWords: 1200, daysUpdated: 30, daysVerified: 60 });
  L.checkLinksLost(g, notes, previous, ES);
  assert.strictEqual(g.linksLost[0].detail, 'tenía 3 links en la revisión anterior, ahora 1');
  const second = L.reportMarkdown({ notes, findings: g, previous }, ES, opts);
  assert.match(second.text, /## Notas que perdieron links \(1, antes 0\) · gravedad media · links-lost/);
  assert.match(second.text, /Salud: \d+\/100 \(revisión anterior: \d+, -2\)/);
  assert.strictEqual(L.parseReportData('nothing'), null);
  assert.strictEqual(L.parseReportData('lint-data: {broken'), null);
});

test('compactData drops details first to fit a size limit', () => {
  const data = { score: 90, findings: [{ detail: 'x'.repeat(500) }], linkCounts: { a: 1 } };
  assert.strictEqual(JSON.parse(L.compactData(data, 10000)).findings.length, 1);
  const small = JSON.parse(L.compactData(data, 100));
  assert.deepStrictEqual([small.findings.length, small.linkCounts.a], [0, 1]);
});

const dated = (title, fields) => note(title, Object.entries(Object.assign({
  Status: 'current', Updated: '2026-01-10', Verified: '2026-01-10', Keywords: 'x', Sources: 'x', Maintainer: '[A]',
}, fields)).map(([k, v]) => k + ': ' + v).join('\n'), 'Topics');
const checkOn = (notes, today) => L.checkNotes(notes, { lang: EN, today, maxWords: 1200, daysUpdated: 30, daysVerified: 60 });
const byNote = list => Object.fromEntries(list.map(i => [i.note.title, i.detail]));

test('a note with its own review date follows it instead of the general limits', () => {
  const old = { Updated: '2025-06-01', Verified: '2025-06-01' };
  const f = checkOn([
    dated('Seed prices', { 'Review by': '2026-01-12' }),
    dated('Today', { 'Review by': '2026-01-15' }),
    dated('Tomorrow', { 'Review by': '2026-01-16' }),
    dated('Soil chemistry', Object.assign({ 'Review by': '2026-06-01 (a method)' }, old)),
    dated('No field', old),
  ], new Date(2026, 0, 15, 10, 30));
  assert.deepStrictEqual(byNote(f.reviewDue), { 'Seed prices': 'review was due 3 days ago', Today: 'review is due today' });
  assert.deepStrictEqual(Object.keys(byNote(f.stale)), ['No field']);
  assert.deepStrictEqual(Object.keys(byNote(f.notVerified)), ['No field']);
});

test('a review date that cannot be read is reported and the general limits stay in force', () => {
  const f = checkOn([
    dated('Vague', { 'Review by': 'next spring', Updated: '2025-06-01', Verified: '2025-06-01' }),
    dated('Unfilled', { 'Review by': '<YYYY-MM-DD; optional>' }),
  ], new Date(2026, 0, 15));
  assert.deepStrictEqual(byNote(f.reviewDue), { Vague: 'Review by: next spring (I could not read a date)' });
  assert.deepStrictEqual(Object.keys(byNote(f.stale)), ['Vague']);
  assert.deepStrictEqual(Object.keys(byNote(f.notVerified)), ['Vague']);
  assert.strictEqual(f.incompleteHeader.length, 0, 'the field is optional');
});

test('a note edited after it was verified counts as not verified, once', () => {
  const f = checkOn([
    dated('Edited', { Updated: '2026-01-12' }),
    dated('Edited long ago', { Updated: '2025-07-01', Verified: '2025-06-01' }),
    dated('Own date', { Updated: '2026-01-12', 'Review by': '2026-06-01' }),
    dated('Same day', {}),
  ], new Date(2026, 0, 15));
  assert.deepStrictEqual(f.notVerified.map(i => i.note.title), ['Edited', 'Edited long ago', 'Own date']);
  assert.strictEqual(byNote(f.notVerified).Edited, 'edited after it was verified');
});

test('the Spanish field is read day first and accepted exceptions reach it', () => {
  const es = note('Precios', 'Estado: vigente\nActualizada: 10/01/2026\nVerificada: 10/01/2026\nRevisar antes del: 05/02/2026', 'Temas');
  const at = d => L.checkNotes([es], { lang: ES, today: d, maxWords: 1200, daysUpdated: 30, daysVerified: 60 });
  assert.strictEqual(at(new Date(2026, 1, 4)).reviewDue.length, 0);
  const f = at(new Date(2026, 1, 6));
  assert.strictEqual(f.reviewDue[0].detail, 'había que revisarla hace 1 día');
  const r = L.reportMarkdown({ notes: [es], findings: f }, ES, { signature: 'Lint', localTime: 'x', zone: 'UTC', utcTime: '2026-02-06 10:00' });
  assert.match(r.text, /## Llegó su fecha de revisión \(1\) · gravedad media · review-due/);
  L.applyExceptions(f, L.parseExceptions('Excepciones aceptadas\nreview-due: Precios — lista cerrada', ES));
  assert.strictEqual(f.reviewDue.length, 0);
});

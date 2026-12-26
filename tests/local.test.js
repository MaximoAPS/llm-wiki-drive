'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const D = require('../scripts/local/docx');
const { install, parseArgs } = require('../scripts/local/install');
const { review, report } = require('../scripts/local/review');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-'));
const titles = list => list.map(i => i.note.title);

test('crc32 matches the known value', () => {
  assert.strictEqual(D.crc32(Buffer.from('123456789')), 0xcbf43926);
  if (zlib.crc32) assert.strictEqual(D.crc32(Buffer.from('wiki')), zlib.crc32(Buffer.from('wiki')));
});

test('a .docx built from markdown reads back with its text and links', () => {
  const md = '# Watering\n\n**Status:** current\nSources: [Guide](https://example.org/guide) and https://example.org/other.\n\n- one\n- two\n\n| A | B |\n|---|---|\n| 1 | 2 |\n';
  const { text, links } = D.readDocx(D.markdownToDocx(md, 'en-US'));
  assert.match(text, /^Watering\nStatus: current\nSources: Guide and https:\/\/example\.org\/other\./);
  assert.match(text, /•\tone\n•\ttwo/);
  assert.deepStrictEqual(links, ['https://example.org/guide']);
});

test('the .zip escapes text and keeps accented names', () => {
  const zip = D.readZip(D.buildZip([{ name: 'Resúmenes/a.txt', data: 'a < b & c' }]));
  assert.strictEqual(zip['Resúmenes/a.txt'].toString(), 'a < b & c');
});

test('install builds the English wiki in Word by default and never overwrites one', () => {
  const dir = tmp();
  const { wiki, created, language } = install({ target: dir, format: 'docx' });
  assert.strictEqual(language, 'en');
  assert.strictEqual(path.basename(wiki), 'My wiki');
  assert.ok(fs.existsSync(path.join(wiki, '3 - Wiki', 'INDEX.docx')));
  assert.ok(fs.existsSync(path.join(wiki, '3 - Wiki', 'Topics')));
  assert.ok(fs.existsSync(path.join(wiki, 'README.docx')));
  assert.ok(!fs.existsSync(path.join(wiki, 'Collaboration')));
  assert.ok(created.length > 10);
  assert.throws(() => install({ target: dir, format: 'docx' }), /already exists/);
});

test('install builds the Spanish wiki with --language es', () => {
  const dir = tmp();
  const { wiki } = install(Object.assign(parseArgs([dir, '--language', 'es', '--format', 'md']), {}));
  assert.strictEqual(path.basename(wiki), 'Mi wiki');
  assert.ok(fs.existsSync(path.join(wiki, 'LEEME.md')));
  assert.ok(fs.existsSync(path.join(wiki, '3 - Wiki', 'INDICE.md')));
  assert.ok(fs.existsSync(path.join(wiki, '4 - Archivo')));
  assert.throws(() => parseArgs([dir, '--language', 'fr']), /language/);
});

test('install adds the collaboration module in the existing wiki\'s language, overwriting nothing', () => {
  const dir = tmp();
  const { wiki } = install({ target: dir, format: 'md', language: 'es' });
  fs.writeFileSync(path.join(wiki, '3 - Wiki', 'INDICE.md'), 'mío');
  const r = install({ target: wiki, format: 'md', onlyCollaboration: true });
  assert.strictEqual(r.language, 'es');
  assert.ok(fs.existsSync(path.join(wiki, 'Colaboración', 'Pendientes')));
  assert.ok(fs.existsSync(path.join(wiki, '3 - Wiki', 'Nota Colaboración.md')));
  assert.strictEqual(fs.readFileSync(path.join(wiki, '3 - Wiki', 'INDICE.md'), 'utf8'), 'mío');

  const dir2 = tmp();
  install({ target: dir2, format: 'docx', collaboration: true });
  assert.ok(fs.existsSync(path.join(dir2, 'My wiki', 'Collaboration', 'To do')));
  assert.ok(fs.existsSync(path.join(dir2, 'My wiki', '3 - Wiki', 'Collaboration note.docx')));
});

test('review finds what is missing in a Word wiki, in English', async () => {
  const dir = tmp();
  const { wiki } = install({ target: dir, format: 'docx' });
  const n = '# Soil\n\nStatus: current\nUpdated: 2020-01-01\nVerified: not verified\nKeywords: soil\nSources: [missing](../Nothing.docx)\nMaintainer: [Assistant]\n';
  fs.writeFileSync(path.join(wiki, '3 - Wiki', 'Topics', 'Soil.docx'), D.markdownToDocx(n));
  fs.writeFileSync(path.join(wiki, '3 - Wiki', 'Topics', 'Broken.docx'), 'not a docx');
  const today = new Date(2026, 0, 15);
  const r = await review(wiki, {}, today);
  assert.strictEqual(r.lang.code, 'en');
  assert.ok(titles(r.findings.missingFromIndex).includes('Soil'));
  assert.ok(titles(r.findings.notVerified).includes('Soil'));
  assert.ok(titles(r.findings.stale).includes('Soil'));
  assert.ok(titles(r.findings.unreadable).includes('Broken'));
  assert.ok(!titles(r.findings.incompleteHeader).includes('Note template'));
  assert.match(report(r, {}, today).text, /## Missing from the INDEX \(1\)/);
});

test('review finds what is missing in a Word wiki, in Spanish', async () => {
  const dir = tmp();
  const { wiki } = install({ target: dir, format: 'docx', language: 'es' });
  const n = '# Suelo\n\nEstado: vigente\nActualizada: 01/01/2020\nVerificada: sin verificar\nPalabras clave: suelo\nFuentes: x\nMantenedor: [Asistente]\n';
  fs.writeFileSync(path.join(wiki, '3 - Wiki', 'Temas', 'Suelo.docx'), D.markdownToDocx(n, 'es-ES'));
  const today = new Date(2026, 0, 15);
  const r = await review(wiki, {}, today);
  assert.strictEqual(r.lang.code, 'es');
  assert.ok(titles(r.findings.missingFromIndex).includes('Suelo'));
  assert.ok(titles(r.findings.notVerified).includes('Suelo'));
  assert.ok(titles(r.findings.stale).includes('Suelo'));
  assert.ok(!titles(r.findings.incompleteHeader).includes('Plantilla de nota'));
  assert.match(report(r, {}, today).text, /## Faltan en el INDICE \(1\)/);
});

['en', 'es'].forEach(code => {
  test('review reads the ' + code + ' example wiki and its local links cleanly', async () => {
    const example = path.join(__dirname, '..', 'examples', code, 'garden-wiki');
    const r = await review(example, {}, new Date(2026, 2, 20));
    assert.strictEqual(r.lang.code, code);
    assert.strictEqual(r.findings.missingFromIndex.length, 0);
    assert.strictEqual(r.findings.incompleteHeader.length, 0);
    assert.strictEqual(r.findings.brokenLinks.length, 0);
    assert.strictEqual(r.findings.notVerified.length, 1, 'only the nursery note is unverified');
    assert.strictEqual(r.findings.reviewDue.length, 0);
    const later = await review(example, {}, new Date(2026, 4, 2));
    assert.strictEqual(later.findings.reviewDue.length, 1, 'the watering note asks to be reviewed on May 1');
    assert.ok(r.notes.length >= 10);
  });
});

test('review compares with the last report and skips accepted exceptions', async () => {
  const dir = tmp();
  const { wiki } = install({ target: dir, format: 'md', language: 'es' });
  const notePath = path.join(wiki, '3 - Wiki', 'Temas', 'Suelo.md');
  fs.writeFileSync(notePath, 'Estado: vigente\nActualizada: 01/01/2020\nFuentes: https://example.org/a https://example.org/b\n');
  const day1 = new Date(2026, 0, 15);
  const first = await review(wiki, {}, day1);
  assert.strictEqual(first.previous, null);
  fs.writeFileSync(path.join(wiki, '2026-01-15 - Revisión semanal de la wiki - [Lint].md'), report(first, {}, day1).text);

  fs.writeFileSync(notePath, 'Estado: vigente\nActualizada: 01/01/2020\nFuentes: https://example.org/a\n');
  const rules = path.join(wiki, '3 - Wiki', 'Reglas vigentes.md');
  fs.appendFileSync(rules, '\n- stale: Suelo — es una nota de referencia\n');
  const day2 = new Date(2026, 0, 22);
  const second = await review(wiki, {}, day2);
  assert.ok(second.previous && typeof second.previous.score === 'number');
  assert.deepStrictEqual(titles(second.findings.linksLost), ['Suelo']);
  assert.ok(!titles(second.findings.stale).includes('Suelo'));
  assert.ok(second.findings.exceptions.skipped >= 1);
  const text = report(second, {}, day2).text;
  assert.match(text, /revisión anterior: \d+/);
  assert.match(text, /Excepciones aceptadas salteadas: \d+ \(están en «Reglas vigentes»\)/);
});

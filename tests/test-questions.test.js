'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('node:child_process');
const os = require('os');
const Q = require('../scripts/local/test-questions');

const ROOT = path.resolve(__dirname, '..');
const SETS = { en: 'test-questions.md', es: 'preguntas-de-prueba.md' };
const load = code => Q.parseQuestions(fs.readFileSync(path.join(ROOT, 'examples', code, SETS[code]), 'utf8'));

test('says matches whole words, ignoring case, accents and markup', () => {
  assert.ok(Q.says('Riega los **Sábados**', 'sabados'));
  assert.ok(Q.says('beds 1 and 2.', '1'));
  assert.ok(!Q.says('28 °C', '8'));
  assert.ok(Q.says('it drains poorly', 'drain*'));
  assert.ok(!Q.says('it drains poorly', 'drain'));
  assert.ok(Q.says('at 8:00', '8 am|8:00'));
});

test('parseAnswers reads the text under each numbered heading', () => {
  assert.deepStrictEqual(Q.parseAnswers('intro\n## 1\nTuesday.\n1. a list\n\n## 2. The question\nSunday'), { 1: 'Tuesday.\n1. a list', 2: 'Sunday' });
});

test('parseQuestions rejects files that would give a false result', () => {
  assert.throws(() => Q.parseQuestions('nothing'), /did not find/);
  assert.throws(() => Q.parseQuestions('## 1. A?\n- Answer: b'), /Must have/);
  assert.throws(() => Q.parseQuestions('## 2. A?\n- Answer: b\n- Must have: b'), /numbered/);
});

Object.keys(SETS).forEach(code => {
  const { setup, questions } = load(code);
  const wiki = path.join(ROOT, 'examples', code, 'garden-wiki', '3 - Wiki');

  test(code + ': ten questions, and the expected answers pass their own check', () => {
    assert.strictEqual(questions.length, 10);
    assert.match(setup, /20/);
    questions.forEach(q => assert.deepStrictEqual(Q.check(q, q.answer), { n: q.n, pass: true, missing: [], extra: [] }, q.question));
  });

  test(code + ': every expected answer is in the notes it names', () => {
    questions.forEach(q => {
      assert.ok(q.notes.length, q.question);
      const text = q.notes.map(n => fs.readFileSync(path.join(wiki, n + '.md'), 'utf8')).join('\n');
      q.must.forEach(t => assert.ok(Q.says(text, t), q.n + ': "' + t + '" is not in ' + q.notes.join(', ')));
    });
  });

  test(code + ': the text for the bot gives nothing away', () => {
    const text = Q.prompt({ setup, questions });
    questions.forEach(q => {
      assert.ok(text.includes(q.question));
      assert.ok(!text.includes(q.answer));
    });
    assert.ok(!/Must have|Tiene que decir/.test(text));
  });
});

test('English and Spanish ask the same things in the same order', () => {
  const shape = code => load(code).questions.map(q => [q.notes.length, q.must.length, q.mustNot.length]);
  assert.deepStrictEqual(shape('es'), shape('en'));
});

test('the command compares two answer files and fails when one got worse', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'questions-'));
  const { questions } = load('en');
  const write = (name, change) => {
    const f = path.join(dir, name);
    fs.writeFileSync(f, questions.map(q => '## ' + q.n + '\n' + (change[q.n] || q.answer)).join('\n\n'));
    return f;
  };
  const before = write('before.md', { 8: 'Spray them with soap.' });
  const after = write('after.md', { 1: 'Tuesday, Thursday and Saturday at 9.' });
  const script = path.join(ROOT, 'scripts', 'local', 'test-questions.js');
  const file = path.join(ROOT, 'examples', 'en', SETS.en);
  assert.match(execFileSync('node', [script, file, before], { encoding: 'utf8' }), /^9 of 10 right[\s\S]*FAIL 8\./);
  const r = spawnSync('node', [script, file, before, after], { encoding: 'utf8' });
  assert.strictEqual(r.status, 1);
  assert.match(r.stdout, /Got worse:\n {2}1\./);
  assert.match(r.stdout, /Got better:\n {2}8\./);
  assert.strictEqual(spawnSync('node', [script, file, after, before], { encoding: 'utf8' }).status, 1);
  assert.strictEqual(spawnSync('node', [script, file, before, before], { encoding: 'utf8' }).status, 0);
});

'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { parsePlan, signatures, checkPlan, reportText, run, runWithoutWiki, LIMITS } = require('../scripts/local/check-plan');
const { markdownToDocx } = require('../scripts/local/docx');

const ROOT = path.resolve(__dirname, '..');
const NOW = new Date('2026-03-28T12:00:00Z');

/** The example garden with the collaboration module on top, as Ana has it. */
function garden(code) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-'));
  ['garden-wiki', 'with-collaboration'].forEach(part => {
    fs.cpSync(path.join(ROOT, 'examples', code, part), dir, { recursive: true });
  });
  const doing = path.join(dir, code === 'es' ? 'Colaboración/En curso' : 'Collaboration/In progress');
  return { dir, plan: path.join(doing, fs.readdirSync(doing).find(f => f.includes('Plan'))) };
}

const note = (title, words, text) => ({ title, words, text: text || '' });
const NOTES = [
  note('Now', 100), note('INDEX', 100), note('Current rules', 50),
  note('Collaboration note', 80, '- **Who does what:**\n  - [A]: garden.\n  - [B]: weather.\n- **Check times:** [C]: 8.'),
  note('Frost', 40), note('Watering', 60), note('Soil', 70), note('Seeds', 30),
];
const piece = (n, over) => Object.assign({
  n, name: 'p' + n, who: n === 1 ? '[A]' : '[B]', why: 'role', reads: 'Frost', delivers: 'x', doneWhen: 'y',
  waitsFor: 'nothing', tries: '1', state: 'to do', checked: 'not yet',
}, over);
const plan = (pieces, over) => Object.assign({
  id: 'P-20260328-1', request: 'r', understood: 'u', doneWhen: 'd', due: '2026-03-30 12:00', coordinator: '[A]', state: 'open', pieces,
}, over);
const problems = (pieces, over) => checkPlan(plan(pieces, over), NOTES, 'en', NOW).problems;
const finds = (pieces, over, re) => {
  const found = problems(pieces, over);
  assert.strictEqual(found.length, 1, found.join(' | '));
  assert.match(found[0], re);
};

['en', 'es'].forEach(code => {
  test(code + ': the example plan is within its limits and reads less than the wiki', () => {
    const { dir, plan: file } = garden(code);
    const r = run(dir, file, NOW);
    assert.deepStrictEqual(r.problems, []);
    assert.strictEqual(r.reading.pieces.length, 2);
    r.reading.pieces.forEach(p => assert.ok(p.words > 0));
    assert.ok(r.reading.base + r.reading.pieces.reduce((s, p) => s + p.words, 0) < r.reading.wiki);
  });

  test(code + ': a plan in Word reads the same as in markdown', () => {
    const { dir, plan: file } = garden(code);
    const docx = path.join(dir, 'plan.docx');
    fs.writeFileSync(docx, markdownToDocx(fs.readFileSync(file, 'utf8'), 'en-US'));
    assert.deepStrictEqual(run(dir, docx, NOW), run(dir, file, NOW));
  });

  test(code + ': the format in the reference has every field the script reads', () => {
    const text = fs.readFileSync(path.join(ROOT, 'skills/wiki/references/orchestration.md'), 'utf8');
    const block = text.match(/```text\n# Plan: <[^\n]*>\n[\s\S]*?```/g)[code === 'en' ? 0 : 1];
    const p = parsePlan(block.replace(/<number>|<número>/g, '1'));
    assert.strictEqual(p.pieces.length, 1);
    ['id', 'request', 'understood', 'doneWhen', 'due', 'coordinator', 'state'].forEach(k => assert.ok(p[k], k));
    ['who', 'why', 'reads', 'delivers', 'doneWhen', 'waitsFor', 'tries', 'state', 'checked'].forEach(k => assert.ok(p.pieces[0][k], k));
  });
});

test('a good plan has nothing to fix', () => {
  assert.deepStrictEqual(problems([piece(1), piece(2, { waitsFor: '1' })]), []);
});

test('it says when a plan is not needed', () => {
  finds([piece(2)], {}, /one piece/);
  finds([piece(1), piece(2, { who: '[A]' })], {}, /every piece is for the coordinator/);
});

test('it enforces the number of pieces, notes and tries', () => {
  finds([1, 2, 3, 4, 5].map(n => piece(n, { who: n % 2 ? '[A]' : '[B]' })), {}, /5 pieces, and the limit is 4/);
  finds([piece(1), piece(2, { reads: 'Frost ; Watering ; Soil ; Seeds' })], {}, /reads 4 notes, and the limit is 3/);
  finds([piece(1), piece(2, { tries: '3' })], {}, /3 tries, and the limit is 2/);
});

test('it finds bots and notes that do not exist', () => {
  finds([piece(1), piece(2, { who: '[C]' })], {}, /\[C\] is not in/);
  finds([piece(1), piece(2, { reads: 'Frosts' })], {}, /no note called "Frosts"/);
  // Work on code reads files and pages: they count for the limit, but they are not notes.
  assert.deepStrictEqual(problems([piece(1), piece(2, { reads: 'file: src/main.js ; https://example.org/docs ; Frost' })]), []);
  finds([piece(1), piece(2, { reads: 'file: a.js ; file: b.js ; archivo: c.js ; Frost' })], {}, /reads 4 notes, and the limit is 3/);
  finds([piece(1), piece(2, { reads: 'src/main.js' })], {}, /no note called "src\/main.js". If it is a file, write "file: src\/main.js"/);
  finds([piece(1), piece(2, { reads: 'Frosts' })], {}, /"Frosts"$/);
  assert.deepStrictEqual(problems([piece(1), piece(2, { reads: '`file: src/main.js`' })]), []);
  ['file: a.js, b.js', 'file: a.js,b.js', 'https://a.org/1, https://a.org/2', 'file: src/**', 'file: src/', 'file: <path in the repository>'].forEach(reads =>
    finds([piece(1), piece(2, { reads })], {}, /is not one file or address/));
  assert.deepStrictEqual(problems([piece(1), piece(2, { reads: 'https://a.org/x,y' })]), []);
  const text = reads => reportText(checkPlan(plan([piece(1), piece(2, { reads })]), NOTES, 'en', NOW));
  assert.match(text('file: a.js ; Frost'), /40 \(1 note, and 1 outside the wiki, not counted\)[\s\S]*Not checked: whether the files and addresses/);
  assert.doesNotMatch(text('Frost'), /Not checked|outside/);
  assert.deepStrictEqual(signatures(NOTES[3].text, 'Who does what'), ['[A]', '[B]']);
});

test('another conversation of the same bot can have a piece', () => {
  const seeds = '[A], conversation: Seed order';
  // It is work handed out, so the plan makes sense even with one signature in it.
  const here = { coordinator: '[A], conversation: garden' };
  const mine = piece(1, { who: '[A], conversation: Garden' });
  assert.deepStrictEqual(problems([mine, piece(2, { who: seeds })], here), []);
  // The accent in two characters, as some Macs write it.
  assert.deepStrictEqual(problems([mine, piece(2, { who: '[A], conversación: pedido'.normalize('NFD') })], here), []);
  // Unless it is the coordinator's own conversation.
  finds([mine, piece(2, { who: '[A], conversation: garden' })], here, /every piece is for the coordinator/);
  // Every mention of that bot says which conversation it is.
  finds([mine, piece(2, { who: seeds })], { coordinator: '[A]' }, /^Plan: \[A\] has more than one conversation/);
  finds([piece(1), piece(2, { who: seeds })], here, /^Piece 1: \[A\] has more than one conversation/);
  finds([piece(1), piece(2, { who: '[C], conversation: x' })], {}, /\[C\], conversation: x is not in/);
  // The conversation goes after the signature, not in place of it.
  ['[A], the other one', '[A], conversation: <which>', '[A] (seeds)', '[A, seeds chat]'].forEach(who =>
    finds([piece(1), piece(2, { who })], {}, /is not in "Collaboration note". For one of its conversations, write "\[A\], conversation: ..."/));
  assert.match(problems([piece(1), piece(2)], { coordinator: '[A, garden chat]' }).join(), /^Plan: \[A, garden chat\] is not in .* write "\[A\], conversation: ..."$/);
  finds([piece(1), piece(2, { who: '[Ab]' })], {}, /is not in "Collaboration note"$/);
});

['en', 'es'].forEach(code => {
  test(code + ': a plan can be checked without the wiki', () => {
    const { plan: file } = garden(code);
    const bots = signatures(fs.readFileSync(path.join(path.dirname(file), code === 'es' ? '../../3 - Wiki/Nota Colaboración.md' : '../../3 - Wiki/Collaboration note.md'), 'utf8'), code === 'es' ? 'Quién hace qué' : 'Who does what');
    assert.strictEqual(bots.length, 2);
    const r = runWithoutWiki(bots, file, NOW);
    assert.deepStrictEqual(r.problems, []);
    assert.strictEqual(r.reading.wiki, null);
    assert.deepStrictEqual(r.reading.pieces.map(p => p.notes), run(path.resolve(path.dirname(file), '../..'), file, NOW).reading.pieces.map(p => p.notes));
    assert.match(runWithoutWiki(bots.slice(0, 1), file, NOW).problems.join(), /is not in --bots/);
    const cut = file.replace(/\.md$/, '-2.md');
    fs.writeFileSync(cut, fs.readFileSync(file, 'utf8').replace(/^(Lee|Reads):.*$/m, '$1: '));
    assert.match(runWithoutWiki(bots, cut, NOW).problems.join(), code === 'es' ? /^Parte 1: "Lee" is empty$/ : /^Piece 1: "Reads" is empty$/);
  });
});

test('it finds waits that never end', () => {
  finds([piece(1, { waitsFor: '2' }), piece(2, { waitsFor: '1' })], {}, /wait for each other: 1, 2/);
  finds([piece(1), piece(2, { waitsFor: '2' })], {}, /wait for each other: 2/);
  finds([piece(1), piece(2, { waitsFor: '7' })], {}, /waits for 7, which is not in the plan/);
  finds([piece(1, { state: 'stopped' }), piece(2, { waitsFor: '1' })], {}, /cancel it, because it waits for 1/);
});

test('it finds plans past due and plans closed with work left', () => {
  finds([piece(1), piece(2)], { due: '2026-03-27 12:00' }, /was due 2026-03-27 12:00 and is still open/);
  finds([piece(1, { state: 'done', checked: 'yes, Frost' }), piece(2)], { state: 'closed' }, /closed and this is still "to do"/);
  finds([piece(1, { state: 'done', checked: 'yes, Frost' }), piece(2, { state: 'done' })], { state: 'closed' }, /nobody checked/);
});

test('it finds empty fields and placeholders left in', () => {
  finds([piece(1), piece(2, { doneWhen: '' })], {}, /"Done when" is empty/);
  finds([piece(1), piece(2)], { understood: '<one sentence>' }, /"Understood" is empty/);
});

test('the command ends with code 1 when there is something to fix', () => {
  const { dir, plan: file } = garden('en');
  const cmd = time => execFileSync('node', [path.join(ROOT, 'scripts/local/check-plan.js'), dir, file, '--now', time], { encoding: 'utf8', stdio: 'pipe' });
  assert.match(cmd('2026-03-28 12:00'), /within its limits/);
  assert.throws(() => cmd('2026-04-02 12:00'), e => e.status === 1 && /still open/.test(e.stdout));

  const raw = (...args) => execFileSync('node', [path.join(ROOT, 'scripts/local/check-plan.js'), ...args], { encoding: 'utf8', stdio: 'pipe' });
  const loose = ['--bots', '[Assistant] ; [Weather]', file];
  const out = raw(...loose, '--now', '2026-03-28 12:00');
  assert.match(out, /within its limits/);
  assert.match(out, /: 1\n[\s\S]*Not checked: whether the notes it names exist/);
  assert.throws(() => raw(...loose, '--now', '2026-04-02 12:00'), e => e.status === 1 && /still open/.test(e.stdout));
  [[dir, file, '--now'], ['--bots', 'Assistant', file], ['--bots', file], ['--bots', '[Assistant]', dir, file], [file], ['--bots=[Assistant]', file]]
    .forEach(args => assert.throws(() => raw(...args), e => e.status === 1 && /^Usage:/.test(e.stderr), args.join(' ')));
});

test('the limits in the script are the ones the skill and the reference give', () => {
  const skill = fs.readFileSync(path.join(ROOT, 'skills/wiki-orchestrate/SKILL.md'), 'utf8');
  assert.ok(skill.includes('**' + LIMITS.PIECES + ' pieces**'));
  assert.ok(skill.includes('**' + LIMITS.NOTES + ' notes**'));
  assert.strictEqual(LIMITS.TRIES, 2);
});

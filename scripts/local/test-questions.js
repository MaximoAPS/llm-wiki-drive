#!/usr/bin/env node
'use strict';
/**
 * llm-wiki-drive — test questions
 *
 * Checks a bot's answers against a list of questions with known answers, so
 * you can tell whether a change to the skills, the model or the wiki made the
 * answers better or worse. It only reads files and prints: it does not call
 * any model. The guide is in docs/test-questions.md.
 *
 * Usage:
 *   node scripts/local/test-questions.js <questions.md>
 *       prints the questions, without the answers, to paste to the bot
 *   node scripts/local/test-questions.js <questions.md> <answers.md>
 *       checks the answers
 *   node scripts/local/test-questions.js <questions.md> <before.md> <after.md>
 *       checks both and says what got better or worse
 *
 * It ends with code 1 when a file is wrong or when an answer got worse.
 */

const fs = require('fs');
const { normalize } = require('../apps-script/lint.gs');

const FIELDS = {
  answer: ['Answer', 'Respuesta'],
  notes: ['Notes', 'Notas'],
  must: ['Must have', 'Tiene que decir'],
  mustNot: ['Must not have', 'No tiene que decir'],
  checks: ['Checks', 'Prueba'],
};

const splitList = s => s.split(';').map(x => x.trim()).filter(Boolean);

/**
 * Reads a questions file: one "## <number>. <question>" per question, followed
 * by "- <field>: <value>" lines. Text before the first question is the setup
 * the bot needs (today's date, for example).
 * Returns { setup, questions: [{ n, question, answer, notes, must, mustNot, checks }] }.
 */
function parseQuestions(text) {
  const setup = [];
  const questions = [];
  let current = null;
  String(text).split(/\r?\n/).forEach(line => {
    const head = line.match(/^##\s+(\d+)\.\s+(.+)$/);
    if (head) {
      current = { n: +head[1], question: head[2].trim(), answer: '', notes: [], must: [], mustNot: [], checks: '' };
      questions.push(current);
      return;
    }
    if (!current) {
      if (/^>\s?/.test(line)) setup.push(line.replace(/^>\s?/, ''));
      return;
    }
    const m = line.match(/^-\s+([^:]+):\s*(.+)$/);
    if (!m) return;
    const key = Object.keys(FIELDS).find(k => FIELDS[k].indexOf(m[1].trim()) !== -1);
    if (!key) return;
    if (key === 'answer' || key === 'checks') current[key] = m[2].trim();
    else current[key] = splitList(m[2]);
  });
  questions.forEach((q, i) => {
    if (q.n !== i + 1) throw new Error('Question ' + (i + 1) + ' is numbered ' + q.n + '.');
    if (!q.answer || !q.must.length) throw new Error('Question ' + q.n + ' needs an answer and a "' + FIELDS.must[0] + '" line.');
  });
  if (!questions.length) throw new Error('I did not find any question ("## 1. ...").');
  return { setup: setup.join('\n').trim(), questions };
}

/** Reads the bot's answers: the text under each "## <number>" heading. */
function parseAnswers(text) {
  const answers = {};
  let n = null;
  String(text).split(/\r?\n/).forEach(line => {
    const head = line.match(/^#{1,3}\s*(\d+)\b\.?(.*)$/);
    if (head) {
      n = +head[1];
      answers[n] = '';
    } else if (n !== null) {
      answers[n] += line + '\n';
    }
  });
  Object.keys(answers).forEach(k => { answers[k] = answers[k].trim(); });
  return answers;
}

/**
 * Whether a text says a term: whole words, ignoring case, accents and markup.
 * "a|b" accepts either, and "drain*" accepts any word that starts with it.
 */
function says(text, term) {
  const clean = ' ' + normalize(String(text).replace(/[*_`]/g, '')) + ' ';
  return term.split('|').some(option => {
    const word = normalize(option);
    if (!word) return false;
    const open = word.endsWith('*');
    const body = (open ? word.slice(0, -1) : word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(?<![\\p{L}\\p{N}])' + body + (open ? '' : '(?![\\p{L}\\p{N}])'), 'u').test(clean);
  });
}

/** Checks one answer. Returns { n, pass, missing, extra }. */
function check(q, answer) {
  if (!answer) return { n: q.n, pass: false, noAnswer: true, missing: [], extra: [] };
  const missing = q.must.filter(t => !says(answer, t));
  const extra = q.mustNot.filter(t => says(answer, t));
  return { n: q.n, pass: !missing.length && !extra.length, missing, extra };
}

function checkAll(questions, answers) {
  return questions.map(q => check(q, answers[q.n]));
}

/** The text to give the bot: the questions, without anything that tells the answers. */
function prompt(file) {
  return [
    file.setup,
    'Answer these questions using only the wiki. If the wiki does not have the answer, say so. ' +
      'Put each answer under a heading with its number, like "## 1", and say which note it comes from.',
    file.questions.map(q => q.n + '. ' + q.question).join('\n'),
  ].filter(Boolean).join('\n\n') + '\n';
}

function explain(r) {
  if (r.noAnswer) return 'no answer';
  return [
    r.missing.length ? 'does not say: ' + r.missing.join('; ') : '',
    r.extra.length ? 'should not say: ' + r.extra.join('; ') : '',
  ].filter(Boolean).join('. ');
}

function reportOne(questions, results) {
  const lines = [results.filter(r => r.pass).length + ' of ' + results.length + ' right', ''];
  results.forEach((r, i) => {
    const q = questions[i];
    lines.push((r.pass ? 'ok   ' : 'FAIL ') + q.n + '. ' + q.question);
    if (!r.pass) lines.push('       ' + explain(r), '       expected: ' + q.answer);
  });
  return lines.join('\n') + '\n';
}

function reportTwo(questions, before, after) {
  const count = list => list.filter(r => r.pass).length;
  const list = (title, want) => {
    const rows = questions.filter((q, i) => want(before[i].pass, after[i].pass));
    return rows.length ? ['', title].concat(rows.map(q => {
      const r = after[q.n - 1];
      return '  ' + q.n + '. ' + q.question + (r.pass ? '' : '\n       ' + explain(r) + '\n       expected: ' + q.answer);
    })) : [];
  };
  return ['Before: ' + count(before) + ' of ' + questions.length + '. After: ' + count(after) + ' of ' + questions.length + '.']
    .concat(list('Got worse:', (b, a) => b && !a))
    .concat(list('Got better:', (b, a) => !b && a))
    .concat(list('Still wrong:', (b, a) => !b && !a))
    .join('\n') + '\n';
}

function main(argv) {
  const [questionsFile, first, second] = argv;
  if (!questionsFile || questionsFile === '--help' || questionsFile === '-h') {
    console.log('Usage: node scripts/local/test-questions.js <questions.md> [<answers.md>] [<answers after a change.md>]');
    return questionsFile ? 0 : 1;
  }
  const file = parseQuestions(fs.readFileSync(questionsFile, 'utf8'));
  if (!first) {
    process.stdout.write(prompt(file));
    return 0;
  }
  const read = f => checkAll(file.questions, parseAnswers(fs.readFileSync(f, 'utf8')));
  const before = read(first);
  if (!second) {
    process.stdout.write(reportOne(file.questions, before));
    return 0;
  }
  const after = read(second);
  process.stdout.write(reportTwo(file.questions, before, after));
  return before.some((r, i) => r.pass && !after[i].pass) ? 1 : 0;
}

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error('Could not check the answers: ' + e.message);
    process.exitCode = 1;
  }
}

module.exports = { parseQuestions, parseAnswers, says, check, checkAll, prompt, reportOne, reportTwo };

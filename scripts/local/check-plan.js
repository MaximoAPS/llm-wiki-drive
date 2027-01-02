#!/usr/bin/env node
'use strict';
/**
 * llm-wiki-drive — plan check
 *
 * Checks a plan written with the wiki-orchestrate skill before its pieces are
 * handed out, and again before it is closed: that it respects its limits, that
 * every bot and note it names exists, and that nothing waits in a circle. It
 * also counts how many words the plan asks each bot to read, which is not the
 * same as what the bot read. It only reads files and prints: it does not call
 * any model or change the wiki.
 *
 * Usage:
 *   node scripts/local/check-plan.js <wiki folder> <plan file> [--now "YYYY-MM-DD HH:MM"]
 *   node scripts/local/check-plan.js --bots "[A] ; [B]" <plan file> [--now ...]
 *
 *   --bots  the bots' signatures, for a plan with no wiki folder at hand. It
 *           can't tell then whether the notes exist or how long they are.
 *   --now   the time to compare "Due" with, in UTC (default: this computer's)
 *
 * It ends with code 1 when the plan has something to fix.
 */

const fs = require('fs');
const path = require('path');
const { readDocx } = require('./docx');
const { readNotes } = require('./review');
const { LANGUAGES, detectLanguage } = require('../apps-script/language.gs');
const { normalize } = require('../apps-script/lint.gs');

/** The limits in skills/wiki/references/orchestration.md. Change both together. */
const LIMITS = { PIECES: 4, NOTES: 3, TRIES: 2 };

const NAMES = {
  en: { piece: 'Piece', baseNotes: ['Now', 'INDEX', 'Current rules', 'Collaboration note'], roster: 'Collaboration note', who: 'Who does what' },
  es: { piece: 'Parte', baseNotes: ['Ahora', 'INDICE', 'Reglas vigentes', 'Nota Colaboración'], roster: 'Nota Colaboración', who: 'Quién hace qué' },
};

const PLAN_FIELDS = {
  id: ['ID', 'ID'],
  request: ['Request', 'Pedido'],
  understood: ['Understood', 'Entendido'],
  doneWhen: ['Done when', 'Listo cuando'],
  due: ['Due (UTC)', 'Vence (UTC)'],
  coordinator: ['Coordinator', 'Coordinador'],
  state: ['State', 'Estado'],
};

const PIECE_FIELDS = {
  who: ['Who', 'Quién'],
  why: ['Why', 'Por qué'],
  reads: ['Reads', 'Lee'],
  delivers: ['Delivers', 'Entrega'],
  doneWhen: ['Done when', 'Listo cuando'],
  waitsFor: ['Waits for', 'Espera a'],
  tries: ['Tries', 'Intentos'],
  state: ['State', 'Estado'],
  checked: ['Checked', 'Comprobado'],
};

const STATES = {
  open: ['open', 'abierto'],
  owner: ['waiting for the owner', 'espera al dueño'],
  closed: ['closed', 'cerrado'],
};

const PIECE_STATES = {
  todo: ['to do', 'pendiente'],
  doing: ['in progress', 'en curso'],
  done: ['done', 'terminada'],
  stopped: ['stopped', 'frenada'],
  cancelled: ['cancelled', 'cancelada'],
};

const NOT_YET = ['not yet', 'todavia no'];
const NOTHING = ['nothing', 'none', 'nada', 'ninguna'];

const splitList = s => String(s || '').split(';').map(x => x.trim()).filter(Boolean);
/** Something to read that is not a note: a web address, or a file of a code repository. */
const isOutside = t => /^https?:\/\//i.test(t) || /^(?:file|archivo):\s*\S/i.test(t);
/** A file or address that is not just one: a placeholder, a pattern, a folder or several with commas. */
const notOneFile = t => (/^(?:file|archivo):/i.test(t) && /[<>*,]|\/$/.test(t)) || /,\s*https?:/i.test(t);
/** A title that looks like a file: "src/main.js", "README.md". */
const looksLikeFile = t => /\/|\.[a-z]{1,5}$/i.test(t);
/** "[A], conversation: seeds" -> { bot: '[A]', conversation: 'seeds' }: another conversation of the same bot. */
function splitWho(who) {
  const m = String(who || '').normalize('NFC').match(/^(\[[^\]]+\])\s*,\s*(?:conversation|conversaci[oó]n):\s*([^<>]+)$/i);
  return m ? { bot: m[1], conversation: normalize(m[2]) } : { bot: String(who || ''), conversation: '' };
}
const isNothing = s => NOTHING.indexOf(normalize(s)) !== -1;

/** The key of `table` whose names include `value`, or ''. */
function keyOf(table, value) {
  const v = normalize(value);
  return Object.keys(table).find(k => table[k].some(n => normalize(n) === v)) || '';
}

/** "Field: value" lines, with or without bullets and bold. */
function readFields(lines, table) {
  const out = {};
  lines.forEach(line => {
    const m = line.replace(/\*\*/g, '').match(/^\s*(?:[-*•]\s*)?([^:]{2,30}):\s*(.*)$/);
    const key = m && keyOf(table, m[1]);
    if (key && out[key] === undefined) out[key] = m[2].trim();
  });
  return out;
}

/**
 * Reads a plan: its fields, then one heading "Piece <n> - <name>" per piece.
 * Works on markdown and on the text of a Word or Google document.
 */
function parsePlan(text) {
  const words = Object.values(NAMES).map(n => n.piece).join('|');
  const heading = new RegExp('^#*\\s*(?:' + words + ')\\s+(\\d+)\\s*[-–—:]\\s*(.+)$', 'i');
  const head = [];
  const pieces = [];
  let current = null;
  String(text).split(/\r?\n/).forEach(line => {
    const m = line.replace(/\*\*/g, '').match(heading);
    if (m) {
      current = { n: Number(m[1]), name: m[2].trim(), lines: [] };
      pieces.push(current);
    } else if (/^#{1,2}\s/.test(line)) {
      // Another section ends the pieces; the title comes before any of them.
      current = pieces.length ? { lines: [] } : null;
    } else {
      (current ? current.lines : head).push(line);
    }
  });
  return Object.assign(readFields(head, PLAN_FIELDS), {
    pieces: pieces.map(p => Object.assign({ n: p.n, name: p.name }, readFields(p.lines, PIECE_FIELDS))),
  });
}

/** The signatures under "Who does what" in the Collaboration note. */
function signatures(text, who) {
  const lines = String(text).split(/\r?\n/);
  const start = lines.findIndex(l => normalize(l).indexOf(normalize(who)) !== -1);
  const found = [];
  for (let i = start + 1; start !== -1 && i < lines.length; i++) {
    const m = lines[i].replace(/\*\*/g, '').match(/^\s*(?:[-*•]\s*)?(\[[^\]]+\])\s*:/);
    if (!m) break;
    found.push(m[1]);
  }
  return found;
}

/** Follows "waits for" from each piece; returns the pieces that are in a circle. */
function inCircle(waits) {
  const reaches = (from, to, seen) => (waits[from] || []).some(n => {
    if (n === to) return true;
    if (seen.has(n)) return false;
    seen.add(n);
    return reaches(n, to, seen);
  });
  return Object.keys(waits).map(Number).filter(n => reaches(n, n, new Set()));
}

/**
 * Checks a parsed plan against the wiki. notes: [{ title, words, text }].
 * now: a Date. bots: the signatures, when there is no wiki to read them from;
 * then notes is ignored. Returns { problems: [text], reading: { base, pieces,
 * wiki } }, with wiki null when there is none.
 */
function checkPlan(plan, notes, code, now, bots) {
  const names = NAMES[code];
  const problems = [];
  const label = p => names.piece + ' ' + p.n;
  const byTitle = {};
  if (bots) notes = [];
  notes.forEach(n => { byTitle[normalize(n.title)] = n; });
  const count = titles => titles.reduce((sum, t) => sum + ((byTitle[normalize(t)] || {}).words || 0), 0);
  const missing = (o, table, where) => Object.keys(table).forEach(k => {
    if (!o[k] || /^<.*>$/.test(o[k])) problems.push(where + ': "' + table[k][code === 'es' ? 1 : 0] + '" is empty');
  });

  const coordinator = splitWho(plan.coordinator);
  const isCoordinator = who => {
    const w = splitWho(who);
    return normalize(w.bot) === normalize(coordinator.bot) && w.conversation === coordinator.conversation;
  };
  /** The bots with a conversation named somewhere in the plan: then every mention needs one. */
  const split = [plan.coordinator].concat(plan.pieces.map(p => p.who)).map(splitWho).filter(w => w.conversation).map(w => normalize(w.bot));
  const unnamed = who => who && !splitWho(who).conversation && split.indexOf(normalize(who)) !== -1;
  const sayWhich = who => who + ' has more than one conversation in this plan, so write which one: "' + who + ', ' + (code === 'es' ? 'conversación' : 'conversation') + ': ..."';

  missing(plan, PLAN_FIELDS, 'Plan');
  const state = keyOf(STATES, plan.state);
  if (plan.state && !state) problems.push('Plan: I don\'t know the state "' + plan.state + '"');
  if (plan.pieces.length < 2) problems.push('Plan: ' + (plan.pieces.length ? 'one piece' : 'no pieces') + ', so it doesn\'t need a plan');
  else if (plan.coordinator && plan.pieces.every(p => isCoordinator(p.who))) problems.push('Plan: every piece is for the coordinator, so it doesn\'t need a plan');
  if (plan.pieces.length > LIMITS.PIECES) problems.push('Plan: ' + plan.pieces.length + ' pieces, and the limit is ' + LIMITS.PIECES);

  const due = String(plan.due || '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/);
  if (plan.due && !due) problems.push('Plan: write "Due" as YYYY-MM-DD HH:MM');
  if (due && state === 'open' && new Date(due[1] + 'T' + due[2] + ':00Z') < now) problems.push('Plan: it was due ' + due[0] + ' and is still open');

  const roster = byTitle[normalize(names.roster)];
  const known = bots || (roster ? signatures(roster.text, names.who) : []);
  const list = bots ? '--bots' : '"' + names.roster + '"';
  if (!known.length) problems.push('Plan: I found no signatures under "' + names.who + '" in "' + names.roster + '"');
  const knows = who => known.some(k => normalize(k) === normalize(splitWho(who).bot));
  /** "[A, the seeds chat]" or "[A] (seeds)": a known bot with the conversation written another way. */
  const hint = who => {
    const bot = known.find(k => normalize(who).indexOf(normalize(k).slice(0, -1)) === 0 && /^[\],\s]/.test(normalize(who).slice(normalize(k).length - 1)));
    return bot ? '. For one of its conversations, write "' + bot + ', ' + (code === 'es' ? 'conversación' : 'conversation') + ': ..."' : '';
  };
  if (plan.coordinator && known.length && !knows(plan.coordinator)) problems.push('Plan: ' + plan.coordinator + ' is not in ' + list + hint(plan.coordinator));

  if (unnamed(plan.coordinator)) problems.push('Plan: ' + sayWhich(plan.coordinator));
  const numbers = plan.pieces.map(p => p.n);
  const stateOf = n => keyOf(PIECE_STATES, (plan.pieces.find(p => p.n === n) || {}).state || '');
  const waits = {};
  const pieces = plan.pieces.map(p => {
    missing(p, PIECE_FIELDS, label(p));
    if (numbers.filter(n => n === p.n).length > 1) problems.push(label(p) + ': the number is repeated');
    if (p.who && known.length && !knows(p.who)) problems.push(label(p) + ': ' + p.who + ' is not in ' + list + hint(p.who));
    if (unnamed(p.who)) problems.push(label(p) + ': ' + sayWhich(p.who));

    const reads = isNothing(p.reads) ? [] : splitList(p.reads).map(t => t.replace(/^`(.*)`$/, '$1').replace(/^\[([^\]]+)\]\(.*\)$/, '$1'));
    const outside = reads.filter(isOutside);
    if (reads.length > LIMITS.NOTES) problems.push(label(p) + ': reads ' + reads.length + ' notes, and the limit is ' + LIMITS.NOTES);
    reads.filter(notOneFile).forEach(t => problems.push(label(p) + ': "' + t + '" is not one file or address. Write each one whole, separated by ";"'));
    reads.filter(t => !bots && !isOutside(t) && !byTitle[normalize(t)]).forEach(t => problems.push(label(p) + ': there is no note called "' + t + '"' +
      (looksLikeFile(t) ? '. If it is a file, write "' + (code === 'es' ? 'archivo' : 'file') + ': ' + t + '"' : '')));

    waits[p.n] = isNothing(p.waitsFor) ? [] : (String(p.waitsFor || '').match(/\d+/g) || []).map(Number);
    if (p.waitsFor && !isNothing(p.waitsFor) && !waits[p.n].length) problems.push(label(p) + ': say which piece it waits for, by number');
    waits[p.n].filter(n => numbers.indexOf(n) === -1).forEach(n => problems.push(label(p) + ': waits for ' + n + ', which is not in the plan'));

    if (p.tries && !/^\d+$/.test(p.tries)) problems.push(label(p) + ': write "Tries" as a number');
    if (Number(p.tries) > LIMITS.TRIES) problems.push(label(p) + ': ' + p.tries + ' tries, and the limit is ' + LIMITS.TRIES);
    const pieceState = keyOf(PIECE_STATES, p.state);
    if (p.state && !pieceState) problems.push(label(p) + ': I don\'t know the state "' + p.state + '"');
    const pending = pieceState === 'todo' || pieceState === 'doing';
    waits[p.n].filter(n => pending && ['stopped', 'cancelled'].indexOf(stateOf(n)) !== -1).forEach(n => problems.push(label(p) + ': cancel it, because it waits for ' + n + ', which was not finished'));
    if (state === 'closed' && pieceState === 'done' && NOT_YET.indexOf(normalize(p.checked)) !== -1) problems.push(label(p) + ': the plan is closed and nobody checked this one');
    if (state === 'closed' && pending) problems.push(label(p) + ': the plan is closed and this is still "' + p.state + '"');
    return { n: p.n, name: p.name, who: p.who || '', notes: reads.length, words: count(reads), outside: outside.length };
  });
  const circle = inCircle(waits);
  if (circle.length) problems.push('Plan: these pieces wait for each other: ' + circle.join(', '));

  return { problems, reading: { base: count(names.baseNotes), pieces, wiki: bots ? null : notes.reduce((s, n) => s + n.words, 0) } };
}

function reportText(result) {
  const r = result.reading;
  const lines = result.problems.length
    ? ['To fix: ' + result.problems.length].concat(result.problems.map(p => '- ' + p))
    : ['The plan is within its limits.'];
  const outside = r.pieces.some(p => p.outside);
  const notes = n => n + (n === 1 ? ' note' : ' notes');
  if (r.wiki === null) {
    lines.push('', 'What the plan asks to read:');
    r.pieces.forEach(p => lines.push('- ' + p.n + ' - ' + p.name + ' ' + p.who + ': ' + p.notes));
    lines.push('', 'Not checked: whether the notes' + (outside ? ', files and addresses' : '') + ' it names exist. Without the wiki folder, that is yours to do.');
    return lines.join('\n');
  }
  lines.push('', 'What the plan asks to read, in words:', '- To coordinate: ' + r.base + ' (base pages)');
  r.pieces.forEach(p => lines.push('- ' + p.n + ' - ' + p.name + ' ' + p.who + ': ' + p.words + ' (' + notes(p.notes - p.outside) + (p.outside ? ', and ' + p.outside + ' outside the wiki, not counted' : '') + ')'));
  lines.push('- The whole wiki: ' + r.wiki);
  if (outside) lines.push('', 'Not checked: whether the files and addresses it names exist. That is yours to do.');
  return lines.join('\n');
}

const readPlan = file => (path.extname(file).toLowerCase() === '.docx'
  ? readDocx(fs.readFileSync(file)).text
  : fs.readFileSync(file, 'utf8'));

/** Checks a plan with no wiki folder; bots: ['[A]', '[B]']. */
function runWithoutWiki(bots, planFile, now) {
  const text = readPlan(planFile);
  const plan = parsePlan(text);
  const code = /^[^\w\n]*(?:Pedido|Entendido|Coordinador|Parte\s+\d+)\b/mi.test(text) ? 'es' : 'en';
  return checkPlan(plan, [], code, now, bots);
}

function run(root, planFile, now) {
  const { notes } = readNotes(path.join(root, LANGUAGES.en.wikiFolder), ''); // the same name in every language
  const code = detectLanguage(notes.map(n => n.title)) || 'en';
  const text = readPlan(planFile);
  return checkPlan(parsePlan(text), notes, code, now);
}

function main(args) {
  const files = args.slice();
  /** Takes "--name value" out of the list; undefined when it isn't there. */
  const option = name => {
    const at = files.indexOf(name);
    return at === -1 ? undefined : files.splice(at, 2)[1] || '';
  };
  const time = option('--now');
  const now = time === undefined ? new Date() : new Date(/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}$/.test(time) ? time.replace(' ', 'T') + ':00Z' : NaN);
  const given = option('--bots');
  const bots = given === undefined ? null : splitList(given);
  const badBots = bots && (!bots.length || bots.some(b => !/^\[[^\]]+\]$/.test(b)));
  if (files.length !== (bots ? 1 : 2) || files.some(f => /^--/.test(f)) || isNaN(now) || badBots) {
    console.error('Usage: node scripts/local/check-plan.js <wiki folder> <plan file> [--now "YYYY-MM-DD HH:MM"]\n' +
      '       node scripts/local/check-plan.js --bots "[A] ; [B]" <plan file> [--now "YYYY-MM-DD HH:MM"]');
    return 1;
  }
  const result = bots ? runWithoutWiki(bots, files[0], now) : run(files[0], files[1], now);
  console.log(reportText(result));
  return result.problems.length ? 1 : 0;
}

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}

module.exports = { parsePlan, signatures, checkPlan, reportText, run, runWithoutWiki, LIMITS };

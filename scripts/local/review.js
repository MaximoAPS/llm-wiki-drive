#!/usr/bin/env node
'use strict';
/**
 * llm-wiki-drive — weekly wiki review in a folder on your computer
 *
 * The equivalent of lint.gs for OneDrive (or any synced folder): it reads the
 * documents in "3 - Wiki" and its subfolders (.docx, .md or .txt) and leaves a
 * new report at the root of the wiki, in the wiki's language. It does not
 * edit, move or delete any note.
 *
 * Usage:
 *   node scripts/local/review.js <wiki folder> [options]
 *
 * Options:
 *   --language en|es     the wiki's language (default: detected from INDEX or INDICE)
 *   --max-words N        longest a note can be (default 1200)
 *   --days-updated N     (default 30)
 *   --days-verified N    (default 60)
 *   --external-links     also check web pages (makes requests to the internet)
 *   --format docx|md     report format (default: the one the wiki uses most)
 *   --no-report          only print the result
 *
 * Like lint.gs, it skips the findings listed under "Accepted exceptions" in
 * Current rules, and compares with the last report it left at the wiki's root.
 */

const fs = require('fs');
const path = require('path');
const { readDocx, markdownToDocx } = require('./docx');
const { LANGUAGES, getLanguage, detectLanguage } = require('../apps-script/language.gs');
const {
  checkNotes, addLinkFinding, linkResultFromStatus, reportMarkdown, reportName, countWords, extractUrls, isGoogle,
  checkLinksLost, parseExceptions, applyExceptions, parseReportData, normalize,
} = require('../apps-script/lint.gs');

const CONFIG = {
  LANGUAGE: '',
  SIGNATURE: 'Lint',
  MAX_WORDS: 1200,
  DAYS_UPDATED: 30,
  DAYS_VERIFIED: 60,
  EXTERNAL_LINKS: false,
  MAX_EXTERNAL_LINKS: 60,
};

const EXTENSIONS = ['.docx', '.md', '.txt'];

// ─── Reading ────────────────────────────────────────────────────────────────

/** Links to other files written as [text](path) in markdown. */
function markdownLinks(text) {
  const links = [];
  const re = /\]\(([^)\s]+)\)/g;
  let m;
  while ((m = re.exec(text))) links.push(m[1]);
  return links;
}

function readNote(file) {
  if (path.extname(file).toLowerCase() === '.docx') return readDocx(fs.readFileSync(file));
  const text = fs.readFileSync(file, 'utf8');
  return { text, links: markdownLinks(text) };
}

/** Reads the documents in a folder and its subfolders. Those it cannot open go to "unreadable". */
function readNotes(folder, rel, acc) {
  acc = acc || { notes: [], unreadable: [] };
  fs.readdirSync(folder, { withFileTypes: true })
    .filter(e => !e.name.startsWith('.') && !e.name.startsWith('~$'))
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach(e => {
      const full = path.join(folder, e.name);
      if (e.isDirectory()) {
        readNotes(full, rel ? rel + '/' + e.name : e.name, acc);
        return;
      }
      const ext = path.extname(e.name).toLowerCase();
      if (EXTENSIONS.indexOf(ext) === -1) return;
      const title = path.basename(e.name, path.extname(e.name));
      try {
        const { text, links } = readNote(full);
        extractUrls(text).forEach(u => { if (links.indexOf(u) === -1) links.push(u); });
        acc.notes.push({
          id: (rel ? rel + '/' : '') + e.name,
          title,
          path: rel,
          file: full,
          format: ext.slice(1),
          text,
          words: countWords(text),
          links,
        });
      } catch (err) {
        acc.unreadable.push({ title, path: rel, detail: err.message });
      }
    });
  return acc;
}

// ─── Links ──────────────────────────────────────────────────────────────────

/** Links to cloud storage that only open with an account: they are not checked. */
function isSignedInCloud(url) {
  return isGoogle(url) || /^https?:\/\/([a-z0-9-]+\.)*(1drv\.ms|onedrive\.live\.com|sharepoint\.com|office\.com|live\.com)\//i.test(url);
}

function checkLocalLink(url, note, lang) {
  let target = url.split('#')[0];
  if (!target) return { state: 'ok' };
  if (/^file:\/\//i.test(target)) target = decodeURI(target.replace(/^file:\/\//i, ''));
  else target = path.resolve(path.dirname(note.file), decodeURI(target));
  return fs.existsSync(target) ? { state: 'ok' } : { state: 'broken', reason: lang.text.links.fileMissing };
}

async function checkExternalLink(url, lang) {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    const r = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal });
    clearTimeout(timer);
    return linkResultFromStatus(r.status, lang);
  } catch (e) {
    return { state: 'doubtful', reason: lang.text.links.noResponse(String(e.message || e).slice(0, 80)) };
  }
}

// ─── Review ─────────────────────────────────────────────────────────────────

/** The wiki's language: the setting, or what its document names say, or English. */
function wikiLanguage(root, config) {
  if (config.LANGUAGE) return getLanguage(config.LANGUAGE);
  const names = [];
  [root, path.join(root, '3 - Wiki')].forEach(dir => {
    if (fs.existsSync(dir)) fs.readdirSync(dir).forEach(n => names.push(n.replace(/\.(docx|md|txt)$/i, '')));
  });
  return getLanguage(detectLanguage(names));
}

async function review(root, config, today) {
  config = Object.assign({}, CONFIG, config || {});
  today = today || new Date();
  const lang = wikiLanguage(root, config);
  const wikiFolder = path.join(root, lang.wikiFolder);
  if (!fs.existsSync(wikiFolder)) throw new Error('I did not find "' + lang.wikiFolder + '" in ' + root + '.');

  const { notes, unreadable } = readNotes(wikiFolder, '');
  notes.sort((a, b) => a.title.localeCompare(b.title));
  const findings = checkNotes(notes, {
    lang, today, maxWords: config.MAX_WORDS, daysUpdated: config.DAYS_UPDATED, daysVerified: config.DAYS_VERIFIED,
  });
  findings.unreadable = unreadable.map(u => ({ note: u, detail: u.detail }));

  const cache = {};
  let externalChecked = 0;
  for (const note of notes) {
    for (const url of note.links) {
      const key = /^https?:/i.test(url) ? url : note.file + '|' + url;
      let r = cache[key];
      if (!r) {
        if (/^mailto:/i.test(url)) r = { state: 'skipped' };
        else if (!/^https?:/i.test(url)) r = checkLocalLink(url, note, lang);
        else if (isSignedInCloud(url)) r = { state: 'skipped' };
        else if (config.EXTERNAL_LINKS && externalChecked < config.MAX_EXTERNAL_LINKS) {
          externalChecked++;
          r = await checkExternalLink(url, lang);
        } else r = { state: 'skipped' };
        cache[key] = r;
      }
      addLinkFinding(findings, note, url, r);
    }
  }

  const previous = previousReportData(root, lang, config.SIGNATURE);
  checkLinksLost(findings, notes, previous, lang);
  const rulesNote = notes.find(n => !n.path && normalize(n.title) === normalize(lang.rulesDoc));
  applyExceptions(findings, parseExceptions(rulesNote ? rulesNote.text : '', lang));
  return { notes, findings, externalChecked, lang, previous };
}

/**
 * The data of the most recent report this script left at the wiki's root
 * ("YYYY-MM-DD - <report name> - [<signature>]"), or null.
 */
function previousReportData(root, lang, signature) {
  const suffix = ' - ' + lang.text.reportName + ' - [' + signature + ']';
  const reports = fs.readdirSync(root)
    .filter(n => /^\d{4}-\d{2}-\d{2} - /.test(n) && /\.(docx|md)$/i.test(n) && n.replace(/\.(docx|md)$/i, '').endsWith(suffix))
    .sort();
  for (let i = reports.length - 1; i >= 0; i--) {
    try {
      const data = parseReportData(readNote(path.join(root, reports[i])).text);
      if (data) return data;
    } catch (e) {
      // An unreadable report is skipped: the comparison is optional.
    }
  }
  return null;
}

// ─── Report ─────────────────────────────────────────────────────────────────

function pad(n) {
  return String(n).padStart(2, '0');
}

function isoDate(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

function report(result, config, today) {
  config = Object.assign({}, CONFIG, config || {});
  const time = pad(today.getHours()) + ':' + pad(today.getMinutes());
  const localTime = result.lang.dayFirst
    ? pad(today.getDate()) + '/' + pad(today.getMonth() + 1) + '/' + today.getFullYear() + ' ' + time
    : isoDate(today) + ' ' + time;
  return reportMarkdown(result, result.lang, {
    signature: config.SIGNATURE,
    localTime,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'local time',
    utcTime: today.toISOString().slice(0, 16).replace('T', ' '),
    exceptionsDoc: result.lang.rulesDoc,
  });
}

function parseArgs(argv) {
  const o = { config: {}, format: '', writeReport: true, wiki: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--language') o.config.LANGUAGE = String(argv[++i] || '').toLowerCase();
    else if (a === '--max-words') o.config.MAX_WORDS = +argv[++i];
    else if (a === '--days-updated') o.config.DAYS_UPDATED = +argv[++i];
    else if (a === '--days-verified') o.config.DAYS_VERIFIED = +argv[++i];
    else if (a === '--external-links') o.config.EXTERNAL_LINKS = true;
    else if (a === '--format') o.format = argv[++i];
    else if (a === '--no-report') o.writeReport = false;
    else if (a === '--help' || a === '-h') o.help = true;
    else if (!o.wiki) o.wiki = a;
    else throw new Error('I do not understand "' + a + '".');
  }
  if (o.format && ['docx', 'md'].indexOf(o.format) === -1) throw new Error('The format must be docx or md.');
  if (o.config.LANGUAGE && !LANGUAGES[o.config.LANGUAGE]) throw new Error('The language must be one of: ' + Object.keys(LANGUAGES).join(', ') + '.');
  return o;
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help || !o.wiki) {
    console.log('Usage: node scripts/local/review.js <wiki folder> [--language en|es] [--external-links] ' +
      '[--max-words N] [--format docx|md] [--no-report]');
    process.exit(o.help ? 0 : 1);
  }
  const today = new Date();
  const root = path.resolve(o.wiki);
  const result = await review(root, o.config, today);
  const { text, total } = report(result, o.config, today);
  if (!o.writeReport) {
    process.stdout.write(text);
    return;
  }
  const docx = result.notes.filter(n => n.format === 'docx').length;
  const format = o.format || (docx >= result.notes.length - docx ? 'docx' : 'md');
  const target = path.join(root, reportName(isoDate(today), result.lang, o.config.SIGNATURE || CONFIG.SIGNATURE) + '.' + format);
  fs.writeFileSync(target, format === 'md' ? text : markdownToDocx(text, result.lang.locale));
  console.log('Report created: ' + target + ' (' + total + ' findings)');
}

if (require.main === module) {
  main().catch(e => {
    console.error('Could not review the wiki: ' + e.message);
    process.exit(1);
  });
}

module.exports = { review, report, readNotes, parseArgs, previousReportData, CONFIG };

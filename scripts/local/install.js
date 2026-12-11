#!/usr/bin/env node
'use strict';
/**
 * llm-wiki-drive — builds the wiki in a folder on your computer
 *
 * Made for OneDrive (and it works the same for Dropbox, iCloud Drive or Google
 * Drive for desktop): the desktop app syncs the folder with the cloud, so
 * creating the files here is creating them in your cloud storage.
 *
 * Usage:
 *   node scripts/local/install.js <folder to create it in> [options]
 *
 * Options:
 *   --language en|es       language of folder and document names (asked if
 *                          missing and the terminal is interactive; default en)
 *   --name "My wiki"       name of the wiki folder (default: My wiki / Mi wiki)
 *   --format docx|md       Word documents (default) or markdown
 *   --collaboration        also add the optional module for several bots
 *   --only-collaboration   add the module to a wiki that already exists
 *
 * The bot answers in the owner's language whatever language the folder names
 * are in. Nothing is overwritten: a file that exists is left as it is.
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { markdownToDocx } = require('./docx');
const { LANGUAGES, getLanguage, detectLanguage } = require('../apps-script/language.gs');

const REPO_ROOT = path.join(__dirname, '..', '..');

function templateDir(code, part) {
  return path.join(REPO_ROOT, 'templates', code, part);
}

/** Recursive list of the folders and .md files of a template set, with relative paths. */
function readTemplate(source) {
  const folders = [];
  const files = [];
  const walk = rel => {
    fs.readdirSync(path.join(source, rel), { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach(e => {
        const r = rel ? rel + '/' + e.name : e.name;
        if (e.isDirectory()) {
          folders.push(r);
          walk(r);
        } else if (e.name.endsWith('.md')) {
          files.push(r);
        }
      });
  };
  walk('');
  return { folders, files };
}

/** Copies a template set into the wiki. Returns the paths created. */
function installTemplate(source, target, format, locale) {
  const { folders, files } = readTemplate(source);
  const created = [];
  fs.mkdirSync(target, { recursive: true });
  folders.forEach(f => {
    const p = path.join(target, ...f.split('/'));
    if (!fs.existsSync(p)) {
      fs.mkdirSync(p, { recursive: true });
      created.push(f + '/');
    }
  });
  files.forEach(f => {
    const md = fs.readFileSync(path.join(source, ...f.split('/')), 'utf8');
    const out = format === 'md' ? f : f.replace(/\.md$/, '.docx');
    const p = path.join(target, ...out.split('/'));
    if (fs.existsSync(p)) return;
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, format === 'md' ? md : markdownToDocx(md, locale));
    created.push(out);
  });
  return created;
}

function parseArgs(argv) {
  const o = { name: '', format: 'docx', language: '', collaboration: false, onlyCollaboration: false, target: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--name') o.name = argv[++i];
    else if (a === '--format') o.format = argv[++i];
    else if (a === '--language') o.language = String(argv[++i] || '').toLowerCase();
    else if (a === '--collaboration') o.collaboration = true;
    else if (a === '--only-collaboration') o.onlyCollaboration = true;
    else if (a === '--help' || a === '-h') o.help = true;
    else if (!o.target) o.target = a;
    else throw new Error('I do not understand "' + a + '".');
  }
  if (['docx', 'md'].indexOf(o.format) === -1) throw new Error('The format must be docx or md.');
  if (o.language && !LANGUAGES[o.language]) throw new Error('The language must be one of: ' + Object.keys(LANGUAGES).join(', ') + '.');
  return o;
}

/** Names of the documents at the root and in "3 - Wiki" of an existing wiki, without extension. */
function documentNames(wiki) {
  const names = [];
  [wiki, path.join(wiki, '3 - Wiki')].forEach(dir => {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(n => names.push(n.replace(/\.(docx|md|txt)$/i, '')));
  });
  return names;
}

/**
 * Builds the wiki. options: { target, name, format, language, collaboration,
 * onlyCollaboration }. Returns { wiki, created, language }.
 */
function install(options) {
  const target = path.resolve(options.target);
  const created = [];
  let wiki;
  let lang;

  if (options.onlyCollaboration) {
    // The target can be the wiki itself, or the folder that holds it.
    if (fs.existsSync(path.join(target, '3 - Wiki'))) {
      wiki = target;
    } else {
      const names = options.name ? [options.name] : Object.keys(LANGUAGES).map(c => LANGUAGES[c].defaultFolderName);
      wiki = names.map(n => path.join(target, n)).find(p => fs.existsSync(path.join(p, '3 - Wiki')));
    }
    if (!wiki) throw new Error('I did not find a wiki ("3 - Wiki") in ' + target + '. Build the base wiki first.');
    lang = getLanguage(options.language || detectLanguage(documentNames(wiki)));
  } else {
    lang = getLanguage(options.language);
    wiki = path.join(target, options.name || lang.defaultFolderName);
    if (fs.existsSync(wiki)) {
      throw new Error(wiki + ' already exists. Pick another name with --name, or use --only-collaboration to add the module to it.');
    }
    created.push(...installTemplate(templateDir(lang.code, 'base'), wiki, options.format, lang.locale));
  }
  if (options.collaboration || options.onlyCollaboration) {
    created.push(...installTemplate(templateDir(lang.code, 'collaboration'), wiki, options.format, lang.locale));
  }
  return { wiki, created, language: lang.code };
}

/** Asks for the language in an interactive terminal. English when the answer is empty. */
function askLanguage() {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question('Language for folder and document names / Idioma de carpetas y documentos:\n' +
      '  1) English (default)\n  2) Español\n> ', answer => {
      rl.close();
      const a = String(answer).trim().toLowerCase();
      resolve(a === '2' || a === 'es' || a.startsWith('esp') ? 'es' : 'en');
    });
  });
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help || !o.target) {
    console.log('Usage: node scripts/local/install.js <folder> [--language en|es] [--name "My wiki"] ' +
      '[--format docx|md] [--collaboration | --only-collaboration]');
    process.exit(o.help ? 0 : 1);
  }
  if (!o.language && !o.onlyCollaboration && process.stdin.isTTY) o.language = await askLanguage();
  const { wiki, created, language } = install(o);
  console.log('Done (' + LANGUAGES[language].name + '): ' + wiki);
  created.forEach(c => console.log('  + ' + c));
  if (!created.length) console.log('  (nothing needed creating)');
}

if (require.main === module) {
  main().catch(e => {
    console.error('Could not build the wiki: ' + e.message);
    process.exit(1);
  });
}

module.exports = { install, installTemplate, readTemplate, parseArgs };

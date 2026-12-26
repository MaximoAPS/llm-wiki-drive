'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { build, read, languages } = require('../scripts/build-templates.js');
const { LANGUAGES } = require('../scripts/apps-script/language.gs');

const ROOT = path.resolve(__dirname, '..');
const dir = (code, part) => path.join(ROOT, 'templates', code, part);

function wikiDocs(root) {
  const d = path.join(root, '3 - Wiki');
  return fs.readdirSync(d).filter(f => f.endsWith('.md')).map(f => path.join(d, f));
}

test('templates.gs is up to date with templates/', () => {
  const current = fs.readFileSync(path.join(ROOT, 'scripts', 'apps-script', 'templates.gs'), 'utf8');
  assert.strictEqual(current, build(), 'run `make templates`');
});

test('there is a template set for every language, and only for those', () => {
  assert.deepStrictEqual(languages().slice().sort(), Object.keys(LANGUAGES).sort());
});

languages().forEach(code => {
  const lang = LANGUAGES[code];

  test(code + ': every template in 3 - Wiki has the header fields', () => {
    wikiDocs(dir(code, 'base')).concat(wikiDocs(dir(code, 'collaboration'))).forEach(f => {
      const text = fs.readFileSync(f, 'utf8');
      Object.keys(lang.fields).forEach(key => {
        // "Review by" is optional: only the Note template shows it.
        if (key === 'reviewBy' && path.basename(f, '.md') !== lang.excluded[0]) return;
        const c = lang.fields[key];
        assert.ok(new RegExp('^\\**' + c + ':', 'm').test(text), path.basename(f) + ' has no field ' + c);
      });
    });
  });

  test(code + ': the base wiki has the single-bot structure and the names the scripts expect', () => {
    const base = dir(code, 'base');
    [lang.readme + '.md', lang.wikiFolder, lang.archiveFolder, lang.wikiFolder + '/' + lang.index + '.md',
      lang.wikiFolder + '/' + lang.excluded[0] + '.md'].forEach(p => {
      assert.ok(fs.existsSync(path.join(base, p)), p);
    });
    assert.strictEqual(fs.readdirSync(base).filter(n => !n.endsWith('.md')).length, 4, 'four numbered folders');
  });

  test(code + ': the collaboration module adds its folders and note, and nothing from the base', () => {
    const collab = read(dir(code, 'collaboration'));
    assert.strictEqual(collab.folders.length, 6);
    assert.strictEqual(Object.keys(collab.docs).length, 2);
    assert.ok(collab.folders.includes(lang.wikiFolder));
  });
});

test('English and Spanish templates have the same shape', () => {
  const shape = code => {
    const b = read(dir(code, 'base'));
    const c = read(dir(code, 'collaboration'));
    return [b.folders.length, Object.keys(b.docs).length, c.folders.length, Object.keys(c.docs).length];
  };
  assert.deepStrictEqual(shape('es'), shape('en'));
});

test('folders are listed with each parent before its children', () => {
  const sandbox = {};
  new Function('s', build().replace(/^const /gm, 's.'))(sandbox);
  Object.values(sandbox.TEMPLATES).forEach(set => {
    [set.folders, set.collaborationFolders].forEach(list => {
      list.forEach((c, i) => {
        const parent = c.split('/').slice(0, -1).join('/');
        if (parent) assert.ok(list.indexOf(parent) > -1 && list.indexOf(parent) < i, c);
      });
    });
  });
});

'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { LANGUAGES, getLanguage, detectLanguage } = require('../scripts/apps-script/language.gs');

test('every language has the same keys as English', () => {
  const keys = o => Object.keys(o).sort();
  Object.keys(LANGUAGES).forEach(code => {
    const l = LANGUAGES[code];
    assert.deepStrictEqual(keys(l), keys(LANGUAGES.en), code);
    assert.deepStrictEqual(keys(l.fields), keys(LANGUAGES.en.fields), code);
    assert.deepStrictEqual(keys(l.text), keys(LANGUAGES.en.text), code);
    assert.deepStrictEqual(keys(l.text.sections), keys(LANGUAGES.en.text.sections), code);
  });
});

test('getLanguage falls back to English', () => {
  assert.strictEqual(getLanguage('es').code, 'es');
  assert.strictEqual(getLanguage('ES').code, 'es');
  assert.strictEqual(getLanguage('').code, 'en');
  assert.strictEqual(getLanguage('fr').code, 'en');
});

test('detectLanguage reads the README and INDEX names', () => {
  assert.strictEqual(detectLanguage(['README', 'Now']), 'en');
  assert.strictEqual(detectLanguage(['ÍNDICE', 'Ahora']), 'es');
  assert.strictEqual(detectLanguage(['LEEME']), 'es');
  assert.strictEqual(detectLanguage(['Something else']), '');
});

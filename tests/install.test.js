'use strict';
const test = require('node:test');
const assert = require('node:assert');
const I = require('../scripts/apps-script/install.gs');

test('markdownToBlocks finds headings, lists, tables and code, and leaves out quoted notes', () => {
  const md = [
    '# Title',
    '> Note for whoever copies the template.',
    'Status: current',
    'Updated: <date>',
    '',
    '## Section',
    '- one',
    '  - one point one',
    '1. first',
    '| A | B |',
    '|---|---|',
    '| 1 | 2 |',
    '```text',
    'código',
    '```',
    '---',
  ].join('\n');
  const b = I.markdownToBlocks(md);
  assert.deepStrictEqual(b.map(x => x.type), ['h1', 'p', 'p', 'h2', 'li', 'li', 'oli', 'table', 'code', 'hr']);
  assert.strictEqual(b[5].level, 1);
  assert.deepStrictEqual(b[7].rows, [['A', 'B'], ['1', '2']]);
  assert.deepStrictEqual(b[8].lines, ['código']);
});

test('parseInline strips the markup and finds bold text and links', () => {
  const r = I.parseInline('**Status:** current, see [the guide](https://example.org/g) and `make test`');
  assert.strictEqual(r.text, 'Status: current, see the guide and make test');
  assert.deepStrictEqual(r.bold, [[0, 6]]);
  assert.deepStrictEqual(r.links, [[21, 29, 'https://example.org/g']]);
});

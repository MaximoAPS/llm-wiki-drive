'use strict';
const test = require('node:test');
const assert = require('node:assert');
const I = require('../scripts/apps-script/instalar.gs');

test('markdownABloques reconoce títulos, listas, tablas, código y omite las notas citadas', () => {
  const md = [
    '# Título',
    '> Nota para quien copia la plantilla.',
    'Estado: vigente',
    'Actualizada: <fecha>',
    '',
    '## Sección',
    '- uno',
    '  - uno punto uno',
    '1. primero',
    '| A | B |',
    '|---|---|',
    '| 1 | 2 |',
    '```text',
    'código',
    '```',
    '---',
  ].join('\n');
  const b = I.markdownABloques(md);
  assert.deepStrictEqual(b.map(x => x.tipo), ['h1', 'p', 'p', 'h2', 'li', 'li', 'oli', 'tabla', 'codigo', 'hr']);
  assert.strictEqual(b[5].nivel, 1);
  assert.deepStrictEqual(b[7].filas, [['A', 'B'], ['1', '2']]);
  assert.deepStrictEqual(b[8].lineas, ['código']);
});

test('parsearInline quita el marcado y ubica negritas y links', () => {
  const r = I.parsearInline('**Estado:** vigente, ver [la guía](https://example.org/g) y `make test`');
  assert.strictEqual(r.texto, 'Estado: vigente, ver la guía y make test');
  assert.deepStrictEqual(r.negritas, [[0, 6]]);
  assert.deepStrictEqual(r.links, [[21, 27, 'https://example.org/g']]);
});

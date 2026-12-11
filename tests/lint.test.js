'use strict';
const test = require('node:test');
const assert = require('node:assert');
const L = require('../scripts/apps-script/lint.gs');

const CAMPOS = ['Estado', 'Actualizada', 'Verificada', 'Palabras clave', 'Fuentes', 'Mantenedor'];

test('parsearFicha lee los campos de las primeras líneas', () => {
  const texto = [
    'Nota Huerta del club',
    'Estado: vigente',
    'Actualizada: 18/03/2026 (riego, 21:40, hora de Montevideo)',
    'Verificada: sin verificar',
    'Palabras clave: huerta, riego',
    'Fuentes: Plan de otoño — https://docs.google.com/document/d/EJEMPLO',
    'Mantenedor: [Huerta]',
  ].join('\n');
  const f = L.parsearFicha(texto, CAMPOS);
  assert.strictEqual(f['Estado'], 'vigente');
  assert.strictEqual(f['Verificada'], 'sin verificar');
  assert.strictEqual(f['Mantenedor'], '[Huerta]');
});

test('parsearFicha ignora el marcado en negrita y los campos sin completar', () => {
  const f = L.parsearFicha('**Estado:** vigente\n**Fuentes:** <nombre del doc — link>', CAMPOS);
  assert.strictEqual(f['Estado'], 'vigente');
  assert.strictEqual(f['Fuentes'], undefined);
});

test('parsearFecha entiende DD/MM/AAAA y AAAA-MM-DD, y rechaza fechas imposibles', () => {
  assert.strictEqual(L.parsearFecha('18/03/2026 (algo)').getDate(), 18);
  assert.strictEqual(L.parsearFecha('2026-03-18').getMonth(), 2);
  assert.strictEqual(L.parsearFecha('31/02/2026'), null);
  assert.strictEqual(L.parsearFecha('sin verificar'), null);
});

test('diasEntre cuenta días completos', () => {
  assert.strictEqual(L.diasEntre(new Date(2026, 0, 1), new Date(2026, 0, 31)), 30);
});

test('extraerUrlsDeTexto limpia la puntuación final y no repite', () => {
  const urls = L.extraerUrlsDeTexto('Ver https://example.org/a. Y https://example.org/a, otra vez (https://example.org/b).');
  assert.deepStrictEqual(urls, ['https://example.org/a', 'https://example.org/b']);
});

test('idDeGoogle saca el ID de docs, carpetas y links con ?id=', () => {
  const id = 'AbCdEfGhIjKlMnOpQrStUvWxYz012345';
  assert.strictEqual(L.idDeGoogle('https://docs.google.com/document/d/' + id + '/edit'), id);
  assert.strictEqual(L.idDeGoogle('https://drive.google.com/drive/folders/' + id), id);
  assert.strictEqual(L.idDeGoogle('https://drive.google.com/open?id=' + id), id);
  assert.strictEqual(L.idDeGoogle('https://example.org/d/' + id), null);
  assert.strictEqual(L.idDeGoogle('https://docs.google.com/document/d/EJEMPLO'), null);
});

test('estaEnIndice reconoce la nota por link o por título, sin tildes ni mayúsculas', () => {
  const id = 'AbCdEfGhIjKlMnOpQrStUvWxYz012345';
  const indice = { links: ['https://docs.google.com/document/d/' + id + '/edit'], texto: '- Nota Colaboracion — reparto' };
  assert.ok(L.estaEnIndice({ id, titulo: 'Otra' }, indice));
  assert.ok(L.estaEnIndice({ id: 'x', titulo: 'Nota Colaboración' }, indice));
  assert.ok(!L.estaEnIndice({ id: 'x', titulo: 'Nota Huerta' }, indice));
});

test('contarPalabras', () => {
  assert.strictEqual(L.contarPalabras('  uno dos\ntres  '), 3);
});

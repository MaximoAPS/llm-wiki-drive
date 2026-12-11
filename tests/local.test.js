'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const D = require('../scripts/local/docx');
const { instalar } = require('../scripts/local/instalar');
const { revisar, informeMarkdown } = require('../scripts/local/revisar');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-'));

test('crc32 coincide con el valor conocido', () => {
  assert.strictEqual(D.crc32(Buffer.from('123456789')), 0xcbf43926);
  if (zlib.crc32) assert.strictEqual(D.crc32(Buffer.from('wiki')), zlib.crc32(Buffer.from('wiki')));
});

test('un .docx armado desde markdown se vuelve a leer con su texto y sus links', () => {
  const md = '# Riego\n\n**Estado:** vigente\nFuentes: [Guía](https://ejemplo.org/guia) y https://ejemplo.org/otra.\n\n- uno\n- dos\n\n| A | B |\n|---|---|\n| 1 | 2 |\n';
  const { texto, links } = D.leerDocx(D.markdownADocx(md));
  assert.match(texto, /^Riego\nEstado: vigente\nFuentes: Guía y https:\/\/ejemplo\.org\/otra\./);
  assert.match(texto, /•\tuno\n•\tdos/);
  assert.deepStrictEqual(links, ['https://ejemplo.org/guia']);
});

test('el .zip escapa el texto y guarda nombres con acentos', () => {
  const zip = D.leerZip(D.armarZip([{ nombre: 'Resúmenes/a.txt', datos: 'a < b & c' }]));
  assert.strictEqual(zip['Resúmenes/a.txt'].toString(), 'a < b & c');
});

test('instalar arma la wiki en Word sin pisar una que ya existe', () => {
  const dir = tmp();
  const { wiki, creados } = instalar({ destino: dir, nombre: 'Mi wiki', formato: 'docx' });
  assert.ok(fs.existsSync(path.join(wiki, '3 - Wiki', 'INDICE.docx')));
  assert.ok(fs.existsSync(path.join(wiki, '3 - Wiki', 'Temas')));
  assert.ok(fs.existsSync(path.join(wiki, 'LEEME.docx')));
  assert.ok(!fs.existsSync(path.join(wiki, 'Colaboración')));
  assert.ok(creados.length > 10);
  assert.throws(() => instalar({ destino: dir, nombre: 'Mi wiki', formato: 'docx' }), /Ya existe/);
});

test('instalar suma el módulo de colaboración a una wiki que ya existe', () => {
  const dir = tmp();
  const { wiki } = instalar({ destino: dir, nombre: 'Mi wiki', formato: 'md' });
  fs.writeFileSync(path.join(wiki, '3 - Wiki', 'INDICE.md'), 'mío');
  instalar({ destino: dir, nombre: 'Mi wiki', formato: 'md', soloColaboracion: true });
  assert.ok(fs.existsSync(path.join(wiki, 'Colaboración', 'Pendientes')));
  assert.ok(fs.existsSync(path.join(wiki, '3 - Wiki', 'Nota Colaboración.md')));
  assert.strictEqual(fs.readFileSync(path.join(wiki, '3 - Wiki', 'INDICE.md'), 'utf8'), 'mío');
});

test('revisar encuentra lo que falta en una wiki de Word', async () => {
  const dir = tmp();
  const { wiki } = instalar({ destino: dir, nombre: 'Mi wiki', formato: 'docx' });
  const nota = '# Suelo\n\nEstado: vigente\nActualizada: 01/01/2020\nVerificada: sin verificar\nPalabras clave: suelo\nFuentes: [falta](../Nada.docx)\nMantenedor: [Asistente]\n';
  fs.writeFileSync(path.join(wiki, '3 - Wiki', 'Temas', 'Suelo.docx'), D.markdownADocx(nota));
  fs.writeFileSync(path.join(wiki, '3 - Wiki', 'Temas', 'Roto.docx'), 'no es un docx');
  const r = await revisar(wiki, {}, new Date(2026, 0, 15));
  const titulos = lista => lista.map(i => i.nota.titulo);
  assert.ok(titulos(r.hallazgos.faltanEnIndice).includes('Suelo'));
  assert.ok(titulos(r.hallazgos.sinVerificar).includes('Suelo'));
  assert.ok(titulos(r.hallazgos.desactualizadas).includes('Suelo'));
  assert.ok(titulos(r.hallazgos.ilegibles).includes('Roto'));
  assert.ok(!titulos(r.hallazgos.fichaIncompleta).includes('Plantilla de nota'));
  const { texto } = informeMarkdown(r, {}, new Date(2026, 0, 15));
  assert.match(texto, /## Faltan en el INDICE \(1\)/);
});

test('revisar entiende la wiki de ejemplo en markdown y sus links locales', async () => {
  const ejemplo = path.join(__dirname, '..', 'examples', 'carpeta-ejemplo');
  const r = await revisar(ejemplo, {}, new Date(2026, 2, 20));
  assert.strictEqual(r.hallazgos.faltanEnIndice.length, 0);
  assert.strictEqual(r.hallazgos.fichaIncompleta.length, 0);
  assert.strictEqual(r.hallazgos.linksRotos.length, 0);
  assert.ok(r.notas.length >= 10);
});

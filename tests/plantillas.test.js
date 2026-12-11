'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { generar } = require('../scripts/build-plantillas.js');

const RAIZ = path.resolve(__dirname, '..');
const BASE = path.join(RAIZ, 'templates', 'carpeta');
const COLAB = path.join(RAIZ, 'templates', 'colaboracion');
const CAMPOS = ['Estado', 'Actualizada', 'Verificada', 'Palabras clave', 'Fuentes', 'Mantenedor'];

function docsDeWiki(raiz) {
  const dir = path.join(raiz, '3 - Wiki');
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => path.join(dir, f));
}

test('plantillas.gs está al día con templates/', () => {
  const actual = fs.readFileSync(path.join(RAIZ, 'scripts', 'apps-script', 'plantillas.gs'), 'utf8');
  assert.strictEqual(actual, generar(), 'corré `make plantillas`');
});

test('cada plantilla de 3 - Wiki tiene los campos de la ficha', () => {
  docsDeWiki(BASE).concat(docsDeWiki(COLAB)).forEach(f => {
    const texto = fs.readFileSync(f, 'utf8');
    CAMPOS.forEach(c => {
      assert.ok(new RegExp('^\\**' + c + ':', 'm').test(texto), path.basename(f) + ' no tiene el campo ' + c);
    });
  });
});

test('la wiki base tiene la estructura de un bot solo', () => {
  ['LEEME.md', '1 - Entrada', '2 - Fuentes', '3 - Wiki', '4 - Archivo',
    '3 - Wiki/Temas', '3 - Wiki/Entidades', '3 - Wiki/Resúmenes', '3 - Wiki/Preguntas',
    '3 - Wiki/Ahora.md', '3 - Wiki/INDICE.md', '3 - Wiki/Panorama.md'].forEach(d => {
    assert.ok(fs.existsSync(path.join(BASE, d)), d);
  });
  assert.ok(!fs.existsSync(path.join(BASE, 'Colaboración')), 'la colaboración es un módulo aparte');
});

test('el módulo de colaboración suma sus carpetas y su nota', () => {
  ['Colaboración/LEEME de colaboración.md', 'Colaboración/Acuerdos', 'Colaboración/Pendientes',
    'Colaboración/En curso', 'Colaboración/Terminado', '3 - Wiki/Nota Colaboración.md'].forEach(d => {
    assert.ok(fs.existsSync(path.join(COLAB, d)), d);
  });
});

test('las carpetas se listan con cada padre antes que sus hijas', () => {
  const sandbox = {};
  new Function('s', generar().replace(/^const /gm, 's.') )(sandbox);
  [sandbox.CARPETAS_PLANTILLA, sandbox.CARPETAS_COLABORACION].forEach(lista => {
    lista.forEach((c, i) => {
      const padre = c.split('/').slice(0, -1).join('/');
      if (padre) assert.ok(lista.indexOf(padre) > -1 && lista.indexOf(padre) < i, c);
    });
  });
});

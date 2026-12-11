'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { generar } = require('../scripts/build-plantillas.js');

const RAIZ = path.resolve(__dirname, '..');
const MEMORIA = path.join(RAIZ, 'templates', 'carpeta', '4 - Memoria');
const CAMPOS = ['Estado', 'Actualizada', 'Verificada', 'Palabras clave', 'Fuentes', 'Mantenedor'];

test('plantillas.gs está al día con templates/carpeta/', () => {
  const actual = fs.readFileSync(path.join(RAIZ, 'scripts', 'apps-script', 'plantillas.gs'), 'utf8');
  assert.strictEqual(actual, generar(), 'corré `make plantillas`');
});

test('cada plantilla de Memoria tiene los campos de la ficha', () => {
  fs.readdirSync(MEMORIA).filter(f => f.endsWith('.md')).forEach(f => {
    const texto = fs.readFileSync(path.join(MEMORIA, f), 'utf8');
    CAMPOS.forEach(c => {
      assert.ok(texto.includes(c + ':') || texto.includes(c + ':**') || (c === 'Mantenedor' && texto.includes('Mantenedor')),
        f + ' no tiene el campo ' + c);
    });
  });
});

test('existen las cinco subcarpetas de la estructura', () => {
  ['0 - Decisiones y acuerdos', '1 - Pendientes', '2 - En curso', '3 - Terminado', '4 - Memoria'].forEach(d => {
    assert.ok(fs.existsSync(path.join(RAIZ, 'templates', 'carpeta', d)), d);
  });
});

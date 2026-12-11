#!/usr/bin/env node
// Genera scripts/apps-script/plantillas.gs a partir de templates/carpeta/
// (la wiki base) y templates/colaboracion/ (el módulo opcional para varios bots).
// Uso: node scripts/build-plantillas.js        (escribe el archivo)
//      node scripts/build-plantillas.js --check (falla si está desactualizado)

'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const BASE = path.join(RAIZ, 'templates', 'carpeta');
const COLABORACION = path.join(RAIZ, 'templates', 'colaboracion');
const DESTINO = path.join(RAIZ, 'scripts', 'apps-script', 'plantillas.gs');

function recorrer(dir, rel, carpetas, plantillas) {
  fs.readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach(e => {
      const r = rel ? rel + '/' + e.name : e.name;
      const abs = path.join(dir, e.name);
      if (e.isDirectory()) {
        carpetas.push(r);
        recorrer(abs, r, carpetas, plantillas);
      } else if (e.name.endsWith('.md')) {
        plantillas[r] = fs.readFileSync(abs, 'utf8');
      }
    });
}

function leer(origen) {
  const carpetas = [];
  const plantillas = {};
  recorrer(origen, '', carpetas, plantillas);
  return { carpetas, plantillas };
}

function generar() {
  const base = leer(BASE);
  const colab = leer(COLABORACION);
  return [
    '// Generado por scripts/build-plantillas.js desde templates/. No editar a mano:',
    '// cambiá las plantillas y corré `make plantillas`.',
    '',
    '// Wiki base (un bot): templates/carpeta/',
    'const CARPETAS_PLANTILLA = ' + JSON.stringify(base.carpetas, null, 2) + ';',
    '',
    'const PLANTILLAS = ' + JSON.stringify(base.plantillas, null, 2) + ';',
    '',
    '// Módulo opcional para varios bots: templates/colaboracion/',
    'const CARPETAS_COLABORACION = ' + JSON.stringify(colab.carpetas, null, 2) + ';',
    '',
    'const PLANTILLAS_COLABORACION = ' + JSON.stringify(colab.plantillas, null, 2) + ';',
    '',
  ].join('\n');
}

if (require.main === module) {
  const contenido = generar();
  if (process.argv.includes('--check')) {
    const actual = fs.existsSync(DESTINO) ? fs.readFileSync(DESTINO, 'utf8') : '';
    if (actual !== contenido) {
      console.error('plantillas.gs está desactualizado: corré `make plantillas`.');
      process.exit(1);
    }
    console.log('plantillas.gs al día.');
  } else {
    fs.writeFileSync(DESTINO, contenido);
    console.log('Escribí ' + path.relative(RAIZ, DESTINO));
  }
}

module.exports = { generar };

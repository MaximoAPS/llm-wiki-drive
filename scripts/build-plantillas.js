#!/usr/bin/env node
// Genera scripts/apps-script/plantillas.gs a partir de templates/carpeta/.
// Uso: node scripts/build-plantillas.js        (escribe el archivo)
//      node scripts/build-plantillas.js --check (falla si está desactualizado)

'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const ORIGEN = path.join(RAIZ, 'templates', 'carpeta');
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

function generar() {
  const carpetas = [];
  const plantillas = {};
  recorrer(ORIGEN, '', carpetas, plantillas);
  return [
    '// Generado por scripts/build-plantillas.js desde templates/carpeta/. No editar a mano:',
    '// cambiá las plantillas y corré `make plantillas`.',
    '',
    'const CARPETAS_PLANTILLA = ' + JSON.stringify(carpetas, null, 2) + ';',
    '',
    'const PLANTILLAS = ' + JSON.stringify(plantillas, null, 2) + ';',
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

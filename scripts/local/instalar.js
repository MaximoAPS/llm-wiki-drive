#!/usr/bin/env node
'use strict';
/**
 * llm-wiki-drive — arma la wiki en una carpeta de tu computadora
 *
 * Pensado para OneDrive (y sirve igual para Dropbox o Google Drive para
 * computadora): la app de escritorio sincroniza la carpeta con la nube, así que
 * crear los archivos acá es crearlos en tu OneDrive.
 *
 * Uso:
 *   node scripts/local/instalar.js <carpeta donde crearla> [opciones]
 *
 * Opciones:
 *   --nombre "Mi wiki"   nombre de la carpeta de la wiki (por defecto, Mi wiki)
 *   --formato docx|md    documentos de Word (por defecto) o markdown
 *   --colaboracion       suma el módulo opcional para varios bots
 *   --solo-colaboracion  suma el módulo a una wiki que ya existe
 *
 * No pisa nada: si un archivo ya existe, lo deja como está.
 */

const fs = require('fs');
const path = require('path');
const { markdownADocx } = require('./docx');

const RAIZ_REPO = path.join(__dirname, '..', '..');

/** Lista recursiva de carpetas y archivos .md de una plantilla, con rutas relativas. */
function leerPlantilla(origen) {
  const carpetas = [];
  const archivos = [];
  const recorrer = rel => {
    fs.readdirSync(path.join(origen, rel), { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach(e => {
        const r = rel ? rel + '/' + e.name : e.name;
        if (e.isDirectory()) {
          carpetas.push(r);
          recorrer(r);
        } else if (e.name.endsWith('.md')) {
          archivos.push(r);
        }
      });
  };
  recorrer('');
  return { carpetas, archivos };
}

/** Copia una plantilla dentro de la wiki. Devuelve las rutas creadas. */
function instalarPlantilla(origen, destino, formato) {
  const { carpetas, archivos } = leerPlantilla(origen);
  const creados = [];
  fs.mkdirSync(destino, { recursive: true });
  carpetas.forEach(c => {
    const p = path.join(destino, ...c.split('/'));
    if (!fs.existsSync(p)) {
      fs.mkdirSync(p, { recursive: true });
      creados.push(c + '/');
    }
  });
  archivos.forEach(a => {
    const md = fs.readFileSync(path.join(origen, ...a.split('/')), 'utf8');
    const relSalida = formato === 'md' ? a : a.replace(/\.md$/, '.docx');
    const p = path.join(destino, ...relSalida.split('/'));
    if (fs.existsSync(p)) return;
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, formato === 'md' ? md : markdownADocx(md));
    creados.push(relSalida);
  });
  return creados;
}

function parsearArgs(argv) {
  const opciones = { nombre: 'Mi wiki', formato: 'docx', colaboracion: false, soloColaboracion: false, destino: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--nombre') opciones.nombre = argv[++i];
    else if (a === '--formato') opciones.formato = argv[++i];
    else if (a === '--colaboracion') opciones.colaboracion = true;
    else if (a === '--solo-colaboracion') opciones.soloColaboracion = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') opciones.ayuda = true;
    else if (!opciones.destino) opciones.destino = a;
    else throw new Error('No entiendo «' + a + '».');
  }
  if (['docx', 'md'].indexOf(opciones.formato) === -1) throw new Error('El formato tiene que ser docx o md.');
  return opciones;
}

function instalar(opciones) {
  const wiki = path.join(path.resolve(opciones.destino), opciones.nombre);
  const creados = [];
  if (opciones.soloColaboracion) {
    if (!fs.existsSync(path.join(wiki, '3 - Wiki'))) {
      throw new Error('No encontré «3 - Wiki» en ' + wiki + '. Armá primero la wiki base.');
    }
  } else {
    if (fs.existsSync(wiki)) {
      throw new Error('Ya existe ' + wiki + '. Elegí otro nombre con --nombre, o usá --solo-colaboracion para sumarle el módulo.');
    }
    creados.push(...instalarPlantilla(path.join(RAIZ_REPO, 'templates', 'carpeta'), wiki, opciones.formato));
  }
  if (opciones.colaboracion || opciones.soloColaboracion) {
    creados.push(...instalarPlantilla(path.join(RAIZ_REPO, 'templates', 'colaboracion'), wiki, opciones.formato));
  }
  return { wiki, creados };
}

if (require.main === module) {
  try {
    const opciones = parsearArgs(process.argv.slice(2));
    if (opciones.ayuda || !opciones.destino) {
      console.log('Uso: node scripts/local/instalar.js <carpeta donde crearla> [--nombre "Mi wiki"] [--formato docx|md] [--colaboracion | --solo-colaboracion]');
      process.exit(opciones.ayuda ? 0 : 1);
    }
    const { wiki, creados } = instalar(opciones);
    console.log('Listo: ' + wiki);
    creados.forEach(c => console.log('  + ' + c));
    if (!creados.length) console.log('  (no hizo falta crear nada)');
  } catch (e) {
    console.error('No pude armar la wiki: ' + e.message);
    process.exit(1);
  }
}

module.exports = { instalar, instalarPlantilla, leerPlantilla, parsearArgs };

#!/usr/bin/env node
'use strict';
/**
 * llm-wiki-drive — revisión semanal de la wiki en una carpeta de tu computadora
 *
 * El equivalente de lint.gs para OneDrive (o cualquier carpeta sincronizada):
 * lee los documentos de «3 - Wiki» y de sus subcarpetas (.docx, .md o .txt) y
 * deja un informe nuevo en la raíz de la wiki. No edita, no mueve y no borra
 * ninguna nota.
 *
 * Uso:
 *   node scripts/local/revisar.js <carpeta de la wiki> [opciones]
 *
 * Opciones:
 *   --max-palabras N     largo máximo de una nota (por defecto 1200)
 *   --dias-actualizada N (por defecto 30)
 *   --dias-verificada N  (por defecto 60)
 *   --links-externos     comprobar también las páginas web (hace pedidos a internet)
 *   --formato docx|md    formato del informe (por defecto, el que más usa la wiki)
 *   --sin-informe        solo muestra el resultado en pantalla
 */

const fs = require('fs');
const path = require('path');
const { leerDocx, markdownADocx } = require('./docx');
const {
  parsearFicha, parsearFecha, diasEntre, contarPalabras, extraerUrlsDeTexto, esGoogle, normalizar, estaEnIndice,
} = require('../apps-script/lint.gs');

const CONFIG = {
  NOMBRE_INDICE: 'INDICE',
  FIRMA: 'Lint',
  MAX_PALABRAS: 1200,
  DIAS_ACTUALIZADA: 30,
  DIAS_VERIFICADA: 60,
  CAMPOS_FICHA: ['Estado', 'Actualizada', 'Verificada', 'Palabras clave', 'Fuentes', 'Mantenedor'],
  EXCLUIDOS: ['Plantilla de nota'],
  LINKS_EXTERNOS: false,
  MAX_LINKS_EXTERNOS: 60,
};

const EXTENSIONES = ['.docx', '.md', '.txt'];

// ─── Lectura ────────────────────────────────────────────────────────────────

/** Links a otros archivos escritos como [texto](ruta) en markdown. */
function linksMarkdown(texto) {
  const links = [];
  const re = /\]\(([^)\s]+)\)/g;
  let m;
  while ((m = re.exec(texto))) links.push(m[1]);
  return links;
}

function leerNota(archivo) {
  const ext = path.extname(archivo).toLowerCase();
  if (ext === '.docx') return leerDocx(fs.readFileSync(archivo));
  const texto = fs.readFileSync(archivo, 'utf8');
  return { texto, links: linksMarkdown(texto) };
}

/** Lee los documentos de una carpeta y sus subcarpetas. Los que no puede abrir quedan en «ilegibles». */
function leerNotas(carpeta, ruta, acc) {
  acc = acc || { notas: [], ilegibles: [] };
  fs.readdirSync(carpeta, { withFileTypes: true })
    .filter(e => !e.name.startsWith('.') && !e.name.startsWith('~$'))
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach(e => {
      const completo = path.join(carpeta, e.name);
      if (e.isDirectory()) {
        leerNotas(completo, ruta ? ruta + '/' + e.name : e.name, acc);
        return;
      }
      const ext = path.extname(e.name).toLowerCase();
      if (EXTENSIONES.indexOf(ext) === -1) return;
      const titulo = path.basename(e.name, path.extname(e.name));
      try {
        const { texto, links } = leerNota(completo);
        extraerUrlsDeTexto(texto).forEach(u => { if (links.indexOf(u) === -1) links.push(u); });
        acc.notas.push({
          id: (ruta ? ruta + '/' : '') + e.name,
          titulo,
          ruta,
          archivo: completo,
          formato: ext.slice(1),
          texto,
          palabras: contarPalabras(texto),
          links,
        });
      } catch (err) {
        acc.ilegibles.push({ titulo, ruta, detalle: err.message });
      }
    });
  return acc;
}

// ─── Links ──────────────────────────────────────────────────────────────────

function esNubeConCuenta(url) {
  return esGoogle(url) || /^https?:\/\/([a-z0-9-]+\.)*(1drv\.ms|onedrive\.live\.com|sharepoint\.com|office\.com|live\.com)\//i.test(url);
}

function comprobarLinkLocal(url, nota) {
  let destino = url.split('#')[0];
  if (!destino) return { estado: 'ok' };
  if (/^file:\/\//i.test(destino)) destino = decodeURI(destino.replace(/^file:\/\//i, ''));
  else destino = path.resolve(path.dirname(nota.archivo), decodeURI(destino));
  return fs.existsSync(destino) ? { estado: 'ok' } : { estado: 'roto', motivo: 'el archivo no existe' };
}

async function comprobarLinkExterno(url) {
  try {
    const ctrl = new AbortController();
    const reloj = setTimeout(() => ctrl.abort(), 10000);
    const r = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal });
    clearTimeout(reloj);
    if (r.status < 400) return { estado: 'ok' };
    if (r.status === 401 || r.status === 403 || r.status === 429) {
      return { estado: 'dudoso', motivo: 'respondió ' + r.status + ' (puede pedir inicio de sesión o limitar robots)' };
    }
    return { estado: 'roto', motivo: 'respondió ' + r.status };
  } catch (e) {
    return { estado: 'dudoso', motivo: 'no respondió (' + String(e.message || e).slice(0, 80) + ')' };
  }
}

// ─── Revisión ───────────────────────────────────────────────────────────────

async function revisar(raizWiki, config, hoy) {
  config = Object.assign({}, CONFIG, config || {});
  hoy = hoy || new Date();
  const carpetaWiki = path.join(raizWiki, '3 - Wiki');
  if (!fs.existsSync(carpetaWiki)) throw new Error('No encontré «3 - Wiki» dentro de ' + raizWiki + '.');

  const { notas, ilegibles } = leerNotas(carpetaWiki, '');
  notas.sort((a, b) => a.titulo.localeCompare(b.titulo));
  const indice = notas.find(n => !n.ruta && normalizar(n.titulo) === normalizar(config.NOMBRE_INDICE));
  const h = {
    largas: [], fichaIncompleta: [], sinVerificar: [], desactualizadas: [], archivadas: [],
    faltanEnIndice: [], linksRotos: [], linksSinComprobar: [], duplicadas: [],
    ilegibles: ilegibles.map(i => ({ nota: i, detalle: i.detalle })),
    sinIndice: !indice,
  };
  const excluidos = config.EXCLUIDOS.map(normalizar);
  const cache = {};
  let externosRevisados = 0;

  for (const nota of notas) {
    const esIndice = indice && nota.id === indice.id;
    const excluida = excluidos.indexOf(normalizar(nota.titulo)) !== -1;

    if (nota.palabras > config.MAX_PALABRAS) h.largas.push({ nota, detalle: nota.palabras + ' palabras' });

    if (!excluida) {
      const ficha = parsearFicha(nota.texto, config.CAMPOS_FICHA);
      const faltan = config.CAMPOS_FICHA.filter(c => !ficha[c]);
      if (faltan.length) h.fichaIncompleta.push({ nota, detalle: 'falta: ' + faltan.join(', ') });

      if (ficha['Verificada']) {
        const fv = parsearFecha(ficha['Verificada']);
        if (/sin verificar/i.test(ficha['Verificada']) || !fv) {
          h.sinVerificar.push({ nota, detalle: 'Verificada: ' + ficha['Verificada'] });
        } else if (diasEntre(fv, hoy) > config.DIAS_VERIFICADA) {
          h.sinVerificar.push({ nota, detalle: 'verificada hace ' + diasEntre(fv, hoy) + ' días' });
        }
      }
      if (ficha['Actualizada']) {
        const fa = parsearFecha(ficha['Actualizada']);
        if (fa && diasEntre(fa, hoy) > config.DIAS_ACTUALIZADA) {
          h.desactualizadas.push({ nota, detalle: 'actualizada hace ' + diasEntre(fa, hoy) + ' días' });
        }
      }
      if (ficha['Estado'] && /archivad/i.test(ficha['Estado'])) {
        h.archivadas.push({ nota, detalle: 'Estado: ' + ficha['Estado'] + ' (mover a 4 - Archivo)' });
      }
      if (indice && !esIndice && !estaEnIndice(nota, indice)) h.faltanEnIndice.push({ nota, detalle: '' });
    }

    for (const url of nota.links) {
      const clave = /^https?:/i.test(url) ? url : nota.archivo + '|' + url;
      let r = cache[clave];
      if (!r) {
        if (/^mailto:/i.test(url)) r = { estado: 'omitido' };
        else if (!/^https?:/i.test(url)) r = comprobarLinkLocal(url, nota);
        else if (esNubeConCuenta(url)) r = { estado: 'omitido' };
        else if (config.LINKS_EXTERNOS && externosRevisados < config.MAX_LINKS_EXTERNOS) {
          externosRevisados++;
          r = await comprobarLinkExterno(url);
        } else r = { estado: 'omitido' };
        cache[clave] = r;
      }
      if (r.estado === 'roto') h.linksRotos.push({ nota, detalle: url + ' — ' + r.motivo });
      else if (r.estado === 'dudoso') h.linksSinComprobar.push({ nota, detalle: url + ' — ' + r.motivo });
    }
  }

  const porTitulo = {};
  notas.forEach(n => (porTitulo[normalizar(n.titulo)] = porTitulo[normalizar(n.titulo)] || []).push(n));
  Object.keys(porTitulo).forEach(k => {
    if (porTitulo[k].length > 1) {
      porTitulo[k].forEach(n => h.duplicadas.push({ nota: n, detalle: porTitulo[k].length + ' documentos con este título' }));
    }
  });

  return { notas, hallazgos: h, externosRevisados };
}

// ─── Informe ────────────────────────────────────────────────────────────────

function dosDigitos(n) {
  return String(n).padStart(2, '0');
}

function informeMarkdown(resultado, config, hoy) {
  config = Object.assign({}, CONFIG, config || {});
  const { notas, hallazgos: h, externosRevisados } = resultado;
  const fechaLocal = dosDigitos(hoy.getDate()) + '/' + dosDigitos(hoy.getMonth() + 1) + '/' + hoy.getFullYear() +
    ' ' + dosDigitos(hoy.getHours()) + ':' + dosDigitos(hoy.getMinutes());
  const zona = Intl.DateTimeFormat().resolvedOptions().timeZone || 'hora local';
  const lineas = [
    '# Revisión semanal de la wiki',
    '',
    'Fecha: ' + fechaLocal + ' (' + zona + ')',
    'Notas revisadas: ' + notas.length + '. Links externos comprobados: ' + externosRevisados + '.',
    'Este informe solo lee. El bot que mantiene cada nota la corrige.',
  ];
  if (h.sinIndice) {
    lineas.push('No encontré un documento llamado «' + config.NOMBRE_INDICE + '» en «3 - Wiki»: no pude revisar qué notas faltan en el índice.');
  }
  const secciones = [
    ['Notas demasiado largas', h.largas, 'Partirla en notas más chicas, linkeadas entre sí.'],
    ['Fichas incompletas', h.fichaIncompleta, 'Completar la ficha según la Plantilla de nota.'],
    ['Sin verificar o con verificación vieja', h.sinVerificar, 'Contrastar con las fuentes y actualizar «Verificada».'],
    ['Sin actualizar hace tiempo', h.desactualizadas, 'Confirmar que sigue vigente, o archivarla.'],
    ['Archivadas que siguen en la wiki', h.archivadas, 'Moverlas a 4 - Archivo y sacarlas del INDICE.'],
    ['Faltan en el INDICE', h.faltanEnIndice, 'Sumarlas a la sección que corresponde, con una línea.'],
    ['Links rotos', h.linksRotos, 'Reemplazar o quitar el link.'],
    ['Links que no pude comprobar', h.linksSinComprobar, 'Revisar a mano.'],
    ['Títulos repetidos', h.duplicadas, 'Unificar o renombrar.'],
    ['Documentos que no pude abrir', h.ilegibles, 'Abrirlos en Word, guardarlos de nuevo o pasarlos a .docx.'],
  ];
  let total = 0;
  secciones.forEach(([titulo, items, accion]) => {
    lineas.push('', '## ' + titulo + ' (' + items.length + ')', '');
    if (!items.length) {
      lineas.push('Nada.');
      return;
    }
    total += items.length;
    lineas.push('Qué hacer: ' + accion);
    items.forEach(it => {
      lineas.push('- ' + it.nota.titulo + (it.nota.ruta ? ' (' + it.nota.ruta + ')' : '') + (it.detalle ? ' — ' + it.detalle : ''));
    });
  });
  const utc = hoy.toISOString().slice(0, 16).replace('T', ' ');
  lineas.push('', 'Cambio ' + utc + ' (UTC) - [' + config.FIRMA + ']: informe creado, ' + total + ' hallazgos.');
  return { texto: lineas.join('\n') + '\n', total };
}

function nombreInforme(hoy, config) {
  const fecha = hoy.getFullYear() + '-' + dosDigitos(hoy.getMonth() + 1) + '-' + dosDigitos(hoy.getDate());
  return fecha + ' - Revisión semanal de la wiki - [' + (config && config.FIRMA || CONFIG.FIRMA) + ']';
}

function parsearArgs(argv) {
  const o = { config: {}, formato: '', informe: true, wiki: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--max-palabras') o.config.MAX_PALABRAS = +argv[++i];
    else if (a === '--dias-actualizada') o.config.DIAS_ACTUALIZADA = +argv[++i];
    else if (a === '--dias-verificada') o.config.DIAS_VERIFICADA = +argv[++i];
    else if (a === '--links-externos') o.config.LINKS_EXTERNOS = true;
    else if (a === '--formato') o.formato = argv[++i];
    else if (a === '--sin-informe') o.informe = false;
    else if (a === '--ayuda' || a === '-h' || a === '--help') o.ayuda = true;
    else if (!o.wiki) o.wiki = a;
    else throw new Error('No entiendo «' + a + '».');
  }
  if (o.formato && ['docx', 'md'].indexOf(o.formato) === -1) throw new Error('El formato tiene que ser docx o md.');
  return o;
}

async function main() {
  const o = parsearArgs(process.argv.slice(2));
  if (o.ayuda || !o.wiki) {
    console.log('Uso: node scripts/local/revisar.js <carpeta de la wiki> [--links-externos] [--max-palabras N] [--formato docx|md] [--sin-informe]');
    process.exit(o.ayuda ? 0 : 1);
  }
  const hoy = new Date();
  const raiz = path.resolve(o.wiki);
  const resultado = await revisar(raiz, o.config, hoy);
  const { texto, total } = informeMarkdown(resultado, o.config, hoy);
  if (!o.informe) {
    process.stdout.write(texto);
    return;
  }
  const docx = resultado.notas.filter(n => n.formato === 'docx').length;
  const formato = o.formato || (docx >= resultado.notas.length - docx ? 'docx' : 'md');
  const destino = path.join(raiz, nombreInforme(hoy, o.config) + '.' + formato);
  fs.writeFileSync(destino, formato === 'md' ? texto : markdownADocx(texto));
  console.log('Informe creado: ' + destino + ' (' + total + ' hallazgos)');
}

if (require.main === module) {
  main().catch(e => {
    console.error('No pude revisar la wiki: ' + e.message);
    process.exit(1);
  });
}

module.exports = { revisar, informeMarkdown, nombreInforme, leerNotas, parsearArgs, CONFIG };

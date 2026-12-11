/**
 * llm-wiki-drive — instalación de la wiki
 *
 * crearCarpeta() arma en tu Drive la wiki para tu bot: las subcarpetas y un
 * Google Doc por cada plantilla de templates/carpeta/ (las plantillas viajan
 * en plantillas.gs). Después guarda el ID de «3 - Wiki» para que lint.gs lo
 * use sin configurar nada.
 *
 * sumarColaboracion() agrega, a una wiki que ya existe, el módulo opcional
 * para varios bots (templates/colaboracion/). También se puede instalar todo
 * junto con CON_COLABORACION: true.
 *
 * No pisa nada: si la carpeta ya existe, crearCarpeta() se detiene; y
 * sumarColaboracion() saltea los docs y carpetas que ya están.
 */

const CONFIG_INSTALAR = {
  // Nombre de la carpeta nueva.
  NOMBRE_CARPETA: 'Mi wiki',

  // Dónde crearla. Vacío: en «Mi unidad». Si no, el ID de la carpeta padre.
  CARPETA_PADRE_ID: '',

  // Sumar desde el principio el módulo para varios bots.
  CON_COLABORACION: false,

  // Solo para sumarColaboracion(): el ID de la carpeta de la wiki, si no la
  // creaste con crearCarpeta() desde este mismo proyecto de Apps Script.
  WIKI_RAIZ_ID: '',
};

/** Crea la wiki completa. Correla una sola vez. */
function crearCarpeta() {
  const padre = CONFIG_INSTALAR.CARPETA_PADRE_ID
    ? DriveApp.getFolderById(CONFIG_INSTALAR.CARPETA_PADRE_ID)
    : DriveApp.getRootFolder();

  if (padre.getFoldersByName(CONFIG_INSTALAR.NOMBRE_CARPETA).hasNext()) {
    throw new Error('Ya hay una carpeta «' + CONFIG_INSTALAR.NOMBRE_CARPETA +
      '» en ese lugar. No la toco: cambiá NOMBRE_CARPETA o CARPETA_PADRE_ID.');
  }

  const raiz = padre.createFolder(CONFIG_INSTALAR.NOMBRE_CARPETA);
  instalarPlantillas_(raiz, CARPETAS_PLANTILLA, PLANTILLAS);

  const props = PropertiesService.getScriptProperties();
  props.setProperty('WIKI_RAIZ_ID', raiz.getId());
  const wiki = buscarCarpeta_(raiz, '3 - Wiki');
  if (wiki) props.setProperty('WIKI_FOLDER_ID', wiki.getId());

  if (CONFIG_INSTALAR.CON_COLABORACION) {
    instalarPlantillas_(raiz, CARPETAS_COLABORACION, PLANTILLAS_COLABORACION);
  }

  Logger.log('Wiki creada: ' + raiz.getUrl());
  if (wiki) Logger.log('«3 - Wiki»: ' + wiki.getUrl() + ' (ID guardado para lint.gs)');
  Logger.log('Siguiente paso: completá los <campos> del LEEME, el Panorama y el Mapa del Drive.');
  if (CONFIG_INSTALAR.CON_COLABORACION) {
    Logger.log('Módulo de colaboración sumado: completá el LEEME de colaboración y la Nota Colaboración, y sumá la nota al INDICE.');
  }
  return raiz.getUrl();
}

/** Suma el módulo para varios bots a una wiki que ya existe. No pisa nada. */
function sumarColaboracion() {
  const id = CONFIG_INSTALAR.WIKI_RAIZ_ID ||
    PropertiesService.getScriptProperties().getProperty('WIKI_RAIZ_ID');
  if (!id) {
    throw new Error('Falta el ID de la carpeta de la wiki: completá CONFIG_INSTALAR.WIKI_RAIZ_ID.');
  }
  const raiz = DriveApp.getFolderById(id);
  const creados = instalarPlantillas_(raiz, CARPETAS_COLABORACION, PLANTILLAS_COLABORACION);
  Logger.log('Docs nuevos: ' + (creados.length ? creados.join(', ') : 'ninguno (ya estaban)'));
  Logger.log('Siguiente paso: completá el LEEME de colaboración y la Nota Colaboración, y sumá la nota al INDICE.');
}

/**
 * Crea las carpetas (anidadas) y los docs de un juego de plantillas dentro de
 * la raíz. Reusa las carpetas que ya existen y saltea los docs que ya están.
 * Devuelve las rutas de los docs creados.
 */
function instalarPlantillas_(raiz, carpetasRel, plantillas) {
  const carpetas = { '': raiz };
  const obtener = ruta => {
    if (carpetas[ruta]) return carpetas[ruta];
    const partes = ruta.split('/');
    const nombre = partes.pop();
    const padre = obtener(partes.join('/'));
    carpetas[ruta] = buscarCarpeta_(padre, nombre) || padre.createFolder(nombre);
    return carpetas[ruta];
  };
  carpetasRel.forEach(obtener);

  const creados = [];
  Object.keys(plantillas).sort().forEach(ruta => {
    const partes = ruta.split('/');
    const nombre = partes.pop().replace(/\.md$/, '');
    const destino = obtener(partes.join('/'));
    if (destino.getFilesByName(nombre).hasNext()) return;
    const doc = DocumentApp.create(nombre);
    escribirMarkdown_(doc.getBody(), plantillas[ruta]);
    doc.saveAndClose();
    DriveApp.getFileById(doc.getId()).moveTo(destino);
    creados.push(ruta);
  });
  return creados;
}

function buscarCarpeta_(padre, nombre) {
  const it = padre.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : null;
}

// ─── Markdown a Google Docs ─────────────────────────────────────────────────

/** Escribe en el cuerpo de un doc los bloques de un texto markdown simple. */
function escribirMarkdown_(body, md) {
  const H = DocumentApp.ParagraphHeading;
  const titulos = { h1: H.HEADING1, h2: H.HEADING2, h3: H.HEADING3 };

  markdownABloques(md).forEach(b => {
    if (titulos[b.tipo]) {
      aplicarInline_(body.appendParagraph('').setHeading(titulos[b.tipo]), b.texto);
    } else if (b.tipo === 'p') {
      aplicarInline_(body.appendParagraph(''), b.texto);
    } else if (b.tipo === 'li' || b.tipo === 'oli') {
      const li = body.appendListItem('');
      li.setNestingLevel(b.nivel || 0);
      li.setGlyphType(b.tipo === 'li' ? DocumentApp.GlyphType.BULLET : DocumentApp.GlyphType.NUMBER);
      aplicarInline_(li, b.texto);
    } else if (b.tipo === 'codigo') {
      b.lineas.forEach(l => body.appendParagraph(l || ' ').setFontFamily('Roboto Mono'));
    } else if (b.tipo === 'tabla') {
      const filas = b.filas.map(f => f.map(c => textoPlano(c)));
      const tabla = body.appendTable(filas);
      if (tabla.getNumRows() > 0) tabla.getRow(0).editAsText().setBold(true);
    } else if (b.tipo === 'hr') {
      body.appendHorizontalRule();
    }
  });

  // Un doc nuevo trae un párrafo vacío al principio: se saca si sobra.
  if (body.getNumChildren() > 1) {
    const primero = body.getChild(0);
    if (primero.getType() === DocumentApp.ElementType.PARAGRAPH && primero.asParagraph().getText() === '') {
      body.removeChild(primero);
    }
  }
}

function aplicarInline_(elemento, textoMd) {
  const r = parsearInline(textoMd);
  if (!r.texto) return;
  const t = elemento.editAsText();
  t.setText(r.texto);
  t.setBold(false);
  r.negritas.forEach(([a, b]) => t.setBold(a, b, true));
  r.links.forEach(([a, b, url]) => t.setLinkUrl(a, b, url));
}

// ─── Funciones puras (se pueden probar fuera de Apps Script) ────────────────

/**
 * Convierte markdown simple en bloques: títulos, párrafos (uno por línea),
 * listas, tablas, bloques de código y líneas horizontales. Las líneas que
 * empiezan con «>» son notas para quien copia la plantilla y se omiten.
 */
function markdownABloques(md) {
  const lineas = String(md).replace(/\r\n/g, '\n').split('\n');
  const bloques = [];
  let i = 0;
  while (i < lineas.length) {
    const linea = lineas[i];
    const sinEspacios = linea.trim();

    if (/^```/.test(sinEspacios)) {
      const codigo = [];
      i++;
      while (i < lineas.length && !/^```/.test(lineas[i].trim())) codigo.push(lineas[i++]);
      bloques.push({ tipo: 'codigo', lineas: codigo });
      i++;
      continue;
    }
    if (/^\|/.test(sinEspacios)) {
      const filas = [];
      while (i < lineas.length && /^\|/.test(lineas[i].trim())) {
        const fila = lineas[i].trim();
        if (!/^\|[\s:|-]+\|$/.test(fila)) {
          filas.push(fila.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim()));
        }
        i++;
      }
      bloques.push({ tipo: 'tabla', filas });
      continue;
    }

    let m;
    if (sinEspacios === '' || /^>/.test(sinEspacios)) {
      // nada
    } else if ((m = sinEspacios.match(/^(#{1,3})\s+(.*)$/))) {
      bloques.push({ tipo: 'h' + m[1].length, texto: m[2] });
    } else if (/^(-{3,}|\*{3,})$/.test(sinEspacios)) {
      bloques.push({ tipo: 'hr' });
    } else if ((m = linea.match(/^(\s*)[-*]\s+(.*)$/))) {
      bloques.push({ tipo: 'li', nivel: Math.floor(m[1].length / 2), texto: m[2] });
    } else if ((m = linea.match(/^(\s*)\d+\.\s+(.*)$/))) {
      bloques.push({ tipo: 'oli', nivel: Math.floor(m[1].length / 2), texto: m[2] });
    } else {
      bloques.push({ tipo: 'p', texto: sinEspacios });
    }
    i++;
  }
  return bloques;
}

/** Quita el marcado de una línea y devuelve dónde van negritas y links. */
function parsearInline(md) {
  let texto = '';
  const negritas = [];
  const links = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`/g;
  let ultimo = 0;
  let m;
  const s = String(md);
  while ((m = re.exec(s))) {
    texto += s.slice(ultimo, m.index);
    const ini = texto.length;
    if (m[1] !== undefined) {
      texto += m[1];
      negritas.push([ini, texto.length - 1]);
    } else if (m[2] !== undefined) {
      texto += m[2];
      if (/^https?:\/\//.test(m[3])) links.push([ini, texto.length - 1, m[3]]);
    } else {
      texto += m[4];
    }
    ultimo = re.lastIndex;
  }
  texto += s.slice(ultimo);
  return { texto, negritas, links };
}

function textoPlano(md) {
  return parsearInline(md).texto;
}

// Para las pruebas con Node (no afecta a Apps Script).
if (typeof module !== 'undefined') {
  module.exports = { markdownABloques, parsearInline, textoPlano };
}

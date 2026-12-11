/**
 * llm-wiki-drive — instalación de la carpeta de colaboración
 *
 * crearCarpeta() arma en tu Drive la carpeta de colaboración con sus
 * subcarpetas y un Google Doc por cada plantilla de templates/carpeta/
 * (las plantillas viajan en plantillas.gs). Después guarda el ID de
 * «4 - Memoria» para que lint.gs lo use sin configurar nada.
 *
 * No toca nada que ya exista: si hay una carpeta con el mismo nombre en el
 * mismo lugar, se detiene sin crear nada.
 */

const CONFIG_INSTALAR = {
  // Nombre de la carpeta nueva.
  NOMBRE_CARPETA: 'Colaboración de bots',

  // Dónde crearla. Vacío: en «Mi unidad». Si no, el ID de la carpeta padre.
  CARPETA_PADRE_ID: '',
};

/** Crea la carpeta completa. Correla una sola vez. */
function crearCarpeta() {
  const padre = CONFIG_INSTALAR.CARPETA_PADRE_ID
    ? DriveApp.getFolderById(CONFIG_INSTALAR.CARPETA_PADRE_ID)
    : DriveApp.getRootFolder();

  if (padre.getFoldersByName(CONFIG_INSTALAR.NOMBRE_CARPETA).hasNext()) {
    throw new Error('Ya hay una carpeta «' + CONFIG_INSTALAR.NOMBRE_CARPETA +
      '» en ese lugar. No la toco: cambiá NOMBRE_CARPETA o CARPETA_PADRE_ID.');
  }

  const raiz = padre.createFolder(CONFIG_INSTALAR.NOMBRE_CARPETA);
  const carpetas = { '': raiz };
  CARPETAS_PLANTILLA.forEach(ruta => {
    carpetas[ruta] = raiz.createFolder(ruta);
  });

  Object.keys(PLANTILLAS).sort().forEach(ruta => {
    const partes = ruta.split('/');
    const nombre = partes.pop().replace(/\.md$/, '');
    const destino = carpetas[partes.join('/')] || raiz;
    const doc = DocumentApp.create(nombre);
    escribirMarkdown_(doc.getBody(), PLANTILLAS[ruta]);
    doc.saveAndClose();
    DriveApp.getFileById(doc.getId()).moveTo(destino);
  });

  const memoria = carpetas['4 - Memoria'];
  if (memoria) {
    PropertiesService.getScriptProperties().setProperty('MEMORIA_FOLDER_ID', memoria.getId());
  }

  Logger.log('Carpeta creada: ' + raiz.getUrl());
  if (memoria) Logger.log('«4 - Memoria»: ' + memoria.getUrl() + ' (ID guardado para lint.gs)');
  Logger.log('Siguiente paso: completá los <campos> del LEEME, el INDICE y la Nota Colaboración.');
  return raiz.getUrl();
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

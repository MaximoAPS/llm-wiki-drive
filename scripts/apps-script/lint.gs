/**
 * llm-wiki-drive — revisión semanal de la wiki (lint)
 *
 * Revisa los Google Docs de la carpeta «3 - Wiki» y de sus subcarpetas
 * (Temas, Entidades, Resúmenes, Preguntas y las que sumes) y deja un informe
 * nuevo en la raíz de la wiki. No edita, no mueve y no borra ninguna nota:
 * solo lee y crea su propio informe.
 *
 * Qué revisa:
 *   1. Notas demasiado largas (más de CONFIG.MAX_PALABRAS palabras).
 *   2. Fichas incompletas (faltan campos de la Plantilla de nota).
 *   3. Notas sin verificar, o verificadas hace más de CONFIG.DIAS_VERIFICADA días.
 *   4. Notas no actualizadas en CONFIG.DIAS_ACTUALIZADA días.
 *   5. Notas archivadas que siguen en la wiki.
 *   6. Notas que no aparecen en el INDICE.
 *   7. Links rotos: docs de Drive borrados, en la papelera o sin acceso,
 *      y (opcional) páginas web que responden con error.
 *   8. Notas con el mismo título.
 *
 * Instalación: ver docs/apps-script.md.
 */

// ─── Configuración ──────────────────────────────────────────────────────────

const CONFIG = {
  // ID de la carpeta «3 - Wiki» (lo que sigue a /folders/ en su dirección).
  // Si usaste crearCarpeta() de instalar.gs, dejalo vacío: el ID ya quedó guardado.
  WIKI_FOLDER_ID: '',

  // Dónde se guarda el informe. Vacío: en la carpeta que contiene a «3 - Wiki».
  INFORME_FOLDER_ID: '',

  // Nombre exacto del doc del índice dentro de «3 - Wiki».
  NOMBRE_INDICE: 'INDICE',

  // Firma con la que el script nombra su informe.
  FIRMA: 'Lint',

  // Una página de Google Docs con letra de 11 puntos tiene unas 500 a 600 palabras.
  MAX_PALABRAS: 1200,

  // Días sin cambios en «Actualizada» antes de avisar.
  DIAS_ACTUALIZADA: 30,

  // Días desde «Verificada» antes de avisar.
  DIAS_VERIFICADA: 60,

  // Campos que tiene que tener la ficha de cada nota.
  CAMPOS_FICHA: ['Estado', 'Actualizada', 'Verificada', 'Palabras clave', 'Fuentes', 'Mantenedor'],

  // Docs de la wiki que no llevan ficha ni tienen que estar en el INDICE.
  EXCLUIDOS: ['Plantilla de nota'],

  // Comprobar también los links a páginas que no son de Google.
  REVISAR_LINKS_EXTERNOS: true,

  // Tope de links externos por corrida (cada uno es una petición web).
  MAX_LINKS_EXTERNOS: 60,

  // Mandar además el informe por mail a la cuenta que ejecuta el script.
  ENVIAR_MAIL: false,
};

// ─── Punto de entrada ───────────────────────────────────────────────────────

/** Corre la revisión completa y crea el informe. Es la función del disparador. */
function revisarWiki() {
  const hoy = new Date();
  const wiki = DriveApp.getFolderById(idWiki_());
  const notas = leerNotas_(wiki, '');

  const indice = notas.find(n => normalizar(n.titulo) === normalizar(CONFIG.NOMBRE_INDICE));
  const hallazgos = {
    largas: [],
    fichaIncompleta: [],
    sinVerificar: [],
    desactualizadas: [],
    archivadas: [],
    faltanEnIndice: [],
    linksRotos: [],
    linksSinComprobar: [],
    duplicadas: [],
    sinIndice: !indice,
  };

  const excluidos = CONFIG.EXCLUIDOS.map(normalizar);
  const cacheLinks = {};
  let externosRevisados = 0;

  notas.forEach(nota => {
    const esIndice = indice && nota.id === indice.id;
    const excluida = excluidos.indexOf(normalizar(nota.titulo)) !== -1;

    // 1. Largo
    if (nota.palabras > CONFIG.MAX_PALABRAS) {
      hallazgos.largas.push({ nota, detalle: nota.palabras + ' palabras' });
    }

    if (!excluida) {
      // 2. Ficha
      const ficha = parsearFicha(nota.texto, CONFIG.CAMPOS_FICHA);
      const faltan = CONFIG.CAMPOS_FICHA.filter(c => !ficha[c]);
      if (faltan.length) {
        hallazgos.fichaIncompleta.push({ nota, detalle: 'falta: ' + faltan.join(', ') });
      }

      // 3. Verificada
      if (ficha['Verificada']) {
        const fv = parsearFecha(ficha['Verificada']);
        if (/sin verificar/i.test(ficha['Verificada']) || !fv) {
          hallazgos.sinVerificar.push({ nota, detalle: 'Verificada: ' + ficha['Verificada'] });
        } else if (diasEntre(fv, hoy) > CONFIG.DIAS_VERIFICADA) {
          hallazgos.sinVerificar.push({ nota, detalle: 'verificada hace ' + diasEntre(fv, hoy) + ' días' });
        }
      }

      // 4. Actualizada
      if (ficha['Actualizada']) {
        const fa = parsearFecha(ficha['Actualizada']);
        if (fa && diasEntre(fa, hoy) > CONFIG.DIAS_ACTUALIZADA) {
          hallazgos.desactualizadas.push({ nota, detalle: 'actualizada hace ' + diasEntre(fa, hoy) + ' días' });
        }
      }

      // 5. Archivada
      if (ficha['Estado'] && /archivad/i.test(ficha['Estado'])) {
        hallazgos.archivadas.push({ nota, detalle: 'Estado: ' + ficha['Estado'] + ' (mover a 4 - Archivo)' });
      }

      // 6. INDICE
      if (indice && !esIndice && !estaEnIndice(nota, indice)) {
        hallazgos.faltanEnIndice.push({ nota, detalle: '' });
      }
    }

    // 7. Links
    nota.links.forEach(url => {
      let resultado = cacheLinks[url];
      if (!resultado) {
        if (idDeGoogle(url)) {
          resultado = comprobarLinkGoogle_(url);
        } else if (!esGoogle(url) && CONFIG.REVISAR_LINKS_EXTERNOS && externosRevisados < CONFIG.MAX_LINKS_EXTERNOS) {
          externosRevisados++;
          resultado = comprobarLinkExterno_(url);
        } else {
          resultado = { estado: 'omitido' };
        }
        cacheLinks[url] = resultado;
      }
      if (resultado.estado === 'roto') {
        hallazgos.linksRotos.push({ nota, detalle: url + ' — ' + resultado.motivo });
      } else if (resultado.estado === 'dudoso') {
        hallazgos.linksSinComprobar.push({ nota, detalle: url + ' — ' + resultado.motivo });
      }
    });
  });

  // 8. Duplicados
  const porTitulo = {};
  notas.forEach(n => {
    const k = normalizar(n.titulo);
    (porTitulo[k] = porTitulo[k] || []).push(n);
  });
  Object.keys(porTitulo).forEach(k => {
    if (porTitulo[k].length > 1) {
      porTitulo[k].forEach(n => hallazgos.duplicadas.push({ nota: n, detalle: porTitulo[k].length + ' docs con este título' }));
    }
  });

  const informe = crearInforme_(wiki, notas.length, hallazgos, hoy, externosRevisados);
  Logger.log('Informe creado: ' + informe.getUrl());

  if (CONFIG.ENVIAR_MAIL) {
    const destino = Session.getEffectiveUser().getEmail();
    if (destino) {
      MailApp.sendEmail(destino, informe.getName(), 'El informe de la revisión semanal está en: ' + informe.getUrl());
    }
  }
  return informe.getUrl();
}

// ─── Disparador semanal ─────────────────────────────────────────────────────

/** Programa revisarWiki() todos los lunes entre las 10 y las 11 (zona del proyecto). */
function instalarDisparadorSemanal() {
  quitarDisparador();
  ScriptApp.newTrigger('revisarWiki')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(10)
    .create();
  Logger.log('Disparador semanal instalado: lunes a las 10.');
}

/** Quita los disparadores de revisarWiki(). */
function quitarDisparador() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'revisarWiki')
    .forEach(t => ScriptApp.deleteTrigger(t));
}

function idWiki_() {
  const id = CONFIG.WIKI_FOLDER_ID ||
    PropertiesService.getScriptProperties().getProperty('WIKI_FOLDER_ID');
  if (!id) {
    throw new Error('Falta el ID de «3 - Wiki»: completá CONFIG.WIKI_FOLDER_ID o corré crearCarpeta() de instalar.gs.');
  }
  return id;
}

// ─── Lectura de notas ───────────────────────────────────────────────────────

/** Lee los Google Docs de la carpeta y de sus subcarpetas. */
function leerNotas_(carpeta, ruta, notas) {
  notas = notas || [];
  const it = carpeta.getFilesByType(MimeType.GOOGLE_DOCS);
  while (it.hasNext()) {
    const archivo = it.next();
    if (archivo.isTrashed()) continue;
    const doc = DocumentApp.openById(archivo.getId());
    const body = doc.getBody();
    const texto = body.getText();
    const links = extraerLinksDelCuerpo_(body);
    extraerUrlsDeTexto(texto).forEach(u => { if (links.indexOf(u) === -1) links.push(u); });
    notas.push({
      id: archivo.getId(),
      titulo: archivo.getName(),
      ruta: ruta,
      url: archivo.getUrl(),
      texto: texto,
      palabras: contarPalabras(texto),
      links: links,
    });
  }
  const sub = carpeta.getFolders();
  while (sub.hasNext()) {
    const c = sub.next();
    if (c.isTrashed()) continue;
    leerNotas_(c, ruta ? ruta + '/' + c.getName() : c.getName(), notas);
  }
  if (!ruta) notas.sort((a, b) => a.titulo.localeCompare(b.titulo));
  return notas;
}

/** Junta los links con formato (texto enlazado y chips) del cuerpo de un doc. */
function extraerLinksDelCuerpo_(body) {
  const links = [];
  const agregar = u => { if (u && links.indexOf(u) === -1) links.push(u); };
  const recorrer = el => {
    const tipo = el.getType();
    if (tipo === DocumentApp.ElementType.TEXT) {
      const t = el.asText();
      const indices = t.getTextAttributeIndices();
      indices.forEach(i => agregar(t.getLinkUrl(i)));
    } else if (tipo === DocumentApp.ElementType.RICH_LINK) {
      agregar(el.asRichLink().getUrl());
    } else if (typeof el.getNumChildren === 'function') {
      for (let i = 0; i < el.getNumChildren(); i++) recorrer(el.getChild(i));
    }
  };
  recorrer(body);
  return links;
}

function estaEnIndice(nota, indice) {
  if (indice.links.some(u => idDeGoogle(u) === nota.id)) return true;
  if (indice.texto.indexOf(nota.id) !== -1) return true;
  return normalizar(indice.texto).indexOf(normalizar(nota.titulo)) !== -1;
}

// ─── Comprobación de links ──────────────────────────────────────────────────

function comprobarLinkGoogle_(url) {
  const id = idDeGoogle(url);
  try {
    const esCarpeta = /\/folders\//.test(url);
    const item = esCarpeta ? DriveApp.getFolderById(id) : DriveApp.getFileById(id);
    if (item.isTrashed()) return { estado: 'roto', motivo: 'está en la papelera' };
    return { estado: 'ok' };
  } catch (e) {
    return { estado: 'roto', motivo: 'no existe o esta cuenta no tiene acceso' };
  }
}

function comprobarLinkExterno_(url) {
  try {
    const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
    const codigo = r.getResponseCode();
    if (codigo < 400) return { estado: 'ok' };
    if (codigo === 401 || codigo === 403 || codigo === 429) {
      return { estado: 'dudoso', motivo: 'respondió ' + codigo + ' (puede pedir inicio de sesión o limitar robots)' };
    }
    return { estado: 'roto', motivo: 'respondió ' + codigo };
  } catch (e) {
    return { estado: 'dudoso', motivo: 'no respondió (' + String(e.message || e).slice(0, 80) + ')' };
  }
}

// ─── Informe ────────────────────────────────────────────────────────────────

function crearInforme_(wiki, totalNotas, h, hoy, externosRevisados) {
  const zona = Session.getScriptTimeZone();
  const fecha = Utilities.formatDate(hoy, zona, 'yyyy-MM-dd');
  const nombre = fecha + ' - Revisión semanal de la wiki - [' + CONFIG.FIRMA + ']';

  const destinoId = CONFIG.INFORME_FOLDER_ID || (wiki.getParents().hasNext() ? wiki.getParents().next().getId() : '');
  const doc = DocumentApp.create(nombre);
  const archivo = DriveApp.getFileById(doc.getId());
  if (destinoId) archivo.moveTo(DriveApp.getFolderById(destinoId));

  const body = doc.getBody();
  body.appendParagraph('Revisión semanal de la wiki').setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph('Fecha: ' + Utilities.formatDate(hoy, zona, 'dd/MM/yyyy HH:mm') + ' (' + zona + ')');
  body.appendParagraph('Notas revisadas: ' + totalNotas + '. Links externos comprobados: ' + externosRevisados + '.');
  body.appendParagraph('Este informe solo lee. El bot que mantiene cada nota la corrige.');

  if (h.sinIndice) {
    body.appendParagraph('No encontré un doc llamado «' + CONFIG.NOMBRE_INDICE + '» en «3 - Wiki»: no pude revisar qué notas faltan en el índice.');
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
  ];

  let total = 0;
  secciones.forEach(([titulo, items, accion]) => {
    body.appendParagraph(titulo + ' (' + items.length + ')').setHeading(DocumentApp.ParagraphHeading.HEADING2);
    if (!items.length) {
      body.appendParagraph('Nada.');
      return;
    }
    total += items.length;
    body.appendParagraph('Qué hacer: ' + accion).setItalic(true);
    items.forEach(it => {
      const li = body.appendListItem(it.nota.titulo + (it.nota.ruta ? ' (' + it.nota.ruta + ')' : '') + (it.detalle ? ' — ' + it.detalle : ''));
      li.setGlyphType(DocumentApp.GlyphType.BULLET).setItalic(false);
      li.editAsText().setLinkUrl(0, it.nota.titulo.length - 1, it.nota.url);
    });
  });

  body.appendParagraph('');
  body.appendParagraph('Cambio ' + Utilities.formatDate(hoy, 'UTC', 'yyyy-MM-dd HH:mm') + ' (UTC) - [' + CONFIG.FIRMA + ']: informe creado, ' + total + ' hallazgos.');
  doc.saveAndClose();
  return archivo;
}

// ─── Funciones puras (se pueden probar fuera de Apps Script) ────────────────

/** Lee los campos de la ficha de las primeras líneas de una nota. */
function parsearFicha(texto, campos) {
  const ficha = {};
  const lineas = String(texto).split(/\r?\n/).slice(0, 40);
  lineas.forEach(linea => {
    const limpia = linea.replace(/[*_]/g, '').trim();
    campos.forEach(campo => {
      if (ficha[campo]) return;
      const re = new RegExp('^' + escaparRegex(campo) + '\\s*:\\s*(.+)$', 'i');
      const m = limpia.match(re);
      // Un campo que todavía tiene <marcadores> de la plantilla cuenta como vacío.
      if (m && m[1].trim() && !/<[^>]+>/.test(m[1])) ficha[campo] = m[1].trim();
    });
  });
  return ficha;
}

/** Devuelve la primera fecha DD/MM/AAAA o AAAA-MM-DD del texto, o null. */
function parsearFecha(texto) {
  const s = String(texto);
  let m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return fechaValida(+m[3], +m[2], +m[1]);
  m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return fechaValida(+m[1], +m[2], +m[3]);
  return null;
}

function fechaValida(anio, mes, dia) {
  const d = new Date(anio, mes - 1, dia);
  return d.getFullYear() === anio && d.getMonth() === mes - 1 && d.getDate() === dia ? d : null;
}

function diasEntre(desde, hasta) {
  return Math.floor((hasta.getTime() - desde.getTime()) / 86400000);
}

function contarPalabras(texto) {
  return String(texto).split(/\s+/).filter(Boolean).length;
}

/** URLs escritas como texto plano. */
function extraerUrlsDeTexto(texto) {
  const encontradas = String(texto).match(/https?:\/\/[^\s<>()"'«»]+/g) || [];
  return encontradas
    .map(u => u.replace(/[.,;:!?)\]]+$/, ''))
    .filter((u, i, arr) => arr.indexOf(u) === i);
}

function esGoogle(url) {
  return /^https?:\/\/(docs|drive)\.google\.com\//.test(url);
}

/** ID de un archivo o carpeta de Drive a partir de su link, o null. */
function idDeGoogle(url) {
  if (!esGoogle(url)) return null;
  const m = url.match(/\/(?:d|folders)\/([a-zA-Z0-9_-]{20,})/) || url.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
  return m ? m[1] : null;
}

function normalizar(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
}

function escaparRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Para las pruebas con Node (no afecta a Apps Script).
if (typeof module !== 'undefined') {
  module.exports = { parsearFicha, parsearFecha, diasEntre, contarPalabras, extraerUrlsDeTexto, idDeGoogle, esGoogle, normalizar, estaEnIndice };
}

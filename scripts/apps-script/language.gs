/**
 * llm-wiki-drive — languages
 *
 * The wiki's folder and document names, header fields and report texts, in
 * English (default) and Spanish. The installers create the wiki in one of
 * them; the weekly review reads whichever the wiki uses.
 *
 * To add a language: copy the `en` block, translate it, add a template set
 * under templates/<code>/ and run `make templates`.
 */

const LANGUAGES = {
  en: {
    code: 'en',
    name: 'English',
    locale: 'en-US',
    defaultFolderName: 'My wiki',
    wikiFolder: '3 - Wiki',
    archiveFolder: '4 - Archive',
    readme: 'README',
    index: 'INDEX',
    rulesDoc: 'Current rules',
    exceptionsHeading: 'Accepted exceptions',
    excluded: ['Note template'],
    fields: {
      status: 'Status',
      updated: 'Updated',
      verified: 'Verified',
      reviewBy: 'Review by',
      keywords: 'Keywords',
      sources: 'Sources',
      maintainer: 'Maintainer',
    },
    notVerified: /not verified|unverified/i,
    archived: /archived/i,
    dayFirst: false,
    dateTimeFormat: 'yyyy-MM-dd HH:mm',
    text: {
      reportName: 'Weekly wiki review',
      date: 'Date',
      notesChecked: n => 'Notes checked: ' + n + '.',
      externalChecked: n => 'External links checked: ' + n + '.',
      readOnly: 'This report only reads. The bot that maintains each note fixes it.',
      noIndex: (index, wiki) => 'I did not find a document called "' + index + '" in "' + wiki + '", so I could not check which notes are missing from the index.',
      whatToDo: 'What to do: ',
      nothing: 'Nothing.',
      change: (utc, signature, total) => 'Change ' + utc + ' (UTC) - [' + signature + ']: report created, ' + total + ' findings.',
      words: n => n + ' words',
      missing: list => 'missing: ' + list,
      verifiedAgo: d => 'verified ' + d + ' days ago',
      updatedAgo: d => 'updated ' + d + ' days ago',
      editedAfterVerified: 'edited after it was verified',
      reviewWasDue: d => d ? 'review was due ' + d + (d === 1 ? ' day' : ' days') + ' ago' : 'review is due today',
      noReviewDate: field => field + ' (I could not read a date)',
      moveToArchive: archive => 'move to ' + archive,
      sameTitle: n => n + ' documents with this title',
      linksLost: (before, now) => 'had ' + before + ' links in the last review, now ' + now,
      severity: { high: 'high', medium: 'medium', low: 'low' },
      severityLabel: 'severity',
      before: n => 'was ' + n,
      health: (score, prev) => 'Health: ' + score + '/100' +
        (prev === null ? ' (no earlier review to compare with).' : ' (last review: ' + prev + ', ' + (score - prev >= 0 ? '+' : '') + (score - prev) + ').'),
      healthHow: 'It starts at 100 and loses 5 points per high finding, 2 per medium and 1 per low.',
      exceptions: (skipped, doc) => 'Accepted exceptions skipped: ' + skipped + ' (they are listed in "' + doc + '").',
      unusedExceptions: list => 'Exceptions that no longer match anything (they can be removed): ' + list + '.',
      clean: list => 'Nothing found in: ' + list + '.',
      dataHeading: 'Data for bots',
      dataNote: 'The same findings as one line of JSON, so other bots can read them without parsing the text above.',
      sections: {
        long: ['Notes that are too long', 'Split it into smaller notes that link to each other.'],
        incompleteHeader: ['Incomplete headers', 'Fill in the header as in the Note template.'],
        reviewDue: ['Review date reached', 'Check that it still holds, correct it if not, and set a new "Review by" date.'],
        notVerified: ['Not verified, edited since, or verified long ago', 'Check it against its sources and update "Verified".'],
        stale: ['Not updated for a while', 'Confirm it still holds, or archive it.'],
        archived: ['Archived notes still in the wiki', 'Move them to the archive and take them out of the INDEX.'],
        missingFromIndex: ['Missing from the INDEX', 'Add them to the right section, with one line.'],
        brokenLinks: ['Broken links', 'Replace or remove the link.'],
        uncheckedLinks: ['Links I could not check', 'Check them by hand.'],
        duplicates: ['Repeated titles', 'Merge or rename.'],
        unreadable: ['Documents I could not open', 'Open them in Word, save them again or convert them to .docx.'],
        linksLost: ['Notes that lost links', 'Check that no source was dropped by mistake in the last edit; put it back or say in the note why it went.'],
      },
      links: {
        trashed: 'it is in the trash',
        noAccess: 'it does not exist or this account has no access',
        fileMissing: 'the file does not exist',
        responded: code => 'responded ' + code,
        maybeLogin: code => 'responded ' + code + ' (it may ask for a sign-in or block robots)',
        noResponse: msg => 'did not respond (' + msg + ')',
      },
      install: {
        created: url => 'Wiki created: ' + url,
        wikiFolder: url => '"3 - Wiki": ' + url + ' (ID saved for lint.gs)',
        nextStep: 'Next step: fill in the <fields> in the README, the Overview and the Drive map.',
        collaborationNext: 'Collaboration module added: fill in the Collaboration README and the Collaboration note, and add the note to the INDEX.',
        newDocs: list => 'New documents: ' + (list.length ? list.join(', ') : 'none (they were already there)'),
      },
    },
  },

  es: {
    code: 'es',
    name: 'Español',
    locale: 'es-ES',
    defaultFolderName: 'Mi wiki',
    wikiFolder: '3 - Wiki',
    archiveFolder: '4 - Archivo',
    readme: 'LEEME',
    index: 'INDICE',
    rulesDoc: 'Reglas vigentes',
    exceptionsHeading: 'Excepciones aceptadas',
    excluded: ['Plantilla de nota'],
    fields: {
      status: 'Estado',
      updated: 'Actualizada',
      verified: 'Verificada',
      reviewBy: 'Revisar antes del',
      keywords: 'Palabras clave',
      sources: 'Fuentes',
      maintainer: 'Mantenedor',
    },
    notVerified: /sin verificar/i,
    archived: /archivad/i,
    dayFirst: true,
    dateTimeFormat: 'dd/MM/yyyy HH:mm',
    text: {
      reportName: 'Revisión semanal de la wiki',
      date: 'Fecha',
      notesChecked: n => 'Notas revisadas: ' + n + '.',
      externalChecked: n => 'Links externos comprobados: ' + n + '.',
      readOnly: 'Este informe solo lee. El bot que mantiene cada nota la corrige.',
      noIndex: (index, wiki) => 'No encontré un documento llamado «' + index + '» en «' + wiki + '»: no pude revisar qué notas faltan en el índice.',
      whatToDo: 'Qué hacer: ',
      nothing: 'Nada.',
      change: (utc, signature, total) => 'Cambio ' + utc + ' (UTC) - [' + signature + ']: informe creado, ' + total + ' hallazgos.',
      words: n => n + ' palabras',
      missing: list => 'falta: ' + list,
      verifiedAgo: d => 'verificada hace ' + d + ' días',
      updatedAgo: d => 'actualizada hace ' + d + ' días',
      editedAfterVerified: 'editada después de verificarla',
      reviewWasDue: d => d ? 'había que revisarla hace ' + d + (d === 1 ? ' día' : ' días') : 'hay que revisarla hoy',
      noReviewDate: field => field + ' (no pude leer una fecha)',
      moveToArchive: archive => 'mover a ' + archive,
      sameTitle: n => n + ' documentos con este título',
      linksLost: (before, now) => 'tenía ' + before + ' links en la revisión anterior, ahora ' + now,
      severity: { high: 'alta', medium: 'media', low: 'baja' },
      severityLabel: 'gravedad',
      before: n => 'antes ' + n,
      health: (score, prev) => 'Salud: ' + score + '/100' +
        (prev === null ? ' (no hay revisión anterior para comparar).' : ' (revisión anterior: ' + prev + ', ' + (score - prev >= 0 ? '+' : '') + (score - prev) + ').'),
      healthHow: 'Arranca en 100 y resta 5 puntos por hallazgo de gravedad alta, 2 por media y 1 por baja.',
      exceptions: (skipped, doc) => 'Excepciones aceptadas salteadas: ' + skipped + ' (están en «' + doc + '»).',
      unusedExceptions: list => 'Excepciones que ya no coinciden con nada (se pueden borrar): ' + list + '.',
      clean: list => 'Sin hallazgos en: ' + list + '.',
      dataHeading: 'Datos para bots',
      dataNote: 'Los mismos hallazgos en una línea de JSON, para que otros bots los lean sin interpretar el texto de arriba.',
      sections: {
        long: ['Notas demasiado largas', 'Partirla en notas más chicas, linkeadas entre sí.'],
        incompleteHeader: ['Fichas incompletas', 'Completar la ficha según la Plantilla de nota.'],
        reviewDue: ['Llegó su fecha de revisión', 'Comprobar que sigue vigente, corregirla si no, y poner una fecha nueva en «Revisar antes del».'],
        notVerified: ['Sin verificar, editadas después o con verificación vieja', 'Contrastar con las fuentes y actualizar «Verificada».'],
        stale: ['Sin actualizar hace tiempo', 'Confirmar que sigue vigente, o archivarla.'],
        archived: ['Archivadas que siguen en la wiki', 'Moverlas al archivo y sacarlas del INDICE.'],
        missingFromIndex: ['Faltan en el INDICE', 'Sumarlas a la sección que corresponde, con una línea.'],
        brokenLinks: ['Links rotos', 'Reemplazar o quitar el link.'],
        uncheckedLinks: ['Links que no pude comprobar', 'Revisar a mano.'],
        duplicates: ['Títulos repetidos', 'Unificar o renombrar.'],
        unreadable: ['Documentos que no pude abrir', 'Abrirlos en Word, guardarlos de nuevo o pasarlos a .docx.'],
        linksLost: ['Notas que perdieron links', 'Revisar que la última edición no haya sacado una fuente por error; volver a ponerla o decir en la nota por qué se fue.'],
      },
      links: {
        trashed: 'está en la papelera',
        noAccess: 'no existe o esta cuenta no tiene acceso',
        fileMissing: 'el archivo no existe',
        responded: code => 'respondió ' + code,
        maybeLogin: code => 'respondió ' + code + ' (puede pedir inicio de sesión o limitar robots)',
        noResponse: msg => 'no respondió (' + msg + ')',
      },
      install: {
        created: url => 'Wiki creada: ' + url,
        wikiFolder: url => '«3 - Wiki»: ' + url + ' (ID guardado para lint.gs)',
        nextStep: 'Siguiente paso: completá los <campos> del LEEME, el Panorama y el Mapa del Drive.',
        collaborationNext: 'Módulo de colaboración sumado: completá el LEEME de colaboración y la Nota Colaboración, y sumá la nota al INDICE.',
        newDocs: list => 'Docs nuevos: ' + (list.length ? list.join(', ') : 'ninguno (ya estaban)'),
      },
    },
  },
};

/** The language object for a code, or English when the code is unknown or empty. */
function getLanguage(code) {
  return LANGUAGES[String(code || '').toLowerCase()] || LANGUAGES.en;
}

/**
 * Guesses a wiki's language from the names of its documents (README or LEEME,
 * INDEX or INDICE). Returns a code, or '' when the names don't tell.
 */
function detectLanguage(names) {
  const found = names.map(n => String(n).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim());
  const codes = Object.keys(LANGUAGES);
  for (let i = 0; i < codes.length; i++) {
    const l = LANGUAGES[codes[i]];
    if (found.indexOf(l.index.toLowerCase()) !== -1 || found.indexOf(l.readme.toLowerCase()) !== -1) return l.code;
  }
  return '';
}

// For the Node tests and scripts (no effect in Apps Script).
if (typeof module !== 'undefined') {
  module.exports = { LANGUAGES, getLanguage, detectLanguage };
}

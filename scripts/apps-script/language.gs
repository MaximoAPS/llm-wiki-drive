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
    excluded: ['Note template'],
    fields: {
      status: 'Status',
      updated: 'Updated',
      verified: 'Verified',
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
      moveToArchive: archive => 'move to ' + archive,
      sameTitle: n => n + ' documents with this title',
      sections: {
        long: ['Notes that are too long', 'Split it into smaller notes that link to each other.'],
        incompleteHeader: ['Incomplete headers', 'Fill in the header as in the Note template.'],
        notVerified: ['Not verified, or verified long ago', 'Check it against its sources and update "Verified".'],
        stale: ['Not updated for a while', 'Confirm it still holds, or archive it.'],
        archived: ['Archived notes still in the wiki', 'Move them to the archive and take them out of the INDEX.'],
        missingFromIndex: ['Missing from the INDEX', 'Add them to the right section, with one line.'],
        brokenLinks: ['Broken links', 'Replace or remove the link.'],
        uncheckedLinks: ['Links I could not check', 'Check them by hand.'],
        duplicates: ['Repeated titles', 'Merge or rename.'],
        unreadable: ['Documents I could not open', 'Open them in Word, save them again or convert them to .docx.'],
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
    excluded: ['Plantilla de nota'],
    fields: {
      status: 'Estado',
      updated: 'Actualizada',
      verified: 'Verificada',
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
      moveToArchive: archive => 'mover a ' + archive,
      sameTitle: n => n + ' documentos con este título',
      sections: {
        long: ['Notas demasiado largas', 'Partirla en notas más chicas, linkeadas entre sí.'],
        incompleteHeader: ['Fichas incompletas', 'Completar la ficha según la Plantilla de nota.'],
        notVerified: ['Sin verificar o con verificación vieja', 'Contrastar con las fuentes y actualizar «Verificada».'],
        stale: ['Sin actualizar hace tiempo', 'Confirmar que sigue vigente, o archivarla.'],
        archived: ['Archivadas que siguen en la wiki', 'Moverlas al archivo y sacarlas del INDICE.'],
        missingFromIndex: ['Faltan en el INDICE', 'Sumarlas a la sección que corresponde, con una línea.'],
        brokenLinks: ['Links rotos', 'Reemplazar o quitar el link.'],
        uncheckedLinks: ['Links que no pude comprobar', 'Revisar a mano.'],
        duplicates: ['Títulos repetidos', 'Unificar o renombrar.'],
        unreadable: ['Documentos que no pude abrir', 'Abrirlos en Word, guardarlos de nuevo o pasarlos a .docx.'],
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

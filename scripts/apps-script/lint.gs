/**
 * llm-wiki-drive — weekly wiki review (lint) for Google Drive
 *
 * Reads the Google Docs in the "3 - Wiki" folder and its subfolders (Topics,
 * Entities, Summaries, Questions and any you add) and leaves a new report at
 * the root of the wiki. It does not edit, move or delete any note: it only
 * reads and creates its own report. It works with English and Spanish wikis
 * and writes the report in the wiki's language.
 *
 * What it checks:
 *   1. Notes that are too long (more than CONFIG.MAX_WORDS words).
 *   2. Incomplete headers (fields of the Note template missing).
 *   3. Notes not verified, or verified more than CONFIG.DAYS_VERIFIED days ago.
 *   4. Notes not updated in CONFIG.DAYS_UPDATED days.
 *   5. Archived notes still in the wiki.
 *   6. Notes that are not in the INDEX.
 *   7. Broken links: Drive documents deleted, in the trash or out of reach,
 *      and (optional) web pages that respond with an error.
 *   8. Notes with the same title.
 *
 * Setup: see docs/apps-script.md.
 */

// ─── Settings ───────────────────────────────────────────────────────────────

const CONFIG = {
  // ID of the "3 - Wiki" folder (what follows /folders/ in its address).
  // If you used createWiki() from install.gs, leave it empty: the ID is saved.
  WIKI_FOLDER_ID: '',

  // Where the report goes. Empty: in the folder that contains "3 - Wiki".
  REPORT_FOLDER_ID: '',

  // Language of the wiki: 'en', 'es', or empty to detect it (INDEX or INDICE).
  LANGUAGE: '',

  // Signature the script uses to name its report.
  SIGNATURE: 'Lint',

  // A Google Docs page in 11 pt type holds about 500 to 600 words.
  MAX_WORDS: 1200,

  // Days without changes in "Updated" before warning.
  DAYS_UPDATED: 30,

  // Days since "Verified" before warning.
  DAYS_VERIFIED: 60,

  // Also check links to pages that are not Google's.
  CHECK_EXTERNAL_LINKS: true,

  // Limit of external links per run (each one is a web request).
  MAX_EXTERNAL_LINKS: 60,

  // Also email the report to the account that runs the script.
  SEND_EMAIL: false,
};

// ─── Entry point ────────────────────────────────────────────────────────────

/** Runs the whole review and creates the report. It is the trigger's function. */
function reviewWiki() {
  const today = new Date();
  const wiki = DriveApp.getFolderById(wikiId_());
  const notes = readNotes_(wiki, '');
  const lang = getLanguage(CONFIG.LANGUAGE ||
    PropertiesService.getScriptProperties().getProperty('WIKI_LANGUAGE') ||
    detectLanguage(notes.filter(n => !n.path).map(n => n.title)));

  const findings = checkNotes(notes, {
    lang, today, maxWords: CONFIG.MAX_WORDS, daysUpdated: CONFIG.DAYS_UPDATED, daysVerified: CONFIG.DAYS_VERIFIED,
  });

  const cache = {};
  let externalChecked = 0;
  notes.forEach(note => {
    note.links.forEach(url => {
      let result = cache[url];
      if (!result) {
        if (googleId(url)) {
          result = checkGoogleLink_(url, lang);
        } else if (!isGoogle(url) && CONFIG.CHECK_EXTERNAL_LINKS && externalChecked < CONFIG.MAX_EXTERNAL_LINKS) {
          externalChecked++;
          result = checkExternalLink_(url, lang);
        } else {
          result = { state: 'skipped' };
        }
        cache[url] = result;
      }
      addLinkFinding(findings, note, url, result);
    });
  });

  const zone = Session.getScriptTimeZone();
  const md = reportMarkdown({ notes, findings, externalChecked }, lang, {
    signature: CONFIG.SIGNATURE,
    localTime: Utilities.formatDate(today, zone, lang.dateTimeFormat),
    zone,
    utcTime: Utilities.formatDate(today, 'UTC', 'yyyy-MM-dd HH:mm'),
  });
  const name = reportName(Utilities.formatDate(today, zone, 'yyyy-MM-dd'), lang, CONFIG.SIGNATURE);

  const doc = DocumentApp.create(name);
  writeMarkdown_(doc.getBody(), md.text);
  doc.saveAndClose();
  const file = DriveApp.getFileById(doc.getId());
  const targetId = CONFIG.REPORT_FOLDER_ID || (wiki.getParents().hasNext() ? wiki.getParents().next().getId() : '');
  if (targetId) file.moveTo(DriveApp.getFolderById(targetId));
  Logger.log('Report created: ' + file.getUrl() + ' (' + md.total + ' findings)');

  if (CONFIG.SEND_EMAIL) {
    const to = Session.getEffectiveUser().getEmail();
    if (to) MailApp.sendEmail(to, name, file.getUrl());
  }
  return file.getUrl();
}

/** Spanish-named alias of reviewWiki(), kept so older triggers keep working. */
function revisarWiki() {
  return reviewWiki();
}

// ─── Weekly trigger ─────────────────────────────────────────────────────────

/** Schedules reviewWiki() every Monday between 10 and 11 (the project's time zone). */
function installWeeklyTrigger() {
  removeTrigger();
  ScriptApp.newTrigger('reviewWiki')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(10)
    .create();
  Logger.log('Weekly trigger installed: Mondays at 10.');
}

/** Removes the triggers of reviewWiki(). */
function removeTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => ['reviewWiki', 'revisarWiki'].indexOf(t.getHandlerFunction()) !== -1)
    .forEach(t => ScriptApp.deleteTrigger(t));
}

function wikiId_() {
  const id = CONFIG.WIKI_FOLDER_ID ||
    PropertiesService.getScriptProperties().getProperty('WIKI_FOLDER_ID');
  if (!id) {
    throw new Error('Missing the ID of "3 - Wiki": fill in CONFIG.WIKI_FOLDER_ID or run createWiki() from install.gs.');
  }
  return id;
}

// ─── Reading notes ──────────────────────────────────────────────────────────

/** Reads the Google Docs in the folder and its subfolders. */
function readNotes_(folder, path, notes) {
  notes = notes || [];
  const it = folder.getFilesByType(MimeType.GOOGLE_DOCS);
  while (it.hasNext()) {
    const file = it.next();
    if (file.isTrashed()) continue;
    const doc = DocumentApp.openById(file.getId());
    const body = doc.getBody();
    const text = body.getText();
    const links = linksInBody_(body);
    extractUrls(text).forEach(u => { if (links.indexOf(u) === -1) links.push(u); });
    notes.push({
      id: file.getId(),
      title: file.getName(),
      path: path,
      url: file.getUrl(),
      text: text,
      words: countWords(text),
      links: links,
    });
  }
  const sub = folder.getFolders();
  while (sub.hasNext()) {
    const f = sub.next();
    if (f.isTrashed()) continue;
    readNotes_(f, path ? path + '/' + f.getName() : f.getName(), notes);
  }
  if (!path) notes.sort((a, b) => a.title.localeCompare(b.title));
  return notes;
}

/** Collects the formatted links (linked text and chips) in a document body. */
function linksInBody_(body) {
  const links = [];
  const add = u => { if (u && links.indexOf(u) === -1) links.push(u); };
  const walk = el => {
    const type = el.getType();
    if (type === DocumentApp.ElementType.TEXT) {
      const t = el.asText();
      t.getTextAttributeIndices().forEach(i => add(t.getLinkUrl(i)));
    } else if (type === DocumentApp.ElementType.RICH_LINK) {
      add(el.asRichLink().getUrl());
    } else if (typeof el.getNumChildren === 'function') {
      for (let i = 0; i < el.getNumChildren(); i++) walk(el.getChild(i));
    }
  };
  walk(body);
  return links;
}

// ─── Checking links ─────────────────────────────────────────────────────────

function checkGoogleLink_(url, lang) {
  const id = googleId(url);
  try {
    const item = /\/folders\//.test(url) ? DriveApp.getFolderById(id) : DriveApp.getFileById(id);
    if (item.isTrashed()) return { state: 'broken', reason: lang.text.links.trashed };
    return { state: 'ok' };
  } catch (e) {
    return { state: 'broken', reason: lang.text.links.noAccess };
  }
}

function checkExternalLink_(url, lang) {
  try {
    const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
    return linkResultFromStatus(r.getResponseCode(), lang);
  } catch (e) {
    return { state: 'doubtful', reason: lang.text.links.noResponse(String(e.message || e).slice(0, 80)) };
  }
}

// ─── Pure functions (testable outside Apps Script, shared with review.js) ───

/**
 * Runs every check that does not need the network on a list of notes
 * ({ id, title, path, text, words, links }). Link findings are added by the
 * caller with addLinkFinding(). opts: { lang, today, maxWords, daysUpdated,
 * daysVerified }.
 */
function checkNotes(notes, opts) {
  const lang = opts.lang;
  const today = opts.today || new Date();
  const f = lang.fields;
  const fieldList = [f.status, f.updated, f.verified, f.keywords, f.sources, f.maintainer];
  const index = notes.find(n => !n.path && normalize(n.title) === normalize(lang.index));
  const findings = {
    long: [], incompleteHeader: [], notVerified: [], stale: [], archived: [],
    missingFromIndex: [], brokenLinks: [], uncheckedLinks: [], duplicates: [],
    noIndex: !index,
  };
  const excluded = lang.excluded.map(normalize);

  notes.forEach(note => {
    if (note.words > opts.maxWords) findings.long.push({ note, detail: lang.text.words(note.words) });
    if (excluded.indexOf(normalize(note.title)) !== -1) return;

    const header = parseHeader(note.text, fieldList);
    const missing = fieldList.filter(c => !header[c]);
    if (missing.length) findings.incompleteHeader.push({ note, detail: lang.text.missing(missing.join(', ')) });

    const verified = header[f.verified];
    if (verified) {
      const d = parseDate(verified, lang.dayFirst);
      if (lang.notVerified.test(verified) || !d) {
        findings.notVerified.push({ note, detail: f.verified + ': ' + verified });
      } else if (daysBetween(d, today) > opts.daysVerified) {
        findings.notVerified.push({ note, detail: lang.text.verifiedAgo(daysBetween(d, today)) });
      }
    }
    const updated = header[f.updated];
    if (updated) {
      const d = parseDate(updated, lang.dayFirst);
      if (d && daysBetween(d, today) > opts.daysUpdated) {
        findings.stale.push({ note, detail: lang.text.updatedAgo(daysBetween(d, today)) });
      }
    }
    const status = header[f.status];
    if (status && lang.archived.test(status)) {
      findings.archived.push({ note, detail: f.status + ': ' + status + ' (' + lang.text.moveToArchive(lang.archiveFolder) + ')' });
    }
    if (index && note.id !== index.id && !isInIndex(note, index)) {
      findings.missingFromIndex.push({ note, detail: '' });
    }
  });

  const byTitle = {};
  notes.forEach(n => (byTitle[normalize(n.title)] = byTitle[normalize(n.title)] || []).push(n));
  Object.keys(byTitle).forEach(k => {
    if (byTitle[k].length > 1) {
      byTitle[k].forEach(n => findings.duplicates.push({ note: n, detail: lang.text.sameTitle(byTitle[k].length) }));
    }
  });
  return findings;
}

/** Files a link check result ({ state, reason }) under the right finding. */
function addLinkFinding(findings, note, url, result) {
  if (result.state === 'broken') findings.brokenLinks.push({ note, detail: url + ' — ' + result.reason });
  else if (result.state === 'doubtful') findings.uncheckedLinks.push({ note, detail: url + ' — ' + result.reason });
}

/** What an HTTP status code says about a link. */
function linkResultFromStatus(code, lang) {
  if (code < 400) return { state: 'ok' };
  if (code === 401 || code === 403 || code === 429) return { state: 'doubtful', reason: lang.text.links.maybeLogin(code) };
  return { state: 'broken', reason: lang.text.links.responded(code) };
}

/**
 * The report as markdown, in the wiki's language. result: { notes, findings,
 * externalChecked }; opts: { signature, localTime, zone, utcTime }.
 * Returns { text, total }.
 */
function reportMarkdown(result, lang, opts) {
  const h = result.findings;
  const t = lang.text;
  const lines = [
    '# ' + t.reportName,
    '',
    t.date + ': ' + opts.localTime + ' (' + opts.zone + ')',
    t.notesChecked(result.notes.length) + ' ' + t.externalChecked(result.externalChecked || 0),
    t.readOnly,
  ];
  if (h.noIndex) lines.push(t.noIndex(lang.index, lang.wikiFolder));

  const keys = ['long', 'incompleteHeader', 'notVerified', 'stale', 'archived', 'missingFromIndex',
    'brokenLinks', 'uncheckedLinks', 'duplicates'];
  if (h.unreadable) keys.push('unreadable');
  let total = 0;
  keys.forEach(k => {
    const items = h[k];
    const [title, action] = t.sections[k];
    lines.push('', '## ' + title + ' (' + items.length + ')', '');
    if (!items.length) {
      lines.push(t.nothing);
      return;
    }
    total += items.length;
    lines.push(t.whatToDo + action);
    items.forEach(it => {
      const name = it.note.url ? '[' + it.note.title + '](' + it.note.url + ')' : it.note.title;
      lines.push('- ' + name + (it.note.path ? ' (' + it.note.path + ')' : '') + (it.detail ? ' — ' + it.detail : ''));
    });
  });
  lines.push('', t.change(opts.utcTime, opts.signature, total));
  return { text: lines.join('\n') + '\n', total };
}

/** Report name: "YYYY-MM-DD - Weekly wiki review - [Lint]". */
function reportName(isoDate, lang, signature) {
  return isoDate + ' - ' + lang.text.reportName + ' - [' + signature + ']';
}

/** Reads the header fields from the first lines of a note. Keyed by field label. */
function parseHeader(text, fields) {
  const header = {};
  const lines = String(text).split(/\r?\n/).slice(0, 40);
  lines.forEach(line => {
    const clean = line.replace(/[*_]/g, '').trim();
    fields.forEach(field => {
      if (header[field]) return;
      const m = clean.match(new RegExp('^' + escapeRegex(field) + '\\s*:\\s*(.+)$', 'i'));
      // A field that still has the template's <placeholders> counts as empty.
      if (m && m[1].trim() && !/<[^>]+>/.test(m[1])) header[field] = m[1].trim();
    });
  });
  return header;
}

/**
 * Returns the first date in the text, or null. YYYY-MM-DD always works.
 * Slash dates are read day first when dayFirst is true (Spanish wikis) and
 * month first otherwise; if that order gives an impossible date, the other
 * order is tried.
 */
function parseDate(text, dayFirst) {
  const s = String(text);
  let m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return validDate(+m[1], +m[2], +m[3]);
  m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) {
    const a = +m[1];
    const b = +m[2];
    const y = +m[3];
    return dayFirst ? (validDate(y, b, a) || validDate(y, a, b)) : (validDate(y, a, b) || validDate(y, b, a));
  }
  return null;
}

function validDate(year, month, day) {
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day ? d : null;
}

function daysBetween(from, to) {
  return Math.floor((to.getTime() - from.getTime()) / 86400000);
}

function countWords(text) {
  return String(text).split(/\s+/).filter(Boolean).length;
}

/** URLs written as plain text. */
function extractUrls(text) {
  const found = String(text).match(/https?:\/\/[^\s<>()"'«»]+/g) || [];
  return found
    .map(u => u.replace(/[.,;:!?)\]]+$/, ''))
    .filter((u, i, arr) => arr.indexOf(u) === i);
}

function isGoogle(url) {
  return /^https?:\/\/(docs|drive)\.google\.com\//.test(url);
}

/** The ID of a Drive file or folder from its link, or null. */
function googleId(url) {
  if (!isGoogle(url)) return null;
  const m = url.match(/\/(?:d|folders)\/([a-zA-Z0-9_-]{20,})/) || url.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
  return m ? m[1] : null;
}

function isInIndex(note, index) {
  if (index.links.some(u => googleId(u) === note.id)) return true;
  if (index.text.indexOf(note.id) !== -1) return true;
  return normalize(index.text).indexOf(normalize(note.title)) !== -1;
}

function normalize(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// For the Node tests and scripts (no effect in Apps Script).
if (typeof module !== 'undefined') {
  module.exports = {
    checkNotes, addLinkFinding, linkResultFromStatus, reportMarkdown, reportName,
    parseHeader, parseDate, daysBetween, countWords, extractUrls, googleId, isGoogle, isInIndex, normalize,
  };
}

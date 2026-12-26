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
 *   3. Notes not verified, edited after they were verified, or verified more
 *      than CONFIG.DAYS_VERIFIED days ago.
 *   4. Notes not updated in CONFIG.DAYS_UPDATED days.
 *   5. Archived notes still in the wiki.
 *   6. Notes that are not in the INDEX.
 *   7. Broken links: Drive documents deleted, in the trash or out of reach,
 *      and (optional) web pages that respond with an error.
 *   8. Notes with the same title.
 *   9. Notes that have fewer links than in the last review (a source may have
 *      been dropped by mistake while editing).
 *  10. Notes whose own "Review by" date has arrived. The field is optional: a
 *      note that has it follows its date instead of the limits in 3 and 4.
 *
 * Each check has a fixed id (broken-link, missing-from-index...) and a
 * severity, and the report lists the most serious first. Findings the owner
 * accepted are listed under "Accepted exceptions" in Current rules and are
 * skipped. The report opens with a health score and its change since the last
 * review, and ends with the same findings as one line of JSON for other bots.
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

  // Days without changes in "Updated" before warning. A note with its own
  // "Review by" date follows that date instead of this limit and the next one.
  DAYS_UPDATED: 30,

  // Days since "Verified" before warning.
  DAYS_VERIFIED: 60,

  // Also check links to pages that are not Google's.
  CHECK_EXTERNAL_LINKS: true,

  // Limit of external links per run (each one is a web request).
  MAX_EXTERNAL_LINKS: 60,

  // Also email the report to the account that runs the script.
  SEND_EMAIL: false,

  // Document whose "Accepted exceptions" section lists findings to skip.
  // Empty: Current rules (Reglas vigentes) at the root of the wiki.
  EXCEPTIONS_DOC: '',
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

  const props = PropertiesService.getScriptProperties();
  const dataKey = 'LINT_DATA_' + CONFIG.SIGNATURE;
  const previous = parseReportData('lint-data: ' + (props.getProperty(dataKey) || ''));
  checkLinksLost(findings, notes, previous, lang);
  const rulesTitle = normalize(CONFIG.EXCEPTIONS_DOC || lang.rulesDoc);
  const rulesNote = notes.find(n => !n.path && normalize(n.title) === rulesTitle);
  applyExceptions(findings, parseExceptions(rulesNote ? rulesNote.text : '', lang));

  const zone = Session.getScriptTimeZone();
  const md = reportMarkdown({ notes, findings, externalChecked, previous }, lang, {
    signature: CONFIG.SIGNATURE,
    localTime: Utilities.formatDate(today, zone, lang.dateTimeFormat),
    zone,
    utcTime: Utilities.formatDate(today, 'UTC', 'yyyy-MM-dd HH:mm'),
    exceptionsDoc: CONFIG.EXCEPTIONS_DOC || lang.rulesDoc,
  });
  const name = reportName(Utilities.formatDate(today, zone, 'yyyy-MM-dd'), lang, CONFIG.SIGNATURE);

  const doc = DocumentApp.create(name);
  writeMarkdown_(doc.getBody(), md.text);
  doc.saveAndClose();
  const file = DriveApp.getFileById(doc.getId());
  const targetId = CONFIG.REPORT_FOLDER_ID || (wiki.getParents().hasNext() ? wiki.getParents().next().getId() : '');
  if (targetId) file.moveTo(DriveApp.getFolderById(targetId));
  Logger.log('Report created: ' + file.getUrl() + ' (' + md.total + ' findings)');
  props.setProperty(dataKey, compactData(md.data, 8500));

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
    missingFromIndex: [], brokenLinks: [], uncheckedLinks: [], duplicates: [], linksLost: [], reviewDue: [],
    noIndex: !index,
  };
  const excluded = lang.excluded.map(normalize);

  notes.forEach(note => {
    if (note.words > opts.maxWords) findings.long.push({ note, detail: lang.text.words(note.words) });
    if (excluded.indexOf(normalize(note.title)) !== -1) return;

    const header = parseHeader(note.text, fieldList.concat(f.reviewBy));
    const missing = fieldList.filter(c => !header[c]);
    if (missing.length) findings.incompleteHeader.push({ note, detail: lang.text.missing(missing.join(', ')) });

    // A note with its own date follows it, not the general limits. A date that
    // can't be read is reported and the general limits stay in force.
    const reviewBy = header[f.reviewBy];
    const due = reviewBy ? parseDate(reviewBy, lang.dayFirst) : null;
    if (reviewBy && !due) {
      findings.reviewDue.push({ note, detail: lang.text.noReviewDate(f.reviewBy + ': ' + reviewBy) });
    } else if (due && daysBetween(due, today) >= 0) {
      findings.reviewDue.push({ note, detail: lang.text.reviewWasDue(daysBetween(due, today)) });
    }

    const verified = header[f.verified];
    const updated = header[f.updated];
    const updatedOn = updated ? parseDate(updated, lang.dayFirst) : null;
    if (verified) {
      const d = parseDate(verified, lang.dayFirst);
      if (lang.notVerified.test(verified) || !d) {
        findings.notVerified.push({ note, detail: f.verified + ': ' + verified });
      } else if (updatedOn && updatedOn > d) {
        findings.notVerified.push({ note, detail: lang.text.editedAfterVerified });
      } else if (!due && daysBetween(d, today) > opts.daysVerified) {
        findings.notVerified.push({ note, detail: lang.text.verifiedAgo(daysBetween(d, today)) });
      }
    }
    if (!due && updatedOn && daysBetween(updatedOn, today) > opts.daysUpdated) {
      findings.stale.push({ note, detail: lang.text.updatedAgo(daysBetween(updatedOn, today)) });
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
 * Each check's fixed id and severity. The ids are the same in every language,
 * so bots and the "Accepted exceptions" list can name a check without
 * translating it. The order here is the report's order within a severity.
 */
const RULES = {
  unreadable: { id: 'unreadable', severity: 'high' },
  brokenLinks: { id: 'broken-link', severity: 'high' },
  missingFromIndex: { id: 'missing-from-index', severity: 'high' },
  linksLost: { id: 'links-lost', severity: 'medium' },
  archived: { id: 'archived-in-wiki', severity: 'medium' },
  incompleteHeader: { id: 'incomplete-header', severity: 'medium' },
  reviewDue: { id: 'review-due', severity: 'medium' },
  notVerified: { id: 'not-verified', severity: 'medium' },
  duplicates: { id: 'duplicate-title', severity: 'medium' },
  long: { id: 'too-long', severity: 'low' },
  stale: { id: 'stale', severity: 'low' },
  uncheckedLinks: { id: 'unchecked-link', severity: 'low' },
};

const SEVERITY_ORDER = ['high', 'medium', 'low'];
const SEVERITY_POINTS = { high: 5, medium: 2, low: 1 };

/** The finding keys the report shows, most serious first. */
function ruleKeys(findings) {
  return Object.keys(RULES)
    .filter(k => k !== 'unreadable' || findings.unreadable)
    .sort((a, b) => SEVERITY_ORDER.indexOf(RULES[a].severity) - SEVERITY_ORDER.indexOf(RULES[b].severity));
}

/** 100 minus 5 points per high finding, 2 per medium and 1 per low, never below 0. */
function healthScore(findings) {
  let points = 0;
  ruleKeys(findings).forEach(k => { points += (findings[k] || []).length * SEVERITY_POINTS[RULES[k].severity]; });
  return Math.max(0, 100 - points);
}

/**
 * Adds a links-lost finding for each note that has fewer links than in the
 * previous review's data ({ linkCounts: { noteId: n } }).
 */
function checkLinksLost(findings, notes, previous, lang) {
  const before = previous && previous.linkCounts;
  if (!before) return;
  findings.linksLost = findings.linksLost || [];
  notes.forEach(note => {
    const was = before[note.id];
    if (typeof was === 'number' && note.links.length < was) {
      findings.linksLost.push({ note, detail: lang.text.linksLost(was, note.links.length) });
    }
  });
}

/**
 * Reads the "Accepted exceptions" section of a document's text. Each line is
 * "<check id>: <note title or link>", optionally followed by " — <why>". The
 * id "*" accepts every check for that note. Returns [{ rule, target, line }].
 */
function parseExceptions(text, lang) {
  const lines = String(text || '').split(/\r?\n/);
  const heading = normalize(lang.exceptionsHeading);
  const start = lines.findIndex(l => normalize(l.replace(/^#+/, '')) === heading);
  if (start === -1) return [];
  const ids = Object.keys(RULES).map(k => RULES[k].id).concat('*');
  const out = [];
  lines.slice(start + 1).forEach(line => {
    const m = line.trim().match(/^(?:[-*•]\s*)?([a-z*][a-z-]*)\s*:\s*(.+)$/i);
    if (!m || ids.indexOf(m[1].toLowerCase()) === -1 || /<[^>]+>/.test(m[2])) return;
    const target = m[2].split(/\s+(?:—|–|--|\|)\s+/)[0].replace(/[*_]/g, '').trim();
    if (target) out.push({ rule: m[1].toLowerCase(), target, line: m[1] + ': ' + m[2].trim() });
  });
  return out;
}

/**
 * Takes out of the findings those that match an accepted exception, and
 * records how many were skipped and which exceptions matched nothing in
 * findings.exceptions = { skipped, unused }.
 */
function applyExceptions(findings, exceptions) {
  let skipped = 0;
  const used = exceptions.map(() => false);
  Object.keys(RULES).forEach(k => {
    if (!findings[k]) return;
    findings[k] = findings[k].filter(item => {
      const i = exceptions.findIndex(e => (e.rule === '*' || e.rule === RULES[k].id) && exceptionMatches(e.target, item));
      if (i === -1) return true;
      used[i] = true;
      skipped++;
      return false;
    });
  });
  findings.exceptions = { skipped, unused: exceptions.filter((e, i) => !used[i]).map(e => e.line) };
  return findings;
}

function exceptionMatches(target, item) {
  if (/^https?:\/\//i.test(target)) return String(item.detail || '').indexOf(target) === 0;
  return normalize(item.note.title) === normalize(target) ||
    normalize((item.note.path ? item.note.path + '/' : '') + item.note.title) === normalize(target);
}

/**
 * The findings as data for other bots and for next week's comparison:
 * { version, date, language, score, notes, counts, findings, skipped, linkCounts }.
 */
function reportData(result, lang, opts) {
  const h = result.findings;
  const counts = {};
  const items = [];
  ruleKeys(h).forEach(k => {
    const rule = RULES[k];
    counts[rule.id] = (h[k] || []).length;
    (h[k] || []).forEach(it => items.push({
      rule: rule.id, severity: rule.severity, note: it.note.title, path: it.note.path || '', detail: it.detail || '',
    }));
  });
  const linkCounts = {};
  result.notes.forEach(n => { linkCounts[n.id] = (n.links || []).length; });
  return {
    version: 1,
    date: opts.utcTime,
    language: lang.code,
    score: healthScore(h),
    notes: result.notes.length,
    counts,
    findings: items,
    skipped: h.exceptions ? h.exceptions.skipped : 0,
    linkCounts,
  };
}

/**
 * The data as one line of JSON that survives being written into a document:
 * the characters markdown would read as formatting are escaped inside strings.
 */
function dataLine(data) {
  const json = JSON.stringify(data);
  let out = '';
  let inString = false;
  for (let i = 0; i < json.length; i++) {
    const c = json[i];
    if (c === '"' && json[i - 1] !== '\\') inString = !inString;
    if (inString && c === '\\') {
      out += c + json[++i];
      continue;
    }
    out += inString && '*`[]_'.indexOf(c) !== -1 ? '\\u00' + c.charCodeAt(0).toString(16) : c;
  }
  return 'lint-data: ' + out;
}

/** The data of a report's "lint-data:" line, or null. */
function parseReportData(text) {
  const line = String(text || '').split(/\r?\n/).find(l => /^\s*lint-data:/.test(l));
  if (!line) return null;
  try {
    const data = JSON.parse(line.replace(/^\s*lint-data:\s*/, ''));
    return data && typeof data === 'object' ? data : null;
  } catch (e) {
    return null;
  }
}

/** The data as JSON no longer than max characters, dropping details first. */
function compactData(data, max) {
  let json = JSON.stringify(data);
  if (json.length <= max) return json;
  json = JSON.stringify(Object.assign({}, data, { findings: [] }));
  if (json.length <= max) return json;
  return JSON.stringify(Object.assign({}, data, { findings: [], linkCounts: {} }));
}

/**
 * The report as markdown, in the wiki's language. result: { notes, findings,
 * externalChecked, previous }; opts: { signature, localTime, zone, utcTime,
 * exceptionsDoc }. previous is the data of the last review, or null.
 * Returns { text, total, data }.
 */
function reportMarkdown(result, lang, opts) {
  const h = result.findings;
  const t = lang.text;
  const prev = result.previous || null;
  const data = reportData(result, lang, opts);
  const prevScore = prev && typeof prev.score === 'number' ? prev.score : null;
  const lines = [
    '# ' + t.reportName,
    '',
    t.date + ': ' + opts.localTime + ' (' + opts.zone + ')',
    t.notesChecked(result.notes.length) + ' ' + t.externalChecked(result.externalChecked || 0),
    t.health(data.score, prevScore) + ' ' + t.healthHow,
  ];
  if (h.exceptions && (h.exceptions.skipped || h.exceptions.unused.length)) {
    lines.push(t.exceptions(h.exceptions.skipped, opts.exceptionsDoc || lang.rulesDoc));
    if (h.exceptions.unused.length) lines.push(t.unusedExceptions(h.exceptions.unused.join('; ')));
  }
  lines.push(t.readOnly);
  if (h.noIndex) lines.push(t.noIndex(lang.index, lang.wikiFolder));

  let total = 0;
  const clean = [];
  ruleKeys(h).forEach(k => {
    const rule = RULES[k];
    const items = h[k] || [];
    const [title, action] = t.sections[k];
    const was = prev && prev.counts && typeof prev.counts[rule.id] === 'number' ? prev.counts[rule.id] : null;
    if (!items.length) {
      clean.push(title + (was ? ' (' + t.before(was) + ')' : ''));
      return;
    }
    total += items.length;
    const count = items.length + (was !== null && was !== items.length ? ', ' + t.before(was) : '');
    lines.push('', '## ' + title + ' (' + count + ') · ' + t.severityLabel + ' ' + t.severity[rule.severity] + ' · ' + rule.id, '');
    lines.push(t.whatToDo + action);
    items.forEach(it => {
      const name = it.note.url ? '[' + it.note.title + '](' + it.note.url + ')' : it.note.title;
      lines.push('- ' + name + (it.note.path ? ' (' + it.note.path + ')' : '') + (it.detail ? ' — ' + it.detail : ''));
    });
  });
  if (clean.length) lines.push('', t.clean(clean.join(', ')));
  lines.push('', '## ' + t.dataHeading, '', t.dataNote, dataLine(data));
  lines.push('', t.change(opts.utcTime, opts.signature, total));
  return { text: lines.join('\n') + '\n', total, data };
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
    checkNotes, addLinkFinding, linkResultFromStatus, reportMarkdown, reportName, RULES, ruleKeys, healthScore,
    checkLinksLost, parseExceptions, applyExceptions, reportData, dataLine, parseReportData, compactData,
    parseHeader, parseDate, daysBetween, countWords, extractUrls, googleId, isGoogle, isInIndex, normalize,
  };
}

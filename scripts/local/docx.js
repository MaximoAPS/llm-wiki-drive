'use strict';
/**
 * llm-wiki-drive — minimal reading and writing of Word documents (.docx)
 *
 * No dependencies: it builds and reads the .zip by hand with Node's zlib. It is
 * enough for the wiki's documents: headings, paragraphs, lists, tables, bold
 * text and links.
 */

const zlib = require('zlib');
const { markdownToBlocks, parseInline } = require('../apps-script/install.gs');

// ─── ZIP ────────────────────────────────────────────────────────────────────

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Builds a .zip from [{ name, data }]. */
function buildZip(entries) {
  const parts = [];
  const central = [];
  let offset = 0;
  entries.forEach(({ name, data }) => {
    const nameBuf = Buffer.from(name, 'utf8');
    const raw = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8');
    const compressed = zlib.deflateRawSync(raw);
    const crc = crc32(raw);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x21, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    parts.push(local, nameBuf, compressed);

    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(8, 10);
    cen.writeUInt16LE(0, 12);
    cen.writeUInt16LE(0x21, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(compressed.length, 20);
    cen.writeUInt32LE(raw.length, 24);
    cen.writeUInt16LE(nameBuf.length, 28);
    cen.writeUInt32LE(offset, 42);
    central.push(cen, nameBuf);

    offset += local.length + nameBuf.length + compressed.length;
  });
  const centralBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, centralBuf, end]);
}

/** Reads a .zip and returns { name: Buffer }. */
function readZip(buf) {
  let end = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { end = i; break; }
  }
  if (end < 0) throw new Error('not a valid .zip file');
  const total = buf.readUInt16LE(end + 10);
  let p = buf.readUInt32LE(end + 16);
  const files = {};
  for (let n = 0; n < total; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('damaged .zip directory');
    const method = buf.readUInt16LE(p + 10);
    const compSize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localOff = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nameLen).toString('utf8');
    const start = localOff + 30 + buf.readUInt16LE(localOff + 26) + buf.readUInt16LE(localOff + 28);
    const data = buf.slice(start, start + compSize);
    if (method === 0) files[name] = data;
    else if (method === 8) files[name] = zlib.inflateRawSync(data);
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

// ─── Writing .docx ─────────────────────────────────────────────────────

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

const styles = locale => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles ${NS}>
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="${locale}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="160" w:after="60"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>
<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="0563C1"/><w:u w:val="single"/></w:rPr></w:style>
</w:styles>`;

/** Turns simple markdown (the templates' kind) into a .docx. locale: e.g. 'en-US'. */
function markdownToDocx(md, locale) {
  const rels = [];
  const relOfLink = url => {
    let i = rels.indexOf(url);
    if (i === -1) { rels.push(url); i = rels.length - 1; }
    return 'rIdL' + (i + 1);
  };

  const runs = (markdown, allBold) => {
    const r = parseInline(markdown);
    const cuts = new Set([0, r.text.length]);
    r.bold.forEach(([a, b]) => { cuts.add(a); cuts.add(b + 1); });
    r.links.forEach(([a, b]) => { cuts.add(a); cuts.add(b + 1); });
    const order = [...cuts].filter(x => x <= r.text.length).sort((a, b) => a - b);
    let xml = '';
    for (let k = 0; k < order.length - 1; k++) {
      const a = order[k];
      const b = order[k + 1];
      if (a === b) continue;
      const piece = r.text.slice(a, b);
      const bold = r.bold.some(([x, y]) => a >= x && a <= y);
      const link = r.links.find(([x, y]) => a >= x && a <= y);
      const rPr = (link ? '<w:rStyle w:val="Hyperlink"/>' : '') + (bold || allBold ? '<w:b/>' : '');
      const run = `<w:r>${rPr ? '<w:rPr>' + rPr + '</w:rPr>' : ''}<w:t xml:space="preserve">${esc(piece)}</w:t></w:r>`;
      xml += link ? `<w:hyperlink r:id="${relOfLink(link[2])}">${run}</w:hyperlink>` : run;
    }
    return xml;
  };

  const para = (content, pPr) => `<w:p>${pPr ? '<w:pPr>' + pPr + '</w:pPr>' : ''}${content}</w:p>`;

  let body = '';
  let number = 0;
  markdownToBlocks(md).forEach(b => {
    if (b.type !== 'oli') number = 0;
    if (/^h[123]$/.test(b.type)) {
      body += para(runs(b.text), `<w:pStyle w:val="Heading${b.type[1]}"/>`);
    } else if (b.type === 'p') {
      body += para(runs(b.text));
    } else if (b.type === 'li' || b.type === 'oli') {
      const mark = b.type === 'li' ? '•' : (++number) + '.';
      const indent = 360 * ((b.level || 0) + 1);
      body += para(`<w:r><w:t xml:space="preserve">${mark}\t</w:t></w:r>` + runs(b.text),
        `<w:tabs><w:tab w:val="left" w:pos="${indent}"/></w:tabs><w:ind w:left="${indent}" w:hanging="360"/>`);
    } else if (b.type === 'code') {
      b.lines.forEach(l => {
        body += para(`<w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/></w:rPr><w:t xml:space="preserve">${esc(l || ' ')}</w:t></w:r>`);
      });
    } else if (b.type === 'table') {
      const border = t => `<w:${t} w:val="single" w:sz="4" w:space="0" w:color="999999"/>`;
      let tbl = `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(border).join('')}</w:tblBorders></w:tblPr>`;
      b.rows.forEach((row, i) => {
        tbl += '<w:tr>' + row.map(c => `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr>${para(runs(c, i === 0))}</w:tc>`).join('') + '</w:tr>';
      });
      body += tbl + '</w:tbl>' + para('');
    } else if (b.type === 'hr') {
      body += para('', '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="999999"/></w:pBdr>');
    }
  });

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document ${NS}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`;

  const relsDoc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${rels.map((u, i) => `<Relationship Id="rIdL${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${esc(u)}" TargetMode="External"/>`).join('')}</Relationships>`;

  return buildZip([
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: 'word/document.xml', data: documentXml },
    { name: 'word/styles.xml', data: styles(locale || 'en-US') },
    { name: 'word/_rels/document.xml.rels', data: relsDoc },
  ]);
}

// ─── Reading .docx ───────────────────────────────────────────────────────

function unescape(s) {
  return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}

/** Returns { text, links } of a .docx: one paragraph per line, and the external links. */
function readDocx(buf) {
  const zip = readZip(buf);
  const doc = zip['word/document.xml'];
  if (!doc) throw new Error('the .docx has no word/document.xml');
  const xml = doc.toString('utf8');

  const paragraphs = xml.match(/<w:p[ >][\s\S]*?<\/w:p>|<w:p\/>/g) || [];
  const text = paragraphs.map(p => {
    let t = '';
    const re = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\/>|<w:br\/>/g;
    let m;
    while ((m = re.exec(p))) {
      if (m[1] !== undefined) t += unescape(m[1]);
      else t += m[0] === '<w:tab/>' ? '\t' : '\n';
    }
    return t;
  }).join('\n');

  const links = [];
  const relsXml = zip['word/_rels/document.xml.rels'];
  if (relsXml) {
    const used = new Set((xml.match(/r:id="[^"]+"/g) || []).map(s => s.slice(6, -1)));
    const re = /<Relationship\s[^>]*>/g;
    let m;
    while ((m = re.exec(relsXml.toString('utf8')))) {
      const tag = m[0];
      if (!/TargetMode="External"/.test(tag) || !/\/hyperlink"/.test(tag)) continue;
      const id = (tag.match(/Id="([^"]+)"/) || [])[1];
      const target = unescape((tag.match(/Target="([^"]+)"/) || [])[1] || '');
      if (target && used.has(id) && links.indexOf(target) === -1) links.push(target);
    }
  }
  return { text, links };
}

module.exports = { markdownToDocx, readDocx, buildZip, readZip, crc32 };

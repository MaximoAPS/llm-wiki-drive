'use strict';
/**
 * llm-wiki-drive — lectura y escritura mínima de documentos de Word (.docx)
 *
 * Sin dependencias: arma y lee el .zip a mano con el zlib de Node. Alcanza para
 * los documentos de la wiki: títulos, párrafos, listas, tablas, negritas y links.
 */

const zlib = require('zlib');
const { markdownABloques, parsearInline } = require('../apps-script/instalar.gs');

// ─── ZIP ────────────────────────────────────────────────────────────────────

const TABLA_CRC = (() => {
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
  for (let i = 0; i < buf.length; i++) c = TABLA_CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Arma un .zip a partir de [{ nombre, datos }]. */
function armarZip(entradas) {
  const partes = [];
  const central = [];
  let offset = 0;
  entradas.forEach(({ nombre, datos }) => {
    const nombreBuf = Buffer.from(nombre, 'utf8');
    const crudo = Buffer.isBuffer(datos) ? datos : Buffer.from(datos, 'utf8');
    const comprimido = zlib.deflateRawSync(crudo);
    const crc = crc32(crudo);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x21, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comprimido.length, 18);
    local.writeUInt32LE(crudo.length, 22);
    local.writeUInt16LE(nombreBuf.length, 26);
    local.writeUInt16LE(0, 28);
    partes.push(local, nombreBuf, comprimido);

    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(8, 10);
    cen.writeUInt16LE(0, 12);
    cen.writeUInt16LE(0x21, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(comprimido.length, 20);
    cen.writeUInt32LE(crudo.length, 24);
    cen.writeUInt16LE(nombreBuf.length, 28);
    cen.writeUInt32LE(offset, 42);
    central.push(cen, nombreBuf);

    offset += local.length + nombreBuf.length + comprimido.length;
  });
  const centralBuf = Buffer.concat(central);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(entradas.length, 8);
  fin.writeUInt16LE(entradas.length, 10);
  fin.writeUInt32LE(centralBuf.length, 12);
  fin.writeUInt32LE(offset, 16);
  return Buffer.concat([...partes, centralBuf, fin]);
}

/** Lee un .zip y devuelve { nombre: Buffer }. */
function leerZip(buf) {
  let fin = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { fin = i; break; }
  }
  if (fin < 0) throw new Error('no es un archivo .zip válido');
  const total = buf.readUInt16LE(fin + 10);
  let p = buf.readUInt32LE(fin + 16);
  const archivos = {};
  for (let n = 0; n < total; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('directorio del .zip dañado');
    const metodo = buf.readUInt16LE(p + 10);
    const tamComp = buf.readUInt32LE(p + 20);
    const largoNombre = buf.readUInt16LE(p + 28);
    const largoExtra = buf.readUInt16LE(p + 30);
    const largoComentario = buf.readUInt16LE(p + 32);
    const offLocal = buf.readUInt32LE(p + 42);
    const nombre = buf.slice(p + 46, p + 46 + largoNombre).toString('utf8');
    const ini = offLocal + 30 + buf.readUInt16LE(offLocal + 26) + buf.readUInt16LE(offLocal + 28);
    const datos = buf.slice(ini, ini + tamComp);
    if (metodo === 0) archivos[nombre] = datos;
    else if (metodo === 8) archivos[nombre] = zlib.inflateRawSync(datos);
    p += 46 + largoNombre + largoExtra + largoComentario;
  }
  return archivos;
}

// ─── Escritura de .docx ─────────────────────────────────────────────────────

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

const ESTILOS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles ${NS}>
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="es-AR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="160" w:after="60"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>
<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="0563C1"/><w:u w:val="single"/></w:rPr></w:style>
</w:styles>`;

/** Convierte markdown simple (el de las plantillas) en un .docx. */
function markdownADocx(md) {
  const rels = [];
  const relDeLink = url => {
    let i = rels.indexOf(url);
    if (i === -1) { rels.push(url); i = rels.length - 1; }
    return 'rIdL' + (i + 1);
  };

  const runs = (textoMd, enNegrita) => {
    const r = parsearInline(textoMd);
    const cortes = new Set([0, r.texto.length]);
    r.negritas.forEach(([a, b]) => { cortes.add(a); cortes.add(b + 1); });
    r.links.forEach(([a, b]) => { cortes.add(a); cortes.add(b + 1); });
    const orden = [...cortes].filter(x => x <= r.texto.length).sort((a, b) => a - b);
    let xml = '';
    for (let k = 0; k < orden.length - 1; k++) {
      const a = orden[k];
      const b = orden[k + 1];
      if (a === b) continue;
      const trozo = r.texto.slice(a, b);
      const negrita = r.negritas.some(([x, y]) => a >= x && a <= y);
      const link = r.links.find(([x, y]) => a >= x && a <= y);
      const rPr = (link ? '<w:rStyle w:val="Hyperlink"/>' : '') + (negrita || enNegrita ? '<w:b/>' : '');
      const run = `<w:r>${rPr ? '<w:rPr>' + rPr + '</w:rPr>' : ''}<w:t xml:space="preserve">${esc(trozo)}</w:t></w:r>`;
      xml += link ? `<w:hyperlink r:id="${relDeLink(link[2])}">${run}</w:hyperlink>` : run;
    }
    return xml;
  };

  const parrafo = (contenido, pPr) => `<w:p>${pPr ? '<w:pPr>' + pPr + '</w:pPr>' : ''}${contenido}</w:p>`;

  let cuerpo = '';
  let numero = 0;
  markdownABloques(md).forEach(b => {
    if (b.tipo !== 'oli') numero = 0;
    if (/^h[123]$/.test(b.tipo)) {
      cuerpo += parrafo(runs(b.texto), `<w:pStyle w:val="Heading${b.tipo[1]}"/>`);
    } else if (b.tipo === 'p') {
      cuerpo += parrafo(runs(b.texto));
    } else if (b.tipo === 'li' || b.tipo === 'oli') {
      const marca = b.tipo === 'li' ? '•' : (++numero) + '.';
      const sangria = 360 * ((b.nivel || 0) + 1);
      cuerpo += parrafo(`<w:r><w:t xml:space="preserve">${marca}\t</w:t></w:r>` + runs(b.texto),
        `<w:tabs><w:tab w:val="left" w:pos="${sangria}"/></w:tabs><w:ind w:left="${sangria}" w:hanging="360"/>`);
    } else if (b.tipo === 'codigo') {
      b.lineas.forEach(l => {
        cuerpo += parrafo(`<w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/></w:rPr><w:t xml:space="preserve">${esc(l || ' ')}</w:t></w:r>`);
      });
    } else if (b.tipo === 'tabla') {
      const borde = t => `<w:${t} w:val="single" w:sz="4" w:space="0" w:color="999999"/>`;
      let tbl = `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(borde).join('')}</w:tblBorders></w:tblPr>`;
      b.filas.forEach((fila, i) => {
        tbl += '<w:tr>' + fila.map(c => `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr>${parrafo(runs(c, i === 0))}</w:tc>`).join('') + '</w:tr>';
      });
      cuerpo += tbl + '</w:tbl>' + parrafo('');
    } else if (b.tipo === 'hr') {
      cuerpo += parrafo('', '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="999999"/></w:pBdr>');
    }
  });

  const documento = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document ${NS}><w:body>${cuerpo}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`;

  const relsDoc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdEstilos" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${rels.map((u, i) => `<Relationship Id="rIdL${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${esc(u)}" TargetMode="External"/>`).join('')}</Relationships>`;

  return armarZip([
    { nombre: '[Content_Types].xml', datos: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
    { nombre: '_rels/.rels', datos: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { nombre: 'word/document.xml', datos: documento },
    { nombre: 'word/styles.xml', datos: ESTILOS },
    { nombre: 'word/_rels/document.xml.rels', datos: relsDoc },
  ]);
}

// ─── Lectura de .docx ───────────────────────────────────────────────────────

function desescapar(s) {
  return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}

/** Devuelve { texto, links } de un .docx: un párrafo por línea y los links externos. */
function leerDocx(buf) {
  const zip = leerZip(buf);
  const doc = zip['word/document.xml'];
  if (!doc) throw new Error('el .docx no tiene word/document.xml');
  const xml = doc.toString('utf8');

  const parrafos = xml.match(/<w:p[ >][\s\S]*?<\/w:p>|<w:p\/>/g) || [];
  const texto = parrafos.map(p => {
    let t = '';
    const re = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\/>|<w:br\/>/g;
    let m;
    while ((m = re.exec(p))) {
      if (m[1] !== undefined) t += desescapar(m[1]);
      else t += m[0] === '<w:tab/>' ? '\t' : '\n';
    }
    return t;
  }).join('\n');

  const links = [];
  const relsXml = zip['word/_rels/document.xml.rels'];
  if (relsXml) {
    const usados = new Set((xml.match(/r:id="[^"]+"/g) || []).map(s => s.slice(6, -1)));
    const re = /<Relationship\s[^>]*>/g;
    let m;
    while ((m = re.exec(relsXml.toString('utf8')))) {
      const tag = m[0];
      if (!/TargetMode="External"/.test(tag) || !/\/hyperlink"/.test(tag)) continue;
      const id = (tag.match(/Id="([^"]+)"/) || [])[1];
      const destino = desescapar((tag.match(/Target="([^"]+)"/) || [])[1] || '');
      if (destino && usados.has(id) && links.indexOf(destino) === -1) links.push(destino);
    }
  }
  return { texto, links };
}

module.exports = { markdownADocx, leerDocx, armarZip, leerZip, crc32 };

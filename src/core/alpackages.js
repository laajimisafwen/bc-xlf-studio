'use strict';
/**
 * Reads Microsoft symbol packages (.alpackages/Microsoft_*.app) and extracts the
 * official translations (Translations/*.xlf). A BC .app = NAVX header + ZIP.
 * Zero dependency: minimal ZIP central-directory reader + zlib inflate.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { decodeXml } = require('./text');

function zipEntries(buf) {
  const start = buf.indexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  if (start < 0) return [];
  const z = buf.subarray(start);
  let eocd = -1;
  for (let i = z.length - 22; i >= 0 && i > z.length - 66000; i--) {
    if (z.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return [];
  const count = z.readUInt16LE(eocd + 10);
  let p = z.readUInt32LE(eocd + 16);
  const out = [];
  for (let i = 0; i < count && p + 46 <= z.length && z.readUInt32LE(p) === 0x02014b50; i++) {
    const method = z.readUInt16LE(p + 10);
    const csize = z.readUInt32LE(p + 20);
    const nlen = z.readUInt16LE(p + 28);
    const xlen = z.readUInt16LE(p + 30);
    const clen = z.readUInt16LE(p + 32);
    const lho = z.readUInt32LE(p + 42);
    const name = z.subarray(p + 46, p + 46 + nlen).toString('utf8');
    out.push({
      name,
      read() {
        if (z.readUInt32LE(lho) !== 0x04034b50) return null;
        const ln = z.readUInt16LE(lho + 26);
        const lx = z.readUInt16LE(lho + 28);
        const data = z.subarray(lho + 30 + ln + lx, lho + 30 + ln + lx + csize);
        return method === 8 ? zlib.inflateRawSync(data) : data;
      },
    });
    p += 46 + nlen + xlen + clen;
  }
  return out;
}

/** Fast pair extraction (source/target) from an official XLF. */
function pairsFromXlf(xml) {
  const lang = (xml.match(/target-language="([^"]+)"/) || xml.match(/trgLang="([^"]+)"/) || [])[1] || '';
  const pairs = [];
  const re = /<source[^>]*>([\s\S]*?)<\/source>\s*<target[^>]*>([\s\S]*?)<\/target>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    if (/<\w/.test(m[1]) || /<\w/.test(m[2])) continue;
    const s = decodeXml(m[1]).trim();
    const t = decodeXml(m[2]).trim();
    if (s && t && !/^\[NAB:/i.test(t)) pairs.push([s, t]);
  }
  return { lang, pairs };
}

/** All .alpackages folders of the workspace (+ extra folders from settings). */
function findAppFiles(folders, onlyMicrosoft = true) {
  const files = [];
  for (const root of folders) {
    const candidates = [path.join(root, '.alpackages'), root];
    for (const dir of candidates) {
      if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) continue;
      for (const f of fs.readdirSync(dir)) {
        if (!/\.app$/i.test(f)) continue;
        if (onlyMicrosoft && !/^Microsoft_/i.test(f)) continue;
        files.push(path.join(dir, f));
      }
    }
  }
  return [...new Set(files)];
}

/**
 * Official pairs for one language from the given .app files.
 * @returns {{file:string, xlf:string, pairs:[string,string][]}[]}
 */
function extractOfficial(appFiles, lang) {
  const want = String(lang).toLowerCase();
  const results = [];
  for (const file of appFiles) {
    let entries;
    try { entries = zipEntries(fs.readFileSync(file)); } catch { continue; }
    for (const e of entries) {
      if (!/^Translations\/.+\.xlf$/i.test(e.name)) continue;
      // Cheap filename filter first: "Base Application.fr-FR.xlf"
      const fnLang = (e.name.match(/\.([a-z]{2,3}-[A-Za-z]{2,4})\.xlf$/i) || [])[1];
      if (fnLang && fnLang.toLowerCase() !== want) continue;
      let buf;
      try { buf = e.read(); } catch { continue; }
      if (!buf) continue;
      const { lang: l, pairs } = pairsFromXlf(buf.toString('utf8'));
      if (l.toLowerCase() !== want || !pairs.length) continue;
      results.push({ file: path.basename(file), xlf: e.name.split('/').pop(), pairs });
    }
  }
  return results;
}

module.exports = { zipEntries, pairsFromXlf, findAppFiles, extractOfficial };

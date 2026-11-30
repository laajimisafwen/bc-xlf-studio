'use strict';
/**
 * Fast, dependency-free XLIFF 1.2 / 2.0 reader & in-place writer tuned for files
 * produced by the AL compiler (*.g.xlf). Writing patches the original text so the
 * diff stays minimal (formatting, notes and attributes are preserved).
 */
const { decodeXml, escapeXml } = require('./text');

function versionOf(xml) {
  return /<xliff[^>]*version=["']2\.0["']/.test(xml) ? '2.0' : '1.2';
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name.replace(/[-:]/g, (c) => '\\' + c)}="([^"]*)"`));
  return m ? decodeXml(m[1]) : undefined;
}

/** Inner text of an element without inline tags (<g>, <x/>…), entities decoded. */
function innerText(raw) {
  if (raw == null) return '';
  return decodeXml(String(raw).replace(/<[^>]+>/g, ''));
}

function parse(xml) {
  const version = versionOf(xml);
  const head = xml.slice(0, 4000);
  let sourceLanguage; let targetLanguage; let original;
  if (version === '1.2') {
    const f = head.match(/<file\b[^>]*>/);
    sourceLanguage = f ? attr(f[0], 'source-language') : undefined;
    targetLanguage = f ? attr(f[0], 'target-language') : undefined;
    original = f ? attr(f[0], 'original') : undefined;
  } else {
    const x = head.match(/<xliff\b[^>]*>/);
    sourceLanguage = x ? attr(x[0], 'srcLang') : undefined;
    targetLanguage = x ? attr(x[0], 'trgLang') : undefined;
    const f = head.match(/<file\b[^>]*>/);
    original = f ? attr(f[0], 'original') || attr(f[0], 'id') : undefined;
  }
  const units = [];
  const re = version === '1.2'
    ? /<trans-unit\b([^>]*)>([\s\S]*?)<\/trans-unit>/g
    : /<unit\b([^>]*)>([\s\S]*?)<\/unit>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const open = ' ' + m[1];
    const body = m[2];
    const id = attr(open, 'id') || '';
    const src = body.match(/<source(?:\s[^>]*)?>([\s\S]*?)<\/source>/);
    const tgtFull = body.match(/<target(\s[^>]*)?>([\s\S]*?)<\/target>/);
    const tgtEmpty = !tgtFull && /<target(?:\s[^>]*)?\/>/.test(body);
    const state = tgtFull ? (attr(tgtFull[1] || '', 'state') || '') : '';
    const notes = [];
    const noteRe = /<note\b([^>]*)>([\s\S]*?)<\/note>/g;
    let n;
    while ((n = noteRe.exec(body)) !== null) {
      notes.push({ from: attr(' ' + n[1], 'from') || attr(' ' + n[1], 'category') || '', text: innerText(n[2]) });
    }
    const maxw = attr(open, 'maxwidth');
    units.push({
      id,
      source: src ? innerText(src[1]) : '',
      target: tgtFull ? innerText(tgtFull[2]) : '',
      hasTarget: !!tgtFull || tgtEmpty,
      state,
      translate: (attr(open, 'translate') || 'yes') !== 'no',
      maxLength: maxw && /^\d+$/.test(maxw) ? parseInt(maxw, 10) : undefined,
      notes,
    });
  }
  return { version, sourceLanguage: sourceLanguage || 'en-US', targetLanguage: targetLanguage || '', original: original || '', units };
}

function setTargetLanguage(xml, version, lang) {
  if (version === '1.2') {
    if (/<file\b[^>]*target-language="/.test(xml)) return xml.replace(/(<file\b[^>]*target-language=")[^"]*(")/, `$1${lang}$2`);
    return xml.replace(/(<file\b[^>]*source-language="[^"]*")/, `$1 target-language="${lang}"`);
  }
  if (/<xliff\b[^>]*trgLang="/.test(xml)) return xml.replace(/(<xliff\b[^>]*trgLang=")[^"]*(")/, `$1${lang}$2`);
  return xml.replace(/(<xliff\b[^>]*srcLang="[^"]*")/, `$1 trgLang="${lang}"`);
}

/**
 * Patch targets (and optionally sources) in place.
 * @param {Map<string,{target:string,state?:string}>} updates
 * @param {Map<string,string>} [sourceEdits]
 */
function applyTranslations(xml, lang, updates, sourceEdits) {
  const version = versionOf(xml);
  let out = setTargetLanguage(xml, version, lang);
  const re = version === '1.2'
    ? /(<trans-unit\b[^>]*\bid="([^"]+)"[^>]*>)([\s\S]*?)(<\/trans-unit>)/g
    : /(<unit\b[^>]*\bid="([^"]+)"[^>]*>)([\s\S]*?)(<\/unit>)/g;
  out = out.replace(re, (all, open, rawId, body, close) => {
    const id = decodeXml(rawId);
    const up = updates.get(id);
    const se = sourceEdits && sourceEdits.get(id);
    if (up === undefined && se === undefined) return all;
    let b = body;
    if (se !== undefined) b = b.replace(/<source(\s[^>]*)?>[\s\S]*?<\/source>/, (_, a) => `<source${a || ''}>${escapeXml(se)}</source>`);
    if (up !== undefined) {
      const state = up.state || (up.target ? 'translated' : 'needs-translation');
      const tag = `<target state="${state}">${escapeXml(up.target)}</target>`;
      if (/<target[\s>/]/.test(b)) {
        b = b.replace(/<target(?:\s[^>]*)?>[\s\S]*?<\/target>|<target(?:\s[^>]*)?\/>/, tag);
      } else {
        const indent = (b.match(/\n([ \t]*)<source/) || [])[1] || '          ';
        b = b.replace(/(<\/source>)/, `$1\n${indent}${tag}`);
      }
    }
    return open + b + close;
  });
  return out;
}

/** Target file skeleton from the generated source (all targets cleared). */
function skeletonFromSource(sourceXml, lang) {
  const version = versionOf(sourceXml);
  let x = setTargetLanguage(sourceXml, version, lang);
  x = x.replace(/\r?\n[ \t]*(?:<target(?:\s[^>]*)?>[\s\S]*?<\/target>|<target(?:\s[^>]*)?\/>)/g, '')
    .replace(/<target(?:\s[^>]*)?>[\s\S]*?<\/target>|<target(?:\s[^>]*)?\/>/g, '');
  return x;
}

/**
 * Rebuild a target file following the source order (new units added, removed
 * units dropped) while keeping existing translations — like NAB "Synchronize".
 */
function synchronize(sourceXml, targetXml, lang) {
  const existing = targetXml ? parse(targetXml).units : [];
  const keep = new Map();
  for (const u of existing) if (u.target) keep.set(u.id, { target: u.target, state: u.state || 'translated', source: u.source });
  const skel = skeletonFromSource(sourceXml, lang);
  const updates = new Map();
  for (const u of parse(sourceXml).units) {
    const k = keep.get(u.id);
    if (!k) continue;
    // Source text changed since last translation → keep text but flag for review.
    const state = k.source && k.source !== u.source ? 'needs-review-translation' : k.state;
    updates.set(u.id, { target: k.target, state });
  }
  return applyTranslations(skel, lang, updates);
}

module.exports = { parse, versionOf, applyTranslations, skeletonFromSource, synchronize, setTargetLanguage };

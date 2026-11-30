'use strict';
/**
 * Text helpers for Business Central captions:
 * accelerators (&), placeholders (%1, #1, {0}), XML entities, validation.
 * Pure functions — no VS Code dependency (unit-testable with plain node).
 */

const AMP = '[AMP]';

/** Count single "&" accelerators (a literal "&&" is not an accelerator). */
function countAccelerators(s) {
  return ((s || '').replace(/&&/g, '').match(/&/g) || []).length;
}

/** Replace accelerators by a marker the models keep reliably. "&&" stays literal. */
function protectAccelerators(s) {
  return String(s || '').replace(/&&/g, '\u0001').replace(/&/g, AMP).replace(/\u0001/g, '&&');
}

/** Restore the marker; never swallow the following space. */
function restoreAccelerators(s) {
  return String(s || '').replace(/\[\s*AMP\s*\]/gi, '&');
}

/** Remove accelerators to compare/look up terms ("&Post" -> "Post"). */
function stripAccelerators(s) {
  return String(s || '').replace(/&&/g, '\u0001').replace(/&/g, '').replace(/\u0001/g, '&&');
}

/**
 * Guarantee the target has the same number of accelerators as the source,
 * each glued to a letter ("Obtenir le &prix").
 */
function fixAccelerator(source, target) {
  if (!target) return target;
  let t = String(target).replace(/&amp;/gi, '&');
  t = restoreAccelerators(t);
  const want = countAccelerators(source);
  let have = countAccelerators(t);
  if (want === 0) {
    if (have > 0) t = t.replace(/(?<!&)&(?!&)(?=\S)/g, '');
    return t;
  }
  if (have > want) {
    let seen = 0;
    t = t.replace(/(?<!&)&(?!&)/g, (m) => (++seen <= want ? m : ''));
    have = want;
  }
  if (have < want) {
    const m = t.match(/[A-Za-zÀ-ÿĀ-ɏͰ-ϿЀ-ӿ]/);
    if (m) t = t.slice(0, m.index) + '&' + t.slice(m.index);
  }
  t = t.replace(/(?<!&)&(?!&)\s+(?=\S)/g, '&');
  return t;
}

const NAMED_ENTITIES = {
  lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', euro: '€', pound: '£', yen: '¥',
  copy: '©', reg: '®', trade: '™', deg: '°', middot: '·', laquo: '«', raquo: '»',
  mdash: '—', ndash: '–', hellip: '…', acute: '´',
};

/** Decode XML/HTML entities and strip any inline/structural XLIFF tags the model may echo. */
function sanitize(text) {
  if (text == null || typeof text !== 'string') return text;
  let s = text.replace(/&amp;/g, '\u0000');
  s = s.replace(/&([a-z]+);/gi, (m, n) => (NAMED_ENTITIES[n.toLowerCase()] !== undefined ? NAMED_ENTITIES[n.toLowerCase()] : m));
  s = s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
  s = s.replace(/&#(\d+);/g, (m, d) => { const c = parseInt(d, 10); return c > 0 && c < 0x10ffff ? String.fromCodePoint(c) : m; });
  s = s.replace(/\u0000/g, '&');
  s = s.replace(/<\/?(?:g|x|ph|it|mrk|sub|bpt|ept|bx|ex|source|target|trans-unit|unit|segment|xliff|file|body|group)(?:\s[^>]*)?\/?>/gi, '');
  return s.replace(/ {2,}/g, ' ').trim();
}

function escapeXml(s) {
  return s == null ? '' : String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function decodeXml(s) {
  return String(s || '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}

/** %1, #1, {0}, \n and a few BC field-token styles. */
function extractPlaceholders(text) {
  if (!text) return [];
  return [...String(text).matchAll(/%\d+|#\d+|\{\d+\}|\\n/g)].map((m) => m[0]).sort();
}

function normalize(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

/** Same value, same count, same order (order may change in some languages → warning only). */
function samePlaceholders(src, tgt) {
  const a = extractPlaceholders(src);
  const b = extractPlaceholders(tgt);
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

/**
 * Validate one translation in its BC context.
 * @returns {{type:'error'|'warning', code:string, msg:string}[]}
 */
function validate(source, target, ctx = {}, lang = '') {
  const issues = [];
  const src = source || '';
  const tgt = target || '';
  if (!tgt.trim()) {
    if (src.trim()) issues.push({ type: 'error', code: 'missing', msg: 'Missing translation' });
    return issues;
  }
  const sp = extractPlaceholders(src);
  const tp = extractPlaceholders(tgt);
  for (const p of new Set(sp)) {
    const need = sp.filter((x) => x === p).length;
    const got = tp.filter((x) => x === p).length;
    if (got < need) issues.push({ type: 'error', code: 'placeholder', msg: `Missing placeholder ${p}` });
  }
  for (const p of new Set(tp)) if (!sp.includes(p)) issues.push({ type: 'error', code: 'placeholder', msg: `Extra placeholder ${p}` });
  if (countAccelerators(src) !== countAccelerators(tgt)) {
    issues.push({ type: 'warning', code: 'accelerator', msg: `Accelerator mismatch: source ${countAccelerators(src)} '&', target ${countAccelerators(tgt)}` });
  }
  if (/&amp;|&lt;|&gt;|&quot;|&apos;|\[AMP\]/i.test(tgt)) {
    issues.push({ type: 'error', code: 'entity', msg: 'Raw XML entity or [AMP] marker in target' });
  }
  if (ctx.property === 'OptionCaption') {
    const n = (src.match(/,/g) || []).length;
    const m = (tgt.match(/,/g) || []).length;
    if (n !== m) issues.push({ type: 'error', code: 'options', msg: `OptionCaption must keep ${n + 1} comma-separated values (has ${m + 1})` });
  }
  if (ctx.property === 'Caption' && tgt.length > 80) {
    issues.push({ type: 'warning', code: 'length', msg: `Caption is long (${tgt.length} chars)` });
  }
  if (ctx.maxLength && tgt.length > ctx.maxLength) {
    issues.push({ type: 'error', code: 'maxlength', msg: `Exceeds MaxLength ${ctx.maxLength} (${tgt.length})` });
  }
  if (src.length > 5) {
    const ratio = tgt.length / src.length;
    if (ratio > 3.5) issues.push({ type: 'warning', code: 'ratio', msg: `Target unusually long (${ratio.toFixed(1)}x)` });
    if (ratio < 0.2) issues.push({ type: 'warning', code: 'ratio', msg: `Target unusually short (${ratio.toFixed(1)}x)` });
  }
  if (/\s$/.test(src) !== /\s$/.test(tgt)) issues.push({ type: 'warning', code: 'space', msg: 'Trailing space differs from source' });
  if (/^\s/.test(src) !== /^\s/.test(tgt)) issues.push({ type: 'warning', code: 'space', msg: 'Leading space differs from source' });
  if (src === tgt && lang && !lang.toLowerCase().startsWith('en') && src.length > 6 && /\s/.test(src)) {
    issues.push({ type: 'warning', code: 'identical', msg: 'Target identical to source — maybe untranslated' });
  }
  return issues;
}

/** Markers left by NAB AL Tool / XLIFF Sync meaning "still to translate". */
function isPendingMarker(t) {
  if (t == null) return true;
  const s = String(t).trim();
  return s === '' || /^\[NAB:/i.test(s) || s === '[NOT TRANSLATED]' || s === '[EMPTY]';
}

module.exports = {
  AMP, countAccelerators, protectAccelerators, restoreAccelerators, stripAccelerators,
  fixAccelerator, sanitize, escapeXml, decodeXml, extractPlaceholders, samePlaceholders,
  normalize, validate, isPendingMarker,
};

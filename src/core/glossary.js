'use strict';
/**
 * Glossary = built-in BC terms + project glossary (bcxlf-glossary.json).
 * Project file formats accepted:
 *   { "Vendor": "Fournisseur" }                       (applies to every language)
 *   { "fr-FR": { "Vendor": "Fournisseur" }, "de-DE": { "Vendor": "Kreditor" } }
 */
const BUILTIN = require('./glossaryData');
const { normalize, stripAccelerators } = require('./text');

function builtinFor(lang) {
  const k = String(lang || '').slice(0, 2).toLowerCase();
  const map = new Map();
  for (const g of BUILTIN) if (g[k]) map.set(g.en.toLowerCase(), { en: g.en, tl: g[k], origin: 'builtin' });
  return map;
}

function projectFor(json, lang) {
  const map = new Map();
  if (!json || typeof json !== 'object') return map;
  const scoped = json[lang] || json[String(lang).toLowerCase()] || json[String(lang).slice(0, 2)];
  const flat = Object.entries(json).filter(([, v]) => typeof v === 'string');
  const entries = scoped && typeof scoped === 'object' ? [...flat, ...Object.entries(scoped)] : flat;
  for (const [en, tl] of entries) if (typeof tl === 'string' && en.trim()) map.set(en.toLowerCase().trim(), { en, tl, origin: 'project' });
  return map;
}

class Glossary {
  constructor(lang, projectJson) {
    this.lang = lang;
    this.map = builtinFor(lang);
    for (const [k, v] of projectFor(projectJson, lang)) this.map.set(k, v); // project wins
    for (const [k, v] of this.map) {
      v.re = new RegExp('(^|[^\\p{L}])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}])', 'u');
    }
  }

  /** Whole-string match ("&New" → "&Nouveau" handled by caller via fixAccelerator). */
  exact(source) {
    return this.map.get(stripAccelerators(normalize(source)).toLowerCase()) || null;
  }

  /** Terms contained in a text, whole-word, longest first. */
  matches(text, limit = 12) {
    const lower = stripAccelerators(String(text || '')).toLowerCase();
    const res = [];
    for (const v of this.map.values()) if (v.re.test(lower)) res.push(v);
    return res.sort((a, b) => b.en.length - a.en.length).slice(0, limit);
  }
}

module.exports = { Glossary, BUILTIN };

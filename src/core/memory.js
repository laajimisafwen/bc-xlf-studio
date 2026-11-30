'use strict';
/**
 * Translation Memory that learns.
 *
 *  - Persistent (VS Code global storage, one JSON file per language) — survives restarts.
 *  - Origins with priorities: user corrections > project > official Microsoft > AI.
 *  - Fuzzy retrieval (IDF-weighted token overlap) → few-shot examples for the model.
 *  - Terminology dictionary learnt from short official/validated pairs → mandatory
 *    BC keywords for ANY language that ships in .alpackages.
 *  - Team learning: user corrections are mirrored to <workspace>/.bcxlf/memory.<lang>.json
 *    (commit it, your colleagues' extension learns the same corrections).
 */
const fs = require('fs');
const path = require('path');
const { normalize, stripAccelerators, extractPlaceholders } = require('./text');

const REUSE_PRIORITY = { user: 4, project: 3, ms: 2, ai: 1 };
const TERM_PRIORITY = { user: 4, ms: 3, project: 2, ai: 0 };
const RETRIEVAL_BOOST = { user: 1.15, project: 1.05, ms: 1, ai: 0.85 };
const STOP = new Set(('a an the of to in on at for by with from and or not is are be been was were it this that these those ' +
  'as if then than do does did can could should would will shall may might must you your we our they their he she').split(' '));

function tokens(s) {
  return (stripAccelerators(s).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter((t) => t.length > 1 || /\d/.test(t));
}

function termKey(s) {
  return stripAccelerators(normalize(s)).toLowerCase();
}

class LanguageMemory {
  constructor(lang, file) {
    this.lang = lang;
    this.file = file;
    /** @type {Map<string,{s:string,t:string,o:string,c:number,ts:number}>} */
    this.entries = new Map();
    this._index = null; // token -> Set<key>
    this._terms = null; // termKey -> Map<target, score>
    this.dirty = false;
  }

  load() {
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      for (const [s, t, o, c, ts] of raw.entries || []) this.entries.set(normalize(s), { s, t, o, c: c || 1, ts: ts || 0 });
    } catch { /* first run */ }
    return this;
  }

  save() {
    if (!this.dirty) return;
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const entries = [...this.entries.values()].map((e) => [e.s, e.t, e.o, e.c, e.ts]);
    fs.writeFileSync(this.file, JSON.stringify({ v: 1, lang: this.lang, entries }));
    this.dirty = false;
  }

  get size() { return this.entries.size; }

  countByOrigin() {
    const c = { user: 0, project: 0, ms: 0, ai: 0 };
    for (const e of this.entries.values()) c[e.o] = (c[e.o] || 0) + 1;
    return c;
  }

  /** Store a pair; higher-priority origins are never overwritten by lower ones. */
  put(source, target, origin = 'ai') {
    const s = String(source || '');
    const t = String(target || '');
    if (!s.trim() || !t.trim()) return false;
    const key = normalize(s);
    const cur = this.entries.get(key);
    if (cur) {
      if (cur.t === t) { cur.c++; if (REUSE_PRIORITY[origin] > REUSE_PRIORITY[cur.o]) cur.o = origin; this.dirty = true; return true; }
      if (origin !== 'user' && REUSE_PRIORITY[cur.o] > REUSE_PRIORITY[origin]) return false;
    }
    this.entries.set(key, { s, t, o: origin, c: cur && cur.t === t ? cur.c + 1 : 1, ts: Date.now() });
    this.dirty = true;
    this._invalidate(key, s);
    return true;
  }

  bulkPut(pairs, origin) {
    let n = 0;
    const lazy = this._index === null && this._terms === null;
    for (const [s, t] of pairs) if (this.put(s, t, origin)) n++;
    if (!lazy) { this._index = null; this._terms = null; }
    return n;
  }

  _invalidate(key, s) {
    if (this._index) for (const tok of tokens(s)) { if (!this._index.has(tok)) this._index.set(tok, new Set()); this._index.get(tok).add(key); }
    this._terms = null;
  }

  /** Exact match (also tolerant to accelerators: "&Post" ↔ "Post"). */
  exact(source) {
    const e = this.entries.get(normalize(source));
    if (e) return e;
    const plain = stripAccelerators(source);
    if (plain !== source) return this.entries.get(normalize(plain)) || null;
    return null;
  }

  _buildIndex() {
    this._index = new Map();
    for (const [key, e] of this.entries) {
      for (const tok of new Set(tokens(e.s))) {
        let set = this._index.get(tok);
        if (!set) { set = new Set(); this._index.set(tok, set); }
        set.add(key);
      }
    }
  }

  /**
   * Most similar validated pairs (few-shot examples).
   * @returns {{s:string,t:string,o:string,score:number}[]}
   */
  similar(source, k = 4, minScore = 0.34) {
    if (!this.entries.size) return [];
    if (!this._index) this._buildIndex();
    const q = [...new Set(tokens(source))];
    if (!q.length) return [];
    const N = this.entries.size;
    const idf = (tok) => { const df = this._index.get(tok)?.size || 0; return df ? Math.log(1 + N / df) : 0; };
    const qW = new Map(q.map((t) => [t, idf(t)]));
    const qNorm = Math.sqrt([...qW.values()].reduce((a, b) => a + b * b, 0)) || 1;
    const scores = new Map();
    // Rare tokens first; skip ultra-common ones when we already have candidates.
    const ordered = q.slice().sort((a, b) => (this._index.get(a)?.size || 0) - (this._index.get(b)?.size || 0));
    for (const tok of ordered) {
      const post = this._index.get(tok);
      if (!post) continue;
      if (post.size > 4000 && scores.size > 50) continue;
      const w = qW.get(tok);
      for (const key of post) scores.set(key, (scores.get(key) || 0) + w * w);
    }
    const res = [];
    for (const [key, dot] of scores) {
      const e = this.entries.get(key);
      if (!e || e.o === 'ai' && e.c < 2) continue;
      const dW = tokens(e.s).reduce((a, t) => a + idf(t) ** 2, 0);
      const score = (dot / (qNorm * (Math.sqrt(dW) || 1))) * (RETRIEVAL_BOOST[e.o] || 1);
      if (score >= minScore && normalize(e.s) !== normalize(source)) res.push({ s: e.s, t: e.t, o: e.o, score });
    }
    res.sort((a, b) => b.score - a.score);
    return res.slice(0, k);
  }

  _buildTerms() {
    this._terms = new Map();
    for (const e of this.entries.values()) {
      const pr = TERM_PRIORITY[e.o] || 0;
      if (!pr) continue;
      const words = normalize(e.s).split(' ');
      if (words.length > 5 || e.t.length > 70 || extractPlaceholders(e.s).length) continue;
      const key = termKey(e.s);
      if (key.length < 2) continue;
      let m = this._terms.get(key);
      if (!m) { m = new Map(); this._terms.set(key, m); }
      const tgt = stripAccelerators(e.t);
      m.set(tgt, (m.get(tgt) || 0) + pr * 10 + Math.min(e.c, 9));
    }
  }

  /**
   * BC terminology occurring in the given source texts (longest n-grams first).
   * @returns {{en:string, tl:string[]}[]}
   */
  termsFor(texts, limit = 40) {
    if (!this._terms) this._buildTerms();
    if (!this._terms.size) return [];
    const found = new Map();
    for (const text of texts) {
      const words = normalize(stripAccelerators(text)).split(' ');
      for (let n = Math.min(5, words.length); n >= 1; n--) {
        for (let i = 0; i + n <= words.length; i++) {
          const raw = words.slice(i, i + n).join(' ');
          const variants = [raw, raw.replace(/^[("'«]+|[,;:!?)"'»]+$/g, '')];
          for (const v of variants) {
            const key = v.toLowerCase();
            if (found.has(key) || !this._terms.has(key)) continue;
            if (n === 1 && (STOP.has(key) || key.length < 3)) continue;
            const alts = [...this._terms.get(key).entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t]) => t);
            found.set(key, { en: v, tl: alts, n });
          }
        }
      }
    }
    return [...found.values()].sort((a, b) => b.n - a.n).slice(0, limit);
  }
}

class MemoryStore {
  /** @param {string} storageDir global storage  @param {string|undefined} workspaceDir */
  constructor(storageDir, workspaceDir) {
    this.dir = storageDir;
    this.workspaceDir = workspaceDir;
    /** @type {Map<string, LanguageMemory>} */
    this.langs = new Map();
    this._saveTimer = null;
  }

  static fileSafe(lang) { return String(lang).replace(/[^A-Za-z0-9-]/g, '_'); }

  get(lang) {
    const key = String(lang || '').toLowerCase();
    let m = this.langs.get(key);
    if (!m) {
      m = new LanguageMemory(lang, path.join(this.dir, `tm.${MemoryStore.fileSafe(lang)}.json`)).load();
      // Team corrections committed in the AL project.
      const team = this.teamFile(lang);
      if (team && fs.existsSync(team)) {
        try { m.bulkPut(JSON.parse(fs.readFileSync(team, 'utf8')).pairs || [], 'user'); } catch { /* ignore */ }
      }
      this.langs.set(key, m);
    }
    return m;
  }

  teamFile(lang) {
    return this.workspaceDir ? path.join(this.workspaceDir, '.bcxlf', `memory.${MemoryStore.fileSafe(lang)}.json`) : undefined;
  }

  /** Learn from a human correction (highest priority, shared with the team). */
  learnCorrection(lang, source, target) {
    const m = this.get(lang);
    m.put(source, target, 'user');
    const team = this.teamFile(lang);
    if (team) {
      let data = { pairs: [] };
      try { data = JSON.parse(fs.readFileSync(team, 'utf8')); } catch { /* new */ }
      const map = new Map((data.pairs || []).map(([s, t]) => [normalize(s), [s, t]]));
      map.set(normalize(source), [source, target]);
      fs.mkdirSync(path.dirname(team), { recursive: true });
      fs.writeFileSync(team, JSON.stringify({ lang, note: 'BC XLF Studio — validated corrections (commit me)', pairs: [...map.values()] }, null, 1));
    }
    this.scheduleSave();
  }

  scheduleSave() {
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => this.flush(), 1500);
  }

  flush() {
    clearTimeout(this._saveTimer);
    for (const m of this.langs.values()) { try { m.save(); } catch (e) { console.error('[BC XLF] TM save', e); } }
  }
}

module.exports = { MemoryStore, LanguageMemory, tokens, termKey };

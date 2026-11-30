'use strict';
/**
 * Translation pipeline (v4):
 *   1. dedupe identical sources                         (0 token)
 *   2. glossary exact match                             (0 token)
 *   3. memory exact match — corrections, project, Microsoft official (0 token)
 *   4. AI in parallel batches with retrieved terminology + few-shot examples
 *   5. validation → targeted repair of faulty units only (not a full 2nd pass)
 *   6. last resort: MyMemory for what is still missing
 *   7. everything validated is fed back into memory (learning loop)
 */
const { contextOf, describe } = require('./bcContext');
const T = require('./text');
const { myMemory } = require('./providers');

const LANG_NAMES = {
  fr: 'French', de: 'German', es: 'Spanish', it: 'Italian', nl: 'Dutch', pt: 'Portuguese', ar: 'Arabic', zh: 'Chinese',
  ja: 'Japanese', ko: 'Korean', ru: 'Russian', pl: 'Polish', tr: 'Turkish', sv: 'Swedish', da: 'Danish', nb: 'Norwegian Bokmål',
  fi: 'Finnish', cs: 'Czech', hu: 'Hungarian', ro: 'Romanian', el: 'Greek', he: 'Hebrew', uk: 'Ukrainian', bg: 'Bulgarian',
  hr: 'Croatian', sk: 'Slovak', sl: 'Slovenian', et: 'Estonian', lv: 'Latvian', lt: 'Lithuanian', is: 'Icelandic', th: 'Thai',
  vi: 'Vietnamese', id: 'Indonesian', ms: 'Malay', hi: 'Hindi', ca: 'Catalan', sr: 'Serbian', mk: 'Macedonian', sq: 'Albanian',
  af: 'Afrikaans', kk: 'Kazakh', az: 'Azerbaijani', be: 'Belarusian',
};

// Microsoft BC house style per language (only rules we are sure of; the rest comes from the official memory).
const STYLE = {
  fr: 'Microsoft BC fr-FR style: ToolTips "Specifies …" → "Spécifie …"; "No." → "N°"; actions at the infinitive ("Valider", "Lancer"); sentence case (only the first word capitalised); a space before ? ! : ; (e.g. "Voulez-vous continuer ?"); "Journal" → "Feuille"; "Posted" → "enregistré(e)".',
  de: 'Microsoft BC de-DE style: ToolTips "Specifies …" → "Gibt … an."; nouns capitalised; Sie-form; "Posted" → "Gebucht".',
  es: 'Microsoft BC es-ES style: ToolTips "Specifies …" → "Especifica …"; sentence case; usted-form; "Posted" → "registrado/a"; "Journal" → "Diario".',
  it: 'Microsoft BC it-IT style: ToolTips "Specifies …" → "Specifica …"; sentence case; "Posted" → "registrato/a".',
};

const langName = (code) => {
  const base = String(code || '').slice(0, 2).toLowerCase();
  return `${LANG_NAMES[base] || code} (${code})`;
};

function systemPrompt(srcLang, tgtLang) {
  const base = String(tgtLang).slice(0, 2).toLowerCase();
  return [
    `You are a senior Microsoft Dynamics 365 Business Central localizer. Translate UI strings from ${langName(srcLang)} to ${langName(tgtLang)}.`,
    `The result must be indistinguishable from Microsoft's official ${tgtLang} localization of Business Central.`,
    'Rules:',
    '1. MANDATORY TERMINOLOGY comes from Microsoft\'s official BC translations and the team\'s validated corrections: use it exactly. If two options are given, choose by context (action/verb vs status/noun).',
    '2. Follow the EXAMPLES: they are validated translations of similar strings — reuse their wording.',
    '3. Keep placeholders exactly (%1 %2 #1 {0} \\n): same set, they may move.',
    '4. [AMP] marks the accelerator key: keep the same number of [AMP], each directly before a letter of the translated word, never alone, never "&".',
    '5. Use the context hint: Caption = short label (noun phrase); ToolTip = full sentence in BC style; OptionCaption = comma-separated values — keep EXACTLY the same number of commas, keep empty values empty (" ,Open" → " ,Ouvert"); Label/Error/Confirm = complete message with the same punctuation; Action captions = verb.',
    '6. Keep leading/trailing spaces. Do not translate: Business Central, Microsoft, Dynamics 365, Power BI, Excel, Word, Outlook, Teams, URLs, e-mail addresses, code identifiers, values in quotes that look like codes.',
    '7. Output plain characters (no XML entities), no comments.',
    STYLE[base] || '',
    'Answer ONLY with a JSON object mapping every key to its translation: {"1":"…","2":"…"}.',
  ].filter(Boolean).join('\n');
}

function q(s) { return JSON.stringify(s); }

function buildUserPrompt(items, terms, examples, tgtLang) {
  const parts = [];
  if (terms.length) {
    parts.push(`MANDATORY TERMINOLOGY (English → ${tgtLang}):`);
    for (const t of terms) parts.push(`- ${q(t.en)} → ${t.tl.map(q).join(' | ')}`);
  }
  if (examples.length) {
    parts.push('', 'EXAMPLES (validated):');
    for (const e of examples) parts.push(`- ${q(e.s)} → ${q(e.t)}`);
  }
  const payload = {};
  for (const it of items) payload[it.k] = it.c ? { t: it.text, c: it.c } : { t: it.text };
  parts.push('', 'STRINGS ("t" = text, "c" = BC context):', JSON.stringify(payload));
  return parts.join('\n');
}

function buildRepairPrompt(items, terms, tgtLang) {
  const parts = ['Fix these Business Central translations. Each item has the source "t", the draft "d" and the problems "p". Return the corrected translation for every key.'];
  if (terms.length) {
    parts.push('', `MANDATORY TERMINOLOGY (English → ${tgtLang}):`);
    for (const t of terms) parts.push(`- ${q(t.en)} → ${t.tl.map(q).join(' | ')}`);
  }
  const payload = {};
  for (const it of items) payload[it.k] = { t: it.text, d: it.draft, p: it.problems, ...(it.c ? { c: it.c } : {}) };
  parts.push('', JSON.stringify(payload));
  return parts.join('\n');
}

/** Tolerant JSON extraction (code fences, prose around, trailing commas). */
function parseJsonMap(text) {
  if (!text) return null;
  let s = String(text).replace(/```(?:json)?/gi, '').trim();
  const a = s.indexOf('{'); const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  s = s.slice(a, b + 1);
  const tryParse = (x) => { try { return JSON.parse(x); } catch { return null; } };
  let obj = tryParse(s) || tryParse(s.replace(/,\s*([}\]])/g, '$1'));
  if (!obj) return null;
  if (obj.translations && typeof obj.translations === 'object') obj = obj.translations;
  const out = new Map();
  for (const [k, v] of Object.entries(obj)) {
    const val = typeof v === 'string' ? v : v && typeof v === 'object' ? (v.t || v.translation || v.text || '') : '';
    if (typeof val === 'string' && val.trim()) out.set(String(k), val);
  }
  return out.size ? out : null;
}

function finish(source, raw) {
  let t = T.restoreAccelerators(String(raw)).replace(/\[NL\]/g, '\\n');
  t = T.sanitize(t);
  // keep source leading/trailing spaces
  const lead = (source.match(/^\s+/) || [''])[0];
  const trail = (source.match(/\s+$/) || [''])[0];
  t = lead + t.trim() + trail;
  return T.fixAccelerator(source, t);
}

function makeBatches(items, maxChars, maxItems) {
  const batches = [];
  let cur = []; let size = 0;
  for (const it of items) {
    const len = it.text.length + (it.c ? it.c.length : 0) + 12;
    if (cur.length && (size + len > maxChars || cur.length >= maxItems)) { batches.push(cur); cur = []; size = 0; }
    cur.push(it); size += len;
  }
  if (cur.length) batches.push(cur);
  return batches;
}

async function pool(tasks, parallel, signal) {
  const results = new Array(tasks.length);
  let i = 0;
  const worker = async () => {
    while (i < tasks.length && !(signal && signal.aborted)) {
      const idx = i++;
      try { results[idx] = await tasks[idx](); } catch (e) { results[idx] = e; }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(parallel, tasks.length)) }, worker));
  return results;
}

/**
 * @param {Array<{id:string, source:string, notes?:any[], maxLength?:number, translate?:boolean}>} units
 * @param {{srcLang:string, tgtLang:string, memory:import('./memory').LanguageMemory, glossary:import('./glossary').Glossary,
 *          router:import('./router').Router, onProgress?:Function, signal?:AbortSignal, cfg?:object, log?:Function}} o
 * @returns {Promise<Map<string,{target:string, origin:string, state:string, issues:any[]}>>}
 */
async function translate(units, o) {
  const cfg = Object.assign({ maxChars: 3200, maxItems: 35, fewShot: 3, maxExamples: 18, maxTerms: 40, repair: true, myMemory: true, myMemoryEmail: '' }, o.cfg || {});
  const log = o.log || (() => {});
  const result = new Map();
  const progress = (extra) => o.onProgress && o.onProgress({ done: result.size, total: units.length, ...extra });

  // 1. dedupe
  const bySource = new Map();
  for (const u of units) {
    if (u.translate === false || !String(u.source || '').trim()) continue;
    const key = u.source;
    if (!bySource.has(key)) bySource.set(key, { source: u.source, ids: [], ctx: contextOf(u) });
    bySource.get(key).ids.push(u.id);
  }
  const assign = (g, target, origin, issues = []) => {
    const state = issues.some((x) => x.type === 'error') ? 'needs-review-translation' : 'translated';
    for (const id of g.ids) result.set(id, { target, origin, state, issues });
  };

  // 2-3. glossary + memory exact
  const pending = [];
  for (const g of bySource.values()) {
    const gl = o.glossary && o.glossary.exact(g.source);
    if (gl) { const t = T.fixAccelerator(g.source, gl.tl); assign(g, t, 'glossary', T.validate(g.source, t, g.ctx, o.tgtLang)); continue; }
    const mem = o.memory && o.memory.exact(g.source);
    if (mem && (mem.o !== 'ai' || cfg.reuseAi !== false)) {
      const t = T.fixAccelerator(g.source, mem.t);
      assign(g, t, `memory:${mem.o}`, T.validate(g.source, t, g.ctx, o.tgtLang));
      continue;
    }
    pending.push(g);
  }
  const reused = result.size;
  progress({ phase: 'memory', reused });
  log(`[engine] ${units.length} units, ${bySource.size} unique, ${reused} reused from glossary/memory, ${pending.length} for AI`);
  if (!pending.length) return result;

  // 4. AI batches
  await o.router.init();
  const items = pending.map((g, i) => ({ k: String(i + 1), g, text: T.protectAccelerators(g.source), c: describe(g.ctx) }));
  const batches = makeBatches(items, cfg.maxChars, cfg.maxItems);
  const sys = systemPrompt(o.srcLang, o.tgtLang);

  const contextFor = (batch) => {
    const texts = batch.map((it) => it.g.source);
    const termsMap = new Map();
    if (o.memory) for (const t of o.memory.termsFor(texts, cfg.maxTerms)) termsMap.set(t.en.toLowerCase(), t);
    if (o.glossary) for (const s of texts) for (const m of o.glossary.matches(s, 8)) if (!termsMap.has(m.en.toLowerCase())) termsMap.set(m.en.toLowerCase(), { en: m.en, tl: [m.tl] });
    const terms = [...termsMap.values()].slice(0, cfg.maxTerms);
    const ex = new Map();
    if (o.memory && cfg.fewShot > 0) {
      for (const s of texts) for (const e of o.memory.similar(s, cfg.fewShot)) if (!ex.has(e.s)) ex.set(e.s, e);
    }
    const examples = [...ex.values()].sort((a, b) => b.score - a.score).slice(0, cfg.maxExamples);
    return { terms, examples };
  };

  const runBatch = async (batch, depth = 0) => {
    const { terms, examples } = contextFor(batch);
    const user = buildUserPrompt(batch, terms, examples, o.tgtLang);
    const outChars = batch.reduce((a, it) => a + it.text.length, 0);
    const maxTokens = Math.min(8192, Math.max(512, Math.ceil(outChars / 2.2) + 40 * batch.length + 256));
    let res;
    try {
      res = await o.router.complete([{ role: 'system', content: sys }, { role: 'user', content: user }], { maxTokens, signal: o.signal });
    } catch (e) {
      if (e.kind === 'toolarge' && batch.length > 1 && depth < 3) {
        const mid = Math.ceil(batch.length / 2);
        await runBatch(batch.slice(0, mid), depth + 1); await runBatch(batch.slice(mid), depth + 1);
        return;
      }
      throw e;
    }
    const map = parseJsonMap(res.text);
    const missing = [];
    for (const it of batch) {
      const raw = map && map.get(it.k);
      if (!raw) { missing.push(it); continue; }
      const t = finish(it.g.source, raw);
      assign(it.g, t, `ai:${res.lane.provider.id}`, T.validate(it.g.source, t, it.g.ctx, o.tgtLang));
    }
    progress({ phase: 'ai', lane: res.lane.name });
    if (missing.length && depth < 2) {
      log(`[engine] ${missing.length} keys missing in answer of ${res.lane.name} → retry`);
      await runBatch(missing, depth + 1);
    }
  };

  const parallel = o.router.parallelism();
  progress({ phase: 'ai', lane: `${o.router.lanes.filter((l) => !l.disabled).length} lanes · ${parallel} en parallèle` });
  const outcomes = await pool(batches.map((b) => () => runBatch(b)), parallel, o.signal);
  for (const r of outcomes) if (r instanceof Error && r.kind !== 'aborted') log(`[engine] batch failed: ${r.message}`);

  // 5. targeted repair
  if (cfg.repair && !(o.signal && o.signal.aborted) && o.router.available) {
    const faulty = items.filter((it) => {
      const r = result.get(it.g.ids[0]);
      return r && r.origin.startsWith('ai:') && r.issues.some((x) => x.type === 'error' || x.code === 'accelerator' || x.code === 'identical');
    });
    if (faulty.length) {
      progress({ phase: 'repair', count: faulty.length });
      const rb = makeBatches(faulty, cfg.maxChars, 25);
      await pool(rb.map((batch) => async () => {
        const rItems = batch.map((it) => ({ ...it, draft: T.protectAccelerators(result.get(it.g.ids[0]).target), problems: result.get(it.g.ids[0]).issues.map((x) => x.msg).join('; ') }));
        const { terms } = contextFor(batch);
        const res = await o.router.complete([{ role: 'system', content: sys }, { role: 'user', content: buildRepairPrompt(rItems, terms, o.tgtLang) }], { maxTokens: 4096, signal: o.signal });
        const map = parseJsonMap(res.text);
        for (const it of batch) {
          const raw = map && map.get(it.k);
          if (!raw) continue;
          const t = finish(it.g.source, raw);
          const issues = T.validate(it.g.source, t, it.g.ctx, o.tgtLang);
          const before = result.get(it.g.ids[0]).issues.filter((x) => x.type === 'error').length;
          if (issues.filter((x) => x.type === 'error').length <= before) assign(it.g, t, `ai:${res.lane.provider.id}+fix`, issues);
        }
      }), o.router.parallelism(), o.signal);
    }
  }

  // 6. last resort
  const still = items.filter((it) => !result.has(it.g.ids[0]));
  if (still.length && cfg.myMemory && !(o.signal && o.signal.aborted)) {
    progress({ phase: 'mymemory', count: still.length });
    await pool(still.map((it) => async () => {
      const raw = await myMemory(it.g.source, o.srcLang, o.tgtLang, { email: cfg.myMemoryEmail, signal: o.signal });
      if (!raw) return;
      const t = finish(it.g.source, raw);
      const issues = T.validate(it.g.source, t, it.g.ctx, o.tgtLang);
      issues.push({ type: 'warning', code: 'mt', msg: 'Machine translation (MyMemory) — to review' });
      for (const id of it.g.ids) result.set(id, { target: t, origin: 'mymemory', state: 'needs-review-translation', issues });
    }), 3, o.signal);
  }

  // 7. learning loop: clean AI output becomes reusable memory
  if (o.memory) {
    for (const it of items) {
      const r = result.get(it.g.ids[0]);
      if (r && r.origin.startsWith('ai:') && !r.issues.some((x) => x.type === 'error')) o.memory.put(it.g.source, r.target, 'ai');
    }
  }
  progress({ phase: 'done' });
  return result;
}

module.exports = { translate, systemPrompt, buildUserPrompt, buildRepairPrompt, parseJsonMap, finish, makeBatches, pool, langName };

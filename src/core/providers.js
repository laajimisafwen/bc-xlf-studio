'use strict';
/**
 * 100 % free AI providers (standing free tiers — no trial credits, no credit card),
 * all reached through the same OpenAI-compatible /chat/completions API.
 * Models are DISCOVERED at runtime (/models) and ranked, so deprecated model IDs
 * never break the extension again (v3 called retired Mixtral/Gemma2/Gemini 1.5).
 */

const PROVIDERS = [
  {
    id: 'groq',
    label: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    signup: 'https://console.groq.com/keys',
    freeNote: 'Free plan permanent, sans carte bancaire. Très rapide (LPU). Limites par organisation et par modèle.',
    needsKey: true,
    keyHint: 'gsk_…',
    rpm: 28,
    concurrency: 3,
    modelsPerKey: 3,
    defaults: ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile'],
    exclude: /whisper|tts|guard|playai|orpheus|distil|compound|allam|safeguard|embed|prompt/i,
    prefer: [/gpt-oss-120b/i, /llama-3\.3-70b/i, /llama-4-maverick/i, /kimi-k2/i, /qwen/i, /llama-4-scout/i, /gpt-oss-20b/i, /llama-3\.1-8b/i],
    extra: (model) => (/gpt-oss/i.test(model) ? { reasoning_effort: 'low' } : {}),
  },
  {
    id: 'gemini',
    label: 'Google Gemini (AI Studio)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    signup: 'https://aistudio.google.com/apikey',
    freeNote: 'Free tier Google AI Studio permanent, sans carte. Modèles Flash / Flash-Lite / Gemma. ⚠ Le free tier peut servir à l’entraînement de Google.',
    needsKey: true,
    keyHint: 'AIza…',
    rpm: 9,
    concurrency: 2,
    modelsPerKey: 3,
    defaults: ['gemini-flash-latest', 'gemini-flash-lite-latest'],
    exclude: /pro|image|tts|embedding|embed|live|audio|veo|imagen|aqa|learnlm|robotics|computer|native|nano|exp-|thinking/i,
    rank(id) {
      const v = parseFloat((id.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || '0');
      let s = 0;
      if (/gemini-flash-latest$/.test(id)) s = 95;
      else if (/gemini-flash-lite-latest$/.test(id)) s = 75;
      else if (/flash-lite/.test(id)) s = 60 + v;
      else if (/flash/.test(id)) s = 80 + v;
      else if (/gemma/.test(id)) s = 30;
      else return -1;
      if (/preview/.test(id)) s -= 25;
      return s;
    },
    extra: () => ({ reasoning_effort: 'low' }),
  },
  {
    id: 'github',
    label: 'GitHub Models',
    baseUrl: 'https://models.github.ai/inference',
    catalogUrl: 'https://models.github.ai/catalog/models',
    signup: 'https://github.com/settings/personal-access-tokens/new',
    freeNote: 'Gratuit avec tout compte GitHub (token fine-grained, permission « Models: read-only »). GPT-4.1-mini, Llama, Mistral…',
    needsKey: true,
    keyHint: 'github_pat_…',
    rpm: 12,
    concurrency: 2,
    modelsPerKey: 2,
    defaults: ['openai/gpt-4.1-mini', 'openai/gpt-4o-mini'],
    exclude: /embed|whisper|reasoning|\/o\d|gpt-5|grok|deepseek-r1|mai-ds|phi-4-mini|vision|codestral/i,
    prefer: [/gpt-4\.1-mini/i, /gpt-4o-mini/i, /gpt-4\.1$/i, /llama-3\.3-70b/i, /mistral-medium|mistral-small/i, /deepseek-v3/i],
  },
  {
    id: 'mistral',
    label: 'Mistral AI (Experiment)',
    baseUrl: 'https://api.mistral.ai/v1',
    signup: 'https://console.mistral.ai/api-keys',
    freeNote: 'Plan « Experiment » gratuit permanent (vérification par téléphone, sans carte). ⚠ Données utilisables pour l’entraînement (désactivable).',
    needsKey: true,
    keyHint: '',
    rpm: 50,
    concurrency: 1,
    modelsPerKey: 2,
    defaults: ['mistral-small-latest', 'mistral-medium-latest'],
    exclude: /embed|ocr|moderation|codestral|devstral|voxtral|pixtral|magistral|saba|ministral-3b/i,
    prefer: [/mistral-medium-latest/i, /mistral-small-latest/i, /mistral-large-latest/i, /open-mistral-nemo/i],
  },
  {
    id: 'openrouter',
    label: 'OpenRouter (modèles :free)',
    baseUrl: 'https://openrouter.ai/api/v1',
    signup: 'https://openrouter.ai/settings/keys',
    freeNote: 'Uniquement les modèles « :free » (0 $). 20 req/min, ~50 req/jour sans achat — utilisé en renfort.',
    needsKey: true,
    keyHint: 'sk-or-…',
    rpm: 18,
    concurrency: 2,
    modelsPerKey: 2,
    defaults: ['openrouter/free'],
    onlyFree: true,
    exclude: /vision|-vl|coder|r1|thinking|reasoning/i,
    prefer: [/deepseek-(chat|v3)/i, /llama-3\.3-70b/i, /qwen.*(72b|235b|max)/i, /gpt-oss-120b/i, /gemma-3-27b|gemma/i, /mistral/i],
  },
  {
    id: 'ollama',
    label: 'Ollama (local, hors-ligne)',
    baseUrl: 'http://localhost:11434/v1',
    signup: 'https://ollama.com/download',
    freeNote: '100 % local et gratuit (aucune clé). Lance « ollama pull qwen2.5:7b » puis active-le dans les paramètres.',
    needsKey: false,
    rpm: 600,
    concurrency: 1,
    modelsPerKey: 1,
    defaults: [],
    exclude: /embed/i,
    prefer: [/qwen/i, /llama3/i, /mistral/i, /gemma/i],
  },
];

const byId = Object.fromEntries(PROVIDERS.map((p) => [p.id, p]));

function rankModel(p, id) {
  if (p.onlyFree && !/:free$/.test(id) && id !== 'openrouter/free') return -1;
  if (p.exclude && p.exclude.test(id)) return -1;
  if (p.rank) return p.rank(id);
  const i = (p.prefer || []).findIndex((re) => re.test(id));
  return i < 0 ? 5 : 100 - i * 10;
}

class ProviderError extends Error {
  constructor(kind, message, status, retryAfterMs) {
    super(message);
    this.kind = kind; // rate | auth | model | json | extra | transient | bad
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

function retryAfter(headers) {
  const ra = headers.get('retry-after');
  if (ra && /^\d+(\.\d+)?$/.test(ra)) return Math.min(120000, parseFloat(ra) * 1000);
  const reset = headers.get('x-ratelimit-reset-requests') || headers.get('x-ratelimit-reset-tokens');
  if (reset) {
    const m = reset.match(/(?:(\d+)m)?(?:([\d.]+)s)?/);
    if (m && (m[1] || m[2])) return Math.min(120000, (parseInt(m[1] || '0', 10) * 60 + parseFloat(m[2] || '0')) * 1000);
  }
  return undefined;
}

function headersFor(p, key) {
  const h = { 'Content-Type': 'application/json' };
  if (key) h.Authorization = `Bearer ${key}`;
  if (p.id === 'github') { h.Accept = 'application/vnd.github+json'; h['X-GitHub-Api-Version'] = '2026-03-10'; }
  if (p.id === 'openrouter') { h['HTTP-Referer'] = 'https://github.com/laajimisafwen/bc-xlf-studio'; h['X-Title'] = 'BC XLF Studio'; }
  return h;
}

async function fetchJson(url, init, timeoutMs, fetchImpl) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  const outer = init.signal;
  const onAbort = () => ctl.abort();
  if (outer) outer.addEventListener('abort', onAbort, { once: true });
  try {
    const res = await (fetchImpl || fetch)(url, { ...init, signal: ctl.signal });
    const text = await res.text();
    let json; try { json = JSON.parse(text); } catch { json = undefined; }
    return { res, text, json };
  } catch (e) {
    if (outer && outer.aborted) throw new ProviderError('aborted', 'Cancelled');
    throw new ProviderError('transient', e && e.name === 'AbortError' ? 'Timeout' : String(e && e.message || e));
  } finally {
    clearTimeout(t);
    if (outer) outer.removeEventListener('abort', onAbort);
  }
}

/** List + rank models usable for translation with this key. */
async function discoverModels(p, key, { baseUrl, fetchImpl, timeoutMs = 15000 } = {}) {
  const url = p.catalogUrl || `${baseUrl || p.baseUrl}/models`;
  const { res, json } = await fetchJson(url, { method: 'GET', headers: headersFor(p, key) }, timeoutMs, fetchImpl);
  if (res.status === 401 || res.status === 403) throw new ProviderError('auth', `${p.label}: clé refusée (${res.status})`, res.status);
  if (!res.ok) throw new ProviderError('transient', `${p.label}: /models ${res.status}`, res.status);
  const list = Array.isArray(json) ? json : (json && (json.data || json.models)) || [];
  const ids = list
    .filter((m) => !m.rate_limit_tier || m.rate_limit_tier !== 'custom')
    .map((m) => String(m.id || m.name || '').replace(/^models\//, ''))
    .filter(Boolean);
  return [...new Set(ids)]
    .map((id) => ({ id, score: rankModel(p, id) }))
    .filter((m) => m.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((m) => m.id);
}

/**
 * One chat completion. Returns the assistant text.
 * @param {{provider:object, key?:string, model:string, baseUrl?:string, json?:boolean, extra?:boolean}} lane
 */
async function chat(lane, messages, { maxTokens = 4096, temperature = 0.1, signal, timeoutMs = 60000, fetchImpl } = {}) {
  const p = lane.provider;
  const body = { model: lane.model, messages, temperature, max_tokens: maxTokens };
  if (lane.json !== false) body.response_format = { type: 'json_object' };
  if (lane.extra !== false && p.extra) Object.assign(body, p.extra(lane.model));
  const url = `${lane.baseUrl || p.baseUrl}/chat/completions`;
  const { res, text, json } = await fetchJson(url, { method: 'POST', headers: headersFor(p, lane.key), body: JSON.stringify(body), signal }, timeoutMs, fetchImpl);
  if (res.ok) {
    const content = json && json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
    if (typeof content !== 'string' || !content.trim()) throw new ProviderError('transient', 'Empty completion');
    return content;
  }
  const msg = (json && (json.error && (json.error.message || json.error) || json.message)) || text.slice(0, 300);
  const smsg = typeof msg === 'string' ? msg : JSON.stringify(msg);
  if (res.status === 429) throw new ProviderError('rate', smsg, 429, retryAfter(res.headers));
  if (res.status === 401 || res.status === 403) throw new ProviderError('auth', smsg, res.status);
  if (res.status === 404 || /model.*(not|decommission|deprecat|exist|support)|unknown model|no endpoints/i.test(smsg)) throw new ProviderError('model', smsg, res.status);
  if (res.status === 400 && /response_format|json_object|json mode/i.test(smsg)) throw new ProviderError('json', smsg, 400);
  if (res.status === 400 && /reasoning|unrecognized|unknown (field|parameter)|not supported|invalid.*param/i.test(smsg)) throw new ProviderError('extra', smsg, 400);
  if (res.status === 413 || /too large|context length|maximum context|tokens? limit/i.test(smsg)) throw new ProviderError('toolarge', smsg, res.status);
  if (res.status >= 500) throw new ProviderError('transient', smsg, res.status);
  throw new ProviderError('bad', smsg, res.status);
}

/** Free, key-less machine translation (last resort only). */
async function myMemory(text, srcLang, tgtLang, { email, fetchImpl, signal } = {}) {
  const q = encodeURIComponent(String(text).slice(0, 480));
  const pair = encodeURIComponent(`${srcLang || 'en-US'}|${tgtLang}`);
  const url = `https://api.mymemory.translated.net/get?q=${q}&langpair=${pair}${email ? `&de=${encodeURIComponent(email)}` : ''}`;
  const { res, json } = await fetchJson(url, { method: 'GET', headers: {}, signal }, 15000, fetchImpl);
  if (!res.ok || !json || json.responseStatus !== 200) return '';
  const t = json.responseData && json.responseData.translatedText;
  if (!t || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(t)) return '';
  return t;
}

module.exports = { PROVIDERS, byId, rankModel, discoverModels, chat, myMemory, ProviderError, headersFor };

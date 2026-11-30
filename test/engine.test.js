'use strict';
/**
 * End-to-end pipeline test against a mocked OpenAI-compatible API (no network, no key):
 * discovery, ranking, parallel lanes, 429 failover, terminology + few-shot injection,
 * targeted repair, memory reuse.
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const xliff = require('../src/core/xliff');
const engine = require('../src/core/engine');
const { Router } = require('../src/core/router');
const { MemoryStore } = require('../src/core/memory');
const { Glossary } = require('../src/core/glossary');
const alpackages = require('../src/core/alpackages');
const { rankModel, byId } = require('../src/core/providers');
const { SOURCE_XLF, MS_FR_XLF } = require('./fixtures');

function mockApi() {
  const st = { inflight: 0, maxInflight: 0, calls: 0, prompts: [], models: new Set(), rate429: 0 };
  const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', ...headers } });
  st.fetch = async (url, init) => {
    if (init.method === 'GET') {
      if (url.includes('groq')) return json({ data: [{ id: 'whisper-large-v3' }, { id: 'llama-3.3-70b-versatile' }, { id: 'openai/gpt-oss-120b' }, { id: 'mixtral-8x7b-32768' }] });
      if (url.includes('generativelanguage')) return json({ data: [{ id: 'models/gemini-3.1-pro' }, { id: 'models/gemini-3.5-flash-lite' }, { id: 'models/gemini-3.8-flash' }, { id: 'models/text-embedding-004' }] });
      return json({ data: [] }, 404);
    }
    const body = JSON.parse(init.body);
    st.calls++; st.models.add(body.model);
    st.inflight++; st.maxInflight = Math.max(st.maxInflight, st.inflight);
    try {
      await new Promise((r) => setTimeout(r, 60));
      if (body.model === 'mixtral-8x7b-32768') return json({ error: { message: 'The model mixtral-8x7b-32768 has been decommissioned' } }, 400);
      if (body.model === 'llama-3.3-70b-versatile' && st.rate429 < 2) { st.rate429++; return json({ error: { message: 'Rate limit reached' } }, 429, { 'retry-after': '0.2' }); }
      const user = body.messages[1].content;
      st.prompts.push(user);
      const payload = JSON.parse(user.slice(user.lastIndexOf('\n{') + 1));
      const repair = user.startsWith('Fix these');
      const outMap = {};
      for (const [k, v] of Object.entries(payload)) {
        let t = `FR ${v.t}`;
        if (!repair && v.t.includes('%2')) t = t.replace(' %2', ''); // model drops a placeholder → must be repaired
        if (!repair && v.t.startsWith(' ,')) t = 'Ouvert,Lancé';      // broken OptionCaption → repaired
        if (repair && v.t.startsWith(' ,')) t = ' ,Ouvert,Lancé';
        outMap[k] = t;
      }
      return json({ choices: [{ message: { content: '```json\n' + JSON.stringify(outMap) + '\n```' } }] });
    } finally { st.inflight--; }
  };
  return st;
}

test('model ranking skips retired / non-text models', () => {
  assert.strictEqual(rankModel(byId.groq, 'whisper-large-v3'), -1);
  assert.ok(rankModel(byId.groq, 'openai/gpt-oss-120b') > rankModel(byId.groq, 'llama-3.3-70b-versatile'));
  assert.strictEqual(rankModel(byId.gemini, 'gemini-3.1-pro'), -1);
  assert.ok(rankModel(byId.gemini, 'gemini-3.8-flash') > rankModel(byId.gemini, 'gemini-3.5-flash-lite'));
  assert.strictEqual(rankModel(byId.openrouter, 'meta-llama/llama-3.3-70b-instruct'), -1);
  assert.ok(rankModel(byId.openrouter, 'meta-llama/llama-3.3-70b-instruct:free') > 0);
});

test('full pipeline: parallel free lanes, terminology, repair, learning', async () => {
  const api = mockApi();
  const store = new MemoryStore(fs.mkdtempSync(path.join(os.tmpdir(), 'bcxlf-')), undefined);
  const mem = store.get('fr-FR');
  mem.bulkPut(alpackages.pairsFromXlf(MS_FR_XLF).pairs, 'ms');
  const router = new Router({ keys: { groq: ['gsk_test_key_123456'], gemini: ['AIza_test_key_123456'] }, order: ['groq', 'gemini'], fetchImpl: api.fetch, maxParallel: 8 });
  await router.init();
  const laneModels = router.lanes.map((l) => l.model);
  assert.ok(laneModels.includes('openai/gpt-oss-120b'));
  assert.ok(laneModels.includes('gemini-3.8-flash'));
  assert.ok(!laneModels.includes('whisper-large-v3'));

  const doc = xliff.parse(SOURCE_XLF);
  // Many distinct strings to force several batches.
  const extra = Array.from({ length: 60 }, (_, i) => ({ id: `Extra ${i}`, source: `Truck heating message number ${i} for the customer`, notes: [] }));
  const units = [...doc.units, ...extra];
  const t0 = Date.now();
  const res = await engine.translate(units, { srcLang: 'en-US', tgtLang: 'fr-FR', memory: mem, glossary: new Glossary('fr-FR', { 'Truck Heating Setup': 'Paramètres chauffage camion' }), router, cfg: { maxItems: 8, myMemory: false } });
  const ms = Date.now() - t0;

  assert.strictEqual(res.size, units.length, 'every unit translated');
  // 0-token layers
  assert.strictEqual(res.get('Table 1 - Field 1 - Property 2879900210').target, 'N° client');
  assert.strictEqual(res.get('Table 1 - Field 1 - Property 2879900210').origin, 'memory:ms');
  assert.strictEqual(res.get('Page 2 - Property 2879900210').target, 'N° client', 'deduplicated source reused');
  assert.strictEqual(res.get('Table 1 - Property 2879900210').origin, 'glossary');
  // accelerators restored
  assert.match(res.get('Page 2 - Action 3 - Property 2879900210').target, /&/);
  assert.strictEqual((res.get('Codeunit 3 - NamedType 5').target.match(/&/g) || []).length, 2);
  // targeted repair fixed the dropped placeholder and the OptionCaption
  const lbl = res.get('Codeunit 3 - NamedType 4');
  assert.match(lbl.target, /%1/); assert.match(lbl.target, /%2/);
  assert.ok(lbl.origin.endsWith('+fix'));
  assert.strictEqual(res.get('Table 1 - Field 3 - Property 62802879').target, ' ,Ouvert,Lancé');
  // retired model was dropped, 429 handled, work spread across providers in parallel
  assert.ok(api.maxInflight > 1, `parallel requests (max ${api.maxInflight})`);
  assert.ok([...api.models].some((m) => m.startsWith('gemini')) && [...api.models].some((m) => !m.startsWith('gemini')));
  // terminology from the official memory was injected
  assert.ok(api.prompts.some((p) => p.includes('MANDATORY TERMINOLOGY') && p.includes('"Customer" → "Client"')));
  // learning: second run needs zero AI call
  const before = api.calls;
  const again = await engine.translate(extra, { srcLang: 'en-US', tgtLang: 'fr-FR', memory: mem, router, cfg: { myMemory: false } });
  assert.strictEqual(again.size, extra.length);
  assert.strictEqual(api.calls, before, 'memory reuse → no new API call');
  console.log(`  pipeline: ${units.length} units, ${api.calls} API calls, max ${api.maxInflight} in parallel, ${ms} ms`);
});

test('no provider configured → clear error, MyMemory/memory still usable', async () => {
  const router = new Router({ keys: {}, order: ['groq'] });
  await router.init();
  const store = new MemoryStore(fs.mkdtempSync(path.join(os.tmpdir(), 'bcxlf-')), undefined);
  const res = await engine.translate([{ id: 'x', source: 'Hello world', notes: [] }], { srcLang: 'en-US', tgtLang: 'fr-FR', memory: store.get('fr-FR'), router, cfg: { myMemory: false } });
  assert.strictEqual(res.size, 0);
});

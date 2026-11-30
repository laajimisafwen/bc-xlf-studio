'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { MemoryStore } = require('../src/core/memory');
const alpackages = require('../src/core/alpackages');
const { MS_FR_XLF, makeApp } = require('./fixtures');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'bcxlf-'));

test('official pairs are read from a Microsoft_*.app (.alpackages)', () => {
  const ws = tmp();
  fs.mkdirSync(path.join(ws, '.alpackages'));
  fs.writeFileSync(path.join(ws, '.alpackages', 'Microsoft_Base Application_27.0.app'), makeApp({
    'NavxManifest.xml': '<x/>',
    'Translations/Base Application.fr-FR.xlf': MS_FR_XLF,
    'Translations/Base Application.de-DE.xlf': MS_FR_XLF.replace('fr-FR', 'de-DE'),
  }));
  const files = alpackages.findAppFiles([ws]);
  assert.strictEqual(files.length, 1);
  const res = alpackages.extractOfficial(files, 'fr-FR');
  assert.strictEqual(res.length, 1);
  assert.strictEqual(res[0].pairs.length, 8);
});

test('priorities: user correction beats Microsoft, AI never overwrites official', () => {
  const store = new MemoryStore(tmp(), tmp());
  const m = store.get('fr-FR');
  m.put('Customer', 'Client', 'ms');
  assert.strictEqual(m.put('Customer', 'Acheteur', 'ai'), false);
  assert.strictEqual(m.exact('Customer').t, 'Client');
  store.learnCorrection('fr-FR', 'Customer', 'Client final');
  assert.strictEqual(m.exact('Customer').t, 'Client final');
  assert.strictEqual(m.exact('&Customer').t, 'Client final');
});

test('learning persists to disk and to the team file', () => {
  const dir = tmp(); const ws = tmp();
  const a = new MemoryStore(dir, ws);
  a.learnCorrection('fr-FR', 'Truck Heating', 'Chauffage camion');
  a.flush();
  assert.ok(fs.existsSync(path.join(ws, '.bcxlf', 'memory.fr-FR.json')));
  const b = new MemoryStore(tmp(), ws); // other machine, same repo
  assert.strictEqual(b.get('fr-FR').exact('Truck Heating').t, 'Chauffage camion');
  const c = new MemoryStore(dir, undefined); // same machine, no workspace
  assert.strictEqual(c.get('fr-FR').exact('Truck Heating').t, 'Chauffage camion');
});

test('terminology and few-shot retrieval', () => {
  const store = new MemoryStore(tmp(), undefined);
  const m = store.get('fr-FR');
  m.bulkPut(alpackages.pairsFromXlf(MS_FR_XLF).pairs, 'ms');
  const terms = m.termsFor(['Customer No. of the posting date', 'Post the journal']);
  const en = terms.map((t) => t.en.toLowerCase());
  assert.ok(en.includes('customer no.'));
  assert.ok(en.includes('journal'));
  assert.ok(terms.find((t) => t.en.toLowerCase() === 'journal').tl.includes('Feuille'));
  const sim = m.similar('Specifies the number of the customer.', 3);
  assert.ok(sim.length >= 1);
  assert.strictEqual(sim[0].t, 'Spécifie le numéro du fournisseur.');
});

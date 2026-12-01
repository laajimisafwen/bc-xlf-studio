'use strict';
const test = require('node:test');
const assert = require('node:assert');
const xliff = require('../src/core/xliff');
const { contextOf } = require('../src/core/bcContext');
const { SOURCE_XLF } = require('./fixtures');

test('parse AL generated XLF with notes, maxwidth and context', () => {
  const doc = xliff.parse(SOURCE_XLF);
  assert.strictEqual(doc.version, '1.2');
  assert.strictEqual(doc.units.length, 9);
  const opt = doc.units[3];
  assert.strictEqual(opt.source, ' ,Open,Released');
  assert.strictEqual(contextOf(opt).property, 'OptionCaption');
  assert.strictEqual(contextOf(doc.units[4]).property, 'ToolTip');
  assert.strictEqual(contextOf(doc.units[6]).property, 'Label');
  assert.strictEqual(doc.units[8].maxLength, 60);
  assert.strictEqual(contextOf(doc.units[1]).objectName, 'Truck Heating Setup');
});

test('applyTranslations writes targets in place, escapes XML, sets target-language', () => {
  const skel = xliff.skeletonFromSource(SOURCE_XLF, 'fr-FR');
  const out = xliff.applyTranslations(skel, 'fr-FR', new Map([
    ['Table 1 - Field 1 - Property 2879900210', { target: 'N° client' }],
    ['Page 2 - Action 3 - Property 2879900210', { target: 'Démarrer le &chauffage', state: 'translated' }],
  ]));
  assert.match(out, /target-language="fr-FR"/);
  assert.match(out, /<target state="translated">Démarrer le &amp;chauffage<\/target>/);
  const doc = xliff.parse(out);
  assert.strictEqual(doc.units[1].target, 'N° client');
  assert.strictEqual(doc.units[5].target, 'Démarrer le &chauffage');
  assert.strictEqual(doc.units[0].target, '');
});

test('synchronize keeps translations, drops removed units, flags changed sources', () => {
  const first = xliff.applyTranslations(xliff.skeletonFromSource(SOURCE_XLF, 'fr-FR'), 'fr-FR', new Map([
    ['Table 1 - Field 2 - Property 2879900210', { target: 'Date comptabilisation' }],
    ['Table 1 - Property 2879900210', { target: 'Paramètres chauffage camion' }],
  ]));
  const newSource = SOURCE_XLF.replace('<source>Truck Heating Setup</source>', '<source>Truck Heating Settings</source>');
  const synced = xliff.parse(xliff.synchronize(newSource, first, 'fr-FR'));
  assert.strictEqual(synced.units[2].target, 'Date comptabilisation');
  assert.strictEqual(synced.units[0].state, 'needs-review-translation');
});

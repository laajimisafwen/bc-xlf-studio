'use strict';
const test = require('node:test');
const assert = require('node:assert');
const T = require('../src/core/text');

test('fixAccelerator keeps exactly the source accelerators', () => {
  const cases = [
    ['Get &Price', 'Obtenir le prix', '&Obtenir le prix'],
    ['Get &Price', 'Obtenir le &amp;prix', 'Obtenir le &prix'],
    ['Get &Price', 'Obtenir le [AMP]prix', 'Obtenir le &prix'],
    ['Get &Price', 'Obtenir & le prix', 'Obtenir &le prix'],
    ['Price', 'Obtenir le &prix', 'Obtenir le prix'],
    ['A && B', 'A && B', 'A && B'],
    ['Save &As', 'Enregistrer sous', '&Enregistrer sous'],
  ];
  for (const [src, ai, exp] of cases) assert.strictEqual(T.fixAccelerator(src, ai), exp, `${src} / ${ai}`);
});

test('protect/restore accelerators round-trip, && stays literal', () => {
  assert.strictEqual(T.protectAccelerators('Get &Price && More'), 'Get [AMP]Price && More');
  assert.strictEqual(T.restoreAccelerators('Obtenir le [AMP]prix et [ AMP ]plus'), 'Obtenir le &prix et &plus');
});

test('sanitize decodes entities and strips XLIFF tags', () => {
  assert.strictEqual(T.sanitize('N&#176; DE T&Eacute;L'), 'N° DE T&Eacute;L');
  assert.strictEqual(T.sanitize('<target>A &amp; B</target>'), 'A & B');
  assert.strictEqual(T.sanitize('&lt;g id="1"&gt;x&lt;/g&gt;'), 'x');
});

test('validate: placeholders, OptionCaption, entities, MaxLength', () => {
  assert.ok(T.validate('Post %1 entries?', 'Valider les écritures ?', {}, 'fr-FR').some((i) => i.code === 'placeholder'));
  assert.deepStrictEqual(T.validate('Post %1 entries?', 'Valider %1 écritures ?', {}, 'fr-FR').filter((i) => i.type === 'error'), []);
  assert.ok(T.validate(' ,Open,Released', 'Ouvert,Lancé', { property: 'OptionCaption' }, 'fr-FR').some((i) => i.code === 'options'));
  assert.ok(!T.validate(' ,Open,Released', ' ,Ouvert,Lancé', { property: 'OptionCaption' }, 'fr-FR').some((i) => i.type === 'error'));
  assert.ok(T.validate('A & B', 'A &amp; B', {}, 'fr-FR').some((i) => i.code === 'entity'));
  assert.ok(T.validate('Short', 'Beaucoup trop long', { maxLength: 10 }, 'fr-FR').some((i) => i.code === 'maxlength'));
});

test('NAB pending markers', () => {
  assert.ok(T.isPendingMarker('[NAB: NOT TRANSLATED]'));
  assert.ok(T.isPendingMarker(''));
  assert.ok(!T.isPendingMarker('Client'));
});

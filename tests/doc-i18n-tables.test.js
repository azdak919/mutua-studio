// SPDX-License-Identifier: AGPL-3.0-only
// Tables des documents : chaque langue de READY_DOC couvre toutes les clés
// du français, avec les mêmes variables {x} et {{ref:…}}.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');

globalThis.window = globalThis;
const dir = path.join(__dirname, '..', 'web', 'assets', 'i18n', 'doc');
require(path.join(dir, 'core.js'));
const src = fs.readFileSync(path.join(__dirname, '..', 'web', 'assets', 'translate.js'), 'utf8');
const ready = JSON.parse(src.match(/var READY_DOC = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
for (const l of ready) if (l !== 'en') require(path.join(dir, l + '.js'));
const I = globalThis.MutuaDocI18n;
const vars = s => (s.match(/\{\{?[a-z_:]+\}\}?/g) || []).sort().join();

test('chaque langue de document couvre les clés du français', () => {
  const keys = Object.keys(I.tables.fr);
  for (const l of ready.filter(x => x !== 'en' && x !== 'fr')) {
    const t = I.tables[l];
    assert.ok(t, 'table absente : ' + l);
    const missing = keys.filter(k => !(k in t));
    assert.deepStrictEqual(missing, [], l + ' : clés manquantes');
    for (const k of keys) assert.strictEqual(vars(t[k]), vars(k), `${l} : variables différentes pour « ${k} »`);
  }
});

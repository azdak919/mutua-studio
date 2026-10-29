// SPDX-License-Identifier: AGPL-3.0-only
// Interface du Studio : chaque langue de READY_UI traduit tous les libellés du parcours
// (référence : table française), sauf les noms propres et les options propres à l’Ontario.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');

const root = path.join(__dirname, '..', 'web', 'assets');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'i18n-fr.js'), 'utf8'), ctx);
const src = fs.readFileSync(path.join(root, 'translate.js'), 'utf8');
const ui = src.match(/var READY_UI = ([^;]*);/)[1].match(/'([a-z]{2,3})'/g).map(s => s.slice(1, -1));
for (const l of ui) if (l !== 'fr' && l !== 'en') vm.runInContext(fs.readFileSync(path.join(root, 'i18n', l + '.js'), 'utf8'), ctx);

const EXEMPT = new Set(['English (primary under Ontario law)', 'Bilingual (English + French where required by the French Language Services Act)',
  'United States', 'United Kingdom', 'England and Wales', 'Scotland', 'Deutschland', 'Brasil', 'España', 'Italia', 'Schweiz', 'Suomi',
  'Australia', 'New Zealand', 'South Africa', 'India', 'Japan', 'Mexico', 'México']);
const keys = Object.keys(ctx.MutuaI18nFr).filter(k => !EXEMPT.has(k));

for (const l of ui.filter(x => x !== 'fr' && x !== 'en')) {
  test(`interface ${l} : tous les libellés du parcours sont traduits`, () => {
    const t = ctx.MutuaI18n[l];
    assert.ok(t, 'table absente : ' + l);
    const missing = keys.filter(k => !(k in t) || !String(t[k]).trim());
    assert.deepStrictEqual(missing, [], `${l} : ${missing.length} libellés manquants`);
  });
}

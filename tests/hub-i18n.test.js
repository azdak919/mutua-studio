// SPDX-License-Identifier: AGPL-3.0-only
// Accueil (hub) : chaque langue de l’interface a tous les libellés de l’accueil,
// et chaque libellé data-en de index.html figure dans la table.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');

globalThis.window = globalThis;
require(path.join(__dirname, '..', 'web', 'assets', 'i18n', 'hub.js'));
const H = globalThis.MutuaHubI18n;
const src = fs.readFileSync(path.join(__dirname, '..', 'web', 'assets', 'translate.js'), 'utf8');
const ui = src.match(/var READY_UI = ([^;]*);/)[1].match(/'([a-z]{2,3})'/g).map(s => s.slice(1, -1));
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const used = [...html.matchAll(/data-en(?:-placeholder)?="([^"]+)"/g)].map(m => m[1]);
const keys = Object.keys(H.fr);

test('chaque langue de l’interface a une table d’accueil complète', () => {
  for (const l of ui) {
    if (l === 'en') continue;
    assert.ok(H[l], `table d’accueil absente : ${l}`);
    for (const k of keys) assert.ok(H[l][k] && H[l][k].trim(), `${l} : « ${k} » manquant`);
  }
});

test('les libellés de index.html sont dans la table', () => {
  for (const k of used) assert.ok(keys.includes(k), `clé absente de hub.js : ${k}`);
});

test('les traductions ne recopient pas l’anglais', () => {
  for (const l of Object.keys(H)) {
    const same = keys.filter(k => H[l][k] === k && !/^(Home|Mutua)/.test(k));
    assert.ok(same.length <= 1, `${l} : ${same.join(' | ')}`);
  }
});

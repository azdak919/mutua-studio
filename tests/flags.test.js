// SPDX-License-Identifier: AGPL-3.0-only
// Drapeaux : jamais générés ni dessinés. Chaque drapeau infranational est un vrai fichier
// de Wikimedia Commons (ou un emoji standard) ; sinon le Studio montre le drapeau du pays parent.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../web/assets/mutua-jur-ui.js'), 'utf8');
const blk = src.slice(src.indexOf('const SUBDIVISION_FLAGS = {'), src.indexOf('\n  };', src.indexOf('const SUBDIVISION_FLAGS = {')));
const reg = JSON.parse(fs.readFileSync(path.join(__dirname, '../web/assets/jurisdictions/registry.json'), 'utf8')).jurisdictions;

test('aucun drapeau généré, dessiné ou intégré', () => {
  assert.ok(!/data:image|<svg|<path/i.test(blk), 'drapeau intégré dans le code');
  for (const m of blk.matchAll(/src:\s*'([^']+)'|src:\s*"([^"]+)"/g)) {
    const u = m[1] || m[2];
    assert.match(u, /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[0-9a-f]\/[0-9a-f]{2}\/[^/]+\.svg$/, 'source non Wikimedia : ' + u);
  }
});

test('les ajouts notent la licence et la page source', () => {
  for (const line of blk.split('\n').filter((l) => /license:/.test(l))) {
    assert.match(line, /sourcePage: "https:\/\/commons\.wikimedia\.org\/wiki\/File:/, line);
    assert.match(line, /license: "[^"]+"/, line);
  }
});

test('chaque juridiction a un drapeau réel ou le repli du pays parent', () => {
  const keys = new Set([...blk.matchAll(/^    '([a-z0-9-]+)':/gm)].map((m) => m[1]));
  const fallback = [];
  for (const j of reg) {
    const id = j.leafId || j.id;
    if (!id.includes('-') || keys.has(id)) continue;
    assert.ok(/^[a-z]{2}$/i.test(String(j.country || id.split('-')[0])), id + ' : aucun pays parent pour le repli');
    fallback.push(id);
  }
  console.log('repli drapeau du pays parent : ' + fallback.join(', '));
});

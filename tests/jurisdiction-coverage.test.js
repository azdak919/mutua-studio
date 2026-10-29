// SPDX-License-Identifier: AGPL-3.0-or-later
// Chaque territoire du registre a sa carte dans hub-index.json, un pack chargeable,
// une entrée de langue et une version SemVer propre (sans « draft »).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const J = path.join(__dirname, '..', 'web', 'assets', 'jurisdictions');
const read = (p) => JSON.parse(fs.readFileSync(path.join(J, p), 'utf8'));
const registry = read('registry.json').jurisdictions;
const hub = read('hub-index.json');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(J, 'languages.js'), 'utf8'), ctx);
const langs = ctx.window.MutuaJurLanguages;

test('hub-index.json couvre exactement le registre', () => {
  const ids = registry.filter((j) => j.grade !== 'SX').map((j) => j.id).sort();
  assert.deepEqual(hub.jurisdictions.map((c) => c.id).sort(), ids);
});

for (const j of registry) {
  test(`${j.id} : pack, langue, version`, () => {
    const dir = path.join(J, 'packs', j.id);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
    const version = j.current_pack_version || manifest.current || manifest.version;
    assert.match(String(version), /^\d+\.\d+\.\d+$/, `version ${version}`);
    const file = path.join(dir, `${j.id}@${version}.json`);
    assert.ok(fs.existsSync(file), `pack ${j.id}@${version}`);
    JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.ok(langs[j.id] && langs[j.id].default, 'langue par défaut');
  });
}

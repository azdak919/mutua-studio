/** SPDX-License-Identifier: Apache-2.0
 * doc_ready par territoire : seules les exceptions déclarées (ec, es → es ; de → de ; nl → nl ; it → it) rend prêts des documents
 * dans une langue absente de doc_ready ; les autres territoires gardent leur statut.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const cov = read('web/assets/i18n/coverage.json');
assert.ok(!cov.doc_ready.includes('es'), '« es » ne doit pas être prêt globalement');
assert.deepEqual(cov.doc_ready_by_jurisdiction, { ec: ['es'], de: ['de'], nl: ['nl'], es: ['es'], it: ['it'] });
for (const l of ['de', 'nl', 'it']) assert.ok(!cov.doc_ready.includes(l), `« ${l} » ne doit pas être prêt globalement`);

for (const file of ['web/assets/jurisdictions/registry.json', 'public/registry/index.json']) {
  const reg = read(file).jurisdictions;
  const ready = reg.filter((e) => e.languages?.default === 'es' && e.languages?.doc_ready).map((e) => e.id);
  assert.deepEqual(ready.sort(), ['ec', 'es'], `${file} : seuls les documents ec et es sont prêts en espagnol (${ready})`);
  for (const e of reg) {
    const lang = e.languages?.default;
    if (!lang) continue;
    const expected = cov.doc_ready.includes(lang) || (cov.doc_ready_by_jurisdiction[e.id] || []).includes(lang);
    assert.equal(!!e.languages.doc_ready, expected, `${file} ${e.id} doc_ready`);
  }
}
console.log('doc-ready-par-territoire: PASS');

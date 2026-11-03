/** SPDX-License-Identifier: Apache-2.0
 * doc_ready par territoire : seules les exceptions déclarées (ec, es, es-* → es ; de → de ; nl → nl ; it → it ; Amérique latine → es, br → pt ; OHADA : gw → pt, gq → es) rend prêts des documents
 * dans une langue absente de doc_ready ; les autres territoires gardent leur statut.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const cov = read('web/assets/i18n/coverage.json');
assert.ok(!cov.doc_ready.includes('es'), '« es » ne doit pas être prêt globalement');
const LATAM_ES = ['gt', 'sv', 'pa', 'do', 'bo', 'py', 'cu', 'ar', 'mx', 'cl', 'co', 'pe', 'uy', 'us-pr'];
const ES_CCAA = ['an', 'ar', 'as', 'cb', 'cl', 'cm', 'cn', 'ct', 'ex', 'ga', 'ib', 'mc', 'md', 'nc', 'pv', 'ri', 'vc'].map((c) => 'es-' + c);
assert.deepEqual(cov.doc_ready_by_jurisdiction, { ec: ['es'], de: ['de'], nl: ['nl'], es: ['es'], it: ['it'], ...Object.fromEntries(ES_CCAA.map((id) => [id, ['es']])), ch: ['de', 'fr', 'it'], pt: ['pt'], ...Object.fromEntries(LATAM_ES.map((id) => [id, ['es']])), br: ['pt'], at: ['de'], pl: ['pl'], li: ['de'], sm: ['it'], gw: ['pt'], gq: ['es'] });
for (const l of ['de', 'nl', 'it']) assert.ok(!cov.doc_ready.includes(l), `« ${l} » ne doit pas être prêt globalement`);

for (const file of ['web/assets/jurisdictions/registry.json', 'public/registry/index.json']) {
  const reg = read(file).jurisdictions;
  const ready = reg.filter((e) => e.languages?.default === 'es' && e.languages?.doc_ready).map((e) => e.id);
  assert.deepEqual(ready.sort(), ['ec', 'es', ...ES_CCAA.filter((id) => id !== 'es-ct'), ...LATAM_ES, 'gq'].sort(), `${file} : documents prêts en espagnol (${ready})`);
  for (const e of reg) {
    const lang = e.languages?.default;
    if (!lang) continue;
    const byJur = cov.doc_ready_by_jurisdiction[e.id] || [];
    // Catalogne : documents en espagnol (fallback) tant que le catalan n'est pas prêt.
    const expected = cov.doc_ready.includes(lang) || byJur.includes(lang) || (!!e.languages.fallback && byJur.includes(e.languages.fallback));
    assert.equal(!!e.languages.doc_ready, expected, `${file} ${e.id} doc_ready`);
  }
}
console.log('doc-ready-par-territoire: PASS');

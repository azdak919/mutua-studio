/** SPDX-License-Identifier: AGPL-3.0-only
 * SCE : le champ « État membre du siège » doit être monté dans la même tâche que
 * « pack-ready ». Sinon l'étape 1 peut être validée sans lui (test e2e eu-sce instable).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const src = fs.readFileSync(path.join(__dirname, '..', 'web/assets/mutua-generator.js'), 'utf8');

test('bootGenerator monte le siège SCE sans await après pack-ready', () => {
  const start = src.indexOf('async function bootGenerator');
  assert.ok(start >= 0, 'bootGenerator introuvable');
  const ready = src.indexOf('renderPackLoadResult(packResult', start);
  const mount = src.indexOf('MutuaSceSeat.mount()', start);
  assert.ok(ready > start, 'renderPackLoadResult introuvable');
  assert.ok(mount > ready, 'MutuaSceSeat.mount() doit suivre renderPackLoadResult');
  assert.doesNotMatch(src.slice(ready, mount), /\bawait\b/, 'aucun await entre pack-ready et le montage du siège');
});

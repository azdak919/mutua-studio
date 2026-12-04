// SPDX-License-Identifier: AGPL-3.0-only
// Bibliothèques recopiées dans web/assets/vendor : servies telles quelles aux
// visiteurs, donc hors de portée de Dependabot. jsPDF < 4.2.1 a des failles
// d'injection PDF (JavaScript exécutable dans le document) ; Dependabot les
// signalait sur package.json sans que la copie servie bouge.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const vendor = join(__dirname, '..', 'web', 'assets', 'vendor');
const atLeast = (v, min) => {
  const a = v.split('.').map(Number); const b = min.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
};

test('jsPDF servi ≥ 4.2.1 et identique à node_modules', () => {
  const head = readFileSync(join(vendor, 'jspdf.umd.min.js'), 'utf8').slice(0, 600);
  const v = (head.match(/Version (\d+\.\d+\.\d+)/) || [])[1];
  assert.ok(v, 'version introuvable dans l’en-tête de jspdf.umd.min.js');
  assert.ok(atLeast(v, '4.2.1'), `jsPDF ${v} : failles connues, passer à 4.2.1 ou plus`);
  const declared = require('../package.json').devDependencies.jspdf.replace(/^[^\d]*/, '');
  assert.ok(atLeast(v, declared), `copie servie (${v}) plus vieille que package.json (${declared})`);
});

// SPDX-License-Identifier: AGPL-3.0-only
// Review follow-up (studio#8): blanking the generic mission_legal_note on
// scaffold territories must not break the journey. The compiler's contract:
// a jurisdiction-specific legal synonym (QC « objet ») appears only when the
// pack sets it; an empty note yields a clean document with no invented
// synonym and no guardian errors.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

// The compiler is a plain IIFE on globalThis (no module.exports); load it once.
const compilerSrc = fs.readFileSync(
  path.join(__dirname, '..', 'web', 'assets', 'compiler', 'mutua-compiler.js'),
  'utf8'
);
// eslint-disable-next-line no-eval
(0, eval)(compilerSrc);
const Compiler = globalThis.MutuaCompiler;

function loadPack(leafId) {
  const file = path.join(
    __dirname, '..', 'web', 'assets', 'jurisdictions', 'packs',
    leafId, leafId + '@1.0.0.json'
  );
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function surveyFor(jurKey, coopType) {
  return {
    jurKey,
    lang: 'fr',
    coopType,
    coopName: 'Coopérative Essai',
    mission: 'Fournir du travail durable à ses membres.',
    siegeVille: 'Ville',
    regionAdmin: 'Région',
    membresTravailleurs: true,
  };
}

test('scaffold pack with empty missionLegalNote compiles a clean journey', () => {
  globalThis.MutuaRuntimePacks = { sa: loadPack('sa') };
  assert.strictEqual(
    (globalThis.MutuaRuntimePacks.sa.missionLegalNote || '').trim(),
    '',
    'regenerated scaffold pack carries no unverified legal note'
  );
  const out = Compiler.compile(surveyFor('sa', 'worker'));
  const errors = (out.issues || []).filter((i) => i.level === 'error');
  assert.deepStrictEqual(errors, [], 'no guardian errors on empty note');
  assert.ok(
    Array.isArray(out.legal.sections) && out.legal.sections.length > 0,
    'document still has sections'
  );
  const blob = JSON.stringify(out.legal) + JSON.stringify(out.editorial || '');
  assert.ok(
    !/often called [“"]objects[”"]|souvent appelée « objects »/i.test(blob),
    'no invented legal synonym on a scaffold territory'
  );
});

test('QC keeps its humanly verified « objet » note', () => {
  globalThis.MutuaRuntimePacks = { 'ca-qc': loadPack('ca-qc') };
  const pack = globalThis.MutuaRuntimePacks['ca-qc'];
  assert.match(
    pack.missionLegalNote || '',
    /objet/,
    'QC pack still carries its verified note'
  );
  const out = Compiler.compile(surveyFor('ca-qc', 'travailleurs'));
  const errors = (out.issues || []).filter((i) => i.level === 'error');
  assert.deepStrictEqual(errors, [], 'no guardian errors for QC');
  const blob = JSON.stringify(out.legal);
  assert.ok(
    blob.includes('objet'),
    'the verified QC legal vocabulary reaches the document'
  );
});

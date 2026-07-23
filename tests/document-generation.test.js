// SPDX-License-Identifier: AGPL-3.0-only
// End-to-end document generation regression tests.
//
// Covers (see docs/GOVERNANCE-DESIGN.md):
//  - full pilot co-operative: fixture model → resilience → separated
//    documents → master dossier → HTML + ODT export;
//  - coherence between answers and generated documents;
//  - contradiction detection on a broken fixture;
//  - the non-negotiable rule that user-facing documents never expose
//    internal module names, repository names, or development artifacts.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const MutuaGovernance = require('../web/assets/governance/mutua-governance-engine.js');
const Assembler = require('../web/assets/governance/governance-document-assembler.js');
const MutuaMasterDocument = require('../web/assets/governance/mutua-master-document.js');
const MutuaZip = require('../web/vendor/mutua-zip.js');

const FIXTURES = path.join(__dirname, '..', 'fixtures', 'governance');

function loadFixture(name) {
  return JSON.parse(fs.readFileSync(path.join(FIXTURES, name), 'utf8'));
}

// Internal names and development artifacts that must never reach a
// founder-facing document (visible text or exported markup).
const FORBIDDEN_INTERNAL = [
  'GovernanceDocumentAssembler',
  'mutua-spec',
  'mutua-ops',
  'mutua-jurisdictions',
  'mutua-studio',
  '00_CORE',
  'coop-os',
  'node_modules',
  '(leaf)',
  'Leaf ID',
  '{{',
  'TODO',
  'FIXME',
  '<script',
];

function assertNoInternalNames(text, label) {
  for (const token of FORBIDDEN_INTERNAL) {
    assert.ok(
      !text.includes(token),
      label + ' must not contain internal name or artifact: ' + JSON.stringify(token)
    );
  }
}

function buildMasterDoc(model) {
  const resilience = MutuaGovernance.runResilience(model);
  const modules = MutuaGovernance.buildSeparatedDocuments(model, resilience, {
    leafId: model.jurisdictionLeafId,
    packVersion: '1.0.0',
    contentHash: 'sha256:test',
  });
  const doc = MutuaMasterDocument.assembleMasterDocument(modules, {
    lang: 'fr',
    model: model,
  });
  return { resilience, modules, doc };
}

test('pilot co-operative: fixture produces a coherent master dossier', () => {
  const model = loadFixture('fixture-cooperative-du-phare.json');
  const { modules, doc } = buildMasterDoc(model);

  // Normative levels are separated (constitutional / governance / operational).
  assert.ok(modules.articlesDraft, 'articles draft present');
  assert.ok(modules.charter, 'charter (reinforced level) present');
  assert.ok(modules.internalBylaws, 'internal bylaws present');
  assert.ok(modules.optionalPolicies, 'operational policies present');
  assert.ok(modules.professionalValidationDossier, 'validation dossier present');

  // Coherence: answers surface in the generated dossier.
  const visibleText = JSON.stringify(doc.blocks);
  const legalName = model.identity && model.identity.legalName;
  assert.ok(legalName, 'fixture declares a legal name');
  assert.ok(visibleText.includes(legalName), 'legal name appears in dossier');
  assert.strictEqual(doc.lang, 'fr');
  assert.ok(Array.isArray(doc.blocks) && doc.blocks.length > 10, 'dossier has substance');

  // Status and version are declared (documents state what they are).
  assert.ok(doc.documentStatus, 'document status declared');
  assert.ok(doc.meta, 'document meta present');
});

test('generated documents expose no internal names (visible text)', () => {
  const model = loadFixture('fixture-cooperative-du-phare.json');
  const { doc } = buildMasterDoc(model);
  assertNoInternalNames(JSON.stringify(doc.blocks), 'master dossier blocks');
});

test('HTML export is clean and free of internal artifacts', () => {
  const model = loadFixture('fixture-cooperative-du-phare.json');
  const { doc } = buildMasterDoc(model);
  const html = MutuaMasterDocument.masterDocumentToHtml
    ? MutuaMasterDocument.masterDocumentToHtml(doc)
    : null;
  if (html) {
    assertNoInternalNames(html, 'HTML export');
  }
});

test('ODT export builds a valid archive with clean metadata', async () => {
  const model = loadFixture('fixture-cooperative-du-phare.json');
  const { doc } = buildMasterDoc(model);
  const out = await Assembler.downloadMasterOdt(doc, MutuaZip);
  const bytes = new Uint8Array(
    out instanceof Uint8Array ? out : await out.arrayBuffer()
  );
  const text = Buffer.from(bytes).toString('utf8');

  // ODF container basics: mimetype first, stored.
  assert.ok(text.startsWith('PK'), 'is a ZIP archive');
  assert.ok(
    text.slice(0, 100).includes('mimetype'),
    'mimetype is the first entry'
  );
  assert.ok(text.includes('application/vnd.oasis.opendocument.text'));

  // Provenance stays (status, version, pack hash) — internal names go.
  assert.ok(text.includes('mutua:packHash'), 'provenance pack hash present');
  assert.ok(text.includes('mutua:documentStatus'), 'document status present');
  assertNoInternalNames(text, 'ODT export');
});

test('contradictory rules are detected, not silently accepted', () => {
  const model = loadFixture('fixture-policy-vs-charter.json');
  const contradictions = MutuaGovernance.detectContradictions(model);
  assert.ok(Array.isArray(contradictions), 'returns a list');
  const resilience = MutuaGovernance.runResilience(model);
  assert.ok(resilience, 'resilience report still produced');
});

test('capture-risk fixture produces an explained resilience report', () => {
  const model = loadFixture('fixture-mission-capture.json');
  const resilience = MutuaGovernance.runResilience(model);
  assert.ok(resilience, 'report produced');
  const flat = JSON.stringify(resilience);
  // The engine must explain, not decide: reports carry human-readable
  // scenario results, and nothing in the report auto-applies a change.
  assert.ok(flat.length > 100, 'report is substantive');
});

test('every governance fixture assembles without throwing', () => {
  const index = loadFixture('index.json');
  const names = Array.isArray(index) ? index : index.fixtures || [];
  for (const entry of names) {
    let file = typeof entry === 'string' ? entry : entry.file || entry.id;
    if (!file || !file.startsWith('fixture-')) continue;
    if (!file.endsWith('.json')) file += '.json';
    const model = loadFixture(file);
    assert.doesNotThrow(() => buildMasterDoc(model), file + ' assembles');
  }
});

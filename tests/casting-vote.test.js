// SPDX-License-Identifier: AGPL-3.0-only
// Voix prépondérante de la présidence : la clause suit le pack de la juridiction
// (required, default, optional, prohibited) et garde le défaut prudent sans règle.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

globalThis.window = globalThis;
const dir = path.join(__dirname, '..', 'web', 'assets', 'i18n', 'doc');
require(path.join(dir, 'core.js'));
const src = fs.readFileSync(path.join(__dirname, '..', 'web', 'assets', 'translate.js'), 'utf8');
const READY = JSON.parse(src.match(/var READY_DOC = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
for (const l of READY) if (l !== 'en') require(path.join(dir, l + '.js'));
const A = require('../web/assets/governance/governance-document-assembler.js');
const L = require('../web/assets/governance/mutua-legal-minimums.js');
const DI = globalThis.MutuaDocI18n;

const PACKS = path.join(__dirname, '..', 'public', 'packs');
const pack = id => JSON.parse(fs.readFileSync(path.join(PACKS, id, id + '@1.0.0.json'), 'utf8'));
globalThis.MutuaRuntimePacks = { 'ca-qc': pack('ca-qc'), 'ca-nl': pack('ca-nl'), 'ca-sk': pack('ca-sk'), 'ca-on': pack('ca-on'), 'ca-bc': pack('ca-bc'), 'ca-yt': pack('ca-yt') };

const REQ = 'In case of a tie, the person chairing the meeting has a casting vote, as the law requires ({ref}).';
const PRO = 'A tied vote means the motion is rejected. As the law requires ({ref}), the person chairing the meeting has no second or casting vote.';
const PRUDENT = 'A tied vote means the motion is rejected. The person in the role of {c} has no casting vote.';

test('les modes viennent des packs', () => {
  assert.strictEqual(A.castingVoteRule('ca-qc').mode, 'required');
  assert.strictEqual(A.castingVoteRule('qc').mode, 'required');
  assert.strictEqual(A.castingVoteRule('ca-nl').mode, 'prohibited');
  assert.strictEqual(A.castingVoteRule('ca-sk').mode, 'prohibited');
  assert.strictEqual(A.castingVoteRule('ca-on').mode, 'default');
  assert.strictEqual(A.castingVoteRule('ca-bc').mode, 'optional');
  assert.strictEqual(A.castingVoteRule('ca-yt').mode, 'unknown');
  assert.strictEqual(A.castingVoteRule('xx-none').mode, 'unknown');
  assert.deepStrictEqual(L.boardRolesFor('ca-nl').casting_vote, { mode: 'prohibited', ref: 's. 82(3)' });
  assert.strictEqual(L.boardRolesFor('xx-none').casting_vote.mode, 'unknown');
});

test('QC : clause conforme aux art. 72 et 93, en français et en anglais', () => {
  assert.strictEqual(A.castingVoteClause('ca-qc', 'fr'), 'En cas de partage des voix, la personne qui préside la réunion a voix prépondérante, comme l’exige la loi (Loi sur les coopératives, RLRQ, c. C-67.2, art. 72 et 93).');
  assert.strictEqual(A.castingVoteClause('ca-qc', 'en'), REQ.replace('{ref}', 'Cooperatives Act, CQLR, c. C-67.2, ss. 72 and 93'));
});

test('NL et SK : aucune seconde voix, article cité', () => {
  const nl = A.castingVoteClause('ca-nl', 'en');
  assert.strictEqual(nl, PRO.replace('{ref}', 'Co-operatives Act (SNL 1998, c. C-35.1), s. 82(3)'));
  assert.ok(A.castingVoteClause('ca-sk', 'en').includes('s. 116(3)'));
  assert.ok(A.castingVoteClause('ca-nl', 'fr').includes('n’a ni second vote ni voix prépondérante'));
  for (const id of ['ca-nl', 'ca-sk']) assert.ok(!/has a casting vote/.test(A.castingVoteClause(id, 'en')));
});

test('sans règle : défaut prudent inchangé', () => {
  for (const id of ['ca-yt', 'xx-none']) {
    assert.strictEqual(A.castingVoteClause(id, 'en'), PRUDENT.replace('{c}', A.humanId('board.chair', 'en')));
  }
});

test('chaque langue de document traduit les quatre clauses', () => {
  const keys = [REQ, PRO, 'In case of a tie, the person chairing the meeting has a casting vote, as the law provides ({ref}).',
    'A tied vote means the motion is rejected. The person chairing the meeting has no casting vote; the law leaves this choice to the co-operative ({ref}).'];
  for (const l of READY.filter(x => x !== 'en')) for (const k of keys) {
    const t = DI.tables[l] && DI.tables[l][k];
    assert.ok(t && t !== k && t.includes('{ref}'), `${l} : clause manquante « ${k} »`);
  }
});

test('document généré : la clause apparaît dans le dossier (QC, NL, sans règle)', () => {
  const MutuaGovernance = require('../web/assets/governance/mutua-governance-engine.js');
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'governance', 'fixture-simple-coop.json'), 'utf8'));
  const cases = [['ca-qc', 'has a casting vote, as the law requires (Cooperatives Act, CQLR, c. C-67.2, ss. 72 and 93)'],
    ['ca-nl', 'no second or casting vote'], ['xx-none', 'has no casting vote.']];
  for (const [leaf, needle] of cases) {
    const m = Object.assign({}, base, { jurisdictionLeafId: leaf });
    const res = MutuaGovernance.runResilience(m);
    const mods = MutuaGovernance.buildSeparatedDocuments(m, res, { leafId: leaf, packVersion: '1.0.0', contentHash: 'sha256:test' });
    const doc = A.assemble(mods, { lang: 'en', model: m });
    const txt = JSON.stringify(doc);
    assert.ok(txt.includes(needle), leaf + ' : clause attendue « ' + needle + ' »');
    if (leaf !== 'ca-qc') assert.ok(!txt.includes('has a casting vote, as the law'), leaf + ' : aucune voix prépondérante');
  }
});

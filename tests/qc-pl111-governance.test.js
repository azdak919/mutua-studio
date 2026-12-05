// SPDX-License-Identifier: AGPL-3.0-only
// Moteur de gouvernance, Québec (Loi sur les coopératives modifiée par la L.Q. 2026, c. 1) :
// répartition des sièges (art. 226.6), CIC (art. 16.1), ristournes (art. 148, 226.8),
// dévolution (art. 183.10) et dossier maître sans identifiants internes.
// Avant ce correctif, aucune de ces non-conformités n'était détectée.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const G = require('../web/assets/governance/mutua-governance-engine.js');
const M = require('../web/assets/governance/mutua-master-document.js');

const ROOT = path.join(__dirname, '..');

function loadQcPack() {
  const pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'web', 'assets', 'jurisdictions', 'packs', 'ca-qc', 'ca-qc@1.0.0.json'), 'utf8'));
  if (!pack.constraints.communityInterest) {
    const overlay = JSON.parse(fs.readFileSync(path.join(ROOT, 'fixtures', 'packs', 'ca-qc-pl111-overlay.json'), 'utf8'));
    pack.constraints = Object.assign({}, pack.constraints, overlay.constraints);
    pack.formOptions = Object.assign({}, pack.formOptions, { legal_minimums: overlay.legal_minimums });
  }
  return pack;
}

function setup() {
  globalThis.MutuaRuntimePacks = { 'ca-qc': loadQcPack() };
}
test.after(() => { delete globalThis.MutuaRuntimePacks; });

/** Coopérative de solidarité CIC fictive, à partir de la fixture du Phare (feuille « qc », alias de ca-qc). */
function relais(mutate) {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'fixtures', 'governance', 'fixture-cooperative-du-phare.json'), 'utf8'));
  m.identity.legalName = 'Le Relais, coopérative de solidarité (CIC)';
  m.identity.communityInterest = { enabled: true, collectivity: 'les personnes sans adresse fixe de la Gaspésie' };
  m.identity.nonProfit = true;
  m.memberClasses = [
    { id: 'users_c', canonical_id: 'user', subgroup: 'consumer', legal_label: 'Utilisateurs consommateurs', voting: true, countsInQuorum: true },
    { id: 'users_p', canonical_id: 'user', subgroup: 'producer', legal_label: 'Utilisateurs producteurs', voting: true, countsInQuorum: true },
    { id: 'workers', canonical_id: 'worker', legal_label: 'Membres travailleurs', voting: true, countsInQuorum: true },
    { id: 'support', canonical_id: 'support', legal_label: 'Membres de soutien', voting: true, countsInQuorum: true },
  ];
  const board = m.bodies.find((b) => b.canonical_id === 'board');
  board.sizeTarget = 7;
  board.seatAllocation = [
    { memberClassId: 'users_c', seats: 2 },
    { memberClassId: 'users_p', seats: 2 },
    { memberClassId: 'workers', seats: 1 },
    { memberClassId: 'support', seats: 2 },
  ];
  if (mutate) mutate(m, board);
  return m;
}

function codes(model) {
  return G.detectContradictions(model).filter((i) => i.severity === 'error').map((i) => i.code);
}

test('coopérative de solidarité CIC conforme : aucune erreur de juridiction', () => {
  setup();
  assert.deepStrictEqual(codes(relais()), []);
});

test('3 sièges de soutien sur 7 : erreur (art. 226.6 al. 3) ; administrateurs externes comptés', () => {
  setup();
  assert.ok(codes(relais((m, b) => { b.seatAllocation[1].seats = 1; b.seatAllocation[3].seats = 3; })).includes('SUPPORT_SEATS_OVER_THIRD'));
  assert.ok(codes(relais((m, b) => { b.seatAllocation[0].seats = 1; b.seatAllocation.push({ kind: 'external', seats: 1 }); })).includes('SUPPORT_SEATS_OVER_THIRD'));
  assert.ok(!codes(relais()).includes('SUPPORT_SEATS_OVER_THIRD'));
});

test('groupe sans administrateur : erreur (art. 226.6 al. 1)', () => {
  setup();
  assert.ok(codes(relais((m, b) => { b.seatAllocation[1].seats = 0; b.seatAllocation[0].seats = 4; })).includes('GROUP_WITHOUT_SEAT'));
});

test('utilisateurs sans groupe producteurs/consommateurs : avertissement', () => {
  setup();
  const issues = G.detectContradictions(relais((m) => { delete m.memberClasses[0].subgroup; }));
  assert.ok(issues.some((i) => i.code === 'USER_SUBGROUP_MISSING'));
});

test('« CIC » dans le nom sans clause de collectivité : erreur (art. 16.1)', () => {
  setup();
  assert.ok(codes(relais((m) => { m.identity.communityInterest = { enabled: false }; })).includes('CIC_ACRONYM_WITHOUT_CLAUSE'));
  assert.ok(codes(relais((m) => { m.identity.communityInterest.collectivity = ''; })).includes('CIC_COLLECTIVITY_MISSING'));
});

test('ristourne dans une CIC ou aux membres de soutien : erreur (art. 148, 226.8)', () => {
  setup();
  assert.ok(codes(relais((m) => { m.memberClasses[2].patronageEligible = true; })).includes('NON_PROFIT_WITH_PATRONAGE'));
  assert.ok(codes(relais((m) => { m.identity.communityInterest = { enabled: false }; m.identity.legalName = 'Le Relais'; m.identity.nonProfit = false; m.memberClasses[3].patronageEligible = true; })).includes('SUPPORT_PATRONAGE'));
});

test('une seule catégorie dans une coopérative de solidarité : erreur (art. 226.1)', () => {
  setup();
  assert.ok(codes(relais((m, b) => { m.memberClasses = m.memberClasses.slice(0, 2); b.seatAllocation = b.seatAllocation.slice(0, 2); })).includes('SOLIDARITY_MIN_CLASSES'));
});

test('dévolution à « un organisme à finalité comparable » : erreur, scénario non couvert (art. 183.10)', () => {
  setup();
  const bad = relais((m) => { m.dissolutionRule.assetDestination = 'autre coopérative ou organisme à finalité comparable'; });
  assert.ok(codes(bad).includes('DISSOLUTION_DESTINATION_NOT_ALLOWED'));
  const dis = G.runResilience(bad).scenarios.find((s) => s.id === 'dissolution');
  assert.notStrictEqual(dis.status, 'COVERED');
  const good = G.runResilience(relais()).scenarios.find((s) => s.id === 'dissolution');
  assert.strictEqual(good.status, 'COVERED');
});

test('dossier maître : libellés en français, alias qc résolu, provenance lue dans le pack', () => {
  setup();
  const model = relais();
  model.policyModules = [{ id: 'fin', category: 'financial', title: 'Politique financière', voluntary: false, adoptionBody: 'board', normative_level: 'policy' }];
  const res = G.runResilience(model);
  const mods = G.buildSeparatedDocuments(model, res, { leafId: 'qc', packVersion: '1.0.0', contentHash: 'sha256:local' });
  const doc = M.assembleMasterDocument(mods, { lang: 'fr', model: model });
  const text = JSON.stringify(doc.blocks);
  for (const id of ['general_assembly', 'board.secretary', 'board.chair', 'amend.mission', 'majority_board', 'sha256:local', '"solidarite"']) {
    assert.ok(!text.includes(id), 'identifiant interne visible : ' + id);
  }
  assert.ok(!/"Juridiction","qc"/.test(text), 'juridiction affichée par son identifiant');
  assert.ok(!/Adoption : board|Catégorie : financial/.test(text), 'politique affichée avec des identifiants internes');
  assert.ok(text.includes('Québec'));
  assert.ok(text.includes('Coopérative de solidarité'));
  assert.ok(text.includes('Modifier la mission'));
  assert.ok(text.includes(loadQcPack().contentHash));
});

test('clause de survie : l’alias qc donne la dévolution québécoise (art. 183.10), pas un OBNL', () => {
  const SV = require('../web/assets/governance/mutua-survival-defaults.js');
  for (const id of ['qc', 'ca-qc']) {
    const text = SV.assetLockSentence(SV.resolve(id), true);
    assert.match(text, /Conseil québécois de la coopération et de la mutualité/);
    assert.doesNotMatch(text, /sans but lucratif de même mission/);
  }
});

// SPDX-License-Identifier: AGPL-3.0-only
// Québec, Loi sur les coopératives modifiée par la L.Q. 2026, c. 1 (PL 111) :
// coopérative de solidarité exploitée dans l'intérêt d'une collectivité (CIC), sans but lucratif.
// Chaque test vise une lacune constatée en déc. 2026 (essai Unira) : avant ce correctif, le
// compilateur laissait passer en silence ristournes, nom « CIC » sans clause, 3 sièges de
// soutien sur 7, dévolution à un OBNL, « undefined » dans le siège social, etc.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

(0, eval)(fs.readFileSync(path.join(__dirname, '..', 'web', 'assets', 'compiler', 'mutua-compiler.js'), 'utf8'));
const Compiler = globalThis.MutuaCompiler;

/** Pack ca-qc reconstruit depuis mutua-jurisdictions (fusion #950). */
function loadQcPack() {
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'web', 'assets', 'jurisdictions', 'packs', 'ca-qc', 'ca-qc@1.0.0.json'), 'utf8'));
  assert.ok(pack.constraints && pack.constraints.communityInterest, 'le pack ca-qc doit inclure les contraintes PL 111');
  return pack;
}

function usePacks() {
  const qc = loadQcPack();
  globalThis.MutuaRuntimePacks = { qc: qc, 'ca-qc': qc };
}

function unira(extra) {
  return Object.assign({
    lang: 'fr', jurKey: 'qc', coopType: 'solidarite', coopName: 'Unira (CIC)',
    siegeVille: 'Québec', territoire: 'Région administrative de la Capitale-Nationale (03)',
    langue: 'français', exerciceFin: '31 mars', regionLabel: 'Capitale-Nationale',
    mission: "Fournir à ses membres utilisateurs des services de courriel, de téléphone et de textos, et du travail à ses membres travailleurs.",
    domaine: 'Services numériques et postaux',
    membresUtilisateurs: true, membresTravailleurs: true, membresSoutien: true,
    partsSociales: 1, valeurPart: 1, nbAdmin: 7, mandatAnnees: 2,
    cic: true,
    collectivite: 'les personnes en situation d’itinérance ou de grande précarité résidentielle de la Capitale-Nationale',
    sieges: { consommateurs: 2, producteurs: 2, travailleurs: 1, soutien: 2 },
  }, extra || {});
}

function md(out) { return Compiler.render.markdown(out.presentation); }
function codes(out) { return out.issues.filter((i) => i.level === 'error').map((i) => i.code || i.msg); }

test('Unira CIC : statuts sans ristourne, collectivité, groupes, dévolution, médiation, 50 %', () => {
  usePacks();
  const out = Compiler.compile(unira());
  assert.deepStrictEqual(codes(out), [], JSON.stringify(out.issues));
  assert.strictEqual(out.hardFail, false);
  const text = md(out);
  assert.doesNotMatch(text, /peuvent être attribués en ristournes/);
  assert.match(text, /s’interdit d’attribuer une ristourne/);
  assert.match(text, /se déclare à but non lucratif/);
  assert.match(text, /art\. 148 al\. 2/);
  assert.match(text, /dans l’intérêt de la collectivité suivante : les personnes en situation d’itinérance/);
  assert.match(text, /16\.1/);
  assert.match(text, /utilisateurs consommateurs/);
  assert.match(text, /utilisateurs producteurs/);
  assert.match(text, /au plus 2 sur 7/);
  assert.match(text, /Utilisateurs producteurs : 2 administrateurs/);
  assert.match(text, /aucune ristourne ne peut leur être attribuée \(art\. 226\.8 al\. 3\)/);
  assert.match(text, /solde de l’actif est dévolu à une coopérative, à une fédération, à une confédération ou au Conseil québécois de la coopération et de la mutualité/);
  assert.match(text, /À défaut de décision, il est dévolu au Conseil québécois/);
  assert.doesNotMatch(text, /solde de la réserve est dévolu/);
  assert.match(text, /modalités de recours à la médiation/);
  assert.match(text, /au moins 50 % de ses opérations totales, proportion calculée distinctement/);
  assert.match(text, /le rapport annuel en explique les raisons/);
  assert.match(text, /avant 3 ans de leur émission/);
  assert.match(text, /ne portent aucun intérêt lorsqu’elles sont émises aux membres/);
  assert.match(text, /Québec, province de Québec/);
  assert.doesNotMatch(text, /\bundefined\b|\bnull\b/);
});

test('nom avec « CIC » sans clause de collectivité : bloqué (art. 16.1)', () => {
  usePacks();
  const out = Compiler.compile(unira({ cic: false }));
  assert.ok(codes(out).includes('CIC_ACRONYM_WITHOUT_CLAUSE'), JSON.stringify(out.issues));
  assert.strictEqual(out.hardFail, true);
});

test('CIC sans collectivité nommée : bloqué (art. 9 par. 4°)', () => {
  usePacks();
  const out = Compiler.compile(unira({ collectivite: '' }));
  assert.ok(codes(out).includes('CIC_COLLECTIVITY_MISSING'));
});

test('CIC + ristournes demandées : bloqué (art. 148 al. 2)', () => {
  usePacks();
  const out = Compiler.compile(unira({ ristournes: true }));
  assert.ok(codes(out).includes('NON_PROFIT_WITH_PATRONAGE'), JSON.stringify(out.issues));
  assert.strictEqual(out.hardFail, true);
});

test('coopérative sans but lucratif (sans CIC) : interdiction de ristourne, pas de « CIC »', () => {
  usePacks();
  const out = Compiler.compile(unira({ cic: false, coopName: 'Unira', sansButLucratif: true }));
  assert.deepStrictEqual(codes(out), []);
  const text = md(out);
  assert.match(text, /s’interdit d’attribuer une ristourne/);
  assert.doesNotMatch(text, /collectivité suivante/);
});

test('coopérative ordinaire : ristournes permises, mais jamais aux membres de soutien (art. 226.8)', () => {
  usePacks();
  const out = Compiler.compile(unira({ cic: false, coopName: 'Unira' }));
  assert.deepStrictEqual(codes(out), []);
  assert.match(md(out), /Les membres de soutien n’y ont pas droit \(art\. 226\.8 al\. 3\)/);
  const bad = Compiler.compile(unira({ cic: false, coopName: 'Unira', ristournesSoutien: true }));
  assert.ok(codes(bad).includes('SUPPORT_PATRONAGE'));
});

test('3 sièges de soutien sur 7 : refusé ; 2 sur 7 : accepté (art. 226.6 al. 3)', () => {
  usePacks();
  const bad = Compiler.compile(unira({ sieges: { consommateurs: 2, producteurs: 1, travailleurs: 1, soutien: 3 } }));
  assert.ok(codes(bad).includes('SUPPORT_SEATS_OVER_THIRD'), JSON.stringify(bad.issues));
  const ext = Compiler.compile(unira({ sieges: { consommateurs: 2, producteurs: 2, travailleurs: 1, soutien: 1, externes: 1 } }));
  assert.ok(!codes(ext).includes('SUPPORT_SEATS_OVER_THIRD'));
  const ext2 = Compiler.compile(unira({ sieges: { consommateurs: 2, producteurs: 1, travailleurs: 1, soutien: 2, externes: 1 } }));
  assert.ok(codes(ext2).includes('SUPPORT_SEATS_OVER_THIRD'), 'les administrateurs des art. 81 al. 2 par. 1° et 81.1 comptent dans le tiers');
  const ok = Compiler.compile(unira());
  assert.ok(!codes(ok).includes('SUPPORT_SEATS_OVER_THIRD'));
});

test('chaque groupe présent élit au moins un administrateur (art. 226.6 al. 1)', () => {
  usePacks();
  const out = Compiler.compile(unira({ sieges: { consommateurs: 3, producteurs: 0, travailleurs: 2, soutien: 2 } }));
  assert.ok(codes(out).includes('GROUP_WITHOUT_SEAT'), JSON.stringify(out.issues));
});

test('dévolution vers un organisme sans but lucratif : bloquée (art. 183.10)', () => {
  usePacks();
  const ir = Compiler.buildIR(unira());
  const legal = Compiler.compileJurisdiction(ir);
  const art = legal.sections.find((s) => s.id === 'articles').articles.find((a) => a.title === 'Liquidation');
  art.text = 'En cas de liquidation, le solde de l’actif va à un organisme sans but lucratif de même mission.';
  const issues = Compiler.guardians.legal(ir, legal);
  assert.ok(issues.some((i) => i.code === 'LIQUIDATION_RECIPIENT'));
});

test('option municipale : aucun intérêt sur toute catégorie de parts privilégiées (LCV 573.3)', () => {
  usePacks();
  const out = Compiler.compile(unira({ optionMunicipale: true }));
  assert.deepStrictEqual(codes(out), []);
  const text = md(out);
  // Sans but lucratif (CIC) : l'interdiction totale, plus stricte, satisfait la condition municipale.
  assert.match(text, /toute catégorie de parts privilégiées, quelle que soit la personne titulaire/);
  assert.match(text, /573\.3/);
  assert.doesNotMatch(text, /sauf à une municipalité/);
  // Coopérative à but lucratif : la clause municipale remplace l'article des ristournes.
  const forProfit = Compiler.compile(unira({ optionMunicipale: true, cic: false, sansButLucratif: false }));
  const fpText = md(forProfit);
  assert.match(fpText, /toute catégorie de parts privilégiées, sauf à une municipalité/);
  assert.doesNotMatch(fpText, /Ristournes/);
  const withPatronage = Compiler.compile(unira({ optionMunicipale: true, cic: false, sansButLucratif: false, ristournes: true }));
  assert.ok(codes(withPatronage).includes('MUNICIPAL_OPTION_WITH_PATRONAGE'));
  const bad = Compiler.compile(unira({ optionMunicipale: true, interetPartsPrivilegiees: true }));
  assert.ok(codes(bad).includes('MUNICIPAL_OPTION_WITH_INTEREST'));
});

test('valeurs manquantes : jamais « undefined » ni « null » dans le document', () => {
  usePacks();
  const qc = globalThis.MutuaRuntimePacks.qc;
  const noProv = Object.assign({}, qc, { province: '', name: '' });
  globalThis.MutuaRuntimePacks = { qc: noProv };
  const out = Compiler.compile(unira({ territoire: undefined, siegeVille: undefined }));
  const text = md(out);
  assert.doesNotMatch(text, /\bundefined\b|\bnull\b/);
  assert.match(text, /à compléter/);
  assert.ok(!codes(out).includes('MISSING_VALUE_RENDERED'));
  const legal = { sections: [{ articles: [{ title: 'Siège social', text: 'Le siège social est situé à Québec, undefined.' }] }] };
  assert.ok(Compiler.guardians.missingValue(legal).some((i) => i.code === 'MISSING_VALUE_RENDERED'));
});

test('autre juridiction : aucune règle québécoise, et l’option CIC est refusée', () => {
  const sa = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'web', 'assets', 'jurisdictions', 'packs', 'sa', 'sa@1.0.0.json'), 'utf8'));
  globalThis.MutuaRuntimePacks = { sa: sa };
  const plain = Compiler.compile({ jurKey: 'sa', lang: 'fr', coopType: 'worker', coopName: 'Essai', mission: 'Fournir du travail.', siegeVille: 'Ville', membresTravailleurs: true });
  const text = md(plain);
  assert.doesNotMatch(text, /226\.8|CQCM|collectivité suivante/);
  const cic = Compiler.compile({ jurKey: 'sa', lang: 'fr', coopType: 'worker', coopName: 'Essai', mission: 'Fournir du travail.', siegeVille: 'Ville', membresTravailleurs: true, cic: true, collectivite: 'x' });
  assert.ok(codes(cic).includes('CIC_NOT_IN_PACK'));
});

test('nom qui contient déjà « coopérative » : pas de doublon', () => {
  usePacks();
  const out = Compiler.compile(unira({ coopName: 'Unira, coopérative de solidarité (CIC)' }));
  const text = md(out);
  assert.match(text, /constituée sous le nom de Unira, coopérative de solidarité \(CIC\)\./);
  assert.doesNotMatch(text, /Coopérative de solidarité Unira, coopérative/);
  assert.deepStrictEqual(codes(out), []);
});

test('pack ca-qc : contraintes PL 111 présentes (plus d’overlay)', () => {
  const pack = loadQcPack();
  assert.equal(pack.constraints.communityInterest.acronym, 'CIC');
  assert.equal(pack.constraints.nonProfit.forbidsPatronage, true);
  assert.equal(pack.constraints.supportBoardMax.fraction, '1/3');
  assert.ok(pack.constraints.liquidation.assetRecipients.length >= 4);
  assert.equal(pack.sourceCommit.slice(0, 7), 'fa06e74');
});

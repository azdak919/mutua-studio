/** SPDX-License-Identifier: AGPL-3.0-only
 * Bout en bout — Québec (ca-qc) PL 111 : champs du formulaire generate.html
 * (CIC, collectivité, sans but lucratif, option municipale, sous-groupes d'utilisateurs,
 * répartition des sièges par groupe) et masquage hors Québec.
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4181 node tests/e2e/qc-pl111.mjs
 */
import { chromium } from 'playwright';
import { openStudio, nextStep, stepCount } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const browser = await chromium.launch();
const fails = [];
const errors = [];

try {
  // 1. Hors Québec (us-tx) : les champs PL 111 restent masqués.
  const txPage = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  txPage.on('pageerror', e => errors.push('tx: ' + e.message));
  await openStudio(txPage, base, 'us-tx');
  const txStatusHidden = await txPage.locator('#pl111-status-block').isHidden();
  if (!txStatusHidden) fails.push('bloc PL 111 visible sur us-tx');
  await txPage.close();

  // 2. Québec (ca-qc) : coopérative de solidarité CIC sans but lucratif + option municipale + sièges par groupe.
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  page.on('pageerror', e => errors.push('qc: ' + e.message));
  await openStudio(page, base, 'ca-qc');
  const n = await stepCount(page);

  // Étape 1 : lieu + type solidarité
  await page.locator('#siege-ville').fill('Québec');
  const solRadio = page.locator('#coop-type-choices input[value="solidarite"]');
  if (await solRadio.count()) await solRadio.check();
  else await page.locator('#coop-type').selectOption('solidarite');
  await page.locator('#coop-type').dispatchEvent('change');
  if (!(await nextStep(page, { 'siege-ville': 'Québec' }))) fails.push('bloqué étape 1');

  // Étape 2 : nom, activité, CIC, collectivité, sans but lucratif forcé, option municipale
  if (await page.locator('#pl111-status-block').isHidden()) fails.push('bloc PL 111 masqué sur ca-qc');
  await page.locator('#coop-name').fill('Coopérative de solidarité Saint-Sauveur CIC');
  await page.locator('#domaine').fill('services alimentaires et entraide locale');
  await page.locator('#opt-cic').check();
  if (await page.locator('#cic-collectivity-row').isHidden()) fails.push('champ collectivité resté masqué après CIC');
  const npChecked = await page.locator('#opt-non-profit').isChecked();
  const npDisabled = await page.locator('#opt-non-profit').isDisabled();
  if (!npChecked || !npDisabled) fails.push('option sans but lucratif non forcée par CIC');
  await page.locator('#cic-collectivity').fill('les résidents du quartier Saint-Sauveur');
  if (await page.locator('#pl111-municipal-row').isHidden()) fails.push('option municipale masquée en solidarité QC');
  await page.locator('#opt-municipal').check();
  if (!(await nextStep(page, {}))) fails.push('bloqué étape 2');

  // Étape 3 : membres (utilisateurs + travailleurs + soutien) et sous-groupes producteurs/consommateurs
  await page.evaluate(() => {
    ['membres-utilisateurs', 'membres-travailleurs', 'membres-soutien'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
    });
  });
  if (await page.locator('#pl111-user-subgroups').isHidden()) fails.push('sous-groupes utilisateurs masqués en solidarité QC');
  if (!(await page.locator('#sub-producers').isChecked()) || !(await page.locator('#sub-consumers').isChecked())) {
    fails.push('sous-groupes producteurs/consommateurs non cochés par défaut');
  }
  if (!(await nextStep(page, {}))) fails.push('bloqué étape 3');

  // Étape 4 : 7 fondateurs + répartition des sièges (2 producteurs, 1 consommateur, 1 travailleur, 1 soutien = 5)
  const FOUNDERS = ['Alice Gagnon', 'Bruno Tremblay', 'Chloé Bouchard', 'David Roy', 'Émilie Côté', 'François Lavoie', 'Gabrielle Morin']
    .map(x => x + '; 1').join('\n');
  await page.locator('#fondateurs').fill(FOUNDERS);
  if (await page.locator('#pl111-seat-alloc').isHidden()) fails.push('répartition des sièges masquée en solidarité QC');
  await page.locator('#seats-producers').fill('2');
  await page.locator('#seats-consumers').fill('1');
  await page.locator('#seats-workers').fill('1');
  await page.locator('#seats-support').fill('1');
  await page.locator('#seats-external').fill('0');
  if (!(await nextStep(page, { fondateurs: FOUNDERS }))) fails.push('bloqué étape 4');

  // Étape 5 : vérification du modèle et du compilateur
  await page.waitForFunction(() => !!window.__mutuaMasterDoc, null, { timeout: 10_000 });
  const check = await page.evaluate(() => {
    const model = window.MutuaGovernanceUI.collectGovernanceFromForm();
    const issues = window.MutuaGovernance.detectContradictions(model);
    const govErrors = issues.filter(i => i.severity === 'error');
    const data = window.MutuaGenerator && window.MutuaGenerator.collectFormData
      ? window.MutuaGenerator.collectFormData()
      : null;
    const compiled = data && window.MutuaCompiler ? window.MutuaCompiler.compile(data) : null;
    const compiledText = compiled
      ? JSON.stringify(compiled.presentation || compiled.legal || {})
      : '';
    return {
      cic: model.identity && model.identity.communityInterest,
      nonProfit: model.identity && model.identity.nonProfit,
      subgroups: (model.memberClasses || []).filter(m => m.canonical_id === 'user').map(m => m.subgroup),
      seatAlloc: (model.bodies.find(b => b.canonical_id === 'board') || {}).seatAllocation || [],
      govErrors,
      hardFail: compiled ? compiled.hardFail : null,
      compiledText,
    };
  });

  if (!check.cic || !check.cic.enabled || !/Saint-Sauveur/.test(check.cic.collectivity)) {
    fails.push('CIC / collectivité non transmis au modèle de gouvernance');
  }
  if (!check.nonProfit) fails.push('nonProfit non transmis au modèle de gouvernance');
  if (!check.subgroups.includes('producer') || !check.subgroups.includes('consumer')) {
    fails.push('sous-groupes producteurs/consommateurs absents du modèle : ' + JSON.stringify(check.subgroups));
  }
  if (check.seatAlloc.length !== 4) {
    fails.push('répartition des sièges incomplète : ' + JSON.stringify(check.seatAlloc));
  }
  if (check.govErrors.length) {
    fails.push('erreurs de gouvernance : ' + JSON.stringify(check.govErrors));
  }
  if (check.hardFail) {
    fails.push('compilateur en hardFail');
  }
  if (check.compiledText && !/Saint-Sauveur/.test(check.compiledText)) {
    fails.push('collectivité absente du document compilé');
  }
  await page.close();
} catch (e) {
  fails.push(e.message);
}
if (errors.length) fails.push(...errors.map(e => 'erreur JS : ' + e));
await browser.close();
if (fails.length) {
  console.error('✗ ca-qc PL 111\n  ' + fails.join('\n  '));
  process.exit(1);
}
console.log('✓ ca-qc PL 111 — formulaire generate.html (CIC, collectivité, sans but lucratif, option municipale, sous-groupes, sièges par groupe) conforme');

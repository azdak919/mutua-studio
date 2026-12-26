/** SPDX-License-Identifier: AGPL-3.0-only
 * Bout en bout — Texas (us-tx) : parcours complet jusqu'aux statuts générés,
 * avec les minimums de la loi (Tex. Bus. Orgs. Code ch. 251).
 *  - conseil d'au moins 5 administrateurs (§ 251.101(b)) ;
 *  - aucune procuration (§ 251.255) ;
 *  - présidence et secrétariat jamais cumulés (§ 251.102(b)) ;
 *  - loi et source officielle citées.
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4390 node tests/e2e/texas.mjs [capture.png]
 */
import { chromium } from 'playwright';
import { openStudio, nextStep, stepCount, runOrientation } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const shot = process.argv[2];
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const fails = [];
// Sept fondateurs : le conseil (≥ 5, élu parmi les membres) laisse des membres hors du conseil.
const FOUNDERS = ['Ana Ruiz', 'Ben Cole', 'Cara Diaz', 'Dan Ford', 'Eva Gray', 'Finn Hale', 'Gia Moss'].map(x => x + '; 1').join('\n');
try {
  await openStudio(page, base, 'us-tx');
  const n = await stepCount(page);
  let orient = null;
  for (let i = 0; i < n - 1; i += 1) {
    if (!orient) orient = await runOrientation(page);
    const ok = await nextStep(page, { 'siege-ville': 'Austin', 'coop-name': 'Coopérative Essai', domaine: 'production locale', fondateurs: FOUNDERS });
    if (!ok) { fails.push(`bloqué à l'étape ${i + 1}`); break; }
  }
  await page.waitForFunction(() => !!window.__mutuaMasterDoc, null, { timeout: 10_000 });
  const r = await page.evaluate(() => {
    const m = window.__mutuaMasterDoc;
    return { text: window.GovernanceDocumentAssembler.treeToHtml(m).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') };
  });
  const t = r.text;
  if (!/251/.test(t) && !/Business Organizations Code/i.test(t)) fails.push('loi texane non citée');
  if (!/statutes\.capitol\.texas\.gov/.test(t)) fails.push('source officielle absente');
  if (/\{\{|\bundefined\b|\bNaN\b|\bTODO\b/.test(t)) fails.push('trou de modèle');
  const pack = await page.evaluate(async () => (await fetch('assets/jurisdictions/packs/us-tx/us-tx@1.0.0.json')).json());
  const lm = pack.formOptions?.legal_minimums, br = pack.formOptions?.board_roles;
  if (lm?.board_min_seats?.value !== 5) fails.push('minimum de 5 administrateurs absent');
  if (br?.proxy?.allowed !== false) fails.push('procuration non interdite');
  if (!br?.incompatible?.some(p => p.includes('chair') && p.includes('secretary'))) fails.push('cumul présidence/secrétariat non interdit');
  if (pack.depthSignal?.label !== 'enriched') fails.push('fiche non enrichie');
  const recap = await page.locator('#recap-list').innerText();
  const seats = recap.match(/(\d+)\s+(?:seats|sièges)/i);
  if (!seats || Number(seats[1]) < 5) fails.push(`conseil de ${seats ? seats[1] : '?'} sièges (minimum 5, § 251.101(b))`);
  // Cas #241 : 3 fondateurs (< minimum légal de 5) — avertissement affiché et conseil maintenu à ≥ 5.
  const page3 = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  page3.on('pageerror', e => errors.push(e.message));
  const THREE_FOUNDERS = ['Ana Ruiz', 'Ben Cole', 'Cara Diaz'].map(x => x + '; 1').join('\n');
  await openStudio(page3, base, 'us-tx');
  let orient3 = null;
  let sawWarning = false;
  let sawDisabled3 = false;
  for (let i = 0; i < n - 1; i += 1) {
    if (!orient3) orient3 = await runOrientation(page3);
    const f3 = page3.locator('.wizard-step.is-active-step #fondateurs:visible');
    if (await f3.count()) {
      await f3.fill(THREE_FOUNDERS);
      sawDisabled3 = await page3.locator('#nb-admin-3').isDisabled();
      const warnLoc = page3.locator('#board-min-warning');
      if (await warnLoc.isVisible()) {
        const wt = await warnLoc.innerText();
        if (/5/.test(wt) && /3/.test(wt)) sawWarning = true;
      }
    }
    const ok = await nextStep(page3, { 'siege-ville': 'Austin', 'coop-name': 'Coopérative Essai 3', domaine: 'production locale', fondateurs: THREE_FOUNDERS });
    if (!ok) { fails.push(`cas 3 fondateurs bloqué à l'étape ${i + 1}`); break; }
  }
  await page3.waitForFunction(() => !!window.__mutuaMasterDoc, null, { timeout: 10_000 });
  if (!sawDisabled3) fails.push('option 3 administrateurs non désactivée au Texas');
  if (!sawWarning) fails.push('avertissement de minimum légal absent avec 3 fondateurs');
  const recap3 = await page3.locator('#recap-list').innerText();
  const seats3 = recap3.match(/(\d+)\s+(?:seats|sièges)/i);
  if (!seats3 || Number(seats3[1]) < 5) fails.push(`cas 3 fondateurs : conseil de ${seats3 ? seats3[1] : '?'} sièges (minimum 5)`);
  await page3.close();

  if (shot) {
    const prev = page.locator('#preview, .preview, [data-preview], #document-preview').first();
    await (await prev.count() ? prev : page).screenshot({ path: shot });
  }
} catch (e) { fails.push(e.message); }
if (errors.length) fails.push(...errors.map(e => 'erreur JS : ' + e));
await browser.close();
if (fails.length) { console.error('✗ us-tx\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('✓ us-tx — statuts texans générés (≥ 5 administrateurs, sans procuration, présidence ≠ secrétariat)');

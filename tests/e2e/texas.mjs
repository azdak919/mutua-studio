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
  if (shot) {
    const prev = page.locator('#preview, .preview, [data-preview], #document-preview').first();
    await (await prev.count() ? prev : page).screenshot({ path: shot });
  }
} catch (e) { fails.push(e.message); }
if (errors.length) fails.push(...errors.map(e => 'erreur JS : ' + e));
await browser.close();
if (fails.length) { console.error('✗ us-tx\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('✓ us-tx — statuts texans générés (≥ 5 administrateurs, sans procuration, présidence ≠ secrétariat)');

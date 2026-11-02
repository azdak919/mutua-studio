/** SPDX-License-Identifier: AGPL-3.0-only
 * Bout en bout — Équateur (ec) : parcours complet jusqu'aux statuts générés en espagnol,
 * selon la LOEPS (Ley Orgánica de Economía Popular y Solidaria) :
 *  - document en espagnol, LOEPS et source officielle (SEPS) citées ;
 *  - conseil d'administration d'au moins 3 membres (art. 38) ;
 *  - réserve légale d'au moins 30 % des excédents (art. 50) ;
 *  - délégation de vote permise (art. 33).
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4390 node tests/e2e/ecuador.mjs [capture.png]
 */
import { chromium } from 'playwright';
import { openStudio, nextStep, stepCount, runOrientation } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const shot = process.argv[2];
const FOUNDERS = ['Ana Ruiz', 'Benito Cole', 'Carla Díaz', 'Darío Ford', 'Eva Gris', 'Fabio Hale', 'Gina Mora', 'Hugo Paz', 'Inés Vera', 'Jorge Sol', 'Lía Toro', 'Mario Rey'].map(x => x + '; 1').join('\n');
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const fails = [];
try {
  await openStudio(page, base, 'ec');
  const n = await stepCount(page);
  let orient = null;
  for (let i = 0; i < n - 1; i += 1) {
    if (!orient) orient = await runOrientation(page);
    if (!(await nextStep(page, { 'siege-ville': 'Quito', 'coop-name': 'Cooperativa Andina', domaine: 'producción local', fondateurs: FOUNDERS }))) { fails.push(`bloqué à l'étape ${i + 1}`); break; }
  }
  await page.waitForFunction(() => !!window.__mutuaMasterDoc, null, { timeout: 10_000 });
  const doc = await page.evaluate(() => ({ lang: window.__mutuaMasterDoc.lang, docLang: window.__mutuaMasterDoc.documentLanguage, html: window.GovernanceDocumentAssembler.treeToHtml(window.__mutuaMasterDoc) }));
  const t = doc.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  if (!/Econom[ií]a Popular y Solidaria/.test(t)) fails.push('LOEPS non citée');
  if (/Organic Law|Popular and Solidarity Economy/i.test(t)) fails.push('glose anglaise dans le document espagnol');
  if (!/seps\.gob\.ec/.test(t)) fails.push('source officielle SEPS absente');
  if (!/\bEstatuto|\bestatuto|Asamblea|cooperativa/i.test(t)) fails.push('document pas en espagnol');
  if (/\{\{|\bundefined\b|\bNaN\b|\bTODO\b/.test(t)) fails.push('trou de modèle');
  if (!/30\s?%/.test(t)) fails.push('réserve de 30 % (art. 50) absente');
  const pack = await page.evaluate(async () => (await fetch('assets/jurisdictions/packs/ec/ec@1.0.0.json')).json());
  const fo = pack.formOptions || {};
  if (fo.legal_minimums?.board_min_seats?.value !== 3) fails.push('minimum de 3 administrateurs absent');
  if (fo.board_roles?.proxy?.allowed !== true) fails.push('délégation (art. 33) absente');
  if (pack.depthSignal?.label !== 'enriched') fails.push('fiche non enrichie');
  const recap = await page.locator('#recap-list').innerText();
  const seats = recap.match(/(\d+)\s+(?:seats|sièges|puestos|miembros|vocales)/i);
  if (!seats || Number(seats[1]) < 3 || Number(seats[1]) > 9) fails.push(`conseil de ${seats ? seats[1] : '?'} sièges (3 à 9, art. 38)`);
  if (shot) { await page.setContent(doc.html); await page.screenshot({ path: shot }); }
} catch (e) { fails.push(e.message); }
if (errors.length) fails.push(...errors.map(e => 'erreur JS : ' + e));
await browser.close();
if (fails.length) { console.error('✗ ec\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('✓ ec — statuts équatoriens générés en espagnol (LOEPS, SEPS, conseil 3 à 9, réserve ≥ 30 %)');

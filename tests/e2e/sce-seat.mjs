/** SPDX-License-Identifier: AGPL-3.0-only
 * Bout en bout — SCE (eu-sce) avec siège en Allemagne (?seat=DE) : le questionnaire porte le siège,
 * le document cite le règlement (CE) no 1435/2003 ET la loi du siège (SCEAG, art. 8), avec les
 * règles sourcées : cinq fondateurs dans deux États (art. 2(1)), capital ≥ 30 000 € (art. 3(2)),
 * registre des coopératives et fédération de révision (§ 3 SCEAG).
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4390 node tests/e2e/sce-seat.mjs [capture.png]
 */
import { chromium } from 'playwright';
import { nextStep, stepCount, runOrientation } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const shot = process.argv[2];
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const fails = [];
const FOUNDERS = ['Anna Weber', 'Ben Koch', 'Clara Rossi', 'Dario Bianchi', 'Eva Jansen', 'Finn Wolf'].map(x => x + '; 1').join('\n');
const CASES = {
  DE: [/SCEAG/, /gesetze-im-internet\.de\/sceag/, /Genossenschaftsregister/, /Prüfungsverband/],
  ES: [/Ley 3\/2011/, /boe\.es\/buscar\/act\.php\?id=BOE-A-2011-4288/, /Registro Mercantil/],
  NL: [/Uitvoeringswet/, /wetten\.overheid\.nl\/BWBR0020302/, /handelsregister/],
  CZ: [/307\/2006 Sb\./, /e-sbirka\.cz\/sb\/2006\/307/, /§ 10/],
  DK: [/SCE-loven/, /retsinformation\.dk\/eli\/lta\/2019\/658/, /§ 14/],
  EE: [/rakendamise seadus/, /riigiteataja\.ee\/akt\/105052022010/, /§ 2/, /§ 12/],
  FI: [/906\/2006/, /finlex\.fi/, /2 §/],
  HR: [/Europske zadruge/, /narodne-novine\.nn\.hr/, /čl\. 3/],
  IS: [/92\/2006/, /althingi\.is\/lagas\/nuna\/2006092/, /9\. gr\./],
  LV: [/kooperatīvo sabiedrību likums/, /likumi\.lv\/ta\/id\/147524/, /2\. pants/],
  MT: [/Cap\. 442/, /legislation\.mt\/eli\/cap\/442/, /art\. 31/],
  IT: [/Codice civile/, /normattiva\.it/, /art\. 2511/],
  NO: [/SCE-loven/, /lovdata\.no\/dokument\/NL\/lov\/2006-06-30-50/, /§ 2/, /§ 5/],
  SE: [/2006:595/, /riksdagen\.se/, /10 §/],
  SI: [/ZZad/, /uradni-list\.si/, /56\.a člen/],
  SK: [/91\/2007 Z\. z\./, /slov-lex\.sk/, /§ 4/],
};
const CITY = { ES: 'Madrid', NL: 'Utrecht', CZ: 'Brno', DK: 'Aarhus', EE: 'Tartu', FI: 'Tampere', HR: 'Split', IS: 'Akureyri', LV: 'Rīga', MT: 'Valletta', IT: 'Bologna', NO: 'Bergen', SE: 'Göteborg', SI: 'Maribor', SK: 'Košice' };
for (const seat of Object.keys(CITY)) {
  try {
    await page.goto(base + '/web/generate.html?jur=eu-sce&seat=' + seat, { waitUntil: 'load', timeout: 30_000 });
    await page.locator('body.pack-ready').waitFor({ timeout: 20_000 });
    await page.locator('#sce-seat').waitFor({ state: 'attached', timeout: 10_000 });
    if (await page.locator('#sce-seat').inputValue() !== seat) fails.push(`siège ${seat} non présélectionné`);
    const n = await stepCount(page);
    let orient = null;
    for (let i = 0; i < n - 1; i += 1) {
      if (!orient) orient = await runOrientation(page);
      if (!await nextStep(page, { 'siege-ville': CITY[seat], 'coop-name': 'Europa SCE', domaine: 'production locale', fondateurs: FOUNDERS })) { fails.push(`${seat} : bloqué à l'étape ${i + 1}`); break; }
    }
    await page.waitForFunction(() => !!window.__mutuaMasterDoc, null, { timeout: 10_000 });
    const t = await page.evaluate(() => window.GovernanceDocumentAssembler.treeToHtml(window.__mutuaMasterDoc).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
    for (const re of [/1435\/2003/, /art\. 8/, ...CASES[seat]]) if (!re.test(t)) fails.push(`${seat} : ${re} absent`);
  } catch (e) { fails.push(seat + ' : ' + e.message); }
}
try {
  await page.goto(base + '/web/generate.html?jur=eu-sce&seat=DE', { waitUntil: 'load', timeout: 30_000 });
  await page.locator('body.pack-ready').waitFor({ timeout: 20_000 });
  await page.locator('#sce-seat').waitFor({ state: 'attached', timeout: 10_000 });
  if (await page.locator('#sce-seat').inputValue() !== 'DE') fails.push('siège DE non présélectionné');
  const n = await stepCount(page);
  let orient = null;
  for (let i = 0; i < n - 1; i += 1) {
    if (!orient) orient = await runOrientation(page);
    const ok = await nextStep(page, { 'siege-ville': 'Berlin', 'coop-name': 'Europa Genossenschaft SCE', domaine: 'production locale', fondateurs: FOUNDERS });
    if (!ok) { fails.push(`bloqué à l'étape ${i + 1}`); break; }
  }
  await page.waitForFunction(() => !!window.__mutuaMasterDoc, null, { timeout: 10_000 });
  const t = await page.evaluate(() => window.GovernanceDocumentAssembler.treeToHtml(window.__mutuaMasterDoc).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  if (!/1435\/2003/.test(t)) fails.push('règlement 1435/2003 non cité');
  if (!/SCEAG/.test(t)) fails.push('loi du siège (SCEAG) non citée');
  if (!/art\. 8/.test(t)) fails.push('art. 8 (loi du siège) absent');
  if (!/gesetze-im-internet\.de\/sceag/.test(t)) fails.push('source officielle SCEAG absente');
  if (!/30[  ,.]?000/.test(t) || !/art\. 3\(2\)/.test(t)) fails.push('capital minimum 30 000 € (art. 3(2)) absent');
  if (!/art\. 2\(1\)/.test(t)) fails.push('cinq fondateurs dans deux États (art. 2(1)) absent');
  if (!/Genossenschaftsregister/.test(t) || !/Prüfungsverband/.test(t)) fails.push('§ 3 SCEAG (registre, fédération de révision) absent');
  if (/\{\{|\bundefined\b|\bNaN\b|\bTODO\b/.test(t)) fails.push('trou de modèle');
  if (shot) {
    const prev = page.locator('#preview, .preview, [data-preview], #document-preview').first();
    await (await prev.count() ? prev : page).screenshot({ path: shot });
  }
} catch (e) { fails.push(e.message); }
if (errors.length) fails.push(...errors.map(e => 'erreur JS : ' + e));
await browser.close();
if (fails.length) { console.error('✗ eu-sce\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('✓ eu-sce · DE — règlement 1435/2003 + SCEAG (art. 8), ES, NL, CZ, DK, EE, FI, HR, IS, LV, MT, NO, SE, SI, SK, IT — loi du siège et règles sourcées');

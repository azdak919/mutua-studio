/** SPDX-License-Identifier: AGPL-3.0-only
 * Bout en bout — Allemagne (de), Pays-Bas (nl), Espagne (es), Italie (it) : statuts générés dans la
 * langue de la loi nationale, loi et source officielle citées, règles clés de la loi présentes,
 * aucune glose anglaise.
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4390 node tests/e2e/national-eu.mjs [dossier-captures]
 */
import { chromium } from 'playwright';
import { openStudio, nextStep, stepCount, runOrientation } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const shots = process.argv[2];
const FOUNDERS = ['Anna Berg', 'Ben Cole', 'Clara Diaz', 'Dario Ford', 'Eva Gris', 'Finn Hale', 'Gina Mora', 'Hugo Paz', 'Ines Vera', 'Jorge Sol'].map(x => x + '; 1').join('\n');
const CASES = {
  de: { city: 'Leipzig', name: 'Leipziger Genossenschaft eG', law: /Genossenschaftsgesetz \(GenG\)/, src: /gesetze-im-internet\.de\/geng/,
    rules: [/mindestens drei Mitglieder \(§ 4 GenG\)/, /Aufsichtsrat aus mindestens drei/, /mindestens zwei Wochen/, /Prüfungsverband/, /Genossenschaftsregister/, /Einberufungsfrist: mindestens 14 Tage/],
    native: /Satzung/, gloss: /Cooperative Act|co-operative registry|Applicable law/ },
  nl: { city: 'Utrecht', name: 'Coöperatieve Vereniging Utrecht U.A.', law: /Burgerlijk Wetboek/, src: /wetten\.overheid\.nl\/BWBR0003045/,
    rules: [/notariële akte/, /U\.A\./, /handelsregister/, /art\. 2:23b lid 1 BW/],
    native: /Statuten|coöperatie/, gloss: /Civil Code|co-operative registry|Applicable law/ },
  es: { city: 'Madrid', name: 'Cooperativa Meseta S. Coop.', law: /Ley 27\/1999/, src: /boe\.es\/buscar\/act\.php\?id=BOE-A-1999-15681/,
    rules: [/Registro de Sociedades Cooperativas/, /escritura pública/, /20 por 100 al fondo de reserva obligatorio/, /comunidad autónoma/, /al menos, por tres socios/],
    native: /Estatutos/, gloss: /Law 27\/1999|Co-operatives Act|co-operative registry|Applicable law/ },
  it: { city: 'Bologna', name: 'Cooperativa Emilia Soc. Coop.', law: /Codice civile/, src: /normattiva\.it/,
    rules: [/almeno nove/, /almeno tre soggetti/, /trenta per cento/, /atto pubblico/, /\balbo\b/],
    native: /Statuto/, gloss: /Civil Code|co-operative registry|Applicable law/ },
};
const only = process.env.JUR ? process.env.JUR.split(',') : Object.keys(CASES);
const browser = await chromium.launch();
const fails = [];
for (const jur of only) {
  const c = CASES[jur];
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await openStudio(page, base, jur);
    const n = await stepCount(page);
    let orient = null;
    for (let i = 0; i < n - 1; i += 1) {
      if (!orient) orient = await runOrientation(page);
      if (!(await nextStep(page, { 'siege-ville': c.city, 'coop-name': c.name, domaine: 'produzione locale', fondateurs: FOUNDERS }))) { fails.push(`${jur} : bloqué à l'étape ${i + 1}`); break; }
    }
    await page.waitForFunction(() => !!window.__mutuaMasterDoc, null, { timeout: 10_000 });
    const doc = await page.evaluate(() => ({ lang: window.__mutuaMasterDoc.lang, html: window.GovernanceDocumentAssembler.treeToHtml(window.__mutuaMasterDoc) }));
    const t = doc.html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    // Le bloc « avis juridique » trilingue de la couverture est volontaire ; on le retire avant de chercher des gloses.
    const body = t.replace(/Legal notice Mutua prepared[^]*?No compliance is certified automatically\./, ' ');
    if (doc.lang !== jur) fails.push(`${jur} : document en « ${doc.lang} »`);
    if (!c.native.test(t)) fails.push(`${jur} : document pas dans la langue nationale`);
    if (!c.law.test(t)) fails.push(`${jur} : loi nationale non citée`);
    if (!c.src.test(t)) fails.push(`${jur} : source officielle absente`);
    for (const re of c.rules) if (!re.test(t)) fails.push(`${jur} : règle ${re} absente`);
    if (c.gloss.test(body)) fails.push(`${jur} : glose anglaise ${body.match(c.gloss)[0]}`);
    if (/\{\{|\bundefined\b|\bNaN\b|\bTODO\b/.test(t)) fails.push(`${jur} : trou de modèle`);
    if (shots) { await page.setContent(doc.html); await page.screenshot({ path: `${shots}/statuts-${jur}.png` }); }
  } catch (e) { fails.push(`${jur} : ${e.message}`); }
  if (errors.length) fails.push(...errors.map(e => `${jur} : erreur JS : ${e}`));
  await page.close();
}
await browser.close();
if (fails.length) { console.error('✗ national-eu\n  ' + fails.join('\n  ')); process.exit(1); }
console.log(`✓ national-eu — ${only.join(', ')} : statuts dans la langue de la loi, règles clés sourcées`);

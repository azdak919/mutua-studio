/** SPDX-License-Identifier: AGPL-3.0-only
 * Régression (Québec, mobile) : cocher un type de coopérative sans ouvrir « Je ne sais pas quel type
 * choisir » affichait « Choisissez une option pour continuer. » : les questions d'orientation, même
 * repliées, étaient exigées par la validation de l'étape. Chaque type de chaque juridiction testée
 * doit passer à l'étape suivante, en mobile tactile (390 px).
 *
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:<port> node tests/e2e/type-choice-mobile.mjs [id ...]
 */
import { chromium, devices } from 'playwright';
import { openStudio, stepIndex, fillActiveStep } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const JURS = process.argv.slice(2).length ? process.argv.slice(2) : ['ca-qc', 'us-sc', 'us-ny', 'es-ct', 'il', 'ca-on'];
const fails = []; let ok = 0;
const browser = await chromium.launch();
for (const jur of JURS) {
  const ctx0 = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 390, height: 844 } });
  const p0 = await ctx0.newPage();
  await openStudio(p0, base, jur);
  const types = await p0.evaluate(() => Array.from(document.querySelectorAll('input[name="coop-type-choice"]')).map(r => r.id));
  await ctx0.close();
  if (!types.length) { fails.push(`${jur} : aucun type proposé`); continue; }
  for (const id of types) {
    const ctx = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage(); page.setDefaultTimeout(8_000);
    try {
      await openStudio(page, base, jur);
      // Aucun débordement horizontal : sinon la page dézoome et les touchers tombent à côté (ca-on).
      const sw = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      if (sw[0] > sw[1] + 1) fails.push(`${jur} · ${id} : page plus large que l'écran (${sw[0]} px pour ${sw[1]} px)`);
      // Pas d'orientation : la personne touche directement la carte du type.
      const card = page.locator(`label[for="${id}"]:visible`).first();
      if (await card.count()) await card.tap(); else await page.locator("#" + id).tap();
      if (!(await page.locator('#' + id).isChecked())) await page.locator('#' + id).check();
      const before = await stepIndex(page);
      await fillActiveStep(page, { 'siege-ville': 'Ville' });
      await page.locator('#wizard-next').tap();
      await page.waitForTimeout(100);
      if ((await stepIndex(page)) <= before) {
        const why = await page.evaluate(() => document.getElementById('wizard-feedback')?.textContent?.trim() || '');
        fails.push(`${jur} · ${id} : bloqué à l'étape ${before + 1} (« ${why} »)`);
      } else ok += 1;
    } catch (e) { fails.push(`${jur} · ${id} : ${String(e.message || e).split("\n").filter(l => /intercept|waiting for|Timeout/.test(l)).slice(0, 4).join(" / ")}`); }
    await ctx.close();
  }
}
await browser.close();
if (fails.length) { console.error(fails.map(f => '✗ ' + f).join('\n')); process.exit(1); }
console.log(`✓ choix du type en mobile : ${ok} parcours passent à l'étape suivante`);

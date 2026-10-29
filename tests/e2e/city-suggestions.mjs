/** SPDX-License-Identifier: AGPL-3.0-only
 * Régression us-sc (audit PDF, run 40945594001) : une réponse tardive du géocodeur rouvrait la liste
 * de suggestions de ville après que la personne avait quitté le champ. La liste recouvrait alors le
 * choix du type de coop et les champs suivants, interceptait les clics, et le parcours restait bloqué
 * à l'étape 1 (aucun fondateur dans le document). La réponse tardive écrasait aussi la région saisie.
 *
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:<port> node tests/e2e/city-suggestions.mjs
 */
import { chromium } from 'playwright';
import { openStudio, stepIndex, runOrientation, fillActiveStep } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const JURS = ['us-sc', 'us-nc', 'ca-on'];
const fails = [];
const browser = await chromium.launch();
for (const jur of JURS) {
  for (const delay of [250, 900]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    // Géocodeur simulé, lent et bavard (8 résultats) : la liste couvrirait le bas de l'étape 1.
    const results = Array.from({ length: 8 }, (_, i) => ({ display_name: `Greenville ${i}, Elsewhere, United States`, name: 'Greenville',
      address: { city: 'Greenville', county: `Comté ${i}`, state: 'Elsewhere' } }));
    await page.route('**/mutua-geocode-proxy.azdak.workers.dev/**', async (r) => {
      await new Promise((s) => setTimeout(s, delay));
      await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(results) });
    });
    const tag = `${jur} (géocodeur ${delay} ms)`;
    try {
      await openStudio(page, base, jur);
      await runOrientation(page).catch(() => null);
      await page.fill('#siege-ville', 'Greenville');
      await page.fill('#region-admin', 'Région saisie');
      await page.waitForTimeout(delay + 900);
      const st = await page.evaluate(() => {
        const l = document.getElementById('city-suggestions');
        return { open: !!(l && !l.hidden && l.children.length), region: document.getElementById('region-admin').value,
          city: document.getElementById('siege-ville').value };
      });
      if (st.open) fails.push(`${tag} : liste de suggestions rouverte après avoir quitté le champ ville`);
      if (st.region !== 'Région saisie') fails.push(`${tag} : région écrasée (« ${st.region} »)`);
      if (st.city !== 'Greenville') fails.push(`${tag} : ville écrasée (« ${st.city} »)`);
      const before = await stepIndex(page);
      await fillActiveStep(page, { 'siege-ville': 'Greenville' });
      await page.locator('#wizard-next').click({ timeout: 5_000 });
      await page.waitForTimeout(100);
      if ((await stepIndex(page)) <= before) fails.push(`${tag} : parcours bloqué à l'étape ${before + 1}`);
    } catch (e) {
      fails.push(`${tag} : ${String(e.message || e).split('\n')[0]}`);
    }
    await page.close();
  }
}
await browser.close();
if (fails.length) { console.error(fails.map((f) => '✗ ' + f).join('\n')); process.exit(1); }
console.log(`✓ suggestions de ville : ${JURS.length * 2} parcours, aucune liste tardive, région et ville conservées`);

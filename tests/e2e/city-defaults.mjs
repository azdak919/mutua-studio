/** SPDX-License-Identifier: AGPL-3.0-only
 * Liste de villes par défaut : champ vide → capitale et plus grandes villes (index GeoNames local),
 * filtrage par début de mot pendant la saisie, ligne « Région, Pays », dir=auto pour he/ar.
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:<port> node tests/e2e/city-defaults.mjs
 */
import { chromium } from 'playwright';
import { openStudio, runOrientation } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4391';
// [juridiction, ville attendue en tête, préfixe, ville attendue avec ce préfixe]
const CASES = [['ca-qc', 'Québec', 'lav', 'Laval'], ['ke', 'Nairobi', 'mom', 'Mombasa'], ['il', null, null, null], ['sa', null, null, null]];
const fails = [];
const browser = await chromium.launch();
for (const [jur, first, prefix, want] of CASES) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route('**/mutua-geocode-proxy.azdak.workers.dev/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  try {
    await openStudio(page, base, jur);
    await runOrientation(page).catch(() => null);
    await page.fill('#siege-ville', '');
    await page.locator('#siege-ville').blur();
    await page.locator('#siege-ville').focus();
    await page.waitForSelector('#city-suggestions:not([hidden]) li', { timeout: 5000 });
    const st = await page.evaluate(() => Array.from(document.querySelectorAll('#city-suggestions li')).map((li) => ({
      name: li.querySelector('.city-suggestions__name').textContent,
      meta: li.querySelector('.city-suggestions__meta').textContent,
      dir: li.querySelector('.city-suggestions__name').dir })));
    if (st.length < 3) fails.push(`${jur} : seulement ${st.length} ville(s) par défaut`);
    if (first && st[0].name !== first) fails.push(`${jur} : « ${st[0].name} » en tête au lieu de « ${first} »`);
    if (!st.every((x) => /, /.test(x.meta))) fails.push(`${jur} : ligne région sans « Région, Pays » (${st[0].meta})`);
    if (!st.every((x) => x.dir === 'auto')) fails.push(`${jur} : dir=auto manquant`);
    if (prefix) {
      await page.locator('#siege-ville').pressSequentially(prefix, { delay: 30 });
      await page.waitForTimeout(400);
      const names = await page.$$eval('#city-suggestions li .city-suggestions__name', (els) => els.map((e) => e.textContent));
      if (names[0] !== want) fails.push(`${jur} : « ${prefix} » → ${JSON.stringify(names)} (attendu ${want} en tête)`);
      await page.locator('#city-suggestions li button').first().click();
      const v = await page.inputValue('#siege-ville');
      if (v !== want) fails.push(`${jur} : choix non appliqué (${v})`);
    }
  } catch (e) { fails.push(`${jur} : ${String(e.message || e).split('\n')[0]}`); }
  await page.close();
}
await browser.close();
if (fails.length) { console.error(fails.map((f) => '✗ ' + f).join('\n')); process.exit(1); }
console.log(`✓ villes par défaut : ${CASES.length} juridictions (dont he/ar), filtrage par début de mot, « Région, Pays »`);

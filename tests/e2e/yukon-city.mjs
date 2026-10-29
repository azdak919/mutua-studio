/** SPDX-License-Identifier: AGPL-3.0-only
 * Régression Yukon : drapeau absent, Whitehorse absente des suggestions pour « White »
 * (Nominatim ne cherche pas par préfixe et renvoie rivières et sommets), nom et région collés,
 * alignement inégal. Vérifie ordi (1280) et mobile (390 px, tactile).
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:<port> node tests/e2e/yukon-city.mjs
 */
import { chromium, devices } from 'playwright';
import { readFileSync } from 'node:fs';
import { openStudio, runOrientation } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const shots = process.env.MUTUA_SHOTS_DIR || '';
// Réponse réelle du géocodeur pour « White, Yukon » (29 oct. 2026), plus un doublon.
const geo = JSON.parse(readFileSync(new URL('./fixtures-yukon-white.json', import.meta.url)));
geo.push(geo[0]);
const fails = [];
const browser = await chromium.launch();
for (const [label, opts] of [['ordi', { viewport: { width: 1280, height: 900 } }], ['mobile', { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } }]]) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  await page.route('**/mutua-geocode-proxy.azdak.workers.dev/**', (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(geo) }));
  try {
    await openStudio(page, base, 'ca-yt');
    const flag = await page.waitForFunction(() => {
      const i = document.querySelector('.jur-flag__img[src*="Yukon"]');
      return i && i.complete && i.naturalWidth > 0;
    }, null, { timeout: 15_000 }).then(() => true).catch(() => false);
    if (!flag) fails.push(`${label} : drapeau du Yukon absent ou non chargé`);
    await runOrientation(page).catch(() => null);
    await page.locator('#siege-ville').click();
    await page.locator('#siege-ville').fill('White');
    await page.waitForSelector('#city-suggestions li', { timeout: 5_000 });
    const st = await page.evaluate(() => [...document.querySelectorAll('#city-suggestions li button')].map((b) => {
      const n = b.querySelector('.city-suggestions__name'), m = b.querySelector('.city-suggestions__meta');
      const rn = n.getBoundingClientRect(), rm = m.getBoundingClientRect();
      return { name: n.textContent, meta: m.textContent, nl: rn.left, ml: rm.left, below: rm.top >= rn.bottom - 1,
        bold: +getComputedStyle(n).fontWeight >= 600 };
    }));
    if (shots) await page.screenshot({ path: `${shots}/apres-${label}.png` });
    const names = st.map((s) => s.name);
    if (names[0] !== 'Whitehorse') fails.push(`${label} : Whitehorse pas en premier (${names.join(' / ')})`);
    if (new Set(names).size !== names.length) fails.push(`${label} : doublons (${names.join(' / ')})`);
    if (names.some((n) => /River|Creek|Hill|Mountain/.test(n))) fails.push(`${label} : rivières ou sommets proposés (${names.join(' / ')})`);
    st.forEach((s) => {
      if (!s.below || !s.bold) fails.push(`${label} : « ${s.name} » nom et région non séparés`);
      if (s.meta.startsWith(s.name)) fails.push(`${label} : nom répété dans la région (« ${s.meta} »)`);
      if (Math.abs(s.nl - st[0].nl) > 1 || Math.abs(s.ml - st[0].nl) > 1) fails.push(`${label} : « ${s.name} » mal aligné`);
    });
  } catch (e) {
    fails.push(`${label} : ${String(e.message || e).split('\n')[0]}`);
  }
  await ctx.close();
}
await browser.close();
if (fails.length) { console.error(fails.map((f) => '✗ ' + f).join('\n')); process.exit(1); }
console.log('✓ Yukon : drapeau chargé, Whitehorse en premier, nom/région séparés et alignés (ordi + mobile)');

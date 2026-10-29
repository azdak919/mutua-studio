/** SPDX-License-Identifier: AGPL-3.0-only
 * Régression : la barre de progression restait figée à 8 % (le JS posait --progress, inutilisé
 * par le CSS). Vérifie, ordi et mobile 390 px, que la largeur et aria-valuenow suivent l'étape et
 * que la liste des étapes marque les étapes faites.
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:<port> node tests/e2e/progress-bar.mjs
 */
import { chromium, devices } from 'playwright';
import { openStudio, stepIndex, runOrientation, fillActiveStep } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const shot = process.env.MUTUA_SHOT || '';
const fails = [];
const browser = await chromium.launch();
for (const [label, opts] of [['ordi', { viewport: { width: 1280, height: 900 } }], ['mobile', { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } }]]) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  await page.route('**/mutua-geocode-proxy.azdak.workers.dev/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  try {
    await openStudio(page, base, 'ca-qc');
    await runOrientation(page).catch(() => null);
    const read = () => page.evaluate(() => {
      const b = document.getElementById('progress-bar'), t = b.parentElement;
      return { pct: Math.round(b.getBoundingClientRect().width / t.getBoundingClientRect().width * 100),
        now: t.getAttribute('aria-valuenow'), n: document.querySelectorAll('.wizard-step').length,
        done: document.querySelectorAll('.step-rail a.is-done').length };
    });
    let prev = -1;
    for (;;) {
      const i = await stepIndex(page);
      await page.waitForTimeout(400); // transition CSS
      const s = await read();
      const want = Math.round((i + 1) / s.n * 100);
      if (Math.abs(s.pct - want) > 2) fails.push(`${label} étape ${i + 1} : barre à ${s.pct} % au lieu de ${want} %`);
      if (s.now !== String(i + 1)) fails.push(`${label} étape ${i + 1} : aria-valuenow=${s.now}`);
      if (s.done !== i) fails.push(`${label} étape ${i + 1} : ${s.done} étape(s) marquée(s) faite(s) au lieu de ${i}`);
      if (shot && label === 'ordi' && i === 2) await page.screenshot({ path: shot });
      if (i + 1 >= s.n || i <= prev) break;
      prev = i;
      await fillActiveStep(page, {});
      await page.locator('#wizard-next').click({ timeout: 5_000 });
      await page.waitForTimeout(150);
      if ((await stepIndex(page)) <= i) { fails.push(`${label} : bloqué à l'étape ${i + 1}`); break; }
    }
  } catch (e) {
    fails.push(`${label} : ${String(e.message || e).split('\n')[0]}`);
  }
  await ctx.close();
}
await browser.close();
if (fails.length) { console.error(fails.map((f) => '✗ ' + f).join('\n')); process.exit(1); }
console.log('✓ barre de progression : avance à chaque étape, aria-valuenow et étapes faites corrects (ordi + mobile)');

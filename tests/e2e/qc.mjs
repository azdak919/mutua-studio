/** SPDX-License-Identifier: AGPL-3.0-only
 * Test de bout en bout — Québec (ca-qc), jusqu'au document maître (statuts + charte).
 * Serveur statique attendu à MUTUA_TEST_BASE (racine = dépôt mutua-studio).
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const LEGAL_NAME = 'Coopérative du Test Québec';

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + '/web/generate.html?jur=ca-qc', { waitUntil: 'networkidle', timeout: 30_000 });
  await page.locator('body.pack-ready').waitFor({ timeout: 20_000 });

  // Québec : formes coopératives et régions administratives locales.
  assert.equal(await page.locator('#coop-type option').count(), 6, 'QC : 5 formes coopératives + invite');
  assert.equal(await page.locator('#region-admin option').count(), 18, 'QC : 17 régions + invite');

  // Interface : ni jargon logiciel, ni avertissement juridique.
  const uiText = await page.locator('body').innerText();
  assert.ok(!/\b(Maintainer|RFC|Contributor|00_CORE)\b/.test(uiText), 'jargon visible dans Studio');
  assert.ok(!/avis juridique|not legal advice|incombe à l.utilisateur|user.s responsibility/i.test(uiText), 'avertissement visible dans Studio');

  // Parcours complet.
  const idx = () => page.evaluate(() => document.querySelector('#survey-form')._wizardApi.index);
  for (let guard = 0; guard < 30; guard += 1) {
    const before = await idx();
    const fields = page.locator('.wizard-step.is-active-step [required]:visible');
    for (let i = 0; i < await fields.count(); i += 1) {
      const f = fields.nth(i);
      const tag = await f.evaluate(n => n.tagName);
      const type = await f.getAttribute('type');
      const id = await f.getAttribute('id');
      if (tag === 'SELECT') {
        const v = await f.evaluate(n => Array.from(n.options).find(o => o.value && !o.disabled)?.value || '');
        assert.ok(v, `select #${id} sans option`);
        await f.selectOption(v);
      } else if (type === 'checkbox' || type === 'radio') {
        await f.check();
      } else {
        await f.fill(type === 'number' ? '3' : (/legal|name|nom/i.test(id || '') ? LEGAL_NAME : 'Projet collectif Mutua'));
      }
    }
    if (await page.locator('#gov-run-resilience').isVisible()) await page.locator('#gov-run-resilience').click();
    if (await page.locator('#gov-export-master-odt').isVisible()) break;
    await page.locator('#wizard-next').click();
    assert.ok((await idx()) > before, `bloqué à l'étape ${before}`);
  }
  assert.ok(await page.locator('#gov-export-master-odt').isVisible(), 'étape d\'export atteinte');
  assert.match(await page.locator('#gov-docs-preview').innerText(), /document|dossier/i);

  // Document maître (HTML = même arbre que le PDF).
  const html = await page.evaluate(() => {
    const A = window.GovernanceDocumentAssembler;
    return A.treeToHtml(window.__mutuaMasterDoc);
  });
  const doc = await page.evaluate(() => window.__mutuaMasterDoc);
  const ids = (doc.sections || []).map(s => s.id);
  const text = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');

  // Statuts et charte présents.
  for (const sid of ['identity_mission', 'legal_framework', 'membership', 'governance', 'meetings', 'amendments', 'dissolution']) {
    assert.ok(ids.includes(sid), `section ${sid} manquante`);
  }
  assert.ok(/Québec|Quebec/.test(text), 'territoire Québec nommé');

  // Avis juridique : une seule page, en page 2.
  assert.equal((html.match(/<section class="master-legal-notice"/g) || []).length, 1, 'une seule page d\'avis');
  const iCover = html.indexOf('<header class="master-cover"');
  const iNotice = html.indexOf('<section class="master-legal-notice"');
  const iToc = html.indexOf('<nav class="master-toc"');
  assert.ok(iCover >= 0 && iCover < iNotice && iNotice < iToc, 'avis juste après la couverture');
  assert.equal((text.match(/avis juridique|not legal advice/gi) || []).length, 2, 'mention « avis juridique » : titre + phrase, rien d\'autre');
  assert.ok(!/incombe à l.utilisateur|user.s responsibility/i.test(text), 'avertissement hors page 2');

  // Cohérence du plan : vocabulaire clair, pas de fausse date, pas de voix prépondérante.
  assert.ok(!/\b(Maintainer|RFC|Contributor|00_CORE|Core)\b/.test(text), 'jargon dans le document');
  assert.ok(!/tison\.pro/i.test(html), 'mention interdite');
  assert.ok(!/a voix prépondérante|casting vote/i.test(text), 'voix prépondérante');
  assert.ok(!/\{\{|TODO|FIXME|undefined|NaN/.test(text), 'gabarit non résolu');

  // Export ODT éditable.
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#gov-export-master-odt').click()]);
  assert.match(download.suggestedFilename(), /\.odt$/i);

  assert.deepEqual(errors, [], 'erreurs navigateur');
  console.log('e2e QC : OK — parcours complet, document maître, avis en page 2, export ODT');
} finally {
  await browser.close();
}

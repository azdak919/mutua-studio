/** SPDX-License-Identifier: AGPL-3.0-only
 * Bout en bout — Espagne, 17 communautés autonomes : le Studio propose le choix de la communauté
 * (ou plusieurs communautés, loi de l'État) et génère des statuts en espagnol qui citent la loi
 * propre de la communauté, sa source officielle et ses minimums (fondateurs, consejo rector).
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4390 node tests/e2e/es-ccaa.mjs [dossier-captures]
 */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { openStudio, nextStep, stepCount, runOrientation } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const shots = process.argv[2];
const FOUNDERS = ['Ana Berg', 'Blas Cole', 'Clara Diaz', 'Dario Ford', 'Eva Gris', 'Fina Hale', 'Gina Mora', 'Hugo Paz', 'Ines Vera', 'Jorge Sol'].map(x => x + '; 1').join('\n');
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const reg = JSON.parse(readFileSync(new URL('../../web/assets/jurisdictions/registry.json', import.meta.url), 'utf8')).jurisdictions;
const ids = reg.filter(e => /^es-[a-z]{2}$/.test(e.id)).map(e => e.id);
const only = process.env.JUR ? process.env.JUR.split(',') : ids;
const browser = await chromium.launch();
const fails = [];

// 1. Choisir l'Espagne mène au choix de la communauté.
{
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await openStudio(page, base, 'es');
  await page.waitForSelector('#es-ccaa', { timeout: 15_000 });
  const opts = await page.$$eval('#es-ccaa option', os => os.map(o => o.value));
  if (opts[0] !== 'es' || opts.length !== ids.length + 1) fails.push(`choix : options ${opts.join(',')}`);
  await Promise.all([page.waitForURL(/jur=es-md/), page.selectOption('#es-ccaa', 'es-md')]);
  await page.waitForSelector('#es-ccaa', { timeout: 15_000 });
  if ((await page.inputValue('#es-ccaa')) !== 'es-md') fails.push('choix : es-md non retenu');
  await page.close();
}

// 2. Statuts de chaque communauté.
for (const jur of only) {
  const pack = JSON.parse(readFileSync(new URL(`../../web/assets/jurisdictions/packs/${jur}/${jur}@1.0.0.json`, import.meta.url), 'utf8'));
  const nl = pack.formOptions.national_law;
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await openStudio(page, base, jur);
    const n = await stepCount(page);
    let orient = null;
    for (let i = 0; i < n - 1; i += 1) {
      if (!orient) orient = await runOrientation(page);
      if (!(await nextStep(page, { 'siege-ville': 'Capital', 'coop-name': 'Cooperativa Prueba', domaine: 'producción local', fondateurs: FOUNDERS }))) { fails.push(`${jur} : bloqué à l'étape ${i + 1}`); break; }
    }
    // Catalogne : le catalan n'est pas encore prêt pour les statuts ; l'espagnol doit être choisi par défaut.
    await page.waitForFunction(() => window.__mutuaMasterDoc && window.__mutuaMasterDoc.lang === 'es', null, { timeout: 10_000 }).catch(() => {});
    const doc = await page.evaluate(() => ({ lang: window.__mutuaMasterDoc.lang, html: window.GovernanceDocumentAssembler.treeToHtml(window.__mutuaMasterDoc) }));
    const t = doc.html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const body = t.replace(/Legal notice Mutua prepared[^]*?No compliance is certified automatically\./, ' ');
    if (doc.lang !== 'es') fails.push(`${jur} : document en « ${doc.lang} »`);
    if (!/Estatutos/.test(t)) fails.push(`${jur} : document pas en espagnol`);
    if (!t.includes(pack.law.name)) fails.push(`${jur} : loi propre non citée`);
    if (!t.includes(pack.law.source_url)) fails.push(`${jur} : source officielle absente`);
    for (const r of nl.rules) if (!new RegExp(esc(r.es.replace(/\.$/, ''))).test(t)) fails.push(`${jur} : règle « ${r.es.slice(0, 50)} » absente`);
    if (!t.includes('Registro de Cooperativas de')) fails.push(`${jur} : inscription au registre absente`);
    if (/Ley 27\/1999/.test(body)) fails.push(`${jur} : la loi de l'État est citée à la place de la loi propre`);
    if (/Co-operatives Act|co-operative registry|Applicable law|\(verify\)/.test(body)) fails.push(`${jur} : glose anglaise`);
    if (/\{\{|\bundefined\b|\bNaN\b|\bTODO\b/.test(t)) fails.push(`${jur} : trou de modèle`);
    if (shots) { await page.setContent(doc.html); await page.screenshot({ path: `${shots}/statuts-${jur}.png` }); }
  } catch (e) { fails.push(`${jur} : ${e.message}`); }
  if (errors.length) fails.push(...errors.map(e => `${jur} : erreur JS : ${e}`));
  await page.close();
}
await browser.close();
if (fails.length) { console.error('✗ es-ccaa\n  ' + fails.join('\n  ')); process.exit(1); }
console.log(`✓ es-ccaa — choix de la communauté ; ${only.length} communautés : statuts en espagnol, loi propre et minimums sourcés`);

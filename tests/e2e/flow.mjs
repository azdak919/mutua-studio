/** SPDX-License-Identifier: AGPL-3.0-only
 * Parcours Studio partagé par les tests de bout en bout et les captures.
 */
export async function fillActiveStep(page, values = {}) {
  const fields = page.locator('.wizard-step.is-active-step [required]:visible');
  for (let i = 0; i < await fields.count(); i += 1) {
    const f = fields.nth(i);
    const tag = await f.evaluate(n => n.tagName);
    const type = await f.getAttribute('type');
    const id = (await f.getAttribute('id')) || '';
    if (tag === 'SELECT') {
      const cur = await f.inputValue();
      if (cur) continue;
      const v = await f.evaluate(n => Array.from(n.options).find(o => o.value && !o.disabled)?.value || '');
      if (!v) throw new Error(`select #${id} sans option utilisable`);
      await f.selectOption(v);
    } else if (type === 'radio') {
      const name = await f.getAttribute('name');
      const any = await page.locator(`input[type=radio][name="${name}"]:checked`).count();
      if (!any) await f.check();
    } else if (type === 'checkbox') {
      await f.check();
    } else if (!(await f.inputValue())) {
      await f.fill(values[id] || (type === 'number' ? '3' : 'Projet collectif'));
    }
  }
  // Champs facultatifs fournis explicitement (ex. membres fondateurs).
  for (const [id, v] of Object.entries(values)) {
    const f = page.locator(`.wizard-step.is-active-step #${id}:visible`);
    if (await f.count() && !(await f.inputValue())) await f.fill(v);
  }
}

export async function stepIndex(page) {
  return page.evaluate(() => document.querySelector('#survey-form')._wizardApi.index);
}

export async function stepCount(page) {
  return page.evaluate(() => document.querySelector('#survey-form')._wizardApi.steps.length);
}

/** Avance d'une étape (remplit ce qui manque). Retourne false si bloqué. */
export async function nextStep(page, values) {
  const before = await stepIndex(page);
  await fillActiveStep(page, values);
  await page.locator('#wizard-next').click();
  await page.waitForTimeout(50);
  return (await stepIndex(page)) > before;
}

export async function openStudio(page, base, jur) {
  // « load », pas « networkidle » : le drapeau (Wikimedia, jsDelivr, flagcdn)
  // part après le chargement du pack et peut rester sans réponse. Le parcours
  // est prêt quand body.pack-ready est posé, une fois l'assistant initialisé.
  await page.goto(base + '/web/generate.html?jur=' + encodeURIComponent(jur), { waitUntil: 'load', timeout: 30_000 });
  await page.locator('body.pack-ready').waitFor({ timeout: 20_000 });
}

/** Questionnaire d'orientation : répond (première option partout) et renvoie le résultat. */
export async function runOrientation(page) {
  // Forme juridique unique : pas de questionnaire (rien à choisir).
  const single = await page.evaluate(() => {
    const host = document.getElementById('orientation-host');
    if (host?.dataset.single === '1') return true;
    const l = window.MutuaOrient.leafOf(new URLSearchParams(location.search).get('jur'));
    // Portée avec forme unique : la question de portée reste, aucun type à départager.
    return !!(l && l.scope && Array.isArray(l.scope.stay) && l.scope.stay.length && (l.types || []).length < 2);
  });
  if (single) {
    return page.evaluate(() => {
      const leaf = window.MutuaOrient.leafOf(new URLSearchParams(location.search).get('jur'));
      const sel = document.getElementById('coop-type');
      const opts = sel ? Array.from(sel.options).filter(o => o.value).map(o => o.value) : [];
      return { single: true, leafTypes: (leaf.types || []).length, packTypes: opts, value: sel ? sel.value : '',
        scope: !!(leaf.scope && leaf.scope.stay && leaf.scope.stay.length),
        visible: !!document.querySelector('#orientation'),
        scopeShown: !!document.querySelector('#orientation fieldset.orientation__scope') };
    });
  }
  const box = page.locator('#orientation');
  if (!(await box.isVisible().catch(() => false))) return null;
  await box.locator('summary').click();
  const qs = box.locator('fieldset.orientation__q');
  // Portée : la première option reste sur la fiche courante (ex. « plusieurs communautés »).
  const scope = box.locator('fieldset.orientation__scope');
  // Aiguillage pur (aucune option « rester », ex. Australie) : questions et bouton cachés,
  // chaque choix de portée doit mener à la fiche d'un État ou territoire.
  const pureRouter = await page.evaluate(() => {
    const l = window.MutuaOrient.leafOf(new URLSearchParams(location.search).get('jur'));
    return !!(l && l.scope && Array.isArray(l.scope.stay) && !l.scope.stay.length);
  });
  if (await scope.count() && pureRouter) {
    const radios = scope.locator('input[type=radio]');
    const hiddenQs = await qs.evaluateAll(ns => ns.every(n => n.hidden));
    const links = [];
    for (let i = 0; i < await radios.count(); i += 1) {
      await radios.nth(i).check();
      const go = box.locator('.orientation__redirect-go');
      links.push({ option: await radios.nth(i).getAttribute('value'), jur: await go.getAttribute('data-jur'),
        href: await go.getAttribute('href'), visible: await go.isVisible() });
    }
    return page.evaluate(({ hiddenQs, links }) => {
      const leaf = window.MutuaOrient.leafOf(new URLSearchParams(location.search).get('jur'));
      return { router: true, scope: true, hiddenQs, links,
        expected: Object.fromEntries((leaf.scope.redirects || []).map(r => [r.option, r.jur])),
        submitHidden: document.querySelector('#orientation .orientation__submit').hidden };
    }, { hiddenQs, links });
  }
  if (await scope.count()) await scope.locator('input[type=radio]').first().check();
  for (let i = 0; i < await qs.count(); i += 1) await qs.nth(i).locator('input[type=radio]').first().check();
  await box.locator('.orientation__submit').click();
  await box.locator('.orientation__result:not([hidden])').waitFor({ timeout: 5_000 });
  return page.evaluate(() => {
    const host = document.getElementById('orientation-host');
    const leaf = window.MutuaOrient.leafOf(new URLSearchParams(location.search).get('jur'));
    return {
      questions: document.querySelectorAll('#orientation fieldset.orientation__q').length,
      scope: !!document.querySelector('#orientation fieldset.orientation__scope'),
      recommended: host.dataset.recommended, alternative: host.dataset.alternative || '',
      why: document.querySelector('.orientation__why')?.textContent || '',
      value: document.getElementById('coop-type').value,
      allowed: leaf.types.map(t => t.id), irOf: Object.fromEntries(leaf.types.map(t => [t.id, t.ir])),
      lang: document.documentElement.lang,
    };
  });
}

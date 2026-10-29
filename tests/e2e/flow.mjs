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
    } else if (type === 'checkbox' || type === 'radio') {
      await f.check();
    } else if (!(await f.inputValue())) {
      await f.fill(values[id] || (type === 'number' ? '3' : 'Projet collectif'));
    }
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
  await page.goto(base + '/web/generate.html?jur=' + encodeURIComponent(jur), { waitUntil: 'networkidle', timeout: 30_000 });
  await page.locator('body.pack-ready').waitFor({ timeout: 20_000 });
}

/** SPDX-License-Identifier: AGPL-3.0-only
 * « I don't know which type to choose » : l'option s'ouvre au clic (ordinateur et mobile),
 * rien ne la recouvre et un double-clic ne sélectionne pas son texte (ce qui faisait
 * apparaître par-dessus le bouton flottant d'IA du navigateur).
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:<port> node tests/e2e/orientation-click.mjs
 */
import { chromium } from 'playwright';
const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const fail = (m) => { console.error('✗ ' + m); process.exit(1); };
const b = await chromium.launch();
try {
  for (const [name, vp, touch] of [['ordinateur 1440', { width: 1440, height: 900 }, false], ['tablette 1024', { width: 1024, height: 768 }, false], ['mobile 390', { width: 390, height: 844 }, true]]) {
    for (const jur of ['ke', 'ca-qc']) {
      const ctx = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch });
      const p = await ctx.newPage();
      await p.goto(base + '/web/generate.html?jur=' + jur + '&lang=en');
      await p.waitForSelector('body.pack-ready', { timeout: 30000 });
      const s = p.locator('summary.orientation__summary').first();
      await s.scrollIntoViewIfNeeded();
      const top = await s.evaluate((e) => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + Math.min(40, r.width / 2), r.y + r.height / 2); return e.contains(t); });
      if (!top) fail(name + ' ' + jur + ' : option recouverte');
      const h = await s.evaluate((e) => e.getBoundingClientRect().height);
      if (h < 32) fail(name + ' ' + jur + ' : cible trop petite (' + h + ' px)');
      await s.dblclick();
      const sel = await p.evaluate(() => String(window.getSelection()));
      if (sel.trim()) fail(name + ' ' + jur + ' : le double-clic sélectionne « ' + sel + ' »');
      await p.evaluate(() => { const d = document.querySelector('summary.orientation__summary').closest('details'); d.open = false; });
      if (touch) await s.tap(); else await s.click();
      const open = await s.evaluate((e) => e.closest('details').open);
      if (!open) fail(name + ' ' + jur + ' : l’option ne s’ouvre pas');
      if (process.env.MUTUA_SHOTS && jur === 'ca-qc') await p.screenshot({ path: process.env.MUTUA_SHOTS + '/orientation-' + vp.width + '.png' });
      await ctx.close();
    }
  }
  console.log('orientation-click : OK');
} finally { await b.close(); }

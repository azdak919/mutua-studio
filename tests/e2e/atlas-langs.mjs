// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Atlas de l’accueil, une page par langue de l’interface (index.html?lang=X) :
 *  - la page est dans la langue demandée (lang, dir) ;
 *  - aucun libellé de l’accueil n’est resté en anglais ni en français ;
 *  - les noms génériques (Union africaine, fédéral, multi-États, SCE) sont traduits ;
 *  - un motif « Bientôt » qui n’existe pas dans la langue porte son propre attribut lang.
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4181 node tests/e2e/atlas-langs.mjs [langue ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
globalThis.window = globalThis;
createRequire(import.meta.url)('../../web/assets/i18n/hub.js');
const H = globalThis.MutuaHubI18n;
const src = fs.readFileSync(path.join(root, 'web', 'assets', 'translate.js'), 'utf8');
const ui = src.match(/var READY_UI = ([^;]*);/)[1].match(/'([a-z]{2,3})'/g).map(s => s.slice(1, -1));
const langs = process.argv.slice(2).length ? process.argv.slice(2) : ui;
const RTL = ['ar', 'he'];
const GENERIC = ['African Union', 'federal', 'multi-State co-operatives', 'European Cooperative Society (SCE)'];

const browser = await chromium.launch();
let bad = 0;
for (const l of langs) {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(`${base}/index.html?lang=${l}`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelectorAll('#studio-ready-list > *').length > 1, null, { timeout: 15000 });
  const R = await page.evaluate(() => {
    const texts = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const el = n.parentElement; const s = n.textContent.trim();
      if (!s || !el || el.closest('script,style,[hidden]')) continue;
      texts.push({ s, lang: el.closest('[lang]').getAttribute('lang') });
    }
    const attrs = [...document.querySelectorAll('[placeholder],[aria-label],[title]')].flatMap(e => ['placeholder', 'aria-label', 'title'].map(a => e.getAttribute(a)).filter(Boolean));
    return { html: document.documentElement.lang, dir: document.documentElement.dir, title: document.title, texts, attrs,
      places: [...document.querySelectorAll('#studio-ready-list .font-medium')].map(e => e.textContent) };
  });
  let here = 0;
  const fail = m => { bad++; here++; console.log(`✗ ${l} : ${m}`); };
  if (R.html !== l) fail(`page en ${R.html}`);
  if ((RTL.includes(l) ? 'rtl' : 'ltr') !== R.dir) fail(`sens ${R.dir}`);
  errs.forEach(e => fail(`erreur JS ${e}`));
  if (l !== 'en') {
    const T = H[l] || {};
    const leaks = (k, v) => [k, H.fr[k]].filter(x => x && x !== v && !(l === 'fr' && x === H.fr[k]));
    for (const k of Object.keys(H.fr)) {
      const v = T[k];
      for (const x of leaks(k, v)) {
        const seen = R.texts.some(t => t.s.includes(x) && t.lang === l && x.length > 3 && !GENERIC.includes(k) || t.s === x && t.lang === l) || R.attrs.includes(x) || R.title === x;
        if (seen) fail(`« ${x} » resté non traduit`);
      }
    }
    for (const k of GENERIC) {
      const v = T[k];
      if (!R.places.some(p => p.includes(v))) fail(`nom générique absent : ${v}`);
      if (v !== k && R.places.some(p => p.includes(k === 'federal' ? '(federal)' : k))) fail(`nom générique en anglais : ${k}`);
    }
  }
  if (!here) console.log(`✓ ${l}`);
  await page.close();
}
await browser.close();
console.log(`\n${langs.length} langue(s), ${bad} problème(s).`);
process.exit(bad ? 1 : 0);

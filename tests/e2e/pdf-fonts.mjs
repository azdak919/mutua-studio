// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Polices des PDF : pour chaque langue demandée, parcours complet (Québec), document principal
 * dans cette langue, puis
 *  - PDF direct (jsPDF + polices Noto embarquées) : polices incorporées (pdffonts), texte extractible ;
 *  - PDF par impression HTML (Chromium) : polices Noto déclarées et incorporées ;
 *  - capture PNG d'une page de chaque PDF (pdftoppm) dans MUTUA_SHOTS (défaut : ./shots/fonts).
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4391 MUTUA_SHOTS=/workspace/shots/fonts node tests/e2e/pdf-fonts.mjs hi he ar th ja
 * Requiert poppler-utils (pdffonts, pdftotext, pdftoppm).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { openStudio, stepCount, nextStep, runOrientation } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const out = process.env.MUTUA_SHOTS || path.resolve('shots/fonts');
const PAGE = Number(process.env.MUTUA_SHOT_PAGE || 3);
fs.mkdirSync(out, { recursive: true });
const langs = process.argv.slice(2).length ? process.argv.slice(2) : ['hi', 'he', 'ar', 'th', 'ja'];
// Police Noto attendue et un mot de la table du document (preuve que le texte est dans la langue).
const EXPECT = { hi: ['Devanagari', 'सदस्य'], he: ['Hebrew', 'חבר'], ar: ['Arabic', 'الأعضاء'], th: ['Thai', 'สมาชิก'], ja: ['JP', '組合員'], ko: ['KR', '조합원'], zh: ['SC', '成员'] };
const FOUNDERS = 'Anna Puig; 2\nJordi Vila; 1\nMarta Soler; 1';
// Comparaison tolérante : formes de présentation arabes (NFKC), espaces et marques bidi ajoutés à l’extraction.
const norm = t => t.normalize('NFKC').replace(/[\s\u200e\u200f\u202a-\u202e]/g, '');
const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await openStudio(page, base, 'ca-qc');
const n = await stepCount(page);
let orient = false;
for (let i = 0; i < n - 1; i += 1) {
  if (!orient) { await runOrientation(page); orient = true; }
  if (!(await nextStep(page, { 'siege-ville': 'Montréal', 'coop-name': 'Coopérative Essai', domaine: 'production locale', fondateurs: FOUNDERS }))) throw new Error('parcours bloqué');
}
let bad = 0;
for (const l of langs) {
  let here = 0;
  const fail = m => { bad++; here++; console.log(`✗ ${l} : ${m}`); };
  const res = await page.evaluate(async (l) => {
    const sel = document.getElementById('doc-primary-lang');
    if (![...sel.options].some(o => o.value === l)) sel.add(new Option(l, l));
    sel.value = l;
    const m = window.buildMasterNow();
    const A = window.GovernanceDocumentAssembler;
    const fonts = await A.loadPdfFonts(m);
    const pdf = fonts && A.renderPdf(m, window.jspdf, fonts);
    const b64 = pdf ? pdf.output('datauristring').split(',')[1] : null;
    return { lang: m.lang, fallback: m.docFallback || '', b64, need: fonts ? Object.keys(fonts.need) : null, html: A.treeToHtml(m) };
  }, l);
  if (res.lang !== l) fail(`document rendu en ${res.lang} (repli ${res.fallback})`);
  const [fam, word] = EXPECT[l] || ['', ''];
  // 1. PDF direct
  if (!res.b64) { fail('pas de PDF direct (police manquante)'); continue; }
  const direct = path.join(out, `${l}-direct.pdf`);
  fs.writeFileSync(direct, Buffer.from(res.b64, 'base64'));
  const pf = run('pdffonts', [direct]);
  if (!new RegExp('Noto' + '\\S*' + fam, 'i').test(pf) && !/devanagari|thai/i.test(fam)) fail(`PDF direct : police Noto ${fam} non incorporée`);
  const txt = run('pdftotext', ['-enc', 'UTF-8', direct, '-']);
  if (word && !norm(txt).includes(norm(word))) fail(`PDF direct : « ${word} » non extractible`);
  run('pdftoppm', ['-png', '-r', '80', '-f', String(PAGE), '-l', String(PAGE), '-singlefile', direct, path.join(out, `${l}-direct-p${PAGE}`)]);
  // 2. Impression HTML (même arbre) → PDF Chromium
  const pp = await ctx.newPage();
  await pp.goto(base + '/web/generate.html?jur=ca-qc', { waitUntil: 'domcontentloaded' });
  await pp.setContent(res.html, { waitUntil: 'networkidle' });
  await pp.evaluate(() => document.fonts.ready);
  const printed = path.join(out, `${l}-print.pdf`);
  await pp.pdf({ path: printed, preferCSSPageSize: true, printBackground: true });
  await pp.close();
  const pf2 = run('pdffonts', [printed]);
  if (!new RegExp('Noto' + '\\S*' + (fam === 'JP' || fam === 'KR' || fam === 'SC' ? '(JP|KR|SC|CJK)' : fam), 'i').test(pf2)) fail(`impression : police Noto ${fam} non incorporée\n${pf2}`);
  if (word && !norm(run('pdftotext', ['-enc', 'UTF-8', printed, '-'])).includes(norm(word))) fail(`impression : « ${word} » non extractible`);
  run('pdftoppm', ['-png', '-r', '80', '-f', String(PAGE), '-l', String(PAGE), '-singlefile', printed, path.join(out, `${l}-print-p${PAGE}`)]);
  if (!here) console.log(`✓ ${l} (polices : ${res.need.join(', ')})`);
}
errors.forEach(e => { bad++; console.log('✗ erreur JS', e); });
await browser.close();
console.log(`\n${langs.length} langue(s), ${bad} problème(s). Fichiers : ${out}`);
process.exit(bad ? 1 : 0);

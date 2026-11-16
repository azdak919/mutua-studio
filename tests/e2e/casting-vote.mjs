/** SPDX-License-Identifier: AGPL-3.0-only
 * Voix prépondérante de la présidence selon la loi du pack : génère le PDF pour
 * QC (imposée, art. 72 et 93), NL (interdite, s. 82(3)) et YT (pack sans règle : défaut prudent)
 * et vérifie la clause dans le texte du document.
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:<port> node tests/e2e/casting-vote.mjs
 * Requiert pdftotext (poppler-utils).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { openStudio } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mutua-casting-'));
const norm = s => s.replace(/-\n/g, '').replace(/\s+/g, ' ').replace(/[’']/g, "'");

async function generate(page, jur) {
  await openStudio(page, base, jur);
  const r = await page.evaluate(async () => {
    const set = (id, v) => { const e = document.getElementById(id); if (!e) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    set('coop-name', 'Coop Essai'); set('siege-ville', 'Ville');
    const m = window.buildMasterNow();
    const A = window.GovernanceDocumentAssembler;
    let pdf = A.renderPdf(m, window.jspdf);
    if (!pdf && A.loadPdfFonts) { const f = await A.loadPdfFonts(m).catch(() => null); if (f) pdf = A.renderPdf(m, window.jspdf, f); }
    const jurKey = new URLSearchParams(location.search).get('jur');
    return { lang: m.lang, rule: A.castingVoteRule(jurKey), expected: A.castingVoteClause(jurKey, m.lang), pdf: pdf ? pdf.output('datauristring').split(',')[1] : null };
  });
  if (!r.pdf) throw new Error('PDF non produit : ' + jur);
  const file = path.join(tmp, jur + '.pdf');
  fs.writeFileSync(file, Buffer.from(r.pdf, 'base64'));
  r.txt = norm(execFileSync('pdftotext', [file, '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  r.expected = norm(r.expected);
  return r;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.route('**/mutua-geocode-proxy.azdak.workers.dev/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
// Le passage NL a déjà expiré en CI pendant que le drapeau Wikimedia ne répondait pas.
// On laisse ces requêtes ouvertes : l'ouverture doit quand même aboutir.
await page.route(/upload\.wikimedia\.org|cdn\.jsdelivr\.net|flagcdn\.com/, () => {});
try {
  const qc = await generate(page, 'ca-qc');
  ok(qc.rule.mode === 'required', 'QC : mode attendu required, reçu ' + qc.rule.mode);
  ok(qc.txt.includes(qc.expected), 'QC : clause absente du PDF : ' + qc.expected);
  ok(qc.lang === 'fr' ? /voix prépondérante, comme l'exige la loi \(Loi sur les coopératives, RLRQ, c\. C-67\.2, art\. 72 et 93\)/.test(qc.txt)
    : /casting vote, as the law requires \(Cooperatives Act, CQLR, c\. C-67\.2, ss\. 72 and 93\)/.test(qc.txt), 'QC : art. 72 et 93 non cités');

  const nl = await generate(page, 'ca-nl');
  ok(nl.rule.mode === 'prohibited', 'NL : mode attendu prohibited, reçu ' + nl.rule.mode);
  ok(nl.txt.includes(nl.expected), 'NL : clause absente du PDF : ' + nl.expected);
  ok(nl.lang !== 'en' || /no second or casting vote/.test(nl.txt), 'NL : interdiction de la seconde voix absente');
  ok(/82\(3\)/.test(nl.txt), 'NL : s. 82(3) non cité');
  ok(!/has a casting vote/.test(nl.txt), 'NL : voix prépondérante accordée alors que la loi l’interdit');

  const yt = await generate(page, 'ca-yt');
  ok(yt.rule.mode === 'unknown', 'YT : pack sans règle attendu, reçu ' + yt.rule.mode);
  ok(yt.txt.includes(yt.expected), 'YT : défaut prudent absent du PDF : ' + yt.expected);
  ok(/A tied vote means the motion is rejected\./.test(yt.txt) && !/has a casting vote/.test(yt.txt), 'YT : défaut prudent (égalité = rejet) attendu');
} catch (e) {
  fails.push(String(e && e.stack || e));
} finally {
  await browser.close();
}
if (fails.length) { console.error('ÉCHEC voix prépondérante :\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('OK voix prépondérante : QC (imposée), NL (interdite), YT (défaut prudent)');

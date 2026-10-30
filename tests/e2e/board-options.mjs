/** SPDX-License-Identifier: AGPL-3.0-only
 * Postes du conseil et règles optionnelles : chaque option cochée met sa clause dans le PDF,
 * décochée l'enlève ; les postes exigés par la loi ne se retirent pas ; un titre renommé apparaît
 * dans le PDF ; la résilience du modèle par défaut est de 20/20.
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:<port> node tests/e2e/board-options.mjs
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
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mutua-board-'));

async function setForm(page, s) {
  await page.evaluate((s) => {
    const set = (id, v) => { const e = document.getElementById(id); if (!e) return; if (e.type === 'checkbox') { if (!e.disabled) e.checked = v; } else e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); e.dispatchEvent(new Event('input', { bubbles: true })); };
    set('coop-name', 'Whitewood Coop'); set('siege-ville', 'Whitehorse');
    for (const [k, v] of Object.entries(s)) set(k, v);
  }, s);
}
/** PDF (texte, sans césures de mise en page) et rapport de résilience pour l'état du formulaire. */
async function pdfText(page, name) {
  const r = await page.evaluate(async () => {
    const m = window.buildMasterNow();
    const A = window.GovernanceDocumentAssembler;
    let pdf = A.renderPdf(m, window.jspdf);
    if (!pdf && A.loadPdfFonts) { const f = await A.loadPdfFonts(m).catch(() => null); if (f) pdf = A.renderPdf(m, window.jspdf, f); }
    const model = window.MutuaGovernanceUI.collectGovernanceFromForm();
    const rep = window.MutuaGovernance.runResilience ? window.MutuaGovernance.runResilience(model) : null;
    const res = rep && (rep.results || rep.scenarios || rep);
    const list = Array.isArray(res) ? res : [];
    return { pdf: pdf ? pdf.output('datauristring').split(',')[1] : null, covered: list.filter(x => x.status === 'COVERED').length, total: list.length,
      gaps: list.filter(x => x.status !== 'COVERED').map(x => x.id) };
  });
  if (!r.pdf) throw new Error('PDF non produit (' + name + ')');
  const file = path.join(tmp, name + '.pdf');
  fs.writeFileSync(file, Buffer.from(r.pdf, 'base64'));
  const txt = execFileSync('pdftotext', [file, '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).replace(/-\n/g, '').replace(/\s+/g, ' ');
  return { txt, covered: r.covered, total: r.total, gaps: r.gaps };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.route('**/mutua-geocode-proxy.azdak.workers.dev/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
try {
  // 1. Yukon (anglais) : défaut prudent sur les postes, procuration interdite par la loi.
  await openStudio(page, base, 'ca-yt');
  await page.evaluate(() => window.MutuaGovernanceUI.applyRoleLaw());
  const yt = await page.evaluate(() => ({
    chair: document.getElementById('role-on-chair').disabled, sec: document.getElementById('role-on-secretary').disabled,
    treas: document.getElementById('role-on-treasurer').disabled, vice: document.getElementById('role-on-vice_chair').disabled,
    allOn: ['chair', 'vice_chair', 'secretary', 'treasurer'].every(r => document.getElementById('role-on-' + r).checked), proxy: document.getElementById('gov-proxy').disabled,
  }));
  ok(yt.chair && yt.sec && yt.treas, 'YT : présidence, secrétariat et trésorerie doivent être verrouillés (défaut prudent)');
  ok(!yt.vice, 'YT : vice-présidence doit rester facultative');
  ok(yt.allOn, 'YT : les quatre postes doivent être cochés d’office');
  ok(yt.proxy, 'YT : procuration doit être désactivée (s. 20(3)(b))');
  // Décocher un poste obligatoire ne le retire pas du modèle.
  await page.evaluate(() => { const e = document.getElementById('role-on-chair'); e.disabled = false; e.checked = false; });
  const kept = await page.evaluate(() => window.MutuaGovernanceUI.collectGovernanceFromForm().roles.some(r => r.canonical_id === 'board.chair'));
  ok(kept, 'YT : le poste obligatoire de présidence ne doit pas pouvoir être retiré');

  // Toutes les options cochées.
  await setForm(page, { 'gov-discipline-full': true, 'gov-dormancy': true, 'gov-staggered': true, 'role-on-vice_chair': true });
  let on = await pdfText(page, 'yt-on');
  ok(on.covered === on.total && on.total >= 20, `YT : résilience ${on.covered}/${on.total}, lacunes ${on.gaps.join(', ')}`);
  ok(/panel of 3 members who do not sit on the board/.test(on.txt), 'YT : clause du comité d’appel absente alors que cochée');
  ok(/sister co-operative/.test(on.txt), 'YT : clause de dormance absente alors que cochée');
  ok(/about half of the board is elected each year/.test(on.txt), 'YT : élections échelonnées absentes alors que cochées');
  ok(!/written proxy/.test(on.txt), 'YT : procuration présente alors que la loi l’interdit');
  ok(/can never be held by the same person/.test(on.txt), 'YT : cumul interdit (défaut prudent) absent');
  for (const re of [/called again within 7 days/, /appoints a member within 15 days/, /charter prevails/, /within 15 days to fill them/, /cannot be delegated/, /No amendment to that text may be proposed/, /removed by two thirds of votes cast at an assembly, after written notice of at least 15 days/, /measures are void/]) {
    ok(re.test(on.txt), 'YT : clause par défaut absente : ' + re);
  }
  // Toutes les options décochées.
  await setForm(page, { 'gov-discipline-full': false, 'gov-dormancy': false, 'gov-staggered': false, 'role-on-vice_chair': false });
  let off = await pdfText(page, 'yt-off');
  ok(!/panel of 3 members/.test(off.txt), 'YT : comité d’appel présent alors que décoché');
  ok(/can appeal it to the assembly/.test(off.txt), 'YT : sans comité, l’appel doit aller à l’assemblée');
  ok(!/sister co-operative/.test(off.txt), 'YT : dormance présente alors que décochée');
  ok(!/about half of the board/.test(off.txt), 'YT : élections échelonnées présentes alors que décochées');
  ok(!/Vice-chair/.test(off.txt), 'YT : vice-présidence présente alors que retirée');
  ok(/Required by these rules: Chair, Secretary, Treasurer/.test(off.txt), 'YT : la trésorerie doit être exigée par le défaut prudent');
  ok(off.covered === off.total, `YT (options décochées) : résilience ${off.covered}/${off.total}, lacunes ${off.gaps.join(', ')}`);

  // Titre renommé : visible dans le PDF, à la place du terme légal.
  await page.evaluate(() => { const e = document.getElementById('role-on-chair'); e.disabled = true; e.checked = true; });
  await setForm(page, { 'role-title-chair': 'custom', 'role-custom-chair': 'Lead Steward', 'role-title-secretary': 'spokesperson' });
  const ren = await pdfText(page, 'yt-renamed');
  ok(/Lead Steward/.test(ren.txt), 'Titre renommé « Lead Steward » absent du PDF');
  ok(/person in the role of Lead Steward has no casting vote/.test(ren.txt), 'Le titre renommé doit remplacer « chair » dans les clauses');
  ok(/Spokesperson/.test(ren.txt), 'Titre « Spokesperson » choisi pour le secrétariat absent du PDF');

  // Poste combiné, direction générale, titre des autres sièges.
  const maxSeats = () => page.evaluate(() => Math.max(...[...document.getElementById('nb-admin').options].map(o => Number(o.value))));
  const big = await maxSeats();
  ok(big >= 5, 'YT : il faut au moins 5 sièges possibles pour tester les autres sièges (' + big + ')');
  await setForm(page, { 'role-title-chair': 'chair', 'role-title-secretary': 'secretary', 'role-on-vice_chair': true, 'nb-admin': String(big), fondateurs: 'Ana\nBo\nCy\nDee' });
  await page.evaluate(() => window.MutuaGovernanceUI.applyRoleLaw());
  const cmb = await page.evaluate(() => ({ row: !document.getElementById('role-combine-row').hidden, hint: !document.getElementById('role-combine-hint').hidden,
    gm: document.getElementById('gov-general-manager').checked }));
  ok(cmb.row, 'YT : le poste combiné Secrétariat-trésorerie doit être proposé (cumul permis)');
  ok(cmb.hint, 'YT : le poste combiné doit être suggéré pour 4 membres');
  ok(!cmb.gm, 'La direction générale doit être décochée par défaut');
  // Le nombre de sièges est plafonné par le nombre de fondateurs : 9 fondateurs pour un conseil de 7.
  await setForm(page, { fondateurs: 'Ana\nBo\nCy\nDee\nEd\nFay\nGus\nHal\nIva', 'nb-admin': String(big) });
  const base0 = await pdfText(page, 'yt-seats');
  ok(new RegExp('Other board seats \\(' + (big - 4) + '\\): Director\\.').test(base0.txt), 'YT : les autres sièges doivent s’appeler « Director » par défaut (' + big + ' sièges)');
  ok(!/general manager/.test(base0.txt), 'YT : direction générale présente alors que décochée');
  ok(!/Secretary-treasurer/.test(base0.txt), 'YT : poste combiné présent alors que décoché');
  await setForm(page, { 'role-combine-st': true, 'gov-general-manager': true, 'role-other-title': 'Steward' });
  const cmbOn = await pdfText(page, 'yt-combined');
  ok(/The board chooses among its directors: Chair, Vice-chair, Secretary-treasurer\./.test(cmbOn.txt), 'YT : le poste combiné doit remplacer Secrétariat et Trésorerie');
  ok(/Chair and Secretary-treasurer/.test(cmbOn.txt), 'YT : le cumul interdit doit viser le poste combiné');
  ok(new RegExp('Other board seats \\(' + (big - 3) + '\\): Steward\\.').test(cmbOn.txt), 'YT : le titre renommé des autres sièges doit apparaître');
  ok(/may have a general manager who is not a director\. The general meeting hires the general manager on the board’s recommendation, after a selection committee\. The general manager attends board meetings without being a member and without a vote/.test(cmbOn.txt), 'YT : clause de direction générale absente alors que cochée');
  ok(cmbOn.covered === cmbOn.total, `YT (poste combiné) : résilience ${cmbOn.covered}/${cmbOn.total}, lacunes ${cmbOn.gaps.join(', ')}`);
  await setForm(page, { 'role-combine-st': false, 'gov-general-manager': false, 'role-other-title': '', 'nb-admin': '3', fondateurs: '' });

  // 2. Catalogne : procuration permise ; présidence et secrétariat exigés (art. 55.2.e).
  await openStudio(page, base, 'es-ct');
  await page.evaluate(() => window.MutuaGovernanceUI.applyRoleLaw());
  const ct = await page.evaluate(() => ({ chair: document.getElementById('role-on-chair').disabled, vice: document.getElementById('role-on-vice_chair').disabled,
    note: document.getElementById('role-law-chair').textContent, proxy: document.getElementById('gov-proxy').disabled }));
  ok(ct.chair && !ct.vice, 'CT : présidence verrouillée, vice-présidence facultative');
  ok(/55\.2\.e/.test(ct.note), 'CT : la référence de loi doit s’afficher (art. 55.2.e) : ' + ct.note);
  ok(!ct.proxy, 'CT : procuration doit être possible (art. 49)');
  await setForm(page, { langue: 'en', 'gov-proxy': true });
  const ctOn = await pdfText(page, 'ct-proxy-on');
  ok(/(written proxy|representació escrita|representación escrita)/.test(ctOn.txt), 'CT : clause de procuration absente alors que cochée');
  await setForm(page, { 'gov-proxy': false });
  const ctOff = await pdfText(page, 'ct-proxy-off');
  ok(!/(written proxy|representació escrita|representación escrita)/.test(ctOff.txt), 'CT : clause de procuration présente alors que décochée');

  // 3. Québec : présidence, vice-présidence, secrétariat exigés (art. 113 et 116), procuration interdite (art. 4).
  await openStudio(page, base, 'ca-qc');
  await page.evaluate(() => window.MutuaGovernanceUI.applyRoleLaw());
  const qc = await page.evaluate(() => ({ c: document.getElementById('role-on-chair').disabled, v: document.getElementById('role-on-vice_chair').disabled,
    s: document.getElementById('role-on-secretary').disabled, t: document.getElementById('role-on-treasurer').disabled, all: ['chair', 'vice_chair', 'secretary', 'treasurer'].every(r => document.getElementById('role-on-' + r).checked), p: document.getElementById('gov-proxy').disabled }));
  ok(qc.c && qc.v && qc.s && !qc.t && qc.all, 'QC : présidence, vice-présidence et secrétariat verrouillés ; trésorerie cochée mais libre');
  ok(qc.p, 'QC : procuration interdite (art. 4 2°)');
  const qcPdf = await pdfText(page, 'qc');
  const bigQc = await maxSeats();
  await setForm(page, { fondateurs: 'Ana\nBo\nCy\nDee\nEd\nFay\nGus\nHal\nIva', 'nb-admin': String(bigQc) });
  const qc7 = await pdfText(page, 'qc7');
  ok(bigQc <= 4 || new RegExp('Autres sièges du conseil \\(' + (bigQc - 4) + '\\) : Administrateur·rice\\.').test(qc7.txt), 'QC : les autres sièges doivent s’appeler « Administrateur·rice » par défaut');
  ok(/art\. 113/i.test(qcPdf.txt), 'QC : la référence Art. 113 doit figurer dans le PDF');
  ok(qcPdf.covered === qcPdf.total, `QC : résilience ${qcPdf.covered}/${qcPdf.total}, lacunes ${qcPdf.gaps.join(', ')}`);
  // 4. Dossier bilingue (QC, français + annexe anglaise) : titres et libellés traduits dans l'annexe.
  await page.goto(base + '/web/generate.html?jur=ca-qc&annex=fr,en', { waitUntil: 'networkidle' });
  await page.locator('body.pack-ready').waitFor({ timeout: 20000 });
  await setForm(page, { 'doc-annex-en': true, 'role-combine-st': true, 'role-title-chair': 'custom', 'role-custom-chair': 'Coordination générale' });
  const bi = await pdfText(page, 'qc-bilingue');
  const [frPart, enPart = ''] = bi.txt.split('Annexe — version anglaise');
  ok(enPart.length > 1000, 'Bilingue : annexe anglaise absente');
  ok(/le texte principal du document fait foi/.test(enPart) && /main text of the document prevails/.test(enPart), 'Bilingue : la mention « le texte principal fait foi » doit ouvrir l’annexe');
  ok(/Secrétariat-trésorerie/.test(frPart) && /Secretary-treasurer/.test(enPart) && !/Secrétariat-trésorerie/.test(enPart), 'Bilingue : le poste combiné doit être traduit dans l’annexe');
  ok(/Vice-chair/.test(enPart) && /Coordination générale/.test(enPart), 'Bilingue : titres usuels traduits, titre libre conservé');
  ok(/Approve the financial statements/.test(enPart) && /Approuver les états financiers/.test(frPart) && !/Approve Accounts|Remove Director/.test(bi.txt), 'Bilingue : libellés des pouvoirs réservés bruts');
  ok(/A5\.1 Vacant seats/.test(enPart), 'Bilingue : les sous-sections de l’annexe doivent être numérotées A5.1');
} catch (e) {
  fails.push('Erreur : ' + (e && e.stack || e));
}
await browser.close();
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log('board-options : OK');

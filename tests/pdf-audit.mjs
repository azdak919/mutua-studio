/** SPDX-License-Identifier: AGPL-3.0-only
 * Audit PDF — toutes les juridictions publiées : questionnaire d'orientation, coop fictive
 * réaliste (ville et activité locales, 5 fondateurs, type recommandé), charte, export PDF
 * avec annexes française ET anglaise (?annex=fr,en), puis contrôle du PDF contre la loi archivée.
 *
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4391 MUTUA_JUR_ARCHIVE=../mutua-jurisdictions \
 *         MUTUA_PDF_OUT=/workspace/mutua-shots/pdf-audit node tests/pdf-audit.mjs [id ...]
 * Rapport : <out>/report.json. Requiert pdftotext (poppler-utils).
 * Les constats « avertissement » (langue du document, avis trilingue) ne font pas échouer le script.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { openStudio, stepCount, stepIndex, runOrientation, fillActiveStep } from './e2e/flow.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const out = process.env.MUTUA_PDF_OUT || path.join(root, 'pdf-audit');
const archive = process.env.MUTUA_JUR_ARCHIVE || '';
fs.mkdirSync(out, { recursive: true });
const registry = JSON.parse(fs.readFileSync(path.join(root, 'web/assets/jurisdictions/registry.json'), 'utf8'));
const FX = JSON.parse(fs.readFileSync(path.join(here, 'pdf-audit/fixtures.json'), 'utf8'));
const wanted = process.argv.slice(2);
const targets = registry.jurisdictions.filter(j => j.status === 'active' && j.publication?.visible_in_studio !== false
  && (!wanted.length || wanted.includes(j.id)));
const CONCURRENCY = Number(process.env.MUTUA_E2E_CONCURRENCY || 4);

const ACT = [
  ['Café-librairie', 'café-librairie de quartier', /comm|retail|détail|food|aliment|restaur|accommod|hosteler|gastgew|einzelhandel|comercio|alloggio|horeca/i],
  ['Atelier vélo', 'atelier de réparation et location de vélos', /repair|répar|repara|reparatur|riparaz|reparatie|other serv|autres serv|otros serv|sonstige|retail|détail|comercio|handel/i],
  ['Épicerie solidaire', 'épicerie de produits locaux', /retail|détail|comm|food|aliment|agri|comercio|handel|alimenta/i],
  ['Soins à domicile', 'soins et aide à domicile', /health|santé|social|care|soins|sanit|zorg|gezondheid|gesundheit|sozial|salud|saúde|sanità/i],
  ['Boulangerie', 'boulangerie artisanale', /manufact|fabric|food|aliment|retail|détail|industri|herstell|verarbeit|manifattur/i],
];
const JARGON_RE = /\b(pack|leaf|scaffold|runtime|fallback|schema|slug|JSON|00_CORE|RFC|Maintainer|design_draft)\b|\b[a-z]+_[a-z_]+\b/;
const ANNEX_RE = /Annexe? — (?:French|English|version)/;
const NOTICE_MARK = { fr: /Avis juridique/i, en: /Legal notice/i };

function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function fixtureFor(j) {
  const city = FX.cities[j.id] || j.names.en;
  const lang = j.languages?.default || 'en';
  const names = FX.names[lang] || FX.names.en;
  const a = ACT[hash(j.id) % ACT.length];
  return { city, lang, act: a, name: `${a[0]} ${city}`, founders: names.map((n, i) => `${n}; ${i ? 1 : 2}`).join('\n'), nFounders: names.length };
}
/** Loi archivée : titre et numéros d'articles de <leaf>/ARCHIVE_LOI.md. */
function archivedLaw(j) {
  if (!archive) return null;
  const f = path.join(archive, j.leaf_path, 'ARCHIVE_LOI.md');
  if (!fs.existsSync(f)) return { missing: true };
  const md = fs.readFileSync(f, 'utf8');
  const title = (md.match(/^#\s+(.+)$/m) || [, ''])[1];
  const law = title.includes(' — ') ? title.split(' — ').slice(1).join(' — ') : title;
  const arts = new Set();
  for (const m of md.matchAll(/^#{2,4}\s+(?:Art(?:icle|ículo|icolo|ikel|\.)?|Section|Sec\.|§|Rule|Regulation)\s*([0-9]+[A-Za-z]?(?:[.:\-][0-9A-Za-z]+)*)/gim)) arts.add(m[1].toLowerCase());
  return { law, arts };
}
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }

async function auditOne(browser, j) {
  const fx = fixtureFor(j);
  const errs = []; const warns = [];
  const E = (c, m) => errs.push(`${c} : ${m}`); const W = (c, m) => warns.push(`${c} : ${m}`);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const jsErr = []; page.on('pageerror', e => jsErr.push(e.message));
  const file = path.join(out, `${j.id}.pdf`);
  let info = {};
  try {
    await page.goto(`${base}/web/generate.html?jur=${encodeURIComponent(j.id)}&annex=fr,en`, { waitUntil: 'networkidle', timeout: 30_000 });
    await page.locator('body.pack-ready').waitFor({ timeout: 20_000 });
    const n = await stepCount(page);
    let orient = null;
    const values = { 'siege-ville': fx.city, 'coop-name': fx.name, domaine: fx.act[1], fondateurs: fx.founders };
    for (let i = 0; i < n - 1; i += 1) {
      if (!orient) orient = await runOrientation(page).catch(() => null);
      // Secteur : choisi selon l'activité, pas la première option venue.
      const sec = page.locator('.wizard-step.is-active-step #secteur-scian:visible');
      if (await sec.count() && !(await sec.inputValue())) {
        const v = await sec.evaluate((s, re) => { const r = new RegExp(re, 'i'); const o = Array.from(s.options).filter(o => o.value && !o.disabled); return (o.find(x => r.test(x.textContent)) || {}).value || ''; }, fx.act[2].source);
        if (v) await sec.selectOption(v);
      }
      const before = await stepIndex(page);
      await fillActiveStep(page, values);
      await page.locator('#wizard-next').click();
      await page.waitForTimeout(50);
      if ((await stepIndex(page)) <= before) { E('parcours', `bloqué à l'étape ${before + 1}`); break; }
    }
    if (!orient) W('orientation', 'questionnaire non trouvé');
    info = await page.evaluate(async () => {
      const m = window.buildMasterNow();
      const A = window.GovernanceDocumentAssembler;
      const jur = new URLSearchParams(location.search).get('jur');
      const pack = (window.MutuaRuntimePacks || {})[jur] || {};
      const g = window.MutuaGovernanceUI.collectGovernanceFromForm();
      const ga = g.meetingRules.find(r => r.bodyId === 'ga') || {};
      const board = g.bodies.find(b => b.id === 'board') || {};
      const secEl = document.getElementById('secteur-scian');
      const r = {
        lang: m.lang, docFallback: m.docFallback || '', annexLangs: m.annexLangs || [],
        annexes: { fr: !!document.getElementById('doc-annex-fr')?.checked, en: !!document.getElementById('doc-annex-en')?.checked },
        law: (pack.law && pack.law.name) || '', min: (pack.formOptions && pack.formOptions.legal_minimums) || {},
        notice: ga.noticeDays, floor: ga.quorumFloorMembers, seats: board.sizeTarget,
        founders: (g.identity.founders || []).length, ratification: (g.emergency || {}).ratificationBody || '',
        sector: secEl ? (secEl.selectedOptions[0] || {}).textContent || '' : '', type: document.getElementById('coop-type')?.value || '',
      };
      const pdf = A.renderPdf(m, window.jspdf);
      if (!pdf) { r.pdf = null; r.html = A.treeToHtml(m); return r; }
      r.pdf = pdf.output('datauristring').split(',')[1];
      return r;
    });
    info.orient = orient && { recommended: orient.recommended, alternative: orient.alternative };
    if (info.pdf) fs.writeFileSync(file, Buffer.from(info.pdf, 'base64'));
    else if (info.html) {
      // Écriture non latine : le Studio passe par l'impression du navigateur ; on imprime le même arbre.
      W('export', 'PDF par impression du navigateur (écriture hors Latin-1)');
      const pp = await ctx.newPage();
      await pp.setContent(info.html, { waitUntil: 'load' });
      await pp.pdf({ path: file, format: 'Letter', printBackground: true });
      await pp.close();
    } else { E('export', 'pas de PDF produit'); return { id: j.id, errs, warns }; }
    delete info.pdf; delete info.html;
    const pages = execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\f');
    const text = pages.join('\n');
    const annexAt = text.search(ANNEX_RE);
    const main = annexAt > 0 ? text.slice(0, annexAt) : text;
    // 1. Loi et articles cités, contre la loi archivée
    const law = archivedLaw(j);
    if (law?.missing) W('loi', `pas d'archive ${j.leaf_path}/ARCHIVE_LOI.md`);
    else if (law) {
      const cited = norm(info.law); const arch = norm(law.law);
      const core = arch.split(' ').filter(w => /\d/.test(w)).join(' ');
      if (!cited || !(arch.includes(cited) || cited.includes(arch) || (core && core.split(' ').every(t => cited.includes(t)))))
        E('loi', `document cite « ${info.law} » ; loi archivée : « ${law.law} »${j.subdivision || j.id.includes('-') ? ' (loi d’un autre niveau ?)' : ''}`);
      if (law.arts.size) {
        const bad = new Set();
        for (const m of main.matchAll(/\b(?:art(?:icle|ículo|icolo|ikel)?s?\.?|§|section|sec\.)\s*([0-9]+[A-Za-z]?(?:[.:\-][0-9]+[a-z]?)*)/gi)) {
          const c = m[1].toLowerCase();
          // « 58.1 » = art. 58, al. 1 ; « 2:23b » (Boek 2, art. 23b) ; « 811-3 » tel quel.
          const alts = [c, c.split('.')[0], c.split(':').pop(), c.split('(')[0]];
          if (!alts.some(a => law.arts.has(a))) bad.add(m[1]);
        }
        if (bad.size) E('articles', `articles absents de l’archive : ${[...bad].slice(0, 8).join(', ')}`);
      }
    }
    // 1b. Niveau de la loi : une subdivision (province, État, Land, communauté autonome) qui cite la loi du pays parent
    const parent = registry.jurisdictions.find(o => o.id === j.id.split('-')[0] || (o.country === j.country && /-fed$/.test(o.id) && o.id !== j.id));
    if (j.id.includes('-') && !/-(fed|multi)$/.test(j.id) && parent && parent.law_name && norm(parent.law_name) === norm(info.law))
      E('niveau', `cite la loi de ${parent.id} (« ${info.law} ») au lieu de la loi propre à ${j.id}`);
    // 2. Minimums légaux pour 5 membres
    const ln = info.min.general_meeting_notice_days;
    if (ln && !(info.notice >= ln.value)) E('convocation', `${info.notice} j < ${ln.value} j (${ln.article})`);
    if (!(info.notice >= 7)) W('convocation', `délai de ${info.notice} j`);
    if (!(info.floor >= 2)) E('quorum', `plancher ${info.floor} membre(s) sur ${fx.nFounders}`);
    const lb = info.min.board_min_seats ? info.min.board_min_seats.value : 3;
    if (info.seats >= fx.nFounders || (info.seats > fx.nFounders - 2 && info.seats > lb)) E('conseil', `${info.seats} sièges pour ${fx.nFounders} membres`);
    if (info.ratification && !/^(ga|general_assembly)$/.test(info.ratification)) W('urgence', `ratification par ${info.ratification}`);
    // 3. Avis juridique : page 2 seulement, et trilingue (locale → fr → en)
    const p2 = pages[1] || '';
    if (!/Avis juridique|Legal notice|Aviso legal|Avís legal|Rechtlicher Hinweis|Aviso jurídico|Note legali|Juridische/i.test(p2)) E('avis', 'avis absent de la page 2');
    pages.forEach((p, i) => { if (i !== 1 && /not legal advice|ne constitue pas un avis|does not replace advice|ne remplace pas/i.test(p) && !(annexAt > 0 && text.indexOf(p) >= annexAt)) E('avis', `avertissement en page ${i + 1}`); });
    const iFr = p2.search(NOTICE_MARK.fr), iEn = p2.search(NOTICE_MARK.en), loc = fx.lang;
    const tri = iFr >= 0 && iEn >= 0 && iFr < iEn && (['fr', 'en'].includes(loc) || p2.slice(0, Math.min(iFr, iEn)).replace(/\s+/g, ' ').length > 120);
    if (!tri) W('avis-trilingue', `page 2 sans l’avis ${loc === 'fr' || loc === 'en' ? 'fr + en' : loc + ' → fr → en'} (attendu après le travail i18n)`);
    // 4. Jargon (document principal)
    const jar = main.replace(/https?:\/\/\S+/g, '').replace(/\S*[\/][\S]*/g, '').replace(/^\S*-\S*_\S*$/gm, '').replace(/sha256:[0-9a-f]+/g, '').replace(/\S+@\S+/g, '').match(JARGON_RE);
    if (jar) E('jargon', `« ${jar[0]} »`);
    // 5. Langue du document vs langue de la juridiction (avertissement tant que l'i18n n'est pas fusionnée)
    if (info.lang !== loc) W('langue', `document en ${info.lang}, langue de la juridiction : ${loc}`);
    // 6. Secteur et fondateurs
    if (!info.sector) E('secteur', 'aucun secteur');
    else if (!fx.act[2].test(info.sector)) W('secteur', `« ${info.sector.trim()} » pour « ${fx.act[1]} »`);
    if (info.founders !== fx.nFounders) E('fondateurs', `${info.founders} fondateurs lus sur ${fx.nFounders}`);
    const missingF = FX.names[fx.lang in FX.names ? fx.lang : 'en'].filter(nm => !main.includes(nm));
    if (missingF.length) E('fondateurs', `absents du document : ${missingF.join(', ')}`);
    // 7. Annexes fr + en cohérentes
    const want = ['fr', 'en'].filter(l => l !== info.lang);
    for (const l of want) if (!info.annexLangs.includes(l)) E('annexes', `annexe ${l} absente`);
    if (!info.annexes.fr && !info.annexes.en) E('annexes', 'option ?annex=fr,en ignorée');
    const nA = (text.match(new RegExp(ANNEX_RE.source, 'g')) || []).length;
    if (nA < want.length) E('annexes', `${nA} annexe(s) trouvée(s) dans le PDF, ${want.length} attendue(s)`);
    if (annexAt > 0 && !text.slice(annexAt).includes(fx.name)) W('annexes', 'nom de la coop absent des annexes');
    if (jsErr.length) E('js', jsErr.slice(0, 2).join(' | '));
    info.pages = pages.length - 1;
  } catch (e) { E('exception', e.message.split('\n')[0]); }
  finally { await ctx.close(); }
  return { id: j.id, name: j.names.fr || j.names.en, city: fx.city, coop: fx.name, pdf: fs.existsSync(file) ? file : '', lang: info.lang, law: info.law, type: info.type, sector: info.sector, pages: info.pages, errs, warns };
}

const browser = await chromium.launch({ headless: true });
const results = []; const queue = targets.slice();
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (queue.length) {
    const j = queue.shift(); const r = await auditOne(browser, j); results.push(r);
    console.log(`${r.errs.length ? '✗' : '✓'} ${j.id}${r.errs.length ? '\n    ' + r.errs.join('\n    ') : ''}`);
  }
}));
await browser.close();
results.sort((a, b) => a.id.localeCompare(b.id));
const ok = results.filter(r => !r.errs.length).length;
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ base, total: results.length, ok, results }, null, 2));
console.log(`\n${ok}/${results.length} PDF conformes.`);
process.exit(process.env.MUTUA_PDF_AUDIT_STRICT ? (ok === results.length ? 0 : 1) : 0);

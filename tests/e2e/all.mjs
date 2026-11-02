/** SPDX-License-Identifier: AGPL-3.0-only
 * Bout en bout — toutes les juridictions actives du registre, sur le parcours en 5 étapes,
 * jusqu'au document exporté (statuts, règlement, manuel), en HTML, PDF et DOCX.
 *
 * Contrôles par juridiction :
 *  - bonne loi (nom et source officielle du registre), aucune référence à une autre juridiction ;
 *  - aucun trou de modèle ; chiffres cohérents ; pas de jargon ;
 *  - protections anti-capture et anti-fondateur présentes ;
 *  - avis juridique : une seule page, en page 2, et nulle part ailleurs (ni dans l'interface) ;
 *  - langue : interface et document dans la langue par défaut de la juridiction ;
 *    seconde langue désactivée par défaut, annexe correcte une fois activée.
 *
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4181 node tests/e2e/all.mjs [id ...]
 * Rapport JSON : MUTUA_E2E_REPORT (défaut : e2e-report.json).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
const LAW_NAMES = createRequire(import.meta.url)('../../web/assets/i18n/law-names.js');
import { openStudio, nextStep, stepCount, stepIndex, runOrientation } from './flow.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const reportPath = process.env.MUTUA_E2E_REPORT || path.join(root, 'e2e-report.json');
const registry = JSON.parse(fs.readFileSync(path.join(root, 'web/assets/jurisdictions/registry.json'), 'utf8'));
const all = registry.jurisdictions;
const wanted = process.argv.slice(2);
const targets = all.filter(j => j.status === 'active' && j.publication?.visible_in_studio !== false
  && (!wanted.length || wanted.includes(j.id)));
const FOUNDERS = 'Anna Puig; 2\nJordi Vila; 1\nMarta Soler; 1';
if (!wanted.length && !targets.some(j => j.id === 'es-ct')) throw new Error('es-ct (Catalogne) absente du registre actif');
const CONCURRENCY = Number(process.env.MUTUA_E2E_CONCURRENCY || 4);

const NOTICE_RE = /avis juridique|ne constitue pas un avis|not legal advice|legal notice|ne remplace pas|does not replace|sous réserve(?! des (statuts|règlements|dispositions))|subject to local|prime toujours|always prevails|loi (locale|du lieu) prime|local law (still )?prevails|incombe à l.utilisateur|user.s responsibility|avocat|lawyer|counsel|avant usage officiel|before official use/i;
const HOLE_RE = /\{\{|\}\}|\bundefined\b|\bNaN\b|\[object|\bnull\b|\bTODO\b|\bTBD\b|à compléter|à définir|à préciser|à formuler|to be specified|to complete\)|to define|to draft\]|\[ \]/i;
const JARGON_RE = /\b(pack|packs|leaf|scaffold|runtime|fallback|schema|slug|JSON|00_CORE|Core|noyau|RFC|Maintainer|Contributor|peer|design_draft|live)\b|\b[a-z]+_[a-z_]+\b/;
const UI_WARN_RE = /Local law prevails|always prevails|user.s responsibility|not legal advice|le droit local prime|la loi .{0,20} prime|Verification is the user/i;

function textOf(html) {
  return html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, '\n')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/\n\s*\n+/g, '\n');
}
function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

/** Marqueurs « autre juridiction » : sources officielles et lois distinctes. */
function foreignMarkers(j) {
  const own = [j.law_name, j.source_url].join(' ');
  const out = [];
  for (const o of all) {
    if (o.id === j.id) continue;
    if (o.source_url && o.source_url !== j.source_url && !own.includes(o.source_url)) out.push(o.source_url);
    if (o.law_name && o.law_name !== j.law_name && !own.includes(o.law_name) && o.law_name.length > 24) out.push(o.law_name);
  }
  return out;
}

async function checkOne(browser, j) {
  const fails = [];
  const fail = (code, msg) => fails.push(`${code}: ${msg}`);
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await openStudio(page, base, j.id);
    const n = await stepCount(page);
    if (n !== 5) fail('parcours', `${n} étapes au lieu de 5`);
    // Langue : défaut de la table des langues de la juridiction (anglais si dictionnaire absent)
    const L = await page.evaluate(() => {
      const t = (window.MutuaJurLanguages || {})[new URLSearchParams(location.search).get('jur')];
      return { t, html: document.documentElement.lang, dir: document.documentElement.dir, fb: document.documentElement.dataset.langFallback || '', ready: window.CoopTranslate?.READY_UI || [] };
    });
    if (!L.t) fail('langue', 'juridiction absente de la table des langues');
    else {
      const expUi = L.ready.includes(L.t.default) ? L.t.default : 'en';
      if (L.html !== expUi) fail('langue', `interface en ${L.html} au lieu de ${expUi}`);
      // Sélecteur de langue : affiche la langue active (jamais l'autre langue).
      const sel = await page.evaluate(() => {
        const s = document.getElementById('translate-select');
        return s ? { v: s.value, shown: s.options[s.selectedIndex]?.getAttribute('lang') } : null;
      });
      if (sel && (sel.v !== L.html || sel.shown !== L.html)) fail('langue', `sélecteur sur ${sel.v} alors que l'interface est en ${L.html}`);
      if (await page.$('#translate-toggle')) fail('langue', 'bouton bascule affichant l’autre langue');
      if ((['ar', 'he'].includes(L.html) ? 'rtl' : 'ltr') !== (L.dir || 'ltr')) fail('langue', `sens d’écriture ${L.dir} pour ${L.html}`);
      if ((expUi !== L.t.default) !== !!L.fb) fail('langue', `signal de repli incohérent (${L.fb})`);
    }
    const ui = await page.locator('body').innerText();
    if (UI_WARN_RE.test(ui)) fail('interface', `avertissement visible : « ${ui.match(UI_WARN_RE)[0]} »`);
    let orient = null;
    for (let i = 0; i < n - 1; i += 1) {
      if (!orient) {
        orient = await runOrientation(page);
        if (orient && orient.router) {
          // Fiche d'aiguillage : pas de document propre ; on vérifie chaque redirection.
          const o = orient;
          if (!o.hiddenQs || !o.submitHidden) fail('orientation', 'questions visibles sur une fiche d’aiguillage');
          if (!o.links.length || o.links.length !== Object.keys(o.expected).length) fail('orientation', `${o.links.length} redirections`);
          for (const l of o.links) {
            if (!l.visible || l.jur !== o.expected[l.option] || !l.href.includes(`jur=${encodeURIComponent(l.jur)}`)) fail('orientation', `redirection ${l.option} → ${l.jur}`);
            if (!all.some(x => x.id === l.jur)) fail('orientation', `fiche cible absente : ${l.jur}`);
          }
          return { id: j.id, fails, errors };
        }
        if (orient && orient.single) {
          const o = orient;
          if (o.leafTypes >= 2) fail('orientation', 'questionnaire masqué alors que plusieurs types sont comparables');
          if (o.scope ? !o.scopeShown : o.visible) fail('orientation', o.scope ? 'question de portée absente' : 'questionnaire visible pour une forme unique');
          if (o.packTypes.length === 1 && o.value !== o.packTypes[0]) fail('orientation', `forme unique non pré-sélectionnée (${o.value})`);
        } else if (orient) {
          const o = orient;
          if (o.questions < 6 || o.questions > 10) fail('orientation', `${o.questions} questions`);
          if (!o.allowed.includes(o.recommended)) fail('orientation', `type recommandé non permis : ${o.recommended}`);
          // Profil travail : coop de travail, ou de travailleurs actionnaire quand la feuille le prévoit (QC, entreprise existante).
          if (!['worker', 'worker_shareholder'].includes(o.irOf[o.recommended]) && o.allowed.some(t => o.irOf[t] === 'worker')) fail('orientation', `profil travail → ${o.recommended}`);
          // Alternative attendue s'il existe un autre type pertinent (profil travail : pas les producteurs).
          const WORK = { worker: 1, worker_shareholder: 1 };
          const others = o.allowed.filter(t => t !== o.recommended && !(WORK[o.irOf[o.recommended]] && o.irOf[t] === 'producer'));
          if (others.length && (!o.alternative || o.alternative === o.recommended)) fail('orientation', 'pas d’autre possibilité');
          if (o.value !== o.recommended) fail('orientation', `coop-type non pré-rempli (${o.value})`);
          if (o.why.length < 40 || o.why.includes('{type}')) fail('orientation', 'explication manquante');
        }
      }
      if (!(await nextStep(page, { 'siege-ville': 'Ville-Test', 'coop-name': 'Coopérative Essai', domaine: 'production locale', fondateurs: FOUNDERS }))) {
        const msg = await page.locator('.wizard-error, [role="alert"]').first().innerText().catch(() => '');
        fail('parcours', `bloqué à l'étape ${(await stepIndex(page)) + 1} ${msg}`.trim());
        break;
      }
    }
    await page.waitForFunction(() => !!window.__mutuaMasterDoc, null, { timeout: 10_000 }).catch(() => {});
    const res = await page.evaluate(async (id) => {
      const A = window.GovernanceDocumentAssembler;
      const m = window.__mutuaMasterDoc;
      if (!m) return null;
      const recap = Array.from(document.querySelectorAll('#recap-list .recap-list__row')).map(r => r.innerText);
      const blocks = m.blocks.map(b => b.type);
      const out = { lang: m.lang, html: A.treeToHtml(m), blocks, recap, sections: m.sections.map(s => ({ id: s.id, title: s.title })) };
      // PDF direct
      try {
        const pdf = A.renderPdf(m, window.jspdf);
        if (pdf) {
          out.pdfPages = pdf.getNumberOfPages();
          out.pdfPage2 = (pdf.internal.pages[2] || []).join(' ');
        } else out.pdfPages = 'print';
      } catch (e) { out.pdfError = e.message; }
      // DOCX
      try {
        const blob = await A.renderDocx(m, window.JSZip);
        const zip = await window.JSZip.loadAsync(blob);
        out.docx = await zip.file('word/document.xml').async('string');
      } catch (e) { out.docxError = e.message; }
      // Libellés attendus, tirés des tables du document (indépendant de la langue)
      const DI = window.MutuaDocI18n, l = m.lang, t = (en, v) => DI.t(l, en, v);
      out.ready = (window.CoopTranslate && window.CoopTranslate.READY_DOC) || ['fr', 'en'];
      out.exp = {
        terms: [t('{n}-year terms; at most {max} consecutive terms, then a break of at least one year.'), t('{n}-year term; at most {max} consecutive terms, then a break of at least one year.')],
        holes: ['Activity to be specified.', '[Mission to draft]', 'Member classes to specify.', 'Member classes to be specified.', 'Sector to be specified.', 'Meeting rules to define.', 'Section required by the jurisdiction profile — content to complete.'].map(x => t(x)),
        designDraft: t('Design draft'),
        noticeLangs: (() => { const R = out.ready, j = String(((window.MutuaJurLanguages || {})[id === 'qc' ? 'ca-qc' : id] || {}).default || 'en').toLowerCase().split('-')[0];
          return [j, 'fr', 'en'].filter((x, i, a) => R.includes(x) && a.indexOf(x) === i); })(),
        noticeFirst: {},
        dirTerm: t('Director term: '), notice: t('Legal notice'),
        board: t('The board has {n} members, elected by the members’ assembly.'),
        single: t('The co-operative has a single director, elected by the members’ assembly.'),
        glance: t('Your co-op at a glance'),
        quorum: t('Quorum: {pct}% of members or {n} members, whichever is fewer', { pct: 10, n: 10 }),
        ac: [t('Protections against capture'), t('One member, one vote, regardless of the number of shares held.'), t('Any special powers of the founders end at the first annual meeting.'),
          t('The assembly elects every director. No seat is reserved, founders included.'), A.castingVoteClause(id, l),
          t('The person in the role of {c} cannot force a vote. An item requested by the board or by 10% of members goes on the agenda.', { c: A.humanId('board.chair', l) })],
      };
      for (const nl of out.exp.noticeLangs) out.exp.noticeFirst[nl] = DI.t(nl, 'Mutua prepared this document automatically from your answers and the public laws of the chosen territory.');
      out.preview = !!document.getElementById('doc-preview-frame')?.srcdoc;
      out.currency = document.getElementById('valeur-part')?.dataset.currency || '';
      out.shareLabel = document.querySelector('label[for="valeur-part"]')?.textContent || '';
      return out;
    }, j.id);
    if (!orient && await page.evaluate(() => !!window.MutuaOrientation)) fail('orientation', 'questionnaire absent');
    // Minimums légaux de la feuille : convocation, conseil (membres − 2 ou administrateur unique), ratification.
    const legal = await page.evaluate(() => {
      const jur = new URLSearchParams(location.search).get('jur');
      const pack = (window.MutuaRuntimePacks || {})[jur] || {};
      const g = window.MutuaGovernanceUI.collectGovernanceFromForm();
      const ga = g.meetingRules.find(r => r.bodyId === 'ga') || {};
      const board = g.bodies.find(b => b.id === 'board') || {};
      return {
        min: (pack.formOptions && pack.formOptions.legal_minimums) || {},
        sector: document.getElementById('secteur-scian')?.dataset.classification || '',
        hasLocalSectors: !!(pack.formOptions && pack.formOptions.sector_classification),
        notice: ga.noticeDays, floor: ga.quorumFloorMembers, seats: board.sizeTarget,
        founders: (g.identity.founders || []).length,
        ratification: (g.emergency || {}).ratificationBody || '',
      };
    });
    const lawNotice = legal.min.general_meeting_notice_days;
    if (lawNotice && !(legal.notice >= lawNotice.value)) fail('loi', `convocation ${legal.notice} j < ${lawNotice.value} j (${lawNotice.article})`);
    if (legal.founders !== 3) fail('fondateurs', `${legal.founders} fondateurs lus`);
    else {
      const lawBoard = legal.min.board_min_seats ? legal.min.board_min_seats.value : 3;
      if (legal.seats > Math.max(1, legal.founders - 2) && legal.seats > lawBoard) fail('conseil', `${legal.seats} sièges pour ${legal.founders} membres`);
      if (!(legal.floor >= 2)) fail('quorum', 'pas de plancher pour une petite coopérative');
    }
    if (legal.ratification && legal.ratification !== 'general_assembly') fail('urgence', `ratification par ${legal.ratification}`);
    if (legal.hasLocalSectors && !legal.sector) fail('secteur', 'classification locale non utilisée');
    if (j.id === 'es' && !(orient && orient.scope)) fail('orientation', 'question de portée (communauté autonome) absente');
    if (!res) { fail('export', 'document non généré'); return { id: j.id, fails, errors }; }
    const text = textOf(res.html);
    for (const name of ['Anna Puig', 'Jordi Vila', 'Marta Soler']) if (!text.includes(name)) fail('fondateurs', `signature absente : ${name}`);
    if (text.includes(res.exp.designDraft)) fail('jargon', `jargon : ${res.exp.designDraft}`);
    if (/Design draft|Brouillon de conception|0\.1\.0-draft|subject to legal classes| → /.test(text)) fail('jargon', `jargon : ${(text.match(/.{0,40}(Design draft|Brouillon de conception|0\.1\.0-draft|subject to legal classes| → ).{0,40}/) || [''])[0]}`);

    // 1. Bonne loi
    // Nom officiel dans la langue du document (assets/i18n/law-names.js), sinon celui du pack.
    const lawName = LAW_NAMES.lawName(j.id, (j.ui_languages || j.languages || [])[0] || '', j.law_name);
    if (!text.includes(lawName)) fail('loi', `nom de la loi absent (${lawName})`);
    if (!text.includes(j.source_url)) fail('loi', `source officielle absente (${j.source_url})`);
    // 2. Aucune autre juridiction
    for (const mk of foreignMarkers(j)) if (text.includes(mk)) fail('juridiction', `référence étrangère : ${mk}`);
    // Le pied « Conçu avec ❤ au Québec » (origine de Mutua) est exclu de ce contrôle.
    if (j.id !== 'ca-qc' && /Québec|Quebec|Montréal|Rimouski/.test(textOf(res.html.replace(/<footer class="master-footer">[\s\S]*?<\/footer>/g, '')))) fail('juridiction', 'mention du Québec');
    // 3. Trous de modèle
    const hole = text.match(HOLE_RE);
    if (hole) fail('trou', `« ${hole[0]} » — ${text.slice(Math.max(0, hole.index - 60), hole.index + 40).replace(/\n/g, ' ')}`);
    const X = res.exp;
    for (const h of X.holes) if (text.includes(h)) fail('trou', `« ${h} »`);
    // 4. Chiffres cohérents
    const sp = x => esc(x.trim()).replace(/\s+/g, '\\s*');
    const tre = new RegExp(X.terms.map(x => sp(x).replace(sp('{n}'), '(\\d+)').replace(sp('{max}'), '2')).join('|'));
    const term = textOf(res.html).match(tre);
    const term2 = text.match(new RegExp(sp(X.dirTerm) + '\\s*(\\d+)'));
    const t1 = term && (term[1] || term[2]); const t2 = term2 && term2[1];
    if (!t1 || !t2 || t1 !== t2) fail('chiffres', `durée de mandat incohérente (${t1} / ${t2})`);
    if (!new RegExp(sp(X.quorum)).test(text)) fail('chiffres', `quorum d’assemblée absent ou différent de 10 % / 10 membres (${X.quorum})`);
    for (const m of text.replace(/https?:\/\/\S+/g, '').matchAll(/(\d+(?:[.,]\d+)?)\s?%/g)) if (parseFloat(m[1].replace(',', '.')) > 100) fail('chiffres', `pourcentage > 100 : ${m[0]}`);
    const brd = new RegExp(sp(X.board).replace(sp('{n}'), '(\\d+)'));
    const seats = text.match(brd) || (text.includes(X.single) ? [null, '1'] : null);
    if (!text.includes(X.glance)) fail('structure', `page « ${X.glance} » absente`);
    {
      const foot = (res.html.match(/<footer class="master-footer">[\s\S]*?<\/footer>/) || [''])[0];
      if (!/\d{4}(–\d{4})? Mutua · [\s\S]*rel="license">CC BY-SA 4\.0<\/a>/.test(foot)) fail('structure', 'pied « 🄯 année Mutua · … · CC BY-SA 4.0 » absent');
      if (/Charles Tison|tison\.pro/.test(foot)) fail('structure', 'nom personnel dans le pied');
      const notice = (res.html.match(/<section class="master-legal-notice"[\s\S]*?<\/section>/) || [''])[0];
      const n = (text.match(/Charles Tison/g) || []).length;
      if (n !== 1 || !/Charles Tison · <a href="mailto:charles@tison\.pro">/.test(notice)) fail('structure', `crédit attendu une fois, dans l'avis de la page 2 (trouvé ${n} fois)`);
    }
    if (!seats || +seats[1] < (legal.min.single_administrator_max_members ? 1 : legal.min.board_min_seats ? Math.min(legal.min.board_min_seats.value, legal.founders) : Math.min(3, legal.founders)) || +seats[1] > 15) fail('chiffres', `taille du conseil invalide (${seats && seats[1]})`);
    if (!res.currency) fail('chiffres', `devise inconnue pour la part sociale (${res.shareLabel})`);
    // 5. Jargon
    const body = text.replace(/https?:\/\/\S+/g, '').replace(/sha256:[0-9a-f]+/g, '').replace(j.law_name, '').replace(LAW_NAMES.lawName(j.id, (j.ui_languages || j.languages || [])[0] || '', ''), '');
    const jar = body.match(JARGON_RE);
    if (jar) fail('jargon', `« ${jar[0]} » — ${body.slice(Math.max(0, jar.index - 50), jar.index + 30).replace(/\n/g, ' ')}`);
    // 6. Anti-capture et anti-fondateur
    const AC = X.ac.map(x => new RegExp(sp(x)));
    for (const re of AC) if (!re.test(text)) fail('protections', `absente : ${re.source}`);
    // 7. Avis juridique : page 2 seulement
    const nNotice = res.blocks.filter(t => t === 'legalNotice').length;
    if (nNotice !== 1 || res.blocks[0] !== 'docHeader' || res.blocks[1] !== 'legalNotice') fail('avis', `ordre des blocs : ${res.blocks.slice(0, 3).join(',')} (${nNotice} avis)`);
    const noticeHtml = (res.html.match(/<section class="master-legal-notice"[\s\S]*?<\/section>/) || [''])[0];
    {
      const nt = textOf(noticeHtml), pos = X.noticeLangs.map(nl => nt.indexOf(X.noticeFirst[nl]));
      if (pos.some(p => p < 0) || pos.some((p, i) => i && p <= pos[i - 1])) fail('avis', `avis attendu en ${X.noticeLangs.join(' → ')} (positions ${pos.join(',')})`);
      if (X.noticeLangs.length !== new Set(X.noticeLangs).size || X.noticeLangs.length < 2) fail('avis', `langues de l’avis : ${X.noticeLangs.join(',')}`);
    }
    const outside = textOf(res.html.replace(noticeHtml, ''));
    const warn = outside.match(NOTICE_RE);
    if (warn) fail('avis', `avertissement hors page 2 : « ${warn[0]} » — ${outside.slice(Math.max(0, warn.index - 60), warn.index + 40).replace(/\n/g, ' ')}`);
    // 8. Exports
    if (res.pdfError) fail('export', 'PDF : ' + res.pdfError);
    else if (res.pdfPages !== 'print') {
      if (!(res.pdfPages >= 4)) fail('export', `PDF trop court (${res.pdfPages} pages)`);
      if (!(res.pdfPage2 || '').includes(X.notice)) fail('export', 'PDF : avis absent de la page 2');
    }
    if (res.docxError) fail('export', 'DOCX : ' + res.docxError);
    else {
      const paras = res.docx.split('<w:p>');
      const firstBreak = paras.findIndex(p => p.includes('<w:pageBreakBefore/>'));
      if (firstBreak < 0 || !paras[firstBreak].includes(X.notice)) fail('export', 'DOCX : la page 2 ne commence pas par l’avis');
      if (res.docx.split(X.notice).length !== 2) fail('export', 'DOCX : avis répété');
    }
    if (!res.preview) fail('export', 'aperçu en direct absent');
    // 9. Langue du document et seconde langue (désactivée par défaut)
    if (L.t) {
      const base = String(L.t.default || '').toLowerCase().split('-')[0];
      // Repli déclaré au registre (ex. Catalogne : statuts en espagnol tant que le catalan n'est pas prêt).
      const docFb = j.languages && !Array.isArray(j.languages) && j.languages.fallback;
      const expDoc = docFb || (res.ready.includes(L.t.default) ? L.t.default : res.ready.includes(base) ? base : 'en');
      if (res.lang !== expDoc) fail('langue', `document en ${res.lang} au lieu de ${expDoc}`);
    }
    const sec = await page.evaluate(() => {
      const m0 = window.__mutuaMasterDoc;
      const other = m0.lang === 'fr' ? 'en' : 'fr';
      const cb = document.getElementById('doc-annex-' + other);
      const off = ['en', 'fr'].every(l => !document.getElementById('doc-annex-' + l)?.checked) && !m0.annexLangs;
      if (!cb) return { off, missing: true };
      cb.checked = true;
      const m = buildMasterNow();
      const st = m.blocks.find(b => b.annexStart);
      const r = { off, annex: !!st && st.annexLang === other, notices: m.blocks.filter(b => b.type === 'legalNotice').length, last: m.blocks[m.blocks.length - 1].type, annexBlocks: m.blocks.filter(b => b.lang === other).length };
      cb.checked = false; buildMasterNow();
      return r;
    });
    if (!sec.off) fail('langue', 'seconde langue activée par défaut');
    if (sec.missing) fail('langue', 'option de seconde langue absente');
    else {
      if (!sec.annex || sec.annexBlocks < 5) fail('langue', 'annexe en seconde langue absente une fois l’option activée');
      if (sec.notices !== 1) fail('avis', `avis répété avec l’annexe (${sec.notices})`);
      if (sec.last !== 'docFooter') fail('langue', 'annexe placée après le pied de document');
    }
    if (errors.length) fail('js', errors.slice(0, 2).join(' | '));
    return { id: j.id, lang: res.lang, fails, recap: res.recap };
  } catch (e) {
    fail('exception', e.message.split('\n')[0]);
    return { id: j.id, fails };
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ headless: true });
const results = [];
const queue = targets.slice();
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (queue.length) {
    const j = queue.shift();
    const r = await checkOne(browser, j);
    results.push(r);
    console.log(`${r.fails.length ? '✗' : '✓'} ${j.id}${r.fails.length ? '\n    ' + r.fails.join('\n    ') : ''}`);
  }
}));
await browser.close();
results.sort((a, b) => a.id.localeCompare(b.id));
const ok = results.filter(r => !r.fails.length).length;
fs.writeFileSync(reportPath, JSON.stringify({ base, total: results.length, ok, results }, null, 2));
console.log(`\n${ok}/${results.length} juridictions conformes.`);
process.exit(ok === results.length ? 0 : 1);

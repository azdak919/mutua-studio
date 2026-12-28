// SPDX-License-Identifier: AGPL-3.0-only
// Mom-test CI: jszip vendor + PDF/HTML export API surface.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const JSZIP = path.join(ROOT, 'web/assets/vendor/jszip.min.js');
const GENERATE = path.join(ROOT, 'web/generate.html');
const ASSEMBLER = path.join(ROOT, 'web/assets/governance/governance-document-assembler.js');
const AR_MANIFEST = path.join(ROOT, 'web/assets/jurisdictions/packs/ar/manifest.json');

test('vendor jszip is present for ODT export (Pages-safe path)', () => {
  assert.ok(fs.existsSync(JSZIP), 'web/assets/vendor/jszip.min.js must exist');
  const size = fs.statSync(JSZIP).size;
  assert.ok(size > 10_000, 'jszip.min.js looks too small: ' + size);
  const head = fs.readFileSync(JSZIP, 'utf8').slice(0, 200);
  assert.ok(/JSZip|jszip/i.test(head), 'file should look like jszip');
});

test('generate.html wires PDF primary + ODT + jszip vendor', () => {
  const html = fs.readFileSync(GENERATE, 'utf8');
  assert.ok(html.includes('gov-export-master-pdf'), 'PDF export button id');
  assert.ok(html.includes('gov-export-master-odt'), 'ODT export button id');
  assert.ok(
    /assets\/vendor\/jszip\.min\.js/.test(html),
    'generate.html must load vendored jszip'
  );
  assert.ok(!/node_modules\/jszip/.test(html), 'must not load jszip from node_modules');
});

test('assembler exposes downloadPdf (print-to-PDF path)', () => {
  const src = fs.readFileSync(ASSEMBLER, 'utf8');
  assert.ok(/function downloadPdf\s*\(/.test(src), 'downloadPdf function');
  assert.ok(/downloadPdf:\s*downloadPdf/.test(src), 'public API downloadPdf');
  assert.ok(/print-html|Save as PDF|print\(\)/.test(src), 'honest print-based PDF path');
});

test('Argentina pack is published for jur=ar smoke', () => {
  assert.ok(fs.existsSync(AR_MANIFEST), 'ar pack manifest');
  const man = JSON.parse(fs.readFileSync(AR_MANIFEST, 'utf8'));
  assert.equal(man.leafId, 'ar');
  assert.ok(man.current, 'current version');
  const packFile = path.join(ROOT, 'web/assets/jurisdictions/packs/ar', man.versions[0].file);
  assert.ok(fs.existsSync(packFile), 'ar pack file ' + packFile);
});

test('sector auto-map beer keywords present in generator', () => {
  const gen = fs.readFileSync(path.join(ROOT, 'web/assets/mutua-generator.js'), 'utf8');
  assert.ok(/SECTOR_HINTS/.test(gen), 'SECTOR_HINTS');
  assert.ok(/beer|brew|cervec/.test(gen), 'beer/brew keywords');
  assert.ok(/suggestSectorFromDomaine/.test(gen), 'suggestSectorFromDomaine');
});

test('dossier: summary, single legal notice on page 2, anti-capture, no in-body caveats', () => {
  const Engine = require(path.join(ROOT, 'web/assets/governance/mutua-governance-engine.js'));
  const Assembler = require(ASSEMBLER);
  const model = {
    lang: 'en',
    identity: { legalName: 'Test Co-op', registeredOfficeCity: 'Testville', sector: 'agriculture' },
    mission: { statement: 'Serve producer-members fairly.', protected: true, source: 'organization_choice' },
    powers: [
      { id: 'amend.mission', reserved: true, ownerBodyCanonical: 'general_assembly', label: 'Amend mission' },
      { id: 'day_to_day', reserved: false, ownerBodyCanonical: 'board' },
    ],
    bodies: [],
    memberClasses: [],
    meetingRules: [],
    continuity: {},
    dueProcess: { conflictOfInterest: {}, disciplinary: {}, removal: {} },
    emergency: {},
    dissolutionRule: {},
    inactivityRule: {},
    documentHierarchy: Engine.defaultDocumentHierarchy('en'),
    amendmentRules: [],
    delegationRules: [],
    roles: [],
    policyModules: [],
    openQuestions: [],
  };
  const modules = Engine.buildSeparatedDocuments(model, Engine.runResilience(model), {
    leafId: 'au-qld',
    packVersion: '1.0.0',
    packStatus: 'scaffold',
    lawName: 'CNL (indicative)',
    officialSource: 'https://www.legislation.qld.gov.au/',
  });
  const doc = Assembler.assemble(modules, {
    lang: 'en',
    model,
    packMeta: {
      leafId: 'au-qld',
      packVersion: '1.0.0',
      packStatus: 'scaffold',
      lawName: 'CNL (indicative)',
      officialSource: 'https://www.legislation.qld.gov.au/',
    },
    documentStatus: 'design_draft',
    documentVersion: '1.0.0',
    pageFormat: 'letter',
  });
  const html = Assembler.treeToHtml(doc);
  assert.ok(/\nYour co-op at a glance<\/h2>/.test(html), 'one-page summary');
  assert.ok(html.indexOf('Your co-op at a glance') < html.indexOf('<nav class="master-toc"'), 'summary before contents');
  assert.ok(/Part 1 — Statutes and bylaws/.test(html) && /Part 2 — Founders’ guide/.test(html), 'two parts');
  assert.ok(/<th scope="col">Majority needed<\/th>/.test(html), 'who-decides-what table');
  for (const jargon of [/Design draft/, /subject to legal classes/i, / -> /, /Document version/i]) {
    assert.ok(!jargon.test(html), 'plain wording: ' + jargon);
  }
  const foot = doc.blocks[doc.blocks.length - 1];
  assert.strictEqual(foot.type, 'docFooter', 'footer last');
  const yy = new Date().getFullYear();
  assert.deepStrictEqual(foot.lines, [(yy > 2026 ? '2026–' + yy : String(yy)) + ' Mutua · Made with ❤ in Québec · CC BY-SA 4.0'], 'footer: years, Mutua, origin, licence');
  assert.ok(!/Charles Tison|tison\.pro/.test(foot.lines.join(' ')), 'no personal name in the footer');
  assert.strictEqual((html.match(/Charles Tison · <a href="mailto:charles@tison\.pro">/g) || []).length, 1, 'credit once, with mailto');
  assert.ok(/rel="license"/.test(html) && /creativecommons\.org\/licenses\/by-sa\/4\.0/.test(html), 'licence link in HTML footer');
  for (const jargon of [/Mutua safeguard/i, /Local law prevails/i, /Data fingerprint/i, /Open questions/i, /Coherence review/i, /Annex — Document hierarchy/i]) {
    assert.ok(!jargon.test(html), 'no internal wording: ' + jargon);
  }
  assert.ok(!/What Mutua claims/i.test(html), 'no epistemic section');
  assert.ok(!/Resilience check/i.test(html), 'no resilience section');
  assert.ok(/Protections against capture/i.test(html), 'anti-capture section');
  // Une seule page d'avis juridique, en page 2 (juste après la couverture).
  assert.strictEqual((html.match(/class="master-legal-notice"/g) || []).length, 1, 'one legal notice');
  assert.ok(html.indexOf('<header class="master-cover"') < html.indexOf('<section class="master-legal-notice"'), 'notice after cover');
  assert.ok(html.indexOf('<section class="master-legal-notice"') < html.indexOf('<nav class="master-toc"'), 'notice before TOC');
  assert.strictEqual((html.match(/not legal advice/gi) || []).length, 1, 'legal-advice wording only once');
  assert.ok(html.includes('legislation.qld.gov.au'), 'official source in HTML');
  // Clauses de survie par défaut (réserve, rachat, blocage des actifs, manuel).
  assert.ok(/at least 10% of the surplus goes to an indivisible reserve, until it reaches 50% of the share capital/.test(html), 'reserve clause');
  assert.ok(/repaid at par value within at most 3 years/.test(html), 'redemption clause');
  assert.ok(/At most 10% of the share capital is redeemed per financial year/.test(html), 'redemption cap');
  assert.ok(/never to members/.test(html) && /conversion into another type of company requires three quarters/i.test(html), 'asset lock');
  assert.ok(/Before you incorporate/.test(html) && /The first 3 years/.test(html), 'handbook checklist');
  assert.ok(/Get support: Business Council of Co-operatives and Mutuals — https:\/\/bccm.coop\//.test(html), 'support line');
  assert.ok(/within 6 months of election/.test(html), 'board training');
  assert.ok(/presents the financial statements/.test(html), 'annual meeting');
  assert.ok(/Graduated sanctions/.test(html) && /Conflict of interest policy/.test(html), 'disputes and COI');
});

test('survival defaults: local law wins when stricter', () => {
  const SV = require(path.join(ROOT, 'web/assets/governance/mutua-survival-defaults.js'));
  assert.strictEqual(SV.resolve('it').reservePct, 30);
  assert.strictEqual(SV.resolve('es').reservePct, 20);
  assert.strictEqual(SV.resolve('cl').reservePct, 18);
  assert.strictEqual(SV.resolve('co').reservePct, 20);
  assert.strictEqual(SV.resolve('pe').reservePct, 20);
  assert.strictEqual(SV.resolve('uy').reservePct, 15);
  assert.strictEqual(SV.resolve('gh').reservePct, 25);
  assert.strictEqual(SV.resolve('ma').reservePct, 10);
  assert.strictEqual(SV.resolve('ma').reserveCap, 'capital');
  assert.strictEqual(SV.resolve('sn').reservePct, 20);
  assert.strictEqual(SV.resolve('vn').reservePct, 10);
  assert.notStrictEqual(SV.resolve('us-ma').support.url, 'https://www.odco.gov.ma/', 'ma vs us-ma');
  assert.strictEqual(SV.resolve('pe').support.url, 'https://confenacoope.com/');
  assert.strictEqual(SV.resolve('ca-pe').support.url === 'https://confenacoope.com/', false, 'pe vs ca-pe');
  assert.strictEqual(SV.resolve('fr').reserveCap, 'capital');
  assert.strictEqual(SV.resolve('us-ny').reservePct, 10);
  assert.strictEqual(SV.resolve('it', { reservePct: 5 }).reservePct, 30, 'cannot go below law');
  assert.strictEqual(SV.resolve('us-ny', { redemptionYears: 9 }).redemptionYears, 3, 'max 3 years');
  assert.strictEqual(SV.resolve('xx').support.url, 'https://ica.coop/');
});

test('governance engine emits EN resilience titles when model.lang=en', () => {
  const Engine = require(path.join(ROOT, 'web/assets/governance/mutua-governance-engine.js'));
  const model = {
    lang: 'en',
    identity: { legalName: 'High Plains Hop Cooperative' },
    powers: [
      { id: 'amend.mission', reserved: true, ownerBodyCanonical: 'general_assembly', threshold: { type: 'supermajority' } },
    ],
    bodies: [{ id: 'ga', canonical_id: 'general_assembly' }, { id: 'board', canonical_id: 'board' }],
    meetingRules: [{ id: 'm-ga', bodyId: 'ga', quorumFraction: 0.5, alternateConvocationRole: 'board.secretary' }],
    continuity: {
      staggeredElections: true,
      termYears: 3,
      vacancyRules: [{ id: 'vac-chair', trigger: 'chair', appointmentAuthority: 'board', successionOrder: ['board.secretary'] }],
      archiveCustodyRole: 'board.secretary',
      digitalAccessTransfer: true,
    },
    dueProcess: {
      conflictOfInterest: { disclosureRequired: true, recusalRequired: true },
      disciplinary: { writtenNotice: true, factsDescribed: true, rightToRespond: true, impartialDecider: true, reasonedDecision: true, proportionalSanction: true, appealDefined: true, appealIndependent: true },
      removal: { ownerBody: 'general_assembly', noticeRequired: true, rightToBeHeard: true },
    },
    emergency: { enabled: true, holderRoleOrBody: 'board.chair', requiresRatification: true, ratificationBody: 'board', ratificationDays: 14, lapseIfNotRatified: true },
    inactivityRule: { defined: true, revivalProcedure: true },
    dissolutionRule: { defined: true, assetDestinationDefined: true, ownerBody: 'general_assembly' },
    documentHierarchy: Engine.defaultDocumentHierarchy('en'),
    amendmentRules: [{ id: 'am', boardMaySelfLimit: false }],
    delegationRules: [],
    memberClasses: [],
    roles: [],
    policyModules: [],
  };
  const report = Engine.runResilience(model);
  assert.equal(report.lang, 'en');
  const titles = (report.scenarios || []).map((s) => s.title).join('\n');
  assert.ok(titles.includes('The chair resigns suddenly.'), 'EN chair scenario');
  assert.ok(!titles.includes('La présidence démissionne'), 'no FR chair title');
  assert.ok(titles.includes('No one stands for a position.'), 'EN no-candidates');
});

test('printCss: sober hierarchy + EN table headers', () => {
  const Assembler = require(ASSEMBLER);
  const css = Assembler.printCss('letter', false);
  assert.ok(css.includes('--brand'), 'CSS custom properties for brand');
  assert.ok(css.includes('var(--brand)'), 'brand variable used');
  assert.ok(css.includes('.master-cover'), 'cover styles');
  assert.ok(!css.includes('linear-gradient'), 'sober, prints in black and white');
  assert.ok(css.includes('font-size:11pt'), '11 pt body');

  const enDoc = {
    lang: 'en',
    title: 'Test',
    documentStatusLabel: 'Design draft',
    pageFormat: 'letter',
    meta: { adopted: false },
    blocks: [
      {
        type: 'kv',
        rows: [['Territory', 'Wyoming'], ["Assemblée des membres", 'voting']],
      },
      { type: 'p', text: 'mesures conservatoires and Conseil d’administration' },
    ],
  };
  const html = Assembler.treeToHtml(enDoc);
  assert.ok(html.includes('>Field<'), 'EN kv header Field');
  assert.ok(html.includes('>Value<'), 'EN kv header Value');
  assert.ok(!html.includes('>Champ<'), 'no French Champ in EN doc');
  assert.ok(html.includes("Members' assembly") || html.includes('Members’ assembly'), 'FR body polished');
  assert.ok(html.includes('protective interim measures'), 'mesures conservatoires polished');
  assert.ok(html.includes('Board of directors'), 'Conseil polished');
  assert.strictEqual(Assembler.territoryLabel('us-wy', 'en'), 'Wyoming (United States)');
});

test('survival defaults: asset lock cites the local law where it sets the rule', () => {
  const SV = require(path.join(ROOT, 'web/assets/governance/mutua-survival-defaults.js'));
  assert.match(SV.assetLockSentence(SV.resolve('ca-nl'), true), /115\(5\)/);
  assert.match(SV.assetLockSentence(SV.resolve('ca-ns'), false), /61G/);
  assert.match(SV.assetLockSentence(SV.resolve('ca-qc'), true), /183\.10/);
  assert.match(SV.assetLockSentence(SV.resolve('cl'), false), /[Aa]rt\. 40/);
  assert.match(SV.assetLockSentence(SV.resolve('co'), false), /121/);
  assert.match(SV.assetLockSentence(SV.resolve('pe'), false), /55/);
  assert.match(SV.assetLockSentence(SV.resolve('uy'), false), /INACOOP/);
  assert.match(SV.assetLockSentence(SV.resolve('gh'), false), /58\(l\)/);
  assert.match(SV.assetLockSentence(SV.resolve('ug'), false), /136\(3\)/);
  assert.match(SV.assetLockSentence(SV.resolve('mw'), false), /82\(3\)/);
  assert.match(SV.assetLockSentence(SV.resolve('mu'), false), /100\(1\)\(j\)/);
  assert.match(SV.assetLockSentence(SV.resolve('my'), false), /79\(4\)/);
  assert.match(SV.assetLockSentence(SV.resolve('vu'), false), /46\(3\)/);
  assert.match(SV.assetLockSentence(SV.resolve('to'), false), /50\(3\)/);
  assert.match(SV.assetLockSentence(SV.resolve('sb'), false), /42\(3\)/);
  assert.match(SV.assetLockSentence(SV.resolve('ma'), false), /84/);
  assert.match(SV.assetLockSentence(SV.resolve('sn'), false), /196/);
  assert.match(SV.assetLockSentence(SV.resolve('vn'), false), /101/);
  assert.match(SV.assetLockSentence(SV.resolve('fr'), true), /art\. 19/);
  assert.match(SV.assetLockSentence(SV.resolve('es'), false), /75\.2/);
  assert.match(SV.assetLockSentence(SV.resolve('cz'), false), /§ 38\(3\)/);
  assert.match(SV.resolve('ca-qc').lawRef.fr, /art\. 146/);
  assert.match(SV.assetLockSentence(SV.resolve('cy'), true), /49\(3\)/);
  assert.match(SV.assetLockSentence(SV.resolve('hr'), false), /art\. 47/i);
  assert.match(SV.assetLockSentence(SV.resolve('at'), false), /§ 48/);
  assert.match(SV.assetLockSentence(SV.resolve('dk'), false), /§ 19 h/);
  assert.match(SV.assetLockSentence(SV.resolve('ee'), true), /§ 89\(1\)/);
  assert.match(SV.assetLockSentence(SV.resolve('gr'), false), /10\(2\)/);
  assert.match(SV.assetLockSentence(SV.resolve('ie'), false), /s\. 58/);
  assert.strictEqual(SV.resolve('gr').lawRef.en, 'Law 1667/1986, art. 9');
  assert.match(SV.assetLockSentence(SV.resolve('hu'), false), /3:334\(2\)/);
  assert.match(SV.assetLockSentence(SV.resolve('hu'), false), /conversion into a business company/);
  assert.match(SV.support('hu').name, /OSZT/);
  assert.strictEqual(SV.LAW.hu, undefined);
  assert.match(SV.assetLockSentence(SV.resolve('lu'), true), /812-6/);
  assert.match(SV.assetLockSentence(SV.resolve('mt'), false), /105\(3\)/);
  assert.match(SV.assetLockSentence(SV.resolve('nl'), false), /23b\(1\)/);
  assert.strictEqual(SV.LAW.mt.pct, 20);
  assert.match(SV.assetLockSentence(SV.resolve('pl'), false), /125 § 5/);
  assert.match(SV.assetLockSentence(SV.resolve('sk'), false), /259\(3\)/);
  assert.match(SV.assetLockSentence(SV.resolve('si'), false), /Art\. 48/);
  assert.match(SV.assetLockSentence(SV.resolve('se'), false), /2018:672/);
  assert.strictEqual(SV.LAW.pl.pct, 5);
  assert.strictEqual(SV.LAW.sk.pct, 10);
  assert.strictEqual(SV.LAW.si.pct, 5);
  assert.match(SV.assetLockSentence(SV.resolve('no'), false), /135\(4\)/);
  assert.match(SV.assetLockSentence(SV.resolve('is'), false), /5, point 12/);
  assert.strictEqual(SV.LAW.is.pct, 10);
  assert.ok(SV.LAW.is.capByLaw);
  assert.match(SV.assetLockSentence(SV.resolve('lv'), false), /82\(1\)/);
  assert.strictEqual(SV.LAW.lv, undefined);
  assert.match(SV.assetLockSentence(SV.resolve('lt'), false), /21\(5\)\(8\)/);
  assert.match(SV.assetLockSentence(SV.resolve('lt'), false), /12\(1\)/);
  assert.match(SV.support('lt').name, /Lietkoopsąjunga/);
  assert.strictEqual(SV.support('lt').url, 'https://www.lvks.lt/');
  assert.strictEqual(SV.LAW.lt.pct, 5);
  assert.strictEqual(SV.resolve('lt').reservePct, 10);
  assert.strictEqual(SV.resolve('lt').reserveCap, 'half');
  assert.strictEqual(SV.LAW.th.pct, 10);
  assert.strictEqual(SV.resolve('th').reservePct, 10);
  assert.strictEqual(SV.resolve('th').reserveCap, 'none');
  assert.match(SV.assetLockSentence(SV.resolve('th'), false), /Section 86 of the Thai Co-operatives Act/);
  assert.match(SV.assetLockSentence(SV.resolve('th'), true), /art. 86/);
  assert.strictEqual(SV.support('th').url, 'https://www.clt.or.th/');
});

test('survival defaults: reserve minimums for HR and CY', () => {
  const SV = require(path.join(ROOT, 'web/assets/governance/mutua-survival-defaults.js'));
  assert.strictEqual(SV.LAW.hr.pct, 5);
  assert.ok(SV.LAW.hr.capToCapital);
  assert.strictEqual(SV.LAW.cy.pct, 50);
  assert.ok(SV.LAW.cy.noCap);
  assert.strictEqual(SV.SUPPORT.be.url, 'https://febecoop.be/');
});

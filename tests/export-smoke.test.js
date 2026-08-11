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

test('topgun printCss: brand hierarchy + EN table headers', () => {
  const Assembler = require(ASSEMBLER);
  const css = Assembler.printCss('letter', false);
  assert.ok(css.includes('--brand'), 'CSS custom properties for brand');
  assert.ok(css.includes('#0f766e') || css.includes('var(--brand)'), 'teal brand present');
  assert.ok(css.includes('.master-cover'), 'cover styles');
  assert.ok(css.includes('linear-gradient'), 'cover gradient');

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

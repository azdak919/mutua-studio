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

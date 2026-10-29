// SPDX-License-Identifier: AGPL-3.0-or-later
// Garde-fou : aucun « draft » (ni -alpha, -beta…) dans les versions, les packs
// ou les métadonnées des documents générés. Versions SemVer propres uniquement.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const PACKS = path.join(ROOT, 'web', 'assets', 'jurisdictions', 'packs');
const SEMVER = /^\d+\.\d+\.\d+$/;
const DRAFT = /draft|alpha|beta|brouillon/i;

test('package.json : version SemVer propre', () => {
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
  assert.match(v, SEMVER);
});

for (const id of fs.readdirSync(PACKS).filter((d) => fs.statSync(path.join(PACKS, d)).isDirectory())) {
  test(`pack ${id} : versions propres, aucun fichier orphelin, aucun « draft »`, () => {
    const dir = path.join(PACKS, id);
    const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
    assert.match(m.current, SEMVER, 'manifest.current');
    const listed = new Set((m.versions || []).map((v) => { assert.match(v.version, SEMVER); return v.file; }));
    for (const f of fs.readdirSync(dir).filter((f) => f !== 'manifest.json')) {
      assert.ok(listed.has(f), `${f} absent du manifeste (pack périmé)`);
      const p = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      for (const k of ['version', 'packVersion', 'disclaimerLevel', 'status', 'documentStatus']) {
        if (p[k] != null) assert.doesNotMatch(String(p[k]), DRAFT, `${f} : ${k}=${p[k]}`);
      }
    }
  });
}

test('document généré : version 1.0.0, ni bandeau ni historique « draft »', () => {
  const G = require('../web/assets/governance/mutua-governance-engine.js');
  const M = require('../web/assets/governance/mutua-master-document.js');
  const model = JSON.parse(fs.readFileSync(path.join(ROOT, 'fixtures', 'governance', 'fixture-cooperative-du-phare.json'), 'utf8'));
  const modules = G.buildSeparatedDocuments(model, G.runResilience(model), { leafId: model.jurisdictionLeafId, packVersion: '1.0.0', contentHash: 'sha256:test' });
  for (const lang of ['fr', 'en']) {
    const doc = M.assembleMasterDocument(modules, { lang, model });
    const meta = JSON.stringify({ v: doc.documentVersion, s: doc.documentStatus, m: doc.meta });
    assert.doesNotMatch(meta, DRAFT, `${lang} : métadonnées ${meta.slice(0, 200)}`);
    if (doc.documentVersion) assert.match(doc.documentVersion, SEMVER);
    const html = M.masterDocumentToHtml ? M.masterDocumentToHtml(doc) : '';
    assert.doesNotMatch(html, /class="[^"]*draft-banner|>\s*(DRAFT|BROUILLON)\s*</i, `${lang} : bandeau DRAFT`);
  }
});

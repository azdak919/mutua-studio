/**
 * Smoke test: pack language triple + presentLang rules (Node, no DOM).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packsRoot = path.resolve(__dirname, '../jurisdictions/packs');

function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map((k) => JSON.stringify(k) + ':' + canonicalJson(value[k])).join(',') + '}';
  }
  return JSON.stringify(value);
}

function loadPack(leaf) {
  const dir = path.join(packsRoot, leaf);
  const files = fs.readdirSync(dir).filter((f) => f.includes('@') && f.endsWith('.json'));
  const f = files.find((x) => x.includes('1.0.0')) || files[0];
  return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
}

function presentLang(docLang) {
  return String(docLang || 'en').indexOf('fr') === 0 ? 'fr' : 'en';
}

const cases = [
  ['ca-qc', 'fr'],
  ['au-nsw', 'en'],
  ['ar', 'es'],
  ['br', 'pt'],
  ['de', 'de'],
];

for (const [leaf, want] of cases) {
  const pack = loadPack(leaf);
  assert.equal(pack.uiLang, want, leaf + ' uiLang');
  assert.equal(pack.lang, want, leaf + ' lang');
  assert.equal(pack.langDefault, want, leaf + ' langDefault');
  const body = {};
  Object.keys(pack).forEach((k) => { if (k !== 'contentHash') body[k] = pack[k]; });
  const dig = crypto.createHash('sha256').update(canonicalJson(body)).digest('hex');
  assert.equal(pack.contentHash, 'sha256:' + dig, leaf + ' contentHash');
  assert.equal(presentLang(pack.uiLang), want === 'fr' ? 'fr' : 'en', leaf + ' presentLang');
}

// Mode constants expected in translate.js source
const translateSrc = fs.readFileSync(path.resolve(__dirname, '../translate.js'), 'utf8');
assert.match(translateSrc, /PLATFORM_MODE\s*=\s*'platform'/);
assert.match(translateSrc, /TERRITORY_MODE\s*=\s*'territory'/);
assert.match(translateSrc, /setTerritoryLanguage/);
assert.match(translateSrc, /resolveDocumentLang/);

console.log('i18n-modes.test.mjs OK');

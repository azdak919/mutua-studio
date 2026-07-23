const test = require('node:test');
const assert = require('node:assert/strict');
const loader = require('../web/assets/pack-loader.js');

function packFixture() {
  return {
    schemaVersion: 1,
    leafId: 'ca-qc',
    leafVersion: '1.2.0',
    packVersion: '1.2.0',
    specVersion: '1.0.0',
    grade: 'peer',
    sourceCommit: 'abc123',
    path: 'CA/QC',
    id: 'CA-QC',
    key: 'ca-qc',
    name: 'Québec',
    law: { name: 'Loi locale', registry: 'Registre', source_url: 'https://example.test/law' },
    lexicon: {
      mission: 'but', missionLegal: 'objet', articles: 'statuts', bylaws: 'règlement',
      board: 'conseil', shares: 'parts', patronage: 'ristournes', reserve: 'réserve',
      office: 'siège', meeting: 'assemblée',
    },
    constraints: { solidarityMinClasses: 2 },
    formOptions: {
      language_options: [{ value: 'français', label: 'Français' }],
      regions: [{ code: '01', label: 'Région' }],
    },
    types: [{
      id: 'solidarite', ir: 'multi_stakeholder', label: 'Solidarité', hint: 'Deux catégories',
      defaultMembers: { user: true, worker: true, support: false },
    }],
    typeLabels: { multi_stakeholder: 'de solidarité' },
    lang: 'fr',
    langDefault: 'fr',
    uiLang: 'fr',
    regionMode: 'select',
    contentHash: '',
  };
}

async function signedPack() {
  const pack = packFixture();
  pack.contentHash = await loader.contentHash(pack);
  return pack;
}

test('valid pack is ready only after hash and compatibility checks', async () => {
  const pack = await signedPack();
  const result = await loader.validateRuntimePack(pack, {
    leafId: 'ca-qc', version: '1.2.0', contentHash: pack.contentHash, manifestHash: pack.contentHash,
  });
  assert.equal(result.status, 'ready');
});

test('missing contract fields produce an incomplete result', async () => {
  const pack = await signedPack();
  pack.types = [];
  const result = await loader.validateRuntimePack(pack);
  assert.equal(result.status, 'incomplete');
  assert.ok(result.missing.includes('types'));
});

test('unsupported Standard version produces an incompatible result', async () => {
  const pack = await signedPack();
  pack.specVersion = '2.0.0';
  pack.contentHash = await loader.contentHash(pack);
  const result = await loader.validateRuntimePack(pack);
  assert.deepEqual(result, { status: 'incompatible', expected: '>=1.0.0 <2.0.0', received: '2.0.0' });
});

test('tampered pack produces a corrupt result', async () => {
  const pack = await signedPack();
  pack.name = 'Altéré';
  const result = await loader.validateRuntimePack(pack);
  assert.equal(result.status, 'corrupt');
});

test('unknown leaf is not-found without a network request', async () => {
  const result = await loader.loadPack({
    leafId: 'missing', registry: { jurisdictions: [] }, registryUrl: 'https://example.test/registry.json',
    fetchImpl: async () => { throw new Error('must not fetch'); },
  });
  assert.deepEqual(result, { status: 'not-found', leafId: 'missing' });
});

test('transport failure is distinct from an incomplete pack', async () => {
  const registry = {
    jurisdictions: [{ id: 'ca-qc', current_pack_version: '1.2.0', pack: { path: 'packs/ca-qc/ca-qc@1.2.0.json' } }],
  };
  const network = await loader.loadPack({
    leafId: 'ca-qc', registry, registryUrl: 'https://example.test/registry.json',
    fetchImpl: async () => { throw new Error('offline'); },
  });
  assert.equal(network.status, 'network-error');

  const incomplete = await loader.loadPack({
    leafId: 'ca-qc', registry, registryUrl: 'https://example.test/registry.json',
    fetchImpl: async () => ({ status: 404, ok: false }),
  });
  assert.deepEqual(incomplete, { status: 'incomplete', missing: ['distribution.manifest'] });
});

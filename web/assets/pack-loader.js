/**
 * SPDX-License-Identifier: AGPL-3.0-only
 * Strict loader for versioned Mutua jurisdiction packs.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MutuaPackLoader = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const EXPECTED_SCHEMA = 1;
  const EXPECTED_SPEC = '>=1.0.0 <2.0.0';
  /** Legacy short Canadian ids → hierarchical (ca-qc like au-nsw). */
  const LEGACY_LEAF_ALIASES = {
    qc: 'ca-qc', on: 'ca-on', mb: 'ca-mb', bc: 'ca-bc',
    ab: 'ca-ab', fed: 'ca-fed',
    // « sk » n'est plus un alias : c'est la Slovaquie (ISO 3166). Saskatchewan = ca-sk.
    // Australie : au-<état> → aus-<état> (« au » seul = Union africaine).
    'au-act': 'aus-act',
    'au-nsw': 'aus-nsw',
    'au-nt': 'aus-nt',
    'au-qld': 'aus-qld',
    'au-sa': 'aus-sa',
    'au-tas': 'aus-tas',
    'au-vic': 'aus-vic',
    'au-wa': 'aus-wa',
  };
  function resolveLeafId(leafId) {
    const id = String(leafId || '').toLowerCase();
    return LEGACY_LEAF_ALIASES[id] || id;
  }
  const BASE_REQUIRED = [
    'schemaVersion', 'leafId', 'leafVersion', 'packVersion', 'specVersion',
    'grade', 'sourceCommit', 'path', 'id', 'key', 'name', 'law.name',
    'law.registry', 'law.source_url', 'lexicon', 'constraints', 'formOptions',
    'types', 'typeLabels', 'lang', 'langDefault', 'uiLang', 'contentHash',
  ];
  const LEXICON_REQUIRED = [
    'mission', 'missionLegal', 'articles', 'bylaws', 'board',
    'shares', 'patronage', 'reserve', 'office', 'meeting',
  ];

  /**
   * @typedef {Object} RuntimePack
   * @property {number} schemaVersion
   * @property {string} leafId
   * @property {string} leafVersion
   * @property {string} packVersion
   * @property {string} specVersion
   * @property {string} contentHash
   */

  /**
   * @typedef {
   *   | {status:'ready', pack:RuntimePack}
   *   | {status:'incomplete', missing:string[], pack?:Partial<RuntimePack>}
   *   | {status:'incompatible', expected:string, received:string}
   *   | {status:'corrupt', reason:string}
   *   | {status:'network-error', reason:string}
   *   | {status:'not-found', leafId:string}
   * } PackLoadResult
   */

  function valueAt(obj, path) {
    return path.split('.').reduce(function (value, key) {
      return value == null ? undefined : value[key];
    }, obj);
  }

  function isMissing(value) {
    if (value == null || value === '') return true;
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'object') return Object.keys(value).length === 0;
    return false;
  }

  function canonicalJson(value) {
    if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
    if (value && typeof value === 'object') {
      return '{' + Object.keys(value).sort().map(function (key) {
        return JSON.stringify(key) + ':' + canonicalJson(value[key]);
      }).join(',') + '}';
    }
    return JSON.stringify(value);
  }

  async function sha256(text) {
    let cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
    if ((!cryptoApi || !cryptoApi.subtle) && typeof require === 'function') {
      cryptoApi = require('node:crypto').webcrypto;
    }
    if (!cryptoApi || !cryptoApi.subtle || typeof TextEncoder === 'undefined') {
      throw new Error('SHA-256 indisponible dans cet environnement');
    }
    const digest = await cryptoApi.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(digest)).map(function (byte) {
      return byte.toString(16).padStart(2, '0');
    }).join('');
  }

  async function contentHash(pack) {
    const body = {};
    Object.keys(pack || {}).forEach(function (key) {
      if (key !== 'contentHash') body[key] = pack[key];
    });
    return 'sha256:' + await sha256(canonicalJson(body));
  }

  function majorOf(version) {
    const match = String(version || '').match(/^(\d+)\./);
    return match ? Number(match[1]) : null;
  }

  function missingFields(pack) {
    const missing = BASE_REQUIRED.filter(function (path) {
      return isMissing(valueAt(pack, path));
    });
    LEXICON_REQUIRED.forEach(function (key) {
      if (isMissing(valueAt(pack, 'lexicon.' + key))) missing.push('lexicon.' + key);
    });
    (Array.isArray(pack && pack.types) ? pack.types : []).forEach(function (type, index) {
      ['id', 'ir', 'label', 'hint', 'defaultMembers'].forEach(function (key) {
        if (isMissing(type && type[key])) missing.push('types[' + index + '].' + key);
      });
    });
    const languageOptions = valueAt(pack, 'formOptions.language_options');
    if (!Array.isArray(languageOptions) || !languageOptions.length) {
      missing.push('formOptions.language_options');
    }
    if (pack && pack.regionMode === 'select') {
      const regions = valueAt(pack, 'formOptions.regions');
      if (!Array.isArray(regions) || !regions.length) missing.push('formOptions.regions');
    }
    return Array.from(new Set(missing));
  }

  /** @returns {Promise<PackLoadResult>} */
  async function validateRuntimePack(pack, expected) {
    expected = expected || {};
    if (!pack || typeof pack !== 'object' || Array.isArray(pack)) {
      return { status: 'corrupt', reason: 'Le pack JSON doit être un objet.' };
    }
    const missing = missingFields(pack);
    if (missing.length) return { status: 'incomplete', missing: missing, pack: pack };
    if (pack.schemaVersion !== EXPECTED_SCHEMA) {
      return {
        status: 'incompatible',
        expected: 'schemaVersion ' + EXPECTED_SCHEMA,
        received: 'schemaVersion ' + String(pack.schemaVersion),
      };
    }
    if (majorOf(pack.specVersion) !== 1) {
      return { status: 'incompatible', expected: EXPECTED_SPEC, received: String(pack.specVersion) };
    }
    if (expected.leafId && pack.leafId !== resolveLeafId(expected.leafId)) {
      return { status: 'corrupt', reason: 'leafId attendu ' + resolveLeafId(expected.leafId) + ', reçu ' + pack.leafId + '.' };
    }
    if (pack.key !== pack.leafId) {
      return { status: 'corrupt', reason: 'Le key du pack ne correspond pas à son leafId.' };
    }
    if (expected.version && pack.packVersion !== expected.version) {
      return { status: 'corrupt', reason: 'Version attendue ' + expected.version + ', reçue ' + pack.packVersion + '.' };
    }
    let calculated;
    try {
      calculated = await contentHash(pack);
    } catch (error) {
      return { status: 'corrupt', reason: error.message || String(error) };
    }
    if (calculated !== pack.contentHash) {
      return { status: 'corrupt', reason: 'Empreinte SHA-256 du contenu invalide.' };
    }
    const expectedHashes = [expected.contentHash, expected.manifestHash].filter(Boolean);
    if (expectedHashes.some(function (hash) { return hash !== pack.contentHash; })) {
      return { status: 'corrupt', reason: 'L’empreinte du pack ne correspond pas au Registry ou au manifest.' };
    }
    return { status: 'ready', pack: pack };
  }

  async function fetchJson(url, fetchImpl) {
    let response;
    try {
      response = await fetchImpl(url, { cache: 'no-store' });
    } catch (error) {
      return { error: { status: 'network-error', reason: error.message || String(error) } };
    }
    if (response.status === 404) return { missing: true };
    if (!response.ok) {
      return { error: { status: 'network-error', reason: 'HTTP ' + response.status + ' — ' + url } };
    }
    try {
      return { data: await response.json() };
    } catch (error) {
      return { error: { status: 'corrupt', reason: 'JSON invalide — ' + url } };
    }
  }

  /** @returns {Promise<PackLoadResult>} */
  async function loadPack(options) {
    const leafId = resolveLeafId(options && options.leafId);
    const registry = options && options.registry;
    const registryUrl = options && options.registryUrl;
    const fetchImpl = options && options.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    if (!leafId || !registry || !Array.isArray(registry.jurisdictions)) {
      return { status: 'not-found', leafId: leafId };
    }
    const entry = registry.jurisdictions.find(function (item) { return item.id === leafId; });
    if (!entry) return { status: 'not-found', leafId: leafId };
    if (!fetchImpl || !registryUrl) {
      return { status: 'network-error', reason: 'Transport de pack indisponible.' };
    }
    const packPath = entry.pack && entry.pack.path;
    if (!packPath) return { status: 'incomplete', missing: ['registry.pack.path'] };
    let declaredPackUrl;
    try {
      declaredPackUrl = new URL(packPath, registryUrl);
    } catch (_) {
      return { status: 'corrupt', reason: 'Chemin de pack invalide dans le Registry.' };
    }
    const manifestUrl = new URL('manifest.json', declaredPackUrl);
    const manifestResponse = await fetchJson(manifestUrl.href, fetchImpl);
    if (manifestResponse.error) return manifestResponse.error;
    if (manifestResponse.missing) {
      return { status: 'incomplete', missing: ['distribution.manifest'] };
    }
    const manifest = manifestResponse.data;
    if (!manifest || manifest.leafId !== leafId || !manifest.current || !Array.isArray(manifest.versions)) {
      return { status: 'corrupt', reason: 'Manifest de distribution invalide.' };
    }
    const version = manifest.versions.find(function (item) { return item.version === manifest.current; });
    if (!version || !version.file || !version.contentHash) {
      return { status: 'incomplete', missing: ['distribution.currentVersion'] };
    }
    if (entry.current_pack_version && manifest.current !== entry.current_pack_version) {
      return { status: 'corrupt', reason: 'Le manifest et le Registry déclarent des versions différentes.' };
    }
    if (new URL(version.file, manifestUrl).href !== declaredPackUrl.href) {
      return { status: 'corrupt', reason: 'Le chemin courant du manifest diffère du Registry.' };
    }
    const packResponse = await fetchJson(declaredPackUrl.href, fetchImpl);
    if (packResponse.error) return packResponse.error;
    if (packResponse.missing) {
      return { status: 'incomplete', missing: ['distribution.pack'] };
    }
    return validateRuntimePack(packResponse.data, {
      leafId: leafId,
      version: manifest.current,
      contentHash: entry.pack.content_hash,
      manifestHash: version.contentHash,
    });
  }

  return {
    EXPECTED_SCHEMA: EXPECTED_SCHEMA,
    EXPECTED_SPEC: EXPECTED_SPEC,
    LEGACY_LEAF_ALIASES: LEGACY_LEAF_ALIASES,
    resolveLeafId: resolveLeafId,
    canonicalJson: canonicalJson,
    contentHash: contentHash,
    missingFields: missingFields,
    validateRuntimePack: validateRuntimePack,
    loadPack: loadPack,
  };
});

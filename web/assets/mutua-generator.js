/**
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/**
 * Mutua — UI shell + survey collection for the governance compiler.
 *
 * Document generation is NOT done here. Pipeline:
 *   Survey → MutuaCompiler (IR → jurisdiction → editorial → presentation → render)
 *
 * This file: JUR meta, geo, form collect, wizard boot, download facade.
 */
(function (global) {
  'use strict';

  /**
   * Jurisdiction registry — seeded with Canada live packs; all G20/world packs
   * load Registry then a single versioned pack per leaf (no monolith).
   */
  /** Neutral fallback types — never Québec’s statutory triad */
  const GENERIC_TYPES_EN = [
    { id: 'worker', ir: 'worker', label: 'Worker', hint: 'Members work in the co-op',
      defaultMembers: { user: false, worker: true, support: false } },
    { id: 'consumer', ir: 'consumer', label: 'Consumer / user', hint: 'Members use goods or services',
      defaultMembers: { user: true, worker: false, support: false } },
    { id: 'producer', ir: 'producer', label: 'Producer / marketing', hint: 'Members market or process what they produce',
      defaultMembers: { user: true, worker: false, support: false } },
    { id: 'housing', ir: 'housing', label: 'Housing', hint: 'Members occupy or manage housing',
      defaultMembers: { user: true, worker: false, support: false } },
    { id: 'multi_stakeholder', ir: 'multi_stakeholder', label: 'Multi-stakeholder', hint: 'More than one member class',
      defaultMembers: { user: true, worker: true, support: false } },
  ];

  const JUR = {
    qc: {
      id: 'CA-QC',
      name: 'Québec',
      law: 'Loi sur les coopératives (RLRQ, c. C-67.2)',
      registry: 'Registraire des entreprises du Québec (REQ)',
      province: 'Québec',
      countryCodes: 'ca',
      stateNames: ['québec', 'quebec', 'qc'],
      langDefault: 'fr',
      regionMode: 'select',
      regionLabelFr: 'Région administrative',
      regionLabelEn: 'Administrative region',
      // C-67.2 statutory types — QC only
      types: [
        { id: 'travailleurs', ir: 'worker', label: 'Travailleurs',
          hint: 'Les membres travaillent dans l’entreprise (Loi sur les coopératives)',
          defaultMembers: { user: false, worker: true, support: false } },
        { id: 'consommateurs', ir: 'consumer', label: 'Consommateurs',
          hint: 'Les membres utilisent les biens ou services',
          defaultMembers: { user: true, worker: false, support: false } },
        { id: 'solidarite', ir: 'multi_stakeholder', label: 'Solidarité',
          hint: 'Au moins deux catégories de membres (C-67.2)',
          defaultMembers: { user: true, worker: true, support: false } },
      ],
      fieldReady: true,
    },
    on: {
      id: 'CA-ON',
      name: 'Ontario',
      law: 'Co-operative Corporations Act (RSO 1990, c. C.35)',
      registry: 'Ontario Business Registry',
      province: 'Ontario',
      countryCodes: 'ca',
      stateNames: ['ontario', 'on'],
      langDefault: 'en',
      regionMode: 'text',
      regionLabelFr: 'Région',
      regionLabelEn: 'Region',
      types: GENERIC_TYPES_EN.slice(),
      fieldReady: true,
    },
    mb: {
      id: 'CA-MB',
      name: 'Manitoba',
      law: 'The Cooperatives Act (Manitoba)',
      registry: 'Companies Office (Manitoba)',
      province: 'Manitoba',
      countryCodes: 'ca',
      stateNames: ['manitoba', 'mb'],
      langDefault: 'en',
      regionMode: 'text',
      regionLabelFr: 'Région',
      regionLabelEn: 'Region',
      types: GENERIC_TYPES_EN.slice(),
      fieldReady: true,
    },
    bc: {
      id: 'CA-BC',
      name: 'British Columbia',
      law: 'Cooperative Association Act (SBC 1999, c. 28)',
      registry: 'BC Registries',
      province: 'British Columbia',
      countryCodes: 'ca',
      stateNames: ['british columbia', 'bc', 'colombie-britannique'],
      langDefault: 'en',
      regionMode: 'text',
      regionLabelFr: 'Région',
      regionLabelEn: 'Region',
      types: GENERIC_TYPES_EN.slice(),
      fieldReady: true,
    },
  };

  /** Merge one runtime pack into JUR + MutuaCompiler runtime map */
  function mergeRuntimePack(key, pack) {
    if (!key || !pack) return;
    const lawName = (pack.law && pack.law.name) || pack.law || '';
    const registry = (pack.law && pack.law.registry) || pack.registry || '';
    // Pack types win; never fall back to QC triad for other keys
    const types = (Array.isArray(pack.types) && pack.types.length)
      ? pack.types
      : ((JUR[key] && JUR[key].types) || GENERIC_TYPES_EN.slice());
    JUR[key] = Object.assign({}, JUR[key] || {}, {
      id: pack.id || key.toUpperCase(),
      name: pack.name || key,
      law: lawName,
      registry: registry,
      province: pack.province || pack.name || key,
      countryCodes: pack.countryCodes || '',
      stateNames: pack.stateNames || [String(pack.name || key).toLowerCase()],
      langDefault: pack.langDefault || pack.lang || 'en',
      uiLang: pack.uiLang || pack.lang || pack.langDefault || 'en',
      regionMode: pack.regionMode || 'text',
      regionLabelFr: pack.regionLabelFr || 'Région',
      regionLabelEn: pack.regionLabelEn || 'Region',
      types: types,
      fieldReady: !!pack.fieldReady,
      status: pack.status || 'scaffold',
      path: pack.path || key,
      countryName: pack.countryName || pack.country || '',
      missionLegalNote: pack.missionLegalNote || '',
      hierarchy: pack.hierarchy || 'local_law_first_then_core',
      examples: pack.examples || null,
    });
    if (!global.MutuaRuntimePacks) global.MutuaRuntimePacks = {};
    const cpack = Object.assign({}, pack, {
      key: key,
      types: types,
      law: {
        name: lawName,
        registry: registry,
        source_url: (pack.law && pack.law.source_url) || pack.source_url || '',
      },
    });
    global.MutuaRuntimePacks[key] = cpack;
  }

  function getJurMeta(jurKey) {
    const k = String(jurKey || '').toLowerCase();
    if (JUR[k]) return JUR[k];
    // Neutral shell — never default to Québec for another jurisdiction
    return {
      id: k.toUpperCase() || 'LOCAL',
      name: k || 'Local',
      law: 'Local co-operative statute (verify)',
      registry: '',
      province: k,
      countryCodes: '',
      stateNames: [k],
      langDefault: 'en',
      uiLang: 'en',
      regionMode: 'text',
      regionLabelFr: 'Région',
      regionLabelEn: 'Region',
      types: GENERIC_TYPES_EN.slice(),
      fieldReady: false,
    };
  }

  function resolveUiLang(meta) {
    if (global.MutuaJurUI && MutuaJurUI.uiLangOf) return MutuaJurUI.uiLangOf(meta);
    const raw = String((meta && (meta.uiLang || meta.lang || meta.langDefault)) || 'en').toLowerCase();
    return raw.split('-')[0] || 'en';
  }

  function fillCoopTypeSelect(jurKey) {
    const meta = getJurMeta(jurKey);
    const typeSel = document.getElementById('coop-type');
    if (!typeSel) return;
    const lang = resolveUiLang(meta);
    const types = (meta.types && meta.types.length) ? meta.types : GENERIC_TYPES_EN;
    const cur = typeSel.value;
    const choose =
      (global.MutuaJurUI && MutuaJurUI.t(lang, 'typeChoose')) ||
      (lang === 'fr' ? '— Choisissez le type —' : lang === 'es' ? '— Elija un tipo —' : '— Choose a type —');
    typeSel.innerHTML = '';
    const blank = document.createElement('option');
    blank.value = '';
    blank.textContent = choose;
    typeSel.appendChild(blank);
    types.forEach(function (t) {
      const o = document.createElement('option');
      o.value = t.id;
      // Label only in the closed control; full hint in title + field-hint below
      o.textContent = t.label;
      o.title = t.hint || t.label;
      o.dataset.ir = t.ir || t.id;
      if (t.hint) o.dataset.hint = t.hint;
      typeSel.appendChild(o);
    });
    if (cur && types.some(function (t) { return t.id === cur; })) typeSel.value = cur;

    const hintEl = document.getElementById('coop-type-hint');
    if (hintEl) {
      const lawBit = meta.law ? String(meta.law).split('(')[0].trim() : '';
      const base =
        (global.MutuaJurUI && MutuaJurUI.t(lang, 'typeHint')) ||
        'Types follow local co-op law for this jurisdiction.';
      const place = meta.name || jurKey;
      hintEl.textContent = lawBit
        ? (base + ' · ' + place + ' — ' + lawBit)
        : (base + ' · ' + place);
    }
  }

  function assetsBase() {
    const s = document.querySelector('script[src*="mutua-generator.js"]');
    if (s && s.src) return s.src.replace(/[^/]+$/, '');
    return 'assets/';
  }

  /** Mutua Atlas registry (catalogue only — not legal SSOT). */
  let _registryCache = null;
  async function loadRegistry() {
    if (_registryCache) return _registryCache;
    const base = assetsBase();
    const urls = [base + 'jurisdictions/registry.json', base + '../public/registry/index.json', 'public/registry/index.json'];
    for (let i = 0; i < urls.length; i++) {
      try {
        const res = await fetch(urls[i], { cache: 'no-store' });
        if (!res.ok) continue;
        _registryCache = await res.json();
        console.log('[Mutua] Registry loaded:', (_registryCache.jurisdictions || []).length, 'leaves');
        return _registryCache;
      } catch (e) { /* try next */ }
    }
    console.warn('[Mutua] Registry not loaded');
    return null;
  }

  function gradeMessage(grade, lang) {
    const fr = (lang || 'en').indexOf('fr') === 0;
    const g = String(grade || 'S0').toUpperCase();
    const map = {
      S0: fr
        ? 'Structure initiale — Mutua connaît ce lieu, mais le module juridique n’est pas encore suffisamment développé. Une validation professionnelle est indispensable.'
        : 'Initial structure — Mutua knows this place exists, but the legal module is not yet developed enough. Professional validation is essential.',
      S1: fr
        ? 'Cartographie initiale — une première cartographie existe, sans revue complète. Validation professionnelle recommandée.'
        : 'Initial mapping — a first map exists without full review. Professional validation recommended.',
      S2: fr
        ? 'Revu par les mainteneurs Mutua — revue structurée effectuée. Une validation professionnelle demeure recommandée selon votre situation.'
        : 'Reviewed by Mutua maintainers — structured review done. Professional validation remains recommended for your situation.',
      S3: fr
        ? 'Revue locale attestée — attestation selon le processus Mutua. Ce n’est toujours pas un avis juridique individuel.'
        : 'Local review attested — per Mutua process. Still not individual legal advice.',
      SX: fr
        ? 'Déprécié ou non maintenu — non proposé par défaut dans Studio.'
        : 'Deprecated or unmaintained — hidden from Studio by default.',
    };
    return map[g] || map.S0;
  }

  async function loadJurisdictionPack(leafId) {
    const id = String(leafId || '').toLowerCase();
    if (!id) return null;
    if (global.MutuaRuntimePacks && global.MutuaRuntimePacks[id] && !global.MutuaRuntimePacks[id].missingPack) {
      return global.MutuaRuntimePacks[id];
    }
    const reg = await loadRegistry();
    let entry = null;
    if (reg && reg.jurisdictions) {
      entry = reg.jurisdictions.find(function (j) { return j.id === id; });
    }
    const base = assetsBase();
    const ver = (entry && entry.current_pack_version) || '0.1.0';
    const paths = [
      base + 'jurisdictions/packs/' + id + '/' + id + '@' + ver + '.json',
      base + 'jurisdictions/packs/' + id + '/manifest.json',
      base + '../public/packs/' + id + '/' + id + '@' + ver + '.json',
    ];
    for (let i = 0; i < paths.length; i++) {
      try {
        let url = paths[i];
        let res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) continue;
        let data = await res.json();
        if (data.versions && data.current) {
          // manifest → fetch version file
          const f = (data.versions[0] && data.versions[0].file) || (id + '@' + data.current + '.json');
          const packUrl = url.replace(/manifest\.json$/, f);
          res = await fetch(packUrl, { cache: 'no-store' });
          if (!res.ok) continue;
          data = await res.json();
        }
        if (data.leafId || data.key || data.lexicon || data.types) {
          mergeRuntimePack(id, data);
          console.log('[Mutua] Pack loaded', id, data.grade || '', data.contentHash || '');
          return global.MutuaRuntimePacks[id];
        }
      } catch (e) { /* next */ }
    }
    console.warn('[Mutua] Pack not found for', id);
    return null;
  }


  function showGradeBanner(jurKey, pack) {
    const host = document.getElementById('wizard-root') || document.getElementById('survey-form') || document.querySelector('main') || document.body;
    let el = document.getElementById('mutua-grade-banner');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mutua-grade-banner';
      el.setAttribute('role', 'status');
      el.style.cssText = 'margin:0.75rem 0;padding:0.85rem 1rem;border-radius:12px;border:1px solid #d8dee6;font-size:0.92rem;line-height:1.45;';
      const form = document.getElementById('survey-form');
      if (form && form.parentNode) form.parentNode.insertBefore(el, form);
      else host.insertBefore(el, host.firstChild);
    }
    const grade = (pack && pack.grade) || 'S0';
    const lang = document.documentElement.lang || 'fr';
    const colors = { S0: '#fef3c7', S1: '#ffedd5', S2: '#ccfbf1', S3: '#a7f3d0', SX: '#e5e7eb' };
    el.style.background = colors[grade] || colors.S0;
    const hash = (pack && (pack.contentHash || pack.content_hash)) || '';
    const ver = (pack && (pack.packVersion || pack.leafVersion)) || '';
    const lv = (pack && pack.lastVerified) || (pack && pack.last_verified) || '';
    el.innerHTML = '<strong>Grade ' + grade + '</strong>' +
      (ver ? ' · pack ' + ver : '') +
      (lv ? ' · vérifié ' + lv : '') +
      (hash ? ' · <code style="font-size:0.78rem">' + String(hash).slice(0, 18) + '…</code>' : '') +
      '<br>' + gradeMessage(grade, lang) +
      (pack && pack.missingPack ? '<br><em>Pack introuvable — compilation limitée.</em>' : '') +
      ((grade === 'S0' || grade === 'S1') ? '<br><strong>Non prêt pour dépôt officiel.</strong>' : '');
  }

  async function loadAllRuntimePacks() {
    // Registry catalogue only — packs load on demand per leaf (no monolith).
    const reg = await loadRegistry();
    if (reg && reg.jurisdictions) {
      // Pre-register catalogue shells (no legal rules) so hub/type UI can list places
      reg.jurisdictions.forEach(function (j) {
        if (j.publication && j.publication.visible_in_studio === false) return;
        if (j.grade === 'SX') return;
        if (!global.MutuaRuntimePacks) global.MutuaRuntimePacks = {};
        if (!global.MutuaRuntimePacks[j.id]) {
          mergeRuntimePack(j.id, {
            id: j.id,
            key: j.id,
            name: (j.names && (j.names.fr || j.names.en)) || j.id,
            name_en: j.names && j.names.en,
            grade: j.grade,
            status: j.status,
            path: j.leaf_path,
            law: { name: j.law_name || '', source_url: j.source_url || '' },
            fieldReady: j.grade === 'S2' || j.grade === 'S3',
            types: [],
            catalogueOnly: true,
          });
        }
      });
      console.log('[Mutua] Catalogue shells from registry:', reg.jurisdictions.length);
      return;
    }
    if (!reg) console.warn('[Mutua] Registry not available — cannot load jurisdictions');
  }

  /** Secteurs SCIAN — codes partagés (StatCan / comparabilité G20 via équivalents ISIC/NAICS) */
  const SCIAN = [
    { code: '11', labelFr: 'Agriculture, forêt, pêche', labelEn: 'Agriculture, forestry, fishing' },
    { code: '311', labelFr: 'Aliments et boissons (fabrication)', labelEn: 'Food & beverage manufacturing' },
    { code: '23', labelFr: 'Construction', labelEn: 'Construction' },
    { code: '44', labelFr: 'Commerce de détail', labelEn: 'Retail trade' },
    { code: '48', labelFr: 'Transport et entreposage', labelEn: 'Transportation & warehousing' },
    { code: '51', labelFr: 'Information et culture', labelEn: 'Information & culture' },
    { code: '52', labelFr: 'Finance et assurances', labelEn: 'Finance & insurance' },
    { code: '53', labelFr: 'Immobilier', labelEn: 'Real estate' },
    { code: '54', labelFr: 'Services professionnels', labelEn: 'Professional services' },
    { code: '61', labelFr: 'Enseignement', labelEn: 'Educational services' },
    { code: '62', labelFr: 'Santé et services sociaux', labelEn: 'Health care & social assistance' },
    { code: '71', labelFr: 'Arts, sports, loisirs', labelEn: 'Arts, entertainment, recreation' },
    { code: '72', labelFr: 'Hébergement et restauration', labelEn: 'Accommodation & food services' },
    { code: '81', labelFr: 'Autres services', labelEn: 'Other services' },
    { code: 'other', labelFr: 'Autre / plusieurs secteurs', labelEn: 'Other / multi-sector' },
  ];

  const REGIONS_QC = [
    ['01', 'Bas-Saint-Laurent'], ['02', 'Saguenay–Lac-Saint-Jean'], ['03', 'Capitale-Nationale'],
    ['04', 'Mauricie'], ['05', 'Estrie'], ['06', 'Montréal'], ['07', 'Outaouais'],
    ['08', 'Abitibi-Témiscamingue'], ['09', 'Côte-Nord'], ['10', 'Nord-du-Québec'],
    ['11', 'Gaspésie–Îles-de-la-Madeleine'], ['12', 'Chaudière-Appalaches'], ['13', 'Laval'],
    ['14', 'Lanaudière'], ['15', 'Laurentides'], ['16', 'Montérégie'], ['17', 'Centre-du-Québec'],
  ];

  /** Ville / toponyme → région admin. QC (complété par Nominatim si possible) */
  const QC_CITY_TO_REGION = {
    'rimouski': '01', 'matane': '01', 'rivière-du-loup': '01', 'riviere-du-loup': '01',
    'saguenay': '02', 'jonquière': '02', 'jonquiere': '02', 'chicoutimi': '02', 'alma': '02', 'dolbeau-mistassini': '02',
    'québec': '03', 'quebec': '03', 'lévis': '12', 'levis': '12', 'sainte-foy': '03', 'beauport': '03', 'charlesbourg': '03',
    'trois-rivières': '04', 'trois-rivieres': '04', 'shawinigan': '04',
    'sherbrooke': '05', 'magog': '05', 'lac-mégantic': '05', 'lac-megantic': '05', 'cowansville': '05',
    'montréal': '06', 'montreal': '06', 'westmount': '06', 'outremont': '06', 'verdun': '06', 'lasalle': '06',
    'gatineau': '07', 'hull': '07', 'aylmer': '07',
    'rouyn-noranda': '08', 'val-d\'or': '08', "val-d'or": '08', 'amos': '08',
    'baie-comeau': '09', 'sept-îles': '09', 'sept-iles': '09',
    'chibougamau': '10', 'kuujjuaq': '10',
    'gaspé': '11', 'gaspe': '11', 'chandler': '11', 'îles-de-la-madeleine': '11', 'iles-de-la-madeleine': '11',
    'saint-georges': '12', 'thetford mines': '12', 'montmagny': '12',
    'laval': '13',
    'joliette': '14', 'terrebonne': '14', 'repen­tigny': '14', 'repentigny': '14', 'mascouche': '14',
    'saint-jérôme': '15', 'saint-jerome': '15', 'blainville': '15', 'mirabel': '15', 'saint-eustache': '15',
    'longueuil': '16', 'brossard': '16', 'saint-hyacinthe': '16', 'sorel-tracy': '16', 'granby': '16', 'chicoutimi': '02',
    'drummondville': '17', 'victoriaville': '17', 'bécancour': '17', 'becancour': '17',
  };

  const NOMINATIM = {
    search: 'https://nominatim.openstreetmap.org/search',
    reverse: 'https://nominatim.openstreetmap.org/reverse',
    headers: { 'Accept': 'application/json', 'User-Agent': 'Mutua-Generator/2.1 (open cooperative handbook; contact: github.com/azdak919/mutua)' },
  };

  function normKey(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/['’]/g, "'")
      .trim();
  }

  function matchQcRegionFromText(text) {
    const n = normKey(text);
    for (const [code, label] of REGIONS_QC) {
      if (n.includes(normKey(label))) return { code, label };
    }
    // common aliases
    if (n.includes('capitale')) return { code: '03', label: 'Capitale-Nationale' };
    if (n.includes('saguenay') || n.includes('lac-saint-jean') || n.includes('lac st')) return { code: '02', label: 'Saguenay–Lac-Saint-Jean' };
    if (n.includes('gaspesie') || n.includes('madeleine')) return { code: '11', label: 'Gaspésie–Îles-de-la-Madeleine' };
    if (n.includes('abitibi') || n.includes('temiscamingue')) return { code: '08', label: 'Abitibi-Témiscamingue' };
    if (n.includes('chaudiere') || n.includes('appalaches')) return { code: '12', label: 'Chaudière-Appalaches' };
    if (n.includes('centre-du-quebec') || n.includes('centre du quebec')) return { code: '17', label: 'Centre-du-Québec' };
    if (n.includes('bas-saint-laurent') || n.includes('bas saint')) return { code: '01', label: 'Bas-Saint-Laurent' };
    if (n.includes('monteregie')) return { code: '16', label: 'Montérégie' };
    if (n.includes('lanaudiere')) return { code: '14', label: 'Lanaudière' };
    if (n.includes('laurentides')) return { code: '15', label: 'Laurentides' };
    if (n.includes('outaouais')) return { code: '07', label: 'Outaouais' };
    if (n.includes('estrie') || n.includes('eastern townships')) return { code: '05', label: 'Estrie' };
    if (n.includes('mauricie')) return { code: '04', label: 'Mauricie' };
    if (n.includes('cote-nord') || n.includes('cote nord')) return { code: '09', label: 'Côte-Nord' };
    if (n.includes('nord-du-quebec') || n.includes('nunavik')) return { code: '10', label: 'Nord-du-Québec' };
    if (n.includes('montreal') || n.includes('île de montréal') || n.includes('ile de montreal')) return { code: '06', label: 'Montréal' };
    if (n.includes('laval')) return { code: '13', label: 'Laval' };
    return null;
  }

  function matchQcRegionFromCity(cityName) {
    const k = normKey(cityName);
    if (QC_CITY_TO_REGION[k]) {
      const code = QC_CITY_TO_REGION[k];
      const row = REGIONS_QC.find((r) => r[0] === code);
      return row ? { code: row[0], label: row[1] } : { code, label: code };
    }
    // partial match (e.g. "Saint-Hyacinthe (Québec)")
    for (const [city, code] of Object.entries(QC_CITY_TO_REGION)) {
      if (k.includes(city) || city.includes(k)) {
        const row = REGIONS_QC.find((r) => r[0] === code);
        return row ? { code: row[0], label: row[1] } : { code, label: code };
      }
    }
    return null;
  }

  function setRegionField(region) {
    if (!region) return false;
    const el = document.getElementById('region-admin');
    if (!el) return false;
    if (el.tagName === 'SELECT') {
      const opt = Array.from(el.options).find((o) => o.value === region.code || (o.text || '').includes(region.label));
      if (opt) {
        el.value = opt.value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        // try by code
        el.value = region.code;
      }
    } else {
      el.value = region.label || region.code;
    }
    const hint = document.getElementById('region-auto-hint');
    if (hint) {
      hint.hidden = false;
      hint.textContent = 'Région détectée automatiquement (OpenStreetMap)';
    }
    return true;
  }

  async function nominatimSearch(query, jurKey) {
    const meta = getJurMeta(jurKey);
    const params = new URLSearchParams({
      format: 'json',
      addressdetails: '1',
      limit: '6',
      'accept-language': meta.langDefault === 'fr' ? 'fr' : 'en',
      q: query,
    });
    if (meta.countryCodes) params.set('countrycodes', meta.countryCodes);
    const url = NOMINATIM.search + '?' + params.toString();
    const res = await fetch(url, { headers: NOMINATIM.headers });
    if (!res.ok) throw new Error('Nominatim ' + res.status);
    let results = await res.json();
    // Prefer results in the right province/state
    const states = (meta.stateNames || []).map(normKey);
    if (states.length) {
      const filtered = results.filter((r) => {
        const st = normKey((r.address && (r.address.state || r.address.province)) || '');
        const dn = normKey(r.display_name || '');
        return states.some((s) => st.includes(s) || dn.includes(s));
      });
      if (filtered.length) results = filtered;
    }
    return results;
  }

  function resolveRegionFromResult(result, jurKey) {
    const meta = getJurMeta(jurKey);
    const addr = result.address || {};
    const city =
      addr.city || addr.town || addr.village || addr.municipality || addr.hamlet ||
      result.name || (result.display_name || '').split(',')[0];
    const display = result.display_name || '';
    const blob = [display, addr.county, addr.state_district, addr.region, addr.suburb, city].filter(Boolean).join(' | ');

    if (jurKey === 'qc') {
      // Nominatim often exposes Québec admin regions as state_district
      return (
        matchQcRegionFromText(addr.state_district || '') ||
        matchQcRegionFromCity(city) ||
        matchQcRegionFromText(blob) ||
        null
      );
    }
    // Other jurisdictions: free-text region from county / state_district / state
    const label =
      addr.county ||
      addr.state_district ||
      addr.region ||
      addr.state ||
      meta.province;
    return label ? { code: label, label } : null;
  }

  function cityLabelFromResult(result) {
    const addr = result.address || {};
    return (
      addr.city || addr.town || addr.village || addr.municipality ||
      result.name || (result.display_name || '').split(',')[0] || ''
    ).trim();
  }

  async function applyPlaceFromQuery(query, jurKey, opts) {
    opts = opts || {};
    const results = await nominatimSearch(query, jurKey);
    if (!results.length) return null;
    const best = results[0];
    const city = cityLabelFromResult(best);
    const region = resolveRegionFromResult(best, jurKey);
    if (opts.apply !== false) {
      const cityInput = document.getElementById('siege-ville');
      if (cityInput && city) cityInput.value = city;
      if (region) setRegionField(region);
    }
    return { city, region, results, best };
  }

  const SIZE = {
    fr: [
      { id: 'startup', label: 'On démarre (1 à 4 personnes)' },
      { id: 'micro', label: 'Petite équipe (5 à 19)' },
      { id: 'petite', label: 'En croissance (20 à 49)' },
      { id: 'moyenne', label: 'Bien établie (50 à 99)' },
      { id: 'grande', label: '100 personnes et plus' },
    ],
    en: [
      { id: 'startup', label: 'Just starting (1–4 people)' },
      { id: 'micro', label: 'Small team (5–19)' },
      { id: 'petite', label: 'Growing (20–49)' },
      { id: 'moyenne', label: 'Established (50–99)' },
      { id: 'grande', label: '100+ people' },
    ],
  };

  function val(id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback ?? '';
    if (el.type === 'checkbox') return el.checked;
    return (el.value || '').trim() || (fallback ?? '');
  }

  function typeLabel(type, lang, jurKey) {
    const meta = getJurMeta(jurKey || resolveJurKey(''));
    const def = (meta.types || []).find(function (t) { return t.id === type; });
    if (def && def.label) {
      if (lang === 'fr' && def.ir === 'worker') return 'de travailleurs';
      if (lang === 'fr' && def.ir === 'consumer') return 'de consommateurs';
      if (lang === 'fr' && def.ir === 'multi_stakeholder' && meta.id === 'CA-QC') return 'de solidarité';
      if (lang === 'fr') return def.label;
      return def.label;
    }
    // Neutral fallbacks — no QC-only wording
    if (lang === 'fr') {
      if (type === 'travailleurs' || type === 'worker' || type === 'scop') return 'de travailleurs';
      if (type === 'consommateurs' || type === 'consumer') return 'de consommateurs';
      return '';
    }
    if (type === 'travailleurs' || type === 'worker') return 'Worker';
    if (type === 'consommateurs' || type === 'consumer') return 'Consumer';
    if (type === 'producer') return 'Producer';
    if (type === 'housing') return 'Housing';
    return 'Co-operative';
  }

  function normalizeActivityPhrase(s) {
    s = String(s || '').trim().replace(/\s+/g, ' ');
    if (!s) return s;
    s = s.replace(/[.。]+$/, '');
    // informal FR / EN → object or activity phrase
    s = s.replace(/^On (fais|fait|faites)\s+/i, '');
    s = s.replace(/^Nous (faisons|produisons|offrons)\s+/i, '');
    s = s.replace(/^We (make|brew|produce|do|sell)\s+/i, '');
    s = s.replace(/^I (make|brew|produce)\s+/i, '');
    return s.trim();
  }

  /** Object phrase usable after "produire / vendre / fournir" (FR) */
  function frObjectPhrase(act) {
    if (!act) return 'ses activités';
    act = String(act).trim();
    // collapse doubled articles from informal normalization
    act = act.replace(/^(de\s+)+/i, 'de ').replace(/^(d')+/i, "d'");
    if (/^(de |d'|du |des |de la |de l'|la |le |les |l')/i.test(act)) return act;
    // bare noun / short phrase → "de la X" when feminine-looking, else "de X"
    if (/^(bière|microbrasserie|boulangerie|fromagerie|épicerie|ferme|crèche|garderie)/i.test(act)) {
      return 'de la ' + act;
    }
    return /^[aeiouàâäéèêëïîôùûü]/i.test(act) ? ("d'" + act) : ('de ' + act);
  }

  function looksLikeSentence(s) {
    const words = s.split(/\s+/).filter(Boolean);
    return words.length >= 6 || /^(on |nous |fournir|offrir|produire|créer|exploiter|to |we |provide|make|brew)/i.test(s);
  }

  /**
   * Mission / but — plain language. "Objet" is a legal term (QC C-67.2);
   * handbooks say but/mission and note the legal synonym only in statutes.
   */
  function coopTypeIr(data) {
    const meta = (data && data.meta) || getJurMeta((data && data.jurKey) || '');
    const def = (meta.types || []).find(function (t) { return t.id === data.coopType; });
    if (def && def.ir) return def.ir;
    const t = data.coopType || '';
    if (/travailleur|worker|scop|trabalho|trabajo|produktiv/i.test(t)) return 'worker';
    if (/consommateur|consumer|consumo|consommation|konsum/i.test(t)) return 'consumer';
    if (/solidarite|multi|scic|servicios/i.test(t)) return 'multi_stakeholder';
    if (/housing|habitation|vivienda|wohnung|habitacao/i.test(t)) return 'housing';
    if (/producer|producteur|agro|agricol|landwirtschaft/i.test(t)) return 'producer';
    return 'general';
  }

  function buildMission(data, lang) {
    const raw = normalizeActivityPhrase(data.domaine);
    const s = data.scianLabel;
    const sentence = looksLikeSentence(raw);
    const ir = coopTypeIr(data);
    if (lang === 'fr') {
      const act = sentence ? raw.charAt(0).toLowerCase() + raw.slice(1) : raw;
      const obj = frObjectPhrase(act);
      if (ir === 'worker') {
        if (sentence && !/^(de |d'|du |des |de la |de l')/i.test(act)) {
          return 'Offrir du travail digne à ses membres travailleurs. But de la coopérative : '
            + act + ' (secteur : ' + s + ').';
        }
        return 'Offrir du travail digne à ses membres travailleurs en exploitant une entreprise dont le but est de produire et de vendre '
          + obj + ' (secteur : ' + s + ').';
      }
      if (ir === 'consumer') {
        return 'Fournir à ses membres des biens ou services de qualité liés à '
          + obj + ' (secteur : ' + s + ').';
      }
      return 'Poursuivre la mission coopérative de produire, fournir ou regrouper des activités liées à '
        + obj + ' (secteur : ' + s + '), au service des membres.';
    }
    let act = raw.replace(/^(de la |de l'|du |des |de |d')/i, '').trim();
    if (sentence) act = act.charAt(0).toLowerCase() + act.slice(1);
    if (ir === 'worker') {
      return sentence
        ? ('Provide fair work to worker-members. Co-operative purpose: ' + act + ' (sector: ' + s + ').')
        : ('Provide fair work to worker-members by producing and selling ' + act + ' (sector: ' + s + ').');
    }
    if (ir === 'consumer') {
      return sentence
        ? ('Provide members with quality goods or services. Co-operative purpose: ' + act + ' (sector: ' + s + ').')
        : ('Provide members with quality goods or services related to ' + act + ' (sector: ' + s + ').');
    }
    return sentence
      ? ('Advance the co-operative mission: ' + act + ' (sector: ' + s + ').')
      : ('Advance a co-operative mission focused on ' + act + ' (sector: ' + s + ').');
  }

  function collectData(jurKey) {
    const meta = getJurMeta(jurKey);
    const lang = meta.langDefault === 'fr' ? 'fr' : 'en';
    const scianRaw = val('secteur-scian');
    const [scianCode, scianLabel] = scianRaw.includes('|') ? scianRaw.split('|') : ['', scianRaw];
    const regionEl = document.getElementById('region-admin');
    let regionCode = '', regionLabel = '';
    if (regionEl) {
      if (regionEl.tagName === 'SELECT' && regionEl.selectedIndex >= 0) {
        regionCode = regionEl.value;
        regionLabel = (regionEl.options[regionEl.selectedIndex].text || '').replace(/^\d+\s*[·.]\s*/, '');
      } else {
        regionLabel = (regionEl.value || '').trim();
        regionCode = regionLabel;
      }
    }
    const ville = val('siege-ville', lang === 'fr' ? '[Ville]' : '[City]');
    const domaine = val('domaine', lang === 'fr' ? '[activité]' : '[activity]');
    const data = {
      jurKey,
      meta,
      lang,
      coopName: val('coop-name', lang === 'fr' ? '[NOM]' : '[NAME]'),
      coopType: val('coop-type', ''),
      siegeVille: ville,
      regionCode,
      regionLabel,
      scianCode: scianCode || 'other',
      scianLabel: scianLabel || domaine,
      domaine,
      territoire: regionLabel
        ? (lang === 'fr'
          ? `Région de ${regionLabel} (siège : ${ville})`
          : `${regionLabel} region (registered office: ${ville})`)
        : (lang === 'fr' ? `Région de ${ville}` : `Area of ${ville}`),
      membresUtilisateurs: !!document.getElementById('membres-utilisateurs')?.checked,
      membresTravailleurs: !!document.getElementById('membres-travailleurs')?.checked,
      membresSoutien: !!document.getElementById('membres-soutien')?.checked,
      partsSociales: val('parts-sociales', '1'),
      valeurPart: val('valeur-part', '10'),
      essaiMois: val('essai-mois', ''),
      nbAdmin: val('nb-admin', '5'),
      mandatAnnees: val('mandat-annees', '3'),
      exerciceFin: val('exercice-fin', lang === 'fr' ? '31 décembre' : 'December 31'),
      langue: val('langue', lang === 'fr' ? 'français' : 'english'),
      acceptGuide: !!document.getElementById('accept-guide')?.checked,
      conformiteLangue: document.getElementById('conformite-langue')
        ? !!document.getElementById('conformite-langue').checked
        : true,
      taillePrevue: val('taille-prevue', 'micro'),
      analyticsOptIn: !!document.getElementById('analytics-optin')?.checked,
    };
    data.mission = buildMission(data, lang);
    data.sizeLabelResolved = sizeLabel(data.taillePrevue, lang);
    // Pack provenance for exports (OUTPUTS.md)
    var pack = (global.MutuaRuntimePacks && global.MutuaRuntimePacks[jurKey]) || {};
    data.packProvenance = {
      leafId: pack.leafId || pack.key || jurKey,
      leafVersion: pack.leafVersion || pack.packVersion || '',
      packVersion: pack.packVersion || pack.leafVersion || '',
      specVersion: pack.specVersion || '1.0.0',
      contentHash: pack.contentHash || pack.content_hash || '',
      grade: pack.grade || '',
      lastVerified: pack.lastVerified || pack.last_verified || '',
      sourceCommit: pack.sourceCommit || '',
      generatedAt: new Date().toISOString(),
    };
    return data;
  }

  /**
   * Compile survey → presentation IR via MutuaCompiler when available.
   * Returns { lang, title, blocks } for renderers.
   */
  function buildBible(data) {
    if (global.MutuaCompiler && typeof global.MutuaCompiler.compile === 'function') {
      const result = global.MutuaCompiler.compile(data);
      if (result.issues && result.issues.length) {
        console.warn('[MutuaCompiler] issues:', result.issues);
      }
      if (result.hardFail) {
        const msgs = result.issues.filter(function (i) { return i.level === 'error'; })
          .map(function (i) { return i.guardian + ': ' + i.msg; }).join('; ');
        throw new Error(msgs || 'Governance compile failed');
      }
      return result.presentation;
    }
    // Legacy fallback (should not run when compiler script is loaded)
    return data.lang === 'fr' ? buildDocFr(data) : buildDocEn(data);
  }

  function sizeLabel(id, lang) {
    const list = SIZE[lang === 'fr' ? 'fr' : 'en'];
    return (list.find((x) => x.id === id) || {}).label || id || '—';
  }

  function pushBlock(blocks, type, payload) {
    blocks.push(Object.assign({ type: type }, payload));
  }

  function buildDocFr(data) {
    const today = new Date().toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric' });
    const tLab = typeLabel(data.coopType, 'fr');
    const nom = 'Coopérative ' + tLab + ' ' + data.coopName;
    const mandat = data.mandatAnnees + ' an' + (parseInt(data.mandatAnnees, 10) > 1 ? 's' : '');
    const essai = data.essaiMois && parseInt(data.essaiMois, 10) > 0
      ? 'Une période d’essai de ' + data.essaiMois + ' mois peut s’appliquer aux membres travailleurs (à préciser dans le règlement interne).'
      : '';
    // Single source of truth: but / mission (legal “objet” only as statute synonym)
    const missionText = data.mission;
    const members = [];
    if (data.membresUtilisateurs) members.push('Membres utilisateurs — personnes ou sociétés qui utilisent les biens ou services de la coopérative.');
    if (data.membresTravailleurs) members.push('Membres travailleurs — personnes physiques qui œuvrent au sein de la coopérative.');
    if (data.membresSoutien) members.push('Membres de soutien — personnes ou sociétés qui appuient la mission ; en règle générale sans ristourne ; minoritaires s’ils sont fondateurs.');
    if (!members.length) members.push('Membres — selon les catégories prévues par la loi et le règlement.');

    const blocks = [];
    const B = (type, payload) => pushBlock(blocks, type, payload);

    B('docHeader', {
      series: 'Mutua  ·  DOCUMENT DE GOUVERNANCE  ·  MANUEL DE COOPÉRATIVE',
      title: nom,
      subtitle: 'Manuel de terrain — but, règles, garde-fous',
      meta: [
        ['Date', today],
        ['Réf. légale', data.meta.law],
        ['Dépôt', data.meta.registry + ' (après validation)'],
        ['Juridiction', data.meta.name + ' · ' + data.meta.id],
        ['Classification', 'Usage interne · modèle d’aide'],
      ],
    });
    B('toc', {
      title: 'Sommaire',
      items: [
        '1.0  Fiche d’identité',
        '2.0  But de la coopérative (mission)',
        '3.0  Statuts',
        '4.0  Mode d’emploi',
        '5.0  En bref',
        '6.0  Hiérarchie des règles (top-down)',
      ],
    });
    B('note', { text: 'Ce document n’est pas un avis juridique. Faites-le valider avant tout dépôt officiel. Structure identique dans toutes les juridictions Mutua — seul le droit local change l’expression.' });

    B('h1', { n: '1.0', title: 'Fiche d’identité' });
    B('kv', { rows: [
      ['Nom', nom],
      ['Type', 'Coopérative ' + tLab],
      ['Siège social', data.siegeVille + ', ' + data.meta.province],
      ['Région', (data.regionLabel || '—') + (data.regionCode && data.regionCode !== data.regionLabel ? ' (' + data.regionCode + ')' : '')],
      ['Secteur (SCIAN)', data.scianLabel + (data.scianCode && data.scianCode !== 'other' ? ' · ' + data.scianCode : '')],
      ['Activité (déclaration)', data.domaine],
      ['Territoire d’opération', data.territoire],
      ['Taille prévue', sizeLabel(data.taillePrevue, 'fr')],
      ['Langue des documents', data.langue],
      ['Fin d’exercice', data.exerciceFin],
    ]});
    B('p', { text: 'Les secteurs SCIAN (Statistique Canada) et les régions administratives servent à situer le projet de façon comparable d’une juridiction à l’autre.' });

    B('h2', { n: '1.1', title: 'Principes fondateurs (noyà Mutua — universels)' });
    B('p', { text: 'Ces principes viennent du noyau du projet (00_CORE). Ils s’appliquent partout ; chaque juridiction les exprime selon sa loi, sans les contredire. Modifier une province n’autorise pas à inventer des règles paradoxales ailleurs : la loi locale prime toujours ; l’intention du noyau reste la même.' });
    B('ul', { items: [
      'Mission unique — la coop existe pour un but clair ; le reste est bruit.',
      'Décisions fondées sur des preuves — faits et raisonnement, pas pression de clan.',
      'Neutralité institutionnelle — la coop n’est ni tribune ni parti.',
      'Délibération — décisions importantes avec temps de réflexion (ex. 72 h).',
      'Réserves impartageables — une part des surplus protège la mission dans le temps.',
      'Anti-capture — freins contre profiteurs et détournements « vertueux ».',
    ]});

    B('h1', { n: '2.0', title: 'But de la coopérative (mission)' });
    B('mission', { text: missionText });
    B('p', { text: 'Ce but est le cap de l’organisation. Tout le reste (statuts, règlement, pratiques) doit le servir — ici comme dans toute autre juridiction qui reprend le même noyau.' });

    B('h1', { n: '3.0', title: 'Statuts' });
    B('h2', { n: '3.1', title: 'Dénomination' });
    B('p', { text: 'La coopérative est constituée sous le nom de ' + nom + '.' });
    B('h2', { n: '3.2', title: 'Siège social' });
    B('p', { text: 'Le siège social est situé à ' + data.siegeVille + ', ' + data.meta.province + '.' });
    B('h2', { n: '3.3', title: 'But de la coopérative (mission)' });
    B('mission', { text: missionText });
    if (data.jurKey === 'qc') {
      B('p', { text: 'En droit québécois, ce but constitue l’« objet » de la coopérative au sens de la Loi sur les coopératives (C-67.2).' });
    }
    // Other jurisdictions: no invented statutory synonym (objects / objeto / …)
    B('h2', { n: '3.4', title: 'Territoire' });
    B('p', { text: 'Les opérations s’exercent principalement sur le territoire suivant : ' + data.territoire + '.' });
    B('h2', { n: '3.5', title: 'Membres' });
    B('ul', { items: members });
    if (data.coopType === 'solidarite' && data.jurKey === 'qc') {
      B('p', { text: 'Note (Québec) : une coopérative de solidarité doit comporter au moins deux catégories de membres.' });
    }
    B('h2', { n: '3.6', title: 'Adhésion' });
    B('p', { text: 'Pour devenir membre, une personne ou société doit notamment :' });
    B('ol', { items: [
      'répondre aux conditions de sa catégorie ;',
      'présenter une demande au conseil d’administration ;',
      'souscrire et payer ' + data.partsSociales + ' part(s) de qualification (valeur indicative : ' + data.valeurPart + ' $ l’unité) ;',
      'respecter les présents statuts et le règlement interne.',
    ]});
    if (essai) B('p', { text: essai });
    B('h2', { n: '3.7', title: 'Conseil d’administration' });
    B('p', { text: 'Le conseil compte ' + data.nbAdmin + ' administrateurs, élus pour un mandat de ' + mandat + '. Ils gèrent la coopérative dans le respect de la loi et des décisions de l’assemblée. Les administrateurs issus des membres de soutien, le cas échéant, ne forment pas plus du tiers du conseil.' });
    B('h2', { n: '3.8', title: 'Parts sociales' });
    B('p', { text: 'Chaque membre détient au minimum les parts prévues à l’article 3.6. Les modalités de paiement et de remboursement sont précisées dans le règlement interne.' });
    B('h2', { n: '3.9', title: 'Réserve générale' });
    B('p', { text: 'La coopérative constitue une réserve générale impartageable conformément à la loi, notamment :' });
    B('ol', { items: [
      'au moins 10 % des trop-perçus de chaque exercice y sont affectés ;',
      'des règles additionnelles s’appliquent tant que l’avoir n’atteint pas le seuil légal ;',
      'les excédents provenant d’opérations avec des non-membres y sont versés ;',
      'la réserve n’est pas distribuable aux membres.',
    ]});
    B('h2', { n: '3.10', title: 'Ristournes' });
    B('p', { text: 'Après affectation à la réserve, les trop-perçus peuvent être attribués en ristournes aux membres utilisateurs et travailleurs, au prorata de leurs opérations avec la coopérative. Les membres de soutien n’y ont en principe pas droit.' });
    B('h2', { n: '3.11', title: 'Exercice financier' });
    B('p', { text: 'L’exercice financier se termine le ' + data.exerciceFin + '.' });
    B('h2', { n: '3.12', title: 'Liquidation' });
    B('p', { text: 'En cas de liquidation, après le paiement des dettes et le remboursement des parts, le solde de la réserve est dévolu selon la loi — jamais partagé entre les membres à titre personnel.' });
    B('h2', { n: '3.13', title: 'Règlement interne' });
    B('p', { text: 'L’assemblée générale adopte un règlement de régie interne pour les règles détaillées de fonctionnement.' });
    B('h2', { n: '3.14', title: 'Langue' });
    B('p', { text: data.jurKey === 'qc'
      ? 'La coopérative respecte la Charte de la langue française et les obligations applicables. Langue principale des documents de gouvernance : ' + data.langue + '.'
      : 'Langue des documents de gouvernance : ' + data.langue + '.' });
    B('h2', { n: '3.15', title: 'Modifications' });
    B('p', { text: 'Toute modification des statuts suit la loi. Un changement de but (mission) fondamental mérite une délibération sérieuse (délai recommandé : 30 jours).' });

    if (data.acceptGuide) {
      B('h1', { n: '4.0', title: 'Mode d’emploi' });
      B('p', { text: 'Ce chapitre est le mode d’emploi de la place. Pas un sermon. La coopérative est une boucle : but / mission (3.3), viabilité, protection de la suite. Si la boucle se casse, ce n’est plus une coopérative.' });
      B('h2', { n: '4.1', title: 'La mission d’abord' });
      B('p', { text: 'Tout doit servir le but de la coopérative. Hors mission = hors mandat. Une idée hors but se discute en assemblée ; elle ne s’impose pas à l’organisation.' });
      B('h2', { n: '4.2', title: 'Qui décide' });
      B('kv', { rows: [
        ['Assemblée des membres', 'Le cap, les gros choix, l’élection du conseil'],
        ['Conseil d’administration', 'Le quotidien, dans le cadre fixé'],
        ['Règlement interne', 'Détail : réunions, votes, adhésion, parts'],
      ]});
      B('p', { text: 'Personne ne possède la coopérative parce qu’il parle fort, donne beaucoup, ou a raison sur Internet.' });
      B('h2', { n: '4.3', title: 'Prendre le temps (72 heures)' });
      B('p', { text: 'Décision importante : au moins 72 heures entre proposition écrite et vote final. Cela coupe les coups à chaud et le chantage à l’urgence.' });
      B('h2', { n: '4.4', title: 'Du concret, pas de la pression' });
      B('p', { text: 'On tranche avec ce qu’on peut vérifier. La culpabilité et la panique morale ne sont pas des arguments de gestion.' });
      B('h2', { n: '4.5', title: 'Pas une tribune' });
      B('p', { text: 'Chacun reste libre comme citoyen. La coopérative ne prête pas son nom, son argent, ses listes ou ses canaux à des causes hors mission.' });
      B('h2', { n: '4.6', title: 'Pas une tirelire personnelle' });
      B('p', { text: 'Une part des surplus va en réserve impartageable. Elle ne se divise pas entre les membres, même en cas de fermeture.' });
      B('h2', { n: '4.7', title: 'Contre la capture' });
      B('p', { text: 'La coopérative attire parfois des gens qui veulent l’argent ou le pouvoir sans le travail collectif, et d’autres qui veulent la tribune ou le contrôle moral. Les deux cassent la boucle. Ces garde-fous rendent la capture chère et la clarté bon marché.' });
      B('h2', { n: '4.8', title: 'Changer le but (mission)' });
      B('p', { text: 'Modifier le but n’est pas un caprice d’assemblée. Délai de délibération recommandé : 30 jours.' });
    } else {
      B('h1', { n: '4.0', title: 'Prochaine étape' });
      B('p', { text: 'Adoptez un règlement interne. Faites valider les statuts avant le dépôt. Gardez la mission claire et serrée.' });
    }

    B('h1', { n: '5.0', title: 'En bref' });
    B('ol', { items: [
      'Vous êtes copropriétaires d’une entreprise au service de la mission — pas d’un placement spéculatif.',
      'Une personne, une voix à l’assemblée (sous réserve de la loi et du règlement).',
      'Le conseil gère ; l’assemblée oriente.',
      'Une part des profits reste en réserve pour la coopérative.',
      'Les grosses décisions se prennent au calme (72 h).',
      'Hors mission = hors mandat. Ni tirelire ni tribune.',
      'Faites valider ce texte avant le dépôt officiel.',
    ]});
    B('p', { text: 'Si la boucle tient, le projet tient.' });

    B('h1', { n: '6.0', title: 'Hiérarchie des règles (top-down Mutua)' });
    B('p', { text: 'Ordre de priorité — du plus fort au plus souple. Rien en bas ne peut contredire ce qui est au-dessus.' });
    B('kv', { rows: [
      ['1 — Loi locale', data.meta.law + ' (toujours en premier)'],
      ['2 — Noyau Mutua', 'Mission, preuves, neutralité, délibération, réserves (universel)'],
      ['3 — Statuts', 'Adaptation locale de ce manuel'],
      ['4 — Règlement interne', 'Détail de fonctionnement'],
      ['5 — Pratique', 'Mode d’emploi et usages quotidiens'],
    ]});
    B('p', { text: 'Le travail fait dans une juridiction (ex. Québec) se reproduit ailleurs en adaptant l’expression locale, jamais en contredisant la loi du lieu ni l’intention du noyau. Les bots Mutua surveillent cette cohérence et proposent des améliorations locales sans réécrire silencieusement le Core.' });
    B('docFooter', { lines: ['FIN DU MANUEL', 'Mutua — aide au démarrage · structure top-down', 'Validation recommandée avant dépôt'] });

    return { lang: 'fr', title: nom, blocks: blocks };
  }

  function buildDocEn(data) {
    const today = new Date().toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });
    const tLab = typeLabel(data.coopType, 'en');
    const nom = data.coopName + ' ' + tLab + ' Co-operative';
    const mandat = data.mandatAnnees + ' year' + (parseInt(data.mandatAnnees, 10) > 1 ? 's' : '');
    const essai = data.essaiMois && parseInt(data.essaiMois, 10) > 0
      ? 'A ' + data.essaiMois + '-month trial period may apply to worker-members (set out in the bylaws).'
      : '';
    const missionText = data.mission;

    const members = [];
    if (data.membresUtilisateurs) members.push('User members — use the co-op’s goods or services.');
    if (data.membresTravailleurs) members.push('Worker members — work in the co-op.');
    if (data.membresSoutien) members.push('Supporting members — back the mission; usually no patronage return.');
    if (!members.length) members.push('Members — as set out in law and bylaws.');

    const blocks = [];
    const B = (type, payload) => pushBlock(blocks, type, payload);
    B('docHeader', {
      series: 'Mutua  ·  GOVERNANCE DOCUMENT  ·  CO-OPERATIVE HANDBOOK',
      title: nom,
      subtitle: 'Field manual — purpose, rules, safeguards',
      meta: [
        ['Date', today],
        ['Legal ref.', data.meta.law],
        ['Filing', data.meta.registry + ' (after review)'],
        ['Jurisdiction', data.meta.name + ' · ' + data.meta.id],
        ['Classification', 'Internal use · draft aid'],
      ],
    });
    B('toc', { title: 'Contents', items: ['1.0  Snapshot', '2.0  Purpose (mission)', '3.0  Articles', '4.0  Field manual', '5.0  In short', '6.0  Rule hierarchy (top-down)'] });
    B('note', { text: 'This document is not legal advice. Have it reviewed before any official filing. Same structure in every Mutua jurisdiction — only local law changes the expression.' });
    B('h1', { n: '1.0', title: 'Snapshot' });
    B('kv', { rows: [
      ['Name', nom], ['Type', tLab + ' co-operative'],
      ['Registered office', data.siegeVille + ', ' + data.meta.province],
      ['Region', data.regionLabel || '—'],
      ['Sector', data.scianLabel + (data.scianCode && data.scianCode !== 'other' ? ' · ' + data.scianCode : '')],
      ['Activity (as stated)', data.domaine], ['Territory', data.territoire],
      ['Expected size', sizeLabel(data.taillePrevue, 'en')],
      ['Language', data.langue], ['Fiscal year end', data.exerciceFin],
    ]});
    B('h2', { n: '1.1', title: 'Core principles (universal Mutua kernel)' });
    B('p', { text: 'These principles come from the project core (00_CORE). They apply everywhere; each jurisdiction expresses them under local law without contradicting them. Changing one province does not authorize paradoxical rules elsewhere: local law always wins; Core intent stays the same.' });
    B('ul', { items: [
      'Single mission — the co-op exists for a clear purpose.',
      'Evidence-based decisions — facts and reasoning, not faction pressure.',
      'Institutional neutrality — the co-op is neither podium nor party.',
      'Deliberation — major decisions with reflection time (e.g. 72 hours).',
      'Indivisible reserves — surplus protects the mission over time.',
      'Anti-capture — brakes against freeloaders and “virtuous” hijacks.',
    ]});
    B('h1', { n: '2.0', title: 'Purpose (mission)' });
    B('mission', { text: missionText });
    B('p', { text: 'This purpose is the organization’s north star. Everything else must serve it — here and in any other jurisdiction reusing the same Core.' });
    B('h1', { n: '3.0', title: 'Articles' });
    B('h2', { n: '3.1', title: 'Name' }); B('p', { text: 'The co-operative is named ' + nom + '.' });
    B('h2', { n: '3.2', title: 'Registered office' }); B('p', { text: 'The registered office is in ' + data.siegeVille + ', ' + data.meta.province + '.' });
    B('h2', { n: '3.3', title: 'Purpose (mission)' });
    B('mission', { text: missionText });
    if (data.jurKey === 'on') {
      B('p', { text: 'Under the Co-operative Corporations Act (Ontario), the co-operative’s purpose is commonly expressed as its “objects” in the articles.' });
    }
    B('h2', { n: '3.4', title: 'Territory' }); B('p', { text: 'Operations are carried on mainly in: ' + data.territoire + '.' });
    B('h2', { n: '3.5', title: 'Members' }); B('ul', { items: members });
    B('h2', { n: '3.6', title: 'Membership' });
    B('ol', { items: [
      'meet the conditions for their class;',
      'apply to the board;',
      'subscribe and pay for ' + data.partsSociales + ' qualifying share(s) ($' + data.valeurPart + ' each, indicative);',
      'follow these articles and the bylaws.',
    ]});
    if (essai) B('p', { text: essai });
    B('h2', { n: '3.7', title: 'Board' });
    B('p', { text: 'The board has ' + data.nbAdmin + ' directors, elected for ' + mandat + '.' });
    B('h2', { n: '3.8', title: 'Shares' }); B('p', { text: 'Each member holds at least the shares in 3.6. Details go in the bylaws.' });
    B('h2', { n: '3.9', title: 'Reserve' }); B('p', { text: 'Indivisible reserve as required by law — not distributed to members personally.' });
    B('h2', { n: '3.10', title: 'Patronage returns' }); B('p', { text: 'After the reserve, surplus may return to user and worker members. Supporting members typically have no patronage return.' });
    B('h2', { n: '3.11', title: 'Fiscal year' }); B('p', { text: 'Ends on ' + data.exerciceFin + '.' });
    B('h2', { n: '3.12', title: 'Wind-up' }); B('p', { text: 'Remaining reserve follows the law — not a private split among members.' });
    B('h2', { n: '3.13', title: 'Bylaws' }); B('p', { text: 'Adopted by the members’ meeting for detailed operations.' });
    B('h2', { n: '3.14', title: 'Language' }); B('p', { text: 'Working language: ' + data.langue + '.' });
    B('h2', { n: '3.15', title: 'Amendments' }); B('p', { text: 'Follow the law. Major object changes: recommended 30-day deliberation.' });
    if (data.acceptGuide) {
      B('h1', { n: '4.0', title: 'Field manual' });
      B('p', { text: 'Operating manual, not a sermon. The co-op is a loop: purpose, sustainability, protection of the future.' });
      B('h2', { n: '4.1', title: 'Mission first' }); B('p', { text: 'Outside the mission = outside the mandate.' });
      B('h2', { n: '4.2', title: 'Who decides' });
      B('kv', { rows: [
        ['Members’ meeting', 'Direction and elections'],
        ['Board', 'Day-to-day'],
        ['Bylaws', 'Operational detail'],
      ]});
      B('h2', { n: '4.3', title: '72 hours' }); B('p', { text: 'Major decisions: at least 72 hours between written proposal and final vote.' });
      B('h2', { n: '4.4', title: 'Facts, not pressure' }); B('p', { text: 'Guilt is not a management argument.' });
      B('h2', { n: '4.5', title: 'Not a podium' }); B('p', { text: 'The co-op does not lend its name or channels to causes outside the mission.' });
      B('h2', { n: '4.6', title: 'Not a piggy bank' }); B('p', { text: 'Indivisible reserve stays with the co-op movement, not private exits.' });
      B('h2', { n: '4.7', title: 'Against capture' }); B('p', { text: 'Freeloaders and moral capture both break the loop. These safeguards make capture expensive.' });
      B('h2', { n: '4.8', title: 'Changing the mission' }); B('p', { text: 'Serious. Recommended deliberation: 30 days.' });
    } else {
      B('h1', { n: '4.0', title: 'Next step' }); B('p', { text: 'Adopt bylaws. Review before filing.' });
    }
    B('h1', { n: '5.0', title: 'In short' });
    B('ol', { items: [
      'You co-own an enterprise serving the mission — not a speculative investment.',
      'One member, one vote (subject to law and bylaws).',
      'Board manages; meeting sets direction.',
      'Part of surplus stays in reserve.',
      'Big decisions take time (72 hours).',
      'Outside mission = outside mandate.',
      'Have this reviewed before filing.',
    ]});
    B('h1', { n: '6.0', title: 'Rule hierarchy (Mutua top-down)' });
    B('p', { text: 'Priority order — strongest first. Nothing below may contradict what is above.' });
    B('kv', { rows: [
      ['1 — Local statute', data.meta.law + ' (always first)'],
      ['2 — Mutua Core', 'Mission, evidence, neutrality, deliberation, reserves (universal)'],
      ['3 — These articles', 'Local adaptation of this handbook'],
      ['4 — Bylaws', 'Operational detail'],
      ['5 — Practice', 'Field manual and day-to-day use'],
    ]});
    B('p', { text: 'Work done in one jurisdiction (e.g. Québec) reproduces elsewhere by adapting local expression — never by contradicting local law or Core intent. Mutua bots watch this coherence and propose local improvements without silently rewriting Core.' });
    B('docFooter', { lines: ['END OF HANDBOOK', 'Mutua — start-up aid · top-down structure', 'Review recommended before filing'] });
    return { lang: 'en', title: nom, blocks: blocks };
  }

  function escapeXml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function textP(style, content) {
    return '<text:p text:style-name="' + style + '">' + escapeXml(content) + '</text:p>';
  }
  function textH(level, content) {
    return '<text:h text:style-name="Heading_20_' + level + '" text:outline-level="' + level + '">' + escapeXml(content) + '</text:h>';
  }

  function blocksToOdtBody(doc) {
    const out = [];
    let tableIdx = 0;
    doc.blocks.forEach(function (b) {
      if (b.type === 'docHeader') {
        out.push(textP('Series', b.series));
        out.push(textH(1, b.title));
        out.push(textP('Subtitle', b.subtitle));
        out.push(textP('Rule', ''));
        (b.meta || []).forEach(function (row) {
          out.push(textP('MetaLine', row[0].toUpperCase() + '     ' + row[1]));
        });
        out.push(textP('Rule', ''));
      } else if (b.type === 'toc') {
        out.push(textH(2, b.title.toUpperCase()));
        (b.items || []).forEach(function (it) { out.push(textP('TocItem', it)); });
        out.push(textP('Rule', ''));
      } else if (b.type === 'note') {
        out.push(textP('Note', b.text));
      } else if (b.type === 'mission') {
        out.push(textP('MissionLabel', 'BUT  /  MISSION'));
        out.push(textP('MissionBody', b.text));
      } else if (b.type === 'h1') {
        out.push(textH(1, (b.n ? b.n + '  ' : '') + b.title.toUpperCase()));
      } else if (b.type === 'h2') {
        out.push(textH(2, (b.n ? b.n + '  ' : '') + b.title));
      } else if (b.type === 'p') {
        out.push(textP('Body', b.text));
      } else if (b.type === 'ul') {
        (b.items || []).forEach(function (it) { out.push(textP('Bullet', '•  ' + it)); });
      } else if (b.type === 'ol') {
        (b.items || []).forEach(function (it, i) { out.push(textP('Bullet', (i + 1) + '.  ' + it)); });
      } else if (b.type === 'kv') {
        tableIdx += 1;
        const name = 'T' + tableIdx;
        out.push('<table:table table:name="' + name + '" table:style-name="IdentityTable">');
        out.push('<table:table-column table:style-name="IdentityColA"/>');
        out.push('<table:table-column table:style-name="IdentityColB"/>');
        (b.rows || []).forEach(function (row, ri) {
          const cellStyle = (ri % 2 === 0) ? 'IdentityCell' : 'IdentityCellAlt';
          out.push('<table:table-row>');
          out.push('<table:table-cell table:style-name="' + cellStyle + '" office:value-type="string"><text:p text:style-name="KVLabel">' + escapeXml(row[0]) + '</text:p></table:table-cell>');
          out.push('<table:table-cell table:style-name="' + cellStyle + '" office:value-type="string"><text:p text:style-name="KVValue">' + escapeXml(row[1]) + '</text:p></table:table-cell>');
          out.push('</table:table-row>');
        });
        out.push('</table:table>');
        out.push(textP('Body', ''));
      } else if (b.type === 'docFooter') {
        out.push(textP('Rule', ''));
        (b.lines || []).forEach(function (ln) { out.push(textP('FooterLine', ln)); });
      }
    });
    return out.join('\n');
  }

  function blocksToPreviewHtml(doc) {
    const parts = ['<div class="nasa-manual">'];
    doc.blocks.forEach(function (b) {
      if (b.type === 'docHeader') {
        parts.push('<header class="nasa-manual__header">');
        parts.push('<div class="nasa-manual__series">' + escHtml(b.series) + '</div>');
        parts.push('<h1 class="nasa-manual__title">' + escHtml(b.title) + '</h1>');
        parts.push('<p class="nasa-manual__subtitle">' + escHtml(b.subtitle) + '</p>');
        parts.push('<dl class="nasa-manual__meta">');
        (b.meta || []).forEach(function (row) {
          parts.push('<div><dt>' + escHtml(row[0]) + '</dt><dd>' + escHtml(row[1]) + '</dd></div>');
        });
        parts.push('</dl></header>');
      } else if (b.type === 'toc') {
        parts.push('<section class="nasa-manual__toc"><h2>' + escHtml(b.title) + '</h2><ol>');
        (b.items || []).forEach(function (it) { parts.push('<li>' + escHtml(it) + '</li>'); });
        parts.push('</ol></section>');
      } else if (b.type === 'note') {
        parts.push('<p class="nasa-manual__note">' + escHtml(b.text) + '</p>');
      } else if (b.type === 'mission') {
        parts.push('<div class="nasa-manual__mission"><div class="nasa-manual__mission-label">But / Mission</div><p>' + escHtml(b.text) + '</p></div>');
      } else if (b.type === 'h1') {
        parts.push('<h2 class="nasa-manual__h1"><span class="nasa-manual__num">' + escHtml(b.n || '') + '</span> ' + escHtml(b.title) + '</h2>');
      } else if (b.type === 'h2') {
        parts.push('<h3 class="nasa-manual__h2"><span class="nasa-manual__num">' + escHtml(b.n || '') + '</span> ' + escHtml(b.title) + '</h3>');
      } else if (b.type === 'p') {
        parts.push('<p class="nasa-manual__p">' + escHtml(b.text) + '</p>');
      } else if (b.type === 'ul') {
        parts.push('<ul class="nasa-manual__list">');
        (b.items || []).forEach(function (it) { parts.push('<li>' + escHtml(it) + '</li>'); });
        parts.push('</ul>');
      } else if (b.type === 'ol') {
        parts.push('<ol class="nasa-manual__list">');
        (b.items || []).forEach(function (it) { parts.push('<li>' + escHtml(it) + '</li>'); });
        parts.push('</ol>');
      } else if (b.type === 'kv') {
        parts.push('<table class="nasa-manual__kv"><tbody>');
        (b.rows || []).forEach(function (row) {
          parts.push('<tr><th>' + escHtml(row[0]) + '</th><td>' + escHtml(row[1]) + '</td></tr>');
        });
        parts.push('</tbody></table>');
      } else if (b.type === 'docFooter') {
        parts.push('<footer class="nasa-manual__footer">');
        (b.lines || []).forEach(function (ln) { parts.push('<div>' + escHtml(ln) + '</div>'); });
        parts.push('</footer>');
      }
    });
    parts.push('</div>');
    return parts.join('\n');
  }

  function mdPreviewHtml(docOrText) {
    if (docOrText && docOrText.blocks) {
      if (global.MutuaCompiler && global.MutuaCompiler.render && global.MutuaCompiler.render.html) {
        return global.MutuaCompiler.render.html(docOrText);
      }
      return blocksToPreviewHtml(docOrText);
    }
    return '<pre class="handbook-preview">' + escHtml(String(docOrText || '')) + '</pre>';
  }


  function provenanceMetaXml(data) {
    var p = (data && data.packProvenance) || {};
    function u(k, v) {
      if (!v) return '';
      return '    <meta:user-defined meta:name="' + k + '">' + escapeXml(String(v)) + '</meta:user-defined>\n';
    }
    return u('mutua:leafId', p.leafId)
      + u('mutua:leafVersion', p.leafVersion)
      + u('mutua:specVersion', p.specVersion)
      + u('mutua:packHash', p.contentHash)
      + u('mutua:grade', p.grade)
      + u('mutua:lastVerified', p.lastVerified)
      + u('mutua:generatedAt', p.generatedAt || new Date().toISOString());
  }

  function provenanceFooterLines(data, lang) {
    var p = (data && data.packProvenance) || {};
    var fr = lang === 'fr';
    var lines = [];
    lines.push(fr
      ? 'Provenance technique Mutua (pas une certification légale ni un droit de marque).'
      : 'Mutua technical provenance (not legal certification or trademark rights).');
    if (p.leafId) lines.push((fr ? 'Leaf : ' : 'Leaf: ') + p.leafId + (p.leafVersion ? ' @ ' + p.leafVersion : ''));
    if (p.specVersion) lines.push((fr ? 'Standard : ' : 'Standard: ') + p.specVersion);
    if (p.contentHash) lines.push((fr ? 'Hash pack : ' : 'Pack hash: ') + p.contentHash);
    if (p.grade) lines.push((fr ? 'Grade : ' : 'Grade: ') + p.grade);
    if (p.lastVerified) lines.push((fr ? 'Dernière vérification pack : ' : 'Pack last verified: ') + p.lastVerified);
    lines.push((fr ? 'Généré : ' : 'Generated: ') + (p.generatedAt || new Date().toISOString()));
    lines.push(fr
      ? 'Vos données et documents restent sous votre contrôle. Voir OUTPUTS.md.'
      : 'Your data and documents remain under your control. See OUTPUTS.md.');
    return lines;
  }

  async function generateOdt(data, doc) {
    if (global.MutuaCompiler && global.MutuaCompiler.render && global.MutuaCompiler.render.odt) {
      return global.MutuaCompiler.render.odt(data, doc);
    }
    if (!global.JSZip) throw new Error('JSZip missing');
    const zip = new global.JSZip();
    zip.file('mimetype', 'application/vnd.oasis.opendocument.text', { compression: 'STORE' });
    zip.file('META-INF/manifest.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">\n'
      + ' <manifest:file-entry manifest:media-type="application/vnd.oasis.opendocument.text" manifest:full-path="/"/>\n'
      + ' <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="content.xml"/>\n'
      + ' <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="styles.xml"/>\n'
      + ' <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="meta.xml"/>\n'
      + '</manifest:manifest>');
    zip.file('meta.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" office:version="1.2">\n'
      + '  <office:meta>\n'
      + '    <meta:generator>Mutua Handbook</meta:generator>\n'
      + '    <meta:title>' + escapeXml(doc.title || data.coopName) + '</meta:title>\n'
      + '    <meta:creation-date>' + new Date().toISOString() + '</meta:creation-date>\n'
      + '    <meta:keyword>cooperative handbook</meta:keyword>\n'
      + provenanceMetaXml(data)
      + '  </office:meta>\n'
      + '</office:document-meta>');

    // Visual language: NASA-era technical manuals — clean hierarchy, copper accent, tables, generous margins
    zip.file('styles.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"\n'
      + ' xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"\n'
      + ' xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"\n'
      + ' xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"\n'
      + ' xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"\n'
      + ' office:version="1.2">\n'
     
      + '  <office:styles>\n'
      + '    <style:default-style style:family="paragraph">\n'
      + '      <style:paragraph-properties fo:line-height="135%" style:tab-stop-distance="1.25cm"/>\n'
      + '      <style:text-properties style:font-name="Liberation Sans" fo:font-size="11pt" fo:color="#1a1814"/>\n'
      + '    </style:default-style>\n'
      + '    <style:style style:name="Standard" style:family="paragraph">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.18cm"/>\n'
      + '      <style:text-properties style:font-name="Liberation Sans" fo:font-size="11pt" fo:color="#1a1814"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Heading_20_1" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.7cm" fo:margin-bottom="0.3cm" fo:border-bottom="1.2pt solid #9a6b3f" fo:padding-bottom="0.15cm"/>\n'
      + '      <style:text-properties fo:font-size="15pt" fo:font-weight="bold" fo:color="#1a1814" fo:letter-spacing="0.02cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Heading_20_2" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.45cm" fo:margin-bottom="0.15cm"/>\n'
      + '      <style:text-properties fo:font-size="12pt" fo:font-weight="bold" fo:color="#2c2824"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Series" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.25cm"/>\n'
      + '      <style:text-properties fo:font-size="9pt" fo:font-weight="bold" fo:color="#9a6b3f" fo:letter-spacing="0.12cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Subtitle" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.4cm"/>\n'
      + '      <style:text-properties fo:font-size="11pt" fo:font-style="italic" fo:color="#3d3832"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="MetaLine" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.06cm"/>\n'
      + '      <style:text-properties style:font-name="Liberation Mono" fo:font-size="9pt" fo:color="#3d3832"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Body" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.28cm" fo:text-align="justify" fo:text-indent="0cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Bullet" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-left="0.5cm" fo:margin-bottom="0.14cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="KVLabel" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:text-properties fo:font-size="9pt" fo:font-weight="bold" fo:color="#6b645c" fo:letter-spacing="0.04cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="KVValue" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:text-properties fo:font-size="10.5pt" fo:color="#1a1814"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Note" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.25cm" fo:margin-bottom="0.4cm" fo:border-left="2.5pt solid #9a6b3f" fo:padding-left="0.35cm" fo:padding-top="0.15cm" fo:padding-bottom="0.15cm" fo:background-color="#f4f1ec"/>\n'
      + '      <style:text-properties fo:font-size="9.5pt" fo:font-style="italic" fo:color="#3d3832"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="MissionLabel" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.2cm" fo:margin-bottom="0.08cm" fo:background-color="#f0ebe3" fo:padding-top="0.22cm" fo:padding-left="0.4cm" fo:padding-right="0.4cm" fo:border-left="3pt solid #9a6b3f"/>\n'
      + '      <style:text-properties fo:font-size="8.5pt" fo:font-weight="bold" fo:color="#9a6b3f" fo:letter-spacing="0.14cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="MissionBody" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.4cm" fo:background-color="#f0ebe3" fo:padding-top="0.1cm" fo:padding-bottom="0.28cm" fo:padding-left="0.4cm" fo:padding-right="0.4cm" fo:border-left="3pt solid #9a6b3f" fo:text-align="left"/>\n'
      + '      <style:text-properties fo:font-size="12pt" fo:font-weight="bold" fo:color="#1a1814"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="TocItem" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-left="0.15cm" fo:margin-bottom="0.1cm"/>\n'
      + '      <style:text-properties style:font-name="Liberation Mono" fo:font-size="10pt"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Rule" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.15cm" fo:margin-bottom="0.25cm" fo:border-bottom="0.5pt solid #cfc5b8" fo:padding-bottom="0.1cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="FooterLine" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:text-align="center" fo:margin-bottom="0.1cm"/>\n'
      + '      <style:text-properties fo:font-size="9pt" fo:font-weight="bold" fo:color="#9a6b3f" fo:letter-spacing="0.08cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="IdentityTable" style:family="table">\n'
      + '      <style:table-properties table:align="margins" fo:margin-top="0.15cm" fo:margin-bottom="0.35cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="IdentityColA" style:family="table-column">\n'
      + '      <style:table-column-properties style:column-width="5.0cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="IdentityColB" style:family="table-column">\n'
      + '      <style:table-column-properties style:column-width="11.0cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="IdentityCell" style:family="table-cell">\n'
      + '      <style:table-cell-properties fo:border-bottom="0.4pt solid #d4cdc3" fo:padding-top="0.14cm" fo:padding-bottom="0.14cm" fo:padding-right="0.25cm" fo:padding-left="0.1cm" fo:background-color="#faf8f5"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="IdentityCellAlt" style:family="table-cell">\n'
      + '      <style:table-cell-properties fo:border-bottom="0.4pt solid #d4cdc3" fo:padding-top="0.14cm" fo:padding-bottom="0.14cm" fo:padding-right="0.25cm" fo:padding-left="0.1cm" fo:background-color="#f0ebe3"/>\n'
      + '    </style:style>\n'
      + '  </office:styles>\n'
      + '  <office:automatic-styles>\n'
      + '    <style:page-layout style:name="Mpm1">\n'
      + '      <style:page-layout-properties fo:page-width="21.0cm" fo:page-height="29.7cm" style:print-orientation="portrait" fo:margin-top="2.0cm" fo:margin-bottom="2.2cm" fo:margin-left="2.2cm" fo:margin-right="2.2cm"/>\n'
      + '      <style:header-style><style:header-footer-properties fo:min-height="0.6cm" fo:margin-bottom="0.3cm"/></style:header-style>\n'
      + '      <style:footer-style><style:header-footer-properties fo:min-height="0.6cm" fo:margin-top="0.35cm" fo:border-top="0.4pt solid #cfc5b8" fo:padding-top="0.15cm"/></style:footer-style>\n'
      + '    </style:page-layout>\n'
      + '  </office:automatic-styles>\n'
      + '  <office:master-styles>\n'
      + '    <style:master-page style:name="Standard" style:page-layout-name="Mpm1">\n'
      + '      <style:footer>\n'
      + '        <text:p text:style-name="FooterLine">Mutua  ·  MANUEL DE COOPÉRATIVE</text:p>\n'
      + '      </style:footer>\n'
      + '    </style:master-page>\n'
      + '  </office:master-styles>\n'
      + '</office:document-styles>');

    const body = blocksToOdtBody(doc);
    zip.file('content.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"\n'
      + ' xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"\n'
      + ' xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"\n'
      + ' xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"\n'
      + ' xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"\n'
      + ' office:version="1.2">\n'
      + '  <office:body><office:text>\n' + body + '\n  </office:text></office:body>\n'
      + '</office:document-content>');

    const blob = await zip.generateAsync({ type: 'blob' });
    const slug = data.coopName.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'projet';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'manuel-coop-' + slug + '.odt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  async function downloadHandbook(data, doc) {
    return generateOdt(data, doc);
  }

  function recordInsight(data) {
    if (!data.analyticsOptIn) return;
    try {
      const key = 'mutua-insights-v1';
      const prev = JSON.parse(localStorage.getItem(key) || '{"events":[]}');
      prev.events = prev.events || [];
      prev.events.push({
        ts: new Date().toISOString(),
        jur: data.meta.id,
        type: data.coopType,
        scian: data.scianCode,
        region: data.regionCode || '',
        taille: data.taillePrevue,
      });
      if (prev.events.length > 200) prev.events = prev.events.slice(-200);
      const roll = { type: {}, scian: {}, region: {}, taille: {}, jur: {} };
      prev.events.forEach((e) => {
        roll.type[e.type] = (roll.type[e.type] || 0) + 1;
        if (e.scian) roll.scian[e.scian] = (roll.scian[e.scian] || 0) + 1;
        if (e.region) roll.region[e.region] = (roll.region[e.region] || 0) + 1;
        if (e.taille) roll.taille[e.taille] = (roll.taille[e.taille] || 0) + 1;
        roll.jur[e.jur] = (roll.jur[e.jur] || 0) + 1;
      });
      prev.rollup = roll;
      prev.updated = new Date().toISOString();
      localStorage.setItem(key, JSON.stringify(prev));
    } catch (_) { /* ignore */ }
  }

  function syncMembersToType() {
    const t = val('coop-type', '');
    const u = document.getElementById('membres-utilisateurs');
    const w = document.getElementById('membres-travailleurs');
    const s = document.getElementById('membres-soutien');
    if (!u || !w || !s) return;
    if (!t) return;

    const jurKey = resolveJurKey('');
    const meta = getJurMeta(jurKey);
    const typeDef = (meta.types || []).find(function (x) { return x.id === t; }) || null;
    const dm = (typeDef && typeDef.defaultMembers) || null;

    if (dm) {
      u.checked = !!dm.user;
      w.checked = !!dm.worker;
      s.checked = !!dm.support;
    } else {
      // IR-neutral defaults by id/ir — no QC-only labels
      const ir = (typeDef && typeDef.ir) || t;
      if (ir === 'worker' || t === 'travailleurs' || t === 'scop' || t === 'trabalho' || t === 'trabajo' || t === 'produktiv') {
        u.checked = false; w.checked = true; s.checked = false;
      } else if (ir === 'consumer' || t === 'consommateurs' || t === 'consumo' || t === 'consommation' || t === 'konsum') {
        u.checked = true; w.checked = false; s.checked = false;
      } else if (ir === 'multi_stakeholder' || t === 'solidarite' || t === 'scic') {
        u.checked = true; w.checked = true; s.checked = false;
      } else {
        u.checked = true; w.checked = false; s.checked = false;
      }
    }

    const hint = document.getElementById('membres-hint');
    if (!hint) return;
    // Always use pack-local hint — never inject « loi du Québec » outside QC
    if (typeDef && typeDef.hint) {
      hint.textContent = typeDef.hint;
    } else if (meta.langDefault === 'fr') {
      hint.textContent = 'Cochez les catégories de membres prévues par votre type et la loi locale.';
    } else {
      hint.textContent = 'Select member classes that match your type and local law.';
    }
  }

  function fillScianSelect(selectId, lang) {
    const sel = document.getElementById(selectId || 'secteur-scian');
    if (!sel || sel.options.length > 1) return;
    const fr = lang === 'fr';
    sel.innerHTML = fr ? '<option value="">— Choisir le secteur le plus proche —</option>' : '<option value="">— Choose closest sector —</option>';
    SCIAN.forEach((s) => {
      const o = document.createElement('option');
      const lab = fr ? s.labelFr : s.labelEn;
      o.value = `${s.code}|${lab}`;
      o.textContent = lab; // plain label — codes stay in the value for stats
      sel.appendChild(o);
    });
  }

  function fillRegionsQc(selectId) {
    const sel = document.getElementById(selectId || 'region-admin');
    if (!sel || sel.options.length > 2) return;
    sel.innerHTML = '<option value="">— Choisir —</option>';
    REGIONS_QC.forEach(([code, label]) => {
      const o = document.createElement('option');
      o.value = code;
      o.textContent = `${code} · ${label}`;
      sel.appendChild(o);
    });
  }

  function wrapWizardShell() {
    const main = document.querySelector('.wizard-mode .app-main');
    if (!main || main.querySelector('.wizard-shell')) return;
    const shell = document.createElement('div');
    shell.className = 'wizard-shell';
    while (main.firstChild) shell.appendChild(main.firstChild);
    main.appendChild(shell);
  }

  function enhanceCityField(jurKey) {
    const cityInput = document.getElementById('siege-ville');
    if (!cityInput || cityInput.dataset.geoReady === '1') return;
    cityInput.dataset.geoReady = '1';
    cityInput.setAttribute('autocomplete', 'off');
    cityInput.setAttribute('autocapitalize', 'words');

    // Wrap input for absolute suggestions list
    const parent = cityInput.parentElement;
    let wrap = cityInput.closest('.city-field');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'city-field';
      cityInput.parentNode.insertBefore(wrap, cityInput);
      wrap.appendChild(cityInput);
    }

    let list = document.getElementById('city-suggestions');
    if (!list) {
      list = document.createElement('ul');
      list.id = 'city-suggestions';
      list.className = 'city-suggestions';
      list.hidden = true;
      list.setAttribute('role', 'listbox');
      wrap.appendChild(list);
    }

    // Region auto hint
    const regionEl = document.getElementById('region-admin');
    if (regionEl && !document.getElementById('region-auto-hint')) {
      const hint = document.createElement('div');
      hint.id = 'region-auto-hint';
      hint.className = 'region-auto-badge';
      hint.hidden = true;
      hint.textContent = '';
      regionEl.parentElement.appendChild(hint);
    }

    // Field hint under city
    if (!wrap.querySelector('.field-hint')) {
      const fh = document.createElement('div');
      fh.className = 'field-hint';
      fh.textContent = getJurMeta(jurKey).langDefault === 'fr'
        ? 'Tapez une ville — suggestions OpenStreetMap. La région se remplit toute seule.'
        : 'Type a city — OpenStreetMap suggestions. Region fills in automatically.';
      wrap.appendChild(fh);
    }

    let timer = null;
    let lastResults = [];

    function hideList() {
      list.hidden = true;
      list.innerHTML = '';
    }

    function showResults(results) {
      lastResults = results || [];
      list.innerHTML = '';
      if (!lastResults.length) {
        hideList();
        return;
      }
      lastResults.forEach((r, i) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'option');
        const city = cityLabelFromResult(r);
        btn.innerHTML = '<span>' + city.replace(/</g, '') + '</span>' +
          '<span class="city-suggestions__meta">' + (r.display_name || '').replace(/</g, '') + '</span>';
        btn.addEventListener('click', () => {
          cityInput.value = city;
          const region = resolveRegionFromResult(r, jurKey);
          if (region) setRegionField(region);
          hideList();
          if (window.MutuaUI && region) {
            MutuaUI.toast(
              getJurMeta(jurKey).langDefault === 'fr'
                ? 'Ville et région mises à jour (OpenStreetMap).'
                : 'City and region updated (OpenStreetMap).',
              'success',
              3200
            );
          }
        });
        li.appendChild(btn);
        list.appendChild(li);
      });
      list.hidden = false;
    }

    async function search(q) {
      if (!q || q.length < 2) {
        hideList();
        return;
      }
      try {
        const results = await nominatimSearch(q + ', ' + (getJurMeta(jurKey).province || ''), jurKey);
        showResults(results);
      } catch (_) {
        hideList();
      }
    }

    cityInput.addEventListener('input', () => {
      clearTimeout(timer);
      const q = cityInput.value.trim();
      timer = setTimeout(() => search(q), 380);
    });

    cityInput.addEventListener('blur', () => {
      // delay so click on suggestion still registers
      setTimeout(async () => {
        hideList();
        const q = cityInput.value.trim();
        if (q.length < 2) return;
        // If region still empty, try resolve
        const regionEl = document.getElementById('region-admin');
        const regionEmpty = regionEl && !(regionEl.value || '').trim();
        if (regionEmpty) {
          try {
            await applyPlaceFromQuery(q + ', ' + (getJurMeta(jurKey).province || ''), jurKey);
          } catch (_) { /* ignore */ }
        }
      }, 200);
    });

    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target)) hideList();
    });
  }

  function resolveJurKey(fallback) {
    try {
      const q = new URLSearchParams(window.location.search || '');
      const j = (q.get('jur') || q.get('jurisdiction') || q.get('j') || '').toLowerCase().trim();
      if (j) return j;
    } catch (_) { /* ignore */ }
    return fallback || 'qc';
  }

  async function bootGenerator(jurKey) {
    jurKey = resolveJurKey(jurKey);
    await loadAllRuntimePacks();
    // Load full pack for selected jurisdiction (not catalogue shell)
    const _jurQ = (function () {
      try { return new URLSearchParams(window.location.search || '').get('jur'); } catch (e) { return null; }
    })();
    if (_jurQ) {
      const _pk = await loadJurisdictionPack(String(_jurQ).toLowerCase());
      showGradeBanner(_jurQ, _pk || (global.MutuaRuntimePacks && global.MutuaRuntimePacks[String(_jurQ).toLowerCase()]));
    }

    if (!JUR[jurKey]) {
      mergeRuntimePack(jurKey, {
        id: jurKey.toUpperCase(),
        name: jurKey,
        law: { name: 'Local co-operative statute (verify)' },
        langDefault: 'en',
        fieldReady: false,
        types: GENERIC_TYPES_EN.slice(),
      });
    }
    await tryLoadJurisdictionPack(jurKey);
    const meta = getJurMeta(jurKey);

    // Original UI language = pack language (es for AR, fr for QC, …)
    // Handbook render still prefers fr/en when compiler supports only those.
    const uiLang = resolveUiLang(meta);
    const lang = (meta.langDefault === 'fr' || uiLang === 'fr') ? (meta.langDefault === 'fr' ? 'fr' : (uiLang === 'fr' ? 'fr' : 'en')) : (uiLang === 'fr' ? 'fr' : 'en');
    // Prefer uiLang for chrome; handbook collectData uses langDefault/fr|en
    document.documentElement.lang = uiLang;

    const oldBanner = document.getElementById('jur-status-banner');
    if (oldBanner) oldBanner.remove();

    wrapWizardShell();

    // Chrome: strings, flags, local examples (never foreign place names).
    // Apply AFTER wrap so the identity block is pinned at the top of .wizard-shell.
    if (global.MutuaJurUI && MutuaJurUI.apply) {
      MutuaJurUI.apply(jurKey, meta);
    } else {
      const brandSpan = document.getElementById('jur-badge') || document.querySelector('.topnav__brand .brand-text span');
      if (brandSpan) brandSpan.textContent = (meta.name || meta.id || jurKey);
    }

    // SCIAN labels: fr/en packs; other UI langs fall back to EN sector labels
    fillScianSelect('secteur-scian', uiLang === 'fr' ? 'fr' : 'en');
    if (jurKey === 'qc' || meta.regionMode === 'select') fillRegionsQc('region-admin');
    enhanceCityField(jurKey);

    // Types from THIS pack only (3, 5, or more — local law first)
    fillCoopTypeSelect(jurKey);
    const typeSel = document.getElementById('coop-type');
    if (typeSel) {
      typeSel.addEventListener('change', syncMembersToType);
      syncMembersToType();
    }

    // Force-show jurisdiction hero (never leave bare “AU-NT” only)
    const idBanner = document.getElementById('jur-identity');
    if (idBanner) {
      idBanner.hidden = false;
      idBanner.removeAttribute('hidden');
      idBanner.classList.add('is-active');
      // Re-pin first in shell if anything reordered the DOM
      const shell = document.querySelector('.wizard-shell');
      if (shell && shell.firstChild !== idBanner) {
        shell.insertBefore(idBanner, shell.firstChild);
      }
    }
    document.body.classList.add('has-jur-identity');

    if (global.MutuaUI && MutuaUI.initWizard) MutuaUI.initWizard();
    else {
      document.querySelectorAll('.wizard-step').forEach((el, i) => {
        el.classList.toggle('is-active-step', i === 0);
        el.style.display = i === 0 ? '' : 'none';
      });
    }

    global.previewDocument = function previewDocument() {
      const data = collectData(jurKey);
      try {
        const doc = buildBible(data);
      if (doc && doc.blocks) {
        doc.blocks.push({ type: 'docFooter', lines: provenanceFooterLines(data, (data.lang === 'fr' || data.lang === 'français') ? 'fr' : 'en') });
      }
        const modal = document.getElementById('preview-modal');
        const content = document.getElementById('preview-content');
        if (!modal || !content) return;
        content.innerHTML = mdPreviewHtml(doc);
        modal.classList.remove('hidden');
        modal.hidden = false;
      } catch (err) {
        alert(err.message || String(err));
      }
    };

    global.closePreview = function closePreview() {
      const modal = document.getElementById('preview-modal');
      if (!modal) return;
      modal.classList.add('hidden');
      modal.hidden = true;
    };

    global.generateCharter = async function generateCharter() {
      const data = collectData(jurKey);
      recordInsight(data);
      const doc = buildBible(data);
      if (doc && doc.blocks) {
        doc.blocks.push({ type: 'docFooter', lines: provenanceFooterLines(data, data.lang === 'fr' || data.lang === 'français' ? 'fr' : 'en') });
      }
      try {
        await downloadHandbook(data, doc);
        const msg = uiLang === 'fr'
          ? 'C’est fait. Le manuel est dans votre dossier Téléchargements.'
          : uiLang === 'es'
            ? 'Listo. El manual está en Descargas.'
            : uiLang === 'de'
              ? 'Fertig. Das Handbuch liegt im Download-Ordner.'
              : 'Done. The handbook is in your Downloads folder.';
        if (global.MutuaUI) MutuaUI.toast(msg, 'success', 7000);
        else alert(msg);
      } catch (err) {
        const msg = (uiLang === 'fr' ? 'Erreur : ' : uiLang === 'es' ? 'Error: ' : 'Could not create file: ') + err.message;
        if (global.MutuaUI) MutuaUI.toast(msg, 'error');
        else alert(msg);
      }
    };

    /** Bouton « Corriger » : OpenStreetMap → ville + région */
    global.lookupCity = async function lookupCity() {
      const cityInput = document.getElementById('siege-ville');
      if (!cityInput) return;
      let q = cityInput.value.trim();
      if (!q) {
        q = prompt(uiLang === 'fr' ? 'Nom de la ville :' : uiLang === 'es' ? 'Ciudad:' : 'City name:');
        if (!q) return;
        cityInput.value = q;
      }
      try {
        const placed = await applyPlaceFromQuery(q + ', ' + meta.province, jurKey);
        if (!placed) {
          if (global.MutuaUI) MutuaUI.toast(uiLang === 'fr' ? 'Ville non trouvée — corrigez à la main.' : uiLang === 'es' ? 'Ciudad no encontrada.' : 'City not found — edit manually.', 'warning');
          return;
        }
        if (global.MutuaUI) {
          MutuaUI.toast(
            placed.region
              ? (uiLang === 'fr' ? 'Ville et région mises à jour (OpenStreetMap).' : uiLang === 'es' ? 'Ciudad y región actualizadas.' : 'City and region updated (OpenStreetMap).')
              : (uiLang === 'fr' ? 'Ville mise à jour.' : 'City updated.'),
            'success',
            3500
          );
        }
      } catch (_) {
        if (global.MutuaUI) MutuaUI.toast(uiLang === 'fr' ? 'Recherche indisponible.' : 'Lookup unavailable.', 'warning');
      }
    };

    document.getElementById('survey-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      generateCharter();
    });
  }

  /**
   * Future G20 / world packs: bots can drop assets/jurisdictions/<key>.json
   * { id, name, law, registry, province, countryCodes, stateNames, regions: [[code,label],...] }
   * Without breaking existing pages.
   */
  async function tryLoadJurisdictionPack(jurKey) {
    try {
      const res = await fetch('assets/jurisdictions/' + jurKey + '.json', { cache: 'no-store' });
      if (!res.ok) return;
      const pack = await res.json();
      if (!pack || !pack.id) return;
      JUR[jurKey] = Object.assign({}, JUR[jurKey] || {}, pack);
      if (Array.isArray(pack.regions) && pack.regions.length && jurKey === 'qc') {
        // allow pack to extend region list UI later
      }
      console.log('[Mutua] Jurisdiction pack loaded:', pack.id);
    } catch (_) {
      /* no pack yet — fine */
    }
  }

  global.MutuaGen = {
    JUR,
    SCIAN,
    REGIONS_QC,
    SIZE,
    GENERIC_TYPES_EN,
    buildMission,
    normalizeActivityPhrase,
    collectData,
    buildBible,
    generateOdt,
    downloadHandbook,
    bootGenerator,
    resolveJurKey,
    loadAllRuntimePacks,
    loadRegistry,
    loadJurisdictionPack,
    gradeMessage,
    mergeRuntimePack,
    getJurMeta,
    fillCoopTypeSelect,
    syncMembersToType,
    recordInsight,
    nominatimSearch,
    applyPlaceFromQuery,
    tryLoadJurisdictionPack,
  };
})(typeof window !== 'undefined' ? window : globalThis);

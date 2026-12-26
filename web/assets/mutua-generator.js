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
   * Jurisdiction registry — seeded with Canada live packs; all global packs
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

  // Runtime metadata appears here only after strict pack validation.
  const JUR = {};

  /** Merge one runtime pack into JUR + MutuaCompiler runtime map */
  function mergeRuntimePack(key, pack) {
    if (!key || !pack) return;
    const lawBase = (pack.law && pack.law.name) || pack.law || '';
    // Référence courte (ex. « RLRQ, c. C-67.2 ») ajoutée au nom de la loi quand elle est connue.
    const cit = String((pack.law && pack.law.citation) || '');
    const packLaw = cit && cit.length <= 40 && !/todo|verify|\[/i.test(cit) && lawBase.indexOf(cit) < 0
      ? lawBase + ' (' + cit + ')' : lawBase;
    // Nom officiel de la loi dans la langue du document (assets/i18n/law-names.js), sinon le pack.
    const LN = global.MutuaLawNames;
    const lawName = LN ? LN.lawName(key, pack.uiLang || pack.lang || '', packLaw) : packLaw;
    const registry = (pack.law && pack.law.registry) || pack.registry || '';
    // Pack types win; never fall back to QC triad for other keys
    const types = Array.isArray(pack.types) ? pack.types : [];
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
    if (global.MutuaUiLang) return global.MutuaUiLang;
    if (global.MutuaJurUI && MutuaJurUI.uiLangOf) return MutuaJurUI.uiLangOf(meta);
    const raw = String((meta && (meta.uiLang || meta.lang || meta.langDefault)) || 'en').toLowerCase();
    return raw.split('-')[0] || 'en';
  }

  /** Questionnaire d'orientation : recommande un type permis et pré-remplit coop-type. */
  function pickCoopType(host, id) {
    const r = host && host.querySelector('input[value="' + String(id).replace(/"/g, '') + '"]');
    if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  function mountOrientation(jurKey, lang, host) {
    const box = document.getElementById('orientation-host');
    if (!box || !global.MutuaOrient) return;
    const typeSel = document.getElementById('coop-type');
    // Forme juridique unique (ou un seul type comparable) : rien à orienter.
    // On masque le questionnaire et on pré-sélectionne le type s'il est seul.
    const leaf = global.MutuaOrient.leafOf && global.MutuaOrient.leafOf(jurKey);
    if (leaf && !leaf.scope && (leaf.types || []).length < 2) {
      box.innerHTML = '';
      box.hidden = true;
      box.dataset.single = '1';
      const meta = getJurMeta(jurKey) || {};
      const only = (meta.types || []).length === 1 ? meta.types[0].id : '';
      if (only) {
        pickCoopType(host, only);
        if (typeSel && typeSel.value !== only) { typeSel.value = only; typeSel.dispatchEvent(new Event('change', { bubbles: true })); }
      }
      return;
    }
    box.hidden = false;
    delete box.dataset.single;
    global.MutuaOrient.mount(box, {
      jur: jurKey,
      lang: lang,
      labelOf: function (id) {
        const o = typeSel && Array.from(typeSel.options).find(function (x) { return x.value === id; });
        const raw = o ? o.textContent : id;
        const dict = (global.MutuaI18n || {})[lang];
        return (dict && dict[raw]) || raw;
      },
      onPick: function (id) { pickCoopType(host, id); },
    });
    if (leaf && (leaf.types || []).length < 2) {
      const meta = getJurMeta(jurKey) || {};
      if ((meta.types || []).length === 1) {
        const only = meta.types[0].id;
        pickCoopType(host, only);
        if (typeSel && typeSel.value !== only) { typeSel.value = only; typeSel.dispatchEvent(new Event('change', { bubbles: true })); }
      }
    }
    let want = '';
    try { want = new URLSearchParams(location.search).get('type') || ''; } catch (_) {}
    if (want && typeSel && !typeSel.value) pickCoopType(host, want);
  }

  function fillCoopTypeSelect(jurKey) {
    const meta = getJurMeta(jurKey);
    const typeSel = document.getElementById('coop-type');
    if (!typeSel) return;
    const lang = resolveUiLang(meta);
    const fr = lang === 'fr';
    const types = (meta.types && meta.types.length) ? meta.types : GENERIC_TYPES_EN;
    const cur = typeSel.value;
    const choose =
      (global.MutuaJurUI && MutuaJurUI.t(lang, 'typeChoose')) ||
      (fr ? '— Choisissez le type —' : lang === 'es' ? '— Elija un tipo —' : '— Choose a type —');
    typeSel.innerHTML = '';
    const blank = document.createElement('option');
    blank.value = '';
    blank.textContent = choose;
    typeSel.appendChild(blank);
    types.forEach(function (t) {
      const o = document.createElement('option');
      o.value = t.id;
      o.textContent = localTypeLabel(t, lang);
      o.title = t.hint || o.textContent;
      o.dataset.ir = t.ir || t.id;
      if (t.hint) o.dataset.hint = t.hint;
      typeSel.appendChild(o);
    });
    if (cur && types.some(function (t) { return t.id === cur; })) typeSel.value = cur;

    // Render as explained single-choice cards (preferred UX)
    const host = document.getElementById('coop-type-choices');
    if (host) {
      host.innerHTML = '';
      types.forEach(function (t, i) {
        const id = 'coop-type-choice-' + t.id;
        const lab = document.createElement('label');
        lab.className = 'choice-card';
        lab.htmlFor = id;
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'coop-type-choice';
        radio.id = id;
        radio.value = t.id;
        radio.required = i === 0;
        radio.checked = typeSel.value === t.id;
        radio.dataset.ir = t.ir || t.id;
        radio.addEventListener('change', function () {
          if (!radio.checked) return;
          typeSel.value = t.id;
          typeSel.dispatchEvent(new Event('change', { bubbles: true }));
          host.querySelectorAll('.choice-card').forEach(function (c) {
            c.classList.toggle('is-selected', c.contains(radio) && radio.checked);
          });
        });
        const body = document.createElement('div');
        body.className = 'choice-card__body';
        body.innerHTML =
          '<span class="choice-card__label"></span><p class="choice-card__desc"></p>';
        body.querySelector('.choice-card__label').textContent = t.label;
        body.querySelector('.choice-card__desc').textContent =
          t.hint || '';
        lab.appendChild(radio);
        lab.appendChild(body);
        host.appendChild(lab);
      });
      if (typeSel.value) {
        const match = host.querySelector('input[value="' + String(typeSel.value).replace(/"/g, '') + '"]');
        if (match) {
          match.checked = true;
          if (match.closest) match.closest('.choice-card')?.classList.add('is-selected');
        }
      }
    }

    const hintEl = document.getElementById('coop-type-hint');
    mountOrientation(jurKey, lang, host);
    if (hintEl) {
      const lawBit = meta.law ? String(meta.law).split('(')[0].trim() : '';
      const place = meta.name || jurKey;
      void lawBit; void place;
      hintEl.textContent = '';
      hintEl.hidden = true;
    }
  }

  function assetsBase() {
    const s = document.querySelector('script[src*="mutua-generator.js"]');
    if (s && s.src) return s.src.replace(/[^/]+$/, '');
    return 'assets/';
  }

  /** Mutua Atlas registry (catalogue only — not legal SSOT). */
  let _registryCache = null;
  let _registryUrl = '';
  let _registryFailure = null;
  async function loadRegistry() {
    if (_registryCache) return _registryCache;
    const base = assetsBase();
    _registryUrl = new URL('jurisdictions/registry.json', base).href;
    try {
      const res = await fetch(_registryUrl, { cache: 'no-store' });
      if (res.status === 404) {
        _registryFailure = { status: 'not-found', leafId: 'registry' };
        return null;
      }
      if (!res.ok) {
        _registryFailure = { status: 'network-error', reason: 'HTTP ' + res.status + ' — Registry' };
        return null;
      }
      _registryCache = await res.json();
      if (!_registryCache || !Array.isArray(_registryCache.jurisdictions)) {
        _registryFailure = { status: 'corrupt', reason: 'Le Registry ne contient pas de liste de juridictions.' };
        _registryCache = null;
        return null;
      }
      console.log('[Mutua] Registry loaded:', _registryCache.jurisdictions.length, 'leaves');
      return _registryCache;
    } catch (e) {
      _registryFailure = e instanceof SyntaxError
        ? { status: 'corrupt', reason: 'Le Registry contient un JSON invalide.' }
        : { status: 'network-error', reason: e.message || String(e) };
      return null;
    }
  }

  /**
   * Soft transparency only (peer equity). No S0–S3 founder ladder.
   * Kept as gradeMessage for API stability; values are not a rank.
   */
  function gradeMessage(grade, lang) {
    const fr = (lang || 'en').indexOf('fr') === 0;
    const g = String(grade || 'peer').toLowerCase();
    if (g === 'sx' || g === 'deprecated') {
      return fr
        ? 'Territoire non proposé par défaut — non maintenu ou déprécié.'
        : 'Place not offered by default — unmaintained or deprecated.';
    }
    // peer / ready / anything else: equal journey
    return fr
      ? 'Parcours complet pour ce territoire.'
      : 'Full journey for this place.';
  }

  async function loadJurisdictionPack(leafId) {
    const id = String(leafId || '').toLowerCase();
    if (!id) return { status: 'not-found', leafId: id };
    if (global.MutuaRuntimePacks && global.MutuaRuntimePacks[id] && !global.MutuaRuntimePacks[id].missingPack) {
      return { status: 'ready', pack: global.MutuaRuntimePacks[id] };
    }
    const reg = await loadRegistry();
    if (!reg) return _registryFailure || { status: 'network-error', reason: 'Registry indisponible.' };
    if (!global.MutuaPackLoader || typeof global.MutuaPackLoader.loadPack !== 'function') {
      return { status: 'incompatible', expected: 'MutuaPackLoader', received: 'absent' };
    }
    const result = await global.MutuaPackLoader.loadPack({
      leafId: id,
      registry: reg,
      registryUrl: _registryUrl,
      fetchImpl: global.fetch.bind(global),
    });
    if (result.status === 'ready') {
      mergeRuntimePack(id, result.pack);
      console.log('[Mutua] Pack ready', id, result.pack.grade, result.pack.contentHash);
    } else {
      console.warn('[Mutua] Pack rejected', id, result.status, result.reason || result.missing || '');
    }
    return result;
  }


  function showGradeBanner(jurKey, pack) {
    /* Grades are internal (bots / Forge). Not shown to founders. */
    var el = document.getElementById('mutua-grade-banner');
    if (el) el.remove();
    return;
  }

  function packFailureCopy(result, lang) {
    const fr = String(lang || 'fr').startsWith('fr');
    const copy = {
      incomplete: fr ? ['Données locales en cours', 'Les bots enrichissent encore ce territoire. Réessayez bientôt, ou continuez avec les modules déjà disponibles.'] : ['Local data still growing', 'Bots are still enriching this place. Try again soon, or continue with modules already available.'],
      incompatible: fr ? ['Mise à jour nécessaire', 'Cette version de Studio ne peut pas ouvrir les données publiées pour ce territoire.'] : ['Update required', 'This Studio version cannot open the data published for this place.'],
      corrupt: fr ? ['Données non vérifiables', 'Studio ne peut pas confirmer l’intégrité des informations reçues et refuse donc d’ouvrir le parcours.'] : ['Data cannot be verified', 'Studio cannot confirm the integrity of the received information and will not open the journey.'],
      'network-error': fr ? ['Connexion impossible', 'Studio n’a pas pu joindre les données publiques du territoire. Votre saisie n’est pas en cause.'] : ['Unable to connect', 'Studio could not reach the public place data. Your input is not the cause.'],
      'not-found': fr ? ['Territoire introuvable', 'Le territoire demandé ne figure pas dans le catalogue publié.'] : ['Place not found', 'The requested place is absent from the published catalogue.'],
    };
    return copy[result.status] || copy.corrupt;
  }

  function renderPackLoadResult(result, jurKey) {
    const panel = document.getElementById('pack-load-state');
    if (result.status === 'ready') {
      document.body.classList.remove('pack-pending', 'pack-blocked');
      document.body.classList.add('pack-ready');
      if (panel) panel.hidden = true;
      return;
    }
    document.body.classList.remove('pack-pending', 'pack-ready');
    document.body.classList.add('pack-blocked');
    if (!panel) return;
    panel.hidden = false;
    panel.dataset.status = result.status;
    panel.setAttribute('role', 'alert');
    const lang = document.documentElement.lang || 'fr';
    const copy = packFailureCopy(result, lang);
    const category = {
      incomplete: 'Couverture locale', incompatible: 'Compatibilité', corrupt: 'Intégrité',
      'network-error': 'Connexion', 'not-found': 'Territoire',
    }[result.status] || 'Données';
    const details = result.status === 'incomplete'
      ? '<p>Ce territoire reste visible dans Atlas afin que son niveau réel et sa source puissent être vérifiés.</p>'
      : '';
    panel.innerHTML = '<div class="pack-load-state__icon" aria-hidden="true">!</div><div>' +
      '<p class="pack-load-state__kind">' + category + '</p>' +
      '<h1>' + copy[0] + '</h1><p>' + copy[1] + '</p>' + details +
      '<div class="pack-load-actions"><button type="button" class="btn btn--secondary" id="pack-retry">Réessayer</button>' +
      '<a class="btn btn--ghost" href="https://azdak919.github.io/mutua/atlas.html?q=' + encodeURIComponent(jurKey) + '">Voir dans Atlas</a></div></div>';
    const retry = document.getElementById('pack-retry');
    if (retry) retry.addEventListener('click', function () { global.location.reload(); });
    console.error('[Mutua] Wizard blocked for', jurKey, result);
  }

  async function loadAllRuntimePacks() {
    return loadRegistry();
  }

  /** Secteurs SCIAN — codes partagés (StatCan / comparabilité via équivalents ISIC/NAICS) */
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

  // Edge-cached proxy: centralizes the Nominatim-compliant User-Agent and
  // shields Nominatim's ~1 req/sec usage-policy cap from being hit
  // independently by every visitor's browser. See workers/mutua-geocode-proxy/.
  const GEOCODE_PROXY_URL = 'https://mutua-geocode-proxy.azdak.workers.dev/v1/search';

  function normKey(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/['’]/g, "'")
      .trim();
  }

  function regionOptions(jurKey) {
    const pack = global.MutuaRuntimePacks && global.MutuaRuntimePacks[jurKey];
    const options = pack && pack.formOptions && pack.formOptions.regions;
    return Array.isArray(options) ? options : [];
  }

  function matchRegionFromText(text, jurKey) {
    const n = normKey(text);
    const options = regionOptions(jurKey);
    for (const option of options) {
      if (n.includes(normKey(option.label))) return { code: option.code, label: option.label };
      const aliases = Array.isArray(option.aliases) ? option.aliases : [];
      if (aliases.some(function (alias) { return n.includes(normKey(alias)); })) {
        return { code: option.code, label: option.label };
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
      hint.hidden = true;
      hint.textContent = '';
    }
    return true;
  }

  async function nominatimSearch(query, jurKey) {
    const meta = getJurMeta(jurKey);
    const params = new URLSearchParams({
      lang: meta.langDefault === 'fr' ? 'fr' : 'en',
      q: query,
    });
    if (meta.countryCodes) params.set('countrycodes', meta.countryCodes);
    const url = GEOCODE_PROXY_URL + '?' + params.toString();
    const res = await fetch(url);
    if (!res.ok) throw new Error('geocode-proxy ' + res.status);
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

    if (meta.regionMode === 'select') {
      return (
        matchRegionFromText(addr.state_district || '', jurKey) ||
        matchRegionFromText(blob, jurKey) ||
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

  // Principales municipalités locales : Nominatim ne fait pas de recherche par préfixe
  // (« White » ne renvoie que rivières et sommets, jamais Whitehorse).
  const LOCAL_SETTLEMENTS = {
    'ca-yt': ['Whitehorse', 'Dawson City', 'Watson Lake', 'Haines Junction', 'Carmacks', 'Mayo', 'Faro', 'Teslin', 'Ross River', 'Old Crow', 'Carcross', 'Beaver Creek', 'Pelly Crossing', 'Destruction Bay', 'Burwash Landing'],
  };
  const SETTLEMENT_TYPES = ['city', 'town', 'village', 'municipality', 'hamlet', 'suburb', 'quarter', 'neighbourhood', 'borough', 'locality', 'isolated_dwelling', 'county', 'administrative'];

  function isSettlement(r) {
    if (!r || r._local) return true;
    if (r.class && r.class !== 'place' && r.class !== 'boundary') return false;
    const t = r.addresstype || r.type || '';
    return !t || SETTLEMENT_TYPES.indexOf(t) >= 0;
  }

  /** Villes d'abord, correspondances par préfixe d'abord, sans doublons. */
  function rankCityResults(results, q, jurKey) {
    const meta = getJurMeta(jurKey);
    const nq = normKey(q);
    const region = meta.province || (meta.stateNames || [])[0] || '';
    const local = (LOCAL_SETTLEMENTS[jurKey] || [])
      .filter((n) => normKey(n).startsWith(nq))
      .map((n) => ({ _local: true, name: n, display_name: n + (region ? ', ' + region : ''), address: { city: n, state: region } }));
    const all = local.concat((results || []).filter(isSettlement));
    const seen = new Set();
    const out = [];
    all.forEach((r, i) => {
      const k = normKey(cityLabelFromResult(r));
      if (!k || seen.has(k)) return;
      seen.add(k);
      out.push({ r, i, pre: k.startsWith(nq) ? 0 : 1 });
    });
    out.sort((a, b) => a.pre - b.pre || a.i - b.i);
    return out.map((o) => o.r).slice(0, 8);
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
    es: [
      { id: 'startup', label: 'Empezando (1–4 personas)' },
      { id: 'micro', label: 'Equipo pequeño (5–19)' },
      { id: 'petite', label: 'En crecimiento (20–49)' },
      { id: 'moyenne', label: 'Establecida (50–99)' },
      { id: 'grande', label: '100+ personas' },
    ],
    de: [
      { id: 'startup', label: 'Am Anfang (1–4 Personen)' },
      { id: 'micro', label: 'Kleines Team (5–19)' },
      { id: 'petite', label: 'Wachsend (20–49)' },
      { id: 'moyenne', label: 'Etabliert (50–99)' },
      { id: 'grande', label: '100+ Personen' },
    ],
    pt: [
      { id: 'startup', label: 'Começando (1–4 pessoas)' },
      { id: 'micro', label: 'Equipe pequena (5–19)' },
      { id: 'petite', label: 'Em crescimento (20–49)' },
      { id: 'moyenne', label: 'Estabelecida (50–99)' },
      { id: 'grande', label: '100+ pessoas' },
    ],
  };

  function val(id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback ?? '';
    if (el.type === 'checkbox') return el.checked;
    return (el.value || '').trim() || (fallback ?? '');
  }

  /** Libellé du type dans la langue du document : label_<langue> du pack, sinon label. */
  function localTypeLabel(t, lang) {
    const l = String(lang || '').toLowerCase().split('-')[0];
    return (l && t['label_' + l]) || t.label;
  }

  function typeLabel(type, lang, jurKey) {
    const meta = getJurMeta(jurKey || resolveJurKey(''));
    const def = (meta.types || []).find(function (t) { return t.id === type; });
    if (def && def.label) {
      if (lang === 'fr' && def.ir === 'worker') return 'de travailleurs';
      if (lang === 'fr' && def.ir === 'consumer') return 'de consommateurs';
      if (lang === 'fr' && def.ir === 'multi_stakeholder' && meta.id === 'CA-QC') return 'de solidarité';
      return localTypeLabel(def, lang);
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

  /**
   * Purpose clause after "dont le but est …" — avoids broken FR like
   * "produire et de vendre de construction de voiliers".
   */
  function frPurposeClause(act) {
    act = String(act || '').trim();
    if (!act) return 'ses activités';
    if (looksLikeSentence(act)) {
      return act.charAt(0).toLowerCase() + act.slice(1);
    }
    // Noun phrases that already name the activity (construction de…, production de…)
    if (/^(construction|production|fabrication|vente|distribution|réparation|entretien|prestation|gestion|développement|création|exploitation|conception|assemblage|formation|édition)\b/i.test(act)) {
      return 'la ' + act.charAt(0).toLowerCase() + act.slice(1);
    }
    if (/^(de |d'|du |des |de la |de l'|la |le |les |l')/i.test(act)) return act;
    return 'de produire, fournir ou commercialiser ' + frObjectPhrase(act);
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

  function survivalFor() {
    var SV = (typeof window !== 'undefined' && window.MutuaSurvival) || null;
    if (!SV) return null;
    var jur = '';
    try { jur = (new URLSearchParams(location.search)).get('jur') || 'ca-qc'; } catch (e) {}
    var pct = document.getElementById('reserve-pct');
    var yrs = document.getElementById('rachat-annees');
    return SV.resolve(jur, {
      reservePct: pct ? Number(pct.value) : undefined,
      redemptionYears: yrs ? Number(yrs.value) : undefined,
    });
  }

  // Phrase saisie telle quelle (« We are lumberjack. ») : citée entre guillemets, sans point final.
  function quoteActivity(text, l) {
    const x = String(text || '').trim().replace(/[.!;:]+$/, '');
    const b = String(l || 'en').split('-')[0];
    if (b === 'fr' || b === 'ca' || b === 'ru' || b === 'el') return '« ' + x + ' »';
    if (b === 'de' || b === 'pl' || b === 'cs' || b === 'sk') return '„' + x + '“';
    if (b === 'ja' || b === 'zh') return '「' + x + '」';
    return '“' + x + '”';
  }

  function buildMission(data, lang) {
    const raw = normalizeActivityPhrase(data.domaine);
    let s = data.scianLabel;
    const sentence = looksLikeSentence(raw);
    const ir = coopTypeIr(data);
    if (lang === 'fr') {
      const act = sentence ? quoteActivity(raw, 'fr') : raw;
      const purpose = frPurposeClause(act);
      const sectorNote = s ? ' (secteur : ' + s + ')' : '';
      if (ir === 'worker' || ir === 'worker_shareholder') {
        if (sentence && !/^(de |d'|du |des |de la |de l')/i.test(act)) {
          return 'Offrir du travail digne à ses membres travailleurs. But de la coopérative : '
            + act + sectorNote + '.';
        }
        return 'Offrir du travail digne à ses membres travailleurs en exploitant une entreprise dont le but est '
          + purpose + sectorNote + '.';
      }
      if (ir === 'consumer') {
        return 'Fournir à ses membres des biens ou services de qualité liés à '
          + frObjectPhrase(act) + sectorNote + '.';
      }
      return 'Poursuivre la mission coopérative dont le but est '
        + purpose + sectorNote + ', au service des membres.';
    }
    let act = raw.replace(/^(de la |de l'|du |des |de |d')/i, '').trim();
    if (sentence) act = quoteActivity(raw, data.docLang);
    // Langue du document avec table (assets/i18n/doc/<l>.js) : mission rédigée dans cette langue.
    const DI = global.MutuaDocI18n;
    const dl = String(data.docLang || 'en');
    // Libellé de secteur SCIAN/NAICS dans la langue du document (table de documents, sinon table d'interface).
    const sec = SCIAN.find(function (x) { return x.labelEn === s || x.labelFr === s; });
    if (sec && dl !== 'en') {
      const dt = DI && DI.tables[dl] && DI.tables[dl][sec.labelEn];
      const ut = ((global.MutuaI18n || {})[dl] || {})[sec.labelEn];
      s = dt || ut || s;
    } else if (sec) s = sec.labelEn;
    const M = (en) => (DI ? DI.t(DI.tables[dl] ? dl : 'en', en, { act: act, s: s }) : en.replace('{act}', act).replace('{s}', s));
    if (ir === 'worker' || ir === 'worker_shareholder') {
      // Prefer "whose purpose is X" when X is already an activity noun phrase
      if (!sentence && /^(construction|production|manufacture|sale|distribution|repair|design|training)\b/i.test(act)) {
        return M('Provide fair work to worker-members by running an enterprise whose purpose is {act} (sector: {s}).');
      }
      return sentence
        ? M('Provide fair work to worker-members. Co-operative purpose: {act} (sector: {s}).')
        : M('Provide fair work to worker-members by producing and selling {act} (sector: {s}).');
    }
    if (ir === 'consumer') {
      return sentence
        ? M('Provide members with quality goods or services. Co-operative purpose: {act} (sector: {s}).')
        : M('Provide members with quality goods or services related to {act} (sector: {s}).');
    }
    return sentence
      ? M('Advance the co-operative mission: {act} (sector: {s}).')
      : M('Advance a co-operative mission focused on {act} (sector: {s}).');
  }

  /**
   * Document / mission language = jurisdiction official language (pack uiLang).
   * Presentation templates that only exist in fr|en fall back via presentLang().
   */
  function resolveDocLang(meta) {
    if (global.CoopTranslate && typeof global.CoopTranslate.resolveDocumentLang === 'function') {
      const fromCtl = global.CoopTranslate.resolveDocumentLang();
      if (fromCtl) return String(fromCtl).toLowerCase().split('-')[0];
    }
    const raw = String(
      (meta && (meta.uiLang || meta.lang || meta.langDefault)) || 'en'
    ).toLowerCase();
    return raw.split('-')[0] || 'en';
  }

  /** Structural templates (assembler/compiler): fr native, else English base. */
  function presentLang(docLang) {
    return String(docLang || 'en').indexOf('fr') === 0 ? 'fr' : 'en';
  }

  /** Mission générée dans une autre langue (annexes fr / en) à partir des mêmes réponses. */
  function missionIn(jurKey, l) {
    const data = collectData(jurKey);
    return buildMission(Object.assign({}, data, { docLang: l }), l);
  }

  function collectData(jurKey) {
    const meta = getJurMeta(jurKey);
    const docLang = resolveDocLang(meta);
    const lang = presentLang(docLang);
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
    const defaultDocLanguageLabel = (function () {
      const map = {
        fr: 'français', en: 'english', es: 'español', de: 'deutsch',
        pt: 'português', it: 'italiano', ar: 'العربية', zh: '中文',
        ja: '日本語', ko: '한국어', ru: 'русский',
      };
      return map[docLang] || docLang || 'english';
    })();
    const data = {
      jurKey,
      meta,
      lang,
      docLang,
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
      membresUtilisateurs: false,
      membresTravailleurs: false,
      membresSoutien: false,
      survie: survivalFor(),
      partsSociales: val('parts-sociales', '1'),
      valeurPart: val('valeur-part', '10'),
      essaiMois: val('essai-mois', ''),
      nbAdmin: val('nb-admin', '5'),
      founders: global.MutuaLegal ? MutuaLegal.parseFounders(val('fondateurs', '')) : [],
      mandatAnnees: val('mandat-annees', '3'),
      exerciceFin: val('exercice-fin', lang === 'fr' ? '31 décembre' : 'December 31'),
      langue: val('langue', defaultDocLanguageLabel),
      acceptGuide: !!document.getElementById('accept-guide')?.checked,
      conformiteLangue: document.getElementById('conformite-langue')
        ? !!document.getElementById('conformite-langue').checked
        : true,
      taillePrevue: val('taille-prevue', 'micro'),
      analyticsOptIn: !!document.getElementById('analytics-optin')?.checked,
      cic: !!document.getElementById('opt-cic')?.checked,
      collectivite: val('cic-collectivity', ''),
      sansButLucratif: !!document.getElementById('opt-non-profit')?.checked,
      optionMunicipale: !!document.getElementById('opt-municipal')?.checked,
      utilisateursProducteurs: document.getElementById('pl111-user-subgroups') && !document.getElementById('pl111-user-subgroups').hidden
        ? !!document.getElementById('sub-producers')?.checked
        : undefined,
      utilisateursConsommateurs: document.getElementById('pl111-user-subgroups') && !document.getElementById('pl111-user-subgroups').hidden
        ? !!document.getElementById('sub-consumers')?.checked
        : undefined,
      sieges: (function () {
        var box = document.getElementById('pl111-seat-alloc');
        if (!box || box.hidden) return null;
        var out = {};
        var map = [
          ['producteurs', 'seats-producers', 'seat-wrap-producers'],
          ['consommateurs', 'seats-consumers', 'seat-wrap-consumers'],
          ['travailleurs', 'seats-workers', 'seat-wrap-workers'],
          ['soutien', 'seats-support', 'seat-wrap-support'],
          ['externes', 'seats-external', 'seat-wrap-external'],
        ];
        var any = false;
        map.forEach(function (entry) {
          var wrap = document.getElementById(entry[2]);
          if (wrap && wrap.hidden) return;
          var el = document.getElementById(entry[1]);
          if (el && el.value !== '') {
            out[entry[0]] = parseInt(el.value, 10);
            any = true;
          }
        });
        return any ? out : null;
      })(),
    };
    // Member classes from type (worker co-ops = workers only; never invent multi)
    {
      const typeDef = (meta.types || []).find(function (x) { return x.id === data.coopType; });
      const ir = (typeDef && typeDef.ir) || data.coopType;
      const workerOnly = ir === 'worker' || ir === 'worker_shareholder' ||
        data.coopType === 'travail' || data.coopType === 'travailleurs_actionnaire';
      const userOnly = ir === 'consumer' || ir === 'producer' ||
        data.coopType === 'consommateurs' || data.coopType === 'producteurs';
      if (workerOnly) {
        data.membresTravailleurs = true;
        data.membresUtilisateurs = false;
        data.membresSoutien = false;
      } else if (userOnly) {
        data.membresUtilisateurs = true;
        data.membresTravailleurs = false;
        data.membresSoutien = !!document.getElementById('membres-soutien')?.checked;
      } else {
        data.membresUtilisateurs = !!document.getElementById('membres-utilisateurs')?.checked;
        data.membresTravailleurs = !!document.getElementById('membres-travailleurs')?.checked;
        data.membresSoutien = !!document.getElementById('membres-soutien')?.checked;
      }
    }
    data.mission = buildMission(data, lang);
    // Conseil plafonné à membres − 2 (ou administrateur unique) selon les minimums légaux.
    if (global.MutuaLegal) {
      const plan = MutuaLegal.boardPlan(MutuaLegal.minimumsFor(jurKey), data.founders.length, data.nbAdmin);
      data.boardMode = plan.mode;
      data.nbAdmin = String(plan.seats);
    }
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

    B('h2', { n: '1.1', title: 'Principes fondateurs (communs à toutes les coopératives Mutua)' });
    B('p', { text: 'Ces principes s’appliquent partout. Chaque territoire les exprime selon sa propre loi, sans les contredire.' });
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
    B('p', { text: 'Ce but est le cap de l’organisation. Tout le reste (statuts, règlement, pratiques) doit le servir — ici comme dans toute autre juridiction qui reprend les mêmes principes.' });

    B('h1', { n: '3.0', title: 'Statuts' });
    B('h2', { n: '3.1', title: 'Dénomination' });
    B('p', { text: 'La coopérative est constituée sous le nom de ' + nom + '.' });
    B('h2', { n: '3.2', title: 'Siège social' });
    B('p', { text: 'Le siège social est situé à ' + data.siegeVille + ', ' + data.meta.province + '.' });
    B('h2', { n: '3.3', title: 'But de la coopérative (mission)' });
    B('mission', { text: missionText });
    if ((data.jurKey === 'ca-qc' || data.jurKey === 'qc')) {
      B('p', { text: 'En droit québécois, ce but constitue l’« objet » de la coopérative au sens de la Loi sur les coopératives (C-67.2).' });
    }
    // Other jurisdictions: no invented statutory synonym (objects / objeto / …)
    B('h2', { n: '3.4', title: 'Territoire' });
    B('p', { text: 'Les opérations s’exercent principalement sur le territoire suivant : ' + data.territoire + '.' });
    B('h2', { n: '3.5', title: 'Membres' });
    B('ul', { items: members });
    if (data.coopType === 'solidarite' && (data.jurKey === 'ca-qc' || data.jurKey === 'qc')) {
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
    if (data.boardMode === 'single') B('p', { text: 'La coopérative est administrée par un administrateur unique, élu pour un mandat de ' + mandat + '.' });
    else B('p', { text: 'Le conseil compte ' + data.nbAdmin + ' administrateurs, élus pour un mandat de ' + mandat + '. Ils gèrent la coopérative dans le respect de la loi et des décisions de l’assemblée. Les administrateurs issus des membres de soutien, le cas échéant, ne forment pas plus du tiers du conseil.' });
    B('h2', { n: '3.8', title: 'Parts sociales' });
    B('p', { text: 'Chaque membre détient au minimum les parts prévues à l’article 3.6.' + (data.survie && window.MutuaSurvival ? ' ' + MutuaSurvival.redemptionSentence(data.survie, true) : ' Les modalités de paiement et de remboursement sont précisées dans le règlement interne.') });
    B('h2', { n: '3.9', title: 'Réserve générale' });
    B('p', { text: 'La coopérative constitue une réserve générale impartageable conformément à la loi, notamment :' });
    if (data.survie && window.MutuaSurvival) B('p', { text: MutuaSurvival.reserveSentence(data.survie, true) });
    B('ol', { items: [
      'au moins ' + ((data.survie && data.survie.reservePct) || 10) + ' % des trop-perçus de chaque exercice y sont affectés ;',
      'des règles additionnelles s’appliquent tant que l’avoir n’atteint pas le seuil légal ;',
      'les excédents provenant d’opérations avec des non-membres y sont versés ;',
      'la réserve n’est pas distribuable aux membres.',
    ]});
    B('h2', { n: '3.10', title: 'Ristournes' });
    B('p', { text: 'Après affectation à la réserve, les trop-perçus peuvent être attribués en ristournes aux membres utilisateurs et travailleurs, au prorata de leurs opérations avec la coopérative. Les membres de soutien n’y ont en principe pas droit.' });
    B('h2', { n: '3.11', title: 'Exercice financier' });
    B('p', { text: 'L’exercice financier se termine le ' + data.exerciceFin + '.' });
    B('h2', { n: '3.12', title: 'Liquidation' });
    B('p', { text: data.survie && window.MutuaSurvival ? MutuaSurvival.assetLockSentence(data.survie, true) : 'En cas de liquidation, après le paiement des dettes et le remboursement des parts, le solde de la réserve est dévolu selon la loi — jamais partagé entre les membres à titre personnel.' });
    B('h2', { n: '3.13', title: 'Règlement interne' });
    B('p', { text: 'L’assemblée générale adopte un règlement de régie interne pour les règles détaillées de fonctionnement.' });
    B('h2', { n: '3.14', title: 'Langue' });
    B('p', { text: (data.jurKey === 'ca-qc' || data.jurKey === 'qc')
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
      ['2 — Principes communs', 'Mission, preuves, neutralité, délibération, réserves (universel)'],
      ['3 — Statuts', 'Adaptation locale de ce manuel'],
      ['4 — Règlement interne', 'Détail de fonctionnement'],
      ['5 — Pratique', 'Mode d’emploi et usages quotidiens'],
    ]});
    B('p', { text: 'Le travail fait dans une juridiction (ex. Québec) se reproduit ailleurs en adaptant l’expression locale, jamais en contredisant la loi du lieu ni les principes communs.' });
    B('docFooter', { lines: ['FIN DU MANUEL', 'Mutua — aide au démarrage'] });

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
    B('h2', { n: '1.1', title: 'Founding principles (shared by all Mutua co-ops)' });
    B('p', { text: 'These principles apply everywhere. Each territory expresses them under its own law, without contradicting them.' });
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
    B('p', { text: 'This purpose is the organization’s north star. Everything else must serve it — here and in any other jurisdiction reusing the same principles.' });
    B('h1', { n: '3.0', title: 'Articles' });
    B('h2', { n: '3.1', title: 'Name' }); B('p', { text: 'The co-operative is named ' + nom + '.' });
    B('h2', { n: '3.2', title: 'Registered office' }); B('p', { text: 'The registered office is in ' + data.siegeVille + ', ' + data.meta.province + '.' });
    B('h2', { n: '3.3', title: 'Purpose (mission)' });
    B('mission', { text: missionText });
    if (data.jurKey === 'ca-on' || data.jurKey === 'on') {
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
    B('p', { text: data.boardMode === 'single'
      ? 'The co-operative is managed by a single administrator, elected for ' + mandat + '.'
      : 'The board has ' + data.nbAdmin + ' directors, elected for ' + mandat + '.' });
    B('h2', { n: '3.8', title: 'Shares' }); B('p', { text: 'Each member holds at least the shares in 3.6.' + (data.survie && window.MutuaSurvival ? ' ' + MutuaSurvival.redemptionSentence(data.survie, false) : ' Details go in the bylaws.') });
    B('h2', { n: '3.9', title: 'Reserve' }); B('p', { text: data.survie && window.MutuaSurvival ? MutuaSurvival.reserveSentence(data.survie, false) : 'Indivisible reserve as required by law — not distributed to members personally.' });
    B('h2', { n: '3.10', title: 'Patronage returns' }); B('p', { text: 'After the reserve, surplus may return to user and worker members. Supporting members typically have no patronage return.' });
    B('h2', { n: '3.11', title: 'Fiscal year' }); B('p', { text: 'Ends on ' + data.exerciceFin + '.' });
    B('h2', { n: '3.12', title: 'Wind-up' }); B('p', { text: data.survie && window.MutuaSurvival ? MutuaSurvival.assetLockSentence(data.survie, false) : 'Remaining reserve follows the law — not a private split among members.' });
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
      B('h1', { n: '4.0', title: 'Next step' }); B('p', { text: 'Adopt bylaws. Verification is the user’s responsibility.' });
    }
    B('h1', { n: '5.0', title: 'In short' });
    B('ol', { items: [
      'You co-own an enterprise serving the mission — not a speculative investment.',
      'One member, one vote (subject to law and bylaws).',
      'Board manages; meeting sets direction.',
      'Part of surplus stays in reserve.',
      'Big decisions take time (72 hours).',
      'Outside mission = outside mandate.',
      'Verification is the user’s responsibility.',
    ]});
    B('h1', { n: '6.0', title: 'Rule hierarchy (Mutua top-down)' });
    B('p', { text: 'Priority order — strongest first. Nothing below may contradict what is above.' });
    B('kv', { rows: [
      ['1 — Local statute', data.meta.law + ' (always first)'],
      ['2 — Shared principles', 'Mission, evidence, neutrality, deliberation, reserves (universal)'],
      ['3 — These articles', 'Local adaptation of this handbook'],
      ['4 — Bylaws', 'Operational detail'],
      ['5 — Practice', 'Field manual and day-to-day use'],
    ]});
    B('docFooter', { lines: ['END OF HANDBOOK', 'Mutua — start-up aid'] });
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
    /* grade internal — not shown in founder export text */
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
    if (!global.JSZip) {
      throw new Error(
        (document.documentElement.lang || '').indexOf('fr') === 0
          ? 'Bibliothèque d’export ODT indisponible (JSZip). Rechargez la page.'
          : 'ODT export library unavailable (JSZip). Reload the page.'
      );
    }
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

  /**
   * Apply member classes from coop type.
   * Worker co-ops (QC travail / travailleurs actionnaire): workers only —
   * no user/support categories to tick (other classes would invent a multi-stakeholder form).
   * Solidarity: free multi with at least two classes enforced at collect time.
   */
  function syncMembersToType() {
    const t = val('coop-type', '');
    const u = document.getElementById('membres-utilisateurs');
    const w = document.getElementById('membres-travailleurs');
    const s = document.getElementById('membres-soutien');
    if (!u || !w || !s) return;

    const wrapU = u.closest('label') || u.parentElement;
    const wrapW = w.closest('label') || w.parentElement;
    const wrapS = s.closest('label') || s.parentElement;

    function setCard(el, wrap, checked, locked, visible) {
      el.checked = !!checked;
      el.disabled = !!locked;
      el.setAttribute('aria-readonly', locked ? 'true' : 'false');
      if (wrap) {
        wrap.hidden = !visible;
        wrap.style.display = visible ? '' : 'none';
        wrap.classList.toggle('checkbox-card--locked', !!locked && !!visible);
      }
    }

    if (!t) {
      setCard(u, wrapU, false, false, true);
      setCard(w, wrapW, true, false, true);
      setCard(s, wrapS, false, false, true);
      return;
    }

    const jurKey = resolveJurKey('');
    const meta = getJurMeta(jurKey);
    const typeDef = (meta.types || []).find(function (x) { return x.id === t; }) || null;
    const dm = (typeDef && typeDef.defaultMembers) || null;
    const ir = (typeDef && typeDef.ir) || t;

    let wantU = false;
    let wantW = true;
    let wantS = false;
    if (dm) {
      wantU = !!dm.user;
      wantW = !!dm.worker;
      wantS = !!dm.support;
    } else if (ir === 'worker' || ir === 'worker_shareholder' || t === 'travail' || t === 'travailleurs' || t === 'travailleurs_actionnaire' || t === 'scop') {
      wantU = false; wantW = true; wantS = false;
    } else if (ir === 'consumer' || ir === 'producer' || t === 'consommateurs' || t === 'producteurs') {
      wantU = true; wantW = false; wantS = false;
    } else if (ir === 'multi_stakeholder' || t === 'solidarite' || t === 'scic') {
      wantU = true; wantW = true; wantS = false;
    } else {
      wantU = true; wantW = false; wantS = false;
    }

    // Prefer pack-provided memberMode (peer_adapt / form_options), else IR
    const mode = (typeDef && typeDef.memberMode) || '';
    const isWorkerOnly = mode === 'worker_only' || ir === 'worker' || ir === 'worker_shareholder' ||
      t === 'travail' || t === 'travailleurs_actionnaire' || t === 'worker';
    const isUserOnly = mode === 'user_only' || ir === 'consumer' || ir === 'producer' ||
      t === 'consommateurs' || t === 'producteurs' || t === 'consumer' || t === 'producer';
    const isMulti = mode === 'multi' || ir === 'multi_stakeholder' || ir === 'multi' ||
      t === 'solidarite' || t === 'multi';

    // Always set underlying checkboxes for the data model
    u.checked = wantU;
    w.checked = wantW;
    s.checked = wantS;

    // Hide raw checkbox list; use explained choice UI when present
    const cards = document.getElementById('membres-cards');
    const choiceHost = document.getElementById('membres-choices');
    const fr = resolveUiLang(meta) === 'fr';

    if (choiceHost) {
      if (cards) cards.hidden = true;
      choiceHost.hidden = false;
      choiceHost.innerHTML = '';

      function addChoice(value, label, desc, selected) {
        const id = 'membres-choice-' + value;
        const lab = document.createElement('label');
        lab.className = 'choice-card' + (selected ? ' is-selected' : '');
        lab.htmlFor = id;
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'membres-choice';
        radio.id = id;
        radio.value = value;
        radio.checked = !!selected;
        radio.required = true;
        radio.addEventListener('change', function () {
          if (!radio.checked) return;
          applyMemberChoice(value);
          choiceHost.querySelectorAll('.choice-card').forEach(function (c) {
            c.classList.toggle('is-selected', c.contains(radio));
          });
        });
        const body = document.createElement('div');
        body.className = 'choice-card__body';
        body.innerHTML = '<span class="choice-card__label"></span><p class="choice-card__desc"></p>';
        body.querySelector('.choice-card__label').textContent = label;
        body.querySelector('.choice-card__desc').textContent = desc;
        lab.appendChild(radio);
        lab.appendChild(body);
        choiceHost.appendChild(lab);
      }

      function applyMemberChoice(value) {
        if (value === 'workers') {
          u.checked = false; w.checked = true; s.checked = false;
        } else if (value === 'users') {
          u.checked = true; w.checked = false; s.checked = false;
        } else if (value === 'users_support') {
          u.checked = true; w.checked = false; s.checked = true;
        } else if (value === 'uw') {
          u.checked = true; w.checked = true; s.checked = false;
        } else if (value === 'uws') {
          u.checked = true; w.checked = true; s.checked = true;
        }
      }

      if (isWorkerOnly) {
        addChoice(
          'workers',
          fr ? 'Membres travailleurs uniquement' : 'Worker members only',
          fr
            ? 'Pour une coopérative de travail (ou de travailleurs actionnaire), les membres sont des personnes qui travaillent dans l’entreprise. Aucune autre catégorie n’est proposée ici.'
            : 'For a worker co-op, members are people who work in the enterprise. No other class is offered here.',
          true
        );
        // lock single choice
        choiceHost.querySelectorAll('input').forEach(function (r) { r.disabled = true; });
        choiceHost.querySelectorAll('.choice-card').forEach(function (c) { c.classList.add('choice-card--locked'); });
        applyMemberChoice('workers');
      } else if (isUserOnly) {
        addChoice(
          'users',
          fr ? 'Membres utilisateurs uniquement' : 'User members only',
          fr
            ? 'Les membres utilisent les biens ou services. Adapté aux coopératives de consommateurs ou de producteurs.'
            : 'Members use the goods or services. Fits consumer or producer co-ops.',
          true
        );
        addChoice(
          'users_support',
          fr ? 'Utilisateurs + membres de soutien' : 'Users + supporting members',
          fr
            ? 'Les membres de soutien appuient le projet, souvent sans ristourne.'
            : 'Supporting members back the project, often without patronage returns.',
          false
        );
        applyMemberChoice('users');
      } else if (isMulti) {
        addChoice(
          'uw',
          fr ? 'Utilisateurs et travailleurs' : 'Users and workers',
          fr
            ? 'Minimum légal typique pour une coopérative de solidarité : au moins deux catégories de membres.'
            : 'Typical minimum for a multi-stakeholder co-op: at least two member classes.',
          true
        );
        addChoice(
          'uws',
          fr ? 'Utilisateurs, travailleurs et soutien' : 'Users, workers and support',
          fr
            ? 'Trois catégories : utile si des alliés non-usagers et non-travailleurs participent à la gouvernance.'
            : 'Three classes: useful when allies who are neither users nor workers take part in governance.',
          false
        );
        applyMemberChoice('uw');
      } else {
        if (cards) cards.hidden = false;
        choiceHost.hidden = true;
        setCard(u, wrapU, wantU, false, true);
        setCard(w, wrapW, wantW, false, true);
        setCard(s, wrapS, wantS, false, true);
      }
    } else {
      // Fallback: checkbox cards
      if (isWorkerOnly) {
        setCard(w, wrapW, true, true, true);
        setCard(u, wrapU, false, true, false);
        setCard(s, wrapS, false, true, false);
      } else if (isUserOnly) {
        setCard(u, wrapU, true, true, true);
        setCard(w, wrapW, false, true, false);
        setCard(s, wrapS, false, false, true);
      } else {
        setCard(u, wrapU, wantU, false, true);
        setCard(w, wrapW, wantW, false, true);
        setCard(s, wrapS, wantS, false, true);
      }
    }

    const hint = document.getElementById('membres-hint');
    if (hint) {
      if (isWorkerOnly) {
        hint.textContent = fr
          ? 'Ce type de coopérative fixe les membres : travailleurs seulement.'
          : 'This co-op type fixes membership: workers only.';
      } else {
        hint.textContent = '';
      }
      hint.hidden = !hint.textContent;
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

  /** Mom-test: map beer/brew keywords → Food & beverage (311). */
  const SECTOR_HINTS = [
    { re: /\b(beer|brew|microbrew|craft\s*beer|cervec|cerveza|brasserie|brasseur|cervecer)/i, code: '311' },
    { re: /\b(wine|winery|cidre|cider|distill)/i, code: '311' },
    { re: /\b(farm|agricultur|élevage|ganader)/i, code: '11' },
    { re: /\b(retail|magasin|tienda|commerce)/i, code: '44' },
    { re: /\b(hotel|restaurant|café|resto)/i, code: '72' },
  ];

  function suggestSectorFromDomaine() {
    const domaineEl = document.getElementById('domaine');
    const sel = document.getElementById('secteur-scian');
    if (!domaineEl || !sel || !sel.options.length) return;
    const text = String(domaineEl.value || '');
    if (!text.trim()) return;
    // Don't override a deliberate user choice
    if (sel.dataset.userSet === '1') return;
    const hit = SECTOR_HINTS.find(function (h) { return h.re.test(text); });
    if (!hit) return;
    const opt = Array.from(sel.options).find(function (o) {
      return o.value === hit.code || String(o.value).indexOf(hit.code + '|') === 0;
    });
    if (opt) {
      sel.value = opt.value;
      sel.dataset.autoSuggested = '1';
    }
  }

  function bindSectorAutoMap() {
    const domaineEl = document.getElementById('domaine');
    const sel = document.getElementById('secteur-scian');
    if (!domaineEl || domaineEl.dataset.sectorMapBound) return;
    domaineEl.dataset.sectorMapBound = '1';
    domaineEl.addEventListener('change', suggestSectorFromDomaine);
    domaineEl.addEventListener('blur', suggestSectorFromDomaine);
    if (sel) {
      sel.addEventListener('change', function () {
        // User picked explicitly — stop auto-overwrite
        delete sel.dataset.autoSuggested;
        sel.dataset.userSet = '1';
      });
    }
  }

  function ensureSelect(id) {
    const current = document.getElementById(id);
    if (!current || current.tagName === 'SELECT') return current;
    const select = document.createElement('select');
    Array.from(current.attributes).forEach(function (attr) {
      if (attr.name !== 'list' && attr.name !== 'type') select.setAttribute(attr.name, attr.value);
    });
    select.classList.add('select');
    current.replaceWith(select);
    return select;
  }

  function fillRegionSelect(jurKey) {
    const options = regionOptions(jurKey);
    if (!options.length) return;
    const sel = ensureSelect('region-admin');
    if (!sel) return;
    sel.innerHTML = '<option value="">— Choisir une région —</option>';
    options.forEach(function (region) {
      const o = document.createElement('option');
      o.value = region.code;
      o.textContent = region.code + ' · ' + region.label;
      sel.appendChild(o);
    });
  }

  /**
   * Cartes radio ↔ liste cachée de la fiche : seules les valeurs permises par la fiche restent
   * proposées, et la carte cochée suit la valeur retenue (sinon le document prendrait une autre
   * valeur que celle affichée, ex. 5 sièges cochés mais 3 dans les statuts, ou 9 hors liste).
   */
  function syncChoiceCards(selectId, radioName) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const allowed = Array.from(sel.options).map(function (o) { return o.value; });
    const radios = Array.from(document.querySelectorAll('input[name="' + radioName + '"]'));
    radios.forEach(function (r) {
      const card = r.closest('.choice-card') || r.closest('label');
      const ok = allowed.indexOf(r.value) >= 0;
      if (card) card.hidden = !ok;
      r.disabled = !ok;
    });
    const cur = radios.find(function (r) { return r.value === sel.value; });
    if (cur && !cur.checked) cur.click();
  }

  function fillSelectFromValues(id, values, selected, keepPlaceholder) {
    const sel = document.getElementById(id);
    if (!sel || !Array.isArray(values) || !values.length) return;
    const first = sel.options[0];
    const placeholder = keepPlaceholder && first && first.value === '' ? first.textContent : null;
    sel.innerHTML = '';
    if (placeholder != null) {
      const o = document.createElement('option');
      o.value = '';
      o.textContent = placeholder;
      sel.appendChild(o);
    }
    values.forEach(function (item) {
      const value = typeof item === 'object' ? (item.value ?? item.id ?? item.code) : item;
      const label = typeof item === 'object' ? (item.label ?? String(value)) : String(item);
      const option = document.createElement('option');
      option.value = String(value);
      option.textContent = label;
      sel.appendChild(option);
    });
    if (selected != null && Array.from(sel.options).some(function (o) { return o.value === String(selected); })) {
      sel.value = String(selected);
    }
  }

  function applyPackFormOptions(jurKey, pack) {
    const options = pack.formOptions || {};
    const defaults = options.defaults || {};
    if (pack.regionMode === 'select') fillRegionSelect(jurKey);
    fillSelectFromValues('langue', options.language_options, defaults.document_language);
    // Classification locale (ex. CNAE-2025 en Espagne) quand la feuille la fournit ; aucun secteur par défaut.
    const local = options.sector_classification && Array.isArray(options.sector_classification.sections)
      ? options.sector_classification : null;
    const sectors = local
      ? local.sections.map(function (sec) {
        return { value: local.name + ' ' + sec.code + '|' + sec.label, label: sec.code + ' · ' + sec.label };
      })
      : (options.scian_sectors || []).map(function (sector) {
        return { value: sector.code + '|' + sector.label, label: sector.label };
      });
    fillSelectFromValues('secteur-scian', sectors, null, true);
    const sectorSel = document.getElementById('secteur-scian');
    if (sectorSel) {
      sectorSel.value = '';
      if (local) sectorSel.dataset.classification = local.name;
    }
    fillSelectFromValues('taille-prevue', options.size_bands_statcan_inspired, 'micro');
    fillSelectFromValues('nb-admin', options.board_size_suggestions, defaults.board_size);
    // Garde-fou Mutua : mandat de 2 ans par défaut quand la loi le permet.
    const terms = (options.term_length_suggestions || []).map(String);
    const term = (!terms.length || terms.indexOf('2') >= 0) ? 2 : defaults.term_years;
    fillSelectFromValues('mandat-annees', options.term_length_suggestions, term);
    const termRadio = document.getElementById('mandat-' + term);
    if (termRadio) termRadio.click();
    syncChoiceCards('nb-admin', 'nb-admin-choice');
    syncChoiceCards('mandat-annees', 'mandat-choice');
    fillSelectFromValues('exercice-fin', options.fiscal_year_end_suggestions, defaults.fiscal_year_end);
    const share = document.getElementById('valeur-part');
    if (share && defaults.share_value != null) share.value = String(defaults.share_value);
  }

  function wrapWizardShell() {
    const main = document.querySelector('.wizard-mode .app-main');
    if (!main || main.querySelector('.wizard-shell')) return;
    const shell = document.createElement('div');
    shell.className = 'wizard-shell';
    while (main.firstChild) shell.appendChild(main.firstChild);
    main.appendChild(shell);
  }

  // Index local des villes (GeoNames, CC BY 4.0) : capitale puis plus grandes villes.
  let CITY_INDEX = null;
  function loadCityIndex() {
    if (!CITY_INDEX) {
      CITY_INDEX = fetch(new URL('assets/jurisdictions/cities.json', document.baseURI || location.href).href)
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({}));
    }
    return CITY_INDEX;
  }
  function uiLangNow(jurKey) {
    return (document.documentElement.lang || getJurMeta(jurKey).uiLang || 'en').split('-')[0];
  }
  function countryName(cc, lang) {
    try { return new Intl.DisplayNames([lang, 'en'], { type: 'region' }).of(cc) || cc; } catch (_) { return cc; }
  }
  /** Début de mot : « mont » trouve « Montréal » et « Saint-Mont », pas « Lamont ». */
  function cityStartsWith(name, q) {
    const n = normKey(name), k = normKey(q);
    if (!k) return true;
    return n.indexOf(k) === 0 || n.split(/[\s\-'’.]+/).some((w) => w.indexOf(k) === 0);
  }
  function localCities(idx, jurKey, q, max) {
    const list = (idx && idx[jurKey]) || [];
    const cc = (idx && idx._cc && idx._cc[jurKey]) || '';
    const lang = uiLangNow(jurKey);
    const country = cc ? countryName(cc, lang) : '';
    return list.filter((c) => cityStartsWith(c[0], q)).slice(0, max || 8).map((c) => ({
      city: c[0],
      regionName: c[1] || '',
      meta: [c[1], country].filter(Boolean).join(', '),
      capital: c[2] === 1,
    }));
  }
  if (typeof module !== 'undefined' && module.exports) module.exports.__cityHelpers = { cityStartsWith: cityStartsWith };
  global.MutuaCityIndex = { load: loadCityIndex, local: localCities, startsWith: cityStartsWith };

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
    if (false) {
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

    function pickLocal(item) {
      cityInput.value = item.city;
      const region = matchRegionFromText(item.regionName, jurKey);
      const regionEl = document.getElementById('region-admin');
      if (region) setRegionField(region);
      else if (regionEl && regionEl.tagName !== 'SELECT' && !(regionEl.value || '').trim() && item.regionName) regionEl.value = item.regionName;
      hideList();
      cityInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function renderLocal(items, keep) {
      if (!keep) list.innerHTML = '';
      items.forEach((it) => {
        const li = document.createElement('li');
        li.className = 'city-suggestions__local';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'option');
        const cityEl = document.createElement('span');
        cityEl.className = 'city-suggestions__name';
        cityEl.dir = 'auto';
        cityEl.textContent = it.city;
        const metaEl = document.createElement('span');
        metaEl.className = 'city-suggestions__meta';
        metaEl.dir = 'auto';
        metaEl.textContent = it.meta;
        btn.appendChild(cityEl);
        btn.appendChild(metaEl);
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('click', () => pickLocal(it));
        li.appendChild(btn);
        list.appendChild(li);
      });
      list.hidden = !list.children.length;
    }

    async function showDefaults() {
      const idx = await loadCityIndex();
      if (document.activeElement !== cityInput) return;
      const q = cityInput.value.trim();
      const items = localCities(idx, jurKey, q, 8);
      if (items.length) renderLocal(items);
      else if (!q) hideList();
    }

    cityInput.addEventListener('focus', () => { if (!cityInput.value.trim()) showDefaults(); });

    function showResults(results, localItems) {
      lastResults = results || [];
      list.innerHTML = '';
      const seen = {};
      if (localItems && localItems.length) {
        renderLocal(localItems, true);
        localItems.forEach((it) => { seen[normKey(it.city)] = 1; });
        lastResults = lastResults.filter((r) => !seen[normKey(cityLabelFromResult(r))]);
      }
      if (!lastResults.length) {
        if (!list.children.length) hideList();
        return;
      }
      lastResults.forEach((r, i) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'option');
        const city = cityLabelFromResult(r);
        // External geo data: build text nodes, never markup.
        const cityEl = document.createElement('span');
        cityEl.className = 'city-suggestions__name';
        cityEl.textContent = city;
        const metaEl = document.createElement('span');
        metaEl.className = 'city-suggestions__meta';
        // Région seule (sans répéter le nom de la ville).
        const ad = r.address || {};
        const parts = String(r.display_name || '').split(',').map((x) => x.trim()).filter(Boolean);
        const regionTxt = ad.state || ad.province || ad.region || ad.state_district || (parts.length > 2 ? parts[parts.length - 2] : '');
        const countryTxt = ad.country || (parts.length > 1 ? parts[parts.length - 1] : '');
        metaEl.textContent = [regionTxt, countryTxt].filter((x, k, arr) => x && arr.indexOf(x) === k && normKey(x) !== normKey(city)).join(', ');
        cityEl.dir = 'auto';
        metaEl.dir = 'auto';
        btn.appendChild(cityEl);
        btn.appendChild(metaEl);
        btn.addEventListener('click', () => {
          cityInput.value = city;
          const region = resolveRegionFromResult(r, jurKey);
          if (region) setRegionField(region);
          hideList();
          if (window.MutuaUI && region) {
            MutuaUI.toast(
              getJurMeta(jurKey).langDefault === 'fr'
                ? 'Ville et région mises à jour.'
                : 'City and region updated.',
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

    // Une réponse tardive du géocodeur ne rouvre jamais la liste une fois le champ quitté :
    // sinon elle recouvre les champs suivants (type de coop, région) et intercepte les clics.
    function stillTyping(q) {
      return document.activeElement === cityInput && cityInput.value.trim() === q;
    }

    async function search(q) {
      const idx = await loadCityIndex();
      const local = localCities(idx, jurKey, q, 8);
      if (!q || q.length < 2) {
        if (document.activeElement === cityInput && local.length) renderLocal(local);
        else hideList();
        return;
      }
      if (stillTyping(q)) renderLocal(local);
      try {
        const results = await nominatimSearch(q + ', ' + (getJurMeta(jurKey).province || ''), jurKey);
        if (!stillTyping(q)) return;
        showResults(rankCityResults(results, q, jurKey), localCities(idx, jurKey, q, 8));
      } catch (_) {
        if (stillTyping(q)) showResults(rankCityResults([], q, jurKey), local);
        else hideList();
      }
    }

    cityInput.addEventListener('input', () => {
      clearTimeout(timer);
      const q = cityInput.value.trim();
      if (CITY_INDEX) CITY_INDEX.then((idx) => { if (stillTyping(q)) { const l = localCities(idx, jurKey, q, 8); if (l.length) renderLocal(l); else if (!q) hideList(); } });
      timer = setTimeout(() => search(q), 380);
    });

    cityInput.addEventListener('blur', () => {
      clearTimeout(timer);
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
            // Réponse tardive : ne pas écraser ce que la personne a saisi entre-temps.
            const found = await applyPlaceFromQuery(q + ', ' + (getJurMeta(jurKey).province || ''), jurKey, { apply: false });
            if (found && found.region && regionEl && !(regionEl.value || '').trim() && cityInput.value.trim() === q) setRegionField(found.region);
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
    return fallback || 'ca-qc';
  }

  async function bootGenerator(jurKey) {
    jurKey = resolveJurKey(jurKey);
    await loadAllRuntimePacks();
    const packResult = await loadJurisdictionPack(jurKey);
    renderPackLoadResult(packResult, jurKey);
    if (packResult.status !== 'ready') return packResult;
    const pack = packResult.pack;
    const meta = getJurMeta(jurKey);

    // Territory language = pack uiLang (es for AR, fr for QC, en for NSW, …).
    // Platform base English lives in the HTML shell; CoopTranslate modes:
    //   territory | platform (EN original) | user-chosen ecosystem MT.
    const uiLang = resolveUiLang(meta);
    const docLang = resolveDocLang(meta);
    document.documentElement.lang = uiLang;
    document.documentElement.dataset.territoryLang = uiLang;
    document.documentElement.dataset.docLang = docLang;
    if (global.CoopTranslate) {
      if (typeof global.CoopTranslate.setTerritoryLanguage === 'function') {
        global.CoopTranslate.setTerritoryLanguage(uiLang, meta.name || jurKey);
      } else if (typeof global.CoopTranslate.setSourceLanguage === 'function') {
        global.CoopTranslate.setSourceLanguage(uiLang, meta.name || jurKey);
      }
    }

    const oldBanner = document.getElementById('jur-status-banner');
    if (oldBanner) oldBanner.remove();

    wrapWizardShell();
    // SCE : le siège (art. 8) doit exister dès que la page est « pack-ready »,
    // sinon l'étape 1 peut être validée sans lui. Même tâche JS, sans attente asynchrone
    // depuis pack-ready. Après wrapWizardShell : la reprise du brouillon ne doit pas
    // écraser le siège demandé par ?seat=.
    if (global.MutuaSceSeat && typeof global.MutuaSceSeat.mount === 'function') global.MutuaSceSeat.mount();

    // Chrome: strings, flags, local examples (never foreign place names).
    // Apply AFTER wrap so the identity block is pinned at the top of .wizard-shell.
    if (global.MutuaJurUI && MutuaJurUI.apply) {
      MutuaJurUI.apply(jurKey, meta);
    } else {
      const brandSpan = document.getElementById('jur-badge') || document.querySelector('.topnav__brand .brand-text span');
      if (brandSpan) brandSpan.textContent = (meta.name || meta.id || jurKey);
    }

    // Source-owned form options win over shared presentation defaults.
    fillScianSelect('secteur-scian', uiLang === 'fr' ? 'fr' : 'en');
    applyPackFormOptions(jurKey, pack);
    bindSectorAutoMap();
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
    showGradeBanner(jurKey, pack);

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
              ? (uiLang === 'fr' ? 'Ville et région mises à jour.' : uiLang === 'es' ? 'Ciudad y región actualizadas.' : 'City and region updated.')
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
    return packResult;
  }

  global.MutuaGen = {
    JUR,
    SCIAN,
    SIZE,
    GENERIC_TYPES_EN,
    buildMission,
    normalizeActivityPhrase,
    collectData,
    missionIn,
    buildBible,
    generateOdt,
    downloadHandbook,
    bootGenerator,
    resolveJurKey,
    loadAllRuntimePacks,
    loadRegistry,
    loadJurisdictionPack,
    renderPackLoadResult,
    gradeMessage,
    mergeRuntimePack,
    getJurMeta,
    fillCoopTypeSelect,
    syncMembersToType,
    recordInsight,
    nominatimSearch,
    applyPlaceFromQuery,
    applyPackFormOptions,
    resolveDocLang,
    presentLang,
  };
})(typeof window !== 'undefined' ? window : globalThis);

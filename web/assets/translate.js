/**
 * Mutua — ecosystem language control (rewritten)
 *
 * Three layers:
 *   1. platform  — Original platform English (no machine translation)
 *   2. territory — Full jurisdiction language (pack uiLang): UI + document intent
 *   3. <code>    — Optional: view the whole ecosystem in a chosen language (MT)
 *
 * Machine translation is for reading the ecosystem, never a certified legal
 * translation of statutes or handbooks. Legal filings use the jurisdiction’s
 * official language (territory mode).
 *
 * Transport (no Google Website Translator widget):
 *   1. Google gtx (translate.googleapis.com, no API key)
 *   2. MyMemory (fallback)
 *
 * This file is Mutua-only.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'mutua-i18n-mode';
  const CACHE_KEY = 'mutua-i18n-cache-v4';
  const CACHE_MAX = 900;
  /** Default display mode when the user has no preference */
  const DEFAULT_MODE = 'territory';
  const PLATFORM_MODE = 'platform';
  const TERRITORY_MODE = 'territory';
  const CONCURRENCY = 5;
  const MAX_CHUNK = 450;

  /** Jurisdiction pack language (set by Studio after pack load). */
  let territoryLang = 'en';
  let territoryName = '';

  const MODES = {
    territory: {
      id: TERRITORY_MODE,
      label: 'Territory language',
      short: 'Territory',
      title: 'Jurisdiction language — full UI and document language',
      hint: 'Official language of this place',
      group: 'core',
    },
    platform: {
      id: PLATFORM_MODE,
      label: 'Original (English)',
      short: 'EN · original',
      title: 'Platform base English — no machine translation',
      hint: 'Platform base · no MT',
      group: 'core',
    },
    fr: {
      id: 'fr',
      label: 'Français',
      short: 'FR',
      title: 'Ecosystem interface in French',
      hint: 'Ecosystem view',
      goog: 'fr',
      group: 'core',
    },
    en: {
      id: 'en',
      label: 'English',
      short: 'EN',
      title: 'Ecosystem interface in English (machine translation if needed)',
      hint: 'Ecosystem view',
      goog: 'en',
      group: 'core',
    },
    es: { id: 'es', label: 'Español', short: 'ES', title: 'Interfaz en español', hint: 'Ecosystem', goog: 'es', group: 'americas' },
    pt: { id: 'pt', label: 'Português', short: 'PT', title: 'Interface em português', hint: 'Ecosystem', goog: 'pt', group: 'americas' },
    ht: { id: 'ht', label: 'Kreyòl', short: 'HT', title: 'Entèfas an kreyòl', hint: 'Ecosystem', goog: 'ht', group: 'americas' },
    zh: { id: 'zh', label: '中文', short: '中文', title: '中文界面', hint: '简体', goog: 'zh-CN', group: 'asia' },
    'zh-tw': { id: 'zh-tw', label: '繁體中文', short: '繁中', title: '繁體中文介面', hint: '繁體', goog: 'zh-TW', group: 'asia' },
    hi: { id: 'hi', label: 'हिन्दी', short: 'HI', title: 'हिन्दी इंटरफ़ेस', hint: 'Hindi', goog: 'hi', group: 'asia' },
    pa: { id: 'pa', label: 'ਪੰਜਾਬੀ', short: 'PA', title: 'ਪੰਜਾਬੀ ਇੰਟਰਫੇਸ', hint: 'Punjabi', goog: 'pa', group: 'asia' },
    ur: { id: 'ur', label: 'اردو', short: 'UR', title: 'اردو انٹرفیس', hint: 'Urdu', goog: 'ur', group: 'asia' },
    bn: { id: 'bn', label: 'বাংলা', short: 'BN', title: 'বাংলা ইন্টারফেস', hint: 'Bengali', goog: 'bn', group: 'asia' },
    ta: { id: 'ta', label: 'தமிழ்', short: 'TA', title: 'தமிழ் இடைமுகம்', hint: 'Tamil', goog: 'ta', group: 'asia' },
    te: { id: 'te', label: 'తెలుగు', short: 'TE', title: 'తెలుగు ఇంటర్‌ఫేస్', hint: 'Telugu', goog: 'te', group: 'asia' },
    mr: { id: 'mr', label: 'मराठी', short: 'MR', title: 'मराठी इंटरफेस', hint: 'Marathi', goog: 'mr', group: 'asia' },
    gu: { id: 'gu', label: 'ગુજરાતી', short: 'GU', title: 'ગુજરાતી ઇન્ટરફેસ', hint: 'Gujarati', goog: 'gu', group: 'asia' },
    kn: { id: 'kn', label: 'ಕನ್ನಡ', short: 'KN', title: 'ಕನ್ನಡ ಇಂಟರ್ಫೇಸ್', hint: 'Kannada', goog: 'kn', group: 'asia' },
    ml: { id: 'ml', label: 'മലയാളം', short: 'ML', title: 'മലയാളം ഇന്റർഫേസ്', hint: 'Malayalam', goog: 'ml', group: 'asia' },
    vi: { id: 'vi', label: 'Tiếng Việt', short: 'VI', title: 'Giao diện tiếng Việt', hint: 'Vietnamese', goog: 'vi', group: 'asia' },
    tl: { id: 'tl', label: 'Tagalog', short: 'TL', title: 'Interface sa Tagalog', hint: 'Tagalog', goog: 'tl', group: 'asia' },
    ko: { id: 'ko', label: '한국어', short: 'KO', title: '한국어 인터페이스', hint: 'Korean', goog: 'ko', group: 'asia' },
    ja: { id: 'ja', label: '日本語', short: 'JA', title: '日本語インターフェース', hint: 'Japanese', goog: 'ja', group: 'asia' },
    th: { id: 'th', label: 'ไทย', short: 'TH', title: 'อินเทอร์เฟซภาษาไทย', hint: 'Thai', goog: 'th', group: 'asia' },
    id: { id: 'id', label: 'Bahasa Indonesia', short: 'ID', title: 'Antarmuka bahasa Indonesia', hint: 'Indonesian', goog: 'id', group: 'asia' },
    ms: { id: 'ms', label: 'Bahasa Melayu', short: 'MS', title: 'Antara muka Bahasa Melayu', hint: 'Malay', goog: 'ms', group: 'asia' },
    ar: { id: 'ar', label: 'العربية', short: 'AR', title: 'واجهة عربية', hint: 'Arabic', goog: 'ar', group: 'mena' },
    fa: { id: 'fa', label: 'فارسی', short: 'FA', title: 'رابط فارسی', hint: 'Persian', goog: 'fa', group: 'mena' },
    tr: { id: 'tr', label: 'Türkçe', short: 'TR', title: 'Türkçe arayüz', hint: 'Turkish', goog: 'tr', group: 'mena' },
    he: { id: 'he', label: 'עברית', short: 'HE', title: 'ממשק בעברית', hint: 'Hebrew', goog: 'iw', group: 'mena' },
    yo: { id: 'yo', label: 'Yorùbá', short: 'YO', title: 'Interface Yorùbá', hint: 'Yoruba', goog: 'yo', group: 'africa' },
    ig: { id: 'ig', label: 'Igbo', short: 'IG', title: 'Interface Igbo', hint: 'Igbo', goog: 'ig', group: 'africa' },
    ha: { id: 'ha', label: 'Hausa', short: 'HA', title: 'Interface Hausa', hint: 'Hausa', goog: 'ha', group: 'africa' },
    sw: { id: 'sw', label: 'Kiswahili', short: 'SW', title: 'Kiolesura cha Kiswahili', hint: 'Swahili', goog: 'sw', group: 'africa' },
    am: { id: 'am', label: 'አማርኛ', short: 'AM', title: 'የአማርኛ በይነገጽ', hint: 'Amharic', goog: 'am', group: 'africa' },
    de: { id: 'de', label: 'Deutsch', short: 'DE', title: 'Oberfläche auf Deutsch', hint: 'German', goog: 'de', group: 'europe' },
    it: { id: 'it', label: 'Italiano', short: 'IT', title: 'Interfaccia in italiano', hint: 'Italian', goog: 'it', group: 'europe' },
    ru: { id: 'ru', label: 'Русский', short: 'RU', title: 'Интерфейс на русском', hint: 'Russian', goog: 'ru', group: 'europe' },
    uk: { id: 'uk', label: 'Українська', short: 'UK', title: 'Інтерфейс українською', hint: 'Ukrainian', goog: 'uk', group: 'europe' },
    pl: { id: 'pl', label: 'Polski', short: 'PL', title: 'Interfejs po polsku', hint: 'Polish', goog: 'pl', group: 'europe' },
    ro: { id: 'ro', label: 'Română', short: 'RO', title: 'Interfață în română', hint: 'Romanian', goog: 'ro', group: 'europe' },
    nl: { id: 'nl', label: 'Nederlands', short: 'NL', title: 'Interface in het Nederlands', hint: 'Dutch', goog: 'nl', group: 'europe' },
    el: { id: 'el', label: 'Ελληνικά', short: 'EL', title: 'Διεπαφή στα ελληνικά', hint: 'Greek', goog: 'el', group: 'europe' },
    sv: { id: 'sv', label: 'Svenska', short: 'SV', title: 'Gränssnitt på svenska', hint: 'Swedish', goog: 'sv', group: 'europe' },
    iu: {
      id: 'iu',
      label: 'ᐃᓄᒃᑎᑐᑦ',
      short: 'IU',
      title: 'Inuktitut (syllabics) — Inuit Nunangat',
      hint: 'Indigenous · Arctic',
      goog: 'iu',
      group: 'indigenous',
    },
    'iu-latn': {
      id: 'iu-latn',
      label: 'Inuktut',
      short: 'IU',
      title: 'Inuktut (Latin script) — Inuit Nunangat',
      hint: 'Indigenous · Latin',
      goog: 'iu-Latn',
      group: 'indigenous',
    },
    mi: {
      id: 'mi',
      label: 'Te reo Māori',
      short: 'MI',
      title: 'Te reo Māori — Aotearoa New Zealand',
      hint: 'Indigenous · Aotearoa',
      goog: 'mi',
      group: 'indigenous',
    },
    haw: {
      id: 'haw',
      label: 'ʻŌlelo Hawaiʻi',
      short: 'HAW',
      title: 'Hawaiian — Hawaiʻi',
      hint: 'Indigenous · Hawaiʻi',
      goog: 'haw',
      group: 'indigenous',
    },
    sm: {
      id: 'sm',
      label: 'Gagana Samoa',
      short: 'SM',
      title: 'Samoan — Sāmoa / diaspora',
      hint: 'Indigenous · Oceania',
      goog: 'sm',
      group: 'indigenous',
    },
    qu: {
      id: 'qu',
      label: 'Runa Simi',
      short: 'QU',
      title: 'Quechua — Andes',
      hint: 'Indigenous · Andes',
      goog: 'qu',
      group: 'indigenous',
    },
    gn: {
      id: 'gn',
      label: 'Avañeʼẽ',
      short: 'GN',
      title: 'Guaraní — Paraguay / Southern Cone',
      hint: 'Indigenous · South America',
      goog: 'gn',
      group: 'indigenous',
    },
    ay: {
      id: 'ay',
      label: 'Aymar aru',
      short: 'AY',
      title: 'Aymara — Andes',
      hint: 'Indigenous · Andes',
      goog: 'ay',
      group: 'indigenous',
    },
    chr: {
      id: 'chr',
      label: 'ᏣᎳᎩ',
      short: 'CHR',
      title: 'Cherokee — North America',
      hint: 'Indigenous · North America',
      goog: 'chr',
      group: 'indigenous',
    },
  };

  const MENU_ORDER = [
    TERRITORY_MODE, PLATFORM_MODE, 'fr', 'en',
    'iu', 'iu-latn', 'mi', 'haw', 'sm', 'qu', 'gn', 'ay', 'chr',
    'es', 'pt', 'ht',
    'zh', 'zh-tw', 'hi', 'pa', 'ur', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml',
    'vi', 'tl', 'ko', 'ja', 'th', 'id', 'ms',
    'ar', 'fa', 'tr', 'he',
    'yo', 'ig', 'ha', 'sw', 'am',
    'de', 'it', 'ru', 'uk', 'pl', 'ro', 'nl', 'el', 'sv',
  ];

  const GROUP_LABELS = {
    indigenous: 'Indigenous languages (world)',
    americas: 'Americas',
    asia: 'Asia-Pacific',
    mena: 'Middle East & North Africa',
    africa: 'Africa',
    europe: 'Europe',
  };

  const LANG_NAMES = {
    fr: 'Français', en: 'English', es: 'Español', pt: 'Português',
    de: 'Deutsch', it: 'Italiano', ja: '日本語', zh: '中文', ko: '한국어',
    ar: 'العربية', ru: 'Русский', tr: 'Türkçe', id: 'Bahasa Indonesia',
    fi: 'Suomi', nl: 'Nederlands', pl: 'Polski', sv: 'Svenska',
    hi: 'हिन्दी', bn: 'বাংলা', vi: 'Tiếng Việt', th: 'ไทย', uk: 'Українська',
  };

  /** Languages with first-class native chrome in MutuaJurUI (no MT needed for chrome). */
  const NATIVE_UI_LANGS = new Set(['en', 'fr', 'es', 'de', 'pt']);

  const SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION',
    'CODE', 'PRE', 'KBD', 'SAMP', 'SVG', 'PATH', 'MATH', 'IFRAME',
  ]);

  const originalByNode = new WeakMap();
  let translationCache = {};
  let activeMode = DEFAULT_MODE;
  let translating = false;
  let mutateTimer = 0;
  let mutateObserver = null;
  let menuPositionBound = false;

  // ── Storage / migration ──────────────────────────────────────────────

  function migrateLegacyPrefs() {
    try {
      if (localStorage.getItem(STORAGE_KEY) === null) {
        const legacy = localStorage.getItem('mutua-translate-mode');
        if (legacy !== null) localStorage.setItem(STORAGE_KEY, legacy);
      }
      const raw = (localStorage.getItem(STORAGE_KEY) || '').toLowerCase().trim();
      // Pre-rewrite: "original" meant "no MT / source language" → territory
      if (raw === 'original') {
        localStorage.setItem(STORAGE_KEY, TERRITORY_MODE);
      }
    } catch (_) { /* private mode */ }
  }

  function hasUserPreference() {
    try {
      migrateLegacyPrefs();
      return localStorage.getItem(STORAGE_KEY) !== null;
    } catch (_) {
      return false;
    }
  }

  function isValidLangCode(code) {
    return /^[a-z]{2,3}(-[a-z0-9]+)?$/i.test(String(code || ''));
  }

  function langBase(code) {
    return String(code || 'en').toLowerCase().split('-')[0];
  }

  function normalizeBrowserLang(tag) {
    const raw = String(tag || '').trim().toLowerCase();
    if (!raw) return '';
    if (raw === 'zh-tw' || raw === 'zh-hk' || raw === 'zh-hant' || raw.startsWith('zh-hant')) return 'zh-tw';
    if (raw.startsWith('zh')) return 'zh';
    if (raw === 'fil' || raw === 'fil-ph') return 'tl';
    if (raw === 'iw') return 'he';
    return raw.split('-')[0] || '';
  }

  function googCodeForMode(mode) {
    if (!mode || mode === PLATFORM_MODE || mode === TERRITORY_MODE) return null;
    if (MODES[mode] && MODES[mode].unavailable) return null;
    if (MODES[mode] && MODES[mode].goog) return MODES[mode].goog;
    if (mode === 'zh') return 'zh-CN';
    if (mode === 'zh-tw') return 'zh-TW';
    if (mode === 'he') return 'iw';
    if (mode === 'iu-latn') return 'iu-Latn';
    if (mode === 'fil') return 'tl';
    if (isValidLangCode(mode)) return mode;
    return null;
  }

  function gtxLang(code) {
    const map = {
      zh: 'zh-CN',
      'zh-tw': 'zh-TW',
      he: 'iw',
      'iu-latn': 'iu-Latn',
      fil: 'tl',
    };
    return map[code] || code;
  }

  function detectBrowserAutoMode() {
    // Prefer territory when a pack is bound; otherwise stay on platform English
    if (territoryLang && territoryLang !== 'en') return TERRITORY_MODE;
    return PLATFORM_MODE;
  }

  function normalizeStoredMode(raw) {
    const m = String(raw || '').toLowerCase().trim();
    if (m === 'original') return TERRITORY_MODE;
    if (m === PLATFORM_MODE || m === TERRITORY_MODE) return m;
    if (m === 'fr' || m === 'en') return m;
    if (m === 'iu-latn' || m === 'zh-tw') return m;
    if (MODES[m] && !MODES[m].unavailable) return m;
    if (m === 'fil') return 'tl';
    if (m === 'iw') return 'he';
    if (isValidLangCode(m)) return m;
    return DEFAULT_MODE;
  }

  function getMode() {
    if (hasUserPreference()) {
      try {
        return normalizeStoredMode(localStorage.getItem(STORAGE_KEY));
      } catch (_) { /* fall through */ }
    }
    return detectBrowserAutoMode();
  }

  function setMode(mode) {
    if (MODES[mode] && MODES[mode].unavailable) return getMode();
    mode = normalizeStoredMode(mode);
    if (mode !== PLATFORM_MODE && mode !== TERRITORY_MODE
      && !MODES[mode] && !isValidLangCode(mode) && mode !== 'iu-latn') {
      mode = DEFAULT_MODE;
    }
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch (_) { /* private mode */ }
    return mode;
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) translationCache = JSON.parse(raw) || {};
    } catch (_) {
      translationCache = {};
    }
  }

  function saveCache() {
    try {
      const keys = Object.keys(translationCache);
      if (keys.length > CACHE_MAX) {
        const trimmed = {};
        keys.slice(-CACHE_MAX).forEach(function (k) {
          trimmed[k] = translationCache[k];
        });
        translationCache = trimmed;
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(translationCache));
    } catch (_) { /* quota */ }
  }

  function cacheKey(text, tl) {
    return tl + '::' + text;
  }

  // ── Notify ───────────────────────────────────────────────────────────

  function notify(msg) {
    const el = document.getElementById('toast');
    if (el) {
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(el._coopTranslateT);
      el._coopTranslateT = setTimeout(function () {
        el.classList.add('hidden');
      }, 4200);
      return;
    }
    if (globalThis.MutuaUI && typeof MutuaUI.toast === 'function') {
      MutuaUI.toast(msg, 'info', 4000);
      return;
    }
    console.info('[Mutua i18n]', msg);
  }

  function labelForMode(mode) {
    if (mode === TERRITORY_MODE) {
      const code = langBase(territoryLang) || 'en';
      const name = LANG_NAMES[code] || code.toUpperCase();
      const place = territoryName ? ' · ' + territoryName : '';
      return {
        id: TERRITORY_MODE,
        label: name + place,
        short: name,
        title: 'Territory language' + (territoryName ? ' — ' + territoryName : '') + ' (UI + document)',
        hint: MODES.territory.hint,
      };
    }
    if (MODES[mode]) return MODES[mode];
    if (mode && mode !== PLATFORM_MODE && mode !== TERRITORY_MODE) {
      return {
        id: mode,
        label: mode.toUpperCase(),
        short: mode.toUpperCase(),
        title: 'Translate ecosystem to ' + mode,
        hint: 'Ecosystem',
        goog: googCodeForMode(mode),
      };
    }
    return MODES.platform;
  }

  // ── Machine translation ──────────────────────────────────────────────

  function cleanTranslation(str) {
    return String(str || '')
      .replace(/\u200b/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function reapplyEdgeWhitespace(original, translated) {
    const mLead = String(original || '').match(/^\s*/);
    const mTrail = String(original || '').match(/\s*$/);
    const lead = mLead ? mLead[0] : '';
    const trail = mTrail ? mTrail[0] : '';
    return lead + String(translated || '').replace(/^\s+|\s+$/g, '') + trail;
  }

  function splitLong(text, max) {
    if (text.length <= max) return [text];
    const parts = [];
    let rest = text;
    while (rest.length > max) {
      let cut = rest.lastIndexOf('. ', max);
      if (cut < max * 0.4) cut = rest.lastIndexOf(' ', max);
      if (cut < max * 0.3) cut = max;
      parts.push(rest.slice(0, cut + 1));
      rest = rest.slice(cut + 1);
    }
    if (rest) parts.push(rest);
    return parts;
  }

  async function translateViaGtx(core, tl) {
    const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl='
      + encodeURIComponent(tl) + '&dt=t&q=' + encodeURIComponent(core);
    const res = await fetch(url);
    if (!res.ok) throw new Error('gtx ' + res.status);
    const data = await res.json();
    const chunks = (data && data[0]) || [];
    return cleanTranslation(chunks.map(function (c) { return c[0] || ''; }).join(''));
  }

  async function translateViaMyMemory(core, tl) {
    const url = 'https://api.mymemory.translated.net/get?q='
      + encodeURIComponent(core.slice(0, 450))
      + '&langpair=autodetect|' + encodeURIComponent(tl);
    const res = await fetch(url);
    if (!res.ok) throw new Error('mymemory ' + res.status);
    const data = await res.json();
    const t = data && data.responseData && data.responseData.translatedText;
    if (!t) throw new Error('mymemory empty');
    return cleanTranslation(t);
  }

  async function translateText(text, targetLang) {
    const original = String(text || '');
    if (!original.trim()) return original;
    const core = original.replace(/^\s+|\s+$/g, '');
    const tl = gtxLang(targetLang);
    const key = cacheKey(core, tl);
    const finish = function (translatedCore) {
      return reapplyEdgeWhitespace(original, translatedCore);
    };

    if (translationCache[key]) return finish(translationCache[key]);

    if (core.length > MAX_CHUNK) {
      const parts = splitLong(core, MAX_CHUNK);
      const out = [];
      for (let i = 0; i < parts.length; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        out.push(await translateText(parts[i], targetLang));
      }
      const joined = cleanTranslation(out.join(' '));
      translationCache[key] = joined;
      return finish(joined);
    }

    try {
      const t = await translateViaGtx(core, tl);
      if (t) {
        translationCache[key] = t;
        return finish(t);
      }
    } catch (_) { /* try fallback */ }

    try {
      const t = await translateViaMyMemory(core, tl);
      if (t) {
        translationCache[key] = t;
        return finish(t);
      }
    } catch (_) { /* give up */ }

    return original;
  }

  // ── DOM walk ─────────────────────────────────────────────────────────

  function shouldSkipElement(el) {
    if (!el || el.nodeType !== 1) return true;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.translate === false) return true;
    if (el.classList && el.classList.contains('notranslate')) return true;
    if (el.getAttribute && el.getAttribute('translate') === 'no') return true;
    if (el.closest && el.closest('.notranslate, [translate="no"], .translate-control, .sr-only, .jur-identity, .jur-badge-rich')) {
      return true;
    }
    return false;
  }

  function collectTextNodes(root) {
    if (!root) return [];
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        const val = node.nodeValue;
        if (!val || !val.trim()) return NodeFilter.FILTER_REJECT;
        if (!/[\p{L}]/u.test(val)) return NodeFilter.FILTER_REJECT;
        let p = node.parentElement;
        while (p) {
          if (shouldSkipElement(p)) return NodeFilter.FILTER_REJECT;
          p = p.parentElement;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    return nodes;
  }

  function rememberOriginal(node) {
    if (!originalByNode.has(node)) {
      originalByNode.set(node, node.nodeValue);
    }
    return originalByNode.get(node);
  }

  function restoreOriginals(root) {
    const nodes = collectTextNodes(root || document.body);
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      if (originalByNode.has(node)) {
        node.nodeValue = originalByNode.get(node);
      }
    }
  }

  /**
   * Snapshot current DOM text as the new “original” base (e.g. after MutuaJurUI
   * applied territory chrome in EN/FR/ES). Call before MT from a fresh base.
   */
  function resealOriginals(root) {
    const nodes = collectTextNodes(root || document.body);
    for (let i = 0; i < nodes.length; i += 1) {
      originalByNode.set(nodes[i], nodes[i].nodeValue);
    }
  }

  async function translateDom(targetLang, opts) {
    const quiet = opts && opts.quiet;
    if (!targetLang || translating) return;
    translating = true;
    document.documentElement.dataset.translateBusy = '1';
    if (!quiet) {
      notify('Translating… (' + (labelForMode(activeMode).short || targetLang) + ')');
    }

    try {
      const nodes = collectTextNodes(document.body);
      const byText = new Map();
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        const orig = rememberOriginal(node);
        if (!byText.has(orig)) byText.set(orig, []);
        byText.get(orig).push(node);
      }

      const entries = Array.from(byText.entries());
      let ok = 0;

      for (let i = 0; i < entries.length; i += CONCURRENCY) {
        const batch = entries.slice(i, i + CONCURRENCY);
        // eslint-disable-next-line no-await-in-loop
        await Promise.all(batch.map(async function (pair) {
          const orig = pair[0];
          const list = pair[1];
          try {
            const translated = await translateText(orig, targetLang);
            if (translated && translated !== orig) {
              for (let j = 0; j < list.length; j += 1) {
                if (list[j].parentNode) list[j].nodeValue = translated;
              }
              ok += 1;
            }
          } catch (_) { /* skip unit */ }
        }));
      }

      saveCache();

      if (!quiet) {
        const m = labelForMode(activeMode);
        if (ok === 0 && entries.length > 0) {
          notify('Translation unavailable right now. Try again shortly.');
        } else {
          notify('Display language: ' + m.label);
        }
      }
    } finally {
      translating = false;
      document.documentElement.removeAttribute('data-translate-busy');
    }
  }

  // ── Territory / platform chrome ──────────────────────────────────────

  function dispatchLocaleEvent(detail) {
    try {
      document.dispatchEvent(new CustomEvent('mutua:i18n', { detail: detail }));
    } catch (_) { /* ignore */ }
  }

  /**
   * Apply native MutuaJurUI chrome for a language code (en/fr/es/de/pt).
   * Returns true if applied.
   */
  function applyNativeChrome(lang) {
    const code = langBase(lang) || 'en';
    if (!globalThis.MutuaJurUI || typeof globalThis.MutuaJurUI.apply !== 'function') {
      return false;
    }
    const jur = document.documentElement.dataset.jur
      || (function () {
        try {
          return (new URLSearchParams(location.search)).get('jur') || '';
        } catch (_) {
          return '';
        }
      })();
    if (!jur) return false;
    const pack = (globalThis.MutuaRuntimePacks && globalThis.MutuaRuntimePacks[jur]) || {};
    const meta = Object.assign({}, pack, {
      uiLang: code,
      lang: code,
      langDefault: code,
    });
    try {
      globalThis.MutuaJurUI.apply(jur, meta);
      return true;
    } catch (err) {
      console.warn('[Mutua i18n] native chrome failed', err);
      return false;
    }
  }

  /**
   * Effective language for documents and form defaults under current mode.
   * Territory → pack language; platform → en; user MT mode → that language
   * (document still prefers territory for legal output — see resolveDocumentLang).
   */
  function resolveDisplayLang() {
    if (activeMode === PLATFORM_MODE) return 'en';
    if (activeMode === TERRITORY_MODE) return langBase(territoryLang) || 'en';
    return langBase(activeMode) || 'en';
  }

  /**
   * Legal / produced document language: always the jurisdiction’s language
   * when a pack is bound; English only for platform-wide pages without a pack.
   */
  function resolveDocumentLang() {
    if (territoryLang) return langBase(territoryLang) || 'en';
    return 'en';
  }

  function updateTerritoryMenuLabel() {
    const option = document.querySelector('#translate-menu [data-mode="territory"]');
    const m = labelForMode(TERRITORY_MODE);
    if (option) {
      const name = option.querySelector('.translate-menu__name');
      const hint = option.querySelector('.translate-menu__hint');
      if (name) name.textContent = m.label;
      if (hint) hint.textContent = m.hint;
    }
    MODES.territory.label = m.label;
    MODES.territory.short = m.short;
    MODES.territory.title = m.title;
    if (activeMode === TERRITORY_MODE) updateUi(TERRITORY_MODE);
  }

  /**
   * Called by Studio after pack load.
   * @param {string} lang  pack uiLang (fr, en, es, …)
   * @param {string} [jurisdictionName]
   */
  function setTerritoryLanguage(lang, jurisdictionName) {
    territoryLang = langBase(lang) || 'en';
    territoryName = String(jurisdictionName || '').trim();
    updateTerritoryMenuLabel();
    document.documentElement.dataset.territoryLang = territoryLang;
    if (territoryName) document.documentElement.dataset.territoryName = territoryName;
    // Re-apply current mode so territory chrome / MT tracks the pack
    applyMode(activeMode, { persist: false, fromUserClick: false, quiet: true });
  }

  /** @deprecated use setTerritoryLanguage — kept for older call sites */
  function setSourceLanguage(lang, jurisdictionName) {
    setTerritoryLanguage(lang, jurisdictionName);
  }

  // ── Menu UI ──────────────────────────────────────────────────────────

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function updateUi(mode) {
    const m = labelForMode(mode);
    const label = document.getElementById('translate-label');
    const btn = document.getElementById('translate-toggle');
    const menu = document.getElementById('translate-menu');
    if (label) {
      label.textContent = (mode === TERRITORY_MODE || mode === PLATFORM_MODE)
        ? m.short
        : m.short;
    }
    if (btn) {
      btn.title = m.title;
      btn.setAttribute(
        'aria-label',
        mode === PLATFORM_MODE
          ? 'Platform English (original) — open to change language'
          : mode === TERRITORY_MODE
            ? 'Territory language: ' + m.label + '. Change language.'
            : 'Display language: ' + m.label + '. Change language.',
      );
      btn.dataset.mode = mode;
    }
    if (menu) {
      menu.querySelectorAll('[data-mode]').forEach(function (opt) {
        const on = opt.dataset.mode === mode;
        opt.classList.toggle('is-active', on);
        opt.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    document.documentElement.dataset.i18nMode = mode;
  }

  function positionMenu() {
    const menu = document.getElementById('translate-menu');
    const btn = document.getElementById('translate-toggle');
    if (!menu || !btn || menu.hidden) return;

    const pad = 12;
    const gap = 6;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const btnRect = btn.getBoundingClientRect();
    const maxW = Math.min(320, Math.max(160, vw - pad * 2));
    menu.style.maxWidth = maxW + 'px';
    menu.style.maxHeight = '';

    let menuW = Math.min(Math.max(menu.offsetWidth || 240, 240), maxW);
    let menuH = menu.offsetHeight || 200;
    const maxH = Math.min(vh * 0.75, 560, Math.max(120, vh - pad * 2));
    if (menuH > maxH) {
      menu.style.maxHeight = maxH + 'px';
      menuH = maxH;
    }

    let left = btnRect.right - menuW;
    if (left < pad) left = btnRect.left;
    if (left + menuW > vw - pad) left = Math.max(pad, vw - pad - menuW);
    if (left < pad) left = pad;

    let top = btnRect.bottom + gap;
    if (top + menuH > vh - pad) {
      const above = btnRect.top - gap - menuH;
      if (above >= pad) top = above;
      else {
        top = Math.max(pad, vh - pad - menuH);
        menu.style.maxHeight = Math.max(120, vh - top - pad) + 'px';
      }
    }

    menu.style.top = Math.round(top) + 'px';
    menu.style.left = Math.round(left) + 'px';
    menu.style.right = 'auto';
    menu.style.bottom = 'auto';
  }

  function onMenuViewportChange() {
    positionMenu();
  }

  function bindMenuPositioning() {
    if (menuPositionBound) return;
    menuPositionBound = true;
    window.addEventListener('resize', onMenuViewportChange, { passive: true });
    window.addEventListener('scroll', onMenuViewportChange, { passive: true, capture: true });
  }

  function unbindMenuPositioning() {
    if (!menuPositionBound) return;
    menuPositionBound = false;
    window.removeEventListener('resize', onMenuViewportChange);
    window.removeEventListener('scroll', onMenuViewportChange, true);
  }

  function closeMenu() {
    const menu = document.getElementById('translate-menu');
    const btn = document.getElementById('translate-toggle');
    if (menu) menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
    unbindMenuPositioning();
  }

  function openMenu() {
    const menu = document.getElementById('translate-menu');
    const btn = document.getElementById('translate-toggle');
    if (!menu || !btn) return;
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(function () {
      positionMenu();
      requestAnimationFrame(positionMenu);
    });
    bindMenuPositioning();
  }

  function toggleMenu() {
    const menu = document.getElementById('translate-menu');
    if (!menu) return;
    if (menu.hidden) openMenu();
    else closeMenu();
  }

  /**
   * Apply display mode.
   * @param {string} mode
   * @param {{persist?:boolean, fromUserClick?:boolean, quiet?:boolean}} [opts]
   */
  async function applyMode(mode, opts) {
    const persist = !opts || opts.persist !== false;
    const fromUserClick = opts && opts.fromUserClick;
    const quiet = opts && opts.quiet;

    if (MODES[mode] && MODES[mode].unavailable) {
      notify(MODES[mode].label + ': automatic translation is not available yet.');
      return;
    }

    mode = normalizeStoredMode(mode);
    if (persist) mode = setMode(mode);
    activeMode = mode;
    updateUi(mode);

    // 1) Platform English — restore HTML base, apply EN chrome, no MT
    if (mode === PLATFORM_MODE) {
      restoreOriginals();
      applyNativeChrome('en');
      resealOriginals();
      document.documentElement.lang = 'en';
      dispatchLocaleEvent({
        mode: PLATFORM_MODE,
        displayLang: 'en',
        documentLang: resolveDocumentLang(),
        territoryLang: territoryLang,
      });
      if (fromUserClick && !quiet) {
        notify('Platform original — English base, no machine translation');
      }
      return;
    }

    // 2) Territory language — native chrome when available; MT remainder if needed
    if (mode === TERRITORY_MODE) {
      const tl = langBase(territoryLang) || 'en';
      restoreOriginals();
      if (NATIVE_UI_LANGS.has(tl)) {
        applyNativeChrome(tl);
        resealOriginals();
        document.documentElement.lang = tl;
        // If HTML shell is still English and territory is not EN, MT remaining
        // unmarked strings (journey copy not yet in data-i18n tables).
        if (tl !== 'en') {
          await translateDom(tl, { quiet: true });
        }
      } else {
        // No native chrome pack: MT entire page from English base → territory
        applyNativeChrome('en');
        resealOriginals();
        document.documentElement.lang = tl;
        await translateDom(tl, { quiet: !fromUserClick });
      }
      dispatchLocaleEvent({
        mode: TERRITORY_MODE,
        displayLang: tl,
        documentLang: tl,
        territoryLang: territoryLang,
      });
      if (fromUserClick && !quiet) {
        notify('Territory language: ' + labelForMode(TERRITORY_MODE).label);
      }
      return;
    }

    // 3) User-chosen ecosystem language — MT from platform English base
    const target = googCodeForMode(mode);
    if (!target) {
      notify('Unknown language code.');
      return;
    }
    restoreOriginals();
    applyNativeChrome('en');
    resealOriginals();
    // Prefer native chrome when user picks a language we ship
    if (NATIVE_UI_LANGS.has(langBase(mode)) && mode !== 'en') {
      applyNativeChrome(langBase(mode));
      resealOriginals();
    }
    document.documentElement.lang = langBase(mode);
    await translateDom(target, { quiet: !fromUserClick && !hasUserPreference() });
    dispatchLocaleEvent({
      mode: mode,
      displayLang: langBase(mode),
      documentLang: resolveDocumentLang(),
      territoryLang: territoryLang,
    });
  }

  function scheduleRetranslate() {
    if (activeMode === PLATFORM_MODE || translating) return;
    clearTimeout(mutateTimer);
    mutateTimer = window.setTimeout(function () {
      if (activeMode === PLATFORM_MODE) return;
      if (activeMode === TERRITORY_MODE) {
        const tl = langBase(territoryLang);
        if (tl && tl !== 'en') translateDom(tl, { quiet: true });
        return;
      }
      const target = googCodeForMode(activeMode);
      if (target) translateDom(target, { quiet: true });
    }, 450);
  }

  function startObserver() {
    if (mutateObserver || !document.body) return;
    mutateObserver = new MutationObserver(function (mutations) {
      if (activeMode === PLATFORM_MODE || translating) return;
      for (let i = 0; i < mutations.length; i += 1) {
        const m = mutations[i];
        if (m.type !== 'childList' || !m.addedNodes || !m.addedNodes.length) continue;
        for (let j = 0; j < m.addedNodes.length; j += 1) {
          const node = m.addedNodes[j];
          if (node.nodeType === 1 && node.closest && node.closest('.translate-control, .notranslate, .jur-identity')) continue;
          scheduleRetranslate();
          return;
        }
      }
    });
    mutateObserver.observe(document.body, { childList: true, subtree: true });
  }

  function buildMenu() {
    const menu = document.getElementById('translate-menu');
    if (!menu) return;

    const frag = document.createDocumentFragment();
    let lastGroup = '';

    for (let i = 0; i < MENU_ORDER.length; i += 1) {
      const id = MENU_ORDER[i];
      const m = id === TERRITORY_MODE ? labelForMode(TERRITORY_MODE) : MODES[id];
      if (!m) continue;
      const group = (MODES[id] && MODES[id].group) || 'other';

      if (group !== lastGroup) {
        const groupLabel = GROUP_LABELS[group];
        if (groupLabel) {
          const sep = document.createElement('div');
          sep.className = 'translate-menu__sep';
          sep.setAttribute('role', 'presentation');
          sep.innerHTML = '<span class="translate-menu__sep-label">' + escapeHtml(groupLabel) + '</span>';
          frag.appendChild(sep);
        }
        lastGroup = group;
      }

      const opt = document.createElement('button');
      opt.type = 'button';
      opt.setAttribute('role', 'option');
      opt.className = 'translate-menu__opt'
        + (id === DEFAULT_MODE ? ' is-active' : '')
        + (m.unavailable ? ' is-unavailable' : '');
      opt.dataset.mode = id;
      opt.setAttribute('aria-selected', id === DEFAULT_MODE ? 'true' : 'false');
      if (m.unavailable) {
        opt.setAttribute('aria-disabled', 'true');
        opt.title = m.title;
      }
      const label = id === TERRITORY_MODE ? labelForMode(TERRITORY_MODE).label : m.label;
      const hint = id === TERRITORY_MODE ? labelForMode(TERRITORY_MODE).hint : (m.hint || '');
      opt.innerHTML = '<span class="translate-menu__name">' + escapeHtml(label) + '</span>'
        + '<span class="translate-menu__hint">' + escapeHtml(hint || '') + '</span>';
      frag.appendChild(opt);
    }

    menu.replaceChildren(frag);
  }

  function bindUi() {
    const btn = document.getElementById('translate-toggle');
    const menu = document.getElementById('translate-menu');
    const control = document.getElementById('translate-control');
    if (control) {
      control.classList.add('notranslate');
      control.setAttribute('translate', 'no');
    }
    if (!btn || !menu) return;

    buildMenu();

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleMenu();
    });

    menu.addEventListener('click', function (e) {
      const opt = e.target.closest('[data-mode]');
      if (!opt || !menu.contains(opt)) return;
      e.stopPropagation();
      const mode = opt.dataset.mode;
      closeMenu();
      if (mode) applyMode(mode, { persist: true, fromUserClick: true });
    });

    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  function init() {
    migrateLegacyPrefs();
    loadCache();
    startObserver();
    bindUi();

    // Snapshot HTML shell as platform English originals before any mode runs
    if (document.body) resealOriginals();

    const mode = getMode();
    activeMode = mode;
    updateUi(mode);

    // Defer first apply until pack may set territory (Studio calls setTerritoryLanguage)
    const run = function () {
      applyMode(mode, {
        persist: hasUserPreference(),
        fromUserClick: false,
        quiet: true,
      });
    };
    if (document.readyState === 'complete') {
      window.setTimeout(run, 120);
    } else {
      window.addEventListener('load', function () {
        window.setTimeout(run, 120);
      }, { once: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.CoopTranslate = {
    getMode: getMode,
    applyMode: applyMode,
    detectBrowserAutoMode: detectBrowserAutoMode,
    hasUserPreference: hasUserPreference,
    translateText: translateText,
    setTerritoryLanguage: setTerritoryLanguage,
    setSourceLanguage: setSourceLanguage,
    resolveDisplayLang: resolveDisplayLang,
    resolveDocumentLang: resolveDocumentLang,
    getTerritoryLang: function () { return territoryLang; },
    resealOriginals: resealOriginals,
    restoreOriginals: restoreOriginals,
    PLATFORM_MODE: PLATFORM_MODE,
    TERRITORY_MODE: TERRITORY_MODE,
    DEFAULT_MODE: DEFAULT_MODE,
    MODES: MODES,
    NATIVE_UI_LANGS: NATIVE_UI_LANGS,
  };
})();

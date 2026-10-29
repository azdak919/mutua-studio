/** SPDX-License-Identifier: AGPL-3.0-only */
/**
 * Mutua — langue de l’interface (intégrée, sans service de traduction).
 *
 * Page d’une juridiction : langue officielle par défaut (table
 * assets/jurisdictions/languages.js, issue de <feuille>/languages.json),
 * sélecteur limité aux langues officielles + English + Français.
 * Sans juridiction (accueil) : français.
 * Une langue sans dictionnaire prêt bascule en anglais, signalé par
 * html[data-lang-fallback] et window.MutuaLangStatus (aucun bandeau).
 *
 * Le gabarit HTML est écrit en anglais ; les dictionnaires intégrés
 * (assets/i18n-fr.js, assets/i18n/*.js) fournissent chaque libellé.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'mutua-ui-lang';
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, IFRAME: 1, SVG: 1 };
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  var originals = new WeakMap();
  var attrOriginals = new WeakMap();
  var territoryLang = '';
  var lang = 'fr';
  var applying = false;
  var sweepTimer = 0;

  function jurFromUrl() {
    try { return String(new URLSearchParams(location.search).get('jur') || '').toLowerCase(); } catch (_) { return ''; }
  }

  var READY_UI = ['fr', 'en', 'es', 'ca', 'de', 'it', 'nl', 'pt'].concat(['ar',  'bg',  'cs',  'da',  'el',  'et',  'fi',  'ga',  'he',  'hi',  'hr',  'hu',  'id',  'is',  'ja',  'ko',  'lt',  'lv',  'mt',  'nb',  'nn',  'pl',  'ro',  'ru',  'sk',  'sl',  'sv',  'th',  'tr',  'vi',  'zh']);
  var RTL = ['ar', 'he', 'fa', 'ur'];
  /** Langues des documents : gabarits natifs fr/en, tables assets/i18n/doc/<l>.js pour les autres. */
  var READY_DOC = ['fr', 'en', 'es', 'de', 'it', 'nl', 'pt', 'ca', 'ar', 'ja', 'zh', 'ko', 'ru', 'th'];
  var NAMES = { fr: 'Français', en: 'English', es: 'Español', de: 'Deutsch', it: 'Italiano', nl: 'Nederlands', pt: 'Português', ca: 'Català',
    ga: 'Gaeilge', mt: 'Malti', lb: 'Lëtzebuergesch', sv: 'Svenska', fi: 'Suomi', nb: 'Norsk bokmål', nn: 'Norsk nynorsk',
    el: 'Ελληνικά', tr: 'Türkçe', ar: 'العربية', zgh: 'ⵜⴰⵎⴰⵣⵉⵖⵜ', hi: 'हिन्दी', mr: 'मराठी', fil: 'Filipino', tl: 'Filipino',
    gd: 'Gàidhlig', cy: 'Cymraeg', haw: 'ʻŌlelo Hawaiʻi', af: 'Afrikaans', zu: 'isiZulu', xh: 'isiXhosa', st: 'Sesotho', tn: 'Setswana',
    nso: 'Sepedi', ts: 'Xitsonga', ss: 'siSwati', ve: 'Tshivenḓa', nr: 'isiNdebele', bg: 'Български', cs: 'Čeština', da: 'Dansk',
    et: 'Eesti', hr: 'Hrvatski', hu: 'Magyar', lt: 'Lietuvių', lv: 'Latviešu', pl: 'Polski', ro: 'Română', sk: 'Slovenčina', sl: 'Slovenščina',
    he: 'עברית', id: 'Bahasa Indonesia', is: 'Íslenska', ja: '日本語', ko: '한국어', ru: 'Русский', th: 'ไทย', vi: 'Tiếng Việt', zh: '中文' };

  function jurTable() {
    var t = window.MutuaJurLanguages || {};
    var j = jurFromUrl();
    if (j === 'qc') j = 'ca-qc';
    return t[j] || null;
  }

  function storedLang(key) {
    try { return String(localStorage.getItem(key) || ''); } catch (_) { return ''; }
  }

  /** Langues proposées : officielles + English + Français. */
  function options() {
    var t = jurTable();
    var out = [];
    (t ? t.official : ['fr']).concat(['en', 'fr']).forEach(function (l) { if (out.indexOf(l) < 0) out.push(l); });
    return out;
  }

  /** Langue voulue : choix enregistré pour cette juridiction → défaut de la table → français. */
  function decideWanted() {
    var t = jurTable();
    var opts = options();
    var j = jurFromUrl();
    var s = j ? storedLang(STORAGE_KEY + ':' + j) : '';
    if (s && opts.indexOf(s) >= 0) return s;
    if (t) return t['default'];
    s = storedLang(STORAGE_KEY);
    return s === 'en' ? 'en' : 'fr';
  }

  var wanted = decideWanted();
  lang = READY_UI.indexOf(wanted) >= 0 ? wanted : 'en';
  window.MutuaUiLang = lang;
  window.MutuaLangStatus = { wanted: wanted, ui: lang, uiFallback: lang !== wanted, official: (jurTable() || {}).official || [], options: options() };
  document.documentElement.lang = lang;
  document.documentElement.dir = RTL.indexOf(lang) >= 0 ? 'rtl' : 'ltr';
  if (lang !== wanted) document.documentElement.setAttribute('data-lang-fallback', wanted);

  function dict() {
    if (lang === 'fr') return window.MutuaI18nFr || {};
    if (lang === 'en') return window.MutuaI18nEn || {};
    return (window.MutuaI18n && window.MutuaI18n[lang]) || {};
  }

  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }

  function lookup(text) {
    var core = norm(text);
    if (!core) return null;
    var d = dict();
    if (Object.prototype.hasOwnProperty.call(d, core)) return d[core];
    // Patterns « Step 2 of 5 — Title », « 3 / 5 », etc.
    var rules = (lang === 'fr' ? window.MutuaI18nFrRules : lang === 'en' ? window.MutuaI18nEnRules : (window.MutuaI18nRules && window.MutuaI18nRules[lang])) || [];
    for (var i = 0; i < rules.length; i += 1) {
      var m = core.match(rules[i][0]);
      if (m) return rules[i][1].apply(null, m);
    }
    return null;
  }

  function skip(el) {
    for (var p = el; p && p.nodeType === 1; p = p.parentElement) {
      if (SKIP_TAGS[p.tagName.toUpperCase()]) return true;
      if (p.getAttribute('data-no-i18n') != null) return true;
      if (p.id === 'doc-preview-frame') return true;
    }
    return false;
  }

  function translateNode(node) {
    if (node.nodeType === 3) {
      if (!node.nodeValue || !/[A-Za-z]/.test(node.nodeValue)) return;
      if (!node.parentElement || skip(node.parentElement)) return;
      if (true) {
        var cur = node.nodeValue;
        var fr = lookup(cur);
        if (fr != null && norm(fr) !== norm(cur)) {
          originals.set(node, cur);
          var lead = cur.match(/^\s*/)[0];
          var trail = cur.match(/\s*$/)[0];
          node.nodeValue = lead + fr + trail;
        }
      }
      return;
    }
    if (node.nodeType !== 1 || skip(node)) return;
    var saved = attrOriginals.get(node) || {};
    for (var a = 0; a < ATTRS.length; a += 1) {
      var name = ATTRS[a];
      if (!node.hasAttribute(name)) continue;
      if (true) {
        var v = node.getAttribute(name);
        var t = lookup(v);
        if (t != null && t !== v) { saved[name] = v; node.setAttribute(name, t); }
      }
    }
    attrOriginals.set(node, saved);
    if (node.tagName === 'INPUT' && (node.type === 'button' || node.type === 'submit')) {
      var bt = lookup(node.value);
      if (bt) node.value = bt;
    }
    for (var c = node.firstChild; c; c = c.nextSibling) { try { translateNode(c); } catch (_) { /* ignore */ } }
  }

  function applyAll() {
    if (!document.body) return;
    applying = true;
    try {
      translateNode(document.body);
      var t = lookup(document.title);
      if (t) document.title = t;
    } finally { applying = false; }
  }

  function startObserver() {
    new MutationObserver(function (muts) {
      if (applying) return;
      applying = true;
      try {
        for (var i = 0; i < muts.length; i += 1) {
          var m = muts[i];
          if (m.type === 'childList') {
            for (var j = 0; j < m.addedNodes.length; j += 1) translateNode(m.addedNodes[j]);
          } else if (m.type === 'characterData') {
            translateNode(m.target);
          } else if (m.type === 'attributes') {
            translateNode(m.target);
          }
        }
      } finally { applying = false; }
      clearTimeout(sweepTimer);
      sweepTimer = setTimeout(applyAll, 60);
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  function renderToggle() {
    var host = document.getElementById('translate-control');
    if (!host) return;
    host.innerHTML = '';
    var opts = options();
    if (opts.length === 2) {
      var other = opts[0] === wanted ? opts[1] : opts[0];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'translate-toggle';
      b.id = 'translate-toggle';
      b.setAttribute('lang', other);
      b.setAttribute('data-no-i18n', '');
      b.textContent = NAMES[other] || other;
      b.addEventListener('click', function () { setLang(other); });
      host.appendChild(b);
      return;
    }
    var sel = document.createElement('select');
    sel.id = 'translate-select';
    sel.className = 'translate-select';
    sel.setAttribute('data-no-i18n', '');
    sel.setAttribute('aria-label', 'Language');
    opts.forEach(function (l) {
      var o = document.createElement('option');
      o.value = l; o.textContent = NAMES[l] || l; o.setAttribute('lang', l);
      if (l === wanted) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { setLang(sel.value); });
    host.appendChild(sel);
  }

  function setLang(next) {
    var j = jurFromUrl();
    try { localStorage.setItem(j ? STORAGE_KEY + ':' + j : STORAGE_KEY, next); } catch (_) { /* privé */ }
    location.reload();
  }

  function init() {
    renderToggle();
    applyAll();
    startObserver();
    try { document.dispatchEvent(new CustomEvent('mutua:i18n', { detail: { displayLang: lang, documentLang: resolveDocumentLang() } })); } catch (_) {}
  }

  /** Langue principale du document : langue choisie si officielle, sinon défaut de la juridiction. */
  function resolveDocumentLang() {
    var t = jurTable();
    if (!t) return territoryLang || lang;
    return t.official.indexOf(wanted) >= 0 ? wanted : t['default'];
  }
  function documentFallback(l) {
    l = l || resolveDocumentLang();
    return READY_DOC.indexOf(l) >= 0 ? '' : 'en';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.CoopTranslate = {
    getLang: function () { return lang; },
    setLang: setLang,
    lookup: lookup,
    apply: applyAll,
    setTerritoryLanguage: function (l) { territoryLang = String(l || '').toLowerCase().split('-')[0]; },
    setSourceLanguage: function (l) { territoryLang = String(l || '').toLowerCase().split('-')[0]; },
    resolveDisplayLang: function () { return lang; },
    resolveDocumentLang: resolveDocumentLang,
    getTerritoryLang: function () { return territoryLang; },
    getWanted: function () { return wanted; },
    getOptions: options,
    getJurLanguages: jurTable,
    documentFallback: documentFallback,
    languageName: function (l) { return NAMES[l] || l; },
    READY_UI: READY_UI,
    READY_DOC: READY_DOC,
  };
})();

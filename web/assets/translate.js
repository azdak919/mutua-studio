/** SPDX-License-Identifier: AGPL-3.0-only */
/**
 * Mutua — langue de l’interface (intégrée, sans service de traduction).
 *
 * Deux langues : français (par défaut) et anglais (option).
 * Choix : préférence enregistrée → Québec / France en français →
 * navigateur anglais → anglais ; sinon français.
 *
 * Le gabarit HTML est écrit en anglais ; le dictionnaire intégré
 * (assets/i18n-fr.js) fournit le français pour chaque libellé.
 * La langue du document produit est celle du territoire (resolveDocumentLang).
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

  function storedLang() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      return v === 'fr' || v === 'en' ? v : '';
    } catch (_) { return ''; }
  }

  /** Langue d’interface choisie (fr ou en). */
  function decideLang() {
    var s = storedLang();
    if (s) return s;
    var jur = jurFromUrl();
    if (jur === 'ca-qc' || jur === 'qc' || jur === 'fr' || jur.indexOf('fr-') === 0) return 'fr';
    var nav = String((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
    if (nav.indexOf('en') === 0) return 'en';
    return 'fr';
  }

  lang = decideLang();
  window.MutuaUiLang = lang;
  document.documentElement.lang = lang;

  function dict() { return (lang === 'fr' ? window.MutuaI18nFr : window.MutuaI18nEn) || {}; }

  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }

  function lookup(text) {
    var core = norm(text);
    if (!core) return null;
    var d = dict();
    if (Object.prototype.hasOwnProperty.call(d, core)) return d[core];
    // Patterns « Step 2 of 5 — Title », « 3 / 5 », etc.
    var rules = (lang === 'fr' ? window.MutuaI18nFrRules : window.MutuaI18nEnRules) || [];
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
    var other = lang === 'fr' ? 'en' : 'fr';
    host.innerHTML = '';
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'translate-toggle';
    b.id = 'translate-toggle';
    b.setAttribute('lang', other);
    b.setAttribute('data-no-i18n', '');
    b.textContent = other === 'en' ? 'English' : 'Français';
    b.addEventListener('click', function () { setLang(other); });
    host.appendChild(b);
  }

  function setLang(next) {
    try { localStorage.setItem(STORAGE_KEY, next); } catch (_) { /* privé */ }
    location.reload();
  }

  function init() {
    renderToggle();
    applyAll();
    startObserver();
    try { document.dispatchEvent(new CustomEvent('mutua:i18n', { detail: { displayLang: lang, documentLang: resolveDocumentLang() } })); } catch (_) {}
  }

  function resolveDocumentLang() {
    return territoryLang || lang;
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
  };
})();

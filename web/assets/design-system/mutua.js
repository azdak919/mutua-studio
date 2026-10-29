/** SPDX-License-Identifier: Apache-2.0 */
(function () {
  'use strict';
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var HUB = window.MutuaHubI18n || {};
  var RTL = ['ar', 'he', 'fa', 'ur'];
  var LANGS = ['fr', 'en'].concat(Object.keys(HUB).filter(function (l) { return l !== 'fr' && l !== 'en'; }).sort());
  var STORE = 'mutua-lang';
  function base(l) { return String(l || '').toLowerCase().split('-')[0]; }
  /** Langue de l’accueil : ?lang= → choix enregistré → langue du navigateur → français. */
  function decide() {
    var c = [params.get('lang')];
    try { c.push(localStorage.getItem(STORE)); } catch (_) {}
    c = c.concat(navigator.languages || [navigator.language]);
    for (var i = 0; i < c.length; i += 1) if (c[i] && LANGS.indexOf(base(c[i])) >= 0) return base(c[i]);
    return 'fr';
  }
  var language = decide();
  var locale = language === 'fr' ? 'fr' : 'en';
  root.lang = language;
  root.dir = RTL.indexOf(language) >= 0 || params.get('dir') === 'rtl' ? 'rtl' : 'ltr';

  /** Traduit un libellé anglais dans la langue courante (repli : anglais). */
  function t(en, frText) {
    if (language === 'en') return en;
    if (language === 'fr' && frText != null) return frText;
    var d = HUB[language] || {};
    return Object.prototype.hasOwnProperty.call(d, en) ? d[en] : en;
  }
  function autonym(l) {
    try { var n = new Intl.DisplayNames([l], { type: 'language' }).of(l); return n.charAt(0).toLocaleUpperCase(l) + n.slice(1); } catch (_) { return l; }
  }

  function applyLocale(next) {
    language = LANGS.indexOf(base(next)) >= 0 ? base(next) : 'fr';
    locale = language === 'fr' ? 'fr' : 'en';
    root.lang = language;
    root.dir = RTL.indexOf(language) >= 0 || params.get('dir') === 'rtl' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-fr][data-en]').forEach(function (node) {
      node.textContent = t(node.getAttribute('data-en'), node.getAttribute('data-fr'));
    });
    document.querySelectorAll('[data-fr-placeholder][data-en-placeholder]').forEach(function (node) {
      node.placeholder = t(node.getAttribute('data-en-placeholder'), node.getAttribute('data-fr-placeholder'));
    });
    document.querySelectorAll('[data-locale-select]').forEach(function (sel) {
      sel.value = language;
      sel.setAttribute('aria-label', t('Language', 'Langue'));
    });
    if (root.dataset.theme) applyTheme(root.dataset.theme);
    document.dispatchEvent(new CustomEvent('mutua:locale', { detail: { locale: locale, language: language } }));
  }

  /** Remplace le bouton fr/en par un sélecteur de toutes les langues disponibles. */
  function buildSelectors() {
    document.querySelectorAll('[data-locale-toggle]').forEach(function (button) {
      var sel = document.createElement('select');
      sel.className = button.className + ' m-locale-select';
      sel.setAttribute('data-locale-select', '');
      LANGS.forEach(function (l) {
        var o = document.createElement('option');
        o.value = l; o.lang = l; o.textContent = autonym(l);
        sel.appendChild(o);
      });
      sel.addEventListener('change', function () {
        try { localStorage.setItem(STORE, sel.value); } catch (_) {}
        applyLocale(sel.value);
      });
      button.replaceWith(sel);
    });
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('mutua-theme', theme); } catch (_) {}
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.innerHTML = theme === 'dark' ? '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>' : '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
      button.setAttribute('aria-label', theme === 'dark' ? t('Switch to light theme', 'Activer le thème clair') : t('Switch to dark theme', 'Activer le thème sombre'));
    });
  }

  function boot() {
    buildSelectors();
    applyLocale(language);
    var saved = null;
    try { saved = localStorage.getItem('mutua-theme'); } catch (_) {}
    applyTheme(saved || 'light');
    document.querySelectorAll('[data-nav-toggle]').forEach(function (button) {
      button.addEventListener('click', function () {
        var nav = document.getElementById(button.getAttribute('aria-controls'));
        var open = nav && nav.dataset.open !== 'true';
        if (nav) nav.dataset.open = String(open);
        button.setAttribute('aria-expanded', String(open));
      });
    });
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.addEventListener('click', function () {
        applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
      });
    });
  }

  async function fetchJson(url) {
    var response;
    try {
      response = await fetch(url, { cache: 'no-store' });
    } catch (error) {
      throw new Error(t('Unable to connect.', 'Connexion impossible.'));
    }
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.json();
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  function formatDate(value) {
    if (!value) return locale === 'fr' ? 'Non vérifié' : 'Not verified';
    var date = new Date(value);
    if (Number.isNaN(date.valueOf())) return value;
    return new Intl.DateTimeFormat(language === 'fr' ? 'fr-CA' : language === 'en' ? 'en-CA' : language, { dateStyle: 'medium' }).format(date);
  }

  window.MutuaDesign = {
    version: '1.0.0',
    fetchJson: fetchJson,
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    get locale() { return locale; },
    get language() { return language; },
    languages: LANGS,
    t: t,
    applyLocale: applyLocale,
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

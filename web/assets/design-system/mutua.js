/** SPDX-License-Identifier: Apache-2.0 */
(function () {
  'use strict';
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var requestedLocale = params.get('lang');
  var locale = requestedLocale === 'en' ? 'en' : 'fr';
  if (requestedLocale === 'ar') {
    locale = 'en';
    root.dir = 'rtl';
  } else if (params.get('dir') === 'rtl') {
    root.dir = 'rtl';
  }
  root.lang = requestedLocale || locale;

  function applyLocale(next) {
    var language = next === 'ar' ? 'ar' : (next === 'en' ? 'en' : 'fr');
    locale = language === 'fr' ? 'fr' : 'en';
    root.lang = language;
    root.dir = language === 'ar' || params.get('dir') === 'rtl' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-fr][data-en]').forEach(function (node) {
      node.textContent = node.getAttribute('data-' + locale);
    });
    document.querySelectorAll('[data-fr-placeholder][data-en-placeholder]').forEach(function (node) {
      node.placeholder = node.getAttribute('data-' + locale + '-placeholder');
    });
    document.querySelectorAll('[data-locale-toggle]').forEach(function (button) {
      button.textContent = locale === 'fr' ? 'English' : 'Français';
      button.setAttribute('lang', locale === 'fr' ? 'en' : 'fr');
    });
    document.dispatchEvent(new CustomEvent('mutua:locale', { detail: { locale: locale, language: language } }));
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('mutua-theme', theme); } catch (_) {}
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.textContent = theme === 'dark' ? '☀' : '☾';
      button.setAttribute('aria-label', theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre');
    });
  }

  function boot() {
    applyLocale(requestedLocale === 'ar' ? 'ar' : locale);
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
    document.querySelectorAll('[data-locale-toggle]').forEach(function (button) {
      button.addEventListener('click', function () {
        applyLocale(locale === 'fr' ? 'en' : 'fr');
      });
    });
  }

  async function fetchJson(url) {
    var response;
    try {
      response = await fetch(url, { cache: 'no-store' });
    } catch (error) {
      throw new Error(locale === 'fr' ? 'Connexion impossible.' : 'Unable to connect.');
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
    return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', { dateStyle: 'medium' }).format(date);
  }

  window.MutuaDesign = {
    version: '1.0.0',
    fetchJson: fetchJson,
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    get locale() { return locale; },
    applyLocale: applyLocale,
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

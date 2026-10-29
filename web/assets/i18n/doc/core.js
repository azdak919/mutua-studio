/** SPDX-License-Identifier: AGPL-3.0-only
 * Textes des documents générés : tables par langue, indexées par le texte anglais.
 * L'anglais est la langue de base (le texte de la clé) ; chaque langue enregistre sa table
 * avec MutuaDocI18n.add(lang, { 'English text': 'texte traduit', ... }).
 * Clé avec contexte : « English text#ctx » quand un même texte anglais a deux traductions.
 */
(function (global) {
  'use strict';
  var I = global.MutuaDocI18n;
  if (I && I.add) return;
  var tables = {};
  I = global.MutuaDocI18n = {
    tables: tables,
    /** Langue de rendu courante (posée par l'assembleur autour de chaque document). */
    lang: 'en',
    add: function (l, t) { tables[l] = Object.assign(tables[l] || {}, t); },
    has: function (l) { return l === 'en' || !!tables[l]; },
    /** Texte en langue l ; {var} remplacé par vars.var. */
    t: function (l, en, vars, ctx) {
      var tb = tables[l];
      var s = (l !== 'en' && tb && ((ctx && tb[en + '#' + ctx]) || tb[en])) || en;
      if (vars) s = String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
      return s;
    },
    /** Remplace « fr ? '…' : '…' » : français si fr, sinon langue courante (anglais par défaut). */
    pick: function (fr, en, ctx) {
      return I.t(fr ? 'fr' : (I.lang === 'fr' ? 'en' : I.lang), en, null, ctx);
    },
    /** Exécute fn avec la langue de rendu l. */
    withLang: function (l, fn) {
      var prev = I.lang;
      I.lang = l || 'en';
      try { return fn(); } finally { I.lang = prev; }
    },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = I;
})(typeof window !== 'undefined' ? window : globalThis);

/** SPDX-License-Identifier: AGPL-3.0-only
 * Minimums légaux de la feuille (form_options.legal_minimums) appliqués aux choix par défaut :
 * délai de convocation, plancher de quorum, taille du conseil ou administrateur unique,
 * membres fondateurs. Chaque valeur légale garde son article.
 */
(function (global) {
  'use strict';
  var DI = global.MutuaDocI18n;
  if (!DI && typeof require === 'function') { require('../i18n/doc/core.js'); DI = global.MutuaDocI18n; }

  /** Minimums de la juridiction courante (pack chargé par le Studio). */
  function minimumsFor(jur) {
    var packs = global.MutuaRuntimePacks || {};
    var k = String(jur || '').toLowerCase();
    var pack = packs[k] || packs[k.toUpperCase()] || null;
    return (pack && pack.formOptions && pack.formOptions.legal_minimums) || {};
  }

  /**
   * Postes du conseil imposés par la loi (form_options.board_roles).
   * Sans donnée confirmée : défaut prudent (présidence et secrétariat obligatoires,
   * présidence et trésorerie non cumulables, procuration permise à une par personne).
   */
  var PRUDENT_ROLES = {
    confirmed: false,
    required: [{ role: 'chair', ref: null }, { role: 'secretary', ref: null }, { role: 'treasurer', ref: null }],
    incompatible: [['chair', 'treasurer']],
    proxy: { allowed: true, max_per_person: 1, ref: null, confirmed: false },
    casting_vote: { mode: 'unknown', ref: null },
  };
  function boardRolesFor(jur) {
    var packs = global.MutuaRuntimePacks || {};
    var k = String(jur || '').toLowerCase();
    var pack = packs[k] || packs[k.toUpperCase()] || null;
    var br = pack && pack.formOptions && pack.formOptions.board_roles;
    if (!br) return JSON.parse(JSON.stringify(PRUDENT_ROLES));
    var out = {
      confirmed: br.confirmed !== false,
      source: br.source || null,
      required: (br.required || []).slice(),
      incompatible: (br.incompatible || []).slice(),
      proxy: br.proxy ? Object.assign({ confirmed: true }, br.proxy) : PRUDENT_ROLES.proxy,
      casting_vote: br.casting_vote && br.casting_vote.mode && br.casting_vote.ref ? Object.assign({}, br.casting_vote) : PRUDENT_ROLES.casting_vote,
    };
    if (!out.confirmed) {
      // Loi non confirmée sur les postes : on garde le défaut prudent pour les postes et les cumuls.
      out.required = PRUDENT_ROLES.required.slice();
      out.incompatible = PRUDENT_ROLES.incompatible.slice();
    }
    return out;
  }

  /** « Nom ; parts » par ligne (séparateurs ; | tabulation, ou nombre final). */
  function parseFounders(text) {
    return String(text || '').split(/\r?\n/).map(function (line) {
      var s = line.trim();
      if (!s) return null;
      var m = s.match(/^(.*?)\s*(?:[;|\t]|,(?=\s*\d+\s*$))\s*(\d+)?\s*$/);
      var name = (m ? m[1] : s).trim();
      var shares = m && m[2] ? parseInt(m[2], 10) : null;
      return name ? { name: name, shares: shares } : null;
    }).filter(Boolean);
  }

  /** Délai de convocation : défaut Mutua, jamais sous le minimum légal. */
  function noticeDays(min, mutuaDefault) {
    var law = min && min.general_meeting_notice_days;
    var d = mutuaDefault == null ? 10 : mutuaDefault;
    if (law && law.value > d) return { days: law.value, article: law.article };
    return { days: d, article: law && law.value === d ? law.article : null };
  }

  /** Plancher de quorum : petite coopérative = majorité des membres (au moins 3, ou tous s'ils sont moins). */
  function quorumFloor(members) {
    var n = parseInt(members, 10) || 0;
    if (!n) return 3;
    if (n <= 20) return Math.min(n, Math.max(3, Math.ceil(n / 2)));
    return 3;
  }

  /**
   * Conseil par défaut : au plus membres − 2 sièges (des membres restent hors du conseil),
   * jamais sous le minimum légal ; sinon administrateur unique ou petit conseil quand la loi le permet.
   * → { mode: 'board'|'single', seats, article }
   */
  function boardPlan(min, members, requested) {
    min = min || {};
    var want = parseInt(requested, 10) || 5;
    var n = parseInt(members, 10) || 0;
    var lawMin = (min.board_min_seats && min.board_min_seats.value) || 3;
    var lawArt = min.board_min_seats ? min.board_min_seats.article : null;
    if (!n) return { mode: 'board', seats: Math.max(want, lawMin), article: lawArt };
    var cap = n - 2;
    if (cap >= lawMin) {
      var seats = Math.max(lawMin, Math.min(want, cap));
      return { mode: 'board', seats: seats, article: seats === lawMin ? lawArt : null };
    }
    var single = min.single_administrator_max_members;
    if (single && n <= single.value) return { mode: 'single', seats: 1, article: single.article };
    var small = min.small_coop_board;
    if (small && n <= small.members_max) return { mode: 'board', seats: Math.min(small.seats, n), article: small.article };
    if (n < lawMin) return { mode: 'board', seats: lawMin, article: lawArt, belowLegalMin: true, founders: n, minSeats: lawMin };
    return { mode: 'board', seats: lawMin, article: lawArt };
  }


  var api = { minimumsFor: minimumsFor, parseFounders: parseFounders, noticeDays: noticeDays, quorumFloor: quorumFloor, boardPlan: boardPlan, boardRolesFor: boardRolesFor, PRUDENT_ROLES: PRUDENT_ROLES };
  global.MutuaLegal = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

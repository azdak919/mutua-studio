/**
 * GovernanceDocumentAssembler
 *
 * Explicit assembler: one structured source → one canonical document tree
 * → ODT / HTML / (PDF when available) renderers.
 *
 * Internal modules stay modular. Entrepreneur output is a single master document.
 */
(function (global) {
  'use strict';
  // Marque du document : une seule source pour le pied (PDF et HTML/impression) et les métadonnées PDF.
  // « Mutua » est un nom : il ne se traduit pas.
  // Licence des modèles et des documents produits : CC BY-SA 4.0, copyleft (LICENSE.md, LICENSING.md et OUTPUTS.md du hub).
  var DOC_BRAND = {
    name: 'Mutua',
    symbol: '\u{1F12F}', // 🄯 copyleft ; dessiné à part (aucune police embarquée ne l'a)
    license: { short: 'CC BY-SA 4.0', spdx: 'CC-BY-SA-4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    heartColor: [220, 38, 38], // #dc2626, même rouge en HTML et en PDF
    // Année de création : premier commit des dépôts Mutua (mutua-studio, 14 juin 2026).
    createdYear: 2026,
    // Origine : projet lancé au Québec (premier territoire, ca-qc). ❤ = caractère U+2764 (police Symbols 2 dans le PDF).
    origin: 'Made with ❤ in Québec',
    heart: '❤',
    // Crédit : page 2 seulement, une seule fois, dans la langue du document.
    credit: { name: 'Charles Tison', email: 'charles@tison.pro', key: 'Mutua — designed by {name} · {email}' },
    // « <création>–<année> Mutua · Conçu avec ❤ au Québec · CC BY-SA 4.0 » ; chaque rendu ajoute 🄯 devant et le numéro de page.
    footer: function (when, lang) {
      var y = (when instanceof Date ? when : new Date()).getFullYear();
      var years = y > DOC_BRAND.createdYear ? DOC_BRAND.createdYear + '–' + y : String(y);
      var origin = DI ? DI.t(lang || 'en', DOC_BRAND.origin) : DOC_BRAND.origin;
      return years + ' Mutua · ' + origin + ' · ' + DOC_BRAND.license.short;
    },
    creditLine: function (lang) {
      var c = DOC_BRAND.credit;
      return DI ? DI.t(lang || 'en', c.key, { name: c.name, email: c.email }) : c.key.replace('{name}', c.name).replace('{email}', c.email);
    },
  };
  var DI = global.MutuaDocI18n;
  if (!DI && typeof require === 'function') { require('../i18n/doc/fr.js'); DI = globalThis.MutuaDocI18n; }

  var DOCUMENT_STATUSES = [
    'design_draft',
    'validation_draft',
    'revised',
    'proposed_to_assembly',
    'adopted',
    'superseded',
    'archived',
  ];

  var STATUS_LABELS = {
    fr: {
      design_draft: 'Version générée',
      validation_draft: 'À valider',
      revised: 'Version révisée',
      proposed_to_assembly: 'Version proposée à l’assemblée',
      adopted: 'Version adoptée',
      superseded: 'Version remplacée',
      archived: 'Version archivée',
    },
    en: {
      design_draft: 'Generated version',
      validation_draft: 'To be validated',
      revised: 'Revised version',
      proposed_to_assembly: 'Proposed to the assembly',
      adopted: 'Adopted version',
      superseded: 'Superseded version',
      archived: 'Archived version',
    },
  };

  var SOURCE_LABELS = {
    fr: {
      local_law: 'Obligation légale locale',
      mutua_safeguard: 'Garde-fou Mutua',
      organization_choice: 'Choix de l’organisation',
      recommendation: 'Recommandation',
      open_question: 'Question ouverte',
      optional_content: 'Contenu optionnel',
      professional: 'À vérifier par l’utilisateur',
    },
    en: {
      local_law: 'Local legal requirement',
      mutua_safeguard: 'Mutua safeguard',
      organization_choice: 'Organization choice',
      recommendation: 'Recommendation',
      open_question: 'Open question',
      optional_content: 'Optional content',
      professional: 'User verification',
    },
  };

  /**
   * Founder-facing order (focus group 2026-07-23 + client type).
   * Technical dumps (hash, grade, assembler ids) live only in Sources / annex.
   */
  var DEFAULT_SECTION_ORDER = [
    'cover',
    'notice',
    'executive_summary',
    'toc',
    'identity_mission',
    'legal_framework',
    'membership',
    'meetings',
    'governance',
    'anti_capture',
    'economic_rules',
    'due_process',
    'emergency',
    'amendments',
    'dissolution',
    'adoption',
    'member_handbook',
    'optional_policies',
  ];

  /** Parties du document : statuts et règlement, puis guide des fondateurs. */
  var PART_BEFORE = {
    identity_mission: 'Part 1 — Statutes and bylaws',
    member_handbook: 'Part 2 — Founders’ guide',
  };

  var REMOVED_SECTIONS = ['epistemic_claims', 'professional_validation', 'resilience', 'project', 'continuity', 'sources', 'version_history', 'annex_power_matrix', 'metadata', 'coherence', 'open_questions', 'annex_internal_modules'];

  /** Internal ids → plain language (never show raw ids to founders). */
  var ID_LABELS = {
    fr: {
      general_assembly: 'Assemblée des membres',
      board: 'Conseil d’administration',
      ga: 'Assemblée des membres',
      'board.chair': 'Présidence du conseil',
      'board.secretary': 'Secrétariat',
      'board.vice_chair': 'Vice-présidence',
      chair: 'Présidence',
      single: 'Un siège au conseil',
      majority_board: 'Majorité du conseil',
      supermajority: 'Majorité renforcée',
      majority: 'Majorité simple',
      charter: 'Charte / règlement général',
      articles: 'Statuts',
      policy: 'Politique',
      day_to_day: 'Gestion courante',
      'amend.mission': 'Modifier la mission',
      'approve.accounts': 'Approuver les états financiers',
      'remove.director': 'Destituer un membre du conseil',
      'amend.constitution': 'Modifier les statuts / la charte',
      dissolve: 'Dissoudre la coopérative',
      measures_conservatoires: 'Mesures conservatoires',
      'mesures conservatoires': 'Mesures conservatoires',
      environment: 'Environnement',
      worker: 'Membres travailleurs',
      user: 'Membres utilisateurs',
      support: 'Membres de soutien',
      travail: 'Coopérative de travail',
      COVERED: 'Couvert',
      PARTIALLY_COVERED: 'Partiellement couvert',
      CONTRADICTORY: 'Contradictoire',
      NOT_COVERED: 'Non couvert',
      UNKNOWN: 'Inconnu',
    },
    en: {
      general_assembly: 'Members’ assembly',
      board: 'Board of directors',
      ga: 'Members’ assembly',
      'board.chair': 'Board chair',
      'board.secretary': 'Secretary',
      'board.vice_chair': 'Vice-chair',
      chair: 'Chair',
      single: 'One board seat',
      majority_board: 'Board majority',
      supermajority: 'Supermajority',
      majority: 'Simple majority',
      charter: 'Charter / bylaws',
      articles: 'Articles',
      policy: 'Policy',
      day_to_day: 'Day-to-day management',
      'amend.mission': 'Amend the mission',
      'approve.accounts': 'Approve the financial statements',
      'remove.director': 'Remove a director',
      'amend.constitution': 'Amend the constitution / charter',
      dissolve: 'Dissolve the co-operative',
      measures_conservatoires: 'Protective interim measures',
      'mesures conservatoires': 'Protective interim measures',
      environment: 'Environment',
      worker: 'Worker members',
      user: 'User members',
      support: 'Supporting members',
      'Membres travailleurs': 'Worker members',
      'Membres utilisateurs': 'User members',
      'Membres de soutien': 'Supporting members',
      'Assemblée des membres': "Members' assembly",
      "Assemblée des membres": "Members' assembly",
      'Conseil d’administration': 'Board of directors',
      "Conseil d'administration": 'Board of directors',
      COVERED: 'Covered',
      PARTIALLY_COVERED: 'Partially covered',
      CONTRADICTORY: 'Contradictory',
      NOT_COVERED: 'Not covered',
      UNKNOWN: 'Unknown',
    },
  };

  // Display phrases that still leak French into EN dossiers (engine/pack leftovers).
  // Longest-first replacement; only applied when document language is English.
  var FR_EN_DISPLAY = [
    ['autre coopérative ou organisme à finalité comparable', 'another co-operative or comparable-purpose body'],
    ['une coopérative, une fédération, une confédération ou le Conseil québécois de la coopération et de la mutualité (CQCM), par résolution de l’assemblée (art. 183.10) ; à défaut, le CQCM (art. 183.11)',
      'a co-operative, a federation, a confederation or the Conseil québécois de la coopération et de la mutualité (CQCM), by resolution of the meeting (s. 183.10); failing that, the CQCM (s. 183.11)'],
    ['Élections alternées réduisent le risque de renouvellement total; procédure d’absence de candidatures non garantie.',
      'Staggered elections reduce full-board refresh risk; a no-candidate procedure is not guaranteed.'],
    ['Élections alternées réduisent le risque de renouvellement total; procédure d\'absence de candidatures non garantie.',
      'Staggered elections reduce full-board refresh risk; a no-candidate procedure is not guaranteed.'],
    ['Quorum défini; procédure de reconvocation / échec répété non toujours modélisée.',
      'Quorum defined; reconvening / repeated-failure procedure is not always modelled.'],
    ['Hiérarchie documentaire définie; résolution de conflit dépend du rang.',
      'Document hierarchy defined; conflict resolution depends on rank.'],
    ['Personne ne se présente à un poste.', 'No one stands for a position.'],
    ['Le quorum n’est pas atteint à plusieurs reprises.', 'Quorum is not reached on repeated occasions.'],
    ['Le quorum n\'est pas atteint à plusieurs reprises.', 'Quorum is not reached on repeated occasions.'],
    ['Deux documents internes se contredisent.', 'Two internal documents contradict each other.'],
    ['La présidence démissionne subitement.', 'The chair resigns suddenly.'],
    ['Plus de la moitié du conseil devient vacante.', 'More than half the board seats become vacant.'],
    ['La présidence refuse de convoquer une assemblée.', 'The chair refuses to call a members’ meeting.'],
    ['Un administrateur possède un conflit d’intérêts.', 'A director has a conflict of interest.'],
    ['Un administrateur possède un conflit d\'intérêts.', 'A director has a conflict of interest.'],
    ['Le conseil veut modifier une règle fondamentale sans consulter les membres.',
      'The board wants to change a fundamental rule without consulting members.'],
    ['Une décision urgente doit être prise.', 'An urgent decision must be taken.'],
    ['Une mesure urgente n’est pas ratifiée.', 'An emergency measure is not ratified.'],
    ['Une mesure urgente n\'est pas ratifiée.', 'An emergency measure is not ratified.'],
    ['Un membre du conseil perd la confiance des membres.', 'A board member loses the confidence of the members.'],
    ['Un membre fait l’objet d’une sanction.', 'A member is subject to a sanction.'],
    ['Un membre fait l\'objet d’une sanction.', 'A member is subject to a sanction.'],
    ['La personne sanctionnée conteste la décision.', 'The sanctioned person contests the decision.'],
    ['Un financeur exige une modification de mission.', 'A funder requires a mission change.'],
    ['Une majorité temporaire veut modifier les objectifs fondamentaux.',
      'A temporary majority wants to change fundamental objectives.'],
    ['L’organisation devient inactive.', 'The organization becomes inactive.'],
    ['L\'organisation devient inactive.', 'The organization becomes inactive.'],
    ['L’organisation doit être dissoute.', 'The organization must be dissolved.'],
    ['L\'organisation doit être dissoute.', 'The organization must be dissolved.'],
    ['Une politique contredit la charte.', 'A policy contradicts the charter.'],
    ['Une délégation générale empiète sur une compétence réservée.',
      'A general delegation encroaches on a reserved power.'],
    ['Les archives ou comptes ne sont plus accessibles.', 'Archives or accounts are no longer accessible.'],
    ['Vérifier la conformité au droit local du pack.', 'Verify conformity with the pack’s local law.'],
    ['Vérifier les seuils et quorums avant usage officiel.', 'Verify thresholds and quorums before official use.'],
    ['Confirmer la destination des actifs en dissolution.', 'Confirm asset destination on dissolution.'],
    ['Relire les compétences réservées avant usage officiel.', 'Re-read reserved powers before official use.'],
    ['Acte constitutif / statuts', 'Articles of incorporation / bylaws'],
    ['Charte / règlement général', 'Charter / general bylaws'],
    ['Règlements internes', 'Internal regulations'],
    ['Procédures opérationnelles', 'Operational procedures'],
    ['Manuel explicatif', 'Explanatory handbook'],
    ['Conseil d’administration', 'Board of directors'],
    ["Conseil d'administration", 'Board of directors'],
    ['Assemblée des membres', "Members' assembly"],
    ['Membres travailleurs', 'Worker members'],
    ['Membres utilisateurs', 'User members'],
    ['Membres de soutien', 'Supporting members'],
    ['mesures conservatoires', 'protective interim measures'],
    ['Loi applicable', 'Applicable law'],
    ['Résolutions', 'Resolutions'],
    ['Politiques', 'Policies'],
  ];

  // Typographie des références d'articles : « art. » en minuscule en milieu de phrase
  // (fr, ca, es, it, pt, nl, ro) ; « Art. » conservé en allemand et en anglais.
  var ART_LOWER = { fr: 1, ca: 1, es: 1, it: 1, pt: 1, nl: 1, ro: 1, gl: 1, eu: 1, oc: 1 };
  function articleTypo(text, lang) {
    var out = String(text);
    if (ART_LOWER[String(lang || '').split('-')[0]]) out = out.replace(/([^.!?\s]\s+|[(\[«“"])Art\.(?=\s?\d)/g, '$1art.');
    return out;
  }

  function polishDisplay(text, lang) {
    if (text == null || text === '') return text;
    text = articleTypo(text, lang || 'fr');
    if (lang === 'fr') return text;
    var out = String(text);
    for (var i = 0; i < FR_EN_DISPLAY.length; i++) {
      if (out.indexOf(FR_EN_DISPLAY[i][0]) !== -1) {
        out = out.split(FR_EN_DISPLAY[i][0]).join(DI.t(lang, FR_EN_DISPLAY[i][1]));
      }
    }
    return out;
  }

  var LEAF_LABELS = {
    fr: {
      'ca-qc': 'Québec (Canada)', 'ca-on': 'Ontario (Canada)', 'ca-bc': 'Colombie-Britannique',
      'ca-ab': 'Alberta', 'ca-mb': 'Manitoba', 'ca-sk': 'Saskatchewan', 'ca-fed': 'Fédéral (Canada)',
      // legacy short ids
      qc: 'Québec (Canada)', on: 'Ontario (Canada)', bc: 'Colombie-Britannique',
      ab: 'Alberta', mb: 'Manitoba', fed: 'Fédéral (Canada)', sk: 'Slovaquie',
      fr: 'France', de: 'Allemagne', es: 'Espagne',
      'us-wy': 'Wyoming (États-Unis)', ar: 'Argentine',
    },
    en: {
      'ca-qc': 'Quebec (Canada)', 'ca-on': 'Ontario (Canada)', 'ca-bc': 'British Columbia',
      'ca-ab': 'Alberta', 'ca-mb': 'Manitoba', 'ca-sk': 'Saskatchewan', 'ca-fed': 'Federal (Canada)',
      qc: 'Quebec (Canada)', on: 'Ontario (Canada)', bc: 'British Columbia',
      ab: 'Alberta', mb: 'Manitoba', fed: 'Federal (Canada)', sk: 'Slovakia',
      fr: 'France', de: 'Germany', es: 'Spain',
      'us-wy': 'Wyoming (United States)', wy: 'Wyoming (United States)',
      ar: 'Argentina', 'us-ca': 'California (United States)',
    },
  };

  function defaultProfile() {
    return {
      default_page_size: 'letter',
      default_language: 'fr',
      article_numbering: 'decimal',
      heading_numbering: 'hierarchical',
      required_sections: [
        'legal_framework',
        'membership',
        'governance',
        'economic_rules',
        'dissolution',
      ],
      adoption_block: true,
      signature_block: true,
      sources_section: true,
      section_order: DEFAULT_SECTION_ORDER.slice(),
      title_template: null,
      local_labels: {},
      mandatory_notices: [],
    };
  }

  function mergeProfile(packProfile) {
    var base = defaultProfile();
    if (!packProfile || typeof packProfile !== 'object') return base;
    var out = Object.assign({}, base, packProfile);
    if (packProfile.section_order && packProfile.section_order.length) {
      out.section_order = packProfile.section_order.slice();
    }
    if (packProfile.required_sections) {
      out.required_sections = packProfile.required_sections.slice();
    }
    if (packProfile.local_labels) {
      out.local_labels = Object.assign({}, packProfile.local_labels);
    }
    // Never allow CSS or render logic in profile
    delete out.css;
    delete out.styles;
    delete out.render;
    delete out.html;
    return out;
  }

  function langBase(lang) {
    var l = String(lang || 'fr').toLowerCase();
    if (l.indexOf('fr') === 0) return 'fr';
    var b = l.split('-')[0];
    // Langue avec table de documents (assets/i18n/doc/<l>.js) : rendue dans cette langue.
    if (DI && DI.tables[b]) return b;
    return 'en';
  }

  /** Dictionnaire d'étiquettes dans la langue l : natif (fr, en) ou anglais traduit par la table. */
  function loc(dict, l) {
    if (dict[l]) return dict[l];
    var en = dict.en || {};
    if (l === 'en' || !DI || !DI.tables[l]) return en;
    var o = {};
    Object.keys(en).forEach(function (k) { o[k] = typeof en[k] === 'string' ? DI.t(l, en[k]) : en[k]; });
    return o;
  }

  function statusLabel(status, lang) {
    var pack = loc(STATUS_LABELS, lang);
    return pack[status] || status;
  }

  function sourceLabel(source, lang) {
    var pack = loc(SOURCE_LABELS, lang);
    return pack[source] || source;
  }

  // Titres choisis par la coop (model.roleTitles), valables pour tout le document en cours.
  var ROLE_TITLES = {};
  // Titres des fonctions dans la langue du document (y compris l'annexe) ; un titre libre reste tel quel.
  var ROLE_TITLE_FR = { chair: 'Présidence', vice_chair: 'Vice-présidence', secretary: 'Secrétariat', treasurer: 'Trésorerie', coordination: 'Coordination', spokesperson: 'Porte-parole', secretary_treasurer: 'Secrétariat-trésorerie' };
  var ROLE_TITLE_EN = { chair: 'Chair', vice_chair: 'Vice-chair', secretary: 'Secretary', treasurer: 'Treasurer', coordination: 'Coordinator', spokesperson: 'Spokesperson', secretary_treasurer: 'Secretary-treasurer' };
  function roleTitleIn(key, lang) {
    var l = langBase(lang || 'en');
    if (l === 'fr') return ROLE_TITLE_FR[key] || key;
    return DI ? DI.t(l, ROLE_TITLE_EN[key] || key) : (ROLE_TITLE_EN[key] || key);
  }
  function localRoleTitles(model, lang) {
    var src = model && model.roleTitleSrc;
    if (!src) return (model && model.roleTitles) || {};
    var o = {};
    Object.keys(src).forEach(function (cid) { var x = src[cid] || {}; o[cid] = x.custom || roleTitleIn(x.key, lang); });
    return o;
  }
  // Voix prépondérante de la présidence selon le pack (form_options.board_roles.casting_vote) :
  // required / default : clause qui la donne, avec l'article ; optional : la coopérative n'en prend pas, choix permis ;
  // prohibited : ni second vote ni voix prépondérante ; unknown ou absent : défaut prudent (égalité = rejet).
  var CASTING_CITATION = {
    'ca-qc': { fr: 'Loi sur les coopératives, RLRQ, c. C-67.2, art. 72 et 93', en: 'Cooperatives Act, CQLR, c. C-67.2, ss. 72 and 93' },
  };
  var CASTING_TEXT = {
    required: 'In case of a tie, the person chairing the meeting has a casting vote, as the law requires ({ref}).',
    'default': 'In case of a tie, the person chairing the meeting has a casting vote, as the law provides ({ref}).',
    optional: 'A tied vote means the motion is rejected. The person chairing the meeting has no casting vote; the law leaves this choice to the co-operative ({ref}).',
    prohibited: 'A tied vote means the motion is rejected. As the law requires ({ref}), the person chairing the meeting has no second or casting vote.',
  };
  function castingVoteRule(leaf, pack) {
    var k = String(leaf || '').toLowerCase();
    if (k === 'qc') k = 'ca-qc';
    if (!pack) {
      var packs = global.MutuaRuntimePacks || {};
      pack = packs[k] || packs[k.toUpperCase()] || null;
    }
    var br = pack && pack.formOptions && pack.formOptions.board_roles;
    var cv = br && br.casting_vote;
    if (!cv || !CASTING_TEXT[cv.mode] || !cv.ref || br.confirmed === false) return { mode: 'unknown', ref: null, source: null };
    return { mode: cv.mode, ref: cv.ref, source: br.source || null };
  }
  function castingVoteClause(leaf, fr, lang, pack) {
    var r = castingVoteRule(leaf, pack);
    if (r.mode === 'unknown') {
      return DI.pickF(fr, 'A tied vote means the motion is rejected. The person in the role of {c} has no casting vote.', { c: humanId('board.chair', lang) });
    }
    var k = String(leaf || '').toLowerCase();
    if (k === 'qc') k = 'ca-qc';
    var cite = CASTING_CITATION[k] ? CASTING_CITATION[k][fr || lang === 'fr' ? 'fr' : 'en'] : (r.source ? r.source + ', ' + r.ref : r.ref);
    return DI.pickF(fr, CASTING_TEXT[r.mode], { ref: cite });
  }

  function humanId(id, lang) {
    if (id == null || id === '') return '—';
    var s = String(id).trim();
    if (ROLE_TITLES[s]) return ROLE_TITLES[s];
    if (s === 'chair' && ROLE_TITLES['board.chair']) return ROLE_TITLES['board.chair'];
    var pack = loc(ID_LABELS, lang);
    if (pack[s]) return pack[s];
    // Cross-lang cleanup: FR labels sometimes leak from engine when doc is EN
    if (lang !== 'fr' && ID_LABELS.en[s]) return ID_LABELS.en[s];
    if (lang !== 'fr' && ID_LABELS.fr[s] && ID_LABELS.en) {
      // reverse-ish: if string is already a French display label mapped in en pack
      if (ID_LABELS.en[s]) return ID_LABELS.en[s];
    }
    // dotted or underscored leftovers → spaced words (last resort)
    if (/^[a-z0-9_.-]+$/i.test(s) && /[._]/.test(s)) {
      return s.replace(/[._]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    }
    return s;
  }

  function territoryLabel(leafId, lang) {
    var id = String(leafId || '').toLowerCase();
    var pack = loc(LEAF_LABELS, lang);
    if (pack[id]) return pack[id];
    if (!id) return lang === 'fr' ? 'Territoire non précisé' : DI.t(lang, 'Territory not set');
    // us-wy → Wyoming-style when unknown: expand common patterns
    if (/^us-[a-z]{2}$/.test(id)) {
      var rpu = (typeof window !== 'undefined' && window.MutuaRuntimePacks) ? window.MutuaRuntimePacks[id] : null;
      var st = (rpu && (rpu.name_en || rpu.name)) || id.slice(3).toUpperCase();
      return lang === 'fr' ? (st + ' (États-Unis)') : DI.t(lang, '{st} (United States)', { st: st });
    }
    // Pays (feuille à code ISO 3166-1 alpha-2) : nom dans la langue du document via Intl.DisplayNames.
    var iso = id === 'uk' ? 'GB' : (/^[a-z]{2}$/.test(id) ? id.toUpperCase() : '');
    if (iso && typeof Intl !== 'undefined' && Intl.DisplayNames) {
      try {
        var dn = new Intl.DisplayNames([lang || 'en'], { type: 'region', fallback: 'none' }).of(iso);
        if (dn) return dn;
      } catch (e) { /* langue non prise en charge : nom publié ci-dessous */ }
    }
    // Nom publié de la feuille (registre) plutôt que son code.
    var rp = (typeof window !== 'undefined' && window.MutuaRuntimePacks) ? window.MutuaRuntimePacks[id] : null;
    if (rp) {
      var nm = (lang === 'fr' && rp.name_fr) || (lang === 'en' && rp.name_en) || rp.name || rp.name_en;
      if (nm) return nm;
    }
    return id.toUpperCase();
  }

  function powerLabel(p, lang) {
    if (!p) return '—';
    if (p.label) return p.label;
    return humanId(p.id, lang);
  }

  function plural(n, one, many, cap) {
    var w = (Number(n) > 1 ? many : one);
    return n + (cap ? '-' + w.replace(/s$/, '') : ' ' + w);
  }

  /** Bloc de signature des membres fondateurs (nom, parts souscrites). */
  function foundersSignatures(founders, fr) {
    if (!Array.isArray(founders) || !founders.length) return [];
    return [{ type: 'h2', title: DI.pick(fr, 'Founding members') }].concat(founders.map(function (f) {
      var shares = f.shares != null ? '    ' + DI.pickF(fr, 'Shares subscribed: {n}', { n: f.shares }) : '';
      return { type: 'p', text: f.name + shares + '    ' + DI.pick(fr, 'Signature: ____________') };
    }));
  }

  function quorumLine(m, fr) {
    if (m.quorumFraction == null) return DI.pick(fr, 'Quorum: —');
    var pct = Math.round(m.quorumFraction * 100) + ' %';
    if (m.quorumMinMembers) {
      return DI.pickF(fr, 'Quorum: {pct}% of members or {n} members, whichever is fewer', { pct: Math.round(m.quorumFraction * 100), n: m.quorumMinMembers })
        + (m.quorumFloorMembers ? DI.pickF(fr, ', and never fewer than {n} members', { n: m.quorumFloorMembers }) : '');
    }
    if (m.quorumOfSeats) {
      return DI.pick(fr, 'Quorum: a majority of directors');
    }
    return DI.pickF(fr, 'Quorum: {pct}%', { pct: Math.round(m.quorumFraction * 100) });
  }

  function thresholdLabel(t, lang) {
    var fr = lang === 'fr';
    var v = Number(t.value);
    if (Math.abs(v - 0.6667) < 0.01) return DI.pick(fr, 'two thirds of votes');
    if (Math.abs(v - 0.75) < 0.01) return DI.pick(fr, 'three quarters of votes');
    if (v) return (DI.pick(fr, 'at least ')) + Math.round(v * 100) + (DI.pick(fr, '% of votes'));
    return humanId(t.type, lang);
  }

  function yesNo(v, fr) {
    return v ? (DI.pick(fr, 'yes')) : (DI.pick(fr, 'no'));
  }

  function localizedDate(iso, lang) {
    try {
      var d = iso ? new Date(iso) : new Date();
      return d.toLocaleDateString(lang === 'fr' ? 'fr-CA' : lang === 'en' ? 'en-CA' : lang, {
        year: 'numeric', month: 'long', day: 'numeric',
      });
    } catch (e) {
      return iso || '';
    }
  }

  function titleFor(identity, profile, lang, packMeta) {
    var name = (identity && (identity.legalName || identity.displayName)) ||
      (lang === 'fr' ? 'la coopérative' : DI.t(lang, 'the co-operative'));
    var tpl = (packMeta && packMeta.masterDocumentTitleTemplate) ||
      profile.title_template ||
      '{name}';
    return String(tpl).replace(/\{name\}/g, name);
  }

  function dedupeStrings(items) {
    var seen = {};
    var out = [];
    (items || []).forEach(function (s) {
      var k = String(s || '').trim().toLowerCase();
      if (!k || seen[k]) return;
      seen[k] = true;
      out.push(s);
    });
    return out;
  }

  function node(id, kind, props) {
    return Object.assign({ id: id, kind: kind }, props || {});
  }

  /**
   * Build canonical document tree from structured modules.
   * Renderers must consume this tree only — no independent section logic.
   */
  var NOTICE_EN = [
    'Mutua prepared this document automatically from your answers and the public laws of the chosen territory.',
    'It is not legal advice and does not replace advice from a professional. Have it reviewed before any official filing.',
    'Applicable law always prevails over this document. No compliance is certified automatically.',
  ];
  /** Langues de l'avis : langue locale (si une table existe), puis fr, puis en, sans doublon. */
  function noticeLangs(local) {
    var out = [];
    [String(local || 'en').toLowerCase().split('-')[0], 'fr', 'en'].forEach(function (l) {
      if (l !== 'en' && DI.t(l, NOTICE_EN[0]) === NOTICE_EN[0]) return;
      if (out.indexOf(l) < 0) out.push(l);
    });
    return out;
  }

  function assemble(modules, options) {
    options = options || {};
    var modulesIn = modules || {};
    var model = options.model || {};
    var packMeta = options.packMeta || modulesIn.provenance || {};
    var profile = mergeProfile(options.documentProfile || packMeta.document_profile || model.document_profile);
    var lang = langBase(options.lang || profile.default_language || packMeta.language || 'en');
    // Official territory language (may differ from render template lang fr|en)
    var documentLanguage = langBase(
      options.documentLanguage || packMeta.uiLang || packMeta.language || lang
    );
    var fr = lang === 'fr';
    var pageFormat = options.pageFormat || packMeta.pageFormat || profile.default_page_size || 'letter';
    var docStatus = options.documentStatus || 'design_draft';
    if (DOCUMENT_STATUSES.indexOf(docStatus) < 0) docStatus = 'design_draft';
    var docVersion = options.documentVersion || '1.0.0';
    var generatedAt = packMeta.generatedAt || new Date().toISOString();
    var versionHistory = options.versionHistory || [
      {
        version: docVersion,
        date: generatedAt,
        change: DI.pick(fr, 'Studio generation'),
        body: '',
        vote: '',
        effectiveDate: '',
        replaces: '',
        attestation: '',
      },
    ];

    var identity = (modulesIn.designSummary && modulesIn.designSummary.identity) || model.identity || {};
    var mission = (modulesIn.designSummary && modulesIn.designSummary.mission) || model.mission || {};
    var title = titleFor(identity, profile, lang, packMeta);
    var statusText = statusLabel(docStatus, lang);
    var isAdopted = docStatus === 'adopted';

    var sectionDefs = buildSectionContent({
      modules: modulesIn,
      model: model,
      packMeta: packMeta,
      profile: profile,
      lang: lang,
      localLang: options.localLang || documentLanguage,
      fr: fr,
      identity: identity,
      mission: mission,
      title: title,
      statusText: statusText,
      docStatus: docStatus,
      isAdopted: isAdopted,
      docVersion: docVersion,
      generatedAt: generatedAt,
      pageFormat: pageFormat,
      versionHistory: versionHistory,
    });

    // Ensure required sections exist (at least stubs)
    (profile.required_sections || []).forEach(function (sid) {
      if (!sectionDefs[sid]) {
        sectionDefs[sid] = {
          id: sid,
          title: sid,
          blocks: [
            { type: 'callout', source: 'open_question', label: sourceLabel('open_question', lang),
              text: DI.pick(fr, 'Section required by the jurisdiction profile — content to complete.') },
          ],
        };
      }
    });

    var order = profile.section_order && profile.section_order.length
      ? profile.section_order.slice()
      : DEFAULT_SECTION_ORDER.slice();
    // Always include cover/notice/exec/toc early if missing
    // Sections retirées : avertissements hors de la page d'avis (page 2).
    order = order.filter(function (sid) { return REMOVED_SECTIONS.indexOf(sid) < 0; });
    ['cover', 'notice', 'executive_summary', 'toc'].forEach(function (must, i) {
      if (order.indexOf(must) < 0) order.splice(i, 0, must);
    });
    // Protections anti-capture : toujours présentes, après les règles de réunion.
    if (order.indexOf('anti_capture') < 0) {
      var at = order.indexOf('meetings');
      order.splice(at >= 0 ? at + 1 : order.length, 0, 'anti_capture');
    }

    var sections = [];
    var num = 0;
    order.forEach(function (sid) {
      var def = sectionDefs[sid];
      if (!def) return;
      var isAnnex = sid.indexOf('annex_') === 0;
      var isFront = sid === 'cover' || sid === 'toc' || sid === 'notice' || sid === 'executive_summary';
      var number;
      if (isFront) {
        number = '';
      } else if (isAnnex) {
        number = 'A' + (sections.filter(function (s) { return s.isAnnex; }).length + 1);
      } else {
        number = String(++num);
      }
      sections.push({
        id: sid,
        number: number,
        title: def.title,
        isAnnex: isAnnex,
        isFront: isFront,
        blocks: (def.blocks || []).map(function (b) {
          return b && b.type === 'h2' && b.n && number ? Object.assign({}, b, { n: number + '.' + b.n }) : b;
        }),
        crossRef: def.crossRef || null,
        part: PART_BEFORE[sid] ? DI.pick(fr, PART_BEFORE[sid]) : '',
      });
    });

    // TOC: number + title only (render as plain list — not <ol> + number again)
    var tocItems = [];
    sections.forEach(function (s) {
      if (s.part) tocItems.push({ n: '', title: s.part, part: true });
      if (!s.isFront) tocItems.push({ n: s.number, title: s.title });
    });
    var crossRefs = {};
    sections.forEach(function (s) {
      crossRefs[s.id] = { number: s.number, title: s.title };
    });

    // Inject TOC items into toc section
    sections.forEach(function (s) {
      if (s.id === 'toc') {
        s.blocks = [
          { type: 'toc', title: DI.pick(fr, 'Contents'), items: tocItems },
        ];
      }
      // Resolve cross-ref placeholders in text (including power matrix cells)
      s.blocks = (s.blocks || []).map(function (b) {
        function resolve(text) {
          if (!text || text.indexOf('{{ref:') < 0) return text;
          return text.replace(/\{\{ref:([a-z0-9_]+)\}\}/g, function (_, id) {
            var r = crossRefs[id];
            return r ? DI.pickF(fr, 'article {n}, “{t}”', { n: r.number, t: r.title }) : id;
          });
        }
        if (b.type === 'p' || b.type === 'note' || b.type === 'callout') {
          b = Object.assign({}, b);
          b.text = resolve(b.text);
        } else if (b.type === 'kv' && b.rows) {
          b = Object.assign({}, b, {
            rows: b.rows.map(function (row) {
              return [resolve(row[0]), resolve(row[1])];
            }),
          });
        } else if (b.type === 'ul' && b.items) {
          b = Object.assign({}, b, {
            items: b.items.map(function (it) { return resolve(it); }),
          });
        } else if ((b.type === 'table' || b.type === 'facts') && b.rows) {
          b = Object.assign({}, b, {
            rows: b.rows.map(function (row) { return row.map(resolve); }),
          });
        }
        return b;
      });
    });

    // Flatten to renderer blocks (canonical tree)
    var blocks = [];
    sections.forEach(function (s) {
      if (s.id === 'cover') {
        (s.blocks || []).forEach(function (b) { blocks.push(b); });
        return;
      }
      if (s.id === 'toc') {
        (s.blocks || []).forEach(function (b) { blocks.push(b); });
        return;
      }
      if (s.id === 'notice') {
        // Crédit de conception : une seule fois, en bas de la page 2 (jamais dans le pied ni la couverture).
        blocks.push({
          type: 'legalNotice',
          title: s.title,
          paragraphs: (s.blocks || []).map(function (b) { return b && (b.type === 'h2' ? b.title : b.text); }).filter(Boolean),
          // Indices des sous-titres (avis dans les autres langues), stylés en sous-titre partout.
          subheads: (s.blocks || []).filter(function (b) { return b && (b.type === 'h2' ? b.title : b.text); })
            .reduce(function (acc, b, k) { if (b.type === 'h2') acc.push(k); return acc; }, []),
          credit: DOC_BRAND.creditLine(lang),
        });
        return;
      }
      if (s.part) blocks.push({ type: 'part', title: s.part });
      blocks.push({ type: 'h1', n: s.number, title: s.title, sectionId: s.id, front: s.isFront });
      (s.blocks || []).forEach(function (b) { blocks.push(b); });
    });

    // Pied : « Mutua » seulement (repris en bas de chaque page du PDF, avec le numéro de page).
    var footerLines = [DOC_BRAND.footer(new Date(), lang)];
    blocks.push({ type: 'docFooter', lines: footerLines });

    return {
      schemaVersion: '1.0.0',
      kind: 'mutua-governance-master-document',
      lang: lang,
      documentLanguage: documentLanguage,
      title: title,
      pageFormat: pageFormat === 'a4' ? 'a4' : 'letter',
      documentStatus: docStatus,
      documentStatusLabel: statusText,
      documentVersion: docVersion,
      profile: {
        default_page_size: profile.default_page_size,
        default_language: profile.default_language,
        required_sections: profile.required_sections,
        heading_numbering: profile.heading_numbering,
      },
      meta: {
        organizationName: identity.legalName || identity.displayName || '',
        leafId: packMeta.leafId || model.jurisdictionLeafId || '',
        packVersion: packMeta.packVersion || packMeta.leafVersion || '',
        leafVersion: packMeta.leafVersion || packMeta.packVersion || '',
        specVersion: packMeta.specVersion || '1.0.0',
        grade: packMeta.grade || '',
        packHash: packMeta.contentHash || packMeta.packHash || '',
        sourceCommit: packMeta.sourceCommit || '',
        lastVerified: packMeta.lastVerified || '',
        generatedAt: generatedAt,
        language: lang,
        status: docStatus,
        statusLabel: statusText,
        version: docVersion,
        pageFormat: pageFormat === 'a4' ? 'a4' : 'letter',
        adopted: isAdopted,
      },
      sections: sections,
      crossRefs: crossRefs,
      blocks: blocks,
      /** Internal modules — technical only */
      modules: modulesIn,
      versionHistory: versionHistory,
    };
  }

  function buildSectionContent(ctx) {
    var fr = ctx.fr;
    var lang = ctx.lang;
    var modules = ctx.modules;
    var model = ctx.model;
    ROLE_TITLES = localRoleTitles(model, lang);
    var packMeta = ctx.packMeta;
    // Loi à plusieurs versions officielles (ex. CH : OR / CO / CO) : nom dans la langue du document.
    var LNg = (typeof window !== 'undefined' && window.MutuaLawNames) || null;
    var lnId = packMeta && String(packMeta.jurisdiction || packMeta.leafId || '').toLowerCase();
    if (LNg && lnId && LNg.names[lnId] && typeof LNg.names[lnId] === 'object' && LNg.names[lnId][String(lang || '').split('-')[0]]) {
      packMeta = Object.assign({}, packMeta, { lawName: LNg.lawName(lnId, lang, packMeta.lawName) });
    }
    var identity = ctx.identity;
    var mission = ctx.mission;
    var out = {};
    var SV = (typeof window !== 'undefined' && window.MutuaSurvival) ||
      (typeof require === 'function' ? (function () { try { return require('./mutua-survival-defaults.js'); } catch (e) { return null; } })() : null);
    var S = (packMeta && packMeta.survival) || (SV ? SV.resolve(packMeta && (packMeta.leafId || packMeta.jurisdiction)) : null);

    function CO(source, text) {
      void sourceLabel; return { type: 'callout', source: source, label: '', text: text };
    }
    function P(text) { return { type: 'p', text: text }; }
    function sameText(hay, needle) {
      var n = function (t) { return String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); };
      return !!n(needle) && n(hay).indexOf(n(needle)) >= 0;
    }
    function UL(items) { return { type: 'ul', items: dedupeStrings(items) }; }
    function OL(items) { return { type: 'ol', items: items }; }
    function H2(n, title) { return { type: 'h2', n: n, title: title }; }

    var territory = territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang);
    var orgName = identity.legalName || identity.displayName || DI.pick(fr, 'the co-operative');
    var bodies = (modules.designSummary && modules.designSummary.bodies) || model.bodies || [];
    var powers = (modules.powerMatrix && modules.powerMatrix.powers) || [];
    var members = (modules.designSummary && modules.designSummary.memberClasses) || model.memberClasses || [];
    var meetings = (modules.charter && modules.charter.meetingRules) || model.meetingRules || [];
    var gaRule = meetings.filter(function (m) { return /^(ga|general_assembly)$/.test(m.bodyId || m.id || ''); })[0];
    var boardRule = meetings.filter(function (m) { return /^board$/.test(m.bodyId || m.id || ''); })[0];
    var board = bodies.filter(function (b) { return /board/.test(b.canonical_id || b.id || ''); })[0] || {};
    var cont = (modules.continuityPlan && modules.continuityPlan.continuity) || model.continuity || {};
    var ac = model.antiCapture || {};
    var term0 = cont.termYears || 2;
    var maxCons = ac.maxConsecutiveTerms || cont.maxConsecutiveTerms || 2;
    var agmMonths = (S && S.agmMonths) || 4;

    function boardSizeLine(n) {
      if (!n) return DI.pick(fr, 'The members’ assembly elects the board and sets its size.');
      if (Number(n) === 1) return DI.pick(fr, 'The co-operative has a single director, elected by the members’ assembly.');
      return DI.pickF(fr, 'The board has {n} members, elected by the members’ assembly.', { n: n });
    }
    function classLine(m) {
      return (m.legal_label || m.organization_label || humanId(m.canonical_id || m.id, lang)) + ' — ' +
        (m.voting === false ? DI.pick(fr, 'without a vote') : DI.pick(fr, 'with a vote'));
    }

    out.cover = {
      title: 'cover',
      blocks: [{
        type: 'docHeader',
        series: ctx.isAdopted
          ? DI.pick(fr, 'Statutes and bylaws')
          : DI.pick(fr, 'Statutes and bylaws — to adopt at the founding assembly'),
        title: ctx.title,
        subtitle: territory,
        meta: [
          [DI.pick(fr, 'Registered office'), identity.registeredOfficeCity || '—'],
          [DI.pick(fr, 'Applicable law'), packMeta.lawName || '—'],
          [DI.pick(fr, 'Date'), localizedDate(ctx.generatedAt, lang)],
        ],
        draftBanner: !ctx.isAdopted,
      }],
    };

    // Seule page d'avis juridique du document : page 2, juste après la couverture.
    out.notice = {
      title: DI.pick(fr, 'Legal notice'),
      blocks: noticeLangs(ctx.localLang || lang).reduce(function (acc, l, i) {
        // Avis toujours en langue locale, puis français, puis anglais (sans doublon).
        if (l !== lang) acc.push(H2('', DI.t(l, 'Legal notice')));
        NOTICE_EN.forEach(function (en) { acc.push(P(DI.t(l, en))); });
        return acc;
      }, []),
    };

    // Votre coop en bref : une page, sans jargon.
    out.executive_summary = {
      title: DI.pick(fr, 'Your co-op at a glance'),
      blocks: [
        { type: 'facts', rows: [
          [DI.pick(fr, 'Name'), orgName],
          [DI.pick(fr, 'Place'), [identity.registeredOfficeCity, territory].filter(Boolean).join(', ')],
          packMeta.lawName ? [DI.pick(fr, 'Law'), packMeta.lawName] : null,
          [DI.pick(fr, 'Mission'), (mission && mission.statement) || DI.pick(fr, 'Set by the founding assembly.')],
          members.length ? [DI.pick(fr, 'Members'), members.map(classLine).join(' · ')] : null,
          [DI.pick(fr, 'Board'), boardSizeLine(board.sizeTarget)],
          gaRule && gaRule.noticeDays != null
            ? [DI.pick(fr, 'Assembly'), DI.pickF(fr, 'Called at least {n} days ahead; annual meeting within {m} months of year end.', { n: gaRule.noticeDays, m: agmMonths })]
            : null,
        ].filter(Boolean) },
        H2('', DI.pick(fr, 'What protects your co-op')),
        UL([
          DI.pick(fr, 'Each member has one vote, whatever the money invested.'),
          DI.pick(fr, 'No one keeps power because they founded the co-op: every seat is elected.'),
          DI.pickF(fr, 'Directors serve at most {max} terms in a row.', { max: maxCons }),
          DI.pick(fr, 'Big changes need a large majority: two thirds for the mission or the bylaws, three quarters to dissolve.'),
          S && S.assetLockLaw && S.assetLockLaw.membersShare ? DI.pick(fr, 'The reserve is not shared among members while the co-op operates; on dissolution, the law decides.') : DI.pick(fr, 'The reserve and the remaining assets are never shared among members.'),
        ]),
        H2('', DI.pick(fr, 'Next steps')),
        OL(DI.pickAll(fr, [
          'Read this document together and adjust it if needed.',
          'Hold the founding assembly: adopt the statutes, elect the board, sign (article on adoption).',
          'File the statutes with the co-operative registry and open the bank account.',
        ]).map(function (x, i) { return i === 2 ? nationalText(packMeta.nationalLaw && packMeta.nationalLaw.registration) || x : x; })),
      ],
    };

    out.toc = { title: DI.pick(fr, 'Contents'), blocks: [] };

    var vocab = (modules.memberHandbook && modules.memberHandbook.vocabulary) ||
      (modules.designSummary && modules.designSummary.roles) || [];
    var vocabRows = (vocab || []).map(function (v) {
      var rk = String(v.canonical || v.canonical_id || '').replace(/^board\./, '');
      var legal = ROLE_TITLE_EN[rk] ? roleTitleIn(rk, lang) : (v.legal || v.legal_label || humanId(v.canonical || v.canonical_id, lang));
      if (ROLE_TITLE_EN[rk] && ROLE_TITLES[v.canonical || v.canonical_id]) v = Object.assign({}, v, { organization_label: ROLE_TITLES[v.canonical || v.canonical_id] });
      var org = v.organization || v.organization_label || '';
      if (!org || org === legal) return null;
      return [legal, org];
    }).filter(Boolean);
    out.identity_mission = {
      title: DI.pick(fr, 'Name, office and mission'),
      blocks: [
        P(DI.pickF(fr, 'The co-operative is called {name}. Its registered office is in {city}, {territory}.', {
          name: String(orgName).replace(/\.$/, ''), city: identity.registeredOfficeCity || '—', territory: territory })),
        // L'activité saisie n'est pas répétée si la mission la cite déjà.
        identity.sector && !sameText((mission && mission.statement) || '', identity.sector)
          ? P(DI.pickF(fr, 'Its activity: {a}.', { a: String(identity.sector).trim().replace(/[.!]+$/, '') })) : null,
        { type: 'mission', text: (mission && mission.statement) || DI.pick(fr, 'The founding assembly writes the mission.') },
        P(DI.pick(fr, 'Only the members’ assembly can change the mission (see {{ref:amendments}}).')),
      ].filter(Boolean).concat(vocabRows.length
        ? [
          H2('1', DI.pick(fr, 'Names used inside the co-op')),
          { type: 'table', head: [DI.pick(fr, 'Legal term'), DI.pick(fr, 'Name used inside')], rows: vocabRows },
          P(DI.pick(fr, 'Official filings use the legal term.')),
        ]
        : []),
    };

    // SCE : loi de l'État du siège (règlement (CE) no 1435/2003, art. 8), règles sourcées de la feuille.
    /** Texte d'une règle de la loi nationale (form_options.national_law), dans la langue du document. */
    function nationalText(r) {
      if (!r) return '';
      return r[lang] || (fr && r.fr) || (lang === 'en' ? r.en : '') || '';
    }
    function nationalBlocks(nl) {
      if (!nl || !nl.rules) return [];
      return nl.rules.map(function (r) { var s = nationalText(r); return s ? P(r.ref ? s.replace(/\.$/, '') + ' (' + r.ref + ').' : s) : null; }).filter(Boolean);
    }

    function seatBlocks(seat) {
      if (!seat || !seat.law) return [];
      var L = function (r) { return (fr && r.fr) || r.en || ''; };
      var name = (fr && seat.name_fr) || seat.name_en || seat.code;
      var out2 = [P((fr ? 'Siège : ' : 'Registered office: ') + name + '. ' +
        (fr ? 'En complément du règlement, la loi de l’État du siège s’applique (art. 8) : ' : 'In addition to the Regulation, the law of the seat state applies (art. 8): ') +
        seat.law + (seat.citation ? ' (' + seat.citation + ')' : '') + '.')];
      if (seat.url) out2.push(P((fr ? 'Texte officiel de la loi du siège : ' : 'Official text of the seat-state law: ') + seat.url));
      (seat.eu_rules || []).concat(seat.rules || []).forEach(function (r) {
        var s = L(r); if (s) out2.push(P(s + (r.ref ? ' (' + r.ref + ')' : '')));
      });
      return out2;
    }

    out.legal_framework = {
      title: DI.pick(fr, 'Applicable law'),
      blocks: [
        packMeta.lawName ? P(DI.pickF(fr, 'Applicable law: {law}.', { law: packMeta.lawName })) : null,
        packMeta.officialSource || packMeta.sourceUrl
          ? P(DI.pick(fr, 'Official text: ') + (packMeta.officialSource || packMeta.sourceUrl))
          : null,
        P(DI.pickF(fr, 'Text consulted on {d}.', { d: localizedDate(ctx.generatedAt, lang) })),
      ].filter(Boolean).concat(seatBlocks(packMeta.seat)).concat(nationalBlocks(packMeta.nationalLaw)).concat((ctx.profile.mandatory_notices || []).map(function (n) {
        return CO('local_law', n);
      })),
    };

    out.membership = {
      title: DI.pick(fr, 'Members'),
      blocks: members.length
        ? [P(DI.pick(fr, 'The co-operative has these member categories:')), UL(members.map(classLine))]
        : [P(DI.pick(fr, 'The founding assembly sets the member categories.'))],
    };

    var gaBlocks = [];
    if (gaRule) {
      gaBlocks.push(UL([
        gaRule.noticeDays != null ? DI.pickF(fr, 'Notice of meeting: at least {n} days.', { n: gaRule.noticeDays }) : null,
        quorumLine(gaRule, fr),
        gaRule.alternateConvocationRole
          ? DI.pickF(fr, 'If the person in the role of {c} does not call the meeting, it is called by: {r}.', { c: humanId('board.chair', lang), r: humanId(gaRule.alternateConvocationRole, lang) })
          : null,
        gaRule.proxy
          ? DI.pick(fr, 'A member who cannot attend may give a written proxy to another member. Each person may hold at most one proxy.')
          : null,
        gaRule.reconveneDays
          ? DI.pickF(fr, 'If quorum is not reached, the assembly is called again within {n} days. At the third meeting called for the same agenda, the members present may decide. Amending the charter or removing a director still requires at least {p}% of members present.', { n: gaRule.reconveneDays, p: Math.round((gaRule.quorumProtectedFraction || 0.2) * 100) })
          : null,
      ].filter(Boolean)));
    }
    gaBlocks.push(P(DI.pickF(fr, 'The annual meeting is held within {n} months after the financial year ends, or within the legal deadline if shorter. The board presents the financial statements there. Members also receive a simple financial report at least twice a year.', { n: agmMonths })));
    out.meetings = { title: DI.pick(fr, 'Members’ assembly'), blocks: gaBlocks };

    var boardItems = [
      boardRule && boardRule.noticeDays != null ? DI.pickF(fr, 'Board meetings: notice of at least {n} days.', { n: boardRule.noticeDays }) : null,
      boardRule ? quorumLine(boardRule, fr) : null,
      DI.pick(fr, 'Director term: ') + plural(term0, DI.pick(fr, 'year'), DI.pick(fr, 'years')) + '.',
      cont.staggeredElections ? DI.pick(fr, 'Elections are staggered: about half of the board is elected each year.') : null,
      cont.noCandidateRule && cont.noCandidateRule.cooptationDays
        ? DI.pickF(fr, 'If no one runs for a board seat, the board appoints a member within {n} days. The next assembly confirms this choice or holds an election. Until then, a director may temporarily hold two roles.', { n: cont.noCandidateRule.cooptationDays })
        : null,
    ].filter(Boolean);
    var vacancy = (cont.vacancyRules || []).map(function (v) {
      if (v.trigger === 'chair' && v.appointmentAuthority === 'board') {
        return DI.pickF(fr, 'If the role of {c} becomes vacant, the board appoints a replacement until the next assembly.', { c: humanId('board.chair', lang) });
      }
      if (v.trigger === 'majority_board' && v.appointmentAuthority === 'general_assembly' && v.assemblyWithinDays) {
        return DI.pickF(fr, 'If more than half of the board seats become vacant, a members’ assembly is called within {n} days to fill them.', { n: v.assemblyWithinDays });
      }
      var VS = {
        'single|board': 'If a board seat becomes vacant, the board appoints a replacement until the next assembly.',
        'majority_board|general_assembly': 'If more than half of the board seats become vacant, a members’ assembly is called to fill them.',
      }[v.trigger + '|' + v.appointmentAuthority];
      if (VS) return DI.pick(fr, VS);
      return DI.pickF(fr, '{t} vacant: filled by {a} until the next assembly.', { t: humanId(v.trigger, lang), a: humanId(v.appointmentAuthority, lang) });
    });
    // Postes du conseil : titres choisis, postes imposés par la loi, cumuls interdits.
    var roleList = (model.roles || []).filter(function (r) { return r && r.canonical_id && /^board\./.test(r.canonical_id); });
    var officerBlocks = [];
    if (roleList.length) {
      officerBlocks.push(P(DI.pickF(fr, 'The board chooses among its directors: {list}.', { list: roleList.map(function (r) { return humanId(r.canonical_id, lang); }).join(', ') })));
      var reqRoles = roleList.filter(function (r) { return r.requiredByLaw; });
      if (reqRoles.length) {
        var reqList = reqRoles.map(function (r) { return humanId(r.canonical_id, lang) + (r.lawRef ? ' (' + r.lawRef + ')' : ''); }).join(', ');
        officerBlocks.push(P(model.boardRolesLaw && model.boardRolesLaw.confirmed
          ? DI.pickF(fr, 'Required by law: {list}.', { list: reqList })
          : DI.pickF(fr, 'Required by these rules: {list}.', { list: reqList })));
      }
      (model.incompatibleRoleIds || model.incompatibleRoles || []).forEach(function (pair) {
        var a = model.incompatibleRoleIds ? humanId(pair[0], lang) : pair[0];
        var b2 = model.incompatibleRoleIds ? humanId(pair[1], lang) : pair[1];
        officerBlocks.push(P(DI.pickF(fr, 'These roles can never be held by the same person, even temporarily: {a} and {b}.', { a: a, b: b2 })));
      });
    }
    var otherSeats = Number(board.sizeTarget || 0) - roleList.length;
    if (otherSeats > 0) {
      officerBlocks.push(P(DI.pickF(fr, 'Other board seats ({n}): {t}.', { n: otherSeats, t: model.otherSeatsTitle || DI.pick(fr, 'Director') })));
    }
    if (model.generalManager) {
      officerBlocks.push(P(DI.pick(fr, 'The co-operative may have a general manager who is not a director. The general meeting hires the general manager on the board’s recommendation, after a selection committee. The general manager attends board meetings without being a member and without a vote, and reports to the board.')));
    }
    out.governance = {
      title: DI.pick(fr, 'Board of directors'),
      blocks: [
        P(boardSizeLine(board.sizeTarget)),
        P(DI.pick(fr, 'The board runs day-to-day affairs. It cannot use the powers reserved to the assembly.')),
      ].concat(officerBlocks).concat([
        UL(boardItems),
        vacancy.length ? H2('1', DI.pick(fr, 'Vacant seats')) : null,
        vacancy.length ? UL(vacancy) : null,
        H2(vacancy.length ? '2' : '1', DI.pick(fr, 'Training and handover')),
        P(DI.pickF(fr, 'Each new director completes a short training within {n} months of election (roles, finances, conflicts of interest, co-operative principles) and receives the articles, the by-laws and the latest financial statements.', { n: (S && S.boardTrainingMonths) || 6 })),
        cont.archiveCustodyRole || cont.digitalAccessTransfer || cont.bankingAuthorityTransfer
          ? P(DI.pickF(fr, 'Archives are kept by: {r}. When a director leaves, bank and online access are handed over to the board.', { r: humanId(cont.archiveCustodyRole || 'board.secretary', lang) }))
          : null,
      ]).filter(Boolean),
    };

    var jurLeaf = (packMeta && (packMeta.leafId || packMeta.jurisdiction)) || model.jurisdictionLeafId || '';
    out.anti_capture = {
      title: DI.pick(fr, 'Protections against capture'),
      blocks: [
        P(DI.pick(fr, 'These rules prevent any person or small group, founders included, from taking control of the co-operative.')),
        UL([
          DI.pick(fr, 'One member, one vote, regardless of the number of shares held.'),
          DI.pick(fr, 'The assembly elects every director. No seat is reserved, founders included.'),
          DI.pick(fr, 'Any special powers of the founders end at the first annual meeting.'),
          DI.pickF(fr, Number(term0) > 1
            ? '{n}-year terms; at most {max} consecutive terms, then a break of at least one year.'
            : '{n}-year term; at most {max} consecutive terms, then a break of at least one year.', { n: term0, max: maxCons }),
          castingVoteClause(jurLeaf, fr, lang),
          DI.pickF(fr, 'The person in the role of {c} cannot force a vote. An item requested by the board or by 10% of members goes on the agenda.', { c: humanId('board.chair', lang) }),
          DI.pick(fr, 'Amending the mission or the bylaws requires two thirds of votes cast at the assembly; dissolution or conversion into another type of company requires three quarters.'),
        ]),
      ],
    };

    var fins = model.financialControls || [];
    var dual = fins.some(function (f) { return f.dualSignature; });
    var mn = 0;
    var shareBlock = (function () {
      var sh = identity.shares || {};
      var val = Number(String(sh.value == null ? '' : sh.value).replace(',', '.'));
      if (!(val > 0)) return null;
      var cnt = Math.max(1, Math.floor(Number(sh.count) || 1));
      function money(x, cur) {
        try { return cur ? new Intl.NumberFormat(lang, { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', maximumFractionDigits: x % 1 ? 2 : 0 }).format(x) : String(x); }
        catch (e) { return String(x) + (cur ? ' ' + cur : ''); }
      }
      var cur = sh.currency || '';
      var txt = DI.pickF(fr, cnt > 1
        ? 'Each member subscribes {n} shares with a par value of {v} each, that is {t}.'
        : 'Each member subscribes {n} share with a par value of {v}.', { n: cnt, v: money(val, cur), t: money(val * cnt, cur) });
      var cm = identity.capitalMin;
      if (cm && Number(cm.value) > 0) {
        txt += ' ' + DI.pickF(fr, 'The share capital is at least {m}, fully subscribed and paid up ({law}, {art}).', {
          m: money(Number(cm.value), cm.currency || cur), law: packMeta.lawName || '', art: String(cm.article || '').replace(/^Art\./, 'art.') }).replace(' (, )', '').replace('(, ', '(').replace(', )', ')');
      }
      return txt;
    })();
    out.economic_rules = {
      title: DI.pick(fr, 'Money and reserves'),
      blocks: [
        shareBlock ? H2(String(++mn), DI.pick(fr, 'Member shares')) : null,
        shareBlock ? P(shareBlock) : null,
        S && SV ? H2(String(++mn), DI.pick(fr, 'Indivisible reserve')) : null,
        S && SV ? P(SV.reserveSentence(S, fr)) : null,
        S && SV ? H2(String(++mn), DI.pick(fr, 'Share redemption')) : null,
        S && SV ? P(SV.redemptionSentence(S, fr)) : null,
        H2(String(++mn), DI.pick(fr, 'Budget and signatures')),
        P(dual
          ? DI.pick(fr, 'The board adopts a budget each year. Every payment needs two signatures.')
          : DI.pick(fr, 'The board adopts a budget each year and decides who may sign payments.')),
      ].filter(Boolean),
    };

    var dp = model.dueProcess || {};
    var discAppealPanel = dp.disciplinary && dp.disciplinary.appealBody === 'panel';
    var removal = dp.removal || null;
    out.due_process = {
      title: DI.pick(fr, 'Conflicts of interest and discipline'),
      blocks: [
        H2('1', DI.pick(fr, 'Conflict of interest policy')),
        UL(DI.pickAll(fr, ['Each director declares in writing, every year, interests that could conflict with the co-operative’s.', 'A person with a conflict declares it, leaves the discussion and does not vote.', 'The minutes record the declaration and the withdrawal.', 'A contract with a director or a relative is approved by the board without that person, at market terms.'])),
        H2('2', DI.pick(fr, 'Settling disputes')),
        OL(DI.pickAll(fr, ['Direct discussion between the people involved.', 'Mediation by a neutral person or by the federation.', 'Decision by the assembly or arbitration.'])),
        P(DI.pick(fr, 'Graduated sanctions: warning, then suspension, then expulsion by the assembly. The member always has the right to be heard.')),
        H2('3', DI.pick(fr, 'A fair procedure')),
        P(discAppealPanel
          ? DI.pick(fr, 'Before any sanction, the member receives the facts in writing, has time to answer and is heard by a neutral decision-maker. The decision is written, gives its reasons and fits the fault. The member can appeal it to a panel of 3 members who do not sit on the board. The file stays confidential and is kept.')
          : DI.pick(fr, 'Before any sanction, the member receives the facts in writing, has time to answer and is heard by a neutral decision-maker. The decision is written, gives its reasons and fits the fault. The member can appeal it to the assembly. The file stays confidential and is kept.')),
        removal && removal.noticeDays
          ? H2('4', DI.pick(fr, 'Removing a director'))
          : null,
        removal && removal.noticeDays
          ? P(DI.pickF(fr, 'A director may be removed by two thirds of votes cast at an assembly, after written notice of at least {n} days and after being heard.', { n: removal.noticeDays }))
          : null,
      ].filter(Boolean),
    };

    var em = (modules.internalBylaws && modules.internalBylaws.emergency) || model.emergency || {};
    out.emergency = {
      title: DI.pick(fr, 'Emergencies'),
      blocks: em.enabled
        ? [
          P(DI.pick(fr, 'In an emergency, a quick decision may be needed before the board or the assembly can meet.')),
          UL([
            DI.pick(fr, 'Who may act: ') + humanId(em.holderRoleOrBody, lang),
            DI.pick(fr, 'What they may do: temporary measures to protect the co-operative, nothing more.'),
            em.requiresRatification && em.ratificationBody
              ? DI.pickF(fr, 'Approval within {n} days by: {b}. Otherwise, the measures are void.', { b: humanId(em.ratificationBody, lang), n: em.ratificationDays != null ? em.ratificationDays : 14 })
              : DI.pick(fr, 'Approval: by the members’ assembly at its next meeting. Otherwise, the measures are void.'),
          ]),
        ]
        : [P(DI.pick(fr, 'No one has special emergency powers. Urgent decisions follow the usual rules.'))],
    };

    var rows = powers.map(function (p) {
      var maj = p.threshold && p.threshold.type ? thresholdLabel(p.threshold, lang) : DI.pick(fr, 'simple majority');
      var who = humanId(p.owner || p.ownerBodyCanonical, lang);
      return [powerLabel(p, lang), who + (p.reserved && !p.delegable ? DI.pick(fr, ' (cannot be delegated)') : ''), maj];
    });
    out.amendments = {
      title: DI.pick(fr, 'Who decides what'),
      blocks: [
        rows.length
          ? { type: 'table', head: [DI.pick(fr, 'Decision'), DI.pick(fr, 'Who decides'), DI.pick(fr, 'Majority needed')], rows: rows }
          : null,
        P(DI.pick(fr, 'The board cannot change, on its own, a rule that limits its power.')),
        P(DI.pick(fr, 'Only the members’ assembly may amend the charter, approve the financial statements or remove a director. These powers cannot be delegated. Any decision to the contrary is void.')),
        model.amendmentNoticeDays
          ? P(DI.pickF(fr, 'The text of any proposed charter amendment is sent to members at least {n} days before the assembly.', { n: model.amendmentNoticeDays }))
          : null,
        model.amendmentNoticeDays
          ? P(DI.pick(fr, 'No amendment to that text may be proposed during the assembly itself.'))
          : null,
        model.conflictRule && model.conflictRule.charterPrevails
          ? P(DI.pick(fr, 'If two documents of the co-operative contradict each other, the charter prevails. In case of doubt, rules are read in the light of the mission. The board decides how to apply them; the assembly may overturn that decision.'))
          : null,
      ].filter(Boolean),
    };

    var ina = (modules.continuityPlan && modules.continuityPlan.inactivity) || model.inactivityRule || {};
    var dis = (modules.continuityPlan && modules.continuityPlan.dissolution) || model.dissolutionRule || {};
    out.dissolution = {
      title: DI.pick(fr, 'Inactivity and dissolution'),
      blocks: [
        ina.defined && ina.triggerMonths
          ? P(DI.pickF(fr, 'After {n} months without activity, the board calls the assembly to decide whether to restart or dissolve the co-operative.', { n: ina.triggerMonths }))
          : null,
        ina.defined && ina.assetsToSisterCoop
          ? P(DI.pick(fr, 'If the co-operative stays inactive, its remaining assets go to a sister co-operative with a similar purpose, once debts are paid.'))
          : null,
        P(DI.pickF(fr, 'Only this body can dissolve the co-operative: {b}.', { b: humanId(dis.ownerBody || 'general_assembly', lang) })),
        S && SV ? P(SV.assetLockSentence(S, fr)) : null,
        !(S && SV) && dis.assetDestinationDefined && dis.assetDestination
          ? P(DI.pick(fr, 'Remaining assets go to: ') + dis.assetDestination + '.')
          : null,
      ].filter(Boolean),
    };

    var founders = Array.isArray(identity.founders) ? identity.founders : [];
    out.adoption = {
      title: DI.pick(fr, 'Adoption and signatures'),
      blocks: [
        ctx.isAdopted ? P(DI.pick(fr, 'Adopted version. Keep the minutes of the adoption.')) : null,
        P(DI.pick(fr, 'Adopted by the founding assembly held on ____________ in ____________.')),
        P(DI.pick(fr, 'Vote: ______ for, ______ against, ______ abstentions.')),
        founders.length ? H2('', DI.pick(fr, 'Founding members')) : null,
        founders.length
          ? { type: 'table', head: [DI.pick(fr, 'Name'), DI.pick(fr, 'Shares subscribed'), DI.pick(fr, 'Signature')],
            rows: founders.map(function (f) { return [f.name, f.shares != null ? String(f.shares) : '', '']; }), signatures: true }
          : null,
        P(DI.pick(fr, 'Chair of the assembly: ____________    Secretary: ____________')),
      ].filter(Boolean),
    };

    out.member_handbook = {
      title: DI.pick(fr, 'How your co-op works'),
      blocks: [
        UL(DI.pickAll(fr, [
          'Every member has the same voice: one vote each.',
          'The board runs daily affairs; the assembly decides the big questions.',
          'Anyone with a personal interest in a decision says so and steps out.',
          'Urgent decisions are temporary and must be approved quickly.',
        ])),
        H2('1', DI.pick(fr, 'Before you incorporate')),
        UL(DI.pickAll(fr, ['A one-page business plan: need served, customers or users, revenue, costs, break-even point.', 'A first-year budget.', 'A written financial commitment from each founder: shares subscribed and payment date.'])),
        H2('2', DI.pick(fr, 'The first 3 years')),
        OL(DI.pickAll(fr, ['Quarter 1: open the bank account, set up bookkeeping, adopt the budget.', 'Quarter 2: train the directors (within 6 months); adopt the conflict of interest policy.', 'Quarter 3: first simple financial report to members.', 'Quarter 4: close the financial year; prepare the financial statements.', 'Early year 2: first annual meeting with the financial statements; allocate the reserve.', 'Year 2: compare actuals with the business plan and adjust; join a federation or network.', 'Year 3: renew part of the board; train new directors; review the plan for years 4 and 5, when many co-operatives close.'])),
        S && S.support
          ? P((DI.pick(fr, 'Get support: ')) + ((!fr && S.support.nameEn) || S.support.name) + ' — ' + S.support.url)
          : null,
      ].filter(Boolean),
    };

    var policies = (modules.optionalPolicies && modules.optionalPolicies.modules) || model.policyModules || [];
    if (policies.length) {
      out.optional_policies = {
        title: DI.pick(fr, 'Optional policies'),
        blocks: policies.reduce(function (acc, pm) {
          acc.push(H2('', pm.title || humanId(pm.id, lang)));
          if (pm.contentSummary) acc.push(P(pm.contentSummary));
          acc.push(P(DI.pickF(fr, 'Adopted by: {b}. It never replaces the mission or the statutes.', { b: humanId(pm.adoptionBody, lang) })));
          return acc;
        }, []),
      };
    }

    return out;
  }

  // ── Renderers consume the same tree ─────────────────────────────────

  /**
   * Ajoute, en annexe, la version d'un second document dans une autre langue.
   * Couverture, table, avis juridique et pied du second document sont exclus :
   * l'avis juridique reste unique (page 2 du document principal).
   */
  var ANNEX_TITLE = {
    fr: { en: 'Annexe — version anglaise', fr: 'Annexe — version française' },
    en: { en: 'Annex — English version', fr: 'Annex — French version' },
  };
  function appendAnnex(master, other, annexLang) {
    if (!master || !other) return master;
    var mainL = langBase(master.lang || 'en');
    var tl = ANNEX_TITLE[mainL] ? ANNEX_TITLE[mainL][annexLang] : DI.t(mainL, ANNEX_TITLE.en[annexLang] || ('Annex — ' + annexLang));
    var add = [];
    var started = false;
    // Renvois internes de l'annexe : « article 10 » devient « article A10 ».
    var refMap = [];
    (other.blocks || []).forEach(function (b) {
      if (b.type === 'h1' && b.n != null && b.n !== '' && b.title) {
        refMap.push([DI.t(annexLang, 'article {n}, “{t}”', { n: b.n, t: b.title }), DI.t(annexLang, 'article {n}, “{t}”', { n: 'A' + b.n, t: b.title })]);
      }
    });
    function annexRefs(text) {
      if (typeof text !== 'string') return text;
      refMap.forEach(function (p) { text = text.split(p[0]).join(p[1]); });
      return text;
    }
    (other.blocks || []).forEach(function (b) {
      if (b.type === 'h1') started = true;
      if (!started) return;
      if (b.type === 'docHeader' || b.type === 'toc' || b.type === 'legalNotice' || b.type === 'docFooter') return;
      var c = Object.assign({}, b, { lang: annexLang });
      if (c.text) c.text = annexRefs(c.text);
      if (c.items) c.items = c.items.map(annexRefs);
      if (c.rows) c.rows = c.rows.map(function (row) { return Array.isArray(row) ? row.map(annexRefs) : row; });
      if (c.type === 'h1' && c.n != null && c.n !== '') c.n = 'A' + c.n;
      if (c.type === 'h2' && /^\d+\./.test(String(c.n || ''))) c.n = 'A' + c.n;
      add.push(c);
    });
    if (!add.length) return master;
    add.unshift({ type: 'h1', n: '', title: tl, lang: mainL, annexStart: true, annexLang: annexLang });
    add.splice(1, 0, { type: 'p', text: DI.t(mainL, 'This annex is a translation. In case of difference, the main text of the document prevails.'), lang: mainL }, { type: 'p', text: DI.t(annexLang, 'This annex is a translation. In case of difference, the main text of the document prevails.'), lang: annexLang });
    var idx = master.blocks.length;
    for (var i = master.blocks.length - 1; i >= 0; i--) { if (master.blocks[i].type === 'docFooter') { idx = i; break; } }
    Array.prototype.splice.apply(master.blocks, [idx, 0].concat(add));
    master.annexLangs = (master.annexLangs || []).concat([annexLang]);
    return master;
  }

  function treeToHtml(doc) {
    var lang = langBase(doc.lang || 'fr');
    function esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function tx(s) {
      return esc(polishDisplay(s, lang));
    }
    var page = (doc.pageFormat === 'a4') ? 'A4' : 'letter';
    var parts = [];
    var htmlDir = /^(ar|he|iw|fa|ur|yi)$/.test(String(doc.lang || '').toLowerCase().split('-')[0]) ? ' dir="rtl"' : '';
    parts.push('<!DOCTYPE html><html lang="' + esc(doc.lang || 'fr') + '"' + htmlDir + '><head><meta charset="utf-8"/>');
    parts.push('<meta name="viewport" content="width=device-width,initial-scale=1"/>');
    parts.push('<title>' + tx(doc.title) + '</title><style>');
    printLang = String(doc.lang || '').toLowerCase().split('-')[0];
    parts.push(printCss(page, doc.meta && doc.meta.adopted));
    parts.push('</style></head><body>');
    parts.push('<article class="mutua-master" data-page="' + esc(page) + '">');
    var baseLang = lang;
    (doc.blocks || []).forEach(function (b) {
      lang = b.lang ? langBase(b.lang) : baseLang;
      if (b.annexStart) parts.push('<div class="master-annex-break" style="break-before:page" lang="' + esc(lang) + '"></div>');
      if (b.type === 'docHeader') {
        parts.push('<header class="master-cover">');
        if (doc.documentStatus && !/draft/.test(doc.documentStatus) && doc.documentStatusLabel) {
          parts.push('<p class="cover-status">' + tx(doc.documentStatusLabel || '') + '</p>');
        }
        parts.push('<p class="master-series">' + tx(b.series) + '</p>');
        parts.push('<h1 class="master-title">' + tx(b.title) + '</h1>');
        parts.push('<p class="master-subtitle">' + tx(b.subtitle) + '</p>');
        parts.push('<table class="master-meta"><tbody>');
        (b.meta || []).forEach(function (row) {
          parts.push('<tr><th scope="row">' + tx(row[0]) + '</th><td dir="auto">' + tx(row[1]) + '</td></tr>');
        });
        parts.push('</tbody></table></header>');
      } else if (b.type === 'legalNotice') {
        parts.push('<section class="master-legal-notice" aria-label="' + tx(b.title) + '"><h2>' + tx(b.title) + '</h2>');
        (b.paragraphs || []).forEach(function (pt, k) {
          parts.push((b.subheads || []).indexOf(k) >= 0 ? '<h3 class="master-notice-sub">' + tx(pt) + '</h3>' : '<p>' + tx(pt) + '</p>');
        });
        if (b.credit) {
          var em = DOC_BRAND.credit.email;
          parts.push('<p class="master-credit">' + tx(b.credit).replace(em, '<a href="mailto:' + em + '">' + em + '</a>') + '</p>');
        }
        parts.push('</section>');
      } else if (b.type === 'toc') {
        // Plain list — items already carry their section numbers (avoid double numbering)
        parts.push('<nav class="master-toc" aria-label="' + tx(b.title) + '"><h2>' + tx(b.title) + '</h2><ul class="master-toc-list">');
        (b.items || []).forEach(function (it) {
          if (it && it.part) {
            parts.push('<li class="master-toc-part">' + tx(it.title) + '</li>');
          } else if (it && typeof it === 'object') {
            parts.push('<li><span class="master-toc-n">' + esc(it.n) + '</span> ' + tx(it.title) + '</li>');
          } else {
            parts.push('<li>' + tx(it) + '</li>');
          }
        });
        parts.push('</ul></nav>');
      } else if (b.type === 'part') {
        parts.push('<h2 class="master-part">' + tx(b.title) + '</h2>');
      } else if (b.type === 'table' || b.type === 'facts') {
        parts.push('<div class="table-wrap"><table class="master-table' + (b.type === 'facts' ? ' master-facts' : '') + (b.signatures ? ' master-sign' : '') + '">');
        if (b.head) parts.push('<thead><tr>' + b.head.map(function (h) { return '<th scope="col">' + tx(h) + '</th>'; }).join('') + '</tr></thead>');
        parts.push('<tbody>');
        (b.rows || []).forEach(function (row) {
          parts.push('<tr>' + row.map(function (c, k) {
            return (b.type === 'facts' && k === 0) ? '<th scope="row">' + tx(c) + '</th>' : '<td dir="auto">' + tx(c) + '</td>';
          }).join('') + '</tr>');
        });
        parts.push('</tbody></table></div>');
      } else if (b.type === 'h1') {
        parts.push('<h2 class="master-h1' + (b.front ? ' master-h1--front' : '') + '" id="sec-' + esc(b.sectionId || b.n || '') + '">');
        if (b.n) parts.push('<span class="master-num">' + esc(b.n) + '</span> ');
        parts.push(tx(b.title) + '</h2>');
      } else if (b.type === 'h2') {
        parts.push('<h3 class="master-h2">');
        if (b.n) parts.push('<span class="master-num">' + esc(b.n) + '</span> ');
        parts.push(tx(b.title) + '</h3>');
      } else if (b.type === 'p') parts.push('<p class="master-p">' + tx(b.text) + '</p>');
      else if (b.type === 'note') parts.push('<p class="master-note">' + tx(b.text) + '</p>');
      else if (b.type === 'mission') {
        parts.push('<div class="master-mission" role="note"><p class="master-mission-label">' + tx(DI.pick(lang === 'fr', 'Mission')) + '</p><p>' + tx(b.text) + '</p></div>');
      } else if (b.type === 'ul') {
        parts.push('<ul class="master-list">');
        (b.items || []).forEach(function (it) { parts.push('<li>' + tx(it) + '</li>'); });
        parts.push('</ul>');
      } else if (b.type === 'ol') {
        parts.push('<ol class="master-list">');
        (b.items || []).forEach(function (it) { parts.push('<li>' + tx(it) + '</li>'); });
        parts.push('</ol>');
      } else if (b.type === 'kv') {
        var kvField = (lang === 'fr') ? 'Champ' : DI.t(lang, 'Field');
        var kvValue = (lang === 'fr') ? 'Valeur' : DI.t(lang, 'Value');
        parts.push('<div class="table-wrap"><table class="master-kv"><thead><tr><th scope="col">' + esc(kvField) + '</th><th scope="col">' + esc(kvValue) + '</th></tr></thead><tbody>');
        (b.rows || []).forEach(function (row) {
          parts.push('<tr><th scope="row">' + tx(row[0]) + '</th><td dir="auto">' + tx(row[1]) + '</td></tr>');
        });
        parts.push('</tbody></table></div>');
      } else if (b.type === 'callout') {
        parts.push('<aside class="master-callout master-callout--' + esc(b.source || 'recommendation') + '" role="note">');
        if (b.label) parts.push('<p class="master-callout-label">' + tx(b.label) + '</p>');
        parts.push('<p class="master-callout-text">' + tx(b.text) + '</p></aside>');
      } else if (b.type === 'docFooter') {
        parts.push('<footer class="master-footer">');
        (b.lines || []).forEach(function (ln, i) {
          if (i === 0) {
            // Ligne de marque : symbole copyleft (© en miroir, rendu partout) et licence cliquable.
            var lic = DOC_BRAND.license;
            var h = tx(ln).replace(DOC_BRAND.heart, '<span class="heart" aria-label="love" style="color:rgb(' + DOC_BRAND.heartColor.join(',') + ')">' + DOC_BRAND.heart + '</span>').replace(lic.short, '<a href="' + lic.url + '" rel="license">' + lic.short + '</a>');
            parts.push('<div class="master-brand"><span class="copyleft" aria-label="copyleft" style="display:inline-block;transform:scaleX(-1)">©</span> ' + h + '</div>');
          } else parts.push('<div>' + tx(ln) + '</div>');
        });
        parts.push('</footer>');
      }
    });
    parts.push('</article></body></html>');
    return parts.join('\n');
  }

  // Impression HTML : mêmes polices Noto (OFL) que le PDF direct, limitées par unicode-range
  // à leur écriture (le latin reste à la pile système ; une police n'est téléchargée que si le texte l'utilise).
  var PRINT_FONTS = [
    ['Mutua Noto Arabic', 'NotoSansArabic', 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF', true],
    ['Mutua Noto Hebrew', 'NotoSansHebrew', 'U+0590-05FF,U+FB1D-FB4F', true],
    ['Mutua Noto Devanagari', 'NotoSansDevanagari', 'U+0900-097F,U+A8E0-A8FF,U+1CD0-1CFF', true],
    ['Mutua Noto Thai', 'NotoSansThai', 'U+0E00-0E7F', true],
    ['Mutua Noto Symbols 2', 'NotoSansSymbols2', 'U+2764', false],
  ];
  var PRINT_CJK = { ja: 'NotoSansJP', ko: 'NotoSansKR', zh: 'NotoSansSC' };
  var PRINT_SCRIPT_FAMILIES = PRINT_FONTS.map(function (f) { return '"' + f[0] + '",'; }).join('');
  var PRINT_CJK_FAMILY = '"Mutua Noto CJK",';
  var printLang = '';
  function printFontFaces() {
    var css = [];
    PRINT_FONTS.forEach(function (f) {
      css.push('@font-face{font-family:"' + f[0] + '";src:url("' + PDF_FONT_BASE + f[1] + '-Regular.ttf") format("truetype");font-weight:400;font-display:block;unicode-range:' + f[2] + ';}');
      if (f[3]) css.push('@font-face{font-family:"' + f[0] + '";src:url("' + PDF_FONT_BASE + f[1] + '-Bold.ttf") format("truetype");font-weight:600 800;font-display:block;unicode-range:' + f[2] + ';}');
    });
    // CJK : une seule famille, choisie selon la langue du document (formes japonaises, coréennes ou chinoises).
    var cjk = PRINT_CJK[printLang] || 'NotoSansSC';
    css.push('@font-face{font-family:"Mutua Noto CJK";src:url("' + PDF_FONT_BASE + cjk + '-Regular.ttf") format("truetype");font-display:block;unicode-range:U+1100-11FF,U+2E80-2FDF,U+3000-31FF,U+3400-4DBF,U+4E00-9FFF,U+AC00-D7AF,U+F900-FAFF,U+FF00-FFEF;}');
    return css.join('');
  }

  function printCss(page, adopted) {
    var size = page === 'A4' || page === 'a4' ? 'A4' : 'letter';
    // Sobre, lisible, imprimable en noir et blanc (palette zinc de Basecoat / Tailwind v4).
    return [
      printFontFaces(),
      '@page{size:' + size + ';margin:2cm 2cm 2.2cm 2cm;}',
      ':root{--ink:#18181b;--ink-soft:#3f3f46;--muted:#71717a;--line:#e4e4e7;--line-strong:#a1a1aa;',
      '--brand:#18181b;--wash:#fafafa;--paper:#fff;}',
      'html,body{margin:0;padding:0;background:var(--paper);color:var(--ink);',
      'font-family:' + PRINT_SCRIPT_FAMILIES + '"Inter","Source Sans 3","Segoe UI",system-ui,-apple-system,' + PRINT_CJK_FAMILY + 'sans-serif;',
      'font-size:11pt;line-height:1.6;-webkit-font-smoothing:antialiased;}',
      '.draft-banner{display:none;}',
      '.mutua-master{max-width:44rem;margin:0 auto;padding:0 2rem 3rem;background:var(--paper);overflow-wrap:anywhere;}',
      /* Couverture */
      '.master-cover{min-height:85vh;display:flex;flex-direction:column;justify-content:center;',
      'padding:3rem 0;border-bottom:1px solid var(--line);page-break-after:always;break-after:page;}',
      '.cover-status{align-self:flex-start;font-size:0.72rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;',
      'color:var(--ink-soft);border:1px solid var(--line-strong);border-radius:999px;padding:0.2rem 0.7rem;margin:0 0 1.5rem;}',
      '.master-series{font-size:0.85rem;font-weight:600;color:var(--muted);margin:0 0 0.6rem;}',
      '.master-title{font-size:2.2rem;font-weight:700;line-height:1.15;margin:0 0 0.5rem;letter-spacing:-0.02em;}',
      '.master-subtitle{font-size:1.15rem;color:var(--ink-soft);margin:0 0 2.5rem;}',
      '.master-meta{border-collapse:collapse;border-top:2px solid var(--brand);width:100%;}',
      '.master-meta th,.master-meta td{text-align:left;vertical-align:top;padding:0.55rem 0;border-bottom:1px solid var(--line);}',
      '.master-meta th{width:35%;font-weight:600;color:var(--muted);font-size:0.9rem;}',
      /* Avis, sommaire */
      '.master-legal-notice{padding-top:2rem;page-break-after:always;break-after:page;font-size:0.95rem;color:var(--ink-soft);}',
      '.master-legal-notice h2{font-size:1.2rem;color:var(--ink);margin:0 0 1rem;}',
      '.master-legal-notice h3.master-notice-sub{font-size:1.05rem;font-weight:700;color:var(--ink);margin:1.4rem 0 0.5rem;}',
      '.master-toc{margin:2rem 0 0;page-break-before:always;break-before:page;}',
      '.master-toc h2{font-size:1.05rem;margin:0 0 0.5rem;}',
      '.master-toc-list{list-style:none;padding:0;margin:0;}',
      '.master-toc-list li{display:flex;gap:0.6rem;padding:0.2rem 0;font-size:0.95rem;color:var(--ink-soft);}',
      '.master-toc-list li.master-toc-part{font-weight:700;color:var(--ink);margin-top:0.6rem;}',
      '.master-toc-n{min-width:1.6rem;font-weight:600;font-variant-numeric:tabular-nums;}',
      /* Titres */
      '.master-part{font-size:1.6rem;font-weight:700;margin:0 0 1.5rem;padding:2rem 0 0.6rem;border-bottom:2px solid var(--brand);',
      'page-break-before:always;break-before:page;}',
      '.master-h1{font-size:1.3rem;font-weight:700;margin:2.2rem 0 0.7rem;line-height:1.3;page-break-after:avoid;break-after:avoid;}',
      '.master-h1--front{font-size:1.6rem;margin-top:2rem;}',
      '.master-h2{font-size:1.05rem;font-weight:600;margin:1.3rem 0 0.4rem;page-break-after:avoid;break-after:avoid;}',
      '.master-num{font-variant-numeric:tabular-nums;margin-right:0.35rem;}',
      '.master-p,.master-list,.master-note{margin:0 0 0.7rem;orphans:3;widows:3;}',
      '.master-note{color:var(--muted);font-size:0.95rem;}',
      '.master-list{padding-left:1.3rem;}.master-list li{margin-bottom:0.35rem;}',
      '.master-mission{border-left:3px solid var(--brand);padding:0.4rem 0 0.4rem 1rem;margin:1rem 0;break-inside:avoid;}',
      '.master-mission-label{font-size:0.75rem;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:var(--muted);margin:0 0 0.2rem;}',
      '.master-mission p{margin:0;font-size:1.1rem;}',
      '.master-callout{border:1px solid var(--line);border-radius:8px;padding:0.7rem 0.9rem;margin:0.7rem 0;break-inside:avoid;}',
      '.master-callout-label{font-size:0.75rem;font-weight:600;color:var(--muted);margin:0 0 0.2rem;}.master-callout-text{margin:0;}',
      /* Tableaux */
      '.table-wrap{margin:0.6rem 0 1.1rem;overflow-x:auto;}',
      '.master-table,.master-kv{width:100%;border-collapse:collapse;font-size:0.95rem;break-inside:avoid;}',
      '.master-table th,.master-table td,.master-kv th,.master-kv td{text-align:left;vertical-align:top;padding:0.5rem 0.6rem;border-bottom:1px solid var(--line);}',
      '.master-table thead th,.master-kv thead th{border-bottom:2px solid var(--brand);font-weight:600;font-size:0.85rem;}',
      '.master-facts th{width:28%;font-weight:600;color:var(--ink-soft);}',
      '.master-sign td{height:2.2rem;}.master-sign td:last-child{width:40%;}',
      '.master-sign tr{break-inside:avoid;page-break-inside:avoid;}.table-wrap:has(.master-sign){break-after:avoid;page-break-after:avoid;}',
      /* Pied */
      '.master-credit{margin-top:2.5rem;font-size:0.85rem;color:var(--muted);}',
      '@media print{.master-legal-notice{display:flex;flex-direction:column;min-height:228mm;}.master-credit{margin-top:auto;margin-bottom:0;}}',
      '.master-footer{margin-top:3rem;padding-top:0.8rem;border-top:1px solid var(--line);font-size:0.8rem;color:var(--muted);}',
      '@media screen{body{background:#f4f4f5;padding:1.5rem 0.75rem;}.mutua-master{border:1px solid var(--line);border-radius:12px;padding-top:1rem;}}',
      '@media print{.mutua-master{max-width:none;padding:0;}.master-cover{min-height:auto;padding-top:30vh;border:0;}}',
      '@media (max-width:640px){.mutua-master{padding:0 1rem 2rem;}.master-title{font-size:1.6rem;}}',
    ].join('');
  }

  function blocksToOdtBody(doc, escXml) {
    escXml = escXml || function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var out = [];
    function p(style, text) {
      out.push('<text:p text:style-name="' + style + '">' + escXml(text) + '</text:p>');
    }
    (doc.blocks || []).forEach(function (b) {
      if (b.type === 'docHeader') {
        p('Series', b.series || '');
        p('Title', b.title || '');
        p('Subtitle', b.subtitle || '');
        (b.meta || []).forEach(function (row) { p('MetaLine', (row[0] || '') + ' : ' + (row[1] || '')); });
      } else if (b.type === 'legalNotice') {
        p('LegalNoticeTitle', b.title || '');
        var lp = b.paragraphs || [];
        if (b.credit) lp = lp.concat([b.credit]);
        lp.forEach(function (pt, k) { p((b.subheads || []).indexOf(k) >= 0 ? 'Heading_20_2' : (k === lp.length - 1 ? 'LegalNoticeEnd' : 'Body'), pt); });
      } else if (b.type === 'toc') {
        p('Heading_20_1', b.title || 'TOC');
        (b.items || []).forEach(function (it) {
          if (it && typeof it === 'object') p('Bullet', (it.n || '') + '  ' + (it.title || ''));
          else p('Bullet', '• ' + it);
        });
      } else if (b.type === 'part') p('Title', b.title || '');
      else if (b.type === 'table' || b.type === 'facts') {
        if (b.head) p('KVLabel', b.head.join('  ·  '));
        (b.rows || []).forEach(function (row) { p('Bullet', row.filter(Boolean).join('  ·  ')); });
      } else if (b.type === 'h1') p('Heading_20_1', (b.n ? b.n + '  ' : '') + (b.title || ''));
      else if (b.type === 'h2') p('Heading_20_2', (b.n ? b.n + '  ' : '') + (b.title || ''));
      else if (b.type === 'p') p('Body', b.text || '');
      else if (b.type === 'note') p('Note', b.text || '');
      else if (b.type === 'mission') { p('CalloutLabel', DI.t(langBase(b.lang || doc.lang || 'en'), 'Mission')); p('CalloutBody', b.text || ''); }
      else if (b.type === 'ul') (b.items || []).forEach(function (it) { p('Bullet', '• ' + it); });
      else if (b.type === 'ol') (b.items || []).forEach(function (it, i) { p('Bullet', (i + 1) + '. ' + it); });
      else if (b.type === 'kv') (b.rows || []).forEach(function (row) { p('KVLabel', row[0] || ''); p('KVValue', row[1] || ''); });
      else if (b.type === 'callout') { if (b.label) p('CalloutLabel', b.label); p('CalloutBody', b.text || ''); }
      else if (b.type === 'docFooter') (b.lines || []).forEach(function (ln) { p('FooterLine', ln); });
    });
    return out.join('\n');
  }

  function odtStyles(pageFormat) {
    var w = pageFormat === 'a4' ? '21cm' : '21.59cm';
    var h = pageFormat === 'a4' ? '29.7cm' : '27.94cm';
    return '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"\n'
      + ' xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"\n'
      + ' xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"\n'
      + ' xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.2">\n'
      + '<office:styles>\n'
      + '<style:default-style style:family="paragraph"><style:paragraph-properties fo:line-height="135%"/>'
      + '<style:text-properties style:font-name="Liberation Sans" fo:font-size="11pt" fo:color="#1a1814"/></style:default-style>\n'
      + '<style:style style:name="Standard" style:family="paragraph"/>\n'
      + '<style:style style:name="Title" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:paragraph-properties fo:margin-bottom="0.3cm" fo:keep-with-next="always"/>'
      + '<style:text-properties fo:font-size="16pt" fo:font-weight="bold"/></style:style>\n'
      + '<style:style style:name="Subtitle" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:text-properties fo:font-size="11pt" fo:font-style="italic" fo:color="#3d3832"/></style:style>\n'
      + '<style:style style:name="Series" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:text-properties fo:font-size="9pt" fo:font-weight="bold" fo:color="#4a5568"/></style:style>\n'
      + '<style:style style:name="DraftBanner" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:paragraph-properties fo:margin-bottom="0.3cm"/>'
      + '<style:text-properties fo:font-size="10pt" fo:font-weight="bold" fo:color="#2d3748"/></style:style>\n'
      + '<style:style style:name="LegalNoticeTitle" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:paragraph-properties fo:break-before="page" fo:margin-bottom="0.3cm" fo:keep-with-next="always"/>'
      + '<style:text-properties fo:font-size="13pt" fo:font-weight="bold"/></style:style>\n'
      + '<style:style style:name="LegalNoticeEnd" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:paragraph-properties fo:break-after="page" fo:margin-bottom="0.2cm"/></style:style>\n'
      + '<style:style style:name="Heading_20_1" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:paragraph-properties fo:margin-top="0.5cm" fo:margin-bottom="0.22cm" fo:keep-with-next="always"/>'
      + '<style:text-properties fo:font-size="13pt" fo:font-weight="bold"/></style:style>\n'
      + '<style:style style:name="Heading_20_2" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:paragraph-properties fo:margin-top="0.32cm" fo:margin-bottom="0.12cm" fo:keep-with-next="always"/>'
      + '<style:text-properties fo:font-size="11.5pt" fo:font-weight="bold"/></style:style>\n'
      + '<style:style style:name="Body" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:paragraph-properties fo:margin-bottom="0.2cm" fo:text-align="justify" fo:orphans="2" fo:widows="2"/></style:style>\n'
      + '<style:style style:name="Bullet" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:paragraph-properties fo:margin-left="0.45cm" fo:margin-bottom="0.1cm"/></style:style>\n'
      + '<style:style style:name="MetaLine" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:text-properties fo:font-size="9pt"/></style:style>\n'
      + '<style:style style:name="KVLabel" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:text-properties fo:font-size="9pt" fo:font-weight="bold" fo:color="#4a5568"/></style:style>\n'
      + '<style:style style:name="KVValue" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:paragraph-properties fo:margin-bottom="0.08cm"/><style:text-properties fo:font-size="10.5pt"/></style:style>\n'
      + '<style:style style:name="Note" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:text-properties fo:font-size="10pt" fo:font-style="italic" fo:color="#3d3832"/></style:style>\n'
      + '<style:style style:name="CalloutLabel" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:text-properties fo:font-size="8.5pt" fo:font-weight="bold"/></style:style>\n'
      + '<style:style style:name="CalloutBody" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:paragraph-properties fo:margin-bottom="0.22cm" fo:margin-left="0.12cm"/></style:style>\n'
      + '<style:style style:name="FooterLine" style:family="paragraph" style:parent-style-name="Standard">'
      + '<style:text-properties fo:font-size="8pt" fo:color="#4a5568"/></style:style>\n'
      + '</office:styles>\n'
      + '<office:automatic-styles><style:page-layout style:name="Mpm1">'
      + '<style:page-layout-properties fo:page-width="' + w + '" fo:page-height="' + h + '" style:print-orientation="portrait" '
      + 'fo:margin-top="2.2cm" fo:margin-bottom="2.5cm" fo:margin-left="2cm" fo:margin-right="2cm"/>'
      + '</style:page-layout></office:automatic-styles>\n'
      + '<office:master-styles><style:master-page style:name="Standard" style:page-layout-name="Mpm1">'
      + '<style:header><text:p text:style-name="FooterLine"><text:title/> · <text:page-number text:select-page="current"/></text:p></style:header>'
      + '<style:footer><text:p text:style-name="FooterLine"><text:page-number text:select-page="current"/></text:p></style:footer>'
      + '</style:master-page></office:master-styles>\n'
      + '</office:document-styles>';
  }

  async function resolveJSZip(JSZip) {
    if (JSZip) return JSZip;
    if (typeof globalThis !== 'undefined' && globalThis.JSZip) return globalThis.JSZip;
    throw new Error('JSZip missing');
  }

  async function renderOdt(doc, JSZip) {
    JSZip = await resolveJSZip(JSZip);
    var zip = new JSZip();
    function escXml(s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    var m = doc.meta || {};
    zip.file('mimetype', 'application/vnd.oasis.opendocument.text', { compression: 'STORE' });
    zip.file('META-INF/manifest.xml',
      '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">\n'
      + ' <manifest:file-entry manifest:media-type="application/vnd.oasis.opendocument.text" manifest:full-path="/"/>\n'
      + ' <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="content.xml"/>\n'
      + ' <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="styles.xml"/>\n'
      + ' <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="meta.xml"/>\n'
      + '</manifest:manifest>');
    zip.file('meta.xml',
      '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" office:version="1.2">\n'
      + '<office:meta>\n'
      + '<meta:generator>Mutua Studio</meta:generator>\n'
      + '<meta:title>' + escXml(doc.title) + '</meta:title>\n'
      + '<meta:creation-date>' + escXml(m.generatedAt || new Date().toISOString()) + '</meta:creation-date>\n'
      + '<meta:keyword>mutua master governance dossier</meta:keyword>\n'
      + '<meta:user-defined meta:name="mutua:leafId">' + escXml(m.leafId || '') + '</meta:user-defined>\n'
      + '<meta:user-defined meta:name="mutua:packHash">' + escXml(m.packHash || '') + '</meta:user-defined>\n'
      + '<meta:user-defined meta:name="mutua:grade">' + escXml(m.grade || '') + '</meta:user-defined>\n'
      + '<meta:user-defined meta:name="mutua:documentStatus">' + escXml(m.status || '') + '</meta:user-defined>\n'
      + '<meta:user-defined meta:name="mutua:documentVersion">' + escXml(m.version || '') + '</meta:user-defined>\n'
      + '</office:meta></office:document-meta>');
    zip.file('styles.xml', odtStyles(doc.pageFormat || m.pageFormat || 'letter'));
    zip.file('content.xml',
      '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"\n'
      + ' xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.2">\n'
      + '<office:body><office:text>\n' + blocksToOdtBody(doc, escXml) + '\n</office:text></office:body></office:document-content>');
    return zip.generateAsync({ type: typeof Blob !== 'undefined' ? 'blob' : 'nodebuffer' });
  }

  async function downloadOdt(doc, JSZip) {
    var blob = await renderOdt(doc, JSZip);
    if (typeof document === 'undefined') return blob;
    var slug = String((doc.meta && doc.meta.organizationName) || doc.title || 'dossier')
      .toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'dossier';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dossier-complet-' + slug + '.odt';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  function downloadHtml(doc) {
    var html = treeToHtml(doc);
    if (typeof document === 'undefined') return html;
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var slug = String((doc.meta && doc.meta.organizationName) || 'dossier')
      .toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'dossier';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dossier-complet-' + slug + '.html';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  /**
   * PDF: honest path — open the same master tree in a print window.
   * User chooses « Save as PDF » in the browser dialog (no fake binary engine).
   * Focus-group mutua-mom-marketing-export: primary founder CTA.
   */
  function renderPdfHint(doc) {
    return {
      supported: true,
      method: 'print-html',
      message: 'PDF via browser print of the same document tree. Choose Save as PDF.',
      html: treeToHtml(doc),
    };
  }

  /** Repli : impression du navigateur (écritures non latines). */
  function printPdf(doc) {
    var html = treeToHtml(doc);
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      return renderPdfHint(doc);
    }
    var w = window.open('', '_blank');
    if (!w) {
      // Popup blocked: fall back to HTML download (user can open + print)
      downloadHtml(doc);
      return { supported: true, method: 'html-fallback', message: 'Popup blocked; HTML downloaded for print-to-PDF.' };
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    // Defer print so styles paint
    setTimeout(function () {
      try {
        w.focus();
        w.print();
      } catch (e) { /* user can print manually */ }
    }, 300);
    return { supported: true, method: 'print-html' };
  }

  /**
   * Flux commun pour DOCX et PDF : une liste de paragraphes stylés,
   * avec les sauts de page du document (couverture, avis en page 2, table).
   */
  /** « https://laws.yukon.ca/a/b/2002-0043_1.pdf » → « laws.yukon.ca/…/2002-0043_1.pdf ». */
  function shortUrl(u) {
    var m = String(u).match(/^https?:\/\/([^/]+)(\/.*)?$/);
    if (!m) return u;
    var segs = (m[2] || '').split('/').filter(Boolean);
    var last = segs.length ? segs[segs.length - 1] : '';
    if (last.length > 32) last = last.slice(0, 30) + '…';
    return m[1].replace(/^www\./, '') + (segs.length > 1 ? '/…/' : '/') + last;
  }

  function flattenBlocks(doc) {
    var out = [];
    var breakNext = false;
    var baseL = langBase(doc.lang || 'fr');
    var curL = baseL;
    function p(style, text, opts) {
      var x = { style: style, text: String(text == null ? '' : text), lang: curL, breakBefore: breakNext || !!(opts && opts.breakBefore) };
      if (opts && opts.link) x.link = opts.link;
      if (opts && opts.credit) x.credit = true;
      if (opts && opts.cells) { x.cells = opts.cells.map(function (c) { return String(c == null ? '' : c); }); x.head = !!opts.head; x.facts = !!opts.facts; x.signatures = !!opts.signatures; }
      out.push(x);
      breakNext = false;
    }
    (doc.blocks || []).forEach(function (b) {
      curL = b.lang ? langBase(b.lang) : baseL;
      if (b.annexStart) breakNext = true;
      if (b.type === 'docHeader') {
        p('Series', b.series || '');
        p('Title', b.title || '');
        p('Subtitle', b.subtitle || '');
        (b.meta || []).forEach(function (row) { p('MetaLine', (row[0] || '') + ' : ' + (row[1] || '')); });
        breakNext = true;
      } else if (b.type === 'legalNotice') {
        p('NoticeTitle', b.title || '', { breakBefore: true });
        (b.paragraphs || []).forEach(function (pt, k) { p((b.subheads || []).indexOf(k) >= 0 ? 'Heading2' : 'Body', pt); });
        if (b.credit) p('Note', b.credit, { link: 'mailto:' + DOC_BRAND.credit.email, credit: true });
        breakNext = true;
      } else if (b.type === 'toc') {
        p('FrontTitle', b.title || '', { breakBefore: true });
        (b.items || []).forEach(function (it) {
          if (it && it.part) p('TocPart', it.title || '');
          else p('Toc', (it && typeof it === 'object') ? ((it.n || '') + '   ' + (it.title || '')) : it);
        });
        breakNext = true;
      } else if (b.type === 'part') {
        p('Part', b.title || '', { breakBefore: true });
      } else if (b.type === 'table' || b.type === 'facts') {
        var o = { facts: b.type === 'facts', signatures: !!b.signatures };
        if (b.head) p('TableRow', b.head.join(' | '), Object.assign({ cells: b.head, head: true }, o));
        (b.rows || []).forEach(function (row) { p('TableRow', row.join(' | '), Object.assign({ cells: row }, o)); });
      } else if (b.type === 'h1') p(b.front ? 'FrontTitle' : 'Heading1', (b.n ? b.n + '   ' : '') + (b.title || ''));
      else if (b.type === 'h2') p('Heading2', (b.n ? b.n + '  ' : '') + (b.title || ''));
      else if (b.type === 'p') p('Body', b.text || '');
      else if (b.type === 'note') p('Note', b.text || '');
      else if (b.type === 'mission') { p('CalloutLabel', DI.t(curL, 'Mission')); p('CalloutBody', b.text || ''); }
      else if (b.type === 'ul') (b.items || []).forEach(function (it) { p('Bullet', '•  ' + it); });
      else if (b.type === 'ol') (b.items || []).forEach(function (it, i) { p('Bullet', (i + 1) + '.  ' + it); });
      else if (b.type === 'kv') (b.rows || []).forEach(function (row) { p('KVLabel', row[0] || ''); p('KVValue', row[1] || ''); });
      else if (b.type === 'callout') { if (b.label) p('CalloutLabel', b.label); p('CalloutBody', b.text || ''); }
      else if (b.type === 'docFooter') (b.lines || []).forEach(function (ln) { p('Footer', ln); });
    });
    out.forEach(function (x) {
      x.text = polishDisplay(x.text, x.lang);
      if (x.cells) x.cells = x.cells.map(function (c) { return polishDisplay(c, x.lang); });
    });
    return out;
  }

  function slugOf(doc) {
    return String((doc.meta && doc.meta.organizationName) || doc.title || 'dossier')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 60) || 'dossier';
  }

  function saveBlob(blob, filename) {
    if (typeof document === 'undefined') return blob;
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    return blob;
  }

  // ---- DOCX (Word) -------------------------------------------------------
  var DOCX_STYLES = {
    Series: { size: 20, bold: true, color: '52525B', before: 2400, after: 120 },
    Title: { size: 48, bold: true, color: '18181B', after: 160 },
    Subtitle: { size: 26, color: '3F3F46', after: 480 },
    MetaLine: { size: 22, after: 80 },
    NoticeTitle: { size: 28, bold: true, after: 200 },
    FrontTitle: { size: 32, bold: true, color: '18181B', after: 200, keepNext: true },
    Part: { size: 36, bold: true, color: '18181B', before: 1200, after: 360, keepNext: true },
    Heading1: { size: 28, bold: true, color: '18181B', before: 400, after: 140, keepNext: true },
    Heading2: { size: 24, bold: true, color: '18181B', before: 220, after: 80, keepNext: true },
    Body: { size: 22, after: 140 },
    Toc: { size: 22, after: 60, indent: 240 },
    TocPart: { size: 22, bold: true, before: 160, after: 60 },
    Note: { size: 20, color: '52525B', after: 120 },
    Bullet: { size: 22, after: 80, indent: 360 },
    CalloutLabel: { size: 18, bold: true, color: '52525B', keepNext: true },
    CalloutBody: { size: 22, after: 160, indent: 240 },
    KVLabel: { size: 20, bold: true, color: '52525B', keepNext: true },
    KVValue: { size: 22, after: 100 },
    TableRow: { size: 21 },
    Footer: { size: 16, color: '52525B' },
  };

  function docxStylesXml() {
    var x = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
      '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/>',
      '<w:sz w:val="21"/><w:lang w:val="fr-CA"/></w:rPr></w:rPrDefault>',
      '<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>',
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>'];
    Object.keys(DOCX_STYLES).forEach(function (id) {
      var st = DOCX_STYLES[id];
      var name = id === 'Heading1' ? 'heading 1' : id === 'Heading2' ? 'heading 2' : id === 'Title' ? 'Title' : id;
      x.push('<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + name + '"/><w:basedOn w:val="Normal"/><w:qFormat/>'
        + '<w:pPr>' + (st.keepNext ? '<w:keepNext/>' : '')
        + '<w:spacing w:before="' + (st.before || 0) + '" w:after="' + (st.after || 0) + '"/>'
        + (st.indent ? '<w:ind w:left="' + st.indent + '"/>' : '')
        + (id === 'Heading1' ? '<w:outlineLvl w:val="0"/>' : id === 'Heading2' ? '<w:outlineLvl w:val="1"/>' : '')
        + '</w:pPr><w:rPr>' + (st.bold ? '<w:b/>' : '') + (st.italic ? '<w:i/>' : '')
        + (st.color ? '<w:color w:val="' + st.color + '"/>' : '')
        + '<w:sz w:val="' + st.size + '"/></w:rPr></w:style>');
    });
    x.push('</w:styles>');
    return x.join('');
  }

  async function renderDocx(doc, JSZip) {
    JSZip = await resolveJSZip(JSZip);
    function esc(s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
    }
    var a4 = (doc.pageFormat || (doc.meta && doc.meta.pageFormat)) === 'a4';
    var flat = flattenBlocks(doc);
    var footLine = '';
    var bodyParts = [];
    var tbl = null;
    function cellXml(t, bold, w) {
      return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:pStyle w:val="TableRow"/></w:pPr><w:r>'
        + (bold ? '<w:rPr><w:b/></w:rPr>' : '') + '<w:t xml:space="preserve">' + esc(t) + '</w:t></w:r></w:p></w:tc>';
    }
    function closeTbl() {
      if (!tbl) return;
      bodyParts.push('<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>'
        + '<w:top w:val="single" w:sz="8" w:color="18181B"/><w:bottom w:val="single" w:sz="4" w:color="A1A1AA"/>'
        + '<w:insideH w:val="single" w:sz="4" w:color="E4E4E7"/></w:tblBorders>'
        + '<w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>'
        + tbl.join('') + '</w:tbl><w:p/>');
      tbl = null;
    }
    flat.forEach(function (x) {
      if (x.style === 'Footer') { footLine = footLine || (DOC_BRAND.symbol + ' ' + x.text); return; }
      if (x.cells) {
        if (!tbl) tbl = [];
        var w = Math.floor(9600 / Math.max(1, x.cells.length));
        tbl.push('<w:tr>' + (x.head ? '<w:trPr><w:tblHeader/></w:trPr>' : '') + x.cells.map(function (c, k) {
          return cellXml(c, x.head || (x.facts && k === 0), w);
        }).join('') + '</w:tr>');
        return;
      }
      closeTbl();
      bodyParts.push('<w:p><w:pPr><w:pStyle w:val="' + x.style + '"/>' + (x.breakBefore ? '<w:pageBreakBefore/>' : '') + '</w:pPr>'
        + '<w:r><w:t xml:space="preserve">' + esc(x.text) + '</w:t></w:r></w:p>');
    });
    closeTbl();
    var body = bodyParts.join('');

    var sect = '<w:sectPr><w:footerReference w:type="default" r:id="rIdFooter"/>'
      + '<w:pgSz w:w="' + (a4 ? 11906 : 12240) + '" w:h="' + (a4 ? 16838 : 15840) + '"/>'
      + '<w:pgMar w:top="1247" w:right="1134" w:bottom="1247" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>';
    var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    var zip = new JSZip();
    zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
      + '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
      + '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
      + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
      + '</Types>');
    zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
      + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
      + '</Relationships>');
    zip.file('docProps/core.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">'
      + '<dc:title>' + esc(doc.title) + '</dc:title><dc:creator>Mutua</dc:creator></cp:coreProperties>');
    zip.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
      + '<Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'
      + '</Relationships>');
    zip.file('word/styles.xml', docxStylesXml());
    zip.file('word/footer1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr ' + NS + '>'
      + '<w:p><w:pPr><w:pStyle w:val="Footer"/><w:tabs><w:tab w:val="right" w:pos="9638"/></w:tabs></w:pPr>'
      + '<w:r><w:t xml:space="preserve">' + esc(footLine) + '</w:t></w:r><w:r><w:tab/></w:r>'
      + '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>'
      + '<w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>'
      + '</w:p></w:ftr>');
    zip.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + NS + '><w:body>'
      + body + sect + '</w:body></w:document>');
    return zip.generateAsync({
      type: typeof Blob !== 'undefined' ? 'blob' : 'nodebuffer',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
  }

  async function downloadDocx(doc, JSZip) {
    var blob = await renderDocx(doc, JSZip);
    if (typeof document === 'undefined') return blob;
    return saveBlob(blob, 'dossier-complet-' + slugOf(doc) + '.docx');
  }

  // ---- PDF (direct, jsPDF) ----------------------------------------------
  var PDF_STYLES = {
    Series: { size: 10, bold: true, color: [82, 82, 91], after: 12 },
    Title: { size: 28, bold: true, color: [24, 24, 27], after: 10, lead: 1.15 },
    Subtitle: { size: 14, color: [63, 63, 70], after: 34 },
    MetaLine: { size: 11, after: 0 },
    NoticeTitle: { size: 16, bold: true, after: 14 },
    FrontTitle: { size: 18, bold: true, color: [24, 24, 27], after: 12, keepNext: true },
    Part: { size: 22, bold: true, color: [24, 24, 27], after: 26, keepNext: true, rule: true },
    Heading1: { size: 15, bold: true, color: [24, 24, 27], before: 22, after: 8, keepNext: true },
    Heading2: { size: 12, bold: true, color: [24, 24, 27], before: 12, after: 4, keepNext: true },
    Body: { size: 11, after: 8 },
    Toc: { size: 11, after: 4, indent: 14 },
    TocPart: { size: 11, bold: true, before: 10, after: 4 },
    Note: { size: 10, color: [82, 82, 91], after: 7 },
    Bullet: { size: 11, after: 4, indent: 16 },
    CalloutLabel: { size: 8.5, bold: true, color: [82, 82, 91], after: 2, keepNext: true, indent: 12 },
    CalloutBody: { size: 12, after: 12, indent: 12, bar: true },
    KVLabel: { size: 9, bold: true, color: [82, 82, 91], after: 1, keepNext: true },
    KVValue: { size: 11, after: 6 },
    TableRow: { size: 10.5 },
    Footer: { size: 8.5, color: [113, 113, 122], after: 2 },
  };

  /** Caractères hors police PDF standard (WinAnsi) remplacés ; sinon retour à l'impression. */
  var PDF_REPLACE = { '\u2192': '->', '\u2190': '<-', '\u2610': '[ ]', '\u2265': '>=', '\u2264': '<=', '\u202f': ' ', '\u2009': ' ', '\u2011': '-', '\u2212': '-' };
  var WINANSI_EXTRA = '\u20ac\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u017d\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u017e\u0178';
  function pdfText(t) {
    return String(t).replace(/[\u2192\u2190\u2610\u2265\u2264\u202f\u2009\u2011\u2212]/g, function (c) { return PDF_REPLACE[c]; });
  }
  function pdfSafe(t) {
    for (var i = 0; i < t.length; i += 1) {
      var c = t.charCodeAt(i);
      if (c < 256) continue;
      if (WINANSI_EXTRA.indexOf(t[i]) < 0) return false;
    }
    return true;
  }

  // ---- Polices Noto (OFL) embarquées pour les écritures hors WinAnsi ----
  // Latin étendu, grec, cyrillique, vietnamien : Noto Sans ; arabe, hébreu : RTL
  // (mise en forme arabe + bidi par jsPDF, ordre des segments géré ici) ;
  // chinois, japonais, coréen : Noto Sans SC/JP/KR. Devanagari (hindi, marathi) :
  // glyphes mis en forme par HarfBuzz (WASM, chargé à la demande) et dessinés en
  // contours, avec le texte Unicode invisible par-dessus (recherche, copie, lecteurs
  // d'écran). Thaï : même chemin HarfBuzz (Noto Sans Thai), coupe des lignes par mots (Intl.Segmenter).
  var PDF_FONT_BASE = (function () {
    try {
      var s = typeof document !== 'undefined' && document.currentScript;
      if (s && s.src) return new URL('../fonts/noto/', s.src).href;
    } catch (e) { /* ignore */ }
    return 'assets/fonts/noto/';
  })();
  var HB_URL = PDF_FONT_BASE.replace(/fonts\/noto\/$/, 'vendor/harfbuzzjs/index.mjs');
  var CJK_RE = /[\u2E80-\u2FDF\u3000-\u30FF\u3100-\u31FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/;

  function inRanges(r, c) {
    var lo = 0; var hi = r.length - 1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (c < r[mid][0]) hi = mid - 1; else if (c > r[mid][1]) lo = mid + 1; else return true;
    }
    return false;
  }
  function pdfDocTexts(doc) {
    return flattenBlocks(doc).map(function (x) { return pdfText(x.text || ''); }).concat([pdfText(doc.title || '')]);
  }
  /** Choisit les polices nécessaires ; null si un caractère n'est couvert par aucune. */
  function pdfFontPlan(texts, manifest, lang) {
    var all = texts.join('\n');
    var l = langBase(lang || '');
    var cjk = l === 'ja' ? 'jp' : l === 'ko' ? 'kr' : l === 'zh' ? 'sc'
      : /[\uAC00-\uD7AF\u1100-\u11FF]/.test(all) ? 'kr' : /[\u3040-\u30FF]/.test(all) ? 'jp' : 'sc';
    var order = ['latin', 'arabic', 'hebrew', 'devanagari', 'thai', cjk, 'symbols'].filter(function (k) { return manifest.fonts[k]; });
    var need = {}; var cache = {};
    for (var i = 0; i < all.length; i += 1) {
      var c = all.codePointAt(i); if (c > 0xffff) i += 1;
      if (c === 10 || c === 13 || c === 9) continue;
      if (cache[c]) { need[cache[c]] = true; continue; }
      var k = null;
      for (var j = 0; j < order.length; j += 1) { if (inRanges(manifest.fonts[order[j]].ranges, c)) { k = order[j]; break; } }
      if (!k) return null;
      cache[c] = k; need[k] = true;
    }
    return { order: order, need: need, manifest: manifest };
  }
  function b64OfBytes(u8) {
    if (typeof Buffer !== 'undefined' && typeof window === 'undefined') return Buffer.from(u8).toString('base64');
    var s = ''; for (var i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s);
  }
  /**
   * Charge les polices Noto utiles au document. opts.read(nom) → ArrayBuffer|Uint8Array
   * (par défaut fetch sur assets/fonts/noto/). Retourne null si inutile ou impossible.
   */
  async function loadPdfFonts(doc, opts) {
    opts = opts || {};
    var read = opts.read || function (name) {
      return fetch((opts.base || PDF_FONT_BASE) + name).then(function (r) { if (!r.ok) throw new Error(name); return r.arrayBuffer(); });
    };
    var mbuf = await read('manifest.json');
    var manifest = JSON.parse(typeof mbuf === 'string' ? mbuf : new TextDecoder().decode(mbuf));
    var plan = pdfFontPlan(pdfDocTexts(doc), manifest, doc.lang);
    if (!plan) return null;
    plan.need.latin = true;
    plan.data = {};
    var keys = Object.keys(plan.need);
    for (var i = 0; i < keys.length; i += 1) {
      var files = manifest.fonts[keys[i]].files; plan.data[keys[i]] = {};
      var styles = Object.keys(files);
      for (var j = 0; j < styles.length; j += 1) {
        var buf = await read(files[styles[j]]);
        var u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
        plan.data[keys[i]][styles[j]] = b64OfBytes(u8);
        if (manifest.fonts[keys[i]].shaper === 'harfbuzz') {
          var hb = opts.harfbuzz || await import(opts.harfbuzzUrl || HB_URL);
          var face = new hb.Face(new hb.Blob(u8));
          plan.shapers = plan.shapers || {};
          plan.shapers[keys[i]] = plan.shapers[keys[i]] || { hb: hb, upem: face.upem, fonts: {} };
          plan.shapers[keys[i]].fonts[styles[j]] = new hb.Font(face);
        }
      }
    }
    return plan;
  }

  /** Moteur texte multi-polices : segmentation par police, coupe des lignes, RTL. */
  function unicodeWriter(pdf, plan) {
    var M = plan.manifest.fonts; var cache = {};
    Object.keys(plan.data).forEach(function (k) {
      Object.keys(plan.data[k]).forEach(function (st) {
        var f = 'noto-' + k + '-' + st + '.ttf';
        pdf.addFileToVFS(f, plan.data[k][st]);
        pdf.addFont(f, 'noto-' + k, st);
      });
    });
    function fontOf(c) {
      if (cache[c] !== undefined) return cache[c];
      var k = null;
      for (var j = 0; j < plan.order.length; j += 1) {
        var key = plan.order[j];
        if (plan.data[key] && inRanges(M[key].ranges, c)) { k = key; break; }
      }
      cache[c] = k; return k;
    }
    var cur = { style: 'normal', size: 10 };
    function styleFor(k) { return plan.data[k][cur.style] ? cur.style : (plan.data[k][cur.style.replace('italic', '')] ? cur.style.replace('italic', '') || 'normal' : 'normal'); }
    // Neutres : espaces, ponctuation, symboles ; chiffres = LTR faible (gardés en ordre).
    var NEUTRAL_RE = /[\s\p{P}\p{S}]/u;
    var MIRROR = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '«': '»', '»': '«', '<': '>', '>': '<', '‹': '›', '›': '‹' };
    function runs(t) {
      var out = [];
      for (var i = 0; i < t.length; i += 1) {
        var c = t.codePointAt(i); var ch = String.fromCodePoint(c); if (c > 0xffff) i += 1;
        var neutral = NEUTRAL_RE.test(ch);
        var k = fontOf(c) || 'latin';
        var dir = neutral ? 'n' : (M[k].rtl && !/\d/.test(ch) ? 'r' : 'l');
        // Un neutre est dessiné avec la police latine s'il y existe, sinon avec la sienne.
        if (neutral && plan.data.latin && inRanges(M.latin.ranges, c)) k = 'latin';
        var last = out[out.length - 1];
        if (last && last.k === k && last.dir === dir) last.t += ch;
        else out.push({ k: k, t: ch, dir: dir });
      }
      return out;
    }
    function fakeBold(k) { return cur.style.indexOf('bold') === 0 && !plan.data[k].bold && !plan.data[k].bolditalic; }
    function setRun(k) { pdf.setFont('noto-' + k, styleFor(k)); pdf.setFontSize(cur.size); }
    var SH = plan.shapers || {}; var shapeCache = {};
    /** Mise en forme HarfBuzz d'un segment : glyphes, avances et décalages (unités de la police). */
    function shaped(r) {
      var st = styleFor(r.k); var key = r.k + '|' + st + '|' + r.t;
      if (shapeCache[key]) return shapeCache[key];
      var S = SH[r.k]; var font = S.fonts[st] || S.fonts.normal;
      var buf = new S.hb.Buffer(); buf.addText(r.t); buf.guessSegmentProperties(); S.hb.shape(font, buf);
      var pos = buf.getGlyphPositions();
      var out = { font: font, upem: S.upem, glyphs: buf.getGlyphInfos().map(function (g, i) { return { id: g.codepoint, p: pos[i] }; }) };
      out.adv = out.glyphs.reduce(function (w, g) { return w + g.p.xAdvance; }, 0);
      if (buf.destroy) buf.destroy();
      shapeCache[key] = out; return out;
    }
    /** Contour SVG d'un glyphe (y vers le haut) → chemin jsPDF absolu (y vers le bas). */
    function glyphPath(svg, ox, oy, k) {
      var ops = []; var cx = 0; var cy = 0;
      var re = /([MLQCZ])([^MLQCZ]*)/g; var m;
      while ((m = re.exec(svg))) {
        var n = (m[2].match(/-?[\d.]+(?:e-?\d+)?/g) || []).map(Number);
        var X = function (v) { return ox + v * k; }; var Y = function (v) { return oy - v * k; };
        if (m[1] === 'M') { ops.push({ op: 'm', c: [X(n[0]), Y(n[1])] }); cx = n[0]; cy = n[1]; }
        else if (m[1] === 'L') { ops.push({ op: 'l', c: [X(n[0]), Y(n[1])] }); cx = n[0]; cy = n[1]; }
        else if (m[1] === 'Q') {
          var c1x = cx + 2 / 3 * (n[0] - cx); var c1y = cy + 2 / 3 * (n[1] - cy);
          var c2x = n[2] + 2 / 3 * (n[0] - n[2]); var c2y = n[3] + 2 / 3 * (n[1] - n[3]);
          ops.push({ op: 'c', c: [X(c1x), Y(c1y), X(c2x), Y(c2y), X(n[2]), Y(n[3])] }); cx = n[2]; cy = n[3];
        } else if (m[1] === 'C') { ops.push({ op: 'c', c: [X(n[0]), Y(n[1]), X(n[2]), Y(n[3]), X(n[4]), Y(n[5])] }); cx = n[4]; cy = n[5]; }
        else ops.push({ op: 'h', c: [] });
      }
      return ops;
    }
    /** Segment mis en forme : contours remplis à la couleur du texte, puis texte Unicode invisible. */
    function drawShaped(r, x, y, w) {
      var sh = shaped(r); var k = cur.size / sh.upem; var gx = 0;
      var c = cur.color || [26, 24, 20];
      pdf.setFillColor(c[0], c[1], c[2]);
      sh.glyphs.forEach(function (g) {
        var ops = glyphPath(sh.font.glyphToPath(g.id), x + (gx + g.p.xOffset) * k, y - g.p.yOffset * k, k);
        if (ops.length) { pdf.path(ops); pdf.fill(); }
        gx += g.p.xAdvance;
      });
      setRun(r.k);
      // Texte invisible à la largeur mise en forme : sélection et extraction en Unicode logique.
      var nat = pdf.getTextWidth(r.t);
      pdf.text(r.t, x, y, { renderingMode: 'invisible', charSpace: nat && r.t.length > 1 ? (w - nat) / (r.t.length - 1) : 0 });
    }
    function runW(r) {
      if (SH[r.k]) return shaped(r).adv * cur.size / shaped(r).upem;
      setRun(r.k); return pdf.getTextWidth(r.t);
    }
    function width(t) { return runs(t).reduce(function (w, r) { return w + runW(r); }, 0); }
    function baseRtl(rs) {
      for (var i = 0; i < rs.length; i += 1) { if (rs[i].dir !== 'n') return rs[i].dir === 'r'; }
      return false;
    }
    /** Bidi simplifié (UAX#9 au niveau des segments) : neutres résolus par leurs voisins, sinon direction de base. */
    function resolve(rs, rtl) {
      return rs.map(function (r, i) {
        if (r.dir !== 'n') return r;
        var prev = null; var next = null;
        for (var a = i - 1; a >= 0; a -= 1) if (rs[a].dir !== 'n') { prev = rs[a].dir; break; }
        for (var b = i + 1; b < rs.length; b += 1) if (rs[b].dir !== 'n') { next = rs[b].dir; break; }
        var d = prev && prev === next ? prev : (rtl ? 'r' : 'l');
        if (d === 'r') return { k: r.k, dir: 'r', neutral: true, t: r.t.split('').map(function (ch) { return MIRROR[ch] || ch; }).join('') };
        return { k: r.k, dir: 'l', t: r.t };
      });
    }
    /** Texte visuel d'un segment RTL : l'arabe est mis en forme et inversé par jsPDF ; le reste est inversé ici. */
    function rtlText(r) {
      if (r.k === 'arabic' && !r.neutral) return r.t;
      return Array.from(r.t).reverse().join('');
    }
    // Thaï : pas d'espace entre les mots ; coupure aux limites de mots (Intl.Segmenter), sinon par caractère.
    var THAI_RE = /[\u0E00-\u0E7F]/;
    var thaiSeg = null;
    try { if (typeof Intl !== 'undefined' && Intl.Segmenter) thaiSeg = new Intl.Segmenter('th', { granularity: 'word' }); } catch (e) { thaiSeg = null; }
    function thaiWords(toks) {
      var out = [];
      toks.forEach(function (tok) {
        if (!THAI_RE.test(tok)) { out.push(tok); return; }
        if (thaiSeg) { Array.from(thaiSeg.segment(tok)).forEach(function (sg) { out.push(sg.segment); }); return; }
        out.push(tok);
      });
      return out;
    }
    function split(t, maxW) {
      var lines = [];
      // Chinois et japonais : coupure possible entre chaque caractère ; coréen : coupure aux espaces (mots).
      var TOK = new RegExp('\\s+|[\\u2E80-\\u2FDF\\u3000-\\u30FF\\u3100-\\u31FF\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF\\uFF00-\\uFFEF]|[^\\s\\u2E80-\\u2FDF\\u3000-\\u30FF\\u3100-\\u31FF\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF\\uFF00-\\uFFEF]+', 'g');
      String(t).split('\n').forEach(function (para) {
        var toks = thaiWords(para.match(TOK) || []);
        var line = '';
        toks.forEach(function (tok) {
          var cand = line + tok;
          if (!line || width(cand) <= maxW) { line = cand; }
          else { lines.push(line.replace(/\s+$/, '')); line = /^\s+$/.test(tok) ? '' : tok; }
          while (width(line) > maxW && line.length > 1) {
            var n = line.length - 1; while (n > 1 && width(line.slice(0, n)) > maxW) n -= 1;
            lines.push(line.slice(0, n)); line = line.slice(n);
          }
        });
        lines.push(line.replace(/\s+$/, '') || ' ');
      });
      return lines;
    }
    /** Écrit une ligne. align 'right' force l'alignement à droite ; une ligne à base RTL est toujours alignée à droite. */
    function draw(t, xL, xR, y, align, docRtl) {
      var raw = runs(t);
      // Document RTL : direction de paragraphe RTL dès que la ligne contient de l'écriture RTL
      // (puces et numéros à droite) ; une ligne entièrement latine reste LTR.
      var rtl = docRtl ? raw.some(function (r) { return r.dir === 'r'; }) : baseRtl(raw);
      var rs = resolve(raw, rtl);
      // Blocs visuels : suites de segments de même direction.
      var blocks = [];
      rs.forEach(function (r) {
        var last = blocks[blocks.length - 1];
        if (last && last.dir === r.dir) last.runs.push(r); else blocks.push({ dir: r.dir, runs: [r] });
      });
      if (rtl) blocks.reverse();
      blocks.forEach(function (bk) { if (bk.dir === 'r') bk.runs.reverse(); });
      var flat = [];
      blocks.forEach(function (bk) { bk.runs.forEach(function (r) { flat.push(r); }); });
      var ws = flat.map(runW);
      var total = ws.reduce(function (s, w) { return s + w; }, 0);
      var x = (rtl || align === 'right') ? xR - total : xL;
      flat.forEach(function (r, i) {
        if (SH[r.k]) drawShaped(r, x, y, ws[i]);
        else if (fakeBold(r.k)) {
          // Police sans graisse grasse (CJK) : gras simulé par contour du glyphe à la couleur du texte.
          setRun(r.k); var fc = cur.color || [26, 24, 20];
          pdf.setDrawColor(fc[0], fc[1], fc[2]); pdf.setLineWidth(cur.size * 0.035);
          pdf.text(r.t, x, y, { renderingMode: 'fillThenStroke' });
        }
        else { setRun(r.k); pdf.text(r.dir === 'r' ? rtlText(r) : r.t, x, y); }
        x += ws[i];
      });
    }
    return {
      font: function (st) {
        var c = st.color || [26, 24, 20];
        cur = { style: st.bold && st.italic ? 'bolditalic' : st.bold ? 'bold' : st.italic ? 'italic' : 'normal', size: st.size, color: c };
        pdf.setFontSize(st.size);
        pdf.setTextColor(c[0], c[1], c[2]);
      },
      split: split,
      draw: draw,
      hasRtl: function (t) { return runs(t).some(function (r) { return r.dir === 'r'; }); },
      width: width,
    };
  }

  /**
   * PDF direct. Sans `fonts` : Helvetica (WinAnsi) ou null si le texte en sort.
   * Avec `fonts` (loadPdfFonts) : polices Noto embarquées ; null si un caractère n'est pas couvert.
   */
  function renderPdf(doc, jspdfNs, fonts) {
    var ns = jspdfNs || (typeof globalThis !== 'undefined' && globalThis.jspdf);
    if (!ns || !ns.jsPDF) throw new Error('jsPDF missing');
    var paras = flattenBlocks(doc).map(function (x) {
      var o = Object.assign({}, x, { text: pdfText(x.text) });
      if (x.cells) o.cells = x.cells.map(pdfText);
      return o;
    });
    var allText = [];
    paras.forEach(function (x) { allText.push(x.text || ''); if (x.cells) allText = allText.concat(x.cells); });
    allText.push(pdfText(doc.title || ''));
    var safe = allText.every(pdfSafe);
    if (!safe && !fonts) return null;
    if (!safe && !pdfFontPlan(allText, fonts.manifest, doc.lang)) return null;
    var a4 = (doc.pageFormat || (doc.meta && doc.meta.pageFormat)) === 'a4';
    var pdf = new ns.jsPDF({ unit: 'pt', format: a4 ? 'a4' : 'letter', compress: true });
    pdf.setProperties({ title: pdfText(doc.title || ''), creator: DOC_BRAND.name, author: DOC_BRAND.name, subject: 'License: ' + DOC_BRAND.license.spdx + ' — ' + DOC_BRAND.license.url, keywords: DOC_BRAND.license.spdx });
    if (doc.lang && pdf.setLanguage) { try { pdf.setLanguage(doc.lang); } catch (e) { /* ignore */ } }
    var W = pdf.internal.pageSize.getWidth();
    var H = pdf.internal.pageSize.getHeight();
    var M = 64; var TOP = 64; var BOTTOM = H - 70; var TW = W - 2 * M;
    var y = TOP; var first = true; var onCover = true;
    var INK = [24, 24, 27]; var LINE = [212, 212, 216];
    var footLine = '', creditX = null, creditPage = 0;
    var lastHead = null;
    var uw = safe ? null : unicodeWriter(pdf, fonts);
    // Mise en page miroir pour les langues écrites de droite à gauche.
    var RTL = !!uw && /^(ar|he|fa|ur|yi)$/.test(langBase(doc.lang || ''));
    function font(st, bold) {
      if (bold && !st.bold) st = Object.assign({}, st, { bold: true });
      if (uw) return uw.font(Object.assign({ color: INK }, st));
      pdf.setFont('helvetica', st.bold ? 'bold' : 'normal');
      pdf.setFontSize(st.size);
      var c = st.color || INK;
      pdf.setTextColor(c[0], c[1], c[2]);
    }
    function lineH(st) { return st.size * (st.lead || 1.45); }
    function splitT(t, w) { return uw ? uw.split(t, w) : pdf.splitTextToSize(t, w); }
    function textAt(t, xL, xR, yy, align) {
      if (uw) uw.draw(t, xL, xR, yy, align || 'left', RTL);
      else if (align === 'right') pdf.text(t, xR, yy, { align: 'right' });
      else pdf.text(t, xL, yy);
    }
    function rule(c, w, yy) { pdf.setDrawColor(c[0], c[1], c[2]); pdf.setLineWidth(w); pdf.line(M, yy, W - M, yy); }
    function newPage() { pdf.addPage(); y = TOP; }
    function colWidths(x) {
      var n = x.cells.length;
      if (x.facts && n === 2) return [TW * 0.28, TW * 0.72];
      if (x.signatures && n === 3) return [TW * 0.38, TW * 0.22, TW * 0.4];
      if (n === 3) return [TW * 0.48, TW * 0.26, TW * 0.26];
      var w = []; for (var k = 0; k < n; k += 1) w.push(TW / n); return w;
    }
    function drawRow(x, keepAfter) {
      var st = PDF_STYLES.TableRow; var pad = 6;
      var ws = colWidths(x);
      var cellLines = x.cells.map(function (c, k) {
        font(st, x.head || (x.facts && k === 0));
        return splitT(c || ' ', ws[k] - 2 * pad);
      });
      var nl = Math.max.apply(null, cellLines.map(function (l) { return l.length; }));
      var rowH = nl * lineH(st) + 2 * pad;
      if (x.signatures && !x.head) rowH = Math.max(rowH, 36);
      // Dernière ligne de signatures : garder la ligne qui suit sur la même page.
      if (y + rowH + (keepAfter || 0) > BOTTOM) {
        newPage();
        if (lastHead && !x.head) { rule(INK, 1, y); drawRow(lastHead); }
      }
      // RTL : première colonne à droite (tableau en miroir).
      var cx = RTL ? W - M : M;
      cellLines.forEach(function (lines, k) {
        font(st, x.head || (x.facts && k === 0));
        var x0 = RTL ? cx - ws[k] : cx;
        lines.forEach(function (ln, li) { textAt(ln, x0 + pad, x0 + ws[k] - pad, y + pad + st.size + li * lineH(st)); });
        cx += RTL ? -ws[k] : ws[k];
      });
      y += rowH;
      if (x.head) rule(INK, 1, y); else rule(LINE, 0.5, y);
    }
    paras.forEach(function (x, i) {
      if (x.style === 'Footer') { footLine = footLine || x.text; return; }
      // Crédit : posé en bas de sa page (page 2), juste au-dessus du pied, au moment du pied.
      if (x.credit) { creditX = x; creditPage = pdf.getNumberOfPages(); return; }
      var st = PDF_STYLES[x.style] || PDF_STYLES.Body;
      if (x.breakBefore && !first) { newPage(); onCover = false; }
      if (onCover && x.style === 'Series') y = H * 0.3;
      if (x.cells) {
        var prev = paras[i - 1];
        if (!prev || !prev.cells) { y += 4; lastHead = null; if (!x.head) rule(INK, 1, y); }
        if (x.head) lastHead = x;
        var nxt = paras[i + 1];
        drawRow(x, (x.signatures && !x.head && !(nxt && nxt.cells)) ? 48 : 0);
        var nx = paras[i + 1];
        if (!nx || !nx.cells) y += 14;
        first = false;
        return;
      }
      if (x.style === 'MetaLine') {
        // Couverture : rangées étiquette / valeur entre filets.
        var bits = x.text.split(' : ');
        var lab = bits.shift(); var val = bits.join(' : ');
        if (!paras[i - 1] || paras[i - 1].style !== 'MetaLine') rule(INK, 1.5, y);
        font(PDF_STYLES.Note, true);
        if (RTL) textAt(lab, W - M - TW * 0.3, W - M, y + 19, 'right');
        else textAt(lab, M, M + TW * 0.3, y + 19);
        font(st);
        var vl = splitT(val || ' ', TW * 0.68);
        vl.forEach(function (ln, li) {
          if (RTL) textAt(ln, M, M + TW * 0.68, y + 19 + li * lineH(st));
          else textAt(ln, M + TW * 0.32, W - M, y + 19 + li * lineH(st));
        });
        y += 12 + vl.length * lineH(st);
        rule(LINE, 0.5, y);
        first = false;
        return;
      }
      if (x.style === 'Part') y = Math.max(y, H * 0.14);
      else if (y > TOP) y += (st.before || 0);
      font(st);
      var indent = st.indent || 0;
      // Une URL longue n'est jamais coupée au milieu : lien court cliquable vers l'adresse complète.
      var txt = x.text || ' ';
      var href = x.link;
      var mU = !href && txt.match(/https?:\/\/[^\s)»”]+/);
      if (mU) { href = mU[0].replace(/[.,;]$/, ''); if (href.length > 48) txt = txt.replace(href, shortUrl(href)); }
      var lines = splitT(txt, TW - indent);
      var need = lines.length * lineH(st);
      if (st.keepNext && paras[i + 1]) need += lineH(PDF_STYLES[paras[i + 1].style] || PDF_STYLES.Body) * 3;
      if (y + Math.min(need, lineH(st) * 4) > BOTTOM) newPage();
      var y0 = y;
      lines.forEach(function (ln) {
        if (y + lineH(st) > BOTTOM) { newPage(); font(st); y0 = y; }
        if (RTL) textAt(ln, M, W - M - indent, y + st.size);
        else textAt(ln, M + indent, W - M, y + st.size);
        if (href && typeof pdf.link === 'function') pdf.link(RTL ? M : M + indent, y, TW - indent, lineH(st), { url: href });
        y += lineH(st);
      });
      if (st.bar) { pdf.setDrawColor(INK[0], INK[1], INK[2]); pdf.setLineWidth(2.5); var bx = RTL ? W - M - 1 : M + 1; pdf.line(bx, Math.max(TOP, y0 - 14), bx, y); }
      if (st.rule) { y += 6; rule(INK, 1.5, y); }
      y += st.after || 0;
      first = false;
    });
    var n = pdf.getNumberOfPages();
    for (var pg = 2; pg <= n; pg += 1) {
      pdf.setPage(pg);
      rule(LINE, 0.5, H - 48);
      font(PDF_STYLES.Footer);
      if (footLine) {
        // 🄯 dessiné en vecteur : un © en miroir (cercle + arc ouvert à gauche).
        var fs = PDF_STYLES.Footer.size, r = fs * 0.36, cx = M + r, cy = H - 34 - fs * 0.33;
        var fc = PDF_STYLES.Footer.color;
        pdf.setDrawColor(fc[0], fc[1], fc[2]); pdf.setLineWidth(0.6);
        pdf.circle(cx, cy, r, 'S');
        var ri = r * 0.5, prev = null;
        for (var a = -130; a <= 130; a += 10) {
          var rad = a * Math.PI / 180, pt = [cx + ri * Math.cos(rad), cy + ri * Math.sin(rad)];
          if (prev) pdf.line(prev[0], prev[1], pt[0], pt[1]);
          prev = pt;
        }
        var tx0 = M + 2 * r + fs * 0.3;
        var wOf = function (t) { return uw && uw.width ? uw.width(t) : pdf.getTextWidth(t); };
        // ❤ en texte (U+2764, police Noto Sans Symbols 2 embarquée), en rouge comme en HTML.
        var hAt = footLine.indexOf(DOC_BRAND.heart);
        // En RTL, les trois morceaux seraient chacun alignés à droite et se superposeraient : une seule ligne.
        if (hAt < 0 || RTL) textAt(footLine, tx0, W - M - 60, H - 34);
        else {
          var pre = footLine.slice(0, hAt), post = footLine.slice(hAt + DOC_BRAND.heart.length);
          var xH = tx0 + wOf(pre);
          textAt(pre, tx0, W - M - 60, H - 34);
          font(Object.assign({}, PDF_STYLES.Footer, { color: DOC_BRAND.heartColor }));
          textAt(DOC_BRAND.heart, xH, W - M - 60, H - 34);
          font(PDF_STYLES.Footer);
          textAt(post, xH + wOf(DOC_BRAND.heart), W - M - 60, H - 34);
        }
        var lic = DOC_BRAND.license, at = footLine.indexOf(lic.short);
        if (at >= 0 && !RTL && typeof pdf.link === 'function') {
          var wPre = wOf(footLine.slice(0, at));
          var wLic = uw && uw.width ? uw.width(lic.short) : pdf.getTextWidth(lic.short);
          pdf.link(tx0 + wPre, H - 34 - fs, wLic, fs * 1.2, { url: lic.url });
        }
      }
      textAt(pg + ' / ' + n, M, W - M, H - 34, 'right');
      if (creditX && pg === creditPage) {
        var cst = PDF_STYLES.Note;
        font(cst);
        var cl = splitT(creditX.text, TW), cy0 = H - 60 - (cl.length - 1) * lineH(cst);
        cl.forEach(function (ln, k) { textAt(ln, M, W - M, cy0 + k * lineH(cst)); });
        if (creditX.link && typeof pdf.link === 'function') pdf.link(M, cy0 - cst.size, TW, cl.length * lineH(cst), { url: creditX.link });
      }
    }
    return pdf;
  }

  async function downloadPdf(doc, jspdfNs, opts) {
    var pdf = null;
    try {
      pdf = renderPdf(doc, jspdfNs);
      if (!pdf) {
        var fonts = await loadPdfFonts(doc, opts && opts.fonts);
        if (fonts) pdf = renderPdf(doc, jspdfNs, fonts);
      }
    } catch (e) { pdf = null; }
    if (!pdf) return printPdf(doc);
    var name = 'dossier-complet-' + slugOf(doc) + '.pdf';
    if (typeof document === 'undefined') return { supported: true, method: 'pdf', data: pdf.output('arraybuffer') };
    saveBlob(pdf.output('blob'), name);
    return { supported: true, method: 'pdf', filename: name };
  }

  // Public API
  var Assembler = {
    name: 'GovernanceDocumentAssembler',
    version: '1.3.0',
    DOCUMENT_STATUSES: DOCUMENT_STATUSES,
    defaultProfile: defaultProfile,
    mergeProfile: mergeProfile,
    assemble: assemble,
    /** @deprecated alias */
    assembleMasterDocument: function (modules, opts) { return assemble(modules, opts); },
    treeToHtml: treeToHtml,
    appendAnnex: appendAnnex,
    masterDocumentToHtml: treeToHtml,
    printCss: printCss,
    polishDisplay: polishDisplay,
    territoryLabel: territoryLabel,
    humanId: humanId,
    castingVoteRule: castingVoteRule,
    castingVoteClause: function (leaf, lang, pack) { return DI.withLang(lang || 'en', function () { return castingVoteClause(leaf, lang === 'fr', lang, pack); }); },
    renderOdt: renderOdt,
    downloadOdt: downloadOdt,
    downloadMasterOdt: function (doc, JSZip) { return downloadOdt(doc, JSZip); },
    downloadHtml: downloadHtml,
    downloadMasterHtml: downloadHtml,
    downloadPdf: downloadPdf,
    renderPdf: renderPdf,
    loadPdfFonts: loadPdfFonts,
    pdfFontPlan: pdfFontPlan,
    printPdf: printPdf,
    renderDocx: renderDocx,
    downloadDocx: downloadDocx,
    flattenBlocks: flattenBlocks,
    downloadMasterPdf: downloadPdf,
    renderPdfHint: renderPdfHint,
    blocksToOdtBody: blocksToOdtBody,
  };

  global.GovernanceDocumentAssembler = Assembler;
  // Back-compat aliases used by generate.html
  global.MutuaMasterDocument = Assembler;

})(typeof window !== 'undefined' ? window : globalThis);

if (typeof module !== 'undefined' && module.exports) {
  module.exports = globalThis.GovernanceDocumentAssembler;
}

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
      design_draft: 'Projet',
      validation_draft: 'Brouillon de validation',
      revised: 'Version révisée',
      proposed_to_assembly: 'Version proposée à l’assemblée',
      adopted: 'Version adoptée',
      superseded: 'Version remplacée',
      archived: 'Version archivée',
    },
    en: {
      design_draft: 'Draft',
      validation_draft: 'Validation draft',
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
    'project',
    'identity_mission',
    'legal_framework',
    'membership',
    'governance',
    'meetings',
    'anti_capture',
    'economic_rules',
    'continuity',
    'due_process',
    'emergency',
    'amendments',
    'dissolution',
    'optional_policies',
    'member_handbook',
    'sources',
    'version_history',
    'adoption',
    'annex_power_matrix',
  ];

  var REMOVED_SECTIONS = ['epistemic_claims', 'professional_validation', 'resilience'];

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

  function polishDisplay(text, lang) {
    if (lang === 'fr' || text == null || text === '') return text;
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

  function humanId(id, lang) {
    if (id == null || id === '') return '—';
    var s = String(id).trim();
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
      var st = id.slice(3).toUpperCase();
      return lang === 'fr' ? (st + ' (États-Unis)') : DI.t(lang, '{st} (United States)', { st: st });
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
      (lang === 'fr'
        ? 'Dossier pour l’assemblée de constitution — {name}'
        : DI.t(lang, 'Founding assembly dossier — {name}', null));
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
    'This document is a draft produced automatically by Mutua from your answers and the public laws of the chosen territory.',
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
    var docVersion = options.documentVersion || '1.0';
    var generatedAt = packMeta.generatedAt || new Date().toISOString();
    var versionHistory = options.versionHistory || [
      {
        version: docVersion,
        date: generatedAt,
        change: DI.pick(fr, 'Studio generation (draft)'),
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
      var isFront = sid === 'cover' || sid === 'toc' || sid === 'notice';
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
        blocks: def.blocks || [],
        crossRef: def.crossRef || null,
      });
    });

    // TOC: number + title only (render as plain list — not <ol> + number again)
    var tocItems = sections.filter(function (s) {
      return !s.isFront;
    }).map(function (s) {
      return { n: s.number, title: s.title };
    });
    var crossRefs = {};
    sections.forEach(function (s) {
      crossRefs[s.id] = { number: s.number, title: s.title };
    });

    // Inject TOC items into toc section
    sections.forEach(function (s) {
      if (s.id === 'toc') {
        s.blocks = [
          { type: 'toc', title: DI.pick(fr, 'Table of contents'), items: tocItems },
        ];
      }
      // Resolve cross-ref placeholders in text (including power matrix cells)
      s.blocks = (s.blocks || []).map(function (b) {
        function resolve(text) {
          if (!text || text.indexOf('{{ref:') < 0) return text;
          return text.replace(/\{\{ref:([a-z0-9_]+)\}\}/g, function (_, id) {
            var r = crossRefs[id];
            return r ? (r.number + ' « ' + r.title + ' »') : id;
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
        // Auteur : source unique (voir AUTHORS).
        var author = (typeof window !== 'undefined' && window.MutuaAuthor) || { name: 'Charles Tison', year: 2026, email: 'charles@tison.pro' };
        var credit = '© ' + author.year + ' ' + author.name + ' — Mutua' + (author.email ? ' (' + author.email + ')' : '');
        blocks.push({
          type: 'legalNotice',
          title: s.title,
          paragraphs: (s.blocks || []).map(function (b) { return b && b.text; }).filter(Boolean).concat([credit]),
        });
        return;
      }
      blocks.push({ type: 'h1', n: s.number, title: s.title, sectionId: s.id });
      (s.blocks || []).forEach(function (b) { blocks.push(b); });
    });

    // Footer — plain language (no leaf/grade/hash dump)
    var footerLines = [
      title,
      (DI.pick(fr, 'Territory: ')) + territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang),
    ];
    if (!isAdopted) {
      footerLines.push(DI.pick(fr, 'NOT ADOPTED — DRAFT'));
    }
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
    var packMeta = ctx.packMeta;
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
    function N(text) { return { type: 'note', text: text }; }
    function UL(items) { return { type: 'ul', items: dedupeStrings(items) }; }
    function OL(items) { return { type: 'ol', items: items }; }
    function KV(rows) { return { type: 'kv', rows: rows }; }
    function H2(n, title) { return { type: 'h2', n: n, title: title }; }

    out.cover = {
      title: 'cover',
      blocks: [{
        type: 'docHeader',
        series: DI.pick(fr, 'MUTUA · INCORPORATION AND GOVERNANCE DOSSIER'),
        title: ctx.title,
        subtitle: ctx.isAdopted
          ? (DI.pick(fr, 'Adopted version — retain adoption records'))
          : (DI.pick(fr, 'Draft for the first founding assembly — not adopted')),
        meta: [
          [DI.pick(fr, 'Organization'), identity.legalName || identity.displayName || '—'],
          [DI.pick(fr, 'Territory'), territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang)],
          [DI.pick(fr, 'Registered office'), identity.registeredOfficeCity || '—'],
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
        if (l !== lang) acc.push(P(DI.t(l, 'Legal notice')));
        NOTICE_EN.forEach(function (en) { acc.push(P(DI.t(l, en))); });
        return acc;
      }, []).concat([
        !ctx.isAdopted
          ? P(DI.pickF(fr, 'Current status: {s}.', { s: ctx.statusText }))
          : null,
      ]).filter(Boolean),
    };

    // Dragon-panel: scannable one-pager (ops + Mondragón-style principles)
    var reserved = ((model.powers) || []).filter(function (p) { return p.reserved; });
    var powerLines = reserved.slice(0, 6).map(function (p) {
      return humanId(p.id, lang) + ' — ' + humanId(p.ownerBodyCanonical || p.ownerBody || 'general_assembly', lang);
    });
    out.executive_summary = {
      title: DI.pick(fr, 'Summary'),
      blocks: [
        OL(DI.pickAll(fr, [
            'Mission protected — amendment reserved to the members’ assembly.',
            'One member, one vote, regardless of shares held.',
            'Board runs day-to-day; the assembly keeps the mission.',
            'Emergencies are time-bound and must be ratified.',
            'Conflicts of interest: disclosure + recusal.',
          ])),
        H2('', DI.pick(fr, 'Reserved powers (excerpt)')),
        powerLines.length
          ? UL(powerLines)
          : P(DI.pick(fr, 'See power matrix annex.')),
      ],
    };

    // Karp-grade: what we claim vs do not claim
    out.epistemic_claims = {
      title: DI.pick(fr, 'What Mutua claims — and does not claim'),
      blocks: [
        H2('', DI.pick(fr, 'Claims (product)')),
        UL(DI.pickAll(fr, [
            'Same founder journey for every territory in the catalogue (territorial equity).',
            'One coherent master document exportable (PDF / ODT / HTML) with visible draft status.',
            'Design safeguards (mission, reserved powers, emergency, resilience) labelled as such.',
            'Sources and pack fingerprint exposed for provenance.',
          ])),
      ],
    };

    // Slim identity card (optional if profile still lists metadata)
    out.metadata = {
      title: DI.pick(fr, 'Identity card'),
      blocks: [
        KV([
          [DI.pick(fr, 'Legal name'), identity.legalName || '—'],
          [DI.pick(fr, 'Display name'), identity.displayName || '—'],
          [DI.pick(fr, 'Registered office'), identity.registeredOfficeCity || '—'],
          [DI.pick(fr, 'Type'), humanId(identity.coopTypeLocalId, lang)],
          [DI.pick(fr, 'Territory'), territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang)],
          [DI.pick(fr, 'Document status'), ctx.statusText],
          [DI.pick(fr, 'Version'), ctx.docVersion],
        ]),
      ],
    };

    out.toc = { title: DI.pick(fr, 'Table of contents'), blocks: [] };

    out.project = {
      title: DI.pick(fr, 'Co-operative project overview'),
      blocks: [
        P(identity.sector
          ? ((DI.pick(fr, 'Activity: ')) + identity.sector)
          : (DI.pick(fr, 'Activity to be specified.'))),
        identity.theme ? P((DI.pick(fr, 'Identity theme: ')) + identity.theme) : null,
      ].filter(Boolean),
    };

    var vocab = (modules.memberHandbook && modules.memberHandbook.vocabulary) ||
      (modules.designSummary && modules.designSummary.roles) || [];
    // Only show vocabulary when internal label differs from legal term
    var vocabRows = (vocab || []).map(function (v) {
      var legal = v.legal || v.legal_label || humanId(v.canonical || v.canonical_id, lang);
      var org = v.organization || v.organization_label || '';
      if (!org || org === legal) return null;
      return [legal, org];
    }).filter(Boolean);
    out.identity_mission = {
      title: DI.pick(fr, 'Identity, mission and purpose'),
      blocks: [
        H2('1', DI.pick(fr, 'Mission')),
        { type: 'mission', text: (mission && mission.statement) || (DI.pick(fr, '[Mission to draft]')) },
        CO(mission.source || 'organization_choice', DI.pick(fr, 'The mission is protected; amendment is a reserved power (see {{ref:governance}} and {{ref:annex_power_matrix}}).')),
      ].concat(vocabRows.length
        ? [
          H2('2', DI.pick(fr, 'Internal labels')),
          KV(vocabRows),
          N(DI.pick(fr, 'Official filings use the legal term. Internal labels do not hide responsibility.')),
        ]
        : []),
    };

    out.legal_framework = {
      title: DI.pick(fr, 'Legal framework and territory'),
      blocks: [
        KV([
          [DI.pick(fr, 'Territory'), territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang)],
          packMeta.lawName
            ? [DI.pick(fr, 'Applicable law'), packMeta.lawName]
            : null,
          [DI.pick(fr, 'Current as of'), localizedDate(ctx.generatedAt, lang)],
          packMeta.officialSource || packMeta.sourceUrl
            ? [DI.pick(fr, 'Official source'), packMeta.officialSource || packMeta.sourceUrl]
            : null,
        ].filter(Boolean)),
      ].concat((ctx.profile.mandatory_notices || []).map(function (n) {
        return CO('local_law', n);
      })),
    };

    var members = (modules.designSummary && modules.designSummary.memberClasses) || model.memberClasses || [];
    out.membership = {
      title: DI.pick(fr, 'Members and member classes'),
      blocks: members.length
        ? [UL(members.map(function (m) {
          var vote = m.voting === false ? (DI.pick(fr, 'non-voting')) : (DI.pick(fr, 'voting'));
          return (m.legal_label || m.organization_label || m.canonical_id || m.id) + ' — ' + vote;
        }))]
        : [CO('open_question', DI.pick(fr, 'Member classes to specify.'))],
    };

    var bodies = (modules.designSummary && modules.designSummary.bodies) || model.bodies || [];
    var powers = (modules.powerMatrix && modules.powerMatrix.powers) || [];
    out.governance = {
      title: DI.pick(fr, 'Bodies, roles and power'),
      blocks: [
        UL(bodies.map(function (b) {
          return (b.legal_label || b.organization_label || b.canonical_id) +
            (b.sizeTarget ? ' (' + (DI.pick(fr, 'target ')) + b.sizeTarget + ')' : '');
        })),
        CO('mutua_safeguard', DI.pick(fr, 'Assembly reserved powers are not delegated. Detail: {{ref:annex_power_matrix}}.')),
      ],
    };

    var meetings = (modules.charter && modules.charter.meetingRules) || model.meetingRules || [];
    out.meetings = {
      title: DI.pick(fr, 'Decision-making and meeting rules'),
      blocks: meetings.length
        ? meetings.map(function (m, i) {
          var bodyName = humanId(m.bodyId || m.id, lang);
          return [
            H2(String(i + 1), bodyName),
            UL([
              (DI.pick(fr, 'Notice: ')) + (m.noticeDays != null ? m.noticeDays + (DI.pick(fr, ' days')) : '—'),
              quorumLine(m, fr),
              m.alternateConvocationRole
                ? ((DI.pick(fr, 'Alternate convening: ')) + humanId(m.alternateConvocationRole, lang))
                : (DI.pick(fr, 'Alternate convening: not defined')),
            ]),
          ];
        }).reduce(function (a, b) { return a.concat(b); }, [])
        : [CO('open_question', DI.pick(fr, 'Meeting rules to define.'))],
    };
    out.meetings.blocks = out.meetings.blocks.concat([
      H2('', DI.pick(fr, 'Annual meeting')),
      P(DI.pickF(fr, 'The annual meeting is held within {n} months after the financial year ends, or within the legal deadline if shorter. The board presents the financial statements there. Members also receive a simple financial report at least twice a year.', { n: (S && S.agmMonths) || 4 })),
    ]);

    var cont0 = (modules.continuityPlan && modules.continuityPlan.continuity) || model.continuity || {};
    var ac = model.antiCapture || {};
    var term0 = cont0.termYears || 2;
    var maxCons = ac.maxConsecutiveTerms || cont0.maxConsecutiveTerms || 2;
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
          DI.pick(fr, 'A tied vote means the motion is rejected. The chair has no casting vote.'),
          DI.pick(fr, 'The chair cannot force a vote. An item requested by the board or by 10% of members goes on the agenda.'),
          DI.pick(fr, 'Amending the mission or the bylaws requires two thirds of votes cast at the assembly; dissolution or conversion into another type of company requires three quarters.'),
        ]),
      ],
    };

    var fins = model.financialControls || [];
    out.economic_rules = {
      title: DI.pick(fr, 'Economic organization'),
      blocks: [
        fins.length
          ? UL(fins.map(function (f) {
            var name = f.label || humanId(f.id, lang);
            return name + (f.dualSignature ? (DI.pick(fr, ' — dual signature required')) : '');
          }))
          : CO('recommendation', DI.pick(fr, 'Provide financial controls (budget, signatures) in a policy.')),
        S && SV ? H2('1', DI.pick(fr, 'Indivisible reserve')) : null,
        S && SV ? P(SV.reserveSentence(S, fr)) : null,
        S && SV ? H2('2', DI.pick(fr, 'Share redemption')) : null,
        S && SV ? P(SV.redemptionSentence(S, fr)) : null,
      ].filter(Boolean),
    };

    var cont = (modules.continuityPlan && modules.continuityPlan.continuity) || model.continuity || {};
    out.continuity = {
      title: DI.pick(fr, 'Continuity, succession and crises'),
      blocks: [
        UL([
          (DI.pick(fr, 'Director term: ')) + (cont.termYears ? plural(cont.termYears, DI.pick(fr, 'year'), DI.pick(fr, 'years')) : '—'),
          (DI.pick(fr, 'Staggered elections: ')) + yesNo(!!cont.staggeredElections, fr),
          (DI.pick(fr, 'Archive custody: ')) + humanId(cont.archiveCustodyRole, lang),
          (DI.pick(fr, 'Digital access transfer: ')) + (cont.digitalAccessTransfer ? (DI.pick(fr, 'planned')) : (DI.pick(fr, 'no'))),
          (DI.pick(fr, 'Banking authority transfer: ')) + (cont.bankingAuthorityTransfer ? (DI.pick(fr, 'planned')) : (DI.pick(fr, 'no'))),
        ]),
        (cont.vacancyRules && cont.vacancyRules.length)
          ? UL(cont.vacancyRules.map(function (v) {
            return humanId(v.trigger, lang) + ' — ' + humanId(v.appointmentAuthority, lang);
          }))
          : null,
        P(DI.pickF(fr, 'Each new director completes a short training within {n} months of election (roles, finances, conflicts of interest, co-operative principles) and receives the articles, the by-laws and the latest financial statements.', { n: (S && S.boardTrainingMonths) || 6 })),
        cont.staggeredElections
          ? CO('recommendation', DI.pick(fr, 'Staggered terms support continuity while limiting power concentration.'))
          : null,
      ].filter(Boolean),
    };

    var dp = (modules.internalBylaws && modules.internalBylaws.dueProcess) || model.dueProcess || {};
    var coi = dp.conflictOfInterest || {};
    var disc = dp.disciplinary || {};
    out.due_process = {
      title: DI.pick(fr, 'Conflicts of interest and due process'),
      blocks: [
        UL([
          (DI.pick(fr, 'Disclosure: ')) + (coi.disclosureRequired ? (DI.pick(fr, 'yes')) : (DI.pick(fr, 'TBD'))),
          (DI.pick(fr, 'Recusal: ')) + (coi.recusalRequired ? (DI.pick(fr, 'yes')) : (DI.pick(fr, 'TBD'))),
        ]),
        H2('1', DI.pick(fr, 'Disciplinary procedure (model)')),
        OL(DI.pickAll(fr, ['Written notice', 'Facts', 'Response time', 'Right to respond', 'Impartial decision-maker', 'Reasoned decision', 'Proportional sanction', 'Appeal', 'Confidentiality', 'Record'])),
        H2('2', DI.pick(fr, 'Step-by-step dispute resolution')),
        OL(DI.pickAll(fr, ['Direct discussion between the people involved.', 'Mediation by a neutral person or by the federation.', 'Decision by the assembly or arbitration.'])),
        P(DI.pick(fr, 'Graduated sanctions: warning, then suspension, then expulsion by the assembly. The member always has the right to be heard.')),
        H2('3', DI.pick(fr, 'Conflict of interest policy')),
        UL(DI.pickAll(fr, ['Each director declares in writing, every year, interests that could conflict with the co-operative’s.', 'A person with a conflict declares it, leaves the discussion and does not vote.', 'The minutes record the declaration and the withdrawal.', 'A contract with a director or a relative is approved by the board without that person, at market terms.'])),
      ],
    };

    var em = (modules.internalBylaws && modules.internalBylaws.emergency) || model.emergency || {};
    out.emergency = {
      title: DI.pick(fr, 'Emergency powers and ratification'),
      blocks: em.enabled
        ? [
          UL([
            (DI.pick(fr, 'Holder: ')) + humanId(em.holderRoleOrBody, lang),
            (DI.pick(fr, 'Scope: ')) + humanId(em.scope, lang),
            (DI.pick(fr, 'Ratification: ')) + (em.requiresRatification ? (DI.pick(fr, 'required')) : (DI.pick(fr, 'no'))),
            em.ratificationBody ? ((DI.pick(fr, 'Ratifying body: ')) + humanId(em.ratificationBody, lang)) : '',
            em.ratificationDays != null ? ((DI.pick(fr, 'Deadline: ')) + em.ratificationDays + (DI.pick(fr, ' days'))) : '',
          ].filter(Boolean)),
          !em.requiresRatification
            ? CO('open_question', DI.pick(fr, 'Emergency without ratification: provide ratification by the assembly.'))
            : null,
        ].filter(Boolean)
        : [CO('open_question', DI.pick(fr, 'No emergency power modelled.'))],
    };

    var ams = model.amendmentRules || [];
    out.amendments = {
      title: DI.pick(fr, 'Amending the rules'),
      blocks: [
        ams.length
          ? UL(ams.map(function (a) {
            return humanId(a.targetLevel || a.id, lang) + ' — ' + humanId(a.ownerBody, lang) +
              (a.boardMaySelfLimit ? (DI.pick(fr, ' (board may self-limit)')) : '');
          }))
          : N(DI.pick(fr, 'Amendment rules per territorial framework and charter.')),
        CO('mutua_safeguard', DI.pick(fr, 'The board must not unilaterally amend rules that limit its power.')),
      ],
    };

    var ina = (modules.continuityPlan && modules.continuityPlan.inactivity) || model.inactivityRule || {};
    var dis = (modules.continuityPlan && modules.continuityPlan.dissolution) || model.dissolutionRule || {};
    out.dissolution = {
      title: DI.pick(fr, 'Inactivity and dissolution'),
      blocks: [
        H2('1', DI.pick(fr, 'Inactivity')),
        ina.defined
          ? P((DI.pick(fr, 'Trigger: ')) + (ina.triggerMonths || '—') + (DI.pick(fr, ' months.')) +
            (ina.revivalProcedure ? (DI.pick(fr, ' Revival planned.')) : ''))
          : CO('open_question', DI.pick(fr, 'Inactivity not defined.')),
        H2('2', DI.pick(fr, 'Dissolution')),
        dis.defined
          ? UL([
            (DI.pick(fr, 'Body: ')) + humanId(dis.ownerBody, lang),
            (DI.pick(fr, 'Asset destination: ')) + (dis.assetDestinationDefined
              ? (dis.assetDestination || (DI.pick(fr, 'defined')))
              : (DI.pick(fr, 'not defined'))),
          ])
          : CO('open_question', DI.pick(fr, 'Dissolution not modelled.')),
        S && SV ? P(SV.assetLockSentence(S, fr)) : null,
        dis.defined && !dis.assetDestinationDefined && !(S && SV)
          ? CO('professional', DI.pick(fr, 'Asset destination required before adoption.'))
          : null,
      ].filter(Boolean),
    };

    var policies = (modules.optionalPolicies && modules.optionalPolicies.modules) || model.policyModules || [];
    out.optional_policies = {
      title: DI.pick(fr, 'Selected optional policies'),
      blocks: policies.length
        ? policies.reduce(function (acc, pm) {
          acc.push(H2('', pm.title || humanId(pm.id, lang)));
          acc.push(UL([
            (DI.pick(fr, 'Category: ')) + humanId(pm.category, lang),
            (DI.pick(fr, 'Normative level: ')) + humanId(pm.normative_level || 'policy', lang),
            (DI.pick(fr, 'Adoption: ')) + humanId(pm.adoptionBody, lang),
          ]));
          if (pm.contentSummary) acc.push(P(pm.contentSummary));
          acc.push(CO('optional_content', DI.pick(fr, 'Voluntary policy — it does not replace the mission or articles.')));
          return acc;
        }, [])
        : [P(DI.pick(fr, 'No optional policy selected.'))],
    };

    out.member_handbook = {
      title: DI.pick(fr, 'Explanatory member handbook'),
      blocks: [
        UL(DI.pickAll(fr, ['One member, one vote.', 'Board runs day-to-day; assembly keeps the mission.', 'Conflicts disclosed with recusal.', 'Emergencies ratified on time.'])),
        H2('1', DI.pick(fr, 'Before you incorporate')),
        UL(DI.pickAll(fr, ['A one-page business plan: need served, customers or users, revenue, costs, break-even point.', 'A first-year budget.', 'A written financial commitment from each founder: shares subscribed and payment date.'])),
        H2('2', DI.pick(fr, 'The first 3 years')),
        OL(DI.pickAll(fr, ['Quarter 1: open the bank account, set up bookkeeping, adopt the budget.', 'Quarter 2: train the directors (within 6 months); adopt the conflict of interest policy.', 'Quarter 3: first simple financial report to members.', 'Quarter 4: close the financial year; prepare the financial statements.', 'Early year 2: first annual meeting with the financial statements; allocate the reserve.', 'Year 2: compare actuals with the business plan and adjust; join a federation or network.', 'Year 3: renew part of the board; train new directors; review the plan for years 4 and 5, when many co-operatives close.'])),
        S && S.support
          ? P((DI.pick(fr, 'Get support: ')) + ((!fr && S.support.nameEn) || S.support.name) + ' — ' + S.support.url)
          : null,
      ].filter(Boolean),
    };

    var openQ = modules.openQuestions || model.openQuestions || [];
    out.coherence = {
      title: DI.pick(fr, 'Coherence review'),
      blocks: [
        P(DI.pick(fr, 'Alignment checked automatically: place, type, mission, members, power, economy and continuity.')),
        openQ.length
          ? CO('open_question', DI.pick(fr, 'Open questions remain — see {{ref:open_questions}}.'))
          : N(DI.pick(fr, 'No open questions recorded at this stage.')),
      ],
    };

    // Resilience — plain-language design check (not engineer dump)
    var report = modules.resilienceReport || {};
    var sum = report.summary || {};
    var scenarios = report.scenarios || [];
    var byStatus = { COVERED: [], PARTIALLY_COVERED: [], CONTRADICTORY: [], NOT_COVERED: [], UNKNOWN: [] };
    scenarios.forEach(function (s) {
      var st = s.status || 'UNKNOWN';
      if (!byStatus[st]) byStatus[st] = [];
      byStatus[st].push(s);
    });
    var nCovered = sum.covered || byStatus.COVERED.length || 0;
    var nPartial = sum.partial || byStatus.PARTIALLY_COVERED.length || 0;
    var nContra = sum.contradictory || byStatus.CONTRADICTORY.length || 0;
    var nMiss = sum.notCovered || byStatus.NOT_COVERED.length || 0;
    var resilienceBlocks = [
      P(DI.pickF(fr, 'Of {n} typical situations: {c} covered, {p} partial, {x} contradictory, {m} not covered.', { n: scenarios.length, c: nCovered, p: nPartial, x: nContra, m: nMiss })),
    ];
    // Surface gaps first (client + legal care); list covered only as short titles
    ['CONTRADICTORY', 'NOT_COVERED', 'PARTIALLY_COVERED'].forEach(function (st) {
      var list = byStatus[st] || [];
      if (!list.length) return;
      resilienceBlocks.push(H2('', humanId(st, lang)));
      list.forEach(function (s) {
        resilienceBlocks.push(P(s.title || humanId(s.id, lang)));
        if (s.explanation) resilienceBlocks.push(N(s.explanation));
        if (s.remainingWeakness) resilienceBlocks.push(CO('open_question', s.remainingWeakness));
      });
    });
    if (byStatus.COVERED.length) {
      resilienceBlocks.push(H2('', DI.pick(fr, 'Situations already addressed')));
      resilienceBlocks.push(UL(byStatus.COVERED.map(function (s) {
        return s.title || humanId(s.id, lang);
      })));
    }
    var contras = modules.contradictions || report.contradictions || [];
    if (contras.length) {
      resilienceBlocks.push(H2('', DI.pick(fr, 'Structural contradictions')));
      resilienceBlocks.push(UL(contras.map(function (c) {
        return (c.message || c.code || '').trim();
      }).filter(Boolean)));
    }
    resilienceBlocks.push(H2('', DI.pick(fr, 'Before adopting')));
    resilienceBlocks.push(UL(DI.pickAll(fr, [
        'Resolve any contradictory items.',
        'Complete critical gaps (dissolution, succession, emergency).',
        'Complete partially covered items.',
      ])));
    out.resilience = {
      title: DI.pick(fr, 'Resilience check'),
      blocks: resilienceBlocks,
    };

    out.open_questions = {
      title: DI.pick(fr, 'Open questions'),
      blocks: openQ.length
        ? [OL(openQ)]
        : [P(DI.pick(fr, 'No open questions.'))],
    };

    var prof = modules.professionalValidationDossier || {};
    var counselChecklist = DI.pickAll(fr, [
        '[ ] Identify the exact legal form and competent registry for this territory.',
        '[ ] Verify the current title and in-force version of the applicable statute / regulation.',
        '[ ] Check objects / mission against local registration requirements.',
        '[ ] Validate member classes, voting rights and quorum under local law.',
        '[ ] Validate board composition, election and director duties.',
        '[ ] Validate emergency, dissolution and asset-destination rules.',
        '[ ] Confirm no Mutua clause contradicts mandatory local rules.',
        '[ ] Prepare filing forms / articles in the registry’s required format.',
        '[ ] Sign only under the user’s responsibility (and assembly resolution if required).',
        '[ ] Retain adoption evidence, versions and pack fingerprint.',
      ]);
    out.professional_validation = {
      title: DI.pick(fr, 'Items for user verification'),
      blocks: [
        CO('professional', DI.pick(fr, 'Checklist for a local counsel. Mutua ticks none of these boxes.')),
        H2('', DI.pick(fr, 'Checks before official use')),
        OL(counselChecklist),
        H2('', DI.pick(fr, 'Items from this dossier')),
        OL(prof.items || (DI.pickAll(fr, ['Pack local-law compliance', 'Thresholds and quorums', 'Asset destination', 'Reserved powers before official use']))),
        KV([
          [DI.pick(fr, 'Counsel / firm'), '______________________________'],
          [DI.pick(fr, 'Counsel jurisdiction'), '______________________________'],
          [DI.pick(fr, 'Review date'), '______________________________'],
          [DI.pick(fr, 'Opinion (summary)'), DI.pick(fr, '☐ Not ready  ☐ Ready with conditions  ☐ Ready')],
          [DI.pick(fr, 'Signature'), '______________________________'],
        ]),
        CO('open_question', DI.pick(fr, 'Blank fields are intentional. Mutua does not generate opinions or signatures.')),
      ],
    };

    out.sources = {
      title: DI.pick(fr, 'Sources and references'),
      blocks: [
        UL([
          (DI.pick(fr, 'Territory: ')) + territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang),
          packMeta.lawName ? ((DI.pick(fr, 'Law: ')) + packMeta.lawName) : null,
          packMeta.officialSource || packMeta.sourceUrl || null,
        ]),
        P((DI.pick(fr, 'Generated ')) + localizedDate(ctx.generatedAt, lang)),
      ],
    };

    out.version_history = {
      title: DI.pick(fr, 'Version history'),
      blocks: [
      ].concat((ctx.versionHistory || []).map(function (h) {
        return KV([
          [DI.pick(fr, 'Version'), h.version || '—'],
          [DI.pick(fr, 'Date'), localizedDate(h.date, lang)],
          [DI.pick(fr, 'Change'), h.change || '—'],
          [DI.pick(fr, 'Body'), h.body || '—'],
          [DI.pick(fr, 'Vote / threshold'), h.vote || '—'],
          [DI.pick(fr, 'Effective date'), h.effectiveDate || '—'],
          [DI.pick(fr, 'Replaces'), h.replaces || '—'],
          [DI.pick(fr, 'Attestation'), h.attestation || '—'],
        ]);
      })),
    };

    out.adoption = {
      title: DI.pick(fr, 'Adoption and signatures'),
      blocks: [
        !ctx.isAdopted
          ? null
          : N(DI.pick(fr, 'Adopted version — retain evidence outside Mutua if required.')),
        P(DI.pick(fr, 'Competent body: ____________    Adoption date: ____________    Effective date: ____________')),
        P(DI.pick(fr, 'Vote result (if any): ____________    Attestation: ____________')),
      ].concat(foundersSignatures(identity.founders, fr)).filter(Boolean),
    };

    // Power matrix annex — human labels only
    var powerBlocks = [
    ];
    if (powers.length) {
      powerBlocks.push(UL(powers.map(function (p) {
        var bits = [
          powerLabel(p, lang),
          (DI.pick(fr, 'body: ')) + humanId(p.owner || p.ownerBodyCanonical, lang),
        ];
        if (p.reserved) bits.push(DI.pick(fr, 'reserved'));
        bits.push(p.delegable ? (DI.pick(fr, 'delegable')) : (DI.pick(fr, 'not delegable')));
        if (p.threshold && p.threshold.type) bits.push(thresholdLabel(p.threshold, lang));
        return bits.join(' · ');
      })));
    } else {
      powerBlocks.push(CO('open_question', DI.pick(fr, 'No powers modelled.')));
    }
    out.annex_power_matrix = {
      title: DI.pick(fr, 'Annex — Power matrix'),
      blocks: powerBlocks,
    };

    var hierarchyItems = ((modules.charter && modules.charter.hierarchy) || model.documentHierarchy || []).slice()
      .sort(function (a, b) { return (a.rank || 0) - (b.rank || 0); })
      .map(function (h) {
        return h.label || humanId(h.level, lang);
      });
    out.annex_internal_modules = {
      title: DI.pick(fr, 'Annex — Document hierarchy'),
      blocks: [
        P(DI.pick(fr, 'If internal texts conflict, the higher rank prevails.')),
        hierarchyItems.length
          ? OL(hierarchyItems)
          : OL(DI.pickAll(fr, [
              'Applicable law',
              'Articles of incorporation',
              'Charter / general bylaws',
              'Internal rules',
              'Policies',
              'Member handbook#2',
            ])),
      ],
    };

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
    (other.blocks || []).forEach(function (b) {
      if (b.type === 'h1') started = true;
      if (!started) return;
      if (b.type === 'docHeader' || b.type === 'toc' || b.type === 'legalNotice' || b.type === 'docFooter') return;
      var c = Object.assign({}, b, { lang: annexLang });
      if (c.type === 'h1' && c.n != null && c.n !== '') c.n = 'A' + c.n;
      add.push(c);
    });
    if (!add.length) return master;
    add.unshift({ type: 'h1', n: '', title: tl, lang: mainL, annexStart: true, annexLang: annexLang });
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
    parts.push('<!DOCTYPE html><html lang="' + esc(doc.lang || 'fr') + '"><head><meta charset="utf-8"/>');
    parts.push('<meta name="viewport" content="width=device-width,initial-scale=1"/>');
    parts.push('<title>' + tx(doc.title) + '</title><style>');
    parts.push(printCss(page, doc.meta && doc.meta.adopted));
    parts.push('</style></head><body>');
    if (!(doc.meta && doc.meta.adopted)) {
      parts.push('<div class="draft-banner" role="status">' + tx(doc.documentStatusLabel || 'DRAFT') + '</div>');
    }
    parts.push('<article class="mutua-master" data-page="' + esc(page) + '">');
    var baseLang = lang;
    (doc.blocks || []).forEach(function (b) {
      lang = b.lang ? langBase(b.lang) : baseLang;
      if (b.annexStart) parts.push('<div class="master-annex-break" style="break-before:page" lang="' + esc(lang) + '"></div>');
      if (b.type === 'docHeader') {
        parts.push('<header class="master-cover">');
        if (b.draftBanner || !(doc.meta && doc.meta.adopted)) {
          parts.push('<p class="cover-status">' + tx(doc.documentStatusLabel || '') + '</p>');
        }
        parts.push('<p class="master-series">' + tx(b.series) + '</p>');
        parts.push('<h1 class="master-title">' + tx(b.title) + '</h1>');
        parts.push('<p class="master-subtitle">' + tx(b.subtitle) + '</p>');
        parts.push('<table class="master-meta"><tbody>');
        (b.meta || []).forEach(function (row) {
          parts.push('<tr><th scope="row">' + tx(row[0]) + '</th><td>' + tx(row[1]) + '</td></tr>');
        });
        parts.push('</tbody></table></header>');
      } else if (b.type === 'legalNotice') {
        parts.push('<section class="master-legal-notice" aria-label="' + tx(b.title) + '"><h2>' + tx(b.title) + '</h2>');
        (b.paragraphs || []).forEach(function (pt) { parts.push('<p>' + tx(pt) + '</p>'); });
        parts.push('</section>');
      } else if (b.type === 'toc') {
        // Plain list — items already carry their section numbers (avoid double numbering)
        parts.push('<nav class="master-toc" aria-label="' + tx(b.title) + '"><h2>' + tx(b.title) + '</h2><ul class="master-toc-list">');
        (b.items || []).forEach(function (it) {
          if (it && typeof it === 'object') {
            parts.push('<li><span class="master-toc-n">' + esc(it.n) + '</span> ' + tx(it.title) + '</li>');
          } else {
            parts.push('<li>' + tx(it) + '</li>');
          }
        });
        parts.push('</ul></nav>');
      } else if (b.type === 'h1') {
        parts.push('<h2 class="master-h1" id="sec-' + esc(b.sectionId || b.n || '') + '">');
        if (b.n) parts.push('<span class="master-num">' + esc(b.n) + '</span> ');
        parts.push(tx(b.title) + '</h2>');
      } else if (b.type === 'h2') {
        parts.push('<h3 class="master-h2">');
        if (b.n) parts.push('<span class="master-num">' + esc(b.n) + '</span> ');
        parts.push(tx(b.title) + '</h3>');
      } else if (b.type === 'p') parts.push('<p class="master-p">' + tx(b.text) + '</p>');
      else if (b.type === 'note') parts.push('<p class="master-note">' + tx(b.text) + '</p>');
      else if (b.type === 'mission') {
        parts.push('<div class="master-mission" role="note"><p class="master-mission-label">Mission</p><p>' + tx(b.text) + '</p></div>');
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
          parts.push('<tr><th scope="row">' + tx(row[0]) + '</th><td>' + tx(row[1]) + '</td></tr>');
        });
        parts.push('</tbody></table></div>');
      } else if (b.type === 'callout') {
        parts.push('<aside class="master-callout master-callout--' + esc(b.source || 'recommendation') + '" role="note">');
        if (b.label) parts.push('<p class="master-callout-label">' + tx(b.label) + '</p>');
        parts.push('<p class="master-callout-text">' + tx(b.text) + '</p></aside>');
      } else if (b.type === 'docFooter') {
        parts.push('<footer class="master-footer">');
        (b.lines || []).forEach(function (ln) { parts.push('<div>' + tx(ln) + '</div>'); });
        parts.push('</footer>');
      }
    });
    parts.push('</article></body></html>');
    return parts.join('\n');
  }

  function printCss(page, adopted) {
    var size = page === 'A4' || page === 'a4' ? 'A4' : 'letter';
    // Top-gun editorial: institutional teal, clear hierarchy, readable measure
    return [
      '@page{size:' + size + ';margin:1.8cm 1.7cm 2cm 1.7cm;}',
      ':root{--ink:#0f172a;--ink-soft:#334155;--muted:#64748b;--line:#e2e8f0;--line-strong:#94a3b8;',
      '--brand:#0f766e;--brand-deep:#115e59;--brand-soft:#ecfdf5;--paper:#ffffff;--wash:#f8fafc;',
      '--warn-bg:#fffbeb;--warn-ink:#92400e;--warn-line:#f59e0b;}',
      'html,body{margin:0;padding:0;background:var(--wash);color:var(--ink);',
      'font-family:"Source Sans 3","IBM Plex Sans","Segoe UI",system-ui,-apple-system,sans-serif;',
      'font-size:10.5pt;line-height:1.55;-webkit-font-smoothing:antialiased;}',
      '.draft-banner{position:sticky;top:0;z-index:5;background:linear-gradient(90deg,#b45309,#d97706);',
      'color:#fff;text-align:center;font-size:0.68rem;font-weight:700;letter-spacing:0.12em;',
      'text-transform:uppercase;padding:0.5rem 0.75rem;}',
      '.mutua-master{max-width:42rem;margin:0 auto;padding:0 0 3rem;overflow:visible;',
      'word-wrap:break-word;overflow-wrap:anywhere;background:var(--paper);}',
      /* Cover */
      '.master-cover{margin:0 0 0;padding:2.2rem 1.75rem 1.75rem;page-break-after:always;break-after:page;',
      'background:linear-gradient(165deg,#0f172a 0%,#134e4a 55%,#0f766e 100%);color:#f8fafc;position:relative;}',
      '.master-cover::after{content:"";display:block;position:absolute;left:0;right:0;bottom:0;height:4px;',
      'background:linear-gradient(90deg,#5eead4,#fbbf24,#5eead4);}',
      '.cover-status{display:inline-block;font-size:0.68rem;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;',
      'color:#92400e;background:#fffbeb;border:1px solid #f59e0b;border-radius:999px;padding:0.28rem 0.7rem;margin:0 0 0.55rem;}',
      '.master-cover .master-meta tr:nth-child(5) th,.master-cover .master-meta tr:nth-child(5) td{color:#fde68a;}',
      '.master-series{font-size:0.72rem;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;',
      'color:#99f6e4;margin:0 0 0.85rem;}',
      '.master-title{font-family:"IBM Plex Serif","Source Serif 4","Georgia","Times New Roman",serif;',
      'font-size:1.85rem;font-weight:600;line-height:1.2;margin:0 0 0.65rem;color:#fff;letter-spacing:-0.01em;}',
      '.master-subtitle{font-size:1.02rem;font-weight:400;color:#ccfbf1;margin:0 0 1.4rem;line-height:1.4;}',
      '.master-meta{width:100%;border-collapse:separate;border-spacing:0;margin:1.1rem 0 0;',
      'background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:10px;overflow:hidden;}',
      '.master-meta th,.master-meta td{text-align:left;vertical-align:top;padding:0.55rem 0.75rem;',
      'border-bottom:1px solid rgba(255,255,255,0.1);word-wrap:break-word;}',
      '.master-meta tr:last-child th,.master-meta tr:last-child td{border-bottom:0;}',
      '.master-meta th{width:32%;font-size:0.72rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#99f6e4;}',
      '.master-meta td{font-size:0.95rem;color:#f8fafc;font-weight:500;}',
      /* Body shell */
      '.mutua-master > :not(.master-cover){padding-left:1.75rem;padding-right:1.75rem;}',
      '.mutua-master > .master-toc{padding-top:0.25rem;}',
      /* TOC */
      '.master-toc{margin:1.5rem 0 1.75rem;page-break-after:always;break-after:page;}',
      '.master-legal-notice{margin:2rem 0;page-break-after:always;break-after:page;}',
      '.master-legal-notice h2{font-size:1.15rem;margin:0 0 1rem;}',
      '.master-toc h2{font-family:"IBM Plex Serif","Georgia",serif;font-size:1.15rem;margin:0 0 0.75rem;color:var(--brand-deep);',
      'border-bottom:2px solid var(--brand);padding-bottom:0.35rem;display:inline-block;}',
      '.master-toc-list{list-style:none;padding:0;margin:0.5rem 0 0;columns:1;}',
      '.master-toc-list li{margin:0;padding:0.38rem 0;border-bottom:1px dotted var(--line);',
      'display:flex;gap:0.55rem;align-items:baseline;font-size:0.92rem;color:var(--ink-soft);}',
      '.master-toc-list li:last-child{border-bottom:0;}',
      '.master-toc-n{flex:0 0 auto;min-width:1.75rem;font-weight:700;color:var(--brand);font-variant-numeric:tabular-nums;}',
      /* Sections */
      '.master-h1{font-family:"IBM Plex Serif","Georgia",serif;font-size:1.2rem;font-weight:600;margin:1.75rem 0 0.65rem;',
      'padding:0.35rem 0 0.4rem 0.75rem;border-left:3.5px solid var(--brand);border-bottom:1px solid var(--line);',
      'color:var(--ink);page-break-after:avoid;line-height:1.3;}',
      '.master-h2{font-size:0.98rem;font-weight:700;margin:1.1rem 0 0.35rem;color:var(--brand-deep);page-break-after:avoid;}',
      '.master-num{color:var(--brand);font-weight:700;font-variant-numeric:tabular-nums;margin-right:0.15rem;}',
      '.master-p,.master-list,.master-note{margin:0 0 0.55rem;orphans:3;widows:3;color:var(--ink-soft);}',
      '.master-p{max-width:38rem;}',
      '.master-note{font-size:0.9rem;color:var(--muted);font-style:italic;}',
      '.master-list{padding-left:1.15rem;}',
      '.master-list li{margin-bottom:0.28rem;padding-left:0.15rem;}',
      /* Mission + callouts */
      '.master-mission{border:1px solid #99f6e4;border-radius:10px;padding:0.85rem 1rem;margin:0.7rem 0 1rem;',
      'background:linear-gradient(135deg,#f0fdfa,#ecfdf5);page-break-inside:avoid;}',
      '.master-mission-label{font-size:0.68rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;',
      'margin:0 0 0.35rem;color:var(--brand-deep);}',
      '.master-mission p{margin:0;color:var(--ink);font-size:1.02rem;line-height:1.5;}',
      '.master-callout{border-radius:8px;padding:0.65rem 0.85rem;margin:0.55rem 0 0.75rem;',
      'background:var(--wash);border:1px solid var(--line);border-left:3.5px solid var(--line-strong);page-break-inside:avoid;}',
      '.master-callout-label{font-size:0.66rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;',
      'margin:0 0 0.25rem;color:var(--muted);}',
      '.master-callout-text{margin:0;color:var(--ink-soft);font-size:0.95rem;}',
      '.master-callout--local_law{border-left-color:var(--brand);background:var(--brand-soft);border-color:#99f6e4;}',
      '.master-callout--mutua_safeguard{border-left-color:#0ea5e9;background:#f0f9ff;border-color:#bae6fd;}',
      '.master-callout--professional{border-left-color:var(--warn-line);background:var(--warn-bg);border-color:#fcd34d;}',
      '.master-callout--professional .master-callout-label{color:var(--warn-ink);}',
      '.master-callout--open_question{border-left-color:#a855f7;background:#faf5ff;border-color:#e9d5ff;}',
      '.master-callout--organization_choice{border-left-color:#64748b;}',
      '.master-callout--recommendation{border-left-color:var(--brand);}',
      /* Tables */
      '.table-wrap{width:100%;overflow-x:auto;max-width:100%;margin:0.5rem 0 1rem;}',
      '.master-kv{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;',
      'border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff;}',
      '.master-kv thead th{background:var(--brand-deep);color:#ecfdf5;font-size:0.68rem;font-weight:700;',
      'letter-spacing:0.08em;text-transform:uppercase;padding:0.5rem 0.75rem;text-align:left;border:0;}',
      '.master-kv tbody th,.master-kv tbody td{text-align:left;vertical-align:top;padding:0.5rem 0.75rem;',
      'border-bottom:1px solid var(--line);word-wrap:break-word;overflow-wrap:anywhere;}',
      '.master-kv tbody tr:last-child th,.master-kv tbody tr:last-child td{border-bottom:0;}',
      '.master-kv tbody tr:nth-child(even){background:#f8fafc;}',
      '.master-kv tbody th{width:34%;font-size:0.82rem;font-weight:700;color:var(--ink-soft);background:#f1f5f9;}',
      '.master-kv tbody td{font-size:0.92rem;color:var(--ink);}',
      /* Footer */
      '.master-footer{margin-top:2.2rem;padding:1rem 1.75rem 1.5rem;border-top:2px solid var(--brand);',
      'font-size:0.75rem;color:var(--muted);line-height:1.45;background:linear-gradient(180deg,#f8fafc,#fff);}',
      '.master-footer div{margin:0.15rem 0;}',
      /* Print / screen */
      '@media print{body{background:#fff;}.draft-banner{position:static;}',
      '.mutua-master{max-width:none;box-shadow:none;}',
      '.mutua-master > :not(.master-cover){padding-left:0;padding-right:0;}',
      '.master-cover{padding:1.5rem 0 1.25rem;border-radius:0;}',
      '.master-h1,.master-h2,.master-mission,.master-callout{page-break-after:avoid;break-inside:avoid;}',
      '.master-toc-list li{break-inside:avoid;}}',
      '@media screen{body{background:#e2e8f0;padding:1.25rem 0.75rem 2.5rem;}',
      '.mutua-master{border-radius:14px;box-shadow:0 12px 40px rgba(15,23,42,.12),0 2px 8px rgba(15,23,42,.06);overflow:hidden;}',
      '.master-cover{border-radius:14px 14px 0 0;}}',
      '@media (max-width:640px){.mutua-master > :not(.master-cover){padding-left:1rem;padding-right:1rem;}',
      '.master-cover{padding:1.4rem 1rem 1.2rem;}.master-title{font-size:1.4rem;}}',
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
    if (!(doc.meta && doc.meta.adopted)) {
      p('DraftBanner', doc.documentStatusLabel || 'DRAFT');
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
        lp.forEach(function (pt, k) { p(k === lp.length - 1 ? 'LegalNoticeEnd' : 'Body', pt); });
      } else if (b.type === 'toc') {
        p('Heading_20_1', b.title || 'TOC');
        (b.items || []).forEach(function (it) {
          if (it && typeof it === 'object') p('Bullet', (it.n || '') + '  ' + (it.title || ''));
          else p('Bullet', '• ' + it);
        });
      } else if (b.type === 'h1') p('Heading_20_1', (b.n ? b.n + '  ' : '') + (b.title || ''));
      else if (b.type === 'h2') p('Heading_20_2', (b.n ? b.n + '  ' : '') + (b.title || ''));
      else if (b.type === 'p') p('Body', b.text || '');
      else if (b.type === 'note') p('Note', b.text || '');
      else if (b.type === 'mission') { p('CalloutLabel', 'Mission'); p('CalloutBody', b.text || ''); }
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
  function flattenBlocks(doc) {
    var out = [];
    var breakNext = false;
    var baseL = langBase(doc.lang || 'fr');
    var curL = baseL;
    function p(style, text, opts) {
      out.push({ style: style, text: String(text == null ? '' : text), lang: curL, breakBefore: breakNext || !!(opts && opts.breakBefore) });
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
        (b.paragraphs || []).forEach(function (pt) { p('Body', pt); });
        breakNext = true;
      } else if (b.type === 'toc') {
        p('Heading1', b.title || '');
        (b.items || []).forEach(function (it) {
          p('Toc', (it && typeof it === 'object') ? ((it.n || '') + '   ' + (it.title || '')) : it);
        });
        breakNext = true;
      } else if (b.type === 'h1') p('Heading1', (b.n ? b.n + '   ' : '') + (b.title || ''));
      else if (b.type === 'h2') p('Heading2', (b.n ? b.n + '  ' : '') + (b.title || ''));
      else if (b.type === 'p') p('Body', b.text || '');
      else if (b.type === 'note') p('Note', b.text || '');
      else if (b.type === 'mission') { p('CalloutLabel', 'Mission'); p('CalloutBody', b.text || ''); }
      else if (b.type === 'ul') (b.items || []).forEach(function (it) { p('Bullet', '•  ' + it); });
      else if (b.type === 'ol') (b.items || []).forEach(function (it, i) { p('Bullet', (i + 1) + '.  ' + it); });
      else if (b.type === 'kv') (b.rows || []).forEach(function (row) { p('KVLabel', row[0] || ''); p('KVValue', row[1] || ''); });
      else if (b.type === 'callout') { if (b.label) p('CalloutLabel', b.label); p('CalloutBody', b.text || ''); }
      else if (b.type === 'docFooter') (b.lines || []).forEach(function (ln) { p('Footer', ln); });
    });
    out.forEach(function (x) { x.text = polishDisplay(x.text, x.lang); });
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
    Series: { size: 16, bold: true, color: '4A5568' },
    Title: { size: 36, bold: true, color: '0F172A', after: 160 },
    Subtitle: { size: 24, italic: true, color: '3D3832', after: 320 },
    MetaLine: { size: 20, after: 60 },
    NoticeTitle: { size: 28, bold: true, after: 200 },
    Heading1: { size: 28, bold: true, color: '115E59', before: 360, after: 120, keepNext: true },
    Heading2: { size: 23, bold: true, color: '115E59', before: 200, after: 80, keepNext: true },
    Body: { size: 21, after: 120 },
    Toc: { size: 21, after: 60 },
    Note: { size: 19, italic: true, color: '64748B', after: 100 },
    Bullet: { size: 21, after: 60, indent: 360 },
    CalloutLabel: { size: 16, bold: true, color: '4A5568', keepNext: true },
    CalloutBody: { size: 21, after: 140, indent: 120 },
    KVLabel: { size: 18, bold: true, color: '4A5568', keepNext: true },
    KVValue: { size: 21, after: 80 },
    Footer: { size: 16, color: '4A5568' },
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
    var body = flattenBlocks(doc).map(function (x) {
      return '<w:p><w:pPr><w:pStyle w:val="' + x.style + '"/>' + (x.breakBefore ? '<w:pageBreakBefore/>' : '') + '</w:pPr>'
        + '<w:r><w:t xml:space="preserve">' + esc(x.text) + '</w:t></w:r></w:p>';
    }).join('');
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
      + '<w:p><w:pPr><w:pStyle w:val="Footer"/><w:jc w:val="right"/></w:pPr>'
      + '<w:r><w:t xml:space="preserve">' + esc(doc.title) + ' · </w:t></w:r>'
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
    Series: { size: 8, bold: true, color: [74, 85, 104], after: 10 },
    Title: { size: 22, bold: true, color: [15, 23, 42], after: 10 },
    Subtitle: { size: 12, italic: true, color: [61, 56, 50], after: 22 },
    MetaLine: { size: 10, after: 5 },
    NoticeTitle: { size: 15, bold: true, after: 12 },
    Heading1: { size: 14, bold: true, color: [17, 94, 89], before: 18, after: 7, keepNext: true },
    Heading2: { size: 11.5, bold: true, color: [17, 94, 89], before: 10, after: 4, keepNext: true },
    Body: { size: 10.5, after: 6 },
    Toc: { size: 10.5, after: 3 },
    Note: { size: 9.5, italic: true, color: [100, 116, 139], after: 5 },
    Bullet: { size: 10.5, after: 3, indent: 14 },
    CalloutLabel: { size: 7.5, bold: true, color: [74, 85, 104], after: 1, keepNext: true },
    CalloutBody: { size: 10, after: 8, indent: 6 },
    KVLabel: { size: 8.5, bold: true, color: [74, 85, 104], after: 1, keepNext: true },
    KVValue: { size: 10.5, after: 5 },
    Footer: { size: 8, color: [74, 85, 104], after: 2 },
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
  // chinois, japonais, coréen : Noto Sans SC/JP/KR. Écritures à mise en forme
  // complexe (devanagari, thaï…) : pas de police ici → impression navigateur.
  var PDF_FONT_BASE = (function () {
    try {
      var s = typeof document !== 'undefined' && document.currentScript;
      if (s && s.src) return new URL('../fonts/noto/', s.src).href;
    } catch (e) { /* ignore */ }
    return 'assets/fonts/noto/';
  })();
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
    var order = ['latin', 'arabic', 'hebrew', cjk].filter(function (k) { return manifest.fonts[k]; });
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
        plan.data[keys[i]][styles[j]] = b64OfBytes(buf instanceof Uint8Array ? buf : new Uint8Array(buf));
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
    function setRun(k) { pdf.setFont('noto-' + k, styleFor(k)); pdf.setFontSize(cur.size); }
    function runW(r) { setRun(r.k); return pdf.getTextWidth(r.t); }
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
    function split(t, maxW) {
      var lines = [];
      var TOK = new RegExp('\\s+|' + CJK_RE.source + '|[^\\s\\u2E80-\\u2FDF\\u3000-\\u30FF\\u3100-\\u31FF\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uAC00-\\uD7AF\\uF900-\\uFAFF\\uFF00-\\uFFEF]+', 'g');
      String(t).split('\n').forEach(function (para) {
        var toks = para.match(TOK) || [];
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
    function draw(t, xL, xR, y, align) {
      var raw = runs(t);
      var rtl = baseRtl(raw);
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
      flat.forEach(function (r, i) { setRun(r.k); pdf.text(r.dir === 'r' ? rtlText(r) : r.t, x, y); x += ws[i]; });
    }
    return {
      font: function (st) {
        cur = { style: st.bold && st.italic ? 'bolditalic' : st.bold ? 'bold' : st.italic ? 'italic' : 'normal', size: st.size };
        pdf.setFontSize(st.size);
        var c = st.color || [26, 24, 20];
        pdf.setTextColor(c[0], c[1], c[2]);
      },
      split: split,
      draw: draw,
    };
  }

  /**
   * PDF direct. Sans `fonts` : Helvetica (WinAnsi) ou null si le texte en sort.
   * Avec `fonts` (loadPdfFonts) : polices Noto embarquées ; null si un caractère n'est pas couvert.
   */
  function renderPdf(doc, jspdfNs, fonts) {
    var ns = jspdfNs || (typeof globalThis !== 'undefined' && globalThis.jspdf);
    if (!ns || !ns.jsPDF) throw new Error('jsPDF missing');
    var paras = flattenBlocks(doc).map(function (x) { return Object.assign({}, x, { text: pdfText(x.text) }); });
    var safe = paras.every(function (x) { return pdfSafe(x.text); }) && pdfSafe(pdfText(doc.title || ''));
    if (!safe && !fonts) return null;
    if (!safe && !pdfFontPlan(paras.map(function (x) { return x.text || ''; }).concat([pdfText(doc.title || '')]), fonts.manifest, doc.lang)) return null;
    var a4 = (doc.pageFormat || (doc.meta && doc.meta.pageFormat)) === 'a4';
    var pdf = new ns.jsPDF({ unit: 'pt', format: a4 ? 'a4' : 'letter', compress: true });
    pdf.setProperties({ title: pdfText(doc.title || ''), creator: 'Mutua' });
    if (doc.lang && pdf.setLanguage) { try { pdf.setLanguage(doc.lang); } catch (e) { /* ignore */ } }
    var W = pdf.internal.pageSize.getWidth();
    var H = pdf.internal.pageSize.getHeight();
    var M = 60; var BOTTOM = H - 64;
    var y = M; var first = true;
    var uw = safe ? null : unicodeWriter(pdf, fonts);
    function font(st) {
      if (uw) return uw.font(st);
      pdf.setFont('helvetica', st.bold && st.italic ? 'bolditalic' : st.bold ? 'bold' : st.italic ? 'italic' : 'normal');
      pdf.setFontSize(st.size);
      var c = st.color || [26, 24, 20];
      pdf.setTextColor(c[0], c[1], c[2]);
    }
    function lineH(st) { return st.size * (uw ? 1.45 : 1.35); }
    paras.forEach(function (x, i) {
      var st = PDF_STYLES[x.style] || PDF_STYLES.Body;
      if (x.breakBefore && !first) { pdf.addPage(); y = M; }
      else if (y > M) y += (st.before || 0);
      font(st);
      var indent = st.indent || 0;
      var lines = uw ? uw.split(x.text || ' ', W - 2 * M - indent) : pdf.splitTextToSize(x.text || ' ', W - 2 * M - indent);
      var need = lines.length * lineH(st);
      if (st.keepNext && paras[i + 1]) {
        var ns2 = PDF_STYLES[paras[i + 1].style] || PDF_STYLES.Body;
        need += lineH(ns2) * 2;
      }
      if (y + Math.min(need, lineH(st) * 3) > BOTTOM) { pdf.addPage(); y = M; }
      lines.forEach(function (ln) {
        if (y + lineH(st) > BOTTOM) { pdf.addPage(); y = M; font(st); }
        if (uw) uw.draw(ln, M + indent, W - M - indent, y + st.size, 'left');
        else pdf.text(ln, M + indent, y + st.size);
        y += lineH(st);
      });
      y += st.after || 0;
      first = false;
    });
    var n = pdf.getNumberOfPages();
    var footTitle = pdfText(doc.title || '');
    for (var pg = 1; pg <= n; pg += 1) {
      pdf.setPage(pg);
      font(PDF_STYLES.Footer);
      var label = footTitle.length > 90 ? footTitle.slice(0, 87) + '...' : footTitle;
      if (uw) uw.draw(label + ' · ' + pg + ' / ' + n, M, W - M, H - 32, 'right');
      else pdf.text(label + ' · ' + pg + ' / ' + n, W - M, H - 32, { align: 'right' });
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

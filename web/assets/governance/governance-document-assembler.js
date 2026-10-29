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
      design_draft: 'Brouillon de conception',
      validation_draft: 'Brouillon de validation',
      revised: 'Version révisée',
      proposed_to_assembly: 'Version proposée à l’assemblée',
      adopted: 'Version adoptée',
      superseded: 'Version remplacée',
      archived: 'Version archivée',
    },
    en: {
      design_draft: 'Design draft',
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
        out = out.split(FR_EN_DISPLAY[i][0]).join(FR_EN_DISPLAY[i][1]);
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
    return 'en';
  }

  function statusLabel(status, lang) {
    var pack = STATUS_LABELS[lang] || STATUS_LABELS.en;
    return pack[status] || status;
  }

  function sourceLabel(source, lang) {
    var pack = SOURCE_LABELS[lang] || SOURCE_LABELS.en;
    return pack[source] || source;
  }

  function humanId(id, lang) {
    if (id == null || id === '') return '—';
    var s = String(id).trim();
    var pack = ID_LABELS[lang] || ID_LABELS.en;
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
    var pack = LEAF_LABELS[lang] || LEAF_LABELS.en;
    if (pack[id]) return pack[id];
    if (!id) return lang === 'fr' ? 'Territoire non précisé' : 'Territory not set';
    // us-wy → Wyoming-style when unknown: expand common patterns
    if (/^us-[a-z]{2}$/.test(id)) {
      var st = id.slice(3).toUpperCase();
      return lang === 'fr' ? (st + ' (États-Unis)') : (st + ' (United States)');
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

  function quorumLine(m, fr) {
    if (m.quorumFraction == null) return fr ? 'Quorum : —' : 'Quorum: —';
    var pct = Math.round(m.quorumFraction * 100) + ' %';
    if (m.quorumMinMembers) {
      return fr
        ? 'Quorum : ' + pct + ' des membres ou ' + m.quorumMinMembers + ' membres, selon le moindre des deux'
        : 'Quorum: ' + pct.replace(' %', '%') + ' of members or ' + m.quorumMinMembers + ' members, whichever is fewer';
    }
    if (m.quorumOfSeats) {
      return fr ? 'Quorum : la majorité des administrateurs' : 'Quorum: a majority of directors';
    }
    return (fr ? 'Quorum : ' : 'Quorum: ') + (fr ? pct : pct.replace(' %', '%'));
  }

  function thresholdLabel(t, lang) {
    var fr = lang === 'fr';
    var v = Number(t.value);
    if (Math.abs(v - 0.6667) < 0.01) return fr ? 'deux tiers des voix' : 'two thirds of votes';
    if (Math.abs(v - 0.75) < 0.01) return fr ? 'trois quarts des voix' : 'three quarters of votes';
    if (v) return (fr ? 'au moins ' : 'at least ') + Math.round(v * 100) + (fr ? ' % des voix' : '% of votes');
    return humanId(t.type, lang);
  }

  function yesNo(v, fr) {
    return v ? (fr ? 'oui' : 'yes') : (fr ? 'non' : 'no');
  }

  function localizedDate(iso, lang) {
    try {
      var d = iso ? new Date(iso) : new Date();
      return d.toLocaleDateString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
        year: 'numeric', month: 'long', day: 'numeric',
      });
    } catch (e) {
      return iso || '';
    }
  }

  function titleFor(identity, profile, lang, packMeta) {
    var name = (identity && (identity.legalName || identity.displayName)) ||
      (lang === 'fr' ? 'la coopérative' : 'the co-operative');
    var tpl = (packMeta && packMeta.masterDocumentTitleTemplate) ||
      profile.title_template ||
      (lang === 'fr'
        ? 'Dossier pour l’assemblée de constitution — {name}'
        : 'Founding assembly dossier — {name}');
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
    var docVersion = options.documentVersion || '0.1.0-draft';
    var generatedAt = packMeta.generatedAt || new Date().toISOString();
    var versionHistory = options.versionHistory || [
      {
        version: docVersion,
        date: generatedAt,
        change: fr ? 'Génération Studio (brouillon)' : 'Studio generation (draft)',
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
              text: fr ? 'Section requise par le profil juridictionnel — contenu à compléter.'
                : 'Section required by the jurisdiction profile — content to complete.' },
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
          { type: 'toc', title: fr ? 'Table des matières' : 'Table of contents', items: tocItems },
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
        // Auteur : source unique (voir AUTHORS). Le courriel s'ajoutera ici une fois confirmé.
        var author = (typeof window !== 'undefined' && window.MutuaAuthor) || { name: 'Charles Tison', year: 2026, email: '' };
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
      (fr ? 'Statut : ' : 'Status: ') + statusText + ' · v' + docVersion,
      (fr ? 'Territoire : ' : 'Territory: ') + territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang),
    ];
    if (!isAdopted) {
      footerLines.push(fr ? 'DOCUMENT NON ADOPTÉ — BROUILLON' : 'NOT ADOPTED — DRAFT');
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
        series: fr ? 'MUTUA · DOSSIER DE CONSTITUTION ET DE GOUVERNANCE' : 'MUTUA · INCORPORATION AND GOVERNANCE DOSSIER',
        title: ctx.title,
        subtitle: ctx.isAdopted
          ? (fr ? 'Version adoptée — conserver les preuves d’adoption' : 'Adopted version — retain adoption records')
          : (fr
            ? 'Projet pour la première assemblée de constitution — non adopté'
            : 'Draft for the first founding assembly — not adopted'),
        meta: [
          [fr ? 'Organisation' : 'Organization', identity.legalName || identity.displayName || '—'],
          [fr ? 'Territoire' : 'Territory', territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang)],
          [fr ? 'Siège' : 'Registered office', identity.registeredOfficeCity || '—'],
          [fr ? 'Statut' : 'Status', ctx.statusText],
          [fr ? 'Version' : 'Version', ctx.docVersion],
          [fr ? 'Date' : 'Date', localizedDate(ctx.generatedAt, lang)],
        ],
        draftBanner: !ctx.isAdopted,
      }],
    };

    // Seule page d'avis juridique du document : page 2, juste après la couverture.
    out.notice = {
      title: fr ? 'Avis juridique' : 'Legal notice',
      blocks: [
        P(fr
          ? 'Ce document est un brouillon produit automatiquement par Mutua à partir de vos réponses et des lois publiques du territoire choisi.'
          : 'This document is a draft produced automatically by Mutua from your answers and the public laws of the chosen territory.'),
        P(fr
          ? 'Il ne constitue pas un avis juridique et ne remplace pas les conseils d’un professionnel. Faites-le relire avant tout dépôt officiel.'
          : 'It is not legal advice and does not replace advice from a professional. Have it reviewed before any official filing.'),
        P(fr
          ? 'La loi applicable prime toujours sur le présent document. Aucune conformité n’est certifiée automatiquement.'
          : 'Applicable law always prevails over this document. No compliance is certified automatically.'),
        !ctx.isAdopted
          ? P(fr
            ? 'Statut actuel : ' + ctx.statusText + '.'
            : 'Current status: ' + ctx.statusText + '.')
          : null,
      ].filter(Boolean),
    };

    // Dragon-panel: scannable one-pager (ops + Mondragón-style principles)
    var reserved = ((model.powers) || []).filter(function (p) { return p.reserved; });
    var powerLines = reserved.slice(0, 6).map(function (p) {
      return humanId(p.id, lang) + ' → ' + humanId(p.ownerBodyCanonical || p.ownerBody || 'general_assembly', lang);
    });
    out.executive_summary = {
      title: fr ? 'Synthèse' : 'Summary',
      blocks: [
        OL(fr
          ? [
            'Mission protégée — modification réservée à l’assemblée.',
            'Un membre, une voix, quel que soit le nombre de parts.',
            'Le conseil gère le quotidien ; l’assemblée garde le cap.',
            'Urgences limitées dans le temps et ratifiées.',
            'Conflits d’intérêts : divulgation + récusation.',
          ]
          : [
            'Mission protected — amendment reserved to the members’ assembly.',
            'One member, one vote, regardless of shares held.',
            'Board runs day-to-day; the assembly keeps the mission.',
            'Emergencies are time-bound and must be ratified.',
            'Conflicts of interest: disclosure + recusal.',
          ]),
        H2('', fr ? 'Compétences réservées (extrait)' : 'Reserved powers (excerpt)'),
        powerLines.length
          ? UL(powerLines)
          : P(fr ? 'Matrice des pouvoirs en annexe.' : 'See power matrix annex.'),
      ],
    };

    // Karp-grade: what we claim vs do not claim
    out.epistemic_claims = {
      title: fr ? 'Ce que Mutua affirme — et n’affirme pas' : 'What Mutua claims — and does not claim',
      blocks: [
        H2('', fr ? 'Affirmations (produit)' : 'Claims (product)'),
        UL(fr
          ? [
            'Même parcours fondateur pour chaque territoire du catalogue (équité territoriale).',
            'Document maître cohérent exportable (PDF / ODT / HTML) avec statut de brouillon visible.',
            'Garde-fous de conception (mission, réserves, urgence, résilience) signalés comme tels.',
            'Sources et empreinte pack exposées pour traçabilité.',
          ]
          : [
            'Same founder journey for every territory in the catalogue (territorial equity).',
            'One coherent master document exportable (PDF / ODT / HTML) with visible draft status.',
            'Design safeguards (mission, reserved powers, emergency, resilience) labelled as such.',
            'Sources and pack fingerprint exposed for provenance.',
          ]),
      ],
    };

    // Slim identity card (optional if profile still lists metadata)
    out.metadata = {
      title: fr ? 'Fiche d’identité' : 'Identity card',
      blocks: [
        KV([
          [fr ? 'Nom légal' : 'Legal name', identity.legalName || '—'],
          [fr ? 'Nom d’usage' : 'Display name', identity.displayName || '—'],
          [fr ? 'Siège' : 'Registered office', identity.registeredOfficeCity || '—'],
          [fr ? 'Type' : 'Type', humanId(identity.coopTypeLocalId, lang)],
          [fr ? 'Territoire' : 'Territory', territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang)],
          [fr ? 'Statut du document' : 'Document status', ctx.statusText],
          [fr ? 'Version' : 'Version', ctx.docVersion],
        ]),
      ],
    };

    out.toc = { title: fr ? 'Table des matières' : 'Table of contents', blocks: [] };

    out.project = {
      title: fr ? 'Présentation du projet coopératif' : 'Co-operative project overview',
      blocks: [
        P(identity.sector
          ? ((fr ? 'Activité : ' : 'Activity: ') + identity.sector)
          : (fr ? 'Activité à préciser.' : 'Activity to be specified.')),
        identity.theme ? P((fr ? 'Thème d’identité : ' : 'Identity theme: ') + identity.theme) : null,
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
      title: fr ? 'Identité, mission et objet' : 'Identity, mission and purpose',
      blocks: [
        H2('1', fr ? 'Mission' : 'Mission'),
        { type: 'mission', text: (mission && mission.statement) || (fr ? '[Mission à formuler]' : '[Mission to draft]') },
        CO(mission.source || 'organization_choice', fr
          ? 'La mission est protégée ; sa modification relève d’une compétence réservée (voir {{ref:governance}} et {{ref:annex_power_matrix}}).'
          : 'The mission is protected; amendment is a reserved power (see {{ref:governance}} and {{ref:annex_power_matrix}}).'),
      ].concat(vocabRows.length
        ? [
          H2('2', fr ? 'Appellations internes' : 'Internal labels'),
          KV(vocabRows),
          N(fr
            ? 'Les dépôts officiels utilisent le terme juridique. L’appellation interne ne masque pas la responsabilité.'
            : 'Official filings use the legal term. Internal labels do not hide responsibility.'),
        ]
        : []),
    };

    out.legal_framework = {
      title: fr ? 'Cadre juridique et territoire' : 'Legal framework and territory',
      blocks: [
        KV([
          [fr ? 'Territoire' : 'Territory', territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang)],
          packMeta.lawName
            ? [fr ? 'Loi applicable' : 'Applicable law', packMeta.lawName]
            : null,
          [fr ? 'À jour au' : 'Current as of', localizedDate(ctx.generatedAt, lang)],
          packMeta.officialSource || packMeta.sourceUrl
            ? [fr ? 'Source officielle' : 'Official source', packMeta.officialSource || packMeta.sourceUrl]
            : null,
        ].filter(Boolean)),
      ].concat((ctx.profile.mandatory_notices || []).map(function (n) {
        return CO('local_law', n);
      })),
    };

    var members = (modules.designSummary && modules.designSummary.memberClasses) || model.memberClasses || [];
    out.membership = {
      title: fr ? 'Membres et catégories de membres' : 'Members and member classes',
      blocks: members.length
        ? [UL(members.map(function (m) {
          var vote = m.voting === false ? (fr ? 'sans droit de vote' : 'non-voting') : (fr ? 'votant' : 'voting');
          return (m.legal_label || m.organization_label || m.canonical_id || m.id) + ' — ' + vote;
        }))]
        : [CO('open_question', fr ? 'Catégories de membres à préciser.' : 'Member classes to specify.')],
    };

    var bodies = (modules.designSummary && modules.designSummary.bodies) || model.bodies || [];
    var powers = (modules.powerMatrix && modules.powerMatrix.powers) || [];
    out.governance = {
      title: fr ? 'Organes, rôles et répartition du pouvoir' : 'Bodies, roles and power',
      blocks: [
        UL(bodies.map(function (b) {
          return (b.legal_label || b.organization_label || b.canonical_id) +
            (b.sizeTarget ? ' (' + (fr ? 'cible ' : 'target ') + b.sizeTarget + ')' : '');
        })),
        CO('mutua_safeguard', fr
          ? 'Les compétences réservées de l’assemblée ne se délèguent pas. Détail : {{ref:annex_power_matrix}}.'
          : 'Assembly reserved powers are not delegated. Detail: {{ref:annex_power_matrix}}.'),
      ],
    };

    var meetings = (modules.charter && modules.charter.meetingRules) || model.meetingRules || [];
    out.meetings = {
      title: fr ? 'Règles de décision et de réunion' : 'Decision-making and meeting rules',
      blocks: meetings.length
        ? meetings.map(function (m, i) {
          var bodyName = humanId(m.bodyId || m.id, lang);
          return [
            H2(String(i + 1), bodyName),
            UL([
              (fr ? 'Préavis : ' : 'Notice: ') + (m.noticeDays != null ? m.noticeDays + (fr ? ' jours' : ' days') : '—'),
              quorumLine(m, fr),
              m.alternateConvocationRole
                ? ((fr ? 'Convocation alternative : ' : 'Alternate convening: ') + humanId(m.alternateConvocationRole, lang))
                : (fr ? 'Convocation alternative : non définie' : 'Alternate convening: not defined'),
            ]),
          ];
        }).reduce(function (a, b) { return a.concat(b); }, [])
        : [CO('open_question', fr ? 'Règles de réunion à définir.' : 'Meeting rules to define.')],
    };
    out.meetings.blocks = out.meetings.blocks.concat([
      H2('', fr ? 'Assemblée annuelle' : 'Annual meeting'),
      P(fr
        ? 'L’assemblée annuelle se tient dans les ' + ((S && S.agmMonths) || 4) + ' mois suivant la fin de l’exercice, ou dans le délai légal s’il est plus court. Le conseil y présente les états financiers. Les membres reçoivent aussi un rapport financier simple au moins deux fois par an.'
        : 'The annual meeting is held within ' + ((S && S.agmMonths) || 4) + ' months after the financial year ends, or within the legal deadline if shorter. The board presents the financial statements there. Members also receive a simple financial report at least twice a year.'),
    ]);

    var cont0 = (modules.continuityPlan && modules.continuityPlan.continuity) || model.continuity || {};
    var ac = model.antiCapture || {};
    var term0 = cont0.termYears || 2;
    var maxCons = ac.maxConsecutiveTerms || cont0.maxConsecutiveTerms || 2;
    out.anti_capture = {
      title: fr ? 'Protections contre la prise de contrôle' : 'Protections against capture',
      blocks: [
        P(fr
          ? 'Ces règles empêchent qu’une personne ou un petit groupe, fondateurs compris, prenne le contrôle de la coopérative.'
          : 'These rules prevent any person or small group, founders included, from taking control of the co-operative.'),
        UL(fr
          ? [
            'Un membre, une voix, quel que soit le nombre de parts détenues.',
            'L’assemblée élit tous les administrateurs. Aucun siège n’est réservé, fondateurs compris.',
            'Les pouvoirs particuliers des fondateurs, s’il en est, prennent fin à la première assemblée annuelle.',
            'Mandat de ' + plural(term0, 'an', 'ans') + ' ; au plus ' + maxCons + ' mandats consécutifs, puis une pause d’au moins un an.',
            'En cas d’égalité des voix, la proposition est rejetée. La présidence n’a pas de voix prépondérante.',
            'La présidence ne peut pas imposer un vote. Une question demandée par le conseil ou par 10 % des membres est inscrite à l’ordre du jour.',
            'Modifier la mission ou les statuts exige les deux tiers des voix exprimées en assemblée ; dissoudre ou convertir la coopérative en une autre forme de société en exige les trois quarts.',
          ]
          : [
            'One member, one vote, regardless of the number of shares held.',
            'The assembly elects every director. No seat is reserved, founders included.',
            'Any special powers of the founders end at the first annual meeting.',
            plural(term0, 'year', 'years', true) + ' terms; at most ' + maxCons + ' consecutive terms, then a break of at least one year.',
            'A tied vote means the motion is rejected. The chair has no casting vote.',
            'The chair cannot force a vote. An item requested by the board or by 10% of members goes on the agenda.',
            'Amending the mission or the bylaws requires two thirds of votes cast at the assembly; dissolution or conversion into another type of company requires three quarters.',
          ]),
      ],
    };

    var fins = model.financialControls || [];
    out.economic_rules = {
      title: fr ? 'Organisation économique' : 'Economic organization',
      blocks: [
        fins.length
          ? UL(fins.map(function (f) {
            var name = f.label || humanId(f.id, lang);
            return name + (f.dualSignature ? (fr ? ' — double signature requise' : ' — dual signature required') : '');
          }))
          : CO('recommendation', fr
            ? 'Prévoir des contrôles financiers (budget, signatures) dans une politique.'
            : 'Provide financial controls (budget, signatures) in a policy.'),
        S && SV ? H2('1', fr ? 'Réserve impartageable' : 'Indivisible reserve') : null,
        S && SV ? P(SV.reserveSentence(S, fr)) : null,
        S && SV ? H2('2', fr ? 'Remboursement des parts' : 'Share redemption') : null,
        S && SV ? P(SV.redemptionSentence(S, fr)) : null,
      ].filter(Boolean),
    };

    var cont = (modules.continuityPlan && modules.continuityPlan.continuity) || model.continuity || {};
    out.continuity = {
      title: fr ? 'Continuité, succession et situations de crise' : 'Continuity, succession and crises',
      blocks: [
        UL([
          (fr ? 'Mandat des administrateurs : ' : 'Director term: ') + (cont.termYears ? plural(cont.termYears, fr ? 'an' : 'year', fr ? 'ans' : 'years') : '—'),
          (fr ? 'Élections alternées : ' : 'Staggered elections: ') + yesNo(!!cont.staggeredElections, fr),
          (fr ? 'Garde des archives : ' : 'Archive custody: ') + humanId(cont.archiveCustodyRole, lang),
          (fr ? 'Transfert des accès numériques : ' : 'Digital access transfer: ') + (cont.digitalAccessTransfer ? (fr ? 'prévu' : 'planned') : (fr ? 'non' : 'no')),
          (fr ? 'Transfert des pouvoirs bancaires : ' : 'Banking authority transfer: ') + (cont.bankingAuthorityTransfer ? (fr ? 'prévu' : 'planned') : (fr ? 'non' : 'no')),
        ]),
        (cont.vacancyRules && cont.vacancyRules.length)
          ? UL(cont.vacancyRules.map(function (v) {
            return humanId(v.trigger, lang) + ' → ' + humanId(v.appointmentAuthority, lang);
          }))
          : null,
        P(fr
          ? 'Chaque nouvel administrateur suit une courte formation dans les ' + ((S && S.boardTrainingMonths) || 6) + ' mois suivant son élection (rôles, finances, conflits d’intérêts, principes coopératifs) et reçoit les statuts, le règlement et les derniers états financiers.'
          : 'Each new director completes a short training within ' + ((S && S.boardTrainingMonths) || 6) + ' months of election (roles, finances, conflicts of interest, co-operative principles) and receives the articles, the by-laws and the latest financial statements.'),
        cont.staggeredElections
          ? CO('recommendation', fr
            ? 'L’alternance des mandats favorise la continuité tout en limitant la concentration du pouvoir.'
            : 'Staggered terms support continuity while limiting power concentration.')
          : null,
      ].filter(Boolean),
    };

    var dp = (modules.internalBylaws && modules.internalBylaws.dueProcess) || model.dueProcess || {};
    var coi = dp.conflictOfInterest || {};
    var disc = dp.disciplinary || {};
    out.due_process = {
      title: fr ? 'Conflits d’intérêts et équité procédurale' : 'Conflicts of interest and due process',
      blocks: [
        UL([
          (fr ? 'Divulgation : ' : 'Disclosure: ') + (coi.disclosureRequired ? (fr ? 'oui' : 'yes') : (fr ? 'à définir' : 'TBD')),
          (fr ? 'Récusation : ' : 'Recusal: ') + (coi.recusalRequired ? (fr ? 'oui' : 'yes') : (fr ? 'à définir' : 'TBD')),
        ]),
        H2('1', fr ? 'Procédure disciplinaire (modèle)' : 'Disciplinary procedure (model)'),
        OL(fr
          ? ['Avis écrit', 'Faits', 'Délai de réponse', 'Droit de répondre', 'Décideur impartial', 'Décision motivée', 'Sanction proportionnelle', 'Appel', 'Confidentialité', 'Dossier']
          : ['Written notice', 'Facts', 'Response time', 'Right to respond', 'Impartial decision-maker', 'Reasoned decision', 'Proportional sanction', 'Appeal', 'Confidentiality', 'Record']),
        H2('2', fr ? 'Règlement des conflits par étapes' : 'Step-by-step dispute resolution'),
        OL(fr
          ? ['Discussion directe entre les personnes concernées.', 'Médiation par une personne neutre ou par la fédération.', 'Décision de l’assemblée ou arbitrage.']
          : ['Direct discussion between the people involved.', 'Mediation by a neutral person or by the federation.', 'Decision by the assembly or arbitration.']),
        P(fr
          ? 'Sanctions graduées : avertissement, puis suspension, puis exclusion par l’assemblée. Le membre a toujours le droit d’être entendu.'
          : 'Graduated sanctions: warning, then suspension, then expulsion by the assembly. The member always has the right to be heard.'),
        H2('3', fr ? 'Politique sur les conflits d’intérêts' : 'Conflict of interest policy'),
        UL(fr
          ? ['Chaque administrateur déclare par écrit, chaque année, ses intérêts pouvant entrer en conflit avec ceux de la coopérative.', 'La personne en conflit le déclare, quitte la discussion et ne vote pas.', 'Le procès-verbal note la déclaration et le retrait.', 'Un contrat avec un administrateur ou un proche est approuvé par le conseil sans cette personne, aux conditions du marché.']
          : ['Each director declares in writing, every year, interests that could conflict with the co-operative’s.', 'A person with a conflict declares it, leaves the discussion and does not vote.', 'The minutes record the declaration and the withdrawal.', 'A contract with a director or a relative is approved by the board without that person, at market terms.']),
      ],
    };

    var em = (modules.internalBylaws && modules.internalBylaws.emergency) || model.emergency || {};
    out.emergency = {
      title: fr ? 'Pouvoirs d’urgence et ratification' : 'Emergency powers and ratification',
      blocks: em.enabled
        ? [
          UL([
            (fr ? 'Titulaire : ' : 'Holder: ') + humanId(em.holderRoleOrBody, lang),
            (fr ? 'Portée : ' : 'Scope: ') + humanId(em.scope, lang),
            (fr ? 'Ratification : ' : 'Ratification: ') + (em.requiresRatification ? (fr ? 'requise' : 'required') : (fr ? 'non' : 'no')),
            em.ratificationBody ? ((fr ? 'Organe de ratification : ' : 'Ratifying body: ') + humanId(em.ratificationBody, lang)) : '',
            em.ratificationDays != null ? ((fr ? 'Délai : ' : 'Deadline: ') + em.ratificationDays + (fr ? ' jours' : ' days')) : '',
          ].filter(Boolean)),
          !em.requiresRatification
            ? CO('open_question', fr ? 'Urgence sans ratification : prévoir une ratification par l’assemblée.' : 'Emergency without ratification: provide ratification by the assembly.')
            : null,
        ].filter(Boolean)
        : [CO('open_question', fr ? 'Aucun pouvoir d’urgence modélisé.' : 'No emergency power modelled.')],
    };

    var ams = model.amendmentRules || [];
    out.amendments = {
      title: fr ? 'Modification des règles' : 'Amending the rules',
      blocks: [
        ams.length
          ? UL(ams.map(function (a) {
            return humanId(a.targetLevel || a.id, lang) + ' → ' + humanId(a.ownerBody, lang) +
              (a.boardMaySelfLimit ? (fr ? ' (le conseil peut s’auto-limiter)' : ' (board may self-limit)') : '');
          }))
          : N(fr ? 'Règles d’amendement selon le cadre territorial et la charte.' : 'Amendment rules per territorial framework and charter.'),
        CO('mutua_safeguard', fr
          ? 'Le conseil ne doit pas pouvoir modifier seul les règles qui limitent son pouvoir.'
          : 'The board must not unilaterally amend rules that limit its power.'),
      ],
    };

    var ina = (modules.continuityPlan && modules.continuityPlan.inactivity) || model.inactivityRule || {};
    var dis = (modules.continuityPlan && modules.continuityPlan.dissolution) || model.dissolutionRule || {};
    out.dissolution = {
      title: fr ? 'Inactivité et dissolution' : 'Inactivity and dissolution',
      blocks: [
        H2('1', fr ? 'Inactivité' : 'Inactivity'),
        ina.defined
          ? P((fr ? 'Déclencheur : ' : 'Trigger: ') + (ina.triggerMonths || '—') + (fr ? ' mois.' : ' months.') +
            (ina.revivalProcedure ? (fr ? ' Relance prévue.' : ' Revival planned.') : ''))
          : CO('open_question', fr ? 'Inactivité non définie.' : 'Inactivity not defined.'),
        H2('2', fr ? 'Dissolution' : 'Dissolution'),
        dis.defined
          ? UL([
            (fr ? 'Organe : ' : 'Body: ') + humanId(dis.ownerBody, lang),
            (fr ? 'Destination des actifs : ' : 'Asset destination: ') + (dis.assetDestinationDefined
              ? (dis.assetDestination || (fr ? 'définie' : 'defined'))
              : (fr ? 'non définie' : 'not defined')),
          ])
          : CO('open_question', fr ? 'Dissolution non modélisée.' : 'Dissolution not modelled.'),
        S && SV ? P(SV.assetLockSentence(S, fr)) : null,
        dis.defined && !dis.assetDestinationDefined && !(S && SV)
          ? CO('professional', fr ? 'Destination des actifs à compléter avant adoption.' : 'Asset destination required before adoption.')
          : null,
      ].filter(Boolean),
    };

    var policies = (modules.optionalPolicies && modules.optionalPolicies.modules) || model.policyModules || [];
    out.optional_policies = {
      title: fr ? 'Politiques optionnelles sélectionnées' : 'Selected optional policies',
      blocks: policies.length
        ? policies.reduce(function (acc, pm) {
          acc.push(H2('', pm.title || humanId(pm.id, lang)));
          acc.push(UL([
            (fr ? 'Catégorie : ' : 'Category: ') + humanId(pm.category, lang),
            (fr ? 'Niveau normatif : ' : 'Normative level: ') + humanId(pm.normative_level || 'policy', lang),
            (fr ? 'Adoption : ' : 'Adoption: ') + humanId(pm.adoptionBody, lang),
          ]));
          if (pm.contentSummary) acc.push(P(pm.contentSummary));
          acc.push(CO('optional_content', fr
            ? 'Politique volontaire — elle ne remplace pas la mission ni les statuts.'
            : 'Voluntary policy — it does not replace the mission or articles.'));
          return acc;
        }, [])
        : [P(fr ? 'Aucune politique optionnelle sélectionnée.' : 'No optional policy selected.')],
    };

    out.member_handbook = {
      title: fr ? 'Manuel explicatif destiné aux membres' : 'Explanatory member handbook',
      blocks: [
        UL(fr
          ? ['Un membre, une voix.', 'Le conseil gère le courant ; l’assemblée garde la mission.', 'Conflits d’intérêts déclarés et récusation.', 'Urgences ratifiées dans les délais.']
          : ['One member, one vote (subject to legal classes).', 'Board runs day-to-day; assembly keeps the mission.', 'Conflicts disclosed with recusal.', 'Emergencies ratified on time.']),
        H2('1', fr ? 'Avant de vous constituer' : 'Before you incorporate'),
        UL(fr
          ? ['Un plan d’affaires d’une page : besoin servi, clients ou usagers, revenus, coûts, seuil de rentabilité.', 'Un budget de la première année.', 'L’engagement financier écrit de chaque fondateur : parts souscrites et date de paiement.']
          : ['A one-page business plan: need served, customers or users, revenue, costs, break-even point.', 'A first-year budget.', 'A written financial commitment from each founder: shares subscribed and payment date.']),
        H2('2', fr ? 'Les 3 premières années' : 'The first 3 years'),
        OL(fr
          ? ['Trimestre 1 : ouvrir le compte bancaire, mettre en place la tenue de livres, adopter le budget.', 'Trimestre 2 : former les administrateurs (dans les 6 mois) ; adopter la politique sur les conflits d’intérêts.', 'Trimestre 3 : premier rapport financier simple aux membres.', 'Trimestre 4 : clore l’exercice ; préparer les états financiers.', 'Année 2, début : première assemblée annuelle avec les états financiers ; affecter la réserve.', 'Année 2 : comparer le réel au plan d’affaires et l’ajuster ; adhérer à une fédération ou à un réseau.', 'Année 3 : renouveler une partie du conseil ; former les nouveaux administrateurs ; revoir le plan pour les années 4 et 5, période où beaucoup de coopératives ferment.']
          : ['Quarter 1: open the bank account, set up bookkeeping, adopt the budget.', 'Quarter 2: train the directors (within 6 months); adopt the conflict of interest policy.', 'Quarter 3: first simple financial report to members.', 'Quarter 4: close the financial year; prepare the financial statements.', 'Early year 2: first annual meeting with the financial statements; allocate the reserve.', 'Year 2: compare actuals with the business plan and adjust; join a federation or network.', 'Year 3: renew part of the board; train new directors; review the plan for years 4 and 5, when many co-operatives close.']),
        S && S.support
          ? P((fr ? 'Se faire accompagner : ' : 'Get support: ') + ((!fr && S.support.nameEn) || S.support.name) + ' — ' + S.support.url)
          : null,
      ].filter(Boolean),
    };

    var openQ = modules.openQuestions || model.openQuestions || [];
    out.coherence = {
      title: fr ? 'Revue de cohérence' : 'Coherence review',
      blocks: [
        P(fr
          ? 'Alignement contrôlé automatiquement : lieu, type, mission, membres, pouvoir, économie et continuité.'
          : 'Alignment checked automatically: place, type, mission, members, power, economy and continuity.'),
        openQ.length
          ? CO('open_question', fr ? 'Des questions restent ouvertes — voir {{ref:open_questions}}.' : 'Open questions remain — see {{ref:open_questions}}.')
          : N(fr ? 'Aucune question ouverte enregistrée à ce stade.' : 'No open questions recorded at this stage.'),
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
      P(fr
        ? ('Sur ' + scenarios.length + ' situations types : '
          + nCovered + ' couvertes, '
          + nPartial + ' partiellement couvertes, '
          + nContra + ' contradictoires, '
          + nMiss + ' non couvertes.')
        : ('Of ' + scenarios.length + ' typical situations: '
          + nCovered + ' covered, '
          + nPartial + ' partial, '
          + nContra + ' contradictory, '
          + nMiss + ' not covered.')),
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
      resilienceBlocks.push(H2('', fr ? 'Situations déjà prévues' : 'Situations already addressed'));
      resilienceBlocks.push(UL(byStatus.COVERED.map(function (s) {
        return s.title || humanId(s.id, lang);
      })));
    }
    var contras = modules.contradictions || report.contradictions || [];
    if (contras.length) {
      resilienceBlocks.push(H2('', fr ? 'Contradictions structurelles' : 'Structural contradictions'));
      resilienceBlocks.push(UL(contras.map(function (c) {
        return (c.message || c.code || '').trim();
      }).filter(Boolean)));
    }
    resilienceBlocks.push(H2('', fr ? 'Avant d’adopter' : 'Before adopting'));
    resilienceBlocks.push(UL(fr
      ? [
        'Régler toute contradiction signalée.',
        'Compléter les situations non couvertes critiques (dissolution, succession, urgence).',
        'Compléter les points partiellement couverts.',
      ]
      : [
        'Resolve any contradictory items.',
        'Complete critical gaps (dissolution, succession, emergency).',
        'Complete partially covered items.',
      ]));
    out.resilience = {
      title: fr ? 'Contrôle de résilience' : 'Resilience check',
      blocks: resilienceBlocks,
    };

    out.open_questions = {
      title: fr ? 'Questions ouvertes' : 'Open questions',
      blocks: openQ.length
        ? [OL(openQ)]
        : [P(fr ? 'Aucune question ouverte.' : 'No open questions.')],
    };

    var prof = modules.professionalValidationDossier || {};
    var counselChecklist = fr
      ? [
        '[ ] Identifier la forme juridique exacte et le registre compétent pour ce territoire.',
        '[ ] Vérifier l’intitulé et la version en vigueur de la loi / du règlement applicable.',
        '[ ] Contrôler l’objet / mission au regard des exigences locales d’enregistrement.',
        '[ ] Valider classes de membres, droits de vote et quorum avec le droit local.',
        '[ ] Valider composition, élection et responsabilité des administrateurs.',
        '[ ] Valider règles d’urgence, dissolution et destination des actifs.',
        '[ ] Confirmer qu’aucune clause Mutua ne contredit une règle impérative locale.',
        '[ ] Préparer les formulaires de dépôt / statuts dans le format exigé par le greffe.',
        '[ ] Faire signer uniquement après revue et résolution d’assemblée (si requise).',
        '[ ] Conserver preuves d’adoption, versions et empreinte pack.',
      ]
      : [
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
      ];
    out.professional_validation = {
      title: fr ? 'Points à vérifier (utilisateur)' : 'Items for user verification',
      blocks: [
        CO('professional', fr
          ? 'Checklist destinée à un avocat / conseil local. Mutua ne coche aucune case.'
          : 'Checklist for a local counsel. Mutua ticks none of these boxes.'),
        H2('', fr ? 'Points à vérifier avant usage officiel' : 'Checks before official use'),
        OL(counselChecklist),
        H2('', fr ? 'Points issus de ce dossier' : 'Items from this dossier'),
        OL(prof.items || (fr
          ? ['Conformité au droit local du pack', 'Seuils et quorums', 'Destination des actifs', 'Compétences réservées avant usage officiel']
          : ['Pack local-law compliance', 'Thresholds and quorums', 'Asset destination', 'Reserved powers before official use'])),
        KV([
          [fr ? 'Professionnel / cabinet' : 'Counsel / firm', '______________________________'],
          [fr ? 'Juridiction d’exercice' : 'Counsel jurisdiction', '______________________________'],
          [fr ? 'Date de revue' : 'Review date', '______________________________'],
          [fr ? 'Avis (résumé)' : 'Opinion (summary)', fr ? '☐ Non prêt  ☐ Prêt sous conditions  ☐ Prêt' : '☐ Not ready  ☐ Ready with conditions  ☐ Ready'],
          [fr ? 'Signature' : 'Signature', '______________________________'],
        ]),
        CO('open_question', fr
          ? 'Champs vides intentionnels. Mutua ne génère pas d’avis ni de signature.'
          : 'Blank fields are intentional. Mutua does not generate opinions or signatures.'),
      ],
    };

    out.sources = {
      title: fr ? 'Sources et références' : 'Sources and references',
      blocks: [
        UL([
          (fr ? 'Territoire : ' : 'Territory: ') + territoryLabel(packMeta.leafId || model.jurisdictionLeafId, lang),
          packMeta.lawName ? ((fr ? 'Loi : ' : 'Law: ') + packMeta.lawName) : null,
          packMeta.officialSource || packMeta.sourceUrl || null,
        ]),
        P((fr ? 'Généré le ' : 'Generated ') + localizedDate(ctx.generatedAt, lang)),
      ],
    };

    out.version_history = {
      title: fr ? 'Historique des versions' : 'Version history',
      blocks: [
      ].concat((ctx.versionHistory || []).map(function (h) {
        return KV([
          [fr ? 'Version' : 'Version', h.version || '—'],
          [fr ? 'Date' : 'Date', localizedDate(h.date, lang)],
          [fr ? 'Modification' : 'Change', h.change || '—'],
          [fr ? 'Organe' : 'Body', h.body || '—'],
          [fr ? 'Vote / seuil' : 'Vote / threshold', h.vote || '—'],
          [fr ? 'Entrée en vigueur' : 'Effective date', h.effectiveDate || '—'],
          [fr ? 'Remplace' : 'Replaces', h.replaces || '—'],
          [fr ? 'Attestation' : 'Attestation', h.attestation || '—'],
        ]);
      })),
    };

    out.adoption = {
      title: fr ? 'Adoption et signatures' : 'Adoption and signatures',
      blocks: [
        !ctx.isAdopted
          ? null
          : N(fr ? 'Version adoptée — conserver les preuves hors Mutua si requis.' : 'Adopted version — retain evidence outside Mutua if required.'),
        P(fr
          ? 'Organe compétent : ____________    Date d’adoption : ____________    Entrée en vigueur : ____________'
          : 'Competent body: ____________    Adoption date: ____________    Effective date: ____________'),
        P(fr
          ? 'Résultat du vote (si pertinent) : ____________    Attestation : ____________'
          : 'Vote result (if any): ____________    Attestation: ____________'),
      ].filter(Boolean),
    };

    // Power matrix annex — human labels only
    var powerBlocks = [
    ];
    if (powers.length) {
      powerBlocks.push(UL(powers.map(function (p) {
        var bits = [
          powerLabel(p, lang),
          (fr ? 'organe : ' : 'body: ') + humanId(p.owner || p.ownerBodyCanonical, lang),
        ];
        if (p.reserved) bits.push(fr ? 'compétence réservée' : 'reserved');
        bits.push(p.delegable ? (fr ? 'délégable' : 'delegable') : (fr ? 'non délégable' : 'not delegable'));
        if (p.threshold && p.threshold.type) bits.push(thresholdLabel(p.threshold, lang));
        return bits.join(' · ');
      })));
    } else {
      powerBlocks.push(CO('open_question', fr ? 'Aucun pouvoir modélisé.' : 'No powers modelled.'));
    }
    out.annex_power_matrix = {
      title: fr ? 'Annexe — Matrice des pouvoirs' : 'Annex — Power matrix',
      blocks: powerBlocks,
    };

    var hierarchyItems = ((modules.charter && modules.charter.hierarchy) || model.documentHierarchy || []).slice()
      .sort(function (a, b) { return (a.rank || 0) - (b.rank || 0); })
      .map(function (h) {
        return h.label || humanId(h.level, lang);
      });
    out.annex_internal_modules = {
      title: fr ? 'Annexe — Hiérarchie des documents' : 'Annex — Document hierarchy',
      blocks: [
        P(fr
          ? 'En cas de conflit entre textes internes, le rang supérieur l’emporte.'
          : 'If internal texts conflict, the higher rank prevails.'),
        hierarchyItems.length
          ? OL(hierarchyItems)
          : OL(fr
            ? [
              'Loi applicable',
              'Acte constitutif / statuts',
              'Charte / règlement général',
              'Règlements internes',
              'Politiques',
              'Manuel explicatif',
            ]
            : [
              'Applicable law',
              'Articles of incorporation',
              'Charter / general bylaws',
              'Internal rules',
              'Policies',
              'Member handbook',
            ]),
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
    var tl = (ANNEX_TITLE[mainL] || ANNEX_TITLE.en)[annexLang] || ('Annex — ' + annexLang);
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
        var kvField = (lang === 'fr') ? 'Champ' : 'Field';
        var kvValue = (lang === 'fr') ? 'Valeur' : 'Value';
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

  function renderPdf(doc, jspdfNs) {
    var ns = jspdfNs || (typeof globalThis !== 'undefined' && globalThis.jspdf);
    if (!ns || !ns.jsPDF) throw new Error('jsPDF missing');
    var paras = flattenBlocks(doc).map(function (x) { return Object.assign({}, x, { text: pdfText(x.text) }); });
    if (!paras.every(function (x) { return pdfSafe(x.text); })) return null;
    var a4 = (doc.pageFormat || (doc.meta && doc.meta.pageFormat)) === 'a4';
    var pdf = new ns.jsPDF({ unit: 'pt', format: a4 ? 'a4' : 'letter', compress: true });
    pdf.setProperties({ title: pdfText(doc.title || ''), creator: 'Mutua' });
    var W = pdf.internal.pageSize.getWidth();
    var H = pdf.internal.pageSize.getHeight();
    var M = 60; var BOTTOM = H - 64;
    var y = M; var first = true;
    function font(st) {
      pdf.setFont('helvetica', st.bold && st.italic ? 'bolditalic' : st.bold ? 'bold' : st.italic ? 'italic' : 'normal');
      pdf.setFontSize(st.size);
      var c = st.color || [26, 24, 20];
      pdf.setTextColor(c[0], c[1], c[2]);
    }
    function lineH(st) { return st.size * 1.35; }
    paras.forEach(function (x, i) {
      var st = PDF_STYLES[x.style] || PDF_STYLES.Body;
      if (x.breakBefore && !first) { pdf.addPage(); y = M; }
      else if (y > M) y += (st.before || 0);
      font(st);
      var indent = st.indent || 0;
      var lines = pdf.splitTextToSize(x.text || ' ', W - 2 * M - indent);
      var need = lines.length * lineH(st);
      if (st.keepNext && paras[i + 1]) {
        var ns2 = PDF_STYLES[paras[i + 1].style] || PDF_STYLES.Body;
        need += lineH(ns2) * 2;
      }
      if (y + Math.min(need, lineH(st) * 3) > BOTTOM) { pdf.addPage(); y = M; }
      lines.forEach(function (ln) {
        if (y + lineH(st) > BOTTOM) { pdf.addPage(); y = M; font(st); }
        pdf.text(ln, M + indent, y + st.size);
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
      pdf.text(label + ' · ' + pg + ' / ' + n, W - M, H - 32, { align: 'right' });
    }
    return pdf;
  }

  async function downloadPdf(doc, jspdfNs) {
    var pdf = null;
    try { pdf = renderPdf(doc, jspdfNs); } catch (e) { pdf = null; }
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

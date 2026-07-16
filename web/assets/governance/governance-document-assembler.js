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
      professional: 'À valider avec un professionnel',
    },
    en: {
      local_law: 'Local legal requirement',
      mutua_safeguard: 'Mutua safeguard',
      organization_choice: 'Organization choice',
      recommendation: 'Recommendation',
      open_question: 'Open question',
      optional_content: 'Optional content',
      professional: 'Requires professional review',
    },
  };

  var DEFAULT_SECTION_ORDER = [
    'cover',
    'notice',
    'metadata',
    'toc',
    'project',
    'identity_mission',
    'legal_framework',
    'membership',
    'governance',
    'meetings',
    'economic_rules',
    'continuity',
    'due_process',
    'emergency',
    'amendments',
    'dissolution',
    'optional_policies',
    'member_handbook',
    'coherence',
    'resilience',
    'open_questions',
    'professional_validation',
    'sources',
    'version_history',
    'adoption',
    'annex_power_matrix',
    'annex_internal_modules',
  ];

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
        ? 'Dossier de constitution et de gouvernance de {name}'
        : 'Incorporation and governance dossier for {name}');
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
    var lang = langBase(options.lang || profile.default_language || packMeta.language || 'fr');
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
    // Always include cover/notice/toc/metadata early if missing
    ['cover', 'notice', 'metadata', 'toc'].forEach(function (must, i) {
      if (order.indexOf(must) < 0) order.splice(i, 0, must);
    });

    var sections = [];
    var num = 0;
    order.forEach(function (sid) {
      var def = sectionDefs[sid];
      if (!def) return;
      var isAnnex = sid.indexOf('annex_') === 0;
      var number = isAnnex ? ('A' + (sections.filter(function (s) { return s.isAnnex; }).length + 1)) : String(++num);
      sections.push({
        id: sid,
        number: number,
        title: def.title,
        isAnnex: isAnnex,
        blocks: def.blocks || [],
        crossRef: def.crossRef || null,
      });
    });

    // Build TOC + cross-ref map from final sections
    var tocItems = sections.filter(function (s) {
      return s.id !== 'cover' && s.id !== 'toc';
    }).map(function (s) {
      return s.number + '  ' + s.title;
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
      // Resolve cross-ref placeholders in text
      s.blocks = (s.blocks || []).map(function (b) {
        if (b.type === 'p' || b.type === 'note' || b.type === 'callout') {
          var key = b.type === 'callout' ? 'text' : 'text';
          if (b[key] && b[key].indexOf('{{ref:') >= 0) {
            b = Object.assign({}, b);
            b[key] = b[key].replace(/\{\{ref:([a-z0-9_]+)\}\}/g, function (_, id) {
              var r = crossRefs[id];
              return r ? (r.number + ' « ' + r.title + ' »') : id;
            });
          }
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
      blocks.push({ type: 'h1', n: s.number, title: s.title, sectionId: s.id });
      (s.blocks || []).forEach(function (b) { blocks.push(b); });
    });

    // Footer lines for header/footer rendering
    var footerLines = [
      title,
      (fr ? 'Statut : ' : 'Status: ') + statusText + ' · v' + docVersion,
      (fr ? 'Leaf ' : 'Leaf ') + (packMeta.leafId || '—') + ' · ' + (packMeta.grade || '—'),
      String(packMeta.contentHash || packMeta.packHash || '').slice(0, 20),
    ];
    if (!isAdopted) {
      footerLines.push(fr ? 'DOCUMENT NON ADOPTÉ — BROUILLON' : 'NOT ADOPTED — DRAFT');
    }
    blocks.push({ type: 'docFooter', lines: footerLines });

    return {
      schemaVersion: '1.0.0',
      kind: 'mutua-governance-master-document',
      assembler: 'GovernanceDocumentAssembler',
      lang: lang,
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

    function CO(source, text) {
      return { type: 'callout', source: source, label: sourceLabel(source, lang), text: text };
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
        series: fr ? 'MUTUA · DOSSIER MAÎTRE UNIQUE' : 'MUTUA · SINGLE MASTER DOSSIER',
        title: ctx.title,
        subtitle: ctx.isAdopted
          ? (fr ? 'Version adoptée — conserver les preuves d’adoption' : 'Adopted version — retain adoption records')
          : (fr ? 'Document unique de conception — non adopté' : 'Single design document — not adopted'),
        meta: [
          [fr ? 'Organisation' : 'Organization', identity.legalName || identity.displayName || '—'],
          [fr ? 'Statut du document' : 'Document status', ctx.statusText],
          [fr ? 'Version' : 'Version', ctx.docVersion],
          [fr ? 'Juridiction (leaf)' : 'Jurisdiction (leaf)', packMeta.leafId || '—'],
          [fr ? 'Grade pack' : 'Pack grade', packMeta.grade || '—'],
          [fr ? 'Date' : 'Date', localizedDate(ctx.generatedAt, lang)],
          [fr ? 'Format' : 'Format', ctx.pageFormat === 'a4' ? 'A4' : (fr ? 'Lettre' : 'Letter')],
        ],
        draftBanner: !ctx.isAdopted,
      }],
    };

    out.notice = {
      title: fr ? 'Avis important et limites' : 'Important notice and limits',
      blocks: [
        CO('professional', fr
          ? 'Ce dossier n’est pas un avis juridique et ne remplace pas la loi du lieu ni l’accompagnement d’un professionnel compétent.'
          : 'This dossier is not legal advice and does not replace local law or professional advice.'),
        P(fr
          ? 'La loi locale prime toujours. Mutua assemble une conception cohérente à partir de vos choix, du pack et des garde-fous Mutua Standard. Une seule source structurée alimente ce document unique.'
          : 'Local law always prevails. Mutua assembles a coherent design from your choices, the pack, and Mutua Standard safeguards. One structured source feeds this single document.'),
        !ctx.isAdopted
          ? CO('open_question', fr
            ? 'Statut actuel : ' + ctx.statusText + '. Ne pas présenter ce document comme une version adoptée.'
            : 'Current status: ' + ctx.statusText + '. Do not present this as an adopted version.')
          : null,
      ].filter(Boolean),
    };

    out.metadata = {
      title: fr ? 'Métadonnées du document' : 'Document metadata',
      blocks: [
        KV([
          [fr ? 'Nom légal' : 'Legal name', identity.legalName || '—'],
          [fr ? 'Nom d’usage' : 'Display name', identity.displayName || '—'],
          [fr ? 'Siège' : 'Registered office', identity.registeredOfficeCity || '—'],
          [fr ? 'Type local' : 'Local type', identity.coopTypeLocalId || '—'],
          ['Leaf ID', packMeta.leafId || model.jurisdictionLeafId || '—'],
          [fr ? 'Version leaf/pack' : 'Leaf/pack version', packMeta.packVersion || packMeta.leafVersion || '—'],
          [fr ? 'Standard' : 'Standard', packMeta.specVersion || '1.0.0'],
          ['Grade', packMeta.grade || '—'],
          [fr ? 'Hash pack' : 'Pack hash', packMeta.contentHash || packMeta.packHash || '—'],
          [fr ? 'Commit source' : 'Source commit', packMeta.sourceCommit || '—'],
          [fr ? 'Dernière vérification' : 'Last verified', packMeta.lastVerified || '—'],
          [fr ? 'Généré le' : 'Generated', ctx.generatedAt],
          [fr ? 'Langue' : 'Language', lang],
          [fr ? 'Statut' : 'Status', ctx.statusText],
          [fr ? 'Version document' : 'Document version', ctx.docVersion],
          [fr ? 'Format de page' : 'Page format', ctx.pageFormat === 'a4' ? 'A4' : 'Letter'],
        ]),
      ],
    };

    out.toc = { title: fr ? 'Table des matières' : 'Table of contents', blocks: [] };

    out.project = {
      title: fr ? 'Présentation du projet coopératif' : 'Co-operative project overview',
      blocks: [
        P(identity.sector
          ? ((fr ? 'Secteur / activité : ' : 'Sector / activity: ') + identity.sector)
          : (fr ? 'Secteur à préciser.' : 'Sector to be specified.')),
        identity.theme ? P((fr ? 'Thème d’identité : ' : 'Identity theme: ') + identity.theme) : null,
        CO('organization_choice', fr
          ? 'Les choix de projet reflètent les intentions des fondateurs, sous réserve de la loi locale.'
          : 'Project choices reflect founders’ intentions, subject to local law.'),
      ].filter(Boolean),
    };

    var vocab = (modules.memberHandbook && modules.memberHandbook.vocabulary) ||
      (modules.designSummary && modules.designSummary.roles) || [];
    out.identity_mission = {
      title: fr ? 'Identité, mission et objet' : 'Identity, mission and purpose',
      blocks: [
        H2('1', fr ? 'Mission' : 'Mission'),
        { type: 'mission', text: (mission && mission.statement) || (fr ? '[Mission à formuler]' : '[Mission to draft]') },
        CO(mission.source || 'mutua_safeguard', fr
          ? 'La mission est protégée ; sa modification relève d’une compétence réservée (voir {{ref:governance}} et {{ref:annex_power_matrix}}).'
          : 'The mission is protected; amendment is a reserved power (see {{ref:governance}} and {{ref:annex_power_matrix}}).'),
        H2('2', fr ? 'Vocabulaire organisationnel' : 'Organization vocabulary'),
        vocab.length
          ? KV(vocab.map(function (v) {
            return [
              v.legal || v.legal_label || v.canonical || v.canonical_id || '—',
              (fr ? 'Nom interne : ' : 'Internal name: ') + (v.organization || v.organization_label || '—'),
            ];
          }))
          : N(fr ? 'Aucun libellé personnalisé.' : 'No custom labels.'),
        N(fr
          ? 'Les dépôts officiels utilisent le terme juridique. L’appellation interne ne masque pas la responsabilité.'
          : 'Official filings use the legal term. Internal labels do not hide responsibility.'),
      ],
    };

    out.legal_framework = {
      title: fr ? 'Cadre juridique et juridiction applicable' : 'Legal framework and applicable jurisdiction',
      blocks: [
        CO('local_law', fr
          ? 'La loi du lieu prime. Ce dossier s’aligne sur le pack chargé ; il ne crée pas de droit.'
          : 'Local law prevails. This dossier follows the loaded pack; it does not create law.'),
        KV([
          ['Leaf', packMeta.leafId || '—'],
          ['Grade', packMeta.grade || '—'],
          ['Hash', packMeta.contentHash || packMeta.packHash || '—'],
        ]),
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
        P(fr
          ? 'La matrice complète des pouvoirs figure en annexe pour éviter de dupliquer les règles ici.'
          : 'The full power matrix appears in the annex to avoid duplicating rules here.'),
      ],
    };

    var meetings = (modules.charter && modules.charter.meetingRules) || model.meetingRules || [];
    out.meetings = {
      title: fr ? 'Règles de décision et de réunion' : 'Decision-making and meeting rules',
      blocks: meetings.length
        ? meetings.map(function (m, i) {
          return [
            H2(String(i + 1), (fr ? 'Réunion — ' : 'Meeting — ') + (m.bodyId || m.id)),
            UL([
              (fr ? 'Préavis : ' : 'Notice: ') + (m.noticeDays != null ? m.noticeDays + (fr ? ' j' : ' d') : '—'),
              (fr ? 'Quorum : ' : 'Quorum: ') + (m.quorumFraction != null ? Math.round(m.quorumFraction * 100) + ' %' : '—'),
              m.alternateConvocationRole
                ? ((fr ? 'Convocation alternative : ' : 'Alternate convening: ') + m.alternateConvocationRole)
                : (fr ? 'Convocation alternative : non définie' : 'Alternate convening: not defined'),
            ]),
          ];
        }).reduce(function (a, b) { return a.concat(b); }, [])
        : [CO('open_question', fr ? 'Règles de réunion à définir.' : 'Meeting rules to define.')],
    };

    var fins = model.financialControls || [];
    out.economic_rules = {
      title: fr ? 'Organisation économique' : 'Economic organization',
      blocks: [
        fins.length
          ? UL(fins.map(function (f) {
            return (f.label || f.id) + (f.dualSignature ? (fr ? ' — double signature' : ' — dual signature') : '');
          }))
          : CO('recommendation', fr
            ? 'Prévoir des contrôles financiers (budget, signatures) dans une politique.'
            : 'Provide financial controls (budget, signatures) in a policy.'),
        CO('mutua_safeguard', fr
          ? 'Les réserves impartageables, le cas échéant, protègent la mission (expression locale selon le pack).'
          : 'Indivisible reserves, where applicable, protect the mission (local expression per pack).'),
      ],
    };

    var cont = (modules.continuityPlan && modules.continuityPlan.continuity) || model.continuity || {};
    out.continuity = {
      title: fr ? 'Continuité, succession et situations de crise' : 'Continuity, succession and crises',
      blocks: [
        UL([
          (fr ? 'Mandat : ' : 'Term: ') + (cont.termYears || '—') + (fr ? ' an(s)' : ' yr'),
          (fr ? 'Élections alternées : ' : 'Staggered elections: ') + (cont.staggeredElections ? (fr ? 'oui' : 'yes') : (fr ? 'non' : 'no')),
          (fr ? 'Archives : ' : 'Archives: ') + (cont.archiveCustodyRole || '—'),
          (fr ? 'Accès numériques : ' : 'Digital access: ') + (cont.digitalAccessTransfer ? (fr ? 'prévu' : 'planned') : (fr ? 'non' : 'no')),
          (fr ? 'Banque : ' : 'Banking: ') + (cont.bankingAuthorityTransfer ? (fr ? 'prévu' : 'planned') : (fr ? 'non' : 'no')),
        ]),
        (cont.vacancyRules && cont.vacancyRules.length)
          ? UL(cont.vacancyRules.map(function (v) {
            return v.trigger + ' → ' + (v.appointmentAuthority || '?');
          }))
          : null,
        cont.staggeredElections
          ? CO('recommendation', fr
            ? 'Alternance : continuité vs renouvellement vs concentration du pouvoir.'
            : 'Staggering: continuity vs renewal vs power concentration.')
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
        CO('mutua_safeguard', fr
          ? 'Modèle adaptable — ne remplace pas le droit local. Voir aussi {{ref:resilience}}.'
          : 'Adaptable model — does not replace local law. See also {{ref:resilience}}.'),
      ],
    };

    var em = (modules.internalBylaws && modules.internalBylaws.emergency) || model.emergency || {};
    out.emergency = {
      title: fr ? 'Pouvoirs d’urgence et ratification' : 'Emergency powers and ratification',
      blocks: em.enabled
        ? [
          UL([
            (fr ? 'Titulaire : ' : 'Holder: ') + (em.holderRoleOrBody || '—'),
            (fr ? 'Portée : ' : 'Scope: ') + (em.scope || '—'),
            (fr ? 'Ratification : ' : 'Ratification: ') + (em.requiresRatification ? (fr ? 'requise' : 'required') : (fr ? 'non' : 'no')),
            em.ratificationBody ? ((fr ? 'Organe : ' : 'Body: ') + em.ratificationBody) : '',
            em.ratificationDays != null ? ((fr ? 'Délai : ' : 'Deadline: ') + em.ratificationDays + (fr ? ' j' : ' d')) : '',
          ].filter(Boolean)),
          !em.requiresRatification
            ? CO('open_question', fr ? 'Urgence sans ratification — faiblesse signalée en {{ref:resilience}}.' : 'Emergency without ratification — weakness in {{ref:resilience}}.')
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
            return (a.targetLevel || a.id) + ' → ' + (a.ownerBody || '') +
              (a.boardMaySelfLimit ? (fr ? ' [auto-limite]' : ' [self-limit]') : '');
          }))
          : N(fr ? 'Règles d’amendement selon le pack et la charte.' : 'Amendment rules per pack and charter.'),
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
            (fr ? 'Organe : ' : 'Body: ') + (dis.ownerBody || '—'),
            (fr ? 'Actifs : ' : 'Assets: ') + (dis.assetDestinationDefined
              ? (dis.assetDestination || (fr ? 'définie' : 'defined'))
              : (fr ? 'non définie' : 'not defined')),
          ])
          : CO('open_question', fr ? 'Dissolution non modélisée.' : 'Dissolution not modelled.'),
        dis.defined && !dis.assetDestinationDefined
          ? CO('professional', fr ? 'Destination des actifs à compléter avant adoption.' : 'Asset destination required before adoption.')
          : null,
      ].filter(Boolean),
    };

    var policies = (modules.optionalPolicies && modules.optionalPolicies.modules) || model.policyModules || [];
    out.optional_policies = {
      title: fr ? 'Politiques optionnelles sélectionnées' : 'Selected optional policies',
      blocks: policies.length
        ? policies.reduce(function (acc, pm) {
          acc.push(H2('', pm.title || pm.id));
          acc.push(UL([
            (fr ? 'Catégorie : ' : 'Category: ') + (pm.category || '—'),
            (fr ? 'Niveau : ' : 'Level: ') + (pm.normative_level || 'policy'),
            (fr ? 'Adoption : ' : 'Adoption: ') + (pm.adoptionBody || '—'),
          ]));
          if (pm.contentSummary) acc.push(P(pm.contentSummary));
          acc.push(CO('optional_content', fr
            ? 'Hors Core Mutua ; ne capture pas la mission. Voir hiérarchie en {{ref:annex_internal_modules}}.'
            : 'Outside Mutua Core; must not capture the mission. See hierarchy in {{ref:annex_internal_modules}}.'));
          return acc;
        }, [])
        : [P(fr ? 'Aucune politique optionnelle sélectionnée.' : 'No optional policy selected.')],
    };

    out.member_handbook = {
      title: fr ? 'Manuel explicatif destiné aux membres' : 'Explanatory member handbook',
      blocks: [
        P(fr
          ? 'Résumé du quotidien. En cas d’écart, les sections normatives priment ({{ref:identity_mission}} à {{ref:dissolution}}). Pas de deuxième vérité.'
          : 'Day-to-day summary. If wording differs, normative sections prevail ({{ref:identity_mission}} to {{ref:dissolution}}). No second truth.'),
        UL(fr
          ? ['Un membre, une voix (sous réserve des catégories légales).', 'Le conseil gère le courant ; l’assemblée garde la mission.', 'Conflits d’intérêts déclarés et récusation.', 'Urgences ratifiées dans les délais.']
          : ['One member, one vote (subject to legal classes).', 'Board runs day-to-day; assembly keeps the mission.', 'Conflicts disclosed with recusal.', 'Emergencies ratified on time.']),
      ],
    };

    var openQ = modules.openQuestions || model.openQuestions || [];
    out.coherence = {
      title: fr ? 'Revue de cohérence' : 'Coherence review',
      blocks: [
        P(fr
          ? 'Vérifier l’alignement lieu · type · mission · membres · pouvoir · économie · continuité avant adoption.'
          : 'Check place · type · mission · members · power · economy · continuity before adoption.'),
        openQ.length
          ? CO('open_question', fr ? 'Des questions restent ouvertes — voir {{ref:open_questions}}.' : 'Open questions remain — see {{ref:open_questions}}.')
          : N(fr ? 'Aucune question ouverte enregistrée à ce stade.' : 'No open questions recorded at this stage.'),
      ],
    };

    // Resilience — integrated section (not separate file)
    var report = modules.resilienceReport || {};
    var sum = report.summary || {};
    var scenarios = report.scenarios || [];
    var byStatus = { COVERED: [], PARTIALLY_COVERED: [], CONTRADICTORY: [], NOT_COVERED: [], UNKNOWN: [] };
    scenarios.forEach(function (s) {
      var st = s.status || 'UNKNOWN';
      if (!byStatus[st]) byStatus[st] = [];
      byStatus[st].push(s);
    });
    var resilienceBlocks = [
      CO('recommendation', fr
        ? 'Signaux de conception — pas de certification ni d’avis juridique. Pas de score unique trompeur.'
        : 'Design signals only — not certification or legal advice. No single misleading score.'),
      H2('1', fr ? 'Profil par catégorie' : 'Profile by category'),
      KV([
        ['COVERED', String(sum.covered || byStatus.COVERED.length || 0)],
        ['PARTIALLY_COVERED', String(sum.partial || byStatus.PARTIALLY_COVERED.length || 0)],
        ['CONTRADICTORY', String(sum.contradictory || byStatus.CONTRADICTORY.length || 0)],
        ['NOT_COVERED', String(sum.notCovered || byStatus.NOT_COVERED.length || 0)],
        ['UNKNOWN', String(sum.unknown || byStatus.UNKNOWN.length || 0)],
      ]),
    ];
    ['COVERED', 'PARTIALLY_COVERED', 'CONTRADICTORY', 'NOT_COVERED', 'UNKNOWN'].forEach(function (st) {
      var list = byStatus[st] || [];
      if (!list.length) return;
      resilienceBlocks.push(H2('', st));
      list.forEach(function (s) {
        resilienceBlocks.push(P('[' + st + '] ' + (s.title || s.id)));
        if (s.explanation) resilienceBlocks.push(N(s.explanation));
        if (s.remainingWeakness) resilienceBlocks.push(CO('open_question', s.remainingWeakness));
      });
    });
    var contras = modules.contradictions || report.contradictions || [];
    if (contras.length) {
      resilienceBlocks.push(H2('', fr ? 'Contradictions structurelles' : 'Structural contradictions'));
      resilienceBlocks.push(UL(contras.map(function (c) {
        return '[' + (c.severity || 'warning') + '] ' + c.code + ' — ' + (c.message || '');
      })));
    }
    resilienceBlocks.push(H2('', fr ? 'Mesures recommandées' : 'Recommended measures'));
    resilienceBlocks.push(UL(fr
      ? ['Traiter les CONTRADICTORY avant toute adoption.', 'Compléter les NOT_COVERED critiques (dissolution, succession, urgence).', 'Faire valider les PARTIALLY_COVERED avec un professionnel.']
      : ['Resolve CONTRADICTORY items before adoption.', 'Complete critical NOT_COVERED items (dissolution, succession, emergency).', 'Review PARTIALLY_COVERED items with a professional.']));
    out.resilience = {
      title: fr ? 'Rapport de résilience (intégré)' : 'Resilience report (integrated)',
      blocks: resilienceBlocks,
    };

    out.open_questions = {
      title: fr ? 'Questions ouvertes' : 'Open questions',
      blocks: openQ.length
        ? [OL(openQ)]
        : [P(fr ? 'Aucune question ouverte.' : 'No open questions.')],
    };

    var prof = modules.professionalValidationDossier || {};
    out.professional_validation = {
      title: fr ? 'Éléments à valider avec un professionnel' : 'Items for professional validation',
      blocks: [
        OL(prof.items || (fr
          ? ['Conformité au droit local du pack', 'Seuils et quorums', 'Destination des actifs', 'Compétences réservées avant dépôt']
          : ['Pack local-law compliance', 'Thresholds and quorums', 'Asset destination', 'Reserved powers before filing'])),
        CO('professional', fr
          ? 'Faire réviser ce dossier avant dépôt ou signature engageante.'
          : 'Have this dossier reviewed before filing or binding signature.'),
      ],
    };

    out.sources = {
      title: fr ? 'Sources et références' : 'Sources and references',
      blocks: [
        UL([
          'Mutua Standard (SOUL + schemas gouvernance)',
          (fr ? 'Pack : ' : 'Pack: ') + (packMeta.leafId || '—') + ' @ ' + (packMeta.packVersion || '—'),
          (fr ? 'Hash : ' : 'Hash: ') + (packMeta.contentHash || packMeta.packHash || '—'),
          (fr ? 'Grade : ' : 'Grade: ') + (packMeta.grade || '—'),
          (fr ? 'Assembleur : GovernanceDocumentAssembler' : 'Assembler: GovernanceDocumentAssembler'),
        ]),
      ],
    };

    out.version_history = {
      title: fr ? 'Historique des versions' : 'Version history',
      blocks: [
        P(fr
          ? 'Champs : version, date, nature, organe, vote, entrée en vigueur, version remplacée, attestation (sans signature fictive).'
          : 'Fields: version, date, nature, body, vote, effective date, replaced version, attestation (no fake signatures).'),
      ].concat((ctx.versionHistory || []).map(function (h) {
        return KV([
          [fr ? 'Version' : 'Version', h.version || '—'],
          [fr ? 'Date' : 'Date', localizedDate(h.date, lang)],
          [fr ? 'Modification' : 'Change', h.change || '—'],
          [fr ? 'Organe' : 'Body', h.body || (fr ? '— (à compléter)' : '— (to complete)')],
          [fr ? 'Vote / seuil' : 'Vote / threshold', h.vote || '—'],
          [fr ? 'Entrée en vigueur' : 'Effective date', h.effectiveDate || '—'],
          [fr ? 'Remplace' : 'Replaces', h.replaces || '—'],
          [fr ? 'Attestation' : 'Attestation', h.attestation || (fr ? '— (non générée)' : '— (not generated)')],
        ]);
      })),
    };

    out.adoption = {
      title: fr ? 'Adoption et signatures' : 'Adoption and signatures',
      blocks: [
        !ctx.isAdopted
          ? CO('open_question', fr
            ? 'Ce document n’est pas marqué comme adopté. Ne pas ajouter de signatures fictives.'
            : 'This document is not marked adopted. Do not add fictitious signatures.')
          : N(fr ? 'Version adoptée — conserver les preuves hors Mutua si requis.' : 'Adopted version — retain evidence outside Mutua if required.'),
        P(fr
          ? 'Organe compétent : ____________    Date d’adoption : ____________    Entrée en vigueur : ____________'
          : 'Competent body: ____________    Adoption date: ____________    Effective date: ____________'),
        P(fr
          ? 'Résultat du vote (si pertinent) : ____________    Attestation : ____________'
          : 'Vote result (if any): ____________    Attestation: ____________'),
        N(fr
          ? 'Les champs vides sont volontaires. Mutua ne génère pas de signatures.'
          : 'Blank fields are intentional. Mutua does not generate signatures.'),
      ],
    };

    // Power matrix annex — table + list fallback note
    var powerBlocks = [
      P(fr
        ? 'Annexe de référence. En cas d’écart avec le corps du texte, cette matrice et les compétences réservées priment pour la clarté des pouvoirs ; la loi locale demeure supérieure.'
        : 'Reference annex. If wording differs, this matrix clarifies powers; local law still prevails.'),
    ];
    if (powers.length) {
      powerBlocks.push({
        type: 'kv',
        rows: [['Pouvoir / Power', 'Organe · réservé · délégable · seuil · source · niveau']].concat(
          powers.map(function (p) {
            return [
              p.id + (p.reserved ? (fr ? ' (réservé)' : ' (reserved)') : ''),
              (p.owner || '') +
                ' · ' + (p.reserved ? 'R' : '—') +
                ' · ' + (p.delegable ? 'D' : '—') +
                ' · ' + (p.threshold && p.threshold.type ? p.threshold.type : '—') +
                ' · ' + (p.source || '—') +
                ' · ' + (p.level || p.normative_level || '—') +
                ' · → {{ref:governance}}',
            ];
          })
        ),
      });
      powerBlocks.push(H2('', fr ? 'Présentation alternative (liste)' : 'Alternate presentation (list)'));
      powerBlocks.push(UL(powers.map(function (p) {
        return p.id + ' | ' + (p.owner || '') +
          (p.reserved ? (fr ? ' | réservé' : ' | reserved') : '') +
          (p.delegable ? (fr ? ' | délégable' : ' | delegable') : (fr ? ' | non délégable' : ' | not delegable')) +
          (p.threshold && p.threshold.type ? ' | ' + p.threshold.type : '');
      })));
    } else {
      powerBlocks.push(CO('open_question', fr ? 'Aucun pouvoir modélisé.' : 'No powers modelled.'));
    }
    out.annex_power_matrix = {
      title: fr ? 'Annexe — Matrice des pouvoirs' : 'Annex — Power matrix',
      blocks: powerBlocks,
    };

    out.annex_internal_modules = {
      title: fr ? 'Annexe — Modules internes (technique)' : 'Annex — Internal modules (technical)',
      blocks: [
        P(fr
          ? 'Ces modules existent dans le modèle structuré. Ils sont assemblés dans le présent document unique ; ils ne sont pas des livrables multi-fichiers pour l’entrepreneur.'
          : 'These modules exist in the structured model. They are assembled into this single document; they are not multi-file entrepreneur deliverables.'),
        UL([
          'designSummary', 'articlesDraft', 'charter', 'internalBylaws', 'optionalPolicies',
          'memberHandbook', 'powerMatrix', 'continuityPlan', 'resilienceReport',
          'contradictions', 'openQuestions', 'professionalValidationDossier', 'provenance',
        ]),
        H2('', fr ? 'Hiérarchie documentaire' : 'Document hierarchy'),
        OL(((modules.charter && modules.charter.hierarchy) || model.documentHierarchy || []).slice()
          .sort(function (a, b) { return (a.rank || 0) - (b.rank || 0); })
          .map(function (h) { return (h.label || h.level) + ' (' + h.level + ')'; })),
      ],
    };

    return out;
  }

  // ── Renderers consume the same tree ─────────────────────────────────

  function treeToHtml(doc) {
    function esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    var page = (doc.pageFormat === 'a4') ? 'A4' : 'letter';
    var parts = [];
    parts.push('<!DOCTYPE html><html lang="' + esc(doc.lang || 'fr') + '"><head><meta charset="utf-8"/>');
    parts.push('<meta name="viewport" content="width=device-width,initial-scale=1"/>');
    parts.push('<title>' + esc(doc.title) + '</title><style>');
    parts.push(printCss(page, doc.meta && doc.meta.adopted));
    parts.push('</style></head><body>');
    if (!(doc.meta && doc.meta.adopted)) {
      parts.push('<div class="draft-banner" role="status">' + esc(doc.documentStatusLabel || 'DRAFT') + '</div>');
    }
    parts.push('<article class="mutua-master" data-assembler="GovernanceDocumentAssembler" data-page="' + esc(page) + '">');
    (doc.blocks || []).forEach(function (b) {
      if (b.type === 'docHeader') {
        parts.push('<header class="master-cover">');
        if (b.draftBanner || !(doc.meta && doc.meta.adopted)) {
          parts.push('<p class="cover-status">' + esc(doc.documentStatusLabel || '') + '</p>');
        }
        parts.push('<p class="master-series">' + esc(b.series) + '</p>');
        parts.push('<h1 class="master-title">' + esc(b.title) + '</h1>');
        parts.push('<p class="master-subtitle">' + esc(b.subtitle) + '</p>');
        parts.push('<table class="master-meta"><tbody>');
        (b.meta || []).forEach(function (row) {
          parts.push('<tr><th scope="row">' + esc(row[0]) + '</th><td>' + esc(row[1]) + '</td></tr>');
        });
        parts.push('</tbody></table></header>');
      } else if (b.type === 'toc') {
        parts.push('<nav class="master-toc" aria-label="' + esc(b.title) + '"><h2>' + esc(b.title) + '</h2><ol>');
        (b.items || []).forEach(function (it) { parts.push('<li>' + esc(it) + '</li>'); });
        parts.push('</ol></nav>');
      } else if (b.type === 'h1') {
        parts.push('<h2 class="master-h1" id="sec-' + esc(b.sectionId || b.n || '') + '">');
        if (b.n) parts.push('<span class="master-num">' + esc(b.n) + '</span> ');
        parts.push(esc(b.title) + '</h2>');
      } else if (b.type === 'h2') {
        parts.push('<h3 class="master-h2">');
        if (b.n) parts.push('<span class="master-num">' + esc(b.n) + '</span> ');
        parts.push(esc(b.title) + '</h3>');
      } else if (b.type === 'p') parts.push('<p class="master-p">' + esc(b.text) + '</p>');
      else if (b.type === 'note') parts.push('<p class="master-note">' + esc(b.text) + '</p>');
      else if (b.type === 'mission') {
        parts.push('<div class="master-mission" role="note"><p class="master-mission-label">Mission</p><p>' + esc(b.text) + '</p></div>');
      } else if (b.type === 'ul') {
        parts.push('<ul class="master-list">');
        (b.items || []).forEach(function (it) { parts.push('<li>' + esc(it) + '</li>'); });
        parts.push('</ul>');
      } else if (b.type === 'ol') {
        parts.push('<ol class="master-list">');
        (b.items || []).forEach(function (it) { parts.push('<li>' + esc(it) + '</li>'); });
        parts.push('</ol>');
      } else if (b.type === 'kv') {
        parts.push('<div class="table-wrap"><table class="master-kv"><thead><tr><th scope="col">Champ</th><th scope="col">Valeur</th></tr></thead><tbody>');
        (b.rows || []).forEach(function (row) {
          parts.push('<tr><th scope="row">' + esc(row[0]) + '</th><td>' + esc(row[1]) + '</td></tr>');
        });
        parts.push('</tbody></table></div>');
      } else if (b.type === 'callout') {
        parts.push('<aside class="master-callout master-callout--' + esc(b.source || 'recommendation') + '" role="note">');
        parts.push('<p class="master-callout-label">' + esc(b.label || b.source) + '</p>');
        parts.push('<p class="master-callout-text">' + esc(b.text) + '</p></aside>');
      } else if (b.type === 'docFooter') {
        parts.push('<footer class="master-footer">');
        (b.lines || []).forEach(function (ln) { parts.push('<div>' + esc(ln) + '</div>'); });
        parts.push('</footer>');
      }
    });
    parts.push('</article></body></html>');
    return parts.join('\n');
  }

  function printCss(page, adopted) {
    var size = page === 'A4' || page === 'a4' ? 'A4' : 'letter';
    return [
      '@page{size:' + size + ';margin:2.2cm 2cm 2.5cm 2cm;}',
      'html,body{margin:0;padding:0;background:#fff;color:#1a1814;',
      'font-family:"Liberation Sans","Noto Sans","DejaVu Sans","Segoe UI",system-ui,sans-serif;',
      'font-size:11pt;line-height:1.45;}',
      '.draft-banner{position:sticky;top:0;z-index:5;background:#edf2f7;color:#1a202c;text-align:center;',
      'font-size:0.75rem;font-weight:700;letter-spacing:0.06em;padding:0.35rem;border-bottom:1px solid #a0aec0;}',
      '.mutua-master{max-width:40rem;margin:0 auto;padding:1.25rem 1rem 3rem;overflow:visible;',
      'word-wrap:break-word;overflow-wrap:anywhere;hyphens:auto;}',
      '.master-cover{margin-bottom:1.5rem;padding-bottom:1rem;border-bottom:1.2pt solid #4a5568;page-break-after:always;break-after:page;}',
      '.cover-status{font-size:0.85rem;font-weight:700;color:#2d3748;margin:0 0 0.5rem;}',
      '.master-series{font-size:0.8rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#4a5568;margin:0 0 0.6rem;}',
      '.master-title{font-size:1.5rem;font-weight:700;line-height:1.25;margin:0 0 0.45rem;page-break-after:avoid;}',
      '.master-subtitle{font-size:1rem;font-style:italic;color:#3d3832;margin:0 0 0.9rem;}',
      '.master-meta,.master-kv{width:100%;border-collapse:collapse;table-layout:fixed;margin:0.6rem 0 1rem;}',
      '.master-meta th,.master-meta td,.master-kv th,.master-kv td{text-align:left;vertical-align:top;padding:0.3rem 0.45rem;',
      'border-bottom:0.5pt solid #cbd5e0;word-wrap:break-word;overflow-wrap:anywhere;}',
      '.master-meta th,.master-kv th{width:34%;font-size:0.85rem;font-weight:700;color:#4a5568;}',
      '.table-wrap{width:100%;overflow-x:auto;max-width:100%;}',
      '.master-h1{font-size:1.12rem;margin:1.3rem 0 0.5rem;padding-bottom:0.15rem;border-bottom:0.8pt solid #718096;page-break-after:avoid;}',
      '.master-h2{font-size:1rem;margin:0.85rem 0 0.3rem;page-break-after:avoid;}',
      '.master-num{color:#4a5568;font-weight:700;}',
      '.master-p,.master-list,.master-note{margin:0 0 0.5rem;orphans:2;widows:2;}',
      '.master-note{font-size:0.92rem;color:#3d3832;font-style:italic;}',
      '.master-list{padding-left:1.2rem;}',
      '.master-list li{margin-bottom:0.22rem;}',
      '.master-mission{border:0.8pt solid #4a5568;padding:0.6rem 0.75rem;margin:0.55rem 0 0.8rem;background:#f7fafc;page-break-inside:avoid;}',
      '.master-mission-label{font-size:0.72rem;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;margin:0 0 0.3rem;color:#4a5568;}',
      '.master-callout{border-left:3pt solid #718096;padding:0.4rem 0.65rem;margin:0.5rem 0 0.7rem;background:#f7fafc;}',
      '.master-callout-label{font-size:0.7rem;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;margin:0 0 0.2rem;color:#2d3748;}',
      '.master-callout-text{margin:0;}',
      '.master-callout--local_law{border-left-color:#2d3748;}',
      '.master-callout--mutua_safeguard{border-left-color:#4a5568;}',
      '.master-callout--open_question,.master-callout--professional{border-left-color:#4a5568;background:#edf2f7;}',
      '.master-toc{margin:1rem 0 1.4rem;page-break-after:always;break-after:page;}',
      '.master-footer{margin-top:1.8rem;padding-top:0.7rem;border-top:0.6pt solid #a0aec0;font-size:0.78rem;color:#4a5568;}',
      '@media print{body{background:#fff;}.draft-banner{position:static;}.mutua-master{max-width:none;padding:0;}.master-h1,.master-h2{page-break-after:avoid;}}',
      '@media screen{body{background:#edf2f7;}.mutua-master{background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.08);margin:1rem auto;}}',
      '@media (max-width:640px){.mutua-master{padding:1rem 0.75rem;}.master-title{font-size:1.25rem;}}',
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
      } else if (b.type === 'toc') {
        p('Heading_20_1', b.title || 'TOC');
        (b.items || []).forEach(function (it) { p('Bullet', '• ' + it); });
      } else if (b.type === 'h1') p('Heading_20_1', (b.n ? b.n + '  ' : '') + (b.title || ''));
      else if (b.type === 'h2') p('Heading_20_2', (b.n ? b.n + '  ' : '') + (b.title || ''));
      else if (b.type === 'p') p('Body', b.text || '');
      else if (b.type === 'note') p('Note', b.text || '');
      else if (b.type === 'mission') { p('CalloutLabel', 'Mission'); p('CalloutBody', b.text || ''); }
      else if (b.type === 'ul') (b.items || []).forEach(function (it) { p('Bullet', '• ' + it); });
      else if (b.type === 'ol') (b.items || []).forEach(function (it, i) { p('Bullet', (i + 1) + '. ' + it); });
      else if (b.type === 'kv') (b.rows || []).forEach(function (row) { p('KVLabel', row[0] || ''); p('KVValue', row[1] || ''); });
      else if (b.type === 'callout') { p('CalloutLabel', b.label || b.source || ''); p('CalloutBody', b.text || ''); }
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

  async function renderOdt(doc, JSZip) {
    if (!JSZip) throw new Error('JSZip missing');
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
      + '<meta:generator>Mutua GovernanceDocumentAssembler</meta:generator>\n'
      + '<meta:title>' + escXml(doc.title) + '</meta:title>\n'
      + '<meta:creation-date>' + escXml(m.generatedAt || new Date().toISOString()) + '</meta:creation-date>\n'
      + '<meta:keyword>mutua master governance dossier</meta:keyword>\n'
      + '<meta:user-defined meta:name="mutua:leafId">' + escXml(m.leafId || '') + '</meta:user-defined>\n'
      + '<meta:user-defined meta:name="mutua:packHash">' + escXml(m.packHash || '') + '</meta:user-defined>\n'
      + '<meta:user-defined meta:name="mutua:grade">' + escXml(m.grade || '') + '</meta:user-defined>\n'
      + '<meta:user-defined meta:name="mutua:documentStatus">' + escXml(m.status || '') + '</meta:user-defined>\n'
      + '<meta:user-defined meta:name="mutua:documentVersion">' + escXml(m.version || '') + '</meta:user-defined>\n'
      + '<meta:user-defined meta:name="mutua:assembler">GovernanceDocumentAssembler</meta:user-defined>\n'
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
   * PDF: honest path — when print API available, open print dialog on same tree.
   * No fake multi-page PDF binary without a real engine.
   */
  function renderPdfHint(doc) {
    return {
      supported: false,
      method: 'print-html',
      message: 'PDF via HTML print of the same document tree (browser). No separate multi-file export.',
      html: treeToHtml(doc),
    };
  }

  // Public API
  var Assembler = {
    name: 'GovernanceDocumentAssembler',
    version: '1.1.0',
    DOCUMENT_STATUSES: DOCUMENT_STATUSES,
    defaultProfile: defaultProfile,
    mergeProfile: mergeProfile,
    assemble: assemble,
    /** @deprecated alias */
    assembleMasterDocument: function (modules, opts) { return assemble(modules, opts); },
    treeToHtml: treeToHtml,
    masterDocumentToHtml: treeToHtml,
    renderOdt: renderOdt,
    downloadOdt: downloadOdt,
    downloadMasterOdt: function (doc, JSZip) { return downloadOdt(doc, JSZip); },
    downloadHtml: downloadHtml,
    downloadMasterHtml: downloadHtml,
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

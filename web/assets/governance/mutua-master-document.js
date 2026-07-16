/**
 * Mutua master document assembler.
 *
 * Internal modules stay modular (designSummary, charter, …).
 * The entrepreneur-facing deliverable is ONE coherent document
 * with sections and annexes — not thirteen separate files.
 */
(function (global) {
  'use strict';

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

  function L(lang, key) {
    var pack = SOURCE_LABELS[lang] || SOURCE_LABELS.en;
    return pack[key] || key;
  }

  function titleFor(model, packMeta, lang) {
    var name = (model.identity && (model.identity.legalName || model.identity.displayName)) ||
      (lang === 'fr' ? 'la coopérative' : 'the co-operative');
    // Pack may override via packMeta.masterDocumentTitleTemplate with {name}
    var tpl = (packMeta && packMeta.masterDocumentTitleTemplate) ||
      (lang === 'fr'
        ? 'Dossier de constitution et de gouvernance de {name}'
        : 'Incorporation and governance dossier for {name}');
    return String(tpl).replace(/\{name\}/g, name);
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

  function callout(source, text, lang) {
    return {
      type: 'callout',
      source: source || 'recommendation',
      label: L(lang, source || 'recommendation'),
      text: text || '',
    };
  }

  /**
   * @param {object} modules - output of buildGovernanceModules / buildSeparatedDocuments
   * @param {object} opts - { lang, packMeta, pageFormat, documentStatus, documentVersion }
   * @returns {{ lang, title, pageFormat, meta, blocks, modules }}
   */
  function assembleMasterDocument(modules, opts) {
    opts = opts || {};
    var lang = opts.lang || 'fr';
    var fr = lang === 'fr';
    var packMeta = opts.packMeta || modules.provenance || {};
    var model = opts.model || {};
    var identity = (modules.designSummary && modules.designSummary.identity) || model.identity || {};
    var mission = (modules.designSummary && modules.designSummary.mission) || model.mission || {};
    var title = titleFor({ identity: identity }, packMeta, lang);
    var generatedAt = (packMeta.generatedAt) || new Date().toISOString();
    var docVersion = opts.documentVersion || '0.1.0-draft';
    var docStatus = opts.documentStatus || (fr ? 'brouillon' : 'draft');
    var pageFormat = opts.pageFormat || packMeta.pageFormat || 'letter'; // letter | a4

    var blocks = [];
    function H1(n, t) { blocks.push({ type: 'h1', n: n, title: t }); }
    function H2(n, t) { blocks.push({ type: 'h2', n: n, title: t }); }
    function P(text) { if (text) blocks.push({ type: 'p', text: text }); }
    function UL(items) { if (items && items.length) blocks.push({ type: 'ul', items: items }); }
    function OL(items) { if (items && items.length) blocks.push({ type: 'ol', items: items }); }
    function KV(rows) { if (rows && rows.length) blocks.push({ type: 'kv', rows: rows }); }
    function NOTE(text) { if (text) blocks.push({ type: 'note', text: text }); }
    function CO(source, text) { if (text) blocks.push(callout(source, text, lang)); }

    // ── 1 Cover ──
    blocks.push({
      type: 'docHeader',
      series: fr ? 'MUTUA · DOSSIER MAÎTRE' : 'MUTUA · MASTER DOSSIER',
      title: title,
      subtitle: fr
        ? 'Document unique de conception coopérative — à faire valider professionnellement'
        : 'Single co-operative design document — professional review required',
      meta: [
        [fr ? 'Organisation' : 'Organization', identity.legalName || identity.displayName || '—'],
        [fr ? 'Juridiction (leaf)' : 'Jurisdiction (leaf)', packMeta.leafId || model.jurisdictionLeafId || '—'],
        [fr ? 'Statut du document' : 'Document status', docStatus],
        [fr ? 'Version du document' : 'Document version', docVersion],
        [fr ? 'Date de génération' : 'Generated', localizedDate(generatedAt, lang)],
        [fr ? 'Format de page' : 'Page format', pageFormat === 'a4' ? 'A4' : (fr ? 'Lettre' : 'Letter')],
      ],
    });

    // ── 2 Important notice ──
    H1('1', fr ? 'Avis important et limites' : 'Important notice and limits');
    CO('professional', fr
      ? 'Ce dossier n’est pas un avis juridique et ne remplace pas la loi du lieu ni l’accompagnement d’un professionnel compétent.'
      : 'This dossier is not legal advice and does not replace local law or advice from a competent professional.');
    P(fr
      ? 'La loi locale prime toujours. Mutua assemble une conception cohérente à partir de vos choix, du pack juridictionnel et des garde-fous Mutua Standard.'
      : 'Local law always prevails. Mutua assembles a coherent design from your choices, the jurisdiction pack, and Mutua Standard safeguards.');

    // ── 3 Metadata ──
    H1('2', fr ? 'Métadonnées du document' : 'Document metadata');
    KV([
      [fr ? 'Nom légal' : 'Legal name', identity.legalName || '—'],
      [fr ? 'Nom d’usage' : 'Display name', identity.displayName || '—'],
      [fr ? 'Ville du siège' : 'Registered office', identity.registeredOfficeCity || '—'],
      [fr ? 'Type coopératif local' : 'Local co-op type', identity.coopTypeLocalId || '—'],
      ['Leaf ID', packMeta.leafId || model.jurisdictionLeafId || '—'],
      [fr ? 'Version leaf / pack' : 'Leaf / pack version', packMeta.packVersion || packMeta.leafVersion || '—'],
      [fr ? 'Version du Standard' : 'Standard version', packMeta.specVersion || '1.0.0'],
      ['Grade', packMeta.grade || '—'],
      [fr ? 'Hash du pack' : 'Pack hash', packMeta.contentHash || packMeta.packHash || '—'],
      [fr ? 'Commit source' : 'Source commit', packMeta.sourceCommit || '—'],
      [fr ? 'Dernière vérification pack' : 'Pack last verified', packMeta.lastVerified || '—'],
      [fr ? 'Date de génération' : 'Generated at', generatedAt],
      [fr ? 'Langue du document' : 'Document language', lang],
      [fr ? 'Statut' : 'Status', docStatus],
      [fr ? 'Version document' : 'Document version', docVersion],
    ]);

    // ── 4 TOC ──
    var tocItems = fr ? [
      '1  Avis important et limites',
      '2  Métadonnées',
      '3  Présentation du projet',
      '4  Identité, mission et objet',
      '5  Cadre juridique',
      '6  Membres',
      '7  Organes, rôles et pouvoir',
      '8  Décision et réunions',
      '9  Organisation économique',
      '10 Continuité et crises',
      '11 Conflits d’intérêts et équité procédurale',
      '12 Urgence et ratification',
      '13 Modification des règles',
      '14 Inactivité et dissolution',
      '15 Politiques optionnelles',
      '16 Manuel explicatif (résumé)',
      '17 Revue de cohérence',
      '18 Rapport de résilience',
      '19 Questions ouvertes',
      '20 Validation professionnelle',
      '21 Sources et références',
      '22 Historique des versions',
      '23 Adoption / signature',
      'A  Annexes techniques',
    ] : [
      '1  Important notice',
      '2  Metadata',
      '3  Project overview',
      '4  Identity and mission',
      '5  Legal framework',
      '6  Members',
      '7  Bodies, roles and power',
      '8  Decision-making and meetings',
      '9  Economic organization',
      '10 Continuity and crises',
      '11 Conflicts and due process',
      '12 Emergency and ratification',
      '13 Amending the rules',
      '14 Inactivity and dissolution',
      '15 Optional policies',
      '16 Member handbook (summary)',
      '17 Coherence review',
      '18 Resilience report',
      '19 Open questions',
      '20 Professional validation',
      '21 Sources',
      '22 Version history',
      '23 Adoption / signature',
      'A  Technical annexes',
    ];
    blocks.push({ type: 'toc', title: fr ? 'Table des matières' : 'Table of contents', items: tocItems });

    // ── 5 Project ──
    H1('3', fr ? 'Présentation du projet coopératif' : 'Co-operative project overview');
    P(identity.sector
      ? (fr ? 'Secteur / activité : ' : 'Sector / activity: ') + identity.sector
      : (fr ? 'Secteur à préciser.' : 'Sector to be specified.'));
    if (identity.theme) P((fr ? 'Thème d’identité : ' : 'Identity theme: ') + identity.theme);
    CO('organization_choice', fr
      ? 'Les choix de projet ci-dessous reflètent les intentions des fondateurs, sous réserve de la loi locale.'
      : 'Project choices below reflect founders’ intentions, subject to local law.');

    // ── 6 Identity & mission ──
    H1('4', fr ? 'Identité, mission et objet' : 'Identity, mission and purpose');
    H2('4.1', fr ? 'Mission' : 'Mission');
    blocks.push({ type: 'mission', text: (mission && mission.statement) || (fr ? '[Mission à formuler]' : '[Mission to draft]') });
    CO(mission.source || 'mutua_safeguard', fr
      ? 'La mission est protégée : sa modification relève d’une compétence réservée de l’assemblée (garde-fou Mutua / droit local selon le pack).'
      : 'The mission is protected: amendment is a reserved power of the members’ meeting (Mutua safeguard / local law per pack).');

    H2('4.2', fr ? 'Vocabulaire organisationnel' : 'Organization vocabulary');
    var vocab = modules.memberHandbook && modules.memberHandbook.vocabulary
      || modules.designSummary && modules.designSummary.roles || [];
    if (vocab.length) {
      KV(vocab.map(function (v) {
        return [
          v.legal || v.legal_label || v.canonical || v.canonical_id || '—',
          (fr ? 'Nom interne : ' : 'Internal name: ') + (v.organization || v.organization_label || '—'),
        ];
      }));
      NOTE(fr
        ? 'Les dépôts officiels utilisent le terme juridique. L’appellation interne ne masque pas la responsabilité.'
        : 'Official filings use the legal term. Internal labels do not hide responsibility.');
    }

    // ── 7 Legal frame ──
    H1('5', fr ? 'Cadre juridique et juridiction applicable' : 'Legal framework and applicable jurisdiction');
    CO('local_law', fr
      ? 'La loi du lieu prime. Les formulations de ce dossier s’alignent sur le pack chargé ; elles ne créent pas de droit.'
      : 'Local law prevails. Wording follows the loaded pack; it does not create law.');
    KV([
      [fr ? 'Leaf' : 'Leaf', packMeta.leafId || '—'],
      [fr ? 'Grade du pack' : 'Pack grade', packMeta.grade || '—'],
      [fr ? 'Hash' : 'Hash', packMeta.contentHash || packMeta.packHash || '—'],
    ]);

    // ── 8 Members ──
    H1('6', fr ? 'Membres et catégories de membres' : 'Members and member classes');
    var members = (modules.designSummary && modules.designSummary.memberClasses) || model.memberClasses || [];
    if (members.length) {
      UL(members.map(function (m) {
        var vote = m.voting === false ? (fr ? 'sans droit de vote' : 'non-voting') : (fr ? 'votant' : 'voting');
        return (m.legal_label || m.organization_label || m.canonical_id || m.id) + ' — ' + vote;
      }));
    } else {
      CO('open_question', fr ? 'Catégories de membres à préciser.' : 'Member classes to be specified.');
    }

    // ── 9 Bodies & power ──
    H1('7', fr ? 'Organes, rôles et répartition du pouvoir' : 'Bodies, roles and power distribution');
    var bodies = (modules.designSummary && modules.designSummary.bodies) || model.bodies || [];
    UL(bodies.map(function (b) {
      return (b.legal_label || b.organization_label || b.canonical_id) +
        (b.sizeTarget ? ' (' + (fr ? 'taille cible ' : 'target size ') + b.sizeTarget + ')' : '');
    }));
    H2('7.1', fr ? 'Matrice des pouvoirs' : 'Power matrix');
    var powers = (modules.powerMatrix && modules.powerMatrix.powers) || [];
    if (powers.length) {
      KV(powers.map(function (p) {
        return [
          p.id + (p.reserved ? (fr ? ' (réservé)' : ' (reserved)') : ''),
          (fr ? 'Titulaire : ' : 'Owner: ') + p.owner +
            (p.delegable ? (fr ? ' · délégable' : ' · delegable') : (fr ? ' · non délégable' : ' · not delegable')),
        ];
      }));
    }
    CO('mutua_safeguard', fr
      ? 'Les compétences réservées de l’assemblée (mission, charte, dissolution) ne se délèguent pas au conseil.'
      : 'Assembly reserved powers (mission, charter, dissolution) are not delegated to the board.');

    // ── 10 Meetings ──
    H1('8', fr ? 'Règles de décision et de réunion' : 'Decision-making and meeting rules');
    var meetings = (modules.charter && modules.charter.meetingRules) || model.meetingRules || [];
    meetings.forEach(function (m, i) {
      H2('8.' + (i + 1), (fr ? 'Réunion — ' : 'Meeting — ') + (m.bodyId || m.id));
      UL([
        (fr ? 'Préavis : ' : 'Notice: ') + (m.noticeDays != null ? m.noticeDays + (fr ? ' jours' : ' days') : '—'),
        (fr ? 'Quorum : ' : 'Quorum: ') + (m.quorumFraction != null ? Math.round(m.quorumFraction * 100) + ' %' : '—'),
        m.alternateConvocationRole
          ? (fr ? 'Convocation alternative : ' : 'Alternate convening: ') + m.alternateConvocationRole
          : (fr ? 'Convocation alternative : non définie' : 'Alternate convening: not defined'),
      ]);
    });

    // ── 11 Economic ──
    H1('9', fr ? 'Organisation économique' : 'Economic organization');
    var fins = model.financialControls || (modules.internalBylaws && []) || [];
    if (model.financialControls) fins = model.financialControls;
    if (fins && fins.length) {
      UL(fins.map(function (f) {
        return (f.label || f.id) + (f.dualSignature ? (fr ? ' — double signature' : ' — dual signature') : '');
      }));
    } else {
      CO('recommendation', fr
        ? 'Prévoir au minimum des contrôles financiers (budget, signatures) dans une politique financière.'
        : 'Provide at least basic financial controls (budget, signatures) in a financial policy.');
    }
    CO('mutua_safeguard', fr
      ? 'Les réserves impartageables, lorsqu’elles s’appliquent, protègent la mission dans le temps (expression locale selon le pack).'
      : 'Indivisible reserves, where applicable, protect the mission over time (local expression per pack).');

    // ── 12 Continuity ──
    H1('10', fr ? 'Continuité, succession et situations de crise' : 'Continuity, succession and crises');
    var cont = (modules.continuityPlan && modules.continuityPlan.continuity) || model.continuity || {};
    UL([
      (fr ? 'Durée de mandat : ' : 'Term length: ') + (cont.termYears || '—') + (fr ? ' an(s)' : ' year(s)'),
      (fr ? 'Élections alternées : ' : 'Staggered elections: ') + (cont.staggeredElections ? (fr ? 'oui' : 'yes') : (fr ? 'non' : 'no')),
      (fr ? 'Garde des archives : ' : 'Archive custody: ') + (cont.archiveCustodyRole || '—'),
      (fr ? 'Transfert des accès numériques : ' : 'Digital access transfer: ') + (cont.digitalAccessTransfer ? (fr ? 'prévu' : 'planned') : (fr ? 'non prévu' : 'not planned')),
      (fr ? 'Transfert bancaire : ' : 'Banking transfer: ') + (cont.bankingAuthorityTransfer ? (fr ? 'prévu' : 'planned') : (fr ? 'non prévu' : 'not planned')),
    ]);
    var vac = cont.vacancyRules || [];
    if (vac.length) {
      H2('10.1', fr ? 'Règles de vacance' : 'Vacancy rules');
      UL(vac.map(function (v) {
        return v.trigger + ' → ' + (v.appointmentAuthority || '?') +
          (v.cooptationRequiresRatification ? (fr ? ' (cooptation à ratifier)' : ' (co-option to ratify)') : '');
      }));
    }
    if (cont.staggeredElections) {
      CO('recommendation', fr
        ? 'Élections alternées : meilleure continuité, renouvellement partiel, attention à la concentration du pouvoir résiduel.'
        : 'Staggered elections: better continuity and partial renewal; watch residual power concentration.');
    }

    // ── 13 Due process ──
    H1('11', fr ? 'Conflits d’intérêts et équité procédurale' : 'Conflicts of interest and due process');
    var dp = (modules.internalBylaws && modules.internalBylaws.dueProcess) || model.dueProcess || {};
    var coi = dp.conflictOfInterest || {};
    UL([
      (fr ? 'Divulgation des conflits : ' : 'Conflict disclosure: ') + (coi.disclosureRequired ? (fr ? 'oui' : 'yes') : (fr ? 'non / à définir' : 'no / TBD')),
      (fr ? 'Récusation : ' : 'Recusal: ') + (coi.recusalRequired ? (fr ? 'oui' : 'yes') : (fr ? 'non / à définir' : 'no / TBD')),
    ]);
    var disc = dp.disciplinary || {};
    H2('11.1', fr ? 'Procédure disciplinaire (modèle)' : 'Disciplinary procedure (model)');
    OL(fr ? [
      'Avis écrit',
      'Description des faits',
      'Délai raisonnable de réponse' + (disc.responseDelayDays ? ' (' + disc.responseDelayDays + ' jours)' : ''),
      'Possibilité de répondre',
      'Décideur impartial',
      'Décision motivée',
      'Sanction proportionnelle',
      'Mécanisme d’appel' + (disc.appealIndependent ? ' indépendant' : ''),
      'Confidentialité',
      'Conservation du dossier',
    ] : [
      'Written notice',
      'Statement of facts',
      'Reasonable time to respond' + (disc.responseDelayDays ? ' (' + disc.responseDelayDays + ' days)' : ''),
      'Opportunity to be heard',
      'Impartial decision-maker',
      'Reasoned decision',
      'Proportional sanction',
      'Appeal mechanism' + (disc.appealIndependent ? ' (independent)' : ''),
      'Confidentiality',
      'Record keeping',
    ]);
    CO('mutua_safeguard', fr
      ? 'Ce modèle procédural est adaptable ; il ne remplace pas les obligations légales du lieu.'
      : 'This procedural model is adaptable; it does not replace local legal duties.');

    // ── 14 Emergency ──
    H1('12', fr ? 'Pouvoirs d’urgence et ratification' : 'Emergency powers and ratification');
    var em = (modules.internalBylaws && modules.internalBylaws.emergency) || model.emergency || {};
    if (em.enabled) {
      UL([
        (fr ? 'Titulaire : ' : 'Holder: ') + (em.holderRoleOrBody || '—'),
        (fr ? 'Portée : ' : 'Scope: ') + (em.scope || '—'),
        (fr ? 'Ratification : ' : 'Ratification: ') + (em.requiresRatification ? (fr ? 'requise' : 'required') : (fr ? 'non requise' : 'not required')),
        em.ratificationBody ? ((fr ? 'Organe de ratification : ' : 'Ratifying body: ') + em.ratificationBody) : '',
        em.ratificationDays != null ? ((fr ? 'Délai : ' : 'Deadline: ') + em.ratificationDays + (fr ? ' jours' : ' days')) : '',
        em.lapseIfNotRatified ? (fr ? 'Caducité si non ratifié : oui' : 'Lapses if not ratified: yes') : (fr ? 'Caducité : non précisée' : 'Lapse: not specified'),
      ].filter(Boolean));
      if (!em.requiresRatification) {
        CO('open_question', fr
          ? 'Urgence sans ratification : faiblesse de conception signalée par le moteur de résilience.'
          : 'Emergency without ratification: design weakness flagged by the resilience engine.');
      }
    } else {
      CO('open_question', fr ? 'Aucun pouvoir d’urgence modélisé.' : 'No emergency power modelled.');
    }

    // ── 15 Amendments ──
    H1('13', fr ? 'Modification des règles' : 'Amending the rules');
    var ams = model.amendmentRules || (modules.charter && []) || [];
    if (model.amendmentRules) ams = model.amendmentRules;
    if (ams.length) {
      UL(ams.map(function (a) {
        return (a.targetLevel || a.id) + ' → ' + (a.ownerBody || '') +
          (a.boardMaySelfLimit ? (fr ? ' [⚠ auto-modification des limites]' : ' [⚠ self-limit amendment]') : '');
      }));
    }
    CO('mutua_safeguard', fr
      ? 'Le conseil ne doit pas pouvoir modifier seul les règles qui limitent son pouvoir.'
      : 'The board must not unilaterally amend the rules that limit its own power.');

    // ── 16 Inactivity & dissolution ──
    H1('14', fr ? 'Inactivité et dissolution' : 'Inactivity and dissolution');
    var ina = (modules.continuityPlan && modules.continuityPlan.inactivity) || model.inactivityRule || {};
    var dis = (modules.continuityPlan && modules.continuityPlan.dissolution) || model.dissolutionRule || {};
    H2('14.1', fr ? 'Inactivité' : 'Inactivity');
    if (ina.defined) {
      P((fr ? 'Déclencheur : ' : 'Trigger: ') + (ina.triggerMonths || '—') + (fr ? ' mois. ' : ' months. ') +
        (ina.revivalProcedure ? (fr ? 'Procédure de relance prévue.' : 'Revival procedure defined.') : ''));
    } else {
      CO('open_question', fr ? 'Règle d’inactivité non définie.' : 'Inactivity rule not defined.');
    }
    H2('14.2', fr ? 'Dissolution' : 'Dissolution');
    if (dis.defined) {
      UL([
        (fr ? 'Organe : ' : 'Body: ') + (dis.ownerBody || '—'),
        (fr ? 'Destination des actifs : ' : 'Asset destination: ') +
          (dis.assetDestinationDefined ? (dis.assetDestination || (fr ? 'définie' : 'defined')) : (fr ? 'non définie' : 'not defined')),
      ]);
      if (!dis.assetDestinationDefined) {
        CO('professional', fr
          ? 'Dissolution sans destination d’actifs : à compléter avant toute adoption.'
          : 'Dissolution without asset destination: complete before adoption.');
      }
    } else {
      CO('open_question', fr ? 'Dissolution non modélisée.' : 'Dissolution not modelled.');
    }

    // ── 17 Optional policies ──
    H1('15', fr ? 'Politiques optionnelles sélectionnées' : 'Selected optional policies');
    var policies = (modules.optionalPolicies && modules.optionalPolicies.modules) || model.policyModules || [];
    if (policies.length) {
      policies.forEach(function (pm) {
        H2('', pm.title || pm.id);
        UL([
          (fr ? 'Catégorie : ' : 'Category: ') + (pm.category || '—'),
          (fr ? 'Niveau normatif : ' : 'Normative level: ') + (pm.normative_level || 'policy'),
          (fr ? 'Adoption : ' : 'Adoption: ') + (pm.adoptionBody || '—'),
          pm.voluntary ? (fr ? 'Volontaire' : 'Voluntary') : (fr ? 'Recommandé / requis selon cas' : 'Recommended / required as applicable'),
        ]);
        if (pm.contentSummary) P(pm.contentSummary);
        CO('optional_content', fr
          ? 'Cette politique ne fait pas partie du Core Mutua et ne capture pas la mission fondamentale.'
          : 'This policy is not part of Mutua Core and must not capture the fundamental mission.');
      });
    } else {
      P(fr ? 'Aucune politique optionnelle sélectionnée.' : 'No optional policy selected.');
    }

    // ── 18 Member handbook summary (pointer, not second truth) ──
    H1('16', fr ? 'Manuel explicatif destiné aux membres' : 'Member handbook (explanatory summary)');
    P(fr
      ? 'Cette section résume le fonctionnement au quotidien. En cas d’écart, les sections normatives (statuts, charte, règlements) priment — voir la hiérarchie documentaire en annexe.'
      : 'This section summarizes day-to-day operation. If wording differs, the normative sections (articles, charter, bylaws) prevail — see the document hierarchy in the annex.');
    NOTE(fr
      ? 'Référence canonique : chapitres 4 à 14 du présent dossier. Le manuel n’introduit pas de deuxième vérité.'
      : 'Canonical reference: chapters 4–14 of this dossier. The handbook does not introduce a second truth.');
    UL(fr ? [
      'Un membre, une voix (sous réserve des catégories prévues par la loi et les statuts).',
      'Le conseil gère le courant ; l’assemblée garde la mission et les règles fondamentales.',
      'Les conflits d’intérêts se déclarent ; la récusation s’applique.',
      'Les urgences se ratifient dans les délais prévus.',
    ] : [
      'One member, one vote (subject to classes under law and articles).',
      'The board runs day-to-day matters; the assembly keeps the mission and fundamental rules.',
      'Conflicts of interest are disclosed; recusal applies.',
      'Emergency measures are ratified within the stated deadlines.',
    ]);

    // ── 19 Coherence ──
    H1('17', fr ? 'Revue de cohérence' : 'Coherence review');
    var openQ = modules.openQuestions || model.openQuestions || [];
    P(fr
      ? 'Vérifiez l’alignement lieu · type · mission · membres · pouvoir · économie · continuité avant toute adoption.'
      : 'Check alignment of place · type · mission · members · power · economy · continuity before adoption.');
    if (openQ.length) {
      CO('open_question', fr
        ? 'Des questions ouvertes restent listées au chapitre 19.'
        : 'Open questions remain listed in chapter 19.');
    }

    // ── 20 Resilience report (annex-like but numbered) ──
    H1('18', fr ? 'Rapport de résilience' : 'Resilience report');
    CO('recommendation', fr
      ? 'Signaux de conception uniquement — pas une certification ni un avis juridique.'
      : 'Design signals only — not certification or legal advice.');
    var report = modules.resilienceReport || {};
    var sum = report.summary || {};
    P((fr ? 'Synthèse : ' : 'Summary: ') +
      'COVERED ' + (sum.covered || 0) +
      ' · PARTIALLY_COVERED ' + (sum.partial || 0) +
      ' · NOT_COVERED ' + (sum.notCovered || 0) +
      ' · CONTRADICTORY ' + (sum.contradictory || 0) +
      ' · UNKNOWN ' + (sum.unknown || 0));
    var scenarios = report.scenarios || [];
    if (scenarios.length) {
      H2('18.1', fr ? 'Scénarios' : 'Scenarios');
      scenarios.forEach(function (s) {
        P('[' + s.status + '] ' + (s.title || s.id));
        if (s.explanation) NOTE(s.explanation);
        if (s.remainingWeakness) CO('open_question', s.remainingWeakness);
      });
    }
    var contras = modules.contradictions || report.contradictions || [];
    if (contras.length) {
      H2('18.2', fr ? 'Contradictions structurelles' : 'Structural contradictions');
      UL(contras.map(function (c) {
        return '[' + (c.severity || 'warning') + '] ' + c.code + ' — ' + (c.message || '');
      }));
    }

    // ── 21 Open questions ──
    H1('19', fr ? 'Questions ouvertes' : 'Open questions');
    if (openQ.length) OL(openQ);
    else P(fr ? 'Aucune question ouverte enregistrée.' : 'No open questions recorded.');

    // ── 22 Professional validation ──
    H1('20', fr ? 'Éléments à valider avec un professionnel' : 'Items for professional validation');
    var prof = modules.professionalValidationDossier || {};
    var items = prof.items || (fr ? [
      'Conformité au droit local du pack',
      'Seuils, quorums et majorités',
      'Destination des actifs en dissolution',
      'Compétences réservées avant dépôt',
    ] : [
      'Compliance with pack local law',
      'Thresholds, quorums and majorities',
      'Asset destination on dissolution',
      'Reserved powers before filing',
    ]);
    OL(items);
    CO('professional', fr
      ? 'Faites réviser ce dossier avant tout dépôt ou signature engageante.'
      : 'Have this dossier reviewed before any filing or binding signature.');

    // ── 23 Sources ──
    H1('21', fr ? 'Sources et références' : 'Sources and references');
    UL([
      'Mutua Standard (SOUL + schemas gouvernance)',
      (fr ? 'Pack juridictionnel : ' : 'Jurisdiction pack: ') + (packMeta.leafId || '—') + ' @ ' + (packMeta.packVersion || '—'),
      (fr ? 'Hash : ' : 'Hash: ') + (packMeta.contentHash || packMeta.packHash || '—'),
      (fr ? 'Grade : ' : 'Grade: ') + (packMeta.grade || '—'),
    ]);

    // ── 24 Version history ──
    H1('22', fr ? 'Historique des versions' : 'Version history');
    KV([
      [docVersion, (fr ? 'Génération Studio — ' : 'Studio generation — ') + localizedDate(generatedAt, lang) + ' (' + docStatus + ')'],
    ]);

    // ── 25 Adoption ──
    H1('23', fr ? 'Bloc d’adoption ou de signature' : 'Adoption / signature block');
    P(fr
      ? 'Réservé à l’organe compétent après validation professionnelle. Ne pas signer un brouillon non revu.'
      : 'Reserved for the competent body after professional review. Do not sign an unreviewed draft.');
    P(fr
      ? 'Date d’adoption : ____________    Organe : ____________    Signature : ____________'
      : 'Adoption date: ____________    Body: ____________    Signature: ____________');

    // ── Annex A ──
    H1('A', fr ? 'Annexe — Architecture interne (technique)' : 'Annex — Internal architecture (technical)');
    P(fr
      ? 'Les modules suivants existent dans le modèle structuré Mutua. Ils sont assemblés dans le présent document maître ; ils ne constituent pas des fichiers livrables séparés pour l’entrepreneur.'
      : 'The following modules exist in the Mutua structured model. They are assembled into this master document; they are not separate entrepreneur-facing files.');
    UL([
      'designSummary', 'articlesDraft', 'charter', 'internalBylaws', 'optionalPolicies',
      'memberHandbook', 'powerMatrix', 'continuityPlan', 'resilienceReport',
      'contradictions', 'openQuestions', 'professionalValidationDossier', 'provenance',
    ]);
    H2('A.1', fr ? 'Hiérarchie documentaire' : 'Document hierarchy');
    var hier = (modules.charter && modules.charter.hierarchy) || model.documentHierarchy || [];
    if (hier.length) {
      OL(hier.slice().sort(function (a, b) { return (a.rank || 0) - (b.rank || 0); }).map(function (h) {
        return (h.label || h.level) + ' (' + h.level + ')';
      }));
    }

    blocks.push({
      type: 'docFooter',
      lines: [
        title,
        (fr ? 'Statut : ' : 'Status: ') + docStatus + ' · v' + docVersion,
        (fr ? 'Leaf ' : 'Leaf ') + (packMeta.leafId || '—') + ' · ' + (packMeta.grade || '—'),
        (packMeta.contentHash || packMeta.packHash || '').slice(0, 24) + ((packMeta.contentHash || '').length > 24 ? '…' : ''),
        fr
          ? 'Document maître unique Mutua — modularité interne, sortie unique.'
          : 'Mutua single master document — internal modularity, single output.',
      ],
    });

    return {
      lang: lang,
      title: title,
      pageFormat: pageFormat,
      documentStatus: docStatus,
      documentVersion: docVersion,
      meta: {
        organizationName: identity.legalName || identity.displayName || '',
        leafId: packMeta.leafId || model.jurisdictionLeafId || '',
        packVersion: packMeta.packVersion || '',
        specVersion: packMeta.specVersion || '1.0.0',
        grade: packMeta.grade || '',
        packHash: packMeta.contentHash || packMeta.packHash || '',
        sourceCommit: packMeta.sourceCommit || '',
        lastVerified: packMeta.lastVerified || '',
        generatedAt: generatedAt,
        language: lang,
        status: docStatus,
        version: docVersion,
        pageFormat: pageFormat,
      },
      blocks: blocks,
      /** Internal modules retained for technical JSON export — not multi-file delivery */
      modules: modules,
    };
  }

  /**
   * Printable HTML for the master document (screen + print CSS, no clipping).
   */
  function masterDocumentToHtml(doc) {
    function esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    var page = doc.pageFormat === 'a4' ? 'A4' : 'letter';
    var parts = [];
    parts.push('<!DOCTYPE html><html lang="' + esc(doc.lang || 'fr') + '"><head><meta charset="utf-8"/>');
    parts.push('<meta name="viewport" content="width=device-width, initial-scale=1"/>');
    parts.push('<title>' + esc(doc.title) + '</title>');
    parts.push('<style>');
    parts.push(masterDocumentCss(page));
    parts.push('</style></head><body>');
    parts.push('<article class="mutua-master" data-page-format="' + esc(page) + '">');

    (doc.blocks || []).forEach(function (b) {
      if (b.type === 'docHeader') {
        parts.push('<header class="master-cover">');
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
        parts.push('<h2 class="master-h1" id="sec-' + esc(String(b.n || '').replace(/\W/g, '')) + '">');
        if (b.n) parts.push('<span class="master-num">' + esc(b.n) + '</span> ');
        parts.push(esc(b.title) + '</h2>');
      } else if (b.type === 'h2') {
        parts.push('<h3 class="master-h2">');
        if (b.n) parts.push('<span class="master-num">' + esc(b.n) + '</span> ');
        parts.push(esc(b.title) + '</h3>');
      } else if (b.type === 'p') {
        parts.push('<p class="master-p">' + esc(b.text) + '</p>');
      } else if (b.type === 'note') {
        parts.push('<p class="master-note">' + esc(b.text) + '</p>');
      } else if (b.type === 'mission') {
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
        parts.push('<table class="master-kv"><thead><tr><th scope="col">Champ</th><th scope="col">Valeur</th></tr></thead><tbody>');
        (b.rows || []).forEach(function (row) {
          parts.push('<tr><th scope="row">' + esc(row[0]) + '</th><td>' + esc(row[1]) + '</td></tr>');
        });
        parts.push('</tbody></table>');
      } else if (b.type === 'callout') {
        parts.push('<aside class="master-callout master-callout--' + esc(b.source || 'recommendation') + '" role="note">');
        parts.push('<p class="master-callout-label">' + esc(b.label || b.source) + '</p>');
        parts.push('<p class="master-callout-text">' + esc(b.text) + '</p>');
        parts.push('</aside>');
      } else if (b.type === 'docFooter') {
        parts.push('<footer class="master-footer">');
        (b.lines || []).forEach(function (ln) { parts.push('<div>' + esc(ln) + '</div>'); });
        parts.push('</footer>');
      }
    });

    parts.push('</article></body></html>');
    return parts.join('\n');
  }

  function masterDocumentCss(page) {
    var size = page === 'A4' || page === 'a4' ? 'A4' : 'letter';
    return [
      '/* Mutua master document — print-safe, no clipping */',
      '@page { size: ' + size + '; margin: 2.2cm 2cm 2.4cm 2cm; }',
      'html, body { margin:0; padding:0; background:#fff; color:#1a1814;',
      '  font-family: "Liberation Sans", "Noto Sans", "DejaVu Sans", "Segoe UI", system-ui, sans-serif;',
      '  font-size: 11pt; line-height: 1.45; -webkit-font-smoothing: antialiased; }',
      '.mutua-master { max-width: 40rem; margin: 0 auto; padding: 1.5rem 1.25rem 3rem;',
      '  overflow: visible; word-wrap: break-word; overflow-wrap: anywhere; hyphens: auto; }',
      '.master-cover { margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 1.2pt solid #4a5568; page-break-after: always; break-after: page; }',
      '.master-series { font-size: 0.8rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #4a5568; margin: 0 0 0.75rem; }',
      '.master-title { font-size: 1.55rem; font-weight: 700; line-height: 1.25; margin: 0 0 0.5rem; page-break-after: avoid; break-after: avoid; }',
      '.master-subtitle { font-size: 1rem; font-style: italic; color: #3d3832; margin: 0 0 1rem; }',
      '.master-meta, .master-kv { width: 100%; border-collapse: collapse; margin: 0.75rem 0 1rem; table-layout: fixed; }',
      '.master-meta th, .master-meta td, .master-kv th, .master-kv td {',
      '  text-align: left; vertical-align: top; padding: 0.35rem 0.5rem; border-bottom: 0.5pt solid #cbd5e0;',
      '  word-wrap: break-word; overflow-wrap: anywhere; hyphens: auto; }',
      '.master-meta th, .master-kv th { width: 36%; font-size: 0.85rem; font-weight: 700; color: #4a5568; }',
      '.master-h1 { font-size: 1.15rem; margin: 1.4rem 0 0.55rem; padding-bottom: 0.2rem;',
      '  border-bottom: 0.8pt solid #718096; page-break-after: avoid; break-after: avoid;',
      '  orphans: 3; widows: 3; }',
      '.master-h2 { font-size: 1.02rem; margin: 0.9rem 0 0.35rem; page-break-after: avoid; break-after: avoid; }',
      '.master-num { color: #4a5568; font-weight: 700; }',
      '.master-p, .master-list, .master-note { margin: 0 0 0.55rem; orphans: 2; widows: 2; }',
      '.master-note { font-size: 0.92rem; color: #3d3832; font-style: italic; }',
      '.master-list { padding-left: 1.25rem; }',
      '.master-list li { margin-bottom: 0.25rem; page-break-inside: avoid; break-inside: avoid; }',
      '.master-mission { border: 0.8pt solid #4a5568; padding: 0.65rem 0.8rem; margin: 0.6rem 0 0.9rem;',
      '  background: #f7fafc; page-break-inside: avoid; break-inside: avoid; }',
      '.master-mission-label { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin: 0 0 0.35rem; color: #4a5568; }',
      '.master-callout { border-left: 3pt solid #718096; padding: 0.45rem 0.7rem; margin: 0.55rem 0 0.75rem;',
      '  background: #f7fafc; page-break-inside: auto; break-inside: auto; }',
      '.master-callout-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;',
      '  margin: 0 0 0.25rem; color: #2d3748; }',
      '.master-callout-text { margin: 0; }',
      '.master-callout--local_law { border-left-color: #2d3748; }',
      '.master-callout--mutua_safeguard { border-left-color: #4a5568; }',
      '.master-callout--organization_choice { border-left-color: #718096; }',
      '.master-callout--recommendation { border-left-color: #a0aec0; }',
      '.master-callout--open_question, .master-callout--professional { border-left-color: #4a5568; background: #edf2f7; }',
      '.master-toc { margin: 1rem 0 1.5rem; page-break-after: always; break-after: page; }',
      '.master-toc ol { padding-left: 1.2rem; }',
      '.master-footer { margin-top: 2rem; padding-top: 0.75rem; border-top: 0.6pt solid #a0aec0;',
      '  font-size: 0.8rem; color: #4a5568; page-break-inside: avoid; }',
      '@media print {',
      '  body { background: #fff; }',
      '  .mutua-master { max-width: none; padding: 0; }',
      '  .master-h1, .master-h2 { page-break-after: avoid; }',
      '  .master-callout, .master-mission, tr { page-break-inside: avoid; }',
      '  a[href]::after { content: none; }',
      '}',
      '@media screen {',
      '  body { background: #edf2f7; }',
      '  .mutua-master { background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.08); margin: 1rem auto; }',
      '}',
    ].join('\n');
  }

  /**
   * Convert master doc blocks to ODT text:p fragments (shared style names).
   */
  function blocksToOdtBody(doc, escXml) {
    escXml = escXml || function (s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
        (b.meta || []).forEach(function (row) {
          p('MetaLine', (row[0] || '') + ' : ' + (row[1] || ''));
        });
      } else if (b.type === 'toc') {
        p('Heading_20_1', b.title || 'TOC');
        (b.items || []).forEach(function (it) { p('Bullet', '• ' + it); });
      } else if (b.type === 'h1') {
        p('Heading_20_1', (b.n ? b.n + '  ' : '') + (b.title || ''));
      } else if (b.type === 'h2') {
        p('Heading_20_2', (b.n ? b.n + '  ' : '') + (b.title || ''));
      } else if (b.type === 'p') {
        p('Body', b.text || '');
      } else if (b.type === 'note') {
        p('Note', b.text || '');
      } else if (b.type === 'mission') {
        p('CalloutLabel', 'Mission');
        p('CalloutBody', b.text || '');
      } else if (b.type === 'ul') {
        (b.items || []).forEach(function (it) { p('Bullet', '• ' + it); });
      } else if (b.type === 'ol') {
        (b.items || []).forEach(function (it, i) { p('Bullet', (i + 1) + '. ' + it); });
      } else if (b.type === 'kv') {
        (b.rows || []).forEach(function (row) {
          p('KVLabel', row[0] || '');
          p('KVValue', row[1] || '');
        });
      } else if (b.type === 'callout') {
        p('CalloutLabel', b.label || b.source || '');
        p('CalloutBody', b.text || '');
      } else if (b.type === 'docFooter') {
        (b.lines || []).forEach(function (ln) { p('FooterLine', ln); });
      }
    });
    return out.join('\n');
  }

  function masterOdtStyles(pageFormat) {
    var w = pageFormat === 'a4' ? '21cm' : '21.59cm';
    var h = pageFormat === 'a4' ? '29.7cm' : '27.94cm';
    return '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"\n'
      + ' xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"\n'
      + ' xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"\n'
      + ' xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"\n'
      + ' office:version="1.2">\n'
      + '  <office:styles>\n'
      + '    <style:default-style style:family="paragraph">\n'
      + '      <style:paragraph-properties fo:line-height="135%"/>\n'
      + '      <style:text-properties style:font-name="Liberation Sans" fo:font-size="11pt" fo:color="#1a1814"/>\n'
      + '    </style:default-style>\n'
      + '    <style:style style:name="Standard" style:family="paragraph"/>\n'
      + '    <style:style style:name="Title" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.3cm" fo:keep-with-next="always"/>\n'
      + '      <style:text-properties fo:font-size="16pt" fo:font-weight="bold"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Subtitle" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.4cm"/>\n'
      + '      <style:text-properties fo:font-size="11pt" fo:font-style="italic" fo:color="#3d3832"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Series" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:text-properties fo:font-size="9pt" fo:font-weight="bold" fo:color="#4a5568"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Heading_20_1" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.55cm" fo:margin-bottom="0.25cm" fo:keep-with-next="always"/>\n'
      + '      <style:text-properties fo:font-size="13pt" fo:font-weight="bold"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Heading_20_2" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.35cm" fo:margin-bottom="0.15cm" fo:keep-with-next="always"/>\n'
      + '      <style:text-properties fo:font-size="11.5pt" fo:font-weight="bold"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Body" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.22cm" fo:text-align="justify" fo:orphans="2" fo:widows="2"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Bullet" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-left="0.45cm" fo:margin-bottom="0.12cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="MetaLine" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.06cm"/>\n'
      + '      <style:text-properties fo:font-size="9pt"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="KVLabel" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.12cm"/>\n'
      + '      <style:text-properties fo:font-size="9pt" fo:font-weight="bold" fo:color="#4a5568"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="KVValue" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.1cm"/>\n'
      + '      <style:text-properties fo:font-size="10.5pt"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Note" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.2cm"/>\n'
      + '      <style:text-properties fo:font-size="10pt" fo:font-style="italic" fo:color="#3d3832"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="CalloutLabel" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.2cm"/>\n'
      + '      <style:text-properties fo:font-size="8.5pt" fo:font-weight="bold" fo:color="#2d3748"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="CalloutBody" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.25cm" fo:margin-left="0.15cm"/>\n'
      + '      <style:text-properties fo:font-size="10.5pt"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="FooterLine" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:text-properties fo:font-size="8pt" fo:color="#4a5568"/>\n'
      + '    </style:style>\n'
      + '  </office:styles>\n'
      + '  <office:automatic-styles>\n'
      + '    <style:page-layout style:name="Mpm1">\n'
      + '      <style:page-layout-properties fo:page-width="' + w + '" fo:page-height="' + h + '"\n'
      + '        style:print-orientation="portrait"\n'
      + '        fo:margin-top="2.2cm" fo:margin-bottom="2.4cm" fo:margin-left="2cm" fo:margin-right="2cm"/>\n'
      + '    </style:page-layout>\n'
      + '  </office:automatic-styles>\n'
      + '  <office:master-styles>\n'
      + '    <style:master-page style:name="Standard" style:page-layout-name="Mpm1">\n'
      + '      <style:footer><text:p text:style-name="FooterLine"><text:page-number text:select-page="current"/></text:p></style:footer>\n'
      + '    </style:master-page>\n'
      + '  </office:master-styles>\n'
      + '</office:document-styles>';
  }

  async function downloadMasterOdt(masterDoc, JSZip) {
    if (!JSZip) throw new Error('JSZip missing');
    var zip = new JSZip();
    function escXml(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    zip.file('mimetype', 'application/vnd.oasis.opendocument.text', { compression: 'STORE' });
    zip.file('META-INF/manifest.xml',
      '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">\n'
      + ' <manifest:file-entry manifest:media-type="application/vnd.oasis.opendocument.text" manifest:full-path="/"/>\n'
      + ' <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="content.xml"/>\n'
      + ' <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="styles.xml"/>\n'
      + ' <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="meta.xml"/>\n'
      + '</manifest:manifest>');
    var m = masterDoc.meta || {};
    zip.file('meta.xml',
      '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" office:version="1.2">\n'
      + '  <office:meta>\n'
      + '    <meta:generator>Mutua Master Document</meta:generator>\n'
      + '    <meta:title>' + escXml(masterDoc.title) + '</meta:title>\n'
      + '    <meta:creation-date>' + escXml(m.generatedAt || new Date().toISOString()) + '</meta:creation-date>\n'
      + '    <meta:keyword>mutua master governance dossier</meta:keyword>\n'
      + '    <meta:user-defined meta:name="mutua:leafId">' + escXml(m.leafId || '') + '</meta:user-defined>\n'
      + '    <meta:user-defined meta:name="mutua:packHash">' + escXml(m.packHash || '') + '</meta:user-defined>\n'
      + '    <meta:user-defined meta:name="mutua:grade">' + escXml(m.grade || '') + '</meta:user-defined>\n'
      + '    <meta:user-defined meta:name="mutua:specVersion">' + escXml(m.specVersion || '') + '</meta:user-defined>\n'
      + '    <meta:user-defined meta:name="mutua:documentStatus">' + escXml(m.status || '') + '</meta:user-defined>\n'
      + '    <meta:user-defined meta:name="mutua:documentVersion">' + escXml(m.version || '') + '</meta:user-defined>\n'
      + '  </office:meta>\n'
      + '</office:document-meta>');
    zip.file('styles.xml', masterOdtStyles(masterDoc.pageFormat || m.pageFormat || 'letter'));
    zip.file('content.xml',
      '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"\n'
      + ' xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"\n'
      + ' xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"\n'
      + ' office:version="1.2">\n'
      + '  <office:body><office:text>\n'
      + blocksToOdtBody(masterDoc, escXml)
      + '\n  </office:text></office:body>\n'
      + '</office:document-content>');
    var blob = await zip.generateAsync({ type: 'blob' });
    var slug = String((m.organizationName || masterDoc.title || 'dossier'))
      .toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'dossier';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dossier-gouvernance-' + slug + '.odt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  function downloadMasterHtml(masterDoc) {
    var html = masterDocumentToHtml(masterDoc);
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var slug = String((masterDoc.meta && masterDoc.meta.organizationName) || 'dossier')
      .toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'dossier';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dossier-gouvernance-' + slug + '.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  global.MutuaMasterDocument = {
    version: '1.0.0',
    assembleMasterDocument: assembleMasterDocument,
    masterDocumentToHtml: masterDocumentToHtml,
    masterDocumentCss: masterDocumentCss,
    blocksToOdtBody: blocksToOdtBody,
    downloadMasterOdt: downloadMasterOdt,
    downloadMasterHtml: downloadMasterHtml,
    titleFor: titleFor,
  };
})(typeof window !== 'undefined' ? window : globalThis);

if (typeof module !== 'undefined' && module.exports) {
  module.exports = globalThis.MutuaMasterDocument;
}

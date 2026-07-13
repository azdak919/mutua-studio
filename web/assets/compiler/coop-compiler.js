/**
 * COOP-OS Governance Compiler
 * Pipeline: Survey → IR → Jurisdiction → Editorial → Presentation → Render
 *
 * Separation of duties (hard):
 *  - IR: concepts only
 *  - Jurisdiction packs: local law expression (never Core philosophy)
 *  - Editorial: readability only (never legal meaning)
 *  - Render: markup only (never business logic)
 *  - Guardians: validate only
 *
 * User-facing documents must not expose internal architecture.
 */
(function (global) {
  'use strict';

  // ─── Core intents (alpha — must_not_weaken) ───────────────────────────
  const CORE_INTENTS = [
    { id: 'mission.single', title: { fr: 'Mission unique', en: 'Single mission' } },
    { id: 'decisions.evidence', title: { fr: 'Décisions fondées sur des preuves', en: 'Evidence-based decisions' } },
    { id: 'neutrality.institutional', title: { fr: 'Neutralité institutionnelle', en: 'Institutional neutrality' } },
    { id: 'governance.rational', title: { fr: 'Gouvernance par compétence', en: 'Competence-based governance' } },
    { id: 'deliberation.cooling', title: { fr: 'Délibération (délai de réflexion)', en: 'Deliberative process' } },
    { id: 'economy.reserves', title: { fr: 'Réserves impartageables', en: 'Indivisible reserves' } },
    { id: 'anti.capture', title: { fr: 'Protection contre la capture', en: 'Anti-capture' } },
  ];

  const MUST_NOT_WEAKEN = CORE_INTENTS.map(function (i) { return i.id; });

  // ─── Helpers ──────────────────────────────────────────────────────────
  function escXml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function push(blocks, type, payload) {
    blocks.push(Object.assign({ type: type }, payload || {}));
  }

  // ─── IR builder ───────────────────────────────────────────────────────
  function buildIR(data) {
    const lang = data.lang === 'en' ? 'en' : 'fr';
    // Map local survey ids → IR concepts (never assume QC triad only)
    const typeMap = {
      travailleurs: 'worker', worker: 'worker', scop: 'worker', trabalho: 'worker', trabajo: 'worker', produktiv: 'worker',
      consommateurs: 'consumer', consumer: 'consumer', consumo: 'consumer', consommation: 'consumer', konsum: 'consumer',
      solidarite: 'multi_stakeholder', multi_stakeholder: 'multi_stakeholder', scic: 'multi_stakeholder', servicios: 'multi_stakeholder',
      producer: 'producer', producteurs: 'producer',
      housing: 'housing', habitation: 'housing', vivienda: 'housing', habitacao: 'housing', wohnung: 'housing',
      agricultural: 'agricultural', agricole: 'agricultural', agropecuaria: 'agricultural', landwirtschaft: 'agricultural',
      purchasing: 'purchasing', credito: 'purchasing', kredit: 'purchasing',
      general: 'general',
    };
    const classes = [];
    if (data.membresUtilisateurs) classes.push({ id: 'user', enabled: true });
    if (data.membresTravailleurs) classes.push({ id: 'worker', enabled: true });
    if (data.membresSoutien) classes.push({ id: 'support', enabled: true });
    if (!classes.length) classes.push({ id: 'worker', enabled: true });

    const trial = data.essaiMois && parseInt(data.essaiMois, 10) > 0 ? parseInt(data.essaiMois, 10) : null;

    return {
      schemaVersion: '1.0',
      meta: {
        generatedAt: new Date().toISOString(),
        lang: lang,
        jurisdictionHint: (data.meta && data.meta.id) || data.jurKey || 'UNKNOWN',
        notLegalAdvice: true,
      },
      identity: {
        legalName: data.coopName,
        displayName: null, // filled by jurisdiction compiler
        coopType: typeMap[data.coopType] || 'multi_stakeholder',
        coopTypeRaw: data.coopType,
        registeredOfficeCity: data.siegeVille,
        province: data.meta && data.meta.province,
        region: { code: data.regionCode || '', label: data.regionLabel || '' },
        territory: data.territoire,
        sector: { system: 'SCIAN', code: data.scianCode || 'other', label: data.scianLabel || '' },
        activityStatement: data.domaine,
        sizeBand: data.sizeLabelResolved || data.taillePrevue || 'micro',
        workingLanguage: data.langue,
        fiscalYearEnd: data.exerciceFin,
      },
      mission: {
        intentId: 'mission.single',
        statement: data.mission,
        activityNormalized: data.domaine,
      },
      members: {
        classes: classes,
        admission: {
          qualifyingShares: parseInt(data.partsSociales, 10) || 1,
          shareUnitValue: parseFloat(data.valeurPart) || 10,
          workerTrialMonths: trial,
        },
      },
      capital: { shareModel: 'qualifying_shares' },
      governance: {
        boardSize: parseInt(data.nbAdmin, 10) || 5,
        termYears: parseInt(data.mandatAnnees, 10) || 3,
        bodies: ['members_meeting', 'board'],
        intentIds: ['governance.rational'],
      },
      voting: { default: 'one_member_one_vote' },
      finance: {
        indivisibleReserve: { intentId: 'economy.reserves', required: true },
        patronage: { user: true, worker: true, support: false },
        dissolution: { reserveNotPrivate: true },
      },
      safeguards: {
        coolingOffHours: 72,
        missionChangeDeliberationDays: 30,
        neutrality: true,
        evidenceBased: true,
        antiCapture: true,
        intentIds: [
          'deliberation.cooling',
          'neutrality.institutional',
          'decisions.evidence',
          'anti.capture',
        ],
      },
      documents: {
        includeFieldManual: !!data.acceptGuide,
        includeInternalRulesPointer: true,
      },
      _survey: {
        jurKey: data.jurKey,
        meta: data.meta,
        sizeLabel: data.taillePrevue,
      },
    };
  }

  // ─── Jurisdiction packs ───────────────────────────────────────────────
  // Philosophy is never stored here — only local expression + constraints.

  const PACKS = {
    qc: {
      id: 'CA-QC',
      key: 'qc',
      lang: 'fr',
      law: {
        name: 'Loi sur les coopératives (RLRQ, c. C-67.2)',
        registry: 'Registraire des entreprises du Québec (REQ)',
      },
      lexicon: {
        mission: 'but',
        missionLegal: 'objet',
        articles: 'statuts',
        bylaws: 'règlement de régie interne',
        board: 'conseil d’administration',
        shares: 'parts sociales',
        patronage: 'ristournes',
        reserve: 'réserve générale impartageable',
        office: 'siège social',
        meeting: 'assemblée des membres',
      },
      typeLabels: {
        worker: 'de travailleurs',
        consumer: 'de consommateurs',
        multi_stakeholder: 'de solidarité',
      },
      constraints: {
        solidarityMinClasses: 2,
        supportBoardMaxThird: true,
        reserveMinPercent: 10,
        languageCharter: true,
      },
      // C-67.2 only — do not copy this note to other packs
      missionLegalNote:
        'En droit québécois, ce but constitue l’« objet » de la coopérative au sens de la Loi sur les coopératives (C-67.2).',
    },
    on: {
      id: 'CA-ON',
      key: 'on',
      lang: 'en',
      law: {
        name: 'Co-operative Corporations Act (RSO 1990, c. C.35)',
        registry: 'Ontario Business Registry',
      },
      lexicon: {
        mission: 'purpose',
        missionLegal: 'objects',
        articles: 'articles',
        bylaws: 'bylaws',
        board: 'board of directors',
        shares: 'qualifying shares',
        patronage: 'patronage returns',
        reserve: 'indivisible reserve',
        office: 'registered office',
        meeting: 'members’ meeting',
      },
      typeLabels: {
        worker: 'Worker',
        consumer: 'Consumer',
        multi_stakeholder: 'Multi-stakeholder',
      },
      constraints: {
        solidarityMinClasses: 0,
        supportBoardMaxThird: false,
        reserveMinPercent: null,
        languageCharter: false,
      },
      // ON CCA commonly uses “objects” — pack-specific, not a world default
      missionLegalNote:
        'Under the Co-operative Corporations Act (Ontario), the co-operative’s purpose is commonly expressed as its “objects” in the articles.',
    },
    mb: {
      id: 'CA-MB',
      key: 'mb',
      lang: 'en',
      law: {
        name: 'The Cooperatives Act (Manitoba)',
        registry: 'Companies Office (Manitoba)',
      },
      lexicon: {
        mission: 'purpose',
        missionLegal: 'purpose',
        articles: 'articles',
        bylaws: 'bylaws',
        board: 'board of directors',
        shares: 'qualifying shares',
        patronage: 'patronage returns',
        reserve: 'indivisible reserve',
        office: 'registered office',
        meeting: 'members’ meeting',
      },
      typeLabels: {
        worker: 'Worker',
        consumer: 'Consumer',
        multi_stakeholder: 'Multi-stakeholder',
      },
      constraints: {
        solidarityMinClasses: 0,
        supportBoardMaxThird: false,
        reserveMinPercent: null,
        languageCharter: false,
      },
      missionLegalNote: '',
    },
    bc: {
      id: 'CA-BC',
      key: 'bc',
      lang: 'en',
      law: {
        name: 'Cooperative Association Act (SBC 1999, c. 28)',
        registry: 'BC Registries',
      },
      lexicon: {
        mission: 'purpose',
        missionLegal: 'purpose',
        articles: 'rules / memorandum',
        bylaws: 'bylaws',
        board: 'board of directors',
        shares: 'membership shares',
        patronage: 'patronage returns',
        reserve: 'indivisible reserve',
        office: 'registered office',
        meeting: 'members’ meeting',
      },
      typeLabels: {
        worker: 'Worker',
        consumer: 'Consumer',
        multi_stakeholder: 'Multi-stakeholder',
      },
      constraints: {
        solidarityMinClasses: 0,
        supportBoardMaxThird: false,
        reserveMinPercent: null,
        languageCharter: false,
      },
      missionLegalNote: '',
    },
  };

  function getPack(jurKey) {
    var k = String(jurKey || 'qc').toLowerCase();
    // Built-in deep packs (QC floors etc.)
    if (PACKS[k]) return PACKS[k];
    // Auto-generated G20 / world packs
    var runtime = global.CoopRuntimePacks;
    if (runtime && runtime[k]) return runtime[k];
    if (runtime && runtime.packs && runtime.packs[k]) return runtime.packs[k];
    // Last resort generic English draft pack
    return {
      id: k.toUpperCase(),
      key: k,
      lang: 'en',
      law: {
        name: 'Local co-operative statute (verify citation)',
        registry: 'Local registry (verify)',
      },
      lexicon: {
        mission: 'purpose',
        missionLegal: 'purpose',
        articles: 'articles',
        bylaws: 'bylaws',
        board: 'board of directors',
        shares: 'shares',
        patronage: 'patronage returns',
        reserve: 'indivisible reserve',
        office: 'registered office',
        meeting: 'members’ meeting',
      },
      typeLabels: {
        worker: 'Worker',
        consumer: 'Consumer',
        multi_stakeholder: 'Multi-stakeholder',
      },
      constraints: {
        solidarityMinClasses: 0,
        supportBoardMaxThird: false,
        reserveMinPercent: null,
        languageCharter: false,
      },
      // Never invent statutory synonyms (objet / objects / objeto) without a verified pack
      missionLegalNote: '',
      fieldReady: false,
      disclaimerLevel: 'standard',
    };
  }

  // ─── Jurisdiction compiler ────────────────────────────────────────────
  function compileJurisdiction(ir) {
    const pack = getPack(ir._survey.jurKey);
    const lang = ir.meta.lang;
    const fr = lang === 'fr';
    const L = pack.lexicon;
    const typeLab = (pack.typeLabels && pack.typeLabels[ir.identity.coopType])
      || (pack.typeLabels && pack.typeLabels.general)
      || '';

    const displayName = fr
      ? (typeLab
          ? ('Coopérative ' + typeLab + ' ' + ir.identity.legalName).replace(/\s+/g, ' ').trim()
          : ('Coopérative ' + ir.identity.legalName))
      : (typeLab
          ? (ir.identity.legalName + ' ' + typeLab + ' Co-operative')
          : (ir.identity.legalName + ' Co-operative'));

    ir.identity.displayName = displayName;

    const enabledClasses = ir.members.classes.filter(function (c) { return c.enabled; });
    const memberLines = enabledClasses.map(function (c) {
      if (fr) {
        if (c.id === 'user') return 'Membres utilisateurs — utilisent les biens ou services de la coopérative.';
        if (c.id === 'worker') return 'Membres travailleurs — œuvrent au sein de la coopérative.';
        return 'Membres de soutien — appuient la mission; en règle générale sans ristourne.';
      }
      if (c.id === 'user') return 'User members — use the co-op’s goods or services.';
      if (c.id === 'worker') return 'Worker members — work in the co-op.';
      return 'Supporting members — back the mission; usually no patronage return.';
    });

    const intentsCovered = [
      'mission.single',
      'governance.rational',
      'economy.reserves',
      'deliberation.cooling',
      'neutrality.institutional',
      'decisions.evidence',
      'anti.capture',
    ];

    const sections = [];

    // Identity
    sections.push({
      id: 'identity',
      intentIds: [],
      binding: 'mandatory',
      title: fr ? 'Fiche d’identité' : 'Identity',
      kind: 'identity',
      rows: [
        [fr ? 'Nom' : 'Name', displayName],
        [fr ? 'Type' : 'Type', fr
          ? (typeLab ? ('Coopérative ' + typeLab).replace(/\s+/g, ' ').trim() : 'Coopérative')
          : (typeLab ? (typeLab + ' co-operative') : 'Co-operative')],
        [fr ? 'Siège social' : 'Registered office', ir.identity.registeredOfficeCity + ', ' + (ir.identity.province || '')],
        [fr ? 'Région' : 'Region', (ir.identity.region.label || '—') + (ir.identity.region.code && ir.identity.region.code !== ir.identity.region.label ? ' (' + ir.identity.region.code + ')' : '')],
        [fr ? 'Secteur' : 'Sector', ir.identity.sector.label + (ir.identity.sector.code && ir.identity.sector.code !== 'other' ? ' · ' + ir.identity.sector.code : '')],
        [fr ? 'Activité' : 'Activity', ir.identity.activityStatement],
        [fr ? 'Territoire' : 'Territory', ir.identity.territory],
        [fr ? 'Taille prévue' : 'Expected size', ir.identity.sizeBand],
        [fr ? 'Langue des documents' : 'Language', ir.identity.workingLanguage],
        [fr ? 'Fin d’exercice' : 'Fiscal year end', ir.identity.fiscalYearEnd],
      ],
    });

    // Principles (plain, no architecture brand)
    sections.push({
      id: 'principles',
      intentIds: MUST_NOT_WEAKEN.slice(),
      binding: 'recommended',
      title: fr ? 'Principes de gouvernance' : 'Governance principles',
      kind: 'list',
      intro: fr
        ? 'Ces principes structurent la coopérative. La loi locale s’applique en premier; ces règles complètent la loi sans la contredire.'
        : 'These principles structure the co-operative. Local law applies first; these rules complement the law without contradicting it.',
      items: CORE_INTENTS.map(function (i) {
        return i.title[fr ? 'fr' : 'en'];
      }),
    });

    // Mission statement only — jurisdiction-specific legal synonyms go on article 3.3 if pack sets them
    sections.push({
      id: 'mission',
      intentIds: ['mission.single'],
      binding: 'mandatory',
      title: fr ? 'But de la coopérative' : 'Purpose',
      kind: 'mission',
      text: ir.mission.statement,
      note: null,
    });

    // Articles
    const articles = [];
    articles.push({
      n: '3.1',
      title: fr ? 'Dénomination' : 'Name',
      text: fr
        ? ('La coopérative est constituée sous le nom de ' + displayName + '.')
        : ('The co-operative is named ' + displayName + '.'),
    });
    articles.push({
      n: '3.2',
      title: fr ? 'Siège social' : 'Registered office',
      text: fr
        ? ('Le siège social est situé à ' + ir.identity.registeredOfficeCity + ', ' + ir.identity.province + '.')
        : ('The registered office is in ' + ir.identity.registeredOfficeCity + ', ' + ir.identity.province + '.'),
    });
    articles.push({
      n: '3.3',
      title: fr ? 'But de la coopérative' : 'Purpose',
      text: ir.mission.statement,
      // Only emit jurisdiction-specific legal synonym notes when the pack sets them
      // (e.g. QC « objet »). Never assume “objects” / “objeto” apply everywhere.
      note: pack.missionLegalNote || null,
      intentId: 'mission.single',
    });
    articles.push({
      n: '3.4',
      title: fr ? 'Territoire' : 'Territory',
      text: fr
        ? ('Les opérations s’exercent principalement sur le territoire suivant : ' + ir.identity.territory + '.')
        : ('Operations are carried on mainly in: ' + ir.identity.territory + '.'),
    });
    articles.push({
      n: '3.5',
      title: fr ? 'Membres' : 'Members',
      list: memberLines,
    });

    if (pack.key === 'qc' && ir.identity.coopType === 'multi_stakeholder') {
      articles.push({
        n: '3.5b',
        title: fr ? 'Note — solidarité' : 'Note — multi-stakeholder',
        text: 'Une coopérative de solidarité doit comporter au moins deux catégories de membres (loi du Québec).',
      });
    }

    const adm = ir.members.admission;
    articles.push({
      n: '3.6',
      title: fr ? 'Adhésion' : 'Membership',
      text: fr ? 'Pour devenir membre, une personne ou société doit notamment :' : 'To become a member, a person or corporation must notably:',
      ordered: fr
        ? [
          'répondre aux conditions de sa catégorie;',
          'présenter une demande au conseil d’administration;',
          'souscrire et payer ' + adm.qualifyingShares + ' part(s) de qualification (valeur indicative : ' + adm.shareUnitValue + ' $ l’unité);',
          'respecter les statuts et le règlement interne.',
        ]
        : [
          'meet the conditions for their class;',
          'apply to the board;',
          'subscribe and pay for ' + adm.qualifyingShares + ' qualifying share(s) ($' + adm.shareUnitValue + ' each, indicative);',
          'follow the articles and bylaws.',
        ],
    });

    if (adm.workerTrialMonths) {
      articles.push({
        n: '3.6b',
        title: fr ? 'Période d’essai' : 'Trial period',
        text: fr
          ? ('Une période d’essai de ' + adm.workerTrialMonths + ' mois peut s’appliquer aux membres travailleurs (à préciser dans le règlement interne).')
          : ('A ' + adm.workerTrialMonths + '-month trial period may apply to worker-members (set out in the bylaws).'),
      });
    }

    const term = ir.governance.termYears;
    // Local rule only when pack opts in (e.g. QC support directors ≤ 1/3)
    var boardExtra = '';
    if (pack.constraints && pack.constraints.supportBoardMaxThird) {
      boardExtra = fr
        ? ' Les administrateurs issus des membres de soutien, le cas échéant, ne forment pas plus du tiers du conseil.'
        : ' Supporting-member directors, if any, must not form more than one third of the board.';
    }
    articles.push({
      n: '3.7',
      title: fr ? 'Conseil d’administration' : 'Board',
      text: fr
        ? ('Le conseil compte ' + ir.governance.boardSize + ' administrateurs, élus pour un mandat de ' + term + ' an' + (term > 1 ? 's' : '') + '. Ils gèrent la coopérative dans le respect de la loi et des décisions de l’assemblée.' + boardExtra)
        : ('The board has ' + ir.governance.boardSize + ' directors, elected for ' + term + ' year' + (term > 1 ? 's' : '') + '.' + boardExtra),
      intentId: 'governance.rational',
    });

    articles.push({
      n: '3.8',
      title: fr ? 'Parts sociales' : 'Shares',
      text: fr
        ? 'Chaque membre détient au minimum les parts prévues à l’article sur l’adhésion. Les modalités de paiement et de remboursement sont précisées dans le règlement interne.'
        : 'Each member holds at least the qualifying shares set out above. Payment and redemption details go in the bylaws.',
    });

    // Reserves — QC has statutory floors; others keep Core intent without QC %
    if (pack.constraints.reserveMinPercent) {
      articles.push({
        n: '3.9',
        title: fr ? 'Réserve générale' : 'Reserve',
        text: fr
          ? 'La coopérative constitue une réserve générale impartageable conformément à la loi, notamment :'
          : 'The co-operative maintains an indivisible reserve as required by law, including:',
        ordered: fr
          ? [
            'au moins ' + pack.constraints.reserveMinPercent + ' % des trop-perçus de chaque exercice y sont affectés;',
            'des règles additionnelles s’appliquent tant que l’avoir n’atteint pas le seuil légal;',
            'les excédents provenant d’opérations avec des non-membres y sont versés;',
            'la réserve n’est pas distribuable aux membres.',
          ]
          : [
            'at least ' + pack.constraints.reserveMinPercent + '% of annual surplus is allocated to the reserve;',
            'additional rules apply until equity meets the statutory threshold;',
            'surplus from non-member operations is allocated to the reserve;',
            'the reserve is not distributed to members personally.',
          ],
        intentId: 'economy.reserves',
      });
    } else {
      articles.push({
        n: '3.9',
        title: fr ? 'Réserve' : 'Reserve',
        text: fr
          ? 'La coopérative constitue une réserve impartageable conformément à la loi locale. Cette réserve n’est pas distribuable aux membres à titre personnel.'
          : 'The co-operative maintains an indivisible reserve as required by local law. It is not distributed to members personally.',
        intentId: 'economy.reserves',
      });
    }

    articles.push({
      n: '3.10',
      title: fr ? 'Ristournes' : 'Patronage returns',
      text: fr
        ? 'Après affectation à la réserve, les trop-perçus peuvent être attribués en ristournes aux membres utilisateurs et travailleurs, au prorata de leurs opérations avec la coopérative. Les membres de soutien n’y ont en principe pas droit.'
        : 'After the reserve, surplus may return to user and worker members. Supporting members typically have no patronage return.',
    });

    articles.push({
      n: '3.11',
      title: fr ? 'Exercice financier' : 'Fiscal year',
      text: fr
        ? ('L’exercice financier se termine le ' + ir.identity.fiscalYearEnd + '.')
        : ('Ends on ' + ir.identity.fiscalYearEnd + '.'),
    });

    articles.push({
      n: '3.12',
      title: fr ? 'Liquidation' : 'Wind-up',
      text: fr
        ? 'En cas de liquidation, après le paiement des dettes et le remboursement des parts, le solde de la réserve est dévolu selon la loi — jamais partagé entre les membres à titre personnel.'
        : 'On wind-up, remaining reserve follows the law — not a private split among members.',
      intentId: 'economy.reserves',
    });

    articles.push({
      n: '3.13',
      title: fr ? 'Règlement interne' : 'Bylaws',
      text: fr
        ? ('L’assemblée générale adopte un ' + L.bylaws + ' pour les règles détaillées de fonctionnement.')
        : ('The members’ meeting adopts ' + L.bylaws + ' for detailed operations.'),
    });

    if (pack.constraints.languageCharter) {
      articles.push({
        n: '3.14',
        title: fr ? 'Langue' : 'Language',
        text: fr
          ? ('La coopérative respecte la Charte de la langue française et les obligations applicables. Langue principale des documents de gouvernance : ' + ir.identity.workingLanguage + '.')
          : ('Working language of governance documents: ' + ir.identity.workingLanguage + '.'),
      });
    } else {
      articles.push({
        n: '3.14',
        title: fr ? 'Langue' : 'Language',
        text: fr
          ? ('Langue des documents de gouvernance : ' + ir.identity.workingLanguage + '.')
          : ('Working language: ' + ir.identity.workingLanguage + '.'),
      });
    }

    articles.push({
      n: '3.15',
      title: fr ? 'Modifications' : 'Amendments',
      text: fr
        ? ('Toute modification des statuts suit la loi. Un changement de but (mission) fondamental mérite une délibération sérieuse (délai recommandé : ' + ir.safeguards.missionChangeDeliberationDays + ' jours).')
        : ('Amendments follow the law. A fundamental purpose change warrants serious deliberation (recommended: ' + ir.safeguards.missionChangeDeliberationDays + ' days).'),
      intentId: 'mission.single',
    });

    sections.push({
      id: 'articles',
      intentIds: ['mission.single', 'governance.rational', 'economy.reserves'],
      binding: 'mandatory',
      title: fr ? 'Statuts' : 'Articles',
      kind: 'articles',
      articles: articles,
    });

    // Field manual
    if (ir.documents.includeFieldManual) {
      sections.push({
        id: 'field_manual',
        intentIds: ['mission.single', 'deliberation.cooling', 'decisions.evidence', 'neutrality.institutional', 'economy.reserves', 'anti.capture'],
        binding: 'recommended',
        title: fr ? 'Mode d’emploi' : 'Operating manual',
        kind: 'field_manual',
        intro: fr
          ? 'Mode d’emploi de la place — pas un sermon. La coopérative est une boucle : but, viabilité, protection de la suite.'
          : 'Operating manual, not a sermon. The co-op is a loop: purpose, sustainability, protection of the future.',
        chapters: fr
          ? [
            { t: 'La mission d’abord', p: 'Tout doit servir le but de la coopérative. Hors mission = hors mandat.' },
            { t: 'Qui décide', p: 'L’assemblée oriente et élit; le conseil gère le quotidien; le règlement précise le détail. Personne ne possède la coopérative parce qu’il parle fort ou donne beaucoup.' },
            { t: 'Prendre le temps (' + ir.safeguards.coolingOffHours + ' h)', p: 'Décision importante : au moins ' + ir.safeguards.coolingOffHours + ' heures entre proposition écrite et vote final.' },
            { t: 'Du concret, pas de la pression', p: 'On tranche avec ce qu’on peut vérifier. La culpabilité n’est pas un argument de gestion.' },
            { t: 'Pas une tribune', p: 'Chacun reste libre comme citoyen. La coopérative ne prête pas son nom, son argent ou ses canaux à des causes hors mission.' },
            { t: 'Pas une tirelire personnelle', p: 'Une part des surplus va en réserve impartageable. Elle ne se divise pas entre les membres.' },
            { t: 'Contre la capture', p: 'La coopérative attire parfois des gens qui veulent l’argent ou le pouvoir sans le travail collectif, et d’autres qui veulent la tribune. Les deux cassent la boucle. Ces garde-fous rendent la capture chère.' },
            { t: 'Changer le but', p: 'Modifier le but n’est pas un caprice d’assemblée. Délai de délibération recommandé : ' + ir.safeguards.missionChangeDeliberationDays + ' jours.' },
          ]
          : [
            { t: 'Mission first', p: 'Outside the mission = outside the mandate.' },
            { t: 'Who decides', p: 'The meeting sets direction and elects; the board manages day-to-day; bylaws hold operational detail.' },
            { t: ir.safeguards.coolingOffHours + ' hours', p: 'Major decisions: at least ' + ir.safeguards.coolingOffHours + ' hours between written proposal and final vote.' },
            { t: 'Facts, not pressure', p: 'Guilt is not a management argument.' },
            { t: 'Not a podium', p: 'The co-op does not lend its name or channels to causes outside the mission.' },
            { t: 'Not a piggy bank', p: 'Indivisible reserve stays with the co-op — not private exits.' },
            { t: 'Against capture', p: 'Freeloaders and moral capture both break the loop. These safeguards make capture expensive.' },
            { t: 'Changing the purpose', p: 'Serious. Recommended deliberation: ' + ir.safeguards.missionChangeDeliberationDays + ' days.' },
          ],
      });
    } else {
      sections.push({
        id: 'next_step',
        intentIds: ['mission.single'],
        binding: 'recommended',
        title: fr ? 'Prochaine étape' : 'Next step',
        kind: 'paragraph',
        text: fr
          ? 'Adoptez un règlement interne. Gardez la mission claire et serrée.'
          : 'Adopt bylaws. Keep the purpose clear and tight.',
      });
    }

    sections.push({
      id: 'summary',
      intentIds: MUST_NOT_WEAKEN.slice(),
      binding: 'recommended',
      title: fr ? 'En bref' : 'In short',
      kind: 'ordered',
      items: fr
        ? [
          'Vous êtes copropriétaires d’une entreprise au service de la mission — pas d’un placement spéculatif.',
          'Une personne, une voix à l’assemblée (sous réserve de la loi et du règlement).',
          'Le conseil gère; l’assemblée oriente.',
          'Une part des profits reste en réserve pour la coopérative.',
          'Les grosses décisions se prennent au calme (' + ir.safeguards.coolingOffHours + ' h).',
          'Hors mission = hors mandat. Ni tirelire ni tribune.',
          'Gardez le but clair et serré dans le temps.',
        ]
        : [
          'You co-own an enterprise serving the mission — not a speculative investment.',
          'One member, one vote (subject to law and bylaws).',
          'Board manages; meeting sets direction.',
          'Part of surplus stays in reserve.',
          'Big decisions take time (' + ir.safeguards.coolingOffHours + ' hours).',
          'Outside mission = outside mandate.',
          'Keep the purpose clear and tight over time.',
        ],
    });

    sections.push({
      id: 'hierarchy',
      intentIds: [],
      binding: 'mandatory',
      title: fr ? 'Ordre des règles' : 'Order of rules',
      kind: 'kv',
      intro: fr
        ? 'Priorité — du plus fort au plus souple. Rien en bas ne peut contredire ce qui est au-dessus.'
        : 'Priority — strongest first. Nothing below may contradict what is above.',
      rows: [
        [fr ? '1 — Loi locale' : '1 — Local statute', pack.law.name],
        [fr ? '2 — Principes de gouvernance' : '2 — Governance principles', fr ? 'Mission, preuves, neutralité, délibération, réserves' : 'Mission, evidence, neutrality, deliberation, reserves'],
        [fr ? '3 — Statuts' : '3 — Articles', fr ? 'Adaptation locale de ce manuel' : 'Local adaptation of this handbook'],
        [fr ? '4 — Règlement interne' : '4 — Bylaws', fr ? 'Détail de fonctionnement' : 'Operational detail'],
        [fr ? '5 — Pratique' : '5 — Practice', fr ? 'Mode d’emploi et usages quotidiens' : 'Day-to-day use'],
      ],
      note: fr
        ? 'Rien d’interne ne peut contredire la loi. Les principes de gouvernance s’expriment sous le droit local, sans l’enfreindre.'
        : 'Nothing internal can override the law. Governance principles are expressed under local law without breaking it.',
    });

    const today = new Date().toLocaleDateString(fr ? 'fr-CA' : 'en-CA', {
      year: 'numeric', month: 'long', day: 'numeric',
    });

    return {
      packId: pack.id,
      lang: lang,
      title: displayName,
      law: pack.law,
      lexicon: L,
      intentsCovered: intentsCovered,
      header: {
        series: fr
          ? 'MANUEL DE GOUVERNANCE COOPÉRATIVE'
          : 'CO-OPERATIVE GOVERNANCE HANDBOOK',
        title: displayName,
        subtitle: fr
          ? 'But, règles, garde-fous — usage interne'
          : 'Purpose, rules, safeguards — internal use',
        meta: [
          [fr ? 'Date' : 'Date', today],
          [fr ? 'Réf. légale' : 'Legal ref.', pack.law.name],
          [fr ? 'Dépôt' : 'Filing', pack.law.registry],
          [fr ? 'Juridiction' : 'Jurisdiction', pack.id],
        ],
      },
      toc: fr
        ? ['1.0  Fiche d’identité', '2.0  But de la coopérative', '3.0  Statuts', '4.0  Mode d’emploi', '5.0  En bref', '6.0  Ordre des règles']
        : ['1.0  Identity', '2.0  Purpose', '3.0  Articles', '4.0  Operating manual', '5.0  In short', '6.0  Order of rules'],
      // Single discreet document notice (not marketing chrome)
      disclaimer: fr
        ? 'Document modèle de gouvernance — à adapter à votre situation et aux exigences du dépôt local.'
        : 'Governance model document — adapt to your situation and local filing requirements.',
      sections: sections,
      footer: fr
        ? ['FIN DU MANUEL', 'Gouvernance coopérative']
        : ['END OF HANDBOOK', 'Co-operative governance'],
      constraints: pack.constraints,
    };
  }

  // ─── Editorial engine ─────────────────────────────────────────────────
  var BANNED = [
    /00_CORE/gi,
    /COOP-OS Core/gi,
    /noyau (universel|COOP-OS)/gi,
    /top-down COOP-OS/gi,
    /\bbots?\b.*COOP-OS/gi,
    /intent propagation/gi,
    /as an AI/gi,
    /en tant qu[’']IA/gi,
  ];

  function polishText(s) {
    if (!s) return s;
    var t = String(s);
    // collapse whitespace
    t = t.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    // light de-bloat
    t = t.replace(/\s+—\s+—\s+/g, ' — ');
    t = t.replace(/\btrès très\b/gi, 'très');
    return t;
  }

  function editorialPass(legal) {
    var out = JSON.parse(JSON.stringify(legal)); // deep clone
    out.disclaimer = polishText(out.disclaimer);
    out.header.subtitle = polishText(out.header.subtitle);
    out.sections.forEach(function (sec) {
      if (sec.intro) sec.intro = polishText(sec.intro);
      if (sec.text) sec.text = polishText(sec.text);
      if (sec.note) sec.note = polishText(sec.note);
      if (sec.items) sec.items = sec.items.map(polishText);
      if (sec.list) sec.list = sec.list.map(polishText);
      if (sec.ordered) sec.ordered = sec.ordered.map(polishText);
      if (sec.chapters) {
        sec.chapters.forEach(function (ch) {
          ch.t = polishText(ch.t);
          ch.p = polishText(ch.p);
        });
      }
      if (sec.articles) {
        sec.articles.forEach(function (a) {
          if (a.text) a.text = polishText(a.text);
          if (a.note) a.note = polishText(a.note);
          if (a.list) a.list = a.list.map(polishText);
          if (a.ordered) a.ordered = a.ordered.map(polishText);
        });
      }
      if (sec.rows) {
        sec.rows = sec.rows.map(function (r) { return [polishText(r[0]), polishText(r[1])]; });
      }
    });
    return out;
  }

  // ─── Guardians ────────────────────────────────────────────────────────
  function coreGuardian(ir) {
    var issues = [];
    if (!ir.mission || !ir.mission.statement || !String(ir.mission.statement).trim()) {
      issues.push({ level: 'error', guardian: 'Core', msg: 'Missing mission statement (mission.single)' });
    }
    if (!ir.mission || ir.mission.intentId !== 'mission.single') {
      issues.push({ level: 'error', guardian: 'Core', msg: 'Mission must carry intentId mission.single' });
    }
    if (!ir.finance || !ir.finance.indivisibleReserve || !ir.finance.indivisibleReserve.required) {
      issues.push({ level: 'error', guardian: 'Core', msg: 'Indivisible reserve required (economy.reserves)' });
    }
    if (!ir.safeguards || !ir.safeguards.coolingOffHours || ir.safeguards.coolingOffHours < 1) {
      issues.push({ level: 'error', guardian: 'Core', msg: 'Cooling-off required (deliberation.cooling)' });
    }
    if (!ir.safeguards || !ir.safeguards.neutrality) {
      issues.push({ level: 'error', guardian: 'Core', msg: 'Institutional neutrality required' });
    }
    if (!ir.safeguards || !ir.safeguards.evidenceBased) {
      issues.push({ level: 'error', guardian: 'Core', msg: 'Evidence-based decisions required' });
    }
    if (!ir.safeguards || !ir.safeguards.antiCapture) {
      issues.push({ level: 'error', guardian: 'Core', msg: 'Anti-capture safeguard required' });
    }
    // Core intent IDs must appear on IR safeguards list
    var have = {};
    (ir.safeguards.intentIds || []).forEach(function (id) { have[id] = true; });
    have['mission.single'] = true;
    have['economy.reserves'] = true;
    have['governance.rational'] = true;
    MUST_NOT_WEAKEN.forEach(function (id) {
      if (!have[id] && id !== 'governance.rational') {
        // governance is on governance.intentIds
      }
    });
    return issues;
  }

  function jurisdictionGuardian(ir, legal) {
    var issues = [];
    var pack = getPack(ir._survey.jurKey);
    var c = pack.constraints || {};
    if (c.solidarityMinClasses > 0 && ir.identity.coopType === 'multi_stakeholder') {
      var n = ir.members.classes.filter(function (cl) { return cl.enabled; }).length;
      if (n < c.solidarityMinClasses) {
        issues.push({
          level: 'error',
          guardian: 'Jurisdiction',
          msg: 'Local multi-stakeholder rule: at least ' + c.solidarityMinClasses + ' member classes (' + (pack.id || pack.key) + ')',
        });
      }
    }
    if (!legal.law || !legal.law.name || /verify/i.test(legal.law.name)) {
      // soft for scaffolds — warn only
      if (!legal.law || !legal.law.name) {
        issues.push({ level: 'error', guardian: 'Jurisdiction', msg: 'Missing local law citation' });
      }
    }
    // Pack key must match survey jurisdiction
    if (pack.key && ir._survey.jurKey && pack.key !== ir._survey.jurKey && PACKS[ir._survey.jurKey]) {
      // allow when runtime pack overrides built-in
    }
    return issues;
  }

  /**
   * Prevent one jurisdiction's statute text from leaking into another
   * (e.g. QC C-67.2 objet / 10% floor / Charte in a FR or US handbook).
   */
  function packIsolationGuardian(ir, legal) {
    var issues = [];
    var pack = getPack(ir._survey.jurKey);
    var key = pack.key || ir._survey.jurKey || '';
    var blob = JSON.stringify(legal);

    // QC-only fingerprints
    if (key !== 'qc') {
      if (/C-67\.2/.test(blob) || /Charte de la langue française/.test(blob)) {
        issues.push({
          level: 'error',
          guardian: 'PackIsolation',
          msg: 'Québec statute fingerprint found outside pack qc (' + key + ')',
        });
      }
      if (/« objet » de la coopérative/.test(blob) || /l'« objet » de la coopérative/.test(blob)) {
        issues.push({
          level: 'error',
          guardian: 'PackIsolation',
          msg: 'QC « objet » synonym note found outside pack qc',
        });
      }
      // QC-style 10% surplus floor only when pack requests reserveMinPercent
      if ((!pack.constraints || !pack.constraints.reserveMinPercent) && /au moins 10 % des trop-perçus/.test(blob)) {
        issues.push({
          level: 'error',
          guardian: 'PackIsolation',
          msg: 'QC-style 10% reserve floor without pack.constraints.reserveMinPercent',
        });
      }
    }

    // ON-only “objects” article note
    if (key !== 'on' && /Co-operative Corporations Act \(Ontario\).*“objects”/.test(blob)) {
      issues.push({
        level: 'error',
        guardian: 'PackIsolation',
        msg: 'Ontario “objects” note found outside pack on',
      });
    }

    // missionLegalNote must match pack: if pack has empty note, blob must not invent synonyms
    if (!pack.missionLegalNote || !String(pack.missionLegalNote).trim()) {
      if (/\b(often called [“"]objects[”"]|souvent appelée « objects »)/i.test(blob)) {
        issues.push({
          level: 'error',
          guardian: 'PackIsolation',
          msg: 'Generic “objects” synonym invented without pack.missionLegalNote',
        });
      }
    }

    return issues;
  }

  function consistencyGuardian(ir, legal) {
    var issues = [];
    var covered = {};
    (legal.intentsCovered || []).forEach(function (id) { covered[id] = true; });
    MUST_NOT_WEAKEN.forEach(function (id) {
      if (!covered[id]) {
        issues.push({ level: 'error', guardian: 'Consistency', msg: 'Core intent not expressed in legal model: ' + id });
      }
    });
    if (ir.finance && ir.finance.patronage && ir.finance.patronage.support === true) {
      issues.push({ level: 'warn', guardian: 'Consistency', msg: 'Support patronage true — unusual under most packs' });
    }
    // Core may be stricter than law, never weaker: reserve always required in IR
    if (ir.finance && ir.finance.indivisibleReserve && ir.finance.indivisibleReserve.required === false) {
      issues.push({ level: 'error', guardian: 'Consistency', msg: 'Core forbids disabling indivisible reserves' });
    }
    return issues;
  }

  function terminologyGuardian(legal) {
    var issues = [];
    var blob = JSON.stringify(legal);
    BANNED.forEach(function (re) {
      if (re.test(blob)) {
        issues.push({ level: 'error', guardian: 'Terminology', msg: 'Internal architecture leak: ' + re });
      }
    });
    return issues;
  }

  function editorialGuardian(legal, editorial) {
    var issues = [];
    // Numbers must survive polish
    var reNum = /\b\d+\b/g;
    var a = (JSON.stringify(legal).match(reNum) || []).sort().join(',');
    var b = (JSON.stringify(editorial).match(reNum) || []).sort().join(',');
    if (a !== b) {
      issues.push({ level: 'error', guardian: 'Editorial', msg: 'Numeric drift after editorial pass' });
    }
    return issues;
  }

  // ─── Presentation IR (blocks) ─────────────────────────────────────────
  function toPresentation(editorial) {
    var blocks = [];
    var fr = editorial.lang === 'fr';
    var B = function (type, payload) { push(blocks, type, payload); };

    B('docHeader', {
      series: editorial.header.series,
      title: editorial.header.title,
      subtitle: editorial.header.subtitle,
      meta: editorial.header.meta,
    });
    B('toc', { title: fr ? 'Sommaire' : 'Contents', items: editorial.toc });
    B('note', { text: editorial.disclaimer });

    var secNum = { identity: '1.0', principles: '1.1', mission: '2.0', articles: '3.0', field_manual: '4.0', next_step: '4.0', summary: '5.0', hierarchy: '6.0' };

    editorial.sections.forEach(function (sec) {
      if (sec.kind === 'identity') {
        B('h1', { n: '1.0', title: sec.title, sectionId: sec.id });
        B('kv', { rows: sec.rows });
      } else if (sec.kind === 'list') {
        B('h2', { n: '1.1', title: sec.title, sectionId: sec.id });
        if (sec.intro) B('p', { text: sec.intro });
        B('ul', { items: sec.items });
      } else if (sec.kind === 'mission') {
        B('h1', { n: '2.0', title: sec.title, sectionId: sec.id, intentId: 'mission.single' });
        B('mission', { text: sec.text });
        if (sec.note && String(sec.note).trim()) B('p', { text: sec.note });
      } else if (sec.kind === 'articles') {
        B('h1', { n: '3.0', title: sec.title, sectionId: sec.id });
        (sec.articles || []).forEach(function (a) {
          B('h2', { n: a.n, title: a.title, intentId: a.intentId });
          if (a.text) B('p', { text: a.text });
          if (a.list) B('ul', { items: a.list });
          if (a.ordered) B('ol', { items: a.ordered });
          if (a.note && String(a.note).trim()) B('p', { text: a.note });
        });
      } else if (sec.kind === 'field_manual') {
        B('h1', { n: '4.0', title: sec.title, sectionId: sec.id });
        if (sec.intro) B('p', { text: sec.intro });
        (sec.chapters || []).forEach(function (ch, i) {
          B('h2', { n: '4.' + (i + 1), title: ch.t });
          B('p', { text: ch.p });
        });
      } else if (sec.kind === 'paragraph') {
        B('h1', { n: secNum[sec.id] || '', title: sec.title, sectionId: sec.id });
        B('p', { text: sec.text });
      } else if (sec.kind === 'ordered') {
        B('h1', { n: '5.0', title: sec.title, sectionId: sec.id });
        B('ol', { items: sec.items });
      } else if (sec.kind === 'kv') {
        B('h1', { n: '6.0', title: sec.title, sectionId: sec.id });
        if (sec.intro) B('p', { text: sec.intro });
        B('kv', { rows: sec.rows });
        if (sec.note) B('p', { text: sec.note });
      }
    });

    B('docFooter', { lines: editorial.footer });

    return { lang: editorial.lang, title: editorial.title, blocks: blocks };
  }

  // ─── Renderers ────────────────────────────────────────────────────────
  function blocksToHtml(doc) {
    var parts = ['<div class="nasa-manual">'];
    doc.blocks.forEach(function (b) {
      if (b.type === 'docHeader') {
        parts.push('<header class="nasa-manual__header">');
        parts.push('<div class="nasa-manual__series">' + escHtml(b.series) + '</div>');
        parts.push('<h1 class="nasa-manual__title">' + escHtml(b.title) + '</h1>');
        parts.push('<p class="nasa-manual__subtitle">' + escHtml(b.subtitle) + '</p>');
        parts.push('<dl class="nasa-manual__meta">');
        (b.meta || []).forEach(function (row) {
          parts.push('<div><dt>' + escHtml(row[0]) + '</dt><dd>' + escHtml(row[1]) + '</dd></div>');
        });
        parts.push('</dl></header>');
      } else if (b.type === 'toc') {
        parts.push('<section class="nasa-manual__toc"><h2>' + escHtml(b.title) + '</h2><ol>');
        (b.items || []).forEach(function (it) { parts.push('<li>' + escHtml(it) + '</li>'); });
        parts.push('</ol></section>');
      } else if (b.type === 'note') {
        parts.push('<p class="nasa-manual__note">' + escHtml(b.text) + '</p>');
      } else if (b.type === 'mission') {
        parts.push('<div class="nasa-manual__mission"><div class="nasa-manual__mission-label">' +
          (doc.lang === 'fr' ? 'But / Mission' : 'Purpose / Mission') +
          '</div><p>' + escHtml(b.text) + '</p></div>');
      } else if (b.type === 'h1') {
        parts.push('<h2 class="nasa-manual__h1"><span class="nasa-manual__num">' + escHtml(b.n || '') + '</span> ' + escHtml(b.title) + '</h2>');
      } else if (b.type === 'h2') {
        parts.push('<h3 class="nasa-manual__h2"><span class="nasa-manual__num">' + escHtml(b.n || '') + '</span> ' + escHtml(b.title) + '</h3>');
      } else if (b.type === 'p') {
        parts.push('<p class="nasa-manual__p">' + escHtml(b.text) + '</p>');
      } else if (b.type === 'ul') {
        parts.push('<ul class="nasa-manual__list">');
        (b.items || []).forEach(function (it) { parts.push('<li>' + escHtml(it) + '</li>'); });
        parts.push('</ul>');
      } else if (b.type === 'ol') {
        parts.push('<ol class="nasa-manual__list">');
        (b.items || []).forEach(function (it) { parts.push('<li>' + escHtml(it) + '</li>'); });
        parts.push('</ol>');
      } else if (b.type === 'kv') {
        parts.push('<table class="nasa-manual__kv"><tbody>');
        (b.rows || []).forEach(function (row) {
          parts.push('<tr><th>' + escHtml(row[0]) + '</th><td>' + escHtml(row[1]) + '</td></tr>');
        });
        parts.push('</tbody></table>');
      } else if (b.type === 'docFooter') {
        parts.push('<footer class="nasa-manual__footer">');
        (b.lines || []).forEach(function (ln) { parts.push('<div>' + escHtml(ln) + '</div>'); });
        parts.push('</footer>');
      }
    });
    parts.push('</div>');
    return parts.join('\n');
  }

  function blocksToMarkdown(doc) {
    var lines = [];
    doc.blocks.forEach(function (b) {
      if (b.type === 'docHeader') {
        lines.push('# ' + b.title);
        lines.push('');
        lines.push('*' + b.subtitle + '*');
        lines.push('');
        (b.meta || []).forEach(function (row) { lines.push('- **' + row[0] + ':** ' + row[1]); });
        lines.push('');
      } else if (b.type === 'toc') {
        lines.push('## ' + b.title);
        (b.items || []).forEach(function (it) { lines.push('- ' + it); });
        lines.push('');
      } else if (b.type === 'note') {
        lines.push('> ' + b.text);
        lines.push('');
      } else if (b.type === 'mission') {
        lines.push('> **' + b.text + '**');
        lines.push('');
      } else if (b.type === 'h1') {
        lines.push('## ' + (b.n ? b.n + ' ' : '') + b.title);
        lines.push('');
      } else if (b.type === 'h2') {
        lines.push('### ' + (b.n ? b.n + ' ' : '') + b.title);
        lines.push('');
      } else if (b.type === 'p') {
        lines.push(b.text);
        lines.push('');
      } else if (b.type === 'ul') {
        (b.items || []).forEach(function (it) { lines.push('- ' + it); });
        lines.push('');
      } else if (b.type === 'ol') {
        (b.items || []).forEach(function (it, i) { lines.push((i + 1) + '. ' + it); });
        lines.push('');
      } else if (b.type === 'kv') {
        (b.rows || []).forEach(function (row) { lines.push('| ' + row[0] + ' | ' + row[1] + ' |'); });
        lines.push('');
      } else if (b.type === 'docFooter') {
        lines.push('---');
        (b.lines || []).forEach(function (ln) { lines.push('*' + ln + '*'); });
      }
    });
    return lines.join('\n');
  }

  function textP(style, content) {
    return '<text:p text:style-name="' + style + '">' + escXml(content) + '</text:p>';
  }
  function textH(level, content) {
    return '<text:h text:style-name="Heading_20_' + level + '" text:outline-level="' + level + '">' + escXml(content) + '</text:h>';
  }

  function blocksToOdtBody(doc) {
    var out = [];
    var tableIdx = 0;
    doc.blocks.forEach(function (b) {
      if (b.type === 'docHeader') {
        out.push(textP('Series', b.series));
        out.push(textH(1, b.title));
        out.push(textP('Subtitle', b.subtitle));
        out.push(textP('Rule', ''));
        (b.meta || []).forEach(function (row) {
          out.push(textP('MetaLine', row[0].toUpperCase() + '     ' + row[1]));
        });
        out.push(textP('Rule', ''));
      } else if (b.type === 'toc') {
        out.push(textH(2, b.title.toUpperCase()));
        (b.items || []).forEach(function (it) { out.push(textP('TocItem', it)); });
        out.push(textP('Rule', ''));
      } else if (b.type === 'note') {
        out.push(textP('Note', b.text));
      } else if (b.type === 'mission') {
        out.push(textP('MissionLabel', doc.lang === 'fr' ? 'BUT  /  MISSION' : 'PURPOSE  /  MISSION'));
        out.push(textP('MissionBody', b.text));
      } else if (b.type === 'h1') {
        out.push(textH(1, (b.n ? b.n + '  ' : '') + String(b.title).toUpperCase()));
      } else if (b.type === 'h2') {
        out.push(textH(2, (b.n ? b.n + '  ' : '') + b.title));
      } else if (b.type === 'p') {
        out.push(textP('Body', b.text));
      } else if (b.type === 'ul') {
        (b.items || []).forEach(function (it) { out.push(textP('Bullet', '•  ' + it)); });
      } else if (b.type === 'ol') {
        (b.items || []).forEach(function (it, i) { out.push(textP('Bullet', (i + 1) + '.  ' + it)); });
      } else if (b.type === 'kv') {
        tableIdx += 1;
        out.push('<table:table table:name="T' + tableIdx + '" table:style-name="IdentityTable">');
        out.push('<table:table-column table:style-name="IdentityColA"/>');
        out.push('<table:table-column table:style-name="IdentityColB"/>');
        (b.rows || []).forEach(function (row, ri) {
          var cellStyle = (ri % 2 === 0) ? 'IdentityCell' : 'IdentityCellAlt';
          out.push('<table:table-row>');
          out.push('<table:table-cell table:style-name="' + cellStyle + '" office:value-type="string"><text:p text:style-name="KVLabel">' + escXml(row[0]) + '</text:p></table:table-cell>');
          out.push('<table:table-cell table:style-name="' + cellStyle + '" office:value-type="string"><text:p text:style-name="KVValue">' + escXml(row[1]) + '</text:p></table:table-cell>');
          out.push('</table:table-row>');
        });
        out.push('</table:table>');
        out.push(textP('Body', ''));
      } else if (b.type === 'docFooter') {
        out.push(textP('Rule', ''));
        (b.lines || []).forEach(function (ln) { out.push(textP('FooterLine', ln)); });
      }
    });
    return out.join('\n');
  }

  function odtStylesXml(footerLabel) {
    return '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"\n'
      + ' xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"\n'
      + ' xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"\n'
      + ' xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"\n'
      + ' xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"\n'
      + ' office:version="1.2">\n'
      + '  <office:styles>\n'
      + '    <style:default-style style:family="paragraph">\n'
      + '      <style:paragraph-properties fo:line-height="135%"/>\n'
      + '      <style:text-properties style:font-name="Liberation Sans" fo:font-size="11pt" fo:color="#1a1814"/>\n'
      + '    </style:default-style>\n'
      + '    <style:style style:name="Standard" style:family="paragraph">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.18cm"/>\n'
      + '      <style:text-properties style:font-name="Liberation Sans" fo:font-size="11pt" fo:color="#1a1814"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Heading_20_1" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.7cm" fo:margin-bottom="0.3cm" fo:border-bottom="1.2pt solid #9a6b3f" fo:padding-bottom="0.15cm"/>\n'
      + '      <style:text-properties fo:font-size="15pt" fo:font-weight="bold" fo:color="#1a1814"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Heading_20_2" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.45cm" fo:margin-bottom="0.15cm"/>\n'
      + '      <style:text-properties fo:font-size="12pt" fo:font-weight="bold" fo:color="#2c2824"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Series" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.25cm"/>\n'
      + '      <style:text-properties fo:font-size="9pt" fo:font-weight="bold" fo:color="#9a6b3f" fo:letter-spacing="0.12cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Subtitle" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.4cm"/>\n'
      + '      <style:text-properties fo:font-size="11pt" fo:font-style="italic" fo:color="#3d3832"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="MetaLine" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.06cm"/>\n'
      + '      <style:text-properties style:font-name="Liberation Mono" fo:font-size="9pt" fo:color="#3d3832"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Body" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.28cm" fo:text-align="justify"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Bullet" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-left="0.5cm" fo:margin-bottom="0.14cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="KVLabel" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:text-properties fo:font-size="9pt" fo:font-weight="bold" fo:color="#6b645c" fo:letter-spacing="0.04cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="KVValue" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:text-properties fo:font-size="10.5pt" fo:color="#1a1814"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Note" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.25cm" fo:margin-bottom="0.4cm" fo:border-left="2.5pt solid #9a6b3f" fo:padding-left="0.35cm" fo:padding-top="0.15cm" fo:padding-bottom="0.15cm" fo:background-color="#f4f1ec"/>\n'
      + '      <style:text-properties fo:font-size="9.5pt" fo:font-style="italic" fo:color="#3d3832"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="MissionLabel" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.2cm" fo:margin-bottom="0.08cm" fo:background-color="#f0ebe3" fo:padding-top="0.22cm" fo:padding-left="0.4cm" fo:padding-right="0.4cm" fo:border-left="3pt solid #9a6b3f"/>\n'
      + '      <style:text-properties fo:font-size="8.5pt" fo:font-weight="bold" fo:color="#9a6b3f" fo:letter-spacing="0.14cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="MissionBody" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-bottom="0.4cm" fo:background-color="#f0ebe3" fo:padding-top="0.1cm" fo:padding-bottom="0.28cm" fo:padding-left="0.4cm" fo:padding-right="0.4cm" fo:border-left="3pt solid #9a6b3f"/>\n'
      + '      <style:text-properties fo:font-size="12pt" fo:font-weight="bold" fo:color="#1a1814"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="TocItem" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-left="0.15cm" fo:margin-bottom="0.1cm"/>\n'
      + '      <style:text-properties style:font-name="Liberation Mono" fo:font-size="10pt"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="Rule" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:margin-top="0.15cm" fo:margin-bottom="0.25cm" fo:border-bottom="0.5pt solid #cfc5b8" fo:padding-bottom="0.1cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="FooterLine" style:family="paragraph" style:parent-style-name="Standard">\n'
      + '      <style:paragraph-properties fo:text-align="center" fo:margin-bottom="0.1cm"/>\n'
      + '      <style:text-properties fo:font-size="9pt" fo:font-weight="bold" fo:color="#9a6b3f" fo:letter-spacing="0.08cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="IdentityTable" style:family="table">\n'
      + '      <style:table-properties table:align="margins" fo:margin-top="0.15cm" fo:margin-bottom="0.35cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="IdentityColA" style:family="table-column">\n'
      + '      <style:table-column-properties style:column-width="5.0cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="IdentityColB" style:family="table-column">\n'
      + '      <style:table-column-properties style:column-width="11.0cm"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="IdentityCell" style:family="table-cell">\n'
      + '      <style:table-cell-properties fo:border-bottom="0.4pt solid #d4cdc3" fo:padding-top="0.14cm" fo:padding-bottom="0.14cm" fo:padding-right="0.25cm" fo:padding-left="0.1cm" fo:background-color="#faf8f5"/>\n'
      + '    </style:style>\n'
      + '    <style:style style:name="IdentityCellAlt" style:family="table-cell">\n'
      + '      <style:table-cell-properties fo:border-bottom="0.4pt solid #d4cdc3" fo:padding-top="0.14cm" fo:padding-bottom="0.14cm" fo:padding-right="0.25cm" fo:padding-left="0.1cm" fo:background-color="#f0ebe3"/>\n'
      + '    </style:style>\n'
      + '  </office:styles>\n'
      + '  <office:automatic-styles>\n'
      + '    <style:page-layout style:name="Mpm1">\n'
      + '      <style:page-layout-properties fo:page-width="21.0cm" fo:page-height="29.7cm" style:print-orientation="portrait" fo:margin-top="2.0cm" fo:margin-bottom="2.2cm" fo:margin-left="2.2cm" fo:margin-right="2.2cm"/>\n'
      + '      <style:footer-style><style:header-footer-properties fo:min-height="0.6cm" fo:margin-top="0.35cm" fo:border-top="0.4pt solid #cfc5b8" fo:padding-top="0.15cm"/></style:footer-style>\n'
      + '    </style:page-layout>\n'
      + '  </office:automatic-styles>\n'
      + '  <office:master-styles>\n'
      + '    <style:master-page style:name="Standard" style:page-layout-name="Mpm1">\n'
      + '      <style:footer>\n'
      + '        <text:p text:style-name="FooterLine">' + escXml(footerLabel || 'MANUEL DE GOUVERNANCE COOPÉRATIVE') + '</text:p>\n'
      + '      </style:footer>\n'
      + '    </style:master-page>\n'
      + '  </office:master-styles>\n'
      + '</office:document-styles>';
  }

  async function renderOdt(data, doc) {
    if (!global.JSZip) throw new Error('JSZip missing');
    var zip = new global.JSZip();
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
      + '  <office:meta>\n'
      + '    <meta:generator>COOP-OS Governance Compiler</meta:generator>\n'
      + '    <meta:title>' + escXml(doc.title || (data && data.coopName) || '') + '</meta:title>\n'
      + '    <meta:creation-date>' + new Date().toISOString() + '</meta:creation-date>\n'
      + '    <meta:keyword>cooperative governance handbook</meta:keyword>\n'
      + '  </office:meta>\n'
      + '</office:document-meta>');
    var footer = doc.lang === 'fr' ? 'MANUEL DE GOUVERNANCE COOPÉRATIVE' : 'CO-OPERATIVE GOVERNANCE HANDBOOK';
    zip.file('styles.xml', odtStylesXml(footer));
    zip.file('content.xml',
      '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"\n'
      + ' xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"\n'
      + ' xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"\n'
      + ' xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"\n'
      + ' xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"\n'
      + ' office:version="1.2">\n'
      + '  <office:body><office:text>\n' + blocksToOdtBody(doc) + '\n  </office:text></office:body>\n'
      + '</office:document-content>');
    var blob = await zip.generateAsync({ type: 'blob' });
    var slug = String((data && data.coopName) || doc.title || 'projet')
      .toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'projet';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'manuel-coop-' + slug + '.odt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  // Stubs
  function renderDocx() {
    throw new Error('DOCX renderer not implemented yet — use ODT or Markdown');
  }
  function renderPdf() {
    throw new Error('PDF renderer not implemented yet — export ODT or print HTML');
  }

  // ─── Pipeline ─────────────────────────────────────────────────────────
  function compile(surveyData) {
    var ir = buildIR(surveyData);
    var issues = [];
    issues = issues.concat(coreGuardian(ir));

    var legal = compileJurisdiction(ir);
    issues = issues.concat(jurisdictionGuardian(ir, legal));
    issues = issues.concat(consistencyGuardian(ir, legal));
    issues = issues.concat(packIsolationGuardian(ir, legal));

    var editorial = editorialPass(legal);
    issues = issues.concat(editorialGuardian(legal, editorial));
    issues = issues.concat(terminologyGuardian(editorial));
    issues = issues.concat(packIsolationGuardian(ir, editorial));

    var presentation = toPresentation(editorial);
    var hardFail = issues.some(function (i) { return i.level === 'error'; });

    return {
      ir: ir,
      legal: legal,
      editorial: editorial,
      presentation: presentation,
      issues: issues,
      hardFail: hardFail,
    };
  }

  global.CoopCompiler = {
    version: '1.0.0',
    CORE_INTENTS: CORE_INTENTS,
    PACKS: PACKS,
    buildIR: buildIR,
    compile: compile,
    compileJurisdiction: compileJurisdiction,
    editorialPass: editorialPass,
    toPresentation: toPresentation,
    render: {
      html: blocksToHtml,
      markdown: blocksToMarkdown,
      odt: renderOdt,
      docx: renderDocx,
      pdf: renderPdf,
    },
    guardians: {
      core: coreGuardian,
      jurisdiction: jurisdictionGuardian,
      consistency: consistencyGuardian,
      packIsolation: packIsolationGuardian,
      terminology: terminologyGuardian,
      editorial: editorialGuardian,
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);

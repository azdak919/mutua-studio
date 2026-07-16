/**
 * Mutua Governance Engine — jurisdiction-neutral.
 * Deterministic contradiction detection + resilience scenarios.
 * Not legal advice; not a substitute for local packs.
 */
(function (global) {
  'use strict';

  var SCENARIOS = [
    { id: 'chair_resigns', title: 'La présidence démissionne subitement.' },
    { id: 'board_majority_vacant', title: 'Plus de la moitié du conseil devient vacante.' },
    { id: 'no_candidates', title: 'Personne ne se présente à un poste.' },
    { id: 'quorum_repeated_failure', title: 'Le quorum n’est pas atteint à plusieurs reprises.' },
    { id: 'chair_refuses_convocation', title: 'La présidence refuse de convoquer une assemblée.' },
    { id: 'director_conflict', title: 'Un administrateur possède un conflit d’intérêts.' },
    { id: 'board_amends_fundamental', title: 'Le conseil veut modifier une règle fondamentale sans consulter les membres.' },
    { id: 'urgent_decision', title: 'Une décision urgente doit être prise.' },
    { id: 'urgent_not_ratified', title: 'Une mesure urgente n’est pas ratifiée.' },
    { id: 'loss_of_confidence', title: 'Un membre du conseil perd la confiance des membres.' },
    { id: 'member_sanction', title: 'Un membre fait l’objet d’une sanction.' },
    { id: 'sanction_appeal', title: 'La personne sanctionnée conteste la décision.' },
    { id: 'funder_mission_change', title: 'Un financeur exige une modification de mission.' },
    { id: 'temporary_majority_mission', title: 'Une majorité temporaire veut modifier les objectifs fondamentaux.' },
    { id: 'inactivity', title: 'L’organisation devient inactive.' },
    { id: 'dissolution', title: 'L’organisation doit être dissoute.' },
    { id: 'internal_docs_conflict', title: 'Deux documents internes se contredisent.' },
    { id: 'policy_vs_charter', title: 'Une politique contredit la charte.' },
    { id: 'delegation_vs_reserved', title: 'Une délégation générale empiète sur une compétence réservée.' },
    { id: 'archives_inaccessible', title: 'Les archives ou comptes ne sont plus accessibles.' },
  ];

  function powers(model) {
    return (model && model.powers) || [];
  }
  function findPower(model, id) {
    return powers(model).find(function (p) { return p.id === id; });
  }
  function reservedPowers(model) {
    return powers(model).filter(function (p) { return p.reserved; });
  }
  function body(model, canonical) {
    return ((model && model.bodies) || []).find(function (b) {
      return b.canonical_id === canonical || b.id === canonical;
    });
  }
  function meetingFor(model, bodyCanon) {
    var b = body(model, bodyCanon);
    if (!b) return null;
    return ((model && model.meetingRules) || []).find(function (m) {
      return m.bodyId === b.id || m.bodyId === bodyCanon;
    });
  }

  /**
   * Deterministic contradictions — structural, not phrase search.
   */
  function detectContradictions(model) {
    var issues = [];
    if (!model) {
      return [{ code: 'NO_MODEL', severity: 'error', message: 'Modèle de gouvernance absent.', relatedIds: [] }];
    }

    // 1) General delegation vs reserved powers
    ((model.delegationRules) || []).forEach(function (d) {
      if (d.scope === 'general') {
        var reserved = reservedPowers(model).filter(function (p) {
          return !(d.excludedPowerIds || []).includes(p.id);
        });
        if (reserved.length) {
          issues.push({
            code: 'DELEGATION_VS_RESERVED',
            severity: 'error',
            message: 'Délégation générale sans exclusion de compétences réservées (' + reserved.map(function (p) { return p.id; }).join(', ') + ').',
            relatedIds: [d.id].concat(reserved.map(function (p) { return p.id; })),
          });
        }
      }
    });

    // 2) Ordinary quorum < protected quorum
    ((model.meetingRules) || []).forEach(function (m) {
      if (m.quorumProtectedFraction != null && m.quorumFraction != null) {
        if (m.quorumFraction > m.quorumProtectedFraction) {
          issues.push({
            code: 'QUORUM_ORDINARY_ABOVE_PROTECTED_INCONSISTENT',
            severity: 'warning',
            message: 'Quorum ordinaire supérieur au quorum protégé — vérifier l’intention.',
            relatedIds: [m.id],
          });
        }
        if (m.quorumProtectedFraction < m.quorumFraction) {
          issues.push({
            code: 'QUORUM_PROTECTED_BELOW_ORDINARY',
            severity: 'error',
            message: 'Quorum pour décision protégée inférieur au quorum ordinaire.',
            relatedIds: [m.id],
          });
        }
      }
    });

    // 3) Emergency without ratification
    var em = model.emergency || {};
    if (em.enabled && em.requiresRatification === false) {
      issues.push({
        code: 'EMERGENCY_NO_RATIFICATION',
        severity: 'error',
        message: 'Pouvoir d’urgence sans ratification.',
        relatedIds: ['emergency'],
      });
    }
    if (em.enabled && em.requiresRatification && !em.ratificationBody) {
      issues.push({
        code: 'EMERGENCY_RATIFICATION_BODY_MISSING',
        severity: 'error',
        message: 'Urgence avec ratification mais organe de ratification non défini.',
        relatedIds: ['emergency'],
      });
    }

    // 4) Removal without notice / hearing
    var rem = (model.dueProcess && model.dueProcess.removal) || {};
    if (rem.ownerBody) {
      if (rem.noticeRequired === false || rem.rightToBeHeard === false) {
        issues.push({
          code: 'REMOVAL_WITHOUT_DUE_PROCESS',
          severity: 'error',
          message: 'Destitution sans avis ou sans droit d’être entendu.',
          relatedIds: ['removal'],
        });
      }
    }

    // 5) Sanction without appeal
    var disc = (model.dueProcess && model.dueProcess.disciplinary) || {};
    if (disc.writtenNotice && disc.appealDefined === false) {
      issues.push({
        code: 'SANCTION_NO_APPEAL',
        severity: 'error',
        message: 'Sanction prévue sans mécanisme d’appel défini.',
        relatedIds: ['disciplinary'],
      });
    }

    // 6) Board may amend rules that limit itself
    ((model.amendmentRules) || []).forEach(function (a) {
      if (a.boardMaySelfLimit === true) {
        issues.push({
          code: 'BOARD_SELF_LIMIT_AMENDMENT',
          severity: 'error',
          message: 'Le conseil peut modifier la règle qui limite son propre pouvoir.',
          relatedIds: [a.id],
        });
      }
    });

    // 7) Term vs staggered cycle inconsistency
    var cont = model.continuity || {};
    if (cont.staggeredElections && cont.termYears && cont.termYears < 2) {
      issues.push({
        code: 'STAGGER_TERM_TOO_SHORT',
        severity: 'warning',
        message: 'Élections alternées avec mandat trop court pour un vrai décalage.',
        relatedIds: ['continuity'],
      });
    }

    // 8) Independent role sitting on supervised body
    ((model.roles) || []).forEach(function (r) {
      if (r.sitsOnSupervisedBody === true) {
        issues.push({
          code: 'INDEPENDENT_ROLE_ON_SUPERVISED_BODY',
          severity: 'error',
          message: 'Rôle déclaré indépendant mais siégeant dans l’organe surveillé (' + r.canonical_id + ').',
          relatedIds: [r.id || r.canonical_id],
        });
      }
    });

    // 9) Non-voting member counted in quorum
    ((model.memberClasses) || []).forEach(function (mc) {
      if (mc.voting === false && mc.countsInQuorum === true) {
        issues.push({
          code: 'NON_VOTING_IN_QUORUM',
          severity: 'error',
          message: 'Membre non votant compté dans le quorum (' + mc.id + ').',
          relatedIds: [mc.id],
        });
      }
    });

    // 10) Succession without appointment authority
    ((cont.vacancyRules) || []).forEach(function (v) {
      if (v.temporaryReplacement && !v.appointmentAuthority) {
        issues.push({
          code: 'SUCCESSION_NO_AUTHORITY',
          severity: 'error',
          message: 'Succession / remplacement sans autorité de nomination.',
          relatedIds: [v.id],
        });
      }
    });

    // 11) Dissolution without asset destination
    var dis = model.dissolutionRule || {};
    if (dis.defined && dis.assetDestinationDefined === false) {
      issues.push({
        code: 'DISSOLUTION_NO_ASSET_RULE',
        severity: 'error',
        message: 'Dissolution sans règle de destination des actifs.',
        relatedIds: ['dissolution'],
      });
    }

    // 12) Policy at constitutional level
    ((model.policyModules) || []).forEach(function (pm) {
      if (pm.normative_level === 'articles' || pm.normative_level === 'charter') {
        issues.push({
          code: 'POLICY_AT_CONSTITUTIONAL_LEVEL',
          severity: 'error',
          message: 'Politique optionnelle placée au niveau constitutionnel (' + pm.id + ').',
          relatedIds: [pm.id],
        });
      }
    });

    // 13) Creative vocabulary without canonical mapping
    ((model.vocabulary) || []).forEach(function (v) {
      if (v.organization_label && !v.canonical_id) {
        issues.push({
          code: 'VOCAB_WITHOUT_CANONICAL',
          severity: 'error',
          message: 'Appellation organisationnelle sans identifiant canonique.',
          relatedIds: [],
        });
      }
    });
    ((model.roles) || []).forEach(function (r) {
      if (r.organization_label && !r.canonical_id) {
        issues.push({
          code: 'ROLE_LABEL_WITHOUT_CANONICAL',
          severity: 'error',
          message: 'Rôle avec nom local sans canonical_id.',
          relatedIds: [r.id || ''],
        });
      }
    });

    // 14) Hierarchy must list applicable law first
    var hier = model.documentHierarchy || [];
    if (hier.length) {
      var sorted = hier.slice().sort(function (a, b) { return a.rank - b.rank; });
      if (sorted[0].level !== 'applicable_law') {
        issues.push({
          code: 'HIERARCHY_LAW_NOT_FIRST',
          severity: 'error',
          message: 'La hiérarchie documentaire ne place pas la loi applicable au sommet.',
          relatedIds: [],
        });
      }
    }

    return issues;
  }

  function scenarioResult(id, status, extra) {
    extra = extra || {};
    return Object.assign({
      id: id,
      status: status,
      applicableRuleIds: [],
      powerHolder: '',
      deadline: '',
      ratification: '',
      remainingWeakness: '',
      professionalReviewRecommended: true,
      explanation: '',
    }, extra);
  }

  function runResilience(model) {
    var contradictions = detectContradictions(model);
    var byCode = {};
    contradictions.forEach(function (c) { byCode[c.code] = c; });
    var cont = (model && model.continuity) || {};
    var vac = cont.vacancyRules || [];
    var disc = (model && model.dueProcess && model.dueProcess.disciplinary) || {};
    var coi = (model && model.dueProcess && model.dueProcess.conflictOfInterest) || {};
    var rem = (model && model.dueProcess && model.dueProcess.removal) || {};
    var em = (model && model.emergency) || {};
    var dis = (model && model.dissolutionRule) || {};
    var ina = (model && model.inactivityRule) || {};
    var missionPower = findPower(model, 'amend.mission') || findPower(model, 'amend.constitution');
    var results = [];

    function hasVacancy(trigger) {
      return vac.some(function (v) { return v.trigger === trigger; });
    }

    // 1 chair resigns
    if (hasVacancy('chair') || (cont.vacancyRules || []).length) {
      var vChair = vac.find(function (v) { return v.trigger === 'chair'; }) || vac[0];
      results.push(scenarioResult('chair_resigns',
        vChair && vChair.appointmentAuthority ? 'COVERED' : 'PARTIALLY_COVERED',
        {
          title: SCENARIOS[0].title,
          powerHolder: (vChair && vChair.appointmentAuthority) || 'non défini',
          explanation: 'Règle de vacance présente; vérifier succession et cooptation.',
          remainingWeakness: vChair && vChair.successionOrder && vChair.successionOrder.length ? '' : 'Ordre de succession incomplet.',
          applicableRuleIds: vChair ? [vChair.id] : [],
        }));
    } else {
      results.push(scenarioResult('chair_resigns', 'NOT_COVERED', {
        title: SCENARIOS[0].title,
        explanation: 'Aucune règle de vacance pour la présidence.',
      }));
    }

    // 2 board majority vacant
    if (hasVacancy('majority_board')) {
      results.push(scenarioResult('board_majority_vacant', 'COVERED', {
        title: SCENARIOS[1].title,
        explanation: 'Règle de vacance majoritaire du conseil définie.',
        powerHolder: vac.find(function (v) { return v.trigger === 'majority_board'; }).appointmentAuthority || '',
      }));
    } else if (vac.length) {
      results.push(scenarioResult('board_majority_vacant', 'PARTIALLY_COVERED', {
        title: SCENARIOS[1].title,
        explanation: 'Vacances simples prévues, pas de cas de majorité du conseil.',
      }));
    } else {
      results.push(scenarioResult('board_majority_vacant', 'NOT_COVERED', { title: SCENARIOS[1].title }));
    }

    // 3 no candidates
    results.push(scenarioResult('no_candidates',
      cont.staggeredElections || vac.length ? 'PARTIALLY_COVERED' : 'NOT_COVERED',
      {
        title: SCENARIOS[2].title,
        explanation: cont.staggeredElections
          ? 'Élections alternées réduisent le risque de renouvellement total; procédure d’absence de candidatures non garantie.'
          : 'Aucune procédure explicite pour absence de candidatures.',
      }));

    // 4 quorum repeated failure
    var mAss = meetingFor(model, 'general_assembly');
    results.push(scenarioResult('quorum_repeated_failure',
      mAss && mAss.quorumFraction != null ? 'PARTIALLY_COVERED' : 'NOT_COVERED',
      {
        title: SCENARIOS[3].title,
        explanation: mAss
          ? 'Quorum défini; procédure de reconvocation / échec répété non toujours modélisée.'
          : 'Pas de règle de quorum d’assemblée.',
      }));

    // 5 chair refuses convocation
    results.push(scenarioResult('chair_refuses_convocation',
      mAss && mAss.alternateConvocationRole ? 'COVERED' : (mAss ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCENARIOS[4].title,
        powerHolder: (mAss && (mAss.alternateConvocationRole || mAss.convocationAuthorityRole)) || '',
        explanation: mAss && mAss.alternateConvocationRole
          ? 'Autorité alternative de convocation définie.'
          : 'Convocation alternative non définie — risque de blocage.',
      }));

    // 6 conflict of interest
    results.push(scenarioResult('director_conflict',
      coi.disclosureRequired && coi.recusalRequired ? 'COVERED'
        : (coi.disclosureRequired || coi.recusalRequired ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCENARIOS[5].title,
        explanation: 'Divulgation / récusation selon le modèle de conflits d’intérêts.',
      }));

    // 7 board amends fundamental without members
    var fundProtected = missionPower && missionPower.reserved && missionPower.ownerBodyCanonical === 'general_assembly';
    var selfLimit = ((model && model.amendmentRules) || []).some(function (a) { return a.boardMaySelfLimit; });
    results.push(scenarioResult('board_amends_fundamental',
      selfLimit ? 'CONTRADICTORY' : (fundProtected ? 'COVERED' : 'NOT_COVERED'),
      {
        title: SCENARIOS[6].title,
        powerHolder: fundProtected ? 'general_assembly' : '',
        explanation: selfLimit
          ? 'Contradiction: le conseil peut s’affranchir de limites.'
          : (fundProtected ? 'Compétence réservée à l’assemblée.' : 'Protection de la mission non modélisée.'),
      }));

    // 8 urgent decision
    results.push(scenarioResult('urgent_decision',
      em.enabled ? (em.holderRoleOrBody ? 'COVERED' : 'PARTIALLY_COVERED') : 'NOT_COVERED',
      {
        title: SCENARIOS[7].title,
        powerHolder: em.holderRoleOrBody || '',
        deadline: em.ratificationDays != null ? String(em.ratificationDays) + ' jours pour ratification' : '',
      }));

    // 9 urgent not ratified
    results.push(scenarioResult('urgent_not_ratified',
      em.enabled && em.requiresRatification && em.lapseIfNotRatified ? 'COVERED'
        : (em.enabled && em.requiresRatification ? 'PARTIALLY_COVERED'
          : (em.enabled && em.requiresRatification === false ? 'CONTRADICTORY' : 'NOT_COVERED')),
      {
        title: SCENARIOS[8].title,
        ratification: em.ratificationBody || '',
        explanation: em.lapseIfNotRatified
          ? 'Mesure urgente caduque si non ratifiée.'
          : 'Sort de la mesure non ratifiée non précisé.',
      }));

    // 10 loss of confidence / removal
    results.push(scenarioResult('loss_of_confidence',
      rem.ownerBody && rem.noticeRequired && rem.rightToBeHeard ? 'COVERED'
        : (rem.ownerBody ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      { title: SCENARIOS[9].title, powerHolder: rem.ownerBody || '' }));

    // 11 sanction
    var discSteps = ['writtenNotice', 'factsDescribed', 'rightToRespond', 'impartialDecider', 'reasonedDecision', 'proportionalSanction'];
    var discOk = discSteps.filter(function (k) { return disc[k]; }).length;
    results.push(scenarioResult('member_sanction',
      discOk >= 5 ? 'COVERED' : (discOk >= 2 ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCENARIOS[10].title,
        explanation: discOk + ' étapes de due process disciplinaires renseignées sur ' + discSteps.length + '.',
      }));

    // 12 appeal
    results.push(scenarioResult('sanction_appeal',
      disc.appealDefined && disc.appealIndependent ? 'COVERED'
        : (disc.appealDefined ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      { title: SCENARIOS[11].title }));

    // 13 funder mission change + 14 temporary majority
    results.push(scenarioResult('funder_mission_change',
      fundProtected ? 'COVERED' : 'NOT_COVERED',
      {
        title: SCENARIOS[12].title,
        explanation: fundProtected
          ? 'Mission protégée; un financeur ne peut pas imposer une modification hors procédure d’assemblée.'
          : 'Protection mission insuffisante face à une pression extérieure.',
      }));
    results.push(scenarioResult('temporary_majority_mission',
      fundProtected && missionPower && missionPower.threshold && missionPower.threshold.type === 'supermajority'
        ? 'COVERED' : (fundProtected ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCENARIOS[13].title,
        explanation: 'Seuil renforcé et réserve à l’assemblée réduisent la capture par majorité temporaire.',
      }));

    // 15 inactivity
    results.push(scenarioResult('inactivity',
      ina.defined ? (ina.revivalProcedure ? 'COVERED' : 'PARTIALLY_COVERED') : 'NOT_COVERED',
      { title: SCENARIOS[14].title }));

    // 16 dissolution
    results.push(scenarioResult('dissolution',
      dis.defined && dis.assetDestinationDefined ? 'COVERED'
        : (dis.defined ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCENARIOS[15].title,
        powerHolder: dis.ownerBody || '',
        remainingWeakness: dis.assetDestinationDefined ? '' : 'Destination des actifs manquante.',
      }));

    // 17 internal docs conflict + 18 policy vs charter
    var hierOk = (model.documentHierarchy || []).length >= 3;
    results.push(scenarioResult('internal_docs_conflict',
      hierOk ? 'PARTIALLY_COVERED' : 'NOT_COVERED',
      {
        title: SCENARIOS[16].title,
        explanation: hierOk
          ? 'Hiérarchie documentaire définie; résolution de conflit dépend du rang.'
          : 'Pas de hiérarchie documentaire.',
      }));
    var badPolicy = ((model.policyModules) || []).some(function (p) {
      return p.normative_level === 'charter' || p.normative_level === 'articles';
    });
    results.push(scenarioResult('policy_vs_charter',
      badPolicy ? 'CONTRADICTORY' : (hierOk ? 'COVERED' : 'NOT_COVERED'),
      {
        title: SCENARIOS[17].title,
        explanation: badPolicy
          ? 'Une politique est placée au niveau charte/statuts.'
          : 'Les politiques doivent céder le pas à la charte si la hiérarchie est respectée.',
      }));

    // 19 delegation vs reserved
    results.push(scenarioResult('delegation_vs_reserved',
      byCode.DELEGATION_VS_RESERVED ? 'CONTRADICTORY'
        : (reservedPowers(model).length ? 'COVERED' : 'PARTIALLY_COVERED'),
      {
        title: SCENARIOS[18].title,
        explanation: byCode.DELEGATION_VS_RESERVED
          ? byCode.DELEGATION_VS_RESERVED.message
          : 'Compétences réservées et délégations à vérifier.',
      }));

    // 20 archives
    results.push(scenarioResult('archives_inaccessible',
      cont.archiveCustodyRole && cont.digitalAccessTransfer ? 'COVERED'
        : (cont.archiveCustodyRole || cont.digitalAccessTransfer || cont.bankingAuthorityTransfer
          ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCENARIOS[19].title,
        powerHolder: cont.archiveCustodyRole || '',
      }));

    // Attach titles for any missing
    var titleById = {};
    SCENARIOS.forEach(function (s) { titleById[s.id] = s.title; });
    results.forEach(function (r) {
      if (!r.title) r.title = titleById[r.id] || r.id;
    });

    var summary = { covered: 0, partial: 0, notCovered: 0, contradictory: 0, unknown: 0 };
    results.forEach(function (r) {
      if (r.status === 'COVERED') summary.covered++;
      else if (r.status === 'PARTIALLY_COVERED') summary.partial++;
      else if (r.status === 'NOT_COVERED') summary.notCovered++;
      else if (r.status === 'CONTRADICTORY') summary.contradictory++;
      else summary.unknown++;
    });

    return {
      schemaVersion: '1.0.0',
      generatedAt: new Date().toISOString(),
      organizationName: (model.identity && (model.identity.displayName || model.identity.legalName)) || '',
      scenarios: results,
      contradictions: contradictions,
      summary: summary,
    };
  }

  function defaultDocumentHierarchy() {
    return [
      { level: 'applicable_law', rank: 1, label: 'Loi applicable', prevailsOverLower: true },
      { level: 'articles', rank: 2, label: 'Acte constitutif / statuts', prevailsOverLower: true },
      { level: 'charter', rank: 3, label: 'Charte / règlement général', prevailsOverLower: true },
      { level: 'bylaw', rank: 4, label: 'Règlements internes', prevailsOverLower: true },
      { level: 'policy', rank: 5, label: 'Politiques', prevailsOverLower: true },
      { level: 'resolution', rank: 6, label: 'Résolutions', prevailsOverLower: true },
      { level: 'procedure', rank: 7, label: 'Procédures opérationnelles', prevailsOverLower: true },
      { level: 'guidance', rank: 8, label: 'Manuel explicatif', prevailsOverLower: true },
    ];
  }

  function recommendLayer(topic) {
    var map = {
      assembly_powers: 'charter',
      expense_reimbursement: 'policy',
      communication_tools: 'procedure',
      environmental_preference: 'policy',
      meeting_steps: 'procedure',
      mission: 'articles',
      reserved_powers: 'charter',
      disciplinary: 'bylaw',
    };
    return map[topic] || 'guidance';
  }

  /**
   * Build internal modular objects (not multi-file entrepreneur delivery).
   * Assemble with MutuaMasterDocument.assembleMasterDocument().
   */
  function buildSeparatedDocuments(model, resilience, packMeta) {
    packMeta = packMeta || {};
    var report = resilience || runResilience(model);
    var roleLines = ((model.roles) || []).map(function (r) {
      return {
        canonical: r.canonical_id,
        legal: r.legal_label || r.canonical_id,
        organization: r.organization_label || r.legal_label || r.canonical_id,
      };
    });
    var powerMatrix = powers(model).map(function (p) {
      return {
        id: p.id,
        owner: p.ownerBodyCanonical,
        reserved: !!p.reserved,
        delegable: !!p.delegable,
        threshold: p.threshold || null,
        level: p.normative_level || 'charter',
      };
    });

    return {
      designSummary: {
        title: 'Résumé de conception',
        identity: model.identity || {},
        mission: model.mission || {},
        memberClasses: model.memberClasses || [],
        bodies: model.bodies || [],
        roles: roleLines,
      },
      articlesDraft: {
        title: 'Projet de statuts (si le pack le permet)',
        note: 'Contenu sous réserve du pack local et de validation professionnelle.',
        mission: model.mission,
        memberClasses: model.memberClasses,
        registeredOffice: model.identity && model.identity.registeredOfficeCity,
      },
      charter: {
        title: 'Charte / règlement général',
        reservedPowers: reservedPowers(model),
        meetingRules: model.meetingRules || [],
        hierarchy: model.documentHierarchy || defaultDocumentHierarchy(),
      },
      internalBylaws: {
        title: 'Règlement intérieur',
        continuity: model.continuity || {},
        dueProcess: model.dueProcess || {},
        emergency: model.emergency || {},
      },
      optionalPolicies: {
        title: 'Politiques optionnelles sélectionnées',
        modules: model.policyModules || [],
      },
      memberHandbook: {
        title: 'Manuel des membres',
        vocabulary: model.vocabulary || roleLines,
        guidance: 'Document explicatif — ne prime pas sur charte ou statuts.',
      },
      powerMatrix: {
        title: 'Matrice des pouvoirs',
        powers: powerMatrix,
      },
      continuityPlan: {
        title: 'Plan de continuité',
        continuity: model.continuity || {},
        inactivity: model.inactivityRule || {},
        dissolution: model.dissolutionRule || {},
      },
      resilienceReport: report,
      contradictions: report.contradictions,
      openQuestions: model.openQuestions || [],
      professionalValidationDossier: {
        title: 'Dossier de validation professionnelle',
        items: [
          'Vérifier la conformité au droit local du pack.',
          'Valider les seuils et quorums avec un professionnel.',
          'Confirmer la destination des actifs en dissolution.',
          'Relire les compétences réservées avant dépôt.',
        ],
        openQuestions: model.openQuestions || [],
      },
      provenance: {
        leafId: packMeta.leafId || model.jurisdictionLeafId || '',
        packVersion: packMeta.packVersion || '',
        packHash: packMeta.contentHash || model.packHash || '',
        grade: packMeta.grade || '',
        specVersion: '1.0.0',
        generatedAt: new Date().toISOString(),
      },
    };
  }

  function powerDistributionView(model) {
    var assembly = [];
    var board = [];
    var other = [];
    powers(model).forEach(function (p) {
      var row = {
        id: p.id,
        reserved: !!p.reserved,
        delegable: !!p.delegable,
        label: p.label || p.id,
      };
      if (p.ownerBodyCanonical === 'general_assembly') assembly.push(row);
      else if (p.ownerBodyCanonical === 'board') board.push(row);
      else other.push(row);
    });
    return { assembly: assembly, board: board, other: other };
  }

  global.MutuaGovernance = {
    version: '1.0.0',
    SCENARIOS: SCENARIOS,
    detectContradictions: detectContradictions,
    runResilience: runResilience,
    defaultDocumentHierarchy: defaultDocumentHierarchy,
    recommendLayer: recommendLayer,
    buildSeparatedDocuments: buildSeparatedDocuments,
    buildGovernanceModules: buildSeparatedDocuments,
    powerDistributionView: powerDistributionView,
  };
})(typeof window !== 'undefined' ? window : globalThis);

if (typeof module !== 'undefined' && module.exports) {
  module.exports = globalThis.MutuaGovernance || (typeof window !== 'undefined' ? window.MutuaGovernance : null);
}

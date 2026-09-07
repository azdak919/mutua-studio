/**
 * Mutua Governance Engine — jurisdiction-neutral.
 * Deterministic contradiction detection + resilience scenarios.
 * Not legal advice; not a substitute for local packs.
 * Strings are bilingual (fr|en) via model.lang / opts.lang.
 */
(function (global) {
  'use strict';

  function resolveLang(model, opts) {
    var raw = (opts && opts.lang)
      || (model && (model.lang || model.documentLanguage || model.uiLang))
      || 'fr';
    raw = String(raw).toLowerCase();
    if (raw.indexOf('en') === 0) return 'en';
    // Spanish packs use EN structural strings for now (assembler may polish further)
    if (raw.indexOf('es') === 0) return 'en';
    return 'fr';
  }

  function T(lang, fr, en) {
    return lang === 'en' ? en : fr;
  }

  function scenarioCatalog(lang) {
    return [
      { id: 'chair_resigns', title: T(lang, 'La présidence démissionne subitement.', 'The chair resigns suddenly.') },
      { id: 'board_majority_vacant', title: T(lang, 'Plus de la moitié du conseil devient vacante.', 'More than half the board seats become vacant.') },
      { id: 'no_candidates', title: T(lang, 'Personne ne se présente à un poste.', 'No one stands for a position.') },
      { id: 'quorum_repeated_failure', title: T(lang, 'Le quorum n’est pas atteint à plusieurs reprises.', 'Quorum is not reached on repeated occasions.') },
      { id: 'chair_refuses_convocation', title: T(lang, 'La présidence refuse de convoquer une assemblée.', 'The chair refuses to call a members’ meeting.') },
      { id: 'director_conflict', title: T(lang, 'Un administrateur possède un conflit d’intérêts.', 'A director has a conflict of interest.') },
      { id: 'board_amends_fundamental', title: T(lang, 'Le conseil veut modifier une règle fondamentale sans consulter les membres.', 'The board wants to change a fundamental rule without consulting members.') },
      { id: 'urgent_decision', title: T(lang, 'Une décision urgente doit être prise.', 'An urgent decision must be taken.') },
      { id: 'urgent_not_ratified', title: T(lang, 'Une mesure urgente n’est pas ratifiée.', 'An emergency measure is not ratified.') },
      { id: 'loss_of_confidence', title: T(lang, 'Un membre du conseil perd la confiance des membres.', 'A board member loses the confidence of the members.') },
      { id: 'member_sanction', title: T(lang, 'Un membre fait l’objet d’une sanction.', 'A member is subject to a sanction.') },
      { id: 'sanction_appeal', title: T(lang, 'La personne sanctionnée conteste la décision.', 'The sanctioned person contests the decision.') },
      { id: 'funder_mission_change', title: T(lang, 'Un financeur exige une modification de mission.', 'A funder requires a mission change.') },
      { id: 'temporary_majority_mission', title: T(lang, 'Une majorité temporaire veut modifier les objectifs fondamentaux.', 'A temporary majority wants to change fundamental objectives.') },
      { id: 'inactivity', title: T(lang, 'L’organisation devient inactive.', 'The organization becomes inactive.') },
      { id: 'dissolution', title: T(lang, 'L’organisation doit être dissoute.', 'The organization must be dissolved.') },
      { id: 'internal_docs_conflict', title: T(lang, 'Deux documents internes se contredisent.', 'Two internal documents contradict each other.') },
      { id: 'policy_vs_charter', title: T(lang, 'Une politique contredit la charte.', 'A policy contradicts the charter.') },
      { id: 'delegation_vs_reserved', title: T(lang, 'Une délégation générale empiète sur une compétence réservée.', 'A general delegation encroaches on a reserved power.') },
      { id: 'archives_inaccessible', title: T(lang, 'Les archives ou comptes ne sont plus accessibles.', 'Archives or accounts are no longer accessible.') },
    ];
  }

  // Back-compat: default FR catalog for callers that read MutuaGovernance.SCENARIOS
  var SCENARIOS = scenarioCatalog('fr');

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
    var lang = resolveLang(model);
    var issues = [];
    if (!model) {
      return [{ code: 'NO_MODEL', severity: 'error', message: T(lang, 'Modèle de gouvernance absent.', 'Governance model missing.'), relatedIds: [] }];
    }

    ((model.delegationRules) || []).forEach(function (d) {
      if (d.scope === 'general') {
        var reserved = reservedPowers(model).filter(function (p) {
          return !(d.excludedPowerIds || []).includes(p.id);
        });
        if (reserved.length) {
          issues.push({
            code: 'DELEGATION_VS_RESERVED',
            severity: 'error',
            message: T(lang,
              'Délégation générale sans exclusion de compétences réservées (' + reserved.map(function (p) { return p.id; }).join(', ') + ').',
              'General delegation without excluding reserved powers (' + reserved.map(function (p) { return p.id; }).join(', ') + ').'),
            relatedIds: [d.id].concat(reserved.map(function (p) { return p.id; })),
          });
        }
      }
    });

    ((model.meetingRules) || []).forEach(function (m) {
      if (m.quorumProtectedFraction != null && m.quorumFraction != null) {
        if (m.quorumFraction > m.quorumProtectedFraction) {
          issues.push({
            code: 'QUORUM_ORDINARY_ABOVE_PROTECTED_INCONSISTENT',
            severity: 'warning',
            message: T(lang, 'Quorum ordinaire supérieur au quorum protégé — vérifier l’intention.', 'Ordinary quorum above protected quorum — check intent.'),
            relatedIds: [m.id],
          });
        }
        if (m.quorumProtectedFraction < m.quorumFraction) {
          issues.push({
            code: 'QUORUM_PROTECTED_BELOW_ORDINARY',
            severity: 'error',
            message: T(lang, 'Quorum pour décision protégée inférieur au quorum ordinaire.', 'Protected-decision quorum below ordinary quorum.'),
            relatedIds: [m.id],
          });
        }
      }
    });

    var em = model.emergency || {};
    if (em.enabled && em.requiresRatification === false) {
      issues.push({
        code: 'EMERGENCY_NO_RATIFICATION',
        severity: 'error',
        message: T(lang, 'Pouvoir d’urgence sans ratification.', 'Emergency power without ratification.'),
        relatedIds: ['emergency'],
      });
    }
    if (em.enabled && em.requiresRatification && !em.ratificationBody) {
      issues.push({
        code: 'EMERGENCY_RATIFICATION_BODY_MISSING',
        severity: 'error',
        message: T(lang, 'Urgence avec ratification mais organe de ratification non défini.', 'Emergency requires ratification but no ratifying body is set.'),
        relatedIds: ['emergency'],
      });
    }

    var rem = (model.dueProcess && model.dueProcess.removal) || {};
    if (rem.ownerBody && (rem.noticeRequired === false || rem.rightToBeHeard === false)) {
      issues.push({
        code: 'REMOVAL_WITHOUT_DUE_PROCESS',
        severity: 'error',
        message: T(lang, 'Destitution sans avis ou sans droit d’être entendu.', 'Removal without notice or right to be heard.'),
        relatedIds: ['removal'],
      });
    }

    var disc = (model.dueProcess && model.dueProcess.disciplinary) || {};
    if (disc.writtenNotice && !disc.appealDefined) {
      issues.push({
        code: 'SANCTION_NO_APPEAL',
        severity: 'warning',
        message: T(lang, 'Sanction prévue sans mécanisme d’appel défini.', 'Sanction process without a defined appeal.'),
        relatedIds: ['disciplinary'],
      });
    }

    ((model.amendmentRules) || []).forEach(function (a) {
      if (a.boardMaySelfLimit) {
        issues.push({
          code: 'BOARD_SELF_LIMIT_AMENDMENT',
          severity: 'error',
          message: T(lang, 'Le conseil peut modifier la règle qui limite son propre pouvoir.', 'The board may amend the rule that limits its own power.'),
          relatedIds: [a.id],
        });
      }
    });

    var cont = model.continuity || {};
    if (cont.staggeredElections && cont.termYears != null && cont.termYears < 2) {
      issues.push({
        code: 'STAGGER_TERM_TOO_SHORT',
        severity: 'warning',
        message: T(lang, 'Élections alternées avec mandat trop court pour un vrai décalage.', 'Staggered elections with a term too short for real stagger.'),
        relatedIds: ['continuity'],
      });
    }

    ((model.roles) || []).forEach(function (r) {
      if (r.independent && r.bodyId) {
        issues.push({
          code: 'INDEPENDENT_ROLE_ON_SUPERVISED_BODY',
          severity: 'warning',
          message: T(lang,
            'Rôle déclaré indépendant mais siégeant dans l’organe surveillé (' + r.canonical_id + ').',
            'Role marked independent but sits on the supervised body (' + r.canonical_id + ').'),
          relatedIds: [r.id || r.canonical_id],
        });
      }
    });

    ((model.memberClasses) || []).forEach(function (mc) {
      if (mc.voting === false && mc.countsInQuorum) {
        issues.push({
          code: 'NON_VOTING_IN_QUORUM',
          severity: 'warning',
          message: T(lang,
            'Membre non votant compté dans le quorum (' + mc.id + ').',
            'Non-voting member counted in quorum (' + mc.id + ').'),
          relatedIds: [mc.id],
        });
      }
    });

    ((cont.vacancyRules) || []).forEach(function (v) {
      if (v.temporaryReplacement && !v.appointmentAuthority) {
        issues.push({
          code: 'SUCCESSION_NO_AUTHORITY',
          severity: 'warning',
          message: T(lang, 'Succession / remplacement sans autorité de nomination.', 'Succession / replacement without appointment authority.'),
          relatedIds: [v.id],
        });
      }
    });

    var dis = model.dissolutionRule || {};
    if (dis.defined && !dis.assetDestinationDefined) {
      issues.push({
        code: 'DISSOLUTION_NO_ASSET_RULE',
        severity: 'warning',
        message: T(lang, 'Dissolution sans règle de destination des actifs.', 'Dissolution without an asset-destination rule.'),
        relatedIds: ['dissolution'],
      });
    }

    ((model.policyModules) || []).forEach(function (pm) {
      if (pm.normative_level === 'charter' || pm.normative_level === 'articles') {
        issues.push({
          code: 'POLICY_AT_CONSTITUTIONAL_LEVEL',
          severity: 'error',
          message: T(lang,
            'Politique optionnelle placée au niveau constitutionnel (' + pm.id + ').',
            'Optional policy placed at constitutional level (' + pm.id + ').'),
          relatedIds: [pm.id],
        });
      }
    });

    ((model.vocabulary) || []).forEach(function (v) {
      if (v.organization_label && !v.canonical_id) {
        issues.push({
          code: 'VOCAB_WITHOUT_CANONICAL',
          severity: 'warning',
          message: T(lang, 'Appellation organisationnelle sans identifiant canonique.', 'Organization label without a canonical id.'),
          relatedIds: [],
        });
      }
    });

    ((model.roles) || []).forEach(function (r) {
      if ((r.legal_label || r.organization_label) && !r.canonical_id) {
        issues.push({
          code: 'ROLE_LABEL_WITHOUT_CANONICAL',
          severity: 'warning',
          message: T(lang, 'Rôle avec nom local sans canonical_id.', 'Role with local name but no canonical_id.'),
          relatedIds: [r.id],
        });
      }
    });

    var hier = model.documentHierarchy || [];
    if (hier.length) {
      var top = hier.slice().sort(function (a, b) { return (a.rank || 0) - (b.rank || 0); })[0];
      if (top && top.level !== 'applicable_law') {
        issues.push({
          code: 'HIERARCHY_LAW_NOT_FIRST',
          severity: 'error',
          message: T(lang, 'La hiérarchie documentaire ne place pas la loi applicable au sommet.', 'Document hierarchy does not place applicable law at the top.'),
          relatedIds: [],
        });
      }
    }

    return issues;
  }

  function scenarioResult(id, status, extra) {
    extra = extra || {};
    return {
      id: id,
      status: status,
      title: extra.title || id,
      powerHolder: extra.powerHolder || '',
      deadline: extra.deadline || '',
      ratification: extra.ratification || '',
      explanation: extra.explanation || '',
      remainingWeakness: extra.remainingWeakness || '',
      applicableRuleIds: extra.applicableRuleIds || [],
    };
  }

  function runResilience(model, opts) {
    var lang = resolveLang(model, opts);
    var SCEN = scenarioCatalog(lang);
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

    if (hasVacancy('chair') || (cont.vacancyRules || []).length) {
      var vChair = vac.find(function (v) { return v.trigger === 'chair'; }) || vac[0];
      results.push(scenarioResult('chair_resigns',
        vChair && vChair.appointmentAuthority ? 'COVERED' : 'PARTIALLY_COVERED',
        {
          title: SCEN[0].title,
          powerHolder: (vChair && vChair.appointmentAuthority) || T(lang, 'non défini', 'undefined'),
          explanation: T(lang, 'Règle de vacance présente; vérifier succession et cooptation.', 'Vacancy rule present; check succession and co-optation.'),
          remainingWeakness: vChair && vChair.successionOrder && vChair.successionOrder.length ? '' : T(lang, 'Ordre de succession incomplet.', 'Succession order incomplete.'),
          applicableRuleIds: vChair ? [vChair.id] : [],
        }));
    } else {
      results.push(scenarioResult('chair_resigns', 'NOT_COVERED', {
        title: SCEN[0].title,
        explanation: T(lang, 'Aucune règle de vacance pour la présidence.', 'No vacancy rule for the chair.'),
      }));
    }

    if (hasVacancy('majority_board')) {
      results.push(scenarioResult('board_majority_vacant', 'COVERED', {
        title: SCEN[1].title,
        explanation: T(lang, 'Règle de vacance majoritaire du conseil définie.', 'Majority-board vacancy rule defined.'),
        powerHolder: vac.find(function (v) { return v.trigger === 'majority_board'; }).appointmentAuthority || '',
      }));
    } else if (vac.length) {
      results.push(scenarioResult('board_majority_vacant', 'PARTIALLY_COVERED', {
        title: SCEN[1].title,
        explanation: T(lang, 'Vacances simples prévues, pas de cas de majorité du conseil.', 'Simple vacancies covered; majority-board case not modelled.'),
      }));
    } else {
      results.push(scenarioResult('board_majority_vacant', 'NOT_COVERED', { title: SCEN[1].title }));
    }

    results.push(scenarioResult('no_candidates',
      cont.staggeredElections || vac.length ? 'PARTIALLY_COVERED' : 'NOT_COVERED',
      {
        title: SCEN[2].title,
        explanation: cont.staggeredElections
          ? T(lang,
            'Élections alternées réduisent le risque de renouvellement total; procédure d’absence de candidatures non garantie.',
            'Staggered elections reduce full-board refresh risk; a no-candidate procedure is not guaranteed.')
          : T(lang, 'Aucune procédure explicite pour absence de candidatures.', 'No explicit procedure for absence of candidates.'),
      }));

    var mAss = meetingFor(model, 'general_assembly');
    results.push(scenarioResult('quorum_repeated_failure',
      mAss && mAss.quorumFraction != null ? 'PARTIALLY_COVERED' : 'NOT_COVERED',
      {
        title: SCEN[3].title,
        explanation: mAss
          ? T(lang,
            'Quorum défini; procédure de reconvocation / échec répété non toujours modélisée.',
            'Quorum defined; reconvening / repeated-failure procedure is not always modelled.')
          : T(lang, 'Pas de règle de quorum d’assemblée.', 'No assembly quorum rule.'),
      }));

    results.push(scenarioResult('chair_refuses_convocation',
      mAss && mAss.alternateConvocationRole ? 'COVERED' : (mAss ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCEN[4].title,
        powerHolder: (mAss && (mAss.alternateConvocationRole || mAss.convocationAuthorityRole)) || '',
        explanation: mAss && mAss.alternateConvocationRole
          ? T(lang, 'Autorité alternative de convocation définie.', 'Alternate convening authority defined.')
          : T(lang, 'Convocation alternative non définie — risque de blocage.', 'Alternate convening not defined — deadlock risk.'),
      }));

    results.push(scenarioResult('director_conflict',
      coi.disclosureRequired && coi.recusalRequired ? 'COVERED'
        : (coi.disclosureRequired || coi.recusalRequired ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCEN[5].title,
        explanation: T(lang, 'Divulgation / récusation selon le modèle de conflits d’intérêts.', 'Disclosure / recusal per the conflict-of-interest model.'),
      }));

    var fundProtected = missionPower && missionPower.reserved && missionPower.ownerBodyCanonical === 'general_assembly';
    var selfLimit = ((model && model.amendmentRules) || []).some(function (a) { return a.boardMaySelfLimit; });
    results.push(scenarioResult('board_amends_fundamental',
      selfLimit ? 'CONTRADICTORY' : (fundProtected ? 'COVERED' : 'NOT_COVERED'),
      {
        title: SCEN[6].title,
        powerHolder: fundProtected ? 'general_assembly' : '',
        explanation: selfLimit
          ? T(lang, 'Contradiction: le conseil peut s’affranchir de limites.', 'Contradiction: the board can free itself from limits.')
          : (fundProtected
            ? T(lang, 'Compétence réservée à l’assemblée.', 'Power reserved to the members’ assembly.')
            : T(lang, 'Protection de la mission non modélisée.', 'Mission protection not modelled.')),
      }));

    results.push(scenarioResult('urgent_decision',
      em.enabled ? (em.holderRoleOrBody ? 'COVERED' : 'PARTIALLY_COVERED') : 'NOT_COVERED',
      {
        title: SCEN[7].title,
        powerHolder: em.holderRoleOrBody || '',
        deadline: em.ratificationDays != null
          ? (lang === 'en' ? (String(em.ratificationDays) + ' days for ratification') : (String(em.ratificationDays) + ' jours pour ratification'))
          : '',
      }));

    results.push(scenarioResult('urgent_not_ratified',
      em.enabled && em.requiresRatification && em.lapseIfNotRatified ? 'COVERED'
        : (em.enabled && em.requiresRatification ? 'PARTIALLY_COVERED'
          : (em.enabled && em.requiresRatification === false ? 'CONTRADICTORY' : 'NOT_COVERED')),
      {
        title: SCEN[8].title,
        ratification: em.ratificationBody || '',
        explanation: em.lapseIfNotRatified
          ? T(lang, 'Mesure urgente caduque si non ratifiée.', 'Emergency measure lapses if not ratified.')
          : T(lang, 'Sort de la mesure non ratifiée non précisé.', 'Fate of an unratified measure not specified.'),
      }));

    results.push(scenarioResult('loss_of_confidence',
      rem.ownerBody && rem.noticeRequired && rem.rightToBeHeard ? 'COVERED'
        : (rem.ownerBody ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      { title: SCEN[9].title, powerHolder: rem.ownerBody || '' }));

    var discSteps = ['writtenNotice', 'factsDescribed', 'rightToRespond', 'impartialDecider', 'reasonedDecision', 'proportionalSanction'];
    var discOk = discSteps.filter(function (k) { return disc[k]; }).length;
    results.push(scenarioResult('member_sanction',
      discOk >= 5 ? 'COVERED' : (discOk >= 2 ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCEN[10].title,
        explanation: lang === 'en'
          ? (discOk + ' disciplinary due-process steps filled of ' + discSteps.length + '.')
          : (discOk + ' étapes de due process disciplinaires renseignées sur ' + discSteps.length + '.'),
      }));

    results.push(scenarioResult('sanction_appeal',
      disc.appealDefined && disc.appealIndependent ? 'COVERED'
        : (disc.appealDefined ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      { title: SCEN[11].title }));

    results.push(scenarioResult('funder_mission_change',
      fundProtected ? 'COVERED' : 'NOT_COVERED',
      {
        title: SCEN[12].title,
        explanation: fundProtected
          ? T(lang,
            'Mission protégée; un financeur ne peut pas imposer une modification hors procédure d’assemblée.',
            'Mission protected; a funder cannot force a change outside the assembly procedure.')
          : T(lang, 'Protection mission insuffisante face à une pression extérieure.', 'Mission protection insufficient against external pressure.'),
      }));
    results.push(scenarioResult('temporary_majority_mission',
      fundProtected && missionPower && missionPower.threshold && missionPower.threshold.type === 'supermajority'
        ? 'COVERED' : (fundProtected ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCEN[13].title,
        explanation: T(lang,
          'Seuil renforcé et réserve à l’assemblée réduisent la capture par majorité temporaire.',
          'Supermajority threshold and assembly reservation reduce capture by a temporary majority.'),
      }));

    results.push(scenarioResult('inactivity',
      ina.defined ? (ina.revivalProcedure ? 'COVERED' : 'PARTIALLY_COVERED') : 'NOT_COVERED',
      { title: SCEN[14].title }));

    results.push(scenarioResult('dissolution',
      dis.defined && dis.assetDestinationDefined ? 'COVERED'
        : (dis.defined ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCEN[15].title,
        powerHolder: dis.ownerBody || '',
        remainingWeakness: dis.assetDestinationDefined ? '' : T(lang, 'Destination des actifs manquante.', 'Asset destination missing.'),
      }));

    var hierOk = (model.documentHierarchy || []).length >= 3;
    results.push(scenarioResult('internal_docs_conflict',
      hierOk ? 'PARTIALLY_COVERED' : 'NOT_COVERED',
      {
        title: SCEN[16].title,
        explanation: hierOk
          ? T(lang,
            'Hiérarchie documentaire définie; résolution de conflit dépend du rang.',
            'Document hierarchy defined; conflict resolution depends on rank.')
          : T(lang, 'Pas de hiérarchie documentaire.', 'No document hierarchy.'),
      }));
    var badPolicy = ((model.policyModules) || []).some(function (p) {
      return p.normative_level === 'charter' || p.normative_level === 'articles';
    });
    results.push(scenarioResult('policy_vs_charter',
      badPolicy ? 'CONTRADICTORY' : (hierOk ? 'COVERED' : 'NOT_COVERED'),
      {
        title: SCEN[17].title,
        explanation: badPolicy
          ? T(lang, 'Une politique est placée au niveau charte/statuts.', 'A policy is placed at charter/articles level.')
          : T(lang,
            'Les politiques doivent céder le pas à la charte si la hiérarchie est respectée.',
            'Policies must yield to the charter when hierarchy is respected.'),
      }));

    results.push(scenarioResult('delegation_vs_reserved',
      byCode.DELEGATION_VS_RESERVED ? 'CONTRADICTORY'
        : (reservedPowers(model).length ? 'COVERED' : 'PARTIALLY_COVERED'),
      {
        title: SCEN[18].title,
        explanation: byCode.DELEGATION_VS_RESERVED
          ? byCode.DELEGATION_VS_RESERVED.message
          : T(lang, 'Compétences réservées et délégations à vérifier.', 'Reserved powers and delegations to verify.'),
      }));

    results.push(scenarioResult('archives_inaccessible',
      cont.archiveCustodyRole && cont.digitalAccessTransfer ? 'COVERED'
        : (cont.archiveCustodyRole || cont.digitalAccessTransfer || cont.bankingAuthorityTransfer
          ? 'PARTIALLY_COVERED' : 'NOT_COVERED'),
      {
        title: SCEN[19].title,
        powerHolder: cont.archiveCustodyRole || '',
      }));

    var titleById = {};
    SCEN.forEach(function (s) { titleById[s.id] = s.title; });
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
      lang: lang,
      organizationName: (model.identity && (model.identity.displayName || model.identity.legalName)) || '',
      scenarios: results,
      contradictions: contradictions,
      summary: summary,
    };
  }

  function defaultDocumentHierarchy(lang) {
    lang = resolveLang({ lang: lang || 'fr' });
    return [
      { level: 'applicable_law', rank: 1, label: T(lang, 'Loi applicable', 'Applicable law'), prevailsOverLower: true },
      { level: 'articles', rank: 2, label: T(lang, 'Acte constitutif / statuts', 'Articles of incorporation / bylaws'), prevailsOverLower: true },
      { level: 'charter', rank: 3, label: T(lang, 'Charte / règlement général', 'Charter / general bylaws'), prevailsOverLower: true },
      { level: 'bylaw', rank: 4, label: T(lang, 'Règlements internes', 'Internal regulations'), prevailsOverLower: true },
      { level: 'policy', rank: 5, label: T(lang, 'Politiques', 'Policies'), prevailsOverLower: true },
      { level: 'resolution', rank: 6, label: T(lang, 'Résolutions', 'Resolutions'), prevailsOverLower: true },
      { level: 'procedure', rank: 7, label: T(lang, 'Procédures opérationnelles', 'Operational procedures'), prevailsOverLower: true },
      { level: 'guidance', rank: 8, label: T(lang, 'Manuel explicatif', 'Explanatory handbook'), prevailsOverLower: true },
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

  function buildSeparatedDocuments(model, resilience, packMeta) {
    packMeta = packMeta || {};
    var lang = resolveLang(model, { lang: packMeta.lang || packMeta.uiLang || packMeta.langDefault });
    if (!model.lang) model.lang = lang;
    var report = resilience || runResilience(model, { lang: lang });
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
        title: T(lang, 'Résumé de conception', 'Design summary'),
        identity: model.identity || {},
        mission: model.mission || {},
        memberClasses: model.memberClasses || [],
        bodies: model.bodies || [],
        roles: roleLines,
      },
      articlesDraft: {
        title: T(lang, 'Projet de statuts (si le pack le permet)', 'Draft articles (if the pack allows)'),
        note: T(lang,
          'Contenu sous réserve du pack local; vérification à la charge de l’utilisateur.',
          'Subject to the local pack; verification is the user’s responsibility.'),
        mission: model.mission,
        memberClasses: model.memberClasses,
        registeredOffice: model.identity && model.identity.registeredOfficeCity,
      },
      charter: {
        title: T(lang, 'Charte / règlement général', 'Charter / general bylaws'),
        reservedPowers: reservedPowers(model),
        meetingRules: model.meetingRules || [],
        hierarchy: model.documentHierarchy || defaultDocumentHierarchy(lang),
      },
      internalBylaws: {
        title: T(lang, 'Règlement intérieur', 'Internal regulations'),
        continuity: model.continuity || {},
        dueProcess: model.dueProcess || {},
        emergency: model.emergency || {},
      },
      optionalPolicies: {
        title: T(lang, 'Politiques optionnelles sélectionnées', 'Selected optional policies'),
        modules: model.policyModules || [],
      },
      memberHandbook: {
        title: T(lang, 'Manuel des membres', 'Member handbook'),
        vocabulary: model.vocabulary || roleLines,
        guidance: T(lang,
          'Document explicatif — ne prime pas sur charte ou statuts.',
          'Explanatory document — does not override charter or articles.'),
      },
      powerMatrix: {
        title: T(lang, 'Matrice des pouvoirs', 'Power matrix'),
        powers: powerMatrix,
      },
      continuityPlan: {
        title: T(lang, 'Plan de continuité', 'Continuity plan'),
        continuity: model.continuity || {},
        inactivity: model.inactivityRule || {},
        dissolution: model.dissolutionRule || {},
      },
      resilienceReport: report,
      contradictions: report.contradictions,
      openQuestions: model.openQuestions || [],
      professionalValidationDossier: {
        title: T(lang, 'Dossier de vérification utilisateur', 'User verification dossier'),
        items: [
          T(lang, 'Vérifier la conformité au droit local du pack.', 'Verify conformity with the pack’s local law.'),
          T(lang, 'Vérifier les seuils et quorums avant usage officiel.', 'Verify thresholds and quorums before official use.'),
          T(lang, 'Confirmer la destination des actifs en dissolution.', 'Confirm asset destination on dissolution.'),
          T(lang, 'Relire les compétences réservées avant usage officiel.', 'Re-read reserved powers before official use.'),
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
    version: '1.1.0',
    SCENARIOS: SCENARIOS,
    scenarioCatalog: scenarioCatalog,
    resolveLang: resolveLang,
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

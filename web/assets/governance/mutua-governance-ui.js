/**
 * Studio UI helpers for governance design + resilience review.
 */
(function (global) {
  'use strict';

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      if (k === 'className') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) {
      if (c == null) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  }


  function resolveFormLang() {
    // Langue du document (contrôleur de langues) quand une table de documents existe (hors fr/en natifs).
    var CT = global.CoopTranslate;
    var dl = CT && CT.resolveDocumentLang ? docTable(CT.resolveDocumentLang()) : '';
    if (dl) return dl;
    var e = document.getElementById('langue');
    if (e && e.value) {
      var v = String(e.value).toLowerCase();
      if (v.indexOf('fr') === 0) return 'fr';
      if (v.indexOf('es') === 0) return 'es';
      if (docTable(v)) return docTable(v);
      return 'en';
    }
    if (global.__mutuaPack && (global.__mutuaPack.langDefault || global.__mutuaPack.uiLang || global.__mutuaPack.lang)) {
      var p = String(global.__mutuaPack.langDefault || global.__mutuaPack.uiLang || global.__mutuaPack.lang).toLowerCase();
      if (p.indexOf('fr') === 0) return 'fr';
      if (p.indexOf('es') === 0) return 'es';
      if (docTable(p)) return docTable(p);
      return 'en';
    }
    var jur = '';
    try { jur = (new URLSearchParams(location.search)).get('jur') || ''; } catch (err) { jur = ''; }
    jur = String(jur).toLowerCase();
    if (jur === 'ca-qc' || jur === 'fr' || jur.indexOf('ca-') === 0 && jur !== 'ca-on' && jur !== 'ca-bc' && jur !== 'ca-ab' && jur !== 'ca-mb' && jur !== 'ca-sk' && jur !== 'ca-fed') {
      // QC French default; other CA still often bilingual — prefer pack; if no pack, EN for non-QC
    }
    if (jur === 'ca-qc' || jur === 'fr') return 'fr';
    if (jur === 'ar') return 'es';
    if (jur.indexOf('us-') === 0 || jur.indexOf('gb') === 0 || jur === 'au' || jur.indexOf('au-') === 0) return 'en';
    return 'en';
  }

  /** Langue avec table de documents (assets/i18n/doc/<l>.js), sinon ''. */
  function docTable(v) {
    var b = String(v || '').toLowerCase().split('-')[0];
    return (global.MutuaDocI18n && global.MutuaDocI18n.tables[b]) ? b : '';
  }

  function L(lang, fr, en) {
    if (lang === 'fr') return fr;
    return global.MutuaDocI18n ? global.MutuaDocI18n.t(lang, en) : en;
  }

  function statusClass(st) {
    return ({
      COVERED: 'gov-st gov-st--ok',
      PARTIALLY_COVERED: 'gov-st gov-st--partial',
      CONTRADICTORY: 'gov-st gov-st--bad',
      NOT_COVERED: 'gov-st gov-st--miss',
      UNKNOWN: 'gov-st gov-st--unk',
    })[st] || 'gov-st';
  }

  function collectGovernanceFromForm() {
    function val(id, d) {
      var e = document.getElementById(id);
      if (!e) return d;
      if (e.type === 'checkbox') return e.checked;
      return e.value || d;
    }
    var lang = resolveFormLang();
    var boardSize = parseInt(val('nb-admin', '5'), 10) || 5;
    var term = parseInt(val('mandat-annees', '2'), 10) || 2;
    var staggered = !!document.getElementById('gov-staggered')?.checked;
    var emergency = !!document.getElementById('gov-emergency')?.checked;
    var emergencyRatify = !!document.getElementById('gov-emergency-ratify')?.checked;
    var discFull = !!document.getElementById('gov-discipline-full')?.checked;
    var policyEnv = !!document.getElementById('gov-policy-env')?.checked;
    var dissolutionAssets = !!document.getElementById('gov-dissolution-assets')?.checked;
    var defaultName = L(lang, 'Coopérative', 'Co-operative');
    // Minimums légaux de la feuille (form_options.legal_minimums) : convocation, quorum, conseil.
    var jurId = (new URLSearchParams(location.search)).get('jur') || 'ca-qc';
    var LG = global.MutuaLegal;
    var mins = LG ? LG.minimumsFor(jurId) : {};
    var founders = LG ? LG.parseFounders(val('fondateurs', '')) : [];
    var plan = LG ? LG.boardPlan(mins, founders.length, boardSize) : { mode: 'board', seats: boardSize, article: null };
    var notice = LG ? LG.noticeDays(mins, 10) : { days: 10, article: null };
    var quorumFloor = LG ? LG.quorumFloor(founders.length) : 3;
    var single = plan.mode === 'single';
    var lawBoardMin = (mins.board_min_seats && mins.board_min_seats.value) || 3;
    var rolesLaw = applyRoleLaw(jurId);
    var roleSel = collectRoles(lang, rolesLaw);
    var titleOf = function (r) { return (roleSel.byRole[r] && roleSel.byRole[r].title) || roleTitle(lang, r); };
    var chairLabel = titleOf('chair');
    var proxyOn = !!document.getElementById('gov-proxy')?.checked && !(rolesLaw.proxy && rolesLaw.proxy.allowed === false);
    var dormancy = !!document.getElementById('gov-dormancy')?.checked;
    // Dévolution imposée par la loi de la feuille (constraints.liquidation), sinon défaut Mutua.
    var lawAssetDestination = (function () {
      var PL = global.MutuaPackLoader;
      var k = PL && PL.resolveLeafId ? PL.resolveLeafId(jurId) : String(jurId).toLowerCase();
      var pk = (global.MutuaRuntimePacks || {})[k];
      var lq = pk && pk.constraints && pk.constraints.liquidation;
      if (!lq || !lq.assetRecipients || !lq.assetRecipients.length) return '';
      var r = lq.assetRecipients.slice();
      var last = r.pop();
      return (r.length ? r.join(', ') + ' ou ' : '') + last
        + (lq.defaultRecipient ? ' ; à défaut, ' + lq.defaultRecipient : '') + ' (' + lq.ref + ')';
    })();

    var model = {
      schemaVersion: '1.0.0',
      lang: lang === 'es' ? 'en' : lang,
      documentLanguage: lang,
      jurisdictionLeafId: jurId,
      identity: {
        legalName: val('coop-name', defaultName),
        displayName: val('coop-name', defaultName),
        sector: val('domaine', ''),
        registeredOfficeCity: val('siege-ville', ''),
        coopTypeLocalId: val('coop-type', ''),
        founders: founders,
        shares: {
          count: val('parts-sociales', '1'),
          value: val('valeur-part', ''),
          currency: ((document.getElementById('valeur-part') || {}).dataset || {}).currency || '',
        },
        capitalMin: mins.share_capital_min || null,
        communityInterest: {
          enabled: !!document.getElementById('opt-cic')?.checked,
          collectivity: val('cic-collectivity', ''),
        },
        nonProfit: !!(document.getElementById('opt-non-profit')?.checked || document.getElementById('opt-cic')?.checked),
        municipalNoInterest: !!document.getElementById('opt-municipal')?.checked,
      },
      mission: {
        statement: val('mission-preview', '') || (L(lang, 'Mission liée à ', 'Mission related to ') + val('domaine', L(lang, 'l’activité', 'the activity'))),
        protected: true,
        source: 'organization_choice',
        normative_level: 'articles',
        amendmentPowerId: 'amend.mission',
      },
      memberClasses: [],
      bodies: [
        { id: 'ga', canonical_id: 'general_assembly', legal_label: L(lang, 'Assemblée des membres', "Members' assembly") },
        single
          ? { id: 'board', canonical_id: 'board', legal_label: L(lang, 'Administrateur unique', 'Single administrator'), sizeTarget: 1, sizeMin: 1, sizeMax: 1, legalArticle: plan.article }
          : { id: 'board', canonical_id: 'board', legal_label: L(lang, 'Conseil d’administration', 'Board of directors'), sizeTarget: plan.seats, sizeMin: Math.min(lawBoardMin, plan.seats), sizeMax: Math.max(plan.seats, 9), legalArticle: plan.article },
      ],
      roles: roleSel.list,
      roleTitles: roleSel.titles,
      roleTitleSrc: roleSel.src,
      incompatibleRoleIds: roleSel.incompatibleIds,
      otherSeatsTitle: ((document.getElementById('role-other-title') || {}).value || '').trim(),
      generalManager: (document.getElementById('gov-general-manager') || {}).checked ? { appointedBy: 'board', boardMember: false, votesOnBoard: false } : null,
      incompatibleRoles: roleSel.incompatible,
      boardRolesLaw: { confirmed: rolesLaw.confirmed, source: rolesLaw.source || null },
      powers: [
        { id: 'amend.mission', label: L(lang, 'Modifier la mission', 'Amend the mission'), ownerBodyCanonical: 'general_assembly', reserved: true, delegable: false, threshold: { type: 'supermajority', value: 0.6667 }, normative_level: 'articles', source: 'mutua_safeguard' },
        { id: 'amend.constitution', label: L(lang, 'Modifier la charte', 'Amend the charter'), ownerBodyCanonical: 'general_assembly', reserved: true, delegable: false, threshold: { type: 'supermajority', value: 0.6667 }, normative_level: 'charter', source: 'mutua_safeguard' },
        { id: 'day_to_day', label: L(lang, 'Gestion courante', 'Day-to-day management'), ownerBodyCanonical: 'board', reserved: false, delegable: true, normative_level: 'charter', source: 'organization_choice' },
        { id: 'approve.accounts', label: L(lang, 'Approuver les états financiers', 'Approve the financial statements'), ownerBodyCanonical: 'general_assembly', reserved: true, delegable: false, threshold: { type: 'majority', value: 0.5 }, normative_level: 'charter', source: 'mutua_safeguard' },
        { id: 'remove.director', label: L(lang, 'Destituer un membre du conseil', 'Remove a director'), ownerBodyCanonical: 'general_assembly', reserved: true, delegable: false, threshold: { type: 'supermajority', value: 0.6667 }, normative_level: 'charter', source: 'mutua_safeguard' },
        { id: 'dissolve', label: L(lang, 'Dissoudre', 'Dissolve'), ownerBodyCanonical: 'general_assembly', reserved: true, delegable: false, threshold: { type: 'supermajority', value: 0.75 }, normative_level: 'articles', source: 'local_law' },
      ],
      delegationRules: [
        { id: 'del-limited', fromBody: 'ga', toBody: 'board', scope: 'limited', excludedPowerIds: ['amend.mission', 'amend.constitution', 'approve.accounts', 'remove.director', 'dissolve'], normative_level: 'charter', source: 'organization_choice' },
      ],
      meetingRules: [
        { id: 'm-ga', bodyId: 'ga', noticeDays: notice.days, legalNoticeArticle: notice.article, quorumFraction: 0.1, quorumMinMembers: 10, quorumFloorMembers: quorumFloor, quorumProtectedFraction: 0.2, reconveneDays: 7, presentDecideAtMeeting: 3, proxy: proxyOn ? { maxPerPerson: 1, lawRef: (rolesLaw.proxy && rolesLaw.proxy.ref) || null } : null, tieMeansRejection: jurId !== 'ca-qc', chairCastingVote: jurId === 'ca-qc', convocationAuthorityRole: 'board.chair', alternateConvocationRole: 'board.secretary', normative_level: 'charter', source: 'organization_choice' },
      ].concat(single ? [] : [
        { id: 'm-board', bodyId: 'board', noticeDays: 3, quorumFraction: 0.5, quorumOfSeats: true, tieMeansRejection: jurId !== 'ca-qc', chairCastingVote: jurId === 'ca-qc', normative_level: 'bylaw', source: 'organization_choice' },
      ]),
      continuity: {
        termYears: term,
        maxConsecutiveTerms: 2,
        cooldownYears: 1,
        staggeredElections: staggered,
        vacancyRules: [
          { id: 'vac-chair', trigger: 'chair', temporaryReplacement: true, cooptationRequiresRatification: true, appointmentAuthority: 'board', successionOrder: ['board.vice_chair', 'board.secretary'], normative_level: 'charter', source: 'organization_choice' },
          { id: 'vac-single', trigger: 'single', temporaryReplacement: true, cooptationRequiresRatification: true, appointmentAuthority: 'board', normative_level: 'charter', source: 'organization_choice' },
          { id: 'vac-maj', trigger: 'majority_board', temporaryReplacement: true, appointmentAuthority: 'general_assembly', cooptationRequiresRatification: true, assemblyWithinDays: 15, normative_level: 'charter', source: 'organization_choice' },
        ],
        noCandidateRule: { cooptationDays: 15, ratifiedByAssembly: true, interimCumulAllowed: true, normative_level: 'charter', source: 'mutua_safeguard' },
        archiveCustodyRole: 'board.secretary',
        digitalAccessTransfer: true,
        bankingAuthorityTransfer: true,
        founderDeparturePlan: !!document.getElementById('gov-founder-plan')?.checked,
      },
      dueProcess: {
        conflictOfInterest: { disclosureRequired: true, recusalRequired: true, normative_level: 'bylaw', source: 'mutua_safeguard' },
        // Sans comité d'appel, l'appel va à l'assemblée (indépendante du conseil qui sanctionne).
        disciplinary: {
          writtenNotice: true, factsDescribed: true, responseDelayDays: 10, rightToRespond: true,
          impartialDecider: true, reasonedDecision: true, proportionalSanction: true,
          appealDefined: true, appealIndependent: true, confidentiality: true, recordKept: true,
          appealBody: discFull ? 'panel' : 'general_assembly', appealPanelSize: discFull ? 3 : null,
          normative_level: 'bylaw', source: 'mutua_safeguard',
        },
        removal: { noticeRequired: true, noticeDays: 15, rightToBeHeard: true, threshold: { type: 'supermajority', value: 0.6667 }, ownerBody: 'general_assembly', normative_level: 'charter', source: 'mutua_safeguard' },
      },
      emergency: {
        enabled: emergency,
        holderRoleOrBody: 'board.chair',
        scope: L(lang, 'mesures conservatoires', 'protective interim measures'),
        requiresRatification: emergencyRatify,
        // Ratification par l'assemblée des membres, convoquée dans le délai légal.
        ratificationBody: 'general_assembly',
        ratificationDays: Math.max(30, notice.days + 15),
        lapseIfNotRatified: emergencyRatify,
        normative_level: 'charter',
        source: 'mutua_safeguard',
      },
      financialControls: [
        { id: 'fin-dual', label: L(lang, 'Double signature', 'Dual signature'), dualSignature: true, budgetApprovalBody: 'board', normative_level: 'policy', source: 'recommendation' },
      ],
      policyModules: [],
      documentHierarchy: (global.MutuaGovernance && MutuaGovernance.defaultDocumentHierarchy(lang)) || [],
      conflictRule: { charterPrevails: true, interpretByMission: true, boardDecides: true, assemblyMayOverturn: true, normative_level: 'charter', source: 'mutua_safeguard' },
      amendmentNoticeDays: 15,
      amendmentRules: [
        { id: 'am-charter', targetLevel: 'charter', ownerBody: 'general_assembly', boardMaySelfLimit: false, threshold: { type: 'supermajority', value: 0.6667 }, source: 'mutua_safeguard', normative_level: 'charter' },
      ],
      inactivityRule: { defined: true, triggerMonths: 24, revivalProcedure: true, assetsToSisterCoop: dormancy, normative_level: 'charter', source: 'recommendation' },
      dissolutionRule: {
        defined: true,
        ownerBody: 'general_assembly',
        assetDestinationDefined: dissolutionAssets,
        assetDestination: dissolutionAssets
          ? (lawAssetDestination || L(lang, 'autre coopérative ou organisme à finalité comparable', 'another co-operative or comparable-purpose body'))
          : '',
        threshold: { type: 'supermajority', value: 0.75 },
        normative_level: 'articles',
        source: 'local_law',
      },
      vocabulary: roleSel.vocabulary,
      openQuestions: [],
    };

    // Prefer type-driven defaults when checkboxes are hidden/locked (worker-only QC, etc.)
    var typeSel = document.getElementById('coop-type');
    var typeId = typeSel && typeSel.value;
    var typeIr = '';
    if (typeSel && typeSel.selectedOptions && typeSel.selectedOptions[0]) {
      typeIr = typeSel.selectedOptions[0].dataset.ir || '';
    }
    var workerOnly = typeIr === 'worker' || typeIr === 'worker_shareholder' ||
      typeId === 'travail' || typeId === 'travailleurs_actionnaire';
    var userOnly = typeIr === 'consumer' || typeIr === 'producer' ||
      typeId === 'consommateurs' || typeId === 'producteurs';

    if (workerOnly) {
      model.memberClasses.push({ id: 'workers', canonical_id: 'worker', legal_label: L(lang, 'Membres travailleurs', 'Worker members'), voting: true, countsInQuorum: true, normative_level: 'articles', source: 'local_law' });
    } else if (userOnly) {
      model.memberClasses.push({ id: 'users', canonical_id: 'user', legal_label: L(lang, 'Membres utilisateurs', 'User members'), voting: true, countsInQuorum: true, normative_level: 'articles', source: 'local_law' });
      if (document.getElementById('membres-soutien')?.checked) {
        model.memberClasses.push({ id: 'support', canonical_id: 'support', legal_label: L(lang, 'Membres de soutien', 'Supporting members'), voting: false, countsInQuorum: false, normative_level: 'articles', source: 'organization_choice' });
      }
    } else {
      if (document.getElementById('membres-travailleurs')?.checked) {
        model.memberClasses.push({ id: 'workers', canonical_id: 'worker', legal_label: L(lang, 'Membres travailleurs', 'Worker members'), voting: true, countsInQuorum: true, normative_level: 'articles', source: 'local_law' });
      }
      if (document.getElementById('membres-utilisateurs')?.checked) {
        var subBox = document.getElementById('pl111-user-subgroups');
        if (subBox && !subBox.hidden) {
          var subProd = !!document.getElementById('sub-producers')?.checked;
          var subCons = !!document.getElementById('sub-consumers')?.checked;
          if (subProd) {
            model.memberClasses.push({ id: 'users-producers', canonical_id: 'user', subgroup: 'producer', legal_label: L(lang, 'Membres utilisateurs producteurs', 'Producer user members'), voting: true, countsInQuorum: true, patronageEligible: !model.identity.nonProfit, normative_level: 'articles', source: 'local_law' });
          }
          if (subCons) {
            model.memberClasses.push({ id: 'users-consumers', canonical_id: 'user', subgroup: 'consumer', legal_label: L(lang, 'Membres utilisateurs consommateurs', 'Consumer user members'), voting: true, countsInQuorum: true, patronageEligible: !model.identity.nonProfit, normative_level: 'articles', source: 'local_law' });
          }
          if (!subProd && !subCons) {
            model.memberClasses.push({ id: 'users', canonical_id: 'user', legal_label: L(lang, 'Membres utilisateurs', 'User members'), voting: true, countsInQuorum: true, patronageEligible: !model.identity.nonProfit, normative_level: 'articles', source: 'local_law' });
          }
        } else {
          model.memberClasses.push({ id: 'users', canonical_id: 'user', legal_label: L(lang, 'Membres utilisateurs', 'User members'), voting: true, countsInQuorum: true, patronageEligible: !model.identity.nonProfit, normative_level: 'articles', source: 'local_law' });
        }
      }
      if (document.getElementById('membres-soutien')?.checked) {
        model.memberClasses.push({ id: 'support', canonical_id: 'support', legal_label: L(lang, 'Membres de soutien', 'Supporting members'), voting: false, countsInQuorum: false, normative_level: 'articles', source: 'organization_choice' });
      }
    }
    if (!model.memberClasses.length) {
      model.memberClasses.push({ id: 'workers', canonical_id: 'worker', legal_label: L(lang, 'Membres travailleurs', 'Worker members'), voting: true, countsInQuorum: true, normative_level: 'articles', source: 'local_law' });
    }
    var seatBox = document.getElementById('pl111-seat-alloc');
    var boardBody = model.bodies.find(function (b) { return b.canonical_id === 'board'; });
    if (seatBox && !seatBox.hidden && boardBody) {
      var alloc = [];
      var seatPairs = [
        ['seats-producers', 'seat-wrap-producers', 'users-producers'],
        ['seats-consumers', 'seat-wrap-consumers', 'users-consumers'],
        ['seats-workers', 'seat-wrap-workers', 'workers'],
        ['seats-support', 'seat-wrap-support', 'support'],
      ];
      seatPairs.forEach(function (p) {
        var wrap = document.getElementById(p[1]);
        if (wrap && wrap.hidden) return;
        var el = document.getElementById(p[0]);
        if (el && el.value !== '') {
          var n = parseInt(el.value, 10);
          if (!isNaN(n) && n > 0) alloc.push({ memberClassId: p[2], seats: n });
        }
      });
      var extEl = document.getElementById('seats-external');
      if (extEl && extEl.value !== '') {
        var en = parseInt(extEl.value, 10);
        if (!isNaN(en) && en > 0) alloc.push({ kind: 'external', seats: en });
      }
      if (alloc.length) boardBody.seatAllocation = alloc;
    }
    if (policyEnv) {
      model.policyModules.push({
        id: 'pol-env', category: 'environment',
        title: L(lang, 'Préférences environnementales', 'Environmental preferences'),
        requiredByLaw: false, recommendedByMutua: false, voluntary: true,
        adoptionBody: 'board', amendmentBody: 'board', normative_level: 'policy',
        cannotCaptureMission: true,
        contentSummary: L(lang, 'Préférences d’achat — non constitutionnelles', 'Purchasing preferences — non-constitutional'),
      });
    }
    if (!discFull) model.openQuestions.push(L(lang,
      'Procédure disciplinaire complète à définir selon le droit local.',
      'Complete disciplinary procedure to define under local law.'));
    if (plan.belowLegalMin) model.openQuestions.push(L(lang,
      'Conseil d’administration : au moins ' + plan.minSeats + ' administrateurs sont exigés' + (plan.article ? ' (' + plan.article + ')' : '') + ' ; ' + plan.founders + ' fondateurs sont inscrits.',
      'Board of directors: at least ' + plan.minSeats + ' directors are required' + (plan.article ? ' (' + plan.article + ')' : '') + '; ' + plan.founders + ' founding members are listed.'));
    if (!dissolutionAssets) model.openQuestions.push(L(lang,
      'Destination des actifs à la dissolution à définir.',
      'Asset destination on dissolution to define.'));
    return model;
  }

  function renderResiliencePanel(host, model) {
    if (!host || !global.MutuaGovernance) return null;
    var lang = (global.MutuaUiLang === 'fr' || global.MutuaUiLang === 'en') ? global.MutuaUiLang : resolveFormLang();
    var report = MutuaGovernance.runResilience(Object.assign({}, model, { lang: lang }));
    host.innerHTML = '';
    var sum = report.summary || {};
    var total = (report.scenarios || []).length;
    host.appendChild(el('p', { text: L(lang,
      'Sur ' + total + ' situations types, ' + (sum.covered || 0) + ' sont déjà prévues par vos règles.',
      'Of ' + total + ' typical situations, ' + (sum.covered || 0) + ' are already handled by your rules.') }));
    var gaps = (report.scenarios || []).filter(function (s) { return String(s.status).toUpperCase() !== 'COVERED'; });
    if (gaps.length) {
      host.appendChild(el('p', { text: L(lang, 'À préciser par votre assemblée :', 'For your assembly to settle:') }));
      var ul = el('ul', { className: 'gov-scenario-list' });
      gaps.forEach(function (s) { ul.appendChild(el('li', { text: s.title || '' })); });
      host.appendChild(ul);
    }
    if (report.contradictions && report.contradictions.length) {
      var cul = el('ul', {});
      report.contradictions.forEach(function (c) { cul.appendChild(el('li', { text: c.message })); });
      host.appendChild(el('p', { text: L(lang, 'Règles qui se contredisent :', 'Rules that conflict:') }));
      host.appendChild(cul);
    }
    var dist = MutuaGovernance.powerDistributionView(model);
    var lab = function (p) { return p.label || ''; };
    host.appendChild(el('div', { className: 'coherence-box' }, [
      el('strong', { text: L(lang, 'Qui décide quoi', 'Who decides what') }),
      el('p', { text: L(lang, 'Assemblée des membres : ', 'Members’ meeting: ') + dist.assembly.map(lab).filter(Boolean).join(', ') }),
      el('p', { text: L(lang, 'Conseil : ', 'Board: ') + dist.board.map(lab).filter(Boolean).join(', ') }),
    ]));

    return report;
  }


  var ROLE_IDS = ['chair', 'vice_chair', 'secretary', 'treasurer'];
  // Titres proposés : formes épicènes en français, termes usuels ailleurs (traduits par le dictionnaire des documents).
  var TITLE_FR = { chair: 'Présidence', vice_chair: 'Vice-présidence', secretary: 'Secrétariat', treasurer: 'Trésorerie', coordination: 'Coordination', spokesperson: 'Porte-parole', secretary_treasurer: 'Secrétariat-trésorerie' };
  var TITLE_EN = { chair: 'Chair', vice_chair: 'Vice-chair', secretary: 'Secretary', treasurer: 'Treasurer', coordination: 'Coordinator', spokesperson: 'Spokesperson', secretary_treasurer: 'Secretary-treasurer' };
  function roleTitle(lang, key) {
    return L(lang, TITLE_FR[key] || key, TITLE_EN[key] || key);
  }
  function lawFor(jur) {
    var LG = global.MutuaLegal;
    return LG && LG.boardRolesFor ? LG.boardRolesFor(jur) : { confirmed: false, required: [], incompatible: [], proxy: {} };
  }
  function jurNow() { return (new URLSearchParams(location.search)).get('jur') || 'ca-qc'; }

  /** Verrouille les postes obligatoires et la procuration selon la loi ; idempotent. */
  function applyRoleLaw(jur) {
    var law = lawFor(jur || jurNow());
    var req = {};
    (law.required || []).forEach(function (r) { req[r.role] = r.ref || ''; });
    ROLE_IDS.forEach(function (r) {
      var on = document.getElementById('role-on-' + r);
      var row = on && on.closest('.role-row');
      var note = document.getElementById('role-law-' + r);
      if (!on) return;
      var locked = Object.prototype.hasOwnProperty.call(req, r);
      if (locked) on.checked = true;
      on.disabled = locked;
      if (row) row.classList.toggle('is-locked', locked);
      if (note) {
        note.hidden = !locked;
        note.textContent = '';
        if (locked) {
          note.appendChild(el('span', { text: 'Required by law' }));
          note.appendChild(document.createTextNode(req[r] ? ' (' + req[r] + ')' : ''));
          if (!law.confirmed) { note.appendChild(document.createTextNode(' · ')); note.appendChild(el('span', { text: 'Prudent default' })); }
        }
      }
    });
    var comb = document.getElementById('role-combine-st');
    var combRow = document.getElementById('role-combine-row');
    if (comb && combRow) {
      var allowed = combineAllowed(law);
      combRow.hidden = !allowed;
      if (!allowed) comb.checked = false;
      var LG2 = global.MutuaLegal;
      var nf = LG2 && LG2.parseFounders ? LG2.parseFounders((document.getElementById('fondateurs') || {}).value || '').length : 0;
      var hint = document.getElementById('role-combine-hint');
      if (hint) hint.hidden = !(nf >= 3 && nf <= 5);
      ['secretary', 'treasurer'].forEach(function (r) {
        var row = document.querySelector('.role-row[data-role="' + r + '"]');
        if (row) row.classList.toggle('is-combined', allowed && comb.checked);
      });
    }
    var rules = document.getElementById('gov-roles-rules');
    if (rules) {
      var pairs = (law.incompatible || []);
      rules.hidden = !pairs.length;
      rules.textContent = '';
      if (pairs.length) {
        rules.appendChild(el('span', { text: 'These roles cannot be held by the same person:' }));
        rules.appendChild(document.createTextNode(' ' + pairs.map(function (p) { return p.map(function (r) { return currentTitle(r); }).join(' + '); }).join(' ; ')));
      }
    }
    var px = document.getElementById('gov-proxy');
    var pxNote = document.getElementById('gov-proxy-law');
    if (px) {
      var banned = law.proxy && law.proxy.allowed === false;
      if (banned) px.checked = false;
      px.disabled = !!banned;
      if (pxNote) {
        pxNote.hidden = !banned;
        pxNote.textContent = '';
        if (banned) {
          pxNote.appendChild(el('span', { text: 'Not allowed by the applicable law.' }));
          if (law.proxy.ref) pxNote.appendChild(document.createTextNode(' (' + law.proxy.ref + ')'));
        }
      }
    }
    return law;
  }
  /** Le cumul Secrétariat-trésorerie n'est proposé que si la loi (ou le défaut prudent) ne l'interdit pas. */
  function combineAllowed(law) {
    return !(law.incompatible || []).some(function (p) { return p.indexOf('secretary') >= 0 && p.indexOf('treasurer') >= 0; });
  }
  function currentTitle(r) {
    var sel = document.getElementById('role-title-' + r);
    if (!sel) return TITLE_EN[r] || r;
    if (sel.value === 'custom') {
      var c = document.getElementById('role-custom-' + r);
      return (c && c.value.trim()) || (sel.selectedOptions[0] || {}).textContent || r;
    }
    return (sel.selectedOptions[0] || {}).textContent || TITLE_EN[sel.value] || r;
  }

  /** Postes retenus et titres choisis (dans la langue du document). */
  function collectRoles(lang, law) {
    var req = {};
    (law.required || []).forEach(function (r) { req[r.role] = r.ref || ''; });
    var out = { list: [], titles: {}, src: {}, byRole: {}, vocabulary: [], incompatible: [], incompatibleIds: [] };
    ROLE_IDS.forEach(function (r) {
      var on = document.getElementById('role-on-' + r);
      var required = Object.prototype.hasOwnProperty.call(req, r);
      var enabled = required || !on || on.checked;
      if (!enabled) return;
      var sel = document.getElementById('role-title-' + r);
      var key = (sel && sel.value) || r;
      var title;
      if (key === 'custom') {
        var c = document.getElementById('role-custom-' + r);
        title = (c && c.value.trim()) || roleTitle(lang, r);
      } else {
        title = roleTitle(lang, key);
      }
      var legal = roleTitle(lang, r);
      var cid = 'board.' + r;
      out.titles[cid] = title;
      out.src[cid] = key === 'custom' && title !== roleTitle(lang, r) ? { key: r, custom: title } : { key: key === 'custom' ? r : key };
      out.byRole[r] = { title: title, required: required };
      out.list.push({ id: r, canonical_id: cid, legal_label: legal, organization_label: title, bodyId: 'board', requiredByLaw: required, lawRef: required ? (req[r] || null) : null });
      if (title !== legal) out.vocabulary.push({ canonical_id: cid, legal_label: legal, organization_label: title, usedInOfficialFilings: false });
    });
    var comb = document.getElementById('role-combine-st');
    if (comb && comb.checked && combineAllowed(law)) {
      var parts = out.list.filter(function (x) { return x.id === 'secretary' || x.id === 'treasurer'; });
      if (parts.length) {
        var at = out.list.indexOf(parts[0]);
        out.list = out.list.filter(function (x) { return parts.indexOf(x) < 0; });
        var refs = parts.map(function (x) { return x.lawRef; }).filter(Boolean);
        var st = roleTitle(lang, 'secretary_treasurer');
        var req2 = parts.some(function (x) { return x.requiredByLaw; });
        out.list.splice(at, 0, { id: 'secretary_treasurer', canonical_id: 'board.secretary_treasurer', legal_label: st, organization_label: st, bodyId: 'board', requiredByLaw: req2, lawRef: refs.length ? refs.join(', ') : null });
        out.titles['board.secretary_treasurer'] = out.titles['board.secretary'] = out.titles['board.treasurer'] = st;
        out.src['board.secretary_treasurer'] = out.src['board.secretary'] = out.src['board.treasurer'] = { key: 'secretary_treasurer' };
        out.byRole.secretary = out.byRole.treasurer = { title: st, required: req2 };
        out.vocabulary = out.vocabulary.filter(function (v) { return v.canonical_id !== 'board.secretary' && v.canonical_id !== 'board.treasurer'; });
      }
    }
    (law.incompatible || []).forEach(function (p) {
      if (out.byRole[p[0]] && out.byRole[p[1]]) { out.incompatible.push([out.titles['board.' + p[0]], out.titles['board.' + p[1]]]); out.incompatibleIds.push(['board.' + p[0], 'board.' + p[1]]); }
    });
    return out;
  }

  /** Branche le choix des titres, la loi et les défauts selon la taille. */
  function wireRoleOptions() {
    ROLE_IDS.forEach(function (r) {
      var sel = document.getElementById('role-title-' + r);
      var c = document.getElementById('role-custom-' + r);
      if (sel && c) {
        var sync = function () { c.hidden = sel.value !== 'custom'; applyRoleLaw(); };
        sel.addEventListener('change', sync);
        c.addEventListener('input', function () { applyRoleLaw(); });
        sync();
      }
    });
    var combBox = document.getElementById('role-combine-st');
    if (combBox) combBox.addEventListener('change', function () { applyRoleLaw(); });
    var disc = document.getElementById('gov-discipline-full');
    if (disc) disc.addEventListener('change', function () { disc.dataset.touched = '1'; });
    function sizeDefault() {
      if (!disc || disc.dataset.touched) return;
      var LG = global.MutuaLegal;
      var f = LG ? LG.parseFounders((document.getElementById('fondateurs') || {}).value || '').length : 0;
      var size = (document.getElementById('taille-prevue') || {}).value || 'micro';
      // Comité d'appel coché par défaut au-delà de 10 membres.
      disc.checked = f > 10 || ['petite', 'moyenne', 'grande'].indexOf(size) >= 0;
    }
    ['fondateurs', 'taille-prevue'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) { e.addEventListener('input', sizeDefault); e.addEventListener('change', sizeDefault); e.addEventListener('input', function () { applyRoleLaw(); }); }
    });
    sizeDefault();
    applyRoleLaw();
    // Les packs arrivent parfois après le script : on réapplique la loi.
    var tries = 0;
    var t = setInterval(function () { applyRoleLaw(); if (++tries > 20 || (global.MutuaRuntimePacks && Object.keys(global.MutuaRuntimePacks).length)) clearInterval(t); }, 250);
  }

  function renderRoleMapping(host) {
    if (!host) return;
    var en = String(global.MutuaUiLang || 'fr').indexOf('fr') !== 0; // français seulement si l’interface est en français
    var legal = en ? 'Chair of the board' : 'Présidence du conseil';
    var orgInput = document.getElementById('gov-chair-org-label');
    var org = (orgInput && orgInput.value) || legal;
    host.innerHTML = '';
    host.appendChild(el('div', { className: 'coherence-box' }, [
      el('p', { text: (en ? 'Legal role: ' : 'Fonction juridique : ') + legal }),
      el('p', { text: (en ? 'Name used in your organisation: ' : 'Nom utilisé dans votre organisation : ') + org }),
      el('p', { className: 'text-sm text-muted', text: en ? 'Official filings use the legal term. An internal title does not hide responsibility.' : 'Les dépôts officiels utilisent le terme juridique. L’appellation interne ne masque pas la responsabilité.' }),
    ]));
  }

  global.MutuaGovernanceUI = {
    collectGovernanceFromForm: collectGovernanceFromForm,
    resolveFormLang: resolveFormLang,
    renderResiliencePanel: renderResiliencePanel,
    renderRoleMapping: renderRoleMapping,
    wireRoleOptions: wireRoleOptions,
    applyRoleLaw: applyRoleLaw,
  };
})(typeof window !== 'undefined' ? window : globalThis);

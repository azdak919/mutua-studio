/*
 * Clauses de survie par défaut (revue « survie des coopératives », docs/SOURCES-SURVIE.md).
 * La loi locale l'emporte : on retient toujours la règle la plus exigeante.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MutuaSurvival = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var G = typeof window !== 'undefined' ? window : globalThis;
  var DI = G.MutuaDocI18n;
  if (!DI && typeof require === 'function') { require('../i18n/doc/fr.js'); DI = G.MutuaDocI18n; }

  var DEFAULTS = {
    reservePct: 10,            // % de l'excédent annuel
    reserveCapPctOfCapital: 50, // jusqu'à 50 % du capital social
    redemptionYears: 3,        // délai maximal de remboursement
    redemptionCapPct: 10,      // % du capital racheté par exercice, au plus
    conversionMajority: '3/4',
    boardTrainingMonths: 6,
    agmMonths: 4,
  };

  // Minimums légaux relevés dans le texte officiel (voir CONCORDANCE.md de chaque leaf).
  // capToCapital : la loi exige de doter jusqu'à ce que la réserve égale le capital.
  // noCap : la dotation est due quel que soit le montant de la réserve.
  var LAW = {
    'ca-qc': { pct: 10, capByLaw: true, ref: { fr: 'Loi sur les coopératives (RLRQ, c. C-67.2), art. 146', en: 'Cooperatives Act (CQLR, c. C-67.2), s. 146' } },
    fr: { pct: 15, capToCapital: true, ref: { fr: 'Loi n° 47-1775, art. 16', en: 'Law No. 47-1775, art. 16' } },
    it: { pct: 30, noCap: true, ref: { fr: 'Codice civile, art. 2545-quater', en: 'Civil Code, art. 2545-quater' } },
    'es-ct': { pct: 20, noCap: true, ref: { ca: 'Llei 12/2015, del 9 de juliol, de cooperatives, art. 81.1.a', fr: 'Loi catalane 12/2015 sur les coopératives, art. 81.1.a', en: 'Catalan Law 12/2015 on co-operatives, art. 81.1.a' } },
    es: { pct: 20, noCap: true, ref: { fr: 'Ley 27/1999, art. 58.1', en: 'Law 27/1999, art. 58.1' } },
    'eu-sce': { pct: 15, capToCapital: true, ref: { fr: 'Règlement (CE) n° 1435/2003, art. 65', en: 'Regulation (EC) No 1435/2003, art. 65' } },
    hr: { pct: 5, capToCapital: true, ref: { fr: 'Zakon o zadrugama, art. 37(2)', en: 'Cooperatives Act (Zakon o zadrugama), art. 37(2)' } },
    cy: { pct: 50, noCap: true, ref: { fr: 'Loi 22/1985 sur les sociétés coopératives, art. 41(1)', en: 'Co-operative Societies Law 22/1985, art. 41(1)' } },
    gr: { pct: 10, capToCapital: true, ref: { fr: 'Loi n° 1667/1986, art. 9', en: 'Law 1667/1986, art. 9' } },
    mt: { pct: 20, capToCapital: true, ref: { fr: 'Co-operative Societies Act (chap. 442), art. 90(3)', en: 'Co-operative Societies Act (Cap. 442), art. 90(3)' } },
    pl: { pct: 5, capToCapital: true, ref: { fr: 'Prawo spółdzielcze (loi du 16 septembre 1982), art. 76', en: 'Cooperative Law (Act of 16 September 1982), art. 76' } },
    sk: { pct: 10, ref: { fr: 'Obchodný zákonník (loi n° 513/1991 Zb.), § 235(1)', en: 'Commercial Code (Act No. 513/1991 Coll.), § 235(1)' } },
    lt: { pct: 5, ref: { fr: 'Kooperatinių bendrovių (kooperatyvų) įstatymas, 12 str. 3 d.', en: 'Law on Cooperative Societies, art. 12(3)' } },
    cl: { pct: 18, noCap: true, ref: { fr: 'DFL N° 5 de 2003 (Ley General de Cooperativas), art. 38', en: 'DFL No. 5 of 2003 (General Law on Cooperatives), art. 38' } },
    co: { pct: 20, noCap: true, ref: { fr: 'Ley 79 de 1988, art. 54', en: 'Law 79 of 1988, art. 54' } },
    pe: { pct: 20, noCap: true, ref: { fr: 'TUO de la Ley General de Cooperativas (D.S. N° 001-2026-PRODUCE), art. 42', en: 'General Law on Cooperatives, consolidated text (D.S. No. 001-2026-PRODUCE), art. 42' } },
    ec: { pct: 30, noCap: true, ref: { fr: 'LOEPS (Ley Orgánica de Economía Popular y Solidaria), art. 50', en: 'LOEPS (Ley Orgánica de Economía Popular y Solidaria), art. 50' } },
    uy: { pct: 15, capByLaw: true, ref: { fr: 'Ley 18.407, art. 70', en: 'Law 18.407, art. 70' } },
    gh: { pct: 25, noCap: true, ref: { fr: 'Co-operative Societies Act, 1968 (N.L.C.D. 252), s. 29', en: 'Co-operative Societies Act, 1968 (N.L.C.D. 252), s. 29' } },
    ma: { pct: 10, capToCapital: true, ref: { fr: 'Loi n° 112-12 relative aux coopératives, art. 69', en: 'Law No. 112-12 on Cooperatives, art. 69' } },
    sn: { pct: 20, capToCapital: true, ref: { fr: 'Acte uniforme OHADA relatif au droit des sociétés coopératives, art. 114', en: 'OHADA Uniform Act on Cooperative Societies, art. 114' } },
    vn: { pct: 5, noCap: true, ref: { fr: 'Luật Hợp tác xã số 17/2023/QH15, Điều 84', en: 'Law on Cooperatives No. 17/2023/QH15, art. 84' } },
    th: { pct: 10, noCap: true, ref: { fr: 'Loi thaïlandaise sur les coopératives B.E. 2542, art. 60 et 61', en: 'Thai Co-operatives Act B.E. 2542, ss. 60 and 61' } },
    si: { pct: 5, noCap: true, ref: { fr: 'Zakon o zadrugah (ZZad), art. 43', en: 'Cooperatives Act (ZZad), art. 43' } },
    is: { pct: 10, capByLaw: true, ref: { fr: 'Lög um samvinnufélög n° 22/1991, art. 54', en: 'Cooperative Societies Act No. 22/1991, art. 54' } },
    my: { pct: 25, capByLaw: true, ref: { fr: 'Co-operative Societies Act 1993 (Act 502), s. 57(1)', en: 'Co-operative Societies Act 1993 (Act 502), s. 57(1)' } },
    vu: { pct: 25, noCap: true, ref: { fr: 'Co-operative Societies Act [CAP. 152], s. 34(1)', en: 'Co-operative Societies Act [CAP. 152], s. 34(1)' } },
    to: { pct: 25, noCap: true, ref: { fr: 'Co-operative Societies Act (CAP. 17.02), s. 38(1)', en: 'Co-operative Societies Act (CAP. 17.02), s. 38(1)' } },
    sb: { pct: 25, noCap: true, ref: { fr: 'Co-operative Societies Act [Cap 164], s. 30(1)', en: 'Co-operative Societies Act [Cap 164], s. 30(1)' } },
  };

  var ICA = { name: 'Alliance coopérative internationale (ICA)', nameEn: 'International Cooperative Alliance (ICA)', url: 'https://ica.coop/', level: 'ica' };
  var CMC = { name: 'Coopératives et mutuelles Canada', nameEn: 'Co-operatives and Mutuals Canada', url: 'https://canada.coop/', level: 'national' };
  var NCBA = { name: 'NCBA CLUSA', url: 'https://us.coop/', level: 'national' };
  var BCCM = { name: 'Business Council of Co-operatives and Mutuals', url: 'https://bccm.coop/', level: 'national' };
  var UK = { name: 'Co-operatives UK', url: 'https://www.uk.coop/', level: 'national' };

  var SUPPORT = {
    'ca-qc': { name: 'Conseil québécois de la coopération et de la mutualité (CQCM)', url: 'https://cqcm.coop/', level: 'local' },
    'ca-bc': { name: 'BC Co-operative Association', url: 'https://bcca.coop/', level: 'local' },
    'ca-ab': { name: 'Alberta Community and Co-operative Association', url: 'https://www.acca.coop/', level: 'local' },
    'ca-on': { name: 'Ontario Co-operative Association', url: 'https://www.ontario.coop/', level: 'local' },
    'ca-nl': { name: 'Newfoundland-Labrador Federation of Co-operatives', url: 'https://nlfc.coop/', level: 'local' },
    'us-ca': { name: 'California Center for Cooperative Development', url: 'https://cccd.coop/', level: 'local' },
    'us-wi': { name: 'UW Center for Cooperatives', url: 'https://uwcc.wisc.edu/', level: 'local' },
    'us-mn': { name: 'Cooperative Network', url: 'https://cooperativenetwork.coop/', level: 'local' },
    'gb-ews': UK, 'gb-sct': UK,
    fr: { name: 'Confédération générale des Scop et des Scic', url: 'https://www.les-scop.coop/', level: 'national' },
    es: { name: 'CEPES', url: 'https://www.cepes.es/', level: 'national' },
    it: { name: 'Legacoop', url: 'https://www.legacoop.coop/', level: 'national' },
    de: { name: 'DGRV', url: 'https://www.dgrv.de/', level: 'national' },
    pt: { name: 'CASES', url: 'https://cases.pt/', level: 'national' },
    at: { name: 'Österreichischer Genossenschaftsverband', url: 'https://genossenschaftsverband.at/', level: 'national' },
    be: { name: 'Febecoop', url: 'https://febecoop.be/', level: 'national' },
    bg: { name: 'Централен кооперативен съюз', nameEn: 'Central Cooperative Union', url: 'https://cks.bg/', level: 'national' },
    cy: { name: 'Υπηρεσία Εποπτείας και Ανάπτυξης Συνεργατικών Εταιρειών', nameEn: 'Cooperative Societies’ Supervision and Development Authority', url: 'https://www.gov.cy/cssda/', level: 'national' },
    fi: { name: 'Pellervo', url: 'https://pellervo.fi/', level: 'national' },
    ch: { name: 'Idée Coopérative', url: 'https://www.ideecooperative.ch/', level: 'national' },
    'eu-sce': { name: 'Cooperatives Europe', url: 'https://coopseurope.coop/', level: 'national' },
    nz: { name: 'Cooperative Business New Zealand', url: 'https://nz.coop/', level: 'national' },
    ar: { name: 'COOPERAR', url: 'https://cooperar.coop/', level: 'national' },
    jp: { name: 'Japan Co-operative Alliance', url: 'https://www.japan.coop/', level: 'national' },
    'in-mh': { name: 'National Cooperative Union of India', url: 'https://ncui.coop/', level: 'national' },
    'in-multi': { name: 'National Cooperative Union of India', url: 'https://ncui.coop/', level: 'national' },
    ph: { name: 'Cooperative Development Authority', url: 'https://cda.gov.ph/', level: 'national' },
    cz: { name: 'Družstevní Asociace ČR', nameEn: 'Cooperative Association of the Czech Republic', url: 'https://www.dacr.cz/', level: 'national' },
    dk: { name: 'Kooperationen', nameEn: 'Kooperationen (Danish co-operative federation)', url: 'https://www.kooperationen.dk/', level: 'national' },
    ee: { name: 'Ühistegevuse infoveeb (Eesti Maaülikool)', nameEn: 'Co-operative information portal (Estonian University of Life Sciences)', url: 'https://yhistegevus.emu.ee/', level: 'national' },
    ie: { name: 'Co-operatives Ireland', url: 'https://cooperatives.ie/', level: 'national' },
    hu: { name: 'Országos Szövetkezeti Tanács (OSZT)', nameEn: 'National Council of Cooperatives (OSZT)', url: 'https://oszt.hu/', level: 'national' },
    lu: { name: 'Union luxembourgeoise de l’économie sociale et solidaire (ULESS)', nameEn: 'Luxembourg Union of the Social and Solidarity Economy (ULESS)', url: 'https://www.uless.lu/', level: 'national' },
    mt: { name: 'Koperattivi Malta', url: 'https://www.koperattivimalta.org/', level: 'national' },
    nl: { name: 'Nationale Coöperatieve Raad (NCR)', nameEn: 'Dutch National Co-operative Council (NCR)', url: 'https://www.cooperatie.nl/', level: 'national' },
    pl: { name: 'Krajowa Rada Spółdzielcza', nameEn: 'National Cooperative Council of Poland', url: 'https://krs.org.pl/', level: 'national' },
    sk: { name: 'Družstevná únia Slovenskej republiky', nameEn: 'Cooperative Union of the Slovak Republic', url: 'https://www.dusr.sk/', level: 'national' },
    si: { name: 'Zadružna zveza Slovenije', nameEn: 'Cooperative Union of Slovenia', url: 'https://www.zzs.si/', level: 'national' },
    se: { name: 'Coompanion', url: 'https://coompanion.se/', level: 'national' },
    no: { name: 'Samvirkene', url: 'https://www.samvirkene.no/', level: 'national' },
    is: { name: 'Samband íslenskra samvinnufélaga', nameEn: 'Federation of Icelandic Cooperative Societies', url: 'https://www.samvinna.is/', level: 'national' },
    lv: { name: 'Latvijas Lauksaimniecības kooperatīvu asociācija', nameEn: 'Latvian Agricultural Cooperatives Association', url: 'https://llka.lv/', level: 'national' },
    lt: { name: 'Lietuvos kooperatyvų sąjunga (Lietkoopsąjunga)', nameEn: 'Lithuanian Union of Co-operative Societies (Lietkoopsąjunga)', url: 'https://www.lvks.lt/', level: 'national' },
    cl: { name: 'Confederación General de Cooperativas de Chile (Confecoop)', nameEn: 'General Confederation of Cooperatives of Chile', url: 'https://confecoop.cl/', level: 'national' },
    co: { name: 'Confederación de Cooperativas de Colombia (Confecoop)', nameEn: 'Confederation of Cooperatives of Colombia', url: 'https://confecoop.coop/', level: 'national' },
    pe: { name: 'Confederación Nacional de Cooperativas del Perú (Confenacoop)', nameEn: 'National Confederation of Cooperatives of Peru', url: 'https://confenacoope.com/', level: 'national' },
    ec: { name: 'Superintendencia de Economía Popular y Solidaria (SEPS)', nameEn: 'Superintendencia de Economía Popular y Solidaria (SEPS)', url: 'https://www.seps.gob.ec/', level: 'national' },
    uy: { name: 'Confederación Uruguaya de Entidades Cooperativas (CUDECOOP)', nameEn: 'Uruguayan Confederation of Cooperative Entities', url: 'https://www.cudecoop.coop/', level: 'national' },
    gh: { name: 'Ghana Co-operatives Council (GCC)', url: 'https://ghanaco-operativescouncil.org/', level: 'national' },
    ma: { name: 'Office du Développement de la Coopération (ODCO)', nameEn: 'Cooperative Development Office (ODCO)', url: 'https://www.odco.gov.ma/', level: 'national' },
    sn: { name: 'ICA-Afrique', nameEn: 'ICA-Africa', url: 'https://icaafrica.coop/', level: 'ica' },
    vn: { name: 'Liên minh Hợp tác xã Việt Nam', nameEn: 'Vietnam Cooperative Alliance', url: 'https://vca.org.vn/', level: 'national' },
    th: { name: 'สันนิบาตสหกรณ์แห่งประเทศไทย', nameEn: 'Cooperative League of Thailand', url: 'https://www.clt.or.th/', level: 'national' },
    sg: { name: 'Singapore National Co-operative Federation', url: 'https://www.sncf.coop/', level: 'national' },
  };

  function support(id) {
    id = String(id || '').toLowerCase();
    if (SUPPORT[id]) return SUPPORT[id];
    if (/^ca-/.test(id)) return CMC;
    if (/^us-/.test(id)) return NCBA;
    if (/^au(-|$)/.test(id)) return BCCM;
    return ICA;
  }

  /** Blocage des actifs : ce que la loi archivée impose ou exige (article cité). */
  var LOCK = {
    'ca-qc': { full: true, fr: 'À la dissolution ou à la conversion, l’actif qui reste après le paiement des dettes et le remboursement des parts va à une autre coopérative, à une fédération, à une confédération ou au Conseil québécois de la coopération et de la mutualité, jamais aux membres (Loi sur les coopératives, art. 183.10 et 183.11). La conversion en une autre forme de société exige les {maj} des voix exprimées, comme la dissolution.', en: 'On dissolution or conversion, the assets left after paying debts and repaying shares go to another co-operative, a federation, a confederation or the Conseil québécois de la coopération et de la mutualité, never to members (Cooperatives Act, ss. 183.10 and 183.11). Conversion into another type of company requires {maj} of votes cast, like dissolution.' },
    'ca-on': { fr: 'L’al. 162(2)c) de la Loi sur les sociétés coopératives permet d’inscrire ce blocage dans les statuts ; l’art. 171.2 l’impose pour une coopérative de logement sans but lucratif.', en: 'Clause 162(2)(c) of the Co-operative Corporations Act lets the articles provide this lock; s. 171.2 requires it for a non-profit housing co-operative.' },
    'ca-bc': { fr: 'L’art. 196 de la Cooperative Association Act permet d’inscrire ce blocage dans l’acte constitutif et de le rendre inaltérable ; les par. 178.1(4) et (5) l’imposent pour une coopérative de services communautaires.', en: 'Section 196 of the Cooperative Association Act lets the memorandum provide this lock and make it unalterable; s. 178.1(4) and (5) require it for a community service co-operative.' },
    'ca-fed': { fr: 'L’art. 122 de la Loi canadienne sur les coopératives permet d’inscrire ce blocage dans les statuts ; l’al. 354e) l’impose pour une coopérative d’habitation sans but lucratif.', en: 'Section 122 of the Canada Cooperatives Act lets the articles provide this lock; s. 354(e) requires it for a non-profit housing co-operative.' },
    fr: { fr: 'L’art. 19 de la loi n° 47-1775 impose ce blocage : l’actif net, après remboursement du capital versé, va à d’autres coopératives ou à une autre entreprise de l’économie sociale et solidaire.', en: 'Art. 19 of Law No. 47-1775 requires this lock: net assets, after repaying paid-up capital, go to other co-operatives or another social and solidarity economy enterprise.' },
    es: { fr: 'L’art. 75.2 de la Ley 27/1999 impose ce blocage : le fonds d’éducation et le reliquat ne sont pas partagés entre les membres.', en: 'Art. 75.2 of Law 27/1999 requires this lock: the education fund and the remainder are not shared among members.' },
    it: { fr: 'L’art. 2514 du Codice civile impose ce blocage aux coopératives à mutualité prépondérante, et l’art. 2545-undecies le maintient en cas de transformation.', en: 'Art. 2514 of the Civil Code requires this lock for co-operatives with prevalent mutuality, and art. 2545-undecies keeps it on conversion.' },
    'eu-sce': { fr: 'L’art. 75 du règlement (CE) n° 1435/2003 impose ce blocage : l’actif net est attribué selon le principe de dévolution désintéressée.', en: 'Art. 75 of Regulation (EC) No 1435/2003 requires this lock: net assets are distributed on the principle of disinterested distribution.' },
    cz: { fr: 'Le § 38(3) de la loi n° 90/2012 Sb. permet aux statuts d’écarter le partage du reliquat : ce blocage est donc inscrit dans les statuts. Pour une coopérative sociale, le § 772 l’impose.', en: '§ 38(3) of Act No. 90/2012 Coll. lets the statutes set aside sharing of the remainder, so this lock is written into the statutes. For a social co-operative, § 772 requires it.' },
    dk: { fr: 'Le § 19 h de l’erhvervsvirksomhedsloven permet d’adopter l’aktivsikring, une réserve liée qui ne peut pas être distribuée aux membres ; la décision est unanime et irrévocable, sous le contrôle de l’Erhvervsstyrelsen (§ 19 i). Ce blocage est donc inscrit dans les statuts.', en: '§ 19 h of the erhvervsvirksomhedsloven lets a co-operative adopt aktivsikring, a bound reserve that cannot be distributed to members; the decision is unanimous and irrevocable, supervised by the Erhvervsstyrelsen (§ 19 i). This lock is therefore written into the articles.' },
    ee: { fr: 'Le § 89(1) du Tulundusühistuseadus partage le reliquat selon les parts « sauf disposition contraire des statuts », et le § 90 permet de le remettre à la municipalité : ce blocage est donc inscrit dans les statuts.', en: '§ 89(1) of the Tulundusühistuseadus shares the remainder by share “unless the statutes provide otherwise”, and § 90 lets it go to the municipality, so this lock is written into the statutes.' },
    gr: { fr: 'L’art. 10(2) de la loi n° 1667/1986 partage le reliquat entre les membres sauf disposition contraire des statuts : ce blocage est donc inscrit dans les statuts.', en: 'Art. 10(2) of Law 1667/1986 shares the remainder among members unless the statutes provide otherwise, so this lock is written into the statutes.' },
    ie: { fr: 'Les règles de la société fixent l’affectation des biens à la dissolution, et l’acte de dissolution s’y conforme (art. 10, annexe II, art. 58 et 61 de l’Industrial and Provident Societies Act 1893) : ce blocage est donc inscrit dans les règles.', en: 'The society’s rules set how property is applied on dissolution, and the instrument of dissolution follows them (s. 10, Schedule II, ss. 58 and 61 of the Industrial and Provident Societies Act 1893), so this lock is written into the rules.' },
    hu: { fr: 'Le § 3:334(2) du Code civil hongrois impose ce blocage pour le fonds communautaire (közösségi alap) : en cas de transformation en société commerciale ou de dissolution sans successeur, après paiement des créanciers, il va à l’organisme désigné par les statuts.', en: '§ 3:334(2) of the Hungarian Civil Code requires this lock for the community fund (közösségi alap): on conversion into a business company or dissolution without a successor, after creditors are paid, it goes to the organisation named in the statutes.' },
    lu: { fr: 'L’art. 812-6 de la loi du 10 août 1915 interdit de distribuer les éléments financés par des fonds publics et limite l’associé sortant à la valeur nominale de ses parts : ce blocage est inscrit dans les statuts (art. 811-3).', en: 'Art. 812-6 of the law of 10 August 1915 bars distributing items funded by public money and limits a leaving member to the nominal value of shares; this lock is written into the statutes (art. 811-3).' },
    mt: { fr: 'L’art. 105(3) de la Co-operative Societies Act impose ce blocage : les sommes restant après la liquidation ne sont pas partagées entre les membres et sont versées au compte de liquidation des coopératives.', en: 'Art. 105(3) of the Co-operative Societies Act requires this lock: moneys remaining after winding up are not divided among members and go to the Co-operative Societies Liquidation Account.' },
    nl: { fr: 'L’art. 2:23b(1) du Burgerlijk Wetboek attribue le boni de liquidation à ceux que désignent les statuts, à défaut aux membres : ce blocage est donc inscrit dans les statuts.', en: 'Art. 2:23b(1) of the Burgerlijk Wetboek gives the liquidation surplus to those named in the statutes, otherwise to the members, so this lock is written into the statutes.' },
    pl: { fr: 'L’art. 125 § 5 du Prawo spółdzielcze affecte le reliquat aux fins fixées par la dernière assemblée générale : ce blocage est donc inscrit dans les statuts et repris dans la résolution de liquidation.', en: 'Art. 125 § 5 of the Cooperative Law gives the remainder to the purposes set by the last general meeting, so this lock is written into the statutes and carried into the winding-up resolution.' },
    sk: { fr: 'Le § 259(3) de l’Obchodný zákonník partage le boni de liquidation selon les statuts : ce blocage est donc inscrit dans les statuts. Le § 235(2) interdit déjà de partager le fonds indivisible pendant la vie de la coopérative.', en: '§ 259(3) of the Commercial Code shares the liquidation balance as the statutes set, so this lock is written into the statutes. § 235(2) already bars sharing the indivisible fund while the co-operative exists.' },
    si: { fr: 'L’art. 48 du Zakon o zadrugah partage le reliquat entre les membres sauf si les règles de la coopérative lui donnent une autre destination (art. 6, point 15) : ce blocage est donc inscrit dans les règles.', en: 'Art. 48 of the Cooperatives Act shares the remainder among members unless the co-operative rules give it another purpose (art. 6, point 15), so this lock is written into the rules.' },
    se: { fr: 'Le chap. 3, § 1, point 10 de la lag (2018:672) om ekonomiska föreningar exige que les statuts fixent la répartition des actifs restants à la dissolution : ce blocage est donc inscrit dans les statuts.', en: 'Chapter 3, section 1, point 10 of the Economic Associations Act (2018:672) requires the statutes to set how remaining assets are shared on dissolution, so this lock is written into the statutes.' },
    no: { fr: 'Le § 135(4) de la samvirkelova affecte le reliquat, après remboursement des parts, à des fins coopératives ou d’intérêt général ; le § 135(5) permet aux statuts d’y déroger : ce blocage est donc inscrit dans les statuts.', en: 'Section 135(4) of the Co-operatives Act gives the remainder, after shares are repaid, to co-operative or public-benefit purposes; section 135(5) lets the statutes depart from this, so this lock is written into the statutes.' },
    is: { fr: 'L’art. 5, point 12 des Lög um samvinnufélög exige que les statuts fixent la disposition des actifs à la dissolution ; l’art. 65 réserve déjà le reliquat d’une grande coopérative à une fondation d’intérêt public : ce blocage est donc inscrit dans les statuts.', en: 'Article 5, point 12 of the Cooperative Societies Act requires the statutes to set how assets are disposed of on dissolution; article 65 already gives a large co-operative’s remainder to a public-benefit foundation, so this lock is written into the statutes.' },
    lv: { fr: 'L’art. 82(1) du Kooperatīvo sabiedrību likums partage l’actif restant entre les membres, sauf si les documents constitutifs en disposent autrement : ce blocage est donc inscrit dans les statuts.', en: 'Section 82(1) of the Cooperative Societies Law shares remaining assets among members unless the founding documents provide otherwise, so this lock is written into the statutes.' },
    lt: { fr: 'L’art. 21(5)(8) répartit le reliquat selon les statuts en tenant compte du pajus, et l’art. 12(1) permet que le capital propre, hors apports de parts, soit indivisible : ce blocage est donc inscrit dans les statuts.', en: 'Art. 21(5)(8) shares the remainder as the statutes provide, taking the share (pajus) into account, and art. 12(1) lets own capital other than share contributions be indivisible, so this lock is written into the statutes.' },
    cl: { fr: 'L’art. 40 du DFL N° 5 partage les réserves légales entre les membres à la liquidation ; seule la part issue de dons suit l’objet prévu par les statuts : ce blocage est donc limité à cette part et inscrit dans les statuts.', en: 'Art. 40 of DFL No. 5 shares legal reserves among members on liquidation; only the donation-funded portion follows the purpose the statutes set, so this lock is limited to that portion and written into the statutes.' },
    co: { fr: 'Les art. 4 et 121 de la Ley 79 de 1988 imposent ce blocage : les réserves sont indivisibles et le reliquat va à l’organisme prévu par les statuts ou à un fonds de recherche coopérative.', en: 'Art. 4 and art. 121 of Law 79 of 1988 require this lock: reserves are indivisible and the remainder goes to the body the statutes name or to a co-operative research fund.' },
    pe: { fr: 'Les art. 44 et 55, point 3, de la Ley General de Cooperativas imposent ce blocage : la réserve n’est pas partagée et le solde net final va à l’éducation coopérative, par la fédération nationale ou la Confenacoop.', en: 'Art. 44 and art. 55, point 3, of the General Law on Cooperatives require this lock: the reserve is not shared and the final net balance goes to co-operative education through the national federation or Confenacoop.' },
    ec: { fr: 'L’art. 50 de la LOEPS impose ce blocage : le Fondo Irrepartible de Reserva Legal n’est jamais partagé entre les membres, même en liquidation ; le solde va aux objectifs fixés par les statuts (art. 64).', en: 'Art. 50 of the LOEPS requires this lock: the Fondo Irrepartible de Reserva Legal is never shared among members, even on liquidation; the balance goes to the objectives set in the statutes (art. 64).' },
    uy: { fr: 'Les art. 8(7), 74 et 97 de la Ley 18.407 imposent ce blocage : les réserves sont irrépartissables et le reliquat va à l’INACOOP.', en: 'Art. 8(7), art. 74 and art. 97 of Law 18.407 require this lock: reserves cannot be distributed and the remainder goes to INACOOP.' },
    gh: { fr: 'Le Co-operative Societies Act, 1968 ne fixe pas la destination de l’actif restant : le liquidateur le répartit selon un plan approuvé par le registraire (s. 58(l)). Ce blocage est donc inscrit dans les statuts.', en: 'The Co-operative Societies Act, 1968 sets no destination for remaining assets: the liquidator distributes them under a scheme the registrar approves (s. 58(l)), so this lock is written into the by-laws.' },
    ma: { fr: 'L’art. 84 de la loi n° 112-12 impose ce blocage : le boni de liquidation va à une coopérative, à l’union ou, à défaut, à la fédération nationale.', en: 'Art. 84 of Law No. 112-12 requires this lock: the liquidation surplus goes to a co-operative, the union or, failing that, the national federation.' },
    sn: { fr: 'Les art. 116, 182 et 196 de l’Acte uniforme OHADA imposent ce blocage : les réserves ne sont pas partagées et le boni de liquidation va à d’autres coopératives ou à des organismes de promotion coopérative.', en: 'Art. 116, 182 and 196 of the OHADA Uniform Act require this lock: reserves are not shared and the liquidation surplus goes to other co-operatives or co-operative promotion bodies.' },
    vn: { fr: 'La loi n° 17/2023/QH15 ne prévoit pas ce blocage : après les dettes, le reste est partagé entre les membres selon leur apport, et seuls les biens indivisibles issus d’une aide de l’État sont remis à l’État (art. 101). Ce blocage est donc inscrit dans les statuts, dans les limites de la loi.', en: 'Law No. 17/2023/QH15 does not require this lock: after debts, the remainder is shared among members by capital, and only indivisible assets funded by state support go to the state (art. 101). This lock is therefore written into the by-laws, within the limits of the law.' },
    th: { fr: 'L’art. 86 de la loi thaïlandaise sur les coopératives B.E. 2542 prévoit, après le paiement des dettes, le remboursement des parts dans la limite du capital versé, puis les dividendes et les ristournes ; le reste est transféré à une autre coopérative ou à la Ligue des coopératives de Thaïlande.', en: 'Section 86 of the Thai Co-operatives Act B.E. 2542 provides that, after debts are paid, shares are repaid up to the paid-up capital, followed by dividends and patronage refunds; any remainder is transferred to another co-operative or to the Cooperative League of Thailand.' },
    'ca-nl': { fr: 'Comme l’exige l’art. 115(5) de la Co-operatives Act, après les dettes et le remboursement des sommes dues aux membres, y compris le capital social versé, le reliquat va à un organisme sans but lucratif ou une coopérative à but charitable, à une coopérative aux objets semblables ou à un fonds de développement coopératif.', en: 'As s. 115(5) of the Co-operatives Act requires, after debts and the return of members’ funds, including original share capital, the remainder goes to a charitable or benevolent non-profit or co-operative, a co-operative with similar objects, or a co-operative development fund.' },
    'ca-ns': { fr: 'Pour une association sans but lucratif, l’art. 61G de la Co-operative Associations Act impose que le reliquat aille à un organisme sans but lucratif (fraternel, caritatif, communautaire ou de développement), que les statuts peuvent désigner. Pour les autres associations, ce blocage figure dans les statuts constitutifs.', en: 'For a non-profit association, s. 61G of the Co-operative Associations Act requires the remainder to go to a fraternal, charitable, community, developmental or other non-profit organization, which the articles or by-laws may name. For other associations, this lock is written into the articles.' },
    'ca-nb': { fr: 'La loi répartit par défaut le reliquat entre les membres « sous réserve des statuts et des règlements » (par. 97(11)d) de la Loi sur les coopératives) : ce blocage est donc inscrit dans les statuts constitutifs.', en: 'By default the law shares the remainder among members “subject to its articles and by-laws” (s. 97(11)(d) of the Cooperatives Act), so this lock is written into the articles.' },
    'ca-pe': { fr: 'La résolution de dissolution soumise à l’inspecteur (art. 43 de la Co-operative Associations Act) applique ce blocage.', en: 'The dissolution resolution submitted to the inspector (s. 43 of the Co-operative Associations Act) applies this lock.' },
    'ca-nu': { fr: 'La résolution de dissolution précise la destination du surplus non réparti (al. 32(3)e) de la Loi sur les associations coopératives) et applique ce blocage.', en: 'The dissolution resolution states the disposition of any undistributed surplus (s. 32(3)(e) of the Co-operative Associations Act) and applies this lock.' },
    'ca-nt': { fr: 'La résolution de dissolution précise la destination du surplus non réparti (al. 32(3)e) de la Loi sur les associations coopératives) et applique ce blocage.', en: 'The dissolution resolution states the disposition of any undistributed surplus (s. 32(3)(e) of the Co-operative Associations Act) and applies this lock.' },
    'ca-yt': { fr: 'La liquidation suit la partie 17 de la Loi sur les sociétés par actions (art. 28 de la Loi sur les associations coopératives) : ce blocage est donc inscrit dans l’acte constitutif.', en: 'Liquidation follows Part 17 of the Business Corporations Act (s. 28 of the Cooperative Associations Act), so this lock is written into the memorandum.' },
    at: { fr: 'Le § 48 de la Genossenschaftsgesetz permet aux statuts d’écarter le partage du reliquat entre les membres : ce blocage est donc inscrit dans les statuts.', en: '§ 48 of the Genossenschaftsgesetz lets the statutes exclude sharing the remainder among members, so this lock is written into the statutes.' },
    be: { fr: 'Pour une coopérative agréée, l’art. 8:4 du Code des sociétés et des associations permet ce blocage dans les statuts ; pour une entreprise sociale agréée, l’art. 8:5, § 1er, 3° l’impose (reliquat affecté à une fin conforme à l’objet).', en: 'For an accredited co-operative, art. 8:4 of the Companies and Associations Code allows this lock in the articles; for an accredited social enterprise, art. 8:5 §1 3° requires it (remainder used for a purpose in line with its object).' },
    bg: { fr: 'L’art. 48 de la Loi sur les coopératives permet aux statuts de régler le sort du reliquat : ce blocage est donc inscrit dans les statuts.', en: 'Art. 48 of the Cooperatives Act lets the statutes govern the remainder, so this lock is written into the statutes.' },
    hr: { fr: 'L’art. 47 du Zakon o zadrugama impose ce blocage : le reliquat n’est pas partagé entre les membres.', en: 'Art. 47 of the Zakon o zadrugama requires this lock: the remainder is not shared among members.' },
    ug: { full: true, membersShare: true, fr: 'Le s. 136(3) du Cooperative Societies Act (chapitre 107) répartit le surplus de liquidation entre les membres selon leurs opérations avec la société, ou à défaut selon leur capital ; s’il est impossible de le répartir, il va au fonds central que fixe le registraire. Les statuts ne peuvent pas l’écarter : la réserve reste indivisible tant que la coopérative fonctionne. La conversion en un autre type de société exige les {maj} des voix.', en: 'Section 136(3) of the Cooperative Societies Act (Chapter 107) distributes the liquidation surplus among members in proportion to their business with the society, or else to their share capital; if that is impracticable, it goes to a central fund the Registrar determines. The by-laws cannot set this aside: the reserve stays indivisible while the co-operative operates. Conversion into another type of company requires {maj} of the votes.' },
    mw: { full: true, membersShare: true, fr: 'Le s. 82(3) du Cooperative Societies Act (chapitre 47:02) répartit le surplus de liquidation entre les membres selon leurs opérations avec la société, ou à défaut selon leur capital ; s’il est impossible de le répartir, il va au Fonds. Les statuts ne peuvent pas l’écarter : la réserve reste indivisible tant que la coopérative fonctionne. La conversion en un autre type de société exige les {maj} des voix.', en: 'Section 82(3) of the Cooperative Societies Act (Chapter 47:02) distributes the liquidation surplus among members in proportion to their business with the society, or else to their share capital; if that is impracticable, it goes into the Fund. The by-laws cannot set this aside: the reserve stays indivisible while the co-operative operates. Conversion into another type of company requires {maj} of the votes.' },
    mu: { fr: 'Le s. 100(1)(j) du Co-operatives Act 2016 impose ce blocage : après les dettes et le remboursement des parts, le solde va au Co-operative Development Fund.', en: 'Section 100(1)(j) of the Co-operatives Act 2016 requires this lock: after debts and repayment of shares, the balance goes to the Co-operative Development Fund.' },
    my: { full: true, fr: 'Le s. 79(4) du Co-operative Societies Act 1993 (Act 502) impose ce blocage : après les frais, les dettes et le remboursement des parts, le solde va au Co-operative Central Fund ; le fonds de réserve statutaire est indivisible (s. 57(1D)).', en: 'Section 79(4) of the Co-operative Societies Act 1993 (Act 502) requires this lock: after costs, debts and repayment of shares, the balance goes to the Co-operative Central Fund; the statutory reserve fund is indivisible (s. 57(1D)).' },
    vu: { full: true, fr: 'Le s. 46(3) du Co-operative Societies Act [CAP. 152] impose ce blocage : après les frais, les dettes et le remboursement des parts, le surplus n’est pas partagé entre les membres ; il va à l’objet coopératif nommé dans les statuts.', en: 'Section 46(3) of the Co-operative Societies Act [CAP. 152] requires this lock: after costs, liabilities and repayment of share capital, the surplus is not divided among members; it goes to the co-operative object named in the by-laws.' },
    to: { full: true, fr: 'Le s. 50(3) du Co-operative Societies Act (CAP. 17.02) impose ce blocage : après les frais, les dettes et le remboursement des parts, le surplus n’est pas partagé entre les membres ; il va à l’objet coopératif nommé dans les statuts.', en: 'Section 50(3) of the Co-operative Societies Act (CAP. 17.02) requires this lock: after costs, liabilities and repayment of share capital, the surplus is not divided among members; it goes to the co-operative object named in the by-laws.' },
    sb: { full: true, fr: 'Le s. 42(3) du Co-operative Societies Act [Cap 164] impose ce blocage : après les frais, les dettes et le remboursement des parts, le surplus est affecté par le registraire à un but coopératif ; il n’est pas partagé entre les membres.', en: 'Section 42(3) of the Co-operative Societies Act [Cap 164] requires this lock: after costs, liabilities and repayment of share capital, the surplus is used by the Registrar for a co-operative purpose; it is not shared among members.' },
    cy: { fr: 'L’art. 49(3) de la loi 22/1985 impose ce blocage : le reliquat n’est pas partagé ; il va à l’objet prévu par les statuts ou, à défaut, à une nouvelle coopérative de la même région.', en: 'Art. 49(3) of Law 22/1985 requires this lock: the remainder is not shared; it goes to the purpose set in the by-laws or, failing that, to a new society in the same area.' },
  };

  /** Alias de juridiction (qc → ca-qc) : sans cela, la règle légale du territoire était ignorée. */
  function canonicalId(id) {
    id = String(id || '').toLowerCase();
    if (LAW[id] || LOCK[id] || SUPPORT[id]) return id;
    var PL = G.MutuaPackLoader;
    if (!PL && typeof require === 'function') { try { PL = require('../pack-loader.js'); } catch (e) { PL = null; } }
    var r = PL && PL.resolveLeafId ? String(PL.resolveLeafId(id) || '').toLowerCase() : id;
    // On ne garde l'alias que s'il mène à une règle connue (au-qld reste au-qld).
    return (r && (LAW[r] || LOCK[r] || SUPPORT[r])) ? r : id;
  }

  function resolve(id, overrides) {
    id = canonicalId(id);
    var o = overrides || {};
    var law = LAW[id] || null;
    var lawPct = law ? law.pct : 0;
    var wanted = Number(o.reservePct);
    if (!isFinite(wanted) || wanted <= 0) wanted = DEFAULTS.reservePct;
    var pct = Math.max(wanted, lawPct, DEFAULTS.reservePct);
    var years = Number(o.redemptionYears);
    if (!isFinite(years) || years < 1) years = DEFAULTS.redemptionYears;
    years = Math.min(Math.round(years), DEFAULTS.redemptionYears);
    var cap = law && law.noCap ? 'none' : law && law.capByLaw ? 'law' : (law && law.capToCapital ? 'capital' : 'half');
    return {
      jurisdiction: id,
      reservePct: pct,
      reserveMinPct: Math.max(lawPct, DEFAULTS.reservePct),
      reserveCap: cap,
      lawRef: law ? law.ref : null,
      lawRaisesReserve: lawPct > DEFAULTS.reservePct,
      redemptionYears: years,
      redemptionCapPct: DEFAULTS.redemptionCapPct,
      conversionMajority: DEFAULTS.conversionMajority,
      boardTrainingMonths: DEFAULTS.boardTrainingMonths,
      agmMonths: DEFAULTS.agmMonths,
      support: support(id),
      assetLockLaw: LOCK[id] || null,
    };
  }

  function reserveSentence(s, fr) {
    var base = DI.pickF(fr, 'Each year, at least {pct}% of the surplus goes to an indivisible reserve', { pct: s.reservePct });
    var cap = s.reserveCap === 'none'
      ? (DI.pick(fr, ', whatever its amount'))
      : s.reserveCap === 'law'
        ? (DI.pick(fr, ', following the thresholds set by law'))
      : s.reserveCap === 'capital'
        ? (DI.pick(fr, ', until it equals the share capital'))
        : (DI.pick(fr, ', until it reaches 50% of the share capital'));
    var tail = s.assetLockLaw && s.assetLockLaw.membersShare ? DI.pick(fr, '. It is not shared among members while the co-operative operates.') : DI.pick(fr, '. It is never shared among members.');
    var law = s.lawRef ? DI.pickF(fr, ' (legal minimum: {ref})', { ref: fr ? s.lawRef.fr : (s.lawRef[DI.lang] || DI.pick(fr, s.lawRef.en)) }) : '';
    return base + cap + law + tail;
  }

  function redemptionSentence(s, fr) {
    return DI.pickF(fr, s.redemptionYears > 1
      ? 'Shares are repaid at par value within at most {y} years. At most {pct}% of the share capital is redeemed per financial year. The board suspends redemptions if the co-operative’s solvency is at risk.'
      : 'Shares are repaid at par value within at most {y} year. At most {pct}% of the share capital is redeemed per financial year. The board suspends redemptions if the co-operative’s solvency is at risk.', { y: s.redemptionYears, pct: s.redemptionCapPct });
  }

  function assetLockSentence(s, fr) {
    var maj = fr ? s.conversionMajority : (s.conversionMajority === '3/4' ? DI.pick(fr, 'three quarters') : s.conversionMajority);
    if (s.assetLockLaw && s.assetLockLaw.full) {
      var txt = fr ? s.assetLockLaw.fr : (s.assetLockLaw[DI.lang] || DI.pick(fr, s.assetLockLaw.en));
      return txt.replace('{maj}', fr ? 'trois quarts' : maj);
    }
    return DI.pickF(fr, 'On dissolution or conversion, the net assets left after paying debts and repaying shares go to another co-operative, a federation or a non-profit with the same mission, never to members. Conversion into another type of company requires {maj} of votes cast, like dissolution.', { maj: maj }) + (s.assetLockLaw ? ' ' + (fr ? s.assetLockLaw.fr : DI.pick(fr, s.assetLockLaw.en)) : '');
  }

  function summaryLine(s, fr) {
    return DI.pickF(fr, s.redemptionYears > 1 ? 'Reserve: {pct}% · Share redemption over {y} years' : 'Reserve: {pct}% · Share redemption over {y} year', { pct: s.reservePct, y: s.redemptionYears });
  }

  return {
    DEFAULTS: DEFAULTS, LAW: LAW, SUPPORT: SUPPORT,
    resolve: resolve, support: support,
    reserveSentence: reserveSentence, redemptionSentence: redemptionSentence,
    assetLockSentence: assetLockSentence, summaryLine: summaryLine,
  };
});

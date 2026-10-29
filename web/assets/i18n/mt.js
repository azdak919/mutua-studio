/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (mt), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.mt = {
    "Start a co-operative": "Waqqaf kooperattiva",
    "Loading the legal module…": "Qed jitella’ l-modulu legali…",
    "Where and what form?": "Fejn u f’liema forma?",
    "Your project and its purpose": "Il-proġett tiegħek u l-iskop tiegħu",
    "Members and shares": "Membri u ishma",
    "Board and protections": "Bord u salvagwardji",
    "Check and download": "Iċċekkja u niżżel",
    "Registered office (city) *": "Uffiċċju reġistrat (belt) *",
    "Region *": "Reġjun *",
    "Document language": "Lingwa tad-dokument",
    "Main language of the document": "Il-lingwa ewlenija tad-dokument",
    "Second language (optional)": "It-tieni lingwa (mhux obbligatorja)",
    "Add an English version (annex)": "Żid verżjoni bl-Ingliż (anness)",
    "Add a French version (annex)": "Żid verżjoni bil-Franċiż (anness)",
    "Co-operative type": "Tip ta’ kooperattiva",
    "Your project": "Il-proġett tiegħek",
    "Co-op name *": "Isem il-kooperattiva *",
    "Purpose of the co-operative": "L-iskop tal-kooperattiva",
    "Who are the members?": "Min huma l-membri?",
    "Member composition": "Kompożizzjoni tal-membri",
    "Shares and fiscal year": "Ishma u sena finanzjarja",
    "Fiscal year end": "Tmiem is-sena finanzjarja",
    "Board of directors": "Bord tad-diretturi",
    "Board size": "Daqs tal-bord",
    "Members’ meeting": "Laqgħa ġenerali tal-membri",
    "Term length": "Tul tal-mandat",
    "Your answers": "It-tweġibiet tiegħek",
    "Your document": "Id-dokument tiegħek",
    "Download PDF": "Niżżel PDF",
    "Download ODT": "Niżżel ODT",
    "Other formats": "Formati oħra",
    "Document preview": "Dehra minn qabel tad-dokument",
    "Close": "Agħlaq",
    "Edit": "Editja",
    "Back": "Lura",
    "Continue": "Kompli",
    "Home": "Paġna ewlenija",
    "Language": "Lingwa",
    "Dark mode": "Modalità skura",
    "Light mode": "Modalità ċara",
    "Worker co-operative": "Kooperattiva tal-ħaddiema",
    "Consumer / user co-operative": "Kooperattiva tal-konsumaturi / utenti",
    "Multi-stakeholder co-operative": "Kooperattiva b’diversi gruppi ta’ membri",
    "Producer co-operative": "Kooperattiva tal-produtturi",
    "Housing co-operative": "Kooperattiva tad-djar",
    "Other co-operative form": "Forma kooperattiva oħra",
    "Project summary": "Sommarju tal-proġett",
    "Start a co-operative | Mutua": "Waqqaf kooperattiva | Mutua",
    "Continue →": "Kompli →",
    "← Back": "← Lura",
    "← Home": "← Paġna ewlenija"
  };
  var STEP = "Pass {a} minn {b}";
  R.mt = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Post",
    "Change": "Biddel",
    "Which legal form matches your project?": "Liema forma legali taqbel mal-proġett tiegħek?",
    "Members work in the co-operative.": "Il-membri jaħdmu fil-kooperattiva.",
    "Members use the co-operative's goods or services.": "Il-membri jużaw il-prodotti jew is-servizzi tal-kooperattiva.",
    "Several member classes share governance.": "Diversi gruppi ta’ membri jaqsmu t-tmexxija.",
    "Members are independent producers using shared services.": "Il-membri huma produtturi indipendenti li jużaw servizzi komuni.",
    "Local statute may define additional forms.": "Il-liġi lokali tista’ tipprevedi forom oħra.",
    "Skip to the active question": "Mur għall-mistoqsija attwali"
  });
  R.mt.push([/^View the (\d+) steps$/, function (_, n) { return "Ara l-{n} passi".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).mt = {"questions": {"members": {"label": "Min se jkunu l-membri tal-kooperattiva?", "options": {"workers": "In-nies li jaħdmu fiha", "users": "In-nies li jixtru jew jużaw il-prodotti jew is-servizzi tagħha għalihom infushom", "producers": "Produtturi, artiġjani jew negozji li jgħaqqdu l-attivitajiet tagħhom", "mixed": "Diversi minn dawn il-gruppi flimkien"}}, "work": {"label": "Il-membri se jaħdmu fil-kooperattiva?", "options": {"most": "Iva, se jkun ix-xogħol ewlieni tagħhom", "some": "Xi wħud biss", "no": "Le"}}, "purpose": {"label": "X’inhu l-iskop ewlieni tal-proġett?", "options": {"jobs": "Noħolqu jew inżommu impjiegi tajbin", "access": "Nagħtu aċċess għal prodotti jew servizzi bi prezz ġust", "market": "Nixtru, nipproċessaw jew inbigħu flimkien għan-negozji tagħna", "community": "Nilqgħu bżonn fil-komunità"}}, "groups": {"label": "Kemm gruppi b’interessi differenti se jieħdu sehem fid-deċiżjonijiet?", "options": {"one": "Grupp wieħed biss", "several": "Tnejn jew aktar (pereżempju ħaddiema u utenti)"}}, "surplus": {"label": "Jekk is-sena tagħlaq b’surplus, kif għandu jinqasam prinċipalment?", "options": {"work": "Skont ix-xogħol li kkontribwixxa kull membru", "purchases": "Skont ix-xiri ta’ kull membru", "volume": "Skont il-kwantitajiet li kull membru wassal jew biegħ", "mission": "L-aktar jerġa’ jiġi investit fil-missjoni"}}, "capital": {"label": "Min se jipprovdi prinċipalment il-kapital tal-bidu?", "options": {"workers": "Il-ħaddiema", "users": "L-utenti", "businesses": "In-negozji membri", "mixed": "Diversi sorsi, inklużi sħab"}}, "supporters": {"label": "Is-sħab (kunsill lokali, organizzazzjonijiet, investituri soċjali) iridu jsiru membri?", "options": {"yes": "Iva", "no": "Le"}}, "existing": {"label": "Il-ħaddiema prinċipalment iridu jixtru flimkien sehem fil-kumpanija li timpjegahom?", "options": {"yes": "Iva", "no": "Le"}}}, "ui": {"alternative": "Għażla oħra", "choose": "Agħżel dan it-tip", "hubGo": "Ikteb l-istatut b’dan it-tip", "hubTitle": "Liema tip ta’ kooperattiva?", "incomplete": "Jekk jogħġbok wieġeb il-mistoqsijiet kollha.", "intro": "Wieġeb ftit mistoqsijiet sempliċi. Tista’ dejjem tbiddel it-tip aktar tard.", "recommended": "Tip rakkomandat", "restart": "Erġa’ ibda", "submit": "Ara r-rakkomandazzjoni", "title": "Ma nafx liema tip nagħżel"}, "why": {"worker": "It-tweġibiet tiegħek ipoġġu x-xogħol tal-membri fiċ-ċentru: huma jieħdu d-deċiżjonijiet u jaqsmu s-surplus skont ix-xogħol tagħhom. Il-forma “{type}” hija maħsuba għal dan.", "consumer": "Il-membri tiegħek huma l-aktar dawk li jużaw il-prodotti jew is-servizzi, u s-surplus jerġa’ lura għandhom skont ix-xiri tagħhom. Il-forma “{type}” taqbel ma’ dan il-mudell.", "multi_stakeholder": "Diversi gruppi b’interessi differenti jaqsmu l-proġett u d-deċiżjonijiet. Il-forma “{type}” tlaqqagħhom f’kooperattiva waħda.", "producer": "Il-membri tiegħek huma produtturi jew negozji li jgħaqqdu l-attivitajiet, u s-surplus isegwi l-kwantitajiet ta’ kull wieħed. Il-forma “{type}” tilqa’ dan il-bżonn.", "worker_shareholder": "Il-ħaddiema jridu jippossjedu flimkien sehem fil-kumpanija li timpjegahom. Il-forma “{type}” hija mibnija għal dan."}};
})();

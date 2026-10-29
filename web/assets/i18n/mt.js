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
})();

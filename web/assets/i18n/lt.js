/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (lt), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.lt = {
    "Start a co-operative": "Įsteigti kooperatyvą",
    "Loading the legal module…": "Įkeliamas teisinis modulis…",
    "Where and what form?": "Kur ir kokia forma?",
    "Your project and its purpose": "Jūsų projektas ir jo tikslas",
    "Members and shares": "Nariai ir pajai",
    "Board and protections": "Valdyba ir apsaugos",
    "Check and download": "Patikrinti ir atsisiųsti",
    "Registered office (city) *": "Buveinė (miestas) *",
    "Region *": "Apskritis *",
    "Document language": "Dokumento kalba",
    "Main language of the document": "Pagrindinė dokumento kalba",
    "Second language (optional)": "Antra kalba (neprivaloma)",
    "Add an English version (annex)": "Pridėti anglišką versiją (priedas)",
    "Add a French version (annex)": "Pridėti prancūzišką versiją (priedas)",
    "Co-operative type": "Kooperatyvo rūšis",
    "Your project": "Jūsų projektas",
    "Co-op name *": "Kooperatyvo pavadinimas *",
    "Purpose of the co-operative": "Kooperatyvo tikslas",
    "Who are the members?": "Kas yra nariai?",
    "Member composition": "Narių sudėtis",
    "Shares and fiscal year": "Pajai ir finansiniai metai",
    "Fiscal year end": "Finansinių metų pabaiga",
    "Board of directors": "Valdyba",
    "Board size": "Valdybos dydis",
    "Members’ meeting": "Visuotinis narių susirinkimas",
    "Term length": "Kadencijos trukmė",
    "Your answers": "Jūsų atsakymai",
    "Your document": "Jūsų dokumentas",
    "Download PDF": "Atsisiųsti PDF",
    "Download ODT": "Atsisiųsti ODT",
    "Other formats": "Kiti formatai",
    "Document preview": "Dokumento peržiūra",
    "Close": "Uždaryti",
    "Edit": "Redaguoti",
    "Back": "Atgal",
    "Continue": "Tęsti",
    "Home": "Pradžia",
    "Language": "Kalba",
    "Dark mode": "Tamsus režimas",
    "Light mode": "Šviesus režimas",
    "Worker co-operative": "Darbuotojų kooperatyvas",
    "Consumer / user co-operative": "Vartotojų / naudotojų kooperatyvas",
    "Multi-stakeholder co-operative": "Kelių narių grupių kooperatyvas",
    "Producer co-operative": "Gamintojų kooperatyvas",
    "Housing co-operative": "Būsto kooperatyvas",
    "Other co-operative form": "Kita kooperatyvo forma",
    "Project summary": "Projekto santrauka",
    "Start a co-operative | Mutua": "Įsteigti kooperatyvą | Mutua",
    "Continue →": "Tęsti →",
    "← Back": "← Atgal",
    "← Home": "← Pradžia"
  };
  var STEP = "{a} žingsnis iš {b}";
  R.lt = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

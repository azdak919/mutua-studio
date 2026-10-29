/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (lv), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.lv = {
    "Start a co-operative": "Dibināt kooperatīvu",
    "Loading the legal module…": "Ielādē juridisko moduli…",
    "Where and what form?": "Kur un kādā formā?",
    "Your project and its purpose": "Jūsu projekts un tā mērķis",
    "Members and shares": "Biedri un daļas",
    "Board and protections": "Valde un aizsardzības",
    "Check and download": "Pārbaudīt un lejupielādēt",
    "Registered office (city) *": "Juridiskā adrese (pilsēta) *",
    "Region *": "Reģions *",
    "Document language": "Dokumenta valoda",
    "Main language of the document": "Dokumenta galvenā valoda",
    "Second language (optional)": "Otrā valoda (pēc izvēles)",
    "Add an English version (annex)": "Pievienot angļu versiju (pielikums)",
    "Add a French version (annex)": "Pievienot franču versiju (pielikums)",
    "Co-operative type": "Kooperatīva veids",
    "Your project": "Jūsu projekts",
    "Co-op name *": "Kooperatīva nosaukums *",
    "Purpose of the co-operative": "Kooperatīva mērķis",
    "Who are the members?": "Kas ir biedri?",
    "Member composition": "Biedru sastāvs",
    "Shares and fiscal year": "Daļas un finanšu gads",
    "Fiscal year end": "Finanšu gada beigas",
    "Board of directors": "Valde",
    "Board size": "Valdes locekļu skaits",
    "Members’ meeting": "Biedru kopsapulce",
    "Term length": "Pilnvaru termiņš",
    "Your answers": "Jūsu atbildes",
    "Your document": "Jūsu dokuments",
    "Download PDF": "Lejupielādēt PDF",
    "Download ODT": "Lejupielādēt ODT",
    "Other formats": "Citi formāti",
    "Document preview": "Dokumenta priekšskatījums",
    "Close": "Aizvērt",
    "Edit": "Rediģēt",
    "Back": "Atpakaļ",
    "Continue": "Turpināt",
    "Home": "Sākums",
    "Language": "Valoda",
    "Dark mode": "Tumšais režīms",
    "Light mode": "Gaišais režīms",
    "Worker co-operative": "Darbinieku kooperatīvs",
    "Consumer / user co-operative": "Patērētāju / lietotāju kooperatīvs",
    "Multi-stakeholder co-operative": "Vairāku biedru grupu kooperatīvs",
    "Producer co-operative": "Ražotāju kooperatīvs",
    "Housing co-operative": "Mājokļu kooperatīvs",
    "Other co-operative form": "Cita kooperatīva forma",
    "Project summary": "Projekta kopsavilkums",
    "Start a co-operative | Mutua": "Dibināt kooperatīvu | Mutua",
    "Continue →": "Turpināt →",
    "← Back": "← Atpakaļ",
    "← Home": "← Sākums"
  };
  var STEP = "{a}. solis no {b}";
  R.lv = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

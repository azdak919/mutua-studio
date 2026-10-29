/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (sl), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.sl = {
    "Start a co-operative": "Ustanovi zadrugo",
    "Loading the legal module…": "Nalaganje pravnega modula…",
    "Where and what form?": "Kje in v kakšni obliki?",
    "Your project and its purpose": "Vaš projekt in njegov namen",
    "Members and shares": "Člani in deleži",
    "Board and protections": "Upravni odbor in zaščite",
    "Check and download": "Preveri in prenesi",
    "Registered office (city) *": "Sedež (kraj) *",
    "Region *": "Regija *",
    "Document language": "Jezik dokumenta",
    "Main language of the document": "Glavni jezik dokumenta",
    "Second language (optional)": "Drugi jezik (neobvezno)",
    "Add an English version (annex)": "Dodaj angleško različico (priloga)",
    "Add a French version (annex)": "Dodaj francosko različico (priloga)",
    "Co-operative type": "Vrsta zadruge",
    "Your project": "Vaš projekt",
    "Co-op name *": "Ime zadruge *",
    "Purpose of the co-operative": "Namen zadruge",
    "Who are the members?": "Kdo so člani?",
    "Member composition": "Sestava članstva",
    "Shares and fiscal year": "Deleži in poslovno leto",
    "Fiscal year end": "Konec poslovnega leta",
    "Board of directors": "Upravni odbor",
    "Board size": "Število članov odbora",
    "Members’ meeting": "Občni zbor",
    "Term length": "Trajanje mandata",
    "Your answers": "Vaši odgovori",
    "Your document": "Vaš dokument",
    "Download PDF": "Prenesi PDF",
    "Download ODT": "Prenesi ODT",
    "Other formats": "Druge oblike",
    "Document preview": "Predogled dokumenta",
    "Close": "Zapri",
    "Edit": "Uredi",
    "Back": "Nazaj",
    "Continue": "Naprej",
    "Home": "Domov",
    "Language": "Jezik",
    "Dark mode": "Temni način",
    "Light mode": "Svetli način",
    "Worker co-operative": "Delavska zadruga",
    "Consumer / user co-operative": "Potrošniška / uporabniška zadruga",
    "Multi-stakeholder co-operative": "Zadruga več skupin članov",
    "Producer co-operative": "Proizvajalska zadruga",
    "Housing co-operative": "Stanovanjska zadruga",
    "Other co-operative form": "Druga zadružna oblika",
    "Project summary": "Povzetek projekta",
    "Start a co-operative | Mutua": "Ustanovi zadrugo | Mutua",
    "Continue →": "Naprej →",
    "← Back": "← Nazaj",
    "← Home": "← Domov"
  };
  var STEP = "Korak {a} od {b}";
  R.sl = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

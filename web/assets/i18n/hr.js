/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (hr), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.hr = {
    "Start a co-operative": "Osnuj zadrugu",
    "Loading the legal module…": "Učitavanje pravnog modula…",
    "Where and what form?": "Gdje i u kojem obliku?",
    "Your project and its purpose": "Vaš projekt i njegova svrha",
    "Members and shares": "Članovi i udjeli",
    "Board and protections": "Upravni odbor i zaštite",
    "Check and download": "Provjera i preuzimanje",
    "Registered office (city) *": "Sjedište (grad) *",
    "Region *": "Županija *",
    "Document language": "Jezik dokumenta",
    "Main language of the document": "Glavni jezik dokumenta",
    "Second language (optional)": "Drugi jezik (neobavezno)",
    "Add an English version (annex)": "Dodaj englesku verziju (prilog)",
    "Add a French version (annex)": "Dodaj francusku verziju (prilog)",
    "Co-operative type": "Vrsta zadruge",
    "Your project": "Vaš projekt",
    "Co-op name *": "Naziv zadruge *",
    "Purpose of the co-operative": "Svrha zadruge",
    "Who are the members?": "Tko su članovi?",
    "Member composition": "Sastav članstva",
    "Shares and fiscal year": "Udjeli i poslovna godina",
    "Fiscal year end": "Kraj poslovne godine",
    "Board of directors": "Upravni odbor",
    "Board size": "Broj članova odbora",
    "Members’ meeting": "Skupština zadruge",
    "Term length": "Trajanje mandata",
    "Your answers": "Vaši odgovori",
    "Your document": "Vaš dokument",
    "Download PDF": "Preuzmi PDF",
    "Download ODT": "Preuzmi ODT",
    "Other formats": "Ostali formati",
    "Document preview": "Pregled dokumenta",
    "Close": "Zatvori",
    "Edit": "Uredi",
    "Back": "Natrag",
    "Continue": "Nastavi",
    "Home": "Početna",
    "Language": "Jezik",
    "Dark mode": "Tamni način",
    "Light mode": "Svijetli način",
    "Worker co-operative": "Radnička zadruga",
    "Consumer / user co-operative": "Potrošačka / korisnička zadruga",
    "Multi-stakeholder co-operative": "Zadruga više skupina članova",
    "Producer co-operative": "Proizvođačka zadruga",
    "Housing co-operative": "Stambena zadruga",
    "Other co-operative form": "Drugi zadružni oblik",
    "Project summary": "Sažetak projekta",
    "Start a co-operative | Mutua": "Osnuj zadrugu | Mutua",
    "Continue →": "Nastavi →",
    "← Back": "← Natrag",
    "← Home": "← Početna"
  };
  var STEP = "Korak {a} od {b}";
  R.hr = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

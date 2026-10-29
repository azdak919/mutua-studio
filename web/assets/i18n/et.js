/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (et), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.et = {
    "Start a co-operative": "Asuta ühistu",
    "Loading the legal module…": "Õigusmoodulit laaditakse…",
    "Where and what form?": "Kus ja millisel kujul?",
    "Your project and its purpose": "Teie projekt ja selle eesmärk",
    "Members and shares": "Liikmed ja osad",
    "Board and protections": "Juhatus ja kaitsemeetmed",
    "Check and download": "Kontrolli ja laadi alla",
    "Registered office (city) *": "Asukoht (linn) *",
    "Region *": "Maakond *",
    "Document language": "Dokumendi keel",
    "Main language of the document": "Dokumendi põhikeel",
    "Second language (optional)": "Teine keel (valikuline)",
    "Add an English version (annex)": "Lisa ingliskeelne versioon (lisa)",
    "Add a French version (annex)": "Lisa prantsuskeelne versioon (lisa)",
    "Co-operative type": "Ühistu liik",
    "Your project": "Teie projekt",
    "Co-op name *": "Ühistu nimi *",
    "Purpose of the co-operative": "Ühistu eesmärk",
    "Who are the members?": "Kes on liikmed?",
    "Member composition": "Liikmeskond",
    "Shares and fiscal year": "Osad ja majandusaasta",
    "Fiscal year end": "Majandusaasta lõpp",
    "Board of directors": "Juhatus",
    "Board size": "Juhatuse suurus",
    "Members’ meeting": "Üldkoosolek",
    "Term length": "Volituste kestus",
    "Your answers": "Teie vastused",
    "Your document": "Teie dokument",
    "Download PDF": "Laadi alla PDF",
    "Download ODT": "Laadi alla ODT",
    "Other formats": "Muud vormingud",
    "Document preview": "Dokumendi eelvaade",
    "Close": "Sulge",
    "Edit": "Muuda",
    "Back": "Tagasi",
    "Continue": "Jätka",
    "Home": "Avaleht",
    "Language": "Keel",
    "Dark mode": "Tume režiim",
    "Light mode": "Hele režiim",
    "Worker co-operative": "Töötajate ühistu",
    "Consumer / user co-operative": "Tarbijate / kasutajate ühistu",
    "Multi-stakeholder co-operative": "Mitme liikmerühmaga ühistu",
    "Producer co-operative": "Tootjate ühistu",
    "Housing co-operative": "Korteriühistu",
    "Other co-operative form": "Muu ühistuvorm",
    "Project summary": "Projekti kokkuvõte",
    "Start a co-operative | Mutua": "Asuta ühistu | Mutua",
    "Continue →": "Jätka →",
    "← Back": "← Tagasi",
    "← Home": "← Avaleht"
  };
  var STEP = "Samm {a}/{b}";
  R.et = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

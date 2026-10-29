/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (sv), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.sv = {
    "Start a co-operative": "Starta en ekonomisk förening",
    "Loading the legal module…": "Läser in den juridiska modulen…",
    "Where and what form?": "Var och i vilken form?",
    "Your project and its purpose": "Ert projekt och dess ändamål",
    "Members and shares": "Medlemmar och insatser",
    "Board and protections": "Styrelse och skydd",
    "Check and download": "Granska och ladda ner",
    "Registered office (city) *": "Säte (ort) *",
    "Region *": "Region *",
    "Document language": "Dokumentets språk",
    "Main language of the document": "Dokumentets huvudspråk",
    "Second language (optional)": "Andra språk (valfritt)",
    "Add an English version (annex)": "Lägg till en engelsk version (bilaga)",
    "Add a French version (annex)": "Lägg till en fransk version (bilaga)",
    "Co-operative type": "Typ av förening",
    "Your project": "Ert projekt",
    "Co-op name *": "Föreningens namn *",
    "Purpose of the co-operative": "Föreningens ändamål",
    "Who are the members?": "Vilka är medlemmarna?",
    "Member composition": "Medlemssammansättning",
    "Shares and fiscal year": "Insatser och räkenskapsår",
    "Fiscal year end": "Räkenskapsårets slut",
    "Board of directors": "Styrelse",
    "Board size": "Antal styrelseledamöter",
    "Members’ meeting": "Föreningsstämma",
    "Term length": "Mandattid",
    "Your answers": "Era svar",
    "Your document": "Ert dokument",
    "Download PDF": "Ladda ner PDF",
    "Download ODT": "Ladda ner ODT",
    "Other formats": "Andra format",
    "Document preview": "Förhandsvisning av dokumentet",
    "Close": "Stäng",
    "Edit": "Redigera",
    "Back": "Tillbaka",
    "Continue": "Fortsätt",
    "Home": "Startsida",
    "Language": "Språk",
    "Dark mode": "Mörkt läge",
    "Light mode": "Ljust läge",
    "Worker co-operative": "Arbetskooperativ",
    "Consumer / user co-operative": "Konsument- / brukarkooperativ",
    "Multi-stakeholder co-operative": "Kooperativ med flera medlemsgrupper",
    "Producer co-operative": "Producentkooperativ",
    "Housing co-operative": "Bostadskooperativ",
    "Other co-operative form": "Annan kooperativ form",
    "Project summary": "Projektsammanfattning",
    "Start a co-operative | Mutua": "Starta en ekonomisk förening | Mutua",
    "Continue →": "Fortsätt →",
    "← Back": "← Tillbaka",
    "← Home": "← Startsida"
  };
  var STEP = "Steg {a} av {b}";
  R.sv = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

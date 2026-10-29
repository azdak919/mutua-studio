/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (nn), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.nn = {
    "Start a co-operative": "Skip eit samvirke",
    "Loading the legal module…": "Lastar den juridiske modulen…",
    "Where and what form?": "Kvar og i kva form?",
    "Your project and its purpose": "Prosjektet dykkar og føremålet",
    "Members and shares": "Medlemmer og andelar",
    "Board and protections": "Styre og vern",
    "Check and download": "Kontroller og last ned",
    "Registered office (city) *": "Forretningskontor (stad) *",
    "Region *": "Fylke *",
    "Document language": "Dokumentspråk",
    "Main language of the document": "Hovudspråket i dokumentet",
    "Second language (optional)": "Andre språk (valfritt)",
    "Add an English version (annex)": "Legg til ein engelsk versjon (vedlegg)",
    "Add a French version (annex)": "Legg til ein fransk versjon (vedlegg)",
    "Co-operative type": "Type samvirke",
    "Your project": "Prosjektet dykkar",
    "Co-op name *": "Namnet på samvirket *",
    "Purpose of the co-operative": "Føremålet til samvirket",
    "Who are the members?": "Kven er medlemmene?",
    "Member composition": "Samansetjing av medlemmer",
    "Shares and fiscal year": "Andelar og rekneskapsår",
    "Fiscal year end": "Slutten på rekneskapsåret",
    "Board of directors": "Styre",
    "Board size": "Talet på styremedlemmer",
    "Members’ meeting": "Årsmøte",
    "Term length": "Funksjonstid",
    "Your answers": "Svara dykkar",
    "Your document": "Dokumentet dykkar",
    "Download PDF": "Last ned PDF",
    "Download ODT": "Last ned ODT",
    "Other formats": "Andre format",
    "Document preview": "Førehandsvising av dokumentet",
    "Close": "Lukk",
    "Edit": "Rediger",
    "Back": "Tilbake",
    "Continue": "Hald fram",
    "Home": "Framside",
    "Language": "Språk",
    "Dark mode": "Mørk modus",
    "Light mode": "Lys modus",
    "Worker co-operative": "Arbeidarsamvirke",
    "Consumer / user co-operative": "Forbrukar- / brukarsamvirke",
    "Multi-stakeholder co-operative": "Samvirke med fleire medlemsgrupper",
    "Producer co-operative": "Produsentsamvirke",
    "Housing co-operative": "Bustadsamvirke",
    "Other co-operative form": "Anna samvirkeform",
    "Project summary": "Samandrag av prosjektet",
    "Start a co-operative | Mutua": "Skip eit samvirke | Mutua",
    "Continue →": "Hald fram →",
    "← Back": "← Tilbake",
    "← Home": "← Framside"
  };
  var STEP = "Steg {a} av {b}";
  R.nn = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

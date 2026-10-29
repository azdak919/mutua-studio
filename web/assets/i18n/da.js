/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (da), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.da = {
    "Start a co-operative": "Stift et andelsselskab",
    "Loading the legal module…": "Indlæser det juridiske modul…",
    "Where and what form?": "Hvor og i hvilken form?",
    "Your project and its purpose": "Jeres projekt og formål",
    "Members and shares": "Medlemmer og andele",
    "Board and protections": "Bestyrelse og sikkerhedsregler",
    "Check and download": "Kontrollér og download",
    "Registered office (city) *": "Hjemsted (by) *",
    "Region *": "Region *",
    "Document language": "Dokumentets sprog",
    "Main language of the document": "Dokumentets hovedsprog",
    "Second language (optional)": "Andet sprog (valgfrit)",
    "Add an English version (annex)": "Tilføj en engelsk version (bilag)",
    "Add a French version (annex)": "Tilføj en fransk version (bilag)",
    "Co-operative type": "Type andelsselskab",
    "Your project": "Jeres projekt",
    "Co-op name *": "Andelsselskabets navn *",
    "Purpose of the co-operative": "Andelsselskabets formål",
    "Who are the members?": "Hvem er medlemmerne?",
    "Member composition": "Medlemssammensætning",
    "Shares and fiscal year": "Andele og regnskabsår",
    "Fiscal year end": "Regnskabsårets afslutning",
    "Board of directors": "Bestyrelse",
    "Board size": "Bestyrelsens størrelse",
    "Members’ meeting": "Generalforsamling",
    "Term length": "Valgperiode",
    "Your answers": "Jeres svar",
    "Your document": "Jeres dokument",
    "Download PDF": "Download PDF",
    "Download ODT": "Download ODT",
    "Other formats": "Andre formater",
    "Document preview": "Forhåndsvisning af dokumentet",
    "Close": "Luk",
    "Edit": "Redigér",
    "Back": "Tilbage",
    "Continue": "Fortsæt",
    "Home": "Forside",
    "Language": "Sprog",
    "Dark mode": "Mørk tilstand",
    "Light mode": "Lys tilstand",
    "Worker co-operative": "Arbejderandelsselskab",
    "Consumer / user co-operative": "Forbruger- / brugerandelsselskab",
    "Multi-stakeholder co-operative": "Andelsselskab med flere medlemsgrupper",
    "Producer co-operative": "Producentandelsselskab",
    "Housing co-operative": "Andelsboligforening",
    "Other co-operative form": "Anden andelsform",
    "Project summary": "Projektoversigt",
    "Start a co-operative | Mutua": "Stift et andelsselskab | Mutua",
    "Continue →": "Fortsæt →",
    "← Back": "← Tilbage",
    "← Home": "← Forside"
  };
  var STEP = "Trin {a} af {b}";
  R.da = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (nb), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.nb = {
    "Start a co-operative": "Start et samvirkeforetak",
    "Loading the legal module…": "Laster den juridiske modulen…",
    "Where and what form?": "Hvor og i hvilken form?",
    "Your project and its purpose": "Prosjektet deres og formålet",
    "Members and shares": "Medlemmer og andeler",
    "Board and protections": "Styre og vern",
    "Check and download": "Kontroller og last ned",
    "Registered office (city) *": "Forretningskontor (sted) *",
    "Region *": "Fylke *",
    "Document language": "Dokumentspråk",
    "Main language of the document": "Dokumentets hovedspråk",
    "Second language (optional)": "Annet språk (valgfritt)",
    "Add an English version (annex)": "Legg til en engelsk versjon (vedlegg)",
    "Add a French version (annex)": "Legg til en fransk versjon (vedlegg)",
    "Co-operative type": "Type samvirkeforetak",
    "Your project": "Prosjektet deres",
    "Co-op name *": "Foretakets navn *",
    "Purpose of the co-operative": "Foretakets formål",
    "Who are the members?": "Hvem er medlemmene?",
    "Member composition": "Medlemssammensetning",
    "Shares and fiscal year": "Andeler og regnskapsår",
    "Fiscal year end": "Regnskapsårets slutt",
    "Board of directors": "Styre",
    "Board size": "Antall styremedlemmer",
    "Members’ meeting": "Årsmøte",
    "Term length": "Funksjonstid",
    "Your answers": "Svarene deres",
    "Your document": "Dokumentet deres",
    "Download PDF": "Last ned PDF",
    "Download ODT": "Last ned ODT",
    "Other formats": "Andre formater",
    "Document preview": "Forhåndsvisning av dokumentet",
    "Close": "Lukk",
    "Edit": "Rediger",
    "Back": "Tilbake",
    "Continue": "Fortsett",
    "Home": "Forside",
    "Language": "Språk",
    "Dark mode": "Mørk modus",
    "Light mode": "Lys modus",
    "Worker co-operative": "Arbeidersamvirke",
    "Consumer / user co-operative": "Forbruker- / brukersamvirke",
    "Multi-stakeholder co-operative": "Samvirke med flere medlemsgrupper",
    "Producer co-operative": "Produsentsamvirke",
    "Housing co-operative": "Boligsamvirke",
    "Other co-operative form": "Annen samvirkeform",
    "Project summary": "Sammendrag av prosjektet",
    "Start a co-operative | Mutua": "Start et samvirkeforetak | Mutua",
    "Continue →": "Fortsett →",
    "← Back": "← Tilbake",
    "← Home": "← Forside"
  };
  var STEP = "Steg {a} av {b}";
  R.nb = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

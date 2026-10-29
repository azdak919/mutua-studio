/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (is), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.is = {
    "Start a co-operative": "Stofna samvinnufélag",
    "Loading the legal module…": "Hleð lagaeiningu…",
    "Where and what form?": "Hvar og í hvaða formi?",
    "Your project and its purpose": "Verkefnið ykkar og tilgangur þess",
    "Members and shares": "Félagsmenn og stofnfé",
    "Board and protections": "Stjórn og varnir",
    "Check and download": "Yfirfara og sækja",
    "Registered office (city) *": "Heimili (sveitarfélag) *",
    "Region *": "Landshluti *",
    "Document language": "Tungumál skjals",
    "Main language of the document": "Aðaltungumál skjals",
    "Second language (optional)": "Annað tungumál (valfrjálst)",
    "Add an English version (annex)": "Bæta við enskri útgáfu (viðauki)",
    "Add a French version (annex)": "Bæta við franskri útgáfu (viðauki)",
    "Co-operative type": "Tegund samvinnufélags",
    "Your project": "Verkefnið ykkar",
    "Co-op name *": "Heiti samvinnufélags *",
    "Purpose of the co-operative": "Tilgangur samvinnufélagsins",
    "Who are the members?": "Hverjir eru félagsmenn?",
    "Member composition": "Samsetning félagsmanna",
    "Shares and fiscal year": "Stofnfé og reikningsár",
    "Fiscal year end": "Lok reikningsárs",
    "Board of directors": "Stjórn",
    "Board size": "Fjöldi stjórnarmanna",
    "Members’ meeting": "Félagsfundur",
    "Term length": "Kjörtímabil",
    "Your answers": "Svörin ykkar",
    "Your document": "Skjalið ykkar",
    "Download PDF": "Sækja PDF",
    "Download ODT": "Sækja ODT",
    "Other formats": "Önnur snið",
    "Document preview": "Forskoðun skjals",
    "Close": "Loka",
    "Edit": "Breyta",
    "Back": "Til baka",
    "Continue": "Áfram",
    "Home": "Forsíða",
    "Language": "Tungumál",
    "Dark mode": "Dökkt útlit",
    "Light mode": "Ljóst útlit",
    "Worker co-operative": "Samvinnufélag starfsmanna",
    "Consumer / user co-operative": "Samvinnufélag neytenda / notenda",
    "Multi-stakeholder co-operative": "Samvinnufélag margra hópa",
    "Producer co-operative": "Samvinnufélag framleiðenda",
    "Housing co-operative": "Húsnæðissamvinnufélag",
    "Other co-operative form": "Annað form samvinnufélags",
    "Project summary": "Samantekt verkefnis",
    "Start a co-operative | Mutua": "Stofna samvinnufélag | Mutua",
    "Continue →": "Áfram →",
    "← Back": "← Til baka",
    "← Home": "← Forsíða"
  };
  var STEP = "Skref {a} af {b}";
  R.is = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

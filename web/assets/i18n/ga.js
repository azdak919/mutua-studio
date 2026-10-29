/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (ga), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.ga = {
    "Start a co-operative": "Bunaigh comharchumann",
    "Loading the legal module…": "Modúl dlí á lódáil…",
    "Where and what form?": "Cén áit agus cén fhoirm?",
    "Your project and its purpose": "Do thionscadal agus a chuspóir",
    "Members and shares": "Comhaltaí agus scaireanna",
    "Board and protections": "Bord agus cosaintí",
    "Check and download": "Seiceáil agus íoslódáil",
    "Registered office (city) *": "Oifig chláraithe (baile) *",
    "Region *": "Réigiún *",
    "Document language": "Teanga an doiciméid",
    "Main language of the document": "Príomhtheanga an doiciméid",
    "Second language (optional)": "Dara teanga (roghnach)",
    "Add an English version (annex)": "Cuir leagan Béarla leis (aguisín)",
    "Add a French version (annex)": "Cuir leagan Fraincise leis (aguisín)",
    "Co-operative type": "Cineál comharchumainn",
    "Your project": "Do thionscadal",
    "Co-op name *": "Ainm an chomharchumainn *",
    "Purpose of the co-operative": "Cuspóir an chomharchumainn",
    "Who are the members?": "Cé hiad na comhaltaí?",
    "Member composition": "Comhdhéanamh na gcomhaltaí",
    "Shares and fiscal year": "Scaireanna agus bliain airgeadais",
    "Fiscal year end": "Deireadh na bliana airgeadais",
    "Board of directors": "Bord stiúrthóirí",
    "Board size": "Méid an bhoird",
    "Members’ meeting": "Cruinniú ginearálta na gcomhaltaí",
    "Term length": "Fad an téarma",
    "Your answers": "Do fhreagraí",
    "Your document": "Do dhoiciméad",
    "Download PDF": "Íoslódáil PDF",
    "Download ODT": "Íoslódáil ODT",
    "Other formats": "Formáidí eile",
    "Document preview": "Réamhamharc ar an doiciméad",
    "Close": "Dún",
    "Edit": "Cuir in eagar",
    "Back": "Siar",
    "Continue": "Ar aghaidh",
    "Home": "Baile",
    "Language": "Teanga",
    "Dark mode": "Mód dorcha",
    "Light mode": "Mód geal",
    "Worker co-operative": "Comharchumann oibrithe",
    "Consumer / user co-operative": "Comharchumann tomhaltóirí / úsáideoirí",
    "Multi-stakeholder co-operative": "Comharchumann ilpháirtithe",
    "Producer co-operative": "Comharchumann táirgeoirí",
    "Housing co-operative": "Comharchumann tithíochta",
    "Other co-operative form": "Foirm chomharchumainn eile",
    "Project summary": "Achoimre an tionscadail",
    "Start a co-operative | Mutua": "Bunaigh comharchumann | Mutua",
    "Continue →": "Ar aghaidh →",
    "← Back": "← Siar",
    "← Home": "← Baile"
  };
  var STEP = "Céim {a} as {b}";
  R.ga = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

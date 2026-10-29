/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (fi), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.fi = {
    "Start a co-operative": "Perusta osuuskunta",
    "Loading the legal module…": "Ladataan oikeudellista moduulia…",
    "Where and what form?": "Missä ja missä muodossa?",
    "Your project and its purpose": "Hankkeenne ja sen tarkoitus",
    "Members and shares": "Jäsenet ja osuudet",
    "Board and protections": "Hallitus ja suojat",
    "Check and download": "Tarkista ja lataa",
    "Registered office (city) *": "Kotipaikka (kunta) *",
    "Region *": "Alue *",
    "Document language": "Asiakirjan kieli",
    "Main language of the document": "Asiakirjan pääkieli",
    "Second language (optional)": "Toinen kieli (valinnainen)",
    "Add an English version (annex)": "Lisää englanninkielinen versio (liite)",
    "Add a French version (annex)": "Lisää ranskankielinen versio (liite)",
    "Co-operative type": "Osuuskunnan tyyppi",
    "Your project": "Hankkeenne",
    "Co-op name *": "Osuuskunnan nimi *",
    "Purpose of the co-operative": "Osuuskunnan tarkoitus",
    "Who are the members?": "Keitä jäsenet ovat?",
    "Member composition": "Jäsenrakenne",
    "Shares and fiscal year": "Osuudet ja tilikausi",
    "Fiscal year end": "Tilikauden päättyminen",
    "Board of directors": "Hallitus",
    "Board size": "Hallituksen koko",
    "Members’ meeting": "Osuuskunnan kokous",
    "Term length": "Toimikauden pituus",
    "Your answers": "Vastauksenne",
    "Your document": "Asiakirjanne",
    "Download PDF": "Lataa PDF",
    "Download ODT": "Lataa ODT",
    "Other formats": "Muut muodot",
    "Document preview": "Asiakirjan esikatselu",
    "Close": "Sulje",
    "Edit": "Muokkaa",
    "Back": "Takaisin",
    "Continue": "Jatka",
    "Home": "Etusivu",
    "Language": "Kieli",
    "Dark mode": "Tumma tila",
    "Light mode": "Vaalea tila",
    "Worker co-operative": "Työosuuskunta",
    "Consumer / user co-operative": "Kuluttaja- / käyttäjäosuuskunta",
    "Multi-stakeholder co-operative": "Monen jäsenryhmän osuuskunta",
    "Producer co-operative": "Tuottajaosuuskunta",
    "Housing co-operative": "Asumisosuuskunta",
    "Other co-operative form": "Muu osuuskuntamuoto",
    "Project summary": "Hankkeen yhteenveto",
    "Start a co-operative | Mutua": "Perusta osuuskunta | Mutua",
    "Continue →": "Jatka →",
    "← Back": "← Takaisin",
    "← Home": "← Etusivu"
  };
  var STEP = "Vaihe {a}/{b}";
  R.fi = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

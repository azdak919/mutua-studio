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
  Object.assign(D, {
    "Place": "Paikka",
    "Change": "Vaihda",
    "Which legal form matches your project?": "Mikä oikeudellinen muoto sopii hankkeeseenne?",
    "Members work in the co-operative.": "Jäsenet työskentelevät osuuskunnassa.",
    "Members use the co-operative's goods or services.": "Jäsenet käyttävät osuuskunnan tuotteita tai palveluja.",
    "Several member classes share governance.": "Useat jäsenryhmät jakavat hallinnon.",
    "Members are independent producers using shared services.": "Jäsenet ovat itsenäisiä tuottajia, jotka käyttävät yhteisiä palveluja.",
    "Local statute may define additional forms.": "Paikallinen laki voi säätää muitakin muotoja.",
    "Skip to the active question": "Siirry nykyiseen kysymykseen"
  });
  R.fi.push([/^View the (\d+) steps$/, function (_, n) { return "Näytä {n} vaihetta".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).fi = {"questions": {"members": {"label": "Keitä osuuskunnan jäsenet ovat?", "options": {"workers": "Siellä työskentelevät ihmiset", "users": "Ihmiset, jotka ostavat tai käyttävät sen tuotteita tai palveluja itse", "producers": "Tuottajat, käsityöläiset tai yritykset, jotka yhdistävät toimintaansa", "mixed": "Useita näistä ryhmistä yhtä aikaa"}}, "work": {"label": "Työskentelevätkö jäsenet osuuskunnassa?", "options": {"most": "Kyllä, se on heidän päätyönsä", "some": "Vain osa heistä", "no": "Ei"}}, "purpose": {"label": "Mikä on hankkeen päätarkoitus?", "options": {"jobs": "Luoda tai säilyttää hyviä työpaikkoja", "access": "Tarjota tuotteita tai palveluja reiluun hintaan", "market": "Ostaa, jalostaa tai myydä yhdessä yrityksillemme", "community": "Vastata yhteisön tarpeeseen"}}, "groups": {"label": "Montako eri etuja edustavaa ryhmää osallistuu päätöksiin?", "options": {"one": "Vain yksi ryhmä", "several": "Kaksi tai useampi (esimerkiksi työntekijät ja käyttäjät)"}}, "surplus": {"label": "Jos vuosi päättyy ylijäämään, miten se pääasiassa jaetaan?", "options": {"work": "Kunkin jäsenen tekemän työn mukaan", "purchases": "Kunkin jäsenen ostojen mukaan", "volume": "Kunkin jäsenen toimittamien tai myymien määrien mukaan", "mission": "Enimmäkseen takaisin toiminnan tarkoitukseen"}}, "capital": {"label": "Kuka pääasiassa antaa alkupääoman?", "options": {"workers": "Työntekijät", "users": "Käyttäjät", "businesses": "Jäsenyritykset", "mixed": "Useat lähteet, myös kumppanit"}}, "supporters": {"label": "Haluavatko kumppanit (kunta, järjestöt, yhteiskunnalliset sijoittajat) jäseniksi?", "options": {"yes": "Kyllä", "no": "Ei"}}, "existing": {"label": "Haluavatko työntekijät pääasiassa ostaa yhdessä osuuden heitä työllistävästä yrityksestä?", "options": {"yes": "Kyllä", "no": "Ei"}}}, "ui": {"alternative": "Toinen vaihtoehto", "choose": "Valitse tämä tyyppi", "hubGo": "Laadi säännöt tällä tyypillä", "hubTitle": "Millainen osuuskunta?", "incomplete": "Vastaa kaikkiin kysymyksiin.", "intro": "Vastaa muutamaan yksinkertaiseen kysymykseen. Tyyppiä voi aina muuttaa myöhemmin.", "recommended": "Suositeltu tyyppi", "restart": "Aloita alusta", "submit": "Näytä suositus", "title": "En tiedä, minkä tyypin valitsisin"}, "why": {"worker": "Vastauksenne asettavat jäsenten työn keskiöön: he päättävät ja jakavat ylijäämän tehdyn työn mukaan. Muoto ”{type}” on tehty tähän.", "consumer": "Jäsenenne ovat pääasiassa tuotteiden tai palvelujen käyttäjiä, ja ylijäämä palaa heille ostojen mukaan. Muoto ”{type}” sopii tähän malliin.", "multi_stakeholder": "Useat eri etuja edustavat ryhmät jakavat hankkeen ja päätökset. Muoto ”{type}” kokoaa ne yhteen osuuskuntaan.", "producer": "Jäsenenne ovat toimintaansa yhdistäviä tuottajia tai yrityksiä, ja ylijäämä seuraa kunkin määriä. Muoto ”{type}” vastaa tähän tarpeeseen.", "worker_shareholder": "Työntekijät haluavat omistaa yhdessä osuuden heitä työllistävästä yrityksestä. Muoto ”{type}” on rakennettu tähän."}};
})();

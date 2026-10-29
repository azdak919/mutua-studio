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
  Object.assign(D, {
    "Place": "Mjesto",
    "Change": "Promijeni",
    "Which legal form matches your project?": "Koji pravni oblik odgovara vašem projektu?",
    "Members work in the co-operative.": "Članovi rade u zadruzi.",
    "Members use the co-operative's goods or services.": "Članovi koriste dobra ili usluge zadruge.",
    "Several member classes share governance.": "Više skupina članova dijeli upravljanje.",
    "Members are independent producers using shared services.": "Članovi su samostalni proizvođači koji koriste zajedničke usluge.",
    "Local statute may define additional forms.": "Lokalni zakon može propisati i druge oblike.",
    "Skip to the active question": "Prijeđi na trenutačno pitanje"
  });
  R.hr.push([/^View the (\d+) steps$/, function (_, n) { return "Pogledaj {n} koraka".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).hr = {"questions": {"members": {"label": "Tko će biti članovi zadruge?", "options": {"workers": "Ljudi koji u njoj rade", "users": "Ljudi koji za sebe kupuju ili koriste njezina dobra ili usluge", "producers": "Proizvođači, obrtnici ili poduzeća koji udružuju djelatnost", "mixed": "Više tih skupina istodobno"}}, "work": {"label": "Hoće li članovi raditi u zadruzi?", "options": {"most": "Da, to će im biti glavni posao", "some": "Samo neki", "no": "Ne"}}, "purpose": {"label": "Koja je glavna svrha projekta?", "options": {"jobs": "Stvoriti ili sačuvati dobra radna mjesta", "access": "Omogućiti pristup dobrima ili uslugama po poštenoj cijeni", "market": "Zajedno kupovati, prerađivati ili prodavati za naša poduzeća", "community": "Zadovoljiti potrebu zajednice"}}, "groups": {"label": "Koliko će skupina s različitim interesima sudjelovati u odlukama?", "options": {"one": "Samo jedna skupina", "several": "Dvije ili više (npr. radnici i korisnici)"}}, "surplus": {"label": "Ako godina završi viškom, kako ga uglavnom podijeliti?", "options": {"work": "Prema radu koji je svaki član uložio", "purchases": "Prema kupnjama svakog člana", "volume": "Prema količinama koje je svaki član isporučio ili prodao", "mission": "Uglavnom ponovno uložiti u misiju"}}, "capital": {"label": "Tko će uglavnom osigurati početni kapital?", "options": {"workers": "Radnici", "users": "Korisnici", "businesses": "Poduzeća članovi", "mixed": "Više izvora, uključujući partnere"}}, "supporters": {"label": "Žele li partneri (općina, organizacije, društveni ulagači) postati članovi?", "options": {"yes": "Da", "no": "Ne"}}, "existing": {"label": "Žele li radnici uglavnom zajedno kupiti udio u poduzeću koje ih zapošljava?", "options": {"yes": "Da", "no": "Ne"}}}, "ui": {"alternative": "Druga mogućnost", "choose": "Odaberi ovu vrstu", "hubGo": "Izradi pravila s ovom vrstom", "hubTitle": "Koja vrsta zadruge?", "incomplete": "Odgovorite na sva pitanja.", "intro": "Odgovorite na nekoliko jednostavnih pitanja. Vrstu uvijek možete promijeniti kasnije.", "recommended": "Preporučena vrsta", "restart": "Kreni ispočetka", "submit": "Pogledaj preporuku", "title": "Ne znam koju vrstu odabrati"}, "why": {"worker": "Vaši odgovori stavljaju rad članova u središte: oni odlučuju i dijele višak prema uloženom radu. Oblik „{type}” stvoren je za to.", "consumer": "Vaši su članovi uglavnom oni koji koriste dobra ili usluge, a višak im se vraća prema kupnjama. Oblik „{type}” odgovara tom modelu.", "multi_stakeholder": "Više skupina s različitim interesima dijeli projekt i odluke. Oblik „{type}” okuplja ih u jednoj zadruzi.", "producer": "Vaši su članovi proizvođači ili poduzeća koji udružuju djelatnost, a višak prati količine svakoga. Oblik „{type}” odgovara toj potrebi.", "worker_shareholder": "Radnici žele zajedno posjedovati udio u poduzeću koje ih zapošljava. Oblik „{type}” stvoren je za to."}};
})();

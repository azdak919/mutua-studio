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
  Object.assign(D, {
    "Place": "Plats",
    "Change": "Ändra",
    "Which legal form matches your project?": "Vilken juridisk form passar ert projekt?",
    "Members work in the co-operative.": "Medlemmarna arbetar i föreningen.",
    "Members use the co-operative's goods or services.": "Medlemmarna använder föreningens varor eller tjänster.",
    "Several member classes share governance.": "Flera medlemsgrupper delar på styrningen.",
    "Members are independent producers using shared services.": "Medlemmarna är självständiga producenter som använder gemensamma tjänster.",
    "Local statute may define additional forms.": "Den lokala lagen kan föreskriva andra former.",
    "Skip to the active question": "Gå till den aktuella frågan"
  });
  R.sv.push([/^View the (\d+) steps$/, function (_, n) { return "Visa de {n} stegen".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).sv = {"questions": {"members": {"label": "Vilka blir medlemmar i föreningen?", "options": {"workers": "De som arbetar i den", "users": "De som köper eller använder dess varor eller tjänster för egen del", "producers": "Producenter, hantverkare eller företag som samlar sin verksamhet", "mixed": "Flera av dessa grupper samtidigt"}}, "work": {"label": "Kommer medlemmarna att arbeta i föreningen?", "options": {"most": "Ja, det blir deras huvudsakliga arbete", "some": "Bara några av dem", "no": "Nej"}}, "purpose": {"label": "Vad är projektets huvudsakliga syfte?", "options": {"jobs": "Skapa eller behålla bra jobb", "access": "Ge tillgång till varor eller tjänster till ett rimligt pris", "market": "Köpa, förädla eller sälja tillsammans för våra företag", "community": "Möta ett behov i samhället"}}, "groups": {"label": "Hur många grupper med olika intressen ska delta i besluten?", "options": {"one": "Bara en grupp", "several": "Två eller fler (till exempel arbetande och brukare)"}}, "surplus": {"label": "Om året slutar med ett överskott, hur ska det främst fördelas?", "options": {"work": "Efter det arbete varje medlem bidragit med", "purchases": "Efter varje medlems inköp", "volume": "Efter de mängder varje medlem levererat eller sålt", "mission": "Mest återinvesterat i ändamålet"}}, "capital": {"label": "Vem ska främst bidra med startkapitalet?", "options": {"workers": "De arbetande", "users": "Brukarna", "businesses": "Medlemsföretagen", "mixed": "Flera källor, även partner"}}, "supporters": {"label": "Vill partner (en kommun, organisationer, sociala investerare) bli medlemmar?", "options": {"yes": "Ja", "no": "Nej"}}, "existing": {"label": "Vill de anställda främst tillsammans köpa en andel i företaget som anställer dem?", "options": {"yes": "Ja", "no": "Nej"}}}, "ui": {"alternative": "Ett annat alternativ", "choose": "Välj den här typen", "hubGo": "Skriv stadgarna med den här typen", "hubTitle": "Vilken typ av kooperativ?", "incomplete": "Svara på alla frågor.", "intro": "Svara på några enkla frågor. Typen kan alltid ändras senare.", "recommended": "Rekommenderad typ", "restart": "Börja om", "submit": "Visa rekommendationen", "title": "Jag vet inte vilken typ jag ska välja"}, "why": {"worker": "Era svar sätter medlemmarnas arbete i centrum: de fattar besluten och delar överskottet efter det arbete de bidrar med. Formen ”{type}” är gjord för detta.", "consumer": "Era medlemmar är främst de som använder varorna eller tjänsterna, och överskottet går tillbaka till dem efter deras inköp. Formen ”{type}” passar den modellen.", "multi_stakeholder": "Flera grupper med olika intressen delar på projektet och besluten. Formen ”{type}” samlar dem i ett enda kooperativ.", "producer": "Era medlemmar är producenter eller företag som samlar sin verksamhet, och överskottet följer var och ens mängder. Formen ”{type}” möter det behovet.", "worker_shareholder": "De anställda vill tillsammans äga en andel i företaget som anställer dem. Formen ”{type}” är byggd för detta."}};
})();

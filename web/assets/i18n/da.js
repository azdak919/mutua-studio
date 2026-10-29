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
  Object.assign(D, {
    "Place": "Sted",
    "Change": "Skift",
    "Which legal form matches your project?": "Hvilken juridisk form passer til jeres projekt?",
    "Members work in the co-operative.": "Medlemmerne arbejder i andelsselskabet.",
    "Members use the co-operative's goods or services.": "Medlemmerne bruger andelsselskabets varer eller tjenester.",
    "Several member classes share governance.": "Flere medlemsgrupper deler ledelsen.",
    "Members are independent producers using shared services.": "Medlemmerne er selvstændige producenter, der bruger fælles tjenester.",
    "Local statute may define additional forms.": "Den lokale lov kan fastsætte andre former.",
    "Skip to the active question": "Gå til det aktuelle spørgsmål"
  });
  R.da.push([/^View the (\d+) steps$/, function (_, n) { return "Se de {n} trin".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).da = {"questions": {"members": {"label": "Hvem bliver medlemmer af andelsselskabet?", "options": {"workers": "Dem, der arbejder i det", "users": "Dem, der køber eller bruger dets varer eller tjenester til sig selv", "producers": "Producenter, håndværkere eller virksomheder, der samler deres aktiviteter", "mixed": "Flere af disse grupper på én gang"}}, "work": {"label": "Skal medlemmerne arbejde i andelsselskabet?", "options": {"most": "Ja, det bliver deres hovedbeskæftigelse", "some": "Kun nogle af dem", "no": "Nej"}}, "purpose": {"label": "Hvad er projektets hovedformål?", "options": {"jobs": "At skabe eller bevare gode job", "access": "At give adgang til varer eller tjenester til en fair pris", "market": "At købe ind, forarbejde eller sælge sammen for vores virksomheder", "community": "At dække et behov i lokalsamfundet"}}, "groups": {"label": "Hvor mange grupper med forskellige interesser skal være med i beslutningerne?", "options": {"one": "Kun én gruppe", "several": "To eller flere (f.eks. ansatte og brugere)"}}, "surplus": {"label": "Hvis året ender med et overskud, hvordan skal det primært fordeles?", "options": {"work": "Efter det arbejde, hvert medlem har ydet", "purchases": "Efter hvert medlems køb", "volume": "Efter de mængder, hvert medlem har leveret eller solgt", "mission": "Mest geninvesteret i formålet"}}, "capital": {"label": "Hvem skal primært skyde startkapitalen ind?", "options": {"workers": "De ansatte", "users": "Brugerne", "businesses": "Medlemsvirksomhederne", "mixed": "Flere kilder, herunder partnere"}}, "supporters": {"label": "Vil partnere (en kommune, organisationer, sociale investorer) være medlemmer?", "options": {"yes": "Ja", "no": "Nej"}}, "existing": {"label": "Vil de ansatte primært sammen købe en andel i den virksomhed, der ansætter dem?", "options": {"yes": "Ja", "no": "Nej"}}}, "ui": {"alternative": "En anden mulighed", "choose": "Vælg denne type", "hubGo": "Udarbejd vedtægterne med denne type", "hubTitle": "Hvilken type andelsselskab?", "incomplete": "Besvar venligst alle spørgsmål.", "intro": "Besvar nogle få enkle spørgsmål. Typen kan altid ændres senere.", "recommended": "Anbefalet type", "restart": "Start forfra", "submit": "Se anbefalingen", "title": "Jeg ved ikke, hvilken type jeg skal vælge"}, "why": {"worker": "Jeres svar sætter medlemmernes arbejde i centrum: de træffer beslutningerne og deler overskuddet efter det arbejde, de yder. Formen »{type}« er skabt til det.", "consumer": "Jeres medlemmer er primært dem, der bruger varerne eller tjenesterne, og overskuddet går tilbage til dem efter deres køb. Formen »{type}« passer til den model.", "multi_stakeholder": "Flere grupper med forskellige interesser deler projektet og beslutningerne. Formen »{type}« samler dem i ét andelsselskab.", "producer": "Jeres medlemmer er producenter eller virksomheder, der samler deres aktiviteter, og overskuddet følger hver enkelts mængder. Formen »{type}« dækker dette behov.", "worker_shareholder": "De ansatte vil sammen eje en andel i den virksomhed, der ansætter dem. Formen »{type}« er bygget til det."}};
})();

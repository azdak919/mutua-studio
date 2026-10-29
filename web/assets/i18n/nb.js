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
  Object.assign(D, {
    "Place": "Sted",
    "Change": "Endre",
    "Which legal form matches your project?": "Hvilken juridisk form passer prosjektet deres?",
    "Members work in the co-operative.": "Medlemmene arbeider i foretaket.",
    "Members use the co-operative's goods or services.": "Medlemmene bruker foretakets varer eller tjenester.",
    "Several member classes share governance.": "Flere medlemsgrupper deler styringen.",
    "Members are independent producers using shared services.": "Medlemmene er selvstendige produsenter som bruker felles tjenester.",
    "Local statute may define additional forms.": "Den lokale loven kan fastsette andre former.",
    "Skip to the active question": "Gå til det aktuelle spørsmålet"
  });
  R.nb.push([/^View the (\d+) steps$/, function (_, n) { return "Se de {n} stegene".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).nb = {"questions": {"members": {"label": "Hvem blir medlemmer i foretaket?", "options": {"workers": "De som arbeider der", "users": "De som kjøper eller bruker varene eller tjenestene for egen del", "producers": "Produsenter, håndverkere eller bedrifter som samler virksomheten sin", "mixed": "Flere av disse gruppene samtidig"}}, "work": {"label": "Skal medlemmene arbeide i foretaket?", "options": {"most": "Ja, det blir hovedarbeidet deres", "some": "Bare noen av dem", "no": "Nei"}}, "purpose": {"label": "Hva er hovedformålet med prosjektet?", "options": {"jobs": "Skape eller beholde gode arbeidsplasser", "access": "Gi tilgang til varer eller tjenester til en rimelig pris", "market": "Kjøpe inn, foredle eller selge sammen for bedriftene våre", "community": "Dekke et behov i lokalsamfunnet"}}, "groups": {"label": "Hvor mange grupper med ulike interesser skal delta i beslutningene?", "options": {"one": "Bare én gruppe", "several": "To eller flere (for eksempel arbeidere og brukere)"}}, "surplus": {"label": "Hvis året ender med overskudd, hvordan skal det i hovedsak fordeles?", "options": {"work": "Etter arbeidet hvert medlem har bidratt med", "purchases": "Etter hvert medlems kjøp", "volume": "Etter mengdene hvert medlem har levert eller solgt", "mission": "Mest reinvestert i formålet"}}, "capital": {"label": "Hvem skal i hovedsak skyte inn startkapitalen?", "options": {"workers": "Arbeiderne", "users": "Brukerne", "businesses": "Medlemsbedriftene", "mixed": "Flere kilder, også partnere"}}, "supporters": {"label": "Vil partnere (en kommune, organisasjoner, sosiale investorer) bli medlemmer?", "options": {"yes": "Ja", "no": "Nei"}}, "existing": {"label": "Vil de ansatte i hovedsak sammen kjøpe en andel i bedriften som ansetter dem?", "options": {"yes": "Ja", "no": "Nei"}}}, "ui": {"alternative": "Et annet alternativ", "choose": "Velg denne typen", "hubGo": "Lag vedtektene med denne typen", "hubTitle": "Hvilken type samvirke?", "incomplete": "Svar på alle spørsmålene.", "intro": "Svar på noen enkle spørsmål. Typen kan alltid endres senere.", "recommended": "Anbefalt type", "restart": "Start på nytt", "submit": "Se anbefalingen", "title": "Jeg vet ikke hvilken type jeg skal velge"}, "why": {"worker": "Svarene deres setter medlemmenes arbeid i sentrum: de tar beslutningene og deler overskuddet etter arbeidet de bidrar med. Formen «{type}» er laget for dette.", "consumer": "Medlemmene deres er i hovedsak de som bruker varene eller tjenestene, og overskuddet går tilbake til dem etter kjøpene deres. Formen «{type}» passer denne modellen.", "multi_stakeholder": "Flere grupper med ulike interesser deler prosjektet og beslutningene. Formen «{type}» samler dem i ett foretak.", "producer": "Medlemmene deres er produsenter eller bedrifter som samler virksomheten, og overskuddet følger mengdene til hver enkelt. Formen «{type}» dekker dette behovet.", "worker_shareholder": "De ansatte vil sammen eie en andel i bedriften som ansetter dem. Formen «{type}» er bygd for dette."}};
})();

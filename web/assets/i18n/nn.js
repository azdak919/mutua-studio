/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (nn), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.nn = {
    "Start a co-operative": "Skip eit samvirke",
    "Loading the legal module…": "Lastar den juridiske modulen…",
    "Where and what form?": "Kvar og i kva form?",
    "Your project and its purpose": "Prosjektet dykkar og føremålet",
    "Members and shares": "Medlemmer og andelar",
    "Board and protections": "Styre og vern",
    "Check and download": "Kontroller og last ned",
    "Registered office (city) *": "Forretningskontor (stad) *",
    "Region *": "Fylke *",
    "Document language": "Dokumentspråk",
    "Main language of the document": "Hovudspråket i dokumentet",
    "Second language (optional)": "Andre språk (valfritt)",
    "Add an English version (annex)": "Legg til ein engelsk versjon (vedlegg)",
    "Add a French version (annex)": "Legg til ein fransk versjon (vedlegg)",
    "Co-operative type": "Type samvirke",
    "Your project": "Prosjektet dykkar",
    "Co-op name *": "Namnet på samvirket *",
    "Purpose of the co-operative": "Føremålet til samvirket",
    "Who are the members?": "Kven er medlemmene?",
    "Member composition": "Samansetjing av medlemmer",
    "Shares and fiscal year": "Andelar og rekneskapsår",
    "Fiscal year end": "Slutten på rekneskapsåret",
    "Board of directors": "Styre",
    "Board size": "Talet på styremedlemmer",
    "Members’ meeting": "Årsmøte",
    "Term length": "Funksjonstid",
    "Your answers": "Svara dykkar",
    "Your document": "Dokumentet dykkar",
    "Download PDF": "Last ned PDF",
    "Download ODT": "Last ned ODT",
    "Other formats": "Andre format",
    "Document preview": "Førehandsvising av dokumentet",
    "Close": "Lukk",
    "Edit": "Rediger",
    "Back": "Tilbake",
    "Continue": "Hald fram",
    "Home": "Framside",
    "Language": "Språk",
    "Dark mode": "Mørk modus",
    "Light mode": "Lys modus",
    "Worker co-operative": "Arbeidarsamvirke",
    "Consumer / user co-operative": "Forbrukar- / brukarsamvirke",
    "Multi-stakeholder co-operative": "Samvirke med fleire medlemsgrupper",
    "Producer co-operative": "Produsentsamvirke",
    "Housing co-operative": "Bustadsamvirke",
    "Other co-operative form": "Anna samvirkeform",
    "Project summary": "Samandrag av prosjektet",
    "Start a co-operative | Mutua": "Skip eit samvirke | Mutua",
    "Continue →": "Hald fram →",
    "← Back": "← Tilbake",
    "← Home": "← Framside"
  };
  var STEP = "Steg {a} av {b}";
  R.nn = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Stad",
    "Change": "Endre",
    "Which legal form matches your project?": "Kva juridisk form passar prosjektet dykkar?",
    "Members work in the co-operative.": "Medlemmene arbeider i samvirket.",
    "Members use the co-operative's goods or services.": "Medlemmene brukar varene eller tenestene til samvirket.",
    "Several member classes share governance.": "Fleire medlemsgrupper deler styringa.",
    "Members are independent producers using shared services.": "Medlemmene er sjølvstendige produsentar som brukar felles tenester.",
    "Local statute may define additional forms.": "Den lokale lova kan fastsetje andre former.",
    "Skip to the active question": "Gå til det aktuelle spørsmålet"
  });
  R.nn.push([/^View the (\d+) steps$/, function (_, n) { return "Sjå dei {n} stega".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).nn = {"questions": {"members": {"label": "Kven blir medlemmer i samvirket?", "options": {"workers": "Dei som arbeider der", "users": "Dei som kjøper eller brukar varene eller tenestene for eigen del", "producers": "Produsentar, handverkarar eller verksemder som samlar aktiviteten sin", "mixed": "Fleire av desse gruppene samstundes"}}, "work": {"label": "Skal medlemmene arbeide i samvirket?", "options": {"most": "Ja, det blir hovudarbeidet deira", "some": "Berre nokre av dei", "no": "Nei"}}, "purpose": {"label": "Kva er hovudføremålet med prosjektet?", "options": {"jobs": "Skape eller halde på gode arbeidsplassar", "access": "Gje tilgang til varer eller tenester til ein rimeleg pris", "market": "Kjøpe inn, foredle eller selje saman for verksemdene våre", "community": "Dekkje eit behov i lokalsamfunnet"}}, "groups": {"label": "Kor mange grupper med ulike interesser skal vere med i avgjerdene?", "options": {"one": "Berre éi gruppe", "several": "To eller fleire (til dømes arbeidarar og brukarar)"}}, "surplus": {"label": "Viss året endar med overskot, korleis skal det i hovudsak fordelast?", "options": {"work": "Etter arbeidet kvart medlem har bidrege med", "purchases": "Etter kjøpa til kvart medlem", "volume": "Etter mengdene kvart medlem har levert eller selt", "mission": "Mest reinvestert i føremålet"}}, "capital": {"label": "Kven skal i hovudsak skyte inn startkapitalen?", "options": {"workers": "Arbeidarane", "users": "Brukarane", "businesses": "Medlemsverksemdene", "mixed": "Fleire kjelder, også partnarar"}}, "supporters": {"label": "Vil partnarar (ein kommune, organisasjonar, sosiale investorar) bli medlemmer?", "options": {"yes": "Ja", "no": "Nei"}}, "existing": {"label": "Vil dei tilsette i hovudsak saman kjøpe ein del i verksemda som tilset dei?", "options": {"yes": "Ja", "no": "Nei"}}}, "ui": {"alternative": "Eit anna alternativ", "choose": "Vel denne typen", "hubGo": "Lag vedtektene med denne typen", "hubTitle": "Kva type samvirke?", "incomplete": "Svar på alle spørsmåla.", "intro": "Svar på nokre enkle spørsmål. Typen kan alltid endrast seinare.", "recommended": "Tilrådd type", "restart": "Start på nytt", "submit": "Sjå tilrådinga", "title": "Eg veit ikkje kva type eg skal velje"}, "why": {"worker": "Svara dykkar set arbeidet til medlemmene i sentrum: dei tek avgjerdene og deler overskotet etter arbeidet dei bidreg med. Forma «{type}» er laga for dette.", "consumer": "Medlemmene dykkar er i hovudsak dei som brukar varene eller tenestene, og overskotet går attende til dei etter kjøpa deira. Forma «{type}» passar denne modellen.", "multi_stakeholder": "Fleire grupper med ulike interesser deler prosjektet og avgjerdene. Forma «{type}» samlar dei i eitt samvirke.", "producer": "Medlemmene dykkar er produsentar eller verksemder som samlar aktiviteten, og overskotet følgjer mengdene til kvar einskild. Forma «{type}» dekkjer dette behovet.", "worker_shareholder": "Dei tilsette vil saman eige ein del i verksemda som tilset dei. Forma «{type}» er bygd for dette."}};
})();

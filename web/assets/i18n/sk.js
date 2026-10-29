/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (sk), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.sk = {
    "Start a co-operative": "Založiť družstvo",
    "Loading the legal module…": "Načítava sa právny modul…",
    "Where and what form?": "Kde a v akej forme?",
    "Your project and its purpose": "Váš projekt a jeho účel",
    "Members and shares": "Členovia a podiely",
    "Board and protections": "Predstavenstvo a záruky",
    "Check and download": "Kontrola a stiahnutie",
    "Registered office (city) *": "Sídlo (mesto) *",
    "Region *": "Kraj *",
    "Document language": "Jazyk dokumentu",
    "Main language of the document": "Hlavný jazyk dokumentu",
    "Second language (optional)": "Druhý jazyk (voliteľné)",
    "Add an English version (annex)": "Pridať anglickú verziu (príloha)",
    "Add a French version (annex)": "Pridať francúzsku verziu (príloha)",
    "Co-operative type": "Typ družstva",
    "Your project": "Váš projekt",
    "Co-op name *": "Názov družstva *",
    "Purpose of the co-operative": "Účel družstva",
    "Who are the members?": "Kto sú členovia?",
    "Member composition": "Zloženie členov",
    "Shares and fiscal year": "Podiely a účtovné obdobie",
    "Fiscal year end": "Koniec účtovného obdobia",
    "Board of directors": "Predstavenstvo",
    "Board size": "Počet členov predstavenstva",
    "Members’ meeting": "Členská schôdza",
    "Term length": "Dĺžka funkčného obdobia",
    "Your answers": "Vaše odpovede",
    "Your document": "Váš dokument",
    "Download PDF": "Stiahnuť PDF",
    "Download ODT": "Stiahnuť ODT",
    "Other formats": "Ďalšie formáty",
    "Document preview": "Náhľad dokumentu",
    "Close": "Zavrieť",
    "Edit": "Upraviť",
    "Back": "Späť",
    "Continue": "Pokračovať",
    "Home": "Domov",
    "Language": "Jazyk",
    "Dark mode": "Tmavý režim",
    "Light mode": "Svetlý režim",
    "Worker co-operative": "Pracovné družstvo",
    "Consumer / user co-operative": "Spotrebné / používateľské družstvo",
    "Multi-stakeholder co-operative": "Družstvo viacerých skupín členov",
    "Producer co-operative": "Výrobné družstvo",
    "Housing co-operative": "Bytové družstvo",
    "Other co-operative form": "Iná družstevná forma",
    "Project summary": "Zhrnutie projektu",
    "Start a co-operative | Mutua": "Založiť družstvo | Mutua",
    "Continue →": "Pokračovať →",
    "← Back": "← Späť",
    "← Home": "← Domov"
  };
  var STEP = "Krok {a} z {b}";
  R.sk = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Miesto",
    "Change": "Zmeniť",
    "Which legal form matches your project?": "Aká právna forma zodpovedá vášmu projektu?",
    "Members work in the co-operative.": "Členovia pracujú v družstve.",
    "Members use the co-operative's goods or services.": "Členovia využívajú tovar alebo služby družstva.",
    "Several member classes share governance.": "Niekoľko skupín členov sa delí o riadenie.",
    "Members are independent producers using shared services.": "Členovia sú samostatní výrobcovia využívajúci spoločné služby.",
    "Local statute may define additional forms.": "Miestny zákon môže ustanoviť ďalšie formy.",
    "Skip to the active question": "Prejsť na aktuálnu otázku"
  });
  R.sk.push([/^View the (\d+) steps$/, function (_, n) { return "Zobraziť {n} krokov".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).sk = {"questions": {"members": {"label": "Kto budú členovia družstva?", "options": {"workers": "Ľudia, ktorí v ňom pracujú", "users": "Ľudia, ktorí kupujú alebo využívajú jeho tovar či služby pre seba", "producers": "Výrobcovia, remeselníci alebo firmy, ktorí spájajú svoju činnosť", "mixed": "Niekoľko z týchto skupín naraz"}}, "work": {"label": "Budú členovia v družstve pracovať?", "options": {"most": "Áno, bude to ich hlavná práca", "some": "Len niektorí", "no": "Nie"}}, "purpose": {"label": "Aký je hlavný účel projektu?", "options": {"jobs": "Vytvoriť alebo udržať dobré pracovné miesta", "access": "Sprístupniť tovar alebo služby za férovú cenu", "market": "Spoločne nakupovať, spracúvať alebo predávať pre naše firmy", "community": "Naplniť potrebu komunity"}}, "groups": {"label": "Koľko skupín s rôznymi záujmami sa bude podieľať na rozhodovaní?", "options": {"one": "Len jedna skupina", "several": "Dve alebo viac (napr. pracovníci a používatelia)"}}, "surplus": {"label": "Ak sa rok skončí prebytkom, ako ho hlavne rozdeliť?", "options": {"work": "Podľa práce, ktorú každý člen odviedol", "purchases": "Podľa nákupov každého člena", "volume": "Podľa množstva, ktoré každý člen dodal alebo predal", "mission": "Väčšinou znovu investovať do poslania"}}, "capital": {"label": "Kto hlavne poskytne počiatočný kapitál?", "options": {"workers": "Pracovníci", "users": "Používatelia", "businesses": "Členské firmy", "mixed": "Viac zdrojov vrátane partnerov"}}, "supporters": {"label": "Chcú sa partneri (obec, organizácie, sociálni investori) stať členmi?", "options": {"yes": "Áno", "no": "Nie"}}, "existing": {"label": "Chcú pracovníci hlavne spoločne kúpiť podiel vo firme, ktorá ich zamestnáva?", "options": {"yes": "Áno", "no": "Nie"}}}, "ui": {"alternative": "Iná možnosť", "choose": "Zvoliť tento typ", "hubGo": "Pripraviť stanovy s týmto typom", "hubTitle": "Aký typ družstva?", "incomplete": "Odpovedzte, prosím, na všetky otázky.", "intro": "Odpovedzte na niekoľko jednoduchých otázok. Typ môžete kedykoľvek neskôr zmeniť.", "recommended": "Odporúčaný typ", "restart": "Začať odznova", "submit": "Zobraziť odporúčanie", "title": "Neviem, aký typ zvoliť"}, "why": {"worker": "Vaše odpovede stavajú do stredu prácu členov: rozhodujú oni a prebytok delia podľa odvedenej práce. Forma „{type}“ je na to určená.", "consumer": "Vaši členovia sú hlavne tí, ktorí využívajú tovar alebo služby, a prebytok sa im vracia podľa nákupov. Forma „{type}“ tomuto modelu zodpovedá.", "multi_stakeholder": "Niekoľko skupín s rôznymi záujmami zdieľa projekt aj rozhodovanie. Forma „{type}“ ich spája v jednom družstve.", "producer": "Vaši členovia sú výrobcovia alebo firmy spájajúce činnosť a prebytok sa riadi množstvom každého. Forma „{type}“ túto potrebu napĺňa.", "worker_shareholder": "Pracovníci chcú spoločne vlastniť podiel vo firme, ktorá ich zamestnáva. Forma „{type}“ je na to vytvorená."}};
})();

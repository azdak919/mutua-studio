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
})();

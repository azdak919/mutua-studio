/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (cs), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.cs = {
    "Start a co-operative": "Založit družstvo",
    "Loading the legal module…": "Načítání právního modulu…",
    "Where and what form?": "Kde a v jaké formě?",
    "Your project and its purpose": "Váš projekt a jeho účel",
    "Members and shares": "Členové a podíly",
    "Board and protections": "Představenstvo a záruky",
    "Check and download": "Kontrola a stažení",
    "Registered office (city) *": "Sídlo (město) *",
    "Region *": "Kraj *",
    "Document language": "Jazyk dokumentu",
    "Main language of the document": "Hlavní jazyk dokumentu",
    "Second language (optional)": "Druhý jazyk (volitelné)",
    "Add an English version (annex)": "Přidat anglickou verzi (příloha)",
    "Add a French version (annex)": "Přidat francouzskou verzi (příloha)",
    "Co-operative type": "Typ družstva",
    "Your project": "Váš projekt",
    "Co-op name *": "Název družstva *",
    "Purpose of the co-operative": "Účel družstva",
    "Who are the members?": "Kdo jsou členové?",
    "Member composition": "Složení členů",
    "Shares and fiscal year": "Podíly a účetní období",
    "Fiscal year end": "Konec účetního období",
    "Board of directors": "Představenstvo",
    "Board size": "Počet členů představenstva",
    "Members’ meeting": "Členská schůze",
    "Term length": "Délka funkčního období",
    "Your answers": "Vaše odpovědi",
    "Your document": "Váš dokument",
    "Download PDF": "Stáhnout PDF",
    "Download ODT": "Stáhnout ODT",
    "Other formats": "Další formáty",
    "Document preview": "Náhled dokumentu",
    "Close": "Zavřít",
    "Edit": "Upravit",
    "Back": "Zpět",
    "Continue": "Pokračovat",
    "Home": "Domů",
    "Language": "Jazyk",
    "Dark mode": "Tmavý režim",
    "Light mode": "Světlý režim",
    "Worker co-operative": "Pracovní družstvo",
    "Consumer / user co-operative": "Spotřební / uživatelské družstvo",
    "Multi-stakeholder co-operative": "Družstvo více skupin členů",
    "Producer co-operative": "Výrobní družstvo",
    "Housing co-operative": "Bytové družstvo",
    "Other co-operative form": "Jiná družstevní forma",
    "Project summary": "Shrnutí projektu",
    "Start a co-operative | Mutua": "Založit družstvo | Mutua",
    "Continue →": "Pokračovat →",
    "← Back": "← Zpět",
    "← Home": "← Domů"
  };
  var STEP = "Krok {a} z {b}";
  R.cs = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

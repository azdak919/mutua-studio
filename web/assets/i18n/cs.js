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
  Object.assign(D, {
    "Place": "Místo",
    "Change": "Změnit",
    "Which legal form matches your project?": "Jaká právní forma odpovídá vašemu projektu?",
    "Members work in the co-operative.": "Členové pracují v družstvu.",
    "Members use the co-operative's goods or services.": "Členové využívají zboží nebo služby družstva.",
    "Several member classes share governance.": "Několik skupin členů se dělí o řízení.",
    "Members are independent producers using shared services.": "Členové jsou samostatní výrobci využívající společné služby.",
    "Local statute may define additional forms.": "Místní zákon může stanovit další formy.",
    "Skip to the active question": "Přejít na aktuální otázku"
  });
  R.cs.push([/^View the (\d+) steps$/, function (_, n) { return "Zobrazit {n} kroků".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).cs = {"questions": {"members": {"label": "Kdo budou členové družstva?", "options": {"workers": "Lidé, kteří v něm pracují", "users": "Lidé, kteří kupují nebo využívají jeho zboží či služby pro sebe", "producers": "Výrobci, řemeslníci nebo firmy, kteří spojují svou činnost", "mixed": "Několik těchto skupin zároveň"}}, "work": {"label": "Budou členové v družstvu pracovat?", "options": {"most": "Ano, bude to jejich hlavní práce", "some": "Jen někteří", "no": "Ne"}}, "purpose": {"label": "Jaký je hlavní účel projektu?", "options": {"jobs": "Vytvořit nebo udržet dobrá pracovní místa", "access": "Zpřístupnit zboží nebo služby za férovou cenu", "market": "Společně nakupovat, zpracovávat nebo prodávat pro naše firmy", "community": "Naplnit potřebu komunity"}}, "groups": {"label": "Kolik skupin s různými zájmy se bude podílet na rozhodování?", "options": {"one": "Jen jedna skupina", "several": "Dvě nebo více (např. pracovníci a uživatelé)"}}, "surplus": {"label": "Skončí-li rok přebytkem, jak se má hlavně rozdělit?", "options": {"work": "Podle práce, kterou každý člen odvedl", "purchases": "Podle nákupů každého člena", "volume": "Podle množství, které každý člen dodal nebo prodal", "mission": "Většinou znovu investovat do poslání"}}, "capital": {"label": "Kdo hlavně poskytne počáteční kapitál?", "options": {"workers": "Pracovníci", "users": "Uživatelé", "businesses": "Členské firmy", "mixed": "Více zdrojů včetně partnerů"}}, "supporters": {"label": "Chtějí se partneři (obec, organizace, sociální investoři) stát členy?", "options": {"yes": "Ano", "no": "Ne"}}, "existing": {"label": "Chtějí pracovníci hlavně společně koupit podíl ve firmě, která je zaměstnává?", "options": {"yes": "Ano", "no": "Ne"}}}, "ui": {"alternative": "Jiná možnost", "choose": "Zvolit tento typ", "hubGo": "Sepsat stanovy s tímto typem", "hubTitle": "Jaký typ družstva?", "incomplete": "Odpovězte prosím na všechny otázky.", "intro": "Odpovězte na několik jednoduchých otázek. Typ lze kdykoli později změnit.", "recommended": "Doporučený typ", "restart": "Začít znovu", "submit": "Zobrazit doporučení", "title": "Nevím, jaký typ zvolit"}, "why": {"worker": "Vaše odpovědi staví do středu práci členů: rozhodují oni a přebytek dělí podle odvedené práce. Forma „{type}“ je k tomu určena.", "consumer": "Vaši členové jsou hlavně ti, kdo využívají zboží nebo služby, a přebytek se jim vrací podle nákupů. Forma „{type}“ tomuto modelu odpovídá.", "multi_stakeholder": "Několik skupin s různými zájmy sdílí projekt i rozhodování. Forma „{type}“ je spojuje v jednom družstvu.", "producer": "Vaši členové jsou výrobci nebo firmy spojující činnost a přebytek se řídí množstvím každého. Forma „{type}“ tuto potřebu naplňuje.", "worker_shareholder": "Pracovníci chtějí společně vlastnit podíl ve firmě, která je zaměstnává. Forma „{type}“ je pro to vytvořena."}};
})();

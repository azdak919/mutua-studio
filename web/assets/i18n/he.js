/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (he), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.he = {
    "Start a co-operative": "הקמת קואופרטיב",
    "Loading the legal module…": "טוען את המודול המשפטי…",
    "Where and what form?": "איפה ובאיזו צורה?",
    "Your project and its purpose": "הפרויקט שלכם ומטרתו",
    "Members and shares": "חברים ומניות",
    "Board and protections": "דירקטוריון והגנות",
    "Check and download": "בדיקה והורדה",
    "Registered office (city) *": "מען רשום (עיר) *",
    "Region *": "אזור *",
    "Document language": "שפת המסמך",
    "Main language of the document": "השפה העיקרית של המסמך",
    "Second language (optional)": "שפה שנייה (רשות)",
    "Add an English version (annex)": "הוספת גרסה באנגלית (נספח)",
    "Add a French version (annex)": "הוספת גרסה בצרפתית (נספח)",
    "Co-operative type": "סוג הקואופרטיב",
    "Your project": "הפרויקט שלכם",
    "Co-op name *": "שם הקואופרטיב *",
    "Purpose of the co-operative": "מטרת הקואופרטיב",
    "Who are the members?": "מי החברים?",
    "Member composition": "הרכב החברים",
    "Shares and fiscal year": "מניות ושנת כספים",
    "Fiscal year end": "סוף שנת הכספים",
    "Board of directors": "דירקטוריון",
    "Board size": "מספר חברי הדירקטוריון",
    "Members’ meeting": "אסיפת החברים",
    "Term length": "משך הכהונה",
    "Your answers": "התשובות שלכם",
    "Your document": "המסמך שלכם",
    "Download PDF": "הורדת PDF",
    "Download ODT": "הורדת ODT",
    "Other formats": "תבניות נוספות",
    "Document preview": "תצוגה מקדימה של המסמך",
    "Close": "סגירה",
    "Edit": "עריכה",
    "Back": "חזרה",
    "Continue": "המשך",
    "Home": "דף הבית",
    "Language": "שפה",
    "Dark mode": "מצב כהה",
    "Light mode": "מצב בהיר",
    "Worker co-operative": "קואופרטיב עובדים",
    "Consumer / user co-operative": "קואופרטיב צרכנים / משתמשים",
    "Multi-stakeholder co-operative": "קואופרטיב רב־שותפים",
    "Producer co-operative": "קואופרטיב יצרנים",
    "Housing co-operative": "קואופרטיב דיור",
    "Other co-operative form": "צורה קואופרטיבית אחרת",
    "Project summary": "סיכום הפרויקט",
    "Start a co-operative | Mutua": "הקמת קואופרטיב | Mutua",
    "Continue →": "המשך ←",
    "← Back": "→ חזרה",
    "← Home": "→ דף הבית"
  };
  var STEP = "שלב {a} מתוך {b}";
  R.he = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

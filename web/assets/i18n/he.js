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
  Object.assign(D, {
    "Place": "מקום",
    "Change": "שינוי",
    "Which legal form matches your project?": "איזו צורה משפטית מתאימה לפרויקט שלכם?",
    "Members work in the co-operative.": "החברים עובדים בקואופרטיב.",
    "Members use the co-operative's goods or services.": "החברים משתמשים בסחורות או בשירותים של הקואופרטיב.",
    "Several member classes share governance.": "כמה קבוצות חברים חולקות את הניהול.",
    "Members are independent producers using shared services.": "החברים הם יצרנים עצמאיים שמשתמשים בשירותים משותפים.",
    "Local statute may define additional forms.": "החוק המקומי עשוי לקבוע צורות נוספות.",
    "Skip to the active question": "מעבר לשאלה הנוכחית"
  });
  R.he.push([/^View the (\d+) steps$/, function (_, n) { return "הצגת {n} השלבים".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).he = {"questions": {"members": {"label": "מי יהיו חברי הקואופרטיב?", "options": {"workers": "האנשים שעובדים בו", "users": "האנשים שקונים או משתמשים בסחורות או בשירותים שלו לעצמם", "producers": "יצרנים, בעלי מלאכה או עסקים שמאחדים את פעילותם", "mixed": "כמה מהקבוצות האלה יחד"}}, "work": {"label": "האם החברים יעבדו בקואופרטיב?", "options": {"most": "כן, זו תהיה עבודתם העיקרית", "some": "רק חלק מהם", "no": "לא"}}, "purpose": {"label": "מהי המטרה העיקרית של הפרויקט?", "options": {"jobs": "ליצור או לשמור על משרות טובות", "access": "לתת גישה לסחורות או לשירותים במחיר הוגן", "market": "לקנות, לעבד או למכור יחד עבור העסקים שלנו", "community": "לענות על צורך בקהילה"}}, "groups": {"label": "כמה קבוצות עם אינטרסים שונים ישתתפו בהחלטות?", "options": {"one": "קבוצה אחת בלבד", "several": "שתיים או יותר (למשל עובדים ומשתמשים)"}}, "surplus": {"label": "אם השנה מסתיימת בעודף, איך הוא יחולק בעיקר?", "options": {"work": "לפי העבודה שכל חבר תרם", "purchases": "לפי הקניות של כל חבר", "volume": "לפי הכמויות שכל חבר סיפק או מכר", "mission": "רובו מושקע מחדש במטרה"}}, "capital": {"label": "מי יספק בעיקר את הון ההקמה?", "options": {"workers": "העובדים", "users": "המשתמשים", "businesses": "העסקים החברים", "mixed": "כמה מקורות, כולל שותפים"}}, "supporters": {"label": "האם שותפים (רשות מקומית, ארגונים, משקיעים חברתיים) רוצים להיות חברים?", "options": {"yes": "כן", "no": "לא"}}, "existing": {"label": "האם העובדים רוצים בעיקר לרכוש יחד חלק בחברה שמעסיקה אותם?", "options": {"yes": "כן", "no": "לא"}}}, "ui": {"alternative": "אפשרות אחרת", "choose": "בחירת סוג זה", "hubGo": "ניסוח האמנה עם סוג זה", "hubTitle": "איזה סוג קואופרטיב?", "incomplete": "נא לענות על כל השאלות.", "intro": "ענו על כמה שאלות פשוטות. תמיד אפשר לשנות את הסוג אחר כך.", "recommended": "הסוג המומלץ", "restart": "התחלה מחדש", "submit": "הצגת ההמלצה", "title": "אני לא יודע/ת איזה סוג לבחור"}, "why": {"worker": "התשובות שלכם שמות את עבודת החברים במרכז: הם מקבלים את ההחלטות וחולקים את העודף לפי העבודה שתרמו. הצורה „{type}” נועדה לכך.", "consumer": "החברים שלכם הם בעיקר מי שמשתמשים בסחורות או בשירותים, והעודף חוזר אליהם לפי הקניות שלהם. הצורה „{type}” מתאימה למודל הזה.", "multi_stakeholder": "כמה קבוצות עם אינטרסים שונים חולקות את הפרויקט ואת ההחלטות. הצורה „{type}” מאחדת אותן בקואופרטיב אחד.", "producer": "החברים שלכם הם יצרנים או עסקים שמאחדים את פעילותם, והעודף נקבע לפי הכמויות של כל אחד. הצורה „{type}” עונה על הצורך הזה.", "worker_shareholder": "העובדים רוצים להחזיק יחד חלק בחברה שמעסיקה אותם. הצורה „{type}” בנויה לכך."}};
})();

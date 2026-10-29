/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (ar), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.ar = {
    "Start a co-operative": "تأسيس تعاونية",
    "Loading the legal module…": "جارٍ تحميل الوحدة القانونية…",
    "Where and what form?": "أين وبأي شكل؟",
    "Your project and its purpose": "مشروعك وغايته",
    "Members and shares": "الأعضاء والحصص",
    "Board and protections": "مجلس الإدارة والضمانات",
    "Check and download": "المراجعة والتنزيل",
    "Registered office (city) *": "المقر (المدينة) *",
    "Region *": "المنطقة *",
    "Document language": "لغة الوثيقة",
    "Main language of the document": "اللغة الرئيسية للوثيقة",
    "Second language (optional)": "لغة ثانية (اختيارية)",
    "Add an English version (annex)": "إضافة نسخة إنجليزية (ملحق)",
    "Add a French version (annex)": "إضافة نسخة فرنسية (ملحق)",
    "Co-operative type": "نوع التعاونية",
    "Your project": "مشروعك",
    "Co-op name *": "اسم التعاونية *",
    "Purpose of the co-operative": "غاية التعاونية",
    "Who are the members?": "من هم الأعضاء؟",
    "Member composition": "تركيبة الأعضاء",
    "Shares and fiscal year": "الحصص والسنة المالية",
    "Fiscal year end": "نهاية السنة المالية",
    "Board of directors": "مجلس الإدارة",
    "Board size": "عدد أعضاء المجلس",
    "Members’ meeting": "الجمعية العامة للأعضاء",
    "Term length": "مدة الولاية",
    "Your answers": "إجاباتك",
    "Your document": "وثيقتك",
    "Download PDF": "تنزيل PDF",
    "Download ODT": "تنزيل ODT",
    "Other formats": "صيغ أخرى",
    "Document preview": "معاينة الوثيقة",
    "Close": "إغلاق",
    "Edit": "تعديل",
    "Back": "رجوع",
    "Continue": "متابعة",
    "Home": "الرئيسية",
    "Language": "اللغة",
    "Dark mode": "الوضع الداكن",
    "Light mode": "الوضع الفاتح",
    "Worker co-operative": "تعاونية عمال",
    "Consumer / user co-operative": "تعاونية مستهلكين / مستخدمين",
    "Multi-stakeholder co-operative": "تعاونية متعددة الأطراف",
    "Producer co-operative": "تعاونية منتجين",
    "Housing co-operative": "تعاونية سكنية",
    "Other co-operative form": "شكل تعاوني آخر",
    "Project summary": "ملخص المشروع",
    "Start a co-operative | Mutua": "تأسيس تعاونية | Mutua",
    "Continue →": "متابعة ←",
    "← Back": "→ رجوع",
    "← Home": "→ الرئيسية"
  };
  var STEP = "الخطوة {a} من {b}";
  R.ar = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

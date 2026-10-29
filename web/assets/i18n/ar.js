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
  Object.assign(D, {
    "Place": "المكان",
    "Change": "تغيير",
    "Which legal form matches your project?": "أي شكل قانوني يناسب مشروعك؟",
    "Members work in the co-operative.": "يعمل الأعضاء في التعاونية.",
    "Members use the co-operative's goods or services.": "يستخدم الأعضاء سلع التعاونية أو خدماتها.",
    "Several member classes share governance.": "تتقاسم عدة فئات من الأعضاء الإدارة.",
    "Members are independent producers using shared services.": "الأعضاء منتجون مستقلون يستخدمون خدمات مشتركة.",
    "Local statute may define additional forms.": "قد يحدد القانون المحلي أشكالًا أخرى.",
    "Skip to the active question": "الانتقال إلى السؤال الحالي"
  });
  R.ar.push([/^View the (\d+) steps$/, function (_, n) { return "عرض الخطوات الـ{n}".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).ar = {"questions": {"members": {"label": "من سيكون أعضاء التعاونية؟", "options": {"workers": "الأشخاص الذين يعملون فيها", "users": "الأشخاص الذين يشترون سلعها أو خدماتها أو يستخدمونها لأنفسهم", "producers": "منتجون أو حرفيون أو مؤسسات تجمع أنشطتها", "mixed": "عدة فئات من هؤلاء في آن واحد"}}, "work": {"label": "هل سيعمل الأعضاء في التعاونية؟", "options": {"most": "نعم، سيكون عملهم الرئيسي", "some": "بعضهم فقط", "no": "لا"}}, "purpose": {"label": "ما الغاية الرئيسية من المشروع؟", "options": {"jobs": "خلق وظائف جيدة أو الحفاظ عليها", "access": "إتاحة السلع أو الخدمات بسعر عادل", "market": "الشراء أو التحويل أو البيع معًا لمؤسساتنا", "community": "تلبية حاجة في المجتمع"}}, "groups": {"label": "كم مجموعة ذات مصالح مختلفة ستشارك في القرارات؟", "options": {"one": "مجموعة واحدة فقط", "several": "اثنتان أو أكثر (مثل العمال والمستخدمين)"}}, "surplus": {"label": "إذا انتهت السنة بفائض، فكيف يُوزَّع أساسًا؟", "options": {"work": "بحسب العمل الذي قدّمه كل عضو", "purchases": "بحسب مشتريات كل عضو", "volume": "بحسب الكميات التي سلّمها أو باعها كل عضو", "mission": "يُعاد استثمار معظمه في الرسالة"}}, "capital": {"label": "من سيقدّم رأس مال الانطلاق أساسًا؟", "options": {"workers": "العمال", "users": "المستخدمون", "businesses": "المؤسسات الأعضاء", "mixed": "عدة مصادر، منها الشركاء"}}, "supporters": {"label": "هل يرغب شركاء (بلدية، منظمات، مستثمرون اجتماعيون) في أن يصبحوا أعضاء؟", "options": {"yes": "نعم", "no": "لا"}}, "existing": {"label": "هل يريد العمال أساسًا أن يشتروا معًا حصة في الشركة التي توظفهم؟", "options": {"yes": "نعم", "no": "لا"}}}, "ui": {"alternative": "خيار آخر", "choose": "اختيار هذا النوع", "hubGo": "صياغة الميثاق بهذا النوع", "hubTitle": "أي نوع من التعاونيات؟", "incomplete": "يرجى الإجابة عن كل الأسئلة.", "intro": "أجب عن بعض الأسئلة البسيطة. يمكنك دائمًا تغيير النوع لاحقًا.", "recommended": "النوع الموصى به", "restart": "البدء من جديد", "submit": "عرض التوصية", "title": "لا أعرف أي نوع أختار"}, "why": {"worker": "إجاباتك تضع عمل الأعضاء في المركز: هم من يتخذون القرارات ويتقاسمون الفائض بحسب العمل الذي يقدّمونه. شكل «{type}» مصمَّم لذلك.", "consumer": "أعضاؤك هم أساسًا من يستخدمون السلع أو الخدمات، ويعود إليهم الفائض بحسب مشترياتهم. شكل «{type}» يناسب هذا النموذج.", "multi_stakeholder": "عدة مجموعات ذات مصالح مختلفة تتقاسم المشروع وقراراته. شكل «{type}» يجمعها في تعاونية واحدة.", "producer": "أعضاؤك منتجون أو مؤسسات تجمع أنشطتها، ويتبع الفائض كميات كل منهم. شكل «{type}» يلبي هذه الحاجة.", "worker_shareholder": "يريد العمال أن يمتلكوا معًا حصة في الشركة التي توظفهم. شكل «{type}» مبني لذلك."}};
})();

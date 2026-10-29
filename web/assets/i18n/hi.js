/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (hi), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.hi = {
    "Start a co-operative": "सहकारी समिति बनाएँ",
    "Loading the legal module…": "कानूनी मॉड्यूल लोड हो रहा है…",
    "Where and what form?": "कहाँ और किस रूप में?",
    "Your project and its purpose": "आपकी परियोजना और उसका उद्देश्य",
    "Members and shares": "सदस्य और शेयर",
    "Board and protections": "बोर्ड और सुरक्षा उपाय",
    "Check and download": "जाँचें और डाउनलोड करें",
    "Registered office (city) *": "पंजीकृत कार्यालय (शहर) *",
    "Region *": "राज्य *",
    "Document language": "दस्तावेज़ की भाषा",
    "Main language of the document": "दस्तावेज़ की मुख्य भाषा",
    "Second language (optional)": "दूसरी भाषा (वैकल्पिक)",
    "Add an English version (annex)": "अंग्रेज़ी संस्करण जोड़ें (परिशिष्ट)",
    "Add a French version (annex)": "फ़्रांसीसी संस्करण जोड़ें (परिशिष्ट)",
    "Co-operative type": "सहकारी समिति का प्रकार",
    "Your project": "आपकी परियोजना",
    "Co-op name *": "समिति का नाम *",
    "Purpose of the co-operative": "समिति का उद्देश्य",
    "Who are the members?": "सदस्य कौन हैं?",
    "Member composition": "सदस्यों की संरचना",
    "Shares and fiscal year": "शेयर और वित्तीय वर्ष",
    "Fiscal year end": "वित्तीय वर्ष की समाप्ति",
    "Board of directors": "निदेशक मंडल",
    "Board size": "बोर्ड का आकार",
    "Members’ meeting": "सदस्यों की आम सभा",
    "Term length": "कार्यकाल",
    "Your answers": "आपके उत्तर",
    "Your document": "आपका दस्तावेज़",
    "Download PDF": "PDF डाउनलोड करें",
    "Download ODT": "ODT डाउनलोड करें",
    "Other formats": "अन्य प्रारूप",
    "Document preview": "दस्तावेज़ पूर्वावलोकन",
    "Close": "बंद करें",
    "Edit": "संपादित करें",
    "Back": "पीछे",
    "Continue": "आगे बढ़ें",
    "Home": "मुखपृष्ठ",
    "Language": "भाषा",
    "Dark mode": "डार्क मोड",
    "Light mode": "लाइट मोड",
    "Worker co-operative": "श्रमिक सहकारी समिति",
    "Consumer / user co-operative": "उपभोक्ता / उपयोगकर्ता सहकारी समिति",
    "Multi-stakeholder co-operative": "बहु-हितधारक सहकारी समिति",
    "Producer co-operative": "उत्पादक सहकारी समिति",
    "Housing co-operative": "आवास सहकारी समिति",
    "Other co-operative form": "अन्य सहकारी रूप",
    "Project summary": "परियोजना सारांश",
    "Start a co-operative | Mutua": "सहकारी समिति बनाएँ | Mutua",
    "Continue →": "आगे बढ़ें →",
    "← Back": "← पीछे",
    "← Home": "← मुखपृष्ठ"
  };
  var STEP = "चरण {a} / {b}";
  R.hi = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "स्थान",
    "Change": "बदलें",
    "Which legal form matches your project?": "आपकी परियोजना के लिए कौन-सा कानूनी रूप ठीक है?",
    "Members work in the co-operative.": "सदस्य सहकारी समिति में काम करते हैं।",
    "Members use the co-operative's goods or services.": "सदस्य समिति की वस्तुओं या सेवाओं का उपयोग करते हैं।",
    "Several member classes share governance.": "सदस्यों के कई वर्ग मिलकर संचालन करते हैं।",
    "Members are independent producers using shared services.": "सदस्य स्वतंत्र उत्पादक हैं जो साझा सेवाओं का उपयोग करते हैं।",
    "Local statute may define additional forms.": "स्थानीय कानून अन्य रूप भी तय कर सकता है।",
    "Skip to the active question": "वर्तमान प्रश्न पर जाएँ"
  });
  R.hi.push([/^View the (\d+) steps$/, function (_, n) { return "{n} चरण देखें".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).hi = {"questions": {"members": {"label": "समिति के सदस्य कौन होंगे?", "options": {"workers": "जो लोग उसमें काम करते हैं", "users": "जो लोग अपने लिए उसकी वस्तुएँ या सेवाएँ खरीदते या उपयोग करते हैं", "producers": "उत्पादक, कारीगर या व्यवसाय जो अपनी गतिविधियाँ एक साथ करते हैं", "mixed": "इनमें से कई समूह एक साथ"}}, "work": {"label": "क्या सदस्य समिति में काम करेंगे?", "options": {"most": "हाँ, यह उनका मुख्य काम होगा", "some": "केवल कुछ", "no": "नहीं"}}, "purpose": {"label": "परियोजना का मुख्य उद्देश्य क्या है?", "options": {"jobs": "अच्छे रोज़गार बनाना या बचाना", "access": "उचित मूल्य पर वस्तुएँ या सेवाएँ उपलब्ध कराना", "market": "अपने व्यवसायों के लिए मिलकर खरीदना, प्रसंस्करण करना या बेचना", "community": "समुदाय की किसी ज़रूरत को पूरा करना"}}, "groups": {"label": "अलग-अलग हितों वाले कितने समूह निर्णयों में भाग लेंगे?", "options": {"one": "केवल एक समूह", "several": "दो या अधिक (जैसे श्रमिक और उपयोगकर्ता)"}}, "surplus": {"label": "यदि वर्ष अधिशेष के साथ समाप्त हो, तो उसे मुख्य रूप से कैसे बाँटा जाए?", "options": {"work": "प्रत्येक सदस्य के योगदान किए गए काम के अनुसार", "purchases": "प्रत्येक सदस्य की खरीद के अनुसार", "volume": "प्रत्येक सदस्य द्वारा दी या बेची गई मात्रा के अनुसार", "mission": "अधिकांश उद्देश्य में फिर से निवेश"}}, "capital": {"label": "शुरुआती पूँजी मुख्य रूप से कौन देगा?", "options": {"workers": "श्रमिक", "users": "उपयोगकर्ता", "businesses": "सदस्य व्यवसाय", "mixed": "कई स्रोत, साझेदारों सहित"}}, "supporters": {"label": "क्या साझेदार (नगर निकाय, संगठन, सामाजिक निवेशक) सदस्य बनना चाहते हैं?", "options": {"yes": "हाँ", "no": "नहीं"}}, "existing": {"label": "क्या श्रमिक मुख्य रूप से मिलकर उस कंपनी में हिस्सेदारी खरीदना चाहते हैं जो उन्हें रोज़गार देती है?", "options": {"yes": "हाँ", "no": "नहीं"}}}, "ui": {"alternative": "दूसरा विकल्प", "choose": "यह प्रकार चुनें", "hubGo": "इस प्रकार के साथ उपनियम तैयार करें", "hubTitle": "कौन-सी सहकारी समिति?", "incomplete": "कृपया सभी प्रश्नों के उत्तर दें।", "intro": "कुछ सरल प्रश्नों के उत्तर दें। प्रकार बाद में कभी भी बदला जा सकता है।", "recommended": "अनुशंसित प्रकार", "restart": "फिर से शुरू करें", "submit": "अनुशंसा देखें", "title": "मुझे नहीं पता कौन-सा प्रकार चुनूँ"}, "why": {"worker": "आपके उत्तर सदस्यों के काम को केंद्र में रखते हैं: वे निर्णय लेते हैं और अधिशेष को अपने काम के अनुसार बाँटते हैं। “{type}” रूप इसी के लिए बना है।", "consumer": "आपके सदस्य मुख्य रूप से वस्तुओं या सेवाओं का उपयोग करने वाले लोग हैं, और अधिशेष उनकी खरीद के अनुसार उन्हें लौटता है। “{type}” रूप इस मॉडल के अनुकूल है।", "multi_stakeholder": "अलग-अलग हितों वाले कई समूह परियोजना और निर्णय साझा करते हैं। “{type}” रूप उन्हें एक ही समिति में जोड़ता है।", "producer": "आपके सदस्य अपनी गतिविधियाँ साथ लाने वाले उत्पादक या व्यवसाय हैं, और अधिशेष हर एक की मात्रा के अनुसार बँटता है। “{type}” रूप इस ज़रूरत को पूरा करता है।", "worker_shareholder": "श्रमिक मिलकर उस कंपनी में हिस्सेदारी रखना चाहते हैं जो उन्हें रोज़गार देती है। “{type}” रूप इसी के लिए बना है।"}};
})();

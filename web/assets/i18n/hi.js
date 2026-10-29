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
})();

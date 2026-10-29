/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (el), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.el = {
    "Start a co-operative": "Ίδρυση συνεταιρισμού",
    "Loading the legal module…": "Φόρτωση της νομικής ενότητας…",
    "Where and what form?": "Πού και με ποια μορφή;",
    "Your project and its purpose": "Το σχέδιό σας και ο σκοπός του",
    "Members and shares": "Μέλη και μερίδες",
    "Board and protections": "Διοικητικό συμβούλιο και εγγυήσεις",
    "Check and download": "Έλεγχος και λήψη",
    "Registered office (city) *": "Έδρα (πόλη) *",
    "Region *": "Περιφέρεια *",
    "Document language": "Γλώσσα του εγγράφου",
    "Main language of the document": "Κύρια γλώσσα του εγγράφου",
    "Second language (optional)": "Δεύτερη γλώσσα (προαιρετικά)",
    "Add an English version (annex)": "Προσθήκη αγγλικής έκδοσης (παράρτημα)",
    "Add a French version (annex)": "Προσθήκη γαλλικής έκδοσης (παράρτημα)",
    "Co-operative type": "Τύπος συνεταιρισμού",
    "Your project": "Το σχέδιό σας",
    "Co-op name *": "Επωνυμία συνεταιρισμού *",
    "Purpose of the co-operative": "Σκοπός του συνεταιρισμού",
    "Who are the members?": "Ποια είναι τα μέλη;",
    "Member composition": "Σύνθεση των μελών",
    "Shares and fiscal year": "Μερίδες και οικονομική χρήση",
    "Fiscal year end": "Λήξη οικονομικής χρήσης",
    "Board of directors": "Διοικητικό συμβούλιο",
    "Board size": "Αριθμός μελών του ΔΣ",
    "Members’ meeting": "Γενική συνέλευση των μελών",
    "Term length": "Διάρκεια θητείας",
    "Your answers": "Οι απαντήσεις σας",
    "Your document": "Το έγγραφό σας",
    "Download PDF": "Λήψη PDF",
    "Download ODT": "Λήψη ODT",
    "Other formats": "Άλλες μορφές",
    "Document preview": "Προεπισκόπηση εγγράφου",
    "Close": "Κλείσιμο",
    "Edit": "Επεξεργασία",
    "Back": "Πίσω",
    "Continue": "Συνέχεια",
    "Home": "Αρχική",
    "Language": "Γλώσσα",
    "Dark mode": "Σκούρο θέμα",
    "Light mode": "Ανοιχτό θέμα",
    "Worker co-operative": "Συνεταιρισμός εργαζομένων",
    "Consumer / user co-operative": "Συνεταιρισμός καταναλωτών / χρηστών",
    "Multi-stakeholder co-operative": "Συνεταιρισμός πολλών ομάδων μελών",
    "Producer co-operative": "Συνεταιρισμός παραγωγών",
    "Housing co-operative": "Οικοδομικός συνεταιρισμός",
    "Other co-operative form": "Άλλη συνεταιριστική μορφή",
    "Project summary": "Σύνοψη του σχεδίου",
    "Start a co-operative | Mutua": "Ίδρυση συνεταιρισμού | Mutua",
    "Continue →": "Συνέχεια →",
    "← Back": "← Πίσω",
    "← Home": "← Αρχική"
  };
  var STEP = "Βήμα {a} από {b}";
  R.el = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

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
  Object.assign(D, {
    "Place": "Τόπος",
    "Change": "Αλλαγή",
    "Which legal form matches your project?": "Ποια νομική μορφή ταιριάζει στο σχέδιό σας;",
    "Members work in the co-operative.": "Τα μέλη εργάζονται στον συνεταιρισμό.",
    "Members use the co-operative's goods or services.": "Τα μέλη χρησιμοποιούν τα αγαθά ή τις υπηρεσίες του συνεταιρισμού.",
    "Several member classes share governance.": "Πολλές κατηγορίες μελών μοιράζονται τη διοίκηση.",
    "Members are independent producers using shared services.": "Τα μέλη είναι ανεξάρτητοι παραγωγοί με κοινές υπηρεσίες.",
    "Local statute may define additional forms.": "Ο τοπικός νόμος μπορεί να προβλέπει και άλλες μορφές.",
    "Skip to the active question": "Μετάβαση στην τρέχουσα ερώτηση"
  });
  R.el.push([/^View the (\d+) steps$/, function (_, n) { return "Δείτε τα {n} βήματα".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).el = {"questions": {"members": {"label": "Ποια θα είναι τα μέλη του συνεταιρισμού;", "options": {"workers": "Όσοι εργάζονται σε αυτόν", "users": "Όσοι αγοράζουν ή χρησιμοποιούν τα αγαθά ή τις υπηρεσίες του για τον εαυτό τους", "producers": "Παραγωγοί, τεχνίτες ή επιχειρήσεις που συνενώνουν τις δραστηριότητές τους", "mixed": "Πολλές από αυτές τις ομάδες μαζί"}}, "work": {"label": "Θα εργάζονται τα μέλη στον συνεταιρισμό;", "options": {"most": "Ναι, θα είναι η κύρια εργασία τους", "some": "Μόνο ορισμένα", "no": "Όχι"}}, "purpose": {"label": "Ποιος είναι ο κύριος σκοπός του σχεδίου;", "options": {"jobs": "Να δημιουργήσει ή να διατηρήσει καλές θέσεις εργασίας", "access": "Να δώσει πρόσβαση σε αγαθά ή υπηρεσίες σε δίκαιη τιμή", "market": "Να αγοράζουμε, να μεταποιούμε ή να πουλάμε μαζί για τις επιχειρήσεις μας", "community": "Να καλύψει μια ανάγκη της κοινότητας"}}, "groups": {"label": "Πόσες ομάδες με διαφορετικά συμφέροντα θα συμμετέχουν στις αποφάσεις;", "options": {"one": "Μόνο μία ομάδα", "several": "Δύο ή περισσότερες (π.χ. εργαζόμενοι και χρήστες)"}}, "surplus": {"label": "Αν η χρήση κλείσει με πλεόνασμα, πώς θα μοιραστεί κυρίως;", "options": {"work": "Ανάλογα με την εργασία κάθε μέλους", "purchases": "Ανάλογα με τις αγορές κάθε μέλους", "volume": "Ανάλογα με τις ποσότητες που παρέδωσε ή πούλησε κάθε μέλος", "mission": "Κυρίως επανεπένδυση στον σκοπό"}}, "capital": {"label": "Ποιος θα δώσει κυρίως το αρχικό κεφάλαιο;", "options": {"workers": "Οι εργαζόμενοι", "users": "Οι χρήστες", "businesses": "Οι επιχειρήσεις-μέλη", "mixed": "Διάφορες πηγές, μαζί με εταίρους"}}, "supporters": {"label": "Θέλουν εταίροι (δήμος, οργανώσεις, κοινωνικοί επενδυτές) να γίνουν μέλη;", "options": {"yes": "Ναι", "no": "Όχι"}}, "existing": {"label": "Θέλουν κυρίως οι εργαζόμενοι να αγοράσουν μαζί μερίδιο στην εταιρεία που τους απασχολεί;", "options": {"yes": "Ναι", "no": "Όχι"}}}, "ui": {"alternative": "Άλλη επιλογή", "choose": "Επιλογή αυτού του τύπου", "hubGo": "Σύνταξη καταστατικού με αυτόν τον τύπο", "hubTitle": "Ποιος τύπος συνεταιρισμού;", "incomplete": "Απαντήστε σε όλες τις ερωτήσεις.", "intro": "Απαντήστε σε λίγες απλές ερωτήσεις. Μπορείτε πάντα να αλλάξετε τον τύπο αργότερα.", "recommended": "Προτεινόμενος τύπος", "restart": "Από την αρχή", "submit": "Δείτε την πρόταση", "title": "Δεν ξέρω ποιον τύπο να διαλέξω"}, "why": {"worker": "Οι απαντήσεις σας βάζουν στο κέντρο την εργασία των μελών: αυτά αποφασίζουν και μοιράζονται το πλεόνασμα ανάλογα με την εργασία τους. Η μορφή «{type}» είναι φτιαγμένη γι’ αυτό.", "consumer": "Τα μέλη σας είναι κυρίως όσοι χρησιμοποιούν τα αγαθά ή τις υπηρεσίες, και το πλεόνασμα επιστρέφει σε αυτά ανάλογα με τις αγορές τους. Η μορφή «{type}» ταιριάζει σε αυτό το μοντέλο.", "multi_stakeholder": "Πολλές ομάδες με διαφορετικά συμφέροντα μοιράζονται το σχέδιο και τις αποφάσεις. Η μορφή «{type}» τις ενώνει σε έναν συνεταιρισμό.", "producer": "Τα μέλη σας είναι παραγωγοί ή επιχειρήσεις που συνενώνουν δραστηριότητες, και το πλεόνασμα ακολουθεί τις ποσότητες του καθενός. Η μορφή «{type}» καλύπτει αυτή την ανάγκη.", "worker_shareholder": "Οι εργαζόμενοι θέλουν να κατέχουν μαζί μερίδιο στην εταιρεία που τους απασχολεί. Η μορφή «{type}» είναι φτιαγμένη γι’ αυτό."}};
})();

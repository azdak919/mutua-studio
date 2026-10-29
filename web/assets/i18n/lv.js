/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (lv), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.lv = {
    "Start a co-operative": "Dibināt kooperatīvu",
    "Loading the legal module…": "Ielādē juridisko moduli…",
    "Where and what form?": "Kur un kādā formā?",
    "Your project and its purpose": "Jūsu projekts un tā mērķis",
    "Members and shares": "Biedri un daļas",
    "Board and protections": "Valde un aizsardzības",
    "Check and download": "Pārbaudīt un lejupielādēt",
    "Registered office (city) *": "Juridiskā adrese (pilsēta) *",
    "Region *": "Reģions *",
    "Document language": "Dokumenta valoda",
    "Main language of the document": "Dokumenta galvenā valoda",
    "Second language (optional)": "Otrā valoda (pēc izvēles)",
    "Add an English version (annex)": "Pievienot angļu versiju (pielikums)",
    "Add a French version (annex)": "Pievienot franču versiju (pielikums)",
    "Co-operative type": "Kooperatīva veids",
    "Your project": "Jūsu projekts",
    "Co-op name *": "Kooperatīva nosaukums *",
    "Purpose of the co-operative": "Kooperatīva mērķis",
    "Who are the members?": "Kas ir biedri?",
    "Member composition": "Biedru sastāvs",
    "Shares and fiscal year": "Daļas un finanšu gads",
    "Fiscal year end": "Finanšu gada beigas",
    "Board of directors": "Valde",
    "Board size": "Valdes locekļu skaits",
    "Members’ meeting": "Biedru kopsapulce",
    "Term length": "Pilnvaru termiņš",
    "Your answers": "Jūsu atbildes",
    "Your document": "Jūsu dokuments",
    "Download PDF": "Lejupielādēt PDF",
    "Download ODT": "Lejupielādēt ODT",
    "Other formats": "Citi formāti",
    "Document preview": "Dokumenta priekšskatījums",
    "Close": "Aizvērt",
    "Edit": "Rediģēt",
    "Back": "Atpakaļ",
    "Continue": "Turpināt",
    "Home": "Sākums",
    "Language": "Valoda",
    "Dark mode": "Tumšais režīms",
    "Light mode": "Gaišais režīms",
    "Worker co-operative": "Darbinieku kooperatīvs",
    "Consumer / user co-operative": "Patērētāju / lietotāju kooperatīvs",
    "Multi-stakeholder co-operative": "Vairāku biedru grupu kooperatīvs",
    "Producer co-operative": "Ražotāju kooperatīvs",
    "Housing co-operative": "Mājokļu kooperatīvs",
    "Other co-operative form": "Cita kooperatīva forma",
    "Project summary": "Projekta kopsavilkums",
    "Start a co-operative | Mutua": "Dibināt kooperatīvu | Mutua",
    "Continue →": "Turpināt →",
    "← Back": "← Atpakaļ",
    "← Home": "← Sākums"
  };
  var STEP = "{a}. solis no {b}";
  R.lv = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Vieta",
    "Change": "Mainīt",
    "Which legal form matches your project?": "Kāda juridiskā forma der jūsu projektam?",
    "Members work in the co-operative.": "Biedri strādā kooperatīvā.",
    "Members use the co-operative's goods or services.": "Biedri izmanto kooperatīva preces vai pakalpojumus.",
    "Several member classes share governance.": "Vairākas biedru grupas kopīgi pārvalda kooperatīvu.",
    "Members are independent producers using shared services.": "Biedri ir neatkarīgi ražotāji, kas izmanto kopīgus pakalpojumus.",
    "Local statute may define additional forms.": "Vietējais likums var paredzēt citas formas.",
    "Skip to the active question": "Pāriet uz pašreizējo jautājumu"
  });
  R.lv.push([/^View the (\d+) steps$/, function (_, n) { return "Skatīt {n} soļus".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).lv = {"questions": {"members": {"label": "Kas būs kooperatīva biedri?", "options": {"workers": "Cilvēki, kas tajā strādā", "users": "Cilvēki, kas sev pērk vai izmanto tā preces vai pakalpojumus", "producers": "Ražotāji, amatnieki vai uzņēmumi, kas apvieno savu darbību", "mixed": "Vairākas no šīm grupām vienlaikus"}}, "work": {"label": "Vai biedri strādās kooperatīvā?", "options": {"most": "Jā, tas būs viņu galvenais darbs", "some": "Tikai daži", "no": "Nē"}}, "purpose": {"label": "Kāds ir projekta galvenais mērķis?", "options": {"jobs": "Radīt vai saglabāt labas darba vietas", "access": "Nodrošināt preces vai pakalpojumus par godīgu cenu", "market": "Kopā iepirkt, pārstrādāt vai pārdot mūsu uzņēmumiem", "community": "Apmierināt kopienas vajadzību"}}, "groups": {"label": "Cik grupu ar atšķirīgām interesēm piedalīsies lēmumos?", "options": {"one": "Tikai viena grupa", "several": "Divas vai vairāk (piemēram, darbinieki un lietotāji)"}}, "surplus": {"label": "Ja gads beidzas ar pārpalikumu, kā to galvenokārt sadalīt?", "options": {"work": "Pēc katra biedra ieguldītā darba", "purchases": "Pēc katra biedra pirkumiem", "volume": "Pēc katra biedra piegādātā vai pārdotā apjoma", "mission": "Lielākoties atkārtoti ieguldīt misijā"}}, "capital": {"label": "Kas galvenokārt nodrošinās sākuma kapitālu?", "options": {"workers": "Darbinieki", "users": "Lietotāji", "businesses": "Biedru uzņēmumi", "mixed": "Vairāki avoti, arī partneri"}}, "supporters": {"label": "Vai partneri (pašvaldība, organizācijas, sociālie investori) vēlas kļūt par biedriem?", "options": {"yes": "Jā", "no": "Nē"}}, "existing": {"label": "Vai darbinieki galvenokārt vēlas kopā iegādāties daļu uzņēmumā, kas viņus nodarbina?", "options": {"yes": "Jā", "no": "Nē"}}}, "ui": {"alternative": "Cita iespēja", "choose": "Izvēlēties šo veidu", "hubGo": "Sagatavot statūtus ar šo veidu", "hubTitle": "Kāds kooperatīvs?", "incomplete": "Lūdzu, atbildiet uz visiem jautājumiem.", "intro": "Atbildiet uz dažiem vienkāršiem jautājumiem. Veidu vienmēr var mainīt vēlāk.", "recommended": "Ieteicamais veids", "restart": "Sākt no jauna", "submit": "Skatīt ieteikumu", "title": "Nezinu, kuru veidu izvēlēties"}, "why": {"worker": "Jūsu atbildes centrā liek biedru darbu: viņi pieņem lēmumus un dala pārpalikumu pēc ieguldītā darba. Forma “{type}” ir radīta tam.", "consumer": "Jūsu biedri galvenokārt ir preču vai pakalpojumu lietotāji, un pārpalikums atgriežas pie viņiem pēc pirkumiem. Forma “{type}” atbilst šim modelim.", "multi_stakeholder": "Vairākas grupas ar atšķirīgām interesēm dala projektu un lēmumus. Forma “{type}” apvieno tās vienā kooperatīvā.", "producer": "Jūsu biedri ir ražotāji vai uzņēmumi, kas apvieno darbību, un pārpalikums seko katra apjomam. Forma “{type}” atbilst šai vajadzībai.", "worker_shareholder": "Darbinieki vēlas kopā piederēt daļai uzņēmumā, kas viņus nodarbina. Forma “{type}” ir veidota tam."}};
})();

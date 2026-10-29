/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (lt), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.lt = {
    "Start a co-operative": "Įsteigti kooperatyvą",
    "Loading the legal module…": "Įkeliamas teisinis modulis…",
    "Where and what form?": "Kur ir kokia forma?",
    "Your project and its purpose": "Jūsų projektas ir jo tikslas",
    "Members and shares": "Nariai ir pajai",
    "Board and protections": "Valdyba ir apsaugos",
    "Check and download": "Patikrinti ir atsisiųsti",
    "Registered office (city) *": "Buveinė (miestas) *",
    "Region *": "Apskritis *",
    "Document language": "Dokumento kalba",
    "Main language of the document": "Pagrindinė dokumento kalba",
    "Second language (optional)": "Antra kalba (neprivaloma)",
    "Add an English version (annex)": "Pridėti anglišką versiją (priedas)",
    "Add a French version (annex)": "Pridėti prancūzišką versiją (priedas)",
    "Co-operative type": "Kooperatyvo rūšis",
    "Your project": "Jūsų projektas",
    "Co-op name *": "Kooperatyvo pavadinimas *",
    "Purpose of the co-operative": "Kooperatyvo tikslas",
    "Who are the members?": "Kas yra nariai?",
    "Member composition": "Narių sudėtis",
    "Shares and fiscal year": "Pajai ir finansiniai metai",
    "Fiscal year end": "Finansinių metų pabaiga",
    "Board of directors": "Valdyba",
    "Board size": "Valdybos dydis",
    "Members’ meeting": "Visuotinis narių susirinkimas",
    "Term length": "Kadencijos trukmė",
    "Your answers": "Jūsų atsakymai",
    "Your document": "Jūsų dokumentas",
    "Download PDF": "Atsisiųsti PDF",
    "Download ODT": "Atsisiųsti ODT",
    "Other formats": "Kiti formatai",
    "Document preview": "Dokumento peržiūra",
    "Close": "Uždaryti",
    "Edit": "Redaguoti",
    "Back": "Atgal",
    "Continue": "Tęsti",
    "Home": "Pradžia",
    "Language": "Kalba",
    "Dark mode": "Tamsus režimas",
    "Light mode": "Šviesus režimas",
    "Worker co-operative": "Darbuotojų kooperatyvas",
    "Consumer / user co-operative": "Vartotojų / naudotojų kooperatyvas",
    "Multi-stakeholder co-operative": "Kelių narių grupių kooperatyvas",
    "Producer co-operative": "Gamintojų kooperatyvas",
    "Housing co-operative": "Būsto kooperatyvas",
    "Other co-operative form": "Kita kooperatyvo forma",
    "Project summary": "Projekto santrauka",
    "Start a co-operative | Mutua": "Įsteigti kooperatyvą | Mutua",
    "Continue →": "Tęsti →",
    "← Back": "← Atgal",
    "← Home": "← Pradžia"
  };
  var STEP = "{a} žingsnis iš {b}";
  R.lt = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Vieta",
    "Change": "Keisti",
    "Which legal form matches your project?": "Kokia teisinė forma tinka jūsų projektui?",
    "Members work in the co-operative.": "Nariai dirba kooperatyve.",
    "Members use the co-operative's goods or services.": "Nariai naudojasi kooperatyvo prekėmis ar paslaugomis.",
    "Several member classes share governance.": "Kelios narių grupės kartu valdo kooperatyvą.",
    "Members are independent producers using shared services.": "Nariai yra savarankiški gamintojai, besinaudojantys bendromis paslaugomis.",
    "Local statute may define additional forms.": "Vietos įstatymas gali numatyti kitų formų.",
    "Skip to the active question": "Pereiti prie dabartinio klausimo"
  });
  R.lt.push([/^View the (\d+) steps$/, function (_, n) { return "Peržiūrėti {n} žingsnius".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).lt = {"questions": {"members": {"label": "Kas bus kooperatyvo nariai?", "options": {"workers": "Jame dirbantys žmonės", "users": "Žmonės, kurie sau perka ar naudoja jo prekes ar paslaugas", "producers": "Gamintojai, amatininkai ar įmonės, jungiantys savo veiklą", "mixed": "Kelios iš šių grupių kartu"}}, "work": {"label": "Ar nariai dirbs kooperatyve?", "options": {"most": "Taip, tai bus jų pagrindinis darbas", "some": "Tik kai kurie", "no": "Ne"}}, "purpose": {"label": "Koks pagrindinis projekto tikslas?", "options": {"jobs": "Kurti ar išsaugoti geras darbo vietas", "access": "Suteikti prekių ar paslaugų už teisingą kainą", "market": "Kartu pirkti, perdirbti ar parduoti mūsų įmonėms", "community": "Patenkinti bendruomenės poreikį"}}, "groups": {"label": "Kiek skirtingų interesų grupių dalyvaus priimant sprendimus?", "options": {"one": "Tik viena grupė", "several": "Dvi ar daugiau (pvz., darbuotojai ir naudotojai)"}}, "surplus": {"label": "Jei metai baigiasi pertekliumi, kaip jį daugiausia paskirstyti?", "options": {"work": "Pagal kiekvieno nario įdėtą darbą", "purchases": "Pagal kiekvieno nario pirkimus", "volume": "Pagal kiekvieno nario pristatytus ar parduotus kiekius", "mission": "Daugiausia reinvestuoti į misiją"}}, "capital": {"label": "Kas daugiausia suteiks pradinį kapitalą?", "options": {"workers": "Darbuotojai", "users": "Naudotojai", "businesses": "Narės įmonės", "mixed": "Keli šaltiniai, įskaitant partnerius"}}, "supporters": {"label": "Ar partneriai (savivaldybė, organizacijos, socialiniai investuotojai) nori tapti nariais?", "options": {"yes": "Taip", "no": "Ne"}}, "existing": {"label": "Ar darbuotojai daugiausia nori kartu įsigyti dalį juos įdarbinančioje įmonėje?", "options": {"yes": "Taip", "no": "Ne"}}}, "ui": {"alternative": "Kita galimybė", "choose": "Pasirinkti šią rūšį", "hubGo": "Rengti įstatus su šia rūšimi", "hubTitle": "Kokios rūšies kooperatyvas?", "incomplete": "Atsakykite į visus klausimus.", "intro": "Atsakykite į kelis paprastus klausimus. Rūšį visada galėsite pakeisti vėliau.", "recommended": "Rekomenduojama rūšis", "restart": "Pradėti iš naujo", "submit": "Peržiūrėti rekomendaciją", "title": "Nežinau, kurią rūšį pasirinkti"}, "why": {"worker": "Jūsų atsakymai centre iškelia narių darbą: jie priima sprendimus ir dalijasi pertekliumi pagal įdėtą darbą. Forma „{type}“ tam ir skirta.", "consumer": "Jūsų nariai daugiausia yra prekių ar paslaugų naudotojai, o perteklius jiems grąžinamas pagal pirkimus. Forma „{type}“ tinka šiam modeliui.", "multi_stakeholder": "Kelios skirtingų interesų grupės dalijasi projektu ir sprendimais. Forma „{type}“ sujungia jas viename kooperatyve.", "producer": "Jūsų nariai yra veiklą jungiantys gamintojai ar įmonės, o perteklius skirstomas pagal kiekvieno kiekius. Forma „{type}“ atitinka šį poreikį.", "worker_shareholder": "Darbuotojai nori kartu turėti dalį juos įdarbinančioje įmonėje. Forma „{type}“ tam sukurta."}};
})();

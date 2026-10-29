/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (ro), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.ro = {
    "Start a co-operative": "Înființează o cooperativă",
    "Loading the legal module…": "Se încarcă modulul juridic…",
    "Where and what form?": "Unde și în ce formă?",
    "Your project and its purpose": "Proiectul tău și scopul său",
    "Members and shares": "Membri și părți sociale",
    "Board and protections": "Consiliu și garanții",
    "Check and download": "Verifică și descarcă",
    "Registered office (city) *": "Sediu (localitate) *",
    "Region *": "Județ *",
    "Document language": "Limba documentului",
    "Main language of the document": "Limba principală a documentului",
    "Second language (optional)": "A doua limbă (opțional)",
    "Add an English version (annex)": "Adaugă o versiune în engleză (anexă)",
    "Add a French version (annex)": "Adaugă o versiune în franceză (anexă)",
    "Co-operative type": "Tipul cooperativei",
    "Your project": "Proiectul tău",
    "Co-op name *": "Denumirea cooperativei *",
    "Purpose of the co-operative": "Scopul cooperativei",
    "Who are the members?": "Cine sunt membrii?",
    "Member composition": "Componența membrilor",
    "Shares and fiscal year": "Părți sociale și exercițiu financiar",
    "Fiscal year end": "Sfârșitul exercițiului financiar",
    "Board of directors": "Consiliu de administrație",
    "Board size": "Numărul de administratori",
    "Members’ meeting": "Adunarea generală a membrilor",
    "Term length": "Durata mandatului",
    "Your answers": "Răspunsurile tale",
    "Your document": "Documentul tău",
    "Download PDF": "Descarcă PDF",
    "Download ODT": "Descarcă ODT",
    "Other formats": "Alte formate",
    "Document preview": "Previzualizare document",
    "Close": "Închide",
    "Edit": "Modifică",
    "Back": "Înapoi",
    "Continue": "Continuă",
    "Home": "Acasă",
    "Language": "Limbă",
    "Dark mode": "Mod întunecat",
    "Light mode": "Mod luminos",
    "Worker co-operative": "Cooperativă de muncă",
    "Consumer / user co-operative": "Cooperativă de consum / a utilizatorilor",
    "Multi-stakeholder co-operative": "Cooperativă cu mai multe categorii de membri",
    "Producer co-operative": "Cooperativă a producătorilor",
    "Housing co-operative": "Cooperativă de locuințe",
    "Other co-operative form": "Altă formă cooperatistă",
    "Project summary": "Rezumatul proiectului",
    "Start a co-operative | Mutua": "Înființează o cooperativă | Mutua",
    "Continue →": "Continuă →",
    "← Back": "← Înapoi",
    "← Home": "← Acasă"
  };
  var STEP = "Pasul {a} din {b}";
  R.ro = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Loc",
    "Change": "Schimbă",
    "Which legal form matches your project?": "Ce formă juridică se potrivește proiectului?",
    "Members work in the co-operative.": "Membrii lucrează în cooperativă.",
    "Members use the co-operative's goods or services.": "Membrii folosesc bunurile sau serviciile cooperativei.",
    "Several member classes share governance.": "Mai multe categorii de membri împart conducerea.",
    "Members are independent producers using shared services.": "Membrii sunt producători independenți care folosesc servicii comune.",
    "Local statute may define additional forms.": "Legea locală poate prevedea și alte forme.",
    "Skip to the active question": "Mergi la întrebarea curentă"
  });
  R.ro.push([/^View the (\d+) steps$/, function (_, n) { return "Vezi cei {n} pași".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).ro = {"questions": {"members": {"label": "Cine vor fi membrii cooperativei?", "options": {"workers": "Oamenii care lucrează în ea", "users": "Oamenii care cumpără sau folosesc pentru ei înșiși bunurile ori serviciile ei", "producers": "Producători, meșteșugari sau firme care își pun în comun activitatea", "mixed": "Mai multe dintre aceste grupuri deodată"}}, "work": {"label": "Vor lucra membrii în cooperativă?", "options": {"most": "Da, va fi munca lor principală", "some": "Doar unii dintre ei", "no": "Nu"}}, "purpose": {"label": "Care este scopul principal al proiectului?", "options": {"jobs": "Să creeze sau să păstreze locuri de muncă bune", "access": "Să ofere acces la bunuri sau servicii la un preț corect", "market": "Să cumpărăm, să procesăm sau să vindem împreună pentru firmele noastre", "community": "Să răspundă unei nevoi a comunității"}}, "groups": {"label": "Câte grupuri cu interese diferite vor lua parte la decizii?", "options": {"one": "Un singur grup", "several": "Două sau mai multe (de exemplu lucrători și utilizatori)"}}, "surplus": {"label": "Dacă anul se încheie cu excedent, cum se împarte în principal?", "options": {"work": "După munca adusă de fiecare membru", "purchases": "După cumpărăturile fiecărui membru", "volume": "După cantitățile livrate sau vândute de fiecare membru", "mission": "Reinvestit în mare parte în misiune"}}, "capital": {"label": "Cine va aduce în principal capitalul de pornire?", "options": {"workers": "Lucrătorii", "users": "Utilizatorii", "businesses": "Firmele membre", "mixed": "Mai multe surse, inclusiv parteneri"}}, "supporters": {"label": "Vor parteneri (o primărie, organizații, investitori sociali) să devină membri?", "options": {"yes": "Da", "no": "Nu"}}, "existing": {"label": "Vor lucrătorii în principal să cumpere împreună o participație în firma care îi angajează?", "options": {"yes": "Da", "no": "Nu"}}}, "ui": {"alternative": "O altă opțiune", "choose": "Alege acest tip", "hubGo": "Redactează statutul cu acest tip", "hubTitle": "Ce tip de cooperativă?", "incomplete": "Te rugăm să răspunzi la toate întrebările.", "intro": "Răspunde la câteva întrebări simple. Poți schimba oricând tipul mai târziu.", "recommended": "Tip recomandat", "restart": "Ia-o de la capăt", "submit": "Vezi recomandarea", "title": "Nu știu ce tip să aleg"}, "why": {"worker": "Răspunsurile tale pun în centru munca membrilor: ei decid și împart excedentul după munca adusă. Forma „{type}” este gândită pentru asta.", "consumer": "Membrii tăi sunt în principal cei care folosesc bunurile sau serviciile, iar excedentul se întoarce la ei după cumpărături. Forma „{type}” se potrivește acestui model.", "multi_stakeholder": "Mai multe grupuri cu interese diferite împart proiectul și deciziile. Forma „{type}” le reunește într-o singură cooperativă.", "producer": "Membrii tăi sunt producători sau firme care își pun în comun activitatea, iar excedentul urmează cantitățile fiecăruia. Forma „{type}” răspunde acestei nevoi.", "worker_shareholder": "Lucrătorii vor să dețină împreună o participație în firma care îi angajează. Forma „{type}” este construită pentru asta."}};
})();

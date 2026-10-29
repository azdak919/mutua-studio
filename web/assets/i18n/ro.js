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
})();

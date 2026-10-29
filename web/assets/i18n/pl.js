/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (pl), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.pl = {
    "Start a co-operative": "Załóż spółdzielnię",
    "Loading the legal module…": "Wczytywanie modułu prawnego…",
    "Where and what form?": "Gdzie i w jakiej formie?",
    "Your project and its purpose": "Twój projekt i jego cel",
    "Members and shares": "Członkowie i udziały",
    "Board and protections": "Zarząd i zabezpieczenia",
    "Check and download": "Sprawdź i pobierz",
    "Registered office (city) *": "Siedziba (miejscowość) *",
    "Region *": "Województwo *",
    "Document language": "Język dokumentu",
    "Main language of the document": "Główny język dokumentu",
    "Second language (optional)": "Drugi język (opcjonalnie)",
    "Add an English version (annex)": "Dodaj wersję angielską (załącznik)",
    "Add a French version (annex)": "Dodaj wersję francuską (załącznik)",
    "Co-operative type": "Rodzaj spółdzielni",
    "Your project": "Twój projekt",
    "Co-op name *": "Nazwa spółdzielni *",
    "Purpose of the co-operative": "Cel spółdzielni",
    "Who are the members?": "Kim są członkowie?",
    "Member composition": "Skład członków",
    "Shares and fiscal year": "Udziały i rok obrotowy",
    "Fiscal year end": "Koniec roku obrotowego",
    "Board of directors": "Zarząd",
    "Board size": "Liczba członków zarządu",
    "Members’ meeting": "Walne zgromadzenie",
    "Term length": "Długość kadencji",
    "Your answers": "Twoje odpowiedzi",
    "Your document": "Twój dokument",
    "Download PDF": "Pobierz PDF",
    "Download ODT": "Pobierz ODT",
    "Other formats": "Inne formaty",
    "Document preview": "Podgląd dokumentu",
    "Close": "Zamknij",
    "Edit": "Edytuj",
    "Back": "Wstecz",
    "Continue": "Dalej",
    "Home": "Strona główna",
    "Language": "Język",
    "Dark mode": "Tryb ciemny",
    "Light mode": "Tryb jasny",
    "Worker co-operative": "Spółdzielnia pracy",
    "Consumer / user co-operative": "Spółdzielnia spożywców / użytkowników",
    "Multi-stakeholder co-operative": "Spółdzielnia wielu grup członków",
    "Producer co-operative": "Spółdzielnia producentów",
    "Housing co-operative": "Spółdzielnia mieszkaniowa",
    "Other co-operative form": "Inna forma spółdzielcza",
    "Project summary": "Podsumowanie projektu",
    "Start a co-operative | Mutua": "Załóż spółdzielnię | Mutua",
    "Continue →": "Dalej →",
    "← Back": "← Wstecz",
    "← Home": "← Strona główna"
  };
  var STEP = "Krok {a} z {b}";
  R.pl = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

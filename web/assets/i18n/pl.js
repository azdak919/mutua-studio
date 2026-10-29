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
  Object.assign(D, {
    "Place": "Miejsce",
    "Change": "Zmień",
    "Which legal form matches your project?": "Jaka forma prawna pasuje do projektu?",
    "Members work in the co-operative.": "Członkowie pracują w spółdzielni.",
    "Members use the co-operative's goods or services.": "Członkowie korzystają z towarów lub usług spółdzielni.",
    "Several member classes share governance.": "Kilka grup członków wspólnie zarządza.",
    "Members are independent producers using shared services.": "Członkowie to niezależni producenci korzystający ze wspólnych usług.",
    "Local statute may define additional forms.": "Prawo lokalne może przewidywać inne formy.",
    "Skip to the active question": "Przejdź do bieżącego pytania"
  });
  R.pl.push([/^View the (\d+) steps$/, function (_, n) { return "Zobacz {n} kroków".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).pl = {"questions": {"members": {"label": "Kto będzie członkami spółdzielni?", "options": {"workers": "Osoby, które w niej pracują", "users": "Osoby, które kupują lub używają jej towarów lub usług dla siebie", "producers": "Producenci, rzemieślnicy lub firmy łączący swoją działalność", "mixed": "Kilka z tych grup jednocześnie"}}, "work": {"label": "Czy członkowie będą pracować w spółdzielni?", "options": {"most": "Tak, to będzie ich główna praca", "some": "Tylko niektórzy", "no": "Nie"}}, "purpose": {"label": "Jaki jest główny cel projektu?", "options": {"jobs": "Tworzyć lub utrzymać dobre miejsca pracy", "access": "Zapewnić dostęp do towarów lub usług po uczciwej cenie", "market": "Wspólnie kupować, przetwarzać lub sprzedawać dla naszych firm", "community": "Zaspokoić potrzebę społeczności"}}, "groups": {"label": "Ile grup o różnych interesach będzie uczestniczyć w decyzjach?", "options": {"one": "Tylko jedna grupa", "several": "Dwie lub więcej (np. pracownicy i użytkownicy)"}}, "surplus": {"label": "Jeśli rok zakończy się nadwyżką, jak ją głównie dzielić?", "options": {"work": "Według pracy wniesionej przez każdego członka", "purchases": "Według zakupów każdego członka", "volume": "Według ilości dostarczonych lub sprzedanych przez każdego członka", "mission": "Głównie reinwestować w misję"}}, "capital": {"label": "Kto głównie wniesie kapitał na start?", "options": {"workers": "Pracownicy", "users": "Użytkownicy", "businesses": "Firmy członkowskie", "mixed": "Kilka źródeł, w tym partnerzy"}}, "supporters": {"label": "Czy partnerzy (gmina, organizacje, inwestorzy społeczni) chcą zostać członkami?", "options": {"yes": "Tak", "no": "Nie"}}, "existing": {"label": "Czy pracownicy chcą głównie wspólnie kupić udział w firmie, która ich zatrudnia?", "options": {"yes": "Tak", "no": "Nie"}}}, "ui": {"alternative": "Inna możliwość", "choose": "Wybierz ten rodzaj", "hubGo": "Przygotuj statut z tym rodzajem", "hubTitle": "Jaki rodzaj spółdzielni?", "incomplete": "Odpowiedz na wszystkie pytania.", "intro": "Odpowiedz na kilka prostych pytań. Rodzaj można zawsze zmienić później.", "recommended": "Zalecany rodzaj", "restart": "Zacznij od nowa", "submit": "Zobacz zalecenie", "title": "Nie wiem, jaki rodzaj wybrać"}, "why": {"worker": "Twoje odpowiedzi stawiają w centrum pracę członków: to oni decydują i dzielą nadwyżkę według wniesionej pracy. Forma „{type}” jest do tego stworzona.", "consumer": "Twoi członkowie to głównie osoby korzystające z towarów lub usług, a nadwyżka wraca do nich według zakupów. Forma „{type}” pasuje do tego modelu.", "multi_stakeholder": "Kilka grup o różnych interesach dzieli projekt i decyzje. Forma „{type}” łączy je w jednej spółdzielni.", "producer": "Twoi członkowie to producenci lub firmy łączący działalność, a nadwyżka idzie za ilościami każdego. Forma „{type}” odpowiada tej potrzebie.", "worker_shareholder": "Pracownicy chcą wspólnie posiadać udział w firmie, która ich zatrudnia. Forma „{type}” jest do tego stworzona."}};
})();

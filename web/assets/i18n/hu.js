/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (hu), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.hu = {
    "Start a co-operative": "Szövetkezet alapítása",
    "Loading the legal module…": "A jogi modul betöltése…",
    "Where and what form?": "Hol és milyen formában?",
    "Your project and its purpose": "A projekt és célja",
    "Members and shares": "Tagok és részjegyek",
    "Board and protections": "Igazgatóság és biztosítékok",
    "Check and download": "Ellenőrzés és letöltés",
    "Registered office (city) *": "Székhely (település) *",
    "Region *": "Megye *",
    "Document language": "A dokumentum nyelve",
    "Main language of the document": "A dokumentum fő nyelve",
    "Second language (optional)": "Második nyelv (nem kötelező)",
    "Add an English version (annex)": "Angol változat hozzáadása (melléklet)",
    "Add a French version (annex)": "Francia változat hozzáadása (melléklet)",
    "Co-operative type": "Szövetkezet típusa",
    "Your project": "Az Ön projektje",
    "Co-op name *": "A szövetkezet neve *",
    "Purpose of the co-operative": "A szövetkezet célja",
    "Who are the members?": "Kik a tagok?",
    "Member composition": "A tagság összetétele",
    "Shares and fiscal year": "Részjegyek és üzleti év",
    "Fiscal year end": "Az üzleti év vége",
    "Board of directors": "Igazgatóság",
    "Board size": "Az igazgatóság létszáma",
    "Members’ meeting": "Közgyűlés",
    "Term length": "Megbízatás időtartama",
    "Your answers": "Az Ön válaszai",
    "Your document": "Az Ön dokumentuma",
    "Download PDF": "PDF letöltése",
    "Download ODT": "ODT letöltése",
    "Other formats": "További formátumok",
    "Document preview": "Dokumentum előnézete",
    "Close": "Bezárás",
    "Edit": "Szerkesztés",
    "Back": "Vissza",
    "Continue": "Tovább",
    "Home": "Kezdőlap",
    "Language": "Nyelv",
    "Dark mode": "Sötét mód",
    "Light mode": "Világos mód",
    "Worker co-operative": "Dolgozói szövetkezet",
    "Consumer / user co-operative": "Fogyasztói / felhasználói szövetkezet",
    "Multi-stakeholder co-operative": "Több tagcsoportos szövetkezet",
    "Producer co-operative": "Termelői szövetkezet",
    "Housing co-operative": "Lakásszövetkezet",
    "Other co-operative form": "Egyéb szövetkezeti forma",
    "Project summary": "A projekt összefoglalója",
    "Start a co-operative | Mutua": "Szövetkezet alapítása | Mutua",
    "Continue →": "Tovább →",
    "← Back": "← Vissza",
    "← Home": "← Kezdőlap"
  };
  var STEP = "{a}. lépés / {b}";
  R.hu = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Hely",
    "Change": "Módosítás",
    "Which legal form matches your project?": "Melyik jogi forma illik a projekthez?",
    "Members work in the co-operative.": "A tagok a szövetkezetben dolgoznak.",
    "Members use the co-operative's goods or services.": "A tagok a szövetkezet termékeit vagy szolgáltatásait használják.",
    "Several member classes share governance.": "Több tagcsoport osztozik az irányításon.",
    "Members are independent producers using shared services.": "A tagok közös szolgáltatásokat használó önálló termelők.",
    "Local statute may define additional forms.": "A helyi jog további formákat is előírhat.",
    "Skip to the active question": "Ugrás az aktuális kérdésre"
  });
  R.hu.push([/^View the (\d+) steps$/, function (_, n) { return "A(z) {n} lépés megtekintése".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).hu = {"questions": {"members": {"label": "Kik lesznek a szövetkezet tagjai?", "options": {"workers": "Akik benne dolgoznak", "users": "Akik a termékeit vagy szolgáltatásait maguknak megveszik vagy használják", "producers": "Termelők, kézművesek vagy vállalkozások, akik összefogják tevékenységüket", "mixed": "Ezek közül több csoport egyszerre"}}, "work": {"label": "Dolgoznak majd a tagok a szövetkezetben?", "options": {"most": "Igen, ez lesz a fő munkájuk", "some": "Csak néhányan", "no": "Nem"}}, "purpose": {"label": "Mi a projekt fő célja?", "options": {"jobs": "Jó munkahelyek teremtése vagy megőrzése", "access": "Termékek vagy szolgáltatások elérhetővé tétele tisztességes áron", "market": "Közös beszerzés, feldolgozás vagy értékesítés vállalkozásainknak", "community": "Egy közösségi igény kielégítése"}}, "groups": {"label": "Hány eltérő érdekű csoport vesz részt a döntésekben?", "options": {"one": "Csak egy csoport", "several": "Kettő vagy több (például dolgozók és felhasználók)"}}, "surplus": {"label": "Ha az év többlettel zárul, főként hogyan osszák fel?", "options": {"work": "Az egyes tagok munkája szerint", "purchases": "Az egyes tagok vásárlásai szerint", "volume": "Az egyes tagok által leadott vagy eladott mennyiség szerint", "mission": "Nagyrészt visszaforgatva a küldetésbe"}}, "capital": {"label": "Ki adja főként az induló tőkét?", "options": {"workers": "A dolgozók", "users": "A felhasználók", "businesses": "A tag vállalkozások", "mixed": "Több forrás, partnerekkel együtt"}}, "supporters": {"label": "Szeretnének partnerek (önkormányzat, szervezetek, társadalmi befektetők) tagok lenni?", "options": {"yes": "Igen", "no": "Nem"}}, "existing": {"label": "Főként azt szeretnék a dolgozók, hogy közösen részesedést vásároljanak az őket foglalkoztató cégben?", "options": {"yes": "Igen", "no": "Nem"}}}, "ui": {"alternative": "Másik lehetőség", "choose": "Ezt a típust választom", "hubGo": "Alapszabály készítése ezzel a típussal", "hubTitle": "Milyen szövetkezet?", "incomplete": "Kérjük, válaszoljon minden kérdésre.", "intro": "Válaszoljon néhány egyszerű kérdésre. A típust később bármikor módosíthatja.", "recommended": "Ajánlott típus", "restart": "Újrakezdés", "submit": "Az ajánlás megtekintése", "title": "Nem tudom, melyik típust válasszam"}, "why": {"worker": "Válaszai a tagok munkáját helyezik középpontba: ők döntenek, és a többletet a végzett munka szerint osztják el. A(z) „{type}” forma erre készült.", "consumer": "Tagjai főként a termékek vagy szolgáltatások használói, és a többlet a vásárlásaik szerint jut vissza hozzájuk. A(z) „{type}” forma ehhez a modellhez illik.", "multi_stakeholder": "Több eltérő érdekű csoport osztozik a projekten és a döntéseken. A(z) „{type}” forma egyetlen szövetkezetbe fogja össze őket.", "producer": "Tagjai tevékenységüket összefogó termelők vagy vállalkozások, és a többlet mindenki mennyiségét követi. A(z) „{type}” forma ezt az igényt szolgálja.", "worker_shareholder": "A dolgozók közösen szeretnének részesedést birtokolni az őket foglalkoztató cégben. A(z) „{type}” forma erre épül."}};
})();

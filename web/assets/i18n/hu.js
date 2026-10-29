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
})();

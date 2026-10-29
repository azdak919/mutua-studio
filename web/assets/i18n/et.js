/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (et), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.et = {
    "Start a co-operative": "Asuta ühistu",
    "Loading the legal module…": "Õigusmoodulit laaditakse…",
    "Where and what form?": "Kus ja millisel kujul?",
    "Your project and its purpose": "Teie projekt ja selle eesmärk",
    "Members and shares": "Liikmed ja osad",
    "Board and protections": "Juhatus ja kaitsemeetmed",
    "Check and download": "Kontrolli ja laadi alla",
    "Registered office (city) *": "Asukoht (linn) *",
    "Region *": "Maakond *",
    "Document language": "Dokumendi keel",
    "Main language of the document": "Dokumendi põhikeel",
    "Second language (optional)": "Teine keel (valikuline)",
    "Add an English version (annex)": "Lisa ingliskeelne versioon (lisa)",
    "Add a French version (annex)": "Lisa prantsuskeelne versioon (lisa)",
    "Co-operative type": "Ühistu liik",
    "Your project": "Teie projekt",
    "Co-op name *": "Ühistu nimi *",
    "Purpose of the co-operative": "Ühistu eesmärk",
    "Who are the members?": "Kes on liikmed?",
    "Member composition": "Liikmeskond",
    "Shares and fiscal year": "Osad ja majandusaasta",
    "Fiscal year end": "Majandusaasta lõpp",
    "Board of directors": "Juhatus",
    "Board size": "Juhatuse suurus",
    "Members’ meeting": "Üldkoosolek",
    "Term length": "Volituste kestus",
    "Your answers": "Teie vastused",
    "Your document": "Teie dokument",
    "Download PDF": "Laadi alla PDF",
    "Download ODT": "Laadi alla ODT",
    "Other formats": "Muud vormingud",
    "Document preview": "Dokumendi eelvaade",
    "Close": "Sulge",
    "Edit": "Muuda",
    "Back": "Tagasi",
    "Continue": "Jätka",
    "Home": "Avaleht",
    "Language": "Keel",
    "Dark mode": "Tume režiim",
    "Light mode": "Hele režiim",
    "Worker co-operative": "Töötajate ühistu",
    "Consumer / user co-operative": "Tarbijate / kasutajate ühistu",
    "Multi-stakeholder co-operative": "Mitme liikmerühmaga ühistu",
    "Producer co-operative": "Tootjate ühistu",
    "Housing co-operative": "Korteriühistu",
    "Other co-operative form": "Muu ühistuvorm",
    "Project summary": "Projekti kokkuvõte",
    "Start a co-operative | Mutua": "Asuta ühistu | Mutua",
    "Continue →": "Jätka →",
    "← Back": "← Tagasi",
    "← Home": "← Avaleht"
  };
  var STEP = "Samm {a}/{b}";
  R.et = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Asukoht",
    "Change": "Muuda",
    "Which legal form matches your project?": "Milline õiguslik vorm sobib teie projektile?",
    "Members work in the co-operative.": "Liikmed töötavad ühistus.",
    "Members use the co-operative's goods or services.": "Liikmed kasutavad ühistu kaupu või teenuseid.",
    "Several member classes share governance.": "Mitu liikmerühma jagavad juhtimist.",
    "Members are independent producers using shared services.": "Liikmed on iseseisvad tootjad, kes kasutavad ühiseid teenuseid.",
    "Local statute may define additional forms.": "Kohalik seadus võib ette näha muid vorme.",
    "Skip to the active question": "Mine praeguse küsimuse juurde"
  });
  R.et.push([/^View the (\d+) steps$/, function (_, n) { return "Vaata {n} sammu".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).et = {"questions": {"members": {"label": "Kes on ühistu liikmed?", "options": {"workers": "Inimesed, kes seal töötavad", "users": "Inimesed, kes ostavad või kasutavad selle kaupu või teenuseid enda tarbeks", "producers": "Tootjad, käsitöölised või ettevõtted, kes ühendavad oma tegevuse", "mixed": "Mitu neist rühmadest korraga"}}, "work": {"label": "Kas liikmed töötavad ühistus?", "options": {"most": "Jah, see on nende põhitöö", "some": "Ainult osa neist", "no": "Ei"}}, "purpose": {"label": "Mis on projekti peamine eesmärk?", "options": {"jobs": "Luua või hoida häid töökohti", "access": "Pakkuda kaupu või teenuseid õiglase hinnaga", "market": "Osta, töödelda või müüa koos meie ettevõtete jaoks", "community": "Rahuldada kogukonna vajadust"}}, "groups": {"label": "Mitu eri huvidega rühma osaleb otsustes?", "options": {"one": "Ainult üks rühm", "several": "Kaks või rohkem (näiteks töötajad ja kasutajad)"}}, "surplus": {"label": "Kui aasta lõpeb ülejäägiga, kuidas see peamiselt jagada?", "options": {"work": "Iga liikme panustatud töö järgi", "purchases": "Iga liikme ostude järgi", "volume": "Iga liikme tarnitud või müüdud koguste järgi", "mission": "Peamiselt tagasi eesmärgi heaks"}}, "capital": {"label": "Kes annab peamiselt alustamiskapitali?", "options": {"workers": "Töötajad", "users": "Kasutajad", "businesses": "Liikmesettevõtted", "mixed": "Mitu allikat, ka partnerid"}}, "supporters": {"label": "Kas partnerid (omavalitsus, organisatsioonid, sotsiaalsed investorid) soovivad liikmeks saada?", "options": {"yes": "Jah", "no": "Ei"}}, "existing": {"label": "Kas töötajad soovivad peamiselt koos osta osaluse neid tööle võtnud ettevõttes?", "options": {"yes": "Jah", "no": "Ei"}}}, "ui": {"alternative": "Teine võimalus", "choose": "Vali see liik", "hubGo": "Koosta põhikiri selle liigiga", "hubTitle": "Milline ühistu?", "incomplete": "Palun vastake kõigile küsimustele.", "intro": "Vastake mõnele lihtsale küsimusele. Liiki saab hiljem alati muuta.", "recommended": "Soovitatud liik", "restart": "Alusta uuesti", "submit": "Vaata soovitust", "title": "Ma ei tea, millist liiki valida"}, "why": {"worker": "Teie vastused seavad keskmesse liikmete töö: nemad otsustavad ja jagavad ülejäägi panustatud töö järgi. Vorm „{type}” on selleks loodud.", "consumer": "Teie liikmed on peamiselt kaupade või teenuste kasutajad ja ülejääk läheb neile tagasi ostude järgi. Vorm „{type}” sobib sellele mudelile.", "multi_stakeholder": "Mitu eri huvidega rühma jagavad projekti ja otsuseid. Vorm „{type}” ühendab nad üheks ühistuks.", "producer": "Teie liikmed on oma tegevust ühendavad tootjad või ettevõtted ja ülejääk järgib igaühe koguseid. Vorm „{type}” vastab sellele vajadusele.", "worker_shareholder": "Töötajad soovivad koos omada osalust neid tööle võtnud ettevõttes. Vorm „{type}” on selleks loodud."}};
})();

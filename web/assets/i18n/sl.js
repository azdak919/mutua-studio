/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (sl), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.sl = {
    "Start a co-operative": "Ustanovi zadrugo",
    "Loading the legal module…": "Nalaganje pravnega modula…",
    "Where and what form?": "Kje in v kakšni obliki?",
    "Your project and its purpose": "Vaš projekt in njegov namen",
    "Members and shares": "Člani in deleži",
    "Board and protections": "Upravni odbor in zaščite",
    "Check and download": "Preveri in prenesi",
    "Registered office (city) *": "Sedež (kraj) *",
    "Region *": "Regija *",
    "Document language": "Jezik dokumenta",
    "Main language of the document": "Glavni jezik dokumenta",
    "Second language (optional)": "Drugi jezik (neobvezno)",
    "Add an English version (annex)": "Dodaj angleško različico (priloga)",
    "Add a French version (annex)": "Dodaj francosko različico (priloga)",
    "Co-operative type": "Vrsta zadruge",
    "Your project": "Vaš projekt",
    "Co-op name *": "Ime zadruge *",
    "Purpose of the co-operative": "Namen zadruge",
    "Who are the members?": "Kdo so člani?",
    "Member composition": "Sestava članstva",
    "Shares and fiscal year": "Deleži in poslovno leto",
    "Fiscal year end": "Konec poslovnega leta",
    "Board of directors": "Upravni odbor",
    "Board size": "Število članov odbora",
    "Members’ meeting": "Občni zbor",
    "Term length": "Trajanje mandata",
    "Your answers": "Vaši odgovori",
    "Your document": "Vaš dokument",
    "Download PDF": "Prenesi PDF",
    "Download ODT": "Prenesi ODT",
    "Other formats": "Druge oblike",
    "Document preview": "Predogled dokumenta",
    "Close": "Zapri",
    "Edit": "Uredi",
    "Back": "Nazaj",
    "Continue": "Naprej",
    "Home": "Domov",
    "Language": "Jezik",
    "Dark mode": "Temni način",
    "Light mode": "Svetli način",
    "Worker co-operative": "Delavska zadruga",
    "Consumer / user co-operative": "Potrošniška / uporabniška zadruga",
    "Multi-stakeholder co-operative": "Zadruga več skupin članov",
    "Producer co-operative": "Proizvajalska zadruga",
    "Housing co-operative": "Stanovanjska zadruga",
    "Other co-operative form": "Druga zadružna oblika",
    "Project summary": "Povzetek projekta",
    "Start a co-operative | Mutua": "Ustanovi zadrugo | Mutua",
    "Continue →": "Naprej →",
    "← Back": "← Nazaj",
    "← Home": "← Domov"
  };
  var STEP = "Korak {a} od {b}";
  R.sl = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Kraj",
    "Change": "Spremeni",
    "Which legal form matches your project?": "Katera pravna oblika ustreza vašemu projektu?",
    "Members work in the co-operative.": "Člani delajo v zadrugi.",
    "Members use the co-operative's goods or services.": "Člani uporabljajo blago ali storitve zadruge.",
    "Several member classes share governance.": "Več skupin članov si deli upravljanje.",
    "Members are independent producers using shared services.": "Člani so samostojni proizvajalci, ki uporabljajo skupne storitve.",
    "Local statute may define additional forms.": "Lokalni zakon lahko določa še druge oblike.",
    "Skip to the active question": "Na trenutno vprašanje"
  });
  R.sl.push([/^View the (\d+) steps$/, function (_, n) { return "Prikaži {n} korakov".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).sl = {"questions": {"members": {"label": "Kdo bodo člani zadruge?", "options": {"workers": "Ljudje, ki v njej delajo", "users": "Ljudje, ki zase kupujejo ali uporabljajo njeno blago ali storitve", "producers": "Proizvajalci, obrtniki ali podjetja, ki združujejo dejavnost", "mixed": "Več teh skupin hkrati"}}, "work": {"label": "Ali bodo člani delali v zadrugi?", "options": {"most": "Da, to bo njihovo glavno delo", "some": "Le nekateri", "no": "Ne"}}, "purpose": {"label": "Kaj je glavni namen projekta?", "options": {"jobs": "Ustvariti ali ohraniti dobra delovna mesta", "access": "Omogočiti dostop do blaga ali storitev po pošteni ceni", "market": "Skupaj kupovati, predelovati ali prodajati za naša podjetja", "community": "Zadovoljiti potrebo skupnosti"}}, "groups": {"label": "Koliko skupin z različnimi interesi bo sodelovalo pri odločitvah?", "options": {"one": "Samo ena skupina", "several": "Dve ali več (npr. delavci in uporabniki)"}}, "surplus": {"label": "Če se leto konča s presežkom, kako ga predvsem razdeliti?", "options": {"work": "Glede na delo, ki ga je prispeval vsak član", "purchases": "Glede na nakupe vsakega člana", "volume": "Glede na količine, ki jih je vsak član dobavil ali prodal", "mission": "Večinoma ponovno vložiti v poslanstvo"}}, "capital": {"label": "Kdo bo predvsem zagotovil začetni kapital?", "options": {"workers": "Delavci", "users": "Uporabniki", "businesses": "Podjetja članice", "mixed": "Več virov, tudi partnerji"}}, "supporters": {"label": "Ali želijo partnerji (občina, organizacije, družbeni vlagatelji) postati člani?", "options": {"yes": "Da", "no": "Ne"}}, "existing": {"label": "Ali želijo delavci predvsem skupaj kupiti delež v podjetju, ki jih zaposluje?", "options": {"yes": "Da", "no": "Ne"}}}, "ui": {"alternative": "Druga možnost", "choose": "Izberi to vrsto", "hubGo": "Pripravi pravila s to vrsto", "hubTitle": "Katera vrsta zadruge?", "incomplete": "Odgovorite na vsa vprašanja.", "intro": "Odgovorite na nekaj preprostih vprašanj. Vrsto lahko vedno spremenite pozneje.", "recommended": "Priporočena vrsta", "restart": "Začni znova", "submit": "Prikaži priporočilo", "title": "Ne vem, katero vrsto izbrati"}, "why": {"worker": "Vaši odgovori postavljajo delo članov v središče: odločajo oni in presežek delijo glede na prispevano delo. Oblika »{type}« je namenjena temu.", "consumer": "Vaši člani so predvsem tisti, ki uporabljajo blago ali storitve, presežek pa se jim vrača glede na nakupe. Oblika »{type}« ustreza temu modelu.", "multi_stakeholder": "Več skupin z različnimi interesi si deli projekt in odločitve. Oblika »{type}« jih združuje v eni zadrugi.", "producer": "Vaši člani so proizvajalci ali podjetja, ki združujejo dejavnost, presežek pa sledi količinam vsakega. Oblika »{type}« ustreza tej potrebi.", "worker_shareholder": "Delavci želijo skupaj imeti delež v podjetju, ki jih zaposluje. Oblika »{type}« je ustvarjena za to."}};
})();

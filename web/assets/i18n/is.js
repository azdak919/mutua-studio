/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (is), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.is = {
    "Start a co-operative": "Stofna samvinnufélag",
    "Loading the legal module…": "Hleð lagaeiningu…",
    "Where and what form?": "Hvar og í hvaða formi?",
    "Your project and its purpose": "Verkefnið ykkar og tilgangur þess",
    "Members and shares": "Félagsmenn og stofnfé",
    "Board and protections": "Stjórn og varnir",
    "Check and download": "Yfirfara og sækja",
    "Registered office (city) *": "Heimili (sveitarfélag) *",
    "Region *": "Landshluti *",
    "Document language": "Tungumál skjals",
    "Main language of the document": "Aðaltungumál skjals",
    "Second language (optional)": "Annað tungumál (valfrjálst)",
    "Add an English version (annex)": "Bæta við enskri útgáfu (viðauki)",
    "Add a French version (annex)": "Bæta við franskri útgáfu (viðauki)",
    "Co-operative type": "Tegund samvinnufélags",
    "Your project": "Verkefnið ykkar",
    "Co-op name *": "Heiti samvinnufélags *",
    "Purpose of the co-operative": "Tilgangur samvinnufélagsins",
    "Who are the members?": "Hverjir eru félagsmenn?",
    "Member composition": "Samsetning félagsmanna",
    "Shares and fiscal year": "Stofnfé og reikningsár",
    "Fiscal year end": "Lok reikningsárs",
    "Board of directors": "Stjórn",
    "Board size": "Fjöldi stjórnarmanna",
    "Members’ meeting": "Félagsfundur",
    "Term length": "Kjörtímabil",
    "Your answers": "Svörin ykkar",
    "Your document": "Skjalið ykkar",
    "Download PDF": "Sækja PDF",
    "Download ODT": "Sækja ODT",
    "Other formats": "Önnur snið",
    "Document preview": "Forskoðun skjals",
    "Close": "Loka",
    "Edit": "Breyta",
    "Back": "Til baka",
    "Continue": "Áfram",
    "Home": "Forsíða",
    "Language": "Tungumál",
    "Dark mode": "Dökkt útlit",
    "Light mode": "Ljóst útlit",
    "Worker co-operative": "Samvinnufélag starfsmanna",
    "Consumer / user co-operative": "Samvinnufélag neytenda / notenda",
    "Multi-stakeholder co-operative": "Samvinnufélag margra hópa",
    "Producer co-operative": "Samvinnufélag framleiðenda",
    "Housing co-operative": "Húsnæðissamvinnufélag",
    "Other co-operative form": "Annað form samvinnufélags",
    "Project summary": "Samantekt verkefnis",
    "Start a co-operative | Mutua": "Stofna samvinnufélag | Mutua",
    "Continue →": "Áfram →",
    "← Back": "← Til baka",
    "← Home": "← Forsíða"
  };
  var STEP = "Skref {a} af {b}";
  R.is = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Staður",
    "Change": "Breyta",
    "Which legal form matches your project?": "Hvaða rekstrarform hentar verkefninu?",
    "Members work in the co-operative.": "Félagsmenn starfa í félaginu.",
    "Members use the co-operative's goods or services.": "Félagsmenn nota vörur eða þjónustu félagsins.",
    "Several member classes share governance.": "Nokkrir hópar félagsmanna deila stjórninni.",
    "Members are independent producers using shared services.": "Félagsmenn eru sjálfstæðir framleiðendur sem nýta sameiginlega þjónustu.",
    "Local statute may define additional forms.": "Staðbundin lög geta kveðið á um önnur form.",
    "Skip to the active question": "Fara í núverandi spurningu"
  });
  R.is.push([/^View the (\d+) steps$/, function (_, n) { return "Sjá {n} skrefin".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).is = {"questions": {"members": {"label": "Hverjir verða félagsmenn?", "options": {"workers": "Fólkið sem starfar þar", "users": "Fólkið sem kaupir eða notar vörur þess eða þjónustu fyrir sjálft sig", "producers": "Framleiðendur, handverksfólk eða fyrirtæki sem sameina starfsemi sína", "mixed": "Nokkrir þessara hópa í senn"}}, "work": {"label": "Munu félagsmenn starfa í félaginu?", "options": {"most": "Já, það verður aðalstarf þeirra", "some": "Aðeins sumir", "no": "Nei"}}, "purpose": {"label": "Hver er megintilgangur verkefnisins?", "options": {"jobs": "Skapa eða halda í góð störf", "access": "Veita aðgang að vörum eða þjónustu á sanngjörnu verði", "market": "Kaupa inn, vinna úr eða selja saman fyrir fyrirtækin okkar", "community": "Mæta þörf í samfélaginu"}}, "groups": {"label": "Hversu margir hópar með ólíka hagsmuni taka þátt í ákvörðunum?", "options": {"one": "Aðeins einn hópur", "several": "Tveir eða fleiri (t.d. starfsfólk og notendur)"}}, "surplus": {"label": "Ef árið skilar afgangi, hvernig á helst að skipta honum?", "options": {"work": "Eftir vinnuframlagi hvers félagsmanns", "purchases": "Eftir viðskiptum hvers félagsmanns", "volume": "Eftir því magni sem hver félagsmaður lagði inn eða seldi", "mission": "Að mestu endurfjárfest í tilganginum"}}, "capital": {"label": "Hver leggur helst fram stofnféð?", "options": {"workers": "Starfsfólkið", "users": "Notendurnir", "businesses": "Fyrirtækin sem eru félagsmenn", "mixed": "Nokkrar uppsprettur, þar á meðal samstarfsaðilar"}}, "supporters": {"label": "Vilja samstarfsaðilar (sveitarfélag, samtök, samfélagsfjárfestar) gerast félagsmenn?", "options": {"yes": "Já", "no": "Nei"}}, "existing": {"label": "Vill starfsfólkið helst kaupa saman hlut í fyrirtækinu sem það starfar hjá?", "options": {"yes": "Já", "no": "Nei"}}}, "ui": {"alternative": "Annar kostur", "choose": "Velja þessa tegund", "hubGo": "Semja samþykktir með þessari tegund", "hubTitle": "Hvaða tegund samvinnufélags?", "incomplete": "Vinsamlegast svarið öllum spurningum.", "intro": "Svarið nokkrum einföldum spurningum. Alltaf má breyta tegundinni síðar.", "recommended": "Ráðlögð tegund", "restart": "Byrja upp á nýtt", "submit": "Sjá ráðlegginguna", "title": "Ég veit ekki hvaða tegund ég á að velja"}, "why": {"worker": "Svörin setja vinnu félagsmanna í miðjuna: þeir taka ákvarðanir og skipta afganginum eftir vinnuframlagi. Formið „{type}“ er gert fyrir þetta.", "consumer": "Félagsmenn ykkar eru einkum þeir sem nota vörurnar eða þjónustuna og afgangurinn rennur aftur til þeirra eftir viðskiptum. Formið „{type}“ hentar þessu líkani.", "multi_stakeholder": "Nokkrir hópar með ólíka hagsmuni deila verkefninu og ákvörðunum. Formið „{type}“ sameinar þá í einu félagi.", "producer": "Félagsmenn ykkar eru framleiðendur eða fyrirtæki sem sameina starfsemi og afgangurinn fylgir magni hvers og eins. Formið „{type}“ mætir þessari þörf.", "worker_shareholder": "Starfsfólkið vill saman eiga hlut í fyrirtækinu sem það starfar hjá. Formið „{type}“ er byggt fyrir þetta."}};
})();

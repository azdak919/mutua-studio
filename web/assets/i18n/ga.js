/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (ga), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.ga = {
    "Start a co-operative": "Bunaigh comharchumann",
    "Loading the legal module…": "Modúl dlí á lódáil…",
    "Where and what form?": "Cén áit agus cén fhoirm?",
    "Your project and its purpose": "Do thionscadal agus a chuspóir",
    "Members and shares": "Comhaltaí agus scaireanna",
    "Board and protections": "Bord agus cosaintí",
    "Check and download": "Seiceáil agus íoslódáil",
    "Registered office (city) *": "Oifig chláraithe (baile) *",
    "Region *": "Réigiún *",
    "Document language": "Teanga an doiciméid",
    "Main language of the document": "Príomhtheanga an doiciméid",
    "Second language (optional)": "Dara teanga (roghnach)",
    "Add an English version (annex)": "Cuir leagan Béarla leis (aguisín)",
    "Add a French version (annex)": "Cuir leagan Fraincise leis (aguisín)",
    "Co-operative type": "Cineál comharchumainn",
    "Your project": "Do thionscadal",
    "Co-op name *": "Ainm an chomharchumainn *",
    "Purpose of the co-operative": "Cuspóir an chomharchumainn",
    "Who are the members?": "Cé hiad na comhaltaí?",
    "Member composition": "Comhdhéanamh na gcomhaltaí",
    "Shares and fiscal year": "Scaireanna agus bliain airgeadais",
    "Fiscal year end": "Deireadh na bliana airgeadais",
    "Board of directors": "Bord stiúrthóirí",
    "Board size": "Méid an bhoird",
    "Members’ meeting": "Cruinniú ginearálta na gcomhaltaí",
    "Term length": "Fad an téarma",
    "Your answers": "Do fhreagraí",
    "Your document": "Do dhoiciméad",
    "Download PDF": "Íoslódáil PDF",
    "Download ODT": "Íoslódáil ODT",
    "Other formats": "Formáidí eile",
    "Document preview": "Réamhamharc ar an doiciméad",
    "Close": "Dún",
    "Edit": "Cuir in eagar",
    "Back": "Siar",
    "Continue": "Ar aghaidh",
    "Home": "Baile",
    "Language": "Teanga",
    "Dark mode": "Mód dorcha",
    "Light mode": "Mód geal",
    "Worker co-operative": "Comharchumann oibrithe",
    "Consumer / user co-operative": "Comharchumann tomhaltóirí / úsáideoirí",
    "Multi-stakeholder co-operative": "Comharchumann ilpháirtithe",
    "Producer co-operative": "Comharchumann táirgeoirí",
    "Housing co-operative": "Comharchumann tithíochta",
    "Other co-operative form": "Foirm chomharchumainn eile",
    "Project summary": "Achoimre an tionscadail",
    "Start a co-operative | Mutua": "Bunaigh comharchumann | Mutua",
    "Continue →": "Ar aghaidh →",
    "← Back": "← Siar",
    "← Home": "← Baile"
  };
  var STEP = "Céim {a} as {b}";
  R.ga = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Áit",
    "Change": "Athraigh",
    "Which legal form matches your project?": "Cén fhoirm dhlíthiúil a oireann do do thionscadal?",
    "Members work in the co-operative.": "Oibríonn na comhaltaí sa chomharchumann.",
    "Members use the co-operative's goods or services.": "Úsáideann na comhaltaí earraí nó seirbhísí an chomharchumainn.",
    "Several member classes share governance.": "Roinneann roinnt grúpaí comhaltaí an rialachas.",
    "Members are independent producers using shared services.": "Is táirgeoirí neamhspleácha iad na comhaltaí a úsáideann seirbhísí comhroinnte.",
    "Local statute may define additional forms.": "D’fhéadfadh an dlí áitiúil foirmeacha eile a shainiú.",
    "Skip to the active question": "Téigh go dtí an cheist reatha"
  });
  R.ga.push([/^View the (\d+) steps$/, function (_, n) { return "Féach na {n} chéim".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).ga = {"questions": {"members": {"label": "Cé hiad comhaltaí an chomharchumainn?", "options": {"workers": "Na daoine a oibríonn ann", "users": "Na daoine a cheannaíonn nó a úsáideann a earraí nó a sheirbhísí dóibh féin", "producers": "Táirgeoirí, ceardaithe nó gnólachtaí a chomhcheanglaíonn a ngníomhaíochtaí", "mixed": "Roinnt de na grúpaí seo le chéile"}}, "work": {"label": "An oibreoidh na comhaltaí sa chomharchumann?", "options": {"most": "Oibreoidh, beidh sé mar phríomhphost acu", "some": "Cuid acu amháin", "no": "Níl"}}, "purpose": {"label": "Cad é príomhchuspóir an tionscadail?", "options": {"jobs": "Poist mhaithe a chruthú nó a choinneáil", "access": "Rochtain a thabhairt ar earraí nó seirbhísí ar phraghas cothrom", "market": "Ceannach, próiseáil nó díol le chéile dár ngnólachtaí", "community": "Freastal ar riachtanas sa phobal"}}, "groups": {"label": "Cé mhéad grúpa le leasanna éagsúla a ghlacfaidh páirt sna cinntí?", "options": {"one": "Grúpa amháin", "several": "Dhá ghrúpa nó níos mó (mar shampla oibrithe agus úsáideoirí)"}}, "surplus": {"label": "Má chríochnaíonn an bhliain le barrachas, conas ba cheart é a roinnt go príomha?", "options": {"work": "De réir na hoibre a chuir gach comhalta isteach", "purchases": "De réir cheannacháin gach comhalta", "volume": "De réir na gcainníochtaí a sheachaid nó a dhíol gach comhalta", "mission": "Athinfheistiú sa mhisean den chuid is mó"}}, "capital": {"label": "Cé a sholáthróidh caipiteal tosaigh go príomha?", "options": {"workers": "Na hoibrithe", "users": "Na húsáideoirí", "businesses": "Na gnólachtaí comhaltaí", "mixed": "Roinnt foinsí, comhpháirtithe san áireamh"}}, "supporters": {"label": "An bhfuil comhpháirtithe (údarás áitiúil, eagraíochtaí, infheisteoirí sóisialta) ag iarraidh a bheith ina gcomhaltaí?", "options": {"yes": "Tá", "no": "Níl"}}, "existing": {"label": "An bhfuil na hoibrithe ag iarraidh go príomha scair a cheannach le chéile sa chomhlacht a fhostaíonn iad?", "options": {"yes": "Tá", "no": "Níl"}}}, "ui": {"alternative": "Rogha eile", "choose": "Roghnaigh an cineál seo", "hubGo": "Dréachtaigh an chairt leis an gcineál seo", "hubTitle": "Cén cineál comharchumainn?", "incomplete": "Freagair gach ceist, le do thoil.", "intro": "Freagair cúpla ceist shimplí. Is féidir an cineál a athrú níos déanaí i gcónaí.", "recommended": "Cineál molta", "restart": "Tosaigh arís", "submit": "Féach an moladh", "title": "Níl a fhios agam cén cineál ba cheart a roghnú"}, "why": {"worker": "Cuireann do fhreagraí obair na gcomhaltaí i lár báire: déanann siad na cinntí agus roinneann siad an barrachas de réir a gcuid oibre. Tá an fhoirm “{type}” deartha chuige sin.", "consumer": "Is iad na daoine a úsáideann na hearraí nó na seirbhísí príomhchomhaltaí, agus filleann an barrachas orthu de réir a gceannacháin. Oireann an fhoirm “{type}” don mhúnla seo.", "multi_stakeholder": "Roinneann roinnt grúpaí le leasanna éagsúla an tionscadal agus na cinntí. Tugann an fhoirm “{type}” le chéile iad in aon chomharchumann amháin.", "producer": "Is táirgeoirí nó gnólachtaí iad do chomhaltaí a chomhcheanglaíonn a ngníomhaíochtaí, agus leanann an barrachas cainníochtaí gach duine. Freastalaíonn an fhoirm “{type}” ar an riachtanas seo.", "worker_shareholder": "Teastaíonn ó na hoibrithe scair a shealbhú le chéile sa chomhlacht a fhostaíonn iad. Tá an fhoirm “{type}” tógtha chuige sin."}};
})();

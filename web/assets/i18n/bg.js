/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (bg), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.bg = {
    "Start a co-operative": "Създаване на кооперация",
    "Loading the legal module…": "Зареждане на правния модул…",
    "Where and what form?": "Къде и в каква форма?",
    "Your project and its purpose": "Вашият проект и неговата цел",
    "Members and shares": "Членове и дялове",
    "Board and protections": "Управителен съвет и защити",
    "Check and download": "Проверка и изтегляне",
    "Registered office (city) *": "Седалище (град) *",
    "Region *": "Област *",
    "Document language": "Език на документа",
    "Main language of the document": "Основен език на документа",
    "Second language (optional)": "Втори език (по избор)",
    "Add an English version (annex)": "Добавяне на английска версия (приложение)",
    "Add a French version (annex)": "Добавяне на френска версия (приложение)",
    "Co-operative type": "Вид кооперация",
    "Your project": "Вашият проект",
    "Co-op name *": "Име на кооперацията *",
    "Purpose of the co-operative": "Цел на кооперацията",
    "Who are the members?": "Кои са членовете?",
    "Member composition": "Състав на членовете",
    "Shares and fiscal year": "Дялове и финансова година",
    "Fiscal year end": "Край на финансовата година",
    "Board of directors": "Управителен съвет",
    "Board size": "Брой членове на съвета",
    "Members’ meeting": "Общо събрание на членовете",
    "Term length": "Срок на мандата",
    "Your answers": "Вашите отговори",
    "Your document": "Вашият документ",
    "Download PDF": "Изтегляне на PDF",
    "Download ODT": "Изтегляне на ODT",
    "Other formats": "Други формати",
    "Document preview": "Преглед на документа",
    "Close": "Затваряне",
    "Edit": "Редактиране",
    "Back": "Назад",
    "Continue": "Продължи",
    "Home": "Начало",
    "Language": "Език",
    "Dark mode": "Тъмен режим",
    "Light mode": "Светъл режим",
    "Worker co-operative": "Трудова кооперация",
    "Consumer / user co-operative": "Потребителска кооперация",
    "Multi-stakeholder co-operative": "Кооперация с няколко групи членове",
    "Producer co-operative": "Кооперация на производители",
    "Housing co-operative": "Жилищна кооперация",
    "Other co-operative form": "Друга кооперативна форма",
    "Project summary": "Обобщение на проекта",
    "Start a co-operative | Mutua": "Създаване на кооперация | Mutua",
    "Continue →": "Продължи →",
    "← Back": "← Назад",
    "← Home": "← Начало"
  };
  var STEP = "Стъпка {a} от {b}";
  R.bg = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Място",
    "Change": "Промяна",
    "Which legal form matches your project?": "Коя правна форма подхожда на проекта ви?",
    "Members work in the co-operative.": "Членовете работят в кооперацията.",
    "Members use the co-operative's goods or services.": "Членовете ползват стоките или услугите на кооперацията.",
    "Several member classes share governance.": "Няколко групи членове споделят управлението.",
    "Members are independent producers using shared services.": "Членовете са независими производители, които ползват общи услуги.",
    "Local statute may define additional forms.": "Местният закон може да предвижда и други форми.",
    "Skip to the active question": "Към текущия въпрос"
  });
  R.bg.push([/^View the (\d+) steps$/, function (_, n) { return "Вижте {n}-те стъпки".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).bg = {"questions": {"members": {"label": "Кои ще бъдат членовете на кооперацията?", "options": {"workers": "Хората, които работят в нея", "users": "Хората, които купуват или ползват стоките или услугите ѝ за себе си", "producers": "Производители, занаятчии или фирми, които обединяват дейността си", "mixed": "Няколко от тези групи едновременно"}}, "work": {"label": "Ще работят ли членовете в кооперацията?", "options": {"most": "Да, това ще е основната им работа", "some": "Само някои от тях", "no": "Не"}}, "purpose": {"label": "Каква е основната цел на проекта?", "options": {"jobs": "Да създаде или запази добри работни места", "access": "Да даде достъп до стоки или услуги на справедлива цена", "market": "Да купуваме, преработваме или продаваме заедно за нашите фирми", "community": "Да отговори на нужда в общността"}}, "groups": {"label": "Колко групи с различни интереси ще участват в решенията?", "options": {"one": "Само една група", "several": "Две или повече (например работници и потребители)"}}, "surplus": {"label": "Ако годината приключи с излишък, как основно да се разпредели?", "options": {"work": "Според труда, вложен от всеки член", "purchases": "Според покупките на всеки член", "volume": "Според количествата, доставени или продадени от всеки член", "mission": "Основно да се реинвестира в мисията"}}, "capital": {"label": "Кой основно ще осигури началния капитал?", "options": {"workers": "Работниците", "users": "Потребителите", "businesses": "Фирмите членове", "mixed": "Няколко източника, включително партньори"}}, "supporters": {"label": "Искат ли партньори (община, организации, социални инвеститори) да станат членове?", "options": {"yes": "Да", "no": "Не"}}, "existing": {"label": "Искат ли работниците основно да купят заедно дял в дружеството, което ги наема?", "options": {"yes": "Да", "no": "Не"}}}, "ui": {"alternative": "Друга възможност", "choose": "Изберете този вид", "hubGo": "Изгответе устава с този вид", "hubTitle": "Какъв вид кооперация?", "incomplete": "Моля, отговорете на всички въпроси.", "intro": "Отговорете на няколко прости въпроса. Видът може да се промени по-късно.", "recommended": "Препоръчан вид", "restart": "Отначало", "submit": "Вижте препоръката", "title": "Не знам кой вид да избера"}, "why": {"worker": "Отговорите ви поставят в центъра труда на членовете: те решават и делят излишъка според вложения труд. Формата „{type}“ е създадена за това.", "consumer": "Членовете ви са основно хората, които ползват стоките или услугите, и излишъкът се връща при тях според покупките им. Формата „{type}“ подхожда на този модел.", "multi_stakeholder": "Няколко групи с различни интереси споделят проекта и решенията. Формата „{type}“ ги обединява в една кооперация.", "producer": "Членовете ви са производители или фирми, които обединяват дейността си, а излишъкът следва количествата на всеки. Формата „{type}“ отговаря на тази нужда.", "worker_shareholder": "Работниците искат заедно да притежават дял в дружеството, което ги наема. Формата „{type}“ е създадена за това."}};
})();

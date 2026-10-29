/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (ru), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.ru = {
    "Start a co-operative": "Создать кооператив",
    "Loading the legal module…": "Загрузка правового модуля…",
    "Where and what form?": "Где и в какой форме?",
    "Your project and its purpose": "Ваш проект и его цель",
    "Members and shares": "Члены и паи",
    "Board and protections": "Правление и гарантии",
    "Check and download": "Проверка и загрузка",
    "Registered office (city) *": "Место нахождения (город) *",
    "Region *": "Регион *",
    "Document language": "Язык документа",
    "Main language of the document": "Основной язык документа",
    "Second language (optional)": "Второй язык (необязательно)",
    "Add an English version (annex)": "Добавить английскую версию (приложение)",
    "Add a French version (annex)": "Добавить французскую версию (приложение)",
    "Co-operative type": "Вид кооператива",
    "Your project": "Ваш проект",
    "Co-op name *": "Название кооператива *",
    "Purpose of the co-operative": "Цель кооператива",
    "Who are the members?": "Кто члены кооператива?",
    "Member composition": "Состав членов",
    "Shares and fiscal year": "Паи и финансовый год",
    "Fiscal year end": "Окончание финансового года",
    "Board of directors": "Правление",
    "Board size": "Численность правления",
    "Members’ meeting": "Общее собрание членов",
    "Term length": "Срок полномочий",
    "Your answers": "Ваши ответы",
    "Your document": "Ваш документ",
    "Download PDF": "Скачать PDF",
    "Download ODT": "Скачать ODT",
    "Other formats": "Другие форматы",
    "Document preview": "Предпросмотр документа",
    "Close": "Закрыть",
    "Edit": "Изменить",
    "Back": "Назад",
    "Continue": "Далее",
    "Home": "Главная",
    "Language": "Язык",
    "Dark mode": "Тёмная тема",
    "Light mode": "Светлая тема",
    "Worker co-operative": "Рабочий кооператив",
    "Consumer / user co-operative": "Потребительский кооператив",
    "Multi-stakeholder co-operative": "Кооператив нескольких групп членов",
    "Producer co-operative": "Кооператив производителей",
    "Housing co-operative": "Жилищный кооператив",
    "Other co-operative form": "Другая кооперативная форма",
    "Project summary": "Сводка проекта",
    "Start a co-operative | Mutua": "Создать кооператив | Mutua",
    "Continue →": "Далее →",
    "← Back": "← Назад",
    "← Home": "← Главная"
  };
  var STEP = "Шаг {a} из {b}";
  R.ru = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Место",
    "Change": "Изменить",
    "Which legal form matches your project?": "Какая правовая форма подходит вашему проекту?",
    "Members work in the co-operative.": "Члены работают в кооперативе.",
    "Members use the co-operative's goods or services.": "Члены пользуются товарами или услугами кооператива.",
    "Several member classes share governance.": "Несколько групп членов вместе управляют кооперативом.",
    "Members are independent producers using shared services.": "Члены — независимые производители, пользующиеся общими услугами.",
    "Local statute may define additional forms.": "Местный закон может предусматривать другие формы.",
    "Skip to the active question": "Перейти к текущему вопросу"
  });
  R.ru.push([/^View the (\d+) steps$/, function (_, n) { return "Показать {n} шагов".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).ru = {"questions": {"members": {"label": "Кто будет членами кооператива?", "options": {"workers": "Люди, которые в нём работают", "users": "Люди, которые покупают или используют его товары или услуги для себя", "producers": "Производители, ремесленники или предприятия, объединяющие свою деятельность", "mixed": "Сразу несколько этих групп"}}, "work": {"label": "Будут ли члены работать в кооперативе?", "options": {"most": "Да, это будет их основная работа", "some": "Только некоторые", "no": "Нет"}}, "purpose": {"label": "Какова главная цель проекта?", "options": {"jobs": "Создать или сохранить хорошие рабочие места", "access": "Дать доступ к товарам или услугам по справедливой цене", "market": "Вместе закупать, перерабатывать или продавать для наших предприятий", "community": "Удовлетворить потребность местного сообщества"}}, "groups": {"label": "Сколько групп с разными интересами будут участвовать в решениях?", "options": {"one": "Только одна группа", "several": "Две или больше (например, работники и пользователи)"}}, "surplus": {"label": "Если год закончится с излишком, как его в основном распределять?", "options": {"work": "По труду, вложенному каждым членом", "purchases": "По покупкам каждого члена", "volume": "По объёмам, которые каждый член поставил или продал", "mission": "В основном реинвестировать в миссию"}}, "capital": {"label": "Кто в основном даст стартовый капитал?", "options": {"workers": "Работники", "users": "Пользователи", "businesses": "Предприятия-члены", "mixed": "Несколько источников, включая партнёров"}}, "supporters": {"label": "Хотят ли партнёры (муниципалитет, организации, социальные инвесторы) стать членами?", "options": {"yes": "Да", "no": "Нет"}}, "existing": {"label": "Хотят ли работники в основном вместе выкупить долю в компании, где они работают?", "options": {"yes": "Да", "no": "Нет"}}}, "ui": {"alternative": "Другой вариант", "choose": "Выбрать этот вид", "hubGo": "Составить устав с этим видом", "hubTitle": "Какой кооператив?", "incomplete": "Ответьте, пожалуйста, на все вопросы.", "intro": "Ответьте на несколько простых вопросов. Вид всегда можно изменить позже.", "recommended": "Рекомендуемый вид", "restart": "Начать заново", "submit": "Показать рекомендацию", "title": "Не знаю, какой вид выбрать"}, "why": {"worker": "Ваши ответы ставят в центр труд членов: они принимают решения и делят излишек по вложенному труду. Форма «{type}» создана для этого.", "consumer": "Ваши члены — в основном те, кто пользуется товарами или услугами, и излишек возвращается им по их покупкам. Форма «{type}» подходит этой модели.", "multi_stakeholder": "Несколько групп с разными интересами вместе ведут проект и принимают решения. Форма «{type}» объединяет их в одном кооперативе.", "producer": "Ваши члены — производители или предприятия, объединяющие деятельность, и излишек распределяется по объёмам каждого. Форма «{type}» отвечает этой задаче.", "worker_shareholder": "Работники хотят вместе владеть долей в компании, где они работают. Форма «{type}» создана для этого."}};
})();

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
})();

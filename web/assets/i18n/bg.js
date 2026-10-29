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
})();

/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (ko), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.ko = {
    "Start a co-operative": "협동조합 설립하기",
    "Loading the legal module…": "법률 모듈을 불러오는 중…",
    "Where and what form?": "어디에서, 어떤 형태로?",
    "Your project and its purpose": "프로젝트와 목적",
    "Members and shares": "조합원과 출자",
    "Board and protections": "이사회와 보호 장치",
    "Check and download": "확인 및 다운로드",
    "Registered office (city) *": "주된 사무소(시·군·구) *",
    "Region *": "시·도 *",
    "Document language": "문서 언어",
    "Main language of the document": "문서의 주 언어",
    "Second language (optional)": "제2 언어(선택)",
    "Add an English version (annex)": "영어판 추가(부록)",
    "Add a French version (annex)": "프랑스어판 추가(부록)",
    "Co-operative type": "협동조합 유형",
    "Your project": "나의 프로젝트",
    "Co-op name *": "조합 이름 *",
    "Purpose of the co-operative": "조합의 목적",
    "Who are the members?": "조합원은 누구인가요?",
    "Member composition": "조합원 구성",
    "Shares and fiscal year": "출자와 회계연도",
    "Fiscal year end": "회계연도 종료일",
    "Board of directors": "이사회",
    "Board size": "이사 수",
    "Members’ meeting": "총회",
    "Term length": "임기",
    "Your answers": "나의 답변",
    "Your document": "나의 문서",
    "Download PDF": "PDF 다운로드",
    "Download ODT": "ODT 다운로드",
    "Other formats": "기타 형식",
    "Document preview": "문서 미리보기",
    "Close": "닫기",
    "Edit": "수정",
    "Back": "이전",
    "Continue": "계속",
    "Home": "홈",
    "Language": "언어",
    "Dark mode": "다크 모드",
    "Light mode": "라이트 모드",
    "Worker co-operative": "직원협동조합",
    "Consumer / user co-operative": "소비자·이용자 협동조합",
    "Multi-stakeholder co-operative": "다중이해관계자 협동조합",
    "Producer co-operative": "생산자협동조합",
    "Housing co-operative": "주택협동조합",
    "Other co-operative form": "기타 협동조합 형태",
    "Project summary": "프로젝트 요약",
    "Start a co-operative | Mutua": "협동조합 설립하기 | Mutua",
    "Continue →": "계속 →",
    "← Back": "← 이전",
    "← Home": "← 홈"
  };
  var STEP = "{b}단계 중 {a}단계";
  R.ko = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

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
  Object.assign(D, {
    "Place": "장소",
    "Change": "변경",
    "Which legal form matches your project?": "프로젝트에 맞는 법적 형태는?",
    "Members work in the co-operative.": "조합원이 협동조합에서 일합니다.",
    "Members use the co-operative's goods or services.": "조합원이 협동조합의 재화나 서비스를 이용합니다.",
    "Several member classes share governance.": "여러 조합원 유형이 운영을 함께 맡습니다.",
    "Members are independent producers using shared services.": "조합원은 공동 서비스를 이용하는 독립 생산자입니다.",
    "Local statute may define additional forms.": "지역 법률이 다른 형태를 정할 수 있습니다.",
    "Skip to the active question": "현재 질문으로 건너뛰기"
  });
  R.ko.push([/^View the (\d+) steps$/, function (_, n) { return "{n}단계 보기".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).ko = {"questions": {"members": {"label": "협동조합의 조합원은 누구인가요?", "options": {"workers": "그곳에서 일하는 사람들", "users": "자신을 위해 재화나 서비스를 사거나 이용하는 사람들", "producers": "활동을 함께 모으는 생산자, 장인 또는 사업자", "mixed": "이 중 여러 집단"}}, "work": {"label": "조합원이 협동조합에서 일하나요?", "options": {"most": "네, 주된 일이 됩니다", "some": "일부만", "no": "아니요"}}, "purpose": {"label": "프로젝트의 주된 목적은 무엇인가요?", "options": {"jobs": "좋은 일자리를 만들거나 지키기", "access": "공정한 가격으로 재화나 서비스 이용하기", "market": "우리 사업을 위해 함께 구매·가공·판매하기", "community": "지역사회의 필요 채우기"}}, "groups": {"label": "이해관계가 다른 몇 개의 집단이 의사결정에 참여하나요?", "options": {"one": "한 집단만", "several": "둘 이상(예: 노동자와 이용자)"}}, "surplus": {"label": "한 해가 잉여로 끝나면 주로 어떻게 나누나요?", "options": {"work": "각 조합원이 기여한 노동에 따라", "purchases": "각 조합원의 이용 실적에 따라", "volume": "각 조합원이 출하하거나 판매한 양에 따라", "mission": "대부분 목적에 재투자"}}, "capital": {"label": "창업 자본은 주로 누가 내나요?", "options": {"workers": "노동자", "users": "이용자", "businesses": "조합원 사업체", "mixed": "파트너를 포함한 여러 출처"}}, "supporters": {"label": "파트너(지자체, 단체, 사회적 투자자)가 조합원이 되고 싶어 하나요?", "options": {"yes": "예", "no": "아니요"}}, "existing": {"label": "노동자들이 주로 자신을 고용한 회사의 지분을 함께 사고 싶어 하나요?", "options": {"yes": "예", "no": "아니요"}}}, "ui": {"alternative": "다른 선택지", "choose": "이 유형 선택", "hubGo": "이 유형으로 정관 작성", "hubTitle": "어떤 협동조합인가요?", "incomplete": "모든 질문에 답해 주세요.", "intro": "간단한 질문 몇 가지에 답하세요. 유형은 나중에 언제든 바꿀 수 있습니다.", "recommended": "추천 유형", "restart": "다시 시작", "submit": "추천 보기", "title": "어떤 유형을 골라야 할지 모르겠어요"}, "why": {"worker": "답변은 조합원의 노동을 중심에 둡니다. 조합원이 결정하고 기여한 노동에 따라 잉여를 나눕니다. ‘{type}’은 이를 위해 만들어졌습니다.", "consumer": "조합원은 주로 재화나 서비스를 이용하는 사람이며, 잉여는 이용 실적에 따라 돌아갑니다. ‘{type}’이 이 모델에 맞습니다.", "multi_stakeholder": "이해관계가 다른 여러 집단이 프로젝트와 결정을 함께합니다. ‘{type}’은 이들을 하나의 협동조합으로 묶습니다.", "producer": "조합원은 활동을 모으는 생산자나 사업자이며, 잉여는 각자의 물량에 따릅니다. ‘{type}’이 이 필요에 맞습니다.", "worker_shareholder": "노동자들이 자신을 고용한 회사의 지분을 함께 갖고자 합니다. ‘{type}’은 이를 위해 만들어졌습니다."}};
})();

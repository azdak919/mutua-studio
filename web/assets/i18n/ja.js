/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (ja), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.ja = {
    "Start a co-operative": "協同組合を設立する",
    "Loading the legal module…": "法務モジュールを読み込み中…",
    "Where and what form?": "どこで、どの形態で？",
    "Your project and its purpose": "プロジェクトとその目的",
    "Members and shares": "組合員と出資",
    "Board and protections": "理事会と保護規定",
    "Check and download": "確認とダウンロード",
    "Registered office (city) *": "主たる事務所（市区町村）*",
    "Region *": "都道府県 *",
    "Document language": "文書の言語",
    "Main language of the document": "文書の主な言語",
    "Second language (optional)": "第二言語（任意）",
    "Add an English version (annex)": "英語版を追加（付録）",
    "Add a French version (annex)": "フランス語版を追加（付録）",
    "Co-operative type": "協同組合の種類",
    "Your project": "あなたのプロジェクト",
    "Co-op name *": "組合の名称 *",
    "Purpose of the co-operative": "組合の目的",
    "Who are the members?": "組合員は誰ですか？",
    "Member composition": "組合員の構成",
    "Shares and fiscal year": "出資と事業年度",
    "Fiscal year end": "事業年度の末日",
    "Board of directors": "理事会",
    "Board size": "理事の人数",
    "Members’ meeting": "総会",
    "Term length": "任期",
    "Your answers": "あなたの回答",
    "Your document": "あなたの文書",
    "Download PDF": "PDF をダウンロード",
    "Download ODT": "ODT をダウンロード",
    "Other formats": "その他の形式",
    "Document preview": "文書のプレビュー",
    "Close": "閉じる",
    "Edit": "編集",
    "Back": "戻る",
    "Continue": "次へ",
    "Home": "ホーム",
    "Language": "言語",
    "Dark mode": "ダークモード",
    "Light mode": "ライトモード",
    "Worker co-operative": "労働者協同組合",
    "Consumer / user co-operative": "消費者・利用者協同組合",
    "Multi-stakeholder co-operative": "マルチステークホルダー協同組合",
    "Producer co-operative": "生産者協同組合",
    "Housing co-operative": "住宅協同組合",
    "Other co-operative form": "その他の協同組合形態",
    "Project summary": "プロジェクトの概要",
    "Start a co-operative | Mutua": "協同組合を設立する | Mutua",
    "Continue →": "次へ →",
    "← Back": "← 戻る",
    "← Home": "← ホーム"
  };
  var STEP = "ステップ {a} / {b}";
  R.ja = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

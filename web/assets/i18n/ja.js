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
  Object.assign(D, {
    "Place": "所在地",
    "Change": "変更",
    "Which legal form matches your project?": "プロジェクトに合う法的形態は？",
    "Members work in the co-operative.": "組合員が組合で働きます。",
    "Members use the co-operative's goods or services.": "組合員が組合の商品やサービスを利用します。",
    "Several member classes share governance.": "複数の組合員区分が運営を分かち合います。",
    "Members are independent producers using shared services.": "組合員は共同のサービスを利用する独立した生産者です。",
    "Local statute may define additional forms.": "地域の法律で他の形態が定められている場合があります。",
    "Skip to the active question": "現在の質問へ移動"
  });
  R.ja.push([/^View the (\d+) steps$/, function (_, n) { return "{n} のステップを見る".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).ja = {"questions": {"members": {"label": "組合員になるのは誰ですか？", "options": {"workers": "そこで働く人", "users": "自分のために商品やサービスを買う・利用する人", "producers": "活動を持ち寄る生産者・職人・事業者", "mixed": "これらの複数のグループ"}}, "work": {"label": "組合員は組合で働きますか？", "options": {"most": "はい、主な仕事になります", "some": "一部の人だけ", "no": "いいえ"}}, "purpose": {"label": "プロジェクトの主な目的は？", "options": {"jobs": "良い仕事をつくる・守る", "access": "商品やサービスを公正な価格で利用できるようにする", "market": "自分たちの事業のために共同で仕入れ・加工・販売する", "community": "地域のニーズに応える"}}, "groups": {"label": "利害の異なるいくつのグループが意思決定に参加しますか？", "options": {"one": "1つのグループだけ", "several": "2つ以上（例：働く人と利用者）"}}, "surplus": {"label": "年度末に剰余が出たら、主にどう分けますか？", "options": {"work": "各組合員が提供した労働に応じて", "purchases": "各組合員の購入額に応じて", "volume": "各組合員が出荷・販売した量に応じて", "mission": "大部分を目的のために再投資する"}}, "capital": {"label": "設立時の資金を主に出すのは誰ですか？", "options": {"workers": "働く人", "users": "利用者", "businesses": "組合員である事業者", "mixed": "パートナーを含む複数の出し手"}}, "supporters": {"label": "パートナー（自治体、団体、社会的投資家）が組合員になりたいと考えていますか？", "options": {"yes": "はい", "no": "いいえ"}}, "existing": {"label": "働く人たちは主に、自分たちを雇う会社の持分を共同で取得したいと考えていますか？", "options": {"yes": "はい", "no": "いいえ"}}}, "ui": {"alternative": "別の選択肢", "choose": "この種類を選ぶ", "hubGo": "この種類で定款を作成する", "hubTitle": "どの種類の協同組合？", "incomplete": "すべての質問に答えてください。", "intro": "簡単な質問にいくつか答えてください。種類は後からいつでも変更できます。", "recommended": "おすすめの種類", "restart": "やり直す", "submit": "おすすめを見る", "title": "どの種類を選べばよいかわからない"}, "why": {"worker": "回答では組合員の労働が中心です。組合員が意思決定し、剰余は提供した労働に応じて分けます。「{type}」はそのための形態です。", "consumer": "組合員は主に商品やサービスを利用する人で、剰余は購入額に応じて組合員に戻ります。「{type}」はこのモデルに合います。", "multi_stakeholder": "利害の異なる複数のグループがプロジェクトと意思決定を分かち合います。「{type}」はそれらを一つの組合にまとめます。", "producer": "組合員は活動を持ち寄る生産者や事業者で、剰余は各自の取扱量に応じて分けます。「{type}」はこのニーズに応えます。", "worker_shareholder": "働く人たちが、自分たちを雇う会社の持分を共同で持ちたいと考えています。「{type}」はそのための形態です。"}};
})();

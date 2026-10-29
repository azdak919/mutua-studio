/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (zh), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.zh = {
    "Start a co-operative": "创办合作社",
    "Loading the legal module…": "正在加载法律模块…",
    "Where and what form?": "在哪里、采用什么形式？",
    "Your project and its purpose": "您的项目及其宗旨",
    "Members and shares": "社员与股份",
    "Board and protections": "理事会与保障",
    "Check and download": "检查并下载",
    "Registered office (city) *": "住所（城市）*",
    "Region *": "地区 *",
    "Document language": "文件语言",
    "Main language of the document": "文件主要语言",
    "Second language (optional)": "第二语言（可选）",
    "Add an English version (annex)": "添加英文版本（附件）",
    "Add a French version (annex)": "添加法文版本（附件）",
    "Co-operative type": "合作社类型",
    "Your project": "您的项目",
    "Co-op name *": "合作社名称 *",
    "Purpose of the co-operative": "合作社宗旨",
    "Who are the members?": "谁是社员？",
    "Member composition": "社员构成",
    "Shares and fiscal year": "股份与财政年度",
    "Fiscal year end": "财政年度结束日",
    "Board of directors": "理事会",
    "Board size": "理事会人数",
    "Members’ meeting": "社员大会",
    "Term length": "任期",
    "Your answers": "您的回答",
    "Your document": "您的文件",
    "Download PDF": "下载 PDF",
    "Download ODT": "下载 ODT",
    "Other formats": "其他格式",
    "Document preview": "文件预览",
    "Close": "关闭",
    "Edit": "编辑",
    "Back": "返回",
    "Continue": "继续",
    "Home": "首页",
    "Language": "语言",
    "Dark mode": "深色模式",
    "Light mode": "浅色模式",
    "Worker co-operative": "劳动者合作社",
    "Consumer / user co-operative": "消费者 / 用户合作社",
    "Multi-stakeholder co-operative": "多方利益相关者合作社",
    "Producer co-operative": "生产者合作社",
    "Housing co-operative": "住房合作社",
    "Other co-operative form": "其他合作社形式",
    "Project summary": "项目概要",
    "Start a co-operative | Mutua": "创办合作社 | Mutua",
    "Continue →": "继续 →",
    "← Back": "← 返回",
    "← Home": "← 首页"
  };
  var STEP = "第 {a} 步，共 {b} 步";
  R.zh = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "地点",
    "Change": "更改",
    "Which legal form matches your project?": "哪种法律形式适合您的项目？",
    "Members work in the co-operative.": "社员在合作社中工作。",
    "Members use the co-operative's goods or services.": "社员使用合作社的商品或服务。",
    "Several member classes share governance.": "多类社员共同治理。",
    "Members are independent producers using shared services.": "社员是使用共享服务的独立生产者。",
    "Local statute may define additional forms.": "当地法律可能规定其他形式。",
    "Skip to the active question": "跳到当前问题"
  });
  R.zh.push([/^View the (\d+) steps$/, function (_, n) { return "查看 {n} 个步骤".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).zh = {"questions": {"members": {"label": "合作社的社员是谁？", "options": {"workers": "在其中工作的人", "users": "为自己购买或使用其商品或服务的人", "producers": "汇集各自业务的生产者、手工业者或企业", "mixed": "同时包括以上几类"}}, "work": {"label": "社员会在合作社工作吗？", "options": {"most": "是，这将是他们的主要工作", "some": "只有部分社员", "no": "否"}}, "purpose": {"label": "项目的主要目的是什么？", "options": {"jobs": "创造或保留好工作", "access": "以公平价格提供商品或服务", "market": "为我们的企业共同采购、加工或销售", "community": "满足社区的需要"}}, "groups": {"label": "有几个利益不同的群体参与决策？", "options": {"one": "只有一个群体", "several": "两个或更多（例如劳动者和用户）"}}, "surplus": {"label": "如果年末有盈余，主要如何分配？", "options": {"work": "按每位社员贡献的劳动", "purchases": "按每位社员的购买额", "volume": "按每位社员交付或销售的数量", "mission": "大部分再投入使命"}}, "capital": {"label": "启动资金主要由谁提供？", "options": {"workers": "劳动者", "users": "用户", "businesses": "社员企业", "mixed": "多个来源，包括合作伙伴"}}, "supporters": {"label": "合作伙伴（市政府、组织、社会投资者）希望成为社员吗？", "options": {"yes": "是", "no": "否"}}, "existing": {"label": "劳动者是否主要希望共同购买雇用他们的公司的股份？", "options": {"yes": "是", "no": "否"}}}, "ui": {"alternative": "另一种选择", "choose": "选择此类型", "hubGo": "用此类型起草章程", "hubTitle": "哪种合作社？", "incomplete": "请回答所有问题。", "intro": "回答几个简单的问题。之后随时可以更改类型。", "recommended": "推荐类型", "restart": "重新开始", "submit": "查看推荐", "title": "我不知道该选哪种类型"}, "why": {"worker": "您的回答以社员的劳动为中心：由他们决策，并按贡献的劳动分配盈余。“{type}”正是为此设计的。", "consumer": "您的社员主要是使用商品或服务的人，盈余按购买额返还给他们。“{type}”适合这一模式。", "multi_stakeholder": "多个利益不同的群体共同分享项目和决策。“{type}”将他们汇聚在一个合作社中。", "producer": "您的社员是汇集业务的生产者或企业，盈余按各自的数量分配。“{type}”满足这一需要。", "worker_shareholder": "劳动者希望共同持有雇用他们的公司的股份。“{type}”正是为此而设。"}};
})();

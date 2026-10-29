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
})();

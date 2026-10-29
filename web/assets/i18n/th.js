/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (th), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.th = {
    "Start a co-operative": "จัดตั้งสหกรณ์",
    "Loading the legal module…": "กำลังโหลดโมดูลกฎหมาย…",
    "Where and what form?": "ที่ไหนและในรูปแบบใด",
    "Your project and its purpose": "โครงการของคุณและวัตถุประสงค์",
    "Members and shares": "สมาชิกและหุ้น",
    "Board and protections": "คณะกรรมการและมาตรการคุ้มครอง",
    "Check and download": "ตรวจสอบและดาวน์โหลด",
    "Registered office (city) *": "สำนักงานที่จดทะเบียน (เมือง) *",
    "Region *": "จังหวัด *",
    "Document language": "ภาษาของเอกสาร",
    "Main language of the document": "ภาษาหลักของเอกสาร",
    "Second language (optional)": "ภาษาที่สอง (ไม่บังคับ)",
    "Add an English version (annex)": "เพิ่มฉบับภาษาอังกฤษ (ภาคผนวก)",
    "Add a French version (annex)": "เพิ่มฉบับภาษาฝรั่งเศส (ภาคผนวก)",
    "Co-operative type": "ประเภทสหกรณ์",
    "Your project": "โครงการของคุณ",
    "Co-op name *": "ชื่อสหกรณ์ *",
    "Purpose of the co-operative": "วัตถุประสงค์ของสหกรณ์",
    "Who are the members?": "ใครเป็นสมาชิก",
    "Member composition": "องค์ประกอบของสมาชิก",
    "Shares and fiscal year": "หุ้นและปีบัญชี",
    "Fiscal year end": "วันสิ้นปีบัญชี",
    "Board of directors": "คณะกรรมการดำเนินการ",
    "Board size": "จำนวนกรรมการ",
    "Members’ meeting": "ที่ประชุมใหญ่สมาชิก",
    "Term length": "วาระการดำรงตำแหน่ง",
    "Your answers": "คำตอบของคุณ",
    "Your document": "เอกสารของคุณ",
    "Download PDF": "ดาวน์โหลด PDF",
    "Download ODT": "ดาวน์โหลด ODT",
    "Other formats": "รูปแบบอื่น",
    "Document preview": "ดูตัวอย่างเอกสาร",
    "Close": "ปิด",
    "Edit": "แก้ไข",
    "Back": "ย้อนกลับ",
    "Continue": "ดำเนินการต่อ",
    "Home": "หน้าแรก",
    "Language": "ภาษา",
    "Dark mode": "โหมดมืด",
    "Light mode": "โหมดสว่าง",
    "Worker co-operative": "สหกรณ์แรงงาน",
    "Consumer / user co-operative": "สหกรณ์ผู้บริโภค / ผู้ใช้บริการ",
    "Multi-stakeholder co-operative": "สหกรณ์หลายกลุ่มสมาชิก",
    "Producer co-operative": "สหกรณ์ผู้ผลิต",
    "Housing co-operative": "สหกรณ์เคหสถาน",
    "Other co-operative form": "สหกรณ์รูปแบบอื่น",
    "Project summary": "สรุปโครงการ",
    "Start a co-operative | Mutua": "จัดตั้งสหกรณ์ | Mutua",
    "Continue →": "ดำเนินการต่อ →",
    "← Back": "← ย้อนกลับ",
    "← Home": "← หน้าแรก"
  };
  var STEP = "ขั้นตอนที่ {a} จาก {b}";
  R.th = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

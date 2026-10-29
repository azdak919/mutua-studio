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
  Object.assign(D, {
    "Place": "สถานที่",
    "Change": "เปลี่ยน",
    "Which legal form matches your project?": "รูปแบบทางกฎหมายใดเหมาะกับโครงการของคุณ",
    "Members work in the co-operative.": "สมาชิกทำงานในสหกรณ์",
    "Members use the co-operative's goods or services.": "สมาชิกใช้สินค้าหรือบริการของสหกรณ์",
    "Several member classes share governance.": "สมาชิกหลายกลุ่มร่วมกันบริหาร",
    "Members are independent producers using shared services.": "สมาชิกเป็นผู้ผลิตอิสระที่ใช้บริการร่วมกัน",
    "Local statute may define additional forms.": "กฎหมายท้องถิ่นอาจกำหนดรูปแบบอื่นเพิ่มเติม",
    "Skip to the active question": "ไปยังคำถามปัจจุบัน"
  });
  R.th.push([/^View the (\d+) steps$/, function (_, n) { return "ดูทั้ง {n} ขั้นตอน".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).th = {"questions": {"members": {"label": "ใครจะเป็นสมาชิกของสหกรณ์", "options": {"workers": "คนที่ทำงานในสหกรณ์", "users": "คนที่ซื้อหรือใช้สินค้าหรือบริการของสหกรณ์เพื่อตนเอง", "producers": "ผู้ผลิต ช่างฝีมือ หรือธุรกิจที่รวมกิจกรรมเข้าด้วยกัน", "mixed": "หลายกลุ่มเหล่านี้พร้อมกัน"}}, "work": {"label": "สมาชิกจะทำงานในสหกรณ์หรือไม่", "options": {"most": "ใช่ จะเป็นงานหลักของพวกเขา", "some": "เพียงบางคน", "no": "ไม่"}}, "purpose": {"label": "เป้าหมายหลักของโครงการคืออะไร", "options": {"jobs": "สร้างหรือรักษางานที่ดี", "access": "ให้เข้าถึงสินค้าหรือบริการในราคาที่เป็นธรรม", "market": "ซื้อ แปรรูป หรือขายร่วมกันเพื่อธุรกิจของเรา", "community": "ตอบสนองความต้องการของชุมชน"}}, "groups": {"label": "จะมีกี่กลุ่มที่มีผลประโยชน์ต่างกันร่วมตัดสินใจ", "options": {"one": "เพียงกลุ่มเดียว", "several": "สองกลุ่มขึ้นไป (เช่น ผู้ทำงานและผู้ใช้บริการ)"}}, "surplus": {"label": "หากสิ้นปีมีกำไรสุทธิ ควรแบ่งอย่างไรเป็นหลัก", "options": {"work": "ตามแรงงานที่สมาชิกแต่ละคนให้", "purchases": "ตามยอดซื้อของสมาชิกแต่ละคน", "volume": "ตามปริมาณที่สมาชิกแต่ละคนส่งมอบหรือขาย", "mission": "นำกลับไปลงทุนในพันธกิจเป็นส่วนใหญ่"}}, "capital": {"label": "ใครจะเป็นผู้ให้ทุนเริ่มต้นเป็นหลัก", "options": {"workers": "ผู้ทำงาน", "users": "ผู้ใช้บริการ", "businesses": "ธุรกิจที่เป็นสมาชิก", "mixed": "หลายแหล่ง รวมถึงพันธมิตร"}}, "supporters": {"label": "พันธมิตร (เทศบาล องค์กร นักลงทุนเพื่อสังคม) ต้องการเป็นสมาชิกหรือไม่", "options": {"yes": "ใช่", "no": "ไม่"}}, "existing": {"label": "ผู้ทำงานต้องการร่วมกันซื้อหุ้นในบริษัทที่จ้างพวกเขาเป็นหลักหรือไม่", "options": {"yes": "ใช่", "no": "ไม่"}}}, "ui": {"alternative": "อีกทางเลือกหนึ่ง", "choose": "เลือกประเภทนี้", "hubGo": "ร่างข้อบังคับด้วยประเภทนี้", "hubTitle": "สหกรณ์ประเภทใด", "incomplete": "โปรดตอบทุกคำถาม", "intro": "ตอบคำถามง่าย ๆ ไม่กี่ข้อ คุณเปลี่ยนประเภทภายหลังได้เสมอ", "recommended": "ประเภทที่แนะนำ", "restart": "เริ่มใหม่", "submit": "ดูคำแนะนำ", "title": "ไม่รู้ว่าจะเลือกประเภทใด"}, "why": {"worker": "คำตอบของคุณให้แรงงานของสมาชิกเป็นศูนย์กลาง สมาชิกเป็นผู้ตัดสินใจและแบ่งกำไรตามแรงงานที่ให้ รูปแบบ “{type}” ออกแบบมาเพื่อสิ่งนี้", "consumer": "สมาชิกของคุณส่วนใหญ่เป็นผู้ใช้สินค้าหรือบริการ และกำไรกลับคืนสู่สมาชิกตามยอดซื้อ รูปแบบ “{type}” เหมาะกับแนวทางนี้", "multi_stakeholder": "หลายกลุ่มที่มีผลประโยชน์ต่างกันร่วมกันในโครงการและการตัดสินใจ รูปแบบ “{type}” รวมพวกเขาไว้ในสหกรณ์เดียว", "producer": "สมาชิกของคุณเป็นผู้ผลิตหรือธุรกิจที่รวมกิจกรรมเข้าด้วยกัน และกำไรแบ่งตามปริมาณของแต่ละราย รูปแบบ “{type}” ตอบโจทย์นี้", "worker_shareholder": "ผู้ทำงานต้องการร่วมกันถือหุ้นในบริษัทที่จ้างพวกเขา รูปแบบ “{type}” สร้างขึ้นเพื่อสิ่งนี้"}};
})();

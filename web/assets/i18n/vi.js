/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (vi), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.vi = {
    "Start a co-operative": "Thành lập hợp tác xã",
    "Loading the legal module…": "Đang tải mô-đun pháp lý…",
    "Where and what form?": "Ở đâu và theo hình thức nào?",
    "Your project and its purpose": "Dự án của bạn và mục đích",
    "Members and shares": "Thành viên và phần vốn góp",
    "Board and protections": "Hội đồng quản trị và cơ chế bảo vệ",
    "Check and download": "Kiểm tra và tải xuống",
    "Registered office (city) *": "Trụ sở (thành phố) *",
    "Region *": "Tỉnh *",
    "Document language": "Ngôn ngữ của văn bản",
    "Main language of the document": "Ngôn ngữ chính của văn bản",
    "Second language (optional)": "Ngôn ngữ thứ hai (không bắt buộc)",
    "Add an English version (annex)": "Thêm bản tiếng Anh (phụ lục)",
    "Add a French version (annex)": "Thêm bản tiếng Pháp (phụ lục)",
    "Co-operative type": "Loại hợp tác xã",
    "Your project": "Dự án của bạn",
    "Co-op name *": "Tên hợp tác xã *",
    "Purpose of the co-operative": "Mục đích của hợp tác xã",
    "Who are the members?": "Ai là thành viên?",
    "Member composition": "Cơ cấu thành viên",
    "Shares and fiscal year": "Vốn góp và năm tài chính",
    "Fiscal year end": "Ngày kết thúc năm tài chính",
    "Board of directors": "Hội đồng quản trị",
    "Board size": "Số thành viên hội đồng",
    "Members’ meeting": "Đại hội thành viên",
    "Term length": "Nhiệm kỳ",
    "Your answers": "Câu trả lời của bạn",
    "Your document": "Văn bản của bạn",
    "Download PDF": "Tải PDF",
    "Download ODT": "Tải ODT",
    "Other formats": "Định dạng khác",
    "Document preview": "Xem trước văn bản",
    "Close": "Đóng",
    "Edit": "Sửa",
    "Back": "Quay lại",
    "Continue": "Tiếp tục",
    "Home": "Trang chủ",
    "Language": "Ngôn ngữ",
    "Dark mode": "Chế độ tối",
    "Light mode": "Chế độ sáng",
    "Worker co-operative": "Hợp tác xã người lao động",
    "Consumer / user co-operative": "Hợp tác xã người tiêu dùng / người sử dụng",
    "Multi-stakeholder co-operative": "Hợp tác xã nhiều bên",
    "Producer co-operative": "Hợp tác xã người sản xuất",
    "Housing co-operative": "Hợp tác xã nhà ở",
    "Other co-operative form": "Hình thức hợp tác xã khác",
    "Project summary": "Tóm tắt dự án",
    "Start a co-operative | Mutua": "Thành lập hợp tác xã | Mutua",
    "Continue →": "Tiếp tục →",
    "← Back": "← Quay lại",
    "← Home": "← Trang chủ"
  };
  var STEP = "Bước {a}/{b}";
  R.vi = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

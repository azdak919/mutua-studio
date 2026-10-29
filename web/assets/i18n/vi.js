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
  Object.assign(D, {
    "Place": "Địa điểm",
    "Change": "Thay đổi",
    "Which legal form matches your project?": "Hình thức pháp lý nào phù hợp với dự án của bạn?",
    "Members work in the co-operative.": "Thành viên làm việc trong hợp tác xã.",
    "Members use the co-operative's goods or services.": "Thành viên sử dụng hàng hóa hoặc dịch vụ của hợp tác xã.",
    "Several member classes share governance.": "Nhiều nhóm thành viên cùng quản trị.",
    "Members are independent producers using shared services.": "Thành viên là người sản xuất độc lập dùng dịch vụ chung.",
    "Local statute may define additional forms.": "Luật địa phương có thể quy định thêm hình thức khác.",
    "Skip to the active question": "Đến câu hỏi hiện tại"
  });
  R.vi.push([/^View the (\d+) steps$/, function (_, n) { return "Xem {n} bước".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).vi = {"questions": {"members": {"label": "Ai sẽ là thành viên của hợp tác xã?", "options": {"workers": "Những người làm việc trong đó", "users": "Những người mua hoặc dùng hàng hóa, dịch vụ của nó cho bản thân", "producers": "Người sản xuất, thợ thủ công hoặc doanh nghiệp góp chung hoạt động", "mixed": "Nhiều nhóm trong số này cùng lúc"}}, "work": {"label": "Thành viên có làm việc trong hợp tác xã không?", "options": {"most": "Có, đó sẽ là công việc chính của họ", "some": "Chỉ một số người", "no": "Không"}}, "purpose": {"label": "Mục đích chính của dự án là gì?", "options": {"jobs": "Tạo hoặc giữ việc làm tốt", "access": "Giúp tiếp cận hàng hóa hoặc dịch vụ với giá công bằng", "market": "Cùng mua, chế biến hoặc bán cho doanh nghiệp của chúng tôi", "community": "Đáp ứng một nhu cầu của cộng đồng"}}, "groups": {"label": "Bao nhiêu nhóm có lợi ích khác nhau sẽ tham gia quyết định?", "options": {"one": "Chỉ một nhóm", "several": "Hai nhóm trở lên (ví dụ người lao động và người sử dụng)"}}, "surplus": {"label": "Nếu cuối năm có thặng dư, chủ yếu nên chia thế nào?", "options": {"work": "Theo công sức mỗi thành viên đóng góp", "purchases": "Theo mức mua của mỗi thành viên", "volume": "Theo sản lượng mỗi thành viên giao hoặc bán", "mission": "Phần lớn tái đầu tư cho sứ mệnh"}}, "capital": {"label": "Ai chủ yếu góp vốn ban đầu?", "options": {"workers": "Người lao động", "users": "Người sử dụng", "businesses": "Các doanh nghiệp thành viên", "mixed": "Nhiều nguồn, kể cả đối tác"}}, "supporters": {"label": "Đối tác (chính quyền địa phương, tổ chức, nhà đầu tư xã hội) có muốn trở thành thành viên không?", "options": {"yes": "Có", "no": "Không"}}, "existing": {"label": "Người lao động có chủ yếu muốn cùng mua cổ phần của công ty đang thuê họ không?", "options": {"yes": "Có", "no": "Không"}}}, "ui": {"alternative": "Lựa chọn khác", "choose": "Chọn loại này", "hubGo": "Soạn điều lệ với loại này", "hubTitle": "Loại hợp tác xã nào?", "incomplete": "Vui lòng trả lời tất cả câu hỏi.", "intro": "Trả lời vài câu hỏi đơn giản. Bạn luôn có thể đổi loại sau.", "recommended": "Loại được đề xuất", "restart": "Làm lại", "submit": "Xem đề xuất", "title": "Tôi không biết nên chọn loại nào"}, "why": {"worker": "Câu trả lời của bạn đặt công sức của thành viên làm trung tâm: họ ra quyết định và chia thặng dư theo công sức đóng góp. Hình thức “{type}” được thiết kế cho điều này.", "consumer": "Thành viên của bạn chủ yếu là người sử dụng hàng hóa hoặc dịch vụ, và thặng dư trở về họ theo mức mua. Hình thức “{type}” phù hợp với mô hình này.", "multi_stakeholder": "Nhiều nhóm có lợi ích khác nhau cùng chia sẻ dự án và các quyết định. Hình thức “{type}” gắn kết họ trong một hợp tác xã.", "producer": "Thành viên của bạn là người sản xuất hoặc doanh nghiệp góp chung hoạt động, và thặng dư theo sản lượng của mỗi người. Hình thức “{type}” đáp ứng nhu cầu này.", "worker_shareholder": "Người lao động muốn cùng sở hữu cổ phần trong công ty đang thuê họ. Hình thức “{type}” được xây dựng cho điều này."}};
})();

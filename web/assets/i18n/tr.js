/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (tr), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.tr = {
    "Start a co-operative": "Kooperatif kur",
    "Loading the legal module…": "Hukuki modül yükleniyor…",
    "Where and what form?": "Nerede ve hangi biçimde?",
    "Your project and its purpose": "Projeniz ve amacı",
    "Members and shares": "Ortaklar ve paylar",
    "Board and protections": "Yönetim kurulu ve güvenceler",
    "Check and download": "Kontrol et ve indir",
    "Registered office (city) *": "Merkez (şehir) *",
    "Region *": "İl *",
    "Document language": "Belge dili",
    "Main language of the document": "Belgenin ana dili",
    "Second language (optional)": "İkinci dil (isteğe bağlı)",
    "Add an English version (annex)": "İngilizce sürüm ekle (ek)",
    "Add a French version (annex)": "Fransızca sürüm ekle (ek)",
    "Co-operative type": "Kooperatif türü",
    "Your project": "Projeniz",
    "Co-op name *": "Kooperatifin adı *",
    "Purpose of the co-operative": "Kooperatifin amacı",
    "Who are the members?": "Ortaklar kimler?",
    "Member composition": "Ortakların yapısı",
    "Shares and fiscal year": "Paylar ve hesap dönemi",
    "Fiscal year end": "Hesap döneminin sonu",
    "Board of directors": "Yönetim kurulu",
    "Board size": "Yönetim kurulu üye sayısı",
    "Members’ meeting": "Genel kurul",
    "Term length": "Görev süresi",
    "Your answers": "Yanıtlarınız",
    "Your document": "Belgeniz",
    "Download PDF": "PDF indir",
    "Download ODT": "ODT indir",
    "Other formats": "Diğer biçimler",
    "Document preview": "Belge önizlemesi",
    "Close": "Kapat",
    "Edit": "Düzenle",
    "Back": "Geri",
    "Continue": "Devam",
    "Home": "Ana sayfa",
    "Language": "Dil",
    "Dark mode": "Koyu mod",
    "Light mode": "Açık mod",
    "Worker co-operative": "Üretim ve işçi kooperatifi",
    "Consumer / user co-operative": "Tüketici / kullanıcı kooperatifi",
    "Multi-stakeholder co-operative": "Çok paydaşlı kooperatif",
    "Producer co-operative": "Üretici kooperatifi",
    "Housing co-operative": "Konut yapı kooperatifi",
    "Other co-operative form": "Diğer kooperatif biçimi",
    "Project summary": "Proje özeti",
    "Start a co-operative | Mutua": "Kooperatif kur | Mutua",
    "Continue →": "Devam →",
    "← Back": "← Geri",
    "← Home": "← Ana sayfa"
  };
  var STEP = "Adım {a} / {b}";
  R.tr = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
})();

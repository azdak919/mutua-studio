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
  Object.assign(D, {
    "Place": "Yer",
    "Change": "Değiştir",
    "Which legal form matches your project?": "Projenize hangi hukuki biçim uyar?",
    "Members work in the co-operative.": "Ortaklar kooperatifte çalışır.",
    "Members use the co-operative's goods or services.": "Ortaklar kooperatifin mal veya hizmetlerini kullanır.",
    "Several member classes share governance.": "Birden çok ortak grubu yönetimi paylaşır.",
    "Members are independent producers using shared services.": "Ortaklar ortak hizmetleri kullanan bağımsız üreticilerdir.",
    "Local statute may define additional forms.": "Yerel kanun başka biçimler de öngörebilir.",
    "Skip to the active question": "Geçerli soruya atla"
  });
  R.tr.push([/^View the (\d+) steps$/, function (_, n) { return "{n} adımı gör".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).tr = {"questions": {"members": {"label": "Kooperatifin ortakları kimler olacak?", "options": {"workers": "Orada çalışan kişiler", "users": "Mal veya hizmetlerini kendileri için satın alan ya da kullanan kişiler", "producers": "Faaliyetlerini birleştiren üreticiler, zanaatkârlar veya işletmeler", "mixed": "Bu gruplardan birkaçı birden"}}, "work": {"label": "Ortaklar kooperatifte çalışacak mı?", "options": {"most": "Evet, asıl işleri olacak", "some": "Yalnızca bazıları", "no": "Hayır"}}, "purpose": {"label": "Projenin ana amacı nedir?", "options": {"jobs": "İyi işler yaratmak veya korumak", "access": "Mal veya hizmetlere adil fiyatla erişim sağlamak", "market": "İşletmelerimiz için birlikte almak, işlemek veya satmak", "community": "Toplumdaki bir ihtiyacı karşılamak"}}, "groups": {"label": "Farklı çıkarlara sahip kaç grup kararlara katılacak?", "options": {"one": "Yalnızca bir grup", "several": "İki veya daha fazla (örneğin çalışanlar ve kullanıcılar)"}}, "surplus": {"label": "Yıl fazlayla kapanırsa, bu fazla esas olarak nasıl paylaşılmalı?", "options": {"work": "Her ortağın emeğine göre", "purchases": "Her ortağın alımlarına göre", "volume": "Her ortağın teslim ettiği veya sattığı miktara göre", "mission": "Çoğunlukla amaca yeniden yatırılır"}}, "capital": {"label": "Başlangıç sermayesini esas olarak kim sağlayacak?", "options": {"workers": "Çalışanlar", "users": "Kullanıcılar", "businesses": "Ortak işletmeler", "mixed": "Ortaklar dahil birkaç kaynak"}}, "supporters": {"label": "Ortaklar (belediye, kuruluşlar, sosyal yatırımcılar) üye olmak istiyor mu?", "options": {"yes": "Evet", "no": "Hayır"}}, "existing": {"label": "Çalışanlar esas olarak kendilerini istihdam eden şirkette birlikte pay almak istiyor mu?", "options": {"yes": "Evet", "no": "Hayır"}}}, "ui": {"alternative": "Başka bir seçenek", "choose": "Bu türü seç", "hubGo": "Bu türle ana sözleşmeyi hazırla", "hubTitle": "Hangi tür kooperatif?", "incomplete": "Lütfen tüm soruları yanıtlayın.", "intro": "Birkaç basit soruyu yanıtlayın. Türü daha sonra her zaman değiştirebilirsiniz.", "recommended": "Önerilen tür", "restart": "Baştan başla", "submit": "Öneriyi gör", "title": "Hangi türü seçeceğimi bilmiyorum"}, "why": {"worker": "Yanıtlarınız ortakların emeğini merkeze koyuyor: kararları onlar verir ve fazlayı emeğe göre paylaşırlar. “{type}” biçimi bunun için tasarlanmıştır.", "consumer": "Ortaklarınız esas olarak mal veya hizmetleri kullananlardır ve fazla alımlarına göre onlara döner. “{type}” biçimi bu modele uyar.", "multi_stakeholder": "Farklı çıkarlara sahip birkaç grup projeyi ve kararları paylaşır. “{type}” biçimi onları tek bir kooperatifte toplar.", "producer": "Ortaklarınız faaliyetlerini birleştiren üreticiler veya işletmelerdir ve fazla herkesin miktarına göre dağıtılır. “{type}” biçimi bu ihtiyacı karşılar.", "worker_shareholder": "Çalışanlar, kendilerini istihdam eden şirkette birlikte pay sahibi olmak istiyor. “{type}” biçimi bunun için kurulmuştur."}};
})();

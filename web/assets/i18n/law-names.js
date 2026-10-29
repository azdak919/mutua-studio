/** SPDX-License-Identifier: AGPL-3.0-only
 * Nom officiel de la loi coopérative, dans la langue du document.
 * Une entrée par juridiction (id du pack, en minuscules) : soit une chaîne (nom officiel dans
 * la langue d'origine), soit { langue: nom } quand plusieurs versions officielles existent.
 * Sans entrée, le nom du pack est utilisé tel quel. Jamais de glose anglaise par défaut.
 */
(function (global) {
  'use strict';
  var N = {
    ar: 'Ley de Cooperativas (Ley N.º 20.337 y modificatorias)',
    bg: 'Закон за кооперациите',
    ch: {
      de: 'Obligationenrecht (OR), Art. 828 ff. — Die Genossenschaft',
      fr: 'Code des obligations (CO), art. 828 ss — La société coopérative',
      it: 'Codice delle obbligazioni (CO), art. 828 segg. — La società cooperativa',
    },
    cl: 'Ley General de Cooperativas (DFL N.º 5 de 2003)',
    cn: '中华人民共和国农民专业合作社法',
    co: 'Ley 79 de 1988, por la cual se actualiza la Legislación Cooperativa',
    cy: 'Ο περί Συνεργατικών Εταιρειών Νόμος',
    cz: 'Zákon č. 90/2012 Sb., o obchodních společnostech a družstvech (zákon o obchodních korporacích)',
    ee: 'Tulundusühistuseadus',
    eg: 'قانون التعاون الاستهلاكي رقم 109 لسنة 1975، وقانون التعاون الإنتاجي رقم 110 لسنة 1975، وقانون التعاون الزراعي رقم 122 لسنة 1980، وقانون التعاون الإسكاني رقم 14 لسنة 1981',
    gr: 'Νόμος 1667/1986 — Αστικοί συνεταιρισμοί',
    hu: 'A Polgári Törvénykönyvről szóló 2013. évi V. törvény, Harmadik Könyv — A szövetkezet',
    id: 'Undang-Undang Nomor 25 Tahun 1992 tentang Perkoperasian',
    il: 'פקודת האגודות השיתופיות',
    is: 'Lög um samvinnufélög nr. 22/1991',
    jp: '労働者協同組合法、消費生活協同組合法、中小企業等協同組合法、農業協同組合法（協同組合の種類ごとの個別法）',
    kr: '협동조합 기본법',
    lt: 'Lietuvos Respublikos kooperatinių bendrovių (kooperatyvų) įstatymas',
    lv: 'Kooperatīvo sabiedrību likums',
    no: 'Lov om samvirkeforetak (samvirkelova)',
    pe: 'Texto Único Ordenado de la Ley General de Cooperativas',
    pl: 'Ustawa z dnia 16 września 1982 r. — Prawo spółdzielcze',
    ro: 'Legea nr. 1/2005 privind organizarea și funcționarea cooperației',
    ru: 'Федеральный закон «О производственных кооперативах» № 41-ФЗ; Закон РФ «О потребительской кооперации (потребительских обществах, их союзах) в Российской Федерации»',
    sa: 'نظام الجمعيات التعاونية',
    se: 'Lag (2018:672) om ekonomiska föreningar',
    si: 'Zakon o zadrugah (ZZad)',
    sk: 'Obchodný zákonník (zákon č. 513/1991 Zb.), druhá časť, druhá hlava — Družstvo',
    th: 'พระราชบัญญัติสหกรณ์ พ.ศ. 2542',
    tn: 'القانون عدد 4 لسنة 1967 المؤرخ في 19 جانفي 1967 المتعلق بالقانون الأساسي العام للتعاضد',
    uy: 'Ley N.º 18.407 de Cooperativas',
    vn: 'Luật Hợp tác xã số 17/2023/QH15',
  };
  /** Nom officiel pour la juridiction id, langue l ; repli : nom du pack. */
  function lawName(id, l, fallback) {
    var e = N[String(id || '').toLowerCase()];
    if (!e) return fallback || '';
    if (typeof e === 'string') return e;
    return e[String(l || '').split('-')[0]] || e[Object.keys(e)[0]];
  }
  global.MutuaLawNames = { names: N, lawName: lawName };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.MutuaLawNames;
})(typeof window !== 'undefined' ? window : globalThis);

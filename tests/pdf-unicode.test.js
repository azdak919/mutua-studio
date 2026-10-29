'use strict';
// PDF direct avec polices Noto embarquées : arabe/hébreu (RTL), CJK, cyrillique, latin étendu.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { jsPDF } = require('../web/assets/vendor/jspdf.umd.min.js');
const A = require('../web/assets/governance/governance-document-assembler.js');

const FONTS = path.join(__dirname, '..', 'web', 'assets', 'fonts', 'noto');
const read = (n) => new Uint8Array(fs.readFileSync(path.join(FONTS, n)));
const docOf = (lang, title, meta) => ({ lang, title, blocks: [{ type: 'docHeader', series: 'Mutua', title, subtitle: 'Test', meta }] });

const CASES = [
  ['ar', 'تعاونية الأحساء — Al-Ahsa', [['المقر', 'الأحساء، المملكة العربية السعودية'], ['Date', '29 octobre 2026']], 'arabic'],
  ['he', 'קואופרטיב חיפה', [['מקום', 'חיפה']], 'hebrew'],
  ['ja', '札幌在宅ケア協同組合', [['所在地', '札幌市 北海道']], 'jp'],
  ['ko', '전주 자전거 협동조합', [['소재지', '전주시']], 'kr'],
  ['zh', '杭州消费合作社', [['住所', '杭州市']], 'sc'],
  ['ru', 'Кооператив «Казань»', [['Адрес', 'Казань, Россия']], 'latin'],
  ['vi', 'Hợp tác xã Đà Nẵng', [['Địa chỉ', 'Đà Nẵng']], 'latin'],
  ['pl', 'Spółdzielnia Łódź', [['Siedziba', 'Łódź']], 'latin'],
];

for (const [lang, title, meta, key] of CASES) {
  test('PDF direct Noto : ' + lang, async () => {
    const doc = docOf(lang, title, meta);
    assert.strictEqual(A.renderPdf(doc, { jsPDF }), null, 'Helvetica seule ne suffit pas');
    const fonts = await A.loadPdfFonts(doc, { read });
    assert.ok(fonts && fonts.need[key], 'police ' + key + ' choisie');
    const pdf = A.renderPdf(doc, { jsPDF }, fonts);
    assert.ok(pdf, 'PDF produit');
    assert.ok(pdf.getNumberOfPages() >= 1);
  });
}

const { pathToFileURL } = require('url');
const HB = pathToFileURL(path.join(__dirname, '..', 'web', 'assets', 'vendor', 'harfbuzzjs', 'index.mjs')).href;

test('devanagari : mise en forme HarfBuzz, contours dessinés et texte Unicode extractible', async () => {
  const title = 'महाराष्ट्र सहकारी संस्था';
  const doc = docOf('hi', title, [['पता', 'पुणे, महाराष्ट्र।'], ['Date', '29 octobre 2026']]);
  const fonts = await A.loadPdfFonts(doc, { read, harfbuzzUrl: HB });
  assert.ok(fonts && fonts.need.devanagari && fonts.shapers.devanagari, 'police devanagari + HarfBuzz');
  const pdf = A.renderPdf(doc, { jsPDF }, fonts);
  assert.ok(pdf, 'PDF produit');
  const { execFileSync } = require('child_process');
  let txt = null;
  try {
    const f = path.join(require('os').tmpdir(), 'mutua-deva-' + process.pid + '.pdf');
    fs.writeFileSync(f, Buffer.from(pdf.output('arraybuffer')));
    if (process.env.MUTUA_DEVA_OUT) fs.copyFileSync(f, process.env.MUTUA_DEVA_OUT);
    txt = execFileSync('pdftotext', ['-enc', 'UTF-8', f, '-'], { encoding: 'utf8' });
    fs.unlinkSync(f);
  } catch (e) { /* pdftotext absent : vérification d’extraction ignorée */ }
  if (txt !== null) assert.ok(txt.includes('महाराष्ट्र'), 'texte extractible : ' + txt.slice(0, 120));
});

test('écriture sans police embarquée (thaï) : retour à l’impression', async () => {
  const doc = docOf('th', 'สหกรณ์เชียงใหม่', [['ที่อยู่', 'เชียงใหม่']]);
  assert.strictEqual(await A.loadPdfFonts(doc, { read }), null);
});

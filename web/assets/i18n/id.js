/** SPDX-License-Identifier: AGPL-3.0-only */
/** Mutua — dictionnaire intégré (id), noyau de l’interface. Clés : libellés anglais du gabarit.
 * Rédigé à la main, sans traduction automatique. Libellé absent → anglais, libellé par libellé. */
(function () {
  'use strict';
  var I = window.MutuaI18n = window.MutuaI18n || {};
  var R = window.MutuaI18nRules = window.MutuaI18nRules || {};
  var D = I.id = {
    "Start a co-operative": "Dirikan koperasi",
    "Loading the legal module…": "Memuat modul hukum…",
    "Where and what form?": "Di mana dan dalam bentuk apa?",
    "Your project and its purpose": "Proyek Anda dan tujuannya",
    "Members and shares": "Anggota dan simpanan",
    "Board and protections": "Pengurus dan perlindungan",
    "Check and download": "Periksa dan unduh",
    "Registered office (city) *": "Kedudukan (kota) *",
    "Region *": "Provinsi *",
    "Document language": "Bahasa dokumen",
    "Main language of the document": "Bahasa utama dokumen",
    "Second language (optional)": "Bahasa kedua (opsional)",
    "Add an English version (annex)": "Tambahkan versi bahasa Inggris (lampiran)",
    "Add a French version (annex)": "Tambahkan versi bahasa Prancis (lampiran)",
    "Co-operative type": "Jenis koperasi",
    "Your project": "Proyek Anda",
    "Co-op name *": "Nama koperasi *",
    "Purpose of the co-operative": "Tujuan koperasi",
    "Who are the members?": "Siapa anggotanya?",
    "Member composition": "Susunan anggota",
    "Shares and fiscal year": "Simpanan dan tahun buku",
    "Fiscal year end": "Akhir tahun buku",
    "Board of directors": "Pengurus",
    "Board size": "Jumlah pengurus",
    "Members’ meeting": "Rapat anggota",
    "Term length": "Masa jabatan",
    "Your answers": "Jawaban Anda",
    "Your document": "Dokumen Anda",
    "Download PDF": "Unduh PDF",
    "Download ODT": "Unduh ODT",
    "Other formats": "Format lain",
    "Document preview": "Pratinjau dokumen",
    "Close": "Tutup",
    "Edit": "Ubah",
    "Back": "Kembali",
    "Continue": "Lanjut",
    "Home": "Beranda",
    "Language": "Bahasa",
    "Dark mode": "Mode gelap",
    "Light mode": "Mode terang",
    "Worker co-operative": "Koperasi pekerja",
    "Consumer / user co-operative": "Koperasi konsumen / pengguna",
    "Multi-stakeholder co-operative": "Koperasi multipihak",
    "Producer co-operative": "Koperasi produsen",
    "Housing co-operative": "Koperasi perumahan",
    "Other co-operative form": "Bentuk koperasi lain",
    "Project summary": "Ringkasan proyek",
    "Start a co-operative | Mutua": "Dirikan koperasi | Mutua",
    "Continue →": "Lanjut →",
    "← Back": "← Kembali",
    "← Home": "← Beranda"
  };
  var STEP = "Langkah {a} dari {b}";
  R.id = [
    [/^Step (\d+) of (\d+)(?: — (.+))?$/, function (_, a, b, t) { return STEP.replace('{a}', a).replace('{b}', b) + (t ? ' — ' + (D[t] || t) : ''); }],
    [/^Change: (.+)$/, function (_, x) { return D.Edit + ': ' + (D[x] || x); }],
  ];
  Object.assign(D, {
    "Place": "Tempat",
    "Change": "Ubah",
    "Which legal form matches your project?": "Bentuk hukum apa yang cocok untuk proyek Anda?",
    "Members work in the co-operative.": "Anggota bekerja di koperasi.",
    "Members use the co-operative's goods or services.": "Anggota memakai barang atau jasa koperasi.",
    "Several member classes share governance.": "Beberapa golongan anggota berbagi pengelolaan.",
    "Members are independent producers using shared services.": "Anggota adalah produsen mandiri yang memakai layanan bersama.",
    "Local statute may define additional forms.": "Hukum setempat dapat mengatur bentuk lain.",
    "Skip to the active question": "Lompat ke pertanyaan saat ini"
  });
  R.id.push([/^View the (\d+) steps$/, function (_, n) { return "Lihat {n} langkah".replace('{n}', n); }]);
  /** Questionnaire d'orientation (même structure que MutuaOrientation.text.en). */
  (window.MutuaOrientationI18n = window.MutuaOrientationI18n || {}).id = {"questions": {"members": {"label": "Siapa anggota koperasi nanti?", "options": {"workers": "Orang yang bekerja di dalamnya", "users": "Orang yang membeli atau memakai barang atau jasanya untuk diri sendiri", "producers": "Produsen, perajin, atau usaha yang menggabungkan kegiatannya", "mixed": "Beberapa kelompok ini sekaligus"}}, "work": {"label": "Apakah anggota akan bekerja di koperasi?", "options": {"most": "Ya, itu akan menjadi pekerjaan utama mereka", "some": "Hanya sebagian", "no": "Tidak"}}, "purpose": {"label": "Apa tujuan utama proyek ini?", "options": {"jobs": "Menciptakan atau mempertahankan pekerjaan yang layak", "access": "Memberi akses ke barang atau jasa dengan harga adil", "market": "Membeli, mengolah, atau menjual bersama untuk usaha kami", "community": "Memenuhi kebutuhan masyarakat"}}, "groups": {"label": "Berapa kelompok dengan kepentingan berbeda yang ikut mengambil keputusan?", "options": {"one": "Hanya satu kelompok", "several": "Dua atau lebih (misalnya pekerja dan pengguna)"}}, "surplus": {"label": "Jika tahun ditutup dengan sisa hasil usaha, bagaimana terutama dibagi?", "options": {"work": "Menurut kerja yang diberikan setiap anggota", "purchases": "Menurut pembelian setiap anggota", "volume": "Menurut jumlah yang diserahkan atau dijual setiap anggota", "mission": "Sebagian besar diinvestasikan kembali untuk misi"}}, "capital": {"label": "Siapa terutama menyediakan modal awal?", "options": {"workers": "Para pekerja", "users": "Para pengguna", "businesses": "Usaha anggota", "mixed": "Beberapa sumber, termasuk mitra"}}, "supporters": {"label": "Apakah mitra (pemerintah daerah, organisasi, investor sosial) ingin menjadi anggota?", "options": {"yes": "Ya", "no": "Tidak"}}, "existing": {"label": "Apakah para pekerja terutama ingin bersama-sama membeli saham perusahaan tempat mereka bekerja?", "options": {"yes": "Ya", "no": "Tidak"}}}, "ui": {"alternative": "Pilihan lain", "choose": "Pilih jenis ini", "hubGo": "Susun anggaran dasar dengan jenis ini", "hubTitle": "Jenis koperasi apa?", "incomplete": "Mohon jawab semua pertanyaan.", "intro": "Jawab beberapa pertanyaan sederhana. Jenisnya selalu bisa diubah nanti.", "recommended": "Jenis yang disarankan", "restart": "Mulai lagi", "submit": "Lihat saran", "title": "Saya tidak tahu jenis mana yang dipilih"}, "why": {"worker": "Jawaban Anda menempatkan kerja anggota di pusat: merekalah yang memutuskan dan membagi sisa hasil usaha menurut kerja yang diberikan. Bentuk “{type}” dirancang untuk itu.", "consumer": "Anggota Anda terutama orang yang memakai barang atau jasa, dan sisa hasil usaha kembali kepada mereka menurut pembelian. Bentuk “{type}” cocok untuk model ini.", "multi_stakeholder": "Beberapa kelompok dengan kepentingan berbeda berbagi proyek dan keputusan. Bentuk “{type}” menyatukan mereka dalam satu koperasi.", "producer": "Anggota Anda adalah produsen atau usaha yang menggabungkan kegiatan, dan sisa hasil usaha mengikuti jumlah masing-masing. Bentuk “{type}” memenuhi kebutuhan ini.", "worker_shareholder": "Para pekerja ingin bersama-sama memiliki saham di perusahaan tempat mereka bekerja. Bentuk “{type}” dibuat untuk itu."}};
})();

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
})();

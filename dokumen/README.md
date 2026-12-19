# StudyTrack — Progres Tugas Besar RPL (SSD30)

Repositori ini berisi **dokumen progres pengerjaan** Tugas Besar Rekayasa Perangkat Lunak SSD30,
disusun bertahap mengikuti bagian **Tahapan Pengerjaan Proyek** pada spesifikasi tugas (Tahap 1–8).

Kode program dan dokumen berada di **satu repositori** — kode di akar repo (`index.html`, `assets/`,
`sw.js`), dokumen di folder `dokumen/` — supaya cukup satu tautan untuk semuanya.
Keterangan lengkap isi kode ada di [README utama](../README.md).

| | |
|---|---|
| **Judul proyek** | StudyTrack — Aplikasi Analisis Kebiasaan Belajar Mahasiswa dengan K-Means Clustering |
| **Mata kuliah** | Rekayasa Perangkat Lunak (SSD30) |
| **Program studi** | Data Sains |
| **Fakultas** | Sains dan Teknologi |
| **Institusi** | UIN K.H. Abdurrahman Wahid Pekalongan |
| **Komponen Data Sains** | Clustering (K-Means) + regresi linear sederhana |
| **Aplikasi (live)** | <https://studys.ghothys.my.id/> · cermin: <https://whitefoxrakka-cloud.github.io/studytrack-ssd30/> |
| **Repositori kode** | <https://github.com/whitefoxrakka-cloud/studytrack-ssd30> |

---

## Keluaran Tahap 1–4

| No | Keluaran | Berkas |
|:--:|----------|--------|
| 1 | Laporan akhir Bab I–VI format Word | [study-track-laporan-akhir.docx](laporan/study-track-laporan-akhir.docx) |
| 2 | Laporan akhir Bab I–VI format PDF (84 halaman) | [study-track-laporan-akhir.pdf](laporan/study-track-laporan-akhir.pdf) |
| 3 | Dokumen perancangan UML (Tahap 3) | [tahap-3-perancangan-uml.md](laporan/tahap-3-perancangan-uml.md) |
| 4 | Dokumen arsitektur, basis data, antarmuka (Tahap 4) | [tahap-4-arsitektur-basis-data.md](laporan/tahap-4-arsitektur-basis-data.md) |
| 5 | Presentasi Tahap 1–4 (22 slide) | [study-track-tahap-1-4.pptx](presentasi/study-track-tahap-1-4.pptx) |
| 6 | Logbook mingguan per anggota | [logbook/](logbook/README.md) |
| 7 | Dokumentasi pengujian + skrip yang dapat dijalankan ulang | [pengujian/](pengujian/README.md) |

Laporan Bab I–VI memakai **10 rujukan** bergaya APA edisi ke-7 (format Mendeley),
dengan sitasi dalam teks di Bab I–IV dan Daftar Pustaka berindentasi menggantung di
halaman terakhir. Rincian tiap rujukan dan letak pemakaiannya ada di
[`laporan/daftar-pustaka.md`](laporan/daftar-pustaka.md).

---

## Status pengerjaan

| Tahap | Nama tahap | Keluaran | Status | Dokumen |
|:-----:|-----------|----------|:------:|---------|
| 1 | Identifikasi Masalah | Deskripsi masalah dan gambaran solusi | **Selesai** | [Buka](laporan/tahap-1-identifikasi-masalah.md) |
| 2 | Analisis Kebutuhan Sistem | Dokumen analisis kebutuhan | **Selesai** | [Buka](laporan/tahap-2-analisis-kebutuhan.md) |
| 3 | Perancangan Sistem (UML) | Use Case, Activity, Sequence, Class Diagram | **Selesai** | [Buka](laporan/tahap-3-perancangan-uml.md) |
| 4 | Perancangan Sistem & Basis Data | Arsitektur, ERD, rancangan antarmuka | **Selesai** | [Buka](laporan/tahap-4-arsitektur-basis-data.md) |
| 5 | Implementasi Aplikasi | Aplikasi berjalan + source code | **Selesai** | [Repo kode](https://github.com/whitefoxrakka-cloud/studytrack-ssd30) |
| 6 | Pengujian Perangkat Lunak | Dokumen pengujian | **Selesai** | [Bab V](laporan/study-track-laporan-akhir.pdf) |
| 7 | User Acceptance Testing | Dokumen hasil UAT | **Selesai** | [Bab V §5.6](laporan/study-track-laporan-akhir.pdf) |
| 8 | Evaluasi dan Penyelesaian | Aplikasi final | **Selesai** | [Bab VI](laporan/study-track-laporan-akhir.pdf) |

> ¹ Hasil UAT sudah direkap dari kuesioner Google Form yang diisi delapan responden
> StudyTrack (bagian dari 65 responden lintas delapan aplikasi). Skor rata-rata 2,91 dari 5
> (58,25%, kategori cukup). Jumlah responden di bawah target sepuluh orang dan dicatat
> sebagai keterbatasan pada Subbab 6.2.
>
> Catatan Tahap 5: versi web sudah berjalan penuh dan mencakup seluruh 11 kebutuhan
> fungsional. Backend Flask + SQLite + scikit-learn belum dipasang — rancangan basis datanya
> sudah diuji, tetapi penyimpanan yang berjalan masih localStorage.

---

## Isi repositori

```
dokumen/
├─ README.md                                  halaman ini — indeks & status
├─ data-kaggle.md                             peta kolom & hasil konversi tiga dataset Kaggle
├─ panduan-survei-asli.md                     cara mengumpulkan dan memasukkan data survei asli
├─ laporan/
│  ├─ tahap-1-identifikasi-masalah.md         latar belakang, masalah, solusi, pengguna, manfaat
│  ├─ tahap-2-analisis-kebutuhan.md           aktor, 11 FR, 17 NFR, proses bisnis, data, prioritas
│  ├─ tahap-3-perancangan-uml.md              1 use case, 5 activity, 5 sequence, 1 class diagram
│  ├─ tahap-4-arsitektur-basis-data.md        arsitektur, ERD + DDL, antarmuka, teknologi, integrasi
│  ├─ study-track-laporan-akhir.docx          laporan lengkap Bab I–VI (Word)
│  ├─ study-track-laporan-akhir.pdf           laporan lengkap Bab I–VI (PDF, 84 hlm)
│  ├─ daftar-pustaka.md                       10 rujukan APA 7 + peta sitasi
│  └─ img/                                    10 tangkapan layar aplikasi
├─ presentasi/
│  ├─ study-track-tahap-1-4.pptx              presentasi Tahap 1–4
│  ├─ naskah-presentasi.html                  naskah demo langsung (tampil di peramban)
│  └─ panduan-presentasi.html                 panduan tanya-jawab penguji
├─ pengujian/
│  ├─ README.md                              cara menjalankan dan daftar kasus uji
│  ├─ uji_ds.mjs                             5 uji integrasi + 6 uji komponen Data Sains
│  ├─ uji_bb.mjs                             14 uji kotak hitam lewat DevTools Protocol
│  ├─ hasil-ds.json                          keluaran uji integrasi dan Data Sains
│  └─ hasil-bb.json                          keluaran uji kotak hitam
├─ logbook/
│  ├─ README.md                               aturan pencatatan & matriks kontribusi
│  ├─ minggu-00.md                            persiapan: kelompok & tema
│  ├─ minggu-01.md                            Tahap 1–2 + versi web awal
│  └─ minggu-02.md                            Tahap 3–4 + laporan + PPT
└─ lampiran/
   └─ dataset.md                              skema dataset, statistik, cara mengganti dengan data asli
```

---

## Ringkasan Tahap 1

**Masalah:** mahasiswa tidak punya alat ukur objektif untuk menilai kebiasaan belajarnya. Penilaian
hanya berdasarkan ingatan dan berhenti pada label "rajin/malas", sehingga saran perbaikan tidak
terarah. Diidentifikasi lima masalah turunan (P-01 … P-05).

**Solusi:** aplikasi yang mengubah catatan sesi belajar menjadi **enam variabel terukur**, lalu
mengelompokkannya dengan **K-Means** sehingga setiap mahasiswa tahu posisinya dan variabel mana yang
paling menahan.

**Pengguna:** mahasiswa (utama), dosen pembimbing akademik, dan pengelola data survei.

→ [Baca selengkapnya](laporan/tahap-1-identifikasi-masalah.md)

---

## Ringkasan Tahap 2

| Komponen | Jumlah | Keterangan |
|----------|:------:|-----------|
| Aktor | 3 | Mahasiswa, Pembimbing Akademik, Pengelola Data |
| Kebutuhan fungsional | 11 | FR-01 … FR-11, semuanya sudah terimplementasi |
| Kebutuhan nonfungsional | 17 | NFR-01 … NFR-17, semuanya bertolok ukur terukur |
| Alur proses bisnis | 4 | Alur utama, pengelolaan dataset, siklus sesi, alur Data Sains |
| Prioritas Must (MVP) | 7 | FR-01, 02, 03, 04, 05, 06, 07 |

**Angka terukur yang sudah diverifikasi:**

- Analisis K-Means 90 responden: **10,15 ms** (target ≤ 100 ms)
- Ukuran muat awal: **148 KB** tanpa kompresi (target ≤ 200 KB)
- Basis kode: **3.061 baris** (target ≤ 5.000 baris)
- Kualitas cluster: silhouette **0,355** (ambang > 0,25), SSE 162, stabil dalam 5 iterasi

→ [Baca selengkapnya](laporan/tahap-2-analisis-kebutuhan.md)

---

## Ringkasan Tahap 3

| Komponen | Jumlah | Keterangan |
|----------|:------:|-----------|
| Use Case Diagram | 1 | 3 aktor, 15 use case, 6 relasi include/extend |
| Activity Diagram | 5 | Satu per anggota, sesuai FR yang dipegang |
| Sequence Diagram | 5 | Satu per anggota, dengan peserta yang sama |
| Class Diagram | 1 | 10 kelas, semuanya dipetakan ke berkas kode nyata |

Setiap diagram disertai penjelasan yang menyebut **alasan keputusan**, bukan hanya urutan langkah —
misalnya mengapa validasi diletakkan sebelum penyimpanan, mengapa standardisasi memakai statistik
dataset dan bukan statistik pengguna.

→ [Baca selengkapnya](laporan/tahap-3-perancangan-uml.md)

---

## Ringkasan Tahap 4

| Komponen | Hasil |
|----------|-------|
| Arsitektur | Berlapis empat tingkat: presentasi, logika aplikasi, Data Sains, data |
| Tabel basis data | 8 tabel + 1 view (`v_rekap_pekan`) |
| Relasi | 8 relasi, aturan hapus diputuskan per relasi (`CASCADE`, `SET NULL`, `RESTRICT`) |
| Normalisasi | 3NF, dengan satu denormalisasi yang disadari pada `profil_cluster` |
| Rancangan antarmuka | 8 layar, 3 titik henti, dua tema dari satu set token |
| Integrasi Data Sains | Dua mode (peramban dan server) dengan kontrak JSON yang sama |

**Skema basis data sudah diuji, bukan hanya digambar.** DDL dijalankan pada SQLite dan diuji lima
kasus: `CHECK` menolak durasi 9999 menit dan tidur 30 jam; `RESTRICT` menolak penghapusan dataset yang
sudah dipakai analisis; `CASCADE` menghapus sesi saat pengguna dihapus; `SET NULL` mempertahankan baris
analisis dengan `pengguna_id` menjadi `NULL`; dan `v_rekap_pekan` mengembalikan angka yang benar.

→ [Baca selengkapnya](laporan/tahap-4-arsitektur-basis-data.md)

---

## Logbook

Pekerjaan dicatat **per pekan**, bukan per anggota, agar terlihat bagaimana pekerjaan bergerak dari
pekan ke pekan. Setiap berkas memuat rekap per anggota, rincian harian, keluaran, kendala, dan rencana
pekan berikutnya.

| Pekan | Rentang | Fokus |
|:-----:|---------|-------|
| 0 | 9–15 November 2026 | Pembentukan kelompok dan pengajuan tema |
| 1 | 16–22 November 2026 | Tahap 1–2, mesin K-Means, versi web awal |
| 2 | 23–29 November 2026 | Tahap 3–4, laporan Bab I–IV, presentasi |

→ [Buka logbook](logbook/README.md)

---

## Anggota kelompok

| Anggota | Nama | NIM | Tanggung jawab (FR) | Diagram |
|:-------:|------|-----|---------------------|---------|
| 1 | Yuniar Zahra Wiyani | 60124004 | FR-01, FR-02 — pencatatan & pengelolaan sesi | 1 Activity + 1 Sequence |
| 2 | Aninda Rizqi Amelia | 60124009 | FR-03, FR-08 — dasbor & laporan | 1 Activity + 1 Sequence |
| 3 | Maheswari Pasa Putri Syamsudar | 60124010 | FR-04, FR-05 — mesin K-Means & visualisasi hasil | 1 Activity + 1 Sequence |
| 4 | Hasan | 60124013 | FR-06, FR-07 — penempatan posisi & pengelolaan dataset | 1 Activity + 1 Sequence |
| 5 | Sifa Sabrina | 60124023 | FR-09, FR-10, FR-11 — pengaturan, panduan awal, saran | 1 Activity + 1 Sequence |

Use Case Diagram dan Class Diagram dikerjakan kolaboratif oleh seluruh anggota (Tahap 3).

**Ketentuan yang sudah dipenuhi pembagian ini:**

- Setiap anggota memegang minimal satu FR (spesifikasi bagian 8).
- Setiap anggota bertanggung jawab atas minimal satu Activity Diagram dan satu Sequence Diagram.
- Pembagian mengikuti batas modul, bukan batas penulisan laporan, sehingga kontribusi kode dapat
  ditelusuri lewat riwayat commit repositori kode.

---

## Cara membaca dokumen

- Setiap laporan tahap diawali **identitas tahap** dan **keluaran yang diminta** sesuai spesifikasi,
  sehingga mudah dicocokkan dengan ketentuan dosen.
- Bagian akhir setiap laporan memuat **daftar periksa keluaran** — semua butir yang diminta
  spesifikasi ditandai selesai.
- Diagram alur ditulis dengan **Mermaid** sehingga langsung tampil saat dibuka di GitHub.
- Setiap kebutuhan fungsional memiliki **kriteria penerimaan**, bukan hanya deskripsi, agar dapat
  diuji pada Tahap 6.
- Angka yang diklaim selalu disertai **cara memperolehnya** (diukur, dihitung, atau diuji), bukan
  perkiraan.

---

## Catatan kejujuran data

Dataset yang dipakai saat ini **sintetis** (90 responden yang dibangkitkan dari tiga arketipe +
derau normal). Data ini dipakai agar seluruh alur sistem dapat diuji dan didemokan sebelum survei
lapangan terkumpul. Seluruh angka pada laporan akan diperbarui setelah data survei asli masuk;
struktur variabel dan metode analisis tidak berubah. Rincian ada di
[`lampiran/dataset.md`](lampiran/dataset.md).

---

## Riwayat dokumen

| Tanggal | Versi | Perubahan |
|---------|-------|-----------|
| 21 November 2026 | v1.0 | Laporan Tahap 1 dan Tahap 2 disusun; lampiran dataset ditambahkan |
| 21 November 2026 | v1.1 | Identitas kelompok dan pembagian tugas per FR diisi |
| 27 November 2026 | v1.2 | Laporan Tahap 3 dan Tahap 4, laporan Bab I–IV (DOCX/PDF), PPT, dan logbook ditambahkan |
| 1 Desember 2026 | v1.3 | Laporan final: 10 rujukan APA 7 + sitasi dalam teks, peta sitasi, alamat aplikasi pindah ke studys.ghothys.my.id |
| 1 Desember 2026 | v1.4 | Bab V (pengujian) dan Bab VI (penutup) ditambahkan; laporan menjadi Bab I–VI, 82 halaman; 33 kasus uji dijalankan dan didokumentasikan |
| 4 Desember 2026 | v1.5 | Bab IV diparafrasa seluruhnya; angka baris CSS dan app.js disegarkan (767 dan 1.217 baris); laporan menjadi 83 halaman |
| 19 Desember 2026 | v1.6 | Subbab 5.6 (UAT) diisi hasil Google Form delapan responden: Tabel 5.8 dan 5.9 baru, Tabel 5.10–5.11 dinomori ulang, temuan E-08–E-10 ditambahkan; keterbatasan jumlah responden dicatat di 6.2; prompt Canva AI dihapus, naskah dan panduan presentasi ditambahkan; laporan menjadi 84 halaman |

# Prompt Canva AI — Presentasi StudyTrack (Tahap 1–4)

Berkas ini berisi tiga bagian. **Bagian A** ditempel ke kotak prompt Canva AI
(Magic Design / Canva Docs → Presentasi). **Bagian B** dipakai kalau Canva
memotong prompt atau hasilnya melenceng: tempel per slide. **Bagian C** adalah
daftar larangan; sertakan di akhir prompt.

Angka di dalamnya sudah disamakan dengan laporan Bab I–IV dan hasil uji aplikasi.
Jangan diganti dengan kira-kira.

---

## Bagian A — prompt utama (tempel apa adanya)

```
Buat presentasi 22 slide bahasa Indonesia untuk sidang Tugas Besar Rekayasa
Perangkat Lunak, Program Studi Data Sains, UIN K.H. Abdurrahman Wahid Pekalongan.
Judul: StudyTrack — Aplikasi Analisis Kebiasaan Belajar Mahasiswa dengan K-Means.

Ini presentasi teknis untuk dua dosen penguji, bukan presentasi produk untuk
investor. Nada: tenang, langsung, tanpa basa-basi. Setiap slide punya satu
gagasan, satu angka pendukung, dan maksimal 28 kata di badan slide.

Gaya visual: gelap, seperti terminal dan papan instrumen, bukan seperti brosur.
Latar biru-hitam #0A0E1A. Aksen tunggal biru-cyan #22D3EE untuk penanda, dan
merah-muda #FF2D95 hanya untuk menyorot satu hal per slide. Teks putih tulang
#E8EDF7, teks sekunder #8C99B3. Tipografi: judul memakai huruf sans-serif
geometris tebal dengan spasi huruf agak renggang dan huruf kapital semua;
badan memakai sans-serif biasa; angka besar memakai huruf monospace. Grid rapi
rata kiri, margin lebar, banyak ruang kosong. Tanpa gradien pelangi, tanpa
bayangan berlebih, tanpa bentuk dekoratif acak. Grafik dan diagram memakai
garis tipis 1 px dengan warna aksen yang sama.

Susunan slide:
1. Sampul: judul, subjudul, nama lima anggota dan NIM, kampus, tahun 2026.
2. Masalah: mahasiswa menilai kebiasaan belajarnya dari ingatan, bukan dari angka.
3. Lima masalah turunan P-01 sampai P-05 dalam satu tabel ringkas.
4. Rumusan masalah dan tujuan, empat butir.
5. Solusi: catat sesi, enam variabel, K-Means, posisi pengguna, saran terukur.
6. Tiga aktor: mahasiswa, dosen pembimbing akademik, pengelola data.
7. Kebutuhan fungsional: 11 FR, sorot empat yang paling penting.
8. Kebutuhan nonfungsional: 17 NFR, tampilkan enam tolok ukur berupa angka.
9. Proses bisnis: satu diagram alur dari mencatat sampai menerima saran.
10. Use case diagram: 3 aktor, 15 use case, 6 relasi include dan extend.
11. Activity diagram: satu contoh, alur mencatat sesi belajar.
12. Sequence diagram: satu contoh, alur analisis dan penempatan posisi.
13. Class diagram: 10 kelas, sorot tiga kelas inti.
14. Arsitektur empat lapis: presentasi, logika aplikasi, Data Sains, data.
15. ERD: 8 tabel, jelaskan pemisahan data pribadi dan data acuan.
16. Perancangan antarmuka: delapan layar, tampilkan tiga tangkapan layar.
17. Teknologi: HTML, CSS, JavaScript tanpa kerangka, Node untuk pengujian.
18. Alur Data Sains: standardisasi z-score, k-means++, iterasi, silhouette.
19. Hasil: k=3, silhouette 0,355, SSE 162, stabil dalam 5 iterasi.
20. Pengujian: 8 dari 8 kasus uji lulus, 3.187 baris kode, 153 KB muatan awal.
21. Keterbatasan dan rencana lanjut: basis data relasional sudah dirancang,
    belum dipasang; survei asli belum terkumpul.
22. Penutup: tautan aplikasi dan repositori, terima kasih.

Untuk slide 2, 5, 14, 18, 19, dan 21 pakai tata letak asimetris: teks di kiri
sepertiga, angka atau diagram besar di kanan. Slide lain boleh simetris.
Sisipkan nomor halaman kecil di pojok kanan bawah dan label tahap di pojok kiri
atas (Tahap 1 sampai Tahap 4 sesuai bab).
```

---

## Bagian B — kerangka per slide (kalau hasil Bagian A melenceng)

Tempel satu blok per slide, atau pakai sebagai isi Canva Docs lalu
"Ubah menjadi presentasi".

| # | Judul slide | Isi | Catatan visual |
|---|---|---|---|
| 1 | StudyTrack | Aplikasi Analisis Kebiasaan Belajar Mahasiswa dengan K-Means | sampul gelap, judul besar, nama anggota di kaki |
| 2 | Yang diukur bukan hasil, tapi proses | Nilai dan kehadiran menggambarkan hasil. Yang masih bisa diubah adalah prosesnya | teks kiri, satu angka besar di kanan |
| 3 | Lima masalah turunan | P-01 tanpa pencatatan · P-02 berhenti pada label · P-03 saran tidak terukur · P-04 data prodi hanya hasil · P-05 tidak ada pembanding | tabel lima baris, tanpa ikon |
| 4 | Rumusan dan tujuan | Empat butir: mengukur, mengelompokkan, menempatkan, menyarankan | daftar bernomor, rata kiri |
| 5 | Solusi | Catat sesi 20 detik, enam variabel, K-Means k=3, posisi di antara responden, saran per variabel | diagram alur lima kotak |
| 6 | Tiga aktor | Mahasiswa (penuh) · Dosen PA (baca laporan) · Pengelola data (dataset acuan) | tiga kolom, garis pemisah tipis |
| 7 | Kebutuhan fungsional | 11 FR dengan kriteria penerimaan yang dapat diuji | sorot FR-05 visualisasi, FR-06 penempatan, FR-07 dataset |
| 8 | Kebutuhan nonfungsional | 17 NFR terukur: analisis di bawah 100 ms, muatan awal di bawah 200 KB, dsb. | enam angka besar, monospace |
| 9 | Proses bisnis | Mencatat → meringkas → mengelompokkan → menempatkan → menyarankan | satu alur mendatar |
| 10 | Use case | 3 aktor, 15 use case, 6 include/extend | diagram use case |
| 11 | Activity: mencatat sesi | Mulai → isi form → validasi → simpan → ringkas ulang | diagram aktivitas |
| 12 | Sequence: analisis | Pengguna → tampilan → modul K-Means → hasil → posisi | diagram sequence |
| 13 | Class diagram | 10 kelas; inti: Sesi, Responden, Analisis | diagram kelas, tiga kelas disorot |
| 14 | Arsitektur empat lapis | Presentasi · Logika aplikasi · Data Sains · Data | diagram lapis, label di kiri |
| 15 | Basis data | 8 tabel; data pribadi dan data acuan sengaja dipisah | ERD, garis relasi tipis |
| 16 | Antarmuka | Delapan layar; satu halaman, lima tab | tiga tangkapan layar bersebelahan |
| 17 | Teknologi | HTML, CSS, JavaScript tanpa kerangka; Node untuk uji; tanpa build step | daftar ringkas, tanpa deretan logo |
| 18 | Alur Data Sains | z-score → k-means++ (bibit 42) → iterasi → silhouette | diagram pipa mendatar |
| 19 | Hasil | k=3 · silhouette 0,355 · SSE 162 · 5 iterasi · cluster 30/28/32 | empat angka besar, satu grafik sebar |
| 20 | Pengujian | 8/8 kasus uji lulus · 3.187 baris kode · 153 KB muatan awal | angka monospace, tanpa centang besar |
| 21 | Keterbatasan | Basis data sudah dirancang, belum dipasang; dataset masih sintetis | dua kolom: sudah / belum |
| 22 | Penutup | studys.ghothys.my.id · github.com/whitefoxrakka-cloud/studytrack-ssd30 | satu baris tautan, tanpa ajakan berlebihan |

---

## Bagian C — larangan (sertakan di akhir prompt)

```
Jangan pakai emoji. Jangan pakai tanda seru. Jangan menulis "Di era digital yang
semakin berkembang", "solusi inovatif", "seamless", "revolutionary", "mari kita",
atau kalimat pembuka yang memuji topiknya sendiri. Jangan mengarang angka: pakai
hanya angka yang tertulis di atas. Jangan membuat daftar berisi tiga kata benda
yang tidak menjelaskan apa pun. Jangan menaruh lebih dari 28 kata di badan satu
slide. Jangan memakai foto stok orang tersenyum, ilustrasi 3D, atau ikon bergaya
kartun. Jangan memakai lebih dari dua warna aksen dalam satu slide. Jangan
menambahkan slide baru di luar 22 slide yang diminta.
```

---

## Catatan pemakaian

- Canva AI memotong prompt panjang. Kalau hasilnya hanya memuat sebagian slide,
  pakai **Bagian B** dan buat per bagian (misalnya 5 slide sekali jalan).
- Setelah jadi, ganti tangkapan layar di slide 16 dengan berkas asli di
  `laporan/img/` supaya tidak buram.
- Deck lama ada di `presentasi/study-track-tahap-1-4.pptx` (22 slide, tema neon
  gelap). Prompt ini menghasilkan tata letak baru dengan isi yang sama, jadi
  jangan pakai keduanya sekaligus di satu sesi sidang.

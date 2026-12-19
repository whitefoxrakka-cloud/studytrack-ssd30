# Mengganti Dataset Sintetis dengan Data Survei Asli

Panduan singkat untuk Kelompok 8 — StudyTrack (Tugas Besar RPL SSD30).

Aplikasi membawa 90 responden **sintetis** supaya bisa didemokan sebelum survei terkumpul.
Berkas ini menjelaskan apa yang harus dikumpulkan, dalam bentuk apa, dan bagaimana memasukkannya.

---

## 1. Kolom yang harus ada di berkas CSV

Sembilan kolom. Enam pertama wajib berisi angka; tiga sisanya pelengkap.

| Kolom | Isi | Satuan | Rentang wajar | Wajib? |
|---|---|---|---|---|
| `id` | Kode responden, mis. `R01` | — | — | Tidak (dibuat otomatis kalau kosong) |
| `prodi` | Program studi | — | — | Tidak (jadi "Tidak diketahui") |
| `angkatan` | Tahun masuk, mis. `2023` | tahun | 2018–2026 | Tidak (jadi 0) |
| `durasi` | Rata-rata lama belajar per hari | **jam/hari** | 0,2 – 8 | **Ya** |
| `frekuensi` | Berapa hari belajar dalam sepekan | **hari/minggu** | 1 – 7 | **Ya** |
| `tidur` | Rata-rata lama tidur per malam | **jam/hari** | 3,5 – 9,5 | **Ya** |
| `tugas` | Tugas/PR yang selesai dalam sepekan | **tugas/minggu** | 0 – 15 | **Ya** |
| `hp` | Lama main HP **saat belajar** | **jam/hari** | 0 – 8 | **Ya** |
| `mandiri` | Sesi belajar atas kemauan sendiri | **sesi/minggu** | 0 – 7 | **Ya** |

Nama kolom harus **persis** seperti di atas (huruf kecil, tanpa spasi). Nama lain seperti
`durasi_belajar` atau `Jam Belajar` akan ditolak.

Contoh berkas ada di [`data/template-survei.csv`](../data/template-survei.csv).

**Desimal pakai titik** (`3.5`), bukan koma. Ini penting — lihat bagian 5.

---

## 2. Pertanyaan untuk Google Form

Delapan pertanyaan, semuanya wajib. Urutannya sengaja begini supaya responden tidak
menghitung mundur dan bingung.

| No | Pertanyaan | Jenis jawaban | Masuk ke kolom |
|---|---|---|---|
| 1 | Program studi | Pilihan ganda | `prodi` |
| 2 | Angkatan | Pilihan ganda (2022–2025) | `angkatan` |
| 3 | Dalam sepekan terakhir, rata-rata berapa **jam per hari** kamu belajar di luar jam kuliah? | Jawaban singkat (angka) | `durasi` |
| 4 | Dalam sepekan terakhir, berapa **hari** kamu belajar? | Pilihan ganda 1–7 | `frekuensi` |
| 5 | Rata-rata berapa **jam** kamu tidur per malam? | Jawaban singkat (angka) | `tidur` |
| 6 | Berapa **tugas atau PR** yang selesai kamu kerjakan sepekan terakhir? | Jawaban singkat (angka) | `tugas` |
| 7 | Saat belajar, rata-rata berapa **jam** kamu tetap memegang HP? | Jawaban singkat (angka) | `hp` |
| 8 | Berapa kali sepekan kamu belajar **atas kemauan sendiri**, tanpa disuruh? | Pilihan ganda 0–7 | `mandiri` |

Tambahkan di deskripsi formulir:

> Data ini dipakai untuk tugas besar mata kuliah dan dianalisis secara agregat.
> Tidak ada nama, NIM, atau kontak yang diminta. Jawaban tidak bisa dilacak ke orangnya.

**Jangan** meminta nama atau NIM. Kalau butuh memastikan satu orang satu jawaban, pakai
pengaturan "Batasi 1 respons" di Google Form — bukan dengan mengumpulkan identitas.

---

## 3. Dari Google Form ke CSV

1. Buka spreadsheet jawaban (Form → **Responses** → ikon Sheets).
2. Ganti nama kolom supaya cocok: klik header, ubah jadi `durasi`, `frekuensi`, dan seterusnya.
   Kolom "Timestamp" boleh dihapus.
3. Tambahkan kolom `id` di paling kiri, isi `R01`, `R02`, … (atau biarkan kosong, aplikasi
   akan membuatnya sendiri).
4. **File → Download → Comma-separated values (.csv, current sheet).**
5. Buka berkasnya dengan Notepad sebentar. Kalau angka desimalnya bertuliskan `3,5`
   (koma), lihat bagian 5.

---

## 4. Memasukkan ke aplikasi

1. Buka StudyTrack → tab **Dataset**.
2. Tekan **Impor CSV**, pilih berkasnya.
3. Kalau berhasil, muncul notifikasi "N responden diimpor" dan tabel langsung berubah.
4. Buka tab **Analisis** → jalankan ulang. Semua grafik, profil cluster, dan angka
   silhouette ikut berubah.

Data lama **diganti seluruhnya**, bukan digabung. Kalau ingin menyimpan yang lama,
ekspor dulu lewat tombol **Ekspor CSV**.

Batas minimal 10 baris. Di bawah itu aplikasi menolak — 10 responden untuk 3 cluster
sudah terlalu sedikit untuk dianggap berarti.

---

## 5. Tiga kesalahan yang paling sering terjadi

**a. Desimal pakai koma.** Google Sheets ber-locale Indonesia menulis `3,5`. Kalau berkasnya
dipisah koma, angka itu terpotong jadi dua kolom dan seluruh baris bergeser. Aplikasi
sekarang menolaknya dengan pesan *"Baris 2 berisi 10 kolom, seharusnya 9"*.

Cara memperbaiki, pilih salah satu:
- Set spreadsheet ke **File → Settings → Locale: United States**, lalu unduh ulang; atau
- Ketik angkanya dengan titik sejak awal (`3.5`); atau
- Simpan sebagai CSV dengan pemisah titik koma (Excel: *Save as → CSV (semicolon delimited)*) —
  aplikasi mendeteksi pemisahnya sendiri dan membaca `3,5` sebagai 3,5.

**b. Kolom kurang atau salah nama.** Pesan *"Kolom durasi tidak ditemukan"* berarti header
tidak cocok. Periksa huruf besar/kecil dan spasi.

**c. Satuan tertukar.** `durasi` dalam **jam per hari**, bukan menit. Kalau responden
menjawab "120 menit", bagi 60 dulu. Ini kesalahan yang paling merusak karena hasilnya
tetap terlihat wajar — hanya clusternya jadi tidak masuk akal.

---

## 6. Setelah data asli masuk, ini yang berubah

- **Silhouette, SSE, jumlah anggota tiap cluster** — pasti berubah, dan biasanya silhouette
  **turun** (0,15–0,30). Data manusia lebih berantakan daripada data bangkitan. Itu wajar,
  bukan kegagalan; sebutkan apa adanya.
- **Bab IV dan V laporan** — semua angka hasil harus diperbarui, begitu juga tabel profil
  cluster dan tangkapan layar.
- **Naskah presentasi** — angka di bagian 3.4, langkah demo 6, dan Lampiran A harus diganti.
- **Kalimat "data sintetis"** di Bab 1.6 dan 6.2 dihapus, diganti jumlah responden asli
  dan cara pengumpulannya (formulir, tanggal sebar, jumlah masuk).

Jangan mencampur: dataset sintetis untuk demo, data asli untuk laporan. Kalau keduanya
dipakai, sebutkan mana yang dipakai di bagian mana.

---

## 7. Kalau ingin hasilnya bisa dipertanggungjawabkan

- Sebar ke responden di luar kelas sendiri, minimal 30 orang. Semakin banyak semakin stabil.
- Catat tanggal penyebaran dan jumlah yang masuk — ini yang ditanya saat sidang.
- Simpan berkas CSV aslinya (`data/survei-asli.csv`) dan jangan ditimpa.
- Kalau responden kurang dari 10, jangan dipaksa diimpor; pakai dataset sintetis dan
  nyatakan itu di laporan.

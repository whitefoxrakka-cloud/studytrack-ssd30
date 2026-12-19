# Data Kaggle untuk Mencoba StudyTrack

Panduan singkat untuk Kelompok 8 — StudyTrack (Tugas Besar RPL SSD30).

Aplikasi membawa 90 responden sintetis. Kadang ada kebutuhan lain: ingin melihat
bagaimana aplikasi berperilaku pada data 10.000 baris, atau ingin membandingkan hasil
clustering sendiri dengan dataset publik. Berkas ini mencatat dataset Kaggle mana yang
cocok, bagaimana memasukkannya, dan di mana jebakannya.

Semua perintah di bawah dijalankan dari akar repositori.

---

## 1. Baca ini dulu: semuanya data sintetis

**Tidak satu pun dataset di bawah ini hasil survei sungguhan.** Beberapa penulisnya
mengatakan terus terang di halaman Kaggle ("simulated dataset", "synthetic and created
by me"); sisanya ketahuan dari isinya — ID berurutan 1 sampai 20.000, sebaran yang
terlalu rapi, dan nilai yang tersebar hampir merata di seluruh rentang.

Artinya:

- Dataset Kaggle **boleh** dipakai untuk menguji aplikasi, memamerkan bahwa impor CSV
  sanggup menelan puluhan ribu baris, atau membandingkan perilaku K-Means.
- Dataset Kaggle **tidak boleh** ditulis di Bab IV sebagai "data responden". Kalau
  ditanya, jawab saja apa adanya: ini data publik untuk menguji, data penelitian tetap
  90 responden Bab III.

---

## 2. Tiga yang sudah siap dipakai

Berkasnya sudah dikonversi dan ada di `data/kaggle/`, jadi bisa langsung diimpor tanpa
menjalankan perintah apa pun.

| Berkas siap impor | Dataset | Baris asli | Lisensi | Fitur nyata | Proxy | Kosong | Silhouette (300 baris) |
|---|---|---|---|---|---|---|---|
| `distraksi-300.csv` | [Student Productivity & Digital Distraction](https://www.kaggle.com/datasets/sehaj1104/student-productivity-and-digital-distraction-dataset) | 20.000 | CC0 | 4 | 1 | 1 | **0,16** |
| `univ-300.csv` | [University Students Performance & Study Habits 2026](https://www.kaggle.com/datasets/asifxzaman/university-students-performance-and-study-habits2026) | 10.000 | CC0 | 2 | 2 | 2 | **0,24** |
| `faktor-300.csv` | [Student Performance Factors](https://www.kaggle.com/datasets/lainguyn123/student-performance-factors) | 6.607 | CC0 | 2 | 2 | 2 | **0,18** |

Urutan rekomendasi: **distraksi** dulu (paling banyak fitur nyata), lalu **univ**
(satu-satunya yang punya prodi dan angkatan), lalu **faktor** (paling sedikit fitur,
tapi paling terkenal).

Kenapa hanya 300 baris: tabel "Daftar responden" menggambar semua baris sekaligus tanpa
paginasi. Pada 20.000 baris impor butuh sekitar 4,5 detik dan tabelnya berat; pada 300
baris impor selesai di bawah 0,5 detik. Untuk demo, 300 sudah cukup.

---

## 3. Cara memakai

### Kalau memakai berkas yang sudah jadi

1. Buka aplikasi, masuk ke tab **Dataset**.
2. Klik **Impor CSV**, pilih `data/kaggle/distraksi-300.csv`.
3. Pindah ke tab **Analisis**. Muncul 300 responden dengan tiga cluster.
4. Untuk kembali ke data 90 responden: tab Dataset → **Kembalikan data bawaan**.

### Kalau ingin mengunduh sendiri dari Kaggle

1. Buka tautan dataset di atas → **Download** → **Download Dataset** (perlu akun Kaggle,
   gratis). Berkasnya berupa `.zip`, ekstrak dulu.
2. Jalankan alat konversi:

   ```bash
   node tools/kaggle-ke-studytrack.mjs jalur/ke/berkas.csv --preset distraksi
   ```

3. Hasilnya ditulis ke `data/kaggle/distraksi-300.csv` (atau nama lain lewat `--keluar`),
   lalu impor seperti langkah di atas.

### Kalau datasetnya belum dikenal

Periksa dulu isinya tanpa mengubah apa pun:

```bash
node tools/kaggle-ke-studytrack.mjs berkas.csv --lihat
```

Perintah itu mencetak semua nama kolom beserta tiga contoh nilai, dan memberi tahu preset
mana yang cocok. Kalau tidak ada yang cocok, petakan sendiri:

```bash
node tools/kaggle-ke-studytrack.mjs berkas.csv \
  --peta durasi=Study_Hours:perMingguKeHari,frekuensi=Attendance:persenKeHari,tidur=Sleep_Hours
```

Pengubah satuan yang tersedia: `perMingguKeHari`, `perBulanKeMinggu`, `persenKeHari`.
Kalau kolom dibiarkan tidak dipetakan, isinya diisi 0 tetap.

### Opsi lain

| Opsi | Arti |
|---|---|
| `--maks 0` | ambil semua baris, bukan 300 |
| `--bibit 7` | ganti benih pengambilan acak (bawaannya 42, jadi hasil selalu sama) |
| `--keluar data/x.csv` | tentukan sendiri lokasi hasil |
| `--tahun 2025` | tahun acuan untuk menurunkan angkatan dari `university_year` |

---

## 4. Peta kolom tiap dataset

### `distraksi` — 20.000 baris, 18 kolom

| Fitur StudyTrack | Kolom Kaggle | Status |
|---|---|---|
| `durasi` | `study_hours_per_day` | nyata |
| `tidur` | `sleep_hours` | nyata |
| `hp` | `phone_usage_hours` | nyata |
| `tugas` | `assignments_completed` | nyata |
| `frekuensi` | `attendance_percentage` → hari/minggu | proxy |
| `mandiri` | — | kosong, diisi 0 |

`prodi` diisi "Kaggle distraksi", `angkatan` 0 — dataset ini tidak punya keduanya.

### `univ` — 10.000 baris, 27 kolom

| Fitur StudyTrack | Kolom Kaggle | Status |
|---|---|---|
| `durasi` | `study_hours_per_day` | nyata |
| `tidur` | `sleep_hours` | nyata |
| `hp` | `screen_time_hours` | proxy (total waktu layar) |
| `frekuensi` | `class_attendance_percent` → hari/minggu | proxy |
| `tugas` | — | kosong (yang ada `assignment_score`, nilainya 60–100) |
| `mandiri` | — | kosong |
| `prodi` | `major` | nyata |
| `angkatan` | `university_year` → tahun masuk | turunan |

Ini satu-satunya preset yang mengisi prodi dan angkatan dari data aslinya, jadi filter
prodi di tab Dataset benar-benar berfungsi.

### `faktor` — 6.607 baris, 20 kolom

| Fitur StudyTrack | Kolom Kaggle | Status |
|---|---|---|
| `durasi` | `Hours_Studied` ÷ 7 | nyata (satuannya per minggu) |
| `tidur` | `Sleep_Hours` | nyata |
| `frekuensi` | `Attendance` → hari/minggu | proxy |
| `mandiri` | `Tutoring_Sessions` ÷ 4,33 | proxy (les per bulan) |
| `tugas` | — | kosong |
| `hp` | — | kosong |

---

## 5. Tiga jebakan satuan

Ini yang paling sering bikin hasil analisis kacau, dan ketiganya benar-benar ada di
dataset nyata:

1. **Jam belajar per minggu, bukan per hari.** `Hours_Studied` di dataset `faktor`
   bernilai 1–44 dengan rata-rata 20. Kalau dimasukkan apa adanya, kolom `durasi` jadi
   enam kali lebih besar dari skala aplikasi (0,2–8 jam/hari) dan seluruh z-score meleset.
2. **Persen kehadiran, bukan hari.** `Attendance` 0–100 harus diterjemahkan dulu jadi
   0–7 hari per minggu. Kalau tidak, satu responden bisa punya "frekuensi 84 hari".
3. **Les per bulan, bukan per minggu.** `Tutoring_Sessions` 0–8 per bulan; dibagi 4,33
   supaya sebanding dengan `mandiri` yang satuannya sesi per minggu.

Alat konversi menjepit nilai mustahil ke batas wajar (jam belajar 0–16, tidur 0–14,
frekuensi 0–7, tugas 0–30, HP 0–16, mandiri 0–14) dan melaporkan berapa baris yang
terjepit. Kalau laporannya panjang, berarti datasetnya memang perlu dibersihkan dulu.

---

## 6. Hasilnya: silhouette turun, dan itu wajar

Dengan k = 3 pada 300 baris:

| Data | Silhouette | Iterasi | Ukuran cluster |
|---|---|---|---|
| 90 responden bawaan | 0,36 | 5 | seimbang |
| `univ-300` | 0,24 | 6 | 48% / 27% / 25% |
| `faktor-300` | 0,18 | 9 | 34% / 33% / 33% |
| `distraksi-300` | 0,16 | 11 | 35% / 33% / 33% |
| `distraksi` 20.000 baris | 0,14 | — | — |

Silhouette 0,16 artinya struktur kelompoknya lemah: data ini sebarannya hampir merata,
jadi tidak ada tiga kelompok yang benar-benar terpisah. Angka 0,36 pada data bawaan
tinggi justru **karena** data itu dibangkitkan dari tiga arketipe.

Kalimat yang bisa dipakai kalau ditanya:

> "Silhouette data survei kami 0,36 karena respondennya memang terbagi tiga pola.
> Waktu aplikasi saya uji dengan data publik 20.000 baris, silhouette-nya cuma 0,14 —
> data itu sebarannya merata, jadi tidak punya kelompok alami. Buat saya ini justru
> bukti bahwa angka 0,36 bukan hasil asal jalan."

---

## 7. Dataset yang tidak cocok, dan alasannya

Sudah diperiksa satu per satu; ini yang sengaja tidak dibuatkan preset.

| Dataset | Baris | Kenapa tidak |
|---|---|---|
| [Sleep Health and Lifestyle](https://www.kaggle.com/datasets/uom190346a/sleep-health-and-lifestyle-dataset) | 374 | hanya punya durasi tidur; lima fitur lain tidak ada |
| [Student Study Habits](https://www.kaggle.com/datasets/prekshad2166/student-study-habits) | 500 | semua kolom sudah dinormalisasi 0–1 — satuannya hilang, "jam tidur 0,51" tidak bisa dikembalikan |
| [Student Lifestyle and Stress](https://www.kaggle.com/datasets/sridevilavanyacse/student-lifestyle-and-stress-prediction-dataset) | 25.500 | isinya kotor: jam belajar sampai **−1,43** dan kehadiran sampai **120%** |
| [Student Performance and Learning Style](https://www.kaggle.com/datasets/adilshamim8/student-performance-and-learning-style) | 14.003 | `AssignmentCompletion` itu nilai 50–100, bukan jumlah tugas; tidak ada tidur dan HP |
| [Student Habits vs Academic Performance](https://www.kaggle.com/datasets/jayaantanaath/student-habits-vs-academic-performance) | 1.000 | hanya 4 fitur nyata, tanpa tugas dan mandiri — bisa dipakai lewat `--peta`, tapi hasilnya tidak lebih baik dari `distraksi` |

---

## 8. Menambah preset sendiri

Kalau nanti menemukan dataset yang lebih cocok, tambahkan satu blok di
`tools/kaggle-ke-studytrack.mjs` bagian `PRESET`:

```js
namabaru: {
  judul: "Judul dataset",
  sumber: "https://www.kaggle.com/datasets/...",
  baris: "1.234",
  ciri: ["nama_kolom_khas_1", "nama_kolom_khas_2"],   // untuk deteksi otomatis
  kolom: {
    durasi: { dari: "jam_belajar", jenis: "nyata" },
    tidur: { dari: "jam_tidur", jenis: "nyata" },
    frekuensi: { dari: "kehadiran", ubah: "persenKeHari", jenis: "proxy", alasan: "..." },
    tugas: { tetap: 0, jenis: "kosong", alasan: "..." },
    hp: { tetap: 0, jenis: "kosong", alasan: "..." },
    mandiri: { tetap: 0, jenis: "kosong", alasan: "..." },
  },
  catatan: ["..."],
},
```

`ciri` dipakai untuk menebak preset dari header berkas, jadi isi dengan kolom yang khas
milik dataset itu. Setelah ditambah, uji dengan `node --test "tests/*.test.mjs"`.

---

## 9. Batasan yang perlu diketahui

- **Satu peramban, satu pengguna.** Impor mengganti dataset di `localStorage` peramban
  itu saja; tidak ada sinkronisasi ke perangkat lain.
- **Tabel tanpa paginasi.** Di atas sekitar 1.000 baris, tab Dataset mulai berat.
- **Kolom kosong tetap nol.** Setelah standardisasi z-score, kolom yang isinya sama semua
  berkontribusi nol terhadap jarak, jadi K-Means hanya memakai kolom yang benar-benar ada.
  Tetapi di tabel responden kolom itu tampil sebagai 0 — jangan dikira impornya gagal.

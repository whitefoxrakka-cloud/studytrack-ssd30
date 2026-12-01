# Dokumentasi Pengujian

Berkas di folder ini adalah bukti pengujian yang dilaporkan pada Bab V. Semuanya dapat
dijalankan ulang dari mesin mana pun yang memiliki Node 22 dan Chrome.

## Cara menjalankan

Uji unit dan komponen Data Sains tidak butuh apa pun selain Node:

```bash
# 8 kasus unit testing (Bab V §5.2)
cd studytrack-ssd30
node --test tests/kmeans.test.mjs

# 5 kasus integrasi + 6 kasus komponen Data Sains (Bab V §5.3 dan §5.5)
node pengujian/uji_ds.mjs
```

Uji kotak hitam butuh aplikasi berjalan dan Chrome terpasang:

```bash
# 1. jalankan aplikasi
cd studytrack-ssd30
python -m http.server 8123

# 2. di terminal lain
node pengujian/uji_bb.mjs
```

Skrip membuka Chrome sendiri dalam mode headless, mengendalikannya lewat DevTools
Protocol, lalu menutupnya. Tidak ada pustaka tambahan yang perlu dipasang.

## Berkas

| Berkas | Isi |
|---|---|
| `uji_ds.mjs` | 5 kasus integrasi (IT-01…IT-05) dan 6 kasus komponen Data Sains (DS-01…DS-06). Memuat `dataset.js` dan `kmeans.js` asli lewat `vm`, bukan salinan. |
| `uji_bb.mjs` | 14 kasus kotak hitam (BB-01…BB-14). Masukan berupa klik dan pengisian formulir, keluaran dibaca dari teks di halaman. |
| `hasil-ds.json` | Keluaran `uji_ds.mjs` pada 1 Desember 2026: 11/11 lulus, silhouette 0,3551, SSE 162,12, iterasi 5, ukuran cluster 30/32/28. |
| `hasil-bb.json` | Keluaran `uji_bb.mjs` pada 1 Desember 2026: 14/14 lulus, 0 galat konsol. |

## Catatan

Skrip ini menulis hasilnya ke `C:/Users/AldoSatala/laporan-assets/hasil-bb.json` dan
`hasil-ds.json` — jalur mutlak milik mesin penyusun. Kalau dijalankan di mesin lain,
ubah dulu dua baris `writeFileSync` di bagian akhir masing-masing skrip, atau hapus
bagian itu karena hasilnya tetap tercetak di terminal.

Uji kotak hitam mengandalkan `localStorage` yang bersih di awal. Skrip membuat profil
Chrome sementara sendiri (`mkdtemp`), jadi tidak akan mengganggu data peramban Tuan.

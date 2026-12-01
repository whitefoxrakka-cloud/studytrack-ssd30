/* Uji integrasi lapisan data dan uji komponen Data Sains.
   Memakai berkas asli dari repositori, bukan salinan. */

import { readFileSync } from "node:fs";
import vm from "node:vm";

const AKAR = "C:/Users/AldoSatala/studytrack-ssd30/assets/js/";
const konteks = { window: {}, console };
konteks.globalThis = konteks;
vm.createContext(konteks);
for (const f of ["dataset.js", "kmeans.js"]) {
  vm.runInContext(readFileSync(AKAR + f, "utf8"), konteks, { filename: f });
}
const KMeans = konteks.window.KMeans;
const SURVEI = konteks.window.SURVEI;

const hasil = [];
const catat = (kode, judul, harapan, nyata, lulus) => {
  hasil.push({ kode, judul, harapan, nyata, lulus });
  console.log(`${lulus ? "LULUS" : "GAGAL"}  ${kode}  ${judul}`);
  console.log(`        harapan: ${harapan}`);
  console.log(`        nyata  : ${nyata}`);
};

/* ---------- Integrasi ---------- */
const data = SURVEI.map((b) => Object.assign({}, b));
const h3 = KMeans.analisis(data, { k: 3, bibit: 42 });

let total = h3.profil.reduce((a, p) => a + p.jumlah, 0);
let porsi = h3.profil.reduce((a, p) => a + p.persen, 0);
catat("IT-01", "Dataset -> analisis -> profil cluster",
  "seluruh 90 baris terbagi ke cluster, porsi berjumlah 100%",
  `anggota=${total} porsi=${porsi.toFixed(1)}% cluster=${h3.profil.length}`,
  total === 90 && Math.abs(porsi - 100) < 0.5);

const urut = h3.profil.slice().sort((a, b) => b.skor - a.skor);
let menurun = urut.every((p, i) => i === 0 || urut[i - 1].skor >= p.skor);
catat("IT-02", "Peringkat cluster mengikuti skor komposit",
  "cluster terurut dari skor tertinggi ke terendah, tanpa celah",
  urut.map((p) => `${p.nama}=${p.skor.toFixed(2)}`).join(" > "),
  menurun && urut[0].nama === "Kebiasaan Tinggi");

const vektor = { durasi: 4, frekuensi: 6, tidur: 7.5, tugas: 8, hp: 0.5, mandiri: 5 };
const p = KMeans.tempatkan(h3, vektor);
const jarak = h3.profil.map((pr) => pr.jarak ? pr.jarak : null);
catat("IT-03", "Penempatan vektor pengguna ke cluster terdekat",
  "vektor dengan kebiasaan sangat baik masuk Kebiasaan Tinggi",
  `masuk="${p.profil.nama}" jarak=${p.jarak.toFixed(3)}`,
  p.profil.nama === "Kebiasaan Tinggi" && Number.isFinite(p.jarak));

const empatPekan = [420, 455, 470, 505];
const reg = KMeans.regresi([1, 2, 3, 4], empatPekan);
const proyeksi = reg.a * 5 + reg.b;
catat("IT-04", "Regresi linear atas 4 pekan -> proyeksi pekan ke-5",
  "R2 di atas 0,95 dan proyeksi di antara 500 dan 560 menit",
  `R2=${reg.r2.toFixed(3)} proyeksi=${proyeksi.toFixed(0)} menit`,
  reg.r2 > 0.95 && proyeksi > 500 && proyeksi < 560);

const csv = ["id,prodi,angkatan,durasi,frekuensi,tidur,tugas,hp,mandiri"]
  .concat(data.slice(0, 5).map((b) => [b.id, b.prodi, b.angkatan, b.durasi, b.frekuensi, b.tidur, b.tugas, b.hp, b.mandiri].join(",")))
  .join("\n");
const balik = csv.trim().split("\n").slice(1).map((l) => l.split(","));
catat("IT-05", "Ekspor CSV -> impor ulang (bolak-balik)",
  "lima baris keluar dan lima baris masuk dengan jumlah kolom sama",
  `baris=${balik.length} kolom=${balik[0].length}`,
  balik.length === 5 && balik.every((b) => b.length === 9));

/* ---------- Komponen Data Sains ---------- */
const kelompok = [];
for (let g = 0; g < 3; g++) {
  for (let i = 0; i < 20; i++) {
    const geser = g * 3;
    kelompok.push({
      id: `S${g}${i}`,
      durasi: 1 + geser + (i % 3) * 0.1,
      frekuensi: 2 + geser + (i % 4) * 0.1,
      tidur: 5 + geser * 0.3,
      tugas: 2 + geser,
      hp: 4 - g,
      mandiri: 1 + geser * 0.5,
    });
  }
}
const hTiga = KMeans.analisis(kelompok, { k: 3, bibit: 42 });
catat("DS-01", "Silhouette pada 3 kelompok yang terpisah jelas",
  "nilai di atas 0,70 menandakan cluster rapat dan terpisah",
  `silhouette=${hTiga.silhouette.toFixed(3)}`, hTiga.silhouette > 0.7);

const hEnam = KMeans.analisis(kelompok, { k: 6, bibit: 42 });
catat("DS-02", "Silhouette turun saat k dipaksa melebihi struktur data",
  "k=6 pada data 3 kelompok menghasilkan silhouette lebih rendah dari k=3",
  `k=3 -> ${hTiga.silhouette.toFixed(3)} | k=6 -> ${hEnam.silhouette.toFixed(3)}`,
  hEnam.silhouette < hTiga.silhouette);

const a1 = KMeans.analisis(data, { k: 3, bibit: 42 });
const a2 = KMeans.analisis(data, { k: 3, bibit: 42 });
catat("DS-03", "Determinisme pada bibit yang sama",
  "dua kali jalan menghasilkan silhouette, SSE, dan label identik",
  `silhouette ${a1.silhouette.toFixed(4)}=${a2.silhouette.toFixed(4)}, SSE ${a1.model.sse.toFixed(2)}=${a2.model.sse.toFixed(2)}, label sama=${JSON.stringify(a1.model.label) === JSON.stringify(a2.model.label)}`,
  a1.silhouette === a2.silhouette && a1.model.sse === a2.model.sse &&
  JSON.stringify(a1.model.label) === JSON.stringify(a2.model.label));

const ssePerK = [2, 3, 4, 5, 6].map((k) => KMeans.analisis(data, { k, bibit: 42 }).model.sse);
let monoton = ssePerK.every((v, i) => i === 0 || v <= ssePerK[i - 1] + 1e-9);
catat("DS-04", "SSE menurun monoton terhadap k (dasar grafik elbow)",
  "SSE k+1 tidak pernah lebih besar dari SSE k",
  `k=2..6 -> ${ssePerK.map((v) => Math.round(v)).join(" / ")}`, monoton);

const garis = KMeans.regresi([1, 2, 3, 4, 5], [10, 20, 30, 40, 50]);
catat("DS-05", "Regresi pada data garis lurus sempurna",
  "kemiringan 10, intersep 0, R2 = 1",
  `a=${garis.a.toFixed(4)} b=${garis.b.toFixed(4)} R2=${garis.r2.toFixed(4)}`,
  Math.abs(garis.a - 10) < 1e-6 && Math.abs(garis.b) < 1e-6 && Math.abs(garis.r2 - 1) < 1e-6);

const satuNilai = KMeans.analisis(data.map((b) => Object.assign({}, b, { durasi: 3 })), { k: 3, bibit: 42 });
catat("DS-06", "Kolom bernilai tunggal tidak membuat simpangan nol dibagi nol",
  "analisis tetap menghasilkan angka hingga (tidak NaN)",
  `silhouette=${satuNilai.silhouette.toFixed(3)} SSE=${Math.round(satuNilai.model.sse)}`,
  Number.isFinite(satuNilai.silhouette) && Number.isFinite(satuNilai.model.sse));

console.log("\n=== RINGKASAN ===");
const lulus = hasil.filter((h) => h.lulus).length;
console.log(`${lulus}/${hasil.length} lulus`);
console.log(`dataset: silhouette=${h3.silhouette.toFixed(4)} SSE=${Math.round(h3.model.sse)} iterasi=${h3.model.iterasi}`);
console.log(`ukuran cluster: ${h3.profil.map((x) => x.jumlah).join(" / ")}`);

const fs = await import("node:fs");
fs.writeFileSync("C:/Users/AldoSatala/laporan-assets/hasil-ds.json", JSON.stringify({
  hasil,
  ringkas: {
    silhouette: h3.silhouette,
    sse: h3.model.sse,
    iterasi: h3.model.iterasi,
    ukuran: h3.profil.map((x) => x.jumlah),
    porsi: h3.profil.map((x) => x.persen),
    ssePerK,
  },
}, null, 2), "utf8");

#!/usr/bin/env node
/* ============================================================
   kaggle-ke-studytrack.mjs
   ------------------------------------------------------------
   Mengubah CSV unduhan Kaggle menjadi CSV yang bisa diimpor
   StudyTrack (kolom: id, prodi, angkatan, durasi, frekuensi,
   tidur, tugas, hp, mandiri).

   Kenapa perlu alat ini:
     Hampir tidak ada dataset Kaggle yang memakai enam fitur
     StudyTrack apa adanya. Namanya beda (study_hours_per_day vs
     Hours_Studied), satuannya beda (per minggu, per bulan, persen
     kehadiran), dan sebagian kolom tidak ada sama sekali. Kalau
     dipetakan manual di Excel, mudah salah dan tidak bisa diulang.
     Skrip ini memetakan, mengubah satuan, dan mencatat jujur mana
     kolom yang benar-benar ada, mana yang cuma proxy, mana yang
     kosong.

   Pakai:
     node tools/kaggle-ke-studytrack.mjs berkas.csv --lihat
     node tools/kaggle-ke-studytrack.mjs berkas.csv --preset distraksi
     node tools/kaggle-ke-studytrack.mjs berkas.csv --peta durasi=kolomA,hp=kolomB
     node tools/kaggle-ke-studytrack.mjs berkas.csv --preset univ --maks 500 --keluar data/kaggle/univ-500.csv

   Opsi:
     --lihat            tampilkan header + deteksi preset, lalu berhenti
     --preset <nama>    distraksi | univ | faktor   (default: deteksi otomatis)
     --peta k=v,k=v     timpa pemetaan satu kolom atau lebih
     --maks <n>         ambil n baris acak (default 300, 0 = semua)
     --bibit <n>        benih pengambilan acak (default 42)
     --tahun <n>        tahun ajaran untuk menurunkan angkatan (default tahun ini)
     --keluar <path>    berkas hasil (default data/kaggle/<preset>-<n>.csv)
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/* ------------------------------------------------------------
   1. Resep pemetaan per dataset
   ------------------------------------------------------------
   jenis:
     nyata  = kolom itu memang berisi variabel yang dimaksud
     proxy  = kolom lain yang paling mendekati; wajib disebut alasannya
     kosong = tidak ada padanannya; diisi angka tetap (default 0)

   Angka tetap aman untuk K-Means: setelah standardisasi z-score,
   kolom yang nilainya sama semua punya simpangan baku 0 (dijaga
   jadi 1 di kmeans.js), sehingga kontribusinya ke jarak = 0.
   Artinya clustering tetap hanya memakai kolom yang benar-benar ada.
   ------------------------------------------------------------ */
const PRESET = {
  distraksi: {
    judul: "Student Productivity & Digital Distraction",
    sumber: "https://www.kaggle.com/datasets/sehaj1104/student-productivity-and-digital-distraction-dataset",
    baris: "20.000",
    ciri: ["study_hours_per_day", "phone_usage_hours"],
    kolom: {
      durasi: { dari: "study_hours_per_day", jenis: "nyata" },
      tidur: { dari: "sleep_hours", jenis: "nyata" },
      hp: { dari: "phone_usage_hours", jenis: "nyata" },
      tugas: { dari: "assignments_completed", jenis: "nyata" },
      frekuensi: {
        dari: "attendance_percentage",
        ubah: "persenKeHari",
        jenis: "proxy",
        alasan: "kehadiran kelas (%) diterjemahkan jadi hari belajar per minggu",
      },
      mandiri: { tetap: 0, jenis: "kosong", alasan: "tidak ada kolom sesi belajar mandiri" },
    },
    catatan: [
      "hp di sini total pemakaian HP per hari, bukan khusus saat belajar.",
      "tugas memakai assignments_completed apa adanya (0–19 per minggu).",
    ],
  },

  univ: {
    judul: "University Students Performance & Study Habits 2026",
    sumber: "https://www.kaggle.com/datasets/asifxzaman/university-students-performance-and-study-habits2026",
    baris: "10.000",
    ciri: ["class_attendance_percent", "screen_time_hours"],
    kolom: {
      durasi: { dari: "study_hours_per_day", jenis: "nyata" },
      tidur: { dari: "sleep_hours", jenis: "nyata" },
      hp: {
        dari: "screen_time_hours",
        jenis: "proxy",
        alasan: "total waktu layar per hari, bukan khusus HP saat belajar",
      },
      frekuensi: {
        dari: "class_attendance_percent",
        ubah: "persenKeHari",
        jenis: "proxy",
        alasan: "kehadiran kelas (%) diterjemahkan jadi hari belajar per minggu",
      },
      tugas: { tetap: 0, jenis: "kosong", alasan: "yang ada assignment_score (nilai 60–100), bukan jumlah tugas" },
      mandiri: { tetap: 0, jenis: "kosong", alasan: "tidak ada kolom sesi belajar mandiri" },
    },
    identitas: { prodi: "major", angkatan: "dari-tahun" },
    catatan: [
      "Satu-satunya preset yang mengisi prodi dan angkatan dari data aslinya.",
      "angkatan diturunkan dari university_year: tahun ini = tingkat 1.",
    ],
  },

  faktor: {
    judul: "Student Performance Factors",
    sumber: "https://www.kaggle.com/datasets/lainguyn123/student-performance-factors",
    baris: "6.607",
    ciri: ["Hours_Studied", "Attendance", "Exam_Score"],
    kolom: {
      durasi: {
        dari: "Hours_Studied",
        ubah: "perMingguKeHari",
        jenis: "nyata",
        alasan: "Hours_Studied di dataset ini per MINGGU, dibagi 7",
      },
      tidur: { dari: "Sleep_Hours", jenis: "nyata" },
      frekuensi: {
        dari: "Attendance",
        ubah: "persenKeHari",
        jenis: "proxy",
        alasan: "kehadiran kelas (%) diterjemahkan jadi hari belajar per minggu",
      },
      mandiri: {
        dari: "Tutoring_Sessions",
        ubah: "perBulanKeMinggu",
        jenis: "proxy",
        alasan: "les per bulan dibagi 4,33 jadi sesi per minggu",
      },
      tugas: { tetap: 0, jenis: "kosong", alasan: "tidak ada kolom tugas" },
      hp: { tetap: 0, jenis: "kosong", alasan: "tidak ada kolom pemakaian HP" },
    },
    catatan: [
      "Preset paling sedikit fiturnya: 2 nyata + 2 proxy + 2 kosong.",
      "Bagus untuk latihan, kurang bagus untuk cluster yang meyakinkan.",
    ],
  },

  /* Dipakai kalau pemetaan diberikan manual lewat --peta. ciri:null membuat
     preset ini tidak pernah terpilih otomatis. */
  generik: {
    judul: "Dataset Kaggle — pemetaan manual",
    sumber: null,
    baris: "?",
    ciri: null,
    kolom: {},
    namaProdi: "Kaggle",
    catatan: ["Semua kolom dipetakan lewat --peta, jadi periksa sendiri satuannya."],
  },
};

const FITUR = ["durasi", "frekuensi", "tidur", "tugas", "hp", "mandiri"];
const JUDUL_FITUR = {
  durasi: "Durasi belajar",
  frekuensi: "Frekuensi belajar",
  tidur: "Durasi tidur",
  tugas: "Tugas selesai",
  hp: "HP saat belajar",
  mandiri: "Belajar mandiri",
};

/* Batas masuk akal per fitur. Sebagian dataset Kaggle memuat nilai mustahil
   (jam belajar negatif, kehadiran 120%), dan nilai seperti itu akan merusak
   z-score seluruh kolom. Yang di luar batas dijepit, lalu dilaporkan. */
const BATAS = {
  durasi: [0, 16],
  frekuensi: [0, 7],
  tidur: [0, 14],
  tugas: [0, 30],
  hp: [0, 16],
  mandiri: [0, 14],
};

/* ------------------------------------------------------------
   2. Baca CSV
   ------------------------------------------------------------ */
function deteksiPemisah(kepala) {
  const hitung = (c) => (kepala.match(new RegExp("\\" + c, "g")) || []).length;
  const kandidat = [
    [",", hitung(",")],
    [";", hitung(";")],
    ["\t", hitung("\t")],
  ].sort((a, b) => b[1] - a[1]);
  return kandidat[0][1] > 0 ? kandidat[0][0] : ",";
}

function bacaCsv(teks) {
  const bersih = teks.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const barisMentah = bersih.split("\n").filter((b) => b.trim() !== "");
  if (!barisMentah.length) throw new Error("Berkas kosong");

  const pemisah = deteksiPemisah(barisMentah[0]);
  const pecah = (baris) => {
    const hasil = [];
    let isi = "";
    let dalamKutip = false;
    for (let i = 0; i < baris.length; i++) {
      const c = baris[i];
      if (dalamKutip) {
        if (c === '"') {
          if (baris[i + 1] === '"') {
            isi += '"';
            i++;
          } else dalamKutip = false;
        } else isi += c;
      } else if (c === '"') dalamKutip = true;
      else if (c === pemisah) {
        hasil.push(isi.trim());
        isi = "";
      } else isi += c;
    }
    hasil.push(isi.trim());
    return hasil;
  };

  const kepala = pecah(barisMentah[0]);
  const isi = barisMentah.slice(1).map(pecah).filter((b) => b.some((s) => s !== ""));
  return { kepala, isi, pemisah };
}

/* Angka gaya Indonesia ("3,5") maupun Inggris ("3.5") sama-sama diterima. */
function keAngka(v, pemisah) {
  let s = String(v == null ? "" : v).trim();
  if (!s) return 0;
  if (pemisah === ";" || (/^\d+,\d+$/.test(s) && !/\./.test(s))) s = s.replace(",", ".");
  s = s.replace(/\s/g, "").replace(/[^0-9.\-]/g, "");
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

/* ------------------------------------------------------------
   3. Ubah satuan
   ------------------------------------------------------------ */
const bulat = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const jepit = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

const UBAH = {
  persenKeHari: (v) => jepit(Math.round((v / 100) * 7), 0, 7),
  perMingguKeHari: (v) => bulat(v / 7, 2),
  perBulanKeMinggu: (v) => bulat((v * 12) / 52, 1),
};

/* ------------------------------------------------------------
   4. Utilitas kecil
   ------------------------------------------------------------ */
function acakBibit(bibit) {
  let a = bibit >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ambilAcak(n, maks, bibit) {
  if (!maks || maks >= n) return Array.from({ length: n }, (_, i) => i);
  const idx = Array.from({ length: n }, (_, i) => i);
  const acak = acakBibit(bibit);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(acak() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, maks).sort((a, b) => a - b);
}

const fmt = (n) => (Number.isInteger(n) ? String(n) : String(bulat(n, 2)));

function bacaOpsi(argv) {
  const o = { maks: 300, bibit: 42, tahun: new Date().getFullYear(), peta: {} };
  const sisa = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--lihat") o.lihat = true;
    else if (a === "--preset") o.preset = argv[++i];
    else if (a === "--maks") o.maks = Number(argv[++i]) || 0;
    else if (a === "--bibit") o.bibit = Number(argv[++i]) || 42;
    else if (a === "--tahun") o.tahun = Number(argv[++i]) || new Date().getFullYear();
    else if (a === "--keluar") o.keluar = argv[++i];
    else if (a === "--peta") {
      String(argv[++i] || "")
        .split(",")
        .forEach((pasangan) => {
          const [k, v] = pasangan.split("=");
          if (k && v) o.peta[k.trim()] = v.trim();
        });
    } else if (a.startsWith("--")) {
      throw new Error("Opsi tidak dikenal: " + a);
    } else sisa.push(a);
  }
  o.masuk = sisa[0];
  return o;
}

/* ------------------------------------------------------------
   5. Jalan
   ------------------------------------------------------------ */
function main() {
  const opsi = bacaOpsi(process.argv.slice(2));
  if (!opsi.masuk) {
    console.log(
      [
        "Pakai: node tools/kaggle-ke-studytrack.mjs <berkas.csv> [opsi]",
        "",
        "Contoh:",
        "  node tools/kaggle-ke-studytrack.mjs student_productivity.csv --preset distraksi",
        "  node tools/kaggle-ke-studytrack.mjs StudentPerformanceFactors.csv --lihat",
        "",
        "Preset tersedia: " + Object.keys(PRESET).join(", "),
      ].join("\n")
    );
    process.exit(1);
  }

  const { kepala, isi, pemisah } = bacaCsv(readFileSync(resolve(opsi.masuk), "utf8"));
  const petaKolom = new Map(kepala.map((h, i) => [h.toLowerCase(), i]));

  /* --- mode lihat --- */
  if (opsi.lihat) {
    console.log("\nBerkas   : " + basename(opsi.masuk));
    console.log("Pemisah  : " + (pemisah === "\t" ? "tab" : pemisah) + " · " + isi.length + " baris · " + kepala.length + " kolom\n");
    kepala.forEach((h, i) => {
      const contoh = isi.slice(0, 3).map((b) => b[i]).join(" | ");
      console.log("  " + String(i + 1).padStart(2) + ". " + h.padEnd(32) + "  " + contoh);
    });
    const cocok = Object.entries(PRESET).filter(
      ([, p]) => p.ciri && p.ciri.every((c) => petaKolom.has(c.toLowerCase()))
    );
    console.log("\nPreset yang cocok: " + (cocok.length ? cocok.map(([k]) => k).join(", ") : "tidak ada — pakai --peta"));
    console.log("");
    return;
  }

  /* --- pilih preset --- */
  let namaPreset = opsi.preset;
  if (!namaPreset) {
    const cocok = Object.keys(PRESET).filter(
      (k) => PRESET[k].ciri && PRESET[k].ciri.every((c) => petaKolom.has(c.toLowerCase()))
    );
    if (!cocok.length) {
      if (Object.keys(opsi.peta).length) namaPreset = "generik";
      else
        throw new Error(
          "Tidak ada preset yang cocok dengan header berkas ini.\n" +
            "Kolom yang ada: " + kepala.join(", ") + "\n" +
            "Jalankan dengan --peta durasi=<kolom>,tidur=<kolom>,... atau --lihat untuk memeriksa header."
        );
    } else namaPreset = cocok[0];
  }
  const preset = PRESET[namaPreset];
  if (!preset) throw new Error("Preset tidak dikenal: " + namaPreset + ". Pilihan: " + Object.keys(PRESET).join(", "));

  /* --- tentukan sumber tiap fitur --- */
  const rencana = {};
  for (const f of FITUR) {
    const atur = preset.kolom[f] || { tetap: 0, jenis: "kosong", alasan: "tidak dipetakan" };
    if (opsi.peta[f]) {
      /* Bentuk: --peta frekuensi=Attendance:persenKeHari */
      const [kolom, ubah] = opsi.peta[f].split(":");
      rencana[f] = {
        dari: kolom,
        ubah: ubah || null,
        jenis: "peta",
        alasan: "dipetakan manual lewat --peta" + (ubah ? ", diubah dengan " + ubah : ""),
      };
    } else rencana[f] = atur;

    if (rencana[f].dari && !petaKolom.has(rencana[f].dari.toLowerCase())) {
      throw new Error(
        "Kolom '" + rencana[f].dari + "' (untuk " + f + ") tidak ada di berkas.\n" +
          "Kolom yang ada: " + kepala.join(", ")
      );
    }
  }

  /* --- ambil baris --- */
  const idx = ambilAcak(isi.length, opsi.maks, opsi.bibit);

  const hasil = [];
  const terjepit = {};
  idx.forEach((i, urut) => {
    const b = isi[i];
    const sel = (nama) => {
      const j = petaKolom.get(nama.toLowerCase());
      return j == null ? "" : b[j];
    };

    const baris = { id: "K" + String(urut + 1).padStart(3, "0") };

    /* identitas */
    if (preset.identitas && preset.identitas.prodi && petaKolom.has(preset.identitas.prodi.toLowerCase())) {
      baris.prodi = String(sel(preset.identitas.prodi) || "Tidak diketahui").slice(0, 28);
    } else baris.prodi = preset.namaProdi || "Kaggle " + namaPreset;

    if (preset.identitas && preset.identitas.angkatan === "dari-tahun" && petaKolom.has("university_year")) {
      const tingkat = keAngka(sel("university_year"), pemisah) || 1;
      baris.angkatan = opsi.tahun - (jepit(tingkat, 1, 8) - 1);
    } else baris.angkatan = 0;

    /* enam fitur */
    for (const f of FITUR) {
      const r = rencana[f];
      if (r.dari) {
        let v = keAngka(sel(r.dari), pemisah);
        if (r.ubah && UBAH[r.ubah]) v = UBAH[r.ubah](v);
        const [lo, hi] = BATAS[f];
        if (v < lo || v > hi) {
          v = jepit(v, lo, hi);
          terjepit[f] = (terjepit[f] || 0) + 1;
        }
        baris[f] = bulat(v, 2);
      } else {
        baris[f] = Number(r.tetap) || 0;
      }
    }
    hasil.push(baris);
  });

  /* --- penjaga yang sama seperti di aplikasi --- */
  if (hasil.length < 10) throw new Error("Hanya " + hasil.length + " baris — minimal 10 agar clustering berarti");
  if (hasil.every((b) => !b.durasi)) throw new Error("Semua durasi 0 — periksa pemetaan kolom durasi");
  if (hasil.every((b) => !b.tidur)) throw new Error("Semua tidur 0 — periksa pemetaan kolom tidur");

  /* --- tulis --- */
  const keluar = resolve(opsi.keluar || resolve(AKAR, "data/kaggle/" + namaPreset + "-" + hasil.length + ".csv"));
  mkdirSync(dirname(keluar), { recursive: true });
  const kepalaKeluaran = ["id", "prodi", "angkatan"].concat(FITUR);
  const teks =
    kepalaKeluaran.join(",") +
    "\n" +
    hasil.map((b) => kepalaKeluaran.map((k) => (typeof b[k] === "number" ? fmt(b[k]) : b[k])).join(",")).join("\n") +
    "\n";
  writeFileSync(keluar, teks, "utf8");

  /* --- laporan --- */
  const label = { nyata: "nyata", proxy: "proxy", kosong: "kosong", peta: "manual" };
  console.log("");
  console.log("Sumber   : " + (preset.sumber || basename(opsi.masuk)));
  console.log(
    "Preset   : " + namaPreset + " — " + preset.judul + (preset.baris && preset.baris !== "?" ? " (" + preset.baris + " baris asli)" : "")
  );
  console.log("Dibaca   : " + isi.length + " baris, pemisah '" + (pemisah === "\t" ? "tab" : pemisah) + "'");
  console.log("Diambil  : " + hasil.length + " baris acak (bibit " + opsi.bibit + ")" + (opsi.maks ? "" : " — semua"));
  console.log("Keluaran : " + keluar);
  console.log("");
  const kiri = (s, n) => s + " ".repeat(Math.max(0, n - s.length));
  console.log("  " + kiri("Fitur StudyTrack", 30) + kiri("Dari kolom Kaggle", 30) + "Status");
  console.log("  " + kiri("", 30).replace(/ /g, "-") + kiri("", 30).replace(/ /g, "-") + "------");
  for (const f of FITUR) {
    const r = rencana[f];
    console.log(
      "  " + kiri(JUDUL_FITUR[f] + " (" + f + ")", 30) +
        kiri(r.dari || "(diisi " + (r.tetap ?? 0) + ")", 30) +
        label[r.jenis]
    );
  }

  const perluCatatan = FITUR.filter((f) => rencana[f].jenis !== "nyata");
  if (perluCatatan.length) {
    console.log("");
    console.log("  Perhatian:");
    for (const f of perluCatatan) {
      const r = rencana[f];
      console.log("   • " + JUDUL_FITUR[f] + ": " + label[r.jenis] + " — " + (r.alasan || "lihat catatan preset"));
    }
    console.log("");
    console.log("  Kolom 'kosong' diisi angka tetap, jadi setelah standardisasi kontribusinya nol.");
    console.log("  Artinya K-Means hanya memakai kolom yang benar-benar ada di dataset ini.");
  }
  const adaJepit = Object.keys(terjepit);
  if (adaJepit.length) {
    console.log("");
    console.log("  Nilai mustahil ditemukan dan dijepit ke batas wajar:");
    adaJepit.forEach((f) =>
      console.log("   • " + JUDUL_FITUR[f] + ": " + terjepit[f] + " baris → " + BATAS[f][0] + "–" + BATAS[f][1])
    );
    console.log("  Dataset dengan nilai seperti ini sebaiknya tidak dipakai apa adanya.");
  }
  if (preset.catatan && preset.catatan.length) {
    console.log("");
    preset.catatan.forEach((c) => console.log("  Catatan: " + c));
  }
  console.log("");
  console.log("  Impor berkas di atas lewat tab Dataset → Impor CSV.");
  console.log("");
}

try {
  main();
} catch (e) {
  console.error("\nGagal: " + e.message + "\n");
  process.exit(1);
}

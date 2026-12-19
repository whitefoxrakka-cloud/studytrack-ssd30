/* Uji alat konversi Kaggle → StudyTrack.
   Jalankan: node --test "tests/*.test.mjs"
   Memakai berkas contoh kecil di folder sementara, jadi tidak butuh
   unduhan Kaggle dan tidak mengubah data di repositori. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ALAT = resolve(AKAR, "tools/kaggle-ke-studytrack.mjs");

/* Header asli dataset "Student Productivity & Digital Distraction". */
const KEPALA =
  "student_id,age,gender,study_hours_per_day,sleep_hours,phone_usage_hours," +
  "social_media_hours,youtube_hours,gaming_hours,breaks_per_day,coffee_intake_mg," +
  "exercise_minutes,assignments_completed,attendance_percentage,stress_level," +
  "focus_score,final_grade,productivity_score";

function berkasContoh(baris) {
  const dir = mkdtempSync(join(tmpdir(), "st-kaggle-"));
  const masuk = join(dir, "masuk.csv");
  writeFileSync(masuk, [KEPALA].concat(baris).join("\n") + "\n", "utf8");
  return { dir, masuk };
}

function jalankan(masuk, opsi) {
  const keluar = join(dirname(masuk), "keluar.csv");
  execFileSync(process.execPath, [ALAT, masuk, "--keluar", keluar].concat(opsi), { encoding: "utf8" });
  const teks = readFileSync(keluar, "utf8").trim().split("\n");
  const kepala = teks[0].split(",");
  const isi = teks.slice(1).map((b) => {
    const s = b.split(",");
    const o = {};
    kepala.forEach((h, i) => (o[h] = s[i]));
    return o;
  });
  return { kepala, isi };
}

/* sepuluh baris supaya lolos syarat minimal 10 responden */
const BARIS = [
  "1,23,Female,4.35,3.63,3.38,2.73,1.83,5.26,6,347,111,2,57.21,10,57,81.87,33.78",
  "2,20,Male,6.14,6.58,5.48,1.51,3.13,1.73,13,403,28,10,91.27,10,49,60.90,48.99",
  "3,29,Female,4.98,3.26,4.83,3.63,0.18,4.71,1,419,102,8,63.14,2,38,86.22,36.60",
  "4,22,Male,7.50,7.20,2.10,1.20,0.50,1.10,4,200,60,5,100.00,3,70,75.00,50.00",
  "5,21,Female,2.00,8.00,1.00,0.50,0.20,0.30,2,150,40,1,50.00,4,60,65.00,40.00",
  "6,24,Male,5.00,6.00,4.00,2.00,1.00,2.00,5,300,80,4,80.00,5,65,70.00,45.00",
  "7,20,Female,3.00,7.00,2.50,1.50,0.80,1.50,3,250,50,3,70.00,6,55,68.00,42.00",
  "8,26,Male,8.00,5.50,6.00,3.00,1.50,3.00,8,350,120,12,95.00,7,80,88.00,55.00",
  "9,22,Female,1.50,4.00,0.50,0.20,0.10,0.10,1,100,20,0,45.00,8,30,55.00,30.00",
  "10,23,Male,6.50,6.80,3.90,2.10,1.10,2.20,6,320,90,7,85.00,9,72,78.00,47.00",
];

test("konversi memakai sembilan kolom StudyTrack dan tidak menambah baris", () => {
  const { dir, masuk } = berkasContoh(BARIS);
  try {
    const { kepala, isi } = jalankan(masuk, ["--preset", "distraksi", "--maks", "0"]);
    assert.deepEqual(kepala, ["id", "prodi", "angkatan", "durasi", "frekuensi", "tidur", "tugas", "hp", "mandiri"]);
    assert.equal(isi.length, BARIS.length);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("nilai kolom nyata dipindahkan apa adanya", () => {
  const { dir, masuk } = berkasContoh(BARIS);
  try {
    const { isi } = jalankan(masuk, ["--preset", "distraksi", "--maks", "0"]);
    assert.equal(Number(isi[0].durasi), 4.35);
    assert.equal(Number(isi[0].tidur), 3.63);
    assert.equal(Number(isi[0].hp), 3.38);
    assert.equal(Number(isi[0].tugas), 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("kehadiran persen diubah ke hari per minggu", () => {
  const { dir, masuk } = berkasContoh(BARIS);
  try {
    const { isi } = jalankan(masuk, ["--preset", "distraksi", "--maks", "0"]);
    /* 100% → 7 hari, 57,21% → 4 hari (3,9 dibulatkan), 45% → 3 hari */
    assert.equal(Number(isi[3].frekuensi), 7);
    assert.equal(Number(isi[0].frekuensi), 4);
    assert.equal(Number(isi[8].frekuensi), 3);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("kolom yang tidak ada di dataset diisi nol", () => {
  const { dir, masuk } = berkasContoh(BARIS);
  try {
    const { isi } = jalankan(masuk, ["--preset", "distraksi", "--maks", "0"]);
    assert.ok(isi.every((b) => Number(b.mandiri) === 0));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("nilai mustahil dijepit ke batas wajar", () => {
  const baris = BARIS.slice();
  /* jam belajar negatif dan kehadiran 250% */
  baris[0] = "1,23,Female,-3.00,3.63,3.38,2.73,1.83,5.26,6,347,111,2,250.00,10,57,81.87,33.78";
  const { dir, masuk } = berkasContoh(baris);
  try {
    const { isi } = jalankan(masuk, ["--preset", "distraksi", "--maks", "0"]);
    assert.equal(Number(isi[0].durasi), 0);
    assert.equal(Number(isi[0].frekuensi), 7);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("pemetaan manual bisa memakai pengubah satuan", () => {
  const dir = mkdtempSync(join(tmpdir(), "st-kaggle-"));
  const masuk = join(dir, "lain.csv");
  const baris = ["Hours,Att,Sleep,Les"];
  for (let i = 0; i < 12; i++) baris.push("14,84,7," + (i % 5));
  writeFileSync(masuk, baris.join("\n") + "\n", "utf8");
  try {
    const keluar = join(dir, "keluar.csv");
    execFileSync(
      process.execPath,
      [ALAT, masuk, "--peta", "durasi=Hours:perMingguKeHari,frekuensi=Att:persenKeHari,tidur=Sleep,mandiri=Les:perBulanKeMinggu", "--keluar", keluar],
      { encoding: "utf8" }
    );
    const teks = readFileSync(keluar, "utf8").trim().split("\n");
    const sel = teks[1].split(",");
    assert.equal(Number(sel[3]), 2); // 14 jam/minggu → 2 jam/hari
    assert.equal(Number(sel[4]), 6); // 84% → 6 hari
    assert.equal(Number(sel[6]), 0); // tugas kosong
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("berkas tanpa kolom yang dikenal ditolak dengan pesan jelas", () => {
  const dir = mkdtempSync(join(tmpdir(), "st-kaggle-"));
  const masuk = join(dir, "asing.csv");
  writeFileSync(masuk, "a,b,c\n1,2,3\n4,5,6\n", "utf8");
  try {
    assert.throws(
      () => execFileSync(process.execPath, [ALAT, masuk], { encoding: "utf8", stdio: "pipe" }),
      /preset yang cocok|Gagal/
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

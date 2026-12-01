/* Uji black-box StudyTrack lewat Chrome DevTools Protocol.
   Tanpa dependensi: Node 22 sudah punya WebSocket bawaan.
   Setiap skenario: masukan (URL/klik/isi form) -> keluaran (teks di DOM). */

import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9333;
const DASAR = "http://127.0.0.1:8123/";
const profil = mkdtempSync(join(tmpdir(), "uji-bb-"));

const chrome = spawn(CHROME, [
  "--headless=new",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profil}`,
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-gpu",
  "--window-size=1280,900",
  "about:blank",
], { stdio: "ignore" });

const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

async function targetUrl() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const daftar = await r.json();
      const t = daftar.find((x) => x.type === "page");
      if (t) return t.webSocketDebuggerUrl;
    } catch (e) {}
    await tidur(250);
  }
  throw new Error("Chrome tidak mau membuka port debug");
}

let ws, id = 0;
const tunggu = new Map();
const galatKonsol = [];

function kirim(method, params = {}) {
  return new Promise((resolve, reject) => {
    const n = ++id;
    tunggu.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
}

async function siapkan() {
  ws = new WebSocket(await targetUrl());
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && tunggu.has(m.id)) {
      const { resolve, reject } = tunggu.get(m.id);
      tunggu.delete(m.id);
      m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
    } else if (m.method === "Runtime.exceptionThrown") {
      galatKonsol.push(m.params.exceptionDetails.text + " " + (m.params.exceptionDetails.exception?.description || ""));
    } else if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") {
      galatKonsol.push(m.params.args.map((a) => a.value || a.description).join(" "));
    }
  };
  await kirim("Page.enable");
  await kirim("Runtime.enable");
}

async function buka(url, jeda = 1400) {
  await kirim("Page.navigate", { url });
  await tidur(jeda);
}

async function nilai(ekspresi) {
  const r = await kirim("Runtime.evaluate", {
    expression: ekspresi,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.exceptionDetails) return "GALAT: " + r.exceptionDetails.text;
  return r.result.value;
}

const hasil = [];
function catat(kode, judul, masukan, harapan, nyata, lulus) {
  hasil.push({ kode, judul, masukan, harapan, nyata, lulus });
  console.log(`${lulus ? "LULUS" : "GAGAL"}  ${kode}  ${judul}`);
  console.log(`        harapan: ${harapan}`);
  console.log(`        nyata  : ${nyata}`);
}

async function main() {
  await siapkan();

  /* BB-01 muat awal, keadaan kosong */
  await buka(DASAR + "?kenal=0#dasbor");
  let jam = await nilai(`document.querySelector('.hero-angka')?.textContent.trim().replace(/\\s+/g,' ') || '-'`);
  let adaTombol = await nilai(`!!document.querySelector('[data-act="muat-dataset"]')`);
  catat("BB-01", "Muat awal tanpa data", "buka / tanpa parameter demo",
    "hero 0 jam dan tombol Muat dataset contoh tersedia",
    `hero="${jam}" tombol=${adaTombol}`, jam.startsWith("0") && adaTombol);

  /* BB-02 analisis tanpa dataset */
  await nilai(`location.hash='#analisis'`);
  await tidur(500);
  let teks = await nilai(`document.querySelector('.kosong')?.innerText.replace(/\\s+/g,' ').slice(0,60) || '-'`);
  catat("BB-02", "Tab Analisis tanpa dataset", "buka #analisis",
    "muncul pesan belum ada dataset, bukan grafik kosong",
    `"${teks}"`, /dataset pembanding/i.test(teks));

  /* BB-03 dataset tanpa data */
  await nilai(`location.hash='#dataset'`);
  await tidur(500);
  teks = await nilai(`document.querySelector('.kosong')?.innerText.replace(/\\s+/g,' ').slice(0,60) || '-'`);
  catat("BB-03", "Tab Dataset tanpa data", "buka #dataset",
    "muncul pesan belum ada responden dan tombol impor",
    `"${teks}"`, /belum ada data responden/i.test(teks));

  /* BB-04 muat dataset contoh */
  await nilai(`document.querySelector('[data-act="muat-dataset"]').click()`);
  await tidur(700);
  let jumlah = await nilai(`(() => {
    const k = [...document.querySelectorAll('.kartu')].find((x) => /daftar responden/i.test(x.innerText));
    return k ? k.querySelectorAll('tbody tr').length : -1;
  })()`);
  let kepala = await nilai(`document.querySelector('.kartu .kecil')?.innerText.slice(0,40) || '-'`);
  catat("BB-04", "Muat dataset contoh", "klik tombol Muat dataset contoh",
    "tabel Daftar responden terisi 90 baris",
    `baris=${jumlah} keterangan="${kepala}"`, jumlah === 90);

  /* BB-05 analisis setelah dataset */
  await nilai(`location.hash='#analisis'`);
  await tidur(700);
  let sil = await nilai(`(() => {
    const s = [...document.querySelectorAll('.stat')].find((x) => /silhouette/i.test(x.innerText));
    if (!s) return '-';
    const m = s.innerText.match(/([0-9]+[,.][0-9]+)/);
    return m ? m[1] : '-';
  })()`);
  let kartu = await nilai(`document.querySelectorAll('.stat').length`);
  catat("BB-05", "Analisis setelah dataset dimuat", "buka #analisis",
    "silhouette tampil dan 4 kartu statistik",
    `silhouette=${sil} kartu=${kartu}`, sil !== "-" && kartu === 4);

  /* BB-06 k=2 */
  await nilai(`document.querySelector('[data-act="k"][data-v="2"]').click()`);
  await tidur(700);
  let k2 = await nilai(`document.querySelectorAll('.cluster-kartu').length`);
  let aktif2 = await nilai(`document.querySelector('.chip.aktif')?.innerText.trim()`);
  catat("BB-06", "Ubah jumlah cluster ke k=2", "klik chip k = 2",
    "chip k=2 aktif dan profil cluster menjadi 2",
    `aktif="${aktif2}" kartu cluster=${k2}`, /2/.test(aktif2) && k2 >= 2);

  /* BB-07 k=5 */
  await nilai(`document.querySelector('[data-act="k"][data-v="5"]').click()`);
  await tidur(800);
  let k5 = await nilai(`document.querySelectorAll('.cluster-kartu').length`);
  let aktif5 = await nilai(`document.querySelector('.chip.aktif')?.innerText.trim()`);
  catat("BB-07", "Ubah jumlah cluster ke k=5", "klik chip k = 5",
    "chip k=5 aktif dan profil cluster menjadi 5",
    `aktif="${aktif5}" kartu cluster=${k5}`, /5/.test(aktif5) && k5 >= 5);

  /* BB-08 catat sesi */
  await buka(DASAR + "?kenal=0#jurnal", 1200);
  let sebelum = await nilai(`JSON.parse(localStorage.getItem('studytrack_v1')).sesi.length`);
  await nilai(`(() => {
    document.getElementById('fMenit').value = '60';
    document.getElementById('fMatkul').value = 'Statistika';
    const f = document.getElementById('fFokus'); if (f) f.value = '4';
    document.getElementById('formSesi').requestSubmit();
    return true;
  })()`);
  await tidur(800);
  let sesudah = await nilai(`JSON.parse(localStorage.getItem('studytrack_v1')).sesi.length`);
  await nilai(`location.hash='#dasbor'`);
  await tidur(1900);
  let jamDash = await nilai(`document.querySelector('.hero-angka')?.textContent.trim().replace(/\\s+/g,' ') || '-'`);
  catat("BB-08", "Catat sesi 60 menit", "isi durasi 60, mata kuliah Statistika, simpan",
    "jumlah sesi bertambah satu dan dasbor menghitung 1,0 jam",
    `sesi ${sebelum} -> ${sesudah}, hero="${jamDash}"`,
    sesudah === sebelum + 1 && jamDash.startsWith("1,0"));

  /* BB-09 hapus sesi */
  await nilai(`location.hash='#jurnal'`);
  await tidur(700);
  await nilai(`document.querySelector('[data-act="hapus-sesi"]')?.click()`);
  await tidur(700);
  let sisa = await nilai(`JSON.parse(localStorage.getItem('studytrack_v1')).sesi.length`);
  catat("BB-09", "Hapus sesi", "klik tombol hapus pada baris sesi",
    "sesi kembali ke jumlah sebelumnya", `sesi=${sisa}`, sisa === sebelum);

  /* BB-10 ganti tema */
  await nilai(`document.querySelector('[data-act="tema"]').click()`);
  await tidur(500);
  let tema = await nilai(`document.documentElement.dataset.tema`);
  catat("BB-10", "Ganti tema", "klik tombol tema",
    "atribut data-tema berubah menjadi terang", `data-tema="${tema}"`, tema === "terang");

  /* BB-11 data bertahan setelah muat ulang */
  await buka(DASAR + "#dasbor", 1400);
  let tetap = await nilai(`JSON.parse(localStorage.getItem('studytrack_v1')).dataset.length`);
  let temaTetap = await nilai(`document.documentElement.dataset.tema`);
  catat("BB-11", "Data bertahan setelah muat ulang", "muat ulang halaman",
    "dataset 90 tetap ada dan tema tetap terang",
    `dataset=${tetap} tema="${temaTetap}"`, tetap === 90 && temaTetap === "terang");

  /* BB-12 mode demo */
  await buka(DASAR + "?kenal=0#dasbor", 1200);
  await nilai(`localStorage.clear()`);
  await buka(DASAR + "?kenal=0&demo=1#dasbor", 2000);
  let demoJam = await nilai(`document.querySelector('.hero-angka')?.textContent.trim().replace(/\\s+/g,' ') || '-'`);
  let demoSesi = await nilai(`JSON.parse(localStorage.getItem('studytrack_v1')).sesi.length`);
  let demoData = await nilai(`JSON.parse(localStorage.getItem('studytrack_v1')).dataset.length`);
  catat("BB-12", "Mode demo", "kosongkan penyimpanan lalu buka /?demo=1",
    "sesi contoh terisi, jam lebih dari nol, dataset 90 ikut dimuat",
    `hero="${demoJam}" sesi=${demoSesi} dataset=${demoData}`,
    demoSesi > 0 && demoData === 90 && !demoJam.startsWith("0"));

  /* BB-13 validasi form kosong */
  await buka(DASAR + "?kenal=0#jurnal", 1200);
  let sebelumKosong = await nilai(`JSON.parse(localStorage.getItem('studytrack_v1')).sesi.length`);
  await nilai(`(() => {
    document.getElementById('fMenit').value = '';
    document.getElementById('formSesi').requestSubmit();
    return true;
  })()`);
  await tidur(700);
  let sesudahKosong = await nilai(`JSON.parse(localStorage.getItem('studytrack_v1')).sesi.length`);
  catat("BB-13", "Tolak form tanpa durasi", "kirim form dengan durasi kosong",
    "sesi tidak bertambah", `sesi ${sebelumKosong} -> ${sesudahKosong}`,
    sesudahKosong === sebelumKosong);

  /* BB-14 ekspor CSV tidak melempar galat */
  await nilai(`location.hash='#dataset'`);
  await tidur(600);
  let adaEkspor = await nilai(`!!document.querySelector('[data-act="ekspor-csv-dataset"]')`);
  await nilai(`document.querySelector('[data-act="ekspor-csv-dataset"]')?.click()`);
  await tidur(600);
  catat("BB-14", "Ekspor CSV dataset", "klik Ekspor CSV di tab Dataset",
    "tombol ada dan tidak ada galat saat ekspor",
    `tombol=${adaEkspor} galat konsol=${galatKonsol.length}`,
    adaEkspor && galatKonsol.length === 0);

  console.log("\n=== GALAT KONSOL ===");
  console.log(galatKonsol.length ? galatKonsol.join("\n") : "tidak ada");
  const lulus = hasil.filter((h) => h.lulus).length;
  console.log(`\nRINGKAS: ${lulus}/${hasil.length} skenario lulus`);

  const fs = await import("node:fs");
  fs.writeFileSync(
    "C:/Users/AldoSatala/laporan-assets/hasil-bb.json",
    JSON.stringify(hasil, null, 2),
    "utf8",
  );

  ws.close();
  chrome.kill();
  await tidur(400);
  try { rmSync(profil, { recursive: true, force: true }); } catch (e) {}
  process.exit(0);
}

main().catch((e) => {
  console.error("GAGAL:", e.message);
  try { chrome.kill(); } catch (_) {}
  process.exit(1);
});

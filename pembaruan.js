/* =====================================================================
   GHOTHYS — Pembaruan situs (pembaruan.js)
   ---------------------------------------------------------------------
   Tugasnya satu: memberi tahu pengunjung kalau ada versi baru situs ini,
   lalu memuat ulang ke versi terbaru begitu tombol "Perbarui" ditekan.

   Cara kerja:
   1. Versi situs dibaca dari konstanta VERSI di sw.js (satu-satunya
      sumber versi; naikkan VERSI tiap rilis seperti biasa).
   2. Saat halaman dimuat, versi itu dicatat sebagai "versi yang sedang
      dibuka". Setelah itu sw.js dicek ulang (tanpa cache) saat halaman
      kembali terlihat, saat jendela difokuskan, tiap 5 menit, dan saat
      service worker baru mengambil alih halaman.
   3. Kalau versi terbaru berbeda, muncul pil "Versi baru tersedia!" di
      bawah layar. Sekali tekan "Perbarui": semua cache dihapus, service
      worker diperbarui, halaman dimuat ulang ke versi terbaru.
   4. Tidak bergantung pada situs lain, tidak butuh berkas tambahan
      selain berkas ini, dan aman untuk CSP ketat (skrip same-origin,
      gaya disuntik sebagai <style> — semua situs mengizinkan style inline).

   Mengubah berkas ini? Naikkan VERSI di sw.js supaya pembaruan ikut tersiar.
   ===================================================================== */
(function () {
  "use strict";
  if (window.PEMBARUAN) return;

  var JEDA_MIN_MS = 45 * 1000;       /* jarak minimal antar cek otomatis */
  var INTERVAL_MS = 5 * 60 * 1000;   /* cek berkala saat halaman terbuka */
  var TUNDA_MS = 10 * 60 * 1000;     /* tombol silang menunda 10 menit */
  var KUNCI_TUNDA = "ghothys_pembaruan_tunda";
  var KUNCI_GAYA = "ghothys-pembaruan-gaya";

  var versiDimuat = null;
  var versiBaru = null;
  var pendaftaran = null;
  var adaPengendali = false;
  var terakhirCek = 0;
  var sibuk = false;
  var banner = null;
  var tundaSampai = 0;
  var sudahMulai = false;
  var swAktif = typeof navigator !== "undefined" && "serviceWorker" in navigator;

  /* Akar situs dihitung dari lokasi berkas ini sendiri, supaya modul tetap
     benar saat dipasang di halaman yang berada di subfolder (mis. /gim/...). */
  var AKAR = null;
  try {
    var skripIni = document.currentScript;
    var sumber = (skripIni && skripIni.src) ? skripIni.src : location.href;
    AKAR = new URL(".", sumber).href;
  } catch (e) { AKAR = null; }

  function alamatSw() {
    try { return new URL("sw.js", AKAR || location.href).href; } catch (e) { return "sw.js"; }
  }

  try { tundaSampai = Number(sessionStorage.getItem(KUNCI_TUNDA) || 0) || 0; } catch (e) {}

  /* ---------- ikon (SVG statis, bukan masukan pengguna) ---------- */
  var IKON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/>' +
      '<path d="M3 21v-5h5"/>' +
      '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/>' +
      '<path d="M21 3v5h-5"/>' +
    "</svg>";

  var GAYA = [
    ".gh-pb{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9000;display:flex;align-items:center;gap:10px;width:max-content;max-width:calc(100vw - 20px);padding:9px 10px 9px 12px;border-radius:16px;background:linear-gradient(135deg,#231b44,#141024 70%);color:#f2e8d2;border:1px solid rgba(216,185,120,.6);box-shadow:0 18px 44px -14px rgba(0,0,0,.8),0 0 0 1px rgba(216,185,120,.08),0 0 26px -10px rgba(216,185,120,.55);font-family:'Garamond',Georgia,'Times New Roman',serif;line-height:1.3;animation:ghPbNaik .35s cubic-bezier(.2,.9,.3,1.2) both}",
    ".gh-pb.gh-pb-keluar{animation:ghPbTurun .22s ease both}",
    ".gh-pb-ikon{flex:0 0 34px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 30% 25%,#f6e3b6,#d8b978 60%,#a3844a);color:#1a1206;position:relative}",
    ".gh-pb-ikon svg{width:17px;height:17px;display:block}",
    ".gh-pb-ikon::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(216,185,120,.65);animation:ghPbDenyut 1.8s ease-out infinite}",
    ".gh-pb-teks{display:flex;flex-direction:column;min-width:0;gap:1px}",
    ".gh-pb-teks b{font-family:'Cinzel',Georgia,serif;font-size:12.5px;letter-spacing:.06em;color:#f6e3b6;white-space:nowrap}",
    ".gh-pb-teks span{font-size:12.5px;color:#c9c0b0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:46vw}",
    ".gh-pb-tombol{flex:0 0 auto;border:0;cursor:pointer;padding:9px 15px;border-radius:10px;background:linear-gradient(135deg,#f2e0b4,#d8b978 55%,#b8934f);color:#1c1408;font-family:'Cinzel',Georgia,serif;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;box-shadow:0 6px 16px -8px rgba(216,185,120,.9);transition:transform .15s ease,filter .15s ease}",
    ".gh-pb-tombol:hover:not(:disabled){transform:translateY(-1px);filter:brightness(1.06)}",
    ".gh-pb-tombol:disabled{opacity:.6;cursor:progress}",
    ".gh-pb-nanti{flex:0 0 26px;width:26px;height:26px;border-radius:50%;border:1px solid transparent;background:transparent;color:#9a917f;font-size:16px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}",
    ".gh-pb-nanti:hover{color:#f2e8d2;border-color:rgba(216,185,120,.35)}",
    "@keyframes ghPbNaik{from{opacity:0;transform:translate(-50%,26px) scale(.96)}to{opacity:1;transform:translate(-50%,0) scale(1)}}",
    "@keyframes ghPbTurun{to{opacity:0;transform:translate(-50%,16px) scale(.97)}}",
    "@keyframes ghPbDenyut{0%{transform:scale(.85);opacity:.9}100%{transform:scale(1.5);opacity:0}}",
    "@media (max-width:640px){",
    ".gh-pb{width:auto;left:10px;right:10px;transform:none;gap:8px;padding:8px 8px 8px 10px;bottom:12px;animation-name:ghPbNaikPonsel}",
    ".gh-pb.gh-pb-keluar{animation-name:ghPbTurunPonsel}",
    ".gh-pb.gh-pb--cs{bottom:76px}",
    ".gh-pb-ikon{flex-basis:30px;width:30px;height:30px}",
    ".gh-pb-teks b{font-size:11.5px}",
    ".gh-pb-teks span{font-size:11.5px;max-width:none;white-space:normal}",
    ".gh-pb-tombol{padding:8px 12px;font-size:10.5px}",
    "}",
    "@keyframes ghPbNaikPonsel{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:translateY(0)}}",
    "@keyframes ghPbTurunPonsel{to{opacity:0;transform:translateY(16px)}}",
    "@media (prefers-reduced-motion:reduce){.gh-pb,.gh-pb-ikon::after{animation:none!important}}"
  ].join("");

  /* ---------- versi ---------- */

  /* Baca VERSI dari sw.js terbaru (selalu ke jaringan, tanpa cache). */
  function ambilVersi() {
    var url;
    try { url = alamatSw() + "?t=" + Date.now(); } catch (e) { return Promise.resolve(null); }
    return fetch(url, { cache: "no-store" })
      .then(function (r) { return r && r.ok ? r.text() : null; })
      .then(function (t) {
        if (!t) return null;
        var m = t.match(/VERSI\s*=\s*["']([^"']+)["']/);
        return m ? m[1] : null;
      })
      .catch(function () { return null; });
  }

  function pasangGaya() {
    if (document.getElementById(KUNCI_GAYA) || window.__ghPbGaya) return;
    /* Lembar gaya terkonstruksi tidak dihitung sebagai gaya sebaris oleh CSP,
       jadi pil tetap bergaya di situs dengan style-src 'self' (halaman gim). */
    try {
      if (typeof CSSStyleSheet === "function" && "adoptedStyleSheets" in document &&
          "replaceSync" in CSSStyleSheet.prototype) {
        var lembar = new CSSStyleSheet();
        lembar.replaceSync(GAYA);
        document.adoptedStyleSheets = document.adoptedStyleSheets.concat([lembar]);
        window.__ghPbGaya = true;
        return;
      }
    } catch (e) {}
    var gaya = document.createElement("style");
    gaya.id = KUNCI_GAYA;
    gaya.textContent = GAYA;
    (document.head || document.documentElement).appendChild(gaya);
  }

  /* ---------- tampilan pil pembaruan ---------- */

  function tampilkan(versi) {
    if (sibuk) return;
    if (versi) versiBaru = versi;
    if (banner) return;
    if (Date.now() < tundaSampai) return;
    if (!document.body) return;
    pasangGaya();

    banner = document.createElement("div");
    banner.className = "gh-pb" + (document.getElementById("cs-peluncur") ? " gh-pb--cs" : "");
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");

    var ikon = document.createElement("div");
    ikon.className = "gh-pb-ikon";
    ikon.innerHTML = IKON;

    var teks = document.createElement("div");
    teks.className = "gh-pb-teks";
    var judul = document.createElement("b");
    judul.textContent = "Versi baru tersedia!";
    var ket = document.createElement("span");
    ket.textContent = versiBaru
      ? "Versi terbaru " + versiBaru + " — tekan untuk memuat ulang."
      : "Tekan untuk memuat ulang ke versi terbaru.";
    teks.appendChild(judul);
    teks.appendChild(ket);

    var tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = "gh-pb-tombol";
    tombol.textContent = "Perbarui";
    tombol.addEventListener("click", terapkan);

    var nanti = document.createElement("button");
    nanti.type = "button";
    nanti.className = "gh-pb-nanti";
    nanti.setAttribute("aria-label", "Nanti saja");
    nanti.title = "Nanti saja";
    nanti.textContent = "×";
    nanti.addEventListener("click", tunda);

    banner.appendChild(ikon);
    banner.appendChild(teks);
    banner.appendChild(tombol);
    banner.appendChild(nanti);
    document.body.appendChild(banner);
  }

  function tunda() {
    if (!banner) return;
    tundaSampai = Date.now() + TUNDA_MS;
    try { sessionStorage.setItem(KUNCI_TUNDA, String(tundaSampai)); } catch (e) {}
    var b = banner;
    banner = null;
    b.classList.add("gh-pb-keluar");
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 240);
  }

  /* ---------- terapkan pembaruan ---------- */

  function terapkan() {
    if (sibuk) return;
    sibuk = true;
    if (banner) {
      var t = banner.querySelector(".gh-pb-tombol");
      if (t) { t.disabled = true; t.textContent = "Memperbarui…"; }
      var k = banner.querySelector(".gh-pb-teks span");
      if (k) k.textContent = "Mengambil versi terbaru…";
    }
    function muatUlang() {
      try { location.reload(); } catch (e) { try { location.href = location.href; } catch (e2) {} }
    }
    try {
      if (pendaftaran && pendaftaran.waiting) {
        try { pendaftaran.waiting.postMessage({ type: "SKIP_WAITING" }); } catch (e) {}
      }
    } catch (e) {}
    var bersih = Promise.resolve();
    try {
      if (window.caches && caches.keys) {
        bersih = caches.keys().then(function (kunci) {
          return Promise.all(kunci.map(function (k) { return caches.delete(k); })).catch(function () {});
        }).catch(function () {});
      }
    } catch (e) {}
    bersih.then(function () {
      setTimeout(muatUlang, 60);
    });
    setTimeout(muatUlang, 2500); /* jaring pengaman kalau caches macet */
  }

  /* ---------- pemeriksaan versi ---------- */

  function adaPekerjaBaru() {
    try {
      if (!pendaftaran || !swAktif) return false;
      if (!navigator.serviceWorker.controller) return false;
      if (pendaftaran.waiting) return true;
      var w = pendaftaran.installing;
      return !!(w && w.state === "installed");
    } catch (e) { return false; }
  }

  function cek(paksa) {
    var sekarang = Date.now();
    if (!paksa && sekarang - terakhirCek < JEDA_MIN_MS) return Promise.resolve(false);
    terakhirCek = sekarang;
    if (paksa && pendaftaran && pendaftaran.update) {
      try { var p = pendaftaran.update(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
    return ambilVersi().then(function (v) {
      if (!v) {
        if (adaPekerjaBaru()) { tampilkan(versiBaru || ""); return true; }
        return false;
      }
      if (!versiDimuat) { versiDimuat = v; return false; }
      if (v !== versiDimuat || adaPekerjaBaru()) {
        tampilkan(v);
        return true;
      }
      return false;
    });
  }

  /* ---------- mulai ---------- */

  function mulai() {
    if (sudahMulai) return;
    sudahMulai = true;
    ambilVersi().then(function (v) { if (v && !versiDimuat) versiDimuat = v; });

    if (swAktif) {
      adaPengendali = !!navigator.serviceWorker.controller;
      try {
        navigator.serviceWorker.addEventListener("controllerchange", function () {
          /* Pengendali pertama (klaim awal SW) bukan pembaruan. */
          if (!adaPengendali) { adaPengendali = true; return; }
          cek(true);
        });
      } catch (e) {}
      try {
        navigator.serviceWorker.register(alamatSw(), { updateViaCache: "none" }).then(function (reg) {
          pendaftaran = reg;
          try {
            reg.addEventListener("updatefound", function () {
              var w = reg.installing;
              if (!w) return;
              w.addEventListener("statechange", function () {
                if (w.state === "installed" && navigator.serviceWorker.controller) cek(true);
              });
            });
          } catch (e) {}
        }).catch(function () {});
      } catch (e) {}
    }

    setTimeout(function () { cek(true); }, 1800);
    setInterval(function () { cek(false); }, INTERVAL_MS);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") cek(false);
    });
    window.addEventListener("focus", function () { cek(false); });
    window.addEventListener("online", function () { cek(false); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulai);
  } else {
    mulai();
  }

  window.PEMBARUAN = {
    cek: cek,
    terapkan: terapkan,
    tampilkan: tampilkan,
    get versiDimuat() { return versiDimuat; },
    get versiBaru() { return versiBaru; }
  };
})();

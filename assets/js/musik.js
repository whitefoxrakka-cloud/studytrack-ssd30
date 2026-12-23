/* ==========================================================================
   musik.js — tombol musik latar ikonik khas tiap situs Ghothys + pengatur volume.
   Cara pakai:
     <script src=".../musik.js" data-musik="aset/musik.mp3" data-warna="#7dd3fc"></script>
     Tambahan opsional: data-posisi="kiri" untuk menaruh tombol di kiri bawah.
   - Tombol bulat melayang di kanan bawah, dibuat otomatis oleh naskah ini.
   - Di sebelahnya ada tombol pengeras suara kecil untuk membuka penggeser
     volume. Volumenya diingat di localStorage "ghothys-volume" (0–100) dan
     dipakai bersama oleh semua situs Ghothys, bawaannya 40% supaya tidak
     terlalu kencang.
   - Musik tidak berbunyi sendiri (peramban melarang); pilihan pengunjung
     diingat di localStorage "ghothys-musik" lalu dinyalakan lagi pada sentuhan
     pertama saat halaman dibuka berikutnya.
   - Volume dikecilkan otomatis saat ada video yang diputar.
   ========================================================================== */
(function () {
  "use strict";

  var skrip = document.currentScript;
  var sumber = (skrip && skrip.getAttribute("data-musik")) || "aset/musik.mp3";
  var warna = (skrip && skrip.getAttribute("data-warna")) || "#7dd3fc";
  var kiri = skrip && skrip.getAttribute("data-posisi") === "kiri";
  var KUNCI = "ghothys-musik";
  var KUNCI_VOL = "ghothys-volume";
  var VOLUME = 1;
  var REDUP_RASIO = 0.24;
  var BAWAAN_VOL = 40;
  var ID = "ghothys-musik-tombol";
  var ID_VOL = "ghothys-musik-volume";
  var ID_WADAH = "ghothys-musik-wadah";
  var ID_POP = "ghothys-musik-pop";

  if (document.getElementById(ID)) return;

  // --- Gaya tombol -------------------------------------------------------
  var gaya = document.createElement("style");
  gaya.id = ID + "-gaya";
  gaya.textContent =
    "#" + ID_WADAH + "{position:fixed;" + (kiri ? "left:14px;right:auto;" : "right:14px;") + "bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:80;" +
    "display:flex;align-items:center;gap:8px}" +
    "#" + ID + ",#" + ID_VOL + "{position:relative;border-radius:50%;border:1px solid rgba(255,255,255,.22);" +
    "background:rgba(10,12,22,.74);color:#fff;display:flex;align-items:center;justify-content:center;" +
    "cursor:pointer;padding:0;margin:0;box-shadow:0 6px 20px rgba(0,0,0,.38);" +
    "transition:transform .2s ease,box-shadow .3s ease,border-color .3s ease,color .3s ease;" +
    "-webkit-tap-highlight-color:transparent;font:inherit;line-height:0}" +
    "#" + ID + "{width:46px;height:46px}" +
    "#" + ID_VOL + "{width:36px;height:36px}" +
    "#" + ID + ":hover,#" + ID_VOL + ":hover{transform:scale(1.07)}" +
    "#" + ID + ":focus-visible,#" + ID_VOL + ":focus-visible{outline:2px solid " + warna + ";outline-offset:3px}" +
    "#" + ID + " svg{width:22px;height:22px;display:block;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    "#" + ID_VOL + " svg{width:17px;height:17px;display:block;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    "#" + ID_VOL + "[aria-expanded=\"true\"]{border-color:" + warna + ";color:" + warna + ";box-shadow:0 0 0 1px " + warna + ",0 6px 20px rgba(0,0,0,.4),0 0 16px -4px " + warna + "}" +
    "#" + ID + " .gm-batang{display:none;align-items:flex-end;gap:3px;height:18px}" +
    "#" + ID + " .gm-batang i{display:block;width:3px;border-radius:2px;background:" + warna + ";height:6px;animation:gm-ayun 1s ease-in-out infinite}" +
    "#" + ID + " .gm-batang i:nth-child(2){animation-duration:.78s;animation-delay:-.25s}" +
    "#" + ID + " .gm-batang i:nth-child(3){animation-duration:1.18s;animation-delay:-.5s}" +
    "#" + ID + ".gm-nyala{border-color:" + warna + ";box-shadow:0 0 0 1px " + warna + ",0 6px 22px rgba(0,0,0,.4),0 0 18px -2px " + warna + "}" +
    "#" + ID + ".gm-nyala .gm-nada{display:none}" +
    "#" + ID + ".gm-nyala .gm-batang{display:flex}" +
    "#" + ID + "::after{content:\"\";position:absolute;inset:-1px;border-radius:50%;border:1.5px solid " + warna + ";opacity:0;pointer-events:none}" +
    "#" + ID + ":not(.gm-nyala)::after{animation:gm-denyut 3s ease-out infinite}" +
    "#" + ID + ".gm-galat::after{animation:none}" +
    "#" + ID_POP + "{position:absolute;bottom:56px;" + (kiri ? "left:0;" : "right:0;") + "display:flex;align-items:center;gap:8px;" +
    "padding:8px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(10,12,22,.92);" +
    "box-shadow:0 10px 28px rgba(0,0,0,.5);color:#fff;font:600 11px/1 system-ui,sans-serif}" +
    "#" + ID_POP + "[hidden]{display:none}" +
    "#" + ID_POP + " svg{width:15px;height:15px;flex:0 0 auto;fill:none;stroke:" + warna + ";stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    "#" + ID_POP + " input[type=range]{width:108px;height:18px;margin:0;accent-color:" + warna + ";cursor:pointer;background:transparent}" +
    "#" + ID_POP + " b{min-width:34px;text-align:right;font-variant-numeric:tabular-nums;color:" + warna + "}" +
    "@keyframes gm-ayun{0%,100%{height:5px}50%{height:17px}}" +
    "@keyframes gm-denyut{0%{transform:scale(1);opacity:.5}70%,100%{transform:scale(1.55);opacity:0}}" +
    "@media(max-width:760px){#" + ID_WADAH + "{" + (kiri ? "left:12px;right:auto;" : "right:12px;") + "bottom:calc(74px + env(safe-area-inset-bottom,0px))}" +
    "#" + ID + "{width:44px;height:44px}#" + ID_POP + " input[type=range]{width:96px}}" +
    "@media(prefers-reduced-motion:reduce){#" + ID + ",#" + ID_VOL + ",#" + ID + "::after,#" + ID + " .gm-batang i{animation:none!important;transition:none!important}}";
  (document.head || document.documentElement).appendChild(gaya);

  // --- Unsur audio -------------------------------------------------------
  var audio = document.createElement("audio");
  audio.loop = true;
  audio.preload = "none";
  audio.src = sumber;
  audio.setAttribute("aria-hidden", "true");
  audio.style.display = "none";

  // --- Wadah, tombol, penggeser volume -----------------------------------
  var wadah = document.createElement("div");
  wadah.id = ID_WADAH;

  var tombolVol = document.createElement("button");
  tombolVol.id = ID_VOL;
  tombolVol.type = "button";
  tombolVol.setAttribute("aria-label", "Volume musik");
  tombolVol.setAttribute("aria-expanded", "false");
  tombolVol.title = "Volume musik";
  tombolVol.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6"/><path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>';

  var tombol = document.createElement("button");
  tombol.id = ID;
  tombol.type = "button";
  tombol.setAttribute("aria-pressed", "false");
  tombol.setAttribute("aria-label", "Nyalakan musik latar");
  tombol.title = "Musik latar";
  tombol.innerHTML =
    '<span class="gm-nada" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></span>' +
    '<span class="gm-batang" aria-hidden="true"><i></i><i></i><i></i></span>';

  var pop = document.createElement("div");
  pop.id = ID_POP;
  pop.hidden = true;
  pop.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6"/></svg>' +
    '<input type="range" min="0" max="100" step="5" aria-label="Volume musik" />' +
    '<b aria-live="off">40%</b>';

  wadah.appendChild(tombolVol);
  wadah.appendChild(tombol);
  wadah.appendChild(pop);

  function pasang() {
    if (!document.body) return;
    document.body.appendChild(audio);
    document.body.appendChild(wadah);
  }
  if (document.body) pasang();
  else document.addEventListener("DOMContentLoaded", pasang);

  // --- Volume tersimpan --------------------------------------------------
  function bacaVolume() {
    try {
      var v = parseInt(localStorage.getItem(KUNCI_VOL), 10);
      if (!isNaN(v)) return Math.max(0, Math.min(100, v));
    } catch (err) {}
    return BAWAAN_VOL;
  }

  var persen = bacaVolume();
  var penggeser = pop.querySelector("input");
  var labelVol = pop.querySelector("b");

  function gambarVolume() {
    if (penggeser) penggeser.value = String(persen);
    if (labelVol) labelVol.textContent = persen + "%";
  }

  // --- Keadaan -----------------------------------------------------------
  var nyala = false;
  var redup = false;
  var token = 0;
  var gagal = false;

  function targetVolume() {
    if (!nyala) return 0;
    var dasar = VOLUME * (persen / 100);
    return redup ? dasar * REDUP_RASIO : dasar;
  }

  function perhalus(ms) {
    var t = ++token;
    var dari = audio.volume;
    var ke = targetVolume();
    var mulai = performance.now();
    function langkah(sekarang) {
      if (t !== token) return;
      var k = Math.min(1, (sekarang - mulai) / ms);
      var v = dari + (ke - dari) * k;
      try { audio.volume = Math.max(0, Math.min(1, v)); } catch (err) {}
      if (k < 1) requestAnimationFrame(langkah);
      else if (ke === 0) audio.pause();
    }
    requestAnimationFrame(langkah);
  }

  function tampilan() {
    tombol.classList.toggle("gm-nyala", nyala);
    tombol.classList.toggle("gm-galat", gagal);
    tombol.setAttribute("aria-pressed", nyala ? "true" : "false");
    tombol.setAttribute("aria-label", nyala ? "Matikan musik latar" : "Nyalakan musik latar");
  }

  function simpan(nilai) {
    try { localStorage.setItem(KUNCI, nilai ? "1" : "0"); } catch (err) {}
  }

  function nyalakan() {
    if (gagal) return;
    nyala = true;
    redup = cekVideoBersuara();
    tampilan();
    simpan(true);
    audio.volume = 0;
    var janji = audio.play();
    if (janji && janji.catch) {
      janji.catch(function () {
        nyala = false;
        tampilan();
        simpan(false);
      });
    }
    perhalus(1100);
  }

  function matikan() {
    nyala = false;
    tampilan();
    simpan(false);
    perhalus(480);
  }

  tombol.addEventListener("click", function () {
    if (nyala) matikan();
    else nyalakan();
  });

  // --- Popover volume ----------------------------------------------------
  function bukaPop(buka) {
    pop.hidden = !buka;
    tombolVol.setAttribute("aria-expanded", buka ? "true" : "false");
  }

  tombolVol.addEventListener("click", function (e) {
    e.stopPropagation();
    bukaPop(pop.hidden);
  });

  document.addEventListener("pointerdown", function (e) {
    if (pop.hidden) return;
    if (wadah.contains(e.target)) return;
    bukaPop(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !pop.hidden) bukaPop(false);
  });

  penggeser.addEventListener("input", function () {
    persen = Math.max(0, Math.min(100, parseInt(penggeser.value, 10) || 0));
    gambarVolume();
    try { localStorage.setItem(KUNCI_VOL, String(persen)); } catch (err) {}
    if (nyala) perhalus(160);
  });

  audio.addEventListener("error", function () {
    gagal = true;
    nyala = false;
    tampilan();
    tombol.title = "Musik tidak tersedia";
  });

  // Volume mengecil saat ada video BERSUARA yang sedang diputar. Video latar
  // yang senyap (muted) diabaikan supaya musik tidak ikut mengecil terus.
  function cekVideoBersuara() {
    var daftar = document.querySelectorAll("video");
    for (var i = 0; i < daftar.length; i++) {
      var v = daftar[i];
      if (!v.paused && !v.ended && !v.muted && v.volume > 0) return true;
    }
    return false;
  }
  function adaVideo(main) {
    if (main === redup) return;
    redup = main;
    if (nyala) perhalus(420);
  }
  function periksaVideo() {
    adaVideo(cekVideoBersuara());
  }
  document.addEventListener("play", function (e) {
    if (e.target && e.target.tagName === "VIDEO") periksaVideo();
  }, true);
  document.addEventListener("pause", function (e) {
    if (e.target && e.target.tagName === "VIDEO") periksaVideo();
  }, true);
  document.addEventListener("ended", function (e) {
    if (e.target && e.target.tagName === "VIDEO") periksaVideo();
  }, true);
  document.addEventListener("volumechange", function (e) {
    if (e.target && e.target.tagName === "VIDEO") periksaVideo();
  }, true);

  gambarVolume();

  // Ingat pilihan terakhir pengunjung.
  var pernahNyala = false;
  try { pernahNyala = localStorage.getItem(KUNCI) === "1"; } catch (err) {}

  tampilan();

  if (pernahNyala) {
    audio.volume = 0;
    var coba = audio.play();
    if (coba && coba.then) {
      coba.then(function () {
        nyala = true;
        redup = cekVideoBersuara();
        tampilan();
        perhalus(1200);
      }).catch(function () {
        // Peramban menolak bunyi otomatis: nyalakan pada sentuhan pertama.
        var sentuh = function () {
          document.removeEventListener("pointerdown", sentuh, true);
          document.removeEventListener("keydown", sentuh, true);
          document.removeEventListener("touchstart", sentuh, true);
          if (!nyala && !gagal) nyalakan();
        };
        document.addEventListener("pointerdown", sentuh, true);
        document.addEventListener("keydown", sentuh, true);
        document.addEventListener("touchstart", sentuh, true);
      });
    }
  }
})();

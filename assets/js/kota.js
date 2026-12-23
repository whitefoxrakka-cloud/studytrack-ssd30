/* ============================================================
   kota.js — latar kota futuristik beranimasi
   Tiga lapis gedung (jauh / tengah / dekat) yang bergeser tanpa putus,
   jendela berkedip, kendaraan terbang, papan hologram, bintang, hujan.
   Dibangkitkan dengan bibit tetap supaya bentuknya sama tiap muat.
   ============================================================ */
(function (global) {
  "use strict";

  function rng(bibit) {
    let a = bibit >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const TILE = 1200;   // lebar satu ubin
  const TINGGI = 420;  // tinggi kanvas

  /* ---------- satu lapis gedung ---------- */
  function lapis(opsi) {
    const acak = rng(opsi.bibit);
    const gedung = [];
    let x = -20;
    while (x < TILE) {
      const lebar = 34 + Math.floor(acak() * 78);
      const tinggi = opsi.minTinggi + Math.floor(acak() * (opsi.maksTinggi - opsi.minTinggi));
      const atap = acak();
      gedung.push({ x, lebar, tinggi, atap, tanda: acak() < opsi.peluangTanda });
      x += lebar + 4 + Math.floor(acak() * 14);
    }

    let isi = "";
    gedung.forEach((g, i) => {
      const y = TINGGI - g.tinggi;
      isi += '<rect x="' + g.x + '" y="' + y + '" width="' + g.lebar + '" height="' + g.tinggi + '" fill="' + opsi.warna + '"/>';
      /* atap bertingkat */
      if (g.atap > 0.55) {
        const wt = Math.max(8, g.lebar * 0.34);
        isi += '<rect x="' + (g.x + g.lebar * 0.22) + '" y="' + (y - 10) + '" width="' + wt + '" height="10" fill="' + opsi.warna + '"/>';
      }
      /* antena */
      if (g.atap > 0.78) {
        const ax = g.x + g.lebar / 2;
        isi += '<rect x="' + ax + '" y="' + (y - 34) + '" width="2" height="34" fill="' + opsi.warna + '"/>';
        isi += '<circle class="lampu-antena" cx="' + (ax + 1) + '" cy="' + (y - 36) + '" r="2.2" fill="' + opsi.neon[0] + '"/>';
      }
      /* jendela */
      if (opsi.jendela) {
        const kolom = Math.max(1, Math.floor((g.lebar - 8) / 9));
        const baris = Math.max(1, Math.floor((g.tinggi - 14) / 11));
        for (let c = 0; c < kolom; c++) {
          for (let r = 0; r < baris; r++) {
            if (acak() > opsi.peluangNyala) continue;
            const undi = acak();
            const kelas = undi < 0.08 ? "j" + (1 + Math.floor(undi * 100) % 3) : "";
            const warna = acak() < 0.14 ? opsi.neon[Math.floor(acak() * opsi.neon.length)] : opsi.jendela;
            isi += '<rect class="jendela ' + kelas + '" x="' + (g.x + 4 + c * 9) + '" y="' + (y + 8 + r * 11) + '" width="3.4" height="4.6" fill="' + warna + '" opacity="' + (0.35 + acak() * 0.55).toFixed(2) + '"/>';
          }
        }
      }
      /* papan reklame */
      if (g.tanda) {
        const sx = g.x + 4, sy = y + 12 + Math.floor(acak() * Math.max(1, g.tinggi - 60));
        const sw = Math.min(g.lebar - 8, 26 + Math.floor(acak() * 22));
        const warna = opsi.neon[Math.floor(acak() * opsi.neon.length)];
        isi += '<rect class="tanda" x="' + sx + '" y="' + sy + '" width="' + sw + '" height="6" rx="1" fill="' + warna + '" opacity=".75"/>';
        isi += '<rect x="' + sx + '" y="' + sy + '" width="' + sw + '" height="6" rx="1" fill="none" stroke="' + warna + '" stroke-width=".6" opacity=".9"/>';
      }
    });

    return (
      '<svg class="kota-svg" viewBox="0 0 ' + TILE * 2 + " " + TINGGI + '" preserveAspectRatio="xMinYMax slice" aria-hidden="true">' +
      '<g>' + isi + "</g>" +
      '<g transform="translate(' + TILE + ',0)">' + isi + "</g>" +
      "</svg>"
    );
  }

  /* ---------- bintang ---------- */
  /* Kanvas tetap 1000×620 dengan slice, supaya bintang bulat (tidak
     gepeng) walau lapisnya melebar mengikuti layar. */
  function bintang() {
    const acak = rng(77);
    let isi = "";
    for (let i = 0; i < 64; i++) {
      const x = acak() * 1000;
      const y = acak() * 620;
      const r = 0.7 + acak() * 1.7;
      const kelas = "b" + (1 + Math.floor(acak() * 3));
      isi += '<circle class="bintang ' + kelas + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(2) + '"/>';
    }
    return (
      '<svg class="bintang-baris" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' +
      isi + "</svg>"
    );
  }

  /* ---------- hujan ---------- */
  function hujan() {
    const acak = rng(303);
    let isi = "";
    for (let i = 0; i < 26; i++) {
      const x = acak() * 100;
      isi += '<i style="left:' + x.toFixed(2) + "%;animation-duration:" + (1.1 + acak() * 1.6).toFixed(2) +
        "s;animation-delay:-" + (acak() * 3).toFixed(2) + "s;opacity:" + (0.12 + acak() * 0.22).toFixed(2) + '"></i>';
    }
    return '<div class="hujan" aria-hidden="true">' + isi + "</div>";
  }

  /* ---------- kendaraan terbang ---------- */
  function kendaraan() {
    const acak = rng(505);
    let isi = "";
    for (let i = 0; i < 5; i++) {
      const atas = 12 + acak() * 44;
      const dur = 18 + acak() * 24;
      const tunda = -acak() * 34;
      const warna = acak() < 0.55 ? "#22d3ee" : "#ff2d95";
      const lebar = 14 + Math.floor(acak() * 12);
      isi += '<i style="top:' + atas.toFixed(1) + "%;width:" + lebar + "px;background:" + warna +
        ";box-shadow:0 0 4px " + warna + ",0 0 11px " + warna +
        ";animation-duration:" + dur.toFixed(1) + "s;animation-delay:" + tunda.toFixed(1) + "s;opacity:" +
        (0.5 + acak() * 0.4).toFixed(2) + '"></i>';
    }
    return '<div class="kendaraan" aria-hidden="true">' + isi + "</div>";
  }


  /* ---------- kanvas neon: debu data, jaringan node, garis pindai, paket cepat ---------- */
  function mulaiNeon(wadah) {
    const kanvas = wadah.querySelector(".kota-neon");
    if (!kanvas || !kanvas.getContext) return;
    if (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = kanvas.getContext("2d");
    const WARNA = { sian: "34,211,238", pink: "255,45,149", ungu: "139,92,246", mint: "46,230,168", perak: "207,230,255" };
    const KUNCI = ["sian", "sian", "pink", "ungu", "mint"];
    const sprite = {};
    Object.keys(WARNA).forEach((k) => {
      const s = document.createElement("canvas"); s.width = s.height = 32;
      const g = s.getContext("2d");
      const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(" + WARNA[k] + ",1)");
      gr.addColorStop(0.3, "rgba(" + WARNA[k] + ",.5)");
      gr.addColorStop(1, "rgba(" + WARNA[k] + ",0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
      sprite[k] = s;
    });
    let W = 0, H = 0, butir = [], bintang = [], paket = [], raf = 0, lalu = 0, sapu = -0.2, sisaPaket = 2200, hidup = true;
    const acak = (a, b) => a + Math.random() * (b - a);

    function ukur() {
      W = global.innerWidth; H = global.innerHeight;
      const dpr = Math.min(global.devicePixelRatio || 1, W < 700 ? 1 : 1.25);
      kanvas.width = Math.round(W * dpr); kanvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(38, Math.round(W / 38));
      butir = [];
      for (let i = 0; i < n; i++) {
        butir.push({
          x: acak(0, W), y: acak(0, H),
          vx: acak(-0.14, 0.14), vy: -acak(0.08, 0.34),
          ukuran: acak(5, 14), alfa: acak(0.2, 0.55),
          fase: acak(0, 6.28), kunci: KUNCI[Math.floor(Math.random() * KUNCI.length)],
          node: i < 12 && W >= 700
        });
      }
      bintang = [];
      const nb = Math.min(26, Math.round(W / 52));
      for (let i = 0; i < nb; i++) {
        bintang.push({
          x: acak(0, W), y: acak(0, H * 0.55),
          ukuran: acak(4, 9), fase: acak(0, 6.28),
          kunci: Math.random() < 0.7 ? "perak" : "sian"
        });
      }
      paket = [];
    }

    function langkah(dt) {
      for (let i = 0; i < bintang.length; i++) bintang[i].fase += 0.028 * dt;
      for (let i = 0; i < butir.length; i++) {
        const b = butir[i];
        b.x += b.vx * dt; b.y += b.vy * dt; b.fase += 0.022 * dt;
        if (b.y < -14) { b.y = H + 14; b.x = acak(0, W); }
        if (b.x < -14) b.x = W + 14; else if (b.x > W + 14) b.x = -14;
      }
      sapu += 0.0065 * dt;
      if (sapu > 1.6) sapu = -0.2;
      sisaPaket -= dt * 16.67;
      if (sisaPaket <= 0 && paket.length < 2) {
        sisaPaket = acak(3800, 8200);
        const kiri = Math.random() < 0.5;
        paket.push({
          x: kiri ? -60 : W + 60, y: acak(H * 0.05, H * 0.5),
          vx: (kiri ? 1 : -1) * acak(9, 14), vy: acak(-1.4, 1.6), hidup: 1,
          warna: Math.random() < 0.6 ? "34,211,238" : "255,45,149"
        });
      }
      for (let i = paket.length - 1; i >= 0; i--) {
        const p = paket[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.hidup -= 0.014 * dt;
        if (p.hidup <= 0 || p.x < -160 || p.x > W + 160) paket.splice(i, 1);
      }
    }

    function gambar() {
      ctx.clearRect(0, 0, W, H);
      /* garis pindai hologram: satu gradien tipis, bukan lapisan penuh */
      const ys = sapu * H;
      if (ys > -30 && ys < H + 30) {
        const gs = ctx.createLinearGradient(0, ys - 26, 0, ys + 26);
        gs.addColorStop(0, "rgba(34,211,238,0)");
        gs.addColorStop(0.5, "rgba(34,211,238,.10)");
        gs.addColorStop(1, "rgba(34,211,238,0)");
        ctx.fillStyle = gs;
        ctx.fillRect(0, ys - 26, W, 52);
        ctx.fillStyle = "rgba(34,211,238,.2)";
        ctx.fillRect(0, ys, W, 1);
      }
      for (let i = 0; i < bintang.length; i++) {
        const st = bintang[i];
        const al = 0.3 + 0.45 * Math.sin(st.fase);
        if (al <= 0.03) continue;
        ctx.globalAlpha = al;
        const s = st.ukuran;
        ctx.drawImage(sprite[st.kunci], st.x - s / 2, st.y - s / 2, s, s);
      }
      /* jaringan data antar node yang berdekatan */
      ctx.lineWidth = 0.8;
      for (let i = 0; i < butir.length; i++) {
        const a = butir[i]; if (!a.node) continue;
        for (let j = i + 1; j < butir.length; j++) {
          const b = butir[j]; if (!b.node) continue;
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 19000) continue;
          const al = (1 - d2 / 19000) * 0.26;
          ctx.strokeStyle = "rgba(34,211,238," + al.toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      for (let i = 0; i < butir.length; i++) {
        const b = butir[i];
        const al = b.alfa * (0.55 + 0.45 * Math.sin(b.fase));
        if (al <= 0.02) continue;
        ctx.globalAlpha = al;
        const s = b.ukuran;
        ctx.drawImage(sprite[b.kunci], b.x - s / 2, b.y - s / 2, s, s);
      }
      for (let i = 0; i < paket.length; i++) {
        const p = paket[i];
        const ex = p.x - p.vx * 7, ey = p.y - p.vy * 7;
        const gr = ctx.createLinearGradient(p.x, p.y, ex, ey);
        gr.addColorStop(0, "rgba(" + p.warna + "," + (0.85 * p.hidup).toFixed(3) + ")");
        gr.addColorStop(1, "rgba(" + p.warna + ",0)");
        ctx.globalAlpha = 1; ctx.strokeStyle = gr; ctx.lineCap = "round"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ex, ey); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function bingkai(now) {
      if (!hidup) { raf = 0; return; }
      raf = requestAnimationFrame(bingkai);
      if (!kanvas.getClientRects().length) return;
      if (now - lalu < 33) return;
      const dt = Math.min(3, (now - lalu) / 16.67);
      lalu = now;
      langkah(dt);
      gambar();
    }

    ukur();
    lalu = performance.now();
    raf = requestAnimationFrame(bingkai);
    global.addEventListener("resize", () => { clearTimeout(ukur._t); ukur._t = setTimeout(ukur, 180); });
    document.addEventListener("visibilitychange", () => {
      hidup = !document.hidden;
      if (hidup && !raf) { lalu = performance.now(); raf = requestAnimationFrame(bingkai); }
    });
  }

  function pasang() {
    const wadah = document.getElementById("kota");
    if (!wadah) return;

    wadah.innerHTML =
      '<div class="kota-langit"></div>' +
      bintang() +
      '<div class="kota-bulan" aria-hidden="true"></div>' +
      '<div class="kota-lapis" data-lapis="jauh">' +
        lapis({ bibit: 11, minTinggi: 90, maksTinggi: 210, warna: "#0b1226", jendela: null, peluangNyala: 0, peluangTanda: 0.04, neon: ["#1b3a5c"] }) +
      "</div>" +
      '<div class="kota-lapis" data-lapis="tengah">' +
        lapis({ bibit: 23, minTinggi: 130, maksTinggi: 290, warna: "#0a1020", jendela: "#3a6a94", peluangNyala: 0.19, peluangTanda: 0.16, neon: ["#22d3ee", "#7c5cff", "#ff2d95"] }) +
      "</div>" +
      '<div class="kota-lapis" data-lapis="dekat">' +
        lapis({ bibit: 41, minTinggi: 170, maksTinggi: 360, warna: "#070c1a", jendela: "#4b83ad", peluangNyala: 0.26, peluangTanda: 0.24, neon: ["#22d3ee", "#ff2d95", "#ffb020", "#2ee6a8"] }) +
      "</div>" +
      kendaraan() +
      hujan() +
      '<div class="kota-kabut"></div>' +
      '<canvas class="kota-neon" id="kotaNeon" aria-hidden="true"></canvas>';

    mulaiNeon(wadah);

    /* sorot kartu mengikuti penunjuk */
    let kartuAktif = null, mx = 0, my = 0, mintaSorot = false;
    const pasangSorot = () => {
      mintaSorot = false;
      if (!kartuAktif) return;
      const r = kartuAktif.getBoundingClientRect();
      kartuAktif.style.setProperty("--mx", (mx - r.left).toFixed(0) + "px");
      kartuAktif.style.setProperty("--my", (my - r.top).toFixed(0) + "px");
    };
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      kartuAktif = e.target && e.target.closest ? e.target.closest(".kartu") : null;
      if (!kartuAktif) return;
      mx = e.clientX; my = e.clientY;
      if (!mintaSorot) { mintaSorot = true; requestAnimationFrame(pasangSorot); }
    }, { passive: true });

    /* parallax halus saat menggulir */
    let minta = false;
    const geser = () => {
      minta = false;
      const y = global.scrollY || 0;
      const daftar = wadah.querySelectorAll(".kota-lapis");
      const faktor = [0.02, 0.05, 0.09];
      daftar.forEach((el, i) => {
        el.style.setProperty("--par", (y * faktor[i]).toFixed(1) + "px");
      });
    };
    global.addEventListener("scroll", () => {
      if (minta) return;
      minta = true;
      requestAnimationFrame(geser);
    }, { passive: true });
  }

  global.Kota = { pasang };
})(typeof window !== "undefined" ? window : globalThis);

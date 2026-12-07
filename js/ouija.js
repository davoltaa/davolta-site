/* Ouija: Hayalet Avı. Evde Phasmophobia'daki 30 hayaletten biri var; kanıt yok (EMF, ruh kutusu, yazı yok).
   Oyuncu tahtadan soru sorar ve masadaki eşyalarla deneme yapar. Hayalet ayak sesi ritmiyle hızını, İngilizce adıyla cinsiyetini,
   davranışlarıyla kimliğini ele verir. 10 soru hakkı (Kolay 12) + tahmin hakkı. Tahta SVG ile çizilir; planşet harf harf yazar. */
(function () {
  const $ = (s) => document.querySelector(s);
  const Ses = window.OuijaSes;
  const AZ = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  let akil = 100, bitti = false, avda = false, basladi = false;
  // Metinler js/ouija-metin.js içinde; dil sayfanın lang özelliğinden seçilir, yoksa Türkçe.
  const MT = window.OUIJA_METIN, DIL = MT[(document.documentElement.lang || "tr").slice(0, 2)] ? (document.documentElement.lang || "tr").slice(0, 2) : "tr";
  const M = (k, v) => { const s = MT[DIL][k] != null ? MT[DIL][k] : MT.tr[k]; return typeof s === "string" && v ? s.replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : "")) : s; };

  /* ---------- Türkçe katlama ---------- */
  const katla = (s) => String(s || "").toLocaleLowerCase("tr").replace(/[çğıöşü]/g, (c) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" }[c])).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ?]/g, " ").replace(/\s+/g, " ").trim();
  const BUYUK = (s) => s.toLocaleUpperCase("tr");

  /* ---------- Tahta ---------- */
  const tahta = $("#tahta"), POS = {};
  const S1 = "ABCÇDEFGĞHIİJKLM".split(""), S2 = "NOÖPQRSŞTUÜVWXYZ".split(""), RAK = "1234567890".split("");
  function el(ad, at, ic) { const e = document.createElementNS(NS, ad); for (const k in at) e.setAttribute(k, at[k]); if (ic != null) e.textContent = ic; return e; }
  function tahtaCiz() {
    const d = el("defs", {});
    d.innerHTML = `<radialGradient id="tZemin" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#d9b77c"/><stop offset=".55" stop-color="#b48a4f"/><stop offset="1" stop-color="#6e4a22"/></radialGradient>
      <filter id="tDoku" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .22" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .15  0 0 0 0 .05  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      <filter id="tLeke"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .1  0 0 0 0 0  0 0 0 -1.6 1.05"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      <filter id="harfIsik" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    tahta.appendChild(d);
    tahta.appendChild(el("rect", { x: 6, y: 6, width: 988, height: 648, rx: 42, fill: "#2a1709" }));
    tahta.appendChild(el("rect", { x: 14, y: 14, width: 972, height: 632, rx: 36, fill: "url(#tZemin)" }));
    tahta.appendChild(el("rect", { x: 14, y: 14, width: 972, height: 632, rx: 36, fill: "#fff", filter: "url(#tDoku)" }));
    tahta.appendChild(el("rect", { x: 14, y: 14, width: 972, height: 632, rx: 36, fill: "#000", filter: "url(#tLeke)", opacity: ".5" }));
    tahta.appendChild(el("rect", { x: 34, y: 34, width: 932, height: 592, rx: 24, fill: "none", stroke: "#3b220d", "stroke-width": 3 }));
    tahta.appendChild(el("rect", { x: 44, y: 44, width: 912, height: 572, rx: 18, fill: "none", stroke: "#3b220d", "stroke-width": 1.2, "stroke-dasharray": "2 6" }));
    const g = el("g", { fill: "#24130596", stroke: "none" });
    // Köşe süsleri: güneş (sol), hilal (sağ), göz (orta üst)
    const gunes = el("g", { transform: "translate(132 120)" });
    gunes.appendChild(el("circle", { r: 26, fill: "none", stroke: "#2b170a", "stroke-width": 3 }));
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r1 = 33, r2 = i % 2 ? 44 : 52; gunes.appendChild(el("line", { x1: Math.cos(a) * r1, y1: Math.sin(a) * r1, x2: Math.cos(a) * r2, y2: Math.sin(a) * r2, stroke: "#2b170a", "stroke-width": 3, "stroke-linecap": "round" })); }
    gunes.appendChild(el("path", { d: "M-10 -4 q4 -4 8 0 M2 -4 q4 -4 8 0 M-8 10 q8 6 16 0", stroke: "#2b170a", "stroke-width": 2.5, fill: "none", "stroke-linecap": "round" }));
    g.appendChild(gunes);
    const ay = el("g", { transform: "translate(868 120)" });
    ay.appendChild(el("path", { d: "M14 -38 A40 40 0 1 0 14 38 A30 30 0 1 1 14 -38Z", fill: "#2b170a" }));
    [[34, -30], [46, 6], [30, 30]].forEach(([x, y]) => ay.appendChild(el("path", { d: `M${x} ${y - 6} l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z`, fill: "#2b170a" })));
    g.appendChild(ay);
    tahta.appendChild(g);
    const yazi = (x, y, t, o) => { const e = el("text", Object.assign({ x, y, "text-anchor": "middle", "dominant-baseline": "central", class: "th" }, o || {}), t); tahta.appendChild(e); return e; };
    POS["#E"] = { x: 262, y: 116, el: yazi(262, 116, M("tahtaEvet"), { class: "th kelime" }) };
    POS["#H"] = { x: 722, y: 116, el: yazi(722, 116, M("tahtaHayir"), { class: "th kelime" }) };
    // Harf yayları
    // Geniş harflere (M, W, Q…) daha çok, ince harflere (I, J) daha az yer: harfler birbirine değmez.
    const genislik = (h) => (h === "Q" ? 1.75 : "MW".includes(h) ? 1.45 : "OÖGĞCÇDNXHUÜVA".includes(h) ? 1.12 : "Iİ".includes(h) ? 0.7 : h === "J" ? 0.8 : 1);
    const yay = (dizi, r, a1, a2, cy, sinif) => { const w = dizi.map(genislik), top = w.reduce((s, x) => s + x, 0) - (w[0] + w[w.length - 1]) / 2; let birikim = 0; dizi.forEach((h, i) => {
      if (i) birikim += (w[i - 1] + w[i]) / 2;
      const a = a1 + ((a2 - a1) * birikim) / top, rad = (a * Math.PI) / 180, x = 500 + Math.cos(rad) * r, y = cy + Math.sin(rad) * r;
      const e = yazi(x, y, h, { class: "th " + sinif, transform: `rotate(${a + 90} ${x} ${y})` }); POS[h] = { x, y, el: e };
    }); };
    yay(S1, 640, 232, 308, 865, "harf");
    yay(S2, 531, 226, 314, 851, "harf");
    RAK.forEach((h, i) => { const x = 275 + i * 50, y = 500; POS[h] = { x, y, el: yazi(x, y, h, { class: "th rakam" }) }; });
    POS["#V"] = { x: 500, y: 566, el: yazi(500, 566, M("tahtaElveda"), { class: "th kelime" }) };
    yazi(500, 604, M("tahtaImza"), { class: "th imza" });
    POS["#O"] = { x: 500, y: 410 };
  }
  tahtaCiz();

  /* ---------- Planşet ---------- */
  const pl = $("#plansat"), kapEl = $("#tahtaKap");
  let px = 500, py = 410, pAci = -4;
  function plYerlestir(x, y, aci) {
    // Tahta ve planşet aynı (3B eğik) kutunun içinde: dönüşümden etkilenmeyen yerel ölçü kullanılır.
    const s = kapEl.offsetWidth / 1000;
    const w = 150 * s, h = w * (190 / 160);
    pl.style.width = w + "px"; pl.style.height = h + "px";
    pl.style.transform = `translate(${x * s - w / 2}px, ${y * s - h * (62 / 190)}px) rotate(${aci}deg)`;
  }
  addEventListener("resize", () => plYerlestir(px, py, pAci));
  requestAnimationFrame(() => plYerlestir(px, py, pAci));
  let titreme = 0;
  function git(x, y, sure) {
    return new Promise((bitir) => {
      const x0 = px, y0 = py, a0 = pAci, dx = x - x0, dy = y - y0, mesafe = Math.hypot(dx, dy);
      if (AZ) { px = x; py = y; plYerlestir(px, py, pAci); bitir(); return; }
      sure = sure || Math.max(380, Math.min(1100, 260 + mesafe * 1.5));
      const sap = (Math.random() - 0.5) * Math.min(160, mesafe * 0.45), nx = -dy / (mesafe || 1), ny = dx / (mesafe || 1);
      const cx = x0 + dx / 2 + nx * sap, cy = y0 + dy / 2 + ny * sap, a1 = (x - 500) / 30 + (Math.random() - 0.5) * 8;
      const t0 = performance.now(); let onceX = x0, onceY = y0, onceT = t0;
      (function ad(t) {
        let u = Math.min(1, (t - t0) / sure); const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        const bx = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * cx + e * e * x, by = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * cy + e * e * y;
        const tit = titreme ? (Math.random() - 0.5) * titreme : 0;
        px = bx + tit; py = by + tit; pAci = a0 + (a1 - a0) * e;
        plYerlestir(px, py, pAci);
        const dt = Math.max(1, t - onceT); Ses.surtunme(Math.hypot(px - onceX, py - onceY) / dt); onceX = px; onceY = py; onceT = t;
        if (u < 1) requestAnimationFrame(ad); else { Ses.surtunme(0); bitir(); }
      })(t0);
    });
  }
  async function daire(r, tur) {
    const cx = px, cy = py - r;
    for (let i = 1; i <= 16 * tur; i++) { const a = Math.PI / 2 + (i / 16) * Math.PI * 2; await git(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 70); }
  }
  let yaziyor = false;
  const serit = $("#serit");
  async function yaz(metin, o) {
    o = o || {}; yaziyor = true; serit.textContent = ""; serit.classList.remove("bitti", "durum");
    const hiz = o.hiz || 1, dur = (o.dur || 380) / hiz;
    const parca = metin === M("tahtaEvet") ? ["#E"] : metin === M("tahtaHayir") ? ["#H"] : metin === M("tahtaElveda") ? ["#V"] : [...metin];
    let yazilan = "";
    for (const c of parca) {
      if (c === " ") { yazilan += " "; serit.textContent = yazilan; await git(500 + (Math.random() - 0.5) * 60, 410 + (Math.random() - 0.5) * 30, 420 / hiz); await bekle(160 / hiz); continue; }
      const p = POS[c]; if (!p) continue;
      await git(p.x, p.y, o.hizli ? 260 : undefined);
      Ses.tik(); p.el && p.el.classList.add("yan");
      yazilan += c.length > 1 ? { "#E": M("tahtaEvet"), "#H": M("tahtaHayir"), "#V": M("tahtaElveda") }[c] : c; serit.textContent = yazilan;
      await bekle(dur); p.el && setTimeout(() => p.el.classList.remove("yan"), 500);
    }
    serit.classList.add("bitti");
    if (!o.kal) { await bekle(240); await git(500 + (Math.random() - 0.5) * 40, 410 + (Math.random() - 0.5) * 20, 900); }
    yaziyor = false;
    return yazilan;
  }

  /* ---------- Işık, mumlar, sarsıntı ---------- */
  const mumEl = [...document.querySelectorAll(".mum")], isik = $("#isik"), oda = $("#oda");
  let mumlar = [true, true];
  function mumSondur(i, kalici) { if (!mumlar[i]) return; mumlar[i] = false; mumEl[i].classList.add("sondu"); Ses.mum(); if (!kalici) setTimeout(() => mumYak(i), 3500 + Math.random() * 3000); }
  function mumYak(i) { if (bitti && !avda) return; mumlar[i] = true; mumEl[i].classList.remove("sondu"); }
  (function titret() {
    const yanan = mumlar.filter(Boolean).length, t = performance.now() / 1000;
    const f = 0.06 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 13.1 + 1) + (Math.random() - 0.5) * 0.05;
    isik.style.opacity = String(Math.min(0.97, 0.2 + (2 - yanan) * 0.33 + f + (1 - akil / 100) * 0.12));
    if (!AZ || Math.random() < 0.1) requestAnimationFrame(titret); else setTimeout(titret, 400);
  })();
  function sars(guc) { if (AZ || !$("#aniKorku").checked) return; oda.style.setProperty("--sars", (guc || 1) + "px"); oda.classList.remove("sarsil"); void oda.offsetWidth; oda.classList.add("sarsil"); }

  /* ================= HAYALET AVI ================= */
  // Hayalet verisi doğrudan rehberden: /phasmophobia/veri-hayalet.js (window.PH). Burada sadece oyun kuralları var.
  const HY = window.PH.hayaletler, HID = Object.fromEntries(HY.map((h) => [h.id, h]));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bugun = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
  const gunNo = (s) => Math.floor((Date.parse(s + "T00:00:00Z") - Date.parse("2026-12-01T00:00:00Z")) / 86400000) + 1;
  function rng(t) { return () => { t |= 0; t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
  function karistir(dizi, tohum) { const a = [...dizi], r = rng(tohum); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const sec = (a, r) => a[Math.floor((r || Math.random)() * a.length)];

  const MODLAR = { kolay: { ad: M("zorlukKolay"), soru: 12, tahmin: 2, kat: 0.5 }, normal: { ad: M("zorlukNormal"), soru: 10, tahmin: 2, kat: 1 }, kabus: { ad: M("zorlukKabus"), soru: 10, tahmin: 1, kat: 2 } };
  // İngilizce isimler (Phasmo'daki gibi); cinsiyeti açık olanlar. Tahtada Q, W, X de var.
  const ISIM_K = ["MARY", "ELLEN", "SARAH", "EMILY", "ANNA", "ROSE", "LUCY", "GRACE", "CLARA", "JANE", "ALICE", "HELEN", "EDITH", "MARTHA", "RUTH", "ELIZABETH", "WENDY", "WINIFRED", "ROXANNE"];
  const ISIM_E = ["JOHN", "PETER", "JAMES", "ROBERT", "THOMAS", "GEORGE", "HENRY", "ARTHUR", "CHARLES", "FRANK", "SAMUEL", "DAVID", "MICHAEL", "PAUL", "RICHARD", "WILLIAM", "WALTER", "EDWARD", "MAX"];
  const ODALAR = M("tahtaOdalar");
  const KADIN_HEP = new Set(["banshee", "dayan"]);

  // Sorular: sor = tahtaya, yap = masadaki eylem. Hepsi 1 hak yer.
  const SORULAR = {
    hiz: { ad: M("q_hiz"), em: "👣", tur: "sor" },
    gor: { ad: M("q_gor"), em: "👁️", tur: "sor" },
    yakin: { ad: M("q_yakin"), em: "🫣", tur: "sor" },
    isim: { ad: M("q_isim"), em: "🗣️", tur: "sor" },
    yas: { ad: M("q_yas"), em: "🔢", tur: "sor" },
    nerede: { ad: M("q_nerede"), em: "🧭", tur: "sor" },
    esik: { ad: M("q_esik"), em: "🩸", tur: "sor" },
    dinle: { ad: M("q_dinle"), em: "👂", tur: "sor" },
    gorun: { ad: M("q_gorun"), em: "👻", tur: "sor" },
    tutsu: { ad: M("q_tutsu"), em: "🌿", tur: "yap" },
    tuz: { ad: M("q_tuz"), em: "🧂", tur: "yap" },
    isik: { ad: M("q_isik"), em: "💡", tur: "yap" },
    mum: { ad: M("q_mum"), em: "🕯️", tur: "yap" },
    sigorta: { ad: M("q_sigorta"), em: "🔌", tur: "yap" },
    radyo: { ad: M("q_radyo"), em: "📻", tur: "yap" },
    esya: { ad: M("q_esya"), em: "🧸", tur: "yap" },
    kapi: { ad: M("q_kapi"), em: "🚪", tur: "yap" },
    foto: { ad: M("q_foto"), em: "📷", tur: "yap" },
    konus: { ad: M("q_konus"), em: "📢", tur: "yap" },
    kos: { ad: M("q_kos"), em: "🏃", tur: "yap" },
    dolap: { ad: M("q_dolap"), em: "🗄️", tur: "yap" },
    bekle: { ad: M("q_bekle"), em: "⏳", tur: "yap" },
    kamera: { ad: M("q_kamera"), em: "📹", tur: "yap" },
  };
  const KLIP = new Set(["hiz", "gor", "yakin", "kos"]);
  // Kâbus'ta özel tepkiler %35 ihtimalle gelmez; o zaman sıradan cevap verilir.
  const SIRADAN = { dinle: "_", gorun: "_", tutsu: "90", tuz: "basti", isik: "_", mum: "_", sigorta: "_", radyo: "_", esya: "tek", kapi: "_", foto: "var", konus: "_", dolap: "gecti", bekle: "olay", kamera: "yok" };

  let ayar = { zorluk: "normal", mod: "rastgele" };
  let H = null, D = null, rnd = Math.random, kalanSoru = 10, kalanTahmin = 2, tahminNo = 0, soruNo = 0, mesgul = false;
  let kullanilan = [], gozlem = [], isaret = {}, sonKlip = null;

  /* ---------- Davranış kuralları (sayılar sitedeki Phasmo rehberiyle aynı) ---------- */
  const etkin = () => (H.id === "mimic" ? D.taklit : H.id);
  const hantuHiz = (c) => (c >= 15 ? 1.4 : c >= 12 ? 1.75 : c >= 9 ? 2.1 : c >= 6 ? 2.3 : c >= 3 ? 2.4 : c > 0 ? 2.5 : 2.7);
  function taban(g, S, an) {
    switch (g) {
      case "revenant": return 1.0;
      case "hantu": return hantuHiz(S.sicaklik);
      case "twins": return S.twins;
      case "moroi": return 1.5 + 0.75 * Math.max(0, Math.min(1, (45 - S.akil) / 40));
      case "deildegast": return Math.max(0.4, 3 - 0.1 * S.esya);
      case "thaye": return Math.max(1, 2.75 - 0.175 * S.yas);
      case "gallu": return S.gallu === "ofkeli" ? 1.955 : S.gallu === "yorgun" ? 1.36 : 1.7;
      case "dayan": return an.hareket ? 2.25 : 1.2;
      case "obambo": return S.obambo ? 1.955 : 1.445;
      default: { const h = HID[g]; return h && h.ms && h.ms.tur === "sabit" ? h.ms.v[0] : 1.7; }
    }
  }
  const GORUS_YOK = new Set(HY.filter((h) => h.gorus === false).map((h) => h.id));
  // an: { d: uzaklık (m), los: görüş süresi (sn, -1 = görmüyor), hareket, kos, t }
  function hiz(g, S, an) {
    if (g === "revenant") return an.los >= 0 ? 3 : 1;
    if (g === "deogen") { const d = an.d; return d >= 5.3 ? 3 : d >= 4.5 ? 2.4 : d >= 3.5 ? 1.2 : d >= 2.4 ? 0.6 : 0.4; }
    if (g === "jinn" && S.sigorta && an.los >= 0 && an.d > 3) return 2.5;
    if (g === "raiju" && S.elektronik) return 2.5;
    if (g === "kormos" && an.kos) return Math.min(3.65, 2.2 + 0.25 * an.t);
    const b = taban(g, S, an);
    if (GORUS_YOK.has(g) || an.los < 0) return b;
    return b * (1 + Math.min(0.65, (g === "aswang" ? 0.075 : 0.025) * an.los));
  }
  const bpm = (v) => (60 * v) / (1 - 0.075 * v);
  function esikHesap(g, S) {
    switch (g) {
      case "onryo": return S.mum ? 40 : 60; // rehber: yakında yanan alev varsa %40
      case "mare": return S.isik ? 40 : 60;
      case "yokai": return S.konustu ? 80 : 50;
      case "raiju": return S.elektronik ? 65 : 50;
      case "thaye": return Math.max(14, 74 - 6 * S.yas);
      case "gallu": return S.gallu === "ofkeli" ? 60 : S.gallu === "yorgun" ? 40 : 50;
      case "dayan": return S.hareket ? 65 : 45;
      case "obambo": return S.obambo ? 65 : 10;
      case "kormos": return S.kos ? 70 : 50;
      default: { const h = HID[g]; return h && h.av.length === 1 ? h.av[0] : 50; }
    }
  }
  function imzaHesap(tip, g, S) {
    switch (tip) {
      case "esik": return String(esikHesap(g, S));
      case "dinle": return g === "banshee" ? "feryat" : g === "myling" ? "fisilti" : g === "deogen" ? "nefes" : "_";
      case "gorun": return g === "oni" ? "uzun" : g === "phantom" ? "zor" : g === "obake" ? "sekil" : "_";
      case "tutsu": return g === "yurei" ? "oda" : g === "gallu" && S.gallu === "normal" ? "ofke" : String(HID[g].tutsu || 90);
      case "tuz": return g === "wraith" ? "basmadi" : g === "gallu" ? (S.gallu === "normal" ? "ofke" : S.gallu === "ofkeli" ? "basmadi" : "basti") : "basti";
      case "isik": return g === "mare" ? "kapatti" : "_";
      case "mum": return g === "onryo" ? "sondurdu" : "_";
      case "sigorta": return S.sigorta && g === "hantu" ? "buhar" : "_";
      case "radyo": return !S.elektronik && g === "raiju" ? "cizirti" : "_";
      case "esya": return g === "poltergeist" ? "coklu" : "tek";
      case "kapi": return g === "yurei" ? "carpti" : g === "twins" ? "iki" : "_";
      case "foto": return g === "phantom" ? "yok" : "var";
      case "konus": return g === "yokai" ? "ofke" : "_";
      case "dolap": return g === "aswang" ? "bitti" : g === "deogen" ? "dogrudan" : "gecti";
      case "bekle": return g === "shade" ? "sessiz" : "olay";
      // Kanıtsız modda bile Mimic hayalet küresi (ghost orb) bırakır: gerçek oyundaki tek kesin işareti.
      case "kamera": return g === "mimic" ? "orb" : "yok";
    }
    return "_";
  }
  function anlik(hareket) {
    return { sigorta: D.sigorta, isik: D.isik, elektronik: D.elektronik, sicaklik: D.sicaklik, esya: D.esya, yas: D.yas, gallu: D.gallu,
      obambo: Math.floor(soruNo / 3) % 2 === 1, twins: D.twins, akil, konustu: D.konustu, kos: soruNo - D.kosSon <= 1, hareket: !!hareket, mum: mumlar.some(Boolean) };
  }

  /* ---------- Ayak sesi kayıtları ---------- */
  const DT = 0.1;
  const SENARYO = {
    hiz: { d0: 15, los: -1, sure: 7, yaklas: false },
    gor: { d0: 22, los: 2, sure: 9, yaklas: true },
    yakin: { d0: 9, los: 0, sure: 9, yaklas: true },
    kos: { d0: 20, los: -1, sure: 7, yaklas: "kormos", kos: true },
    av: { d0: 16, los: 3, sure: 10, yaklas: true },
  };
  function motor(g, S, tur) {
    const sc = SENARYO[tur], yaklas = sc.yaklas === true || sc.yaklas === g; let d = sc.d0, faz = 0.7, i = 0;
    return function (hareket) {
      const t = i * DT, los = sc.los >= 0 && t >= sc.los - 1e-9 ? t - sc.los : -1;
      const v = hiz(g, S, { d, los, hareket: sc.kos ? true : hareket, kos: !!sc.kos, t });
      faz += (bpm(v) / 60) * DT; let adim = false; if (faz >= 1) { faz -= 1; adim = true; }
      if (yaklas) d = Math.max(0.5, d - v * DT);
      i++;
      return { t, v, d, los, adim, son: i * DT >= sc.sure - 1e-9 };
    };
  }
  function simule(g, S, tur, har) {
    const m = motor(g, S, tur), orn = []; let k = 0, r;
    do { r = m(har[k] || false); if (k % 5 === 0) orn.push(r.v); k++; } while (!r.son);
    return orn;
  }
  let sonHareket = 0, kosuyor = false;
  addEventListener("pointermove", () => { sonHareket = performance.now(); }, { passive: true });
  const adimKutu = $("#adimlar"), adimNokta = $("#adimNokta"), adimHiz = $("#adimHiz");
  function adimCal(e) {
    if (e.gordu) { Ses.gordu(); adimKutu.classList.add("gordu"); return; }
    if (e.ses <= 0) return;
    Ses.adim(e.ses, e.pan, e.yanki);
    adimNokta.style.setProperty("--g", (0.35 + e.ses * 0.65).toFixed(2));
    adimNokta.classList.remove("vur"); void adimNokta.offsetWidth; adimNokta.classList.add("vur");
  }
  const f1 = (v) => v.toFixed(v < 1 ? 1 : 2).replace(/0$/, "").replace(".", ",");
  function oynat(g, S, tur, o) {
    o = o || {};
    return new Promise((bitir) => {
      const m = motor(g, S, tur), har = [], orn = [], olay = [], pan = (Math.random() - 0.5) * 1.4, t0 = performance.now(); let k = 0, gordu = false;
      adimKutu.hidden = false; adimKutu.classList.remove("gordu"); adimHiz.textContent = ""; ritimSifirla();
      const iv = setInterval(() => {
        const h = kosuyor || performance.now() - sonHareket < 300; har.push(h);
        const r = m(h);
        if (k % 5 === 0) orn.push(r.v);
        if (r.los >= 0 && !gordu) { gordu = true; const e = { ms: performance.now() - t0, gordu: true }; olay.push(e); adimCal(e); if (!o.av) { serit.classList.remove("durum"); serit.textContent = M("seniGordu"); } }
        if (r.adim) {
          let ses = Math.max(0.07, Math.min(1, 1 - r.d / 24));
          if (o.av && g === "myling") ses = r.d < 12 ? ses * 0.35 : 0;
          const e = { ms: performance.now() - t0, ses, pan: pan * Math.min(1, r.d / 12), yanki: 0.12 + r.d / 30 };
          olay.push(e); adimCal(e);
        }
        if (ayar.zorluk === "kolay") adimHiz.textContent = M("hizBirim", { v: f1(r.v), bpm: Math.round(bpm(r.v)) });
        k++;
        if (r.son) { clearInterval(iv); setTimeout(() => { adimKutu.hidden = true; }, 500); bitir({ orn, har, olay }); }
      }, DT * 1000);
    });
  }
  function tekrarCal(olay) {
    if (mesgul || !olay) return; mesgul = true; kilit(true); ritimSifirla();
    adimKutu.hidden = false; adimKutu.classList.remove("gordu"); adimHiz.textContent = M("tekrarYazi");
    olay.forEach((e) => setTimeout(() => adimCal(e), e.ms));
    const son = olay.length ? olay[olay.length - 1].ms : 0;
    setTimeout(() => { adimKutu.hidden = true; mesgul = false; kilit(false); }, son + 700);
  }
  /* Ritim tutma (gerçek oyuncuların BPM yöntemi): her ayak sesinde dokun, son dokunuşların aralığından hız hesaplanır.
     bpm(v) = 60v / (1 − 0,075v)  →  v = b / (60 + 0,075b) */
  const ritimBtn = $("#ritimBtn"); let ritim = [];
  const bpmdenHiz = (b) => b / (60 + 0.075 * b);
  function ritimSifirla() { ritim = []; ritimBtn.hidden = ayar.zorluk === "kolay"; ritimBtn.textContent = M("ritimDugme"); }
  function ritimTahmin() {
    if (ritim.length < 3) return null;
    const ara = ritim.slice(-5).map((t, i, a) => (i ? t - a[i - 1] : 0)).slice(1).sort((a, b) => a - b), orta = ara[Math.floor(ara.length / 2)];
    if (!(orta > 120 && orta < 3000)) return null;
    const b = 60000 / orta; return { v: bpmdenHiz(b), b };
  }
  function ritimVur() {
    if (adimKutu.hidden || ritimBtn.hidden) return;
    ritim.push(performance.now()); if (ritim.length > 12) ritim.shift();
    const t = ritimTahmin(); ritimBtn.textContent = t ? `🥁 ≈${f1(t.v)} m/s` : "🥁 " + "•".repeat(ritim.length);
    ritimBtn.classList.remove("vur"); void ritimBtn.offsetWidth; ritimBtn.classList.add("vur");
  }
  const ritimMetin = () => { const t = ritimTahmin(); return t ? M("ritimSonuc", { v: f1(t.v), bpm: Math.round(t.b) }) : ""; };
  ritimBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); ritimVur(); });
  ritimBtn.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ritimVur(); } });
  addEventListener("keydown", (e) => {
    if (e.code !== "Space" || adimKutu.hidden || ritimBtn.hidden || !saklanKutu.hidden || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    e.preventDefault(); if (!e.repeat) ritimVur();
  });
  // Referans ayak sesleri: hak yemez, sadece kulağı alıştırır.
  function refCal(v) {
    if (mesgul || bitti || avda || !basladi) return; mesgul = true; kilit(true); ritimSifirla();
    adimKutu.hidden = false; adimKutu.classList.remove("gordu"); adimHiz.textContent = `${f1(v)} m/s · ${Math.round(bpm(v))} BPM`;
    const ara = 60000 / bpm(v), n = 8;
    for (let i = 0; i < n; i++) setTimeout(() => adimCal({ ses: 0.6, pan: 0, yanki: 0.3 }), 300 + i * ara);
    setTimeout(() => { adimKutu.hidden = true; mesgul = false; kilit(false); }, 300 + n * ara + 500);
  }
  $("#refList").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) refCal(+b.dataset.v); });
  function hizOzet(orn) {
    const a = orn[0], b = orn[orn.length - 1], en = Math.max(...orn), az = Math.min(...orn);
    if (en - az < 0.05) return M("hizSabit", { v: f1(a), bpm: Math.round(bpm(a)) });
    return M("hizDegisken", { a: f1(a), b: f1(b) }) + (en > b + 0.1 ? M("hizEnHizli", { v: f1(en) }) : "") + (az < Math.min(a, b) - 0.1 ? M("hizEnYavas", { v: f1(az) }) : "");
  }

  /* ---------- Silüet, buhar, flaş ---------- */
  const siluet = $("#siluet");
  async function siluetDizi(dizi) { for (const [ac, kapa, baska] of dizi) { siluet.classList.add("gor"); siluet.classList.toggle("baska", !!baska); await bekle(ac); siluet.classList.remove("gor"); await bekle(kapa); } siluet.classList.remove("baska"); }
  async function siluetAv(g, ms) {
    const p = g === "oni" ? 0.64 : g === "phantom" ? 0.12 : 0.31, son = performance.now() + ms;
    while (performance.now() < son && avda) { const gor = Math.random() < p; siluet.classList.toggle("gor", gor); siluet.classList.toggle("baska", gor && g === "obake" && Math.random() < 0.3); await bekle(g === "phantom" ? 900 : 380); }
    siluet.classList.remove("gor", "baska");
  }
  function flas() { const f = $("#flas"); f.classList.remove("ac"); void f.offsetWidth; f.classList.add("ac"); }

  /* ---------- Tur kurulumu ---------- */
  function turKur() {
    const no = gunNo(bugun()); let tohum;
    if (ayar.mod === "gunun") { const tur = Math.floor((no - 1) / HY.length), sira = karistir(HY.map((h) => h.id), 4243 + tur * 9973); H = HID[sira[(no - 1) % HY.length]]; tohum = no * 7919 + 17; }
    else { H = HY[Math.floor(Math.random() * HY.length)]; tohum = Math.floor(Math.random() * 1e9); }
    rnd = rng(tohum);
    const kadin = KADIN_HEP.has(H.id) ? true : rnd() < 0.5;
    D = { kadin, isim: sec(kadin ? ISIM_K : ISIM_E, rnd), yasTaban: 9 + Math.floor(rnd() * 70), oda: sec(ODALAR, rnd),
      sigorta: true, isik: false, elektronik: false, sicaklik: 15, esya: 0, yas: 0, gallu: "normal", twins: 1.5, konustu: false, kosSon: -9, sonAv: -9, alev: 0,
      taklit: null, oncekiYas: null, oncekiYasSeviye: 0, oncekiOda: null };
    if (H.id === "mimic") D.taklit = taklitSec();
    const Mo = MODLAR[ayar.zorluk]; kalanSoru = Mo.soru; kalanTahmin = Mo.tahmin;
  }
  function taklitSec() { const yasak = new Set(["mimic", D.taklit, ...(D.kadin ? [] : ["banshee", "dayan"])]); return sec(HY.filter((h) => !yasak.has(h.id)), rnd).id; }

  /* ---------- Gösterge ---------- */
  function hudGuncelle() {
    $("#akilYaz").textContent = Math.max(0, Math.round(akil)); $("#akilBar").style.width = Math.max(0, akil) + "%";
    $("#akilYaz").parentElement.classList.toggle("dusuk", akil < 35);
    $("#hakYaz").textContent = kalanSoru; $("#tahminYaz").textContent = kalanTahmin; $("#isiYaz").textContent = Math.round(D.sicaklik) + "°C";
    Ses.gerilim(Math.min(0.95, (100 - akil) / 120 + (avda ? 0.5 : 0)));
  }
  function kilit(v) { document.querySelectorAll("#sorList button, #yapList button, #tahminBtn, #tekrarBtn, #sorBtn, #mikBtn").forEach((b) => (b.disabled = v)); girdi.disabled = v; if (!v) $("#tekrarBtn").disabled = !sonKlip; }
  // Sıra: önce tahtaya sorulanlar, sonra masadakiler. Yayın modunda numaralar bu sıradan gelir.
  const SIRA = [...Object.keys(SORULAR).filter((k) => SORULAR[k].tur === "sor"), ...Object.keys(SORULAR).filter((k) => SORULAR[k].tur === "yap")];
  let yayin = false;
  function cipCiz() {
    const yap = (id) => { const q = SORULAR[id]; const ad = id === "sigorta" ? (D && !D.sigorta ? M("q_sigortaAc") : q.ad) : id === "radyo" ? (D && D.elektronik ? M("q_radyoKaldir") : q.ad) : q.ad; return `<button type="button" data-q="${id}">${yayin ? `<b class="no">${SIRA.indexOf(id) + 1}</b>` : ""}<span aria-hidden="true">${q.em}</span> ${esc(ad)}</button>`; };
    $("#sorList").innerHTML = SIRA.filter((k) => SORULAR[k].tur === "sor").map(yap).join("");
    $("#yapList").innerHTML = SIRA.filter((k) => SORULAR[k].tur === "yap").map(yap).join("");
  }
  const duyur = (m) => { $("#duyuru").textContent = m; };

  /* ---------- Defter ve adaylar ---------- */
  function defterEkle(em, soru, cevap, olay) {
    const li = document.createElement("li");
    li.innerHTML = `<span class="d-s"></span><b class="d-c"></b>`;
    li.querySelector(".d-s").textContent = `${em} ${soru}`; li.querySelector(".d-c").textContent = cevap;
    if (olay) { const b = document.createElement("button"); b.type = "button"; b.className = "d-tekrar"; b.textContent = M("defterDinle"); b.addEventListener("click", () => tekrarCal(olay)); li.appendChild(b); }
    $("#defterListe").appendChild(li); $("#defterListe").scrollTop = 1e6;
    duyur(`${soru}: ${cevap}`);
  }
  function uyar(g, o) {
    if (g === "mimic") return true;
    switch (o.tip) {
      case "isim": return !KADIN_HEP.has(g) || o.imza === "K";
      case "yas": return o.imza === "*" || o.imza === (g === "thaye" && o.S.yas > o.oncekiSeviye ? "artti" : "ayni");
      case "nerede": return o.imza === "*" || g !== "goryo" || o.imza === "ayni";
      case "hiz": case "gor": case "yakin": case "kos": case "av": {
        if (o.tip === "av" && o.neden === "akil" && esikHesap(g, o.S) < o.akil) return false;
        const secenek = g === "twins" ? [1.5, 1.9] : [o.S.twins];
        return secenek.some((tw) => { const s = simule(g, Object.assign({}, o.S, { twins: tw }), o.tip, o.har); return s.length === o.orn.length && s.every((v, i) => Math.abs(v - o.orn[i]) <= 0.12); });
      }
      default: return imzaHesap(o.tip, g, o.S) === o.imza;
    }
  }
  // Kolay: uymayan hayalet elenir. Mimic her şeyi taklit edebildiği için sadece kamera küre göstermezse elenir.
  const uyumlu = (g) => gozlem.every((o) => uyar(g, o));
  function otoElendi(g) {
    if (ayar.zorluk !== "kolay") return false;
    if (g === "mimic") return gozlem.some((o) => o.tip === "kamera" && o.imza === "yok");
    return !uyumlu(g);
  }
  /* Davranış işaretleri (Phasmo günlüğü gibi): ✓ yaptı = bu davranışı yapabilen hayaletler kalır; ✗ yapmadı = yapanlar elenir.
     Üçüncü alan true ise sadece ✓ verilebilir (koşullu ya da geniş davranış). Mimic taklit edebildiği için hiç elenmez. */
  const TUM = HY.map((h) => h.id), haric = (...x) => TUM.filter((i) => !x.includes(i));
  const NORMAL_HIZ = HY.filter((h) => h.ms && h.ms.tur === "sabit" && h.ms.v[0] === 1.7).map((h) => h.id);
  const DAVRANIS = [
    ["erkek", haric("banshee", "dayan"), true],
    ["yavas", ["revenant", "hantu", "twins", "moroi", "aswang", "gallu", "dayan", "obambo", "deogen", "deildegast", "thaye"], true],
    ["normal", NORMAL_HIZ.concat(["jinn", "raiju", "gallu", "hantu", "kormos", "moroi", "thaye", "deildegast"]), true],
    ["hizli", ["twins", "gallu", "dayan", "obambo", "moroi", "hantu", "raiju", "deogen", "thaye", "deildegast", "kormos"], true],
    ["hizlanmadi", ["hantu", "thaye", "deildegast", "deogen"]], ["aninda", ["revenant", "jinn"]], ["ivme", ["aswang"]], ["yakinYavas", ["deogen", "jinn"]],
    ["yas", ["thaye"]], ["oda", haric("goryo"), true],
    ["feryat", ["banshee"]], ["fisilti", ["myling"]], ["nefes", ["deogen"]],
    ["uzun", ["oni"]], ["zor", ["phantom"]], ["sekil", ["obake"]],
    ["tutsu180", ["spirit"]], ["tutsu60", ["demon"]], ["odaya", ["yurei"]], ["hirladi", ["gallu"]],
    ["tuz", ["wraith", "gallu"]], ["isik", ["mare"]], ["mum", ["onryo"]], ["buhar", ["hantu"]], ["radyo", ["raiju"]],
    ["esya", ["poltergeist"]], ["kapi", ["yurei"]], ["iki", ["twins"]], ["konus", ["yokai"]], ["kos", ["kormos"]],
    ["orb", ["mimic"]], ["dolapBitti", ["aswang"]], ["dolapDogrudan", ["deogen"]], ["sustu", ["shade"]],
    ["erkenAv", ["demon", "yokai", "thaye", "raiju", "dayan", "obambo", "kormos", "mare", "onryo", "gallu"], true], ["avSessiz", ["myling"]],
  ];
  const davranis = {};
  function isaretElendi(g) {
    if (isaret[g] === "x") return true;
    if (g === "mimic") return davranis.orb === "hayir" && ayar.zorluk !== "kabus";
    return DAVRANIS.some(([id, set]) => (davranis[id] === "evet" && !set.includes(g)) || (davranis[id] === "hayir" && ayar.zorluk !== "kabus" && set.includes(g)));
  }
  const elendi = (g) => otoElendi(g) || isaretElendi(g);
  function davranisCiz() {
    $("#davranisNot").textContent = M(ayar.zorluk === "kabus" ? "davranisNotKabus" : "davranisNot");
    $("#davranisList").innerHTML = DAVRANIS.map(([id]) => { const d = davranis[id]; return `<button type="button" data-d="${id}" class="${d || ""}" aria-pressed="${d ? "true" : "false"}">${d === "evet" ? "✓ " : d === "hayir" ? "✗ " : ""}${esc(M("d_" + id))}</button>`; }).join("");
  }
  $("#davranisList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]"); if (!b) return;
    const id = b.dataset.d, iki = DAVRANIS.find((x) => x[0] === id)[2], d = davranis[id];
    davranis[id] = !d ? "evet" : d === "evet" && !iki ? "hayir" : ""; davranisCiz(); adayCiz();
  });
  function adayCiz() {
    const sirali = [...HY].sort((a, b) => a.ad.localeCompare(b.ad, "en"));
    const kalan = sirali.filter((h) => !elendi(h.id)).length;
    $("#adayNot").textContent = M(ayar.zorluk === "kolay" ? "adayKolay" : ayar.zorluk === "normal" ? "adayNormal" : "adayKabus", { n: kalan });
    $("#adayIzgara").innerHTML = sirali.map((h) => `<button type="button" data-h="${esc(h.id)}" class="${elendi(h.id) ? "ele" : ""} ${isaret[h.id] || ""}">${esc(h.ad.replace("The ", ""))}</button>`).join("");
  }
  $("#adayIzgara").addEventListener("click", (e) => {
    const b = e.target.closest("[data-h]"); if (!b) return;
    const s = isaret[b.dataset.h]; isaret[b.dataset.h] = !s ? "x" : s === "x" ? "ok" : ""; adayCiz();
  });

  /* ---------- Soru akışı ---------- */
  const girdi = $("#soruGir");
  async function dusun(ms) { titreme = 0.7; await daire(14, 1); titreme = 0; if (ms) await bekle(ms); }
  async function sor(tip) {
    if (mesgul || bitti || avda || !basladi) return;
    const q = SORULAR[tip]; if (!q) return;
    if (kalanSoru <= 0) { tahminAc(true); return; }
    mesgul = true; kilit(true);
    kalanSoru--; kullanilan.push(q.em);
    D.twins = rnd() < 0.5 ? 1.5 : 1.9;
    akil = Math.max(0, akil - (q.tur === "sor" ? 7 : 5)); hudGuncelle();
    const g = etkin();
    const c = KLIP.has(tip) ? await klipSor(tip, g) : await normalSor(tip, g);
    if (!["isim", "yas", "nerede", "esik"].includes(tip)) yazi(`${q.em} ${c.metin}`);
    defterEkle(q.em, q.ad, c.metin, c.olay);
    if (c.obs) gozlem.push(Object.assign({ tip }, c.obs));
    if (c.olay) { sonKlip = c.olay; }
    durumGuncelle(tip, c.imza, g);
    hudGuncelle(); cipCiz(); adayCiz();
    if (tip === "mum" && c.imza === "sondurdu" && D.alev % 3 === 0 && !avYok) { await bekle(500); await av("alev"); }
    else await avKontrol();
    if (!bitti && kalanSoru <= 0) { await bekle(700); mesgul = false; tahminAc(true); return; }
    mesgul = false; if (!bitti) kilit(false);
  }
  function durumGuncelle(tip, imza, g) {
    if ((tip === "tutsu" || tip === "tuz") && D.gallu !== "ofkeli") D.gallu = D.gallu === "normal" ? "ofkeli" : "normal";
    if (tip === "isik") { if (imza !== "kapatti") { D.isik = true; oda.classList.add("lamba"); } D.esya += 1; }
    if (tip === "sigorta") { D.sigorta = !D.sigorta; D.esya += 1; if (!D.sigorta) { D.isik = false; oda.classList.remove("lamba"); } oda.classList.toggle("elektriksiz", !D.sigorta); }
    if (tip === "radyo") { D.elektronik = !D.elektronik; $("#radyo").hidden = !D.elektronik; }
    if (tip === "esya") D.esya += 10;
    if (tip === "konus") D.konustu = true;
    if (tip === "kos") D.kosSon = soruNo;
    if (tip === "mum" && imza === "sondurdu") D.alev++;
    if (tip === "bekle") D.yas = Math.min(10, D.yas + 1);
    // Her soruda zaman geçer
    soruNo++;
    D.yas = Math.min(10, D.yas + 1);
    D.sicaklik = D.sigorta ? Math.min(15, D.sicaklik + 4) : Math.max(1, D.sicaklik - 4);
    if (H.id === "mimic" && soruNo % 2 === 0) D.taklit = taklitSec();
  }
  async function klipSor(tip, g) {
    const ipucu = M({ hiz: "klipHiz", gor: "klipGor", yakin: "klipYakin", kos: "klipKos" }[tip]);
    yazi(ipucu);
    await bekle(900);
    const S = anlik(false), r = await oynat(g, S, tip);
    serit.textContent = "";
    const metin = ayar.zorluk === "kolay" ? hizOzet(r.orn) : M("klipDinledin") + ritimMetin();
    return { metin, imza: "klip", olay: r.olay, obs: { S, orn: r.orn, har: r.har } };
  }
  async function normalSor(tip, g) {
    let S = anlik(false);
    if (tip === "isim") { await dusun(300); await yaz(D.isim); return { metin: D.isim, imza: D.kadin ? "K" : "E", obs: { imza: D.kadin ? "K" : "E" } }; }
    if (tip === "yas") {
      await dusun(300); const yas = g === "thaye" ? D.yasTaban + 7 * D.yas : D.yasTaban;
      const imza = D.oncekiYas == null ? "*" : yas > D.oncekiYas ? "artti" : "ayni", obs = { S, imza, oncekiSeviye: D.oncekiYasSeviye };
      D.oncekiYas = yas; D.oncekiYasSeviye = D.yas;
      await yaz(String(yas)); return { metin: String(yas), imza, obs };
    }
    if (tip === "nerede") {
      await dusun(300); const yer = g === "goryo" ? D.oda : rnd() < 0.2 ? D.oda : sec(ODALAR, rnd);
      const imza = D.oncekiOda == null ? "*" : yer === D.oncekiOda ? "ayni" : "farkli"; D.oncekiOda = yer;
      await yaz(yer); return { metin: yer, imza, obs: { imza } };
    }
    if (tip === "esik") {
      yazi(M("plansetTitriyor"));
      const t0 = performance.now(); await dusun(400); S = anlik(sonHareket > t0);
      const e = String(esikHesap(g, S)); await yaz(e);
      return { metin: M("esikCevap", { e }), imza: e, obs: { S, imza: e } };
    }
    let imza = imzaHesap(tip, tip === "kamera" ? H.id : g, S); // küre taklit değil, Mimic'in kendisinden gelir
    if (ayar.zorluk === "kabus" && imza !== SIRADAN[tip] && rnd() < 0.35) imza = SIRADAN[tip];
    const metin = await sunum(tip, imza);
    return { metin, imza, obs: { S, imza } };
  }
  const yazi = (m) => { serit.textContent = m; serit.classList.add("bitti", "durum"); };
  async function sunum(tip, imza) {
    switch (tip) {
      case "dinle":
        yazi(M("dinleBasla")); await bekle(1300);
        if (imza === "feryat") { Ses.feryat(); await bekle(2600); return M("dinleFeryat"); }
        if (imza === "fisilti") { for (let i = 0; i < 3; i++) { Ses.fisilti(); await bekle(950); } await bekle(400); return M("dinleFisilti"); }
        if (imza === "nefes") { Ses.nefes(); await bekle(4800); return M("dinleNefes"); }
        Ses.gicirti(); await bekle(1900); return M("dinleSiradan");
      case "gorun":
        yazi(M("gorunBasla")); await bekle(900);
        if (imza === "uzun") { await siluetDizi([[2600, 250], [1900, 0]]); return M("gorunUzun"); }
        if (imza === "zor") { await bekle(1200); await siluetDizi([[170, 0]]); await bekle(900); return M("gorunZor"); }
        if (imza === "sekil") { await siluetDizi([[800, 120], [900, 0, true], [500, 0]]); return M("gorunSekil"); }
        await siluetDizi([[380, 520], [320, 620], [420, 0]]); return M("gorunSiradan");
      case "tutsu":
        yazi(M("tutsuBasla")); oda.classList.add("tutsu"); await bekle(1100);
        if (imza === "ofke") { Ses.hirlama(); sars(3); await bekle(900); }
        await yaz(imza === "oda" ? M("tahtaOdamda") : imza === "ofke" ? "90" : imza); oda.classList.remove("tutsu");
        return imza === "oda" ? M("tutsuOda") : imza === "ofke" ? M("tutsuOfke") : +imza > 90 ? M("tutsu180", { sn: imza }) : +imza < 90 ? M("tutsu60", { sn: imza }) : M("tutsuSiradan");
      case "tuz":
        yazi(M("tuzBasla")); await bekle(1200); Ses.adim(0.5, 0, 0.3); await bekle(520); Ses.adim(0.55, 0, 0.3); await bekle(900);
        if (imza === "ofke") { Ses.hirlama(); sars(3); await bekle(1200); return M("tuzOfke"); }
        return imza === "basmadi" ? M("tuzBasmadi") : M("tuzBasti");
      case "isik":
        yazi(M("isikBasla")); oda.classList.add("lamba"); await bekle(1300);
        if (imza === "kapatti") { Ses.ampul(); oda.classList.remove("lamba"); sars(2); await bekle(900); return M("isikKapatti"); }
        await bekle(900); return M("isikYanik");
      case "mum":
        yazi(M("mumBasla")); await bekle(1500);
        if (imza === "sondurdu") { mumSondur(Math.random() < 0.5 ? 0 : 1); await bekle(900); return M("mumSondu"); }
        await bekle(800); return M("mumYaniyor");
      case "sigorta":
        if (!D.sigorta) { yazi(M("sigortaAcildi")); await bekle(1400); return M("sigortaAcikCevap"); }
        yazi(M("sigortaKapandi")); oda.classList.add("elektriksiz"); await bekle(1500);
        if (imza === "buhar") { $("#buhar").classList.add("var"); await bekle(2800); $("#buhar").classList.remove("var"); return M("sigortaBuhar"); }
        await bekle(700); return M("sigortaSiradan");
      case "radyo":
        if (D.elektronik) { yazi(M("radyoKaldirildi")); await bekle(1100); return M("radyoYok"); }
        yazi(M("radyoBirakti")); $("#radyo").hidden = false; await bekle(1300);
        if (imza === "cizirti") { Ses.radyo(2.4, 0.22); sars(1); await bekle(2600); return M("radyoCizirti"); }
        Ses.radyo(0.4, 0.04); await bekle(1000); return M("radyoSakin");
      case "esya":
        yazi(M("esyaBasla")); await bekle(1400);
        if (imza === "coklu") { for (const p of [-0.8, 0.5, -0.2, 0.9]) { Ses.dusme(p); await bekle(90); } sars(5); akil = Math.max(0, akil - 6); hudGuncelle(); await bekle(1000); return M("esyaCoklu"); }
        Ses.dusme(0.4); await bekle(1100); return M("esyaTek");
      case "kapi":
        yazi(M("kapiBasla")); await bekle(1300);
        if (imza === "carpti") { Ses.kapiCarp(0); sars(7); akil = Math.max(0, akil - 15); hudGuncelle(); await bekle(1000); return M("kapiCarpti"); }
        if (imza === "iki") { Ses.uzakTik(-0.9); await bekle(1400); Ses.uzakTik(0.9); await bekle(900); return M("kapiIki"); }
        Ses.gicirti(); await bekle(1800); return M("kapiSiradan");
      case "foto":
        yazi(M("fotoBasla")); siluet.classList.add("gor"); await bekle(900); Ses.flas(); flas(); await bekle(500);
        siluet.classList.remove("gor"); await bekle(700);
        return imza === "yok" ? M("fotoYok") : M("fotoVar");
      case "konus":
        yazi(M("konusBasla")); await bekle(1400);
        if (imza === "ofke") { Ses.hirlama(); sars(4); await bekle(1300); return M("konusOfke"); }
        await bekle(600); return M("konusSiradan");
      case "dolap": {
        yazi(M("dolapBasla")); oda.classList.add("dolap"); await bekle(700);
        const n = imza === "dogrudan" ? 6 : 5; for (let i = 0; i < n; i++) { Ses.adim(0.25 + i * 0.13, imza === "dogrudan" ? 0 : -0.6 + i * 0.3, 0.3); await bekle(imza === "dogrudan" ? 360 : 520); }
        if (imza === "gecti") for (let i = 0; i < 3; i++) { Ses.adim(0.5 - i * 0.15, 0.4 + i * 0.25, 0.4); await bekle(520); }
        else { await bekle(1600); }
        oda.classList.remove("dolap");
        return imza === "bitti" ? M("dolapBitti") : imza === "dogrudan" ? M("dolapDogrudan") : M("dolapGecti");
      }
      case "kamera":
        yazi(M("kameraBasla")); oda.classList.add("kamera"); Ses.radyo(0.5, 0.03); await bekle(1600);
        if (imza === "orb") { const k = $("#kure"); k.hidden = false; k.classList.remove("uc"); void k.offsetWidth; k.classList.add("uc"); await bekle(3200); k.hidden = true; oda.classList.remove("kamera"); return M("kameraOrb"); }
        await bekle(1800); oda.classList.remove("kamera"); return M("kameraYok");
      case "bekle":
        yazi(M("bekleBasla")); await bekle(2600);
        if (imza === "sessiz") { await bekle(800); return M("bekleSessiz"); }
        Ses.vurus(); sars(2); await bekle(1400); return M("bekleOlay");
    }
    return "";
  }

  /* ---------- Av ---------- */
  // Av her zaman sorunun cevabından SONRA gelir: cevap tahtada/defterde okunsun diye kısa bir ara verilir.
  let avYok = false; // sadece yerel test kancası açar/kapatır
  async function avKontrol() {
    if (bitti || avYok) return;
    const g = etkin(), S = anlik(false), esik = esikHesap(g, S);
    if (akil <= esik && soruNo - D.sonAv >= (g === "demon" ? 2 : 3) && rnd() < (akil <= 5 ? 0.8 : 0.42)) { await bekle(900); await av("akil", S); }
  }
  /* Avda saklanma: oyuncu ilk saniyelerde "dolaba saklan" ya da "kaç" der; seçmezse donup kalır.
     Kurallar rehberle uyumlu: Deogen saklandığın yeri bilir, Aswang dolaptakini öldüremez, Kormos koşanı duyar,
     yavaş hayaletten kaçılır, hızlısından kaçılmaz. Kaçarken kıpırdadığın için Dayan hızlanır (ayak sesine yansır). */
  const saklanKutu = $("#saklan");
  function saklanSor(ms) {
    return new Promise((bitir) => {
      let bitti_ = false, zam = 0; const sure = $("#saklanSure");
      const kapat = (ne) => { if (bitti_) return; bitti_ = true; clearTimeout(zam); saklanKutu.hidden = true; saklanKutu.onclick = null; if (ne === "kac") kosuyor = true; bitir(ne); };
      saklanKutu.hidden = false; sure.style.animation = "none"; void sure.offsetWidth; sure.style.animation = `saklanSure ${ms}ms linear forwards`;
      saklanKutu.onclick = (e) => { const b = e.target.closest("[data-s]"); if (b) kapat(b.dataset.s); };
      const ilk = saklanKutu.querySelector("[data-s]"); ilk && ilk.focus({ preventScroll: true });
      zam = setTimeout(() => kapat("yok"), ms);
      saklanSor.sec = kapat;
    });
  }
  function yakalanma(g, ne, orn) {
    const son = orn[orn.length - 1], kab = ayar.zorluk === "kabus" ? 0.08 : 0;
    if (ne === "dolap") return g === "deogen" ? 0.9 : g === "aswang" ? 0 : 0.12 + kab;
    if (ne === "kac") return Math.min(0.95, (son >= 2.5 ? 0.7 : son >= 1.9 ? 0.45 : son >= 1.5 ? 0.25 : 0.08) + (g === "kormos" ? 0.45 : 0) + kab);
    return (g === "deogen" ? 0.9 : 0.55) + kab;
  }
  let olu = false;
  async function av(neden, Sav) {
    avda = true; kilit(true);
    const g = etkin(), akilAn = akil, S = Sav || anlik(false);
    Ses.sessizlik(2.5); await bekle(600); mumSondur(0, true); await bekle(500); mumSondur(1, true);
    oda.classList.add("avda"); hudGuncelle(); titreme = 3;
    await yaz(neden === "alev" ? M("tahtaUcuncuAlev") : M("tahtaAv"), { hiz: 2, hizli: true, kal: true }); titreme = 0;
    yazi(M("avBasladi")); kosuyor = false;
    const secim = saklanSor(3200); await bekle(900);
    const gorsel = siluetAv(g, SENARYO.av.sure * 1000), r = await oynat(g, S, "av", { av: true });
    await gorsel;
    const ne = await secim; kosuyor = false;
    gozlem.push({ tip: "av", S, orn: r.orn, har: r.har, akil: akilAn, neden });
    D.sonAv = soruNo; if (D.gallu === "ofkeli") D.gallu = "yorgun";
    const ceza = ayar.zorluk === "kabus" ? 2 : 1; kalanSoru = Math.max(0, kalanSoru - ceza);
    const secimAd = M(ne === "dolap" ? "avSecimDolap" : ne === "kac" ? "avSecimKac" : "avSecimYok");
    const yakalandi = rnd() < yakalanma(g, ne, r.orn);
    let sonuc;
    if (yakalandi) {
      if ($("#aniKorku").checked) Ses.cigilik(true); sars(9); oda.classList.add("yakalandi"); setTimeout(() => oda.classList.remove("yakalandi"), 1800);
      if (ayar.zorluk === "kabus") { olu = true; kalanSoru = 0; sonuc = M("avOldun", { secim: secimAd }); }
      else { const ek = ayar.zorluk === "kolay" ? 1 : 2; kalanSoru = Math.max(0, kalanSoru - ek); akil = Math.max(0, akil - 25); sonuc = M("avYakalandi", { secim: secimAd, n: ek }); }
    } else sonuc = M("avKurtuldun", { secim: secimAd });
    if (ne === "dolap" && g === "deogen") sonuc = M("avDeogen") + " " + sonuc;
    if (ne === "dolap" && g === "aswang") sonuc = M("avAswangDolap") + " " + sonuc;
    oda.classList.remove("avda"); if (!olu) { mumYak(0); mumYak(1); } avda = false;
    yazi(yakalandi ? sonuc : M("avBitti"));
    defterEkle("🩸", neden === "alev" ? M("avAlev") : M("avAkil", { akil: Math.round(akilAn) }), (ayar.zorluk === "kolay" ? hizOzet(r.orn) + " · " : ritimMetin().trim() ? ritimMetin().trim() + " · " : "") + M("avCeza", { n: ceza }) + " · " + sonuc, r.olay);
    sonKlip = r.olay; hudGuncelle(); adayCiz();
  }

  /* ---------- Tahmin ---------- */
  function tahminAc(zorunlu) {
    if (bitti || (mesgul && !zorunlu)) return;
    const p = $("#tahminPerde"); p.hidden = false;
    $("#tahminAlt").textContent = zorunlu ? M("tahminZorunlu", { n: kalanTahmin }) : M("tahminHak", { n: kalanTahmin }) + (ayar.zorluk !== "kabus" && kalanTahmin === 2 ? M("tahminYarim") : "");
    $("#tahminVazgec").hidden = zorunlu;
    const sirali = [...HY].sort((a, b) => a.ad.localeCompare(b.ad, "en"));
    $("#tahminIzgara").innerHTML = sirali.map((h) => `<button type="button" data-t="${esc(h.id)}" class="${elendi(h.id) ? "ele" : ""} ${isaret[h.id] || ""}${D.yanlis && D.yanlis.includes(h.id) ? " yanlis" : ""}" ${D.yanlis && D.yanlis.includes(h.id) ? "disabled" : ""}>${esc(h.ad)}</button>`).join("");
  }
  $("#tahminIzgara").addEventListener("click", (e) => {
    const b = e.target.closest("[data-t]"); if (!b || b.disabled) return;
    tahminNo++; kalanTahmin--;
    if (b.dataset.t === H.id) { $("#tahminPerde").hidden = true; sonucAc(true); return; }
    D.yanlis = (D.yanlis || []).concat(b.dataset.t); isaret[b.dataset.t] = "x";
    if (kalanTahmin <= 0) { $("#tahminPerde").hidden = true; sonucAc(false); return; }
    hudGuncelle(); adayCiz(); tahminAc(kalanSoru <= 0);
    $("#tahminAlt").textContent = M("tahminYanlis", { ad: HID[b.dataset.t].ad }) + $("#tahminAlt").textContent;
  });
  $("#tahminVazgec").addEventListener("click", () => { $("#tahminPerde").hidden = true; });
  $("#tahminBtn").addEventListener("click", () => tahminAc(false));

  /* ---------- Sonuç, paylaşım, istatistik ---------- */
  function istatOku() { try { return JSON.parse(localStorage.getItem("ouija_avi") || "{}"); } catch (e) { return {}; } }
  function istatKaydet(kazandi, puan) {
    const s = istatOku(), gun = bugun(); s.oyun = (s.oyun || 0) + 1; if (kazandi) s.kazanc = (s.kazanc || 0) + 1; s.enIyi = Math.max(s.enIyi || 0, puan);
    if (ayar.mod === "gunun") {
      s.gunun = s.gunun || {}; if (!s.gunun[gun]) s.gunun[gun] = { puan, kazandi };
      const dun = new Date(Date.parse(gun) - 86400000).toISOString().slice(0, 10);
      s.seri = kazandi ? (s.sonGun === dun ? (s.seri || 0) + 1 : s.sonGun === gun ? s.seri || 1 : 1) : 0; s.enSeri = Math.max(s.enSeri || 0, s.seri); s.sonGun = gun;
    }
    try { localStorage.setItem("ouija_avi", JSON.stringify(s)); } catch (e) {}
  }
  // Koleksiyon: bulunan her hayalet bir kez sayılır (yerel, sadece bu tarayıcıda; sunucuya gitmez).
  function koleksiyonEkle(id) {
    const s = istatOku(); s.koleksiyon = s.koleksiyon && typeof s.koleksiyon === "object" ? s.koleksiyon : {};
    const yeni = !s.koleksiyon[id]; s.koleksiyon[id] = Math.min(9999, (+s.koleksiyon[id] || 0) + 1);
    try { localStorage.setItem("ouija_avi", JSON.stringify(s)); } catch (e) {}
    return yeni;
  }
  const koleksiyonSay = () => { const k = istatOku().koleksiyon || {}; return HY.filter((h) => k[h.id]).length; };
  function koleksiyonHtml(vurgu) {
    const k = istatOku().koleksiyon || {}, sirali = [...HY].sort((a, b) => a.ad.localeCompare(b.ad, "en"));
    return `<h3 class="d-baslik">${esc(M("koleksiyonBaslik", { n: koleksiyonSay() }))}</h3><div class="koleksiyon">${sirali.map((h) => `<span class="${k[h.id] ? "var" : ""}${h.id === vurgu ? " bu" : ""}">${k[h.id] ? esc(h.ad.replace("The ", "")) : "?"}</span>`).join("")}</div>`;
  }
  function sonucAc(kazandi) {
    bitti = true; basladi = false; kilit(true); Ses.gerilim(0);
    $("#hud").hidden = true; $("#soru").hidden = true; $("#defter").hidden = true;
    const Mo = MODLAR[ayar.zorluk], kullan = kullanilan.length;
    const puan = kazandi ? Math.round(((tahminNo === 1 ? 500 : 250) + kalanSoru * 100 + Math.round(akil)) * Mo.kat * (olu ? 0.5 : 1)) : 0;
    const yeni = kazandi && koleksiyonEkle(H.id);
    istatKaydet(kazandi, puan);
    const no = gunNo(bugun()), baslik = ayar.mod === "gunun" ? M("paylasBaslikGunun", { no }) : M("paylasBaslik");
    const s = $("#sonuc"); s.hidden = false;
    $("#sonucBaslik").textContent = M(kazandi ? "sonucBuldun" : "sonucOlmadi");
    $("#sonucAlt").innerHTML = M("sonucHayalet", { ad: esc(H.ad), koken: esc(H.koken), isim: esc(D.isim), taklit: H.id === "mimic" ? M("sonucTaklit", { ad: esc(HID[D.taklit].ad) }) : "" });
    const k = $("#puanKutu");
    k.innerHTML = `<p class="puan"><b>${puan}</b> ${esc(M("sonucPuan"))}</p><p class="d-not" style="margin-top:-6px">${esc(M("sonucDetay", { mod: Mo.ad, kullan, max: Mo.soru, akil: Math.round(akil) }))}${kazandi && tahminNo > 1 ? esc(M("sonucIkinci")) : ""}${olu ? esc(M("sonucOlu")) : ""}</p>
      ${yeni ? `<p class="yeni-kart">${esc(M("koleksiyonYeni", { ad: H.ad }))}</p>` : ""}
      <p class="hikaye">${esc(H.ozet)}</p>
      <h3 class="d-baslik">${esc(M("sonucGercek"))}</h3>
      <ul class="cevaplar">${(H.testler || []).slice(0, 2).map((t) => `<li><span>${esc(t)}</span></li>`).join("")}</ul>
      <div class="secenek"><button type="button" class="buyuk" id="paylasBtn">${esc(M("sonucPaylas"))}</button><button type="button" class="buyuk ikinci" id="yeniBtn">${esc(M("sonucYeni"))}</button></div>
      <p class="d-not"><a href="${esc(M("yolHayalet", { id: H.id }))}">${esc(M("sonucRehber", { ad: H.ad }))}</a>${H.video ? ` · <a href="https://www.youtube.com/watch?v=${encodeURIComponent(H.video)}" target="_blank" rel="noopener noreferrer">${esc(M("sonucVideo", { ad: H.ad }))}</a>` : ""} · <a href="${esc(M("yolRehber"))}">${esc(M("sonucTumRehber"))}</a> · <a href="${esc(M("yolSite"))}">${esc(M("sonucGeri"))}</a></p>
      ${koleksiyonHtml(H.id)}`;
    $("#yeniBtn").addEventListener("click", () => location.reload());
    $("#paylasBtn").addEventListener("click", async () => {
      const m = M("paylasMetin", { baslik, mod: Mo.ad, skor: kazandi ? kullan : "X", max: Mo.soru, emojiler: kullanilan.join(""), sonuc: (olu ? "💀" : "") + (kazandi ? "✅" : "❌"), akil: Math.round(akil), puan });
      try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text: m }); else { await navigator.clipboard.writeText(m); $("#paylasBtn").textContent = M("sonucKopyalandi"); } } catch (x) {}
    });
  }

  /* ---------- Yazılı ve sesli soru ---------- */
  const YAZI_SORU = ["elveda", "gor", "yakin", "hiz", "isim", "yas", "nerede", "esik"].map((k) => [k, new RegExp(M("re_" + k))]);
  const KENDILIGINDEN = M("tahtaKendiliginden");
  async function yaziSor(metin) {
    metin = String(metin || "").trim().slice(0, 80); if (!metin || mesgul || bitti || avda || !basladi) return;
    girdi.value = "";
    // Yayın modu: sohbetten gelen numara doğrudan o soruyu sorar ("7" ya da "#7").
    const no = yayin && /^#?\d{1,2}$/.test(metin) ? +metin.replace("#", "") : 0;
    if (no >= 1 && no <= SIRA.length) { sor(SIRA[no - 1]); return; }
    const k = katla(metin);
    const bul = YAZI_SORU.find(([, re]) => re.test(k));
    if (bul && bul[0] === "elveda") { tahminAc(false); return; }
    if (bul) { sor(bul[0]); return; }
    mesgul = true; kilit(true);
    const kaba = window.DV_KUFUR && window.DV_KUFUR.var(metin);
    await dusun(200); const c = kaba ? M("tahtaKaba") : sec(KENDILIGINDEN); await yaz(c);
    akil = Math.max(0, akil - (kaba ? 8 : 2)); hudGuncelle();
    defterEkle("✍️", metin, M("yaziHakGitmedi", { cevap: c, akil: kaba ? 8 : 2 }));
    mesgul = false; kilit(false); girdi.focus({ preventScroll: true });
  }
  $("#soru").addEventListener("submit", (e) => { e.preventDefault(); yaziSor(girdi.value); });
  $("#sorList").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (b) sor(b.dataset.q); });
  $("#yapList").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (b) sor(b.dataset.q); });
  $("#tekrarBtn").addEventListener("click", () => tekrarCal(sonKlip));

  // Pasif akıl kaybı: karanlıkta daha hızlı
  setInterval(() => { if (!basladi || bitti || avda) return; akil = Math.max(0, akil - (D.sigorta ? 0.4 : 1)); hudGuncelle(); }, 8000);

  /* ---------- Başlangıç ---------- */
  document.querySelectorAll("[data-m]").forEach((e) => { e.textContent = M(e.dataset.m); });
  document.querySelectorAll("[data-mh]").forEach((e) => { e.innerHTML = M(e.dataset.mh); }); // sadece kendi tablomuzdaki <b> gibi etiketler
  document.querySelectorAll("[data-mt]").forEach((e) => { e.title = M(e.dataset.mt); });
  document.querySelectorAll("[data-ma]").forEach((e) => { e.setAttribute("aria-label", M(e.dataset.ma)); });
  document.querySelectorAll("[data-mp]").forEach((e) => { e.placeholder = M(e.dataset.mp); });
  document.querySelectorAll("[data-zorluk]").forEach((b) => b.addEventListener("click", () => {
    ayar.zorluk = b.dataset.zorluk; document.querySelectorAll("[data-zorluk]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $("#zorlukNot").textContent = M({ kolay: "zorlukNotKolay", normal: "zorlukNotNormal", kabus: "zorlukNotKabus" }[ayar.zorluk]);
    try { localStorage.setItem("ouija_avi_zorluk", ayar.zorluk); } catch (e) {}
  }));
  (function () {
    let z = "normal"; try { z = localStorage.getItem("ouija_avi_zorluk") || "normal"; } catch (e) {}
    const b = document.querySelector(`[data-zorluk="${Object.prototype.hasOwnProperty.call(MODLAR, z) ? z : "normal"}"]`); b && b.click();
    const s = istatOku(), g = s.gunun && s.gunun[bugun()];
    if (s.oyun) $("#istatYaz").textContent = M("istat", { oyun: s.oyun, kazanc: s.kazanc || 0, enIyi: s.enIyi || 0 }) + (s.seri ? M("istatSeri", { seri: s.seri }) : "") + (g ? M("istatBugun", { sonuc: g.kazandi ? M("istatBugunPuan", { puan: g.puan }) : M("istatBugunYok") }) : "");
    const kn = koleksiyonSay(); if (kn) $("#istatYaz").textContent += " · " + M("koleksiyon", { n: kn });
    let y = false; try { y = localStorage.getItem("ouija_avi_yayin") === "1"; } catch (e) {}
    $("#yayinModu").checked = y;
  })();
  $("#yayinModu").addEventListener("change", (e) => { try { localStorage.setItem("ouija_avi_yayin", e.target.checked ? "1" : "0"); } catch (x) {} });

  // Ortam sesleri: soru arası sessizliklerde uzak gök gürültüsü ya da ahşap çatırtısı (hiçbir hayaletin işareti değil).
  let ortamZaman = 0;
  setInterval(() => {
    if (!basladi || bitti || avda || mesgul) { ortamZaman = Math.max(ortamZaman, performance.now() + 6000); return; }
    if (!ortamZaman) ortamZaman = performance.now() + 15000;
    if (performance.now() < ortamZaman) return;
    if (Math.random() < 0.45) Ses.gok(); else Ses.catirti(Math.random() * 1.6 - 0.8);
    ortamZaman = performance.now() + 22000 + Math.random() * 28000 - (100 - akil) * 80;
  }, 1000);
  document.querySelectorAll("[data-mod]").forEach((b) => b.addEventListener("click", async () => {
    ayar.mod = b.dataset.mod; turKur();
    yayin = $("#yayinModu").checked; oda.classList.toggle("yayin", yayin);
    Ses.baslat(); Ses.ac(Ses.acikMi()); $("#sesBtn").setAttribute("aria-pressed", Ses.acikMi());
    $("#giris").classList.add("kapan"); await bekle(AZ ? 50 : 1300); $("#giris").hidden = true;
    $("#hud").hidden = false; $("#soru").hidden = false; cipCiz(); davranisCiz(); adayCiz(); hudGuncelle();
    oda.scrollTop = 0; oda.scrollLeft = 0;
    plYerlestir(px, py, pAci);
    basladi = true; mesgul = true; kilit(true);
    await bekle(700); yazi(M("parmaklar")); await bekle(1600);
    await dusun(0); await yaz(M("tahtaBuradayim"), { hiz: 1.6 });
    defterEkle("🕯️", M("defterBasladi"), M("defterBasladiCevap", { n: MODLAR[ayar.zorluk].soru }));
    if (!istatOku().oyun) yazi(M("ipucuIlk"));
    mesgul = false; kilit(false);
  }));
  $("#sesBtn").addEventListener("click", () => { const v = !Ses.acikMi(); Ses.ac(v); $("#sesBtn").setAttribute("aria-pressed", v); });
  $("#defterBtn").addEventListener("click", () => { const d = $("#defter"), a = d.hidden; d.hidden = !a; $("#defterBtn").setAttribute("aria-expanded", a); if (a) adayCiz(); });

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    const mik = $("#mikBtn"); mik.hidden = false; let dinliyor = false, tan = null;
    mik.addEventListener("click", () => {
      if (dinliyor) { tan && tan.stop(); return; }
      tan = new SR(); tan.lang = DIL === "tr" ? "tr-TR" : DIL; tan.interimResults = true; tan.maxAlternatives = 1;
      tan.onresult = (e) => { const t = [...e.results].map((r) => r[0].transcript).join(" "); girdi.value = t; if (e.results[e.results.length - 1].isFinal) { tan.stop(); yaziSor(t); } };
      tan.onend = () => { dinliyor = false; mik.classList.remove("dinliyor"); };
      tan.onerror = () => { dinliyor = false; mik.classList.remove("dinliyor"); };
      dinliyor = true; mik.classList.add("dinliyor"); tan.start();
    });
  }
  // Test ve hata ayıklama için (konsoldan): sadece yerelde
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__ouijaAvi = { durum: () => ({ H, D, kalanSoru, gozlem: gozlem.length, mesgul, bitti }), kur: (id) => { H = HID[id]; D.kadin = KADIN_HEP.has(id) || D.kadin; D.isim = sec(D.kadin ? ISIM_K : ISIM_E, rnd); D.taklit = id === "mimic" ? taklitSec() : null; }, uyar, simule, imzaHesap, HY, sor, elendi, av, tahminAc, davranis, DAVRANIS, S: () => anlik(false), SORULAR, kalan: () => ({ soru: kalanSoru, tahmin: kalanTahmin, akil, bitti, avda, olu }), saklanSec: (ne) => saklanSor.sec && saklanSor.sec(ne), yakalanma, refCal, ritimVur, ritimTahmin, koleksiyonSay, SIRA, akilAyarla: (v) => { akil = v; }, avKapat: (v) => { avYok = !!v; } };
})();

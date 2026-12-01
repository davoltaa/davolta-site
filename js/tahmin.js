// Pikselli — günlük oyun tahmini. Cevap istemcide yok: her tahmin Worker'da (giris/tahmin.js) doğrulanır,
// sunucu sadece açılan seviyenin görselini ve oyun bitince cevabı verir.
// Girişsiz: durum localStorage'da. Kick ile girişli: durum sunucuda (cihazlar arası), bilince DavCoin.
(function () {
  "use strict";
  const API = "https://davolta-giris.davolta.workers.dev";
  // Arama: ad + baş harfler (gta, cod, rdr2, nfs, lol, cs2 gibi kısaltmalar da bulunsun)
  const kisa = (n) => n.split(" ").map((w) => (/^\d+$/.test(w) ? w : w[0])).join("");
  const LISTE = (window.TAHMIN_LISTE || []).map(([id, ad]) => { const n = norm(ad); return { id, ad, n, k: kisa(n) + " " + kisa(n.replace(/\b(the|of|a)\b/g, " ").replace(/\s+/g, " ").trim()) }; });
  const AD = Object.fromEntries(LISTE.map((o) => [o.id, o.ad]));
  const $ = (id) => document.getElementById(id);
  const cv = $("tCanvas"), ctx = cv.getContext("2d");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let D = null, secili = null, aktif = -1, bulunan = [], tabloT = "gunluk", tablo = null, mesgul = false, sayacT = 0;

  function norm(s) {
    return String(s).toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
      .normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();
  }

  // ---- Dil ----
  const S = {
    tr: {
      alt: "Günün oyununu bul. Her yanlış tahminde görsel biraz netleşir.", yukle: "Yükleniyor…", gonder: "Tahmin et", not: "Listeden bir oyun seç. Serbest yazı kabul edilmez.",
      ph: "Oyun adı yaz…", tablo: "Skor tablosu", t_gun: "Bugün", t_ay: "Bu ay", t_seri: "Seri", nasil: "Nasıl oynanır?",
      n1: "Her gün Türkiye saatiyle 00:00'da yeni oyun gelir; herkese aynı oyun çıkar.", n2: "6 tahmin hakkın var. Her yanlışta görsel biraz daha netleşir.",
      n3: "Tahmini listeden seçerek yaparsın. Yazmaya başla, öneriler çıksın.", n4: "Kick ile girersen bildiğinde DavCoin kazanırsın (az tahmin = çok coin), günlük ve aylık tabloya girersin, serin tutulur.",
      ana: "← Ana sayfa", telif: "Görseller Kick kategori kapaklarından; oyunlar sahiplerine aittir.",
      seviye: (k) => `Netlik ${k}/6`, yok: "Eşleşen oyun yok", bildin: "Bildin! 🎉", bilemedin: "Bu sefer olmadı", cevap: "Cevap", kopyala: "📋 Panoya kopyala", paylas: "Paylaş",
      kopyalandi: "Kopyalandı!", kopyaOlmadi: "Kopyalanamadı, metni elle seç.", sonraki: "Sonraki oyun", dun: (n, a) => `Dünkü (#${n}): ${a}`,
      coin: (c) => `+${c} DavCoin kazandın 🪙`, coinYok: "Bu oyunun coin'i zaten yazılmış.", davet: "<b>Kick ile gir:</b> bilirsen DavCoin kazan, tabloya ve seriye gir.", davetSon: "Coin ve tablo için Kick ile gir; yarınki oyun sayılsın.",
      gir: "Giriş yap", oynanan: "Oynanan", bilinen: "Bilinen %", seri: "Seri", enUzun: "En uzun",
      th_ad: "Oyuncu", th_den: "Tahmin", th_puan: "Puan", th_seri: "Seri", tbos: "Henüz kimse yok. İlk sen ol!", tYuklenmedi: "Tablo yüklenemedi.",
      kural: (o) => `Bilene coin: ${o.map((x, i) => `${i + 1}. tahmin ${x}`).join(" · ")}`, hata: "Bağlantı sorunu, bir daha dene.", sinir: "Bugünlük çok fazla tahmin denendi. Yarın gel!",
      hazir: "Bugünün oyunu hazırlanıyor, biraz sonra tekrar bak.", tekrar: "Tekrar dene", ayni: "Bunu zaten denedin.", secin: "Listeden bir oyun seç.",
    },
    en: {
      alt: "Guess today's game. Every wrong guess makes the picture a bit sharper.", yukle: "Loading…", gonder: "Guess", not: "Pick a game from the list. Free text isn't accepted.",
      ph: "Type a game name…", tablo: "Leaderboard", t_gun: "Today", t_ay: "This month", t_seri: "Streak", nasil: "How to play?",
      n1: "A new game every day at 00:00 Turkey time; everyone gets the same one.", n2: "You have 6 guesses. Each wrong guess sharpens the picture.",
      n3: "Guesses are picked from the list. Start typing to see suggestions.", n4: "Log in with Kick to earn DavCoin when you get it (fewer guesses = more coins), join the daily and monthly boards and keep a streak.",
      ana: "← Home", telif: "Images are Kick category covers; games belong to their owners.",
      seviye: (k) => `Clarity ${k}/6`, yok: "No matching game", bildin: "You got it! 🎉", bilemedin: "Not this time", cevap: "Answer", kopyala: "📋 Copy to clipboard", paylas: "Share",
      kopyalandi: "Copied!", kopyaOlmadi: "Couldn't copy, select the text manually.", sonraki: "Next game in", dun: (n, a) => `Yesterday (#${n}): ${a}`,
      coin: (c) => `+${c} DavCoin earned 🪙`, coinYok: "Coins for this game were already credited.", davet: "<b>Log in with Kick:</b> earn DavCoin, get on the board and keep a streak.", davetSon: "Log in with Kick for coins and the board; tomorrow's game will count.",
      gir: "Log in", oynanan: "Played", bilinen: "Win %", seri: "Streak", enUzun: "Best",
      th_ad: "Player", th_den: "Guesses", th_puan: "Points", th_seri: "Streak", tbos: "No one yet. Be the first!", tYuklenmedi: "Couldn't load the board.",
      kural: (o) => `Coins: ${o.map((x, i) => `guess ${i + 1}: ${x}`).join(" · ")}`, hata: "Connection problem, try again.", sinir: "Too many guesses today. Come back tomorrow!",
      hazir: "Today's game is being prepared, check back soon.", tekrar: "Try again", ayni: "You already tried that.", secin: "Pick a game from the list.",
    },
  };
  const dil = () => (document.documentElement.lang === "en" ? "en" : "tr");
  const t = (k, ...a) => { const v = S[dil()][k]; return typeof v === "function" ? v(...a) : v; };
  function dilUygula(l) {
    l = l === "en" ? "en" : "tr";
    document.documentElement.lang = l;
    document.querySelectorAll("[data-i18n]").forEach((e) => { const v = S[l][e.dataset.i18n]; if (typeof v === "string") e.textContent = v; });
    document.querySelectorAll(".lang button").forEach((b) => { const on = b.dataset.lang === l; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $("tAra").placeholder = t("ph");
    try { localStorage.setItem("lang", l); } catch (e) {}
    if (window.renderGiris) try { window.renderGiris(); } catch (e) {}
    if (D) ciz();
    tabloCiz();
  }
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => dilUygula(b.dataset.lang)));

  // ---- Yardımcılar ----
  const G = () => window.DV_GIRIS;
  const girisli = () => !!(G() && G().me());
  const ben = () => (girisli() ? String(G().me().n || G().me().name || "").toLowerCase() : "");
  function toast(m) { const e = $("tToast"); e.textContent = m; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(() => (e.hidden = true), 2600); }
  async function api(yol, opt = {}) {
    const h = { ...(opt.headers || {}) };
    if (girisli()) h.Authorization = "Bearer " + G().tok();
    if (opt.body) h["Content-Type"] = "application/json";
    const r = await fetch(API + yol, { ...opt, headers: h, cache: "no-store" });
    let j = null; try { j = await r.json(); } catch (e) {}
    return { ok: r.ok, status: r.status, j: j || {} };
  }
  const anahtar = () => "tahmin:" + (D && D.gun);
  function yerelYaz() {
    if (girisli() || !D) return;
    try { localStorage.setItem(anahtar(), JSON.stringify({ tahminler: D.tahminler, bitti: D.bitti, bildi: D.bildi, gorsel: D.gorsel, seviye: D.seviye, cevap: D.cevap })); } catch (e) {}
  }
  function yerelOku(gun) { try { return JSON.parse(localStorage.getItem("tahmin:" + gun) || "null"); } catch (e) { return null; } }
  // Girişsiz istatistik (cihazda)
  function istOku() { try { return JSON.parse(localStorage.getItem("tahmin:ist") || "null") || { oyn: 0, bil: 0, seri: 0, enUzun: 0, son: "" }; } catch (e) { return { oyn: 0, bil: 0, seri: 0, enUzun: 0, son: "" }; } }
  function istIsle() {
    const s = istOku();
    if (s.son === D.gun) return s;
    const dun = new Date(Date.parse(D.gun) - 864e5).toISOString().slice(0, 10);
    s.oyn++; if (D.bildi) { s.bil++; s.seri = s.sonBil === dun ? s.seri + 1 : 1; s.sonBil = D.gun; } else s.seri = 0;
    s.enUzun = Math.max(s.enUzun, s.seri); s.son = D.gun;
    try { localStorage.setItem("tahmin:ist", JSON.stringify(s)); } catch (e) {}
    return s;
  }

  // ---- Görsel (canvas ile piksel) ----
  let resimSrc = "";
  function resimCiz(src, tam) {
    if (!src || src === resimSrc) return;
    const im = new Image();
    im.decoding = "async";
    im.onload = () => {
      resimSrc = src;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.imageSmoothingEnabled = !!tam;   // seviyelerde keskin kareler, tam görselde yumuşak
      if (tam) {   // oyun bitti: kapağın tamamı, kareye sığdırılmış
        const k = Math.min(cv.width / im.width, cv.height / im.height), w = im.width * k, h = im.height * k;
        ctx.fillStyle = "#05070f"; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
      } else {
        const s = Math.min(im.width, im.height), sx = (im.width - s) / 2, sy = (im.height - s) / 2;
        ctx.drawImage(im, sx, sy, s, s, 0, 0, cv.width, cv.height);
      }
      $("tYukle").hidden = true;
      const tv = cv.parentElement; tv.classList.remove("parla"); void tv.offsetWidth; tv.classList.add("parla");
    };
    im.onerror = () => { $("tYukle").hidden = false; $("tYukle").textContent = t("hata"); };
    im.src = src;
  }

  // ---- Çizim ----
  function ciz() {
    $("tNo").textContent = "#" + D.no;
    resimCiz(D.gorsel, D.bitti);
    $("tSeviye").textContent = D.bitti ? "" : t("seviye", D.seviye + 1);
    const ol = $("tSatir"), tl = D.tahminler || [];
    let h = "";
    for (let i = 0; i < D.max; i++) {
      const x = tl[i];
      if (x) h += `<li class="${x.dogru ? "d" : "y"}"><span class="k" aria-hidden="true"></span><span class="ad">${esc(x.ad || AD[x.id] || "#" + x.id)}</span></li>`;
      else h += `<li class="bos"><span class="k" aria-hidden="true"></span><span class="ad">${i + 1}.</span></li>`;
    }
    ol.innerHTML = h;
    $("tForm").hidden = D.bitti; $("tNot").hidden = D.bitti;
    davetCiz();
    sonCiz();
  }
  function davetCiz() {
    const d = $("tDavet");
    if (girisli() || !G()) { d.hidden = true; return; }
    d.innerHTML = `<p>${D && D.bitti ? esc(t("davetSon")) : t("davet")}</p><button type="button" class="tp-btn kick" id="tGir">${esc(t("gir"))}</button>`;
    d.hidden = false;
    $("tGir").onclick = () => G().login();
  }
  function paylasMetni() {
    const kare = (D.tahminler || []).map((x) => (x.dogru ? "🟩" : "🟥")).join("");
    const skor = D.bildi ? D.tahminler.length : "X";
    return `Davolta Pikselli #${D.no} ${kare} ${skor}/${D.max}\ndavoltamedia.com/tahmin`;
  }
  function sonCiz() {
    const el = $("tSon");
    if (!D.bitti) { el.hidden = true; return; }
    const metin = paylasMetni();
    let coin = "";
    if (girisli() && D.bildi) coin = `<div class="coin">${esc(D.coin ? t("coin", D.coin) : D.puan ? t("coin", D.puan) : "")}</div>`;
    let ist;
    if (girisli()) ist = [["seri", D.seri || 0], ["enUzun", D.en_uzun || 0]];
    else { const s = istIsle(); ist = [["oynanan", s.oyn], ["bilinen", s.oyn ? Math.round((100 * s.bil) / s.oyn) : 0], ["seri", s.seri], ["enUzun", s.enUzun]]; }
    el.innerHTML = `<h3 class="${D.bildi ? "ok" : "no"}">${esc(D.bildi ? t("bildin") : t("bilemedin"))}</h3>
      <div class="cevap">${esc(t("cevap"))}: <b>${esc(D.cevap ? D.cevap.ad : "?")}</b></div>
      <pre id="tMetin">${esc(metin)}</pre>
      <div class="eylem"><button type="button" class="tp-btn ana" id="tKopya">${esc(t("kopyala"))}</button>${navigator.share ? `<button type="button" class="tp-btn" id="tPaylas">${esc(t("paylas"))}</button>` : ""}</div>
      ${coin}
      <div class="ist" style="grid-template-columns:repeat(${ist.length},1fr)">${ist.map(([k, v]) => `<div><b>${v}</b><span>${esc(t(k))}</span></div>`).join("")}</div>
      <div class="sayac">${esc(t("sonraki"))}: <b id="tSayac">--:--:--</b></div>
      ${D.dun ? `<div class="dun">${esc(t("dun", D.dun.no, D.dun.ad))}</div>` : ""}`;
    el.hidden = false;
    $("tKopya").onclick = () => kopyala(metin);
    if ($("tPaylas")) $("tPaylas").onclick = () => navigator.share({ text: metin }).catch(() => {});
    sayacBaslat();
  }
  async function kopyala(m) {
    try { await navigator.clipboard.writeText(m); toast(t("kopyalandi")); }
    catch (e) {
      const r = document.createRange(); r.selectNodeContents($("tMetin"));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { document.execCommand("copy"); toast(t("kopyalandi")); } catch (e2) { toast(t("kopyaOlmadi")); }
    }
  }
  function sayacBaslat() {
    clearInterval(sayacT);
    const bitis = Date.now() + (D.kalan_sn || 0) * 1000;
    const tik = () => {
      const k = Math.max(0, Math.round((bitis - Date.now()) / 1000));
      const e = $("tSayac"); if (!e) return clearInterval(sayacT);
      e.textContent = [k / 3600, (k / 60) % 60, k % 60].map((x) => String(Math.floor(x)).padStart(2, "0")).join(":");
      if (k <= 0) { clearInterval(sayacT); setTimeout(yukle, 1500); }
    };
    tik(); sayacT = setInterval(tik, 1000);
  }

  // ---- Otomatik tamamlama ----
  const ara = $("tAra"), liste = $("tListe");
  function oner() {
    const q = norm(ara.value), denenen = new Set((D && D.tahminler || []).map((x) => x.id));
    secili = null; ara.classList.remove("secili"); $("tGonder").disabled = true;
    if (q.length < 1) { kapat(); return; }
    const kel = q.split(" ");
    bulunan = LISTE.filter((o) => !denenen.has(o.id) && (kel.every((k) => o.n.includes(k)) || (kel.length === 1 && q.length >= 2 && o.k.split(" ").some((x) => x.startsWith(q)))))
      .sort((a, b) => (b.n.startsWith(q) - a.n.startsWith(q)) || a.ad.localeCompare(b.ad)).slice(0, 8);
    aktif = bulunan.length ? 0 : -1;
    listeCiz();
  }
  function vurgula(ad) {
    const q = ara.value.trim();
    if (!q) return esc(ad);
    const i = ad.toLocaleLowerCase("tr").indexOf(q.toLocaleLowerCase("tr"));
    return i < 0 ? esc(ad) : esc(ad.slice(0, i)) + "<mark>" + esc(ad.slice(i, i + q.length)) + "</mark>" + esc(ad.slice(i + q.length));
  }
  function listeCiz() {
    liste.innerHTML = bulunan.length
      ? bulunan.map((o, i) => `<li role="option" id="tOp${i}" data-i="${i}" class="${i === aktif ? "on" : ""}" aria-selected="${i === aktif}">${vurgula(o.ad)}</li>`).join("")
      : `<li class="yok">${esc(t("yok"))}</li>`;
    liste.hidden = false; ara.setAttribute("aria-expanded", "true");
    if (aktif >= 0) { ara.setAttribute("aria-activedescendant", "tOp" + aktif); const e = $("tOp" + aktif); if (e) e.scrollIntoView({ block: "nearest" }); }
  }
  function kapat() { liste.hidden = true; ara.setAttribute("aria-expanded", "false"); ara.removeAttribute("aria-activedescendant"); }
  function sec(o) {
    secili = o; ara.value = o.ad; ara.classList.add("secili"); $("tGonder").disabled = false; kapat();
  }
  ara.addEventListener("input", oner);
  ara.addEventListener("focus", () => {
    if (ara.value && !secili) oner();
    // Telefonda klavye açılınca öneriler görünsün: arama kutusunu üste kaydır
    if (innerWidth < 700) setTimeout(() => ara.scrollIntoView({ block: "start", behavior: "smooth" }), 300);
  });
  ara.addEventListener("keydown", (e) => {
    if (liste.hidden || !bulunan.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); aktif = (aktif + 1) % bulunan.length; listeCiz(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); aktif = (aktif - 1 + bulunan.length) % bulunan.length; listeCiz(); }
    else if (e.key === "Enter") { e.preventDefault(); if (aktif >= 0) sec(bulunan[aktif]); }
    else if (e.key === "Escape") kapat();
  });
  liste.addEventListener("mousedown", (e) => e.preventDefault());   // tıklarken odak kaybolmasın
  liste.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) sec(bulunan[+li.dataset.i]); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".tp-ara")) kapat(); });

  $("tForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (mesgul || !D || D.bitti) return;
    if (!secili) { toast(t("secin")); return; }
    if ((D.tahminler || []).some((x) => x.id === secili.id)) { toast(t("ayni")); return; }
    mesgul = true; $("tGonder").disabled = true;
    const body = { oyun: secili.id };
    if (!girisli()) body.onceki = (D.tahminler || []).map((x) => x.id);
    try {
      const r = await api("/tahmin/dene", { method: "POST", body: JSON.stringify(body) });
      if (r.status === 429) { toast(r.j.err === "sinir" ? t("sinir") : t("hata")); return; }
      if (r.status === 409 || r.status === 401) { await yukle(); return; }
      if (!r.ok || !r.j.ok) { toast(t("hata")); return; }
      Object.assign(D, r.j);
      ara.value = ""; secili = null; ara.classList.remove("secili");
      yerelYaz(); ciz();
      if (D.bitti) tabloYukle(true);
    } catch (err) { toast(t("hata")); }
    finally { mesgul = false; $("tGonder").disabled = !secili; }
  });

  // ---- Yükleme ----
  async function yukle() {
    let r;
    try { r = await api("/tahmin/bugun"); } catch (e) { r = { ok: false, status: 0, j: {} }; }
    if (!r.ok || !r.j.ok) {
      $("tYukle").hidden = false;
      $("tYukle").textContent = r.status === 503 || r.status === 404 ? t("hazir") : t("hata");
      $("tForm").hidden = true; $("tNot").hidden = true;
      return;
    }
    D = { tahminler: [], bitti: false, bildi: false, seviye: 0, ...r.j };
    if (!girisli()) {
      const y = yerelOku(D.gun);
      if (y && Array.isArray(y.tahminler)) Object.assign(D, y);
    }
    resimSrc = "";
    ciz();
  }

  // ---- Skor tablosu ----
  document.querySelectorAll(".tp-sekme button").forEach((b) => b.addEventListener("click", () => {
    tabloT = b.dataset.t;
    document.querySelectorAll(".tp-sekme button").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
    tabloCiz();
  }));
  async function tabloYukle(taze) {
    try {
      const r = await fetch(API + "/tahmin/tablo" + (taze ? "?t=" + Date.now() : ""), { cache: "no-store" });
      tablo = r.ok ? await r.json() : { hata: true };
    } catch (e) { tablo = { hata: true }; }
    tabloCiz();
  }
  function tabloCiz() {
    const ic = $("tTabloIc");
    if (!ic) return;
    if (!tablo) { ic.innerHTML = `<div class="tp-bos">${esc(t("yukle"))}</div>`; return; }
    if (tablo.hata) { ic.innerHTML = `<div class="tp-bos">${esc(t("tYuklenmedi"))}</div>`; return; }
    $("tKural").textContent = tablo.odul ? t("kural", tablo.odul) : "";
    const satir = tablo[tabloT] || [], me = ben();
    if (!satir.length) { ic.innerHTML = `<div class="tp-bos">${esc(t("tbos"))}</div>`; return; }
    const kol = tabloT === "gunluk" ? [t("th_den"), (x) => x.deneme + "/6"] : tabloT === "aylik" ? [t("th_puan"), (x) => x.puan + " · " + x.bildi + "✓"] : [t("th_seri"), (x) => x.seri + " 🔥"];
    ic.innerHTML = `<table><thead><tr><th class="n">#</th><th>${esc(t("th_ad"))}</th><th class="s">${esc(kol[0])}</th></tr></thead><tbody>${
      satir.map((x, i) => `<tr class="${String(x.ad).toLowerCase() === me ? "ben" : ""}"><td class="n">${i + 1}</td><td>${esc(x.ad)}</td><td class="s">${esc(kol[1](x))}</td></tr>`).join("")}</tbody></table>`;
  }

  // Giriş/çıkış olunca durumu baştan al
  let sonGiris = null;
  document.addEventListener("giris", () => { const g = girisli(); if (sonGiris !== null && g !== sonGiris) yukle(); sonGiris = g; if (D) davetCiz(); });

  let l0 = null; try { l0 = localStorage.getItem("lang"); } catch (e) {}
  dilUygula(l0 || ((navigator.language || "tr").toLowerCase().startsWith("tr") ? "tr" : "en"));
  sonGiris = girisli();
  yukle();
  tabloYukle();
})();

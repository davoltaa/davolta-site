// Yönetim paneli · 📊 Ziyaretler / Aktif: şu an sitede kaç kişi, tekil ziyaretçi, görüntüleme, saatlik/günlük grafik, nereden gelindi.
// Veri: GET /z/durum (yalnız yönetici). Sekme görünürken 20 sn'de bir yenilenir. Sayaç ziyaret.js + giris/ziyaret.js.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, app = document.getElementById("app"); if (!app) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const f = (n) => Number(n || 0).toLocaleString("tr-TR");
  const SAYFA = { ana: "Ana sayfa", kamp: "Kamp", karakter: "Karakter", profil: "Profil", sinema: "Sinema", videolar: "Videolar", links: "Linkler", tahmin: "Tahmin" };
  const KAYNAK = { dogrudan: "Doğrudan / uygulama içi", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", kick: "Kick", x: "X (Twitter)", discord: "Discord", google: "Google", facebook: "Facebook", bing: "Bing" };
  let D = null, hata = "", zm = null;
  const kart = document.createElement("section"); kart.className = "card"; kart.id = "ytZiyaret";

  async function yukle() {
    try {
      const r = await fetch(API + "/z/durum", { headers: { Authorization: "Bearer " + (G().tok() || "") }, cache: "no-store" });
      if (r.status === 403 || r.status === 401) { kart.remove(); D = false; return; }
      const j = await r.json(); if (j.ok) { D = j; hata = ""; } else hata = "Veri alınamadı";
    } catch (e) { hata = "Bağlantı yok, tekrar denenecek"; }
    ciz();
  }
  function cubuk(dizi, etiket, ipucu, h = 120) {
    const W = 600, P = { l: 30, r: 6, t: 8, b: 20 }, n = dizi.length, mx = Math.max(1, ...dizi);
    const bw = (W - P.l - P.r) / n, Y = (v) => P.t + (1 - v / mx) * (h - P.t - P.b);
    const izgara = [0, mx / 2, mx].map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#24373a"/><text x="${P.l - 5}" y="${Y(v) + 4}" text-anchor="end" fill="#9db1b1" font-size="10">${f(Math.round(v))}</text>`).join("");
    const bar = dizi.map((v, i) => { const x = P.l + i * bw + 1, y = Y(v), hh = Math.max(0, h - P.b - y);
      return `<g><rect x="${x}" y="${P.t}" width="${Math.max(1, bw - 2)}" height="${h - P.t - P.b}" fill="transparent"><title>${esc(ipucu(i, v))}</title></rect>${v ? `<rect x="${x}" y="${y}" width="${Math.max(1, bw - 2)}" height="${hh}" rx="2" fill="#36e5d3" pointer-events="none"/>` : ""}</g>`; }).join("");
    const et = dizi.map((_, i) => (etiket(i) ? `<text x="${P.l + i * bw + bw / 2}" y="${h - 5}" text-anchor="middle" fill="#9db1b1" font-size="10">${esc(etiket(i))}</text>` : "")).join("");
    return `<svg viewBox="0 0 ${W} ${h}" style="width:100%;height:${h}px;display:block" role="img">${izgara}${bar}${et}</svg>`;
  }
  const liste = (rows, ad) => { const mx = Math.max(1, ...rows.map((r) => r.n));
    return rows.length ? rows.map((r) => `<div style="display:grid;grid-template-columns:150px 1fr 56px;gap:8px;align-items:center;font-size:13.5px;margin:5px 0"><span>${esc(ad(r))}</span><span style="height:8px;border-radius:4px;background:#36e5d3;width:${Math.max(2, (r.n / mx) * 100)}%"></span><b style="text-align:right">${f(r.n)}</b></div>`).join("") : `<div class="sub">Henüz veri yok.</div>`; };
  function ciz() {
    if (!D) { kart.innerHTML = `<h2>📊 Ziyaretler / Aktif</h2><div class="sub">${esc(hata || "Yükleniyor…")}</div>`; return; }
    const c = D.canli, sayfalar = Object.entries(c.sayfa).sort((a, b) => b[1] - a[1]);
    const satir = (ad, o) => `<tr><td>${ad}</td><td><b>${f(o.tekil)}</b></td><td>${f(o.goruntuleme)}</td></tr>`;
    const kayn = (D.kaynak || []).map((r) => ({ ...r, ad: KAYNAK[r.kaynak] || r.kaynak }));
    kart.innerHTML = `<h2>📊 Ziyaretler / Aktif</h2>
      <div class="sub">Anonim sayım: çerez yok, IP saklanmaz. OBS sayfaları ve bu panel sayılmaz. ${D.ilk ? `Sayaç ${new Date(D.ilk + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} tarihinden beri çalışıyor; öncesinin verisi yok.` : "Sayaç yeni kuruldu, veriler bundan sonra birikecek."} ${hata ? `· <span style="color:#ff8a9e">${esc(hata)}</span>` : ""}</div>
      <div class="kpis" style="margin-top:14px">
        <div class="kpi"><div class="l"><span style="width:8px;height:8px;border-radius:50%;background:#36e5d3"></span>Şu an sitede</div><div class="v">${f(c.toplam)}</div><div class="d">son 90 sn</div></div>
        <div class="kpi"><div class="l">Giriş yapmış</div><div class="v">${f(c.giris)}</div><div class="d">anonim: ${f(c.toplam - c.giris)}</div></div>
        <div class="kpi"><div class="l">Kampta</div><div class="v">${f(c.kamp)}</div><div class="d">kamp sayfası açık</div></div>
        <div class="kpi"><div class="l">Bugün tekil</div><div class="v">${f(D.bugunO.tekil)}</div><div class="d">${f(D.bugunO.goruntuleme)} görüntüleme</div></div>
      </div>
      ${sayfalar.length ? `<div class="sub" style="margin-top:10px">Şu an: ${sayfalar.map(([k, v]) => `${esc(SAYFA[k] || k)} <b>${f(v)}</b>`).join(" · ")}</div>` : ""}
      <table class="tk"><thead><tr><th>Dönem</th><th>Tekil ziyaretçi</th><th>Sayfa görüntüleme</th></tr></thead><tbody>
        ${satir("Bugün", D.bugunO)}${satir("Dün", D.dunO)}${satir("Son 7 gün", D.g7)}${satir("Son 30 gün", D.g30)}</tbody></table>
      <div class="sub" style="margin-top:4px">7 ve 30 günlük "tekil", günlük tekillerin toplamıdır (aynı kişi farklı günlerde ayrı sayılır).</div>
      <div class="charts" style="margin-top:14px">
        <div class="ch"><h3>Bugün saat saat görüntüleme (TR)</h3>${cubuk(D.saatlik.bugun, (i) => (i % 3 ? "" : String(i).padStart(2, "0")), (i, v) => `${String(i).padStart(2, "0")}:00 · ${f(v)} görüntüleme`)}</div>
        <div class="ch"><h3>Son 30 gün · günlük tekil ziyaretçi</h3>${cubuk(D.gunluk.map((g) => g.tekil), (i) => (i % 5 ? "" : new Date(D.gunluk[i].d + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "short" })), (i, v) => `${new Date(D.gunluk[i].d + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} · ${f(v)} tekil · ${f(D.gunluk[i].goruntuleme)} görüntüleme`)}</div>
        <div class="ch"><h3>Nereden gelindi (son 30 gün, siteye giriş)</h3>${liste(kayn, (r) => r.ad)}</div>
        <div class="ch"><h3>Sayfalar (son 30 gün görüntüleme)</h3>${liste(D.sayfa || [], (r) => SAYFA[r.sayfa] || r.sayfa)}</div>
      </div>
      <div class="sub" style="margin-top:8px">Kendini 20 sn'de bir yeniler · son: ${new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</div>`;
  }
  const yerlestir = () => {
    if (!G() || !G().me() || app.querySelector(".gate") || !app.querySelector("section.card")) return;
    if (!kart.isConnected && D !== false) { app.prepend(kart); ciz(); if (!D) yukle(); }
    if (!zm) zm = setInterval(() => { if (document.visibilityState === "visible" && kart.isConnected) yukle(); }, 20000);
  };
  new MutationObserver(yerlestir).observe(app, { childList: true });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && kart.isConnected) yukle(); });
  yerlestir();
})();

// Karakter Atölyesi ↔ Kick hesabı. Giriş yapmışsa karakter Worker'a (D1) kaydedilir ve oradan yüklenir.
// Giriş yoksa editör yine çalışır, karakter bu tarayıcıda saklanır; üstte "Kick ile bağlan" bandı çıkar.
// Kaydedilmemiş değişiklik varken sayfadan çıkılırsa uyarır: Kaydet ve çık / Kaydetmeden çık / Vazgeç.
// Kilitler: GET /karakter'in döndürdüğü kilitli/açık listesi window.YO_KILIT'e konur, "yo-kilit" olayı atılır.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, E = () => window.YO_EDITOR;
  const bant = document.getElementById("kaBant");
  let yuklendi = false, kayitli = null;   // kayitli: hesaba (ya da girişsizken açılışta) kaydedilmiş halin JSON'u
  const simdi = () => (E() ? JSON.stringify(E().al()) : null);
  const kirli = () => kayitli !== null && simdi() !== kayitli;

  function bantGoster() {
    const me = G() && G().me();
    if (me) { bant.hidden = true; return; }
    bant.hidden = false;
    bant.innerHTML = `<span>🔗 Karakterini <b>Kick hesabına</b> kaydetmek için bağlan. Bağlanınca sıralamada profil resmin, kampta da sen olursun.</span><button type="button" class="btn ana" id="kaBagla">Kick ile bağlan</button>`;
    document.getElementById("kaBagla").onclick = () => G() && G().login();
  }
  function kilitYay(kilitli, acik) {
    window.YO_KILIT = { kilitli: kilitli || window.YO_KILIT?.kilitli || null, acik: acik === "hepsi" ? "hepsi" : new Set(acik || []) };
    document.dispatchEvent(new Event("yo-kilit"));
  }

  async function yukle() {
    const me = G() && G().me();
    bantGoster();
    if (!E()) return;
    if (!me) { if (kayitli === null) kayitli = simdi(); kilitYay(null, []); return; }
    if (yuklendi) return;
    yuklendi = true;
    try {
      const r = await fetch(API + "/karakter", { headers: { Authorization: "Bearer " + G().tok() }, cache: "no-store" });
      if (r.status === 401) { G().logout(); return; }
      const j = await r.json();
      kilitYay(j.kilitli, j.acik);
      if (j.ok && j.g) { E().koy(j.g); kayitli = simdi(); return; }   // hesabındaki karakter, taslaktan önceliklidir
      kayitli = JSON.stringify({});   // hesapta karakter yok: ne yaparsa yapsın kaydedilmemiş sayılır
      // Girişten önce bu tarayıcıda yapılmış taslak → hesaba aktar
      let taslak = null; try { taslak = JSON.parse(localStorage.getItem("yo_karakter_v1") || "null"); } catch (e) {}
      if (j.ok && taslak) { E().koy(taslak); await window.YO_KAYDET(E().al(), (m) => E().bildir(m.startsWith("Kaydedildi") ? "Tarayıcıdaki karakterin hesabına aktarıldı ✓" : m)); }
    } catch (e) {}
  }

  const HATA = { giris: "Önce Kick ile bağlan.", parca: "Bu parça kaydedilemiyor.", kilit: "🔒 Kilitli parça var. Önce rozetle ya da coinle açılması gerekiyor.", renk: "Renk kodu geçersiz.", buyuk: "Karakter çok büyük.", yavas: "Çok hızlı kaydettin, bir dakika bekle.", alan: "Geçersiz alan." };
  // true = kaydedildi
  window.YO_KAYDET = async (g, bildir) => {
    localStorage.setItem("yo_karakter_v1", JSON.stringify(g));
    const me = G() && G().me();
    if (!me) { bildir("Tarayıcıya kaydedildi. Hesabına kaydetmek için Kick ile bağlan."); bantGoster(); kayitli = JSON.stringify(g); return true; }
    try {
      const gonder = (x) => fetch(API + "/karakter", { method: "PUT", headers: { Authorization: "Bearer " + G().tok(), "Content-Type": "application/json" }, body: JSON.stringify({ g: x }) });
      let r = await gonder(g), j = await r.json().catch(() => ({}));
      // sunucu yeni bir alanı (ör. düello silahı) henüz tanımıyorsa o alan olmadan bir kez daha dene
      if (!r.ok && j.err === "alan" && j.alan && j.alan in g) { const x = { ...g }; delete x[j.alan]; r = await gonder(x); j = await r.json().catch(() => ({})); }
      if (r.status === 401) { G().logout(); bildir(HATA.giris); return false; }
      if (!r.ok || !j.ok) { bildir(HATA[j.err] || "Kaydedilemedi, tekrar dene."); return false; }
      kayitli = JSON.stringify(E().al());
      bildir("Kaydedildi ✓ Kick hesabına bağlandı");
      return true;
    } catch (e) { bildir("Bağlantı hatası, tekrar dene."); return false; }
  };

  // ---- Çıkış uyarısı ----
  window.addEventListener("beforeunload", (e) => { if (kirli()) { e.preventDefault(); e.returnValue = ""; } });
  const st = document.createElement("style");
  st.textContent = `.ka-uyari{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:#05070fcc;padding:16px}
.ka-uyari .k{max-width:380px;width:100%;background:var(--panel,#161c36);box-shadow:inset 0 0 0 3px var(--neon,#36e5d3),0 10px 0 #000a;padding:20px}
.ka-uyari h3{margin:0 0 6px;font-family:var(--piksel);color:var(--altin,#ffc83d);font-size:20px}
.ka-uyari p{margin:0 0 16px;color:var(--soluk,#8c97c4);font-size:14px}
.ka-uyari .d{display:flex;flex-direction:column;gap:8px}`;
  document.head.appendChild(st);
  function sor(git) {
    const w = document.createElement("div"); w.className = "ka-uyari"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true");
    w.innerHTML = `<div class="k"><h3>Kaydedilmemiş değişiklik var</h3><p>Karakterinde yaptığın değişiklikler henüz kaydedilmedi. Ne yapalım?</p>
      <div class="d"><button type="button" class="btn ana" data-k="kaydet">💾 Kaydet ve çık</button><button type="button" class="btn" data-k="cik">Kaydetmeden çık</button><button type="button" class="btn" data-k="kal">Vazgeç, düzenlemeye devam</button></div></div>`;
    document.body.append(w);
    const kapat = () => w.remove();
    w.querySelector('[data-k="kal"]').focus();
    w.onclick = async (ev) => {
      const k = ev.target.closest("[data-k]")?.dataset.k; if (!k && ev.target !== w) return;
      if (!k || k === "kal") return kapat();
      if (k === "cik") { kayitli = simdi(); kapat(); git(); return; }
      const ok = await window.YO_KAYDET(E().al(), E().bildir);
      if (ok) { kapat(); git(); }
    };
    w.onkeydown = (ev) => { if (ev.key === "Escape") kapat(); };
  }
  // Sayfa içi bağlantılar (logo, "Sahnede gör", giriş paneli vb.): kaydedilmemiş değişiklik varsa önce sor
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest("a[href]");
    if (!a || a.target === "_blank" || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0 || !kirli()) return;
    const href = a.getAttribute("href"); if (!href || href.startsWith("#")) return;
    ev.preventDefault(); sor(() => { location.href = a.href; });
  }, true);
  // Kick ile giriş yönlendirmesi de sayfadan çıkar: giriş öncesi taslak tarayıcıda zaten saklı, ayrıca sormaya gerek yok
  document.addEventListener("click", (ev) => { if (ev.target.closest("#kgGo")) { localStorage.setItem("yo_karakter_v1", simdi()); kayitli = simdi(); } }, true);
  document.addEventListener("giris", yukle);
  yukle();
})();

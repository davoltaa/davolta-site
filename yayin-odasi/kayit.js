// Karakter Atölyesi ↔ Kick hesabı. Giriş yapmışsa karakter Worker'a (D1) kaydedilir ve oradan yüklenir.
// Giriş yoksa editör yine çalışır, karakter bu tarayıcıda saklanır; üstte "Kick ile bağlan" bandı çıkar.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, E = () => window.YO_EDITOR;
  const bant = document.getElementById("kaBant");
  let yuklendi = false;

  function bantGoster() {
    const me = G() && G().me();
    if (me) { bant.hidden = true; return; }
    bant.hidden = false;
    bant.innerHTML = `<span>🔗 Karakterini <b>Kick hesabına</b> kaydetmek için bağlan. Bağlanınca sıralamada profil resmin, Yayın Odası'nda da sen olur.</span><button type="button" class="btn ana" id="kaBagla">Kick ile bağlan</button>`;
    document.getElementById("kaBagla").onclick = () => G() && G().login();
  }

  async function yukle() {
    const me = G() && G().me();
    bantGoster();
    if (!me || yuklendi || !E()) return;
    yuklendi = true;
    try {
      const r = await fetch(API + "/karakter", { headers: { Authorization: "Bearer " + G().tok() }, cache: "no-store" });
      if (r.status === 401) { G().logout(); return; }
      const j = await r.json();
      if (j.ok && j.g) { E().koy(j.g); return; }   // hesabındaki karakter, bu tarayıcıdaki taslaktan önceliklidir
      // Hesapta karakter yok ama bu tarayıcıda girişten önce yapılmış bir taslak var → hesaba aktar
      let taslak = null; try { taslak = JSON.parse(localStorage.getItem("yo_karakter_v1") || "null"); } catch (e) {}
      if (j.ok && !j.g && taslak) { E().koy(taslak); await window.YO_KAYDET(E().al(), (m) => E().bildir(m.startsWith("Kaydedildi") ? "Tarayıcıdaki karakterin hesabına aktarıldı ✓" : m)); }
    } catch (e) {}
  }

  const HATA = { giris: "Önce Kick ile bağlan.", parca: "Bu parça kaydedilemiyor.", renk: "Renk kodu geçersiz.", buyuk: "Karakter çok büyük.", yavas: "Çok hızlı kaydettin, bir dakika bekle.", alan: "Geçersiz alan." };
  window.YO_KAYDET = async (g, bildir) => {
    localStorage.setItem("yo_karakter_v1", JSON.stringify(g));
    const me = G() && G().me();
    if (!me) { bildir("Tarayıcıya kaydedildi. Hesabına kaydetmek için Kick ile bağlan."); bantGoster(); return; }
    try {
      const r = await fetch(API + "/karakter", { method: "PUT", headers: { Authorization: "Bearer " + G().tok(), "Content-Type": "application/json" }, body: JSON.stringify({ g }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) { G().logout(); bildir(HATA.giris); return; }
      if (!r.ok || !j.ok) { bildir(HATA[j.err] || "Kaydedilemedi, tekrar dene."); return; }
      bildir("Kaydedildi ✓ Kick hesabına bağlandı");
    } catch (e) { bildir("Bağlantı hatası, tekrar dene."); }
  };

  document.addEventListener("giris", yukle);
  yukle();
})();

// Yönetim paneli · 💬 Geri bildirimler: liste, okundu işareti, silme. Yetkiyi SUNUCU denetler (Kick ID = ADMIN_ID).
// Kart, yönetim sayfası çizildikten sonra #app'e eklenir (tahmin kartının hemen altına).
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, app = document.getElementById("app"); if (!app) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KON = { oneri: "💡 Öneri", gorus: "💬 Görüş", hata: "🐞 Hata", site: "🌐 Site", kamp: "🏕️ Kamp", diger: "💬 Diğer" };
  let L = null, dc = false, filtre = "yeni", hata = "";
  const kart = document.createElement("section"); kart.className = "card"; kart.id = "ytGb";
  const istek = async (yol, govde) => {
    const r = await fetch(API + yol, { method: govde ? "POST" : "GET", headers: { Authorization: "Bearer " + G().tok(), ...(govde ? { "Content-Type": "application/json" } : {}) }, body: govde ? JSON.stringify(govde) : undefined, cache: "no-store" });
    return r.json().catch(() => ({}));
  };
  async function yukle() { try { const j = await istek("/geribildirim/liste"); if (j.ok) { L = j.items; dc = j.discord; hata = ""; } else hata = "Liste alınamadı"; } catch (e) { hata = "Bağlantı sorunu"; } ciz(); }
  const zaman = (t) => new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  function ciz() {
    const yeni = (L || []).filter((x) => !x.okundu).length;
    const liste = (L || []).filter((x) => filtre === "hepsi" || !x.okundu);
    let h = `<h2>💬 Geri bildirimler${yeni ? ` <small style="font-size:14px;color:var(--accent)">${yeni} yeni</small>` : ""}</h2>
      <div class="sub">Sitedeki ve kamptaki "Geri bildirim" düğmesinden gelenler. Discord: ${dc ? "✅ bağlı (mesajlar kanala da düşüyor)" : "bağlı değil (sadece burada)"}.</div>
      <div style="display:flex;gap:8px;margin:10px 0"><button class="btn${filtre === "yeni" ? " pri" : ""}" data-f="yeni">Okunmamış</button><button class="btn${filtre === "hepsi" ? " pri" : ""}" data-f="hepsi">Hepsi (${(L || []).length})</button><button class="btn" data-f="yenile">↻</button></div>`;
    if (hata) h += `<div class="sub">${esc(hata)}</div>`;
    else if (!L) h += `<div class="sub">Yükleniyor…</div>`;
    else if (!liste.length) h += `<div class="sub">${filtre === "yeni" ? "Okunmamış mesaj yok 🎉" : "Henüz mesaj yok."}</div>`;
    else h += liste.map((x) => `<div style="padding:10px 0;border-top:1px solid var(--line);${x.okundu ? "opacity:.6" : ""}">
        <div class="sub" style="margin:0 0 4px">${KON[x.konu] || esc(x.konu)} · ${x.ad ? "<b>" + esc(x.ad) + "</b>" : "isimsiz"} · ${zaman(x.at)}${x.sayfa ? " · " + esc(x.sayfa) : ""}${x.gen ? " · " + x.gen + "px" : ""}</div>
        <div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.mesaj)}</div>
        <div style="display:flex;gap:8px;margin-top:6px"><button class="btn" data-ok="${x.id}" data-v="${x.okundu ? 0 : 1}">${x.okundu ? "Okunmadı yap" : "✓ Okundu"}</button><button class="btn" data-sil="${x.id}">Sil</button></div></div>`).join("");
    kart.innerHTML = h;
    kart.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => { if (b.dataset.f === "yenile") return yukle(); filtre = b.dataset.f; ciz(); });
    kart.querySelectorAll("[data-ok]").forEach((b) => b.onclick = async () => { const id = +b.dataset.ok, v = b.dataset.v === "1"; const x = L.find((y) => y.id === id); if (x) x.okundu = v ? 1 : 0; ciz(); await istek("/geribildirim/okundu", { id, okundu: v }); });
    kart.querySelectorAll("[data-sil]").forEach((b) => b.onclick = async () => {
      if (!b.dataset.onay) { b.dataset.onay = "1"; b.textContent = "Emin misin?"; setTimeout(() => { if (b.isConnected) { delete b.dataset.onay; b.textContent = "Sil"; } }, 4000); return; }
      const id = +b.dataset.sil; L = L.filter((y) => y.id !== id); ciz(); await istek("/geribildirim/sil", { id });
    });
  }
  const yerlestir = () => {
    if (!G() || !G().me() || app.querySelector(".gate") || !app.querySelector("section.card")) return;
    if (!kart.isConnected) { const ts = app.querySelector("#ytSoru"); if (ts) ts.after(kart); else app.prepend(kart); if (!L) yukle(); else ciz(); }
  };
  new MutationObserver(yerlestir).observe(app, { childList: true });
  yerlestir();
})();

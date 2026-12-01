// Yönetim paneli · 🔮 Canlı tahmin: soru aç, kilitle, sonuçla, iptal et. Yetkiyi SUNUCU denetler (Kick ID = ADMIN_ID).
// Panel yönetim sayfası çizildikten sonra #app'in en üstüne eklenir (sayfa yeniden çizilirse yeniden eklenir).
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, app = document.getElementById("app"); if (!app) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DUR = { acik: "🟢 Açık: izleyiciler coin yatırabiliyor", kilitli: "🔒 Kilitli: sonucu işaretle", bitti: "✅ Sonuçlandı", iptal: "↩️ İptal edildi (iade yapıldı)" };
  let S = null, not = "";
  const kart = document.createElement("section"); kart.className = "card"; kart.id = "ytSoru";
  const istek = async (yol, govde) => {
    const r = await fetch(API + yol, { method: govde ? "POST" : "GET", headers: { Authorization: "Bearer " + G().tok(), ...(govde ? { "Content-Type": "application/json" } : {}) }, body: govde ? JSON.stringify(govde) : undefined, cache: "no-store" });
    return r.json().catch(() => ({}));
  };
  async function yukle() { try { S = (await istek("/soru")).soru; } catch (e) {} ciz(); }
  const HATA = { "zaten-var": "Önce açık soruyu bitir ya da iptal et", "once-kilitle": "Önce kilitle", bicim: "Soru en az 3 harf, 2-4 farklı seçenek olmalı", yetki: "Yetki yok", durum: "Bu durumda yapılamaz" };
  function ciz() {
    const aktif = S && (S.durum === "acik" || S.durum === "kilitli");
    let h = `<h2>🔮 Canlı tahmin</h2><div class="sub">Yayında soru aç, izleyiciler DavCoin yatırsın. Kilitle → sonucu işaretle. Kazananlar kaybedenlerin havuzunu yatırdıkları oranda paylaşır (%5 kesinti yakılır). İptal edersen herkes coinini geri alır.</div>`;
    if (S) {
      h += `<div style="margin:12px 0;padding:12px 14px;border:1px solid var(--line);border-radius:12px"><b style="font-size:16px">${esc(S.metin)}</b><div class="sub" style="margin:4px 0 8px">${DUR[S.durum] || S.durum} · havuz ${S.havuz} 🪙</div>
        ${S.secenekler.map((o, i) => `<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)"><span>${S.durum === "bitti" && S.kazanan === i ? "✅ " : ""}<b>${esc(o.ad)}</b> · ${o.toplam} 🪙 · ${o.kisi} kişi</span>${S.durum === "kilitli" ? `<button class="btn pri" data-sonuc="${i}">Bu kazandı</button>` : ""}</div>`).join("")}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${S.durum === "acik" ? `<button class="btn pri" id="ytKilit">🔒 Kilitle</button>` : ""}${aktif ? `<button class="btn" id="ytIptal">İptal et (iade)</button>` : ""}</div></div>`;
    }
    if (!aktif) h += `<form id="ytAc" style="display:grid;gap:8px;margin-top:10px"><label class="f">Soru<input type="text" id="ytM" maxlength="140" placeholder="ör. Bu yayında bölümü bitirecek mi?" required></label>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${[0, 1, 2, 3].map((i) => `<label class="f">Seçenek ${i + 1}${i > 1 ? " (isteğe bağlı)" : ""}<input type="text" class="ytS" maxlength="40" ${i === 0 ? 'value="Evet"' : i === 1 ? 'value="Hayır"' : ""}></label>`).join("")}</div>
      <div><button class="btn pri" type="submit">Soruyu aç</button></div></form>`;
    h += `<span class="ok" id="ytNot">${esc(not)}</span>`;
    kart.innerHTML = h;
    const f = kart.querySelector("#ytAc");
    if (f) f.onsubmit = async (e) => { e.preventDefault(); const sec = [...kart.querySelectorAll(".ytS")].map((x) => x.value.trim()).filter(Boolean);
      const j = await istek("/soru/ac", { metin: kart.querySelector("#ytM").value, secenekler: sec }); not = j.ok ? "Açıldı ✓" : HATA[j.err] || "Olmadı"; if (j.soru) S = j.soru; ciz(); };
    const onay = (b, metin, fn) => { b.onclick = () => { if (!b.dataset.onay) { b.dataset.onay = "1"; const eski = b.textContent; b.textContent = metin; setTimeout(() => { if (b.isConnected) { delete b.dataset.onay; b.textContent = eski; } }, 4000); return; } fn(); }; };
    const k = kart.querySelector("#ytKilit"); if (k) onay(k, "Emin misin? Kilitle", async () => { const j = await istek("/soru/kilitle", { id: S.id }); S = j.soru || S; not = "Kilitlendi"; ciz(); });
    const ip = kart.querySelector("#ytIptal"); if (ip) onay(ip, "Emin misin? Herkese iade", async () => { const j = await istek("/soru/iptal", { id: S.id }); S = j.soru || S; not = j.ok ? `İptal edildi, ${j.kisi} kişiye iade` : HATA[j.err] || "Olmadı"; ciz(); });
    kart.querySelectorAll("[data-sonuc]").forEach((b) => onay(b, "Emin misin?", async () => {
      const j = await istek("/soru/sonucla", { id: S.id, kazanan: +b.dataset.sonuc }); S = j.soru || S;
      not = j.ok ? (j.iade ? `Kazanan ya da kaybeden olmadığı için herkese iade (${j.kisi} kişi)` : `Ödendi: ${j.kisi} kazanan, ${j.yakilan} 🪙 kesinti yakıldı`) : HATA[j.err] || "Olmadı"; ciz(); }));
  }
  // Yönetim sayfası kendi içeriğini çizince kartı en üste koy
  const yerlestir = () => { if (!G() || !G().me() || app.querySelector(".gate") || !app.querySelector("section.card")) return; if (!kart.isConnected) { app.prepend(kart); if (!S) yukle(); } };
  new MutationObserver(yerlestir).observe(app, { childList: true });
  setInterval(() => { if (kart.isConnected && S && (S.durum === "acik" || S.durum === "kilitli") && !document.hidden && !kart.querySelector("[data-onay]") && !kart.contains(document.activeElement)) yukle(); }, 10000);
  yerlestir();
})();

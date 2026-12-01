// Yönetim paneli · 🎁 Çekiliş: aç (ödül, süre, ek bilet, fiyat, kişi başı tavan), çek, iptal. Yetkiyi SUNUCU denetler.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, app = document.getElementById("app"); if (!app) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const HATA = { "zaten-var": "Önce açık çekilişi bitir ya da iptal et", bicim: "Ödül en az 2 harf, süre 1-1440 dk", yetki: "Yetki yok", durum: "Bu durumda yapılamaz" };
  let C = null, not = "";
  const kart = document.createElement("section"); kart.className = "card"; kart.id = "ytCekilis";
  const istek = async (yol, govde) => {
    const r = await fetch(API + yol, { method: govde ? "POST" : "GET", headers: { Authorization: "Bearer " + G().tok(), ...(govde ? { "Content-Type": "application/json" } : {}) }, body: govde ? JSON.stringify(govde) : undefined, cache: "no-store" });
    return r.json().catch(() => ({}));
  };
  async function yukle() { try { C = (await istek("/cekilis")).cekilis; } catch (e) {} ciz(); }
  const onay = (b, metin, fn) => { b.onclick = () => { if (!b.dataset.onay) { b.dataset.onay = "1"; const eski = b.textContent; b.textContent = metin; setTimeout(() => { if (b.isConnected) { delete b.dataset.onay; b.textContent = eski; } }, 4000); return; } fn(); }; };
  function ciz() {
    const acik = C && C.durum === "acik";
    let h = `<h2>🎁 Çekiliş</h2><div class="sub">İzleyiciler sitede "Katıl" ya da Kick sohbetinde <b>!katıl</b> ile bedava bilet alır; ek bilet açıksa DavCoin ile alınır. Kazananı sunucu kripto-rastgele seçer (bilet sayısına göre). Ödülün teslimi sende.</div>`;
    if (C) {
      const dur = C.durum === "acik" ? (C.kapali ? "⏰ Süre doldu: çek" : "🟢 Açık · bitişe " + Math.max(0, Math.round((C.bit - Date.now()) / 60000)) + " dk") : C.durum === "bitti" ? (C.kazanan ? `✅ Kazanan: <b>${esc(C.kazanan)}</b>` : "Katılan yok") : "↩️ İptal edildi";
      h += `<div style="margin:12px 0;padding:12px 14px;border:1px solid var(--line);border-radius:12px"><b style="font-size:16px">${esc(C.odul)}</b><div class="sub" style="margin:4px 0 8px">${dur} · ${C.kisi} kişi · ${C.bilet} bilet${C.ek ? ` · ek bilet ${C.fiyat} 🪙 (en fazla ${C.maxb})` : ""}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${acik ? `<button class="btn pri" id="ycCek">🎲 Çek</button><button class="btn" id="ycIptal">İptal et (iade)</button>` : ""}${!acik ? `<button class="btn" id="ycYenile">↻</button>` : ""}</div></div>`;
    }
    if (!acik) h += `<form id="ycAc" style="display:grid;gap:8px;margin-top:10px;grid-template-columns:repeat(auto-fill,minmax(160px,1fr))">
      <label class="f" style="grid-column:1/-1">Ödül<input type="text" id="ycO" maxlength="80" placeholder="ör. Steam oyun kodu" required></label>
      <label class="f">Süre (dk)<input type="number" id="ycD" min="1" max="1440" value="15"></label>
      <label class="f">Ek bilet<select id="ycE"><option value="1">Açık (DavCoin)</option><option value="0">Kapalı</option></select></label>
      <label class="f">Bilet fiyatı 🪙<input type="number" id="ycF" min="1" max="1000" value="50"></label>
      <label class="f">Kişi başı en fazla bilet<input type="number" id="ycM" min="1" max="50" value="5"></label>
      <div style="grid-column:1/-1"><button class="btn pri" type="submit">Çekilişi aç</button></div></form>`;
    h += `<span class="ok">${esc(not)}</span>`;
    kart.innerHTML = h;
    const f = kart.querySelector("#ycAc");
    if (f) f.onsubmit = async (e) => { e.preventDefault(); const v = (id) => kart.querySelector(id).value;
      const j = await istek("/cekilis/ac", { odul: v("#ycO"), dk: +v("#ycD"), ek: v("#ycE") === "1", fiyat: +v("#ycF"), maxb: +v("#ycM") });
      not = j.ok ? "Açıldı ✓" : HATA[j.err] || "Olmadı"; if (j.cekilis) C = j.cekilis; ciz(); };
    const ck = kart.querySelector("#ycCek"); if (ck) onay(ck, "Emin misin? Çek", async () => { const j = await istek("/cekilis/cek", { id: C.id }); C = j.cekilis || C; not = j.ok ? (j.kazanan ? `Kazanan: ${j.kazanan} (${j.kisi} kişi, ${j.bilet} bilet)` : "Katılan yoktu") : HATA[j.err] || "Olmadı"; ciz(); });
    const ip = kart.querySelector("#ycIptal"); if (ip) onay(ip, "Emin misin? İptal + iade", async () => { const j = await istek("/cekilis/iptal", { id: C.id }); C = j.cekilis || C; not = j.ok ? `İptal edildi, ${j.iade} kişiye ek bilet iadesi` : HATA[j.err] || "Olmadı"; ciz(); });
    const yn = kart.querySelector("#ycYenile"); if (yn) yn.onclick = yukle;
  }
  const yerlestir = () => {
    if (!G() || !G().me() || app.querySelector(".gate") || !app.querySelector("section.card")) return;
    if (!kart.isConnected) { const ts = app.querySelector("#ytSoru"); if (ts) ts.after(kart); else app.prepend(kart); if (!C) yukle(); else ciz(); }
  };
  new MutationObserver(yerlestir).observe(app, { childList: true });
  setInterval(() => { if (kart.isConnected && C && C.durum === "acik" && !document.hidden && !kart.contains(document.activeElement) && !kart.querySelector("[data-onay]")) yukle(); }, 15000);
  yerlestir();
})();

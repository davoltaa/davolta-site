// Yönetim paneli · 🎁 Kick sadakat ödülleri: yayıncı yetkisi ver, ödülleri Kick'te kur/güncelle, son kullanımlar.
// Sunucuda ODUL_AKTIF açık değilse /odul/durum 404 döner ve kart hiç görünmez.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, app = document.getElementById("app"); if (!app) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let D = null, not = /yayinci=ok/.test(location.hash) ? "Kick ödül yetkisi verildi ✓ Şimdi ödülleri kurabilirsin." : "";
  if (not) history.replaceState(null, "", location.pathname);
  const kart = document.createElement("section"); kart.className = "card"; kart.id = "ytOdul";
  const istek = async (yol, post) => { const r = await fetch(API + yol, { method: post ? "POST" : "GET", headers: { Authorization: "Bearer " + G().tok() }, cache: "no-store" }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
  async function yukle() { const r = await istek("/odul/durum"); if (r.s === 404) { D = false; kart.remove(); return; } D = r.j; ciz(); }
  function ciz() {
    if (!D || !D.ok) return;
    const KOD = Object.fromEntries(D.odul.map((o) => [o.kod, o.title]));
    kart.innerHTML = `<h2>🎁 Kick sadakat ödülleri</h2>
      <div class="sub">İzleyiciler Kick'te kanal puanıyla ödül alınca kampta görünür (havai fişek, çay, taç, duyuru balonu) ya da DavCoin'e çevrilir. Duyuru balonu Kick'in istek kuyruğunda moderatör onayı bekler.</div>
      <div style="margin:10px 0">Yayıncı yetkisi: ${D.bagli ? "✅ verildi" : "❌ yok"} · Kurulu ödül: ${D.kurulu.length}/${D.odul.length}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn${D.bagli ? "" : " pri"}" id="yoBagla">${D.bagli ? "Yetkiyi yenile" : "Kick ödül yetkisi ver"}</button>${D.bagli ? `<button class="btn pri" id="yoKur">Ödülleri Kick'te kur / güncelle</button>` : ""}</div>
      <div class="sub" style="margin-top:10px">${D.odul.map((o) => `${esc(o.title)} · ${o.cost} puan`).join("<br>")}</div>
      ${D.son.length ? `<div style="margin-top:10px"><b>Son kullanımlar</b>${D.son.map((x) => `<div class="sub">${new Date(x.t).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${esc(x.ad)} · ${esc(KOD[x.kod] || x.kod)} · ${x.durum === "tamam" ? "✓" : "↩️ iade"}</div>`).join("")}</div>` : ""}
      <span class="ok">${esc(not)}</span>`;
    kart.querySelector("#yoBagla").onclick = async () => { const r = await istek("/yayinci/bagla", true); if (r.j.url) location.href = r.j.url; else { not = "Olmadı"; ciz(); } };
    const k = kart.querySelector("#yoKur"); if (k) k.onclick = async () => { k.disabled = true; not = "Kuruluyor…"; ciz(); const r = await istek("/odul/kur", true); not = r.j.ok ? "Tamam: " + r.j.sonuc.join(", ") : "Olmadı: " + (r.j.err || r.s); await yukle(); };
  }
  const yerlestir = () => {
    if (!G() || !G().me() || app.querySelector(".gate") || !app.querySelector("section.card")) return;
    if (!kart.isConnected && D !== false) { const ts = app.querySelector("#ytSoru"); if (ts) ts.after(kart); else app.prepend(kart); if (!D) yukle(); else ciz(); }
  };
  new MutationObserver(yerlestir).observe(app, { childList: true });
  yerlestir();
})();

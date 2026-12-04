// Yönetim paneli · 🤖 Davolta Bot (sadece yönetici görür). Sunucu: giris/bot.js
// Ana şalter, Kick yetkisi, komutlar, zamanlı mesajlar, teşekkürler, AI, şarkı isteği (OBS oynatıcı linki), moderasyon, kayıt, deneme kutusu.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, app = document.getElementById("app"); if (!app) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let D = null, not = "";
  const kart = document.createElement("section"); kart.className = "card"; kart.id = "ytBot";
  const istek = async (yol, govde) => {
    const r = await fetch(API + yol, { method: govde ? "POST" : "GET", headers: { Authorization: "Bearer " + G().tok(), ...(govde ? { "Content-Type": "application/json" } : {}) }, body: govde ? JSON.stringify(govde) : undefined, cache: "no-store" });
    return { s: r.status, j: await r.json().catch(() => ({})) };
  };
  async function yukle() { const r = await istek("/bot/durum"); if (r.s === 404 || r.s === 403) { D = false; kart.remove(); return; } D = r.j; ciz(); }
  const tarih = (t) => new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const TUR = { giden: "💬", kapali: "⏸️", mod: "🛡️", "mod-kapali": "⏸️🛡️", ai: "🤖", hata: "⚠️", sinir: "🚦" };
  function ciz() {
    if (!D || !D.ok) return;
    const a = D.ayar, k = D.kapsam, yetki = k == null ? "❌ Kick yetkisi yok" : /chat:write/.test(k) ? "✅ sohbete yazabilir" + (/moderation:ban/.test(k) ? " · moderasyon ✅" : " · moderasyon ❌") : "⚠️ eski yetki: sohbete yazma izni yok → yenile";
    const oyn = location.origin + "/bot-muzik.html?a=" + encodeURIComponent(a.muzik.anahtar);
    kart.innerHTML = `<h2>🤖 Davolta Bot <small style="font:500 13px var(--body);color:var(--muted)">gizli · BotRix/KickBot benzeri</small></h2>
      <div class="sub">Kick sohbetini Worker'dan yönetir; bilgisayar kapalıyken de çalışır. Ana şalter kapalıyken hiçbir şey yazmaz, kimseyi susturmaz: sadece aşağıdaki kayda düşer (güvenli deneme).</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0">
        <button class="btn ${a.aktif ? "" : "pri"}" id="bSalter">${a.aktif ? "⏸️ Botu kapat" : "▶️ Botu aç (sohbete yazsın)"}</button>
        <span>${a.aktif ? "🟢 AÇIK" : "⚪ KAPALI"} · ${yetki}</span>
        <button class="btn" id="bYetki">Kick yetkisini yenile</button>
      </div>
      <details open><summary><b>🧪 Dene</b> (sohbete yazmadan cevabı gör)</summary>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0"><input id="bDene" placeholder="!komutlar · !ai selam · !sr https://youtu.be/..." style="flex:1;min-width:240px"><label><input type="checkbox" id="bDeneMod"> mod gibi</label><button class="btn" id="bDeneGo">Dene</button></div>
        <div class="sub" id="bDeneSonuc"></div></details>
      <details><summary><b>⌨️ Komutlar</b> (${D.komut.length}) · hazır: ${esc(D.hazir.filter((x, i, l) => l.indexOf(x) === i).join(" "))}</summary>
        <div class="sub" style="margin:6px 0">Değişkenler: {kullanici} yazan kişi · {hedef} komuttan sonraki ad · {sure} yayın süresi · {rastgele} 1-100</div>
        ${D.komut.map((c) => `<div class="sub" style="display:flex;gap:8px;align-items:center;margin:4px 0"><b style="color:var(--text)">${esc(c.ad)}</b> ${c.seviye === "mod" ? "🛡️" : ""} <span style="flex:1">${esc(c.yanit)}</span><span>${c.kullanim}×</span><button class="btn" data-kduz="${esc(c.ad)}">Düzenle</button><button class="btn" data-ksil="${esc(c.ad)}">Sil</button></div>`).join("")}
        <div style="display:grid;grid-template-columns:140px 1fr 100px 90px auto;gap:6px;margin-top:8px"><input id="kAd" placeholder="!komut"><input id="kYanit" placeholder="Cevap"><select id="kSev"><option value="herkes">herkes</option><option value="mod">sadece mod</option></select><input id="kBek" type="number" min="0" value="10" title="bekleme (sn)"><button class="btn pri" id="kKaydet">Kaydet</button></div></details>
      <details><summary><b>⏰ Zamanlı mesajlar</b> (${D.zaman.length})</summary>
        <div class="sub" style="margin:6px 0">Sadece yayın açıkken ve son gönderimden beri sohbette en az X mesaj yazıldıysa gider (boş sohbete spam yapmaz).</div>
        ${D.zaman.map((z) => `<div class="sub" style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="flex:1">${esc(z.mesaj)}</span><span>${z.dk} dk · ≥${z.min_mesaj} mesaj</span><button class="btn" data-zsil="${z.id}">Sil</button></div>`).join("")}
        <div style="display:grid;grid-template-columns:1fr 90px 110px auto;gap:6px;margin-top:8px"><input id="zMesaj" placeholder="Mesaj"><input id="zDk" type="number" min="5" value="20" title="kaç dakikada bir"><input id="zMin" type="number" min="0" value="10" title="arada en az mesaj"><button class="btn pri" id="zEkle">Ekle</button></div></details>
      <details><summary><b>💜 Teşekkür mesajları</b></summary>
        ${[["takip", "Takip"], ["abone", "Abonelik"], ["hediye", "Hediye abonelik ({sayi} = adet)"]].map(([k, t]) => `<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><label style="min-width:200px"><input type="checkbox" data-selam="${k}" ${a.selam[k] ? "checked" : ""}> ${t}</label><input data-selammetin="${k}" value="${esc(a.selam[k + "Metin"])}" style="flex:1"></div>`).join("")}
        <button class="btn pri" id="sKaydet">Kaydet</button></details>
      <details><summary><b>🤖 AI sohbet</b> (!ai soru) ${a.ai.aktif ? "açık" : "kapalı"}${D.ai ? "" : " · ⚠️ Workers AI bağlı değil"}</summary>
        <div style="display:flex;gap:8px;align-items:center;margin:6px 0"><label><input type="checkbox" id="aiAktif" ${a.ai.aktif ? "checked" : ""}> açık</label> · günlük en fazla <input id="aiGun" type="number" min="0" max="500" value="${a.ai.gunluk}" style="width:80px"> cevap · kişi başı dakikada 1</div>
        <textarea id="aiKisi" rows="3" style="width:100%">${esc(a.ai.kisilik)}</textarea><button class="btn pri" id="aiKaydet">Kaydet</button></details>
      <details><summary><b>🎵 Şarkı isteği</b> (!sr YouTube-linki) · sırada ${D.sarki.length}</summary>
        <div class="sub" style="margin:6px 0">OBS'e <b>Tarayıcı kaynağı</b> ekle, adresi bu olsun (gizli tut, anahtarı yenileyebilirsin):<br><code style="user-select:all;word-break:break-all">${esc(oyn)}</code><br>Kaynakta "Sesi OBS üzerinden kontrol et" açık olsun. ⚠️ Telifli müzik yayın kaydında (VOD/YouTube) sorun çıkarabilir.</div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0"><label><input type="checkbox" id="mAktif" ${a.muzik.aktif ? "checked" : ""}> açık</label> kişi başı <input id="mKisi" type="number" min="1" max="10" value="${a.muzik.kisiBasi}" style="width:60px"> · sıra en fazla <input id="mMax" type="number" min="1" max="100" value="${a.muzik.max}" style="width:60px"> · şarkı en uzun <input id="mDk" type="number" min="1" max="20" value="${a.muzik.maxDk}" style="width:60px"> dk <button class="btn pri" id="mKaydet">Kaydet</button><button class="btn" id="mAnahtar">Anahtarı yenile</button></div>
        ${D.sarki.map((s) => `<div class="sub" style="display:flex;gap:8px;align-items:center"><span style="flex:1">${s.durum === "caliyor" ? "▶️" : "•"} ${esc(s.baslik)} <i>(${esc(s.ad)})</i></span><button class="btn" data-msil="${s.id}">Kaldır</button></div>`).join("")}
        <div style="display:flex;gap:8px;margin-top:6px"><button class="btn" id="mAtla">⏭️ Geç</button><button class="btn" id="mTemizle">Sırayı temizle</button></div></details>
      <details><summary><b>🛡️ Moderasyon</b> (mod, VIP ve yayıncı muaf)</summary>
        <div style="display:grid;gap:6px;margin:6px 0">
          <label><input type="checkbox" id="oLink" ${a.mod.link ? "checked" : ""}> İzinsiz link sil</label>
          <input id="oIzin" value="${esc(a.mod.linkIzin.join(", "))}" placeholder="izinli siteler, virgülle">
          <input id="oKelime" value="${esc(a.mod.kelime.join(", "))}" placeholder="yasaklı kelimeler, virgülle">
          <label><input type="checkbox" id="oBuyuk" ${a.mod.buyukHarf ? "checked" : ""}> ÇOK BÜYÜK HARFLİ mesajları sil (15+ harf, %80 büyük)</label>
          <div>Yakalananı <input id="oSure" type="number" min="0" max="10080" value="${a.mod.sureDk}" style="width:80px"> dk sustur (0 = sadece sil)</div>
          <button class="btn pri" id="oKaydet">Kaydet</button></div></details>
      <details><summary><b>📜 Kayıt</b> (son ${D.log.length})</summary>
        <div style="max-height:260px;overflow:auto">${D.log.map((l) => `<div class="sub">${TUR[l.tur] || l.tur} ${tarih(l.t)} · ${esc(l.metin)}</div>`).join("") || '<div class="sub">Henüz kayıt yok.</div>'}</div></details>
      <span class="ok">${esc(not)}</span>`;
    const $ = (id) => kart.querySelector("#" + id), csv = (v) => v.split(",").map((x) => x.trim()).filter(Boolean);
    const kaydetAyar = async (ayar, mesaj) => { const r = await istek("/bot/ayar", { ayar }); not = r.j.ok ? mesaj || "Kaydedildi ✓" : "Olmadı: " + (r.j.err || r.s); await yukle(); };
    $("bSalter").onclick = () => kaydetAyar({ aktif: !a.aktif }, a.aktif ? "Bot kapatıldı" : "Bot açıldı: artık sohbete yazar ✓");
    $("bYetki").onclick = async () => { const r = await istek("/yayinci/bagla", {}); if (r.j.url) location.href = r.j.url; else { not = "Yetki bağlantısı alınamadı (" + (r.j.err || r.s) + ")"; ciz(); } };
    $("bDeneGo").onclick = async () => { const r = await istek("/bot/dene", { metin: $("bDene").value, mod: $("bDeneMod").checked }); $("bDeneSonuc").textContent = r.j.ok ? (r.j.cevap || "(cevap yok: komut değil, bekleme ya da kapalı)") : "Olmadı"; };
    $("bDene").onkeydown = (e) => { if (e.key === "Enter") $("bDeneGo").click(); };
    $("kKaydet").onclick = async () => { const r = await istek("/bot/komut", { ad: $("kAd").value, yanit: $("kYanit").value, seviye: $("kSev").value, bekleme: +$("kBek").value }); not = r.j.ok ? "Komut kaydedildi ✓" : r.j.err || "Olmadı"; await yukle(); };
    kart.querySelectorAll("[data-ksil]").forEach((b) => (b.onclick = async () => { if (!confirm(b.dataset.ksil + " silinsin mi?")) return; await istek("/bot/komut", { ad: b.dataset.ksil, sil: true }); not = "Silindi"; await yukle(); }));
    kart.querySelectorAll("[data-kduz]").forEach((b) => (b.onclick = () => { const c = D.komut.find((x) => x.ad === b.dataset.kduz); $("kAd").value = c.ad; $("kYanit").value = c.yanit; $("kSev").value = c.seviye; $("kBek").value = c.bekleme; $("kYanit").focus(); }));
    $("zEkle").onclick = async () => { const r = await istek("/bot/zaman", { mesaj: $("zMesaj").value, dk: +$("zDk").value, min_mesaj: +$("zMin").value }); not = r.j.ok ? "Zamanlı mesaj eklendi ✓" : r.j.err || "Olmadı"; await yukle(); };
    kart.querySelectorAll("[data-zsil]").forEach((b) => (b.onclick = async () => { await istek("/bot/zaman", { id: +b.dataset.zsil, sil: true }); not = "Silindi"; await yukle(); }));
    $("sKaydet").onclick = () => { const s = {}; kart.querySelectorAll("[data-selam]").forEach((x) => (s[x.dataset.selam] = x.checked)); kart.querySelectorAll("[data-selammetin]").forEach((x) => (s[x.dataset.selammetin + "Metin"] = x.value)); kaydetAyar({ selam: s }); };
    $("aiKaydet").onclick = () => kaydetAyar({ ai: { aktif: $("aiAktif").checked, gunluk: +$("aiGun").value, kisilik: $("aiKisi").value } });
    $("mKaydet").onclick = () => kaydetAyar({ muzik: { aktif: $("mAktif").checked, kisiBasi: +$("mKisi").value, max: +$("mMax").value, maxDk: +$("mDk").value } });
    $("mAnahtar").onclick = () => { if (confirm("Yeni anahtar: OBS'teki adresi de güncellemen gerekir. Devam?")) kaydetAyar({ muzik: { yeniAnahtar: true } }, "Yeni oynatıcı adresi hazır, OBS'te güncelle"); };
    $("mAtla").onclick = async () => { await istek("/bot/muzik/islem", { islem: "atla" }); not = "Geçildi"; await yukle(); };
    $("mTemizle").onclick = async () => { if (!confirm("Sıra temizlensin mi?")) return; await istek("/bot/muzik/islem", { islem: "temizle" }); not = "Sıra temizlendi"; await yukle(); };
    kart.querySelectorAll("[data-msil]").forEach((b) => (b.onclick = async () => { await istek("/bot/muzik/islem", { islem: "sil", id: +b.dataset.msil }); await yukle(); }));
    $("oKaydet").onclick = () => kaydetAyar({ mod: { link: $("oLink").checked, linkIzin: csv($("oIzin").value), kelime: csv($("oKelime").value), buyukHarf: $("oBuyuk").checked, sureDk: +$("oSure").value } });
  }
  const yerlestir = () => {
    if (!G() || !G().me() || app.querySelector(".gate") || !app.querySelector("section.card")) return;
    if (!kart.isConnected && D !== false) { const o = app.querySelector("#ytOdul"); if (o) o.after(kart); else app.prepend(kart); if (!D) yukle(); else ciz(); }
  };
  new MutationObserver(yerlestir).observe(app, { childList: true });
  yerlestir();
})();

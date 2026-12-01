// Karakter Atölyesi: 🪙 Cüzdan ve Dükkân. Giriş yapmış kişide bakiye, nasıl kazanılır, satın alınabilir parçalar ve takımlar.
// Satın alınca parça açılır (window.YO_KILIT güncellenir, "yo-kilit" olayı editörü yeniden çizer).
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, YK = window.YOKarakter;
  const yer = document.getElementById("kaBant"); if (!yer || !YK) return;
  const kutu = document.createElement("section"); kutu.className = "pix dk"; kutu.id = "dukkan"; yer.after(kutu);
  const st = document.createElement("style");
  st.textContent = `.dk{margin:14px 28px 0;padding:16px 18px}
.dk-ust{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.dk-ust h2{margin:0;font:700 20px var(--piksel);color:var(--altin)}
.dk-bak{font:700 22px var(--piksel);color:var(--altin);text-shadow:0 0 12px #ffc83d66}.dk-ust .bosluk{flex:1}
.dk-kz{display:flex;flex-wrap:wrap;gap:6px 14px;margin:10px 0 4px;font-size:13px;color:var(--soluk)}.dk-kz b{color:var(--yazi)}
.dk-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:12px}
.dk-u{display:flex;flex-direction:column;align-items:center;gap:4px;background:#0e1330;padding:10px 8px;box-shadow:inset 0 0 0 2px #222b57;text-align:center;font-size:13px}
.dk-u canvas{width:64px;height:64px;image-rendering:pixelated}.dk-u b{font-family:var(--piksel)}.dk-u .f{color:var(--altin);font:600 13px var(--piksel)}
.dk-u.set{box-shadow:inset 0 0 0 2px #5b2bbf;background:linear-gradient(180deg,#2a1a3a,#1a1230)}.dk-u.var{opacity:.6}
.dk-u button{margin-top:2px;font-size:12px;padding:5px 10px}.dk-not{font-size:12px;color:var(--soluk);margin-top:10px}
.dk-sd{margin-top:10px;padding:10px 12px;background:#0e1330;box-shadow:inset 0 0 0 2px #1f6f68;font-size:13px;color:var(--soluk)}
.dk-sd b{color:var(--yazi)}.dk-sd table{border-collapse:collapse;margin-top:6px}.dk-sd td{padding:3px 12px 3px 0;white-space:nowrap}.dk-sd td.c{color:var(--altin);font-family:var(--piksel)}.dk-sd .bn{color:var(--neon);font-size:12px}
details.dk-ac>summary{cursor:pointer;font-family:var(--piksel);margin-top:10px;color:var(--neon)}
@media(max-width:700px){.dk{margin:12px 14px 0}}`;
  document.head.appendChild(st);
  const AD = (p) => { const [a, i] = p.split(":"); const s = (YK.SECENEK[a] || []).find((x) => x[0] === i); return s ? s[1] : i; };
  function resim(parcalar) {
    const g = { ...(window.YO_EDITOR ? window.YO_EDITOR.al() : YK.VARSAYILAN) };
    parcalar.forEach((p) => { const [a, i] = p.split(":"); g[a] = i; });
    const c = document.createElement("canvas"); c.width = 32; c.height = 32;
    // düello silahı kampta görünmez: dükkânda silahı elinde (zafer pozu, 56 geniş karenin ortası) göster
    if (parcalar.some((p) => p.startsWith("silah:")) && YK.DUELLO) YK.kare(g, YK.DUELLO.zafer).yaz(c.getContext("2d"), -12, 0);
    else YK.kare(g, YK.ANIM.bekle[0]).yaz(c.getContext("2d"), 0, 0);
    return c;
  }
  let V = null;
  async function yukle() {
    const me = G() && G().me();
    if (!me) { kutu.hidden = true; return; }
    kutu.hidden = false;
    try { const r = await fetch(API + "/cuzdan", { headers: { Authorization: "Bearer " + G().tok() }, cache: "no-store" }); if (r.status === 401) return; V = await r.json(); } catch (e) { return; }
    ciz();
  }
  function ciz() {
    if (!V || !V.ok) return;
    const hepsi = V.acik === "hepsi", acik = new Set(hepsi ? [] : V.acik), K = V.kazanc;
    const sahip = (p) => hepsi || acik.has(p);
    kutu.innerHTML = `<div class="dk-ust"><h2>🪙 Cüzdan</h2><span class="dk-bak">${Number(V.bakiye).toLocaleString("tr-TR")} DavCoin</span><span class="bosluk"></span>${hepsi ? '<span class="etiket">Yayıncı: her şey açık 🔓</span>' : ""}</div>
      <details class="dk-ac"${V.bakiye ? "" : " open"}><summary>Nasıl kazanılır?</summary><div class="dk-kz">
        <span>💬 Yayında mesaj başına <b>${K.mesaj}</b> (günde en fazla ${K.mesajTavan})</span><span>✋ Yayında ${K.yoklamaMin}+ mesaj: <b>+${K.yoklama}</b></span>
        <span>📺 Yayın açıkken sitede izle: 10 dk'da <b>${K.izle10dk}</b></span><span>⭐ Abone ol: <b>+${K.abone}</b></span><span>🎁 Hediye abonelik: <b>+${K.hediye}</b> (her biri)</span>
        <span>🥇 Ayın 1-2-3'ü: <b>${K.ay.join(" / ")}</b></span><span>👋 İlk karakter: <b>+${K.hosgeldin}</b></span></div>
        <div class="dk-not">Coin'ler her sabah 07:00'de hesaplanır. 1 Aralık 2026'dan itibaren sayılır; geçmiş sayılmaz.</div></details>
      ${sadakat()}
      <div class="dk-l" id="dkL"></div>`;
    const L = kutu.querySelector("#dkL");
    const ekle = (parcalar, baslik, fiyat, istek, set) => {
      const var_ = parcalar.every(sahip), u = document.createElement("div"); u.className = "dk-u" + (set ? " set" : "") + (var_ ? " var" : "");
      u.append(resim(parcalar));
      u.insertAdjacentHTML("beforeend", `<b>${baslik}</b><span class="f">${var_ ? "Sende 🔓" : fiyat.toLocaleString("tr-TR") + " 🪙"}</span>`);
      if (!var_ && !hepsi) { const b = document.createElement("button"); b.className = "btn" + (V.bakiye >= fiyat ? " ana" : ""); b.textContent = V.bakiye >= fiyat ? "Satın al" : "Yetersiz"; b.disabled = V.bakiye < fiyat; b.onclick = () => al(istek, baslik, fiyat, b); u.append(b); }
      L.append(u);
    };
    (V.setler || []).forEach((s) => ekle(s.parcalar, s.ad + " takımı", s.fiyat, { set: s.ad }, true));
    Object.entries(V.fiyat || {}).sort((a, b) => a[1] - b[1]).forEach(([p, f]) => ekle([p], AD(p), f, { parca: p }));
  }
  // Kick sadakat puanı → DavCoin: kademeler ve günlük tavan sunucudan gelir (giris/odul.js ODUL_COIN)
  function sadakat() {
    const S = V.sadakat; if (!S || !S.kademe || !S.kademe.length) return "";
    const taban = S.kademe[0].coin / S.kademe[0].puan;
    const satir = S.kademe.map((k) => { const bonus = Math.round((k.coin / k.puan / taban - 1) * 100);
      return `<tr><td>${k.puan.toLocaleString("tr-TR")} puan</td><td>→</td><td class="c">${k.coin.toLocaleString("tr-TR")} 🪙</td><td class="bn">${bonus > 0 ? "+%" + bonus + " bonus" : ""}</td></tr>`; }).join("");
    return `<div class="dk-sd">⭐ <b>Kick sadakat puanını DavCoin'e çevir:</b> Kick'te kanal puanları → 🪙 ödülleri. Coin bu cüzdana gelir (Kick adınla).
      <table>${satir}</table><div class="dk-not" style="margin-top:4px">Kişi başı günde toplam ${S.gunluk} çevirme. Sınır dolunca Kick puanını iade eder.</div></div>`;
  }
  async function al(istek, baslik, fiyat, b) {
    if (!b.dataset.onay) { b.dataset.onay = "1"; b.textContent = fiyat.toLocaleString("tr-TR") + " 🪙 öde?"; setTimeout(() => { if (b.isConnected) { delete b.dataset.onay; b.textContent = "Satın al"; } }, 3500); return; }
    b.disabled = true;
    try {
      const r = await fetch(API + "/satin-al", { method: "POST", headers: { Authorization: "Bearer " + G().tok(), "Content-Type": "application/json" }, body: JSON.stringify(istek) });
      const j = await r.json().catch(() => ({}));
      const bil = (m) => window.YO_EDITOR && window.YO_EDITOR.bildir(m);
      if (!r.ok || !j.ok) { bil(j.err === "yetersiz" ? "Coin yetmiyor" : j.err === "zaten" ? "Bu zaten sende" : "Satın alınamadı"); b.disabled = false; return; }
      bil(baslik + " açıldı! 🔓");
      const K = window.YO_KILIT || {}; const ac = K.acik instanceof Set ? K.acik : new Set(); (j.acilan || []).forEach((p) => ac.add(p));
      window.YO_KILIT = { ...K, acik: ac }; document.dispatchEvent(new Event("yo-kilit"));
      await yukle();
    } catch (e) { b.disabled = false; }
  }
  document.addEventListener("giris", yukle);
  yukle();
})();

// Kamp işleri paneli (kamp.html): karakterini İSKELEYE (🎣 balık) gönder, "dertli takıl" (🚬, coin yok) ya da izleme alanında kal.
// Mağara 2 Aralık'ta kaldırıldı; eski maden eşyaları çantada satılabilir kalır.
// Süre ve ganimet SUNUCUDA (Worker /is, /sat, nabız). Bu dosya sadece gösterir: çanta, sonraki zara kalan, NPC'ye satış.
// İkonlar: window.YOGanimet.ikon(tur, id) varsa piksel ikon, yoksa emoji.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, en = () => document.documentElement.lang === "en";
  const yer = document.getElementById("yayin-odasi"); if (!yer) return;
  const kutu = document.createElement("section"); kutu.className = "pix ki"; kutu.id = "kampIsleri"; yer.after(kutu);
  const st = document.createElement("style");
  st.textContent = `.ki{margin-top:16px;padding:16px 18px}
.ki h3{margin:0 0 4px;font:700 20px var(--piksel);color:var(--neon)}.ki .alt{margin:0 0 12px;color:var(--soluk);font-size:13px}
.ki-sec{display:flex;gap:8px;flex-wrap:wrap}.ki-sec .btn{font-size:14px}.ki-sec .btn.secili{box-shadow:inset 0 0 0 2px var(--neon);background:#12313a}
.ki-ilerle{margin:12px 0 4px;height:10px;background:#0e1330;box-shadow:inset 0 0 0 2px #222b57;position:relative}
.ki-ilerle i{position:absolute;inset:2px auto 2px 2px;background:linear-gradient(90deg,#36e5d3,#9af5ec);transition:width .6s linear}
.ki-durum{font-size:12.5px;color:var(--soluk);min-height:18px}
.ki-canta{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;margin-top:12px}
.ki-e{background:#0e1330;box-shadow:inset 0 0 0 2px #222b57;padding:8px;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;font-size:12.5px}
.ki-e.n1{box-shadow:inset 0 0 0 2px #4ea8ff}.ki-e.n2{box-shadow:inset 0 0 0 2px #b26bff;background:linear-gradient(180deg,#22143a,#0e1330)}.ki-e.n3{box-shadow:inset 0 0 0 2px #ffc83d;background:linear-gradient(180deg,#2a2210,#0e1330)}
.ki-e .ik{font-size:26px;line-height:36px;height:36px}.ki-e canvas{width:36px;height:36px;image-rendering:pixelated}
.ki-e b{font-family:var(--piksel);font-size:13px}.ki-e small{color:var(--soluk)}.ki-e .sat{display:flex;gap:4px}.ki-e .sat button{font-size:11px;padding:3px 7px}
.ki-not{font-size:12px;color:var(--soluk);margin-top:10px}.ki-bos{color:var(--soluk);font-size:13px;margin-top:10px}
.ki-pop{position:fixed;right:18px;bottom:18px;z-index:9998;background:#0f1a1c;border:1px solid #36e5d3;padding:10px 14px;font:600 14px var(--piksel);color:#f2f6f7;box-shadow:0 8px 24px rgba(0,0,0,.5);opacity:0;transform:translateY(12px);transition:.3s}
.ki-pop.on{opacity:1;transform:none}.ki-pop.n2{border-color:#b26bff;color:#d4b0ff}.ki-pop.n3{border-color:#ffc83d;color:#ffd25a}
@media(max-width:700px){.ki{padding:14px 12px}.ki-pop{left:12px;right:12px}}`;
  document.head.appendChild(st);

  const EMO = { hamsi: "🐟", istavrit: "🐟", uskumru: "🐟", levrek: "🐟", cupra: "🐠", altin_balik: "🐠", neon_balik: "✨",
    komur: "⚫", demir: "🔩", gumus: "🥈", altin: "🥇", elmas: "💎" };
  const T = {
    tr: { h: "Kamp işleri", alt: "Karakterini iskeleye gönder: sekme açıkken balık tutar, her 5 dakikada bir ne çıkacağı belli olmaz. Yayın açıkken izleme alanı her zaman daha çok kazandırır.",
      izle: "📺 İzleme alanı", balik: "🎣 İskele (balık)", dertli: "🚬 Dertli takıl", dertliD: "Denize bakıp dertleniyorsun. Coin yok, sadece huzur.", sonraki: (s) => "Sonraki av: ~" + s, bosta: "İzleme alanındasın. Yayın açıkken izlemek coin kazandırır.",
      canta: "Çanta", bos: "Çanta boş. İskeleye git!", sat: "Sat", hepsi: "Hepsi", kalan: (n, t) => `Bugün NPC'ye satıştan kalan hak: ${n} / ${t} 🪙`,
      giris: "Kamp işleri için Kick ile giriş yap.", cikti: "Çıktı:", tavan: "Bugünkü satış hakkın doldu", ok: (n, c) => `${n} sattın: +${c} 🪙`, adet: (a, t) => `elde ${a} · toplam ${t}` },
    en: { h: "Camp jobs", alt: "Send your character to the dock: it fishes while the tab is open; every 5 minutes, who knows what you'll get. While live, the watching area always earns more.",
      izle: "📺 Watching area", balik: "🎣 Dock (fishing)", dertli: "🚬 Brood by the sea", dertliD: "Staring at the sea, brooding. No coins, just peace.", sonraki: (s) => "Next catch: ~" + s, bosta: "You're in the watching area. Watching while live earns coins.",
      canta: "Bag", bos: "Bag is empty. Go to the dock!", sat: "Sell", hepsi: "All", kalan: (n, t) => `NPC sales left today: ${n} / ${t} 🪙`,
      giris: "Log in with Kick to do camp jobs.", cikti: "Got:", tavan: "Today's sales limit reached", ok: (n, c) => `Sold ${n}: +${c} 🪙`, adet: (a, t) => `held ${a} · total ${t}` },
  };
  const t = () => T[en() ? "en" : "tr"];
  let V = null, sayac = 0, sonNabiz = 0;
  const bilgi = (tur, id) => ((V && V.tablo && V.tablo[tur]) || []).find((x) => x.id === id) || { id, ad: id, en: id, nadir: 0, deger: 0 };
  function ikon(tur, id) {
    try { if (window.YOGanimet && window.YOGanimet.ikon) { const c = window.YOGanimet.ikon(tur, id); if (c) return c; } } catch (e) {}
    const s = document.createElement("span"); s.className = "ik"; s.textContent = EMO[id] || "❔"; return s;
  }
  const istek = (yol, govde) => fetch(API + yol, { method: govde ? "POST" : "GET", headers: { Authorization: "Bearer " + G().tok(), ...(govde ? { "Content-Type": "application/json" } : {}) }, body: govde ? JSON.stringify(govde) : undefined, cache: "no-store" });
  async function yukle() {
    const me = G() && G().me();
    if (!me) { V = null; kutu.innerHTML = `<h3>${t().h}</h3><p class="alt">${t().giris}</p>`; return; }
    try { const r = await istek("/is"); if (!r.ok) return; V = await r.json(); sayac = V.birikim; sonNabiz = Date.now(); } catch (e) { return; }
    window.YO_BENIM_IS = V.tur;
    ciz();
  }
  function ciz() {
    if (!V) return;
    const x = t();
    kutu.innerHTML = `<h3>${x.h}</h3><p class="alt">${x.alt}</p>
      <div class="ki-sec">${[[null, x.izle], ["balik", x.balik], ["dertli", x.dertli]].map(([k, a]) => `<button type="button" class="btn${V.tur === k ? " secili" : ""}" data-tur="${k || ""}">${a}</button>`).join("")}</div>
      <div class="ki-ilerle"${V.tur ? "" : " hidden"}><i id="kiBar"></i></div><div class="ki-durum" id="kiDurum"></div>
      <h3 style="font-size:16px;margin-top:14px">${x.canta}</h3><div class="ki-canta" id="kiCanta"></div><div class="ki-not" id="kiKalan"></div>`;
    kutu.querySelectorAll(".ki-sec button").forEach((b) => b.onclick = () => isSec(b.dataset.tur || null));
    const C = kutu.querySelector("#kiCanta"), envv = (V.envanter || []).filter((e) => e.toplam > 0);
    if (!envv.length) C.outerHTML = `<div class="ki-bos">${x.bos}</div>`;
    envv.forEach((e) => {
      const [tur, id] = e.esya.split(":"), b = bilgi(tur, id), d = document.createElement("div");
      d.className = "ki-e n" + b.nadir; d.append(ikon(tur, id));
      d.insertAdjacentHTML("beforeend", `<b>${en() ? b.en : b.ad}</b><small>${x.adet(e.adet, e.toplam)}</small><small>${b.deger} 🪙</small>`);
      if (e.adet > 0) { const s = document.createElement("div"); s.className = "sat";
        [[1, x.sat], ["hepsi", x.hepsi]].forEach(([n, a]) => { const bt = document.createElement("button"); bt.className = "btn"; bt.textContent = a; bt.onclick = () => sat(e.esya, n, bt); s.append(bt); });
        d.append(s); }
      C.append(d);
    });
    kutu.querySelector("#kiKalan").textContent = x.kalan(V.satis_kalan, V.tavan);
    tik();
  }
  // İlerleme çubuğu: sunucudaki birikim + son nabızdan beri geçen (sadece gösterim; sayan sunucu)
  function tik() {
    const bar = kutu.querySelector("#kiBar"), du = kutu.querySelector("#kiDurum"); if (!bar || !V) return;
    if (!V.tur) { du.textContent = t().bosta; return; }
    if (V.tur === "dertli") { du.textContent = t().dertliD; bar.parentNode.hidden = true; return; }
    const sn = Math.min(V.dilim, sayac + (document.hidden ? 0 : Math.min(60, (Date.now() - sonNabiz) / 1000)));
    bar.style.width = `calc(${(sn / V.dilim) * 100}% - 4px)`;
    const k = Math.max(0, Math.round(V.dilim - sn)); du.textContent = t().sonraki(Math.floor(k / 60) + ":" + String(k % 60).padStart(2, "0"));
  }
  setInterval(tik, 1000);
  async function isSec(tur) {
    if (!V || V.tur === tur) return;
    try { const r = await istek("/is", { tur }); if (r.ok) { V = await r.json(); sayac = 0; sonNabiz = Date.now(); window.YO_BENIM_IS = V.tur; ciz(); if (window.YO_AKTIF_YENILE) window.YO_AKTIF_YENILE(); } } catch (e) {}
  }
  async function sat(esya, adet, bt) {
    bt.disabled = true;
    try {
      const r = await istek("/sat", { esya, adet }), j = await r.json().catch(() => ({}));
      if (j.ok) { V = j; pop(t().ok(j.satilan, j.coin)); ciz(); }
      else { pop(j.err === "tavan" ? t().tavan : "…"); bt.disabled = false; if (j.err === "tekrar") yukle(); }
    } catch (e) { bt.disabled = false; }
  }
  let popZ = 0;
  function pop(metin, nadir) {
    const p = document.createElement("div"); p.className = "ki-pop" + (nadir >= 2 ? " n" + nadir : ""); p.textContent = metin; p.style.bottom = (18 + (popZ++ % 3) * 52) + "px";
    document.body.append(p); requestAnimationFrame(() => p.classList.add("on")); setTimeout(() => { p.classList.remove("on"); setTimeout(() => p.remove(), 350); }, nadir ? 5000 : 3200);
  }
  // Nabız cevabı: sunucunun saydığı süre ve çıkan ganimet
  document.addEventListener("dv-nabiz", (e) => {
    const j = e.detail || {}; if (!V || !j.is) return;
    sayac = j.is.birikim; sonNabiz = Date.now();
    (j.is.ganimet || []).forEach((g, i) => setTimeout(() => {
      pop(`${t().cikti} ${EMO[g.id] || ""} ${en() ? g.en : g.ad}${g.nadir === 3 ? " 🌟" : g.nadir === 2 ? " ✨" : g.nadir === 1 ? " ⭐" : ""}`, g.nadir);
    }, i * 900));
    if ((j.is.ganimet || []).length) yukle();
  });
  document.addEventListener("giris", yukle);
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setTimeout(ciz, 0)));
  yukle();
})();

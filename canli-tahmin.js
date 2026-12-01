// Ana sayfa · Topluluk: 🔮 Canlı tahmin kartı (DavCoin havuzu). Soru yoksa hiçbir şey görünmez.
// Veri: Worker /soru (herkes, 5 sn önbellek), /soru/benim ve /soru/yatir (giriş). Tutar ve ödemeleri sunucu belirler.
// Yayın açıkken kart parlar ve Topluluk bölümünün en üstünde durur.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS, en = () => document.documentElement.lang === "en";
  const kap = document.querySelector("#topluluk .wrap"); if (!kap) return;
  const kart = document.createElement("div"); kart.id = "canliTahmin"; kart.className = "ct"; kart.hidden = true;
  const bas = kap.querySelector(".head"); bas ? bas.after(kart) : kap.prepend(kart);
  const st = document.createElement("style");
  st.textContent = `.ct{margin:0 0 22px;padding:20px 22px;border-radius:var(--r,18px);background:linear-gradient(160deg,rgba(195,139,255,.10),rgba(54,229,211,.05));border:1px solid rgba(195,139,255,.35);position:relative}
.ct.canli{border-color:#c38bff;box-shadow:0 0 0 1px #c38bff55,0 0 34px rgba(195,139,255,.25)}
.ct-ust{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px}.ct-ust b{font:700 13px var(--body);letter-spacing:.06em;color:#c38bff;text-transform:uppercase}
.ct-et{font:600 11.5px var(--body);padding:3px 9px;border-radius:999px;border:1px solid var(--line);color:var(--muted)}.ct-et.acik{color:var(--kick);border-color:rgba(83,252,24,.45)}.ct-et.kilitli{color:var(--gold);border-color:rgba(231,180,90,.5)}
.ct-et.cn{background:#ff2b4a;color:#fff;border:0;animation:ctN 1.6s infinite}@keyframes ctN{50%{opacity:.6}}
.ct h3{font:700 clamp(19px,2.4vw,24px) var(--display);margin:4px 0 14px;color:var(--text)}
.ct-l{display:grid;gap:8px}.ct-s{position:relative;display:flex;align-items:center;gap:10px;padding:11px 14px;border-radius:12px;background:var(--bg2);border:1px solid var(--line);overflow:hidden;cursor:default;text-align:left;color:var(--text);font:inherit;width:100%}
.ct-s .bar{position:absolute;inset:0 auto 0 0;background:rgba(195,139,255,.14);transition:width .5s}.ct-s>*:not(.bar){position:relative}
.ct-s .ad{font-weight:700;flex:1;min-width:0}.ct-s .sy{font-size:12.5px;color:var(--muted);white-space:nowrap}.ct-s .ox{font:700 12px var(--body);color:#c38bff;white-space:nowrap}
.ct-s.sec{cursor:pointer}.ct-s.sec:hover{border-color:#c38bff}.ct-s.on{border-color:#c38bff;box-shadow:inset 0 0 0 1px #c38bff}.ct-s.kaz{border-color:var(--kick);box-shadow:inset 0 0 0 1px var(--kick)}.ct-s.kaz .bar{background:rgba(83,252,24,.15)}
.ct-y{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px}.ct-y input{width:110px;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:600 15px var(--body)}
.ct-y .hz{padding:8px 11px;border-radius:999px;border:1px solid var(--line);background:var(--bg2);color:var(--text);font:600 12.5px var(--body);cursor:pointer}
.ct-y .go{padding:10px 18px;border-radius:10px;border:0;background:#c38bff;color:#170a26;font:700 14px var(--body);cursor:pointer}.ct-y .go:disabled{opacity:.5;cursor:default}
.ct-n{font-size:12.5px;color:var(--muted);margin-top:10px}.ct-m{margin-top:10px;font-weight:600}.ct-m.iyi{color:var(--kick)}.ct-m.kotu{color:#ff8a9b}
@media(max-width:600px){.ct{padding:16px 14px}.ct-s{padding:10px 12px}.ct-s .sy{font-size:11.5px}.ct-y input{width:92px}}`;
  document.head.appendChild(st);
  const T = {
    tr: { ad: "Canlı tahmin", acik: "Tahminler açık", kilitli: "Kilitlendi, sonuç bekleniyor", bitti: "Sonuçlandı", iptal: "İptal edildi, coinler iade", canli: "CANLI",
      kisi: (n) => n + " kişi", sec: "Bir seçenek seç, sonra coin yatır.", yatir: "Yatır", giris: "Tahmin için Kick ile giriş yap", bakiye: (b) => `Bakiye: ${b} 🪙`,
      benim: (m, s) => `Senin tahminin: ${s} · ${m} 🪙`, kaz: (k) => `Kazandın! +${k} 🪙 kâr (yatırdığın da geri geldi)`, kayip: "Bu sefer olmadı. Yatırdığın coin havuza gitti.", iade: "Coinlerin iade edildi.",
      kural: (mn, mx, k) => `En az ${mn}, en fazla ${mx} 🪙 · tek seçenek · kazananlar kaybedenlerin havuzunu yatırdıkları oranda paylaşır (%${k} kesinti yakılır)`,
      hata: { yetersiz: "Coin yetmiyor", tavan: "Bu soruda tavana ulaştın", "baska-secenek": "Sadece ilk seçtiğin seçeneğe ekleyebilirsin", kapali: "Tahminler kapandı", az: "İlk tahmin en az 10 🪙", miktar: "Geçersiz miktar" }, x: (o) => "×" + o },
    en: { ad: "Live prediction", acik: "Predictions open", kilitli: "Locked, waiting for result", bitti: "Resolved", iptal: "Cancelled, coins refunded", canli: "LIVE",
      kisi: (n) => n + (n === 1 ? " person" : " people"), sec: "Pick an option, then stake coins.", yatir: "Stake", giris: "Log in with Kick to predict", bakiye: (b) => `Balance: ${b} 🪙`,
      benim: (m, s) => `Your pick: ${s} · ${m} 🪙`, kaz: (k) => `You won! +${k} 🪙 profit (your stake came back too)`, kayip: "Not this time. Your stake went to the pool.", iade: "Your coins were refunded.",
      kural: (mn, mx, k) => `Min ${mn}, max ${mx} 🪙 · one option · winners split the losers' pool by stake (${k}% fee is burned)`,
      hata: { yetersiz: "Not enough coins", tavan: "You hit the limit for this question", "baska-secenek": "You can only add to your first pick", kapali: "Predictions are closed", az: "First stake is at least 10 🪙", miktar: "Invalid amount" }, x: (o) => "×" + o },
  };
  const t = () => T[en() ? "en" : "tr"];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fN = (n) => Number(n || 0).toLocaleString(en() ? "en-GB" : "tr-TR");
  let S = null, B = null, secili = null, canli = false, mesaj = "", mesajSinif = "";

  async function yukle() {
    try { const r = await fetch(API + "/soru", { cache: "no-store" }); if (r.ok) S = (await r.json()).soru; } catch (e) {}
    const me = G() && G().me();
    if (S && me) { try { const r = await fetch(API + "/soru/benim?id=" + S.id, { headers: { Authorization: "Bearer " + G().tok() }, cache: "no-store" }); if (r.ok) B = await r.json(); } catch (e) {} } else B = null;
    ciz();
  }
  function ciz() {
    if (!S) { kart.hidden = true; return; }
    kart.hidden = false; const x = t(), me = G() && G().me(), acik = S.durum === "acik";
    kart.classList.toggle("canli", canli && (acik || S.durum === "kilitli"));
    const bah = B && B.bahis; if (bah) secili = bah.secenek;
    const havuz = S.havuz || 0;
    const satir = S.secenekler.map((o, i) => {
      const pay = havuz ? Math.round((o.toplam / havuz) * 100) : 0;
      const oran = o.toplam ? (1 + ((havuz - o.toplam) * (1 - S.kesinti)) / o.toplam) : null;
      const cls = ["ct-s", acik && me && (!bah || bah.secenek === i) ? "sec" : "", secili === i ? "on" : "", S.durum === "bitti" && S.kazanan === i ? "kaz" : ""].join(" ");
      return `<button type="button" class="${cls}" data-i="${i}"${acik && me && (!bah || bah.secenek === i) ? "" : " tabindex='-1'"}><span class="bar" style="width:${pay}%"></span><span class="ad">${S.durum === "bitti" && S.kazanan === i ? "✅ " : ""}${esc(o.ad)}</span><span class="sy">${fN(o.toplam)} 🪙 · ${x.kisi(o.kisi)} · %${pay}</span>${oran ? `<span class="ox">${x.x(oran.toFixed(2))}</span>` : ""}</button>`;
    }).join("");
    let alt = "";
    if (acik) {
      if (!me) alt = `<div class="ct-y"><button type="button" class="go" id="ctGiris">${x.giris}</button></div>`;
      else alt = `<div class="ct-y"><input type="number" id="ctM" min="1" max="${S.max}" step="1" value="${bah ? 10 : S.min}" inputmode="numeric" aria-label="DavCoin">
        ${[10, 50, 100].map((n) => `<button type="button" class="hz" data-m="${n}">${n}</button>`).join("")}<button type="button" class="hz" data-m="max">MAX</button>
        <button type="button" class="go" id="ctGo"${secili == null ? " disabled" : ""}>${x.yatir}</button></div>
        <div class="ct-n">${B ? x.bakiye(fN(B.bakiye)) + " · " : ""}${secili == null ? x.sec : ""}</div>`;
    }
    let sonuc = "";
    if (bah) sonuc = `<div class="ct-m">${x.benim(fN(bah.miktar), esc(S.secenekler[bah.secenek].ad))}</div>`;
    if (bah && S.durum === "bitti") { const kar = (B.odenen || 0) - bah.miktar; sonuc += S.kazanan === bah.secenek ? `<div class="ct-m iyi">${kar > 0 ? x.kaz(fN(kar)) : x.iade}</div>` : `<div class="ct-m kotu">${x.kayip}</div>`; }
    if (bah && S.durum === "iptal") sonuc += `<div class="ct-m">${x.iade}</div>`;
    kart.innerHTML = `<div class="ct-ust"><b>🔮 ${x.ad}</b>${canli && (acik || S.durum === "kilitli") ? `<span class="ct-et cn">● ${x.canli}</span>` : ""}<span class="ct-et ${S.durum}">${x[S.durum]}</span><span class="ct-et">${fN(havuz)} 🪙</span></div>
      <h3>${esc(S.metin)}</h3><div class="ct-l">${satir}</div>${alt}${sonuc}${mesaj ? `<div class="ct-m ${mesajSinif}">${esc(mesaj)}</div>` : ""}<div class="ct-n">${x.kural(S.min, S.max, Math.round(S.kesinti * 100))}</div>`;
    kart.querySelectorAll(".ct-s.sec").forEach((b) => b.onclick = () => { secili = +b.dataset.i; mesaj = ""; ciz(); });
    const gi = kart.querySelector("#ctGiris"); if (gi) gi.onclick = () => G() && G().login();
    const inp = kart.querySelector("#ctM");
    kart.querySelectorAll(".hz").forEach((b) => b.onclick = () => { if (!inp) return; const kalan = S.max - (bah ? bah.miktar : 0); inp.value = b.dataset.m === "max" ? Math.max(0, Math.min(kalan, B ? B.bakiye : kalan)) : b.dataset.m; });
    const go = kart.querySelector("#ctGo"); if (go) go.onclick = () => yatir(+inp.value, go);
  }
  async function yatir(miktar, btn) {
    if (secili == null || !(miktar > 0)) return;
    btn.disabled = true;
    try {
      const r = await fetch(API + "/soru/yatir", { method: "POST", headers: { Authorization: "Bearer " + G().tok(), "Content-Type": "application/json" }, body: JSON.stringify({ id: S.id, secenek: secili, miktar: Math.floor(miktar) }) });
      const j = await r.json().catch(() => ({}));
      if (j.ok) { S = j.soru; B = { ...(B || {}), bahis: j.bahis, bakiye: j.bakiye }; mesaj = "✓"; mesajSinif = "iyi"; }
      else { mesaj = (t().hata[j.err] || t().hata.miktar) + (j.err === "tavan" && j.kalan != null ? ` (${j.kalan})` : ""); mesajSinif = "kotu"; }
    } catch (e) { mesaj = "…"; }
    ciz();
  }
  async function canliBak() { try { const r = await fetch(API + "/canli"); if (r.ok) { const c = !!(await r.json()).live; if (c !== canli) { canli = c; ciz(); } } } catch (e) {} }
  let son = 0;
  function dongu() {
    if (document.hidden) return;
    const ara = S && (S.durum === "acik" || S.durum === "kilitli") ? 8000 : 60000;
    if (Date.now() - son >= ara) { son = Date.now(); yukle(); }
  }
  setInterval(dongu, 4000); setInterval(canliBak, 60000);
  document.addEventListener("visibilitychange", dongu);
  document.addEventListener("giris", yukle);
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setTimeout(ciz, 0)));
  canliBak(); yukle(); son = Date.now();
})();

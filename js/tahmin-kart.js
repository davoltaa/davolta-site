// Ana sayfa: #gunluk-oyun bölümünü doldurur (Pikselli — günlük oyun tahmini tanıtımı). Cevap burada yok; sadece günün no'su ve en pikselli görsel.
(function () {
  "use strict";
  const sec = document.getElementById("gunluk-oyun");
  if (!sec) return;
  const API = "https://davolta-giris.davolta.workers.dev";
  const T = {
    tr: { ust: "Günlük oyun", h: "Bu oyunu bilir misin?", p: "Her gün yeni bir oyun, çok pikselli bir görselle başlar. 6 tahminde bil, sonucunu paylaş. Kick ile girersen bildiğinde DavCoin kazanırsın.", btn: "Oyna →", oyn: "Bugün oynadın", tab: "Skor tablosu" },
    en: { ust: "Daily game", h: "Can you name this game?", p: "A new game every day, starting as a super pixelated picture. Guess it in 6 tries and share your result. Log in with Kick to earn DavCoin.", btn: "Play →", oyn: "Played today", tab: "Leaderboard" },
  };
  const st = document.createElement("style");
  st.textContent = `#gunluk-oyun .go-kart{display:grid;grid-template-columns:auto 1fr;gap:22px;align-items:center;background:linear-gradient(180deg,rgba(54,229,211,.07),rgba(20,27,30,.6));border:1px solid var(--line);border-radius:var(--r,18px);padding:20px}
#gunluk-oyun canvas{width:150px;height:150px;image-rendering:pixelated;border:2px solid var(--accent);border-radius:6px;box-shadow:0 0 24px rgba(54,229,211,.3);background:#05070f;display:block}
#gunluk-oyun .go-ust{font:600 12px var(--body);color:var(--accent2);letter-spacing:.08em;text-transform:uppercase}
#gunluk-oyun h2{margin:6px 0 8px}
#gunluk-oyun p{color:var(--muted);max-width:52ch}
#gunluk-oyun .go-eylem{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center}
#gunluk-oyun .go-eylem a.ana{background:var(--accent-bg);color:var(--on-accent);border-color:var(--accent);font-weight:700}
#gunluk-oyun .go-not{font-size:13px;color:var(--kick)}
@media(max-width:620px){#gunluk-oyun .go-kart{grid-template-columns:1fr;justify-items:start;padding:16px}#gunluk-oyun canvas{width:120px;height:120px}}`;
  document.head.appendChild(st);
  let D = null;
  const dil = () => (document.documentElement.lang === "en" ? "en" : "tr");
  function ciz() {
    if (!D) return;
    const x = T[dil()];
    let oynadi = false;
    try { const y = JSON.parse(localStorage.getItem("tahmin:" + D.gun) || "null"); oynadi = !!(y && y.bitti); } catch (e) {}
    sec.innerHTML = `<div class="wrap"><div class="go-kart"><canvas width="150" height="150" aria-hidden="true"></canvas><div>
      <div class="go-ust">🎮 ${x.ust} · #${+D.no || ""}</div><h2>${x.h}</h2><p>${x.p}</p>
      <div class="go-eylem"><a class="btn ana" href="tahmin.html">${x.btn}</a><a class="btn ghost" href="tahmin.html#tTablo">${x.tab}</a>${oynadi ? `<span class="go-not">✓ ${x.oyn}</span>` : ""}</div></div></div></div>`;
    const cv = sec.querySelector("canvas"), ctx = cv.getContext("2d"), im = new Image();
    im.onload = () => { ctx.imageSmoothingEnabled = false; ctx.drawImage(im, 0, 0, cv.width, cv.height); };
    if (/^img\/tahmin\/[a-f0-9]+\.png$/.test(D.gorsel || "")) im.src = D.gorsel;
  }
  fetch(API + "/tahmin/bugun", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j || !j.ok) return;
    D = j; ciz();
    sec.setAttribute("data-hazir", "");
    document.dispatchEvent(new CustomEvent("tahmin-hazir", { detail: { no: j.no } }));
  }).catch(() => {});
  document.addEventListener("dil", ciz);
})();

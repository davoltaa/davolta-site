// Günlük ödül paneli: giriş yapmış kişi siteye girince (o gün almadıysa) 30 günlük ödül takvimi açılır, tıklayarak alır.
// Gün, tutar ve ilerleme sunucuda (giris/ekonomi.js GET/POST /gunluk); burada sadece gösterim. Ses yok.
// Kapatan için sağ altta "🎁 Günlük ödül" düğmesi kalır. giris.js yükler; window.DV_GIRIS gerekir.
(function () {
  if (window.DV_GUNLUK) return;
  const API = "https://davolta-giris.davolta.workers.dev";
  const G = () => window.DV_GIRIS;
  const en = () => document.documentElement.lang === "en";
  const fmt = (n) => Number(n || 0).toLocaleString(en() ? "en-GB" : "tr-TR");
  const trGun = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = {
    tr: { btn: "Günlük ödül", h: "Günlük ödül", gun: (g) => `${g}. gün`, ilerle: (g) => `30 günlük takvimde ${g}. gündesin`, al: "Al", alindi: "Alındı", kilit: "Kilitli",
      not: "Her gün biraz daha fazla. Kaçırırsan sıfırlanmaz, kaldığın günden devam edersin.", yarin: "Yarın yine gel, ödül büyüyor.", bakiye: "Bakiyen", kapat: "Kapat",
      ozel: { sandik: "Sandık", buyuk: "Büyük sandık", efsane: "Efsane sandık" }, seri: (n) => `${n} gün üst üste 🔥`, hata: "Olmadı, tekrar dene." },
    en: { btn: "Daily reward", h: "Daily reward", gun: (g) => `Day ${g}`, ilerle: (g) => `You're on day ${g} of the 30-day calendar`, al: "Claim", alindi: "Claimed", kilit: "Locked",
      not: "A little more every day. Miss a day and nothing resets, you continue where you left off.", yarin: "Come back tomorrow, the reward grows.", bakiye: "Balance", kapat: "Close",
      ozel: { sandik: "Chest", buyuk: "Big chest", efsane: "Legendary chest" }, seri: (n) => `${n} days in a row 🔥`, hata: "Didn't work, try again." },
  };
  const t = () => T[en() ? "en" : "tr"];
  const IKON = { sandik: "🎁", buyuk: "💎", efsane: "👑" };
  let D = null, son = 0, acik = false;

  const css = document.createElement("style");
  css.textContent = `
.dvg-btn{position:fixed;right:16px;bottom:16px;z-index:9990;display:flex;align-items:center;gap:8px;padding:11px 16px;border-radius:999px;border:1px solid rgba(231,180,90,.6);background:#0f1a1c;color:#f2f6f7;font:600 14px Onest,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45)}
.dvg-btn b{color:#e7b45a}.dvg-btn:hover{border-color:#e7b45a}
.dvg-btn .dot{width:8px;height:8px;border-radius:50%;background:#e7b45a;animation:dvgNab 1.6s ease-in-out infinite}
@keyframes dvgNab{50%{opacity:.3}}
.dvg-ort{position:fixed;inset:0;z-index:9995;background:rgba(5,9,10,.72);display:grid;place-items:center;padding:16px;opacity:0;transition:opacity .25s}
.dvg-ort.on{opacity:1}
.dvg-pan,.dvg-pan *{box-sizing:border-box}
.dvg-pan{position:relative;width:min(720px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#121a1d;border:1px solid #24373a;border-radius:20px;padding:22px 22px 18px;color:#eaf3f3;font:15px/1.5 Onest,system-ui,sans-serif;transform:translateY(14px) scale(.98);transition:transform .3s}
.dvg-ort.on .dvg-pan{transform:none}
.dvg-x{position:absolute;right:12px;top:12px;width:36px;height:36px;border-radius:10px;border:1px solid #24373a;background:none;color:#9db1b1;font-size:18px;cursor:pointer}
.dvg-x:hover{color:#eaf3f3;border-color:#36e5d3}
.dvg-pan h2{font:800 22px "Bricolage Grotesque",Onest,system-ui,sans-serif;margin:0 44px 2px 0}
.dvg-alt{color:#9db1b1;font-size:13.5px}
.dvg-bar{height:8px;border-radius:4px;background:#1a2427;margin:14px 0 6px;overflow:hidden}
.dvg-bar i{display:block;height:100%;background:#36e5d3;border-radius:4px;transition:width .6s ease}
.dvg-ust{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:13px;color:#9db1b1}
.dvg-ust b{color:#eaf3f3}
.dvg-izg{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:14px 0 12px}
.dvg-k{position:relative;min-width:0;border:1px solid #24373a;border-radius:12px;background:#162125;padding:8px 4px 7px;text-align:center;min-height:78px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.dvg-k small{font-size:11px;color:#9db1b1}
.dvg-k .ik{font-size:20px;line-height:1.1}
.dvg-k b{font:700 15px Onest,system-ui,sans-serif}
.dvg-k.ozel{border-color:rgba(231,180,90,.45);background:#1c1a14}
.dvg-k.ozel b{color:#e7b45a}
.dvg-k.gecti{opacity:.5}
.dvg-k.gecti::after{content:"✓";position:absolute;right:6px;top:4px;font-size:13px;color:#36e5d3;font-weight:700}
.dvg-k.kilit b{color:#9db1b1}
.dvg-k.kilit .ik{filter:grayscale(.6);opacity:.75}
.dvg-k.bugun{border:2px solid #36e5d3;background:#13292b;box-shadow:0 0 0 4px rgba(54,229,211,.12)}
.dvg-k.bugun.ozel{border-color:#e7b45a;box-shadow:0 0 0 4px rgba(231,180,90,.15)}
.dvg-k.bugun:not(.gecti){animation:dvgParla 2s ease-in-out infinite}
@keyframes dvgParla{50%{box-shadow:0 0 0 7px rgba(54,229,211,.06)}}
.dvg-al{margin-top:3px;padding:5px 12px;border-radius:9px;border:0;background:#2fd8c6;color:#03201d;font:700 13px Onest,system-ui,sans-serif;cursor:pointer}
.dvg-al:disabled{opacity:.6;cursor:default}
.dvg-not{font-size:12.5px;color:#9db1b1;margin:0}
.dvg-ok{font:600 14px Onest,system-ui,sans-serif;color:#e7b45a;min-height:20px;margin-top:6px}
.dvg-p{position:fixed;z-index:9999;pointer-events:none;font-size:18px;will-change:transform,opacity}
@media(max-width:560px){.dvg-pan{padding:18px 14px 14px;border-radius:16px}.dvg-izg{grid-template-columns:repeat(5,1fr);gap:6px}.dvg-k{min-height:70px}.dvg-k b{font-size:14px}.dvg-btn{right:12px;bottom:12px;padding:10px 14px}}
@media(prefers-reduced-motion:reduce){.dvg-ort,.dvg-pan,.dvg-bar i{transition:none}.dvg-k.bugun,.dvg-btn .dot{animation:none}}`;
  document.head.appendChild(css);

  const kapatAnahtar = () => { const u = G() && G().me(); return u ? "dvg_kapat_" + u.id : null; };
  const kapatildiMi = () => { try { return localStorage.getItem(kapatAnahtar()) === trGun(); } catch (e) { return false; } };

  function dugme() {
    let b = document.querySelector(".dvg-btn");
    const goster = D && D.ok && !D.alindi_bugun && !D.baslamadi && !acik;
    if (!goster) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "dvg-btn"; b.onclick = () => ac(); document.body.appendChild(b); }
    b.innerHTML = `<span class="dot" aria-hidden="true"></span>🎁 <span>${t().btn}</span> <b>+${fmt(D.takvim[D.gun - 1])}</b>`;
  }
  async function yukle(zorla) {
    const u = G() && G().me(); if (!u) { D = null; dugme(); return; }
    if (!zorla && Date.now() - son < 60000) return; son = Date.now();
    try {
      const r = await fetch(API + "/gunluk", { headers: { Authorization: "Bearer " + G().tok() }, cache: "no-store" });
      if (!r.ok) return; D = await r.json();
    } catch (e) { return; }
    dugme();
    if (D.ok && !D.alindi_bugun && !D.baslamadi && !acik && !kapatildiMi()) ac();
  }
  function kartlar() {
    const x = t(), alinan = D.alindi_bugun ? D.gun : D.gun - 1;
    return D.takvim.map((c, i) => {
      const g = i + 1, oz = D.ozel[g], bugun = g === D.gun, gecti = g <= alinan;
      const cls = ["dvg-k", oz ? "ozel" : "", bugun ? "bugun" : "", gecti ? "gecti" : "", !gecti && !bugun ? "kilit" : ""].join(" ");
      const ik = oz ? IKON[oz] : "🪙";
      const al = bugun && !gecti ? `<button type="button" class="dvg-al">${x.al}</button>` : "";
      const etiket = `${x.gun(g)}: ${fmt(c)} DavCoin${oz ? " · " + x.ozel[oz] : ""} · ${gecti ? x.alindi : bugun ? x.al : x.kilit}`;
      return `<div class="${cls}" data-g="${g}" aria-label="${etiket}" title="${etiket}"><small>${x.gun(g)}</small><span class="ik" aria-hidden="true">${ik}</span><b>${fmt(c)}</b>${al}</div>`;
    }).join("");
  }
  function ciz(ort, mesaj) {
    const x = t(), alinan = D.alindi_bugun ? D.gun : D.gun - 1, yuzde = Math.round((alinan / D.takvim.length) * 100);
    ort.querySelector(".dvg-pan").innerHTML = `<button type="button" class="dvg-x" aria-label="${x.kapat}">✕</button>
      <h2>🎁 ${x.h}</h2><div class="dvg-alt">${x.ilerle(D.gun)}${D.seri > 1 ? " · " + x.seri(D.seri) : ""}</div>
      <div class="dvg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="30" aria-valuenow="${alinan}"><i style="width:${yuzde}%"></i></div>
      <div class="dvg-ust"><span>${alinan} / ${D.takvim.length}</span><span>${x.bakiye}: <b class="dvg-bak">${fmt(D.bakiye)}</b> 🪙</span></div>
      <div class="dvg-izg">${kartlar()}</div>
      <p class="dvg-not">${D.alindi_bugun ? x.yarin : x.not}</p><div class="dvg-ok" role="status">${mesaj || ""}</div>`;
    ort.querySelector(".dvg-x").onclick = () => kapat(ort);
    const b = ort.querySelector(".dvg-al"); if (b) b.onclick = () => al(ort, b);
  }
  function ac() {
    if (!D || !D.ok || acik) return; acik = true; dugme();
    const ort = document.createElement("div"); ort.className = "dvg-ort"; ort.setAttribute("role", "dialog"); ort.setAttribute("aria-modal", "true"); ort.setAttribute("aria-label", t().h);
    ort.innerHTML = `<div class="dvg-pan"></div>`; document.body.appendChild(ort); ciz(ort);
    ort.addEventListener("click", (e) => { if (e.target === ort) kapat(ort); });
    ort._esc = (e) => { if (e.key === "Escape") kapat(ort); }; document.addEventListener("keydown", ort._esc);
    requestAnimationFrame(() => ort.classList.add("on"));
    const b = ort.querySelector(".dvg-al") || ort.querySelector(".dvg-x"); if (b) b.focus({ preventScroll: true });
  }
  function kapat(ort) {
    if (!D.alindi_bugun) try { localStorage.setItem(kapatAnahtar(), trGun()); } catch (e) {}
    document.removeEventListener("keydown", ort._esc); ort.classList.remove("on"); setTimeout(() => ort.remove(), azHareket ? 0 : 250);
    acik = false; dugme();
  }
  async function al(ort, b) {
    b.disabled = true; const once = D.bakiye || 0, kart = b.closest(".dvg-k"), kr = kart.getBoundingClientRect();
    let j = null;
    try { const r = await fetch(API + "/gunluk", { method: "POST", headers: { Authorization: "Bearer " + G().tok() } }); j = r.ok ? await r.json() : null; } catch (e) {}
    if (!j || !j.ok) { b.disabled = false; ort.querySelector(".dvg-ok").textContent = t().hata; return; }
    const miktar = j.alindi ? j.miktar : 0; D = j; ciz(ort, miktar ? `+${fmt(miktar)} DavCoin` : "");
    if (miktar) { kutla(kr, D.ozel[D.gun]); say(ort.querySelector(".dvg-bak"), once, D.bakiye); }
    document.dispatchEvent(new CustomEvent("dv-gunluk", { detail: j }));
    dugme();
  }
  function say(el, a, b) {
    if (!el || azHareket) { if (el) el.textContent = fmt(b); return; }
    const t0 = performance.now(), sure = 900;
    const adim = (now) => { const k = Math.min(1, (now - t0) / sure); el.textContent = fmt(Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(adim); };
    requestAnimationFrame(adim);
  }
  function kutla(r, oz) {
    if (azHareket) return;
    const n = oz ? 26 : 14, cx = r.left + r.width / 2, cy = r.top + r.height / 2, ik = oz ? ["🪙", "✨", IKON[oz]] : ["🪙", "✨"];
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span"); p.className = "dvg-p"; p.textContent = ik[i % ik.length]; p.style.left = cx + "px"; p.style.top = cy + "px"; document.body.appendChild(p);
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
      p.animate([{ transform: "translate(-50%,-50%) scale(.6)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 40}px)) scale(1)`, opacity: 0 }],
        { duration: 800 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => p.remove();
    }
  }
  window.DV_GUNLUK = { ac: () => (D ? ac() : yukle(true).then(() => ac())), yenile: () => yukle(true) };
  document.addEventListener("giris", () => setTimeout(() => yukle(true), 400));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) yukle(false); });
  document.addEventListener("dil", () => { dugme(); const o = document.querySelector(".dvg-ort"); if (o && D) ciz(o); });
  setTimeout(() => yukle(true), 1200);
})();

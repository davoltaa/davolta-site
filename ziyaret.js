// Anonim ziyaret sayacı (kendi sunucumuz, çerez/dış servis yok). Sayfa açılışında 1 istek, sekme açık ve görünürken 45 sn'de bir "buradayım".
// OBS sayfaları, yönetim paneli ve "izleme yapma" (DNT/GPC) açık tarayıcılar sayılmaz. Sunucu: giris/ziyaret.js
(function () {
  if (window.__dvZ) return; window.__dvZ = 1;
  if (location.protocol !== "https:" || navigator.webdriver || navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  const ad = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index";
  if (/^(obs-|jenerik|yonetim|google)/.test(ad)) return;
  const s = ad === "index" ? "ana" : ad, API = "https://davolta-giris.davolta.workers.dev/z";
  const g = () => { try { return window.DV_GIRIS && window.DV_GIRIS.me() ? 1 : 0; } catch (e) { return 0; } };
  const yolla = (y, ek) => { try { fetch(API, { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain" }, body: JSON.stringify(Object.assign({ s, y, g: g() }, ek)) }).catch(() => {}); } catch (e) {} };
  yolla(1, { r: document.referrer || "" });
  setInterval(() => { if (document.visibilityState === "visible") yolla(0); }, 45000);
  document.addEventListener("visibilitychange", () => yolla(document.visibilityState === "visible" ? 0 : 2));
})();

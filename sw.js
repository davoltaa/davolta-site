// Davolta service worker: sadece "yayında" bildirimleri (sayfa önbelleği yok).
const API = "https://davolta-giris.davolta.workers.dev";
const KICK = "https://kick.com/davoltaa";
try { importScripts("/js/kufur.js?v=1"); } catch (_) {}   // küfür/argo yayın başlığı bildirimde gösterilmez

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  e.waitUntil((async () => {
    let body = "Kick'te canlı, gel!";
    let tr = true;
    try { tr = !/^en/i.test(self.navigator.language || "tr"); } catch (_) {}
    try {
      const r = await fetch(API + "/canli", { cache: "no-store" });
      const d = await r.json();
      if (!d.live) {
        // Yayın kapalıyken gelen push = abonelik denemesi
        return self.registration.showNotification(tr ? "Bildirimler açık ✓" : "Notifications on ✓", {
          body: tr ? "Davolta yayına girince haber vereceğiz." : "We'll tell you when Davolta goes live.",
          icon: "/favicon.png", tag: "davolta-canli", data: { url: "https://davoltamedia.com/" },
        });
      }
      const kufur = self.DV_KUFUR && self.DV_KUFUR.var(d.title);
      const parts = [kufur ? "" : d.title, d.game].filter(Boolean);
      if (parts.length) body = parts.join(" · ");
      else if (!tr) body = "Live on Kick now, come hang out!";
    } catch (_) { if (!tr) body = "Live on Kick now, come hang out!"; }
    await self.registration.showNotification(tr ? "Davolta yayında!" : "Davolta is live!", {
      body, icon: "/favicon.png", badge: "/favicon.png", tag: "davolta-canli", renotify: true,
      data: { url: KICK },
    });
  })());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || KICK;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) if (c.url.startsWith(url) && "focus" in c) return c.focus();
    return self.clients.openWindow(url);
  })());
});

// Paylaşılabilir karakter kartı: "Davolta'nın kampındayım" görseli (1080x1920 hikâye / 1080x1080 kare), tamamen tarayıcıda çizilir.
// Sunucuya hiçbir şey gönderilmez. İndir + destekleyen telefonda Web Share (Instagram/TikTok vb.).
// karakter.html: "Kaydet"in yanına "📸 Kartımı paylaş" düğmesi (karakter YO_EDITOR'dan). profil.html: kendi profilinde karakterin altına.
(function () {
  if (window.DVKart) return;
  const en = () => document.documentElement.lang === "en";
  const T = {
    tr: { btn: "📸 Kartımı paylaş", h: "Karakter kartın", hik: "Hikâye 9:16", kare: "Kare 1:1", indir: "⬇ İndir", paylas: "📤 Paylaş", kapat: "Kapat", baslik: "Davolta'nın kampındayım", alt: "Sen de karakterini yap, kampa gel", ipucu: "İndirip Instagram/TikTok hikâyene ekleyebilirsin." },
    en: { btn: "📸 Share my card", h: "Your character card", hik: "Story 9:16", kare: "Square 1:1", indir: "⬇ Download", paylas: "📤 Share", kapat: "Close", baslik: "I'm at Davolta's camp", alt: "Make your character, join the camp", ipucu: "Download it and add it to your Instagram/TikTok story." },
  };
  const t = () => T[en() ? "en" : "tr"];
  const ADRES = "davoltamedia.com/kamp";

  // Basit tohumlu rastgele: yıldızlar her seferinde aynı yerde
  const rnd = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

  async function ciz(g, ad, kare) {
    const W = 1080, Hh = kare ? 1080 : 1920;
    const c = document.createElement("canvas"); c.width = W; c.height = Hh;
    const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
    try { await Promise.all(["700 80px 'Pixelify Sans'", "800 80px 'Bricolage Grotesque'"].map((f) => document.fonts.load(f))); } catch (e) {}
    const FP = "'Pixelify Sans','Bricolage Grotesque',system-ui,sans-serif";
    // Gece göğü
    const gk = x.createLinearGradient(0, 0, 0, Hh); gk.addColorStop(0, "#070b1d"); gk.addColorStop(0.55, "#1b2440"); gk.addColorStop(1, "#2a1d3a");
    x.fillStyle = gk; x.fillRect(0, 0, W, Hh);
    const r = rnd(1234);
    for (let i = 0; i < (kare ? 90 : 150); i++) { const s = r() < 0.15 ? 6 : 3; x.fillStyle = `rgba(242,251,250,${0.35 + r() * 0.6})`; x.fillRect(Math.floor(r() * W / 3) * 3, Math.floor(r() * Hh * 0.55 / 3) * 3, s, s); }
    // Ay
    x.fillStyle = "#f2e9c9"; x.beginPath(); x.arc(W - 170, kare ? 380 : 230, 70, 0, 7); x.fill(); x.fillStyle = "#1b2440"; x.beginPath(); x.arc(W - 140, kare ? 360 : 210, 62, 0, 7); x.fill();
    // Zemin
    const yer = kare ? 760 : 1380;
    x.fillStyle = "#14301f"; x.fillRect(0, yer, W, Hh - yer);
    x.fillStyle = "#1c4229"; for (let i = 0; i < W; i += 24) x.fillRect(i, yer, 12, 12);
    // Ateş + ışık
    const fx = W / 2 + (kare ? 250 : 260), fy = yer + 30;
    const isik = x.createRadialGradient(fx, fy - 40, 10, fx, fy - 40, kare ? 420 : 560); isik.addColorStop(0, "rgba(255,170,60,.45)"); isik.addColorStop(1, "rgba(255,170,60,0)");
    x.fillStyle = isik; x.fillRect(0, 0, W, Hh);
    const P = kare ? 16 : 22;
    const blok = (bx, by, w, h, renk) => { x.fillStyle = renk; x.fillRect(fx + bx * P, fy + by * P, w * P, h * P); };
    blok(-5, 0, 10, 2, "#5a3a22"); blok(-4, -1, 8, 1, "#7a5232");
    blok(-3, -4, 6, 3, "#e8582a"); blok(-2, -7, 4, 3, "#f2b232"); blok(-1, -9, 2, 2, "#ffe58a"); blok(-1, -3, 2, 2, "#ffe58a");
    // Karakter (32x32 "bekle" karesi, büyük ölçek)
    const sheet = window.YOKarakter && window.YOKarakter.sheet(g);
    const olc = kare ? 13 : 18, kw = 32 * olc, kx = Math.round(W / 2 - kw / 2 - (kare ? 120 : 90)), ky = yer - kw + olc * 3;
    x.fillStyle = "rgba(0,0,0,.35)"; x.beginPath(); x.ellipse(kx + kw / 2, yer + olc, kw * 0.3, olc * 2, 0, 0, 7); x.fill();
    if (sheet) x.drawImage(sheet, 0, 0, 32, 32, kx, ky, kw, kw);
    // Yazılar
    x.textAlign = "center"; x.textBaseline = "alphabetic";
    const yaz = (s, y, px, renk, w = 800) => { let p = px; x.font = `${w} ${p}px ${FP}`; while (x.measureText(s).width > W - 120 && p > 30) { p -= 4; x.font = `${w} ${p}px ${FP}`; } x.fillStyle = "rgba(0,0,0,.45)"; x.fillText(s, W / 2 + 5, y + 6); x.fillStyle = renk; x.fillText(s, W / 2, y); };
    const ust = kare ? 150 : 330;
    yaz(t().baslik, ust, kare ? 82 : 104, "#f2fbfa");
    // Kick adı rozeti
    const adY = ust + (kare ? 95 : 140);
    x.font = `700 ${kare ? 50 : 62}px ${FP}`;
    const adW = x.measureText(ad).width, rz = kare ? 70 : 84, top = rz + 20 + adW + 40, sx = W / 2 - top / 2, h = kare ? 84 : 100;
    x.fillStyle = "rgba(10,15,28,.75)"; x.beginPath(); x.roundRect(sx, adY - h + 22, top, h, 24); x.fill();
    x.fillStyle = "#53fc18"; x.fillRect(sx + 18, adY - h + 22 + (h - rz) / 2, rz, rz);
    x.fillStyle = "#03130a"; x.font = `800 ${Math.round(rz * 0.72)}px ${FP}`; x.textAlign = "center"; x.fillText("K", sx + 18 + rz / 2, adY - h + 22 + (h - rz) / 2 + rz * 0.78);
    x.textAlign = "left"; x.fillStyle = "#9af5ec"; x.font = `700 ${kare ? 50 : 62}px ${FP}`; x.fillText(ad, sx + 18 + rz + 20, adY - 4);
    x.textAlign = "center";
    // Alt: davet + adres
    const altY = kare ? Hh - 120 : Hh - 260;
    yaz(t().alt, altY, kare ? 40 : 50, "#cfe3e3", 600);
    x.font = `800 ${kare ? 52 : 66}px ${FP}`; const aw = x.measureText(ADRES).width + 70, ah = kare ? 78 : 96, ay = altY + (kare ? 30 : 46);
    x.fillStyle = "#36e5d3"; x.beginPath(); x.roundRect(W / 2 - aw / 2, ay, aw, ah, 20); x.fill();
    x.fillStyle = "#03201d"; x.fillText(ADRES, W / 2, ay + ah * 0.7);
    return c;
  }

  let o = null;
  function kapat() { if (o) { o.remove(); o = null; document.removeEventListener("keydown", esc); } }
  function esc(e) { if (e.key === "Escape") kapat(); }
  async function ac(g, ad) {
    if (o || !g) return;
    ad = String(ad || "").slice(0, 25) || (en() ? "Camper" : "Kampçı");
    const x = t();
    o = document.createElement("div");
    o.style.cssText = "position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:12px";
    o.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${x.h}" style="background:#141b2e;color:#f2fbfa;border:1px solid #2b3658;border-radius:16px;padding:16px;width:min(440px,100%);max-height:calc(100vh - 24px);overflow:auto;font:14px/1.4 system-ui,sans-serif;text-align:center">
      <div style="display:flex;gap:6px;justify-content:center;margin-bottom:10px"><button type="button" data-m="hik" class="btn">${x.hik}</button><button type="button" data-m="kare" class="btn">${x.kare}</button></div>
      <div data-on style="display:flex;justify-content:center;min-height:200px;align-items:center">…</div>
      <p style="color:#9db1b1;font-size:12.5px;margin:10px 0">${x.ipucu}</p>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" class="btn ana" data-k="indir">${x.indir}</button><button type="button" class="btn" data-k="paylas" hidden>${x.paylas}</button><button type="button" class="btn" data-k="kapat">${x.kapat}</button></div></div>`;
    document.body.append(o); document.addEventListener("keydown", esc);
    o.addEventListener("mousedown", (e) => { if (e.target === o) kapat(); });
    let mod = "hik", tuval = null, blob = null;
    const dosyaAdi = () => `davolta-kamp-${ad.replace(/[^\w-]/g, "") || "kart"}-${mod}.png`;
    async function yenile() {
      o.querySelectorAll("[data-m]").forEach((b) => { b.style.outline = b.dataset.m === mod ? "2px solid #36e5d3" : ""; });
      tuval = await ciz(g, ad, mod === "kare"); blob = await new Promise((r) => tuval.toBlob(r, "image/png"));
      tuval.style.cssText = `width:${mod === "kare" ? 300 : 220}px;height:auto;border-radius:10px;image-rendering:pixelated;box-shadow:0 6px 24px rgba(0,0,0,.5)`;
      const yer = o && o.querySelector("[data-on]"); if (!yer) return; yer.innerHTML = ""; yer.append(tuval);
      const pb = o.querySelector('[data-k="paylas"]');
      try { pb.hidden = !(navigator.canShare && navigator.canShare({ files: [new File([blob], dosyaAdi(), { type: "image/png" })] })); } catch (e) { pb.hidden = true; }
    }
    o.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => { mod = b.dataset.m; yenile(); });
    o.querySelector('[data-k="kapat"]').onclick = kapat;
    o.querySelector('[data-k="indir"]').onclick = () => { if (!blob) return; const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = dosyaAdi(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    o.querySelector('[data-k="paylas"]').onclick = async () => { if (!blob) return; try { await navigator.share({ files: [new File([blob], dosyaAdi(), { type: "image/png" })], text: x.baslik + " 🔥 " + ADRES }); } catch (e) {} };
    await yenile();
  }
  window.DVKart = { ac, ciz };

  // karakter.html: Kaydet'in yanına
  const kd = document.getElementById("bKaydet");
  if (kd) {
    const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.id = "bKart"; b.textContent = t().btn;
    kd.after(b);
    b.onclick = () => { const G = window.DV_GIRIS, me = G && G.me && G.me(); const g = window.YO_EDITOR && window.YO_EDITOR.al(); ac(g, me ? me.n : ""); };
  }
  // profil.html: kendi profilinde (karakter "düzenle" bağlantısı olan kutu) karakterin altına
  if (/profil/.test(location.pathname)) {
    const ekle = async () => {
      const kutu = document.querySelector(".yo-prof"); if (!kutu || kutu.querySelector(".dv-kart") || !kutu.querySelector('a[href="karakter.html"]') || kutu.classList.contains("yo-yok")) return;
      const G = window.DV_GIRIS, me = G && G.me && G.me(); if (!me || !window.YOAvatar) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "dv-kart"; b.textContent = t().btn;
      b.style.cssText = "display:block;margin:6px auto 0;padding:6px 10px;border-radius:999px;border:1px solid var(--line,#24373a);background:transparent;color:inherit;font:600 12px inherit;cursor:pointer";
      kutu.append(b);
      b.onclick = async () => { const g = await window.YOAvatar.getir(me.n); if (g) ac(g, me.n); };
    };
    new MutationObserver(ekle).observe(document.body, { childList: true, subtree: true });
    ekle();
  }
})();

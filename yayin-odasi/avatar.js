// Sıralamalarda Yayın Odası karakteri: kürsüde tam boy karakter, tablo ve listelerde kafa kırpılmış 32x32 avatar.
// Karakteri olmayan kullanıcıda hiçbir şey değişmez. Veri: Worker /karakterler?u=a,b (tek toplu istek, önbellekli).
// Gerekli: yayin-odasi/karakter.js (YOKarakter). İsimleri ortak.js'in .pn bağlantılarından bulur.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const YK = window.YOKarakter; if (!YK) return;
  const KAP = "#ayin, #topluluk, #rest_l, [data-yo-av]";   // avatar gösterilecek bölümler
  const veri = new Map();       // ad_küçük → karakter | null
  const bekleyen = new Set();
  const lc = (s) => String(s || "").trim().toLowerCase();

  // Kafa: ilk kareyi çiz, en üst dolu satırdan başlayan kareyi bul, 32x32'ye büyüt
  const kafaOnbellek = new Map();
  function kafa(g) {
    const anahtar = JSON.stringify(g);
    if (kafaOnbellek.has(anahtar)) return kafaOnbellek.get(anahtar);
    const c = document.createElement("canvas"); c.width = 32; c.height = 32;
    const x = c.getContext("2d"); YK.kare(g, YK.ANIM.bekle[0]).yaz(x, 0, 0);
    const d = x.getImageData(0, 0, 32, 32).data;
    let ust = 32, sol = 32, sag = 0;
    for (let y = 0; y < 32; y++) for (let i = 0; i < 32; i++) if (d[(y * 32 + i) * 4 + 3] > 0) { if (y < ust) ust = y; }
    const alt = Math.min(32, ust + 17);
    for (let y = ust; y < alt; y++) for (let i = 0; i < 32; i++) if (d[(y * 32 + i) * 4 + 3] > 0) { if (i < sol) sol = i; if (i > sag) sag = i; }
    const boy = Math.max(alt - ust, sag - sol + 1, 12);
    const cx = Math.round((sol + sag + 1) / 2), sx = Math.max(0, Math.min(32 - boy, cx - Math.round(boy / 2)));
    const o = document.createElement("canvas"); o.width = 32; o.height = 32;
    const ox = o.getContext("2d"); ox.imageSmoothingEnabled = false;
    ox.drawImage(c, sx, Math.max(0, ust - 1), boy, boy, 0, 0, 32, 32);
    kafaOnbellek.set(anahtar, o);
    return o;
  }
  function kopya(src, sinif, w, h) {
    const c = document.createElement("canvas"); c.width = src.width; c.height = src.height; c.className = sinif;
    c.getContext("2d").drawImage(src, 0, 0); if (w) { c.style.width = w + "px"; c.style.height = (h || w) + "px"; }
    c.setAttribute("aria-hidden", "true"); return c;
  }
  function tamBoy(g) {
    const c = document.createElement("canvas"); c.width = 32; c.height = 32; c.className = "yo-boy"; c.setAttribute("aria-hidden", "true");
    YK.kare(g, YK.ANIM.bekle[0]).yaz(c.getContext("2d"), 0, 0); return c;
  }

  // Kürsü dansları: sayfa açılışında 10 danstan 3'ü rastgele ve birbirinden farklı seçilir (1., 2., 3. sıraya)
  const DANS3 = YK.DANSLAR ? [...YK.DANSLAR].sort(() => Math.random() - 0.5).slice(0, 3) : [];
  const dansEden = [];   // { c, sheet, d }
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function dansci(g, spot) {
    const sira = Math.max(1, Math.min(3, parseInt((spot.className.match(/\br(\d)\b/) || [])[1] || "1", 10)));
    const ad = DANS3[sira - 1] || DANS3[0], d = YK.DANS[ad], sheet = YK.dansSheet(g, ad);
    const c = document.createElement("canvas"); c.width = 32; c.height = 42; c.className = "yo-boy yo-dans"; c.title = d.ad; c.setAttribute("aria-hidden", "true");
    const o = { c, sheet, d, ad, ctx: c.getContext("2d") }; dansEden.push(o); dansCiz(o, 0);
    if (dansEden.length === 1 && !azHareket) requestAnimationFrame(dansDongu);
    return c;
  }
  function dansCiz(o, t) {
    // 128 BPM, ortak saat (herkesin kürsüsü aynı vuruşta); dansAt yoksa eski kare kare çizim
    if (!azHareket && typeof YK.dansAt === "function" && o.ad) {
      const d = YK.dansAt(o.ad, Date.now() + (window.YO_SAAT_FARK || 0));
      o.ctx.clearRect(0, 0, 32, 42); o.ctx.drawImage(o.sheet, d.i * 32, 0, 32, 32, 0, 10 + d.dy, 32, 32); return;
    }
    const f = azHareket ? 0 : Math.floor(t / o.d.ms) % o.d.n;
    o.ctx.clearRect(0, 0, 32, 42); o.ctx.drawImage(o.sheet, f * 32, 0, 32, 32, 0, 10 + (o.d.dy[f] || 0), 32, 32);
  }
  let sonDans = 0;
  function dansDongu(t) {
    requestAnimationFrame(dansDongu);
    if (document.hidden || t - sonDans < 50) return; sonDans = t;   // en fazla 20 fps
    for (let i = dansEden.length - 1; i >= 0; i--) { const o = dansEden[i]; if (!o.c.isConnected) { dansEden.splice(i, 1); continue; } dansCiz(o, t); }
  }

  function uygula() {
    document.querySelectorAll(KAP).forEach((kap) => kap.querySelectorAll(".pn").forEach((pn) => {
      const k = pn.dataset.u || lc(pn.textContent); const g = veri.get(k);
      if (!g) return;
      const spot = pn.closest(".spot");
      if (spot) {   // aylık kürsü: temsili figür yerine kendi karakteri, dans ederek
        const who = spot.querySelector(".who");
        if (who && !who.querySelector(".yo-boy")) { const svg = who.querySelector("svg"); const c = YK.dansSheet ? dansci(g, spot) : tamBoy(g); if (svg) { svg.style.display = "none"; svg.after(c); } else who.prepend(c); }
        return;
      }
      if (pn.querySelector(".yo-av")) return;
      pn.prepend(kopya(kafa(g), "yo-av"));
    }));
  }
  let zam = null;
  async function tara() {
    const adlar = new Set();
    document.querySelectorAll(KAP).forEach((kap) => kap.querySelectorAll(".pn").forEach((pn) => { const k = pn.dataset.u || lc(pn.textContent); if (k && !veri.has(k) && !bekleyen.has(k)) adlar.add(k); }));
    if (adlar.size) {
      const l = [...adlar].slice(0, 40); l.forEach((k) => bekleyen.add(k));
      try {
        const r = await fetch(API + "/karakterler?u=" + encodeURIComponent(l.join(",")));
        const j = r.ok ? await r.json() : { items: {} };
        l.forEach((k) => { veri.set(k, (j.items || {})[k] || null); bekleyen.delete(k); });
      } catch (e) { l.forEach((k) => bekleyen.delete(k)); }
    }
    uygula();
  }
  const st = document.createElement("style");
  st.textContent = ".yo-av{width:22px;height:22px;image-rendering:pixelated;vertical-align:-5px;margin-right:6px;border-radius:5px;background:#0b1020;box-shadow:0 0 0 1px rgba(54,229,211,.45)}" +
    ".yo-dans{width:84px!important;height:110px!important;animation:none!important}.yo-boy{width:84px;height:84px;image-rendering:pixelated;display:block;margin:0 auto;filter:drop-shadow(0 0 10px rgba(54,229,211,.35));animation:yoBob 2.4s ease-in-out infinite}" +
    "@keyframes yoBob{50%{transform:translateY(-3px)}}@media(prefers-reduced-motion:reduce){.yo-boy{animation:none}}";
  document.head.appendChild(st);
  window.YOAvatar = { kafa, tamBoy, getir: async (ad) => { const k = lc(ad); if (!veri.has(k)) { try { const r = await fetch(API + "/karakterler?u=" + encodeURIComponent(k)); const j = await r.json(); veri.set(k, (j.items || {})[k] || null); } catch (e) { return null; } } return veri.get(k); } };
  new MutationObserver(() => { clearTimeout(zam); zam = setTimeout(tara, 200); }).observe(document.body, { childList: true, subtree: true });
  tara();
})();

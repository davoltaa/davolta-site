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

  function uygula() {
    document.querySelectorAll(KAP).forEach((kap) => kap.querySelectorAll(".pn").forEach((pn) => {
      const k = pn.dataset.u || lc(pn.textContent); const g = veri.get(k);
      if (!g) return;
      const spot = pn.closest(".spot");
      if (spot) {   // aylık kürsü: temsili figür yerine kendi karakteri
        const who = spot.querySelector(".who");
        if (who && !who.querySelector(".yo-boy")) { const svg = who.querySelector("svg"); const c = tamBoy(g); if (svg) { svg.style.display = "none"; svg.after(c); } else who.prepend(c); }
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
    ".yo-boy{width:84px;height:84px;image-rendering:pixelated;display:block;margin:0 auto;filter:drop-shadow(0 0 10px rgba(54,229,211,.35));animation:yoBob 2.4s ease-in-out infinite}" +
    "@keyframes yoBob{50%{transform:translateY(-3px)}}@media(prefers-reduced-motion:reduce){.yo-boy{animation:none}}";
  document.head.appendChild(st);
  window.YOAvatar = { kafa, tamBoy, getir: async (ad) => { const k = lc(ad); if (!veri.has(k)) { try { const r = await fetch(API + "/karakterler?u=" + encodeURIComponent(k)); const j = await r.json(); veri.set(k, (j.items || {})[k] || null); } catch (e) { return null; } } return veri.get(k); } };
  new MutationObserver(() => { clearTimeout(zam); zam = setTimeout(tara, 200); }).observe(document.body, { childList: true, subtree: true });
  tara();
})();

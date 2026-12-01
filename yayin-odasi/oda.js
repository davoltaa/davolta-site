// Kamp: piksel sahne. İki mod:
//   data-mod="tam" (kamp.html): tam ekran sahne
//   varsayılan (ana sayfa #yayin-odasi): küçük "Kampa gir" kartı (kamptaki karakterlerin kafaları + sayı), sahne yüklenmez
// Sahnede: karakter oluşturmuş kullanıcılar (son 40), giriş yaptıysan sen; ayın ilk 3'üne taç.
// Sağdaki piksel ekran Kick'in canlı küçük resmini gösterir (/canli → kare); ikinci bir video açılmaz.
// Gerekli: yayin-odasi/sprites/meta.js, karakter.js, sahne.js. Kap: <section id="yayin-odasi">.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const kap = document.getElementById("yayin-odasi");
  if (!kap || !window.YayinSahnesi || !window.YO_META) return;
  const G = () => window.DV_GIRIS;
  const lc = (s) => String(s || "").toLowerCase();
  const T = {
    tr: { h: "Kamp.", gir: "🏕️ Kampa gir →", p: "Kampın ateşi yanıyor. Karakterini oluşturan herkes burada; yayın açılınca ekran başına toplanıyoruz.", olustur: "🎮 Karakterini oluştur", duzenle: "Karakterini düzenle", izle: "Kick'te izle →", sayi: (n) => n + " kişi kampta", bos: "Kamp henüz boş. İlk karakteri sen oluştur!" },
    en: { h: "The Camp.", gir: "🏕️ Enter the camp →", p: "The campfire is lit. Everyone who made a character hangs out here; when the stream starts, we gather at the screen.", olustur: "🎮 Create your character", duzenle: "Edit your character", izle: "Watch on Kick →", sayi: (n) => n + " at the camp", bos: "The camp is empty. Be the first to make a character!" },
  };
  const t = () => T[document.documentElement.lang === "en" ? "en" : "tr"];

  const TAM = kap.dataset.mod === "tam";   // kamp.html: büyük dünya; ana sayfa: küçük kamp + "Kampa gir"
  kap.innerHTML = `<div class="wrap"><div class="head"><h2 id="yo_h"></h2><p id="yo_p" class="yo-alt"></p></div>
    <div class="yo-kutu"><canvas id="yoSahne" aria-label="Yayın Odası sahnesi"></canvas>
      <div class="yo-ust"><span class="yo-sayi" id="yoSayi"></span><span class="yo-sayi yo-aktif" id="yoAktif"></span></div></div>
    <div class="yo-dugmeler">${TAM ? "" : '<a class="btn ghost yo-ana" id="yoGir" href="kamp.html"></a>'}<a class="btn ghost${TAM ? " yo-ana" : ""}" id="yoOlustur" href="karakter.html"></a><a class="btn ghost" id="yoIzle" href="https://kick.com/davoltaa" target="_blank" rel="noopener"></a></div></div>`;
  const st = document.createElement("style");
  st.textContent = `.yo-kutu{position:relative;border-radius:var(--r,18px);overflow:hidden;border:1px solid var(--line);box-shadow:0 0 40px rgba(54,229,211,.08)}
#yoSahne{display:block;width:100%;height:clamp(220px,34vw,360px);image-rendering:pixelated;background:#0b0f1e}
.yo-ust{position:absolute;left:12px;top:10px;display:flex;gap:8px;pointer-events:none}
.yo-sayi{font:600 12.5px var(--body);background:rgba(10,13,26,.75);color:var(--accent2);padding:4px 10px;border-radius:999px;border:1px solid rgba(54,229,211,.35)}
.yo-sayi:empty{display:none}.yo-aktif{color:#7bf04a;border-color:rgba(123,240,74,.45);max-width:60vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yo-alt{color:var(--muted);max-width:60ch}
.yo-dugmeler{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.yo-ana{background:var(--accent-bg);color:var(--on-accent);border-color:var(--accent-bg)}`;
  document.head.appendChild(st);
  // Ad etiketleri için piksel yazı tipi (yüklenemezse monospace kullanılır)
  if (!document.querySelector("link[data-pixelify]")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.pixelify = "1"; l.href = "https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;600&display=swap"; document.head.appendChild(l); }

  let sahne = null, kendim = null;
  function yazilar(n) {
    const x = t(), me = G() && G().me();
    document.getElementById("yo_h").textContent = x.h;
    document.getElementById("yo_p").textContent = x.p;
    document.getElementById("yoOlustur").textContent = me && kendim ? x.duzenle : x.olustur;
    document.getElementById("yoIzle").textContent = x.izle;
    const gir = document.getElementById("yoGir"); if (gir) gir.textContent = x.gir;
    if (n != null) document.getElementById("yoSayi").textContent = n ? x.sayi(n) : x.bos;
  }
  yazilar();

  const resim = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  async function kur() {
    const [atlas, efekt] = await Promise.all([resim("yayin-odasi/sprites/karakterler.png"), resim("yayin-odasi/sprites/efektler.png")]);
    const Sinif = (TAM && window.KampDunyasi) || window.YayinSahnesi;
    sahne = new Sinif(document.getElementById("yoSahne"), { meta: window.YO_META, atlas, efekt, adlar: true });
    window.YO_SAHNE = sahne;
    let liste = [];
    try { const r = await fetch(API + "/karakterler?son=40"); if (r.ok) liste = (await r.json()).items || []; } catch (e) {}
    for (const k of liste) sahne.ekle({ id: "u:" + lc(k.ad), ad: k.ad, gorunum: k.g });
    // Giriş yaptıysan kendin (listede yoksa ya da değiştiyse en güncel halin)
    const me = G() && G().me();
    if (me) {
      try {
        const r = await fetch(API + "/karakter", { headers: { Authorization: "Bearer " + G().tok() } });
        const j = r.ok ? await r.json() : {};
        if (j.g) { kendim = j.g; sahne.cikar("u:" + lc(me.n)); sahne.ekle({ id: "u:" + lc(me.n), ad: me.n, gorunum: j.g, kenardan: true, ben: true }); }
      } catch (e) {}
    }
    // Ayın ilk 3'ü taç takar (sıralama verisi varsa)
    const D = window.DAVOLTA || {}, M = (D.periods || {}).month || {};
    const ilk = ((M.ok ? M.top : D.loyal) || []).slice(0, 3).map((x) => "u:" + lc(x.name)).filter((id) => sahne.kisiler.has(id));
    if (ilk.length) sahne.ilkUc(ilk);
    yazilar(sahne.kisiler.size);
    ekran(); setInterval(ekran, 60000);
    aktifler(); setInterval(aktifler, 30000);
  }
  // Sitede o an aktif olanlar: sahnede belirgin (motor destekliyorsa sahne.aktif), üstte yeşil şerit
  let aktifSet = new Set();
  async function aktifler() {
    let adlar = [];
    try { const r = await fetch(API + "/aktifler"); if (r.ok) adlar = (await r.json()).items || []; } catch (e) { return; }
    const yeni = new Set(adlar.map(lc));
    if (sahne && typeof sahne.aktif === "function") {
      for (const k of yeni) if (!aktifSet.has(k)) sahne.aktif("u:" + k, true);
      for (const k of aktifSet) if (!yeni.has(k)) sahne.aktif("u:" + k, false);
    }
    aktifSet = yeni;
    const el = document.getElementById("yoAktif");
    if (el) el.textContent = adlar.length ? (document.documentElement.lang === "en" ? "🟢 Online now: " : "🟢 Şu an sitede: ") + adlar.slice(0, 8).join(", ") + (adlar.length > 8 ? " +" + (adlar.length - 8) : "") : "";
  }
  async function ekran() {
    try { const r = await fetch(API + "/canli"); const d = await r.json(); sahne && sahne.ekran({ canli: !!d.live, kare: d.kare || null }); } catch (e) {}
  }
  // Sahne görünür olunca kur (sayfa açılışını yavaşlatmasın)
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); kur().catch(() => {}); } }, { rootMargin: "300px" });
  io.observe(kap);
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setTimeout(() => yazilar(sahne ? sahne.kisiler.size : null), 0)));
  document.addEventListener("giris", () => yazilar(sahne ? sahne.kisiler.size : null));

  // Ana sayfa kartı: son karakterlerin kafaları + sayı + "Kampa gir"
  async function ozet() {
    kap.innerHTML = `<div class="wrap"><a class="yo-kart" href="kamp.html"><div class="yo-kafalar" id="yoKafalar"></div><div class="yo-metin"><b id="yo_h"></b><span id="yo_p"></span></div><span class="btn yo-ana" id="yoGir"></span></a></div>`;
    const st = document.createElement("style");
    st.textContent = `.yo-kart{display:flex;align-items:center;gap:18px;flex-wrap:wrap;padding:18px 20px;border-radius:var(--r,18px);border:1px solid rgba(54,229,211,.35);background:radial-gradient(500px 200px at 0% 100%,rgba(255,138,42,.16),transparent 70%),linear-gradient(160deg,#141f2e,#0d1420);text-decoration:none;color:inherit;transition:transform .15s,box-shadow .2s}
.yo-kart:hover{transform:translateY(-2px);box-shadow:0 0 30px rgba(54,229,211,.15)}
.yo-kafalar{display:flex;gap:4px;flex-wrap:wrap;max-width:320px}.yo-kafalar canvas{width:36px;height:36px;image-rendering:pixelated;border-radius:8px;background:#0b1020;box-shadow:0 0 0 1px rgba(54,229,211,.4)}
.yo-kafalar .bos{font-size:34px}
.yo-metin{flex:1;min-width:220px;display:flex;flex-direction:column;gap:2px}.yo-metin b{font:700 24px var(--display)}.yo-metin span{color:var(--muted);font-size:14px}
.yo-ana{background:var(--accent-bg);color:var(--on-accent);border-color:var(--accent-bg)}`;
    document.head.appendChild(st);
    const yaz = (n) => { const x = t(); document.getElementById("yo_h").textContent = x.h; document.getElementById("yo_p").textContent = n == null ? x.p : (n ? x.sayi(n) + " · " + x.p : x.bos); document.getElementById("yoGir").textContent = x.gir; };
    yaz(null);
    let liste = [];
    try { const r = await fetch(API + "/karakterler?son=40"); if (r.ok) liste = (await r.json()).items || []; } catch (e) {}
    const kafalar = document.getElementById("yoKafalar");
    if (window.YOAvatar && liste.length) liste.slice(0, 16).forEach((k) => { const c = document.createElement("canvas"); c.width = 32; c.height = 32; c.title = k.ad; c.getContext("2d").drawImage(window.YOAvatar.kafa(k.g), 0, 0); kafalar.append(c); });
    else kafalar.innerHTML = '<span class="bos">🏕️</span>';
    yaz(liste.length);
    document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setTimeout(() => yaz(liste.length), 0)));
  }
})();

// Ana sayfadaki "Yayın Odası" bölümü: piksel kamp sahnesi.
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
    tr: { h: "Yayın Odası.", p: "Kampın ateşi yanıyor. Karakterini oluşturan herkes burada; yayın açılınca ekran başına toplanıyoruz.", olustur: "🎮 Karakterini oluştur", duzenle: "Karakterini düzenle", izle: "Kick'te izle →", sayi: (n) => n + " kişi kampta", bos: "Kamp henüz boş. İlk karakteri sen oluştur!" },
    en: { h: "The Stream Room.", p: "The campfire is lit. Everyone who made a character hangs out here; when the stream starts, we gather at the screen.", olustur: "🎮 Create your character", duzenle: "Edit your character", izle: "Watch on Kick →", sayi: (n) => n + " at the camp", bos: "The camp is empty. Be the first to make a character!" },
  };
  const t = () => T[document.documentElement.lang === "en" ? "en" : "tr"];

  kap.innerHTML = `<div class="wrap"><div class="head"><h2 id="yo_h"></h2><p id="yo_p" class="yo-alt"></p></div>
    <div class="yo-kutu"><canvas id="yoSahne" aria-label="Yayın Odası sahnesi"></canvas>
      <div class="yo-ust"><span class="yo-sayi" id="yoSayi"></span></div></div>
    <div class="yo-dugmeler"><a class="btn ghost yo-ana" id="yoOlustur" href="karakter.html"></a><a class="btn ghost" id="yoIzle" href="https://kick.com/davoltaa" target="_blank" rel="noopener"></a></div></div>`;
  const st = document.createElement("style");
  st.textContent = `.yo-kutu{position:relative;border-radius:var(--r,18px);overflow:hidden;border:1px solid var(--line);box-shadow:0 0 40px rgba(54,229,211,.08)}
#yoSahne{display:block;width:100%;height:clamp(220px,34vw,360px);image-rendering:pixelated;background:#0b0f1e}
.yo-ust{position:absolute;left:12px;top:10px;display:flex;gap:8px;pointer-events:none}
.yo-sayi{font:600 12.5px var(--body);background:rgba(10,13,26,.75);color:var(--accent2);padding:4px 10px;border-radius:999px;border:1px solid rgba(54,229,211,.35)}
.yo-sayi:empty{display:none}.yo-alt{color:var(--muted);max-width:60ch}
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
    if (n != null) document.getElementById("yoSayi").textContent = n ? x.sayi(n) : x.bos;
  }
  yazilar();

  const resim = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  async function kur() {
    const [atlas, efekt] = await Promise.all([resim("yayin-odasi/sprites/karakterler.png"), resim("yayin-odasi/sprites/efektler.png")]);
    sahne = new window.YayinSahnesi(document.getElementById("yoSahne"), { meta: window.YO_META, atlas, efekt, adlar: true });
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
  }
  async function ekran() {
    try { const r = await fetch(API + "/canli"); const d = await r.json(); sahne && sahne.ekran({ canli: !!d.live, kare: d.kare || null }); } catch (e) {}
  }
  // Sahne görünür olunca kur (sayfa açılışını yavaşlatmasın)
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); kur().catch(() => {}); } }, { rootMargin: "300px" });
  io.observe(kap);
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setTimeout(() => yazilar(sahne ? sahne.kisiler.size : null), 0)));
  document.addEventListener("giris", () => yazilar(sahne ? sahne.kisiler.size : null));
})();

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
    tr: { h: "Canlı Kamp.", gir: "🏕️ Kampa gir →", p: "Kampın ateşi yanıyor. Karakterini oluşturan herkes burada; yayın açılınca ekran başına toplanıyoruz.", olustur: "🎮 Karakterini oluştur", duzenle: "Karakterini düzenle", izle: "Kick'te izle →", sayi: (n) => "🟢 " + n + " kişi şu an kampta", bos: "Şu an kimse kampta değil. Gir, ateşi yakan sen ol!", cadir: "⛺ Çadırda uyuyanlar" },
    en: { h: "Live Camp.", gir: "🏕️ Enter the camp →", p: "The campfire is lit. Everyone who made a character hangs out here; when the stream starts, we gather at the screen.", olustur: "🎮 Create your character", duzenle: "Edit your character", izle: "Watch on Kick →", sayi: (n) => "🟢 " + n + " at the camp now", bos: "Nobody at the camp right now. Come light the fire!", cadir: "⛺ Asleep in the tents" },
  };
  const t = () => T[document.documentElement.lang === "en" ? "en" : "tr"];

  const TAM = kap.dataset.mod === "tam";   // kamp.html: büyük dünya; ana sayfa: küçük kamp + "Kampa gir"
  kap.innerHTML = `<div class="wrap"><div class="head"><h2 id="yo_h"></h2><p id="yo_p" class="yo-alt"></p></div>
    <div class="yo-kutu"><canvas id="yoSahne" aria-label="Yayın Odası sahnesi"></canvas>
      <div class="yo-ust"><span class="yo-sayi" id="yoSayi"></span></div></div>
    <div class="yo-cadir" id="yoCadir"></div>
    <div class="yo-dugmeler">${TAM ? "" : '<a class="btn ghost yo-ana" id="yoGir" href="kamp.html"></a>'}<a class="btn ghost${TAM ? " yo-ana" : ""}" id="yoOlustur" href="karakter.html"></a><a class="btn ghost" id="yoIzle" href="https://kick.com/davoltaa" target="_blank" rel="noopener"></a></div></div>`;
  const st = document.createElement("style");
  st.textContent = `.yo-kutu{position:relative;border-radius:var(--r,18px);overflow:hidden;border:1px solid var(--line);box-shadow:0 0 40px rgba(54,229,211,.08)}
#yoSahne{display:block;width:100%;height:clamp(220px,34vw,360px);image-rendering:pixelated;background:#0b0f1e}
.yo-ust{position:absolute;left:12px;top:10px;display:flex;gap:8px;pointer-events:none}
#yayin-odasi[data-mod="tam"] .yo-ust,#yayin-odasi.yo-v3 .yo-ust{top:auto;bottom:10px}
#yayin-odasi .btn.yo-ana{background:var(--accent-bg);color:var(--on-accent);border-color:var(--accent-bg)}
.yo-sayi{font:600 12.5px var(--body);background:rgba(10,13,26,.75);color:var(--accent2);padding:4px 10px;border-radius:999px;border:1px solid rgba(54,229,211,.35)}
.yo-sayi:empty{display:none}.yo-cadir{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px;padding:8px 12px;border-radius:12px;background:rgba(10,13,26,.55);border:1px dashed rgba(140,151,196,.35)}.yo-cadir:empty{display:none}.yo-cadir-b{font:600 12.5px var(--body);color:var(--muted)}.yo-cadir-l{display:flex;gap:4px;flex-wrap:wrap}.yo-cadir-l canvas{width:28px;height:28px;image-rendering:pixelated;border-radius:7px;background:#0b1020;opacity:.55;filter:grayscale(.5);transition:opacity .2s}.yo-cadir-l a:hover canvas{opacity:1;filter:none}.yo-alt{color:var(--muted);max-width:60ch}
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
  // Sahnede SADECE o an sitede aktif olanlar (nabız, /aktifler). Karakteri olup aktif olmayanlar altta "⛺ Çadırda uyuyanlar".
  const kar = new Map();   // ad_küçük → { ad, g }
  let aktifSet = new Set();
  async function karakterGetir(adlar) {
    const eksik = adlar.filter((k) => !kar.has(k));
    if (!eksik.length) return;
    try {
      const r = await fetch(API + "/karakterler?u=" + encodeURIComponent(eksik.slice(0, 40).join(",")));
      const j = r.ok ? await r.json() : { items: {} };
      eksik.forEach((k) => { const g = (j.items || {})[k]; if (g) kar.set(k, { ad: k, g }); });
    } catch (e) {}
  }
  // Ortak sahne saati: sunucu saati ile bu bilgisayarın farkı (ms). Motor deterministik sahne için kullanır.
  let SAAT_FARK = 0;
  async function saatAl() { try { const t0 = Date.now(), r = await fetch(API + "/saat", { cache: "no-store" }), j = await r.json(), t1 = Date.now(); SAAT_FARK = j.t + (t1 - t0) / 2 - t1; window.YO_SAAT_FARK = SAAT_FARK; if (sahne && typeof sahne.saatAyarla === "function") sahne.saatAyarla(SAAT_FARK); } catch (e) {} }
  // Ana sayfa: büyük kamp (v3) görünümü, ama sadece bölüm ekrana yaklaşınca yüklenir (Lighthouse / telefon hızı).
  // Zoom ve sürükleme kapalı (kamera:false), dokunma sayfayı kaydırır; zoom yalnız kamp.html'de. Telefonda kare hızı düşük.
  const yakinda = () => new Promise((ok) => {
    if (!("IntersectionObserver" in window)) return ok();
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); ok(); } }, { rootMargin: "200px 0px" });
    io.observe(kap);
  });
  const betik = (src) => new Promise((ok) => { const s = document.createElement("script"); s.src = src; s.async = false; s.onload = s.onerror = ok; document.body.appendChild(s); });
  async function v3Yukle() {
    if (window.KampDunyasiV3) return true;
    for (const f of ["yayin-odasi/ganimet.js", "yayin-odasi/dunya.js", "yayin-odasi/dunya_v3.js?v=yb12p"]) await betik(f);
    return !!(window.KampDunyasi && window.KampDunyasi.yeni && window.KampDunyasiV3);
  }
  const TEMA = new URLSearchParams(location.search).get("tema");
  const HAFIF = matchMedia("(max-width: 700px)").matches || (navigator.hardwareConcurrency || 8) <= 4;
  async function kur() {
    let anaV3 = false;
    if (!TAM && TEMA !== "v1") { await yakinda(); anaV3 = await v3Yukle(); }
    await saatAl();
    const [atlas, efekt] = await Promise.all([resim("yayin-odasi/sprites/karakterler.png"), resim("yayin-odasi/sprites/efektler.png")]);
    const Sinif = ((TAM || anaV3) && window.KampDunyasi) || window.YayinSahnesi;
    const sec = { meta: window.YO_META, atlas, efekt, adlar: true, aktifIsaret: false, tema: TEMA || (TAM || anaV3 ? "v3" : null), ...(anaV3 ? { kamera: false, yakinlik: matchMedia("(max-width: 700px)").matches ? 1.7 : 2.4, fpsMax: HAFIF ? 15 : 24 } : {}), saatFarki: SAAT_FARK };
    // Kamp sayfası varsayılanı büyük kamp v3 (eskisi: ?tema=v1 / ?tema=v2). Tema fabrikası (?tema=v2 ve dunya_v2.js yüklüyse v2, değilse v1). Ana sayfa küçük sahne.
    sahne = (TAM || anaV3) && window.KampDunyasi && typeof window.KampDunyasi.yeni === "function" ? window.KampDunyasi.yeni(document.getElementById("yoSahne"), sec) : new Sinif(document.getElementById("yoSahne"), sec);
    // Ambiyans sesi (WebAudio, dosya yok; varsayılan kapalı): sadece kamp sayfasında
    if (TAM && window.KampSes) { try {
      const ses = new window.KampSes(); ses.arayuz(kap.querySelector(".yo-dugmeler"));
      // Gitar: ambiyans açıksa ve sahnede biri gitar başındaysa, ortak saatle çalar
      if (typeof ses.saatKaynagi === "function" && typeof sahne.ortakZaman === "function") ses.saatKaynagi(() => sahne.ortakZaman());
      if (typeof ses.gitarKaynagi === "function" && typeof sahne.gitarCaliyor === "function") ses.gitarKaynagi(() => sahne.gitarCaliyor());
      if (typeof ses.gunKaynagi === "function" && typeof sahne.gunDurumu === "function") ses.gunKaynagi(() => sahne.gunDurumu());
      if (typeof sahne.kediDinle === "function" && typeof ses.miyav === "function") sahne.kediDinle((kd) => ses.miyav(kd));
      // Yakındaki sesler öne çıkar: kameranın baktığı yere ve zoom'a göre (ateş, gitar, çaycı, dalga, martı, miyav)
      if (typeof sahne.kopekDinle === "function" && typeof ses.havla === "function") sahne.kopekDinle((o) => ses.havla(o));
      if (typeof sahne.dayakDinle === "function" && typeof ses.dayak === "function") sahne.dayakDinle((t, o) => ses.dayak(t, o));
      if (typeof sahne.sesYakinlik === "function" && typeof ses.konumKaynagi === "function") ses.konumKaynagi((t, o) => sahne.sesYakinlik(t, o));
    } catch (e) {} }
    window.YO_SAHNE = sahne;
    if (anaV3) {
      kap.classList.add("yo-v3");
      document.getElementById("yoSahne").style.cursor = "default";   // kamera:false → motor touch-action pan-y yapar, +/- çizmez; yakinlik → geniş açılış
    }
    if (TAM) kap.classList.add("yo-v3");
    // Bütün karakterler (çadır şeridi için): son 60
    try { const r = await fetch(API + "/karakterler?son=60"); if (r.ok) ((await r.json()).items || []).forEach((k) => kar.set(lc(k.ad), { ad: k.ad, g: k.g })); } catch (e) {}
    // Giriş yaptıysan sen hemen sahnedesin (nabzın birkaç saniye içinde gelir)
    const me = G() && G().me();
    if (me) {
      try {
        const r = await fetch(API + "/karakter", { headers: { Authorization: "Bearer " + G().tok() } });
        const j = r.ok ? await r.json() : {};
        if (j.g) { kendim = j.g; kar.set(lc(me.n), { ad: me.n, g: j.g }); aktifSet.add(lc(me.n)); sahne.ekle({ id: "u:" + lc(me.n), ad: me.n, gorunum: j.g, kenardan: true, ben: true }); }
      } catch (e) {}
    }
    if (GZ) gzBaglan();
    await aktifler();
    ekran(); setInterval(ekran, 60000);
    setInterval(() => { if (!document.hidden) aktifler(); }, 4000);   // olaylar ~4 sn içinde gelsin; gizli sekmede çekme yok
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { aktifler(); } });   // sekmeye dönünce diğerlerini hemen tazele
  }
  document.addEventListener("dv-nabiz", (e) => {
    const j = e.detail || {}, me = G() && G().me(); if (!sahne || !me || !j.is || !j.is.ganimet) return;
    if (typeof sahne.ganimet === "function") j.is.ganimet.forEach((x, i) => setTimeout(() => sahne.ganimet("u:" + lc(me.n), x), i * 900));
  });
  window.YO_AKTIF_YENILE = () => aktifler();
  // ---- gerçek zamanlı kamp odası (deneme: ?gz=1): durum sunucudan itilir, koltuklar sunucuda dağıtılır (herkes aynı yeri görür)
  const GZ = new URLSearchParams(location.search).get("gz") === "1";
  let gzWs = null, gzSon = 0;
  const gzAcik = () => gzWs && gzWs.readyState === 1 && Date.now() - gzSon < 15000;
  function gzBaglan() {
    try { gzWs = new WebSocket(API.replace(/^http/, "ws") + "/kamp/ws"); } catch (e) { setTimeout(gzBaglan, 5000); return; }
    gzWs.onopen = () => { try { if (sahne && typeof sahne.gzKap === "function") gzWs.send(JSON.stringify({ tip: "kap", k: sahne.gzKap() })); } catch (e) {} };
    gzWs.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m || m.tip !== "durum") return; gzSon = Date.now();
      if (m.T && sahne && typeof sahne.saatAyarla === "function") { const f = m.T - Date.now(); if (Math.abs(f - SAAT_FARK) > 1500) { SAAT_FARK = f; window.YO_SAAT_FARK = f; sahne.saatAyarla(f); } }
      aktifler(m); };
    gzWs.onclose = () => { gzWs = null; setTimeout(gzBaglan, 4000); };   // koparsa 4 sn'de bir dener; bu arada eski çekme çalışır
    gzWs.onerror = () => { try { gzWs.close(); } catch (e) {} };
  }
  // Başkalarının ganimeti: SADECE sunucunun yayınladığı akıştan (envantere yazılan gerçek sonuç). Kendi ganimetim nabızdan gelir.
  const akisGoruldu = new Set(); let akisIlk = true;
  function akisGoster(akis) {
    const me = G() && G().me(), benK = me ? lc(me.n) : null;
    akis.slice().reverse().forEach((x, i) => {
      const k = x.t + ":" + lc(x.ad); if (akisGoruldu.has(k)) return; akisGoruldu.add(k);
      if (akisIlk || lc(x.ad) === benK || !sahne || typeof sahne.ganimet !== "function") return;   // açılışta eskileri oynatma
      const id = "u:" + lc(x.ad); if (sahne.kisiler.has(id)) setTimeout(() => sahne.ganimet(id, { tur: x.tur, id: x.id, nadir: x.nadir }), i * 700);
    });
    akisIlk = false;
  }
  async function aktifler(itilen) {
    if (!itilen && gzAcik()) return;   // gerçek zamanlı oda bağlıyken çekme yok (durum itiliyor)
    let adlar = [], isler = {}, akis = [], sira = [], olaylar = [];
    try { const j = itilen || await (async () => { const r = await fetch(API + "/aktifler"); return r.ok ? r.json() : null; })(); if (j) { adlar = j.items || []; isler = j.isler || {}; akis = j.akis || []; sira = j.sira || []; olaylar = j.olaylar || []; if (sahne && typeof sahne.gzPlan === "function") sahne.gzPlan(itilen ? j.plan : null); } } catch (e) { return; }
    // Takipçi sırası (sadece kamp sayfasında) ve yayın olayları (ortak saatle, herkeste aynı anda)
    if (sahne && TAM && typeof sahne.sira === "function") sahne.sira(sira);
    if (sahne && typeof sahne.olaylar === "function") sahne.olaylar(olaylar);
    akisGoster(akis);
    // Kendi işim sunucu önbelleğinden önce görünsün (isler.js anında yazar)
    if (window.YO_BENIM_IS !== undefined && G() && G().me()) isler[G().me().n] = window.YO_BENIM_IS;
    const me = G() && G().me(), benK = me ? lc(me.n) : null;
    const yeni = new Set(adlar.map(lc)); if (benK && kendim) yeni.add(benK);
    await karakterGetir([...yeni]);
    if (sahne) {
      for (const k of yeni) if (!sahne.kisiler.has("u:" + k) && kar.has(k)) { const x = kar.get(k); sahne.ekle({ id: "u:" + k, ad: x.ad, gorunum: x.g, kenardan: true, ben: k === benK }); if (typeof sahne.aktif === "function") sahne.aktif("u:" + k, true); }
      for (const id of [...sahne.kisiler.keys()]) { if (!id.startsWith("u:")) continue; const k = id.slice(2); if (!yeni.has(k)) sahne.cikar(id); }   // sıra/olay karakterleri motorda yönetilir
      // Kamp işleri: iskelede balık / mağarada maden (motor destekliyorsa)
      if (typeof sahne.isAta === "function") { const il = {}; Object.entries(isler).forEach(([a, tur]) => { il[lc(a)] = tur; }); for (const id of sahne.kisiler.keys()) if (id.startsWith("u:")) sahne.isAta(id, il[id.slice(2)] || null); }
      // Ayın ilk 3'ü taç takar (sahnedeyse)
      const D = window.DAVOLTA || {}, M = (D.periods || {}).month || {};
      const ilk = ((M.ok ? M.top : D.loyal) || []).slice(0, 3).map((x) => "u:" + lc(x.name)).filter((id) => sahne.kisiler.has(id));
      if (ilk.length) sahne.ilkUc(ilk);
    }
    aktifSet = yeni;
    // Sayı: sitede karakteri olanlar + sadece chat'ten gelenler (sıra), aynı kişi iki kez sayılmaz
    { const say = new Set(sahne ? [...sahne.kisiler.keys()].filter((i) => i.startsWith("u:")).map((i) => i.slice(2)) : [...yeni]); sira.forEach((x) => x && x.ad && say.add(lc(x.ad))); yazilar(say.size); }
    cadir();
  }
  // Çadır şeridi: karakteri olup şu an sitede olmayanlar (uyuyan kafalar, tıklayınca profil)
  function cadir() {
    const el = document.getElementById("yoCadir"); if (!el || !window.YOAvatar) return;
    const uyuyan = [...kar.entries()].filter(([k]) => !aktifSet.has(k));
    const x = t();
    if (!uyuyan.length) { el.innerHTML = ""; return; }
    el.innerHTML = `<span class="yo-cadir-b">${x.cadir} · ${uyuyan.length}</span><div class="yo-cadir-l"></div>`;
    const l = el.querySelector(".yo-cadir-l");
    uyuyan.slice(0, 40).forEach(([k, v]) => {
      const a = document.createElement("a"); a.href = "profil.html?u=" + encodeURIComponent(v.ad); a.title = v.ad + " 💤";
      const c = document.createElement("canvas"); c.width = 32; c.height = 32; c.getContext("2d").drawImage(window.YOAvatar.kafa(v.g), 0, 0);
      a.append(c); l.append(a);
    });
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

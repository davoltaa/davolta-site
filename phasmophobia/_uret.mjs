// Phasmophobia rehberi sayfa üretici. Veriden statik HTML üretir (arama motorları için içerik sayfada hazır olsun).
// Çalıştır:  node phasmophobia/_uret.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const KOK = path.dirname(fileURLToPath(import.meta.url));
const ctx = { console };
vm.createContext(ctx);
for (const f of ["veri-hayalet.js", "veri-diger.js", "veri-quiz.js", "ikon.js"]) vm.runInContext(fs.readFileSync(path.join(KOK, f), "utf8"), ctx);
const PH = ctx.PH;
const SITE = "https://davoltamedia.com";
const GUNCEL = "6 Aralık 2026";
const SURUM = "ph7";
const GORSEL_NOT = '<p class="not gorsel-not">Görseller oyundan alınmış ekran görüntüleridir (© Kinetic Games). Kaynak: Phasmophobia Fandom ve Fextralife wikileri.</p>';
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const K = Object.fromEntries(PH.kanitlar.map((k) => [k.id, k]));
const ik = PH.ikon;

const SEKMELER = [
  ["index", "Hayalet Bulucu"], ["yeni-baslayanlar", "Yeni Başlayanlar"], ["hayaletler", "Hayaletler"], ["kanitlar", "Kanıtlar"], ["ekipman", "Ekipman"],
  ["lanetli-esyalar", "Lanetli Eşyalar"], ["haritalar", "Haritalar"], ["zorluk", "Zorluk"], ["mekanikler", "Mekanikler"],
  ["challenge", "Challenge"], ["araclar", "Araçlar"], ["oyun", "Günün Hayaleti"], ["videolar", "Videolar"],
];
const url = (s) => (s === "index" ? "/phasmophobia/" : `/phasmophobia/${s}.html`);
const temizUrl = (s) => (s === "index" ? `${SITE}/phasmophobia/` : `${SITE}/phasmophobia/${s}`);

function kanitCip(id, o = {}) {
  const k = K[id];
  return `<span class="kc${o.zorunlu ? " zorunlu" : ""}${o.ekstra ? " ekstra" : ""}" style="--kr:${k.renk}" title="${esc(k.ad)}${o.zorunlu ? " (Kâbus/Delilik'te her zaman kalır)" : ""}${o.ekstra ? " (her zaman çıkar, asıl kanıt değil)" : ""}">${ik(id)}${esc(k.kisa)}</span>`;
}
function hayaletKanit(h) {
  return h.kanit.map((k) => kanitCip(k, { zorunlu: h.zorunlu === k })).join("") + (h.ekstra ? kanitCip(h.ekstra, { ekstra: true }) : "");
}
const hizAd = { yavas: "Yavaş", normal: "Normal", hizli: "Hızlı" };
const msEtiket = (h) => `<span class="etiket ms" title="Av hızı (${esc(PH.msTur[h.ms.tur].toLowerCase())}): ${esc(PH.msLos(h))}">${esc(PH.msYazi(h))}</span>`;
function vidOnizleme(id, baslik, dikey) {
  if (!id) return "";
  return `<button type="button" class="vid-onizleme" data-vid="${id}" aria-label="${esc(baslik)} videosunu oynat"${dikey ? ' style="aspect-ratio:9/14"' : ""}><img src="https://i.ytimg.com/vi/${id}/${dikey ? "hqdefault" : "mqdefault"}.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="oynat"><b>▶ İzle</b></span><span class="vb">${esc(baslik)}</span></button>`;
}

function sayfa({ ad, baslik, aciklama, icerik, js = [], ld = [], kirinti = null, ogImg = "og/phasmo.jpg" }) {
  const canon = ad.startsWith("hayalet/") ? `${SITE}/phasmophobia/${ad}` : temizUrl(ad);
  const aktif = ad.startsWith("hayalet/") ? "hayaletler" : ad;
  const tamBaslik = `${baslik} · Davolta`;
  const ldAll = [...ld];
  if (kirinti) ldAll.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: kirinti.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: u })) });
  return `<!doctype html>
<html lang="tr"><!--SAYFA:${ad}-->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tamBaslik)}</title>
<meta name="description" content="${esc(aciklama)}">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; media-src 'self'; frame-src https://www.youtube-nocookie.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="canonical" href="${canon}">
<!--HREFLANG-->
<link rel="icon" href="/favicon.png">
<meta name="theme-color" content="#090c12">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Davolta Media">
<meta property="og:locale" content="tr_TR">
<meta property="og:url" content="${canon}">
<meta property="og:title" content="${esc(tamBaslik)}">
<meta property="og:description" content="${esc(aciklama)}">
<meta property="og:image" content="${SITE}/${ogImg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(tamBaslik)}">
<meta name="twitter:description" content="${esc(aciklama)}">
<meta name="twitter:image" content="${SITE}/${ogImg}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&family=Pixelify+Sans:wght@500;700&display=swap">
<link rel="stylesheet" href="/phasmophobia/ph.css?v=${SURUM}">
${ldAll.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body>
<a class="ph-gizli" href="#icerik">İçeriğe geç</a>
<header class="ph-ust">
  <div class="ph-ust-ic">
    <a class="ph-logo" href="/" aria-label="Davolta ana sayfa">DAV<span>O</span>LTA</a>
    <a class="ph-baslik" href="/phasmophobia/">${ik("hayalet")}PHASMO REHBER <i>Türkçe</i></a>
    <div class="ph-sag">
      <div class="ph-ara" role="search">${ik("orb")}<input id="phAra" type="search" placeholder="Ara: hayalet, eşya, harita…" aria-label="Rehberde ara" autocomplete="off"><div class="ph-ara-liste" id="phAraListe" hidden></div></div>
      <!--DILSEC-->
      <a class="ph-geri" href="/">← Siteye dön</a>
    </div>
  </div>
  <nav class="ph-sekme" aria-label="Rehber bölümleri">${SEKMELER.map(([s, n]) => `<a href="${url(s)}"${s === aktif ? ' aria-current="page"' : ""}>${n}</a>`).join("")}</nav>
</header>
<main class="ph-ana" id="icerik">
${kirinti ? `<p class="ph-kirinti">${kirinti.map(([n, u], i) => (i < kirinti.length - 1 ? `<a href="${u.replace(SITE, "")}">${esc(n)}</a> / ` : esc(n))).join("")}</p>` : ""}
${icerik}
</main>
<footer class="ph-alt">
  <div class="ph-alt-ic">
    <div>
      <h4>Davolta Phasmophobia Rehberi</h4>
      <p>Phasmophobia için Türkçe hayalet bulucu, wiki ve araçlar. Bilgiler oyunun ${esc("v0.20 (Resonance)")} sürümüne göre, son güncelleme ${GUNCEL}.</p>
      <p class="not">Bu site hayran yapımıdır; Kinetic Games ile bağlantısı yoktur. Phasmophobia, Kinetic Games'in tescilli markasıdır. Oyun bilgileri topluluk wikilerinden derlenip kendi cümlelerimizle yazıldı.</p>
    </div>
    <div><h4>Rehber</h4>${SEKMELER.slice(0, 6).map(([s, n]) => `<a href="${url(s)}">${n}</a>`).join("")}</div>
    <div><h4>Daha fazlası</h4>${SEKMELER.slice(6).map(([s, n]) => `<a href="${url(s)}">${n}</a>`).join("")}<a href="https://kick.com/davoltaa" rel="noopener" target="_blank">Kick'te canlı izle</a><a href="https://www.youtube.com/@davoltaa" rel="noopener" target="_blank">YouTube kanalı</a></div>
  </div>
</footer>
<div class="vid-kap" id="vidKap" hidden><div class="vid-ic"><button type="button" class="dugme kucuk vid-kapat" id="vidKapat">Kapat ✕</button><div id="vidYer"></div></div></div>
<script src="/phasmophobia/veri-hayalet.js?v=${SURUM}"></script>
<script src="/phasmophobia/veri-diger.js?v=${SURUM}"></script>
<script src="/phasmophobia/ikon.js?v=${SURUM}"></script>
<script src="/phasmophobia/ph.js?v=${SURUM}"></script>
${js.map((f) => `<script src="/phasmophobia/${f}?v=${SURUM}"></script>`).join("\n")}
</body>
</html>
`;
}

const SAYFALAR = new Map(); // ad → Türkçe HTML (dil işlemi en sonda, _diller.mjs)
const yaz = (ad, html) => { SAYFALAR.set(ad, html); };
const KR = (n, s) => [n, s];
const KOKK = [["Ana sayfa", `${SITE}/`], ["Phasmophobia Rehberi", `${SITE}/phasmophobia/`]];

/* ===================== Ana sayfa: Hayalet Bulucu ===================== */
{
  const hy = PH.hayaletler;
  const statik = hy.map((h) => `<li><a href="/phasmophobia/hayalet/${h.id}.html">${esc(h.ad)}</a>: ${h.kanit.map((k) => K[k].kisa).join(", ")}</li>`).join("");
  const icerik = `
<section class="ph-kahraman" id="kahraman" aria-label="Giriş">
  <canvas id="dotsTuval" aria-hidden="true"></canvas>
  <div class="ph-uv" id="uvKatman" aria-hidden="true"></div>
  <div class="ph-kahraman-ic">
    <h1 class="ph-h1">Phasmophobia <em>Hayalet Bulucu</em></h1>
    <p class="ph-giris">Bulduğun kanıtları işaretle, kalan hayaletleri anında gör. Hız, av eşiği ve davranış testleriyle kanıtsız oyunlarda bile hayaleti tanı. 30 hayaletin hepsi, Türkçe.</p>
    <div class="ph-istat"><div><b>${hy.length}</b><span>hayalet</span></div><div><b>7</b><span>kanıt</span></div><div><b>${PH.ekipman.length}</b><span>ekipman</span></div><div><b>${PH.haritalar.length + PH.kisitli.length}</b><span>harita</span></div><div><b>${hy.filter((h) => h.video).length}</b><span>rehber video</span></div></div>
  </div>
  <span class="uv-ipucu">Fareyi gezdir: UV ışık izleri gösterir</span>
</section>

<div class="bulucu" id="bulucu">
  <aside class="panel" aria-label="Kanıt ve filtreler">
    <div class="panel-ust"><h2>Kanıtlar</h2><span><button type="button" class="dugme kucuk" id="sifirla" title="Kısayol: R">↺ Sıfırla</button><button type="button" class="dugme kucuk" id="paylas">Paylaş</button></span></div>
    <div class="kanit-dugmeler" id="kanitlar">${PH.kanitlar.map((k) => `<button type="button" class="kd" data-k="${k.id}" data-d="0" style="--kr:${k.renk}" aria-label="${esc(k.ad)}: işaretsiz">${ik(k.id)}<span><b class="tam">${esc(k.ad)}</b><b class="kisa">${esc(k.kisa)}</b><br><span class="sayac" data-say></span></span><span class="dur">—</span></button>`).join("")}</div>
    <p class="not">Bir kez tıkla: <b style="color:var(--yesil)">bulundu</b>. İki kez: <b style="color:var(--kirmizi)">yok</b>. Üç kez: sıfırla. Klavye: 1–7.</p>
    <h2>Zorluk (verilen kanıt)</h2>
    <div class="secim" id="zorluk" role="group" aria-label="Zorluk">
      <button type="button" data-n="3" aria-pressed="true">Amatör–Profesyonel · 3</button>
      <button type="button" data-n="2" aria-pressed="false">Kâbus · 2</button>
      <button type="button" data-n="1" aria-pressed="false">Delilik · 1</button>
      <button type="button" data-n="0" aria-pressed="false">Apocalypse III · 0</button>
    </div>
    <details class="ek-filtre" id="ekFiltre"><summary>Davranış filtreleri</summary>
    <h2>Av hızı</h2>
    <div class="secim" id="hizFiltre" role="group" aria-label="Av hızı">
      <button type="button" data-v="" aria-pressed="true">Hepsi</button><button type="button" data-v="yavas" aria-pressed="false">Yavaş</button><button type="button" data-v="normal" aria-pressed="false">Normal</button><button type="button" data-v="hizli" aria-pressed="false">Hızlı</button>
    </div>
    <div class="secim" id="gorusFiltre" role="group" aria-label="Görünce hızlanma" style="margin-top:6px">
      <button type="button" data-v="" aria-pressed="true">Görünce: fark etmez</button><button type="button" data-v="1" aria-pressed="false">Hızlanıyor</button><button type="button" data-v="0" aria-pressed="false">Hızlanmıyor</button>
    </div>
    <h2>İlk av geldiği akıl</h2>
    <div class="secim" id="avFiltre" role="group" aria-label="Av akıl eşiği">
      <button type="button" data-v="" aria-pressed="true">Hepsi</button><button type="button" data-v="erken" aria-pressed="false">%50 üstü</button><button type="button" data-v="normal" aria-pressed="false">%50</button><button type="button" data-v="gec" aria-pressed="false">%50 altı</button>
    </div>
    <h2>Cinsiyet</h2>
    <div class="secim" id="cinsFiltre" role="group" aria-label="Hayaletin cinsiyeti">
      <button type="button" data-v="" aria-pressed="true">Bilinmiyor</button><button type="button" data-v="e" aria-pressed="false">Erkek</button><button type="button" data-v="k" aria-pressed="false">Kadın</button>
    </div>
    <p class="not">Banshee ve Dayan her zaman kadındır.</p>
    </details>
  </aside>
  <section aria-label="Olası hayaletler">
    <div class="sonuc-ust">
      <div class="sayac-buyuk" id="kalanYazi" aria-live="polite"><b>${hy.length}</b> olası hayalet</div>
      <div class="sag">
        <div class="secim" id="sirala" role="group" aria-label="Sıralama"><button type="button" data-v="ad" aria-pressed="true">A–Z</button><button type="button" data-v="av" aria-pressed="false">Av eşiği</button><button type="button" data-v="hiz" aria-pressed="false">Hız</button></div>
        <button type="button" class="dugme kucuk" id="elenenler" aria-pressed="false">Elenenleri gizle</button>
      </div>
    </div>
    <div class="kartlar" id="kartlar"></div>
    <noscript><ul>${statik}</ul></noscript>
  </section>
</div>

<h2 class="ph-h2" id="zamanlayicilar">${ik("saat")} Zamanlayıcılar</h2>
<p class="not" style="margin-top:-6px">Tütsüden sonra Spirit (180 sn) ve Demon (60 sn) testini, avlar arası bekleme süresini takip et. Klavye: T tütsü, A av, B bekleme.</p>
<div class="zaman-izgara" data-zamanlayicilar></div>

<h2 class="ph-h2" id="hiz-olcer">${ik("hayalet")} Ayak sesiyle hız ölçer</h2>
<div class="kutu" data-bpm></div>

<h2 class="ph-h2">Nasıl kullanılır?</h2>
<div class="izgara">
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">1. Kanıtları işaretle</h3><p>Bulduğun kanıta bir kez, olmadığından emin olduğuna iki kez tıkla. Kalan hayaletler anında süzülür; artık işe yaramayan kanıtlar soluklaşır.</p></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">2. Zorluğu seç</h3><p>Kâbus ve Delilik'te hayalet kanıtlarının bir kısmını saklar. Zorluğu seçince bulucu saklı kanıt ihtimalini hesaba katar; ★ işaretli kanıtlar hiç saklanmaz.</p></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">3. Davranışla daralt</h3><p>Av hızı, avın geldiği akıl seviyesi ve her kartta yazan testlerle kanıtsız oyunlarda da hayaleti bul. Her hayaletin altında Davolta'nın rehber videosu var.</p></div>
</div>`;
  yaz("index", sayfa({
    ad: "index", baslik: "Phasmophobia Hayalet Bulucu ve Türkçe Rehber",
    aciklama: "Phasmophobia Türkçe rehber: kanıtla hayalet bulucu, 30 hayaletin hepsi, ekipman seviyeleri, lanetli eşyalar, haritalar, zamanlayıcı ve hız ölçer. Davolta'nın hayalet rehber videolarıyla.",
    icerik, js: ["araclar.js", "bulucu.js"], kirinti: null,
    ld: [{ "@context": "https://schema.org", "@type": "WebApplication", name: "Phasmophobia Hayalet Bulucu (Türkçe)", url: `${SITE}/phasmophobia/`, applicationCategory: "GameApplication", operatingSystem: "Web", inLanguage: "tr", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" }, author: { "@type": "Person", name: "Davolta", url: SITE } }],
  }));
}

/* ===================== Hayalet detay sayfaları ===================== */
function benzerler(h) {
  return PH.hayaletler.filter((o) => o.id !== h.id).map((o) => ({ o, ortak: o.kanit.filter((k) => h.kanit.includes(k)) })).filter((x) => x.ortak.length >= 2).sort((a, b) => b.ortak.length - a.ortak.length || a.o.ad.localeCompare(b.o.ad));
}
PH.hayaletler.forEach((h, i) => {
  const onceki = PH.hayaletler[(i - 1 + PH.hayaletler.length) % PH.hayaletler.length];
  const sonraki = PH.hayaletler[(i + 1) % PH.hayaletler.length];
  const bz = benzerler(h);
  const ayirt = bz.map(({ o, ortak }) => {
    const fark = o.kanit.filter((k) => !h.kanit.includes(k)); const benimFark = h.kanit.filter((k) => !o.kanit.includes(k));
    return `<a href="/phasmophobia/hayalet/${o.id}.html"><span><b>${esc(o.ad)}</b><br><small>Ortak: ${ortak.map((k) => K[k].kisa).join(", ")} · Fark: ${h.ad} → ${benimFark.map((k) => K[k].kisa).join(", ")}, ${o.ad} → ${fark.map((k) => K[k].kisa).join(", ")}</small></span><span aria-hidden="true">→</span></a>`;
  }).join("");
  const sss = [
    [`${h.ad} hangi kanıtları verir?`, [`${h.ad}; ${h.kanit.map((k) => K[k].ad).join(", ")} kanıtlarını verir.`, h.zorunlu && `Kâbus ve Delilik'te ${K[h.zorunlu].ad} kanıtı her zaman kalır.`, h.ekstra && `Ayrıca her zaman ${K[h.ekstra].ad} bırakır.`]],
    [`${h.ad} ne zaman avlanır?`, [`Av eşiği: ${h.avNot}.`, "Normal hayaletler takımın ortalama akıl sağlığı %50 ya da altındayken avlanır."]],
    [`${h.ad} ne kadar hızlı?`, [`Av hızı ${PH.msYazi(h)} (${PH.msTur[h.ms.tur].toLowerCase()}); ${PH.msLos(h)}.`, `Not: ${h.hizNot}.`, "Karşılaştırma: çoğu hayalet 1,7 m/s yürür, oyuncu 1,6 m/s yürür ve 3 m/s koşar."]],
    [`${h.ad} nasıl anlaşılır?`, h.testler],
  ];
  const icerik = `
<div class="hd-ust">
  <div>
    <div class="hd-kimlik"><div class="hd-sprite" style="--gr:${h.renk}">${ik("hayalet")}</div><div><h1 class="ph-h1" style="margin:0">${esc(h.ad)}</h1><p class="ph-giris" style="margin:2px 0 0">${esc(h.koken)} · ${esc(h.ozet)}</p></div></div>
    <div class="hk-kanit" style="margin:6px 0 4px">${hayaletKanit(h)}</div>
    ${h.zorunlu ? `<p class="not">★ ${esc(K[h.zorunlu].ad)}, Kâbus ve Delilik zorluklarında asla saklanmaz.</p>` : ""}
    ${h.ekstra ? `<p class="not">Hayalet küresi Mimic'in asıl kanıtı değildir ama her zaman çıkar; kanıt sayısı azaltılsa bile görünür.</p>` : ""}
    <div class="hd-veri">
      <div><span>Avlanma eşiği</span><b>${esc(h.avNot)}</b></div>
      <div><span>Av hızı · ${esc(PH.msTur[h.ms.tur])}</span><b>${esc(PH.msYazi(h))}</b><small>${esc(h.hizNot)}</small></div>
      <div><span>Seni görünce</span><b>${h.ms.los ? "en fazla " + esc(String(h.ms.los).replace(".", ",")) + " m/s" : "Hızlanmaz"}</b></div>
      <div><span>Tütsü koruması</span><b>${h.tutsu} sn</b></div>
    </div>
    <h2 class="ph-gizli">Güçlü ve zayıf yanı</h2>
    <div class="gz"><div class="kutu guclu"><h3>Güçlü yanı</h3><p>${esc(h.guclu)}</p></div><div class="kutu zayif"><h3>Zayıf yanı</h3><p>${esc(h.zayif)}</p></div></div>
    <h2 class="ph-h2">Nasıl anlaşılır? (testler)</h2>
    <ul class="liste">${h.testler.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    <h2 class="ph-h2">Davranış ve sayılar</h2>
    <ul class="liste">${h.ozellikler.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  </div>
  <aside>
    ${h.video ? `<h2 class="ph-h2" style="margin-top:0">Davolta'nın ${esc(h.ad)} rehberi</h2>${vidOnizleme(h.video, `${h.ad} hayalet rehberi`, true)}<p class="not">Kısa video: kanıtlar, testler ve ipuçları tek dakikada.</p>` : `<div class="kutu"><b>Rehber videosu yakında</b><p class="not" style="margin:6px 0 0">${esc(h.ad)} için Davolta'nın videosu henüz çıkmadı. Diğer 29 hayaletin videosu hazır.</p></div>`}
    <h2 class="ph-h2">Karıştırılabilecekler</h2>
    <div class="benzer">${ayirt || '<p class="not">Bu hayaletle 2 kanıt paylaşan başka hayalet yok.</p>'}</div>
    <p style="margin-top:14px"><a class="dugme ana" href="/phasmophobia/#bulucu">Hayalet bulucuya dön</a></p>
  </aside>
</div>
<h2 class="ph-h2">Sık sorulanlar</h2>
${sss.map(([s, c]) => `<details class="ak"><summary>${esc(s)}</summary><div>${c.filter(Boolean).map((p) => `<span>${esc(p)}</span>`).join(" ")}</div></details>`).join("")}
<nav class="sayfa-gecis" aria-label="Diğer hayaletler"><a class="dugme" href="/phasmophobia/hayalet/${onceki.id}.html">← ${esc(onceki.ad)}</a><a class="dugme" href="/phasmophobia/hayaletler.html">Tüm hayaletler</a><a class="dugme" href="/phasmophobia/hayalet/${sonraki.id}.html">${esc(sonraki.ad)} →</a></nav>`;
  yaz(`hayalet/${h.id}`, sayfa({
    ad: `hayalet/${h.id}`, baslik: `${h.ad} (Phasmophobia): kanıtlar, testler, av hızı`,
    aciklama: `Phasmophobia ${h.ad} rehberi: ${h.kanit.map((k) => K[k].kisa).join(", ")}. ${h.ozet} Av eşiği: ${h.avNot}. Hız ve ${h.ad} nasıl anlaşılır.`,
    icerik,
    kirinti: [...KOKK, ["Hayaletler", `${SITE}/phasmophobia/hayaletler`], [h.ad, `${SITE}/phasmophobia/hayalet/${h.id}`]],
    ld: [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: sss.map(([s, c]) => ({ "@type": "Question", name: s, acceptedAnswer: { "@type": "Answer", text: c.filter(Boolean).join(" ") } })) }],
  }));
});

/* ===================== Hayaletler listesi ===================== */
{
  const hy = [...PH.hayaletler].sort((a, b) => a.ad.localeCompare(b.ad));
  const kartlar = hy.map((h) => `<article class="hk" data-ad="${esc(h.ad.toLowerCase())}">
    <div class="hk-ust"><div class="hk-sprite" style="--gr:${h.renk}">${ik("hayalet")}</div><div><a class="hk-ad" href="/phasmophobia/hayalet/${h.id}.html">${esc(h.ad)}</a><span class="hk-koken">${esc(h.koken)}</span></div></div>
    <div class="hk-kanit">${hayaletKanit(h)}</div>
    <p class="hk-ozet">${esc(h.ozet)}</p>
    <div class="hk-bilgi"><span class="etiket sari">Av ${esc(h.av.length > 3 ? "değişken" : h.av.map((v) => "%" + v).join(" / "))}</span>${msEtiket(h)}</div>
  </article>`).join("");
  const matris = `<div class="tablo-kap"><table class="tb matris"><thead><tr><th>Hayalet</th>${PH.kanitlar.map((k) => `<th title="${esc(k.ad)}" style="text-align:center">${esc(k.kisa)}</th>`).join("")}<th>Av eşiği</th><th>Hız</th></tr></thead><tbody>${hy.map((h) => `<tr><td><a href="/phasmophobia/hayalet/${h.id}.html">${esc(h.ad)}</a></td>${PH.kanitlar.map((k) => { const var_ = h.kanit.includes(k.id) || h.ekstra === k.id; return `<td class="k${var_ ? "" : " yok"}" style="--kr:${k.renk}">${var_ ? ik(k.id) + (h.zorunlu === k.id ? "★" : h.ekstra === k.id ? "*" : "") : "·"}</td>`; }).join("")}<td>${esc(h.avNot)}</td><td class="sayi">${esc(PH.msYazi(h))}</td></tr>`).join("")}</tbody></table></div><p class="not">★ Kâbus/Delilik'te her zaman kalan kanıt. * Mimic'in her zaman bıraktığı küre.</p>`;
  const hizSira = [...PH.hayaletler].sort((a, b) => a.ad.localeCompare(b.ad));
  const icerik = `<h1 class="ph-h1">Phasmophobia <em>hayaletleri</em></h1>
<p class="ph-giris">Oyundaki ${PH.hayaletler.length} hayaletin hepsi: kanıtları, ne zaman avlandıkları, ne kadar hızlı oldukları ve nasıl anlaşıldıkları. Bir hayalete tıkla, tüm ayrıntıları ve Davolta'nın rehber videosunu gör.</p>
<div class="hl-filtre"><input type="search" id="hlAra" placeholder="Hayalet adı yaz…" aria-label="Hayaletleri süz"></div>
<div class="kartlar" id="hlKartlar">${kartlar}</div>
<h2 class="ph-h2" id="kanit-tablosu">Kanıt tablosu</h2>
${matris}
<h2 class="ph-h2" id="hiz-tablosu">Hız ve av eşiği tablosu</h2>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Hayalet</th><th>Av eşiği</th><th>Av hızı (m/s)</th><th>Tür</th><th>Seni görünce en fazla</th><th>Hız ne zaman değişir</th><th>Tütsü koruması</th></tr></thead><tbody>${hizSira.map((h) => `<tr><td><a href="/phasmophobia/hayalet/${h.id}.html">${esc(h.ad)}</a></td><td>${esc(h.avNot)}</td><td class="sayi">${esc(PH.msYazi(h))}</td><td>${esc(PH.msTur[h.ms.tur])}</td><td class="sayi">${h.ms.los ? esc(String(h.ms.los).replace(".", ",")) + " m/s" : "Hızlanmaz"}</td><td>${esc(h.hizNot)}</td><td class="sayi">${h.tutsu} sn</td></tr>`).join("")}</tbody></table></div>
<p class="not">Değerler oyunda Hayalet hızı %100 iken geçerlidir (%150'de 1,5 katı). <b>Sabit:</b> tek hız. <b>Aralık:</b> iki değer arasında sürekli değişir. <b>Koşullu:</b> duruma göre birkaç ayrı hız. Çoğu hayalet 1,7 m/s yürür; seni 13 sn görmeye devam ederse 2,81 m/s'ye kadar hızlanır. Kanlı Ay havasında hepsi %15 hızlıdır. Oyuncu 1,6 m/s yürür, 3 m/s koşar.</p>`;
  yaz("hayaletler", sayfa({ ad: "hayaletler", baslik: "Phasmophobia hayaletleri: 30 hayaletin kanıtları ve hızları", aciklama: "Phasmophobia'daki 30 hayaletin hepsi: kanıt tablosu, av eşikleri, hız tablosu, güçlü ve zayıf yanları. Türkçe.", icerik, js: ["sayfalar.js"], kirinti: [...KOKK, ["Hayaletler", `${SITE}/phasmophobia/hayaletler`]] }));
}

/* ===================== Kanıtlar ===================== */
{
  const icerik = `<h1 class="ph-h1">Phasmophobia <em>kanıtları</em></h1>
<p class="ph-giris">Her hayalet 7 kanıttan 3'ünü bırakır. Hangi ekipmanla, nasıl bulunur, nerede yanılırsın? Hepsi burada. En altta kanıtsız (sıfır kanıt) oyunlar için hayalet testleri var.</p>
<div class="izgara" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr))">${PH.kanitlar.map((k) => { const d = PH.kanitDetay[k.id]; const hs = PH.hayaletler.filter((h) => h.kanit.includes(k.id)); return `<article class="kutu" id="${k.id}" style="border-color:${k.renk}66">
  <h2 class="ph-h2" style="margin-top:0;color:${k.renk}">${ik(k.id)} ${esc(k.ad)}</h2>
  <p><span class="etiket">Ekipman: ${esc(k.ekipman)}</span> <span class="etiket">${hs.length} hayalet</span></p>
  <p>${esc(d.nasil)}</p>
  <ul class="liste">${d.ipucu.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  <p class="hk-test"><b>Dikkat:</b> ${esc(d.tuzak)}</p>
  <p class="not" style="margin-top:10px">Bu kanıtı veren hayaletler: ${hs.map((h) => `<a href="/phasmophobia/hayalet/${h.id}.html">${esc(h.ad)}</a>`).join(", ")}</p>
</article>`; }).join("")}</div>
<h2 class="ph-h2" id="spirit-box">Spirit Box'a sorulacak sorular</h2>
<div class="kutu"><p>Oyunun ses tanıması seçtiğin dile göre çalışır. İngilizce oynuyorsan şu sorular güvenlidir:</p>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Soru</th><th>Anlamı</th></tr></thead><tbody>${PH.spiritSorular.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</tbody></table></div>
<p class="not">Işıkları kapat, hayaletin odasında ve yakınında ol. Hayaletlerin yarısı sadece odada tek başına olana cevap verir.</p></div>
<h2 class="ph-h2" id="zorluk-kanit">Zorluğa göre gösterilen kanıt</h2>
<div class="tablo-kap"><table class="tb"><thead><tr>${PH.zorlukSutun.map((z) => `<th>${esc(z)}</th>`).join("")}</tr></thead><tbody><tr>${PH.zorlukKanit.map((n) => `<td class="sayi">${n} / 3</td>`).join("")}</tr></tbody></table></div>
<p class="not">Saklanmayan kanıtlar: Hantu → Dondurucu soğuk, Goryo → D.O.T.S., Obake → UV, Moroi ve Deogen → Spirit Box. Mimic'in küresi de hiç saklanmaz.</p>
<h2 class="ph-h2" id="sifir-kanit">Sıfır kanıt: davranışla tanıma</h2>
<p class="ph-giris" style="font-size:15px">Apocalypse III ve "Detectives only" gibi challenge'larda hiç kanıt yok. Hayaleti sadece davranışından tanırsın. Her hayalet için en güvenilir test:</p>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Hayalet</th><th>En iyi test</th><th>Av eşiği</th><th>Hız</th></tr></thead><tbody>${[...PH.hayaletler].sort((a, b) => a.ad.localeCompare(b.ad)).map((h) => `<tr><td><a href="/phasmophobia/hayalet/${h.id}.html">${esc(h.ad)}</a></td><td>${esc(h.testler[0])}</td><td>${esc(h.avNot)}</td><td class="sayi">${esc(PH.msYazi(h))}</td></tr>`).join("")}</tbody></table></div>
<div class="izgara" style="margin-top:14px">${vidOnizleme("StXlChhKwu0", "10x SIFIR KANIT: hayalete kafayı gömdüm")}${vidOnizleme("lYtLbmlpGkU", "10x SIFIR KANIT: Willow Street")}</div>`;
  yaz("kanitlar", sayfa({ ad: "kanitlar", baslik: "Phasmophobia kanıtları: 7 kanıt nasıl bulunur", aciklama: "Phasmophobia'daki 7 kanıt (EMF 5, D.O.T.S., UV, hayalet küresi, yazı, Spirit Box, dondurucu soğuk) nasıl bulunur, nerede yanılırsın, sıfır kanıt testleri. Türkçe rehber.", icerik, kirinti: [...KOKK, ["Kanıtlar", `${SITE}/phasmophobia/kanitlar`]] }));
}

/* ===================== Ekipman ===================== */
{
  const sira = ["evidence", "diger"];
  const ekip = PH.ekipman.map((e) => `<article class="ek" id="${e.id}" data-ek>
  <div class="ek-ust"><div><h3>${esc(e.ad)}</h3><span class="not">${e.fiyat != null ? `${e.fiyat}$ · ` : ""}karavanda en fazla ${e.max}${e.baslangic ? " · başlangıçta 1 bedava" : ""}</span></div>${e.kanit ? `<span class="kc" style="--kr:${K[e.kanit].renk}">${ik(e.kanit)}${esc(K[e.kanit].kisa)}</span>` : ""}</div>
  <p>${esc(e.aciklama)}</p>
  <div class="sv">${e.sv.map(([lv, ucret, oz], i) => `<div data-lv="${lv ?? 0}"><b>${"I".repeat(i + 1)}</b><span>${esc(oz)}<small>${lv == null ? "Seviye bilgisi yok" : lv === 0 ? "Baştan açık" : `Seviye ${lv}'de açılır`}${ucret ? ` · yükseltme ${ucret.toLocaleString("tr-TR")}$` : ""}</small></span></div>`).join("")}</div>
</article>`).join("");
  const toplam = PH.ekipman.reduce((t, e) => t + e.sv.reduce((s, x) => s + (x[1] || 0), 0), 0);
  const icerik = `<h1 class="ph-h1">Phasmophobia <em>ekipmanları</em></h1>
<p class="ph-giris">${PH.ekipman.length} ekipmanın 3 seviyesi: ne işe yarar, hangi seviyede açılır, yükseltme kaç para. Seviyeni seç, açtığın ekipmanlar parlasın.</p>
<div class="seviye-sec kutu"><label for="svSec"><b>Oyuncu seviyen</b></label><input type="range" id="svSec" min="0" max="100" value="100"><output id="svCikti">100</output><span class="not">Tüm yükseltmeler toplam ${toplam.toLocaleString("tr-TR")}$ tutar.</span></div>
<h2 class="ph-gizli">Ekipman listesi</h2>
<div class="izgara" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">${ekip}</div>
<h2 class="ph-h2">Başlangıç ekipmanları</h2>
<p>Yeni profilde paran 0$ ama karavanda her birinden 1 tane bedava var: D.O.T.S., EMF, El feneri, Hayalet yazı defteri, Spirit Box, Termometre, UV ışık, Video kamera. Bunlarla 7 kanıtın hepsini bulabilirsin.</p>
<h2 class="ph-h2">Bilmen gerekenler</h2>
<ul class="liste">
  <li>Her ekipmanın fiyatı tüm seviyelerde aynıdır. Bir seviyeyi bir kez satın alırsın, kalıcıdır.</li>
  <li>Satarsan yarı fiyatını geri alırsın.</li>
  <li>Haç, tuz, ilaç ve Seviye 1–2 kamp ışığı, çakmak ve tütsü kullanılınca biter. Seviye 3'leri kalıcıdır.</li>
  <li>Ölürsen getirdiğin her şeyi kaybedersin (karavanda kalanlar dahil). Amatör'de sigorta parasının yarısını, Orta'da çeyreğini geri verir.</li>
  <li>Hazır set (loadout) açıksa eksikler otomatik normal fiyatla tamamlanır.</li>
  <li>Haftalık challenge'da kendi ekipmanın değil, challenge'ın verdiği set kullanılır.</li>
</ul>`;
  yaz("ekipman", sayfa({ ad: "ekipman", baslik: "Phasmophobia ekipmanları: tüm seviyeler, fiyatlar, açılış", aciklama: "Phasmophobia'daki 21 ekipmanın Seviye 1, 2 ve 3 özellikleri, açılış seviyeleri, yükseltme ücretleri ve hangi kanıtı buldukları. Türkçe tablo.", icerik, js: ["sayfalar.js"], kirinti: [...KOKK, ["Ekipman", `${SITE}/phasmophobia/ekipman`]] }));
}

/* ===================== Lanetli eşyalar ===================== */
{
  const TAROT = { "Güneş": "gunes", "Ay": "ay", "Kader Çarkı": "kader", "Asılan Adam": "asilan", "Ölüm": "olum", "Başrahibe": "basrahibe", "Kule": "kule", "Şeytan": "seytan", "Ermiş": "ermis", "Soytarı": "soytari" };
  const icerik = `<h1 class="ph-h1">Phasmophobia <em>lanetli eşyalar</em></h1>
<p class="ph-giris">Kontratta bulduğun lanetli eşya hayaleti hızlı bulmanı sağlar ama bedeli ağırdır. 7 eşyanın hepsi: nasıl kullanılır, ne kadar akıl götürür, ne zaman av başlatır.</p>
<div class="kutu" style="margin-bottom:16px"><h2 class="ph-h2" style="margin-top:0">Ortak kurallar</h2><ul class="liste">${PH.lanetliKural.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
<div class="izgara" style="grid-template-columns:repeat(auto-fill,minmax(360px,1fr))">${PH.lanetli.map((l) => `<article class="lk" id="${l.id}">
  <figure class="lk-gorsel"><img src="/phasmophobia/img/lanetli/${l.id}.webp" alt="Oyundaki ${esc(l.ad)}" loading="lazy" decoding="async"></figure>
  <h3>${esc(l.ad)}</h3><p class="ozet">${esc(l.ozet)}</p>
  <dl><dt>Nasıl kullanılır</dt><dd>${esc(l.nasil)}</dd><dt>Bedeli</dt><dd>${esc(l.bedel)}</dd></dl>
  ${l.id === "tarot" ? `<div class="tarot-izgara">${l.tablo.map(([a, b]) => `<figure class="tarot"><img src="/phasmophobia/img/tarot/${TAROT[a]}.webp" alt="${esc(a)} tarot kartı" width="220" height="433" loading="lazy" decoding="async"><figcaption><b>${esc(a)}</b>${esc(b)}</figcaption></figure>`).join("")}</div>` : l.tablo.length ? `<div class="tablo-kap"><table class="tb"><tbody>${l.tablo.map(([a, b]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join("")}</tbody></table></div>` : ""}
  <ul class="liste">${l.ipucu.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
</article>`).join("")}</div>
<h2 class="ph-h2" id="yerler">Haritalara göre lanetli eşya yerleri</h2>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Harita</th>${PH.lanetli.map((l) => `<th>${esc(l.ad)}</th>`).join("")}</tr></thead><tbody>${PH.haritalar.map((m) => `<tr><td><a href="/phasmophobia/haritalar.html#${m.id}">${esc(m.ad)}</a></td>${m.lanet.map((y) => `<td>${esc(y === "?" ? "—" : y)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
<p class="not">Her kontratta sadece biri çıkar. Point Hope'ta Tarot ve Ayna yeri belirsiz. Kısıtlı (Restricted) haritalarda yerler değişebilir.</p>
${GORSEL_NOT}`;
  yaz("lanetli-esyalar", sayfa({ ad: "lanetli-esyalar", baslik: "Phasmophobia lanetli eşyalar: Ouija, Tarot, Maymun Pençesi", aciklama: "Phasmophobia lanetli eşyalar Türkçe: Ouija soruları ve akıl bedelleri, Tarot kartları, Maymun Pençesi dilekleri, Müzik Kutusu, Ayna, Vudu, Çağırma Çemberi ve harita yerleri.", icerik, kirinti: [...KOKK, ["Lanetli eşyalar", `${SITE}/phasmophobia/lanetli-esyalar`]] }));
}

/* ===================== Haritalar ===================== */
{
  const B = PH.haritaBoyut;
  const boyutlar = ["kucuk", "orta", "buyuk"];
  const kart = (m) => `<article class="hr-kart" id="${m.id}">
  <figure class="hr-gorsel"><img src="/phasmophobia/img/harita/${m.id}.webp" alt="${esc(m.ad)} haritasından görüntü" width="960" height="540" loading="lazy" decoding="async"></figure>
  <h3>${esc(m.ad)}</h3>
  <span class="etiket ${m.boyut === "kucuk" ? "yesil" : m.boyut === "orta" ? "sari" : "kirmizi"}">${B[m.boyut].ad} harita</span> <span class="etiket">Seviye ${m.seviye}</span>
  <dl><dt>Katlar</dt><dd>${esc(m.kat)}</dd><dt>Oda</dt><dd>${m.oda}</dd><dt>Sigorta</dt><dd>${esc(m.sigorta)}</dd><dt>Saklanma yeri</dt><dd>${m.saklanma}</dd><dt>Av süresi</dt><dd>${B[m.boyut].av.join(" / ")} sn (kısa / orta / uzun)</dd></dl>
  <p class="not" style="color:#c3ccdb;font-size:14px">${esc(m.not)}</p>
</article>`;
  const icerik = `<h1 class="ph-h1">Phasmophobia <em>haritaları</em></h1>
<p class="ph-giris">${PH.haritalar.length} tam harita, ${PH.kisitli.length} kısıtlı bölüm ve eğitim deposu. Boyut, açılış seviyesi, sigorta yerleri, saklanma noktaları ve av süreleri.</p>
<div class="kutu" style="margin-bottom:16px;border-color:#8a721c"><b style="color:var(--sari)">8 Aralık 2026:</b> 42 Edgefield Road yenileniyor. Kat planı aynı kalıyor, görünüm ve etkileşimler değişiyor. Aynı gün Krampus'lu Winter's Jest etkinliği başlıyor (5 Ocak 2027'ye kadar).</div>
<h2 class="ph-h2">Boyuta göre kurallar</h2>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Boyut</th><th>Av süresi (kısa/orta/uzun)</th><th>Ölüm başına ek süre*</th><th>Sigortayı attıran ışık</th><th>Karanlıkta akıl kaybı (hazırlık / sonra)</th><th>Raiju menzili</th></tr></thead><tbody>${boyutlar.map((b) => `<tr><td><b>${B[b].ad}</b></td><td class="sayi">${B[b].av.join(" / ")} sn</td><td class="sayi">+${B[b].olum} sn</td><td class="sayi">${B[b].isik}</td><td class="sayi">%${B[b].karanlik[0]} / %${B[b].karanlik[1]} sn</td><td class="sayi">${B[b].raiju} m</td></tr>`).join("")}</tbody></table></div>
<p class="not">* Sadece Kâbus ve Delilik'te (Apocalypse'te daha fazla). Diğer zorluklarda bir ölüm avı bitirir.</p>
${boyutlar.map((b) => `<h2 class="ph-h2">${B[b].ad} haritalar</h2><div class="izgara" style="grid-template-columns:repeat(auto-fill,minmax(330px,1fr))">${PH.haritalar.filter((m) => m.boyut === b).map(kart).join("")}</div>`).join("")}
<h2 class="ph-h2">Kısıtlı (Restricted) bölümler</h2>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Harita</th><th>Boyut sayılır</th><th>Bölüm</th></tr></thead><tbody>${PH.kisitli.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td>${B[b].ad}</td><td>${esc(c)}</td></tr>`).join("")}</tbody></table></div>
<p class="not">Kısıtlı sürümlerde binanın sadece rastgele bir bölümü açıktır; ana haritayla aynı seviyede açılır.</p>
<h2 class="ph-h2">Eğitim deposu</h2>
<p>Seviye şartı yok, tek kişilik ve çevrim dışı. 5 dk hazırlık, açık hava, elektrik açık, parmak izleri kaybolmaz; hiçbir şey seni öldüremez, para vermez. Her kanıt için ayrı bir oda ve av sırasında saklanma alıştırması var.</p>
${GORSEL_NOT}`;
  yaz("haritalar", sayfa({ ad: "haritalar", baslik: "Phasmophobia haritaları: boyut, seviye, sigorta, saklanma", aciklama: "Phasmophobia'daki tüm haritalar: Tanglewood, Ridgeview, Edgefield, Willow, Grafton, Bleasdale, Prison, Point Hope, Brownstone, Sunny Meadows ve daha fazlası. Sigorta yerleri, saklanma noktaları, av süreleri.", icerik, kirinti: [...KOKK, ["Haritalar", `${SITE}/phasmophobia/haritalar`]] }));
}

/* ===================== Zorluk ===================== */
{
  const icerik = `<h1 class="ph-h1">Phasmophobia <em>zorluk seviyeleri</em></h1>
<p class="ph-giris">Amatör'den Apocalypse III'e kadar her zorluğun farkı tek tabloda. Ödül çarpanı, akıl kaybı, kanıt sayısı, hazırlık süresi ve daha fazlası.</p>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Ayar</th>${PH.zorlukSutun.map((z) => `<th>${esc(z)}</th>`).join("")}</tr></thead><tbody>${PH.zorlukTablo.map((r) => `<tr><td><b>${esc(r[0])}</b></td>${r.slice(1).map((c) => `<td class="sayi">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
<h2 class="ph-h2">Özel zorluk ayarları</h2>
<p>3 özel zorluk kaydedebilirsin. Ayarlar zorlaştıkça ödül çarpanı artar. Dost hayalet, ölünce eşya kaybetmeme, hayaleti seçmek, sınırsız koşu ve %0 akıl kaybı ödülü sıfırlar.</p>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Ayar</th><th>Seçenekler</th></tr></thead><tbody>${PH.ozelAyar.map(([a, b]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join("")}</tbody></table></div>
<h2 class="ph-h2">Apocalypse Challenge</h2>
<p>Depodaki etkinlik panosundan açılan kalıcı meydan okuma. Sunny Meadows'ta (kısıtlı değil) tek başına; hayaleti doğru bil, 3 opsiyonel görevi bitir, fotoğraf + video + ses yakala ve hayatta kal. Üç aşama: x6, x10, x15. Ödül para değil; kupa, kimlik kartı, rozet (Apocalypse Adept, Master, Legend) ve başarım.</p>`;
  yaz("zorluk", sayfa({ ad: "zorluk", baslik: "Phasmophobia zorluk seviyeleri ve özel ayarlar", aciklama: "Phasmophobia Amatör, Orta, Profesyonel, Kâbus, Delilik ve Apocalypse farkları: ödül çarpanı, akıl kaybı, kanıt sayısı, hazırlık süresi, özel zorluk ayarları.", icerik, kirinti: [...KOKK, ["Zorluk", `${SITE}/phasmophobia/zorluk`]] }));
}

/* ===================== Yeni başlayanlar ===================== */
{
  const baslangic = PH.ekipman.filter((e) => e.baslangic);
  const acilis = PH.ekipman.filter((e) => !e.baslangic && e.sv && e.sv[0] && e.sv[0][0] > 0).sort((a, b) => a.sv[0][0] - b.sv[0][0]);
  const haritaSira = [...PH.haritalar].sort((a, b) => a.seviye - b.seviye);
  const SOZLUK = [["Hunt", "Av", "Hayaletin oyuncuları öldürmeye çalıştığı süre. Kapılar kilitlenir, ışıklar titrer."], ["Sanity", "Akıl sağlığı", "Karanlıkta ve hayalet olaylarında düşer. Düştükçe av ihtimali artar."], ["Evidence", "Kanıt", "Hayaletin türünü gösteren 7 işaretten biri. Her hayaletin 3 kanıtı var."], ["Smudge / Incense", "Tütsü", "Yakınca avı geciktirir ya da avdaki hayaleti kör eder."], ["Crucifix", "Haç", "Menzilinde başlamak isteyen avı engeller."], ["Ghost Orb", "Hayalet küresi", "Sadece video kamerada görünen küçük ışık."], ["Freezing Temperatures", "Dondurucu soğuk", "Termometrede 0°C altı; nefesin buharlaşır."], ["Ultraviolet", "UV (parmak izi)", "UV ışıkta görünen el ya da ayak izi."], ["Ghost Writing", "Hayalet yazısı", "Deftere çizilen yazı ya da şekil."], ["D.O.T.S.", "D.O.T.S. projektör", "Yeşil nokta ızgarasında görünen hayalet silueti."], ["Spirit Box", "Ruh kutusu", "Karanlıkta soru sorunca hayaletin sesle cevabı."], ["Favorite Room", "Favori oda / hayalet odası", "Hayaletin en çok vakit geçirdiği oda."], ["Ghost Event", "Hayalet olayı", "Hayaletin görünmesi, ses çıkarması ya da ışığı patlatması."], ["Interaction", "Etkileşim", "Kapı açma, eşya fırlatma, ışık açıp kapama gibi hareketler."], ["Breaker / Fuse Box", "Sigorta", "Binanın elektriği. Çok ışık açılınca atar."], ["Truck / Van", "Karavan", "Başladığın araç. İçeride akıl düşmez."], ["Grace Period", "Hazırlık süresi", "Kontrat başında hayaletin avlanamadığı süre."], ["Line of Sight (LoS)", "Görüş hattı", "Hayalet seni görüyorsa çoğu hayalet hızlanır."], ["Cursed Possession", "Lanetli eşya", "Ouija, Tarot gibi hızlı ama tehlikeli eşyalar."], ["Bone", "Kemik", "Haritada saklı; bulup yerden alırsan para verir. Fotoğrafı ayrıca 5$."], ["Loadout", "Hazır set", "Karavana otomatik konan ekipman listesi."], ["Tier", "Seviye (ekipman)", "Ekipmanın 1, 2 ve 3. seviyesi; oyuncu seviyenle açılır."], ["Prestige", "Prestij", "Seviye 100'den sonra sıfırlanıp rozet almak."]];
  const HATA = ["Hayalet odasında Spirit Box'ı ışıklar açıkken denemek. Işığı kapat.", "Hayaleti bulmadan ekipmanı her yere dağıtmak. Önce odayı bul, sonra kur.", "Avda konuşmak ya da elinde açık elektronikle saklanmak. Hayalet seni duyar.", "Dolaba girip kapıyı kapatmamak.", "Haçı odanın kenarına koymak. Hayaletin durduğu yere, odanın ortasına koy.", "Tek bir kanıtla tahmin etmek. Test yapmadan Jinn ile Shade'i ayıramazsın.", "Akıl %50'nin altındayken hayalet odasında oyalanmak.", "Sigortayı çok ışık açarak attırıp karanlıkta kalmak.", "Bütün tütsüleri avdan önce harcamak. Avda en az bir tane elinde olsun.", "Kemiği, fotoğrafları ve videoları unutmak. Paranın önemli bir kısmı oradan gelir."];
  const KONTROL = ["Panoda hayaletin adını ve cevap tipini oku", "Opsiyonel 3 görevi not et", "Termometre ve EMF ile hayalet odasını bul", "Video kamera, D.O.T.S. ve defteri odaya kur", "Kapı kolu ve anahtarlara UV tut", "Işığı kapatıp Spirit Box dene", "Haçı odanın ortasına koy", "Bulduğun kanıtları günlüğe gir", "Kemiği bul ve yerden al", "Günlükte hayaletin türünü seç, karavana dön"];
  const icerik = `<h1 class="ph-h1">Phasmophobia'ya <em>yeni başlayanlar</em></h1>
<p class="ph-giris">İlk kontratına mı giriyorsun? Burada oyunun mantığı, ilk kontrat adım adım, hangi ekipmanı ne zaman alacağın, sık yapılan hatalar ve oyun terimlerinin Türkçesi var.</p>
<nav class="secim" aria-label="Bu sayfada" style="margin-bottom:10px"><a class="dugme kucuk" href="#amac">Oyunun amacı</a><a class="dugme kucuk" href="#adim">İlk kontrat</a><a class="dugme kucuk" href="#kontrol">Kontrol listesi</a><a class="dugme kucuk" href="#ekipman">İlk ekipman</a><a class="dugme kucuk" href="#av">Av gelince</a><a class="dugme kucuk" href="#hata">Sık hatalar</a><a class="dugme kucuk" href="#harita">Harita sırası</a><a class="dugme kucuk" href="#sozluk">Sözlük</a></nav>

<h2 class="ph-h2" id="amac">Oyunun amacı</h2>
<div class="izgara">
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">1. Hayaletin türünü bul</h3><p>Evde 30 türden biri var. Her türün 3 kanıtı var. Ekipmanla kanıtları bul, türü günlüğündeki listeden işaretle.</p></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">2. Görevleri yap</h3><p>Panoda 3 opsiyonel görev yazar (hayalet olayını gör, hayaletin yakınında tütsü yak, hayaletin fotoğrafını çek gibi). Her biri 25 ya da 30$ verir.</p></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">3. Sağ çık</h3><p>Akıl sağlığın düştükçe hayalet avlanır. Avda saklan ya da kaç. Ölürsen getirdiğin ekipmanı kaybedersin.</p></div>
</div>

<h2 class="ph-h2" id="adim">İlk kontrat: adım adım</h2>
<ol class="liste">
  <li><b>Karavanda:</b> Panodan hayaletin cevap verme tipini (herkese / yalnız olana) ve opsiyonel görevleri oku. Ekipmanı al.</li>
  <li><b>Hayalet odasını bul:</b> Termometreyle soğuk odayı ara, ses sensörü ve parabolik mikrofonu kullan, EMF ve kapı hareketlerine bak. Lanetli Ayna ya da Müzik Kutusu hızlı yoldur.</li>
  <li><b>Odaya kur:</b> Video kamera (küre için), D.O.T.S. projektör, yazı defteri ve EMF'i odaya bırak. Kapı kollarına ve ışık anahtarlarına UV tut.</li>
  <li><b>Spirit Box:</b> Işıkları kapat, odada tek başına soru sor.</li>
  <li><b>Güvenlik:</b> Haçı odanın ortasına koy, tütsü ve ilacı yanında taşı. Akıl %50'nin altına inince avlara hazır ol.</li>
  <li><b>İşaretle:</b> Bulduğun kanıtları günlüğe gir. Hangi hayaletlerin kaldığını görmek için <a href="/phasmophobia/">Hayalet Bulucu</a>yu da kullanabilirsin. Kalanları testlerle ayırt et.</li>
  <li><b>Fotoğraf ve kemik:</b> Kemiği bulup yerden al, kanıtların fotoğrafını çek, görevleri bitir. Günlükte hayaletin türünü seç, karavana dön ve çık.</li>
</ol>

<h2 class="ph-h2" id="kontrol">Kontrat kontrol listesi</h2>
<div class="kutu kontrol-liste" data-kontrol>${KONTROL.map((t, i) => `<label><input type="checkbox" data-k="${i}"> <span>${esc(t)}</span></label>`).join("")}
<p class="not" style="margin-top:10px">İşaretlerin bu cihazda kalır. <button type="button" class="dugme kucuk" data-kontrol-sifirla>Listeyi temizle</button></p></div>

<h2 class="ph-h2" id="ekipman">İlk ekipman: neyle başlarsın, ne zaman ne açılır?</h2>
<div class="izgara">
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">Baştan elinde olanlar</h3><p>Yeni profilde karavanda bunlardan birer tane bedava:</p><ul class="liste">${baslangic.map((e) => `<li><a href="/phasmophobia/ekipman.html#${e.id}">${esc(e.ad)}</a>${e.kanit ? ` · ${esc(K[e.kanit].ad)}` : ""}</li>`).join("")}</ul></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">Seviye atladıkça açılanlar</h3><ul class="liste">${acilis.map((e) => `<li><b class="sayi-px">Sv ${e.sv[0][0]}</b> · <a href="/phasmophobia/ekipman.html#${e.id}">${esc(e.ad)}</a> <span class="not">(${e.fiyat}$)</span></li>`).join("")}</ul></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">İlk paranla ne al?</h3><ol class="liste"><li><b>Fotoğraf makinesi</b> (Sv 2): kanıt ve kemik fotoğrafı en kolay para.</li><li><b>Haç</b> (Sv 7): ilk can sigortan.</li><li><b>Tuz</b> (Sv 8): Wraith testi ve ayak izi.</li><li><b>Tütsü ve çakmak</b> (Sv 12–14): avda hayatta kalmanın anahtarı.</li><li><b>Akıl ilacı</b> (Sv 14): uzun kontratlarda aklını geri getirir.</li></ol><p class="not">Ekipman yükseltmelerine (Seviye 2–3) acele etme. Önce her ekipmandan 2–3 tane olsun.</p></div>
</div>

<h2 class="ph-h2" id="av">Av gelince ne yapmalı?</h2>
<div class="izgara">
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">Avın işaretleri</h3><ul class="liste"><li>Ön kapı kilitlenir.</li><li>El feneri ve ışıklar titrer.</li><li>Hayaletin ayak sesleri ve sesi duyulur.</li><li>Elektronikler cızırdar.</li></ul></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">Hemen yap</h3><ol class="liste"><li>Elindeki elektroniği bırak ya da kapat.</li><li>En yakın dolaba ya da saklanma yerine gir, kapıyı kapat.</li><li>Konuşma (mikrofon açıksa duyar).</li><li>Saklanacak yer yoksa uzun bir döngüde koş, tütsü yak.</li></ol></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">Avdan sonra</h3><p>Tütsü yakmadıysan av bittikten sonra 25 sn yeni av gelmez (Demon 20 sn). Tütsü yaktıysan bu süre 90 sn olur (Spirit 3 dk, Demon 60 sn). Bu sürede ilaç iç, ekipmanını topla. Avın uzunluğunu <a href="/phasmophobia/araclar.html#zamanlayici">av zamanlayıcısıyla</a> takip edebilirsin.</p></div>
</div>
<h3 class="ph-h3">Avlar arası bekleme</h3>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Durum</th><th>Yeni av ne zaman gelebilir?</th></tr></thead><tbody>
<tr><td><b>Tütsü yakılmadıysa</b></td><td>Av bittikten sonra <b>25 sn</b> yeni av gelmez. Demon'da <b>20 sn</b>.</td></tr>
<tr><td><b>Tütsü yakıldıysa</b> (avdan önce ya da avda, hayaletin yakınında)</td><td>Tütsüyü yaktığın andan itibaren <b>90 sn</b> av gelmez. Spirit'te <b>180 sn (3 dk)</b>, Demon'da <b>60 sn</b>.</td></tr>
<tr><td><b>Haç avı engellediyse</b></td><td>Hayalet <b>25 sn</b> sonra yeniden dener (Demon 20 sn).</td></tr>
<tr><td><b>Lanetli eşya avı</b></td><td>Bu sürelere uymaz. Vudu, Ouija, Tarot gibi eşyalar avı hemen başlatabilir.</td></tr>
</tbody></table></div>
<p class="not">Önceki tütsünün koruması bitmeden yakılan ikinci tütsü süreyi uzatmaz ya da sıfırlamaz. Avdaki körlük ise yeniden başlar: arka arkaya tütsüyle hayaleti 20 sn'ye kadar kör tutabilirsin.</p>

<h2 class="ph-h2" id="hata">En sık yapılan 10 hata</h2>
<ol class="liste hata-liste">${HATA.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>

<h2 class="ph-h2" id="harita">Hangi haritayla başlamalı?</h2>
<p>Küçük haritalarda hayalet odasını bulmak kolaydır, avda kaçış yolu bellidir. İlk 10 kontratını küçük haritalarda ve Amatör zorlukta oyna.</p>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Harita</th><th>Boyut</th><th>Açılış</th></tr></thead><tbody>${haritaSira.map((m) => `<tr><td><a href="/phasmophobia/haritalar.html#${m.id}">${esc(m.ad)}</a></td><td>${PH.haritaBoyut[m.boyut].ad}</td><td class="sayi">Sv ${m.seviye}</td></tr>`).join("")}</tbody></table></div>

<h2 class="ph-h2" id="takim">Takımla oynuyorsan</h2>
<div class="izgara">
  <div class="kutu"><b>Kaşif</b><p>Hayalet odasını bulur: termometre, EMF, ses sensörü.</p></div>
  <div class="kutu"><b>Kurucu</b><p>Odaya kamera, D.O.T.S. ve defteri kurar, UV ile izlere bakar.</p></div>
  <div class="kutu"><b>Fotoğrafçı</b><p>Kemik, lanetli eşya ve kanıt fotoğraflarını çeker, görevleri takip eder.</p></div>
  <div class="kutu"><b>Karavancı</b><p>Akıl ve aktivite monitörünü izler, kamerayı takip eder. Yalnız avlanmaya bırakılan hayaletler için de önemlidir.</p></div>
</div>

<h2 class="ph-h2" id="sozluk">Terim sözlüğü (İngilizce → Türkçe)</h2>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Oyunda</th><th>Türkçesi</th><th>Ne demek?</th></tr></thead><tbody>${SOZLUK.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join("")}</tbody></table></div>

<h2 class="ph-h2">Sonraki adım</h2>
<div class="izgara">
  <a class="kutu kart-link" href="/phasmophobia/"><b>Hayalet Bulucu</b><p>Bulduğun kanıtları işaretle, kalan hayaletleri gör.</p></a>
  <a class="kutu kart-link" href="/phasmophobia/kanitlar.html"><b>Kanıtlar</b><p>7 kanıtın her biri nasıl bulunur, nelere dikkat edilir.</p></a>
  <a class="kutu kart-link" href="/phasmophobia/mekanikler.html"><b>Mekanikler</b><p>Avlar, akıl, olaylar ve sistemin derin kuralları.</p></a>
  <a class="kutu kart-link" href="/phasmophobia/videolar.html"><b>Videolar</b><p>Her hayalet için kısa rehber videoları.</p></a>
</div>`;
  yaz("yeni-baslayanlar", sayfa({ ad: "yeni-baslayanlar", baslik: "Phasmophobia yeni başlayanlar rehberi: ilk kontrat adım adım", aciklama: "Phasmophobia'ya yeni başlayanlar için Türkçe rehber: oyunun amacı, ilk kontrat adım adım, ilk ekipman, av gelince ne yapmalı, sık hatalar ve terim sözlüğü.", icerik, js: ["sayfalar.js"], kirinti: [...KOKK, ["Yeni başlayanlar", `${SITE}/phasmophobia/yeni-baslayanlar`]] }));
}

/* ===================== Mekanikler ===================== */
{
  const B = PH.haritaBoyut;
  const icerik = `<h1 class="ph-h1">Phasmophobia <em>mekanikleri</em></h1>
<p class="ph-giris">Avlar, akıl sağlığı, hayalet olayları, favori oda, sigorta, görevler, ödüller ve seviye sistemi. Oyunun arkasındaki kurallar.</p>
<nav class="secim" aria-label="Bu sayfada" style="margin-bottom:10px"><a class="dugme kucuk" href="/phasmophobia/yeni-baslayanlar.html">Yeni başlayanlar</a><a class="dugme kucuk" href="#av">Avlar</a><a class="dugme kucuk" href="#akil">Akıl sağlığı</a><a class="dugme kucuk" href="#olay">Olaylar</a><a class="dugme kucuk" href="#oda">Favori oda</a><a class="dugme kucuk" href="#sigorta">Sigorta</a><a class="dugme kucuk" href="#gorev">Görevler ve ödül</a><a class="dugme kucuk" href="#seviye">Seviye ve prestij</a></nav>

<p class="kutu" style="margin:0 0 6px">Oyuna yeni mi başladın? Önce <a href="/phasmophobia/yeni-baslayanlar.html"><b>Yeni Başlayanlar rehberine</b></a> bak: ilk kontrat adım adım, ilk alışveriş, sık yapılan hatalar ve terim sözlüğü.</p>

<h2 class="ph-h2" id="av">Avlar</h2>
<div class="izgara">
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">Av nasıl başlar?</h3><p>Takımın ortalama aklı hayaletin eşiğinin altındaysa (çoğunda %50), hayalet her 2–6 saniyede bir zar atar. %25'in altında av ihtimali artar. Hazırlık süresinde av olmaz.</p></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">Av sırasında</h3><ul class="liste"><li><b>Kapılar:</b> Çıkış kapıları kilitlenir.</li><li><b>Titreme:</b> Hayaletin 10 m yakınındaki açık elektronikler ve ışıklar titrer (Raiju\'da 15 m).</li><li><b>Hız:</b> Çoğu hayalet 1,7 m/s yürür. Seni görmeye devam ederse 13 sn içinde ~2,8 m/s\'ye kadar hızlanır. Bazı hayaletlerin hızı farklıdır: Revenant, Jinn, Raiju, Hantu, Thaye, Moroi, Deogen ve diğerleri için <a href="/phasmophobia/hayaletler.html#hiz-tablosu">hız tablosuna</a> bak.</li><li><b>Görünme:</b> Avda hayalet sürekli yanıp söner. Normal bir hayalet zamanın yaklaşık üçte birinde (%31–33) görünür. Phantom çok az görünür (%12–14), Oni ve Deogen çok daha fazla görünür (%53–63).</li><li><b>Duyma:</b> Aynı kattaysa konuşmanı 9 m\'den, elindeki açık elektroniği 7,5 m\'den duyar. Yokai sadece 2,5 m\'den duyar. Raiju açık elektroniğin yakınındayken (küçük haritada 6, ortada 8, büyükte 10 m) 2,5 m/s koşar.</li></ul></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">Hayatta kalmak</h3><p>Dolaba gir, kapıyı kapat, elektroniği bırak, konuşma. Uzun koridorlarda döngü yap. Avda hayaletin yakınında tütsü yakarsan hayalet 5 sn kör olur: seni göremez, öldüremez ve rastgele dolaşır. Moroi 7 sn, Gallu öfkeliyken 4 sn, zayıfken 6 sn kör olur.</p></div>
</div>
<h3 class="ph-h3">Avlar arası bekleme</h3>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Durum</th><th>Yeni av ne zaman gelebilir?</th></tr></thead><tbody>
<tr><td><b>Tütsü yakılmadıysa</b></td><td>Av bittikten sonra <b>25 sn</b> yeni av gelmez. Demon'da <b>20 sn</b>.</td></tr>
<tr><td><b>Tütsü yakıldıysa</b> (avdan önce ya da avda, hayaletin yakınında)</td><td>Tütsüyü yaktığın andan itibaren <b>90 sn</b> av gelmez. Spirit'te <b>180 sn (3 dk)</b>, Demon'da <b>60 sn</b>.</td></tr>
<tr><td><b>Haç avı engellediyse</b></td><td>Hayalet <b>25 sn</b> sonra yeniden dener (Demon 20 sn).</td></tr>
<tr><td><b>Lanetli eşya avı</b></td><td>Bu sürelere uymaz. Vudu, Ouija, Tarot gibi eşyalar avı hemen başlatabilir.</td></tr>
</tbody></table></div>
<p class="not">Önceki tütsünün koruması bitmeden yakılan ikinci tütsü süreyi uzatmaz ya da sıfırlamaz. Avdaki körlük ise yeniden başlar: arka arkaya tütsüyle hayaleti 20 sn'ye kadar kör tutabilirsin.</p>
<h3 class="ph-h3">Av süresi (saniye)</h3>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Harita</th><th>Kısa (Amatör)</th><th>Orta (Orta)</th><th>Uzun (Profesyonel+)</th><th>Ölüm başına ek (Kâbus+)</th></tr></thead><tbody>${["kucuk", "orta", "buyuk"].map((b) => `<tr><td><b>${B[b].ad}</b></td>${B[b].av.map((v) => `<td class="sayi">${v}</td>`).join("")}<td class="sayi">+${B[b].olum}</td></tr>`).join("")}</tbody></table></div>
<h3 class="ph-h3">Av başı hazırlık (grace) süresi</h3>
<p>Av başladığında hayalet birkaç saniye hareket etmez ve öldüremez: Amatör 5 sn, Orta 4 sn, Profesyonel 3 sn, Kâbus ve Delilik 2 sn. Lanetli eşya avlarında sadece 1 sn. Vudu, Müzik Kutusu, Tarot ya da Ayna'nın ilk kullanımı tüm avlara +20 sn ekler.</p>

<h2 class="ph-h2" id="akil">Akıl sağlığı</h2>
<div class="izgara">
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">Karanlıkta kayıp</h3><p>Işığı açık odada, karavanda ve ölüyken akıl düşmez. Karanlıkta saniyede: küçük harita %0,12, orta %0,08, büyük %0,05 (hazırlıkta daha az). Zorluk çarpanı: Amatör x1, Orta x1,5, Profesyonel ve üstü x2. Tek başınaysan yarı hızda, Kan Ayı'nda +1 çarpan.</p></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">Ani kayıplar</h3><ul class="liste"><li>Hayalet olayında dokunma: %10 (Oni %20, Banshee şarkısı %15)</li><li>Jinn gücü: %25 · Yurei kapısı: %15</li><li>Poltergeist eşya başına: %2</li><li>Takım arkadaşı ölünce: herkese %15</li><li>Lanetli eşyalar: <a href="/phasmophobia/lanetli-esyalar.html">ayrı sayfada</a></li></ul></div>
  <div class="kutu"><h3 class="ph-h3" style="margin-top:0">İlaç</h3><p>Geri verdiği akıl: Amatör %40, Orta %35, Profesyonel %30, Kâbus %25, Delilik %20. %95'in üstündeyken içilmez. Moroi lanetini kaldırır. Akıl %100'ü geçmez.</p></div>
</div>
<p class="not">Örnek: Profesyonel, orta harita, takım: %100'den %50'ye yaklaşık 5 dakika. <a href="/phasmophobia/araclar.html#akil">Akıl hesaplayıcı</a> ile kendi oyununu hesapla.</p>

<h2 class="ph-h2" id="olay">Hayalet olayları</h2>
<p>Olaylar avlar dışında olur, sana en yakın oyuncuyu (15 m) hedefler. Dokunursa %10 akıl alır ve olay biter. Beş tür eşit olasılıkla gelir:</p>
<div class="tablo-kap"><table class="tb"><tbody>${PH.olaylar.map(([a, b]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join("")}</tbody></table></div>
<p class="not">Shade ve Oni olaylarda farklıdır; Kormos sadece şarkı, ışık ve odada görünme yapar. Olayın fotoğrafı ve videosu para kazandırır.</p>

<h2 class="ph-h2" id="oda">Favori oda</h2>
<p>Kontrat başında rastgele seçilir. Hayalet gezintilerine buradan başlar (5–11 m), her avdan ~1,5 sn sonra buraya ışınlanır. Hayalet küreleri sadece burada çıkar. Zorluk arttıkça ve akıl düştükçe oda değişebilir. Goryo'nun odası hiç değişmez.</p>

<h2 class="ph-h2" id="sigorta">Sigorta kutusu</h2>
<ul class="liste"><li>Elektrik açıkken hayalet kutuyu kapatabilir; kapalıyken 1/5 ihtimalle açar. Kutuda 5 sn EMF bırakır.</li><li>Çok fazla ışık açarsan sigorta atar: küçük haritada 10, ortada 9, büyükte 8 ışık.</li><li>Jinn kapatmaz; Hantu sadece kapatır ve daha sık kullanır.</li><li>Elektrik kesikken hiçbir oda ışıklı sayılmaz (akıl düşer), Jinn gücünü kullanamaz.</li></ul>

<h2 class="ph-h2" id="gorev">Görevler ve ödüller</h2>
<ul class="liste"><li><b>Hayaleti doğru bilmek:</b> küçük haritada 100$, ortada 150$, büyükte 200$. Herkes kendi günlüğünde doğru hayaleti seçmeli.</li><li><b>Kemik:</b> yerden alınca 25 / 35 / 50$ (harita boyutuna göre).</li><li><b>Opsiyonel görevler:</b> panoda 3 tane rastgele gelir, her biri 25 ya da 30$. Birini kim yaparsa takım için sayılır.</li><li><b>Soruşturma bonusu:</b> hayaleti doğru bilip sağ çıkarsan, hayalet + görev parası bir kez daha eklenir.</li><li><b>Kusursuz soruşturma:</b> doğru hayalet, 3 görev, kemik ve günlükte sadece benzersiz kayıtlar (5 foto, 5 video, 3 ses): +50$.</li><li><b>Zorluk çarpanı:</b> Amatör x1, Orta x2, Profesyonel x3, Kâbus x4, Delilik x6. Kemik hariç hepsi bununla çarpılır. Ölürsen çarpan uygulanmaz ve para yarıya iner.</li></ul>
<div class="tablo-kap"><table class="tb"><thead><tr><th>Ödül</th><th>Opsiyonel görev</th><th>Gereken</th></tr></thead><tbody>${PH.gorevler.map(([o, g, e]) => `<tr><td class="sayi">${o}$</td><td>${esc(g)}</td><td>${esc(e)}</td></tr>`).join("")}</tbody></table></div>
<h3 class="ph-h3" id="medya">Fotoğraf, video ve ses ödülleri</h3>
<p>Günlükte 5 fotoğraf, 5 video ve 3 ses yeri var. Bir şeyin ilk kaydı <b>benzersiz</b> sayılır ve tam para verir; aynı şeyin tekrarı az verir, bazıları hiç vermez (—). Fotoğraf makinesi kanıtları 3,5 m, hayaleti 5,9 m içinden algılar.</p>
${[["foto", "Fotoğraf makinesi"], ["video", "Video kamera"], ["ses", "Ses kaydedici"]].map(([k, ad]) => `<h4 class="ph-h4">${ad}</h4><div class="tablo-kap"><table class="tb"><thead><tr><th>Ne kaydettin</th><th>İlk</th><th>Tekrar</th></tr></thead><tbody>${PH.medya[k].map(([a, b, c]) => `<tr><td>${esc(a)}</td><td class="sayi">${b}$</td><td class="sayi">${c == null ? "—" : c + "$"}</td></tr>`).join("")}</tbody></table></div>`).join("")}
<p class="not">Avdaki hayalet ve Obake\'nin şekil değiştirmesi sadece video (avdaki hayalet ayrıca ses) olarak sayılır, fotoğrafta bu ayrı bir kategori değildir. Seviye 2 ekipmanla kayıt başına +1$, Seviye 3 ile +2$. Kayıt parası zorluk çarpanıyla çarpılır.</p>

<h2 class="ph-h2" id="seviye">Seviye ve prestij</h2>
<ul class="liste">
  <li>Seviye 100'e ulaşınca prestij yapabilirsin. Prestij yapmazsan seviye 9.999'a kadar çıkar. 100'e kadar toplam 283.432 XP gerekir. Kontratta kazandığın XP, kontrat parasıyla aynıdır (sigorta hariç).</li>
  <li>Prestij yapınca seviye, para, ekipman ve ekipman yükseltmeleri sıfırlanır. Prestij 1'den sonra tüm haritalar ve zorluklar açık kalır. Prestij 1–20 kimlik kartı temaları ve rozetler açar.</li>
  <li>Rütbeler: ${PH.rutbe.map(([p, r]) => `${p}${p === 10 ? "+" : ""} ${r}`).join(" · ")}.</li>
  <li>Para kontratlardan, günlük ve haftalık görevlerden ve eşya satışından gelir. Teknik sınır 2.147.483.647$.</li>
</ul>

<h2 class="ph-h2">Hayaletler hakkında genel bilgiler</h2>
<ul class="liste"><li>Her kontratta tek hayalet vardır, haritadan çıkamaz, ön kapı ilk açılınca uyanır.</li><li>Cinsiyet yarı yarıya; Banshee ve Dayan hep kadın.</li><li>Ölüm yaşı 10–89, ölü olduğu süre 50–999 yıl.</li><li>Normal hayalet her 80–127 sn'de paranormal ses çıkarır. Avda hayalet 10 m yakınındaysa ve arada duvar yoksa kalp atışını duyarsın (Raiju\'da 15 m).</li></ul>`;
  yaz("mekanikler", sayfa({ ad: "mekanikler", baslik: "Phasmophobia mekanikleri: av, akıl sağlığı, olaylar, ödüller", aciklama: "Phasmophobia av süreleri, akıl sağlığı kaybı, hayalet olayları, favori oda, sigorta, opsiyonel görevler, fotoğraf ödülleri, seviye ve prestij. Yeni başlayanlar için adım adım kontrat.", icerik, kirinti: [...KOKK, ["Mekanikler", `${SITE}/phasmophobia/mekanikler`]] }));
}

/* ===================== Haftalık challenge ===================== */
{
  const icerik = `<h1 class="ph-h1">Haftalık <em>Challenge</em></h1>
<p class="ph-giris">Her pazartesi yeni challenge gelir. Haftanın haritasında hayaleti 3 kez doğru bil, tek seferlik 5.000$ bonus al. Seviye şartı yok, kendi ekipmanını kaybetmezsin.</p>
<div class="ch-bu" id="chBu"><span class="etiket yesil">Bu hafta</span><h2 id="chAd">—</h2><p id="chHarita"></p><p id="chKural" style="margin-top:6px"></p><p class="not" id="chSure" style="margin-top:10px"></p></div>
<div class="izgara" style="margin-bottom:18px"><div class="kutu"><h3 class="ph-h3" style="margin-top:0">Gelecek hafta</h3><p id="chSonraki">—</p></div><div class="kutu"><h3 class="ph-h3" style="margin-top:0">Kurallar</h3><ul class="liste"><li>Lobide "Challenge Mode" seç.</li><li>Challenge'ın kendi ekipmanı verilir, ölünce bir şey kaybetmezsin.</li><li>Ödül x1 çarpanla; 3 doğru tahminde 5.000$ (challenge başına bir kez).</li><li>Başarımlar: 1, 5 ve 10 challenge.</li></ul></div></div>
<h2 class="ph-h2" id="olustur">Kendi challenge'ını oluştur</h2>
<p>Zorluğu seç, zarı at: rastgele bir harita, oyundaki <b>Özel zorluk</b> ayarları, ekipman kısıtı ve takım kuralları çıkar. Beğenmediğin satırı ↻ ile yeniden çevir, bağlantıyı arkadaşlarına at; aynı challenge onlarda da açılır.</p>
<div id="chOlustur" class="cho"></div>
<h2 class="ph-h2">Tüm challenge'lar (26 haftalık döngü)</h2>
<div class="tablo-kap ch-liste"><table class="tb"><thead><tr><th>Hafta</th><th>Challenge</th><th>Harita</th><th>Kurallar</th></tr></thead><tbody id="chTablo">${PH.challenge.map(([a, b, c], i) => `<tr data-i="${i}"><td class="sayi">${i + 1} · ${i + 27}${i === 11 ? " · 53" : ""}</td><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join("")}</tbody></table></div>
<p class="not">Hafta numarası yılın haftasıdır (ISO). Geliştiriciler bazen challenge'ı değiştirebilir; oyundaki her zaman doğrudur.</p>`;
  yaz("challenge", sayfa({ ad: "challenge", baslik: "Phasmophobia challenge: bu haftanın görevi ve challenge oluşturucu", aciklama: "Phasmophobia bu haftanın challenge'ı, gelecek hafta, 26 challenge'ın hepsi ve kendi challenge'ını oluşturma aracı: rastgele özel zorluk, ekipman kısıtı, takım kuralları.", icerik, js: ["sayfalar.js", "challenge-olustur.js"], kirinti: [...KOKK, ["Challenge", `${SITE}/phasmophobia/challenge`]] }));
}

/* ===================== Araçlar ===================== */
{
  const icerik = `<h1 class="ph-h1">Phasmophobia <em>araçları</em></h1>
<p class="ph-giris">Oyun sırasında ikinci ekranda açık tut: tütsü ve av zamanlayıcıları, ayak sesinden hız ölçer, akıl sağlığı ve kazanç hesaplayıcı.</p>
<h2 class="ph-h2" id="zamanlayici">${ik("saat")} Zamanlayıcılar</h2>
<div class="zaman-izgara" data-zamanlayicilar></div>
<h2 class="ph-h2" id="bpm">${ik("hayalet")} Ayak sesiyle hız ölçer</h2>
<div class="kutu" data-bpm></div>
<h2 class="ph-h2" id="akil">Akıl sağlığı hesaplayıcı</h2>
<div class="kutu" id="akilHesap">
  <div class="form-satir"><label for="ahZorluk">Zorluk</label><select id="ahZorluk"><option value="0.5">Eğitim (x0,5)</option><option value="1">Amatör (x1)</option><option value="1.5">Orta (x1,5)</option><option value="2" selected>Profesyonel ve üstü (x2)</option></select></div>
  <div class="form-satir"><label for="ahBoyut">Harita</label><select id="ahBoyut"><option value="kucuk">Küçük</option><option value="orta" selected>Orta</option><option value="buyuk">Büyük</option></select></div>
  <div class="form-satir"><label for="ahBas">Başlangıç aklı</label><select id="ahBas"><option>100</option><option>75</option><option>50</option></select></div>
  <div class="form-satir onaylar"><label><input type="checkbox" id="ahSolo"> Tek başına</label><label><input type="checkbox" id="ahKan"> Kan Ayı</label></div>
  <p class="cikti" id="ahCikti">—</p>
  <p class="not">Hazırlık sonrası karanlıkta sürekli kalırsan. Işıklı oda ve karavan akıl kaybını durdurur; hayalet olayları ve eşyalar ek kayıptır.</p>
</div>
<h2 class="ph-h2" id="kazanc">Kazanç hesaplayıcı</h2>
<div class="kutu" id="kazancHesap">
  <div class="form-satir"><label for="kzZorluk">Zorluk</label><select id="kzZorluk">${PH.zorlukSutun.map((z, i) => `<option value="${PH.zorlukKat[i]}"${i === 3 ? " selected" : ""}>${esc(z)} (x${PH.zorlukKat[i]})</option>`).join("")}</select></div>
  <div class="form-satir"><label for="kzBoyut">Harita</label><select id="kzBoyut"><option value="100">Küçük</option><option value="150" selected>Orta</option><option value="200">Büyük</option></select></div>
  <div class="form-satir"><label for="kzGorev">Biten opsiyonel görev</label><select id="kzGorev"><option>0</option><option>1</option><option>2</option><option selected>3</option></select></div>
  <div class="form-satir"><label for="kzFoto">Fotoğraf + video + ses ($)</label><input type="number" id="kzFoto" value="60" min="0" max="400"></div>
  <div class="form-satir onaylar"><label><input type="checkbox" id="kzKemik" checked> Kemik bulundu</label><label><input type="checkbox" id="kzDogru" checked> Hayalet doğru</label></div>
  <p class="cikti" id="kzCikti">—</p>
  <p class="not">Yaklaşık hesap: görev başına 25$, kemik 25/35/50$ (çarpandan sonra eklenir). XP kazancı parayla aynıdır.</p>
</div>`;
  yaz("araclar", sayfa({ ad: "araclar", baslik: "Phasmophobia araçları: zamanlayıcı, hız ölçer, akıl hesaplayıcı", aciklama: "Phasmophobia için tütsü zamanlayıcısı (Spirit 180 sn, Demon 60 sn), av bekleme sayacı, ayak sesi BPM hız ölçer, akıl sağlığı ve kazanç hesaplayıcı.", icerik, js: ["araclar.js", "sayfalar.js"], kirinti: [...KOKK, ["Araçlar", `${SITE}/phasmophobia/araclar`]] }));
}

/* ===================== Günün hayaleti (oyun) ===================== */
{
  const icerik = `<h1 class="ph-h1">Günün <em>Hayaleti</em></h1>
<p class="ph-giris">Her gün yeni bir gizli hayalet. Tahmin et; her yanlışta ortak kanıtları ve yeni bir ipucu görürsün. 6 hakkın var. Arkadaşlarınla aynı hayaleti tahmin edersin, sonucu paylaş.</p>
<div class="oyun">
  <section class="kutu" id="gunluk" aria-live="polite"></section>
  <aside>
    <div class="kutu"><h2 class="ph-h2" style="margin-top:0">İstatistiğin</h2><div id="istat"></div></div>
    <div class="kutu" style="margin-top:12px"><h2 class="ph-h2" style="margin-top:0">Nasıl oynanır?</h2><ul class="liste"><li>Listeden bir hayalet seç ve tahmin et.</li><li><b style="color:var(--yesil)">Yeşil</b> kanıtlar gizli hayaletle ortak.</li><li>Her yanlış tahminde yeni bir davranış ipucu açılır.</li><li>Yeni hayalet her gün gece yarısı (TR saati).</li></ul></div>
  </aside>
</div>
<h2 class="ph-h2" id="quiz">Hızlı test: Bu hangi hayalet?</h2>
<p>Her hayaletin kendine özgü davranışları üzerine ${PH.quiz.length} soru: hız, av eşiği, tütsü, tuz, ışık ve daha fazlası. Cevaptan sonra kısa açıklama ve hayaletin sayfası gelir. Puanını ve serini takip et.</p>
<div class="kutu" id="quizKutu"></div>`;
  yaz("oyun", sayfa({ ad: "oyun", baslik: "Günün Hayaleti: Phasmophobia tahmin oyunu", aciklama: "Her gün yeni gizli bir Phasmophobia hayaleti: kanıt ve davranış ipuçlarıyla 6 hakta bul, sonucu paylaş. Ayrıca hızlı hayalet testi.", icerik, js: ["veri-quiz.js", "oyun.js"], kirinti: [...KOKK, ["Günün Hayaleti", `${SITE}/phasmophobia/oyun`]] }));
}

/* ===================== Videolar ===================== */
{
  const hy = [...PH.hayaletler].filter((h) => h.video).sort((a, b) => a.ad.localeCompare(b.ad));
  const icerik = `<h1 class="ph-h1">Davolta <em>Phasmophobia videoları</em></h1>
<p class="ph-giris">Her hayalet için bir dakikalık rehber: kanıtlar, testler, ipuçları. Üstüne sıfır kanıt maceraları ve yayından anlar.</p>
<h2 class="ph-h2">Hayalet rehberleri (${hy.length})</h2>
<div class="vid-izgara">${hy.map((h) => vidOnizleme(h.video, h.ad, true)).join("")}</div>
<h2 class="ph-h2">Uzun videolar</h2>
<div class="izgara">${vidOnizleme("StXlChhKwu0", "10x SIFIR KANIT: hayalete kafayı gömdüm")}${vidOnizleme("lYtLbmlpGkU", "10x SIFIR KANIT: Willow Street")}</div>
<h2 class="ph-h2">Kısa anlar</h2>
<div class="vid-izgara">${vidOnizleme("qXWniMzmzHo", "Phasmo oynarken kullanman gereken site", true)}${vidOnizleme("qHMafq36iHE", "Napıyo bu oğlum", true)}${vidOnizleme("pWSlB251W8Y", "Tütsü", true)}${vidOnizleme("Ms7PbS0V_i4", "Her yiğidin yoğurt yiyişi farklı", true)}</div>
<p style="margin-top:18px"><a class="dugme ana" href="https://www.youtube.com/@davoltaa" target="_blank" rel="noopener">YouTube'da abone ol</a> <a class="dugme" href="https://kick.com/davoltaa" target="_blank" rel="noopener">Kick'te canlı izle</a></p>`;
  yaz("videolar", sayfa({ ad: "videolar", baslik: "Davolta Phasmophobia videoları: hayalet rehberleri", aciklama: "Davolta'nın Phasmophobia hayalet rehberi videoları: Spirit, Wraith, Jinn, Demon, Deogen ve 29 hayaletin hepsi. Sıfır kanıt videoları.", icerik, kirinti: [...KOKK, ["Videolar", `${SITE}/phasmophobia/videolar`]] }));
}

// Site haritası parçası
const urls = [...SEKMELER.map(([s]) => temizUrl(s)), ...PH.hayaletler.map((h) => `${SITE}/phasmophobia/hayalet/${h.id}`)];
fs.writeFileSync(path.join(KOK, "_sitemap-parca.txt"), urls.join("\n") + "\n");
await import("./_diller.mjs").then((m) => m.hepsiniYaz({ KOK, SITE, SURUM, SAYFALAR, PH, ctx }));

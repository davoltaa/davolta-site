/* Kendi challenge'ını oluştur: rastgele özel zorluk + ekipman kısıtı + takım kuralları. Paylaşılabilir bağlantı. */
(function () {
  const PH = window.PH, kap = document.getElementById("chOlustur"); if (!kap) return;
  const esc = PH.esc;

  // Her ayar: değerler kolaydan zora sıralı.
  const AYAR = [
    ["bas", "Başlangıç aklı", ["%100", "%75", "%50", "%25", "%0"]],
    ["kayip", "Akıl kaybı hızı", ["%50", "%100", "%150", "%200"]],
    ["ilac", "İlacın verdiği akıl", ["%50", "%40", "%30", "%20", "%10", "%0"]],
    ["kosma", "Koşma", ["Sınırsız", "Açık", "Kapalı"]],
    ["oyuncu", "Oyuncu hızı", ["%125", "%100", "%75", "%50"]],
    ["fener", "El fenerleri", ["Açık", "Açık", "Kapalı"]],
    ["kanit", "Verilen kanıt", ["3", "2", "1", "0"]],
    ["hhiz", "Hayalet hızı", ["%75", "%100", "%125", "%150"]],
    ["dolasma", "Hayaletin dolaşması", ["Düşük", "Orta", "Yüksek"]],
    ["oda", "Favori oda değiştirme", ["Yok", "Düşük", "Orta", "Yüksek"]],
    ["etk", "Etkileşim miktarı", ["Yüksek", "Orta", "Düşük"]],
    ["olay", "Olay sıklığı", ["Yüksek", "Orta", "Düşük"]],
    ["grace", "Av başı hazırlık", ["5 sn", "4 sn", "3 sn", "2 sn", "1 sn", "0 sn"]],
    ["avsure", "Av süresi", ["Düşük", "Orta", "Yüksek"]],
    ["olum", "Ölüm avı uzatır", ["Kapalı", "Az", "Orta", "Çok"]],
    ["iz", "Parmak izi şansı", ["%100", "%75", "%50", "%25"]],
    ["hazirlik", "Hazırlık süresi", ["300 sn", "240 sn", "180 sn", "120 sn", "60 sn", "30 sn", "0 sn"]],
    ["hava", "Hava", ["Açık hava", "Gün doğumu", "Rüzgâr", "Hafif yağmur", "Sis", "Şiddetli yağmur", "Kar"]],
    ["sakla", "Saklanma yerleri", ["Çok", "Orta", "Az", "Yok"]],
    ["monitor", "Akıl monitörü", ["Açık", "Kapalı"]],
    ["aktivite", "Aktivite monitörü", ["Açık", "Kapalı"]],
    ["sigorta", "Sigorta başlangıçta", ["Açık", "Kapalı", "Bozuk"]],
    ["lanet", "Lanetli eşya sayısı", ["0", "1", "2", "3", "5", "7"]],
  ];
  const KURAL = [
    "Karavanda kimse beklemez; herkes içeride.", "Hayalet odasına aynı anda sadece 1 kişi girer.", "Avda dolaba saklanmak yasak; sadece kaçarak kurtul.",
    "Işık anahtarlarına dokunmak yasak.", "Kemik bulunmadan çıkış yok.", "3 opsiyonel görev bitmeden çıkış yok.", "Tahmin etmeden önce en az 3 fotoğraf çek.",
    "Telsiz yasak; sadece yakın konuşma.", "Ölen oyuncu karavandan ipucu veremez.", "Her avdan sonra 1 tütsü yakmak zorunlu.",
    "Hayalet Bulucu'yu kullanmak yasak; kanıtları ezberden bul.", "Bir ekipmanı yere bırakan onu geri alamaz.", "Kapıyı açık bırakan sıradaki avda yem olur: dolaba giremez.",
    "Ön kapıdan çıkmak sadece hazırlık süresi bitince serbest.", "Lanetli eşya bulunursa mutlaka bir kez kullanılır.",
  ];
  const AD1 = ["Sessiz", "Karanlık", "Kör", "Donmuş", "Lanetli", "Sisli", "Kanlı", "Yorgun", "Son", "Unutulmuş", "Fısıldayan", "Kayıp"];
  const AD2 = ["Gece", "Av", "Kontrat", "Nöbet", "Koşu", "Mum", "Dolap", "Vardiya", "Ayin", "Koridor", "Çığlık", "Misafir"];
  const SEVIYE = [["kolay", "Isınma", [0, 0.4], 14, 1], ["orta", "Gergin", [0.2, 0.65], 10, 2], ["zor", "Kâbus gibi", [0.45, 0.9], 7, 3], ["cilgin", "Delilik", [0.7, 1], 4, 4]];
  const EKIP = PH.ekipman.filter((e) => e.id !== "tripod");

  function rng(t) { return () => { t |= 0; t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
  const sec = (r, a) => a[Math.floor(r() * a.length)];
  const karistir = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let S = { tohum: 0, sv: 1, harita: "", ekipKisit: true, kuralVar: true, d: {}, ekip: [], tier: 1, kural: [], ad: "", hr: "" };

  function ayarUret(r, def, sv) {
    const [a, b] = SEVIYE[sv][2], n = def[2].length;
    const lo = Math.round(a * (n - 1)), hi = Math.round(b * (n - 1));
    return def[2][lo + Math.floor(r() * (hi - lo + 1))];
  }
  function uret(tohum) {
    const r = rng(tohum), sv = S.sv, seviye = SEVIYE[sv];
    S.tohum = tohum;
    S.ad = `${sec(r, AD1)} ${sec(r, AD2)}`;
    S.hr = S.harita || sec(r, PH.haritalar).id;
    S.d = {}; AYAR.forEach((def) => (S.d[def[0]] = ayarUret(r, def, sv)));
    S.tier = Math.max(1, Math.min(3, seviye[4] === 4 ? 1 : 1 + Math.floor(r() * (4 - seviye[4] + 1))));
    // Kanıt ekipmanlarından en az 2'si hep kalsın ki oyun oynanabilir olsun
    const kanitli = karistir(r, EKIP.filter((e) => e.kanit)), digerleri = karistir(r, EKIP.filter((e) => !e.kanit));
    const k = seviye[3];
    S.ekip = [...kanitli.slice(0, Math.max(2, Math.round(k * 0.45))), ...digerleri.slice(0, k - Math.max(2, Math.round(k * 0.45)))].map((e) => e.id);
    S.kural = karistir(r, KURAL).slice(0, sv + 1);
  }
  function yeniden(id) {
    const r = rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
    if (id === "harita") S.hr = sec(r, PH.haritalar.filter((m) => m.id !== S.hr)).id;
    else if (id === "ad") S.ad = `${sec(r, AD1)} ${sec(r, AD2)}`;
    else if (id === "kural") S.kural = karistir(r, KURAL).slice(0, S.sv + 1);
    else { const def = AYAR.find((x) => x[0] === id); if (def) { let v, n = 0; do { v = ayarUret(r, def, S.sv); } while (v === S.d[id] && ++n < 8); S.d[id] = v; } }
    ciz();
  }

  const harita = () => PH.haritalar.find((m) => m.id === S.hr);
  function metin() {
    const m = harita();
    const ekipAd = S.ekip.map((id) => EKIP.find((e) => e.id === id).ad);
    return `👻 Davolta Challenge: ${S.ad}\nHarita: ${m.ad}\n` + AYAR.map(([id, ad]) => `${ad}: ${S.d[id]}`).join("\n") +
      (S.ekipKisit ? `\nEkipman (Seviye ${S.tier}): ${ekipAd.join(", ")}` : "") + (S.kuralVar && S.kural.length ? `\nKurallar:\n- ${S.kural.join("\n- ")}` : "") + `\n${link()}`;
  }
  function link() {
    const o = { t: S.tohum, s: S.sv, a: S.ad, h: S.hr, d: S.d, e: S.ekipKisit ? S.ekip : 0, r: S.tier, k: S.kuralVar ? S.kural : 0 };
    return `${location.origin}/phasmophobia/challenge.html#ozel=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(o)))))}`;
  }
  function linktenOku() {
    const m = location.hash.match(/ozel=([^&]+)/); if (!m) return false;
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
      if (!PH.haritalar.some((x) => x.id === o.h)) return false;
      S.tohum = +o.t || 0; S.sv = Math.max(0, Math.min(3, +o.s || 0)); S.ad = String(o.a || "").slice(0, 40); S.hr = o.h; S.d = {};
      AYAR.forEach(([id, , vals]) => (S.d[id] = vals.includes(o.d && o.d[id]) ? o.d[id] : vals[0]));
      S.ekipKisit = Array.isArray(o.e); S.ekip = S.ekipKisit ? o.e.filter((id) => EKIP.some((x) => x.id === id)) : [];
      S.tier = Math.max(1, Math.min(3, +o.r || 1)); S.kuralVar = Array.isArray(o.k); S.kural = S.kuralVar ? o.k.filter((x) => KURAL.includes(x)) : [];
      return true;
    } catch (e) { return false; }
  }

  kap.innerHTML = `<div class="cho-ust">
    <div class="secim" role="group" aria-label="Zorluk" id="choSv">${SEVIYE.map(([id, ad], i) => `<button type="button" data-sv="${i}">${ad}</button>`).join("")}</div>
    <label class="cho-sec">Harita <select id="choHarita"><option value="">Rastgele</option>${PH.haritalar.map((m) => `<option value="${m.id}">${esc(m.ad)}</option>`).join("")}</select></label>
    <label class="cho-onay"><input type="checkbox" id="choEkip" checked> Ekipman kısıtı</label>
    <label class="cho-onay"><input type="checkbox" id="choKural" checked> Takım kuralları</label>
    <button type="button" class="dugme ana" id="choUret">🎲 Challenge oluştur</button>
  </div>
  <div id="choKart" class="cho-kart" aria-live="polite"></div>`;

  function ciz() {
    const m = harita();
    document.querySelectorAll("#choSv button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.sv === S.sv));
    const ekipAd = S.ekip.map((id) => EKIP.find((e) => e.id === id));
    const bolum = (baslik, ic) => `<div class="cho-bolum"><h4>${baslik}</h4>${ic}</div>`;
    document.getElementById("choKart").innerHTML = `
      <div class="cho-baslik"><div><span class="etiket mor">${esc(SEVIYE[S.sv][1])}</span><h3>${esc(S.ad)} <button type="button" class="ib" data-yeni="ad" title="Adı değiştir" aria-label="Adı değiştir">↻</button></h3></div>
        <div class="cho-harita"><img src="/phasmophobia/img/harita/${m.id}.webp" alt="" width="160" height="90"><span><b>${esc(m.ad)}</b><br><span class="not">${PH.haritaBoyut[m.boyut].ad} harita</span></span><button type="button" class="ib" data-yeni="harita" title="Haritayı değiştir" aria-label="Haritayı değiştir">↻</button></div></div>
      ${bolum("Özel zorluk ayarları <span class='not'>(lobide Özel zorluğu seç, bu değerleri gir)</span>", `<dl class="cho-ayar">${AYAR.map(([id, ad]) => `<div><dt>${ad}</dt><dd><b>${esc(S.d[id])}</b><button type="button" class="ib" data-yeni="${id}" title="Bu ayarı değiştir" aria-label="Değiştir: ${ad}">↻</button></dd></div>`).join("")}</dl>`)}
      ${S.ekipKisit ? bolum(`Getirebileceğin ekipman <span class='not'>(hepsi Seviye ${S.tier}; karavandan başka bir şey alma)</span>`, `<div class="cho-ekip">${ekipAd.map((e) => `<a class="etiket" href="/phasmophobia/ekipman.html#${e.id}">${esc(e.ad)}</a>`).join("")}</div>`) : ""}
      ${S.kuralVar && S.kural.length ? bolum(`Takım kuralları <button type="button" class="ib" data-yeni="kural" title="Kuralları değiştir" aria-label="Kuralları değiştir">↻</button>`, `<ol class="liste">${S.kural.map((k) => `<li>${esc(k)}</li>`).join("")}</ol>`) : ""}
      <div class="cho-alt"><button type="button" class="dugme" id="choKopyala">Metni kopyala</button><button type="button" class="dugme" id="choPaylas">Bağlantıyı paylaş</button><span class="not">Başarı: hayaleti doğru bil ve en az 1 kişi sağ çıksın.</span></div>`;
  }

  document.getElementById("choSv").addEventListener("click", (e) => { const b = e.target.closest("[data-sv]"); if (!b) return; S.sv = +b.dataset.sv; uret((Math.random() * 2 ** 31) >>> 0); ciz(); });
  document.getElementById("choHarita").addEventListener("change", (e) => { S.harita = e.target.value; if (S.harita) S.hr = S.harita; ciz(); });
  document.getElementById("choEkip").addEventListener("change", (e) => { S.ekipKisit = e.target.checked; ciz(); });
  document.getElementById("choKural").addEventListener("change", (e) => { S.kuralVar = e.target.checked; if (S.kuralVar && !S.kural.length) S.kural = karistir(rng(Date.now()), KURAL).slice(0, S.sv + 1); ciz(); });
  document.getElementById("choUret").addEventListener("click", () => { uret((Math.random() * 2 ** 31) >>> 0); ciz(); const k = document.getElementById("choKart"); k.classList.remove("yeni"); void k.offsetWidth; k.classList.add("yeni"); });
  kap.addEventListener("click", async (e) => {
    const y = e.target.closest("[data-yeni]"); if (y) { yeniden(y.dataset.yeni); return; }
    if (e.target.id === "choKopyala") { try { await navigator.clipboard.writeText(metin()); PH.tost("Challenge kopyalandı"); } catch (x) {} }
    if (e.target.id === "choPaylas") { const u = link(); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: `Davolta Challenge: ${S.ad}`, url: u }); else { await navigator.clipboard.writeText(u); PH.tost("Bağlantı kopyalandı"); } } catch (x) {} }
  });

  if (linktenOku()) {
    document.getElementById("choEkip").checked = S.ekipKisit; document.getElementById("choKural").checked = S.kuralVar;
    ciz(); setTimeout(() => document.getElementById("olustur").scrollIntoView({ behavior: PH.az ? "auto" : "smooth" }), 300);
  } else { uret((Math.random() * 2 ** 31) >>> 0); ciz(); }
})();

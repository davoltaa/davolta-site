// Yönetim paneli · 🔎 İzleyici ara: adı yaz, seç, profili yeni sekmede açılır.
// İsimler sitenin herkese açık veri dosyalarından toplanır (DOSYA listesi); sunucuya istek atılmaz.
// Kart yalnız /yonetim/ozet yöneticiyi onaylayıp panel çizilince eklenir; veri dosyaları da ancak o zaman yüklenir.
(function () {
  const G = () => window.DV_GIRIS, app = document.getElementById("app"); if (!app) return;
  const DOSYA = ["data.js", "mesajlar.js", "yildizlar.js", "rozetler.js", "aktif.js", "yilsonu.js"];
  const GECERLI = /^[A-Za-z0-9_]{2,25}$/;   // profil sayfasının kabul ettiği ad (js/profil-sayfa.js)
  const EN_COK = 30;
  // Kick adları ASCII: İ/ı → i, ş → s… (büyük/küçük harf korunur); küçültme yerel ayardan bağımsız
  const ascii = (s) => String(s ?? "").replace(/İ/g, "I").replace(/ı/g, "i").normalize("NFD").replace(/\p{M}/gu, "");
  const anahtar = (s) => ascii(s).toLowerCase();
  const temiz = (s) => ascii(s).trim().replace(/^@+/, "");
  const adres = (ad) => "profil.html?u=" + encodeURIComponent(ad);

  let isimler = null, eksik = [], sonuc = [], secili = 0;

  function topla() {
    const m = new Map();
    const ekle = (ad) => {
      ad = String(ad ?? "").trim(); if (!GECERLI.test(ad)) return;
      const k = anahtar(ad), eski = m.get(k);
      if (!eski || (eski === k && ad !== k)) m.set(k, ad);   // küçük harfli kayıt yerine asıl yazılışı tut
    };
    const dizi = (x) => (Array.isArray(x) ? x : []);
    const D = window.DAVOLTA || {}, S = window.SON_YAYIN || {}, R = window.DAVOLTA_ROZET || {}, Y = window.DAVOLTA_YIL || {};
    Object.values(D.periods || {}).forEach((p) => dizi(p && p.top).forEach((x) => ekle(x.name)));
    [D.loyal, D.gifters, D.gifters_month].forEach((l) => dizi(l).forEach((x) => ekle(x.name)));
    Object.keys((window.DAVOLTA_MSG || {}).users || {}).forEach(ekle);
    ["en_cok_yazanlar", "aboneler", "abonelik_hediye_edenler", "kicks", "yeni_takipciler"].forEach((k) => dizi(S[k]).forEach((x) => ekle(x && typeof x === "object" ? x.kullanici : x)));
    dizi((window.DAVOLTA_AKTIF || {}).yayinlar).forEach((y) => Object.keys(y.users || {}).forEach(ekle));
    Object.values(Y.u || {}).forEach((x) => ekle(x && x.ad));
    dizi(Y.az).forEach(ekle);
    Object.keys(R.stats || {}).forEach(ekle); Object.keys(R.users || {}).forEach(ekle);
    return [...m].map(([k, ad]) => ({ k, ad })).sort((a, b) => (a.k < b.k ? -1 : 1));
  }
  const yukle = (f) => new Promise((ok) => {
    const s = document.createElement("script"); s.src = f;
    s.onload = () => ok(); s.onerror = () => { eksik.push(f); ok(); };
    document.head.append(s);
  });

  const el = (etiket, ozellik = {}, ...cocuk) => { const e = document.createElement(etiket); for (const k in ozellik) e.setAttribute(k, ozellik[k]); e.append(...cocuk); return e; };
  const stil = el("style"); stil.textContent = `#ytArama input{width:100%;font-size:16px;padding:12px 14px;margin-top:14px}
#ytArama ul{list-style:none;margin-top:8px;max-height:340px;overflow-y:auto}#ytArama ul:empty{display:none}
#ytArama li a{display:block;padding:11px 14px;border-radius:10px;overflow-wrap:anywhere}
#ytArama li a:hover,#ytArama li[aria-selected=true] a{background:var(--bg3);box-shadow:inset 0 0 0 1px var(--accent)}
#ytArama li.yeni a{color:var(--accent2)}#ytArama .ok{margin-top:8px;min-height:20px}`;
  const giris = el("input", { type: "text", id: "ytAra", maxlength: "60", placeholder: "İzleyici adı yaz…", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "go", role: "combobox", "aria-label": "İzleyici adı", "aria-autocomplete": "list", "aria-controls": "ytAraL", "aria-expanded": "false" });
  const liste = el("ul", { id: "ytAraL", role: "listbox", "aria-label": "Eşleşen izleyiciler" });
  const durum = el("div", { class: "ok", role: "status" });
  const baslik = el("h2"), alt = el("div", { class: "sub" });
  baslik.textContent = "🔎 İzleyici ara"; alt.textContent = "Adı yaz, seç; profili yeni sekmede açılır.";
  const kart = el("section", { class: "card", id: "ytArama" }, stil, baslik, alt, giris, liste, durum);

  function sec(i) {
    secili = i;
    [...liste.children].forEach((li, j) => li.setAttribute("aria-selected", String(j === i)));
    const li = liste.children[i];
    if (li) { giris.setAttribute("aria-activedescendant", li.id); li.scrollIntoView({ block: "nearest" }); } else giris.removeAttribute("aria-activedescendant");
  }
  function ciz() {
    const ham = temiz(giris.value), k = ham.toLowerCase();
    sonuc = []; let toplam = 0, tam = false;
    if (k) {
      const uyan = (isimler || []).filter((x) => x.k.includes(k));
      tam = uyan.some((x) => x.k === k); toplam = uyan.length;
      uyan.sort((a, b) => (b.k === k) - (a.k === k) || b.k.startsWith(k) - a.k.startsWith(k));
      sonuc = uyan.slice(0, EN_COK).map((x) => ({ ad: x.ad, yazi: x.ad }));
      if (!tam && GECERLI.test(ham)) sonuc.push({ ad: ham, yazi: `“${ham}” profilini aç`, yeni: true });
    }
    liste.replaceChildren(...sonuc.map((s, i) => {
      const a = el("a", { href: adres(s.ad), target: "_blank", rel: "noopener", tabindex: "-1" }); a.textContent = s.yazi;
      const li = el("li", { role: "option", id: "ytAra" + i, "aria-selected": "false" }, a); if (s.yeni) li.className = "yeni";
      return li;
    }));
    giris.setAttribute("aria-expanded", String(sonuc.length > 0));
    sec(sonuc.length ? 0 : -1);
    const uyari = eksik.length ? ` · Yüklenemeyen veri: ${eksik.join(", ")}` : "";
    durum.classList.toggle("err", !!eksik.length);
    durum.textContent = (!isimler ? "İsimler yükleniyor…"
      : !k ? `${isimler.length.toLocaleString("tr-TR")} isim aranabiliyor.`
      : toplam > EN_COK ? `${toplam} eşleşme var, ilk ${EN_COK} gösteriliyor. Biraz daha yaz.`
      : toplam ? `${toplam} eşleşme.`
      : GECERLI.test(ham) ? "Listede yok. Yine de profili açabilirsin."
      : "Kick adı 2-25 karakterdir; harf, rakam ve alt çizgi içerir.") + uyari;
  }
  giris.addEventListener("input", ciz);
  giris.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    const n = sonuc.length;
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n) { e.preventDefault(); sec((secili + (e.key === "ArrowDown" ? 1 : n - 1)) % n); }
    else if (e.key === "Enter") { e.preventDefault(); const li = liste.children[secili]; if (li) li.firstChild.click(); }
    else if (e.key === "Escape" && giris.value) { e.preventDefault(); giris.value = ""; ciz(); }
  });

  let basladi = false;
  const yerlestir = () => {
    if (!G() || !G().me() || app.querySelector(".gate") || !app.querySelector("section.card")) return;
    if (!kart.isConnected) app.prepend(kart);
    if (basladi) return; basladi = true; ciz();
    Promise.all(DOSYA.map(yukle)).then(() => { isimler = topla(); ciz(); });
  };
  new MutationObserver(yerlestir).observe(app, { childList: true });
  yerlestir();
})();

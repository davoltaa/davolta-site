// Phasmo rehberi: dil sürümleri. _uret.mjs Türkçe sayfaları üretir, bu dosya onları
// 1) Türkçe olarak /phasmophobia/ altına, 2) çevirisi olan her dilde /<dil>/phasmophobia/ altına yazar.
// Her sayfa tüm dil sürümlerine hreflang ile bağlanır (x-default: İngilizce), dil seçici eklenir,
// istemci verisi ve betikleri de dile çevrilip dil klasörüne kopyalanır.
//
// Sözlük:  dil/_birimler.tsv  (üretilir: kimlik, tür, Türkçe metin; çevrilecek her şey)
//          dil/_kaliplar.txt  (elle: {a},{b} yer tutuculu Türkçe kalıplar; ör. "{a} ne zaman avlanır?")
//          dil/_js.txt        (elle: betik metinlerinin otomatik seçimine ek "+ metin" / hariç "- metin")
//          dil/<kod>.tsv      (çeviri: "kimlik<TAB>metin"; "=" Türkçesiyle aynı demek)
// Komutlar: node phasmophobia/_uret.mjs            → sayfaları yazar (eksik çevirisi olan dili atlar)
//           node phasmophobia/_uret.mjs --birimler → dil/_birimler.tsv'yi yeniler
//           node phasmophobia/_uret.mjs --eksik en → o dilde eksik birimleri listeler
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { cevirHtml, cevirici, kimlik, kalipDerle, atomlar } from "./_dil.mjs";
import { jsCevir, jsAdaylar } from "./_jsdil.mjs";

export const DILLER = [
  { kod: "tr", hl: "tr", ad: "Türkçe", og: "tr_TR", ondalik: "," },
  { kod: "en", hl: "en", ad: "English", og: "en_US", ondalik: ".", binlik: ",", yuzde: "", paraOnde: true },
  { kod: "es", hl: "es", ad: "Español", og: "es_ES", ondalik: ",", binlik: ".", yuzde: " ", paraOnde: true },
  { kod: "pt-br", hl: "pt-BR", ad: "Português (Brasil)", og: "pt_BR", ondalik: ",", binlik: ".", yuzde: "", paraOnde: true },
  { kod: "de", hl: "de", ad: "Deutsch", og: "de_DE", ondalik: ",", binlik: ".", yuzde: " ", paraOnde: false },
  { kod: "fr", hl: "fr", ad: "Français", og: "fr_FR", ondalik: ",", binlik: " ", yuzde: " ", paraOnde: false },
  { kod: "ru", hl: "ru", ad: "Русский", og: "ru_RU", ondalik: ",", binlik: " ", yuzde: " ", paraOnde: false },
  { kod: "pl", hl: "pl", ad: "Polski", og: "pl_PL", ondalik: ",", binlik: " ", yuzde: "", paraOnde: false },
  { kod: "ja", hl: "ja", ad: "日本語", og: "ja_JP", ondalik: ".", binlik: ",", yuzde: "", paraOnde: true },
  { kod: "ko", hl: "ko", ad: "한국어", og: "ko_KR", ondalik: ".", binlik: ",", yuzde: "", paraOnde: true },
  { kod: "zh-cn", hl: "zh-Hans", ad: "简体中文", og: "zh_CN", ondalik: ".", binlik: ",", yuzde: "", paraOnde: true },
];
// Türkçe sayfa adı → yabancı dillerdeki adres (İngilizce kısa ad, tüm dillerde aynı)
const SLUG = {
  index: "", "yeni-baslayanlar": "beginners", hayaletler: "ghosts", kanitlar: "evidence", ekipman: "equipment",
  "lanetli-esyalar": "cursed-possessions", haritalar: "maps", zorluk: "difficulty", mekanikler: "mechanics",
  challenge: "challenges", araclar: "tools", oyun: "ghost-of-the-day", videolar: "videos",
};
const CEVRILEN_JS = ["veri-hayalet", "veri-diger", "veri-quiz", "ph", "bulucu", "araclar", "oyun", "sayfalar", "challenge-olustur"];

export function yol(kod, ad, temiz = false) {
  if (kod === "tr") return ad === "index" ? "/phasmophobia/" : `/phasmophobia/${ad}${temiz ? "" : ".html"}`;
  const s = ad.startsWith("hayalet/") ? "ghost/" + ad.slice(8) : SLUG[ad];
  if (s === undefined) throw new Error("adres yok: " + ad);
  return s === "" ? `/${kod}/phasmophobia/` : `/${kod}/phasmophobia/${s}${temiz ? "" : ".html"}`;
}

/* Metindeki /phasmophobia/... sayfa adreslerini o dilin adresine çevirir (görseller, css, betikler dokunulmaz). */
export function urlCevir(s, kod) {
  if (kod === "tr") return s;
  // Betiklerde kimliği ${…} ile eklenen hayalet bağlantıları da o dilin ghost/ adresine gider
  s = s.split("/phasmophobia/hayalet/${").join("/" + kod + "/phasmophobia/ghost/${");
  return s.replace(/(https:\/\/davoltamedia\.com)?\/phasmophobia\/(?:hayalet\/([a-z0-9-]+)|([a-z-]+))?(\.html)?(?=[#"'`?)\s<]|$)/g, (m, site, id, slug, html) => {
    let ad;
    if (id) ad = "hayalet/" + id; else if (slug === undefined) ad = "index"; else if (slug in SLUG) ad = slug; else return m;
    return (site || "") + yol(kod, ad, !html);
  });
}

// dil/<kod>.tsv ya da dil/<kod>/*.tsv (parça parça yazılmış çeviri)
const tsvOku = (f) => {
  const m = {};
  const klasor = f.replace(/\.tsv$/, "");
  const dosyalar = fs.existsSync(f) ? [f] : fs.existsSync(klasor) ? fs.readdirSync(klasor).filter((x) => x.endsWith(".tsv")).sort().map((x) => path.join(klasor, x)) : [];
  if (!dosyalar.length) return null;
  for (const satir of dosyalar.map((x) => fs.readFileSync(x, "utf8")).join("\n").split(/\r?\n/)) {
    if (!satir.trim() || satir.startsWith("#")) continue;
    const i = satir.indexOf("\t"); if (i < 0) continue;
    m[satir.slice(0, i).trim()] = satir.slice(i + 1);
  }
  return m;
};
const kac = (v) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const kacAc = (v) => v.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const KORU = new Set(["id", "renk", "ikon", "kanit", "zorunlu", "ekstra", "hiz", "tur", "boyut", "video", "img", "url"]);
const ceviriLazim = (v) => (/\p{L}/u.test(v) && !/^[a-z0-9_-]+$/.test(v)) || /%\d|\d[.,]\d/.test(v);

/* Veri nesnesini gezip çevrilecek metinleri bulur / çevirir. */
function veriGez(o, fn, anahtar = "") {
  if (typeof o === "string") return ceviriLazim(o) ? fn(o) : o;
  if (Array.isArray(o)) return o.map((x) => veriGez(x, fn, anahtar));
  if (o && typeof o === "object") {
    const y = {};
    for (const [k, v] of Object.entries(o)) y[k] = KORU.has(k) && (v === null || typeof v !== "object") ? v : veriGez(v, fn, k);
    return y;
  }
  return o;
}

function kaliplariOku(KOK) {
  const f = path.join(KOK, "dil", "_kaliplar.txt");
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8").split(/\r?\n/).filter((s) => s.trim() && !s.startsWith("#")) : [];
}
/* İstemci betiklerindeki çevrilecek metin parçaları: dosya → Set */
function jsParcalari(KOK) {
  const f = path.join(KOK, "dil", "_js.txt");
  const ekle = new Set(), atla = new Set();
  if (fs.existsSync(f)) for (const sat of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    if (sat.startsWith("+ ")) ekle.add(sat.slice(2)); else if (sat.startsWith("- ")) atla.add(sat.slice(2));
  }
  const m = new Map();
  for (const ad of CEVRILEN_JS.filter((x) => !x.startsWith("veri-"))) m.set(ad, new Set(jsAdaylar(fs.readFileSync(path.join(KOK, ad + ".js"), "utf8"), ekle, atla)));
  return m;
}

/* Bir dil için çeviri fonksiyonu kurar. */
function ceviriKur(KOK, d) {
  const soz = tsvOku(path.join(KOK, "dil", d.kod + ".tsv"));
  if (!soz) return null;
  const sozluk = new Proxy({}, {
    has: (_, s) => kimlik(s) in soz,
    get: (_, s) => { const v = soz[kimlik(s)]; return v === "=" ? s : v; },
  });
  const kaliplar = kaliplariOku(KOK).map((k) => [k, soz[kimlik(k)]]).filter(([, v]) => v != null).map(([k, v]) => [k, v === "=" ? k.replace(/\{[#*]([a-z])\}/g, "{$1}") : v]);
  // Harfsiz parçalar (sayılar) dilin ondalık işaretine çevrilir
  // Türkçe kaynakta "." binlik, "," ondalık, yüzde işareti önde (%50)
  const sayi = (s) => s.replace(/(\d)\.(\d{3})(?!\d)/g, "$1\u0001$2").replace(/(\d),(\d)/g, "$1" + d.ondalik + "$2")
    .split("\u0001").join(d.binlik).replace(/%(\d+(?:[.,]\d+)?)/g, "$1" + d.yuzde + "%")
    .replace(/(\d(?:[\d.,\u00a0\u202f]*\d)?)\$/g, (m, n) => (d.paraOnde ? "$" + n : n + "\u00a0$"));
  return { soz, f: cevirici(sozluk, kaliplar, sayi), sayi };
}

/* SSS yapısal verisini sayfadaki (çevrilmiş) SSS bölümünden yeniden kurar: görünen metinle birebir aynı olur. */
function sssKur(h) {
  const duz = (x) => kacAc(x.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
  const sorular = [...h.matchAll(/<details class="ak"><summary>([\s\S]*?)<\/summary><div>([\s\S]*?)<\/div><\/details>/g)]
    .map((m) => ({ "@type": "Question", name: duz(m[1]), acceptedAnswer: { "@type": "Answer", text: duz(m[2]) } }));
  return h.replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"FAQPage"[\s\S]*?<\/script>/,
    () => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: sorular }).replace(/</g, "\\u003c")}</script>`);
}

export async function hepsiniYaz({ KOK, SITE, SURUM, SAYFALAR, PH, ctx }) {
  const arg = process.argv.slice(2);
  const kaliplar = kaliplariOku(KOK);
  const derli = kalipDerle(kaliplar.map((k) => [k, k]));

  /* ---------- Birim listesi ---------- */
  if (arg[0] === "--birimler") {
    const say = new Map(); const tur = new Map();
    const ekle = (s, t) => {
      s = s.replace(/\s+/g, " ").trim(); if (!s || !/\p{L}/u.test(s.replace(/&[a-z]+;/g, ""))) return;
      // kalıba uyuyorsa kendisi değil, yakaladıkları çevrilir
      for (const a of atomlar(s, derli)) { say.set(a, (say.get(a) || 0) + 1); if (!tur.has(a)) tur.set(a, t); }
    };
    for (const html of SAYFALAR.values()) cevirHtml(html, () => null, { add: (s) => ekle(s, "s") });
    for (const k of Object.keys(PH)) if (typeof PH[k] !== "function") veriGez(PH[k], (v) => { ekle(kac(v), "v"); return v; });
    for (const set of jsParcalari(KOK).values()) for (const p of set) ekle(p, "j");
    const satirlar = ["# kimlik\ttür(k=kalıp s=sayfa v=veri j=betik)\tsayfa sayısı\tTürkçe"];
    for (const k of kaliplar) satirlar.push(`${kimlik(k)}\tk\t-\t${k}`);
    const kimlikler = new Map();
    for (const [s, n] of say) {
      const id = kimlik(s);
      if (kimlikler.has(id) && kimlikler.get(id) !== s) throw new Error("kimlik çakışması: " + s);
      kimlikler.set(id, s); satirlar.push(`${id}\t${tur.get(s)}\t${n}\t${s}`);
    }
    fs.mkdirSync(path.join(KOK, "dil"), { recursive: true });
    fs.writeFileSync(path.join(KOK, "dil", "_birimler.tsv"), satirlar.join("\n") + "\n");
    console.log("birimler:", say.size, "+", kaliplar.length, "kalıp →", "dil/_birimler.tsv");
    return;
  }

  /* ---------- Hangi diller hazır? ---------- */
  const hazir = [DILLER[0]]; const durum = [];
  const ceviriler = {};
  const yarim = arg.includes("--yarim");
  for (const d of DILLER.slice(1)) {
    const c = ceviriKur(KOK, d); if (!c) continue;
    const eksik = new Set();
    const sayfalar = new Map();
    for (const [ad, html] of SAYFALAR) sayfalar.set(ad, cevirHtml(html, c.f, eksik));
    for (const k of Object.keys(PH)) if (typeof PH[k] !== "function") veriGez(PH[k], (v) => { if (c.f(kac(v)) == null) eksik.add(kac(v)); return v; });
    for (const set of jsParcalari(KOK).values()) for (const p of set) if (c.f(p.replace(/\s+/g, " ").trim()) == null) eksik.add(p);
    if (arg[0] === "--eksik" && arg[1] === d.kod) { console.log([...eksik].map((s) => kimlik(s) + "\t" + s).join("\n")); }
    durum.push(`${d.kod}: ${eksik.size ? eksik.size + " eksik" : "tam"}`);
    if (eksik.size && !yarim) continue;
    hazir.push(d); ceviriler[d.kod] = { c, sayfalar };
  }
  const xDef = hazir.find((d) => d.kod === "en") || DILLER[0];

  const sonIsle = (html, d, ad) => {
    let h = urlCevir(html, d.kod);
    h = h.replace(/<html lang="tr"><!--SAYFA:[^>]*-->/, `<html lang="${d.hl}">`);
    h = h.replace('<meta property="og:locale" content="tr_TR">', `<meta property="og:locale" content="${d.og}">`);
    h = h.replace("<!--HREFLANG-->", hazir.map((x) => `<link rel="alternate" hreflang="${x.hl}" href="${SITE}${yol(x.kod, ad, true)}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${SITE}${yol(xDef.kod, ad, true)}">`);
    if (d.kod !== "tr") h = sssKur(h);
    h = h.replace("<!--DILSEC-->", hazir.length < 2 ? "" : `<details class="ph-dil"><summary aria-label="Language / Dil">${PH.ikon("orb")}<span>${d.kod === "zh-cn" ? "中文" : d.kod.toUpperCase()}</span></summary><div class="ph-dil-liste">${hazir.map((x) => `<a href="${yol(x.kod, ad)}" hreflang="${x.hl}" lang="${x.hl}"${x.kod === d.kod ? ' aria-current="true"' : ""}>${x.ad}</a>`).join("")}</div></details>`);
    if (d.kod !== "tr") h = h.replace(new RegExp(`src="/phasmophobia/(${CEVRILEN_JS.join("|")})\\.js\\?v=`, "g"), `src="/${d.kod}/phasmophobia/$1.js?v=`);
    return h;
  };
  const dosya = (d, ad) => (d.kod === "tr" ? path.join(KOK, ad + ".html") : path.join(KOK, "..", d.kod, "phasmophobia", (ad === "index" ? "index" : yol(d.kod, ad, true).replace(`/${d.kod}/phasmophobia/`, "")) + ".html"));
  const yazDosya = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

  for (const d of hazir) {
    const sayfalar = d.kod === "tr" ? SAYFALAR : ceviriler[d.kod].sayfalar;
    for (const [ad, html] of sayfalar) yazDosya(dosya(d, ad), sonIsle(html, d, ad));
    if (d.kod === "tr") continue;
    // İstemci verisi ve betikleri
    const { c } = ceviriler[d.kod];
    const vf = (v) => { const r = c.f(kac(v)); return r == null ? v : kacAc(r.replace(/<\/?\d+\/?>/g, "")); };
    for (const f of ["veri-hayalet", "veri-diger", "veri-quiz"]) {
      const kaynak = fs.readFileSync(path.join(KOK, f + ".js"), "utf8");
      const b = {}; vm.createContext(b);
      if (f !== "veri-hayalet") vm.runInContext(fs.readFileSync(path.join(KOK, "veri-hayalet.js"), "utf8"), b);
      const once = new Set(Object.keys(b.PH || {}));
      vm.runInContext(kaynak, b);
      const T = {};
      for (const k of Object.keys(b.PH)) if (!once.has(k) && typeof b.PH[k] !== "function") T[k] = veriGez(b.PH[k], vf);
      let ek = `for(var k in T)PH[k]=T[k];`;
      if (f === "veri-hayalet") {
        const los1 = c.f("görünce en fazla {a} m/s".replace("{a}", "§")) || "";
        ek += `var sayi=function(x){return String(x).replace(".",${JSON.stringify(d.ondalik)})};` +
          `PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};` +
          `PH.msLos=function(h){return h.ms.los?${JSON.stringify(kacAc(los1))}.replace("§",sayi(h.ms.los)):${JSON.stringify(kacAc(c.f("görünce hızlanmaz") || ""))}};`;
      }
      yazDosya(path.join(KOK, "..", d.kod, "phasmophobia", f + ".js"), kaynak + `\n;(function(g){var PH=g.PH;var T=${JSON.stringify(T).replace(/</g, "\\u003c")};${ek}})(typeof window!=="undefined"?window:globalThis);\n`);
    }
    const parcalar = jsParcalari(KOK);
    for (const f of CEVRILEN_JS.filter((x) => !x.startsWith("veri-"))) {
      const set = parcalar.get(f);
      let s = jsCevir(fs.readFileSync(path.join(KOK, f + ".js"), "utf8"), (p) => {
        if (!/\p{L}/u.test(p)) return /%\d|\d,\d/.test(p) ? c.sayi(p) : null; // "%50", "1,5" gibi sayılar
        if (!set.has(p)) return null;
        const r = c.f(p.replace(/\s+/g, " ").trim());
        return r == null ? null : r.replace(/<\/?\d+\/?>/g, "");
      });
      s = urlCevir(s, d.kod);
      try { new vm.Script(s); } catch (e) { throw new Error(`${d.kod}/${f}.js çeviriden sonra bozuldu: ${e.message}`); }
      yazDosya(path.join(KOK, "..", d.kod, "phasmophobia", f + ".js"), s);
    }
  }

  /* ---------- Site haritası (tüm diller, hreflang'li) ---------- */
  const adlar = [...SAYFALAR.keys()];
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
  for (const ad of adlar) for (const d of hazir) {
    xml.push(`  <url><loc>${SITE}${yol(d.kod, ad, true)}</loc>${hazir.map((x) => `<xhtml:link rel="alternate" hreflang="${x.hl}" href="${SITE}${yol(x.kod, ad, true)}"/>`).join("")}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${yol(xDef.kod, ad, true)}"/><changefreq>weekly</changefreq><priority>${ad === "index" ? "0.8" : "0.6"}</priority></url>`);
  }
  xml.push("</urlset>");
  fs.writeFileSync(path.join(KOK, "sitemap.xml"), xml.join("\n") + "\n");
  console.log("ok", SAYFALAR.size, "sayfa ×", hazir.length, "dil (" + hazir.map((d) => d.kod).join(", ") + ")", durum.length ? "· " + durum.join(" · ") : "");
}

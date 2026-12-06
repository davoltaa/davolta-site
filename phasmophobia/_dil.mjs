// Phasmo rehberi çok dil katmanı: Türkçe üretilmiş HTML'deki metin birimlerini çıkarır ve sözlükle çevirir.
// Birim: blok öğe içindeki satır içi metin parçası. İçindeki etiketler <1>…</1>, <2/> gibi yer tutuculara çevrilir,
// böylece çeviri bağlantıları ve kalın yazıları kaybetmeden kelime sırasını değiştirebilir.
// Sözlük dosyası (dil/<kod>.tsv): her satır "kimlik<TAB>çeviri". Kimlik, Türkçe birimin kısa özeti (dil/_birimler.tsv).

const BLOK = new Set("html head body header footer main nav section article aside div p ul ol li table thead tbody tfoot tr td th h1 h2 h3 h4 h5 h6 dl dt dd details summary figure figcaption form fieldset legend label select option button canvas title meta link input textarea blockquote pre hr iframe video audio source noscript template".split(" "));
const BOS = new Set("br img wbr input meta link hr source".split(" ")); // kapanışı olmayan
const OZNITELIK = ["title", "alt", "placeholder", "aria-label", "data-ipucu"];

export function kimlik(s) {
  // FNV-1a 32 bit → base36, 6 hane
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36).padStart(7, "0").slice(-7);
}

const harfVar = (s) => /\p{L}/u.test(s.replace(/&[a-z]+;|&#\d+;/gi, ""));
const TOKEN = /<!--[\s\S]*?-->|<![^>]*>|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<svg\b[\s\S]*?<\/svg>|<\/?[a-zA-Z][^>]*>|[^<]+|</g;
const etiketAdi = (t) => (t.match(/^<\/?([a-zA-Z0-9]+)/) || [])[1]?.toLowerCase();

/* Bir dizi satır içi tokendan anahtar üretir. */
function anahtarYap(tokenlar) {
  const etiketler = []; const yigin = []; let s = "";
  for (const t of tokenlar) {
    if (t[0] !== "<") { s += t; continue; }
    const ad = etiketAdi(t);
    if (t.startsWith("<svg") || BOS.has(ad)) { etiketler.push(t); s += `<${etiketler.length}/>`; continue; }
    if (t[1] === "/") {
      const n = yigin.pop(); if (n === undefined) return null;
      etiketler[n - 1] = [etiketler[n - 1], t]; s += `</${n}>`; continue;
    }
    etiketler.push(t); yigin.push(etiketler.length); s += `<${etiketler.length}>`;
  }
  if (yigin.length) return null;
  return { anahtar: s.replace(/\s+/g, " ").trim(), etiketler };
}

/* Çeviri metnindeki yer tutucuları asıl etiketlerle değiştirir. */
function geriKoy(ceviri, etiketler, hata) {
  const kullanildi = new Set();
  const out = ceviri.replace(/<(\/?)(\d+)(\/?)>/g, (m, kapa, n, bos) => {
    const e = etiketler[+n - 1];
    if (e === undefined) { hata(`fazla yer tutucu ${m}`); return ""; }
    kullanildi.add(m);
    if (bos) return typeof e === "string" ? e : e[0];
    return Array.isArray(e) ? (kapa ? e[1] : e[0]) : e;
  });
  const beklenen = etiketler.flatMap((e, i) => (Array.isArray(e) ? [`<${i + 1}>`, `</${i + 1}>`] : [`<${i + 1}/>`]));
  for (const b of beklenen) if (!kullanildi.has(b)) hata(`eksik yer tutucu ${b}`);
  return out;
}

/* Satır içi bir parçayı çevirir; çevrilemiyorsa aynen bırakır ve eksik listesine yazar. */
function parcaCevir(tokenlar, cevirFn, eksik) {
  const ham = tokenlar.join("");
  const duzMetin = tokenlar.filter((t) => t[0] !== "<").join("");
  if (!harfVar(duzMetin)) { // harfsiz: sadece sayı biçimi (%50, 1,7, 3.000$) dile uyarlanır
    if (!/%\d|\d,\d|\d\.\d{3}|\d\$/.test(duzMetin)) return ham;
    return tokenlar.map((t) => (t[0] === "<" ? t : t.replace(/\S(?:[\s\S]*\S)?/, (x) => cevirFn(x) ?? x))).join("");
  }
  const a = anahtarYap(tokenlar);
  if (!a) { // dengesiz etiket: metinleri tek tek çevir
    return tokenlar.map((t) => (t[0] === "<" ? t : parcaCevir([t], cevirFn, eksik))).join("");
  }
  // Üst düzeyde hiç harf yoksa (metnin hepsi etiketlerin içindeyse) her etiketin içini ayrı birim yap:
  // menüler, kartlar, "etiket: değer" kutuları böylece tek tek çevrilir.
  if (!harfVar(a.anahtar.replace(/<(\d+)>[\s\S]*?<\/\1>/g, "").replace(/<\d+\/>/g, ""))) {
    let out = ""; let derin = 0; let ic = [];
    for (const t of tokenlar) {
      const ad = t[0] === "<" ? etiketAdi(t) : null;
      const bosEtiket = t[0] === "<" && (t.startsWith("<svg") || BOS.has(ad));
      if (derin === 0) {
        if (t[0] !== "<" || bosEtiket) { out += t; continue; }
        out += t; derin = 1; ic = []; continue;
      }
      if (t[0] === "<" && !bosEtiket) {
        if (t[1] === "/") { derin--; if (derin === 0) { out += parcaCevir(ic, cevirFn, eksik) + t; continue; } }
        else derin++;
      }
      ic.push(t);
    }
    return out;
  }
  const bas = ham.match(/^\s*/)[0], son = ham.match(/\s*$/)[0];
  const c = cevirFn(a.anahtar);
  if (c == null) { eksik?.add(a.anahtar); return ham; }
  return bas + geriKoy(c, a.etiketler, (h) => eksik?.add("!" + h + " :: " + a.anahtar)) + son;
}

function oznitelikCevir(tag, cevirFn, eksik) {
  let t = tag;
  for (const o of OZNITELIK) {
    t = t.replace(new RegExp(`(\\s${o}=")([^"]*)(")`), (m, a, v, b) => {
      if (!harfVar(v)) return m;
      const c = cevirFn(v.replace(/\s+/g, " ").trim());
      if (c == null) { eksik?.add(v.replace(/\s+/g, " ").trim()); return m; }
      return a + c.replace(/"/g, "&quot;") + b;
    });
  }
  // <meta name="description" content="…">, og:title, twitter:description …
  if (/^<meta\b/.test(t) && /(name|property)="(description|og:title|og:description|og:image:alt|twitter:title|twitter:description)"/.test(t)) {
    t = t.replace(/(\scontent=")([^"]*)(")/, (m, a, v, b) => {
      const c = cevirFn(v);
      if (c == null) { eksik?.add(v); return m; }
      return a + c.replace(/"/g, "&quot;") + b;
    });
  }
  return t;
}

const LD_ALANLAR = new Set(["name", "text", "headline", "description", "alternativeHeadline", "applicationCategory"]);
function ldCevir(json, cevirFn, eksik) {
  const gez = (o) => {
    if (Array.isArray(o)) return o.map(gez);
    if (o && typeof o === "object") {
      const y = {};
      for (const [k, v] of Object.entries(o)) {
        if (typeof v === "string" && LD_ALANLAR.has(k) && harfVar(v)) {
          // LD metni düz yazıdır ama HTML'den gelen birimle aynı anahtarı kullanmak için kaçışla ara
          const kac = v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
          let c = cevirFn(kac.replace(/\s+/g, " ").trim());
          if (c == null) { eksik?.add(kac.replace(/\s+/g, " ").trim()); y[k] = v; continue; }
          y[k] = c.replace(/<\/?\d+\/?>/g, "").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
        } else y[k] = gez(v);
      }
      return y;
    }
    return o;
  };
  return JSON.stringify(gez(json)).replace(/</g, "\\u003c");
}

/* HTML'yi çevirir. cevirFn(anahtar) → çeviri ya da null. eksik: Set (çevrilemeyenler). */
export function cevirHtml(html, cevirFn, eksik) {
  const tok = html.match(TOKEN) || [];
  let out = ""; let run = [];
  const bosalt = () => { if (run.length) { out += parcaCevir(run, cevirFn, eksik); run = []; } };
  for (const t of tok) {
    if (t[0] !== "<") { run.push(t); continue; }
    if (t.startsWith("<!") || t.startsWith("<style")) { bosalt(); out += t; continue; }
    if (t.startsWith("<script")) {
      bosalt();
      const m = t.match(/^(<script type="application\/ld\+json">)([\s\S]*)(<\/script>)$/);
      const j = m && JSON.parse(m[2]);
      // SSS verisi çevrilmez: dil işleminde sayfadaki (çevrilmiş) SSS'den yeniden kurulur
      out += m && j["@type"] !== "FAQPage" ? m[1] + ldCevir(j, cevirFn, eksik) + m[3] : t;
      continue;
    }
    if (t.startsWith("<svg")) { run.push(t); continue; }
    const ad = etiketAdi(t);
    if (BLOK.has(ad)) { bosalt(); out += oznitelikCevir(t, cevirFn, eksik); continue; }
    run.push(oznitelikCevir(t, cevirFn, eksik));
  }
  bosalt();
  return out;
}

/* Kalıplar: {a} her şey, {#a} sadece sayı (dilin ondalığına çevrilir), {*a} virgüllü liste (her öğe ayrı çevrilir).
   Hedef metinde yer tutucular {a} diye yazılır. */
const KACIS = (p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function kalipDerle(kaliplar) {
  return kaliplar.map(([tr, hedef]) => {
    const adlar = []; let re = "^";
    for (const p of tr.split(/(\{[#*]?[a-z]\})/)) {
      const m = p.match(/^\{([#*]?)([a-z])\}$/);
      if (m) { adlar.push({ ad: m[2], tur: m[1] }); re += m[1] === "#" ? "([^\\p{L}]+?)" : "(.+?)"; } else re += KACIS(p);
    }
    return { tr, re: new RegExp(re + "$", "su"), adlar, hedef, uzun: tr.replace(/\{[#*]?[a-z]\}/g, "").length };
  }).sort((a, b) => b.uzun - a.uzun);
}
// Metnin hepsi yer tutucuların içindeyse (ör. "<1>Banshee</1>, <2>Goryo</2>") içler ayrı çevrilir
const IC = /<(\d+)>([\s\S]*?)<\/\1>/g;
const icParca = (s) => /<\d+>/.test(s) && !harfVar(s.replace(IC, "").replace(/<\d+\/>/g, ""));

/* Bir birimi sözlükte aranacak en küçük parçalara böler (birim listesi çıkarırken). */
export function atomlar(s, derli, out = []) {
  s = s.trim(); if (!harfVar(s)) return out;
  if (icParca(s)) { for (const m of s.matchAll(IC)) atomlar(m[2], derli, out); return out; }
  for (const k of derli) {
    const m = s.match(k.re); if (!m) continue;
    k.adlar.forEach((a, i) => { const v = m[i + 1].trim(); if (a.tur === "*") v.split(", ").forEach((x) => atomlar(x, derli, out)); else if (a.tur !== "#") atomlar(v, derli, out); });
    return out;
  }
  out.push(s); return out;
}

/* Çeviri fonksiyonu: önce sözlük, sonra iç parça kuralı, sonra kalıplar. sayiFn harfsiz metni (sayıları) yerelleştirir. */
export function cevirici(sozluk, kaliplar, sayiFn = (x) => x) {
  const derli = kalipDerle(kaliplar);
  const f = (s, derin = 0) => {
    s = s.trim();
    if (s in sozluk) return sozluk[s];
    if (!harfVar(s)) return sayiFn(s);
    if (derin > 30) return null;
    if (icParca(s)) {
      let tamam = true;
      const r = s.replace(IC, (m, n, ic) => { const v = f(ic, derin + 1); if (v == null) tamam = false; return `<${n}>${v}</${n}>`; });
      return tamam ? r : null;
    }
    for (const k of derli) {
      const m = s.match(k.re); if (!m) continue;
      let tamam = true; let c = k.hedef;
      k.adlar.forEach((a, i) => {
        const v0 = m[i + 1].trim(); let v;
        if (a.tur === "#") v = sayiFn(v0);
        else if (a.tur === "*") { const p = v0.split(", ").map((x) => f(x, derin + 1)); v = p.includes(null) ? null : p.join(", "); }
        else v = f(v0, derin + 1);
        if (v == null) tamam = false; else c = c.split(`{${a.ad}}`).join(v);
      });
      if (tamam) return c;
    }
    return null;
  };
  return f;
}

/* Birim listesi: Türkçe HTML'den çevrilmesi gereken tüm anahtarlar (sırayla, tekrarsız). */
export function birimler(html) {
  const s = new Set(); cevirHtml(html, () => null, s); return [...s];
}

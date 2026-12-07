// Ouija: İngilizce sayfayı (en/ouija.html) Türkçe ouija.html'den üretir. Metinler js/ouija-metin.js'teki "en" tablosundan gelir.
// Kullanım (repo kökünde):  node _ouija-dil.mjs      → en/ouija.html yazılır. ouija.html değişince tekrar çalıştır.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import vm from "node:vm";

const kum = { window: {} };
vm.runInNewContext(readFileSync("js/ouija-metin.js", "utf8"), kum);
const T = kum.window.OUIJA_METIN.en;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
let s = readFileSync("ouija.html", "utf8");
const degis = (a, b) => { if (!s.includes(a)) throw new Error("Bulunamadı: " + a); s = s.split(a).join(b); };

// Dil, başlık, açıklamalar
degis('<html lang="tr">', '<html lang="en">');
degis("<title>Ouija: Hayalet Avı · Davolta</title>", "<title>Ouija: Ghost Hunt · Davolta</title>");
const ACIKLAMA = "One of the 30 Phasmophobia ghosts is in the house. No evidence: ask the Ouija board, listen to the footsteps, pour salt, light incense. Find the ghost in 10 questions. A horror game by Davolta.";
s = s.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${ACIKLAMA}">`);
s = s.replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="Phasmophobia with no evidence: ask the Ouija board, listen to the footsteps, find the ghost in 10 questions.">');
s = s.replace(/<meta name="twitter:description" content="[^"]*">/, '<meta name="twitter:description" content="Phasmophobia with no evidence: find the ghost in 10 questions.">');
s = s.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="Ouija: Ghost Hunt · Davolta">');
s = s.replace(/<meta name="twitter:title" content="[^"]*">/, '<meta name="twitter:title" content="Ouija: Ghost Hunt · Davolta">');
s = s.replace(/<meta property="og:image:alt" content="[^"]*">/, '<meta property="og:image:alt" content="An Ouija board on a table in candlelight.">');
degis('<meta property="og:locale" content="tr_TR">', '<meta property="og:locale" content="en_US">');
degis('<link rel="canonical" href="https://davoltamedia.com/ouija">', '<link rel="canonical" href="https://davoltamedia.com/en/ouija">');
degis('<meta property="og:url" content="https://davoltamedia.com/ouija">', '<meta property="og:url" content="https://davoltamedia.com/en/ouija">');
degis("https://davoltamedia.com/og/ouija.jpg", "https://davoltamedia.com/og/ouija-en.jpg");

// Yollar: sayfa /en/ altında; ortak dosyalar bir üstte, rehber verisi /en/phasmophobia/ altında (İngilizce)
for (const y of ["css/ouija.css", "js/kufur.js", "js/ouija-dil.js", "js/ouija-metin.js", "js/ouija-ses.js", "js/ouija.js", "favicon.png"]) degis(`"${y}`, `"../${y}`);
degis('href="index.html"', 'href="/en/"');
degis('href="/phasmophobia/"', 'href="/en/phasmophobia/"');
degis('<a href="/ouija?lang=tr" hreflang="tr" lang="tr" aria-current="page">', '<a href="/ouija?lang=tr" hreflang="tr" lang="tr">');
degis('<a href="/en/ouija?lang=en" hreflang="en" lang="en">', '<a href="/en/ouija?lang=en" hreflang="en" lang="en" aria-current="page">');

// Durağan metinler (JS de doldurur; bu sadece ilk açılışta Türkçe görünmesin diye)
s = s.replace(/(<(\w+)\b[^>]*\sdata-m="(\w+)"[^>]*>)([^<]*)(<\/\2>)/g, (_, ac, tag, k, ic, kapa) => (T[k] != null ? ac + esc(T[k]) + kapa : _));
s = s.replace(/(<(\w+)\b[^>]*\sdata-mh="(\w+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (_, ac, tag, k, ic, kapa) => (T[k] != null ? ac + T[k] + kapa : _));
s = s.replace(/<[a-z]+\b[^>]*\sdata-m[tap]="\w+"[^>]*>/g, (etiket) => etiket
  .replace(/title="[^"]*"([^>]*data-mt="(\w+)")/, (m, ara, k) => `title="${esc(T[k])}"${ara}`)
  .replace(/(data-mt="(\w+)"[^>]*)title="[^"]*"/, (m, ara, k) => `${ara}title="${esc(T[k])}"`)
  .replace(/aria-label="[^"]*"([^>]*data-ma="(\w+)")/, (m, ara, k) => `aria-label="${esc(T[k])}"${ara}`)
  .replace(/(data-ma="(\w+)"[^>]*)aria-label="[^"]*"/, (m, ara, k) => `${ara}aria-label="${esc(T[k])}"`)
  .replace(/placeholder="[^"]*"([^>]*data-mp="(\w+)")/, (m, ara, k) => `placeholder="${esc(T[k])}"${ara}`));
degis('<h2 id="sonucBaslik">Sonuç</h2>', '<h2 id="sonucBaslik">Result</h2>');
// Sabit kalan birkaç Türkçe nitelik
s = s.replace('aria-label="Tahtaya soru yaz"', `aria-label="${esc(T.girdiAria)}"`);

const kalan = s.match(/[çğışöüÇĞİŞÖÜ]/g);
if (kalan) {
  const satir = s.split("\n").filter((l) => /[çğışöüÇĞİŞÖÜ]/.test(l) && !/Türkçe/.test(l));
  if (satir.length) console.warn("Uyarı: Türkçe harf kalan satırlar:\n" + satir.join("\n"));
}
mkdirSync("en", { recursive: true });
writeFileSync("en/ouija.html", s);
console.log("en/ouija.html yazıldı");

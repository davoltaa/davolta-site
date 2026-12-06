// Çeviri dosyasını denetler: node phasmophobia/_cevirikontrol.mjs en
// Bilinmeyen kimlik, tekrar, yer tutucu uyuşmazlığı (<1>…</1>, <2/>, {a}) ve tehlikeli karakter (<, ham &) arar.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KOK = path.dirname(fileURLToPath(import.meta.url));
const kod = process.argv[2];
if (!kod) { console.error("kullanım: node _cevirikontrol.mjs <kod>"); process.exit(2); }
const tr = new Map();
for (const s of fs.readFileSync(path.join(KOK, "dil", "_birimler.tsv"), "utf8").split(/\r?\n/)) {
  if (!s || s.startsWith("#")) continue;
  const p = s.split("\t"); tr.set(p[0], { tur: p[1], metin: p.slice(3).join("\t") });
}
const tek = path.join(KOK, "dil", kod + ".tsv"), kl = path.join(KOK, "dil", kod);
const dosyalar = fs.existsSync(tek) ? [tek] : fs.readdirSync(kl).filter((x) => x.endsWith(".tsv")).sort().map((x) => path.join(kl, x));
const yerler = (s, kalip) => {
  const a = [...s.matchAll(/<\/?\d+\/?>/g)].map((m) => m[0]);
  if (kalip) a.push(...[...s.matchAll(/\{[#*]?([a-z])\}/g)].map((m) => "{" + m[1] + "}"));
  return a.sort().join(" ");
};
let hata = 0, n = 0; const gor = new Set();
for (const f of dosyalar) {
  fs.readFileSync(f, "utf8").split(/\r?\n/).forEach((s, i) => {
    if (!s.trim() || s.startsWith("#")) return;
    const yer = `${path.basename(f)}:${i + 1}`;
    const t = s.indexOf("\t"); if (t < 0) { console.log(yer, "sekme yok"); hata++; return; }
    const id = s.slice(0, t), v = s.slice(t + 1); n++;
    const b = tr.get(id);
    if (!b) { console.log(yer, "bilinmeyen kimlik", id); hata++; return; }
    if (gor.has(id)) { console.log(yer, "tekrar", id); hata++; } gor.add(id);
    if (v === "=") return;
    if (!v.trim()) { console.log(yer, "boş", id); hata++; return; }
    if (yerler(b.metin, b.tur === "k") !== yerler(v, b.tur === "k")) { console.log(yer, "yer tutucu farklı:", b.metin, "→", v); hata++; }
    if (/<(?!\/?\d+\/?>)/.test(v)) { console.log(yer, "ham <", v); hata++; }
    if (/&(?![a-z]+;|#\d+;)/i.test(v)) { console.log(yer, "ham &", v); hata++; }
    if (b.tur === "j" && /[<>&]/.test(v)) { console.log(yer, "betik metninde <>&", v); hata++; }
  });
}
const eksik = [...tr.keys()].filter((k) => !gor.has(k));
console.log(`${kod}: ${n} satır, ${hata} hata, ${eksik.length} eksik (toplam ${tr.size})`);
process.exit(hata ? 1 : 0);

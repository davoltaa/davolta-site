// karakter.js'teki izin listesini (SECENEK, renk alanları, varsayılan) Worker için JSON'a çevirir.
// Çalıştır: node giris/karakter_kural_uret.mjs  → giris/karakter_kural.js
import fs from "fs"; import vm from "vm";
const src = fs.readFileSync(new URL("../yayin-odasi/karakter.js", import.meta.url), "utf8");
const ctx = { window: {}, document: { createElement: () => ({ getContext: () => ({}) }) } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const Y = ctx.window.YOKarakter;
const renk = (src.match(/const RENK_ALANI = (\[[^\]]*\])/) || [])[1];
const kural = {
  secenek: Object.fromEntries(Object.entries(Y.SECENEK).map(([k, l]) => [k, l.map((s) => s[0])])),
  kilitli: Object.fromEntries(Object.entries(Y.SECENEK).map(([k, l]) => [k, l.filter((s) => s[2]).map((s) => s[0])])),
  renk: JSON.parse(renk.replace(/'/g, '"')),
  varsayilan: Y.VARSAYILAN,
  // Ödül parçaları (satılmaz): "alan:id" → kime verilir metni
  odul: Object.fromEntries(Object.entries(Y.SECENEK).flatMap(([k, l]) => l.filter((s) => s[3]).map((s) => [k + ":" + s[0], s[3]]))),
  // Takımlar: sadece içindeki kilitli parçalar (dükkânda komple satılır)
  setler: Object.fromEntries(Object.entries(Y.SET).map(([ad, p]) => [ad, Object.entries(p).filter(([alan, id]) => typeof id === "string" && !id.startsWith("#") && (Y.SECENEK[alan] || []).some((x) => x[0] === id && x[2])).map(([alan, id]) => alan + ":" + id)])),
};
fs.writeFileSync(new URL("./karakter_kural.js", import.meta.url),
  "// OTOMATİK ÜRETİLDİ (karakter_kural_uret.mjs) — elle değiştirme. Kaynak: yayin-odasi/karakter.js\nexport const KURAL = " + JSON.stringify(kural, null, 1) + ";\n");
console.log("alanlar:", Object.keys(kural.secenek).join(","), "| renk:", kural.renk.length);

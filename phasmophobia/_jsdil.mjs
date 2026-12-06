// İstemci betiklerindeki metinleri çevirir: sadece string ve şablon literal'lerinin içindeki
// düz metin parçalarına (HTML etiketleri ve ${…} dışında kalan) dokunur. Kod, yorum ve regex'ler olduğu gibi kalır.

const REGEX_ONCESI = /[(,=:[!&|?{};+\-*%<>~^]$|(?:^|[^\w$])(?:return|typeof|case|in|of|delete|void|throw|new)$/;

/* Bir literalin statik metnini parçalara böler ve her düz metin parçasına fn uygular.
   Etiketlerdeki title/aria-label/alt/placeholder değerleri de çevrilir (değer, literalin sonunda yarım kalabilir). */
const OZ = /((?:title|aria-label|alt|placeholder|data-ipucu)=\\?")([^"\\<>$]*?)(?=\\?"|$)/g;
function metinIsle(statik, fn, kacir) {
  const tek = (p) => {
    const m = p.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m[2] || (!/\p{L}/u.test(m[2]) && !/^[%\d][\d%.,\s–/-]*$/.test(m[2]))) return p; // harfsiz: sadece sayı/yüzde
    const r = fn(m[2]);
    return r == null ? p : m[1] + kacir(r) + m[3];
  };
  statik = statik.replace(OZ, (_, a, v) => a + tek(v));
  return statik.split(/(<[^>]*>|<[a-zA-Z][^>]*$|^[^<]*>|\\n)/).map((p, i) => (i % 2 === 1 ? p : tek(p))).join("");
}

export function jsCevir(src, fn) {
  let out = "", i = 0;
  const n = src.length;
  const kod = (bitis) => { // bitis: "}" şablon içi ifade için
    let derin = 0;
    while (i < n) {
      const c = src[i];
      if (bitis && c === "}" && derin === 0) return;
      if (c === "{") derin++;
      if (c === "}") derin--;
      if (c === "/" && src[i + 1] === "/") { const j = src.indexOf("\n", i); const e = j < 0 ? n : j; out += src.slice(i, e); i = e; continue; }
      if (c === "/" && src[i + 1] === "*") { const j = src.indexOf("*/", i + 2); const e = j < 0 ? n : j + 2; out += src.slice(i, e); i = e; continue; }
      if (c === "/" && REGEX_ONCESI.test(out.replace(/\s+$/, ""))) { // regex literal
        let j = i + 1, sinif = false;
        while (j < n) { const d = src[j]; if (d === "\\") { j += 2; continue; } if (d === "[") sinif = true; else if (d === "]") sinif = false; else if (d === "/" && !sinif) break; else if (d === "\n") break; j++; }
        j++; while (/[a-z]/.test(src[j] || "")) j++;
        out += src.slice(i, j); i = j; continue;
      }
      if (c === '"' || c === "'") {
        let j = i + 1; while (j < n && src[j] !== c) { if (src[j] === "\\") j++; j++; }
        const ic = src.slice(i + 1, j);
        out += c + metinIsle(ic, fn, (r) => r.replace(/\\/g, "\\\\").split(c).join("\\" + c)) + c; i = j + 1; continue;
      }
      if (c === "`") { out += "`"; i++; sablon(); continue; }
      out += c; i++;
    }
  };
  const sablon = () => {
    let statik = "";
    const bosalt = () => { out += metinIsle(statik, fn, (r) => r.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")); statik = ""; };
    while (i < n) {
      const c = src[i];
      if (c === "\\") { statik += src.slice(i, i + 2); i += 2; continue; }
      if (c === "`") { bosalt(); out += "`"; i++; return; }
      if (c === "$" && src[i + 1] === "{") { bosalt(); out += "${"; i += 2; kod(true); out += "}"; i++; continue; }
      statik += c; i++;
    }
    bosalt();
  };
  kod(false);
  return out;
}

/* Çevrilebilir parçalar. ekle/atla: dil/_js.txt'teki elle seçimler ("+ metin" / "- metin"). */
export function jsAdaylar(src, ekle = new Set(), atla = new Set()) {
  const s = new Set();
  jsCevir(src, (q) => {
    if (atla.has(q)) return null;
    if (ekle.has(q)) { s.add(q); return null; }
    if (!/[çğıöşüÇĞİÖŞÜ]/.test(q) && !/[a-zA-Z]{2,} [a-zA-Z]{2,}/.test(q) && !/^[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,}/.test(q)) return null;
    if (/^[#.[][\w-]/.test(q) || /^(https?:|\/)/.test(q) || /[:;]\s*[\w-]+\s*[;(]|var\(--/.test(q) || /="|class=|style=/.test(q)) return null;
    s.add(q); return null;
  });
  return [...s];
}

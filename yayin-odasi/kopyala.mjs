// Yayın Odası parçalarını kaynak klasörden siteye kopyalar ve siteye uyarlar.
// Kaynak: D:\AI-Tools\yayin-odasi (piksel-karakterler oturumu geliştiriyor). Kaynağa dokunmaz.
// Çalıştır (repo kökünden): node yayin-odasi/kopyala.mjs
//
// Üretilenler:
//   yayin-odasi/karakter.js, sahne.js, tema.css, sprites/*   (olduğu gibi)
//   yayin-odasi/olusturucu.css / olusturucu.js               (olusturucu.html'in <style> ve <script>'i; sıkı CSP için ayrı dosya)
//   karakter.html                                             (site başlığı + editör gövdesi + kayıt betiği)
import fs from "fs";
import path from "path";

const KAYNAK = "D:/AI-Tools/yayin-odasi";
const HEDEF = path.resolve("yayin-odasi");
// Koruma: sitedeki kopya kaynaktan daha yeni ve farklıysa (başka bir oturum doğrudan sitede düzenlemiş) üzerine yazma; önce kaynağa al.
// Bilerek ezmek için: KOPYALA_ZORLA=1 node yayin-odasi/kopyala.mjs
const ezilecek = [];
const kopya = (a, b = a) => {
  const ka = path.join(KAYNAK, a), hd = path.join(HEDEF, b);
  if (fs.existsSync(hd) && !process.env.KOPYALA_ZORLA && fs.statSync(hd).mtimeMs > fs.statSync(ka).mtimeMs + 1000 && !fs.readFileSync(hd).equals(fs.readFileSync(ka))) { ezilecek.push(b); return; }
  fs.mkdirSync(path.dirname(hd), { recursive: true }); fs.copyFileSync(ka, hd);
};
process.on("exit", () => { if (ezilecek.length) { console.error("UYARI: sitede daha yeni, kopyalanmadı (önce kaynağa al): " + ezilecek.join(", ")); process.exitCode = 1; } });

for (const f of ["karakter.js", "sahne.js", "dunya.js", "dunya_v2.js", "dunya_v3.js", "kamp_ses.js", "ganimet.js", "tema.css", "sprites/meta.js", "sprites/meta.json", "sprites/karakterler.png", "sprites/efektler.png"]) kopya(f);

const html = fs.readFileSync(path.join(KAYNAK, "olusturucu.html"), "utf8").replace(/\r\n/g, "\n");
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const govde = html.match(/<body>\n([\s\S]*?)\n<script /)[1];
let js = html.match(/<script>\n([\s\S]*?)<\/script>/)[1];

const yama = (s, a, b, ad) => { if (!s.includes(a)) throw new Error("yama bulunamadı (" + ad + "): " + a.slice(0, 60)); return s.replace(a, b); };
// Kaydet: giriş yapılmışsa Kick hesabına (Worker), değilse tarayıcıya
js = js.replace(/document\.getElementById\('bKaydet'\)\.onclick = [^\n]*\n/, "document.getElementById('bKaydet').onclick = () => (window.YO_KAYDET ? window.YO_KAYDET(g, bildir) : (localStorage.setItem(ANAHTAR, JSON.stringify(g)), bildir('Kaydedildi ✓ (şimdilik bu tarayıcıda)')));\n");
js = yama(js, "efekt.src = 'sprites/efektler.png'", "efekt.src = 'yayin-odasi/sprites/efektler.png'", "efekt yolu");
js += "\n// --- Site kancası (yayin-odasi/kayit.js): sunucudaki karakteri editöre koy / editördekini al\nwindow.YO_EDITOR = { al: () => g, koy: (x) => { g = YK.dogrula(x); yenile(); }, bildir };\n";

const baslik = "/* OTOMATİK KOPYA (yayin-odasi/kopyala.mjs) — kaynak: D:/AI-Tools/yayin-odasi/olusturucu.html. Elle değiştirme, kaynağı değiştirip yeniden kopyala. */\n";
fs.writeFileSync(path.join(HEDEF, "olusturucu.css"), baslik + css);
fs.writeFileSync(path.join(HEDEF, "olusturucu.js"), baslik + js);

// Gövde: "Sahnede gör" ana sayfadaki Yayın Odası'na gider; başlık site başlığıyla değişir
let g = govde.replace(/<header class="ust-bar">[\s\S]*?<\/header>\n?/, "");
const sayfa = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Karakter Atölyesi · Davolta</title>
<meta name="description" content="Kick hesabınla bağlan, kendi piksel karakterini oluştur; Davolta'nın Yayın Odası'nda ve sıralamada seni temsil etsin.">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://davolta-giris.davolta.workers.dev; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="favicon.png">
<meta name="theme-color" content="#0a0d1a">
<link rel="stylesheet" href="yayin-odasi/tema.css">
<link rel="stylesheet" href="yayin-odasi/olusturucu.css">
<link rel="stylesheet" href="giris.css">
<link rel="stylesheet" href="yayin-odasi/site.css">
</head>
<body>
<header class="ka-top">
  <a href="index.html" class="ka-logo">DAV<span>O</span>LTA</a>
  <div class="ka-baslik"><b>KARAKTER ATÖLYESİ</b><span>// davolta kampı</span></div>
  <nav class="ka-nav"><a class="btn" href="index.html#yayin-odasi">Sahnede gör →</a>
    <button type="button" class="kg-btn" id="kgBtn"><span class="kg-k">K</span><span class="kg-tx">Kick ile giriş</span></button></nav>
  <div class="kg-pan" id="kgPan" hidden></div>
</header>
<div class="ka-bant" id="kaBant" hidden></div>
${g}
<script src="giris.js"></script>
<script src="yayin-odasi/sprites/meta.js"></script>
<script src="yayin-odasi/karakter.js"></script>
<script src="yayin-odasi/olusturucu.js"></script>
<script src="yayin-odasi/kayit.js"></script>
<script src="yayin-odasi/dukkan.js"></script>
<script src="karakter-kart.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.resolve("karakter.html"), sayfa);
console.log("kopyalandı: karakter.js, sahne.js, tema.css, sprites; üretildi: olusturucu.css/js, karakter.html");

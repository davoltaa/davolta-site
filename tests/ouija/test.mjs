// Headless, sesi kapalı Chrome'u CDP ile sürer; Ouija Avı'nı test eder. Ekrana pencere açmaz.
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
// Kullanım: önce  node tests/ouija/sunucu.mjs . 8092  sonra  node tests/ouija/test.mjs [sayfa|tutarlilik|akis|mobil|denge|og|hepsi]
// Çıktılar (ekran görüntüleri, sonuç json) OUIJA_TEST_DIR klasörüne yazılır; repoya yazılmaz.
const DIR = (process.env.OUIJA_TEST_DIR || tmpdir() + "/ouija-test").replace(/\\/g, "/");
const URL = process.env.OUIJA_URL || "http://localhost:8092/ouija.html";
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = +(process.env.OUIJA_PORT || 9337), K = 20;
const MOD = process.argv[2] || "hepsi";
mkdirSync(DIR + "/ekran", { recursive: true });
const tarayici = spawn(CHROME, [
  "--headless=new", "--mute-audio", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${DIR}/chrome-profil`, "--window-size=1366,900", "about:blank",
], { stdio: "ignore" });
const uyu = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const bekleyen = new Map(), hatalar = [];
async function baglan() {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find((x) => x.type === "page"); if (p) return p.webSocketDebuggerUrl; } catch {} await uyu(200); }
  throw new Error("Chrome açılmadı");
}
const gonder = (method, params = {}) => new Promise((res, rej) => { const i = ++id; bekleyen.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
async function js(expr) {
  const r = await gonder("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error("JS: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
}
async function ekran(ad) { const r = await gonder("Page.captureScreenshot", { format: "png" }); writeFileSync(`${DIR}/ekran/${ad}.png`, Buffer.from(r.data, "base64")); }
async function yukle(gorunum, adres = URL) {
  if (gorunum === "mobil") await gonder("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
  else await gonder("Emulation.setDeviceMetricsOverride", { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await gonder("Page.navigate", { url: adres }); await uyu(1500);
  await js(`new Promise(r => { const t = () => document.readyState === "complete" && window.__ouijaAvi ? r(1) : setTimeout(t, 50); t(); })`);
}
const HIZLI = `(() => { const K = ${K}; const pn = performance.now.bind(performance); performance.now = () => pn() * K;
  const st = setTimeout, si = setInterval, raf = requestAnimationFrame;
  window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / K, ...a); window.setInterval = (f, ms, ...a) => si(f, (ms || 0) / K, ...a);
  window.requestAnimationFrame = (cb) => raf((t) => cb(t * K)); })();`;
async function basla(mod, zorluk) {
  await js(`document.querySelector('[data-zorluk="${zorluk}"]').click(); document.querySelector('[data-mod="${mod}"]').click(); 1`);
  await js(`new Promise(r => { const t = () => !__ouijaAvi.durum().mesgul && document.querySelector('#hud') && !document.querySelector('#hud').hidden ? r(1) : setTimeout(t, 30); t(); })`);
}
const sonuc = { hata: [], bilgi: [] };
const not = (s) => { console.log(s); sonuc.bilgi.push(s); };
const hata = (s) => { console.log("HATA: " + s); sonuc.hata.push(s); };

try {
  ws = new WebSocket(await baglan());
  await new Promise((r) => ws.addEventListener("open", r));
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && bekleyen.has(m.id)) { const b = bekleyen.get(m.id); bekleyen.delete(m.id); m.error ? b.rej(new Error(m.error.message)) : b.res(m.result); }
    if (m.method === "Runtime.exceptionThrown") hatalar.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") hatalar.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") hatalar.push(m.params.entry.text + " " + (m.params.entry.url || ""));
  });
  await gonder("Runtime.enable"); await gonder("Log.enable"); await gonder("Page.enable");

  // 1) Sayfa, metinler, tahta (normal hız)
  if (MOD === "hepsi" || MOD === "sayfa") {
    await yukle("masa");
    const s = await js(`(() => {
      const bos = [...document.querySelectorAll("[data-m]")].filter(e => !e.textContent.trim()).map(e => e.dataset.m);
      const ph = document.querySelector("#soruGir").placeholder;
      const harf = [...document.querySelectorAll("#tahta .th.harf")]; const olc = document.querySelector("#tahta").getBoundingClientRect().width / 1000;
      const kutu = harf.map(e => { const r = e.getBoundingClientRect(); return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, w: e.getBBox().width * olc }; });
      let cakisma = 0, enDar = 99; for (let i = 1; i < kutu.length; i++) { if (i === 16) continue; const a = kutu[i-1], b = kutu[i]; const ara = Math.hypot(a.x - b.x, a.y - b.y) - (a.w + b.w) / 2; enDar = Math.min(enDar, ara / olc); if (ara < 0) { cakisma++; window.__cak = (window.__cak || "") + harf[i-1].textContent + harf[i].textContent + "(" + (ara/olc).toFixed(0) + ") "; } }
      document.querySelector("#giris").hidden = true;
      return { bos, ph, harfSay: harf.length, harfler: harf.map(e => e.textContent).join(""), cakisma, enDar, cak: window.__cak, hayalet: window.PH.hayaletler.length, baslik: document.title };
    })()`);
    not(`Sayfa: ${s.baslik} · ${s.hayalet} hayalet rehberden · tahtada ${s.harfSay} harf (${s.harfler}) · çakışan harf ${s.cakisma} · en dar harf arası ${s.enDar.toFixed(1)} birim ${s.cak || ""}`);
    if (s.bos.length) hata("Boş metin: " + s.bos.join(","));
    if (!/[QWX]/.test(s.harfler) || !s.harfler.includes("W")) hata("Q/W/X tahtada yok");
    if (s.cakisma) hata("Tahta harfleri çakışıyor: " + s.cakisma);
    if (s.hayalet !== 30) hata("Rehber verisi 30 değil");
    await ekran("1-giris");
  }

  // 2) Her hayalet kendi cevaplarıyla elenmiyor mu? (Kolay: otomatik eleme açık). Zaman K kat hızlı.
  if (MOD === "hepsi" || MOD === "tutarlilik") {
    await gonder("Page.addScriptToEvaluateOnNewDocument", { source: HIZLI });
    const ids = (await (async () => { await yukle("masa"); return js(`__ouijaAvi.HY.map(h => h.id)`); })());
    const TIPLER = ["hiz", "gor", "yakin", "isim", "yas", "nerede", "esik", "dinle", "gorun", "tutsu", "tuz", "isik", "mum", "sigorta", "radyo", "esya", "kapi", "foto", "konus", "kos", "dolap", "bekle", "kamera"];
    let toplam = 0, kotu = 0;
    for (const g of ids) {
      for (let tekrar = 0; tekrar < 2; tekrar++) {
        await yukle("masa"); await basla("rastgele", "kolay");
        await js(`__ouijaAvi.kur("${g}"); 1`);
        const sira = [...TIPLER].sort(() => Math.random() - 0.5).slice(0, 12);
        for (const t of sira) {
          const d = await js(`__ouijaAvi.durum().bitti || __ouijaAvi.durum().kalanSoru <= 0`); if (d) break;
          await js(`__ouijaAvi.sor("${t}").then(() => 1)`); toplam++;
          if (g !== "mimic" && (await js(`__ouijaAvi.elendi("${g}")`))) { kotu++; hata(`${g} kendi cevabıyla elendi (soru: ${t}, sıra: ${sira.join(",")})`); break; }
        }
        const kalan = await js(`__ouijaAvi.HY.filter(h => !__ouijaAvi.elendi(h.id)).map(h => h.id).join(",")`);
        if (tekrar === 0) not(`${g}: 12 soruda kalan aday → ${kalan}`);
      }
    }
    not(`Tutarlılık: ${toplam} soru soruldu, gerçek hayalet ${kotu} kez yanlışlıkla elendi`);
  }

  // 3) Davranış işaretleri ve tahmin akışı (Normal)
  if (MOD === "hepsi" || MOD === "akis") {
    await gonder("Page.addScriptToEvaluateOnNewDocument", { source: HIZLI });
    await yukle("masa"); await basla("gunun", "normal");
    await js(`document.querySelector("#defterBtn").click(); 1`);
    const d = await js(`(() => { const b = () => document.querySelector('#davranisList [data-d="feryat"]'); b().click();
      const acik = [...document.querySelectorAll("#adayIzgara button")].filter(x => !x.classList.contains("ele")).map(x => x.dataset.h);
      b().click(); const acik2 = [...document.querySelectorAll("#adayIzgara button")].filter(x => !x.classList.contains("ele")).length;
      b().click(); const sayi = document.querySelectorAll("#davranisList button").length; return { acik, acik2, sayi }; })()`);
    not(`Davranış: ${d.sayi} düğme · "feryat ✓" sonrası kalan: ${d.acik.join(",")} · "✗" sonrası kalan: ${d.acik2}`);
    if (d.acik.join(",") !== "banshee,mimic" && d.acik.sort().join(",") !== "banshee,mimic") hata("Feryat işareti yanlış süzdü: " + d.acik);
    if (d.acik2 !== 29) hata("Feryat ✗ sonrası 29 aday bekleniyordu: " + d.acik2);
    for (const t of ["hiz", "isim", "tutsu", "dinle"]) await js(`__ouijaAvi.sor("${t}").then(() => 1)`);
    await ekran("2-oyun-defter");
    const gercek = await js(`__ouijaAvi.durum().H.id`);
    const yanlis = await js(`__ouijaAvi.HY.find(h => h.id !== "${gercek}").id`);
    await js(`document.querySelector("#tahminBtn").click(); 1`); await uyu(200);
    await js(`document.querySelector('#tahminIzgara [data-t="${yanlis}"]').click(); 1`); await uyu(300);
    const alt = await js(`document.querySelector("#tahminAlt").textContent`);
    await ekran("3-tahmin");
    await js(`document.querySelector('#tahminIzgara [data-t="${gercek}"]').click(); 1`); await uyu(1500);
    const s = await js(`({ g: !document.querySelector("#sonuc").hidden, b: document.querySelector("#sonucBaslik").textContent, a: document.querySelector("#sonucAlt").textContent, p: document.querySelector("#puanKutu").innerText.slice(0, 300) })`);
    not(`Tahmin: yanlış (${yanlis}) → "${alt}" · doğru (${gercek}) → ${s.b} | ${s.a} | ${s.p.replace(/\n+/g, " / ")}`);
    if (!s.g || !/Buldun/.test(s.b)) hata("Sonuç ekranı açılmadı");
    await ekran("4-sonuc");
  }

  // 6) Yeni özellikler: Mimic kamerası, avda saklanma, ritim ölçer, referans ses, yayın modu numaraları, koleksiyon
  if (MOD === "hepsi" || MOD === "yeni") {
    await gonder("Page.addScriptToEvaluateOnNewDocument", { source: HIZLI });
    // a) Kolay + Mimic: kamera küre gösterir, Mimic aday kalır, diğer 29 elenir
    await yukle("masa"); await basla("rastgele", "kolay"); await js(`__ouijaAvi.kur("mimic"); 1`);
    await js(`__ouijaAvi.sor("kamera").then(() => 1)`);
    const m1 = await js(`({ kalan: __ouijaAvi.HY.filter(h => !__ouijaAvi.elendi(h.id)).map(h => h.id), son: [...document.querySelectorAll("#defterListe li")].pop().innerText })`);
    not(`Kamera (Mimic): kalan ${m1.kalan.join(",")} · defter "${m1.son.replace(/\n/g, " ")}"`);
    if (m1.kalan.join(",") !== "mimic") hata("Mimic kamerasından sonra sadece mimic kalmalıydı");
    // b) Kolay + başka hayalet: kamera boş, Mimic elenir, gerçek hayalet kalır
    await yukle("masa"); await basla("rastgele", "kolay"); await js(`__ouijaAvi.kur("spirit"); 1`);
    await js(`__ouijaAvi.sor("kamera").then(() => 1)`);
    const m2 = await js(`({ mimic: __ouijaAvi.elendi("mimic"), spirit: __ouijaAvi.elendi("spirit"), n: __ouijaAvi.HY.filter(h => !__ouijaAvi.elendi(h.id)).length })`);
    not(`Kamera (Spirit): Mimic elendi=${m2.mimic} · Spirit elendi=${m2.spirit} · kalan ${m2.n}`);
    if (!m2.mimic || m2.spirit || m2.n !== 29) hata("Kamera boşken Mimic elenmeli, diğer 29 kalmalı");
    // c) Avda saklanma: Kâbus'ta yakalanma ölüm getirir; seçimler ve olasılıklar
    const p = await js(`(() => { const y = __ouijaAvi.yakalanma; return { deoDolap: y("deogen", "dolap", [0.4]), aswDolap: y("aswang", "dolap", [2.5]), deoKac: y("deogen", "kac", [0.4]), revKac: y("revenant", "kac", [3]), korKac: y("kormos", "kac", [1.7]), yok: y("spirit", "yok", [2.3]) }; })()`);
    not(`Yakalanma olasılıkları: Deogen dolap ${p.deoDolap} · Aswang dolap ${p.aswDolap} · Deogen kaç ${p.deoKac} · Revenant kaç ${p.revKac} · Kormos kaç ${p.korKac} · donup kalma ${p.yok}`);
    if (!(p.deoDolap > 0.8 && p.aswDolap === 0 && p.deoKac < 0.2 && p.revKac > 0.6 && p.korKac > 0.6)) hata("Saklanma kuralları rehberle uyumsuz");
    let olumGordu = false, kurtulus = 0, deneme = 0;
    for (let i = 0; i < 6 && !olumGordu; i++) {
      await yukle("masa"); await basla("rastgele", "kabus"); await js(`__ouijaAvi.kur("revenant"); 1`);
      const r = await js(`(async () => { const A = __ouijaAvi; const t = setInterval(() => { if (!document.querySelector("#saklan").hidden) { A.saklanSec("kac"); clearInterval(t); } }, 5);
        await A.av("akil"); clearInterval(t); const k = A.kalan(); return { olu: k.olu, soru: k.soru, perde: !document.querySelector("#tahminPerde").hidden, son: [...document.querySelectorAll("#defterListe li")].pop().innerText }; })()`);
      deneme++; if (r.olu) { olumGordu = true; not(`Kâbus ölüm: soru ${r.soru} · defter "${r.son.replace(/\n/g, " ")}"`); if (r.soru !== 0) hata("Ölünce soru hakkı 0 olmalı"); } else kurtulus++;
    }
    if (!olumGordu) hata(`Revenant'tan kaçarken ${deneme} denemede hiç ölüm olmadı (beklenen ~%78)`);
    // ölünce soru sorulamaz, tahmin zorunlu açılır
    if (olumGordu) { await js(`__ouijaAvi.sor("tuz").then(() => 1)`); const z = await js(`({ perde: !document.querySelector("#tahminPerde").hidden, vazgec: document.querySelector("#tahminVazgec").hidden })`); not(`Ölümden sonra soru → tahmin perdesi açık=${z.perde}, vazgeç gizli=${z.vazgec}`); if (!z.perde || !z.vazgec) hata("Ölümden sonra zorunlu tahmin açılmadı"); }
    // d) Ritim ölçer: 1,7 m/s ritminde dokunuş → ≈1,7
    await yukle("masa"); await basla("rastgele", "normal");
    const rt = await js(`(async () => { const A = __ouijaAvi; const p = A.refCal(1.7); const b = 60000 / ((60 * 1.7) / (1 - 0.075 * 1.7));
      await new Promise(r => setTimeout(r, 400)); for (let i = 0; i < 6; i++) { A.ritimVur(); await new Promise(r => setTimeout(r, b)); }
      const t = A.ritimTahmin(); return { v: t && t.v, gorunur: !document.querySelector("#ritimBtn").hidden, yazi: document.querySelector("#ritimBtn").textContent }; })()`);
    not(`Ritim ölçer (referans 1,7 m/s): tahmin ${rt.v && rt.v.toFixed(2)} m/s · düğme "${rt.yazi}"`);
    if (!rt.v || Math.abs(rt.v - 1.7) > 0.15) hata("Ritim ölçer 1,7'yi bulamadı");
    // e) Yayın modu: "7" yazınca 7. soru sorulur, düğmelerde numara var
    await js(`localStorage.setItem("ouija_avi_yayin", "1"); 1`);
    await yukle("masa"); await basla("rastgele", "normal");
    const y = await js(`(async () => { const A = __ouijaAvi; const no = document.querySelectorAll("#sorList .no, #yapList .no").length; const once = A.kalan().soru;
      document.querySelector("#soruGir").value = "7"; document.querySelector("#sorBtn").click(); await new Promise(r => { const t = () => A.durum().mesgul ? setTimeout(t, 20) : r(); setTimeout(t, 50); });
      return { no, harcanan: once - A.kalan().soru, beklenen: A.SORULAR[A.SIRA[6]].ad, son: [...document.querySelectorAll("#defterListe li")].pop().innerText, yayin: document.querySelector("#oda").classList.contains("yayin") }; })()`);
    not(`Yayın modu: ${y.no} numaralı düğme · "7" → "${y.son.split("\n")[0]}" (beklenen ${y.beklenen}) · hak ${y.harcanan}`);
    if (!y.yayin || y.no !== 23 || !y.son.includes(y.beklenen)) hata("Yayın modu numarası çalışmadı");
    await js(`localStorage.removeItem("ouija_avi_yayin"); 1`);
    await ekran("8-yayin-modu");
    // f) Koleksiyon: doğru tahmin sonrası artar
    const k0 = await js(`__ouijaAvi.koleksiyonSay()`);
    const gercek = await js(`__ouijaAvi.durum().H.id`);
    await js(`__ouijaAvi.tahminAc(false); document.querySelector('#tahminIzgara [data-t="${gercek}"]').click(); 1`); await uyu(300);
    const k1 = await js(`({ n: __ouijaAvi.koleksiyonSay(), kutu: document.querySelectorAll(".koleksiyon span").length, var: document.querySelectorAll(".koleksiyon span.var").length })`);
    not(`Koleksiyon: ${k0} → ${k1.n} · sonuç ekranında ${k1.kutu} kutu, ${k1.var} dolu`);
    if (k1.kutu !== 30 || k1.n < 1 || k1.var !== k1.n) hata("Koleksiyon güncellenmedi");
    await ekran("9-koleksiyon");
  }

  // 8) İngilizce sayfa: dil, metinler, İngilizce hayalet verisi, dil yönlendirmesi
  if (MOD === "hepsi" || MOD === "en") {
    const EN = URL.replace(/ouija.html$/, "en/ouija.html");
    await gonder("Page.addScriptToEvaluateOnNewDocument", { source: HIZLI });
    await yukle("masa", EN);
    const e = await js(`(() => { const tr = /[çğışöüÇĞİŞÖÜ]/; const metin = [...document.querySelectorAll("[data-m],[data-mh]")].filter(x => !x.closest(".dil-sec")).map(x => x.textContent).filter(t => tr.test(t));
      return { lang: document.documentElement.lang, tr: metin, koken: PH.hayaletler[0].koken, baslik: document.title, ph: document.querySelector("#soruGir").placeholder }; })()`);
    not(`EN sayfa: lang=${e.lang} · başlık "${e.baslik}" · Spirit kökeni "${e.koken}" · Türkçe kalan metin: ${e.tr.length ? e.tr.join(" | ") : "yok"}`);
    if (e.lang !== "en" || e.tr.length || /[çğışöü]/i.test(e.koken)) hata("İngilizce sayfada Türkçe kaldı ya da veri Türkçe");
    await ekran("en-1-giris");
    await basla("rastgele", "normal");
    for (const t of ["isim", "nerede", "tutsu", "hiz"]) await js(`__ouijaAvi.sor("${t}").then(() => 1)`);
    const d = await js(`[...document.querySelectorAll("#defterListe li")].map(li => li.innerText.replace(/\\n/g, " ")).join(" / ")`);
    not("EN defter: " + d);
    if (/[çğışöüÇĞİŞÖÜ]/.test(d)) hata("İngilizce defterde Türkçe metin var");
    await js(`document.querySelector("#soruGir").value = "how old are you"; document.querySelector("#sorBtn").click(); 1`);
    await js(`new Promise(r => { const t = () => !__ouijaAvi.durum().mesgul ? r(1) : setTimeout(t, 30); setTimeout(t, 60); })`);
    const y = await js(`[...document.querySelectorAll("#defterListe li")].pop().innerText`);
    not("EN yazılı soru (how old are you): " + y.replace(/\n/g, " "));
    if (!/How old/.test(y)) hata("İngilizce yazılı soru tanınmadı");
    await ekran("en-2-oyun");
    await yukle("mobil", EN); await basla("rastgele", "normal"); await ekran("en-3-mobil");
    const m = await js(`document.documentElement.scrollWidth - innerWidth`); if (m > 0) hata("EN mobilde yatay taşma " + m);
    // Dil yönlendirmesi: kayıtlı tercih "tr" ise İngilizce sayfa Türkçeye gider; ?lang=en tercihi kaydedip geri döner
    await js(`localStorage.setItem("lang", "tr"); 1`); await gonder("Page.navigate", { url: EN }); await uyu(1500);
    const y1 = await js(`location.pathname + " " + document.documentElement.lang`);
    await gonder("Page.navigate", { url: EN + "?lang=en" }); await uyu(1500);
    const y2 = await js(`location.pathname + " " + document.documentElement.lang + " " + localStorage.getItem("lang")`);
    await gonder("Page.navigate", { url: URL }); await uyu(1500);
    const y3 = await js(`location.pathname + " " + document.documentElement.lang`);
    await js(`localStorage.removeItem("lang"); 1`);
    not(`Dil yönlendirme: lang=tr iken /en/ouija → ${y1} · ?lang=en → ${y2} · sonra /ouija.html → ${y3}`);
    if (!/^\/ouija(\.html)? tr$/.test(y1) || !/^\/en\/ouija(\.html)? en en$/.test(y2) || !/^\/en\/ouija(\.html)? en$/.test(y3)) hata("Dil yönlendirmesi yanlış");
  }

  // 7) Görsel: av sırasında saklan paneli, kamera küresi, ritim düğmesi (normal hız, masaüstü ve mobil)
  if (MOD === "gorsel") {
    for (const g of ["masa", "mobil"]) {
      await yukle(g); await basla("rastgele", "normal"); await js(`__ouijaAvi.kur("mimic"); 1`);
      await js(`(__ouijaAvi.av("akil"), 1)`);
      await js(`new Promise(r => { const t = () => !document.querySelector("#saklan").hidden ? r(1) : setTimeout(t, 30); t(); })`); await uyu(1200);
      await ekran(`g-${g}-av-saklan`);
      await js(`new Promise(r => { const t = () => !__ouijaAvi.kalan().avda ? r(1) : setTimeout(t, 100); t(); })`);
      await uyu(1500); await ekran(`g-${g}-av-sonrasi`);
      await js(`(__ouijaAvi.sor("kamera"), 1)`); await uyu(2600); await ekran(`g-${g}-kamera`);
      await js(`new Promise(r => { const t = () => !__ouijaAvi.durum().mesgul ? r(1) : setTimeout(t, 100); t(); })`);
      await js(`(__ouijaAvi.sor("hiz"), 1)`); await uyu(3500); await js(`__ouijaAvi.ritimVur(); 1`); await uyu(600); await js(`__ouijaAvi.ritimVur(); 1`); await uyu(600); await js(`__ouijaAvi.ritimVur(); 1`); await uyu(300); await ekran(`g-${g}-ritim`);
      await js(`new Promise(r => { const t = () => !__ouijaAvi.durum().mesgul ? r(1) : setTimeout(t, 100); t(); })`);
      await js(`document.querySelector("#defterBtn").click(); 1`); await uyu(300); await ekran(`g-${g}-defter`);
    }
  }

  // 5) Denge: "akıllı oyuncu" her soruda adayları en çok bölen soruyu seçer (Kolay'ın otomatik elemesi = kusursuz çıkarım).
  //    soruSiniri 10 → Normal'deki kusursuz oyuncu, 12 → Kolay. Tahmin: kalan adaylardan sırayla.
  if (MOD === "hepsi" || MOD === "denge") {
    await gonder("Page.addScriptToEvaluateOnNewDocument", { source: HIZLI });
    await yukle("masa");
    const ids = await js(`__ouijaAvi.HY.map(h => h.id)`);
    const TUR = +(process.env.DENGE_TUR || 2);
    for (const sinir of [10, 12]) {
      let kazanc = 0, ilkte = 0, oyun = 0, soruTop = 0, avTop = 0; const zor = {};
      for (const g of ids) for (let t = 0; t < TUR; t++) {
        await yukle("masa"); await basla("rastgele", "kolay");
        const r = await js(`(async () => {
          const A = __ouijaAvi; A.kur("${g}"); const kullan = new Map(); let soru = 0, av = 0;
          const TIP = Object.keys(A.SORULAR);
          const imza = (t, c, S) => {
            if (["hiz", "gor", "yakin", "kos"].includes(t)) return A.simule(c, S, t, []).map(v => v.toFixed(1)).join(",");
            if (t === "isim") return ["banshee", "dayan"].includes(c) ? "K" : "?";
            if (t === "yas") return kullan.get("yas") && c === "thaye" ? "artti" : "_";
            if (t === "nerede") return kullan.get("nerede") && c === "goryo" ? "ayni" : "_";
            return A.imzaHesap(t, c, S);
          };
          while (soru < ${sinir}) {
            const k = A.kalan(); if (k.bitti || k.soru <= 0) break;
            const aday = A.HY.filter(h => !A.elendi(h.id)).map(h => h.id); if (aday.length <= 1) break;
            const S = A.S(); let en = null, enSkor = 0;
            for (const t of TIP) {
              if (kullan.get(t) >= (["yas", "nerede"].includes(t) ? 2 : t === "hiz" ? 2 : 1)) continue;
              const gr = new Map(); for (const c of aday) { const s = imza(t, c, S); gr.set(s, (gr.get(s) || 0) + 1); }
              let e = 0; for (const n of gr.values()) e += n * n / aday.length; const skor = aday.length - e + (kullan.get(t) ? 0 : 0.01);
              if (skor > enSkor) { enSkor = skor; en = t; }
            }
            if (!en) { en = TIP.find(t => !kullan.get(t)); if (!en) break; }
            kullan.set(en, (kullan.get(en) || 0) + 1); const once = A.kalan().soru; await A.sor(en); soru++;
            if (once - A.kalan().soru > 1) av++;
          }
          const kalan = A.HY.filter(h => !A.elendi(h.id)).map(h => h.id);
          return { kalan, soru, av };
        })()`);
        oyun++; soruTop += r.soru; avTop += r.av;
        // Tahmin: önce kalan adaylardan biri, yanlışsa sıradaki
        const sira = r.kalan.length ? r.kalan : ids;
        let bulundu = false, kacinci = 0;
        for (const c of sira.slice(0, 2)) {
          kacinci++;
          await js(`(document.querySelector("#tahminPerde").hidden && __ouijaAvi.tahminAc(false), 1)`); await uyu(60);
          await js(`(() => { const b = document.querySelector('#tahminIzgara [data-t="${c}"]'); b && !b.disabled && b.click(); return 1; })()`); await uyu(120);
          if (c === g) { bulundu = true; break; }
          if (await js(`!document.querySelector("#sonuc").hidden`)) break;
        }
        if (bulundu) { kazanc++; if (kacinci === 1) ilkte++; } else zor[g] = (zor[g] || 0) + 1;
      }
      not(`Denge (kusursuz oyuncu, ${sinir} soru sınırı, ${oyun} oyun): kazanma %${Math.round((100 * kazanc) / oyun)} · ilk tahminde %${Math.round((100 * ilkte) / oyun)} · ortalama ${(soruTop / oyun).toFixed(1)} soru · oyun başına ${(avTop / oyun).toFixed(2)} av · kaybedilenler: ${Object.entries(zor).map(([k, v]) => k + "×" + v).join(", ") || "yok"}`);
    }
  }

  // Paylaşım görseli (og/ouija.jpg): yeni tahtanın ekran görüntüsü + başlık (sadece bu testte eklenir, siteye yazılmaz)
  if (MOD === "og") {
    await gonder("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
    const OGEN = process.env.OG_DIL === "en";
    await gonder("Page.navigate", { url: OGEN ? URL.replace(/ouija.html$/, "en/ouija.html") : URL }); await uyu(2500);
    await js(`document.fonts.ready.then(() => { document.querySelector("#giris").hidden = true;
      const s = document.querySelector(".sahne"); s.style.top = "52%"; s.style.width = "780px"; setTimeout(() => dispatchEvent(new Event("resize")), 300);
      const ek = (t, css) => { const p = document.createElement("p"); p.textContent = t; p.style.cssText = "position:absolute;left:0;right:0;text-align:center;z-index:20;margin:0;color:#efdcb0;text-shadow:0 2px 18px #000;" + css; document.querySelector("#oda").appendChild(p); };
      ek(${JSON.stringify(OGEN ? "OUIJA · GHOST HUNT" : "OUIJA · HAYALET AVI")}, "top:22px;font:700 50px 'Cinzel Decorative',serif;letter-spacing:.04em");
      ek(${JSON.stringify(OGEN ? "Find the Phasmophobia ghost in 10 questions" : "10 soruda Phasmophobia hayaletini bul")}, "bottom:22px;font:italic 500 32px 'Cormorant Garamond',serif;color:#e8cfa0");
      return 1; })`);
    await uyu(1200);
    const r = await gonder("Page.captureScreenshot", { format: "jpeg", quality: 88 });
    writeFileSync(`${DIR}/ekran/og-ouija${OGEN ? "-en" : ""}.jpg`, Buffer.from(r.data, "base64"));
    not("OG görseli üretildi");
  }

  // 4) Mobil
  if (MOD === "hepsi" || MOD === "mobil") {
    await gonder("Page.addScriptToEvaluateOnNewDocument", { source: HIZLI });
    await yukle("mobil"); await ekran("5-mobil-giris");
    await basla("rastgele", "normal");
    await js(`__ouijaAvi.sor("hiz").then(() => 1)`);
    const m = await js(`(() => { const r = e => e.getBoundingClientRect(); const so = r(document.querySelector("#soru")), ta = r(document.querySelector("#tahtaKap"));
      return { tasma: document.documentElement.scrollWidth - innerWidth, soruAlt: Math.round(so.bottom), yuk: innerHeight, tahtaAlt: Math.round(ta.bottom), soruUst: Math.round(so.top) }; })()`);
    not(`Mobil 375×812: yatay taşma ${m.tasma}px · tahta altı ${m.tahtaAlt} · soru paneli ${m.soruUst}-${m.soruAlt}`);
    if (m.tasma > 0) hata("Mobilde yatay taşma");
    if (m.soruAlt > m.yuk) hata("Mobilde soru paneli ekran dışında");
    await ekran("6-mobil-oyun");
    await js(`document.querySelector("#defterBtn").click(); 1`); await uyu(200); await ekran("7-mobil-defter");
  }
} catch (e) { hata("Test çöktü: " + e.message); }
const oyunHata = hatalar.filter((h) => !/favicon/.test(h));
if (oyunHata.length) hata("Konsol hataları: " + [...new Set(oyunHata)].slice(0, 10).join(" | "));
else not("Konsol: hata yok");
writeFileSync(`${DIR}/test-sonuc-${MOD}.json`, JSON.stringify(sonuc, null, 1));
try { ws && ws.close(); } catch {}
tarayici.kill();
console.log(sonuc.hata.length ? `SONUÇ: ${sonuc.hata.length} hata` : "SONUÇ: hepsi geçti");
process.exit(0);

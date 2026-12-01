// Pikselli (günlük oyun tahmini) sunucu testleri: gerçek modül + sahte D1 (node:sqlite, Node 22+).
// Çalıştır (repo kökünden): node giris/tests/tahmin_test.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { tahmin, TAHMIN_ODUL } = await import(pathToFileURL(path.join(KOK, "tahmin.js")).href);

let hata = 0;
const ok = (k, ad, ek = "") => { console.log((k ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!k) hata++; };
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(path.join(KOK, "schema.sql"), "utf8"));
const DB = { prepare(sql) { const st = db.prepare(sql); let a = [];
  const o = { bind(...x) { a = x; return o; }, run() { const r = st.run(...a); return { meta: { changes: r.changes } }; },
    all() { return { results: st.all(...a) }; }, first(c) { const r = st.get(...a); return r ? (c ? r[c] : r) : null; } }; return o; } };
const store = new Map();
globalThis.caches = { default: { match: async (k) => (store.get(k.url) || null)?.clone?.() || null, put: async (k, r) => store.set(k.url, r), delete: async (k) => store.delete(k.url) } };
const env = { DB };
let SIMDI = Date.parse("2026-12-01T17:00:00Z"); Date.now = () => SIMDI;
// Takvim: 1 Aralık cevap 10 (Minecraft), 2 Aralık cevap 20, 3 Aralık cevap 30; havuzda 40, 50, 60, 70 de var
const tk = (g, no, oyun) => db.prepare("INSERT INTO tahmin_gun VALUES (?,?,?,?,?)").run(g, no, oyun, "Oyun" + oyun, JSON.stringify(["a0.png", "a1.png", "a2.png", "a3.png", "a4.png", "a5.png", "tam.webp"]));
tk("2026-12-01", 1, 10); tk("2026-12-02", 2, 20); tk("2026-12-03", 3, 30); tk("2026-12-04", 4, 40); tk("2026-12-05", 5, 50); tk("2026-12-06", 6, 60); tk("2026-12-07", 7, 70);

let KISI = null;
const H = { verify: async (t) => (t === "iyi" ? KISI : null), cors: () => ({}), okOrigin: (o) => o === "https://davoltamedia.com", ip: () => "1.2.3.4" };
const cagir = async (yol, yontem = "GET", govde, tok) => {
  const r = await tahmin(new Request("https://w" + yol, { method: yontem, headers: { Origin: "https://davoltamedia.com", ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: govde ? JSON.stringify(govde) : undefined }), env, new URL("https://w" + yol), H);
  return { s: r.status, j: await r.json() };
};
const coin = (ad) => (db.prepare("SELECT bakiye FROM cuzdan WHERE ad_lc=?").get(ad) || {}).bakiye || 0;

console.log("\n1) Girişsiz: cevap sızmıyor, değerlendirme doğru");
{ const b = await cagir("/tahmin/bugun");
  ok(b.j.ok && b.j.no === 1 && b.j.gorsel === "img/tahmin/a0.png", "bugün #1, seviye 0 görseli");
  ok(!JSON.stringify(b.j).includes("Oyun10") && b.j.cevap === undefined && !JSON.stringify(b.j).includes('"oyun"'), "GET cevabı içermiyor");
  const y = await cagir("/tahmin/dene", "POST", { oyun: 40, onceki: [] });
  ok(y.j.ok && !y.j.bitti && y.j.seviye === 1 && y.j.gorsel === "img/tahmin/a1.png" && !y.j.cevap, "yanlış → seviye 1, cevap yok");
  const z = await cagir("/tahmin/dene", "POST", { oyun: 999 });
  ok(z.s === 400, "havuzda olmayan id reddedilir");
  db.prepare("INSERT INTO tahmin_ek VALUES (555, 'Ek')").run();
  const e = await cagir("/tahmin/dene", "POST", { oyun: 555, onceki: [40] });
  ok(e.j.ok && !e.j.bildi && e.j.tahminler.length === 2, "tahmin_ek'teki oyun seçilebilir (yanlış sayılır)");
  const d = await cagir("/tahmin/dene", "POST", { oyun: 10, onceki: [40] });
  ok(d.j.bitti && d.j.bildi && d.j.cevap.ad === "Oyun10" && d.j.gorsel === "img/tahmin/tam.webp", "doğru → bitti, cevap + tam görsel");
  ok(coin("x") === 0 && db.prepare("SELECT COUNT(*) n FROM hareket").get().n === 0, "girişsize coin yok");
  const k = await cagir("/tahmin/dene", "POST", { oyun: 50, onceki: [40, 60, 70, 20, 30] });
  ok(k.j.bitti && !k.j.bildi && k.j.cevap, "6 yanlış → bitti, bilemedi");
  ok(!db.prepare("SELECT tahmin FROM tahmin_ip").get().tahmin.includes("1.2.3.4"), "ham IP saklanmıyor");
}

console.log("\n2) Girişsiz IP sınırı (günde 30 farklı tahmin)");
{ db.prepare("UPDATE tahmin_ip SET tahmin=?").run(JSON.stringify(Array.from({ length: 30 }, (_, i) => 1000 + i)));
  db.prepare("INSERT INTO tahmin_gun VALUES ('2099-01-01', 999, 80, 'x', '[]')").run();
  const r = await cagir("/tahmin/dene", "POST", { oyun: 80, onceki: [] });
  ok(r.s === 429 && r.j.err === "sinir", "31. farklı tahmin engellendi");
  db.prepare("DELETE FROM tahmin_ip").run();
}

console.log("\n3) Girişli: 3. tahminde bilir → 20 coin, tablo, seri 1");
KISI = { id: 111, n: "Oyuncu" };
{ let r = await cagir("/tahmin/dene", "POST", { oyun: 40 }, "iyi");
  r = await cagir("/tahmin/dene", "POST", { oyun: 40 }, "iyi");
  ok(r.j.tahminler.length === 1, "aynı tahmin iki kez sayılmaz");
  r = await cagir("/tahmin/dene", "POST", { oyun: 50, onceki: [10] }, "iyi");
  ok(!r.j.bitti && r.j.tahminler.length === 2, "girişliyken istemcinin 'onceki' listesi yok sayılır");
  r = await cagir("/tahmin/dene", "POST", { oyun: 10 }, "iyi");
  ok(r.j.bildi && r.j.puan === TAHMIN_ODUL[2] && r.j.coin === 20 && coin("oyuncu") === 20, "3. tahminde 20 coin", "bakiye " + coin("oyuncu"));
  ok(r.j.seri === 1, "seri 1");
  r = await cagir("/tahmin/dene", "POST", { oyun: 20 }, "iyi");
  ok(r.j.bitti && r.j.tahminler.length === 3 && coin("oyuncu") === 20, "bitince yeni tahmin yok, coin tekrar yazılmaz");
  const b = await cagir("/tahmin/bugun", "GET", null, "iyi");
  ok(b.j.bitti && b.j.tahminler.length === 3 && b.j.cevap, "GET girişli durumu geri verir (cihazlar arası)");
  const t = await cagir("/tahmin/tablo");
  ok(t.j.gunluk.length === 1 && t.j.gunluk[0].ad === "Oyuncu" && t.j.gunluk[0].deneme === 3, "günlük tablo");
  ok(t.j.aylik[0].puan === 20 && t.j.seri[0].seri === 1, "aylık tablo + seri tablosu");
}

console.log("\n4) Ertesi gün: 1. tahminde bilir → 30 coin, seri 2; sonraki gün bilemez → seri 0");
SIMDI += 864e5;
{ let r = await cagir("/tahmin/dene", "POST", { oyun: 20 }, "iyi");
  ok(r.j.bildi && r.j.coin === 30 && coin("oyuncu") === 50 && r.j.seri === 2, "#2 ilk tahminde: +30, seri 2");
  const b = await cagir("/tahmin/bugun");
  ok(b.j.no === 2 && b.j.dun && b.j.dun.ad === "Oyun10", "dünkü cevap gösteriliyor");
  SIMDI += 864e5;
  for (const o of [40, 50, 60, 70, 20]) r = await cagir("/tahmin/dene", "POST", { oyun: o }, "iyi");
  ok(!r.j.bitti, "5 yanlış, sürüyor");
  r = await cagir("/tahmin/dene", "POST", { oyun: 10 }, "iyi");
  ok(r.j.bitti && !r.j.bildi && r.j.seri === 0 && coin("oyuncu") === 50, "6. yanlış: bilemedi, coin yok, seri 0");
  const t = await cagir("/tahmin/tablo");
  ok(t.j.aylik[0].puan === 50 && t.j.aylik[0].bildi === 2 && t.j.aylik[0].oyun === 3, "aylık: 50 puan, 2/3", JSON.stringify(t.j.aylik[0]));
}

console.log("\n5) Geçersiz oturum girişsiz sayılır; başka origin yazamaz");
{ const r = await cagir("/tahmin/dene", "POST", { oyun: 30, onceki: [] }, "kotu");
  ok(r.j.ok && r.j.bildi && coin("oyuncu") === 50, "sahte belge → coin yok");
  const x = await tahmin(new Request("https://w/tahmin/dene", { method: "POST", headers: { Origin: "https://kotu.example" }, body: '{"oyun":30}' }), env, new URL("https://w/tahmin/dene"), H);
  ok(x.status === 403, "yabancı origin 403");
}

console.log(hata ? `\n✗ ${hata} test başarısız` : "\n✓ hepsi geçti");
process.exit(hata ? 1 : 0);

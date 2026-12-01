// Ziyaret sayacı testleri. Gerçek ziyaret.js + sahte D1 (node:sqlite). Çalıştır: node giris/tests/ziyaret_test.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { ziyaret, ziyaretTemizle, kaynakBul, ZIYARET } = await import(pathToFileURL(path.join(KOK, "ziyaret.js")).href);
let hata = 0;
const ok = (k, ad, ek = "") => { console.log((k ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!k) hata++; };
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(path.join(KOK, "schema.sql"), "utf8"));
const DB = { prepare(sql) { const st = db.prepare(sql); let a = [];
  const o = { bind(...x) { a = x; return o; }, run() { const r = st.run(...a); return { meta: { changes: r.changes } }; },
    all() { return { results: st.all(...a) }; }, first(c) { const r = st.get(...a); return r ? (c ? r[c] : r) : null; } }; return o; } };
const env = { DB, SESSION_SECRET: "gizli" };
const KISI = { yon: { id: 84788537, n: "Davoltaa" }, ali: { id: 1, n: "Ali" } };
const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36";
const H = { verify: async (t) => KISI[t] || null, cors: () => ({}), okOrigin: (o) => o === "https://davoltamedia.com", adminId: "84788537", ip: (r) => r.headers.get("CF-Connecting-IP") };
const z = (govde, { ip = "1.1.1.1", ua = CHROME, origin = "https://davoltamedia.com" } = {}) =>
  ziyaret(new Request("https://w/z", { method: "POST", headers: { Origin: origin, "User-Agent": ua, "CF-Connecting-IP": ip, "Content-Type": "text/plain" }, body: JSON.stringify(govde) }), env, new URL("https://w/z"), H);
const durum = async (kim) => { const r = await ziyaret(new Request("https://w/z/durum", { headers: kim ? { Authorization: "Bearer " + kim } : {} }), env, new URL("https://w/z/durum"), H); return { s: r.status, ...(await r.json()) }; };
const n = (t) => db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n;

console.log("\n1) Kaynak");
ok(kaynakBul("https://l.instagram.com/?u=x") === "instagram" && kaynakBul("https://www.tiktok.com/@d") === "tiktok" && kaynakBul("https://youtu.be/x") === "youtube"
  && kaynakBul("https://kick.com/davoltaa") === "kick" && kaynakBul("") === "dogrudan" && kaynakBul("https://davoltamedia.com/kamp.html") === "ic" && kaynakBul("https://www.google.com.tr/") === "google", "alan adları eşlendi");

console.log("\n2) Sayma");
await z({ s: "ana", y: 1, r: "https://l.instagram.com/" });
await z({ s: "kamp", y: 1, r: "https://davoltamedia.com/" });
await z({ s: "ana", y: 1, g: 1 }, { ip: "2.2.2.2" });
await z({ s: "ana", y: 1 }, { ua: "Googlebot/2.1" });
await z({ s: "ana", y: 1 }, { ua: "" });
await z({ s: "ana", y: 1 }, { origin: "https://kotu.example" });
await z({ s: "obs-kamp", y: 1 }, { ip: "3.3.3.3" });
await z({ s: "yonetim", y: 1 }, { ip: "3.3.3.3" });
ok(n("ziyaret_gun") === 2, "aynı gün aynı kişi tek tekil; bot/boş UA/yabancı origin/OBS/yönetim sayılmadı", n("ziyaret_gun"));
ok(db.prepare("SELECT SUM(n) n FROM ziyaret_say").get().n === 3, "3 sayfa görüntüleme");
ok(!JSON.stringify(db.prepare("SELECT * FROM ziyaret_canli").all()).includes("1.1.1.1") && db.prepare("SELECT vid FROM ziyaret_gun").get().vid.length === 32, "ham IP saklanmadı, sadece özet");
await z({ s: "kamp", y: 0 }); ok(db.prepare("SELECT SUM(n) n FROM ziyaret_say").get().n === 3, "nabız görüntüleme saymaz");

console.log("\n3) Panel");
ok((await durum(null)).s === 401 && (await durum("ali")).s === 403, "girişsiz 401, izleyici 403");
let d = await durum("yon");
ok(d.ok && d.canli.toplam === 2 && d.canli.giris === 1 && d.canli.kamp === 1 && d.canli.sayfa.ana === 1, "canlı: 2 kişi, 1 giriş yapmış, 1 kampta", JSON.stringify(d.canli));
ok(d.bugunO.tekil === 2 && d.bugunO.goruntuleme === 3 && d.g30.goruntuleme === 3 && d.gunluk.length === 30 && d.saatlik.bugun.length === 24, "bugün/30 gün özet, günlük ve saatlik dizi");
ok(d.kaynak.some((k) => k.kaynak === "instagram" && k.n === 1) && d.kaynak.some((k) => k.kaynak === "dogrudan") && !d.kaynak.some((k) => k.kaynak === "ic"), "kaynaklar (site içi hariç)");
await z({ s: "kamp", y: 2 }); d = await durum("yon"); ok(d.canli.toplam === 1 && d.canli.kamp === 0, "sekme gizlenince canlıdan düştü");
db.prepare("UPDATE ziyaret_canli SET t = t - ?").run(ZIYARET.canli + 1000); d = await durum("yon"); ok(d.canli.toplam === 0, "90 sn sessiz kalan canlı sayılmaz");

console.log("\n4) Temizlik");
db.prepare("INSERT INTO ziyaret_gun(gun, vid) VALUES ('2020-01-01','eski')").run();
await ziyaretTemizle(env); ok(!db.prepare("SELECT 1 FROM ziyaret_gun WHERE vid='eski'").get() && n("ziyaret_gun") === 2, "35 günden eski tekiller silindi");

console.log(hata ? `\n✗ ${hata} test başarısız` : "\n✓ hepsi geçti");
process.exit(hata ? 1 : 0);

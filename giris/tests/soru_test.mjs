// Canlı tahmin (DavCoin havuzu) sunucu testleri. Gerçek soru.js + sahte D1 (node:sqlite, Node 22+).
// Çalıştır (repo kökünden): node giris/tests/soru_test.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { soru, dagit, SORU } = await import(pathToFileURL(path.join(KOK, "soru.js")).href);

let hata = 0;
const ok = (k, ad, ek = "") => { console.log((k ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!k) hata++; };
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(path.join(KOK, "schema.sql"), "utf8"));
const DB = { prepare(sql) { const st = db.prepare(sql); let a = [];
  const o = { bind(...x) { a = x; return o; }, run() { const r = st.run(...a); return { meta: { changes: r.changes } }; },
    all() { return { results: st.all(...a) }; }, first(c) { const r = st.get(...a); return r ? (c ? r[c] : r) : null; } }; return o; } };
const env = { DB };
const store = new Map();
globalThis.caches = { default: { match: async (k) => store.get(k.url) || null, put: async (k, r) => store.set(k.url, r), delete: async (k) => store.delete(k.url) } };
const KISI = { yonetici: { id: 84788537, n: "Davoltaa" }, a: { id: 1, n: "Ali" }, b: { id: 2, n: "Bora" }, c: { id: 3, n: "Cem" }, d: { id: 4, n: "Deniz" } };
const ist = async (kim, yol, govde) => {
  const H = { verify: async (t) => KISI[t] || null, cors: () => ({}), okOrigin: () => true, secret: "x", adminId: "84788537" };
  const req = new Request("https://w" + yol, { method: govde ? "POST" : "GET", headers: { Origin: "https://davoltamedia.com", Authorization: "Bearer " + kim }, body: govde ? JSON.stringify(govde) : undefined });
  return (await soru(req, env, new URL("https://w" + yol), H)).json();
};
const bak = (ad) => (db.prepare("SELECT bakiye FROM cuzdan WHERE ad_lc=?").get(ad) || {}).bakiye ?? 0;
const tum = () => db.prepare("SELECT SUM(bakiye) t FROM cuzdan").get().t;
db.exec("INSERT INTO cuzdan VALUES ('ali',1000,1000),('bora',1000,1000),('cem',1000,1000),('deniz',30,30),('davoltaa',0,0)");
const BAS = tum();

console.log("\n1) Yetki ve açma");
let j = await ist("a", "/soru/ac", { metin: "Bölüm biter mi?", secenekler: ["Evet", "Hayır"] }); ok(!j.ok && j.err === "yetki", "izleyici soru açamaz");
j = await ist("yonetici", "/soru/ac", { metin: "Bölüm biter mi?", secenekler: ["Evet"] }); ok(!j.ok, "tek seçenek reddedilir");
j = await ist("yonetici", "/soru/ac", { metin: "Bölüm biter mi?", secenekler: ["Evet", "Hayır"] }); ok(j.ok && j.soru.durum === "acik", "yönetici açtı");
const id = j.soru.id;
j = await ist("yonetici", "/soru/ac", { metin: "İkinci", secenekler: ["A", "B"] }); ok(!j.ok && j.err === "zaten-var", "aynı anda ikinci soru açılmaz");

console.log("\n2) Yatırma: tavan, tek seçenek, eksi bakiye yok, paralel");
j = await ist("a", "/soru/yatir", { id, secenek: 0, miktar: 5 }); ok(!j.ok && j.err === "az", "ilk yatırım en az " + SORU.min);
j = await ist("a", "/soru/yatir", { id, secenek: 0, miktar: 501 }); ok(!j.ok, "501 reddedilir (tavan " + SORU.max + ")");
j = await ist("a", "/soru/yatir", { id, secenek: 0, miktar: 300 }); ok(j.ok && bak("ali") === 700, "Ali 300 Evet");
j = await ist("a", "/soru/yatir", { id, secenek: 1, miktar: 50 }); ok(!j.ok && j.err === "baska-secenek", "Ali karşı seçeneğe yatıramaz");
const p = await Promise.all([1, 2, 3, 4, 5].map(() => ist("a", "/soru/yatir", { id, secenek: 0, miktar: 100 })));
const ali = db.prepare("SELECT miktar FROM soru_bahis WHERE uid='1'").get().miktar;
ok(ali === 500 && bak("ali") === 500, "5 paralel ek yatırım → tavan 500'de durdu, bakiye 500", "bahis=" + ali + " bakiye=" + bak("ali") + " · " + p.map((x) => x.ok ? "ok" : x.err).join(","));
const pd = await Promise.all([1, 2, 3].map(() => ist("d", "/soru/yatir", { id, secenek: 1, miktar: 20 })));
ok(bak("deniz") >= 0 && pd.filter((x) => x.ok).length === 1, "Deniz (30 coin) 3 paralel 20'lik → 1 geçti, bakiye eksiye düşmedi", "bakiye=" + bak("deniz"));
j = await ist("b", "/soru/yatir", { id, secenek: 1, miktar: 400 }); ok(j.ok, "Bora 400 Hayır");
j = await ist("c", "/soru/yatir", { id, secenek: 1, miktar: 100 }); ok(j.ok && j.soru.havuz === 1020, "Cem 100 Hayır · havuz 1020");

console.log("\n3) Kilit ve sonuç");
j = await ist("yonetici", "/soru/sonucla", { id, kazanan: 0 }); ok(!j.ok && j.err === "once-kilitle", "kilitlemeden sonuçlanmaz");
j = await ist("yonetici", "/soru/kilitle", { id }); ok(j.soru.durum === "kilitli", "kilitlendi");
j = await ist("c", "/soru/yatir", { id, secenek: 1, miktar: 50 }); ok(!j.ok && bak("cem") === 900, "kilitliyken yatırılamaz, bakiye dokunulmadı");
const s3 = await Promise.all([1, 2, 3].map(() => ist("yonetici", "/soru/sonucla", { id, kazanan: 0 })));
// Kaybeden havuz 520 → %5 kesinti → 494 dağıtılır. Tek kazanan Ali (500) → +494 kâr + 500 geri
ok(bak("ali") === 500 + 500 + 494, "Ali: 500 geri + 494 kâr (3 paralel sonuçla tıklaması, tek ödeme)", "bakiye=" + bak("ali"));
ok(bak("bora") === 600 && bak("cem") === 900, "kaybedenler sadece yatırdığını kaybetti");
ok(tum() === BAS - 26, "toplam coin = başlangıç − 26 kesinti (yakıldı)", "fark=" + (BAS - tum()));
j = await ist("yonetici", "/soru/sonucla", { id, kazanan: 1 }); ok(!j.ok, "sonuç sonradan değiştirilemez");
j = await ist("yonetici", "/soru/iptal", { id }); ok(!j.ok, "biten soru iptal edilemez");
const kz = db.prepare("SELECT SUM(miktar) t FROM hareket WHERE ad_lc='ali' AND miktar>0 AND sebep!='tahmin-iade'").get().t;
ok(kz === 494, "Ali'nin 'kazanılan'ına sadece kâr yazıldı (geri dönen yatırım değil)", String(kz));

console.log("\n4) İptal → herkese iade");
j = await ist("yonetici", "/soru/ac", { metin: "Kim kazanır?", secenekler: ["A", "B", "C"] }); const id2 = j.soru.id;
const once = { b: bak("bora"), c: bak("cem") };
await ist("b", "/soru/yatir", { id: id2, secenek: 2, miktar: 200 }); await ist("c", "/soru/yatir", { id: id2, secenek: 0, miktar: 150 });
await Promise.all([ist("yonetici", "/soru/iptal", { id: id2 }), ist("yonetici", "/soru/iptal", { id: id2 })]);
ok(bak("bora") === once.b && bak("cem") === once.c, "iptal: herkes yatırdığını aynen geri aldı (çift iptal tek iade)");

console.log("\n5) Havuz hesabı (saf)");
let d = dagit([{ uid: "1", ad_lc: "x", secenek: 0, miktar: 100 }, { uid: "2", ad_lc: "y", secenek: 0, miktar: 300 }, { uid: "3", ad_lc: "z", secenek: 1, miktar: 1000 }], 0);
ok(d.odemeler[0].kar === 237 && d.odemeler[1].kar === 712 && d.yakilan === 51, "100/300 oranında 950 paylaşıldı, 51 yakıldı", JSON.stringify(d.odemeler.map((o) => o.kar)));
d = dagit([{ uid: "1", ad_lc: "x", secenek: 1, miktar: 100 }], 0); ok(d.iade, "kazanan yoksa herkese iade");
d = dagit([{ uid: "1", ad_lc: "x", secenek: 0, miktar: 100 }, { uid: "2", ad_lc: "y", secenek: 0, miktar: 50 }], 0); ok(d.iade && d.yakilan === 0, "herkes aynı seçenekteyse iade, kesinti yok");

console.log(hata ? `\n✗ ${hata} test başarısız` : "\n✓ hepsi geçti");
process.exit(hata ? 1 : 0);

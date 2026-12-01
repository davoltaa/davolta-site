// Kamp işleri (balık/maden), nabız, NPC satışı ve günlük ödül için sunucu testleri.
// Gerçek modüller + sahte D1 (node:sqlite, Node 22+). Çalıştır (repo kökünden): node giris/tests/is_test.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const al = (f) => import(pathToFileURL(path.join(KOK, f)).href);
const { aktif } = await al("aktif.js");
const { idle, IS, GANIMET, zarAt } = await al("is.js");
const { ekonomi, KAZANC } = await al("ekonomi.js");

let hata = 0;
const ok = (kosul, ad, ek = "") => { console.log((kosul ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!kosul) hata++; };

function ortam(canli = false) {
  const db = new DatabaseSync(":memory:");
  db.exec(fs.readFileSync(path.join(KOK, "schema.sql"), "utf8"));
  const DB = { prepare(sql) { const st = db.prepare(sql); let a = [];
    const o = { bind(...x) { a = x; return o; }, run() { const r = st.run(...a); return { meta: { changes: r.changes } }; },
      all() { return { results: st.all(...a) }; }, first(c) { const r = st.get(...a); return r ? (c ? r[c] : r) : null; } }; return o; } };
  const store = new Map();
  globalThis.caches = { default: {
    match: async (k) => k.url.endsWith("/canli") ? new Response(JSON.stringify({ live: ortam.canli })) : (store.get(k.url) || null),
    put: async (k, r) => store.set(k.url, r), delete: async (k) => store.delete(k.url) } };
  ortam.canli = canli;
  return { db, env: { DB } };
}
let SIMDI = Date.parse("2026-12-01T17:00:00Z"); Date.now = () => SIMDI;
const KISI = { id: 111, n: "Balikci" };
const H = { verify: async () => KISI, cors: () => ({}), okOrigin: () => true, secret: "x", adminId: "1", canliDurum: async () => ({ live: ortam.canli }) };
const istek = (yol, yontem = "GET", govde) => new Request("https://w" + yol, { method: yontem, headers: { Origin: "https://davoltamedia.com", Authorization: "Bearer t" }, body: govde ? JSON.stringify(govde) : undefined });
const nabiz = async (env) => (await aktif(istek("/nabiz", "POST"), env, new URL("https://w/nabiz"), H)).json();
const isYap = async (env, yol, yontem, govde) => (await idle(istek(yol, yontem, govde), env, new URL("https://w" + yol), H)).json();
const zarSay = (db) => (db.prepare("SELECT zar FROM is_durum WHERE uid='111'").get() || {}).zar || 0;

console.log("\n1) Normal: iskelede 1 saat, nabız 40 sn'de bir");
{ const { db, env } = ortam(); await nabiz(env);
  await isYap(env, "/is", "POST", { tur: "balik" });
  let ganimet = 0; for (let i = 0; i < 90; i++) { SIMDI += 40000; const j = await nabiz(env); ganimet += (j.is && j.is.ganimet.length) || 0; }
  ok(zarSay(db) === 12, "60 dk → 12 zar", "zar=" + zarSay(db));
  ok(ganimet === 12, "nabız cevabında 12 ganimet döndü");
  const k = await isYap(env, "/koleksiyon?u=balikci", "GET");
  ok(Object.values(k.balik).reduce((a, b) => a + b, 0) === 12 && !Object.keys(k.maden).length, "profil koleksiyonu: 12 balık, 0 maden"); }

console.log("\n1b) Son ganimetler akışı = envantere yazılan");
{ const { db, env } = ortam(); await nabiz(env); await isYap(env, "/is", "POST", { tur: "balik" });
  for (let i = 0; i < 9; i++) { SIMDI += 40000; await nabiz(env); }
  const ak = await (await aktif(istek("/aktifler"), env, new URL("https://w/aktifler"), H)).json();
  const kol = db.prepare("SELECT esya, toplam FROM koleksiyon").all();
  const say = {}; (ak.akis || []).forEach((x) => { say[x.tur + ":" + x.id] = (say[x.tur + ":" + x.id] || 0) + 1; });
  ok(ak.akis && ak.akis.length === 1 && kol.length === 1 && say[kol[0].esya] === kol[0].toplam, "akıştaki ganimet = koleksiyondaki", JSON.stringify(ak.akis));
  ok(ak.isler && ak.isler.Balikci === "balik", "aktifler: Balikci iskelede"); }

console.log("\n2) Hile: saniyede bir nabız (10 dk)");
{ const { db, env } = ortam(); await nabiz(env); await isYap(env, "/is", "POST", { tur: "balik" });
  for (let i = 0; i < 600; i++) { SIMDI += 1000; await nabiz(env); }
  ok(zarSay(db) <= 2, "10 dk'da en fazla 2 zar (süreden fazla değil)", "zar=" + zarSay(db)); }

console.log("\n3) Hile: 6 paralel sekme aynı anda");
{ const { db, env } = ortam(); await nabiz(env); await isYap(env, "/is", "POST", { tur: "balik" });
  for (let i = 0; i < 30; i++) { SIMDI += 40000; await Promise.all([0, 1, 2, 3, 4, 5].map(() => nabiz(env))); }
  ok(zarSay(db) === 4, "20 dk, 6 sekme → yine 4 zar", "zar=" + zarSay(db)); }

console.log("\n4) Sekme gizli/kapalı: 10 dk boşluk sayılmaz; istemci saati yok (sunucu Date.now)");
{ const { db, env } = ortam(); await nabiz(env); await isYap(env, "/is", "POST", { tur: "balik" });
  SIMDI += 40000; await nabiz(env); SIMDI += 600000; await nabiz(env);
  const b = db.prepare("SELECT birikim FROM is_durum").get().birikim;
  ok(b === 40, "boşluktan sonra birikim sadece ilk 40 sn", "birikim=" + b); }

console.log("\n5) Yayın açıkken: işteki izleme kazanmaz, izleme alanındaki kazanır");
{ const { db, env } = ortam(true); await nabiz(env); await isYap(env, "/is", "POST", { tur: "balik" });
  for (let i = 0; i < 15; i++) { SIMDI += 40000; await nabiz(env); }
  const a1 = db.prepare("SELECT izle_sn FROM aktif").get().izle_sn;
  await isYap(env, "/is", "POST", { tur: null });
  for (let i = 0; i < 15; i++) { SIMDI += 40000; await nabiz(env); }
  const a2 = db.prepare("SELECT izle_sn FROM aktif").get().izle_sn;
  ok(a1 === 0, "iskeledeyken izle_sn 0", String(a1)); ok(a2 === 600, "izleme alanında 10 dk = 600 sn", String(a2)); }

console.log("\n6) Ekonomi dengesi (100.000 zar)");
for (const tur of ["balik", "maden"]) {
  let t = 0; const N = 100000; for (let i = 0; i < N; i++) t += zarAt(tur).deger;
  const saat = (t / N) * (3600 / IS.dilim), izle = (KAZANC.izle10dk * 6);
  ok(saat < izle, tur + ": saatte ~" + saat.toFixed(1) + " coin < yayın izleme " + izle);
  ok(GANIMET[tur].reduce((a, x) => a + x.agirlik, 0) === 1000, tur + " ağırlıkları 1000");
  await import(pathToFileURL(path.resolve(KOK, "../yayin-odasi/ganimet.js")).href).catch(() => null); const PG = globalThis.GANIMET;
  if (PG) ok(GANIMET[tur].every((x) => PG.ESYA.some((e) => e.id === x.id && e.tur === tur)), tur + ": eşya id'leri ganimet.js ile aynı (ikonlar)");
}

console.log("\n7) NPC satışı: tavan, fazla satış, paralel satış, değersiz eşya");
{ const { db, env } = ortam();
  db.exec("INSERT INTO koleksiyon VALUES ('111','balikci','maden:elmas',10,10,'x'),('111','balikci','balik:hamsi',300,300,'x')");
  let j = await isYap(env, "/sat", "POST", { esya: "maden:elmas", adet: 11 }); ok(!j.ok && j.err === "adet", "elindekinden fazla satılamaz");
  j = await isYap(env, "/sat", "POST", { esya: "maden:elmas", adet: 2 }); ok(j.ok && j.coin === 50 && j.satis_kalan === 50, "2 elmas = 50 coin, kalan hak 50");
  const p = await Promise.all([0, 1, 2, 3].map(() => isYap(env, "/sat", "POST", { esya: "maden:elmas", adet: 2 })));
  const top = db.prepare("SELECT SUM(miktar) t FROM hareket WHERE sebep='sat'").get().t;
  ok(top <= IS.satisTavan, "paralel satışlarda bile günlük toplam ≤ " + IS.satisTavan, "toplam=" + top + " · " + p.map((x) => x.ok ? x.coin : x.err).join(","));
  const kalanElmas = db.prepare("SELECT adet FROM koleksiyon WHERE esya='maden:elmas'").get().adet;
  ok(kalanElmas === 10 - top / 25, "satılmayan elmas geri döndü / düşmedi", "kalan=" + kalanElmas);
  j = await isYap(env, "/sat", "POST", { esya: "balik:hamsi", adet: 5 }); ok(!j.ok && j.err === "tavan", "tavan dolunca satış durur");
  SIMDI += 86400000; j = await isYap(env, "/sat", "POST", { esya: "balik:hamsi", adet: "hepsi" });
  ok(j.ok && j.coin === 100 && j.satilan === 100, "ertesi gün yeni hak: 100 hamsi = 100 coin");
  const tk = db.prepare("SELECT toplam FROM koleksiyon WHERE esya='balik:hamsi'").get().toplam;
  ok(tk === 300, "satış koleksiyon toplamını silmez", String(tk));
  j = await isYap(env, "/sat", "POST", { esya: "maden:yok", adet: 1 }); ok(!j.ok, "olmayan eşya reddedilir");
  j = await isYap(env, "/is", "POST", { tur: "hazine" }); ok(!j.ok, "olmayan iş türü reddedilir"); }

console.log("\n8) Günlük giriş ödülü (önceki iş): aynı gün ikinci kez yok, paralel tek ödeme");
{ const { db, env } = ortam(); SIMDI = Date.parse("2026-12-01T15:00:00Z");
  const g = async () => (await ekonomi(istek("/gunluk", "POST"), env, new URL("https://w/gunluk"), H)).json();
  const p = await Promise.all([g(), g(), g()]);
  ok(p.filter((x) => x.alindi).length === 1, "3 paralel istek → 1 ödeme");
  SIMDI += 86400000; const j = await g(); ok(j.alindi && j.seri === 2 && j.miktar === 6, "ertesi gün seri 2, 6 coin");
  const { GUNLUK_TAKVIM: TK } = await al("ekonomi.js");
  const d = async () => (await ekonomi(istek("/gunluk", "GET"), env, new URL("https://w/gunluk"), H)).json();
  let s = await d(); ok(s.ok && s.takvim.length === 30 && s.alindi_bugun && s.gun === 2 && s.adim === 2 && s.ozel[7], "GET: takvim 30 gün, bugün alındı (2. gün), özel günler");
  ok(TK.every((v, i) => !i || v >= TK[i - 1] || TK[i - 1] >= 50), "ödüller giderek artıyor (sandık günleri hariç)");
  SIMDI += 3 * 86400000; s = await d(); ok(!s.alindi_bugun && s.gun === 3 && s.seri === 0, "2 gün kaçırdı: seri bitti ama takvim kaldığı günden (3. gün)");
  let k = await g(); ok(k.alindi && k.miktar === TK[2] && k.gun === 3 && k.seri === 1, "3. gün ödülü alındı, ceza yok", JSON.stringify([k.miktar, k.gun, k.seri]));
  const r2 = await g(); ok(!r2.alindi && r2.miktar === 0, "aynı gün ikinci tık ödeme yapmaz");
  for (let i = 4; i <= 7; i++) { SIMDI += 86400000; k = await g(); }
  ok(k.alindi && k.gun === 7 && k.miktar === 50, "7. gün sandık: 50 coin");
  db.prepare("UPDATE gunluk SET adim = 30").run(); SIMDI += 86400000; k = await g(); ok(k.alindi && k.gun === 1 && k.miktar === TK[0] && k.adim === 31, "30 günden sonra takvim başa döner");
  SIMDI += 86400000; k = await (await ekonomi(istek("/gunluk", "POST", { miktar: 99999, gun: 30 }), env, new URL("https://w/gunluk"), H)).json();
  ok(k.alindi && k.gun === 2 && k.miktar === TK[1], "istemci miktar/gün gönderse de sunucu kendi tutarını kullanır", JSON.stringify([k.gun, k.miktar])); }

console.log("\n9) Mağara kapalı, dertli takıl: ganimet yok, yayında izleme yok");
{ const { db, env } = ortam(true); await nabiz(env);
  let j = await isYap(env, "/is", "POST", { tur: "maden" }); ok(!j.ok && j.err === "tur", "maden artık seçilemez");
  j = await isYap(env, "/is", "POST", { tur: "dertli" }); ok(j.ok && j.tur === "dertli", "dertli seçildi");
  for (let i = 0; i < 30; i++) { SIMDI += 40000; await nabiz(env); }
  ok(zarSay(db) === 0 && !db.prepare("SELECT COUNT(*) n FROM koleksiyon").get().n, "20 dk dertli: ganimet 0");
  ok(db.prepare("SELECT izle_sn FROM aktif").get().izle_sn === 0, "dertliyken yayın izleme coin'i yok");
  db.exec("INSERT INTO koleksiyon VALUES ('111','balikci','maden:altin',3,3,'x')");
  j = await isYap(env, "/sat", "POST", { esya: "maden:altin", adet: 3 }); ok(j.ok && j.coin === 18, "eski maden eşyası hâlâ satılır (3 altın = 18)"); }

console.log(hata ? `\n✗ ${hata} test başarısız` : "\n✓ hepsi geçti");
process.exit(hata ? 1 : 0);

// Kamp olayları + takipçi sırası testleri. Gerçek kamp_olay.js/aktif.js + sahte D1 (node:sqlite) + sahte Kick anahtarı.
// Çalıştır: node giris/tests/kamp_olay_test.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const al = (f) => import(pathToFileURL(path.join(KOK, f)).href);
const { kampOlay, OLAY } = await al("kamp_olay.js");
const { aktif } = await al("aktif.js");
let hata = 0;
const ok = (k, ad, ek = "") => { console.log((k ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!k) hata++; };
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(path.join(KOK, "schema.sql"), "utf8"));
const DB = { prepare(sql) { const st = db.prepare(sql); let a = [];
  const o = { bind(...x) { a = x; return o; }, run: async () => { const r = st.run(...a); return { meta: { changes: r.changes } }; },
    all: async () => ({ results: st.all(...a) }), first: async (c) => { const r = st.get(...a); return r ? (c ? r[c] : r) : null; } }; return o; } };
const kv = new Map(); const RENK = { get: async (k) => kv.get(k) ?? null, put: async (k, v) => kv.set(k, v) };
const env = { DB, RENK, RELAY_SECRET: "gizli-anahtar-123" };
const store = new Map();
globalThis.caches = { default: { match: async (k) => store.get(k.url) || null, put: async (k, r) => store.set(k.url, r), delete: async (k) => store.delete(k.url) } };
const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const sahte = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
const PEM = publicKey.export({ type: "spki", format: "pem" });
const aktarilan = [];
globalThis.fetch = async (u, o = {}) => {
  if (String(u).includes("/public-key")) return new Response(JSON.stringify({ data: { public_key: PEM } }));
  aktarilan.push({ u: String(u), h: o.headers }); return new Response("ok");
};
let n = 0;
const webhook = async (tip, d, { anahtar = privateKey, ts = new Date().toISOString(), mid = "m" + (++n), ek = {} } = {}) => {
  const govde = JSON.stringify(d);
  const imza = crypto.sign("sha256", Buffer.from(`${mid}.${ts}.${govde}`), anahtar).toString("base64");
  const req = new Request("https://w/kick/webhook", { method: "POST", headers: { "Kick-Event-Message-Id": mid, "Kick-Event-Message-Timestamp": ts, "Kick-Event-Signature": imza, "Kick-Event-Type": tip, "Content-Type": "application/json", ...ek }, body: govde });
  return (await kampOlay(req, env, new URL(req.url), {}, null)).status;
};
const H = { verify: async (t) => ({ yon: { id: 84788537, n: "Davoltaa" }, ali: { id: 1, n: "Ali" } })[t] || null, cors: () => ({}), okOrigin: () => true, secret: "x", adminId: "84788537", canliDurum: async () => ({}) };
const aktifler = async () => { store.clear(); return (await aktif(new Request("https://w/aktifler"), env, new URL("https://w/aktifler"), H)).json(); };
const olaylar = () => db.prepare("SELECT tur, ad, ek FROM kamp_olay ORDER BY id").all();
const sohbet = (uid, ad, metin) => ({ sender: { user_id: uid, username: ad }, content: metin });

console.log("\n1) İmza, tazelik, tekrar");
ok(await webhook("channel.followed", { follower: { user_id: 500, username: "YeniTakip" } }) === 200, "imzalı takip kabul");
ok(await webhook("channel.followed", { follower: { user_id: 501, username: "Sahte" } }, { anahtar: sahte }) === 401 && !db.prepare("SELECT 1 FROM sira WHERE ad='Sahte'").get(), "yanlış anahtarla imza → 401, sıraya girmedi");
ok(await webhook("channel.followed", { follower: { user_id: 502, username: "Eski" } }, { ts: new Date(Date.now() - 3600e3).toISOString() }) === 400, "1 saatlik eski olay reddedildi");
const once = olaylar().length; await webhook("channel.followed", { follower: { user_id: 500, username: "YeniTakip" } }, { mid: "m1" });
ok(olaylar().length === once, "aynı mesaj id tekrar gelince işlenmedi");
const r = new Request("https://w/kick/webhook", { method: "POST", headers: { "Kick-Event-Type": "moderation.banned" }, body: JSON.stringify({ banned_user: { user_id: 9, username: "X" } }) });
ok((await kampOlay(r, env, new URL(r.url), {}, null)).status === 401, "imzasız ban isteği reddedildi");

console.log("\n2) Takipçi sırası");
db.exec("INSERT INTO karakter(uid, ad, ad_lc, json, at) VALUES ('700','Karakterli','karakterli','{}','x')");
await webhook("channel.followed", { follower: { user_id: 700, username: "Karakterli" } });
ok(!db.prepare("SELECT 1 FROM sira WHERE uid='700'").get(), "karakteri olan sıraya girmez");
for (let i = 0; i < 35; i++) await webhook("channel.followed", { follower: { user_id: 1000 + i, username: "T" + i } });
let a = await aktifler();
ok(a.sira.length === OLAY.siraMax && a.sira[0].ad === "T34" && !a.sira.some((x) => x.ad === "T0"), "sıra en fazla 30, eskiler düştü", a.sira.length + " · ilk " + a.sira[0].ad);
ok(Object.keys(a.sira[0]).sort().join() === "ad,t,uid", "sırada sadece ad/uid/t var");
const { karakterApi } = await al("karakter_api.js");
const kreq = new Request("https://w/karakter", { method: "PUT", headers: { Origin: "https://davoltamedia.com", Authorization: "Bearer t" }, body: JSON.stringify({ g: {} }) });
await karakterApi(kreq, env, new URL(kreq.url), { verify: async () => ({ id: 1034, n: "T34" }), cors: () => ({}), okOrigin: () => true, secret: "x", adminId: "1" });
ok(!db.prepare("SELECT 1 FROM sira WHERE uid='1034'").get(), "karakterini kaydeden sıradan çıktı");

console.log("\n3) Abone, hediye, ban, timeout");
await webhook("channel.subscription.new", { subscriber: { user_id: 5, username: "Abone1" }, duration: 3 });
await webhook("channel.subscription.gifts", { gifter: { user_id: 6, username: "Comert" }, giftees: [{}, {}, {}, {}] });
await webhook("moderation.banned", { banned_user: { user_id: 7, username: "Kotu" }, metadata: { created_at: "2026-12-01T10:00:00Z", expires_at: null } });
await webhook("moderation.banned", { banned_user: { user_id: 8, username: "Sakin" }, metadata: { created_at: "2026-12-01T10:00:00Z", expires_at: "2026-12-01T10:05:00Z" } });
a = await aktifler();
const bul = (tur) => a.olaylar.find((x) => x.tur === tur);
ok(bul("abone") && bul("abone").ay === 3 && bul("hediye").n === 4, "abone (3 ay) ve hediye (4) olayı");
ok(bul("ban").ad === "Kotu" && bul("timeout").sn === 300, "ban ve 5 dk timeout ayrıldı");
ok(a.olaylar.every((x) => x.oyna === x.t + OLAY.gecikme && x.id), "her olayda id ve oyna = t + 15 sn");
ok(!db.prepare("SELECT 1 FROM hareket WHERE ad_lc IN ('kotu','sakin')").get(), "ban/timeout hiçbir coin yazmadı");

console.log("\n4) Chat komutları");
db.exec("INSERT INTO karakter(uid, ad, ad_lc, json, at) VALUES ('800','Cayci','cayci','{}','x'),('801','Fakir','fakir','{}','x')");
db.exec("INSERT INTO cuzdan VALUES ('cayci', 12, 12), ('fakir', 3, 3)");
const kSay = () => db.prepare("SELECT COUNT(*) n FROM kamp_olay WHERE tur='komut'").get().n;
let k0 = kSay();
await webhook("chat.message.sent", sohbet(999, "Karaktersiz", "!dans"));
ok(kSay() === k0, "karakteri olmayanın komutu yok sayıldı");
await webhook("chat.message.sent", sohbet(800, "Cayci", "!Çay lütfen"));
ok(kSay() === k0 + 1 && db.prepare("SELECT bakiye FROM cuzdan WHERE ad_lc='cayci'").get().bakiye === 7, "!Çay: olay düştü, 5 DavCoin harcandı");
await webhook("chat.message.sent", sohbet(800, "Cayci", "!dans"));
ok(kSay() === k0 + 1, "60 sn bekleme: ikinci komut düşmedi");
await webhook("chat.message.sent", sohbet(801, "Fakir", "!cay"));
ok(kSay() === k0 + 1 && db.prepare("SELECT bakiye FROM cuzdan WHERE ad_lc='fakir'").get().bakiye === 3, "parası yetmeyen çay içemedi, bakiye eksiye düşmedi");
db.exec("UPDATE komut_son SET t=0");
await Promise.all([1, 2, 3].map(() => webhook("chat.message.sent", sohbet(800, "Cayci", "!selam"))));
ok(kSay() === k0 + 2, "aynı anda 3 komut → 1 olay");
await webhook("chat.message.sent", sohbet(800, "Cayci", "selam millet")); ok(kSay() === k0 + 2, "normal mesaj olay değil");
{ const eski = Date.now() - 21 * 60000; db.prepare("UPDATE sira SET t=? WHERE uid='999'").run(eski);
  let ak = await aktifler(); ok(!ak.sira.some((x) => x.uid === "999"), "20 dk yazmayan chat'çi sıradan (görüntüden) düştü");
  await webhook("chat.message.sent", sohbet(999, "Karaktersiz", "geri geldim")); ak = await aktifler();
  ok(ak.sira.some((x) => x.uid === "999") && db.prepare("SELECT t FROM sira WHERE uid='999'").get().t > eski, "yeni mesajla t tazelendi, tekrar görünüyor");
  const t1 = db.prepare("SELECT t FROM sira WHERE uid='999'").get().t; db.prepare("UPDATE sira SET t=? WHERE uid='999'").run(t1 - 30000);
  await webhook("chat.message.sent", sohbet(999, "Karaktersiz", "bir daha")); ok(db.prepare("SELECT t FROM sira WHERE uid='999'").get().t === t1 - 30000, "1 dk içinde ikinci mesaj D1'e yazmıyor"); }
const neg = db.prepare("SELECT SUM(miktar) t FROM hareket WHERE sebep='cay'").get().t; ok(neg === -5, "deftere -5 'cay' yazıldı (kazanılan coin'e sayılmaz)");

console.log("\n5) Aktarma (kick-oyun tüneli)");
let tr = await kampOlay(new Request("https://w/kick/tunel", { method: "POST", headers: { Authorization: "Bearer yanlis" }, body: JSON.stringify({ url: "https://abc.trycloudflare.com" }) }), env, new URL("https://w/kick/tunel"), {}, null);
ok(tr.status === 403, "yanlış anahtarla tünel kaydedilemez");
tr = await kampOlay(new Request("https://w/kick/tunel", { method: "POST", headers: { Authorization: "Bearer gizli-anahtar-123" }, body: JSON.stringify({ url: "https://kotu.example.com" }) }), env, new URL("https://w/kick/tunel"), {}, null);
ok(tr.status === 400, "trycloudflare dışı adres reddedildi");
tr = await kampOlay(new Request("https://w/kick/tunel", { method: "POST", headers: { Authorization: "Bearer gizli-anahtar-123" }, body: JSON.stringify({ url: "https://abc-def.trycloudflare.com" }) }), env, new URL("https://w/kick/tunel"), {}, null);
ok(tr.status === 200, "doğru anahtarla tünel kaydedildi");
aktarilan.length = 0; await webhook("chat.message.sent", sohbet(1, "Biri", "merhaba"));
ok(aktarilan.length === 1 && aktarilan[0].u === "https://abc-def.trycloudflare.com/kick/webhook" && aktarilan[0].h["Kick-Event-Signature"] && aktarilan[0].h["X-Davolta-Aktarma"] === "1", "Kick'ten gelen tünele aynen aktarıldı (imza başlığıyla)");
aktarilan.length = 0; await webhook("chat.message.sent", sohbet(1, "Biri", "geri"), { ek: { "X-Davolta-Aktarma": "1" } });
ok(aktarilan.length === 0, "kick-oyun'dan gelen geri aktarılmadı (döngü yok)");

console.log("\n6) Yönetici deneme olayı");
const dene = async (kim, b) => (await kampOlay(new Request("https://w/kamp/deneme", { method: "POST", headers: { Origin: "https://davoltamedia.com", Authorization: "Bearer " + kim }, body: JSON.stringify(b) }), env, new URL("https://w/kamp/deneme"), H, null)).json();
ok((await dene("ali", { tur: "ban", ad: "x" })).err === "yetki", "izleyici deneme olayı gönderemez");
ok((await dene("yon", { tur: "komut", ad: "Davoltaa", komut: "balik" })).ok, "yönetici deneme olayı gönderdi");
a = await aktifler(); const so = a.olaylar[0]; ok(so.tur === "komut" && so.komut === "balik" && so.deneme === true, "deneme olayı işaretli akışta");
ok((await dene("yon", { tur: "uydurma" })).err === "tur", "bilinmeyen tür reddedildi");
console.log(hata ? `\n✗ ${hata} test başarısız` : "\n✓ hepsi geçti");
process.exit(hata ? 1 : 0);

// Kick sadakat ödülleri testleri: kapalıyken etkisiz, token şifreleme/yenileme, ödül kurulumu, kullanım işleme. Sahte Kick API + sahte D1.
// Çalıştır: node giris/tests/odul_test.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const al = (f) => import(pathToFileURL(path.join(KOK, f)).href);
const { kampOlay } = await al("kamp_olay.js");
const { odulHttp, tokSakla, yayinciTok, odulKur, ODULLER, ODUL_COIN } = await al("odul.js");
let hata = 0;
const ok = (k, ad, ek = "") => { console.log((k ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!k) hata++; };
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(path.join(KOK, "schema.sql"), "utf8"));
const DB = { prepare(sql) { const st = db.prepare(sql); let a = [];
  const o = { bind(...x) { a = x; return o; }, run: async () => { const r = st.run(...a); return { meta: { changes: r.changes } }; },
    all: async () => ({ results: st.all(...a) }), first: async (c) => { const r = st.get(...a); return r ? (c ? r[c] : r) : null; } }; return o; } };
const kv = new Map();
const env = { DB, RENK: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => kv.set(k, v) }, SESSION_SECRET: "gizli", KICK_CLIENT_ID: "c", KICK_CLIENT_SECRET: "s", ODUL_AKTIF: "" };
const store = new Map();
globalThis.caches = { default: { match: async () => null, put: async () => {}, delete: async () => {} } };
const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const PEM = publicKey.export({ type: "spki", format: "pem" });
const kickCagri = []; let kickId = 0, yenileSay = 0;
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  if (u.includes("/public-key")) return new Response(JSON.stringify({ data: { public_key: PEM } }));
  if (u.includes("id.kick.com/oauth/token")) { yenileSay++; return new Response(JSON.stringify({ access_token: "yeni-erisim", refresh_token: "yeni-yenile", expires_in: 3600 })); }
  const govde = o.body ? JSON.parse(o.body) : null; kickCagri.push({ u, m: o.method || "GET", govde, auth: (o.headers || {}).Authorization });
  if (u.endsWith("/channels/rewards") && o.method === "POST") return new Response(JSON.stringify({ data: { id: "R" + (++kickId), ...govde } }));
  if (u.includes("/channels/rewards/") && o.method === "PATCH") return new Response(JSON.stringify({ data: { id: u.split("/").pop(), ...govde } }));
  return new Response(JSON.stringify({ data: [] }));
};
let n = 0;
const webhook = async (d) => {
  const govde = JSON.stringify(d), mid = "m" + (++n), ts = new Date().toISOString();
  const imza = crypto.sign("sha256", Buffer.from(`${mid}.${ts}.${govde}`), privateKey).toString("base64");
  const req = new Request("https://w/kick/webhook", { method: "POST", headers: { "Kick-Event-Message-Id": mid, "Kick-Event-Message-Timestamp": ts, "Kick-Event-Signature": imza, "Kick-Event-Type": "channel.reward.redemption.updated" }, body: govde });
  return (await kampOlay(req, env, new URL(req.url), {}, null)).status;
};
const red = (id, rid, durum = "pending", ad = "Ali", girdi = "") => ({ id, status: durum, user_input: girdi, reward: { id: rid, title: "x", cost: 1 }, redeemer: { user_id: 1, username: ad } });
const H = { verify: async (t) => ({ yon: { id: 84788537, n: "Davoltaa" }, ali: { id: 1, n: "Ali" } })[t] || null, cors: () => ({}), okOrigin: () => true, adminId: "84788537" };
const imza = { bilet: async (p) => "B" + JSON.stringify(p), dogrula: async (b) => (b.startsWith("B") ? JSON.parse(b.slice(1)) : null), basla: async (s) => new Response(null, { status: 302, headers: { Location: "https://id.kick.com/oauth/authorize?scope=" + encodeURIComponent(s) } }) };
const http = async (kim, yol, yontem = "POST") => (await odulHttp(new Request("https://w" + yol, { method: yontem, headers: { Origin: "https://davoltamedia.com", ...(kim ? { Authorization: "Bearer " + kim } : {}) } }), env, new URL("https://w" + yol), H, imza));
const olay = () => db.prepare("SELECT tur, ad, ek FROM kamp_olay ORDER BY id DESC").get();

console.log("\n1) Kapalıyken (ODUL_AKTIF yok) hiçbir şey çalışmaz");
ok((await http("yon", "/odul/kur")).status === 404, "/odul/kur 404");
db.exec("INSERT INTO odul VALUES ('havai','RX',500)");
await webhook(red("K0", "RX")); ok(!olay(), "webhook ödül olayı yok sayıldı");
db.exec("DELETE FROM odul"); env.ODUL_AKTIF = "1";

console.log("\n2) Yayıncı bağlama ve token");
ok((await http("ali", "/yayinci/bagla")).status === 403, "izleyici yetki veremez");
const bj = await (await http("yon", "/yayinci/bagla")).json(); ok(bj.ok && bj.url.includes("/yayinci/basla?b="), "yönetici kısa ömürlü bilet aldı");
const bas = await odulHttp(new Request(bj.url), env, new URL(bj.url), H, imza);
ok(bas.status === 302 && decodeURIComponent(bas.headers.get("Location")).includes("channel:rewards:write"), "bilet → Kick yetki sayfası (ödül kapsamlarıyla)");
ok((await odulHttp(new Request("https://w/yayinci/basla?b=sahte"), env, new URL("https://w/yayinci/basla?b=sahte"), H, imza)).status === 400, "sahte bilet reddedildi");
await tokSakla(env, { access_token: "erisim-1", refresh_token: "yenile-1", expires_in: 3600, scope: "channel:rewards:write" });
ok(!kv.get("yayinci_tok").includes("erisim-1") && !kv.get("yayinci_tok").includes("yenile-1"), "token KV'de şifreli (düz metin yok)");
ok((await yayinciTok(env)) === "erisim-1" && yenileSay === 0, "geçerli token şifre çözülüp kullanıldı");
await tokSakla(env, { access_token: "eski", refresh_token: "yenile-1", expires_in: 1 }); const _gn = Date.now; Date.now = () => _gn() + 5 * 60000;
ok((await yayinciTok(env)) === "yeni-erisim" && yenileSay === 1, "süresi dolan token refresh_token ile yenilendi"); Date.now = _gn;
const yanlis = { ...env, SESSION_SECRET: "baska" }; ok((await yayinciTok(yanlis)) === null, "farklı anahtarla çözülemez");

console.log("\n3) Ödülleri kur (idempotent)");
let j = await (await http("yon", "/odul/kur")).json();
ok(j.ok && j.sonuc.every((x) => x.endsWith(":ok")) && db.prepare("SELECT COUNT(*) n FROM odul").get().n === ODULLER.length, `${ODULLER.length} ödül Kick'te oluşturuldu`, j.sonuc.join(","));
const duy = kickCagri.find((x) => x.govde && x.govde.title.includes("duyuru"));
ok(duy.govde.is_user_input_required && duy.govde.should_redemptions_skip_request_queue === false, "duyuru: metinli + moderatör kuyruğu");
ok(kickCagri.every((x) => x.auth === "Bearer yeni-erisim"), "Kick çağrıları yayıncı token'ıyla");
kickCagri.length = 0; j = await (await http("yon", "/odul/kur")).json();
ok(kickCagri.every((x) => x.m === "PATCH") && db.prepare("SELECT COUNT(*) n FROM odul").get().n === ODULLER.length, "ikinci kurulum: yeni ödül değil, güncelleme (PATCH)");
const ID = Object.fromEntries(db.prepare("SELECT kod, kick_id FROM odul").all().map((r) => [r.kod, r.kick_id]));

console.log("\n4) Kullanım → kamp olayı + Kick'te kabul/ret");
kickCagri.length = 0;
await webhook(red("K1", ID.havai)); let o = olay();
ok(o && o.tur === "odul" && JSON.parse(o.ek).kod === "havai" && o.ad === "Ali", "havai fişek olayı kampa düştü");
ok(kickCagri.some((x) => x.u.endsWith("/redemptions/accept") && x.govde.ids[0] === "K1"), "Kick'te kabul edildi");
await webhook(red("K1", ID.havai)); ok(db.prepare("SELECT COUNT(*) n FROM kamp_olay WHERE tur='odul'").get().n === 1, "aynı kullanım tekrar gelirse işlenmez");
await webhook(red("K2", "BASKA_ODUL")); ok(db.prepare("SELECT COUNT(*) n FROM odul_kullanim").get().n === 1, "yayıncının kendi elle kurduğu ödüle dokunulmaz");
await webhook(red("K3", ID.tac)); ok(JSON.parse(olay().ek).sn === 600, "taç: 10 dk");
kickCagri.length = 0;
await webhook(red("K4", ID.duyuru, "pending", "Ali", "selam kamp https://kotu.link")); ok(!kickCagri.length && JSON.parse(olay().ek).kod !== "duyuru", "duyuru 'pending' iken bekler (moderatör onayı)");
await webhook(red("K4", ID.duyuru, "accepted", "Ali", "selam kamp https://kotu.link www.x.com")); const dj = JSON.parse(olay().ek);
ok(dj.kod === "duyuru" && dj.metin === "selam kamp" && !kickCagri.length, "onaylanınca balon çıktı, link temizlendi, tekrar kabul çağrısı yok", dj.metin);
await webhook(red("K5", ID.duyuru, "accepted", "Ali", "https://sadece.link")); ok(db.prepare("SELECT durum FROM odul_kullanim WHERE id='K5'").get().durum === "red", "boş kalan duyuru gösterilmedi");

console.log("\n5) Sadakat puanı → DavCoin: kademeler, günlük toplam 3, ret = iade");
const bak = () => (db.prepare("SELECT bakiye FROM cuzdan WHERE ad_lc='ali'").get() || { bakiye: 0 }).bakiye;
const reddedildi = (id) => kickCagri.some((x) => x.u.endsWith("/redemptions/reject") && x.govde.ids[0] === id);
const kabul = (id) => kickCagri.some((x) => x.u.endsWith("/redemptions/accept") && x.govde.ids[0] === id);
ok(JSON.stringify(ODUL_COIN.kademe.map((k) => [k.puan, k.coin])) === "[[2000,200],[5000,550],[20000,2400]]" && ODUL_COIN.gunluk === 3, "kademeler 2000→200, 5000→550, 20000→2400; günde 3");
kickCagri.length = 0; await http("yon", "/odul/kur");
const dc = kickCagri.find((x) => x.govde && x.govde.cost === 2000 && x.govde.title.includes("200 DavCoin"));
ok(dc && dc.m === "PATCH" && dc.u.endsWith("/" + ID.davcoin), "eski 'davcoin' ödülü aynı Kick ödülünde 2.000 → 200 kademesine güncellenir");
kickCagri.length = 0;
await webhook(red("K6", ID.davcoin, "pending", "Ali")); ok(bak() === 200 && kabul("K6"), "2.000 puan → +200, Kick'te kabul");
await webhook(red("K6", ID.davcoin, "pending", "Ali")); ok(bak() === 200, "aynı kullanım tekrar gelirse ikinci kez coin yazılmaz");
await webhook(red("K7", ID.davcoin5, "pending", "Ali")); ok(bak() === 750, "5.000 puan → +550 (%10 bonus)");
await webhook(red("K8", ID.davcoin20, "pending", "Ali")); ok(bak() === 3150, "20.000 puan → +2.400 (%20 bonus)");
const ol = JSON.parse(olay().ek); ok(ol.kod === "davcoin" && ol.coin === 2400, "kamp/OBS balonu: +2400 DavCoin");
await webhook(red("K9", ID.davcoin, "pending", "Ali")); ok(bak() === 3150 && reddedildi("K9"), "aynı gün 4. çevirme: coin yok, Kick'te reddedildi (puan iade)");
await webhook({ ...red("K10", ID.davcoin, "pending", "Veli"), redeemer: { user_id: 2, username: "Veli" } }); ok((db.prepare("SELECT bakiye FROM cuzdan WHERE ad_lc='veli'").get() || {}).bakiye === 200, "tavan kişi başı: başkası çevirebilir");
db.exec("UPDATE odul_kullanim SET gun='2000-01-01'");   // dünkü çevirmeler
await webhook(red("K11", ID.davcoin5, "pending", "Ali")); ok(bak() === 3700, "ertesi gün tavan sıfırlanır");
await webhook({ ...red("K12", ID.davcoin, "pending", "Ali"), redeemer: { username: "" } }); ok(reddedildi("K12") && !db.prepare("SELECT 1 FROM odul_kullanim WHERE id='K12'").get(), "kişi tanınmazsa reddedilir");
await webhook({ ...red("K13", ID.davcoin, "pending", "Ali"), redeemer: { username: "Ali" } }); ok(reddedildi("K13") && bak() === 3700, "kullanıcı id'si yoksa reddedilir");
const d = await (await http("yon", "/odul/durum", "GET")).json(); ok(d.ok && d.bagli && d.kurulu.length === ODULLER.length && d.son.length >= 5, "yönetim durumu");
console.log(hata ? `\n✗ ${hata} test başarısız` : "\n✓ hepsi geçti");
process.exit(hata ? 1 : 0);

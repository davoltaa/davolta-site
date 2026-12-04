// Davolta Bot testleri: komutlar, değişkenler, şarkı isteği, AI, moderasyon, zamanlı mesaj, ana şalter, sohbete yazma.
// Çalıştır: node giris/tests/bot_test.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const al = (f) => import(pathToFileURL(path.join(KOK, f)).href);
let hata = 0;
const ok = (k, ad, ek = "") => { console.log((k ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!k) hata++; };
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(path.join(KOK, "schema.sql"), "utf8"));
const DB = { prepare(sql) { const st = db.prepare(sql); let a = [];
  const o = { bind(...x) { a = x; return o; }, run: async () => { const r = st.run(...a); return { meta: { changes: r.changes } }; },
    all: async () => ({ results: st.all(...a) }), first: async (c) => { const r = st.get(...a); return r ? (c ? r[c] : r) : null; } }; return o; } };
const kv = new Map();
const gidenler = [], silinen = [], susturulan = [];
let SIMDI = Date.parse("2026-12-05T19:00:00Z"); Date.now = () => SIMDI;
globalThis.fetch = async (u, o = {}) => {
  u = String(u);
  if (u.includes("youtube.com/oembed")) return u.includes("YOKVIDEO000") ? new Response("", { status: 404 }) : new Response(JSON.stringify({ title: "Test Şarkısı" }));
  if (u.endsWith("/public/v1/chat") && o.method === "POST") { gidenler.push(JSON.parse(o.body)); return new Response("{}"); }
  if (u.includes("/public/v1/chat/") && o.method === "DELETE") { silinen.push(u); return new Response("{}"); }
  if (u.includes("/moderation/bans")) { susturulan.push(JSON.parse(o.body)); return new Response("{}"); }
  return new Response("{}");
};
const env = { DB, ADMIN_ID: "84788537", SESSION_SECRET: "test-gizli", RENK: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => kv.set(k, v) },
  AI: { run: async (m, x) => ({ response: "Merhaba " + x.messages[1].content.length + " harflik soru!" }) } };
const { botMesaj, botCron, botOlay, ayarOku, ytId } = await al("bot.js");
const { tokSakla } = await al("odul.js");
const msg = (ad, content, rozet = [], uid = 5) => ({ message_id: "m-" + Math.random(), sender: { user_id: uid, username: ad, identity: { badges: rozet.map((type) => ({ type })) } }, content });
const ayarKoy = async (f) => { const a = await ayarOku(env, true); f(a); db.prepare("UPDATE bot_ayar SET v=? WHERE k='ayar'").run(JSON.stringify(a)); await ayarOku(env, true); };
db.prepare("INSERT INTO yayin(bas, son_canli, zirve) VALUES (?,?,0)").run(SIMDI - 75 * 60000, SIMDI);

console.log("\n1) Ana şalter kapalı (varsayılan): hiçbir şey yazılmaz");
let c = await botMesaj(env, msg("Ali", "!süre"));
ok(c && c.includes("1 saat 15 dakika"), "!süre cevabı üretildi", c);
ok(gidenler.length === 0 && db.prepare("SELECT COUNT(*) n FROM bot_log WHERE tur='kapali'").get().n === 1, "şalter kapalı → sohbete gitmedi, sadece kayıt");

console.log("\n2) Özel komut + değişkenler + bekleme");
db.prepare("INSERT INTO bot_komut(ad, yanit, seviye, bekleme) VALUES ('!dc', 'Discord: discord.gg/x · selam {kullanici} → {hedef}', 'herkes', 30)").run();
c = await botMesaj(env, msg("Ali", "!dc @Veli")); ok(c === "Discord: discord.gg/x · selam Ali → Veli", "değişkenler dolduruldu", c);
c = await botMesaj(env, msg("Ali", "!dc")); ok(c === null, "30 sn bekleme: ikinci kullanım sessiz");
SIMDI += 31000; c = await botMesaj(env, msg("Ali", "!dc")); ok(c && c.includes("Ali → Ali"), "bekleme bitince tekrar çalışır");
db.prepare("INSERT INTO bot_komut(ad, yanit, seviye) VALUES ('!gizli', 'mod komutu', 'mod')").run();
ok((await botMesaj(env, msg("Ali", "!gizli"))) === null && (await botMesaj(env, msg("Mod", "!gizli", ["moderator"]))) === "mod komutu", "mod komutunu sadece mod kullanır");

console.log("\n3) Şarkı isteği");
ok(ytId("https://youtu.be/dQw4w9WgXcQ") === "dQw4w9WgXcQ" && ytId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3") === "dQw4w9WgXcQ" && ytId("https://www.youtube.com/shorts/dQw4w9WgXcQ") === "dQw4w9WgXcQ" && ytId("selam") === null, "YouTube link çözümü");
c = await botMesaj(env, msg("Ali", "!sr https://youtu.be/dQw4w9WgXcQ")); ok(c && c.includes("Sıraya eklendi (#1): Test Şarkısı"), "!sr eklendi", c);
await botMesaj(env, msg("Ali", "!sr https://youtu.be/aaaaaaaaaaa"));
c = await botMesaj(env, msg("Ali", "!sr https://youtu.be/bbbbbbbbbbb")); ok(c && c.includes("zaten 2"), "kişi başı en fazla 2 şarkı", c);
c = await botMesaj(env, msg("Veli", "!sr https://youtu.be/YOKVIDEO000")); ok(c && c.includes("bulunamadı"), "olmayan video reddedildi", c);
c = await botMesaj(env, msg("Veli", "!sr naber")); ok(c && c.includes("Kullanım"), "link değilse kullanım bilgisi");
ok((await botMesaj(env, msg("Ali", "!skip"))) === null, "!skip sadece mod");

console.log("\n4) AI");
c = await botMesaj(env, msg("Ali", "!ai nasılsın")); ok(c && c.startsWith("🤖 Merhaba 8"), "AI cevap verdi", c);
c = await botMesaj(env, msg("Ali", "!ai tekrar")); ok(c === null, "kişi başı 60 sn bekleme");
SIMDI += 61000; ok((await botMesaj(env, msg("Ali", "!ai tekrar"))) !== null, "60 sn sonra tekrar sorabilir");

console.log("\n5) Moderasyon (kapalıyken dokunmaz, açınca siler + susturur; mod/VIP muaf)");
ok((await botMesaj(env, msg("Spam", "bedava coin bitly.com/xyz"))) === null, "link filtresi kapalı → dokunulmaz");
await ayarKoy((a) => { a.mod.link = true; a.mod.kelime = ["kumar"]; a.mod.buyukHarf = true; a.mod.sureDk = 5; });
ok((await botMesaj(env, msg("Spam", "bedava coin bitly.com/xyz"))) === "[moderasyon: link]", "izinsiz link yakalandı");
ok((await botMesaj(env, msg("Ali", "siteye bak davoltamedia.com/kamp"))) === null, "izinli site (davoltamedia.com) serbest");
ok((await botMesaj(env, msg("Mod", "bitly.com/abc", ["moderator"]))) === null && (await botMesaj(env, msg("Vip", "bitly.com/abc", ["vip"]))) === null, "mod ve VIP muaf");
ok((await botMesaj(env, msg("Ali", "KUMAR siteleri"))) === "[moderasyon: yasaklı kelime]", "yasaklı kelime (büyük/küçük harf fark etmez)");
ok((await botMesaj(env, msg("Ali", "BUNU NEDEN YAPIYORSUN ABİ YA"))) === "[moderasyon: büyük harf]", "büyük harf filtresi");
ok(silinen.length === 0 && susturulan.length === 0, "şalter kapalıyken silme/susturma yapılmadı (sadece kayıt)");

console.log("\n6) Şalter açık + yetki: sohbete yazar, siler, susturur");
await tokSakla(env, { access_token: "tok", refresh_token: "r", expires_in: 3600, scope: "chat:write moderation:ban moderation:chat_message:manage" });
await ayarKoy((a) => { a.aktif = true; });
SIMDI += 10000; c = await botMesaj(env, msg("Ali", "!dc"));
ok(gidenler.length === 1 && gidenler[0].content.startsWith("Discord") && gidenler[0].type === "user" && gidenler[0].broadcaster_user_id === 84788537 && gidenler[0].reply_to_message_id, "cevap Kick'e gönderildi (yanıt olarak)", JSON.stringify(gidenler[0]));
await botMesaj(env, msg("Spam", "bitly.com/xyz", [], 99));
ok(silinen.length === 1 && susturulan.length === 1 && susturulan[0].user_id === 99 && susturulan[0].duration === 5, "spam silindi ve 5 dk susturuldu");
await botOlay(env, "takip", "YeniKisi"); ok(gidenler.at(-1).content.includes("YeniKisi takip ettiğin için"), "takip teşekkürü");
await botOlay(env, "hediye", "Comert", 5); ok(gidenler.at(-1).content.includes("Comert 5 abonelik"), "hediye abonelik teşekkürü");

console.log("\n7) Zamanlı mesaj (süre dolmalı + sohbet aktif olmalı)");
db.prepare("INSERT INTO bot_zaman(mesaj, dk, min_mesaj, son_t, son_mesaj) VALUES ('Takip etmeyi unutma!', 15, 5, ?, 0)").run(SIMDI);
const once = gidenler.length;
SIMDI += 16 * 60000; db.prepare("UPDATE bot_sayac SET v=2 WHERE k='mesaj'").run(); await botCron(env);
ok(gidenler.length === once, "sohbet sessizse (2 mesaj < 5) gönderilmez");
db.prepare("UPDATE bot_sayac SET v=50 WHERE k='mesaj'").run(); await botCron(env);
ok(gidenler.length === once + 1 && gidenler.at(-1).content === "Takip etmeyi unutma!", "süre doldu + sohbet aktif → gönderildi");
await botCron(env); ok(gidenler.length === once + 1, "hemen tekrar gönderilmez");

console.log("\n8) Dakikalık gönderim sınırı");
for (let i = 0; i < 25; i++) await botOlay(env, "takip", "K" + i);
ok(db.prepare("SELECT COUNT(*) n FROM bot_log WHERE tur='giden' AND t > ?").get(SIMDI - 60000).n <= 20, "dakikada en çok 20 mesaj");

console.log(hata ? `\n✗ ${hata} test başarısız` : "\n✓ hepsi geçti");
process.exit(hata ? 1 : 0);

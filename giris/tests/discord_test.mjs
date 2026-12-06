// Discord bağlama + Kick abonesine otomatik rol testleri. Gerçek discord.js/kamp_olay.js + sahte D1 (node:sqlite) + sahte Discord/Kick.
// Çalıştır: node giris/tests/discord_test.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const al = (f) => import(pathToFileURL(path.join(KOK, f)).href);
const { discordHttp, dcCron, dcYayin, aboneKaydet, DC } = await al("discord.js");
const { kampOlay } = await al("kamp_olay.js");
let hata = 0;
const ok = (k, ad, ek = "") => { console.log((k ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!k) hata++; };
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(path.join(KOK, "schema.sql"), "utf8"));
const DB = { prepare(sql) { const st = db.prepare(sql); let a = [];
  const o = { bind(...x) { a = x; return o; }, run: async () => { const r = st.run(...a); return { meta: { changes: r.changes } }; },
    all: async () => ({ results: st.all(...a) }), first: async (c) => { const r = st.get(...a); return r ? (c ? r[c] : r) : null; } }; return o; } };
const kv = new Map(); const RENK = { get: async (k) => kv.get(k) ?? null, put: async (k, v) => kv.set(k, v) };
const AYAR = { DISCORD_CLIENT_ID: "111", DISCORD_CLIENT_SECRET: "gizli", DISCORD_BOT_TOKEN: "bot-gizli", DISCORD_GUILD_ID: "900", DISCORD_ABONE_ROL: "777", DISCORD_YAYIN_KANAL: "555", DISCORD_YAYIN_ROL: "666" };
const env = { DB, RENK, ...AYAR };
globalThis.caches = { default: { match: async () => null, put: async () => {}, delete: async () => {} } };

// Sahte imza (worker.js'deki sign/verify yerine basit JSON + süre)
const imzala = async (o) => "imz." + Buffer.from(JSON.stringify(o)).toString("base64url");
const imzaCoz = async (t) => { if (!String(t).startsWith("imz.")) return null; try { const o = JSON.parse(Buffer.from(t.slice(4), "base64url").toString()); return o.exp && o.exp < Date.now() / 1000 ? null : o; } catch { return null; } };
const OT = { ali: { id: 1, n: "Ali" }, veli: { id: 2, n: "Veli" }, yon: { id: 84788537, n: "Davoltaa" } };
const H = { verify: async (t) => OT[t] || null, cors: () => ({}), okOrigin: (o) => o === "https://davoltamedia.com", adminId: "84788537", imzala, imzaCoz };

// Sahte Discord: kim hangi rolde, kim sunucuda
const DISC = { kullanici: { kodA: { id: "10001", username: "ali_dc" }, kodV: { id: "10002", username: "veli_dc" }, kodA2: { id: "10003", username: "ali_ikinci" } },
  uye: new Set(["10002"]), rol: new Set(), cagri: [], iptal: 0, mesaj: [] };
const PEM = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
globalThis.fetch = async (u, o = {}) => {
  u = String(u); const m = o.method || "GET";
  if (u.includes("/public-key")) return new Response(JSON.stringify({ data: { public_key: PEM.publicKey.export({ type: "spki", format: "pem" }) } }));
  if (!u.startsWith("https://discord.com/api/v10")) return new Response("ok");
  const y = u.slice("https://discord.com/api/v10".length);
  DISC.cagri.push(m + " " + y);
  if (y === "/oauth2/token") { const code = new URLSearchParams(o.body).get("code"); return DISC.kullanici[code] ? new Response(JSON.stringify({ access_token: "at-" + code })) : new Response("{}", { status: 400 }); }
  if (y === "/oauth2/token/revoke") { DISC.iptal++; return new Response("{}"); }
  if (y === "/users/@me") { const code = String(o.headers.Authorization).replace("Bearer at-", ""); return new Response(JSON.stringify(DISC.kullanici[code])); }
  let r;
  if ((r = y.match(/^\/guilds\/900\/members\/(\d+)$/)) && m === "PUT") {
    if (o.headers.Authorization !== "Bot bot-gizli") return new Response("{}", { status: 401 });
    if (DISC.uye.has(r[1])) return new Response(null, { status: 204 });
    DISC.uye.add(r[1]); for (const x of JSON.parse(o.body).roles || []) if (x === "777") DISC.rol.add(r[1]);
    return new Response("{}", { status: 201 });
  }
  if ((r = y.match(/^\/guilds\/900\/members\/(\d+)\/roles\/777$/))) {
    if (!DISC.uye.has(r[1])) return new Response("{}", { status: 404 });
    m === "PUT" ? DISC.rol.add(r[1]) : DISC.rol.delete(r[1]); return new Response(null, { status: 204 });
  }
  if (y === "/channels/555/messages" && m === "POST") { DISC.mesaj.push(JSON.parse(o.body)); return new Response("{}"); }
  return new Response("{}", { status: 404 });
};
const istek = (yol, { tok, method = "GET", body, cookie, origin = "https://davoltamedia.com" } = {}) => {
  const req = new Request("https://w" + yol, { method, headers: { ...(tok ? { Authorization: "Bearer " + tok } : {}), ...(cookie ? { Cookie: cookie } : {}), Origin: origin, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  return discordHttp(req, env, new URL(req.url), H);
};
// Siteden düğmeye bas → Discord'a git → kod ile dön; sonuç hash'i döner
async function bagla(tok, code, { bozukCerez = false } = {}) {
  const b = await (await istek("/discord/bilet", { tok, method: "POST", body: { p: "/profil.html?u=x" } })).json();
  const r1 = await istek(new URL(b.url).pathname + new URL(b.url).search);
  const loc = new URL(r1.headers.get("Location")); const cer = r1.headers.get("Set-Cookie").split(";")[0];
  const r2 = await istek("/discord/donus?code=" + code + "&state=" + encodeURIComponent(loc.searchParams.get("state")), { cookie: bozukCerez ? "dg_dc=baska" : cer });
  return { loc, sonuc: r2.headers.get("Location") };
}
const satir = (k) => db.prepare("SELECT * FROM discord_bag WHERE kick_id=?").get(String(k));

console.log("\n1) Kapılar");
ok((await istek("/discord/bilet", { method: "POST" })).status === 401, "girişsiz bilet → 401");
ok((await istek("/discord/bilet", { tok: "ali", method: "POST", origin: "https://kotu.site" })).status === 403, "başka siteden bilet → 403");
delete env.DISCORD_BOT_TOKEN;
ok((await istek("/discord/bilet", { tok: "ali", method: "POST" })).status === 503, "Discord ayarlanmamışken → 503 (kapalı)");
ok((await (await istek("/discord/durum", { tok: "ali" })).json()).ayarli === false, "durum: ayarli=false");
env.DISCORD_BOT_TOKEN = AYAR.DISCORD_BOT_TOKEN;
ok((await istek("/discord/bagla?b=sahte")).headers.get("Location").endsWith("#discord=hata"), "sahte biletle bagla → hata");

console.log("\n2) Abone olmayan bağlar");
let r = await bagla("ali", "kodA");
ok(r.loc.origin === "https://discord.com" && r.loc.searchParams.get("scope") === "identify guilds.join" && r.loc.searchParams.get("redirect_uri") === "https://w/discord/donus", "Discord onay ekranına gitti (e-posta izni yok)", r.loc.searchParams.get("scope"));
ok(r.sonuc === "https://davoltamedia.com/profil.html?u=x#discord=ok", "siteye geri döndü: ok", r.sonuc);
ok(satir(1) && satir(1).discord_id === "10001" && satir(1).rol === 0, "bağ kaydedildi, rol yok");
ok(DISC.uye.has("10001") && !DISC.rol.has("10001"), "sunucuya eklendi, Abone rolü verilmedi");
ok(DISC.iptal === 1, "Discord token'ı iptal edildi (saklanmıyor)");
ok(!JSON.stringify(db.prepare("SELECT * FROM discord_bag").all()).includes("at-"), "veritabanında token yok");

console.log("\n3) Kick webhook'u ile abone olunca rol gelir");
const webhook = async (tip, d) => {
  const govde = JSON.stringify(d), mid = "m" + Math.random(), ts = new Date().toISOString();
  const imza = crypto.sign("sha256", Buffer.from(`${mid}.${ts}.${govde}`), PEM.privateKey).toString("base64");
  const req = new Request("https://w/kick/webhook", { method: "POST", headers: { "Kick-Event-Message-Id": mid, "Kick-Event-Message-Timestamp": ts, "Kick-Event-Signature": imza, "Kick-Event-Type": tip, "Content-Type": "application/json" }, body: govde });
  return (await kampOlay(req, env, new URL(req.url), {}, null)).status;
};
const ileri = new Date(Date.now() + 30 * 86400e3).toISOString();
ok(await webhook("channel.subscription.new", { subscriber: { user_id: 1, username: "Ali" }, duration: 1, created_at: new Date().toISOString(), expires_at: ileri }) === 200, "imzalı abonelik olayı kabul");
ok(DISC.rol.has("10001") && satir(1).rol === 1, "Ali'ye Abone rolü verildi");
ok(Math.abs(db.prepare("SELECT bitis FROM kick_abone WHERE uid='1'").get().bitis - Date.parse(ileri)) < 1000, "bitiş = Kick'in expires_at'i");
let d = await (await istek("/discord/durum", { tok: "ali" })).json();
ok(d.bagli && d.rol && d.abone && d.ad === "ali_dc", "durum: bağlı + abone + rol", JSON.stringify(d));

console.log("\n4) Önce abone, sonra bağlayan (zaten sunucuda)");
await webhook("channel.subscription.gifts", { gifter: { user_id: 50, username: "Comert" }, giftees: [{ user_id: 2, username: "Veli" }, { user_id: 3, username: "Ayse" }], created_at: new Date().toISOString(), expires_at: ileri });
ok(db.prepare("SELECT COUNT(*) n FROM kick_abone WHERE uid IN ('2','3')").get().n === 2, "hediye alanların ikisi de kaydedildi");
r = await bagla("veli", "kodV");
ok(r.sonuc.endsWith("#discord=abone") && DISC.rol.has("10002") && satir(2).rol === 1, "Veli bağlar bağlamaz rolü aldı", r.sonuc);

console.log("\n5) Süre bitince rol gider (cron)");
db.prepare("UPDATE kick_abone SET bitis=? WHERE uid='2'").run(Date.now() - DC.pay + 60000);
await dcCron(env);
ok(DISC.rol.has("10002"), "tolerans süresi içinde rol duruyor");
db.prepare("UPDATE kick_abone SET bitis=? WHERE uid='2'").run(Date.now() - DC.pay - 1000);
await dcCron(env);
ok(!DISC.rol.has("10002") && satir(2).rol === 0, "tolerans bitince rol alındı");
await webhook("channel.subscription.renewal", { subscriber: { user_id: 2, username: "Veli" }, duration: 2, created_at: new Date().toISOString(), expires_at: ileri });
ok(DISC.rol.has("10002") && satir(2).rol === 1, "yenileyince rol geri geldi");
// Discord geçici hata verirse cron tekrar dener
DISC.uye.delete("10001"); db.prepare("UPDATE kick_abone SET bitis=0 WHERE uid='1'").run(); await dcCron(env);
ok(satir(1).rol === 0, "sunucudan çıkmış kişinin rolü 'alındı' sayıldı");

console.log("\n6) Güvenlik");
r = await bagla("ali", "kodA", { bozukCerez: true });
ok(r.sonuc.endsWith("#discord=sure"), "çerez tutmazsa (başkasının linki) bağlanmaz", r.sonuc);
const st = await imzala({ k: "1", n: "Ali", p: "//kotu.site", o: "n1", exp: Math.floor(Date.now() / 1000) + 60 });
const r3 = await istek("/discord/donus?error=access_denied&state=" + encodeURIComponent(st), { cookie: "dg_dc=n1" });
ok(r3.headers.get("Location") === "https://davoltamedia.com/#discord=iptal", "iptal + kötü dönüş yolu → ana sayfa", r3.headers.get("Location"));
ok((await istek("/discord/liste", { tok: "ali" })).status === 403, "yönetim listesi sadece yayıncıya");

console.log("\n7) Bir Kick hesabı = bir Discord");
await webhook("channel.subscription.new", { subscriber: { user_id: 1, username: "Ali" }, duration: 1, expires_at: ileri });
DISC.uye.add("10001"); await dcCron(env);
ok(DISC.rol.has("10001"), "Ali yine abone, ilk Discord'unda rol var");
r = await bagla("ali", "kodA2");
ok(!DISC.rol.has("10001") && DISC.rol.has("10003") && satir(1).discord_id === "10003", "başka Discord bağlayınca rol eski hesaptan alınıp yenisine geçti");
ok(db.prepare("SELECT COUNT(*) n FROM discord_bag WHERE kick_id='1'").get().n === 1, "tek bağ kaldı");
ok((await (await istek("/discord/kopar", { tok: "ali", method: "POST" })).json()).ok && !satir(1) && !DISC.rol.has("10003"), "bağı koparınca rol alındı, kayıt silindi");

console.log("\n8) Elle abone (sistemden önceki aboneler)");
const yon = (b) => istek("/discord/elle", { tok: "yon", method: "POST", body: b });
ok((await yon({ ad: "Kotu Ad!", gun: 30 })).status === 400, "geçersiz ad reddedildi");
await aboneKaydet(env, "", "Ayse", 0);   // bitis 0 → varsayılan 30 gün
DISC.kullanici.kodY = { id: "10009", username: "ayse_dc" }; OT.ayse = { id: 9, n: "Ayse" };
const j = await (await yon({ ad: "Zeynep", gun: 20 })).json();
ok(j.ok && j.abone.some((x) => x.ad === "Zeynep"), "Zeynep 20 günlük eklendi");
DISC.kullanici.kodZ = { id: "10010", username: "zeynep_dc" }; OT.zey = { id: 10, n: "zeynep" };
r = await bagla("zey", "kodZ");
ok(DISC.rol.has("10010"), "elle eklenen kişi adıyla eşleşip rol aldı (büyük/küçük harf fark etmez)");
await yon({ ad: "Zeynep", gun: 0 });
ok(!DISC.rol.has("10010"), "gun=0 → abonelik bitti, rol alındı");

console.log("\n9) Yayın duyurusu");
await dcYayin(env, { title: "Phasmo gecesi", game: "Phasmophobia", kare: "https://x/k.jpg?height=360" });
const msg = DISC.mesaj[0];
ok(msg && msg.content.startsWith("<@&666>") && msg.allowed_mentions.roles[0] === "666" && msg.embeds[0].title === "Phasmo gecesi", "#yayın-bildirimi kanalına rol etiketli duyuru gitti");
ok(!JSON.stringify(msg).includes("@everyone") && msg.allowed_mentions.parse.length === 0, "rol seçiliyken @everyone etiketlenmez");
env.DISCORD_YAYIN_ROL = "everyone"; await dcYayin(env, { title: "x" });
ok(DISC.mesaj[1].content.startsWith("@everyone") && DISC.mesaj[1].allowed_mentions.parse[0] === "everyone", "\"everyone\" ayarında @everyone etiketlenir");
env.DISCORD_YAYIN_ROL = ""; await dcYayin(env, { title: "x" });
ok(!DISC.mesaj[2].content.includes("@") && DISC.mesaj[2].allowed_mentions.parse.length === 0, "boşsa kimse etiketlenmez");
delete env.DISCORD_YAYIN_KANAL; await dcYayin(env, { title: "x" });
ok(DISC.mesaj.length === 3, "kanal ayarlı değilse duyuru gitmez");

console.log(hata ? `\n✗ ${hata} hata` : "\n✓ hepsi geçti");
process.exit(hata ? 1 : 0);

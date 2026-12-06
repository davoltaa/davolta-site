// Takipçi sayacı testleri: resmî API'ler (sahte fetch), son bilinen değer, kaynak etiketi. Çalıştır: node giris/tests/takipci_test.mjs
// Ağa çıkmaz: global fetch ve caches.default sahte. Instagram/TikTok sayfası kazınmaz; sadece resmî uçlar beklenir.
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let hata = 0;
const ok = (k, ad, ek = "") => { console.log((k ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!k) hata++; };

// Sahte KV + önbellek
const kvYap = () => { const m = new Map(); return { m, get: async (k) => (m.has(k) ? m.get(k) : null), put: async (k, v) => { m.set(k, v); }, delete: async (k) => { m.delete(k); },
  list: async ({ prefix }) => ({ keys: [...m.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }) }; };
const onbellek = new Map();
globalThis.caches = { default: { match: async (r) => onbellek.get(r.url)?.clone() || null, put: async (r, res) => { onbellek.set(r.url, res.clone()); }, delete: async (r) => onbellek.delete(r.url) } };

// Sahte fetch: hangi URL'lere gidildiğini kaydeder
let istekler = [], ttRt = "rt-1";
const SAHTE = {
  igSayi: 1402, ttSayi: 271, igCalisir: true, ttCalisir: true,
};
globalThis.fetch = async (url, o = {}) => {
  const u = String(url); istekler.push(u);
  const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json" } });
  if (u.startsWith("https://kick.com/api/v2/channels/")) return json({ followers_count: 526 });
  if (u.startsWith("https://www.youtube.com/@")) return new Response('"content":"1.53K subscribers"');
  if (u.startsWith("https://graph.instagram.com/refresh_access_token")) return json({ access_token: "ig-yeni", expires_in: 5184000 });
  if (u.startsWith("https://graph.instagram.com/me")) return SAHTE.igCalisir ? json({ followers_count: SAHTE.igSayi, id: "1" }) : json({ error: { message: "x" } }, 400);
  if (u === "https://open.tiktokapis.com/v2/oauth/token/") {
    const b = new URLSearchParams(String(o.body)); if (!SAHTE.ttCalisir || b.get("refresh_token") !== ttRt) return json({ error: "invalid_grant" }, 400);
    ttRt = "rt-" + (+ttRt.slice(3) + 1); return json({ access_token: "tt-erisim", refresh_token: ttRt, expires_in: 86400 });
  }
  if (u.startsWith("https://open.tiktokapis.com/v2/user/info/")) return o.headers?.Authorization === "Bearer tt-erisim" ? json({ data: { user: { follower_count: SAHTE.ttSayi } }, error: { code: "ok" } }) : json({}, 401);
  throw new Error("beklenmeyen istek: " + u);
};

const { yonetim, takipciCek, takipciCron } = await import(pathToFileURL(path.join(KOK, "yonetim.js")).href);
const H = { verify: async (t) => (t === "yon" ? { id: "84788537" } : null), cors: () => ({}), okOrigin: (o) => o === "https://davoltamedia.com", secret: "s" };
const takipci = async (env) => { const r = await yonetim(new Request("https://w/takipci"), env, new URL("https://w/takipci"), H); return r.json(); };

console.log("\n1) Anahtar yokken: hiç kayıt olmasa da null dönmez");
{
  const env = { RENK: kvYap(), ADMIN_ID: "84788537" }; onbellek.clear(); istekler = [];
  const t = await takipciCek(env);
  ok(t.kick === 526 && t.yt === 1530, "Kick ve YouTube otomatik", JSON.stringify(t));
  ok(!("ig" in t) && !("tt" in t), "IG/TikTok anahtarsız denenmez");
  ok(!istekler.some((u) => /instagram\.com\/|tiktok\.com\/@/.test(u)), "Instagram/TikTok sayfası kazınmadı");
  const o = await takipci(env);
  ok(o.ig && o.ig.n === 1375 && o.ig.k === "tohum" && o.tt && o.tt.n === 259 && o.tt.k === "tohum", "kayıt yok -> son bilinen değer (tohum)", JSON.stringify(o));
}

console.log("\n2) Elle giriş kaydı 'elle' etiketiyle döner ve önbelleği temizler");
{
  const env = { RENK: kvYap(), ADMIN_ID: "84788537" }; onbellek.clear();
  await takipci(env); // önbelleğe tohum yazılır
  const r = await yonetim(new Request("https://w/yonetim/takipci", { method: "POST", headers: { Authorization: "Bearer yon", Origin: "https://davoltamedia.com", "Content-Type": "application/json" }, body: JSON.stringify({ d: "2026-12-05", ig: 1390, tt: 262 }) }), env, new URL("https://w/yonetim/takipci"), H);
  ok(r.status === 200, "yönetici kaydı kabul edildi");
  const o = await takipci(env);
  ok(o.ig.n === 1390 && o.ig.k === "elle" && o.ig.d === "2026-12-05", "IG elle", JSON.stringify(o.ig));
  const yok = await yonetim(new Request("https://w/yonetim/takipci", { method: "POST", headers: { Origin: "https://davoltamedia.com" }, body: "{}" }), env, new URL("https://w/yonetim/takipci"), H);
  ok(yok.status === 401, "girişsiz elle kayıt reddedildi");
}

console.log("\n3) Resmî API anahtarlarıyla: cron otomatik kaydeder, belirteçler döner");
{
  const env = { RENK: kvYap(), ADMIN_ID: "84788537", IG_TOKEN: "ig-ilk", TT_CLIENT_KEY: "ck", TT_CLIENT_SECRET: "cs", TT_REFRESH_TOKEN: "rt-1" }; onbellek.clear(); ttRt = "rt-1";
  await takipciCron(env);
  const kayit = [...env.RENK.m.entries()].find(([k]) => k.startsWith("tk:"));
  const v = JSON.parse(kayit[1]);
  ok(v.ig === 1402 && v.tt === 271 && v.src.ig === "oto" && v.src.tt === "oto", "IG ve TikTok API'den kaydedildi", kayit[1]);
  ok(env.RENK.m.get("ig:tok") === "ig-yeni", "IG belirteci yenilendi ve KV'de");
  ok(env.RENK.m.get("tt:rt") === "rt-2", "TikTok yenileme belirteci döndü ve KV'de");
  await takipciCron(env); // ikinci gün: KV'deki yeni belirteçle devam
  ok(env.RENK.m.get("tt:rt") === "rt-3", "ikinci çalıştırma KV'deki belirteci kullandı");
  const o = await takipci(env);
  ok(o.ig.k === "oto" && o.tt.k === "oto", "uç 'oto' etiketi verdi");
  // Yönetim özeti belirteçleri sızdırmaz
  const oz = await (await yonetim(new Request("https://w/yonetim/ozet", { headers: { Authorization: "Bearer yon" } }), env, new URL("https://w/yonetim/ozet"), H)).text();
  ok(oz.includes('"api":{"ig":true,"tt":true}') && !/ig-yeni|ig-ilk|rt-\d|"cs"|tt-erisim/.test(oz), "özet sadece bağlı/bağlı değil der, belirteç yok");
}

console.log("\n4) API çökerse son bilinen değer korunur");
{
  const env = { RENK: kvYap(), ADMIN_ID: "84788537", IG_TOKEN: "ig-ilk", TT_CLIENT_KEY: "ck", TT_CLIENT_SECRET: "cs", TT_REFRESH_TOKEN: "rt-x" }; onbellek.clear();
  await env.RENK.put("tk:2026-12-04", JSON.stringify({ ig: 1380, tt: 260, src: { ig: "oto", tt: "oto" } }));
  SAHTE.igCalisir = false; SAHTE.ttCalisir = false;
  const t = await takipciCek(env);
  ok(!("ig" in t) && !("tt" in t) && t.kick === 526, "çöken API kayda yazılmadı (0 ya da null değil)");
  await takipciCron(env);
  const o = await takipci(env);
  ok(o.ig.n === 1380 && o.ig.d === "2026-12-04" && o.tt.n === 260, "son bilinen değer döndü", JSON.stringify(o));
  SAHTE.igCalisir = true; SAHTE.ttCalisir = true;
}

console.log(hata ? `\n${hata} test başarısız` : "\nHepsi geçti");
process.exit(hata ? 1 : 0);

// Kick kanal sadakat puanı ödülleri → kamp. (ODUL_AKTIF=1 olmadan hiçbir uç çalışmaz; webhook olayı yok sayılır.)
//
// 1) Yayıncı yetkisi (bir kez, Davoltaa): yönetimde "Kick ödül yetkisi ver" → POST /yayinci/bagla (yönetici) → kısa ömürlü bilet
//    → GET /yayinci/basla → Kick (scope: user:read channel:rewards:read channel:rewards:write) → /callback (tx.y) → token'lar
//    AES-GCM ile şifreli KV'de ("yayinci_tok"). Dönen hesap ADMIN_ID değilse reddedilir. Süresi dolunca refresh_token ile yenilenir.
// 2) POST /odul/kur (yönetici): ODULLER listesindeki ödülleri Kick'te oluşturur/günceller (idempotent; kimlikler D1 "odul" tablosunda).
// 3) Webhook "channel.reward.redemption.updated": bizim ödülümüzse (D1'de kayıtlı) → kamp olayı + Kick'te "accepted"; olmazsa "rejected".
//    Duyuru balonu metinli olduğu için Kick'in istek kuyruğunda moderatör onayını bekler; "accepted" gelince kampta görünür.
// Kick: ödülü sadece oluşturan uygulama yönetebilir; kanal başına en fazla 50 ödül; accept/reject en fazla 25 kimlik.
import { olayYaz } from "./kamp_olay.js";

export const ODULLER = [
  { kod: "havai", title: "🎆 Kampta havai fişek", cost: 500, description: "davoltamedia.com/kamp'ta senin adınla havai fişek patlar.", renk: "#ff7a3d" },
  { kod: "cay", title: "🍵 Kampa çay ısmarla", cost: 1000, description: "Kamptaki herkes çaycıdan bir bardak çay alır, senin hesabına.", renk: "#c8833a" },
  { kod: "tac", title: "👑 Karakterime 10 dk taç", cost: 1500, description: "Kamp karakterin 10 dakika taçla dolaşır.", renk: "#ffc83d" },
  { kod: "duyuru", title: "💬 Kampa duyuru balonu", cost: 800, description: "Yazdığın kısa mesaj (en fazla 60 harf) kampta balon olarak çıkar. Moderatör onaylar.", renk: "#36e5d3", girdi: true, kuyruk: true },
  // Sadakat puanı → DavCoin (kullanıcı kararı 2 Aralık): kademeli, büyük kademe bonuslu; kişi başı günde toplam 3 çevirme.
  // Taban kur (kullanıcı kesin kararı): 2.000 puan = 200 DavCoin → 10 puan = 1 DavCoin. Eski "davcoin" ödülü (2000 → 20, günde 1) aynı Kick ödülü olarak bu temel kademeye dönüşür.
  { kod: "davcoin", title: "🪙 2.000 puan → 200 DavCoin", cost: 2000, coin: 200, description: "Sadakat puanını davoltamedia.com cüzdanına 200 DavCoin olarak çevir. Kişi başı günde toplam 3 çevirme.", renk: "#9af5ec" },
  { kod: "davcoin5", title: "🪙 5.000 puan → 550 DavCoin", cost: 5000, coin: 550, description: "Sadakat puanını davoltamedia.com cüzdanına 550 DavCoin olarak çevir (%10 bonus). Kişi başı günde toplam 3 çevirme.", renk: "#5fe0d0" },
  { kod: "davcoin20", title: "🪙 20.000 puan → 2.400 DavCoin", cost: 20000, coin: 2400, description: "Sadakat puanını davoltamedia.com cüzdanına 2.400 DavCoin olarak çevir (%20 bonus). Kişi başı günde toplam 3 çevirme.", renk: "#ffc83d" },
];
// Çevirme kademeleri (cüzdan ekranı da buradan okur) ve günlük tavan (kademe fark etmeksizin toplam)
export const ODUL_COIN = { gunluk: 3, kademe: ODULLER.filter((o) => o.coin).map((o) => ({ kod: o.kod, puan: o.cost, coin: o.coin })) };
const COIN_KOD = ODULLER.filter((o) => o.coin).map((o) => o.kod);
// chat:write + moderation:* → Davolta Bot (bot.js) sohbete yazar, mesaj siler, susturur. Eski token'da yoksa yönetimden "yetkiyi yenile".
const SCOPE_Y = "user:read channel:rewards:read channel:rewards:write chat:write moderation:ban moderation:chat_message:manage";
const API = "https://api.kick.com/public/v1";
const json = (d, cors = {}, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors } });
const trGun = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
export const odulAktif = (env) => String(env.ODUL_AKTIF || "") === "1";

// ------------------------------------------------ yayıncı token'ı: şifreli sakla, gerekince yenile
async function anahtar(env) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(env.SESSION_SECRET) + "|yayinci-token"));
  return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["encrypt", "decrypt"]);
}
const b64 = (u8) => btoa(String.fromCharCode(...u8)), ub64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export async function tokSakla(env, t) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const veri = { a: t.access_token, r: t.refresh_token, e: Date.now() + Math.max(60, (+t.expires_in || 3600) - 120) * 1000, s: t.scope || "" };
  const sifre = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await anahtar(env), new TextEncoder().encode(JSON.stringify(veri))));
  await env.RENK.put("yayinci_tok", b64(iv) + "." + b64(sifre));
}
async function tokOku(env) {
  const v = await env.RENK.get("yayinci_tok"); if (!v) return null;
  try { const [iv, s] = v.split("."); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: ub64(iv) }, await anahtar(env), ub64(s)))); } catch { return null; }
}
export async function yayinciTok(env) {
  const t = await tokOku(env); if (!t) return null;
  if (Date.now() < t.e) return t.a;
  const r = await fetch("https://id.kick.com/oauth/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: t.r, client_id: env.KICK_CLIENT_ID, client_secret: env.KICK_CLIENT_SECRET }) });
  if (!r.ok) { console.log("yayinci yenile:", r.status); return null; }
  const y = await r.json(); await tokSakla(env, { ...y, refresh_token: y.refresh_token || t.r }); return y.access_token;
}
export async function yayinciKapsam(env) { const t = await tokOku(env); return t ? t.s || "" : null; }
export const kickYayinci = async (env, yol, yontem = "GET", govde) => kick(env, yol, yontem, govde);
const kick = async (env, yol, yontem = "GET", govde) => {
  const tok = await yayinciTok(env); if (!tok) throw new Error("yetki-yok");
  return fetch(API + yol, { method: yontem, headers: { Authorization: "Bearer " + tok, Accept: "application/json", ...(govde ? { "Content-Type": "application/json" } : {}) }, body: govde ? JSON.stringify(govde) : undefined });
};

// ------------------------------------------------ ödülleri Kick'te kur/güncelle
export async function odulKur(env) {
  const var_ = Object.fromEntries(((await env.DB.prepare("SELECT kod, kick_id FROM odul").all()).results || []).map((r) => [r.kod, r.kick_id]));
  const sonuc = [];
  for (const o of ODULLER) {
    const govde = { title: o.title, cost: o.cost, description: o.description, background_color: o.renk, is_enabled: true, is_user_input_required: !!o.girdi, should_redemptions_skip_request_queue: !o.kuyruk };
    let r = var_[o.kod] ? await kick(env, "/channels/rewards/" + var_[o.kod], "PATCH", govde) : null;
    if (!r || r.status === 404) r = await kick(env, "/channels/rewards", "POST", govde);
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.data && j.data.id) { await env.DB.prepare("INSERT INTO odul(kod, kick_id, cost) VALUES (?,?,?) ON CONFLICT(kod) DO UPDATE SET kick_id=excluded.kick_id, cost=excluded.cost").bind(o.kod, j.data.id, o.cost).run(); sonuc.push(o.kod + ":ok"); }
    else sonuc.push(o.kod + ":" + r.status);
  }
  return sonuc;
}

// ------------------------------------------------ kullanım (webhook)
const duzelt = (s) => String(s || "").replace(/https?:\/\/\S+|www\.\S+/gi, "").replace(/[\u0000-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
async function karar(env, id, kabul) { try { await kick(env, "/channels/rewards/redemptions/" + (kabul ? "accept" : "reject"), "POST", { ids: [id] }); } catch (e) { console.log("odul karar:", e && e.message); } }

export async function odulIsle(env, d) {
  if (!odulAktif(env) || !d || !d.id || !d.reward) return;
  const kod = await env.DB.prepare("SELECT kod FROM odul WHERE kick_id=?").bind(String(d.reward.id)).first("kod");
  if (!kod) return;                                   // bizim ödülümüz değil (yayıncının kendi elle kurduğu ödüller)
  const o = ODULLER.find((x) => x.kod === kod); if (!o) return;
  const ad = String((d.redeemer || {}).username || "").slice(0, 40), uid = String((d.redeemer || {}).user_id || "");
  if (!ad || (o.coin && !uid)) { if (o.coin && !o.kuyruk) await karar(env, String(d.id), false); return; }   // kişi tanınmazsa çevirme reddedilir (puan iade)
  // Kuyruklu ödül (duyuru): "pending" iken moderatörü bekle; "accepted" gelince göster. Diğerleri "pending" gelince hemen işlenir.
  if (o.kuyruk ? d.status !== "accepted" : d.status !== "pending") return;
  const al = await env.DB.prepare("INSERT OR IGNORE INTO odul_kullanim(id, kod, uid, ad, t, durum, gun) VALUES (?,?,?,?,?,'isleniyor',?)").bind(String(d.id), kod, uid, ad, Date.now(), trGun()).run();
  if (!al.meta || !al.meta.changes) return;          // aynı kullanım ikinci kez gelirse yok say
  let ok = true, ek = { kod };
  if (kod === "duyuru") { const m = duzelt(d.user_input); if (m.length < 2) ok = false; else ek.metin = m; }
  if (kod === "tac") ek.sn = 600;
  if (o.coin) {
    // Günlük tavan: bugün bu kişinin reddedilmemiş çevirmeleri (işlenmekte olanlar dahil, bu hariç). Aynı anda gelen iki kullanım
    // tavanı aşamaz: ikisi de birbirini sayar (en kötü ihtimal fazladan biri reddedilir, puanı iade olur).
    const yer = COIN_KOD.map(() => "?").join(",");
    const bugun = await env.DB.prepare(`SELECT COUNT(*) n FROM odul_kullanim WHERE kod IN (${yer}) AND uid=? AND gun=? AND durum<>'red' AND id<>?`).bind(...COIN_KOD, uid, trGun(), String(d.id)).first("n");
    if (bugun >= ODUL_COIN.gunluk) ok = false;
    else {
      const lc = ad.toLowerCase();
      const h = await env.DB.prepare("INSERT OR IGNORE INTO hareket(ref, ad_lc, miktar, sebep, at) VALUES (?,?,?,?,?)").bind("odul:" + d.id, lc, o.coin, "sadakat", new Date().toISOString()).run();
      if (h.meta && h.meta.changes) await env.DB.prepare("INSERT INTO cuzdan(ad_lc, bakiye, toplam) VALUES (?,?,?) ON CONFLICT(ad_lc) DO UPDATE SET bakiye=bakiye+excluded.bakiye, toplam=toplam+excluded.toplam").bind(lc, o.coin, o.coin).run();
      ek = { kod: "davcoin", coin: o.coin };   // kamp/OBS balonu tek tür bilir: "+X DavCoin"
    }
  }
  if (ok) await olayYaz(env, "odul", ad, ek);
  await env.DB.prepare("UPDATE odul_kullanim SET durum=?, gun=? WHERE id=?").bind(ok ? "tamam" : "red", trGun(), String(d.id)).run();
  if (!o.kuyruk) await karar(env, String(d.id), ok);   // kuyruklu olanı moderatör zaten kabul etti
}

// ------------------------------------------------ HTTP: yayıncı bağlama + kurulum + durum
export async function odulHttp(req, env, url, H, imza) {
  const c = H.cors(req);
  if (!odulAktif(env)) return json({ ok: false, err: "kapali" }, c, 404);
  if (url.pathname === "/yayinci/basla" && req.method === "GET") {   // tarayıcı yönlendirmesi: bilet → Kick yetki sayfası
    const b = await imza.dogrula(url.searchParams.get("b") || "");
    if (!b || !b.yb) return new Response("Bilet geçersiz ya da süresi doldu, yönetim sayfasından tekrar dene.", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    return imza.basla(SCOPE_Y);
  }
  const s = await H.verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
  if (!H.okOrigin(req.headers.get("Origin")) || !s || !H.adminId || String(s.id) !== H.adminId) return json({ ok: false, err: "yetki" }, c, 403);
  if (url.pathname === "/yayinci/bagla" && req.method === "POST") {
    const bilet = await imza.bilet({ yb: 1, exp: Math.floor(Date.now() / 1000) + 120 });
    return json({ ok: true, url: new URL(req.url).origin + "/yayinci/basla?b=" + encodeURIComponent(bilet) }, c);
  }
  if (url.pathname === "/odul/durum" && req.method === "GET") {
    const t = await tokOku(env);
    const kurulu = ((await env.DB.prepare("SELECT kod FROM odul").all()).results || []).map((r) => r.kod);
    const son = ((await env.DB.prepare("SELECT kod, ad, t, durum FROM odul_kullanim ORDER BY t DESC LIMIT 20").all()).results || []);
    return json({ ok: true, bagli: !!t, kapsam: t ? t.s : "", kurulu, odul: ODULLER.map((o) => ({ kod: o.kod, title: o.title, cost: o.cost })), son }, c);
  }
  if (url.pathname === "/odul/kur" && req.method === "POST") {
    try { return json({ ok: true, sonuc: await odulKur(env) }, c); } catch (e) { return json({ ok: false, err: String(e && e.message) }, c, 400); }
  }
  return json({ ok: false, err: "yok" }, c, 404);
}

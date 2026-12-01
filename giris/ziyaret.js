// Ziyaret sayacı (kendi, hafif; dış servis ve çerez yok).
// POST /z  gövde (text/plain JSON): {s: sayfa, y: 1=sayfa açıldı | 0=buradayım (≈45 sn) | 2=sekme gizlendi, g: 1=giriş yapmış, r: referrer (sadece y=1)}
//   Kişi ayrımı: SHA-256(gizli anahtar + gün + IP + tarayıcı) ilk 16 baytı → günlük değişir, ham IP/UA saklanmaz.
//   Botlar (UA'ya göre), izinli origin dışı istekler, OBS/yönetim sayfaları sayılmaz.
// GET /z/durum (yalnız yönetici): canlı (son 90 sn), bugün/dün/7/30 gün tekil + görüntüleme, saatlik, günlük, kaynak, sayfa.
// Tablolar: ziyaret_canli (anlık), ziyaret_gun (günlük tekil), ziyaret_say (gün·saat·sayfa·kaynak → n). Günlük cron eski kayıtları siler.

export const ZIYARET = { canli: 90000, nabizAra: 20000, tekilGun: 35, sayGun: 400 };
const SAYFA = new Set(["ana", "kamp", "karakter", "profil", "sinema", "videolar", "links", "tahmin"]);
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp|telegram|discord|curl|wget|python|httpclient|okhttp|axios|node-fetch|go-http|java\//i;
const trSimdi = () => new Date(Date.now() + 3 * 3600e3);
const trGun = (ms = 0) => new Date(Date.now() + 3 * 3600e3 - ms).toISOString().slice(0, 10);

export function kaynakBul(r) {
  let h = "";
  try { h = new URL(String(r || "")).hostname.toLowerCase().replace(/^www\.|^m\.|^l\./, ""); } catch { return "dogrudan"; }
  if (!h) return "dogrudan";
  if (h.endsWith("davoltamedia.com")) return "ic";
  const E = [["instagram", /instagram\.com$/], ["tiktok", /tiktok\.com$/], ["youtube", /(youtube\.com|youtu\.be)$/], ["kick", /kick\.com$/],
    ["x", /(twitter\.com|x\.com|t\.co)$/], ["discord", /discord(app)?\.com$/], ["google", /^google\./], ["facebook", /(facebook\.com|fb\.com)$/], ["bing", /bing\.com$/]];
  for (const [k, re] of E) if (re.test(h) || (k === "google" && h.includes("google."))) return k;
  return h.slice(0, 40);
}

async function kimlik(env, req) {
  const ip = req.headers.get("CF-Connecting-IP") || "?", ua = (req.headers.get("User-Agent") || "").slice(0, 300);
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${env.SESSION_SECRET || "x"}|ziyaret|${trGun()}|${ip}|${ua}`));
  return [...new Uint8Array(b).slice(0, 16)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export async function ziyaret(req, env, url, H) {
  const cors = H.cors(req), J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

  if (url.pathname === "/z" && req.method === "POST") {
    const bos = new Response(null, { status: 204, headers: cors });
    const ua = req.headers.get("User-Agent") || "";
    if (!H.okOrigin(req.headers.get("Origin")) || !ua || BOT.test(ua)) return bos;
    if (H.izin && !(await H.izin(env, "RL_YAZ", "z:" + H.ip(req)))) return bos;
    const txt = await req.text(); if (txt.length > 1024) return bos;
    let b; try { b = JSON.parse(txt); } catch { return bos; }
    const s = SAYFA.has(b.s) ? b.s : null; if (!s) return bos;
    const y = +b.y, g = b.g ? 1 : 0, vid = await kimlik(env, req), now = Date.now();
    if (y === 2) { await env.DB.prepare("DELETE FROM ziyaret_canli WHERE vid=?").bind(vid).run(); return bos; }
    await env.DB.prepare("INSERT INTO ziyaret_canli(vid, sayfa, giris, t) VALUES (?,?,?,?) ON CONFLICT(vid) DO UPDATE SET sayfa=excluded.sayfa, giris=excluded.giris, t=excluded.t WHERE ziyaret_canli.t < ? OR ziyaret_canli.sayfa <> excluded.sayfa OR ziyaret_canli.giris <> excluded.giris")
      .bind(vid, s, g, now, now - ZIYARET.nabizAra).run();
    if (y === 1) {
      const gun = trGun(), saat = trSimdi().getUTCHours(), k = kaynakBul(b.r);
      await env.DB.prepare("INSERT OR IGNORE INTO ziyaret_gun(gun, vid) VALUES (?,?)").bind(gun, vid).run();
      await env.DB.prepare("INSERT INTO ziyaret_say(gun, saat, sayfa, kaynak, n) VALUES (?,?,?,?,1) ON CONFLICT(gun, saat, sayfa, kaynak) DO UPDATE SET n=n+1").bind(gun, saat, s, k).run();
    }
    return bos;
  }

  if (url.pathname === "/z/durum" && req.method === "GET") {
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const ses = tok ? await H.verify(tok) : null;
    if (!ses) return J({ ok: false, err: "giris" }, 401);
    if (!H.adminId || String(ses.id) !== H.adminId) return J({ ok: false, err: "yetki" }, 403);
    const DB = env.DB, now = Date.now(), bugun = trGun(), dun = trGun(864e5), g7 = trGun(6 * 864e5), g30 = trGun(29 * 864e5);
    const hep = async (q, ...p) => (await DB.prepare(q).bind(...p).all()).results || [];
    const canliR = await hep("SELECT sayfa, giris, COUNT(*) n FROM ziyaret_canli WHERE t > ? GROUP BY sayfa, giris", now - ZIYARET.canli);
    const canli = { toplam: 0, giris: 0, sayfa: {} };
    for (const r of canliR) { canli.toplam += r.n; if (r.giris) canli.giris += r.n; canli.sayfa[r.sayfa] = (canli.sayfa[r.sayfa] || 0) + r.n; }
    canli.kamp = canli.sayfa.kamp || 0;
    const ozet = async (bas, bit) => ({
      tekil: (await DB.prepare("SELECT COUNT(*) n FROM ziyaret_gun WHERE gun BETWEEN ? AND ?").bind(bas, bit).first("n")) || 0,
      goruntuleme: (await DB.prepare("SELECT COALESCE(SUM(n),0) n FROM ziyaret_say WHERE gun BETWEEN ? AND ?").bind(bas, bit).first("n")) || 0,
    });
    const saatlik = async (gun) => { const a = Array(24).fill(0); for (const r of await hep("SELECT saat, SUM(n) n FROM ziyaret_say WHERE gun=? GROUP BY saat", gun)) a[r.saat] = r.n; return a; };
    const gv = Object.fromEntries((await hep("SELECT gun, SUM(n) n FROM ziyaret_say WHERE gun >= ? GROUP BY gun", g30)).map((r) => [r.gun, r.n]));
    const gt = Object.fromEntries((await hep("SELECT gun, COUNT(*) n FROM ziyaret_gun WHERE gun >= ? GROUP BY gun", g30)).map((r) => [r.gun, r.n]));
    const gunluk = []; for (let i = 29; i >= 0; i--) { const d = trGun(i * 864e5); gunluk.push({ d, goruntuleme: gv[d] || 0, tekil: gt[d] || 0 }); }
    return J({
      ok: true, simdi: now, bugun, canli,
      bugunO: await ozet(bugun, bugun), dunO: await ozet(dun, dun), g7: await ozet(g7, bugun), g30: await ozet(g30, bugun),
      saatlik: { bugun: await saatlik(bugun), dun: await saatlik(dun) }, gunluk,
      kaynak: await hep("SELECT kaynak, SUM(n) n FROM ziyaret_say WHERE gun >= ? AND kaynak <> 'ic' GROUP BY kaynak ORDER BY n DESC LIMIT 15", g30),
      sayfa: await hep("SELECT sayfa, SUM(n) n FROM ziyaret_say WHERE gun >= ? GROUP BY sayfa ORDER BY n DESC", g30),
      ilk: await DB.prepare("SELECT MIN(gun) g FROM ziyaret_say").first("g"),
    });
  }
  return J({ ok: false }, 404);
}

export async function ziyaretTemizle(env) {
  await env.DB.prepare("DELETE FROM ziyaret_canli WHERE t < ?").bind(Date.now() - 3600e3).run();
  await env.DB.prepare("DELETE FROM ziyaret_gun WHERE gun < ?").bind(trGun(ZIYARET.tekilGun * 864e5)).run();
  await env.DB.prepare("DELETE FROM ziyaret_say WHERE gun < ?").bind(trGun(ZIYARET.sayGun * 864e5)).run();
}

// DavCoin ekonomisi. Kural: SADECE 1 Aralık 2026 00:00 (TR) sonrası kazanılır; geçmişe coin/parça yok.
// Cüzdan Kick adına (küçük harf) tutulur: kazanç kaynakları (sohbet, abonelik, sıralama) adla gelir.
//   GET  /coinler      (herkes) → kazanılan coin tablosu (toplam + bu ay), 5 dk önbellek
//   GET  /gunluk       (giriş) → 30 günlük ödül takvimi + kişinin ilerlemesi (bugün alındı mı, kaçıncı gün)
//   POST /gunluk       (giriş) → bugünkü ödülü al (tıklayınca; TR günü, günde bir kez). Tutarı sunucu belirler.
//   GET  /cuzdan       (giriş) → bakiye, son hareketler, dükkân (fiyatlar, setler, sahip olunanlar)
//   POST /satin-al     (giriş) → {parca:"alan:id"} ya da {set:"Aşçı"}; bakiye yeterliyse düşer, parçalar açılır
//   ekonomiCron(env)   (her sabah) → siteden günlük verileri okuyup coin yazar. Her kazanç "ref" ile bir kez yazılır.
import { KURAL } from "./karakter_kural.js";
import { ODUL_COIN, odulAktif } from "./odul.js";

export const BASLANGIC = Date.parse("2026-11-30T21:00:00Z");   // 1 Aralık 2026 00:00 TR (kullanıcı kararı: 1 Aralık yayınından itibaren)
const BASLANGIC_AY = "2026-12";   // bu ay ve sonrası tamamen başlangıçtan sonra
export const KAZANC = {
  mesaj: 1, mesajTavan: 30,        // sohbet: mesaj başına 1, günde en fazla 30
  yoklama: 10, yoklamaMin: 3,      // o gün en az 3 mesaj → +10
  izle10dk: 5,                     // yayın açıkken sitede izleme: 10 dakikada 5 (saatte 30)
  abone: 300, hediye: 150,         // abone / yeniden abone, hediye abonelik başına
  ay: [1000, 600, 400],            // ayın 1., 2., 3.'sü
  hosgeldin: 100,                  // ilk karakter kaydı
};
// Günlük ödül takvimi (kullanıcı kararı 2 Aralık): tıklayarak alınır, 30 gün boyunca artar, 7/14/21/30. gün sandık.
// Gün kaçırılırsa ceza yok: kaldığı günden devam eder (adim = toplam alınan gün). 30'dan sonra takvim başa döner.
// Ay toplamı ≈ 955 coin (eski otomatik ödül ≈ 405; dükkân fiyatları ×10 olduğu için 1 parça ≈ 3 ay ödül).
export const GUNLUK_TAKVIM = [5, 6, 7, 8, 9, 10, 50, 11, 12, 13, 14, 15, 16, 80, 17, 18, 19, 20, 21, 22, 120, 23, 24, 25, 26, 27, 28, 29, 30, 250];
export const GUNLUK_OZEL = { 7: "sandik", 14: "sandik", 21: "buyuk", 30: "efsane" };
const takvimGunu = (adim) => (adim % GUNLUK_TAKVIM.length) + 1;   // adim tane alınmışsa sıradaki gün (1..30)
const trGun = (ms) => new Date(ms + 3 * 3600e3).toISOString().slice(0, 10);   // TR takvim günü (00:00 sınırı)
// Dükkân (kullanıcı kararı 1 Aralık gecesi: bütün fiyatlar ×10, kazançlar aynı). Setler sadece komple.
export const FIYAT = {
  "sapka:kedi": 3000, "sirt:kuyruk": 3000, "sapka:tilki": 3000, "sac:ibik": 3000,
  "sapka:boynuz": 8000, "gozluk:vizor": 8000, "boyun:madalyon": 8000, "el:kalkan": 8000,
  "silah:tava": 3000, "silah:balik": 3000, "silah:semsiye": 8000, "silah:altin_terlik": 8000,   // düello silahları: sadece görünüş
};
export const SET_FIYAT = 50000;
export const SATILIK_SET = ["Aşçı", "Büyücü", "Şövalye", "Korsan"];

const SITE = "https://davoltamedia.com";
const json = (d, cors, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors } });

// Coin yaz: aynı ref ikinci kez yazılmaz. true = yeni yazıldı
export async function coinYaz(env, ad, miktar, sebep, ref) {
  const k = String(ad).toLowerCase();
  const r = await env.DB.prepare("INSERT OR IGNORE INTO hareket(ref, ad_lc, miktar, sebep, at) VALUES (?,?,?,?,?)").bind(ref, k, miktar, sebep, new Date().toISOString()).run();
  if (!r.meta || !r.meta.changes) return false;
  await env.DB.prepare("INSERT INTO cuzdan(ad_lc, bakiye, toplam) VALUES (?,?,?) ON CONFLICT(ad_lc) DO UPDATE SET bakiye=bakiye+excluded.bakiye, toplam=toplam+excluded.toplam")
    .bind(k, miktar, Math.max(0, miktar)).run();
  return true;
}

// Sitedeki "window.X = {...};" dosyasından ilk JSON değerini güvenle çıkarır (dizgi içindeki ; ve } bozmaz)
export function ilkDeger(t) {
  const i = t.indexOf("="); if (i < 0) return null;
  let j = i + 1; while (/s/.test(t[j] || "")) j++;
  if (t.startsWith("null", j)) return null;
  let derin = 0, dizgi = false, kac = false;
  for (let k = j; k < t.length; k++) {
    const ch = t[k];
    if (dizgi) { if (kac) kac = false; else if (ch === "\\") kac = true; else if (ch === '"') dizgi = false; continue; }
    if (ch === '"') dizgi = true; else if (ch === "{" || ch === "[") derin++;
    else if (ch === "}" || ch === "]") { derin--; if (derin === 0) { try { return JSON.parse(t.slice(j, k + 1)); } catch { return null; } } }
  }
  return null;
}
async function siteJs(yol) {
  const r = await fetch(SITE + "/" + yol + "?t=" + Date.now(), { headers: { "Cache-Control": "no-cache" } });
  return r.ok ? ilkDeger(await r.text()) : null;
}
// Toplam izleme dakikası (ödül parçaları için)
const izlemeEkle = (env, ad, dk) => env.DB.prepare("INSERT INTO izleme(ad_lc, dk) VALUES (?,?) ON CONFLICT(ad_lc) DO UPDATE SET dk=dk+excluded.dk").bind(String(ad).toLowerCase(), dk).run();
const durumAl = async (env, k) => JSON.parse((await env.DB.prepare("SELECT deger FROM eko WHERE anahtar=?").bind(k).first("deger")) || "null");
const durumYaz = (env, k, v) => env.DB.prepare("INSERT INTO eko(anahtar, deger) VALUES (?,?) ON CONFLICT(anahtar) DO UPDATE SET deger=excluded.deger").bind(k, JSON.stringify(v)).run();

export async function ekonomiCron(env) {
  if (Date.now() < BASLANGIC) return { atla: "baslamadi" };
  const gun = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), rapor = { gun, yazilan: 0 };
  // 1) Sohbet: mesajlar.js ay içinde birikimli. Dünkü değerden fark = son yayın(lar)ın mesajı.
  const msg = await siteJs("mesajlar.js");
  if (msg && msg.month && msg.users) {
    const anahtar = "msg:" + msg.month, onceki = await durumAl(env, anahtar);
    // Ayın ilk görüntüsü: başlangıç ayı ve sonrasıysa ay başından beri hepsi sayılır (ay 1 Aralık 00:00'da başlıyor);
    // daha eski bir ayın ilk görüntüsü sadece taban olur (geçmiş sayılmaz). Yayın gece yarısını geçse de mesajlar başladığı güne/aya yazılır, bölünmez.
    const taban = onceki || (msg.month >= BASLANGIC_AY ? {} : null);
    if (taban) {
      for (const [ad, n] of Object.entries(msg.users)) {
        const fark = (+n || 0) - (+taban[ad.toLowerCase()] || 0);
        if (fark <= 0) continue;
        if (await coinYaz(env, ad, Math.min(fark, KAZANC.mesajTavan) * KAZANC.mesaj, "sohbet", `msg:${gun}:${ad.toLowerCase()}`)) rapor.yazilan++;
        if (fark >= KAZANC.yoklamaMin && await coinYaz(env, ad, KAZANC.yoklama, "yoklama", `yok:${gun}:${ad.toLowerCase()}`)) rapor.yazilan++;
      }
    }
    await durumYaz(env, anahtar, Object.fromEntries(Object.entries(msg.users).map(([a, n]) => [a.toLowerCase(), +n || 0])));
  }
  // 2) Abonelik ve hediye: son yayın özeti (yayın başına bir kez, başlama zamanı başlangıçtan sonra olmalı)
  const sy = await siteJs("yildizlar.js");
  if (sy && sy.basladi && sy.basladi * 1000 >= BASLANGIC) {
    for (const a of sy.aboneler || []) if (a.kullanici && await coinYaz(env, a.kullanici, KAZANC.abone, "abone", `abone:${sy.basladi}:${a.kullanici.toLowerCase()}`)) rapor.yazilan++;
    for (const h of sy.abonelik_hediye_edenler || []) if (h.kullanici && await coinYaz(env, h.kullanici, KAZANC.hediye * (+h.sayi || 1), "hediye", `hediye:${sy.basladi}:${h.kullanici.toLowerCase()}`)) rapor.yazilan++;
  }
  // 3) Ayın 1-2-3'ü: rozetler.js "ay_sira" (biten aylar, sıralı). Sadece Aralık 2026 ve sonrası.
  const rz = await siteJs("rozetler.js");
  for (const [ay, l] of Object.entries((rz && rz.ay_sira) || {})) {
    if (ay < "2026-12") continue;
    for (let i = 0; i < Math.min(3, l.length); i++) if (await coinYaz(env, l[i], KAZANC.ay[i], "ayin" + (i + 1), `ay:${ay}:${String(l[i]).toLowerCase()}`)) rapor.yazilan++;
  }
  // 4a) Kick'te izleme: kick-oyun yayın sonunda aktif.js yazar (sohbette aktif dakika: her mesajdan sonra 10 dk, birleşik)
  const ak = await siteJs("aktif.js"), kickDk = {};   // bu çalışmada Kick'ten sayılan dakika (sitedekiyle çift sayılmasın)
  for (const y of (ak && ak.yayinlar) || []) {
    if (!y.yayin || Date.parse(y.basladi) < BASLANGIC) continue;
    for (const [ad, u] of Object.entries(y.users || {})) {
      const dk = Math.max(0, Math.floor(+u.aktif_dk || 0)); if (!dk) continue;
      const coin = Math.floor(dk / 10) * KAZANC.izle10dk;
      if (await coinYaz(env, ad, coin, "kick-izleme", `kizle:${y.yayin}:${ad.toLowerCase()}`)) { rapor.yazilan++; await izlemeEkle(env, ad, dk); kickDk[ad.toLowerCase()] = (kickDk[ad.toLowerCase()] || 0) + dk; }
    }
  }
  // 4b) Sitede izleme: aktif.izle_sn her 600 sn = 5 coin; kalan saniye taşınır.
  //     Aynı kişi Kick sohbetinde de aktif sayıldıysa o dakikalar düşülür: aynı süre iki kez kazandırmaz (büyük olan sayılır).
  const rows = (await env.DB.prepare("SELECT uid, ad, izle_sn FROM aktif WHERE izle_sn >= 600").all()).results || [];
  for (const r of rows) {
    const net = Math.max(0, r.izle_sn - (kickDk[String(r.ad).toLowerCase()] || 0) * 60), dilim = Math.floor(net / 600);
    await env.DB.prepare("UPDATE aktif SET izle_sn = ? WHERE uid=?").bind(net % 600, r.uid).run();
    if (!dilim) continue;
    if (await coinYaz(env, r.ad, dilim * KAZANC.izle10dk, "izleme", `izle:${gun}:${r.uid}:${Date.now()}`)) { rapor.yazilan++; await izlemeEkle(env, r.ad, dilim * 10); }
  }
  // 5) Ödül parçaları (satılmaz): izleme saati (başlangıçtan sonra) ve ayın 1-2-3'ü
  const odulVer = (ad, parca, kaynak) => env.DB.prepare("INSERT OR IGNORE INTO acik_ad(ad_lc, parca, kaynak, at) VALUES (?,?,?,?)").bind(String(ad).toLowerCase(), parca, kaynak, new Date().toISOString()).run();
  for (const [esik, parca] of [[1200, "boyun:kamp_atki"], [3000, "ust:kamp_ceket"], [6000, "sirt:efsane_pelerin"]]) {
    const r = (await env.DB.prepare("SELECT ad_lc FROM izleme WHERE dk >= ?").bind(esik).all()).results || [];
    for (const x of r) await odulVer(x.ad_lc, parca, "izleme" + esik / 60);
  }
  for (const [ay, l] of Object.entries((rz && rz.ay_sira) || {})) {
    if (ay < "2026-12") continue;
    const taclar = ["sapka:tac_altin", "sapka:tac_gumus", "sapka:tac_bronz"];
    for (let i = 0; i < 3; i++) if (l[i]) await odulVer(l[i], taclar[i], "ay:" + ay);
  }
  console.log("ekonomi:", JSON.stringify(rapor));
  return rapor;
}

export async function ekonomi(req, env, url, { verify, cors, okOrigin, secret, adminId }) {
  const c = cors(req);
  // Herkese açık kazanç tablosu (profil ve skor tablosu için): sadece KAZANILAN coin (harcama/bakiye yok). 5 dk önbellek.
  //   GET /coinler → { basladi, ay:"YYYY-MM" (TR), items: { ad_lc: [toplam_kazanilan, bu_ay_kazanilan] } }
  if (url.pathname === "/coinler" && req.method === "GET") {
    const key = new Request("https://cache.davolta/coinler"), hit = await caches.default.match(key);
    const cev = (body) => new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=120", ...c } });
    if (hit) return cev(hit.body);
    const tr = new Date(Date.now() + 3 * 3600e3), ay = tr.toISOString().slice(0, 7);
    const ayBas = new Date(Date.UTC(tr.getUTCFullYear(), tr.getUTCMonth(), 1) - 3 * 3600e3).toISOString();
    const rows = (await env.DB.prepare("SELECT ad_lc, SUM(miktar) AS t, SUM(CASE WHEN at >= ? THEN miktar ELSE 0 END) AS a FROM hareket WHERE miktar > 0 AND sebep NOT IN ('tahmin-iade','duello-iade','cekilis-iade') AND ad_lc NOT IN (SELECT ad_lc FROM kamp_ban) GROUP BY ad_lc").bind(ayBas).all()).results || [];
    const items = {}; rows.forEach((r) => { items[r.ad_lc] = [r.t | 0, r.a | 0]; });
    const bugun = trGun(Date.now()), dun = trGun(Date.now() - 864e5), seri = {};
    ((await env.DB.prepare("SELECT ad_lc, seri FROM gunluk WHERE son_gun IN (?,?)").bind(bugun, dun).all()).results || []).forEach((r) => { if (r.seri > 0) seri[r.ad_lc] = r.seri; });
    const res = new Response(JSON.stringify({ basladi: Date.now() >= BASLANGIC, baslangic: BASLANGIC, ay, items, seri }), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=300" } });
    await caches.default.put(key, res.clone());
    return cev(res.body);
  }
  const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), secret);
  if (!s || !s.id) return json({ ok: false, err: "giris" }, c, 401);
  const uid = String(s.id), ad = String(s.n).toLowerCase(), hepsi = !!adminId && uid === adminId;
  const acik = new Set(((await env.DB.prepare("SELECT parca FROM acik WHERE uid=? UNION SELECT parca FROM acik_ad WHERE ad_lc=?").bind(uid, ad).all()).results || []).map((r) => r.parca));
  const cuz = async () => (await env.DB.prepare("SELECT bakiye, toplam FROM cuzdan WHERE ad_lc=?").bind(ad).first()) || { bakiye: 0, toplam: 0 };

  // Günlük ödül (tıklayarak): istemci sadece "al" der; gün, tutar ve ilerlemeyi sunucu belirler.
  //   GET  /gunluk → { ok, takvim:[30 tutar], ozel:{gün:tür}, adim, gun (bugün alınacak/alınan gün 1..30), alindi_bugun, seri, en_uzun, bakiye }
  //   POST /gunluk → { ok, alindi:bool, miktar, gun, adim, seri, en_uzun, bakiye }  (aynı gün ikinci kez: alindi:false)
  if (url.pathname === "/gunluk") {
    const bugun = trGun(Date.now()), dun = trGun(Date.now() - 864e5);
    const oku = async () => (await env.DB.prepare("SELECT son_gun, seri, en_uzun, adim FROM gunluk WHERE uid=?").bind(uid).first()) || null;
    const durum = (g, ek = {}) => { const adim = g ? g.adim || 0 : 0, alindi = !!g && g.son_gun === bugun;
      return { ok: true, takvim: GUNLUK_TAKVIM, ozel: GUNLUK_OZEL, adim, gun: alindi ? ((adim - 1) % GUNLUK_TAKVIM.length) + 1 : takvimGunu(adim), alindi_bugun: alindi,
        seri: g && (g.son_gun === bugun || g.son_gun === dun) ? g.seri : 0, en_uzun: g ? g.en_uzun : 0, ...ek }; };
    if (req.method === "GET") return json({ ...durum(await oku()), bakiye: (await cuz()).bakiye, baslamadi: Date.now() < BASLANGIC }, c);
    if (req.method !== "POST") return json({ ok: false }, c, 405);
    if (!okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
    if (Date.now() < BASLANGIC) return json({ ok: true, alindi: false, baslamadi: true }, c);
    const g = await oku();
    if (g && g.son_gun === bugun) return json({ ...durum(g), alindi: false, miktar: 0, bakiye: (await cuz()).bakiye }, c);
    const adim = (g ? g.adim || 0 : 0) + 1, gun = takvimGunu(adim - 1), miktar = GUNLUK_TAKVIM[gun - 1];
    const seri = g && g.son_gun === dun ? g.seri + 1 : 1, enUzun = Math.max(seri, (g && g.en_uzun) || 0);
    // Önce defter (tekil ref): aynı gün iki sekme/çift tık aynı anda gelirse yalnız biri yazar
    if (!(await coinYaz(env, s.n, miktar, "gunluk", `gun:${bugun}:${uid}`))) return json({ ...durum(await oku()), alindi: false, miktar: 0, bakiye: (await cuz()).bakiye }, c);
    await env.DB.prepare(`INSERT INTO gunluk(uid, ad_lc, son_gun, seri, en_uzun, adim) VALUES (?,?,?,?,?,?)
      ON CONFLICT(uid) DO UPDATE SET ad_lc=excluded.ad_lc, son_gun=excluded.son_gun, seri=excluded.seri, en_uzun=excluded.en_uzun, adim=excluded.adim WHERE gunluk.son_gun <> excluded.son_gun`).bind(uid, ad, bugun, seri, enUzun, adim).run();
    return json({ ...durum(await oku()), alindi: true, miktar, bakiye: (await cuz()).bakiye }, c);
  }
  if (url.pathname === "/cuzdan" && req.method === "GET") {
    const son = (await env.DB.prepare("SELECT miktar, sebep, at FROM hareket WHERE ad_lc=? ORDER BY at DESC LIMIT 15").bind(ad).all()).results || [];
    const setler = SATILIK_SET.map((n) => ({ ad: n, parcalar: KURAL.setler[n] || [], fiyat: SET_FIYAT }));
    const izDk = (await env.DB.prepare("SELECT dk FROM izleme WHERE ad_lc=?").bind(ad).first("dk")) || 0;
    return json({ ok: true, ...(await cuz()), izleme_dk: izDk, son, fiyat: FIYAT, setler, acik: hepsi ? "hepsi" : [...acik], kazanc: KAZANC, baslangic: BASLANGIC, sadakat: odulAktif(env) ? ODUL_COIN : null }, c);
  }
  if (url.pathname === "/satin-al" && req.method === "POST") {
    if (!okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
    if (hepsi) return json({ ok: false, err: "zaten" }, c, 409);
    const b = await req.json().catch(() => ({}));
    let parcalar, fiyat, ref;
    if (b.set && SATILIK_SET.includes(b.set)) { parcalar = (KURAL.setler[b.set] || []).filter((p) => !acik.has(p)); fiyat = SET_FIYAT; ref = "al:set:" + b.set; }
    else if (b.parca && FIYAT[b.parca]) { parcalar = acik.has(b.parca) ? [] : [b.parca]; fiyat = FIYAT[b.parca]; ref = "al:" + b.parca; }
    else return json({ ok: false, err: "yok" }, c, 400);
    if (!parcalar.length) return json({ ok: false, err: "zaten" }, c, 409);
    // Bakiyeyi tek adımda ve koşullu düş (aynı anda iki satın alma bakiyeyi eksiye düşüremez)
    const r = await env.DB.prepare("UPDATE cuzdan SET bakiye = bakiye - ? WHERE ad_lc=? AND bakiye >= ?").bind(fiyat, ad, fiyat).run();
    if (!r.meta || !r.meta.changes) return json({ ok: false, err: "yetersiz", ...(await cuz()) }, c, 402);
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare("INSERT OR IGNORE INTO hareket(ref, ad_lc, miktar, sebep, at) VALUES (?,?,?,?,?)").bind(ref + ":" + uid + ":" + Date.now(), ad, -fiyat, "satin-al", now),
      ...parcalar.map((p) => env.DB.prepare("INSERT OR IGNORE INTO acik(uid, parca, kaynak, at) VALUES (?,?,?,?)").bind(uid, p, "dukkan", now)),
    ]);
    return json({ ok: true, acilan: parcalar, ...(await cuz()) }, c);
  }
  return json({ ok: false }, c, 404);
}

// Bayrak Bilmece sıralaması (Kick girişli, coin ödülü YOK). Puan sunucuda hesaplanır:
//   POST /bayrak/basla {mod, zor}            (giriş) → {jeton, deste:[kod...]}  sunucunun karıştırdığı soru sırası, imzalı
//   POST /bayrak/bitir {jeton, cevap:[{k, ms}]} (giriş) → {puan, dogru, seri, rekor, eski, sira, kisi}
//        k: seçilen bayrağın kodu (süre dolduysa null), ms: o soruda geçen süre. Her jeton bir kez kullanılır.
//   GET  /bayrak/sira?mod=&zor=               → {liste:[{ad, puan, dogru, seri}], kisi}  en iyi 100, 15 sn önbellek
// Kişi başı her mod+zorluk için en iyi puan saklanır (bayrak_skor). Puan kuralı istemcideki (js/bayrak.js) ile aynı.
import { BAYRAK } from "./bayrak_veri.js";

export const BK = { soru: 10, can: 3, sure: 10000, minMs: 350, tur: 3, jetonOmur: 2 * 3600 };
const MODLAR = ["seri", "ters"], ZORLAR = ["kolay", "zor"];   // Klasik mod kaldırıldı (Aralık 2026); eski klasik skorlar tabloda kalır
const json = (d, cors, s = 200, cache = "no-store") => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": cache, ...cors } });
const onb = (mod, zor) => `https://cache.davolta/bayrak-sira/${mod}/${zor}`;
const rast = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const karistir = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rast(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function desteYap(mod, zor) {
  const havuz = BAYRAK.filter(([, k]) => zor === "zor" || k).map(([kod]) => kod);
  if (mod !== "seri") return karistir(havuz).slice(0, BK.soru);
  return karistir(havuz);   // seri: her ülke bir kez; hepsi bitince oyun biter (tekrar yok)
}

// Hız bonusu: 1,5 sn içinde doğru = +100, sonra süre bitene kadar doğrusal azalır (istemcide aynı formül).
export const hizBonus = (ms) => Math.round(100 * Math.min(1, Math.max(0, (BK.sure - ms) / (BK.sure - 1500))));
// Saf puan hesabı (test edilir). Kural: doğru = 100 + hız bonusu (0–100) + seri bonusu (3. doğrudan itibaren seri×10, en çok 100).
export function puanla(deste, cevap, mod) {
  let puan = 0, dogru = 0, seri = 0, enSeri = 0, yanlis = 0, n = 0, topMs = 0;
  const sinir = mod === "seri" ? deste.length : Math.min(BK.soru, deste.length);
  for (const c of Array.isArray(cevap) ? cevap : []) {
    if (n >= sinir || (mod === "seri" && yanlis >= BK.can)) break;
    const ms = Math.max(BK.minMs, Math.min(BK.sure, Number(c && c.ms) || BK.sure));
    topMs += ms;
    const bildi = c && typeof c.k === "string" && c.k === deste[n] && ms < BK.sure;
    if (bildi) { dogru++; seri++; enSeri = Math.max(enSeri, seri); puan += 100 + hizBonus(ms) + (seri >= 3 ? Math.min(seri, 10) * 10 : 0); }
    else { seri = 0; yanlis++; }
    n++;
  }
  return { puan, dogru, seri: enSeri, cevaplanan: n, topMs };
}

async function listele(env, mod, zor) {
  const r = await env.DB.prepare("SELECT ad, puan, dogru, seri FROM bayrak_skor WHERE mod=? AND zor=? ORDER BY puan DESC, at ASC LIMIT 100").bind(mod, zor).all();
  const k = await env.DB.prepare("SELECT COUNT(*) n FROM bayrak_skor WHERE mod=? AND zor=?").bind(mod, zor).first();
  return { ok: true, mod, zor, liste: r.results || [], kisi: (k && k.n) || 0 };
}

export async function bayrak(req, env, url, { verify, cors, okOrigin, imzala, imzaCoz }) {
  const c = cors(req), p = url.pathname, m = req.method;
  const modOk = (x) => MODLAR.includes(x), zorOk = (x) => ZORLAR.includes(x);

  if (p === "/bayrak/sira" && m === "GET") {
    const mod = url.searchParams.get("mod"), zor = url.searchParams.get("zor");
    if (!modOk(mod) || !zorOk(zor)) return json({ ok: false, err: "mod" }, c, 400);
    const hit = await caches.default.match(new Request(onb(mod, zor)));
    if (hit) return new Response(hit.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=5", ...c } });
    const d = JSON.stringify(await listele(env, mod, zor));
    await caches.default.put(new Request(onb(mod, zor)), new Response(d, { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=15" } }));
    return new Response(d, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=5", ...c } });
  }

  if (m !== "POST") return json({ ok: false }, c, 405);
  if (!okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
  const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
  if (!s) return json({ ok: false, err: "giris" }, c, 401);
  let b; try { b = await req.json(); } catch { return json({ ok: false, err: "govde" }, c, 400); }

  if (p === "/bayrak/basla") {
    if (!modOk(b.mod) || !zorOk(b.zor)) return json({ ok: false, err: "mod" }, c, 400);
    const deste = desteYap(b.mod, b.zor);
    const jid = crypto.randomUUID();
    const jeton = await imzala({ j: jid, u: String(s.id), m: b.mod, z: b.zor, d: deste.join(""), t: Date.now(), exp: Math.floor(Date.now() / 1000) + BK.jetonOmur });
    return json({ ok: true, jeton, deste }, c);
  }

  if (p === "/bayrak/bitir") {
    const j = await imzaCoz(b.jeton);
    if (!j || j.u !== String(s.id) || !modOk(j.m) || !zorOk(j.z)) return json({ ok: false, err: "jeton" }, c, 400);
    const deste = String(j.d).match(/../g) || [];
    const sonuc = puanla(deste, b.cevap, j.m);
    // Süre denetimi: cevap süreleri toplamı, oyunun başından beri geçen gerçek süreyi aşamaz
    if (sonuc.topMs > Date.now() - j.t + 3000) return json({ ok: false, err: "sure" }, c, 400);
    const ilk = await env.DB.prepare("INSERT OR IGNORE INTO bayrak_oyun(jid, t) VALUES (?, ?)").bind(j.j, Date.now()).run();
    if (!ilk.meta || !ilk.meta.changes) return json({ ok: false, err: "kullanildi" }, c, 409);
    if (rast(40) === 0) await env.DB.prepare("DELETE FROM bayrak_oyun WHERE t < ?").bind(Date.now() - 86400e3).run();
    const uid = String(s.id), ad = String(s.n || "?").slice(0, 40);
    const eskiR = await env.DB.prepare("SELECT puan FROM bayrak_skor WHERE uid=? AND mod=? AND zor=?").bind(uid, j.m, j.z).first();
    const eski = eskiR ? eskiR.puan : 0;
    if (sonuc.puan > eski) {
      await env.DB.prepare("INSERT INTO bayrak_skor(uid, mod, zor, ad, puan, dogru, seri, at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(uid, mod, zor) DO UPDATE SET ad=excluded.ad, puan=excluded.puan, dogru=excluded.dogru, seri=excluded.seri, at=excluded.at")
        .bind(uid, j.m, j.z, ad, sonuc.puan, sonuc.dogru, sonuc.seri, Date.now()).run();
      try { await caches.default.delete(new Request(onb(j.m, j.z))); } catch {}
    } else if (eskiR) await env.DB.prepare("UPDATE bayrak_skor SET ad=? WHERE uid=? AND mod=? AND zor=?").bind(ad, uid, j.m, j.z).run();
    const en = Math.max(eski, sonuc.puan);
    const sira = en > 0 ? ((await env.DB.prepare("SELECT COUNT(*) n FROM bayrak_skor WHERE mod=? AND zor=? AND puan > ?").bind(j.m, j.z, en).first()).n || 0) + 1 : null;
    const kisi = (await env.DB.prepare("SELECT COUNT(*) n FROM bayrak_skor WHERE mod=? AND zor=?").bind(j.m, j.z).first()).n || 0;
    return json({ ok: true, puan: sonuc.puan, dogru: sonuc.dogru, seri: sonuc.seri, cevaplanan: sonuc.cevaplanan, rekor: sonuc.puan > eski, eski, en, sira, kisi }, c);
  }
  return json({ ok: false }, c, 404);
}

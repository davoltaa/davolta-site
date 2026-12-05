// Bilek Güreşi: online 1'e 1 (Durable Object "BilekOda", tek oda "lobi"). Bota karşı mod tamamen istemcide (js/bilek.js).
//
// Mekanik (bilek_mantik.js, istemcide aynı sayılar):
//   Her oyuncunun kendi çarkı var; iğne hedef dilime gelince vurulur (geriye dönük gecikme payıyla).
//   Vuruş kolun HIZINA itki ekler (mükemmel > iyi; seri vuruş = kombo, masaya yakın olana son direniş), hız sönümlenir.
//   Iska → rakip lehine itki + kısa bekleme. Kol +100 (oyuncu 0) ya da -100'e (oyuncu 1) gelince tur biter. 3 turun 2'si.
//
// Hile önlemi: fizik, çark ve zaman sunucuda. İstemci "vur" derken iğnenin kaç ms döndüğünü (e) söyler; sunucu bunu
//   gerçek geçen süreyle sınırlar (BG.gecikme kadar geriye, ileriye hiç) ve sonucu kendisi hesaplar.
//   Çarklar tohumlu üretilir (cark.s): istemci sonraki çarkı aynı hesaplar, vuruşu beklemeden gösterir; sunucu doğrusunu yollar.
//
// Uç noktalar (worker.js):
//   POST /bilek/bilet  (Kick girişi varsa onunla, yoksa misafir) → {bilet, misafir}  60 sn geçerli, sadece WebSocket'e bağlanmak için (oturum belgesi URL'ye yazılmasın)
//   GET  /bilek/ws?b=bilet (WebSocket, sadece sitemizden) → BilekOda
//   GET  /bilek/sira   → en çok galibiyet alan 50 kişi (15 sn önbellek)
import { DurableObject } from "cloudflare:workers";
import { BG, yeniCark, degerlendir, itki, yeniKombo, adim, sureSinirla } from "./bilek_mantik.js";
export { BG };

const json = (d, cors, s = 200, cache = "no-store") => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": cache, ...cors } });
const ONB = "https://cache.davolta/bilek-sira";
const KOD_HARF = "ABCDEFGHJKLMNPRSTUVYZ23456789";
const TIK = 50, YAYIN = 100;   // fizik adımı ve durum yayını (ms)
const tohum = () => crypto.getRandomValues(new Uint32Array(1))[0];

export async function bilekHttp(req, env, url, { verify, cors, okOrigin, imzala, imzaCoz }) {
  const c = cors(req), p = url.pathname;
  if (p === "/bilek/sira" && req.method === "GET") {
    const hit = await caches.default.match(new Request(ONB));
    if (hit) return new Response(hit.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=5", ...c } });
    const r = await env.DB.prepare("SELECT ad, gal, mag, muk FROM bilek_skor ORDER BY gal DESC, mag ASC, at ASC LIMIT 50").all();
    const k = await env.DB.prepare("SELECT COUNT(*) n FROM bilek_skor").first();
    const d = JSON.stringify({ ok: true, liste: r.results || [], kisi: (k && k.n) || 0 });
    await caches.default.put(new Request(ONB), new Response(d, { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=15" } }));
    return new Response(d, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=5", ...c } });
  }
  if (p === "/bilek/bilet" && req.method === "POST") {
    if (!okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
    const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
    const exp = Math.floor(Date.now() / 1000) + 60;
    // Giriş yapmayan da oynayabilir: misafir bileti ("m:" kimlik, "Misafir 1234" adı). Misafir maçları sıralamaya yazılmaz.
    const bilet = s
      ? await imzala({ bk: 1, u: String(s.id), n: String(s.n || "?").slice(0, 40), exp })
      : await imzala({ bk: 1, u: "m:" + tohum().toString(36), n: "Misafir " + (1000 + (tohum() % 9000)), exp });
    return json({ ok: true, bilet, misafir: !s }, c);
  }
  if (p === "/bilek/ws") {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("websocket bekleniyor", { status: 426 });
    if (!okOrigin(req.headers.get("Origin"))) return new Response("izin yok", { status: 403 });
    const b = await imzaCoz(url.searchParams.get("b") || "");
    if (!b || b.bk !== 1 || !b.u) return new Response("bilet geçersiz", { status: 401 });
    if (!env.BILEK_ODA) return new Response("oda kapalı", { status: 503 });
    const h = new Headers(req.headers);
    h.set("X-Bilek-U", String(b.u)); h.set("X-Bilek-N", encodeURIComponent(String(b.n)));
    const stub = env.BILEK_ODA.get(env.BILEK_ODA.idFromName("lobi"));
    return stub.fetch(new Request("https://bilek.davolta/ws", { headers: h }));
  }
  return json({ ok: false }, c, 404);
}

export class BilekOda extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.oyuncu = new Map();   // ws → {uid, ad, durum: "bos"|"sira"|"oda"|"mac", mac, kod, son}
    this.kuyruk = [];
    this.odalar = new Map();   // kod → ws
    this.maclar = new Set();
    this.saat = null; this.sonTik = 0;
  }

  async fetch(req) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("websocket bekleniyor", { status: 426 });
    const uid = req.headers.get("X-Bilek-U"), ad = decodeURIComponent(req.headers.get("X-Bilek-N") || "?");
    if (!uid) return new Response("kimlik yok", { status: 401 });
    const [istemci, sunucu] = Object.values(new WebSocketPair());
    sunucu.accept();
    const o = { uid, ad, durum: "bos", mac: null, kod: null, son: Date.now() };
    this.oyuncu.set(sunucu, o);
    sunucu.addEventListener("message", (ev) => { try { this.mesaj(sunucu, ev.data); } catch (e) {} });
    sunucu.addEventListener("close", () => this.ayril(sunucu));
    sunucu.addEventListener("error", () => this.ayril(sunucu));
    this.gonder(sunucu, { tip: "hos", T: Date.now(), ad, cevrim: this.oyuncu.size });
    this.saatKur();
    return new Response(null, { status: 101, webSocket: istemci });
  }

  gonder(ws, m) { try { ws.send(JSON.stringify(m)); } catch (e) {} }

  saatKur() {
    if (this.saat) return;
    this.sonTik = Date.now();
    this.saat = setInterval(() => { try { this.tik(); } catch (e) {} }, TIK);
  }

  tik() {
    const T = Date.now(), dt = Math.min(0.2, (T - this.sonTik) / 1000);
    this.sonTik = T;
    for (const m of [...this.maclar]) this.macTik(m, T, dt);
    // boşta bekleyen bağlantıyı 3 dk sonra kapat (oda uyusun); kontrolü saniyede bir yeter
    if (T - (this.bosKontrol || 0) > 1000) {
      this.bosKontrol = T;
      for (const [ws, o] of this.oyuncu) if (o.durum !== "mac" && T - o.son > 180000) { try { ws.close(4000, "bosta"); } catch (e) {} this.ayril(ws); }
    }
    if (!this.oyuncu.size && this.saat) { clearInterval(this.saat); this.saat = null; }
  }

  mesaj(ws, ham) {
    const o = this.oyuncu.get(ws); if (!o) return;
    if (typeof ham !== "string" || ham.length > 300) { try { ws.close(4009, "mesaj"); } catch (e) {} return; }
    let m; try { m = JSON.parse(ham); } catch { return; }
    o.son = Date.now();
    switch (m.tip) {
      case "ping": return this.gonder(ws, { tip: "pong", i: m.i, T: Date.now() });
      case "ara": return this.ara(ws, o);
      case "oda_kur": return this.odaKur(ws, o);
      case "oda_katil": return this.odaKatil(ws, o, String(m.kod || "").toUpperCase().slice(0, 6));
      case "iptal": return this.iptal(ws, o);
      case "vur": return this.vur(ws, o, Number(m.e));
      case "pes": if (o.mac) this.macBitir(o.mac, o.mac.p[0] === ws ? 1 : 0, "pes"); return;
    }
  }

  iptal(ws, o) {
    if (o.durum === "sira") this.kuyruk = this.kuyruk.filter((w) => w !== ws);
    if (o.durum === "oda" && o.kod) this.odalar.delete(o.kod);
    if (o.durum !== "mac") { o.durum = "bos"; o.kod = null; this.gonder(ws, { tip: "iptal" }); }
  }

  ara(ws, o) {
    if (o.durum === "mac") return;
    this.iptal(ws, o);
    const i = this.kuyruk.findIndex((w) => this.oyuncu.get(w) && this.oyuncu.get(w).uid !== o.uid);
    if (i >= 0) { const r = this.kuyruk.splice(i, 1)[0]; return this.macBaslat([r, ws]); }
    this.kuyruk = this.kuyruk.filter((w) => this.oyuncu.get(w) && this.oyuncu.get(w).uid !== o.uid);
    this.kuyruk.push(ws); o.durum = "sira";
    this.gonder(ws, { tip: "sira", cevrim: this.oyuncu.size });
  }

  odaKur(ws, o) {
    if (o.durum === "mac") return;
    this.iptal(ws, o);
    let kod; do { kod = Array.from({ length: 4 }, () => KOD_HARF[Math.floor(Math.random() * KOD_HARF.length)]).join(""); } while (this.odalar.has(kod));
    this.odalar.set(kod, ws); o.durum = "oda"; o.kod = kod;
    this.gonder(ws, { tip: "oda", kod });
  }

  odaKatil(ws, o, kod) {
    if (o.durum === "mac") return;
    const sahip = this.odalar.get(kod), so = sahip && this.oyuncu.get(sahip);
    if (!so) return this.gonder(ws, { tip: "hata", m: "Bu kodla bir oda yok. Kodu kontrol et." });
    if (so.uid === o.uid) return this.gonder(ws, { tip: "hata", m: "Kendi odana katılamazsın." });
    this.iptal(ws, o);
    this.odalar.delete(kod); so.kod = null;
    this.macBaslat([sahip, ws]);
  }

  macBaslat(p) {
    const T = Date.now();
    const m = { id: crypto.randomUUID(), p, x: 0, v: 0, skor: [0, 0], tur: 1, faz: "geri", bas: T + BG.ara, cark: [null, null], ceza: [0, 0], son: [0, 0], kombo: [0, 0], yayin: 0,
      ist: [{ muk: 0, sup: 0, iyi: 0, iska: 0, enKombo: 0 }, { muk: 0, sup: 0, iyi: 0, iska: 0, enKombo: 0 }] };
    this.maclar.add(m);
    const adlar = [this.oyuncu.get(p[0]).ad, this.oyuncu.get(p[1]).ad];
    p.forEach((ws, i) => {
      const o = this.oyuncu.get(ws); o.durum = "mac"; o.mac = m;
      this.gonder(ws, { tip: "mac", ben: i, rakip: adlar[1 - i], ad: adlar });
    });
    this.herkese(m, { tip: "geri", bas: m.bas, tur: m.tur, skor: m.skor });
  }

  herkese(m, mesaj) { const s = JSON.stringify(mesaj); for (const ws of m.p) { try { ws.send(s); } catch (e) {} } }

  turBaslat(m, T) {
    m.faz = "oyun"; m.x = 0; m.v = 0; m.ceza = [0, 0]; m.son = [0, 0]; m.kombo = [0, 0]; m.yayin = T;
    m.cark = [0, 1].map(() => ({ ...yeniCark(null, 0, tohum()), t0: T }));
    m.p.forEach((ws, i) => this.gonder(ws, { tip: "basla", T, cark: m.cark[i] }));
  }

  macTik(m, T, dt) {
    if (m.faz === "geri") { if (T >= m.bas) this.turBaslat(m, T); return; }
    if (m.faz !== "oyun") return;
    [m.x, m.v] = adim(m.x, m.v, dt);
    if (this.turKontrol(m, T)) return;
    for (let i = 0; i < 2; i++) {   // iğne boşa dönerse ıska
      const k = m.cark[i];
      if (k && T - k.t0 > BG.bosTur * k.P && T >= m.ceza[i]) { this.sonucUygula(m, i, "iska", T - k.t0, T, true); if (m.faz !== "oyun") return; }
    }
    if (T - m.yayin >= YAYIN) { m.yayin = T; this.herkese(m, { tip: "d", x: +m.x.toFixed(2), v: +m.v.toFixed(2) }); }
  }

  turKontrol(m, T) {
    if (Math.abs(m.x) < BG.tavan) return false;
    const kazanan = m.x > 0 ? 0 : 1;
    m.x = kazanan === 0 ? BG.tavan : -BG.tavan; m.v = 0;
    m.skor[kazanan]++;
    if (m.skor[kazanan] >= BG.kazan) { this.macBitir(m, kazanan, "skor"); return true; }
    m.tur++; m.faz = "geri"; m.bas = T + BG.ara;
    this.herkese(m, { tip: "tur", kazanan, skor: m.skor, tur: m.tur, bas: m.bas });
    return true;
  }

  vur(ws, o, e) {
    const m = o.mac; if (!m || m.faz !== "oyun") return;
    const i = m.p[0] === ws ? 0 : 1, T = Date.now();
    if (T < m.ceza[i] || T - m.son[i] < BG.minAra) return;
    const k = m.cark[i], gercek = T - k.t0;
    if (gercek < 0) return;
    const es = Math.round(sureSinirla(e, gercek));
    this.sonucUygula(m, i, degerlendir(k, es), es, T, false);
  }

  sonucUygula(m, i, sonuc, e, T, bos) {
    m.son[i] = T;
    // Yeni çark VURUŞ ANINDA başlar (mesajın geldiği anda değil): istemcinin tahminiyle aynı t0, ağ gecikmesi birikmez
    const vT = m.cark[i].t0 + e;
    m.ist[i][sonuc]++;
    m.v += itki(sonuc, i, m.kombo[i], m.x);
    m.kombo[i] = yeniKombo(sonuc, m.kombo[i]);
    m.ist[i].enKombo = Math.max(m.ist[i].enKombo, m.kombo[i]);
    if (sonuc === "iska") m.ceza[i] = vT + BG.ceza;
    const yeni = { ...yeniCark(m.cark[i], e), t0: sonuc === "iska" ? vT + BG.ceza : vT };
    m.cark[i] = yeni;
    this.herkese(m, { tip: "vurus", kim: i, sonuc, bos, kombo: m.kombo[i], x: +m.x.toFixed(2), v: +m.v.toFixed(2) });
    this.gonder(m.p[i], { tip: "cark", cark: yeni, e: Math.round(e) });
  }

  macBitir(m, kazanan, sebep) {
    if (m.faz === "bitti") return;
    m.faz = "bitti"; this.maclar.delete(m);
    const kim = m.p.map((ws) => this.oyuncu.get(ws));
    this.herkese(m, { tip: "bitti", kazanan, skor: m.skor, sebep, ist: m.ist });
    for (const o of kim) if (o) { o.durum = "bos"; o.mac = null; o.son = Date.now(); }
    this.ctx.waitUntil(this.kaydet(m, kazanan, kim).catch(() => {}));
  }

  async kaydet(m, kazanan, kim) {
    const DB = this.env.DB; if (!DB) return;
    const sql = "INSERT INTO bilek_skor(uid, ad, gal, mag, muk, at) VALUES (?,?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET ad=excluded.ad, gal=gal+excluded.gal, mag=mag+excluded.mag, muk=muk+excluded.muk, at=excluded.at";
    const T = Date.now(), komut = [];
    for (let i = 0; i < 2; i++) {
      const o = kim[i] || m.kayit?.[i]; if (!o || String(o.uid).startsWith("m:")) continue;   // misafir sıralamaya girmez
      komut.push(DB.prepare(sql).bind(o.uid, String(o.ad).slice(0, 40), i === kazanan ? 1 : 0, i === kazanan ? 0 : 1, m.ist[i].muk, T));
    }
    if (komut.length) await DB.batch(komut);
    try { await caches.default.delete(new Request(ONB)); } catch (e) {}
  }

  ayril(ws) {
    const o = this.oyuncu.get(ws); if (!o) return;
    this.kuyruk = this.kuyruk.filter((w) => w !== ws);
    if (o.kod) this.odalar.delete(o.kod);
    const m = o.mac;
    this.oyuncu.delete(ws);
    if (m && m.faz !== "bitti") {
      const i = m.p[0] === ws ? 0 : 1;   // kaçan kaybeder; kayıt için kimliğini sakla (soket haritadan silindi)
      m.kayit = m.kayit || [];
      m.kayit[i] = o;
      this.macBitir(m, 1 - i, "kacti");
    }
  }
}

// OBS kamp şeridi: oyunun üstüne binen saydam kaplama. /aktifler'deki kişiler ekranın altında yürür, durur, el sallar.
// Kamp olayları (takip, abone, düello, ödül, çekiliş, raid) şeritte küçük balon olarak görünür.
(() => {
  const API = "https://davolta-giris.davolta.workers.dev";
  const q = new URLSearchParams(location.search);
  const YK = window.YOKarakter, c = document.getElementById("serit"), x = c.getContext("2d");
  const lc = (s) => String(s || "").toLowerCase();
  const MAKS = 28;
  let W = 0, H = 0, O = 3, ZEMIN = 0, SAG = 0;
  const kisiler = new Map();   // id → { ad, g, x, hedef, yon, hal, bekleBit, sallaBit, cikis, gecici, balon }
  const R = Math.random;

  function boyut() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    O = Math.max(2, Math.round(+(q.get("olcek") || 0) || H / 360));      // 1080p → 3 (karakter ~96 px)
    ZEMIN = H - (+(q.get("alt") || 0) || Math.round(H / 45));             // ayak hizası
    SAG = q.get("cagri") === "0" ? W - 30 : W - Math.round(W * 0.2);       // köşe yazısının solunda gezsinler
  }
  addEventListener("resize", boyut); boyut();

  function ekle(id, ad, g, ek = {}) {
    if (kisiler.has(id)) return kisiler.get(id);
    const soldan = R() < 0.5, k = { ad, g: g || YK.rastgele(false, "serit:" + lc(ad)), x: soldan ? -20 * O : SAG + 20 * O, hedef: 40 + R() * (SAG - 80), yon: soldan ? 1 : -1, hal: "yuru", bekleBit: 0, sallaBit: 0, cikis: false, faz: R() * 2000, ...ek };
    kisiler.set(id, k); return k;
  }
  function cikar(id) { const k = kisiler.get(id); if (!k) return; k.cikis = true; k.hedef = k.x < SAG / 2 ? -30 * O : SAG + 30 * O; }
  function balon(k, yazi, ms = 7000) { if (k) { k.balon = { yazi: String(yazi).slice(0, 70), bit: performance.now() + ms }; k.sallaBit = performance.now() + 2500; } }
  function gecici(id, ad, ms) { const k = ekle(id, ad, null, { gecici: true }); setTimeout(() => cikar(id), ms); return k; }
  const adla = (ad) => kisiler.get("u:" + lc(ad));

  // ---- veri
  const kar = new Map();
  async function karakterGetir(adlar) {
    const eksik = adlar.filter((k) => !kar.has(k)); if (!eksik.length) return;
    try { const r = await fetch(API + "/karakterler?u=" + encodeURIComponent(eksik.slice(0, 40).join(","))); const j = r.ok ? await r.json() : { items: {} };
      eksik.forEach((k) => { const g = (j.items || {})[k]; if (g) kar.set(k, g); }); } catch (e) {}
  }
  const goruldu = new Set(); let ilk = true;
  function olaylar(liste) {
    for (const o of liste || []) {
      if (!o || o.id == null || goruldu.has(o.id)) continue; goruldu.add(o.id);
      if (ilk) continue;                       // açılışta eski olayları tekrar oynatma
      const ad = o.ad || "?", k = adla(ad), kim = (ms) => k || gecici(o.tur + ":" + o.id, ad, ms);
      switch (o.tur) {
        case "takip": balon(kim(40000), `${ad} aramıza katıldı!`); break;
        case "abone": case "hediye": balon(kim(50000), `🎉 ${ad} ${o.tur === "hediye" ? "abonelik hediye etti" : "abone oldu"}!`, 9000); break;
        case "duello": {
          const a = kim(30000), b = adla(o.rakip) || gecici("duello2:" + o.id, o.rakip || "?", 30000), kz = o.kazanan || ad;
          balon(a, `⚔ ${ad} vs ${o.rakip || "?"} → ${kz} kazandı!${o.coin || o.bahis ? " +" + (o.coin || o.bahis) : ""}`, 9000);
          if (a && b) { b.hedef = Math.min(SAG - 40, Math.max(40, a.x + 18 * O)); a.hedef = a.x; }
          break;
        }
        case "cekilis": balon(kim(45000), `🎉 ${ad} çekilişi kazandı!${o.odul ? " " + String(o.odul).slice(0, 30) : ""}`, 10000); break;
        case "raid": { const n = Math.max(1, Math.min(8, +o.n || 5)); for (let i = 0; i < n; i++) setTimeout(() => { const h = gecici("raid:" + o.id + ":" + i, i ? ad + " ekibi" : ad, 40000); if (!i) balon(h, `🚀 ${ad} raid getirdi!`, 9000); }, i * 500); break; }
        case "odul": {
          if (o.kod === "havai") balon(kim(30000), `🎆 ${ad} havai fişek attı!`);
          else if (o.kod === "cay") balon(kim(40000), `🍵 ${ad} herkese çay ısmarladı!`);
          else if (o.kod === "tac") balon(kim(30000), `👑 ${ad} taç taktı!`);
          else if (o.kod === "duyuru" && o.metin) balon(kim(30000), `📣 ${ad}: ${String(o.metin).replace(/\s+/g, " ").slice(0, 50)}`, 9000);
          else if (o.kod === "davcoin" && k) balon(k, `+${Math.max(0, +o.coin || 0)} DavCoin`, 3500);
          break;
        }
      }
    }
    ilk = false;
  }
  async function aktifler() {
    let j;
    try { const r = await fetch(API + "/aktifler", { cache: "no-store" }); if (!r.ok) return; j = await r.json(); } catch (e) { return; }
    const adlar = [...new Set((j.items || []).map(lc))].slice(0, MAKS);
    await karakterGetir(adlar);
    const yeni = new Set(adlar);
    for (const a of adlar) if (!kisiler.has("u:" + a)) ekle("u:" + a, a, kar.get(a));
    for (const [id, k] of kisiler) if (id.startsWith("u:") && !yeni.has(id.slice(2)) && !k.cikis) cikar(id);
    olaylar(j.olaylar);
  }

  // ---- yerel yarış: ?yerel=1 → kick-oyun WebSocket'i (ws://127.0.0.1:8780/ws). "!" ile başlayan chat → o kişi zıplar/sevinir.
  function zipla(ad, ms = 2600, yazi) {
    const a = lc(ad).replace(/^@/, "").trim(); if (!a) return;
    let k = adla(a);
    if (!k || k.cikis) { k = gecici("yaris:" + a, a, 30000); k.x = Math.max(40, Math.min(SAG - 40, k.yon > 0 ? 30 + R() * 200 : SAG - 30 - R() * 200)); }   // kenara yakın girsin, hemen görünsün
    const now = performance.now(); k.ziplaBas = now; k.ziplaBit = now + ms; k.hal = "bekle"; k.hedef = k.x; k.bekleBit = Math.max(k.bekleBit, now + ms + 500);
    if (yazi) balon(k, yazi, ms + 1500);
  }
  if (q.get("yerel") === "1") {
    const adres = q.get("ws") || "ws://127.0.0.1:8780/ws";
    const baglan = () => {
      let ws; try { ws = new WebSocket(adres); } catch (e) { setTimeout(baglan, 5000); return; }
      ws.onmessage = (e) => {
        let m; try { m = JSON.parse(e.data); } catch (_) { return; }
        if (!m || typeof m !== "object") return;
        if (m.type === "chat" && m.user && /^\s*!/.test(String(m.text || ""))) zipla(m.user, 2600);
        else if (m.type === "yaris_bitti" && Array.isArray(m.kazananlar)) m.kazananlar.slice(0, 20).forEach((a, i) => setTimeout(() => zipla(a, 5000, "🏆 kazandı!"), i * 150));
      };
      ws.onopen = () => { document.documentElement.dataset.ws = "acik"; };
      ws.onclose = () => { document.documentElement.dataset.ws = "kapali"; setTimeout(baglan, 5000); };
      ws.onerror = () => { try { ws.close(); } catch (_) {} };
    };
    baglan();
  }

  // ---- hareket + çizim
  let son = performance.now();
  function guncelle(now, dt) {
    for (const [id, k] of kisiler) {
      if (k.hal === "bekle" || k.hal === "salla") {
        if (now > k.bekleBit) { k.hedef = Math.max(30, Math.min(SAG - 30, k.x + (R() < 0.5 ? -1 : 1) * (60 + R() * 380))); k.hal = "yuru"; }
        else k.hal = now < k.sallaBit ? "salla" : "bekle";
        continue;
      }
      const d = k.hedef - k.x, hiz = (k.cikis ? 34 : 24) * O / 3 * (dt / 1000) * 3;
      if (Math.abs(d) <= hiz) {
        k.x = k.hedef;
        if (k.cikis) { kisiler.delete(id); continue; }
        k.hal = "bekle"; k.bekleBit = now + 2500 + R() * 9000; if (R() < 0.25) k.sallaBit = now + 1800;
      } else { k.yon = Math.sign(d); k.x += k.yon * hiz; }
    }
  }
  function yaziKutu(metin, cx, by, fs, renk, zemin) {
    x.font = `600 ${fs}px "Pixelify Sans", monospace`; const w = Math.ceil(x.measureText(metin).width) + fs;
    const lx = Math.round(Math.max(4, Math.min(W - w - 4, cx - w / 2))), ly = Math.round(by - fs - 6);
    x.fillStyle = zemin; x.fillRect(lx, ly, w, fs + 8);
    x.fillStyle = renk; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(metin, lx + fs / 2, ly + (fs + 8) / 2 + 1);
    return ly;
  }
  function cagri() {
    if (q.get("cagri") === "0") return;
    const fs = Math.max(14, Math.round(O * 6)), pad = fs * 0.7;
    const s1 = "davoltamedia.com/kamp", s2 = "karakterini yap, burada gez!";
    x.font = `600 ${fs}px "Pixelify Sans", monospace`; const w1 = x.measureText(s1).width;
    x.font = `400 ${Math.round(fs * 0.8)}px "Pixelify Sans", monospace`; const w2 = x.measureText(s2).width;
    const w = Math.ceil(Math.max(w1, w2) + pad * 2), h = Math.ceil(fs * 2.1 + pad * 1.6), lx = W - w - 16, ly = ZEMIN - h + 2;
    x.fillStyle = "rgba(10,12,26,.82)"; x.fillRect(lx, ly, w, h);
    x.fillStyle = "#36e5d3"; x.fillRect(lx, ly, 4, h);
    x.textAlign = "left"; x.textBaseline = "top";
    x.font = `600 ${fs}px "Pixelify Sans", monospace`; x.fillStyle = "#ffffff"; x.fillText(s1, lx + pad, ly + pad * 0.8);
    x.font = `400 ${Math.round(fs * 0.8)}px "Pixelify Sans", monospace`; x.fillStyle = "#ffd23f"; x.fillText(s2, lx + pad, ly + pad * 0.8 + fs * 1.15);
  }
  function ciz(now) {
    const dt = Math.min(100, now - son); son = now;
    guncelle(now, dt);
    x.clearRect(0, 0, W, H); x.imageSmoothingEnabled = false;
    const liste = [...kisiler.values()].sort((a, b) => a.x - b.x);
    for (const k of liste) {
      const zp = k.ziplaBit && now < k.ziplaBit, h = zp ? Math.abs(Math.sin((now - k.ziplaBas) / 260 * Math.PI)) * 9 * O : 0;
      k.zh = h;
      YK.jenerikCiz(x, k.g, k.x, ZEMIN - h, { olcek: O, hal: zp ? "sevin" : k.hal, t: now + k.faz, yon: k.yon });
    }
    const fs = Math.max(11, Math.round(O * 4.2)), tepe = ZEMIN - 31 * O;
    for (const k of liste) {
      const ly = yaziKutu(k.ad, k.x, tepe, fs, k.gecici ? "#ffd23f" : "#ffffff", "rgba(10,12,26,.6)");
      if (k.balon && now < k.balon.bit) yaziKutu(k.balon.yazi, k.x, ly - 4, Math.round(fs * 1.1), "#1a1236", "rgba(255,241,168,.95)");
    }
    cagri();
    requestAnimationFrame(ciz);
  }

  if (q.get("test") === "1") {
    ["kanki", "davoltafan", "zeyno", "mert41", "pikselci", "gececi", "kahveci", "elifx", "neonkedi", "tuna"].forEach((a, i) => { const k = ekle("t:" + a, a, null); k.x = 60 + i * (SAG - 120) / 9; k.hal = "bekle"; k.bekleBit = performance.now() + R() * 4000; });
    setTimeout(() => balon([...kisiler.values()][2], "🎉 zeyno abone oldu!", 30000), 500);
  } else { aktifler(); setInterval(aktifler, 10000); }
  setTimeout(() => location.reload(), 4 * 3600 * 1000);   // uzun yayında tazele
  requestAnimationFrame(ciz);
})();

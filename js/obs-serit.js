// OBS kamp şeridi: oyunun üstüne binen saydam kaplama. /aktifler'deki kişiler ekranın altında yürür, durur, el sallar.
// Kamp olayları (takip, abone, düello, ödül, çekiliş, raid) şeritte küçük balon olarak görünür.
(() => {
  const API = "https://davolta-giris.davolta.workers.dev";
  const q = new URLSearchParams(location.search);
  const YK = window.YOKarakter, c = document.getElementById("serit"), x = c.getContext("2d");
  const lc = (s) => String(s || "").toLowerCase();
  const MAKS = 28;
  let W = 0, H = 0, O = 3, ZEMIN = 0, SAG = 0;
  // ?zemin=1 → altta opak piksel zemin (görev çubuğunu kapatır; 1080p'de 48 px), ?zemin=60 → yükseklik px. Yoksa saydam (varsayılan).
  const ZQ = q.get("zemin"), ZEMIN_AC = !!ZQ && ZQ !== "0";
  let ZH = 0, ZUST = 0, zeminC = null, fenerler = [];
  const kisiler = new Map();   // id → { ad, g, x, hedef, yon, hal, bekleBit, sallaBit, cikis, gecici, balon }
  const R = Math.random;

  function boyut() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    O = Math.max(2, Math.round(+(q.get("olcek") || 0) || H / 360));      // 1080p → 3 (karakter ~96 px)
    if (ZEMIN_AC) {
      ZH = +ZQ > 1 ? Math.round(+ZQ) : Math.round(H * 48 / 1080);
      ZUST = H - ZH - (+(q.get("alt") || 0) || 0);                         // zeminin üst çizgisi (alt= verilirse zemin de yükselir, altı yine dolu)
      ZEMIN = ZUST + Math.round(O * 1.5);                                   // ayaklar karlı çimin içine otursun
      zeminKur();
    } else ZEMIN = H - (+(q.get("alt") || 0) || Math.round(H / 45));      // ayak hizası
    SAG = q.get("cagri") === "0" ? W - 30 : W - Math.round(W * 0.2);       // köşe yazısının solunda gezsinler
  }
  // piksel zemin: üstte karlı çim kenarı, altında koyu toprak/taş; ara ara çimen tutamı, taş, küçük fener (bir kez çizilir)
  function zeminKur() {
    const P = Math.max(2, O), w = W, h = H - ZUST + 8 * P, oy = 8 * P;   // üstte tutam/fener payı
    zeminC = document.createElement("canvas"); zeminC.width = w; zeminC.height = h;
    const g = zeminC.getContext("2d"); let t = 1234567; const r = () => ((t = (t * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const kut = (cx, cy, cw, ch, renk) => { g.fillStyle = renk; g.fillRect(cx, cy, cw, ch); };
    const sut = Math.ceil(w / P), satir = Math.ceil((h - oy) / P);
    kut(0, oy, w, h - oy, "#0d1214");
    for (let i = 0; i < sut; i++) {
      // kar kenarı (1–2 piksel, dalgalı), altında koyu çim, sonra toprak geçişi
      const kar = 1 + (r() < 0.35 ? 1 : 0), cim = 1 + (r() < 0.5 ? 1 : 0);
      for (let j = 0; j < kar; j++) kut(i * P, oy + j * P, P, P, r() < 0.15 ? "#c7d6de" : "#e6eff3");
      for (let j = kar; j < kar + cim; j++) kut(i * P, oy + j * P, P, P, r() < 0.5 ? "#1d3b33" : "#24493d");
      kut(i * P, oy + (kar + cim) * P, P, P, "#151c1f");
      for (let j = kar + cim + 1; j < satir; j++) { const u = r(); if (u < 0.06) kut(i * P, oy + j * P, P, P, "#1b2529"); else if (u < 0.085) kut(i * P, oy + j * P, P, P, "#10171a"); }
    }
    // taşlar
    for (let n = 0; n < w / 70; n++) { const sx = Math.floor(r() * sut) * P, sy = oy + (4 + Math.floor(r() * Math.max(1, satir - 6))) * P, b = r() < 0.5 ? 2 : 3;
      kut(sx, sy, b * P, 2 * P, "#26323a"); kut(sx, sy, (b - 1) * P, P, "#32414b"); if (r() < 0.12) kut(sx + P, sy + P, P, P, "#2a6d68"); }
    // çimen tutamları (karın üstünden çıkar)
    for (let n = 0; n < w / 55; n++) { const tx = Math.floor(r() * sut) * P;
      kut(tx, oy - P, P, P, "#2f6b52"); kut(tx + P, oy - 2 * P, P, 2 * P, "#3a8062"); if (r() < 0.6) kut(tx + 2 * P, oy - P, P, P, "#2f6b52"); }
    // küçük fenerler: seyrek, sabit yerde; ışığı her karede yanıp söner
    fenerler = [];
    const ara = Math.max(260, Math.round(W / 6));
    for (let fx = Math.round(ara * 0.55); fx < W - 40; fx += ara + Math.round((r() - 0.5) * ara * 0.4)) {
      const px = Math.round(fx / P) * P; kut(px, oy - 5 * P, P, 5 * P, "#3b3f46");                 // direk
      kut(px - P, oy - 8 * P, 3 * P, 3 * P, "#1a1f26"); kut(px - P, oy - 9 * P, 3 * P, P, "#3b3f46"); // fener kutusu + tepe
      fenerler.push({ x: px, y: ZUST - 8 * P + P, s: P, faz: r() * 6.28, renk: r() < 0.5 ? "#36e5d3" : "#ffd27a" });
    }
    zeminC._oy = oy;
  }
  function zeminCiz(now) {
    if (!zeminC) return;
    x.drawImage(zeminC, 0, ZUST - zeminC._oy);
    for (const f of fenerler) {
      const p = 0.75 + 0.25 * Math.sin(now / 700 + f.faz);
      x.globalAlpha = 0.18 * p; x.fillStyle = f.renk; x.fillRect(f.x - 3 * f.s, f.y - 2 * f.s, 7 * f.s, 5 * f.s);
      x.globalAlpha = p; x.fillRect(f.x, f.y, f.s, f.s); x.globalAlpha = 1;
    }
  }
  addEventListener("resize", boyut); boyut();

  function ekle(id, ad, g, ek = {}) {
    if (kisiler.has(id)) return kisiler.get(id);
    const soldan = R() < 0.5, k = { ad, g: g || YK.rastgele(false, "serit:" + lc(ad)), x: soldan ? -20 * O : SAG + 20 * O, hedef: 40 + R() * (SAG - 80), yon: soldan ? 1 : -1, hal: "yuru", bekleBit: 0, sallaBit: 0, cikis: false, faz: R() * 2000, ...ek };
    kisiler.set(id, k); return k;
  }
  function cikar(id) { const k = kisiler.get(id); if (!k) return; k.cikis = true; k.hedef = k.x < SAG / 2 ? -30 * O : SAG + 30 * O; }
  function balon(k, yazi, ms = 7000) { if (k) { k.balon = { yazi: String(yazi).slice(0, 70), bit: performance.now() + ms }; k.sallaBit = performance.now() + 2500; } }
  function gecici(id, ad, ms, g) { const k = ekle(id, ad, g && typeof g === "object" ? g : null, { gecici: true }); setTimeout(() => cikar(id), ms); return k; }
  // ---- şerit düellosu: iki karakter karşı karşıya, vuruşlar (POW!), kaybeden sersemler, kazanan zıplar + coin
  const yazilar = [];   // {yazi, x, y, t0, renk}
  const duellolar = [];
  function duelloBasla(o, a, b) {
    const vur = (Array.isArray(o.vurus) && o.vurus.length ? o.vurus.slice(0, 9) : ["a", "r", "a"]).map((v) => (v === "r" || v === 1 || v === "rakip" ? 1 : 0));
    const kz = String(o.kazanan || o.ad || "").toLowerCase() === String(o.rakip || "").toLowerCase() ? 1 : 0;
    if (vur[vur.length - 1] !== kz) vur.push(kz);
    const cx = Math.max(30 * O, Math.min(SAG - 30 * O, (a.x + b.x) / 2 || SAG / 2));
    // ara hareketler (kamptakiyle aynı aile): kaçınma, blok, takla; her vuruştan önce bir tane
    let tohum = 0; for (const ch of String(o.id || "") + String(o.tohum || "")) tohum = (tohum * 31 + ch.charCodeAt(0)) >>> 0;
    const rr = () => ((tohum = (tohum * 1103515245 + 12345) >>> 0) / 4294967296), adim = [];
    vur.forEach((v, i) => { adim.push({ tur: ["kacin", "blok", "takla"][Math.floor(rr() * 3)], s: rr() < 0.5 ? 0 : 1 }); adim.push({ tur: i === vur.length - 1 ? "kritik" : "vur", s: v }); });
    const izleyen = [...kisiler.values()].filter((k) => k !== a && k !== b && !k.duel && !k.dayak && !k.cikis && !k.sohbet).sort((p, q) => Math.abs(p.x - cx) - Math.abs(q.x - cx)).slice(0, 4);
    const d = { a, b, vur, adim, kz, izleyen, coin: +(o.coin != null ? o.coin : o.bahis) || 0, t0: performance.now(), cx, ad: [o.ad || a.ad, o.rakip || b.ad] };
    izleyen.forEach((k, i) => { k.duelIzle = d; if (!k.sabit) { k.hedef = Math.max(20, Math.min(SAG - 20, cx + (i % 2 ? 1 : -1) * (34 + Math.floor(i / 2) * 16) * O)); k.hal = "yuru"; } });
    for (const [i, k] of [a, b].entries()) { k.duel = d; k.cikis = false; k.duelX = cx + (i ? 1 : -1) * 15 * O; }
    balon(a, `⚔ ${d.ad[0]} vs ${d.ad[1]}!`, 3500);
    duellolar.push(d);
  }
  // ---- sohbet: ara sıra iki kişi yan yana gelir, karşılıklı bakar, sırayla emoji baloncuğu çıkar; gülünce karşıdaki zıplar
  const EMO = ["💬", "😂", "🤔", "👀", "🎮", "🔥", "❤️", "😄", "🙌", "😮", "☕", "👋"];
  const sohbetler = []; let sohbetSon = 0;
  function sohbetGuncelle(now) {
    for (let i = sohbetler.length - 1; i >= 0; i--) {
      const s = sohbetler[i], t = now - s.t0, [a, b] = s.k;
      if (!kisiler.has(s.id[0]) || !kisiler.has(s.id[1]) || a.cikis || b.cikis || a.duel || b.duel || t > s.sure) { for (const k of s.k) { k.sohbet = null; if (!k.sabit) { k.hal = "bekle"; k.bekleBit = now + 800; } } sohbetler.splice(i, 1); continue; }
      if (!s.vardi) { if (!a.sabit) { a.hedef = b.x + (a.x < b.x ? -22 : 22) * O; } s.vardi = Math.abs(a.x - a.hedef) < 2 || a.sabit; if (s.vardi) s.t1 = now; continue; }
      a.yon = b.x > a.x ? 1 : -1; b.yon = -a.yon; if (!a.sabit) a.hal = "bekle"; if (!b.sabit) b.hal = "bekle";
      const n = Math.floor((now - s.t1) / 1600), u = (now - s.t1) % 1600;
      if (n !== s.n) { s.n = n; s.e = EMO[(s.tohum + n * 5) % EMO.length]; if (s.e === "😂") { const din = s.k[1 - (n % 2)]; din.ziplaBas = now; din.ziplaBit = now + 700; } if (n % 3 === 0) s.k[n % 2].sallaBit = now + 900; }
      s.k[n % 2].emoji = u < 1250 ? s.e : null; s.k[1 - (n % 2)].emoji = null;
    }
    if (q.get("sohbet") !== "1") return;   // rastgele emoji sohbeti kapalı (yalnız chat'teki gerçek emoji görünür); eski hal: ?sohbet=1
    if (now - sohbetSon < 5000 || sohbetler.length >= Math.max(1, Math.floor(kisiler.size / 6))) return;
    sohbetSon = now;
    const bos = [...kisiler.values()].filter((k) => !k.sohbet && !k.duel && !k.dayak && !k.duelIzle && !k.cikis && !(k.ziplaBit > now) && k.x > 20 && k.x < SAG - 20);
    if (bos.length < 2) return;
    const a = bos[Math.floor(R() * bos.length)];
    const b = bos.filter((k) => k !== a && Math.abs(k.x - a.x) < 260 * O / 3).sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0];
    if (!b) return;
    const [g, d] = a.sabit && !b.sabit ? [b, a] : [a, b];   // yürüyebilen olan yanına gider
    const id = [...kisiler.entries()].filter(([, k]) => k === g || k === d).map(([i]) => i);
    if (id.length < 2) return;
    const s = { k: [g, d], id: [id.find((i) => kisiler.get(i) === g), id.find((i) => kisiler.get(i) === d)], t0: now, sure: 9000 + R() * 5000, tohum: Math.floor(R() * 1000), n: -1 };
    g.sohbet = d.sohbet = s; if (!g.sabit) { g.hal = "yuru"; g.hedef = d.x + (g.x < d.x ? -22 : 22) * O; }
    sohbetler.push(s);
  }
  // ---- ban: yakındakiler koşup tekme tokat döver (POW!), sonra banlanan şeritten uçar · timeout: tek şaplak + sersemleme
  const dayaklar = [];
  function dayakBasla(v, sadeceSaplak) {
    if (!v || v.dayak) return;
    const now = performance.now();
    let ekip = [...kisiler.values()].filter((k) => k !== v && !k.duel && !k.dayak && !k.cikis && !k.sabit).sort((a, b) => Math.abs(a.x - v.x) - Math.abs(b.x - v.x)).slice(0, sadeceSaplak ? 1 : 3);
    if (!ekip.length) { const g = gecici("guvenlik:" + now, "Güvenlik", 15000); g.x = v.x < SAG / 2 ? v.x + 120 * O / 3 : v.x - 120 * O / 3; ekip = [g]; }
    const d = { v, ekip, t0: now, saplak: sadeceSaplak, son: -1 };
    v.dayak = d; v.sohbet = null; ekip.forEach((k, i) => { k.dayak = d; k.sohbet = null; k.dayakX = v.x + (i % 2 ? 1 : -1) * (12 + Math.floor(i / 2) * 7) * O; });
    if (!sadeceSaplak) balon(v, `${v.ad} banlandı!`, 6000);
    dayaklar.push(d);
  }
  function dayakGuncelle(now, dt) {
    for (let i = dayaklar.length - 1; i >= 0; i--) {
      const d = dayaklar[i], t = now - d.t0, v = d.v, GEL = 1800, DOV = d.saplak ? 700 : 3000;
      d.ekip.forEach((k) => { const hiz = 110 * O / 3 * dt / 1000, f = k.dayakX - k.x; if (Math.abs(f) > hiz) { k.x += Math.sign(f) * hiz; k.yon = Math.sign(f); k.hal = "yuru"; } else { k.x = k.dayakX; k.yon = v.x > k.x ? 1 : -1; k.hal = "bekle"; } });
      if (t >= GEL && t < GEL + DOV) {
        const n = Math.floor((t - GEL) / 330);
        if (n !== d.son) { d.son = n; const a = d.ekip[n % d.ekip.length]; a.vurBas = now; v.sarsBas = now;
          const KEL = d.saplak ? ["ŞAPP!"] : ["POW!", "BAM!", "ŞAK!", "TEKME!", "PAT!", "BONK!"];
          yazilar.push({ yazi: KEL[n % KEL.length], x: v.x + (n % 2 ? 1 : -1) * 6 * O, y: ZEMIN - (22 + (n % 3) * 4) * O, t0: now, renk: n % 2 ? "#ffd23f" : "#ff6a8a" }); }
      }
      if (t >= GEL + DOV && !d.bitti) {
        d.bitti = true;
        if (d.saplak) { v.sersemBit = now + 3000; }
        else { v.ucBas = now; v.ucYon = v.x < SAG / 2 ? -1 : 1; v.hal = "sevin"; balon(v, `${v.ad} uçtu! ★`, 2500); d.ekip.forEach((k) => { k.ziplaBas = now; k.ziplaBit = now + 1600; }); }
      }
      if (t >= GEL + DOV + (d.saplak ? 300 : 1700)) {
        d.ekip.forEach((k) => { k.dayak = null; k.hal = "bekle"; k.bekleBit = now + 1200; });
        v.dayak = null;
        if (!d.saplak) { for (const [id, k] of kisiler) if (k === v) kisiler.delete(id); }
        dayaklar.splice(i, 1);
      }
    }
  }
  function duelloGuncelle(now, dt) {
    for (let i = duellolar.length - 1; i >= 0; i--) {
      const d = duellolar[i], t = now - d.t0, ks = [d.a, d.b], HAZIR = 2600, VUR = 1100, son = HAZIR + d.adim.length * VUR;
      ks.forEach((k, j) => {
        const hiz = 70 * O / 3 * dt / 1000 * 3, f = k.duelX - k.x;
        if (Math.abs(f) > hiz) { k.x += Math.sign(f) * hiz; k.yon = Math.sign(f); k.hal = "yuru"; } else { k.x = k.duelX; k.yon = j ? -1 : 1; k.hal = "bekle"; }
      });
      d.izleyen.forEach((k) => { if (k.sabit || !kisiler.has([...kisiler.entries()].find(([, v]) => v === k)?.[0])) return; const hiz = 80 * O / 3 * dt / 1000, f = k.hedef - k.x; if (Math.abs(f) > hiz) { k.x += Math.sign(f) * hiz; k.yon = Math.sign(f); k.hal = "yuru"; } else { k.hal = "bekle"; k.yon = d.cx > k.x ? 1 : -1; } });
      if (t >= HAZIR && t < son) {
        const n = Math.floor((t - HAZIR) / VUR), at = d.adim[n];
        if (d.son !== n) {
          d.son = n; const sv = ks[at.s], df = ks[1 - at.s];
          if (at.tur === "takla") { sv.ziplaBas = now; sv.ziplaBit = now + 520; yazilar.push({ yazi: "TAKLA!", x: sv.x, y: ZEMIN - 30 * O, t0: now, renk: "#b8f28a" }); }
          else if (at.tur === "kacin") { sv.vurBas = now; df.ziplaBas = now + 120; df.ziplaBit = now + 420; yazilar.push({ yazi: "KAÇTI!", x: df.x, y: ZEMIN - 30 * O, t0: now, renk: "#b8f28a" }); }
          else if (at.tur === "blok") { sv.vurBas = now; yazilar.push({ yazi: "BLOK!", x: (sv.x + df.x) / 2, y: ZEMIN - 26 * O, t0: now, renk: "#9fd8ff" }); }
          else {
            sv.vurBas = now; df.sarsBas = now;
            const KEL = ["POW!", "BAM!", "PAT!", "ÇAT!", "BONK!", "ŞAK!"];
            yazilar.push({ yazi: at.tur === "kritik" ? "KRİTİK!" : KEL[(n * 7 + d.adim.length) % KEL.length], x: (sv.x + df.x) / 2, y: ZEMIN - 26 * O, t0: now, renk: at.tur === "kritik" ? "#ff6a4a" : "#ffd23f" });
            d.izleyen.forEach((k, j) => { if (R() < 0.6) { k.ziplaBas = now + j * 60; k.ziplaBit = now + 500 + j * 60; } });
          }
          if (q.get("sohbet") === "1") d.izleyen.forEach((k, j) => { k.emoji = (n + j) % 3 === 0 ? ["📣", "🔥", "👏", "😱"][(n + j) % 4] : null; });
        }
      }
      if (t >= son && !d.bitti) {
        d.bitti = true; const kaz = ks[d.kz], kay = ks[1 - d.kz];
        kaz.ziplaBas = now; kaz.ziplaBit = now + 3500;
        kay.sersemBit = now + 3500;
        balon(kaz, `🏆 ${kaz.ad} kazandı!${d.coin ? " +" + d.coin + " DavCoin" : ""}`, 6000);
        yazilar.push({ yazi: "KO!", x: kay.x, y: ZEMIN - 30 * O, t0: now, renk: "#ff6a8a" });
      }
      if (t >= son + 4000) { ks.forEach((k) => { k.duel = null; k.hal = "bekle"; k.bekleBit = now + 1500; }); d.izleyen.forEach((k) => { k.duelIzle = null; k.emoji = null; k.hal = "bekle"; k.bekleBit = now + 800; }); duellolar.splice(i, 1); }
    }
  }
  const adla = (ad) => kisiler.get("u:" + lc(ad)) || kisiler.get("c:" + lc(ad)) || kisiler.get("t:" + lc(ad));   // t: yalnız ?test=1 örnekleri
  let TEMEL = null;
  const temel = () => TEMEL || (TEMEL = YK.dogrula({ ...YK.VARSAYILAN, ust: "kapson", ustR: "#7d8798", ust2R: "#e9edf2", alt: "pantolon", altR: "#39415a", sac: "kisa", sacR: "#3a2a22", ayak: "spor", ayakR: "#e9eef5", sapka: "yok", gozluk: "yok", boyun: "yok", sirt: "yok", el: "yok" }));
  function bosYer() {   // sabit duranlar için başkasına çok yakın olmayan bir yer
    let en = null, enU = -1;
    for (let d = 0; d < 24; d++) { const x = 30 + R() * (SAG - 60); let u = 1e9; for (const k of kisiler.values()) if (k.sabit) u = Math.min(u, Math.abs(k.x - x)); if (u > enU) { enU = u; en = x; } if (u > 26 * O) break; }
    return en;
  }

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
      if (ilk && !(Date.now() - (o.t || 0) < 30000)) continue;   // açılışta eski olayları tekrar oynatma (son 30 sn hariç)
      const ad = o.ad || "?", k = adla(ad), kim = (ms) => k || gecici(o.tur + ":" + o.id, ad, ms);
      switch (o.tur) {
        case "takip": balon(kim(40000), `${ad} aramıza katıldı!`); break;
        case "abone": case "hediye": balon(kim(50000), `🎉 ${ad} ${o.tur === "hediye" ? "abonelik hediye etti" : "abone oldu"}!`, 9000); break;
        case "duello": {
          const a = k || gecici("duello:" + o.id, ad, 40000, o.ga), b = adla(o.rakip) || gecici("duello2:" + o.id, o.rakip || "?", 40000, o.gb);
          if (a && b && a !== b) duelloBasla(o, a, b);
          break;
        }
        case "ban": { const h = k || gecici("ban:" + o.id, ad, 20000); dayakBasla(h, false); break; }
        case "timeout": if (k) dayakBasla(k, true); break;
        case "komut": if (o.komut === "dans") dansKomut(ad, !!o.herkes); break;
        case "duello_teklif": { const kalan = Math.max(3000, (+o.sn || 30) * 1000 - Math.max(0, Date.now() - (o.t || Date.now()))); balon(kim(kalan + 3000), `⚔ ${ad} → ${o.rakip || "?"} düello! (!kabul)`, kalan); break; }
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
    // chat'e yazıp karakteri olmayanlar: herkes aynı temel karakter, yerinde durur (gezmez), ismi üstünde
    const chat = [...new Set((j.sira || []).map((x) => lc(x && x.ad)).filter((a) => a && !yeni.has(a)))].slice(-30), cs = new Set(chat);
    for (const a of chat) if (!kisiler.has("c:" + a)) { const k = ekle("c:" + a, a, temel(), { sabit: true, hal: "bekle" }); k.x = bosYer(); k.hedef = k.x; k.yon = R() < 0.5 ? 1 : -1; }
    for (const [id, k] of kisiler) if (id.startsWith("c:") && !cs.has(id.slice(2)) && !k.cikis) { k.sabit = false; cikar(id); }
    olaylar(j.olaylar);
  }

  // ---- !dans: 7 sn dans (karakter.js DANS figürleri, 2 sn'de bir değişir), yakındakiler bazen eşlik eder; yayıncı → herkes 10 sn
  const YAYINCI = "davoltaa";
  function dansEt(k, ms, zincir) {
    if (!k || k.cikis || k.duel || k.dayak || k.ucBas) return;
    const now = performance.now();
    if (k.dansBit > now) { k.dansBit = Math.max(k.dansBit, now + ms); return; }
    k.dansBas = now; k.dansBit = now + ms; k.dansSira = Math.floor(R() * 10); k.hal = "bekle"; k.hedef = k.x; k.bekleBit = Math.max(k.bekleBit, k.dansBit + 600);
    if (k.sohbet) { k.sohbet = null; }
    if (zincir) return;
    let n = 0;
    for (const o of kisiler.values()) {
      if (n >= 2 || o === k || o.dansBit > now || o.cikis || o.duel || o.dayak || Math.abs(o.x - k.x) > 70 * O) continue;
      if (R() < 0.55) { const j = n++; setTimeout(() => dansEt(o, Math.max(2500, ms - 1500 - j * 500), true), 900 + j * 500); }
    }
  }
  function dansKomut(ad, herkes) {
    if (herkes) { let i = 0; for (const k of kisiler.values()) { const j = i++; setTimeout(() => dansEt(k, 10000, true), (j % 8) * 120); } const h = adla(ad); if (h) balon(h, "🕺 herkes dansa! 💃", 5000); return; }
    let k = adla(ad); const now = performance.now();
    if (k && k.dansBas && now - k.dansBas < 20000) return;   // yerelden zaten oynadı (sunucudaki aynı komut tekrar ettirmesin)
    if (!k || k.cikis) { k = gecici("dans:" + lc(ad), lc(ad), 20000); k.x = Math.max(40, Math.min(SAG - 40, k.yon > 0 ? 30 + R() * 200 : SAG - 30 - R() * 200)); }
    dansEt(k, 7000);
  }
  function dansCiz(k, now) {   // true: dans karesi çizildi
    if (!(k.dansBit > now) || !YK.dansSheet || !YK.DANSLAR) return false;
    const t = now - k.dansBas, seg = Math.floor(t / 1875), L = YK.DANSLAR, ad = L[(k.dansSira + seg * 3) % L.length];
    const sh = YK.dansSheet(k.g, ad), a = YK.dansAt(ad, Date.now()); if (!sh || !a) return false;
    let yon = k.yon; if (ad === "don" || (seg % 4 === 3 && Math.floor(t / 470) % 2)) yon = Math.floor(t / 235) % 2 ? 1 : -1;
    const px = Math.round(k.x - 16 * O), py = Math.round(ZEMIN - 31 * O + a.dy * O);
    x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(Math.round(k.x - 7 * O), Math.round(ZEMIN), 14 * O, Math.max(2, O));
    x.save(); if (yon < 0) { x.translate(px + 32 * O, py); x.scale(-1, 1); x.drawImage(sh, a.i * 32, 0, 32, 32, 0, 0, 32 * O, 32 * O); } else x.drawImage(sh, a.i * 32, 0, 32, 32, px, py, 32 * O, 32 * O); x.restore();
    // yükselen notalar
    const fs = Math.round(O * 7), RN = ["#ffd23f", "#ff7ad9", "#36e5d3", "#7bf04a"]; x.font = `600 ${fs}px "Segoe UI Symbol","Pixelify Sans",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = Math.max(3, O * 1.2); x.strokeStyle = "#1a1236";
    for (let i = 0; i < 3; i++) { const p = ((t / 1500) + i / 3) % 1, nx = k.x + (i - 1) * 11 * O + Math.sin(p * 7 + i) * 2 * O, ny = ZEMIN - 34 * O - p * 20 * O, ch = i === 1 ? "♫" : "♪"; x.globalAlpha = p < 0.8 ? 1 : (1 - p) * 5; x.strokeText(ch, nx, ny); x.fillStyle = RN[(i + k.dansSira + Math.floor(t / 1500)) % 4]; x.fillText(ch, nx, ny); }
    x.globalAlpha = 1;
    return true;
  }

  // ---- yerel yarış: ?yerel=1 → kick-oyun WebSocket'i (ws://127.0.0.1:8780/ws). "!" ile başlayan chat → o kişi zıplar/sevinir.
  function zipla(ad, ms = 2600, yazi) {
    const a = lc(ad).replace(/^@/, "").trim(); if (!a) return;
    let k = adla(a);
    if (!k || k.cikis) { k = gecici("yaris:" + a, a, 30000); k.x = Math.max(40, Math.min(SAG - 40, k.yon > 0 ? 30 + R() * 200 : SAG - 30 - R() * 200)); }   // kenara yakın girsin, hemen görünsün
    const now = performance.now(); k.ziplaBas = now; k.ziplaBit = now + ms; k.hal = "bekle"; k.hedef = k.x; k.bekleBit = Math.max(k.bekleBit, now + ms + 500);
    if (yazi) balon(k, yazi, ms + 1500);
  }
  // ---- chat emojisi: kişinin chat mesajındaki İLK emoji (birleşik/ten rengi/ZWJ/bayrak tek sayılır) ya da Kick emotesi → karakterin üstünde tek balon, 2,6 sn
  const EMO_RE = /\[emote:(\d{1,12}):[^\]]{0,80}\]|\p{Regional_Indicator}{2}|(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)[\uFE0F\u{1F3FB}-\u{1F3FF}]*(?:\u200D\p{Extended_Pictographic}[\uFE0F\u{1F3FB}-\u{1F3FF}]*)*/u;
  function ilkEmoji(metin) {
    const m = EMO_RE.exec(String(metin || "").slice(0, 500)); if (!m) return null;
    return m[1] ? { id: m[1] } : { e: m[0] };
  }
  const emoteResim = new Map();   // id → Image (yalnız files.kick.com, sayısal id; metin hiç çizilmez)
  function emote(id) {
    if (!/^\d{1,12}$/.test(id)) return null;
    let i = emoteResim.get(id);
    if (!i) { if (emoteResim.size > 200) emoteResim.clear(); i = new Image(); i.src = "https://files.kick.com/emotes/" + id + "/fullsize"; emoteResim.set(id, i); }
    return i;
  }
  function chatEmoji(ad, metin) {
    const k = adla(lc(ad).replace(/^@/, "").trim()); if (!k || k.cikis) return;   // şeritte olmayan için geçici karakter yok
    const e = ilkEmoji(metin); if (!e) return;
    if (e.id) emote(e.id);
    k.chatEmo = { ...e, bit: performance.now() + 2600 };   // yenisi eskisinin yerine geçer
  }
  if (q.get("yerel") !== "0") {   // OBS'te kick-oyun açıksa bağlanır; yoksa 5 sn'de bir sessizce dener
    const adres = q.get("ws") || "ws://127.0.0.1:8780/ws";
    const baglan = () => {
      let ws; try { ws = new WebSocket(adres); } catch (e) { setTimeout(baglan, 5000); return; }
      ws.onmessage = (e) => {
        let m; try { m = JSON.parse(e.data); } catch (_) { return; }
        if (!m || typeof m !== "object") return;
        if (m.type === "chat" && m.user) chatEmoji(m.user, m.text);
        if (m.type === "chat" && m.user && /^\s*!dans(\s|$)/i.test(String(m.text || ""))) { const a = lc(m.user).replace(/^@/, "").trim(); dansKomut(a, a === YAYINCI); }
        else if (m.type === "chat" && m.user && /^\s*!/.test(String(m.text || ""))) zipla(m.user, 2600);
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
    duelloGuncelle(now, dt);
    dayakGuncelle(now, dt);
    sohbetGuncelle(now);
    for (const [id, k] of kisiler) {
      if (k.duel || k.dayak || k.duelIzle || (k.sabit && !k.cikis) || (k.dansBit > now && !k.cikis)) continue;
      if (k.sohbet && k.sohbet.vardi) continue;
      if (k.sohbet) { const d = k.hedef - k.x, hiz = 72 * O / 3 * (dt / 1000); if (Math.abs(d) <= hiz) k.x = k.hedef; else { k.yon = Math.sign(d); k.x += k.yon * hiz; k.hal = "yuru"; } continue; }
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
    const w = Math.ceil(Math.max(w1, w2) + pad * 2), h = Math.ceil(fs * 2.1 + pad * 1.6), lx = W - w - 16, ly = (ZEMIN_AC ? ZUST - 4 * O : ZEMIN) - h + 2;   // zemin açıkken fenerlerin/karın üstünde
    x.fillStyle = "rgba(10,12,26,.82)"; x.fillRect(lx, ly, w, h);
    x.fillStyle = "#36e5d3"; x.fillRect(lx, ly, 4, h);
    x.textAlign = "left"; x.textBaseline = "top";
    x.font = `600 ${fs}px "Pixelify Sans", monospace`; x.fillStyle = "#ffffff"; x.fillText(s1, lx + pad, ly + pad * 0.8);
    x.font = `400 ${Math.round(fs * 0.8)}px "Pixelify Sans", monospace`; x.fillStyle = "#ffd23f"; x.fillText(s2, lx + pad, ly + pad * 0.8 + fs * 1.15);
  }
  function ciz() {
    const now = performance.now();   // tüm zamanlayıcılar (zıplama, balon, düello) performance.now ile; rAF zaman damgası her yerde aynı olmayabilir
    const dt = Math.min(100, now - son); son = now;
    guncelle(now, dt);
    x.clearRect(0, 0, W, H); x.imageSmoothingEnabled = false;
    zeminCiz(now);
    const liste = [...kisiler.values()].sort((a, b) => a.x - b.x);
    for (const k of liste) {
      const zp = k.ziplaBit && now < k.ziplaBit, h = zp ? Math.abs(Math.sin((now - k.ziplaBas) / 260 * Math.PI)) * 9 * O : 0;
      k.zh = h;
      let dx = 0;
      if (k.vurBas && now - k.vurBas < 320) dx = Math.sin((now - k.vurBas) / 320 * Math.PI) * 7 * O * k.yon;            // vuruşta öne atılır
      if (k.sarsBas && now - k.sarsBas < 420) dx += Math.sin((now - k.sarsBas) / 40) * 2 * O;                          // darbe alınca sarsılır
      if (k.ucBas) { const u = Math.min(1, (now - k.ucBas) / 1600); dx += k.ucYon * u * W * 0.55; k.zh = (4 * u * (1 - u)) * H * 0.35 + u * 40 * O; }
      const sersem = k.sersemBit && now < k.sersemBit;
      if (!k.ucBas && !k.duel && !k.dayak && dansCiz(k, now)) continue;
      YK.jenerikCiz(x, k.g, k.x + dx, ZEMIN - (k.ucBas ? k.zh : h), { olcek: O, hal: zp ? "sevin" : k.hal, t: now + k.faz, yon: sersem ? (Math.floor(now / 250) % 2 ? 1 : -1) : k.yon });
      if (sersem) { x.fillStyle = "#ffd23f"; for (let s = 0; s < 3; s++) { const a = now / 300 + s * 2.1; x.fillRect(Math.round(k.x + Math.cos(a) * 7 * O), Math.round(ZEMIN - 33 * O + Math.sin(a) * 2 * O), O, O); } }
    }
    const fs = Math.max(11, Math.round(O * 4.2)), tepe = ZEMIN - 31 * O;
    for (const k of liste) {
      const ly = yaziKutu(k.ad, k.x, tepe, fs, k.gecici ? "#ffd23f" : "#ffffff", "rgba(10,12,26,.6)");
      if (k.balon && now < k.balon.bit) yaziKutu(k.balon.yazi, k.x, ly - 4, Math.round(fs * 1.1), "#1a1236", "rgba(255,241,168,.95)");
      else if ((k.chatEmo && now < k.chatEmo.bit) || k.emoji) { const es = Math.round(fs * 1.7), bx = Math.round(k.x - es * 0.75), by = ly - es - 12;
        const ce = k.chatEmo && now < k.chatEmo.bit ? k.chatEmo : null, img = ce && ce.id ? emote(ce.id) : null;
        if (img && !(img.complete && img.naturalWidth)) continue;   // emote resmi yüklenene kadar balon yok
        if (img) { const iw = Math.round(es * 1.5) + 6, ih = es + 10;
          x.fillStyle = "rgba(10,12,26,.85)"; x.fillRect(bx - 2, by - 2, iw + 4, ih + 4); x.fillStyle = "#f7fbff"; x.fillRect(bx, by, iw, ih); x.fillRect(Math.round(k.x - 3), by + ih, 6, 4);
          const r = Math.min((ih - 4) / img.naturalHeight, (iw - 4) / img.naturalWidth), w = img.naturalWidth * r, h = img.naturalHeight * r;
          x.imageSmoothingEnabled = true; x.drawImage(img, Math.round(bx + (iw - w) / 2), Math.round(by + (ih - h) / 2), Math.round(w), Math.round(h)); x.imageSmoothingEnabled = false; continue; }
        const emj = ce ? ce.e : k.emoji;
        x.fillStyle = "rgba(10,12,26,.85)"; x.fillRect(bx - 2, by - 2, Math.round(es * 1.5) + 4, es + 10); x.fillStyle = "#f7fbff"; x.fillRect(bx, by, Math.round(es * 1.5), es + 6); x.fillRect(Math.round(k.x - 3), by + es + 6, 6, 4);
        x.font = `${es}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(emj, Math.round(k.x), by + es / 2 + 3); }
    }
    for (let i = yazilar.length - 1; i >= 0; i--) {
      const y = yazilar[i], u = (now - y.t0) / 900; if (u >= 1) { yazilar.splice(i, 1); continue; }
      const fs = Math.round(O * 7 * (1 + 0.3 * Math.sin(Math.min(1, u * 3) * Math.PI)));
      x.save(); x.globalAlpha = 1 - u * u; x.font = `600 ${fs}px "Pixelify Sans", monospace`; x.textAlign = "center"; x.textBaseline = "middle";
      x.lineWidth = Math.max(3, O * 1.5); x.strokeStyle = "#1a1236"; x.strokeText(y.yazi, y.x, y.y - u * 10 * O); x.fillStyle = y.renk; x.fillText(y.yazi, y.x, y.y - u * 10 * O); x.restore();
    }
    cagri();
    requestAnimationFrame(ciz);
  }

  if (q.get("test") === "1") { window._serit = { kisiler, sohbetler };
    if (q.get("ad")) for (const ms of (q.get("ms") || "8000,11000").split(",").map(Number)) setTimeout(() => fetch("http://127.0.0.1:8096/", { method: "POST", body: q.get("ad") + "_" + ms + "|" + c.toDataURL("image/png") }), ms);
    ["kanki", "davoltafan", "zeyno", "mert41", "pikselci", "gececi", "kahveci", "elifx", "neonkedi", "tuna"].forEach((a, i) => { const k = ekle("t:" + a, a, null); k.x = 60 + i * (SAG - 120) / 9; k.hal = "bekle"; k.bekleBit = performance.now() + R() * 4000; });
    setTimeout(() => balon([...kisiler.values()][2], "🎉 zeyno abone oldu!", 30000), 500);
    if (q.get("dans") === "1") setTimeout(() => { const v = [...kisiler.values()]; dansKomut(v[4].ad); setTimeout(() => dansKomut("davoltaa", true), 9000); }, 300);
    if (q.get("ban") === "1") setTimeout(() => { const v = [...kisiler.values()]; dayakBasla(v[5], false); dayakBasla(v[1], true); }, 300);
    if (q.get("duello") === "1") setTimeout(() => { const v = [...kisiler.values()]; duelloBasla({ ad: v[3].ad, rakip: v[4].ad, kazanan: v[4].ad, vurus: ["a", "r", "a", "r", "r"], coin: 48 }, v[3], v[4]); }, 300);
  } else { aktifler(); setInterval(aktifler, 4000); }
  setTimeout(() => location.reload(), 4 * 3600 * 1000);   // uzun yayında tazele
  requestAnimationFrame(ciz);
})();

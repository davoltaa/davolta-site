// Bilek Güreşi istemcisi (v2). Bota karşı mod tamamen burada; online mod giris/bilek.js (Durable Object) ile konuşur.
// Kural sayıları ve fonksiyonları sunucudaki giris/bilek_mantik.js ile BİREBİR aynı olmalı (testler karşılaştırır).
//
// His için: vuruş anında sonuç hemen gösterilir (online'da da; sunucu doğrular), vuruş zamanı olayın kendi zaman damgasından
// alınır, değerlendirmede 80 ms gecikme payı var. Kol fizikle akar (itki + sönüm).
// Görüntü: kamp gecesi, kütük masa; iki oyuncu sitedeki kendi karakterleriyle oturur (yoksa standart karakter).
(() => {
  'use strict';
  // ================================================================ kurallar (bilek_mantik.js ile aynı)
  const BG = Object.freeze({
    P0: 1800, Pmin: 950, hizlan: 0.96, iyi: 76, sup: 42, muk: 18, tolerans: 80,
    itMuk: 100, itSup: 72, itIyi: 50, itIska: 30, kombo: 0.12, komboMax: 5, direnis: 1.3, direnisEsik: 60,
    sonum: 2.5, ceza: 600, minAra: 150, gecikme: 500, bosTur: 2, kazan: 2, ara: 3000, tavan: 100,
  });
  function rng(s) {
    let d = s >>> 0;
    const f = () => { d = (d + 0x6D2B79F5) >>> 0; let t = d; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.durum = () => d;
    return f;
  }
  const aci360 = (a) => ((a % 360) + 360) % 360;
  const aciFark = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  const igneAci = (k, e) => aci360(k.a0 + k.yon * 360 * e / k.P);
  function yeniCark(onceki, e, tohum) {
    const r = rng(onceki ? onceki.s : tohum);
    const r1 = r(), r2 = r(), r3 = r();
    const a0 = onceki ? Math.round(igneAci(onceki, e)) : Math.floor(r1 * 360);
    const P = onceki ? Math.max(BG.Pmin, Math.round(onceki.P * BG.hizlan)) : BG.P0;
    const yon = onceki ? (r2 < 0.3 ? -onceki.yon : onceki.yon) : (r2 < 0.5 ? 1 : -1);
    const c = Math.round(aci360(a0 + yon * (110 + r3 * 190)));
    return { a0, P, yon, c, s: r.durum() };
  }
  const tekSonuc = (k, e) => { const d = aciFark(igneAci(k, e), k.c); return d <= BG.muk / 2 ? 'muk' : d <= BG.sup / 2 ? 'sup' : d <= BG.iyi / 2 ? 'iyi' : 'iska'; };
  const DEGER = { iska: 0, iyi: 1, sup: 2, muk: 3 };
  function degerlendir(k, e) {
    let en = 'iska';
    for (let d = 0; d <= BG.tolerans; d += 10) {
      if (e - d < 0) break;
      const s = tekSonuc(k, e - d);
      if (DEGER[s] > DEGER[en]) { en = s; if (en === 'muk') break; }
    }
    return en;
  }
  function itki(sonuc, kim, kombo, x) {
    const yon = kim === 0 ? 1 : -1;
    if (sonuc === 'iska') return -yon * BG.itIska;
    const taban = sonuc === 'muk' ? BG.itMuk : sonuc === 'sup' ? BG.itSup : BG.itIyi;
    const dir = yon * x < -BG.direnisEsik ? BG.direnis : 1;
    return yon * taban * (1 + BG.kombo * Math.min(kombo, BG.komboMax)) * dir;
  }
  const yeniKombo = (sonuc, kombo) => sonuc === 'iska' ? 0 : kombo + (sonuc === 'muk' ? 2 : 1);
  function adim(x, v, dt) { const k = BG.sonum, s = Math.exp(-k * dt); return [x + v * (1 - s) / k, v * s]; }

  // ================================================================ ayarlar
  const API = 'https://davolta-giris.davolta.workers.dev', WS = 'wss://davolta-giris.davolta.workers.dev';
  const BOT = {   // tepki aralığı (ms) ve sonuç olasılıkları; karakter = sitedeki hazır şablon
    kolay: { ad: 'Çırak Bot', sablon: 'Kartopu', ara: [1350, 1850], muk: 0.03, sup: 0.08, iyi: 0.45 },
    orta: { ad: 'Usta Bot', sablon: 'Punk', ara: [850, 1200], muk: 0.09, sup: 0.17, iyi: 0.48 },
    zor: { ad: 'Demir Bilek', sablon: 'Şövalye', ara: [650, 950], muk: 0.15, sup: 0.23, iyi: 0.44 },
  };
  const RENK = { muk: '#ffe25a', sup: '#ff8a2a', iyi: '#36e5d3', iska: '#ff4a7d', yazi: '#e9f1ff', soluk: '#8c97c4' };
  const AD = { muk: 'MÜKEMMEL!', sup: 'SÜPER!', iyi: 'İYİ', iska: 'ISKA' };
  const FONT = "'Silkscreen', 'Pixelify Sans', ui-monospace, monospace";
  const $ = (id) => document.getElementById(id);
  const G = () => window.DV_GIRIS, ben_ = () => (G() && G().me()) || null;
  const simdi = () => performance.timeOrigin + performance.now();
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const dokunmatik = matchMedia('(hover: none), (pointer: coarse)').matches;

  // ================================================================ durum
  const yeniIst = () => [{ muk: 0, sup: 0, iyi: 0, iska: 0, enKombo: 0 }, { muk: 0, sup: 0, iyi: 0, iska: 0, enKombo: 0 }];
  const S = {
    mod: null, zor: 'orta', ben: 0, adlar: ['Sen', 'Bot'], gor: [null, null],
    x: 0, v: 0, xg: 0, skor: [0, 0], tur: 1, faz: 'menu', bas: 0, turSonu: null,
    cark: null, ceza: 0, son: 0, kombo: [0, 0], ist: yeniIst(), vurusSay: 0,
    bot: { sonraki: 0, ceza: 0 }, tahmin: [], bekleyen: [], bosBekle: 0, rtt: 80,
    darbe: [], yazilar: [], par: [], sars: 0, sarsGuc: 0, flas: null, bitis: null,
  };
  let ws = null, fark = 0, wsHazir = null;

  // ================================================================ ses (kapatılabilir)
  let ses = localStorage.getItem('bilek_ses') !== '0', ac = null;
  function bip(f, sure = 0.08, tip = 'square', vol = 0.05, kay = 0) {
    if (!ses) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = tip; o.frequency.setValueAtTime(f, t); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + kay), t + sure);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + sure + 0.02);
    } catch (e) {}
  }
  const sesVurus = (s) => s === 'muk' ? (bip(180, 0.12, 'triangle', 0.09, -90), bip(990, 0.06, 'square', 0.04), setTimeout(() => bip(1480, 0.09, 'square', 0.035), 55))
    : s === 'sup' ? (bip(165, 0.11, 'triangle', 0.08, -75), bip(880, 0.07, 'square', 0.035))
    : s === 'iyi' ? (bip(150, 0.1, 'triangle', 0.07, -60), bip(740, 0.06, 'square', 0.03)) : bip(120, 0.2, 'sawtooth', 0.05, -50);
  const sesCarpma = () => { bip(90, 0.35, 'triangle', 0.12, -55); bip(60, 0.4, 'sawtooth', 0.05, -25); };

  // ================================================================ ekranlar
  function ekran(id) {
    for (const e of ['ekMenu', 'ekBekle', 'ekOyun', 'ekSonuc']) $(e).hidden = e !== id;
    $('siraKart').hidden = !(id === 'ekMenu' || id === 'ekSonuc');
    if (id !== 'ekOyun') window.scrollTo({ top: 0 });
  }
  function bekleGoster(baslik, yazi, kod) {
    $('bekleBaslik').textContent = baslik; $('bekleYazi').textContent = yazi || '';
    $('bekleKod').hidden = !kod; $('bekleKod').textContent = kod || '';
    ekran('ekBekle');
  }

  // ================================================================ karakterler
  const KY = window.YOKarakter;
  const karOnbellek = new Map();   // ad_küçük → karakter | null
  async function karakterGetir(adlar) {
    const eksik = adlar.map((a) => String(a || '').toLowerCase()).filter((a) => a && !karOnbellek.has(a));
    if (eksik.length) {
      try {
        const r = await fetch(API + '/karakterler?u=' + encodeURIComponent(eksik.join(',')));
        const j = r.ok ? await r.json() : {};
        for (const a of eksik) karOnbellek.set(a, (j.items || {})[a] || null);
      } catch (e) { for (const a of eksik) karOnbellek.set(a, null); }
    }
    return adlar.map((a) => karOnbellek.get(String(a || '').toLowerCase()) || null);
  }
  // Karakteri olmayan: standart karakter. İki taraf aynı görünmesin diye rakibin standardı kırmızı kapşonlu.
  const STANDART = [null, { ustR: '#d8384c', ust2R: '#ffe0e4', sacR: '#16131c' }];
  function gorunus(g, i) {
    if (!KY) return null;
    const o = KY.dogrula(g || { ...KY.VARSAYILAN, ...(STANDART[i] || {}) });
    o.el = 'yok';   // elde eşya olmasın (kılıç vs. bileğin üstüne biniyor)
    return o;
  }
  function sablon(ad) { return KY && KY.SABLON[ad] ? { ...KY.VARSAYILAN, ...KY.SABLON[ad] } : null; }
  async function gorunusKur(adlar, sabit) {
    S.gor = [gorunus(null, 0), gorunus(null, 1)];
    // sabit: bot gibi önceden bilinen karakterler; null olan yerler sitedeki karakterden gelir
    const ara = adlar.map((a, i) => (sabit && sabit[i] !== undefined) ? null : a);
    const gelen = await karakterGetir(ara.filter(Boolean));
    let j = 0;
    for (let i = 0; i < 2; i++) {
      if (sabit && sabit[i] !== undefined) S.gor[i] = gorunus(sabit[i], i);
      else { const g = gelen[j++]; S.gor[i] = gorunus(g, i); }
    }
    spriteOnbellek.clear();
    // oyun ortasında yeni sprite üretimi takılma yapmasın: hepsini şimdi (geri sayımda) hazırla
    for (const i of [0, 1]) for (const ifade of ['acik', 'kirp', 'mutlu', 'uyku']) for (let kz = 0; kz <= 3; kz++) sprite(i, ifade, kz, 'yana');
    for (const i of [0, 1]) sprite(i, 'mutlu', 0, 'yukari2');
  }

  // renk yardımcıları
  const hex2 = (h) => { h = String(h || '#888888').replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const rgb = (c) => '#' + c.map((v) => Math.round(sinir(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const karis = (a, b, t) => { const x = hex2(a), y = hex2(b); return rgb(x.map((v, i) => v + (y[i] - v) * t)); };
  const koyu = (a, k = 0.72) => rgb(hex2(a).map((v) => v * k));

  // Sprite: oturan karakter, ön kolu masaya uzanmış. Zorlandıkça yüz kızarır (ten rengi 4 kademede kırmızıya kayar).
  const spriteOnbellek = new Map();
  function sprite(i, ifade, kizar, kol) {
    const anahtar = i + ifade + kizar + kol;
    let c = spriteOnbellek.get(anahtar);
    if (c) return c;
    const g0 = S.gor[i];
    c = document.createElement('canvas'); c.width = c.height = 32;
    if (KY && g0) {
      const g = { ...g0, ten: kizar ? karis(g0.ten, '#e0402a', kizar * 0.13) : g0.ten };
      const poz = { oturma: true, ifade, kolO: kol, kolA: kol === 'yukari2' ? 'yana' : 'normal' };
      const ara = document.createElement('canvas'); ara.width = ara.height = 32;
      KY.kare(g, poz).yaz(ara.getContext('2d'), 0, 0);
      const x = c.getContext('2d');
      if (i !== S.ben) { x.translate(32, 0); x.scale(-1, 1); }   // rakip sağda, aynalı
      x.drawImage(ara, 0, 0);
    }
    spriteOnbellek.set(anahtar, c);
    return c;
  }
  const ten = (i, kizar = 0) => { const g = S.gor[i]; const t = g ? g.ten : '#e8b48a'; return kizar ? karis(t, '#e0402a', kizar * 0.13) : t; };
  const kiyafet = (i) => { const g = S.gor[i]; if (!g) return i === S.ben ? '#36e5d3' : '#ff4a7d'; return g.ust === 'atlet' ? g.ten : g.ust === 'kamp_ceket' ? '#1b2440' : g.ustR; };
  const TARAF = (i) => i === S.ben ? '#36e5d3' : '#ff4a7d';   // ben hep turkuaz, rakip hep pembe
  const vurguRenk = (i) => { const g = S.gor[i]; let c = g ? (g.ust === 'kamp_ceket' ? '#36e5d3' : g.ustR) : (i === S.ben ? '#36e5d3' : '#ff4a7d'); const p = hex2(c); if (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] < 70) c = karis(c, '#ffffff', 0.45); return c; };

  // ================================================================ maç (ortak)
  async function macHazirla(adlar, ben, sabit) {
    S.adlar = adlar; S.ben = ben; S.x = S.v = S.xg = 0; S.skor = [0, 0]; S.tur = 1; S.cark = null;
    S.ist = yeniIst(); S.kombo = [0, 0]; S.vurusSay = 0; S.tahmin = []; S.bekleyen = []; S.bosBekle = 0;
    S.yazilar = []; S.par = []; S.halka = []; S.darbe = []; S.turSonu = null; S.bitis = null; S.pesOnay = 0;
    $('bPes').textContent = 'Pes et';
    S.faz = 'hazir';
    ekran('ekOyun');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // boşluk tuşu bir düğmeye basmasın
    $('ekOyun').scrollIntoView({ block: 'center' });
    await gorunusKur(adlar, sabit);
  }
  function geriSay(bas) { S.faz = 'geri'; S.bas = bas; S.cark = null; S.ceza = 0; }
  function turBasla(cark) {
    S.faz = 'oyun'; S.x = S.v = 0; S.ceza = 0; S.son = 0; S.kombo = [0, 0]; S.tahmin = []; S.bekleyen = []; S.bosBekle = 0;
    S.cark = cark; S.turSonu = null;
    bip(520, 0.12, 'square', 0.05); setTimeout(() => bip(780, 0.16, 'square', 0.05), 90);
  }

  // Bir vuruşun görüntüsü (sonuç zaten belli): yazı, ses, kıvılcım, darbe
  function vurusGoster(kim, sonuc, bos, kombo) {
    const T = simdi(), benim = kim === S.ben;
    S.darbe.push({ t: T, yon: (kim === S.ben ? 1 : -1) * (sonuc === 'iska' ? -0.5 : sonuc === 'muk' ? 1.4 : sonuc === 'sup' ? 1.2 : 1) });
    const [hx, hy] = elHi();
    if (benim) {
      sesVurus(sonuc);
      yaziEkle(bos ? 'GEÇ KALDIN' : AD[sonuc], RENK[sonuc], 480, 292, sonuc === 'muk' ? 48 : sonuc === 'sup' ? 42 : 36, 650);
      if (sonuc === 'muk') { S.sars = T + 200; S.sarsGuc = 7; S.flas = { t: T, renk: RENK.muk }; }
      else if (sonuc === 'sup') { S.sars = T + 140; S.sarsGuc = 4; }
      if (sonuc === 'iska') { S.sars = T + 160; S.sarsGuc = 4; }
      if (sonuc !== 'iska') S.komboPat = T;
    } else {
      if (sonuc === 'muk') { bip(200, 0.1, 'triangle', 0.06, -80); S.sars = T + 120; S.sarsGuc = 3; }
      else if (sonuc === 'sup') bip(185, 0.09, 'triangle', 0.05, -60);
      else if (sonuc === 'iyi') bip(170, 0.08, 'triangle', 0.045, -50);
      yaziEkle(sonuc === 'iska' ? 'ıska' : AD[sonuc], sonuc === 'iska' ? RENK.soluk : RENK.iska, 740, 236, 24, 600);
    }
    if (sonuc === 'muk') halka(hx, hy, RENK.muk, 95); else if (sonuc === 'sup') halka(hx, hy, RENK.sup, 65);
    if (sonuc !== 'iska') kivilcim(hx, hy, sonuc === 'muk' ? 22 : sonuc === 'sup' ? 15 : 9, sonuc === 'muk' ? RENK.muk : sonuc === 'sup' ? RENK.sup : TARAF(kim), sonuc === 'muk' ? 7 : sonuc === 'sup' ? 5.5 : 4.5);
    else toz(hx, hy, 6);
  }
  function yaziEkle(metin, renk, x, y, boy, sure) { S.yazilar.push({ t: simdi(), metin, renk, x, y, boy, sure }); if (S.yazilar.length > 8) S.yazilar.shift(); }
  function kivilcim(x, y, n, renk, hiz) {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, h = hiz * (0.4 + Math.random()); S.par.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 2, omur: 380 + Math.random() * 300, t: simdi(), renk, boy: 4 + (Math.random() * 4 | 0), g: 0.25 }); }
  }
  // Efektler: şok halkası, konfeti, seri ateşi (hepsi büyük tuvalde, ayrı DOM yok; hareketi azalt açıksa kapalı)
  const AZ_HAREKET = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function halka(x, y, renk, r) { if (AZ_HAREKET) return; (S.halka = S.halka || []).push({ x, y, renk, r, t: simdi() }); if (S.halka.length > 6) S.halka.shift(); }
  function konfeti(n, renkler) {
    if (AZ_HAREKET) return; const T = simdi();
    for (let i = 0; i < n; i++) S.par.push({ x: Math.random() * 960, y: -10 - Math.random() * 120, vx: (Math.random() - 0.5) * 2.4, vy: 1.5 + Math.random() * 2.5, omur: 2200 + Math.random() * 1200, t: T, renk: renkler[i % renkler.length], boy: 6 + (Math.random() * 6 | 0), g: 0.03 });
  }
  function efektCiz(T) {
    if (S.halka && S.halka.length) {
      S.halka = S.halka.filter((h) => T - h.t < 380);
      c.save();
      for (const h of S.halka) { const a = (T - h.t) / 380; c.globalAlpha = 0.85 * (1 - a); c.strokeStyle = h.renk; c.lineWidth = 8 * (1 - a) + 1; c.beginPath(); c.arc(h.x, h.y, 10 + h.r * Math.sqrt(a), 0, Math.PI * 2); c.stroke(); }
      c.restore();
    }
    // seri ateşi: kombom 4+ iken elimden kor yükselir
    if (!AZ_HAREKET && S.faz === 'oyun' && S.kombo[S.ben] >= 4 && Math.random() < 0.35 + 0.08 * Math.min(5, S.kombo[S.ben] - 4)) {
      const [hx, hy] = elHi(); S.par.push({ x: hx + (Math.random() - 0.5) * 26, y: hy - 6, vx: (Math.random() - 0.5) * 0.8, vy: -1.6 - Math.random() * 1.4, omur: 420 + Math.random() * 260, t: T, renk: Math.random() < 0.5 ? RENK.muk : RENK.sup, boy: 4 + (Math.random() * 3 | 0), g: -0.01 });
    }
    // tehlike: masaya yaklaştıysam kenarlar kırmızı nabız atar
    if (S.faz === 'oyun' && benX() < -BG.direnisEsik) {
      if (!S.vinyet) { const g = c.createRadialGradient(480, 270, 180, 480, 270, 560); g.addColorStop(0, 'rgba(255,40,70,0)'); g.addColorStop(1, 'rgba(255,40,70,0.55)'); S.vinyet = g; }
      c.save(); c.globalAlpha = 0.45 + 0.35 * Math.sin(T / 110); c.fillStyle = S.vinyet; c.fillRect(0, 0, 960, 540); c.restore();
    }
  }
  function toz(x, y, n) {
    for (let i = 0; i < n; i++) { const a = Math.PI + Math.random() * Math.PI; S.par.push({ x: x + (Math.random() - 0.5) * 30, y, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 1.2, omur: 500 + Math.random() * 300, t: simdi(), renk: '#9a8a76', boy: 6 + (Math.random() * 6 | 0), g: -0.02 }); }
  }

  // Tur bitti (iki modda da): kol masaya çarptı
  function turBitti(kazanan, skor, T) {
    S.skor = skor; S.x = kazanan === 0 ? BG.tavan : -BG.tavan; S.v = 0; S.xg = S.x; S.cark = null;
    S.turSonu = { t: T, kazanan };
    sesCarpma(); S.sars = T + 380; S.sarsGuc = 12;
    const [hx, hy] = elHi(); toz(hx, hy + 30, 26); halka(hx, hy + 20, '#ffffff', 150);
    const benim = kazanan === S.ben;
    if (benim) konfeti(40, [RENK.muk, RENK.iyi, '#ffffff']);
    if (skor[kazanan] < BG.kazan) yaziEkle(benim ? 'TURU ALDIN!' : 'TURU KAYBETTİN', benim ? RENK.muk : RENK.iska, 480, 290, 54, 1500);
  }

  // ================================================================ vuruş (oyuncu)
  function olayZamani(e) {
    const t = e && e.timeStamp ? performance.timeOrigin + e.timeStamp : 0, n = simdi();
    return t && t <= n && n - t < 300 ? t : n;   // olayın kendi zamanı: çizim gecikmesi araya girmesin
  }
  function vur(Tv) {
    if (S.faz !== 'oyun' || !S.cark) return;
    const T = Tv || simdi(), kim = S.ben;
    if (T < S.ceza || T - S.son < BG.minAra) return;
    const k = S.cark, e = Math.round(T - k.t0);   // tam ms: sunucuyla birebir aynı hesap
    if (e < 0 || (S.mod === 'online' && e > BG.bosTur * k.P)) return;   // online: boşa dönen iğneyi sunucu ıska sayar
    S.son = T;
    const sonuc = degerlendir(k, e);
    if (S.mod === 'online') gonder({ tip: 'vur', e: Math.round(e) });
    benimSonuc(sonuc, e, k.t0 + e, false);   // yeni çark tam vuruş anında başlar (sunucu da öyle)
  }
  // Benim vuruşumun etkisi: hemen uygulanır. Online'da sunucu sonra doğrular (tahmin).
  function benimSonuc(sonuc, e, T, bos) {
    const kim = S.ben, dv = itki(sonuc, kim, S.kombo[kim], S.x);
    S.v += dv;
    S.kombo[kim] = yeniKombo(sonuc, S.kombo[kim]);
    S.ist[kim][sonuc]++; S.ist[kim].enKombo = Math.max(S.ist[kim].enKombo, S.kombo[kim]);
    if (sonuc === 'iska') S.ceza = T + BG.ceza;
    const yeni = { ...yeniCark(S.cark, e), t0: sonuc === 'iska' ? T + BG.ceza : T };
    if (S.mod === 'online') { S.tahmin.push(yeni); S.bekleyen.push({ dv, t: T }); }
    if (!bos) S.iz = { t: T, aci: igneAci(S.cark, e), c: S.cark.c, sonuc };   // çarkta basılan yerin gölgesi
    S.cark = yeni; S.vurusSay++;
    vurusGoster(kim, sonuc, bos, S.kombo[kim]);
    if (S.mod === 'bot') turKontrolBot(T);
  }

  // ================================================================ bota karşı
  function sesHazirla() { if (!ses) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} }
  async function botBasla(zor) {
    sesHazirla();
    S.mod = 'bot'; S.zor = zor;
    const u = ben_(), benAd = u ? u.n : 'Sen';
    await macHazirla([benAd, BOT[zor].ad], 0, u ? [undefined, sablon(BOT[zor].sablon)] : [null, sablon(BOT[zor].sablon)]);
    geriSay(simdi() + BG.ara);
  }
  const rast = ([a, b]) => a + Math.random() * (b - a);
  function botTurBasla(T) {
    turBasla({ ...yeniCark(null, 0, (Math.random() * 4294967296) >>> 0), t0: T });
    S.bot.sonraki = T + rast(BOT[S.zor].ara) + 250; S.bot.ceza = 0;
  }
  function botTik(T) {
    if (T < S.bot.sonraki || T < S.bot.ceza) return;
    const b = BOT[S.zor], r = Math.random(), botX = -S.x;   // bot kendi tarafından
    const s = r < b.muk ? 'muk' : r < b.muk + b.sup ? 'sup' : r < b.muk + b.sup + b.iyi ? 'iyi' : 'iska';
    S.bot.sonraki = T + rast(b.ara) * (botX < -50 ? 0.88 : 1);   // köşeye sıkışınca biraz hızlanır
    if (s === 'iska') S.bot.ceza = T + BG.ceza;
    S.v += itki(s, 1, S.kombo[1], S.x);
    S.kombo[1] = yeniKombo(s, S.kombo[1]);
    S.ist[1][s]++;
    vurusGoster(1, s, false, S.kombo[1]);
  }
  function turKontrolBot(T) {
    if (Math.abs(S.x) < BG.tavan || S.faz !== 'oyun') return;
    const kazanan = S.x > 0 ? 0 : 1, skor = S.skor.slice(); skor[kazanan]++;
    turBitti(kazanan, skor, T);
    if (skor[kazanan] >= BG.kazan) return bitir(kazanan, 'skor');
    S.tur++; S.faz = 'tursonu';
    setTimeout(() => { if (S.mod === 'bot' && S.faz === 'tursonu') geriSay(simdi() + BG.ara - 1200); }, 1200);
  }

  // ================================================================ online
  function gonder(m) { try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); } catch (e) {} }
  async function baglan() {
    if (ws && ws.readyState === 1) return true;
    if (wsHazir) return wsHazir;
    wsHazir = (async () => {
      let bilet;
      try {   // girişli ise Kick hesabıyla, değilse misafir olarak
        const tok = ben_() && G() && G().tok();
        const r = await fetch(API + '/bilek/bilet', { method: 'POST', headers: tok ? { Authorization: 'Bearer ' + tok } : {} });
        const j = await r.json(); if (!j.ok) return false; bilet = j.bilet;
      } catch { return false; }
      return new Promise((coz) => {
        const s = new WebSocket(WS + '/bilek/ws?b=' + encodeURIComponent(bilet));
        const olcum = [];
        s.onopen = () => { ws = s; for (let i = 0; i < 5; i++) setTimeout(() => gonder({ tip: 'ping', i: simdi() }), i * 120); };
        s.onmessage = (ev) => {
          let m; try { m = JSON.parse(ev.data); } catch { return; }
          if (m.tip === 'pong') {
            const T = simdi(), rtt = T - m.i; olcum.push([rtt, m.T - (m.i + rtt / 2)]);
            olcum.sort((a, b) => a[0] - b[0]); fark = olcum[0][1]; S.rtt = olcum[0][0];   // en kısa gidiş-dönüş en doğrusu
            if (olcum.length === 3) coz(true);
            return;
          }
          mesaj(m);
        };
        s.onclose = () => {
          ws = null; wsHazir = null; coz(false);
          if (S.mod === 'online' && ['hazir', 'geri', 'oyun', 'tursonu'].includes(S.faz)) { S.faz = 'bitti'; yaziEkle('BAĞLANTI KOPTU', RENK.iska, 480, 290, 40, 2000); setTimeout(() => ekran('ekMenu'), 1800); }
          else if (!$('ekBekle').hidden) ekran('ekMenu');
        };
        setTimeout(() => coz(olcum.length > 0), 4000);
      });
    })();
    const ok = await wsHazir; if (!ok) wsHazir = null; return ok;
  }
  const yerel = (t) => t - fark;   // sunucu zamanı → bu bilgisayarın zamanı
  const ayni = (a, b) => a && b && a.a0 === b.a0 && a.c === b.c && a.P === b.P && a.yon === b.yon;
  // Sunucu durumu geldi: yolda olan (sunucunun henüz görmediği) kendi itkilerimi ekleyip yumuşakça ona kay
  function durumDuzelt(sx, sv, sert) {
    const T = simdi();
    S.bekleyen = S.bekleyen.filter((b) => T - b.t < 1500);
    [sx, sv] = adim(sx, sv, sinir(S.rtt / 2000, 0, 0.25));
    for (const b of S.bekleyen) { const dt = (T - b.t) / 1000, s = Math.exp(-BG.sonum * dt); sv += b.dv * s; sx += b.dv * (1 - s) / BG.sonum; }
    const k = sert ? 0.6 : 0.3;
    S.x += (sx - S.x) * k; S.v += (sv - S.v) * k;
  }
  function mesaj(m) {
    switch (m.tip) {
      case 'hos': if (m.cevrim > 1) $('cevrimNot').textContent = 'Şu an online: ' + m.cevrim + ' kişi'; break;
      case 'sira': bekleGoster('Rakip aranıyor…', 'Biri gelince maç hemen başlar. Arkadaşına da "Rastgele rakip bul" dedirtebilirsin.'); break;
      case 'oda': bekleGoster('Oda kodun', 'Bu kodu yayında söyle. İlk giren izleyiciyle maç başlar.', m.kod); break;
      case 'iptal': if (!$('ekBekle').hidden) ekran('ekMenu'); break;
      case 'hata': alert(m.m); break;
      case 'mac': S.mod = 'online'; macHazirla(m.ad, m.ben); break;
      case 'geri': geriSay(yerel(m.bas)); break;
      case 'basla': turBasla({ ...m.cark, t0: yerel(m.cark.t0) }); break;
      case 'd': if (S.faz === 'oyun') durumDuzelt(m.x, m.v, false); break;
      case 'vurus':
        if (m.kim === S.ben) {
          if (m.bos) { S.bosBekle++; S.kombo[S.ben] = m.kombo; S.ist[S.ben].iska++; S.ceza = simdi() + BG.ceza; vurusGoster(S.ben, 'iska', true, 0); }
          else { S.bekleyen.shift(); S.kombo[S.ben] = m.kombo; }
        } else {
          S.kombo[m.kim] = m.kombo; S.ist[m.kim][m.sonuc]++;
          vurusGoster(m.kim, m.sonuc, m.bos, m.kombo);
        }
        if (S.faz === 'oyun') durumDuzelt(m.x, m.v, true);
        break;
      case 'cark': {
        const k = { ...m.cark, t0: yerel(m.cark.t0) };
        if (S.bosBekle > 0) { S.bosBekle--; S.tahmin = []; S.cark = k; break; }
        const t = S.tahmin.shift();
        if (!ayni(t, m.cark)) { S.tahmin = []; S.cark = k; }   // tahmin tutmadı: sunucununki doğru
        break;
      }
      case 'tur': turBitti(m.kazanan, m.skor, simdi()); S.tur = m.tur; S.faz = 'tursonu'; setTimeout(() => { if (S.faz === 'tursonu') geriSay(yerel(m.bas)); }, 1200); break;
      case 'bitti':
        if (m.ist) S.ist = m.ist;
        if (m.sebep === 'skor') turBitti(m.kazanan, m.skor, simdi()); else S.skor = m.skor;
        bitir(m.kazanan, m.sebep);
        break;
    }
  }
  async function onlineIs(is) {
    sesHazirla();
    bekleGoster('Bağlanıyor…', '');
    if (!(await baglan())) { alert('Sunucuya bağlanılamadı. Biraz sonra tekrar dene.'); ekran('ekMenu'); return; }
    gonder(is);
  }

  // ================================================================ bitiş
  function bitir(kazanan, sebep) {
    S.faz = 'bitti'; S.cark = null;
    const T = simdi(), kazandim = kazanan === S.ben;
    S.bitis = { t: T, kazanan };
    if (kazandim) konfeti(140, [RENK.muk, RENK.sup, RENK.iyi, '#ff7a9e', '#b58cff', '#ffffff']);
    if (kazandim) { setTimeout(() => { bip(523, 0.1); setTimeout(() => bip(659, 0.1), 110); setTimeout(() => bip(784, 0.25), 220); }, 300); }
    else setTimeout(() => bip(110, 0.4, 'sawtooth', 0.05, -40), 300);
    yaziEkle(kazandim ? 'KAZANDIN!' : 'KAYBETTİN', kazandim ? RENK.muk : RENK.iska, 480, 290, 64, 2400);
    setTimeout(() => {
      if (S.faz !== 'bitti') return;
      $('snBaslik').textContent = kazandim ? '💪 Kazandın!' : 'Kaybettin';
      $('snAlt').textContent = (sebep === 'kacti' ? (kazandim ? 'Rakip kaçtı. ' : '') : sebep === 'pes' ? (kazandim ? 'Rakip pes etti. ' : 'Pes ettin. ') : '') +
        S.adlar[S.ben] + ' ' + S.skor[S.ben] + ' – ' + S.skor[1 - S.ben] + ' ' + S.adlar[1 - S.ben] + (S.mod === 'online' ? ' · sıralamaya yazıldı' : ' · bot maçı, sıralamaya yazılmaz');
      const i = S.ist[S.ben]; $('snMuk').textContent = i.muk; $('snSup').textContent = i.sup || 0; $('snIyi').textContent = i.iyi; $('snIska').textContent = i.iska;
      ekran('ekSonuc');
      if (S.mod === 'online') setTimeout(() => siraGoster(true), 800);
    }, sebep === 'skor' ? 2200 : 900);
  }

  // ================================================================ çizim
  // Sahne 240x135 piksel tuvalde çizilir, 4 kat büyütülür (960x540). Yazılar, çark ve kıvılcımlar büyük tuvalde (keskin).
  const cv = $('sahne'), c = cv.getContext('2d');
  const LW = 240, LH = 135, K = 4;
  const lo = document.createElement('canvas'); lo.width = LW; lo.height = LH;
  const l = lo.getContext('2d');
  l.imageSmoothingEnabled = false; c.imageSmoothingEnabled = false;
  const MASA = 107, PIV = [120, 107], R_EL = 15, SY = 54, SX = 56;   // masa üstü, kol döngü merkezi, el yarıçapı, karakter yeri
  // Benim tarafım hep solda; benX > 0 → ben önde
  const benX = () => (S.ben === 0 ? S.xg : -S.xg);
  function aciHesapla(T) {
    let th = sinir(benX() / 100, -1, 1) * 1.12;
    for (const d of S.darbe) { const a = T - d.t; if (a < 260) th += d.yon * 0.13 * Math.exp(-a / 70) * Math.sin(Math.min(1, a / 40) * Math.PI / 2 + 0.6); }
    const gerg = 1 - Math.abs(benX()) / 160;
    if (S.faz === 'oyun') th += Math.sin(T / 160) * 0.012 * gerg;   // hafif, yavaş zorlanma salınımı
    return th;
  }
  function elLo(T = simdi()) { const th = aciHesapla(T); return [PIV[0] + R_EL * Math.sin(th), PIV[1] - R_EL * Math.cos(th)]; }
  function elHi() { const [x, y] = elLo(); return [x * K, y * K]; }

  // Sabit arka plan (bir kez çizilir)
  const arka = document.createElement('canvas'); arka.width = LW; arka.height = LH;
  const YILDIZ = [];
  (function arkaCiz() {
    const a = arka.getContext('2d'), r = rng(20261205);
    const g = a.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, '#05081a'); g.addColorStop(1, '#1a1c44');
    a.fillStyle = g; a.fillRect(0, 0, LW, 96);
    for (let i = 0; i < 60; i++) YILDIZ.push([Math.floor(r() * LW), Math.floor(r() * 70), r()]);
    // ay
    a.fillStyle = '#f3efd8'; a.fillRect(196, 12, 10, 10); a.fillRect(195, 13, 12, 8); a.fillRect(197, 11, 8, 12);
    a.fillStyle = '#d6d0b4'; a.fillRect(199, 15, 2, 2); a.fillRect(202, 19, 2, 1); a.fillRect(198, 19, 1, 1);
    // uzak tepeler
    a.fillStyle = '#121633';
    for (let x = 0; x < LW; x++) { const h = 80 + Math.sin(x / 23) * 4 + Math.sin(x / 9 + 2) * 2; a.fillRect(x, h, 1, 96 - h); }
    // çam ağaçları (siluet)
    a.fillStyle = '#0a0d22';
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(r() * LW), h = 12 + Math.floor(r() * 22), taban = 97;
      for (let y = 0; y < h; y++) { const w = Math.floor((y / h) * (h * 0.32)) + 1; if ((y % 5) === 4) continue; a.fillRect(x - w, taban - h + y, w * 2 + 1, 1); }
      a.fillRect(x, taban - 3, 1, 3);
    }
    // zemin
    a.fillStyle = '#121d1a'; a.fillRect(0, 96, LW, LH - 96);
    a.fillStyle = '#18271f'; for (let i = 0; i < 70; i++) a.fillRect(Math.floor(r() * LW), 97 + Math.floor(r() * 38), 2, 1);
    a.fillStyle = '#0d1512'; a.fillRect(0, 96, LW, 1);
    // çadır (sağ arkada)
    a.fillStyle = '#2a3360'; for (let y = 0; y < 18; y++) a.fillRect(206 - y, 80 + y, y * 2 + 1, 1);
    a.fillStyle = '#1a2044'; for (let y = 6; y < 18; y++) a.fillRect(206 - Math.floor((y - 6) / 2), 80 + y, (y - 6) + 1, 1);
    a.fillStyle = '#3a4785'; for (let y = 0; y < 18; y++) a.fillRect(206 - y, 80 + y, 1, 1);
    // oturma kütükleri
    for (const x of [70, 142]) {
      a.fillStyle = '#4a2f1c'; a.fillRect(x, 111, 28, 10); a.fillStyle = '#6b4428'; a.fillRect(x, 110, 28, 2);
      a.fillStyle = '#3a2414'; a.fillRect(x + 6, 114, 1, 6); a.fillRect(x + 17, 113, 1, 7);
    }
  })();
  // Masa (karakterlerin bacaklarının önünde)
  function masaCiz() {
    l.fillStyle = '#3a2414'; l.fillRect(98, MASA + 2, 44, 16);
    l.fillStyle = '#5a3a22'; l.fillRect(99, MASA + 2, 42, 15);
    l.fillStyle = '#4a2f1c'; for (const x of [104, 113, 121, 131, 137]) l.fillRect(x, MASA + 4, 1, 12);
    l.fillStyle = '#7a5232'; l.fillRect(96, MASA - 1, 48, 4);
    l.fillStyle = '#a8743f'; l.fillRect(97, MASA - 1, 46, 2);
    l.fillStyle = '#8a5e34'; l.fillRect(108, MASA - 1, 24, 1); l.fillRect(114, MASA, 12, 1);
    l.fillStyle = '#2a1a0e'; l.fillRect(97, MASA + 17, 46, 2);
  }
  // Kamp ateşi (sol arkada) ve ışığı
  function atesCiz(T) {
    const x = 26, y = 100;
    l.fillStyle = '#3a2414'; l.fillRect(x - 7, y, 14, 2); l.fillStyle = '#5a3a22'; l.fillRect(x - 5, y - 1, 10, 2);
    const r = rng(Math.floor(T / 90));
    const alev = [['#e8452c', 7, 12], ['#ff8a2a', 5, 9], ['#ffd23f', 3, 5]];
    for (const [renk, w, h] of alev) {
      l.fillStyle = renk;
      for (let i = -w; i <= w; i++) { const hh = Math.max(0, Math.round(h * (1 - Math.abs(i) / (w + 1)) + (r() - 0.5) * 4)); l.fillRect(x + i, y - hh, 1, hh); }
    }
    // kıvılcımlar
    l.fillStyle = '#ffd23f';
    for (let i = 0; i < 4; i++) { const p = ((T / 900 + i * 0.27) % 1); l.fillRect(x + Math.round(Math.sin(T / 300 + i * 2) * 4), Math.round(y - 12 - p * 30), 1, 1); }
  }
  function isikCiz(T) {
    const t = 0.85 + Math.sin(T / 120) * 0.08 + Math.sin(T / 47) * 0.05;
    l.save(); l.globalCompositeOperation = 'lighter';
    let g = l.createRadialGradient(26, 94, 2, 26, 94, 95 * t);
    g.addColorStop(0, 'rgba(255,140,50,0.32)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    l.fillStyle = g; l.fillRect(0, 0, LW, LH);
    // masa üstünde hafif fener ışığı (kollara odak)
    g = l.createRadialGradient(120, 88, 4, 120, 88, 60);
    g.addColorStop(0, 'rgba(120,150,255,0.10)'); g.addColorStop(1, 'rgba(120,150,255,0)');
    l.fillStyle = g; l.fillRect(0, 0, LW, LH);
    l.restore();
  }
  // Piksel çizgi (kalınlığı başta w0, sonda w1)
  function cizgi(x0, y0, x1, y1, w0, w1, renk) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    l.fillStyle = renk;
    for (let i = 0; i <= n; i++) { const t = i / n, w = Math.round(w0 + (w1 - w0) * t); l.fillRect(Math.round(x0 + (x1 - x0) * t - w / 2), Math.round(y0 + (y1 - y0) * t - w / 2), w, w); }
  }
  // Bir oyuncunun hali: ifade, kızarma, öne/arkaya eğilme
  function hal(i, T) {
    const benimTaraf = i === S.ben, x = benimTaraf ? benX() : -benX();   // x > 0: bu oyuncu önde
    let ifade = 'acik', kizar = 0, kol = 'yana', egil = x > 35 ? 1 : x < -35 ? -1 : 0;
    if (S.faz === 'oyun' || S.faz === 'tursonu' || S.faz === 'bitti') {
      kizar = S.faz === 'oyun' ? sinir(Math.floor((60 - x) / 40), 0, 3) : 0;
      if (x < -45) ifade = 'kirp'; else if (x > 55) ifade = 'mutlu';
    }
    const ts = S.turSonu, bt = S.bitis;
    if (ts && S.faz !== 'oyun') { const kaz = ts.kazanan === i; ifade = kaz ? 'mutlu' : 'kirp'; kizar = kaz ? 0 : 2; }
    if (bt) { const kaz = bt.kazanan === i; ifade = kaz ? 'mutlu' : 'uyku'; kol = kaz && T - bt.t > 500 ? 'yukari2' : 'yana'; egil = kaz ? 0 : -2; kizar = 0; }
    // titreme: zorlanan taraf 1 piksel titrer
    const titre = S.faz === 'oyun' && x < -70 && Math.floor(T / 180) % 2 ? 1 : 0;   // sadece masaya çok yakınken, yavaş
    return { ifade, kizar, kol, egil, titre };
  }
  function karakterCiz(T) {
    const h = [hal(S.ben, T), hal(1 - S.ben, T)];
    const nefes = Math.floor(T / 700) % 2;
    // ben solda
    const xB = SX + h[0].egil + h[0].titre, xR = LW - SX - 64 - h[1].egil - h[1].titre;
    l.drawImage(sprite(S.ben, h[0].ifade, h[0].kizar, h[0].kol), xB, SY + (S.faz === 'oyun' ? 0 : nefes), 64, 64);
    l.drawImage(sprite(1 - S.ben, h[1].ifade, h[1].kizar, h[1].kol), xR, SY + (S.faz === 'oyun' ? 0 : 1 - nefes), 64, 64);
    // ter damlaları
    for (const [k, i] of [[0, S.ben], [1, 1 - S.ben]]) {
      if (h[k].kizar >= 2 && S.faz === 'oyun' && Math.random() < 0.05) {
        const bx = k === 0 ? xB + 22 + Math.random() * 20 : xR + 22 + Math.random() * 20;
        S.par.push({ x: bx * K, y: (SY + 24) * K, vx: (k === 0 ? -1 : 1) * 0.6, vy: -1.2, omur: 600, t: T, renk: '#8fd8ff', boy: 4, g: 0.12 });
      }
    }
    return { xB, xR, h };
  }
  function kollarCiz(T, kc) {
    const bitis = S.bitis && T - S.bitis.t > 500;
    if (bitis) return;   // kazanan kolunu kaldırdı, eller ayrıldı
    const [hx, hy] = elLo(T);
    const e0 = [kc.xB + 55, MASA - 2], e1 = [kc.xR + 9, MASA - 2];
    const kz = [kc.h[0].kizar, kc.h[1].kizar];
    // rakibin kolu önce (arkada)
    for (const [k, e] of [[1, e1], [0, e0]]) {
      const i = k === 0 ? S.ben : 1 - S.ben, t = ten(i, kz[k]);
      cizgi(e[0], e[1] + 1, hx, hy + 1, 4, 3, koyu(t, 0.6));
      cizgi(e[0], e[1], hx, hy, 4, 3, t);
      cizgi(e[0] + (k === 0 ? -1 : 1), e[1] - 1, hx, hy - 1, 1, 1, karis(t, '#ffffff', 0.25));
      // dirsek ve kol ucu (yen)
      l.fillStyle = kiyafet(i); l.fillRect(e[0] - (k === 0 ? 4 : 0), e[1] - 2, 4, 4);
      l.fillStyle = koyu(kiyafet(i), 0.7); l.fillRect(e[0] - (k === 0 ? 4 : 0), e[1] + 1, 4, 1);
    }
    // kenetlenmiş eller
    const x = Math.round(hx), y = Math.round(hy), t0 = ten(S.ben, kz[0]), t1 = ten(1 - S.ben, kz[1]);
    l.fillStyle = '#0a0f1c'; l.fillRect(x - 4, y - 4, 8, 8);
    l.fillStyle = t0; l.fillRect(x - 3, y - 3, 3, 6);
    l.fillStyle = t1; l.fillRect(x, y - 3, 3, 6);
    l.fillStyle = koyu(t0, 0.75); l.fillRect(x - 3, y + 2, 3, 1);
    l.fillStyle = koyu(t1, 0.75); l.fillRect(x, y - 1, 3, 1); l.fillRect(x, y + 1, 3, 1);
    l.fillStyle = karis(t0, '#ffffff', 0.3); l.fillRect(x - 2, y - 4, 2, 1);   // başparmak
  }

  // ---- büyük tuval katmanı
  const rad = (a) => (a - 90) * Math.PI / 180;
  const CK = [480, 150], CR = 86;
  // Son basışın gölgesi: eski hedef dilimleri soluk, basılan yer sonucun renginde işaret (1,2 sn'de söner)
  function izCiz(T) {
    const z = S.iz, IZ = 1200;
    if (!z || T - z.t > IZ || S.faz !== 'oyun') return;
    const [cx, cy] = CK, a = 1 - (T - z.t) / IZ;
    c.save();
    c.globalAlpha = a * 0.45;
    for (const [gen, renk, kal] of [[BG.iyi, RENK.iyi, 4], [BG.sup, RENK.sup, 4], [BG.muk, RENK.muk, 4]]) {
      c.lineWidth = kal; c.strokeStyle = renk; c.beginPath(); c.arc(cx, cy, CR + 17, rad(z.c - gen / 2), rad(z.c + gen / 2)); c.stroke();
    }
    const r = rad(z.aci), renk = RENK[z.sonuc] || '#fff';
    c.globalAlpha = a;
    c.fillStyle = renk; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3;
    c.beginPath(); c.arc(cx + CR * Math.cos(r), cy + CR * Math.sin(r), 11, 0, Math.PI * 2); c.fill(); c.stroke();
    // dışarıdan içeri bakan ok: "buraya bastın"
    const ux = Math.cos(r), uy = Math.sin(r), px = -uy, py = ux, d0 = CR + 34, d1 = CR + 20;
    c.beginPath(); c.moveTo(cx + ux * d1, cy + uy * d1); c.lineTo(cx + ux * d0 + px * 8, cy + uy * d0 + py * 8); c.lineTo(cx + ux * d0 - px * 8, cy + uy * d0 - py * 8); c.closePath(); c.fill();
    c.restore();
  }
  function carkCiz(T) {
    const [cx, cy] = CK, k = S.cark, cezali = T < S.ceza;
    const aktif = S.faz === 'oyun' && k;
    c.save();
    c.fillStyle = 'rgba(6,8,24,0.62)'; c.beginPath(); c.arc(cx, cy, CR + 20, 0, Math.PI * 2); c.fill();
    c.lineWidth = 14; c.strokeStyle = cezali ? '#3a2440' : '#232b52'; c.beginPath(); c.arc(cx, cy, CR, 0, Math.PI * 2); c.stroke();
    // çentikler
    c.strokeStyle = 'rgba(140,151,196,0.35)'; c.lineWidth = 2;
    for (let a = 0; a < 360; a += 30) { const r = rad(a); c.beginPath(); c.moveTo(cx + (CR - 7) * Math.cos(r), cy + (CR - 7) * Math.sin(r)); c.lineTo(cx + (CR + 7) * Math.cos(r), cy + (CR + 7) * Math.sin(r)); c.stroke(); }
    if (aktif) {
      const e = Math.max(0, T - k.t0), a = igneAci(k, e), d = aciFark(a, k.c);
      const yakin = d <= BG.iyi / 2 && !cezali;
      // hedef dilimler (iğne içindeyken parlar)
      if (yakin) { c.globalAlpha = 0.3; c.lineWidth = 34; c.strokeStyle = RENK.muk; c.beginPath(); c.arc(cx, cy, CR, rad(k.c - BG.iyi / 2 - 4), rad(k.c + BG.iyi / 2 + 4)); c.stroke(); c.globalAlpha = 1; }
      c.lineWidth = 16; c.strokeStyle = cezali ? '#555c78' : RENK.iyi;
      c.beginPath(); c.arc(cx, cy, CR, rad(k.c - BG.iyi / 2), rad(k.c + BG.iyi / 2)); c.stroke();
      c.lineWidth = 19; c.strokeStyle = cezali ? '#686e88' : RENK.sup;
      c.beginPath(); c.arc(cx, cy, CR, rad(k.c - BG.sup / 2), rad(k.c + BG.sup / 2)); c.stroke();
      c.lineWidth = 23; c.strokeStyle = cezali ? '#7a7f96' : RENK.muk;
      c.beginPath(); c.arc(cx, cy, CR, rad(k.c - BG.muk / 2), rad(k.c + BG.muk / 2)); c.stroke();
      c.shadowBlur = 0;
      // kuyruklu yıldız iğne
      if (!cezali || e > 0) {
        for (let i = 16; i >= 1; i--) {
          const ai = rad(a - k.yon * i * 3.2), al = (1 - i / 17) * 0.8;
          c.fillStyle = 'rgba(255,255,255,' + al.toFixed(3) + ')';
          c.beginPath(); c.arc(cx + CR * Math.cos(ai), cy + CR * Math.sin(ai), 7 * (1 - i / 20), 0, Math.PI * 2); c.fill();
        }
        const ar = rad(a);
        c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.arc(cx + CR * Math.cos(ar), cy + CR * Math.sin(ar), 17, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx + CR * Math.cos(ar), cy + CR * Math.sin(ar), 10, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(cx + 20 * Math.cos(ar), cy + 20 * Math.sin(ar)); c.lineTo(cx + (CR - 12) * Math.cos(ar), cy + (CR - 12) * Math.sin(ar)); c.stroke();
      }
    }
    izCiz(T);
    // orta: seri / bekle
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (cezali && aktif) { c.fillStyle = RENK.iska; c.font = '700 26px ' + FONT; c.fillText('BEKLE', cx, cy); }
    else if (aktif) {
      const kb = S.kombo[S.ben];
      if (kb > 0) {
        const n = Math.min(kb, BG.komboMax), pat = 1 + 0.45 * Math.max(0, 1 - (T - (S.komboPat || 0)) / 180);
        c.fillStyle = TARAF(S.ben); c.font = '700 ' + Math.round(34 * pat) + 'px ' + FONT; c.fillText('×' + n, cx, cy - 8);
        c.font = '600 14px ' + FONT; c.fillStyle = RENK.yazi; c.fillText('SERİ +' + Math.round(BG.kombo * n * 100) + '%', cx, cy + 20);
      }
      else { c.fillStyle = RENK.soluk; c.font = '600 15px ' + FONT; c.fillText(dokunmatik ? 'DOKUN' : 'SPACE', cx, cy); }
    }
    c.restore();
  }
  function hudCiz(T) {
    const dar = cv.clientWidth > 0 && cv.clientWidth < 600;
    c.save();
    c.textBaseline = 'top';
    const ad = (i) => String(S.adlar[i] || '').slice(0, dar ? 12 : 18);
    // isimler ve tur noktaları
    for (const [k, i] of [[0, S.ben], [1, 1 - S.ben]]) {
      const sag = k === 1, x = sag ? 936 : 24;
      c.textAlign = sag ? 'right' : 'left';
      c.font = '700 ' + (dar ? 40 : 26) + 'px ' + FONT; c.fillStyle = '#000a'; c.fillText(ad(i), x + 2, 20);
      c.fillStyle = TARAF(i); c.fillText(ad(i), x, 18);
      for (let n = 0; n < BG.kazan; n++) {
        const px = sag ? x - 10 - n * 26 : x + 10 + n * 26, dolu = n < S.skor[i];
        c.beginPath(); c.arc(px, dar ? 74 : 62, dar ? 12 : 9, 0, Math.PI * 2); c.fillStyle = dolu ? RENK.muk : 'rgba(255,255,255,0.12)'; c.fill();
        c.lineWidth = 2; c.strokeStyle = dolu ? '#fff3c0' : 'rgba(255,255,255,0.3)'; c.stroke();
      }
    }
    c.textAlign = 'center'; c.font = '600 16px ' + FONT; c.fillStyle = RENK.soluk;
    c.fillText(S.tur + '. TUR', 480, 22);
    // güç çubuğu
    const bx = 200, bw = 560, by = 498, bh = 14, bxV = benX();
    const orta = bx + bw / 2, im = orta + (bxV / 100) * (bw / 2);
    c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(bx - 4, by - 4, bw + 8, bh + 8);
    c.fillStyle = TARAF(S.ben); c.fillRect(bx, by, im - bx, bh);
    c.fillStyle = TARAF(1 - S.ben); c.fillRect(im, by, bx + bw - im, bh);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(bx, by + bh - 4, bw, 4);
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(im - 6, by - 10, 12, bh + 20); c.fillStyle = '#fff'; c.fillRect(im - 3, by - 7, 6, bh + 14);
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(orta - 1, by - 3, 2, bh + 6);
    // son direniş uyarısı
    if (S.faz === 'oyun') {
      const yan = bxV < -BG.direnisEsik ? 0 : bxV > BG.direnisEsik ? 1 : -1;
      if (yan >= 0) {
        const nab = 0.6 + 0.4 * Math.sin(T / 90);
        c.globalAlpha = nab; c.font = '700 18px ' + FONT; c.fillStyle = yan === 0 ? RENK.muk : RENK.soluk;
        c.fillText(yan === 0 ? 'SON DİRENİŞ! itişin ×' + BG.direnis : 'rakip son direnişte', 480, 470); c.globalAlpha = 1;
      }
    }
    // ipucu
    if (S.faz === 'geri' || (S.faz === 'oyun' && S.vurusSay < 4)) {
      c.font = '600 ' + (dar ? 26 : 15) + 'px ' + FONT; c.fillStyle = 'rgba(233,241,255,0.8)';
      c.fillText(dar ? (dokunmatik ? 'Her yere dokun · ZAMANLAMA önemli' : 'SPACE · ZAMANLAMA önemli') : (dokunmatik ? 'Ekranın herhangi bir yerine dokun' : 'SPACE ya da ekrana tıkla') + ' · nereye değil, NE ZAMAN bastığın önemli', 480, dar ? 517 : 522);
    }
    c.restore();
  }
  function yazilarCiz(T) {
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    S.yazilar = S.yazilar.filter((y) => T - y.t < y.sure);
    for (const y of S.yazilar) {
      const a = (T - y.t) / y.sure, pat = 1 + 0.5 * Math.max(0, 1 - (T - y.t) / 110);
      c.globalAlpha = a < 0.7 ? 1 : 1 - (a - 0.7) / 0.3;
      c.font = '700 ' + Math.round(y.boy * pat) + 'px ' + FONT;
      const yy = y.y - a * 26;
      c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.strokeText(y.metin, y.x, yy);
      c.fillStyle = y.renk; c.fillText(y.metin, y.x, yy);
    }
    c.restore();
  }
  function parcacikCiz(T, dt) {
    const f = dt / 16.7;
    S.par = S.par.filter((p) => T - p.t < p.omur); if (S.par.length > 420) S.par.splice(0, S.par.length - 420);
    for (const p of S.par) {
      p.x += p.vx * f; p.y += p.vy * f; p.vy += p.g * f;
      c.globalAlpha = 1 - (T - p.t) / p.omur; c.fillStyle = p.renk;
      c.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.boy, p.boy);
    }
    c.globalAlpha = 1;
  }
  function geriSayimCiz(T) {
    if (S.faz !== 'geri') return;
    const kalan = S.bas - T, n = Math.ceil(kalan / 1000);
    c.save(); c.fillStyle = 'rgba(4,6,18,0.45)'; c.fillRect(0, 0, 960, 540);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (n <= 3 && n >= 1) {
      const p = 1 - ((kalan % 1000) / 1000), s = 1 + 0.6 * Math.max(0, 1 - p * 4);
      c.font = '700 ' + Math.round(96 * s) + 'px ' + FONT;
      c.lineWidth = 10; c.strokeStyle = '#000'; c.strokeText(String(n), CK[0], CK[1] + 6);
      c.fillStyle = RENK.muk; c.fillText(String(n), CK[0], CK[1] + 6);
      if (S.sonSayi !== n) { S.sonSayi = n; bip(440, 0.08, 'square', 0.04); }
    } else if (n > 3) { c.font = '700 26px ' + FONT; c.fillStyle = RENK.yazi; c.fillText('Hazırlan…', CK[0], CK[1]); }
    c.font = '700 30px ' + FONT; c.lineWidth = 6; c.strokeStyle = '#000'; c.strokeText(S.tur + '. TUR', 480, 284); c.fillStyle = RENK.yazi; c.fillText(S.tur + '. TUR', 480, 284);
    c.restore();
  }

  let sonT = simdi();
  function ciz(T, dt) {
    // görüntü konumu: fiziğe yumuşak yaklaşır (online düzeltmeleri zıplamasın)
    S.xg += (S.x - S.xg) * Math.min(1, dt / 45);
    if (S.faz === 'geri') { S.x *= Math.pow(0.02, dt / 1000); S.xg = S.x; }   // eller ortaya döner
    S.darbe = S.darbe.filter((d) => T - d.t < 300);
    // küçük sahne
    l.drawImage(arka, 0, 0);
    for (const [x, y, p] of YILDIZ) { const a = 0.35 + 0.65 * Math.abs(Math.sin(T / 900 + p * 40)); l.fillStyle = 'rgba(255,255,240,' + a.toFixed(2) + ')'; l.fillRect(x, y, 1, 1); }
    atesCiz(T);
    const kc = karakterCiz(T);
    masaCiz();
    kollarCiz(T, kc);
    isikCiz(T);
    // büyük tuvale aktar (sarsıntıyla)
    c.save();
    if (T < S.sars) { const g = S.sarsGuc * ((S.sars - T) / 380 + 0.3); c.translate(Math.round((Math.random() - 0.5) * g), Math.round((Math.random() - 0.5) * g)); }
    c.drawImage(lo, 0, 0, LW * K, LH * K);
    if (S.flas && T - S.flas.t < 140) { c.globalAlpha = 0.22 * (1 - (T - S.flas.t) / 140); c.fillStyle = S.flas.renk; c.fillRect(0, 0, 960, 540); c.globalAlpha = 1; }
    parcacikCiz(T, dt);
    efektCiz(T);
    c.restore();
    if (S.faz !== 'bitti') carkCiz(T);
    hudCiz(T);
    geriSayimCiz(T);
    yazilarCiz(T);
  }

  // ================================================================ ana döngü
  function dongu() {
    const T = simdi(), dt = Math.min(100, T - sonT); sonT = T;
    if (S.faz === 'oyun') {
      [S.x, S.v] = adim(S.x, S.v, dt / 1000);
      if (S.mod === 'bot') {
        botTik(T);
        turKontrolBot(T);
        // iğne 2 tur boşa dönerse ıska
        if (S.faz === 'oyun' && S.cark && T >= S.ceza && T - S.cark.t0 > BG.bosTur * S.cark.P) { S.son = T; benimSonuc('iska', T - S.cark.t0, T, true); }
      } else S.x = sinir(S.x, -BG.tavan + 0.5, BG.tavan - 0.5);   // online'da turu sunucu bitirir
    } else if (S.mod === 'bot' && S.faz === 'geri' && T >= S.bas) botTurBasla(T);
    if (!$('ekOyun').hidden) ciz(T, dt);
    requestAnimationFrame(dongu);
  }

  // ================================================================ sıralama
  async function siraGoster(taze = false) {
    const L = $('siraListe'), u = ben_();
    const bos = (t) => { L.textContent = ''; const li = document.createElement('li'); li.className = 'bos'; li.textContent = t; L.append(li); };
    try {
      const j = await (await fetch(API + '/bilek/sira' + (taze ? '?t=' + Date.now() : ''))).json();
      $('siraKisi').textContent = j.kisi ? j.kisi + ' güreşçi' : '';
      if (!j.liste || !j.liste.length) return bos('Henüz online maç yok. İlk galibiyeti sen al!');
      L.textContent = '';
      j.liste.forEach((r, i) => {
        const li = document.createElement('li'); if (u && String(r.ad).toLowerCase() === String(u.n).toLowerCase()) li.className = 'ben';
        const no = document.createElement('span'); no.className = 'no'; no.textContent = i < 3 ? ['🥇', '🥈', '🥉'][i] : '#' + (i + 1);
        const ad = document.createElement('span'); ad.className = 'ad'; ad.textContent = r.ad;
        const alt = document.createElement('small'); alt.textContent = r.mag + ' mağlubiyet · ' + r.muk + ' mükemmel'; ad.append(alt);
        const pu = document.createElement('span'); pu.className = 'pu'; pu.textContent = r.gal + ' G';
        li.append(no, ad, pu); L.append(li);
      });
    } catch { bos('Sıralama şu an yüklenemedi.'); }
  }

  // ================================================================ giriş durumu
  function girisYaz() {
    const k = $('girisNot'), u = ben_();
    $('onlineKutu').classList.remove('kapali');   // girişsiz de oynanır (misafir)
    k.textContent = '';
    if (!u) {
      const s = document.createElement('span'); s.textContent = 'Giriş yapmadan misafir olarak oynayabilirsin. Galibiyetlerin sıralamaya yazılsın istersen Kick ile giriş yap.';
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Kick ile giriş';
      b.addEventListener('click', () => G() && G().login());
      k.append(s, b);
    }
  }

  // ================================================================ olaylar
  $('grBot').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) botBasla(b.dataset.z); });
  $('bAra').addEventListener('click', () => onlineIs({ tip: 'ara' }));
  $('bOdaKur').addEventListener('click', () => onlineIs({ tip: 'oda_kur' }));
  $('fKatil').addEventListener('submit', (e) => { e.preventDefault(); const kod = $('kodGir').value.trim().toUpperCase(); if (kod.length === 4) onlineIs({ tip: 'oda_katil', kod }); });
  $('bIptal').addEventListener('click', () => { gonder({ tip: 'iptal' }); ekran('ekMenu'); });
  // Sahnenin her yeri vuruş alanı: nereye tıkladığın önemli değil, zamanı önemli
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); vur(olayZamani(e)); });
  $('bVur').addEventListener('pointerdown', (e) => { e.preventDefault(); vur(olayZamani(e)); });
  const oyunda = () => !$('ekOyun').hidden;
  // Boşluk: sayfayı kaydırmasın, odaktaki düğmeye (Pes et gibi) basmasın; basılı tutmak tekrar vurmaz
  window.addEventListener('keydown', (e) => {
    if (!(e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar') || !oyunda()) return;
    e.preventDefault(); e.stopPropagation();
    if (!e.repeat) vur(olayZamani(e));
  }, true);
  window.addEventListener('keyup', (e) => { if ((e.code === 'Space' || e.key === ' ') && oyunda()) { e.preventDefault(); e.stopPropagation(); } }, true);
  $('bPes').addEventListener('click', () => {
    if (!['hazir', 'geri', 'oyun', 'tursonu'].includes(S.faz)) return;
    if (!S.pesOnay || simdi() - S.pesOnay > 2500) { S.pesOnay = simdi(); $('bPes').textContent = 'Emin misin? Tekrar bas'; setTimeout(() => { if (simdi() - S.pesOnay >= 2400) $('bPes').textContent = 'Pes et'; }, 2500); return; }
    S.pesOnay = 0; $('bPes').textContent = 'Pes et';
    if (S.mod === 'online') gonder({ tip: 'pes' }); else bitir(1, 'pes');
  });
  $('bSes').addEventListener('click', () => { ses = !ses; localStorage.setItem('bilek_ses', ses ? '1' : '0'); sesDugme(); });
  const sesDugme = () => { $('bSes').textContent = ses ? '🔊 Ses' : '🔇 Ses'; $('bSes').setAttribute('aria-pressed', String(ses)); };
  $('bTekrar').addEventListener('click', () => { if (S.mod === 'bot') botBasla(S.zor); else onlineIs({ tip: 'ara' }); });
  $('bMenu').addEventListener('click', () => { S.faz = 'menu'; S.bitis = null; ekran('ekMenu'); });
  document.addEventListener('giris', () => {
    girisYaz(); siraGoster();
    // misafir bağlantısı açıksa (maç dışında) kapat: sonraki maç Kick hesabıyla bağlansın
    if (ws && !(S.mod === 'online' && ['hazir', 'geri', 'oyun', 'tursonu'].includes(S.faz))) { try { ws.close(); } catch (e) {} }
  });
  if (document.fonts && document.fonts.load) document.fonts.load('700 20px "Pixelify Sans"').catch(() => {}); document.fonts.load('700 20px "Silkscreen"', '0').catch(() => {});

  sesDugme(); girisYaz(); siraGoster(); ekran('ekMenu');
  requestAnimationFrame(dongu);
  window.__bilek = S;   // hata ayıklama ve testler
  window.__bilekKural = { BG, yeniCark, degerlendir, itki, yeniKombo, adim, igneAci };
})();

// Bilek Güreşi istemcisi. Bota karşı mod tamamen burada; online mod giris/bilek.js (Durable Object) ile konuşur.
// Kural sayıları sunucudaki giris/bilek_mantik.js ile AYNI olmalı (BG).
(() => {
  'use strict';
  const BG = { P0: 1500, Pmin: 650, hizlan: 0.94, iyi: 56, muk: 16, itMuk: 15, itIyi: 9, itIska: 6, ceza: 600, minAra: 150, bosTur: 2, kazan: 2, ara: 2500, tavan: 100 };
  const API = 'https://davolta-giris.davolta.workers.dev', WS = 'wss://davolta-giris.davolta.workers.dev';
  const BOT = {   // tepki aralığı (ms) ve sonuç olasılıkları
    kolay: { ad: 'Çırak Bot', ara: [1150, 1650], muk: 0.07, iyi: 0.5 },
    orta: { ad: 'Usta Bot', ara: [900, 1300], muk: 0.14, iyi: 0.6 },
    zor: { ad: 'Demir Bilek', ara: [700, 1050], muk: 0.24, iyi: 0.6 },
  };
  const $ = (id) => document.getElementById(id);
  const G = () => window.DV_GIRIS, ben_ = () => (G() && G().me()) || null;

  // ---- saf kurallar (sunucuyla aynı)
  const aci360 = (a) => ((a % 360) + 360) % 360;
  const aciFark = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  const igneAci = (k, e) => aci360(k.a0 + k.yon * 360 * e / k.P);
  function yeniCark(onceki, e) {
    const a0 = onceki ? igneAci(onceki, e) : Math.floor(Math.random() * 360);
    const P = onceki ? Math.max(BG.Pmin, Math.round(onceki.P * BG.hizlan)) : BG.P0;
    const yon = onceki ? (Math.random() < 0.35 ? -onceki.yon : onceki.yon) : (Math.random() < 0.5 ? 1 : -1);
    return { a0: Math.round(a0), P, yon, c: Math.round(aci360(a0 + yon * (100 + Math.random() * 200))) };
  }
  const degerlendir = (k, e) => { const d = aciFark(igneAci(k, e), k.c); return d <= BG.muk / 2 ? 'muk' : d <= BG.iyi / 2 ? 'iyi' : 'iska'; };
  const itme = (s, kim) => { const v = s === 'muk' ? BG.itMuk : s === 'iyi' ? BG.itIyi : -BG.itIska; return kim === 0 ? v : -v; };

  // ---- durum
  const S = {
    mod: null, zor: 'orta', ben: 0, adlar: ['Sen', 'Bot'], kol: 0, skor: [0, 0], tur: 1,
    faz: 'menu', bas: 0, cark: null, ceza: 0, son: 0, bekle: false, ist: [{ muk: 0, iyi: 0, iska: 0 }, { muk: 0, iyi: 0, iska: 0 }],
    botSonraki: 0, botCeza: 0, sars: 0, flas: [0, 0], flasTur: ['', ''],
  };
  let ws = null, fark = 0, wsHazir = null;
  const simdi = () => performance.timeOrigin + performance.now();

  // ---- ses (küçük bip'ler, kapatılabilir)
  let ses = localStorage.getItem('bilek_ses') !== '0', ac = null;
  function bip(f, sure = 0.08, tip = 'square', vol = 0.05) {
    if (!ses) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = tip; o.frequency.value = f; g.gain.value = vol;
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + sure);
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + sure);
    } catch (e) {}
  }
  const sesCal = (s) => s === 'muk' ? (bip(880, 0.07), setTimeout(() => bip(1320, 0.1), 60)) : s === 'iyi' ? bip(660, 0.08) : bip(140, 0.18, 'sawtooth', 0.06);

  // ---- ekranlar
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

  // ---- maç (ortak)
  function macHazirla(adlar, ben) {
    S.adlar = adlar; S.ben = ben; S.kol = 0; S.skor = [0, 0]; S.tur = 1; S.cark = null;
    S.ist = [{ muk: 0, iyi: 0, iska: 0 }, { muk: 0, iyi: 0, iska: 0 }];
    $('adBen').textContent = adlar[ben]; $('adRakip').textContent = adlar[1 - ben];
    turYaz(); ekran('ekOyun'); $('ekOyun').scrollIntoView({ block: 'center' });
  }
  function turYaz() {
    const nokta = (n) => '●'.repeat(n) + '○'.repeat(BG.kazan - n);
    $('turBen').textContent = nokta(S.skor[S.ben]); $('turRakip').textContent = nokta(S.skor[1 - S.ben]);
    $('turNo').textContent = S.tur + '. tur';
  }
  function geriSay(bas) { S.faz = 'geri'; S.bas = bas; S.cark = null; S.kol = 0; yazi(''); }
  function yazi(t, cls = '') { const y = $('vurusYazi'); y.className = 'bg-yazi'; void y.offsetWidth; y.className = 'bg-yazi ' + cls; y.textContent = t; }
  const AD = { muk: 'MÜKEMMEL!', iyi: 'İyi', iska: 'Iska!' };

  function vurusGoster(kim, sonuc, bos) {
    S.ist[kim][sonuc]++;
    const benim = kim === S.ben;
    if (benim) { yazi(bos ? 'Geç kaldın!' : AD[sonuc], sonuc); sesCal(sonuc); if (sonuc === 'muk') S.sars = simdi() + 180; }
    else { S.flas[kim] = simdi() + 350; S.flasTur[kim] = sonuc; if (sonuc === 'muk') bip(220, 0.06, 'triangle', 0.04); }
  }

  // ---- bota karşı
  function botBasla(zor) {
    S.mod = 'bot'; S.zor = zor;
    macHazirla(['Sen', BOT[zor].ad], 0);
    geriSay(simdi() + 2000);
  }
  function botTurBasla(T) {
    S.faz = 'oyun'; S.kol = 0; S.ceza = 0; S.son = 0;
    S.cark = { ...yeniCark(null, 0), t0: T };
    S.botSonraki = T + rast(BOT[S.zor].ara) + 300; S.botCeza = 0;
  }
  const rast = ([a, b]) => a + Math.random() * (b - a);
  function botTik(T) {
    if (T < S.botSonraki || T < S.botCeza) return;
    const b = BOT[S.zor], r = Math.random();
    const s = r < b.muk ? 'muk' : r < b.muk + b.iyi ? 'iyi' : 'iska';
    S.botSonraki = T + rast(b.ara) * (S.kol > 50 ? 0.9 : 1);   // köşeye sıkışınca biraz hızlanır
    if (s === 'iska') S.botCeza = T + BG.ceza;
    uygula(1, s, false, T);
  }
  function uygula(kim, s, bos, T) {   // bot modunda kol hesabı
    S.kol = Math.max(-BG.tavan, Math.min(BG.tavan, S.kol + itme(s, kim)));
    vurusGoster(kim, s, bos);
    if (Math.abs(S.kol) >= BG.tavan) {
      const kazanan = S.kol > 0 ? 0 : 1;
      S.skor[kazanan]++; turYaz();
      if (S.skor[kazanan] >= BG.kazan) return bitir(kazanan, 'skor');
      S.tur++; turYaz(); turSonuYazi(kazanan);
      geriSay(T + BG.ara);
    }
  }
  function turSonuYazi(kazanan) { setTimeout(() => yazi(kazanan === S.ben ? 'Turu aldın!' : 'Turu kaybettin', kazanan === S.ben ? 'iyi' : 'iska'), 250); }

  // ---- vuruş (oyuncu)
  function vur() {
    if (S.faz !== 'oyun' || !S.cark || S.bekle) return;
    const T = simdi();
    if (T < S.ceza || T - S.son < BG.minAra) return;
    const e = T - S.cark.t0;
    if (e < 0) return;
    S.son = T;
    if (S.mod === 'online') { S.bekle = true; gonder({ tip: 'vur', e: Math.round(e) }); return; }
    const s = degerlendir(S.cark, e);
    benimVurus(s, e, T, false);
  }
  function benimVurus(s, e, T, bos) {
    if (s === 'iska') S.ceza = T + BG.ceza;
    S.cark = { ...yeniCark(S.cark, e), t0: s === 'iska' ? T + BG.ceza : T };
    uygula(0, s, bos, T);
  }

  // ---- online
  function gonder(m) { try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); } catch (e) {} }
  async function baglan() {
    if (ws && ws.readyState === 1) return true;
    if (wsHazir) return wsHazir;
    wsHazir = (async () => {
      const u = ben_(); if (!u) return false;
      let bilet;
      try {
        const r = await fetch(API + '/bilek/bilet', { method: 'POST', headers: { Authorization: 'Bearer ' + G().tok() } });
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
            olcum.sort((a, b) => a[0] - b[0]); fark = olcum[0][1];   // en kısa gidiş-dönüşün farkı en doğrusu
            if (olcum.length === 3) coz(true);
            return;
          }
          mesaj(m);
        };
        s.onclose = () => { ws = null; wsHazir = null; coz(false); if (S.mod === 'online' && (S.faz === 'oyun' || S.faz === 'geri')) { S.faz = 'bitti'; yazi('Bağlantı koptu', 'iska'); setTimeout(() => ekran('ekMenu'), 1500); } else if (!$('ekBekle').hidden) ekran('ekMenu'); };
        setTimeout(() => coz(olcum.length > 0), 4000);
      });
    })();
    const ok = await wsHazir; if (!ok) wsHazir = null; return ok;
  }
  const yerel = (t) => t - fark;   // sunucu zamanı → bu bilgisayarın zamanı
  function mesaj(m) {
    switch (m.tip) {
      case 'hos': if (m.cevrim > 1) $('cevrimNot').textContent = 'Şu an online: ' + m.cevrim + ' kişi'; break;
      case 'sira': bekleGoster('Rakip aranıyor…', 'Biri gelince maç hemen başlar. Arkadaşına da "Rastgele rakip bul" dedirtebilirsin.'); break;
      case 'oda': bekleGoster('Oda kodun', 'Bu kodu yayında söyle. İlk giren izleyiciyle maç başlar.', m.kod); break;
      case 'iptal': if (!$('ekBekle').hidden) ekran('ekMenu'); break;
      case 'hata': alert(m.m); break;
      case 'mac': S.mod = 'online'; macHazirla(m.ad, m.ben); break;
      case 'geri': geriSay(yerel(m.bas)); break;
      case 'basla': S.faz = 'oyun'; S.kol = 0; S.ceza = 0; S.son = 0; S.bekle = false; S.cark = { ...m.cark, t0: yerel(m.cark.t0) }; break;
      case 'vurus':
        S.kol = m.kol * (S.ben === 0 ? 1 : 1);
        if (m.kim === S.ben && m.sonuc === 'iska') S.ceza = simdi() + BG.ceza;
        vurusGoster(m.kim, m.sonuc, m.bos);
        break;
      case 'cark': S.cark = { ...m.cark, t0: yerel(m.cark.t0) }; S.bekle = false; break;
      case 'tur': S.skor = m.skor; S.tur = m.tur; turYaz(); turSonuYazi(m.kazanan); geriSay(yerel(m.bas)); break;
      case 'bitti': S.skor = m.skor; turYaz(); if (m.ist) S.ist = m.ist; bitir(m.kazanan, m.sebep); break;
    }
  }
  async function onlineIs(is) {
    if (!ben_()) { G() && G().login(); return; }
    bekleGoster('Bağlanıyor…', '');
    if (!(await baglan())) { alert('Sunucuya bağlanılamadı. Biraz sonra tekrar dene.'); ekran('ekMenu'); return; }
    gonder(is);
  }

  // ---- bitiş
  function bitir(kazanan, sebep) {
    S.faz = 'bitti';
    const kazandim = kazanan === S.ben;
    if (kazandim) { bip(523, 0.1); setTimeout(() => bip(659, 0.1), 110); setTimeout(() => bip(784, 0.2), 220); } else bip(110, 0.35, 'sawtooth', 0.05);
    setTimeout(() => {
      $('snBaslik').textContent = kazandim ? '💪 Kazandın!' : 'Kaybettin';
      $('snAlt').textContent = (sebep === 'kacti' ? (kazandim ? 'Rakip kaçtı. ' : '') : sebep === 'pes' ? (kazandim ? 'Rakip pes etti. ' : 'Pes ettin. ') : '') +
        S.adlar[S.ben] + ' ' + S.skor[S.ben] + ' – ' + S.skor[1 - S.ben] + ' ' + S.adlar[1 - S.ben] + (S.mod === 'online' ? ' · sıralamaya yazıldı' : '');
      const i = S.ist[S.ben]; $('snMuk').textContent = i.muk; $('snIyi').textContent = i.iyi; $('snIska').textContent = i.iska;
      ekran('ekSonuc');
      if (S.mod === 'online') setTimeout(() => siraGoster(true), 800);
    }, sebep === 'skor' ? 900 : 100);
  }

  // ---- çizim: masa ve kollar (320x150 piksel tuval, büyütülerek gösterilir)
  const sh = $('sahne').getContext('2d'), ck = $('cark').getContext('2d');
  sh.imageSmoothingEnabled = false;
  const TEN = ['#f1c27d', '#c68642'], KOL = ['#36e5d3', '#ff4a7d'];
  function sahneCiz(T) {
    const c = sh, W = 320, H = 150;
    c.save();
    if (T < S.sars) c.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 2 - 1));
    c.fillStyle = '#0c1020'; c.fillRect(-4, -4, W + 8, H + 8);
    // arka duvar ve lamba ışığı
    const g = c.createRadialGradient(160, 10, 5, 160, 40, 170); g.addColorStop(0, '#2a2f55'); g.addColorStop(1, '#0c1020');
    c.fillStyle = g; c.fillRect(0, 0, W, 112);
    c.fillStyle = '#ffd36a'; c.fillRect(156, 0, 8, 4); c.fillStyle = '#ffd36a33'; c.beginPath(); c.moveTo(150, 4); c.lineTo(170, 4); c.lineTo(230, 112); c.lineTo(90, 112); c.fill();
    // benim kolum solda: benKol > 0 → ben önde, eller sağa (rakibe) yatar
    const benKol = S.ben === 0 ? S.kol : -S.kol;
    // iki dirsek masada yan yana; iki ön kol birlikte döner (kazananın tarafına değil, kaybedenin tarafına yatar)
    const th = (benKol / 100) * 1.2, L = 46, ex = [153, 167], ey = 110;
    const el = ex.map((x) => [x + L * Math.sin(th), ey - L * Math.cos(th)]);
    const zor = [Math.max(0, -benKol) / 100, Math.max(0, benKol) / 100];   // [ben zorlanıyor, rakip zorlanıyor]
    kisiCiz(c, 0, 66, zor[0], T); kisiCiz(c, 1, 254, zor[1], T);
    // kollar: omuz → dirsek → el
    kolCiz(c, 0, [86, 62], [ex[0], ey], el[0]);
    kolCiz(c, 1, [234, 62], [ex[1], ey], el[1]);
    // kenetlenmiş eller (iki elin ortasında tek yumruk)
    const hx = Math.round((el[0][0] + el[1][0]) / 2), hy = Math.round((el[0][1] + el[1][1]) / 2);
    c.fillStyle = TEN[0]; c.fillRect(hx - 8, hy - 7, 8, 12);
    c.fillStyle = TEN[1]; c.fillRect(hx, hy - 7, 8, 12);
    c.fillStyle = '#0006'; c.fillRect(hx, hy - 7, 1, 12);
    // masa
    c.fillStyle = '#5a3a22'; c.fillRect(70, 112, 180, 8); c.fillStyle = '#7a5232'; c.fillRect(70, 112, 180, 3);
    c.fillStyle = '#3c2616'; c.fillRect(82, 120, 8, 30); c.fillRect(230, 120, 8, 30);
    // yastıklar (kol buraya yapışınca tur biter)
    c.fillStyle = '#2b3566'; c.fillRect(102, 108, 14, 4); c.fillRect(204, 108, 14, 4);
    // rakip vuruş parlaması
    for (const k of [0, 1]) if (k !== S.ben && T < S.flas[k]) {
      c.fillStyle = S.flasTur[k] === 'muk' ? '#ffc83d' : S.flasTur[k] === 'iyi' ? '#ff4a7d' : '#8c97c4';
      c.globalAlpha = (S.flas[k] - T) / 350; c.font = 'bold 11px monospace'; c.textAlign = 'center';
      c.fillText(S.flasTur[k] === 'muk' ? 'MÜKEMMEL' : S.flasTur[k] === 'iyi' ? 'iyi' : 'ıska', 268, 18); c.globalAlpha = 1;
    }
    // geri sayım
    if (S.faz === 'geri') {
      const kalan = Math.ceil((S.bas - T) / 1000);
      c.fillStyle = '#000a'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#ffc83d'; c.font = 'bold 40px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(kalan > 0 ? String(kalan) : 'BAŞLA!', 160, 70);
      c.font = 'bold 10px monospace'; c.fillStyle = '#e9f1ff'; c.fillText(S.tur + '. TUR', 160, 100);
    }
    c.restore();
    $('kolIsaret').style.left = (50 + benKol / 2) + '%';
  }
  function kisiCiz(c, k, x, zor, T) {
    const benim = (k === 0), y = 44, ten = TEN[k], sola = benim ? 1 : -1;
    const kirmizi = Math.min(1, zor * 1.2);
    // gövde
    c.fillStyle = KOL[k]; c.fillRect(x - 22, y + 14, 44, 70); c.fillStyle = '#0003'; c.fillRect(x - 22, y + 14, 44, 6);
    // kafa (zorlandıkça kızarır)
    c.fillStyle = ten; c.fillRect(x - 13, y - 14, 26, 26);
    if (kirmizi > 0) { c.fillStyle = 'rgba(255,40,40,' + (kirmizi * 0.45) + ')'; c.fillRect(x - 13, y - 14, 26, 26); }
    c.fillStyle = '#1b1b1b'; c.fillRect(x - 13, y - 16, 26, 6);   // saç
    // göz ve ağız (yüzü rakibe dönük)
    const gx = x + sola * 6;
    c.fillStyle = '#111'; c.fillRect(gx - 1, y - 4, 3, zor > 0.6 ? 1 : 3);
    c.fillRect(gx - 3 * sola - 1, y + 5, 5, zor > 0.3 ? 3 : 1);
    // ter damlası
    if (zor > 0.5 && Math.floor(T / 300) % 2) { c.fillStyle = '#7fd4ff'; c.fillRect(x - sola * 15, y - 6 + (Math.floor(T / 150) % 4), 2, 3); }
  }
  function kolCiz(c, k, om, dir, el) {
    c.lineCap = 'round';
    c.strokeStyle = KOL[k]; c.lineWidth = 11; c.beginPath(); c.moveTo(om[0], om[1]); c.lineTo(dir[0], dir[1]); c.stroke();
    c.strokeStyle = TEN[k]; c.lineWidth = 9; c.beginPath(); c.moveTo(dir[0], dir[1]); c.lineTo(el[0], el[1]); c.stroke();
    c.strokeStyle = '#0003'; c.lineWidth = 2; c.beginPath(); c.moveTo(dir[0], dir[1] + 3); c.lineTo(el[0], el[1] + 3); c.stroke();
  }

  // ---- çizim: zamanlama çarkı
  const rad = (a) => (a - 90) * Math.PI / 180;
  function carkCiz(T) {
    const c = ck, W = 240, cx = 120, cy = 120, r = 92;
    c.clearRect(0, 0, W, W);
    const k = S.cark, cezali = T < S.ceza, aktif = S.faz === 'oyun' && k;
    c.lineWidth = 22; c.strokeStyle = cezali ? '#3a2440' : '#1d2546'; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
    if (aktif) {
      c.strokeStyle = cezali ? '#555' : '#36e5d3'; c.beginPath(); c.arc(cx, cy, r, rad(k.c - BG.iyi / 2), rad(k.c + BG.iyi / 2)); c.stroke();
      c.strokeStyle = cezali ? '#777' : '#ffc83d'; c.beginPath(); c.arc(cx, cy, r, rad(k.c - BG.muk / 2), rad(k.c + BG.muk / 2)); c.stroke();
      const e = Math.max(0, T - k.t0), a = rad(igneAci(k, e));
      c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + (r + 14) * Math.cos(a), cy + (r + 14) * Math.sin(a)); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, 8, 0, Math.PI * 2); c.fill();
      // yön oku
      c.fillStyle = '#8c97c4'; c.font = 'bold 13px monospace'; c.textAlign = 'center'; c.fillText(k.yon > 0 ? '↻' : '↺', cx, cy + 34);
    }
    if (cezali) { c.fillStyle = '#ff4a7d'; c.font = 'bold 14px monospace'; c.textAlign = 'center'; c.fillText('bekle…', cx, cy - 26); }
  }

  // ---- ana döngü
  function dongu() {
    const T = simdi();
    if (S.mod === 'bot') {
      if (S.faz === 'geri' && T >= S.bas) botTurBasla(T);
      else if (S.faz === 'oyun') {
        botTik(T);
        // iğne 2 tur boşa dönerse ıska
        if (S.faz === 'oyun' && S.cark && T >= S.ceza && T - S.cark.t0 > BG.bosTur * S.cark.P) { S.son = T; benimVurus('iska', T - S.cark.t0, T, true); }
      }
    }
    if (!$('ekOyun').hidden) { sahneCiz(T); carkCiz(T); }
    requestAnimationFrame(dongu);
  }

  // ---- sıralama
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

  // ---- giriş durumu
  function girisYaz() {
    const k = $('girisNot'), u = ben_();
    $('onlineKutu').classList.toggle('kapali', !u);
    k.textContent = '';
    if (!u) {
      const s = document.createElement('span'); s.textContent = 'Online oynamak için Kick ile giriş yap.';
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Kick ile giriş';
      b.addEventListener('click', () => G() && G().login());
      k.append(s, b);
    }
  }

  // ---- olaylar
  $('grBot').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) botBasla(b.dataset.z); });
  $('bAra').addEventListener('click', () => onlineIs({ tip: 'ara' }));
  $('bOdaKur').addEventListener('click', () => onlineIs({ tip: 'oda_kur' }));
  $('fKatil').addEventListener('submit', (e) => { e.preventDefault(); const kod = $('kodGir').value.trim().toUpperCase(); if (kod.length === 4) onlineIs({ tip: 'oda_katil', kod }); });
  $('bIptal').addEventListener('click', () => { gonder({ tip: 'iptal' }); ekran('ekMenu'); });
  $('cark').addEventListener('pointerdown', (e) => { e.preventDefault(); vur(); });
  $('bVur').addEventListener('pointerdown', (e) => { e.preventDefault(); vur(); });
  document.addEventListener('keydown', (e) => {
    if ((e.code === 'Space' || e.key === ' ') && !$('ekOyun').hidden) { e.preventDefault(); if (!e.repeat) vur(); }
  });
  $('bPes').addEventListener('click', () => {
    if (S.faz === 'bitti' || S.faz === 'menu') return;
    if (S.mod === 'online') gonder({ tip: 'pes' }); else bitir(1, 'pes');
  });
  $('bSes').addEventListener('click', () => { ses = !ses; localStorage.setItem('bilek_ses', ses ? '1' : '0'); sesDugme(); });
  const sesDugme = () => { $('bSes').textContent = ses ? '🔊 Ses' : '🔇 Ses'; $('bSes').setAttribute('aria-pressed', String(ses)); };
  $('bTekrar').addEventListener('click', () => { if (S.mod === 'bot') botBasla(S.zor); else onlineIs({ tip: 'ara' }); });
  $('bMenu').addEventListener('click', () => { S.faz = 'menu'; ekran('ekMenu'); });
  document.addEventListener('giris', () => { girisYaz(); siraGoster(); });

  sesDugme(); girisYaz(); siraGoster(); ekran('ekMenu');
  requestAnimationFrame(dongu);
  window.__bilek = S;   // hata ayıklama
})();

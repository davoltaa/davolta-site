// Bayrak Bilmece — izleyici isteği (Aralık 2026). Veri: js/bayrak-veri.js, bayraklar: bayraklar/<kod>.svg
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const VERI = (window.BAYRAK_VERI || []).map(([kod, ad, kita, kolay]) => ({ kod, ad, kita, kolay: !!kolay }));
  const KITA = { eu: 'Avrupa', as: 'Asya', af: 'Afrika', na: 'Kuzey ve Orta Amerika', sa: 'Güney Amerika', oc: 'Okyanusya' };
  const MOD_AD = { seri: 'Seri', ters: 'Ters' };
  const ZOR_AD = { kolay: 'Kolay', zor: 'Zor' };
  const SORU_SAYI = 10, CAN = 3, SURE = 10000, BEKLE_DOGRU = 900, BEKLE_YANLIS = 1700;
  const REKOR_ANAHTAR = 'davoltaBayrakRekor';
  // Hız bonusu (sunucudaki giris/bayrak.js ile aynı): 1,5 sn içinde +100, sonra azalır
  const hizBonus = (ms) => Math.round(100 * Math.min(1, Math.max(0, (SURE - ms) / (SURE - 1500))));
  const resim = (kod) => 'bayraklar/' + kod + '.svg';
  const karistir = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let mod = 'seri', zor = 'kolay';   // Klasik mod kaldırıldı (Aralık 2026): Seri ve Ters
  let deste = [], sira = 0, puan = 0, dogru = 0, cevaplanan = 0, seri = 0, enSeri = 0, can = CAN, yanlislar = [];
  let soru = null, kilit = true, basla = 0, rafId = 0, sonraki = 0;
  // Sıralama (Kick girişliyse): sunucu soru sırasını verir, bitişte puanı kendisi hesaplar
  const API = 'https://davolta-giris.davolta.workers.dev';
  const G = () => window.DV_GIRIS, ben = () => (G() && G().me()) || null;
  let jeton = null, cevaplar = [], siraMod = 'seri', siraZor = 'kolay';

  const rekorlar = () => { try { return JSON.parse(localStorage.getItem(REKOR_ANAHTAR)) || {}; } catch { return {}; } };
  const rekorYaz = (k, v) => { try { const r = rekorlar(); r[k] = v; localStorage.setItem(REKOR_ANAHTAR, JSON.stringify(r)); } catch { /* gizli sekme */ } };
  const rekorAnahtar = () => mod + ':' + zor;

  function ekran(id) { for (const e of ['ekBasla', 'ekOyun', 'ekSonuc', 'ekOgren']) $(e).hidden = e !== id; $('siraKart').hidden = !(id === 'ekBasla' || id === 'ekSonuc'); window.scrollTo({ top: 0 }); }

  // ---- seçim düğmeleri
  function grupKur(id, al) {
    const g = $(id);
    g.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      for (const x of g.querySelectorAll('button')) x.setAttribute('aria-checked', x === b ? 'true' : 'false');
      al(b.dataset.v); rekorGoster();
    });
  }
  grupKur('grMod', (v) => { mod = v; siraGoster(mod, zor); });
  grupKur('grZor', (v) => { zor = v; siraGoster(mod, zor); });
  function rekorGoster() {
    const r = rekorlar()[rekorAnahtar()];
    $('rekorYazi').textContent = r ? '🏆 Rekorun (' + MOD_AD[mod] + ' · ' + ZOR_AD[zor] + '): ' + r + ' puan' : '';
  }

  // ---- şıklar: doğru + EN AZ 1 benzer bayrak (js/bayrak-benzer.js) + aynı kıtadan + rastgele. Şıklardan gidip bulunmasın.
  const KOD = new Map(VERI.map((u) => [u.kod, u]));
  function siklar(dogruU) {
    const havuz = zor === 'kolay' ? VERI.filter((u) => u.kolay) : VERI;
    const ayni = karistir(havuz.filter((u) => u.kita === dogruU.kita && u.kod !== dogruU.kod));
    const sec = [dogruU];
    const benzer = ((window.BAYRAK_BENZER || {})[dogruU.kod] || []).map((k) => KOD.get(k)).filter(Boolean);
    if (benzer[0]) sec.push(benzer[0]);                                   // en çok benzeyen her zaman şıkta
    const ek = karistir(benzer.slice(1, 3))[0];
    if (ek && Math.random() < 0.5 && !sec.includes(ek)) sec.push(ek);     // bazen bir benzer daha
    for (const u of ayni) { if (sec.length >= 3) break; if (!sec.includes(u)) sec.push(u); }
    for (const u of karistir(havuz)) { if (sec.length >= 4) break; if (!sec.includes(u)) sec.push(u); }
    return karistir(sec);
  }

  async function oyunBaslat() {
    const havuz = zor === 'kolay' ? VERI.filter((u) => u.kolay) : VERI;
    clearTimeout(sonraki); cancelAnimationFrame(rafId);
    jeton = null; cevaplar = []; let sunucu = null;
    if (ben()) {
      $('bBasla').disabled = $('bTekrar').disabled = true;
      try {
        const r = await fetch(API + '/bayrak/basla', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + G().tok() }, body: JSON.stringify({ mod, zor }) });
        const j = await r.json();
        if (j.ok && Array.isArray(j.deste)) { const m = new Map(VERI.map((u) => [u.kod, u])); const d = j.deste.map((k) => m.get(k)); if (d.length && d.every(Boolean)) { sunucu = d; jeton = j.jeton; } }
      } catch { /* bağlantı yoksa sıralamasız oynanır */ }
      $('bBasla').disabled = $('bTekrar').disabled = false;
    }
    deste = sunucu || karistir(havuz); sira = 0; puan = 0; dogru = 0; cevaplanan = 0; seri = 0; enSeri = 0; can = CAN; yanlislar = [];
    ekran('ekOyun'); soruGoster();
  }

  function ustYaz() {
    $('ustSol').textContent = mod === 'seri' ? '❤️'.repeat(can) + '🖤'.repeat(CAN - can) + '  ' + dogru + ' doğru · ' + Math.max(0, deste.length - sira - 1) + ' bayrak kaldı' : (sira + 1) + ' / ' + SORU_SAYI;
    $('ustSeri').textContent = seri >= 2 ? '🔥 ' + seri + ' seri' : '';
    $('ustPuan').textContent = puan + ' puan';
  }

  function soruGoster() {
    if (sira >= deste.length) { sonuc(); return; }   // seri: her ülke bir kez sorulur; hepsi bitince oyun biter (tekrar yok)
    soru = { u: deste[sira], s: siklar(deste[sira]) };
    const kutu = $('soru'), sk = $('siklar');
    kutu.textContent = ''; sk.textContent = '';
    if (mod === 'ters') {
      const d = document.createElement('div'); d.className = 'by-ulke'; d.textContent = soru.u.ad; kutu.append(d);
    } else {
      const img = new Image(); img.src = resim(soru.u.kod); img.alt = 'Hangi ülkenin bayrağı?'; img.draggable = false; kutu.append(img);
    }
    kutu.classList.remove('giris'); void kutu.offsetWidth; kutu.classList.add('giris');   // her soruda bayrak dalgalanarak gelir
    soru.s.forEach((u, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'by-sik'; b.dataset.no = i + 1; b.dataset.kod = u.kod;
      if (mod === 'ters') { b.classList.add('bayrakli'); const im = new Image(); im.src = resim(u.kod); im.alt = 'Seçenek ' + (i + 1); im.draggable = false; b.append(im); b.setAttribute('aria-label', 'Seçenek ' + (i + 1)); }
      else b.append(u.ad);
      b.addEventListener('click', () => cevapla(u, b));
      b.style.animationDelay = (i * 45) + 'ms'; b.classList.add('gel');
      sk.append(b);
    });
    // sonraki bayrağı önden yükle
    const n = deste[sira + 1]; if (n) { new Image().src = resim(n.kod); }
    ustYaz(); kilit = false; basla = performance.now();
    cancelAnimationFrame(rafId); rafId = requestAnimationFrame(sureAk);
  }

  function sureAk(t) {
    const kalan = Math.max(0, 1 - (t - basla) / SURE), c = $('sureCubuk');
    c.style.transform = 'scaleX(' + kalan + ')'; c.classList.toggle('az', kalan < 0.3);
    if (!kilit) { const hb = hizBonus(t - basla); $('hizEtk').textContent = hb > 0 ? '⚡ hız bonusu +' + hb : ''; $('hizEtk').classList.toggle('tam', hb >= 100); }
    if (kilit) return;
    if (kalan <= 0) { cevapla(null, null); return; }
    rafId = requestAnimationFrame(sureAk);
  }

  function artiGoster(b, metin) {
    if (!b) return;
    const r = b.getBoundingClientRect(), s = document.createElement('div');
    s.className = 'by-arti'; s.textContent = metin; s.style.left = (r.left + r.width / 2 - 20) + 'px'; s.style.top = (r.top - 10) + 'px';
    document.body.append(s); setTimeout(() => s.remove(), 950);
  }

  function cevapla(u, b) {
    if (kilit) return; kilit = true; cancelAnimationFrame(rafId);
    cevaplar.push({ k: u ? u.kod : null, ms: Math.round(performance.now() - basla) });
    const bildi = u && u.kod === soru.u.kod;
    cevaplanan++;
    for (const x of $('siklar').children) { x.disabled = true; if (x.dataset.kod === soru.u.kod) x.classList.add('dogru'); }
    if (bildi) {
      dogru++; seri++; enSeri = Math.max(enSeri, seri);
      const hb = hizBonus(Math.max(350, cevaplar[cevaplar.length - 1].ms));
      const p = 100 + hb + (seri >= 3 ? Math.min(seri, 10) * 10 : 0);
      puan += p; artiGoster(b, '+' + p + (hb >= 1 ? '  ⚡' + hb : ''));
      const E = window.BayrakEfekt;
      if (E) {
        const hedef = b || [...$('siklar').children].find((x) => x.dataset.kod === soru.u.kod);
        E.elemanPatlat(hedef, hb >= 90 ? 34 : 20, hb >= 90 ? 520 : 380, hb >= 90);
        if (seri > 0 && seri % 5 === 0) { E.afis('🔥 ' + seri + ' SERİ!', 'seri'); E.elemanPatlat($('soru'), 60, 650, true); }
        else if (hb >= 95) E.afis('⚡ IŞIK HIZI!', 'hiz');
      }
      $('soru').classList.remove('bildi'); void $('soru').offsetWidth; $('soru').classList.add('bildi');
    } else {
      if (seri >= 5 && window.BayrakEfekt) window.BayrakEfekt.afis('💔 seri bitti', 'kirik');
      seri = 0; can--;
      if (window.BayrakEfekt) window.BayrakEfekt.flas('kirmizi');
      if (b) { b.classList.add('yanlis'); b.classList.add('sars'); } else $('siklar').classList.add('sars');
      yanlislar.push(soru.u);
    }
    ustYaz();
    clearTimeout(sonraki);
    sonraki = setTimeout(() => {
      $('siklar').classList.remove('sars');
      sira++;
      const bitti = mod === 'seri' ? can <= 0 : sira >= SORU_SAYI;
      if (bitti) sonuc(); else soruGoster();
    }, bildi ? BEKLE_DOGRU : BEKLE_YANLIS);
  }

  function sonuc() {
    ekran('ekSonuc');
    const toplam = mod === 'seri' ? cevaplanan : SORU_SAYI;
    const oran = toplam ? dogru / toplam : 0;
    const hepsi = mod === 'seri' && can > 0 && cevaplanan >= deste.length;
    $('snBaslik').textContent = hepsi ? 'Bütün bayraklar bitti! 🏁' : mod === 'seri' ? (dogru >= 30 ? 'Bayrak ustası! 🏆' : dogru >= 15 ? 'Çok iyi seri! 🔥' : 'Canlar bitti!') :
      oran === 1 ? 'Kusursuz! 🏆' : oran >= 0.7 ? 'Çok iyi! 🔥' : oran >= 0.4 ? 'Fena değil 🙂' : 'Biraz çalışmak lazım 📚';
    $('snPuan').textContent = puan;
    $('snDogru').textContent = mod === 'seri' ? dogru : dogru + '/' + toplam;
    $('snDogru').nextElementSibling.textContent = mod === 'seri' ? 'bayrak bildin' : 'doğru';
    $('snSeri').textContent = enSeri;
    const eski = rekorlar()[rekorAnahtar()] || 0;
    if (puan > eski) { rekorYaz(rekorAnahtar(), puan); $('snRekor').textContent = eski ? '🎉 Yeni rekor! (eski: ' + eski + ')' : '🏆 İlk rekorun kaydedildi.'; }
    else $('snRekor').textContent = '🏆 Rekorun: ' + eski + ' puan';
    if (window.BayrakEfekt && (hepsi || puan > eski)) window.BayrakEfekt.yagmur(hepsi ? 4 : 2.5);
    sunucuyaYaz();
    const y = $('snYanlis'); y.textContent = '';
    if (yanlislar.length) {
      const h = document.createElement('p'); h.className = 'by-yanlis-h'; h.textContent = 'Bilemediklerin'; y.append(h);
      const g = document.createElement('div'); g.className = 'by-izgara';
      for (const u of yanlislar) g.append(kartYap(u));
      y.append(g);
    }
  }

  // ---- sıralama
  function girisDugmesi(kutu, metin) {
    kutu.textContent = ''; const s = document.createElement('span'); s.textContent = metin;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Kick ile giriş';
    b.addEventListener('click', (e) => { e.stopPropagation(); if (G()) G().login(); });
    kutu.append(s, b);
  }
  async function sunucuyaYaz() {
    const k = $('snSira');
    if (!jeton) { if (ben()) k.textContent = ''; else girisDugmesi(k, 'Puanın sıralamaya girsin istiyorsan:'); return; }
    k.textContent = 'Sıralamaya kaydediliyor…';
    const j0 = jeton; jeton = null;
    try {
      const r = await fetch(API + '/bayrak/bitir', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + G().tok() }, body: JSON.stringify({ jeton: j0, cevap: cevaplar }) });
      const j = await r.json();
      if (!j.ok) { k.textContent = 'Sıralamaya kaydedilemedi.'; return; }
      $('snPuan').textContent = j.puan;
      k.textContent = j.sira ? '🏆 Sıralamada #' + j.sira + ' / ' + j.kisi + ' kişi' + (j.rekor ? ' · yeni en iyi puanın!' : ' · en iyi puanın: ' + j.en) : 'Puan alamadın, sıralamaya girmedi.';
      siraGoster(mod, zor, true);
    } catch { k.textContent = 'Sıralamaya kaydedilemedi (bağlantı).'; }
  }
  function basKur(id, deger) { for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.v === deger ? 'true' : 'false'); }
  async function siraGoster(m = siraMod, z = siraZor, taze = false) {
    siraMod = m; siraZor = z; basKur('siraMod', m); basKur('siraZor', z);
    const L = $('siraListe'), u = ben();
    if (u) $('siraNot').textContent = ''; else girisDugmesi($('siraNot'), 'Kick ile giriş yapanların puanı burada görünür.');
    const bos = (metin) => { L.textContent = ''; const b = document.createElement('li'); b.className = 'bos'; b.textContent = metin; L.append(b); };
    try {
      const j = await (await fetch(API + '/bayrak/sira?mod=' + m + '&zor=' + z + (taze ? '&t=' + Date.now() : ''))).json();
      if (m !== siraMod || z !== siraZor) return;
      $('siraKisi').textContent = (j.kisi ? j.kisi + ' oyuncu · ' : '') + MOD_AD[m] + ' · ' + ZOR_AD[z];
      if (!j.liste || !j.liste.length) return bos('Henüz kimse yok, ilk sen ol!');
      L.textContent = '';
      j.liste.forEach((r, i) => {
        const li = document.createElement('li'); if (u && String(r.ad).toLowerCase() === String(u.n).toLowerCase()) li.className = 'ben';
        const no = document.createElement('span'); no.className = 'no'; no.textContent = i < 3 ? ['🥇', '🥈', '🥉'][i] : '#' + (i + 1);
        const ad = document.createElement('span'); ad.className = 'ad'; ad.textContent = r.ad;
        const alt = document.createElement('small'); alt.textContent = r.dogru + ' doğru · en uzun seri ' + r.seri; ad.append(alt);
        const pu = document.createElement('span'); pu.className = 'pu'; pu.textContent = r.puan;
        li.append(no, ad, pu); L.append(li);
      });
    } catch { bos('Sıralama şu an yüklenemedi.'); }
  }
  for (const [id, al] of [['siraMod', (v) => siraGoster(v, siraZor)], ['siraZor', (v) => siraGoster(siraMod, v)]]) $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) al(b.dataset.v); });
  document.addEventListener('giris', () => siraGoster());

  function kartYap(u) {
    const f = document.createElement('figure'), im = new Image(), c = document.createElement('figcaption');
    im.src = resim(u.kod); im.alt = u.ad + ' bayrağı'; im.loading = 'lazy'; c.textContent = u.ad; f.append(im, c); return f;
  }

  $('bPaylas').addEventListener('click', async () => {
    const toplam = mod === 'seri' ? '' : '/' + SORU_SAYI;
    const metin = '🚩 Bayrak Bilmece (' + MOD_AD[mod] + ' · ' + ZOR_AD[zor] + '): ' + dogru + toplam + ' doğru · ' + puan + ' puan · en uzun seri ' + enSeri + ' — davoltamedia.com/bayrak';
    const b = $('bPaylas');
    try { await navigator.clipboard.writeText(metin); b.textContent = 'Kopyalandı ✓'; }
    catch { window.prompt('Kopyala:', metin); }
    setTimeout(() => { b.textContent = 'Sonucu kopyala 📋'; }, 1800);
  });

  // ---- öğren ekranı
  let kitaSec = 'hepsi';
  function ogrenCiz() {
    const q = $('ara').value.trim().toLocaleLowerCase('tr');
    const g = $('izgara'); g.textContent = '';
    const liste = VERI.filter((u) => (kitaSec === 'hepsi' || u.kita === kitaSec) && (!q || u.ad.toLocaleLowerCase('tr').includes(q)))
      .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    for (const u of liste) g.append(kartYap(u));
  }
  (() => {
    const f = $('kitaFiltre');
    for (const [k, ad] of [['hepsi', 'Hepsi'], ...Object.entries(KITA)]) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = ad; b.dataset.k = k; b.setAttribute('aria-pressed', k === 'hepsi' ? 'true' : 'false'); f.append(b);
    }
    f.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; kitaSec = b.dataset.k;
      for (const x of f.children) x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      ogrenCiz();
    });
    $('ara').addEventListener('input', ogrenCiz);
  })();

  $('bBasla').addEventListener('click', oyunBaslat);
  $('bTekrar').addEventListener('click', oyunBaslat);
  $('bMenu').addEventListener('click', () => { ekran('ekBasla'); rekorGoster(); });
  $('bOgren').addEventListener('click', () => { ekran('ekOgren'); ogrenCiz(); });
  $('bOgrenKapat').addEventListener('click', () => ekran('ekBasla'));

  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;
    if (!$('ekOyun').hidden && /^[1-4]$/.test(e.key)) { const b = $('siklar').children[+e.key - 1]; if (b) b.click(); }
    else if (e.key === 'Enter' && !$('ekSonuc').hidden) { e.preventDefault(); oyunBaslat(); }
  });

  rekorGoster();
  siraGoster();
})();

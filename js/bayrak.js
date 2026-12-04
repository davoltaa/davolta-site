// Bayrak Bilmece — izleyici isteği (Aralık 2026). Veri: js/bayrak-veri.js, bayraklar: bayraklar/<kod>.svg
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const VERI = (window.BAYRAK_VERI || []).map(([kod, ad, kita, kolay]) => ({ kod, ad, kita, kolay: !!kolay }));
  const KITA = { eu: 'Avrupa', as: 'Asya', af: 'Afrika', na: 'Kuzey ve Orta Amerika', sa: 'Güney Amerika', oc: 'Okyanusya' };
  const MOD_AD = { klasik: 'Klasik', seri: 'Seri', ters: 'Ters' };
  const ZOR_AD = { kolay: 'Kolay', zor: 'Zor' };
  const SORU_SAYI = 10, CAN = 3, SURE = 10000, BEKLE_DOGRU = 900, BEKLE_YANLIS = 1700;
  const REKOR_ANAHTAR = 'davoltaBayrakRekor';
  const resim = (kod) => 'bayraklar/' + kod + '.svg';
  const karistir = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let mod = 'klasik', zor = 'kolay';
  let deste = [], sira = 0, puan = 0, dogru = 0, cevaplanan = 0, seri = 0, enSeri = 0, can = CAN, yanlislar = [];
  let soru = null, kilit = true, basla = 0, rafId = 0, sonraki = 0;

  const rekorlar = () => { try { return JSON.parse(localStorage.getItem(REKOR_ANAHTAR)) || {}; } catch { return {}; } };
  const rekorYaz = (k, v) => { try { const r = rekorlar(); r[k] = v; localStorage.setItem(REKOR_ANAHTAR, JSON.stringify(r)); } catch { /* gizli sekme */ } };
  const rekorAnahtar = () => mod + ':' + zor;

  function ekran(id) { for (const e of ['ekBasla', 'ekOyun', 'ekSonuc', 'ekOgren']) $(e).hidden = e !== id; window.scrollTo({ top: 0 }); }

  // ---- seçim düğmeleri
  function grupKur(id, al) {
    const g = $(id);
    g.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      for (const x of g.querySelectorAll('button')) x.setAttribute('aria-checked', x === b ? 'true' : 'false');
      al(b.dataset.v); rekorGoster();
    });
  }
  grupKur('grMod', (v) => { mod = v; });
  grupKur('grZor', (v) => { zor = v; });
  function rekorGoster() {
    const r = rekorlar()[rekorAnahtar()];
    $('rekorYazi').textContent = r ? '🏆 Rekorun (' + MOD_AD[mod] + ' · ' + ZOR_AD[zor] + '): ' + r + ' puan' : '';
  }

  // ---- şıklar: doğru + aynı kıtadan 2 + rastgele 1 (benzer bayraklar daha çok karışsın)
  function siklar(dogruU) {
    const havuz = zor === 'kolay' ? VERI.filter((u) => u.kolay) : VERI;
    const ayni = karistir(havuz.filter((u) => u.kita === dogruU.kita && u.kod !== dogruU.kod));
    const sec = [dogruU];
    for (const u of ayni) { if (sec.length >= 3) break; sec.push(u); }
    for (const u of karistir(havuz)) { if (sec.length >= 4) break; if (!sec.includes(u)) sec.push(u); }
    return karistir(sec);
  }

  function oyunBaslat() {
    const havuz = zor === 'kolay' ? VERI.filter((u) => u.kolay) : VERI;
    clearTimeout(sonraki); cancelAnimationFrame(rafId);
    deste = karistir(havuz); sira = 0; puan = 0; dogru = 0; cevaplanan = 0; seri = 0; enSeri = 0; can = CAN; yanlislar = [];
    ekran('ekOyun'); soruGoster();
  }

  function ustYaz() {
    $('ustSol').textContent = mod === 'seri' ? '❤️'.repeat(can) + '🖤'.repeat(CAN - can) + '  ' + dogru + ' doğru' : (sira + 1) + ' / ' + SORU_SAYI;
    $('ustSeri').textContent = seri >= 2 ? '🔥 ' + seri + ' seri' : '';
    $('ustPuan').textContent = puan + ' puan';
  }

  function soruGoster() {
    if (sira >= deste.length) deste = deste.concat(karistir(deste));   // seri modda deste biterse yeniden karıştır
    soru = { u: deste[sira], s: siklar(deste[sira]) };
    const kutu = $('soru'), sk = $('siklar');
    kutu.textContent = ''; sk.textContent = '';
    if (mod === 'ters') {
      const d = document.createElement('div'); d.className = 'by-ulke'; d.textContent = soru.u.ad; kutu.append(d);
    } else {
      const img = new Image(); img.src = resim(soru.u.kod); img.alt = 'Hangi ülkenin bayrağı?'; img.draggable = false; kutu.append(img);
    }
    soru.s.forEach((u, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'by-sik'; b.dataset.no = i + 1; b.dataset.kod = u.kod;
      if (mod === 'ters') { b.classList.add('bayrakli'); const im = new Image(); im.src = resim(u.kod); im.alt = 'Seçenek ' + (i + 1); im.draggable = false; b.append(im); b.setAttribute('aria-label', 'Seçenek ' + (i + 1)); }
      else b.append(u.ad);
      b.addEventListener('click', () => cevapla(u, b));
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
    const bildi = u && u.kod === soru.u.kod;
    cevaplanan++;
    for (const x of $('siklar').children) { x.disabled = true; if (x.dataset.kod === soru.u.kod) x.classList.add('dogru'); }
    if (bildi) {
      dogru++; seri++; enSeri = Math.max(enSeri, seri);
      const kalan = Math.max(0, 1 - (performance.now() - basla) / SURE);
      const p = 100 + Math.round(kalan * 50) + (seri >= 3 ? Math.min(seri, 10) * 10 : 0);
      puan += p; artiGoster(b, '+' + p);
    } else {
      seri = 0; can--;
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
    $('snBaslik').textContent = mod === 'seri' ? (dogru >= 30 ? 'Bayrak ustası! 🏆' : dogru >= 15 ? 'Çok iyi seri! 🔥' : 'Canlar bitti!') :
      oran === 1 ? 'Kusursuz! 🏆' : oran >= 0.7 ? 'Çok iyi! 🔥' : oran >= 0.4 ? 'Fena değil 🙂' : 'Biraz çalışmak lazım 📚';
    $('snPuan').textContent = puan;
    $('snDogru').textContent = mod === 'seri' ? dogru : dogru + '/' + toplam;
    $('snDogru').nextElementSibling.textContent = mod === 'seri' ? 'bayrak bildin' : 'doğru';
    $('snSeri').textContent = enSeri;
    const eski = rekorlar()[rekorAnahtar()] || 0;
    if (puan > eski) { rekorYaz(rekorAnahtar(), puan); $('snRekor').textContent = eski ? '🎉 Yeni rekor! (eski: ' + eski + ')' : '🏆 İlk rekorun kaydedildi.'; }
    else $('snRekor').textContent = '🏆 Rekorun: ' + eski + ' puan';
    const y = $('snYanlis'); y.textContent = '';
    if (yanlislar.length) {
      const h = document.createElement('p'); h.className = 'by-yanlis-h'; h.textContent = 'Bilemediklerin'; y.append(h);
      const g = document.createElement('div'); g.className = 'by-izgara';
      for (const u of yanlislar) g.append(kartYap(u));
      y.append(g);
    }
  }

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
})();

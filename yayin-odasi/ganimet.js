/* Yayın Odası — kamp işleri (iskelede balık, mağarada maden): ikonlar + animasyon zamanlaması.
 *
 * Ganimeti SUNUCU belirler (POST /is ile iş seçilir, nabızda 5 dk'da bir zar; cevapta is.ganimet).
 * Bu dosya sadece görüntü içindir:
 *   window.YOGanimet.ikon(tur, id, boyut = 32) → canvas (boyut 16 ya da 32 önerilir). Envanter/profil listeleri için.
 *   window.YOGanimet.ESYA / NADIR            → id, ad, nadir (0 sıradan · 1 nadir · 2 efsanevi), renk
 *   GANIMET.dongu(tur, id, T)                 → olta/kazma animasyonunun ortak saatteki aşaması (herkeste aynı)
 *   GANIMET.etkinlik(id, T, canli)            → işi olmayanların kamp planı (kafe/sahil/ateş/gitar/yürüyüş/sinema)
 */
(function (kok) {
  // ---------------- tohumlu sayılar (dunya.js ile aynı)
  function hashSayi(metin) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < metin.length; i++) { const c = metin.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0) * 2097152 + (h1 >>> 0) % 2097152;
  }
  const tohum = m => (hashSayi(String(m)) % 1000003) / 1000003;

  // ---------------- nadirlik ve eşyalar
  // 4 nadirlik seviyesi (sunucu ile ortak): nadir 0 sıradan · 1 nadir · 2 çok nadir · 3 efsanevi
  const NADIR = [
    { id: 'siradan', ad: 'Sıradan', renk: '#c9d4e2' },
    { id: 'nadir', ad: 'Nadir', renk: '#4ea8ff' },
    { id: 'cok_nadir', ad: 'Çok nadir', renk: '#b26bff' },
    { id: 'efsanevi', ad: 'Efsanevi', renk: '#ffc83d' },
  ];
  const NADIRLIK = Object.fromEntries(NADIR.map(n => [n.id, n]));
  const nadirNo = v => typeof v === 'number' ? Math.max(0, Math.min(3, v | 0)) : Math.max(0, NADIR.findIndex(n => n.id === v));
  // agirlik: aynı tür içinde düşme olasılığı (oransal)
  // ortak liste (sunucu ile aynı id'ler, 12 eşya). Oran ve fiyat sunucuda.
  const ESYA = [
    { id: 'hamsi', ad: 'Hamsi', tur: 'balik', nadir: 0 },
    { id: 'istavrit', ad: 'İstavrit', tur: 'balik', nadir: 0 },
    { id: 'uskumru', ad: 'Uskumru', tur: 'balik', nadir: 0 },
    { id: 'levrek', ad: 'Levrek', tur: 'balik', nadir: 0 },
    { id: 'cupra', ad: 'Çipura', tur: 'balik', nadir: 1 },
    { id: 'altin_balik', ad: 'Altın balık', tur: 'balik', nadir: 2 },
    { id: 'neon_balik', ad: 'Efsane neon balık', tur: 'balik', nadir: 3 },
    { id: 'komur', ad: 'Kömür', tur: 'maden', nadir: 0 },
    { id: 'demir', ad: 'Demir', tur: 'maden', nadir: 0 },
    { id: 'gumus', ad: 'Gümüş', tur: 'maden', nadir: 1 },
    { id: 'altin', ad: 'Altın', tur: 'maden', nadir: 2 },
    { id: 'elmas', ad: 'Elmas', tur: 'maden', nadir: 3 },
  ];
  ESYA.forEach(e => { e.nadirlik = NADIR[e.nadir].id; });
  const ESYA_ID = Object.fromEntries(ESYA.map(e => [e.id, e]));

  // ---------------- kamp planı (ortak saat) — dunya.js ile birebir
  const ETKINLIK_MS = 60000;
  function etkinlik(id, T, canli = false) {
    const faz = hashSayi(id + ':faz') % ETKINLIK_MS;
    const dilim = Math.floor((T + faz) / ETKINLIK_MS);
    if (canli && tohum(id + ':s:' + dilim) < 0.4) return 'izle';
    const r = tohum(id + ':e:' + dilim);
    return r < 0.26 ? 'kafe' : r < 0.48 ? 'sahil' : r < 0.66 ? 'ates' : r < 0.71 ? 'gitar' : 'yuru';   // balık/maden sadece iş seçenler
  }
  function dilimBilgi(id, T) {
    const faz = hashSayi(id + ':faz') % ETKINLIK_MS, dilim = Math.floor((T + faz) / ETKINLIK_MS);
    return { dilim, bas: dilim * ETKINLIK_MS - faz, bit: (dilim + 1) * ETKINLIK_MS - faz };
  }

  // ---------------- döngüler
  // Balık: 20 sn. 0–1,2 sn olta atma · bekleme · vurgun (6–15 sn arası tohumlu) · 0,9 sn çekme · 2,2 sn sonuç.
  // Maden: 12 sn. 0,8 sn'de bir kazma vuruşu · son 1,6 sn sonuç (taş parlar).
  const DONGU = { balik: 20000, maden: 12000 };
  function dongu(tur, id, T) {
    const ms = DONGU[tur], faz = hashSayi(id + ':' + tur) % ms;
    const no = Math.floor((T + faz) / ms), bas = no * ms - faz, t = T - bas;
    if (tur === 'balik') {
      const vurgun = 6000 + tohum(id + ':v:' + no) * 9000;
      const asama = t < 1200 ? 'at' : t < vurgun ? 'bekle' : t < vurgun + 900 ? 'cek' : t < vurgun + 3100 ? 'sonuc' : 'bekle2';
      return { tur, no, bas, ms, t, vurgun, asama };
    }
    const asama = t < ms - 1600 ? 'kaz' : 'sonuc';
    return { tur, no, bas, ms, t, asama, vurus: Math.floor(t / 800) };
  }
  // ---------------- ikonlar (12×12 piksel, tarayıcıda)
  const ikonOnbellek = new Map();
  function ikon(id, olcek = 1) {
    const anahtar = id + '@' + olcek;
    if (ikonOnbellek.has(anahtar)) return ikonOnbellek.get(anahtar);
    const c = (typeof OffscreenCanvas !== 'undefined' && !kok.document) ? new OffscreenCanvas(12 * olcek, 12 * olcek) : kok.document.createElement('canvas');
    c.width = 12 * olcek; c.height = 12 * olcek;
    const g = c.getContext('2d'), p = (x, y, r) => { g.fillStyle = r; g.fillRect(x * olcek, y * olcek, olcek, olcek); };
    const satir = (desen, renk) => desen.forEach((s, y) => [...s].forEach((ch, x) => { if (renk[ch]) p(x, y, renk[ch]); }));
    const K = '#0a0f1c';
    // tatlı balık: kuyruk solda, iri göz sağda, sırt ve karın yüzgeci
    const BALIK = ['............', '.......kk...', '......kFFk..', '.kk..kGGGGk.', 'kTTkkGGGGWok', 'kTTkGGGGGWGk', 'kTTkGGGGGGGk', '.kTkAAAAAAk.', '.kk.kkAAAkk.', '......kFk...', '.......k....', '............'];
    const TAS = ['............', '....kkkk....', '..kkTTTTkk..', '.kTTTTTTTTk.', '.kTTMTTTMTk.', 'kTTMMTTTTTTk', 'kTTTTTTMMTTk', 'kTTTTMTTTTTk', '.kTTTTTTTTk.', '..kkTTTTkk..', '....kkkk....', '............'];
    const B = {
      hamsi: ['#9fb7d6', '#dfe9f5'], istavrit: ['#7fa8c9', '#e6eef7'], uskumru: ['#3d7aa8', '#d6e6f0'], levrek: ['#8a98a8', '#e4e8ec'],
      cupra: ['#c9d3e0', '#ffe27a'], cipura: ['#c9d3e0', '#ffe27a'], lufer: ['#3d7aa8', '#cfe2ee'],
      altin_balik: ['#ffb02e', '#ffe27a'], neon_balik: ['#36e5d3', '#ff7fb6'],
    };
    if (id === 'eski_bot') {   // şaka eşya: bağcıklı, yosunlu eski bot
      satir(['............', '..kkkkk.....', '..kBBBk.....', '..kBLBk.....', '..kBBBk.....', '..kBLBk.....', '..kBBBkkkk..', '..kBBBBBBBk.', '.kBBBBBBBBBk', '.kSSSSSSSSSk', '..kkkkkkkkk.', '............'], { k: K, B: '#7a5232', L: '#d9c9a8', S: '#3a2616' });
      p(3, 1, '#7bf04a'); p(4, 1, '#3d8b5a'); p(6, 8, '#7bf04a'); p(10, 7, '#9fd8d1');   // yosun ve damla
      ikonOnbellek.set(anahtar, c); return c;
    }
    if (id === 'kalkan') {     // yassı baklava kalkan balığı, iki göz üstte, benekli
      satir(['............', '.....kk.....', '....kGGk....', '...kGgGGk...', '..kGGGGgGk..', '.kGgGWoGGGk.', '.kGGGWogGGk.', '..kGgGGGGk..', '...kGGgGk...', '....kGGk....', '....kTTk....', '...kTkkTk...'], { k: K, G: '#a8865e', g: '#6b5038', W: '#ffffff', o: K, T: '#7a5a3a' });
      ikonOnbellek.set(anahtar, c); return c;
    }
    if (id === 'ay_baligi') {  // efsanevi: yuvarlak, gümüş-pembe, ay hilali deseni
      satir(['............', '....kkkk....', '..kkPPPPkk..', '.kPPPPPPWok.', 'kPPPMMPPPPPk', 'kTPPMPPPPPPk', 'kTPPMMPPPPPk', '.kPPPPPPPPk.', '..kkPPPPkk..', '....kkkk....', '............', '............'], { k: K, P: '#e8d8f0', M: '#ffc83d', W: '#ffffff', o: K, T: '#c9b0e0' });
      p(10, 2, '#fff6c8'); p(1, 2, '#bff6f0');
      ikonOnbellek.set(anahtar, c); return c;
    }
    if (B[id]) {   // tatlı balık: elips gövde, üçgen kuyruk, sırt yüzgeci, iri göz; otomatik dış çizgi
      const [g1, g2] = B[id], koyu = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.7).toString(16).padStart(2, '0')).join('');
      const iz = Array.from({ length: 12 }, () => Array(12).fill(null));
      for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
        const gov = ((x - 6.6) / 4.3) ** 2 + ((y - 6) / 2.9) ** 2 <= 1;
        const kuy = x >= 1 && x <= 3 && Math.abs(y - 6) <= (3.4 - x) * 1.2 + 0.4;
        const yuz = x >= 5 && x <= 7 && y >= 2 && y <= 3 && y >= 5 - (x - 4);
        if (gov) iz[y][x] = y >= 7 ? g2 : g1; else if (kuy || yuz) iz[y][x] = koyu(g1);
      }
      iz[5][9] = '#ffffff'; iz[5][10] = K; iz[4][6] = '#ffffff';   // göz ve parlama
      if (id === 'altin_balik') { iz[6][6] = '#fff0a8'; iz[5][4] = '#c98a14'; iz[7][8] = '#fff0a8'; }
      if (id === 'lufer' || id === 'uskumru') for (const [x, y] of [[4, 5], [6, 4], [8, 4], [5, 6], [7, 5]]) iz[y][x] = '#1d3b5c';
      if (id === 'cipura' || id === 'cupra') { iz[4][8] = '#ffd23f'; iz[5][8] = '#ffd23f'; }
      if (id === 'neon_balik') { iz[6][5] = '#7b5cff'; iz[5][7] = '#7b5cff'; iz[7][6] = '#ffd23f'; iz[5][2] = '#ff7fb6'; iz[7][2] = '#ff7fb6'; iz[3][6] = '#ff7fb6'; }
      if (id === 'levrek') { iz[6][5] = '#6a7888'; iz[6][7] = '#6a7888'; }
      for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
        if (iz[y][x]) { p(x, y, iz[y][x]); continue; }
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => iz[y + dy] && iz[y + dy][x + dx] && iz[y + dy][x + dx] !== K)) p(x, y, K);
      }
    } else {
      const M = { komur: ['#3a3f4d', '#16181f'], demir: ['#8a7266', '#c9a48a'], gumus: ['#7d8597', '#e8ecf5'], altin: ['#7a5a2a', '#ffd23f'], elmas: ['#3a4a6a', '#7ff5ff'] }[id];
      if (!M) return c;
      if (id === 'elmas') {
        satir(['............', '...kkkkkk...', '..kCCWCCCk..', '.kCCCWCCCCk.', 'kkkkkkkkkkkk', '.kCCCCCCCCk.', '..kCCCCCCk..', '...kCCCCk...', '....kCCk....', '.....kk.....', '............', '............'], { k: K, C: '#7ff5ff', W: '#ffffff' });
        p(4, 5, '#3ad0e0'); p(7, 6, '#3ad0e0');
      } else satir(TAS, { k: K, T: M[0], M: M[1] });
    }
    ikonOnbellek.set(anahtar, c);
    return c;
  }

  kok.GANIMET = { NADIR, NADIRLIK, nadirNo, ESYA, ESYA_ID, ETKINLIK_MS, DONGU, hashSayi, tohum, etkinlik, dilimBilgi, dongu, ikon };
  // site API: ikon(tur, id, boyut) → boyut×boyut canvas (12×12 çizim ortalanır, tam sayı ölçek)
  // 3. parametre: ≤8 ise ölçek (12×olcek'lik ikon 16×olcek kutuya), daha büyükse kutu boyu (px). ganimet_site.js varsa ona dokunmaz.
  const siteOnbellek = new Map();
  if (kok.document && !kok.YOGanimet) kok.YOGanimet = {
    ESYA, NADIR,
    ikon(tur, id, olcekVeyaBoyut = 32) {
      const boyut = olcekVeyaBoyut <= 8 ? 16 * olcekVeyaBoyut : olcekVeyaBoyut;
      const anahtar = id + '@' + boyut; if (siteOnbellek.has(anahtar)) return siteOnbellek.get(anahtar);
      const olcek = Math.max(1, Math.floor(boyut / 16)), kaynak = ikon(id, olcek);
      const c = kok.document.createElement('canvas'); c.width = c.height = boyut;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      x.drawImage(kaynak, Math.floor((boyut - kaynak.width) / 2), Math.floor((boyut - kaynak.height) / 2));
      siteOnbellek.set(anahtar, c); return c;
    },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = kok.GANIMET;
})(typeof window !== 'undefined' ? window : globalThis);

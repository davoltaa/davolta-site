/* Yayın Odası — idle etkinlik ganimetleri (balık tutma + maden kazma).
 *
 * SAF MANTIK + İKONLAR. DOM gerektiren tek yer ikon çizimi; geri kalanı Worker'da da aynen çalışır
 * (import edip "kime ne düştü" hesaplamak için). Böylece sitede görünen ile envantere yazılan AYNI olur.
 *
 *   GANIMET.etkinlik(id, T, canli)   → 'kafe'|'sahil'|'ates'|'gitar'|'balik'|'maden'|'yuru'|'izle'
 *                                      (kampın ortak saatli planı; dunya.js de bunu kullanır)
 *   GANIMET.dongu(tur, id, T)        → { no, bas, ms, faz, ... }  o anki balık/maden döngüsü
 *   GANIMET.sonuc(id, tur, no)       → { id:'levrek', ... } ya da null (boş döngü)
 *   GANIMET.kazanclar(id, T0, T1, canli) → [{ t, tur, esya }] bu aralıkta kişinin düşen ganimetleri
 *   GANIMET.ESYA / GANIMET.NADIRLIK  → tablo
 *   GANIMET.ikon(id, olcek)          → canvas (tarayıcıda)
 *
 * Zaman: T = ortak saat (Date.now() + saatFarki), ms.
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
  const NADIRLIK = {
    siradan: { ad: 'Sıradan', renk: '#c9d4e2' },
    nadir: { ad: 'Nadir', renk: '#4ea8ff' },
    cok_nadir: { ad: 'Çok nadir', renk: '#b26bff' },
    efsanevi: { ad: 'Efsanevi', renk: '#ffc83d' },
  };
  // agirlik: aynı tür içinde düşme olasılığı (oransal)
  const ESYA = [
    { id: 'hamsi', ad: 'Hamsi', tur: 'balik', nadirlik: 'siradan', agirlik: 30 },
    { id: 'istavrit', ad: 'İstavrit', tur: 'balik', nadirlik: 'siradan', agirlik: 26 },
    { id: 'uskumru', ad: 'Uskumru', tur: 'balik', nadirlik: 'siradan', agirlik: 20 },
    { id: 'levrek', ad: 'Levrek', tur: 'balik', nadirlik: 'siradan', agirlik: 12 },
    { id: 'cupra', ad: 'Çipura', tur: 'balik', nadirlik: 'nadir', agirlik: 7 },
    { id: 'altin_balik', ad: 'Altın balık', tur: 'balik', nadirlik: 'cok_nadir', agirlik: 3.5 },
    { id: 'neon_balik', ad: 'Efsane neon balık', tur: 'balik', nadirlik: 'efsanevi', agirlik: 0.6 },
    { id: 'komur', ad: 'Kömür', tur: 'maden', nadirlik: 'siradan', agirlik: 42 },
    { id: 'demir', ad: 'Demir', tur: 'maden', nadirlik: 'siradan', agirlik: 30 },
    { id: 'gumus', ad: 'Gümüş', tur: 'maden', nadirlik: 'nadir', agirlik: 16 },
    { id: 'altin', ad: 'Altın', tur: 'maden', nadirlik: 'cok_nadir', agirlik: 7 },
    { id: 'elmas', ad: 'Elmas', tur: 'maden', nadirlik: 'efsanevi', agirlik: 1.2 },
  ];
  const ESYA_ID = Object.fromEntries(ESYA.map(e => [e.id, e]));

  // ---------------- kamp planı (ortak saat) — dunya.js ile birebir
  const ETKINLIK_MS = 60000;
  function etkinlik(id, T, canli = false) {
    const faz = hashSayi(id + ':faz') % ETKINLIK_MS;
    const dilim = Math.floor((T + faz) / ETKINLIK_MS);
    if (canli && tohum(id + ':s:' + dilim) < 0.4) return 'izle';
    const r = tohum(id + ':e:' + dilim);
    return r < 0.19 ? 'kafe' : r < 0.35 ? 'sahil' : r < 0.49 ? 'ates' : r < 0.53 ? 'gitar' : r < 0.70 ? 'balik' : r < 0.84 ? 'maden' : 'yuru';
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
  // Döngü no'su başına sonuç. Balıkta %65, madende %50 bir şey çıkar.
  function sonuc(id, tur, no) {
    if (tohum(id + ':' + tur + ':var:' + no) > (tur === 'balik' ? 0.65 : 0.5)) return null;
    const liste = ESYA.filter(e => e.tur === tur), top = liste.reduce((a, e) => a + e.agirlik, 0);
    let r = tohum(id + ':' + tur + ':ne:' + no) * top;
    for (const e of liste) { if ((r -= e.agirlik) < 0) return e; }
    return liste[liste.length - 1];
  }
  // Sonucun görüneceği an (döngü içi ms): balıkta vurgun+900, madende ms-1600
  function sonucAni(tur, id, no) {
    const ms = DONGU[tur], faz = hashSayi(id + ':' + tur) % ms, bas = no * ms - faz;
    return tur === 'balik' ? bas + 6000 + tohum(id + ':v:' + no) * 9000 + 900 : bas + ms - 1600;
  }
  /** [T0, T1) aralığında kişiye düşenler. Sunucu: kişinin kampta aktif olduğu aralıklar için çağırır.
   *  canli: (T) => bool ya da sabit bool (yayın açıkken bir kısmı sinemaya gider). */
  function kazanclar(id, T0, T1, canli = false) {
    const cnl = typeof canli === 'function' ? canli : () => canli;
    const out = [];
    for (const tur of ['balik', 'maden']) {
      const ms = DONGU[tur], faz = hashSayi(id + ':' + tur) % ms;
      for (let no = Math.floor((T0 + faz) / ms); no * ms - faz < T1; no++) {
        const t = sonucAni(tur, id, no);
        if (t < T0 || t >= T1) continue;
        if (etkinlik(id, t, cnl(t)) !== tur) continue;   // o an o işi yapıyor muydu
        // döngü dilimin ilk 1,5 sn'sinde başladıysa (yeni gelmişse) yarım döngü sayılmaz
        if (no * ms - faz < dilimBilgi(id, t).bas) continue;
        const e = sonuc(id, tur, no);
        if (e) out.push({ t: Math.round(t), tur, esya: e.id });
      }
    }
    return out.sort((a, b) => a.t - b.t);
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
      cupra: ['#c9d3e0', '#ffe27a'], altin_balik: ['#ffb02e', '#ffe27a'], neon_balik: ['#36e5d3', '#ff7fb6'],
    };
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
      if (id === 'neon_balik') { iz[6][5] = '#7b5cff'; iz[5][7] = '#7b5cff'; iz[7][6] = '#ffd23f'; iz[5][2] = '#ff7fb6'; iz[7][2] = '#ff7fb6'; iz[3][6] = '#ff7fb6'; }
      if (id === 'altin_balik') { iz[6][6] = '#fff0a8'; iz[5][4] = '#c98a14'; iz[7][8] = '#fff0a8'; }
      if (id === 'uskumru') for (const [x, y] of [[4, 5], [6, 4], [8, 4], [5, 6], [7, 5]]) iz[y][x] = '#1d3b5c';
      if (id === 'cupra') { iz[4][8] = '#ffd23f'; iz[5][8] = '#ffd23f'; }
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

  kok.GANIMET = { NADIRLIK, ESYA, ESYA_ID, ETKINLIK_MS, DONGU, hashSayi, tohum, etkinlik, dilimBilgi, dongu, sonuc, sonucAni, kazanclar, ikon };
  if (typeof module !== 'undefined' && module.exports) module.exports = kok.GANIMET;
})(typeof window !== 'undefined' ? window : globalThis);

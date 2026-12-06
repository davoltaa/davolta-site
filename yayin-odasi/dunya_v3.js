/* Yayın Odası — Kamp Dünyası v3 ("büyük kamp"). dunya.js'ten SONRA yüklenir.
 *
 *   const d = KampDunyasi.yeni(canvas, { tema: 'v3', meta, atlas, efekt, adlar: true });
 *
 * Sabit büyük harita (her ekranda aynı dünya, kamera ile gezilir):
 *   üstte üç dükkân (KAFE · PUB · ÇAYCI) ve terasları · tahta gezinti yolu · solda kamp ateşi + çadırlar + gitar ·
 *   ortada çeşmeli meydan · sağda büyük açık hava sineması (banklar + çimen) · altta sahil, kayalık, iskele ve deniz.
 *   İskelenin ucundan ayrı bir "İSKELE" sahnesine geçilir (balık tutma alanı). Kişi istediği an görünüm değiştirir.
 *
 * Kamera: fare tekerleği = yakınlaş/uzaklaş, sürükle = gez, telefonda iki parmak = yakınlaş. Sol üstte Kamp/İskele düğmesi.
 *   Seçenekler: kamera:false (tekerlek/sürükleme/±yok, sayfa kayar) · yakinlik: 2 (açılışta css px / dünya px; yoksa 2 = ateş başı yakın)
 *   d.gorunum('kamp'|'iskele') · d.kameraOdakla(x, y)
 * Gün döngüsü: Türkiye saatine göre gece / şafak / gündüz / akşam (hava durumu yok). d.gunDurumu() → { saat, faz, gece, isik }.
 *   Test: d.saatZorla = 21.5 (saat, ondalıklı) · null → gerçek saat.
 * İşler (sunucudan): d.isAta(id, 'balik' | 'dertli' | null). 'maden' artık yok (null sayılır).
 * Kediler: d.kediDinle(fn) → kedi miyavladığında (KampSes.miyav için).
 * Her şey ortak saatle (ortakZaman) hesaplanır: plan, sohbet çiftleri, kediler, gün ışığı herkeste aynı.
 */
(function () {
  const KD = window.KampDunyasi;
  if (!KD) { console.error('dunya_v3.js: önce dunya.js yüklenmeli'); return; }

  // ---------------------------------------------------------------- dünya ölçüleri
  const DW = 1200, DH = 760;            // kamp bölgesi
  const IX = 1280, IW = 760, TW = IX + IW;   // iskele bölgesi (ayrı sahne, aynı tuvalde sağda)
  const GOK = 62;                        // gökyüzü bandı
  const CEPHE = 150;                     // dükkân cephelerinin zemini
  const PROM0 = 212, PROM1 = 236;        // tahta gezinti yolu
  const KUM0 = 572, DENIZ = 660;         // sahil ve deniz
  const ATES = { x: 220, y: 410 };
  const MEYDAN = { x: 615, y: 405 };
  const OLAY_GECIKME = 4000;
  const DUEL_ADIM = 1500;   // düelloda bir hamlenin süresi (ms)   // olay → ekranda: sunucu yazdıktan 4 sn sonra (istemciler 4 sn'de bir çekiyor)
  const EKR = { x: 960, y: 262, w: 128, h: 72 };   // sinema ekranı
  const ISK = { x: 640, y0: 642, y1: 748 };          // kamp iskelesi (sahilden denize)
  const ALT = 738;                                    // iskele sahnesindeki alt tahta yol
  const GIRIS = { x: IX + 380, y: 744 };              // iskele sahnesine giriş noktası
  const KOLLAR = [{ x: IX + 220, ty: 250 }, { x: IX + 540, ty: 250 }];   // iskele kolları (dikey) + üstte T
  const ETKINLIK_MS = 60000, YURUYUS_MS = 9000, SOSYAL_MS = 60000, KEDI_MS = 24000, KEDI_HIZ = 11, KEDI_KOS = 24, KEDI_ALAN = 230;   // kedi: sakin yürüyüş / sevilmeye koşu (px/sn; insan ~29), dolaşma yarıçapı
  const SIRA = { x0: 1114, x1: 1190, y0: 268, y1: 378, kapi: { x: 1152, y: 390 }, n: 12 };   // takipçi sırası alanı (ip ile çevrili)
  const KOPEK = { x: 96, y: 540 }, KOPEK_MS = 3000;   // köpek grubu yuvası (sol alt köşe, kamp önü), kovalama kontrol aralığı

  // ---------------------------------------------------------------- yardımcılar (dunya.js ile aynı hash)
  function hashSayi(metin) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < metin.length; i++) { const c = metin.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0) * 2097152 + (h1 >>> 0) % 2097152;
  }
  const tohum = m => (hashSayi(String(m)) % 1000003) / 1000003;
  const tohumUret = m => { let a = hashSayi(String(m)) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const ss = (a, b, x) => { const t = sinir((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const karis = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgb = a => `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`;

  // minik piksel yazı (3x5)
  const HARF = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', Ç: '011100100100011', D: '110101101101110', E: '111100110100111',
    F: '111100110100100', I: '111010010010111', İ: '111010010010111', K: '101101110101101', L: '100100100100111', M: '101111111101101',
    N: '101111111111101', O: '010101101101010', P: '110101110100100', R: '110101110101101', S: '011100010001110', Ş: '011100010001110',
    T: '111010010010010', U: '101101101101111', V: '101101101101010', Y: '101101010010010', ' ': '000000000000000',
    '→': '000001111001000', '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111',
    '!': '010010010000010', '+': '000010111010000', 'G': '011100101101011', 'Ü': '101000101101111', 'Z': '111001010100111',
    '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
  };
  function yaz(g, s, x, y, renk) {
    g.fillStyle = renk;
    for (let i = 0; i < s.length; i++) {
      const h = HARF[s[i]]; if (!h) continue;
      for (let j = 0; j < 15; j++) if (h[j] === '1') g.fillRect(x + i * 4 + (j % 3), y + Math.floor(j / 3), 1, 1);
      if (s[i] === 'Ç' || s[i] === 'Ş') g.fillRect(x + i * 4 + 1, y + 5, 1, 1);
      if (s[i] === 'İ' && y > 0) g.fillRect(x + i * 4 + 1, y - 1, 1, 1);
    }
  }
  const yaziW = s => s.length * 4 - 1;

  // Türk bayrağı: istenen boyda temiz piksel (kırmızı zemin, ay-yıldız)
  const bayrakOnbellek = new Map();
  function bayrak(w, h) {
    const anahtar = w + 'x' + h; if (bayrakOnbellek.has(anahtar)) return bayrakOnbellek.get(anahtar);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    if (w === 12 && h === 8) {   // bayrak süsü: elle çizilmiş ay-yıldız
      const harita = ['RRRRRRRRRRRR', 'RRRWWWRRRRRR', 'RRWWRRRRRRRR', 'RRWRRRRRWRRR', 'RRWRRRRWWWRR', 'RRWWRRRRWRRR', 'RRRWWWRRRRRR', 'RRRRRRRRRRRR'];
      for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) { g.fillStyle = harita[y][x] === 'W' ? '#ffffff' : '#e30a17'; g.fillRect(x, y, 1, 1); }
      bayrakOnbellek.set(anahtar, c); return c;
    }
    if (h <= 7) {
      const harita = ['RRRRRRRRR', 'RRWWRRRRR', 'RWRRRRWRR', 'RWRRRWWWR', 'RRWWRRWRR', 'RRRRRRRRR'];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = (harita[Math.min(5, y)] || '')[Math.min(8, x)] || 'R'; g.fillStyle = ch === 'W' ? '#ffffff' : '#e30a17'; g.fillRect(x, y, 1, 1); }
      bayrakOnbellek.set(anahtar, c); return c;
    }
    const im = g.createImageData(w, h), G = h;
    const ox = 0.5 * G, oy = h / 2, R1 = 0.25 * G, ix = ox + 0.0625 * G, R2 = 0.2 * G, yx = ix + R2 + 0.17 * G, yR = 0.125 * G;
    const kose = []; for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, rr = i % 2 ? yR * 0.4 : yR; kose.push([yx + Math.cos(a) * rr, oy + Math.sin(a) * rr]); }   // bir köşesi aya bakar
    const yildiz = (x, y) => { let ic = false; for (let i = 0, j = 9; i < 10; j = i++) { const [xi, yi] = kose[i], [xj, yj] = kose[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ic = !ic; } return ic; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let beyaz = 0;   // 3x3 alt örnek
      for (let sy = 0; sy < 3; sy++) for (let sx = 0; sx < 3; sx++) {
        const px = x + (sx + 0.5) / 3, py = y + (sy + 0.5) / 3;
        const ay = Math.hypot(px - ox, py - oy) <= R1 && Math.hypot(px - ix, py - oy) > R2;
        if (ay || yildiz(px, py)) beyaz++;
      }
      const i = (y * w + x) * 4, b = beyaz >= 4;
      im.data[i] = b ? 255 : 227; im.data[i + 1] = b ? 255 : 10; im.data[i + 2] = b ? 255 : 23; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); bayrakOnbellek.set(anahtar, c); return c;
  }
  // dalgalanan bayrak: sütun sütun kaydır
  function bayrakCiz(c, x, y, w, h, t, guc = 1) {
    const b = bayrak(w, h);
    for (let i = 0; i < w; i++) { const dy = Math.round(Math.sin(t * 4 - i * 0.55) * guc * (i / w) * 1.6); c.drawImage(b, i, 0, 1, h, x + i, y + dy, 1, h); }
    c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x, y + h - 1, w, 1);
  }
  // Atatürk portresi: resmî, sepya, koyu takım, altın çerçeve. 14x17 dünya pikseline 4 kat ayrıntıyla (56x68) çizilir:
  // uzaktan küçük bir çerçeveli resim, yakınlaştıkça yüz hatları görünür.
  function portreUret() {
    const K = 4, W = 14 * K, H = 17 * K, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    // çerçeve: altın, iç kenar koyu
    R(0, 0, W, H, '#7a5a1a'); R(2, 2, W - 4, H - 4, '#d4aa3c'); R(4, 4, W - 8, H - 8, '#9c7a26'); R(5, 5, W - 10, H - 10, '#3a2a12');
    // sepya zemin (hafif degrade)
    const ix = 6, iy = 6, iw = W - 12, ih = H - 12;
    const zg = g.createLinearGradient(0, iy, 0, iy + ih); zg.addColorStop(0, '#9a8260'); zg.addColorStop(1, '#5e4a33'); g.fillStyle = zg; g.fillRect(ix, iy, iw, ih);
    // 22x28 piksel portre haritası (iç alana 2x ölçekle): geriye taranmış saç, açık şakaklar, dışa doğru kalkan keskin kaşlar,
    // açık mavi gözler, elmacık kemikleri ve çökük yanaklar, ince dudak, sivri çene; frak, beyaz gömlek, siyah papyon
    const P = {
      h: '#7d6a50', H: '#c2b192', s: '#ead6b2', S: '#c9ad84', d: '#9c8060', b: '#3e3024', e: '#6fb0d4', w: '#f4efe4', p: '#22201e',
      n: '#b8996e', m: '#93705a', k: '#1c1916', K: '#3a322b', c: '#f3ecdb', t: '#0c0b0a', T: '#2c2622'
    };
    const L = [
      '......................',
      '........hhHHHHhh......',
      '......hHHHHHHHHHHh....',
      '.....hHHHhHHHHHhHHh...',
      '.....hHsssHHHHsssHh...',
      '......SssssHHssssd....',
      '......Sssssssssssd....',
      '......Sbssssssssbd....',
      '......Ssbbbssbbbsd....',
      '......SsweSsnSewsd....',
      '......SssSssnssSsd....',
      '......Ssssssnssssd....',
      '......SsSssndssSsd....',
      '.......SsSsssssSd.....',
      '.......SsSmmmmsSd.....',
      '........SsssSssd......',
      '.........dSssSd.......',
      '.........cSddSc.......',
      '......kkccTttTcckk....',
      '.....kkkKccccccKkkk...',
      '....kkkkKKccccKKkkkk..',
      '...kkkkkKKccccKKkkkkk.',
      '..kkkkkkkKccccKkkkkkkk',
      '..kkkkkkkkKccKkkkkkkkk',
      '..kkkkkkkkkKKkkkkkkkkk',
      '..kkkkkkkkkkkkkkkkkkkk',
      '..kkkkkkkkkkkkkkkkkkkk',
      '..kkkkkkkkkkkkkkkkkkkk',
    ];
    const pw = iw / 22, ph = ih / 28;
    L.forEach((row, y) => { for (let x = 0; x < 22; x++) { const ch = row[x] || '.'; if (P[ch]) R(ix + Math.floor(x * pw), iy + Math.floor(y * ph), Math.ceil(pw), Math.ceil(ph), P[ch]); } });
    // cam parlaklığı yok, efekt yok; alt çerçevede küçük künye
    R(Math.round(W / 2 - 6), H - 5, 12, 2, '#e8c860');
    return c;
  }
  // direk tepesindeki altın alem (hilal + yıldız + küçük top), 4x5 dünya pikseli, r kat çözünürlük
  const alemOnbellek = new Map();
  function alem(r) {
    if (alemOnbellek.has(r)) return alemOnbellek.get(r);
    const c = document.createElement('canvas'); c.width = 4 * r; c.height = 5 * r; const g = c.getContext('2d'); g.scale(r, r);
    g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(2, 1.7, 1.55, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(2.6, 1.55, 1.2, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#fff1a8'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.22 : 0.55; g.lineTo(2.75 + Math.cos(a) * rr, 1.65 + Math.sin(a) * rr); } g.fill();
    g.fillStyle = '#c99417'; g.beginPath(); g.arc(2, 3.75, 0.7, 0, Math.PI * 2); g.fill(); g.fillRect(1.6, 3.2, 0.8, 1.8);
    g.fillStyle = '#ffe58a'; g.fillRect(1.75, 3.5, 0.3, 0.3);
    alemOnbellek.set(r, c); return c;
  }
  // uzak tepedeki direkli bayrak: dünya boyu sabit (uzaktan küçük), yakınlaştıkça r = ekran pikseli/dünya pikseli
  // kadar ince çizilir → ay-yıldız keskinleşir, kumaşta kıvrım gölgesi, direkte parlaklık, altın alem, halat
  function direkBayrakCiz(c, x, zemin, t, s) {
    const r = Math.max(1, Math.min(8, Math.floor(s))), W = 12, H = 8, D = 21, ust = zemin - D, fy = ust + 2, inv = 1 / r;
    // kaide
    c.fillStyle = '#7d8190'; c.fillRect(x - 1, zemin - 1, 3, 2);
    if (r >= 3) { c.fillStyle = '#a3a8b6'; c.fillRect(x - 1, zemin - 1, 3, inv); c.fillStyle = '#5d6170'; c.fillRect(x - 1, zemin + 1 - inv, 3, inv); }
    // direk (parlak sol kenar)
    c.fillStyle = '#b8bccb'; c.fillRect(x, ust + 1, 1, D - 1);
    if (r >= 2) { c.fillStyle = '#eef0f6'; c.fillRect(x, ust + 1, inv, D - 1); c.fillStyle = '#7e8394'; c.fillRect(x + 1 - inv, ust + 1, inv, D - 1); }
    // halat (sadece yakında)
    if (r >= 3) { c.fillStyle = 'rgba(235,235,225,.7)'; c.fillRect(x + 1, fy + H, inv, zemin - 3 - fy - H); c.fillRect(x + 1 - inv, zemin - 3, inv * 2, inv * 2); }
    // altın alem: uzakta 2x2 top, yakında hilal + yıldız
    if (r < 3) { c.fillStyle = '#e8b931'; c.fillRect(x, ust - 1, 1, 2); c.fillStyle = '#fff1a8'; c.fillRect(x, ust - 1, 1, 1); }
    else {
      c.drawImage(alem(r), x - 1.5, ust - 3.5, 4, 5);
    }
    // kumaş: r kat çözünürlüklü bayrak, alt-sütun alt-sütun dalga + kıvrım gölgesi
    const b = bayrak(W * r, H * r), n = W * r;
    for (let i = 0; i < n; i++) {
      const u = i / n, ph = t * 4 - u * W * 0.55, a = u * 0.85 + 0.15;
      const dy = Math.round(Math.sin(ph) * 1.3 * a * r) / r;
      const px = x + 1 + i * inv, kis = u > 0.6 ? Math.round((1 - Math.cos(ph)) * 0.25 * (u - 0.6) * r) / r : 0;   // uç kısım hafif büzülür
      c.drawImage(b, i, 0, 1, H * r, px, fy + dy + kis, inv, H - kis * 2);
      if (r >= 2) {
        const gol = Math.cos(ph) * a;
        c.fillStyle = gol > 0 ? `rgba(70,0,10,${(gol * 0.28).toFixed(3)})` : `rgba(255,220,220,${(-gol * 0.16).toFixed(3)})`;
        c.fillRect(px, fy + dy + kis, inv, H - kis * 2);
      }
    }
    if (r >= 2) { c.fillStyle = '#f4efe6'; c.fillRect(x + 1, fy, inv * Math.min(2, r) * 0.6, H); }   // kılıf (direğe takılan beyaz şerit)
    else { c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x + 1, fy + H - 1, W, 1); }
  }

  // ışık lekesi (ekleyici çizim için)
  function parlakSprite(r, g, b) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(0.35, `rgba(${r},${g},${b},.45)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c;
  }

  // kedi türleri
  const KEDILER = [
    { id: 'pamuk', g: '#f4f2ec', k: '#cfcac0', goz: '#6cc4ff', ev: { x: 200, y: 330 } },
    { id: 'kara', g: '#2a2730', k: '#18161c', goz: '#ffd23f', ev: { x: 590, y: 330 } },
    { id: 'tekir', g: '#e3923c', k: '#b96a24', desen: 'serit', d: '#97521a', goz: '#7bf04a', ev: { x: 240, y: 460 } },
    { id: 'duman', g: '#8d96a6', k: '#6a7282', goz: '#ffd23f', ev: { x: 990, y: 340 } },
    { id: 'uc_renk', g: '#f2efe6', k: '#d0c8b8', desen: 'yama', d: ['#e3923c', '#2a2622'], goz: '#7bf04a', ev: { x: 820, y: 560 } },
    { id: 'smokin', g: '#25262d', k: '#16171b', desen: 'smokin', d: '#f2f2ee', goz: '#7bf04a', iskele: true },
  ];

  class KampDunyasiV3 extends KD {
    constructor(canvas, o = {}) {
      super(canvas, o);
      this.hizCarpan = 1.8;
      this.saatZorla = o.saat ?? null;
      this.kameraAcik = o.kamera ?? true;
      // karlı hava: varsayılan açık; seçim tarayıcıda saklanır (kamp.html ve ana sayfa aynı seçimi kullanır)
      let kayit = null; try { kayit = localStorage.getItem('yo_kamp_kar'); } catch (e) {}
      this.kar = o.kar ?? (kayit !== '0');
      this.yakinlik = o.yakinlik ?? null;   // açılış yakınlığı: css pikseli / dünya pikseli (ör. 1). null → otomatik
      this.hud = o.hud ?? true;
      this._kediDinleyici = [];
      this._parlak = { sicak: parlakSprite(255, 196, 120), ates: parlakSprite(255, 140, 60), soguk: parlakSprite(120, 220, 255), beyaz: parlakSprite(255, 250, 230) };
      this.tvC = document.createElement('canvas'); this.tvC.width = 64; this.tvC.height = 36; this._tvKare = -1;
      this._girdiKur();
      if (this.kam) this.kam.ayarli = false;   // seçenekler artık belli: açılış kamerasını yeniden kur
      this._boyut(true);
    }

    // ================================================================ boyut ve kamera
    _boyut(zorla = false) {
      const dpr = Math.min(devicePixelRatio || 1, this.dprMax || 2);
      const w = Math.max(1, Math.round(this.c.clientWidth * dpr)), h = Math.max(1, Math.round(this.c.clientHeight * dpr));
      if (!this.kam) this.kam = { x: 0, y: 0, z: 0, bolge: 'kamp', ayarli: false, gecis: 0 };
      const degisti = w !== this.c.width || h !== this.c.height;
      if (degisti) { this.c.width = w; this.c.height = h; }
      this.dpr = dpr;
      if (!this.arka || zorla === true) {
        this.W = TW; this.H = DH; this.Z = 0; this.oy = 0; this.genis = true;
        this._yerlesim();
        if (this.ef) this._arkaPlan();
      }
      if (degisti || !this.kam.ayarli) this._kameraVarsayilan(!this.kam.ayarli);
      this._kameraSinirla();
    }
    _zMin() { const b = this._bolgeSinir(); return Math.max(this.c.width / (b[1] - b[0]), this.c.height / DH); }
    _zMax() { return Math.max(this._zMin() * 1.2, 5 * (this.dpr || 1)); }
    _bolgeSinir() { return this.kam.bolge === 'iskele' ? [IX, TW] : [0, DW]; }
    // dar/dikey ekran (telefon): olabildiğince geniş aç
    _dar() { return this.c.clientWidth < 640 || this.c.height > this.c.width * 1.05; }
    // açılışta bakılacak yer: iskelede balık tutanların ortası, kampta ateşin başı (samimi, yakın açılış)
    _odak(bolge) {
      if (bolge === 'iskele') {
        let sx = 0, sy = 0, n = 0; for (const k of this.kisiler.values()) if (k.x > IX) { sx += k.x; sy += k.serit; n++; }
        return n ? { x: sx / n, y: sy / n } : { x: IX + IW / 2, y: 450 };
      }
      return { x: ATES.x, y: ATES.y - 4 };
    }
    _kameraVarsayilan(ilk) {
      const k = this.kam, zmin = this._zMin();
      // açılış: ateş başında yakın (yaklaşık 2×), karakterlerin yüzü ve kıyafeti seçilsin; tekerlek / iki parmakla uzaklaşınca harita yine tümüyle görünür
      const z = sinir((this.yakinlik != null ? this.yakinlik : 2) * (this.dpr || 1), zmin, this._zMax());
      if (ilk || !k.z) { k.z = z; const m = this._odak(k.bolge); k.x = m.x - this.c.width / z / 2; k.y = m.y - this.c.height / z / 2; k.ayarli = true; }
      else k.z = sinir(k.z, zmin, this._zMax());
    }
    _kameraSinirla() {
      const k = this.kam, b = this._bolgeSinir();
      k.z = sinir(k.z, this._zMin(), this._zMax());
      const vw = this.c.width / k.z, vh = this.c.height / k.z;
      k.x = vw >= b[1] - b[0] ? b[0] + (b[1] - b[0] - vw) / 2 : sinir(k.x, b[0], b[1] - vw);
      k.y = vh >= DH ? (DH - vh) / 2 : sinir(k.y, 0, DH - vh);
    }
    kameraOdakla(x, y) { const k = this.kam; k.x = x - this.c.width / k.z / 2; k.y = y - this.c.height / k.z / 2; this._kameraSinirla(); }
    /** Görünüm: 'kamp' | 'iskele' (yumuşak geçiş) */
    gorunum(b) {
      if (b !== 'kamp' && b !== 'iskele') return this.kam.bolge;
      if (b === this.kam.bolge) return b;
      this.kam.gecis = performance.now(); this.kam.bolge = b;
      this.kam.z = this._dar() ? this._zMin() : Math.max(this._zMin(), this.kam.z);
      const m = b === 'iskele' ? this._odak('iskele') : { x: ISK.x, y: 560 };
      this.kameraOdakla(m.x, m.y);
      return b;
    }
    _yakinlas(oran, sx, sy) {   // sx, sy: ekran pikseli (sabit kalan nokta)
      const k = this.kam, wx = k.x + sx / k.z, wy = k.y + sy / k.z;
      k.z = sinir(k.z * oran, this._zMin(), this._zMax());
      k.x = wx - sx / k.z; k.y = wy - sy / k.z; this._kameraSinirla();
    }

    _girdiKur() {
      const c = this.c; c.style.touchAction = this.kameraAcik ? 'none' : 'pan-y'; c.style.cursor = this.kameraAcik ? 'grab' : 'default';
      const parmak = new Map(); let surukle = null, sikistir = null;
      const nokta = e => { const r = c.getBoundingClientRect(), d = this.dpr || 1; return { x: (e.clientX - r.left) * d, y: (e.clientY - r.top) * d }; };
      c.addEventListener('wheel', e => {
        if (!this.kameraAcik) return; e.preventDefault(); this.kamTakip = 'elle';
        const p = nokta(e); this._yakinlas(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015)), p.x, p.y);
      }, { passive: false });
      c.addEventListener('pointerdown', e => {
        const p = nokta(e); parmak.set(e.pointerId, p);
        try { c.setPointerCapture(e.pointerId); } catch (x) {}
        if (parmak.size === 1) surukle = { x: p.x, y: p.y, kx: this.kam.x, ky: this.kam.y, t: performance.now(), hareket: 0 };
        if (parmak.size === 2) { const [a, b] = [...parmak.values()]; sikistir = { d: Math.hypot(a.x - b.x, a.y - b.y), z: this.kam.z }; surukle = null; }
        if (this.kameraAcik) c.style.cursor = 'grabbing';
      });
      c.addEventListener('pointermove', e => {
        if (!parmak.has(e.pointerId)) return;
        const p = nokta(e); parmak.set(e.pointerId, p);
        if (!this.kameraAcik) return;
        if (sikistir && parmak.size >= 2) {
          const [a, b] = [...parmak.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
          this.kamTakip = 'elle'; const hedef = sikistir.z * d / Math.max(10, sikistir.d); this._yakinlas(hedef / this.kam.z, (a.x + b.x) / 2, (a.y + b.y) / 2);
        } else if (surukle) {
          surukle.hareket = Math.max(surukle.hareket, Math.hypot(p.x - surukle.x, p.y - surukle.y)); if (surukle.hareket >= 6 * (this.dpr || 1)) this.kamTakip = 'elle';
          this.kam.x = surukle.kx - (p.x - surukle.x) / this.kam.z; this.kam.y = surukle.ky - (p.y - surukle.y) / this.kam.z; this._kameraSinirla();
        }
      });
      const birak = e => {
        const p = parmak.get(e.pointerId); parmak.delete(e.pointerId);
        if (surukle && p && surukle.hareket < 6 * (this.dpr || 1) && performance.now() - surukle.t < 500) this._tikla(p.x, p.y);
        if (parmak.size < 2) sikistir = null;
        if (parmak.size === 0) { surukle = null; if (this.kameraAcik) c.style.cursor = 'grab'; }
        else if (parmak.size === 1) { const q = [...parmak.values()][0]; surukle = { x: q.x, y: q.y, kx: this.kam.x, ky: this.kam.y, t: 0, hareket: 99 }; }
      };
      c.addEventListener('pointerup', birak); c.addEventListener('pointercancel', birak);
      c.addEventListener('dblclick', e => { if (!this.kameraAcik) return; this.kamTakip = 'elle'; const p = nokta(e); this._yakinlas(1.6, p.x, p.y); });
    }
    _tikla(x, y) {
      for (const b of this._dugmeler || []) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.f(); return; }
      // iskelenin kendisine tıklayınca iskele ekranı; iskele ekranında giriş tabelası / alt yol başı → kamp
      const k = this.kam, wx = k.x + x / k.z, wy = k.y + y / k.z;
      if (k.bolge === 'kamp' && Math.abs(wx - ISK.x) < 18 && wy > ISK.y0 - 26 && wy < DH) { if (this.kameraAcik) this.kamTakip = 'elle'; this.gorunum('iskele'); }
      else if (k.bolge === 'iskele' && Math.abs(wx - GIRIS.x) < 22 && wy > ALT - 34) { if (this.kameraAcik) this.kamTakip = 'elle'; this.gorunum('kamp'); }
    }
    // ================================================================ kamera takibi
    // giriş yapanın karakteri varsa onu yumuşakça izler (iskeleye giderse kamera da geçer);
    // yoksa ateş başından açılıp kalabalık olan yere yavaşça kayar. Sürükleme/zoom → durur, "Karakterime dön" ile sürer.
    _benBul() { for (const k of this.kisiler.values()) if (k.ben && k.durum !== 'cikis') return k; return null; }
    _kalabalik(now) {
      const yer = [{ ad: 'ates', x: ATES.x, y: ATES.y - 4, r: 110 }, { ad: 'cay', x: 990, y: 196, r: 125 }, { ad: 'kafe', x: 185, y: 192, r: 125 }, { ad: 'pub', x: 600, y: 194, r: 135 },
        { ad: 'meydan', x: MEYDAN.x, y: MEYDAN.y + 10, r: 125 }, { ad: 'sinema', x: 1024, y: 420, r: 110 }, { ad: 'sahil', x: 640, y: 612, r: 280 }, { ad: 'iskele' }];
      const say = p => { let n = 0, sx = 0, sy = 0; for (const k of this.kisiler.values()) { const ic = p.ad === 'iskele' ? k.x > IX : k.x < IX && Math.hypot(k.x - p.x, k.serit - p.y) < p.r; if (ic) { n++; sx += k.x; sy += k.serit; } }
        return p.ad === 'iskele' ? { n, x: n ? sx / n : IX + IW / 2, y: n ? sy / n - 10 : 450 } : { n, x: p.x, y: p.y }; };
      const simdi = this._kal || { ad: 'ates', x: ATES.x, y: ATES.y - 4 };
      const sn = say(yer.find(p => p.ad === simdi.ad)).n;
      let en = null; for (const p of yer) { const r = say(p); if (!en || r.n > en.n) en = { ad: p.ad, ...r }; }
      if (en && en.ad !== simdi.ad && en.n >= sn + 2) return { ...en, t: now };
      const r = say(yer.find(p => p.ad === simdi.ad)); return { ad: simdi.ad, x: r.x, y: r.y, n: r.n, t: now };
    }
    _kameraTakip(now) {
      const k = this.kam, dt = this._takipSon ? Math.min(100, Math.max(0, now - this._takipSon)) : 16; this._takipSon = now;
      if (this.kamTakip === 'elle' || this.kamTakip === 'sabit' || !k.z) return;
      const du = this._duello && this._duello.cx != null;   // düello: kamera kısa süre meydana kayar (ana sayfadaki küçük kampta da)
      if (!this.kameraAcik && !du && !this._duelKam) return;
      const ben = du ? null : this._benBul();
      let hx, hy, tau;
      if (du) { hx = this._duello.cx; hy = this._duello.cy - 14; tau = 900; this._duelKam = true; }
      else if (!this.kameraAcik) {   // ana sayfa: düello bitti, ateşe geri dön
        const o = this._odak(); hx = o.x; hy = o.y; tau = 1200;
        if (Math.hypot(k.x + this.c.width / k.z / 2 - hx, k.y + this.c.height / k.z / 2 - hy) < 3) { this._duelKam = false; return; }
      }
      else if (ben) { hx = ben.x; hy = ben.serit - 12; tau = 450; this.kamTakip = 'ben'; }
      else {
        this.kamTakip = 'kalabalik';
        if (!this._kal) this._kal = { ad: 'ates', x: ATES.x, y: ATES.y - 4, t: now - 2000 };
        if (now - this._kal.t > 8000) this._kal = this._kalabalik(now);
        hx = this._kal.x; hy = this._kal.y; tau = 3500;
      }
      const b = hx > IX - 20 ? 'iskele' : 'kamp';
      if (b !== k.bolge) { k.gecis = now; k.bolge = b; k.z = sinir(k.z, this._zMin(), this._zMax()); this.kameraOdakla(hx, hy); return; }
      const vw = this.c.width / k.z, vh = this.c.height / k.z, a = 1 - Math.exp(-dt / tau);
      k.x += (hx - vw / 2 - k.x) * a; k.y += (hy - vh / 2 - k.y) * a;
    }

    // ================================================================ yerleşim
    _yerlesim() {
      this.bolge = { yolY: (PROM0 + PROM1) / 2, atesX: ATES.x, atesY: ATES.y, kumY0: KUM0, denizY: DENIZ, gok: GOK, cephe: CEPHE, masaY: 190 };
      this.atesX = ATES.x;
      this.olayCx = MEYDAN.x; this.olaySerit = 470;
      this.ekranX = EKR.x; this.ekranY = EKR.y;
      this.iskele = null; this.magara = null;
      this.koltuklar = []; this.nesneler = []; this.masalar = []; this.isiklar = []; this.pencereler = [];
      const koltuk = (tur, x, y, yon, yuk, ek = {}) => { this.koltuklar.push({ tur, x: Math.round(x), serit: Math.round(y), yon, yuk, dolu: null, bolge: 'kamp', ...ek }); return this.koltuklar.length - 1; };
      const nesne = (o) => this.nesneler.push(o);

      // ---- dükkânlar
      this.dukkanlar = [
        { tur: 'kafe', x0: 70, x1: 300, ust: 88, ad: 'KAFE' },
        { tur: 'pub', x0: 465, x1: 715, ust: 80, ad: 'PUB' },
        { tur: 'cay', x0: 880, x1: 1100, ust: 100, ad: 'ÇAYCI' },
      ];
      const masaKur = (dukkan, tx, ty, ara, yuk, masaTip, oturakTip) => {
        const a = koltuk('kafe', tx - ara, ty, 1, yuk, { dukkan, mx: tx }), b = koltuk('kafe', tx + ara, ty, -1, yuk, { dukkan, mx: tx });
        this.masalar.push({ dukkan, x: tx, y: ty, koltuklar: [a, b] });
        nesne({ tip: masaTip, x: tx, y: ty, serit: ty + 0.2 });
        nesne({ tip: oturakTip, x: tx - ara, y: ty, yon: 1, serit: ty - 0.3 }); nesne({ tip: oturakTip, x: tx + ara, y: ty, yon: -1, serit: ty - 0.3 });
      };
      for (const tx of [112, 186, 260]) masaKur('kafe', tx, 192, 11, 3, 'masa_kafe', 'sandalye');
      for (const tx of [505, 590, 675]) masaKur('pub', tx, 194, 11, 3, 'masa_fici', 'tabure_pub');
      for (const tx of [905, 955, 1005, 1055]) masaKur('cay', tx, 194, 9, 2, 'masa_cay', 'tabure');
      nesne({ tip: 'fici', x: 728, y: 196, serit: 196 }); nesne({ tip: 'fici', x: 740, y: 202, serit: 202 });
      for (const d of this.dukkanlar) { nesne({ tip: 'saksi', x: d.x0 - 4, y: PROM0 - 6, serit: PROM0 - 6 }); nesne({ tip: 'saksi', x: d.x1 + (d.tur === 'pub' ? 26 : 4), y: PROM0 - 6, serit: PROM0 - 6 }); }
      nesne({ tip: 'semaver', x: 1080, y: 200, serit: 200 });

      // ---- tahta yol lambaları
      for (let x = 40; x < DW; x += 150) { nesne({ tip: 'lamba', x, y: PROM0 - 1, serit: PROM0 - 1 }); this.isiklar.push({ x, y: PROM0 - 38, r: 34, tur: 'sicak', lamba: true }); }
      for (const [x, y] of [[480, 300], [750, 300], [480, 520], [750, 520]]) { nesne({ tip: 'lamba', x, y, serit: y }); this.isiklar.push({ x, y: y - 37, r: 30, tur: 'sicak', lamba: true }); }

      // ---- kamp
      nesne({ tip: 'ates', x: ATES.x, y: ATES.y, serit: ATES.y });
      this.isiklar.push({ x: ATES.x, y: ATES.y - 8, r: 110, tur: 'ates', ates: true });
      const atesYer = [[-46, -2], [46, -2], [-36, 13], [36, 13], [-24, -15], [24, -15], [-14, 22], [14, 22]];
      for (const [dx, dy] of atesYer) { const x = ATES.x + dx, y = ATES.y + dy; koltuk('ates', x, y, dx < 0 ? 1 : -1, 2); nesne({ tip: 'kutuk', x, y, serit: y - 0.3 }); }
      koltuk('gitar', ATES.x - 62, ATES.y - 22, 1, 2); nesne({ tip: 'kutuk', x: ATES.x - 62, y: ATES.y - 22, serit: ATES.y - 22.3 });
      // gitar çalınca toplananlar: ayakta halka
      for (const [dx, dy] of [[-78, 2], [78, 2], [-68, 24], [68, 24], [-46, 38], [46, 38], [-16, 44], [16, 44], [-72, -22], [72, -22]]) koltuk('dinle', ATES.x + dx, ATES.y + dy, dx < 0 ? 1 : -1, 0, { ayakta: true });
      nesne({ tip: 'cadir', x: 120, y: 356, serit: 356, renk: ['#c4561a', '#e8833a', '#8a3a12'] });
      nesne({ tip: 'cadir', x: 326, y: 352, serit: 352, renk: ['#1f9e93', '#36e5d3', '#14635c'] });
      nesne({ tip: 'direk', x: 372, y: 360, serit: 360 });
      this.isiklar.push({ x: 372, y: 320, r: 26, tur: 'sicak' });

      // ---- meydan
      nesne({ tip: 'cesme', x: MEYDAN.x, y: MEYDAN.y + 14, serit: MEYDAN.y + 14 });
      for (const [dx, dy] of [[-62, -34], [62, -34], [-62, 62], [62, 62]]) nesne({ tip: 'saksi_buyuk', x: MEYDAN.x + dx, y: MEYDAN.y + dy, serit: MEYDAN.y + dy });
      for (const [x0, y] of [[MEYDAN.x - 112, MEYDAN.y + 6], [MEYDAN.x + 72, MEYDAN.y + 6]]) nesne({ tip: 'bank', x0, x1: x0 + 40, y, serit: y - 0.5 });
      this.guvercinler = [0, 1, 2, 3, 4, 5].map(i => ({ i, ax: MEYDAN.x + [-40, -26, 30, 44, -12, 18][i], ay: MEYDAN.y + [30, 44, 34, 46, 54, 52][i], x: 0, y: 0, ucus: 0 }));

      // ---- sinema: 4 sıra bank + çimen
      [376, 394, 412, 430].forEach((y, ri) => {
        const xs = [];
        for (let j = 0; j < 7; j++) { const x = 1024 + (j - 3) * 18; xs.push(x); koltuk('izle', x, y, j < 3 ? 1 : j > 3 ? -1 : (ri % 2 ? 1 : -1), 4); }
        nesne({ tip: 'bank', x0: Math.min(...xs) - 9, x1: Math.max(...xs) + 9, y, serit: y - 0.5 });
      });
      [454, 472].forEach((y, ri) => { for (let j = 0; j < 7; j++) { const x = 1024 + (j - 3) * 17 + (ri ? 8 : 0); koltuk('izle', x, y, j < 3 ? 1 : -1, 0, { cim: true }); } });
      this.isiklar.push({ x: EKR.x + EKR.w / 2, y: EKR.y + EKR.h / 2, r: 120, tur: 'soguk', ekran: true });

      // ---- sahil
      const havluX = []; for (let i = 0; i < 14; i++) { const x = 250 + i * 68; if (x > 596 && x < 690) continue; havluX.push(x); }
      havluX.forEach((x, i) => {
        const y = i % 2 ? 618 : 600;
        koltuk('sahil', x, y, i % 3 ? 1 : -1, 0, { minder: true, havlu: ['#ff4a7d', '#36e5d3', '#ffc83d', '#7b5cff'][i % 4] });
        if (i % 2 === 0) nesne({ tip: 'semsiye', x: x + 10, y: y + 1, serit: y - 1, renk: ['#d8384c', '#1f9e93', '#ffb02e'][(i / 2) % 3] });
      });
      // dertli kayalığı: denize bakıp sigara
      [[52, 664], [80, 671], [108, 665], [136, 672], [164, 666], [192, 672]].forEach(([x, y], i) => koltuk('dertli', x, y, 1, 1));
      // kamp iskelesi (sahne geçişi)
      this.iskeleK = ISK;
      this.isiklar.push({ x: ISK.x + 10, y: ISK.y1 - 14, r: 30, tur: 'sicak', lamba: true });

      // ---- ağaçlar ve çalılar (kenarlar ferah)
      const agac = (x, y, tur) => nesne({ tip: 'agac', x, y, serit: y, tur });
      [[18, 276, 0], [36, 330, 1], [14, 420, 0], [30, 500, 1], [420, 268, 1], [442, 470, 0], [790, 268, 0], [812, 520, 1], [1186, 450, 0], [1176, 530, 1], [380, 540, 0], [860, 300, 1], [16, 560, 1], [1188, 566, 0]].forEach(([x, y, t]) => agac(x, y, t));
      [[350, 290], [455, 380], [780, 400], [840, 540], [70, 520], [540, 548], [130, 262], [700, 262], [1104, 420]].forEach(([x, y]) => nesne({ tip: 'cali', x, y, serit: y }));
      [[96, 300], [404, 316], [760, 470], [900, 520], [160, 548], [1140, 498], [70, 410], [520, 560]].forEach(([x, y], i) => nesne({ tip: 'kaya', x, y, serit: y, b: 4 + (i % 3) * 2 }));
      [[500, 262, 0], [730, 262, 1], [470, 556, 2], [760, 556, 0]].forEach(([x, y, t]) => nesne({ tip: 'tarh', x, y, serit: y, t }));
      nesne({ tip: 'odun', x: 300, y: 446, serit: 446 }); nesne({ tip: 'tabela', x: 584, y: 250, serit: 250 }); nesne({ tip: 'cop', x: 770, y: 430, serit: 430 });
      nesne({ tip: 'bisiklet', x: 330, y: 206, serit: 206 }); nesne({ tip: 'sandal', x: 700, y: 640, serit: 640 }); nesne({ tip: 'sandal', x: 1100, y: 646, serit: 646, renk: '#1f9e93' });
      nesne({ tip: 'piknik', x: 870, y: 300, serit: 300 });
      nesne({ tip: 'yilbasi', x: 910, y: 356, serit: 356 });   // sinema perdesinin solunda ışıklı yılbaşı ağacı
      nesne({ tip: 'kopek_kulube', x: KOPEK.x + 6, y: KOPEK.y - 12, serit: KOPEK.y - 12 });

      // ---- iskele sahnesi
      for (const kol of KOLLAR) {
        for (const y of [330, 400, 470, 540, 610, 676]) {
          koltuk('balik', kol.x - 7, y, -1, 0, { suY: y + 2, bolge: 'iskele' }); if (y < 676) koltuk('balik', kol.x + 7, y + 35, 1, 0, { suY: y + 37, bolge: 'iskele' });
          if (y % 140 === 50) this.isiklar.push({ x: kol.x + 11, y: y - 18, r: 26, tur: 'sicak', lamba: true });
        }
        koltuk('balik', kol.x + 7, 296, 1, 0, { suY: 298, bolge: 'iskele' });
        koltuk('balik', kol.x - 64, kol.ty + 2, -1, 0, { suY: kol.ty + 4, bolge: 'iskele' }); koltuk('balik', kol.x + 64, kol.ty + 2, 1, 0, { suY: kol.ty + 4, bolge: 'iskele' });
        this.isiklar.push({ x: kol.x - 70, y: kol.ty - 16, r: 28, tur: 'sicak', lamba: true }, { x: kol.x + 70, y: kol.ty - 16, r: 28, tur: 'sicak', lamba: true });
      }
      this.isiklar.push({ x: IX + 690, y: 126, r: 40, tur: 'beyaz', fener: true });
      nesne({ tip: 'kulube', x: IX + 96, y: ALT - 4, serit: ALT - 4 }); this.isiklar.push({ x: IX + 118, y: ALT - 40, r: 30, tur: 'sicak', lamba: true });
      nesne({ tip: 'balikci', x: IX + 150, y: ALT - 7, serit: ALT - 7 });   // sabit balıkçı dayı (sarı yağmurluk, bere, olta)
      nesne({ tip: 'kasa', x: IX + 170, y: ALT + 6, serit: ALT + 6 }); nesne({ tip: 'kasa', x: IX + 178, y: ALT + 10, serit: ALT + 10 }); nesne({ tip: 'fici', x: IX + 620, y: ALT + 4, serit: ALT + 4 });
      nesne({ tip: 'ag', x: IX + 470, y: ALT + 8, serit: ALT + 8 }); nesne({ tip: 'ag', x: IX + 260, y: ALT + 9, serit: ALT + 9 });

      this.nesneler.sort((a, b) => a.serit - b.serit);
      this._statikNesne = this.nesneler.slice();
      const eski = this.molaSlot || [];
      this.molaSlot = [{ x: 24, serit: 262 }, { x: 40, serit: 262 }, { x: 24, serit: 280 }, { x: 40, serit: 280 }].map((m, i) => ({ ...m, dolu: (eski[i] || {}).dolu || null }));
      // gökyüzü süsleri
      const R = tohumUret('gok');
      this.yildizlar = []; for (let i = 0; i < 170; i++) this.yildizlar.push({ x: R() * TW, y: R() * (GOK - 14), p: R() * 6, b: R() < 0.12 });
      this.bulutlar = []; for (let i = 0; i < 7; i++) this.bulutlar.push({ x: R() * TW, y: 8 + R() * 30, w: 30 + R() * 40, h: 0, hiz: 2 + R() * 3, s: R() });
    }

    _rastgeleNokta(R = Math.random) {
      const r = R(); let x, y;
      if (r < 0.28) { x = 30 + R() * 1140; y = PROM0 + 4 + R() * (PROM1 - PROM0 - 8); }            // tahta yol
      else if (r < 0.52) { x = 490 + R() * 250; y = 300 + R() * 210; }                             // meydan
      else if (r < 0.64) { x = 70 + R() * 320; y = 462 + R() * 80; }                               // kamp önü
      else if (r < 0.88) { x = 250 + R() * 920; y = 586 + R() * 52; if (x > 612 && x < 668) x += 70; }   // sahil
      else { x = 780 + R() * 380; y = 488 + R() * 60; }                                             // sinema arkası çimen
      if (Math.hypot(x - MEYDAN.x, (y - MEYDAN.y - 10) * 1.6) < 40) x += x < MEYDAN.x ? -44 : 44;   // çeşmenin içine girmesin
      return { x: Math.round(sinir(x, 12, DW - 12)), y: Math.round(y) };
    }

    // ================================================================ plan (ortak saat)
    // ---- gerçek zamanlı oda (?gz=1): koltuk numaraları sunucudan (kamp_oda.js) — herkes aynı yeri görür, kimse kaymaz
    gzKap() { const k = {}; for (const t of ['ates', 'kafe', 'sahil', 'gitar', 'izle']) k[t] = this.koltuklar.filter(s => s.tur === t).length; return k; }
    gzPlan(plan) { this._gzPlan = plan && typeof plan === 'object' ? plan : null; if (this._gzPlan && !this._gzK) this._gzK = this.gzKap(); }
    _plan(k, T) {
      if (k._komut && T < k._komut.bit) return { tur: k._komut.plan, dukkan: k._komut.dukkan, bas: k._komut.bas, tercih: tohum(k.id + ':km'), dilim: 0 };
      if (k.is === 'balik' || k.is === 'dertli') return { tur: k.is, bas: -Infinity, tercih: tohum(k.id + ':is'), dilim: 0 };
      const faz = hashSayi(k.id + ':faz') % ETKINLIK_MS;
      const dilim = Math.floor((T + faz) / ETKINLIK_MS), bas = dilim * ETKINLIK_MS - faz;
      const gz = this._gzPlan && this._gzPlan[k.id];
      if (gz && gz[1] >= 0 && this._gzK && this._gzK[gz[0]]) return { tur: gz[0], bas, tercih: (gz[1] + 0.5) / this._gzK[gz[0]], dilim, gz: true };   // sunucunun verdiği koltuk
      const r = tohum(k.id + ':e:' + dilim);
      let tur;
      if (this.ekranDurum.canli && tohum(k.id + ':s:' + dilim) < 0.42) tur = 'izle';
      else tur = r < 0.22 ? 'kafe' : r < 0.34 ? 'sahil' : r < 0.62 ? 'ates' : r < 0.67 ? 'gitar' : 'yuru';   // ateş başı kampın kalbi (samimiyet)
      return { tur, bas, tercih: tohum(k.id + ':k:' + dilim), dilim };
    }

    _senkronYonet(now, az) {
      const T = this.ortakZaman();
      const ozel = ['olay', 'ucus', 'cikis', 'mola', 'mola_git', 'giris', 'sevin', 'otur', 'uyu', 'dans'];
      const liste = [...this.kisiler.values()].filter(k => !ozel.includes(k.durum));
      const planli = new Set(liste.map(k => k.id));
      const dolu = new Set();
      this.koltuklar.forEach((s, i) => { if (s.dolu && !planli.has(s.dolu)) dolu.add(i); });
      const P = new Map(liste.map(k => [k.id, this._plan(k, T)]));
      const sirali = liste.slice().sort((a, b) => (P.get(a.id).bas - P.get(b.id).bas) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
      // sohbet çiftleri: selam · muhabbet · birlikte kahve
      const S = Math.floor(T / SOSYAL_MS), ts = T - S * SOSYAL_MS;
      const aday = sirali.filter(k => { const p = P.get(k.id); return !k.is && (p.tur === 'yuru' || p.tur === 'sahil' || p.tur === 'ates') && tohum(k.id + ':so:' + S) < 0.6; })
        .sort((a, b) => tohum(a.id + ':so:' + S) - tohum(b.id + ':so:' + S));
      const ciftler = [];
      for (let i = 0; i + 1 < aday.length; i += 2) {
        const a = aday[i], b = aday[i + 1], anahtar = a.id + '|' + b.id + ':' + S, r = tohum(anahtar);
        const tip = r < 0.34 ? 'selam' : r < 0.67 ? 'muhabbet' : 'kahve';
        const sure = tip === 'selam' ? 15000 : tip === 'muhabbet' ? 40000 : 24000;
        const c = { a, b, tip, m: this._rastgeleNokta(tohumUret(anahtar)), anahtar, ts, sure, faz: ts < sure ? 'bulus' : tip === 'kahve' ? 'kahve' : 'ayril' };
        if (c.faz === 'kahve') {
          const ms = this.masalar.filter(m => m.dukkan !== 'pub'), i0 = Math.floor(tohum(anahtar + ':m') * ms.length);
          for (let j = 0; j < ms.length; j++) { const m = ms[(i0 + j) % ms.length]; if (!dolu.has(m.koltuklar[0]) && !dolu.has(m.koltuklar[1])) { c.masa = m; dolu.add(m.koltuklar[0]); dolu.add(m.koltuklar[1]); break; } }
          if (!c.masa) c.faz = 'ayril';
        }
        if (c.faz === 'ayril') continue;
        ciftler.push(c); P.get(a.id).tur = 'cift'; P.get(a.id).cift = c; P.get(b.id).tur = 'cift'; P.get(b.id).cift = c;
      }
      this._ciftler = ciftler;
      // gitar: tek kişi çalar, çalan varsa bazıları başına toplanır
      let gitarci = null;
      for (const k of sirali) { const p = P.get(k.id); if (p.tur === 'gitar') { if (!gitarci) gitarci = k; else p.tur = 'ates'; } }
      if (gitarci) for (const k of sirali) { const p = P.get(k.id); if ((p.tur === 'yuru' || p.tur === 'sahil') && tohum(k.id + ':gd:' + p.dilim) < 0.5) p.tur = 'dinle'; }
      for (const k of sirali) {
        const p = P.get(k.id), anlik = az || k._yeni;
        let hedef = null, nokta = null;
        k._cift = null;
        if (p.tur === 'cift') {
          const c = p.cift, ben = c.a === k;
          k._cift = c;
          if (c.faz === 'kahve') hedef = c.masa.koltuklar[ben ? 0 : 1];
          else nokta = { x: c.m.x + (ben ? -7 : 7), y: c.m.y, yon: ben ? 1 : -1 };
        } else if (p.tur !== 'yuru') {
          const turler = p.tur === 'dinle' ? ['ates', 'dinle'] : [p.tur];
          for (const tur of turler) {
            const adaylar = []; this.koltuklar.forEach((s, i) => { if (s.tur === tur && (!p.dukkan || s.dukkan === p.dukkan)) adaylar.push(i); });
            const i0 = Math.floor(p.tercih * adaylar.length);
            for (let j = 0; j < adaylar.length; j++) { const idx = adaylar[(i0 + j) % adaylar.length]; if (!dolu.has(idx)) { hedef = idx; break; } }
            if (hedef == null && (tur === 'balik' || tur === 'dertli') && adaylar.length) hedef = adaylar[i0 % adaylar.length];   // paylaşımlı yer
            if (hedef != null) break;
          }
        }
        if (hedef != null) dolu.add(hedef);
        if (hedef == null && !nokta) nokta = this._yuruNokta(k, T);
        this._git(k, hedef, nokta, anlik, now);
        k._yeni = false;
      }
      this.izleKontrol = now + 300;   // ara noktalarda beklemesin
    }

    _git(k, hedef, nokta, anlik, now) {
      const s = hedef != null ? this.koltuklar[hedef] : null;
      const hb = s ? s.bolge : 'kamp', hx = s ? s.x : nokta.x, hy = s ? s.serit : nokta.y;
      if (s && k.koltuk === hedef && k.durum === 'izle') { k.izleBit = Infinity; return; }
      if (s) {
        if (k.koltuk != null && k.koltuk !== hedef && this.koltuklar[k.koltuk] && this.koltuklar[k.koltuk].dolu === k.id) this.koltuklar[k.koltuk].dolu = null;
        s.dolu = k.id; k.koltuk = hedef;
      } else if (k.koltuk != null) {
        if (this.koltuklar[k.koltuk] && this.koltuklar[k.koltuk].dolu === k.id) this.koltuklar[k.koltuk].dolu = null;
        k.koltuk = null; if (k.durum === 'izle' || k.durum === 'koltuga_git') k.durum = 'bekle';
      }
      if (anlik) {
        k.x = hx; k.serit = hy; k.hedefSerit = null;
        if (s) { k.yon = s.yon; k.durum = 'izle'; k.izleBit = Infinity; } else { k.durum = 'bekle'; k.bekleBit = now + 1500; if (nokta.yon) k.yon = nokta.yon; }
        k._sonNokta = { x: hx, y: hy }; return;
      }
      const wp = this._rotaAdim(k, hx, hy, hb);
      k._sonNokta = wp;
      if (wp.isinla) { k.x = wp.x; k.serit = wp.y; k.hedefSerit = null; k.durum = 'bekle'; k.bekleBit = now + 200; return; }
      if (wp.son) {
        if (s) { if (k.durum !== 'koltuga_git' || k.hedef !== hx) { k.hedef = hx; k.durum = 'koltuga_git'; k.sonra = 'izle'; k.hedefSerit = null; } }
        else if (Math.hypot(k.x - hx, k.serit - hy) > 1.5) { if (k.durum !== 'gez' || k.hedef !== hx || k.hedefSerit !== hy) { k.durum = 'gez'; k.hedef = hx; k.hedefSerit = hy; } }
        else { if (k.durum === 'gez') k.durum = 'bekle'; k.bekleBit = Math.max(k.bekleBit || 0, now + 1500); if (nokta && nokta.yon) k.yon = nokta.yon; }
      } else if (k.durum !== 'gez' || k.hedef !== wp.x || k.hedefSerit !== wp.y) { k.durum = 'gez'; k.hedef = wp.x; k.hedefSerit = wp.y; }
    }

    // yol bulma: denizin üstünden yürümesin, iskele sahnesine iskelenin ucundan geçilsin
    _rotaAdim(k, hx, hy, hb) {
      const yakin = (x, y, r = 2.5) => Math.hypot(k.x - x, k.serit - y) <= r;
      if (k.x < IX - 40) {
        const iskelede = Math.abs(k.x - ISK.x) <= 10 && k.serit > ISK.y0 + 3;
        const hedefIskelede = hb === 'kamp' && Math.abs(hx - ISK.x) <= 10 && hy > ISK.y0 + 3;
        if (hb === 'iskele') {
          if (yakin(ISK.x, ISK.y1)) return { isinla: true, x: GIRIS.x, y: GIRIS.y };
          if (!iskelede && !yakin(ISK.x, ISK.y0, 3)) return { x: ISK.x, y: ISK.y0 };
          return { x: ISK.x, y: ISK.y1 };
        }
        if (iskelede && !hedefIskelede) return { x: ISK.x, y: ISK.y0 };
        if (!iskelede && hedefIskelede && !yakin(ISK.x, ISK.y0, 3)) return { x: ISK.x, y: ISK.y0 };
        return { x: hx, y: hy, son: true };
      }
      // iskele sahnesi
      const kolum = KOLLAR.find(o => Math.abs(k.x - o.x) <= 80 && k.serit < ALT - 5 && (Math.abs(k.x - o.x) <= 12 || k.serit < o.ty + 14));
      if (hb === 'kamp') {
        if (yakin(GIRIS.x, GIRIS.y)) return { isinla: true, x: ISK.x, y: ISK.y1 };
        if (kolum) return this._kolYol(k, kolum, kolum.x, ALT);
        return { x: GIRIS.x, y: GIRIS.y };
      }
      const hkol = KOLLAR.find(o => Math.abs(hx - o.x) <= 80 && hy < ALT - 5);
      if (kolum && kolum !== hkol) return this._kolYol(k, kolum, kolum.x, ALT);
      if (!kolum && hkol) return yakin(hkol.x, ALT, 3) ? { x: hkol.x, y: ALT - 8 } : { x: hkol.x, y: ALT };
      if (kolum) return this._kolYol(k, kolum, hx, hy, true);
      return { x: hx, y: hy, son: true };
    }
    // kolun üstünde: önce orta çizgiye, sonra satıra, en son yana
    _kolYol(k, o, hx, hy, son = false) {
      const ust = hy < o.ty + 14;   // T'nin üst kolu
      if (Math.abs(k.serit - hy) > 1.5 && Math.abs(k.x - o.x) > 1.5) return { x: o.x, y: k.serit };
      if (Math.abs(k.serit - hy) > 1.5) return { x: o.x, y: ust ? o.ty + 2 : hy };
      return { x: hx, y: hy, son };
    }

    _gezHedef(k) { const n = k._sonNokta; if (n) { k.hedef = n.x; k.hedefSerit = n.y; } else { k.hedef = k.x; k.hedefSerit = k.serit; } }

    isAta(kisiId, tur) {
      const k = this.kisiler.get(kisiId); if (!k) return;
      const yeni = tur === 'balik' || tur === 'dertli' ? tur : null;
      if ((k.is || null) === yeni) return;
      k.is = yeni; this.izleKontrol = 0;
      k.hizKat = yeni === 'balik' ? 3 : yeni === 'dertli' ? 2 : 1;
      if (yeni && this.senkron && performance.now() - (k._girisT || 0) < 10000 && !['ban', 'mola'].includes(k.durum)) k._yeni = true;
    }
    gitarCaliyor() { for (const k of this.kisiler.values()) if (k.durum === 'izle' && this._koltukTur(k) === 'gitar') return true; return false; }
    kediDinle(fn) { this._kediDinleyici.push(fn); }

    // ================================================================ takipçi sırası + yayın olayları
    _otoGorunum(uid) {   // uid'den herkeste aynı basit otomatik karakter
      const R = tohumUret('oto:' + uid), eski = Math.random; let g = null;
      Math.random = R; try { g = window.YOKarakter && window.YOKarakter.rastgele(); } finally { Math.random = eski; }
      return g;
    }
    _adla(ad) { const a = String(ad || '').toLowerCase(); for (const k of this.kisiler.values()) if (!k._gecici && !k._sira && String(k.ad || '').toLowerCase() === a) return k; return null; }
    /** Takipçi sırası: [{ad, uid, t}] (en yeni başta). Karakterini kaydeden listeden çıkar → sıradan çıkıp kampa yürür. */
    sira(liste) { this._siraListe = (liste || []).filter(s => s && s.uid != null).slice().sort((a, b) => (a.t || 0) - (b.t || 0)); }
    /** Yayın olayları: [{id, t, oyna, tur, ad, ...}]. Ortak saatle oyna anında oynar (60 sn'den eskiler atlanır). */
    olaylar(liste) {
      this._olayGoruldu = this._olayGoruldu || new Set(); this._olayBekleyen = this._olayBekleyen || [];
      for (const o0 of liste || []) if (o0 && o0.id != null && !this._olayGoruldu.has(o0.id)) {
        this._olayGoruldu.add(o0.id);
        const o = { ...o0 }; if (o.t) o.oyna = Math.min(o.oyna || o.t, o.t + OLAY_GECIKME);   // gecikme: sunucu t+15 sn diyor, biz t+4 sn'de oynatıyoruz (herkeste aynı formül)
        this._olayBekleyen.push(o);
      }
      this._olayBekleyen.sort((a, b) => (a.oyna || a.t || 0) - (b.oyna || b.t || 0));
    }
    // tekil karakter: aynı ad için ikinci karakter oluşmasın (gerçek karakter geç yüklenirse geçici olan devreder)
    ekle(o) {
      if (o && typeof o.id === 'string' && o.id.startsWith('u:')) {
        const lc = String(o.ad || o.id.slice(2)).toLowerCase();
        for (const x of [...this.kisiler.values()]) {
          if (!x._gecici || String(x.ad || '').toLowerCase() !== lc) continue;
          if (x._duel || x.rol || ['olay', 'ucus', 'cikis', 'ban'].includes(x.durum)) return x;   // olay sürüyor: gerçek karakter olay bitince eklenir (oda.js her çekişte tekrar dener)
          this._koltukBirak(x); this.kisiler.delete(x.id);   // boştaki geçici kopyayı kaldır
        }
        // banktaki (chat) kopya da kalksın: artık sitede karakteri var
        for (const x of [...this.kisiler.values()]) if (x._chat && String(x.ad || '').toLowerCase() === lc && !x._duel && x.durum !== 'ucus') { this._koltukBirak(x); this.kisiler.delete(x.id); }
      }
      return super.ekle(o);
    }
    _gecici(id, ad, tohumAd, sureMs, ek = {}) {   // olay için geçici karakter (kenardan girer, süre sonunda ayrılır)
      if (this.kisiler.has(id)) return this.kisiler.get(id);
      const lcAd = String(ad || '').toLowerCase();
      const var_ = [...this.kisiler.values()].find(x => String(x.ad || '').toLowerCase() === lcAd && !['ucus', 'cikis'].includes(x.durum) && (x._chat || (!x._gecici && !x._sira)));
      if (var_) { if (var_._chat) var_._kilit = performance.now() + sureMs; return var_; }   // aynı kişi zaten sahnede (bankta ya da gezerken): onu kullan
      const k = this.ekle({ id, ad, gorunum: this._otoGorunum(tohumAd), kenardan: !this.azHareket, ...ek }); k._gecici = true;
      setTimeout(() => { if (this.kisiler.has(id)) this.cikar(id); }, sureMs);
      return k;
    }
    _olayOyna(o, now, T) {
      const ad = o.ad || '?', k = this._adla(ad), sn = Math.max(0, T - (o.oyna || o.t || T));
      switch (o.tur) {
        case 'takip': if (!k && !(this._siraListe || []).some(s => String(s.ad).toLowerCase() === String(ad).toLowerCase())) { const g = this._gecici('takip:' + o.id, ad, ad, 60000); g.etiket = { yazi: ad + ' aramıza katıldı!', bit: now + 6000 }; } break;
        case 'abone': case 'hediye': {
          this._fisekBas = now;
          const h = k || this._gecici('abone:' + o.id, ad, ad, 75000);
          if (typeof this.abone === 'function') this.abone(h.id);
          h.tacBit = now + 60000; h._komut = { plan: 'dinle', bas: T, bit: T + 60000 }; this.izleKontrol = 0;
          h.etiket = { yazi: o.tur === 'abone' ? `${ad} abone oldu!${o.ay > 1 ? ' (' + o.ay + '. ay)' : ''}` : `${ad} ${o.n || 1} abonelik hediye etti!`, bit: now + 7000 };
          break;
        }
        case 'ban': { if (!k && this._siraBan(ad, now)) break; const h = k || this._gecici('ban:' + o.id, ad, ad, 30000); setTimeout(() => { if (this.kisiler.has(h.id)) { this.banGecikme = 0; this.ban(h.id, { ad }); } }, k ? 0 : 2500); break; }
        case 'timeout': if (k) this.timeout(k.id, Math.min(600, +o.sn || 60)); break;
        case 'komut':
          if (o.komut === 'dans') { this._dansKomut(o, ad, k, now); break; }
          if (!k) break;
          if (o.komut === 'cay') { k._komut = { plan: 'kafe', dukkan: 'cay', bas: T, bit: T + 60000 }; this.izleKontrol = 0; }
          else if (o.komut === 'balik') { k._komut = { plan: 'balik', bas: T, bit: T + 90000 }; this.izleKontrol = 0; }
          else if (o.komut === 'selam') { this.mesaj(k.id, 'selam! 👋'); k.elSalla = now; }
          break;
        case 'duello': this._duelloKur(o, now, T); break;
        case 'duello_teklif': {   // "!düello isim": meydan okuyanın üstünde teklif yazısı (kabul süresi 30 sn)
          const kalan = Math.max(3000, (+o.sn || 30) * 1000 - sn), lc = String(ad).toLowerCase();
          const h = k || [...this.kisiler.values()].find(x => x._chat && String(x.ad || '').toLowerCase() === lc) || this._gecici('teklif:' + o.id, ad, ad, kalan + 3000);
          h.etiket = { yazi: `⚔ ${ad} → ${o.rakip || '?'} düello! (!kabul)`, bit: now + kalan, renk: '#ffd23f' };
          break;
        }
        case 'odul': {   // Kick sadakat puanı ödülleri
          const kisa = (x, n = 60) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n);
          const kim = (ms) => k || this._gecici('odul:' + o.id, ad, ad, ms);
          if (o.kod === 'havai') { this._fisekBas = now; const h = kim(40000); h.etiket = { yazi: `🎆 ${ad} havai fişek attı!`, bit: now + 6000 }; }
          else if (o.kod === 'cay') {
            const h = kim(70000); h.etiket = { yazi: `🍵 ${ad} herkese çay ısmarladı!`, bit: now + 7000 };
            for (const x of this.kisiler.values()) if (!x._sira && !x._duel && x.x < IX - 40 && !['olay', 'ucus', 'cikis', 'mola', 'mola_git', 'ban'].includes(x.durum)) x._komut = { plan: 'kafe', dukkan: 'cay', bas: T, bit: T + 60000 };
            this.izleKontrol = 0;
          }
          else if (o.kod === 'tac') { const sn = Math.max(30, Math.min(1800, +o.sn || 600)), h = kim(sn * 1000 + 5000); h.tacBit = now + sn * 1000; h.parilti = now; h.etiket = { yazi: `👑 ${ad} ${Math.round(sn / 60)} dk taç taktı!`, bit: now + 6000 }; }
          else if (o.kod === 'duyuru') { const m = kisa(o.metin); if (m) { const h = kim(30000); h.etiket = { yazi: `📣 ${ad}: ${m}`, bit: now + 9000 }; } }
          else if (o.kod === 'davcoin') { if (k) k.etiket = { yazi: `+${Math.max(0, +o.coin || 0)} DavCoin`, bit: now + 3500 }; }
          break;
        }
        case 'cekilis': {   // çekiliş kazananı: havai fişek + taç + ateş başına davet + duyuru
          this._fisekBas = now;
          const h = k || this._gecici('cekilis:' + o.id, ad, ad, 70000);
          h.tacBit = now + 45000; h.parilti = now; h._komut = { plan: 'dinle', bas: T, bit: T + 45000 }; this.izleKontrol = 0;
          h.etiket = { yazi: `🎉 ${ad} çekilişi kazandı!${o.odul ? ' ' + String(o.odul).slice(0, 40) : ''}${o.kisi ? ' (' + o.kisi + ' kişi)' : ''}`, bit: now + 9000 };
          break;
        }
        case 'raid': { const n = Math.max(1, Math.min(12, +o.n || 6));
          for (let i = 0; i < n; i++) setTimeout(() => { const h = this._gecici('raid:' + o.id + ':' + i, i ? ad + ' ekibi' : ad, ad + ':' + i, 55000); h._komut = { plan: 'dinle', bas: T, bit: T + 50000 }; this.izleKontrol = 0; if (!i) h.etiket = { yazi: `${ad} baskın yaptı! (${n})`, bit: now + 7000 }; }, i * 260);
          break; }
      }
    }
    // sekme arka plandayken döngü durur; geri gelince herkes ortak saate göre olması gereken yere anında geçer
    // (yarım kalan yürüyüş devam etmez, "hâlâ gidiyor" görünmez)
    _sekmeDondu(now) {
      for (const k of this.kisiler.values()) {
        if (k._sira || k._duel || k._gecici || ['olay', 'ucus', 'cikis', 'mola', 'mola_git', 'ban'].includes(k.durum)) continue;
        if (['otur', 'sevin', 'uyu'].includes(k.durum) && k.koltuk == null) k.durum = 'bekle';
        k._yeni = true;
      }
      if (this.kediler) for (const kd of this.kediler) kd._seg = null;   // kediler de yerine
      this._takipSon = 0;
    }
    _guncelle(dt, now) {
      if (this._sonG && now - this._sonG > 2500) this._sekmeDondu(now);
      this._sonG = now;
      super._guncelle(dt, now);
      const T = this.ortakZaman();
      // bekleyen olaylar
      if (this._olayBekleyen && this._olayBekleyen.length) {
        while (this._olayBekleyen.length && T >= (this._olayBekleyen[0].oyna || this._olayBekleyen[0].t || 0)) {
          const o = this._olayBekleyen.shift(); if (T - (o.oyna || o.t || 0) <= 60000) { try { this._olayOyna(o, now, T); } catch (e) {} }
        }
      }
      this._dansGuncelle(now, T);
      this._siraGuncelle(dt, now);
      this._duelloGuncelle(dt, now, T);
      if (this._ense) this._enseGuncelle(dt, now);
    }
    // ================================================================ !dans: chat'te yazan (karakteri olan ya da banktaki chat'çi) 7 sn dans eder.
    // Figürler karakter.js DANS kütüphanesinden (sallanma, zıp zıp, kol sallama, dönme, disko, robot…), ~2 sn'de bir değişir; vuruş
    // ortak saatten (herkes aynı ritimde). Yakındakiler bazen eşlik eder (dans zinciri). Yayıncı !dans → kamptaki herkes 10 sn.
    _dansUygun(k) {
      if (!k || k._duel || ['ucus', 'cikis', 'mola', 'mola_git', 'ban', 'giris'].includes(k.durum)) return false;
      if (this.olay && this.olay.id === k.id) return false;
      if (this._ense && this._ense.k === k.id) return false;
      return k.durum !== 'olay' || !!(k._bankta || k._sira || k._chat);
    }
    _dansKur(k, ms, gecikme, zincir) {
      if (!k) return;
      if (k._dans && k._dans.bas) { k._dans.bit = Math.max(k._dans.bit, performance.now() + ms); return; }   // zaten dans ediyor: uzat
      k._dans = { ms, gecikme, zincir: !!zincir, bas: 0, bit: 0, z: false };
    }
    _dansKomut(o, ad, k, now) {
      const lc = String(ad).toLowerCase();
      if (o.herkes) {   // yayıncı: herkes 10 sn
        let i = 0;
        for (const x of this.kisiler.values()) if (this._dansUygun(x)) this._dansKur(x, 10000, now + (i++ % 8) * 120, true);
        const h = k || [...this.kisiler.values()].find(x => String(x.ad || '').toLowerCase() === lc);
        if (h) h.etiket = { yazi: `🕺 ${ad} herkesi dansa kaldırdı! 💃`, bit: now + 6000, renk: '#ff7ad9' };
        return;
      }
      let h = k || [...this.kisiler.values()].find(x => String(x.ad || '').toLowerCase() === lc && !['ucus', 'cikis'].includes(x.durum));
      let gec = now;
      if (!h) { h = this._gecici('dans:' + o.id, ad, ad, 20000); gec = now + 2600; }   // sahnede yoksa kenardan gelip dans eder
      this._dansKur(h, 7000, gec, false);
    }
    _dansGuncelle(now, T) {
      for (const k of this.kisiler.values()) {
        const d = k._dans; if (!d) continue;
        if (!d.bas) {   // başlamayı bekliyor
          if (now < d.gecikme) continue;
          if (k.durum === 'giris' && now - d.gecikme < 8000) continue;   // kenardan giriyor: varınca başlar
          if (!this._dansUygun(k)) { k._dans = null; continue; }
          if (k.durum !== 'olay') { if (k.koltuk != null) this._koltukBirak(k); k.durum = 'dans'; k.hedef = k.x; }
          d.bas = now; d.bit = now + d.ms; continue;
        }
        if (now >= d.bit || !this._dansUygun(k)) {
          k._dans = null;
          if (k.durum === 'dans') { k.durum = 'bekle'; k.bekleBit = now + 400 + Math.random() * 1500; }
          continue;
        }
        // dans zinciri: yakındakilerden birkaçı eşlik eder (aynı dakikada herkeste aynı seçim)
        if (!d.zincir && !d.z && now - d.bas > 1400) {
          d.z = true; let n = 0;
          for (const x of this.kisiler.values()) {
            if (n >= 3 || x === k || x._dans || !this._dansUygun(x)) continue;
            if ((x.x < IX) !== (k.x < IX) || Math.abs(x.x - k.x) > 70 || Math.abs(x.serit - k.serit) > 24) continue;
            if (tohum(k.id + '|' + x.id + ':' + Math.floor(T / 60000)) < 0.55) { this._dansKur(x, Math.max(2500, d.bit - now - 400 - n * 500), now + 350 + n * 450, true); n++; }
          }
        }
      }
    }
    _dansPoz(k, now) {   // {c, sx, w, dy} (sahne.js _kisiOzel çizimi)
      const d = k._dans, YK = window.YOKarakter;
      if (!d || !d.bas || now < d.bas || !YK || !YK.dansSheet || !YK.DANSLAR) return null;
      const L = YK.DANSLAR, t = now - d.bas, seg = Math.floor(t / 1875);   // 4 vuruş (128 BPM) bir figür
      const ad = L[(hashSayi(k.id + ':dans') + seg * 3) % L.length];
      const g = k.gorunum || (k._otoG = k._otoG || this._otoGorunum(k.id)), sh = YK.dansSheet(g, ad); if (!sh) return null;
      if (this.azHareket) return { c: sh, sx: 0, w: 32, dy: 0 };
      const a = YK.dansAt(ad, this.ortakZaman()); if (!a) return null;
      if (ad === 'don' || (seg % 4 === 3 && Math.floor(t / 470) % 2)) k.yon = Math.floor(t / 235) % 2 ? 1 : -1;   // dönüşler
      return { c: sh, sx: a.i * 32, w: 32, dy: Math.round(a.dy) };
    }
    _dansEk(c, k, x, y, now) {   // yükselen notalar + ara sıra 🕺💃 balonu
      const d = k._dans; if (!d || !d.bas || now < d.bas || this.azHareket) return;
      const t = now - d.bas, R = ['#ffd23f', '#ff7ad9', '#36e5d3', '#7bf04a'];
      for (let i = 0; i < 3; i++) {
        const p = ((t / 1500) + i / 3) % 1, nx = Math.round(x + 16 + (i - 1) * 9 + Math.sin(p * 7 + i) * 2), ny = Math.round(y + 4 - p * 18);
        c.globalAlpha = p < 0.8 ? 1 : (1 - p) * 5; c.fillStyle = '#0a0f1c'; c.fillRect(nx - 1, ny + 2, 4, 4); c.fillRect(nx + 1, ny - 2, 2, 6);
        c.fillStyle = R[(i + Math.floor(t / 1500)) % R.length]; c.fillRect(nx, ny + 3, 2, 2); c.fillRect(nx + 1, ny - 1, 1, 5); c.fillRect(nx + 2, ny - 1, 1, 1);
      }
      c.globalAlpha = 1;
      if (!k.balon && !k.etiket && (t % 3000) < 1300) this._emoji(c, x + 16, y - 10, ['🕺', '💃', '🎵', '🎶'][(Math.floor(t / 3000) + hashSayi(k.id)) % 4]);
    }
    // ================================================================ sıradaki biri banlanınca: biri ensesinden tutar, meydandaki çeşmeye
    // fırlatır, çeşmede meydan dayağı (sahne.js ban akışı) ve aynı şekilde uçurulur
    _siraBan(ad, now) {
      const a = String(ad || '').toLowerCase();
      const k = [...this.kisiler.values()].find(x => x._sira && !x._siraCik && String(x.ad || '').toLowerCase() === a);
      if (!k) return false;
      (this._siraBanli = this._siraBanli || new Set()).add(a);
      const bankta = k._chat; if (bankta) { this._koltukBirak(k); k.koltuk = null; }
      k._sira = false; k.durum = 'olay'; k.kos = false; k.etiket = { yazi: `${k.ad} banlandı!`, bit: now + 60000, renk: '#ff6a8a' };
      if (this.azHareket) { this.banGecikme = 0; this.ban(k.id, { ad: k.ad }); return true; }
      // tutan: kapıya en yakın boşta kamp sakini, yoksa güvenlik görevlisi
      const serbest = x => x !== k && !x._sira && !x._duel && !x._gecici && x.x < IX - 40 && !['olay', 'ucus', 'cikis', 'mola', 'mola_git', 'ban', 'giris'].includes(x.durum);
      let b = [...this.kisiler.values()].filter(serbest).sort((p, q) => Math.hypot(p.x - SIRA.kapi.x, p.serit - SIRA.kapi.y) - Math.hypot(q.x - SIRA.kapi.x, q.serit - SIRA.kapi.y))[0];
      if (!b || Math.hypot(b.x - k.x, b.serit - k.serit) > 420) { b = this._gecici('guvenlik:' + a, 'Güvenlik', 'guvenlik', 45000); b.x = SIRA.kapi.x - 70; b.serit = SIRA.kapi.y + 10; }
      if (this._koltukBirak) this._koltukBirak(b); b.durum = 'olay'; b.balon = null; b.hop = 0;
      const yan = MEYDAN.x < SIRA.kapi.x ? 1 : -1;
      this._ense = { k: k.id, b: b.id, faz: 'git', t0: now, yer: bankta ? { x: k.x + 9, y: k.serit + 3 } : null, hedef: { x: MEYDAN.x + yan * 44, y: MEYDAN.y + 22 } };
      return true;
    }
    _enseGuncelle(dt, now) {
      const e = this._ense, k = this.kisiler.get(e.k), b = this.kisiler.get(e.b);
      if (!k) { if (b && b.durum === 'olay') b.durum = 'bekle'; this._ense = null; return; }
      const yuru = (u, h, hiz) => { const dx = h.x - u.x, dy = h.y - u.serit, uz = Math.hypot(dx, dy), ad = hiz * dt / 1000; if (uz > ad) { u.x += dx / uz * ad; u.serit += dy / uz * ad; u.yon = dx >= 0 ? 1 : -1; u.kos = true; return false; } u.x = h.x; u.serit = h.y; u.kos = false; return true; };
      if (!b) { e.faz = 'at'; e.t1 = e.t1 || now; e.bas = e.bas || { x: k.x, y: k.serit }; }
      if (e.faz === 'git') {   // kurban kapıya çıkar, tutan kapıya gelir
        const kapi = e.yer || { x: SIRA.kapi.x, y: SIRA.kapi.y + 4 }, icerde = !e.yer && k.serit < SIRA.y1 - 2 && k.x > SIRA.x0 && k.x < SIRA.x1;
        const k1 = e.yer ? true : icerde ? (yuru(k, { x: SIRA.kapi.x, y: SIRA.y1 - 3 }, 40), false) : yuru(k, kapi, 40);
        const b1 = yuru(b, { x: kapi.x - 9, y: kapi.y + 1 }, 95);
        if ((k1 && b1) || now - e.t0 > 9000) { e.faz = 'tasi'; e.t1 = now; k.etiket = { yazi: `${k.ad} ensesinden tutuldu!`, bit: now + 60000, renk: '#ff6a8a' }; }
      } else if (e.faz === 'tasi') {   // ensesinden tutup meydana sürükler (kurban çırpınır)
        const vardi = yuru(b, e.hedef, 72);
        k.x = b.x + b.yon * 7; k.serit = b.serit - 1; k.yon = Math.floor(now / 180) % 2 ? 1 : -1; k.kos = true;
        if (vardi || now - e.t1 > 20000) { e.faz = 'at'; e.t1 = now; e.bas = { x: k.x, y: k.serit }; b.yon = MEYDAN.x >= b.x ? 1 : -1; this.yazilar.push({ yazi: 'HOOP!', x: b.x, y: this.Z + b.serit - 30, t0: now, aci: -0.15 }); }
      } else if (e.faz === 'at') {   // çeşmeye fırlatma: yay çizerek suya
        const u = Math.min(1, (now - e.t1) / 750), h = Math.sin(u * Math.PI) * 26;
        k.x = e.bas.x + (MEYDAN.x - e.bas.x) * u; k.serit = e.bas.y + (MEYDAN.y + 6 - e.bas.y) * u - h; k.kos = false; k.yon = Math.floor(now / 120) % 2 ? 1 : -1;
        if (u >= 1) {
          this._sicrama = { x: MEYDAN.x, y: MEYDAN.y + 4, t0: now };
          this.yazilar.push({ yazi: 'ŞLAP!', x: MEYDAN.x, y: this.Z + MEYDAN.y - 18, t0: now, aci: 0.12 });
          if (b) { b.durum = 'sevin'; b.anBas = now; }
          k._cesme = true; this.banGecikme = 0; this.ban(k.id, { ad: k.ad }); this._ense = null;
        }
      }
    }
    // ================================================================ uzun meydan dayağı (~3 dk): dayak → kaçar → kovalanır → yakalanır → dayak … → uçar
    dayakDinle(fn) { (this._dayakDinleyici = this._dayakDinleyici || []).push(fn); }
    _dayakSes(tur, x, y) {
      const g = this._ga; if (!g || x < g.x0 - 80 || x > g.x1 + 80 || y < g.y0 - 80 || y > g.y1 + 80) return;   // sadece ekrandaysa / yakınsa
      (this._dayakDinleyici || []).forEach(f => { try { f(tur, { x, y }); } catch (e) {} });
    }
    _olayGuncelle(sn, now) {
      const o = this.olay, k = o && this.kisiler.get(o.id);
      if (!o || !k || this.azHareket) return super._olayGuncelle(sn, now);
      if (!o.uzun) o.uzun = { bitis: o.t0 + 180000, R: tohumUret('dayak:' + o.id), tur: 0 };
      const U = o.uzun, R = U.R, uyeler = [k, ...o.ekip.map(id => this.kisiler.get(id)).filter(Boolean)];
      if (o.faz === 'toplan') { const f0 = o.faz; super._olayGuncelle(sn, now); if (o.faz === 'kavga' && f0 !== 'kavga') { U.kavgaBit = now + 5000 + R() * 4000; this._dayakSes('yumruk', o.cx, o.serit); } return; }
      if (o.faz === 'kavga') {
        if (now - (o.sonYazi || 0) > 340) {
          o.sonYazi = now;
          const kel = ['PAT!', 'KÜT!', 'ŞAP!', 'POW!', 'BAM!', 'TEKME!', 'BONK!', 'ÇAT!'], i = Math.floor(R() * kel.length);
          this.yazilar.push({ yazi: kel[i], x: o.cx + (R() - .5) * 44, y: this.Z + o.serit - 22 - R() * 18, t0: now, aci: (R() - .5) * 0.5 });
          (this._dEf = this._dEf || []).push({ e: R() < 0.5 ? '💥' : '⭐', x: o.cx + (R() - .5) * 40, y: o.serit - 14 - R() * 16, t0: now });
          this._sarsBit = now + 160;
          this._dayakSes(i === 2 || i === 5 ? 'tokat' : 'yumruk', o.cx, o.serit);
        }
        if (now >= U.kavgaBit) {
          if (now >= U.bitis || o.ekip.length === 0) { o.t1 = now - 4000; return super._olayGuncelle(sn, now); }   // süre doldu: sahne.js'teki gibi uçur
          // kaçış: bulut dağılır, sanık bir yöne koşar, ekip kovalar
          uyeler.forEach(u => { u.gizli = false; });
          const a = R() * Math.PI * 2, uz = 90 + R() * 90;
          U.hedef = { x: sinir(o.cx + Math.cos(a) * uz, 60, DW - 60), y: sinir(o.serit + Math.sin(a) * uz * 0.6, PROM1 + 30, KUM0 - 24) };
          U.kacBit = now + 3200 + R() * 2200; U.tur++;
          o.faz = 'kac'; k.etiket = { yazi: `${k.ad} kaçıyor!`, bit: now + 60000, renk: '#ff6a8a' };
          this._dayakSes('ciglik', k.x, k.serit);
        }
        return;
      }
      if (o.faz === 'kac') {
        const git = (u, h, hiz) => { const dx = h.x - u.x, dy = h.y - u.serit, d = Math.hypot(dx, dy), ad = hiz * sn; if (d > ad) { u.x += dx / d * ad; u.serit += dy / d * ad; u.yon = dx >= 0 ? 1 : -1; u.kos = true; return false; } u.x = h.x; u.serit = h.y; u.kos = false; return true; };
        const vardi = git(k, U.hedef, 64);
        if (vardi) { const a = R() * Math.PI * 2; U.hedef = { x: sinir(k.x + Math.cos(a) * 70, 60, DW - 60), y: sinir(k.serit + Math.sin(a) * 40, PROM1 + 30, KUM0 - 24) }; }   // zikzak
        let yakin = false;
        o.ekip.forEach((id, i) => { const u = this.kisiler.get(id); if (!u) return; git(u, { x: k.x + (i % 2 ? 7 : -7), y: k.serit + (i % 3 - 1) * 4 }, 55 + (i % 3) * 3); if (Math.hypot(u.x - k.x, u.serit - k.serit) < 9) yakin = true; });
        if (now - (U.adimSes || 0) > 420) { U.adimSes = now; this._dayakSes('kos', k.x, k.serit); }
        if (now >= U.kacBit || (yakin && now > U.kacBit - 1500)) {
          o.faz = 'kavga'; o.cx = k.x; o.serit = k.serit; o.t1 = now; U.kavgaBit = now + 6000 + R() * 6000;
          uyeler.forEach(u => { u.gizli = true; u.kos = false; });
          k.etiket = { yazi: `${k.ad} yakalandı!`, bit: now + 60000, renk: '#ff6a8a' };
          this.yazilar.push({ yazi: 'YAKALANDI!', x: o.cx, y: this.Z + o.serit - 40, t0: now, aci: 0 });
          this._dayakSes('yumruk', o.cx, o.serit);
        }
        return;
      }
      return super._olayGuncelle(sn, now);
    }
    _dayakEfektCiz(now) {   // 💥 ⭐ yükselip kaybolur (dünya uzayı)
      const L = this._dEf; if (!L || !L.length) return; const c = this.ctx;
      for (let i = L.length - 1; i >= 0; i--) { const e = L[i], u = (now - e.t0) / 700; if (u >= 1) { L.splice(i, 1); continue; } c.globalAlpha = 1 - u * u; this._emojiYalin(c, e.x - 4, e.y - u * 10, e.e, 8 + u * 3); }
      c.globalAlpha = 1;
    }
    _emojiYalin(c, x, y, e, boy) {
      const r = Math.max(1, Math.min(8, Math.ceil(this.s || 2))), key = 'y' + e + '|' + r, m = this._emojiS || (this._emojiS = new Map());
      let im = m.get(key);
      if (!im) { im = document.createElement('canvas'); im.width = im.height = 12 * r; const g = im.getContext('2d'); g.font = `${10 * r}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 6 * r, 6.5 * r); m.set(key, im); }
      c.drawImage(im, x, y, boy, boy);
    }
    _banBasla(bn, now) {   // çeşmeye atılan sanık: dayak çeşmenin içinde/başında olur
      const k = this.kisiler.get(bn.id);
      if (k && k._cesme) { const a = this.olayCx, sr = this.olaySerit; this.olayCx = MEYDAN.x; this.olaySerit = MEYDAN.y + 6; super._banBasla(bn, now); this.olayCx = a; this.olaySerit = sr; k._cesme = false; }
      else super._banBasla(bn, now);
    }

    // ================================================================ düello (sunucu sonucu + tohum verir, herkeste aynı anda oynar)
    // Zaman çizelgesi (oyna'dan itibaren): 0-4,5 sn meydana yürüyüş + halka · 4,5-5,5 hazır · n×1,2 sn vuruşlar · 3,5 sn zafer
    _duelloKur(o, now, T) {
      const a = String(o.ad || '?'), b = String(o.rakip || '?');
      if (a.toLowerCase() === b.toLowerCase()) return;
      const R = tohumUret('duello:' + (o.tohum != null ? o.tohum : o.id)), n = 3 + Math.floor(R() * 3);
      const kz = String(o.kazanan || a).toLowerCase() === b.toLowerCase() ? 1 : 0;   // 0: ad, 1: rakip kazandı
      let vurus = [];
      if (Array.isArray(o.vurus) && o.vurus.length) vurus = o.vurus.slice(0, 9).map(v => v === 'r' || v === 1 || v === 'rakip' ? 1 : 0);   // sunucunun vuruş sırası (a = meydan okuyan, r = rakip)
      else { for (let i = 0; i < n - 1; i++) vurus.push(R() < 0.5 ? 0 : 1); }
      if (vurus.length < 1 || vurus[vurus.length - 1] !== kz) vurus.push(kz);   // son vuruş hep kazananın
      // uzun düello senaryosu: her sunucu vuruşundan önce 1–2 ara hareket (kaçınma, blok, takla, geri sıçrama), bazı vuruşlar kombo, son vuruş kritik
      const adim = [], ARA = ['kacin', 'blok', 'takla', 'geri'];
      const araSay = Math.max(1, Math.min(2, Math.round(12 / vurus.length) - 1));
      vurus.forEach((v, i) => {
        for (let j = 0; j < araSay; j++) adim.push({ tur: ARA[Math.floor(R() * ARA.length)], s: R() < 0.5 ? 0 : 1 });
        adim.push({ tur: i === vurus.length - 1 ? 'kritik' : R() < 0.3 ? 'kombo' : 'vur', s: v });
      });
      const d = { o, a, b, kz, vurus, adim, coin: Math.max(0, +(o.coin != null ? o.coin : o.bahis) || 0), T0: o.oyna || o.t || T, seyirci: [] };
      d.bit = d.T0 + 5500 + adim.length * DUEL_ADIM + 3800;
      this._duelloKuyruk = this._duelloKuyruk || []; this._duelloKuyruk.push(d);
    }
    _duelloBasla(d, now, T) {
      const cx = MEYDAN.x, cy = MEYDAN.y + 70, ek = d.bit - d.T0 + 25000;
      d.cx = cx; d.cy = cy;
      const savasci = (ad, g, i) => {
        let k = this._adla(ad);
        if (k && ['ban', 'mola', 'mola_git', 'ucus', 'cikis'].includes(k.durum)) k = null;
        if (!k) { const lc = String(ad).toLowerCase(), chatte = [...this.kisiler.values()].some(x => x._chat && String(x.ad || '').toLowerCase() === lc);
          if (!(g && typeof g === 'object') && chatte) g = this._temelGorunum();   // karakteri yoksa bankta oturan temel karakterle aynı görünsün
          k = this._gecici('duello:' + d.o.id + ':' + i, ad, ad, ek, g && typeof g === 'object' ? { gorunum: g } : {}); k.x = cx + (i ? 190 : -190); k.serit = cy + (i ? -6 : 6); }
        return k;
      };
      d.k = [savasci(d.a, d.o.ga, 0), savasci(d.b, d.o.gb, 1)];
      if (d.k[0] === d.k[1]) return false;
      d.yer = [{ x: cx - 20, y: cy }, { x: cx + 20, y: cy }];
      // izleyiciler: meydana en yakın 8 kişi halka olur
      const serbest = k => !d.k.includes(k) && !k._sira && !k._duel && k.x < IX - 40 && !['olay', 'ucus', 'cikis', 'mola', 'mola_git', 'ban'].includes(k.durum);
      const tum = [...this.kisiler.values()].filter(serbest).map(k => ({ k, u: Math.hypot(k.x - cx, k.serit - cy) })).sort((x, y) => x.u - y.u || (x.k.id < y.k.id ? -1 : 1));
      const aday = tum.filter((x, i) => x.u < 420 || i < 6).slice(0, 8);   // yakındakiler; az kişi varsa uzaktan da en az 6 kişi gelir
      const acilar = [250, 290, 215, 325, 35, 145, 190, 350];   // çoğu arkada (dövüşü kapatmasın), ikisi önde yanlarda
      aday.forEach((x, i) => { const r = acilar[i] * Math.PI / 180; d.seyirci.push(x.k); x.k._duelYer = { x: cx + Math.cos(r) * 66, y: cy + 2 + Math.sin(r) * 30 }; });
      const hepsi = [...d.k, ...d.seyirci];
      d.k.forEach((k, i) => { k._duelYer = d.yer[i]; });
      for (const k of hepsi) {
        this._koltukBirak(k); k.durum = 'olay'; k._duel = d; k.balon = null; k._komut = null; k._dansBit = 0; k._yeni = false;   // düellodan sonra yerine ışınlanmasın, yürüsün
        if (k.x > IX - 40) { k.x = cx + (k.x > cx ? 180 : -180); k.serit = cy; }
        const u = Math.hypot(k._duelYer.x - k.x, k._duelYer.y - k.serit);
        if (u > 230) { const f = 230 / u; k.x = k._duelYer.x + (k.x - k._duelYer.x) * f; k.serit = k._duelYer.y + (k.serit - k._duelYer.y) * f; }
        k._duelHiz = Math.max(28, Math.hypot(k._duelYer.x - k.x, k._duelYer.y - k.serit) / 3.6);
      }
      d.k[0].etiket = { yazi: `${d.a} ⚔ ${d.b}`, bit: now + 4200 };
      d.basladi = true;
      return true;
    }
    _duelloBitir(d, now) {
      for (const k of [...(d.k || []), ...d.seyirci]) {
        if (!this.kisiler.has(k.id) || k._duel !== d) continue;
        k._duel = null; k._duelYer = null; k._duelKare = null; k._duelDy = 0;
        if (k.durum === 'olay') { k.durum = 'bekle'; k.bekleBit = now + 600; k.kos = false; }
      }
      this.izleKontrol = 0; this._duello = null;
    }
    _duelloGuncelle(dt, now, T) {
      let d = this._duello;
      if (!d && this._duelloKuyruk && this._duelloKuyruk.length) {
        // sıradaki düello öncekinin bitişini bekler (herkeste aynı: bitiş zamanı ortak saatten)
        const q = this._duelloKuyruk; q.sort((x, y) => x.T0 - y.T0);
        for (let i = 1; i < q.length; i++) if (q[i].T0 < q[i - 1].bit) { const kay = q[i - 1].bit + 1500 - q[i].T0; q[i].T0 += kay; q[i].bit += kay; }
        while (q.length && T > q[0].bit - 3000) q.shift();   // çok geç kalmış: atla
        if (q.length && T >= q[0].T0) { d = q.shift(); if (this._duelloBasla(d, now, T)) this._duello = d; else d = null; }
      }
      if (!d) return;
      if (T >= d.bit) { this._duelloBitir(d, now); return; }
      const u = T - d.T0, az = this.azHareket;
      // yürüme
      for (const k of [...d.k, ...d.seyirci]) {
        if (!this.kisiler.has(k.id)) continue;
        k.durum = 'olay';
        if (d.k.includes(k) && u >= 4500) continue;
        const h = k._duelYer, dx = h.x - k.x, dy = h.y - k.serit, uz = Math.hypot(dx, dy), adim = (az ? 1e4 : k._duelHiz) * dt / 1000;
        if (uz > adim) { k.x += dx / uz * adim; k.serit += dy / uz * adim; k.yon = dx >= 0 ? 1 : -1; k.kos = true; }
        else { k.x = h.x; k.serit = h.y; k.kos = false; k.yon = d.k.includes(k) ? (k === d.k[0] ? 1 : -1) : (h.x < d.cx ? 1 : -1); }
        if (!d.k.includes(k) && u > 5500 && !az) {   // seyirci: vuruşlarda tezahürat + zıplama
          const v = Math.floor((u - 5500) / DUEL_ADIM), uu = (u - 5500) % DUEL_ADIM, at = d.adim[v];
          if (uu > 380 && uu < 450 && tohum(k.id + ':tz:' + v) < (at && at.tur !== 'blok' && at.tur !== 'kacin' ? 0.7 : 0.35)) { k.elSalla = now; if (!k.hop) k.hop = now; }
          if (u > d.bit - d.T0 - 3800 && (!k.elSalla || now - k.elSalla > 1700)) k.elSalla = now;
        }
      }
      // dövüş (senaryo adımları)
      const [A, B] = d.k, n = d.adim.length, kaz = d.k[d.kz], kay = d.k[1 - d.kz];
      const kare = (k, ad) => { k._duelKare = ad; };
      if (u < 4500) { A._duelKare = B._duelKare = null; return; }
      for (const [i, k] of [[0, A], [1, B]]) { k.yon = i ? -1 : 1; k.kos = false; k._duelDy = 0; }
      const hazir = k => kare(k, Math.floor((T + (k === B ? 300 : 0)) / 300) % 2 ? 'hazir2' : 'hazir');
      if (u < 5500) { for (const [i, k] of [[0, A], [1, B]]) { k.x = d.yer[i].x; k.serit = d.yer[i].y; hazir(k); } return; }
      const fu = u - 5500, e = Math.floor(fu / DUEL_ADIM), eu = fu % DUEL_ADIM;
      if (e >= n) {   // zafer
        const zt = fu - n * DUEL_ADIM;
        kare(kaz, Math.floor(T / 260) % 2 ? 'zafer2' : 'zafer'); kare(kay, 'yerde');
        kaz.x = d.yer[d.kz].x; kaz.serit = d.yer[d.kz].y; kaz._duelDy = zt < 1200 ? -Math.round(Math.abs(Math.sin(zt / 200)) * 6) : 0;
        if (!d.zaferYazi) { d.zaferYazi = 1; kaz.etiket = { yazi: d.coin ? `${kaz.ad} kazandı! +${d.coin} DavCoin` : `${kaz.ad} kazandı!`, bit: now + 3600 }; kaz.parilti = now; this._dayakSes('alkis', d.cx, d.cy); }
        if (zt > 2600) kare(kay, 'darbe');   // kalkıyor
        return;
      }
      const ad = d.adim[e], sv = d.k[ad.s], df = d.k[1 - ad.s], yn = sv === A ? 1 : -1, si = ad.s, di = 1 - si;
      const vurusTur = ad.tur === 'vur' || ad.tur === 'kombo' || ad.tur === 'kritik';
      d.etki = { e, eu, df, sv, yn, tur: ad.tur, son: ad.tur === 'kritik' };
      if (d.sesE !== e) { d.sesE = e; d.sesV = 0; }
      const ses = (tur, an) => { if (eu >= an && !(d.sesV & (1 << an % 30)) ) { d.sesV |= 1 << an % 30; this._dayakSes(tur, d.cx, d.cy); } };
      sv.serit = d.yer[si].y; df.serit = d.yer[di].y;
      if (ad.tur === 'takla') {   // saldıran havada takla atıp rakibin önüne iner (tumble: dik → yan → ters yan → dik)
        const p = Math.min(1, eu / 900), h = Math.round(Math.sin(p * Math.PI) * 18);
        sv.x = d.yer[si].x + yn * Math.sin(p * Math.PI) * 6; sv._duelDy = -h;
        kare(sv, p < 0.15 || p > 0.85 ? 'kaldir' : 'yerde'); if (p >= 0.5 && p <= 0.85) sv.yon = -sv.yon;
        hazir(df); ses('kos', 0); return;
      }
      if (ad.tur === 'geri') {   // savunan geri sıçrar, saldıran boşa sallar
        const p = Math.min(1, eu / 700);
        kare(sv, eu < 300 ? 'kaldir' : eu < 600 ? 'vur' : null); if (!sv._duelKare) hazir(sv);
        sv.x = d.yer[si].x + yn * (eu < 600 ? 8 * Math.min(1, eu / 300) : 8 * Math.max(0, 1 - (eu - 600) / 400));
        const g = eu < 250 ? 0 : eu < 700 ? 16 * (eu - 250) / 450 : 16 * Math.max(0, 1 - (eu - 700) / 600);
        df.x = d.yer[di].x + yn * g; df._duelDy = eu > 250 && eu < 700 ? -Math.round(Math.sin((eu - 250) / 450 * Math.PI) * 10) : 0; hazir(df);
        ses('kos', 260); return;
      }
      if (ad.tur === 'kacin') {   // savunan yana kayar (dodge): yumruk boşa gider
        kare(sv, eu < 320 ? 'kaldir' : eu < 650 ? 'vur' : null); if (!sv._duelKare) hazir(sv);
        sv.x = d.yer[si].x + yn * (eu < 650 ? 10 * Math.min(1, eu / 320) : 10 * Math.max(0, 1 - (eu - 650) / 350));
        const k2 = eu < 260 ? 0 : eu < 900 ? Math.sin((eu - 260) / 640 * Math.PI) : 0;
        df.serit = d.yer[di].y + k2 * 9 * (e % 2 ? 1 : -1); df.x = d.yer[di].x + yn * k2 * 3; hazir(df);
        ses('kos', 300); return;
      }
      if (ad.tur === 'blok') {   // savunan silahıyla bloklar: kıvılcım, hafif geri itilir
        kare(sv, eu < 320 ? 'kaldir' : eu < 650 ? 'vur' : null); if (!sv._duelKare) hazir(sv);
        sv.x = d.yer[si].x + yn * (eu < 650 ? 10 * Math.min(1, eu / 320) : 10 * Math.max(0, 1 - (eu - 650) / 350));
        df.x = d.yer[di].x + yn * (eu > 380 && eu < 800 ? 3 : 0); kare(df, eu > 330 && eu < 800 ? 'kaldir' : null); if (!df._duelKare) hazir(df);
        ses('tokat', 380); return;
      }
      // vuruşlar: vur · kombo (3 hızlı) · kritik (son, büyük)
      const vurAn = ad.tur === 'kombo' ? [0, 420, 840] : [0];
      let bu = -1; for (const a of vurAn) if (eu >= a) bu = a; const leu = eu - bu;
      const ileri = leu < 250 ? leu / 250 * 4 : leu < 520 ? 10 : leu < 800 ? 10 * (1 - (leu - 520) / 280) : 0;
      sv.x = d.yer[si].x + yn * ileri; kare(sv, leu < 260 ? 'kaldir' : leu < 520 ? 'vur' : null); if (!sv._duelKare) hazir(sv);
      for (const a of vurAn) ses(ad.tur === 'kritik' ? 'yumruk' : (a ? 'tokat' : 'yumruk'), a + 300);
      if (ad.tur === 'kritik' && eu >= 300) {
        const p = Math.min(1, (eu - 300) / 500);
        df.x = d.yer[di].x + yn * (6 + 18 * p); df._duelDy = -Math.round(Math.sin(p * Math.PI) * 12);
        kare(df, p < 0.6 ? 'darbe' : 'yerde'); if (eu < 460) this._sarsBit = performance.now() + 220;
      } else {
        const g = leu < 300 ? 0 : leu < 600 ? 6 * (leu - 300) / 300 : 6 * Math.max(0, 1 - (leu - 600) / 400);
        df.x = d.yer[di].x + yn * g;
        if (leu >= 300 && leu < 720) kare(df, 'darbe');
        else if (ad.tur === 'vur' && eu > 900 && eu < 1300) { hazir(df); df.yon = Math.floor(eu / 120) % 2 ? df.yon : -df.yon; df.x += Math.sin(eu / 60) * 1.5; }   // sendeler
        else hazir(df);
      }
    }
    _kisiOzel(k, now) {   // sahne.js çizim kancası: düellodaki savaşçı silahlı 56 geniş kareyle çizilir
      if (k._dans && !k._duel) { const p = this._dansPoz(k, now); if (p) return p; }
      if (!k._duel || !k._duelKare || !window.YOKarakter || !window.YOKarakter.duelloSheet) return null;
      const YK = window.YOKarakter, i = YK.DUELLO_SIRA.indexOf(k._duelKare); if (i < 0) return null;
      const g = k.gorunum || (k._otoG = k._otoG || this._otoGorunum(k.id));
      return { c: YK.duelloSheet(g), sx: i * 56, w: 56, dy: k._duelDy || 0 };
    }
    _sicramaCiz(now) {
      const s = this._sicrama, t = now - s.t0; if (t > 1100) { this._sicrama = null; return; }
      const c = this.ctx, Z = this.Z, u = t / 1100;
      for (let i = 0; i < 14; i++) {
        const a = Math.PI * (0.1 + 0.8 * (i / 13)), v = 18 + (i * 37 % 11), x = s.x - Math.cos(a) * v * u * 1.4, y = Z + s.y - Math.sin(a) * v * 1.6 * u + 30 * u * u;
        c.fillStyle = i % 3 ? '#9fe3ff' : '#ffffff'; c.globalAlpha = 1 - u; c.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
      c.globalAlpha = 1;
    }
    _duelloEfekt(now) {   // dünya uzayı: halka çizgisi, POF bulutu, dönen yıldızlar, coin
      const d = this._duello; if (!d || !d.k) return;
      const c = this.ctx, T = this.ortakZaman(), u = T - d.T0, az = this.azHareket, Z = this.Z || 0;
      if (u > 3000) {   // yere tebeşirle halka
        c.globalAlpha = Math.min(1, (u - 3000) / 800) * 0.55; c.fillStyle = '#e8e4d8';
        for (let i = 0; i < 40; i++) { if (i % 2) continue; const a = i / 40 * Math.PI * 2; c.fillRect(Math.round(d.cx + Math.cos(a) * 40), Math.round(Z + d.cy + 3 + Math.sin(a) * 13), 2, 1); }
        c.globalAlpha = 1;
      }
      const yildiz = (x, y, t) => { for (let i = 0; i < 3; i++) { const a = t / 260 + i * 2.1, sx = Math.round(x + Math.cos(a) * 7), sy = Math.round(y + Math.sin(a) * 2.5);
        c.fillStyle = '#ffd23f'; c.fillRect(sx, sy - 1, 1, 3); c.fillRect(sx - 1, sy, 3, 1); c.fillStyle = '#fff6c0'; c.fillRect(sx, sy, 1, 1); } };
      const e = d.etki;
      // seyirci baloncukları: 📣 🔥 👏 😱 (sırayla birkaçının üstünde)
      if (!az && u > 5000 && d.seyirci.length) {
        const W = Math.floor(T / 1100);
        d.seyirci.forEach((k, i) => { if (!this.kisiler.has(k.id) || k._duel !== d) return; if (tohum('tz:' + d.o.id + ':' + i + ':' + W) < 0.28 && (T % 1100) < 900) this._emoji(c, Math.round(k.x) - 6, Math.round(Z + k.serit) - 46, ['📣', '🔥', '👏', '😱', '🔥', '👏'][(i + W) % 6]); });
      }
      if (e && e.tur && e.tur !== 'vur' && e.tur !== 'kombo' && e.tur !== 'kritik' && e.eu >= 300 && e.eu < 1100 && u - 5500 < d.adim.length * DUEL_ADIM) {   // hareket yazıları
        const yz = { kacin: 'KAÇTI!', blok: 'BLOK!', takla: 'TAKLA!', geri: 'HOP!' }[e.tur], hedef = e.tur === 'takla' ? e.sv : e.df;
        const w = yaziW(yz) * 2 + 4, tx = Math.round(hedef.x - w / 2), ty = Math.round(Z + hedef.serit - 52 - (e.eu - 300) / 160);
        c.fillStyle = '#0a0f1c'; c.fillRect(tx - 1, ty - 1, w + 2, 16); c.fillStyle = e.tur === 'blok' ? '#9fd8ff' : '#b8f28a'; c.fillRect(tx, ty, w, 14); this._buyukYaz(c, yz, tx + 2, ty + 1, '#0a0f1c');
        if (e.tur === 'blok' && e.eu < 700 && !az) { c.fillStyle = '#fff6c0'; for (let i = 0; i < 6; i++) { const a = i * 1.05 + e.eu / 90; c.fillRect(Math.round(e.df.x - e.yn * 8 + Math.cos(a) * (3 + (e.eu - 300) / 50)), Math.round(Z + e.df.serit - 16 + Math.sin(a) * 4), 1, 1); } }
      }
      if (e && (e.tur === 'vur' || e.tur === 'kombo' || e.tur === 'kritik' || !e.tur) && u - 5500 < d.adim.length * DUEL_ADIM && e.eu >= 330 && e.eu < 1250) {
        const p = Math.min(1, e.tur === 'kombo' ? ((e.eu + 90) % 420) / 420 : (e.eu - 330) / 570), x = e.df.x - e.yn * 6, y = Z + e.df.serit - 16;
        if (!az) {   // pof bulutu
          c.globalAlpha = 1 - p;
          for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.4, r = 3 + p * 9, bx = Math.round(x + Math.cos(a) * r), by = Math.round(y + Math.sin(a) * r * 0.7), s = Math.max(2, Math.round(5 - p * 3));
            c.fillStyle = '#c9cdd8'; c.fillRect(bx - 1, by - 1, s + 2, s + 2); c.fillStyle = '#f2f5f7'; c.fillRect(bx, by, s, s); }
          c.globalAlpha = 1;
        }
        if (e.eu < 1100) { const yz = e.tur === 'kritik' ? 'KRİTİK!' : e.tur === 'kombo' ? ['PAT!', 'PAT!', 'BAM!'][Math.min(2, Math.floor((e.eu - 330) / 420))] : ['POF!', 'PAT!', 'BAM!', 'ÇAT!'][(e.e + (d.o.tohum | 0)) & 3], w = yaziW(yz) * 2 + 4, tx = Math.round(x - w / 2), ty = Math.round(y - 20 - p * 6);
          c.fillStyle = '#0a0f1c'; c.fillRect(tx - 1, ty - 1, w + 2, 16); c.fillStyle = e.son ? '#ff6a4a' : '#ffd23f'; c.fillRect(tx, ty, w, 14); this._buyukYaz(c, yz, tx + 2, ty + 1, '#0a0f1c'); }
        if (!az) yildiz(e.df.x, Z + e.df.serit - 30, now);
      }
      const fu = u - 5500 - d.adim.length * DUEL_ADIM;
      if (fu >= 0) {
        const kay = d.k[1 - d.kz], kaz = d.k[d.kz];
        if (fu < 2600) yildiz(kay.x + (kay.yon < 0 ? -9 : 9), Z + kay.serit - 12, az ? 0 : now);
        if (d.coin && fu < 3600) {   // kazananın üstünde yükselen coin
          const y = Math.round(Z + kaz.serit - 46 - Math.min(8, fu / 120)), x = Math.round(kaz.x - 3);
          c.fillStyle = '#0a0f1c'; c.fillRect(x - 1, y - 1, 9, 9); c.fillStyle = '#ffc83d'; c.fillRect(x, y, 7, 7); c.fillStyle = '#fff1b0'; c.fillRect(x + 1, y + 1, 2, 2); c.fillStyle = '#c4901a'; c.fillRect(x + 3, y + 2, 1, 3);
        }
      }
    }
    // chat'e yazıp karakter oluşturmamış herkes (sunucunun "sira" listesi): aynı temel karakterle sinema perdesinin
    // önündeki banklara oturur, hareket etmez, ismi üstünde yazar. Karakter oluşturan siteden gelir ve serbest gezer.
    _temelGorunum() {
      if (!this._temelG) { const YK = window.YOKarakter; this._temelG = YK ? YK.dogrula({ ...YK.VARSAYILAN, ust: 'kapson', ustR: '#7d8798', ust2R: '#e9edf2', alt: 'pantolon', altR: '#39415a', sac: 'kisa', sacR: '#3a2a22', ayak: 'spor', ayakR: '#e9eef5', sapka: 'yok', gozluk: 'yok', boyun: 'yok', sirt: 'yok', el: 'yok' }) : null; }
      return this._temelG;
    }
    _chatKoltuklar() {
      if (!this._chatK || this._chatKRef !== this.koltuklar || this._chatKN !== this.koltuklar.length) this._chatKRef = this.koltuklar, this._chatKN = this.koltuklar.length, this._chatK = this.koltuklar.map((s, i) => ({ s, i })).filter(o => o.s.tur === 'izle' && !o.s.cim && Math.abs(o.s.x - 1024) < 70 && o.s.serit >= 370 && o.s.serit <= 436).sort((a, b) => a.s.serit - b.s.serit || Math.abs(a.s.x - 1024) - Math.abs(b.s.x - 1024) || a.s.x - b.s.x).map(o => o.i);
      return this._chatK;
    }
    _siraGuncelle(dt, now) {
      const banli = this._siraBanli, liste = (this._siraListe || []).filter(s => !banli || !banli.has(String(s.ad || '').toLowerCase())), ids = new Set();
      this._siraFazla = 0;
      const yerler = this._chatKoltuklar();
      let fazla = 0;
      for (const s of liste) {
        const id = 's:' + s.uid, lcAd = String(s.ad || '').toLowerCase();
        if (this.kisiler.has('u:' + lcAd)) continue;   // sitede karakteri var: bankta ikinci kopya yok
        ids.add(id);
        let k = this.kisiler.get(id);
        if (k && !k._sira) continue;   // banlandı / olayda
        if (k && (k._duel || (k._kilit && now < k._kilit))) { if (k.koltuk != null) { this._koltukBirak(k); } k._bankta = false; continue; }   // olayda (düello vb.): banka zorlanmaz
        if (!k) { k = this.ekle({ id, ad: s.ad, gorunum: this._temelGorunum() }); k._sira = true; k._chat = true; }
        if (k.koltuk == null || !this.koltuklar[k.koltuk] || this.koltuklar[k.koltuk].dolu !== k.id) {
          // boş bank yeri bul; kamp sakini oturuyorsa onu kaldır (bank chat'tekilerin)
          let yer = null;
          for (const i of yerler) { const st = this.koltuklar[i]; const o = st.dolu && this.kisiler.get(st.dolu); if (!st.dolu || !o) { yer = i; break; } }
          if (yer == null) for (const i of yerler) { const st = this.koltuklar[i], o = this.kisiler.get(st.dolu); if (o && !o._chat) { this._koltukBirak(o); o.durum = 'bekle'; o.bekleBit = now + 300; yer = i; break; } }
          if (yer != null) { this._koltukBirak(k); const st = this.koltuklar[yer]; st.dolu = k.id; k.koltuk = yer; k.x = st.x; k.serit = st.serit; k.yon = st.yon; }
          else { k.koltuk = null; const n = fazla++; k.x = 1024 + ((n % 9) - 4) * 16; k.serit = 492 + Math.floor(n / 9) * 14; k.yon = -1; }   // banklar doluysa arkada ayakta
        }
        k.durum = 'olay'; k._bankta = k.koltuk != null; k.kos = false; k.gizli = false;   // 'olay': kampın planlayıcısı dokunmaz
      }
      for (const k of [...this.kisiler.values()]) if (k._sira && k._chat && !ids.has(k.id)) { this._koltukBirak(k); this.cikar(k.id); }
    }
    _fisekCiz(now) {   // abone/hediye: gökyüzünde kısa havai fişek (ekran uzayı, ~4 sn)
      const t0 = this._fisekBas; if (!t0 || this.azHareket) return; const t = now - t0; if (t > 4200) { this._fisekBas = 0; return; }
      const c = this.ctx, W = this.c.width, H = this.c.height, d = this.dpr || 1, renk = ['#ffd23f', '#ff7fb6', '#36e5d3', '#7bf04a', '#ff6a4a', '#b48cff'];
      for (let i = 0; i < 6; i++) {
        const tt = t - i * 420; if (tt < 0) continue;
        const x = W * (0.15 + 0.7 * ((i * 0.37 + 0.11) % 1)), yT = H * (0.12 + 0.18 * ((i * 0.53) % 1)), col = renk[i % renk.length];
        if (tt < 650) { const p = tt / 650, y = H * 0.75 + (yT - H * 0.75) * p; c.fillStyle = '#fff3c0'; c.fillRect(Math.round(x), Math.round(y), 3 * d, 5 * d); c.globalAlpha = 0.5; c.fillRect(Math.round(x), Math.round(y + 7 * d), 3 * d, 4 * d); c.globalAlpha = 1; continue; }
        const p = (tt - 650) / 1300; if (p > 1) continue;
        c.globalAlpha = 1 - p; c.fillStyle = col;
        for (let j = 0; j < 22; j++) { const a = j / 22 * Math.PI * 2, r = (12 + 70 * Math.sqrt(p)) * d, yy = yT + Math.sin(a) * r + p * p * 30 * d; c.fillStyle = col; c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(yy), 4 * d, 4 * d); c.fillStyle = '#fff8e0'; c.fillRect(Math.round(x + Math.cos(a) * r * 0.6), Math.round(yT + Math.sin(a) * r * 0.6 + p * p * 22 * d), 2 * d, 2 * d); }
        c.globalAlpha = 1;
      }
    }
    /** Ses yakınlığı (0..1): kameranın baktığı yere ve zoom'a göre. Yakın ses net, uzak ses kısık.
     *  tur: 'ates' | 'gitar' | 'cay' | 'dalga' | 'marti' | 'cir' | 'miyav' (o = kedi {x,y}) */
    sesYakinlik(tur, o) {
      const k = this.kam; if (!k || !k.z || !this.c.width) return 1;
      const vw = this.c.width / k.z, vh = this.c.height / k.z, cx = k.x + vw / 2, cy = k.y + vh / 2;
      const zc = k.z / (this.dpr || 1), zoom = 0.45 + 0.55 * sinir((zc - 0.4) / 1.6, 0, 1);   // uzaklaşınca her şey biraz kısılır
      const ref = 120 + 0.35 * vw, yak = (x, y) => 1 / (1 + (Math.hypot(x - cx, y - cy) / ref) ** 2);
      const iskelede = cx > IX;
      let f;
      switch (tur) {
        case 'ates': f = iskelede ? 0 : yak(ATES.x, ATES.y); break;
        case 'gitar': f = iskelede ? 0 : yak(ATES.x - 62, ATES.y - 22); break;
        case 'cay': f = iskelede ? 0 : yak(990, 190); break;
        case 'dalga': case 'marti': f = iskelede ? 1 : yak(cx, Math.max(cy, DENIZ + 20)); if (tur === 'marti') f = 0.35 + 0.65 * f; break;
        case 'miyav': case 'kopek': case 'dayak': f = o ? yak(o.x, o.y) : 0.5; break;
        default: f = this.kar ? 0.15 : 1;   // cırcır her yerde (karlıda neredeyse yok)
      }
      return sinir(f * zoom, 0, 1);
    }

    // ================================================================ gün döngüsü (Türkiye saati)
    gunDurumu(T = this.ortakZaman()) {
      const d = new Date(T + 3 * 3600000);
      let h = this.saatZorla != null ? +this.saatZorla : d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
      h = ((h % 24) + 24) % 24;
      const yb = Date.UTC(d.getUTCFullYear(), 0, 0), gun = Math.floor((d.getTime() - yb) / 86400000);
      const yari = 6.1 + 1.45 * Math.sin(2 * Math.PI * (gun - 80) / 365), oglen = 13.05, dogus = oglen - yari, batis = oglen + yari;
      const isik = Math.min(ss(dogus - 0.7, dogus + 0.9, h), 1 - ss(batis - 0.9, batis + 0.7, h));
      const altin = Math.max(0, 1 - Math.abs(h - batis) / 1.1, 1 - Math.abs(h - dogus) / 1.0);
      const faz = isik > 0.93 ? 'gunduz' : isik < 0.06 ? 'gece' : h < oglen ? 'safak' : 'aksam';
      const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
      return { h, isik, gece: 1 - isik, altin, faz, dogus, batis, gunesP: (h - dogus) / (batis - dogus), saat: String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') };
    }
    _tonHesap(gd) {
      const gece = karis([255, 255, 255], [112, 124, 186], gd.gece * 0.97);
      const altin = karis([255, 255, 255], [255, 170, 120], gd.altin * 0.55);
      return [gece[0] * altin[0] / 255, gece[1] * altin[1] / 255, gece[2] * altin[2] / 255];
    }

    // ================================================================ çizim: statik arka plan
    _arkaPlan() {
      const a = document.createElement('canvas'); a.width = TW; a.height = DH;
      const g = a.getContext('2d');
      let t0 = 11; const r = () => (t0 = (t0 * 16807) % 2147483647) / 2147483647;
      const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      const dok = (x0, y0, w, h, renkler, yog = 0.25) => { for (let i = 0; i < w * h * yog / 6; i++) R(x0 + r() * w, y0 + r() * h, 1, 1, renkler[Math.floor(r() * renkler.length)]); };

      // ---- KAMP BÖLGESİ
      // uzak tepeler (ufuk)
      for (let x = 0; x < DW; x++) {
        const y1 = GOK - 4 + Math.round(Math.sin(x / 70) * 6 + Math.sin(x / 23) * 2), y2 = GOK + 6 + Math.round(Math.sin(x / 41 + 2) * 5 + Math.sin(x / 13) * 1.5);
        R(x, y1, 1, DH, '#3e5c66'); R(x, y2, 1, DH, '#2e5048');
      }
      // çimen (gündüz renkleri; gece tonu üstten çarpılır)
      const cim = g.createLinearGradient(0, GOK + 10, 0, KUM0);
      cim.addColorStop(0, '#2a5446'); cim.addColorStop(1, '#2f5a4a');
      g.fillStyle = cim; g.fillRect(0, GOK + 14, DW, KUM0 - GOK - 14);
      dok(0, GOK + 14, DW, KUM0 - GOK - 14, ['#32604f', '#244a3d', '#1f4236', '#376854'], 0.5);
      for (let i = 0; i < 260; i++) { const x = r() * DW, y = GOK + 20 + r() * (KUM0 - GOK - 30); R(x, y, 1, 2, '#1d4034'); R(x + 1, y - 1, 1, 2, '#3c6e5a'); }   // ot öbekleri
      for (let i = 0; i < 50; i++) R(r() * DW, GOK + 20 + r() * (KUM0 - GOK - 40), 1, 1, ['#ffd23f', '#ff7fb6', '#36e5d3', '#b48cff'][i % 4]);   // çiçekler
      // dükkânların arkası: çit + çalılık
      for (let x = 0; x < DW; x += 3) R(x, CEPHE - 30 + Math.round(Math.sin(x / 9) * 2), 3, 30, x % 6 ? '#1f4438' : '#1a3a30');
      // dükkânlar
      for (const d of this.dukkanlar) this._dukkanCiz(g, d, r);
      // teraslar
      this._terasCiz(g, r);
      // tahta gezinti yolu
      const bos = (x, y) => Math.hypot((x - ATES.x) / 104, (y - ATES.y - 2) / 62) < 1 || Math.hypot((x - MEYDAN.x) / 150, (y - MEYDAN.y - 8) / 122) < 1
        || Math.abs(x - MEYDAN.x) < 14 || Math.abs(x - ATES.x - 78) < 12 && y < 360 || Math.abs(x - 1024) < 12 && y < EKR.y || x > EKR.x - 50 && x < EKR.x + EKR.w + 50 && y > EKR.y - 10 && y < 485;
      for (let i = 0; i < 260; i++) {
        const x = Math.round(6 + r() * (DW - 12)), y = Math.round(PROM1 + 8 + r() * (KUM0 - PROM1 - 16)); if (bos(x, y)) continue;
        const buyuk = r() < 0.3, n = buyuk ? 5 + Math.floor(r() * 3) : 3;
        for (let j = 0; j < n; j++) { const bx = x + j * 2 - n, bh = (buyuk ? 4 : 2) + Math.floor(r() * 3) + (j === (n >> 1) ? 2 : 0); R(bx, y - bh, 1, bh, ['#2f6a52', '#3a7a5e', '#245040'][(i + j) % 3]); R(bx, y - bh, 1, 1, '#4e9070'); }
        if (buyuk && r() < 0.35) R(x - 1, y - 8, 2, 2, ['#ffd23f', '#ff9fc4', '#f2f5f7'][i % 3]);
      }
      this._tahtaYol(g, 0, PROM0, DW, PROM1 - PROM0, 'yatay', r);
      // yan yollar: meydana, kampa, sinemaya, sahile
      this._tahtaYol(g, MEYDAN.x - 9, PROM1, 18, 300 - PROM1, 'dikey', r);
      this._tahtaYol(g, MEYDAN.x - 9, 520, 18, KUM0 - 520 + 6, 'dikey', r);
      this._tahtaYol(g, ATES.x + 70, PROM1, 16, 120, 'dikey', r);
      this._tahtaYol(g, 1024 - 8, PROM1, 16, EKR.y - PROM1 - 6, 'dikey', r);
      // meydan: arnavut kaldırımı
      g.save(); g.beginPath(); g.ellipse(MEYDAN.x, MEYDAN.y + 8, 140, 112, 0, 0, Math.PI * 2); g.clip();
      R(MEYDAN.x - 142, MEYDAN.y - 106, 284, 230, '#3e4458');
      for (let y = MEYDAN.y - 110; y < MEYDAN.y + 124; y += 5) for (let x = MEYDAN.x - 146 + ((y / 5) % 2) * 4; x < MEYDAN.x + 146; x += 8) { R(x, y, 7, 4, ['#4c5370', '#464c68', '#525978'][Math.floor(r() * 3)]); R(x, y + 4, 7, 1, '#363c52'); R(x + 7, y, 1, 4, '#3a4058'); }
      g.restore();
      g.strokeStyle = '#0a0f1c'; g.lineWidth = 2; g.beginPath(); g.ellipse(MEYDAN.x, MEYDAN.y + 8, 140, 112, 0, 0, Math.PI * 2); g.stroke();
      // kamp: toprak halka + taşlar
      g.fillStyle = '#2a2016'; g.beginPath(); g.ellipse(ATES.x, ATES.y + 2, 92, 52, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3a2c1e'; g.beginPath(); g.ellipse(ATES.x, ATES.y + 2, 84, 46, 0, 0, Math.PI * 2); g.fill();
      dok(ATES.x - 84, ATES.y - 44, 168, 92, ['#46362a', '#2e2218', '#4e3c2c'], 0.5);
      for (let i = 0; i < 14; i++) { const aa = i / 14 * Math.PI * 2, x = ATES.x + Math.cos(aa) * 13, y = ATES.y + 2 + Math.sin(aa) * 6; R(x - 2, y - 1, 4, 3, '#3a3844'); R(x - 1, y - 1, 2, 1, '#5a5866'); }
      R(ATES.x - 9, ATES.y - 1, 18, 5, '#2a1a12');
      // sinema zemini + ekran
      g.fillStyle = '#234a3e'; g.beginPath(); g.ellipse(1024, 420, 120, 70, 0, 0, Math.PI * 2); g.fill();
      this._ekranCerceve(g);
      // kum
      const kum = g.createLinearGradient(0, KUM0, 0, DENIZ);
      kum.addColorStop(0, '#8c7756'); kum.addColorStop(1, '#9a845e');
      g.fillStyle = kum; g.fillRect(0, KUM0, DW, DENIZ - KUM0);
      for (let x = 0; x < DW; x++) R(x, KUM0 - 2 + Math.round(Math.sin(x / 9) * 1.4 + Math.sin(x / 31) * 2), 1, 4, '#4a3d2c');
      dok(0, KUM0, DW, DENIZ - KUM0, ['#a08a64', '#7a664a', '#927d5a'], 0.6);
      for (let i = 0; i < 30; i++) R(r() * DW, KUM0 + 8 + r() * (DENIZ - KUM0 - 16), 2, 1, ['#f3e7c9', '#ff9fc4'][i % 2]);   // deniz kabukları
      R(0, DENIZ - 8, DW, 8, '#6e5c42');   // ıslak kum
      // havlular
      this.koltuklar.filter(k => k.tur === 'sahil').forEach(k => { R(k.x - 8, k.serit - 1, 17, 5, 'rgba(60,40,20,.25)'); R(k.x - 8, k.serit - 2, 16, 4, k.havlu); R(k.x - 8, k.serit - 2, 16, 1, '#ffffff66'); R(k.x - 4, k.serit - 2, 2, 4, '#ffffff44'); });
      // deniz (dalgalar canlı)
      const den = g.createLinearGradient(0, DENIZ, 0, DH);
      den.addColorStop(0, '#1f6a80'); den.addColorStop(0.3, '#164e66'); den.addColorStop(1, '#0b2c40');
      g.fillStyle = den; g.fillRect(0, DENIZ, DW, DH - DENIZ);
      R(0, DENIZ, DW, 2, '#5fb8c8');
      // dertli kayalığı
      for (const [x, y, w] of [[40, 668, 34], [70, 676, 30], [98, 669, 32], [126, 677, 30], [154, 670, 32], [182, 678, 30], [20, 662, 26], [206, 664, 22]]) {
        g.fillStyle = '#353a46'; g.beginPath(); g.ellipse(x, y, w / 2, 7, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#4a505e'; g.beginPath(); g.ellipse(x - 2, y - 2, w / 2 - 3, 4, 0, 0, Math.PI * 2); g.fill();
        R(x - w / 2 + 2, y + 5, w - 4, 2, '#242830');
        R(x - w / 2, y + 7, w, 1, '#8fd0dc');
      }
      // kamp iskelesi
      this._iskeleDikey(g, ISK.x - 11, ISK.y0 - 2, 22, ISK.y1 - ISK.y0 + 12, r);
      this._iskeleAlan = [[ISK.x - 14, ISK.y0 - 4, 28, DH - ISK.y0 + 4]];   // dalgalar bunların üstüne çizilmez (yeniden basılır)
      R(ISK.x + 9, ISK.y1 - 20, 2, 16, '#3a2616'); R(ISK.x + 7, ISK.y1 - 22, 6, 3, '#1b1b22'); R(ISK.x + 8, ISK.y1 - 21, 4, 1, '#ffd27a');   // fener direği
      // iskele tabelası
      R(ISK.x - 21, ISK.y0 - 10, 2, 10, '#1e140e'); R(ISK.x - 35, ISK.y0 - 21, 31, 12, '#0a0f1c'); R(ISK.x - 34, ISK.y0 - 20, 29, 10, '#1a1230'); yaz(g, 'İSKELE', ISK.x - 31, ISK.y0 - 17, '#36e5d3');

      // ---- İSKELE SAHNESİ (ayrı bölge)
      R(IX - 40, 0, 40, DH, '#0b1220');
      const uf = GOK + 16;
      for (let x = IX; x < TW; x++) {   // uzak adalar
        const y = uf - 3 - Math.max(0, Math.round(Math.sin((x - IX) / 50) * 8 + Math.sin((x - IX) / 17) * 2 - 3));
        R(x, y, 1, uf - y + 2, '#3e5a68');
      }
      const den2 = g.createLinearGradient(0, uf, 0, DH);
      den2.addColorStop(0, '#2a7e94'); den2.addColorStop(0.25, '#1c5e78'); den2.addColorStop(1, '#0b2c40');
      g.fillStyle = den2; g.fillRect(IX, uf, IW, DH - uf);
      R(IX, uf, IW, 1, '#8fd0dc');
      // deniz feneri adacığı
      g.fillStyle = '#3e434e'; g.beginPath(); g.ellipse(IX + 690, 172, 46, 12, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#555a66'; g.beginPath(); g.ellipse(IX + 686, 168, 38, 8, 0, 0, Math.PI * 2); g.fill();
      for (let y = 0; y < 44; y++) { const w = 12 - Math.floor(y / 9); R(IX + 690 - w / 2, 166 - y, w, 1, Math.floor(y / 8) % 2 ? '#d8384c' : '#f2f2ee'); }
      R(IX + 684, 118, 12, 6, '#1b1b22'); R(IX + 686, 119, 8, 4, '#ffe9a8'); R(IX + 683, 116, 14, 2, '#3a3a44');
      // iskele kolları
      for (const o of KOLLAR) {
        this._iskeleDikey(g, o.x - 14, o.ty - 4, 28, ALT - o.ty + 8, r);
        this._iskeleYatay(g, o.x - 78, o.ty - 14, 156, 28, r);
        this._iskeleAlan.push([o.x - 17, o.ty - 4, 34, ALT - o.ty + 10], [o.x - 81, o.ty - 17, 162, 34]);
      }
      this._iskeleYatay(g, IX + 36, ALT - 13, IW - 72, 30, r);
      this._iskeleAlan.push([IX + 33, ALT - 16, IW - 66, DH - ALT + 16]);
      // tabela
      R(GIRIS.x - 2, ALT - 16, 3, 8, '#1e140e'); R(GIRIS.x - 16, ALT - 30, 32, 14, '#0a0f1c'); R(GIRIS.x - 15, ALT - 29, 30, 12, '#1a1230'); R(GIRIS.x - 8, ALT - 25, 11, 4, '#36e5d3'); R(GIRIS.x - 7, ALT - 26, 8, 6, '#36e5d3'); R(GIRIS.x + 3, ALT - 27, 2, 8, '#36e5d3'); R(GIRIS.x + 5, ALT - 28, 2, 2, '#36e5d3'); R(GIRIS.x + 5, ALT - 20, 2, 2, '#36e5d3'); R(GIRIS.x - 5, ALT - 25, 1, 1, '#1a1230');   // balık simgesi

      // ---- takipçi sırası alanı: pirinç direkler arasında kırmızı ip + SIRA tabelası
      { const { x0, x1, y0, y1 } = SIRA, dir = (x, y) => { R(x - 1, y - 12, 3, 12, '#b8923a'); R(x - 1, y - 12, 1, 12, '#e8c870'); R(x - 2, y - 14, 5, 2, '#e8c870'); R(x - 3, y, 7, 2, '#5a4a2a'); };
        const ip = (ax, ay, bx, by) => { for (let i = 0; i <= 40; i++) { const p = i / 40, x = ax + (bx - ax) * p, y = ay + (by - ay) * p + Math.sin(p * Math.PI) * 3; R(x, y - 9, 1, 1, '#b8283c'); R(x, y - 8, 1, 1, '#7a1a28'); } };
        const kose = [[x0, y0], [x1, y0], [x1, y1], [SIRA.kapi.x + 12, y1], [SIRA.kapi.x - 12, y1], [x0, y1]];
        ip(x0, y0, x1, y0); ip(x1, y0, x1, y1); ip(x1, y1, SIRA.kapi.x + 12, y1); ip(SIRA.kapi.x - 12, y1, x0, y1); ip(x0, y1, x0, y0);
        for (const [x, y] of kose) dir(x, y);
        R(x0 + 18, y0 - 30, 2, 18, '#5e3c22'); R(x0 + 2, y0 - 42, 34, 14, '#0a0f1c'); R(x0 + 3, y0 - 41, 32, 12, '#1a1230'); yaz(g, 'SIRA', x0 + 11, y0 - 38, '#ffd23f'); }
      if (this.kar) this._karOrtusu(g);
      this.arka = a;
    }
    /** Hava: true = karlı, false = normal. Seçim saklanır, arka plan yeniden çizilir. */
    hava(kar) {
      if (kar == null) return this.kar;
      this.kar = !!kar; try { localStorage.setItem('yo_kamp_kar', this.kar ? '1' : '0'); } catch (e) {}
      this._arkaPlan(); return this.kar;
    }
    _karOrtusu(g) {
      // çimen/tepeler → kar; deniz → kış denizi; kum → karla karışık; ahşap/taş → hafif serpinti. Dükkân cepheleri, ateş halkası, perde korunur.
      const im = g.getImageData(0, 0, TW, DH), d = im.data;
      const koru = (x, y) => {
        for (const k of this.dukkanlar) if (x >= k.x0 - 1 && x <= k.x1 + 12 && y >= k.ust + (k.tur === 'cay' ? 6 : 0) && y < CEPHE) return true;   // cephe
        if (Math.hypot((x - ATES.x) / 92, (y - ATES.y - 2) / 52) < 1) return true;
        if (x >= GIRIS.x - 16 && x < GIRIS.x + 16 && y >= ALT - 30 && y < ALT - 16 || x >= ISK.x - 35 && x < ISK.x - 4 && y >= ISK.y0 - 21 && y < ISK.y0 - 9) return true;   // tabelalar
        return x >= EKR.x - 3 && x <= EKR.x + EKR.w + 3 && y >= EKR.y - 3 && y <= EKR.y + EKR.h + 3;
      };
      const iskele = (x, y) => (this._iskeleAlan || []).some(([ax, ay, w, h]) => x >= ax && x < ax + w && y >= ay && y < ay + h);
      for (let y = 0; y < DH; y++) for (let x = 0; x < TW; x++) {
        const i = (y * TW + x) * 4; if (!d[i + 3]) continue;
        const r = d[i], gg = d[i + 1], b = d[i + 2], L = (r + gg + b) / 3, h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
        if (koru(x, y)) continue;
        if (gg > r + 6 && gg >= b - 12 && !iskele(x, y)) {   // çimen, çalı zemini, tepeler
          const v = Math.min(250, 205 + (L - 60) * 0.35 + (h % 7)), uzak = y < CEPHE ? 22 : 0;
          d[i] = v - 8 - uzak; d[i + 1] = v - 2 - uzak; d[i + 2] = Math.min(255, v + 10 - uzak * 0.6);
        } else if (b > r + 25 && b >= gg - 6 && !iskele(x, y)) {   // deniz: daha gri ve soğuk
          d[i] = r * 0.7 + L * 0.3 + 8; d[i + 1] = gg * 0.7 + L * 0.3 + 6; d[i + 2] = b * 0.78 + L * 0.22 + 4;
        } else {
          const kum = x < DW && y >= KUM0 - 2 && y < DENIZ - 2, m = kum ? 0.72 : iskele(x, y) ? 0.3 : 0.22;
          const sp = h % 100 < (kum ? 3 : 2);
          d[i] = sp ? 236 : r + (232 - r) * m; d[i + 1] = sp ? 242 : gg + (238 - gg) * m; d[i + 2] = sp ? 250 : b + (248 - b) * m;
        }
      }
      g.putImageData(im, 0, 0);
      // çatılarda kar
      const K = '#e9eff7', KG = '#c8d2e0', P = pts => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); g.fill(); };
      for (const dk of this.dukkanlar) {
        const x0 = dk.x0, x1 = dk.x1, w = x1 - x0, ust = dk.ust, DX = 12, DY = 7;
        g.fillStyle = K;
        if (dk.tur === 'kafe') { P([[x0 - 3, ust - 6], [x0 - 3 + DX, ust - 6 - DY], [x1 + 3 + DX, ust - 6 - DY], [x1 + 3, ust - 6]]); g.fillStyle = KG; g.fillRect(x0 - 3, ust - 6, w + 6, 2); }
        else if (dk.tur === 'pub') { const cat = ust - 26; P([[x0 + w / 2, cat], [x0 + w / 2 + DX, cat - DY], [x1 + 6 + DX, ust + 2 - DY], [x1 + 6, ust + 2]]);
          g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 - 6, ust + 1); g.lineTo(x0 + w / 2, cat + 1); g.lineTo(x1 + 6, ust + 1); g.stroke(); }
        else { const cat = ust - 14; P([[x0 - 4, cat], [x1 + 4, cat], [x1 + 8, cat + 6], [x0 - 8, cat + 6]]); P([[x1 + 4, cat], [x1 + 4 + DX, cat - DY], [x1 + 12 + DX, ust + 6 - DY], [x1 + 12, ust + 6]]);
          g.fillStyle = KG; for (let x = x0 - 8; x < x1 + 8; x += 7) g.fillRect(x, cat + 6, 3, 1 + ((x / 7) % 3)); }   // saçaktan sarkan kar
      }
    }

    _dukkanCiz(g, d, r) {
      const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      const x0 = d.x0, x1 = d.x1, w = x1 - x0, ust = d.ust, DX = 12, DY = 7;
      // zemin gölgesi (ışık sol üstten)
      g.fillStyle = 'rgba(20,40,20,.28)'; g.beginPath(); g.moveTo(x1, CEPHE); g.lineTo(x1 + DX + 10, CEPHE - DY + 2); g.lineTo(x1 + DX + 14, CEPHE + 6); g.lineTo(x0 + 6, CEPHE + 6); g.closePath(); g.fill();
      const yan = (renk, ust2 = ust) => { g.fillStyle = renk; g.beginPath(); g.moveTo(x1, ust2); g.lineTo(x1 + DX, ust2 - DY); g.lineTo(x1 + DX, CEPHE - DY); g.lineTo(x1, CEPHE); g.closePath(); g.fill(); };
      const pencereKaydet = (x, y, ww, hh) => this.pencereler.push({ x, y, w: ww, h: hh });
      if (d.tur === 'kafe') {
        // pastel cephe, düz çatı + korkuluk, çizgili tente, büyük vitrin (camda asılı bayrak)
        yan('#2a1822');
        R(x0 - 3, ust - 7, w + 6, CEPHE - ust + 7, '#0a0f1c');
        g.fillStyle = '#4a2c3a'; g.beginPath(); g.moveTo(x0 - 2, ust - 6); g.lineTo(x0 - 2 + DX, ust - 6 - DY); g.lineTo(x1 + 2 + DX, ust - 6 - DY); g.lineTo(x1 + 2, ust - 6); g.closePath(); g.fill();   // çatı üstü
        R(x0 - 2, ust - 6, w + 4, 6, '#d8384c'); R(x0 - 2, ust - 6, w + 4, 1, '#ff6a7d');
        const cep = g.createLinearGradient(0, ust, 0, CEPHE); cep.addColorStop(0, '#4a2c3a'); cep.addColorStop(1, '#3a2230');
        g.fillStyle = cep; g.fillRect(x0, ust, w, CEPHE - ust);
        for (let y = ust + 3; y < CEPHE; y += 4) R(x0, y, w, 1, 'rgba(0,0,0,.16)');
        R(x0, CEPHE - 10, w, 10, '#2a1820'); R(x0, CEPHE - 10, w, 1, '#5a3446');   // alt kaplama
        // vitrinler
        const vy = ust + 34, vh = CEPHE - 12 - vy;
        for (const [vx, vw] of [[x0 + 12, 70], [x1 - 82, 70]]) {
          R(vx - 2, vy - 2, vw + 4, vh + 4, '#0a0f1c'); R(vx, vy, vw, vh, '#e0a050');
          const cam = g.createLinearGradient(vx, vy, vx + vw, vy + vh); cam.addColorStop(0, '#ffd27a'); cam.addColorStop(1, '#e0a050');
          g.fillStyle = cam; g.fillRect(vx, vy, vw, vh);
          for (let i = 0; i < 3; i++) R(vx + 8 + i * 9, vy + 2, 2, vh - 4, 'rgba(255,240,192,.4)');
          R(vx + Math.floor(vw / 2), vy, 1, vh, '#7a4a2a'); R(vx, vy + Math.floor(vh / 2), vw, 1, '#7a4a2a');
          pencereKaydet(vx, vy, vw, vh);
        }
        // kapı
        const kx = x0 + w / 2 - 9; R(kx - 2, vy - 4, 22, CEPHE - vy + 4, '#0a0f1c'); R(kx, vy - 2, 18, CEPHE - vy + 2, '#4a2c1a'); R(kx + 2, vy, 6, CEPHE - vy - 6, '#e8b860'); R(kx + 10, vy, 6, CEPHE - vy - 6, '#e8b860'); R(kx + 8, vy + 16, 2, 3, '#ffd23f');
        pencereKaydet(kx, vy - 2, 18, CEPHE - vy - 2);
        // tente (çizgili, 3B)
        const ty = vy - 14;
        for (let x = x0 - 3; x < x1 + 3; x += 6) { const c1 = ((x - x0) / 6 | 0) % 2 ? '#f6f1e8' : '#d8384c', c2 = ((x - x0) / 6 | 0) % 2 ? '#d7cfc2' : '#a82a3a'; R(x, ty, 6, 7, c1); R(x, ty + 7, 6, 3, c2); R(x + 1, ty + 10, 4, 1, c2); }
        R(x0 - 3, ty - 1, w + 6, 1, '#7a1f2a'); R(x0 - 3, ty + 11, w + 6, 2, 'rgba(0,0,0,.18)');
        // tabela
        const tw = yaziW(d.ad) * 2 + 18, tx = Math.round(x0 + w / 2 - tw / 2);
        R(tx - 2, ust + 2, tw + 4, 17, '#0a0f1c'); R(tx, ust + 4, tw, 13, '#1a1230');
        this._buyukYaz(g, d.ad, tx + 14, ust + 6, '#ff7fb6');
        R(tx + 4, ust + 8, 5, 5, '#f2f5f7'); R(tx + 9, ust + 9, 2, 2, '#f2f5f7'); R(tx + 5, ust + 8, 3, 1, '#6b3a1f');   // fincan simgesi
      } else if (d.tur === 'pub') {
        // ahşap karkas, kiremit beşik çatı, asma tabela, çatıda bayrak direği
        const cat = ust - 26;
        yan('#22160e');
        // beşik çatı (ön üçgen + yan yüzey)
        g.fillStyle = '#4a2220'; g.beginPath(); g.moveTo(x0 - 6, ust + 2); g.lineTo(x0 + w / 2, cat); g.lineTo(x0 + w / 2 + DX, cat - DY); g.lineTo(x1 + 6 + DX, ust + 2 - DY); g.lineTo(x1 + 6, ust + 2); g.closePath(); g.fill();
        g.fillStyle = '#5e2c26'; g.beginPath(); g.moveTo(x0 - 6, ust + 2); g.lineTo(x0 + w / 2, cat); g.lineTo(x1 + 6, ust + 2); g.closePath(); g.fill();
        for (let i = 0; i < 6; i++) { const yy = ust + 2 - i * 5; g.fillStyle = 'rgba(60,20,10,.35)'; g.fillRect(x0 - 6 + i * (w / 2 + 6) / 6 * 1.0, yy, w + 12 - i * (w + 12) / 6, 1); }
        R(x0 + w / 2 + 34, cat + 2, 10, 16, '#3a2a22'); R(x0 + w / 2 + 33, cat + 1, 12, 2, '#1a120e');   // baca
        const cep = g.createLinearGradient(0, ust, 0, CEPHE); cep.addColorStop(0, '#6e5e4a'); cep.addColorStop(1, '#5e5040');
        R(x0 - 1, ust - 1, w + 2, CEPHE - ust + 1, '#0a0f1c');
        g.fillStyle = cep; g.fillRect(x0, ust, w, CEPHE - ust - 26);
        R(x0, CEPHE - 26, w, 26, '#33241a');   // alt ahşap kaplama
        for (let x = x0; x < x1; x += 10) R(x, CEPHE - 26, 1, 26, '#1e140c');
        for (const xx of [x0, x0 + w * 0.25, x0 + w * 0.5, x0 + w * 0.75, x1 - 4]) R(xx, ust, 4, CEPHE - ust - 26, '#1e140c');   // karkas
        R(x0, ust, w, 3, '#1e140c'); R(x0, CEPHE - 30, w, 4, '#1e140c');
        for (let i = 0; i < 4; i++) { const xx = x0 + w * i / 4 + 4, ww = w / 4 - 4; g.strokeStyle = '#1e140c'; g.lineWidth = 2; g.beginPath(); g.moveTo(xx, ust + 3); g.lineTo(xx + ww, CEPHE - 30); g.stroke(); }
        // küçük kareli camlar
        for (const vx of [x0 + 20, x1 - 64]) {
          const vy = CEPHE - 22; R(vx - 2, vy - 2, 48, 18, '#0a0f1c'); R(vx, vy, 44, 14, '#7a4a2a');
          for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) R(vx + 1 + i * 11, vy + 1 + j * 7, 10, 6, j ? '#e0a050' : '#ffd27a');
          pencereKaydet(vx, vy, 44, 14);
        }
        const kx = x0 + w / 2 - 10; R(kx - 2, CEPHE - 32, 24, 32, '#0a0f1c'); R(kx, CEPHE - 30, 20, 30, '#4a2c1a'); R(kx + 3, CEPHE - 27, 14, 10, '#ffd27a'); R(kx + 15, CEPHE - 14, 2, 3, '#ffd23f');
        pencereKaydet(kx + 3, CEPHE - 27, 14, 10);
        // asma tabela
        const sx = x1 - 30; R(sx - 14, ust + 22, 30, 2, '#2a1810'); R(sx - 12, ust + 24, 1, 3, '#2a1810'); R(sx + 10, ust + 24, 1, 3, '#2a1810');
        R(sx - 16, ust + 27, 34, 20, '#0a0f1c'); R(sx - 14, ust + 29, 30, 16, '#1a1230');
        this._buyukYaz(g, 'PUB', sx - 11, ust + 32, '#ffd23f');
        // tabela altı köpüklü kupa
        R(x0 + 30, ust + 30, 10, 13, '#2a1810'); R(x0 + 31, ust + 33, 8, 9, '#f2b33a'); R(x0 + 31, ust + 31, 8, 3, '#fff7e6'); R(x0 + 39, ust + 35, 3, 5, '#2a1810');
      } else {
        // geleneksel çaycı: ahşap kulübe, kiremit saçak, yeşil kepenkler, raflarda ince belli bardaklar, bayrak süsü
        yan('#12262c');
        const cat = ust - 14;
        g.fillStyle = '#6e3020'; g.beginPath(); g.moveTo(x0 - 12, ust + 6); g.lineTo(x0 - 4, cat); g.lineTo(x1 + 4, cat); g.lineTo(x1 + 12, ust + 6); g.closePath(); g.fill();
        g.fillStyle = '#521f14'; g.beginPath(); g.moveTo(x1 + 4, cat); g.lineTo(x1 + 4 + DX, cat - DY); g.lineTo(x1 + 12 + DX, ust + 6 - DY); g.lineTo(x1 + 12, ust + 6); g.closePath(); g.fill();
        for (let y = cat + 2; y < ust + 6; y += 3) for (let x = x0 - 10; x < x1 + 10; x += 6) R(x + ((y / 3) % 2) * 3, y, 5, 2, (x + y) % 4 ? '#7e3a2a' : '#8a4632');   // kiremit
        R(x0 - 12, ust + 6, w + 24, 2, '#0a0f1c');
        const cep = g.createLinearGradient(0, ust, 0, CEPHE); cep.addColorStop(0, '#1d3b44'); cep.addColorStop(1, '#173038');
        R(x0 - 1, ust + 8, w + 2, CEPHE - ust - 8, '#0a0f1c');
        g.fillStyle = cep; g.fillRect(x0, ust + 8, w, CEPHE - ust - 8);
        for (let y = ust + 10; y < CEPHE; y += 5) R(x0, y, w, 1, '#132a32');   // yatay tahtalar
        // tezgâh açıklığı
        const ax = x0 + 20, ay = ust + 22, aw = w - 40, ah = 36;
        R(ax - 2, ay - 2, aw + 4, ah + 4, '#0a0f1c'); R(ax, ay, aw, ah, '#2a1e16');
        this.pencereler.push({ x: ax, y: ay, w: aw, h: ah, acik: true });   // açık tezgâh: düz ışık kutusu basılmaz, gece tonu uygulanmaz
        this._cayAcik = { x: ax, y: ay, w: aw, h: ah };
        this._portreYer = { x: Math.round(ax + aw / 2 + 13), y: ay + 3 };   // çaycı dayının hemen sağ arkasındaki duvar
        for (let y = ay + 3; y < ay + ah - 8; y += 5) R(ax, y, aw, 1, '#251a12');   // arka duvar tahtası
        R(ax + 10, ay + 6, 16, 11, '#0a0f1c'); R(ax + 11, ay + 7, 14, 9, '#e8dcc0'); R(ax + 13, ay + 9, 10, 1, '#6b4a2b'); R(ax + 13, ay + 12, 7, 1, '#6b4a2b');   // duvarda eski fotoğraf
        this._cayciDayi(g, Math.round(ax + aw / 2 - 6), ay + ah - 8);
        R(ax, ay + ah - 8, aw, 8, '#4a3424'); R(ax, ay + ah - 8, aw, 1, '#6e5038');   // tezgâh
        // semaver (tezgâhta)
        const sx = ax + aw - 26, sy = ay + ah - 8;
        R(sx, sy - 16, 12, 16, '#c9a23a'); R(sx + 1, sy - 15, 4, 14, '#f2d27a'); R(sx + 2, sy - 20, 8, 4, '#c9a23a'); R(sx + 4, sy - 23, 4, 3, '#a8822a'); R(sx + 12, sy - 9, 4, 2, '#a8822a');
        R(sx - 8, sy - 6, 7, 6, '#e8e8e0'); R(sx - 7, sy - 5, 5, 2, '#c0461f');   // demlik
        // yeşil kepenkler
        for (const kx of [ax - 14, ax + aw + 2]) { R(kx, ay, 12, ah, '#1f9e93'); for (let y = ay + 2; y < ay + ah; y += 3) R(kx + 1, y, 10, 1, '#177a72'); }
        // tabela
        const tw = yaziW(d.ad) * 2 + 8, tx = Math.round(x0 + w / 2 - tw / 2);
        R(tx - 3, ust + 3, tw + 6, 19, '#0a0f1c'); R(tx - 1, ust + 5, tw + 2, 15, '#1a1230');
        this._buyukYaz(g, d.ad, tx + 4, ust + 7, '#36e5d3');
        // kapı
        R(x1 - 16, ust + 60, 12, CEPHE - ust - 60, '#0a0f1c'); R(x1 - 14, ust + 62, 8, CEPHE - ust - 62, '#4a2c1a');
      }
    }
    _cayciDayi(g, x, ty) {   // tezgâh arkasında, kasketli, bıyıklı, yelekli geleneksel çaycı (ty: tezgâh üstü)
      const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
      R(x - 8, ty - 13, 16, 13, '#e8e4da'); R(x - 8, ty - 13, 4, 13, '#2a2a30'); R(x + 4, ty - 13, 4, 13, '#2a2a30');   // gömlek + yelek
      R(x - 1, ty - 12, 2, 3, '#7a1f2a');   // ince kravat/yaka
      R(x - 11, ty - 6, 4, 6, '#e8e4da'); R(x + 7, ty - 6, 4, 6, '#e8e4da'); R(x - 11, ty - 2, 4, 2, '#d9a27a'); R(x + 7, ty - 2, 4, 2, '#d9a27a');   // kollar tezgâhta
      R(x - 4, ty - 22, 9, 9, '#d9a27a'); R(x - 4, ty - 22, 2, 9, '#c48a64');   // yüz
      R(x - 3, ty - 19, 1, 1, '#1b1b22'); R(x + 2, ty - 19, 1, 1, '#1b1b22'); R(x - 3, ty - 16, 7, 2, '#3a2a20'); R(x + 3, ty - 15, 1, 1, '#3a2a20');   // gözler + pala bıyık
      R(x - 5, ty - 19, 1, 3, '#b0aaa0'); R(x + 5, ty - 19, 1, 3, '#b0aaa0');   // kır favori
      R(x - 5, ty - 25, 11, 4, '#4a4a52'); R(x - 6, ty - 22, 13, 1, '#3a3a42'); R(x + 4, ty - 22, 4, 1, '#3a3a42');   // kasket + siperlik
      R(x - 7, ty - 3, 3, 3, '#e9f3f6'); R(x - 7, ty - 2, 3, 1, '#c0461f');   // elinin yanında bir bardak çay
    }
    _ceyBardak(g, x, y) {   // ince belli çay bardağı (raf için)
      g.fillStyle = '#e9f3f6'; g.fillRect(x, y, 3, 1);
      g.fillStyle = '#c0461f'; g.fillRect(x, y + 1, 3, 1); g.fillRect(x + 1, y + 2, 1, 1); g.fillRect(x, y + 3, 3, 1);
      g.fillStyle = '#e9f3f6'; g.fillRect(x - 1, y + 4, 5, 1);
    }
    _buyukYaz(g, s, x, y, renk) {   // 2x büyütülmüş 3x5 yazı
      const t = document.createElement('canvas'); t.width = yaziW(s) + 1; t.height = 7; const tg = t.getContext('2d');
      yaz(tg, s, 0, 0, renk); g.imageSmoothingEnabled = false; g.drawImage(t, x, y, t.width * 2, t.height * 2);
    }
    _terasCiz(g, r) {
      const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      // üç dükkânın avlusu aynı düzende: cephe dibinde gölge, şaşırtmalı taş döşeme, önde bordür; renk tonu dükkâna göre
      const TON = { kafe: [['#5a4650', '#544250', '#604c58'], '#3a2c36'], pub: [['#5c4c3c', '#564636', '#625040'], '#3a2e22'], cay: [['#4e5a5e', '#48545a', '#56626a'], '#323c40'] };
      for (const d of this.dukkanlar) {
        const [renk, derz] = TON[d.tur], x0 = d.x0 - 10, x1 = d.x1 + (d.tur === 'pub' ? 32 : 10), y0 = CEPHE, y1 = PROM0 - 3;
        R(x0, y0, x1 - x0, y1 - y0, derz);
        for (let y = y0, sira = 0; y < y1; y += 8, sira++) for (let x = x0 - (sira % 2) * 7; x < x1; x += 14) {
          const xa = Math.max(x0, x + 1), xb = Math.min(x1, x + 14); if (xb <= xa) continue;
          R(xa, y + 1, xb - xa, Math.min(7, y1 - y - 1), renk[Math.floor(r() * 3)]); R(xa, y + 1, xb - xa, 1, 'rgba(255,255,255,.06)');
        }
        R(x0, y0, x1 - x0, 4, 'rgba(0,0,0,.22)');            // cephe gölgesi
        R(x0 - 2, y0, 2, y1 - y0 + 3, '#2a2a30'); R(x1, y0, 2, y1 - y0 + 3, '#2a2a30');   // yan bordür
        R(x0 - 2, y1, x1 - x0 + 4, 1, '#8a8a92'); R(x0 - 2, y1 + 1, x1 - x0 + 4, 2, '#3a3a42');   // ön bordür
      }
    }
    _tahtaYol(g, x0, y0, w, h, yon, r) {
      const R = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
      R(x0, y0 + h, w, 2, 'rgba(30,40,20,.3)');   // gölge
      if (yon === 'yatay') {
        for (let x = x0; x < x0 + w; x += 5) { R(x, y0, 5, h, ['#5e4634', '#56402f', '#664c38'][Math.floor(r() * 3)]); R(x + 4, y0, 1, h, '#3a281c'); if (r() < 0.3) R(x + 1, y0 + 2 + r() * (h - 4), 2, 1, '#4a3626'); }
        R(x0, y0, w, 1, '#7a5e46'); R(x0, y0 + h - 1, w, 1, '#1e140e');
      } else {
        for (let y = y0; y < y0 + h; y += 4) { R(x0, y, w, 4, ['#5e4634', '#56402f', '#664c38'][Math.floor(r() * 3)]); R(x0, y + 3, w, 1, '#3a281c'); }
        R(x0, y0, 1, h, '#7a5e46'); R(x0 + w - 1, y0, 1, h, '#1e140e');
      }
    }
    _iskeleDikey(g, x, y, w, h, r) {
      const R = (xx, yy, ww, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(xx), Math.round(yy), Math.round(ww), Math.round(hh)); };
      for (let yy = y + 8; yy < y + h; yy += 18) { R(x - 1, yy, 3, 10, '#1e140e'); R(x + w - 2, yy, 3, 10, '#1e140e'); R(x - 2, yy + 9, 5, 1, '#8fd0dc'); R(x + w - 3, yy + 9, 5, 1, '#8fd0dc'); }
      R(x + 2, y + 3, w, h, 'rgba(10,40,70,.35)');
      for (let yy = y; yy < y + h; yy += 4) { R(x, yy, w, 4, ['#5e4634', '#56402f', '#664c38'][Math.floor(r() * 3)]); R(x, yy + 3, w, 1, '#2e2016'); }
      R(x, y, 1, h, '#7a5e46'); R(x + w - 1, y, 1, h, '#2e2016');
    }
    _iskeleYatay(g, x, y, w, h, r) {
      const R = (xx, yy, ww, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(xx), Math.round(yy), Math.round(ww), Math.round(hh)); };
      R(x + 2, y + 3, w, h, 'rgba(10,40,70,.35)');
      for (let xx = x; xx < x + w; xx += 5) { R(xx, y, 5, h, ['#5e4634', '#56402f', '#664c38'][Math.floor(r() * 3)]); R(xx + 4, y, 1, h, '#2e2016'); }
      R(x, y, w, 1, '#7a5e46'); R(x, y + h - 1, w, 1, '#2e2016');
      for (let xx = x + 6; xx < x + w; xx += 24) R(xx, y + h, 3, 6, '#1e140e');
    }
    _ekranCerceve(g) {
      const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      const { x, y, w, h } = EKR;
      R(x + 14, y + h + 4, 4, 38, '#2b3145'); R(x + w - 18, y + h + 4, 4, 38, '#2b3145'); R(x + 10, y + h + 40, 12, 3, '#1b2030'); R(x + w - 22, y + h + 40, 12, 3, '#1b2030');
      R(x - 5 + 4, y - 5 + 4, w + 10, h + 12, 'rgba(0,0,0,.25)');   // gölge
      R(x - 5, y - 5, w + 10, h + 12, '#1b2030'); R(x - 4, y - 4, w + 8, h + 10, '#2c3550');
      R(x - 4, y - 4, w + 8, 1, '#36e5d3'); R(x - 4, y + h + 5, w + 8, 1, '#36e5d3');
      R(x - 1, y - 1, w + 2, h + 2, '#0a0f1c');
      // hoparlörler
      for (const sx of [x - 20, x + w + 8]) { R(sx, y + 20, 12, 30, '#1b2030'); R(sx + 1, y + 21, 10, 28, '#2c3550'); R(sx + 3, y + 26, 6, 6, '#141826'); R(sx + 3, y + 38, 6, 6, '#141826'); R(sx + 5, y + 50, 2, 26, '#2b3145'); }
    }

    // ================================================================ çizim: canlı katmanlar
    _gorunurAlan() { const k = this.kam; return { x0: k.x, y0: k.y, x1: k.x + this.c.width / k.z, y1: k.y + this.c.height / k.z }; }
    _gorunmez(k) { const g = this._ga; return k.x < g.x0 - 30 || k.x > g.x1 + 30 || k.serit < g.y0 - 8 || k.serit > g.y1 + 40; }

    _ciz(now) {
      const k = this.kam; this._kameraTakip(now); this._kameraSinirla();
      this.s = k.z; this.ox = -Math.round(k.x * k.z); this.oy = -Math.round(k.y * k.z);
      if (this._sarsBit && performance.now() < this._sarsBit && !this.azHareket) { const a = performance.now() / 23; this.ox += Math.round(Math.sin(a) * 2 * (this.dpr || 1)); this.oy += Math.round(Math.cos(a * 1.3) * 2 * (this.dpr || 1)); }   // dayakta hafif sarsıntı
      this.yaziS = Math.min(k.z, 2.4 * (this.dpr || 1));
      this._ga = this._gorunurAlan();
      this._gd = this.gunDurumu();
      this._ton = this._tonHesap(this._gd);
      this._kediGuncelle(now);
      super._ciz(now);
      this._hudCiz(now);
    }

    _portreCiz(c) {
      const p = this._portreYer, ga = this._ga; if (!p || !ga || p.x > ga.x1 || p.x + 14 < ga.x0 || p.y > ga.y1 || p.y + 17 < ga.y0) return;
      if (!this._portreC) this._portreC = portreUret();
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(p.x + 1, p.y + 1, 14, 17);   // duvara düşen gölge
      c.drawImage(this._portreC, p.x, p.y, 14, 17);
    }
    _canliZemin(now) {
      this._portreCiz(this.ctx);
      const c = this.ctx, az = this.azHareket, t = az ? 0 : now / 1000, T = this.ortakZaman(), ga = this._ga, gd = this._gd, ton = this._ton;
      // gökyüzü (tonla çarpılacağı için telafili renk)
      const gun = this.kar ? { u: [118, 146, 176], a: [200, 212, 224] } : { u: [78, 132, 178], a: [168, 200, 214] }, gece = { u: [6, 9, 26], a: [26, 36, 78] }, alt = { u: [74, 92, 170], a: [255, 156, 110] };
      let u = karis(gun.u, gece.u, gd.gece), a2 = karis(gun.a, gece.a, gd.gece);
      u = karis(u, alt.u, gd.altin * 0.6); a2 = karis(a2, alt.a, gd.altin * 0.85);
      const telafi = v => v.map((x, i) => Math.min(255, x * 255 / Math.max(30, ton[i])));
      const gk = c.createLinearGradient(0, 0, 0, GOK + 18); gk.addColorStop(0, rgb(telafi(u))); gk.addColorStop(1, rgb(telafi(a2)));
      c.fillStyle = gk;
      if (ga.x0 < DW) c.fillRect(Math.max(0, ga.x0 - 2), 0, Math.min(DW, ga.x1 + 2) - Math.max(0, ga.x0 - 2), GOK + 2);
      if (ga.x1 > IX) c.fillRect(Math.max(IX, ga.x0 - 2), 0, Math.min(TW, ga.x1 + 2) - Math.max(IX, ga.x0 - 2), GOK + 16);
      // bulutlar (gündüz belirgin, gece silik)
      c.globalAlpha = 0.25 + 0.6 * gd.isik;
      for (const b of this.bulutlar) {
        const x = ((b.x + (az ? 0 : T / 1000 * b.hiz)) % (TW + 120)) - 60;
        if (x + b.w < ga.x0 || x > ga.x1) continue;
        c.fillStyle = rgb(telafi(karis([255, 255, 255], [255, 210, 190], gd.altin * 0.6)));
        c.fillRect(Math.round(x), Math.round(b.y), Math.round(b.w), 5); c.fillRect(Math.round(x + b.w * 0.15), Math.round(b.y - 3), Math.round(b.w * 0.45), 4); c.fillRect(Math.round(x + b.w * 0.5), Math.round(b.y - 5), Math.round(b.w * 0.3), 6);
        c.fillStyle = rgb(telafi(karis([210, 225, 235], [200, 160, 170], gd.altin * 0.6))); c.fillRect(Math.round(x + 2), Math.round(b.y + 4), Math.round(b.w - 4), 1);
      }
      c.globalAlpha = 1;
      // deniz dalgaları (görünür kısım)
      this._dalgalar(c, t, 0, DENIZ + 3, DW, DH, ga);
      this._dalgalar(c, t, IX, GOK + 18, TW, DH, ga);
      // kıyı köpüğü
      if (ga.y1 > DENIZ - 4 && ga.x0 < DW) {
        c.fillStyle = 'rgba(240,252,255,.75)';
        for (let x = Math.max(0, Math.floor(ga.x0)); x < Math.min(DW, ga.x1); x += 2) { const yy = DENIZ + Math.round(Math.sin(t * 0.9 + x / 22) * 1.6 + Math.sin(t * 1.7 + x / 9) * 0.6); c.fillRect(x, yy, 2, 1); }
      }
      if (this._siraFazla && ga.x1 > SIRA.x0 && ga.x0 < SIRA.x1 + 40) yaz(c, '+' + this._siraFazla, SIRA.x0 + 38, SIRA.y0 - 38, '#ffd23f');   // sırada 12'den fazla kişi
      // iskeleler suyun üstünde kalsın: dalga ve köpük çizgilerinin üstüne arka plandan yeniden bas
      if (this._iskeleAlan && this.arka) for (const [x, y, w, h] of this._iskeleAlan) {
        if (x > ga.x1 || x + w < ga.x0 || y > ga.y1 || y + h < ga.y0) continue;
        const yy = Math.max(0, y), hh = Math.min(DH, y + h) - yy; if (hh > 0) c.drawImage(this.arka, x, yy, w, hh, x, yy, w, hh);
      }
      // tek bayrak: kafe ile pub arasında, uzak tepede (küçük, puslu, hafif dalgalanır)
      if (ga.x0 < 348 && ga.x1 > 324 && ga.y0 < GOK + 10) {
        // gök dolgusu GOK+2'ye kadar iner; kaide görünen ufuk çizgisine (tepeye) otursun
        c.globalAlpha = 0.9; direkBayrakCiz(c, 330, GOK + 3, az ? 0 : t, this.s || 1); c.globalAlpha = 1;
      }
      // iskele sahnesi: tekneler, şamandıralar, deniz feneri ışığı
      if (ga.x1 > IX) this._iskeleCanli(c, t, T, az);
      // martılar (gündüz)
      if (gd.isik > 0.2) for (let i = 0; i < 3; i++) {
        const per = 26000 + i * 7000, mp = ((T + i * 9000) % per) / per, bx = i === 2 ? IX : 0, bw = i === 2 ? IW : DW;
        const x = Math.round(bx + bw + 10 - (bw + 30) * mp), y = Math.round((i === 2 ? 140 : 90 + i * 40) + Math.sin(mp * 9 + i) * 6), kanat = Math.floor(T / 220 + i) % 2;
        c.fillStyle = '#f7f9fa'; c.fillRect(x, y, 3, 1);
        if (kanat) { c.fillRect(x - 3, y - 1, 3, 1); c.fillRect(x + 3, y - 1, 3, 1); c.fillRect(x - 4, y - 2, 1, 1); c.fillRect(x + 6, y - 2, 1, 1); }
        else { c.fillRect(x - 3, y + 1, 3, 1); c.fillRect(x + 3, y + 1, 3, 1); }
        c.fillStyle = '#ffb02e'; c.fillRect(x - 1, y, 1, 1);
      }
      // ateş kıvılcımları
      if (!az) for (let i = 0; i < 10; i++) {
        const per = 1.6 + (i % 4) * 0.35, p = ((t + i * 0.37) % per) / per;
        c.globalAlpha = 1 - p; c.fillStyle = p < 0.4 ? '#ffd23f' : '#ff8a2a';
        c.fillRect(Math.round(ATES.x + Math.sin(i * 2.3 + p * 5) * (4 + p * 6)), Math.round(ATES.y - 16 - p * 44), 1, 1);
      }
      c.globalAlpha = 1;
      // kamp ışık zinciri (çadırlar arasında)
      const x0 = 132, y0 = 330, x1 = 372, y1 = 333;
      for (let i = 0; i <= 40; i++) {
        const p = i / 40, x = Math.round(x0 + (x1 - x0) * p), y = Math.round(y0 + (y1 - y0) * p + Math.sin(p * Math.PI) * 14);
        c.fillStyle = '#2a2a33'; c.fillRect(x, y, 1, 1);
        if (i % 4 === 2) { c.fillStyle = ['#ffd23f', '#ff7fb6', '#36e5d3', '#7bf04a'][(i / 4 | 0) % 4]; c.fillRect(x, y + 1, 1, 2); }
      }
    }

    _dalgalar(c, t, x0, y0, x1, y1, ga) {
      const ax0 = Math.max(x0, ga.x0 - 4), ax1 = Math.min(x1, ga.x1 + 4), ay0 = Math.max(y0, ga.y0 - 4), ay1 = Math.min(y1, ga.y1 + 4);
      if (ax1 <= ax0 || ay1 <= ay0) return;
      for (let y = y0 + Math.ceil((ay0 - y0) / 7) * 7, i = 0; y < ay1; y += 7, i++) {
        const sat = Math.round((y - y0) / 7), uzak = 1 - (y - y0) / (y1 - y0);
        c.fillStyle = sat % 2 ? 'rgba(220,248,255,.32)' : 'rgba(170,230,245,.22)';
        const ad = 26 + (sat % 3) * 6, kay = (t * (5 + (sat % 4) * 2) + sat * 13) % ad, uz = 5 + Math.round((1 - uzak) * 5);
        for (let x = ax0 - ((ax0 - x0 - kay) % ad + ad) % ad; x < ax1; x += ad) c.fillRect(Math.round(x), y + Math.round(Math.sin(t * 1.2 + x / 30 + sat) * 1), uz, 1);
      }
    }

    _iskeleCanli(c, t, T, az) {
      // tekneler
      for (let i = 0; i < 3; i++) {
        const per = 90000 + i * 30000, p = ((T + i * 41000) % per) / per, x = Math.round(IX - 40 + (IW + 80) * p), y = 120 + i * 70 + Math.round(Math.sin(t * 1.3 + i) * 1.2);
        if (x < IX - 30 || x > TW + 30) continue;
        c.fillStyle = 'rgba(10,40,70,.25)'; c.fillRect(x - 12, y + 3, 26, 2);
        c.fillStyle = ['#d8384c', '#f2f2ee', '#1f9e93'][i]; c.fillRect(x - 11, y - 2, 22, 4); c.fillStyle = '#5e3c22'; c.fillRect(x - 9, y + 2, 18, 2);
        c.fillStyle = '#e9e2d0'; c.fillRect(x - 4, y - 8, 6, 6); c.fillStyle = '#2b4a5a'; c.fillRect(x - 3, y - 7, 2, 2);
        if (i === 1) { c.fillStyle = '#3a2616'; c.fillRect(x + 3, y - 22, 1, 20); c.fillStyle = '#f6f1e8'; for (let j = 0; j < 14; j++) c.fillRect(x + 4, y - 21 + j, Math.round(j * 0.7), 1); }
      }
      // şamandıralar
      for (const [bx, by] of [[IX + 90, 330], [IX + 380, 300], [IX + 680, 420], [IX + 400, 560]]) {
        const y = by + Math.round(Math.sin(t * 2 + bx) * 1);
        c.fillStyle = '#d8384c'; c.fillRect(bx - 2, y - 4, 5, 4); c.fillStyle = '#f2f2ee'; c.fillRect(bx - 2, y - 2, 5, 1); c.fillStyle = 'rgba(230,250,255,.6)'; c.fillRect(bx - 4, y, 9, 1);
      }
      // ara ara sıçrayan balık
      const sp = (T % 9000) / 9000;
      if (!az && sp < 0.12) {
        const p = sp / 0.12, bx = IX + 120 + (Math.floor(T / 9000) * 137) % (IW - 240), by = 360 + (Math.floor(T / 9000) * 71) % 300;
        const x = Math.round(bx + p * 14), y = Math.round(by - Math.sin(p * Math.PI) * 10);
        c.fillStyle = '#c9d4e2'; c.fillRect(x, y, 4, 2); c.fillRect(x - 1, y - 1, 1, 1); c.fillRect(x - 1, y + 2, 1, 1);
        c.fillStyle = 'rgba(230,250,255,.7)'; c.fillRect(bx - 2, by + 1, 3, 1); c.fillRect(bx + 13, by + 1, 3, 1);
      }
    }

    _ekranCiz(now) {
      const c = this.ctx, d = this.ekranDurum, az = this.azHareket, { x, y, w, h } = EKR;
      if (d.canli && this.ekranVar) {
        c.imageSmoothingEnabled = false; c.drawImage(this.ekranC, 0, 0, this.ekranC.width, this.ekranC.height, x, y, w, h);
        if (this.ekranGecis) { const tt = (now - this.ekranGecis) / 1000; if (tt < 1) { c.globalAlpha = 1 - tt; c.drawImage(this.eskiC, 0, 0, this.eskiC.width, this.eskiC.height, x, y, w, h); c.globalAlpha = 1; } else this.ekranGecis = 0; }
        c.fillStyle = 'rgba(0,0,0,.14)'; for (let yy = 1; yy < h; yy += 2) c.fillRect(x, y + yy, w, 1);
        if (az || Math.floor(now / 700) % 2) { c.fillStyle = '#ff3b5c'; c.fillRect(x + 3, y + 3, 3, 3); }
        this._yazi('CANLI', x + 8, y + 2, '#ffffff', 'rgba(0,0,0,.55)');
      } else if (d.canli) {
        const renk = ['#36e5d3', '#ffd23f', '#ff4a6a', '#7b5cff', '#7bf04a', '#3a6ff0', '#f2fbfa'], kay = az ? 0 : Math.floor(now / 120) % 7;
        for (let i = 0; i < 7; i++) { c.fillStyle = renk[(i + kay) % 7]; c.fillRect(x + Math.floor(i * w / 7), y, Math.ceil(w / 7), h); }
        this._yazi('CANLI', x + 8, y + 2, '#ffffff', 'rgba(0,0,0,.55)');
      } else {
        // yayın kapalı: kendi ürettiğimiz piksel animasyon döngüleri (telif yok, dosya yok, ses yok)
        this._tvGuncelle(now);
        c.imageSmoothingEnabled = false; c.drawImage(this.tvC, x, y, w, h);
        c.fillStyle = 'rgba(0,0,0,.12)'; for (let yy = 1; yy < h; yy += 2) c.fillRect(x, y + yy, w, 1);
        this._yazi('KAPALI', x + w - 27, y + h - 8, '#d7e6ee', 'rgba(0,0,0,.5)');
      }
    }

    _tvGuncelle(now) {
      const T = this.ortakZaman(), kare = this.azHareket ? Math.floor(T / 20000) * 1000 : Math.floor(T / 90);
      if (kare === this._tvKare) return; this._tvKare = kare;
      const g = this.tvC.getContext('2d'), W = 64, H = 36, sahne = Math.floor(T / 20000) % 4, t = this.azHareket ? 0 : T / 1000;
      const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      if (sahne === 0) {   // gün batımında yelkenli
        const gr = g.createLinearGradient(0, 0, 0, 22); gr.addColorStop(0, '#3b2a6b'); gr.addColorStop(0.6, '#e0607a'); gr.addColorStop(1, '#ffb36b'); g.fillStyle = gr; g.fillRect(0, 0, W, 22);
        g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(32, 21, 7, Math.PI, 0); g.fill();
        R(0, 22, W, 14, '#2b3f7a'); for (let i = 0; i < 12; i++) R((i * 11 + t * 6) % W, 23 + (i % 5) * 3, 4, 1, i % 2 ? '#ffb36b' : '#5a6fb0');
        const bx = (t * 4) % (W + 20) - 10; R(bx, 19, 9, 2, '#1a1a2a'); R(bx + 4, 11, 1, 8, '#1a1a2a'); for (let j = 0; j < 7; j++) R(bx + 5, 12 + j, Math.round(j * 0.6), 1, '#f2e8d8');
        for (let i = 0; i < 3; i++) { const kx = (t * 7 + i * 20) % (W + 10) - 5, ky = 6 + i * 3 + Math.round(Math.sin(t * 3 + i)); R(kx, ky, 1, 1, '#1a1a2a'); R(kx - 1, ky - 1 + (Math.floor(t * 4) % 2), 1, 1, '#1a1a2a'); R(kx + 1, ky - 1 + (Math.floor(t * 4) % 2), 1, 1, '#1a1a2a'); }
      } else if (sahne === 1) {   // yağmurlu gece şehri
        R(0, 0, W, H, '#0d1230');
        for (let i = 0; i < 10; i++) { const bx = i * 7, bh = 8 + (i * 37) % 16; R(bx, H - bh, 6, bh, '#1b2244'); for (let yy = H - bh + 2; yy < H - 1; yy += 3) for (let xx = bx + 1; xx < bx + 5; xx += 2) if (((xx * 7 + yy * 13 + Math.floor(t / 2) * (i % 3)) % 5) === 0) R(xx, yy, 1, 1, '#ffd27a'); }
        g.fillStyle = 'rgba(160,190,255,.55)'; for (let i = 0; i < 26; i++) { const rx = (i * 17 + t * 30) % (W + 8) - 4, ry = (i * 23 + t * 60) % H; g.fillRect(Math.round(rx), Math.round(ry), 1, 2); }
      } else if (sahne === 2) {   // uzay yolculuğu
        R(0, 0, W, H, '#05060f');
        for (let i = 0; i < 40; i++) { const a = i * 2.39996, p = ((t * 0.25 + i / 40) % 1), r2 = p * p * 40; R(32 + Math.cos(a) * r2, 18 + Math.sin(a) * r2 * 0.6, p > 0.6 ? 2 : 1, 1, p > 0.5 ? '#ffffff' : '#7d8ea3'); }
        g.fillStyle = '#e0913a'; g.beginPath(); g.arc(48, 11, 5, 0, Math.PI * 2); g.fill(); R(41, 11, 14, 1, '#f2d27a');
      } else {   // DAVOLTA logosu sekiyor
        R(0, 0, W, H, '#0b1220');
        const lw = 27, lh = 5, px = Math.abs(((t * 9) % (2 * (W - lw))) - (W - lw)), py = Math.abs(((t * 6) % (2 * (H - lh - 2))) - (H - lh - 2));
        const renk = ['#36e5d3', '#ffd23f', '#ff7fb6', '#7bf04a'][Math.floor(t * 9 / (W - lw) + t * 6 / (H - lh - 2)) % 4];
        yaz(g, 'DAVOLTA', Math.round(px), Math.round(py) + 1, renk);
      }
    }

    // yılbaşı ampul dizileri: kafe çatı kenarı, pub beşik çatısı, çaycı saçağı (sadece ampul pikselleri; hale/ışık lekesi yok)
    _yilbasiDiziKur() {
      const diziler = [], RENK = ['#ff4d5e', '#ffd23f', '#5be37a', '#4fb4ff', '#ffffff', '#ff8fd0'];
      const sarkik = (x0, x1, y, aralik, sark) => {   // direkler arası sarkan tel
        const n = Math.max(1, Math.round((x1 - x0) / aralik)), p = [];
        for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; for (let s = 0; s < 8; s++) { const u = s / 8; p.push([a + (b - a) * u, y + Math.sin(u * Math.PI) * sark]); } }
        p.push([x1, y]); return p;
      };
      for (const d of this.dukkanlar || []) {
        const w = d.x1 - d.x0;
        if (d.tur === 'kafe') diziler.push(sarkik(d.x0 - 2, d.x1 + 2, d.ust - 5, 39, 4));
        else if (d.tur === 'pub') { const cat = d.ust - 26; diziler.push([[d.x0 - 5, d.ust + 1], [d.x0 + w / 2, cat + 1], [d.x1 + 5, d.ust + 1]]); diziler.push(sarkik(d.x0 + 4, d.x1 - 4, d.ust + 4, 48, 3)); }
        else if (d.tur === 'cay') {   // saçak altı, tabelanın iki yanında ayrı dizi (tabelanın üstünden geçmesin)
          const tw = yaziW(d.ad) * 2 + 18, tx = Math.round(d.x0 + w / 2 - tw / 2);
          diziler.push(sarkik(d.x0 - 10, tx - 5, d.ust + 9, 26, 3)); diziler.push(sarkik(tx + tw + 5, d.x1 + 10, d.ust + 9, 26, 3));
        }
      }
      for (const d of diziler) d.b = 2, d.ara = 6;   // çatılar: 2x2 ampul, 6 px aralık
      // tahta gezinti yolundaki fenerlerin arası (açılış kamerasında görünen sıra): 3x3 ampul, sarkık tel
      const PL = []; for (let x = 40; x < DW; x += 150) PL.push(x);
      for (let i = 0; i < PL.length - 1; i++) { const p = sarkik(PL[i] + 2, PL[i + 1] - 2, PROM0 - 25, 300, 9); p.b = 3; p.ara = 9; diziler.push(p); }
      const tel = [], amp = []; let k = 0;
      for (const p of diziler) {
        let kalan = 0; const B = p.b, ARA = p.ara;   // kalan: bir sonraki ampule kalan tel uzunluğu (parçalar arası taşınır)
        for (let i = 0; i < p.length - 1; i++) {
          const [ax, ay] = p[i], [bx, by] = p[i + 1], L = Math.hypot(bx - ax, by - ay);
          for (let s = 0; s < L; s += 1) tel.push([Math.round(ax + (bx - ax) * s / L), Math.round(ay + (by - ay) * s / L)]);
          let s = kalan;
          for (; s < L; s += ARA) { amp.push({ x: Math.round(ax + (bx - ax) * s / L) - (B >> 1), y: Math.round(ay + (by - ay) * s / L) + 1, b: B, col: RENK[k % RENK.length], i: k }); k++; }
          kalan = s - L;
        }
      }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of tel) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      this._yDizi = { tel: [...new Set(tel.map(t => t.join(',')))].map(s => s.split(',').map(Number)), amp, kutu: [x0, y0 - 2, x1, y1 + 4] };
    }
    _yilbasiDiziCiz(c, ga, T, az, gece) {
      if (!this._yDizi) this._yilbasiDiziKur();
      const Y = this._yDizi, [kx0, ky0, kx1, ky1] = Y.kutu;
      if (ga.x1 < kx0 || ga.x0 > kx1 || ga.y1 < ky0 || ga.y0 > ky1) return;
      c.fillStyle = 'rgba(20,16,18,.75)'; for (const [x, y] of Y.tel) if (x >= ga.x0 - 1 && x <= ga.x1 + 1) c.fillRect(x, y, 1, 1);
      const adim = Math.floor(T / 650), yan = gece > 0.15;
      for (const a of Y.amp) {
        if (a.x < ga.x0 - 2 || a.x > ga.x1 + 2) continue;
        const on = az || (adim + a.i) % 3 !== 0;   // sırayla kayan yanıp sönme (ortak saat → herkeste aynı)
        c.fillStyle = a.col; c.globalAlpha = on ? 1 : (yan ? 0.3 : 0.6); c.fillRect(a.x, a.y, a.b, a.b);
        if (on) { c.fillStyle = '#ffffff'; c.globalAlpha = yan ? 1 : 0.7; c.fillRect(a.x, a.y, 1, 1); }
      }
      // her yanan ışığın etrafında küçük renkli parıltı (yılbaşı ağacındakiyle aynı aile; gece güçlü, gündüz hafif)
      const guc = 0.3 + 0.55 * Math.min(1, gece / 0.5);
      c.globalCompositeOperation = 'lighter';
      for (const a of Y.amp) {
        if (a.x < ga.x0 - 6 || a.x > ga.x1 + 6 || !(az || (adim + a.i) % 3 !== 0)) continue;
        this._isilti(c, a.x + a.b / 2, a.y + a.b / 2, a.col, a.b * 4, guc);
      }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }
    _isilti(c, x, y, col, boy, alfa) {   // küçük renkli parıltı (ekleyici çizimde)
      const m = this._isiltiS || (this._isiltiS = new Map());
      let sp = m.get(col); if (!sp) { const h = parseInt(col.slice(1), 16); sp = parlakSprite(h >> 16, (h >> 8) & 255, h & 255); m.set(col, sp); }
      c.globalAlpha = alfa; c.drawImage(sp, x - boy / 2, y - boy / 2, boy, boy);
    }
    _ustKatman(now) {
      if (this._duello) this._duelloEfekt(now);
      if (this._sicrama) this._sicramaCiz(now);
      if (this._dEf) this._dayakEfektCiz(now);
      const c = this.ctx, ga = this._ga, gd = this._gd, ton = this._ton, az = this.azHareket, t = az ? 0 : now / 1000, T = this.ortakZaman();
      // gün/gece tonu (çarparak)
      if (gd.gece > 0.02 || gd.altin > 0.02) {
        c.globalCompositeOperation = 'multiply'; c.fillStyle = rgb(ton);
        const aa = this._cayAcik;
        if (aa && aa.x < ga.x1 && aa.x + aa.w > ga.x0 && aa.y < ga.y1 && aa.y + aa.h > ga.y0) {   // çaycının açık tezgâhı aydınlık kalsın (lamba yanıyor)
          c.beginPath(); c.rect(ga.x0 - 2, ga.y0 - 2, ga.x1 - ga.x0 + 4, ga.y1 - ga.y0 + 4); c.rect(aa.x, aa.y, aa.w, aa.h - 8); c.fill('evenodd');
          c.globalAlpha = 0.25; c.fillRect(aa.x, aa.y, aa.w, aa.h - 8); c.globalAlpha = 1;   // biraz loş
        } else c.fillRect(ga.x0 - 2, ga.y0 - 2, ga.x1 - ga.x0 + 4, ga.y1 - ga.y0 + 4);
        c.globalCompositeOperation = 'source-over';
        // yılbaşı ağacının ampulleri ve yıldızı akşam/gece kararmasın (sadece kendi pikselleri, etrafa ışık yok)
        if (this._yilbasiAmp && gd.gece > 0.15) {
          for (const p of this._yilbasiAmp) if (p.on) { c.fillStyle = p.col; c.fillRect(p.x, p.y, 2, 2); c.fillStyle = '#ffffff'; c.fillRect(p.x, p.y, 1, 1); }
          c.globalCompositeOperation = 'lighter'; for (const p of this._yilbasiAmp) if (p.on && /^#[0-9a-f]{6}$/i.test(p.col)) this._isilti(c, p.x + 1, p.y + 1, p.col, 9, 0.75); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
          const ys = this._yilbasiYildiz; if (ys) { c.fillStyle = '#ffd23f'; c.fillRect(ys.x - 1, ys.y - 3, 3, 7); c.fillRect(ys.x - 3, ys.y - 1, 7, 3); c.fillStyle = '#fff1b0'; c.fillRect(ys.x, ys.y, 1, 1); }
        }
      }
      this._yilbasiDiziCiz(c, ga, T, az, gd.gece);
      const gece = gd.gece;
      // yıldızlar + ay (gece), güneş (gündüz)
      if (gece > 0.3) {
        for (const y of this.yildizlar) {
          if (y.x < ga.x0 || y.x > ga.x1 || (y.x > DW && y.x < IX)) continue;
          if (y.x < DW && this.dukkanlar.some(d => y.x > d.x0 - 14 && y.x < d.x1 + 26 && y.y > d.ust - 36)) continue;
          c.globalAlpha = (gece - 0.3) / 0.7 * (az ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(t * 0.8 + y.p)));
          c.fillStyle = y.b ? '#bff8ff' : '#ffffff'; c.fillRect(Math.round(y.x), Math.round(y.y), 1, 1);
        }
        c.globalAlpha = 1;
      }
      const bolX0 = ga.x0 < DW ? 0 : IX, bolW = ga.x0 < DW ? DW : IW;
      if (gd.isik > 0.02 && gd.gunesP > -0.05 && gd.gunesP < 1.05) {
        const p = sinir(gd.gunesP, 0, 1), gx = bolX0 + bolW * (0.1 + 0.8 * p), gy = GOK + 6 - Math.sin(p * Math.PI) * 52;
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 * gd.isik; c.drawImage(this._parlak.sicak, gx - 22, gy - 22, 44, 44); c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1; c.fillStyle = gd.altin > 0.3 ? '#ffb36b' : '#fff3c4'; c.beginPath(); c.arc(gx, gy, 6, 0, Math.PI * 2); c.fill();
      } else if (gece > 0.5) {
        const p = ((gd.h - gd.batis + 24) % 24) / (24 - (gd.batis - gd.dogus)), mx = bolX0 + bolW * (0.15 + 0.7 * sinir(p, 0, 1)), my = 30 - Math.sin(sinir(p, 0, 1) * Math.PI) * 14;
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.35 * gece; c.drawImage(this._parlak.beyaz, mx - 20, my - 20, 40, 40); c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1; c.fillStyle = '#f3e7c9'; c.beginPath(); c.arc(mx, my, 5, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(200,190,160,.6)'; c.fillRect(Math.round(mx) - 2, Math.round(my) - 1, 2, 2); c.fillRect(Math.round(mx) + 1, Math.round(my) + 2, 1, 1);
      }
      if (gece < 0.08) return;
      // ışıklar (ekleyici)
      const isikG = sinir((gece - 0.08) / 0.6, 0, 1);
      // pencere ışıkları
      c.globalCompositeOperation = 'source-over';
      for (const p of this.pencereler) {
        if (p.acik || p.x > ga.x1 || p.x + p.w < ga.x0 || p.y > ga.y1 || p.y + p.h < ga.y0) continue;
        c.globalAlpha = 0.55 * isikG; c.fillStyle = '#ffcf7a'; c.fillRect(p.x, p.y, p.w, p.h);
      }
      c.globalCompositeOperation = 'lighter';
      for (const p of this.pencereler) { if (p.x > ga.x1 + 30 || p.x + p.w < ga.x0 - 30) continue; if (p.acik) { c.globalAlpha = 0.12 * isikG; c.fillStyle = '#ffcf7a'; c.fillRect(p.x, p.y, p.w, p.h - 8); continue; } c.globalAlpha = 0.35 * isikG; c.drawImage(this._parlak.sicak, p.x - 10, p.y - 8, p.w + 20, p.h + 26); }
      for (const l of this.isiklar) {
        if (l.x + l.r < ga.x0 || l.x - l.r > ga.x1 || l.y + l.r < ga.y0 || l.y - l.r > ga.y1) continue;
        let a = 0.6, r = l.r;
        if (l.ates) { a = 0.75 + (az ? 0 : Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04); r = l.r * (1 + (az ? 0 : Math.sin(t * 5) * 0.04)); }
        if (l.ekran) a = this.ekranDurum.canli ? 0.45 : 0.3;
        if (l.fener) { // deniz feneri: dönen hüzme
          const aci = az ? 0 : t * 0.9; c.globalAlpha = 0.18 * isikG; c.fillStyle = '#fff6d0';
          c.save(); c.translate(l.x, l.y); c.rotate(aci); c.beginPath(); c.moveTo(0, 0); c.lineTo(260, -16); c.lineTo(260, 16); c.closePath(); c.fill(); c.restore();
        }
        c.globalAlpha = a * isikG; c.drawImage(this._parlak[l.tur], l.x - r, l.y - r, r * 2, r * 2);
      }
      // fenerli gezginler: elde küçük ışık
      for (const k of this.kisiler.values()) {
        if (!k.gorunum || k.gorunum.el !== 'fener' || this._gorunmez(k) || k.gizli) continue;
        const otur = k.durum === 'izle' || k.durum === 'otur' || k.durum === 'uyu', hx = k.x + (k.yon > 0 ? 7 : -7), hy = k.serit - (otur ? 10 : 6);
        c.globalAlpha = 0.7 * isikG; c.drawImage(this._parlak.sicak, hx - 26, hy - 26, 52, 52);
      }
      // sigara közü (dertli takılanlar)
      for (const k of this.kisiler.values()) {
        const kr = k._kor; if (!kr || now - kr.t > 200 || this._gorunmez(k)) continue;
        c.globalAlpha = (kr.cek ? 0.9 : 0.5) * isikG; c.drawImage(this._parlak.ates, kr.x - 6, kr.y - 6, 13, 13);
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      for (const k of this.kisiler.values()) { const kr = k._kor; if (kr && now - kr.t <= 200 && !this._gorunmez(k)) { c.fillStyle = '#ff7a2a'; c.fillRect(kr.x, kr.y, 1, 1); } }
      // lambaların ampulleri yanar
      c.fillStyle = '#fff2c4';
      for (const l of this.isiklar) if (l.lamba && l.x > ga.x0 - 4 && l.x < ga.x1 + 4) { c.globalAlpha = isikG; c.fillRect(l.x - 1, l.y - 1, 3, 3); }
      c.globalAlpha = 1;
    }

    // ================================================================ nesneler
    _nesneCiz(n, now) {
      const ga = this._ga;
      const OLC = { lamba: 1.5, cadir: 1.3, cesme: 1.3, kulube: 1.8, direk: 1.4 };
      if (OLC[n.tip] && !n._olc) {
        if (n.x < ga.x0 - 80 || n.x > ga.x1 + 80 || n.y < ga.y0 - 10 || n.y > ga.y1 + 90) return;
        const c = this.ctx, k = OLC[n.tip]; c.save(); c.translate(n.x, n.y); c.scale(k, k); c.translate(-n.x, -n.y);
        this._nesneCiz({ ...n, _olc: true }, now); c.restore(); return;
      }
      if (n.x != null && (n.x < ga.x0 - 50 || n.x > ga.x1 + 50 || n.y < ga.y0 - 10 || n.y > ga.y1 + 70)) return;
      if (n.x0 != null && (n.x1 < ga.x0 - 10 || n.x0 > ga.x1 + 10)) return;
      const c = this.ctx, R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, az = this.azHareket;
      const golge = (x, y, rx, ry, a = 0.22) => { c.fillStyle = `rgba(20,30,20,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
      switch (n.tip) {
        case 'masa_kafe':   // yuvarlak mermer masa: üst yüz + kenar + gölge
          golge(n.x + 2, n.y + 1, 8, 2.5);
          R(n.x - 1, n.y - 7, 2, 7, '#5a5f6a'); R(n.x - 4, n.y - 1, 8, 1, '#4a4f58');
          R(n.x - 7, n.y - 10, 14, 3, '#9aa4b8'); R(n.x - 6, n.y - 11, 12, 1, '#d9dbe6'); R(n.x - 7, n.y - 7, 14, 1, '#5a6070');
          break;
        case 'masa_fici':   // fıçı masa
          golge(n.x + 2, n.y + 1, 8, 2.5);
          R(n.x - 6, n.y - 11, 12, 11, '#7d4f2c'); R(n.x - 6, n.y - 11, 3, 11, '#9a6a3e'); R(n.x + 4, n.y - 11, 2, 11, '#5e3a20');
          R(n.x - 6, n.y - 9, 12, 1, '#3a3a40'); R(n.x - 6, n.y - 3, 12, 1, '#3a3a40'); R(n.x - 6, n.y - 12, 12, 2, '#b07a4a');
          break;
        case 'masa_cay':    // alçak kare çay masası
          golge(n.x + 2, n.y + 1, 7, 2);
          R(n.x - 5, n.y - 7, 10, 2, '#c9a77a'); R(n.x - 5, n.y - 5, 10, 1, '#8a6a44'); R(n.x - 4, n.y - 4, 1, 4, '#6b4a2b'); R(n.x + 3, n.y - 4, 1, 4, '#6b4a2b');
          break;
        case 'sandalye': {
          const ax = n.yon > 0 ? n.x - 5 : n.x + 4;
          golge(n.x + 1, n.y + 1, 5, 1.5);
          R(ax, n.y - 13, 2, 10, '#3d5a6c'); R(ax, n.y - 13, 2, 1, '#6d8fa3');
          R(n.x - 4, n.y - 4, 9, 2, '#4f7489'); R(n.x - 4, n.y - 4, 9, 1, '#7aa2b8'); R(n.x - 3, n.y - 2, 1, 3, '#2f4452'); R(n.x + 3, n.y - 2, 1, 3, '#2f4452');
          break;
        }
        case 'tabure_pub': golge(n.x + 1, n.y + 1, 4, 1.5); R(n.x - 3, n.y - 5, 7, 2, '#7d4f2c'); R(n.x - 3, n.y - 5, 7, 1, '#a8784a'); R(n.x - 2, n.y - 3, 1, 4, '#4a2e18'); R(n.x + 2, n.y - 3, 1, 4, '#4a2e18'); break;
        case 'tabure': golge(n.x + 1, n.y + 1, 4, 1.2); R(n.x - 3, n.y - 4, 6, 2, '#c94a3a'); R(n.x - 3, n.y - 4, 6, 1, '#e8735f'); R(n.x - 2, n.y - 2, 1, 3, '#5e3c22'); R(n.x + 1, n.y - 2, 1, 3, '#5e3c22'); break;
        case 'fici': golge(n.x + 2, n.y + 1, 7, 2); R(n.x - 6, n.y - 13, 12, 13, '#7d4f2c'); R(n.x - 6, n.y - 13, 3, 13, '#9a6a3e'); R(n.x - 6, n.y - 10, 12, 1, '#3a3a40'); R(n.x - 6, n.y - 4, 12, 1, '#3a3a40'); break;
        case 'saksi': golge(n.x + 1, n.y + 1, 5, 1.5); R(n.x - 4, n.y - 6, 8, 6, '#c4643a'); R(n.x - 4, n.y - 6, 8, 1, '#e08a5a'); R(n.x - 5, n.y - 13, 10, 7, '#1f5a45'); R(n.x - 3, n.y - 15, 6, 3, '#2a6e55'); R(n.x - 1, n.y - 12, 2, 2, '#ff7fb6'); break;
        case 'semaver': golge(n.x + 1, n.y + 1, 5, 1.5); R(n.x - 4, n.y - 14, 8, 14, '#c9a23a'); R(n.x - 3, n.y - 13, 2, 12, '#f2d27a'); R(n.x - 2, n.y - 18, 4, 4, '#a8822a'); R(n.x + 4, n.y - 8, 3, 1, '#a8822a');
          if (!az) { c.fillStyle = 'rgba(240,245,255,.6)'; const u = Math.floor(now / 300) % 4; c.fillRect(n.x - 1 + (u % 2), n.y - 21 - u, 1, 1); c.fillRect(n.x + 1 - (u % 2), n.y - 24 - u, 1, 1); }
          break;
        case 'lamba':
          golge(n.x + 1, n.y + 1, 3, 1);
          R(n.x, n.y - 22, 1, 22, '#2b3145'); R(n.x - 1, n.y - 2, 3, 2, '#1b2030'); R(n.x - 2, n.y - 26, 5, 4, '#2b3145'); R(n.x - 1, n.y - 25, 3, 2, '#d9c69a');
          break;
        case 'cadir': {   // çadır: ön üçgen + yan yüz + kapı aralığı + gölge (direkle çakışmaz)
          const [a1, a2, a3] = n.renk, x = n.x, y = n.y;
          golge(x + 6, y + 1, 26, 4, 0.25);
          c.fillStyle = a3; c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x + 12, y - 34); c.lineTo(x + 34, y - 4); c.lineTo(x + 22, y); c.closePath(); c.fill();
          c.fillStyle = a1; c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x + 22, y); c.lineTo(x - 22, y); c.closePath(); c.fill();
          c.fillStyle = a2; c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x - 22, y); c.lineTo(x - 14, y); c.closePath(); c.fill();
          c.fillStyle = '#2a1a10'; c.beginPath(); c.moveTo(x, y - 16); c.lineTo(x + 7, y); c.lineTo(x - 7, y); c.closePath(); c.fill();
          R(x - 1, y - 33, 2, 4, '#5e3c22');
          break;
        }
        case 'direk': R(n.x, n.y - 30, 2, 30, '#5e3c22'); R(n.x - 3, n.y - 32, 8, 2, '#3a2616'); R(n.x - 1, n.y - 30, 4, 5, '#1b1b22'); R(n.x, n.y - 29, 2, 3, '#ffd27a'); golge(n.x + 2, n.y, 4, 1); break;
        case 'cesme': {
          golge(n.x + 2, n.y + 2, 30, 7, 0.2);
          c.fillStyle = '#3a4058'; c.beginPath(); c.ellipse(n.x, n.y - 6, 28, 10, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#5a6180'; c.beginPath(); c.ellipse(n.x, n.y - 8, 28, 9, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#1f6a80'; c.beginPath(); c.ellipse(n.x, n.y - 8, 24, 7, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#36e5d3'; c.fillRect(n.x - 14, n.y - 11, 10, 1); c.fillRect(n.x + 4, n.y - 7, 12, 1);
          if (!az) { const t = now / 1000;
            for (let i = 0; i < 2; i++) { const p = (t * 0.45 + i * 0.5) % 1; c.strokeStyle = `rgba(200,240,255,${0.55 * (1 - p)})`; c.lineWidth = 0.8; c.beginPath(); c.ellipse(n.x, n.y - 8, 3 + p * 19, 1 + p * 5.5, 0, 0, Math.PI * 2); c.stroke(); } }
          R(n.x - 3, n.y - 24, 6, 16, '#5a6180'); R(n.x - 3, n.y - 24, 2, 16, '#6e7694'); R(n.x - 6, n.y - 26, 12, 3, '#6e7694');
          if (!az) { const t = now / 1000; c.fillStyle = 'rgba(200,240,255,.85)';
            for (let i = 0; i < 10; i++) { const p = ((t * 1.3 + i / 10) % 1), aci = i / 10 * Math.PI * 2; c.fillRect(Math.round(n.x + Math.cos(aci) * p * 14), Math.round(n.y - 28 - Math.sin(p * Math.PI) * 9 + p * 18 + Math.sin(aci) * p * 3), 1, 1); } }
          break;
        }
        case 'yilbasi': {   // piksel çam: yıldız, yanıp sönen ampuller, süsler, hediyeler (ışık sadece ampullerde)
          const x = Math.round(n.x), y = Math.round(n.y), T = this.ortakZaman(), kar = this.kar;
          golge(x + 3, y + 1, 24, 5, 0.25);
          R(x - 3, y - 9, 7, 9, '#5a3a22'); R(x - 3, y - 9, 2, 9, '#3e2716');
          const KAT = [[y - 62, 14, 1, 8], [y - 51, 15, 4, 12], [y - 39, 16, 7, 16], [y - 26, 18, 10, 20]];
          const amp = [], RENK = ['#ff4a4a', '#ffd23f', '#36e5d3', '#ff7fb6', '#7bf04a', '#6a9aff'];
          for (let ti = KAT.length - 1; ti >= 0; ti--) {
            const [y0, h, a, b] = KAT[ti];
            for (let r = 0; r < h; r++) {
              const hw = Math.round(a + (b - a) * r / (h - 1)), yy = y0 + r, kenar = r === h - 1;
              R(x - hw, yy, hw * 2 + 1, 1, kenar ? '#14432a' : '#1f6a3a');
              R(x + Math.ceil(hw / 3), yy, hw - Math.ceil(hw / 3) + 1, 1, kenar ? '#0f3520' : '#175330');
              if (!kenar) R(x - hw, yy, 2, 1, '#2f8a4a');
              if (kenar) for (let px = x - hw; px <= x + hw; px += 3) R(px, yy + 1, 2, 1, '#14432a');   // dal uçları
              if (kar && (r < 2 && hw > 0 || kenar && (r + hw) % 2 === 0)) R(x - hw + (kenar ? 1 : 0), yy - (kenar ? 1 : 0), hw * 2 + (kenar ? -1 : 1), 1, '#eef3fa');
            }
            // sim (altın) şeridi: katın ortasında çapraz
            for (let r = 3; r < h - 2; r++) { const hw = Math.round(a + (b - a) * r / (h - 1)), px = x - hw + Math.round((r - 3) / (h - 5) * hw * 2); if ((r + ti) % 1 === 0) R(px, y0 + r, 2, 1, '#ffc83d'); }
            // ampuller: satır başına 2-3 tane
            for (let r = 4, j = 0; r < h - 1; r += 5, j++) {
              const hw = Math.round(a + (b - a) * r / (h - 1));
              for (const f of j % 2 ? [0.3, 0.75] : [0.15, 0.5, 0.88]) amp.push({ x: Math.round(x - hw + 1 + f * (hw * 2 - 2)), y: y0 + r, i: amp.length });
            }
          }
          // süs topları (sabit)
          for (const [dx, dy, col] of [[-6, -44, '#d8384c'], [7, -33, '#5a8aff'], [-11, -20, '#ffc83d'], [12, -14, '#d8384c'], [2, -55, '#f2f5f7']]) { R(x + dx - 1, y + dy - 1, 3, 3, col); R(x + dx - 1, y + dy - 1, 1, 1, '#ffffff'); R(x + dx, y + dy - 2, 1, 1, '#9aa4b8'); }
          // ampuller: herkeste aynı ritimde yanıp söner (ortak saat)
          const adim = az ? 0 : Math.floor(T / 520);
          for (const p of amp) { const on = az || (adim + p.i) % 3 !== 0, col = RENK[(p.i + Math.floor(adim / 6)) % RENK.length]; p.on = on; p.col = col; R(p.x, p.y, 2, 2, on ? col : '#3a3f4d'); if (on) R(p.x, p.y, 1, 1, '#ffffff'); }
          this._yilbasiAmp = amp;
          // tepe yıldızı
          const ys = y - 66, pr = !az && Math.floor(T / 700) % 2;
          R(x - 1, ys - 3, 3, 7, '#ffc83d'); R(x - 3, ys - 1, 7, 3, '#ffc83d'); R(x - 2, ys - 2, 5, 5, '#ffd23f'); R(x, ys, 1, 1, pr ? '#ffffff' : '#fff1b0');
          this._yilbasiYildiz = { x, y: ys };
          // hediye paketleri
          const paket = (px, py, w, h, col, kur) => { R(px, py, w, h, col); R(px, py, w, 1, '#0a0f1c' + '00'); R(px + Math.floor(w / 2), py, 1, h, kur); R(px, py + Math.floor(h / 2), w, 1, kur); R(px + Math.floor(w / 2) - 1, py - 2, 1, 2, kur); R(px + Math.floor(w / 2) + 1, py - 2, 1, 2, kur); R(px + w - 1, py, 1, h, 'rgba(0,0,0,.25)'); if (kar) R(px, py, w, 1, '#eef3fa'); };
          paket(x - 22, y - 7, 10, 8, '#d8384c', '#ffd23f'); paket(x + 10, y - 6, 9, 7, '#3a6ff0', '#f2f5f7'); paket(x - 9, y - 4, 8, 5, '#3d8b5a', '#ff7fb6'); paket(x + 3, y - 3, 6, 4, '#f2b232', '#d8384c');
          break;
        }
        case 'agac': {
          const x = n.x, y = n.y;
          golge(x + 7, y + 1, 18, 5, 0.3);
          if (n.tur === 0) {   // çam: dört kat, ışık sol üstten
            R(x - 2, y - 10, 4, 10, '#3a2616'); R(x - 2, y - 10, 1, 10, '#4e3420');
            const katlar = [[y - 12, 17, 15], [y - 23, 14, 14], [y - 34, 11, 13], [y - 45, 7, 12]];
            for (const [ky, gen, yuk] of katlar) for (let i = 0; i < yuk; i++) {
              const w = Math.round(gen * (i + 2) / (yuk + 1)), yy = ky - yuk + i;
              R(x - w, yy, w * 2, 1, i > yuk - 3 ? '#0f3326' : '#174a38'); R(x - w, yy, Math.max(1, Math.round(w * 0.6)), 1, i > yuk - 3 ? '#14402f' : '#1f5a45');
              if (i === yuk - 1) R(x - w, yy, w * 2, 1, '#0c2a20');
            }
            R(x - 1, y - 60, 2, 3, '#1f5a45');
          } else {   // yuvarlak yapraklı: öbek öbek taç
            R(x - 3, y - 18, 6, 18, '#3a2616'); R(x - 3, y - 18, 2, 18, '#4e3420'); R(x - 6, y - 2, 12, 2, '#3a2616');
            R(x + 2, y - 22, 6, 2, '#3a2616'); R(x - 8, y - 20, 6, 2, '#3a2616');
            const ob = (ox, oy, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x + ox, y + oy, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
            ob(0, -34, 21, 17, '#0f3326'); ob(-11, -30, 12, 10, '#123a2e'); ob(11, -29, 12, 10, '#123a2e');
            ob(-4, -38, 15, 12, '#174a38'); ob(7, -40, 10, 8, '#174a38'); ob(-9, -42, 8, 6, '#1f5a45'); ob(-2, -46, 7, 5, '#1f5a45'); ob(-11, -44, 3, 2, '#2a6e55');
            if (n.x % 3 === 0) { R(x + 8, y - 34, 2, 2, '#ff7fb6'); R(x - 12, y - 30, 2, 2, '#ff7fb6'); }
          }
          break;
        }
        case 'cali': golge(n.x + 2, n.y + 1, 9, 2); c.fillStyle = '#174a38'; c.beginPath(); c.ellipse(n.x, n.y - 4, 9, 5, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#1f5a45'; c.beginPath(); c.ellipse(n.x - 2, n.y - 6, 5, 3, 0, 0, Math.PI * 2); c.fill(); R(n.x + 3, n.y - 6, 1, 1, '#ff9fc4'); break;
        case 'kutuk': golge(n.x + 1, n.y + 1, 7, 1.5); R(n.x - 7, n.y - 3, 14, 5, '#3a2616'); R(n.x - 6, n.y - 2, 12, 3, '#8a5a34'); R(n.x - 6, n.y - 2, 12, 1, '#a8784a'); R(n.x + 4, n.y - 2, 2, 3, '#d8aa72'); break;
        case 'semsiye': {
          golge(n.x + 4, n.y + 2, 12, 3, 0.18);
          R(n.x, n.y - 24, 1, 24, '#e9e2d0');
          for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#f6f1e8' : n.renk; c.fillRect(n.x - 12 + i, n.y - 27 + i, 25 - i * 2, 1); }
          R(n.x - 12, n.y - 21, 25, 1, 'rgba(0,0,0,.25)');
          break;
        }
        case 'bank': {
          const y = Math.round(n.y) - 5;
          R(n.x0, y + 6, n.x1 - n.x0, 2, 'rgba(20,30,20,.2)');
          R(n.x0, y, n.x1 - n.x0, 2, '#7a5232'); R(n.x0, y, n.x1 - n.x0, 1, '#8a5e3a'); R(n.x0, y + 2, n.x1 - n.x0, 1, '#3a2616');
          for (const x of [n.x0 + 2, Math.round((n.x0 + n.x1) / 2), n.x1 - 3]) R(x, y + 3, 1, 4, '#3a2616');
          break;
        }
        case 'kedi': this._kediCiz(n, now); break;
        case 'kaya': golge(n.x + 2, n.y + 1, n.b + 2, 2); c.fillStyle = '#3e434e'; c.beginPath(); c.ellipse(n.x, n.y - n.b / 2, n.b + 1, n.b / 2 + 1, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#555a66'; c.beginPath(); c.ellipse(n.x - 1, n.y - n.b / 2 - 1, n.b - 1, n.b / 3, 0, 0, Math.PI * 2); c.fill(); break;
        case 'tarh': {
          R(n.x - 14, n.y - 6, 28, 7, '#6b4a2b'); R(n.x - 13, n.y - 7, 26, 6, '#5a3a22');
          const renk = [['#ff7fb6', '#ffe27a'], ['#ff4a6a', '#f2f5f7'], ['#b48cff', '#ffd23f']][n.t];
          for (let i = 0; i < 9; i++) { R(n.x - 12 + i * 3, n.y - 9 - (i % 2), 1, 3, '#1f5a45'); R(n.x - 12 + i * 3, n.y - 10 - (i % 2), 2, 2, renk[i % 2]); }
          break;
        }
        case 'odun': golge(n.x + 2, n.y + 1, 10, 2); for (let i = 0; i < 3; i++) { R(n.x - 9 + i * 3, n.y - 4 - i * 3, 18 - i * 6, 3, '#7a4a2a'); R(n.x - 9 + i * 3, n.y - 4 - i * 3, 2, 3, '#d8aa72'); R(n.x + 7 - i * 3, n.y - 4 - i * 3, 2, 3, '#d8aa72'); } break;
        case 'tabela': R(n.x, n.y - 26, 2, 26, '#5e3c22'); R(n.x - 12, n.y - 26, 14, 5, '#c9925a'); R(n.x - 14, n.y - 25, 2, 3, '#c9925a'); R(n.x + 2, n.y - 19, 14, 5, '#a8784a'); R(n.x + 16, n.y - 18, 2, 3, '#a8784a'); R(n.x - 10, n.y - 24, 8, 1, '#5e3c22'); R(n.x + 4, n.y - 17, 8, 1, '#5e3c22'); golge(n.x + 2, n.y, 4, 1); break;
        case 'cop': golge(n.x + 1, n.y + 1, 4, 1.2); R(n.x - 3, n.y - 9, 7, 9, '#1f4438'); R(n.x - 3, n.y - 9, 7, 1, '#2e5a4a'); R(n.x - 4, n.y - 10, 9, 2, '#14302a'); break;
        case 'bisiklet': {
          golge(n.x + 2, n.y + 1, 10, 1.5); c.strokeStyle = '#2b3145'; c.lineWidth = 1;
          c.beginPath(); c.arc(n.x - 6, n.y - 4, 4, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(n.x + 6, n.y - 4, 4, 0, Math.PI * 2); c.stroke();
          c.strokeStyle = '#d8384c'; c.beginPath(); c.moveTo(n.x - 6, n.y - 4); c.lineTo(n.x - 1, n.y - 9); c.lineTo(n.x + 4, n.y - 9); c.lineTo(n.x + 6, n.y - 4); c.moveTo(n.x - 1, n.y - 9); c.lineTo(n.x, n.y - 4); c.lineTo(n.x - 6, n.y - 4); c.stroke();
          R(n.x - 3, n.y - 11, 4, 1, '#1b1b22'); R(n.x + 3, n.y - 12, 3, 1, '#1b1b22');
          break;
        }
        case 'sandal': golge(n.x + 2, n.y + 2, 16, 3); R(n.x - 14, n.y - 6, 28, 5, n.renk || '#d8384c'); R(n.x - 12, n.y - 1, 24, 2, '#5e3c22'); R(n.x - 12, n.y - 6, 24, 1, '#f6f1e8'); R(n.x - 2, n.y - 5, 4, 1, '#8a5e3a'); R(n.x - 16, n.y - 7, 4, 2, n.renk || '#d8384c'); break;
        case 'piknik':
          golge(n.x + 2, n.y + 1, 14, 2.5); R(n.x - 12, n.y - 9, 24, 3, '#a8784a'); R(n.x - 12, n.y - 9, 24, 1, '#c8986a'); R(n.x - 10, n.y - 6, 2, 6, '#6b4528'); R(n.x + 8, n.y - 6, 2, 6, '#6b4528'); R(n.x - 13, n.y - 3, 26, 2, '#8a5e3a');
          R(n.x - 6, n.y - 11, 5, 2, '#d8384c'); R(n.x + 2, n.y - 11, 3, 2, '#ffe27a');
          break;
        case 'kulube': {
          golge(n.x + 8, n.y + 1, 26, 4); R(n.x - 20, n.y - 30, 40, 30, '#7d5a3a'); for (let y = n.y - 28; y < n.y; y += 4) R(n.x - 20, y, 40, 1, '#5e3f26');
          c.fillStyle = '#3f6b8a'; c.beginPath(); c.moveTo(n.x - 24, n.y - 30); c.lineTo(n.x, n.y - 44); c.lineTo(n.x + 24, n.y - 30); c.closePath(); c.fill();
          R(n.x - 6, n.y - 18, 10, 18, '#3a2616'); R(n.x + 8, n.y - 24, 8, 7, '#ffd27a'); R(n.x + 8, n.y - 24, 8, 1, '#5e3f26'); R(n.x - 18, n.y - 14, 8, 2, '#c9a23a');
          break;
        }
        case 'balikci': {   // sarı yağmurluklu, bereli balıkçı dayı; olta suya (kuzeye) sarkar
          const x = n.x, y = n.y, sal = az ? 0 : Math.sin(now / 900) * 1.2;
          golge(x + 1, y + 1, 6, 1.6);
          R(x - 4, y - 5, 3, 5, '#2b3145'); R(x + 1, y - 5, 3, 5, '#2b3145'); R(x - 4, y - 1, 3, 1, '#1b1b22'); R(x + 1, y - 1, 3, 1, '#1b1b22');   // çizme
          R(x - 6, y - 18, 12, 14, '#f2c230'); R(x - 6, y - 18, 2, 14, '#ffd95a'); R(x + 4, y - 18, 2, 14, '#c99a1e'); R(x - 6, y - 6, 12, 1, '#c99a1e');   // yağmurluk
          R(x - 1, y - 17, 1, 10, '#c99a1e'); R(x + 1, y - 15, 1, 1, '#2b3145'); R(x + 1, y - 11, 1, 1, '#2b3145');
          R(x - 4, y - 26, 8, 8, '#d9a27a'); R(x - 4, y - 21, 8, 3, '#e8e4da'); R(x - 3, y - 22, 6, 1, '#c8c4ba');   // yüz + kır sakal
          R(x - 3, y - 24, 1, 1, '#1b1b22'); R(x + 2, y - 24, 1, 1, '#1b1b22'); R(x - 1, y - 22, 3, 1, '#a07050');
          R(x - 5, y - 30, 10, 5, '#2a3a6a'); R(x - 5, y - 27, 10, 1, '#1e2a50'); R(x - 1, y - 31, 2, 1, '#d8384c');   // bere + ponpon
          R(x + 5, y - 15, 3, 3, '#f2c230'); R(x + 6, y - 13, 2, 2, '#d9a27a');   // kol + el
          c.strokeStyle = '#3a2616'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 7, y - 13); c.lineTo(x + 16, y - 36); c.stroke();   // olta
          c.strokeStyle = 'rgba(230,240,245,.75)'; c.beginPath(); c.moveTo(x + 16, y - 36); c.lineTo(x + 18 + sal, y - 22); c.stroke();
          R(x + 17 + Math.round(sal), y - 23, 2, 2, '#d8384c');   // şamandıra
          break;
        }
        case 'saksi_buyuk': golge(n.x + 2, n.y + 1, 9, 2); R(n.x - 8, n.y - 9, 16, 9, '#8a4a2c'); R(n.x - 8, n.y - 9, 16, 2, '#b8683e'); R(n.x - 7, n.y - 3, 14, 1, '#6a3820');
          c.fillStyle = '#174a38'; c.beginPath(); c.ellipse(n.x, n.y - 14, 10, 7, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#1f5a45'; c.beginPath(); c.ellipse(n.x - 2, n.y - 16, 6, 4, 0, 0, Math.PI * 2); c.fill();
          for (const [fx, fy, fc] of [[-5, -17, '#ff7fb6'], [3, -19, '#ffd23f'], [6, -13, '#ff4a6a'], [-2, -12, '#f2f5f7'], [0, -20, '#b48cff']]) R(n.x + fx, n.y + fy, 2, 2, fc);
          break;
        case 'guvercin': {
          const g = n.g, x = Math.round(g.x), y = Math.round(g.y), yon = g.yon || 1, X = dx => yon > 0 ? x + dx : x - dx;
          if (g.ucus > 0) { const h = Math.round(Math.sin(g.ucus * Math.PI) * 10); golge(x, y + 1, 3, 1, 0.15); const kan = Math.floor(now / 90) % 2;
            R(x - 2, y - 4 - h, 5, 3, '#8a92a6'); R(x - 5, y - 5 - h - kan, 3, 1, '#b8c0d0'); R(x + 3, y - 5 - h - kan, 3, 1, '#b8c0d0'); break; }
          golge(x, y + 1, 3, 1, 0.18);
          const eg = g.gaga ? 1 : 0;
          R(Math.min(X(-3), X(1)), y - 4, 5, 3, '#8a92a6'); R(Math.min(X(-3), X(-1)), y - 4, 3, 1, '#a8b0c0'); R(X(-4), y - 3, 1, 1, '#5e6678');
          R(X(1), y - 6 + eg, 2, 2, '#6a7488'); R(X(2), y - 5 + eg, 1, 1, '#4ac0a0'); R(X(3), y - 5 + eg, 1, 1, '#e0a050'); R(X(0), y - 1, 1, 1, '#e07050'); R(X(-1), y - 1, 1, 1, '#e07050');
          break;
        }
        case 'kopek_kulube': golge(n.x + 3, n.y + 1, 14, 3); R(n.x - 11, n.y - 14, 22, 14, '#a8784a'); for (let y = n.y - 12; y < n.y; y += 3) R(n.x - 11, y, 22, 1, '#8a5e3a');
          c.fillStyle = '#b8383c'; c.beginPath(); c.moveTo(n.x - 14, n.y - 13); c.lineTo(n.x, n.y - 24); c.lineTo(n.x + 14, n.y - 13); c.closePath(); c.fill();
          R(n.x - 5, n.y - 10, 10, 10, '#2a1a10'); R(n.x - 3, n.y - 17, 6, 3, '#f2e6d0'); R(n.x + 14, n.y - 3, 6, 3, '#c0c4cc'); R(n.x + 15, n.y - 3, 4, 1, '#8a5a34'); break;   // mama kabı
        case 'unlem': if (!az) { R(n.x - 1, n.y - 44, 3, 6, '#ffd23f'); R(n.x - 1, n.y - 37, 3, 2, '#ffd23f'); } break;
        case 'kopek': {
          const p = n.p, x = Math.round(n.x), y = Math.round(n.y), yon = p.yon || 1, Rk = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(yon > 0 ? x + dx : x - dx - w, y + dy, w, h); };
          golge(x, y + 1, 8, 2);
          const ad = az ? 0 : Math.floor(now / (p.poz === 'kos' ? 90 : 200)) % 2, kuy = az ? 0 : Math.round(Math.sin(now / (p.poz === 'otur' || p.poz === 'yat' ? 260 : 120)));
          if (p.poz === 'yat') { Rk(-7, -5, 13, 5, p.g); Rk(-7, -1, 13, 1, p.k); Rk(4, -8, 6, 5, p.g); Rk(8, -6, 2, 2, '#1b1b22'); Rk(4, -9, 2, 3, p.k); Rk(-9, -3 + kuy * 0, 3, 1, p.g); Rk(-2, -5, 4, 2, p.d); }
          else if (p.poz === 'otur' || p.poz === 'havla') { Rk(-5, -9, 9, 9, p.g); Rk(-5, -1, 9, 1, p.k); Rk(1, -15, 7, 7, p.g); Rk(6, -12, 3, 3, p.d); Rk(8, -12, 1, 1, '#1b1b22'); Rk(1, -16, 2, 4, p.k); Rk(5, -13, 1, 1, '#1b1b22');
            Rk(-7, -4 + kuy, 3, 1, p.g); Rk(-2, -6, 4, 3, p.d);
            if (p.poz === 'havla' && Math.floor(now / 250) % 2) { Rk(7, -9, 3, 1, '#d8384c'); Rk(11, -15, 1, 1, '#f2f5f7'); Rk(12, -17, 1, 1, '#f2f5f7'); Rk(11, -13, 2, 1, '#f2f5f7'); } }
          else { Rk(-6, -9, 12, 5, p.g); Rk(-6, -5, 12, 1, p.k); Rk(-5, -4, 2, 3 - ad, p.k); Rk(-2, -4, 2, 2 + ad, p.g); Rk(2, -4, 2, 3 - ad, p.k); Rk(4, -4, 2, 2 + ad, p.g);
            Rk(5, -13, 6, 6, p.g); Rk(9, -11, 3, 3, p.d); Rk(11, -11, 1, 1, '#1b1b22'); Rk(5, -14, 2, 4, p.k); Rk(8, -12, 1, 1, '#1b1b22'); Rk(-8, -10 + kuy, 3, 1, p.g); Rk(-2, -9, 4, 2, p.d);
            if (p.poz === 'kos') Rk(10, -8, 2, 1, '#d8384c'); }
          break;
        }
        case 'kasa': golge(n.x + 1, n.y + 1, 6, 1.5); R(n.x - 5, n.y - 8, 10, 8, '#a8784a'); R(n.x - 5, n.y - 8, 10, 1, '#c8986a'); R(n.x - 5, n.y - 4, 10, 1, '#6b4528'); R(n.x - 3, n.y - 10, 2, 2, '#c9d4e2'); R(n.x + 1, n.y - 10, 2, 2, '#9fb7d6'); break;
        case 'ag': for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) R(n.x - 9 + i * 3 + (j % 2), n.y - 5 + j * 2, 1, 1, '#d9cfb4'); R(n.x - 9, n.y - 1, 18, 1, '#8a6a44'); R(n.x + 4, n.y - 4, 2, 2, '#ffb02e'); break;
        default: super._nesneCiz(n, now);
      }
      if (this.kar) this._karUstu(n, c, R);
    }
    _karUstu(n, c, R) {   // nesnelerin üstünde kar örtüsü
      const K = '#e9eff7', G = '#c4cedc', x = n.x, y = n.y, el = (ox, oy, rx, ry) => { c.fillStyle = K; c.beginPath(); c.ellipse(x + ox, y + oy, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
      switch (n.tip) {
        case 'agac':
          if (n.tur === 0) { for (const [ky, gen, yuk] of [[y - 12, 17, 15], [y - 23, 14, 14], [y - 34, 11, 13], [y - 45, 7, 12]]) { const yy = ky - yuk; for (let i = 0; i < 3; i++) { const w = Math.round(gen * (i + 2) / (yuk + 1)); R(x - w, yy + i, w * 2, 1, i === 2 ? G : K); } } R(x - 1, y - 60, 2, 2, K); }
          else { el(-4, -46, 13, 4); el(7, -46, 8, 3); el(-12, -41, 6, 2.5); el(12, -37, 6, 2); c.fillStyle = G; c.fillRect(x - 14, y - 43, 6, 1); }
          break;
        case 'cali': el(-1, -8, 7, 2.5); break;
        case 'cadir': c.fillStyle = K; c.beginPath(); c.moveTo(x, y - 31); c.lineTo(x + 12, y - 35); c.lineTo(x + 20, y - 24); c.lineTo(x + 7, y - 21); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, y - 31); c.lineTo(x - 6, y - 22); c.lineTo(x + 5, y - 22); c.closePath(); c.fill(); break;
        case 'bank': if (n.x0 != null) R(n.x0 + 1, Math.round(n.y) - 6, n.x1 - n.x0 - 2, 1, K); break;
        case 'kulube': c.fillStyle = K; c.beginPath(); c.moveTo(x - 24, y - 31); c.lineTo(x, y - 45); c.lineTo(x + 24, y - 31); c.lineTo(x + 18, y - 31); c.lineTo(x, y - 41); c.lineTo(x - 18, y - 31); c.closePath(); c.fill(); break;
        case 'kopek_kulube': c.fillStyle = K; c.beginPath(); c.moveTo(x - 14, y - 14); c.lineTo(x, y - 25); c.lineTo(x + 14, y - 14); c.lineTo(x + 9, y - 14); c.lineTo(x, y - 21); c.lineTo(x - 9, y - 14); c.closePath(); c.fill(); break;
        case 'kaya': el(-1, -n.b - 1, n.b, Math.max(1, n.b / 3)); break;
        case 'tarh': R(x - 13, y - 8, 26, 1, K); break;
        case 'piknik': R(x - 12, y - 10, 24, 1, K); break;
        case 'saksi_buyuk': el(-1, -19, 8, 2.5); break;
        case 'lamba': R(x - 2, y - 27, 5, 1, K); break;
        case 'semsiye': for (let i = 0; i < 3; i++) R(x - 10 + i * 2, y - 28 + i, 21 - i * 4, 1, K); break;
        case 'sandal': R(x - 12, y - 7, 24, 1, K); break;
      }
    }

    // ================================================================ kediler (ortak saatle dolaşır)
    // kediler çoğu zaman oturur/uzanır; ara ara yakına sakin yürür; oturan birini görürse sevilmeye koşar (çok hızlı değil)
    _kediOturan(k) { if (k.durum !== 'izle' || this._kediYasak(k)) return false; const t = this._koltukTur(k); return !!t && t !== 'dinle' && t !== 'balik'; }
    _kediSec(kd, seg) {   // sinema perdesinin (arka plan) üstünden geçecek hedef seçilmez
      const h = this._kediSec0(kd, seg); if (h.dinlen || kd.iskele) return h;
      let hx = h.x, hy = h.y; if (h.kisi) { const k = this.kisiler.get(h.kisi); if (!k) return { x: kd.x, y: kd.y, dinlen: true }; hx = k.x + 9; hy = k.serit + 2; }
      for (let i = 0; i <= 12; i++) { const x = kd.x + (hx - kd.x) * i / 12, y = kd.y + (hy - kd.y) * i / 12; if (x > EKR.x - 46 && x < EKR.x + EKR.w + 46 && y > EKR.y - 4 && y < EKR.y + EKR.h + 34) return { x: kd.x, y: kd.y, dinlen: true }; }
      return h;
    }
    _kediSec0(kd, seg) {
      const R = tohumUret('kedi:' + kd.id + ':' + seg), r = R(), x = kd.x, y = kd.y;
      if (kd.iskele) return r < 0.6 ? { x, y, dinlen: true } : { x: KOLLAR[0].x + 2, y: Math.round(sinir(y + (R() - 0.5) * 120, 420, ALT - 14)) };
      const ev = kd.ev || MEYDAN, evde = (a, b) => Math.hypot(a - ev.x, b - ev.y) < KEDI_ALAN;
      // oturan biri varsa çoğu zaman sevilmeye gider (mahallesinin biraz dışına da çıkar)
      if (r < 0.55) { const ids = [...this.kisiler.keys()].sort().filter(id => { const k = this.kisiler.get(id); return k && !k._chat && this._kediOturan(k) && Math.hypot(k.x - x, k.serit - y) < 280 && Math.hypot(k.x - ev.x, k.serit - ev.y) < KEDI_ALAN + 120; });
        if (ids.length) return { kisi: ids[Math.floor(R() * ids.length)] }; }
      if (r < 0.75) return { x, y, dinlen: true };
      if (r < 0.85) { const ms = this.masalar.filter(m => Math.hypot(m.x - x, m.y - y) < 150 && evde(m.x, m.y)); if (ms.length) { const m = ms[Math.floor(R() * ms.length)], i = R() < 0.5 ? 0 : 1, st = this.koltuklar[m.koltuklar[i]]; return { x: st.x + (i ? 6 : -6), y: st.serit + 3, masa: m.koltuklar[i] }; } }
      for (let i = 0; i < 12; i++) { const n = this._rastgeleNokta(R); if (Math.hypot(n.x - x, n.y - y) < 90 && evde(n.x, n.y)) return n; }
      return { x, y, dinlen: true };
    }
    _kediGuncelle(now) {
      const T = this.ortakZaman(), liste = [];
      this.kediler = this.kediler || KEDILER.map((kd, i) => ({ ...kd, faz: i * 2300, x: 0, y: 0, poz: 'yuru', yon: 1 }));
      for (const kd of this.kediler) {
        const tt = T + kd.faz, seg = Math.floor(tt / KEDI_MS), ms = tt - seg * KEDI_MS;
        if (kd._seg == null) {   // ilk kare: mahallesinde bir yere otur
          const R0 = tohumUret('kd0:' + kd.id + seg); let a = null;
          if (kd.iskele) a = { x: KOLLAR[0].x + 2, y: Math.round(440 + R0() * (ALT - 460)) };
          else for (let i = 0; i < 12 && !a; i++) { const n = this._rastgeleNokta(R0); if (Math.hypot(n.x - (kd.ev || MEYDAN).x, n.y - (kd.ev || MEYDAN).y) < KEDI_ALAN) a = n; }
          a = a || kd.ev || MEYDAN; kd.x = a.x; kd.y = a.y;
        }
        if (kd._seg !== seg) { kd._seg = seg; kd._hedef = this._kediSec(kd, seg); kd._varis = null; }
        let h = kd._hedef, b;
        if (h.kisi) {   // sevilmeye gidiyor: kişi kalkarsa / uzaklaşırsa olduğu yerde kalır (peşine takılmaz)
          const k = this.kisiler.get(h.kisi);
          if (k && this._kediOturan(k)) b = { x: k.x + 9, y: k.serit + 2, kisi: k };
          else { kd._hedef = h = { x: kd.x, y: kd.y, dinlen: true }; b = h; }
        } else b = h;
        const dt = kd._son != null ? Math.min(1000, Math.max(0, now - kd._son)) : 0; kd._son = now;
        const hiz = h.kisi ? KEDI_KOS : KEDI_HIZ, dx = b.x - kd.x, dy = b.y - kd.y, uz = Math.hypot(dx, dy), adim = hiz * dt / 1000;
        kd.olay = null; kd.kos = false;
        if (kd._varis == null) {
          if (uz > Math.max(0.5, adim)) { kd.x += dx / uz * adim; kd.y += dy / uz * adim; kd.yon = dx >= 0 ? 1 : -1; kd.poz = 'yuru'; kd.kos = !!h.kisi; }
          else { kd.x = b.x; kd.y = b.y; kd._varis = ms; }
        }
        if (kd._varis != null) {
          const t = Math.max(0, ms - kd._varis);
          kd.poz = 'otur';
          if (h.masa != null) { const st = this.koltuklar[h.masa]; if (st && st.dolu) { kd.poz = 'ye'; kd.olay = { tur: 'mama', kisi: this.kisiler.get(st.dolu), t }; } else kd.poz = t > 2500 ? 'yat' : 'otur'; }
          else if (b.kisi) { kd.olay = { tur: 'sev', kisi: b.kisi, t }; kd.yon = b.kisi.x > kd.x ? 1 : -1; }
          else if (t > (h.dinlen ? 1500 : 4000) && (tohum(kd.id + ':y:' + seg) < 0.7)) kd.poz = 'yat';
          if (kd.olay && kd._miyavSeg !== seg) { kd._miyavSeg = seg; const g = this._ga; if (g && kd.x > g.x0 && kd.x < g.x1 && kd.y > g.y0 && kd.y < g.y1) this._kediDinleyici.forEach(f => { try { f(kd); } catch (x) {} }); }
          if (kd.olay && kd.olay.tur === 'sev' && kd.olay.kisi) kd.olay.kisi._sevT = now;
        }
        liste.push({ tip: 'kedi', kd, x: kd.x, y: kd.y, serit: kd.y });
      }
      // köpek grubu: yuvada yatar/oturur; yakından yürüyen biri geçerse ~%10 ihtimalle (ortak saat dilimiyle) kısa bir kovalama, sonra dönüş
      this._kopekGuncelle(now, T, liste);
      // güvercinler: çeşme önünde gagalar, biri yaklaşınca kanat çırpıp biraz öteye konar
      if (this.guvercinler) for (const g of this.guvercinler) {
        const dt = g.son ? Math.min(200, now - g.son) : 0; g.son = now;
        const tt = T / 1000 + g.i * 1.7, hx = g.ax + Math.sin(tt * 0.13 + g.i) * 9, hy = g.ay + Math.cos(tt * 0.11 + g.i * 2) * 4;
        if (!g.x) { g.x = hx; g.y = hy; }
        let yakin = false; for (const k of this.kisiler.values()) if (Math.abs(k.x - g.x) < 16 && Math.abs(k.serit - g.y) < 8) { yakin = true; break; }
        if (yakin && g.ucus === 0) { g.ucus = 0.001; g.kac = { x: g.x + (g.x < MEYDAN.x ? -26 : 26), y: g.y + 6 }; }
        if (g.ucus > 0) { g.ucus += dt / 900; const h = g.kac; g.x += (h.x - g.x) * Math.min(1, dt / 300); g.y += (h.y - g.y) * Math.min(1, dt / 300); if (g.ucus >= 1) { g.ucus = 0; g.ax = h.x; g.ay = h.y; g.donus = T + 20000; } }
        else { if (g.donus && T > g.donus) { g.ax += ((MEYDAN.x + [-40, -26, 30, 44, -12, 18][g.i]) - g.ax) * 0.5; g.ay += ((MEYDAN.y + [30, 44, 34, 46, 54, 52][g.i]) - g.ay) * 0.5; g.donus = T + 20000; }
          const ox = g.x; g.x += (hx - g.x) * Math.min(1, dt / 1500); g.y += (hy - g.y) * Math.min(1, dt / 1500); g.yon = g.x >= ox ? 1 : -1; g.gaga = Math.floor(tt * 2.3) % 3 === 0; }
        liste.push({ tip: 'guvercin', g, x: g.x, y: g.y, serit: g.y });
      }
      this.nesneler = this._statikNesne.concat(liste).sort((a, b) => a.serit - b.serit);
    }
    _kopekGuncelle(now, T, liste) {
      if (!this.kopekler) this.kopekler = [[-16, 2, '#8a5a34', '#6b4426', '#f2e6d0'], [12, -2, '#2a2622', '#16130f', '#f2f2ee'], [2, 10, '#d8b47a', '#b8945a', '#f6ecd8'], [24, 9, '#f2efe6', '#d0c8b8', '#5a3a22']].map(([ox, oy, g, k, d], i) => ({ i, ox, oy, g, k, d, x: KOPEK.x + ox, y: KOPEK.y + oy, yon: ox < 0 ? 1 : -1 }));
      const dilim = Math.floor(T / KOPEK_MS);
      if (this._kopekDilim !== dilim) {
        this._kopekDilim = dilim;
        if (!this._kovala || T - this._kovala.bas > 7000) {
          const adaylar = [...this.kisiler.values()].filter(k => k.durum !== 'izle' && k.durum !== 'olay' && k.x < IX && Math.hypot(k.x - KOPEK.x, (k.serit - KOPEK.y) * 1.3) < 95).sort((a, b) => a.id < b.id ? -1 : 1);
          const k = adaylar.find(k => tohum(k.id + ':kopek:' + dilim) < 0.1);
          if (k) { this._kovala = { id: k.id, bas: dilim * KOPEK_MS }; const g = this._ga; if (g && KOPEK.x > g.x0 - 40 && KOPEK.x < g.x1 + 40 && KOPEK.y > g.y0 - 40 && KOPEK.y < g.y1 + 40) (this._kopekDinleyici || []).forEach(f => { try { f(KOPEK); } catch (x) {} }); }
        }
      }
      const kv = this._kovala, ks = kv ? T - kv.bas : 1e9, hedefK = kv ? this.kisiler.get(kv.id) : null, kosu = ks < 2600 && hedefK;
      if (kosu) hedefK._korkT = now;
      for (const p of this.kopekler) {
        const dt = p.son ? Math.min(200, now - p.son) : 0; p.son = now;
        let tx = KOPEK.x + p.ox, ty = KOPEK.y + p.oy, hiz = 18;
        if (kosu) { const a = Math.atan2(hedefK.serit - KOPEK.y, hedefK.x - KOPEK.x), d = Math.min(110, Math.hypot(hedefK.x - KOPEK.x, hedefK.serit - KOPEK.y)); tx = KOPEK.x + Math.cos(a) * d + p.ox * 0.6 - 10 * Math.cos(a); ty = KOPEK.y + Math.sin(a) * d + p.oy * 0.6; hiz = 52; }
        const dx = tx - p.x, dy = ty - p.y, uz = Math.hypot(dx, dy), adim = hiz * dt / 1000;
        if (uz > Math.max(0.5, adim)) { p.x += dx / uz * adim; p.y += dy / uz * adim; p.yon = dx >= 0 ? 1 : -1; p.poz = kosu ? 'kos' : 'yuru'; }
        else { p.x = tx; p.y = ty; p.poz = kosu ? 'havla' : (tohum('kp' + p.i + ':' + Math.floor(T / 15000)) < 0.55 ? 'yat' : 'otur'); if (!kosu) p.yon = p.ox < 0 ? 1 : -1; }
        liste.push({ tip: 'kopek', p, x: p.x, y: p.y, serit: p.y });
      }
      if (kosu && hedefK) liste.push({ tip: 'unlem', x: hedefK.x, y: hedefK.serit, serit: hedefK.serit + 0.5 });
    }
    kopekDinle(fn) { (this._kopekDinleyici = this._kopekDinleyici || []).push(fn); }
    _kediYasak(k) { return ['ucus', 'cikis', 'olay', 'mola', 'mola_git'].includes(k.durum) || k.x > IX - 40; }
    _kediCiz(n, now) {
      const c = this.ctx, kd = n.kd, az = this.azHareket, x = Math.round(n.x), y = Math.round(n.y), yon = kd.yon;
      const X = dx => yon > 0 ? x + dx : x - dx - 1;
      const R = (dx, dy, w, h, col) => { c.fillStyle = col; const xx = yon > 0 ? x + dx : x - dx - w; c.fillRect(xx, y + dy, w, h); };
      c.fillStyle = 'rgba(20,30,20,.22)'; c.beginPath(); c.ellipse(x, y + 1, 6, 1.5, 0, 0, Math.PI * 2); c.fill();
      const ad = az ? 0 : Math.floor(now / (kd.kos ? 120 : 280)) % 2, kuyruk = az ? 0 : Math.round(Math.sin(now / 300) * 1);
      if (kd.poz === 'yuru') {
        R(-5, -6, 9, 4, kd.g); R(-5, -3, 9, 1, kd.k);
        R(-4, -2, 1, 2 - ad, kd.k); R(-2, -2, 1, 1 + ad, kd.g); R(1, -2, 1, 2 - ad, kd.k); R(3, -2, 1, 1 + ad, kd.g);
        R(3, -9, 4, 4, kd.g); R(3, -10, 1, 1, kd.g); R(6, -10, 1, 1, kd.g); R(5, -8, 1, 1, kd.goz); R(7, -7, 1, 1, '#ff9fc4');
        R(-7, -8 + kuyruk, 2, 1, kd.g); R(-6, -7, 1, 2, kd.g);
      } else if (kd.poz === 'ye') {
        R(-4, -5, 8, 4, kd.g); R(-4, -2, 8, 2, kd.k); R(4, -4, 4, 3, kd.g); R(6, -2, 1, 1, kd.goz);
        R(-6, -4 + kuyruk, 2, 1, kd.g);
        c.fillStyle = '#c98a5a'; c.fillRect(X(8), y - 1, 2, 1);   // mama
      } else if (kd.poz === 'yat') {
        R(-4, -4, 9, 4, kd.g); R(-4, -1, 9, 1, kd.k); R(3, -7, 4, 4, kd.g); R(3, -8, 1, 1, kd.g); R(6, -8, 1, 1, kd.g); R(5, -5, 2, 1, kd.k);
        R(-6, -2, 3, 1, kd.g);
      } else {   // oturuyor (dik)
        R(-2, -7, 5, 7, kd.g); R(-2, -1, 5, 1, kd.k); R(1, -11, 4, 4, kd.g); R(1, -12, 1, 1, kd.g); R(4, -12, 1, 1, kd.g); R(3, -10, 1, 1, kd.goz);
        R(-4, -2 + kuyruk, 2, 1, kd.g); R(-5, -3 + kuyruk, 1, 1, kd.g);
      }
      if (kd.desen === 'serit') { R(-3, -6, 1, 3, kd.d); R(0, -6, 1, 3, kd.d); R(4, -9, 1, 1, kd.d); }
      else if (kd.desen === 'yama') { R(-4, -6, 3, 2, kd.d[0]); R(1, -6, 2, 2, kd.d[1]); R(4, -9, 2, 1, kd.d[0]); }
      else if (kd.desen === 'smokin') { R(1, -4, 2, 2, kd.d); R(5, -7, 2, 1, kd.d); }
      if (kd.olay) {
        const t = kd.olay.t;
        if (kd.olay.tur === 'mama' && t < 1200 && !az && kd.olay.kisi) {   // masadan yemek atılır
          const p = t / 1200, k = kd.olay.kisi, sx = k.x, sy = k.serit - 14;
          c.fillStyle = '#c98a5a'; c.fillRect(Math.round(sx + (X(8) - sx) * p), Math.round(sy + (y - 1 - sy) * p - Math.sin(p * Math.PI) * 8), 2, 2);
        }
        if (t < 2600) {   // miyav / kalp
          const by = y - 18 - Math.min(4, t / 300);
          c.globalAlpha = Math.min(1, (2600 - t) / 600);
          if (kd.olay.tur === 'sev') { c.fillStyle = '#ff4a7d'; c.fillRect(x - 2, by, 2, 2); c.fillRect(x + 1, by, 2, 2); c.fillRect(x - 1, by + 2, 3, 1); c.fillRect(x, by + 3, 1, 1); }
          else { c.fillStyle = '#0a0f1c'; c.fillRect(x - 6, by - 1, 13, 7); c.fillStyle = '#fff'; c.fillRect(x - 5, by, 11, 5); yaz(c, 'MV', x - 4, by, '#5a3a8a'); }
          c.globalAlpha = 1;
        }
      }
    }

    // ================================================================ kişilere ekler (yemek-içmek, aksesuar, sohbet, sigara)
    _animSec(k, now, anim) {
      if (k._chat && k._bankta && k.durum === 'olay') return { anim: 'otur', f: 0 };   // chat'teki: bankta oturur (planlayıcı dışında)
      if (k.durum === 'izle' && k.koltuk != null) { const s = this.koltuklar[k.koltuk]; if (s && s.ayakta) return { anim: 'bekle', f: this.azHareket ? 0 : Math.floor((now + k.faz) / 500) % 4 }; }
      return super._animSec(k, now, anim);
    }
    // sohbet emojisi: küçük beyaz balon içinde gerçek emoji; kameranın yakınlığına göre keskin çizilir (önbellekli)
    _emoji(c, x, y, e) {
      const r = Math.max(1, Math.min(8, Math.ceil(this.s || 2))), key = e + '|' + r, m = this._emojiS || (this._emojiS = new Map());
      let im = m.get(key);
      if (!im) { im = document.createElement('canvas'); im.width = im.height = 9 * r; const g = im.getContext('2d'); g.font = `${8 * r}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 4.5 * r, 5 * r); m.set(key, im); }
      c.fillStyle = '#0a0f1c'; c.fillRect(x - 2, y - 2, 15, 13); c.fillStyle = '#f7fbff'; c.fillRect(x - 1, y - 1, 13, 11); c.fillRect(x + 1, y + 10, 3, 1); c.fillRect(x + 2, y + 11, 1, 1);
      c.drawImage(im, x + 1, y, 9, 9);
    }
    _sohbetEmoji(anahtar, sira, tip) {
      const L = tip === 'kahve' ? ['☕', '😊', '🍪', '💬', '😂', '☕'] : tip === 'bank' ? ['💬', '😂', '👀', '🔥', '🎮', '👏', '😮', '❤️'] : ['💬', '😂', '🤔', '👀', '🎮', '🔥', '❤️', '😄', '🙌', '😮'];
      return L[(hashSayi(anahtar) + sira * 7) % L.length];
    }
    _miniBalon(c, x, y, tur) {
      c.fillStyle = '#0a0f1c'; c.fillRect(x - 1, y - 1, 11, 8); c.fillStyle = '#f2fbfa'; c.fillRect(x, y, 9, 6); c.fillRect(x + 1, y + 6, 2, 1);
      c.fillStyle = ['#ff4a7d', '#1f9e93', '#5a6690', '#e0913a', '#3a6ff0', '#7a4a2a'][tur % 6];
      switch (tur % 6) {
        case 0: c.fillRect(x + 2, y + 1, 2, 2); c.fillRect(x + 5, y + 1, 2, 2); c.fillRect(x + 3, y + 3, 3, 1); c.fillRect(x + 4, y + 4, 1, 1); break;   // kalp
        case 1: c.fillRect(x + 5, y + 1, 1, 4); c.fillRect(x + 3, y + 4, 2, 1); c.fillRect(x + 6, y + 1, 1, 1); break;   // nota
        case 2: for (const dx of [2, 4, 6]) c.fillRect(x + dx, y + 3, 1, 1); break;   // …
        case 3: c.fillRect(x + 4, y + 1, 1, 3); c.fillRect(x + 4, y + 5, 1, 1); break;   // !
        case 4: c.fillRect(x + 1, y + 1, 1, 4); c.fillRect(x + 3, y + 1, 1, 4); c.fillRect(x + 1, y + 3, 3, 1); c.fillRect(x + 5, y + 2, 3, 3); c.fillStyle = '#f2fbfa'; c.fillRect(x + 6, y + 3, 1, 1); break;   // ha
        default: c.fillRect(x + 2, y + 2, 4, 3); c.fillRect(x + 6, y + 3, 1, 1); c.fillStyle = '#e8d8b8'; c.fillRect(x + 2, y + 2, 4, 1); break;   // kahve
      }
    }

    _ekCiz(k, x, y, now, anim) {
      const c = this.ctx, az = this.azHareket, T = this.ortakZaman(), fx = px => (k.yon > 0 ? x + px : x + 31 - px);
      this._aksesuar(k, x, y, now, anim, fx);
      if (k._dans) { this._dansEk(c, k, x, y, now); if (k._dans.bas) return; }
      if (k._sevT && now - k._sevT < 400 && !az) { c.fillStyle = '#ff4a7d'; const by = y - 2 - Math.floor((now / 120) % 4); c.fillRect(x + 22, by, 2, 2); c.fillRect(x + 25, by, 2, 2); c.fillRect(x + 23, by + 2, 3, 1); }
      // sohbet çifti
      if (k._cift && k._cift.faz === 'bulus' && !k.balon) {
        const cf = k._cift, o = cf.a === k ? cf.b : cf.a, yakin = Math.abs(k.x - o.x) < 18 && Math.abs(k.serit - o.serit) < 4 && k.durum !== 'gez' && o.durum !== 'gez';
        if (yakin) {
          k.yon = o.x > k.x ? 1 : -1;
          const ts = T % SOSYAL_MS;
          if (!k._selamT || now - k._selamT > 30000) { k._selamT = now; k.elSalla = now; }   // karşılaşınca selam
          if (cf.tip !== 'selam') {
            const konusan = Math.floor(ts / 2600) % 2 === (cf.a === k ? 0 : 1), sira = Math.floor(ts / 2600);
            if (konusan && (ts % 2600) < 2000) { const e = this._sohbetEmoji(cf.anahtar, sira, cf.tip); this._emoji(c, x + 16, y - 9, e); if (e === '😂' && !o.hop && !az && (ts % 2600) < 120) o.hop = now; }   // komik bir şey → karşısındaki güler (zıplar)
            if (cf.tip === 'muhabbet' && cf.sure - ts < 2500 && cf.sure - ts > 0 && !k._vedaT) { k._vedaT = now; k.elSalla = now; }   // vedalaşma
          }
        }
      } else k._vedaT = 0;
      if (k._bankta && k.koltuk != null && !k.balon && !k.etiket && !az) {   // bankta yan yana oturanlar ara sıra sohbet eder (ortak saat)
        const Y = this._chatKoltuklar(), i = Y.indexOf(k.koltuk), j = i ^ 1, kom = j >= 0 && j < Y.length ? this.koltuklar[Y[j]] : null, o = kom && kom.dolu && this.kisiler.get(kom.dolu);
        if (i >= 0 && o && o._bankta) {
          const W = Math.floor(T / 9000), ts = T % 9000, cift = (i >> 1) + ':' + W;
          if (tohum('bank:' + cift) < 0.35 && ts < 7000) { const sira = Math.floor(ts / 1750); if (sira % 2 === (i & 1) && ts % 1750 < 1400) this._emoji(c, x + 16, y - 3, this._sohbetEmoji('bank' + cift, sira, 'bank')); }
        }
      }
      if (k.durum !== 'izle' || k.koltuk == null) return super._ekCiz(k, x, y, now, anim);
      const s = this.koltuklar[k.koltuk]; if (!s) return;
      if (s.tur === 'kafe') return this._ikram(k, s, x, y, now, fx);
      if (s.tur === 'dertli') return this._sigara(k, x, y, now, fx);
      if (s.tur === 'dinle') { if (!az && ((now + k.faz * 3) % 5000) < 1600) this._miniBalon(c, x + 17, y - 1, 1); return; }
      if (s.cim) return;
      return super._ekCiz(k, x, y, now, anim);
    }

    _ikram(k, s, x, y, now, fx) {   // mekâna göre: kafe → kahve + tost · çaycı → ince belli bardakta çay · pub → köpüklü içecek
      const c = this.ctx, az = this.azHareket, faz = (now + k.faz * 7) % 8000, yudum = !az && faz < 1400;
      const masaX = s.mx, ust = s.dukkan === 'cay' ? s.serit - 8 : s.dukkan === 'pub' ? s.serit - 13 : s.serit - 12;
      const tx = yudum ? fx(20) : (k.yon > 0 ? masaX - 5 : masaX + 2), ty = yudum ? y + 17 : ust - 3;
      const R = (xx, yy, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(xx), Math.round(yy), w, h); };
      if (s.dukkan === 'cay') {
        if (!yudum) R(tx - 1, ty + 4, 5, 1, '#e9e9e2');   // tabak
        R(tx, ty, 3, 1, '#eaf6fa'); R(tx, ty + 1, 3, 1, '#b8321a'); R(tx + 1, ty + 2, 1, 1, '#9c2a14'); R(tx, ty + 3, 3, 1, '#c0461f');
        if (!yudum && !az && Math.floor(now / 400) % 3 === 0) R(tx + 1, ty - 2, 1, 1, 'rgba(240,245,255,.6)');
      } else if (s.dukkan === 'pub') {
        R(tx - 1, ty - 1, 5, 6, '#2a1810'); R(tx, ty + 1, 3, 4, '#f2b33a'); R(tx, ty, 3, 1, '#fff7e6'); R(tx + 3, ty + 1, 1, 3, '#2a1810');
        if (!az && !yudum) { R(tx + 1, ty - 1 - (Math.floor(now / 300) % 3), 1, 1, '#fff7e6'); }
      } else {
        R(tx - 1, ty - 1, 5, 5, '#0a0f1c'); R(tx, ty, 3, 3, '#f6f1e8'); R(tx, ty, 3, 1, '#6b3a1f');
        if (!yudum) { R(tx - 1, ty + 3, 5, 1, '#e9e9e2'); const sx = k.yon > 0 ? masaX + 1 : masaX - 5; R(sx, ust - 2, 4, 3, '#d9a45a'); R(sx, ust - 2, 4, 1, '#b07a3a'); R(sx - 1, ust + 1, 6, 1, '#e9e9e2'); }   // tost tabağı
        if (!yudum && !az) { const u = Math.floor(now / 250) % 4; c.fillStyle = 'rgba(240,245,255,.55)'; c.fillRect(tx + (u % 2), ty - 2 - u, 1, 1); }
      }
      // masada sohbet (birlikte kahveye gelen çift)
      if (k._cift && k._cift.faz === 'kahve' && !k.balon) { const ts = this.ortakZaman() % SOSYAL_MS, konusan = Math.floor(ts / 3000) % 2 === (k._cift.a === k ? 0 : 1); if (konusan && ts % 3000 < 2200) this._emoji(c, x + 16, y - 6, this._sohbetEmoji(k._cift.anahtar, Math.floor(ts / 3000), 'kahve')); }
    }

    _sigara(k, x, y, now, fx) {   // dertli takıl: denize bakıp sigara
      const c = this.ctx, az = this.azHareket, faz = (now + k.faz * 5) % 6000, cek = !az && faz < 1500;
      const sx = cek ? fx(19) : fx(23), sy = cek ? y + 15 : y + 23;
      c.fillStyle = '#f2f2ee'; c.fillRect(sx, sy, 3, 1); c.fillStyle = (az || Math.floor(now / 200) % 2) ? '#ff6a2a' : '#ffb02e'; c.fillRect(k.yon > 0 ? sx + 3 : sx - 1, sy, 1, 1);
      k._kor = { x: k.yon > 0 ? sx + 3 : sx - 1, y: sy, t: now, cek };
      if (!az) for (let i = 0; i < 4; i++) {
        const p = ((now / 2600) + i / 4) % 1, dx = Math.round(Math.sin(p * 6 + i) * 2 + p * 3 * (k.yon > 0 ? 1 : -1));
        c.globalAlpha = (1 - p) * 0.8; c.fillStyle = '#eef2f6'; c.fillRect((k.yon > 0 ? sx + 3 : sx - 1) + dx, Math.round(sy - 2 - p * 16), p > 0.5 ? 2 : 1, 1);
      }
      c.globalAlpha = 1;
      if (!az && ((now + k.faz * 11) % 20000) < 2200 && !k.balon) this._miniBalon(c, x + 17, y + 2, 2);
    }

    _aksesuar(k, x, y, now, anim, fx) {   // eldeki eşyaya küçük işlev
      const el = k.gorunum && k.gorunum.el; if (!el || el === 'yok' || this.azHareket || k._duelKare) return;
      const c = this.ctx, otur = anim === 'otur' || anim === 'uyu', oy = otur ? 6 : 0, faz = (now + k.faz * 13) % 5000;
      if (el === 'asa' && faz < 900) { const p = faz / 900; c.fillStyle = ['#ffffff', '#36e5d3', '#ffd23f'][Math.floor(p * 3)]; c.fillRect(fx(23 + Math.round(Math.cos(p * 6) * 2)), y + 8 + oy - Math.round(p * 5), 1, 1); c.fillRect(fx(23 - Math.round(Math.cos(p * 6) * 2)), y + 10 + oy - Math.round(p * 3), 1, 1); }
      else if (el === 'kilic' && faz < 500) { c.fillStyle = '#ffffff'; c.fillRect(fx(23), y + 14 + oy - Math.round(faz / 500 * 7), 1, 2); }
      else if (el === 'kepce' && faz < 2200) { c.fillStyle = 'rgba(240,245,255,.6)'; const u = Math.floor(faz / 300); c.fillRect(fx(26 + (u % 2)), y + 16 + oy - u, 1, 1); }
      else if (el === 'dondurma' && this._gd && this._gd.isik > 0.5 && faz < 1600) { c.fillStyle = '#ff9fc4'; c.fillRect(fx(22), y + 24 + oy + Math.floor(faz / 400), 1, 1); }
      else if (el === 'kalkan' && faz < 600) { c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(fx(21 + Math.floor(faz / 120)), y + 20 + oy, 1, 1); }
    }

    // ================================================================ arayüz: saat, görünüm düğmesi, yakınlaştırma
    _hudCiz(now) {
      if (!this.hud) { this._dugmeler = []; return; }
      const c = this.ctx, d = this.dpr || 1, gd = this._gd, fs = Math.round(13 * d), pad = Math.round(7 * d);
      c.setTransform(1, 0, 0, 1, 0, 0);
      this._fisekCiz(now);
      // yağan kar (ekran uzayında, kamera ile hafif paralaks); tane sayısı cihaza göre sınırlı
      if (this.kar) {
        const W = this.c.width, H = this.c.height, hafif = this._dar() || (navigator.hardwareConcurrency || 8) <= 4 || (this.fpsMax && this.fpsMax <= 15);
        const n = Math.min(hafif ? 70 : 220, Math.round(W * H / (d * d) / 2600)), t = this.azHareket ? 0 : now / 1000, k = this.kam;
        const ox = -k.x * k.z, oy = -k.y * k.z, gece = gd.gece || 0;
        for (let i = 0; i < n; i++) {
          const s1 = (Math.sin(i * 12.9898) * 43758.5453) % 1, s2 = (Math.sin(i * 78.233) * 12345.678) % 1, s3 = Math.abs((Math.sin(i * 3.17) * 9871.31) % 1);
          const yak = 0.2 + s3 * 0.6, boy = Math.max(1, Math.round((1 + Math.floor(s3 * 2.3)) * d)), hiz = (16 + s3 * 30) * d;
          const x = ((Math.abs(s1) * W + Math.sin(t * 0.7 + i) * 9 * d + ox * yak) % W + W) % W, y = ((Math.abs(s2) * H + t * hiz + oy * yak) % H + H) % H;
          const a = (0.55 + s3 * 0.45) * (1 - gece * 0.3); c.fillStyle = `rgba(120,140,170,${a * 0.55})`; c.fillRect(Math.round(x), Math.round(y) + boy, boy, Math.max(1, Math.round(d)));
          c.fillStyle = `rgba(248,251,255,${a})`; c.fillRect(Math.round(x), Math.round(y), boy, boy);
        }
      }
      // bölge geçişi karartması
      if (this.kam.gecis) { const t = (now - this.kam.gecis) / 450; if (t < 1) { c.fillStyle = `rgba(7,11,18,${(1 - t) * 0.85})`; c.fillRect(0, 0, this.c.width, this.c.height); } else this.kam.gecis = 0; }
      c.font = `600 ${fs}px "Silkscreen", "Pixelify Sans", ui-monospace, monospace`; c.textBaseline = 'middle';
      const kutu = (x, y, w, h, vurgu) => { c.fillStyle = 'rgba(7,11,18,.72)'; c.fillRect(x, y, w, h); c.fillStyle = vurgu || '#36e5d3'; c.fillRect(x, y + h - Math.max(1, Math.round(d)), w, Math.max(1, Math.round(d))); };
      this._dugmeler = [];
      // saat (sağ üst)
      const simge = gd.faz === 'gece' ? '☾' : gd.faz === 'gunduz' ? '☀' : '◐', yazi = simge + ' ' + gd.saat;
      const sw = Math.ceil(c.measureText(yazi).width) + pad * 2, sh = fs + pad * 1.4, sx = this.c.width - sw - pad, sy = pad;
      kutu(sx, sy, sw, sh, gd.faz === 'gece' ? '#7b5cff' : '#ffc83d'); c.fillStyle = '#f2fbfa'; c.fillText(yazi, sx + pad, sy + sh / 2 + d);
      // hava düğmesi (saatin altında): karlı ↔ normal
      const ht = this.kar ? '❄ Karlı' : '☁ Kar yağsın', hw = Math.ceil(c.measureText(ht).width) + pad * 2, hx = this.c.width - hw - pad, hy = sy + sh + pad;
      kutu(hx, hy, hw, sh, '#9fd8ff'); c.fillStyle = '#eef8ff'; c.fillText(ht, hx + pad, hy + sh / 2 + d);
      this._dugmeler.push({ x: hx, y: hy, w: hw, h: sh, f: () => this.hava(!this.kar) });
      // kamp ↔ iskele
      const balikci = [...this.kisiler.values()].filter(k => k.is === 'balik').length;
      const bt = this.kam.bolge === 'kamp' ? `🎣 İskeleye geç${balikci ? ' (' + balikci + ')' : ''}` : '⛺ Kampa dön';
      const bw = Math.ceil(c.measureText(bt).width) + pad * 2, k = this.kam;
      const [wx, wy] = k.bolge === 'kamp' ? [ISK.x, ISK.y0 - 30] : [GIRIS.x, ALT - 40];   // iskelenin / giriş tabelasının hemen üstü
      const ust = pad * 2 + sh, bx = sinir((wx - k.x) * k.z - bw / 2, pad, this.c.width - bw - pad - (this.kameraAcik ? sh + pad : 0)), by = sinir((wy - k.y) * k.z - sh, ust, this.c.height - sh - pad);
      kutu(bx, by, bw, sh, '#ffc83d'); c.fillStyle = '#ffe7b0'; c.fillText(bt, bx + pad, by + sh / 2 + d);
      this._dugmeler.push({ x: bx, y: by, w: bw, h: sh, f: () => { if (this.kameraAcik) this.kamTakip = 'elle'; this.gorunum(this.kam.bolge === 'kamp' ? 'iskele' : 'kamp'); } });
      // takip durduysa: karakterime dön / otomatik kamera
      if (this.kameraAcik && this.kamTakip === 'elle') {
        const ben = this._benBul(), yt = ben ? '◎ Karakterime dön' : '◎ Otomatik kamera', tw2 = Math.ceil(c.measureText(yt).width) + pad * 2;
        kutu(pad, pad, tw2, sh, '#36e5d3'); c.fillStyle = '#d8fffa'; c.fillText(yt, pad + pad, pad + sh / 2 + d);
        this._dugmeler.push({ x: pad, y: pad, w: tw2, h: sh, f: () => { this.kamTakip = null; this._kal = null; this._takipSon = 0; } });
      }
      if (!this.kameraAcik) return;   // kamera kapalıysa +/− yok
      // + / −
      const z = Math.round(sh), zx = this.c.width - z - pad, zy = this.c.height - z * 2 - pad - d * 4;
      kutu(zx, zy, z, z); kutu(zx, zy + z + d * 4, z, z);
      c.fillStyle = '#f2fbfa'; c.textAlign = 'center'; c.fillText('+', zx + z / 2, zy + z / 2 + d); c.fillText('−', zx + z / 2, zy + z * 1.5 + d * 4 + d); c.textAlign = 'left';
      this._dugmeler.push({ x: zx, y: zy, w: z, h: z, f: () => { this.kamTakip = 'elle'; this._yakinlas(1.35, this.c.width / 2, this.c.height / 2); } }, { x: zx, y: zy + z + d * 4, w: z, h: z, f: () => { this.kamTakip = 'elle'; this._yakinlas(1 / 1.35, this.c.width / 2, this.c.height / 2); } });
    }
  }

  window.KampDunyasiV3 = KampDunyasiV3;
})();

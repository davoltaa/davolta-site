/* Yayın Odası — katmanlı karakter çizici (tarayıcıda, bağımlılıksız).
 *
 * Bir izleyicinin karakteri küçük bir JSON'dur (≈300 bayt):
 *   { v:1, ten:'#e8b48a', goz:'#3a6ff0', sac:'kivircik', sacR:'#6b3e26', ... }
 * YOKarakter.sheet(json) → 128x160 canvas (4 sütun x 5 satır, 32x32 kare):
 *   satırlar: bekle(4) · yuru(4) · sevin(4) · otur(2) · uyu(2)  (hazır atlasla aynı düzen)
 * YOKarakter.dogrula(json) → izin listesi dışındaki her şeyi atar (sunucuda da aynısı kullanılmalı).
 *
 * Stil uret_sprite.py ile aynı: 32x32, otomatik koyu kontur, turkuaz dokunuş.
 */
(function () {
  const S = 32;
  const hx = s => { s = String(s).replace('#', ''); return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; };
  const koyu = (c, k = 0.72) => [Math.round(c[0] * k), Math.round(c[1] * k), Math.round(c[2] * k)];
  const acik = (c, k = 0.35) => c.map(v => Math.round(v + (255 - v) * k));
  const parlaklik = c => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
  const OUT = hx('#0a0f1c'), NEON = hx('#36e5d3'), BEYAZ = hx('#f2fbfa'), GOZ = hx('#141826');
  const NEON_K = hx('#1f9e93'), KAMP_LACI = hx('#1b2440');
  const MAHKUM_B = hx('#e8ecef'), MAHKUM_S = hx('#1a1d26'), TOP = hx('#3a3f4d'), ZINCIR = hx('#9aa4b8');

  // ------------------------------------------------------------ seçenekler
  // [id, ad, kilit, odul] — kilit:1 → kilitli (DavCoin dükkânı / rozet). odul: metin varsa SATILMAZ, sadece kazanılır
  // (editörde "🏆 Ödül: <metin>" olarak görünür). Fiyatlar burada değil, Worker'da.
  const SECENEK = {
    sac: [
      ['kel', 'Kel'], ['kisa', 'Kısa'], ['kakul', 'Kaküllü'], ['duz', 'Düz uzun'], ['kut', 'Küt'],
      ['kivircik', 'Kıvırcık afro'], ['uzun_kivircik', 'Uzun kıvırcık'], ['dalgali', 'Uzun dalgalı'],
      ['topuz', 'Topuz'], ['atkuyruk', 'At kuyruğu'], ['orgu', 'Örgü'],
      ['dikenli', 'Dikenli'], ['ibik', 'İbik', 1],
    ],
    ust: [
      ['tisort', 'Tişört'], ['atlet', 'Atlet'], ['kapson', 'Kapüşonlu'], ['ceket', 'Ceket'], ['kazak', 'Kazak'],
      ['elbise', 'Elbise'], ['tulum', 'Tulum'], ['asci', 'Aşçı ceketi + önlük', 1], ['cubbe', 'Büyücü cüppesi', 1], ['zirh', 'Şövalye zırhı', 1],
      ['kamp_ceket', 'Gece kampı ceketi', 1, '50 saat izleyene'],
    ],
    alt: [['pantolon', 'Pantolon'], ['sort', 'Şort'], ['etek', 'Etek'], ['kareli', 'Kareli aşçı pantolonu', 1], ['zirhalt', 'Zırh dizlik', 1]],
    ayak: [['spor', 'Spor ayakkabı'], ['kundura', 'Kundura'], ['bot', 'Bot'], ['sivri', 'Sivri büyücü pabucu', 1], ['demir', 'Demir çizme', 1]],
    el: [['yok', 'Boş'], ['fener', 'Fener'], ['dondurma', 'Dondurma'], ['kepce', 'Kepçe', 1], ['asa', 'Büyücü asası', 1], ['kilic', 'Kılıç', 1], ['kalkan', 'Kalkan', 1]],
    sapka: [
      ['yok', 'Yok'], ['bere', 'Bere'], ['ponpon', 'Ponponlu bere'], ['kep', 'Kep'], ['kep_ters', 'Ters kep'],
      ['bandana', 'Bandana'], ['cicek', 'Çiçek toka'], ['kulaklik', 'Kulaklık'], ['kapuson', 'Kapüşon'],
      ['kedi', 'Kedi kulağı', 1], ['tilki', 'Tilki kapüşonu', 1], ['boynuz', 'Boynuz', 1], ['korsan', 'Korsan', 1],
      ['asci', 'Aşçı şapkası', 1], ['buyucu', 'Büyücü şapkası', 1], ['kask', 'Şövalye kaskı', 1],
      ['tac_altin', 'Altın taç', 1, "ayın 1.'sine"], ['tac_gumus', 'Gümüş taç', 1, "ayın 2.'sine"], ['tac_bronz', 'Bronz taç', 1, "ayın 3.'süne"],
    ],
    gozluk: [['yok', 'Yok'], ['yuvarlak', 'Yuvarlak'], ['kare', 'Kare'], ['gunes', 'Güneş gözlüğü'], ['vizor', 'Neon vizör', 1], ['bant', 'Göz bandı', 1]],
    boyun: [['yok', 'Yok'], ['kolye', 'Kolye'], ['papyon', 'Papyon'], ['atki', 'Atkı'], ['buff', 'Boyunluk (buff)'], ['buff_maske', 'Buff (yüze çekili)'], ['madalyon', 'Neon madalyon', 1], ['kamp_atki', 'Kamp atkısı', 1, '20 saat izleyene']],
    sirt: [['yok', 'Yok'], ['canta', 'Sırt çantası'], ['pelerin', 'Pelerin', 1], ['kuyruk', 'Kuyruk', 1], ['efsane_pelerin', 'Efsane kamp pelerini', 1, '100 saat izleyene']],
    yuz: [['yok', 'Yok'], ['allik', 'Allık'], ['cil', 'Çil'], ['biyik', 'Bıyık'], ['kirli', 'Kirli sakal'], ['keci', 'Keçi sakal'], ['sakal', 'Gür sakal']],
    // Düello silahı: kampta görünmez, sadece düelloda elde. Kozmetik, güç vermez.
    silah: [['tahta_kilic', 'Tahta kılıç'], ['terlik', 'Anne terliği'], ['oklava', 'Oklava'],
      ['tava', 'Tava', 1], ['balik', 'Balık', 1], ['semsiye', 'Şemsiye', 1], ['altin_terlik', 'Altın terlik', 1]],
  };

  // Tek tıkla takım: sadece kıyafet alanlarını değiştirir; ten, saç ve göz kalır.
  const SET = {
    'Aşçı': { sapka: 'asci', sapkaR: '#36e5d3', ust: 'asci', ustR: '#f2f5f7', ust2R: '#36e5d3', alt: 'kareli', altR: '#22283b', ayak: 'kundura', ayakR: '#16131c', el: 'kepce', gozluk: 'yok', boyun: 'yok', sirt: 'yok' },
    'Büyücü': { sapka: 'buyucu', sapkaR: '#5b2bbf', ust: 'cubbe', ustR: '#5b2bbf', ust2R: '#ffe27a', alt: 'pantolon', altR: '#3b1d80', ayak: 'sivri', ayakR: '#5b2bbf', el: 'asa', boyun: 'yok', sirt: 'yok' },
    'Şövalye': { sapka: 'kask', sapkaR: '#b9c2d3', ust: 'zirh', ustR: '#9aa4b8', ust2R: '#6b4a2b', alt: 'zirhalt', altR: '#9aa4b8', ayak: 'demir', ayakR: '#7d8597', el: 'kilic', sirt: 'pelerin', sirtR: '#1f9e93', boyun: 'yok', gozluk: 'yok' },
    'Korsan': { sapka: 'korsan', sapkaR: '#c32a3a', ust: 'ceket', ustR: '#2a4a8a', ust2R: '#f2ead3', alt: 'pantolon', altR: '#3a2a22', ayak: 'bot', ayakR: '#2a1a12', el: 'kilic', gozluk: 'bant', gozlukR: '#111520' },
    'Kedi': { sapka: 'kedi', ust: 'kapson', ustR: '#2f2a4a', ust2R: '#ff7fb6', alt: 'pantolon', altR: '#1d1a30', sirt: 'kuyruk', yuz: 'allik' },
  };
  const RENK_ALANI = ['ten', 'goz', 'sacR', 'ustR', 'ust2R', 'altR', 'ayakR', 'sapkaR', 'gozlukR', 'boyunR', 'sirtR'];
  const PALET = {
    ten: ['#f6d3b3', '#f0c29a', '#e8b48a', '#c58a5c', '#8d5a3b', '#5e3a26'],
    goz: ['#141826', '#5a3a22', '#3a6ff0', '#2f9e5a', '#36e5d3', '#8a5cff'],
    sac: ['#16131c', '#3a2a22', '#6b3e26', '#d9622b', '#f0d27a', '#d9dbe6', '#ff7fb6', '#7bf04a', '#3a6ff0', '#36e5d3'],
    kiyafet: ['#36e5d3', '#1fb8a8', '#22283b', '#f2f5f7', '#d8384c', '#f2b232', '#3a6ff0', '#5b2bbf', '#3d8b5a', '#e8833a', '#f04a7a', '#2b3350', '#5a4636', '#9aa4b8'],
  };

  const VARSAYILAN = {
    v: 1, ten: '#e8b48a', goz: '#141826', sac: 'kisa', sacR: '#3a2a22',
    ust: 'kapson', ustR: '#1fb8a8', ust2R: '#f2fbfa', alt: 'pantolon', altR: '#2b3350', ayak: 'spor', ayakR: '#e9eef5',
    sapka: 'yok', sapkaR: '#d8384c', gozluk: 'yok', gozlukR: '#20263a', boyun: 'yok', boyunR: '#ffc83d',
    sirt: 'yok', sirtR: '#d68b3a', yuz: 'yok', el: 'yok', silah: 'tahta_kilic',
  };

  function dogrula(g) {
    const o = { ...VARSAYILAN };
    if (!g || typeof g !== 'object') return o;
    for (const alan of Object.keys(SECENEK)) if (SECENEK[alan].some(s => s[0] === g[alan])) o[alan] = g[alan];
    for (const alan of RENK_ALANI) if (typeof g[alan] === 'string' && /^#[0-9a-fA-F]{6}$/.test(g[alan])) o[alan] = g[alan].toLowerCase();
    return o;
  }

  // Aynı metin → hep aynı sayı dizisi (kullanıcı adından karakter üretmek için)
  function tohumlu(metin) {
    let h = 1779033703 ^ metin.length;
    for (let i = 0; i < metin.length; i++) { h = Math.imul(h ^ metin.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /** izin(alan, id) verilirse sadece izinli parçalar seçilir (kilit sistemi için). */
  function rastgele(sadeceUcretsiz = false, tohum = null, izin = null) {
    const R = tohum != null ? tohumlu(String(tohum).toLowerCase()) : Math.random;
    const sec = a => a[Math.floor(R() * a.length)];
    const o = { v: 1 };
    for (const alan of Object.keys(SECENEK)) {
      // ödül parçaları sadece izin verilmişse (kazanılmışsa) rastgele gelebilir
      let l = SECENEK[alan].filter(s => (!sadeceUcretsiz || !s[2]) && (!izin || izin(alan, s[0])) && (!s[3] || izin));
      // aksesuarlar çoğu zaman "yok" olsun, kalabalık durmasın
      if (['gozluk', 'boyun', 'sirt', 'yuz', 'sapka'].includes(alan) && R() < 0.5) l = l.filter(s => s[0] === 'yok');
      o[alan] = sec(l)[0];
    }
    o.ten = sec(PALET.ten); o.goz = sec(PALET.goz); o.sacR = sec(PALET.sac);
    o.ustR = sec(PALET.kiyafet); o.ust2R = sec(PALET.kiyafet); o.altR = sec(PALET.kiyafet);
    o.ayakR = sec(['#e9eef5', '#16131c', '#3a2a22', '#d8384c', '#36e5d3', '#f2b232']);
    o.sapkaR = sec(PALET.kiyafet); o.gozlukR = sec(['#20263a', '#d8384c', '#f2b232', '#f2f5f7']);
    o.boyunR = sec(['#ffc83d', '#d9dbe6', '#d8384c', '#36e5d3']); o.sirtR = sec(PALET.kiyafet);
    if ((o.sapka === 'kedi' || o.sapka === 'tilki') && (!izin || izin('sirt', 'kuyruk')) && !(sadeceUcretsiz && SECENEK.sirt.find(x => x[0] === 'kuyruk')[2])) o.sirt = R() < 0.6 ? 'kuyruk' : o.sirt;
    if (R() < 0.6) o.el = 'yok';
    return dogrula(o);
  }

  /** Siteye hiç girmemiş biri için Kick kullanıcı adından sabit görünüş: ten, saç, göz addan gelir, aksesuar yok. */
  function kullanicidan(ad) {
    const g = rastgele(true, 'yo:' + ad);
    return dogrula({ ...g, sapka: 'yok', gozluk: 'yok', boyun: 'yok', sirt: 'yok', el: 'yok' });
  }

  // ------------------------------------------------------------ piksel tuvali
  class Tuval {
    constructor(w = S, h = S, ox = 0) { this.w = w; this.h = h; this.ox = ox; this.p = new Array(w * h).fill(null); }
    px(x, y, c) { x += this.ox; if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = c; }
    sil(x, y) { x += this.ox; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = null; }
    rect(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.px(x, y, c); }
    kontur() {
      const ek = [];
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        if (this.p[y * this.w + x]) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= this.w || ny >= this.h) continue;
          const q = this.p[ny * this.w + nx];
          if (q && q !== OUT) { ek.push(y * this.w + x); break; }
        }
      }
      ek.forEach(i => { this.p[i] = OUT; });
    }
    yaz(ctx, ox, oy) {
      const im = ctx.createImageData(this.w, this.h);
      for (let i = 0; i < this.p.length; i++) {
        const c = this.p[i]; if (!c) continue;
        im.data[i * 4] = c[0]; im.data[i * 4 + 1] = c[1]; im.data[i * 4 + 2] = c[2]; im.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(im, ox, oy);
    }
  }

  // ------------------------------------------------------------ parçalar
  const TAM_KAFA = ['kask'];                                  // kafayı tamamen kaplar
  const SAC_GIZLER = ['kapuson', 'tilki', 'kask'];            // saçın çoğunu gizler
  const UST_SACI_EZER = ['bere', 'ponpon', 'kep', 'kep_ters', 'korsan', 'asci', 'buyucu', 'kapuson', 'tilki', 'kask'];

  function kafa(t, k, hy) {
    const ten = k.tenR;
    t.rect(9, hy, 22, hy + 12, ten);
    for (const [x, y] of [[9, hy], [22, hy], [9, hy + 12], [22, hy + 12]]) t.sil(x, y);
    t.rect(9, hy + 2, 9, hy + 10, koyu(ten, 0.85));
    t.px(11, hy + 7, koyu(ten, 0.8));
  }

  function yuz(t, k, hy, ifade) {
    const ey = hy + 6, ten = k.tenR, g = k.gozR, kapali = koyu(ten, 0.42);
    if (ifade === 'uyku') { t.rect(15, ey + 1, 16, ey + 1, kapali); t.rect(19, ey + 1, 20, ey + 1, kapali); }
    else if (ifade === 'kirp') { t.px(16, ey + 1, kapali); t.px(20, ey + 1, kapali); }
    else if (ifade === 'mutlu') {
      for (const bx of [15, 19]) { t.px(bx, ey + 1, GOZ); t.px(bx + 1, ey, GOZ); t.px(bx + 2, ey + 1, GOZ); }
      t.rect(18, ey + 3, 20, ey + 3, hx('#5a1f2a')); t.px(19, ey + 4, hx('#e0667a'));
    } else {
      // göz: üst piksel göz rengi, alt piksel koyu bebek
      const ust = parlaklik(g) < 60 && parlaklik(ten) < 150 ? BEYAZ : g;
      const alt = parlaklik(g) < 60 ? g : koyu(g, 0.45);
      for (const x of [16, 20]) { t.px(x, ey, ust); t.px(x, ey + 1, alt); }
    }
    const sac = k.sacRR;
    switch (k.yuz) {
      case 'allik': t.px(15, ey + 3, hx('#f08a8a')); t.px(21, ey + 3, hx('#f08a8a')); break;
      case 'cil': { const c = koyu(ten, 0.7); t.px(15, ey + 2, c); t.px(14, ey + 3, c); t.px(21, ey + 2, c); t.px(22, ey + 3, c); break; }
      case 'biyik': if (ifade !== 'mutlu') t.rect(17, ey + 3, 21, ey + 3, sac); else { t.px(17, ey + 3, sac); t.px(21, ey + 3, sac); } break;
      case 'kirli': {   // kirli sakal: dağınık koyu noktalar
        const c = koyu(ten, 0.72);
        for (const [x, y] of [[14, 3], [16, 4], [18, 5], [20, 4], [22, 3], [15, 5], [17, 3], [19, 4], [21, 5], [13, 2]]) t.px(x, ey + y, c);
        break;
      }
      case 'keci':      // bıyık + çenede küçük keçi sakal
        if (ifade !== 'mutlu') t.rect(17, ey + 3, 21, ey + 3, sac); else { t.px(17, ey + 3, sac); t.px(21, ey + 3, sac); }
        t.rect(18, ey + 5, 20, ey + 5, sac); t.px(19, ey + 6, sac); t.px(18, ey + 5, koyu(sac));
        break;
      case 'sakal': {   // gür sakal: favori → yanak → yuvarlak çene, ağız açık kalır
        const sk = koyu(sac, 0.8);
        t.rect(13, hy + 5, 13, ey + 3, sac);                 // favori
        t.rect(14, ey + 2, 14, ey + 4, sac); t.rect(22, ey + 3, 22, ey + 4, sac);
        t.rect(15, ey + 4, 21, ey + 4, sac);
        t.rect(16, ey + 5, 21, ey + 5, sac);
        t.rect(17, ey + 6, 20, ey + 6, sk);
        t.px(15, ey + 3, sac); t.px(21, ey + 3, sac);
        if (ifade === 'mutlu') t.rect(18, ey + 3, 20, ey + 4, hx('#5a1f2a'));
        else t.rect(17, ey + 3, 20, ey + 3, sac);            // bıyık
        t.px(19, ey + 5, acik(sac, 0.25));
        break;
      }
    }
  }

  // Şapka takılıyken saçın şapkanın altında kalması gereken üst kısmı çizilmez (saç şapkanın üstünden taşmasın)
  const SAPKA_ALT = { bere: 3, ponpon: 3, kep: 3, kep_ters: 3, korsan: 2, asci: 3, buyucu: 1 };

  function sac(t0, k, hy) {
    const st = k.sac, c = k.sacRR, ck = koyu(c), ca = acik(c, 0.3), ten = k.tenR;
    if (SAC_GIZLER.includes(k.sapka)) return;
    const sapkali = UST_SACI_EZER.includes(k.sapka);
    let t = t0;
    if (SAPKA_ALT[k.sapka] != null) {
      const kes = hy + SAPKA_ALT[k.sapka];
      t = Object.create(t0);
      t.px = (x, y, renk) => { if (y >= kes) t0.px(x, y, renk); };
    }
    if (st === 'kel') { t.px(14, hy + 1, acik(ten, 0.35)); t.px(15, hy + 1, acik(ten, 0.35)); return; }
    if (st === 'ibik') {
      t.rect(9, hy, 22, hy + 1, koyu(ten, 0.85));
      if (!sapkali) { t.rect(13, hy - 5, 17, hy + 2, c); for (const x of [13, 15, 17]) t.px(x, hy - 6, c); t.rect(14, hy - 4, 14, hy + 1, ca); }
      t.rect(10, hy + 3, 11, hy + 6, koyu(ten, 0.85));
      return;
    }
    if (st === 'kivircik') {
      t.rect(8, hy - 2, 23, hy + 3, c);
      t.rect(7, hy, 11, hy + 11, c);
      t.rect(6, hy + 2, 6, hy + 9, c);
      t.sil(8, hy - 2); t.sil(23, hy - 2); t.sil(6, hy + 2); t.sil(6, hy + 9);
      for (let x = 9; x <= 22; x += 3) t.px(x, hy - 3, c);
      for (let y = hy - 2; y <= hy + 11; y++) for (let x = 6; x <= 23; x++) {
        if (t0.p[y * S + x] === c) { if ((x * 3 + y * 2) % 7 === 0) t.px(x, y, ca); else if ((x + y * 3) % 5 === 0) t.px(x, y, ck); }
      }
      for (const x of [12, 13, 15, 17, 18, 21, 22]) t.px(x, hy + 4, c);
      t.px(13, hy + 5, c); t.px(22, hy + 5, c); t.px(22, hy + 6, c); t.px(23, hy + 4, c);
      return;
    }
    if (st === 'uzun_kivircik') {   // omuzlara dökülen uzun kıvırcık (afro değil)
      t.rect(9, hy - 1, 22, hy + 3, c); t.sil(9, hy - 1); t.sil(22, hy - 1);
      if (!sapkali) for (const x of [11, 14, 17, 20]) { t.px(x, hy - 2, c); t.px(x + 1, hy - 2, c); }
      for (let y = hy + 1; y <= hy + 17; y++) {          // arka kütle, kenarı dalgalı
        const d = ((y - hy) >> 1) % 2;
        t.rect(6 + d, y, 11, y, c);
      }
      t.rect(7, hy + 17, 10, hy + 18, c); t.sil(7, hy + 18);
      for (let y = hy + 4; y <= hy + 13; y++) t.rect(21 + ((y >> 1) % 2), y, 22 + ((y >> 1) % 2), y, c);   // önde bukle
      for (let y = hy - 2; y <= hy + 18; y++) for (let x = 5; x <= 24; x++) {
        if (t0.p[y * S + x] === c) { if ((x * 5 + y * 3) % 7 === 0) t.px(x, y, ca); else if ((x * 2 + y * 5) % 6 === 0) t.px(x, y, ck); }
      }
      for (const x of [12, 13, 15, 17, 18]) t.px(x, hy + 4, c);
      t.px(13, hy + 5, c); t.px(17, hy + 5, c);
      return;
    }
    if (st === 'dalgali') {           // uzun dalgalı: düz uzun ama dalga dalga
      t.rect(9, hy, 22, hy + 3, c); t.sil(9, hy); t.sil(22, hy);
      t.rect(13, hy + 1, 17, hy + 1, ca);
      for (let y = hy + 3; y <= hy + 18; y++) {
        const d = [0, 1, 1, 0][((y - hy) >> 1) % 4];
        t.rect(7 - d, y, 11 - d, y, c); t.px(8 - d, y, ck); t.px(10 - d, y, ((y >> 1) % 2) ? ca : c);
      }
      for (let y = hy + 4; y <= hy + 11; y++) { const d = [0, 1, 1, 0][((y - hy) >> 1) % 4]; t.rect(21 + d, y, 22 + d, y, c); }
      for (const x of [12, 13, 14, 17, 18]) t.px(x, hy + 4, c);
      t.px(13, hy + 5, c);
      return;
    }
    // ortak kısa taban
    t.rect(9, hy, 22, hy + 3, c); t.sil(9, hy); t.sil(22, hy);
    t.rect(9, hy + 4, 11, hy + 9, c); t.rect(10, hy + 4, 10, hy + 9, ck);
    t.rect(13, hy + 1, 17, hy + 1, ca);
    for (const x of [12, 13, 14, 17, 18]) t.px(x, hy + 4, c);
    t.px(13, hy + 5, c); t.px(21, hy + 4, c); t.px(22, hy + 4, c);
    switch (st) {
      case 'dikenli':
        if (!sapkali) for (const [x, h] of [[10, 2], [13, 3], [16, 3], [19, 2], [21, 1]]) { t.rect(x, hy - h, x + 1, hy, c); t.px(x, hy - h, ca); }
        break;
      case 'kakul': t.rect(14, hy + 4, 21, hy + 4, c); t.px(20, hy + 5, c); t.px(21, hy + 5, c); break;
      case 'duz': t.rect(7, hy + 3, 11, hy + 16, c); t.rect(8, hy + 5, 8, hy + 15, ck); t.sil(7, hy + 16); t.rect(21, hy + 4, 22, hy + 7, c); break;
      case 'kut': t.rect(8, hy + 2, 11, hy + 12, c); t.rect(21, hy + 4, 22, hy + 10, c); t.px(22, hy + 11, c); break;
      case 'atkuyruk':
        t.rect(5, hy + 3, 8, hy + 5, c); t.rect(4, hy + 6, 7, hy + 10, c); t.rect(5, hy + 7, 5, hy + 9, ck); t.px(8, hy + 4, NEON);
        break;
      case 'topuz':
        if (!sapkali) { t.rect(11, hy - 4, 16, hy - 1, c); t.sil(11, hy - 4); t.sil(16, hy - 4); t.px(13, hy - 3, ca); t.rect(12, hy - 1, 15, hy - 1, ck); }
        else { t.rect(6, hy + 3, 8, hy + 6, c); t.px(7, hy + 4, ca); }
        break;
      case 'orgu':
        t.rect(8, hy + 3, 9, hy + 4, c);
        for (let y = hy + 5; y <= hy + 16; y++) { const sag = Math.floor((y - hy) / 2) % 2; t.rect(7 + sag, y, 8 + sag, y, (y % 2) ? c : ck); }
        t.rect(7, hy + 17, 9, hy + 17, NEON);
        break;
    }
  }

  function sapka(t, k, hy) {
    const sp = k.sapka, c = k.sapkaRR, ck = koyu(c), ca = acik(c, 0.3);
    switch (sp) {
      case 'bere': case 'ponpon':
        t.rect(9, hy - 2, 22, hy + 2, c); t.sil(9, hy - 2); t.sil(22, hy - 2);
        t.rect(10, hy - 3, 21, hy - 3, c);
        t.rect(9, hy + 3, 22, hy + 4, ck);
        for (let x = 10; x < 22; x += 2) t.px(x, hy, ck);
        t.rect(12, hy - 2, 16, hy - 2, ca);
        if (sp === 'ponpon') { t.rect(14, hy - 6, 17, hy - 4, BEYAZ); t.px(15, hy - 6, hx('#ffffff')); }
        break;
      case 'kep_ters':
        t.rect(9, hy - 1, 22, hy + 3, c); t.sil(9, hy - 1); t.sil(22, hy - 1);
        t.rect(4, hy + 2, 8, hy + 3, ck); t.px(16, hy, ca); t.px(15, hy - 1, NEON);
        break;
      case 'kep':
        t.rect(9, hy - 1, 22, hy + 3, c); t.sil(9, hy - 1); t.sil(22, hy - 1);
        t.rect(20, hy + 3, 26, hy + 4, ck); t.rect(13, hy, 15, hy + 1, NEON); t.rect(11, hy - 1, 16, hy - 1, ca);
        break;
      case 'kulaklik': {
        const b = koyu(c, 0.45);
        t.rect(11, hy - 2, 20, hy - 1, b); t.rect(10, hy - 1, 10, hy + 4, b);
        t.rect(9, hy + 4, 12, hy + 9, koyu(c, 0.35)); t.rect(10, hy + 5, 11, hy + 8, c); t.px(21, hy - 1, b);
        break;
      }
      case 'buyucu': {
        t.rect(6, hy + 1, 25, hy + 2, ck);
        [[10, 21], [11, 20], [12, 19], [13, 18], [14, 17], [15, 17]].forEach(([a, b], i) => t.rect(a, hy - i, b, hy - i, c));
        t.px(18, hy - 6, c); t.px(19, hy - 6, c); t.px(20, hy - 5, c);
        t.rect(10, hy - 1, 21, hy - 1, NEON);
        const y = hx('#ffe27a'); t.px(14, hy - 3, y); t.px(13, hy - 3, y); t.px(14, hy - 4, y);
        break;
      }
      case 'bandana':
        t.rect(9, hy + 2, 22, hy + 3, c); t.rect(5, hy + 3, 8, hy + 4, c); t.rect(4, hy + 5, 6, hy + 6, ck); t.px(16, hy + 2, NEON);
        break;
      case 'korsan':
        t.rect(9, hy - 1, 22, hy + 3, c); t.sil(9, hy - 1); t.sil(22, hy - 1);
        for (const [x, y] of [[11, hy], [15, hy + 1], [19, hy], [13, hy + 2], [20, hy + 2]]) t.px(x, y, BEYAZ);
        t.rect(5, hy + 2, 8, hy + 3, c); t.rect(4, hy + 4, 6, hy + 5, ck);
        break;
      case 'asci':
        t.rect(9, hy, 22, hy + 3, BEYAZ); t.rect(8, hy - 6, 23, hy - 1, BEYAZ); t.sil(8, hy - 6); t.sil(23, hy - 6);
        t.px(12, hy - 7, BEYAZ); t.rect(11, hy - 7, 13, hy - 7, BEYAZ); t.rect(17, hy - 7, 20, hy - 7, BEYAZ);
        t.rect(9, hy + 2, 22, hy + 2, hx('#d6e2e0')); t.px(12, hy - 4, hx('#d6e2e0')); t.px(16, hy - 3, hx('#d6e2e0')); t.px(20, hy - 4, hx('#d6e2e0'));
        t.rect(9, hy + 3, 22, hy + 3, c);
        break;
      case 'tac_altin': case 'tac_gumus': case 'tac_bronz': {
        const [a, ak, ac] = { tac_altin: ['#ffc83d', '#c98a14', '#fff0a8'], tac_gumus: ['#d9dbe6', '#8a93a8', '#ffffff'], tac_bronz: ['#d08a4a', '#8a5228', '#f0c08a'] }[sp].map(hx);
        t.rect(10, hy - 2, 21, hy, a); t.rect(10, hy, 21, hy, ak);
        for (const x of [10, 13, 16, 19, 21]) { t.px(x, hy - 3, a); t.px(x, hy - 4, a); }
        t.px(16, hy - 5, a); t.px(16, hy - 6, ac);
        t.rect(11, hy - 2, 12, hy - 2, ac);
        t.px(13, hy - 1, hx('#ff4a6a')); t.px(16, hy - 1, NEON); t.px(19, hy - 1, hx('#7b5cff'));
        break;
      }
      case 'cicek': {
        const p = c, m = hx('#ffd23f');
        t.px(20, hy, p); t.px(19, hy + 1, p); t.px(21, hy + 1, p); t.px(20, hy + 2, p); t.px(20, hy + 1, m);
        break;
      }
      case 'kapuson': case 'tilki': {
        t.rect(8, hy - 1, 22, hy + 13, c); t.sil(8, hy - 1); t.sil(22, hy - 1); t.sil(8, hy + 13);
        t.rect(8, hy + 1, 9, hy + 12, ck);
        t.rect(14, hy + 3, 22, hy + 11, k.tenR); t.rect(14, hy + 3, 14, hy + 11, koyu(c, 0.5));
        t.rect(15, hy + 2, 21, hy + 2, ck);
        if (k.sac !== 'kel') { t.rect(15, hy + 3, 21, hy + 3, k.sacRR); t.px(15, hy + 4, k.sacRR); }
        if (sp === 'tilki') {
          for (let i = 0; i < 4; i++) {
            t.rect(10 + (i >> 1), hy - 1 - i, 13 - (i >> 1), hy - 1 - i, c);
            t.rect(18 + (i >> 1), hy - 1 - i, 21 - (i >> 1), hy - 1 - i, c);
          }
          t.rect(11, hy - 2, 12, hy - 2, BEYAZ); t.rect(19, hy - 2, 20, hy - 2, BEYAZ); t.px(11, hy - 4, ck); t.px(19, hy - 4, ck);
        } else t.rect(13, hy - 1, 19, hy - 1, NEON);
        break;
      }
      case 'kedi': {
        const kc = c;
        t.rect(10, hy - 3, 12, hy - 1, kc); t.px(10, hy - 4, kc); t.rect(18, hy - 3, 20, hy - 1, kc); t.px(20, hy - 4, kc);
        t.px(11, hy - 2, hx('#ff9fc4')); t.px(19, hy - 2, hx('#ff9fc4'));
        break;
      }
      case 'boynuz': {
        const bc = c;
        t.px(11, hy - 1, bc); t.px(11, hy - 2, bc); t.px(10, hy - 3, bc); t.px(10, hy - 4, acik(bc));
        t.px(20, hy - 1, bc); t.px(20, hy - 2, bc); t.px(21, hy - 3, bc); t.px(21, hy - 4, acik(bc));
        break;
      }
      case 'kask': {
        const m = c;
        t.rect(9, hy - 1, 22, hy + 12, m); t.sil(9, hy - 1); t.sil(22, hy - 1);
        t.rect(9, hy, 9, hy + 11, koyu(m, 0.8));
        t.rect(14, hy + 5, 22, hy + 6, hx('#0d1220')); t.rect(15, hy + 5, 21, hy + 5, NEON);
        t.rect(17, hy + 8, 17, hy + 11, koyu(m, 0.8)); t.rect(19, hy + 8, 19, hy + 11, koyu(m, 0.8));
        t.rect(12, hy - 1, 19, hy - 1, acik(m, 0.3));
        const pl = k.sacRR;
        t.rect(12, hy - 5, 17, hy - 2, pl); t.rect(9, hy - 4, 11, hy - 3, pl); t.px(8, hy - 3, pl); t.px(14, hy - 5, acik(pl, 0.4));
        break;
      }
    }
  }

  function gozluk(t, k, hy) {
    const f = k.gozlukRR;
    switch (k.gozluk) {
      case 'yuvarlak':
        t.rect(14, hy + 5, 22, hy + 5, f);
        t.rect(14, hy + 5, 17, hy + 8, f); t.rect(19, hy + 5, 22, hy + 8, f);
        t.rect(15, hy + 6, 16, hy + 7, hx('#bff6f0')); t.rect(20, hy + 6, 21, hy + 7, hx('#bff6f0'));
        t.px(16, hy + 7, GOZ); t.px(20, hy + 7, GOZ);
        break;
      case 'kare':
        t.rect(14, hy + 5, 22, hy + 8, f);
        t.rect(15, hy + 6, 16, hy + 7, hx('#bff6f0')); t.rect(20, hy + 6, 21, hy + 7, hx('#bff6f0'));
        t.rect(18, hy + 6, 18, hy + 8, k.tenR);
        t.px(16, hy + 7, GOZ); t.px(20, hy + 7, GOZ);
        break;
      case 'gunes':
        t.rect(13, hy + 5, 22, hy + 5, f);
        t.rect(14, hy + 6, 17, hy + 7, hx('#121620')); t.rect(19, hy + 6, 22, hy + 7, hx('#121620'));
        t.px(15, hy + 6, hx('#5a6a80')); t.px(20, hy + 6, hx('#5a6a80'));
        break;
      case 'vizor':
        t.rect(13, hy + 5, 22, hy + 7, hx('#101626')); t.rect(14, hy + 6, 22, hy + 6, NEON); t.px(21, hy + 5, acik(NEON, 0.5));
        break;
      case 'bant':
        t.rect(19, hy + 5, 21, hy + 7, f); t.rect(12, hy + 4, 18, hy + 4, f);
        break;
    }
  }

  // Buff deseni: koyu zemin üstünde açık zikzak (boru boyunluk)
  function buffDesen(t, c, x0, x1, y0, y1) {
    t.rect(x0, y0, x1, y1, c);
    const a = acik(c, 0.45), d = koyu(c, 0.7);
    t.rect(x0, y0, x1, y0, acik(c, 0.2));                       // üst kıvrım
    t.rect(x0, y1, x1, y1, d);                                  // alt gölge
    const orta = Math.floor((y0 + y1) / 2);
    for (let x = x0; x <= x1; x++) t.px(x, orta + ((x >> 1) % 2 ? 0 : -1), a);   // zikzak
  }

  function boyun(t, k, by) {
    const c = k.boyunRR;
    switch (k.boyun) {
      case 'buff': buffDesen(t, c, 11, 20, by - 1, by + 2); t.rect(11, by - 1, 11, by + 2, koyu(c, 0.8)); break;
      case 'buff_maske': {   // burna kadar çekilmiş: çene + ağız kapalı, gözler açık
        const hy = by - 13;
        if (!TAM_KAFA.includes(k.sapka)) { buffDesen(t, c, 13, 22, hy + 8, hy + 12); t.sil(22, hy + 12); t.rect(13, hy + 8, 13, hy + 12, koyu(c, 0.8)); t.px(22, hy + 8, acik(c, 0.2)); }
        buffDesen(t, c, 11, 20, by - 1, by + 2); t.rect(11, by - 1, 11, by + 2, koyu(c, 0.8));
        break;
      }
      case 'kolye': t.px(14, by, c); t.px(15, by + 1, c); t.px(16, by + 1, c); t.px(17, by + 1, c); t.px(18, by, c); t.px(16, by + 2, acik(c, 0.4)); break;
      case 'madalyon': t.px(14, by, c); t.px(15, by + 1, c); t.px(17, by + 1, c); t.px(18, by, c); t.rect(15, by + 2, 17, by + 3, c); t.px(16, by + 2, NEON); t.px(16, by + 3, NEON); break;
      case 'papyon': t.rect(14, by, 15, by + 1, c); t.rect(17, by, 18, by + 1, c); t.px(16, by, koyu(c)); t.px(16, by + 1, koyu(c)); break;
      case 'atki': t.rect(10, by, 21, by + 2, c); for (let x = 11; x < 21; x += 3) t.px(x, by + 1, koyu(c)); break;
      case 'kamp_atki': {   // ödül: turuncu-turkuaz ekose
        const tu = hx('#e8833a'), tk = hx('#c4561a');
        t.rect(10, by, 21, by + 2, tu);
        for (let x = 11; x <= 21; x += 4) t.rect(x, by, x, by + 2, NEON);
        t.rect(10, by + 1, 21, by + 1, tk); for (let x = 11; x <= 21; x += 4) t.px(x, by + 1, NEON_K);
        break;
      }
    }
  }

  function sirt(t, k, by) {
    const c = k.sirtRR;
    switch (k.sirt) {
      case 'pelerin': t.rect(8, by, 12, by + 9, c); t.rect(7, by + 4, 8, by + 10, c); t.rect(8, by + 1, 8, by + 9, koyu(c)); break;
      case 'efsane_pelerin': {   // ödül: sırttan dökülen mor→turkuaz pelerin, yıldız ışıltılı, altın yakalı
        const renk = ['#3b1d80', '#4a2a9a', '#3a4ab8', '#2a6ab8', '#1f9e93', '#36e5d3'].map(hx);
        for (let i = 0; i <= 10; i++) { const x0 = i <= 3 ? 8 : i <= 7 ? 7 : 6; t.rect(x0, by + i, 12, by + i, renk[Math.min(5, Math.floor(i / 2))]); }
        t.px(5, by + 9, renk[5]); t.px(5, by + 10, renk[5]);
        t.rect(5, by + 10, 10, by + 10, NEON);
        for (const [x, y] of [[9, 1], [8, 4], [10, 6], [7, 8], [9, 9]]) t.px(x, by + y, (x + y) % 2 ? BEYAZ : hx('#ffd23f'));
        t.rect(9, by - 1, 12, by, hx('#ffc83d'));
        break;
      }
      case 'canta': t.rect(6, by + 1, 10, by + 7, c); t.rect(6, by + 3, 10, by + 3, koyu(c)); t.px(8, by + 5, NEON); break;
      case 'kuyruk': t.rect(5, by + 4, 9, by + 6, c); t.rect(3, by + 2, 6, by + 4, c); t.rect(3, by + 1, 4, by + 2, k.sapka === 'tilki' ? BEYAZ : acik(c, 0.3)); break;
    }
    if (k.boyun === 'atki') { const a = k.boyunRR; t.rect(7, by + 2, 9, by + 6, a); t.px(8, by + 4, koyu(a)); }
    if (k.boyun === 'kamp_atki') { t.rect(7, by + 2, 9, by + 7, hx('#e8833a')); t.rect(8, by + 2, 8, by + 7, NEON); t.rect(7, by + 7, 9, by + 7, hx('#c4561a')); }
  }

  // Kol pozları: normal · yukari · yana · yana2 · one (öne uzanık) · bukuk (robot) · capraz (yukarı çapraz, disko)
  function arkaKol(t, mod, by, d, kol, ten) {
    const ck = koyu(kol, 0.8), tk = koyu(ten, 0.9);
    switch (mod) {
      case 'yukari': t.rect(7, by - 6, 8, by - 1, ck); t.rect(7, by - 7, 8, by - 7, tk); break;
      case 'yukari2': t.rect(8, by - 1, 9, by + 1, ck); t.rect(6, by - 3, 7, by - 1, ck); t.rect(4, by - 6, 5, by - 3, ck); t.rect(4, by - 8, 5, by - 7, tk); break;   // V: kafadan ayrık
      case 'yana': case 'yana2': { const e = mod === 'yana2' ? 1 : 0; t.rect(5, by + 1 + e, 10, by + 2 + e, ck); t.rect(4, by + 1 + e, 4, by + 2 + e, tk); break; }
      case 'one': t.rect(9, by + 1, 10, by + 3, ck); t.rect(9, by + 4, 10, by + 4, tk); break;
      case 'bukuk': t.rect(9, by - 1, 10, by + 3, ck); t.rect(9, by - 2, 10, by - 2, tk); break;
      case 'capraz': t.rect(8, by - 2, 9, by + 1, ck); t.rect(7, by - 4, 8, by - 3, ck); t.rect(6, by - 5, 7, by - 5, tk); break;
      default: t.rect(9, by + 1 + d, 10, by + 5 + d, ck); t.rect(9, by + 6 + d, 10, by + 6 + d, tk);
    }
  }
  function onKol(t, mod, by, d, kol, ten) {
    switch (mod) {
      case 'yukari': t.rect(22, by - 6, 23, by - 1, kol); t.rect(22, by - 7, 23, by - 7, ten); break;
      case 'yukari2': t.rect(21, by - 1, 22, by + 1, kol); t.rect(23, by - 3, 24, by - 1, kol); t.rect(25, by - 6, 26, by - 3, kol); t.rect(25, by - 8, 26, by - 7, ten); break;
      case 'yana': case 'yana2': { const e = mod === 'yana2' ? 0 : 1; t.rect(21, by + 1 + e, 26, by + 2 + e, kol); t.rect(27, by + 1 + e, 27, by + 2 + e, ten); break; }
      case 'one': t.rect(21, by + 2, 25, by + 3, kol); t.rect(26, by + 2, 26, by + 3, ten); t.rect(21, by + 3, 25, by + 3, koyu(kol, 0.88)); break;
      case 'bukuk': t.rect(21, by + 1, 22, by + 4, kol); t.rect(23, by + 3, 24, by + 4, kol); t.rect(23, by + 1, 24, by + 2, kol); t.rect(23, by, 24, by, ten); break;
      case 'capraz': t.rect(21, by, 22, by + 2, kol); t.rect(23, by - 2, 24, by - 1, kol); t.rect(25, by - 4, 26, by - 3, kol); t.rect(27, by - 5, 27, by - 4, ten); break;
      default: t.rect(21, by + 1 + d, 22, by + 5 + d, kol); t.rect(21, by + 6 + d, 22, by + 6 + d, ten); t.rect(21, by + 1 + d, 21, by + 5 + d, koyu(kol, 0.88));
    }
  }

  function govde(t, k, by, kollar, kolDy, otur, kolA, kolO) {
    kolA = kolA || kollar; kolO = kolO || kollar;
    const st = k.ust;
    const c = st === 'kamp_ceket' ? KAMP_LACI : k.ustRR, ck = koyu(c), c2 = st === 'kamp_ceket' ? NEON : k.ust2RR, ten = k.tenR;
    let alt = by + 6;
    if (st === 'cubbe') alt = by + (otur ? 7 : 9);
    const kol = st === 'atlet' ? ten : (st === 'zirh' ? koyu(c, 0.9) : c);
    k._kolDy = kolDy; k._kollar = kollar; k._by = by;
    arkaKol(t, kolA, by, kolDy[0], kol, ten);
    t.rect(11, by, 20, alt, c); t.rect(11, alt, 20, alt, ck); t.rect(11, by, 11, alt, ck);
    switch (st) {
      case 'tisort': t.rect(14, by + 2, 16, by + 3, c2); t.px(15, by + 2, acik(c2, 0.5)); break;
      case 'atlet': t.rect(13, by, 18, by, ten); t.px(14, by + 1, ten); t.px(17, by + 1, ten); t.px(15, by + 3, c2); break;
      case 'kapson': t.rect(13, by + 4, 19, by + 4, ck); t.px(13, by + 5, ck); t.px(19, by + 5, ck); t.rect(15, by + 1, 15, by + 2, c2); t.rect(17, by + 1, 17, by + 2, c2); break;
      case 'ceket': t.rect(15, by, 17, alt - 1, c2); t.rect(14, by, 14, alt - 1, ck); t.rect(18, by, 18, alt - 1, ck); t.px(16, by + 2, NEON); break;
      case 'kazak': for (let x = 12; x < 21; x += 2) t.px(x, by + 3, c2); t.rect(13, by, 18, by, koyu(c, 0.85)); break;
      case 'elbise': t.rect(13, by + 3, 19, by + 3, c2); t.px(16, by + 1, c2); break;
      case 'tulum': t.rect(13, by, 18, alt, c2); t.px(13, by, BEYAZ); t.px(18, by, BEYAZ); t.px(15, by + 3, NEON); break;
      case 'cubbe': t.rect(16, by, 16, alt - 1, c2); t.rect(11, by + 4, 20, by + 4, NEON); break;
      case 'zirh':
        t.rect(12, by + 1, 19, by + 1, acik(c, 0.4)); t.rect(15, by + 2, 16, by + 3, NEON); t.rect(11, by + 5, 20, by + 5, c2);
        t.rect(11, by, 13, by + 1, acik(c, 0.25)); t.rect(18, by, 20, by + 1, acik(c, 0.25));   // omuzluk
        t.px(12, by + 3, koyu(c, 0.8)); t.px(19, by + 3, koyu(c, 0.8));
        break;
      case 'asci': {   // kruvaze aşçı ceketi + önlük (önlük bacakların üstüne iner)
        t.rect(13, by, 18, by, koyu(c, 0.9));
        for (const y of [by + 1, by + 3]) { t.px(15, y, hx('#9aa4b8')); t.px(18, y, hx('#9aa4b8')); }
        t.rect(12, by + 4, 19, alt, c2); t.rect(12, by + 4, 19, by + 4, koyu(c2, 0.85));
        t.px(13, by + 3, c2); t.px(18, by + 3, c2);
        break;
      }
      case 'kamp_ceket':   // ödül: lacivert ceket, neon fermuar ve kenar, göğüste ateş arması
        t.rect(16, by, 16, alt - 1, NEON); t.rect(11, alt, 20, alt, NEON_K);
        t.rect(13, by, 14, by, hx('#2b3866')); t.rect(18, by, 19, by, hx('#2b3866'));
        t.px(18, by + 2, hx('#ffd23f')); t.px(19, by + 2, hx('#ff8a2a')); t.px(18, by + 3, hx('#ff8a2a')); t.px(19, by + 3, hx('#e8452c'));
        t.px(13, by + 4, hx('#5a6690'));
        break;
      case 'mahkum':   // gizli parça: siyah-beyaz yatay çizgili takım (editörde yok)
        for (let y = by + 1; y <= alt; y += 2) t.rect(11, y, 20, y, MAHKUM_S);
        t.rect(14, by + 2, 16, by + 2, hx('#ff8a2a'));   // küçük turuncu numara bandı
        break;
    }
    if (st === 'asci' && !otur) { t.rect(12, alt + 1, 19, alt + 2, c2); t.rect(12, alt + 2, 19, alt + 2, koyu(c2, 0.85)); }   // önlüğün eteği
    // etek / elbise eteği gövdeyle birlikte hareket eder
    const etek = st === 'elbise' ? c : (k.alt === 'etek' && st !== 'cubbe' ? k.altRR : null);
    if (etek && !otur) { t.rect(11, alt + 1, 20, alt + 2, etek); t.rect(10, alt + 2, 21, alt + 2, etek); t.rect(11, alt + 2, 20, alt + 2, koyu(etek, 0.85)); }
    onKol(t, kolO, by, kolDy[1], kol, ten);
    if (st === 'mahkum' && kolA === kolO) {
      if (kollar === 'yukari') { for (const y of [by - 5, by - 3]) { t.rect(7, y, 8, y, MAHKUM_S); t.rect(22, y, 23, y, MAHKUM_S); } }
      else if (kollar === 'yana' || kollar === 'yana2') { for (const x of [6, 8, 22, 24]) t.rect(x, by + 1, x, by + 3, MAHKUM_S); }
      else { for (const y of [2, 4]) { t.rect(9, by + y + kolDy[0], 10, by + y + kolDy[0], MAHKUM_S); t.rect(21, by + y + kolDy[1], 22, by + y + kolDy[1], MAHKUM_S); } }
    }
  }

  function bacakRenk(k) {
    // [üst bacak, alt bacak]
    if (k.ust === 'elbise' || k.alt === 'etek') return [k.tenR, k.tenR];
    if (k.alt === 'sort') return [k.altRR, k.tenR];
    return [k.altRR, k.altRR];
  }

  function bacaklar(t, k, ly, sol, sag) {
    const [u, a] = bacakRenk(k), ay = k.ayakRR;
    if (k.mahkum) {   // top ve zincir arka ayakta, yerde sürünür
      const x = 12 + sol[0], ay0 = ly + 3;
      t.px(x - 1, ay0, ZINCIR); t.px(x - 2, ay0 - 1, ZINCIR); t.px(x - 3, ay0, ZINCIR);
      t.rect(x - 8, ay0 - 3, x - 4, ay0, TOP); t.sil(x - 8, ay0 - 3); t.sil(x - 4, ay0 - 3); t.px(x - 7, ay0 - 2, acik(TOP, 0.35));
    }
    for (const [bx, [dx, lift], arka] of [[12, sol, true], [17, sag, false]]) {
      const x = bx + dx, d = arka ? 0.8 : 1;
      t.rect(x, ly - lift, x + 2, ly - lift, koyu(u, d));
      t.rect(x, ly + 1 - lift, x + 2, ly + 2 - lift, koyu(a, d));
      if (k.mahkum) t.rect(x, ly + 1 - lift, x + 2, ly + 1 - lift, koyu(MAHKUM_S, d));
      if (k.alt === 'kareli' && !k.mahkum) { const b = koyu(BEYAZ, d * 0.95); t.px(x, ly - lift, b); t.px(x + 2, ly - lift, b); t.px(x + 1, ly + 1 - lift, b); t.px(x, ly + 2 - lift, b); t.px(x + 2, ly + 2 - lift, b); }
      if (k.alt === 'zirhalt' && !k.mahkum) { t.rect(x, ly + 1 - lift, x + 2, ly + 1 - lift, koyu(acik(u, 0.35), d)); t.px(x + 1, ly - lift, koyu(NEON, d)); }
      const ayk = arka ? koyu(ay, 0.85) : ay;
      if (k.ayak === 'demir') { t.rect(x, ly + 2 - lift, x + 3, ly + 2 - lift, acik(ayk, 0.2)); }
      if (k.ayak === 'sivri') { t.px(x + 4, ly + 2 - lift, ayk); t.px(x + 4, ly + 3 - lift, ayk); }
      if (k.ayak === 'bot') t.rect(x, ly + 2 - lift, x + 2, ly + 2 - lift, ayk);
      t.rect(x, ly + 3 - lift, x + 3, ly + 3 - lift, ayk);
      if (k.ayak === 'spor') t.px(x + 3, ly + 3 - lift, acik(ayk, 0.5));
      if (k.ayak === 'kundura') t.px(x, ly + 3 - lift, koyu(ayk, 0.7));
    }
  }

  function oturanBacak(t, k, ly) {
    const ay = k.ayakRR;
    let uyluk, baldir;
    if (k.ust === 'elbise' || k.alt === 'etek') { uyluk = k.ust === 'elbise' ? k.ustRR : k.altRR; baldir = k.tenR; }
    else if (k.alt === 'sort') { uyluk = k.altRR; baldir = k.tenR; }
    else { uyluk = baldir = k.altRR; }
    if (k.ust === 'cubbe') uyluk = baldir = k.ustRR;
    t.rect(13, ly, 22, ly + 2, baldir); t.rect(13, ly + 2, 22, ly + 2, koyu(baldir));
    t.rect(13, ly, 17, ly + 2, uyluk); t.rect(13, ly + 2, 17, ly + 2, koyu(uyluk));
    t.rect(23, ly - 1, 24, ly + 2, ay);
    if (k.ayak === 'bot' || k.ayak === 'demir') t.rect(22, ly - 1, 22, ly + 2, ay);
    if (k.ayak === 'sivri') t.px(25, ly - 2, ay);
    if (k.alt === 'kareli' && !k.mahkum) for (let x = 13; x <= 17; x += 2) t.px(x, ly + 1, BEYAZ);
    if (k.mahkum) {
      for (let x = 14; x <= 22; x += 2) t.rect(x, ly, x, ly + 1, MAHKUM_S);
      t.px(25, ly + 2, ZINCIR); t.px(26, ly + 1, ZINCIR);
      t.rect(27, ly - 1, 30, ly + 2, TOP); t.sil(27, ly - 1); t.sil(30, ly - 1); t.px(28, ly, acik(TOP, 0.35));
    }
  }

  // Elde tutulan eşya: ön elin konumuna göre
  function elEsya(t, k, by, kollar, kolDy) {
    if (!k.el || k.el === 'yok') return;
    let ox, oy, kisa = false;
    if (kollar === 'yukari') { ox = 22; oy = by - 7; kisa = true; }
    else if (kollar === 'one') { ox = 25; oy = by + 2; kisa = true; }
    else if (kollar === 'yukari2') { ox = 25; oy = by - 8; kisa = true; }
    else if (kollar === 'bukuk') { ox = 22; oy = by; kisa = true; }
    else if (kollar === 'capraz') { ox = 26; oy = by - 5; kisa = true; }
    else if (kollar === 'yana' || kollar === 'yana2') { ox = 27; oy = by + 1 + (kollar === 'yana2' ? 0 : 1); kisa = true; }
    else { ox = 21; oy = by + 6 + (kolDy ? kolDy[1] : 0); }
    const ODUN = hx('#7a4a2a'), GUMUS = hx('#d9dbe6'), ALTIN = hx('#ffc83d');
    switch (k.el) {
      case 'asa': {
        const ust = oy - (kisa ? 9 : 13);
        t.rect(ox + 2, ust, ox + 2, oy + (kisa ? 1 : 4), ODUN); t.px(ox + 2, ust + 3, acik(ODUN, 0.3));
        t.rect(ox + 1, ust - 3, ox + 3, ust - 1, NEON); t.px(ox + 2, ust - 2, BEYAZ); t.px(ox + 2, ust - 4, acik(NEON, 0.5));
        break;
      }
      case 'kilic': {
        const boy = kisa ? 7 : 10;
        t.rect(ox + 2, oy - boy, ox + 2, oy - 2, GUMUS); t.px(ox + 2, oy - boy - 1, acik(GUMUS, 0.5));
        t.rect(ox + 1, oy - 1, ox + 3, oy - 1, ALTIN); t.rect(ox + 2, oy, ox + 2, oy + 1, ODUN);
        break;
      }
      case 'kepce':
        t.px(ox + 1, oy, GUMUS); t.px(ox + 2, oy - 1, GUMUS); t.px(ox + 2, oy - 2, GUMUS); t.px(ox + 3, oy - 3, GUMUS); t.px(ox + 3, oy - 4, GUMUS);
        t.rect(ox + 3, oy - 7, ox + 5, oy - 5, GUMUS); t.px(ox + 4, oy - 6, koyu(GUMUS, 0.7));
        break;
      case 'fener':
        t.px(ox + 1, oy + 1, GOZ);
        t.rect(ox, oy + 2, ox + 3, oy + 2, GOZ); t.rect(ox, oy + 3, ox + 3, oy + 5, hx('#ffd23f')); t.px(ox + 1, oy + 4, BEYAZ); t.rect(ox, oy + 6, ox + 3, oy + 6, GOZ);
        break;
      case 'dondurma':
        t.rect(ox + 1, oy - 3, ox + 2, oy, hx('#d9a45a')); t.px(ox + 1, oy - 1, hx('#b07a3a'));
        t.rect(ox, oy - 6, ox + 3, oy - 4, hx('#ff9fc4')); t.px(ox + 1, oy - 6, BEYAZ); t.px(ox + 2, oy - 7, hx('#d8384c'));
        break;
      case 'kalkan': {   // ön kolun üstünde
        const x0 = kollar === 'normal' || !kollar ? 20 : ox - 3, y0 = kollar === 'normal' || !kollar ? by + 1 + (kolDy ? kolDy[1] : 0) : oy - 2;
        t.rect(x0, y0, x0 + 5, y0 + 5, hx('#9aa4b8')); t.rect(x0 + 1, y0 + 6, x0 + 4, y0 + 6, hx('#9aa4b8')); t.rect(x0 + 2, y0 + 7, x0 + 3, y0 + 7, hx('#9aa4b8'));
        t.rect(x0 + 2, y0 + 1, x0 + 3, y0 + 5, NEON); t.rect(x0 + 1, y0 + 2, x0 + 4, y0 + 2, NEON); t.rect(x0, y0, x0 + 5, y0, acik(hx('#9aa4b8'), 0.4));
        break;
      }
    }
  }

  // ------------------------------------------------------------ düello silahları
  // Dik çizim (uç yukarıda, sap aşağıda); [satırlar, renkler, tutma noktası]. Elde açıyla döndürülür.
  const SILAH = {
    tahta_kilic: [['..a..', '.aba.', '.aba.', '.aba.', '.aba.', '.aba.', '.aba.', '.aba.', 'ccccc', '..d..', '..d..', '..e..'],
      { a: '#a8783e', b: '#d6a866', c: '#6b4a2b', d: '#4a2f1c', e: '#6b4a2b' }, [2, 9]],
    terlik: [['.aaa.', 'abbba', 'abbba', 'aaaaa', '.aaa.', '.aaa.', '.aaa.', '..a..'],
      { a: '#3a6ff0', b: '#f2f5f7' }, [2, 7]],
    oklava: [['a', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'a'],
      { a: '#c89a5a', b: '#ead2a0' }, [0, 10]],
    tava: [['.aaaaa.', 'aabbbaa', 'abbbbba', 'abbcbba', 'abbbbba', 'aabbbaa', '.aaaaa.', '...d...', '...d...', '...d...', '...d...', '...e...'],
      { a: '#4a505e', b: '#23262f', c: '#5a6070', d: '#6b4a2b', e: '#4a2f1c' }, [3, 9]],
    balik: [['..a..', '.aaa.', '.eaa.', '.aba.', '.aba.', '.aba.', '..a..', '..a..', '.c.c.', 'c...c'],
      { a: '#7ec8f0', b: '#cfe8f5', c: '#3a8ac0', e: '#141826' }, [2, 7]],
    semsiye: [['.a.', '.b.', 'bcb', 'bcb', 'bcb', 'bcb', 'bcb', 'bcb', '.b.', '.d.', '.d.', '.d.', '.dd', '..d'],
      { a: '#9aa4b8', b: '#d8384c', c: '#a82838', d: '#3a2a22' }, [1, 10]],
    altin_terlik: [['.aaa.', 'abcba', 'abbba', 'aaaaa', '.aaa.', '.aca.', '.aaa.', '..a..'],
      { a: '#ffc83d', b: '#fff1b0', c: '#36e5d3' }, [2, 7]],
  };
  Object.values(SILAH).forEach(v => { v[1] = Object.fromEntries(Object.entries(v[1]).map(([h, c]) => [h, hx(c)])); });
  // (x, y): tutan el; aci: 0 yukarı, 90 ileri (sağa), 45 çapraz. Ters eşlemeyle döndürülür, delik kalmaz.
  function silahCiz(t, ad, x, y, aci) {
    const v = SILAH[ad] || SILAH.tahta_kilic, [sat, renk, [gx, gy]] = v;
    const r = aci * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r), R = 15;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const sx = Math.round(dx * cs + dy * sn) + gx, sy = Math.round(-dx * sn + dy * cs) + gy;
      const ch = sat[sy] && sat[sy][sx];
      if (ch && ch !== '.') t.px(x + dx, y + dy, renk[ch]);
    }
  }
  // Silahı tutan elin yeri (onKol'daki el pikseliyle aynı)
  const SILAH_EL = { one: [26, 2], yukari: [22, -7], yana: [27, 2], yukari2: [25, -8], capraz: [27, -5], normal: [21, 6] };

  function kare(k, poz) {
    const t = poz.silah ? new Tuval(56, S, 12) : new Tuval();
    const dy = poz.dy || 0, bob = poz.bob || 0, otur = !!poz.oturma, ke = poz.kafa_dy || 0;
    let by, hy, ly;
    if (otur) { by = 23 + dy; hy = 10 + dy + ke; ly = 28 + dy; }
    else { by = 20 + bob + dy; hy = 7 + bob + dy + ke; ly = 27 + dy; }
    sirt(t, k, by);
    if (otur) oturanBacak(t, k, ly); else bacaklar(t, k, ly, poz.sol || [0, 0], poz.sag || [0, 0]);
    govde(t, k, by, poz.kollar || 'normal', poz.kol_dy || [0, 0], otur, poz.kolA, poz.kolO);
    if (TAM_KAFA.includes(k.sapka)) { sapka(t, k, hy); }
    else {
      kafa(t, k, hy);
      sac(t, k, hy);
      yuz(t, k, hy, poz.ifade || 'acik');
      sapka(t, k, hy);
      if (k.sapka === 'kapuson' || k.sapka === 'tilki') yuz(t, k, hy, poz.ifade || 'acik');
    }
    if (k.gozluk !== 'yok' && !(TAM_KAFA.includes(k.sapka) && k.gozluk !== 'bant')) gozluk(t, k, hy);
    boyun(t, k, by);
    if (poz.silah) {
      const kol = poz.kolO || poz.kollar || 'normal', e = SILAH_EL[kol] || SILAH_EL.normal;
      if (poz.silahAci != null) silahCiz(t, k.silah, e[0], by + e[1], poz.silahAci);
    } else elEsya(t, k, by, poz.kolO || poz.kollar || 'normal', poz.kol_dy || [0, 0]);
    t.kontur();
    if (poz.dx || poz.ayna) {   // dans: yana kayma ve ayna (dönme)
      const W = t.w, yeni = new Array(W * t.h).fill(null), dx = poz.dx || 0;
      for (let y = 0; y < t.h; y++) for (let x = 0; x < W; x++) {
        const c = t.p[y * W + x]; if (!c) continue;
        let nx = poz.ayna ? W - 1 - x : x; nx += dx;
        if (nx >= 0 && nx < W) yeni[y * W + nx] = c;
      }
      t.p = yeni;
    }
    if (poz.yat) {   // yere düşmüş: 90° döner (ayak solda, kafa sağda), yere oturur
      const W = t.w, yeni = new Array(W * t.h).fill(null);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const c = t.p[y * W + x + t.ox]; if (!c) continue;
        const nx = 31 - y + t.ox + 4, ny = x + 3;
        if (nx >= 0 && nx < W && ny < t.h) yeni[ny * W + nx] = c;
      }
      t.p = yeni;
    }
    return t;
  }

  const ANIM = {
    bekle: [{ bob: 0 }, { bob: 0 }, { bob: 1 }, { bob: 1, ifade: 'kirp' }],
    yuru: [
      { sol: [1, 0], sag: [-1, 1], kol_dy: [1, -1] }, { bob: -1 },
      { sol: [-1, 1], sag: [1, 0], kol_dy: [-1, 1] }, { bob: -1 },
    ],
    sevin: [
      { bob: 2, ifade: 'mutlu' },
      { kollar: 'yukari', ifade: 'mutlu', sol: [0, 1], sag: [0, 1] },
      { kollar: 'yukari', ifade: 'mutlu', sol: [1, 1], sag: [-1, 1] },
      { bob: 1, ifade: 'mutlu' },
    ],
    otur: [{ oturma: true }, { oturma: true, ifade: 'kirp' }],
    uyu: [{ oturma: true, ifade: 'uyku', kafa_dy: 1 }, { oturma: true, ifade: 'uyku', kafa_dy: 2 }],
    tekayak: [{ sag: [1, 3], kollar: 'yana' }, { sag: [1, 3], kollar: 'yana2', bob: 1 }],   // timeout cezası
  };
  const SIRA = ['bekle', 'yuru', 'sevin', 'otur', 'uyu', 'tekayak'];

  // Dans animasyonları (ayın ilk 3'ü için). dy: karenin dikey kayması (çizerken uygula, şapkalar kesilmesin diye sprite'ta değil)
  const M = { ifade: 'mutlu' };
  const DANS = {
    kolsalla: { ad: 'Kol sallama', ms: 180, kare: [
      { kolA: 'yukari2', kolO: 'normal', ...M }, { kolA: 'yana', kolO: 'yana2', bob: 1, ...M },
      { kolA: 'normal', kolO: 'yukari2', ...M }, { kolA: 'yana2', kolO: 'yana', bob: 1, ...M }] },
    zipzip: { ad: 'Zıp zıp', ms: 120, dy: [0, -4, -7, -4, 0, 1], kare: [
      { bob: 2 }, { kollar: 'yukari2', sol: [0, 1], sag: [0, 1], ...M }, { kollar: 'yukari2', sol: [1, 2], sag: [-1, 2], ...M },
      { kollar: 'yukari2', sol: [0, 1], sag: [0, 1], ...M }, { bob: 1 }, { bob: 2, ...M }] },
    sallan: { ad: 'Sallanma', ms: 210, kare: [
      { dx: -2, kollar: 'yana', sag: [0, 1] }, { dx: -1, kollar: 'yana2', bob: 1, ...M },
      { dx: 1, kollar: 'yana', sol: [0, 1] }, { dx: 0, kollar: 'yana2', bob: 1, ...M }] },
    robot: { ad: 'Robot', ms: 260, kare: [
      { kolA: 'normal', kolO: 'bukuk' }, { kolA: 'bukuk', kolO: 'one', kafa_dy: 1 },
      { kolA: 'normal', kolO: 'bukuk', dx: 1 }, { kolA: 'bukuk', kolO: 'normal', kafa_dy: 1, dx: 1 },
      { kolA: 'one', kolO: 'one', bob: 1 }, { kolA: 'normal', kolO: 'normal' }] },
    don: { ad: 'Dönme', ms: 140, dy: [0, -1, -2, -1, 0, 0], kare: [
      { kollar: 'yana', ...M }, { kollar: 'yana2', ayna: true }, { kollar: 'yukari2', ayna: true, ...M },
      { kollar: 'yana2' }, { kollar: 'yukari2', ...M }, { kollar: 'yana', ayna: true }] },
    alkis: { ad: 'Alkış', ms: 150, kare: [
      { kolA: 'one', kolO: 'one', ...M }, { kolA: 'normal', kolO: 'bukuk', bob: 1, ...M },
      { kolA: 'one', kolO: 'one', ...M }, { kolA: 'bukuk', kolO: 'normal', bob: 1, ...M }] },
    yumruk: { ad: 'Yumruk havaya', ms: 170, dy: [0, -3, 0, -1], kare: [
      { kolO: 'yukari2', ...M }, { kolO: 'yukari2', sol: [0, 1], sag: [0, 1], ...M },
      { kolO: 'bukuk', bob: 1, ...M }, { kolO: 'yukari2', ...M }] },
    sek: { ad: 'Tek ayak sekme', ms: 160, dy: [0, -3, 0, -3], kare: [
      { sag: [1, 3], kollar: 'yana' }, { sag: [1, 3], kollar: 'yana2', ...M },
      { sol: [-1, 3], kollar: 'yana2' }, { sol: [-1, 3], kollar: 'yana', ...M }] },
    disko: { ad: 'Disko', ms: 230, kare: [
      { kolO: 'capraz', kolA: 'normal', sol: [0, 1], dx: 1, ...M }, { kolO: 'capraz', kolA: 'normal', dx: 1, bob: 1, ...M },
      { kolO: 'normal', kolA: 'capraz', sag: [0, 1], dx: -1, ...M }, { kolO: 'one', kolA: 'normal', dx: -1, bob: 1 }] },
    twist: { ad: 'Twist', ms: 150, kare: [
      { sol: [1, 0], sag: [1, 0], dx: -1, kolA: 'bukuk', kolO: 'bukuk' }, { bob: 1, kolA: 'normal', kolO: 'one', ...M },
      { sol: [-1, 0], sag: [-1, 0], dx: 1, kolA: 'bukuk', kolO: 'bukuk' }, { bob: 1, kolA: 'one', kolO: 'normal', ...M }] },
  };
  // 128 BPM: her dans karesi yarım vuruş (≈234 ms). Döngü = n/2 vuruş, yani hep vuruşa oturur.
  const BPM = 128, VURUS_MS = 60000 / BPM;
  Object.values(DANS).forEach(d => { d.n = d.kare.length; d.dy = d.dy || d.kare.map(() => 0); d.vurus = d.n / 2; d.ms = VURUS_MS / 2; });
  const DANSLAR = Object.keys(DANS);

  // Düello: 56x32 kareler (karakter ortada, x=12..43). Sırası DUELLO_SIRA ile aynı.
  const DUELLO = {
    hazir: { silah: 1, kolO: 'one', silahAci: 40 },
    hazir2: { silah: 1, kolO: 'one', silahAci: 35, bob: 1 },
    kaldir: { silah: 1, kolO: 'yukari', silahAci: -25, ifade: 'kirp', sol: [-1, 0] },
    vur: { silah: 1, kolO: 'yana', silahAci: 95, dx: 2, sag: [1, 0], ifade: 'mutlu' },
    darbe: { silah: 1, kolO: 'yana2', kolA: 'yana', silahAci: 125, dx: -2, ifade: 'uyku', kafa_dy: 1 },
    zafer: { silah: 1, kolO: 'yukari2', kolA: 'yana', silahAci: 0, ifade: 'mutlu' },
    zafer2: { silah: 1, kolO: 'yukari2', kolA: 'yana2', silahAci: 10, ifade: 'mutlu', bob: 1, sol: [0, 1], sag: [0, 1] },
    yerde: { silah: 1, ifade: 'uyku', yat: 1 },
  };
  const DUELLO_SIRA = Object.keys(DUELLO);
  const duelloOnbellek = new Map();
  /** Düello şeridi: (DUELLO_SIRA.length × 56) × 32 canvas. Kare i → drawImage(c, i*56, 0, 56, 32, x-28·ö, y-31·ö, 56·ö, 32·ö) */
  function duelloSheet(g) {
    const anahtar = JSON.stringify(dogrula(g));
    if (duelloOnbellek.has(anahtar)) return duelloOnbellek.get(anahtar);
    const k = hazirla(g);
    const c = document.createElement('canvas'); c.width = DUELLO_SIRA.length * 56; c.height = S;
    const ctx = c.getContext('2d');
    DUELLO_SIRA.forEach((ad, i) => kare(k, DUELLO[ad]).yaz(ctx, i * 56, 0));
    if (duelloOnbellek.size > 60) duelloOnbellek.delete(duelloOnbellek.keys().next().value);
    duelloOnbellek.set(anahtar, c);
    return c;
  }

  // Jenerik (yayın sonu kapanışı) için tek karakter çizimi: yürü / el salla / bekle
  const JENERIK = {
    yuru: { ms: 140, kare: ANIM.yuru },
    salla: { ms: 220, kare: [{ kolO: 'yukari2', ifade: 'mutlu' }, { kolO: 'capraz', ifade: 'mutlu', bob: 1 }, { kolO: 'yukari2', ifade: 'mutlu' }, { kolO: 'capraz', ifade: 'mutlu', bob: 1 }] },
    bekle: { ms: 300, kare: ANIM.bekle },
    sevin: { ms: 120, kare: ANIM.sevin, dy: [0, -5, -8, -1] },
  };
  const jenerikOnbellek = new Map();
  function jenerikSheet(g, hal) {
    const j = JENERIK[hal] || JENERIK.yuru, anahtar = hal + JSON.stringify(dogrula(g));
    if (jenerikOnbellek.has(anahtar)) return jenerikOnbellek.get(anahtar);
    const k = hazirla(g);
    const c = document.createElement('canvas'); c.width = j.kare.length * S; c.height = S;
    const ctx = c.getContext('2d');
    j.kare.forEach((poz, i) => kare(k, poz).yaz(ctx, i * S, 0));
    if (jenerikOnbellek.size > 200) jenerikOnbellek.delete(jenerikOnbellek.keys().next().value);
    jenerikOnbellek.set(anahtar, c);
    return c;
  }
  /** Jenerik çizimi: (x, y) = ayakların ortası (ekran pikseli). o: { olcek=4, hal:'yuru'|'salla'|'bekle'|'sevin', t (ms), yon: 1 sağa | -1 sola,
   *  ad: altına yazılacak isim, adRenk, font }. Bağımlılıksız; sadece karakter.js yeterli. */
  function jenerikCiz(ctx, g, x, y, o = {}) {
    const hal = JENERIK[o.hal] ? o.hal : 'yuru', j = JENERIK[hal], olc = o.olcek || 4, n = j.kare.length;
    const i = Math.floor((o.t || 0) / j.ms) % n, dy = j.dy ? j.dy[i] : 0;
    const c = jenerikSheet(g, hal);
    ctx.save(); ctx.imageSmoothingEnabled = false;
    const px = Math.round(x - 16 * olc), py = Math.round(y - 31 * olc + dy * olc);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(Math.round(x - 7 * olc), Math.round(y), 14 * olc, Math.max(2, olc));
    if (o.yon < 0) { ctx.translate(px + 32 * olc, py); ctx.scale(-1, 1); ctx.drawImage(c, i * S, 0, S, S, 0, 0, S * olc, S * olc); }
    else ctx.drawImage(c, i * S, 0, S, S, px, py, S * olc, S * olc);
    ctx.restore();
    if (o.ad) {
      ctx.save();
      const fs = Math.max(10, Math.round(olc * 3));
      ctx.font = o.font || `bold ${fs}px "Press Start 2P", "Silkscreen", monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      const ty = Math.round(y + olc * 2 + 4);
      ctx.lineWidth = Math.max(3, Math.round(fs / 3)); ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a0f1c'; ctx.strokeText(o.ad, x, ty);
      ctx.fillStyle = o.adRenk || '#f2fbfa'; ctx.fillText(o.ad, x, ty);
      ctx.restore();
    }
  }

  const yumusak = x => 0.5 - 0.5 * Math.cos(Math.PI * x);   // ease-in-out
  /** Yumuşak dans durumu: t (ms, tercihen ortak saat) → { i: kare, dy: yumuşatılmış dikey kayma (piksel, ondalıklı),
   *  vurus: vuruş içindeki faz 0..1 }. Kareler vuruşa oturur; dy kareler arasında yumuşak geçer ve her vuruşta
   *  hafif bir "groove" esneme eklenir. Çizerken: drawImage(sheet, i*32, 0, 32, 32, x, y + dy*olcek, ...) */
  function dansAt(ad, t, bpm = BPM) {
    const d = DANS[ad]; if (!d) return null;
    const vms = 60000 / bpm, dongu = vms * d.vurus;
    const p = (((t % dongu) + dongu) % dongu) / dongu * d.n;
    const i = Math.floor(p) % d.n, fr = p - Math.floor(p), j = (i + 1) % d.n;
    const vf = (((t % vms) + vms) % vms) / vms;
    const groove = d.dy.some(v => v) ? 0 : -Math.sin(Math.PI * vf) * 0.8;   // zıplamayan danslarda vuruşta hafif esneme
    return { i, dy: d.dy[i] + (d.dy[j] - d.dy[i]) * yumusak(fr) + groove, vurus: vf };
  }

  const dansOnbellek = new Map();
  /** Tek dans: n×32 genişliğinde, 32 yüksekliğinde şerit canvas (önbellekli). Kare i: drawImage(c, i*32, 0, 32, 32, ...) + DANS[ad].dy[i] */
  function dansSheet(g, ad) {
    const d = DANS[ad]; if (!d) return null;
    const anahtar = ad + JSON.stringify(dogrula(g));
    if (dansOnbellek.has(anahtar)) return dansOnbellek.get(anahtar);
    const k = hazirla(g);
    const c = document.createElement('canvas'); c.width = d.n * S; c.height = S;
    const ctx = c.getContext('2d');
    d.kare.forEach((poz, i) => kare(k, poz).yaz(ctx, i * S, 0));
    if (dansOnbellek.size > 120) dansOnbellek.delete(dansOnbellek.keys().next().value);
    dansOnbellek.set(anahtar, c);
    return c;
  }

  function hazirla(g, mahkum = false) {
    const k = dogrula(g);
    if (mahkum) {   // ban kıyafeti: kendi ten/saç/yüz/şapkası kalır, üst+alt çizgili takım, siyah ayakkabı, top-zincir
      Object.assign(k, { ust: 'mahkum', ustR: '#e8ecef', ust2R: '#1a1d26', alt: 'pantolon', altR: '#e8ecef', ayak: 'kundura', ayakR: '#1a1d26', boyun: 'yok', sirt: 'yok' });
    }
    return {
      mahkum,
      ...k, tenR: hx(k.ten), gozR: hx(k.goz), sacRR: hx(k.sacR), ustRR: hx(k.ustR), ust2RR: hx(k.ust2R), altRR: hx(k.altR),
      ayakRR: hx(k.ayakR), sapkaRR: hx(k.sapkaR), gozlukRR: hx(k.gozlukR), boyunRR: hx(k.boyunR), sirtRR: hx(k.sirtR),
    };
  }

  const onbellek = new Map();
  function sheet(g, { mahkum = false } = {}) {
    const anahtar = (mahkum ? 'M' : '') + JSON.stringify(dogrula(g));
    if (onbellek.has(anahtar)) return onbellek.get(anahtar);
    const k = hazirla(g, mahkum);
    const c = document.createElement('canvas'); c.width = 4 * S; c.height = SIRA.length * S;
    const ctx = c.getContext('2d');
    SIRA.forEach((ad, r) => ANIM[ad].forEach((poz, i) => kare(k, poz).yaz(ctx, i * S, r * S)));
    if (onbellek.size > 300) onbellek.delete(onbellek.keys().next().value);
    onbellek.set(anahtar, c);
    return c;
  }

  // Hazır karakterlerin bu sistemdeki karşılıkları (oluşturucuda başlangıç şablonu olarak)
  const SABLON = {
    'Neon': { ten: '#e8b48a', sac: 'kakul', sacR: '#2a2240', sapka: 'kapuson', sapkaR: '#1fb8a8', ust: 'kapson', ustR: '#1fb8a8', ust2R: '#f2fbfa', altR: '#1c2238' },
    'Piksel': { ten: '#f6d3b3', sac: 'kisa', sacR: '#6b3e26', sapka: 'kulaklik', sapkaR: '#36e5d3', ust: 'tisort', ustR: '#22283b', ust2R: '#36e5d3', altR: '#3a4a78' },
    'Bereli': { ten: '#f6d3b3', sac: 'kisa', sacR: '#d9622b', sapka: 'bere', sapkaR: '#d8384c', ust: 'kazak', ustR: '#e9e2cf', ust2R: '#d8384c', altR: '#2d3a5c', yuz: 'allik' },
    'Kepçi': { ten: '#5e3a26', sac: 'kisa', sacR: '#16131c', sapka: 'kep_ters', sapkaR: '#3a6ff0', ust: 'ceket', ustR: '#f2b232', ust2R: '#1c1f2b', altR: '#24293a' },
    'Büyücü': { ten: '#f6d3b3', sac: 'duz', sacR: '#d9dbe6', sapka: 'buyucu', sapkaR: '#5b2bbf', ust: 'cubbe', ustR: '#5b2bbf', ust2R: '#ffe27a', altR: '#3b1d80', ayak: 'sivri', ayakR: '#5b2bbf', yuz: 'sakal', el: 'asa' },
    'Mırmır': { ten: '#f6d3b3', sac: 'duz', sacR: '#ff7fb6', sapka: 'kedi', sapkaR: '#ff7fb6', ust: 'kapson', ustR: '#2f2a4a', altR: '#1d1a30', yuz: 'allik', sirt: 'kuyruk', sirtR: '#ff7fb6' },
    'Punk': { ten: '#e8b48a', sac: 'ibik', sacR: '#7bf04a', ust: 'ceket', ustR: '#1b1b22', ust2R: '#d8384c', altR: '#2b2f3e', ayak: 'bot', ayakR: '#3a2a22' },
    'Kitapkurdu': { ten: '#8d5a3b', sac: 'kut', sacR: '#1d1520', ust: 'kazak', ustR: '#3d8b5a', ust2R: '#f3e7c9', altR: '#5a4636', gozluk: 'yuvarlak' },
    'Kıvılcım': { ten: '#f6d3b3', sac: 'dikenli', sacR: '#b3202f', sapka: 'boynuz', sapkaR: '#f3e7c9', ust: 'tisort', ustR: '#d8384c', ust2R: '#ffd23f', altR: '#2a1820', yuz: 'allik' },
    'Kartopu': { ten: '#f6d3b3', sac: 'kisa', sacR: '#f0d27a', sapka: 'ponpon', sapkaR: '#3a6ff0', ust: 'kazak', ustR: '#7ec8f0', ust2R: '#f2fbfa', altR: '#2d3a5c', boyun: 'atki', boyunR: '#36e5d3', yuz: 'allik' },
    'Şövalye': { ten: '#f6d3b3', sac: 'kisa', sacR: '#36e5d3', sapka: 'kask', sapkaR: '#b9c2d3', ust: 'zirh', ustR: '#9aa4b8', ust2R: '#6b4a2b', alt: 'zirhalt', altR: '#9aa4b8', ayak: 'demir', ayakR: '#7d8597', sirt: 'pelerin', sirtR: '#1f9e93', el: 'kilic' },
    'Tilki': { ten: '#e8b48a', sac: 'kisa', sacR: '#e8833a', sapka: 'tilki', sapkaR: '#e8833a', ust: 'kapson', ustR: '#e8833a', ust2R: '#f2fbfa', altR: '#3a2a22', sirt: 'kuyruk', sirtR: '#e8833a' },
    'Turbo': { ten: '#c58a5c', sac: 'atkuyruk', sacR: '#2b1a3a', ust: 'tulum', ustR: '#f04a7a', ust2R: '#ffffff', altR: '#2b1a3a', gozluk: 'vizor', sirt: 'canta', sirtR: '#36e5d3' },
    'Kaptan': { ten: '#8d5a3b', sac: 'kisa', sacR: '#16131c', sapka: 'korsan', sapkaR: '#c32a3a', ust: 'ceket', ustR: '#2a4a8a', ust2R: '#f2ead3', altR: '#3a2a22', ayak: 'bot', ayakR: '#2a1a12', gozluk: 'bant', gozlukR: '#111520', yuz: 'sakal', el: 'kilic' },
    'Şef': { ten: '#e8b48a', sac: 'kisa', sacR: '#3a2a22', sapka: 'asci', sapkaR: '#36e5d3', ust: 'asci', ustR: '#f2f5f7', ust2R: '#36e5d3', alt: 'kareli', altR: '#22283b', ayak: 'kundura', ayakR: '#16131c', yuz: 'biyik', el: 'kepce' },
    'Kaşif': { ten: '#c58a5c', sac: 'kut', sacR: '#7a4a2a', sapka: 'kep', sapkaR: '#4a8a4a', ust: 'tisort', ustR: '#c9b07a', ust2R: '#4a8a4a', altR: '#5a4636', sirt: 'canta', sirtR: '#8a5a2a' },
    'Topuzlu': { ten: '#f0c29a', sac: 'topuz', sacR: '#3a2a22', ust: 'elbise', ustR: '#36e5d3', ust2R: '#f2fbfa', ayak: 'kundura', ayakR: '#16131c', boyun: 'kolye', boyunR: '#ffc83d', yuz: 'allik' },
    'Bukle': { ten: '#c58a5c', goz: '#2f9e5a', sac: 'uzun_kivircik', sacR: '#3a2a22', ust: 'kazak', ustR: '#e8833a', ust2R: '#f2fbfa', alt: 'etek', altR: '#22283b', ayak: 'bot', ayakR: '#5a4636', boyun: 'kolye', boyunR: '#ffc83d', yuz: 'cil' },
    'Dalga': { ten: '#f6d3b3', goz: '#3a6ff0', sac: 'dalgali', sacR: '#f0d27a', ust: 'elbise', ustR: '#5b2bbf', ust2R: '#36e5d3', ayak: 'kundura', ayakR: '#f2f5f7', el: 'dondurma', yuz: 'allik' },
    'Kıvırcık': { ten: '#8d5a3b', goz: '#5a3a22', sac: 'kivircik', sacR: '#16131c', ust: 'atlet', ustR: '#f2b232', ust2R: '#36e5d3', alt: 'sort', altR: '#3a6ff0', ayakR: '#f2f5f7', gozluk: 'gunes', gozlukR: '#d8384c' },
  };

  window.YOKarakter = {
    SECENEK, PALET, VARSAYILAN, SABLON, SET, ANIM, SIRA, SEVIN_DY: [0, -5, -8, -1], dogrula, rastgele, kullanicidan, sheet,
    mahkumSheet: g => sheet(g, { mahkum: true }),
    DANS, DANSLAR, dansSheet, dansAt, BPM,
    dansKare: (g, ad, i) => { const d = DANS[ad]; return d ? kare(hazirla(g), d.kare[((i % d.n) + d.n) % d.n]) : null; },
    kare: (g, poz, mahkum = false) => kare(hazirla(g, mahkum), poz),
    SILAH, DUELLO, DUELLO_SIRA, duelloSheet,
    JENERIK, jenerikSheet, jenerikCiz,
    /** 32x32 canvas: tek jenerik karesi */
    jenerikKare: (g, hal = 'yuru', i = 0) => { const j = JENERIK[hal] || JENERIK.yuru, c = document.createElement('canvas'); c.width = c.height = S; kare(hazirla(g), j.kare[((i % j.kare.length) + j.kare.length) % j.kare.length]).yaz(c.getContext('2d'), 0, 0); return c; },
  };
})();

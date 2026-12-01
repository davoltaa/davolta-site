/* Yayın Odası — "Kamp Dünyası": tam sayfa piksel dünya (davoltamedia.com/kamp.html).
 *
 * sahne.js'ten SONRA yüklenir. API YayinSahnesi ile aynı:
 *   const d = new KampDunyasi(canvas, { meta, atlas, efekt, adlar: true });
 *   d.ekle({ id, ad, gorunum, kenardan, ben }) · d.mesaj · d.takip · d.abone · d.ilkUc · d.ekran({canli, kare}) · d.ban · d.timeout
 *
 * Düzen: üstte kafeler (masalarda kahve/çay içenler) · solda kamp ateşi + gitarist · ortada meydan ve yollar ·
 *        sağda açık hava sineması (canlı yayın küçük resmi) · altta sahil (havlu/şemsiye) ve dalgalı deniz.
 * Herkes 30-90 sn'de bir etkinlik değiştirir: kafe, sahil, ateş başı, gitar (tek kişi), yürüyüş, yayın canlıysa sinema.
 * Kalabalık arttıkça ölçek küçülür (geniş açı). Performans: 30 fps, gizliyken durur, az hareket desteği (sahne.js'ten).
 *
 * ORTAK SAAT (senkron): kimin ne yaptığı rastgele değil; sunucu saatine hizalı ortak zaman + karakter id'sinden
 * hesaplanır. Aynı kişi listesine bakan herkes aynı sahneyi görür (yürüme hedefi, kafe/sahil/ateş/gitar/sinema, koltuk).
 *   d.zamanAyarla(sunucuMs, gidisDonusMs)  // sunucu zamanı (ms) ile ofseti ayarla
 *   await d.zamanOlc('https://…/aktifler')  // cevaptaki JSON "t" alanından (yoksa Date başlığından) ofset ölçer
 *   new KampDunyasi(canvas, { saatFarki }) / d.saatAyarla(fark)   // oda.js'in /saat ofseti (ms)
 *   KampDunyasi.yeni(canvas, { tema:'v2', ... })  // tema 'v2' ise (dunya_v2.js yüklüyse) KampDunyasiV2
 *   new KampDunyasi(canvas, { senkron:false }) → eski serbest-rastgele davranış
 *
 * KAMP İŞLERİ (sunucuda seçilir): iskelede balık, mağarada maden.
 *   d.isAta(kisiId, 'balik'|'maden'|null)   // oda.js her /aktifler'de çağırır; değişmediyse hiçbir şey yapmaz
 *   d.ganimet(kisiId, { tur, id, nadir })   // sunucudan gelen ganimet: başın üstünde ~2,5 sn, nadir 2'de büyük pırıltı
 *   Olta/kazma animasyonu ortak saatle (ganimet.js dongu) herkeste aynı. d.ganimetDinle((kisi, esya) => …)
 */
(function () {
  const YS = window.YayinSahnesi;
  if (!YS) { console.error('dunya.js: önce sahne.js yüklenmeli'); return; }
  const EW = 64, EH = 36;   // sahne.js ekran içeriği boyu

  // tabelalar için minik 3x5 yazı
  const HARF = {
    K: '101101110101101', A: '010101111101101', H: '101101111101101', V: '101101101101010', E: '111100110100111',
    C: '011100100100011', Y: '101101010010010', T: '111010010010010', O: '010101101101010', S: '011100010001110',
    ' ': '000000000000000',
  };

  // metinden sabit sayı ve tohumlu [0,1) değer (her istemcide aynı)
  function hashSayi(metin) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < metin.length; i++) { const c = metin.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0) * 2097152 + (h1 >>> 0) % 2097152;
  }
  const tohum = metin => (hashSayi(String(metin)) % 1000003) / 1000003;
  const tohumUret = metin => { let a = hashSayi(String(metin)) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const ETKINLIK_MS = 60000, YURUYUS_MS = 9000;

  class KampDunyasi extends YS {
    constructor(canvas, o = {}) {
      super(canvas, o);
      this.hizCarpan = 1.2;
      this.senkron = o.senkron ?? true;
      this.saatOfset = o.saatFarki ?? o.saatOfset ?? window.YO_SAAT_FARK ?? 0;   // oda.js: /saat → saatFarki
    }

    /** oda.js saat yenilendikçe çağırır: ortak zaman = Date.now() + fark */
    saatAyarla(fark) { if (Number.isFinite(+fark)) this.saatOfset = +fark; }

    /** Temaya göre doğru sınıfı kurar: KampDunyasi.yeni(canvas, { tema:'v2', ... }) */
    static yeni(canvas, o = {}) {
      const S = o.tema === 'v3' && window.KampDunyasiV3 ? window.KampDunyasiV3 : o.tema === 'v2' && window.KampDunyasiV2 ? window.KampDunyasiV2 : KampDunyasi;
      return new S(canvas, o);
    }

    // ------------------------------------------------ ortak saat
    ortakZaman() { return Date.now() + this.saatOfset; }
    zamanAyarla(sunucuMs, gidisDonus = 0) {
      if (!Number.isFinite(+sunucuMs)) return;
      const yeni = +sunucuMs + gidisDonus / 2 - Date.now();
      // küçük titremeleri yumuşat, büyük farkı hemen al
      this.saatOfset = Math.abs(yeni - this.saatOfset) > 2000 ? yeni : this.saatOfset * 0.6 + yeni * 0.4;
    }
    async zamanOlc(url) {
      const t0 = Date.now(), cevap = await fetch(url, { cache: 'no-store', credentials: 'include' }), t1 = Date.now();
      let sunucu = null;
      try { const j = await cevap.clone().json(); sunucu = j.t ?? j.zaman ?? null; } catch (e) {}
      if (sunucu == null) { const d = cevap.headers.get('Date'); if (d) sunucu = Date.parse(d) + 500; }   // Date başlığı saniye hassasiyetinde
      if (sunucu != null) this.zamanAyarla(sunucu, t1 - t0);
      return cevap;
    }

    // ------------------------------------------------ ölçek ve yerleşim
    _boyut(zorla = false) {
      const dpr = Math.min(devicePixelRatio || 1, this.dprMax || 2);
      const w = Math.max(1, Math.round(this.c.clientWidth * dpr));
      const h = Math.max(1, Math.round(this.c.clientHeight * dpr));
      const n = this.kisiler ? this.kisiler.size : 0;
      // kalabalık arttıkça daha geniş açı: hedef mantıksal genişlik 400 → 820
      // dar ekranda (telefon) mantıksal genişlik ekranın ~%80'ini geçmesin, yoksa karakterler minicik kalır
      const hedefW = Math.min(820, 400 + n * 6, Math.max(220, Math.round(this.c.clientWidth * 0.8)));
      const s = Math.max(1, Math.min(Math.floor(w / hedefW) || 1, Math.floor(h / 190) || 1));
      if (!zorla && this.arka && w === this.c.width && h === this.c.height && s === this.s) return;
      const eskiW = this.W, eskiH = this.H;
      this.c.width = w; this.c.height = h; this.dpr = dpr; this.s = s;
      this.W = Math.floor(w / s); this.H = Math.floor(h / s); this.Z = 0; this.oy = 0; this.genis = true;
      this._yerlesim();
      if (eskiW && this.kisiler) this.kisiler.forEach(k => {
        k.x = Math.round(k.x * this.W / eskiW); k.serit = Math.round(k.serit * this.H / eskiH); k.hedefSerit = null;
        if (k.koltuk != null) { k.koltuk = null; if (['izle', 'otur', 'uyu', 'koltuga_git'].includes(k.durum)) { k.durum = 'bekle'; k.etkinlikZaman = 0; } }
        if (k.durum === 'gez') k.durum = 'bekle';
      });
      this._arkaPlan();
    }

    _yerlesim() {
      const W = this.W, H = this.H, X = f => Math.round(W * f), Y = f => Math.round(H * f);
      const o = this._oranlar();
      const b = this.bolge = {
        gok: Y(o.gok), cephe: Y(o.cephe), masaY: Y(o.masaY), yolY: Y(o.yolY),
        atesX: Math.max(54, X(0.15)), atesY: Y(o.atesY), kampX1: X(0.30),
        kumY0: Y(o.kumY0), denizY: Y(o.denizY),
      };
      this.atesX = b.atesX;
      this.olayCx = X(0.47); this.olaySerit = Y(0.55);
      this.ekranX = W - EW - 12; this.ekranY = b.yolY + 6;
      const sineZemin = this.ekranY + EH + 12;
      this.koltuklar = []; this.nesneler = [];
      const ekle = (tur, x, serit, yon, yuk, ek = {}) => this.koltuklar.push({ tur, x: Math.round(x), serit: Math.round(serit), yon, yuk, dolu: null, ...ek });

      // kafeler: her kafe önünde 2 masa, her masada 2 sandalye
      const nk = this.senkron === false ? Math.max(2, Math.min(5, Math.floor(W / 150))) : 4;   // senkronda her ekranda aynı
      this.kafeler = [];
      for (let i = 0; i < nk; i++) {
        const x0 = Math.round(W * i / nk) + 4, x1 = Math.round(W * (i + 1) / nk) - 4, cx = (x0 + x1) / 2;
        this.kafeler.push({ x0, x1, ad: ['KAHVE', 'CAY', 'TOST', 'KAHVE', 'CAY'][i], renk: ['#3a2230', '#1d3b44', '#2a2148', '#3b2a1a', '#1d2f44'][i % 5], tente: [['#d8384c', '#f2f5f7'], ['#36e5d3', '#0f2a35'], ['#ffc83d', '#5b2bbf'], ['#e8833a', '#f2f5f7'], ['#ff7fb6', '#2a2148']][i % 5] });
        for (const tx of [cx - (x1 - x0) * 0.22, cx + (x1 - x0) * 0.22]) {
          this.nesneler.push({ tip: 'masa', x: Math.round(tx), y: b.masaY, serit: b.masaY + 0.2 });
          ekle('kafe', tx - 10, b.masaY, 1, 3); ekle('kafe', tx + 10, b.masaY, -1, 3);
          this.nesneler.push({ tip: 'sandalye', x: Math.round(tx - 10), y: b.masaY, yon: 1, serit: b.masaY - 0.3 }, { tip: 'sandalye', x: Math.round(tx + 10), y: b.masaY, yon: -1, serit: b.masaY - 0.3 });
        }
      }
      // kamp: ateş çevresinde kütükler + gitarist
      this.nesneler.push({ tip: 'ates', x: b.atesX, y: b.atesY, serit: b.atesY });
      const atesYer = [[-30, -2], [30, -2], [-22, 10], [22, 10], [-14, -12], [14, -12]];
      for (const [dx, dy] of atesYer) {
        const x = b.atesX + dx, y = b.atesY + dy;
        ekle('ates', x, y, dx < 0 ? 1 : -1, 2);
        this.nesneler.push({ tip: 'kutuk', x, y, serit: y - 0.3 });
      }
      ekle('gitar', b.atesX - 40, b.atesY - 14, 1, 2);
      this.nesneler.push({ tip: 'kutuk', x: b.atesX - 40, y: b.atesY - 14, serit: b.atesY - 14.3 });
      // açık hava sineması: ekranın solunda iki bank
      [sineZemin + 4, sineZemin + 16].forEach((sy, ri) => {
        const xs = [];
        for (let j = 0; j < 4; j++) { const x = this.ekranX + 6 - j * 14 - ri * 6; xs.push(x); ekle('izle', x, sy, 1, 4); }
        this.nesneler.push({ tip: 'bank', x0: Math.min(...xs) - 8, x1: Math.max(...xs) + 6, y: sy, serit: sy - 0.5 });
      });
      // sahil: havlular, iki havluda bir şemsiye
      const ns = this.senkron === false ? Math.max(4, Math.min(14, Math.floor(W / 52))) : 10;
      for (let i = 0; i < ns; i++) {
        const x = Math.round(W * (0.15 + 0.85 * (i + 0.5) / ns)), y = b.kumY0 + (i % 2 ? 15 : 6);   // sol baştaki mağaradan sonra
        ekle('sahil', x, y, i % 3 ? 1 : -1, 0, { minder: true, havlu: ['#ff4a7d', '#36e5d3', '#ffc83d', '#7b5cff'][i % 4] });
        if (i % 2 === 0) this.nesneler.push({ tip: 'semsiye', x: x + 9, y: y + 1, serit: y - 1, renk: ['#d8384c', '#36e5d3', '#ffc83d'][(i / 2) % 3] });
      }
      // İSKELE (balık): kumdan denize uzanan ahşap iskele; uçta iki yana olta atanlar, taşanlar kıyıdan atar
      const isk = this.iskele = { x: X(0.70), w: 14, y0: b.kumY0 + 4, y1: H - 3 };
      const iskCx = isk.x + 7, denH = H - b.denizY;
      for (const dy of [0.25, 0.55, 0.85]) {
        const y = Math.round(b.denizY + denH * dy);
        if (y > H - 4) continue;
        ekle('balik', iskCx - 7, y, -1, 0, { suY: y + 3 }); ekle('balik', iskCx + 7, y, 1, 0, { suY: y + 3 });
      }
      for (let i = 0; i < 5; i++) { const x = X(0.50) + i * 16; ekle('balik', x, b.denizY - 3, i % 2 ? 1 : -1, 0, { suY: b.denizY + 6, kiyi: true }); }
      // MAĞARA (maden): sol altta kayalık, önünde kazanlar (kayaya dönük)
      const mg = this.magara = { x0: 0, x1: X(0.12), y0: Y(0.60), y1: b.kumY0 + 2 };
      for (let i = 0; i < 6; i++) {   // kayanın önünde, mağara ağzına dönük
        const sira = i % 2, x = Math.round(mg.x1 * (0.58 + Math.floor(i / 2) * 0.17)) + sira * 4, y = mg.y1 - 5 + sira * 7;
        ekle('maden', x, y, -1, 0);
      }
      this.nesneler.sort((a, b2) => a.serit - b2.serit);
      // timeout köşesi: kamp alanının sol kenarı (mağaranın üstünde)
      const eski = this.molaSlot || [];
      this.molaSlot = [{ x: 12, serit: Y(0.42) }, { x: 26, serit: Y(0.42) }, { x: 12, serit: Y(0.51) }, { x: 26, serit: Y(0.51) }].map((m, i) => ({ ...m, dolu: (eski[i] || {}).dolu || null }));
    }

    // bölge oranları (varyasyonlar üzerine yazabilir)
    _oranlar() { return { gok: 0.05, cephe: 0.21, masaY: 0.29, yolY: 0.36, atesY: 0.55, kumY0: 0.72, denizY: 0.87 }; }

    _rastgeleNokta(R = Math.random) {
      const b = this.bolge, W = this.W, H = this.H, r = R();
      let x, y;
      if (r < 0.35) { x = W * (0.32 + R() * 0.30); y = H * (0.40 + R() * 0.26); }        // meydan
      else if (r < 0.6) { x = W * (0.04 + R() * 0.92); y = b.yolY + (R() * 6 - 3); }      // yol
      else if (r < 0.85) { x = W * (0.04 + R() * 0.92); y = b.kumY0 + 2 + R() * (b.denizY - b.kumY0 - 8); }   // kum
      else { x = W * (0.04 + R() * 0.24); y = H * (0.42 + R() * 0.24); }                  // kamp kenarı
      if (Math.hypot(x - b.atesX, (y - b.atesY) * 2) < 30) x += x < b.atesX ? -30 : 30;
      if (this.magara && x < this.magara.x1 + 6 && y > this.magara.y0 - 4 && y < this.magara.y1 + 2) x = this.magara.x1 + 10;
      if (x > this.ekranX - 4 && y < this.ekranY + EH + 30) x = this.ekranX - 20;
      return { x: Math.round(Math.max(10, Math.min(W - 10, x))), y: Math.round(y) };
    }

    _gezHedef(k) { const p = this.senkron ? this._yuruNokta(k, this.ortakZaman()) : this._rastgeleNokta(); k.hedef = p.x; k.hedefSerit = p.y; }

    // ------------------------------------------------ senkron plan: id + ortak zaman → etkinlik
    _plan(k, T) {
      const faz = hashSayi(k.id + ':faz') % ETKINLIK_MS;
      const dilim = Math.floor((T + faz) / ETKINLIK_MS), bas = dilim * ETKINLIK_MS - faz;
      const r = tohum(k.id + ':e:' + dilim);
      let tur;
      if (k.is === 'balik' || k.is === 'maden') return { tur: k.is, bas: -Infinity, tercih: tohum(k.id + ':is') };   // iş: sabit yer, plandan önce
      if (window.GANIMET) tur = window.GANIMET.etkinlik(k.id, T, this.ekranDurum.canli);
      else if (this.ekranDurum.canli && tohum(k.id + ':s:' + dilim) < 0.4) tur = 'izle';
      else tur = r < 0.24 ? 'kafe' : r < 0.46 ? 'sahil' : r < 0.64 ? 'ates' : r < 0.69 ? 'gitar' : 'yuru';
      return { tur, bas, tercih: tohum(k.id + ':k:' + dilim) };
    }
    _yuruNokta(k, T) {
      const faz = hashSayi(k.id + ':y') % YURUYUS_MS, w = Math.floor((T + faz) / YURUYUS_MS);
      return this._rastgeleNokta(tohumUret(k.id + ':w:' + w));
    }
    _senkronYonet(now, az) {
      const T = this.ortakZaman();
      const ozel = ['olay', 'ucus', 'cikis', 'mola', 'mola_git', 'giris', 'sevin', 'otur', 'uyu'];
      const liste = [...this.kisiler.values()].filter(k => !ozel.includes(k.durum));
      const planli = new Set(liste.map(k => k.id));
      const dolu = new Set();
      this.koltuklar.forEach((s, i) => { if (s.dolu && !planli.has(s.dolu)) dolu.add(i); });   // özel durumdakilerin yeri korunur
      const sirali = liste.map(k => ({ k, p: this._plan(k, T) })).sort((a, b) => (a.p.bas - b.p.bas) || (a.k.id < b.k.id ? -1 : a.k.id > b.k.id ? 1 : 0));
      const isk = this.iskele, iskCx = isk ? isk.x + 7 : 0;
      const iskelede = k => isk && k.serit > isk.y0 + 3 && Math.abs(k.x - iskCx) <= 10;
      for (const { k, p } of sirali) {
        let hedef = null;
        if (p.tur !== 'yuru') {
          const adaylar = []; this.koltuklar.forEach((s, i) => { if (s.tur === p.tur) adaylar.push(i); });
          const i0 = Math.floor(p.tercih * adaylar.length);
          for (let j = 0; j < adaylar.length; j++) { const idx = adaylar[(i0 + j) % adaylar.length]; if (!dolu.has(idx)) { hedef = idx; break; } }
          if (hedef == null && (p.tur === 'balik' || p.tur === 'maden') && adaylar.length) hedef = adaylar[i0 % adaylar.length];   // paylaşımlı yer
        }
        const anlik = az || k._yeni;
        const iskeleKoltuk = hedef != null && this.koltuklar[hedef].tur === 'balik' && !this.koltuklar[hedef].kiyi;
        // iskeleden inen ya da iskeleye çıkan suyun üstünden yürümesin: önce iskelenin başına
        if (!anlik && isk && !(k.koltuk === hedef && (k.durum === 'izle' || k.durum === 'koltuga_git'))) {
          const ustunde = iskelede(k), basta = Math.abs(k.x - iskCx) <= 2 && Math.abs(k.serit - (isk.y0 + 2)) <= 2;
          if ((ustunde && !iskeleKoltuk) || (iskeleKoltuk && !ustunde && !basta)) {
            if (hedef != null) { dolu.add(hedef); if (k.koltuk != null && k.koltuk !== hedef && this.koltuklar[k.koltuk] && this.koltuklar[k.koltuk].dolu === k.id) this.koltuklar[k.koltuk].dolu = null; this.koltuklar[hedef].dolu = k.id; k.koltuk = hedef; }
            else if (k.koltuk != null) { if (this.koltuklar[k.koltuk] && this.koltuklar[k.koltuk].dolu === k.id) this.koltuklar[k.koltuk].dolu = null; k.koltuk = null; }
            if (k.durum !== 'gez' || k.hedef !== iskCx) { k.durum = 'gez'; k.hedef = iskCx; k.hedefSerit = isk.y0 + 2; }
            k._yeni = false; continue;
          }
        }
        if (hedef != null) {
          dolu.add(hedef);
          k._etkinlik = p.tur;
          if (k.koltuk === hedef && (k.durum === 'izle' || k.durum === 'koltuga_git')) { k.izleBit = Infinity; }
          else {
            if (k.koltuk != null && k.koltuk !== hedef && this.koltuklar[k.koltuk] && this.koltuklar[k.koltuk].dolu === k.id) this.koltuklar[k.koltuk].dolu = null;
            const s = this.koltuklar[hedef]; s.dolu = k.id; k.koltuk = hedef; k.hedefSerit = null;
            if (anlik) { k.x = s.x; k.serit = s.serit; k.yon = s.yon; k.durum = 'izle'; k.izleBit = Infinity; }
            else { k.hedef = s.x; k.durum = 'koltuga_git'; k.sonra = 'izle'; }
          }
        } else {
          if (k.koltuk != null) { if (this.koltuklar[k.koltuk] && this.koltuklar[k.koltuk].dolu === k.id) this.koltuklar[k.koltuk].dolu = null; k.koltuk = null; if (k.durum === 'izle' || k.durum === 'koltuga_git') k.durum = 'bekle'; }
          const n = this._yuruNokta(k, T);
          if (anlik) { k.x = n.x; k.serit = n.y; k.durum = 'bekle'; k.bekleBit = now + 1000; }
          else if ((k.durum === 'bekle' || k.durum === 'gez') && (k.hedef !== n.x || (k.hedefSerit ?? k.serit) !== n.y) && Math.hypot(k.x - n.x, k.serit - n.y) > 1) { k.durum = 'gez'; k.hedef = n.x; k.hedefSerit = n.y; }
        }
        k._yeni = false;
      }
    }

    ekle(o) {
      const yeni = !this.kisiler.has(o.id);
      const k = super.ekle(o);
      if (!yeni) return k;
      const now = performance.now(); k._girisT = now;
      if (o.kenardan) { k.serit = this.bolge.yolY; const p = this._rastgeleNokta(); k.hedef = Math.min(p.x, this.W * 0.5); k.hedefSerit = p.y; }
      else { const p = this._rastgeleNokta(); k.x = p.x; k.serit = p.y; k._yeni = this.senkron; }   // senkronda ilk turda olması gereken yere konur
      k.etkinlikZaman = now + Math.random() * 8000;
      if (this.senkron) { k.faz = hashSayi(k.id) % 1000; this.izleKontrol = 0; }   // animasyon fazı da herkeste aynı
      this._olcekKontrol();
      return k;
    }
    cikar(id) { super.cikar(id); this._olcekKontrol(); }
    _olcekKontrol() { clearTimeout(this._olcekZaman); this._olcekZaman = setTimeout(() => this._boyut(), 400); }

    // ------------------------------------------------ etkinlikler
    _koltukTur(k) { return k.koltuk != null && this.koltuklar[k.koltuk] ? this.koltuklar[k.koltuk].tur : null; }

    _etkinlikYonet(now, az) {
      if (this.senkron) return this._senkronYonet(now, az);
      if (now > this.hedefYenile) {
        this.izleHedef = this.ekranDurum.canli ? 4 + Math.floor(Math.random() * 6) : 0;
        this.hedefYenile = now + 40000 + Math.random() * 30000;
      }
      let izleyen = 0;
      this.kisiler.forEach(k => { if (this._koltukTur(k) === 'izle') izleyen++; });
      let atanan = 0;
      for (const k of this.kisiler.values()) {
        if (atanan >= 4) break;
        if (k.durum !== 'bekle' && k.durum !== 'gez') continue;
        if (k.etkinlikZaman === Infinity) { k.etkinlikZaman = now + 3000 + Math.random() * 8000; continue; }   // etkinlik bitti, biraz dolaşsın
        if (now < (k.etkinlikZaman || 0)) continue;
        let tur;
        if (izleyen < this.izleHedef && Math.random() < 0.6) tur = 'izle';
        else { const r = Math.random(); tur = r < 0.26 ? 'kafe' : r < 0.48 ? 'sahil' : r < 0.66 ? 'ates' : r < 0.71 ? 'gitar' : 'yuru'; }
        if (tur === 'yuru') { k.etkinlikZaman = now + 30000 + Math.random() * 60000; continue; }
        if (!this._koltukAl(k, tur, now, 'izle')) { k.etkinlikZaman = now + 4000; continue; }
        if (az) { const s = this.koltuklar[k.koltuk]; k.x = s.x; k.serit = s.serit; k.yon = s.yon; k.durum = 'izle'; k.izleBit = now + 30000 + Math.random() * 60000; }
        if (tur === 'izle') izleyen++;
        k.etkinlikZaman = Infinity; atanan++;
      }
    }

    // ------------------------------------------------ çizim: statik arka plan
    _arkaPlan() {
      const W = this.W, H = this.H, b = this.bolge;
      const a = document.createElement('canvas'); a.width = W; a.height = H;
      const g = a.getContext('2d');
      let tohum = 11; const r = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
      const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

      // gece çimi + doku
      R(0, 0, W, H, '#0e2120');
      for (let i = 0; i < W * H / 40; i++) R(r() * W, r() * H, 1, 1, r() < 0.5 ? '#13302b' : '#0b1a1a');
      // gökyüzü şeridi
      const gok = g.createLinearGradient(0, 0, 0, b.cephe);
      gok.addColorStop(0, '#060814'); gok.addColorStop(1, '#141a36');
      g.fillStyle = gok; g.fillRect(0, 0, W, b.cephe);
      for (let i = 0; i < W / 5; i++) R(r() * W, r() * b.cephe * 0.5, 1, 1, r() < 0.15 ? '#36e5d3' : '#5a6690');
      R(W * 0.82, 3, 6, 6, '#f3e7c9'); R(W * 0.82 + 2, 3, 4, 4, '#141a36');   // hilal

      // kafeler
      for (const k of this.kafeler) {
        const x0 = k.x0, x1 = k.x1, w = x1 - x0, ust = b.gok + 2;
        R(x0, ust, w, b.cephe - ust, k.renk);
        R(x0, ust, w, 1, '#ffffff22');
        for (let x = x0 + 3; x < x1 - 3; x += 4) for (let y = ust + 2; y < b.cephe - 1; y += 3) if (r() < 0.25) R(x, y, 2, 1, '#00000033');   // tuğla dokusu
        // pencereler (sıcak ışık)
        const pw = Math.max(10, Math.round(w * 0.22)), py = ust + Math.round((b.cephe - ust) * 0.38), ph = Math.round((b.cephe - ust) * 0.42);
        for (const px of [x0 + Math.round(w * 0.1), x1 - Math.round(w * 0.1) - pw]) {
          R(px - 1, py - 1, pw + 2, ph + 2, '#0a0f1c'); R(px, py, pw, ph, '#ffd27a'); R(px, py, pw, 2, '#fff0c0');
          R(px + Math.floor(pw / 2), py, 1, ph, '#7a4a2a'); R(px, py + Math.floor(ph / 2), pw, 1, '#7a4a2a');
        }
        // kapı
        const kx = Math.round(x0 + w / 2 - 5); R(kx - 1, b.cephe - 17, 12, 17, '#0a0f1c'); R(kx, b.cephe - 16, 10, 16, '#4a2c1a'); R(kx + 7, b.cephe - 8, 1, 2, '#ffc83d');
        // tente
        const ty = ust + Math.round((b.cephe - ust) * 0.25);
        for (let x = x0 - 2; x < x1 + 2; x += 4) { R(x, ty, 4, 5, k.tente[((x - x0) / 4 & 1)]); R(x, ty + 5, 4, 1, k.tente[((x - x0) / 4 & 1)]); R(x + 1, ty + 6, 2, 1, k.tente[((x - x0) / 4 & 1)]); }
        R(x0 - 2, ty + 7, w + 4, 1, '#0006');
        // tabela
        const yaziW = k.ad.length * 4 + 3, tx = Math.round(x0 + w / 2 - yaziW / 2);
        R(tx - 1, ust - 1, yaziW + 2, 9, '#0a0f1c'); R(tx, ust, yaziW, 7, '#1a1230');
        this._yaz(g, k.ad, tx + 2, ust + 1, '#36e5d3');
        if (k.ad === 'CAY') R(tx + 3, ust + 7, 1, 1, '#36e5d3');   // Ç çengeli
        // ışık zinciri
        for (let x = x0; x < x1; x += 5) R(x, ty - 2 + ((x / 5) % 2), 1, 1, ['#ffd23f', '#ff4a7d', '#36e5d3'][Math.floor(x / 5) % 3]);
      }
      // teras (ahşap)
      R(0, b.cephe, W, b.masaY - b.cephe + 6, '#2a1d17');
      for (let y = b.cephe + 2; y < b.masaY + 6; y += 3) R(0, y, W, 1, '#22170f');
      R(0, b.cephe, W, 1, '#0a0f1c');
      // yol
      R(0, b.yolY - 5, W, 11, '#2a3352');
      for (let x = 0; x < W; x += 8) { R(x, b.yolY - 5, 1, 11, '#1f2742'); R(x + 4, b.yolY, 1, 6, '#1f2742'); }
      R(0, b.yolY - 5, W, 1, '#3a4570'); R(0, b.yolY + 6, W, 1, '#141a2e');
      // meydandan sahile inen yol
      const px0 = Math.round(W * 0.47) - 6;
      R(px0, b.yolY + 6, 12, b.kumY0 - b.yolY - 6, '#2a3352');
      for (let y = b.yolY + 10; y < b.kumY0; y += 6) R(px0, y, 12, 1, '#1f2742');
      // kamp alanı: toprak halka + çadır + çam ağaçları
      g.fillStyle = '#2a2016'; g.beginPath(); g.ellipse(b.atesX, b.atesY, 46, 22, 0, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 80; i++) { const aa = r() * 6.28, rr = r(); R(b.atesX + Math.cos(aa) * 44 * rr, b.atesY + Math.sin(aa) * 20 * rr, 1, 1, '#3a2c1e'); }
      const isik = g.createRadialGradient(b.atesX, b.atesY - 6, 2, b.atesX, b.atesY - 6, 80);
      isik.addColorStop(0, 'rgba(255,140,60,.28)'); isik.addColorStop(1, 'rgba(255,140,60,0)');
      g.fillStyle = isik; g.fillRect(b.atesX - 80, b.atesY - 86, 160, 160);
      this._cadir(g, Math.max(14, b.atesX - 44), b.atesY - 20);
      this._cadir(g, b.atesX + 50, b.atesY - 24, ['#1f9e93', '#36e5d3']);
      R(b.atesX + 66, b.atesY - 38, 1, 22, '#3a2616'); R(b.atesX + 64, b.atesY - 40, 5, 1, '#3a2616');   // fener direği
      for (const [x, y] of [[4, b.yolY + 14], [b.kampX1 - 6, b.atesY + 20], [b.kampX1 + 4, b.yolY + 16], [W * 0.62, b.kumY0 - 22]]) this._cam(g, x, y);
      // sinema: ekran çerçevesi + ayaklar
      const ex = this.ekranX, ey = this.ekranY;
      const isik2 = g.createRadialGradient(ex + EW / 2 - 20, ey + EH + 20, 2, ex + EW / 2 - 20, ey + EH + 20, 70);
      isik2.addColorStop(0, 'rgba(54,229,211,.12)'); isik2.addColorStop(1, 'rgba(54,229,211,0)');
      g.fillStyle = isik2; g.fillRect(ex - 70, ey, 160, 120);
      R(ex + 10, ey + EH + 4, 3, 10, '#1b2436'); R(ex + EW - 13, ey + EH + 4, 3, 10, '#1b2436');
      R(ex - 3, ey - 3, EW + 6, EH + 8, '#0a0f1c'); R(ex - 2, ey - 2, EW + 4, EH + 6, '#1d2740');
      R(ex - 2, ey - 2, EW + 4, 1, '#36e5d3'); R(ex - 2, ey + EH + 3, EW + 4, 1, '#36e5d3');
      R(ex - 1, ey - 1, EW + 2, EH + 2, '#0a0f1c');
      // lambalar
      for (const x of [W * 0.33, W * 0.6]) { R(x, b.yolY - 22, 1, 18, '#2b3145'); R(x - 1, b.yolY - 24, 3, 3, '#ffd27a'); const l = g.createRadialGradient(x, b.yolY - 22, 1, x, b.yolY - 22, 20); l.addColorStop(0, 'rgba(255,210,122,.25)'); l.addColorStop(1, 'rgba(255,210,122,0)'); g.fillStyle = l; g.fillRect(x - 20, b.yolY - 42, 40, 40); }
      // kum
      const kum = g.createLinearGradient(0, b.kumY0, 0, b.denizY);
      kum.addColorStop(0, '#4a3d2c'); kum.addColorStop(1, '#6b5a3f');
      g.fillStyle = kum; g.fillRect(0, b.kumY0, W, b.denizY - b.kumY0);
      for (let x = 0; x < W; x++) R(x, b.kumY0 - 1 + Math.round(Math.sin(x / 9) * 1.2), 1, 2, '#3a3022');
      for (let i = 0; i < W * 0.6; i++) R(r() * W, b.kumY0 + r() * (b.denizY - b.kumY0), 1, 1, r() < 0.5 ? '#5a4a36' : '#7a6848');
      for (let i = 0; i < W / 40; i++) R(r() * W, b.kumY0 + 4 + r() * (b.denizY - b.kumY0 - 8), 2, 1, '#f3e7c9');   // deniz kabukları
      // boş havlular (oturan olunca sahne.js üstüne minder çiziyor)
      this.koltuklar.filter(k => k.tur === 'sahil').forEach(k => { R(k.x - 8, k.serit - 1, 16, 4, '#0a0f1c'); R(k.x - 7, k.serit, 14, 2, k.havlu); R(k.x - 7, k.serit, 14, 1, '#ffffff44'); });
      // deniz (dalgalar canlı çiziliyor)
      const den = g.createLinearGradient(0, b.denizY, 0, H);
      den.addColorStop(0, '#0f3a4a'); den.addColorStop(1, '#071a26');
      g.fillStyle = den; g.fillRect(0, b.denizY, W, H - b.denizY);
      this.arka = a;
      this._alanlarCiz(g);
    }

    // iskele ve mağara (v2 denizi yeniden boyadığı için ayrı; v2 tekrar çağırır)
    _alanlarCiz(g) {
      const b = this.bolge, H = this.H;
      const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      if (this.iskele) {
        const k = this.iskele;
        for (let y = k.y0 + 6; y < k.y1; y += 10) { R(k.x + 1, y, 2, k.y1 - y + 3, '#2a1a10'); R(k.x + k.w - 3, y, 2, k.y1 - y + 3, '#2a1a10'); }   // ayaklar
        R(k.x - 1, k.y0 - 1, k.w + 2, k.y1 - k.y0 + 2, '#0a0f1c');
        for (let y = k.y0; y < k.y1; y += 3) { R(k.x, y, k.w, 2, y % 6 ? '#7a5232' : '#8a5e3a'); R(k.x, y + 2, k.w, 1, '#3a2616'); }
        R(k.x - 1, k.y1 - 2, 3, 5, '#5e3c22'); R(k.x + k.w - 2, k.y1 - 2, 3, 5, '#5e3c22');
        R(k.x + k.w - 1, k.y1 - 9, 2, 6, '#ffd27a'); R(k.x + k.w - 2, k.y1 - 10, 4, 1, '#2b3145');   // fener
        const l = g.createRadialGradient(k.x + k.w, k.y1 - 8, 1, k.x + k.w, k.y1 - 8, 18); l.addColorStop(0, 'rgba(255,210,122,.3)'); l.addColorStop(1, 'rgba(255,210,122,0)'); g.fillStyle = l; g.fillRect(k.x + k.w - 18, k.y1 - 26, 36, 36);
      }
      if (this.magara) {
        const m = this.magara;
        for (let x = m.x0; x <= m.x1 + 4; x++) {
          const yuk = m.y0 + Math.round(Math.pow(Math.max(0, (x - m.x0) / (m.x1 + 4 - m.x0)), 2.2) * (m.y1 - m.y0)) + Math.round(Math.sin(x / 3) * 1.5);
          R(x, yuk, 1, m.y1 - yuk + 2, x % 5 ? '#3a3448' : '#2e2a3a');
          R(x, yuk, 1, 1, '#5a5270');
        }
        const ax = Math.round(m.x1 * 0.42), ay = Math.round(m.y0 + (m.y1 - m.y0) * 0.35);
        R(ax - 8, ay, 16, m.y1 - ay, '#0a0a12'); R(ax - 6, ay - 2, 12, 2, '#0a0a12'); R(ax - 9, ay + 2, 1, m.y1 - ay - 2, '#5e3c22'); R(ax + 8, ay + 2, 1, m.y1 - ay - 2, '#5e3c22'); R(ax - 9, ay + 1, 18, 1, '#7a5232');   // ağız + destek
        let t2 = 5; const rr = () => (t2 = (t2 * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 22; i++) { const x = rr() * m.x1, yy = m.y0 + 6 + rr() * (m.y1 - m.y0 - 8); R(x, yy, 2, 1, ['#ffd23f', '#d9dbe6', '#7ff5ff', '#16181f', '#c9a48a'][i % 5]); }   // damarlar
        R(ax + 12, m.y1 - 6, 8, 5, '#0a0f1c'); R(ax + 13, m.y1 - 5, 6, 3, '#6b4a2b'); R(ax + 13, m.y1 - 6, 6, 1, '#16181f'); R(ax + 14, m.y1 - 1, 2, 2, '#16181f'); R(ax + 17, m.y1 - 1, 2, 2, '#16181f');   // vagon
      }
    }


    _yaz(g, s, x, y, renk) {
      g.fillStyle = renk;
      for (let i = 0; i < s.length; i++) { const h = HARF[s[i]]; if (!h) continue; for (let j = 0; j < 15; j++) if (h[j] === '1') g.fillRect(x + i * 4 + (j % 3), y + 1 + Math.floor(j / 3), 1, 1); }
    }
    _cadir(g, x, y, renk = ['#c4561a', '#e8833a']) {
      for (let i = 0; i < 14; i++) { g.fillStyle = renk[i % 2]; g.fillRect(x - i, y + i, i * 2 + 1, 1); }
      g.fillStyle = '#2a1a10'; g.fillRect(x - 2, y + 6, 5, 8);
      g.fillStyle = '#0a0f1c'; g.fillRect(x - 15, y + 14, 31, 1);
    }
    _cam(g, x, y) {
      x = Math.round(x); y = Math.round(y);
      g.fillStyle = '#3a2616'; g.fillRect(x, y - 4, 2, 5);
      for (let i = 0; i < 16; i++) { const w = Math.floor(i * 0.6) + 1; g.fillStyle = i % 4 < 2 ? '#123a2e' : '#0e2e24'; g.fillRect(x + 1 - w, y - 20 + i, w * 2, 1); }
    }

    // ------------------------------------------------ çizim: canlı katmanlar
    // kamp şenliği: ışık zinciri, fener, kıvılcımlar, geçen kedi, uçan martı (hepsi ortak saatle)
    _kampSenligi(now) {
      const c = this.ctx, b = this.bolge, W = this.W, az = this.azHareket, T = this.ortakZaman ? this.ortakZaman() : Date.now();
      const t = az ? 0 : now / 1000;
      // ışık zinciri: soldaki çadırdan fener direğine sarkan
      const x0 = Math.max(14, b.atesX - 44), y0 = b.atesY - 22, x1 = b.atesX + 66, y1 = b.atesY - 39;
      for (let i = 0; i <= 24; i++) { const p = i / 24, x = Math.round(x0 + (x1 - x0) * p), y = Math.round(y0 + (y1 - y0) * p + Math.sin(p * Math.PI) * 9); c.fillStyle = '#1b2436'; c.fillRect(x, y, 1, 1);
        if (i % 3 === 1) { const yan = az ? 1 : 0.55 + 0.45 * Math.sin(t * 2.4 + i); c.globalAlpha = yan; c.fillStyle = ['#ffd23f', '#ff7fb6', '#36e5d3', '#7bf04a'][(i / 3 | 0) % 4]; c.fillRect(x, y + 1, 1, 2); c.globalAlpha = yan * 0.25; c.fillRect(x - 1, y, 3, 4); c.globalAlpha = 1; } }
      // fener
      const fy = b.atesY - 38, tit = az ? 0 : Math.sin(t * 9) * 0.08;
      c.fillStyle = '#0a0f1c'; c.fillRect(x1 + 2, fy, 4, 6); c.fillStyle = '#ffd27a'; c.fillRect(x1 + 3, fy + 1, 2, 4);
      c.globalAlpha = 0.18 + tit; c.fillStyle = '#ffd27a'; c.fillRect(x1 - 3, fy - 4, 14, 14); c.globalAlpha = 1;
      if (az) return;
      // ateşten yükselen kıvılcımlar
      for (let i = 0; i < 10; i++) {
        const per = 1.6 + (i % 4) * 0.35, p = ((t + i * 0.37) % per) / per;
        const x = Math.round(b.atesX + Math.sin(i * 2.3 + p * 5) * (4 + p * 6)), y = Math.round(b.atesY - 14 - p * 42);
        c.globalAlpha = 1 - p; c.fillStyle = p < 0.4 ? '#ffd23f' : '#ff8a2a'; c.fillRect(x, y, 1, 1);
      }
      c.globalAlpha = 1;
      // geçen kedi: 90 sn'de bir yol boyunca (herkeste aynı an)
      const kp = (T % 90000) / 90000;
      if (kp < 0.25) {
        const p = kp / 0.25, x = Math.round(-12 + (W + 24) * p), y = b.yolY + 3, ad = Math.floor(T / 180) % 2;
        c.fillStyle = '#0a0f1c'; c.fillRect(x - 1, y - 6, 10, 5);
        c.fillStyle = '#2a2a3a'; c.fillRect(x, y - 5, 7, 3); c.fillRect(x + 6, y - 7, 3, 3); c.fillRect(x + 6, y - 8, 1, 1); c.fillRect(x + 8, y - 8, 1, 1);
        c.fillRect(x - 2, y - 7 + ad, 1, 3); c.fillRect(x, y - 2, 1, 2 - ad); c.fillRect(x + 5, y - 2, 1, 1 + ad);
        c.fillStyle = '#ffd23f'; c.fillRect(x + 8, y - 6, 1, 1);
      }
      // martı: 40 sn'de bir denizin üstünden
      const mp = ((T + 17000) % 40000) / 40000;
      if (mp < 0.4) {
        const p = mp / 0.4, x = Math.round(W + 10 - (W + 30) * p), y = Math.round(b.denizY - 26 + Math.sin(p * 9) * 5), kanat = Math.floor(T / 220) % 2;
        c.fillStyle = '#f2f5f7'; c.fillRect(x, y, 3, 1);
        if (kanat) { c.fillRect(x - 3, y - 1, 3, 1); c.fillRect(x + 3, y - 1, 3, 1); c.fillRect(x - 4, y - 2, 1, 1); c.fillRect(x + 6, y - 2, 1, 1); }
        else { c.fillRect(x - 3, y + 1, 3, 1); c.fillRect(x + 3, y + 1, 3, 1); }
        c.fillStyle = '#ffc83d'; c.fillRect(x - 1, y, 1, 1);
      }
    }

    _canliZemin(now) {
      this._kampSenligi(now);
      const c = this.ctx, b = this.bolge, W = this.W, H = this.H, az = this.azHareket;
      const t = az ? 0 : now / 1000;
      // dalga çizgileri
      for (let y = b.denizY + 4, i = 0; y < H; y += 5, i++) {
        c.fillStyle = i % 2 ? 'rgba(120,220,230,.18)' : 'rgba(54,229,211,.12)';
        const kay = (t * (8 + i * 2)) % 24;
        for (let x = -24 + kay + (i * 7) % 24; x < W; x += 24) c.fillRect(Math.round(x), y + Math.round(Math.sin(t * 1.3 + x / 30 + i) * 1), 8, 1);
      }
      // köpüklü kıyı çizgisi
      c.fillStyle = 'rgba(220,250,250,.55)';
      for (let x = 0; x < W; x += 2) { const yy = b.denizY + Math.round(Math.sin(t * 0.9 + x / 22) * 1.6 + Math.sin(t * 1.7 + x / 9) * 0.6); c.fillRect(x, yy, 2, 1); }
      // ay yansıması
      const mx = Math.round(W * 0.82) + 3;
      for (let y = b.denizY + 3, i = 0; y < H; y += 3, i++) { const w = 3 + (i % 3), sal = az ? 0 : Math.round(Math.sin(t * 2 + i) * 2); c.fillStyle = 'rgba(243,231,201,.35)'; c.fillRect(mx - w + sal, y, w * 2, 1); }
    }

    _nesneCiz(n, now) {
      const c = this.ctx;
      switch (n.tip) {
        case 'ates': {
          const e = this.M.efekt.ates, f = this.azHareket ? 0 : Math.floor(now / 140) % e.n;
          c.drawImage(this.ef, e.x + f * e.w, e.y, e.w, e.h, n.x - 16, n.y - 28, e.w, e.h);
          break;
        }
        case 'bank': super._nesneCiz(n, now); break;
        case 'kutuk':
          c.fillStyle = '#0a0f1c'; c.fillRect(n.x - 7, n.y - 3, 14, 5);
          c.fillStyle = '#7a4a2a'; c.fillRect(n.x - 6, n.y - 2, 12, 3); c.fillStyle = '#c9925a'; c.fillRect(n.x + 4, n.y - 2, 2, 3);
          break;
        case 'sandalye': {   // arkalıklı kafe sandalyesi (oturanın arkasında)
          const ax = n.yon > 0 ? n.x - 5 : n.x + 4;
          c.fillStyle = '#0a0f1c'; c.fillRect(n.x - 5, n.y - 4, 10, 3); c.fillRect(ax - 1, n.y - 12, 3, 9);
          c.fillStyle = '#9a6a3a'; c.fillRect(n.x - 4, n.y - 3, 8, 1); c.fillRect(ax, n.y - 11, 1, 8);
          c.fillStyle = '#5e3c22'; c.fillRect(n.x - 3, n.y - 2, 1, 2); c.fillRect(n.x + 2, n.y - 2, 1, 2);
          break;
        }
        case 'masa':
          c.fillStyle = '#0a0f1c'; c.fillRect(n.x - 6, n.y - 9, 12, 3); c.fillRect(n.x - 1, n.y - 7, 3, 8);
          c.fillStyle = '#d9dbe6'; c.fillRect(n.x - 5, n.y - 8, 10, 1); c.fillStyle = '#9aa4b8'; c.fillRect(n.x, n.y - 7, 1, 7);
          break;
        case 'semsiye': {
          c.fillStyle = '#d9dbe6'; c.fillRect(n.x, n.y - 24, 1, 24);
          for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#f2f5f7' : n.renk; c.fillRect(n.x - 10 + i, n.y - 26 + i, 21 - i * 2, 1); }
          c.fillStyle = '#0a0f1c'; c.fillRect(n.x - 11, n.y - 20, 23, 1);
          break;
        }
      }
    }

    /** Sahnede şu an gitar çalan var mı (KampSes gitar sesi için) */
    gitarCaliyor() { for (const k of this.kisiler.values()) if (k.durum === 'izle' && this._koltukTur(k) === 'gitar') return true; return false; }

    ganimetDinle(fn) { (this._ganimetDinleyici = this._ganimetDinleyici || []).push(fn); }

    /** Sunucudaki işi: 'balik' | 'maden' | null. Aynı değer gelirse bir şey yapmaz. */
    isAta(kisiId, tur) {
      const k = this.kisiler.get(kisiId); if (!k) return;
      const yeni = tur === 'balik' || tur === 'maden' ? tur : null;
      if ((k.is || null) === yeni) return;
      k.is = yeni; this.izleKontrol = 0;
      k.hizKat = yeni ? 3 : 1;   // işe giden/işten dönen hızlı yürür
      // sayfa açılışında ya da kişi yeni geldiyse doğrudan iş yerinde başlasın
      if (yeni && this.senkron && performance.now() - (k._girisT || 0) < 10000 && !['ban', 'mola'].includes(k.durum)) k._yeni = true;
    }
    /** Sunucudan gelen ganimet: { tur, id, nadir:0|1|2 } */
    ganimet(kisiId, g) {
      const k = this.kisiler.get(kisiId); if (!k || !g || !window.GANIMET) return;
      const e = window.GANIMET.ESYA_ID[g.id] || { id: g.id, ad: g.ad || g.id, tur: g.tur, nadir: g.nadir | 0 };
      const nadir = window.GANIMET.nadirNo(g.nadir ?? e.nadir ?? 0);
      k._ganimet = { esya: { ...e, nadir, nadirlik: window.GANIMET.NADIR[nadir].id }, t0: performance.now() };
      (this._ganimetDinleyici || []).forEach(f => { try { f(k, k._ganimet.esya); } catch (x) {} });
    }

    _idleKoltuk(k) {
      if (k.durum !== 'izle' || k.koltuk == null || !window.GANIMET) return null;
      const s = this.koltuklar[k.koltuk];
      return s && (s.tur === 'balik' || s.tur === 'maden') ? s : null;
    }

    // olta/kazma pozu: ayakta, ortak saate göre
    _animSec(k, now) {
      const s = this._idleKoltuk(k); if (!s) return null;
      const d = window.GANIMET.dongu(s.tur, k.id, this.ortakZaman()), az = this.azHareket;
      if (az) return { anim: 'bekle', f: 0 };
      const yeniGanimet = k._ganimet && now - k._ganimet.t0 < 1400;
      if (yeniGanimet) return { anim: 'sevin', f: 1 + Math.floor((now - k._ganimet.t0) / 220) % 2 };
      if (s.tur === 'balik') {
        if (d.asama === 'at') return d.t < 600 ? { anim: 'sevin', f: 1 } : { anim: 'bekle', f: 0 };
        if (d.asama === 'cek') return { anim: 'sevin', f: 2 };
        return { anim: 'bekle', f: Math.floor(d.t / 450) % 4 };
      }
      if (d.asama === 'kaz') return (d.t % 800) < 380 ? { anim: 'sevin', f: 1 } : { anim: 'bekle', f: 0 };
      return { anim: 'bekle', f: 0 };
    }

    _ikonCiz(c, esya, cx, cy, now, alfa = 1) {
      const G = window.GANIMET, renk = (G.NADIR[esya.nadir] || G.NADIR[0]).renk, ik = G.ikon(esya.id, 1);
      c.globalAlpha = alfa * 0.35; c.fillStyle = renk; c.fillRect(cx - 8, cy - 8, 16, 16);
      c.globalAlpha = alfa; c.fillStyle = '#0a0f1c'; c.fillRect(cx - 7, cy - 7, 14, 14); c.fillStyle = renk; c.fillRect(cx - 7, cy - 7, 14, 1); c.fillRect(cx - 7, cy + 6, 14, 1); c.fillRect(cx - 7, cy - 7, 1, 14); c.fillRect(cx + 6, cy - 7, 1, 14);
      c.drawImage(ik, cx - 6, cy - 6);
      if (esya.nadir >= 1) {   // nadir: dönen pırıltı; çok nadir: daha çok; efsanevi: büyük ışın + çift halka
        const n = [0, 4, 6, 8][esya.nadir], rr = esya.nadir >= 3 ? 13 : 11;
        for (let i = 0; i < n; i++) { const a = now / 300 + i * (6.283 / n); c.fillStyle = i % 2 ? '#ffffff' : renk; c.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), 1, 1); }
        if (esya.nadir >= 3) {
          const s = 3 + Math.round(Math.abs(Math.sin(now / 160)) * 4); c.fillStyle = '#fff6c8';
          c.fillRect(cx - 9 - s, cy, s, 1); c.fillRect(cx + 9, cy, s, 1); c.fillRect(cx, cy - 9 - s, 1, s); c.fillRect(cx, cy + 9, 1, s);
          for (let i = 0; i < 6; i++) { const a = -now / 450 + i * 1.047; c.fillStyle = renk; c.fillRect(Math.round(cx + Math.cos(a) * 17), Math.round(cy + Math.sin(a) * 17), 1, 1); }
        }
      }
      c.globalAlpha = 1;
    }

    _idleCiz(k, s, x, y, now) {
      const c = this.ctx, G = window.GANIMET, T = this.ortakZaman(), d = G.dongu(s.tur, k.id, T), az = this.azHareket;
      const fx = px => (k.yon > 0 ? x + px : x + 31 - px), yon = k.yon > 0 ? 1 : -1;
      const gt = k._ganimet ? now - k._ganimet.t0 : Infinity, esya = gt < 2700 ? k._ganimet.esya : null;   // sunucudan gelen ganimet
      if (gt >= 2700 && k._ganimet) k._ganimet = null;
      if (s.tur === 'balik') {
        const kalk = d.asama === 'cek' || (d.asama === 'at' && d.t < 600) || !!esya;
        const elX = kalk ? fx(23) : fx(22), elY = kalk ? y + 13 : y + 26;
        const ucX = kalk ? fx(27) : fx(31), ucY = kalk ? y + 3 : y + 14;
        // olta
        c.fillStyle = '#7a4a2a'; const adim = 6; for (let i = 0; i <= adim; i++) c.fillRect(Math.round(elX + (ucX - elX) * i / adim), Math.round(elY + (ucY - elY) * i / adim), 1, 1);
        // şamandıra ve misina
        const suY = s.suY, salla = az ? 0 : Math.round(Math.sin(now / 380 + k.faz) * 1);
        let sx = ucX + yon * 10, sy = suY + salla;
        if (d.asama === 'at') { const p = Math.min(1, d.t / 1200); sx = ucX + yon * 10 * p; sy = Math.round(ucY + (suY - ucY) * p - Math.sin(p * Math.PI) * 8); }
        if (d.asama === 'bekle' && d.vurgun - d.t < 1200 && !az) sy += (Math.floor(now / 90) % 2);   // vurgun öncesi titreme
        if (d.asama === 'cek') { const p = (d.t - d.vurgun) / 900; sx = Math.round(sx + (ucX - sx) * p * 0.6); sy = Math.round(sy + (ucY + 6 - sy) * p * 0.6); }
        if (!esya) {
          c.fillStyle = 'rgba(220,240,255,.55)';
          for (let i = 1; i < 8; i++) c.fillRect(Math.round(ucX + (sx - ucX) * i / 8), Math.round(ucY + (sy - ucY) * i / 8 + Math.sin(i / 8 * Math.PI) * 2), 1, 1);
          c.fillStyle = '#0a0f1c'; c.fillRect(sx - 1, sy - 2, 3, 4); c.fillStyle = '#ff4a6a'; c.fillRect(sx, sy - 1, 1, 1); c.fillStyle = '#f2f5f7'; c.fillRect(sx, sy, 1, 1);
          if (d.asama === 'cek' && !az) { c.fillStyle = 'rgba(220,250,255,.7)'; c.fillRect(sx - 3, suY, 2, 1); c.fillRect(sx + 2, suY, 2, 1); }
        }
        if (esya) {
          const t = gt;
          if (t < 650 && !az) {   // balık sudan sıçrar, oltacının başının üstüne doğru
            const p = t / 650, bx = Math.round(ucX + yon * 10 + (fx(16) - ucX - yon * 10) * p), by = Math.round(suY - Math.sin(p * Math.PI) * 20 + (y + 2 - suY) * p);
            c.drawImage(G.ikon(esya.id, 1), bx - 6, by - 6);
            c.fillStyle = 'rgba(220,250,255,.8)'; c.fillRect(ucX + yon * 9, suY - 1, 3, 1); c.fillRect(ucX + yon * 12, suY - 2, 1, 1);
          } else this._ikonCiz(c, esya, fx(16), y - 6 - Math.min(6, (t - 650) / 120), now, Math.min(1, 1.9 - (t - 650) / 1300));
        }
      } else {
        // kazma: kalkıkken baş üstte, inince kayaya
        const kalk = d.asama === 'kaz' && (d.t % 800) < 380 && !az;
        const elX = kalk ? fx(22) : fx(21), elY = kalk ? y + 13 : y + 26;
        const basX = kalk ? fx(18) : fx(28), basY = kalk ? y + 4 : y + 25;
        c.fillStyle = '#7a4a2a'; for (let i = 0; i <= 5; i++) c.fillRect(Math.round(elX + (basX - elX) * i / 5), Math.round(elY + (basY - elY) * i / 5), 1, 1);
        c.fillStyle = '#0a0f1c'; c.fillRect(basX - 3, basY - 2, 7, 4); c.fillStyle = '#9aa4b8'; c.fillRect(basX - 2, basY - 1, 5, 2); c.fillStyle = '#d9dbe6'; c.fillRect(basX - 2, basY - 1, 2, 1);
        if (d.asama === 'kaz' && !kalk && !az && (d.t % 800) < 560) {   // kıvılcım
          const r0 = (d.t % 800 - 380) / 180;
          c.fillStyle = '#ffd23f'; c.fillRect(Math.round(basX + yon * (2 + r0 * 4)), Math.round(basY - r0 * 4), 1, 1); c.fillStyle = '#fff6c8'; c.fillRect(Math.round(basX + yon * (1 + r0 * 2)), Math.round(basY - 2 - r0 * 5), 1, 1);
        }
        if (esya) {
          const t = gt;
          if (t < 500 && !az) {   // kayada parlayan taş
            const r0 = 2 + t / 80; c.globalAlpha = 1 - t / 500; c.fillStyle = (window.GANIMET.NADIR[esya.nadir] || window.GANIMET.NADIR[0]).renk;
            c.fillRect(Math.round(basX - r0), basY, Math.round(r0 * 2), 1); c.fillRect(basX, Math.round(basY - r0), 1, Math.round(r0 * 2)); c.globalAlpha = 1;
            c.drawImage(G.ikon(esya.id, 1), basX - 6, basY - 6);
          } else this._ikonCiz(c, esya, fx(16), y - 6 - Math.min(6, (t - 500) / 120), now, Math.min(1, 1.9 - (t - 500) / 1300));
        }
      }
    }

    // oturanlara eşya: kafede fincan + buhar, gitaristte gitar + notalar, sahilde havlu (sahne.js minder çiziyor)
    _ekCiz(k, x, y, now, anim) {
      const idle = this._idleKoltuk(k);
      if (idle) return this._idleCiz(k, idle, x, y, now);
      if (k._ganimet && window.GANIMET) {   // yerine varmadan gelen ganimet: başının üstünde göster
        const t = now - k._ganimet.t0;
        if (t >= 2700) k._ganimet = null;
        else this._ikonCiz(this.ctx, k._ganimet.esya, x + 16, y - 6 - Math.min(6, t / 120), now, Math.min(1, 1.9 - t / 1300, t / 150));
      }
      if (k.durum !== 'izle' || k.koltuk == null) return;
      const s = this.koltuklar[k.koltuk]; if (!s) return;
      const c = this.ctx, az = this.azHareket, fx = px => (k.yon > 0 ? x + px : x + 31 - px);
      if (s.tur === 'ates') {
        const T = this.ortakZaman ? this.ortakZaman() : Date.now(), h = (k.faz * 7) % 1000;
        // çubuğun ucunda marshmallow (beyaz → altın → kahve) ya da sucuk
        const sucuk = (k.faz | 0) % 3 === 0, faz = ((T / 1000 + h) % 14) / 14;
        const ex = fx(22), ey = y + 26, ux = fx(31), uy = y + 21;
        c.fillStyle = '#7a4a2a'; for (let i = 0; i <= 5; i++) c.fillRect(Math.round(ex + (ux - ex) * i / 5), Math.round(ey + (uy - ey) * i / 5), 1, 1);
        c.fillStyle = '#0a0f1c'; c.fillRect(ux - 1, uy - 2, sucuk ? 5 : 4, 4);
        if (sucuk) { c.fillStyle = faz < 0.5 ? '#c4564a' : '#8a3a2a'; c.fillRect(ux, uy - 1, 3, 2); c.fillStyle = '#f2b2a2'; c.fillRect(ux, uy - 1, 1, 1); }
        else { c.fillStyle = faz < 0.35 ? '#f2f5f7' : faz < 0.75 ? '#ffd27a' : '#a8724a'; c.fillRect(ux, uy - 1, 2, 2); if (faz > 0.75 && !this.azHareket && Math.floor(now / 140) % 3 === 0) { c.fillStyle = '#ff8a2a'; c.fillRect(ux, uy - 3, 1, 1); } }
        // ara ara küçük sohbet baloncuğu: ♪, ♥, …
        const s2 = ((T / 1000 + h * 3) % 17);
        if (s2 < 2.6 && !k.balon) {
          const tur = (Math.floor((T / 1000 + h * 3) / 17) + (k.faz | 0)) % 3, bx = x + 17, by = y - 1;
          c.fillStyle = '#0a0f1c'; c.fillRect(bx - 1, by - 1, 11, 8); c.fillStyle = '#f2fbfa'; c.fillRect(bx, by, 9, 6); c.fillRect(bx + 1, by + 6, 2, 1);
          c.fillStyle = ['#ff4a7d', '#1f9e93', '#5a6690'][tur];
          if (tur === 0) { c.fillRect(bx + 2, by + 1, 2, 2); c.fillRect(bx + 5, by + 1, 2, 2); c.fillRect(bx + 3, by + 3, 3, 1); c.fillRect(bx + 4, by + 4, 1, 1); }   // kalp
          else if (tur === 1) { c.fillRect(bx + 5, by + 1, 1, 4); c.fillRect(bx + 3, by + 4, 2, 1); c.fillRect(bx + 6, by + 1, 1, 1); }   // nota
          else { for (const dx of [2, 4, 6]) c.fillRect(bx + dx, by + 3, 1, 1); }   // …
        }
        return;
      }
      if (s.tur === 'kafe') {
        const faz = (now + k.faz * 7) % 7000, yudum = !az && faz < 1300;
        const cx = yudum ? fx(19) : fx(22), cy = yudum ? y + 18 : y + 26;
        c.fillStyle = '#0a0f1c'; c.fillRect(cx - 1, cy - 1, 5, 5);
        c.fillStyle = ['#f2f5f7', '#ffd27a', '#d8384c'][k.ki % 3]; c.fillRect(cx, cy, 3, 3);
        c.fillStyle = '#5a3a22'; c.fillRect(cx, cy, 3, 1);
        if (!yudum && !az) { const u = Math.floor(now / 250) % 4; c.fillStyle = 'rgba(230,240,255,.55)'; c.fillRect(cx + (u % 2), cy - 2 - u, 1, 1); c.fillRect(cx + 2 - (u % 2), cy - 4 - u, 1, 1); }
      } else if (s.tur === 'gitar') {
        const titre = az ? 0 : Math.floor(now / 160) % 2;
        c.fillStyle = '#0a0f1c'; c.fillRect(fx(k.yon > 0 ? 15 : 22), y + 23, 9, 7);
        c.fillStyle = '#c4561a'; c.fillRect(fx(k.yon > 0 ? 16 : 22), y + 24, 7, 5); c.fillStyle = '#2a1a10'; c.fillRect(fx(k.yon > 0 ? 18 : 20), y + 25 + titre, 2, 2);
        c.fillStyle = '#7a4a2a'; for (let i = 0; i < 7; i++) c.fillRect(fx(22 + i), y + 24 - Math.floor(i / 2), 1, 1);
        if (!az) for (let i = 0; i < 3; i++) {
          const t = ((now / 1600) + i / 3) % 1, nx = fx(18 + Math.round(Math.sin(t * 6 + i) * 4)), ny = Math.round(y + 14 - t * 22);
          c.globalAlpha = 1 - t; c.fillStyle = ['#36e5d3', '#ffd23f', '#ff7fb6'][i];
          c.fillRect(nx, ny, 2, 2); c.fillRect(nx + 1, ny - 3, 1, 3); c.fillRect(nx + 2, ny - 3, 1, 1);
          c.globalAlpha = 1;
        }
      }
    }
  }

  window.KampDunyasi = KampDunyasi;
})();

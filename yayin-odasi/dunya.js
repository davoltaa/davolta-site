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
      const S = o.tema === 'v2' && window.KampDunyasiV2 ? window.KampDunyasiV2 : KampDunyasi;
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
        const x = Math.round(W * (i + 0.5) / ns), y = b.kumY0 + (i % 2 ? 15 : 6);
        ekle('sahil', x, y, i % 3 ? 1 : -1, 0, { minder: true, havlu: ['#ff4a7d', '#36e5d3', '#ffc83d', '#7b5cff'][i % 4] });
        if (i % 2 === 0) this.nesneler.push({ tip: 'semsiye', x: x + 9, y: y + 1, serit: y - 1, renk: ['#d8384c', '#36e5d3', '#ffc83d'][(i / 2) % 3] });
      }
      this.nesneler.sort((a, b2) => a.serit - b2.serit);
      // timeout köşesi: kamp alanının sol kenarı
      const eski = this.molaSlot || [];
      this.molaSlot = [{ x: 12, serit: Y(0.44) }, { x: 26, serit: Y(0.44) }, { x: 12, serit: Y(0.64) }, { x: 26, serit: Y(0.64) }].map((m, i) => ({ ...m, dolu: (eski[i] || {}).dolu || null }));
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
      if (this.ekranDurum.canli && tohum(k.id + ':s:' + dilim) < 0.4) tur = 'izle';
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
      for (const { k, p } of sirali) {
        let hedef = null;
        if (p.tur !== 'yuru') {
          const adaylar = []; this.koltuklar.forEach((s, i) => { if (s.tur === p.tur) adaylar.push(i); });
          const i0 = Math.floor(p.tercih * adaylar.length);
          for (let j = 0; j < adaylar.length; j++) { const idx = adaylar[(i0 + j) % adaylar.length]; if (!dolu.has(idx)) { hedef = idx; break; } }
        }
        const anlik = az || k._yeni;
        if (hedef != null) {
          dolu.add(hedef);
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
      const now = performance.now();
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
    }

    _yaz(g, s, x, y, renk) {
      g.fillStyle = renk;
      for (let i = 0; i < s.length; i++) { const h = HARF[s[i]]; if (!h) continue; for (let j = 0; j < 15; j++) if (h[j] === '1') g.fillRect(x + i * 4 + (j % 3), y + 1 + Math.floor(j / 3), 1, 1); }
    }
    _cadir(g, x, y) {
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#c4561a' : '#e8833a'; g.fillRect(x - i, y + i, i * 2 + 1, 1); }
      g.fillStyle = '#2a1a10'; g.fillRect(x - 2, y + 6, 5, 8);
      g.fillStyle = '#0a0f1c'; g.fillRect(x - 15, y + 14, 31, 1);
    }
    _cam(g, x, y) {
      x = Math.round(x); y = Math.round(y);
      g.fillStyle = '#3a2616'; g.fillRect(x, y - 4, 2, 5);
      for (let i = 0; i < 16; i++) { const w = Math.floor(i * 0.6) + 1; g.fillStyle = i % 4 < 2 ? '#123a2e' : '#0e2e24'; g.fillRect(x + 1 - w, y - 20 + i, w * 2, 1); }
    }

    // ------------------------------------------------ çizim: canlı katmanlar
    _canliZemin(now) {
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

    // oturanlara eşya: kafede fincan + buhar, gitaristte gitar + notalar, sahilde havlu (sahne.js minder çiziyor)
    _ekCiz(k, x, y, now, anim) {
      if (k.durum !== 'izle' || k.koltuk == null) return;
      const s = this.koltuklar[k.koltuk]; if (!s) return;
      const c = this.ctx, az = this.azHareket, fx = px => (k.yon > 0 ? x + px : x + 31 - px);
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

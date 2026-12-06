/* Yayın Odası — piksel sahne motoru v2 (bağımlılıksız, tek canvas).
 *
 * Düzen (soldan sağa): kamp ateşi · serbest gezinme alanı · bank/minderler · yayın ekranı
 *
 * Kullanım:
 *   const s = new YayinSahnesi(canvas, { meta: YO_META, atlas: img, efekt: img });
 *   s.ekle({ id:'123', ad:'kanki', karakter:'tilki' });          // hazır karakter
 *   s.ekle({ id:'124', ad:'zeyno', gorunum:{...} });            // oluşturucudan kişisel karakter
 *   s.mesaj('123', 'selam!');      // balon + zıplama, uyuyorsa uyanır (izliyorsa yerinde hopluyor)
 *   s.takip('yeniKisi', 'robo');   // kenardan koşarak girer, "aramıza katıldı"
 *   s.abone('123');                // konfeti + geçici taç
 *   s.ilkUc(['123','456','789']);  // ayın ilk 3'üne kalıcı küçük taç + parıltı
 *   s.ekran({ canli:true, kare:'https://…/thumbnail.jpeg?height=360' })  // sahnedeki ekran
 *   s.ban('123', { ad:'kanki' })   // Kick ban: gecikmeden sonra "meydan dayağı" (toz bulutu, fırlatılma)
 *   s.banKaldir('123')             // gecikme bitmeden ban kaldırılırsa iptal (yanlış ban)
 *   s.timeout('123', 300)          // Kick timeout: kenarda tek ayak üstünde, yanında "MOLA" levhası + geri sayım
 *   s.timeoutKaldir('123')
 *
 * Seçenek: new YayinSahnesi(canvas, { adlar: true }) → her karakterin üstünde ad etiketi
 *   (balon/etiket varken gizlenir, çakışan etiketler yukarı kayar). ekle({..., ben: true}) → kendi adı altın renkte.
 * s.aktif(id, true|false): kişi şu an sitede mi. Aktif olan adının yanında yeşil nokta taşır, uyumaz,
 *   daha sık dolaşır, ara sıra el sallar; true olduğu an bir kez el sallar + parıltı.
 *
 * Bilgisayar yormasın diye:
 *   - en fazla 30 fps (fpsMax), kare zamanlayıcıyla (her ekran yenilemesinde uyanmaz)
 *   - sekme gizliyse ya da sahne ekranda değilse tamamen durur
 *   - prefers-reduced-motion: gezinme/zıplama/konfeti kapanır, 8 fps'e iner
 *   - arka plan bir kez çizilip önbelleğe alınır
 *   - sahnedeki ekran ikinci bir video AÇMAZ: Kick'in canlı küçük resmini 30 sn'de bir
 *     çekip piksel hale getirir (≈15 KB, Kick resmi ~dakikada bir yeniliyor; video çözme yok,
 *     izleyici sayısına etkisi yok). Aradaki sürede görüntü yavaşça kayar.
 */
(function () {
  const H_MANTIK = 110;       // en az mantıksal yükseklik (fazlası üstte gökyüzü olur)
  const ZEMIN_ALT = 38;       // ayak hizası, alttan bu kadar yukarıda başlar
  const SERIT = 30;           // derinlik bandı (ayaklar ZEMIN..ZEMIN+SERIT)
  const EKRAN_W = 64, EKRAN_H = 36;   // ekran içeriği (16:9)
  const KAYNAK_W = 76, KAYNAK_H = 43;  // küçük resim biraz büyük tutulur, ekran içinde yavaşça kayar (kamera hissi)

  // 3x5 piksel yazı (ekrandaki "CANLI" / "KAPALI" için)
  const HARF = {
    A: '010101111101101', C: '011100100100011', D: '110101101101110', I: '111010010010111', K: '101101110101101',
    L: '100100100100111', N: '101111111111101', O: '010101101101010', P: '110101110100100', T: '111010010010010',
    V: '101101101101010', Y: '101101010010010', ' ': '000000000000000', M: '101111111101101',
    0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
    5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111',
    ':': '000010000010000',
  };

  class YayinSahnesi {
    constructor(canvas, o) {
      this.c = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.M = o.meta; this.atlas = o.atlas; this.ef = o.efekt;
      this.fpsMax = o.fpsMax || 30;
      this.uykuMs = o.uykuMs || 10 * 60 * 1000;
      this.tacMs = o.tacMs || 5 * 60 * 1000;
      this.ekranMs = o.ekranMs || 30000;   // Kick küçük resmi ~dakikada bir yeniliyor (ölçüldü)
      this.dprMax = o.dprMax || 2;
      this.kisiler = new Map();
      this.parcacik = [];
      this.olcum = { n: 0, top: 0, ort: 0, kare: 0, fps: 0, sonSay: performance.now() };
      this.calisiyor = false; this.gorunur = true; this.son = 0;
      this.kimlik = new Map(this.M.karakterler.map((k, i) => [k.id, i]));
      this.izleHedef = 6; this.hedefYenile = 0; this.izleKontrol = 0;
      this.banGecikme = o.banGecikme ?? 8000;   // mod yanlışlıkla banlayıp hemen kaldırırsa iptal edilebilsin
      this.banKiyafet = o.banKiyafet ?? 'mahkum';   // 'mahkum': banlanan çizgili takım + top-zincir giyer · 'kendi': olduğu gibi
      this.isimGoster = o.isimGoster ?? true;
      this.adlar = !!o.adlar;              // her karakterin üstünde sürekli ad etiketi
      this.aktifIsaret = o.aktifIsaret ?? true;   // false: yeşil nokta yok (herkesin aktif olduğu sahnede), "geldi" efekti yine çalışır
      document.fonts?.addEventListener?.('loadingdone', () => this.kisiler.forEach(k => { k._adFont = null; }));   // yazı tipi gelince genişlikleri yeniden ölç   // kullanıcı kararı (2026-12-01): ad herkese görünsün. false: "Biri banlandı!" + gri gölge
      this.banKuyruk = []; this.olay = null; this.yazilar = [];
      this.ekranDurum = { canli: false, kare: null };
      this.ekranC = document.createElement('canvas'); this.ekranC.width = KAYNAK_W; this.ekranC.height = KAYNAK_H;
      this.eskiC = document.createElement('canvas'); this.eskiC.width = KAYNAK_W; this.eskiC.height = KAYNAK_H;
      this.ekranGecis = 0; this.ekranVar = false; this.ekranSonYukle = 0;
      this.mq = matchMedia('(prefers-reduced-motion: reduce)');
      this.azHareketZorla = null;
      this.mq.addEventListener?.('change', () => this._hareketAyarla());
      this._hareketAyarla();
      this._dongu = this._dongu.bind(this);

      this.ro = new ResizeObserver(() => this._boyut());
      this.ro.observe(canvas);
      this.io = new IntersectionObserver(e => { this.gorunur = e[0].isIntersecting; this._durumKontrol(); });
      this.io.observe(canvas);
      document.addEventListener('visibilitychange', () => this._durumKontrol());
      this._boyut();
      this._durumKontrol();
    }

    get azHareket() { return this.azHareketZorla ?? (/[?&]az=1/.test(location.search) && this.mq.matches); }   // işletim sisteminin 'animasyonları kapat' ayarı kampı dondurmasın; yalnız ?az=1 ile
    set azHareketAyar(v) { this.azHareketZorla = v; this._hareketAyarla(); }
    _hareketAyarla() { this.fpsAktif = this.azHareket ? 8 : this.fpsMax; }

    // ------------------------------------------------------------ yaşam döngüsü
    _durumKontrol() {
      const calissin = !document.hidden && this.gorunur;
      if (calissin && !this.calisiyor) { this.calisiyor = true; this.son = performance.now(); this.raf = requestAnimationFrame(this._dongu); }
      if (!calissin && this.calisiyor) { this.calisiyor = false; cancelAnimationFrame(this.raf); clearTimeout(this.zaman); }
    }

    _boyut() {
      const dpr = Math.min(devicePixelRatio || 1, this.dprMax);
      const w = Math.max(1, Math.round(this.c.clientWidth * dpr));
      const h = Math.max(1, Math.round(this.c.clientHeight * dpr));
      if (w === this.c.width && h === this.c.height && this.arka) return;
      this.c.width = w; this.c.height = h;
      this.dpr = dpr;
      // ölçek: yüksekliğe sığsın; genişlik ≥300 mantıksal pikseli tercih et ama dar ekranda 180'in altına inme
      this.s = Math.max(1, Math.min(Math.floor(h / H_MANTIK), Math.max(Math.floor(w / 300), Math.floor(w / 180))));
      this.W = Math.floor(w / this.s);
      this.H = Math.floor(h / this.s);
      this.Z = this.H - ZEMIN_ALT;     // ayak hizası
      this.oy = 0;
      this.genis = this.W >= 280;   // dar ekranda (telefon) izleme alanı yok, sadece ateş

      this.atesX = this.genis ? Math.max(76, Math.min(150, Math.round(this.W * 0.19))) : Math.floor(this.W / 2);
      this.koltuklar = [];
      for (let i = 0; i < 6; i++) {
        const sag = i % 2, sira = Math.floor(i / 2);
        const x = this.atesX + (sag ? 1 : -1) * (22 + sira * 13);
        if (x < 30) continue;
        this.koltuklar.push({ tur: 'ates', x, serit: [10, 4, 18, 24][sira], yuk: 0, dolu: null, yon: sag ? -1 : 1 });
      }
      // mola köşesi (timeout): sol kenar, levhalı
      const eskiMola = this.molaSlot || [];
      this.molaSlot = [{ x: 13, serit: 3 }, { x: 27, serit: 3 }, { x: 13, serit: 16 }, { x: 27, serit: 16 }].map((m, i) => ({ ...m, dolu: (eskiMola[i] || {}).dolu || null }));
      this.nesneler = [];
      if (this.genis) {
        this.ekranX = this.W - EKRAN_W - 14; this.ekranY = this.Z - 62;
        // üç sıra: arkada iki bank, önde minderler. Hepsi ekrana (sağa) bakıyor.
        const siralar = [{ serit: 4, tur: 'bank', yuk: 4 }, { serit: 14, tur: 'bank', yuk: 4 }, { serit: 25, tur: 'minder', yuk: 0 }];
        siralar.forEach((r, ri) => {
          const xs = [];
          for (let j = 0; j < 4; j++) {
            const x = this.ekranX - 6 - j * 14 - ri * 5;
            xs.push(x);
            this.koltuklar.push({ tur: 'izle', x, serit: r.serit, yuk: r.yuk, dolu: null, yon: 1, minder: r.tur === 'minder' });
          }
          if (r.tur === 'bank') this.nesneler.push({ serit: r.serit - 0.5, tip: 'bank', x0: Math.min(...xs) - 8, x1: Math.max(...xs) + 6, y: this.Z + r.serit });
        });
      }
      this.nesneler.push({ serit: 12, tip: 'ates' });
      this.nesneler.sort((a, b) => a.serit - b.serit);
      this.kisiler.forEach(k => { k.x = Math.min(k.x, this.W - 8); if (k.koltuk != null) { k.koltuk = null; k.durum = 'bekle'; } });
      this.olayCx = this.genis ? Math.round((this.atesX + 40 + this.ekranX - 70) / 2) : Math.round(this.W / 2);
      this._arkaPlan();
    }

    _arkaPlan() {
      // mantıksal çözünürlükte bir kez çiz, sonra her karede tek drawImage
      const a = document.createElement('canvas'); a.width = this.W; a.height = this.H;
      const g = a.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, this.H);
      gr.addColorStop(0, '#070b12'); gr.addColorStop(1, '#0d1522');
      g.fillStyle = gr; g.fillRect(0, 0, this.W, this.H);
      let tohum = 7; const r = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < this.W / 6; i++) { g.fillStyle = r() < .15 ? '#36e5d3' : '#2a3a52'; g.fillRect(Math.floor(r() * this.W), Math.floor(r() * (this.Z - 22)), 1, 1); }
      g.fillStyle = '#0f1a2a';
      for (let x = 0; x < this.W; x++) { const y = this.Z - 18 + Math.round(Math.sin(x / 23) * 3 + Math.sin(x / 9) * 1.5); g.fillRect(x, y, 1, this.H - y); }
      g.fillStyle = '#121e30'; g.fillRect(0, this.Z - 6, this.W, this.H);
      g.fillStyle = '#16263a'; g.fillRect(0, this.Z - 6, this.W, 1);
      for (let i = 0; i < this.W / 3; i++) { g.fillStyle = r() < .1 ? '#1f9e93' : '#1a2b40'; g.fillRect(Math.floor(r() * this.W), this.Z - 4 + Math.floor(r() * 36), 2, 1); }
      const isik = (x, y, rad, renk) => { const i = g.createRadialGradient(x, y, 2, x, y, rad); i.addColorStop(0, renk); i.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = i; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
      isik(this.atesX, this.Z + 14, 70, 'rgba(255,140,60,.22)');
      if (this.genis) {
        const ex = this.ekranX, ey = this.ekranY;
        isik(ex + EKRAN_W / 2 - 20, this.Z + 12, 80, 'rgba(54,229,211,.10)');
        // ayaklar
        g.fillStyle = '#1b2436'; g.fillRect(ex + 10, ey + EKRAN_H + 4, 3, this.Z - ey - EKRAN_H - 2); g.fillRect(ex + EKRAN_W - 13, ey + EKRAN_H + 4, 3, this.Z - ey - EKRAN_H - 2);
        g.fillStyle = '#121a28'; g.fillRect(ex + 6, this.Z + 1, 11, 2); g.fillRect(ex + EKRAN_W - 17, this.Z + 1, 11, 2);
        // çerçeve
        g.fillStyle = '#0a0f1c'; g.fillRect(ex - 3, ey - 3, EKRAN_W + 6, EKRAN_H + 8);
        g.fillStyle = '#1d2740'; g.fillRect(ex - 2, ey - 2, EKRAN_W + 4, EKRAN_H + 6);
        g.fillStyle = '#36e5d3'; g.fillRect(ex - 2, ey - 2, EKRAN_W + 4, 1); g.fillRect(ex - 2, ey + EKRAN_H + 3, EKRAN_W + 4, 1);
        g.fillStyle = '#1f9e93'; g.fillRect(ex - 2, ey - 1, 1, EKRAN_H + 4); g.fillRect(ex + EKRAN_W + 1, ey - 1, 1, EKRAN_H + 4);
        g.fillStyle = '#0a0f1c'; g.fillRect(ex - 1, ey - 1, EKRAN_W + 2, EKRAN_H + 2);
      }
      this.arka = a;
    }

    _dongu(now) {
      if (!this.calisiyor) return;
      // Her ekran yenilemesinde (60-144 Hz) uyanmamak için bir sonraki kareyi
      // zamanlayıcıyla bekle, sonra tek bir rAF iste.
      const aralik = 1000 / this.fpsAktif;
      const sonraki = (hedef) => { this.zaman = setTimeout(() => { this.raf = requestAnimationFrame(this._dongu); }, Math.max(0, hedef - performance.now() - 3)); };
      if (now - this.son < aralik - 4) { sonraki(this.son + aralik); return; }
      // tarayıcı kareleri seyreltirse (arka plan, yavaş makine) zaman kaybolmasın: 1 sn'ye kadar 100 ms'lik adımlarla yetiş
      let dt = Math.min(1000, now - this.son);
      this.son = (now - this.son < aralik * 2) ? this.son + aralik : now;
      sonraki(this.son + aralik);
      const t0 = performance.now();
      while (dt > 100) { this._guncelle(100, now - dt + 100); dt -= 100; }
      this._guncelle(dt, now);
      this._ciz(now);
      const ms = performance.now() - t0;
      const o = this.olcum; o.n++; o.top += ms; o.kare++;
      if (now - o.sonSay >= 1000) { o.ort = o.top / o.n; o.fps = o.kare * 1000 / (now - o.sonSay); o.n = 0; o.top = 0; o.kare = 0; o.sonSay = now; }
    }

    // ------------------------------------------------------------ API
    ekle({ id, ad, karakter, gorunum, kenardan = false, ben = false }) {
      if (this.kisiler.has(id)) return this.kisiler.get(id);
      const ki = this.kimlik.get(karakter) ?? (Math.abs(hash(id)) % this.M.karakterler.length);
      // gorunum: oluşturucudan gelen kişisel karakter JSON'u (karakter.js gerekli)
      const sheet = gorunum && window.YOKarakter ? window.YOKarakter.sheet(gorunum) : null;
      const now = performance.now();
      const k = {
        id, ad, ki, sheet, gorunum: gorunum || null, serit: Math.floor(Math.random() * SERIT), yon: 1, durum: 'bekle', hedef: 0,
        x: kenardan ? -20 : 10 + Math.random() * (this.W - 20), bekleBit: now + Math.random() * 3000,
        sonMesaj: now, balon: null, tacBit: 0, kalici: false, etiket: null, koltuk: null, anBas: now,
        faz: Math.random() * 1000, sonIzle: 0, hop: 0, ben: !!ben,
      };
      if (kenardan) { k.durum = 'giris'; k.hedef = 30 + Math.random() * (this.W * 0.4); k.yon = 1; }
      this.kisiler.set(id, k);
      return k;
    }
    cikar(id) { const k = this.kisiler.get(id); if (k) { this._koltukBirak(k); this._molaBirak(k); this.kisiler.delete(id); } }

    mesaj(id, yazi) {
      const k = this.kisiler.get(id); if (!k) return;
      if (['olay', 'ucus', 'cikis', 'mola', 'mola_git'].includes(k.durum)) return;
      const now = performance.now();
      k.sonMesaj = now;
      k.balon = { yazi: kirp(String(yazi), 60), bit: now + 4500 };
      if (k.durum === 'izle') { k.hop = now; return; }          // izleyen yerinde hoplar, kalkmaz
      if (['otur', 'uyu', 'koltuga_git'].includes(k.durum)) this._koltukBirak(k);
      if (!this.azHareket) { k.durum = 'sevin'; k.anBas = now; }
      else k.durum = 'bekle';
    }

    takip(ad, karakter) {
      const id = 'takip:' + ad;
      const k = this.ekle({ id, ad, karakter, kenardan: !this.azHareket });
      k.etiket = { yazi: ad + ' aramıza katıldı!', bit: performance.now() + 6000 };
      k.misafir = true;  // siteden giriş yapıp karakter seçene kadar misafir
      return k;
    }

    abone(id) {
      const k = this.kisiler.get(id); if (!k) return;
      const now = performance.now();
      k.tacBit = now + this.tacMs;
      if (!this.azHareket) {
        if (k.durum !== 'izle') { this._koltukBirak(k); k.durum = 'sevin'; k.anBas = now; } else k.hop = now;
        for (let i = 0; i < 60; i++) this.parcacik.push({
          x: k.x, y: this.Z + k.serit - 30, zemin: this.Z + k.serit + 3, vx: (Math.random() - .5) * 90, vy: -60 - Math.random() * 70,
          r: i % this.M.konfeti_renk.length, bit: now + 1800 + Math.random() * 900, f: Math.random() * 200,
        });
        if (this.parcacik.length > 400) this.parcacik.splice(0, this.parcacik.length - 400);
      }
    }

    ilkUc(idler) { this.kisiler.forEach(k => { k.kalici = idler.includes(k.id); }); }

    /** Sitede şu an aktif mi (oda.js /aktifler'den çağırır). */
    aktif(id, acik) {
      const k = this.kisiler.get(id); if (!k) return;
      const once = !!k.aktif; k.aktif = !!acik;
      if (k.aktif && !once) {
        const now = performance.now();
        k.sonMesaj = Math.max(k.sonMesaj, now);
        if (k.durum === 'otur' || k.durum === 'uyu') { this._koltukBirak(k); k.durum = 'bekle'; k.bekleBit = now + 200; }   // uyuyorsa uyanır
        k.elSalla = now; k.parilti = now; k.sonSalla = now;
      }
    }

    /** Kick UserBannedEvent (kalıcı ban). banGecikme kadar bekler; bu sürede banKaldir gelirse olmaz. */
    ban(id, { ad } = {}) {
      if (this.banKuyruk.some(b => b.id === id)) return;
      this.banKuyruk.push({ id, ad, zaman: performance.now() + this.banGecikme });
    }
    /** Kick UserUnbannedEvent. Gecikme içindeyse banı iptal eder, true döner. */
    banKaldir(id) {
      const i = this.banKuyruk.findIndex(b => b.id === id);
      if (i < 0) return false;
      this.banKuyruk.splice(i, 1); return true;
    }
    /** Kick timeout (geçici susturma): karakter köşedeki MOLA levhasının altına oturur, süre bitince kalkar. */
    timeout(id, saniye) {
      const k = this.kisiler.get(id); if (!k || ['olay', 'ucus', 'cikis'].includes(k.durum)) return;
      const now = performance.now();
      this._koltukBirak(k); this._molaBirak(k);
      let i = this.molaSlot.findIndex(m => !m.dolu); if (i < 0) i = 0;
      this.molaSlot[i].dolu = k.id; k.molaSlot = i; k.molaBit = now + saniye * 1000; k.balon = null; k.hop = 0;
      if (this.azHareket) { k.x = this.molaSlot[i].x; k.serit = this.molaSlot[i].serit; k.durum = 'mola'; k.yon = -1; }
      else { k.durum = 'mola_git'; k.hedef = this.molaSlot[i].x; }
    }
    timeoutKaldir(id) { const k = this.kisiler.get(id); if (k && (k.durum === 'mola' || k.durum === 'mola_git')) k.molaBit = 0; }

    _molaBirak(k) { if (k.molaSlot != null) { const m = this.molaSlot[k.molaSlot]; if (m && m.dolu === k.id) m.dolu = null; k.molaSlot = null; } }

    _banBasla({ id, ad }, now) {
      let k = this.kisiler.get(id);
      const YK = window.YOKarakter;
      // sahnede yoksa (siteye hiç girmemiş) Kick adından sabit bir karakterle kenardan getir
      if (!k) k = this.ekle({ id, ad: ad || String(id), gorunum: YK ? YK.kullanicidan(ad || String(id)) : null, kenardan: !this.azHareket });
      if (['ucus', 'cikis'].includes(k.durum)) return;
      if (YK && this.banKiyafet === 'mahkum') {
        // kendi karakteri varsa onun üstüne, hazır karakterse şablon karşılığına, yoksa addan üretilene mahkum takımı
        const hazirAd = this.M.karakterler[k.ki] && this.M.karakterler[k.ki].ad;
        const g = k.gorunum || (YK.SABLON[hazirAd] ? { ...YK.VARSAYILAN, ...YK.SABLON[hazirAd] } : YK.kullanicidan(k.ad));
        k.sheet = YK.mahkumSheet(g);
      }
      this._koltukBirak(k); this._molaBirak(k);
      k.balon = null; k.hop = 0; k.etiket = { yazi: this.isimGoster ? `${k.ad} banlandı!` : 'Biri banlandı!', bit: now + 60000, renk: '#ff6a8a' };   // olay boyunca kalır
      k.anonim = !this.isimGoster;
      if (this.azHareket) { k.durum = 'cikis'; k.cikisBit = now + 2500; return; }   // az hareket: kavga yok, sessizce çıkar
      const cx = this.olayCx, serit = this.olaySerit ?? 15;
      k.durum = 'olay'; k.rol = 'sanik'; k.hx = cx; k.hs = serit;
      const adaylar = [...this.kisiler.values()]
        .filter(o => o !== k && !['olay', 'ucus', 'cikis', 'mola', 'mola_git', 'giris'].includes(o.durum))
        .sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx));
      const ekip = adaylar.slice(0, Math.min(adaylar.length, 3 + Math.floor(Math.random() * 4)));
      ekip.forEach((o, i) => {
        this._koltukBirak(o); o.balon = null; o.hop = 0;
        o.durum = 'olay'; o.rol = 'saldiran';
        o.hx = cx + (i % 2 ? 1 : -1) * (10 + Math.floor(i / 2) * 7); o.hs = serit + [-7, 7, 0, -4, 4, -9][i % 6];
      });
      this.olay = { id: k.id, faz: 'toplan', t0: now, cx, serit, ekip: ekip.map(o => o.id), sonYazi: 0 };
    }

    _olayGuncelle(sn, now) {
      const o = this.olay, k = this.kisiler.get(o.id);
      if (!k) { this.olay = null; return; }
      const uyeler = [k, ...o.ekip.map(id => this.kisiler.get(id)).filter(Boolean)];
      if (o.faz === 'toplan') {
        let hepsi = true;
        for (const u of uyeler) {
          const hiz = u === k ? (Math.abs(u.hx - u.x) > 30 ? 60 : 34) : 62, f = u.hx - u.x;
          if (Math.abs(f) > 0.8) { u.x += Math.sign(f) * Math.min(Math.abs(f), hiz * sn); hepsi = false; u.kos = true; } else u.kos = false;
          u.serit += Math.sign(u.hs - u.serit) * Math.min(Math.abs(u.hs - u.serit), sn * 24);
          u.yon = u === k ? (Math.floor(now / 260) % 2 ? 1 : -1) : (o.cx >= u.x ? 1 : -1);
        }
        const sanikGeldi = Math.abs(k.hx - k.x) < 4;
        if ((hepsi && now - o.t0 > 1000) || (sanikGeldi && now - o.t0 > 4500) || now - o.t0 > 9000) { o.faz = 'kavga'; o.t1 = now; uyeler.forEach(u => { u.gizli = true; }); }
      } else if (o.faz === 'kavga') {
        if (now - o.sonYazi > 380) {
          o.sonYazi = now;
          const kel = ['POW!', 'ŞAK!', 'BAM!', 'PAT!', 'ÇAT!', 'BONK!'];
          this.yazilar.push({ yazi: kel[Math.floor(Math.random() * kel.length)], x: o.cx + (Math.random() - .5) * 40, y: this.Z + o.serit - 22 - Math.random() * 16, t0: now, aci: (Math.random() - .5) * 0.5 });
        }
        if (now - o.t1 > 3600) {
          uyeler.forEach(u => { u.gizli = false; u.kos = false; });
          o.ekip.forEach(id => { const u = this.kisiler.get(id); if (u) { u.rol = null; u.durum = 'sevin'; u.anBas = now + Math.random() * 300; } });
          k.rol = null; k.durum = 'ucus';
          const yon = Math.random() < 0.5 ? -1 : 1;
          k.vx = yon * (120 + Math.random() * 40); k.vy = -175; k.ucusY = 0; k.dondur = 0;
          k.etiket = { yazi: this.isimGoster ? `${k.ad} uçtu! ★` : 'Uçtu! ★', bit: Infinity, renk: '#ff6a8a' };   // sahneden çıkana kadar
          this.olay = null;
        }
      }
    }

    /** Sahnedeki ekran. kare: Kick'in canlı küçük resim adresi (her 15 sn yenilenir). */
    ekran({ canli, kare }) {
      const degisti = kare !== this.ekranDurum.kare;
      this.ekranDurum = { canli: !!canli, kare: kare || null };
      if (degisti) this.ekranSonYukle = 0;
      this.hedefYenile = 0;
    }

    // ------------------------------------------------------------ mantık
    _koltukBirak(k) { if (k.koltuk != null) { this.koltuklar[k.koltuk].dolu = null; k.koltuk = null; } }

    _koltukAl(k, tur, now, sonraDurum) {
      const bos = this.koltuklar.map((s, i) => [s, i]).filter(([s]) => !s.dolu && s.tur === tur)
        .sort((a, b) => tur === 'izle' ? b[0].x - a[0].x + (Math.random() - .5) * 20 : Math.abs(a[0].x - k.x) - Math.abs(b[0].x - k.x))[0];
      if (!bos) return false;
      this._koltukBirak(k);
      bos[0].dolu = k.id; k.koltuk = bos[1]; k.hedef = bos[0].x; k.durum = 'koltuga_git'; k.sonra = sonraDurum;
      return true;
    }

    _ekranGuncelle(now) {
      const d = this.ekranDurum;
      if (!this.genis || !d.canli || !d.kare) return;
      const aralik = this.azHareket ? Math.max(60000, this.ekranMs) : this.ekranMs;
      if ((this.ekranSonYukle && now - this.ekranSonYukle < aralik) || this.ekranYukleniyor) return;
      this.ekranSonYukle = now; this.ekranYukleniyor = true;
      const im = new Image();   // crossOrigin YOK: sadece çiziyoruz, piksel okumuyoruz (CORS gerekmez)
      im.decoding = 'async';
      im.onload = () => {
        this.ekranYukleniyor = false;
        const e = this.eskiC.getContext('2d'); e.clearRect(0, 0, KAYNAK_W, KAYNAK_H); e.drawImage(this.ekranC, 0, 0);
        const x = this.ekranC.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'medium';
        x.drawImage(im, 0, 0, KAYNAK_W, KAYNAK_H);   // küçültünce piksel görünüm kendiliğinden geliyor
        this.ekranGecis = this.ekranVar ? performance.now() : 0; this.ekranVar = true; this.ekranHata = false;
      };
      im.onerror = () => { this.ekranYukleniyor = false; this.ekranHata = true; };
      // Not: Kick bu adrese ek parametre eklenince 400 veriyor; önbellek süresi zaten 10 sn (max-age=10).
      im.src = d.kare;
    }

    _guncelle(dt, now) {
      const sn = dt / 1000;
      const az = this.azHareket;
      this._ekranGuncelle(now);
      if (!this.olay && this.banKuyruk.length && this.banKuyruk[0].zaman <= now) this._banBasla(this.banKuyruk.shift(), now);
      if (this.olay) this._olayGuncelle(sn, now);
      if (this.yazilar.length) this.yazilar = this.yazilar.filter(y => now - y.t0 < 650);
      const silinecek = [];

      // etkinlik yöneticisi (saniyede bir). KampDunyasi bunu kendi etkinlikleriyle değiştirir.
      if (now > this.izleKontrol) { this.izleKontrol = now + 1000; this._etkinlikYonet(now, az); }
      const silinecek2 = silinecek;
      this._kisileriGuncelle(sn, now, az, silinecek2);
    }

    // izleme alanı yöneticisi: 5-10 kişiyi ekran başına çağır
    _etkinlikYonet(now, az) {
      if (this.genis) {
        if (now > this.hedefYenile) {
          this.izleHedef = this.ekranDurum.canli ? 5 + Math.floor(Math.random() * 6) : Math.floor(Math.random() * 3);
          this.hedefYenile = now + 40000 + Math.random() * 30000;
        }
        let izleyen = 0; this.kisiler.forEach(k => { if (k.durum === 'izle' || (k.durum === 'koltuga_git' && k.sonra === 'izle')) izleyen++; });
        if (izleyen < this.izleHedef) {
          const aday = [...this.kisiler.values()].filter(k => (k.durum === 'bekle' || k.durum === 'gez') && now - k.sonIzle > 25000);
          const k = aday[Math.floor(Math.random() * aday.length)];
          if (k) { if (az) { if (this._koltukAl(k, 'izle', now, 'izle')) { const s = this.koltuklar[k.koltuk]; k.x = s.x; k.serit = s.serit; k.durum = 'izle'; k.izleBit = now + 30000 + Math.random() * 60000; } } else this._koltukAl(k, 'izle', now, 'izle'); }
        }
      }
    }

    // gezinme hedefi (KampDunyasi üzerine yazar: x ve hedefSerit)
    _gezHedef(k) {
      const sinir = this.genis ? this.ekranX - 70 : this.W - 8;
      k.hedef = Math.max(8, Math.min(sinir, k.x + (Math.random() - .5) * 140));
      if (Math.abs(k.hedef - this.atesX) < 14) k.hedef += k.hedef < this.atesX ? -16 : 16;
      k.hedefSerit = null;
    }

    _kisileriGuncelle(sn, now, az, silinecek) {
      this.kisiler.forEach(k => {
        if (k.balon && now > k.balon.bit) k.balon = null;
        if (k.etiket && now > k.etiket.bit) k.etiket = null;
        if (k.durum === 'olay') return;
        if (k.durum === 'ucus') {
          k.vy += 100 * sn; k.x += k.vx * sn; k.ucusY += k.vy * sn; k.dondur += sn * 9 * Math.sign(k.vx);
          if (k.x < -40 || k.x > this.W + 40 || k.ucusY < -(this.Z + k.serit + 40)) silinecek.push(k.id);
          return;
        }
        if (k.durum === 'cikis') { if (now > k.cikisBit) silinecek.push(k.id); return; }
        if (k.aktif && k.durum === 'bekle' && !az && now - (k.sonSalla || 0) > 22000 + (k.faz % 1) * 18000) { k.elSalla = now; k.sonSalla = now; k.bekleBit = Math.max(k.bekleBit, now + 1700); }
        const sessiz = !k.aktif && now - k.sonMesaj > this.uykuMs && k.durum !== 'mola' && k.durum !== 'mola_git';
        const ateste = (k.durum === 'koltuga_git' && k.sonra === 'otur') || k.durum === 'otur' || k.durum === 'uyu';
        if (sessiz && !ateste && k.durum !== 'giris') {
          if (az) { this._koltukBirak(k); k.durum = 'uyu'; }
          else if (!this._koltukAl(k, 'ates', now, 'otur')) { this._koltukBirak(k); k.durum = 'otur'; k.anBas = now; }
        }
        switch (k.durum) {
          case 'mola_git': {
            const m = this.molaSlot[k.molaSlot], fark = k.hedef - k.x;
            k.yon = fark >= 0 ? 1 : -1;
            k.serit += Math.sign(m.serit - k.serit) * Math.min(Math.abs(m.serit - k.serit), sn * 22);
            if (Math.abs(fark) <= 22 * sn) { k.x = k.hedef; k.serit = m.serit; k.durum = 'mola'; k.yon = -1; }
            else k.x += k.yon * 22 * sn;
            if (now > k.molaBit) { this._molaBirak(k); k.durum = 'bekle'; }
            break;
          }
          case 'mola':
            if (now > k.molaBit) { this._molaBirak(k); k.durum = 'sevin'; k.anBas = now; k.sonMesaj = now; }
            break;
          case 'gez': case 'giris': case 'koltuga_git': {
            const hiz = (k.durum === 'giris' ? 55 : 16) * (this.hizCarpan || 1) * (k.hizKat || 1);
            const hs = k.durum === 'koltuga_git' ? this.koltuklar[k.koltuk].serit : (k.hedefSerit ?? k.serit);
            const fx = k.hedef - k.x, fy = hs - k.serit, mesafe = Math.hypot(fx, fy);
            if (Math.abs(fx) > 0.5) k.yon = fx >= 0 ? 1 : -1;
            if (mesafe <= hiz * sn) {
              k.x = k.hedef; k.serit = hs; k.hedefSerit = null;
              if (k.durum === 'koltuga_git') {
                const s = this.koltuklar[k.koltuk]; k.serit = s.serit; k.yon = s.yon;
                k.durum = k.sonra; k.anBas = now;
                if (k.sonra === 'izle') k.izleBit = now + 30000 + Math.random() * 60000;
              } else { k.durum = 'bekle'; k.bekleBit = now + (k.aktif ? 500 + Math.random() * 2000 : 1500 + Math.random() * 5000); }
            } else { k.x += fx / mesafe * hiz * sn; k.serit += fy / mesafe * hiz * sn; }
            break;
          }
          case 'bekle':
            if (!az && now > k.bekleBit) { k.durum = 'gez'; this._gezHedef(k); }
            break;
          case 'sevin':
            if (now - k.anBas > this.M.anim.sevin.ms * this.M.anim.sevin.n * 2) { k.durum = 'bekle'; k.bekleBit = now + 1000 + Math.random() * 3000; }
            break;
          case 'otur':
            if (now - k.anBas > 4000) k.durum = 'uyu';
            break;
          case 'izle':
            if (now > k.izleBit) { this._koltukBirak(k); k.durum = 'bekle'; k.bekleBit = now + 500; k.sonIzle = now; }
            break;
        }
      });
      silinecek.forEach(id => this.cikar(id));
      if (this.parcacik.length) {
        this.parcacik = this.parcacik.filter(p => now < p.bit);
        for (const p of this.parcacik) { const zm = p.zemin ?? (this.Z + SERIT + 4); p.vy += 140 * sn; p.vx *= 0.985; p.x += p.vx * sn; p.y += p.vy * sn; if (p.y > zm) { p.y = zm; p.vy = 0; p.vx = 0; } }
      }
    }

    // ------------------------------------------------------------ çizim
    _ekranCiz(now) {
      const c = this.ctx, ex = this.ekranX, ey = this.ekranY, d = this.ekranDurum, az = this.azHareket;
      if (d.canli && this.ekranVar) {
        // yavaş kamera kayması (20 sn'lik elips), az harekette ortada sabit
        const a = az ? 0 : now / 20000 * Math.PI * 2;
        const ox = Math.round((KAYNAK_W - EKRAN_W) / 2 * (1 + Math.cos(a)));
        const oyy = Math.round((KAYNAK_H - EKRAN_H) / 2 * (1 + Math.sin(a)));
        c.drawImage(this.ekranC, ox, oyy, EKRAN_W, EKRAN_H, ex, ey, EKRAN_W, EKRAN_H);
        if (this.ekranGecis) {   // yeni kareye 1 sn'de yumuşak geçiş
          const t = (now - this.ekranGecis) / 1000;
          if (t < 1) { c.globalAlpha = 1 - t; c.drawImage(this.eskiC, ox, oyy, EKRAN_W, EKRAN_H, ex, ey, EKRAN_W, EKRAN_H); c.globalAlpha = 1; } else this.ekranGecis = 0;
        }
        if (!az) { c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(ex, ey + Math.floor(now / 60) % EKRAN_H, EKRAN_W, 1); }
        c.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 1; y < EKRAN_H; y += 2) c.fillRect(ex, ey + y, EKRAN_W, 1);
        if (az || Math.floor(now / 700) % 2) { c.fillStyle = '#ff3b5c'; c.fillRect(ex + 2, ey + 2, 2, 2); }
        this._yazi('CANLI', ex + 6, ey + 1, '#ffffff', 'rgba(0,0,0,.55)');
      } else if (d.canli) {    // küçük resim gelmedi: renk çubukları
        const renk = ['#36e5d3', '#ffd23f', '#ff4a6a', '#7b5cff', '#7bf04a', '#3a6ff0', '#f2fbfa'];
        const kay = az ? 0 : Math.floor(now / 120) % renk.length;
        for (let i = 0; i < 7; i++) { c.fillStyle = renk[(i + kay) % 7]; c.fillRect(ex + Math.floor(i * EKRAN_W / 7), ey, Math.ceil(EKRAN_W / 7), EKRAN_H); }
        this._yazi('CANLI', ex + 6, ey + 1, '#ffffff', 'rgba(0,0,0,.55)');
      } else {
        c.fillStyle = '#0b1220'; c.fillRect(ex, ey, EKRAN_W, EKRAN_H);
        if (!az) { let t = Math.floor(now / 90); for (let i = 0; i < 40; i++) { t = (t * 1103515245 + 12345) & 0x7fffffff; c.fillStyle = (t & 3) ? '#16223a' : '#1f9e93'; c.fillRect(ex + (t % EKRAN_W), ey + ((t >> 8) % EKRAN_H), 1, 1); } }
        this._yazi('DAVOLTA', ex + 18, ey + 11, '#36e5d3');
        this._yazi('KAPALI', ex + 20, ey + 19, '#7d8ea3');
      }
    }

    _yazi(s, x, y, renk, zemin) {
      const c = this.ctx;
      if (zemin) { c.fillStyle = zemin; c.fillRect(x - 1, y, s.length * 4 + 1, 7); }
      c.fillStyle = renk;
      for (let i = 0; i < s.length; i++) {
        const h = HARF[s[i]]; if (!h) continue;
        for (let j = 0; j < 15; j++) if (h[j] === '1') c.fillRect(x + i * 4 + (j % 3), y + 1 + Math.floor(j / 3), 1, 1);
      }
    }

    _nesneCiz(n, now) {
      const c = this.ctx;
      if (n.tip === 'ates') {
        const e = this.M.efekt.ates, f = this.azHareket ? 0 : Math.floor(now / 140) % e.n;
        c.drawImage(this.ef, e.x + f * e.w, e.y, e.w, e.h, this.atesX - 16, this.Z + 12 - 30, e.w, e.h);
      } else if (n.tip === 'bank') {
        const y = Math.round(n.y) - 5;
        c.fillStyle = '#0a0f1c'; c.fillRect(n.x0 - 1, y - 1, n.x1 - n.x0 + 2, 4);
        c.fillStyle = '#8a5a34'; c.fillRect(n.x0, y, n.x1 - n.x0, 1);
        c.fillStyle = '#5e3c22'; c.fillRect(n.x0, y + 1, n.x1 - n.x0, 1);
        c.fillStyle = '#3a2616';
        for (const x of [n.x0 + 2, Math.round((n.x0 + n.x1) / 2), n.x1 - 3]) c.fillRect(x, y + 2, 1, 4);
      }
    }

    _ciz(now) {
      const c = this.ctx, s = this.s, M = this.M, K = M.kare, az = this.azHareket;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.imageSmoothingEnabled = false;
      c.fillStyle = '#070b12'; c.fillRect(0, 0, this.c.width, this.c.height);
      c.setTransform(s, 0, 0, s, this.ox || 0, this.oy);
      c.imageSmoothingEnabled = false;
      c.drawImage(this.arka, 0, 0);
      if (this._canliZemin) this._canliZemin(now);   // KampDunyasi: deniz dalgaları vb.
      if (this.genis) this._ekranCiz(now);
      this._molaLevha(now);

      // nesneler (ateş, banklar) + kişiler derinliğe göre sıralı
      const liste = [...this.kisiler.values()].sort((a, b) => a.serit - b.serit);
      let ni = 0;
      const ustler = [], adEtiketleri = [];
      for (const k of liste) {
        while (ni < this.nesneler.length && this.nesneler[ni].serit <= k.serit) this._nesneCiz(this.nesneler[ni++], now);
        if (k.gizli) continue;                       // toz bulutunun içinde
        if (this._gorunmez && this._gorunmez(k)) continue;   // dunya_v3: kameranın dışında
        if (k.durum === 'ucus') { this._ucanCiz(k, now); if (k.etiket) ustler.push({ k, x: Math.round(k.x), y: Math.round(this.Z + k.serit + k.ucusY) - 34 }); continue; }
        let anim;
        switch (k.durum) {
          case 'olay': anim = k.kos ? 'yuru' : 'bekle'; break;
          case 'mola_git': anim = 'yuru'; break;
          case 'mola': anim = 'tekayak'; break;   // timeout: kenarda tek ayak üstünde
          case 'gez': case 'koltuga_git': case 'giris': anim = 'yuru'; break;
          case 'sevin': anim = 'sevin'; break;
          case 'otur': case 'izle': anim = 'otur'; break;
          case 'uyu': anim = 'uyu'; break;
          default: anim = 'bekle';
        }
        const sallar = k.elSalla && now - k.elSalla < 1600 && anim === 'bekle' && !az;
        if (sallar) anim = 'sevin';
        const ozel = this._animSec ? this._animSec(k, now, anim) : null;   // KampDunyasi: olta/kazma pozları
        if (ozel) anim = ozel.anim;
        const a = M.anim[anim];
        const hizBol = k.durum === 'giris' ? 0.6 : 1;
        let f = az ? 0 : Math.floor((anim === 'sevin' ? now - k.anBas : now + k.faz) / (a.ms * hizBol)) % a.n;
        if (sallar) f = 1 + (Math.floor((now - k.elSalla) / 220) % 2);
        if (ozel) f = ozel.f % a.n;
        let dy = anim === 'sevin' && !az && !sallar && !ozel ? M.sevin_dy[f] : 0;
        const kol = k.koltuk != null && (k.durum === 'izle' || k.durum === 'otur' || k.durum === 'uyu' || k._bankta) ? this.koltuklar[k.koltuk] : null;
        if (kol) dy -= kol.yuk;
        if (k.hop && !az) { const t = now - k.hop; if (t < 320) dy -= Math.round(Math.sin(t / 320 * Math.PI) * 3); else k.hop = 0; }
        const titre = k.rol === 'sanik' && !az ? Math.round(Math.sin(now / 35)) : 0;
        const x = Math.round(k.x) - 16 + titre, y = Math.round(this.Z + k.serit) - 31 + dy;
        if (kol && kol.minder) { c.fillStyle = '#0a0f1c'; c.fillRect(x + 9, y + 29 + kol.yuk, 12, 3); c.fillStyle = (k.koltuk % 2) ? '#1f9e93' : '#d8384c'; c.fillRect(x + 10, y + 29 + kol.yuk, 10, 2); }
        const kaynak = k.sheet || this.atlas;
        const sx = f * K, sy = (k.sheet ? 0 : k.ki * M.sheet.h) + a.satir * K;
        const oz = this._kisiOzel ? this._kisiOzel(k, now) : null;   // dunya_v3: düello karesi (56 geniş, silahlı)
        if (k.anonim) c.filter = 'grayscale(1) brightness(0.55)';
        if (oz) { const W = oz.w, ox = (W - K) / 2, oy = oz.dy || 0;
          if (k.yon < 0) { c.save(); c.translate(x + K + ox, y + oy); c.scale(-1, 1); c.drawImage(oz.c, oz.sx, 0, W, K, 0, 0, W, K); c.restore(); }
          else c.drawImage(oz.c, oz.sx, 0, W, K, x - ox, y + oy, W, K); }
        else if (k.yon < 0) { c.save(); c.translate(x + K, y); c.scale(-1, 1); c.drawImage(kaynak, sx, sy, K, K, 0, 0, K, K); c.restore(); }
        else c.drawImage(kaynak, sx, sy, K, K, x, y, K, K);
        if (k.anonim) c.filter = 'none';
        if (this._ekCiz) this._ekCiz(k, x, y, now, anim);   // KampDunyasi: fincan, gitar
        const basY = y + (anim === 'otur' || anim === 'uyu' ? 6 : 1);
        if (k.tacBit > now) this._efekt('tac', 0, x + 10, basY - 6);
        else if (k.kalici) { this._efekt('tac_kucuk', 0, x + 12, basY - 5); if (!az) this._efekt('parilti', Math.floor((now + k.faz) / 160), x + 20 + (Math.floor((now + k.faz) / 640) % 2) * -14, basY - 4); }
        if (anim === 'uyu') this._efekt('zzz', az ? 2 : Math.floor((now + k.faz) / 600) % 3, x + 18, y - 2);
        if (k.parilti && !az) { const t = now - k.parilti; if (t < 1200) { this._efekt('parilti', Math.floor(t / 120), x + 4, basY - 2); this._efekt('parilti', Math.floor(t / 120) + 2, x + 22, basY + 4); } else k.parilti = 0; }
        if (k.aktif && this.aktifIsaret && !this.adlar && !k.balon && !k.etiket) { c.fillStyle = '#0a0f1c'; c.fillRect(x + 15, basY - 6, 4, 4); c.fillStyle = '#3ddc84'; c.fillRect(x + 16, basY - 5, 2, 2); }
        if (k.balon || k.etiket) ustler.push({ k, x: x + 16, y: basY - 4 });
        else if (this.adlar) adEtiketleri.push({ k, x: x + 16, y: basY - 1 - (k.tacBit > now ? 7 : k.kalici ? 6 : 0) });
      }
      while (ni < this.nesneler.length) this._nesneCiz(this.nesneler[ni++], now);
      if (this.olay && this.olay.faz === 'kavga') {
        this._tozBulutu(now);
        const sk = this.kisiler.get(this.olay.id);   // banlananın adı bulutun üstünde görünmeye devam eder
        if (sk && sk.etiket) ustler.push({ k: sk, x: this.olay.cx, y: this.Z + this.olay.serit - 36 });
      }

      for (const p of this.parcacik) {
        const e = M.efekt['konfeti' + p.r], f = Math.floor((now + p.f) / 120) % 2;
        c.drawImage(this.ef, e.x + f * e.w, e.y, e.w, e.h, Math.round(p.x), Math.round(p.y), e.w, e.h);
      }

      if (this._ustKatman) this._ustKatman(now);   // dunya_v3: gün/gece tonu + ışıklar
      // yazılar ekran çözünürlüğünde (net okunsun)
      c.setTransform(1, 0, 0, 1, this.ox || 0, this.oy);
      if (adEtiketleri.length) this._adlarCiz(adEtiketleri);
      for (const u of ustler) this._balon(u.k, u.x * s, u.y * s);
      for (const yz of this.yazilar) {
        const t = (now - yz.t0) / 650, buy = t < 0.25 ? 0.6 + t / 0.25 * 0.6 : 1.2 - (t - 0.25) * 0.3;
        const fs = Math.round(s * 7 * buy);
        c.save(); c.translate(yz.x * s, yz.y * s); c.rotate(yz.aci);
        c.font = `900 ${fs}px Impact, "Arial Black", system-ui, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round';
        c.globalAlpha = t > 0.75 ? (1 - t) / 0.25 : 1;
        c.lineWidth = Math.max(3, s * 1.6); c.strokeStyle = '#0a0f1c'; c.strokeText(yz.yazi, 0, 0);
        c.fillStyle = ['#ffd23f', '#ff4a6a', '#36e5d3'][Math.floor(yz.t0 / 7) % 3]; c.fillText(yz.yazi, 0, 0);
        c.restore();
      }
    }

    // ------------------------------------------------------------ ad etiketleri
    _adlarCiz(liste) {
      const c = this.ctx, s = this.yaziS || this.s, ox0 = this.ox || 0;
      const fs = Math.max(Math.round(10 * (this.dpr || 1)), Math.round(s * 3.4));
      const font = `600 ${fs}px "Silkscreen", "Pixelify Sans", ui-monospace, "Courier New", monospace`;
      c.font = font; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
      const h = fs + Math.round(4 * (this.dpr || 1)), padX = Math.round(4 * (this.dpr || 1));
      const yerlesen = [];
      // önce arkadakiler (yukarıdakiler), sonra öndekiler; kendi adı en sona (hep üstte kalsın)
      liste.sort((a, b) => (a.k.ben - b.k.ben) || (a.y - b.y));
      for (const e of liste) {
        const k = e.k;
        if (k._adFont !== font) {
          const ad = k.ad.length > 12 ? k.ad.slice(0, 12) + '…' : k.ad;
          k._adYazi = ad; k._adW = Math.ceil(c.measureText(ad).width) + padX * 2; k._adFont = font;
        }
        const nokta = k.aktif && this.aktifIsaret ? fs * 0.5 + padX * 0.6 : 0;   // aktifse adın solunda yeşil nokta
        const w = k._adW + Math.round(nokta);
        let x = Math.round(e.x * this.s - w / 2), y = Math.round(e.y * this.s - h);
        x = Math.max(2 - ox0, Math.min(this.c.width - w - 2 - ox0, x));
        // çakışma: üst üste binen etiketi biraz yukarı kaydır (en fazla 3 kez)
        for (let deneme = 0; deneme < 3; deneme++) {
          const cak = yerlesen.find(r => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h && y + h > r.y);
          if (!cak) break;
          y = cak.y - h - 1;
        }
        y = Math.max(2 - (this.oy || 0), y);
        yerlesen.push({ x, y, w, h });
        c.fillStyle = k.ben ? 'rgba(48,32,0,.78)' : 'rgba(7,11,18,.62)';
        c.fillRect(x, y, w, h);
        if (k.ben) { c.fillStyle = '#ffc83d'; c.fillRect(x, y + h - 1, w, 1); }
        if (nokta) {
          const r0 = Math.max(2, Math.round(fs * 0.22)), cx = x + padX + r0, cy = y + Math.round(h / 2);
          c.fillStyle = 'rgba(61,220,132,.28)'; c.fillRect(cx - r0 - 1, cy - r0 - 1, r0 * 2 + 2, r0 * 2 + 2);
          c.fillStyle = '#3ddc84'; c.fillRect(cx - r0, cy - r0, r0 * 2, r0 * 2);
        }
        c.fillStyle = k.ben ? '#ffc83d' : (k.aktif ? '#e9fff2' : '#d7e6ee');
        c.fillText(k._adYazi, x + padX + Math.round(nokta), y + h - 4);
      }
    }

    // ------------------------------------------------------------ ban / timeout çizimleri
    _daire(x, y, r, renk) {
      const c = this.ctx; c.fillStyle = renk;
      for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy)); c.fillRect(Math.round(x - w), Math.round(y + dy), w * 2 + 1, 1); }
    }

    _yildizlar(cx, cy, now, n = 3) {
      const c = this.ctx;
      for (let i = 0; i < n; i++) {
        const a = now / 170 + i * (Math.PI * 2 / n), x = Math.round(cx + Math.cos(a) * 7), y = Math.round(cy - 3 + Math.sin(a) * 2);
        c.fillStyle = '#0a0f1c'; c.fillRect(x - 2, y - 1, 5, 3); c.fillRect(x - 1, y - 2, 3, 5);
        c.fillStyle = '#ffd23f'; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3);
      }
    }

    _tozBulutu(now) {
      const o = this.olay, c = this.ctx;
      const cx = o.cx + Math.round(Math.sin(now / 47) * 1.5), cy = this.Z + o.serit - 14 + Math.round(Math.cos(now / 53));
      const renk = ['#efe8d6', '#d9d2bf', '#c4bba4', '#e6dfcb'];
      // kontur için önce koyu, sonra açık toplar
      const toplar = [];
      for (let i = 0; i < 11; i++) {
        const a = now / 140 + i * 0.57, rr = 10 + Math.sin(now / 90 + i * 1.7) * 3.5;
        toplar.push([cx + Math.cos(a) * rr * 1.45, cy + Math.sin(a) * rr * 0.75, 7 + (i % 3)]);
      }
      toplar.push([cx, cy, 12]);
      for (const [x, y, r] of toplar) this._daire(x, y, r + 1, '#0a0f1c');
      toplar.forEach(([x, y, r], i) => this._daire(x, y, r, renk[i % renk.length]));
      // dışarı fırlayan kol/bacaklar
      let t = Math.floor(now / 200) * 2654435761 >>> 0;
      const tenler = ['#f6d3b3', '#e8b48a', '#c58a5c', '#8d5a3b'];
      for (let i = 0; i < 3; i++) {
        t = (t * 1103515245 + 12345) >>> 0;
        const a = (t % 628) / 100, bacak = (t >> 9) & 1, ten = tenler[(t >> 11) % 4];
        const ex = Math.round(cx + Math.cos(a) * 25), ey = Math.round(cy + Math.sin(a) * 13);
        const yatay = Math.abs(Math.cos(a)) > 0.55, yon = Math.cos(a) >= 0 ? 1 : -1, yyon = Math.sin(a) >= 0 ? 1 : -1;
        c.fillStyle = '#0a0f1c';
        if (yatay) { c.fillRect(Math.min(ex, ex - yon * 6) - 1, ey - 2, 9, 5); }
        else { c.fillRect(ex - 2, Math.min(ey, ey - yyon * 6) - 1, 5, 9); }
        c.fillStyle = bacak ? '#2b3350' : ten;
        if (yatay) c.fillRect(Math.min(ex, ex - yon * 6), ey - 1, 7, 3); else c.fillRect(ex - 1, Math.min(ey, ey - yyon * 6), 3, 7);
        c.fillStyle = bacak ? '#e9eef5' : ten;   // ayakkabı ya da yumruk
        if (yatay) c.fillRect(yon > 0 ? ex + 1 : ex - 6, ey - 2, 3, 5); else c.fillRect(ex - 2, yyon > 0 ? ey + 1 : ey - 6, 5, 3);
      }
      // yıldız ve parıltılar
      for (let i = 0; i < 4; i++) {
        const a = now / 300 + i * 1.6;
        this._efekt('parilti', Math.floor(now / 90) + i, Math.round(cx + Math.cos(a) * 24) - 3, Math.round(cy + Math.sin(a) * 14) - 3);
      }
      this._yildizlar(cx, cy - 14, now, 3);
    }

    _ucanCiz(k, now) {
      const c = this.ctx, K = this.M.kare, a = this.M.anim.sevin;
      const x = Math.round(k.x), y = Math.round(this.Z + k.serit + k.ucusY) - 15;
      const kaynak = k.sheet || this.atlas, sy = (k.sheet ? 0 : k.ki * this.M.sheet.h) + a.satir * K;
      c.save(); c.translate(x, y); c.rotate(k.dondur);
      if (k.anonim) c.filter = 'grayscale(1) brightness(0.55)';
      c.drawImage(kaynak, 1 * K, sy, K, K, -16, -16, K, K);
      c.restore();
      this._yildizlar(x, y - 16, now, 3);
    }

    _molaLevha(now) {
      const c = this.ctx;
      this.molaSlot.forEach(m => {
        if (!m.dolu) return;
        const k = this.kisiler.get(m.dolu); if (!k || k.durum !== 'mola') return;
        const zemin = this.Z + m.serit, bx = m.x - 4, by = zemin - 50;
        c.fillStyle = '#3a2616'; c.fillRect(m.x + 7, by + 14, 2, zemin - by - 14);           // direk
        c.fillStyle = '#0a0f1c'; c.fillRect(bx - 1, by - 1, 23, 16);
        c.fillStyle = '#8a5a34'; c.fillRect(bx, by, 21, 14);
        c.fillStyle = '#a8724a'; c.fillRect(bx, by, 21, 1);
        this._yazi('MOLA', bx + 3, by, '#f3e7c9');
        const kalan = Math.max(0, Math.ceil((k.molaBit - now) / 1000));
        const sure = Math.floor(kalan / 60) + ':' + String(kalan % 60).padStart(2, '0');
        this._yazi(sure, bx + Math.round((21 - sure.length * 4) / 2) + 1, by + 6, '#ffd23f');
      });
    }

    _efekt(ad, f, x, y) {
      const e = this.M.efekt[ad]; f = f % e.n;
      this.ctx.drawImage(this.ef, e.x + f * e.w, e.y, e.w, e.h, x, y, e.w, e.h);
    }

    _balon(k, cx, alt) {
      const c = this.ctx, s = this.yaziS || this.s, ox0 = this.ox || 0;
      const fs = Math.max(Math.round(11 * (this.dpr || 1)), Math.round(s * 4.2));
      if (k.etiket && !k.balon) {
        alt = Math.max(alt, fs + 12);   // uçarken ekranın üstünden çıksa da ad görünür kalsın
        c.font = `700 ${fs}px system-ui, "Segoe UI", sans-serif`;
        const w = c.measureText(k.etiket.yazi).width;
        const x = Math.round(Math.max(4 - ox0, Math.min(this.c.width - w - 4 - ox0, cx - w / 2)));
        c.fillStyle = 'rgba(7,11,18,.8)'; c.fillRect(x - 6, alt - fs - 8, w + 12, fs + 8);
        c.fillStyle = k.etiket.renk || '#36e5d3'; c.fillText(k.etiket.yazi, x, alt - 8);
        return;
      }
      const ad = k.ad + ': ';
      c.font = `700 ${fs}px system-ui, "Segoe UI", sans-serif`;
      const wa = c.measureText(ad).width;
      c.font = `500 ${fs}px system-ui, "Segoe UI", sans-serif`;
      let yazi = k.balon.yazi, wy = c.measureText(yazi).width;
      const maks = Math.min(260, this.c.width * 0.45);
      while (wa + wy > maks && yazi.length > 4) { yazi = yazi.slice(0, -2); wy = c.measureText(yazi + '…').width; if (wa + wy <= maks) yazi += '…'; }
      const pad = Math.round(s * 2.5), bw = Math.round(wa + wy + pad * 2), bh = fs + pad * 2;
      let bx = Math.round(cx - bw / 2); bx = Math.max(2 - ox0, Math.min(this.c.width - bw - 2 - ox0, bx));
      const by = Math.max(2 - this.oy, Math.round(alt - bh - s * 4));
      this._dokuzDilim(bx, by, bw, bh);
      const e = this.M.efekt.balon_kuyruk;
      c.drawImage(this.ef, e.x, e.y, e.w, e.h, Math.round(cx - s * 2), by + bh - s, e.w * s, e.h * s);
      c.fillStyle = '#0e6b63'; c.font = `700 ${fs}px system-ui, "Segoe UI", sans-serif`;
      c.fillText(ad, bx + pad, by + pad + fs * 0.85);
      c.fillStyle = '#10202a'; c.font = `500 ${fs}px system-ui, "Segoe UI", sans-serif`;
      c.fillText(yazi, bx + pad + wa, by + pad + fs * 0.85);
    }

    _dokuzDilim(x, y, w, h) {
      const c = this.ctx, e = this.M.efekt.balon, d = e.dilim, s = this.s, D = d * s, ic = e.w - 2 * d;
      const xs = [[0, d, x, D], [d, ic, x + D, w - 2 * D], [e.w - d, d, x + w - D, D]];
      const ys = [[0, d, y, D], [d, ic, y + D, h - 2 * D], [e.h - d, d, y + h - D, D]];
      for (const [sx, sw, dx, dw] of xs) for (const [sy, sh, dy, dh] of ys)
        c.drawImage(this.ef, e.x + sx, e.y + sy, sw, sh, dx, dy, dw, dh);
    }
  }

  function kirp(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function hash(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; }

  window.YayinSahnesi = YayinSahnesi;
})();

/* Yayın Odası — kamp ambiyansı v2: yumuşak dalga + cırcır böceği + (biri gitar çalarken) klasik gitar.
 * Tamamen WebAudio ile sentezlenir: dosya yok, telif yok.
 *   - Dalga: alçak geçiren kahverengi gürültü; filtre ve ses birlikte kabarıp (kıyıya vurma) yavaşça çekilir.
 *     Geniş bantlı hışırtı/rüzgâr katmanı YOK; çekilirken çok hafif, alçak bir köpük fısıltısı var.
 *   - Cırcır böceği: 3 böcek, farklı perde ve yönde.
 *   - Gitar: Karplus-Strong telli çalgı sentezi (naylon tel tınısı), gövde rezonansı + hafif yankı.
 *     Özgün, yavaş parmak vuruşu parça (Am–Fmaj7–C–G, 72 BPM, 8 ölçü). Ortak saate bağlı: herkes aynı notayı duyar.
 *
 *   const ses = new KampSes();
 *   ses.arayuz(eleman);                        // 🔈 düğmesi + ses kaydırıcısı
 *   ses.saatKaynagi(() => d.ortakZaman());      // ortak saat (gitar senkronu)
 *   ses.gitarKaynagi(() => d.gitarCaliyor());  // sahnede şu an gitar çalan var mı
 *   ses.konumKaynagi((tur, o) => d.sesYakinlik(tur, o));   // yakın ses net, uzak ses kısık (kameraya göre)
 *   Ateş çıtırtısı ve çaycıda bardak-kaşık şıngırtısı da sentez (v3).
 *   KampSes.ornek(saniye, {gitar:true}) → Promise<AudioBuffer>  // çevrimdışı örnek (test/önizleme)
 */
(function () {
  const ANAHTAR = 'yo_kamp_ses';

  // ---------------- gitar parçası (özgün)
  const BPM = 72, SEKIZLIK = 60 / BPM / 2;             // saniye
  const OLCU = SEKIZLIK * 8, DONGU_OLCU = 8, DONGU = OLCU * DONGU_OLCU;
  // akorlar: [bas, ...üst sesler] MIDI
  const AKOR = {
    Am: [45, 52, 57, 60, 64], Fmaj7: [41, 48, 53, 57, 64], C: [48, 52, 55, 60, 64], G: [43, 50, 55, 59, 62],
    Em: [40, 52, 55, 59, 64], Dm: [50, 57, 62, 65, 69],
  };
  const SIRA = ['Am', 'Fmaj7', 'C', 'G', 'Am', 'Fmaj7', 'C', 'Em'];
  const DESEN = [0, 2, 3, 4, 3, 2, 3, 1];                    // parmak deseni (sekizlik başına akor içi ses)
  // ikinci 4 ölçüde üstte hafif melodi (sekizlik indeks → MIDI)
  const MELODI = { 4: { 0: 72, 4: 71, 6: 69 }, 5: { 0: 69, 4: 72, 6: 76 }, 6: { 0: 76, 3: 74, 4: 72 }, 7: { 0: 71, 4: 67, 6: 71 } };
  function notalar() {
    const out = [];
    SIRA.forEach((ad, o) => {
      const a = AKOR[ad];
      for (let e = 0; e < 8; e++) {
        const t0 = o * OLCU + e * SEKIZLIK;
        const insan = (((o * 13 + e * 7) % 5) - 2) * 0.006;   // küçük, sabit (herkeste aynı) insan kayması
        out.push({ t: t0 + insan, m: a[DESEN[e]], v: e === 0 ? 0.75 : 0.42 + ((o + e) % 3) * 0.06 });
        if (e === 0) out.push({ t: t0 + 0.004, m: a[0], v: 0.6 });
        const mel = MELODI[o] && MELODI[o][e];
        if (mel) out.push({ t: t0 + 0.012, m: mel, v: 0.55 });
      }
    });
    return out.sort((x, y) => x.t - y.t);
  }
  const NOTALAR = notalar();
  const frek = m => 440 * Math.pow(2, (m - 69) / 12);

  // Karplus-Strong: naylon tel (yumuşak tutuş, kısa parlaklık, uzun gövde)
  function telBuffer(ctx, m) {
    const sr = ctx.sampleRate, f = frek(m), N = Math.max(2, Math.round(sr / f)), uz = Math.floor(sr * 3.2);
    const buf = ctx.createBuffer(1, uz, sr), y = buf.getChannelData(0);
    let tohum = m * 9301 + 49297; const rnd = () => ((tohum = (tohum * 233280 + 49297) % 233280) / 233280) * 2 - 1;
    // tutuş: düşük geçirilmiş gürültü (parmak, mızrap değil) + tutuş noktası taraklaması
    const ilk = new Float32Array(N); for (let i = 0; i < N; i++) ilk[i] = rnd();
    for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) ilk[i] = 0.5 * (ilk[i] + ilk[(i + 1) % N]);
    const p = Math.max(1, Math.round(N * 0.18)); for (let i = N - 1; i >= p; i--) ilk[i] -= ilk[i - p] * 0.6;
    for (let i = 0; i < N; i++) y[i] = ilk[i];
    const kayip = Math.pow(0.5, 1 / (f * (m < 50 ? 2.6 : 1.9)));   // yarılanma: bas uzun, tiz kısa
    for (let i = N; i < uz; i++) y[i] = kayip * (0.52 * y[i - N] + 0.48 * y[i - N + 1 < i ? i - N + 1 : i - N]);
    let tepe = 0; for (let i = 0; i < uz; i++) tepe = Math.max(tepe, Math.abs(y[i]));
    for (let i = 0; i < uz; i++) y[i] /= tepe || 1;
    for (let i = 0; i < 64; i++) y[i] *= i / 64;   // tık önleme
    return buf;
  }
  function yankiBuffer(ctx) {
    const sr = ctx.sampleRate, uz = Math.floor(sr * 2.4), b = ctx.createBuffer(2, uz, sr);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let s = 0; for (let i = 0; i < uz; i++) { s = 0.7 * s + 0.3 * (Math.random() * 2 - 1); d[i] = s * Math.exp(-i / (sr * 0.55)); } }
    return b;
  }

  // ---------------- ses grafiği (canlı ya da çevrimdışı bağlamda aynı)
  function grafKur(c) {
    const g = {};
    g.ana = c.createGain(); g.ana.gain.value = 0; g.ana.connect(c.destination);
    // dalga: kahverengi gürültü → alçak geçiren (kabarma ile açılır) → ses
    const uz = c.sampleRate * 4, buf = c.createBuffer(2, uz, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); let son = 0; for (let i = 0; i < uz; i++) { son = (son + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = son * 3.5; } }
    const kaynak = c.createBufferSource(); kaynak.buffer = buf; kaynak.loop = true;
    g.dalgaFiltre = c.createBiquadFilter(); g.dalgaFiltre.type = 'lowpass'; g.dalgaFiltre.frequency.value = 260; g.dalgaFiltre.Q.value = 0.4;
    const ikinci = c.createBiquadFilter(); ikinci.type = 'lowpass'; ikinci.frequency.value = 900;
    g.dalga = c.createGain(); g.dalga.gain.value = 0.03;
    // yakınlık katmanları: kaynağın kameraya uzaklığına göre (1 = yanında)
    const kat = () => { const k = c.createGain(); k.gain.value = 1; k.connect(g.ana); return k; };
    g.dalgaKat = kat(); g.atesKat = kat(); g.cayKat = kat(); g.gitarKat = kat();
    kaynak.connect(g.dalgaFiltre).connect(ikinci).connect(g.dalga).connect(g.dalgaKat);
    // çekilirken çok hafif köpük fısıltısı (dar, alçak bant; geniş hışırtı değil)
    const kb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), kd = kb.getChannelData(0); for (let i = 0; i < kd.length; i++) kd[i] = Math.random() * 2 - 1;
    const kopuk = c.createBufferSource(); kopuk.buffer = kb; kopuk.loop = true;
    const bant = c.createBiquadFilter(); bant.type = 'bandpass'; bant.frequency.value = 900; bant.Q.value = 1.2;
    g.kopuk = c.createGain(); g.kopuk.gain.value = 0;
    kopuk.connect(bant).connect(g.kopuk).connect(g.dalgaKat);
    kaynak.start(); kopuk.start();
    // gitar zinciri: gövde rezonansı + yankı
    g.gitar = c.createGain(); g.gitar.gain.value = 0;
    const govde1 = c.createBiquadFilter(); govde1.type = 'peaking'; govde1.frequency.value = 105; govde1.Q.value = 1.1; govde1.gain.value = 5;
    const govde2 = c.createBiquadFilter(); govde2.type = 'peaking'; govde2.frequency.value = 230; govde2.Q.value = 1.4; govde2.gain.value = 3;
    const parlak = c.createBiquadFilter(); parlak.type = 'lowpass'; parlak.frequency.value = 3600;
    g.gitarGiris = c.createGain(); g.gitarGiris.gain.value = 0.5;
    g.gitarGiris.connect(govde1).connect(govde2).connect(parlak);
    const kuru = c.createGain(); kuru.gain.value = 0.8; const islak = c.createGain(); islak.gain.value = 0.28;
    const yanki = c.createConvolver(); yanki.buffer = yankiBuffer(c);
    parlak.connect(kuru).connect(g.gitar); parlak.connect(yanki).connect(islak).connect(g.gitar);
    g.gitar.connect(g.gitarKat);
    // ateş: çok alçak, kısık uğultu (alev) + ayrı planlanan çıtırtılar
    const ub = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), ud = ub.getChannelData(0); let us = 0;
    for (let i = 0; i < ud.length; i++) { us = (us + 0.02 * (Math.random() * 2 - 1)) / 1.02; ud[i] = us * 3; }
    const ug = c.createBufferSource(); ug.buffer = ub; ug.loop = true;
    const uf = c.createBiquadFilter(); uf.type = 'lowpass'; uf.frequency.value = 180;
    g.ugultu = c.createGain(); g.ugultu.gain.value = 0.09;
    ug.connect(uf).connect(g.ugultu).connect(g.atesKat); ug.start();
    const cb = c.createBuffer(1, Math.floor(c.sampleRate * 0.03), c.sampleRate), cd = cb.getChannelData(0);
    for (let i = 0; i < cd.length; i++) cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.004));
    g.citir = cb;
    g.citirFiltre = c.createBiquadFilter(); g.citirFiltre.type = 'highpass'; g.citirFiltre.frequency.value = 900; g.citirFiltre.connect(g.atesKat);
    g.tel = {}; for (const n of NOTALAR) if (!g.tel[n.m]) g.tel[n.m] = telBuffer(c, n.m);
    return g;
  }
  function dalgaPlanla(c, g, bas, bit, durum) {
    while (durum.sonrakiDalga < bit) {
      const t = Math.max(bas, durum.sonrakiDalga), yuk = 2.4 + Math.random() * 1.0, vur = 0.35, cek = 3.8 + Math.random() * 1.6;
      const gn = g.dalga.gain, fr = g.dalgaFiltre.frequency, k = g.kopuk.gain;
      gn.setValueAtTime(0.03, t); gn.linearRampToValueAtTime(0.2 + Math.random() * 0.05, t + yuk); gn.setTargetAtTime(0.03, t + yuk + vur, cek / 3);   // dalga kısıldı (çok baskındı)
      fr.setValueAtTime(220, t); fr.linearRampToValueAtTime(520, t + yuk); fr.setTargetAtTime(200, t + yuk + vur, cek / 2.5);
      k.setValueAtTime(0, t + yuk); k.linearRampToValueAtTime(0.008, t + yuk + 0.6); k.linearRampToValueAtTime(0, t + yuk + cek);   // çekilme fısıltısı
      durum.sonrakiDalga = t + yuk + vur + cek + Math.random() * 1.2;
    }
  }
  function cirPlanla(c, g, bit, durum) {
    for (const ci of durum.cirlar) while (ci.sonraki < bit) {
      const t = ci.sonraki, darbe = 3 + (Math.random() < 0.3 ? 1 : 0);
      const o = c.createOscillator(), gg = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
      o.type = 'sine'; o.frequency.value = ci.f; gg.gain.value = 0;
      for (let i = 0; i < darbe; i++) { const b = t + i * 0.055; gg.gain.setValueAtTime(0, b); gg.gain.linearRampToValueAtTime(0.03 * (durum.cirCarpan ?? 1) * (durum.cirYakin ?? 1), b + 0.008); gg.gain.linearRampToValueAtTime(0, b + 0.032); }
      if (p) { p.pan.value = ci.pan; o.connect(gg).connect(p).connect(g.ana); } else o.connect(gg).connect(g.ana);
      o.start(t); o.stop(t + darbe * 0.055 + 0.05);
      ci.sonraki = t + 0.75 + Math.random() * 0.7 + (Math.random() < 0.12 ? 2.5 : 0);
    }
  }
  // gündüz martı: kısa "kii-yuu" çağrısı (sentez)
  function martiPlanla(c, g, bit, durum) {
    const gun = durum.gunCarpan ?? 0;
    if (durum.sonrakiMarti == null) durum.sonrakiMarti = c.currentTime + 2;
    while (durum.sonrakiMarti < bit) {
      const t = durum.sonrakiMarti;
      if (gun > 0.15) for (let i = 0, n = 2 + Math.floor(Math.random() * 2); i < n; i++) {
        const b = t + i * 0.42, o = c.createOscillator(), gg = c.createGain(), f = c.createBiquadFilter();
        o.type = 'triangle'; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1.5;
        o.frequency.setValueAtTime(1650, b); o.frequency.exponentialRampToValueAtTime(980, b + 0.32);
        gg.gain.setValueAtTime(0, b); gg.gain.linearRampToValueAtTime(0.035 * gun * (durum.martiYakin ?? 1), b + 0.04); gg.gain.linearRampToValueAtTime(0, b + 0.34);
        o.connect(f).connect(gg).connect(g.ana); o.start(b); o.stop(b + 0.36);
      }
      durum.sonrakiMarti = t + 6 + Math.random() * 9;
    }
  }
  // ateş çıtırtısı: düzensiz küçük patlamalar (bazen art arda)
  function atesPlanla(c, g, bit, durum) {
    if (durum.sonrakiCitir == null) durum.sonrakiCitir = c.currentTime + 0.3;
    while (durum.sonrakiCitir < bit) {
      const t = durum.sonrakiCitir, n = Math.random() < 0.25 ? 2 + Math.floor(Math.random() * 3) : 1;
      for (let i = 0; i < n; i++) {
        const s = c.createBufferSource(), v = c.createGain();
        s.buffer = g.citir; s.playbackRate.value = 0.6 + Math.random() * 1.2; v.gain.value = 0.05 + Math.random() * 0.12;
        s.connect(v).connect(g.citirFiltre); s.start(t + i * (0.03 + Math.random() * 0.08));
      }
      durum.sonrakiCitir = t + 0.12 + Math.random() * 0.6;
    }
  }
  // çaycı: ince belli bardakta kaşık şıngırtısı (ara ara)
  function cayPlanla(c, g, bit, durum) {
    if (durum.sonrakiCay == null) durum.sonrakiCay = c.currentTime + 1.5;
    while (durum.sonrakiCay < bit) {
      const t = durum.sonrakiCay, n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const b = t + i * (0.11 + Math.random() * 0.05), f0 = 2900 + Math.random() * 500;
        for (const [oran, v] of [[1, 0.02], [2.71, 0.008]]) {
          const o = c.createOscillator(), gg = c.createGain(); o.type = 'sine'; o.frequency.value = f0 * oran;
          gg.gain.setValueAtTime(0, b); gg.gain.linearRampToValueAtTime(v, b + 0.003); gg.gain.exponentialRampToValueAtTime(0.0001, b + 0.35);
          o.connect(gg).connect(g.cayKat); o.start(b); o.stop(b + 0.37);
        }
      }
      durum.sonrakiCay = t + 4 + Math.random() * 7;
    }
  }
  // ortak saatte [T0,T1) (sn) aralığına düşen notaları bağlam zamanına çevirip çal
  function gitarPlanla(c, g, T0, T1, ctxT0) {
    const d0 = Math.floor(T0 / DONGU);
    for (let d = d0; d * DONGU < T1; d++) for (const n of NOTALAR) {
      const T = d * DONGU + n.t; if (T < T0 || T >= T1) continue;
      const s = c.createBufferSource(), v = c.createGain();
      s.buffer = g.tel[n.m]; v.gain.value = n.v * (n.m >= 67 ? 0.8 : 1);
      s.connect(v).connect(g.gitarGiris);
      s.start(ctxT0 + (T - T0));
    }
  }

  class KampSes {
    constructor() {
      let a = {};
      try { a = JSON.parse(localStorage.getItem(ANAHTAR) || '{}'); } catch (e) {}
      this.acik = !!a.acik; this.sev = a.seviye ?? 0.5;
      this.ctx = null; this.dinleyiciler = [];
      this._saat = () => Date.now(); this._gitar = () => false; this._gun = () => null; this._konum = null;
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx) return;
        if (document.hidden) this.ctx.suspend(); else if (this.acik) { this.ctx.resume(); this._gitarSon = null; }
      });
      if (this.acik) {
        const bir = () => { this.ac(); window.removeEventListener('pointerdown', bir); window.removeEventListener('keydown', bir); };
        window.addEventListener('pointerdown', bir); window.addEventListener('keydown', bir);
      }
    }
    saatKaynagi(f) { this._saat = f; }
    gitarKaynagi(f) { this._gitar = f; }
    /** d.gunDurumu() bağlanır: gece cırcır, gündüz martı */
    gunKaynagi(f) { this._gun = f; }
    /** (tur, o) => 0..1 yakınlık (d.sesYakinlik). Bağlanmazsa her ses tam düzeyde. */
    konumKaynagi(f) { this._konum = f; }
    _yakin(tur, o) { if (!this._konum) return 1; try { const v = +this._konum(tur, o); return isFinite(v) ? Math.max(0, Math.min(1, v)) : 1; } catch (e) { return 1; } }
    /** kedi miyavı (ambiyans açıksa); kd verilirse kediye yakınlığa göre */
    miyav(kd) {
      const c = this.ctx; if (!c || !this.acik || c.state !== 'running') return;
      const yk = this._yakin('miyav', kd); if (yk < 0.03) return;
      const t = c.currentTime + 0.02, o = c.createOscillator(), f = c.createBiquadFilter(), gg = c.createGain();
      o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2.5;
      o.frequency.setValueAtTime(480, t); o.frequency.linearRampToValueAtTime(760, t + 0.22); o.frequency.linearRampToValueAtTime(430, t + 0.6);
      gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(0.05 * yk, t + 0.06); gg.gain.linearRampToValueAtTime(0, t + 0.62);
      o.connect(f).connect(gg).connect(this.g.ana); o.start(t); o.stop(t + 0.65);
    }

    /** meydan dayağı sesleri (kısık): tokat · yumruk · kos (adım) · ciglik (kaçarken kısa çizgi film çığlığı); o = {x, y} yakınlık için */
    dayak(tur, o) {
      const c = this.ctx; if (!c || !this.acik || c.state !== 'running') return;
      const yk = this._yakin('dayak', o) * 0.7; if (yk < 0.04) return;
      const t = c.currentTime + 0.01, gg = c.createGain(); gg.connect(this.g.ana);
      if (!this._gurultu) { const n = c.sampleRate * 0.4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this._gurultu = b; }
      const gur = (dur, ftip, fhz, q, v) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g2 = c.createGain(); s.buffer = this._gurultu; f.type = ftip; f.frequency.value = fhz; f.Q.value = q;
        g2.gain.setValueAtTime(v * yk, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g2).connect(gg); s.start(t, Math.random() * 0.2); s.stop(t + dur + 0.02); };
      if (tur === 'tokat') gur(0.09, 'highpass', 1800, 0.8, 0.09);
      else if (tur === 'yumruk') { gur(0.12, 'lowpass', 700, 1, 0.08); const os = c.createOscillator(), g2 = c.createGain(); os.type = 'sine'; os.frequency.setValueAtTime(140, t); os.frequency.exponentialRampToValueAtTime(48, t + 0.14);
        g2.gain.setValueAtTime(0.09 * yk, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); os.connect(g2).connect(gg); os.start(t); os.stop(t + 0.18); }
      else if (tur === 'kos') gur(0.05, 'bandpass', 420, 1.2, 0.04);
      else if (tur === 'alkis') { for (let i = 0; i < 9; i++) { const s2 = c.createBufferSource(), f = c.createBiquadFilter(), g2 = c.createGain(), tt = t + i * 0.09 + Math.random() * 0.04; s2.buffer = this._gurultu; f.type = 'bandpass'; f.frequency.value = 1400 + Math.random() * 900; f.Q.value = 1.4;
        g2.gain.setValueAtTime(0.035 * yk, tt); g2.gain.exponentialRampToValueAtTime(0.0001, tt + 0.05); s2.connect(f).connect(g2).connect(gg); s2.start(tt, Math.random() * 0.3); s2.stop(tt + 0.07); } }
      else if (tur === 'ciglik') { const os = c.createOscillator(), f = c.createBiquadFilter(), g2 = c.createGain(); os.type = 'square'; f.type = 'lowpass'; f.frequency.value = 2200;
        os.frequency.setValueAtTime(620, t); os.frequency.linearRampToValueAtTime(980, t + 0.18); os.frequency.linearRampToValueAtTime(720, t + 0.45);
        g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(0.025 * yk, t + 0.03); g2.gain.linearRampToValueAtTime(0, t + 0.48); os.connect(f).connect(g2).connect(gg); os.start(t); os.stop(t + 0.5); }
    }

    /** köpek havlaması (kısık; o = köpek yuvası, yakınlığa göre) */
    havla(o) {
      const c = this.ctx; if (!c || !this.acik || c.state !== 'running') return;
      const yk = this._yakin('kopek', o) * 0.6; if (yk < 0.03) return;
      const n = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const t = c.currentTime + 0.02 + i * (0.2 + Math.random() * 0.06), o2 = c.createOscillator(), f = c.createBiquadFilter(), gg = c.createGain();
        o2.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 3;
        o2.frequency.setValueAtTime(210, t); o2.frequency.exponentialRampToValueAtTime(120, t + 0.12);
        gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(0.06 * yk, t + 0.015); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        o2.connect(f).connect(gg).connect(this.g.ana); o2.start(t); o2.stop(t + 0.16);
      }
    }

    _kaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify({ acik: this.acik, seviye: this.sev })); } catch (e) {} this.dinleyiciler.forEach(f => f()); }

    _kur() {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      this.ctx = new AC(); this.g = grafKur(this.ctx);
      const t = this.ctx.currentTime;
      this.durum = { sonrakiDalga: t + 0.2, cirlar: [0, 1, 2].map(i => ({ f: 4200 + i * 230 + Math.random() * 120, pan: [-0.6, 0.5, 0.05][i], sonraki: t + 0.5 + i * 0.37 })) };
      this.zaman = setInterval(() => this._planla(), 250);
      return true;
    }
    _planla() {
      const c = this.ctx; if (!c || c.state !== 'running') return;
      const bit = c.currentTime + 1;
      dalgaPlanla(c, this.g, c.currentTime, bit, this.durum);
      let gd = null; try { gd = this._gun(); } catch (e) {}
      this.durum.cirCarpan = gd ? Math.min(1, gd.gece * 1.3) : 1;   // cırcır geceleri
      this.durum.gunCarpan = gd ? gd.isik : 0;                      // martı gündüzleri
      // yakınlık: kameranın baktığı yere göre katmanları yumuşakça ayarla
      const ct = c.currentTime;
      this.g.atesKat.gain.setTargetAtTime(this._yakin('ates'), ct, 0.35);
      this.g.gitarKat.gain.setTargetAtTime(Math.max(0.12, this._yakin('gitar')), ct, 0.35);
      this.g.cayKat.gain.setTargetAtTime(this._yakin('cay'), ct, 0.35);
      this.g.dalgaKat.gain.setTargetAtTime(0.12 + 0.5 * this._yakin('dalga'), ct, 0.5);
      this.durum.cirYakin = this._yakin('cir'); this.durum.martiYakin = this._yakin('marti');
      cirPlanla(c, this.g, bit, this.durum);
      martiPlanla(c, this.g, bit, this.durum);
      if (this.g.atesKat.gain.value > 0.02 || this._yakin('ates') > 0.02) atesPlanla(c, this.g, bit, this.durum); else this.durum.sonrakiCitir = null;
      if (this._yakin('cay') > 0.04) cayPlanla(c, this.g, bit, this.durum); else this.durum.sonrakiCay = null;
      // gitar: sahnede çalan varsa ortak saate kilitli çal, yoksa yavaşça sus
      let calar = false; try { calar = !!this._gitar(); } catch (e) {}
      this.g.gitar.gain.setTargetAtTime(calar ? 0.55 : 0, c.currentTime, calar ? 0.6 : 1.2);
      const Ts = this._saat() / 1000;
      if (calar) {
        const bas = this._gitarSon != null && this._gitarSon > Ts - 0.5 ? this._gitarSon : Ts + 0.05;
        const son = Ts + 1;
        if (son > bas) { gitarPlanla(c, this.g, bas, son, c.currentTime + (bas - Ts)); this._gitarSon = son; }
      } else this._gitarSon = null;
    }

    ac() {
      if (!this.ctx && !this._kur()) return;
      this.ctx.resume();
      this.g.ana.gain.setTargetAtTime(this.sev * 0.8, this.ctx.currentTime, 0.4);
      this.acik = true; this._gitarSon = null; this._kaydet();
    }
    kapat() {
      if (this.ctx) { this.g.ana.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15); setTimeout(() => { if (!this.acik && this.ctx) this.ctx.suspend(); }, 600); }
      this.acik = false; this._kaydet();
    }
    seviye(v) {
      this.sev = Math.max(0, Math.min(1, +v));
      if (this.ctx && this.acik) this.g.ana.gain.setTargetAtTime(this.sev * 0.8, this.ctx.currentTime, 0.1);
      this._kaydet();
    }

    arayuz(hedef) {
      const kap = document.createElement('div'); kap.className = 'yo-ses';
      kap.style.cssText = 'display:inline-flex;align-items:center;gap:8px;font-family:var(--piksel,monospace)';
      const b = document.createElement('button'); b.className = 'btn'; b.type = 'button';
      const k = document.createElement('input'); k.type = 'range'; k.min = 0; k.max = 100; k.value = Math.round(this.sev * 100);
      k.setAttribute('aria-label', 'Ambiyans ses düzeyi'); k.style.cssText = 'width:110px;accent-color:#36e5d3';
      const yenile = () => { b.textContent = this.acik ? '🔊 Kamp sesi açık' : '🔈 Kamp sesi'; b.setAttribute('aria-pressed', this.acik); k.disabled = !this.acik; k.style.opacity = this.acik ? 1 : 0.4; };
      b.onclick = () => { this.acik ? this.kapat() : this.ac(); };
      k.oninput = () => this.seviye(k.value / 100);
      this.dinleyiciler.push(yenile); yenile();
      kap.append(b, k); (hedef || document.body).append(kap);
      return kap;
    }

    /** Çevrimdışı örnek: test ve önizleme için (ses çalmaz). gitar:true → baştan sona gitar da var. */
    static async ornek(sure = 20, { gitar = true, dalga = true, cir = true } = {}) {
      const sr = 44100, c = new OfflineAudioContext(2, sr * sure, sr), g = grafKur(c);
      g.ana.gain.value = 0.8;
      if (!dalga) g.dalga.disconnect(); if (!dalga) g.kopuk.disconnect();
      const durum = { sonrakiDalga: 0.2, cirlar: [0, 1, 2].map(i => ({ f: 4200 + i * 230, pan: [-0.6, 0.5, 0.05][i], sonraki: 0.5 + i * 0.37 })) };
      dalgaPlanla(c, g, 0, sure, durum);
      if (cir) cirPlanla(c, g, sure, durum);
      if (gitar) { g.gitar.gain.value = 0.55; gitarPlanla(c, g, 0, sure, 0); }
      return c.startRendering();
    }
  }
  KampSes.PARCA = { BPM, DONGU_SN: DONGU, AKORLAR: SIRA };

  window.KampSes = KampSes;
})();

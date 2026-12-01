/* Yayın Odası — kamp ambiyansı: hafif dalga + cırcır böceği. Tamamen WebAudio ile sentezlenir:
 * dosya yok, lisans yok, ~4 KB. Varsayılan kapalı (tarayıcı autoplay kuralı); ayar localStorage'da.
 *
 *   const ses = new KampSes();          // ayarı okur, kendiliğinden çalmaz
 *   ses.arayuz(document.querySelector('#sesYeri'));   // 🔈 düğmesi + ses kaydırıcısı ekler
 *   ses.ac() / ses.kapat() / ses.seviye(0..1)
 *
 * Kayıtlı ayar "açık" ise sayfadaki ilk tıklamada kendiliğinden başlar (tarayıcı izin verdiği an).
 * Sekme gizlenince durur, görünür olunca devam eder.
 */
(function () {
  const ANAHTAR = 'yo_kamp_ses';

  class KampSes {
    constructor() {
      let a = {};
      try { a = JSON.parse(localStorage.getItem(ANAHTAR) || '{}'); } catch (e) {}
      this.acik = !!a.acik; this.sev = a.seviye ?? 0.5;
      this.ctx = null; this.zaman = null; this.dinleyiciler = [];
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx) return;
        if (document.hidden) this.ctx.suspend(); else if (this.acik) this.ctx.resume();
      });
      if (this.acik) {   // kayıtlı "açık": ilk kullanıcı etkileşiminde başlat
        const bir = () => { this.ac(); window.removeEventListener('pointerdown', bir); window.removeEventListener('keydown', bir); };
        window.addEventListener('pointerdown', bir); window.addEventListener('keydown', bir);
      }
    }

    _kaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify({ acik: this.acik, seviye: this.sev })); } catch (e) {} this.dinleyiciler.forEach(f => f()); }

    _kur() {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      const c = this.ctx = new AC();
      this.ana = c.createGain(); this.ana.gain.value = 0; this.ana.connect(c.destination);
      // kahverengi gürültü (dalga gövdesi) — 4 sn döngü
      const uz = c.sampleRate * 4, buf = c.createBuffer(2, uz, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); let son = 0; for (let i = 0; i < uz; i++) { const b = Math.random() * 2 - 1; son = (son + 0.02 * b) / 1.02; d[i] = son * 3.2; } }
      const kaynak = c.createBufferSource(); kaynak.buffer = buf; kaynak.loop = true;
      const alcak = c.createBiquadFilter(); alcak.type = 'lowpass'; alcak.frequency.value = 520;
      this.dalga = c.createGain(); this.dalga.gain.value = 0.15;
      kaynak.connect(alcak).connect(this.dalga).connect(this.ana);
      // köpük hışırtısı (beyaz gürültü, bant geçiren) — dalganın tepesinde kısa süre
      const kopukBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const kd = kopukBuf.getChannelData(0); for (let i = 0; i < kd.length; i++) kd[i] = Math.random() * 2 - 1;
      const kopuk = c.createBufferSource(); kopuk.buffer = kopukBuf; kopuk.loop = true;
      const bant = c.createBiquadFilter(); bant.type = 'bandpass'; bant.frequency.value = 2200; bant.Q.value = 0.6;
      this.kopuk = c.createGain(); this.kopuk.gain.value = 0;
      kopuk.connect(bant).connect(this.kopuk).connect(this.ana);
      kaynak.start(); kopuk.start();
      this.sonrakiDalga = c.currentTime + 0.2;
      this.cirlar = [0, 1, 2].map(i => ({ f: 4200 + i * 230 + Math.random() * 120, pan: [-0.6, 0.5, 0.05][i], sonraki: c.currentTime + 0.5 + i * 0.37 }));
      this.zaman = setInterval(() => this._planla(), 250);
      return true;
    }

    // 1 sn ilerisini planla: dalga kabarması ve cırcır cik-cik'leri
    _planla() {
      const c = this.ctx; if (!c || c.state !== 'running') return;
      const ufuk = c.currentTime + 1;
      while (this.sonrakiDalga < ufuk) {
        const t = this.sonrakiDalga, yuk = 2.2 + Math.random() * 1.2, ini = 3.2 + Math.random() * 2;
        const g = this.dalga.gain; g.setValueAtTime(g.value || 0.12, t); g.linearRampToValueAtTime(0.42 + Math.random() * 0.15, t + yuk); g.linearRampToValueAtTime(0.1, t + yuk + ini);
        const k = this.kopuk.gain; k.setValueAtTime(0, t + yuk - 0.4); k.linearRampToValueAtTime(0.05, t + yuk + 0.2); k.linearRampToValueAtTime(0, t + yuk + 1.6);
        this.sonrakiDalga = t + yuk + ini + Math.random() * 1.5;
      }
      for (const ci of this.cirlar) {
        while (ci.sonraki < ufuk) {
          const t = ci.sonraki, darbe = 3 + (Math.random() < 0.3 ? 1 : 0);
          const o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
          o.type = 'sine'; o.frequency.value = ci.f; g.gain.value = 0;
          for (let i = 0; i < darbe; i++) { const b = t + i * 0.055; g.gain.setValueAtTime(0, b); g.gain.linearRampToValueAtTime(0.035, b + 0.008); g.gain.linearRampToValueAtTime(0, b + 0.032); }
          if (p) { p.pan.value = ci.pan; o.connect(g).connect(p).connect(this.ana); } else o.connect(g).connect(this.ana);
          o.start(t); o.stop(t + darbe * 0.055 + 0.05);
          ci.sonraki = t + 0.75 + Math.random() * 0.7 + (Math.random() < 0.12 ? 2.5 : 0);   // ara sıra susar
        }
      }
    }

    ac() {
      if (!this.ctx && !this._kur()) return;
      this.ctx.resume();
      this.ana.gain.setTargetAtTime(this.sev * 0.7, this.ctx.currentTime, 0.4);   // yavaşça yüksel
      this.acik = true; this._kaydet();
    }
    kapat() {
      if (this.ctx) { this.ana.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15); setTimeout(() => { if (!this.acik && this.ctx) this.ctx.suspend(); }, 600); }
      this.acik = false; this._kaydet();
    }
    seviye(v) {
      this.sev = Math.max(0, Math.min(1, +v));
      if (this.ctx && this.acik) this.ana.gain.setTargetAtTime(this.sev * 0.7, this.ctx.currentTime, 0.1);
      this._kaydet();
    }

    /** Hazır arayüz: düğme + kaydırıcı. Sınıflar: .yo-ses, .btn (tema.css). */
    arayuz(hedef) {
      const kap = document.createElement('div'); kap.className = 'yo-ses';
      kap.style.cssText = 'display:inline-flex;align-items:center;gap:8px;font-family:var(--piksel,monospace)';
      const b = document.createElement('button'); b.className = 'btn'; b.type = 'button';
      const k = document.createElement('input'); k.type = 'range'; k.min = 0; k.max = 100; k.value = Math.round(this.sev * 100);
      k.setAttribute('aria-label', 'Ambiyans ses düzeyi'); k.style.cssText = 'width:110px;accent-color:#36e5d3';
      const yenile = () => { b.textContent = this.acik ? '🔊 Dalga + cırcır' : '🔈 Ambiyans sesi'; b.setAttribute('aria-pressed', this.acik); k.disabled = !this.acik; k.style.opacity = this.acik ? 1 : 0.4; };
      b.onclick = () => { this.acik ? this.kapat() : this.ac(); };
      k.oninput = () => this.seviye(k.value / 100);
      this.dinleyiciler.push(yenile); yenile();
      kap.append(b, k); (hedef || document.body).append(kap);
      return kap;
    }
  }

  window.KampSes = KampSes;
})();

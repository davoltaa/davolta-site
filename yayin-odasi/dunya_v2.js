/* Yayın Odası — Kamp Dünyası VARYASYON 2 ("tatlı gece").
 * dunya.js'ten SONRA yüklenir; asıl KampDunyasi'na dokunmaz. Aynı API: new KampDunyasiV2(canvas, {...}).
 *
 * Eklenenler: daha geniş gökyüzü, parıldayan yıldızlar, ara ara kayan yıldız, büyük ay + hale,
 * denize vuran dalgalı ay yolu ve pırıltılar, ufukta ışıma, yumuşak pastel renk geçişi,
 * nefes alan ateş halesi, ateş böcekleri, iki katmanlı kayan sis (parallax hissi).
 * Az hareket modunda: yıldızlar sabit, kayan yıldız/ateş böceği/sis hareketi yok.
 */
(function () {
  const KD = window.KampDunyasi;
  if (!KD) { console.error('dunya_v2.js: önce dunya.js yüklenmeli'); return; }

  class KampDunyasiV2 extends KD {
    _oranlar() { return { gok: 0.13, cephe: 0.29, masaY: 0.36, yolY: 0.43, atesY: 0.61, kumY0: 0.76, denizY: 0.88 }; }

    _arkaPlan() {
      super._arkaPlan();
      const g = this.arka.getContext('2d'), W = this.W, H = this.H, b = this.bolge;
      let tohum = 23; const r = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;

      // gökyüzü: lacivert → mor → pembe ufuk
      const gok = g.createLinearGradient(0, 0, 0, b.gok + 2);
      gok.addColorStop(0, '#0b0a24'); gok.addColorStop(0.55, '#2a1f55'); gok.addColorStop(1, '#5a3a78');
      g.fillStyle = gok; g.fillRect(0, 0, W, b.gok + 1);
      // uzak tepeler (kafelerin arkasında, alt kenarda)
      g.fillStyle = '#3a2a5e';
      for (let x = 0; x < W; x++) { const y = b.gok - 3 + Math.round(Math.sin(x / 31) * 2 + Math.sin(x / 13)); g.fillRect(x, y, 1, b.gok + 1 - y); }
      // ay + hale
      this.ay = { x: Math.round(W * 0.8), y: Math.max(8, Math.round(b.gok * 0.42)), r: Math.max(5, Math.round(b.gok * 0.22)) };
      const hale = g.createRadialGradient(this.ay.x, this.ay.y, 1, this.ay.x, this.ay.y, this.ay.r * 4);
      hale.addColorStop(0, 'rgba(255,240,210,.35)'); hale.addColorStop(1, 'rgba(255,240,210,0)');
      g.fillStyle = hale; g.fillRect(this.ay.x - this.ay.r * 4, 0, this.ay.r * 8, b.gok + 1);
      for (let dy = -this.ay.r; dy <= this.ay.r; dy++) { const w = Math.round(Math.sqrt(this.ay.r * this.ay.r - dy * dy)); g.fillStyle = '#fff3d6'; g.fillRect(this.ay.x - w, this.ay.y + dy, w * 2 + 1, 1); }
      g.fillStyle = '#f0dcb4'; g.fillRect(this.ay.x - 2, this.ay.y - 1, 2, 2); g.fillRect(this.ay.x + 2, this.ay.y + 2, 1, 1);   // krater
      // parlayacak yıldızlar (canlı katmanda çiziliyor)
      this.yildizlar = [];
      for (let i = 0; i < Math.max(30, W / 7); i++) {
        const x = Math.round(r() * W), y = Math.round(r() * (b.gok - 6));
        if (Math.hypot(x - this.ay.x, y - this.ay.y) < this.ay.r + 5) continue;
        this.yildizlar.push({ x, y, faz: r() * 6.28, hiz: 0.8 + r() * 2.2, iri: r() < 0.12, renk: ['#ffffff', '#bff6f0', '#ffd6f0', '#fff0a8'][Math.floor(r() * 4)] });
      }
      // deniz: daha derin geçiş + ufuk ışıması
      const den = g.createLinearGradient(0, b.denizY, 0, H);
      den.addColorStop(0, '#1d3f6e'); den.addColorStop(1, '#0b1838');
      g.fillStyle = den; g.fillRect(0, b.denizY, W, H - b.denizY);
      g.fillStyle = 'rgba(255,200,230,.18)'; g.fillRect(0, b.denizY, W, 2);
      this._alanlarCiz(g);   // iskele denizin üstünde kalsın
      // yumuşak pastel renk geçişi (bütün sahneye)
      g.globalCompositeOperation = 'soft-light';
      const ton = g.createLinearGradient(0, 0, 0, H);
      ton.addColorStop(0, 'rgba(160,110,255,.55)'); ton.addColorStop(0.5, 'rgba(255,170,200,.35)'); ton.addColorStop(1, 'rgba(90,200,255,.45)');
      g.fillStyle = ton; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';

      // önceden çizilmiş katmanlar: ateş halesi ve sis şeritleri
      const hc = this.haleC = document.createElement('canvas'); hc.width = 180; hc.height = 120;
      const hg = hc.getContext('2d'), hr = hg.createRadialGradient(90, 70, 2, 90, 70, 90);
      hr.addColorStop(0, 'rgba(255,170,90,.55)'); hr.addColorStop(0.4, 'rgba(255,120,80,.18)'); hr.addColorStop(1, 'rgba(255,120,80,0)');
      hg.fillStyle = hr; hg.fillRect(0, 0, 180, 120);
      this.sisler = [0, 1].map(i => {
        const sc = document.createElement('canvas'); sc.width = W * 2; sc.height = 22;
        const sg = sc.getContext('2d');
        for (let j = 0; j < W / 6; j++) {
          const x = r() * W * 2, y = 4 + r() * 14, rr = 8 + r() * 16, gr = sg.createRadialGradient(x, y, 1, x, y, rr);
          gr.addColorStop(0, i ? 'rgba(220,210,255,.20)' : 'rgba(200,240,255,.16)'); gr.addColorStop(1, 'rgba(200,230,255,0)');
          sg.fillStyle = gr; sg.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        }
        return { c: sc, y: i ? b.denizY - 14 : b.yolY + 10, hiz: i ? 3 : 5 };
      });
      this.boceKler = Array.from({ length: Math.round(10 + W / 60) }, (_, i) => ({
        bx: (i % 3 === 0 ? b.atesX - 50 + r() * 100 : r() * W), by: b.yolY + 10 + r() * (b.kumY0 - b.yolY - 14),
        ax: 6 + r() * 14, ay: 3 + r() * 7, f1: 0.2 + r() * 0.4, f2: 0.3 + r() * 0.5, faz: r() * 6.28,
      }));
      this.kayan = null; this.kayanSonraki = 0;
    }

    _canliZemin(now) {
      const c = this.ctx, b = this.bolge, W = this.W, H = this.H, az = this.azHareket, t = now / 1000;
      // sis (ufukta, denizin hemen üstünde): dalgalardan önce
      for (const s of this.sisler || []) {
        const kay = az ? 0 : (t * s.hiz) % W;
        c.globalAlpha = 0.9; c.drawImage(s.c, -kay, s.y); c.globalAlpha = 1;
      }
      super._canliZemin(now);   // dalgalar + kıyı köpüğü + küçük ay yansıması
      // yıldızlar
      for (const y of this.yildizlar || []) {
        const p = az ? 0.75 : 0.35 + 0.65 * Math.abs(Math.sin(t * y.hiz + y.faz));
        c.globalAlpha = p; c.fillStyle = y.renk; c.fillRect(y.x, y.y, 1, 1);
        if (y.iri && p > 0.8) { c.globalAlpha = p * 0.5; c.fillRect(y.x - 1, y.y, 3, 1); c.fillRect(y.x, y.y - 1, 1, 3); }
      }
      c.globalAlpha = 1;
      // kayan yıldız
      if (!az) {
        if (!this.kayan && now > this.kayanSonraki) {
          const x0 = W * (0.1 + Math.random() * 0.6);
          this.kayan = { t0: now, x: x0, y: 2 + Math.random() * (b.gok * 0.4), vx: 140 + Math.random() * 80, vy: 40 + Math.random() * 30 };
          this.kayanSonraki = now + 7000 + Math.random() * 9000;
        }
        if (this.kayan) {
          const k = this.kayan, d = (now - k.t0) / 1000;
          if (d > 0.9) this.kayan = null;
          else {
            const hx = k.x + k.vx * d, hy = k.y + k.vy * d;
            for (let i = 0; i < 14; i++) { c.globalAlpha = (1 - i / 14) * (1 - d / 0.9); c.fillStyle = i < 2 ? '#ffffff' : '#bff6f0'; c.fillRect(Math.round(hx - k.vx * i * 0.006), Math.round(hy - k.vy * i * 0.006), 1, 1); }
            c.globalAlpha = 1;
          }
        }
      }
      // denize vuran ay yolu: dalgalanan parça parça ışık + pırıltı
      if (this.ay) {
        for (let y = b.denizY + 2, i = 0; y < H; y += 2, i++) {
          const yay = (y - b.denizY) / (H - b.denizY), gen = 2 + yay * 9;
          const sal = az ? 0 : Math.sin(t * 1.6 + i * 0.7) * (1 + yay * 3);
          const parca = az ? 1 : (Math.sin(t * 2.3 + i * 1.9) > -0.3 ? 1 : 0);
          if (!parca) continue;
          c.fillStyle = `rgba(255,236,200,${0.55 - yay * 0.3})`;
          c.fillRect(Math.round(this.ay.x - gen / 2 + sal), y, Math.round(gen), 1);
        }
        if (!az) for (let i = 0; i < 5; i++) { const ph = (t * 0.7 + i * 0.37) % 1, sx = this.ay.x + Math.sin(i * 2.1 + t) * 10, sy = b.denizY + 4 + ((i * 13) % Math.max(4, H - b.denizY - 6)); c.globalAlpha = Math.sin(ph * Math.PI); c.fillStyle = '#ffffff'; c.fillRect(Math.round(sx), Math.round(sy), 1, 1); c.globalAlpha = 1; }
      }
      // nefes alan ateş halesi
      if (this.haleC) {
        const nefes = az ? 0.8 : 0.75 + Math.sin(t * 3.1) * 0.12 + Math.sin(t * 7.3) * 0.06;
        c.globalAlpha = nefes; c.drawImage(this.haleC, b.atesX - 90, b.atesY - 80); c.globalAlpha = 1;
      }
      // ateş böcekleri
      if (!az) for (const f of this.boceKler || []) {
        const x = Math.round(f.bx + Math.sin(t * f.f1 + f.faz) * f.ax), y = Math.round(f.by + Math.sin(t * f.f2 + f.faz * 1.3) * f.ay);
        const p = Math.max(0, Math.sin(t * 2.2 + f.faz * 3));
        if (p < 0.05) continue;
        c.globalAlpha = p * 0.35; c.fillStyle = '#e8ff7a'; c.fillRect(x - 1, y - 1, 3, 3);
        c.globalAlpha = p; c.fillStyle = '#f6ffb0'; c.fillRect(x, y, 1, 1);
      }
      c.globalAlpha = 1;
    }
  }

  window.KampDunyasiV2 = KampDunyasiV2;
})();

// Bayrak Bilmece efektleri: konfeti patlaması, seri afişi, kırmızı flaş, sonuç yağmuru.
// Tek sabit tuval; sadece parçacık varken çizer (boşta işlemci harcamaz). "Hareketi azalt" açıksa hiçbir şey yapmaz.
(function () {
  const AZ = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cv = null, x = null, P = [], raf = 0, son = 0;
  const RENK = ['#36e5d3', '#ffc83d', '#ff7a9e', '#b58cff', '#7dff9a', '#ffffff'];
  function tuval() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.className = 'by-efekt'; cv.setAttribute('aria-hidden', 'true');
    document.body.append(cv); x = cv.getContext('2d'); boyut(); addEventListener('resize', boyut);
  }
  function boyut() { if (!cv) return; const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; x.setTransform(d, 0, 0, d, 0, 0); }
  function dongu(t) {
    const dt = son ? Math.min(0.05, (t - son) / 1000) : 0.016; son = t;
    x.clearRect(0, 0, innerWidth, innerHeight);
    P = P.filter((p) => (p.o -= dt) > 0 && p.y < innerHeight + 40);
    for (const p of P) {
      p.vy += p.g * dt; p.vx *= 1 - 1.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      x.save(); x.globalAlpha = Math.min(1, p.o * 2); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
      if (p.k === 'y') { x.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.5708; x.lineTo(Math.cos(a) * p.s, Math.sin(a) * p.s); x.lineTo(Math.cos(a + 0.628) * p.s * 0.45, Math.sin(a + 0.628) * p.s * 0.45); } x.fill(); }
      else x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * (0.4 + Math.abs(Math.sin(p.r * 2))));
      x.restore();
    }
    if (P.length) raf = requestAnimationFrame(dongu); else { raf = 0; son = 0; x.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function basla() { if (!raf) raf = requestAnimationFrame(dongu); }
  // ox, oy: ekran koordinatı. n: parça sayısı. guc: hız. yildiz: altın yıldızlar karışsın mı
  function patla(ox, oy, n = 26, guc = 420, yildiz = false) {
    if (AZ) return; tuval();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = guc * (0.35 + Math.random() * 0.75), yl = yildiz && i % 3 === 0;
      P.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - guc * 0.35, g: 900, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14,
        s: yl ? 7 + Math.random() * 4 : 6 + Math.random() * 6, c: yl ? '#ffd84a' : RENK[(Math.random() * RENK.length) | 0], o: 0.9 + Math.random() * 0.6, k: yl ? 'y' : 'k' });
    }
    if (P.length > 600) P.splice(0, P.length - 600);
    basla();
  }
  function yagmur(sn = 2.5) {   // ekranın üstünden konfeti yağar
    if (AZ) return; tuval();
    const bit = performance.now() + sn * 1000;
    (function ekle() {
      for (let i = 0; i < 6; i++) P.push({ x: Math.random() * innerWidth, y: -20, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 120, g: 220, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8,
        s: 7 + Math.random() * 6, c: RENK[(Math.random() * RENK.length) | 0], o: 4, k: Math.random() < 0.2 ? 'y' : 'k' });
      basla(); if (performance.now() < bit) setTimeout(ekle, 60);
    })();
  }
  function elemanPatlat(el, n, guc, yildiz) { if (!el) return; const r = el.getBoundingClientRect(); patla(r.left + r.width / 2, r.top + r.height / 2, n, guc, yildiz); }
  function afis(metin, tur = '') {   // ortada büyüyüp kaybolan yazı (seri 5/10/15…, ışık hızı)
    if (AZ) return;
    const d = document.createElement('div'); d.className = 'by-afis ' + tur; d.textContent = metin; d.setAttribute('aria-hidden', 'true');
    document.body.append(d); setTimeout(() => d.remove(), 1400);
  }
  function flas(renk = 'kirmizi') {
    if (AZ) return;
    const d = document.createElement('div'); d.className = 'by-flas ' + renk; d.setAttribute('aria-hidden', 'true');
    document.body.append(d); setTimeout(() => d.remove(), 500);
  }
  window.BayrakEfekt = { patla, yagmur, elemanPatlat, afis, flas, az: AZ };
})();

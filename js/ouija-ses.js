/* Ouija ses motoru: her ses Web Audio ile burada üretilir (dosya yok, telif yok).
   Katmanlar: uğultu (drone) + rüzgâr + uzak müzik kutusu + gerilim tonu. Olaylar: sürtünme, tık, kalp, fısıltı, mum, çığlık. */
(function () {
  const S = {};
  let ctx = null, ana, yanki, kuru, gerilimG, drFiltre, surtG, surtF, muzikZaman = 0, kalpZaman = 0, gerilim = 0, acik = true, tikla = 0;
  const NOTALAR = [440, 523.25, 659.25, 622.25, 493.88, 392, 466.16, 349.23];

  function gurultu(sn, kahve) {
    const b = ctx.createBuffer(1, ctx.sampleRate * sn, ctx.sampleRate), d = b.getChannelData(0);
    let son = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (kahve) { son = (son + 0.02 * w) / 1.02; d[i] = son * 3.5; } else d[i] = w; }
    return b;
  }
  function yankiYap() {
    const sn = 3.2, b = ctx.createBuffer(2, ctx.sampleRate * sn, ctx.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.6); }
    const c = ctx.createConvolver(); c.buffer = b; return c;
  }
  function dongu(buf) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; return s; }

  S.baslat = function () {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const komp = ctx.createDynamicsCompressor(); komp.threshold.value = -16; komp.ratio.value = 6;
    ana = ctx.createGain(); ana.gain.value = acik ? 0 : 0; ana.connect(komp); komp.connect(ctx.destination);
    ana.gain.linearRampToValueAtTime(acik ? 0.85 : 0, ctx.currentTime + 3);
    yanki = yankiYap(); const yG = ctx.createGain(); yG.gain.value = 0.55; yanki.connect(yG); yG.connect(ana);
    kuru = ctx.createGain(); kuru.gain.value = 1; kuru.connect(ana);

    // Uğultu
    drFiltre = ctx.createBiquadFilter(); drFiltre.type = "lowpass"; drFiltre.frequency.value = 200; drFiltre.Q.value = 7;
    const drG = ctx.createGain(); drG.gain.value = 0.11; drFiltre.connect(drG); drG.connect(kuru); drG.connect(yanki);
    [55, 55.38, 82.6].forEach((f, i) => { const o = ctx.createOscillator(); o.type = i === 2 ? "triangle" : "sawtooth"; o.frequency.value = f; const g = ctx.createGain(); g.gain.value = i === 2 ? 0.35 : 0.5; o.connect(g); g.connect(drFiltre); o.start(); });
    const alt = ctx.createOscillator(); alt.frequency.value = 27.5; const altG = ctx.createGain(); altG.gain.value = 0.18; alt.connect(altG); altG.connect(kuru); alt.start();
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.06; const lfoG = ctx.createGain(); lfoG.gain.value = 110; lfo.connect(lfoG); lfoG.connect(drFiltre.frequency); lfo.start();
    // Gerilim: yarım ton yukarıda titreyen ses
    gerilimG = ctx.createGain(); gerilimG.gain.value = 0; gerilimG.connect(kuru); gerilimG.connect(yanki);
    [58.27, 116.54 * 1.003].forEach((f) => { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; const fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = 500; const t = ctx.createOscillator(); t.frequency.value = 5.3; const tg = ctx.createGain(); tg.gain.value = 3; t.connect(tg); tg.connect(o.frequency); t.start(); o.connect(fl); fl.connect(gerilimG); o.start(); });
    // Rüzgâr
    const r = dongu(gurultu(6, true)), rF = ctx.createBiquadFilter(); rF.type = "bandpass"; rF.frequency.value = 420; rF.Q.value = 0.8;
    const rG = ctx.createGain(); rG.gain.value = 0.07; const rL = ctx.createOscillator(); rL.frequency.value = 0.045; const rLG = ctx.createGain(); rLG.gain.value = 260;
    rL.connect(rLG); rLG.connect(rF.frequency); rL.start(); r.connect(rF); rF.connect(rG); rG.connect(kuru); r.start();
    // Planşet sürtünmesi (hızla açılır)
    const s = dongu(gurultu(2, false)); surtF = ctx.createBiquadFilter(); surtF.type = "bandpass"; surtF.frequency.value = 1500; surtF.Q.value = 1.3;
    surtG = ctx.createGain(); surtG.gain.value = 0; s.connect(surtF); surtF.connect(surtG); surtG.connect(kuru); s.start();
    muzikZaman = ctx.currentTime + 4; kalpZaman = ctx.currentTime + 2;
    setInterval(zamanla, 200);
  };

  function nota(f, t, sure, ses, tip) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tip || "triangle"; o.frequency.value = f;
    o.detune.value = (Math.random() - 0.5) * 18 + gerilim * -30;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g); g.connect(yanki); const k = ctx.createGain(); k.gain.value = 0.35; g.connect(k); k.connect(kuru); o.start(t); o.stop(t + sure + 0.05);
  }
  function zamanla() {
    if (!ctx) return; const t = ctx.currentTime;
    // Uzak müzik kutusu: yavaş, tekinsiz, biraz akortsuz
    if (t > muzikZaman) {
      const n = 3 + Math.floor(Math.random() * 4); let z = t + 0.05;
      for (let i = 0; i < n; i++) { const f = NOTALAR[Math.floor(Math.random() * NOTALAR.length)] * (Math.random() < 0.3 ? 2 : 1); nota(f, z, 2.4, 0.045, "triangle"); nota(f * 2.01, z, 1.2, 0.012, "sine"); z += 0.55 + Math.random() * 0.5 + gerilim * 0.3; }
      muzikZaman = z + 5 + Math.random() * 9 - gerilim * 3;
    }
    // Kalp: gerilim yükseldikçe
    if (gerilim > 0.45 && t > kalpZaman) { kalp(t, 0.18 + gerilim * 0.25); kalpZaman = t + 1.25 - gerilim * 0.6; }
    drFiltre.frequency.setTargetAtTime(190 + gerilim * 420, t, 1.5);
    gerilimG.gain.setTargetAtTime(gerilim * gerilim * 0.07, t, 1.2);
  }
  function kalp(t, ses) {
    [0, 0.24].forEach((d, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(62, t + d); o.frequency.exponentialRampToValueAtTime(34, t + d + 0.18);
      g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(ses * (i ? 0.7 : 1), t + d + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.22); o.connect(g); g.connect(kuru); o.start(t + d); o.stop(t + d + 0.3); });
  }
  function patlama(t, sure, ses, frek, q, hedef) {
    const s = ctx.createBufferSource(); s.buffer = gurultu(sure + 0.1, false); const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = frek; f.Q.value = q || 1;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(ses, t + sure * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    s.connect(f); f.connect(g); g.connect(hedef || kuru); s.start(t); s.stop(t + sure + 0.1); return f;
  }

  /* ---------- Hayalet avı sesleri ---------- */
  function panli(pan, yankiOran) {
    const g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) { p.pan.value = Math.max(-1, Math.min(1, pan || 0)); g.connect(p); p.connect(kuru); } else g.connect(kuru);
    const y = ctx.createGain(); y.gain.value = yankiOran == null ? 0.3 : yankiOran; g.connect(y); y.connect(yanki);
    return g;
  }
  // Ağır ayak sesi: tok vuruş + kısa, kısılmış gürültü. ses 0..1 (uzaklık), yankiOran uzakta artar.
  S.adim = (ses, pan, yankiOran) => {
    if (!ctx) return; const t = ctx.currentTime, h = panli(pan, yankiOran), v = Math.max(0.02, Math.min(1, ses));
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(95 + Math.random() * 15, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.55 * v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(g); g.connect(h); o.start(t); o.stop(t + 0.22);
    patlama(t, 0.07, 0.22 * v, 320 + Math.random() * 120, 1.2, h);
    patlama(t + 0.02, 0.05, 0.06 * v, 1900, 2, h);
  };
  // Seni gördü: keskin, akortsuz vuruş
  S.gordu = () => { if (!ctx) return; const t = ctx.currentTime; [233, 247, 466].forEach((f) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = f; g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(g); g.connect(kuru); g.connect(yanki); o.start(t); o.stop(t + 1); }); kalp(t, 0.5); };
  // Deogen: hırıltılı ağır nefes (3 nefes)
  S.nefes = () => { if (!ctx) return; const t = ctx.currentTime; for (let i = 0; i < 3; i++) { const z = t + i * 1.6; patlama(z, 0.9, 0.32, 260, 1.4); patlama(z + 0.95, 0.6, 0.2, 180, 1.8); } };
  // Banshee: uzaktan gelen feryat
  S.feryat = () => {
    if (!ctx) return; const t = ctx.currentTime, h = panli(Math.random() < 0.5 ? -0.6 : 0.6, 0.8);
    const o = ctx.createOscillator(), g = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain(); o.type = "triangle";
    o.frequency.setValueAtTime(620, t); o.frequency.linearRampToValueAtTime(1180, t + 0.5); o.frequency.exponentialRampToValueAtTime(520, t + 2.2);
    v.frequency.value = 6.5; vg.gain.value = 28; v.connect(vg); vg.connect(o.frequency); v.start(t); v.stop(t + 2.4);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.3); g.gain.linearRampToValueAtTime(0, t + 2.3); o.connect(g); g.connect(h); o.start(t); o.stop(t + 2.4);
  };
  // Kapı çarpması, eşya düşmesi, ampul patlaması, radyo cızırtısı, hırlama, ikinci (uzak) tık
  S.kapiCarp = (pan) => { if (!ctx) return; const t = ctx.currentTime, h = panli(pan || 0, 0.6); kalp(t, 0.9); patlama(t, 0.25, 0.5, 220, 0.8, h); patlama(t + 0.02, 0.1, 0.25, 1400, 1, h); };
  S.dusme = (pan) => { if (!ctx) return; const t = ctx.currentTime, h = panli(pan || 0, 0.4); patlama(t, 0.12, 0.3, 700 + Math.random() * 900, 1.5, h); };
  S.ampul = () => { if (!ctx) return; const t = ctx.currentTime; patlama(t, 0.08, 0.45, 3800, 0.8); for (let i = 0; i < 5; i++) patlama(t + 0.08 + i * 0.07, 0.04, 0.08, 5000 + Math.random() * 3000, 4); };
  S.radyo = (sn, guc) => { if (!ctx) return; const t = ctx.currentTime; for (let z = 0; z < (sn || 1.5); z += 0.09) patlama(t + z, 0.08, (guc || 0.12) * (0.4 + Math.random() * 0.6), 2400 + Math.random() * 1800, 0.6); };
  S.hirlama = () => {
    if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(), tr = ctx.createOscillator(), tg = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(52, t + 1.4); tr.frequency.value = 17; tg.gain.value = 0.5;
    const am = ctx.createGain(); am.gain.value = 0.5; tr.connect(tg); tg.connect(am.gain); f.type = "lowpass"; f.frequency.value = 600;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.2); g.gain.linearRampToValueAtTime(0, t + 1.5);
    o.connect(f); f.connect(am); am.connect(g); g.connect(kuru); g.connect(yanki); o.start(t); o.stop(t + 1.6); tr.start(t); tr.stop(t + 1.6);
  };
  S.uzakTik = (pan) => { if (!ctx) return; const t = ctx.currentTime, h = panli(pan, 0.9); patlama(t, 0.06, 0.12, 1600, 2, h); kalp(t, 0.12); };
  S.flas = () => { if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(2400, t); o.frequency.exponentialRampToValueAtTime(5200, t + 0.5); g.gain.setValueAtTime(0.03, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); o.connect(g); g.connect(kuru); o.start(t); o.stop(t + 0.6); patlama(t + 0.5, 0.05, 0.2, 2000, 1); };

  // Ortam: uzak gök gürültüsü (alçak, yavaş açılan kahverengi gürültü) ve evin ahşabının çatırdaması.
  S.gok = () => {
    if (!ctx) return; const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = gurultu(4.5, true);
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(140, t); f.frequency.linearRampToValueAtTime(70, t + 4);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.25); g.gain.linearRampToValueAtTime(0.32, t + 1.2); g.gain.linearRampToValueAtTime(0.42, t + 1.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);
    s.connect(f); f.connect(g); g.connect(kuru); g.connect(yanki); s.start(t); s.stop(t + 4.5);
  };
  S.catirti = (pan) => { if (!ctx) return; const t = ctx.currentTime, h = panli(pan || 0, 0.7); [0, 0.11, 0.19].forEach((d, i) => patlama(t + d, 0.05, 0.09 - i * 0.02, 520 + i * 160, 3, h)); };
  S.gerilim = (v) => { gerilim = Math.max(0, Math.min(1, v)); };
  S.surtunme = (hiz) => { if (!ctx) return; surtG.gain.setTargetAtTime(Math.min(0.11, hiz * 0.06), ctx.currentTime, 0.04); surtF.frequency.setTargetAtTime(1100 + hiz * 700, ctx.currentTime, 0.05); };
  S.tik = () => {
    if (!ctx) return; const t = ctx.currentTime, now = performance.now(); if (now - tikla < 60) return; tikla = now;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.08);
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.connect(g); g.connect(kuru); g.connect(yanki); o.start(t); o.stop(t + 0.15);
    patlama(t, 0.05, 0.12, 2600, 2);
  };
  S.fisilti = () => {
    if (!ctx) return; const t = ctx.currentTime, p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const hedef = ctx.createGain(); hedef.gain.value = 0.9; if (p) { p.pan.value = Math.random() < 0.5 ? -0.85 : 0.85; hedef.connect(p); p.connect(kuru); p.connect(yanki); } else { hedef.connect(kuru); }
    let z = t; const n = 5 + Math.floor(Math.random() * 6);
    for (let i = 0; i < n; i++) { const d = 0.08 + Math.random() * 0.18; [700, 1250, 2700].forEach((f, j) => patlama(z, d, [0.09, 0.07, 0.04][j], f * (0.9 + Math.random() * 0.25), 6, hedef)); z += d * 0.8 + Math.random() * 0.06; }
  };
  S.mum = () => { if (!ctx) return; patlama(ctx.currentTime, 0.45, 0.16, 3200, 0.7); };
  S.gicirti = () => {
    if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.setValueAtTime(110, t); o.frequency.linearRampToValueAtTime(170, t + 0.9); o.frequency.linearRampToValueAtTime(95, t + 1.6);
    const tr = ctx.createOscillator(); tr.frequency.value = 23; const tg = ctx.createGain(); tg.gain.value = 30; tr.connect(tg); tg.connect(o.frequency); tr.start(t); tr.stop(t + 1.7);
    f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.1, t + 0.2); g.gain.linearRampToValueAtTime(0, t + 1.65);
    o.connect(f); f.connect(g); g.connect(kuru); g.connect(yanki); o.start(t); o.stop(t + 1.7);
  };
  S.vurus = () => { if (!ctx) return; const t = ctx.currentTime; [0, 0.35, 0.7].forEach((d) => { kalp(t + d, 0.5); patlama(t + d, 0.09, 0.12, 400, 1.5); }); };
  // Ani korku: yükselen akortsuz küme + gürültü, sonra kesilir. Ses seviyesi sınırlı.
  S.cigilik = (sert) => {
    if (!ctx) return; const t = ctx.currentTime, sure = sert ? 1.6 : 1.1;
    [311, 329.6, 349.2, 466.2, 698.5].forEach((f) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(f * 0.5, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + sure);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(sert ? 0.06 : 0.035, t + sure * 0.85); g.gain.linearRampToValueAtTime(0, t + sure + 0.05); o.connect(g); g.connect(kuru); g.connect(yanki); o.start(t); o.stop(t + sure + 0.1); });
    patlama(t, sure, sert ? 0.35 : 0.2, 1800, 0.5);
  };
  S.sessizlik = (sn) => { if (!ctx || !acik) return; const t = ctx.currentTime; ana.gain.cancelScheduledValues(t); ana.gain.setValueAtTime(ana.gain.value, t); ana.gain.linearRampToValueAtTime(0.12, t + 0.3); ana.gain.linearRampToValueAtTime(0.85, t + sn); };
  S.ac = (v) => { acik = v; try { localStorage.setItem("ouija_ses", v ? "1" : "0"); } catch (e) {} if (ctx) ana.gain.setTargetAtTime(v ? 0.85 : 0, ctx.currentTime, 0.2); };
  S.acikMi = () => acik;
  try { acik = localStorage.getItem("ouija_ses") !== "0"; } catch (e) {}
  window.OuijaSes = S;
})();

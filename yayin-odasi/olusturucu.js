/* OTOMATİK KOPYA (yayin-odasi/kopyala.mjs) — kaynak: D:/AI-Tools/yayin-odasi/olusturucu.html. Elle değiştirme, kaynağı değiştirip yeniden kopyala. */
const YK = window.YOKarakter;
const ANAHTAR = 'yo_karakter_v1';
let g = YK.dogrula(JSON.parse(localStorage.getItem(ANAHTAR) || 'null') || YK.VARSAYILAN);
let gecmis = [];
let anim = 'bekle', yon = 1;
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------ kilitler
// Sitede kayit.js doldurur: window.YO_KILIT = { kilitli:{alan:[id...]}, acik:Set|[...]|"hepsi" } ve document'a "yo-kilit" olayı atar.
// YO_KILIT yoksa (giriş yok): kilitli parçaların hepsi kapalı.
function kilitliMi(alan, id) {
  const K = window.YO_KILIT;
  if (K && K.kilitli && K.kilitli[alan]) return K.kilitli[alan].includes(id);
  const sec = (YK.SECENEK[alan] || []).find(x => x[0] === id);
  return !!(sec && sec[2]);
}
function acikMi(alan, id) {
  if (!kilitliMi(alan, id)) return true;
  const K = window.YO_KILIT; if (!K) return false;
  if (K.acik === 'hepsi') return true;
  const a = K.acik, anahtar = alan + ':' + id;
  return a instanceof Set ? a.has(anahtar) : Array.isArray(a) ? a.includes(anahtar) : false;
}
const parcaAdi = (alan, id) => ((YK.SECENEK[alan] || []).find(x => x[0] === id) || [id, id])[1];
const odulMetni = (alan, id) => ((YK.SECENEK[alan] || []).find(x => x[0] === id) || [])[3] || null;   // satılmaz, kazanılır
// Kayıttan önce açılmamış kilitli parçaları varsayılana çevirir (sunucu zaten reddeder)
function kilitTemizle() {
  const cikan = [];
  for (const alan of Object.keys(YK.SECENEK)) if (!acikMi(alan, g[alan])) { cikan.push(parcaAdi(alan, g[alan])); g[alan] = YK.VARSAYILAN[alan]; }
  if (cikan.length) { g = YK.dogrula(g); yenile(); bildir('🔒 Kilitli parçalar çıkarıldı: ' + cikan.join(', ')); }
  return cikan;
}
document.addEventListener('yo-kilit', () => { panelKur(); });

// ------------------------------------------------ sekmeler
const SEKMELER = [
  { id: 'set', ad: '★ Setler', set: true, aciklama: 'Tek tıkla komple takım. Ten, saç ve gözün değişmez.' },
  { id: 'ten', ad: 'Ten & Göz', renkler: [['ten', 'Ten', YK.PALET.ten], ['goz', 'Göz', YK.PALET.goz]], aciklama: 'İstediğin tonu seç ya da renk kodunu yaz.' },
  { id: 'sac', ad: 'Saç', alan: 'sac', renkler: [['sacR', 'Saç rengi', YK.PALET.sac]] },
  { id: 'yuz', ad: 'Yüz', alan: 'yuz', aciklama: 'Sakal ve bıyık saç renginde olur.' },
  { id: 'ust', ad: 'Üst', alan: 'ust', renkler: [['ustR', 'Ana renk', YK.PALET.kiyafet], ['ust2R', 'Detay', YK.PALET.kiyafet]] },
  { id: 'alt', ad: 'Alt', alan: 'alt', renkler: [['altR', 'Renk', YK.PALET.kiyafet]] },
  { id: 'ayak', ad: 'Ayakkabı', alan: 'ayak', renkler: [['ayakR', 'Renk', ['#e9eef5', '#16131c', '#3a2a22', '#d8384c', '#36e5d3', '#f2b232', '#3a6ff0']]] },
  { id: 'sapka', ad: 'Şapka', alan: 'sapka', renkler: [['sapkaR', 'Renk', YK.PALET.kiyafet]] },
  { id: 'gozluk', ad: 'Gözlük', alan: 'gozluk', renkler: [['gozlukR', 'Çerçeve', ['#20263a', '#d8384c', '#f2b232', '#f2f5f7', '#3a6ff0', '#36e5d3']]] },
  { id: 'boyun', ad: 'Boyun', alan: 'boyun', renkler: [['boyunR', 'Renk', ['#ffc83d', '#d9dbe6', '#d8384c', '#36e5d3', '#3a6ff0', '#16131c']]] },
  { id: 'sirt', ad: 'Sırt', alan: 'sirt', renkler: [['sirtR', 'Renk', YK.PALET.kiyafet]] },
  { id: 'el', ad: 'Elde', alan: 'el', aciklama: 'Asa, kılıç, kepçe… Elinde ne taşısın?' },
  { id: 'silah', ad: '⚔ Düello', alan: 'silah', aciklama: 'Düello silahın. Kampta görünmez, sadece düelloda eline alırsın. Güç vermez, tamamen şekil 😄' },
];
let aktif = new URLSearchParams(location.search).get('sekme') || localStorage.getItem('yo_sekme') || 'set';
const sekmeDiv = document.getElementById('sekmeler'), panel = document.getElementById('panel');
SEKMELER.forEach(s => {
  const b = document.createElement('button'); b.className = 'sekme' + (s.set ? ' set' : ''); b.setAttribute('role', 'tab'); b.textContent = s.ad; b.dataset.id = s.id;
  b.onclick = () => { aktif = s.id; localStorage.setItem('yo_sekme', aktif); panelKur(); };
  sekmeDiv.append(b);
});

function kucukResim(cnv, gg, poz = {}) {
  const ctx = cnv.getContext('2d'); ctx.clearRect(0, 0, cnv.width, cnv.height);
  YK.kare(gg, poz).yaz(ctx, Math.floor((cnv.width - 32) / 2), cnv.height - 32);
}

let panelYenile = () => {};
function panelKur() {
  [...sekmeDiv.children].forEach(b => b.setAttribute('aria-selected', b.dataset.id === aktif));
  const s = SEKMELER.find(x => x.id === aktif) || SEKMELER[0];
  panel.innerHTML = `<h2>${s.ad.replace('★ ', '')}</h2>` + `<p class="aciklama">${s.aciklama || ''}</p>`;
  const yenileyiciler = [];
  if (s.renkler) {
    const r = document.createElement('div'); r.className = 'renkler';
    s.renkler.forEach(([alan, etiket, oneri]) => r.append(renkSatiri(alan, etiket, oneri, yenileyiciler)));
    panel.append(r);
  }
  if (s.set) {
    const d = document.createElement('div'); d.className = 'setler';
    Object.entries(YK.SET).forEach(([ad, parcalar]) => {
      const b = document.createElement('button'); b.className = 'set-kart';
      const c = document.createElement('canvas'); c.width = 40; c.height = 40;
      b.append(c); b.insertAdjacentHTML('beforeend', `<b>${ad}</b><small>${Object.keys(parcalar).filter(k => !k.endsWith('R')).length} parça</small>`);
      b.onclick = () => {
        const kapali = Object.entries(parcalar).filter(([a, v]) => YK.SECENEK[a] && !acikMi(a, v)).map(([a, v]) => parcaAdi(a, v));
        if (kapali.length) { bildir('🔒 Kilitli: ' + kapali.join(', ')); return; }
        degistir({ ...parcalar }); bildir(ad + ' seti giyildi!');
      };
      d.append(b);
      yenileyiciler.push(() => {
        kucukResim(c, { ...g, ...parcalar }, YK.ANIM.sevin[1]);
        const kapali = Object.entries(parcalar).some(([a, v]) => YK.SECENEK[a] && !acikMi(a, v));
        b.classList.toggle('kapali', kapali);
        let rozet = b.querySelector('.kilit');
        if (kapali && !rozet) b.insertAdjacentHTML('beforeend', '<span class="kilit etiket">🔒</span>');
        if (!kapali && rozet) rozet.remove();
      });
    });
    panel.append(d);
  }
  if (s.alan) {
    const d = document.createElement('div'); d.className = 'slotlar';
    YK.SECENEK[s.alan].forEach(([id, ad, kilit]) => {
      const b = document.createElement('button'); b.className = 'slot' + (kilit ? ' kilitli' : '');
      const c = document.createElement('canvas'); c.width = 36; c.height = 36;
      b.append(c); b.insertAdjacentHTML('beforeend', `<span>${ad}</span>`);
      b.onclick = () => {
        if (!acikMi(s.alan, id)) { const od = odulMetni(s.alan, id); bildir(od ? '🏆 Ödül: ' + od + ' verilir, satılmaz' : '🔒 Kilitli: DavCoin dükkânından ya da rozetle açılır'); return; }
        degistir({ [s.alan]: id });
        if (s.alan === 'silah') animSec('duello');
      };
      d.append(b);
      yenileyiciler.push(() => {
        if (s.alan === 'silah') { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); YK.kare({ ...g, silah: id }, YK.DUELLO.zafer).yaz(x, Math.floor((c.width - 56) / 2), c.height - 32); }
        else kucukResim(c, { ...g, [s.alan]: id }, s.alan === 'el' ? YK.ANIM.sevin[1] : {});
        b.setAttribute('aria-pressed', g[s.alan] === id);
        const kl = kilitliMi(s.alan, id), ac = acikMi(s.alan, id);
        b.classList.toggle('kilitli', kl); b.classList.toggle('kapali', kl && !ac); b.classList.toggle('acildi', kl && ac);
        b.setAttribute('aria-disabled', kl && !ac);
        let rozet = b.querySelector('.kilit');
        if (kl && !rozet) { b.insertAdjacentHTML('beforeend', '<span class="kilit etiket"></span>'); rozet = b.querySelector('.kilit'); }
        if (!kl && rozet) rozet.remove();
        const od = odulMetni(s.alan, id);
        if (rozet) { rozet.textContent = od ? '🏆' : (ac ? '🔓' : '🔒'); rozet.title = od ? 'Ödül: ' + od + (ac ? ' (kazandın!)' : '') : (ac ? 'Açtın, senin' : 'Kilitli: DavCoin dükkânından ya da rozetle açılır'); }
        b.classList.toggle('odul', !!od);
        if (od && !b.querySelector('.odul-yazi')) b.insertAdjacentHTML('beforeend', `<small class="odul-yazi">🏆 ${od}</small>`);
      });
    });
    panel.append(d);
  }
  panelYenile = () => yenileyiciler.forEach(f => f());
  panelYenile();
}

// renk satırı: büyük seçici + hex kodu + öneriler (kısıt değil) + son kullanılanlar
function renkSatiri(alan, etiket, oneri, yenileyiciler) {
  const d = document.createElement('div'); d.className = 'renk-satir';
  d.innerHTML = `<b>${etiket}</b>`;
  const secici = document.createElement('input'); secici.type = 'color'; secici.className = 'renk-kutu'; secici.title = 'Renk seç';
  const hex = document.createElement('input'); hex.className = 'hex'; hex.maxLength = 7; hex.spellcheck = false; hex.setAttribute('aria-label', etiket + ' renk kodu');
  secici.oninput = () => degistir({ [alan]: secici.value }, true);
  secici.onchange = () => sonKullan(secici.value);
  hex.oninput = () => {
    let v = hex.value.trim(); if (!v.startsWith('#')) v = '#' + v;
    if (/^#[0-9a-fA-F]{3}$/.test(v)) v = '#' + v.slice(1).split('').map(x => x + x).join('');
    const ok = /^#[0-9a-fA-F]{6}$/.test(v); hex.classList.toggle('hata', !ok);
    if (ok) { degistir({ [alan]: v.toLowerCase() }, true); sonKullan(v.toLowerCase()); }
  };
  const o = document.createElement('div'); o.className = 'oneri';
  const swYap = (renkler, yazi) => { if (!renkler.length) return; o.insertAdjacentHTML('beforeend', `<small>${yazi}</small>`); renkler.forEach(p => { const s = document.createElement('button'); s.className = 'sw'; s.style.background = p; s.title = p; s.onclick = () => degistir({ [alan]: p }); o.append(s); }); };
  swYap(oneri, 'öneri');
  swYap(sonKullanilan().filter(x => !oneri.includes(x)).slice(0, 6), '· son');
  d.append(secici, hex, o);
  yenileyiciler.push(() => { secici.value = g[alan]; if (document.activeElement !== hex) { hex.value = g[alan]; hex.classList.remove('hata'); } });
  return d;
}
const sonKullanilan = () => { try { return JSON.parse(localStorage.getItem('yo_son_renk') || '[]'); } catch { return []; } };
function sonKullan(r) { const l = [r, ...sonKullanilan().filter(x => x !== r)].slice(0, 8); localStorage.setItem('yo_son_renk', JSON.stringify(l)); }

// ------------------------------------------------ durum
let sonGecmis = 0;
function degistir(parca, sessiz = false) {
  const now = Date.now();
  if (!sessiz || now - sonGecmis > 1200) { gecmis.push(JSON.stringify(g)); if (gecmis.length > 40) gecmis.shift(); sonGecmis = now; }
  g = YK.dogrula({ ...g, ...parca });
  yenile();
}
function yenile() {
  const metin = JSON.stringify(g);
  document.getElementById('json').textContent = metin;
  document.getElementById('boyut').textContent = `· ${new Blob([metin]).size} bayt`;
  sheetC = YK.sheet(g);
  panelYenile();
  localStorage.setItem(ANAHTAR, metin);   // taslak hemen saklanır; "Kaydet" siteye bağlanınca Kick hesabına yazacak
}
function bildir(yazi) { const b = document.getElementById('bildirim'); b.textContent = yazi; b.classList.add('goster'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('goster'), 1600); }

document.getElementById('bRastgele').onclick = () => { degistir(YK.rastgele(false, null, acikMi)); bildir('Zar atıldı!'); };
// Kaydetmeden önce kilit kontrolü (kayıt satırının kendisi sitede yamalandığı için ayrı dinleyici, yakalama evresinde önce çalışır)
document.getElementById('bKaydet').addEventListener('click', kilitTemizle, true);
document.getElementById('bUcretsiz').onclick = () => degistir(YK.rastgele(true));
document.getElementById('bGeri').onclick = () => { const s = gecmis.pop(); if (s) { g = YK.dogrula(JSON.parse(s)); yenile(); } };
document.getElementById('bKaydet').onclick = () => (window.YO_KAYDET ? window.YO_KAYDET(g, bildir) : (localStorage.setItem(ANAHTAR, JSON.stringify(g)), bildir('Kaydedildi ✓ (şimdilik bu tarayıcıda)')));
document.getElementById('bKopya').onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(g)); bildir('Kopyalandı'); } catch {} };

// animasyon düğmeleri
const AD = { bekle: 'Bekle', yuru: 'Yürü', sevin: 'Zıpla', uyu: 'Uyu', tekayak: 'Mola', duello: '⚔ Düello' };
const animDiv = document.getElementById('animDugme');
function animSec(id) { anim = id; [...animDiv.children].forEach(x => x.classList.toggle('aktif', x.dataset.a === id)); }
Object.entries(AD).forEach(([id, yazi]) => {
  const b = document.createElement('button'); b.className = 'btn' + (id === anim ? ' aktif' : ''); b.textContent = yazi; b.dataset.a = id;
  b.onclick = () => animSec(id);
  animDiv.append(b);
});
const yb = document.createElement('button'); yb.className = 'btn'; yb.textContent = '↔'; yb.title = 'Yön çevir'; yb.onclick = () => yon *= -1; animDiv.append(yb);

// ------------------------------------------------ mini sahne: kamp ateşi başında karakter
const sahne = document.getElementById('sahne').getContext('2d');
const efekt = new Image(); efekt.src = 'yayin-odasi/sprites/efektler.png';
const SIRA_I = { bekle: 0, yuru: 1, sevin: 2, otur: 3, uyu: 4, tekayak: 5 };
const HIZ = { bekle: 450, yuru: 140, sevin: 110, uyu: 900, tekayak: 520 };
const yildiz = Array.from({ length: 26 }, (_, i) => [(i * 47) % 120, (i * 29) % 46, i % 5 === 0]);
let sheetC = null, son = 0;
function sahneCiz(now) {
  const c = sahne; c.imageSmoothingEnabled = false;
  const gr = c.createLinearGradient(0, 0, 0, 90); gr.addColorStop(0, '#070912'); gr.addColorStop(1, '#1a1236');
  c.fillStyle = gr; c.fillRect(0, 0, 120, 90);
  for (const [x, y, n] of yildiz) { c.fillStyle = n ? '#36e5d3' : ((Math.floor(now / 700) + x) % 7 ? '#5a6690' : '#ffffff'); c.fillRect(x, y, 1, 1); }
  c.fillStyle = '#0f1a2a'; for (let x = 0; x < 120; x++) { const y = 52 + Math.round(Math.sin(x / 13) * 2 + Math.sin(x / 5)); c.fillRect(x, y, 1, 90 - y); }
  c.fillStyle = '#16213a'; c.fillRect(0, 66, 120, 24); c.fillStyle = '#1f2c48'; c.fillRect(0, 66, 120, 1);
  for (let i = 0; i < 18; i++) { c.fillStyle = i % 4 ? '#1c2944' : '#1f9e93'; c.fillRect((i * 37) % 118, 70 + (i * 7) % 18, 2, 1); }
  const isik = c.createRadialGradient(22, 74, 2, 22, 74, 46); isik.addColorStop(0, 'rgba(255,140,60,.35)'); isik.addColorStop(1, 'rgba(255,140,60,0)');
  c.fillStyle = isik; c.fillRect(0, 30, 80, 60);
  if (efekt.complete && efekt.naturalWidth && window.YO_META) { const e = YO_META.efekt.ates, f = azHareket ? 0 : Math.floor(now / 140) % e.n; c.drawImage(efekt, e.x + f * e.w, e.y, e.w, e.h, 6, 50, e.w, e.h); }
  if (!sheetC) return;
  if (anim === 'duello') {   // gösteri: hazır → kaldır → vur → hazır → zafer
    const D = ['hazir', 'hazir2', 'hazir', 'kaldir', 'vur', 'vur', 'hazir', 'hazir2', 'zafer', 'zafer2', 'zafer', 'zafer2'];
    const ad = azHareket ? 'zafer' : D[Math.floor(now / 230) % D.length], i = YK.DUELLO_SIRA.indexOf(ad), dc = YK.duelloSheet(g);
    const x = 58, y = 80 - 31;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 9, 80, 14, 2);
    c.save(); if (yon < 0) { c.translate(x + 44, y); c.scale(-1, 1); c.drawImage(dc, i * 56, 0, 56, 32, 0, 0, 56, 32); }
    else c.drawImage(dc, i * 56, 0, 56, 32, x - 12, y, 56, 32);
    c.restore(); return;
  }
  const a = anim, n = YK.ANIM[a].length;
  const fr = azHareket ? 0 : Math.floor(now / HIZ[a]) % n;
  const dy = a === 'sevin' && !azHareket ? YK.SEVIN_DY[fr] : 0;
  const x = 58, y = 80 - 31 + dy;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 9, 80, 14, 2);
  c.save(); if (yon < 0) { c.translate(x + 32, y); c.scale(-1, 1); c.drawImage(sheetC, fr * 32, SIRA_I[a] * 32, 32, 32, 0, 0, 32, 32); }
  else c.drawImage(sheetC, fr * 32, SIRA_I[a] * 32, 32, 32, x, y, 32, 32);
  c.restore();
  if (a === 'uyu' && efekt.complete && efekt.naturalWidth) { const e = YO_META.efekt.zzz, f = Math.floor(now / 600) % e.n; c.drawImage(efekt, e.x + f * e.w, e.y, e.w, e.h, x + 20, y - 6, e.w, e.h); }
}
function dongu(now) { requestAnimationFrame(dongu); if (document.hidden || now - son < 33) return; son = now; sahneCiz(now); }

yenile(); panelKur(); sahneCiz(performance.now());
efekt.onload = () => sahneCiz(performance.now());
requestAnimationFrame(dongu);

// --- Site kancası (yayin-odasi/kayit.js): sunucudaki karakteri editöre koy / editördekini al
window.YO_EDITOR = { al: () => g, koy: (x) => { g = YK.dogrula(x); yenile(); }, bildir };

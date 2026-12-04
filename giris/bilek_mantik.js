// Bilek güreşi kuralları (v2). Sunucu (bilek.js), testler ve istemci (js/bilek.js, aynı sayılar) kullanır.
//
// Kol fiziği: x ∈ [-100, 100] (+ oyuncu 0 kazanıyor), v hız (birim/sn). Vuruş hıza itki ekler, hız sönümlenir.
//   Böylece kol zıplamaz, akar; iki taraf aynı anda iterse güçler çarpışır.
// Çark: iğne döner, hedef dilime gelince vurulur. Gecikme payı: vuruş anından TOLERANS ms geriye kadar en iyi sonuç sayılır
//   (ekran ve parmak gecikmesi: göz iğneyi hep biraz geriden görür).
// Çarklar tohumlu rastgele sayıyla üretilir (cark.s = üreteç durumu): istemci bir sonraki çarkı sunucuyla AYNI hesaplar,
//   vuruşu sunucu cevabını beklemeden gösterebilir.
export const BG = Object.freeze({
  P0: 1800, Pmin: 950, hizlan: 0.96,   // iğnenin bir tur süresi (ms)
  iyi: 76, sup: 42, muk: 18,            // 3 kademe hedef dilim genişlikleri (derece): iyi ⊃ süper ⊃ mükemmel
  tolerans: 80,                         // geriye dönük gecikme payı (ms)
  itMuk: 100, itSup: 72, itIyi: 50, itIska: 30,   // itki (hıza eklenir)
  kombo: 0.12, komboMax: 5,             // her seri vuruş itkiyi %12 artırır (en çok 5 seri = %60)
  direnis: 1.3, direnisEsik: 60,        // masaya 60'tan fazla yaklaşan tarafın itkisi ×1.3 (son direniş)
  sonum: 2.5,                           // hız sönümü (1/sn)
  ceza: 600, minAra: 150, gecikme: 500, // ıska sonrası bekleme, iki vuruş arası en az, istemci süresine izin verilen geri kayma
  bosTur: 2, kazan: 2, ara: 3000,       // iğne kaç tur boşa dönerse ıska; kaç tur alan kazanır; turlar arası
  tavan: 100,
});

// mulberry32: 32 bit durumlu küçük üreteç
export function rng(s) {
  let d = s >>> 0;
  const f = () => { d = (d + 0x6D2B79F5) >>> 0; let t = d; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.durum = () => d;
  return f;
}

const aci360 = (a) => ((a % 360) + 360) % 360;
export const aciFark = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
export const igneAci = (k, e) => aci360(k.a0 + k.yon * 360 * e / k.P);

// Yeni çark. onceki yoksa tohum ile başlar. Her çağrı üreteçten tam 3 sayı çeker.
export function yeniCark(onceki, e, tohum) {
  const r = rng(onceki ? onceki.s : tohum);
  const r1 = r(), r2 = r(), r3 = r();
  const a0 = onceki ? Math.round(igneAci(onceki, e)) : Math.floor(r1 * 360);
  const P = onceki ? Math.max(BG.Pmin, Math.round(onceki.P * BG.hizlan)) : BG.P0;
  const yon = onceki ? (r2 < 0.3 ? -onceki.yon : onceki.yon) : (r2 < 0.5 ? 1 : -1);
  const c = Math.round(aci360(a0 + yon * (110 + r3 * 190)));
  return { a0, P, yon, c, s: r.durum() };
}

const tekSonuc = (k, e) => { const d = aciFark(igneAci(k, e), k.c); return d <= BG.muk / 2 ? "muk" : d <= BG.sup / 2 ? "sup" : d <= BG.iyi / 2 ? "iyi" : "iska"; };
const DEGER = { iska: 0, iyi: 1, sup: 2, muk: 3 };
// Gecikme paylı değerlendirme: [e - tolerans, e] aralığındaki en iyi sonuç
export function degerlendir(k, e) {
  let en = "iska";
  for (let d = 0; d <= BG.tolerans; d += 10) {
    if (e - d < 0) break;
    const s = tekSonuc(k, e - d);
    if (DEGER[s] > DEGER[en]) { en = s; if (en === "muk") break; }
  }
  return en;
}

// Vuruşun itkisi (oyuncu 0 için +, 1 için −). kombo: bu vuruştan önceki seri. x: kolun şu anki yeri.
export function itki(sonuc, kim, kombo, x) {
  const yon = kim === 0 ? 1 : -1;
  if (sonuc === "iska") return -yon * BG.itIska;   // ıska: rakip lehine
  const taban = sonuc === "muk" ? BG.itMuk : sonuc === "sup" ? BG.itSup : BG.itIyi;
  const dir = yon * x < -BG.direnisEsik ? BG.direnis : 1;   // benim tarafımdan bakınca masaya yakınsam son direniş
  return yon * taban * (1 + BG.kombo * Math.min(kombo, BG.komboMax)) * dir;
}
export const yeniKombo = (sonuc, kombo) => sonuc === "iska" ? 0 : kombo + (sonuc === "muk" ? 2 : 1);

// Fizik adımı (kesin çözüm): dt saniye
export function adim(x, v, dt) {
  const k = BG.sonum, s = Math.exp(-k * dt);
  return [x + v * (1 - s) / k, v * s];
}

export const sureSinirla = (e, gercek) => Math.min(gercek, Math.max(gercek - BG.gecikme, Number.isFinite(e) ? e : gercek));

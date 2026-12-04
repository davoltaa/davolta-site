// Bilek güreşi saf kuralları (sunucu bilek.js ve testler kullanır; istemci js/bilek.js aynı sayıları taşır)
export const BG = Object.freeze({
  P0: 1500, Pmin: 650, hizlan: 0.94,   // iğnenin bir tur süresi (ms), her vuruşta kısalır
  iyi: 56, muk: 16,                     // hedef dilim genişlikleri (derece)
  itMuk: 15, itIyi: 9, itIska: 6,       // kol itme miktarları (tavan 100)
  ceza: 600, minAra: 150, gecikme: 500, // ıska sonrası bekleme, iki vuruş arası en az, gecikme payı (ms)
  bosTur: 2, kazan: 2, ara: 2500,       // iğne kaç tur boşa dönerse ıska; kaç tur alan kazanır; turlar arası bekleme
  tavan: 100,
});

const aci360 = (a) => ((a % 360) + 360) % 360;
export const aciFark = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
export const igneAci = (k, e) => aci360(k.a0 + k.yon * 360 * e / k.P);

// Yeni çark: iğne olduğu yerden devam eder, hedef iğnenin önünde 100°–300° ileride
export function yeniCark(onceki, e, rnd = Math.random) {
  const a0 = onceki ? igneAci(onceki, e) : Math.floor(rnd() * 360);
  const P = onceki ? Math.max(BG.Pmin, Math.round(onceki.P * BG.hizlan)) : BG.P0;
  const yon = onceki ? (rnd() < 0.35 ? -onceki.yon : onceki.yon) : (rnd() < 0.5 ? 1 : -1);
  const c = aci360(a0 + yon * (100 + rnd() * 200));
  return { a0: Math.round(a0), P, yon, c: Math.round(c) };
}

export function degerlendir(k, e) {
  const d = aciFark(igneAci(k, e), k.c);
  return d <= BG.muk / 2 ? "muk" : d <= BG.iyi / 2 ? "iyi" : "iska";
}

// Vuruşun kola etkisi: oyuncu 0 için +, oyuncu 1 için −
export function itme(sonuc, kim) {
  const v = sonuc === "muk" ? BG.itMuk : sonuc === "iyi" ? BG.itIyi : -BG.itIska;
  return kim === 0 ? v : -v;
}

// İstemcinin söylediği süreyi gerçek süreyle sınırla
export const sureSinirla = (e, gercek) => Math.min(gercek, Math.max(gercek - BG.gecikme, Number.isFinite(e) ? e : gercek));

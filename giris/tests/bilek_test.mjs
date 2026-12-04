import assert from "node:assert/strict";
import { BG, rng, aciFark, igneAci, yeniCark, degerlendir, itki, yeniKombo, adim, sureSinirla } from "../bilek_mantik.js";
assert.equal(aciFark(350, 10), 20); assert.equal(aciFark(90, 270), 180);
const k = { a0: 0, P: 1000, yon: 1, c: 180 };
assert.equal(igneAci(k, 500), 180); assert.equal(igneAci({ ...k, yon: -1 }, 250), 270);
assert.ok(BG.muk < BG.sup && BG.sup < BG.iyi, "3 kademe iç içe");
// her derece için ms: P/360. 3 kademe: mükemmel ⊂ süper ⊂ iyi
const ms = 1000 / 360;
assert.equal(degerlendir(k, 500), "muk");
assert.equal(degerlendir(k, 500 - (BG.muk / 2 + 3) * ms), "sup", "erken: süper dilim");
assert.equal(degerlendir(k, 500 - (BG.sup / 2 + 3) * ms), "iyi", "erken: iyi dilim");
assert.equal(degerlendir(k, 500 - (BG.iyi / 2 + 3) * ms), "iska", "erken: dışarıda");
assert.equal(degerlendir(k, 500 + 25 * ms), "muk", "25 derece geç: gecikme payı mükemmele çeker");
assert.equal(degerlendir(k, 500 + (BG.sup / 2 + 3) * ms + BG.tolerans), "iyi", "tolerans sonrası iyi");
assert.equal(degerlendir(k, 200), "iska");
// tohumlu çark: aynı girdi → aynı çark
const a = yeniCark(null, 0, 12345), b = yeniCark(null, 0, 12345);
assert.deepEqual(a, b);
assert.deepEqual(yeniCark(a, 777), yeniCark(b, 777));
assert.notDeepEqual(yeniCark(a, 777), yeniCark(a, 778));
let c = a;
for (let i = 0; i < 60; i++) {
  const e = Math.floor(rng(i)() * c.P), ang = igneAci(c, e), n = yeniCark(c, e);
  const ileri = ((n.c - Math.round(ang)) * n.yon % 360 + 360) % 360;
  assert.ok(ileri >= 109 && ileri <= 301, "hedef önde " + ileri);
  assert.ok(n.P >= BG.Pmin && n.P <= c.P);
  c = n;
}
assert.equal(c.P, BG.Pmin);
// itki: kademe sırası, yön, kombo, son direniş, ıska rakip lehine
assert.ok(itki("muk", 0, 0, 0) > itki("sup", 0, 0, 0) && itki("sup", 0, 0, 0) > itki("iyi", 0, 0, 0));
assert.equal(itki("sup", 0, 0, 0), BG.itSup); assert.equal(itki("iyi", 1, 0, 0), -BG.itIyi);
assert.ok(Math.abs(itki("muk", 0, 10, 0) - BG.itMuk * (1 + BG.kombo * BG.komboMax)) < 1e-9);
assert.ok(Math.abs(itki("iyi", 0, 0, -80) - BG.itIyi * BG.direnis) < 1e-9, "0 masaya yakın: direniş");
assert.ok(Math.abs(itki("iyi", 1, 0, 80) + BG.itIyi * BG.direnis) < 1e-9, "1 masaya yakın: direniş");
assert.equal(itki("iska", 0, 3, 0), -BG.itIska);
assert.equal(yeniKombo("muk", 1), 3); assert.equal(yeniKombo("sup", 1), 2); assert.equal(yeniKombo("iska", 5), 0);
let [x, v] = [0, BG.itIyi]; for (let i = 0; i < 400; i++) [x, v] = adim(x, v, 0.05);
assert.ok(Math.abs(x - BG.itIyi / BG.sonum) < 0.01 && Math.abs(v) < 1e-3);
const [x2] = adim(0, 50, 1), [x3a, v3a] = adim(0, 50, 0.5), [x3] = adim(x3a, v3a, 0.5);
assert.ok(Math.abs(x2 - x3) < 1e-9);
assert.equal(sureSinirla(5000, 1000), 1000); assert.equal(sureSinirla(100, 1000), 1000 - BG.gecikme); assert.equal(sureSinirla(NaN, 1000), 1000);
console.log("bilek ok");

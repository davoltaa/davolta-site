import assert from "node:assert/strict";
import { BG, aciFark, igneAci, yeniCark, degerlendir, itme, sureSinirla } from "../bilek_mantik.js";
// açı farkı
assert.equal(aciFark(350, 10), 20); assert.equal(aciFark(10, 350), 20); assert.equal(aciFark(90, 270), 180);
// iğne: yarım turda 180° döner, ters yönde de
const k = { a0: 0, P: 1000, yon: 1, c: 180 };
assert.equal(igneAci(k, 500), 180); assert.equal(igneAci({ ...k, yon: -1 }, 250), 270);
// değerlendirme: tam üstü mükemmel, 20° sapma iyi, 40° ıska
assert.equal(degerlendir(k, 500), "muk");
assert.equal(degerlendir(k, 500 + 1000 * 20 / 360), "iyi");
assert.equal(degerlendir(k, 500 + 1000 * 40 / 360), "iska");
// yeni çark: hedef iğnenin 100–300° önünde, süre kısalır ama tabanın altına inmez
let c = yeniCark(null, 0);
assert.equal(c.P, BG.P0);
for (let i = 0; i < 60; i++) {
  const e = Math.floor(Math.random() * c.P), a = igneAci(c, e), n = yeniCark(c, e);
  const ileri = ((n.c - Math.round(a)) * n.yon % 360 + 360) % 360;
  assert.ok(ileri >= 99 && ileri <= 301, "hedef önde " + ileri);
  assert.ok(n.P >= BG.Pmin && n.P <= c.P);
  c = n;
}
assert.equal(c.P, BG.Pmin);
// itme yönleri
assert.equal(itme("muk", 0), BG.itMuk); assert.equal(itme("muk", 1), -BG.itMuk); assert.equal(itme("iska", 0), -BG.itIska);
// süre sınırı: gelecekten vuruş yok, gecikme payı kadar geriye
assert.equal(sureSinirla(5000, 1000), 1000);
assert.equal(sureSinirla(100, 1000), 1000 - BG.gecikme);
assert.equal(sureSinirla(800, 1000), 800);
assert.equal(sureSinirla(NaN, 1000), 1000);
console.log("bilek ok");

import assert from "node:assert/strict";
import { puanla, desteYap, BK, hizBonus } from "../bayrak.js";
import { BAYRAK } from "../bayrak_veri.js";
// deste
const d = desteYap("klasik", "kolay"); assert.equal(d.length, 10); assert.equal(new Set(d).size, 10);
const kolay = new Set(BAYRAK.filter(([, k]) => k).map(([c]) => c)); assert.ok(d.every((c) => kolay.has(c)));
const s = desteYap("seri", "zor"); assert.equal(s.length, BAYRAK.length); assert.equal(new Set(s).size, BAYRAK.length, "seri: her ülke bir kez");
for (let i = 1; i < s.length; i++) assert.notEqual(s[i], s[i - 1]);
assert.ok(s.join("").length < 1300);
// puan: hepsi doğru, 1 sn'de
const hep = puanla(d, d.map((k) => ({ k, ms: 1000 })), "klasik");
assert.equal(hep.dogru, 10); assert.equal(hep.seri, 10);
const tek = 100 + 100;   // 1 sn: tam hız bonusu
assert.equal(hep.puan, tek * 10 + [3, 4, 5, 6, 7, 8, 9, 10].reduce((a, b) => a + b * 10, 0));
// 10'dan fazla cevap sayılmaz, sahte hızlı cevap 350 ms'ye kırpılır
assert.equal(puanla(d, [...d, ...d].map((k) => ({ k, ms: 1 })), "klasik").dogru, 10);
assert.equal(puanla(d, [{ k: d[0], ms: 1 }], "klasik").puan, 200);
assert.equal(hizBonus(1500), 100); assert.equal(hizBonus(5750), 50); assert.equal(hizBonus(10000), 0); assert.ok(hizBonus(3000) > hizBonus(6000));
// yanlış ve süre dolması
assert.equal(puanla(d, [{ k: "xx", ms: 500 }, { k: null, ms: 10000 }, { k: d[2], ms: 10000 }], "klasik").dogru, 0);
// seri: 3 yanlışta biter
const sr = puanla(s, [{ k: s[0], ms: 900 }, { k: "zz", ms: 900 }, { k: "zz", ms: 900 }, { k: "zz", ms: 900 }, { k: s[4], ms: 900 }], "seri");
assert.equal(sr.dogru, 1); assert.equal(sr.cevaplanan, 4);
// bozuk girdi
assert.equal(puanla(d, null, "klasik").puan, 0); assert.equal(puanla(d, [null, 5, "x"], "klasik").dogru, 0);
console.log("bayrak testleri tamam");

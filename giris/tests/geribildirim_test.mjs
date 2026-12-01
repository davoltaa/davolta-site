// Geri bildirim ucu testleri. Gerçek geribildirim.js + sahte D1 (node:sqlite). Çalıştır: node giris/tests/geribildirim_test.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { geribildirim, discordGovde, GB } = await import(pathToFileURL(path.join(KOK, "geribildirim.js")).href);
let hata = 0;
const ok = (k, ad, ek = "") => { console.log((k ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!k) hata++; };
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(path.join(KOK, "schema.sql"), "utf8"));
const DB = { prepare(sql) { const st = db.prepare(sql); let a = [];
  const o = { bind(...x) { a = x; return o; }, run() { const r = st.run(...a); return { meta: { changes: r.changes } }; },
    all() { return { results: st.all(...a) }; }, first(c) { const r = st.get(...a); return r ? (c ? r[c] : r) : null; } }; return o; } };
const giden = [];
globalThis.fetch = async (u, o) => { giden.push({ u, govde: JSON.parse(o.body) }); return new Response(null, { status: 204 }); };
const KISI = { yon: { id: 84788537, n: "Davoltaa" }, ali: { id: 1, n: "Ali" } };
let IP = "1.1.1.1", ORIGIN = "https://davoltamedia.com";
const ist = async (env, kim, yol, govde, ham) => {
  const H = { verify: async (t) => KISI[t] || null, cors: () => ({}), okOrigin: (o) => o === "https://davoltamedia.com", secret: "x", adminId: "84788537", ip: () => IP };
  const req = new Request("https://w" + yol, { method: govde || ham ? "POST" : "GET", headers: { Origin: ORIGIN, ...(kim ? { Authorization: "Bearer " + kim } : {}) }, body: ham ?? (govde ? JSON.stringify(govde) : undefined) });
  const r = await geribildirim(req, env, new URL("https://w" + yol), H); return { s: r.status, ...(await r.json()) };
};
const env = { DB };
const say = () => db.prepare("SELECT COUNT(*) n FROM geribildirim").get().n;

console.log("\n1) Gönderme");
let j = await ist(env, null, "/geribildirim", { konu: "kamp", mesaj: "  Balık\u0000 çok az çıkıyor  ", sayfa: "/kamp.html", gen: 390.4 });
const r1 = db.prepare("SELECT * FROM geribildirim").get();
ok(j.ok && r1.mesaj === "Balık çok az çıkıyor" && r1.konu === "kamp" && r1.gen === 390 && r1.ad === null, "girişsiz gönderildi, metin temizlendi");
ok(!/1\.1\.1\.1/.test(JSON.stringify(r1)), "ham IP tutulmadı");
j = await ist(env, "ali", "/geribildirim", { konu: "hack", mesaj: "Site güzel olmuş" }); const r2 = db.prepare("SELECT * FROM geribildirim ORDER BY id DESC").get();
ok(j.ok && r2.ad === "Ali" && r2.konu === "diger", "girişliyse Kick adı eklendi, bilinmeyen konu → diger");
j = await ist(env, null, "/geribildirim", { konu: "hata", mesaj: "İsimsiz hata bildirimi" }); const r3 = db.prepare("SELECT * FROM geribildirim ORDER BY id DESC").get();
ok(j.ok && r3.konu === "hata" && r3.uid === null && r3.ad === null, "isimsiz (Authorization yok): kimlik/ad kaydedilmedi, konu hata");
j = await ist(env, null, "/geribildirim", { konu: "site", mesaj: "x".repeat(5000) }); ok(j.s === 413, "4 KB üstü gövde reddedildi");
j = await ist(env, null, "/geribildirim", { konu: "site", mesaj: "y".repeat(1500) }); ok(j.ok && db.prepare("SELECT length(mesaj) l FROM geribildirim ORDER BY id DESC").get().l === GB.maks, "1000 karaktere kırpıldı");
j = await ist(env, null, "/geribildirim", { mesaj: "a" }); ok(!j.ok && j.err === "kisa", "çok kısa reddedildi");
j = await ist(env, null, "/geribildirim", null, "{bozuk"); ok(!j.ok && j.err === "bicim", "bozuk JSON reddedildi");
const n0 = say(); j = await ist(env, null, "/geribildirim", { konu: "site", mesaj: "spam spam", web: "http://x" }); ok(j.ok && say() === n0, "tuzak alan dolu (bot): ok döner ama kaydedilmez");
ORIGIN = "https://kotu.example"; j = await ist(env, null, "/geribildirim", { mesaj: "merhaba" }); ok(j.s === 403, "başka siteden gönderilemez"); ORIGIN = "https://davoltamedia.com";

console.log("\n2) Sınır: saatte " + GB.saatlik);
IP = "2.2.2.2"; const p = await Promise.all([...Array(8)].map((_, i) => ist(env, null, "/geribildirim", { mesaj: "deneme " + i })));
ok(p.filter((x) => x.ok).length <= GB.saatlik + 1 && p.some((x) => x.err === "sinir"), "aynı IP 8 istek → sınır devrede", p.map((x) => x.ok ? "ok" : x.err).join(","));
IP = "3.3.3.3"; for (let i = 0; i < 4; i++) await ist(env, "ali", "/geribildirim", { mesaj: "ali " + i });
IP = "4.4.4.4"; j = await ist(env, "ali", "/geribildirim", { mesaj: "ali yeni ip" }); ok(!j.ok && j.err === "sinir", "aynı kişi IP değiştirse de sınır");

console.log("\n3) Discord");
giden.length = 0; IP = "5.5.5.5"; await ist(env, null, "/geribildirim", { mesaj: "yok" }); ok(giden.length === 0, "secret yoksa Discord'a gitmez");
const env2 = { DB, DISCORD_GERIBILDIRIM_WEBHOOK: "https://discord.test/hook" }; IP = "6.6.6.6";
await ist(env2, null, "/geribildirim", { konu: "site", mesaj: "@everyone bakın <@123> https://kotu.link" });
const g = giden[0] && giden[0].govde;
ok(g && Array.isArray(g.allowed_mentions.parse) && !g.allowed_mentions.parse.length && !/@everyone/.test(g.content) && !/<@1/.test(g.content) && !/https:\/\//.test(g.content), "Discord: ping yok, link önizleme yok", g && JSON.stringify(g.content));
globalThis.fetch = async () => { throw new Error("ağ"); }; IP = "7.7.7.7";
j = await ist(env2, null, "/geribildirim", { mesaj: "discord düştü" }); ok(j.ok && db.prepare("SELECT mesaj FROM geribildirim ORDER BY id DESC").get().mesaj === "discord düştü", "Discord çökse de kayıt tutuldu");

console.log("\n4) Yönetim");
j = await ist(env, "ali", "/geribildirim/liste"); ok(j.s === 403, "izleyici listeyi göremez");
j = await ist(env, null, "/geribildirim/sil", { id: 1 }); ok(j.s === 403, "girişsiz silemez");
j = await ist(env, "yon", "/geribildirim/liste"); ok(j.ok && j.items.length === say() && !("ip_h" in j.items[0]) && !("uid" in j.items[0]), "yönetici listeyi görür (IP özeti listede yok)");
await ist(env, "yon", "/geribildirim/okundu", { id: 1 }); ok(db.prepare("SELECT okundu FROM geribildirim WHERE id=1").get().okundu === 1, "okundu işaretlendi");
await ist(env, "yon", "/geribildirim/okundu", { id: 1, okundu: false }); ok(db.prepare("SELECT okundu FROM geribildirim WHERE id=1").get().okundu === 0, "okunmadı'ya geri alındı");
const n1 = say(); await ist(env, "yon", "/geribildirim/sil", { id: 1 }); ok(say() === n1 - 1, "silindi");
console.log(hata ? `\n✗ ${hata} test başarısız` : "\n✓ hepsi geçti");
process.exit(hata ? 1 : 0);

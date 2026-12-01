// Geri bildirim: sitedeki ve kamptaki "💬 Geri bildirim" formundan gelen mesajlar.
// İsimsiz: istemci Authorization göndermez → kimlik/ad hiç kaydedilmez (sınır yine IP özetiyle).
//   POST /geribildirim {konu: oneri|gorus|hata (eski: site|kamp|diger), mesaj ≤1000, sayfa?, gen?, web(tuzak)}  (girişsiz de olur; giriş varsa Kick adı eklenir)
//   GET  /geribildirim/liste            (yönetici) → son 200 mesaj
//   POST /geribildirim/okundu {id, okundu}  · /geribildirim/sil {id}   (yönetici)
// Sınır: IP (tuzlu özet, ham IP tutulmaz) ve kişi başı saatte 5. Gövde ≤4 KB. Metin temizlenir.
// Discord: DISCORD_GERIBILDIRIM_WEBHOOK secret'ı varsa oraya da gider (hiçbir etiket/ping çalışmaz). Yoksa sadece D1 + panel.
export const GB = { maks: 1000, saatlik: 5, govde: 4096, konular: ["oneri", "gorus", "hata", "site", "kamp", "diger"] };

const json = (d, cors, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors } });

// Kontrol karakterlerini at (satır sonu ve sekme kalır), boşlukları toparla
export const temizle = (s, n) => String(s ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "").replace(/\n{4,}/g, "\n\n\n").trim().slice(0, n);

async function ozet(metin, tuz) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tuz + "|gb|" + metin));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}

// Discord'da ping/etiket ve link önizlemesi çalışmasın
export function discordGovde(k) {
  const etkisiz = (s) => String(s).replace(/@/g, "@​").replace(/<(#|@|:)/g, "<​$1").replace(/https?:\/\//gi, (m) => m.replace("://", ":​//"));
  const KON = { oneri: "💡 Öneri", gorus: "💬 Görüş", hata: "🐞 Hata", site: "🌐 Site", kamp: "🏕️ Kamp", diger: "💬 Diğer" };
  const ust = `**${KON[k.konu] || k.konu}** · ${k.ad ? "Kick: " + etkisiz(k.ad) : "İsimsiz"}${k.sayfa ? " · " + etkisiz(k.sayfa) : ""}${k.gen ? " · " + k.gen + "px" : ""}`;
  return { content: (ust + "\n" + etkisiz(k.mesaj)).slice(0, 1900), allowed_mentions: { parse: [] }, flags: 4 }; // 4 = SUPPRESS_EMBEDS
}

export async function geribildirim(req, env, url, H) {
  const cors = H.cors(req);
  if (!H.okOrigin(req.headers.get("Origin"))) return json({ ok: false, err: "origin" }, cors, 403);
  const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const s = tok ? await H.verify(tok) : null;
  const admin = s && String(s.id) === H.adminId && H.adminId !== "";

  if (url.pathname === "/geribildirim" && req.method === "POST") {
    const ham = await req.text();
    if (ham.length > GB.govde) return json({ ok: false, err: "buyuk" }, cors, 413);
    let b; try { b = JSON.parse(ham); } catch { return json({ ok: false, err: "bicim" }, cors, 400); }
    if (!b || typeof b !== "object") return json({ ok: false, err: "bicim" }, cors, 400);
    if (b.web) return json({ ok: true }, cors);                    // tuzak alan doluysa bot: sessizce yut
    const konu = GB.konular.includes(b.konu) ? b.konu : "diger";
    const mesaj = temizle(b.mesaj, GB.maks);
    if (mesaj.length < 3) return json({ ok: false, err: "kisa" }, cors, 400);
    const sayfa = temizle(b.sayfa, 80).replace(/[^\w\-./?=&#%]/g, "").slice(0, 80) || null;
    const gen = Number.isFinite(+b.gen) && +b.gen > 0 ? Math.min(9999, Math.round(+b.gen)) : null;
    const now = Date.now(), ipk = await ozet(H.ip(req), H.secret || "");
    const say = await env.DB.prepare("SELECT COUNT(*) n FROM geribildirim WHERE at > ? AND (ip_h = ? OR (uid IS NOT NULL AND uid = ?))").bind(now - 3600e3, ipk, s ? String(s.id) : "").first("n");
    if (say >= GB.saatlik) return json({ ok: false, err: "sinir" }, cors, 429);
    const kayit = { konu, mesaj, sayfa, gen, uid: s ? String(s.id) : null, ad: s ? String(s.n).slice(0, 40) : null };
    await env.DB.prepare("INSERT INTO geribildirim(at, konu, mesaj, sayfa, gen, uid, ad, ip_h) VALUES (?,?,?,?,?,?,?,?)").bind(now, konu, mesaj, sayfa, gen, kayit.uid, kayit.ad, ipk).run();
    // Eski kayıtları temizle (1 yıl)
    await env.DB.prepare("DELETE FROM geribildirim WHERE at < ?").bind(now - 365 * 86400e3).run();
    if (env.DISCORD_GERIBILDIRIM_WEBHOOK) {
      try {
        await fetch(env.DISCORD_GERIBILDIRIM_WEBHOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(discordGovde(kayit)), signal: AbortSignal.timeout(5000) });
      } catch (e) { console.log("discord gb:", e && e.name); }  // Discord düşse de kayıt D1'de
    }
    return json({ ok: true }, cors);
  }

  if (!admin) return json({ ok: false, err: "yetki" }, cors, 403);
  if (url.pathname === "/geribildirim/liste" && req.method === "GET") {
    const r = (await env.DB.prepare("SELECT id, at, konu, mesaj, sayfa, gen, ad, okundu FROM geribildirim ORDER BY id DESC LIMIT 200").all()).results || [];
    return json({ ok: true, items: r, discord: !!env.DISCORD_GERIBILDIRIM_WEBHOOK }, cors);
  }
  if (req.method === "POST" && (url.pathname === "/geribildirim/okundu" || url.pathname === "/geribildirim/sil")) {
    let b; try { b = await req.json(); } catch { b = {}; }
    const id = Math.floor(+b.id);
    if (!(id > 0)) return json({ ok: false, err: "bicim" }, cors, 400);
    if (url.pathname.endsWith("/sil")) await env.DB.prepare("DELETE FROM geribildirim WHERE id=?").bind(id).run();
    else await env.DB.prepare("UPDATE geribildirim SET okundu=? WHERE id=?").bind(b.okundu === false ? 0 : 1, id).run();
    return json({ ok: true }, cors);
  }
  return json({ ok: false, err: "yok" }, cors, 404);
}

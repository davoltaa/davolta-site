"""Rozet / başarım hesaplayıcı -> rozetler.js

Kaynaklar (uydurma yok, sadece bunlar):
  anlik/YYYY-MM-DD.json  günlük Botrix + Kick görüntüleri (izleme dakikası, XP, seviye, takip tarihi, hediye)
  data.js                Kick hediye abonelik listeleri (tüm zamanlar + bu ay)
  yildizlar.js           son yayının özeti (en çok yazan)
  Worker /klipler        biten "Ayın klibi" turunun kazananı

Not: Botrix sadece ilk 20'yi verdiği için izleme/seri rozetleri ilk 20 izleyici için hesaplanır.
"Üst üste yayın" ve "Ayın 1.'si" rozetleri görüntüler biriktikçe kazanılır (görüntüler 2026-11-30'da başladı).
Çalıştır:  uv run --python 3.12 python rozetler.py
"""
import json, datetime, pathlib, re, urllib.request

import veri_ortak as V

HERE = pathlib.Path(__file__).parent
WORKER = "https://davolta-giris.davolta.workers.dev"
BOTS = V.BOTS
VIP = {"nerisssaa"}

# id: (simge, TR ad, EN ad, TR açıklama, EN açıklama). Sıra = isim yanında gösterim önceliği.
DEFS = {
    "ay1":      ("🥇", "Ayın 1.'si", "#1 of the month", "Bir ayı sıralamada birinci bitirdi", "Finished a month at #1"),
    "aykursu":  ("🏅", "Ayın kürsüsü", "Monthly podium", "Bir ayı ilk 3'te bitirdi", "Finished a month in the top 3"),
    "klip":     ("🎬", "Ayın klibi", "Clip of the month", "Aldığı klip ayın klibi seçildi", "Their clip won clip of the month"),
    "vip":      ("💖", "VIP", "VIP", "Kanalın VIP'si", "Channel VIP"),
    "abone24":  ("👑", "2 yıllık abone", "2-year subscriber", "En az 24 aydır abone", "Subscribed for 24+ months"),
    "abone12":  ("🌟", "1 yıllık abone", "1-year subscriber", "En az 12 aydır abone", "Subscribed for 12+ months"),
    "abone6":   ("✨", "6 aylık abone", "6-month subscriber", "En az 6 aydır abone", "Subscribed for 6+ months"),
    "abone3":   ("⭐", "3 aylık abone", "3-month subscriber", "En az 3 aydır abone", "Subscribed for 3+ months"),
    "abone1":   ("🔰", "Abone", "Subscriber", "Kanala abone", "Channel subscriber"),
    "seri30":   ("🔱", "30 yayın üst üste", "30 streams in a row", "30 yayını hiç kaçırmadan izledi", "Watched 30 streams in a row"),
    "saat1000": ("🏆", "1000 saat izledi", "1000 hours watched", "Toplam 1000 saat izleme", "1000 hours watched in total"),
    "saat500":  ("🛡️", "500 saat izledi", "500 hours watched", "Toplam 500 saat izleme", "500 hours watched in total"),
    "saat250":  ("💎", "250 saat izledi", "250 hours watched", "Toplam 250 saat izleme", "250 hours watched in total"),
    "ayhediye": ("🎀", "Ayın hediyecisi", "Gifter of the month", "Bu ay en çok hediye abonelik veren", "Most gifted subs this month"),
    "hediye10": ("💝", "10+ hediye abonelik", "10+ gifted subs", "10 ve üzeri abonelik hediye etti", "Gifted 10+ subs"),
    "mesaj5000": ("📣", "5000 mesaj", "5000 messages", "Sohbete 5000+ mesaj yazdı", "Wrote 5000+ chat messages"),
    "mesaj1000": ("🗨️", "1000 mesaj", "1000 messages", "Sohbete 1000+ mesaj yazdı", "Wrote 1000+ chat messages"),
    "saat100":  ("💯", "100 saat izledi", "100 hours watched", "Toplam 100 saat izleme", "100 hours watched in total"),
    "seviye30": ("🚀", "Seviye 30", "Level 30", "Botrix seviyesi 30 ve üstü", "Botrix level 30+"),
    "takip24":  ("🏰", "2 yıllık takipçi", "2-year follower", "24 aydır takipte", "Following for 24 months"),
    "takip12":  ("🏛️", "1 yıllık takipçi", "1-year follower", "12 aydır takipte", "Following for 12 months"),
    "seri7":    ("⚡", "7 yayın üst üste", "7 streams in a row", "7 yayını hiç kaçırmadan izledi", "Watched 7 streams in a row"),
    "sohbet":   ("💬", "Sohbetin yıldızı", "Chat star", "Son yayında en çok yazan", "Top chatter of the last stream"),
    "mesaj500": ("✉️", "500 mesaj", "500 messages", "Sohbete 500+ mesaj yazdı", "Wrote 500+ chat messages"),
    "seviye20": ("🎯", "Seviye 20", "Level 20", "Botrix seviyesi 20 ve üstü", "Botrix level 20+"),
    "takip9":   ("🗓️", "9 aylık takipçi", "9-month follower", "9 aydır takipte", "Following for 9 months"),
    "takip6":   ("📅", "6 aylık takipçi", "6-month follower", "6 aydır takipte", "Following for 6 months"),
    "hediye1":  ("🎁", "İlk hediye abonelik", "First gifted sub", "İlk kez abonelik hediye etti", "Gifted their first sub"),
    "saat50":   ("🔥", "50 saat izledi", "50 hours watched", "Toplam 50 saat izleme", "50 hours watched in total"),
    "klipci":   ("✂️", "Klipçi", "Clipper", "Yayından klip aldı", "Clipped a moment from the stream"),
    "fikir":    ("💡", "Fikir babası", "Idea maker", "Sıradaki oyun için öneri yaptı", "Suggested a game to play next"),
    "takip3":   ("📆", "3 aylık takipçi", "3-month follower", "3 aydır takipte", "Following for 3 months"),
    "mesaj100": ("💭", "100 mesaj", "100 messages", "Sohbete 100+ mesaj yazdı", "Wrote 100+ chat messages"),
    "seviye10": ("🎮", "Seviye 10", "Level 10", "Botrix seviyesi 10 ve üstü", "Botrix level 10+"),
    "takip2":   ("🌱", "2 aylık takipçi", "2-month follower", "2 aydır takipte", "Following for 2 months"),
    "saat10":   ("🎧", "10 saat izledi", "10 hours watched", "Toplam 10 saat izleme", "10 hours watched in total"),
    "takip1":   ("🌿", "1 aylık takipçi", "1-month follower", "1 aydır takipte", "Following for 1 month"),
}
# Aynı ailenin yalnız en yükseği isim yanında görünür; profilde hepsi sergilenir
FAMILY = {k: re.sub(r"\d+$", "", k) for k in DEFS}
FAMILY.update({"ay1": "ay", "aykursu": "ay", "hediye10": "hediye", "hediye1": "hediye", "ayhediye": "ayhediye"})


def js_obj(path, var=None):
    return V.oku(HERE / path)


def load_snaps():
    snaps = {}
    for f in sorted((HERE / "anlik").glob("????-??-??.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        # anahtar küçük harf (Botrix'te adın büyük/küçük harfi değişirse seri/ay hesabı kopmasın)
        snaps[datetime.date.fromisoformat(f.stem)] = {
            n.lower(): {"name": n, "wm": v.get("wm", v.get("hours", 0) * 60), "xp": v.get("xp", 0), "g": v.get("g", 0), "since": v.get("since"), "lv": v.get("lv", 0)}
            for n, v in d.items() if n.lower() not in BOTS}
    return snaps


def birikim_guncelle(sy, msg, today):
    """birikim.json: yayın özetleri geldikçe büyür (geçmiş uydurulmaz).
    abone: kişi -> en yüksek görülen abonelik ayı (yayında abone/yeniden abone olunca Kick bildirir)
    mesaj_ay: ay -> {kişi: o ayın toplam mesajı} (mesajlar.js ay içinde birikimli; son değer yazılır)"""
    f = HERE / "birikim.json"
    try:
        b = json.loads(f.read_text(encoding="utf-8"))
    except Exception:
        b = {}
    b.setdefault("yayinlar", []); b.setdefault("abone", {}); b.setdefault("mesaj_ay", {}); b.setdefault("names", {})
    degisti = False
    if sy and sy.get("basladi") and sy["basladi"] not in b["yayinlar"]:
        for a in sy.get("aboneler") or []:
            n = a.get("kullanici"); ay = int(a.get("ay") or 1)
            if not n or n.lower() in BOTS:
                continue
            k = n.lower(); cur = b["abone"].get(k, {})
            if ay >= cur.get("ay", 0):
                b["abone"][k] = {"ay": ay, "name": n, "t": today.isoformat()}
        b["yayinlar"] = (b["yayinlar"] + [sy["basladi"]])[-400:]
        degisti = True
    if msg and msg.get("month") and isinstance(msg.get("users"), dict):
        us = {}
        for n, c in msg["users"].items():
            if n.lower() in BOTS:
                continue
            us[n.lower()] = int(c or 0); b["names"][n.lower()] = n
        if b["mesaj_ay"].get(msg["month"]) != us:
            b["mesaj_ay"][msg["month"]] = us; degisti = True
    if degisti:
        f.write_text(json.dumps(b, ensure_ascii=False, indent=1), encoding="utf-8")
    return b


def score(a, b):
    wm = max(0, a["wm"] - b.get("wm", 0)); xp = max(0, a["xp"] - b.get("xp", 0)); g = max(0, a["g"] - b.get("g", 0))
    return wm / 60 + xp / 200 + g * 20


def main():
    users = {}  # küçük harf ad -> {id: ek_bilgi}
    names = {}  # küçük harf -> görünen ad
    stats = {}  # küçük harf ad -> {takip_ay, saat, seviye, abone_ay, mesaj, ...}
    def stat(name, key, val):
        k = name.lower()
        if k in BOTS or val is None:
            return
        names.setdefault(k, name)
        stats.setdefault(k, {})[key] = val
    def give(name, rid, extra=None):
        k = name.lower()
        if k in BOTS:
            return
        names.setdefault(k, name)
        users.setdefault(k, {})
        if rid not in users[k] or extra:
            users[k][rid] = extra

    snaps = load_snaps()
    dates = sorted(snaps)
    data = js_obj("data.js", "DAVOLTA") or {}
    today = V.bugun()
    data_meta = V.oku_durum(HERE / "data.js")

    # 1) İzleme saati + takip süresi (son görüntü)
    if dates:
        last = snaps[dates[-1]]
        for k, v in last.items():
            n = v["name"]
            h = v["wm"] / 60
            stat(n, "saat", round(h))
            for lim in (10, 50, 100, 250, 500, 1000):
                if h >= lim:
                    give(n, f"saat{lim}")
            if v.get("lv"):
                stat(n, "seviye", v["lv"])
                for lim in (10, 20, 30):
                    if v["lv"] >= lim:
                        give(n, f"seviye{lim}")
            if v.get("since"):
                try:
                    since = datetime.date.fromisoformat(v["since"])
                    ay = (today.year - since.year) * 12 + today.month - since.month - (1 if today.day < since.day else 0)
                    stat(n, "takip_ay", max(0, ay)); stat(n, "takip_tarih", v["since"])
                    for lim in (1, 2, 3, 6, 9, 12, 24):
                        if ay >= lim:
                            give(n, f"takip{lim}")
                except ValueError:
                    pass

    # 2) Hediye abonelik (Kick tüm zamanlar + görüntülerdeki sayı)
    gifts = {}
    for g in data.get("gifters", []):
        gifts[g["name"]] = max(gifts.get(g["name"], 0), g["n"])
    if dates:
        for k, v in snaps[dates[-1]].items():
            if v.get("g"):
                n = next((x for x in gifts if x.lower() == k), v["name"])
                gifts[n] = max(gifts.get(n, 0), v["g"])
    for n, q in gifts.items():
        if q >= 10: give(n, "hediye10")
        elif q >= 1: give(n, "hediye1")
    gm = (data.get("gifters_month") or [])
    if gm:
        give(gm[0]["name"], "ayhediye")

    # 3) Üst üste yayın serisi: yayın günü = herhangi birinin izleme süresi arttığı gün
    stream_days = []
    for a, b in zip(dates, dates[1:]):
        A, B = snaps[a], snaps[b]
        watched = {n for n in B if B[n]["wm"] > A.get(n, {}).get("wm", B[n]["wm"])}
        if watched:
            stream_days.append(watched)
    best = {}
    cur = {}
    for watched in stream_days:
        for n in set(cur) | watched:
            cur[n] = cur.get(n, 0) + 1 if n in watched else 0
            best[n] = max(best.get(n, 0), cur[n])
    disp = {k: v["name"] for d in dates for k, v in snaps[d].items()}  # son görülen görünen ad
    for k, s in best.items():
        if s >= 30: give(disp.get(k, k), "seri30", str(s))
        elif s >= 7: give(disp.get(k, k), "seri7", str(s))

    # 4) Ayın 1.'si / kürsü: tamamlanmış her ay (ayın 1'i ve sonraki ayın 1'i görüntüsü varsa)
    ay_sira = {}  # biten ay -> [1., 2., 3.] (DavCoin ödülü için sıralı)
    months = sorted({d.replace(day=1) for d in dates})
    for m in months:
        nxt = (m.replace(day=28) + datetime.timedelta(days=4)).replace(day=1)
        start = min((d for d in dates if m <= d < nxt), default=None)
        end = min((d for d in dates if d >= nxt), default=None)
        if start != m or end is None or (end - nxt).days > 2:
            continue
        B = snaps[end]
        in_month = [d for d in dates if m <= d < nxt]
        rows = []
        for k in B:
            # taban: ayın ilk görüntüsü; ilk 20'ye ay içinde girdiyse ay içindeki ilk görünüşü.
            # Ay içinde hiç görünmediyse sayılmaz (tüm zamanlar toplamı aylık sayılmasın).
            base = next((snaps[d][k] for d in in_month if k in snaps[d]), None)
            if base is not None:
                rows.append((score(B[k], base), k))
        rows.sort(reverse=True)
        rows = [r for r in rows if r[0] > 0][:3]
        label = m.strftime("%Y-%m")
        ay_sira[label] = [B[k]["name"] for _, k in rows]
        for i, (_, k) in enumerate(rows):
            give(B[k]["name"], "ay1" if i == 0 else "aykursu", label)

    # 5) Son yayının en çok yazanı
    sy = js_obj("yildizlar.js", "SON_YAYIN")
    if sy and sy.get("en_cok_yazanlar"):
        give(sy["en_cok_yazanlar"][0]["kullanici"], "sohbet")

    # 6) Ayın klibi (biten tur, en az 1 oy)
    kaynaklar = {"data": data_meta.get("durum", "ok") if data else "hata", "klip": "ok"}
    try:
        req = urllib.request.Request(WORKER + "/klipler", headers={"User-Agent": "davolta-site rozetler"})
        with urllib.request.urlopen(req, timeout=20) as r:
            fin = json.loads(r.read().decode("utf-8")).get("finished")
        if fin and fin.get("clips") and fin["clips"][0].get("votes", 0) > 0 and fin["clips"][0].get("by"):
            give(fin["clips"][0]["by"], "klip", fin["ay"])
    except Exception as e:
        print("Klip sonucu alınamadı:", e)
        kaynaklar["klip"] = "hata"

    # 7) Birikim: yayın özetlerinden abonelik ayı ve toplam mesaj (bugünden itibaren birikir)
    b = birikim_guncelle(js_obj("yildizlar.js", "SON_YAYIN"), js_obj("mesajlar.js", "DAVOLTA_MSG"), today)
    for k, a in b.get("abone", {}).items():
        stat(a.get("name", k), "abone_ay", a["ay"])
        for lim in (1, 3, 6, 12, 24):
            if a["ay"] >= lim:
                give(a.get("name", k), f"abone{lim}")
    toplam = {}
    for ay, us in b.get("mesaj_ay", {}).items():
        for k, n in us.items():
            toplam[k] = toplam.get(k, 0) + n
    for k, n in toplam.items():
        nm = b.get("names", {}).get(k, k)
        stat(nm, "mesaj", n)
        for lim in (100, 500, 1000, 5000):
            if n >= lim:
                give(nm, f"mesaj{lim}")
    if b.get("mesaj_ay"):
        out_meta_mesaj = min(b["mesaj_ay"])
    else:
        out_meta_mesaj = None

    # 8) Klipçi (son iki ayda klip aldı) ve fikir babası (oyun önerdi): Worker'dan, hata olursa atlanır
    for path, fn in (("/klipler", lambda j: {c.get("by") for r in j.get("rounds", []) for c in r.get("clips", []) if c.get("by")}),
                     ("/oyunlar", lambda j: {i.get("by") for i in j.get("items", []) if i.get("by")})):
        try:
            req = urllib.request.Request(WORKER + path, headers={"User-Agent": "davolta-site rozetler"})
            with urllib.request.urlopen(req, timeout=20) as r:
                kim = fn(json.loads(r.read().decode("utf-8")))
            for n in kim:
                give(n, "klipci" if path == "/klipler" else "fikir")
        except Exception:
            pass

    # 9) VIP
    for n in VIP:
        give(names.get(n, "Nerisssaa" if n == "nerisssaa" else n), "vip")

    order = list(DEFS)
    out_users = {}
    for k, rz in users.items():
        ids = sorted(rz, key=order.index)
        out_users[k] = [{"id": i, **({"x": rz[i]} if rz[i] else {})} for i in ids]
    out = {
        "updated": today.isoformat(),
        "snapshots": len(dates),
        "defs": {k: {"i": v[0], "tr": v[1], "en": v[2], "dtr": v[3], "den": v[4], "f": FAMILY.get(k, k)} for k, v in DEFS.items()},
        "users": out_users,
        "stats": stats,
        "ay_sira": ay_sira,
        "mesaj_baslangic": out_meta_mesaj,  # mesaj sayımının başladığı ay
    }
    # Rozetler her seferinde baştan hesaplanır; girdilerden biri eski/hatalıysa "eski" işaretlenir
    durum = "ok" if all(v == "ok" for v in kaynaklar.values()) else "eski"
    V.yaz(HERE / "rozetler.js", "DAVOLTA_ROZET", out, "rozetler", durum=durum, kaynaklar=kaynaklar, guncellendi=V.iso(V.simdi()))
    print("rozetler.js yazıldı:", len(out_users), "kişi,", sum(len(v) for v in out_users.values()), "rozet")


if __name__ == "__main__":
    main()

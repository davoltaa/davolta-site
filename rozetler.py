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
import json, datetime, pathlib, urllib.request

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
    "seri30":   ("🔱", "30 yayın üst üste", "30 streams in a row", "30 yayını hiç kaçırmadan izledi", "Watched 30 streams in a row"),
    "saat250":  ("💎", "250 saat izledi", "250 hours watched", "Toplam 250 saat izleme", "250 hours watched in total"),
    "ayhediye": ("🎀", "Ayın hediyecisi", "Gifter of the month", "Bu ay en çok hediye abonelik veren", "Most gifted subs this month"),
    "hediye10": ("💝", "10+ hediye abonelik", "10+ gifted subs", "10 ve üzeri abonelik hediye etti", "Gifted 10+ subs"),
    "saat100":  ("💯", "100 saat izledi", "100 hours watched", "Toplam 100 saat izleme", "100 hours watched in total"),
    "seri7":    ("⚡", "7 yayın üst üste", "7 streams in a row", "7 yayını hiç kaçırmadan izledi", "Watched 7 streams in a row"),
    "takip365": ("🏛️", "1 yıllık takipçi", "1-year follower", "1 yıldır takipte", "Following for a year"),
    "sohbet":   ("💬", "Sohbetin yıldızı", "Chat star", "Son yayında en çok yazan", "Top chatter of the last stream"),
    "hediye1":  ("🎁", "İlk hediye abonelik", "First gifted sub", "İlk kez abonelik hediye etti", "Gifted their first sub"),
    "saat50":   ("🔥", "50 saat izledi", "50 hours watched", "Toplam 50 saat izleme", "50 hours watched in total"),
    "takip180": ("📅", "6 aylık takipçi", "6-month follower", "6 aydır takipte", "Following for 6 months"),
    "saat10":   ("🎧", "10 saat izledi", "10 hours watched", "Toplam 10 saat izleme", "10 hours watched in total"),
}
# Aynı ailenin yalnız en yükseği isim yanında görünsün
FAMILY = {"saat250": "saat", "saat100": "saat", "saat50": "saat", "saat10": "saat",
          "hediye10": "hediye", "hediye1": "hediye", "seri30": "seri", "seri7": "seri",
          "takip365": "takip", "takip180": "takip", "ay1": "ay", "aykursu": "ay"}


def js_obj(path, var=None):
    return V.oku(HERE / path)


def load_snaps():
    snaps = {}
    for f in sorted((HERE / "anlik").glob("????-??-??.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        # anahtar küçük harf (Botrix'te adın büyük/küçük harfi değişirse seri/ay hesabı kopmasın)
        snaps[datetime.date.fromisoformat(f.stem)] = {
            n.lower(): {"name": n, "wm": v.get("wm", v.get("hours", 0) * 60), "xp": v.get("xp", 0), "g": v.get("g", 0), "since": v.get("since")}
            for n, v in d.items() if n.lower() not in BOTS}
    return snaps


def score(a, b):
    wm = max(0, a["wm"] - b.get("wm", 0)); xp = max(0, a["xp"] - b.get("xp", 0)); g = max(0, a["g"] - b.get("g", 0))
    return wm / 60 + xp / 200 + g * 20


def main():
    users = {}  # küçük harf ad -> {id: ek_bilgi}
    names = {}  # küçük harf -> görünen ad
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
            for lim, rid in ((250, "saat250"), (100, "saat100"), (50, "saat50"), (10, "saat10")):
                if h >= lim:
                    give(n, rid); break
            if v.get("since"):
                try:
                    days = (today - datetime.date.fromisoformat(v["since"])).days
                    if days >= 365: give(n, "takip365")
                    elif days >= 180: give(n, "takip180")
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

    # 7) VIP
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
    }
    # Rozetler her seferinde baştan hesaplanır; girdilerden biri eski/hatalıysa "eski" işaretlenir
    durum = "ok" if all(v == "ok" for v in kaynaklar.values()) else "eski"
    V.yaz(HERE / "rozetler.js", "DAVOLTA_ROZET", out, "rozetler", durum=durum, kaynaklar=kaynaklar, guncellendi=V.iso(V.simdi()))
    print("rozetler.js yazıldı:", len(out_users), "kişi,", sum(len(v) for v in out_users.values()), "rozet")


if __name__ == "__main__":
    main()

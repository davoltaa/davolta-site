"""Davolta sitesi veri güncelleyici -> data.js + anlik/<TR tarihi>.json

Botrix (izleme süresi, seviye, XP) ve Kick (hediye abonelik, takipçi) verilerini çeker,
tek bir "sadakat puanı"nda birleştirir. Puan = saat + XP/200 + hediye×20.
Çalıştır:  uv run --python 3.12 python guncelle.py

Saat: tüm tarihler Türkiye saati (veri_ortak.TR). Action 06:00 TR'de çalışır; o sabahın görüntüsü
bir önceki gecenin yayınını içerir, böylece gece yarısını geçen yayın başladığı güne/aya sayılır.
Hata: Botrix çökerse data.js'in eski verisi korunur ve "eski" işaretlenir, anlik/ görüntüsü yazılmaz.
Kick çökerse hediye sayıları son görüntüden alınır (sıfırlanmaz), bu ayın hediyecileri ay değiştiyse boşalır.
"""
import json, datetime, pathlib, urllib.request

import veri_ortak as V

HERE = pathlib.Path(__file__).parent
DATA = HERE / "data.js"
SNAPDIR = HERE / "anlik"
CHANNEL = "davoltaa"
BOTS = V.BOTS
UA = {"User-Agent": "Mozilla/5.0 (davolta-site updater)"}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode("utf-8"))


def puan(wm, xp, g):
    return wm / 60 + xp / 200 + g * 20


def since_of(x):
    fa = x.get("followage")
    if not isinstance(fa, dict):
        return None
    return V.tr_tarih(fa.get("date")) or None


# ---------- anlık görüntüler ----------
def load_snap(f):
    """Görüntü -> {küçük harf ad: {name, wm, xp, g}}. Eski biçim (hours) da okunur."""
    d = json.loads(pathlib.Path(f).read_text(encoding="utf-8"))
    out = {}
    for n, v in d.items():
        if n.lower() in BOTS:
            continue
        out[n.lower()] = {"name": n, "wm": v.get("wm", v.get("hours", 0) * 60), "xp": v.get("xp", 0), "g": v.get("g", 0)}
    return out


def snap_files(snapdir=None):
    out = {}
    for f in pathlib.Path(snapdir or SNAPDIR).glob("????-??-??.json"):
        try:
            out[datetime.date.fromisoformat(f.stem)] = f
        except ValueError:
            pass
    return out


def _sirala(rows):
    rows.sort(key=lambda r: (-r["_s"], -r["_wm"], r["name"].lower()))
    for r in rows:
        r.pop("_s"); r.pop("_wm")
    return rows


def period(raw, snaps, start, today):
    """raw: {küçük ad: {name, wm, xp, g, lv, since}} bugünkü değerler.
    snaps: {tarih: {küçük ad: {...}}} bugünden önceki görüntüler.
    Dönem tabanı = start ile bugün arasındaki ilk görüntü. Tabanda olmayan biri (ilk 20'ye sonradan girdi)
    için dönem içindeki ilk görünüşü taban alınır; hiç görünmemişse dönemde sayılmaz (tüm zamanlar
    toplamı aylıkmış gibi sayılmasın diye)."""
    cands = sorted(d for d in snaps if start <= d < today)
    rows = []
    if not cands and start >= today:
        # dönem bugün başlıyor (ör. ayın 1'i): sıralama sıfırdan başlar, tüm zamanlar gösterilmez.
        # Bugünkü görüntü yarınki çalıştırmada taban olur.
        return {"ok": True, "since": today.isoformat(), "top": []}
    if not cands:
        for v in raw.values():
            s = puan(v["wm"], v["xp"], v["g"])
            rows.append({"name": v["name"], "level": v["lv"], "since": v.get("since"), "hours": round(v["wm"] / 60, 1),
                         "xp": v["xp"], "gifts": v["g"], "score": round(s, 1), "_s": s, "_wm": v["wm"]})
        return {"ok": False, "since": None, "top": _sirala(rows)[:20]}
    for k, v in raw.items():
        b = next((snaps[d][k] for d in cands if k in snaps[d]), None)
        if b is None:
            continue
        wm = max(0, v["wm"] - b["wm"]); xp = max(0, v["xp"] - b["xp"]); g = max(0, v["g"] - b["g"])
        s = puan(wm, xp, g)
        if s <= 0:
            continue
        rows.append({"name": v["name"], "level": v["lv"], "since": v.get("since"), "hours": round(wm / 60, 1),
                     "xp": xp, "gifts": g, "score": round(s, 1), "_s": s, "_wm": wm})
    return {"ok": True, "since": cands[0].isoformat(), "top": _sirala(rows)[:20]}


def build(botrix, gifts, today, snaps):
    """botrix: Botrix listesi, gifts: {küçük ad: hediye}, snaps: bugünden önceki görüntüler.
    -> (bugünün görüntüsü {Görünen ad: {...}}, loyal listesi, periods)"""
    raw = {}
    for x in botrix:
        name = (x.get("name") or "").strip()
        if not name or name.lower() in BOTS:
            continue
        raw[name.lower()] = {"name": name, "wm": int(x.get("watchtime") or 0), "xp": int(x.get("xp") or 0),
                             "lv": int(x.get("level") or 0), "since": since_of(x), "g": int(gifts.get(name.lower(), 0))}
    people = []
    for v in raw.values():
        s = puan(v["wm"], v["xp"], v["g"])
        people.append({"name": v["name"], "level": v["lv"], "hours": round(v["wm"] / 60), "xp": v["xp"],
                       "gifts": v["g"], "score": round(s), "since": v["since"], "_s": s, "_wm": v["wm"]})
    periods = {
        "day": period(raw, snaps, today - datetime.timedelta(days=1), today),
        "week": period(raw, snaps, today - datetime.timedelta(days=7), today),
        "month": period(raw, snaps, today.replace(day=1), today),
    }
    snap = {v["name"]: {"wm": v["wm"], "xp": v["xp"], "lv": v["lv"], "since": v["since"], "g": v["g"]} for v in raw.values()}
    return snap, _sirala(people)[:20], periods


def main():
    now = V.simdi(); today = now.date()
    prev = V.oku(DATA) or {}
    prev_meta = V.oku_durum(DATA)
    prev_month = (prev_meta.get("guncellendi") or prev.get("updated") or "")[:7]
    kaynaklar = {}

    try:
        botrix = get(f"https://botrix.live/api/public/leaderboard?platform=kick&user={CHANNEL}")
        if not isinstance(botrix, list):
            raise ValueError("Botrix beklenmeyen yanıt")
        kaynaklar["botrix"] = "ok"
    except Exception as e:
        print("Botrix alınamadı, data.js'in eski verisi korunuyor:", e)
        V.yaz(DATA, "DAVOLTA", prev, "data", durum="eski" if prev else "hata", hata="Botrix: " + V.kisa_hata(e),
              kaynaklar={"botrix": "hata"})
        return

    snaps = {d: load_snap(f) for d, f in snap_files().items() if d < today}
    last_snap = snaps[max(snaps)] if snaps else {}

    try:
        kick_lb = get(f"https://kick.com/api/v2/channels/{CHANNEL}/leaderboards")
        gifts = {g["username"].lower(): int(g["quantity"]) for g in kick_lb.get("gifts", []) if g.get("username")}
        gifters = [{"name": g["username"], "n": g["quantity"]} for g in kick_lb.get("gifts", []) if g["username"].lower() not in BOTS][:6]
        gifters_month = [{"name": g["username"], "n": g["quantity"]} for g in kick_lb.get("gifts_month", []) if g["username"].lower() not in BOTS][:3]
        kaynaklar["kick_hediye"] = "ok"
    except Exception as e:  # Kick bazen bot korumasıyla reddeder
        print("Kick leaderboard alınamadı, hediyeler son görüntüden:", e)
        gifts = {k: v["g"] for k, v in last_snap.items()}
        for g in prev.get("gifters", []):
            gifts[g["name"].lower()] = max(gifts.get(g["name"].lower(), 0), g["n"])
        gifters = prev.get("gifters", [])
        gifters_month = prev.get("gifters_month", []) if prev_month == now.strftime("%Y-%m") else []
        kaynaklar["kick_hediye"] = "eski"

    try:
        followers = get(f"https://kick.com/api/v2/channels/{CHANNEL}").get("followers_count")
        if not isinstance(followers, int):
            raise ValueError("followers_count yok")
        kaynaklar["kick_takipci"] = "ok"
    except Exception as e:
        print("Kick takipçi alınamadı:", e)
        followers = prev.get("kick_followers")
        kaynaklar["kick_takipci"] = "eski"

    snap, loyal, periods = build(botrix, gifts, today, snaps)
    SNAPDIR.mkdir(exist_ok=True)
    sf = SNAPDIR / f"{today.isoformat()}.json"
    # Görüntü "o sabahki durum"dur. Gün içinde elle tekrar çalıştırılırsa yalnız 06:00-18:00 arası
    # (yayın yokken) üzerine yazılır; akşam/gece çalıştırma yarım yayını tabana katmasın.
    if not sf.exists() or 6 <= now.hour < 18:
        sf.write_text(json.dumps(snap, ensure_ascii=False), encoding="utf-8")
    else:
        print("Bugünün görüntüsü zaten var, yayın saatinde üzerine yazılmadı:", sf.name)

    data = {
        "periods": periods,
        "updated": today.isoformat(),
        "kick_followers": followers,
        "loyal": loyal,
        "gifters": gifters,
        "gifters_month": gifters_month,
    }
    durum = "ok" if all(v == "ok" for v in kaynaklar.values()) else "eski"
    # Botrix tazeyse sıralama taze; "eski" yalnız hediye/takipçi kısmı için (kaynaklar'da yazıyor)
    V.yaz(DATA, "DAVOLTA", data, "data", durum=durum, kaynaklar=kaynaklar, guncellendi=V.iso(now))
    print("data.js yazıldı:", data["updated"], "|", len(loyal), "izleyici,", len(gifters), "hediyeci |", kaynaklar)


if __name__ == "__main__":
    main()

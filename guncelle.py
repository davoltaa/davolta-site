"""Davolta sitesi veri güncelleyici.

Botrix (izleme süresi, seviye, XP) ve Kick (hediye abonelik, takipçi) verilerini çeker,
tek bir "sadakat puanı"nda birleştirir ve data.js dosyasına yazar.
Çalıştır:  uv run --python 3.12 python guncelle.py
"""
import json, datetime, pathlib, urllib.request

HERE = pathlib.Path(__file__).parent
CHANNEL = "davoltaa"
BOTS = {"kickbot", "botrix", "davoltaa", "streamelements", "nightbot"}
UA = {"User-Agent": "Mozilla/5.0 (davolta-site updater)"}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode("utf-8"))


def previous():
    """Önceki data.js'i oku (Kick reddederse eski hediye verisini korumak için)."""
    f = HERE / "data.js"
    if not f.exists():
        return {}
    txt = f.read_text(encoding="utf-8").strip()
    try:
        return json.loads(txt[txt.index("=") + 1:].rstrip(";"))
    except Exception:
        return {}


def main():
    prev = previous()
    botrix = get(f"https://botrix.live/api/public/leaderboard?platform=kick&user={CHANNEL}")
    try:
        kick_lb = get(f"https://kick.com/api/v2/channels/{CHANNEL}/leaderboards")
    except Exception as e:  # Kick bazen bot korumasıyla reddeder -> eski veriyi kullan
        print("Kick leaderboard alınamadı, önceki veri korunuyor:", e)
        kick_lb = {"gifts": [{"username": g["name"], "quantity": g["n"]} for g in prev.get("gifters", [])],
                   "gifts_month": [{"username": g["name"], "quantity": g["n"]} for g in prev.get("gifters_month", [])]}
    try:
        followers = get(f"https://kick.com/api/v2/channels/{CHANNEL}").get("followers_count")
    except Exception:
        followers = prev.get("kick_followers")

    gifts = {g["username"].lower(): g["quantity"] for g in kick_lb.get("gifts", [])}
    people = []
    for x in botrix:
        name = x["name"]
        if name.lower() in BOTS:
            continue
        hours = round(x.get("watchtime", 0) / 60)
        xp = x.get("xp", 0)
        g = gifts.get(name.lower(), 0)
        score = round(hours + xp / 200 + g * 20)
        fa = x.get("followage")
        since = fa.get("date", "")[:10] if isinstance(fa, dict) else None
        people.append({"name": name, "level": x.get("level", 0), "hours": hours, "xp": xp,
                       "gifts": g, "score": score, "since": since})
    people.sort(key=lambda p: p["score"], reverse=True)

    # --- dönemler: her çalıştırmada anlık görüntü sakla, geçmiş görüntüyle farkı al ---
    snapdir = HERE / "anlik"; snapdir.mkdir(exist_ok=True)
    today = datetime.date.today()
    raw = {x["name"]: {"wm": x.get("watchtime", 0), "xp": x.get("xp", 0), "lv": x.get("level", 0), "since": (x["followage"].get("date", "")[:10] if isinstance(x.get("followage"), dict) else None)}
           for x in botrix if x["name"].lower() not in BOTS}
    for n in raw:
        raw[n]["g"] = gifts.get(n.lower(), 0)
    (snapdir / f"{today.isoformat()}.json").write_text(json.dumps(raw, ensure_ascii=False), encoding="utf-8")

    def load(f):
        d = json.loads(f.read_text(encoding="utf-8"))
        # eski biçim (hours/xp) uyumluluğu
        return {n: {"wm": v.get("wm", v.get("hours", 0) * 60), "xp": v.get("xp", 0), "g": v.get("g", 0)} for n, v in d.items()}

    snaps = {datetime.date.fromisoformat(f.stem): f for f in snapdir.glob("????-??-??.json")}
    def base_for(start):
        # dönem başlangıcına en yakın (o gün ya da sonrası, bugünden önce) görüntü
        cands = sorted(d for d in snaps if start <= d < today)
        return (load(snaps[cands[0]]), cands[0]) if cands else (None, None)

    def period(start):
        base, bdate = base_for(start)
        rows = []
        for n, v in raw.items():
            b = (base or {}).get(n, {"wm": 0, "xp": 0, "g": 0}) if base is not None else {"wm": 0, "xp": 0, "g": 0}
            wm = max(0, v["wm"] - b["wm"]); xp = max(0, v["xp"] - b["xp"]); g = max(0, v["g"] - b["g"])
            rows.append({"name": n, "level": v["lv"], "since": v.get("since"), "hours": round(wm / 60, 1), "xp": xp, "gifts": g,
                         "score": round(wm / 60 + xp / 200 + g * 20, 1)})
        rows.sort(key=lambda r: r["score"], reverse=True)
        if base is not None:
            rows = [r for r in rows if r["score"] > 0]
        return {"ok": base is not None, "since": bdate.isoformat() if bdate else None, "top": rows[:20]}

    periods = {
        "day": period(today - datetime.timedelta(days=1)),
        "week": period(today - datetime.timedelta(days=7)),
        "month": period(today.replace(day=1)),
    }

    data = {
        "periods": periods,
        "updated": datetime.date.today().isoformat(),
        "kick_followers": followers,
        "loyal": people[:20],
        "gifters": [{"name": g["username"], "n": g["quantity"]} for g in kick_lb.get("gifts", []) if g["username"].lower() not in BOTS][:6],
        "gifters_month": [{"name": g["username"], "n": g["quantity"]} for g in kick_lb.get("gifts_month", []) if g["username"].lower() not in BOTS][:3],
    }
    (HERE / "data.js").write_text("window.DAVOLTA=" + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print("data.js yazıldı:", data["updated"], "|", len(data["loyal"]), "izleyici,", len(data["gifters"]), "hediyeci")


if __name__ == "__main__":
    main()

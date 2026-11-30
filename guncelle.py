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

    # --- aylık: her çalıştırmada anlık görüntü sakla, ayın ilk görüntüsüyle farkı al ---
    snapdir = HERE / "anlik"; snapdir.mkdir(exist_ok=True)
    today = datetime.date.today()
    (snapdir / f"{today.isoformat()}.json").write_text(json.dumps(
        {p["name"]: {"hours": p["hours"], "xp": p["xp"]} for p in people}, ensure_ascii=False), encoding="utf-8")
    month_snaps = sorted(f for f in snapdir.glob(f"{today.strftime('%Y-%m')}-*.json"))
    base = json.loads(month_snaps[0].read_text(encoding="utf-8")) if month_snaps else {}
    monthly_ok = bool(month_snaps) and month_snaps[0].stem != today.isoformat()
    gm = {g["username"].lower(): g["quantity"] for g in kick_lb.get("gifts_month", [])}
    month = []
    for p in people:
        b = base.get(p["name"], {"hours": 0, "xp": 0}) if monthly_ok else {"hours": 0, "xp": 0}
        h = max(0, p["hours"] - b["hours"]); x = max(0, p["xp"] - b["xp"]); g = gm.get(p["name"].lower(), 0)
        month.append({"name": p["name"], "level": p["level"], "hours": h, "xp": x, "gifts": g,
                      "score": round(h + x / 200 + g * 20)})
    month.sort(key=lambda p: p["score"], reverse=True)

    data = {
        "monthly_ok": monthly_ok,
        "month_top": month[:3],
        "updated": datetime.date.today().isoformat(),
        "kick_followers": followers,
        "loyal": people[:10],
        "gifters": [{"name": g["username"], "n": g["quantity"]} for g in kick_lb.get("gifts", []) if g["username"].lower() not in BOTS][:6],
        "gifters_month": [{"name": g["username"], "n": g["quantity"]} for g in kick_lb.get("gifts_month", []) if g["username"].lower() not in BOTS][:3],
    }
    (HERE / "data.js").write_text("window.DAVOLTA=" + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print("data.js yazıldı:", data["updated"], "|", len(data["loyal"]), "izleyici,", len(data["gifters"]), "hediyeci")


if __name__ == "__main__":
    main()

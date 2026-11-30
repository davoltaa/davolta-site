"""Son Kick yayın tekrarlarını ve küçük resimlerini hazırlar.

Kick API'den biten son 4 yayını alır. Her biri için yayının içinden bir kare
yakalar (ffmpeg) ve vod/<uuid>.jpg olarak kaydeder. Bilgileri vods.js'e yazar.
Çalıştır:  uv run --python 3.12 python vods.py   (ffmpeg gerekir)
"""
import json, pathlib, subprocess, urllib.request, datetime

HERE = pathlib.Path(__file__).parent
CHANNEL = "davoltaa"
OUT = HERE / "vod"; OUT.mkdir(exist_ok=True)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (davolta-site)"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode("utf-8"))


def grab(src, sec, dst):
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-ss", str(sec), "-i", src, "-frames:v", "1",
           "-vf", "scale=640:-2", "-q:v", "4", str(dst)]
    try:
        subprocess.run(cmd, check=True, timeout=120)
        return dst.exists()
    except Exception as e:
        print("kare alınamadı:", e)
        return False


def main():
    try:
        vids = get(f"https://kick.com/api/v2/channels/{CHANNEL}/videos")
    except Exception as e:
        print("Kick reddetti, vods.js değişmedi:", e)
        return
    done = [v for v in vids if (v.get("duration") or 0) > 0 and not v.get("is_live")][:4]
    items = []
    for v in done:
        uid = v["video"]["uuid"]
        dur = v["duration"] // 1000
        img = OUT / f"{uid}.jpg"
        if not img.exists() and v.get("source"):
            grab(v["source"], max(60, min(1800, dur // 3)), img)
        cats = v.get("categories") or []
        items.append({
            "uuid": uid,
            "title": v.get("session_title") or "",
            "game": cats[0]["name"] if cats else "",
            "start": (v.get("start_time") or "")[:10],
            "dur": dur,
            "views": v.get("views") or 0,
            "img": f"vod/{uid}.jpg" if img.exists() else None,
        })
    # artık kullanılmayan küçük resimleri sil
    keep = {i["uuid"] for i in items}
    for f in OUT.glob("*.jpg"):
        if f.stem not in keep:
            f.unlink()
    (HERE / "vods.js").write_text("window.DAVOLTA_VODS=" + json.dumps(items, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print("vods.js yazıldı:", len(items), "yayın,", sum(1 for i in items if i["img"]), "resim")


if __name__ == "__main__":
    main()

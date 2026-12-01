"""Son Kick yayın tekrarlarını ve küçük resimlerini hazırlar -> vods.js + vod/<uuid>.jpg

Kick API'den biten son 4 yayını alır. Her biri için yayının içinden bir kare
yakalar (ffmpeg) ve vod/<uuid>.jpg olarak kaydeder.
Alanlar: start = yayının başladığı TÜRKİYE günü (YYYY-MM-DD), baslangic/bitis = ISO zaman (+03:00),
dur = saniye. Göreceli zamanı ("2 gün önce") ön yüz baslangic'tan hesaplar.
Kick çökerse eski liste korunur ve durum "eski" olur (veri_ortak).
Çalıştır:  uv run --python 3.12 python vods.py   (ffmpeg gerekir)
"""
import datetime, json, pathlib, subprocess, urllib.request

import veri_ortak as V

HERE = pathlib.Path(__file__).parent
CHANNEL = "davoltaa"
OUT = HERE / "vod"; OUT.mkdir(exist_ok=True)
JS = HERE / "vods.js"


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


def item(v, img_exists):
    uid = v["video"]["uuid"]
    dur = int(v["duration"]) // 1000
    bas = V.utc_to_tr(v.get("start_time"))
    cats = v.get("categories") or []
    return {
        "uuid": uid,
        "title": v.get("session_title") or "",
        "game": cats[0]["name"] if cats else "",
        "start": bas.date().isoformat() if bas else "",
        "baslangic": V.iso(bas),
        "bitis": V.iso(bas + datetime.timedelta(seconds=dur)) if bas else None,
        "dur": dur,
        "views": v.get("views") or 0,
        "img": f"vod/{uid}.jpg" if img_exists else None,
    }


def main():
    try:
        vids = get(f"https://kick.com/api/v2/channels/{CHANNEL}/videos")
        if not isinstance(vids, list):
            raise ValueError("Kick beklenmeyen yanıt")
    except Exception as e:
        old = V.oku(JS)
        print("Kick reddetti, eski yayın listesi korunuyor:", e)
        V.yaz(JS, "DAVOLTA_VODS", old or [], "vods", durum="eski" if old else "hata", hata="Kick: " + V.kisa_hata(e))
        return
    # Boş liste hata değildir (kanalda henüz kayıt yok) -> durum ok, liste boş
    done = [v for v in vids if (v.get("duration") or 0) > 0 and not v.get("is_live")][:4]
    items = []
    for v in done:
        uid = v["video"]["uuid"]
        img = OUT / f"{uid}.jpg"
        if not img.exists() and v.get("source"):
            dur = int(v["duration"]) // 1000
            grab(v["source"], max(60, min(1800, dur // 3)), img)
        items.append(item(v, img.exists()))
    # artık kullanılmayan küçük resimleri sil
    keep = {i["uuid"] for i in items}
    for f in OUT.glob("*.jpg"):
        if f.stem not in keep:
            f.unlink()
    V.yaz(JS, "DAVOLTA_VODS", items, "vods")
    print("vods.js yazıldı:", len(items), "yayın,", sum(1 for i in items if i["img"]), "resim")


if __name__ == "__main__":
    main()

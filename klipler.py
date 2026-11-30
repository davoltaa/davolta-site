"""Kick'te en son alınan klipleri klipler.js'e yazar.
Çalıştır:  uv run --python 3.12 python klipler.py
"""
import json, pathlib, urllib.request

HERE = pathlib.Path(__file__).parent
CHANNEL = "davoltaa"


def main():
    req = urllib.request.Request(f"https://kick.com/api/v2/channels/{CHANNEL}/clips?sort=date&time=all",
                                 headers={"User-Agent": "Mozilla/5.0 (davolta-site)"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            d = json.loads(r.read().decode("utf-8"))
    except Exception as e:
        print("Kick reddetti, klipler.js değişmedi:", e)
        return
    clips = d.get("clips", d) if isinstance(d, dict) else d
    out = []
    for c in clips[:8]:
        out.append({
            "id": c["id"],
            "title": c.get("title") or "",
            "thumb": c.get("thumbnail_url"),
            "dur": c.get("duration") or 0,
            "views": c.get("views") or c.get("view_count") or 0,
            "game": (c.get("category") or {}).get("name", ""),
            "by": (c.get("creator") or {}).get("username", ""),
            "at": (c.get("created_at") or "")[:10],
        })
    (HERE / "klipler.js").write_text("window.DAVOLTA_CLIPS=" + json.dumps(out, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print("klipler.js yazıldı:", len(out), "klip")


if __name__ == "__main__":
    main()

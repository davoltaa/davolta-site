"""Kick'te en son alınan klipleri klipler.js'e yazar.
Alanlar: at = klibin alındığı TÜRKİYE günü (YYYY-MM-DD), zaman = ISO zaman (+03:00).
Göreceli zamanı ("2 gün önce") ön yüz zaman'dan hesaplar.
Kick çökerse eski liste korunur ve durum "eski" olur (veri_ortak).
Çalıştır:  uv run --python 3.12 python klipler.py
"""
import json, pathlib, urllib.request

import veri_ortak as V

HERE = pathlib.Path(__file__).parent
CHANNEL = "davoltaa"
JS = HERE / "klipler.js"


def item(c):
    return {
        "id": c["id"],
        "title": c.get("title") or "",
        "thumb": c.get("thumbnail_url"),
        "dur": c.get("duration") or 0,
        "views": c.get("views") or c.get("view_count") or 0,
        "game": (c.get("category") or {}).get("name", ""),
        "by": (c.get("creator") or {}).get("username", ""),
        "at": V.tr_tarih(c.get("created_at")),
        "zaman": V.tr_iso(c.get("created_at")),
    }


def main():
    req = urllib.request.Request(f"https://kick.com/api/v2/channels/{CHANNEL}/clips?sort=date&time=all",
                                 headers={"User-Agent": "Mozilla/5.0 (davolta-site)"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            d = json.loads(r.read().decode("utf-8"))
        clips = d.get("clips") if isinstance(d, dict) else d
        if not isinstance(clips, list):
            raise ValueError("Kick beklenmeyen yanıt")
    except Exception as e:
        old = V.oku(JS)
        print("Kick reddetti, eski klip listesi korunuyor:", e)
        V.yaz(JS, "DAVOLTA_CLIPS", old or [], "klipler", durum="eski" if old else "hata", hata="Kick: " + V.kisa_hata(e))
        return
    out = [item(c) for c in clips[:8]]
    V.yaz(JS, "DAVOLTA_CLIPS", out, "klipler")
    print("klipler.js yazıldı:", len(out), "klip")


if __name__ == "__main__":
    main()

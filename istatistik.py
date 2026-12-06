"""Sitedeki elle yazılmış sayıların yerine geçen istatistik.js'i üretir (window.DAVOLTA_ISTAT).

Girdiler (ağdan sadece Worker'a gider, gerisi diğer betiklerin çıktısı):
  data.js       Kick takipçi (guncelle.py)
  videolar.js   YouTube abone (yt-dlp), video/short/yayın/klip listesi ve izlenmeleri (videolar.py)
  Worker GET /takipci  Instagram/TikTok: resmî API (anahtar varsa) ya da yönetim panelinden elle giriş; son bilinen değer
  istatistik.js önceki değerler (kaynak çökerse korunur)
Her takipçi sayısının yanında kaynak ("oto" | "elle") ve tarih (TR günü) durur; ön yüz eskiyse belirtebilir.
Çalıştır:  uv run --python 3.12 python istatistik.py   (guncelle.py ve videolar.py'den sonra)
"""
import json, pathlib, urllib.request

import veri_ortak as V

HERE = pathlib.Path(__file__).parent
JS = HERE / "istatistik.js"
WORKER = "https://davolta-giris.davolta.workers.dev"
# Worker'da kayıt yokken son çare: sitede 2026-11-30'da elle yazılı olan sayılar
TOHUM = {"kick": 516, "youtube": 1530, "instagram": 1375, "tiktok": 259}
TOHUM_TARIH = "2026-11-30"
WKEY = {"kick": "kick", "youtube": "yt", "instagram": "ig", "tiktok": "tt"}


def worker_takipci():
    """Worker /takipci -> {kick|yt|ig|tt: {n, d}} (son bilinen). Uç yoksa/çökerse None."""
    try:
        req = urllib.request.Request(WORKER + "/takipci", headers={"User-Agent": "davolta-site istatistik"})
        with urllib.request.urlopen(req, timeout=20) as r:
            d = json.loads(r.read().decode("utf-8"))
        return d if isinstance(d, dict) else None
    except Exception as e:
        print("Worker /takipci alınamadı:", e)
        return None


def sec(*adaylar):
    """En yeni tarihli adayı seç; aynı günse önce gelen (oto) kazanır. aday = {n, kaynak, tarih} | None"""
    best = None
    for a in adaylar:
        if not a or not isinstance(a.get("n"), int) or a["n"] < 0:
            continue
        if best is None or (a.get("tarih") or "") > (best.get("tarih") or ""):
            best = a
    return best


def video_ozet(v):
    return {k: v.get(k) for k in ("t", "id", "title", "url", "img", "views", "dur", "date", "ts", "game") if v.get(k) is not None}


def hesapla(data, data_meta, vid, wk, prev, bugun):
    prev_t = (prev or {}).get("takipci") or {}
    wk = wk or {}

    def wk_aday(p):
        x = wk.get(WKEY[p])
        if isinstance(x, dict) and isinstance(x.get("n"), int):
            # Worker "k": "oto" (resmî API / otomatik) | "elle" (yönetim paneli) | "tohum" (hiç kayıt yok). Eski Worker "k" vermez.
            k = x.get("k") or ("elle" if p in ("instagram", "tiktok") else "oto")
            return {"n": x["n"], "kaynak": "oto" if k == "oto" else "elle", "tarih": x.get("d")}
        return None

    kick_oto = None
    if isinstance((data or {}).get("kick_followers"), int):
        k_ok = ((data_meta or {}).get("kaynaklar") or {}).get("kick_takipci", "ok") == "ok"
        kick_oto = {"n": data["kick_followers"], "kaynak": "oto",
                    "tarih": bugun if k_ok else (prev_t.get("kick") or {}).get("tarih") or (data.get("updated"))}
    kanal = (vid or {}).get("kanal") or {}
    yt_oto = {"n": kanal["yt_abone"], "kaynak": "oto", "tarih": kanal.get("yt_abone_tarih")} if kanal.get("yt_abone") else None

    takipci = {}
    for p in ("kick", "youtube", "instagram", "tiktok"):
        oto = {"kick": kick_oto, "youtube": yt_oto}.get(p)
        tohum = {"n": TOHUM[p], "kaynak": "elle", "tarih": TOHUM_TARIH}
        takipci[p] = sec(oto, wk_aday(p), prev_t.get(p), tohum)

    items = (vid or {}).get("items") or []
    uzun = [i for i in items if i.get("t") == "video"]
    short = [i for i in items if i.get("t") == "short"]
    son = sorted([i for i in uzun if i.get("date")], key=lambda i: i.get("ts") or i["date"], reverse=True)
    out = {
        "takipci": takipci,
        "toplam_takipci": sum(v["n"] for v in takipci.values() if v),
        "youtube": {
            "video_sayisi": len(uzun),
            "short_sayisi": len(short),
            "toplam_izlenme": sum(int(i.get("views") or 0) for i in uzun + short),
            "en_cok_izlenen": [video_ozet(i) for i in sorted(uzun, key=lambda i: -int(i.get("views") or 0))[:4]],
            "en_cok_izlenen_short": [video_ozet(i) for i in sorted(short, key=lambda i: -int(i.get("views") or 0))[:4]],
            # sitedeki "En çok izlenenler" uzun video + Short karışık; YouTube izlenmeyi yuvarlak verir (37K gibi)
            "en_cok_izlenen_tum": [video_ozet(i) for i in sorted(uzun + short, key=lambda i: -int(i.get("views") or 0))[:4]],
            "son_videolar": [video_ozet(i) for i in son[:4]],
        },
        "kick": {
            "yayin_sayisi": sum(1 for i in items if i.get("t") == "yayin"),
            "klip_sayisi": sum(1 for i in items if i.get("t") == "klip"),
            "klip_sayisi_tam": bool(kanal.get("klip_tam", True)),
        },
    }
    return out


def main():
    data = V.oku(HERE / "data.js")
    data_meta = V.oku_durum(HERE / "data.js")
    vid = V.oku(HERE / "videolar.js")
    vid_meta = V.oku_durum(HERE / "videolar.js")
    prev = V.oku(JS)
    wk = worker_takipci()
    out = hesapla(data, data_meta, vid, wk, prev, V.bugun().isoformat())
    kaynaklar = {
        "data": data_meta.get("durum", "hata") if data else "hata",
        "videolar": vid_meta.get("durum", "hata") if vid else "hata",
        "elle_takipci": "ok" if wk else "yok",
    }
    # "elle_takipci: yok" = Worker ucu henüz yok/çöktü; IG/TikTok önceki/tohum değerlerle kalır
    durum = "ok" if kaynaklar["data"] == "ok" and kaynaklar["videolar"] == "ok" else "eski"
    if not data and not vid and not prev:
        durum = "hata"
    V.yaz(JS, "DAVOLTA_ISTAT", out, "istatistik", durum=durum, kaynaklar=kaynaklar, guncellendi=V.iso(V.simdi()))
    t = out["takipci"]
    print("istatistik.js yazıldı:", {k: (v["n"], v["kaynak"], v["tarih"]) for k, v in t.items() if v},
          "| toplam", out["toplam_takipci"], "| klip", out["kick"]["klip_sayisi"], "|", kaynaklar)


if __name__ == "__main__":
    main()

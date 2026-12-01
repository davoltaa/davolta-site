"""Tüm videolar sayfası (videolar.html) için videolar.js'i üretir.

Kaynaklar:
  - YouTube uzun videolar + Shorts: yt-dlp --flat-playlist (yoksa kanalın RSS'i)
  - YouTube yayın tarihleri: kanalın RSS'i (son 15 video)
  - Kick yayın tekrarları ve klipleri: kick.com/api/v2
Bir kaynak hata verirse o türün eski verisi korunur, dosya bozulmaz; durum "eski" olur (veri_ortak).
Tarih: date = TÜRKİYE günü (YYYY-MM-DD), ts = ISO zaman (+03:00, varsa). Göreceli zamanı ön yüz ts/date'ten hesaplar.
kanal.yt_abone = YouTube abone sayısı (yt-dlp), istatistik.py kullanır.
Çalıştır:  uv run --python 3.12 --with yt-dlp python videolar.py
GitHub Actions her gün çalıştırır (.github/workflows/guncelle.yml).
"""
import json, pathlib, re, subprocess, sys, urllib.parse, urllib.request, datetime
import xml.etree.ElementTree as ET

import veri_ortak as V

HERE = pathlib.Path(__file__).parent
OUT = HERE / "videolar.js"
YT_HANDLE = "davoltaa"
YT_CHANNEL_ID = "UC8WGp5WsWjYAdcz7gpw_Xpw"
KICK = "davoltaa"
UA = {"User-Agent": "Mozilla/5.0 (davolta-site)"}

# Başlıkta geçen kelime -> oyun adı (YouTube'da kategori bilgisi yok, başlıktan tahmin)
OYUNLAR = [
    ("phasm", "Phasmophobia"), ("willow street", "Phasmophobia"), ("sifir kanit", "Phasmophobia"),
    ("gta6", "Grand Theft Auto VI"), ("gta 6", "Grand Theft Auto VI"),
    ("dead as disco", "Dead as Disco"), ("scary game", "Scary Game 2"),
    ("backrooms", "Escape the Backrooms"), ("mirage", "Assassin's Creed Mirage"),
    ("r.e.p.o", "R.E.P.O."), ("#repo", "R.E.P.O."), ("repofunny", "R.E.P.O."),
    ("megabonk", "Megabonk"), ("swiftplay", "League of Legends"), ("jungle", "League of Legends"),
    ("cho gath", "League of Legends"), ("shaco", "League of Legends"), ("#lol", "League of Legends"),
    ("leagueoflegends", "League of Legends"), ("rito", "League of Legends"),
    ("apex", "Apex Legends"), ("mastiff", "Apex Legends"), ("pathfinder", "Apex Legends"), ("airstrike", "Apex Legends"),
    ("just cause", "Just Cause 2"), ("karahan", "Karahan Online"), ("wardogs", "Wardogs"),
    ("nfs", "Need for Speed"), ("cs2", "Counter-Strike 2"), ("csgo", "Counter-Strike 2"),
    ("burglin", "Burglin' Gnomes"), ("chivalr", "Chivalry 2"), ("steep", "Steep"),
    ("playrooms", "Playrooms"), ("space marine", "Warhammer 40,000: Space Marine II"),
    ("cyberpunk", "Cyberpunk 2077"), ("nirnroot", "The Elder Scrolls V: Skyrim"),
    ("kulaklik", "İnceleme"), ("mikrofon", "İnceleme"), ("havit", "İnceleme"),
]


def norm(s):
    s = (s or "").lower()
    for a, b in (("ı", "i"), ("İ", "i"), ("i̇", "i"), ("ş", "s"), ("ğ", "g"), ("ü", "u"), ("ö", "o"), ("ç", "c")):
        s = s.replace(a, b)
    return s


def oyun_bul(title):
    t = norm(title)
    for k, g in OYUNLAR:
        if k in t:
            return g
    return ""


def get_json(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def eski():
    """Önceki videolar.js'i okur (bir kaynak çökerse onun verisi korunur)."""
    return (V.oku(OUT) or {}).get("items", [])


def rss():
    """YouTube RSS: id -> (tarih, başlık). Son 15 yükleme."""
    out = {}
    try:
        req = urllib.request.Request(f"https://www.youtube.com/feeds/videos.xml?channel_id={YT_CHANNEL_ID}", headers=UA)
        with urllib.request.urlopen(req, timeout=20) as r:
            root = ET.fromstring(r.read())
        ns = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
        for e in root.findall("a:entry", ns):
            vid = e.findtext("yt:videoId", default="", namespaces=ns)
            link = e.find("a:link", ns)
            pub = e.findtext("a:published", default="", namespaces=ns)
            out[vid] = {
                "date": V.tr_tarih(pub), "ts": V.tr_iso(pub),
                "title": e.findtext("a:title", default="", namespaces=ns),
                "short": bool(link is not None and "/shorts/" in (link.get("href") or "")),
            }
    except Exception as ex:
        print("YouTube RSS alınamadı:", ex)
    return out


def ytdlp(tab):
    cmd = [sys.executable, "-m", "yt_dlp", "--flat-playlist", "-J", "--no-warnings", f"https://www.youtube.com/@{YT_HANDLE}/{tab}"]
    try:
        r = subprocess.run(cmd, capture_output=True, timeout=180)
        if r.returncode != 0:
            raise RuntimeError(r.stderr.decode("utf-8", "replace")[-300:])
        d = json.loads(r.stdout.decode("utf-8"))
        if d.get("channel_follower_count"):
            KANAL["yt_abone"] = int(d["channel_follower_count"])
        return d.get("entries") or []
    except Exception as ex:
        print(f"yt-dlp ({tab}) olmadı:", ex)
        return None


KANAL = {}


def youtube(old=()):
    """-> (öğeler, tam_mi). yt-dlp çökerse RSS'teki son 15 eski listeyle birleştirilir (tam_mi=False)."""
    dates = rss()
    items = []
    tam = True
    for tab, typ in (("videos", "video"), ("shorts", "short")):
        ents = ytdlp(tab)
        if ents is None:
            tam = False
            items += [i for i in old if i.get("t") == typ]
            continue
        for e in ents:
            vid = e.get("id")
            if not vid:
                continue
            r = dates.get(vid, {})
            items.append({
                "t": typ, "id": vid, "title": e.get("title") or r.get("title") or "",
                "url": f"https://www.youtube.com/{'shorts/' + vid if typ == 'short' else 'watch?v=' + vid}",
                "img": f"https://i.ytimg.com/vi/{vid}/mqdefault.jpg",
                "dur": int(e.get("duration") or 0), "views": int(e.get("view_count") or 0),
                "date": r.get("date", ""), "ts": r.get("ts"), "game": oyun_bul(e.get("title")),
            })
    if not tam and dates:  # yt-dlp çöktüyse RSS'teki yeni videoları eski listeye ekle
        have = {i["id"] for i in items}
        for vid, r in dates.items():
            if vid in have:
                continue
            typ = "short" if r["short"] else "video"
            items.append({"t": typ, "id": vid, "title": r["title"],
                          "url": f"https://www.youtube.com/{'shorts/' + vid if typ == 'short' else 'watch?v=' + vid}",
                          "img": f"https://i.ytimg.com/vi/{vid}/mqdefault.jpg", "dur": 0, "views": 0,
                          "date": r["date"], "ts": r["ts"], "game": oyun_bul(r["title"])})
    return items, tam


def kick_vods():
    vids = get_json(f"https://kick.com/api/v2/channels/{KICK}/videos")
    items = []
    for v in vids:
        if not (v.get("duration") or 0) or v.get("is_live"):
            continue
        uid = v["video"]["uuid"]
        cats = v.get("categories") or []
        img = HERE / "vod" / f"{uid}.jpg"
        items.append({
            "t": "yayin", "id": uid, "title": v.get("session_title") or "",
            "url": f"https://kick.com/{KICK}/videos/{uid}",
            "img": f"vod/{uid}.jpg" if img.exists() else "",
            "dur": int(v["duration"] // 1000), "views": int(v.get("views") or 0),
            "date": V.tr_tarih(v.get("start_time")), "ts": V.tr_iso(v.get("start_time")),
            "game": cats[0]["name"] if cats else "",
        })
    return items


def kick_clips(limit=200):
    items, cursor = [], None
    while len(items) < limit:
        url = f"https://kick.com/api/v2/channels/{KICK}/clips?sort=date&time=all"
        if cursor:
            url += "&cursor=" + urllib.parse.quote(cursor)
        d = get_json(url)
        clips = d.get("clips", []) if isinstance(d, dict) else d
        for c in clips:
            items.append({
                "t": "klip", "id": c["id"], "title": c.get("title") or "",
                "url": f"https://kick.com/{KICK}/clips/{c['id']}",
                "img": c.get("thumbnail_url") or "",
                "dur": int(c.get("duration") or 0), "views": int(c.get("views") or c.get("view_count") or 0),
                "date": V.tr_tarih(c.get("created_at")), "ts": V.tr_iso(c.get("created_at")),
                "game": (c.get("category") or {}).get("name", ""),
                "by": (c.get("creator") or {}).get("username", ""),
            })
        cursor = d.get("nextCursor") if isinstance(d, dict) else None
        if not cursor or not clips:
            break
    KANAL["klip_tam"] = len(items) < limit  # limit'e takıldıysa toplam klip sayısı bundan fazla olabilir
    return items


def main():
    old = eski()
    old_meta = V.oku(OUT) or {}
    keep = lambda types: [i for i in old if i.get("t") in types]
    sonuc, durum = [], {}

    yt, tam = youtube(old)
    if yt:
        sonuc += yt; durum["youtube"] = tam
        if not tam:
            print("yt-dlp eksik çalıştı, eski YouTube listesi + RSS kullanıldı")
    else:
        print("YouTube verisi yok, eskisi korunuyor"); sonuc += keep({"video", "short"}); durum["youtube"] = False

    for ad, fn, types in (("yayin", kick_vods, {"yayin"}), ("klip", kick_clips, {"klip"})):
        try:
            got = fn()
            # Kick sadece son birkaç yayını veriyor; eskileri silme, birleştir
            if ad == "yayin":
                ids = {g["id"] for g in got}
                got += [i for i in keep(types) if i["id"] not in ids]
            sonuc += got; durum[ad] = True
        except Exception as ex:
            print(f"Kick {ad} alınamadı, eskisi korunuyor:", ex)
            sonuc += keep(types); durum[ad] = False

    if not sonuc:
        print("Hiç veri yok, videolar.js'in yalnız durumu güncellendi")
        V.yaz(OUT, "DAVOLTA_ALL", old_meta or {"items": []}, "videolar", durum="eski" if old else "hata",
              hata="Hiçbir kaynak yanıt vermedi", indent=None)
        return
    sonuc.sort(key=lambda i: (i.get("ts") or i.get("date") or ""), reverse=True)
    kanal = dict(old_meta.get("kanal") or {})
    if KANAL.get("yt_abone"):
        kanal["yt_abone"] = KANAL["yt_abone"]; kanal["yt_abone_tarih"] = V.bugun().isoformat()
    if durum.get("klip"):
        kanal["klip_tam"] = KANAL.get("klip_tam", True)
    data = {"updated": V.bugun().isoformat(), "ok": durum, "kanal": kanal, "items": sonuc}
    kaynaklar = {k: ("ok" if v else "eski") for k, v in durum.items()}
    V.yaz(OUT, "DAVOLTA_ALL", data, "videolar", durum="ok" if all(durum.values()) else "eski",
          kaynaklar=kaynaklar, guncellendi=V.iso(V.simdi()), indent=None)
    say = {t: sum(1 for i in sonuc if i["t"] == t) for t in ("video", "short", "yayin", "klip")}
    print("videolar.js yazıldı:", say, "| kanal:", kanal)


if __name__ == "__main__":
    main()

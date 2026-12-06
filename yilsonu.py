"""Yıl sonu kartı verisi -> yilsonu.js  (window.DAVOLTA_YIL)

Kaynak (uydurma yok, sadece bu): Kick'in kendi sohbet geçmişi, D:/AI-Tools/yil-sonu/ham/*.jsonl
  (D:/AI-Tools/yil-sonu/cek.py ile çekilir; kick.com/api/v2/channels/<id>/messages, geriye doğru).
Her izleyici için: mesaj sayısı, yazdığı yayın gecesi, en uzun seri, ilk mesaj, en çok yazdığı ay/saat,
en sevdiği emote, en çok seslendiği kişi, abonelik rozeti, KickBot "aramıza katıldı" ile takip tarihi.
"Yayın gecesi" = TR saatiyle 08:00'den 08:00'e bir gece; o gece en az ESIK_GECE mesaj (botlar hariç) varsa sayılır.

Çalıştır:  uv run --python 3.12 python yilsonu.py
"""
import json, re, glob, pathlib, collections, datetime, sys

import veri_ortak as V

HERE = pathlib.Path(__file__).parent
HAM = pathlib.Path("D:/AI-Tools/yil-sonu/ham")
YIL = 2026
TR = datetime.timezone(datetime.timedelta(hours=3))
BOTS = set(V.BOTS) | {"kickbot", "botrix"}
YAYINCI = "davoltaa"
ESIK_GECE = 30        # bir gecenin "yayın gecesi" sayılması için en az mesaj
MIN_MESAJ = 3         # kartı olan izleyici: yılda en az bu kadar mesaj
EMOTE = re.compile(r"\[emote:(\d+):([^\]]+)\]")
ETIKET = re.compile(r"@([A-Za-z0-9_]{2,25})")
KATILDI = re.compile(r"aramıza katıldı\s+@([A-Za-z0-9_]{2,25})", re.I)


def oku():
    tum = {}
    for f in sorted(glob.glob(str(HAM / "*.jsonl"))):
        for satir in open(f, encoding="utf-8"):
            try:
                m = json.loads(satir)
            except Exception:
                continue
            tum[m["id"]] = m
    out = []
    for m in tum.values():
        t = datetime.datetime.fromisoformat(m["t"].replace("Z", "+00:00")).astimezone(TR)
        if t.year == YIL or (t.year == YIL + 1 and t.month == 1 and t.day == 1 and t.hour < 8):
            out.append((t, m))
    out.sort(key=lambda x: x[0])
    return out


def gece(t):
    return (t - datetime.timedelta(hours=8)).date().isoformat()


def main():
    msgs = oku()
    if not msgs:
        sys.exit("Ham veri yok: önce D:/AI-Tools/yil-sonu/cek.py")
    # --- yayın geceleri
    gm = collections.Counter(gece(t) for t, m in msgs if (m.get("u") or "").lower() not in BOTS)
    geceler = sorted(g for g, n in gm.items() if n >= ESIK_GECE)
    gidx = {g: i for i, g in enumerate(geceler)}

    U = {}
    takip = {}
    kanal_emote = collections.Counter()
    for t, m in msgs:
        ad = m.get("u") or ""
        k = ad.lower()
        c = m.get("c") or ""
        if k == "kickbot":
            r = KATILDI.search(c)
            if r and r.group(1).lower() not in takip:
                takip[r.group(1).lower()] = t.date().isoformat()
            continue
        if not ad or k in BOTS:
            continue
        u = U.get(k)
        if u is None:
            u = U[k] = {"ad": ad, "m": 0, "geceler": set(), "ilk": None, "ilk_c": "", "ay": collections.Counter(),
                        "saat": collections.Counter(), "emo": collections.Counter(), "emo_ad": {}, "etiket": collections.Counter(),
                        "abone": 0, "gece_yarisi": 0, "sadece_emote": 0}
        u["ad"] = ad
        u["m"] += 1
        g = gece(t)
        if g in gidx:
            u["geceler"].add(g)
        if u["ilk"] is None:
            u["ilk"] = t
        if not u["ilk_c"]:                      # ilk YAZILI mesaj (sadece emote olanlar atlanır)
            yazi = " ".join(EMOTE.sub(" ", c).split())
            if len(yazi) >= 2 and not yazi.startswith("!"):
                u["ilk_c"] = yazi[:70]
        u["ay"][t.month] += 1
        u["saat"][t.hour] += 1
        if 0 <= t.hour < 6:
            u["gece_yarisi"] += 1
        es = EMOTE.findall(c)
        for eid, en in es:
            u["emo"][eid] += 1
            u["emo_ad"][eid] = en
            kanal_emote[(eid, en)] += 1
        if es and not EMOTE.sub("", c).strip():
            u["sadece_emote"] += 1
        for e in set(x.lower() for x in ETIKET.findall(c)):
            if e != k and e not in BOTS:
                u["etiket"][e] += 1
        for b in m.get("b") or []:
            if b.get("type") in ("subscriber", "founder"):
                u["abone"] = max(u["abone"], int(b.get("count") or 1))

    # --- sıralama ve kartlar (yayıncı sıralamaya girmez ama kendi kartı olur)
    sirali = sorted((u for k, u in U.items() if k != YAYINCI), key=lambda u: -u["m"])
    sira = {u["ad"].lower(): i + 1 for i, u in enumerate(sirali)}
    toplam_mesaj = sum(u["m"] for k, u in U.items() if k != YAYINCI)

    def seri(gs):
        en = cur = 0
        onceki = None
        for i in sorted(gidx[g] for g in gs):
            cur = cur + 1 if onceki is not None and i == onceki + 1 else 1
            en = max(en, cur)
            onceki = i
        return en

    kartlar = {}
    for k, u in U.items():
        if u["m"] < MIN_MESAJ:
            continue
        emo = u["emo"].most_common(1)
        et = u["etiket"].most_common(1)
        et_ad = None
        if et and et[0][1] >= 3:
            et_ad = U[et[0][0]]["ad"] if et[0][0] in U else et[0][0]
        kartlar[k] = {
            "ad": u["ad"],
            "m": u["m"],
            "s": sira.get(k),
            "g": len(u["geceler"]),
            "seri": seri(u["geceler"]),
            "ilk": u["ilk"].date().isoformat(),
            "ilk_c": u["ilk_c"],
            "ay": u["ay"].most_common(1)[0][0],
            "saat": u["saat"].most_common(1)[0][0],
            "gy": round(u["gece_yarisi"] / u["m"], 2),
            "se": round(u["sadece_emote"] / u["m"], 2),
            "emo": [emo[0][0], u["emo_ad"][emo[0][0]], emo[0][1]] if emo else None,
            "et": [et_ad, et[0][1]] if et_ad else None,
            "ab": u["abone"] or None,
            "tk": takip.get(k),
        }

    en_gece = max(((g, n) for g, n in gm.items() if g in gidx), key=lambda x: x[1], default=(None, 0))
    ke = kanal_emote.most_common(1)
    veri = {
        "yil": YIL,
        "guncel": datetime.datetime.now(TR).strftime("%Y-%m-%d %H:%M"),
        "ilk_veri": msgs[0][0].date().isoformat(),
        "kanal": {
            "mesaj": toplam_mesaj,
            "kisi": len([k for k in U if k != YAYINCI]),
            "gece": len(geceler),
            "takip": len(takip),
            "en_gece": {"tarih": en_gece[0], "mesaj": en_gece[1]},
            "emo": [ke[0][0][0], ke[0][0][1], ke[0][1]] if ke else None,
            "ilk10": [{"ad": u["ad"], "m": u["m"]} for u in sirali[:10]],
        },
        "u": kartlar,
        "az": sorted(k for k, u in U.items() if u["m"] < MIN_MESAJ),
    }
    js = "window.DAVOLTA_YIL=" + json.dumps(veri, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (HERE / "yilsonu.js").write_text(js, encoding="utf-8")
    print(f"yilsonu.js: {len(kartlar)} kart, {toplam_mesaj} mesaj, {len(geceler)} yayın gecesi, ilk veri {veri['ilk_veri']}, {len(js)//1024} KB")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    main()

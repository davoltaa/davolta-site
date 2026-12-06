# Kış teması renk dosyası üretici: css/kis-renk.css
# Sitenin CSS dosyalarındaki turkuaz/yeşilimsi koyu renkleri kış paletine (sıcak dağ evi: amber + koyu ahşap) çevirir.
# Yalnızca renk içeren bildirimleri, ":where(.kis)" önekiyle (özgüllük eklemeden) yeniden yazar.
# CSS dosyaları değişirse yeniden çalıştır:  py kis_renk.py
import re, io

KAYNAK = ["css/site.css", "giris.css", "oyla.css", "css/efektler.css", "css/tarz.css"]
HEDEF = "css/kis-renk.css"

RGB = {  # eski (r,g,b) -> yeni (r,g,b): "karlı gecede sıcak dağ evi" (amber ateş ışığı + koyu ahşap)
    (54, 229, 211): (255, 186, 110),   # turkuaz vurgu -> amber ateş ışığı
    (10, 91, 83): (74, 40, 18),        # koyu turkuaz gölge -> koyu ceviz
    (47, 216, 198): (255, 176, 96),
    (154, 245, 236): (255, 226, 185),
    (200, 255, 250): (255, 236, 210),
    (26, 36, 39): (46, 29, 18),        # panel zeminleri -> koyu ahşap
    (14, 20, 23): (28, 18, 11),
    (20, 27, 30): (38, 24, 15),
    (16, 22, 25): (34, 22, 14),
    (12, 11, 16): (20, 14, 10),
    (12, 14, 16): (20, 14, 10),
    (10, 20, 22): (30, 19, 12),
    (5, 12, 14): (16, 10, 6),
    (201, 211, 214): (230, 214, 195),
}
HEX = {
    "#36e5d3": "#ffba6e", "#9af5ec": "#ffe2b9", "#2fd8c6": "#ffb060", "#0a5b53": "#4a2812", "#1f8f86": "#a0622e",
    "#03201d": "#2a1606", "#0d1214": "#160f0a", "#141b1e": "#2a1b11", "#1a2427": "#352217", "#24373a": "#5a3a22",
    "#eaf3f3": "#fff4e6", "#9db1b1": "#d6c3ab", "#effcfa": "#fff6ea", "#dffaf6": "#ffeedd", "#0f1a1c": "#20150d",
    "#c9d3d6": "#e6d6c3", "#3a3546": "#6a4528", "#5c6f72": "#8a6a50",
}

def cevir(dekl):
    def rgba(m):
        r, g, b = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if (r, g, b) in RGB:
            nr, ng, nb = RGB[(r, g, b)]
            return f"rgba({nr},{ng},{nb},"
        return m.group(0)
    y = re.sub(r"rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,", rgba, dekl)
    y = re.sub(r"#[0-9a-fA-F]{6}\b", lambda m: HEX.get(m.group(0).lower(), m.group(0)), y)
    return y

def onek(sec):
    out = []
    for s in sec.split(","):
        s = s.strip()
        if not s: continue
        if s.startswith(":root"): out.append(":root:where(.kis)" + s[5:])
        elif re.match(r"html\b", s): out.append("html:where(.kis)" + s[4:])
        elif re.match(r"\.(js|hafif)\b", s): out.append(":where(.kis)" + s)
        elif re.match(r"(body|\*)\b", s) or s.startswith("*"): out.append(":where(.kis) " + s)
        else: out.append(":where(.kis) " + s)
    return ",".join(out)

def bloklar(css, i=0):
    """Basit CSS ayrıştırıcı: (seçici, gövde) çiftleri; @media/@supports iç içe."""
    res = []
    n = len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0: break
        k = css.find("}", i)
        if 0 <= k < j:   # kapanış (iç blok bitti)
            return res, k + 1
        sec = css[i:j].strip()
        if sec.startswith("@media") or sec.startswith("@supports"):
            ic, i = bloklar(css, j + 1)
            res.append((sec, ic))
        elif sec.startswith("@"):   # keyframes, font-face: atla
            d = 1; p = j + 1
            while d and p < n:
                if css[p] == "{": d += 1
                elif css[p] == "}": d -= 1
                p += 1
            i = p
        else:
            k = css.find("}", j)
            res.append((sec, css[j + 1:k])); i = k + 1
    return res, i

def yaz(liste, girinti=""):
    o = []
    for sec, govde in liste:
        if isinstance(govde, list):
            ic = yaz(govde, girinti + "  ")
            if ic: o.append(f"{girinti}{sec}{{\n{ic}\n{girinti}}}")
            continue
        dekl = [d.strip() for d in re.split(r";(?![^(]*\))", govde) if d.strip()]
        yeni = [cevir(d) for d in dekl if cevir(d) != d]
        # "background:" kısayolu clip/size/position'ı sıfırlar: aynı kuraldaki bu bildirimleri de taşı (ör. gradyanlı yazı)
        if any(re.match(r"background\s*:", d) for d in yeni):
            yeni += [d for d in dekl if re.match(r"(-webkit-)?background-(clip|size|position|repeat|origin)\s*:", d) and d not in yeni]
            if any(re.match(r"(-webkit-)?background-clip\s*:\s*text", d) for d in dekl):
                yeni += [d for d in dekl if re.match(r"(color|-webkit-text-fill-color)\s*:", d) and d not in yeni]
        if yeni: o.append(f"{girinti}{onek(sec)}{{{';'.join(yeni)}}}")
    return "\n".join(o)

parca = ["/* OTOMATİK ÜRETİLDİ: py kis_renk.py — elle düzenleme, kis_renk.py'yi değiştir. */"]
for f in KAYNAK:
    css = re.sub(r"/\*.*?\*/", "", io.open(f, encoding="utf-8").read(), flags=re.S)
    liste, _ = bloklar(css)
    parca.append(f"/* {f} */\n" + yaz(liste))
# Ana sayfadaki JS dosyalarının kendi enjekte ettiği CSS (ör. geribildirim.js): yalnızca renk içeren "seçici{...}" parçaları
JS_KAYNAK = ["geribildirim.js", "arena-kart.js", "bildirim.js", "canli-tahmin.js", "giris.js", "gunluk-odul.js", "icerik.js", "ortak.js", "oyla.js", "js/bolum-topluluk.js"]
RENK_RE = re.compile(r"#36e5d3|#9af5ec|#2fd8c6|#0a5b53|#03201d|#0d1214|#141b1e|#1a2427|#24373a|rgba\(\s*(54,\s*229,\s*211|10,\s*91,\s*83|26,\s*36,\s*39|14,\s*20,\s*23|20,\s*27,\s*30)", re.I)
for f in JS_KAYNAK:
    try: js = io.open(f, encoding="utf-8").read()
    except OSError: continue
    liste = []
    for m in re.finditer(r"([^{}\"'`;]+)\{([^{}]*)\}", js):
        sec, govde = m.group(1).strip(), m.group(2)
        if not RENK_RE.search(govde) or ":" not in govde: continue
        if re.search(r"[=!?&|+]|\bif\b|\breturn\b|=>", sec): continue
        if re.search(r"\$|\bconst\b|\blet\b|\bfunction\b", sec) or not re.match(r"^[.#\w\[*:@][^;]*$", sec): continue
        if re.match(r"^(\d+%|from|to)\b", sec): continue   # keyframes parçası
        liste.append((sec, govde))
    # JS'in eklediği <style> bu dosyadan sonra gelir: eşit özgüllükte o kazanır, bu yüzden burada ".kis" öneki (özgüllük +1)
    if liste: parca.append(f"/* {f} (JS içi CSS) */\n" + yaz(liste).replace(":where(.kis)", ".kis"))
io.open(HEDEF, "w", encoding="utf-8", newline="\n").write("\n".join(parca) + "\n")
print(HEDEF, "yazıldı")

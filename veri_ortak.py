"""Veri betiklerinin ortak parçaları: Türkiye saati, .js veri dosyası okuma/yazma, durum işareti.

Saat: Türkiye 2016'dan beri sabit UTC+3 (yaz saati yok). GitHub Actions UTC çalıştığı için
"bugün", "bu ay", anlik/ dosya adları hep buradaki TR saatinden alınır.

Durum: her veri dosyasının sonuna şu satır eklenir (ön yüz tek yerden okur):
  (window.DAVOLTA_DURUM=window.DAVOLTA_DURUM||{})["data"]={"durum":"ok","guncellendi":"2026-12-01T06:00:12+03:00",...};
  durum = "ok"   : veri bu çalıştırmada kaynaktan taze alındı
          "eski" : kaynak çöktü, önceki veri korundu (guncellendi = son başarılı alma zamanı)
          "hata" : kaynak çöktü ve elde eski veri de yok
  denendi = bu çalıştırmanın zamanı, hata = kısa hata metni, kaynaklar = alt kaynakların durumu
"""
import datetime as _dt
import json
import os
import pathlib

TR = _dt.timezone(_dt.timedelta(hours=3), "TR")
BOTS = {"kickbot", "botrix", "davoltaa", "streamelements", "nightbot", "fossabot"}
_DURUM_ON = "(window.DAVOLTA_DURUM=window.DAVOLTA_DURUM||{})"


def simdi():
    return _dt.datetime.now(TR).replace(microsecond=0)


def bugun():
    return simdi().date()


def iso(dt):
    return dt.astimezone(TR).isoformat(timespec="seconds") if dt else None


def utc_to_tr(s):
    """Kick/YouTube/Botrix zamanı -> TR saatli datetime. Saat dilimi yazmayanlar UTC kabul edilir.
    '2026-11-30 18:00:38', '2026-11-29T02:48:45.786616Z', '2026-11-30T15:00:05+00:00' hepsi olur."""
    if not s:
        return None
    t = str(s).strip().replace(" ", "T", 1)
    if t.endswith("Z"):
        t = t[:-1] + "+00:00"
    try:
        d = _dt.datetime.fromisoformat(t)
    except ValueError:
        try:
            d = _dt.datetime.fromisoformat(t[:19])
        except ValueError:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=_dt.timezone.utc)
    return d.astimezone(TR).replace(microsecond=0)


def tr_tarih(s):
    """UTC zaman metni -> TR takvim günü 'YYYY-MM-DD' (yoksa '')."""
    d = utc_to_tr(s)
    return d.date().isoformat() if d else ""


def tr_iso(s):
    d = utc_to_tr(s)
    return iso(d) if d else None


def _ilk_deger(txt):
    """'window.X=<json>;' metninden ilk atamanın JSON değerini çözer (sonraki satırlara bakmaz)."""
    i = txt.index("=")
    val, _ = json.JSONDecoder().raw_decode(txt[i + 1:].lstrip())
    return val


def oku(path):
    """Veri dosyasının ana değerini döndürür; dosya yoksa/bozuksa None."""
    f = pathlib.Path(path)
    if not f.exists():
        return None
    try:
        return _ilk_deger(f.read_text(encoding="utf-8"))
    except Exception:
        return None


def oku_durum(path):
    """Dosyadaki durum satırını döndürür ({} yoksa)."""
    f = pathlib.Path(path)
    if not f.exists():
        return {}
    for line in f.read_text(encoding="utf-8").splitlines():
        if line.startswith(_DURUM_ON):
            try:
                return _ilk_deger(line[line.index("]=") + 1:])
            except Exception:
                return {}
    return {}


def durum_satiri(anahtar, meta):
    return f'{_DURUM_ON}["{anahtar}"]=' + json.dumps(meta, ensure_ascii=False, separators=(",", ":")) + ";\n"


def yaz(path, degisken, veri, anahtar, durum="ok", hata=None, kaynaklar=None, guncellendi=None, indent=1, ek=None):
    """Veriyi ve durum satırını atomik olarak yazar.
    durum "eski"/"hata" ise ve guncellendi verilmemişse, önceki dosyadaki son başarılı zaman korunur."""
    path = pathlib.Path(path)
    now = simdi()
    if guncellendi is None:
        if durum == "ok":
            guncellendi = iso(now)
        else:
            guncellendi = oku_durum(path).get("guncellendi")
    meta = {"durum": durum, "guncellendi": guncellendi, "denendi": iso(now)}
    if hata:
        meta["hata"] = str(hata)[:200]
    if kaynaklar:
        meta["kaynaklar"] = kaynaklar
    if ek:
        meta.update(ek)
    if indent is None:
        govde = json.dumps(veri, ensure_ascii=False, separators=(",", ":"))
    else:
        govde = json.dumps(veri, ensure_ascii=False, indent=indent)
    txt = f"window.{degisken}=" + govde + ";\n" + durum_satiri(anahtar, meta)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(txt, encoding="utf-8")
    os.replace(tmp, path)
    return meta


def kisa_hata(e):
    return f"{type(e).__name__}: {e}"[:200]

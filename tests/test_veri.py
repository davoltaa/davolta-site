"""Veri betiklerinin doğruluk testleri (ağa çıkmaz).
Çalıştır:  python -m unittest discover -s tests -v
"""
import datetime as dt
import json
import pathlib
import sys
import tempfile
import unittest
from unittest import mock

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import veri_ortak as V  # noqa: E402
import guncelle as G  # noqa: E402
import rozetler as R  # noqa: E402
import istatistik as I  # noqa: E402

D = dt.date


def bx(name, wm, xp=0, lv=1, since="2026-01-01 10:00:00"):
    return {"name": name, "watchtime": wm, "xp": xp, "level": lv, "followage": {"date": since}}


def snap(**kw):
    """snap(Ali=(wm, xp, g)) -> load_snap biçimi"""
    return {n.lower(): {"name": n, "wm": v[0], "xp": v[1], "g": v[2]} for n, v in kw.items()}


class Saat(unittest.TestCase):
    def test_utc_to_tr_bicimleri(self):
        self.assertEqual(V.tr_iso("2026-11-30 18:00:38"), "2026-11-30T21:00:38+03:00")  # Kick (UTC, dilimsiz)
        self.assertEqual(V.tr_iso("2026-11-29T02:48:45.786616Z"), "2026-11-29T05:48:45+03:00")  # Kick klip
        self.assertEqual(V.tr_iso("2026-11-30T15:00:05+00:00"), "2026-11-30T18:00:05+03:00")  # YouTube RSS
        self.assertEqual(V.tr_iso("2026-05-23 21:32:11.000000"), "2026-05-24T00:32:11+03:00")  # Botrix

    def test_gece_yarisi_gun_degisir(self):
        # UTC 21:30 = TR 00:30 -> ertesi gün
        self.assertEqual(V.tr_tarih("2026-12-31 21:30:00"), "2027-01-01")
        self.assertEqual(V.tr_tarih("2026-12-31 20:59:59"), "2026-12-31")

    def test_bos_ve_bozuk(self):
        self.assertEqual(V.tr_tarih(None), "")
        self.assertEqual(V.tr_tarih("saçma"), "")
        self.assertIsNone(V.tr_iso(""))

    def test_simdi_tr(self):
        self.assertEqual(V.simdi().utcoffset(), dt.timedelta(hours=3))


class DosyaDurum(unittest.TestCase):
    def test_yaz_oku_ve_eski(self):
        with tempfile.TemporaryDirectory() as t:
            f = pathlib.Path(t) / "x.js"
            V.yaz(f, "X", [1, 2], "x", guncellendi="2026-11-30T06:00:00+03:00")
            self.assertEqual(V.oku(f), [1, 2])
            self.assertEqual(V.oku_durum(f)["durum"], "ok")
            # kaynak çöktü: veri korunur, guncellendi son başarılı zaman kalır
            V.yaz(f, "X", V.oku(f), "x", durum="eski", hata="Kick: 403")
            m = V.oku_durum(f)
            self.assertEqual((m["durum"], m["guncellendi"], m["hata"]), ("eski", "2026-11-30T06:00:00+03:00", "Kick: 403"))
            self.assertEqual(V.oku(f), [1, 2])

    def test_eski_bicim_okunur(self):
        with tempfile.TemporaryDirectory() as t:
            f = pathlib.Path(t) / "x.js"
            f.write_text('window.SON_YAYIN=null; // yorum\n', encoding="utf-8")
            self.assertIsNone(V.oku(f))
            self.assertEqual(V.oku_durum(f), {})
            self.assertIsNone(V.oku(pathlib.Path(t) / "yok.js"))


class Siralama(unittest.TestCase):
    today = D(2026, 12, 15)

    def test_bos_veri(self):
        s, loyal, per = G.build([], {}, self.today, {})
        self.assertEqual((s, loyal), ({}, []))
        self.assertEqual(per["month"], {"ok": False, "since": None, "top": []})

    def test_botlar_ve_bos_ad_cikar(self):
        b = [bx("BotRix", 999999), bx("KickBot", 5), bx("Davoltaa", 9999), bx("", 50), bx("Ali", 60)]
        _, loyal, _ = G.build(b, {}, self.today, {})
        self.assertEqual([p["name"] for p in loyal], ["Ali"])

    def test_hediye_buyuk_kucuk_harf(self):
        _, loyal, _ = G.build([bx("Nerisssaa", 0)], {"nerisssaa": 3}, self.today, {})
        self.assertEqual((loyal[0]["gifts"], loyal[0]["score"]), (3, 60))

    def test_saat_yuvarlama_ve_puan(self):
        # 89 dk: tablo saati 1 (tam sayı), puan yuvarlanmamış saatle (1.483 + 0) -> 1
        _, loyal, per = G.build([bx("Ali", 89, xp=100)], {}, self.today, {})
        self.assertEqual(loyal[0]["hours"], 1)
        self.assertEqual(loyal[0]["score"], round(89 / 60 + 0.5))
        self.assertEqual(per["month"]["top"][0]["hours"], 1.5)

    def test_puan_yuvarlanmamis_degerle_siralanir(self):
        # A: 90 dk (1.5 sa -> tabloda 2), B: 149 dk (2.48 sa -> tabloda 2); B önde olmalı
        _, loyal, _ = G.build([bx("A", 90), bx("B", 149)], {}, self.today, {})
        self.assertEqual([p["name"] for p in loyal], ["B", "A"])

    def test_esitlikte_sabit_sira(self):
        _, l1, _ = G.build([bx("zed", 60), bx("Ali", 60)], {}, self.today, {})
        _, l2, _ = G.build([bx("Ali", 60), bx("zed", 60)], {}, self.today, {})
        self.assertEqual([p["name"] for p in l1], [p["name"] for p in l2])

    def test_aylik_fark_ad_harfi_degisse_de(self):
        snaps = {D(2026, 12, 1): snap(nerisssaa=(6000, 1000, 1))}
        _, _, per = G.build([bx("Nerisssaa", 6600, xp=1400)], {"nerisssaa": 2}, self.today, snaps)
        top = per["month"]["top"][0]
        self.assertEqual((top["name"], top["hours"], top["xp"], top["gifts"]), ("Nerisssaa", 10.0, 400, 1))
        self.assertEqual(top["score"], round(10 + 2 + 20, 1))

    def test_ilk_20ye_sonradan_giren_tum_zamanlariyla_sayilmaz(self):
        snaps = {D(2026, 12, 1): snap(Ali=(600, 0, 0)), D(2026, 12, 5): snap(Ali=(700, 0, 0), Yeni=(30000, 0, 0))}
        b = [bx("Ali", 720), bx("Yeni", 30060), bx("Hic", 50000)]
        _, _, per = G.build(b, {}, self.today, snaps)
        rows = {r["name"]: r["hours"] for r in per["month"]["top"]}
        self.assertEqual(rows, {"Ali": 2.0, "Yeni": 1.0})  # Yeni 5 Aralık'tan beri, Hic hiç görünmedi

    def test_ay_basi_sifirdan_baslar(self):
        snaps = {D(2026, 11, 30): snap(Ali=(600, 0, 0))}
        _, _, per = G.build([bx("Ali", 660)], {}, D(2026, 12, 1), snaps)
        # Kasım görüntüsü Aralık tabanı olamaz; ayın 1'inde sıralama boş başlar (tüm zamanlar gösterilmez)
        self.assertEqual((per["month"]["ok"], per["month"]["since"], per["month"]["top"]), (True, "2026-12-01", []))

    def test_ay_sonu_ocak(self):
        snaps = {D(2026, 12, 1): snap(Ali=(0, 0, 0)), D(2026, 12, 31): snap(Ali=(600, 0, 0))}
        # 1 Ocak sabahı: Ocak'ın tabanı yok -> sıralama boş başlar
        _, _, per = G.build([bx("Ali", 900)], {}, D(2027, 1, 1), snaps)
        self.assertEqual((per["month"]["ok"], per["month"]["top"]), (True, []))
        # 2 Ocak: taban 1 Ocak
        snaps[D(2027, 1, 1)] = snap(Ali=(900, 0, 0))
        _, _, per = G.build([bx("Ali", 960)], {}, D(2027, 1, 2), snaps)
        self.assertEqual((per["month"]["since"], per["month"]["top"][0]["hours"]), ("2027-01-01", 1.0))

    def test_eksi_fark_olmaz_ve_sifirlar_cikar(self):
        snaps = {D(2026, 12, 1): snap(Ali=(600, 500, 0), Veli=(100, 0, 0))}
        _, _, per = G.build([bx("Ali", 500, xp=400), bx("Veli", 100)], {}, self.today, snaps)
        self.assertEqual(per["month"]["top"], [])

    def test_takip_tarihi_tr(self):
        s, loyal, _ = G.build([bx("Ali", 60, since="2026-05-23 21:32:11.000000")], {}, self.today, {})
        self.assertEqual(loyal[0]["since"], "2026-05-24")
        self.assertEqual(s["Ali"]["since"], "2026-05-24")


class GuncelleKaynakCokmesi(unittest.TestCase):
    def _kur(self, t):
        t = pathlib.Path(t)
        (t / "anlik").mkdir()
        (t / "anlik" / "2026-12-01.json").write_text(json.dumps({"Ali": {"wm": 600, "xp": 0, "g": 4}, "Veli": {"wm": 60, "xp": 0, "g": 1}}), encoding="utf-8")
        V.yaz(t / "data.js", "DAVOLTA", {"updated": "2026-12-01", "kick_followers": 500,
              "gifters": [{"name": "Ali", "n": 4}], "gifters_month": [{"name": "Ali", "n": 4}]}, "data",
              guncellendi="2026-11-30T06:00:00+03:00")
        return t

    def _calistir(self, t, get, now):
        with mock.patch.object(G, "DATA", t / "data.js"), mock.patch.object(G, "SNAPDIR", t / "anlik"), \
                mock.patch.object(G, "get", get), mock.patch.object(V, "simdi", lambda: now):
            G.main()
        return V.oku(t / "data.js"), V.oku_durum(t / "data.js")

    def test_kick_coker_hediyeler_sifirlanmaz_ay_degisince_ayin_hediyecisi_bosalir(self):
        with tempfile.TemporaryDirectory() as t:
            t = self._kur(t)

            def get(url):
                if "botrix" in url:
                    return [bx("Ali", 700), bx("Veli", 120)]
                raise OSError("403 Forbidden")
            now = dt.datetime(2026, 12, 2, 6, 0, tzinfo=V.TR)
            d, m = self._calistir(t, get, now)
            self.assertEqual(m["durum"], "eski")
            self.assertEqual(m["kaynaklar"], {"botrix": "ok", "kick_hediye": "eski", "kick_takipci": "eski"})
            snap2 = json.loads((t / "anlik" / "2026-12-02.json").read_text(encoding="utf-8"))
            self.assertEqual((snap2["Ali"]["g"], snap2["Veli"]["g"]), (4, 1))  # Veli ilk 6 dışında kalsa da sıfırlanmadı
            self.assertEqual(d["gifters_month"], [])  # Kasım'ın hediyecisi Aralık'ta gösterilmez
            self.assertEqual(d["kick_followers"], 500)
            self.assertEqual(d["periods"]["month"]["top"][0]["gifts"], 0)

    def test_botrix_coker_eski_veri_korunur_goruntu_yazilmaz(self):
        with tempfile.TemporaryDirectory() as t:
            t = self._kur(t)

            def get(url):
                raise OSError("timeout")
            now = dt.datetime(2026, 12, 2, 6, 0, tzinfo=V.TR)
            d, m = self._calistir(t, get, now)
            self.assertEqual((m["durum"], m["guncellendi"]), ("eski", "2026-11-30T06:00:00+03:00"))
            self.assertEqual(d["kick_followers"], 500)
            self.assertFalse((t / "anlik" / "2026-12-02.json").exists())

    def test_gece_tekrar_calisinca_sabah_goruntusu_bozulmaz(self):
        with tempfile.TemporaryDirectory() as t:
            t = self._kur(t)
            get = lambda url: [bx("Ali", 999)] if "botrix" in url else {"gifts": [], "gifts_month": [], "followers_count": 1}
            before = (t / "anlik" / "2026-12-01.json").read_text(encoding="utf-8")
            self._calistir(t, get, dt.datetime(2026, 12, 1, 23, 30, tzinfo=V.TR))
            self.assertEqual((t / "anlik" / "2026-12-01.json").read_text(encoding="utf-8"), before)
            self._calistir(t, get, dt.datetime(2026, 12, 1, 7, 0, tzinfo=V.TR))
            self.assertNotEqual((t / "anlik" / "2026-12-01.json").read_text(encoding="utf-8"), before)


class Rozet(unittest.TestCase):
    def _calistir(self, snaps, today):
        with tempfile.TemporaryDirectory() as t:
            t = pathlib.Path(t)
            (t / "anlik").mkdir()
            for d, v in snaps.items():
                (t / "anlik" / f"{d}.json").write_text(json.dumps(v), encoding="utf-8")
            V.yaz(t / "data.js", "DAVOLTA", {"gifters": [], "gifters_month": []}, "data")
            with mock.patch.object(R, "HERE", t), mock.patch.object(V, "bugun", lambda: today), \
                    mock.patch.object(R.urllib.request, "urlopen", side_effect=OSError("yok")):
                R.main()
            return V.oku(t / "rozetler.js"), V.oku_durum(t / "rozetler.js")

    def test_ayin_birincisi_sonradan_gireni_tum_zamanla_saymaz(self):
        snaps = {
            "2026-12-01": {"Ali": {"wm": 0, "xp": 0, "g": 0}},
            "2026-12-10": {"Ali": {"wm": 300, "xp": 0, "g": 0}, "Dev": {"wm": 90000, "xp": 0, "g": 0}},
            "2027-01-01": {"ali": {"wm": 600, "xp": 0, "g": 0}, "Dev": {"wm": 90060, "xp": 0, "g": 0}},
        }
        out, meta = self._calistir(snaps, D(2027, 1, 2))
        self.assertIn("ay1", [r["id"] for r in out["users"]["ali"]])
        self.assertEqual([r for r in out["users"]["dev"] if r["id"] in ("ay1", "aykursu")][0]["id"], "aykursu")
        self.assertEqual(meta["kaynaklar"]["klip"], "hata")
        self.assertEqual(meta["durum"], "eski")

    def test_seri_harf_degisse_de_kopmaz(self):
        snaps = {}
        for i in range(9):
            nm = "Ali" if i % 2 else "ali"
            snaps[f"2026-12-{i + 1:02d}"] = {nm: {"wm": i * 60, "xp": 0, "g": 0}}
        out, _ = self._calistir(snaps, D(2026, 12, 9))
        self.assertIn({"id": "seri7", "x": "8"}, out["users"]["ali"])

    def test_bos_goruntu(self):
        out, meta = self._calistir({}, D(2026, 12, 1))
        self.assertEqual(out["snapshots"], 0)
        self.assertEqual(list(out["users"]), ["nerisssaa"])  # sadece VIP


class RozetBirikim(unittest.TestCase):
    def _calistir(self, t, sy, msg, today):
        t = pathlib.Path(t)
        (t / "anlik").mkdir(exist_ok=True)
        (t / "anlik" / "2026-12-01.json").write_text(json.dumps({"Ali": {"wm": 6000, "xp": 0, "g": 0, "lv": 21, "since": "2026-08-15"}}), encoding="utf-8")
        V.yaz(t / "data.js", "DAVOLTA", {"gifters": [], "gifters_month": []}, "data")
        V.yaz(t / "yildizlar.js", "SON_YAYIN", sy, "yildizlar")
        V.yaz(t / "mesajlar.js", "DAVOLTA_MSG", msg, "mesajlar")
        with mock.patch.object(R, "HERE", t), mock.patch.object(V, "bugun", lambda: today),                 mock.patch.object(R.urllib.request, "urlopen", side_effect=OSError("yok")):
            R.main()
        return V.oku(t / "rozetler.js")

    def test_takip_saat_seviye_basamaklari(self):
        with tempfile.TemporaryDirectory() as t:
            out = self._calistir(t, None, None, D(2026, 12, 20))
            ids = [r["id"] for r in out["users"]["ali"]]
            for x in ("takip1", "takip2", "takip3", "saat10", "saat50", "saat100", "seviye10", "seviye20"):
                self.assertIn(x, ids)
            self.assertNotIn("takip6", ids)
            self.assertEqual((out["stats"]["ali"]["takip_ay"], out["stats"]["ali"]["saat"]), (4, 100))

    def test_abone_ve_mesaj_birikir_ayni_yayin_iki_kez_sayilmaz(self):
        with tempfile.TemporaryDirectory() as t:
            sy = {"basladi": 1, "aboneler": [{"kullanici": "Ali", "ay": 3}]}
            self._calistir(t, sy, {"month": "2026-11", "users": {"Ali": 400}}, D(2026, 12, 1))
            out = self._calistir(t, sy, {"month": "2026-12", "users": {"ali": 150}}, D(2026, 12, 2))
            st = out["stats"]["ali"]
            self.assertEqual((st["abone_ay"], st["mesaj"]), (3, 550))
            ids = [r["id"] for r in out["users"]["ali"]]
            self.assertIn("abone3", ids); self.assertIn("mesaj500", ids); self.assertNotIn("abone6", ids)
            out = self._calistir(t, {"basladi": 2, "aboneler": [{"kullanici": "ALI", "ay": 1}]}, {"month": "2026-12", "users": {"ali": 160}}, D(2026, 12, 3))
            self.assertEqual((out["stats"]["ali"]["abone_ay"], out["stats"]["ali"]["mesaj"]), (3, 560))


class Istatistik(unittest.TestCase):
    def test_elle_yeni_deger_tohumu_ezer_oto_ayni_gun_kazanir(self):
        data = {"kick_followers": 520, "updated": "2026-12-01"}
        vid = {"kanal": {"yt_abone": 1530, "yt_abone_tarih": "2026-12-01"}, "items": [
            {"t": "video", "id": "a", "views": 10, "date": "2026-11-20"},
            {"t": "video", "id": "b", "views": 99, "date": ""},
            {"t": "short", "id": "c", "views": 500, "date": "2026-11-29"},
            {"t": "klip", "id": "k1"}, {"t": "klip", "id": "k2"}]}
        wk = {"ig": {"n": 1400, "d": "2026-12-01"}, "yt": {"n": 1500, "d": "2026-12-01"}}
        out = I.hesapla(data, {"kaynaklar": {"kick_takipci": "ok"}}, vid, wk, None, "2026-12-01")
        t = out["takipci"]
        self.assertEqual((t["kick"]["n"], t["youtube"]["n"], t["youtube"]["kaynak"]), (520, 1530, "oto"))
        self.assertEqual((t["instagram"]["n"], t["instagram"]["kaynak"]), (1400, "elle"))
        self.assertEqual((t["tiktok"]["n"], t["tiktok"]["tarih"]), (259, "2026-11-30"))
        self.assertEqual(out["toplam_takipci"], 520 + 1530 + 1400 + 259)
        self.assertEqual([v["id"] for v in out["youtube"]["en_cok_izlenen_tum"]], ["c", "b", "a"])
        self.assertEqual([v["id"] for v in out["youtube"]["son_videolar"]], ["a"])
        self.assertEqual(out["kick"]["klip_sayisi"], 2)

    def test_hic_veri_yok(self):
        out = I.hesapla(None, {}, None, None, None, "2026-12-01")
        self.assertEqual(out["toplam_takipci"], sum(I.TOHUM.values()))
        self.assertEqual(out["youtube"]["en_cok_izlenen"], [])


if __name__ == "__main__":
    unittest.main()

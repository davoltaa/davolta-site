/* Ouija: Hayalet Avı — bütün arayüz metinleri tek tabloda. Yeni dil eklemek için "tr" bloğunu kopyalayıp çevirmek yeter.
   {ad} gibi yer tutucular oyun sırasında doldurulur. "tahta*" anahtarları planşetin harf harf yazdığı kelimelerdir:
   sadece tahtadaki harflerle yazılmalı (Türk alfabesi + Q W X + rakam + boşluk). */
window.OUIJA_METIN = {
  tr: {
    // Giriş
    girisUst: "Davolta · Phasmophobia korku oyunu",
    girisBaslik: "Ouija",
    girisAlt: "Hayalet avı",
    girisMetin: "Evde Phasmophobia'daki <b>30 hayaletten biri</b> var. Kanıt yok: EMF yok, ruh kutusu yok. Sadece bu tahta, mumlar ve kulakların. Hayalete soru sor, <b>ayak seslerinden</b> hızını çöz, adından kadın mı erkek mi anla. Tuz dök, tütsü yak, ışığı aç ve ne yaptığına bak. Her soru aklından bir parça alır; aklın düşerse hayalet avlanır.",
    zorlukEtiket: "Zorluk",
    zorlukKolay: "Kolay", zorlukNormal: "Normal", zorlukKabus: "Kâbus",
    zorlukNotKolay: "12 soru, 2 tahmin. Hız sayıyla yazılır, defter uymayan hayaletleri kendisi eler. Puan yarım.",
    zorlukNotNormal: "10 soru, 2 tahmin (ikincisi yarım puan). Sadece kulağın ve defterin.",
    zorlukNotKabus: "10 soru, 1 tahmin. Tepkiler her seferinde gelmez, av 2 hak götürür. Puan 2 kat.",
    modGunun: "Günün hayaleti", modRastgele: "Rastgele hayalet",
    aniKorku: "Ani korku efektleri (sarsıntı)",
    kulaklik: "🎧 Kulaklıkla oyna: hızı ayak sesinden anlayacaksın. Ekranda hızlı yanıp sönme yoktur.",
    linkRehber: "Phasmophobia rehberi", linkGeri: "← Davolta'ya dön",
    istat: "{oyun} av · {kazanc} bulundu · en iyi {enIyi} puan",
    istatSeri: " · seri {seri}",
    istatBugun: " · bugünün hayaleti: {sonuc}",
    istatBugunPuan: "{puan} puan", istatBugunYok: "bulunamadı",

    // Üst gösterge ve paneller
    hudAkil: "AKIL", hudAkilBaslik: "Akıl sağlığın", hudSoru: "SORU", hudSoruBaslik: "Kalan soru hakkı",
    hudTahmin: "TAHMİN", hudTahminBaslik: "Kalan tahmin hakkı", hudIsiBaslik: "Oda sıcaklığı",
    dugmeTahmin: "Tahmin et", dugmeDefter: "Defter", dugmeSes: "Ses", dugmeSesBaslik: "Sesi aç/kapat", dugmeCik: "Çık", dugmeCikBaslik: "Siteye dön",
    panelSor: "Sor", panelMasa: "Masa", panelSorAria: "Tahtaya sor", panelMasaAria: "Masadaki eşyalar",
    tekrarBaslik: "Son ayak seslerini tekrar dinle", girdiYer: "Ya da kendin yaz: Adın ne? Ne kadar hızlısın?", girdiAria: "Tahtaya soru yaz",
    mikBaslik: "Sesle sor", sorDugme: "Sor", tahtaAria: "Ouija tahtası",

    // Defter
    defterBaslik: "Av defteri", defterHayaletler: "Hayaletler", defterDavranis: "Davranışlar",
    davranisNot: "Gördüğünü işaretle: bir kez dokun ✓ yaptı, iki kez ✗ yapmadı. Uymayan hayaletler soluklaşır.",
    davranisNotKabus: "Kâbus'ta tepkiler her seferinde gelmez: ✗ yapmadı işareti kimseyi elemez.",
    adayKolay: "Cevaplara uyan aday: {n} / 30. Mimic her şeyi taklit eder; kamera küre göstermezse elenir.",
    adayNormal: "Kalan aday: {n} / 30. Hayalete dokun: ✕ değil · ✓ şüpheli. Mimic her şeyi taklit eder; onu kameradaki küre ele verir.",
    adayKabus: "Kalan aday: {n} / 30. Kâbus: emin olmadan eleme.",
    defterBasladi: "Seans başladı", defterBasladiCevap: "{n} soru hakkın var. Hayaleti bul.",
    defterDinle: "↻ dinle", tekrarYazi: "↻ tekrar",
    yaziHakGitmedi: "{cevap} (hak gitmedi, akıl −%{akil})",

    // Sorular
    q_hiz: "Ne kadar hızlısın?", q_gor: "Beni görünce?", q_yakin: "Yanıma gelince?", q_isim: "Adın ne?", q_yas: "Kaç yaşındasın?",
    q_nerede: "Neredesin?", q_esik: "Ne zaman avlanırsın?", q_dinle: "Mikrofonla dinle", q_gorun: "Görün bana!",
    q_tutsu: "Tütsü yak", q_tuz: "Tuz dök", q_isik: "Işığı aç", q_mum: "Mum yak", q_sigorta: "Sigortayı kapat", q_sigortaAc: "Sigortayı aç",
    q_radyo: "Radyo bırak", q_radyoKaldir: "Radyoyu kaldır", q_esya: "Eşyaları kurcala", q_kapi: "Kapıyı arala", q_foto: "Fotoğraf çek",
    q_konus: "Yüksek sesle konuş", q_kos: "Koridorda koş", q_dolap: "Dolaba saklan", q_bekle: "Odasında bekle", q_kamera: "Kamera kur",

    // Yazılı soru anahtar kelimeleri (Türkçe karakterler katlanmış: ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u)
    re_elveda: "\\b(elveda|gule gule|hosca kal|hoscakal|goodbye|bye)\\b",
    re_gor: "gorunce|gorursen|beni gor|gordugunde|gorebiliyor",
    re_yakin: "yanima|yaklas|yakinima",
    re_hiz: "\\bhiz|hizli|yavas|ne kadar cabuk",
    re_isim: "\\b(adin|ismin|adiniz|isminiz)\\b|kimsin|sen kim",
    re_yas: "kac yas|yasin|yasinda",
    re_nerede: "nerde|nerede|hangi oda",
    re_esik: "ne zaman avlan|avlan|saldir",

    // Ayak sesi kayıtları
    klipHiz: "Hayalet uzakta yürüyor. Dinle…", klipGor: "Hayalet koridorda. Birazdan seni görecek…", klipYakin: "Seni görüyor. Yaklaşıyor…", klipKos: "Koridorda koşuyorsun. Dinle…",
    klipDinledin: "Ayak seslerini dinledin.", hizBirim: "{v} m/s · {bpm} BPM",
    hizSabit: "Sabit {v} m/s ({bpm} BPM)", hizDegisken: "{a} → {b} m/s", hizEnHizli: " (en hızlı {v})", hizEnYavas: " (en yavaş {v})",
    seniGordu: "SENİ GÖRDÜ",

    // Cevaplar
    esikCevap: "%{e} akılda avlanırım", plansetTitriyor: "Planşet titriyor… kıpırdama.", parmaklar: "Parmaklarını planşetin üstüne koy…",
    dinleBasla: "👂 Mikrofonu odaya çevirdin…", dinleFeryat: "Uzaktan tiz bir feryat duydun.", dinleFisilti: "Kısa aralarla üst üste fısıltılar.",
    dinleNefes: "Hırıltılı, ağır bir nefes. Çok yakından.", dinleSiradan: "Uzakta bir gıcırtı. Sıradan bir ses.",
    gorunBasla: "👻 Görün bana…", gorunUzun: "Uzun süre göründü, neredeyse hiç kaybolmadı.", gorunZor: "Bir an zar zor seçildi, hemen kayboldu.",
    gorunSekil: "Göründü… ve bir an başka bir şekle büründü!", gorunSiradan: "Birkaç kez yanıp söndü. Sıradan.",
    tutsuBasla: "🌿 Tütsü yaktın. Hayalet sakinleşiyor…", tutsu180: "{sn} saniye boyunca hiç ses çıkmadı.", tutsu60: "Sadece {sn} saniye sonra yine hareket başladı.",
    tutsuOda: "Odasına çekildi, 90 saniye dışarı çıkmadı.", tutsuOfke: "Önce bir hırlama… sonra 90 saniye sessizlik.", tutsuSiradan: "90 saniye sessizlik. Sıradan.",
    tuzBasla: "🧂 Kapı eşiğine tuz döktün…", tuzOfke: "Bir hırlama… hayalet geçti ama tuz bozulmamış!", tuzBasmadi: "Hayalet geçti ama tuz bozulmamış!", tuzBasti: "Tuzda ayak izleri var. Sıradan.",
    isikBasla: "💡 Işığı açtın.", isikKapatti: "Işık hemen söndü, ampul patladı!", isikYanik: "Işık yanık kaldı.",
    mumBasla: "🕯️ Yeni bir mum yaktın.", mumSondu: "Mum birden söndü!", mumYaniyor: "Mum yanmaya devam ediyor.",
    sigortaAcildi: "🔌 Sigortayı açtın. Elektrik geldi.", sigortaAcikCevap: "Elektrik açık.", sigortaKapandi: "🔌 Sigortayı kapattın. Ev karardı.",
    sigortaBuhar: "Karanlıkta ağzından buz gibi bir buhar yükseldi!", sigortaSiradan: "Karanlık ve sessiz.",
    radyoKaldirildi: "📻 Radyoyu kaldırdın.", radyoYok: "Masada elektronik yok.", radyoBirakti: "📻 Masaya açık bir radyo bıraktın.",
    radyoCizirti: "Radyo, hayalet daha uzaktayken cızırdamaya başladı!", radyoSakin: "Radyo sakin.",
    esyaBasla: "🧸 Evi kurcaladın: musluklar, çekmeceler, ışıklar…", esyaCoklu: "Birden çok eşya aynı anda fırladı! (akıl −%6)", esyaTek: "Bir eşya yere düştü. Sıradan.",
    kapiBasla: "🚪 Odasının kapısını araladın…", kapiCarpti: "Kapı sertçe çarptı! (akıl −%15)", kapiIki: "İki ayrı yerden, arka arkaya tıkırtı geldi.", kapiSiradan: "Kapı gıcırdadı. Sıradan.",
    fotoBasla: "📷 Görününce fotoğrafını çektin…", fotoYok: "Fotoğrafta silüet YOK! Çekince kayboldu.", fotoVar: "Fotoğrafta bulanık bir silüet var.",
    konusBasla: "📢 Odada yüksek sesle konuştun.", konusOfke: "Hayalet çok sinirlendi!", konusSiradan: "Cevap gelmedi.",
    dolapBasla: "🗄️ Dolaba saklandın. Dışarıda adımlar…", dolapBitti: "Adımlar dolabın önünde durdu… sonra her şey sustu.",
    dolapDogrudan: "Adımlar hiç tereddüt etmeden doğrudan dolaba geldi!", dolapGecti: "Adımlar dolabın önünden geçip gitti.",
    bekleBasla: "⏳ Hayaletin odasında bekliyorsun…", bekleSessiz: "Hiçbir şey olmadı. Sen odadayken tamamen sustu.", bekleOlay: "Bir şey vurdu. Sen odadayken de hareketli.",

    kameraBasla: "📹 Gece görüşlü kamerayı tahtaya çevirdin…", kameraOrb: "Ekranda süzülen küçük bir ışık! Hayalet küresi.", kameraYok: "Kamerada bir şey yok.",

    // Av
    avBasladi: "AV BAŞLADI! Hemen seç: saklan ya da kaç!", avBitti: "Av bitti. Hayatta kaldın.", avAlev: "Av (üçüncü alev söndü)", avAkil: "Av (akıl %{akil})", avCeza: "−{n} soru hakkı",
    saklanAria: "Avda ne yapacaksın?", saklanDolap: "🗄️ Dolaba saklan", saklanKac: "🏃 Kaç", saklanDondun: "Donup kaldın…",
    avSecimDolap: "dolaba saklandın", avSecimKac: "kaçtın", avSecimYok: "donup kaldın",
    avKurtuldun: "Kurtuldun ({secim}).", avYakalandi: "YAKALANDIN! ({secim}) −{n} soru, akıl −%25", avOldun: "ÖLDÜN ({secim}). Artık soru soramazsın; defterine bakıp tahmin et.",
    avDeogen: "Ağır nefes tam dolabın önünde… saklandığın yeri biliyordu.", avAswangDolap: "Adımlar dolabın önünde durdu ama içeri giremedi.",

    // Ritim tutma ve referans ayak sesleri
    ritimDugme: "🥁 Ritim tut", ritimBaslik: "Her ayak sesinde dokun (ya da boşluk tuşu): hızı ölçer", ritimSonuc: " Senin ritmin: ≈{v} m/s ({bpm} BPM).",
    refBaslik: "Referans ayak sesleri (hak gitmez)", refNot: "Hayalet görmüyorken: 1,0 Revenant · 1,7 çoğu hayalet · 2,5 Jinn/Raiju · 3,0 Deogen uzakta.",

    // Koleksiyon ve yayın modu
    koleksiyon: "Koleksiyon: {n}/30 hayalet", koleksiyonYeni: "Yeni! {ad} koleksiyonuna eklendi.", koleksiyonBaslik: "Hayalet koleksiyonun ({n}/30)",
    yayinModu: "Yayın modu: soruları numarala, yazıları büyüt (sohbet numara yazar, sen kutuya numarayı girersin)",

    // Tahmin ve sonuç
    tahminBaslik: "Hayalet hangisi?", tahminVazgec: "Vazgeç, sormaya devam",
    tahminZorunlu: "Soru hakkın bitti. {n} tahmin hakkın var.", tahminHak: "{n} tahmin hakkın var.", tahminYarim: " İkinci tahmin yarım puan.", tahminYanlis: "{ad} değil! ",
    sonucBuldun: "Buldun!", sonucOlmadi: "Bu sefer olmadı",
    sonucHayalet: "Hayalet: <b>{ad}</b> <i>({koken})</i>{taklit}. Adı <b>{isim}</b> idi.", sonucTaklit: " · en son <b>{ad}</b> taklidi yapıyordu",
    sonucPuan: "puan", sonucDetay: "{mod} · {kullan}/{max} soru · akıl %{akil}", sonucIkinci: " · 2. tahminde", sonucOlu: " · öldün (puan yarım)",
    sonucGercek: "Gerçek Phasmo'da nasıl test edilir?", sonucPaylas: "Sonucu paylaş", sonucKopyalandi: "Kopyalandı", sonucYeni: "Yeni av",
    sonucRehber: "{ad} rehberi", sonucVideo: "▶ Davolta'nın {ad} videosu", sonucTumRehber: "Phasmophobia rehberi", sonucGeri: "Davolta'ya dön",
    paylasBaslikGunun: "Ouija Avı #{no}", paylasBaslik: "Ouija Avı",
    paylasMetin: "🕯️ {baslik} · {mod} · {skor}/{max}\n{emojiler} {sonuc}\nAkıl %{akil} · {puan} puan\ndavoltamedia.com/ouija",

    // Planşetin yazdığı kelimeler (sadece tahtadaki harfler)
    tahtaEvet: "EVET", tahtaHayir: "HAYIR", tahtaElveda: "ELVEDA", tahtaImza: "DAVOLTA · HAYALET AVI · MCMXXVI",
    tahtaBuradayim: "BURADAYIM", tahtaAv: "AV", tahtaUcuncuAlev: "ÜÇÜNCÜ ALEV", tahtaOdamda: "ODAMDA",
    tahtaOdalar: ["MUTFAK", "BODRUM", "ÇATI", "BANYO", "SALON", "KORİDOR", "YATAK ODASI", "GARAJ"],
    tahtaKendiliginden: ["HAYIR", "SUS", "GİT", "BURADAYIM", "SORMA", "SOĞUK"], tahtaKaba: "SUS",

    // Davranış işaretleri (defter)
    d_erkek: "Erkek ismi verdi", d_yavas: "Görmüyorken yavaştı (1,6 m/s altı)", d_normal: "Görmüyorken 1,7 m/s civarı", d_hizli: "Görmüyorken hızlıydı (1,9 m/s üstü)",
    d_hizlanmadi: "Görünce hızlanmadı", d_aninda: "Görünce bir anda fırladı", d_ivme: "Görünce çok hızlı ivmelendi", d_yakinYavas: "Yaklaşınca yavaşladı",
    d_yas: "Yaşı arttı", d_oda: "Farklı oda söyledi", d_feryat: "Feryat etti", d_fisilti: "Sık sık fısıldadı", d_nefes: "Ağır nefes aldı",
    d_uzun: "Uzun süre göründü", d_zor: "Zor göründü / fotoğrafta yok", d_sekil: "Şekil değiştirdi",
    d_tutsu180: "Tütsüden sonra 180 sn sustu", d_tutsu60: "Tütsüden 60 sn sonra hareketlendi", d_odaya: "Tütsüyle odasına kapandı", d_hirladi: "Tuz/tütsüye hırladı",
    d_tuz: "Tuza basmadı", d_isik: "Işığı kapattı", d_mum: "Mumu söndürdü", d_buhar: "Ağzından buhar çıktı", d_radyo: "Radyo uzaktan cızırdadı",
    d_esya: "Birden çok eşya fırlattı", d_kapi: "Kapıyı çarptı", d_iki: "İki yerde ses yaptı", d_konus: "Konuşunca sinirlendi", d_kos: "Koşunca uzaktan geldi",
    d_orb: "Kamerada hayalet küresi", d_dolapBitti: "Dolapta av bitti", d_dolapDogrudan: "Doğrudan dolaba geldi", d_sustu: "Sen odadayken sustu", d_erkenAv: "Akıl %50 üstündeyken avlandı", d_avSessiz: "Avda ayak sesi çok kısıktı",
  },
};

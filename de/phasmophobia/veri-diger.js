/* Phasmophobia rehberi: kanıt ayrıntıları, ekipman, lanetli eşyalar, haritalar, zorluklar, challenge, mekanikler.
   Kaynak: topluluk wikileri (Fextralife, 9 Ekim 2026). Kendi cümlelerimizle Türkçe. */
(function (g) {
  const PH = g.PH || (g.PH = {});

  // Kanıt nasıl bulunur
  PH.kanitDetay = {
    emf: {
      nasil: "Hayalet bir şeye dokunduğunda, fırlattığında ya da göründüğünde o noktada EMF okuması bırakır. EMF 5 kanıtlı hayalette bu okumaların 1/3'ü 5 çıkar.",
      ipucu: ["EMF 2-4 her hayalette çıkar; kanıt sadece 5'tir.", "Okuyucuyu eşyaların, kapıların, ışık anahtarlarının yanında tut.", "Menzil: Seviye 1 1,7 m · Seviye 2 2 m · Seviye 3 3,5 m (3 noktayı takip eder)."],
      tuzak: "Wraith ışınlanınca, Phantom yürüyünce, sigorta kullanılınca da EMF çıkar; ama 5 değilse kanıt değildir.",
    },
    dots: {
      nasil: "Hayalet gezinirken her 3 gezintiden birinde 6 saniyelik bir D.O.T.S. görüntüsü olur. Yeşil noktaların içinde silüet gibi yürür.",
      ipucu: ["Projektörü favori odaya ya da kapı girişine koy.", "Bazen sadece kamerada görünür: video kamerayı da çevir.", "Goryo sadece oda boşken ve kamerada gösterir."],
      tuzak: "Kısa ve hızlı geçer; gözünü ayırma. Goryo testi için odadan çık.",
    },
    uv: {
      nasil: "Hayalet kapıya, ışık anahtarına, pencereye dokununca parmak/el izi; tuza basınca ayak izi bırakır. UV ışıkla görünür.",
      ipucu: ["Standart zorluklarda hayalet dokunduğu her yerde iz bırakır.", "İzler 2 dk sonra kaybolur (Delilik ve Apocalypse'te 1 dk).", "Tuz dökmek ayak izi yakalamanın kolay yolu."],
      tuzak: "Obake izleri daha seyrek ve çabuk kaybolur; 6 parmaklı iz Obake'nin imzası.",
    },
    orb: {
      nasil: "Favori odada rastgele bir noktada süzülen küçük ışık noktaları. Sadece kamerada (video kamera, karavan ekranı, kafa kamerası) görünür.",
      ipucu: ["Kamerayı odanın geniş bir açısına çevir, gece görüşünü aç.", "Favori oda değişirse küre de taşınır."],
      tuzak: "Mimic her zaman küre bırakır: küreyi gördün diye Mimic'i eleme!",
    },
    yazi: {
      nasil: "Defteri hayaletin yakınına koy. Hayalet fark edince içine bir şey yazar ya da çizer.",
      ipucu: ["Yazma şansı: Seviye 1 %51 · Seviye 2 %67 · Seviye 3 %76.", "Başarısız denemeden sonra 45–89 sn bekler.", "Avda asla yazmaz. Shade sadece oda boşken yazar."],
      tuzak: "Hayalet defteri fırlatabilir; fırlatmak yazma sayılmaz.",
    },
    sb: {
      nasil: "Hayaletin odasında, ışıklar kapalıyken Spirit Box açıp soru sor. Cevap ses ve ekranda işaret olarak gelir.",
      ipucu: ["Aynı odada ve hayalete yakın ol (Seviye 1 3 m, 2 4 m, 3 5 m).", "Işıkları kapat (elektrik kesikse sorun yok).", "Hayaletlerin yarısı sadece yalnız oyuncuya cevap verir; karavandaki panoda yazar.", "Cevap şansı soru başına: %60 / %70 / %80."],
      tuzak: "Deogen 1 m içinden ağır nefesle cevap verebilir. Moroi cevap verdiği oyuncuyu lanetleyebilir.",
    },
    buz: {
      nasil: "Hayalet odası önce hızla, sonra dakikada ~2°C soğur. Sadece bu kanıtı veren hayaletler 0°C'nin altına iner (en düşük -10°C).",
      ipucu: ["0°C'nin altını görmek kanıttır; diğer hayaletler 1°C'de durur.", "Termometre 3°C'ye kadar fazla gösterebilir (Seviye 3'te 2°C).", "5°C'nin altında oyuncunun nefesi buhar olur."],
      tuzak: "Soğuk oda tek başına kanıt değil; Hantu'nun avda buhar çıkarması da kanıt değil.",
    },
  };

  // Spirit Box soruları (oyun dilinde sor). Türkçe karşılık açıklama içindir.
  PH.spiritSorular = [
    ["Where are you?", "Neredesin?"], ["Are you here?", "Burada mısın?"], ["Give us a sign", "Bize bir işaret ver"],
    ["How old are you?", "Kaç yaşındasın?"], ["Are you male or female?", "Kadın mısın erkek mi?"], ["What do you want?", "Ne istiyorsun?"],
    ["Are you close?", "Yakında mısın?"], ["Can you speak?", "Konuşabilir misin?"], ["Is anyone here?", "Burada kimse var mı?"],
  ];

  // Ekipman. sv: [açılış seviyesi, yükseltme ücreti, özellik]
  PH.ekipman = [
    { id: "emf", ad: "EMF Okuyucu", fiyat: 45, max: 2, kanit: "emf", baslangic: true, tur: "elektronik",
      aciklama: "Elektromanyetik alanı ölçer. 5 seviyesi kanıttır.",
      sv: [[0, 0, "1/3 hassasiyet, 1,7 m menzil"], [18, 3000, "2/3 hassasiyet, 2 m, sesli uyarı, 5 LED"], [46, 4500, "3/3 hassasiyet, 3,5 m, ekran, yön ve mesafe göstergesi, 3 noktayı izler"]] },
    { id: "dots", ad: "D.O.T.S. Projektör", fiyat: 65, max: 2, kanit: "dots", baslangic: true, tur: "elektronik",
      aciklama: "Yeşil nokta ızgarası yansıtır; hayalet içinden geçince silüeti görünür.",
      sv: [[0, 0, "5 m dar spot, yere konur"], [27, 3000, "2,5 m alan ışığı"], [49, 3000, "7 m geniş spot, tarama yapar"]] },
    { id: "uv", ad: "UV Işık", fiyat: 35, max: 2, kanit: "uv", baslangic: true, tur: "isik",
      aciklama: "Parmak ve ayak izlerini görünür yapar.",
      sv: [[0, 0, "Dar ışık, 5 sn şarj"], [18, 3000, "Kırılan çubuk (glowstick): 60 sn, alan ışığı"], [46, 2000, "Geniş ışık, 1,5 sn şarj"]] },
    { id: "kamera", ad: "Video Kamera", fiyat: 50, max: 4, kanit: "orb", baslangic: true, tur: "elektronik",
      aciklama: "Hayalet küresi sadece kamerada görünür. Tripoda takılabilir, karavandan izlenir.",
      sv: [[0, 0, "Görüntü 1/3, gece görüşü"], [27, 3000, "Görüntü 2/3, video bonusu +1$"], [49, 3000, "Görüntü 3/3, video bonusu +2$"]] },
    { id: "defter", ad: "Hayalet Yazı Defteri", fiyat: 40, max: 2, kanit: "yazi", baslangic: true, tur: "diger",
      aciklama: "Yere bırak; hayalet içine yazabilir.",
      sv: [[0, 0, "Yazma şansı 1/3, 3 m"], [23, 3000, "2/3, 4 m"], [55, 3000, "3/3, 5 m"]] },
    { id: "sb", ad: "Spirit Box", fiyat: 50, max: 2, kanit: "sb", baslangic: true, tur: "elektronik",
      aciklama: "Radyo frekanslarını tarar, hayaletin cevabını duyurur.",
      sv: [[0, 0, "Ses ve cevap 1/3, 3 m"], [23, 3000, "2/3, 4 m, ekran"], [46, 3000, "3/3, 5 m, iki frekanslı ekran"]] },
    { id: "termo", ad: "Termometre", fiyat: 30, max: 2, kanit: "buz", baslangic: true, tur: "diger",
      aciklama: "Oda sıcaklığını ölçer. 0°C altı kanıttır.",
      sv: [[0, 0, "Hassasiyet ve ölçüm hızı 1/3"], [27, 3000, "2/3"], [65, 3000, "3/3"]] },
    { id: "fener", ad: "El Feneri", fiyat: 30, max: 4, baslangic: true, tur: "isik",
      aciklama: "Karanlıkta görmek için. Hayalet yakındayken titrer.",
      sv: [[0, 0, "Parlaklık 1/3, dar"], [18, 3000, "2/3, dar"], [34, 3000, "3/3, geniş"]] },
    { id: "foto", ad: "Fotoğraf Makinesi", fiyat: 40, max: 3, tur: "elektronik",
      aciklama: "Kanıt, hayalet, eşya fotoğrafı çekip para kazandırır.",
      sv: [[2, 0, "Fotoğraflar arası 3 sn"], [23, 3000, "2 sn, ekran, foto bonusu +1$"], [55, 5000, "1 sn, foto bonusu +2$"]] },
    { id: "hac", ad: "Haç", fiyat: 30, max: 2, tur: "koruma",
      aciklama: "Menzilinde başlayan avı engeller, yanar.",
      sv: [[7, 0, "3 m, 1 kullanım"], [34, 4000, "4 m, 2 kullanım"], [80, 20000, "5 m, 2 kullanım, bir lanetli avı da önler"]] },
    { id: "tuz", ad: "Tuz", fiyat: 15, max: 3, tur: "koruma",
      aciklama: "Yere dökülür; hayalet basarsa ayak izi bırakır.",
      sv: [[8, 0, "2 kullanım"], [39, 2500, "3 kullanım"], [65, 5000, "3 kullanım, avda hayaleti 2 sn yavaşlatır"]] },
    { id: "parabolik", ad: "Parabolik Mikrofon", fiyat: 50, max: 2, tur: "elektronik",
      aciklama: "Uzaktaki paranormal sesleri duyar (Banshee çığlığı, Myling).",
      sv: [[5, 0, "20 m, geniş"], [32, 3000, "30 m, ekran"], [70, 5000, "30 m, yön ve mesafe göstergesi"]] },
    { id: "hareket", ad: "Hareket Sensörü", fiyat: 100, max: 4, tur: "elektronik",
      aciklama: "Hayalet geçince ışık ve sesle uyarır; karavan haritasında görünür.",
      sv: [[3, 0, "Çizgi şekli, ışıkla uyarı"], [42, 2500, "Çizgi ve dar şekil, ışık ve ses"], [70, 8000, "1,5 m tam alan, tarama"]] },
    { id: "sessensor", ad: "Ses Sensörü", fiyat: 80, max: 4, tur: "elektronik",
      aciklama: "Bölgedeki sesleri karavana iletir; favori odayı bulmaya yarar.",
      sv: [[10, 0, "5 ve 10 m"], [32, 3000, "5 / 10 / 15 m, boyut karavandan"], [52, 1500, "Tam, geniş ve yan şekiller"]] },
    { id: "kayit", ad: "Ses Kaydedici", fiyat: 30, max: 2, tur: "elektronik",
      aciklama: "Paranormal sesleri kaydeder, ödül kazandırır.",
      sv: [[4, 0, "3 m"], [39, 3000, "5 m, ekran, ses bonusu +1$"], [60, 5000, "5 m, yön ve mesafe, ses bonusu +2$"]] },
    { id: "ates", ad: "Kamp Işığı (Firelight)", fiyat: 15, max: 4, tur: "isik",
      aciklama: "Yanınca akıl kaybını azaltır. Onryo söndürür.",
      sv: [[12, 0, "2 m, 5 dk, akıl kaybını %33 azaltır"], [37, 3000, "10 dk, %50, tutmadan çalışır"], [75, 10000, "Kalıcı, %66, suya dayanıklı, tüm kontrat"]] },
    { id: "cakmak", ad: "Çakmak (Igniter)", fiyat: 10, max: 4, tur: "diger",
      aciklama: "Mum, kamp ışığı ve tütsü yakar.",
      sv: [[12, 0, "Kibrit: 10 kullanım, 10 sn"], [37, 500, "Gazlı çakmak, 5 dk"], [52, 750, "Kalıcı, 10 dk, suya dayanıklı"]] },
    { id: "tutsu", ad: "Tütsü (Incense)", fiyat: 15, max: 4, tur: "koruma",
      aciklama: "Av dışında avı geciktirir (normal 90 sn); avda hayaleti kör eder.",
      sv: [[14, 0, "3 m, 5 sn kör eder"], [37, 3500, "4 m, kör + 5 sn yavaşlatır"], [80, 15000, "5 m, kalıcı, kör + 5 sn durdurur"]] },
    { id: "ilac", ad: "Akıl İlacı", fiyat: 20, max: 4, tur: "koruma",
      aciklama: "Akıl sağlığını geri verir (miktar zorluğa göre).",
      sv: [[14, 0, "20 sn'de dolar"], [39, 2000, "10 sn'de dolar"], [75, 5000, "10 sn, 10 sn koşu hızı"]] },
    { id: "kafa", ad: "Kafa Ekipmanı", fiyat: 60, max: 4, tur: "elektronik",
      aciklama: "Kafaya takılır. Seviyeye göre kamera, fener ya da gece görüşü.",
      sv: [[13, 0, "Kafa kamerası, karavana canlı yayın"], [42, 10000, "Kafa feneri"], [80, 10000, "Gece görüş gözlüğü"]] },
    { id: "tripod", ad: "Tripod", fiyat: null, max: 4, tur: "diger",
      aciklama: "Video kamerayı sabitler; Seviye 2 ve 3 karavandaki kamera ekranından döndürülür.",
      sv: [[null, 0, "Sabit duruş"], [null, 5000, "Karavandan döndürülebilir"], [null, 3000, "Karavandan döndürülebilir, daha geniş"]] },
  ];

  // Lanetli eşyalar
  PH.lanetli = [
    { id: "ouija", ad: "Ouija Tahtası", ikon: "ouija",
      ozet: "Hayalete soru sorup cevap alırsın; her soru akıl sağlığına mal olur.",
      nasil: "5 m içinde, aynı katta, mikrofon açıkken soru sor. Bitirmek için \"Goodbye\" de.",
      bedel: "Soruya göre %5 / %20 / %50. Akılın yetmezse tahta kırılır ve 1 sn hazırlıklı av başlar.",
      tablo: [
        ["%5", "Yaşın kaç? · Kaç yıl önce öldün? · Nasıl öldün? · Neden buradasın? · Ne istiyorsun? · Aklım ne durumda?"],
        ["%20", "Odada kaç kişi var? · Yalnız mıyız? · Cesedin nerede? · Nerede öldün? · Burada mısın? · Yakında mısın?"],
        ["%50", "Neredesin? · Favori odan neresi? · Odan neresi?"],
        ["Bedava", "Saklambaç (hide and seek) · Goodbye"],
      ],
      ipucu: ["\"Neredesin\" sorusu favori odayı söyler ama %50 alır.", "Thaye'nin yaşı yaşlandıkça artar: yaşını iki kez sor.", "Bitirirken mutlaka \"Goodbye\" de."] },
    { id: "muzik", ad: "Müzik Kutusu", ikon: "muzik",
      ozet: "Çalınca hayalet sese gelir; yakındakilerin aklı düşer.",
      nasil: "Elinde tutup çal. Hayalet 5 m içindeyse sesi takip eder.",
      bedel: "3 m içindeki herkes saniyede %2,6 akıl kaybeder.",
      tablo: [["Kırılır", "Hayalet 1 m'ye gelirse, avdaysa ya da tutanın aklı %0 olursa → 1 sn hazırlıklı av."]],
      ipucu: ["Favori odayı bulmak için hızlı yol.", "Yokai'de menzil yarı yarıya."] },
    { id: "tarot", ad: "Tarot Kartları", ikon: "tarot",
      ozet: "10 kartlık deste; her kart farklı bir etki.",
      nasil: "Desteyi al, birer birer çek.",
      bedel: "Karta göre. Asılan Adam seni anında öldürür.",
      tablo: [
        ["Güneş", "Akıl sağlığı %100 olur."], ["Ay", "Akıl sağlığı %0 olur."], ["Kader Çarkı", "+%25 ya da -%25 akıl."],
        ["Asılan Adam", "Çekeni öldürür."], ["Ölüm", "Lanetli av başlatır."], ["Başrahibe", "Ölen bir arkadaşını diriltir (yoksa sonraki ölüm için saklar)."],
        ["Kule", "Hayalet bir etkileşim yapar (wiki doğrulamadı)."], ["Şeytan", "Hayalet olayı başlatır (wiki doğrulamadı)."],
        ["Ermiş", "Hayaleti bir süre odasında tutar (wiki doğrulamadı)."], ["Soytarı", "Hiçbir şey yapmaz, başka kart gibi görünür (wiki doğrulamadı)."],
      ],
      ipucu: ["Aklın düşükken Güneş umudu cazip ama Asılan Adam riski hep var.", "Kartların çıkma olasılığı wikide doğrulanmış değil."] },
    { id: "cember", ad: "Çağırma Çemberi", ikon: "cember",
      ozet: "Mumları yakınca hayaleti çemberin ortasına çağırır, sonra av başlar.",
      nasil: "Çemberdeki 5 mumu çakmakla tek tek yak.",
      bedel: "Her mum, 3 m içindeki herkese %16 akıl kaybettirir.",
      tablo: [["Son mum", "Hayalet çemberde görünür (fotoğraf fırsatı), sonra lanetli av başlar."]],
      ipucu: ["Saklanma yerini önceden seç.", "Hayaleti görmek ve 'hayalet fotoğrafı' görevi için iyi."] },
    { id: "ayna", ad: "Lanetli Ayna", ikon: "ayna",
      ozet: "İçine bakınca favori odayı gösterir.",
      nasil: "Al ve bak; ayna hayaletin odasını gösterir.",
      bedel: "Bakarken saniyede %7,5, en az %20. Akıl %0 olursa ayna kırılır, lanetli av başlar.",
      tablo: [],
      ipucu: ["Favori odayı bulmanın en hızlı yolu.", "Kısa bak, hemen bırak."] },
    { id: "vudu", ad: "Vudu Bebeği", ikon: "vudu",
      ozet: "Her iğne hayaleti bir etkileşime zorlar.",
      nasil: "Bebeği kullan; rastgele bir iğne batar.",
      bedel: "İğne başı %5; kalp iğnesi %10 ve lanetli av başlatır.",
      tablo: [],
      ipucu: ["EMF 5 ya da parmak izi kanıtını hızlı aramak için kullanılabilir.", "Twins'te iğnelerin bir kısmı etkileşim yapmaz."] },
    { id: "pence", ad: "Maymun Pençesi", ikon: "pence",
      ozet: "Dilek tutarsın; her dileğin bir bedeli var.",
      nasil: "Mikrofon açıkken dileği yüksek sesle söyle.",
      bedel: "Dileğe göre değişir.",
      tablo: [
        ["I wish for sanity", "Akıl %50 olur; kalan kontratta karanlıkta akıl kaybı 1,5 kat."],
        ["I wish to trap the ghost", "Hayalet bir süre gezinmez, sonra av başlar."],
        ["I wish for life", "Ölen bir arkadaşı diriltir; %50 ihtimalle sen ölürsün."],
        ["I wish to be safe", "Avlarda hayalet sesini ve elektronikleri her yerden duyar."],
        ["I wish for knowledge", "Hayalette OLMAYAN bir kanıtı günlüğünde eler (sadece sana)."],
        ["Hava dilekleri", "Yağmur, sis, kar, gün doğumu, açık hava: hava değişir, %25 akıl."],
      ],
      ipucu: ["Bilgi dileği, kanıtları daraltmak için en güvenli seçenek.", "Ölüler pençeyi kullanamaz."] },
  ];
  PH.lanetliKural = [
    "Herhangi bir lanetli eşyayı kullanmak hazırlık süresini bitirir.",
    "Lanetli avlar akıl sağlığına, tütsüye, hazırlık süresine ve av bekleme süresine bakmaz.",
    "Vudu (ilk), Müzik Kutusu kırılması, Tarot ve Ayna kontrat başına bir kez tüm avlara +20 sn ekler.",
    "Amatör, Orta, Profesyonel, Kâbus ve Apocalypse I'de kontrat başına 1 lanetli eşya çıkar. Eğitim, Delilik, Apocalypse II/III'te çıkmaz.",
    "Seviye 3 haç kullanılmamışsa bir lanetli avı önler (iki hakkını da harcar).",
  ];

  // Haritalar. lanet: [Ouija, Tarot, Ayna, Müzik, Çember, Vudu, Pençe]
  PH.haritalar = [
    { id: "tanglewood", ad: "6 Tanglewood Drive", boyut: "kucuk", seviye: 1, kat: "Bodrum + zemin", oda: 12, sigorta: "Garaj, bodrum", saklanma: 6,
      not: "Tek katlı ev, bodrum tek oda. Garaj dolabı ve Nancy'nin odası yanındaki giriş dolabı eşyayla kapatılamaz.",
      lanet: ["Bodrum", "Oturma odası", "Giriş", "Yatak odası", "Bodrum", "Nancy'nin odası", "Garaj"] },
    { id: "ridgeview", ad: "10 Ridgeview Court", boyut: "kucuk", seviye: 2, kat: "Bodrum + zemin + üst kat", oda: 16, sigorta: "Bodrum (2), garaj", saklanma: 10,
      not: "Garajdaki iki dolap ve üst kat koridorundaki üç dolap güvenli, eşyayla kapanmaz.",
      lanet: ["Çamaşır odası", "Giriş", "Zemin kat", "Kız çocuk odası", "Bodrum", "Koridor", "Erkek çocuk odası"] },
    { id: "edgefield", ad: "42 Edgefield Road", boyut: "kucuk", seviye: 2, kat: "Bodrum + zemin + üst kat", oda: 16, sigorta: "Garaj, bodrum", saklanma: 8,
      not: "Üst katta 6 yatak odası tek koridora açılır. 8 Aralık 2026 güncellemesiyle yenileniyor: plan aynı kalıyor, görünüm ve etkileşimler değişiyor.",
      lanet: ["Çamaşır odası", "Koridor", "Koridor", "Oturma odası", "Bodrum", "Büyük mavi yatak odası", "Turuncu yatak odası"] },
    { id: "grafton", ad: "Grafton Farmhouse", boyut: "kucuk", seviye: 4, kat: "Zemin + üst kat + çatı", oda: 14, sigorta: "Çamaşır odası, üst kat koridoru", saklanma: 9,
      not: "Kütüphane ve çalışma odası zemin katta, çatı tek oda. Bütün saklanma yerleri eşyayla kapanabilir.",
      lanet: ["Çatı", "Kütüphane", "Ana yatak odası", "İkiz yatak odası", "Çocuk odası", "Çalışma odası", "Yemek odası"] },
    { id: "nells", ad: "Nell's Diner", boyut: "kucuk", seviye: 5, kat: "Tek kat", oda: 13, sigorta: "Personel koridoru, temizlik dolabı, dışarı", saklanma: 6,
      not: "Müşteri tarafı ve personel tarafı. 3 dış kapı. Tezgâhtaki iki saklanma yeri güvenli.",
      lanet: ["Temizlik dolabı", "Tezgâh", "Dinlenme odası", "Müdür odası", "Erkekler tuvaleti", "Yemek salonu", "Mutfak"] },
    { id: "willow", ad: "13 Willow Street", boyut: "kucuk", seviye: 6, kat: "Bodrum + zemin", oda: 10, sigorta: "Bodrum çamaşır, spor odası", saklanma: 8,
      not: "Bodrum bar, oturma odası ve çamaşır odasına ayrılır.",
      lanet: ["Bodrum oturma odası", "Bodrum bar", "Spor odası", "Oturma odası", "Mutfak", "Ana yatak odası", "Stüdyo"] },
    { id: "woodwind", ad: "Camp Woodwind", boyut: "kucuk", seviye: 13, kat: "Açık alan", oda: 11, sigorta: "Yemek çadırı", saklanma: 7,
      not: "Kamp ateşi etrafında çadırlar. Haritanın çoğu açık alan, saklanma yerleri dışarıda.",
      lanet: ["Oyun çadırı", "Dışarı", "Dışarı", "Sarı çadır", "Yemek çadırı", "Çocuk alanı", "Dışarı"] },
    { id: "bleasdale", ad: "Bleasdale Farmhouse", boyut: "orta", seviye: 4, kat: "Zemin + üst kat + çatı", oda: 20, sigorta: "Çatı koridoru, çamaşır odası, bahçe verandası", saklanma: 10,
      not: "Ormanda büyük çiftlik evi, 2 dış kapı. Çay odası, av ödülü odası, çalışma odası.",
      lanet: ["Oturma odası", "Çatı yatak odası", "Ödül odası", "Çay odası", "Çamaşır odası", "Ana yatak odası", "Çalışma odası"] },
    { id: "maple", ad: "Maple Lodge Campsite", boyut: "orta", seviye: 13, kat: "Kamp alanı + iki katlı kulübe", oda: 28, sigorta: "Jeneratör (5 olası yer)", saklanma: 15,
      not: "Sigorta yerine jeneratör var. Çadırlar, tuvaletler, resepsiyon, iskele. 4 dış kapı.",
      lanet: ["Temizlik dolabı", "Piknik alanı", "Resepsiyon", "Dışarı", "Kulübe mutfağı", "Dışarı", "Personel deposu"] },
    { id: "prison", ad: "Prison", boyut: "orta", seviye: 11, kat: "Zemin + üst kat", oda: 29, sigorta: "Müdür odası, güvenlik şefi odası, dışarı, ziyaret güvenliği", saklanma: 4,
      not: "A ve B hücre blokları ana koridor boyunca. Saklanma yeri çok az (4). Kısıtlı sürümü 2 bölüm, küçük harita sayılır.",
      lanet: ["Giriş", "Giriş", "Giriş", "Giriş", "Giriş", "Giriş", "Giriş"] },
    { id: "pointhope", ad: "Point Hope", boyut: "orta", seviye: 15, kat: "10 katlı deniz feneri", oda: 13, sigorta: "1. kat oturma, 2. kat mutfak, 4. kat oyun odası, 6. kat koridor", saklanma: 11,
      not: "Her katta genelde tek oda, merdiven tüm katlardan geçer. Tepede fener odası ve balkon. Kısıtlı sürümü küçük harita sayılır.",
      lanet: ["Oyun odası", "?", "?", "Ana yatak odası", "Banyo", "Çocuk odası", "Bakım odası"] },
    { id: "brownstone", ad: "Brownstone High School", boyut: "buyuk", seviye: 8, kat: "Zemin + üst kat", oda: 58, sigorta: "Depo 1, depo 2, 1. kat ana koridor, dışarı", saklanma: 21,
      not: "Lobi, kantin, kütüphane, basketbol sahası, soyunma odaları. Kısıtlı sürümü 5 bölüm, orta harita sayılır.",
      lanet: ["Lobi", "Lobi", "Lobi", "Lobi", "1. kat ana koridor", "1. kat ana koridor", "Lobi"] },
    { id: "sunny", ad: "Sunny Meadows", boyut: "buyuk", seviye: 17, kat: "Bodrum + zemin", oda: 69, sigorta: "Giriş (2), kazan dairesi, avlu, çamaşır odası, bodrum koridoru", saklanma: 26,
      not: "Akıl hastanesi: kadın ve erkek koğuşları, avlu, şapel, bodrumda morg. 70 kapı. Kısıtlı sürümü 5 bölüm, orta harita sayılır.",
      lanet: ["Şapel", "Şapel", "Şapel", "Şapel", "Şapel", "Şapel", "Şapel"] },
  ];
  PH.haritaBoyut = {
    kucuk: { ad: "Küçük", av: [15, 20, 30], olum: 15, isik: 10, karanlik: [0.09, 0.12], raiju: 6 },
    orta:  { ad: "Orta",  av: [30, 40, 50], olum: 20, isik: 9,  karanlik: [0.05, 0.08], raiju: 8 },
    buyuk: { ad: "Büyük", av: [40, 50, 60], olum: 25, isik: 8,  karanlik: [0.03, 0.05], raiju: 10 },
  };
  PH.kisitli = [
    ["Prison Restricted", "kucuk", "2 bölüm"], ["Point Hope Restricted", "kucuk", "1 bölüm"],
    ["Brownstone High School Restricted", "orta", "5 bölüm"], ["Sunny Meadows Restricted", "orta", "5 bölüm, aynı bölüm üst üste gelmez"],
  ];

  // Zorluklar
  PH.zorlukSutun = ["Eğitim", "Amatör", "Orta", "Profesyonel", "Kâbus", "Delilik", "Apocalypse I", "Apocalypse II", "Apocalypse III"];
  PH.zorlukKanit = [3, 3, 3, 3, 2, 1, 2, 1, 0];
  PH.zorlukGrace = [5, 5, 4, 3, 2, 2, 2, 2, 0];
  PH.zorlukAvUzun = [0, 0, 1, 2, 2, 2, 2, 2, 2]; // 0 düşük, 1 orta, 2 yüksek
  PH.zorlukHazirlik = [300, 300, 120, 0, 0, 0, 0, 0, 0];
  PH.zorlukIlac = [40, 40, 35, 30, 25, 20, 20, 5, 0];
  PH.zorlukKat = [0, 1, 2, 3, 4, 6, 6, 10, 15];
  PH.zorlukTablo = [
    ["Açılış seviyesi", "0", "0", "10", "20", "30", "40", "50", "50", "50"],
    ["Ödül çarpanı", "x0", "x1", "x2", "x3", "x4", "x6", "x6", "x10", "x15"],
    ["Başlangıç aklı", "%100", "%100", "%100", "%100", "%100", "%75", "%75", "%50", "%0"],
    ["Akıl kaybı hızı", "%50", "%100", "%150", "%200", "%200", "%200", "%200", "%200", "%200"],
    ["İlaç verir", "%40", "%40", "%35", "%30", "%25", "%20", "%20", "%5", "%0"],
    ["Verilen kanıt", "3", "3", "3", "3", "2", "1", "2", "1", "0"],
    ["Hazırlık süresi", "5 dk", "5 dk", "2 dk", "Yok", "Yok", "Yok", "Yok", "Yok", "Yok"],
    ["Av süresi", "Kısa", "Kısa", "Orta", "Uzun", "Uzun", "Uzun", "Uzun", "Uzun", "Uzun"],
    ["Av başı hazırlık (grace)", "5 sn", "5 sn", "4 sn", "3 sn", "2 sn", "2 sn", "2 sn", "2 sn", "0 sn"],
    ["Ölüm avı uzatır", "Hayır", "Hayır", "Hayır", "Hayır", "Az", "Az", "Çok", "Çok", "Çok"],
    ["Hayalet hızı", "%100", "%100", "%100", "%100", "%100", "%100", "%150", "%150", "%150"],
    ["Oyuncu hızı", "%100", "%100", "%100", "%100", "%100", "%100", "%100", "%75", "%50"],
    ["Koşma", "Var", "Var", "Var", "Var", "Var", "Var", "Yok", "Yok", "Yok"],
    ["El feneri", "Var", "Var", "Var", "Var", "Var", "Var", "Var", "Var", "Yok"],
    ["Aktivite", "Yüksek", "Yüksek", "Orta", "Düşük", "Düşük", "Düşük", "Düşük", "Düşük", "Düşük"],
    ["Olay sıklığı", "Düşük", "Düşük", "Orta", "Orta", "Yüksek", "Yüksek", "Düşük", "Düşük", "Düşük"],
    ["Gezinme", "Düşük", "Orta", "Orta", "Yüksek", "Yüksek", "Yüksek", "Yüksek", "Yüksek", "Yüksek"],
    ["Favori oda değişir", "Hayır", "Hayır", "Hayır", "Az", "Orta", "Çok", "Çok", "Çok", "Çok"],
    ["Parmak izi süresi", "Sonsuz", "120 sn", "120 sn", "120 sn", "120 sn", "60 sn", "60 sn", "60 sn", "15 sn"],
    ["Açık başlayan kapı", "Yok", "Yok", "Az", "Orta", "Çok", "Çok", "Çok", "Çok", "Çok"],
    ["Saklanma yeri", "Çok fazla", "Çok fazla", "Fazla", "Orta", "Az", "Az", "Yok", "Yok", "Yok"],
    ["Sigorta başlangıçta", "Açık", "Açık", "Kapalı", "Kapalı", "Kapalı", "Kapalı", "Açık", "Bozuk", "Bozuk"],
    ["Sigorta haritada", "Var", "Var", "Var", "Var", "Yok", "Yok", "Yok", "Yok", "Yok"],
    ["Akıl monitörü", "Var", "Var", "Var", "Var", "Yok", "Yok", "Var", "Yok", "Yok"],
    ["Lanetli eşya", "0", "1", "1", "1", "1", "0", "1", "0", "0"],
  ];
  PH.ozelAyar = [
    ["Başlangıç aklı", "%0, 25, 50, 75, 100"], ["Akıl kaybı hızı", "%0, 50, 100, 150, 200 (0 = pasif kayıp yok)"],
    ["İlaç miktarı", "%0–100 arası 12 seçenek"], ["Koşma", "Kapalı, açık, sınırsız"], ["Oyuncu hızı", "%50–150"],
    ["Verilen kanıt", "0–3"], ["Hayalet hızı", "%50–150"], ["Av süresi", "Düşük, orta, yüksek"], ["Av başı hazırlık", "0–5 sn"],
    ["Ölüm avı uzatır", "Kapalı, az, orta, çok"], ["Parmak izi şansı", "%25, 50, 75, 100"], ["Parmak izi süresi", "15 sn – sonsuz"],
    ["Hazırlık süresi", "0, 30, 60, 120, 180, 240, 300 sn"], ["Hava", "Rastgele ya da 7 havadan biri (Kan Ayı yok)"],
    ["Sigorta", "Bozuk, kapalı, açık"], ["Lanetli eşya", "0–7, rastgele ya da seçili"], ["Dost hayalet", "Kimse ölmez, av yok, ödül yok"],
    ["Hayalet seçimi", "Rastgele ya da seçili (seçili = ödül yok)"],
  ];

  // Haftalık challenge (26 haftalık döngü; n ve n+26. haftalarda aynı; 53. hafta = Speedrun!)
  PH.challenge = [
    ["Lights out!", "6 Tanglewood", "El feneri yok, elektrik bozuk, mumlar var, Müzik Kutusu."],
    ["Speed Demons", "Maple Lodge", "Sen ve hayalet %50 hızlı, hayalet daha aktif, Maymun Pençesi."],
    ["Detectives only", "42 Edgefield", "Kanıt yok, Seviye 1 ekipman, Ouija."],
    ["Hide and Seek: Seeker", "Brownstone", "Dost hayalet, akıl kaybı yok, Seviye 3 ekipman."],
    ["Hide and Seek: Hide!", "Point Hope", "%0 başlangıç, ilaç yok, 60 sn hazırlık, bol saklanma, ölüm avı uzatır."],
    ["Frostbitten", "Camp Woodwind", "Kar; sen ve hayalet %25 yavaş, elektrik bozuk, ilaç %100."],
    ["Do as I Command", "Sunny Meadows", "7 lanetli eşyanın hepsi, Seviye 3 ekipman."],
    ["Tortoise and the Hare: Hare", "Bleasdale", "Sen %25 hızlı, hayalet yarı hızda, Seviye 1."],
    ["Tortoise and the Hare: Tortoise", "Grafton", "Sen %25 yavaş, hayalet %50 hızlı, Seviye 2."],
    ["Gotta Go Fast!", "Prison", "%0 başlangıç, ilaç yok, sen ve hayalet %25 hızlı, saklanma yok, elektrik bozuk."],
    ["Sanity Survival", "10 Ridgeview", "%75 başlangıç, ilaç yok, 2 kanıt, elektrik bozuk, Tarot ve Vudu."],
    ["Speedrun!", "6 Tanglewood", "Sen %50 hızlı, elektrik açık, 7 rastgele lanetli eşya, Seviye 3."],
    ["Survival of the Fittest", "42 Edgefield", "%0 başlangıç, ilaç yok, kanıt yok, Maymun Pençesi."],
    ["Primitive", "10 Ridgeview", "Termometre ve UV dışında elektronik yok, elektrik bozuk, 5 dk hazırlık, Ouija."],
    ["Vulnerable", "13 Willow", "Saklanma yok; haç, tütsü, ilaç yok; Vudu."],
    ["Missed delivery", "Brownstone", "Her zamanki ekipmanın bir kısmı eksik."],
    ["Audio only", "Bleasdale", "Kamera yerine ses ekipmanı, 5 dk hazırlık, elektrik açık, Müzik Kutusu."],
    ["Technophilia", "Bleasdale", "Sadece elektronik; haç, mum, defter, çakmak, tütsü, tuz yok; Tarot."],
    ["No Evidence", "Grafton", "Kanıt yok, Lanetli Ayna."],
    ["The Apocalypse Draws Near", "Sunny Meadows Restricted", "Apocalypse III kuralları (oyuncu normal hızda), hayalet %50 hızlı, sağanak yağmur."],
    ["Slow and Steady", "Camp Woodwind", "Hayalet yarı hızda, sağanak, %0 başlangıç, ilaç yok, saklanma yok."],
    ["Paranormal Paparazzi", "Point Hope", "2 dk hazırlık, ilaç ve termometre yok, Maymun Pençesi."],
    ["Hide and seek: Extreme", "Camp Woodwind", "%0 başlangıç, ilaç yok, el feneri yok, hayalet %50 hızlı, 60 sn hazırlık, Maymun Pençesi."],
    ["Glow in the Dark", "42 Edgefield", "Elektrik bozuk, bazı ekipmanlar eksik."],
    ["Deja Vu", "6 Tanglewood", "Koşma yok, hayalet %25 yavaş, hafif yağmur, saklanma yok, Ouija."],
    ["Tag! You're it!", "Brownstone", "%0 başlangıç, ilaç yok, sen %50 hızlı, hayalet avın 1. saniyesinde öldürebilir."],
  ];

  // Opsiyonel görevler: [ödül $, görev, gereken ekipman]  (kaynak: Phasmophobia wiki "Objectives")
  PH.gorevler = [
    [25, "Herhangi bir değer (EMF 2+) gösteren EMF okuyucunun fotoğrafını çek.", "EMF + Fotoğraf makinesi"],
    [25, "Hayaletin fotoğrafını çek (olayda, avda ya da D.O.T.S. silueti).", "Fotoğraf makinesi"],
    [25, "Hayaletin videosunu çek (olayda, avda ya da D.O.T.S. silueti).", "Video kamera"],
    [25, "Fotoğraf makinesiyle 3 benzersiz fotoğraf çek.", "Fotoğraf makinesi"],
    [25, "Video kamerayla 3 benzersiz video çek.", "Video kamera"],
    [25, "Ses kaydediciyle 2 benzersiz paranormal ses kaydet.", "Ses kaydedici"],
    [25, "Hayalet koyduğun bir hareket sensörünü tetiklesin.", "Hareket sensörü"],
    [25, "Haç bir avı engellesin.", "Haç"],
    [25, "Takımdan biri bir hayalet olayına tanık olsun.", "Yok"],
    [25, "Takım avdan kaçsın: biri hayaletin görüşüne girsin, kimse ölmesin.", "Yok"],
    [25, "Takımın ortalama aklı %25 ya da altına insin.", "Yok"],
    [25, "Parabolik mikrofonla paranormal ses duy.", "Parabolik mikrofon"],
    [30, "Hayaletin yakınında tütsü yak.", "Tütsü + çakmak"],
    [30, "Hayalet birini kovalarken onu tütsüyle kör et.", "Tütsü + çakmak"],
    [30, "Hayalet yanan bir mumu (Firelight) söndürsün.", "Firelight + çakmak"],
  ];
  // Kayıt ödülleri: [ne, ilk ($), tekrar ($ ya da null)]  (kaynak: Phasmophobia wiki "Media" + tybayn phasmo-cheat-sheet)
  PH.medya = {
    foto: [
      ["Hayalet · Gölge hayalet · Yarı saydam hayalet", 15, 3], ["Sis hâli (mist)", 15, null],
      ["D.O.T.S. hayaleti · Yanmış haç · Hayalet yazısı · Obake parmak izi", 10, 2], ["EMF 5 · Dondurucu soğuk", 10, null],
      ["Ceset · Kirli su · Parmak izi · Ayak izi · Havada süzülen eşya", 5, 1], ["Kemik · EMF okuması (2–4) · Her lanetli eşya", 5, null],
    ],
    video: [
      ["Avdaki hayalet · Obake şekil değiştirmesi", 20, 5], ["Hayalet · Gölge hayalet · Yarı saydam hayalet", 15, 3], ["Sis hâli (mist)", 15, null],
      ["D.O.T.S. hayaleti · Yanmış haç · Bozulan tuz · Hayalet yazısı · Işık titremesi · Patlayan ışık", 10, 2], ["Hayalet küreleri", 10, null],
      ["Kapı hareketi · Etkileşim · Fırlatılan eşya · Işık açma/kapama · Sigorta · Hareket sensörü · Söndürülen ateş · Ateşle etkileşim · Bozuk müzik (radyo) · Sallanan sandalye · Ceset · Duvar/şapel haçı", 5, 1], ["Ouija tahtası", 5, null],
    ],
    ses: [
      ["Avdaki hayalet", 20, 5], ["Hayalet olayı · Sis hâli", 15, 3],
      ["Banshee çığlığı · Deogen nefesi · Spirit Box cevabı · Yanmış haç · EMF 5 · Hayalet yazısı", 10, 2],
      ["İnleme · Gülme · Konuşma · Fısıltı · Ele geçirilmiş oyuncak · Bozuk müzik · Söndürülen ateş · Müzik Kutusu · Ouija", 5, 1],
    ],
  };

  // Hayalet olayları
  PH.olaylar = [
    ["Sana yürür", "Görünür ve sana doğru yürür; oda ışıkları söner. 5–10 sn."],
    ["Şarkı söyler", "Olduğu yerde durup şarkı söyler. 16 sn'ye kadar."],
    ["Işıklar", "Işıklar söner, kırmızıya döner ya da patlar. 2–5 sn."],
    ["Sis", "Hayalet görünmez; gri bir sis sana doğru süzülür. 5–10 sn."],
    ["Odasında görünür", "Sen odasındayken bir anlığına görünür. 3 sn'ye kadar."],
  ];

  // Seviye rütbeleri
  PH.rutbe = [[0, "Stajyer"], [1, "Acemi"], [2, "Araştırmacı"], [3, "Özel Araştırmacı"], [4, "Dedektif"], [5, "Teknisyen"], [6, "Uzman"], [7, "Analist"], [8, "Ajan"], [9, "Operatör"], [10, "Komiser"]];
})(typeof window !== "undefined" ? window : globalThis);

;(function(g){var PH=g.PH;var T={"kanitDetay":{"emf":{"nasil":"Wenn der Geist etwas berührt, wirft oder erscheint, hinterlässt er dort einen EMF-Ausschlag. Bei einem Geist mit Beweis EMF 5 ist 1/3 dieser Ausschläge eine 5.","ipucu":["EMF 2–4 gibt es bei jedem Geist; nur die 5 zählt als Beweis.","Halte das Messgerät in die Nähe von Gegenständen, Türen und Lichtschaltern.","Reichweite: Stufe 1 1,7 m · Stufe 2 2 m · Stufe 3 3,5 m (verfolgt 3 Punkte)."],"tuzak":"EMF entsteht auch, wenn ein Gespenst sich teleportiert, ein Phantom läuft oder der Sicherungskasten benutzt wird; aber wenn es keine 5 ist, ist es kein Beweis."},"dots":{"nasil":"Beim Umherwandern gibt es bei jeder dritten Runde einen 6-sekündigen D.O.T.S.-Auftritt. Er läuft wie eine Silhouette durch die grünen Punkte.","ipucu":["Stell den Projektor in den Lieblingsraum oder an einen Durchgang.","Manchmal nur auf der Kamera sichtbar: Richte auch eine Videokamera darauf.","Der Goryo zeigt ihn nur bei leerem Raum und auf der Kamera."],"tuzak":"Es geht schnell vorbei; lass es nicht aus den Augen. Für den Goryo-Test verlass den Raum."},"uv":{"nasil":"Berührt der Geist eine Tür, einen Lichtschalter oder ein Fenster, hinterlässt er Finger-/Handabdrücke; tritt er in Salz, Fußspuren. Sichtbar mit UV-Licht.","ipucu":["Auf Standard-Schwierigkeiten hinterlässt der Geist überall Abdrücke, wo er etwas berührt.","Abdrücke verschwinden nach 2 Min. (1 Min. auf Wahnsinn und Apocalypse).","Salz streuen ist ein einfacher Weg, Fußspuren zu erwischen."],"tuzak":"Obake-Abdrücke sind seltener und verschwinden schneller; ein Abdruck mit sechs Fingern ist das Erkennungszeichen des Obake."},"orb":{"nasil":"Kleine schwebende Lichtpunkte an einer zufälligen Stelle im Lieblingsraum. Nur auf der Kamera sichtbar (Videokamera, Truck-Monitor, Kopfkamera).","ipucu":["Richte die Kamera auf einen weiten Winkel des Raums und schalte die Nachtsicht ein.","Ändert sich der Lieblingsraum, wandern auch die Kugeln mit."],"tuzak":"Die Mimik hinterlässt immer Geisterkugeln: Schließ die Mimik nicht aus, nur weil du Kugeln gesehen hast!"},"yazi":{"nasil":"Leg das Buch in die Nähe des Geistes. Bemerkt er es, schreibt oder zeichnet er etwas hinein.","ipucu":["Schreibchance: Stufe 1 51 % · Stufe 2 67 % · Stufe 3 76 %.","Wartet nach einem Fehlversuch 45–89 s.","Schreibt nie während einer Jagd. Der Shade schreibt nur bei leerem Raum."],"tuzak":"Der Geist kann das Buch werfen; Werfen zählt nicht als Schreiben."},"sb":{"nasil":"Schalte die Spirit Box im Geisterraum bei ausgeschaltetem Licht ein und stell eine Frage. Die Antwort kommt als Stimme und als Zeichen auf dem Display.","ipucu":["Sei im selben Raum und nah am Geist (Stufe 1 3 m, 2 4 m, 3 5 m).","Licht ausschalten (bei Stromausfall kein Problem).","Die Hälfte der Geister antwortet nur einem Spieler, der allein ist; das steht auf der Tafel im Truck.","Antwortchance pro Frage: 60 % / 70 % / 80 %."],"tuzak":"Der Deogen kann innerhalb von 1 m mit schwerem Atmen antworten. Der Moroi kann den Spieler verfluchen, dem er antwortet."},"buz":{"nasil":"Der Geisterraum kühlt erst schnell, dann um ~2 °C pro Minute ab. Nur Geister mit diesem Beweis gehen unter 0 °C (tiefstens -10 °C).","ipucu":["Unter 0 °C ist ein Beweis; andere Geister stoppen bei 1 °C.","Das Thermometer kann bis zu 3 °C zu viel anzeigen (2 °C auf Stufe 3).","Unter 5 °C wird der Atem des Spielers sichtbar."],"tuzak":"Ein kalter Raum allein ist kein Beweis; auch der eisige Atem des Hantu bei Jagden nicht."}},"spiritSorular":[["Where are you?","Wo bist du?"],["Are you here?","Bist du hier?"],["Give us a sign","Gib uns ein Zeichen"],["How old are you?","Wie alt bist du?"],["Are you male or female?","Bist du ein Mann oder eine Frau?"],["What do you want?","Was willst du?"],["Are you close?","Bist du in der Nähe?"],["Can you speak?","Kannst du sprechen?"],["Is anyone here?","Ist hier jemand?"]],"ekipman":[{"id":"emf","ad":"EMF-Messgerät","fiyat":45,"max":2,"kanit":"emf","baslangic":true,"tur":"elektronik","aciklama":"Misst das elektromagnetische Feld. Stufe 5 ist ein Beweis.","sv":[[0,0,"Empfindlichkeit 1/3, Reichweite 1,7 m"],[18,3000,"Empfindlichkeit 2/3, 2 m, Tonsignal, 5 LEDs"],[46,4500,"Empfindlichkeit 3/3, 3,5 m, Display, Richtungs- und Entfernungsanzeige, verfolgt 3 Punkte"]]},{"id":"dots","ad":"D.O.T.S.-Projektor","fiyat":65,"max":2,"kanit":"dots","baslangic":true,"tur":"elektronik","aciklama":"Projiziert ein Raster aus grünen Punkten; die Silhouette des Geistes wird sichtbar, wenn er hindurchgeht.","sv":[[0,0,"Schmaler 5-m-Spot, wird auf den Boden gestellt"],[27,3000,"2,5-m-Flächenlicht"],[49,3000,"Breiter 7-m-Spot, schwenkt über den Bereich"]]},{"id":"uv","ad":"UV-Lampe","fiyat":35,"max":2,"kanit":"uv","baslangic":true,"tur":"isik","aciklama":"Macht Finger- und Fußabdrücke sichtbar.","sv":[[0,0,"Schmaler Strahl, 5 s Aufladen"],[18,3000,"Knicklicht (Glowstick): 60 s, Flächenlicht"],[46,2000,"Breiter Strahl, 1,5 s Aufladen"]]},{"id":"kamera","ad":"Videokamera","fiyat":50,"max":4,"kanit":"orb","baslangic":true,"tur":"elektronik","aciklama":"Geisterkugeln sind nur auf der Kamera sichtbar. Lässt sich auf ein Stativ setzen und im Truck ansehen.","sv":[[0,0,"Bild 1/3, Nachtsicht"],[27,3000,"Bild 2/3, Videobonus +1 $"],[49,3000,"Bild 3/3, Videobonus +2 $"]]},{"id":"defter","ad":"Geisterschrift-Buch","fiyat":40,"max":2,"kanit":"yazi","baslangic":true,"tur":"diger","aciklama":"Auf den Boden legen; der Geist kann hineinschreiben.","sv":[[0,0,"Schreibchance 1/3, 3 m"],[23,3000,"2/3, 4 m"],[55,3000,"3/3, 5 m"]]},{"id":"sb","ad":"Spirit Box","fiyat":50,"max":2,"kanit":"sb","baslangic":true,"tur":"elektronik","aciklama":"Scannt Radiofrequenzen, damit du die Antworten des Geistes hörst.","sv":[[0,0,"Ton und Antworten 1/3, 3 m"],[23,3000,"2/3, 4 m, Display"],[46,3000,"3/3, 5 m, Display mit zwei Frequenzen"]]},{"id":"termo","ad":"Thermometer","fiyat":30,"max":2,"kanit":"buz","baslangic":true,"tur":"diger","aciklama":"Misst die Raumtemperatur. Unter 0 °C ist ein Beweis.","sv":[[0,0,"Genauigkeit und Messtempo 1/3"],[27,3000,"2/3"],[65,3000,"3/3"]]},{"id":"fener","ad":"Taschenlampe","fiyat":30,"max":4,"baslangic":true,"tur":"isik","aciklama":"Zum Sehen im Dunkeln. Flackert, wenn der Geist in der Nähe ist.","sv":[[0,0,"Helligkeit 1/3, schmal"],[18,3000,"2/3, schmal"],[34,3000,"3/3, breit"]]},{"id":"foto","ad":"Fotokamera","fiyat":40,"max":3,"tur":"elektronik","aciklama":"Bringt Geld für Fotos von Beweisen, dem Geist und Gegenständen.","sv":[[2,0,"3 s zwischen Fotos"],[23,3000,"2 s, Display, Fotobonus +1 $"],[55,5000,"1 s, Fotobonus +2 $"]]},{"id":"hac","ad":"Kruzifix","fiyat":30,"max":2,"tur":"koruma","aciklama":"Verhindert eine Jagd, die in seiner Reichweite beginnt, und brennt dabei.","sv":[[7,0,"3 m, 1 Nutzung"],[34,4000,"4 m, 2 Nutzungen"],[80,20000,"5 m, 2 Nutzungen, verhindert auch eine verfluchte Jagd"]]},{"id":"tuz","ad":"Salz","fiyat":15,"max":3,"tur":"koruma","aciklama":"Wird auf den Boden gestreut; tritt der Geist hinein, hinterlässt er Fußspuren.","sv":[[8,0,"2 Nutzungen"],[39,2500,"3 Nutzungen"],[65,5000,"3 Nutzungen, verlangsamt den Geist bei einer Jagd 2 s lang"]]},{"id":"parabolik","ad":"Parabolmikrofon","fiyat":50,"max":2,"tur":"elektronik","aciklama":"Hört entfernte paranormale Geräusche (Banshee-Schrei, Myling).","sv":[[5,0,"20 m, breit"],[32,3000,"30 m, Display"],[70,5000,"30 m, Richtungs- und Entfernungsanzeige"]]},{"id":"hareket","ad":"Bewegungssensor","fiyat":100,"max":4,"tur":"elektronik","aciklama":"Warnt mit Licht und Ton, wenn der Geist vorbeigeht; erscheint auf der Karte im Truck.","sv":[[3,0,"Linienform, Lichtsignal"],[42,2500,"Linien- und schmale Form, Licht und Ton"],[70,8000,"Volle Fläche 1,5 m, schwenkend"]]},{"id":"sessensor","ad":"Geräuschsensor","fiyat":80,"max":4,"tur":"elektronik","aciklama":"Überträgt die Geräusche in seinem Bereich in den Truck; hilft, den Lieblingsraum zu finden.","sv":[[10,0,"5 und 10 m"],[32,3000,"5 / 10 / 15 m, Größe im Truck einstellbar"],[52,1500,"Volle, breite und seitliche Form"]]},{"id":"kayit","ad":"Tonaufnahmegerät","fiyat":30,"max":2,"tur":"elektronik","aciklama":"Nimmt paranormale Geräusche auf und bringt eine Belohnung.","sv":[[4,0,"3 m"],[39,3000,"5 m, Display, Tonbonus +1 $"],[60,5000,"5 m, Richtung und Entfernung, Tonbonus +2 $"]]},{"id":"ates","ad":"Kerze (Firelight)","fiyat":15,"max":4,"tur":"isik","aciklama":"Brennend verringert sie den Verstandsverlust. Der Onryo bläst sie aus.","sv":[[12,0,"2 m, 5 Min., senkt den Verstandsverlust um 33 %"],[37,3000,"10 Min., 50 %, funktioniert ohne Festhalten"],[75,10000,"Dauerhaft, 66 %, wasserfest, der ganze Auftrag"]]},{"id":"cakmak","ad":"Feuerzeug (Igniter)","fiyat":10,"max":4,"tur":"diger","aciklama":"Zündet Kerzen, Lagerfeuer und Räucherwerk an.","sv":[[12,0,"Streichhölzer: 10 Nutzungen, 10 s"],[37,500,"Gasfeuerzeug, 5 Min."],[52,750,"Dauerhaft, 10 Min., wasserfest"]]},{"id":"tutsu","ad":"Räucherwerk (Incense)","fiyat":15,"max":4,"tur":"koruma","aciklama":"Außerhalb einer Jagd verzögert es die nächste (normal 90 s); während einer Jagd blendet es den Geist.","sv":[[14,0,"3 m, blendet 5 s"],[37,3500,"4 m, blendet + verlangsamt 5 s"],[80,15000,"5 m, dauerhaft, blendet + stoppt 5 s"]]},{"id":"ilac","ad":"Medikamente","fiyat":20,"max":4,"tur":"koruma","aciklama":"Stellt Verstand wieder her (Menge hängt vom Schwierigkeitsgrad ab).","sv":[[14,0,"Füllt in 20 s auf"],[39,2000,"Füllt in 10 s auf"],[75,5000,"10 s, 10 s Sprinttempo"]]},{"id":"kafa","ad":"Kopfausrüstung","fiyat":60,"max":4,"tur":"elektronik","aciklama":"Wird auf dem Kopf getragen. Je nach Stufe eine Kamera, eine Lampe oder Nachtsicht.","sv":[[13,0,"Kopfkamera, Live-Bild in den Truck"],[42,10000,"Stirnlampe"],[80,10000,"Nachtsichtbrille"]]},{"id":"tripod","ad":"Stativ","fiyat":null,"max":4,"tur":"diger","aciklama":"Hält die Videokamera ruhig; Stufe 2 und 3 lassen sich am Kameramonitor im Truck drehen.","sv":[[null,0,"Feste Position"],[null,5000,"Vom Truck aus drehbar"],[null,3000,"Vom Truck aus drehbar, breiter"]]}],"lanetli":[{"id":"ouija","ad":"Ouija-Brett","ikon":"ouija","ozet":"Du stellst dem Geist Fragen und bekommst Antworten; jede Frage kostet Verstand.","nasil":"Frag innerhalb von 5 m, auf derselben Etage, mit eingeschaltetem Mikrofon. Sag \"Goodbye\", um zu beenden.","bedel":"5 % / 20 % / 50 % je nach Frage. Reicht dein Verstand nicht, zerbricht das Brett und eine Jagd mit 1 s Schonfrist beginnt.","tablo":[["5 %","Wie alt bist du? · Wie lange ist dein Tod her? · Wie bist du gestorben? · Warum bist du hier? · Was willst du? · Wie steht es um meinen Verstand?"],["20 %","Wie viele Personen sind im Raum? · Sind wir allein? · Wo ist deine Leiche? · Wo bist du gestorben? · Bist du hier? · Bist du in der Nähe?"],["50 %","Wo bist du? · Was ist dein Lieblingsraum? · Wo ist dein Raum?"],["Kostenlos","Verstecken (hide and seek) · Goodbye"]],"ipucu":["Die Frage \"Wo bist du?\" verrät den Lieblingsraum, kostet aber 50 %.","Das Alter eines Thaye steigt, während er altert: frag zweimal nach seinem Alter.","Sag zum Schluss immer \"Goodbye\"."]},{"id":"muzik","ad":"Spieluhr","ikon":"muzik","ozet":"Beim Abspielen kommt der Geist zum Klang; der Verstand aller in der Nähe sinkt.","nasil":"Halte sie und spiel sie ab. Ist der Geist innerhalb von 5 m, folgt er dem Klang.","bedel":"Alle innerhalb von 3 m verlieren 2,6 % Verstand pro Sekunde.","tablo":[["Sie zerbricht","Kommt der Geist auf 1 m heran, läuft eine Jagd oder sinkt der Verstand des Haltenden auf 0 % → Jagd mit 1 s Schonfrist."]],"ipucu":["Ein schneller Weg, den Lieblingsraum zu finden.","Beim Yokai ist die Reichweite halbiert."]},{"id":"tarot","ad":"Tarotkarten","ikon":"tarot","ozet":"Ein Deck aus 10 Karten; jede Karte hat einen anderen Effekt.","nasil":"Nimm das Deck und zieh eine Karte nach der anderen.","bedel":"Hängt von der Karte ab. Der Gehängte tötet dich sofort.","tablo":[["Die Sonne","Der Verstand steigt auf 100 %."],["Der Mond","Der Verstand fällt auf 0 %."],["Das Rad des Schicksals","+25 % oder -25 % Verstand."],["Der Gehängte","Tötet, wer sie zieht."],["Der Tod","Startet eine verfluchte Jagd."],["Die Hohepriesterin","Belebt einen toten Mitspieler wieder (oder wird für den nächsten Tod aufbewahrt)."],["Der Turm","Der Geist führt eine Interaktion aus (vom Wiki nicht bestätigt)."],["Der Teufel","Löst ein Geisterereignis aus (vom Wiki nicht bestätigt)."],["Der Eremit","Hält den Geist eine Weile in seinem Raum (vom Wiki nicht bestätigt)."],["Der Narr","Bewirkt nichts und tarnt sich als andere Karte (vom Wiki nicht bestätigt)."]],"ipucu":["Bei niedrigem Verstand ist die Hoffnung auf Die Sonne verlockend, aber Der Gehängte ist immer ein Risiko.","Die Wahrscheinlichkeiten der Karten sind im Wiki nicht bestätigt."]},{"id":"cember","ad":"Beschwörungskreis","ikon":"cember","ozet":"Wenn die Kerzen brennen, wird der Geist in die Kreismitte beschworen, danach beginnt eine Jagd.","nasil":"Zünde die 5 Kerzen des Kreises nacheinander mit dem Feuerzeug an.","bedel":"Jede Kerze kostet alle innerhalb von 3 m 16 % Verstand.","tablo":[["Letzte Kerze","Der Geist erscheint im Kreis (Fotogelegenheit), danach beginnt eine verfluchte Jagd."]],"ipucu":["Such dir vorher ein Versteck aus.","Gut, um den Geist zu sehen, und für das Ziel \"Geisterfoto\"."]},{"id":"ayna","ad":"Spukspiegel","ikon":"ayna","ozet":"Ein Blick hinein zeigt den Lieblingsraum.","nasil":"Nimm ihn und schau hinein; der Spiegel zeigt den Raum des Geistes.","bedel":"7,5 % pro Sekunde beim Hineinschauen, mindestens 20 %. Fällt der Verstand auf 0 %, zerbricht der Spiegel und eine verfluchte Jagd beginnt.","tablo":[],"ipucu":["Der schnellste Weg, den Lieblingsraum zu finden.","Kurz hineinschauen und sofort wegstecken."]},{"id":"vudu","ad":"Voodoo-Puppe","ikon":"vudu","ozet":"Jede Nadel zwingt den Geist zu einer Interaktion.","nasil":"Benutze die Puppe; eine zufällige Nadel wird hineingestochen.","bedel":"5 % pro Nadel; die Herznadel kostet 10 % und startet eine verfluchte Jagd.","tablo":[],"ipucu":["Eignet sich, um schnell nach EMF 5 oder Fingerabdrücken zu suchen.","Bei den Zwillingen lösen manche Nadeln keine Interaktion aus."]},{"id":"pence","ad":"Affenpfote","ikon":"pence","ozet":"Du äußerst Wünsche; jeder Wunsch hat einen Preis.","nasil":"Sprich den Wunsch mit eingeschaltetem Mikrofon laut aus.","bedel":"Hängt vom Wunsch ab.","tablo":[["I wish for sanity","Der Verstand wird auf 50 % gesetzt; für den Rest des Auftrags ist der Verstandsverlust im Dunkeln ×1,5."],["I wish to trap the ghost","Der Geist wandert eine Weile nicht umher, danach beginnt eine Jagd."],["I wish for life","Belebt einen toten Mitspieler wieder; mit 50 % Wahrscheinlichkeit stirbst du."],["I wish to be safe","Bei Jagden hört der Geist Stimmen und Elektronik von überall."],["I wish for knowledge","Streicht in deinem Tagebuch einen Beweis, den der Geist NICHT hat (nur für dich)."],["Wetterwünsche","Regen, Nebel, Schnee, Sonnenaufgang, klar: Das Wetter ändert sich, 25 % Verstand."]],"ipucu":["Der Wissenswunsch ist die sicherste Wahl, um Beweise einzugrenzen.","Tote können die Pfote nicht benutzen."]}],"lanetliKural":["Jeder verfluchte Gegenstand beendet beim Benutzen die Vorbereitungszeit.","Verfluchte Jagden ignorieren Verstand, Räucherwerk, Vorbereitungszeit und Jagd-Abklingzeit.","Die Voodoo-Puppe (erste Nadel), das Zerbrechen der Spieluhr, Tarot und Spiegel verlängern einmal pro Auftrag alle Jagden um +20 s.","Auf Amateur, Fortgeschritten, Profi, Albtraum und Apocalypse I erscheint 1 verfluchter Gegenstand pro Auftrag. Auf Training, Wahnsinn und Apocalypse II/III keiner.","Ein unbenutztes Kruzifix der Stufe 3 verhindert eine verfluchte Jagd (verbraucht beide Ladungen)."],"haritalar":[{"id":"tanglewood","ad":"6 Tanglewood Drive","boyut":"kucuk","seviye":1,"kat":"Keller + Erdgeschoss","oda":12,"sigorta":"Garage, Keller","saklanma":6,"not":"Einstöckiges Haus mit einem Kellerraum. Der Spind in der Garage und der Eingangsschrank neben Nancys Zimmer lassen sich nicht mit Gegenständen blockieren.","lanet":["Keller","Wohnzimmer","Start","Schlafzimmer","Keller","Nancys Zimmer","Garage"]},{"id":"ridgeview","ad":"10 Ridgeview Court","boyut":"kucuk","seviye":2,"kat":"Keller + Erdgeschoss + Obergeschoss","oda":16,"sigorta":"Keller (2), Garage","saklanma":10,"not":"Die zwei Spinde in der Garage und die drei im oberen Flur sind sicher und lassen sich nicht mit Gegenständen blockieren.","lanet":["Waschküche","Start","Erdgeschoss","Mädchenzimmer","Keller","Flur","Jungenzimmer"]},{"id":"edgefield","ad":"42 Edgefield Road","boyut":"kucuk","seviye":2,"kat":"Keller + Erdgeschoss + Obergeschoss","oda":16,"sigorta":"Garage, Keller","saklanma":8,"not":"Oben gehen 6 Schlafzimmer von einem einzigen Flur ab. Mit dem Update vom 8. Dezember 2026 wird sie überarbeitet: Der Grundriss bleibt, Aussehen und Interaktionen ändern sich.","lanet":["Waschküche","Flur","Flur","Wohnzimmer","Keller","Großes blaues Schlafzimmer","Oranges Schlafzimmer"]},{"id":"grafton","ad":"Grafton Farmhouse","boyut":"kucuk","seviye":4,"kat":"Erdgeschoss + Obergeschoss + Dachboden","oda":14,"sigorta":"Waschküche, oberer Flur","saklanma":9,"not":"Bibliothek und Arbeitszimmer liegen im Erdgeschoss, der Dachboden ist ein einzelner Raum. Alle Verstecke lassen sich mit Gegenständen blockieren.","lanet":["Dachboden","Bibliothek","Elternschlafzimmer","Zweibettzimmer","Kinderzimmer","Arbeitszimmer","Esszimmer"]},{"id":"nells","ad":"Nell's Diner","boyut":"kucuk","seviye":5,"kat":"Eine Etage","oda":13,"sigorta":"Personalflur, Putzkammer, draußen","saklanma":6,"not":"Ein Gäste- und ein Personalbereich. 3 Außentüren. Die zwei Verstecke hinter der Theke sind sicher.","lanet":["Putzkammer","Theke","Pausenraum","Büro des Managers","Herrentoilette","Gastraum","Küche"]},{"id":"willow","ad":"13 Willow Street","boyut":"kucuk","seviye":6,"kat":"Keller + Erdgeschoss","oda":10,"sigorta":"Waschküche im Keller, Fitnessraum","saklanma":8,"not":"Der Keller ist in Bar, Wohnzimmer und Waschküche aufgeteilt.","lanet":["Kellerwohnzimmer","Kellerbar","Fitnessraum","Wohnzimmer","Küche","Elternschlafzimmer","Studio"]},{"id":"woodwind","ad":"Camp Woodwind","boyut":"kucuk","seviye":13,"kat":"Offenes Gelände","oda":11,"sigorta":"Speisezelt","saklanma":7,"not":"Zelte um ein Lagerfeuer. Der Großteil der Karte liegt im Freien, die Verstecke sind draußen.","lanet":["Spielzelt","Draußen","Draußen","Gelbes Zelt","Speisezelt","Kinderbereich","Draußen"]},{"id":"bleasdale","ad":"Bleasdale Farmhouse","boyut":"orta","seviye":4,"kat":"Erdgeschoss + Obergeschoss + Dachboden","oda":20,"sigorta":"Dachbodenflur, Waschküche, Gartenveranda","saklanma":10,"not":"Großes Bauernhaus im Wald mit 2 Außentüren. Teezimmer, Trophäenzimmer, Arbeitszimmer.","lanet":["Wohnzimmer","Dachbodenzimmer","Trophäenzimmer","Teezimmer","Waschküche","Elternschlafzimmer","Arbeitszimmer"]},{"id":"maple","ad":"Maple Lodge Campsite","boyut":"orta","seviye":13,"kat":"Campingplatz + zweistöckige Hütte","oda":28,"sigorta":"Generator (5 mögliche Orte)","saklanma":15,"not":"Statt eines Sicherungskastens gibt es einen Generator. Zelte, Toiletten, Rezeption, ein Steg. 4 Außentüren.","lanet":["Putzkammer","Picknickplatz","Rezeption","Draußen","Hüttenküche","Draußen","Personallager"]},{"id":"prison","ad":"Prison","boyut":"orta","seviye":11,"kat":"Erdgeschoss + Obergeschoss","oda":29,"sigorta":"Büro des Direktors, Büro des Sicherheitschefs, draußen, Besuchersicherheit","saklanma":4,"not":"Die Zellenblöcke A und B liegen am Hauptflur. Sehr wenige Verstecke (4). Die eingeschränkte Version hat 2 Bereiche und gilt als kleine Karte.","lanet":["Start","Start","Start","Start","Start","Start","Start"]},{"id":"pointhope","ad":"Point Hope","boyut":"orta","seviye":15,"kat":"Leuchtturm mit 10 Etagen","oda":13,"sigorta":"1. Etage Wohnbereich, 2. Etage Küche, 4. Etage Spielzimmer, 6. Etage Flur","saklanma":11,"not":"Meist ein Raum pro Etage, die Treppe führt durch alle Etagen. Oben Laternenraum und Balkon. Die eingeschränkte Version gilt als kleine Karte.","lanet":["Spielzimmer","?","?","Elternschlafzimmer","Badezimmer","Kinderzimmer","Wartungsraum"]},{"id":"brownstone","ad":"Brownstone High School","boyut":"buyuk","seviye":8,"kat":"Erdgeschoss + Obergeschoss","oda":58,"sigorta":"Lager 1, Lager 2, Hauptflur im 1. Stock, draußen","saklanma":21,"not":"Eingangshalle, Cafeteria, Bibliothek, Basketballplatz, Umkleiden. Die eingeschränkte Version hat 5 Bereiche und gilt als mittlere Karte.","lanet":["Eingangshalle","Eingangshalle","Eingangshalle","Eingangshalle","Hauptflur im 1. Stock","Hauptflur im 1. Stock","Eingangshalle"]},{"id":"sunny","ad":"Sunny Meadows","boyut":"buyuk","seviye":17,"kat":"Keller + Erdgeschoss","oda":69,"sigorta":"Eingang (2), Heizungsraum, Innenhof, Waschküche, Kellerflur","saklanma":26,"not":"Eine Nervenheilanstalt: Frauen- und Männertrakt, Innenhof, Kapelle, Leichenhalle im Keller. 70 Türen. Die eingeschränkte Version hat 5 Bereiche und gilt als mittlere Karte.","lanet":["Kapelle","Kapelle","Kapelle","Kapelle","Kapelle","Kapelle","Kapelle"]}],"haritaBoyut":{"kucuk":{"ad":"Klein","av":[15,20,30],"olum":15,"isik":10,"karanlik":[0.09,0.12],"raiju":6},"orta":{"ad":"Fortgeschritten","av":[30,40,50],"olum":20,"isik":9,"karanlik":[0.05,0.08],"raiju":8},"buyuk":{"ad":"Groß","av":[40,50,60],"olum":25,"isik":8,"karanlik":[0.03,0.05],"raiju":10}},"kisitli":[["Prison Restricted","kucuk","2 Folgen"],["Point Hope Restricted","kucuk","1 Folgen"],["Brownstone High School Restricted","orta","5 Folgen"],["Sunny Meadows Restricted","orta","5 Bereiche, derselbe kommt nie zweimal hintereinander"]],"zorlukSutun":["Training","Amateur","Fortgeschritten","Profi","Albtraum","Wahnsinn","Apocalypse I","Apocalypse II","Apocalypse III"],"zorlukKanit":[3,3,3,3,2,1,2,1,0],"zorlukGrace":[5,5,4,3,2,2,2,2,0],"zorlukAvUzun":[0,0,1,2,2,2,2,2,2],"zorlukHazirlik":[300,300,120,0,0,0,0,0,0],"zorlukIlac":[40,40,35,30,25,20,20,5,0],"zorlukKat":[0,1,2,3,4,6,6,10,15],"zorlukTablo":[["Freischaltlevel","0","0","10","20","30","40","50","50","50"],["Belohnungsmultiplikator","x0","x1","x2","x3","x4","x6","x6","x10","x15"],["Start-Verstand","100 %","100 %","100 %","100 %","100 %","75 %","75 %","50 %","0 %"],["Tempo des Verstandsverlusts","50 %","100 %","150 %","200 %","200 %","200 %","200 %","200 %","200 %"],["Verstand durch Medikamente","40 %","40 %","35 %","30 %","25 %","20 %","20 %","5 %","0 %"],["Angezeigte Beweise","3","3","3","3","2","1","2","1","0"],["Vorbereitungszeit","5 Min.","5 Min.","2 Min.","Keine","Keine","Keine","Keine","Keine","Keine"],["Jagddauer","Kurz","Kurz","Fortgeschritten","Lang","Lang","Lang","Lang","Lang","Lang"],["Schonfrist zu Jagdbeginn","5 s","5 s","4 s","3 s","2 s","2 s","2 s","2 s","0 s"],["Tod verlängert die Jagd","Nein","Nein","Nein","Nein","Niedrig","Niedrig","Hoch","Hoch","Hoch"],["Geistertempo","100 %","100 %","100 %","100 %","100 %","100 %","150 %","150 %","150 %"],["Spielertempo","100 %","100 %","100 %","100 %","100 %","100 %","100 %","75 %","50 %"],["Sprinten","Ja","Ja","Ja","Ja","Ja","Ja","Keine","Keine","Keine"],["Taschenlampe","Ja","Ja","Ja","Ja","Ja","Ja","Ja","Ja","Keine"],["Aktivität","Hoch","Hoch","Fortgeschritten","Niedrig","Niedrig","Niedrig","Niedrig","Niedrig","Niedrig"],["Ereignishäufigkeit","Niedrig","Niedrig","Fortgeschritten","Fortgeschritten","Hoch","Hoch","Niedrig","Niedrig","Niedrig"],["Umherwandern","Niedrig","Fortgeschritten","Fortgeschritten","Hoch","Hoch","Hoch","Hoch","Hoch","Hoch"],["Lieblingsraum wechselt","Nein","Nein","Nein","Niedrig","Fortgeschritten","Hoch","Hoch","Hoch","Hoch"],["Dauer der Fingerabdrücke","Unbegrenzt","120 s","120 s","120 s","120 s","60 s","60 s","60 s","15 s"],["Offene Türen zu Beginn","Keine","Keine","Niedrig","Fortgeschritten","Hoch","Hoch","Hoch","Hoch","Hoch"],["Verstecke","Sehr viele","Sehr viele","Viele","Fortgeschritten","Niedrig","Niedrig","Keine","Keine","Keine"],["Sicherungskasten zu Beginn","An","An","Aus","Aus","Aus","Aus","An","Kaputt","Kaputt"],["Sicherungskasten auf der Karte sichtbar","Ja","Ja","Ja","Ja","Keine","Keine","Keine","Keine","Keine"],["Verstandsanzeige","Ja","Ja","Ja","Ja","Keine","Keine","Ja","Keine","Keine"],["Verfluchte Gegenstände","0","1","1","1","1","0","1","0","0"]],"ozelAyar":[["Start-Verstand","0 %, 25, 50, 75, 100"],["Tempo des Verstandsverlusts","0 %, 50, 100, 150, 200 (0 = kein passiver Verlust)"],["Menge der Medikamente","12 Optionen von 0 % bis 100 %"],["Sprinten","Aus, an, unbegrenzt"],["Spielertempo","50 %–150"],["Angezeigte Beweise","0–3"],["Geistertempo","50 %–150"],["Jagddauer","Niedrig, mittel, hoch"],["Schonfrist zu Jagdbeginn","0–5 s"],["Tod verlängert die Jagd","Aus, kurz, mittel, lang"],["Fingerabdruck-Chance","25 %, 50, 75, 100"],["Dauer der Fingerabdrücke","15 s – unbegrenzt"],["Vorbereitungszeit","0, 30, 60, 120, 180, 240, 300 s"],["Wetter","Zufällig oder eines von 7 Wettern (kein Blutmond)"],["Sicherungskasten","Kaputt, aus, an"],["Verfluchte Gegenstände","0–7, zufällig oder ausgewählt"],["Freundlicher Geist","Niemand stirbt, keine Jagden, keine Belohnung"],["Geistauswahl","Zufällig oder ausgewählt (ausgewählt = keine Belohnung)"]],"challenge":[["Lights out!","6 Tanglewood","Keine Taschenlampen, Strom kaputt, Kerzen, Spieluhr."],["Speed Demons","Maple Lodge","Du und der Geist 50 % schneller, der Geist aktiver, Affenpfote."],["Detectives only","42 Edgefield","Keine Beweise, Ausrüstung Stufe 1, Ouija-Brett."],["Hide and Seek: Seeker","Brownstone","Freundlicher Geist, kein Verstandsverlust, Ausrüstung Stufe 3."],["Hide and Seek: Hide!","Point Hope","0 % Start-Verstand, keine Medikamente, 60 s Vorbereitung, viele Verstecke, Tode verlängern Jagden."],["Frostbitten","Camp Woodwind","Schnee; du und der Geist 25 % langsamer, Strom kaputt, Medikamente 100 %."],["Do as I Command","Sunny Meadows","Alle 7 verfluchten Gegenstände, Ausrüstung Stufe 3."],["Tortoise and the Hare: Hare","Bleasdale","Du 25 % schneller, der Geist halb so schnell, Stufe 1."],["Tortoise and the Hare: Tortoise","Grafton","Du 25 % langsamer, der Geist 50 % schneller, Stufe 2."],["Gotta Go Fast!","Prison","0 % Start-Verstand, keine Medikamente, du und der Geist 25 % schneller, keine Verstecke, Strom kaputt."],["Sanity Survival","10 Ridgeview","75 % Start-Verstand, keine Medikamente, 2 Beweise, Strom kaputt, Tarotkarten und Voodoo-Puppe."],["Speedrun!","6 Tanglewood","Du 50 % schneller, Strom an, 7 zufällige verfluchte Gegenstände, Stufe 3."],["Survival of the Fittest","42 Edgefield","0 % Start-Verstand, keine Medikamente, keine Beweise, Affenpfote."],["Primitive","10 Ridgeview","Keine Elektronik außer Thermometer und UV, Strom kaputt, 5 Min. Vorbereitung, Ouija-Brett."],["Vulnerable","13 Willow","Keine Verstecke; kein Kruzifix, kein Räucherwerk, keine Medikamente; Voodoo-Puppe."],["Missed delivery","Brownstone","Ein Teil deiner üblichen Ausrüstung fehlt."],["Audio only","Bleasdale","Audio-Ausrüstung statt Kameras, 5 Min. Vorbereitung, Strom an, Spieluhr."],["Technophilia","Bleasdale","Nur Elektronik; kein Kruzifix, keine Kerzen, kein Buch, kein Feuerzeug, kein Räucherwerk, kein Salz; Tarotkarten."],["No Evidence","Grafton","Keine Beweise, Spukspiegel."],["The Apocalypse Draws Near","Sunny Meadows Restricted","Apocalypse-III-Regeln (Spieler mit normalem Tempo), Geist 50 % schneller, Starkregen."],["Slow and Steady","Camp Woodwind","Geist halb so schnell, Starkregen, 0 % Start-Verstand, keine Medikamente, keine Verstecke."],["Paranormal Paparazzi","Point Hope","2 Min. Vorbereitung, keine Medikamente und kein Thermometer, Affenpfote."],["Hide and seek: Extreme","Camp Woodwind","0 % Start-Verstand, keine Medikamente, keine Taschenlampen, Geist 50 % schneller, 60 s Vorbereitung, Affenpfote."],["Glow in the Dark","42 Edgefield","Strom kaputt, ein Teil der Ausrüstung fehlt."],["Deja Vu","6 Tanglewood","Kein Sprinten, Geist 25 % langsamer, leichter Regen, keine Verstecke, Ouija-Brett."],["Tag! You're it!","Brownstone","0 % Start-Verstand, keine Medikamente, du 50 % schneller, der Geist kann in der 1. Sekunde der Jagd töten."]],"gorevler":[[25,"Fotografiere ein EMF-Messgerät, das irgendeinen Wert zeigt (EMF 2+).","EMF + Fotokamera"],[25,"Fotografiere den Geist (bei einem Event, einer Jagd oder als Silhouette im D.O.T.S.).","Fotokamera"],[25,"Nimm ein Video vom Geist auf (bei einem Event, einer Jagd oder als Silhouette im D.O.T.S.).","Videokamera"],[25,"Mach 3 einzigartige Fotos mit der Fotokamera.","Fotokamera"],[25,"Nimm 3 einzigartige Videos mit der Videokamera auf.","Videokamera"],[25,"Nimm 2 einzigartige paranormale Töne mit dem Tonaufnahmegerät auf.","Tonaufnahmegerät"],[25,"Lass den Geist einen von dir platzierten Bewegungssensor auslösen.","Bewegungssensor"],[25,"Lass ein Kruzifix eine Jagd verhindern.","Kruzifix"],[25,"Jemand im Team muss ein Geister-Event miterleben.","Keine"],[25,"Das Team muss einer Jagd entkommen: Jemand gerät in die Sichtlinie des Geistes und niemand stirbt.","Keine"],[25,"Senke den durchschnittlichen Verstand des Teams auf 25 % oder weniger.","Keine"],[25,"Hör einen paranormalen Ton mit dem Parabolmikrofon.","Parabolmikrofon"],[30,"Zünde Räucherwerk in der Nähe des Geistes an.","Räucherwerk + Feuerzeug"],[30,"Blende den Geist mit Räucherwerk, während er jemanden jagt.","Räucherwerk + Feuerzeug"],[30,"Lass den Geist eine brennende Kerze (Firelight) auspusten.","Kerze + Feuerzeug"]],"medya":{"foto":[["Geist · Schattengeist · Durchsichtiger Geist",15,3],["Nebelgestalt (mist)",15,null],["Geist im D.O.T.S. · Verbranntes Kruzifix · Geisterschrift · Obake-Fingerabdruck",10,2],["EMF 5 · Gefriertemperaturen",10,null],["Leiche · Schmutziges Wasser · Fingerabdruck · Fußabdruck · Schwebender Gegenstand",5,1],["Knochen · EMF-Wert (2–4) · Beliebiger verfluchter Gegenstand",5,null]],"video":[["Jagender Geist · Obake-Gestaltwandel",20,5],["Geist · Schattengeist · Durchsichtiger Geist",15,3],["Nebelgestalt (mist)",15,null],["Geist im D.O.T.S. · Verbranntes Kruzifix · Betretenes Salz · Geisterschrift · Flackerndes Licht · Platzende Glühbirne",10,2],["Geisterkugeln",10,null],["Türbewegung · Interaktion · Geworfener Gegenstand · Lichtschalter · Sicherungskasten · Bewegungssensor · Gelöschtes Feuer · Interaktion mit Feuer · Verzerrte Musik (Radio) · Schaukelstuhl · Leiche · Wand-/Kapellenkruzifix",5,1],["Ouija-Brett",5,null]],"ses":[["Jagender Geist",20,5],["Geisterereignis · Nebelgestalt",15,3],["Schrei der Banshee · Atmen des Deogen · Antwort der Spirit Box · Verbranntes Kruzifix · EMF 5 · Geisterschrift",10,2],["Stöhnen · Lachen · Sprechen · Flüstern · Besessenes Spielzeug · Verzerrte Musik · Gelöschtes Feuer · Spieluhr · Ouija",5,1]]},"olaylar":[["Läuft auf dich zu","Erscheint und geht auf dich zu; die Lichter im Raum gehen aus. 5–10 s."],["Singt","Bleibt stehen und singt. Bis zu 16 s."],["Lichter","Lichter gehen aus, werden rot oder platzen. 2–5 s."],["Nebel","Der Geist ist unsichtbar; ein grauer Nebel schwebt auf dich zu. 5–10 s."],["Erscheint im Raum","Erscheint kurz, während du in seinem Raum bist. Bis zu 3 s."]],"rutbe":[[0,"Praktikant"],[1,"Rekrut"],[2,"Ermittler"],[3,"Privatdetektiv"],[4,"Detektiv"],[5,"Techniker"],[6,"Spezialist"],[7,"Analyst"],[8,"Agent"],[9,"Operator"],[10,"Kommissar"]]};for(var k in T)PH[k]=T[k];})(typeof window!=="undefined"?window:globalThis);

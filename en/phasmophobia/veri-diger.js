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

;(function(g){var PH=g.PH;var T={"kanitDetay":{"emf":{"nasil":"When the ghost touches or throws something, or appears, it leaves an EMF reading at that spot. For a ghost with EMF 5 evidence, 1/3 of those readings are 5.","ipucu":["EMF 2-4 shows up with every ghost; only 5 counts as evidence.","Keep the reader near objects, doors and light switches.","Range: Tier 1 1.7 m · Tier 2 2 m · Tier 3 3.5 m (tracks 3 points)."],"tuzak":"EMF also appears when a Wraith teleports, a Phantom walks or the breaker is used; but if it isn't a 5, it isn't evidence."},"dots":{"nasil":"While wandering, 1 in every 3 wanders includes a 6-second D.O.T.S. appearance. It walks like a silhouette through the green dots.","ipucu":["Place the projector in the favorite room or at a doorway.","Sometimes it only shows on camera: point a video camera at it too.","The Goryo only shows it when the room is empty and on camera."],"tuzak":"It passes quickly; keep your eyes on it. Leave the room for the Goryo test."},"uv":{"nasil":"When the ghost touches a door, light switch or window it leaves finger/hand prints; stepping in salt leaves footprints. Visible with a UV light.","ipucu":["On standard difficulties the ghost leaves prints everywhere it touches.","Prints disappear after 2 min (1 min on Insanity and Apocalypse).","Pouring salt is an easy way to catch footprints."],"tuzak":"Obake prints are rarer and fade faster; a six-fingered print is the Obake's signature."},"orb":{"nasil":"Small floating specks of light at a random spot in the favorite room. Only visible on camera (video camera, truck monitor, head gear camera).","ipucu":["Point the camera at a wide angle of the room and turn on night vision.","If the favorite room changes, the orbs move too."],"tuzak":"The Mimic always leaves orbs: don't rule out The Mimic just because you saw orbs!"},"yazi":{"nasil":"Put the book near the ghost. When the ghost notices it, it writes or draws something inside.","ipucu":["Writing chance: Tier 1 51% · Level 2 67% · Level 3 76%.","Waits 45–89 s after a failed attempt.","Never writes during a hunt. The Shade only writes when the room is empty."],"tuzak":"The ghost can throw the book; throwing doesn't count as writing."},"sb":{"nasil":"Turn on the Spirit Box in the ghost room with the lights off and ask a question. The answer comes as a voice and a sign on the screen.","ipucu":["Be in the same room and close to the ghost (Tier 1 3 m, 2 4 m, 3 5 m).","Turn the lights off (fine if the power is out).","Half of the ghosts only answer a player who is alone; this is shown on the whiteboard in the truck.","Answer chance per question: 60% / 70% / 80%."],"tuzak":"The Deogen can answer with heavy breathing from within 1 m. The Moroi can curse the player it answers."},"buz":{"nasil":"The ghost room cools quickly at first, then by ~2°C per minute. Only ghosts with this evidence go below 0°C (lowest -10°C).","ipucu":["Seeing below 0°C is evidence; other ghosts stop at 1°C.","The thermometer can read up to 3°C too high (2°C at Tier 3).","Below 5°C a player's breath becomes visible."],"tuzak":"A cold room alone is not evidence; nor is the Hantu's freezing breath during hunts."}},"spiritSorular":[["Where are you?","Where are you?"],["Are you here?","Are you here?"],["Give us a sign","Give us a sign"],["How old are you?","How old are you?"],["Are you male or female?","Are you male or female?"],["What do you want?","What do you want?"],["Are you close?","Are you close?"],["Can you speak?","Can you speak?"],["Is anyone here?","Is anyone here?"]],"ekipman":[{"id":"emf","ad":"EMF Reader","fiyat":45,"max":2,"kanit":"emf","baslangic":true,"tur":"elektronik","aciklama":"Measures the electromagnetic field. Level 5 is evidence.","sv":[[0,0,"1/3 sensitivity, 1.7 m range"],[18,3000,"2/3 sensitivity, 2 m, audio alert, 5 LEDs"],[46,4500,"3/3 sensitivity, 3.5 m, screen, direction and distance indicator, tracks 3 points"]]},{"id":"dots","ad":"D.O.T.S. Projector","fiyat":65,"max":2,"kanit":"dots","baslangic":true,"tur":"elektronik","aciklama":"Projects a grid of green dots; the ghost's silhouette shows when it passes through.","sv":[[0,0,"5 m narrow spot, placed on the ground"],[27,3000,"2.5 m area light"],[49,3000,"7 m wide spot, sweeps the area"]]},{"id":"uv","ad":"UV Light","fiyat":35,"max":2,"kanit":"uv","baslangic":true,"tur":"isik","aciklama":"Makes fingerprints and footprints visible.","sv":[[0,0,"Narrow beam, 5 s charge"],[18,3000,"Snap glowstick: 60 s, area light"],[46,2000,"Wide beam, 1.5 s charge"]]},{"id":"kamera","ad":"Video Camera","fiyat":50,"max":4,"kanit":"orb","baslangic":true,"tur":"elektronik","aciklama":"Ghost orbs are only visible on camera. Can be mounted on a tripod and watched from the truck.","sv":[[0,0,"Image 1/3, night vision"],[27,3000,"Image 2/3, video bonus +$1"],[49,3000,"Image 3/3, video bonus +$2"]]},{"id":"defter","ad":"Ghost Writing Book","fiyat":40,"max":2,"kanit":"yazi","baslangic":true,"tur":"diger","aciklama":"Put it on the floor; the ghost may write in it.","sv":[[0,0,"Writing chance 1/3, 3 m"],[23,3000,"2/3, 4 m"],[55,3000,"3/3, 5 m"]]},{"id":"sb","ad":"Spirit Box","fiyat":50,"max":2,"kanit":"sb","baslangic":true,"tur":"elektronik","aciklama":"Scans radio frequencies so you can hear the ghost's answers.","sv":[[0,0,"Audio and answers 1/3, 3 m"],[23,3000,"2/3, 4 m, screen"],[46,3000,"3/3, 5 m, dual-frequency screen"]]},{"id":"termo","ad":"Thermometer","fiyat":30,"max":2,"kanit":"buz","baslangic":true,"tur":"diger","aciklama":"Measures room temperature. Below 0°C is evidence.","sv":[[0,0,"Accuracy and reading speed 1/3"],[27,3000,"2/3"],[65,3000,"3/3"]]},{"id":"fener","ad":"Flashlight","fiyat":30,"max":4,"baslangic":true,"tur":"isik","aciklama":"For seeing in the dark. Flickers when the ghost is near.","sv":[[0,0,"Brightness 1/3, narrow"],[18,3000,"2/3, narrow"],[34,3000,"3/3, wide"]]},{"id":"foto","ad":"Photo Camera","fiyat":40,"max":3,"tur":"elektronik","aciklama":"Earns money for photos of evidence, the ghost and objects.","sv":[[2,0,"3 s between photos"],[23,3000,"2 s, screen, photo bonus +$1"],[55,5000,"1 s, photo bonus +$2"]]},{"id":"hac","ad":"Crucifix","fiyat":30,"max":2,"tur":"koruma","aciklama":"Prevents a hunt that starts within its range, and burns.","sv":[[7,0,"3 m, 1 use"],[34,4000,"4 m, 2 uses"],[80,20000,"5 m, 2 uses, also prevents a cursed hunt"]]},{"id":"tuz","ad":"Salt","fiyat":15,"max":3,"tur":"koruma","aciklama":"Poured on the floor; the ghost leaves footprints if it steps in it.","sv":[[8,0,"2 uses"],[39,2500,"3 uses"],[65,5000,"3 uses, slows the ghost for 2 s during a hunt"]]},{"id":"parabolik","ad":"Parabolic Microphone","fiyat":50,"max":2,"tur":"elektronik","aciklama":"Hears distant paranormal sounds (Banshee scream, Myling).","sv":[[5,0,"20 m, wide"],[32,3000,"30 m, screen"],[70,5000,"30 m, direction and distance indicator"]]},{"id":"hareket","ad":"Motion Sensor","fiyat":100,"max":4,"tur":"elektronik","aciklama":"Alerts with light and sound when the ghost passes; shows on the truck map.","sv":[[3,0,"Line shape, light alert"],[42,2500,"Line and narrow shape, light and sound"],[70,8000,"1.5 m full area, sweeping"]]},{"id":"sessensor","ad":"Sound Sensor","fiyat":80,"max":4,"tur":"elektronik","aciklama":"Sends the sounds in its area to the truck; helps find the favorite room.","sv":[[10,0,"5 and 10 m"],[32,3000,"5 / 10 / 15 m, size set from the truck"],[52,1500,"Full, wide and side shapes"]]},{"id":"kayit","ad":"Sound Recorder","fiyat":30,"max":2,"tur":"elektronik","aciklama":"Records paranormal sounds for a reward.","sv":[[4,0,"3 m"],[39,3000,"5 m, screen, sound bonus +$1"],[60,5000,"5 m, direction and distance, sound bonus +$2"]]},{"id":"ates","ad":"Firelight","fiyat":15,"max":4,"tur":"isik","aciklama":"Reduces sanity drain while lit. The Onryo blows it out.","sv":[[12,0,"2 m, 5 min, reduces sanity drain by 33%"],[37,3000,"10 min, 50%, works without holding"],[75,10000,"Permanent, 66%, waterproof, whole contract"]]},{"id":"cakmak","ad":"Igniter","fiyat":10,"max":4,"tur":"diger","aciklama":"Lights candles, firelights and incense.","sv":[[12,0,"Matches: 10 uses, 10 s"],[37,500,"Gas lighter, 5 min"],[52,750,"Permanent, 10 min, waterproof"]]},{"id":"tutsu","ad":"Incense","fiyat":15,"max":4,"tur":"koruma","aciklama":"Outside a hunt it delays hunting (normally 90 s); during a hunt it blinds the ghost.","sv":[[14,0,"3 m, blinds for 5 s"],[37,3500,"4 m, blinds + slows for 5 s"],[80,15000,"5 m, permanent, blinds + stops for 5 s"]]},{"id":"ilac","ad":"Sanity Medication","fiyat":20,"max":4,"tur":"koruma","aciklama":"Restores sanity (amount depends on difficulty).","sv":[[14,0,"Restores over 20 s"],[39,2000,"Restores over 10 s"],[75,5000,"10 s, 10 s of sprint speed"]]},{"id":"kafa","ad":"Head Gear","fiyat":60,"max":4,"tur":"elektronik","aciklama":"Worn on the head. A camera, a light or night vision depending on tier.","sv":[[13,0,"Head camera, live feed to the truck"],[42,10000,"Head torch"],[80,10000,"Night vision goggles"]]},{"id":"tripod","ad":"Tripod","fiyat":null,"max":4,"tur":"diger","aciklama":"Holds a video camera steady; Tiers 2 and 3 can be rotated from the camera monitor in the truck.","sv":[[null,0,"Fixed position"],[null,5000,"Can be rotated from the truck"],[null,3000,"Can be rotated from the truck, wider"]]}],"lanetli":[{"id":"ouija","ad":"Ouija Board","ikon":"ouija","ozet":"Ask the ghost questions and get answers; every question costs sanity.","nasil":"Ask a question within 5 m, on the same floor, with your microphone on. Say \"Goodbye\" to finish.","bedel":"5% / 20% / 50% depending on the question. If your sanity isn't enough, the board breaks and a hunt starts with a 1 s grace period.","tablo":[["5%","How old are you? · How long ago did you die? · How did you die? · Why are you here? · What do you want? · What is my sanity?"],["20%","How many people are in the room? · Are we alone? · Where is your body? · Where did you die? · Are you here? · Are you close?"],["50%","Where are you? · Where is your favorite room? · Where is your room?"],["Free","Hide and seek · Goodbye"]],"ipucu":["The \"Where are you\" question reveals the favorite room but costs 50%.","A Thaye's age goes up as it ages: ask its age twice.","Always say \"Goodbye\" when you finish."]},{"id":"muzik","ad":"Music Box","ikon":"muzik","ozet":"When played, the ghost comes to the sound; sanity of those nearby drops.","nasil":"Hold it and play it. If the ghost is within 5 m, it follows the sound.","bedel":"Everyone within 3 m loses 2.6% sanity per second.","tablo":[["It breaks","If the ghost gets within 1 m, a hunt is on, or the holder's sanity hits 0% → hunt with a 1 s grace period."]],"ipucu":["A fast way to find the favorite room.","Range is halved with a Yokai."]},{"id":"tarot","ad":"Tarot Cards","ikon":"tarot","ozet":"A deck of 10 cards; each card has a different effect.","nasil":"Pick up the deck and draw one card at a time.","bedel":"Depends on the card. The Hanged Man kills you instantly.","tablo":[["The Sun","Sanity becomes 100%."],["The Moon","Sanity becomes 0%."],["Wheel of Fortune","+25% or -25% sanity."],["The Hanged Man","Kills whoever draws it."],["Death","Starts a cursed hunt."],["The High Priestess","Revives a dead teammate (or saves it for the next death)."],["The Tower","The ghost performs an interaction (not verified by the wiki)."],["The Devil","Triggers a ghost event (not verified by the wiki)."],["The Hermit","Keeps the ghost in its room for a while (not verified by the wiki)."],["The Fool","Does nothing, disguised as another card (not verified by the wiki)."]],"ipucu":["Hoping for The Sun is tempting when your sanity is low, but The Hanged Man is always a risk.","Card odds are not verified on the wiki."]},{"id":"cember","ad":"Summoning Circle","ikon":"cember","ozet":"Lighting the candles summons the ghost to the center of the circle, then a hunt starts.","nasil":"Light the 5 candles of the circle one by one with an igniter.","bedel":"Each candle costs everyone within 3 m 16% sanity.","tablo":[["Last candle","The ghost appears in the circle (photo opportunity), then a cursed hunt starts."]],"ipucu":["Pick a hiding spot in advance.","Good for seeing the ghost and for the 'ghost photo' objective."]},{"id":"ayna","ad":"Haunted Mirror","ikon":"ayna","ozet":"Looking into it shows the favorite room.","nasil":"Pick it up and look; the mirror shows the ghost's room.","bedel":"7.5% per second while looking, at least 20%. If sanity hits 0%, the mirror breaks and a cursed hunt starts.","tablo":[],"ipucu":["The fastest way to find the favorite room.","Take a quick look and put it away."]},{"id":"vudu","ad":"Voodoo Doll","ikon":"vudu","ozet":"Each pin forces the ghost to interact.","nasil":"Use the doll; a random pin is pushed in.","bedel":"5% per pin; the heart pin costs 10% and starts a cursed hunt.","tablo":[],"ipucu":["Can be used to quickly look for EMF 5 or fingerprint evidence.","With The Twins some pins cause no interaction."]},{"id":"pence","ad":"Monkey Paw","ikon":"pence","ozet":"You make wishes; every wish has a price.","nasil":"Say the wish out loud with your microphone on.","bedel":"Depends on the wish.","tablo":[["I wish for sanity","Sanity becomes 50%; for the rest of the contract, sanity drain in the dark is ×1.5."],["I wish to trap the ghost","The ghost doesn't wander for a while, then a hunt starts."],["I wish for life","Revives a dead teammate; 50% chance that you die."],["I wish to be safe","During hunts the ghost hears voices and electronics from anywhere."],["I wish for knowledge","Crosses out one evidence the ghost does NOT have in your journal (only for you)."],["Weather wishes","Rain, fog, snow, sunrise, clear: the weather changes, 25% sanity."]],"ipucu":["The knowledge wish is the safest option for narrowing down evidence.","Dead players can't use the paw."]}],"lanetliKural":["Using any cursed possession ends the setup phase.","Cursed hunts ignore sanity, incense, the setup phase and the hunt cooldown.","The Voodoo Doll (first pin), breaking the Music Box, Tarot and the Mirror each add +20 s to all hunts once per contract.","On Amateur, Intermediate, Professional, Nightmare and Apocalypse I, 1 cursed possession spawns per contract. None on Training, Insanity or Apocalypse II/III.","An unused Tier 3 crucifix prevents one cursed hunt (using both of its charges)."],"haritalar":[{"id":"tanglewood","ad":"6 Tanglewood Drive","boyut":"kucuk","seviye":1,"kat":"Basement + ground","oda":12,"sigorta":"Garage, basement","saklanma":6,"not":"A single-story house with a one-room basement. The garage locker and the entrance closet next to Nancy's room can't be blocked with items.","lanet":["Basement","Living room","Home","Bedroom","Basement","Nancy's room","Garage"]},{"id":"ridgeview","ad":"10 Ridgeview Court","boyut":"kucuk","seviye":2,"kat":"Basement + ground + upstairs","oda":16,"sigorta":"Basement (2), garage","saklanma":10,"not":"The two lockers in the garage and the three in the upstairs hallway are safe and can't be blocked with items.","lanet":["Laundry room","Home","Ground floor","Girl's bedroom","Basement","Hallway","Boy's bedroom"]},{"id":"edgefield","ad":"42 Edgefield Road","boyut":"kucuk","seviye":2,"kat":"Basement + ground + upstairs","oda":16,"sigorta":"Garage, basement","saklanma":8,"not":"Upstairs, 6 bedrooms open onto a single hallway. It is being reworked in the December 8, 2026 update: the layout stays the same, the look and interactions change.","lanet":["Laundry room","Hallway","Hallway","Living room","Basement","Large blue bedroom","Orange bedroom"]},{"id":"grafton","ad":"Grafton Farmhouse","boyut":"kucuk","seviye":4,"kat":"Ground + upstairs + attic","oda":14,"sigorta":"Laundry room, upstairs hallway","saklanma":9,"not":"The library and study are on the ground floor; the attic is a single room. Every hiding spot can be blocked with items.","lanet":["Attic","Library","Master bedroom","Twin bedroom","Nursery","Study","Dining room"]},{"id":"nells","ad":"Nell's Diner","boyut":"kucuk","seviye":5,"kat":"Single floor","oda":13,"sigorta":"Staff hallway, janitor's closet, outside","saklanma":6,"not":"A customer side and a staff side. 3 exterior doors. The two hiding spots behind the counter are safe.","lanet":["Janitor's closet","Counter","Break room","Manager's office","Men's restroom","Dining area","Kitchen"]},{"id":"willow","ad":"13 Willow Street","boyut":"kucuk","seviye":6,"kat":"Basement + ground","oda":10,"sigorta":"Basement laundry, gym","saklanma":8,"not":"The basement is split into a bar, a living room and a laundry room.","lanet":["Basement living room","Basement bar","Gym","Living room","Kitchen","Master bedroom","Studio"]},{"id":"woodwind","ad":"Camp Woodwind","boyut":"kucuk","seviye":13,"kat":"Open area","oda":11,"sigorta":"Dining tent","saklanma":7,"not":"Tents around a campfire. Most of the map is outdoors and the hiding spots are outside.","lanet":["Play tent","Outside","Outside","Yellow tent","Dining tent","Kids' area","Outside"]},{"id":"bleasdale","ad":"Bleasdale Farmhouse","boyut":"orta","seviye":4,"kat":"Ground + upstairs + attic","oda":20,"sigorta":"Attic hallway, laundry room, garden porch","saklanma":10,"not":"A large farmhouse in the woods with 2 exterior doors. Tea room, trophy room, study.","lanet":["Living room","Attic bedroom","Trophy room","Tea room","Laundry room","Master bedroom","Study"]},{"id":"maple","ad":"Maple Lodge Campsite","boyut":"orta","seviye":13,"kat":"Campsite + two-story lodge","oda":28,"sigorta":"Generator (5 possible locations)","saklanma":15,"not":"There is a generator instead of a breaker. Tents, toilets, reception, a jetty. 4 exterior doors.","lanet":["Janitor's closet","Picnic area","Reception","Outside","Cabin kitchen","Outside","Staff storage"]},{"id":"prison","ad":"Prison","boyut":"orta","seviye":11,"kat":"Ground + upstairs","oda":29,"sigorta":"Warden's office, security chief's office, outside, visitor security","saklanma":4,"not":"Cell blocks A and B run along the main hallway. Very few hiding spots (4). Its Restricted version has 2 sections and counts as a small map.","lanet":["Home","Home","Home","Home","Home","Home","Home"]},{"id":"pointhope","ad":"Point Hope","boyut":"orta","seviye":15,"kat":"A 10-floor lighthouse","oda":13,"sigorta":"1st floor living area, 2nd floor kitchen, 4th floor game room, 6th floor hallway","saklanma":11,"not":"Usually one room per floor, with the stairs running through every floor. Lantern room and balcony at the top. Its Restricted version counts as a small map.","lanet":["Game room","?","?","Master bedroom","Bathroom","Nursery","Maintenance room"]},{"id":"brownstone","ad":"Brownstone High School","boyut":"buyuk","seviye":8,"kat":"Ground + upstairs","oda":58,"sigorta":"Storage 1, storage 2, 1st floor main hallway, outside","saklanma":21,"not":"Lobby, cafeteria, library, basketball court, locker rooms. Its Restricted version has 5 sections and counts as a medium map.","lanet":["Lobby","Lobby","Lobby","Lobby","1st floor main hallway","1st floor main hallway","Lobby"]},{"id":"sunny","ad":"Sunny Meadows","boyut":"buyuk","seviye":17,"kat":"Basement + ground","oda":69,"sigorta":"Entrance (2), boiler room, courtyard, laundry room, basement hallway","saklanma":26,"not":"A mental institution: female and male wards, courtyard, chapel, morgue in the basement. 70 doors. Its Restricted version has 5 sections and counts as a medium map.","lanet":["Chapel","Chapel","Chapel","Chapel","Chapel","Chapel","Chapel"]}],"haritaBoyut":{"kucuk":{"ad":"Small","av":[15,20,30],"olum":15,"isik":10,"karanlik":[0.09,0.12],"raiju":6},"orta":{"ad":"Intermediate","av":[30,40,50],"olum":20,"isik":9,"karanlik":[0.05,0.08],"raiju":8},"buyuk":{"ad":"Large","av":[40,50,60],"olum":25,"isik":8,"karanlik":[0.03,0.05],"raiju":10}},"kisitli":[["Prison Restricted","kucuk","2 episodes"],["Point Hope Restricted","kucuk","1 episodes"],["Brownstone High School Restricted","orta","5 episodes"],["Sunny Meadows Restricted","orta","5 sections, the same one never comes twice in a row"]],"zorlukSutun":["Training","Amateur","Intermediate","Professional","Nightmare","Insanity","Apocalypse I","Apocalypse II","Apocalypse III"],"zorlukKanit":[3,3,3,3,2,1,2,1,0],"zorlukGrace":[5,5,4,3,2,2,2,2,0],"zorlukAvUzun":[0,0,1,2,2,2,2,2,2],"zorlukHazirlik":[300,300,120,0,0,0,0,0,0],"zorlukIlac":[40,40,35,30,25,20,20,5,0],"zorlukKat":[0,1,2,3,4,6,6,10,15],"zorlukTablo":[["Unlock level","0","0","10","20","30","40","50","50","50"],["Reward multiplier","x0","x1","x2","x3","x4","x6","x6","x10","x15"],["Starting sanity","100%","100%","100%","100%","100%","75%","75%","50%","0%"],["Sanity drain speed","50%","100%","150%","200%","200%","200%","200%","200%","200%"],["Sanity pill restoration","40%","40%","35%","30%","25%","20%","20%","5%","0%"],["Evidence given","3","3","3","3","2","1","2","1","0"],["Setup time","5 min","5 min","2 min","None","None","None","None","None","None"],["Hunt duration","Short","Short","Intermediate","Long","Long","Long","Long","Long","Long"],["Hunt grace period","5 s","5 s","4 s","3 s","2 s","2 s","2 s","2 s","0 s"],["Death extends hunt","No","No","No","No","Low","Low","High","High","High"],["Ghost speed","100%","100%","100%","100%","100%","100%","150%","150%","150%"],["Player speed","100%","100%","100%","100%","100%","100%","100%","75%","50%"],["Sprinting","On","On","On","On","On","On","None","None","None"],["Flashlight","On","On","On","On","On","On","On","On","None"],["Activity","High","High","Intermediate","Low","Low","Low","Low","Low","Low"],["Event frequency","Low","Low","Intermediate","Intermediate","High","High","Low","Low","Low"],["Roaming","Low","Intermediate","Intermediate","High","High","High","High","High","High"],["Favorite room changes","No","No","No","Low","Intermediate","High","High","High","High"],["Fingerprint duration","Infinite","120 s","120 s","120 s","120 s","60 s","60 s","60 s","15 s"],["Doors starting open","None","None","Low","Intermediate","High","High","High","High","High"],["Hiding spots","Very high","Very high","High","Intermediate","Low","Low","None","None","None"],["Fuse box at start","On","On","Off","Off","Off","Off","On","Broken","Broken"],["Fuse box visible on map","On","On","On","On","None","None","None","None","None"],["Sanity monitor","On","On","On","On","None","None","On","None","None"],["Cursed possessions","0","1","1","1","1","0","1","0","0"]],"ozelAyar":[["Starting sanity","0%, 25, 50, 75, 100"],["Sanity drain speed","0%, 50, 100, 150, 200 (0 = no passive drain)"],["Sanity pill restoration","12 options from 0% to 100%"],["Sprinting","Off, on, infinite"],["Player speed","50%–150"],["Evidence given","0–3"],["Ghost speed","50%–150"],["Hunt duration","Low, medium, high"],["Hunt grace period","0–5 s"],["Death extends hunt","Off, low, medium, high"],["Fingerprint chance","25%, 50, 75, 100"],["Fingerprint duration","15 s – infinite"],["Setup time","0, 30, 60, 120, 180, 240, 300 s"],["Weather","Random or one of 7 weather types (no Blood Moon)"],["Breaker","Broken, off, on"],["Cursed possessions","0–7, random or chosen"],["Friendly ghost","Nobody dies, no hunts, no reward"],["Ghost selection","Random or chosen (chosen = no reward)"]],"challenge":[["Lights out!","6 Tanglewood","No flashlights, broken power, candles, Music Box."],["Speed Demons","Maple Lodge","You and the ghost are 50% faster, the ghost is more active, Monkey Paw."],["Detectives only","42 Edgefield","No evidence, Tier 1 equipment, Ouija."],["Hide and Seek: Seeker","Brownstone","Friendly ghost, no sanity drain, Tier 3 equipment."],["Hide and Seek: Hide!","Point Hope","0% starting sanity, no medication, 60 s setup, lots of hiding spots, deaths extend hunts."],["Frostbitten","Camp Woodwind","Snow; you and the ghost are 25% slower, broken power, 100% medication."],["Do as I Command","Sunny Meadows","All 7 cursed possessions, Tier 3 equipment."],["Tortoise and the Hare: Hare","Bleasdale","You are 25% faster, the ghost moves at half speed, Tier 1."],["Tortoise and the Hare: Tortoise","Grafton","You are 25% slower, the ghost is 50% faster, Tier 2."],["Gotta Go Fast!","Prison","0% starting sanity, no medication, you and the ghost are 25% faster, no hiding spots, broken power."],["Sanity Survival","10 Ridgeview","75% starting sanity, no medication, 2 evidence, broken power, Tarot and Voodoo Doll."],["Speedrun!","6 Tanglewood","You are 50% faster, power on, 7 random cursed possessions, Tier 3."],["Survival of the Fittest","42 Edgefield","0% starting sanity, no medication, no evidence, Monkey Paw."],["Primitive","10 Ridgeview","No electronics except the thermometer and UV, broken power, 5 min setup, Ouija."],["Vulnerable","13 Willow","No hiding spots; no crucifix, incense or medication; Voodoo Doll."],["Missed delivery","Brownstone","Part of your usual equipment is missing."],["Audio only","Bleasdale","Audio equipment instead of cameras, 5 min setup, power on, Music Box."],["Technophilia","Bleasdale","Electronics only; no crucifix, candles, book, igniter, incense or salt; Tarot."],["No Evidence","Grafton","No evidence, Haunted Mirror."],["The Apocalypse Draws Near","Sunny Meadows Restricted","Apocalypse III rules (player at normal speed), ghost 50% faster, heavy rain."],["Slow and Steady","Camp Woodwind","Ghost at half speed, heavy rain, 0% starting sanity, no medication, no hiding spots."],["Paranormal Paparazzi","Point Hope","2 min setup, no medication or thermometer, Monkey Paw."],["Hide and seek: Extreme","Camp Woodwind","0% starting sanity, no medication, no flashlights, ghost 50% faster, 60 s setup, Monkey Paw."],["Glow in the Dark","42 Edgefield","Broken power, some equipment missing."],["Deja Vu","6 Tanglewood","No sprinting, ghost 25% slower, light rain, no hiding spots, Ouija."],["Tag! You're it!","Brownstone","0% starting sanity, no medication, you are 50% faster, the ghost can kill in the 1st second of a hunt."]],"gorevler":[[25,"Take a photo of an EMF reader showing any value (EMF 2+).","EMF + Photo camera"],[25,"Take a photo of the ghost (during an event, a hunt or as a D.O.T.S. silhouette).","Photo camera"],[25,"Record a video of the ghost (during an event, a hunt or as a D.O.T.S. silhouette).","Video camera"],[25,"Take 3 unique photos with the photo camera.","Photo camera"],[25,"Record 3 unique videos with the video camera.","Video camera"],[25,"Record 2 unique paranormal sounds with the sound recorder.","Sound recorder"],[25,"Have the ghost trigger a motion sensor you placed.","Motion sensor"],[25,"Have a crucifix prevent a hunt.","Crucifix"],[25,"Have someone on the team witness a ghost event.","None"],[25,"Have the team escape a hunt: someone gets into the ghost's line of sight and nobody dies.","None"],[25,"Get the team's average sanity to 25% or lower.","None"],[25,"Hear a paranormal sound with the parabolic microphone.","Parabolic microphone"],[30,"Light incense near the ghost.","Incense + igniter"],[30,"Blind the ghost with incense while it is chasing someone.","Incense + igniter"],[30,"Have the ghost blow out a lit candle (Firelight).","Firelight + igniter"]],"medya":{"foto":[["Ghost · Shadow ghost · Translucent ghost",15,3],["Mist form",15,null],["D.O.T.S. ghost · Burnt crucifix · Ghost writing · Obake fingerprint",10,2],["EMF 5 · Freezing temperatures",10,null],["Dead body · Dirty water · Fingerprint · Footprint · Floating object",5,1],["Bone · EMF reading (2–4) · Any cursed possession",5,null]],"video":[["Hunting ghost · Obake shapeshift",20,5],["Ghost · Shadow ghost · Translucent ghost",15,3],["Mist form",15,null],["D.O.T.S. ghost · Burnt crucifix · Disturbed salt · Ghost writing · Light flicker · Bursting light",10,2],["Ghost orbs",10,null],["Door movement · Interaction · Thrown object · Light switch · Breaker · Motion sensor · Extinguished fire · Fire interaction · Distorted music (radio) · Rocking chair · Dead body · Wall/chapel crucifix",5,1],["Ouija board",5,null]],"ses":[["Hunting ghost",20,5],["Ghost event · Mist form",15,3],["Banshee scream · Deogen breathing · Spirit Box answer · Burnt crucifix · EMF 5 · Ghost writing",10,2],["Moaning · Laughing · Talking · Whispering · Possessed toy · Distorted music · Extinguished fire · Music Box · Ouija",5,1]]},"olaylar":[["Walks to you","It appears and walks toward you; the room lights go out. 5–10 s."],["Sings","It stands still and sings. Up to 16 s."],["Lights","Lights go out, turn red or burst. 2–5 s."],["Mist","The ghost is invisible; a gray mist drifts toward you. 5–10 s."],["Appears in its room","Appears for a moment while you are in its room. Up to 3 s."]],"rutbe":[[0,"Trainee"],[1,"Recruit"],[2,"Investigator"],[3,"Private Investigator"],[4,"Detective"],[5,"Technician"],[6,"Specialist"],[7,"Analyst"],[8,"Agent"],[9,"Operator"],[10,"Commissioner"]]};for(var k in T)PH[k]=T[k];})(typeof window!=="undefined"?window:globalThis);

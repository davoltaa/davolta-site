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

;(function(g){var PH=g.PH;var T={"kanitDetay":{"emf":{"nasil":"Cuando el fantasma toca o lanza algo, o aparece, deja una lectura de EMF en ese punto. Con un fantasma con prueba EMF 5, 1/3 de esas lecturas son 5.","ipucu":["EMF 2-4 sale con cualquier fantasma; solo el 5 cuenta como prueba.","Ten el lector cerca de objetos, puertas e interruptores.","Alcance: nivel 1 1,7 m · nivel 2 2 m · nivel 3 3,5 m (sigue 3 puntos)."],"tuzak":"También sale EMF cuando un Espectro se teletransporta, cuando un Ente camina o cuando se usa la caja de fusibles; pero si no es un 5, no es prueba."},"dots":{"nasil":"Al deambular, 1 de cada 3 paseos incluye una aparición de 6 segundos en el D.O.T.S. Camina como una silueta entre los puntos verdes.","ipucu":["Pon el proyector en la habitación favorita o en una entrada.","A veces solo se ve por cámara: apunta también una videocámara.","El Goryo solo lo muestra con la habitación vacía y por cámara."],"tuzak":"Pasa rápido; no le quites ojo. Sal de la habitación para la prueba del Goryo."},"uv":{"nasil":"Cuando el fantasma toca una puerta, un interruptor o una ventana deja huellas de dedos/manos; al pisar sal deja pisadas. Se ven con una linterna UV.","ipucu":["En las dificultades estándar el fantasma deja huellas en todo lo que toca.","Las huellas desaparecen a los 2 min (1 min en Locura y Apocalypse).","Echar sal es una forma fácil de pillar pisadas."],"tuzak":"Las huellas del Obake son más raras y desaparecen antes; una huella de seis dedos es la firma del Obake."},"orb":{"nasil":"Pequeños puntos de luz flotando en un lugar al azar de la habitación favorita. Solo se ven por cámara (videocámara, monitor del camión, cámara del equipo de cabeza).","ipucu":["Apunta la cámara a un ángulo amplio de la habitación y activa la visión nocturna.","Si cambia la habitación favorita, los orbes también se mueven."],"tuzak":"El Mímico siempre deja orbes: ¡no descartes al Mímico solo porque viste orbes!"},"yazi":{"nasil":"Deja el libro cerca del fantasma. Cuando lo note, escribirá o dibujará algo dentro.","ipucu":["Probabilidad de escribir: nivel 1 51 % · Nivel 2 67 % · Nivel 3 76 %.","Tras un intento fallido espera 45–89 s.","Nunca escribe durante una cacería. La Sombra solo escribe con la habitación vacía."],"tuzak":"El fantasma puede lanzar el libro; lanzarlo no cuenta como escritura."},"sb":{"nasil":"Enciende la Spirit Box en la habitación del fantasma con las luces apagadas y haz una pregunta. La respuesta llega como voz y como señal en la pantalla.","ipucu":["Estate en la misma habitación y cerca del fantasma (nivel 1 3 m, 2 4 m, 3 5 m).","Apaga las luces (si no hay corriente, no pasa nada).","La mitad de los fantasmas solo responden a un jugador que está solo; aparece en la pizarra del camión.","Probabilidad de respuesta por pregunta: 60 % / 70 % / 80 %."],"tuzak":"El Deogen puede responder con una respiración fuerte a menos de 1 m. El Moroi puede maldecir al jugador al que responde."},"buz":{"nasil":"La habitación del fantasma se enfría rápido al principio y luego ~2 °C por minuto. Solo los fantasmas con esta prueba bajan de 0 °C (mínimo -10 °C).","ipucu":["Ver menos de 0 °C es prueba; los demás fantasmas se quedan en 1 °C.","El termómetro puede marcar hasta 3 °C de más (2 °C en nivel 3).","Por debajo de 5 °C se ve el aliento del jugador."],"tuzak":"Una habitación fría por sí sola no es prueba; tampoco el vaho del Hantu durante las cacerías."}},"spiritSorular":[["Where are you?","¿Dónde estás?"],["Are you here?","¿Estás aquí?"],["Give us a sign","Danos una señal"],["How old are you?","¿Cuántos años tienes?"],["Are you male or female?","¿Eres hombre o mujer?"],["What do you want?","¿Qué quieres?"],["Are you close?","¿Estás cerca?"],["Can you speak?","¿Puedes hablar?"],["Is anyone here?","¿Hay alguien aquí?"]],"ekipman":[{"id":"emf","ad":"Lector EMF","fiyat":45,"max":2,"kanit":"emf","baslangic":true,"tur":"elektronik","aciklama":"Mide el campo electromagnético. El nivel 5 es prueba.","sv":[[0,0,"Sensibilidad 1/3, alcance 1,7 m"],[18,3000,"Sensibilidad 2/3, 2 m, aviso sonoro, 5 LED"],[46,4500,"Sensibilidad 3/3, 3,5 m, pantalla, indicador de dirección y distancia, sigue 3 puntos"]]},{"id":"dots","ad":"Proyector D.O.T.S.","fiyat":65,"max":2,"kanit":"dots","baslangic":true,"tur":"elektronik","aciklama":"Proyecta una cuadrícula de puntos verdes; la silueta del fantasma se ve cuando la atraviesa.","sv":[[0,0,"Foco estrecho de 5 m, se coloca en el suelo"],[27,3000,"Luz de área de 2,5 m"],[49,3000,"Foco ancho de 7 m, barre la zona"]]},{"id":"uv","ad":"Linterna UV","fiyat":35,"max":2,"kanit":"uv","baslangic":true,"tur":"isik","aciklama":"Hace visibles las huellas de dedos y pisadas.","sv":[[0,0,"Haz estrecho, carga de 5 s"],[18,3000,"Barra luminosa (glowstick): 60 s, luz de área"],[46,2000,"Haz ancho, carga de 1,5 s"]]},{"id":"kamera","ad":"Videocámara","fiyat":50,"max":4,"kanit":"orb","baslangic":true,"tur":"elektronik","aciklama":"Los orbes solo se ven por cámara. Se puede montar en un trípode y ver desde el camión.","sv":[[0,0,"Imagen 1/3, visión nocturna"],[27,3000,"Imagen 2/3, bonus de vídeo +$1"],[49,3000,"Imagen 3/3, bonus de vídeo +$2"]]},{"id":"defter","ad":"Libro de escritura fantasma","fiyat":40,"max":2,"kanit":"yazi","baslangic":true,"tur":"diger","aciklama":"Déjalo en el suelo; el fantasma puede escribir en él.","sv":[[0,0,"Probabilidad de escritura 1/3, 3 m"],[23,3000,"2/3, 4 m"],[55,3000,"3/3, 5 m"]]},{"id":"sb","ad":"Spirit Box","fiyat":50,"max":2,"kanit":"sb","baslangic":true,"tur":"elektronik","aciklama":"Escanea frecuencias de radio para que oigas las respuestas del fantasma.","sv":[[0,0,"Audio y respuestas 1/3, 3 m"],[23,3000,"2/3, 4 m, pantalla"],[46,3000,"3/3, 5 m, pantalla de doble frecuencia"]]},{"id":"termo","ad":"Termómetro","fiyat":30,"max":2,"kanit":"buz","baslangic":true,"tur":"diger","aciklama":"Mide la temperatura de la habitación. Menos de 0 °C es prueba.","sv":[[0,0,"Precisión y velocidad de lectura 1/3"],[27,3000,"2/3"],[65,3000,"3/3"]]},{"id":"fener","ad":"Linterna","fiyat":30,"max":4,"baslangic":true,"tur":"isik","aciklama":"Para ver en la oscuridad. Parpadea cuando el fantasma está cerca.","sv":[[0,0,"Brillo 1/3, estrecha"],[18,3000,"2/3, estrecha"],[34,3000,"3/3, ancha"]]},{"id":"foto","ad":"Cámara de fotos","fiyat":40,"max":3,"tur":"elektronik","aciklama":"Da dinero por fotos de pruebas, del fantasma y de objetos.","sv":[[2,0,"3 s entre fotos"],[23,3000,"2 s, pantalla, bonus de foto +$1"],[55,5000,"1 s, bonus de foto +$2"]]},{"id":"hac","ad":"Crucifijo","fiyat":30,"max":2,"tur":"koruma","aciklama":"Impide una cacería que empiece dentro de su alcance, y se quema.","sv":[[7,0,"3 m, 1 uso"],[34,4000,"4 m, 2 usos"],[80,20000,"5 m, 2 usos, también evita una cacería maldita"]]},{"id":"tuz","ad":"Sal","fiyat":15,"max":3,"tur":"koruma","aciklama":"Se echa en el suelo; si el fantasma la pisa, deja huellas.","sv":[[8,0,"2 usos"],[39,2500,"3 usos"],[65,5000,"3 usos, frena al fantasma 2 s durante una cacería"]]},{"id":"parabolik","ad":"Micrófono parabólico","fiyat":50,"max":2,"tur":"elektronik","aciklama":"Capta sonidos paranormales lejanos (grito de la Banshee, Myling).","sv":[[5,0,"20 m, ancho"],[32,3000,"30 m, pantalla"],[70,5000,"30 m, indicador de dirección y distancia"]]},{"id":"hareket","ad":"Sensor de movimiento","fiyat":100,"max":4,"tur":"elektronik","aciklama":"Avisa con luz y sonido cuando pasa el fantasma; aparece en el mapa del camión.","sv":[[3,0,"Forma de línea, aviso con luz"],[42,2500,"Forma de línea y estrecha, luz y sonido"],[70,8000,"Área completa de 1,5 m, barrido"]]},{"id":"sessensor","ad":"Sensor de sonido","fiyat":80,"max":4,"tur":"elektronik","aciklama":"Envía al camión los sonidos de su zona; sirve para encontrar la habitación favorita.","sv":[[10,0,"5 y 10 m"],[32,3000,"5 / 10 / 15 m, tamaño desde el camión"],[52,1500,"Formas completa, ancha y lateral"]]},{"id":"kayit","ad":"Grabadora de sonido","fiyat":30,"max":2,"tur":"elektronik","aciklama":"Graba sonidos paranormales y da recompensa.","sv":[[4,0,"3 m"],[39,3000,"5 m, pantalla, bonus de sonido +$1"],[60,5000,"5 m, dirección y distancia, bonus de sonido +$2"]]},{"id":"ates","ad":"Vela (Firelight)","fiyat":15,"max":4,"tur":"isik","aciklama":"Encendida, reduce la pérdida de cordura. El Onryo la apaga.","sv":[[12,0,"2 m, 5 min, reduce la pérdida de cordura un 33 %"],[37,3000,"10 min, 50 %, funciona sin sujetarla"],[75,10000,"Permanente, 66 %, resistente al agua, todo el contrato"]]},{"id":"cakmak","ad":"Encendedor (Igniter)","fiyat":10,"max":4,"tur":"diger","aciklama":"Enciende velas, fogatas e incienso.","sv":[[12,0,"Cerillas: 10 usos, 10 s"],[37,500,"Mechero de gas, 5 min"],[52,750,"Permanente, 10 min, resistente al agua"]]},{"id":"tutsu","ad":"Incienso (Incense)","fiyat":15,"max":4,"tur":"koruma","aciklama":"Fuera de una cacería, retrasa la siguiente (normalmente 90 s); durante una cacería, ciega al fantasma.","sv":[[14,0,"3 m, ciega 5 s"],[37,3500,"4 m, ciega + frena 5 s"],[80,15000,"5 m, permanente, ciega + detiene 5 s"]]},{"id":"ilac","ad":"Medicación de cordura","fiyat":20,"max":4,"tur":"koruma","aciklama":"Devuelve cordura (la cantidad depende de la dificultad).","sv":[[14,0,"Restaura en 20 s"],[39,2000,"Restaura en 10 s"],[75,5000,"10 s, 10 s de velocidad de carrera"]]},{"id":"kafa","ad":"Equipo de cabeza","fiyat":60,"max":4,"tur":"elektronik","aciklama":"Se lleva en la cabeza. Según el nivel, es una cámara, una linterna o visión nocturna.","sv":[[13,0,"Cámara en la cabeza, imagen en directo al camión"],[42,10000,"Linterna de cabeza"],[80,10000,"Gafas de visión nocturna"]]},{"id":"tripod","ad":"Trípode","fiyat":null,"max":4,"tur":"diger","aciklama":"Sujeta la videocámara; los niveles 2 y 3 se giran desde el monitor de cámaras del camión.","sv":[[null,0,"Posición fija"],[null,5000,"Se puede girar desde el camión"],[null,3000,"Se puede girar desde el camión, más ancha"]]}],"lanetli":[{"id":"ouija","ad":"Ouija","ikon":"ouija","ozet":"Haces preguntas al fantasma y recibes respuestas; cada pregunta cuesta cordura.","nasil":"Pregunta a menos de 5 m, en la misma planta y con el micrófono activado. Di \"Goodbye\" para terminar.","bedel":"5 % / 20 % / 50 % según la pregunta. Si no te llega la cordura, el tablero se rompe y empieza una cacería con 1 s de margen.","tablo":[["5 %","¿Cuántos años tienes? · ¿Hace cuánto moriste? · ¿Cómo moriste? · ¿Por qué estás aquí? · ¿Qué quieres? · ¿Cómo está mi cordura?"],["20 %","¿Cuántas personas hay en la habitación? · ¿Estamos solos? · ¿Dónde está tu cuerpo? · ¿Dónde moriste? · ¿Estás aquí? · ¿Estás cerca?"],["50 %","¿Dónde estás? · ¿Cuál es tu habitación favorita? · ¿Dónde está tu habitación?"],["Gratis","Escondite (hide and seek) · Goodbye"]],"ipucu":["La pregunta \"¿Dónde estás?\" revela la habitación favorita, pero cuesta un 50 %.","La edad del Thaye aumenta a medida que envejece: pregúntale la edad dos veces.","Di siempre \"Goodbye\" al terminar."]},{"id":"muzik","ad":"Caja de música","ikon":"muzik","ozet":"Al sonar, el fantasma va hacia el sonido; baja la cordura de quienes estén cerca.","nasil":"Sostenla y hazla sonar. Si el fantasma está a menos de 5 m, sigue el sonido.","bedel":"Todos los que estén a menos de 3 m pierden un 2,6 % de cordura por segundo.","tablo":[["Se rompe","Si el fantasma llega a 1 m, hay una cacería en curso o la cordura de quien la sostiene llega al 0 % → cacería con 1 s de margen."]],"ipucu":["Una forma rápida de encontrar la habitación favorita.","Con un Yokai el alcance se reduce a la mitad."]},{"id":"tarot","ad":"Cartas del tarot","ikon":"tarot","ozet":"Una baraja de 10 cartas; cada carta tiene un efecto distinto.","nasil":"Coge la baraja y saca las cartas de una en una.","bedel":"Depende de la carta. El Colgado te mata al instante.","tablo":[["El Sol","La cordura pasa al 100 %."],["La Luna","La cordura pasa al 0 %."],["La Rueda de la Fortuna","+25 % o -25 % de cordura."],["El Colgado","Mata a quien la saca."],["La Muerte","Inicia una cacería maldita."],["La Sacerdotisa","Revive a un compañero muerto (o lo guarda para la próxima muerte)."],["La Torre","El fantasma hace una interacción (no verificado por la wiki)."],["El Diablo","Provoca un evento del fantasma (no verificado por la wiki)."],["El Ermitaño","Mantiene al fantasma un rato en su habitación (no verificado por la wiki)."],["El Loco","No hace nada, se disfraza de otra carta (no verificado por la wiki)."]],"ipucu":["Con la cordura baja, esperar El Sol es tentador, pero el riesgo de El Colgado siempre está ahí.","Las probabilidades de cada carta no están verificadas en la wiki."]},{"id":"cember","ad":"Círculo de invocación","ikon":"cember","ozet":"Al encender las velas, invoca al fantasma al centro del círculo y luego empieza una cacería.","nasil":"Enciende con el encendedor las 5 velas del círculo una a una.","bedel":"Cada vela quita un 16 % de cordura a todos los que estén a menos de 3 m.","tablo":[["Última vela","El fantasma aparece en el círculo (ocasión para una foto) y luego empieza una cacería maldita."]],"ipucu":["Elige escondite antes.","Bueno para ver al fantasma y para el objetivo de \"foto del fantasma\"."]},{"id":"ayna","ad":"Espejo encantado","ikon":"ayna","ozet":"Al mirarlo, muestra la habitación favorita.","nasil":"Cógelo y mira; el espejo muestra la habitación del fantasma.","bedel":"7,5 % por segundo mientras miras, mínimo un 20 %. Si la cordura llega al 0 %, el espejo se rompe y empieza una cacería maldita.","tablo":[],"ipucu":["La forma más rápida de encontrar la habitación favorita.","Mira un momento y guárdalo enseguida."]},{"id":"vudu","ad":"Muñeco vudú","ikon":"vudu","ozet":"Cada alfiler obliga al fantasma a interactuar.","nasil":"Usa el muñeco; se clava un alfiler al azar.","bedel":"5 % por alfiler; el alfiler del corazón cuesta un 10 % y empieza una cacería maldita.","tablo":[],"ipucu":["Sirve para buscar rápido las pruebas EMF 5 o huellas.","Con Los Gemelos, algunos alfileres no provocan interacción."]},{"id":"pence","ad":"Pata de mono","ikon":"pence","ozet":"Pides deseos; cada deseo tiene un precio.","nasil":"Di el deseo en voz alta con el micrófono activado.","bedel":"Depende del deseo.","tablo":[["I wish for sanity","La cordura pasa al 50 %; el resto del contrato, la pérdida de cordura en la oscuridad es ×1,5."],["I wish to trap the ghost","El fantasma no deambula durante un tiempo y luego empieza una cacería."],["I wish for life","Revive a un compañero muerto; un 50 % de probabilidad de que mueras tú."],["I wish to be safe","En las cacerías, el fantasma oye voces y aparatos electrónicos desde cualquier lugar."],["I wish for knowledge","Tacha en tu diario una prueba que el fantasma NO tiene (solo para ti)."],["Deseos del clima","Lluvia, niebla, nieve, amanecer, despejado: cambia el clima, 25 % de cordura."]],"ipucu":["El deseo de conocimiento es la opción más segura para descartar pruebas.","Los muertos no pueden usar la pata."]}],"lanetliKural":["Usar cualquier objeto maldito termina la fase de preparación.","Las cacerías malditas ignoran la cordura, el incienso, la fase de preparación y el tiempo de espera entre cacerías.","El Muñeco vudú (primer alfiler), romper la Caja de música, el Tarot y el Espejo añaden +20 s a todas las cacerías, una vez por contrato.","En Aficionado, Intermedio, Profesional, Pesadilla y Apocalypse I aparece 1 objeto maldito por contrato. En Entrenamiento, Locura y Apocalypse II/III no aparece ninguno.","Un crucifijo de nivel 3 sin usar evita una cacería maldita (gasta sus dos usos)."],"haritalar":[{"id":"tanglewood","ad":"6 Tanglewood Drive","boyut":"kucuk","seviye":1,"kat":"Sótano + planta baja","oda":12,"sigorta":"Garaje, sótano","saklanma":6,"not":"Casa de una planta con un sótano de una sola habitación. La taquilla del garaje y el armario de la entrada junto a la habitación de Nancy no se pueden bloquear con objetos.","lanet":["Sótano","Salón","Inicio","Dormitorio","Sótano","Habitación de Nancy","Garaje"]},{"id":"ridgeview","ad":"10 Ridgeview Court","boyut":"kucuk","seviye":2,"kat":"Sótano + planta baja + planta alta","oda":16,"sigorta":"Sótano (2), garaje","saklanma":10,"not":"Las dos taquillas del garaje y las tres del pasillo de arriba son seguras y no se pueden bloquear con objetos.","lanet":["Lavadero","Inicio","Planta baja","Habitación de la niña","Sótano","Pasillo","Habitación del niño"]},{"id":"edgefield","ad":"42 Edgefield Road","boyut":"kucuk","seviye":2,"kat":"Sótano + planta baja + planta alta","oda":16,"sigorta":"Garaje, sótano","saklanma":8,"not":"Arriba, 6 dormitorios dan a un único pasillo. Se renueva con la actualización del 8 de diciembre de 2026: el plano se mantiene; cambian el aspecto y las interacciones.","lanet":["Lavadero","Pasillo","Pasillo","Salón","Sótano","Dormitorio azul grande","Dormitorio naranja"]},{"id":"grafton","ad":"Grafton Farmhouse","boyut":"kucuk","seviye":4,"kat":"Planta baja + planta alta + ático","oda":14,"sigorta":"Lavadero, pasillo de arriba","saklanma":9,"not":"La biblioteca y el estudio están en la planta baja; el ático es una sola habitación. Todos los escondites se pueden bloquear con objetos.","lanet":["Ático","Biblioteca","Dormitorio principal","Dormitorio con dos camas","Habitación del bebé","Estudio","Comedor"]},{"id":"nells","ad":"Nell's Diner","boyut":"kucuk","seviye":5,"kat":"Una planta","oda":13,"sigorta":"Pasillo del personal, armario de limpieza, exterior","saklanma":6,"not":"Una zona de clientes y otra de personal. 3 puertas exteriores. Los dos escondites tras el mostrador son seguros.","lanet":["Armario de limpieza","Mostrador","Sala de descanso","Despacho del gerente","Baño de hombres","Zona de comedor","Cocina"]},{"id":"willow","ad":"13 Willow Street","boyut":"kucuk","seviye":6,"kat":"Sótano + planta baja","oda":10,"sigorta":"Lavadero del sótano, gimnasio","saklanma":8,"not":"El sótano se divide en bar, salón y lavadero.","lanet":["Salón del sótano","Bar del sótano","Gimnasio","Salón","Cocina","Dormitorio principal","Estudio de grabación"]},{"id":"woodwind","ad":"Camp Woodwind","boyut":"kucuk","seviye":13,"kat":"Zona abierta","oda":11,"sigorta":"Tienda comedor","saklanma":7,"not":"Tiendas alrededor de una fogata. Casi todo el mapa es al aire libre y los escondites están fuera.","lanet":["Tienda de juegos","Exterior","Exterior","Tienda amarilla","Tienda comedor","Zona infantil","Exterior"]},{"id":"bleasdale","ad":"Bleasdale Farmhouse","boyut":"orta","seviye":4,"kat":"Planta baja + planta alta + ático","oda":20,"sigorta":"Pasillo del ático, lavadero, porche del jardín","saklanma":10,"not":"Gran granja en el bosque con 2 puertas exteriores. Sala de té, sala de trofeos, estudio.","lanet":["Salón","Dormitorio del ático","Sala de trofeos","Sala de té","Lavadero","Dormitorio principal","Estudio"]},{"id":"maple","ad":"Maple Lodge Campsite","boyut":"orta","seviye":13,"kat":"Camping + cabaña de dos plantas","oda":28,"sigorta":"Generador (5 ubicaciones posibles)","saklanma":15,"not":"En lugar de caja de fusibles hay un generador. Tiendas, aseos, recepción y un embarcadero. 4 puertas exteriores.","lanet":["Armario de limpieza","Zona de pícnic","Recepción","Exterior","Cocina de la cabaña","Exterior","Almacén del personal"]},{"id":"prison","ad":"Prison","boyut":"orta","seviye":11,"kat":"Planta baja + planta alta","oda":29,"sigorta":"Despacho del alcaide, despacho del jefe de seguridad, exterior, seguridad de visitas","saklanma":4,"not":"Los bloques de celdas A y B recorren el pasillo principal. Muy pocos escondites (4). Su versión restringida tiene 2 secciones y cuenta como mapa pequeño.","lanet":["Inicio","Inicio","Inicio","Inicio","Inicio","Inicio","Inicio"]},{"id":"pointhope","ad":"Point Hope","boyut":"orta","seviye":15,"kat":"Faro de 10 plantas","oda":13,"sigorta":"Salón en la 1.ª planta, cocina en la 2.ª, sala de juegos en la 4.ª, pasillo en la 6.ª","saklanma":11,"not":"Normalmente una habitación por planta, con la escalera atravesando todas. Arriba, la sala de la linterna y el balcón. Su versión restringida cuenta como mapa pequeño.","lanet":["Sala de juegos","?","?","Dormitorio principal","Baño","Habitación del bebé","Sala de mantenimiento"]},{"id":"brownstone","ad":"Brownstone High School","boyut":"buyuk","seviye":8,"kat":"Planta baja + planta alta","oda":58,"sigorta":"Almacén 1, almacén 2, pasillo principal de la 1.ª planta, exterior","saklanma":21,"not":"Vestíbulo, cafetería, biblioteca, cancha de baloncesto, vestuarios. Su versión restringida tiene 5 secciones y cuenta como mapa mediano.","lanet":["Vestíbulo","Vestíbulo","Vestíbulo","Vestíbulo","Pasillo principal de la 1.ª planta","Pasillo principal de la 1.ª planta","Vestíbulo"]},{"id":"sunny","ad":"Sunny Meadows","boyut":"buyuk","seviye":17,"kat":"Sótano + planta baja","oda":69,"sigorta":"Entrada (2), sala de calderas, patio, lavandería, pasillo del sótano","saklanma":26,"not":"Un psiquiátrico: alas de mujeres y de hombres, patio, capilla y morgue en el sótano. 70 puertas. Su versión restringida tiene 5 secciones y cuenta como mapa mediano.","lanet":["Capilla","Capilla","Capilla","Capilla","Capilla","Capilla","Capilla"]}],"haritaBoyut":{"kucuk":{"ad":"Pequeño","av":[15,20,30],"olum":15,"isik":10,"karanlik":[0.09,0.12],"raiju":6},"orta":{"ad":"Intermedio","av":[30,40,50],"olum":20,"isik":9,"karanlik":[0.05,0.08],"raiju":8},"buyuk":{"ad":"Grande","av":[40,50,60],"olum":25,"isik":8,"karanlik":[0.03,0.05],"raiju":10}},"kisitli":[["Prison Restricted","kucuk","2 episodios"],["Point Hope Restricted","kucuk","1 episodios"],["Brownstone High School Restricted","orta","5 episodios"],["Sunny Meadows Restricted","orta","5 secciones; la misma nunca sale dos veces seguidas"]],"zorlukSutun":["Entrenamiento","Aficionado","Intermedio","Profesional","Pesadilla","Locura","Apocalypse I","Apocalypse II","Apocalypse III"],"zorlukKanit":[3,3,3,3,2,1,2,1,0],"zorlukGrace":[5,5,4,3,2,2,2,2,0],"zorlukAvUzun":[0,0,1,2,2,2,2,2,2],"zorlukHazirlik":[300,300,120,0,0,0,0,0,0],"zorlukIlac":[40,40,35,30,25,20,20,5,0],"zorlukKat":[0,1,2,3,4,6,6,10,15],"zorlukTablo":[["Nivel de desbloqueo","0","0","10","20","30","40","50","50","50"],["Multiplicador de recompensa","x0","x1","x2","x3","x4","x6","x6","x10","x15"],["Cordura inicial","100 %","100 %","100 %","100 %","100 %","75 %","75 %","50 %","0 %"],["Velocidad de pérdida de cordura","50 %","100 %","150 %","200 %","200 %","200 %","200 %","200 %","200 %"],["Cordura que dan las pastillas","40 %","40 %","35 %","30 %","25 %","20 %","20 %","5 %","0 %"],["Pruebas mostradas","3","3","3","3","2","1","2","1","0"],["Tiempo de preparación","5 min","5 min","2 min","Ninguno","Ninguno","Ninguno","Ninguno","Ninguno","Ninguno"],["Duración de la cacería","Corto","Corto","Intermedio","Largo","Largo","Largo","Largo","Largo","Largo"],["Margen al empezar la cacería","5 s","5 s","4 s","3 s","2 s","2 s","2 s","2 s","0 s"],["Una muerte alarga la cacería","No","No","No","No","Bajo","Bajo","Alto","Alto","Alto"],["Velocidad del fantasma","100 %","100 %","100 %","100 %","100 %","100 %","150 %","150 %","150 %"],["Velocidad del jugador","100 %","100 %","100 %","100 %","100 %","100 %","100 %","75 %","50 %"],["Correr","Sí","Sí","Sí","Sí","Sí","Sí","Ninguno","Ninguno","Ninguno"],["Linterna","Sí","Sí","Sí","Sí","Sí","Sí","Sí","Sí","Ninguno"],["Actividad","Alta","Alta","Intermedio","Baja","Baja","Baja","Baja","Baja","Baja"],["Frecuencia de eventos","Baja","Baja","Intermedio","Intermedio","Alta","Alta","Baja","Baja","Baja"],["Deambular","Baja","Intermedio","Intermedio","Alta","Alta","Alta","Alta","Alta","Alta"],["Cambia la habitación favorita","No","No","No","Bajo","Intermedio","Alto","Alto","Alto","Alto"],["Duración de las huellas","Infinita","120 s","120 s","120 s","120 s","60 s","60 s","60 s","15 s"],["Puertas abiertas al inicio","Ninguno","Ninguno","Bajo","Intermedio","Alto","Alto","Alto","Alto","Alto"],["Escondites","Muy alto","Muy alto","Alto","Intermedio","Bajo","Bajo","Ninguno","Ninguno","Ninguno"],["Fusibles al inicio","Encendidos","Encendidos","Apagados","Apagados","Apagados","Apagados","Encendidos","Averiados","Averiados"],["Fusibles visibles en el mapa","Sí","Sí","Sí","Sí","Ninguno","Ninguno","Ninguno","Ninguno","Ninguno"],["Monitor de cordura","Sí","Sí","Sí","Sí","Ninguno","Ninguno","Sí","Ninguno","Ninguno"],["Objetos malditos","0","1","1","1","1","0","1","0","0"]],"ozelAyar":[["Cordura inicial","0 %, 25, 50, 75, 100"],["Velocidad de pérdida de cordura","0 %, 50, 100, 150, 200 (0 = sin pérdida pasiva)"],["Cordura que dan las pastillas","12 opciones entre 0 % y 100 %"],["Correr","Desactivado, activado, infinito"],["Velocidad del jugador","50 %–150"],["Pruebas mostradas","0–3"],["Velocidad del fantasma","50 %–150"],["Duración de la cacería","Baja, media, alta"],["Margen al empezar la cacería","0–5 s"],["Una muerte alarga la cacería","Desactivado, bajo, medio, alto"],["Probabilidad de huellas","25 %, 50, 75, 100"],["Duración de las huellas","15 s – infinito"],["Tiempo de preparación","0, 30, 60, 120, 180, 240, 300 s"],["Clima","Aleatorio o uno de 7 climas (sin Luna de sangre)"],["Fusibles","Averiados, apagados, encendidos"],["Objetos malditos","0–7, aleatorio o elegido"],["Fantasma amistoso","Nadie muere, sin cacerías, sin recompensa"],["Elección del fantasma","Aleatorio o elegido (elegido = sin recompensa)"]],"challenge":[["Lights out!","6 Tanglewood","Sin linternas, luz averiada, velas, Caja de música."],["Speed Demons","Maple Lodge","Tú y el fantasma un 50 % más rápidos, el fantasma más activo, Pata de mono."],["Detectives only","42 Edgefield","Sin pruebas, equipo de nivel 1, Ouija."],["Hide and Seek: Seeker","Brownstone","Fantasma amistoso, sin pérdida de cordura, equipo de nivel 3."],["Hide and Seek: Hide!","Point Hope","Cordura inicial 0 %, sin medicación, 60 s de preparación, muchos escondites, las muertes alargan las cacerías."],["Frostbitten","Camp Woodwind","Nieve; tú y el fantasma un 25 % más lentos, luz averiada, medicación al 100 %."],["Do as I Command","Sunny Meadows","Los 7 objetos malditos, equipo de nivel 3."],["Tortoise and the Hare: Hare","Bleasdale","Tú un 25 % más rápido, el fantasma a mitad de velocidad, nivel 1."],["Tortoise and the Hare: Tortoise","Grafton","Tú un 25 % más lento, el fantasma un 50 % más rápido, nivel 2."],["Gotta Go Fast!","Prison","Cordura inicial 0 %, sin medicación, tú y el fantasma un 25 % más rápidos, sin escondites, luz averiada."],["Sanity Survival","10 Ridgeview","Cordura inicial 75 %, sin medicación, 2 pruebas, luz averiada, Cartas del tarot y Muñeco vudú."],["Speedrun!","6 Tanglewood","Tú un 50 % más rápido, luz encendida, 7 objetos malditos al azar, nivel 3."],["Survival of the Fittest","42 Edgefield","Cordura inicial 0 %, sin medicación, sin pruebas, Pata de mono."],["Primitive","10 Ridgeview","Sin electrónica salvo el termómetro y la UV, luz averiada, 5 min de preparación, Ouija."],["Vulnerable","13 Willow","Sin escondites; sin crucifijo, incienso ni medicación; Muñeco vudú."],["Missed delivery","Brownstone","Falta parte de tu equipo habitual."],["Audio only","Bleasdale","Equipo de audio en vez de cámaras, 5 min de preparación, luz encendida, Caja de música."],["Technophilia","Bleasdale","Solo electrónica; sin crucifijo, velas, libro, encendedor, incienso ni sal; Cartas del tarot."],["No Evidence","Grafton","Sin pruebas, Espejo encantado."],["The Apocalypse Draws Near","Sunny Meadows Restricted","Reglas de Apocalypse III (jugador a velocidad normal), fantasma un 50 % más rápido, lluvia fuerte."],["Slow and Steady","Camp Woodwind","Fantasma a mitad de velocidad, lluvia fuerte, cordura inicial 0 %, sin medicación, sin escondites."],["Paranormal Paparazzi","Point Hope","2 min de preparación, sin medicación ni termómetro, Pata de mono."],["Hide and seek: Extreme","Camp Woodwind","Cordura inicial 0 %, sin medicación, sin linternas, fantasma un 50 % más rápido, 60 s de preparación, Pata de mono."],["Glow in the Dark","42 Edgefield","Luz averiada, falta parte del equipo."],["Deja Vu","6 Tanglewood","Sin correr, fantasma un 25 % más lento, lluvia ligera, sin escondites, Ouija."],["Tag! You're it!","Brownstone","Cordura inicial 0 %, sin medicación, tú un 50 % más rápido, el fantasma puede matar en el 1.er segundo de la cacería."]],"gorevler":[[25,"Fotografía un lector EMF que marque cualquier valor (EMF 2+).","EMF + Cámara de fotos"],[25,"Fotografía al fantasma (en un evento, en una cacería o como silueta del D.O.T.S.).","Cámara de fotos"],[25,"Graba un vídeo del fantasma (en un evento, en una cacería o como silueta del D.O.T.S.).","Videocámara"],[25,"Haz 3 fotos únicas con la cámara de fotos.","Cámara de fotos"],[25,"Graba 3 vídeos únicos con la videocámara.","Videocámara"],[25,"Graba 2 sonidos paranormales únicos con la grabadora de sonido.","Grabadora de sonido"],[25,"Que el fantasma active un sensor de movimiento que hayas colocado.","Sensor de movimiento"],[25,"Que un crucifijo evite una cacería.","Crucifijo"],[25,"Que alguien del equipo presencie un evento del fantasma.","Ninguno"],[25,"Que el equipo escape de una cacería: alguien entra en la línea de visión del fantasma y nadie muere.","Ninguno"],[25,"Que la cordura media del equipo baje al 25 % o menos.","Ninguno"],[25,"Oye un sonido paranormal con el micrófono parabólico.","Micrófono parabólico"],[30,"Enciende incienso cerca del fantasma.","Incienso + encendedor"],[30,"Ciega al fantasma con incienso mientras persigue a alguien.","Incienso + encendedor"],[30,"Que el fantasma apague una vela encendida (Firelight).","Vela + encendedor"]],"medya":{"foto":[["Fantasma · Fantasma sombra · Fantasma translúcido",15,3],["Forma de niebla (mist)",15,null],["Fantasma en el D.O.T.S. · Crucifijo quemado · Escritura fantasma · Huella de Obake",10,2],["EMF 5 · Temperaturas bajo cero",10,null],["Cadáver · Agua sucia · Huella dactilar · Huella de pie · Objeto flotante",5,1],["Hueso · Lectura EMF (2–4) · Cualquier objeto maldito",5,null]],"video":[["Fantasma cazando · Cambio de forma del Obake",20,5],["Fantasma · Fantasma sombra · Fantasma translúcido",15,3],["Forma de niebla (mist)",15,null],["Fantasma en el D.O.T.S. · Crucifijo quemado · Sal pisada · Escritura fantasma · Parpadeo de luz · Luz que revienta",10,2],["Orbes espectrales",10,null],["Movimiento de puerta · Interacción · Objeto lanzado · Interruptor de luz · Fusibles · Sensor de movimiento · Fuego apagado · Interacción con fuego · Música distorsionada (radio) · Mecedora · Cadáver · Crucifijo de pared/capilla",5,1],["Ouija",5,null]],"ses":[["Fantasma cazando",20,5],["Evento del fantasma · Forma de niebla",15,3],["Grito de la Banshee · Respiración del Deogen · Respuesta de la Spirit Box · Crucifijo quemado · EMF 5 · Escritura fantasma",10,2],["Gemido · Risa · Habla · Susurro · Juguete poseído · Música distorsionada · Fuego apagado · Caja de música · Ouija",5,1]]},"olaylar":[["Camina hacia ti","Aparece y camina hacia ti; las luces de la habitación se apagan. 5–10 s."],["Canta","Se queda quieto y canta. Hasta 16 s."],["Luces","Las luces se apagan, se vuelven rojas o revientan. 2–5 s."],["Niebla","El fantasma es invisible; una niebla gris flota hacia ti. 5–10 s."],["Aparece en su habitación","Aparece un instante mientras estás en su habitación. Hasta 3 s."]],"rutbe":[[0,"Becario"],[1,"Recluta"],[2,"Investigador"],[3,"Investigador privado"],[4,"Detective"],[5,"Técnico"],[6,"Especialista"],[7,"Analista"],[8,"Agente"],[9,"Operador"],[10,"Comisario"]]};for(var k in T)PH[k]=T[k];})(typeof window!=="undefined"?window:globalThis);

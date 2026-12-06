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

;(function(g){var PH=g.PH;var T={"kanitDetay":{"emf":{"nasil":"Quand le fantôme touche ou lance quelque chose, ou apparaît, il laisse un relevé EMF à cet endroit. Pour un fantôme à preuve EMF 5, 1/3 de ces relevés sont à 5.","ipucu":["L'EMF 2-4 apparaît avec tous les fantômes ; seul le 5 est une preuve.","Gardez le lecteur près des objets, portes et interrupteurs.","Portée : niveau 1 1,7 m · niveau 2 2 m · niveau 3 3,5 m (suit 3 points)."],"tuzak":"L'EMF apparaît aussi quand un Spectre se téléporte, quand un Fantôme marche ou quand on utilise le disjoncteur ; mais si ce n'est pas un 5, ce n'est pas une preuve."},"dots":{"nasil":"En errant, 1 balade sur 3 comprend une apparition de 6 secondes au D.O.T.S. Il marche comme une silhouette à travers les points verts.","ipucu":["Placez le projecteur dans la pièce favorite ou à une entrée.","Parfois visible seulement à la caméra : braquez aussi une caméra vidéo.","Le Goryo ne le montre que pièce vide et à la caméra."],"tuzak":"Ça passe vite ; ne le quittez pas des yeux. Sortez de la pièce pour le test du Goryo."},"uv":{"nasil":"Quand le fantôme touche une porte, un interrupteur ou une fenêtre, il laisse des empreintes de doigts/mains ; en marchant dans le sel, des traces de pas. Visibles à la lumière UV.","ipucu":["Aux difficultés standard, le fantôme laisse des empreintes partout où il touche.","Les empreintes disparaissent après 2 min (1 min en Folie et Apocalypse).","Verser du sel est un moyen facile de capter des traces de pas."],"tuzak":"Les empreintes de l'Obake sont plus rares et disparaissent plus vite ; une empreinte à six doigts est la signature de l'Obake."},"orb":{"nasil":"Petits points lumineux flottant à un endroit aléatoire de la pièce favorite. Visibles uniquement à la caméra (caméra vidéo, écran du camion, caméra de l'équipement de tête).","ipucu":["Braquez la caméra sur un grand angle de la pièce et activez la vision nocturne.","Si la pièce favorite change, les orbes se déplacent aussi."],"tuzak":"Le Mimic laisse toujours des orbes : n'écartez pas le Mimic juste parce que vous avez vu des orbes !"},"yazi":{"nasil":"Posez le livre près du fantôme. Quand il le remarque, il écrit ou dessine quelque chose dedans.","ipucu":["Chance d'écriture : niveau 1 51 % · Niveau 2 67 % · Niveau 3 76 %.","Attend 45–89 s après une tentative ratée.","N'écrit jamais pendant une chasse. L'Ombre n'écrit que pièce vide."],"tuzak":"Le fantôme peut jeter le livre ; le jeter ne compte pas comme de l'écriture."},"sb":{"nasil":"Allumez la Spirit Box dans la pièce du fantôme, lumières éteintes, et posez une question. La réponse arrive sous forme de voix et de signe à l'écran.","ipucu":["Soyez dans la même pièce et près du fantôme (niveau 1 3 m, 2 4 m, 3 5 m).","Éteignez les lumières (si le courant est coupé, pas de souci).","La moitié des fantômes ne répondent qu'à un joueur seul ; c'est indiqué sur le tableau du camion.","Chance de réponse par question : 60 % / 70 % / 80 %."],"tuzak":"Le Deogen peut répondre par une respiration lourde à moins de 1 m. Le Moroï peut maudire le joueur auquel il répond."},"buz":{"nasil":"La pièce du fantôme refroidit vite au début, puis d'environ 2 °C par minute. Seuls les fantômes avec cette preuve descendent sous 0 °C (minimum -10 °C).","ipucu":["Voir moins de 0 °C est une preuve ; les autres fantômes s'arrêtent à 1 °C.","Le thermomètre peut afficher jusqu'à 3 °C de trop (2 °C au niveau 3).","Sous 5 °C, le souffle du joueur devient visible."],"tuzak":"Une pièce froide seule n'est pas une preuve ; le souffle glacé du Hantu pendant les chasses non plus."}},"spiritSorular":[["Where are you?","Où es-tu ?"],["Are you here?","Es-tu là ?"],["Give us a sign","Fais-nous un signe"],["How old are you?","Quel âge as-tu ?"],["Are you male or female?","Es-tu un homme ou une femme ?"],["What do you want?","Que veux-tu ?"],["Are you close?","Es-tu près de nous ?"],["Can you speak?","Peux-tu parler ?"],["Is anyone here?","Il y a quelqu'un ?"]],"ekipman":[{"id":"emf","ad":"Lecteur EMF","fiyat":45,"max":2,"kanit":"emf","baslangic":true,"tur":"elektronik","aciklama":"Mesure le champ électromagnétique. Le niveau 5 est une preuve.","sv":[[0,0,"Sensibilité 1/3, portée 1,7 m"],[18,3000,"Sensibilité 2/3, 2 m, alerte sonore, 5 LED"],[46,4500,"Sensibilité 3/3, 3,5 m, écran, indicateur de direction et de distance, suit 3 points"]]},{"id":"dots","ad":"Projecteur D.O.T.S.","fiyat":65,"max":2,"kanit":"dots","baslangic":true,"tur":"elektronik","aciklama":"Projette une grille de points verts ; la silhouette du fantôme apparaît quand il la traverse.","sv":[[0,0,"Spot étroit de 5 m, posé au sol"],[27,3000,"Éclairage de zone de 2,5 m"],[49,3000,"Spot large de 7 m, balaie la zone"]]},{"id":"uv","ad":"Lampe UV","fiyat":35,"max":2,"kanit":"uv","baslangic":true,"tur":"isik","aciklama":"Rend visibles les empreintes de doigts et de pas.","sv":[[0,0,"Faisceau étroit, 5 s de charge"],[18,3000,"Bâton lumineux (glowstick) : 60 s, éclairage de zone"],[46,2000,"Faisceau large, 1,5 s de charge"]]},{"id":"kamera","ad":"Caméra vidéo","fiyat":50,"max":4,"kanit":"orb","baslangic":true,"tur":"elektronik","aciklama":"Les orbes ne sont visibles qu'à la caméra. Se fixe sur un trépied et se regarde depuis le camion.","sv":[[0,0,"Image 1/3, vision nocturne"],[27,3000,"Image 2/3, bonus vidéo +1 $"],[49,3000,"Image 3/3, bonus vidéo +2 $"]]},{"id":"defter","ad":"Livre d'écriture fantomatique","fiyat":40,"max":2,"kanit":"yazi","baslangic":true,"tur":"diger","aciklama":"Posez-le au sol ; le fantôme peut écrire dedans.","sv":[[0,0,"Chance d'écriture 1/3, 3 m"],[23,3000,"2/3, 4 m"],[55,3000,"3/3, 5 m"]]},{"id":"sb","ad":"Spirit Box","fiyat":50,"max":2,"kanit":"sb","baslangic":true,"tur":"elektronik","aciklama":"Balaye les fréquences radio pour entendre les réponses du fantôme.","sv":[[0,0,"Son et réponses 1/3, 3 m"],[23,3000,"2/3, 4 m, écran"],[46,3000,"3/3, 5 m, écran double fréquence"]]},{"id":"termo","ad":"Thermomètre","fiyat":30,"max":2,"kanit":"buz","baslangic":true,"tur":"diger","aciklama":"Mesure la température de la pièce. Moins de 0 °C est une preuve.","sv":[[0,0,"Précision et vitesse de mesure 1/3"],[27,3000,"2/3"],[65,3000,"3/3"]]},{"id":"fener","ad":"Lampe torche","fiyat":30,"max":4,"baslangic":true,"tur":"isik","aciklama":"Pour voir dans le noir. Clignote quand le fantôme est proche.","sv":[[0,0,"Luminosité 1/3, étroite"],[18,3000,"2/3, étroite"],[34,3000,"3/3, large"]]},{"id":"foto","ad":"Appareil photo","fiyat":40,"max":3,"tur":"elektronik","aciklama":"Rapporte de l'argent avec des photos de preuves, du fantôme et d'objets.","sv":[[2,0,"3 s entre deux photos"],[23,3000,"2 s, écran, bonus photo +1 $"],[55,5000,"1 s, bonus photo +2 $"]]},{"id":"hac","ad":"Crucifix","fiyat":30,"max":2,"tur":"koruma","aciklama":"Empêche une chasse qui démarre dans sa portée, et brûle.","sv":[[7,0,"3 m, 1 utilisation"],[34,4000,"4 m, 2 utilisations"],[80,20000,"5 m, 2 utilisations, empêche aussi une chasse maudite"]]},{"id":"tuz","ad":"Sel","fiyat":15,"max":3,"tur":"koruma","aciklama":"Se verse au sol ; si le fantôme marche dedans, il laisse des traces de pas.","sv":[[8,0,"2 utilisations"],[39,2500,"3 utilisations"],[65,5000,"3 utilisations, ralentit le fantôme 2 s pendant une chasse"]]},{"id":"parabolik","ad":"Micro parabolique","fiyat":50,"max":2,"tur":"elektronik","aciklama":"Capte les sons paranormaux lointains (cri de la Banshee, Myling).","sv":[[5,0,"20 m, large"],[32,3000,"30 m, écran"],[70,5000,"30 m, indicateur de direction et de distance"]]},{"id":"hareket","ad":"Détecteur de mouvement","fiyat":100,"max":4,"tur":"elektronik","aciklama":"Alerte par une lumière et un son quand le fantôme passe ; apparaît sur la carte du camion.","sv":[[3,0,"Forme en ligne, alerte lumineuse"],[42,2500,"Forme en ligne et étroite, lumière et son"],[70,8000,"Zone complète de 1,5 m, balayage"]]},{"id":"sessensor","ad":"Capteur sonore","fiyat":80,"max":4,"tur":"elektronik","aciklama":"Transmet au camion les sons de sa zone ; aide à trouver la pièce favorite.","sv":[[10,0,"5 et 10 m"],[32,3000,"5 / 10 / 15 m, taille réglée depuis le camion"],[52,1500,"Formes complète, large et latérale"]]},{"id":"kayit","ad":"Enregistreur","fiyat":30,"max":2,"tur":"elektronik","aciklama":"Enregistre les sons paranormaux et rapporte une récompense.","sv":[[4,0,"3 m"],[39,3000,"5 m, écran, bonus son +1 $"],[60,5000,"5 m, direction et distance, bonus son +2 $"]]},{"id":"ates","ad":"Bougie (Firelight)","fiyat":15,"max":4,"tur":"isik","aciklama":"Allumée, elle réduit la perte de santé mentale. L'Onryo l'éteint.","sv":[[12,0,"2 m, 5 min, réduit la perte de santé mentale de 33 %"],[37,3000,"10 min, 50 %, fonctionne sans la tenir"],[75,10000,"Permanent, 66 %, étanche, tout le contrat"]]},{"id":"cakmak","ad":"Briquet (Igniter)","fiyat":10,"max":4,"tur":"diger","aciklama":"Allume les bougies, les feux de camp et l'encens.","sv":[[12,0,"Allumettes : 10 utilisations, 10 s"],[37,500,"Briquet à gaz, 5 min"],[52,750,"Permanent, 10 min, étanche"]]},{"id":"tutsu","ad":"Encens (Incense)","fiyat":15,"max":4,"tur":"koruma","aciklama":"Hors chasse, il retarde la suivante (normalement 90 s) ; pendant une chasse, il aveugle le fantôme.","sv":[[14,0,"3 m, aveugle 5 s"],[37,3500,"4 m, aveugle + ralentit 5 s"],[80,15000,"5 m, permanent, aveugle + arrête 5 s"]]},{"id":"ilac","ad":"Médicaments","fiyat":20,"max":4,"tur":"koruma","aciklama":"Rendent de la santé mentale (la quantité dépend de la difficulté).","sv":[[14,0,"Se recharge en 20 s"],[39,2000,"Se recharge en 10 s"],[75,5000,"10 s, 10 s de vitesse de sprint"]]},{"id":"kafa","ad":"Équipement de tête","fiyat":60,"max":4,"tur":"elektronik","aciklama":"Se porte sur la tête. Selon le niveau : une caméra, une lampe ou une vision nocturne.","sv":[[13,0,"Caméra frontale, image en direct vers le camion"],[42,10000,"Lampe frontale"],[80,10000,"Lunettes de vision nocturne"]]},{"id":"tripod","ad":"Trépied","fiyat":null,"max":4,"tur":"diger","aciklama":"Stabilise la caméra vidéo ; les niveaux 2 et 3 se font pivoter depuis l'écran des caméras du camion.","sv":[[null,0,"Position fixe"],[null,5000,"Orientable depuis le camion"],[null,3000,"Orientable depuis le camion, plus large"]]}],"lanetli":[{"id":"ouija","ad":"Ouija","ikon":"ouija","ozet":"Vous posez des questions au fantôme et recevez des réponses ; chaque question coûte de la santé mentale.","nasil":"Posez la question à moins de 5 m, au même étage, micro activé. Dites \"Goodbye\" pour terminer.","bedel":"5 % / 20 % / 50 % selon la question. Si votre santé mentale ne suffit pas, la planche se brise et une chasse commence avec 1 s de répit.","tablo":[["5 %","Quel âge as-tu ? · Il y a combien de temps es-tu mort ? · Comment es-tu mort ? · Pourquoi es-tu ici ? · Que veux-tu ? · Comment va ma santé mentale ?"],["20 %","Combien de personnes sont dans la pièce ? · Sommes-nous seuls ? · Où est ton corps ? · Où es-tu mort ? · Es-tu là ? · Es-tu près de nous ?"],["50 %","Où es-tu ? · Quelle est ta pièce préférée ? · Où est ta pièce ?"],["Gratuit","Cache-cache (hide and seek) · Goodbye"]],"ipucu":["La question \"Où es-tu ?\" révèle la pièce favorite, mais coûte 50 %.","L'âge du Thayé augmente à mesure qu'il vieillit : demandez-lui son âge deux fois.","Dites toujours \"Goodbye\" en terminant."]},{"id":"muzik","ad":"Boîte à musique","ikon":"muzik","ozet":"Quand elle joue, le fantôme vient vers le son ; la santé mentale des joueurs proches baisse.","nasil":"Tenez-la et faites-la jouer. Si le fantôme est à moins de 5 m, il suit le son.","bedel":"Tous ceux à moins de 3 m perdent 2,6 % de santé mentale par seconde.","tablo":[["Elle se brise","Si le fantôme arrive à 1 m, si une chasse est en cours ou si la santé mentale du porteur tombe à 0 % → chasse avec 1 s de répit."]],"ipucu":["Un moyen rapide de trouver la pièce favorite.","Avec un Yokai, la portée est divisée par deux."]},{"id":"tarot","ad":"Cartes de tarot","ikon":"tarot","ozet":"Un paquet de 10 cartes ; chaque carte a un effet différent.","nasil":"Prenez le paquet et tirez les cartes une par une.","bedel":"Selon la carte. Le Pendu vous tue sur le coup.","tablo":[["Le Soleil","La santé mentale passe à 100 %."],["La Lune","La santé mentale passe à 0 %."],["La Roue de la Fortune","+25 % ou -25 % de santé mentale."],["Le Pendu","Tue celui qui la tire."],["La Mort","Déclenche une chasse maudite."],["La Grande Prêtresse","Ressuscite un coéquipier mort (ou se garde pour la prochaine mort)."],["La Tour","Le fantôme fait une interaction (non vérifié par le wiki)."],["Le Diable","Déclenche un événement fantôme (non vérifié par le wiki)."],["L'Ermite","Retient le fantôme dans sa pièce un moment (non vérifié par le wiki)."],["Le Fou","Ne fait rien et se déguise en une autre carte (non vérifié par le wiki)."]],"ipucu":["Quand la santé mentale est basse, espérer Le Soleil est tentant, mais le risque du Pendu est toujours là.","Les probabilités des cartes ne sont pas vérifiées sur le wiki."]},{"id":"cember","ad":"Cercle d'invocation","ikon":"cember","ozet":"Allumer les bougies invoque le fantôme au centre du cercle, puis une chasse commence.","nasil":"Allumez une à une les 5 bougies du cercle avec un briquet.","bedel":"Chaque bougie coûte 16 % de santé mentale à tous ceux à moins de 3 m.","tablo":[["Dernière bougie","Le fantôme apparaît dans le cercle (occasion de photo), puis une chasse maudite commence."]],"ipucu":["Choisissez une cachette à l'avance.","Utile pour voir le fantôme et pour l'objectif \"photo du fantôme\"."]},{"id":"ayna","ad":"Miroir hanté","ikon":"ayna","ozet":"Regarder dedans montre la pièce favorite.","nasil":"Prenez-le et regardez ; le miroir montre la pièce du fantôme.","bedel":"7,5 % par seconde pendant qu'on regarde, au moins 20 %. Si la santé mentale tombe à 0 %, le miroir se brise et une chasse maudite commence.","tablo":[],"ipucu":["Le moyen le plus rapide de trouver la pièce favorite.","Jetez un coup d'œil rapide et rangez-le aussitôt."]},{"id":"vudu","ad":"Poupée vaudou","ikon":"vudu","ozet":"Chaque aiguille force le fantôme à interagir.","nasil":"Utilisez la poupée ; une aiguille au hasard s'enfonce.","bedel":"5 % par aiguille ; l'aiguille du cœur coûte 10 % et déclenche une chasse maudite.","tablo":[],"ipucu":["Permet de chercher rapidement les preuves EMF 5 ou empreintes.","Avec Les Jumeaux, certaines aiguilles ne provoquent aucune interaction."]},{"id":"pence","ad":"Patte de singe","ikon":"pence","ozet":"Vous faites des vœux ; chaque vœu a un prix.","nasil":"Prononcez le vœu à voix haute, micro activé.","bedel":"Selon le vœu.","tablo":[["I wish for sanity","La santé mentale passe à 50 % ; pour le reste du contrat, la perte dans le noir est ×1,5."],["I wish to trap the ghost","Le fantôme ne se promène plus pendant un moment, puis une chasse commence."],["I wish for life","Ressuscite un coéquipier mort ; 50 % de chances que vous mouriez."],["I wish to be safe","Pendant les chasses, le fantôme entend les voix et l'électronique de partout."],["I wish for knowledge","Raye dans votre journal une preuve que le fantôme N'A PAS (pour vous seul)."],["Vœux de météo","Pluie, brouillard, neige, lever du soleil, ciel dégagé : la météo change, 25 % de santé mentale."]],"ipucu":["Le vœu de connaissance est l'option la plus sûre pour réduire les preuves possibles.","Les morts ne peuvent pas utiliser la patte."]}],"lanetliKural":["Utiliser un objet maudit met fin à la phase de préparation.","Les chasses maudites ignorent la santé mentale, l'encens, la phase de préparation et le délai entre chasses.","La Poupée vaudou (première aiguille), briser la Boîte à musique, le Tarot et le Miroir ajoutent +20 s à toutes les chasses, une fois par contrat.","En Amateur, Intermédiaire, Professionnel, Cauchemar et Apocalypse I, 1 objet maudit apparaît par contrat. Aucun en Entraînement, Folie ou Apocalypse II/III.","Un crucifix de niveau 3 non utilisé empêche une chasse maudite (il consomme ses deux charges)."],"haritalar":[{"id":"tanglewood","ad":"6 Tanglewood Drive","boyut":"kucuk","seviye":1,"kat":"Sous-sol + rez-de-chaussée","oda":12,"sigorta":"Garage, sous-sol","saklanma":6,"not":"Maison de plain-pied avec un sous-sol d'une seule pièce. Le casier du garage et le placard de l'entrée près de la chambre de Nancy ne peuvent pas être bloqués avec des objets.","lanet":["Sous-sol","Salon","Accueil","Chambre","Sous-sol","Chambre de Nancy","Garage"]},{"id":"ridgeview","ad":"10 Ridgeview Court","boyut":"kucuk","seviye":2,"kat":"Sous-sol + rez-de-chaussée + étage","oda":16,"sigorta":"Sous-sol (2), garage","saklanma":10,"not":"Les deux casiers du garage et les trois du couloir de l'étage sont sûrs et ne peuvent pas être bloqués avec des objets.","lanet":["Buanderie","Accueil","Rez-de-chaussée","Chambre de la fille","Sous-sol","Couloir","Chambre du garçon"]},{"id":"edgefield","ad":"42 Edgefield Road","boyut":"kucuk","seviye":2,"kat":"Sous-sol + rez-de-chaussée + étage","oda":16,"sigorta":"Garage, sous-sol","saklanma":8,"not":"À l'étage, 6 chambres donnent sur un seul couloir. Elle est refaite avec la mise à jour du 8 décembre 2026 : le plan reste le même ; l'apparence et les interactions changent.","lanet":["Buanderie","Couloir","Couloir","Salon","Sous-sol","Grande chambre bleue","Chambre orange"]},{"id":"grafton","ad":"Grafton Farmhouse","boyut":"kucuk","seviye":4,"kat":"Rez-de-chaussée + étage + grenier","oda":14,"sigorta":"Buanderie, couloir de l'étage","saklanma":9,"not":"La bibliothèque et le bureau sont au rez-de-chaussée ; le grenier est une seule pièce. Toutes les cachettes peuvent être bloquées avec des objets.","lanet":["Grenier","Bibliothèque","Chambre principale","Chambre à lits jumeaux","Chambre d'enfant","Bureau","Salle à manger"]},{"id":"nells","ad":"Nell's Diner","boyut":"kucuk","seviye":5,"kat":"Un seul niveau","oda":13,"sigorta":"Couloir du personnel, placard du concierge, extérieur","saklanma":6,"not":"Un côté clients et un côté personnel. 3 portes extérieures. Les deux cachettes derrière le comptoir sont sûres.","lanet":["Placard du concierge","Comptoir","Salle de pause","Bureau du gérant","Toilettes des hommes","Salle","Cuisine"]},{"id":"willow","ad":"13 Willow Street","boyut":"kucuk","seviye":6,"kat":"Sous-sol + rez-de-chaussée","oda":10,"sigorta":"Buanderie du sous-sol, salle de sport","saklanma":8,"not":"Le sous-sol se divise en bar, salon et buanderie.","lanet":["Salon du sous-sol","Bar du sous-sol","Salle de sport","Salon","Cuisine","Chambre principale","Studio"]},{"id":"woodwind","ad":"Camp Woodwind","boyut":"kucuk","seviye":13,"kat":"Zone ouverte","oda":11,"sigorta":"Tente-réfectoire","saklanma":7,"not":"Des tentes autour d'un feu de camp. La majeure partie de la carte est en extérieur et les cachettes sont dehors.","lanet":["Tente de jeu","Extérieur","Extérieur","Tente jaune","Tente-réfectoire","Espace enfants","Extérieur"]},{"id":"bleasdale","ad":"Bleasdale Farmhouse","boyut":"orta","seviye":4,"kat":"Rez-de-chaussée + étage + grenier","oda":20,"sigorta":"Couloir du grenier, buanderie, porche du jardin","saklanma":10,"not":"Grande ferme dans les bois avec 2 portes extérieures. Salon de thé, salle des trophées, bureau.","lanet":["Salon","Chambre du grenier","Salle des trophées","Salon de thé","Buanderie","Chambre principale","Bureau"]},{"id":"maple","ad":"Maple Lodge Campsite","boyut":"orta","seviye":13,"kat":"Camping + chalet à deux niveaux","oda":28,"sigorta":"Générateur (5 emplacements possibles)","saklanma":15,"not":"Il y a un générateur à la place du disjoncteur. Tentes, toilettes, accueil, ponton. 4 portes extérieures.","lanet":["Placard du concierge","Aire de pique-nique","Accueil","Extérieur","Cuisine du chalet","Extérieur","Réserve du personnel"]},{"id":"prison","ad":"Prison","boyut":"orta","seviye":11,"kat":"Rez-de-chaussée + étage","oda":29,"sigorta":"Bureau du directeur, bureau du chef de la sécurité, extérieur, sécurité des visiteurs","saklanma":4,"not":"Les blocs de cellules A et B longent le couloir principal. Très peu de cachettes (4). Sa version restreinte a 2 sections et compte comme petite carte.","lanet":["Accueil","Accueil","Accueil","Accueil","Accueil","Accueil","Accueil"]},{"id":"pointhope","ad":"Point Hope","boyut":"orta","seviye":15,"kat":"Phare de 10 étages","oda":13,"sigorta":"Séjour au 1er étage, cuisine au 2e, salle de jeux au 4e, couloir au 6e","saklanma":11,"not":"En général une pièce par étage, l'escalier traverse tous les étages. Au sommet, la salle de la lanterne et le balcon. Sa version restreinte compte comme petite carte.","lanet":["Salle de jeux","?","?","Chambre principale","Salle de bain","Chambre d'enfant","Local technique"]},{"id":"brownstone","ad":"Brownstone High School","boyut":"buyuk","seviye":8,"kat":"Rez-de-chaussée + étage","oda":58,"sigorta":"Réserve 1, réserve 2, couloir principal du 1er étage, extérieur","saklanma":21,"not":"Hall, cafétéria, bibliothèque, terrain de basket, vestiaires. Sa version restreinte a 5 sections et compte comme carte moyenne.","lanet":["Hall","Hall","Hall","Hall","Couloir principal du 1er étage","Couloir principal du 1er étage","Hall"]},{"id":"sunny","ad":"Sunny Meadows","boyut":"buyuk","seviye":17,"kat":"Sous-sol + rez-de-chaussée","oda":69,"sigorta":"Entrée (2), chaufferie, cour, buanderie, couloir du sous-sol","saklanma":26,"not":"Un hôpital psychiatrique : ailes des femmes et des hommes, cour, chapelle et morgue au sous-sol. 70 portes. Sa version restreinte a 5 sections et compte comme carte moyenne.","lanet":["Chapelle","Chapelle","Chapelle","Chapelle","Chapelle","Chapelle","Chapelle"]}],"haritaBoyut":{"kucuk":{"ad":"Petite","av":[15,20,30],"olum":15,"isik":10,"karanlik":[0.09,0.12],"raiju":6},"orta":{"ad":"Intermédiaire","av":[30,40,50],"olum":20,"isik":9,"karanlik":[0.05,0.08],"raiju":8},"buyuk":{"ad":"Grande","av":[40,50,60],"olum":25,"isik":8,"karanlik":[0.03,0.05],"raiju":10}},"kisitli":[["Prison Restricted","kucuk","2 épisodes"],["Point Hope Restricted","kucuk","1 épisodes"],["Brownstone High School Restricted","orta","5 épisodes"],["Sunny Meadows Restricted","orta","5 sections ; la même ne revient jamais deux fois de suite"]],"zorlukSutun":["Entraînement","Amateur","Intermédiaire","Professionnel","Cauchemar","Folie","Apocalypse I","Apocalypse II","Apocalypse III"],"zorlukKanit":[3,3,3,3,2,1,2,1,0],"zorlukGrace":[5,5,4,3,2,2,2,2,0],"zorlukAvUzun":[0,0,1,2,2,2,2,2,2],"zorlukHazirlik":[300,300,120,0,0,0,0,0,0],"zorlukIlac":[40,40,35,30,25,20,20,5,0],"zorlukKat":[0,1,2,3,4,6,6,10,15],"zorlukTablo":[["Niveau de déblocage","0","0","10","20","30","40","50","50","50"],["Multiplicateur de récompense","x0","x1","x2","x3","x4","x6","x6","x10","x15"],["Santé mentale de départ","100 %","100 %","100 %","100 %","100 %","75 %","75 %","50 %","0 %"],["Vitesse de perte de santé mentale","50 %","100 %","150 %","200 %","200 %","200 %","200 %","200 %","200 %"],["Santé mentale rendue par les médicaments","40 %","40 %","35 %","30 %","25 %","20 %","20 %","5 %","0 %"],["Preuves affichées","3","3","3","3","2","1","2","1","0"],["Temps de préparation","5 min","5 min","2 min","Aucun","Aucun","Aucun","Aucun","Aucun","Aucun"],["Durée de la chasse","Court","Court","Intermédiaire","Long","Long","Long","Long","Long","Long"],["Répit en début de chasse","5 s","5 s","4 s","3 s","2 s","2 s","2 s","2 s","0 s"],["Une mort prolonge la chasse","Non","Non","Non","Non","Faible","Faible","Élevé","Élevé","Élevé"],["Vitesse du fantôme","100 %","100 %","100 %","100 %","100 %","100 %","150 %","150 %","150 %"],["Vitesse du joueur","100 %","100 %","100 %","100 %","100 %","100 %","100 %","75 %","50 %"],["Sprint","Oui","Oui","Oui","Oui","Oui","Oui","Aucun","Aucun","Aucun"],["Lampe torche","Oui","Oui","Oui","Oui","Oui","Oui","Oui","Oui","Aucun"],["Activité","Élevée","Élevée","Intermédiaire","Faible","Faible","Faible","Faible","Faible","Faible"],["Fréquence des événements","Faible","Faible","Intermédiaire","Intermédiaire","Élevée","Élevée","Faible","Faible","Faible"],["Errance","Faible","Intermédiaire","Intermédiaire","Élevée","Élevée","Élevée","Élevée","Élevée","Élevée"],["La pièce favorite change","Non","Non","Non","Faible","Intermédiaire","Élevé","Élevé","Élevé","Élevé"],["Durée des empreintes","Infinie","120 s","120 s","120 s","120 s","60 s","60 s","60 s","15 s"],["Portes ouvertes au départ","Aucun","Aucun","Faible","Intermédiaire","Élevé","Élevé","Élevé","Élevé","Élevé"],["Cachettes","Très nombreuses","Très nombreuses","Nombreuses","Intermédiaire","Faible","Faible","Aucun","Aucun","Aucun"],["Disjoncteur au départ","Allumé","Allumé","Éteint","Éteint","Éteint","Éteint","Allumé","En panne","En panne"],["Disjoncteur visible sur la carte","Oui","Oui","Oui","Oui","Aucun","Aucun","Aucun","Aucun","Aucun"],["Moniteur de santé mentale","Oui","Oui","Oui","Oui","Aucun","Aucun","Oui","Aucun","Aucun"],["Objets maudits","0","1","1","1","1","0","1","0","0"]],"ozelAyar":[["Santé mentale de départ","0 %, 25, 50, 75, 100"],["Vitesse de perte de santé mentale","0 %, 50, 100, 150, 200 (0 = pas de perte passive)"],["Quantité rendue par les médicaments","12 options de 0 % à 100 %"],["Sprint","Désactivé, activé, infini"],["Vitesse du joueur","50 %–150"],["Preuves affichées","0–3"],["Vitesse du fantôme","50 %–150"],["Durée de la chasse","Faible, moyenne, élevée"],["Répit en début de chasse","0–5 s"],["Une mort prolonge la chasse","Désactivé, court, moyen, long"],["Chance d'empreintes","25 %, 50, 75, 100"],["Durée des empreintes","15 s – infini"],["Temps de préparation","0, 30, 60, 120, 180, 240, 300 s"],["Météo","Aléatoire ou l'une des 7 météos (sans Lune de sang)"],["Disjoncteur","En panne, éteint, allumé"],["Objets maudits","0–7, aléatoire ou choisi"],["Fantôme amical","Personne ne meurt, pas de chasse, pas de récompense"],["Choix du fantôme","Aléatoire ou choisi (choisi = pas de récompense)"]],"challenge":[["Lights out!","6 Tanglewood","Pas de lampes torches, courant en panne, bougies, Boîte à musique."],["Speed Demons","Maple Lodge","Vous et le fantôme 50 % plus rapides, fantôme plus actif, Patte de singe."],["Detectives only","42 Edgefield","Pas de preuves, équipement niveau 1, Ouija."],["Hide and Seek: Seeker","Brownstone","Fantôme amical, pas de perte de santé mentale, équipement niveau 3."],["Hide and Seek: Hide!","Point Hope","Santé mentale de départ 0 %, pas de médicaments, 60 s de préparation, beaucoup de cachettes, les morts prolongent les chasses."],["Frostbitten","Camp Woodwind","Neige ; vous et le fantôme 25 % plus lents, courant en panne, médicaments à 100 %."],["Do as I Command","Sunny Meadows","Les 7 objets maudits, équipement niveau 3."],["Tortoise and the Hare: Hare","Bleasdale","Vous 25 % plus rapide, le fantôme à mi-vitesse, niveau 1."],["Tortoise and the Hare: Tortoise","Grafton","Vous 25 % plus lent, le fantôme 50 % plus rapide, niveau 2."],["Gotta Go Fast!","Prison","Santé mentale de départ 0 %, pas de médicaments, vous et le fantôme 25 % plus rapides, pas de cachettes, courant en panne."],["Sanity Survival","10 Ridgeview","Santé mentale de départ 75 %, pas de médicaments, 2 preuves, courant en panne, Cartes de tarot et Poupée vaudou."],["Speedrun!","6 Tanglewood","Vous 50 % plus rapide, courant allumé, 7 objets maudits au hasard, niveau 3."],["Survival of the Fittest","42 Edgefield","Santé mentale de départ 0 %, pas de médicaments, pas de preuves, Patte de singe."],["Primitive","10 Ridgeview","Pas d'électronique sauf le thermomètre et l'UV, courant en panne, 5 min de préparation, Ouija."],["Vulnerable","13 Willow","Pas de cachettes ; pas de crucifix, d'encens ni de médicaments ; Poupée vaudou."],["Missed delivery","Brownstone","Une partie de votre équipement habituel manque."],["Audio only","Bleasdale","Équipement audio au lieu des caméras, 5 min de préparation, courant allumé, Boîte à musique."],["Technophilia","Bleasdale","Électronique uniquement ; pas de crucifix, bougies, livre, briquet, encens ni sel ; Cartes de tarot."],["No Evidence","Grafton","Pas de preuves, Miroir hanté."],["The Apocalypse Draws Near","Sunny Meadows Restricted","Règles d'Apocalypse III (joueur à vitesse normale), fantôme 50 % plus rapide, forte pluie."],["Slow and Steady","Camp Woodwind","Fantôme à mi-vitesse, forte pluie, santé mentale de départ 0 %, pas de médicaments, pas de cachettes."],["Paranormal Paparazzi","Point Hope","2 min de préparation, pas de médicaments ni de thermomètre, Patte de singe."],["Hide and seek: Extreme","Camp Woodwind","Santé mentale de départ 0 %, pas de médicaments, pas de lampes torches, fantôme 50 % plus rapide, 60 s de préparation, Patte de singe."],["Glow in the Dark","42 Edgefield","Courant en panne, une partie de l'équipement manque."],["Deja Vu","6 Tanglewood","Pas de sprint, fantôme 25 % plus lent, pluie légère, pas de cachettes, Ouija."],["Tag! You're it!","Brownstone","Santé mentale de départ 0 %, pas de médicaments, vous 50 % plus rapide, le fantôme peut tuer dès la 1re seconde de la chasse."]],"gorevler":[[25,"Photographiez un lecteur EMF qui affiche une valeur (EMF 2+).","EMF + Appareil photo"],[25,"Photographiez le fantôme (pendant un événement, une chasse ou en silhouette dans le D.O.T.S.).","Appareil photo"],[25,"Filmez le fantôme (pendant un événement, une chasse ou en silhouette dans le D.O.T.S.).","Caméra vidéo"],[25,"Prenez 3 photos uniques avec l'appareil photo.","Appareil photo"],[25,"Enregistrez 3 vidéos uniques avec la caméra vidéo.","Caméra vidéo"],[25,"Enregistrez 2 sons paranormaux uniques avec l'enregistreur.","Enregistreur"],[25,"Faites déclencher par le fantôme un détecteur de mouvement que vous avez posé.","Détecteur de mouvement"],[25,"Faites empêcher une chasse par un crucifix.","Crucifix"],[25,"Quelqu'un de l'équipe doit assister à un événement du fantôme.","Aucun"],[25,"L'équipe doit échapper à une chasse : quelqu'un entre dans la ligne de vue du fantôme et personne ne meurt.","Aucun"],[25,"Faites descendre la santé mentale moyenne de l'équipe à 25 % ou moins.","Aucun"],[25,"Entendez un son paranormal avec le micro parabolique.","Micro parabolique"],[30,"Allumez de l'encens près du fantôme.","Encens + briquet"],[30,"Aveuglez le fantôme avec de l'encens pendant qu'il poursuit quelqu'un.","Encens + briquet"],[30,"Faites éteindre une bougie allumée (Firelight) par le fantôme.","Bougie + briquet"]],"medya":{"foto":[["Fantôme · Fantôme d'ombre · Fantôme translucide",15,3],["Forme de brume (mist)",15,null],["Fantôme dans le D.O.T.S. · Crucifix brûlé · Écriture fantomatique · Empreinte d'Obake",10,2],["EMF 5 · Températures glaciales",10,null],["Cadavre · Eau sale · Empreinte digitale · Empreinte de pas · Objet flottant",5,1],["Os · Valeur EMF (2–4) · N'importe quel objet maudit",5,null]],"video":[["Fantôme en chasse · Métamorphose de l'Obake",20,5],["Fantôme · Fantôme d'ombre · Fantôme translucide",15,3],["Forme de brume (mist)",15,null],["Fantôme dans le D.O.T.S. · Crucifix brûlé · Sel piétiné · Écriture fantomatique · Lumière qui clignote · Ampoule qui éclate",10,2],["Orbes fantomatiques",10,null],["Porte qui bouge · Interaction · Objet lancé · Interrupteur · Disjoncteur · Détecteur de mouvement · Feu éteint · Interaction avec le feu · Musique déformée (radio) · Fauteuil à bascule · Cadavre · Crucifix mural/de chapelle",5,1],["Ouija",5,null]],"ses":[["Fantôme en chasse",20,5],["Événement fantôme · Forme de brume",15,3],["Cri de la Banshee · Respiration du Deogen · Réponse de la Spirit Box · Crucifix brûlé · EMF 5 · Écriture fantomatique",10,2],["Gémissement · Rire · Parole · Chuchotement · Jouet possédé · Musique déformée · Feu éteint · Boîte à musique · Ouija",5,1]]},"olaylar":[["Marche vers vous","Il apparaît et marche vers vous ; les lumières de la pièce s'éteignent. 5–10 s."],["Chante","Il reste immobile et chante. Jusqu'à 16 s."],["Lumières","Les lumières s'éteignent, deviennent rouges ou éclatent. 2–5 s."],["Brume","Le fantôme est invisible ; une brume grise flotte vers vous. 5–10 s."],["Apparaît dans la pièce","Apparaît un instant pendant que vous êtes dans sa pièce. Jusqu'à 3 s."]],"rutbe":[[0,"Stagiaire"],[1,"Recrue"],[2,"Enquêteur"],[3,"Détective privé"],[4,"Inspecteur"],[5,"Technicien"],[6,"Spécialiste"],[7,"Analyste"],[8,"Agent"],[9,"Opérateur"],[10,"Commissaire"]]};for(var k in T)PH[k]=T[k];})(typeof window!=="undefined"?window:globalThis);

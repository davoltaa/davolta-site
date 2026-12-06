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

;(function(g){var PH=g.PH;var T={"kanitDetay":{"emf":{"nasil":"ゴーストが何かに触れたり投げたり、姿を現したりすると、その場所にEMF反応が残る。EMF5が証拠のゴーストなら、その反応の1/3が5になる。","ipucu":["EMF2〜4はどのゴーストでも出る。証拠になるのは5だけ。","リーダーは物、ドア、照明スイッチの近くに置こう。","範囲：ティア1 1.7 m · ティア2 2 m · ティア3 3.5 m（3か所を追跡）。"],"tuzak":"レイスのテレポート、ファントムの歩行、ブレーカーの操作でもEMFは出る。ただしレベル5でなければ証拠ではない。"},"dots":{"nasil":"ゴーストがうろつくとき、3回に1回は6秒間D.O.T.S.に映る。緑の点の中をシルエットのように歩く。","ipucu":["プロジェクターはお気に入りの部屋か出入口に置こう。","カメラにしか映らないこともあるので、ビデオカメラも向けておこう。","御霊は部屋が空のとき、カメラ越しにしか見せない。"],"tuzak":"すぐ消えるので目を離さないこと。御霊のテストでは部屋から出よう。"},"uv":{"nasil":"ゴーストがドア、照明スイッチ、窓に触れると指紋や手形が、塩を踏むと足跡が残る。UVライトで見える。","ipucu":["標準難易度では、ゴーストは触れたところすべてに跡を残す。","跡は2分で消える（インサニティと Apocalypse では1分）。","塩をまくと足跡を見つけやすい。"],"tuzak":"化け狐の指紋は出にくく、早く消える。6本指の指紋は化け狐の印。"},"orb":{"nasil":"お気に入りの部屋のランダムな場所に漂う小さな光の粒。カメラ（ビデオカメラ、トラックのモニター、ヘッドギアのカメラ）でしか見えない。","ipucu":["カメラを部屋全体が映る角度に向け、ナイトビジョンをオンにしよう。","お気に入りの部屋が変わると、オーブも移動する。"],"tuzak":"ミミックは必ずオーブを残す。オーブを見たからといってミミックを除外しないこと！"},"yazi":{"nasil":"ノートをゴーストの近くに置く。ゴーストが気づくと何かを書くか描く。","ipucu":["書く確率：ティア1 51% · レベル2 67% · レベル3 76%.","失敗すると45〜89秒待つ。","ハント中は絶対に書かない。シェードは部屋が空のときだけ書く。"],"tuzak":"ゴーストはノートを投げることがある。投げても筆記には数えない。"},"sb":{"nasil":"ゴースト部屋で明かりを消してスピリットボックスをオンにし、質問する。返事は声と画面のサインで届く。","ipucu":["同じ部屋でゴーストの近くにいること（ティア1 3 m、2 4 m、3 5 m）。","明かりを消す（停電中なら問題なし）。","ゴーストの半分は1人きりのプレイヤーにしか答えない。トラックのホワイトボードに書かれる。","質問ごとの返事の確率：60% / 70% / 80%。"],"tuzak":"デオヘンは1 m以内なら荒い息で答えることがある。モーロイは答えたプレイヤーを呪うことがある。"},"buz":{"nasil":"ゴースト部屋は最初急速に冷え、その後1分に約2°Cずつ下がる。0°C未満になるのはこの証拠を持つゴーストだけ（最低-10°C）。","ipucu":["0°C未満なら証拠。他のゴーストは1°Cで止まる。","温度計は最大3°C高く表示されることがある（ティア3では2°C）。","5°C未満でプレイヤーの息が白くなる。"],"tuzak":"寒い部屋だけでは証拠にならない。ハント中のハントゥの白い息も証拠ではない。"}},"spiritSorular":[["Where are you?","どこにいるの？"],["Are you here?","そこにいるの？"],["Give us a sign","何か合図をして"],["How old are you?","何歳？"],["Are you male or female?","男性？女性？"],["What do you want?","何が望み？"],["Are you close?","近くにいるの？"],["Can you speak?","話せる？"],["Is anyone here?","誰かいるの？"]],"ekipman":[{"id":"emf","ad":"EMFリーダー","fiyat":45,"max":2,"kanit":"emf","baslangic":true,"tur":"elektronik","aciklama":"電磁場を測る。レベル5が証拠。","sv":[[0,0,"感度1/3、範囲1.7 m"],[18,3000,"感度2/3、2 m、警告音、LED5個"],[46,4500,"感度3/3、3.5 m、画面、方向と距離の表示、3点を追跡"]]},{"id":"dots","ad":"D.O.T.S.プロジェクター","fiyat":65,"max":2,"kanit":"dots","baslangic":true,"tur":"elektronik","aciklama":"緑の点のグリッドを投影し、ゴーストが通るとシルエットが見える。","sv":[[0,0,"5 mの細いスポット、床に置く"],[27,3000,"2.5 mのエリアライト"],[49,3000,"7 mの広いスポット、首振りで照らす"]]},{"id":"uv","ad":"UVライト","fiyat":35,"max":2,"kanit":"uv","baslangic":true,"tur":"isik","aciklama":"指紋と足跡を見えるようにする。","sv":[[0,0,"細い光、チャージ5秒"],[18,3000,"折って光るスティック（glowstick）：60秒、エリアライト"],[46,2000,"広い光、チャージ1.5秒"]]},{"id":"kamera","ad":"ビデオカメラ","fiyat":50,"max":4,"kanit":"orb","baslangic":true,"tur":"elektronik","aciklama":"ゴーストオーブはカメラでしか見えない。三脚に付けられ、トラックから見られる。","sv":[[0,0,"画質1/3、暗視"],[27,3000,"画質2/3、動画ボーナス+$1"],[49,3000,"画質3/3、動画ボーナス+$2"]]},{"id":"defter","ad":"ゴーストライティングブック","fiyat":40,"max":2,"kanit":"yazi","baslangic":true,"tur":"diger","aciklama":"床に置くと、ゴーストが書き込むことがある。","sv":[[0,0,"書く確率1/3、3 m"],[23,3000,"2/3, 4 m"],[55,3000,"3/3, 5 m"]]},{"id":"sb","ad":"スピリットボックス","fiyat":50,"max":2,"kanit":"sb","baslangic":true,"tur":"elektronik","aciklama":"無線の周波数をスキャンし、ゴーストの返事が聞こえるようにする。","sv":[[0,0,"音声と返事1/3、3 m"],[23,3000,"2/3、4 m、画面"],[46,3000,"3/3、5 m、2周波数の画面"]]},{"id":"termo","ad":"温度計","fiyat":30,"max":2,"kanit":"buz","baslangic":true,"tur":"diger","aciklama":"部屋の温度を測る。0°C未満が証拠。","sv":[[0,0,"精度と測定速度1/3"],[27,3000,"2/3"],[65,3000,"3/3"]]},{"id":"fener","ad":"懐中電灯","fiyat":30,"max":4,"baslangic":true,"tur":"isik","aciklama":"暗闇で見るため。ゴーストが近いとちらつく。","sv":[[0,0,"明るさ1/3、狭い"],[18,3000,"2/3、狭い"],[34,3000,"3/3、広い"]]},{"id":"foto","ad":"写真カメラ","fiyat":40,"max":3,"tur":"elektronik","aciklama":"証拠、ゴースト、物の写真を撮るとお金になる。","sv":[[2,0,"撮影間隔3秒"],[23,3000,"2秒、画面、写真ボーナス+$1"],[55,5000,"1秒、写真ボーナス+$2"]]},{"id":"hac","ad":"十字架","fiyat":30,"max":2,"tur":"koruma","aciklama":"範囲内で始まるハントを防ぎ、燃える。","sv":[[7,0,"3 m、1回使用"],[34,4000,"4 m、2回使用"],[80,20000,"5 m、2回使用、呪いのハントも1回防ぐ"]]},{"id":"tuz","ad":"塩","fiyat":15,"max":3,"tur":"koruma","aciklama":"床にまく。ゴーストが踏むと足跡が残る。","sv":[[8,0,"2回使用"],[39,2500,"3回使用"],[65,5000,"3回使用、ハント中のゴーストを2秒減速"]]},{"id":"parabolik","ad":"パラボラマイク","fiyat":50,"max":2,"tur":"elektronik","aciklama":"遠くの超常音を拾う（バンシーの悲鳴、マイリング）。","sv":[[5,0,"20 m、広い"],[32,3000,"30 m、画面"],[70,5000,"30 m、方向と距離の表示"]]},{"id":"hareket","ad":"モーションセンサー","fiyat":100,"max":4,"tur":"elektronik","aciklama":"ゴーストが通ると光と音で知らせる。トラックのマップにも表示される。","sv":[[3,0,"ライン型、光で警告"],[42,2500,"ライン型と細型、光と音"],[70,8000,"1.5 mの全エリア、スキャン"]]},{"id":"sessensor","ad":"サウンドセンサー","fiyat":80,"max":4,"tur":"elektronik","aciklama":"範囲内の音をトラックに送る。お気に入り部屋を探すのに役立つ。","sv":[[10,0,"5 mと10 m"],[32,3000,"5 / 10 / 15 m、大きさはトラックで設定"],[52,1500,"全体・広い・横の形"]]},{"id":"kayit","ad":"サウンドレコーダー","fiyat":30,"max":2,"tur":"elektronik","aciklama":"超常音を録音すると報酬がもらえる。","sv":[[4,0,"3 m"],[39,3000,"5 m、画面、音声ボーナス+$1"],[60,5000,"5 m、方向と距離、音声ボーナス+$2"]]},{"id":"ates","ad":"キャンドル (Firelight)","fiyat":15,"max":4,"tur":"isik","aciklama":"火がついている間、正気度の減少を抑える。怨霊は火を吹き消す。","sv":[[12,0,"2 m、5分、正気度の減少を33%抑える"],[37,3000,"10分、50%、持たなくても効く"],[75,10000,"永続、66%、防水、契約中ずっと"]]},{"id":"cakmak","ad":"点火器 (Igniter)","fiyat":10,"max":4,"tur":"diger","aciklama":"ろうそく、キャンドル、浄化香に火をつける。","sv":[[12,0,"マッチ：10回使用、10秒"],[37,500,"ガスライター、5分"],[52,750,"永続、10分、防水"]]},{"id":"tutsu","ad":"浄化香 (Incense)","fiyat":15,"max":4,"tur":"koruma","aciklama":"ハント外では次のハントを遅らせる（通常90秒）。ハント中はゴーストの目をくらませる。","sv":[[14,0,"3 m、5秒目くらまし"],[37,3500,"4 m、目くらまし＋5秒減速"],[80,15000,"5 m、永続、目くらまし＋5秒停止"]]},{"id":"ilac","ad":"正気度回復薬","fiyat":20,"max":4,"tur":"koruma","aciklama":"正気度を回復する（量は難易度による）。","sv":[[14,0,"20秒で回復"],[39,2000,"10秒で回復"],[75,5000,"10秒、10秒間ダッシュ速度"]]},{"id":"kafa","ad":"ヘッドギア","fiyat":60,"max":4,"tur":"elektronik","aciklama":"頭に装着する。ティアによってカメラ、ライト、暗視ゴーグルになる。","sv":[[13,0,"ヘッドカメラ、トラックにライブ映像"],[42,10000,"ヘッドライト"],[80,10000,"暗視ゴーグル"]]},{"id":"tripod","ad":"三脚","fiyat":null,"max":4,"tur":"diger","aciklama":"ビデオカメラを固定する。ティア2と3はトラックのカメラモニターから回転できる。","sv":[[null,0,"固定位置"],[null,5000,"トラックから回転できる"],[null,3000,"トラックから回転できる、より広い"]]}],"lanetli":[{"id":"ouija","ad":"ウィジャボード","ikon":"ouija","ozet":"ゴーストに質問して答えをもらう。質問ごとに正気度を消費する。","nasil":"5 m以内、同じ階で、マイクをオンにして質問する。終えるときは\"Goodbye\"と言う。","bedel":"質問により5% / 20% / 50%。正気度が足りないとボードが壊れ、猶予1秒のハントが始まる。","tablo":[["5%","何歳？ · 何年前に死んだ？ · どうやって死んだ？ · なぜここにいる？ · 何が望み？ · 私の正気度は？"],["20%","部屋に何人いる？ · 私たちだけ？ · 遺体はどこ？ · どこで死んだ？ · そこにいるの？ · 近くにいるの？"],["50%","どこにいるの？ · お気に入りの部屋はどこ？ · あなたの部屋はどこ？"],["無料","かくれんぼ (hide and seek) · Goodbye"]],"ipucu":["\"どこにいるの？\"の質問でお気に入り部屋がわかるが、50%かかる。","セーイは年を取るにつれ年齢が上がる：年齢を2回聞こう。","終えるときは必ず\"Goodbye\"と言う。"]},{"id":"muzik","ad":"オルゴール","ikon":"muzik","ozet":"鳴らすとゴーストが音に寄ってくる。近くにいる人の正気度が下がる。","nasil":"手に持って鳴らす。ゴーストが5 m以内なら音を追ってくる。","bedel":"3 m以内の全員が毎秒2.6%正気度を失う。","tablo":[["壊れる条件","ゴーストが1 mまで来る、ハント中、または持っている人の正気度が0%になる → 猶予1秒のハント。"]],"ipucu":["お気に入り部屋を見つける近道。","妖怪だと範囲が半分になる。"]},{"id":"tarot","ad":"タロットカード","ikon":"tarot","ozet":"10枚のデッキ。カードごとに効果が違う。","nasil":"デッキを持ち、1枚ずつ引く。","bedel":"カードによる。吊るされた男を引くと即死する。","tablo":[["太陽","正気度が100%になる。"],["月","正気度が0%になる。"],["運命の輪","正気度+25%または-25%。"],["吊るされた男","引いた人が死ぬ。"],["死神","呪いのハントが始まる。"],["女教皇","死んだ仲間を蘇生する（いなければ次の死亡に備えて保持）。"],["塔","ゴーストがインタラクトする（wiki未確認）。"],["悪魔","ゴーストイベントが起きる（wiki未確認）。"],["隠者","ゴーストをしばらく部屋に留める（wiki未確認）。"],["愚者","何も起きない。別のカードに見える（wiki未確認）。"]],"ipucu":["正気度が低いと「太陽」に賭けたくなるが、「吊るされた男」のリスクは常にある。","各カードの出る確率はwikiで確認されていない。"]},{"id":"cember","ad":"召喚サークル","ikon":"cember","ozet":"ろうそくを灯すとゴーストがサークルの中央に召喚され、その後ハントが始まる。","nasil":"点火器でサークルの5本のろうそくを1本ずつ灯す。","bedel":"ろうそく1本ごとに、3 m以内の全員が正気度を16%失う。","tablo":[["最後のろうそく","ゴーストがサークルに現れ（撮影のチャンス）、その後呪いのハントが始まる。"]],"ipucu":["隠れ場所を先に決めておく。","ゴーストを見るのにも、「ゴーストの写真」の目標にも向いている。"]},{"id":"ayna","ad":"呪われた鏡","ikon":"ayna","ozet":"のぞき込むとお気に入り部屋が見える。","nasil":"手に取ってのぞく。鏡にゴーストの部屋が映る。","bedel":"見ている間は毎秒7.5%、最低20%。正気度が0%になると鏡が割れ、呪いのハントが始まる。","tablo":[],"ipucu":["お気に入り部屋を見つける最速の方法。","少しだけ見てすぐしまう。"]},{"id":"vudu","ad":"ブードゥー人形","ikon":"vudu","ozet":"針1本ごとにゴーストにインタラクトさせる。","nasil":"人形を使うと、ランダムな針が刺さる。","bedel":"針1本5%。心臓の針は10%で、呪いのハントが始まる。","tablo":[],"ipucu":["EMF5や指紋の証拠を素早く探すのに使える。","ツインズの場合、一部の針はインタラクトを起こさない。"]},{"id":"pence","ad":"猿の手","ikon":"pence","ozet":"願いをかなえるが、どの願いにも代償がある。","nasil":"マイクをオンにして願いを声に出す。","bedel":"願いによる。","tablo":[["I wish for sanity","正気度が50%になる。契約の残りの間、暗闇での正気度減少が1.5倍。"],["I wish to trap the ghost","ゴーストがしばらく徘徊しなくなり、その後ハントが始まる。"],["I wish for life","死んだ仲間を蘇生する。50%の確率で自分が死ぬ。"],["I wish to be safe","ハント中、ゴーストがどこからでも声と電子機器を聞きつける。"],["I wish for knowledge","ゴーストが持っていない証拠を1つ日誌で消す（自分だけ）。"],["天気の願い","雨、霧、雪、日の出、晴れ：天気が変わる。正気度25%。"]],"ipucu":["知識の願いは証拠を絞り込むのに一番安全。","死んだプレイヤーは猿の手を使えない。"]}],"lanetliKural":["どの呪物でも使うと準備時間が終わる。","呪いのハントは正気度、浄化香、準備時間、ハントのクールダウンを無視する。","ブードゥー人形（最初の1本）、オルゴールの破壊、タロット、鏡は、契約ごとに1回だけ全ハントを+20秒延ばす。","アマチュア、中級、プロ、ナイトメア、Apocalypse I では契約ごとに呪物が1つ出る。トレーニング、インサニティ、Apocalypse II/III では出ない。","未使用のティア3十字架は呪いのハントを1回防ぐ（2回分を両方消費）。"],"haritalar":[{"id":"tanglewood","ad":"6 Tanglewood Drive","boyut":"kucuk","seviye":1,"kat":"地下＋1階","oda":12,"sigorta":"ガレージ、地下室","saklanma":6,"not":"平屋で、地下室は1部屋。ガレージのロッカーと、ナンシーの部屋の隣にある玄関のクローゼットは物でふさげない。","lanet":["地下室","リビング","ホーム","寝室","地下室","ナンシーの部屋","ガレージ"]},{"id":"ridgeview","ad":"10 Ridgeview Court","boyut":"kucuk","seviye":2,"kat":"地下＋1階＋2階","oda":16,"sigorta":"地下室（2）、ガレージ","saklanma":10,"not":"ガレージの2つのロッカーと2階廊下の3つのロッカーは安全で、物でふさがれない。","lanet":["洗濯室","ホーム","1階","女の子の部屋","地下室","廊下","男の子の部屋"]},{"id":"edgefield","ad":"42 Edgefield Road","boyut":"kucuk","seviye":2,"kat":"地下＋1階＋2階","oda":16,"sigorta":"ガレージ、地下室","saklanma":8,"not":"2階では6つの寝室が1本の廊下に面している。2026年12月8日のアップデートでリニューアル：間取りはそのままで、見た目とインタラクトが変わる。","lanet":["洗濯室","廊下","廊下","リビング","地下室","大きな青い寝室","オレンジの寝室"]},{"id":"grafton","ad":"Grafton Farmhouse","boyut":"kucuk","seviye":4,"kat":"1階＋2階＋屋根裏","oda":14,"sigorta":"洗濯室、2階廊下","saklanma":9,"not":"図書室と書斎は1階、屋根裏は1部屋。隠れ場所はすべて物でふさげる。","lanet":["屋根裏","図書室","主寝室","ツインベッドの寝室","子供部屋","書斎","ダイニング"]},{"id":"nells","ad":"Nell's Diner","boyut":"kucuk","seviye":5,"kat":"1フロア","oda":13,"sigorta":"スタッフ用廊下、用具入れ、屋外","saklanma":6,"not":"客席側とスタッフ側に分かれる。外へのドアは3つ。カウンター裏の2つの隠れ場所は安全。","lanet":["用具入れ","カウンター","休憩室","店長室","男子トイレ","客席","キッチン"]},{"id":"willow","ad":"13 Willow Street","boyut":"kucuk","seviye":6,"kat":"地下＋1階","oda":10,"sigorta":"地下の洗濯室、ジム","saklanma":8,"not":"地下はバー、リビング、洗濯室に分かれている。","lanet":["地下のリビング","地下のバー","ジム","リビング","キッチン","主寝室","スタジオ"]},{"id":"woodwind","ad":"Camp Woodwind","boyut":"kucuk","seviye":13,"kat":"屋外エリア","oda":11,"sigorta":"食事用テント","saklanma":7,"not":"キャンプファイヤーを囲むテント。マップの大半が屋外で、隠れ場所も外にある。","lanet":["遊び用テント","屋外","屋外","黄色いテント","食事用テント","子供エリア","屋外"]},{"id":"bleasdale","ad":"Bleasdale Farmhouse","boyut":"orta","seviye":4,"kat":"1階＋2階＋屋根裏","oda":20,"sigorta":"屋根裏の廊下、洗濯室、庭のポーチ","saklanma":10,"not":"森の中の大きな農家で、外へのドアは2つ。ティールーム、トロフィールーム、書斎がある。","lanet":["リビング","屋根裏の寝室","トロフィールーム","ティールーム","洗濯室","主寝室","書斎"]},{"id":"maple","ad":"Maple Lodge Campsite","boyut":"orta","seviye":13,"kat":"キャンプ場＋2階建てのロッジ","oda":28,"sigorta":"発電機（候補5か所）","saklanma":15,"not":"ブレーカーの代わりに発電機がある。テント、トイレ、受付、桟橋。外へのドアは4つ。","lanet":["用具入れ","ピクニックエリア","受付","屋外","キャビンのキッチン","屋外","スタッフ倉庫"]},{"id":"prison","ad":"Prison","boyut":"orta","seviye":11,"kat":"1階＋2階","oda":29,"sigorta":"所長室、警備主任室、屋外、面会セキュリティ","saklanma":4,"not":"A棟とB棟の監房がメイン廊下沿いに並ぶ。隠れ場所はとても少ない（4つ）。制限付き版は2セクションで、小マップ扱い。","lanet":["ホーム","ホーム","ホーム","ホーム","ホーム","ホーム","ホーム"]},{"id":"pointhope","ad":"Point Hope","boyut":"orta","seviye":15,"kat":"10階建ての灯台","oda":13,"sigorta":"1階リビング、2階キッチン、4階ゲームルーム、6階廊下","saklanma":11,"not":"基本的に1フロア1部屋で、階段が全フロアを貫く。最上部に灯室とバルコニー。制限付き版は小マップ扱い。","lanet":["ゲームルーム","?","?","主寝室","浴室","子供部屋","メンテナンス室"]},{"id":"brownstone","ad":"Brownstone High School","boyut":"buyuk","seviye":8,"kat":"1階＋2階","oda":58,"sigorta":"倉庫1、倉庫2、1階メイン廊下、屋外","saklanma":21,"not":"ロビー、カフェテリア、図書室、バスケットコート、更衣室。制限付き版は5セクションで、中マップ扱い。","lanet":["ロビー","ロビー","ロビー","ロビー","1階メイン廊下","1階メイン廊下","ロビー"]},{"id":"sunny","ad":"Sunny Meadows","boyut":"buyuk","seviye":17,"kat":"地下＋1階","oda":69,"sigorta":"入口（2）、ボイラー室、中庭、洗濯室、地下廊下","saklanma":26,"not":"精神病院：女性病棟と男性病棟、中庭、礼拝堂、地下に遺体安置所。ドアは70枚。制限付き版は5セクションで、中マップ扱い。","lanet":["礼拝堂","礼拝堂","礼拝堂","礼拝堂","礼拝堂","礼拝堂","礼拝堂"]}],"haritaBoyut":{"kucuk":{"ad":"小","av":[15,20,30],"olum":15,"isik":10,"karanlik":[0.09,0.12],"raiju":6},"orta":{"ad":"中級","av":[30,40,50],"olum":20,"isik":9,"karanlik":[0.05,0.08],"raiju":8},"buyuk":{"ad":"大","av":[40,50,60],"olum":25,"isik":8,"karanlik":[0.03,0.05],"raiju":10}},"kisitli":[["Prison Restricted","kucuk","全2話"],["Point Hope Restricted","kucuk","全1話"],["Brownstone High School Restricted","orta","全5話"],["Sunny Meadows Restricted","orta","5セクション、同じものが2回連続では出ない"]],"zorlukSutun":["トレーニング","アマチュア","中級","プロ","ナイトメア","インサニティ","Apocalypse I","Apocalypse II","Apocalypse III"],"zorlukKanit":[3,3,3,3,2,1,2,1,0],"zorlukGrace":[5,5,4,3,2,2,2,2,0],"zorlukAvUzun":[0,0,1,2,2,2,2,2,2],"zorlukHazirlik":[300,300,120,0,0,0,0,0,0],"zorlukIlac":[40,40,35,30,25,20,20,5,0],"zorlukKat":[0,1,2,3,4,6,6,10,15],"zorlukTablo":[["解放レベル","0","0","10","20","30","40","50","50","50"],["報酬倍率","x0","x1","x2","x3","x4","x6","x6","x10","x15"],["初期正気度","100%","100%","100%","100%","100%","75%","75%","50%","0%"],["正気度減少の速さ","50%","100%","150%","200%","200%","200%","200%","200%","200%"],["薬の回復量","40%","40%","35%","30%","25%","20%","20%","5%","0%"],["表示される証拠","3","3","3","3","2","1","2","1","0"],["準備時間","5分","5分","2分","なし","なし","なし","なし","なし","なし"],["ハント時間","短い","短い","中級","長い","長い","長い","長い","長い","長い"],["ハント開始時の猶予","5秒","5秒","4秒","3秒","2秒","2秒","2秒","2秒","0秒"],["死亡でハント延長","いいえ","いいえ","いいえ","いいえ","少ない","少ない","多い","多い","多い"],["ゴーストの速さ","100%","100%","100%","100%","100%","100%","150%","150%","150%"],["プレイヤーの速さ","100%","100%","100%","100%","100%","100%","100%","75%","50%"],["ダッシュ","あり","あり","あり","あり","あり","あり","なし","なし","なし"],["懐中電灯","あり","あり","あり","あり","あり","あり","あり","あり","なし"],["活動度","高い","高い","中級","低い","低い","低い","低い","低い","低い"],["イベント頻度","低い","低い","中級","中級","高い","高い","低い","低い","低い"],["徘徊","低い","中級","中級","高い","高い","高い","高い","高い","高い"],["お気に入り部屋の変更","いいえ","いいえ","いいえ","少ない","中級","多い","多い","多い","多い"],["指紋の持続時間","無限","120秒","120秒","120秒","120秒","60秒","60秒","60秒","15秒"],["開始時に開いているドア","なし","なし","少ない","中級","多い","多い","多い","多い","多い"],["隠れ場所","とても多い","とても多い","多い","中級","少ない","少ない","なし","なし","なし"],["開始時のブレーカー","オン","オン","オフ","オフ","オフ","オフ","オン","故障","故障"],["ブレーカーをマップに表示","あり","あり","あり","あり","なし","なし","なし","なし","なし"],["正気度モニター","あり","あり","あり","あり","なし","なし","あり","なし","なし"],["呪物","0","1","1","1","1","0","1","0","0"]],"ozelAyar":[["初期正気度","0%, 25, 50, 75, 100"],["正気度減少の速さ","0%、50、100、150、200（0 = 自然減少なし）"],["薬の回復量","0〜100%の12段階"],["ダッシュ","オフ、オン、無限"],["プレイヤーの速さ","50%–150"],["表示される証拠","0–3"],["ゴーストの速さ","50%–150"],["ハント時間","低、中、高"],["ハント開始時の猶予","0–5秒"],["死亡でハント延長","オフ、短、中、長"],["指紋が残る確率","25%, 50, 75, 100"],["指紋の持続時間","15秒〜無限"],["準備時間","0, 30, 60, 120, 180, 240, 300秒"],["天気","ランダムまたは7種類から選択（ブラッドムーンなし）"],["ブレーカー","故障、オフ、オン"],["呪物","0〜7、ランダムまたは指定"],["フレンドリーゴースト","誰も死なない、ハントなし、報酬なし"],["ゴースト選択","ランダムまたは指定（指定 = 報酬なし）"]],"challenge":[["Lights out!","6 Tanglewood","懐中電灯なし、電気故障、キャンドルあり、オルゴール。"],["Speed Demons","Maple Lodge","あなたもゴーストも50%速い、ゴーストの活動が活発、猿の手。"],["Detectives only","42 Edgefield","証拠なし、ティア1装備、ウィジャボード。"],["Hide and Seek: Seeker","Brownstone","友好的なゴースト、正気度が減らない、ティア3装備。"],["Hide and Seek: Hide!","Point Hope","開始正気度0%、薬なし、準備60秒、隠れ場所多数、死亡でハント延長。"],["Frostbitten","Camp Woodwind","雪。あなたもゴーストも25%遅い、電気故障、薬100%。"],["Do as I Command","Sunny Meadows","呪物7種すべて、ティア3装備。"],["Tortoise and the Hare: Hare","Bleasdale","あなたは25%速い、ゴーストは半分の速さ、ティア1。"],["Tortoise and the Hare: Tortoise","Grafton","あなたは25%遅い、ゴーストは50%速い、ティア2。"],["Gotta Go Fast!","Prison","開始正気度0%、薬なし、あなたもゴーストも25%速い、隠れ場所なし、電気故障。"],["Sanity Survival","10 Ridgeview","開始正気度75%、薬なし、証拠2つ、電気故障、タロットカードとブードゥー人形。"],["Speedrun!","6 Tanglewood","あなたは50%速い、電気あり、ランダムな呪物7つ、ティア3。"],["Survival of the Fittest","42 Edgefield","開始正気度0%、薬なし、証拠なし、猿の手。"],["Primitive","10 Ridgeview","温度計とUV以外の電子機器なし、電気故障、準備5分、ウィジャボード。"],["Vulnerable","13 Willow","隠れ場所なし。十字架・浄化香・薬なし。ブードゥー人形。"],["Missed delivery","Brownstone","いつもの装備の一部がない。"],["Audio only","Bleasdale","カメラの代わりに音声機材、準備5分、電気あり、オルゴール。"],["Technophilia","Bleasdale","電子機器のみ。十字架・キャンドル・ノート・点火器・浄化香・塩なし。タロットカード。"],["No Evidence","Grafton","証拠なし、呪われた鏡。"],["The Apocalypse Draws Near","Sunny Meadows Restricted","Apocalypse IIIのルール（プレイヤーは通常速度）、ゴーストは50%速い、豪雨。"],["Slow and Steady","Camp Woodwind","ゴーストは半分の速さ、豪雨、開始正気度0%、薬なし、隠れ場所なし。"],["Paranormal Paparazzi","Point Hope","準備2分、薬と温度計なし、猿の手。"],["Hide and seek: Extreme","Camp Woodwind","開始正気度0%、薬なし、懐中電灯なし、ゴーストは50%速い、準備60秒、猿の手。"],["Glow in the Dark","42 Edgefield","電気故障、装備の一部がない。"],["Deja Vu","6 Tanglewood","ダッシュなし、ゴーストは25%遅い、小雨、隠れ場所なし、ウィジャボード。"],["Tag! You're it!","Brownstone","開始正気度0%、薬なし、あなたは50%速い、ゴーストはハント開始1秒目から殺せる。"]],"gorevler":[[25,"何かの値を示しているEMFリーダーを撮影する（EMF2以上）。","EMF＋写真カメラ"],[25,"ゴーストを撮影する（イベント中、ハント中、またはD.O.T.S.のシルエット）。","写真カメラ"],[25,"ゴーストの動画を撮る（イベント中、ハント中、またはD.O.T.S.のシルエット）。","ビデオカメラ"],[25,"写真カメラでユニークな写真を3枚撮る。","写真カメラ"],[25,"ビデオカメラでユニークな動画を3本撮る。","ビデオカメラ"],[25,"サウンドレコーダーでユニークな怪奇音を2つ録る。","サウンドレコーダー"],[25,"自分が置いたモーションセンサーをゴーストに反応させる。","モーションセンサー"],[25,"十字架でハントを防ぐ。","十字架"],[25,"チームの誰かがゴーストイベントを目撃する。","なし"],[25,"チームがハントから逃げ切る：誰かがゴーストの視線に入り、誰も死なない。","なし"],[25,"チームの平均正気度を25%以下にする。","なし"],[25,"パラボラマイクで怪奇音を聞く。","パラボラマイク"],[30,"ゴーストの近くで浄化香を焚く。","浄化香＋点火器"],[30,"誰かを追っているゴーストを浄化香で目くらましする。","浄化香＋点火器"],[30,"火のついたキャンドル（Firelight）をゴーストに消させる。","キャンドル＋点火器"]],"medya":{"foto":[["ゴースト · 影のゴースト · 半透明のゴースト",15,3],["霧の姿（mist）",15,null],["D.O.T.S.のゴースト · 焼けた十字架 · ゴーストライティング · 化け狐の指紋",10,2],["EMF5 · 氷点下の温度",10,null],["死体 · 汚れた水 · 指紋 · 足跡 · 浮いている物",5,1],["骨 · EMFの値（2〜4） · 呪物（どれでも）",5,null]],"video":[["ハント中のゴースト · 化け狐の変身",20,5],["ゴースト · 影のゴースト · 半透明のゴースト",15,3],["霧の姿（mist）",15,null],["D.O.T.S.のゴースト · 焼けた十字架 · 踏まれた塩 · ゴーストライティング · 照明の点滅 · 電球の破裂",10,2],["ゴーストオーブ",10,null],["ドアの動き · インタラクト · 投げられた物 · 照明スイッチ · ブレーカー · モーションセンサー · 消えた火 · 火へのインタラクト · 歪んだ音楽（ラジオ） · ロッキングチェア · 死体 · 壁・礼拝堂の十字架",5,1],["ウィジャボード",5,null]],"ses":[["ハント中のゴースト",20,5],["ゴーストイベント · 霧の姿",15,3],["バンシーの叫び · デオヘンの呼吸 · スピリットボックスの返事 · 焼けた十字架 · EMF5 · ゴーストライティング",10,2],["うめき声 · 笑い声 · 話し声 · ささやき · 憑依されたおもちゃ · 歪んだ音楽 · 消えた火 · オルゴール · Ouija",5,1]]},"olaylar":[["近づいてくる","姿を現してあなたに向かって歩く。部屋の照明が消える。5〜10秒。"],["歌う","その場に立ち止まって歌う。最大16秒。"],["照明","照明が消える、赤くなる、または割れる。2〜5秒。"],["霧","ゴーストの姿は見えず、灰色の霧があなたに向かって漂ってくる。5〜10秒。"],["部屋に出現","あなたがゴーストの部屋にいるときに一瞬だけ姿を見せる。最大3秒。"]],"rutbe":[[0,"研修生"],[1,"新人"],[2,"調査員"],[3,"私立探偵"],[4,"刑事"],[5,"技術者"],[6,"専門家"],[7,"分析官"],[8,"エージェント"],[9,"オペレーター"],[10,"警視"]]};for(var k in T)PH[k]=T[k];})(typeof window!=="undefined"?window:globalThis);

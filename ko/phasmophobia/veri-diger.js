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

;(function(g){var PH=g.PH;var T={"kanitDetay":{"emf":{"nasil":"유령이 무언가를 만지거나 던지거나 나타나면 그 자리에 EMF 반응이 남습니다. EMF 5가 증거인 유령은 그 반응의 1/3이 5입니다.","ipucu":["EMF 2~4는 모든 유령에게서 나옵니다. 증거는 5뿐입니다.","측정기를 물건, 문, 조명 스위치 근처에 두세요.","범위: 1단계 1.7 m · 2단계 2 m · 3단계 3.5 m (3곳 추적)."],"tuzak":"레이스가 순간이동할 때, 팬텀이 걸을 때, 차단기를 쓸 때도 EMF가 나옵니다. 하지만 5가 아니면 증거가 아닙니다."},"dots":{"nasil":"유령이 돌아다닐 때 3번에 1번은 6초 동안 D.O.T.S.에 나타납니다. 초록 점 사이를 실루엣처럼 걷습니다.","ipucu":["프로젝터를 선호 방이나 출입구에 두세요.","카메라에만 보일 때도 있으니 비디오 카메라도 향해 두세요.","고료는 방이 비었을 때 카메라로만 보여 줍니다."],"tuzak":"금방 지나가니 눈을 떼지 마세요. 고료 테스트를 하려면 방에서 나가세요."},"uv":{"nasil":"유령이 문, 조명 스위치, 창문을 만지면 손가락/손자국이, 소금을 밟으면 발자국이 남습니다. UV 빛으로 보입니다.","ipucu":["일반 난이도에서는 유령이 만진 곳마다 자국을 남깁니다.","자국은 2분 뒤 사라집니다 (광기와 Apocalypse에서는 1분).","소금을 뿌리면 발자국을 쉽게 잡을 수 있습니다."],"tuzak":"오바케의 지문은 드물고 빨리 사라집니다. 손가락 여섯 개 지문은 오바케의 표식입니다."},"orb":{"nasil":"선호 방의 무작위 지점에 떠다니는 작은 빛 알갱이. 카메라(비디오 카메라, 트럭 모니터, 머리 장비 카메라)로만 보입니다.","ipucu":["카메라를 방이 넓게 보이는 각도로 두고 야간 투시를 켜세요.","선호 방이 바뀌면 오브도 옮겨 갑니다."],"tuzak":"미믹은 항상 오브를 남깁니다: 오브를 봤다고 미믹을 제외하지 마세요!"},"yazi":{"nasil":"책을 유령 근처에 두세요. 유령이 알아차리면 안에 무언가를 쓰거나 그립니다.","ipucu":["쓸 확률: 1단계 51% · 2 67%단계 · 3 76%.단계","실패하면 45~89초 기다립니다.","사냥 중에는 절대 쓰지 않습니다. 셰이드는 방이 비었을 때만 씁니다."],"tuzak":"유령은 책을 던질 수 있습니다. 던지는 것은 글쓰기로 치지 않습니다."},"sb":{"nasil":"유령 방에서 불을 끄고 Spirit Box를 켠 뒤 질문하세요. 대답은 목소리와 화면 표시로 옵니다.","ipucu":["같은 방에서 유령 가까이 있으세요 (1단계 3 m, 2단계 4 m, 3단계 5 m).","불을 끄세요 (정전이면 괜찮습니다).","유령의 절반은 혼자 있는 플레이어에게만 대답합니다. 트럭 화이트보드에 표시됩니다.","질문당 대답 확률: 60% / 70% / 80%."],"tuzak":"데오겐은 1 m 안에서 거친 숨소리로 대답할 수 있습니다. 모로이는 대답한 플레이어를 저주할 수 있습니다."},"buz":{"nasil":"유령 방은 처음에 빠르게, 이후 1분에 약 2°C씩 식습니다. 이 증거를 가진 유령만 0°C 아래로 내려갑니다 (최저 -10°C).","ipucu":["0°C 미만이 보이면 증거입니다. 다른 유령은 1°C에서 멈춥니다.","온도계는 최대 3°C 높게 표시될 수 있습니다 (3단계는 2°C).","5°C 미만에서는 플레이어의 입김이 보입니다."],"tuzak":"차가운 방만으로는 증거가 아닙니다. 사냥 중 한투의 입김도 증거가 아닙니다."}},"spiritSorular":[["Where are you?","어디 있어?"],["Are you here?","여기 있어?"],["Give us a sign","신호를 줘"],["How old are you?","몇 살이야?"],["Are you male or female?","남자야, 여자야?"],["What do you want?","원하는 게 뭐야?"],["Are you close?","가까이 있어?"],["Can you speak?","말할 수 있어?"],["Is anyone here?","여기 누구 있어?"]],"ekipman":[{"id":"emf","ad":"EMF 측정기","fiyat":45,"max":2,"kanit":"emf","baslangic":true,"tur":"elektronik","aciklama":"전자기장을 측정합니다. 5단계가 증거입니다.","sv":[[0,0,"감도 1/3, 범위 1.7 m"],[18,3000,"감도 2/3, 2 m, 경고음, LED 5개"],[46,4500,"감도 3/3, 3.5 m, 화면, 방향·거리 표시, 3개 지점 추적"]]},{"id":"dots","ad":"D.O.T.S. 프로젝터","fiyat":65,"max":2,"kanit":"dots","baslangic":true,"tur":"elektronik","aciklama":"초록 점 격자를 투사하며, 유령이 지나가면 실루엣이 보입니다.","sv":[[0,0,"5 m 좁은 스포트, 바닥에 설치"],[27,3000,"2.5 m 범위 조명"],[49,3000,"7 m 넓은 스포트, 좌우로 비춤"]]},{"id":"uv","ad":"UV 손전등","fiyat":35,"max":2,"kanit":"uv","baslangic":true,"tur":"isik","aciklama":"지문과 발자국을 보이게 합니다.","sv":[[0,0,"좁은 빛, 충전 5초"],[18,3000,"꺾는 야광봉 (glowstick): 60초, 범위 조명"],[46,2000,"넓은 빛, 충전 1.5초"]]},{"id":"kamera","ad":"비디오 카메라","fiyat":50,"max":4,"kanit":"orb","baslangic":true,"tur":"elektronik","aciklama":"고스트 오브는 카메라로만 보입니다. 삼각대에 달 수 있고 트럭에서 볼 수 있습니다.","sv":[[0,0,"화질 1/3, 야간 투시"],[27,3000,"화질 2/3, 영상 보너스 +$1"],[49,3000,"화질 3/3, 영상 보너스 +$2"]]},{"id":"defter","ad":"고스트 라이팅 책","fiyat":40,"max":2,"kanit":"yazi","baslangic":true,"tur":"diger","aciklama":"바닥에 두면 유령이 쓸 수 있습니다.","sv":[[0,0,"쓰기 확률 1/3, 3 m"],[23,3000,"2/3, 4 m"],[55,3000,"3/3, 5 m"]]},{"id":"sb","ad":"Spirit Box","fiyat":50,"max":2,"kanit":"sb","baslangic":true,"tur":"elektronik","aciklama":"무선 주파수를 스캔해 유령의 대답을 들을 수 있게 합니다.","sv":[[0,0,"소리와 대답 1/3, 3 m"],[23,3000,"2/3, 4 m, 화면"],[46,3000,"3/3, 5 m, 이중 주파수 화면"]]},{"id":"termo","ad":"온도계","fiyat":30,"max":2,"kanit":"buz","baslangic":true,"tur":"diger","aciklama":"방 온도를 측정합니다. 0°C 미만이 증거입니다.","sv":[[0,0,"정확도와 측정 속도 1/3"],[27,3000,"2/3"],[65,3000,"3/3"]]},{"id":"fener","ad":"손전등","fiyat":30,"max":4,"baslangic":true,"tur":"isik","aciklama":"어둠 속에서 보기 위한 것. 유령이 가까우면 깜빡입니다.","sv":[[0,0,"밝기 1/3, 좁음"],[18,3000,"2/3, 좁음"],[34,3000,"3/3, 넓음"]]},{"id":"foto","ad":"사진기","fiyat":40,"max":3,"tur":"elektronik","aciklama":"증거, 유령, 물건 사진을 찍으면 돈을 법니다.","sv":[[2,0,"사진 사이 3초"],[23,3000,"2초, 화면, 사진 보너스 +$1"],[55,5000,"1초, 사진 보너스 +$2"]]},{"id":"hac","ad":"십자가","fiyat":30,"max":2,"tur":"koruma","aciklama":"범위 안에서 시작되는 사냥을 막고 불탑니다.","sv":[[7,0,"3 m, 1회 사용"],[34,4000,"4 m, 2회 사용"],[80,20000,"5 m, 2회 사용, 저주받은 사냥도 막음"]]},{"id":"tuz","ad":"소금","fiyat":15,"max":3,"tur":"koruma","aciklama":"바닥에 뿌리며, 유령이 밟으면 발자국이 남습니다.","sv":[[8,0,"2회 사용"],[39,2500,"3회 사용"],[65,5000,"3회 사용, 사냥 중 유령을 2초간 느리게 함"]]},{"id":"parabolik","ad":"파라볼릭 마이크","fiyat":50,"max":2,"tur":"elektronik","aciklama":"멀리 있는 초자연 소리를 듣습니다 (밴시의 비명, 마일링).","sv":[[5,0,"20 m, 넓음"],[32,3000,"30 m, 화면"],[70,5000,"30 m, 방향·거리 표시"]]},{"id":"hareket","ad":"동작 감지기","fiyat":100,"max":4,"tur":"elektronik","aciklama":"유령이 지나가면 빛과 소리로 알립니다. 트럭 지도에도 표시됩니다.","sv":[[3,0,"선 모양, 빛으로 경고"],[42,2500,"선 모양과 좁은 모양, 빛과 소리"],[70,8000,"1.5 m 전체 범위, 스캔"]]},{"id":"sessensor","ad":"소리 감지기","fiyat":80,"max":4,"tur":"elektronik","aciklama":"범위 안의 소리를 트럭으로 보냅니다. 선호하는 방을 찾는 데 쓰입니다.","sv":[[10,0,"5 m와 10 m"],[32,3000,"5 / 10 / 15 m, 크기는 트럭에서 설정"],[52,1500,"전체, 넓은, 옆 모양"]]},{"id":"kayit","ad":"녹음기","fiyat":30,"max":2,"tur":"elektronik","aciklama":"초자연 소리를 녹음하면 보상을 받습니다.","sv":[[4,0,"3 m"],[39,3000,"5 m, 화면, 소리 보너스 +$1"],[60,5000,"5 m, 방향과 거리, 소리 보너스 +$2"]]},{"id":"ates","ad":"양초 (Firelight)","fiyat":15,"max":4,"tur":"isik","aciklama":"켜져 있으면 정신력 감소를 줄입니다. Onryo는 불을 끕니다.","sv":[[12,0,"2 m, 5분, 정신력 감소 33% 감소"],[37,3000,"10분, 50%, 들지 않아도 작동"],[75,10000,"영구, 66%, 방수, 계약 내내"]]},{"id":"cakmak","ad":"점화기 (Igniter)","fiyat":10,"max":4,"tur":"diger","aciklama":"초, 양초, 향에 불을 붙입니다.","sv":[[12,0,"성냥: 10회 사용, 10초"],[37,500,"가스 라이터, 5분"],[52,750,"영구, 10분, 방수"]]},{"id":"tutsu","ad":"향 (Incense)","fiyat":15,"max":4,"tur":"koruma","aciklama":"사냥 밖에서는 다음 사냥을 늦춥니다 (보통 90초). 사냥 중에는 유령의 눈을 가립니다.","sv":[[14,0,"3 m, 5초간 눈을 가림"],[37,3500,"4 m, 눈가림 + 5초 감속"],[80,15000,"5 m, 영구, 눈가림 + 5초 정지"]]},{"id":"ilac","ad":"정신력 약","fiyat":20,"max":4,"tur":"koruma","aciklama":"정신력을 회복합니다 (양은 난이도에 따라 다름).","sv":[[14,0,"20초에 걸쳐 회복"],[39,2000,"10초에 걸쳐 회복"],[75,5000,"10초, 10초간 달리기 속도"]]},{"id":"kafa","ad":"머리 장비","fiyat":60,"max":4,"tur":"elektronik","aciklama":"머리에 씁니다. 단계에 따라 카메라, 조명 또는 야간 투시경이 됩니다.","sv":[[13,0,"헤드 카메라, 트럭으로 실시간 영상"],[42,10000,"헤드 랜턴"],[80,10000,"야간 투시경"]]},{"id":"tripod","ad":"삼각대","fiyat":null,"max":4,"tur":"diger","aciklama":"비디오 카메라를 고정합니다. 2·3단계는 트럭의 카메라 모니터에서 회전할 수 있습니다.","sv":[[null,0,"고정 위치"],[null,5000,"트럭에서 회전 가능"],[null,3000,"트럭에서 회전 가능, 더 넓음"]]}],"lanetli":[{"id":"ouija","ad":"위자 보드","ikon":"ouija","ozet":"유령에게 질문하고 답을 받습니다. 질문마다 정신력이 듭니다.","nasil":"5 m 이내, 같은 층에서 마이크를 켜고 질문하세요. 끝낼 때는 \"Goodbye\"라고 말하세요.","bedel":"질문에 따라 5% / 20% / 50%. 정신력이 부족하면 보드가 부서지고 유예 1초의 사냥이 시작됩니다.","tablo":[["5%","몇 살이야? · 몇 년 전에 죽었어? · 어떻게 죽었어? · 왜 여기 있어? · 원하는 게 뭐야? · 내 정신력은 어때?"],["20%","방에 몇 명 있어? · 우리뿐이야? · 시체는 어디 있어? · 어디서 죽었어? · 여기 있어? · 가까이 있어?"],["50%","어디 있어? · 좋아하는 방은 어디야? · 네 방은 어디야?"],["무료","숨바꼭질 (hide and seek) · Goodbye"]],"ipucu":["\"어디 있어?\" 질문은 선호하는 방을 알려 주지만 50%가 듭니다.","타예는 늙을수록 나이가 올라갑니다: 나이를 두 번 물어보세요.","끝낼 때는 꼭 \"Goodbye\"라고 말하세요."]},{"id":"muzik","ad":"오르골","ikon":"muzik","ozet":"연주하면 유령이 소리를 따라옵니다. 근처 사람의 정신력이 떨어집니다.","nasil":"손에 들고 연주하세요. 유령이 5 m 안에 있으면 소리를 따라옵니다.","bedel":"3 m 안의 모든 사람이 초당 2.6%의 정신력을 잃습니다.","tablo":[["부서지는 조건","유령이 1 m까지 오거나, 사냥 중이거나, 든 사람의 정신력이 0%가 되면 → 유예 1초의 사냥."]],"ipucu":["선호하는 방을 빨리 찾는 방법.","Yokai는 범위가 절반입니다."]},{"id":"tarot","ad":"타로 카드","ikon":"tarot","ozet":"10장짜리 덱. 카드마다 효과가 다릅니다.","nasil":"덱을 들고 한 장씩 뽑으세요.","bedel":"카드에 따라 다릅니다. 매달린 남자는 즉사시킵니다.","tablo":[["태양","정신력이 100%가 됩니다."],["달","정신력이 0%가 됩니다."],["운명의 수레바퀴","정신력 +25% 또는 -25%."],["매달린 남자","뽑은 사람이 죽습니다."],["죽음","저주받은 사냥이 시작됩니다."],["여사제","죽은 동료를 되살립니다 (없으면 다음 죽음을 위해 보관)."],["탑","유령이 상호작용을 합니다 (위키 미확인)."],["악마","유령 이벤트가 일어납니다 (위키 미확인)."],["은둔자","유령을 잠시 방에 붙잡아 둡니다 (위키 미확인)."],["바보","아무 일도 없으며 다른 카드처럼 보입니다 (위키 미확인)."]],"ipucu":["정신력이 낮을 때 '태양'을 노리고 싶지만, '매달린 남자'의 위험은 늘 있습니다.","카드별 확률은 위키에서 확인되지 않았습니다."]},{"id":"cember","ad":"소환진","ikon":"cember","ozet":"초를 켜면 유령이 소환진 중앙에 소환되고, 이어서 사냥이 시작됩니다.","nasil":"점화기로 소환진의 초 5개를 하나씩 켜세요.","bedel":"초 하나마다 3 m 안의 모든 사람이 정신력 16%를 잃습니다.","tablo":[["마지막 초","유령이 소환진에 나타나고 (사진 찍을 기회), 이어서 저주받은 사냥이 시작됩니다."]],"ipucu":["숨을 곳을 미리 정해 두세요.","유령을 보거나 '유령 사진' 목표를 하기에 좋습니다."]},{"id":"ayna","ad":"귀신 들린 거울","ikon":"ayna","ozet":"들여다보면 선호하는 방이 보입니다.","nasil":"들고 들여다보세요. 거울에 유령의 방이 비칩니다.","bedel":"보는 동안 초당 7.5%, 최소 20%. 정신력이 0%가 되면 거울이 깨지고 저주받은 사냥이 시작됩니다.","tablo":[],"ipucu":["선호하는 방을 찾는 가장 빠른 방법.","잠깐만 보고 바로 넣으세요."]},{"id":"vudu","ad":"부두 인형","ikon":"vudu","ozet":"바늘마다 유령이 상호작용을 하게 됩니다.","nasil":"인형을 사용하면 무작위 바늘이 꽂힙니다.","bedel":"바늘 하나에 5%. 심장 바늘은 10%이며 저주받은 사냥을 시작합니다.","tablo":[],"ipucu":["EMF 5나 지문 증거를 빨리 찾는 데 쓸 수 있습니다.","트윈스는 일부 바늘에 상호작용을 하지 않습니다."]},{"id":"pence","ad":"원숭이 손","ikon":"pence","ozet":"소원을 빌 수 있지만, 모든 소원에는 대가가 있습니다.","nasil":"마이크를 켜고 소원을 소리 내어 말하세요.","bedel":"소원에 따라 다릅니다.","tablo":[["I wish for sanity","정신력이 50%가 됩니다. 남은 계약 동안 어둠 속 정신력 감소가 1.5배."],["I wish to trap the ghost","유령이 잠시 돌아다니지 않다가 사냥이 시작됩니다."],["I wish for life","죽은 동료를 되살립니다. 50% 확률로 내가 죽습니다."],["I wish to be safe","사냥 중 유령이 어디서든 목소리와 전자기기 소리를 듣습니다."],["I wish for knowledge","유령에게 없는 증거 하나를 일지에서 지워 줍니다 (나에게만)."],["날씨 소원","비, 안개, 눈, 일출, 맑음: 날씨가 바뀌고 정신력 25%."]],"ipucu":["지식 소원이 증거를 좁히는 가장 안전한 선택입니다.","죽은 사람은 원숭이 손을 쓸 수 없습니다."]}],"lanetliKural":["어떤 저주받은 물건이든 사용하면 준비 시간이 끝납니다.","저주받은 사냥은 정신력, 향, 준비 시간, 사냥 쿨다운을 무시합니다.","부두 인형 (첫 바늘), 오르골 파괴, 타로, 거울은 계약당 한 번 모든 사냥에 +20초를 더합니다.","아마추어, 중급, 프로, 악몽, Apocalypse I에서는 계약당 저주받은 물건이 1개 나옵니다. 훈련, 광기, Apocalypse II/III에서는 나오지 않습니다.","쓰지 않은 3단계 십자가는 저주받은 사냥을 한 번 막습니다 (두 번의 사용 횟수를 모두 소모)."],"haritalar":[{"id":"tanglewood","ad":"6 Tanglewood Drive","boyut":"kucuk","seviye":1,"kat":"지하 + 1층","oda":12,"sigorta":"차고, 지하실","saklanma":6,"not":"단층집에 지하실은 방 하나. 차고 사물함과 낸시의 방 옆 현관 벽장은 물건으로 막을 수 없습니다.","lanet":["지하실","거실","홈","침실","지하실","낸시의 방","차고"]},{"id":"ridgeview","ad":"10 Ridgeview Court","boyut":"kucuk","seviye":2,"kat":"지하 + 1층 + 2층","oda":16,"sigorta":"지하실 (2), 차고","saklanma":10,"not":"차고의 사물함 2개와 2층 복도의 사물함 3개는 안전하며 물건으로 막을 수 없습니다.","lanet":["세탁실","홈","1층","여자아이 방","지하실","복도","남자아이 방"]},{"id":"edgefield","ad":"42 Edgefield Road","boyut":"kucuk","seviye":2,"kat":"지하 + 1층 + 2층","oda":16,"sigorta":"차고, 지하실","saklanma":8,"not":"2층에서는 침실 6개가 복도 하나로 이어집니다. 2026년 12월 8일 업데이트로 리뉴얼: 구조는 그대로이고 외관과 상호작용이 바뀝니다.","lanet":["세탁실","복도","복도","거실","지하실","큰 파란 침실","주황 침실"]},{"id":"grafton","ad":"Grafton Farmhouse","boyut":"kucuk","seviye":4,"kat":"1층 + 2층 + 다락","oda":14,"sigorta":"세탁실, 2층 복도","saklanma":9,"not":"서재와 공부방은 1층에 있고, 다락은 방 하나입니다. 모든 숨을 곳을 물건으로 막을 수 있습니다.","lanet":["다락","서재","안방","트윈 침실","아기방","공부방","식당"]},{"id":"nells","ad":"Nell's Diner","boyut":"kucuk","seviye":5,"kat":"단층","oda":13,"sigorta":"직원 복도, 청소 도구함, 야외","saklanma":6,"not":"손님 구역과 직원 구역으로 나뉩니다. 바깥문 3개. 카운터 뒤 숨을 곳 2개는 안전합니다.","lanet":["청소 도구함","카운터","휴게실","점장실","남자 화장실","식사 공간","주방"]},{"id":"willow","ad":"13 Willow Street","boyut":"kucuk","seviye":6,"kat":"지하 + 1층","oda":10,"sigorta":"지하 세탁실, 헬스장","saklanma":8,"not":"지하는 바, 거실, 세탁실로 나뉩니다.","lanet":["지하 거실","지하 바","헬스장","거실","주방","안방","스튜디오"]},{"id":"woodwind","ad":"Camp Woodwind","boyut":"kucuk","seviye":13,"kat":"개방 구역","oda":11,"sigorta":"식사 텐트","saklanma":7,"not":"모닥불을 둘러싼 텐트들. 맵 대부분이 야외이고 숨을 곳도 밖에 있습니다.","lanet":["놀이 텐트","야외","야외","노란 텐트","식사 텐트","어린이 구역","야외"]},{"id":"bleasdale","ad":"Bleasdale Farmhouse","boyut":"orta","seviye":4,"kat":"1층 + 2층 + 다락","oda":20,"sigorta":"다락 복도, 세탁실, 정원 현관","saklanma":10,"not":"숲속의 큰 농가, 바깥문 2개. 티룸, 트로피 룸, 공부방.","lanet":["거실","다락 침실","트로피 룸","티룸","세탁실","안방","공부방"]},{"id":"maple","ad":"Maple Lodge Campsite","boyut":"orta","seviye":13,"kat":"캠프장 + 2층 오두막","oda":28,"sigorta":"발전기 (가능한 위치 5곳)","saklanma":15,"not":"차단기 대신 발전기가 있습니다. 텐트, 화장실, 안내 데스크, 선착장. 바깥문 4개.","lanet":["청소 도구함","피크닉 구역","안내 데스크","야외","오두막 주방","야외","직원 창고"]},{"id":"prison","ad":"Prison","boyut":"orta","seviye":11,"kat":"1층 + 2층","oda":29,"sigorta":"교도소장실, 보안 책임자실, 야외, 면회 보안 검색대","saklanma":4,"not":"A동과 B동 감방이 메인 복도를 따라 있습니다. 숨을 곳이 아주 적습니다 (4곳). 제한 버전은 2개 구역이며 소형 맵으로 칩니다.","lanet":["홈","홈","홈","홈","홈","홈","홈"]},{"id":"pointhope","ad":"Point Hope","boyut":"orta","seviye":15,"kat":"10층짜리 등대","oda":13,"sigorta":"1층 거실, 2층 주방, 4층 게임룸, 6층 복도","saklanma":11,"not":"보통 층마다 방 하나이고 계단이 모든 층을 지납니다. 꼭대기에 등롱실과 발코니. 제한 버전은 소형 맵으로 칩니다.","lanet":["게임룸","?","?","안방","욕실","아기방","관리실"]},{"id":"brownstone","ad":"Brownstone High School","boyut":"buyuk","seviye":8,"kat":"1층 + 2층","oda":58,"sigorta":"창고 1, 창고 2, 1층 메인 복도, 야외","saklanma":21,"not":"로비, 급식실, 도서관, 농구장, 탈의실. 제한 버전은 5개 구역이며 중형 맵으로 칩니다.","lanet":["로비","로비","로비","로비","1층 메인 복도","1층 메인 복도","로비"]},{"id":"sunny","ad":"Sunny Meadows","boyut":"buyuk","seviye":17,"kat":"지하 + 1층","oda":69,"sigorta":"입구 (2), 보일러실, 안뜰, 세탁실, 지하 복도","saklanma":26,"not":"정신병원: 여성·남성 병동, 안뜰, 예배당, 지하 시체 안치소. 문 70개. 제한 버전은 5개 구역이며 중형 맵으로 칩니다.","lanet":["예배당","예배당","예배당","예배당","예배당","예배당","예배당"]}],"haritaBoyut":{"kucuk":{"ad":"소형","av":[15,20,30],"olum":15,"isik":10,"karanlik":[0.09,0.12],"raiju":6},"orta":{"ad":"중급","av":[30,40,50],"olum":20,"isik":9,"karanlik":[0.05,0.08],"raiju":8},"buyuk":{"ad":"대형","av":[40,50,60],"olum":25,"isik":8,"karanlik":[0.03,0.05],"raiju":10}},"kisitli":[["Prison Restricted","kucuk","2편"],["Point Hope Restricted","kucuk","1편"],["Brownstone High School Restricted","orta","5편"],["Sunny Meadows Restricted","orta","5개 구역, 같은 구역이 두 번 연속 나오지 않음"]],"zorlukSutun":["훈련","아마추어","중급","프로","악몽","광기","Apocalypse I","Apocalypse II","Apocalypse III"],"zorlukKanit":[3,3,3,3,2,1,2,1,0],"zorlukGrace":[5,5,4,3,2,2,2,2,0],"zorlukAvUzun":[0,0,1,2,2,2,2,2,2],"zorlukHazirlik":[300,300,120,0,0,0,0,0,0],"zorlukIlac":[40,40,35,30,25,20,20,5,0],"zorlukKat":[0,1,2,3,4,6,6,10,15],"zorlukTablo":[["해금 레벨","0","0","10","20","30","40","50","50","50"],["보상 배율","x0","x1","x2","x3","x4","x6","x6","x10","x15"],["시작 정신력","100%","100%","100%","100%","100%","75%","75%","50%","0%"],["정신력 감소 속도","50%","100%","150%","200%","200%","200%","200%","200%","200%"],["약 회복량","40%","40%","35%","30%","25%","20%","20%","5%","0%"],["제공되는 증거","3","3","3","3","2","1","2","1","0"],["준비 시간","5분","5분","2분","없음","없음","없음","없음","없음","없음"],["사냥 시간","짧음","짧음","중급","긺","긺","긺","긺","긺","긺"],["사냥 시작 유예","5초","5초","4초","3초","2초","2초","2초","2초","0초"],["사망 시 사냥 연장","아니요","아니요","아니요","아니요","적음","적음","많음","많음","많음"],["유령 속도","100%","100%","100%","100%","100%","100%","150%","150%","150%"],["플레이어 속도","100%","100%","100%","100%","100%","100%","100%","75%","50%"],["달리기","있음","있음","있음","있음","있음","있음","없음","없음","없음"],["손전등","있음","있음","있음","있음","있음","있음","있음","있음","없음"],["활동성","높음","높음","중급","낮음","낮음","낮음","낮음","낮음","낮음"],["이벤트 빈도","낮음","낮음","중급","중급","높음","높음","낮음","낮음","낮음"],["배회","낮음","중급","중급","높음","높음","높음","높음","높음","높음"],["선호하는 방 변경","아니요","아니요","아니요","적음","중급","많음","많음","많음","많음"],["지문 지속 시간","무한","120초","120초","120초","120초","60초","60초","60초","15초"],["시작 시 열린 문","없음","없음","적음","중급","많음","많음","많음","많음","많음"],["숨을 곳","매우 많음","매우 많음","많음","중급","적음","적음","없음","없음","없음"],["시작 시 차단기","켜짐","켜짐","꺼짐","꺼짐","꺼짐","꺼짐","켜짐","고장","고장"],["지도에 차단기 표시","있음","있음","있음","있음","없음","없음","없음","없음","없음"],["정신력 모니터","있음","있음","있음","있음","없음","없음","있음","없음","없음"],["저주받은 물건","0","1","1","1","1","0","1","0","0"]],"ozelAyar":[["시작 정신력","0%, 25, 50, 75, 100"],["정신력 감소 속도","0%, 50, 100, 150, 200 (0 = 자연 감소 없음)"],["약 회복량","0~100% 사이 12단계"],["달리기","꺼짐, 켜짐, 무한"],["플레이어 속도","50%–150"],["제공되는 증거","0–3"],["유령 속도","50%–150"],["사냥 시간","낮음, 보통, 높음"],["사냥 시작 유예","0–5초"],["사망 시 사냥 연장","꺼짐, 짧음, 보통, 긺"],["지문 확률","25%, 50, 75, 100"],["지문 지속 시간","15초 – 무한"],["준비 시간","0, 30, 60, 120, 180, 240, 300초"],["날씨","무작위 또는 7가지 날씨 중 하나 (블러드 문 없음)"],["차단기","고장, 꺼짐, 켜짐"],["저주받은 물건","0–7, 무작위 또는 지정"],["친절한 유령","아무도 죽지 않음, 사냥 없음, 보상 없음"],["유령 선택","무작위 또는 지정 (지정 = 보상 없음)"]],"challenge":[["Lights out!","6 Tanglewood","손전등 없음, 전기 고장, 양초, 오르골."],["Speed Demons","Maple Lodge","나와 유령 모두 50% 빠름, 유령 더 활발, 원숭이 손."],["Detectives only","42 Edgefield","증거 없음, 1단계 장비, 위자 보드."],["Hide and Seek: Seeker","Brownstone","우호적인 유령, 정신력 감소 없음, 3단계 장비."],["Hide and Seek: Hide!","Point Hope","시작 정신력 0%, 약 없음, 준비 60초, 숨을 곳 많음, 사망 시 사냥 연장."],["Frostbitten","Camp Woodwind","눈; 나와 유령 모두 25% 느림, 전기 고장, 약 100%."],["Do as I Command","Sunny Meadows","저주받은 물건 7개 전부, 3단계 장비."],["Tortoise and the Hare: Hare","Bleasdale","나는 25% 빠름, 유령은 절반 속도, 1단계."],["Tortoise and the Hare: Tortoise","Grafton","나는 25% 느림, 유령은 50% 빠름, 2단계."],["Gotta Go Fast!","Prison","시작 정신력 0%, 약 없음, 나와 유령 모두 25% 빠름, 숨을 곳 없음, 전기 고장."],["Sanity Survival","10 Ridgeview","시작 정신력 75%, 약 없음, 증거 2개, 전기 고장, 타로 카드와 부두 인형."],["Speedrun!","6 Tanglewood","나는 50% 빠름, 전기 켜짐, 무작위 저주받은 물건 7개, 3단계."],["Survival of the Fittest","42 Edgefield","시작 정신력 0%, 약 없음, 증거 없음, 원숭이 손."],["Primitive","10 Ridgeview","온도계와 UV 외 전자기기 없음, 전기 고장, 준비 5분, 위자 보드."],["Vulnerable","13 Willow","숨을 곳 없음; 십자가, 향, 약 없음; 부두 인형."],["Missed delivery","Brownstone","평소 장비 일부가 없습니다."],["Audio only","Bleasdale","카메라 대신 음향 장비, 준비 5분, 전기 켜짐, 오르골."],["Technophilia","Bleasdale","전자기기만; 십자가, 양초, 책, 점화기, 향, 소금 없음; 타로 카드."],["No Evidence","Grafton","증거 없음, 귀신 들린 거울."],["The Apocalypse Draws Near","Sunny Meadows Restricted","Apocalypse III 규칙 (플레이어는 보통 속도), 유령 50% 빠름, 폭우."],["Slow and Steady","Camp Woodwind","유령 절반 속도, 폭우, 시작 정신력 0%, 약 없음, 숨을 곳 없음."],["Paranormal Paparazzi","Point Hope","준비 2분, 약과 온도계 없음, 원숭이 손."],["Hide and seek: Extreme","Camp Woodwind","시작 정신력 0%, 약 없음, 손전등 없음, 유령 50% 빠름, 준비 60초, 원숭이 손."],["Glow in the Dark","42 Edgefield","전기 고장, 장비 일부 없음."],["Deja Vu","6 Tanglewood","달리기 없음, 유령 25% 느림, 약한 비, 숨을 곳 없음, 위자 보드."],["Tag! You're it!","Brownstone","시작 정신력 0%, 약 없음, 나는 50% 빠름, 유령은 사냥 1초째부터 죽일 수 있음."]],"gorevler":[[25,"아무 수치나 표시하는 EMF 측정기를 찍으세요 (EMF 2 이상).","EMF + 사진기"],[25,"유령을 찍으세요 (이벤트 중, 사냥 중, 또는 D.O.T.S. 실루엣).","사진기"],[25,"유령 영상을 찍으세요 (이벤트 중, 사냥 중, 또는 D.O.T.S. 실루엣).","비디오 카메라"],[25,"사진기로 고유 사진 3장을 찍으세요.","사진기"],[25,"비디오 카메라로 고유 영상 3개를 찍으세요.","비디오 카메라"],[25,"녹음기로 고유한 초자연적 소리 2개를 녹음하세요.","녹음기"],[25,"내가 설치한 동작 감지기를 유령이 작동시키게 하세요.","동작 감지기"],[25,"십자가로 사냥을 막으세요.","십자가"],[25,"팀원 중 누군가 유령 이벤트를 목격해야 합니다.","없음"],[25,"팀이 사냥에서 탈출해야 합니다: 누군가 유령의 시야에 들어가고 아무도 죽지 않아야 합니다.","없음"],[25,"팀 평균 정신력을 25% 이하로 떨어뜨리세요.","없음"],[25,"파라볼릭 마이크로 초자연적 소리를 들으세요.","파라볼릭 마이크"],[30,"유령 근처에서 향을 피우세요.","향 + 점화기"],[30,"유령이 누군가를 쫓는 동안 향으로 눈을 가리세요.","향 + 점화기"],[30,"켜진 양초 (Firelight)를 유령이 끄게 하세요.","양초 + 점화기"]],"medya":{"foto":[["유령 · 그림자 유령 · 반투명 유령",15,3],["안개 형태 (mist)",15,null],["D.O.T.S. 속 유령 · 불탄 십자가 · 고스트 라이팅 · 오바케 지문",10,2],["EMF 5 · 영하의 온도",10,null],["시체 · 더러운 물 · 지문 · 발자국 · 떠 있는 물건",5,1],["뼈 · EMF 수치 (2~4) · 아무 저주받은 물건",5,null]],"video":[["사냥 중인 유령 · 오바케 변신",20,5],["유령 · 그림자 유령 · 반투명 유령",15,3],["안개 형태 (mist)",15,null],["D.O.T.S. 속 유령 · 불탄 십자가 · 밟힌 소금 · 고스트 라이팅 · 조명 깜빡임 · 전구 터짐",10,2],["고스트 오브",10,null],["문 움직임 · 상호작용 · 던져진 물건 · 조명 스위치 · 차단기 · 동작 감지기 · 꺼진 불 · 불과의 상호작용 · 일그러진 음악 (라디오) · 흔들의자 · 시체 · 벽/예배당 십자가",5,1],["위자 보드",5,null]],"ses":[["사냥 중인 유령",20,5],["유령 이벤트 · 안개 형태",15,3],["밴시의 비명 · 데오겐의 숨소리 · 주파수 측정기 대답 · 불탄 십자가 · EMF 5 · 고스트 라이팅",10,2],["신음 · 웃음 · 말소리 · 속삭임 · 빙의된 장난감 · 일그러진 음악 · 꺼진 불 · 오르골 · Ouija",5,1]]},"olaylar":[["다가온다","모습을 드러내고 나에게 걸어옵니다. 방 조명이 꺼집니다. 5~10초."],["노래한다","제자리에 서서 노래합니다. 최대 16초."],["조명","조명이 꺼지거나, 빨갛게 변하거나, 터집니다. 2~5초."],["안개","유령은 보이지 않고 회색 안개가 나에게 떠옵니다. 5~10초."],["방에 나타남","내가 유령의 방에 있을 때 잠깐 모습을 드러냅니다. 최대 3초."]],"rutbe":[[0,"수습"],[1,"신입"],[2,"조사관"],[3,"사립 탐정"],[4,"형사"],[5,"기술자"],[6,"전문가"],[7,"분석관"],[8,"요원"],[9,"오퍼레이터"],[10,"경감"]]};for(var k in T)PH[k]=T[k];})(typeof window!=="undefined"?window:globalThis);

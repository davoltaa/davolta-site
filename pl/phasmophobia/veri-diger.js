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

;(function(g){var PH=g.PH;var T={"kanitDetay":{"emf":{"nasil":"Gdy duch czegoś dotknie, rzuci czymś lub się pojawi, zostawia w tym miejscu odczyt EMF. U ducha z dowodem EMF 5 1/3 tych odczytów to 5.","ipucu":["EMF 2-4 pokazuje się przy każdym duchu; dowodem jest tylko 5.","Trzymaj czytnik przy przedmiotach, drzwiach i włącznikach światła.","Zasięg: poziom 1 1,7 m · poziom 2 2 m · poziom 3 3,5 m (śledzi 3 punkty)."],"tuzak":"EMF pojawia się też, gdy Upiór się teleportuje, Phantom chodzi albo ktoś używa skrzynki z bezpiecznikami; ale jeśli to nie 5, to nie dowód."},"dots":{"nasil":"Gdy duch wędruje, co trzecia wędrówka zawiera 6-sekundowe pojawienie się w D.O.T.S. Idzie jak sylwetka przez zielone kropki.","ipucu":["Postaw projektor w ulubionym pokoju albo w przejściu.","Czasem widać go tylko na kamerze: skieruj tam też kamerę wideo.","Goryo pokazuje go tylko w pustym pokoju i tylko na kamerze."],"tuzak":"Mija szybko; nie spuszczaj z oka. Na test Goryo wyjdź z pokoju."},"uv":{"nasil":"Gdy duch dotknie drzwi, włącznika lub okna, zostawia odciski palców/dłoni; gdy wejdzie w sól, ślady stóp. Widać je w świetle UV.","ipucu":["Na standardowych poziomach trudności duch zostawia odciski wszędzie, gdzie dotknie.","Odciski znikają po 2 min (1 min na Szaleństwie i Apocalypse).","Wysypanie soli to łatwy sposób na złapanie śladów stóp."],"tuzak":"Odciski Obake są rzadsze i szybciej znikają; odcisk z sześcioma palcami to znak rozpoznawczy Obake."},"orb":{"nasil":"Małe unoszące się punkciki światła w losowym miejscu ulubionego pokoju. Widać je tylko na kamerze (kamera wideo, monitor w furgonetce, kamera na głowę).","ipucu":["Skieruj kamerę na szeroki kadr pokoju i włącz noktowizję.","Gdy zmieni się ulubiony pokój, kule też się przenoszą."],"tuzak":"Mimik zawsze zostawia kule duchów: nie skreślaj Mimika tylko dlatego, że widziałeś kule!"},"yazi":{"nasil":"Połóż książkę blisko ducha. Gdy ją zauważy, coś w niej napisze lub narysuje.","ipucu":["Szansa na pismo: poziom 1 51% · Poziom 2 67% · Poziom 3 76%.","Po nieudanej próbie czeka 45–89 s.","Nigdy nie pisze podczas polowania. Ułuda pisze tylko w pustym pokoju."],"tuzak":"Duch może rzucić książką; rzucenie nie liczy się jako pisanie."},"sb":{"nasil":"Włącz Spirit Box w pokoju ducha przy zgaszonym świetle i zadaj pytanie. Odpowiedź przychodzi jako głos i znak na ekranie.","ipucu":["Bądź w tym samym pokoju i blisko ducha (poziom 1 3 m, 2 4 m, 3 5 m).","Zgaś światło (jeśli nie ma prądu, nie szkodzi).","Połowa duchów odpowiada tylko graczowi, który jest sam; widać to na tablicy w furgonetce.","Szansa na odpowiedź na pytanie: 60% / 70% / 80%."],"tuzak":"Deogen może odpowiedzieć ciężkim oddechem z odległości do 1 m. Moroi może przekląć gracza, któremu odpowiada."},"buz":{"nasil":"Pokój ducha najpierw szybko się wychładza, potem o ~2°C na minutę. Poniżej 0°C schodzą tylko duchy z tym dowodem (minimum -10°C).","ipucu":["Odczyt poniżej 0°C to dowód; inne duchy zatrzymują się na 1°C.","Termometr może pokazywać do 3°C za dużo (2°C na poziomie 3).","Poniżej 5°C widać oddech gracza."],"tuzak":"Sam zimny pokój to nie dowód; podobnie mroźny oddech Hantu podczas polowań."}},"spiritSorular":[["Where are you?","Gdzie jesteś?"],["Are you here?","Jesteś tutaj?"],["Give us a sign","Daj nam znak"],["How old are you?","Ile masz lat?"],["Are you male or female?","Jesteś mężczyzną czy kobietą?"],["What do you want?","Czego chcesz?"],["Are you close?","Jesteś blisko?"],["Can you speak?","Możesz mówić?"],["Is anyone here?","Czy ktoś tu jest?"]],"ekipman":[{"id":"emf","ad":"Czytnik EMF","fiyat":45,"max":2,"kanit":"emf","baslangic":true,"tur":"elektronik","aciklama":"Mierzy pole elektromagnetyczne. Poziom 5 to dowód.","sv":[[0,0,"Czułość 1/3, zasięg 1,7 m"],[18,3000,"Czułość 2/3, 2 m, alarm dźwiękowy, 5 diod"],[46,4500,"Czułość 3/3, 3,5 m, ekran, wskaźnik kierunku i odległości, śledzi 3 punkty"]]},{"id":"dots","ad":"Projektor D.O.T.S.","fiyat":65,"max":2,"kanit":"dots","baslangic":true,"tur":"elektronik","aciklama":"Rzutuje siatkę zielonych kropek; gdy duch przez nią przechodzi, widać jego sylwetkę.","sv":[[0,0,"Wąski reflektor 5 m, stawiany na podłodze"],[27,3000,"Światło obszarowe 2,5 m"],[49,3000,"Szeroki reflektor 7 m, omiata obszar"]]},{"id":"uv","ad":"Latarka UV","fiyat":35,"max":2,"kanit":"uv","baslangic":true,"tur":"isik","aciklama":"Ujawnia odciski palców i ślady stóp.","sv":[[0,0,"Wąska wiązka, ładowanie 5 s"],[18,3000,"Łamany świetlik (glowstick): 60 s, światło obszarowe"],[46,2000,"Szeroka wiązka, ładowanie 1,5 s"]]},{"id":"kamera","ad":"Kamera wideo","fiyat":50,"max":4,"kanit":"orb","baslangic":true,"tur":"elektronik","aciklama":"Kule ducha widać tylko na kamerze. Można ją zamontować na statywie i oglądać z furgonetki.","sv":[[0,0,"Obraz 1/3, noktowizja"],[27,3000,"Obraz 2/3, premia za film +1 $"],[49,3000,"Obraz 3/3, premia za film +2 $"]]},{"id":"defter","ad":"Książka do pisma ducha","fiyat":40,"max":2,"kanit":"yazi","baslangic":true,"tur":"diger","aciklama":"Połóż na podłodze; duch może w niej pisać.","sv":[[0,0,"Szansa na pisanie 1/3, 3 m"],[23,3000,"2/3, 4 m"],[55,3000,"3/3, 5 m"]]},{"id":"sb","ad":"Spirit Box","fiyat":50,"max":2,"kanit":"sb","baslangic":true,"tur":"elektronik","aciklama":"Skanuje częstotliwości radiowe, abyś słyszał odpowiedzi ducha.","sv":[[0,0,"Dźwięk i odpowiedzi 1/3, 3 m"],[23,3000,"2/3, 4 m, ekran"],[46,3000,"3/3, 5 m, ekran z dwiema częstotliwościami"]]},{"id":"termo","ad":"Termometr","fiyat":30,"max":2,"kanit":"buz","baslangic":true,"tur":"diger","aciklama":"Mierzy temperaturę w pokoju. Poniżej 0°C to dowód.","sv":[[0,0,"Dokładność i szybkość pomiaru 1/3"],[27,3000,"2/3"],[65,3000,"3/3"]]},{"id":"fener","ad":"Latarka","fiyat":30,"max":4,"baslangic":true,"tur":"isik","aciklama":"Do patrzenia w ciemności. Miga, gdy duch jest blisko.","sv":[[0,0,"Jasność 1/3, wąska"],[18,3000,"2/3, wąska"],[34,3000,"3/3, szeroka"]]},{"id":"foto","ad":"Aparat","fiyat":40,"max":3,"tur":"elektronik","aciklama":"Daje pieniądze za zdjęcia dowodów, ducha i przedmiotów.","sv":[[2,0,"3 s między zdjęciami"],[23,3000,"2 s, ekran, premia za zdjęcie +1 $"],[55,5000,"1 s, premia za zdjęcie +2 $"]]},{"id":"hac","ad":"Krucyfiks","fiyat":30,"max":2,"tur":"koruma","aciklama":"Blokuje polowanie, które zaczyna się w jego zasięgu, i spala się.","sv":[[7,0,"3 m, 1 użycie"],[34,4000,"4 m, 2 użycia"],[80,20000,"5 m, 2 użycia, blokuje też przeklęte polowanie"]]},{"id":"tuz","ad":"Sól","fiyat":15,"max":3,"tur":"koruma","aciklama":"Wysypuje się ją na podłogę; gdy duch w nią wejdzie, zostawia ślady stóp.","sv":[[8,0,"2 użycia"],[39,2500,"3 użycia"],[65,5000,"3 użycia, spowalnia ducha na 2 s podczas polowania"]]},{"id":"parabolik","ad":"Mikrofon paraboliczny","fiyat":50,"max":2,"tur":"elektronik","aciklama":"Słyszy odległe paranormalne dźwięki (krzyk Zmory, Myling).","sv":[[5,0,"20 m, szeroki"],[32,3000,"30 m, ekran"],[70,5000,"30 m, wskaźnik kierunku i odległości"]]},{"id":"hareket","ad":"Czujnik ruchu","fiyat":100,"max":4,"tur":"elektronik","aciklama":"Ostrzega światłem i dźwiękiem, gdy przechodzi duch; widać go na mapie w furgonetce.","sv":[[3,0,"Kształt linii, alarm świetlny"],[42,2500,"Kształt linii i wąski, światło i dźwięk"],[70,8000,"Pełny obszar 1,5 m, skanowanie"]]},{"id":"sessensor","ad":"Czujnik dźwięku","fiyat":80,"max":4,"tur":"elektronik","aciklama":"Przesyła do furgonetki dźwięki ze swojego obszaru; pomaga znaleźć ulubiony pokój.","sv":[[10,0,"5 i 10 m"],[32,3000,"5 / 10 / 15 m, rozmiar ustawiany z furgonetki"],[52,1500,"Kształty pełny, szeroki i boczny"]]},{"id":"kayit","ad":"Dyktafon","fiyat":30,"max":2,"tur":"elektronik","aciklama":"Nagrywa paranormalne dźwięki i daje nagrodę.","sv":[[4,0,"3 m"],[39,3000,"5 m, ekran, premia za dźwięk +1 $"],[60,5000,"5 m, kierunek i odległość, premia za dźwięk +2 $"]]},{"id":"ates","ad":"Świeca (Firelight)","fiyat":15,"max":4,"tur":"isik","aciklama":"Zapalona zmniejsza utratę poczytalności. Onryo ją zdmuchuje.","sv":[[12,0,"2 m, 5 min, zmniejsza spadek poczytalności o 33%"],[37,3000,"10 min, 50%, działa bez trzymania"],[75,10000,"Stałe, 66%, wodoodporne, całe zlecenie"]]},{"id":"cakmak","ad":"Zapalniczka (Igniter)","fiyat":10,"max":4,"tur":"diger","aciklama":"Zapala świece, ogniska i kadzidło.","sv":[[12,0,"Zapałki: 10 użyć, 10 s"],[37,500,"Zapalniczka gazowa, 5 min"],[52,750,"Stała, 10 min, wodoodporna"]]},{"id":"tutsu","ad":"Kadzidło (Incense)","fiyat":15,"max":4,"tur":"koruma","aciklama":"Poza polowaniem opóźnia następne (normalnie 90 s); podczas polowania oślepia ducha.","sv":[[14,0,"3 m, oślepia na 5 s"],[37,3500,"4 m, oślepia + spowalnia na 5 s"],[80,15000,"5 m, stałe, oślepia + zatrzymuje na 5 s"]]},{"id":"ilac","ad":"Leki","fiyat":20,"max":4,"tur":"koruma","aciklama":"Przywracają poczytalność (ile, zależy od poziomu trudności).","sv":[[14,0,"Przywraca w 20 s"],[39,2000,"Przywraca w 10 s"],[75,5000,"10 s, 10 s prędkości sprintu"]]},{"id":"kafa","ad":"Sprzęt na głowę","fiyat":60,"max":4,"tur":"elektronik","aciklama":"Zakłada się go na głowę. Zależnie od poziomu: kamera, latarka lub noktowizja.","sv":[[13,0,"Kamera na głowie, obraz na żywo do furgonetki"],[42,10000,"Czołówka"],[80,10000,"Gogle noktowizyjne"]]},{"id":"tripod","ad":"Statyw","fiyat":null,"max":4,"tur":"diger","aciklama":"Trzyma kamerę wideo nieruchomo; poziomy 2 i 3 obraca się z monitora kamer w furgonetce.","sv":[[null,0,"Stała pozycja"],[null,5000,"Można obracać z furgonetki"],[null,3000,"Można obracać z furgonetki, szersza"]]}],"lanetli":[{"id":"ouija","ad":"Tablica Ouija","ikon":"ouija","ozet":"Zadajesz duchowi pytania i dostajesz odpowiedzi; każde pytanie kosztuje poczytalność.","nasil":"Pytaj z odległości do 5 m, na tym samym piętrze, z włączonym mikrofonem. Aby zakończyć, powiedz \"Goodbye\".","bedel":"5% / 20% / 50% zależnie od pytania. Jeśli brakuje ci poczytalności, tablica pęka i zaczyna się polowanie z 1 s zapasu.","tablo":[["5%","Ile masz lat? · Jak dawno umarłeś? · Jak umarłeś? · Dlaczego tu jesteś? · Czego chcesz? · Jaka jest moja poczytalność?"],["20%","Ile osób jest w pokoju? · Czy jesteśmy sami? · Gdzie jest twoje ciało? · Gdzie umarłeś? · Jesteś tutaj? · Jesteś blisko?"],["50%","Gdzie jesteś? · Jaki jest twój ulubiony pokój? · Gdzie jest twój pokój?"],["Za darmo","Chowany (hide and seek) · Goodbye"]],"ipucu":["Pytanie \"Gdzie jesteś?\" zdradza ulubiony pokój, ale kosztuje 50%.","Wiek Thaye rośnie, gdy się starzeje: zapytaj o wiek dwa razy.","Na koniec zawsze powiedz \"Goodbye\"."]},{"id":"muzik","ad":"Pozytywka","ikon":"muzik","ozet":"Gdy gra, duch idzie do dźwięku; poczytalność osób w pobliżu spada.","nasil":"Trzymaj ją i włącz. Jeśli duch jest w promieniu 5 m, idzie za dźwiękiem.","bedel":"Wszyscy w promieniu 3 m tracą 2,6% poczytalności na sekundę.","tablo":[["Pęka","Jeśli duch podejdzie na 1 m, trwa polowanie albo poczytalność trzymającego spadnie do 0% → polowanie z 1 s zapasu."]],"ipucu":["Szybki sposób na znalezienie ulubionego pokoju.","Przy Yokai zasięg jest o połowę mniejszy."]},{"id":"tarot","ad":"Karty tarota","ikon":"tarot","ozet":"Talia 10 kart; każda karta ma inny efekt.","nasil":"Weź talię i ciągnij karty po jednej.","bedel":"Zależy od karty. Wisielec zabija cię natychmiast.","tablo":[["Słońce","Poczytalność wynosi 100%."],["Księżyc","Poczytalność spada do 0%."],["Koło Fortuny","+25% lub -25% poczytalności."],["Wisielec","Zabija tego, kto ją wyciągnie."],["Śmierć","Rozpoczyna przeklęte polowanie."],["Kapłanka","Wskrzesza martwego członka drużyny (albo zostaje na następną śmierć)."],["Wieża","Duch wykonuje interakcję (niepotwierdzone przez wiki)."],["Diabeł","Wywołuje wydarzenie ducha (niepotwierdzone przez wiki)."],["Pustelnik","Na jakiś czas zatrzymuje ducha w jego pokoju (niepotwierdzone przez wiki)."],["Głupiec","Nic nie robi, udaje inną kartę (niepotwierdzone przez wiki)."]],"ipucu":["Przy niskiej poczytalności liczenie na Słońce kusi, ale ryzyko Wisielca jest zawsze.","Szanse na poszczególne karty nie są potwierdzone na wiki."]},{"id":"cember","ad":"Krąg przywołania","ikon":"cember","ozet":"Zapalenie świec przywołuje ducha na środek kręgu, a potem zaczyna się polowanie.","nasil":"Zapal zapalniczką 5 świec kręgu po kolei.","bedel":"Każda świeca zabiera 16% poczytalności wszystkim w promieniu 3 m.","tablo":[["Ostatnia świeca","Duch pojawia się w kręgu (okazja do zdjęcia), potem zaczyna się przeklęte polowanie."]],"ipucu":["Wcześniej wybierz kryjówkę.","Dobre, żeby zobaczyć ducha i do celu \"zdjęcie ducha\"."]},{"id":"ayna","ad":"Nawiedzone lustro","ikon":"ayna","ozet":"Spojrzenie w nie pokazuje ulubiony pokój.","nasil":"Weź je i spójrz; lustro pokazuje pokój ducha.","bedel":"7,5% na sekundę podczas patrzenia, co najmniej 20%. Gdy poczytalność spadnie do 0%, lustro pęka i zaczyna się przeklęte polowanie.","tablo":[],"ipucu":["Najszybszy sposób na znalezienie ulubionego pokoju.","Spójrz krótko i od razu schowaj."]},{"id":"vudu","ad":"Laleczka voodoo","ikon":"vudu","ozet":"Każda szpilka zmusza ducha do interakcji.","nasil":"Użyj laleczki; wbija się losowa szpilka.","bedel":"5% za szpilkę; szpilka w serce kosztuje 10% i rozpoczyna przeklęte polowanie.","tablo":[],"ipucu":["Można jej użyć do szybkiego szukania dowodów EMF 5 lub odcisków.","Przy Bliźniakach część szpilek nie wywołuje interakcji."]},{"id":"pence","ad":"Małpia łapa","ikon":"pence","ozet":"Wypowiadasz życzenia; każde ma swoją cenę.","nasil":"Wypowiedz życzenie na głos z włączonym mikrofonem.","bedel":"Zależy od życzenia.","tablo":[["I wish for sanity","Poczytalność spada do 50%; do końca zlecenia utrata poczytalności w ciemności jest ×1,5."],["I wish to trap the ghost","Duch przez jakiś czas nie wędruje, potem zaczyna się polowanie."],["I wish for life","Wskrzesza martwego członka drużyny; 50% szans, że zginiesz ty."],["I wish to be safe","Podczas polowań duch słyszy głosy i elektronikę z każdego miejsca."],["I wish for knowledge","Skreśla w dzienniku dowód, którego duch NIE ma (tylko u ciebie)."],["Życzenia pogodowe","Deszcz, mgła, śnieg, wschód słońca, bezchmurnie: pogoda się zmienia, 25% poczytalności."]],"ipucu":["Życzenie wiedzy to najbezpieczniejszy sposób na zawężenie dowodów.","Martwi nie mogą używać łapy."]}],"lanetliKural":["Użycie dowolnego przeklętego przedmiotu kończy czas przygotowania.","Przeklęte polowania ignorują poczytalność, kadzidło, czas przygotowania i odnowienie polowania.","Laleczka voodoo (pierwsza szpilka), rozbicie Pozytywki, tarot i Lustro raz na zlecenie dodają +20 s do wszystkich polowań.","Na poziomach Amator, Średni, Profesjonalista, Koszmar i Apocalypse I pojawia się 1 przeklęty przedmiot na zlecenie. Na Treningu, Szaleństwie i Apocalypse II/III nie ma żadnego.","Nieużyty krucyfiks poziomu 3 zapobiega jednemu przeklętemu polowaniu (zużywa oba ładunki)."],"haritalar":[{"id":"tanglewood","ad":"6 Tanglewood Drive","boyut":"kucuk","seviye":1,"kat":"Piwnica + parter","oda":12,"sigorta":"Garaż, piwnica","saklanma":6,"not":"Parterowy dom z jednopokojową piwnicą. Szafki w garażu i szafy przy wejściu obok pokoju Nancy nie da się zablokować przedmiotami.","lanet":["Piwnica","Salon","Start","Sypialnia","Piwnica","Pokój Nancy","Garaż"]},{"id":"ridgeview","ad":"10 Ridgeview Court","boyut":"kucuk","seviye":2,"kat":"Piwnica + parter + piętro","oda":16,"sigorta":"Piwnica (2), garaż","saklanma":10,"not":"Dwie szafki w garażu i trzy na korytarzu na piętrze są bezpieczne i nie da się ich zablokować przedmiotami.","lanet":["Pralnia","Start","Parter","Pokój dziewczynki","Piwnica","Korytarz","Pokój chłopca"]},{"id":"edgefield","ad":"42 Edgefield Road","boyut":"kucuk","seviye":2,"kat":"Piwnica + parter + piętro","oda":16,"sigorta":"Garaż, piwnica","saklanma":8,"not":"Na piętrze 6 sypialni wychodzi na jeden korytarz. Mapa jest przebudowywana w aktualizacji z 8 grudnia 2026: układ zostaje, zmienia się wygląd i interakcje.","lanet":["Pralnia","Korytarz","Korytarz","Salon","Piwnica","Duża niebieska sypialnia","Pomarańczowa sypialnia"]},{"id":"grafton","ad":"Grafton Farmhouse","boyut":"kucuk","seviye":4,"kat":"Parter + piętro + strych","oda":14,"sigorta":"Pralnia, korytarz na piętrze","saklanma":9,"not":"Biblioteka i gabinet są na parterze, strych to jeden pokój. Wszystkie kryjówki można zablokować przedmiotami.","lanet":["Strych","Biblioteka","Główna sypialnia","Sypialnia z dwoma łóżkami","Pokój dziecięcy","Gabinet","Jadalnia"]},{"id":"nells","ad":"Nell's Diner","boyut":"kucuk","seviye":5,"kat":"Jedno piętro","oda":13,"sigorta":"Korytarz dla personelu, schowek woźnego, na zewnątrz","saklanma":6,"not":"Część dla klientów i część dla personelu. 3 drzwi zewnętrzne. Dwie kryjówki za ladą są bezpieczne.","lanet":["Schowek woźnego","Lada","Pokój socjalny","Biuro kierownika","Toaleta męska","Sala jadalna","Kuchnia"]},{"id":"willow","ad":"13 Willow Street","boyut":"kucuk","seviye":6,"kat":"Piwnica + parter","oda":10,"sigorta":"Pralnia w piwnicy, siłownia","saklanma":8,"not":"Piwnica dzieli się na bar, salon i pralnię.","lanet":["Salon w piwnicy","Bar w piwnicy","Siłownia","Salon","Kuchnia","Główna sypialnia","Studio"]},{"id":"woodwind","ad":"Camp Woodwind","boyut":"kucuk","seviye":13,"kat":"Otwarty teren","oda":11,"sigorta":"Namiot jadalny","saklanma":7,"not":"Namioty wokół ogniska. Większość mapy to otwarty teren, a kryjówki są na zewnątrz.","lanet":["Namiot do zabawy","Na zewnątrz","Na zewnątrz","Żółty namiot","Namiot jadalny","Strefa dla dzieci","Na zewnątrz"]},{"id":"bleasdale","ad":"Bleasdale Farmhouse","boyut":"orta","seviye":4,"kat":"Parter + piętro + strych","oda":20,"sigorta":"Korytarz na strychu, pralnia, weranda ogrodowa","saklanma":10,"not":"Duży dom na farmie w lesie, 2 drzwi zewnętrzne. Herbaciarnia, pokój z trofeami, gabinet.","lanet":["Salon","Sypialnia na strychu","Pokój z trofeami","Herbaciarnia","Pralnia","Główna sypialnia","Gabinet"]},{"id":"maple","ad":"Maple Lodge Campsite","boyut":"orta","seviye":13,"kat":"Kemping + dwupiętrowy domek","oda":28,"sigorta":"Generator (5 możliwych miejsc)","saklanma":15,"not":"Zamiast bezpieczników jest generator. Namioty, toalety, recepcja, pomost. 4 drzwi zewnętrzne.","lanet":["Schowek woźnego","Miejsce piknikowe","Recepcja","Na zewnątrz","Kuchnia w domku","Na zewnątrz","Magazyn personelu"]},{"id":"prison","ad":"Prison","boyut":"orta","seviye":11,"kat":"Parter + piętro","oda":29,"sigorta":"Gabinet naczelnika, gabinet szefa ochrony, na zewnątrz, kontrola odwiedzających","saklanma":4,"not":"Bloki cel A i B ciągną się wzdłuż głównego korytarza. Bardzo mało kryjówek (4). Wersja ograniczona ma 2 sekcje i liczy się jako mała mapa.","lanet":["Start","Start","Start","Start","Start","Start","Start"]},{"id":"pointhope","ad":"Point Hope","boyut":"orta","seviye":15,"kat":"Latarnia morska z 10 piętrami","oda":13,"sigorta":"1. piętro salon, 2. piętro kuchnia, 4. piętro pokój gier, 6. piętro korytarz","saklanma":11,"not":"Zwykle jeden pokój na piętro, schody biegną przez wszystkie piętra. Na szczycie laterna i balkon. Wersja ograniczona liczy się jako mała mapa.","lanet":["Pokój gier","?","?","Główna sypialnia","Łazienka","Pokój dziecięcy","Pomieszczenie techniczne"]},{"id":"brownstone","ad":"Brownstone High School","boyut":"buyuk","seviye":8,"kat":"Parter + piętro","oda":58,"sigorta":"Magazyn 1, magazyn 2, główny korytarz na 1. piętrze, na zewnątrz","saklanma":21,"not":"Hol, stołówka, biblioteka, boisko do koszykówki, szatnie. Wersja ograniczona ma 5 sekcji i liczy się jako średnia mapa.","lanet":["Hol","Hol","Hol","Hol","Główny korytarz na 1. piętrze","Główny korytarz na 1. piętrze","Hol"]},{"id":"sunny","ad":"Sunny Meadows","boyut":"buyuk","seviye":17,"kat":"Piwnica + parter","oda":69,"sigorta":"Wejście (2), kotłownia, dziedziniec, pralnia, korytarz w piwnicy","saklanma":26,"not":"Szpital psychiatryczny: oddziały kobiecy i męski, dziedziniec, kaplica, kostnica w piwnicy. 70 drzwi. Wersja ograniczona ma 5 sekcji i liczy się jako średnia mapa.","lanet":["Kaplica","Kaplica","Kaplica","Kaplica","Kaplica","Kaplica","Kaplica"]}],"haritaBoyut":{"kucuk":{"ad":"Mała","av":[15,20,30],"olum":15,"isik":10,"karanlik":[0.09,0.12],"raiju":6},"orta":{"ad":"Średni","av":[30,40,50],"olum":20,"isik":9,"karanlik":[0.05,0.08],"raiju":8},"buyuk":{"ad":"Duża","av":[40,50,60],"olum":25,"isik":8,"karanlik":[0.03,0.05],"raiju":10}},"kisitli":[["Prison Restricted","kucuk","Odcinki: 2"],["Point Hope Restricted","kucuk","Odcinki: 1"],["Brownstone High School Restricted","orta","Odcinki: 5"],["Sunny Meadows Restricted","orta","5 sekcji, ta sama nie trafia się dwa razy z rzędu"]],"zorlukSutun":["Trening","Amator","Średni","Profesjonalista","Koszmar","Szaleństwo","Apocalypse I","Apocalypse II","Apocalypse III"],"zorlukKanit":[3,3,3,3,2,1,2,1,0],"zorlukGrace":[5,5,4,3,2,2,2,2,0],"zorlukAvUzun":[0,0,1,2,2,2,2,2,2],"zorlukHazirlik":[300,300,120,0,0,0,0,0,0],"zorlukIlac":[40,40,35,30,25,20,20,5,0],"zorlukKat":[0,1,2,3,4,6,6,10,15],"zorlukTablo":[["Poziom odblokowania","0","0","10","20","30","40","50","50","50"],["Mnożnik nagrody","x0","x1","x2","x3","x4","x6","x6","x10","x15"],["Początkowa poczytalność","100%","100%","100%","100%","100%","75%","75%","50%","0%"],["Tempo utraty poczytalności","50%","100%","150%","200%","200%","200%","200%","200%","200%"],["Ile przywracają leki","40%","40%","35%","30%","25%","20%","20%","5%","0%"],["Pokazywane dowody","3","3","3","3","2","1","2","1","0"],["Czas przygotowania","5 min","5 min","2 min","Brak","Brak","Brak","Brak","Brak","Brak"],["Czas polowania","Krótki","Krótki","Średni","Długi","Długi","Długi","Długi","Długi","Długi"],["Zapas na początku polowania","5 s","5 s","4 s","3 s","2 s","2 s","2 s","2 s","0 s"],["Śmierć wydłuża polowanie","Nie","Nie","Nie","Nie","Mało","Mało","Dużo","Dużo","Dużo"],["Prędkość ducha","100%","100%","100%","100%","100%","100%","150%","150%","150%"],["Prędkość gracza","100%","100%","100%","100%","100%","100%","100%","75%","50%"],["Sprint","Tak","Tak","Tak","Tak","Tak","Tak","Brak","Brak","Brak"],["Latarka","Tak","Tak","Tak","Tak","Tak","Tak","Tak","Tak","Brak"],["Aktywność","Wysoka","Wysoka","Średni","Niska","Niska","Niska","Niska","Niska","Niska"],["Częstotliwość wydarzeń","Niska","Niska","Średni","Średni","Wysoka","Wysoka","Niska","Niska","Niska"],["Wędrowanie","Niska","Średni","Średni","Wysoka","Wysoka","Wysoka","Wysoka","Wysoka","Wysoka"],["Ulubiony pokój się zmienia","Nie","Nie","Nie","Mało","Średni","Dużo","Dużo","Dużo","Dużo"],["Czas trwania odcisków","Bez limitu","120 s","120 s","120 s","120 s","60 s","60 s","60 s","15 s"],["Drzwi otwarte na starcie","Brak","Brak","Mało","Średni","Dużo","Dużo","Dużo","Dużo","Dużo"],["Kryjówki","Bardzo dużo","Bardzo dużo","Dużo","Średni","Mało","Mało","Brak","Brak","Brak"],["Bezpieczniki na starcie","Włączone","Włączone","Wyłączone","Wyłączone","Wyłączone","Wyłączone","Włączone","Zepsute","Zepsute"],["Bezpieczniki widoczne na mapie","Tak","Tak","Tak","Tak","Brak","Brak","Brak","Brak","Brak"],["Monitor poczytalności","Tak","Tak","Tak","Tak","Brak","Brak","Tak","Brak","Brak"],["Przeklęte przedmioty","0","1","1","1","1","0","1","0","0"]],"ozelAyar":[["Początkowa poczytalność","0%, 25, 50, 75, 100"],["Tempo utraty poczytalności","0%, 50, 100, 150, 200 (0 = brak biernej utraty)"],["Ilość z leków","12 opcji od 0% do 100%"],["Sprint","Wył., wł., bez limitu"],["Prędkość gracza","50%–150"],["Pokazywane dowody","0–3"],["Prędkość ducha","50%–150"],["Czas polowania","Niska, średnia, wysoka"],["Zapas na początku polowania","0–5 s"],["Śmierć wydłuża polowanie","Wył., mały, średni, duży"],["Szansa na odciski","25%, 50, 75, 100"],["Czas trwania odcisków","15 s – bez limitu"],["Czas przygotowania","0, 30, 60, 120, 180, 240, 300 s"],["Pogoda","Losowa albo jedna z 7 (bez Krwawego Księżyca)"],["Bezpieczniki","Zepsute, wyłączone, włączone"],["Przeklęte przedmioty","0–7, losowo albo wybrane"],["Przyjazny duch","Nikt nie ginie, brak polowań, brak nagrody"],["Wybór ducha","Losowy albo wybrany (wybrany = brak nagrody)"]],"challenge":[["Lights out!","6 Tanglewood","Bez latarek, zepsuty prąd, świece, Pozytywka."],["Speed Demons","Maple Lodge","Ty i duch o 50% szybsi, duch bardziej aktywny, Małpia łapa."],["Detectives only","42 Edgefield","Bez dowodów, sprzęt poziomu 1, Tablica Ouija."],["Hide and Seek: Seeker","Brownstone","Przyjazny duch, bez spadku poczytalności, sprzęt poziomu 3."],["Hide and Seek: Hide!","Point Hope","Startowa poczytalność 0%, bez leków, 60 s przygotowania, dużo kryjówek, śmierci wydłużają polowania."],["Frostbitten","Camp Woodwind","Śnieg; ty i duch o 25% wolniejsi, zepsuty prąd, leki 100%."],["Do as I Command","Sunny Meadows","Wszystkie 7 przeklętych przedmiotów, sprzęt poziomu 3."],["Tortoise and the Hare: Hare","Bleasdale","Ty o 25% szybszy, duch o połowę wolniejszy, poziom 1."],["Tortoise and the Hare: Tortoise","Grafton","Ty o 25% wolniejszy, duch o 50% szybszy, poziom 2."],["Gotta Go Fast!","Prison","Startowa poczytalność 0%, bez leków, ty i duch o 25% szybsi, bez kryjówek, zepsuty prąd."],["Sanity Survival","10 Ridgeview","Startowa poczytalność 75%, bez leków, 2 dowody, zepsuty prąd, Karty tarota i Laleczka voodoo."],["Speedrun!","6 Tanglewood","Ty o 50% szybszy, prąd włączony, 7 losowych przeklętych przedmiotów, poziom 3."],["Survival of the Fittest","42 Edgefield","Startowa poczytalność 0%, bez leków, bez dowodów, Małpia łapa."],["Primitive","10 Ridgeview","Żadnej elektroniki poza termometrem i UV, zepsuty prąd, 5 min przygotowania, Tablica Ouija."],["Vulnerable","13 Willow","Bez kryjówek; bez krucyfiksu, kadzidła i leków; Laleczka voodoo."],["Missed delivery","Brownstone","Brakuje części twojego zwykłego sprzętu."],["Audio only","Bleasdale","Sprzęt audio zamiast kamer, 5 min przygotowania, prąd włączony, Pozytywka."],["Technophilia","Bleasdale","Tylko elektronika; bez krucyfiksu, świec, książki, zapalniczki, kadzidła i soli; Karty tarota."],["No Evidence","Grafton","Bez dowodów, Nawiedzone lustro."],["The Apocalypse Draws Near","Sunny Meadows Restricted","Zasady Apocalypse III (gracz z normalną prędkością), duch o 50% szybszy, ulewa."],["Slow and Steady","Camp Woodwind","Duch o połowę wolniejszy, ulewa, startowa poczytalność 0%, bez leków, bez kryjówek."],["Paranormal Paparazzi","Point Hope","2 min przygotowania, bez leków i termometru, Małpia łapa."],["Hide and seek: Extreme","Camp Woodwind","Startowa poczytalność 0%, bez leków, bez latarek, duch o 50% szybszy, 60 s przygotowania, Małpia łapa."],["Glow in the Dark","42 Edgefield","Zepsuty prąd, brakuje części sprzętu."],["Deja Vu","6 Tanglewood","Bez sprintu, duch o 25% wolniejszy, lekki deszcz, bez kryjówek, Tablica Ouija."],["Tag! You're it!","Brownstone","Startowa poczytalność 0%, bez leków, ty o 50% szybszy, duch może zabić w 1. sekundzie polowania."]],"gorevler":[[25,"Zrób zdjęcie czytnika EMF pokazującego dowolną wartość (EMF 2+).","EMF + Aparat"],[25,"Zrób zdjęcie ducha (podczas zdarzenia, polowania albo jako sylwetki w D.O.T.S.).","Aparat"],[25,"Nagraj film z duchem (podczas zdarzenia, polowania albo jako sylwetkę w D.O.T.S.).","Kamera wideo"],[25,"Zrób 3 unikalne zdjęcia aparatem.","Aparat"],[25,"Nagraj 3 unikalne filmy kamerą wideo.","Kamera wideo"],[25,"Nagraj 2 unikalne paranormalne dźwięki dyktafonem.","Dyktafon"],[25,"Spraw, by duch uruchomił postawiony przez ciebie czujnik ruchu.","Czujnik ruchu"],[25,"Spraw, by krucyfiks powstrzymał polowanie.","Krucyfiks"],[25,"Ktoś z drużyny musi zobaczyć zdarzenie ducha.","Brak"],[25,"Drużyna musi uciec przed polowaniem: ktoś wchodzi w pole widzenia ducha i nikt nie ginie.","Brak"],[25,"Obniż średnią poczytalność drużyny do 25% lub mniej.","Brak"],[25,"Usłysz paranormalny dźwięk przez mikrofon paraboliczny.","Mikrofon paraboliczny"],[30,"Zapal kadzidło blisko ducha.","Kadzidło + zapalniczka"],[30,"Oślep ducha kadzidłem, gdy kogoś goni.","Kadzidło + zapalniczka"],[30,"Spraw, by duch zgasił zapaloną świecę (Firelight).","Świeca + zapalniczka"]],"medya":{"foto":[["Duch · Duch-cień · Półprzezroczysty duch",15,3],["Mglista postać (mist)",15,null],["Duch w D.O.T.S. · Spalony krucyfiks · Pismo ducha · Odcisk Obake",10,2],["EMF 5 · Ujemne temperatury",10,null],["Zwłoki · Brudna woda · Odcisk palca · Ślad stopy · Lewitujący przedmiot",5,1],["Kość · Odczyt EMF (2–4) · Dowolny przeklęty przedmiot",5,null]],"video":[["Polujący duch · Przemiana Obake",20,5],["Duch · Duch-cień · Półprzezroczysty duch",15,3],["Mglista postać (mist)",15,null],["Duch w D.O.T.S. · Spalony krucyfiks · Nadepnięta sól · Pismo ducha · Migające światło · Pękająca żarówka",10,2],["Kule duchów",10,null],["Ruch drzwi · Interakcja · Rzucony przedmiot · Włącznik światła · Bezpieczniki · Czujnik ruchu · Zgaszony ogień · Interakcja z ogniem · Zniekształcona muzyka (radio) · Fotel bujany · Zwłoki · Krucyfiks ścienny/w kaplicy",5,1],["Tablica Ouija",5,null]],"ses":[["Polujący duch",20,5],["Wydarzenie ducha · Mglista postać",15,3],["Krzyk Zmory · Oddech Deogena · Odpowiedź Spirit Box · Spalony krucyfiks · EMF 5 · Pismo ducha",10,2],["Jęk · Śmiech · Mowa · Szept · Opętana zabawka · Zniekształcona muzyka · Zgaszony ogień · Pozytywka · Ouija",5,1]]},"olaylar":[["Idzie do ciebie","Pojawia się i idzie w twoją stronę; światła w pokoju gasną. 5–10 s."],["Śpiewa","Stoi w miejscu i śpiewa. Do 16 s."],["Światła","Światła gasną, robią się czerwone albo pękają. 2–5 s."],["Mgła","Duch jest niewidzialny; szara mgła sunie w twoją stronę. 5–10 s."],["Pojawia się w pokoju","Pojawia się na chwilę, gdy jesteś w jego pokoju. Do 3 s."]],"rutbe":[[0,"Stażysta"],[1,"Rekrut"],[2,"Śledczy"],[3,"Prywatny detektyw"],[4,"Detektyw"],[5,"Technik"],[6,"Specjalista"],[7,"Analityk"],[8,"Agent"],[9,"Operator"],[10,"Komisarz"]]};for(var k in T)PH[k]=T[k];})(typeof window!=="undefined"?window:globalThis);

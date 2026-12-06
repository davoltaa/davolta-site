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

;(function(g){var PH=g.PH;var T={"kanitDetay":{"emf":{"nasil":"Quando o fantasma toca ou arremessa algo, ou aparece, deixa uma leitura de EMF no local. Num fantasma com evidência EMF 5, 1/3 dessas leituras dão 5.","ipucu":["EMF 2-4 aparece com qualquer fantasma; só o 5 é evidência.","Deixe o leitor perto de objetos, portas e interruptores.","Alcance: Nível 1 1,7 m · Nível 2 2 m · Nível 3 3,5 m (acompanha 3 pontos)."],"tuzak":"Também aparece EMF quando um Espectro se teletransporta, quando uma Aparição anda ou quando o disjuntor é usado; mas se não for 5, não é evidência."},"dots":{"nasil":"Enquanto vagueia, 1 a cada 3 passeios tem uma aparição de 6 segundos no D.O.T.S. Ele anda como uma silhueta entre os pontos verdes.","ipucu":["Coloque o projetor na sala favorita ou numa entrada.","Às vezes só aparece na câmera: aponte uma câmera de vídeo também.","O Goryo só mostra com a sala vazia e na câmera."],"tuzak":"Passa rápido; não tire os olhos. Saia do cômodo para o teste do Goryo."},"uv":{"nasil":"Quando o fantasma toca numa porta, interruptor ou janela, deixa digitais/marcas de mão; ao pisar no sal deixa pegadas. Aparecem com a lanterna UV.","ipucu":["Nas dificuldades padrão o fantasma deixa marcas em tudo que toca.","As marcas somem depois de 2 min (1 min na Insanidade e no Apocalypse).","Jogar sal é um jeito fácil de pegar pegadas."],"tuzak":"As digitais do Obake são mais raras e somem mais rápido; uma digital de seis dedos é a assinatura do Obake."},"orb":{"nasil":"Pequenos pontos de luz flutuando num ponto aleatório da sala favorita. Só aparecem na câmera (câmera de vídeo, monitor do caminhão, câmera do equipamento de cabeça).","ipucu":["Aponte a câmera num ângulo amplo da sala e ligue a visão noturna.","Se a sala favorita mudar, os orbes mudam junto."],"tuzak":"O Mímico sempre deixa orbes: não descarte o Mímico só porque viu orbes!"},"yazi":{"nasil":"Coloque o livro perto do fantasma. Quando ele notar, vai escrever ou desenhar algo dentro.","ipucu":["Chance de escrever: Nível 1 51% · Nível 2 67% · Nível 3 76%.","Depois de uma tentativa falha espera 45–89 s.","Nunca escreve durante a caçada. A Sombra só escreve com a sala vazia."],"tuzak":"O fantasma pode arremessar o livro; arremessar não conta como escrita."},"sb":{"nasil":"Ligue a Spirit Box na sala do fantasma com as luzes apagadas e faça uma pergunta. A resposta vem como voz e como sinal na tela.","ipucu":["Fique na mesma sala e perto do fantasma (Nível 1 3 m, 2 4 m, 3 5 m).","Apague as luzes (se a energia estiver cortada, tudo bem).","Metade dos fantasmas só responde a um jogador sozinho; isso aparece no quadro do caminhão.","Chance de resposta por pergunta: 60% / 70% / 80%."],"tuzak":"O Deogen pode responder com respiração pesada a menos de 1 m. O Moroi pode amaldiçoar o jogador a quem responde."},"buz":{"nasil":"A sala do fantasma esfria rápido no começo e depois ~2°C por minuto. Só os fantasmas com essa evidência ficam abaixo de 0°C (mínimo -10°C).","ipucu":["Ver abaixo de 0°C é evidência; os outros fantasmas param em 1°C.","O termômetro pode marcar até 3°C a mais (2°C no Nível 3).","Abaixo de 5°C dá para ver a respiração do jogador."],"tuzak":"Um cômodo frio sozinho não é evidência; o bafo gelado do Hantu durante as caçadas também não."}},"spiritSorular":[["Where are you?","Onde você está?"],["Are you here?","Você está aqui?"],["Give us a sign","Dê-nos um sinal"],["How old are you?","Quantos anos você tem?"],["Are you male or female?","Você é homem ou mulher?"],["What do you want?","O que você quer?"],["Are you close?","Você está perto?"],["Can you speak?","Você consegue falar?"],["Is anyone here?","Tem alguém aqui?"]],"ekipman":[{"id":"emf","ad":"Leitor de EMF","fiyat":45,"max":2,"kanit":"emf","baslangic":true,"tur":"elektronik","aciklama":"Mede o campo eletromagnético. O nível 5 é evidência.","sv":[[0,0,"Sensibilidade 1/3, alcance de 1,7 m"],[18,3000,"Sensibilidade 2/3, 2 m, alerta sonoro, 5 LEDs"],[46,4500,"Sensibilidade 3/3, 3,5 m, tela, indicador de direção e distância, rastreia 3 pontos"]]},{"id":"dots","ad":"Projetor D.O.T.S.","fiyat":65,"max":2,"kanit":"dots","baslangic":true,"tur":"elektronik","aciklama":"Projeta uma grade de pontos verdes; a silhueta do fantasma aparece quando ele passa.","sv":[[0,0,"Foco estreito de 5 m, colocado no chão"],[27,3000,"Luz de área de 2,5 m"],[49,3000,"Foco largo de 7 m, varre a área"]]},{"id":"uv","ad":"Lanterna UV","fiyat":35,"max":2,"kanit":"uv","baslangic":true,"tur":"isik","aciklama":"Deixa digitais e pegadas visíveis.","sv":[[0,0,"Feixe estreito, carga de 5 s"],[18,3000,"Bastão de luz (glowstick): 60 s, luz de área"],[46,2000,"Feixe largo, carga de 1,5 s"]]},{"id":"kamera","ad":"Câmera de Vídeo","fiyat":50,"max":4,"kanit":"orb","baslangic":true,"tur":"elektronik","aciklama":"Orbes só aparecem na câmera. Pode ser presa num tripé e assistida do caminhão.","sv":[[0,0,"Imagem 1/3, visão noturna"],[27,3000,"Imagem 2/3, bônus de vídeo +$1"],[49,3000,"Imagem 3/3, bônus de vídeo +$2"]]},{"id":"defter","ad":"Livro de Escrita Fantasma","fiyat":40,"max":2,"kanit":"yazi","baslangic":true,"tur":"diger","aciklama":"Coloque no chão; o fantasma pode escrever nele.","sv":[[0,0,"Chance de escrita 1/3, 3 m"],[23,3000,"2/3, 4 m"],[55,3000,"3/3, 5 m"]]},{"id":"sb","ad":"Spirit Box","fiyat":50,"max":2,"kanit":"sb","baslangic":true,"tur":"elektronik","aciklama":"Varre frequências de rádio para você ouvir as respostas do fantasma.","sv":[[0,0,"Áudio e respostas 1/3, 3 m"],[23,3000,"2/3, 4 m, tela"],[46,3000,"3/3, 5 m, tela de frequência dupla"]]},{"id":"termo","ad":"Termômetro","fiyat":30,"max":2,"kanit":"buz","baslangic":true,"tur":"diger","aciklama":"Mede a temperatura da sala. Abaixo de 0°C é evidência.","sv":[[0,0,"Precisão e velocidade de leitura 1/3"],[27,3000,"2/3"],[65,3000,"3/3"]]},{"id":"fener","ad":"Lanterna","fiyat":30,"max":4,"baslangic":true,"tur":"isik","aciklama":"Para enxergar no escuro. Pisca quando o fantasma está perto.","sv":[[0,0,"Brilho 1/3, estreita"],[18,3000,"2/3, estreita"],[34,3000,"3/3, larga"]]},{"id":"foto","ad":"Câmera Fotográfica","fiyat":40,"max":3,"tur":"elektronik","aciklama":"Rende dinheiro com fotos de evidências, do fantasma e de objetos.","sv":[[2,0,"3 s entre fotos"],[23,3000,"2 s, tela, bônus de foto +$1"],[55,5000,"1 s, bônus de foto +$2"]]},{"id":"hac","ad":"Crucifixo","fiyat":30,"max":2,"tur":"koruma","aciklama":"Impede uma caçada que começa dentro do alcance e queima.","sv":[[7,0,"3 m, 1 uso"],[34,4000,"4 m, 2 usos"],[80,20000,"5 m, 2 usos, também impede uma caçada amaldiçoada"]]},{"id":"tuz","ad":"Sal","fiyat":15,"max":3,"tur":"koruma","aciklama":"Jogado no chão; se o fantasma pisar, deixa pegadas.","sv":[[8,0,"2 usos"],[39,2500,"3 usos"],[65,5000,"3 usos, deixa o fantasma lento por 2 s durante uma caçada"]]},{"id":"parabolik","ad":"Microfone Parabólico","fiyat":50,"max":2,"tur":"elektronik","aciklama":"Capta sons paranormais distantes (grito da Banshee, Myling).","sv":[[5,0,"20 m, largo"],[32,3000,"30 m, tela"],[70,5000,"30 m, indicador de direção e distância"]]},{"id":"hareket","ad":"Sensor de Movimento","fiyat":100,"max":4,"tur":"elektronik","aciklama":"Avisa com luz e som quando o fantasma passa; aparece no mapa do caminhão.","sv":[[3,0,"Formato de linha, alerta com luz"],[42,2500,"Formato de linha e estreito, luz e som"],[70,8000,"Área total de 1,5 m, varredura"]]},{"id":"sessensor","ad":"Sensor de Som","fiyat":80,"max":4,"tur":"elektronik","aciklama":"Envia ao caminhão os sons da sua área; ajuda a achar o cômodo favorito.","sv":[[10,0,"5 e 10 m"],[32,3000,"5 / 10 / 15 m, tamanho definido no caminhão"],[52,1500,"Formatos total, largo e lateral"]]},{"id":"kayit","ad":"Gravador de Som","fiyat":30,"max":2,"tur":"elektronik","aciklama":"Grava sons paranormais e dá recompensa.","sv":[[4,0,"3 m"],[39,3000,"5 m, tela, bônus de som +$1"],[60,5000,"5 m, direção e distância, bônus de som +$2"]]},{"id":"ates","ad":"Vela (Firelight)","fiyat":15,"max":4,"tur":"isik","aciklama":"Acesa, reduz a perda de sanidade. O Onryo apaga.","sv":[[12,0,"2 m, 5 min, reduz a perda de sanidade em 33%"],[37,3000,"10 min, 50%, funciona sem segurar"],[75,10000,"Permanente, 66%, à prova d'água, o contrato inteiro"]]},{"id":"cakmak","ad":"Isqueiro (Igniter)","fiyat":10,"max":4,"tur":"diger","aciklama":"Acende velas, fogueiras e incenso.","sv":[[12,0,"Fósforos: 10 usos, 10 s"],[37,500,"Isqueiro a gás, 5 min"],[52,750,"Permanente, 10 min, à prova d'água"]]},{"id":"tutsu","ad":"Incenso (Incense)","fiyat":15,"max":4,"tur":"koruma","aciklama":"Fora de uma caçada, atrasa a próxima (normalmente 90 s); durante uma caçada, cega o fantasma.","sv":[[14,0,"3 m, cega por 5 s"],[37,3500,"4 m, cega + deixa lento por 5 s"],[80,15000,"5 m, permanente, cega + para por 5 s"]]},{"id":"ilac","ad":"Remédio de Sanidade","fiyat":20,"max":4,"tur":"koruma","aciklama":"Recupera sanidade (a quantidade depende da dificuldade).","sv":[[14,0,"Recupera em 20 s"],[39,2000,"Recupera em 10 s"],[75,5000,"10 s, 10 s de velocidade de corrida"]]},{"id":"kafa","ad":"Equipamento de Cabeça","fiyat":60,"max":4,"tur":"elektronik","aciklama":"Vai na cabeça. Conforme o nível, é uma câmera, uma lanterna ou visão noturna.","sv":[[13,0,"Câmera na cabeça, transmissão ao vivo para o caminhão"],[42,10000,"Lanterna de cabeça"],[80,10000,"Óculos de visão noturna"]]},{"id":"tripod","ad":"Tripé","fiyat":null,"max":4,"tur":"diger","aciklama":"Segura a câmera de vídeo; os níveis 2 e 3 giram pelo monitor de câmeras do caminhão.","sv":[[null,0,"Posição fixa"],[null,5000,"Pode ser girada do caminhão"],[null,3000,"Pode ser girada do caminhão, mais larga"]]}],"lanetli":[{"id":"ouija","ad":"Tabuleiro Ouija","ikon":"ouija","ozet":"Você faz perguntas ao fantasma e recebe respostas; cada pergunta custa sanidade.","nasil":"Pergunte a até 5 m, no mesmo andar, com o microfone ligado. Diga \"Goodbye\" para terminar.","bedel":"5% / 20% / 50% conforme a pergunta. Se a sua sanidade não bastar, o tabuleiro quebra e começa uma caçada com 1 s de tolerância.","tablo":[["5%","Quantos anos você tem? · Há quanto tempo você morreu? · Como você morreu? · Por que você está aqui? · O que você quer? · Como está a minha sanidade?"],["20%","Quantas pessoas há no cômodo? · Estamos sozinhos? · Onde está o seu corpo? · Onde você morreu? · Você está aqui? · Você está perto?"],["50%","Onde você está? · Qual é o seu cômodo favorito? · Onde é o seu cômodo?"],["Grátis","Esconde-esconde (hide and seek) · Goodbye"]],"ipucu":["A pergunta \"Onde você está?\" revela o cômodo favorito, mas custa 50%.","A idade do Thaye aumenta conforme ele envelhece: pergunte a idade duas vezes.","Sempre diga \"Goodbye\" ao terminar."]},{"id":"muzik","ad":"Caixa de Música","ikon":"muzik","ozet":"Ao tocar, o fantasma vai até o som; a sanidade de quem está perto cai.","nasil":"Segure e toque. Se o fantasma estiver a até 5 m, ele segue o som.","bedel":"Todos a até 3 m perdem 2,6% de sanidade por segundo.","tablo":[["Quebra","Se o fantasma chegar a 1 m, houver uma caçada ou a sanidade de quem segura chegar a 0% → caçada com 1 s de tolerância."]],"ipucu":["Um jeito rápido de achar o cômodo favorito.","Com um Yokai o alcance cai pela metade."]},{"id":"tarot","ad":"Cartas de Tarô","ikon":"tarot","ozet":"Um baralho de 10 cartas; cada carta tem um efeito diferente.","nasil":"Pegue o baralho e tire uma carta de cada vez.","bedel":"Depende da carta. O Enforcado mata você na hora.","tablo":[["O Sol","A sanidade vai para 100%."],["A Lua","A sanidade vai para 0%."],["A Roda da Fortuna","+25% ou -25% de sanidade."],["O Enforcado","Mata quem tirar a carta."],["A Morte","Inicia uma caçada amaldiçoada."],["A Sacerdotisa","Revive um colega morto (ou guarda para a próxima morte)."],["A Torre","O fantasma faz uma interação (não confirmado pela wiki)."],["O Diabo","Provoca um evento do fantasma (não confirmado pela wiki)."],["O Eremita","Prende o fantasma no cômodo dele por um tempo (não confirmado pela wiki)."],["O Louco","Não faz nada, se disfarça de outra carta (não confirmado pela wiki)."]],"ipucu":["Com a sanidade baixa, torcer pelo Sol é tentador, mas o risco do Enforcado sempre existe.","As chances de cada carta não estão confirmadas na wiki."]},{"id":"cember","ad":"Círculo de Invocação","ikon":"cember","ozet":"Acender as velas invoca o fantasma no centro do círculo; depois começa uma caçada.","nasil":"Acenda as 5 velas do círculo uma a uma com o isqueiro.","bedel":"Cada vela tira 16% de sanidade de todos a até 3 m.","tablo":[["Última vela","O fantasma aparece no círculo (chance de foto) e depois começa uma caçada amaldiçoada."]],"ipucu":["Escolha o esconderijo antes.","Bom para ver o fantasma e para o objetivo de \"foto do fantasma\"."]},{"id":"ayna","ad":"Espelho Assombrado","ikon":"ayna","ozet":"Olhar nele mostra o cômodo favorito.","nasil":"Pegue e olhe; o espelho mostra o cômodo do fantasma.","bedel":"7,5% por segundo enquanto olha, no mínimo 20%. Se a sanidade chegar a 0%, o espelho quebra e começa uma caçada amaldiçoada.","tablo":[],"ipucu":["O jeito mais rápido de achar o cômodo favorito.","Dê uma olhada rápida e guarde logo."]},{"id":"vudu","ad":"Boneco de Vodu","ikon":"vudu","ozet":"Cada alfinete força o fantasma a interagir.","nasil":"Use o boneco; um alfinete aleatório é cravado.","bedel":"5% por alfinete; o alfinete do coração custa 10% e começa uma caçada amaldiçoada.","tablo":[],"ipucu":["Dá para usar para procurar rápido as evidências EMF 5 ou digitais.","Com Os Gêmeos, alguns alfinetes não causam interação."]},{"id":"pence","ad":"Pata de Macaco","ikon":"pence","ozet":"Você faz desejos; cada desejo tem um preço.","nasil":"Diga o desejo em voz alta com o microfone ligado.","bedel":"Depende do desejo.","tablo":[["I wish for sanity","A sanidade vai a 50%; no resto do contrato, a perda de sanidade no escuro é ×1,5."],["I wish to trap the ghost","O fantasma não vagueia por um tempo; depois começa uma caçada."],["I wish for life","Revive um colega morto; 50% de chance de você morrer."],["I wish to be safe","Nas caçadas, o fantasma ouve vozes e eletrônicos de qualquer lugar."],["I wish for knowledge","Risca no seu diário uma evidência que o fantasma NÃO tem (só para você)."],["Desejos de clima","Chuva, neblina, neve, nascer do sol, céu limpo: o clima muda, 25% de sanidade."]],"ipucu":["O desejo de conhecimento é a opção mais segura para eliminar evidências.","Mortos não podem usar a pata."]}],"lanetliKural":["Usar qualquer item amaldiçoado encerra a fase de preparação.","Caçadas amaldiçoadas ignoram sanidade, incenso, fase de preparação e tempo de espera entre caçadas.","O Boneco de Vodu (primeiro alfinete), quebrar a Caixa de Música, o Tarô e o Espelho adicionam +20 s a todas as caçadas, uma vez por contrato.","No Amador, Intermediário, Profissional, Pesadelo e Apocalypse I aparece 1 item amaldiçoado por contrato. No Treinamento, Insanidade e Apocalypse II/III não aparece nenhum.","Um crucifixo de nível 3 não usado impede uma caçada amaldiçoada (gasta os dois usos)."],"haritalar":[{"id":"tanglewood","ad":"6 Tanglewood Drive","boyut":"kucuk","seviye":1,"kat":"Porão + térreo","oda":12,"sigorta":"Garagem, porão","saklanma":6,"not":"Casa térrea com porão de um só cômodo. O armário da garagem e o armário da entrada ao lado do quarto da Nancy não podem ser bloqueados com itens.","lanet":["Porão","Sala de estar","Início","Quarto","Porão","Quarto da Nancy","Garagem"]},{"id":"ridgeview","ad":"10 Ridgeview Court","boyut":"kucuk","seviye":2,"kat":"Porão + térreo + andar de cima","oda":16,"sigorta":"Porão (2), garagem","saklanma":10,"not":"Os dois armários da garagem e os três do corredor de cima são seguros e não podem ser bloqueados com itens.","lanet":["Lavanderia","Início","Térreo","Quarto da menina","Porão","Corredor","Quarto do menino"]},{"id":"edgefield","ad":"42 Edgefield Road","boyut":"kucuk","seviye":2,"kat":"Porão + térreo + andar de cima","oda":16,"sigorta":"Garagem, porão","saklanma":8,"not":"No andar de cima, 6 quartos dão para um único corredor. Está sendo reformulado na atualização de 8 de dezembro de 2026: a planta continua a mesma; o visual e as interações mudam.","lanet":["Lavanderia","Corredor","Corredor","Sala de estar","Porão","Quarto azul grande","Quarto laranja"]},{"id":"grafton","ad":"Grafton Farmhouse","boyut":"kucuk","seviye":4,"kat":"Térreo + andar de cima + sótão","oda":14,"sigorta":"Lavanderia, corredor de cima","saklanma":9,"not":"A biblioteca e o escritório ficam no térreo; o sótão é um cômodo só. Todos os esconderijos podem ser bloqueados com itens.","lanet":["Sótão","Biblioteca","Quarto principal","Quarto de solteiro duplo","Quarto do bebê","Escritório","Sala de jantar"]},{"id":"nells","ad":"Nell's Diner","boyut":"kucuk","seviye":5,"kat":"Um andar","oda":13,"sigorta":"Corredor dos funcionários, armário do zelador, área externa","saklanma":6,"not":"Uma área de clientes e outra de funcionários. 3 portas externas. Os dois esconderijos atrás do balcão são seguros.","lanet":["Armário do zelador","Balcão","Sala de descanso","Escritório do gerente","Banheiro masculino","Área de refeições","Cozinha"]},{"id":"willow","ad":"13 Willow Street","boyut":"kucuk","seviye":6,"kat":"Porão + térreo","oda":10,"sigorta":"Lavanderia do porão, academia","saklanma":8,"not":"O porão é dividido em bar, sala de estar e lavanderia.","lanet":["Sala do porão","Bar do porão","Academia","Sala de estar","Cozinha","Quarto principal","Estúdio"]},{"id":"woodwind","ad":"Camp Woodwind","boyut":"kucuk","seviye":13,"kat":"Área aberta","oda":11,"sigorta":"Barraca de refeições","saklanma":7,"not":"Barracas em volta de uma fogueira. Quase todo o mapa é ao ar livre e os esconderijos ficam do lado de fora.","lanet":["Barraca de brincar","Área externa","Área externa","Barraca amarela","Barraca de refeições","Área infantil","Área externa"]},{"id":"bleasdale","ad":"Bleasdale Farmhouse","boyut":"orta","seviye":4,"kat":"Térreo + andar de cima + sótão","oda":20,"sigorta":"Corredor do sótão, lavanderia, varanda do jardim","saklanma":10,"not":"Grande casa de fazenda na floresta, com 2 portas externas. Sala de chá, sala de troféus, escritório.","lanet":["Sala de estar","Quarto do sótão","Sala de troféus","Sala de chá","Lavanderia","Quarto principal","Escritório"]},{"id":"maple","ad":"Maple Lodge Campsite","boyut":"orta","seviye":13,"kat":"Acampamento + cabana de dois andares","oda":28,"sigorta":"Gerador (5 locais possíveis)","saklanma":15,"not":"Em vez de disjuntor há um gerador. Barracas, banheiros, recepção e um píer. 4 portas externas.","lanet":["Armário do zelador","Área de piquenique","Recepção","Área externa","Cozinha da cabana","Área externa","Depósito dos funcionários"]},{"id":"prison","ad":"Prison","boyut":"orta","seviye":11,"kat":"Térreo + andar de cima","oda":29,"sigorta":"Sala do diretor, sala do chefe de segurança, área externa, segurança de visitas","saklanma":4,"not":"Os blocos de celas A e B seguem pelo corredor principal. Pouquíssimos esconderijos (4). A versão restrita tem 2 seções e conta como mapa pequeno.","lanet":["Início","Início","Início","Início","Início","Início","Início"]},{"id":"pointhope","ad":"Point Hope","boyut":"orta","seviye":15,"kat":"Farol de 10 andares","oda":13,"sigorta":"Sala no 1º andar, cozinha no 2º, sala de jogos no 4º, corredor no 6º","saklanma":11,"not":"Em geral um cômodo por andar, com a escada passando por todos. No topo, a sala da lanterna e a varanda. A versão restrita conta como mapa pequeno.","lanet":["Sala de jogos","?","?","Quarto principal","Banheiro","Quarto do bebê","Sala de manutenção"]},{"id":"brownstone","ad":"Brownstone High School","boyut":"buyuk","seviye":8,"kat":"Térreo + andar de cima","oda":58,"sigorta":"Depósito 1, depósito 2, corredor principal do 1º andar, área externa","saklanma":21,"not":"Saguão, refeitório, biblioteca, quadra de basquete, vestiários. A versão restrita tem 5 seções e conta como mapa médio.","lanet":["Saguão","Saguão","Saguão","Saguão","Corredor principal do 1º andar","Corredor principal do 1º andar","Saguão"]},{"id":"sunny","ad":"Sunny Meadows","boyut":"buyuk","seviye":17,"kat":"Porão + térreo","oda":69,"sigorta":"Entrada (2), sala da caldeira, pátio, lavanderia, corredor do porão","saklanma":26,"not":"Um hospital psiquiátrico: alas feminina e masculina, pátio, capela e necrotério no porão. 70 portas. A versão restrita tem 5 seções e conta como mapa médio.","lanet":["Capela","Capela","Capela","Capela","Capela","Capela","Capela"]}],"haritaBoyut":{"kucuk":{"ad":"Pequeno","av":[15,20,30],"olum":15,"isik":10,"karanlik":[0.09,0.12],"raiju":6},"orta":{"ad":"Intermediário","av":[30,40,50],"olum":20,"isik":9,"karanlik":[0.05,0.08],"raiju":8},"buyuk":{"ad":"Grande","av":[40,50,60],"olum":25,"isik":8,"karanlik":[0.03,0.05],"raiju":10}},"kisitli":[["Prison Restricted","kucuk","2 episódios"],["Point Hope Restricted","kucuk","1 episódios"],["Brownstone High School Restricted","orta","5 episódios"],["Sunny Meadows Restricted","orta","5 seções; a mesma nunca aparece duas vezes seguidas"]],"zorlukSutun":["Treinamento","Amador","Intermediário","Profissional","Pesadelo","Insanidade","Apocalypse I","Apocalypse II","Apocalypse III"],"zorlukKanit":[3,3,3,3,2,1,2,1,0],"zorlukGrace":[5,5,4,3,2,2,2,2,0],"zorlukAvUzun":[0,0,1,2,2,2,2,2,2],"zorlukHazirlik":[300,300,120,0,0,0,0,0,0],"zorlukIlac":[40,40,35,30,25,20,20,5,0],"zorlukKat":[0,1,2,3,4,6,6,10,15],"zorlukTablo":[["Nível de desbloqueio","0","0","10","20","30","40","50","50","50"],["Multiplicador de recompensa","x0","x1","x2","x3","x4","x6","x6","x10","x15"],["Sanidade inicial","100%","100%","100%","100%","100%","75%","75%","50%","0%"],["Velocidade de perda de sanidade","50%","100%","150%","200%","200%","200%","200%","200%","200%"],["Sanidade recuperada pelo remédio","40%","40%","35%","30%","25%","20%","20%","5%","0%"],["Evidências mostradas","3","3","3","3","2","1","2","1","0"],["Tempo de preparação","5 min","5 min","2 min","Nenhum","Nenhum","Nenhum","Nenhum","Nenhum","Nenhum"],["Duração da caçada","Curto","Curto","Intermediário","Longo","Longo","Longo","Longo","Longo","Longo"],["Tolerância no início da caçada","5 s","5 s","4 s","3 s","2 s","2 s","2 s","2 s","0 s"],["Morte prolonga a caçada","Não","Não","Não","Não","Baixa","Baixa","Alta","Alta","Alta"],["Velocidade do fantasma","100%","100%","100%","100%","100%","100%","150%","150%","150%"],["Velocidade do jogador","100%","100%","100%","100%","100%","100%","100%","75%","50%"],["Corrida","Sim","Sim","Sim","Sim","Sim","Sim","Nenhum","Nenhum","Nenhum"],["Lanterna","Sim","Sim","Sim","Sim","Sim","Sim","Sim","Sim","Nenhum"],["Atividade","Alta","Alta","Intermediário","Baixa","Baixa","Baixa","Baixa","Baixa","Baixa"],["Frequência de eventos","Baixa","Baixa","Intermediário","Intermediário","Alta","Alta","Baixa","Baixa","Baixa"],["Perambular","Baixa","Intermediário","Intermediário","Alta","Alta","Alta","Alta","Alta","Alta"],["Cômodo favorito muda","Não","Não","Não","Baixa","Intermediário","Alta","Alta","Alta","Alta"],["Duração das digitais","Infinita","120 s","120 s","120 s","120 s","60 s","60 s","60 s","15 s"],["Portas abertas no início","Nenhum","Nenhum","Baixa","Intermediário","Alta","Alta","Alta","Alta","Alta"],["Esconderijos","Muito alta","Muito alta","Alta","Intermediário","Baixa","Baixa","Nenhum","Nenhum","Nenhum"],["Disjuntor no início","Ligado","Ligado","Desligado","Desligado","Desligado","Desligado","Ligado","Quebrado","Quebrado"],["Disjuntor visível no mapa","Sim","Sim","Sim","Sim","Nenhum","Nenhum","Nenhum","Nenhum","Nenhum"],["Monitor de sanidade","Sim","Sim","Sim","Sim","Nenhum","Nenhum","Sim","Nenhum","Nenhum"],["Itens amaldiçoados","0","1","1","1","1","0","1","0","0"]],"ozelAyar":[["Sanidade inicial","0%, 25, 50, 75, 100"],["Velocidade de perda de sanidade","0%, 50, 100, 150, 200 (0 = sem perda passiva)"],["Quantidade do remédio","12 opções de 0% a 100%"],["Corrida","Desligado, ligado, infinito"],["Velocidade do jogador","50%–150"],["Evidências mostradas","0–3"],["Velocidade do fantasma","50%–150"],["Duração da caçada","Baixa, média, alta"],["Tolerância no início da caçada","0–5 s"],["Morte prolonga a caçada","Desligada, baixa, média, alta"],["Chance de digitais","25%, 50, 75, 100"],["Duração das digitais","15 s – infinito"],["Tempo de preparação","0, 30, 60, 120, 180, 240, 300 s"],["Clima","Aleatório ou um de 7 climas (sem Lua de Sangue)"],["Disjuntor","Quebrado, desligado, ligado"],["Itens amaldiçoados","0–7, aleatório ou escolhido"],["Fantasma amigável","Ninguém morre, sem caçadas, sem recompensa"],["Escolha do fantasma","Aleatório ou escolhido (escolhido = sem recompensa)"]],"challenge":[["Lights out!","6 Tanglewood","Sem lanternas, energia quebrada, velas, Caixa de Música."],["Speed Demons","Maple Lodge","Você e o fantasma 50% mais rápidos, fantasma mais ativo, Pata de Macaco."],["Detectives only","42 Edgefield","Sem evidências, equipamento nível 1, Tabuleiro Ouija."],["Hide and Seek: Seeker","Brownstone","Fantasma amigável, sem perda de sanidade, equipamento nível 3."],["Hide and Seek: Hide!","Point Hope","Sanidade inicial 0%, sem remédio, 60 s de preparação, muitos esconderijos, mortes prolongam as caçadas."],["Frostbitten","Camp Woodwind","Neve; você e o fantasma 25% mais lentos, energia quebrada, remédio 100%."],["Do as I Command","Sunny Meadows","Todos os 7 itens amaldiçoados, equipamento nível 3."],["Tortoise and the Hare: Hare","Bleasdale","Você 25% mais rápido, fantasma na metade da velocidade, nível 1."],["Tortoise and the Hare: Tortoise","Grafton","Você 25% mais lento, fantasma 50% mais rápido, nível 2."],["Gotta Go Fast!","Prison","Sanidade inicial 0%, sem remédio, você e o fantasma 25% mais rápidos, sem esconderijos, energia quebrada."],["Sanity Survival","10 Ridgeview","Sanidade inicial 75%, sem remédio, 2 evidências, energia quebrada, Cartas de Tarô e Boneco de Vodu."],["Speedrun!","6 Tanglewood","Você 50% mais rápido, energia ligada, 7 itens amaldiçoados aleatórios, nível 3."],["Survival of the Fittest","42 Edgefield","Sanidade inicial 0%, sem remédio, sem evidências, Pata de Macaco."],["Primitive","10 Ridgeview","Sem eletrônicos além do termômetro e da UV, energia quebrada, 5 min de preparação, Tabuleiro Ouija."],["Vulnerable","13 Willow","Sem esconderijos; sem crucifixo, incenso ou remédio; Boneco de Vodu."],["Missed delivery","Brownstone","Falta parte do seu equipamento de sempre."],["Audio only","Bleasdale","Equipamento de áudio em vez de câmeras, 5 min de preparação, energia ligada, Caixa de Música."],["Technophilia","Bleasdale","Só eletrônicos; sem crucifixo, velas, livro, isqueiro, incenso ou sal; Cartas de Tarô."],["No Evidence","Grafton","Sem evidências, Espelho Assombrado."],["The Apocalypse Draws Near","Sunny Meadows Restricted","Regras do Apocalypse III (jogador em velocidade normal), fantasma 50% mais rápido, chuva forte."],["Slow and Steady","Camp Woodwind","Fantasma na metade da velocidade, chuva forte, sanidade inicial 0%, sem remédio, sem esconderijos."],["Paranormal Paparazzi","Point Hope","2 min de preparação, sem remédio nem termômetro, Pata de Macaco."],["Hide and seek: Extreme","Camp Woodwind","Sanidade inicial 0%, sem remédio, sem lanternas, fantasma 50% mais rápido, 60 s de preparação, Pata de Macaco."],["Glow in the Dark","42 Edgefield","Energia quebrada, falta parte do equipamento."],["Deja Vu","6 Tanglewood","Sem correr, fantasma 25% mais lento, chuva fraca, sem esconderijos, Tabuleiro Ouija."],["Tag! You're it!","Brownstone","Sanidade inicial 0%, sem remédio, você 50% mais rápido, o fantasma pode matar no 1º segundo da caçada."]],"gorevler":[[25,"Fotografe um leitor de EMF mostrando qualquer valor (EMF 2+).","EMF + Câmera Fotográfica"],[25,"Fotografe o fantasma (num evento, numa caçada ou como silhueta no D.O.T.S.).","Câmera Fotográfica"],[25,"Grave um vídeo do fantasma (num evento, numa caçada ou como silhueta no D.O.T.S.).","Câmera de Vídeo"],[25,"Tire 3 fotos únicas com a câmera fotográfica.","Câmera Fotográfica"],[25,"Grave 3 vídeos únicos com a câmera de vídeo.","Câmera de Vídeo"],[25,"Grave 2 sons paranormais únicos com o gravador de som.","Gravador de Som"],[25,"Faça o fantasma ativar um sensor de movimento que você colocou.","Sensor de Movimento"],[25,"Faça um crucifixo impedir uma caçada.","Crucifixo"],[25,"Alguém da equipe deve presenciar um evento do fantasma.","Nenhum"],[25,"A equipe deve escapar de uma caçada: alguém entra na linha de visão do fantasma e ninguém morre.","Nenhum"],[25,"Faça a sanidade média da equipe cair para 25% ou menos.","Nenhum"],[25,"Ouça um som paranormal com o microfone parabólico.","Microfone Parabólico"],[30,"Acenda incenso perto do fantasma.","Incenso + isqueiro"],[30,"Cegue o fantasma com incenso enquanto ele persegue alguém.","Incenso + isqueiro"],[30,"Faça o fantasma apagar uma vela acesa (Firelight).","Vela + isqueiro"]],"medya":{"foto":[["Fantasma · Fantasma sombra · Fantasma translúcido",15,3],["Forma de névoa (mist)",15,null],["Fantasma no D.O.T.S. · Crucifixo queimado · Escrita Fantasma · Digital do Obake",10,2],["EMF 5 · Temperaturas Congelantes",10,null],["Cadáver · Água suja · Digital · Pegada · Objeto flutuando",5,1],["Osso · Leitura de EMF (2–4) · Qualquer item amaldiçoado",5,null]],"video":[["Fantasma caçando · Transformação do Obake",20,5],["Fantasma · Fantasma sombra · Fantasma translúcido",15,3],["Forma de névoa (mist)",15,null],["Fantasma no D.O.T.S. · Crucifixo queimado · Sal pisado · Escrita Fantasma · Luz piscando · Lâmpada estourando",10,2],["Orbes fantasma",10,null],["Porta se mexendo · Interação · Objeto arremessado · Interruptor de luz · Disjuntor · Sensor de Movimento · Fogo apagado · Interação com fogo · Música distorcida (rádio) · Cadeira de balanço · Cadáver · Crucifixo de parede/capela",5,1],["Tabuleiro Ouija",5,null]],"ses":[["Fantasma caçando",20,5],["Evento do fantasma · Forma de névoa",15,3],["Grito da Banshee · Respiração do Deogen · Resposta da Spirit Box · Crucifixo queimado · EMF 5 · Escrita Fantasma",10,2],["Gemido · Risada · Fala · Sussurro · Brinquedo possuído · Música distorcida · Fogo apagado · Caixa de Música · Ouija",5,1]]},"olaylar":[["Anda até você","Aparece e anda em sua direção; as luzes do cômodo apagam. 5–10 s."],["Canta","Fica parado e canta. Até 16 s."],["Luzes","As luzes apagam, ficam vermelhas ou estouram. 2–5 s."],["Névoa","O fantasma fica invisível; uma névoa cinza vem flutuando até você. 5–10 s."],["Aparece no cômodo","Aparece por um instante enquanto você está no cômodo dele. Até 3 s."]],"rutbe":[[0,"Estagiário"],[1,"Recruta"],[2,"Investigador"],[3,"Investigador Particular"],[4,"Detetive"],[5,"Técnico"],[6,"Especialista"],[7,"Analista"],[8,"Agente"],[9,"Operador"],[10,"Comissário"]]};for(var k in T)PH[k]=T[k];})(typeof window!=="undefined"?window:globalThis);

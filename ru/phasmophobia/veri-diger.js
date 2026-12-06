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

;(function(g){var PH=g.PH;var T={"kanitDetay":{"emf":{"nasil":"Когда призрак трогает или бросает что-то либо появляется, он оставляет там показание ЭМП. У призрака с уликой ЭМП 5 треть этих показаний — 5.","ipucu":["ЭМП 2–4 бывает у любого призрака; уликой считается только 5.","Держите детектор рядом с предметами, дверями и выключателями.","Радиус: 1 уровень 1,7 м · 2 уровень 2 м · 3 уровень 3,5 м (отслеживает 3 точки)."],"tuzak":"ЭМП появляется и когда Мираж телепортируется, Фантом идёт или используется щиток; но если это не 5, это не улика."},"dots":{"nasil":"Когда призрак бродит, каждый третий раз он на 6 секунд проявляется в D.O.T.S. Он идёт силуэтом сквозь зелёные точки.","ipucu":["Поставьте проектор в любимую комнату или у дверного проёма.","Иногда виден только на камере: направьте туда и видеокамеру.","Горё показывает его только в пустой комнате и только на камере."],"tuzak":"Проходит быстро — не отводите глаз. Для теста на Горё выйдите из комнаты."},"uv":{"nasil":"Когда призрак трогает дверь, выключатель или окно, остаются отпечатки пальцев/ладоней; наступив на соль — следы ног. Видны в УФ-свете.","ipucu":["На стандартных сложностях призрак оставляет отпечатки везде, где касается.","Отпечатки исчезают через 2 мин (1 мин на Безумии и Apocalypse).","Насыпать соль — простой способ поймать следы."],"tuzak":"Отпечатки Обакэ реже и исчезают быстрее; шестипалый отпечаток — визитная карточка Обакэ."},"orb":{"nasil":"Маленькие парящие точки света в случайном месте любимой комнаты. Видны только через камеру (видеокамера, монитор в фургоне, камера головного снаряжения).","ipucu":["Направьте камеру на широкий обзор комнаты и включите ночное видение.","Если любимая комната меняется, огоньки тоже перемещаются."],"tuzak":"Мимик всегда оставляет огоньки: не исключайте Мимика только потому, что видели огоньки!"},"yazi":{"nasil":"Положите блокнот рядом с призраком. Заметив его, призрак что-то напишет или нарисует.","ipucu":["Шанс записи: 1 уровень 51 % · Уровень 2 67 % · Уровень 3 76 %.","После неудачной попытки ждёт 45–89 с.","Никогда не пишет во время охоты. Тень пишет только в пустой комнате."],"tuzak":"Призрак может бросить блокнот; бросок не считается письмом."},"sb":{"nasil":"Включите Spirit Box в комнате призрака при выключенном свете и задайте вопрос. Ответ приходит голосом и знаком на экране.","ipucu":["Будьте в той же комнате и рядом с призраком (1 уровень 3 м, 2 — 4 м, 3 — 5 м).","Выключите свет (если электричества нет, это не мешает).","Половина призраков отвечает только игроку, который один; это написано на доске в фургоне.","Шанс ответа на вопрос: 60 % / 70 % / 80 %."],"tuzak":"Деоген может ответить тяжёлым дыханием в пределах 1 м. Морой может проклясть игрока, которому отвечает."},"buz":{"nasil":"Комната призрака сначала быстро остывает, затем примерно на 2 °C в минуту. Ниже 0 °C опускаются только призраки с этой уликой (минимум -10 °C).","ipucu":["Температура ниже 0 °C — улика; у остальных призраков она останавливается на 1 °C.","Термометр может завышать до 3 °C (на 3 уровне 2 °C).","Ниже 5 °C у игрока видно дыхание."],"tuzak":"Холодная комната сама по себе — не улика; как и морозное дыхание Ханту во время охоты."}},"spiritSorular":[["Where are you?","Где ты?"],["Are you here?","Ты здесь?"],["Give us a sign","Подай нам знак"],["How old are you?","Сколько тебе лет?"],["Are you male or female?","Ты мужчина или женщина?"],["What do you want?","Чего ты хочешь?"],["Are you close?","Ты рядом?"],["Can you speak?","Ты можешь говорить?"],["Is anyone here?","Здесь кто-нибудь есть?"]],"ekipman":[{"id":"emf","ad":"Детектор ЭМП","fiyat":45,"max":2,"kanit":"emf","baslangic":true,"tur":"elektronik","aciklama":"Измеряет электромагнитное поле. Уровень 5 — улика.","sv":[[0,0,"Чувствительность 1/3, дальность 1,7 м"],[18,3000,"Чувствительность 2/3, 2 м, звуковой сигнал, 5 светодиодов"],[46,4500,"Чувствительность 3/3, 3,5 м, экран, указатель направления и расстояния, следит за 3 точками"]]},{"id":"dots","ad":"Лазерный проектор (D.O.T.S.)","fiyat":65,"max":2,"kanit":"dots","baslangic":true,"tur":"elektronik","aciklama":"Проецирует сетку зелёных точек; когда призрак проходит сквозь неё, виден его силуэт.","sv":[[0,0,"Узкий прожектор на 5 м, ставится на пол"],[27,3000,"Заливающий свет на 2,5 м"],[49,3000,"Широкий прожектор на 7 м, поворачивается по области"]]},{"id":"uv","ad":"УФ-фонарик","fiyat":35,"max":2,"kanit":"uv","baslangic":true,"tur":"isik","aciklama":"Делает видимыми отпечатки пальцев и следы ног.","sv":[[0,0,"Узкий луч, зарядка 5 с"],[18,3000,"Химсвет (glowstick): 60 с, заливающий свет"],[46,2000,"Широкий луч, зарядка 1,5 с"]]},{"id":"kamera","ad":"Видеокамера","fiyat":50,"max":4,"kanit":"orb","baslangic":true,"tur":"elektronik","aciklama":"Призрачные огоньки видны только через камеру. Ставится на штатив, смотреть можно из фургона.","sv":[[0,0,"Изображение 1/3, ночное видение"],[27,3000,"Изображение 2/3, бонус за видео +1 $"],[49,3000,"Изображение 3/3, бонус за видео +2 $"]]},{"id":"defter","ad":"Блокнот","fiyat":40,"max":2,"kanit":"yazi","baslangic":true,"tur":"diger","aciklama":"Положите на пол; призрак может в нём написать.","sv":[[0,0,"Шанс письма 1/3, 3 м"],[23,3000,"2/3, 4 м"],[55,3000,"3/3, 5 м"]]},{"id":"sb","ad":"Spirit Box","fiyat":50,"max":2,"kanit":"sb","baslangic":true,"tur":"elektronik","aciklama":"Сканирует радиочастоты, чтобы вы слышали ответы призрака.","sv":[[0,0,"Звук и ответы 1/3, 3 м"],[23,3000,"2/3, 4 м, экран"],[46,3000,"3/3, 5 м, экран с двумя частотами"]]},{"id":"termo","ad":"Термометр","fiyat":30,"max":2,"kanit":"buz","baslangic":true,"tur":"diger","aciklama":"Измеряет температуру в комнате. Ниже 0 °C — улика.","sv":[[0,0,"Точность и скорость замера 1/3"],[27,3000,"2/3"],[65,3000,"3/3"]]},{"id":"fener","ad":"Фонарик","fiyat":30,"max":4,"baslangic":true,"tur":"isik","aciklama":"Чтобы видеть в темноте. Мерцает, когда призрак рядом.","sv":[[0,0,"Яркость 1/3, узкий"],[18,3000,"2/3, узкий"],[34,3000,"3/3, широкий"]]},{"id":"foto","ad":"Фотоаппарат","fiyat":40,"max":3,"tur":"elektronik","aciklama":"Приносит деньги за фото улик, призрака и предметов.","sv":[[2,0,"3 с между снимками"],[23,3000,"2 с, экран, бонус за фото +1 $"],[55,5000,"1 с, бонус за фото +2 $"]]},{"id":"hac","ad":"Распятие","fiyat":30,"max":2,"tur":"koruma","aciklama":"Предотвращает охоту, начавшуюся в его радиусе, и сгорает.","sv":[[7,0,"3 м, 1 использование"],[34,4000,"4 м, 2 использования"],[80,20000,"5 м, 2 использования, также предотвращает проклятую охоту"]]},{"id":"tuz","ad":"Соль","fiyat":15,"max":3,"tur":"koruma","aciklama":"Насыпается на пол; если призрак наступит, останутся следы.","sv":[[8,0,"2 использования"],[39,2500,"3 использования"],[65,5000,"3 использования, замедляет призрака на 2 с во время охоты"]]},{"id":"parabolik","ad":"Направленный микрофон","fiyat":50,"max":2,"tur":"elektronik","aciklama":"Слышит далёкие паранормальные звуки (крик Банши, Мюлинг).","sv":[[5,0,"20 м, широкий"],[32,3000,"30 м, экран"],[70,5000,"30 м, указатель направления и расстояния"]]},{"id":"hareket","ad":"Датчик движения","fiyat":100,"max":4,"tur":"elektronik","aciklama":"Предупреждает светом и звуком, когда проходит призрак; отображается на карте в фургоне.","sv":[[3,0,"Линия, световой сигнал"],[42,2500,"Линия и узкая форма, свет и звук"],[70,8000,"Полная область 1,5 м, сканирование"]]},{"id":"sessensor","ad":"Датчик звука","fiyat":80,"max":4,"tur":"elektronik","aciklama":"Передаёт в фургон звуки в своей зоне; помогает найти любимую комнату.","sv":[[10,0,"5 и 10 м"],[32,3000,"5 / 10 / 15 м, размер задаётся из фургона"],[52,1500,"Полная, широкая и боковая формы"]]},{"id":"kayit","ad":"Диктофон","fiyat":30,"max":2,"tur":"elektronik","aciklama":"Записывает паранормальные звуки и приносит награду.","sv":[[4,0,"3 м"],[39,3000,"5 м, экран, бонус за звук +1 $"],[60,5000,"5 м, направление и расстояние, бонус за звук +2 $"]]},{"id":"ates","ad":"Свеча (Firelight)","fiyat":15,"max":4,"tur":"isik","aciklama":"Горящая свеча уменьшает потерю рассудка. Онрё её задувает.","sv":[[12,0,"2 м, 5 мин, снижает потерю рассудка на 33 %"],[37,3000,"10 мин, 50 %, работает без удержания"],[75,10000,"Постоянная, 66 %, водостойкая, весь контракт"]]},{"id":"cakmak","ad":"Зажигалка (Igniter)","fiyat":10,"max":4,"tur":"diger","aciklama":"Зажигает свечи, костры и благовония.","sv":[[12,0,"Спички: 10 использований, 10 с"],[37,500,"Газовая зажигалка, 5 мин"],[52,750,"Постоянная, 10 мин, водостойкая"]]},{"id":"tutsu","ad":"Благовоние (Incense)","fiyat":15,"max":4,"tur":"koruma","aciklama":"Вне охоты откладывает следующую (обычно 90 с); во время охоты ослепляет призрака.","sv":[[14,0,"3 м, ослепляет на 5 с"],[37,3500,"4 м, ослепляет + замедляет на 5 с"],[80,15000,"5 м, постоянное, ослепляет + останавливает на 5 с"]]},{"id":"ilac","ad":"Успокоительное","fiyat":20,"max":4,"tur":"koruma","aciklama":"Восстанавливает рассудок (сколько — зависит от сложности).","sv":[[14,0,"Восстанавливает за 20 с"],[39,2000,"Восстанавливает за 10 с"],[75,5000,"10 с, 10 с скорости бега"]]},{"id":"kafa","ad":"Головное снаряжение","fiyat":60,"max":4,"tur":"elektronik","aciklama":"Надевается на голову. В зависимости от уровня — камера, фонарь или ночное видение.","sv":[[13,0,"Камера на голове, трансляция в фургон"],[42,10000,"Налобный фонарик"],[80,10000,"Очки ночного видения"]]},{"id":"tripod","ad":"Штатив","fiyat":null,"max":4,"tur":"diger","aciklama":"Держит видеокамеру неподвижно; 2 и 3 уровень поворачиваются с монитора камер в фургоне.","sv":[[null,0,"Фиксированное положение"],[null,5000,"Можно поворачивать из фургона"],[null,3000,"Можно поворачивать из фургона, шире"]]}],"lanetli":[{"id":"ouija","ad":"Доска Уиджи","ikon":"ouija","ozet":"Вы задаёте призраку вопросы и получаете ответы; каждый вопрос стоит рассудка.","nasil":"Спрашивайте в пределах 5 м, на том же этаже, с включённым микрофоном. Чтобы закончить, скажите \"Goodbye\".","bedel":"5 % / 20 % / 50 % в зависимости от вопроса. Если рассудка не хватает, доска ломается и начинается охота с 1 с форы.","tablo":[["5 %","Сколько тебе лет? · Как давно ты умер? · Как ты умер? · Почему ты здесь? · Чего ты хочешь? · Какой у меня рассудок?"],["20 %","Сколько человек в комнате? · Мы одни? · Где твоё тело? · Где ты умер? · Ты здесь? · Ты рядом?"],["50 %","Где ты? · Какая твоя любимая комната? · Где твоя комната?"],["Бесплатно","Прятки (hide and seek) · Goodbye"]],"ipucu":["Вопрос \"Где ты?\" называет любимую комнату, но стоит 50 %.","Возраст Тайэ растёт по мере старения: спросите его возраст дважды.","В конце обязательно скажите \"Goodbye\"."]},{"id":"muzik","ad":"Музыкальная шкатулка","ikon":"muzik","ozet":"Когда она играет, призрак идёт на звук; рассудок тех, кто рядом, падает.","nasil":"Держите её в руках и включите. Если призрак в пределах 5 м, он идёт на звук.","bedel":"Все в пределах 3 м теряют 2,6 % рассудка в секунду.","tablo":[["Ломается","Если призрак подойдёт на 1 м, идёт охота или рассудок держащего упадёт до 0 % → охота с 1 с форы."]],"ipucu":["Быстрый способ найти любимую комнату.","У Ёкая радиус вдвое меньше."]},{"id":"tarot","ad":"Карты Таро","ikon":"tarot","ozet":"Колода из 10 карт; у каждой карты свой эффект.","nasil":"Возьмите колоду и тяните по одной карте.","bedel":"Зависит от карты. Повешенный убивает мгновенно.","tablo":[["Солнце","Рассудок становится 100 %."],["Луна","Рассудок становится 0 %."],["Колесо Фортуны","+25 % или -25 % рассудка."],["Повешенный","Убивает того, кто её вытянул."],["Смерть","Начинает проклятую охоту."],["Верховная Жрица","Воскрешает погибшего товарища (или сохраняется до следующей смерти)."],["Башня","Призрак совершает взаимодействие (вики не подтверждает)."],["Дьявол","Запускает призрачное событие (вики не подтверждает)."],["Отшельник","На время удерживает призрака в его комнате (вики не подтверждает)."],["Шут","Ничего не делает и выглядит как другая карта (вики не подтверждает)."]],"ipucu":["При низком рассудке надеяться на «Солнце» заманчиво, но риск «Повешенного» есть всегда.","Шансы выпадения карт на вики не подтверждены."]},{"id":"cember","ad":"Круг призыва","ikon":"cember","ozet":"Если зажечь свечи, призрак появится в центре круга, а затем начнётся охота.","nasil":"Зажгите зажигалкой 5 свечей круга по одной.","bedel":"Каждая свеча отнимает 16 % рассудка у всех в пределах 3 м.","tablo":[["Последняя свеча","Призрак появляется в круге (шанс на фото), затем начинается проклятая охота."]],"ipucu":["Заранее выберите укрытие.","Хорошо, чтобы увидеть призрака и для задания «фото призрака»."]},{"id":"ayna","ad":"Проклятое зеркало","ikon":"ayna","ozet":"Если посмотреть в него, видно любимую комнату.","nasil":"Возьмите и посмотрите; зеркало показывает комнату призрака.","bedel":"7,5 % в секунду, пока смотрите, минимум 20 %. Если рассудок упадёт до 0 %, зеркало разобьётся и начнётся проклятая охота.","tablo":[],"ipucu":["Самый быстрый способ найти любимую комнату.","Взгляните коротко и сразу уберите."]},{"id":"vudu","ad":"Кукла вуду","ikon":"vudu","ozet":"Каждая игла заставляет призрака взаимодействовать.","nasil":"Используйте куклу; в неё втыкается случайная игла.","bedel":"5 % за иглу; игла в сердце стоит 10 % и начинает проклятую охоту.","tablo":[],"ipucu":["Можно использовать для быстрого поиска ЭМП 5 или отпечатков.","У Близнецов часть игл не вызывает взаимодействий."]},{"id":"pence","ad":"Обезьянья лапа","ikon":"pence","ozet":"Вы загадываете желания; у каждого желания есть цена.","nasil":"Произнесите желание вслух при включённом микрофоне.","bedel":"Зависит от желания.","tablo":[["I wish for sanity","Рассудок становится 50 %; до конца контракта потеря рассудка в темноте ×1,5."],["I wish to trap the ghost","Призрак какое-то время не бродит, затем начинается охота."],["I wish for life","Воскрешает погибшего товарища; с шансом 50 % умрёте вы."],["I wish to be safe","Во время охоты призрак слышит голоса и электронику откуда угодно."],["I wish for knowledge","Вычёркивает в вашем журнале улику, которой у призрака НЕТ (только для вас)."],["Желания о погоде","Дождь, туман, снег, рассвет, ясно: погода меняется, 25 % рассудка."]],"ipucu":["Желание знания — самый безопасный способ сузить круг улик.","Мёртвые не могут использовать лапу."]}],"lanetliKural":["Использование любого проклятого предмета завершает подготовку.","Проклятые охоты не учитывают рассудок, благовония, подготовку и перезарядку охоты.","Кукла вуду (первая игла), разбитая Музыкальная шкатулка, Таро и Зеркало один раз за контракт добавляют +20 с ко всем охотам.","На «Любителе», «Среднем», «Профессионале», «Кошмаре» и Apocalypse I появляется 1 проклятый предмет за контракт. На «Обучении», «Безумии» и Apocalypse II/III — ни одного.","Неиспользованное распятие 3 уровня предотвращает одну проклятую охоту (тратит оба заряда)."],"haritalar":[{"id":"tanglewood","ad":"6 Tanglewood Drive","boyut":"kucuk","seviye":1,"kat":"Подвал + первый этаж","oda":12,"sigorta":"Гараж, подвал","saklanma":6,"not":"Одноэтажный дом с подвалом из одной комнаты. Шкафчик в гараже и шкаф у входа рядом с комнатой Нэнси нельзя заблокировать предметами.","lanet":["Подвал","Гостиная","Главная","Спальня","Подвал","Комната Нэнси","Гараж"]},{"id":"ridgeview","ad":"10 Ridgeview Court","boyut":"kucuk","seviye":2,"kat":"Подвал + первый этаж + второй этаж","oda":16,"sigorta":"Подвал (2), гараж","saklanma":10,"not":"Два шкафчика в гараже и три в коридоре второго этажа безопасны, их нельзя заблокировать предметами.","lanet":["Прачечная","Главная","Первый этаж","Комната девочки","Подвал","Коридор","Комната мальчика"]},{"id":"edgefield","ad":"42 Edgefield Road","boyut":"kucuk","seviye":2,"kat":"Подвал + первый этаж + второй этаж","oda":16,"sigorta":"Гараж, подвал","saklanma":8,"not":"На втором этаже 6 спален выходят в один коридор. Карту переделывают в обновлении 8 декабря 2026 г.: планировка остаётся, меняются внешний вид и взаимодействия.","lanet":["Прачечная","Коридор","Коридор","Гостиная","Подвал","Большая синяя спальня","Оранжевая спальня"]},{"id":"grafton","ad":"Grafton Farmhouse","boyut":"kucuk","seviye":4,"kat":"Первый этаж + второй этаж + чердак","oda":14,"sigorta":"Прачечная, коридор второго этажа","saklanma":9,"not":"Библиотека и кабинет на первом этаже, чердак — одна комната. Все укрытия можно заблокировать предметами.","lanet":["Чердак","Библиотека","Главная спальня","Спальня с двумя кроватями","Детская","Кабинет","Столовая"]},{"id":"nells","ad":"Nell's Diner","boyut":"kucuk","seviye":5,"kat":"Один этаж","oda":13,"sigorta":"Служебный коридор, кладовка уборщика, снаружи","saklanma":6,"not":"Зона для посетителей и служебная зона. 3 наружные двери. Два укрытия за стойкой безопасны.","lanet":["Кладовка уборщика","Стойка","Комната отдыха","Кабинет управляющего","Мужской туалет","Обеденный зал","Кухня"]},{"id":"willow","ad":"13 Willow Street","boyut":"kucuk","seviye":6,"kat":"Подвал + первый этаж","oda":10,"sigorta":"Прачечная в подвале, спортзал","saklanma":8,"not":"Подвал разделён на бар, гостиную и прачечную.","lanet":["Гостиная в подвале","Бар в подвале","Спортзал","Гостиная","Кухня","Главная спальня","Студия"]},{"id":"woodwind","ad":"Camp Woodwind","boyut":"kucuk","seviye":13,"kat":"Открытая местность","oda":11,"sigorta":"Палатка-столовая","saklanma":7,"not":"Палатки вокруг костра. Большая часть карты под открытым небом, укрытия снаружи.","lanet":["Игровая палатка","Снаружи","Снаружи","Жёлтая палатка","Палатка-столовая","Детская зона","Снаружи"]},{"id":"bleasdale","ad":"Bleasdale Farmhouse","boyut":"orta","seviye":4,"kat":"Первый этаж + второй этаж + чердак","oda":20,"sigorta":"Коридор чердака, прачечная, садовая веранда","saklanma":10,"not":"Большой фермерский дом в лесу, 2 наружные двери. Чайная комната, комната трофеев, кабинет.","lanet":["Гостиная","Спальня на чердаке","Комната трофеев","Чайная комната","Прачечная","Главная спальня","Кабинет"]},{"id":"maple","ad":"Maple Lodge Campsite","boyut":"orta","seviye":13,"kat":"Кемпинг + двухэтажный домик","oda":28,"sigorta":"Генератор (5 возможных мест)","saklanma":15,"not":"Вместо щитка здесь генератор. Палатки, туалеты, ресепшен, пирс. 4 наружные двери.","lanet":["Кладовка уборщика","Площадка для пикника","Ресепшен","Снаружи","Кухня домика","Снаружи","Склад персонала"]},{"id":"prison","ad":"Prison","boyut":"orta","seviye":11,"kat":"Первый этаж + второй этаж","oda":29,"sigorta":"Кабинет начальника тюрьмы, кабинет начальника охраны, снаружи, пост досмотра посетителей","saklanma":4,"not":"Блоки камер A и B идут вдоль главного коридора. Укрытий очень мало (4). Ограниченная версия состоит из 2 секций и считается маленькой картой.","lanet":["Главная","Главная","Главная","Главная","Главная","Главная","Главная"]},{"id":"pointhope","ad":"Point Hope","boyut":"orta","seviye":15,"kat":"Маяк в 10 этажей","oda":13,"sigorta":"1-й этаж гостиная, 2-й этаж кухня, 4-й этаж игровая, 6-й этаж коридор","saklanma":11,"not":"Обычно по одной комнате на этаж, лестница проходит через все этажи. Наверху ламповая и балкон. Ограниченная версия считается маленькой картой.","lanet":["Игровая комната","?","?","Главная спальня","Ванная","Детская","Техническое помещение"]},{"id":"brownstone","ad":"Brownstone High School","boyut":"buyuk","seviye":8,"kat":"Первый этаж + второй этаж","oda":58,"sigorta":"Склад 1, склад 2, главный коридор 1-го этажа, снаружи","saklanma":21,"not":"Вестибюль, столовая, библиотека, баскетбольная площадка, раздевалки. Ограниченная версия состоит из 5 секций и считается средней картой.","lanet":["Вестибюль","Вестибюль","Вестибюль","Вестибюль","Главный коридор 1-го этажа","Главный коридор 1-го этажа","Вестибюль"]},{"id":"sunny","ad":"Sunny Meadows","boyut":"buyuk","seviye":17,"kat":"Подвал + первый этаж","oda":69,"sigorta":"Вход (2), котельная, двор, прачечная, коридор подвала","saklanma":26,"not":"Психиатрическая лечебница: женское и мужское отделения, двор, часовня, морг в подвале. 70 дверей. Ограниченная версия состоит из 5 секций и считается средней картой.","lanet":["Часовня","Часовня","Часовня","Часовня","Часовня","Часовня","Часовня"]}],"haritaBoyut":{"kucuk":{"ad":"Маленькая","av":[15,20,30],"olum":15,"isik":10,"karanlik":[0.09,0.12],"raiju":6},"orta":{"ad":"Средний","av":[30,40,50],"olum":20,"isik":9,"karanlik":[0.05,0.08],"raiju":8},"buyuk":{"ad":"Большая","av":[40,50,60],"olum":25,"isik":8,"karanlik":[0.03,0.05],"raiju":10}},"kisitli":[["Prison Restricted","kucuk","серий: 2"],["Point Hope Restricted","kucuk","серий: 1"],["Brownstone High School Restricted","orta","серий: 5"],["Sunny Meadows Restricted","orta","5 секций, одна и та же не выпадает два раза подряд"]],"zorlukSutun":["Обучение","Любитель","Средний","Профессионал","Кошмар","Безумие","Apocalypse I","Apocalypse II","Apocalypse III"],"zorlukKanit":[3,3,3,3,2,1,2,1,0],"zorlukGrace":[5,5,4,3,2,2,2,2,0],"zorlukAvUzun":[0,0,1,2,2,2,2,2,2],"zorlukHazirlik":[300,300,120,0,0,0,0,0,0],"zorlukIlac":[40,40,35,30,25,20,20,5,0],"zorlukKat":[0,1,2,3,4,6,6,10,15],"zorlukTablo":[["Уровень открытия","0","0","10","20","30","40","50","50","50"],["Множитель награды","x0","x1","x2","x3","x4","x6","x6","x10","x15"],["Начальный рассудок","100 %","100 %","100 %","100 %","100 %","75 %","75 %","50 %","0 %"],["Скорость потери рассудка","50 %","100 %","150 %","200 %","200 %","200 %","200 %","200 %","200 %"],["Сколько даёт успокоительное","40 %","40 %","35 %","30 %","25 %","20 %","20 %","5 %","0 %"],["Показываемые улики","3","3","3","3","2","1","2","1","0"],["Время подготовки","5 мин","5 мин","2 мин","Нет","Нет","Нет","Нет","Нет","Нет"],["Длительность охоты","Короткое","Короткое","Средний","Долгое","Долгое","Долгое","Долгое","Долгое","Долгое"],["Фора в начале охоты","5 с","5 с","4 с","3 с","2 с","2 с","2 с","2 с","0 с"],["Смерть продлевает охоту","Нет","Нет","Нет","Нет","Мало","Мало","Много","Много","Много"],["Скорость призрака","100 %","100 %","100 %","100 %","100 %","100 %","150 %","150 %","150 %"],["Скорость игрока","100 %","100 %","100 %","100 %","100 %","100 %","100 %","75 %","50 %"],["Бег","Есть","Есть","Есть","Есть","Есть","Есть","Нет","Нет","Нет"],["Фонарик","Есть","Есть","Есть","Есть","Есть","Есть","Есть","Есть","Нет"],["Активность","Высокая","Высокая","Средний","Низкая","Низкая","Низкая","Низкая","Низкая","Низкая"],["Частота событий","Низкая","Низкая","Средний","Средний","Высокая","Высокая","Низкая","Низкая","Низкая"],["Блуждание","Низкая","Средний","Средний","Высокая","Высокая","Высокая","Высокая","Высокая","Высокая"],["Любимая комната меняется","Нет","Нет","Нет","Мало","Средний","Много","Много","Много","Много"],["Время жизни отпечатков","Бесконечно","120 с","120 с","120 с","120 с","60 с","60 с","60 с","15 с"],["Открытые двери в начале","Нет","Нет","Мало","Средний","Много","Много","Много","Много","Много"],["Укрытия","Очень много","Очень много","Много","Средний","Мало","Мало","Нет","Нет","Нет"],["Щиток в начале","Включён","Включён","Выключен","Выключен","Выключен","Выключен","Включён","Сломан","Сломан"],["Щиток виден на карте","Есть","Есть","Есть","Есть","Нет","Нет","Нет","Нет","Нет"],["Монитор рассудка","Есть","Есть","Есть","Есть","Нет","Нет","Есть","Нет","Нет"],["Проклятые предметы","0","1","1","1","1","0","1","0","0"]],"ozelAyar":[["Начальный рассудок","0 %, 25, 50, 75, 100"],["Скорость потери рассудка","0 %, 50, 100, 150, 200 (0 = без пассивной потери)"],["Сила успокоительного","12 вариантов от 0 % до 100 %"],["Бег","Выкл., вкл., бесконечно"],["Скорость игрока","50 %–150"],["Показываемые улики","0–3"],["Скорость призрака","50 %–150"],["Длительность охоты","Низкая, средняя, высокая"],["Фора в начале охоты","0–5 с"],["Смерть продлевает охоту","Выкл., малая, средняя, большая"],["Шанс отпечатков","25 %, 50, 75, 100"],["Время жизни отпечатков","15 с – бесконечно"],["Время подготовки","0, 30, 60, 120, 180, 240, 300 с"],["Погода","Случайная или одна из 7 (без Кровавой луны)"],["Щиток","Сломан, выключен, включён"],["Проклятые предметы","0–7, случайно или на выбор"],["Дружелюбный призрак","Никто не умирает, охот нет, награды нет"],["Выбор призрака","Случайный или на выбор (на выбор = без награды)"]],"challenge":[["Lights out!","6 Tanglewood","Без фонариков, электричество сломано, свечи, Музыкальная шкатулка."],["Speed Demons","Maple Lodge","Вы и призрак на 50 % быстрее, призрак активнее, Обезьянья лапа."],["Detectives only","42 Edgefield","Без улик, снаряжение 1 уровня, Доска Уиджи."],["Hide and Seek: Seeker","Brownstone","Дружелюбный призрак, рассудок не падает, снаряжение 3 уровня."],["Hide and Seek: Hide!","Point Hope","Стартовый рассудок 0 %, без успокоительного, 60 с подготовки, много укрытий, смерти продлевают охоты."],["Frostbitten","Camp Woodwind","Снег; вы и призрак на 25 % медленнее, электричество сломано, успокоительное 100 %."],["Do as I Command","Sunny Meadows","Все 7 проклятых предметов, снаряжение 3 уровня."],["Tortoise and the Hare: Hare","Bleasdale","Вы на 25 % быстрее, призрак вдвое медленнее, уровень 1."],["Tortoise and the Hare: Tortoise","Grafton","Вы на 25 % медленнее, призрак на 50 % быстрее, уровень 2."],["Gotta Go Fast!","Prison","Стартовый рассудок 0 %, без успокоительного, вы и призрак на 25 % быстрее, без укрытий, электричество сломано."],["Sanity Survival","10 Ridgeview","Стартовый рассудок 75 %, без успокоительного, 2 улики, электричество сломано, Карты Таро и Кукла вуду."],["Speedrun!","6 Tanglewood","Вы на 50 % быстрее, электричество включено, 7 случайных проклятых предметов, уровень 3."],["Survival of the Fittest","42 Edgefield","Стартовый рассудок 0 %, без успокоительного, без улик, Обезьянья лапа."],["Primitive","10 Ridgeview","Никакой электроники, кроме термометра и УФ, электричество сломано, 5 мин подготовки, Доска Уиджи."],["Vulnerable","13 Willow","Без укрытий; без распятия, благовония и успокоительного; Кукла вуду."],["Missed delivery","Brownstone","Части привычного снаряжения нет."],["Audio only","Bleasdale","Аудиоснаряжение вместо камер, 5 мин подготовки, электричество включено, Музыкальная шкатулка."],["Technophilia","Bleasdale","Только электроника; без распятия, свечей, блокнота, зажигалки, благовония и соли; Карты Таро."],["No Evidence","Grafton","Без улик, Проклятое зеркало."],["The Apocalypse Draws Near","Sunny Meadows Restricted","Правила Apocalypse III (игрок с обычной скоростью), призрак на 50 % быстрее, сильный дождь."],["Slow and Steady","Camp Woodwind","Призрак вдвое медленнее, сильный дождь, стартовый рассудок 0 %, без успокоительного, без укрытий."],["Paranormal Paparazzi","Point Hope","2 мин подготовки, без успокоительного и термометра, Обезьянья лапа."],["Hide and seek: Extreme","Camp Woodwind","Стартовый рассудок 0 %, без успокоительного, без фонариков, призрак на 50 % быстрее, 60 с подготовки, Обезьянья лапа."],["Glow in the Dark","42 Edgefield","Электричество сломано, части снаряжения нет."],["Deja Vu","6 Tanglewood","Без бега, призрак на 25 % медленнее, слабый дождь, без укрытий, Доска Уиджи."],["Tag! You're it!","Brownstone","Стартовый рассудок 0 %, без успокоительного, вы на 50 % быстрее, призрак может убить в 1-ю секунду охоты."]],"gorevler":[[25,"Сфотографируйте детектор ЭМП с любым показанием (ЭМП 2+).","ЭМП + фотоаппарат"],[25,"Сфотографируйте призрака (в событии, во время охоты или силуэт в D.O.T.S.).","Фотоаппарат"],[25,"Снимите видео призрака (в событии, во время охоты или силуэт в D.O.T.S.).","Видеокамера"],[25,"Сделайте 3 уникальных снимка фотоаппаратом.","Фотоаппарат"],[25,"Снимите 3 уникальных видео видеокамерой.","Видеокамера"],[25,"Запишите 2 уникальных паранормальных звука на диктофон.","Диктофон"],[25,"Пусть призрак активирует поставленный вами датчик движения.","Датчик движения"],[25,"Пусть распятие предотвратит охоту.","Распятие"],[25,"Кто-то из команды должен увидеть событие призрака.","Нет"],[25,"Команда должна пережить охоту: кто-то попадает в поле зрения призрака, и никто не умирает.","Нет"],[25,"Опустите средний рассудок команды до 25 % или ниже.","Нет"],[25,"Услышьте паранормальный звук через направленный микрофон.","Направленный микрофон"],[30,"Зажгите благовоние рядом с призраком.","Благовоние + зажигалка"],[30,"Ослепите призрака благовонием, пока он кого-то преследует.","Благовоние + зажигалка"],[30,"Пусть призрак задует горящую свечу (Firelight).","Свеча + зажигалка"]],"medya":{"foto":[["Призрак · Призрак-тень · Полупрозрачный призрак",15,3],["Туманная форма (mist)",15,null],["Призрак в D.O.T.S. · Сгоревшее распятие · Записи в блокноте · Отпечаток Обакэ",10,2],["ЭМП 5 · Минусовая температура",10,null],["Труп · Грязная вода · Отпечаток пальца · След ноги · Парящий предмет",5,1],["Кость · Показание ЭМП (2–4) · Любой проклятый предмет",5,null]],"video":[["Призрак на охоте · Смена облика Обакэ",20,5],["Призрак · Призрак-тень · Полупрозрачный призрак",15,3],["Туманная форма (mist)",15,null],["Призрак в D.O.T.S. · Сгоревшее распятие · Растоптанная соль · Записи в блокноте · Мигание света · Лопнувшая лампа",10,2],["Призрачные огоньки",10,null],["Движение двери · Взаимодействие · Брошенный предмет · Выключатель · Щиток · Датчик движения · Погашенный огонь · Взаимодействие с огнём · Искажённая музыка (радио) · Кресло-качалка · Труп · Настенное/часовенное распятие",5,1],["Доска Уиджи",5,null]],"ses":[["Призрак на охоте",20,5],["Призрачное событие · Туманная форма",15,3],["Крик Банши · Дыхание Деогена · Ответ Spirit Box · Сгоревшее распятие · ЭМП 5 · Записи в блокноте",10,2],["Стон · Смех · Речь · Шёпот · Одержимая игрушка · Искажённая музыка · Погашенный огонь · Музыкальная шкатулка · Ouija",5,1]]},"olaylar":[["Идёт к вам","Появляется и идёт к вам; свет в комнате гаснет. 5–10 с."],["Поёт","Стоит на месте и поёт. До 16 с."],["Свет","Свет гаснет, становится красным или лампы взрываются. 2–5 с."],["Туман","Призрак невидим; к вам плывёт серый туман. 5–10 с."],["Появляется в комнате","Ненадолго появляется, пока вы в его комнате. До 3 с."]],"rutbe":[[0,"Стажёр"],[1,"Новобранец"],[2,"Следователь"],[3,"Частный детектив"],[4,"Детектив"],[5,"Техник"],[6,"Специалист"],[7,"Аналитик"],[8,"Агент"],[9,"Оператор"],[10,"Комиссар"]]};for(var k in T)PH[k]=T[k];})(typeof window!=="undefined"?window:globalThis);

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

;(function(g){var PH=g.PH;var T={"kanitDetay":{"emf":{"nasil":"鬼魂触碰、扔东西或现身时，会在那里留下 EMF 读数。对于有 EMF 5 证据的鬼魂，其中 1/3 的读数为 5。","ipucu":["EMF 2–4 所有鬼魂都会出现；只有 5 才算证据。","把探测器放在物品、门和电灯开关附近。","范围：1 级 1.7 米 · 2 级 2 米 · 3 级 3.5 米（追踪 3 个点）。"],"tuzak":"魅影瞬移、幻影走动或电闸被使用时也会出现 EMF；但不是 5 级就不算证据。"},"dots":{"nasil":"鬼魂游荡时，每 3 次中有 1 次会在点阵中现身 6 秒。它像剪影一样穿过绿点。","ipucu":["把投影仪放在最爱房间或门口。","有时只有摄像机能看到：也对准一台摄像机。","御灵只在房间无人时通过摄像机显示。"],"tuzak":"一闪而过，别移开视线。做御灵测试时要离开房间。"},"uv":{"nasil":"鬼魂碰门、电灯开关或窗户会留下指纹/手印；踩到盐会留下脚印。用紫外线手电可见。","ipucu":["标准难度下鬼魂碰过的地方都会留下痕迹。","痕迹 2 分钟后消失（疯狂和 Apocalypse 中为 1 分钟）。","撒盐是捕捉脚印的简单方法。"],"tuzak":"幻妖的指纹更少见，消失得更快；六根手指的指纹是幻妖的标志。"},"orb":{"nasil":"最爱房间随机位置漂浮的小光点。只能通过摄像头看到（摄像机、卡车监视器、头戴装备摄像头）。","ipucu":["把摄像机对准房间的广角位置并打开夜视。","最爱房间改变时，灵球也会跟着移动。"],"tuzak":"拟魂总会留下灵球：别因为看到灵球就排除拟魂！"},"yazi":{"nasil":"把本子放在鬼魂附近。鬼魂注意到后会在里面写字或画画。","ipucu":["写字几率：1 级 51% · 2 67%级 · 3 76%.级","失败后等待 45–89 秒。","猎杀期间绝不会写字。暗影只在房间没人时写字。"],"tuzak":"鬼魂可能会扔笔记本；扔不算写字。"},"sb":{"nasil":"在鬼房关灯后打开通灵盒并提问。回应以声音和屏幕上的标志出现。","ipucu":["与鬼魂在同一房间并靠近它（1 级 3 m，2 级 4 m，3 级 5 m）。","关灯（停电也可以）。","一半的鬼魂只回应独自一人的玩家，卡车白板上会写明。","每次提问的回应几率：60% / 70% / 80%。"],"tuzak":"雾影在 1 m 内可能用沉重的呼吸声回答。魔洛伊可能诅咒它回答的玩家。"},"buz":{"nasil":"鬼房一开始降温很快，之后每分钟约降 2°C。只有带这项证据的鬼魂会降到 0°C 以下（最低 -10°C）。","ipucu":["读数低于 0°C 就是证据；其他鬼魂停在 1°C。","温度计最多可能高显 3°C（3 级为 2°C）。","低于 5°C 时能看到玩家呼出的白气。"],"tuzak":"只有房间冷不算证据；寒魔在猎杀中呼出的冷气也不算。"}},"spiritSorular":[["Where are you?","你在哪里？"],["Are you here?","你在吗？"],["Give us a sign","给我们一个信号"],["How old are you?","你多大了？"],["Are you male or female?","你是男是女？"],["What do you want?","你想要什么？"],["Are you close?","你在附近吗？"],["Can you speak?","你能说话吗？"],["Is anyone here?","有人在吗？"]],"ekipman":[{"id":"emf","ad":"EMF 探测器","fiyat":45,"max":2,"kanit":"emf","baslangic":true,"tur":"elektronik","aciklama":"测量电磁场。EMF 5 级是证据。","sv":[[0,0,"灵敏度 1/3，范围 1.7 m"],[18,3000,"灵敏度 2/3，2 m，声音提示，5 个 LED"],[46,4500,"灵敏度 3/3，3.5 m，屏幕，方向和距离指示，追踪 3 个点"]]},{"id":"dots","ad":"点阵投影仪 (D.O.T.S.)","fiyat":65,"max":2,"kanit":"dots","baslangic":true,"tur":"elektronik","aciklama":"投射绿色光点网格，鬼魂穿过时会显出轮廓。","sv":[[0,0,"5 m 窄聚光，放在地上"],[27,3000,"2.5 m 范围照明"],[49,3000,"7 m 宽聚光，来回扫射"]]},{"id":"uv","ad":"紫外线手电","fiyat":35,"max":2,"kanit":"uv","baslangic":true,"tur":"isik","aciklama":"让指纹和脚印显现出来。","sv":[[0,0,"窄光束，充能 5 秒"],[18,3000,"荧光棒（glowstick）：60 秒，范围照明"],[46,2000,"宽光束，充能 1.5 秒"]]},{"id":"kamera","ad":"摄像机","fiyat":50,"max":4,"kanit":"orb","baslangic":true,"tur":"elektronik","aciklama":"灵球只能通过摄像机看到。可装在三脚架上，在卡车里观看。","sv":[[0,0,"画质 1/3，夜视"],[27,3000,"画质 2/3，视频奖励 +$1"],[49,3000,"画质 3/3，视频奖励 +$2"]]},{"id":"defter","ad":"鬼魂笔记本","fiyat":40,"max":2,"kanit":"yazi","baslangic":true,"tur":"diger","aciklama":"放在地上，鬼魂可能会在上面写字。","sv":[[0,0,"写字几率 1/3，3 m"],[23,3000,"2/3, 4 米"],[55,3000,"3/3, 5 米"]]},{"id":"sb","ad":"通灵盒","fiyat":50,"max":2,"kanit":"sb","baslangic":true,"tur":"elektronik","aciklama":"扫描无线电频率，让你听到鬼魂的回应。","sv":[[0,0,"声音和回答 1/3，3 m"],[23,3000,"2/3，4 m，屏幕"],[46,3000,"3/3，5 m，双频屏幕"]]},{"id":"termo","ad":"温度计","fiyat":30,"max":2,"kanit":"buz","baslangic":true,"tur":"diger","aciklama":"测量房间温度。低于 0°C 是证据。","sv":[[0,0,"精度和读数速度 1/3"],[27,3000,"2/3"],[65,3000,"3/3"]]},{"id":"fener","ad":"手电筒","fiyat":30,"max":4,"baslangic":true,"tur":"isik","aciklama":"用来在黑暗中看清。鬼魂靠近时会闪烁。","sv":[[0,0,"亮度 1/3，窄"],[18,3000,"2/3，窄"],[34,3000,"3/3，宽"]]},{"id":"foto","ad":"照相机","fiyat":40,"max":3,"tur":"elektronik","aciklama":"拍摄证据、鬼魂和物品的照片可以赚钱。","sv":[[2,0,"照片间隔 3 秒"],[23,3000,"2 秒，屏幕，照片奖励 +$1"],[55,5000,"1 秒，照片奖励 +$2"]]},{"id":"hac","ad":"十字架","fiyat":30,"max":2,"tur":"koruma","aciklama":"阻止在其范围内开始的猎杀，然后烧毁。","sv":[[7,0,"3 m，1 次"],[34,4000,"4 m，2 次"],[80,20000,"5 m，2 次，还能阻止一次诅咒猎杀"]]},{"id":"tuz","ad":"盐","fiyat":15,"max":3,"tur":"koruma","aciklama":"撒在地上，鬼魂踩到会留下脚印。","sv":[[8,0,"2 次"],[39,2500,"3 次"],[65,5000,"3 次，猎杀中让鬼魂减速 2 秒"]]},{"id":"parabolik","ad":"抛物面麦克风","fiyat":50,"max":2,"tur":"elektronik","aciklama":"捕捉远处的超自然声音（女妖的尖叫、鬼婴）。","sv":[[5,0,"20 m，宽"],[32,3000,"30 m，屏幕"],[70,5000,"30 m，方向和距离指示"]]},{"id":"hareket","ad":"运动传感器","fiyat":100,"max":4,"tur":"elektronik","aciklama":"鬼魂经过时以灯光和声音提示，并显示在卡车地图上。","sv":[[3,0,"线形，灯光提示"],[42,2500,"线形和窄形，灯光和声音"],[70,8000,"1.5 m 全范围，扫描"]]},{"id":"sessensor","ad":"声音传感器","fiyat":80,"max":4,"tur":"elektronik","aciklama":"把所在区域的声音传到卡车，可用来找鬼魂最喜欢的房间。","sv":[[10,0,"5 和 10 m"],[32,3000,"5 / 10 / 15 m，大小在卡车里设置"],[52,1500,"全范围、宽和侧面形状"]]},{"id":"kayit","ad":"录音机","fiyat":30,"max":2,"tur":"elektronik","aciklama":"录下超自然声音可以获得奖励。","sv":[[4,0,"3 米"],[39,3000,"5 m，屏幕，声音奖励 +$1"],[60,5000,"5 m，方向和距离，声音奖励 +$2"]]},{"id":"ates","ad":"蜡烛 (Firelight)","fiyat":15,"max":4,"tur":"isik","aciklama":"点燃时减少理智下降。怨灵会把它吹灭。","sv":[[12,0,"2 m，5 分钟，理智下降减少 33%"],[37,3000,"10 分钟，50%，不用拿着也能生效"],[75,10000,"永久，66%，防水，整个合同"]]},{"id":"cakmak","ad":"点火器 (Igniter)","fiyat":10,"max":4,"tur":"diger","aciklama":"点燃蜡烛和熏香。","sv":[[12,0,"火柴：10 次，10 秒"],[37,500,"燃气打火机，5 分钟"],[52,750,"永久，10 分钟，防水"]]},{"id":"tutsu","ad":"熏香 (Incense)","fiyat":15,"max":4,"tur":"koruma","aciklama":"猎杀外使用会推迟下一次猎杀（通常 90 秒）；猎杀中使用会让鬼魂失明。","sv":[[14,0,"3 m，致盲 5 秒"],[37,3500,"4 m，致盲 + 减速 5 秒"],[80,15000,"5 m，永久，致盲 + 停止 5 秒"]]},{"id":"ilac","ad":"理智药","fiyat":20,"max":4,"tur":"koruma","aciklama":"恢复理智（恢复量取决于难度）。","sv":[[14,0,"20 秒内恢复"],[39,2000,"10 秒内恢复"],[75,5000,"10 秒，10 秒奔跑速度"]]},{"id":"kafa","ad":"头戴装备","fiyat":60,"max":4,"tur":"elektronik","aciklama":"戴在头上。根据等级分别是摄像头、头灯或夜视仪。","sv":[[13,0,"头戴摄像头，实时画面传到卡车"],[42,10000,"头灯"],[80,10000,"夜视镜"]]},{"id":"tripod","ad":"三脚架","fiyat":null,"max":4,"tur":"diger","aciklama":"固定摄像机；2 级和 3 级可在卡车的监控屏上转动。","sv":[[null,0,"固定位置"],[null,5000,"可在卡车里转动"],[null,3000,"可在卡车里转动，更宽"]]}],"lanetli":[{"id":"ouija","ad":"通灵板","ikon":"ouija","ozet":"向鬼魂提问并得到回答；每个问题都消耗理智。","nasil":"在 5 m 内、同一楼层、开着麦克风提问。说 \"Goodbye\" 结束。","bedel":"根据问题消耗 5% / 20% / 50%。理智不够时通灵板会碎掉，并开始一次只有 1 秒缓冲的猎杀。","tablo":[["5%","你多大了？ · 你死了多少年了？ · 你是怎么死的？ · 你为什么在这里？ · 你想要什么？ · 我的理智怎么样？"],["20%","房间里有几个人？ · 只有我们吗？ · 你的尸体在哪里？ · 你死在哪里？ · 你在吗？ · 你在附近吗？"],["50%","你在哪里？ · 你最喜欢的房间在哪里？ · 你的房间在哪里？"],["免费","捉迷藏 (hide and seek) · Goodbye"]],"ipucu":["\"你在哪里？\" 这个问题会说出鬼魂最喜欢的房间，但要消耗 50%。","刹耶的年龄会随着衰老增长：问两次它的年龄。","结束时一定要说 \"Goodbye\"。"]},{"id":"muzik","ad":"八音盒","ikon":"muzik","ozet":"播放时鬼魂会循声而来；附近玩家的理智会下降。","nasil":"拿在手里播放。鬼魂在 5 m 内就会跟着声音走。","bedel":"3 m 内的所有人每秒失去 2.6% 理智。","tablo":[["碎掉的条件","鬼魂靠近到 1 m、正在猎杀，或拿着它的人理智降到 0% → 1 秒缓冲的猎杀。"]],"ipucu":["快速找到鬼魂最喜欢房间的方法。","妖怪的范围减半。"]},{"id":"tarot","ad":"塔罗牌","ikon":"tarot","ozet":"一副 10 张的牌，每张牌效果不同。","nasil":"拿起牌堆，一次抽一张。","bedel":"取决于抽到的牌。倒吊人会让你当场死亡。","tablo":[["太阳","理智变为 100%。"],["月亮","理智变为 0%。"],["命运之轮","理智 +25% 或 -25%。"],["倒吊人","抽到的人会死。"],["死神","开始一次诅咒猎杀。"],["女祭司","复活一名死去的队友（没有则留到下一次死亡）。"],["高塔","鬼魂进行一次互动（wiki 未证实）。"],["恶魔","触发一次鬼魂事件（wiki 未证实）。"],["隐士","把鬼魂暂时困在它的房间里（wiki 未证实）。"],["愚者","没有任何效果，伪装成别的牌（wiki 未证实）。"]],"ipucu":["理智低时很想赌“太阳”，但“倒吊人”的风险一直都在。","各张牌的出现概率未经 wiki 证实。"]},{"id":"cember","ad":"召唤阵","ikon":"cember","ozet":"点燃蜡烛会把鬼魂召唤到阵中央，随后开始猎杀。","nasil":"用点火器逐一点燃阵上的 5 根蜡烛。","bedel":"每根蜡烛让 3 m 内所有人失去 16% 理智。","tablo":[["最后一根蜡烛","鬼魂出现在阵中（拍照机会），随后开始诅咒猎杀。"]],"ipucu":["提前选好躲藏点。","适合看清鬼魂，也适合完成“鬼魂照片”任务。"]},{"id":"ayna","ad":"闹鬼镜子","ikon":"ayna","ozet":"往里看会显示鬼魂最喜欢的房间。","nasil":"拿起来看；镜子会映出鬼魂的房间。","bedel":"看镜子时每秒 7.5%，至少 20%。理智降到 0% 时镜子碎裂，开始诅咒猎杀。","tablo":[],"ipucu":["找鬼魂最喜欢房间的最快方法。","快速看一眼就收起来。"]},{"id":"vudu","ad":"巫毒娃娃","ikon":"vudu","ozet":"每根针都会迫使鬼魂互动。","nasil":"使用娃娃，会随机扎入一根针。","bedel":"每根针 5%；心脏针 10%，并开始诅咒猎杀。","tablo":[],"ipucu":["可用来快速寻找 EMF 5 或指纹证据。","孪魂有些针不会触发互动。"]},{"id":"pence","ad":"猴爪","ikon":"pence","ozet":"可以许愿，但每个愿望都有代价。","nasil":"开着麦克风大声说出愿望。","bedel":"取决于愿望。","tablo":[["I wish for sanity","理智变为 50%；本合同剩余时间里黑暗中理智下降 ×1.5。"],["I wish to trap the ghost","鬼魂一段时间内不游荡，随后开始猎杀。"],["I wish for life","复活一名死去的队友；你有 50% 几率死亡。"],["I wish to be safe","猎杀时鬼魂能从任何地方听到说话声和电子设备。"],["I wish for knowledge","在你的日志里划掉一项鬼魂“没有”的证据（只对你生效）。"],["天气愿望","雨、雾、雪、日出、晴天：天气改变，理智 25%。"]],"ipucu":["知识愿望是缩小证据范围最安全的选择。","死亡玩家无法使用猴爪。"]}],"lanetliKural":["使用任何诅咒物品都会结束准备时间。","诅咒猎杀无视理智、熏香、准备时间和猎杀冷却。","巫毒娃娃（第一根针）、打碎八音盒、塔罗牌和镜子，每份合同各一次让所有猎杀 +20 秒。","业余、中级、专业、噩梦和 Apocalypse I 每份合同出现 1 件诅咒物品。训练、疯狂和 Apocalypse II/III 不会出现。","未使用的 3 级十字架可以阻止一次诅咒猎杀（消耗全部两次使用次数）。"],"haritalar":[{"id":"tanglewood","ad":"6 Tanglewood Drive","boyut":"kucuk","seviye":1,"kat":"地下室 + 一楼","oda":12,"sigorta":"车库、地下室","saklanma":6,"not":"单层住宅，地下室只有一个房间。车库储物柜和南希房间旁的入口壁橱不能用物品堵住。","lanet":["地下室","客厅","首页","卧室","地下室","南希的房间","车库"]},{"id":"ridgeview","ad":"10 Ridgeview Court","boyut":"kucuk","seviye":2,"kat":"地下室 + 一楼 + 二楼","oda":16,"sigorta":"地下室（2）、车库","saklanma":10,"not":"车库的两个储物柜和二楼走廊的三个储物柜是安全的，不能用物品堵住。","lanet":["洗衣房","首页","一楼","女孩房间","地下室","走廊","男孩房间"]},{"id":"edgefield","ad":"42 Edgefield Road","boyut":"kucuk","seviye":2,"kat":"地下室 + 一楼 + 二楼","oda":16,"sigorta":"车库、地下室","saklanma":8,"not":"二楼的 6 间卧室都通向同一条走廊。2026年12月8日更新中重制：布局不变，外观和互动改变。","lanet":["洗衣房","走廊","走廊","客厅","地下室","蓝色大卧室","橙色卧室"]},{"id":"grafton","ad":"Grafton Farmhouse","boyut":"kucuk","seviye":4,"kat":"一楼 + 二楼 + 阁楼","oda":14,"sigorta":"洗衣房、二楼走廊","saklanma":9,"not":"图书室和书房在一楼，阁楼只有一个房间。所有躲藏点都能用物品堵住。","lanet":["阁楼","图书室","主卧","双床卧室","婴儿房","书房","餐厅"]},{"id":"nells","ad":"Nell's Diner","boyut":"kucuk","seviye":5,"kat":"单层","oda":13,"sigorta":"员工走廊、清洁工储物间、室外","saklanma":6,"not":"分为顾客区和员工区。3 扇外门。柜台后的两个躲藏点是安全的。","lanet":["清洁工储物间","柜台","休息室","经理办公室","男厕所","用餐区","厨房"]},{"id":"willow","ad":"13 Willow Street","boyut":"kucuk","seviye":6,"kat":"地下室 + 一楼","oda":10,"sigorta":"地下室洗衣房、健身房","saklanma":8,"not":"地下室分成吧台、客厅和洗衣房。","lanet":["地下室客厅","地下室吧台","健身房","客厅","厨房","主卧","工作室"]},{"id":"woodwind","ad":"Camp Woodwind","boyut":"kucuk","seviye":13,"kat":"开阔区域","oda":11,"sigorta":"用餐帐篷","saklanma":7,"not":"帐篷围着篝火。地图大部分在室外，躲藏点也在外面。","lanet":["游戏帐篷","室外","室外","黄色帐篷","用餐帐篷","儿童区","室外"]},{"id":"bleasdale","ad":"Bleasdale Farmhouse","boyut":"orta","seviye":4,"kat":"一楼 + 二楼 + 阁楼","oda":20,"sigorta":"阁楼走廊、洗衣房、花园门廊","saklanma":10,"not":"林中的大农舍，2 扇外门。有茶室、奖杯室和书房。","lanet":["客厅","阁楼卧室","奖杯室","茶室","洗衣房","主卧","书房"]},{"id":"maple","ad":"Maple Lodge Campsite","boyut":"orta","seviye":13,"kat":"营地 + 两层小屋","oda":28,"sigorta":"发电机（5 个可能位置）","saklanma":15,"not":"这里用发电机代替电闸。帐篷、厕所、前台、码头。4 扇外门。","lanet":["清洁工储物间","野餐区","前台","室外","小屋厨房","室外","员工储藏室"]},{"id":"prison","ad":"Prison","boyut":"orta","seviye":11,"kat":"一楼 + 二楼","oda":29,"sigorta":"典狱长办公室、安保主管办公室、室外、访客安检","saklanma":4,"not":"A、B 两个牢房区沿主走廊排列。躲藏点很少（4 个）。受限版有 2 个区域，算作小地图。","lanet":["首页","首页","首页","首页","首页","首页","首页"]},{"id":"pointhope","ad":"Point Hope","boyut":"orta","seviye":15,"kat":"10 层的灯塔","oda":13,"sigorta":"1 楼起居室、2 楼厨房、4 楼游戏室、6 楼走廊","saklanma":11,"not":"通常每层一个房间，楼梯贯穿所有楼层。顶部是灯室和阳台。受限版算作小地图。","lanet":["游戏室","?","?","主卧","浴室","婴儿房","维修室"]},{"id":"brownstone","ad":"Brownstone High School","boyut":"buyuk","seviye":8,"kat":"一楼 + 二楼","oda":58,"sigorta":"储藏室 1、储藏室 2、一楼主走廊、室外","saklanma":21,"not":"大厅、食堂、图书馆、篮球场、更衣室。受限版有 5 个区域，算作中型地图。","lanet":["大厅","大厅","大厅","大厅","一楼主走廊","一楼主走廊","大厅"]},{"id":"sunny","ad":"Sunny Meadows","boyut":"buyuk","seviye":17,"kat":"地下室 + 一楼","oda":69,"sigorta":"入口（2）、锅炉房、庭院、洗衣房、地下室走廊","saklanma":26,"not":"精神病院：女病区和男病区、庭院、礼拜堂、地下室停尸间。70 扇门。受限版有 5 个区域，算作中型地图。","lanet":["礼拜堂","礼拜堂","礼拜堂","礼拜堂","礼拜堂","礼拜堂","礼拜堂"]}],"haritaBoyut":{"kucuk":{"ad":"小","av":[15,20,30],"olum":15,"isik":10,"karanlik":[0.09,0.12],"raiju":6},"orta":{"ad":"中级","av":[30,40,50],"olum":20,"isik":9,"karanlik":[0.05,0.08],"raiju":8},"buyuk":{"ad":"大","av":[40,50,60],"olum":25,"isik":8,"karanlik":[0.03,0.05],"raiju":10}},"kisitli":[["Prison Restricted","kucuk","2 集"],["Point Hope Restricted","kucuk","1 集"],["Brownstone High School Restricted","orta","5 集"],["Sunny Meadows Restricted","orta","5 个区域，同一个不会连续出现两次"]],"zorlukSutun":["训练","业余","中级","专业","噩梦","疯狂","Apocalypse I","Apocalypse II","Apocalypse III"],"zorlukKanit":[3,3,3,3,2,1,2,1,0],"zorlukGrace":[5,5,4,3,2,2,2,2,0],"zorlukAvUzun":[0,0,1,2,2,2,2,2,2],"zorlukHazirlik":[300,300,120,0,0,0,0,0,0],"zorlukIlac":[40,40,35,30,25,20,20,5,0],"zorlukKat":[0,1,2,3,4,6,6,10,15],"zorlukTablo":[["解锁等级","0","0","10","20","30","40","50","50","50"],["奖励倍率","x0","x1","x2","x3","x4","x6","x6","x10","x15"],["初始理智","100%","100%","100%","100%","100%","75%","75%","50%","0%"],["理智下降速度","50%","100%","150%","200%","200%","200%","200%","200%","200%"],["理智药恢复量","40%","40%","35%","30%","25%","20%","20%","5%","0%"],["提供的证据","3","3","3","3","2","1","2","1","0"],["准备时间","5 分钟","5 分钟","2 分钟","无","无","无","无","无","无"],["猎杀时长","短","短","中级","长","长","长","长","长","长"],["猎杀开始缓冲","5 秒","5 秒","4 秒","3 秒","2 秒","2 秒","2 秒","2 秒","0 秒"],["死亡延长猎杀","否","否","否","否","少","少","多","多","多"],["鬼魂速度","100%","100%","100%","100%","100%","100%","150%","150%","150%"],["玩家速度","100%","100%","100%","100%","100%","100%","100%","75%","50%"],["冲刺","有","有","有","有","有","有","无","无","无"],["手电筒","有","有","有","有","有","有","有","有","无"],["活跃度","高","高","中级","低","低","低","低","低","低"],["事件频率","低","低","中级","中级","高","高","低","低","低"],["游荡","低","中级","中级","高","高","高","高","高","高"],["最喜欢的房间会变","否","否","否","少","中级","多","多","多","多"],["指纹持续时间","无限","120 秒","120 秒","120 秒","120 秒","60 秒","60 秒","60 秒","15 秒"],["开局开着的门","无","无","少","中级","多","多","多","多","多"],["躲藏点","非常多","非常多","多","中级","少","少","无","无","无"],["开局电闸","开","开","关","关","关","关","开","损坏","损坏"],["地图上显示电闸","有","有","有","有","无","无","无","无","无"],["理智监视器","有","有","有","有","无","无","有","无","无"],["诅咒物品","0","1","1","1","1","0","1","0","0"]],"ozelAyar":[["初始理智","0%, 25, 50, 75, 100"],["理智下降速度","0%、50、100、150、200（0 = 无被动下降）"],["理智药恢复量","0%–100% 共 12 档"],["冲刺","关、开、无限"],["玩家速度","50%–150"],["提供的证据","0–3"],["鬼魂速度","50%–150"],["猎杀时长","低、中、高"],["猎杀开始缓冲","0–5 秒"],["死亡延长猎杀","关、短、中、长"],["指纹几率","25%, 50, 75, 100"],["指纹持续时间","15 秒 – 无限"],["准备时间","0, 30, 60, 120, 180, 240, 300 秒"],["天气","随机或 7 种天气之一（无血月）"],["电闸","损坏、关、开"],["诅咒物品","0–7，随机或指定"],["友好鬼魂","无人死亡，无猎杀，无奖励"],["鬼魂选择","随机或指定（指定 = 无奖励）"]],"challenge":[["Lights out!","6 Tanglewood","没有手电筒，电源损坏，有蜡烛，八音盒。"],["Speed Demons","Maple Lodge","你和鬼魂都快 50%，鬼魂更活跃，猴爪。"],["Detectives only","42 Edgefield","没有证据，1 级装备，通灵板。"],["Hide and Seek: Seeker","Brownstone","友好的鬼魂，理智不下降，3 级装备。"],["Hide and Seek: Hide!","Point Hope","初始理智 0%，没有理智药，准备 60 秒，藏身处很多，死亡会延长猎杀。"],["Frostbitten","Camp Woodwind","下雪；你和鬼魂都慢 25%，电源损坏，理智药 100%。"],["Do as I Command","Sunny Meadows","全部 7 种诅咒物品，3 级装备。"],["Tortoise and the Hare: Hare","Bleasdale","你快 25%，鬼魂半速，1 级。"],["Tortoise and the Hare: Tortoise","Grafton","你慢 25%，鬼魂快 50%，2 级。"],["Gotta Go Fast!","Prison","初始理智 0%，没有理智药，你和鬼魂都快 25%，没有藏身处，电源损坏。"],["Sanity Survival","10 Ridgeview","初始理智 75%，没有理智药，2 项证据，电源损坏，塔罗牌和巫毒娃娃。"],["Speedrun!","6 Tanglewood","你快 50%，电源开启，随机 7 个诅咒物品，3 级。"],["Survival of the Fittest","42 Edgefield","初始理智 0%，没有理智药，没有证据，猴爪。"],["Primitive","10 Ridgeview","除温度计和紫外线外没有电子设备，电源损坏，准备 5 分钟，通灵板。"],["Vulnerable","13 Willow","没有藏身处；没有十字架、熏香和理智药；巫毒娃娃。"],["Missed delivery","Brownstone","平常装备少了一部分。"],["Audio only","Bleasdale","用音频设备代替摄像头，准备 5 分钟，电源开启，八音盒。"],["Technophilia","Bleasdale","只有电子设备；没有十字架、蜡烛、笔记本、点火器、熏香和盐；塔罗牌。"],["No Evidence","Grafton","没有证据，闹鬼镜子。"],["The Apocalypse Draws Near","Sunny Meadows Restricted","Apocalypse III 规则（玩家正常速度），鬼魂快 50%，大雨。"],["Slow and Steady","Camp Woodwind","鬼魂半速，大雨，初始理智 0%，没有理智药，没有藏身处。"],["Paranormal Paparazzi","Point Hope","准备 2 分钟，没有理智药和温度计，猴爪。"],["Hide and seek: Extreme","Camp Woodwind","初始理智 0%，没有理智药，没有手电筒，鬼魂快 50%，准备 60 秒，猴爪。"],["Glow in the Dark","42 Edgefield","电源损坏，少了部分装备。"],["Deja Vu","6 Tanglewood","不能奔跑，鬼魂慢 25%，小雨，没有藏身处，通灵板。"],["Tag! You're it!","Brownstone","初始理智 0%，没有理智药，你快 50%，鬼魂在猎杀第 1 秒就能杀人。"]],"gorevler":[[25,"拍下显示任意数值的 EMF探测器（EMF 2+）。","EMF + 照相机"],[25,"拍下鬼魂（事件中、猎杀中，或点阵投影仪里的轮廓）。","照相机"],[25,"录下鬼魂的视频（事件中、猎杀中，或点阵投影仪里的轮廓）。","摄像机"],[25,"用照相机拍 3 张独特照片。","照相机"],[25,"用摄像机录 3 段独特视频。","摄像机"],[25,"用录音机录下 2 段独特的超自然声音。","录音机"],[25,"让鬼魂触发你放置的运动传感器。","运动传感器"],[25,"用十字架阻止一次猎杀。","十字架"],[25,"队伍中有人目睹一次鬼魂事件。","无"],[25,"队伍从猎杀中逃脱：有人进入鬼魂视线，且无人死亡。","无"],[25,"让队伍平均理智降到 25% 或以下。","无"],[25,"用抛物面麦克风听到超自然声音。","抛物面麦克风"],[30,"在鬼魂附近点燃熏香。","熏香 + 点火器"],[30,"在鬼魂追人时用熏香让它失明。","熏香 + 点火器"],[30,"让鬼魂吹灭一根点燃的蜡烛（Firelight）。","蜡烛 + 点火器"]],"medya":{"foto":[["鬼魂 · 影子鬼魂 · 半透明鬼魂",15,3],["雾气形态（mist）",15,null],["点阵投影仪里的鬼魂 · 烧焦的十字架 · 鬼魂笔迹 · 幻妖指纹",10,2],["EMF 5 · 刺骨寒温",10,null],["尸体 · 脏水 · 指纹 · 脚印 · 漂浮的物品",5,1],["骨头 · EMF 读数（2–4） · 任意诅咒物品",5,null]],"video":[["正在猎杀的鬼魂 · 幻妖变形",20,5],["鬼魂 · 影子鬼魂 · 半透明鬼魂",15,3],["雾气形态（mist）",15,null],["点阵投影仪里的鬼魂 · 烧焦的十字架 · 被踩过的盐 · 鬼魂笔迹 · 灯光闪烁 · 灯泡爆裂",10,2],["灵球",10,null],["门的移动 · 互动 · 被扔出的物品 · 电灯开关 · 电闸 · 运动传感器 · 熄灭的火 · 与火的互动 · 失真的音乐（收音机） · 摇椅 · 尸体 · 墙上/教堂的十字架",5,1],["通灵板",5,null]],"ses":[["正在猎杀的鬼魂",20,5],["鬼魂事件 · 雾气形态",15,3],["女妖的尖叫 · 雾影的呼吸声 · 通灵盒的回答 · 烧焦的十字架 · EMF 5 · 鬼魂笔迹",10,2],["呻吟 · 笑声 · 说话声 · 耳语 · 被附身的玩具 · 失真的音乐 · 熄灭的火 · 八音盒 · Ouija",5,1]]},"olaylar":[["走向你","现身并朝你走来；房间灯熄灭。5–10 秒。"],["唱歌","站在原地唱歌。最长 16 秒。"],["灯光","灯熄灭、变红或爆裂。2–5 秒。"],["雾气","鬼魂不可见；一团灰雾朝你飘来。5–10 秒。"],["在房间里现身","你在它的房间里时短暂现身。最长 3 秒。"]],"rutbe":[[0,"实习生"],[1,"新兵"],[2,"调查员"],[3,"私家侦探"],[4,"侦探"],[5,"技术员"],[6,"专家"],[7,"分析员"],[8,"探员"],[9,"操作员"],[10,"警司"]]};for(var k in T)PH[k]=T[k];})(typeof window!=="undefined"?window:globalThis);

/* Phasmophobia rehberi: hayalet verisi (Türkçe). Kaynak: topluluk wikileri (Fextralife, 9 Ekim 2026) + Resonance v0.20 (24 Kasım 2026) notları.
   Kendi cümlelerimizle yazıldı. Tarayıcıda window.PH, Node'da globalThis.PH. */
(function (g) {
  const PH = g.PH || (g.PH = {});

  // Kanıtlar: id, ad, kısa ad, renk, ekipman
  PH.kanitlar = [
    { id: "emf",  ad: "EMF Seviye 5",        kisa: "EMF 5",  renk: "#ff5a4e", ekipman: "EMF Okuyucu" },
    { id: "dots", ad: "D.O.T.S. Projektör",  kisa: "D.O.T.S", renk: "#7bf04a", ekipman: "D.O.T.S. Projektör" },
    { id: "uv",   ad: "Ultraviyole (Parmak İzi)", kisa: "UV",   renk: "#b98bff", ekipman: "UV Işık" },
    { id: "orb",  ad: "Hayalet Küresi",      kisa: "Küre",   renk: "#ffd23f", ekipman: "Video Kamera" },
    { id: "yazi", ad: "Hayalet Yazısı",      kisa: "Yazı",   renk: "#4fc3ff", ekipman: "Hayalet Yazı Defteri" },
    { id: "sb",   ad: "Ruh Kutusu (Spirit Box)", kisa: "Spirit Box", renk: "#ff9f43", ekipman: "Spirit Box" },
    { id: "buz",  ad: "Dondurucu Soğuk",     kisa: "Soğuk",  renk: "#9ff3ff", ekipman: "Termometre" },
  ];

  /* Hayalet alanları:
     kanit: 3 kanıt · zorunlu: Kâbus/Delilik'te her zaman kalan kanıt · ekstra: 4. kanıt (Mimic küresi)
     av: avlanabildiği akıl sağlığı eşikleri (%) · hiz: yavas/normal/hizli etiketleri · gorus: görünce hızlanır mı
     tutsu: av dışı tütsü koruması (sn) · video: Davolta rehber videosu (YouTube id) */
  PH.hayaletler = [
    {
      id: "spirit", ad: "Spirit", koken: "Ruh", kanit: ["emf", "sb", "yazi"],
      av: [50], avNot: "%50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 180,
      ozet: "En sıradan hayalet. Tek farkı tütsüye karşı zayıf olması.",
      guclu: "Özel bir gücü yok.",
      zayif: "Tütsü yakıldıktan sonra 180 saniye avlanamaz (normalde 90 sn).",
      ozellikler: [
        "Tütsü av dışında 180 sn korur; bu süre içinde ikinci tütsü bir şey değiştirmez.",
        "Av sırasında tütsü onu 5 sn kör eder ve 180 sn'lik korumayı başlatır.",
        "Lanetli eşyanın başlattığı av tütsüyü dinlemez.",
      ],
      testler: [
        "Tütsü yak, kronometreyi başlat: 90–180 sn arasında av gelirse Spirit DEĞİL.",
        "160–170 sn arayla iki tütsü yakmak güvenli test aralığıdır.",
      ],
      video: "KHwq7imT6mM", renk: "#9fe8ff",
    },
    {
      id: "wraith", ad: "Wraith", koken: "Hortlak", kanit: ["emf", "sb", "dots"],
      av: [50], avNot: "%50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Bir oyuncunun yanına ışınlanır, tuza basmaz.",
      guclu: "Rastgele yaşayan bir oyuncunun 3 m yakınına ışınlanabilir.",
      zayif: "Işınlandığı yerde EMF bırakır, kolay yakalanır.",
      ozellikler: [
        "Işınlanma avda olmaz; hedef ölü ya da dışarıdaysa (karavan dahil) olmaz.",
        "Yere dökülen tuza asla basmaz, ayak izi bırakmaz.",
        "Seviye 3 tuz avda onu yavaşlatmaz.",
      ],
      testler: [
        "Hayalet odasından uzakta, bir oyuncunun yanında EMF okuması → Wraith şüphesi.",
        "Kapı önüne tuz dök: hayalet geçtiği hâlde tuz bozulmadıysa Wraith.",
      ],
      video: "ID0DE-5txIQ", renk: "#c9d3ff",
    },
    {
      id: "phantom", ad: "Phantom", koken: "Fantom", kanit: ["sb", "uv", "dots"],
      av: [50], avNot: "%50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Avda çok az görünür, bakana akıl sağlığı kaybettirir.",
      guclu: "Ona bakmak akıl sağlığını hızla düşürür.",
      zayif: "Fotoğrafı çekilince kaybolur; avda çok seyrek yanıp söner.",
      ozellikler: [
        "Avda görünme oranı yaklaşık %12 (normal hayalette %31). Yanıp sönmeler 1,1–2,0 sn arayla.",
        "Kalp atışını duyan (10 m, açık görüş) her oyuncu, takıma saniyede %0,5 ek kayıp yazar.",
        "Av dışında rastgele bir oyuncuya yürür, 5 m yakınında durur, EMF bırakır.",
      ],
      testler: [
        "Avda yanıp sönme arası 1 saniyeden uzun → Phantom.",
        "Görünürken fotoğraf çek: anında kaybolursa Phantom.",
      ],
      video: "0-PzkYOusME", renk: "#e6e6ff",
    },
    {
      id: "poltergeist", ad: "Poltergeist", koken: "Gürültücü ruh", kanit: ["sb", "uv", "yazi"],
      av: [50], avNot: "%50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Eşyaları fırlatır; aynı anda birden çok şeyi uçurabilir.",
      guclu: "Etraftaki tüm eşyaları tek seferde fırlatıp akıl sağlığı düşürür.",
      zayif: "Etrafta eşya yoksa gücü işe yaramaz.",
      ozellikler: [
        "Patlama gücü: menzildeki her eşya, odadaki herkese %2 akıl sağlığı kaybettirir.",
        "Avda yarım saniyede bir eşya atar (saniyede ~2, normalde ~1).",
        "Fırlattığı eşyalar normalden çok daha sert uçar.",
        "Resonance (Kasım 2026) sonrası eşyalara sadece fırlatmak yerine dokunabiliyor da.",
      ],
      testler: [
        "Bir yere bir sürü eşya topla: aynı anda birkaç eşya uçarsa ve akıl sağlığın %2'şer düşerse Poltergeist.",
        "Avda etrafta eşyalar sürekli uçuyorsa güçlü işaret.",
      ],
      video: "HQqfvBgYdL4", renk: "#ffcf8a",
    },
    {
      id: "banshee", ad: "Banshee", koken: "Feryatçı kadın", kanit: ["uv", "orb", "dots"],
      av: [50], avNot: "Hedefin kendi akıl sağlığı %50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Tek bir oyuncuyu hedef seçer; takımın ortalamasına bakmaz.",
      guclu: "Sadece hedefinin akıl sağlığına bakar; diğer oyunculardan geçip gider.",
      zayif: "Parabolik mikrofonda kendine özgü çığlıklar atar.",
      ozellikler: [
        "Her zaman kadındır.",
        "Hedef ölür, çıkar ya da hedefsiz av başlarsa yeni hedef seçer.",
        "Olaylarının 1/3'ü şarkı söyleme; şarkıya dokunursa %15 akıl sağlığı (normal %10).",
        "Paranormal seslerinin yaklaşık 1/3'ü kendine has çığlık.",
      ],
      testler: [
        "Parabolik mikrofonla çığlık duyarsan Banshee.",
        "Avda yanındaki oyuncuya bakmadan geçip başka birini kovalıyorsa Banshee.",
        "Hayalet erkekse kesinlikle Banshee DEĞİL.",
      ],
      video: "EPfT1v5pdGs", renk: "#ffb3d9",
    },
    {
      id: "jinn", ad: "Jinn", koken: "Cin", kanit: ["emf", "uv", "buz"],
      av: [50], avNot: "%50", hiz: ["hizli", "normal"], hizNot: "Elektrik açıkken ve 3 m'den uzaktaysan sabit 2,5 m/s", gorus: true, tutsu: 90,
      ozet: "Elektrik açıkken uzaktan çok hızlı gelir.",
      guclu: "Elektrik açıkken uzaktaki hedefe 2,5 m/s ile koşar.",
      zayif: "Sigortayı kapatırsan hem hızı hem gücü gider.",
      ozellikler: [
        "Gücü (elektrik açıkken): odasında ya da 3 m yakınındaki bir oyuncudan %25 akıl sağlığı alır, sigortada EMF bırakır.",
        "Sigortayı asla kapatmaz (açabilir).",
        "3 m'ye girince normal hıza düşer, görünce hızlanma devreye girer.",
      ],
      testler: [
        "Elektrik açıkken avda uzaktan çok hızlı gelip yaklaşınca yavaşlıyorsa Jinn.",
        "Akıl sağlığı birden tam %25 düştüyse Jinn şüphesi.",
        "Sigorta kendiliğinden kapanıyorsa Jinn DEĞİL.",
      ],
      video: "fLkiIBm-2ao", renk: "#ff8f5e",
    },
    {
      id: "mare", ad: "Mare", koken: "Kâbus", kanit: ["sb", "orb", "yazi"],
      av: [40, 60], avNot: "Odası karanlıksa %60, ışık açıksa %40", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Karanlığı sever, açtığın ışığı hemen kapatır.",
      guclu: "Karanlıkta daha erken (%60) avlanır.",
      zayif: "Işıklı odada geç (%40) avlanır.",
      ozellikler: [
        "Işığı asla açmaz.",
        "Senin açtığın ışığı yakındaysa hemen kapatabilir (4 m içinde, 1/7 şans).",
        "Işık olayında ampulleri çoğu kez patlatır (5/9).",
        "Lamba ve duvar anahtarı ışık sayılır; TV, bilgisayar, kamp ateşi sayılmaz.",
      ],
      testler: [
        "Işığı aç: hayalet yakındayken hemen kapanıyorsa Mare.",
        "Işık açıkken %60'ta av geliyorsa Mare DEĞİL.",
      ],
      video: "oAefsnKCr_k", renk: "#8f7bff",
    },
    {
      id: "revenant", ad: "Revenant", koken: "Geri dönen", kanit: ["orb", "yazi", "buz"],
      av: [50], avNot: "%50", hiz: ["yavas", "hizli"], hizNot: "Hedefsizken 1 m/s, seni görünce 3 m/s", gorus: false, tutsu: 90,
      ozet: "Avda seni görünce oyunun en hızlısı olur.",
      guclu: "Hedefi gördüğü an 3 m/s ile koşar.",
      zayif: "Hedefi yokken çok yavaş (1 m/s); saklanmak en iyi savunma.",
      ozellikler: [
        "Hızlanma yavaş yavaş değil, anında olur.",
        "Gözden kaybedince hızla yavaşlar (~2,7 sn'de 1 m/s).",
        "Son gördüğü yerin 4 m çevresini arar.",
        "Seviye 3 tuz onu 2 sn yarı hıza düşürür.",
      ],
      testler: [
        "Avda çok yavaş yürüyüp seni görünce birden fırlıyorsa Revenant.",
      ],
      video: "IqK-2cISDOs", renk: "#9bd17b",
    },
    {
      id: "shade", ad: "Shade", koken: "Gölge", kanit: ["emf", "yazi", "buz"],
      av: [35], avNot: "%35 (odasında oyuncu varken avlanmaz)", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Utangaç hayalet. Yanındayken neredeyse hiçbir şey yapmaz.",
      guclu: "Odasında oyuncu varken saklanır, kanıt bulmayı zorlaştırır.",
      zayif: "Geç avlanır (%35); odasında biri varken av başlatmaz.",
      ozellikler: [
        "Odasında oyuncu varken kapı, ışık, eşya, olay, sigorta, yazı yapmaz.",
        "Olaylarının çoğunda görünmez; görünürse genelde gölge hâlinde.",
        "Şarkı söyleme olayı yapmaz. Yazıyı sadece oda boşken yazar.",
      ],
      testler: [
        "Odaya girince aktivite tamamen kesiliyorsa Shade.",
        "%35'in üstünde av geldiyse Shade DEĞİL.",
      ],
      video: "CMOvdznzsG0", renk: "#7d8597",
    },
    {
      id: "demon", ad: "Demon", koken: "İblis", kanit: ["uv", "yazi", "buz"],
      av: [70], avNot: "%70 (gücüyle her seviyede)", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 60,
      ozet: "En agresif hayalet: erken ve sık avlanır.",
      guclu: "Gücüyle akıl sağlığına bakmadan av başlatabilir.",
      zayif: "Tütsü onu sadece 60 sn korur ama haç menzili daha geniştir.",
      ozellikler: [
        "Avlar arası bekleme 20 sn (normalde 25).",
        "Haç menzili 1,5 kat: 4,5 / 6 / 7,5 m.",
        "Tütsü av dışında 60 sn korur.",
      ],
      testler: [
        "Tütsüden 60–90 sn sonra av geldiyse büyük ihtimalle Demon.",
        "Bir av bittikten 20–25 sn sonra yeni av → Demon.",
        "Haç normalden uzak mesafede yandıysa Demon.",
      ],
      video: "nuVUR0CL1HI", renk: "#ff4a4a",
    },
    {
      id: "yurei", ad: "Yurei", koken: "Japon ruhu", kanit: ["orb", "buz", "dots"],
      av: [50], avNot: "%50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Kapıyı sertçe kapatıp yakındakilerin aklını düşürür.",
      guclu: "Gücü: odasının kapısını çarpar, 7,5 m içindeki herkes %15 akıl sağlığı kaybeder.",
      zayif: "Tütsü yakılınca 90 sn odasından çıkmaz.",
      ozellikler: [
        "Gücü sadece açık kapıda çalışır; kapı kapalıysa bir şey olmaz.",
        "Tütsüden sonra gezinmez, odasına döner, D.O.T.S. göstermez.",
        "Resonance (Kasım 2026) sonrası avda kapı açıp kapatabiliyor ve kapıları daha hızlı oynatıyor.",
      ],
      testler: [
        "Bir kapı sertçe kapanıp akıl sağlığın %15 düştüyse Yurei.",
        "Odasında tütsü yak: 90 sn dışarı çıkmıyorsa Yurei.",
      ],
      video: "ZnDfXsr-oEg", renk: "#d0f0ff",
    },
    {
      id: "oni", ad: "Oni", koken: "Japon iblisi", kanit: ["emf", "buz", "dots"],
      av: [50], avNot: "%50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Çok aktif ve avda çok görünür.",
      guclu: "Yakınında oyuncu varken çok daha aktif olur.",
      zayif: "Avda çok görünür olduğu için fark etmesi kolay.",
      ozellikler: [
        "Olayda sana dokunursa %20 akıl sağlığı (normal %10).",
        "Sis olayı yapmaz; 'hayalet yok' olayı yapmaz.",
        "Avda yaklaşık %64 oranında görünür (normal %31).",
      ],
      testler: [
        "Olayda dokunma sonrası %20 kayıp → Oni.",
        "Avda neredeyse sürekli görünüyorsa Oni.",
        "Sis/duman olayı gördüysen Oni DEĞİL.",
      ],
      video: "B70sTBvtxNM", renk: "#ff6b3d",
    },
    {
      id: "yokai", ad: "Yokai", koken: "Japon tini", kanit: ["sb", "orb", "dots"],
      av: [50, 80], avNot: "Odasında konuşulursa %80, sessizse %50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Konuşmaya sinirlenir ama avda kötü duyar.",
      guclu: "Odasında konuşulunca çok erken (%80) avlanabilir.",
      zayif: "Avda sesleri ve elektroniği sadece 2,5 m'den duyar.",
      ozellikler: [
        "Odasında biri konuşunca aktivitesi artar.",
        "Müzik kutusuna 2,5 m'de tepki verir, 0,5 m'de kırar.",
      ],
      testler: [
        "Odasında konuştuktan sonra %75'in üstünde av geldiyse Yokai.",
        "Avda yanında konuştuğun hâlde seni bulamıyorsa Yokai.",
      ],
      video: "VV_WLBGfAPA", renk: "#c5ff7a",
    },
    {
      id: "hantu", ad: "Hantu", koken: "Malay hayaleti", kanit: ["uv", "orb", "buz"], zorunlu: "buz",
      av: [50], avNot: "%50", hiz: ["yavas", "normal", "hizli"], hizNot: "Soğukta hızlı (2,7), sıcakta yavaş (1,4)", gorus: false, tutsu: 90,
      ozet: "Soğuk odada hızlanır, sıcakta yavaşlar.",
      guclu: "Soğuk odalarda çok hızlı hareket eder.",
      zayif: "Sıcak odalarda yavaştır; elektriği açık tut.",
      ozellikler: [
        "Hız oda sıcaklığına göre: ≥15°C 1,4 · 12–15 1,75 · 9–12 2,1 · 6–9 2,3 · 3–6 2,4 · 0–3 2,5 · ≤0 2,7 m/s.",
        "Görünce hızlanmaz.",
        "Sigortayı daha sık kullanır ve sadece KAPATIR.",
        "Elektrik kapalıyken avda ağzından buhar çıkar.",
        "Kâbus/Delilik'te dondurucu soğuk kanıtı hep kalır.",
      ],
      testler: [
        "Elektrik kapalıyken avda ağzından soğuk nefes görüyorsan Hantu.",
        "Hızı odadan odaya değişiyorsa Hantu.",
      ],
      video: "_0N5fE0mKgw", renk: "#a6f0ff",
    },
    {
      id: "goryo", ad: "Goryo", koken: "İntikamcı ruh", kanit: ["emf", "uv", "dots"], zorunlu: "dots",
      av: [50], avNot: "%50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Odasından pek çıkmaz; D.O.T.S.'ta sadece oda boşken görünür.",
      guclu: "Odasından uzaklaşmaz, D.O.T.S.'u yakalamak zor.",
      zayif: "Hep aynı odada olduğu için yeri kolay bulunur.",
      ozellikler: [
        "Favori odası değişmez. Resonance sonrası Maymun Pençesi akıl dileği bile değiştirmiyor.",
        "D.O.T.S. sadece favori odasında ve odada kimse yokken çıkar.",
        "Kâbus/Delilik'te D.O.T.S. kanıtı hep kalır.",
      ],
      testler: [
        "D.O.T.S.'u sadece kamerayla, oda boşken görüyorsan Goryo.",
        "Odada biri varken D.O.T.S. görüldüyse Goryo DEĞİL.",
      ],
      video: "GJX20slxcJI", renk: "#ffd6a5",
    },
    {
      id: "myling", ad: "Myling", koken: "İskandinav çocuk ruhu", kanit: ["emf", "uv", "yazi"],
      av: [50], avNot: "%50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Avda çok sessiz, av dışında çok gürültülü.",
      guclu: "Avda ayak sesleri sadece 12 m'den duyulur (normal 20 m).",
      zayif: "Parabolik mikrofonda sık paranormal ses verir.",
      ozellikler: [
        "Paranormal sesleri 64–127 sn arayla (normal 80–127).",
      ],
      testler: [
        "Avda elektronikler cızırdıyor ama ayak sesi duyulmuyorsa Myling.",
        "İki paranormal ses 80 sn'den kısa arayla geldiyse Myling.",
      ],
      video: "5ljMOWvl2GM", renk: "#b5e3ff",
    },
    {
      id: "onryo", ad: "Onryo", koken: "Kin dolu ruh", kanit: ["sb", "orb", "buz"],
      av: [40, 60], avNot: "%60 (yakınında yanan alev varsa %40); 3. alevde her seviyede", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Ateşten korkar; her 3 söndürdüğü alevde av başlatır.",
      guclu: "Her üçüncü söndürdüğü alevde akıl sağlığına bakmadan avlanır.",
      zayif: "4 m içinde yanan alev varken başlattığı av iptal olur.",
      ozellikler: [
        "5 m içindeki alevleri söndürür; ölen oyuncu sayısı arttıkça daha sık söndürür.",
        "Alev kontrolü haçtan önce yapılır.",
        "Asla ateş yakmaz.",
      ],
      testler: [
        "Düşük akılda av yerine mum/ateş sönüyorsa Onryo.",
        "Üçüncü alev söndükten hemen sonra av → Onryo.",
      ],
      video: "NGttbfSnfnc", renk: "#ff9a7a",
    },
    {
      id: "twins", ad: "The Twins", koken: "İkizler", kanit: ["emf", "sb", "buz"],
      av: [50], avNot: "%50", hiz: ["yavas", "hizli"], hizNot: "Her avda 1,5 ya da 1,9 m/s", gorus: true, tutsu: 90,
      ozet: "İki hayalet gibi: aynı anda iki farklı yerde etkileşim.",
      guclu: "Uzaktan ikinci bir etkileşim yapabilir, kafanı karıştırır.",
      zayif: "İki etkileşim 1–2 sn arayla geldiğinde ele verir.",
      ozellikler: [
        "Etkileşimlerin 3/10'u uzaktan, 1–2 sn gecikmeli.",
        "Her avda ya yavaş (1,5) ya hızlı (1,9) başlar.",
      ],
      testler: [
        "İki farklı yerde 1–2 sn arayla kapı/eşya hareketi → Twins.",
        "Avdan ava hızı değişiyorsa Twins.",
      ],
      video: "MwPeQBtExjw", renk: "#ffe08a",
    },
    {
      id: "raiju", ad: "Raiju", koken: "Yıldırım canavarı", kanit: ["emf", "orb", "dots"],
      av: [50, 65], avNot: "Yakında çalışan elektronik varsa %65", hiz: ["hizli", "normal"], hizNot: "Elektronik yakınında sabit 2,5 m/s", gorus: true, tutsu: 90,
      ozet: "Elektronikle beslenir, yanında aletler varken hızlanır.",
      guclu: "Açık elektronik yakınındayken hızlı ve erken avlanır.",
      zayif: "Elektronik uzaktaysa normal hayalet gibi davranır.",
      ozellikler: [
        "Elektronik menzili: küçük harita 6 m, orta 8 m, büyük 10 m.",
        "Elektronikleri 15 m'den bozar (normal 10 m). Kalp atışı 15 m'den duyulur.",
        "Elektronik sayılmayanlar: Termometre 1, UV 2, Fotoğraf 1, kamp ateşi, çakmak, haç, tuz, tütsü, ilaç, tripod.",
      ],
      testler: [
        "Avda cihazların 15 m uzaktan cızırdamaya başlaması → Raiju.",
        "Elektroniklerin yanında sabit ve hızlı koşuyorsa Raiju.",
      ],
      video: "_NkNUq54k5g", renk: "#ffe94a",
    },
    {
      id: "obake", ad: "Obake", koken: "Şekil değiştiren", kanit: ["emf", "orb", "uv"], zorunlu: "uv",
      av: [50], avNot: "%50", hiz: ["normal"], hizNot: "1,7 m/s, görünce hızlanır", gorus: true, tutsu: 90,
      ozet: "Altı parmaklı el izi bırakır, avda şekil değiştirir.",
      guclu: "Parmak izlerini daha az bırakır ve izler çabuk kaybolur.",
      zayif: "Bazen 6 parmaklı garip izler bırakır.",
      ozellikler: [
        "İzlerin yaklaşık 1/6'sı garip: 6 parmaklı el, 2 ya da 5 parmak ucu.",
        "Avda belli yanıp sönmelerde başka hayalet modeline dönüşür.",
        "Av dışında ayak seslerinin ~1/4'ü sessiz, tuzda iz bırakmaz.",
        "Kâbus/Delilik'te UV kanıtı hep kalır.",
      ],
      testler: [
        "6 parmaklı el izi gördüysen kesin Obake.",
        "Avda hayaletin görünüşü bir anlığına değiştiyse Obake.",
      ],
      video: "AzMpyyuoQK0", renk: "#ffc2e0",
    },
    {
      id: "mimic", ad: "The Mimic", koken: "Taklitçi", kanit: ["sb", "uv", "buz"], ekstra: "orb",
      av: [10, 35, 40, 50, 60, 65, 70, 74, 80], avNot: "Taklit ettiği hayalete göre", hiz: ["yavas", "normal", "hizli"], hizNot: "Taklit ettiği hayalete göre", gorus: true, tutsu: 90,
      ozet: "Başka hayaletleri taklit eder; hep hayalet küresi bırakır.",
      guclu: "30–120 sn'de bir başka hayaletin davranışını kopyalar.",
      zayif: "Hayalet küreleri onun asıl kanıtı değildir ama hep çıkar: ele verir.",
      ozellikler: [
        "Hayalet küresi hep çıkar (4. kanıt gibi). Kanıt sayısı azalsa da küre kalır.",
        "Kopyaladığı hayaletin tütsü süresi, haç menzili ve av eşiğini kullanır.",
        "Erkekse Banshee ya da Dayan'ı taklit etmez.",
      ],
      testler: [
        "Spirit Box + UV + Dondurucu soğuk + KÜRE → kesin Mimic.",
        "Kâbus'ta 1 kanıt + küre görüyorsan Mimic ihtimalini düşün.",
      ],
      video: "KHVUP_HrPBM", renk: "#c0a0ff",
    },
    {
      id: "moroi", ad: "Moroi", koken: "Rumen vampir ruhu", kanit: ["sb", "yazi", "buz"], zorunlu: "sb",
      av: [50], avNot: "%50", hiz: ["yavas", "normal", "hizli"], hizNot: "Takımın aklı düştükçe hızlanır (1,5 → 2,25 m/s)", gorus: true, tutsu: 90,
      ozet: "Lanetler, akıl düştükçe hızlanır; tütsüye zayıf.",
      guclu: "Spirit Box cevabı alanı lanetler: akıl sağlığı 2 kat hızlı düşer.",
      zayif: "Tütsü onu avda 7 sn durdurur (normal 5).",
      ozellikler: [
        "Lanetli oyuncu ışıklı odada da akıl kaybeder. İlaç laneti kaldırır.",
        "Hız: akıl %45+ ise 1,5; her %5 düşüşte biraz daha hızlı, %5 altında 2,25 m/s (görünce ~3,7).",
        "Kâbus/Delilik'te Spirit Box kanıtı hep kalır.",
      ],
      testler: [
        "Avda tütsü onu 7 sn'den uzun durdurduysa Moroi.",
        "Akıl düştükçe avlar hızlanıyorsa Moroi.",
      ],
      video: "x-Ot77XIuAg", renk: "#c45cff",
    },
    {
      id: "deogen", ad: "Deogen", koken: "Her şeyi gören", kanit: ["sb", "yazi", "dots"], zorunlu: "sb",
      av: [40], avNot: "%40", hiz: ["hizli", "yavas"], hizNot: "Uzakta 3 m/s, yakına gelince 0,4 m/s", gorus: false, tutsu: 90,
      ozet: "Her zaman nerede olduğunu bilir ama yanına gelince çok yavaşlar.",
      guclu: "Avda en yakın oyuncunun yerini her zaman bilir; saklanmak işe yaramaz.",
      zayif: "Yaklaşınca çok yavaşlar, etrafında dönerek kaçabilirsin.",
      ozellikler: [
        "Hız mesafeye göre: >5,3 m 3,0 · ~5 m 2,4 · ~4 m 1,2 · ~3 m 0,6 · <2,4 m 0,4 m/s.",
        "Spirit Box'a 1 m içinden ağır nefes sesiyle cevap verebilir (1/3).",
        "Kâbus/Delilik'te Spirit Box kanıtı hep kalır.",
      ],
      testler: [
        "Spirit Box'tan hırıltılı ağır nefes geliyorsa Deogen.",
        "Avda saklandığın yere doğrudan geliyor ve dibinde ağırlaşıyorsa Deogen.",
      ],
      video: "zCpJdmUJeOw", renk: "#ff7070",
    },
    {
      id: "thaye", ad: "Thaye", koken: "Yaşlanan ruh", kanit: ["orb", "yazi", "dots"],
      av: [14, 74], avNot: "Gençken %74, yaşlandıkça %14'e iner", hiz: ["hizli", "normal", "yavas"], hizNot: "Gençken 2,75 m/s, yaşlandıkça 1 m/s", gorus: false, tutsu: 90,
      ozet: "Önce çok aktif ve hızlı, yanında vakit geçirdikçe yaşlanıp yavaşlar.",
      guclu: "Başta çok hızlı ve çok erken avlanır.",
      zayif: "Yanında durdukça yaşlanır: yavaşlar, seyrek avlanır.",
      ozellikler: [
        "3 m yakınında oyuncu varken 60–120 sn'de bir yaşlanır (en fazla 10 kez).",
        "Her yaşta av eşiği %6 düşer, hızı 0,175 m/s azalır. Görünce hızlanmaz.",
        "Ouija'ya söylediği yaş, yaşlandıkça artar.",
      ],
      testler: [
        "İlk av çok hızlı, sonrakiler giderek yavaşsa Thaye.",
        "Ouija'ya yaşını iki kez sor: arada artmışsa Thaye.",
      ],
      video: "wndazFO_zV0", renk: "#e8d9a8",
    },
    {
      id: "gallu", ad: "Gallu", koken: "Sümer iblisi", kanit: ["emf", "uv", "sb"],
      av: [40, 50, 60], avNot: "Öfkeli %60, normal %50, yorgun %40", hiz: ["hizli", "normal", "yavas"], hizNot: "Öfkeli 1,955 · normal 1,7 · yorgun 1,36 m/s", gorus: true, tutsu: 90,
      ozet: "Koruyucu eşyalar onu sinirlendirir; öfke biter, yorulur.",
      guclu: "Tuz, tütsü ya da haç onu öfkelendirir: hızlanır, erken avlanır.",
      zayif: "Öfkeli av bitince yorulur: yavaş ve geç avlanır.",
      ozellikler: [
        "Üç hâli var: normal → (eşya kullanılınca) öfkeli → (av bitince) yorgun → (eşya kullanılınca) normal.",
        "Haç menzili öfkeliyken çok kısa: 1 / 2 / 3 m; yorgunken uzun: 4 / 5 / 6 m.",
        "Avda tütsü durdurma süresi 4 / 5 / 6 sn (öfkeli / normal / yorgun).",
        "Öfkeliyken tuza basıp bozmaz.",
      ],
      testler: [
        "Tuz döktükten sonra hayalet tuzdan geçip bozmadıysa Gallu (ya da Wraith).",
        "Haç çok yakında bile yanmadıysa Gallu.",
      ],
      video: "b6D6ZDEHIlQ", renk: "#ff5d5d",
    },
    {
      id: "dayan", ad: "Dayan", koken: "Cadı", kanit: ["emf", "orb", "sb"],
      av: [45, 50, 65], avNot: "10 m içindeki en yakın oyuncu hareket ediyorsa %65, duruyorsa %45", hiz: ["hizli", "yavas", "normal"], hizNot: "Hareket edersen 2,25, durursan 1,2 m/s", gorus: true, tutsu: 90,
      ozet: "Kıpırdarsan hızlanır, donup kalırsan yavaşlar.",
      guclu: "Yakınındaki oyuncu hareket ederse hızlı ve erken avlanır.",
      zayif: "Hiç kıpırdamazsan çok yavaşlar.",
      ozellikler: [
        "Sadece en yakın oyuncuya bakar (duvar/kat arkasından da).",
        "Hareket = yürüme tuşuna basmak; duvara yürümek bile sayılır.",
        "Her zaman kadındır.",
      ],
      testler: [
        "Avda dur ve kımıldama: hayalet belirgin şekilde yavaşlıyorsa Dayan.",
        "Hayalet erkekse kesinlikle Dayan DEĞİL.",
      ],
      video: "lo9QZfUVNk4", renk: "#ff9ad5",
    },
    {
      id: "obambo", ad: "Obambo", koken: "Orta Afrika ruhu", kanit: ["yazi", "uv", "dots"],
      av: [10, 65], avNot: "Sakin %10, saldırgan %65", hiz: ["yavas", "hizli"], hizNot: "Sakin 1,445 · saldırgan 1,955 m/s", gorus: true, tutsu: 90,
      ozet: "2 dakikada bir sakin ve saldırgan hâl arasında gidip gelir.",
      guclu: "Saldırgan hâlde çok erken ve hızlı avlanır.",
      zayif: "Sakin hâlde neredeyse hiç avlanmaz (%10).",
      ozellikler: [
        "Kapı açıldıktan sonra ilk 60 sn sakin, sonra 120 sn'de bir hâl değiştirir.",
        "Saldırgan avlar %20 daha kısa.",
        "Avın ortasında hâli değişirse hızı da değişir.",
      ],
      testler: [
        "Aktivite 2 dakikalık dalgalar hâlinde artıp azalıyorsa Obambo.",
        "Av ortasında hızı birden değişiyorsa Obambo.",
      ],
      video: "z_Re-5a6lsw", renk: "#7ae0b0",
    },
    {
      id: "aswang", ad: "Aswang", koken: "Filipin canavarı", kanit: ["buz", "yazi", "dots"],
      av: [50], avNot: "%50", hiz: ["yavas", "hizli"], hizNot: "1,53 m/s başlar, görünce en hızlı hızlanan", gorus: true, tutsu: 90,
      ozet: "Yavaş başlar ama seni görünce oyunun en hızlı hızlananıdır.",
      guclu: "Görüş hattında herkesten hızlı hızlanır (~8,7 sn'de tepe hız).",
      zayif: "Dolapta/kilerde saklanan oyuncuyu öldüremez: av biter.",
      ozellikler: [
        "Tepe hızı ~2,52 m/s. Gözden kaybedince çok yavaş yavaşlar (~65 sn).",
        "Dolapta bulduğu oyuncuyu hatırlar; sonraki avda doğrudan ona gider.",
      ],
      testler: [
        "Dolaba saklandın ve av birden bittiyse Aswang.",
        "Sonraki av doğrudan aynı oyuncuya yöneliyorsa Aswang.",
      ],
      video: "d6ASwOk-tIs", renk: "#d96b6b",
    },
    {
      id: "kormos", ad: "Kormos", koken: "Ses avcısı", kanit: ["orb", "sb", "uv"],
      av: [50, 70], avNot: "Odasında koşan varsa %70", hiz: ["normal", "hizli"], hizNot: "1,7 m/s; sesi takip ederken 2,2'den 3,65'e çıkar", gorus: true, tutsu: 90,
      ozet: "Avda ayak seslerini çok uzaktan duyar; koşan oyuncuyu seçer.",
      guclu: "Koşma 30 m, yürüme 15 m, çömelme 10 m'den duyulur (aynı kat).",
      zayif: "Görüş mesafesi sadece 5 m; sessiz durana zor ulaşır.",
      ozellikler: [
        "Önce koşanı, sonra yürüyeni, sonra çömeleni hedefler.",
        "Dokunarak öldürür: 0,5 m içinde kim olursa olsun.",
        "Sadece şarkı, ışık ve odada görünme olaylarını yapar.",
      ],
      testler: [
        "Avda yakındaki yürüyene değil uzaktaki koşana gidiyorsa Kormos.",
        "Odasında koşunca %70'te av geliyorsa Kormos.",
      ],
      video: "AVukP0nnyzo", renk: "#8fd3ff",
    },
    {
      id: "deildegast", ad: "Deildegast", koken: "Norveç sınır hayaleti", kanit: ["emf", "yazi", "dots"],
      av: [50], avNot: "%50", hiz: ["hizli", "normal", "yavas"], hizNot: "3 m/s başlar, kullanılan her eşyada 0,1 düşer (en az 0,4)", gorus: false, tutsu: 90,
      ozet: "Ev ne kadar dokunulmamışsa o kadar hızlı. Eşya kullandıkça yavaşlar.",
      guclu: "İlk avı çok hızlı (3 m/s).",
      zayif: "Takım eşya kullandıkça (anahtar, musluk, sigorta...) yavaşlar.",
      ozellikler: [
        "Her FARKLI eşya kullanımı hızı 0,1 düşürür (26 eşyada en düşük 0,4 m/s).",
        "Kapı, ekipman ve lanetli eşyalar sayılmaz. Av bitince ya da haç durdurunca hız 3'e döner.",
        "Kapı ve ışık anahtarıyla nadiren oynar (%10).",
      ],
      testler: [
        "İlk av çok hızlı; ışıkları, muslukları kullandıktan sonra yavaşlıyorsa Deildegast.",
      ],
      video: "", renk: "#b0c4ff",
    },
  ];

  /* Av hızı, sayıyla (m/s, oyunda "Hayalet hızı" %100 iken). Kaynak: Phasmophobia Fandom wiki (Hunt, hayalet sayfaları) + tybayn cheat-sheet.
     tur: sabit (tek hız) · aralik (iki değer arasında sürekli değişir) · kosullu (koşula göre birkaç ayrı hız)
     v: hızlar (m/s) · los: seni görmeye devam ederse çıkabildiği en yüksek hız (yoksa null: görünce hızlanmaz) · yazi: özel gösterim */
  const MS = {
    spirit: ["sabit", [1.7], 2.81], wraith: ["sabit", [1.7], 2.81], phantom: ["sabit", [1.7], 2.81], poltergeist: ["sabit", [1.7], 2.81],
    banshee: ["sabit", [1.7], 2.81], mare: ["sabit", [1.7], 2.81], shade: ["sabit", [1.7], 2.81], demon: ["sabit", [1.7], 2.81],
    yurei: ["sabit", [1.7], 2.81], oni: ["sabit", [1.7], 2.81], yokai: ["sabit", [1.7], 2.81], goryo: ["sabit", [1.7], 2.81],
    myling: ["sabit", [1.7], 2.81], onryo: ["sabit", [1.7], 2.81], obake: ["sabit", [1.7], 2.81],
    aswang: ["sabit", [1.53], 2.53],
    jinn: ["kosullu", [1.7, 2.5], 2.81], raiju: ["kosullu", [1.7, 2.5], 2.81], revenant: ["kosullu", [1, 3], null],
    twins: ["kosullu", [1.5, 1.9], 3.01], gallu: ["kosullu", [1.36, 1.7, 1.955], 3.23], dayan: ["kosullu", [1.2, 1.7, 2.25], 2.81],
    obambo: ["kosullu", [1.445, 1.955], 3.23], kormos: ["kosullu", [1.7, 2.21], 3.65],
    mimic: ["kosullu", [0.4, 3.71], 3.71, "0,4–3,71 m/s (taklide göre)"],
    hantu: ["aralik", [1.4, 2.7], null], moroi: ["aralik", [1.5, 2.25], 3.71], deogen: ["aralik", [0.4, 3], null],
    thaye: ["aralik", [1, 2.75], null], deildegast: ["aralik", [0.4, 3], null],
  };
  for (const h of PH.hayaletler) {
    const m = MS[h.id];
    if (!m) throw new Error("hız verisi yok: " + h.id);
    h.ms = { tur: m[0], v: m[1], los: m[2], yazi: m[3] || null };
  }
  const sayi = (x) => String(x).replace(".", ",");
  PH.msTur = { sabit: "Sabit", aralik: "Aralık", kosullu: "Koşullu" };
  // "1,7 m/s" · "1,4–2,7 m/s" · "1,2 / 1,7 / 2,25 m/s"
  PH.msYazi = (h) => h.ms.yazi || (h.ms.tur === "aralik" ? h.ms.v.map(sayi).join("–") : h.ms.v.map(sayi).join(" / ")) + " m/s";
  PH.msLos = (h) => (h.ms.los ? "görünce en fazla " + sayi(h.ms.los) + " m/s" : "görünce hızlanmaz");
})(typeof window !== "undefined" ? window : globalThis);

;(function(g){var PH=g.PH;var T={"kanitlar":[{"id":"emf","ad":"EMF-Stufe 5","kisa":"EMF 5","renk":"#ff5a4e","ekipman":"EMF-Messgerät"},{"id":"dots","ad":"D.O.T.S.-Projektor","kisa":"D.O.T.S","renk":"#7bf04a","ekipman":"D.O.T.S.-Projektor"},{"id":"uv","ad":"Ultraviolett (Fingerabdrücke)","kisa":"UV","renk":"#b98bff","ekipman":"UV-Lampe"},{"id":"orb","ad":"Geisterkugel","kisa":"Kugel","renk":"#ffd23f","ekipman":"Videokamera"},{"id":"yazi","ad":"Geisterschrift","kisa":"Schrift","renk":"#4fc3ff","ekipman":"Geisterschrift-Buch"},{"id":"sb","ad":"Geisterbox (Spirit Box)","kisa":"Spirit Box","renk":"#ff9f43","ekipman":"Spirit Box"},{"id":"buz","ad":"Gefriertemperaturen","kisa":"Kälte","renk":"#9ff3ff","ekipman":"Thermometer"}],"hayaletler":[{"id":"spirit","ad":"Spirit","koken":"Eine ruhelose Seele","kanit":["emf","sb","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":180,"ozet":"Der gewöhnlichste Geist. Einziger Unterschied: seine Schwäche gegen Räucherwerk.","guclu":"Keine besondere Fähigkeit.","zayif":"Kann nach dem Räuchern 180 Sekunden lang nicht jagen (sonst 90 s).","ozellikler":["Außerhalb einer Jagd schützt Räucherwerk 180 s; ein zweites Räuchern in dieser Zeit ändert nichts.","Während einer Jagd blendet Räucherwerk ihn 5 s lang und startet den 180-s-Schutz.","Eine von einem verfluchten Gegenstand ausgelöste Jagd ignoriert Räucherwerk."],"testler":["Räuchern und Stoppuhr starten: Jagt er zwischen 90 und 180 s, ist es KEIN Spirit.","Zwei Räucherungen im Abstand von 160–170 s sind ein sicheres Testfenster."],"video":"KHwq7imT6mM","renk":"#9fe8ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"wraith","ad":"Gespenst (Wraith)","koken":"Ein rachsüchtiger Geist","kanit":["emf","sb","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Teleportiert sich neben einen Spieler und tritt nie in Salz.","guclu":"Kann sich bis auf 3 m an einen zufälligen lebenden Spieler teleportieren.","zayif":"Hinterlässt EMF am Teleportziel und ist daher leicht zu erwischen.","ozellikler":["Teleportiert sich nicht während einer Jagd und nicht, wenn das Ziel tot oder draußen ist (auch im Truck).","Tritt nie in Salz und hinterlässt keine Fußspuren.","Salz der Stufe 3 verlangsamt ihn bei der Jagd nicht."],"testler":["EMF-Ausschlag neben einem Spieler weit weg vom Geisterraum → Verdacht auf Gespenst.","Salz in eine Tür streuen: Geht der Geist durch und das Salz bleibt unberührt, ist es ein Gespenst."],"video":"ID0DE-5txIQ","renk":"#c9d3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"phantom","ad":"Phantom","koken":"Eine Erscheinung","kanit":["sb","uv","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Bei Jagden kaum sichtbar; ihn anzusehen kostet Verstand.","guclu":"Ihn anzusehen senkt deinen Verstand schnell.","zayif":"Verschwindet beim Fotografieren; blinkt bei Jagden sehr selten.","ozellikler":["Bei Jagden etwa 12 % der Zeit sichtbar (31 % bei normalen Geistern). Blinkt im Abstand von 1,1–2,0 s.","Jeder Spieler, der seinen Herzschlag hört (10 m, freie Sicht), bringt dem Team 0,5 % zusätzlichen Verstandsverlust pro Sekunde.","Außerhalb von Jagden läuft er zu einem zufälligen Spieler, bleibt innerhalb von 5 m stehen und hinterlässt EMF."],"testler":["Pausen zwischen dem Blinken über 1 Sekunde bei einer Jagd → Phantom.","Fotografiere ihn, während er sichtbar ist: Verschwindet er sofort, ist es ein Phantom."],"video":"0-PzkYOusME","renk":"#e6e6ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"poltergeist","ad":"Poltergeist","koken":"Ein lärmender Geist","kanit":["sb","uv","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Wirft Gegenstände; kann mehrere Dinge gleichzeitig schleudern.","guclu":"Schleudert alle Gegenstände in der Nähe auf einmal und senkt den Verstand.","zayif":"Ohne Gegenstände in der Nähe ist seine Fähigkeit nutzlos.","ozellikler":["Explosionsfähigkeit: Jeder Gegenstand in Reichweite kostet alle im Raum 2 % Verstand.","Wirft bei Jagden jede halbe Sekunde einen Gegenstand (~2 pro Sekunde, sonst ~1).","Seine geworfenen Gegenstände fliegen viel härter als normal.","Seit Resonance (November 2026) kann er Gegenstände auch berühren, statt sie nur zu werfen."],"testler":["Viele Gegenstände auf einen Haufen legen: Fliegen mehrere gleichzeitig und sinkt dein Verstand um je 2 %, ist es ein Poltergeist.","Ständig fliegende Gegenstände während einer Jagd sind ein starkes Zeichen."],"video":"HQqfvBgYdL4","renk":"#ffcf8a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"banshee","ad":"Banshee","koken":"Eine klagende Frau","kanit":["uv","orb","dots"],"av":[50],"avNot":"Verstand des Ziels 50 %","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Wählt einen einzelnen Spieler als Ziel; der Teamdurchschnitt ist egal.","guclu":"Achtet nur auf den Verstand ihres Ziels; läuft an anderen Spielern vorbei.","zayif":"Gibt einzigartige Schreie im Parabolmikrofon von sich.","ozellikler":["Immer weiblich.","Wählt ein neues Ziel, wenn das Ziel stirbt, das Haus verlässt oder eine Jagd ohne Ziel beginnt.","1/3 ihrer Ereignisse sind Gesang; den Gesang zu berühren kostet 15 % Verstand (sonst 10 %).","Etwa 1/3 ihrer paranormalen Geräusche ist ihr eigener Schrei."],"testler":["Hörst du einen Schrei im Parabolmikrofon, ist es eine Banshee.","Läuft sie bei einer Jagd am Spieler neben ihr vorbei, um jemand anderen zu jagen, ist es eine Banshee.","Ist der Geist männlich, ist es sicher KEINE Banshee."],"video":"EPfT1v5pdGs","renk":"#ffb3d9","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"jinn","ad":"Dschinn (Jinn)","koken":"Ein Flaschengeist","kanit":["emf","uv","buz"],"av":[50],"avNot":"50 %","hiz":["hizli","normal"],"hizNot":"Konstant 2,5 m/s bei eingeschaltetem Strom und mehr als 3 m Abstand","gorus":true,"tutsu":90,"ozet":"Bei eingeschaltetem Strom kommt er aus der Ferne sehr schnell.","guclu":"Bei eingeschaltetem Strom stürmt er mit 2,5 m/s auf ein fernes Ziel zu.","zayif":"Schaltest du den Sicherungskasten aus, verliert er Tempo und Fähigkeit.","ozellikler":["Fähigkeit (bei Strom): Nimmt einem Spieler in seinem Raum oder innerhalb von 3 m 25 % Verstand und hinterlässt EMF am Sicherungskasten.","Schaltet den Sicherungskasten nie aus (kann ihn aber einschalten).","Innerhalb von 3 m fällt er auf normales Tempo zurück, dann greift die Beschleunigung bei Sicht."],"testler":["Kommt er bei Strom während einer Jagd aus der Ferne sehr schnell und wird in der Nähe langsamer, ist es ein Dschinn.","Verstand plötzlich um genau 25 % gesunken → Verdacht auf Dschinn.","Geht der Sicherungskasten von selbst aus, ist es KEIN Dschinn."],"video":"fLkiIBm-2ao","renk":"#ff8f5e","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"mare","ad":"Mare","koken":"Albtraum","kanit":["sb","orb","yazi"],"av":[40,60],"avNot":"60 %, wenn sein Raum dunkel ist, 40 % bei eingeschaltetem Licht","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Liebt die Dunkelheit und schaltet eingeschaltete Lichter sofort aus.","guclu":"Jagt im Dunkeln früher (60 %).","zayif":"Jagt in einem beleuchteten Raum später (40 %).","ozellikler":["Schaltet nie Licht ein.","Kann ein von dir eingeschaltetes Licht sofort ausschalten, wenn er in der Nähe ist (innerhalb von 4 m, Chance 1/7).","Lässt bei Lichtereignissen meist die Glühbirnen platzen (5/9).","Lampen und Wandschalter zählen als Licht; Fernseher, Computer und Lagerfeuer nicht."],"testler":["Schalte ein Licht ein: Geht es sofort aus, während der Geist in der Nähe ist, ist es ein Mare.","Jagt er bei 60 % mit eingeschaltetem Licht, ist es KEIN Mare."],"video":"oAefsnKCr_k","renk":"#8f7bff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"revenant","ad":"Revenant","koken":"Ein Wiedergänger","kanit":["orb","yazi","buz"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"1 m/s ohne Ziel, 3 m/s sobald er dich sieht","gorus":false,"tutsu":90,"ozet":"Wird bei einer Jagd zum schnellsten Geist im Spiel, sobald er dich sieht.","guclu":"Rennt mit 3 m/s los, sobald er sein Ziel sieht.","zayif":"Ohne Ziel sehr langsam (1 m/s); Verstecken ist die beste Verteidigung.","ozellikler":["Die Beschleunigung erfolgt sofort, nicht allmählich.","Wird schnell langsamer, wenn er dich aus den Augen verliert (1 m/s in ~2,7 s).","Sucht im Umkreis von 4 m um die Stelle, an der er dich zuletzt sah.","Salz der Stufe 3 bremst ihn 2 s lang auf halbes Tempo."],"testler":["Geht er bei einer Jagd sehr langsam und schießt plötzlich los, wenn er dich sieht, ist es ein Revenant."],"video":"IqK-2cISDOs","renk":"#9bd17b","ms":{"tur":"kosullu","v":[1,3],"los":null,"yazi":null}},{"id":"shade","ad":"Shade","koken":"Ein Schatten","kanit":["emf","yazi","buz"],"av":[35],"avNot":"35 % (jagt nicht, solange ein Spieler in seinem Raum ist)","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Ein schüchterner Geist. Tut fast nichts, wenn du in der Nähe bist.","guclu":"Versteckt sich, wenn ein Spieler in seinem Raum ist, und erschwert so die Beweissuche.","zayif":"Jagt spät (35 %); startet keine Jagd, solange jemand in seinem Raum ist.","ozellikler":["Mit einem Spieler im Raum gibt es keine Türen, Lichter, Gegenstände, Ereignisse, Sicherungskasten oder Schrift.","Bei den meisten Ereignissen unsichtbar; zeigt er sich, dann meist als Schatten.","Macht nie das Gesangsereignis. Schreibt nur, wenn der Raum leer ist."],"testler":["Hört die Aktivität komplett auf, wenn du den Raum betrittst, ist es ein Shade.","Jagt er über 35 %, ist es KEIN Shade."],"video":"CMOvdznzsG0","renk":"#7d8597","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"demon","ad":"Dämon (Demon)","koken":"Ein Teufel","kanit":["uv","yazi","buz"],"av":[70],"avNot":"70 % (mit seiner Fähigkeit bei jedem Verstand)","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":60,"ozet":"Der aggressivste Geist: jagt früh und oft.","guclu":"Kann mit seiner Fähigkeit unabhängig vom Verstand eine Jagd starten.","zayif":"Räucherwerk schützt nur 60 s, dafür ist die Kruzifix-Reichweite größer.","ozellikler":["Wartezeit zwischen Jagden 20 s (sonst 25).","Kruzifix-Reichweite ×1,5: 4,5 / 6 / 7,5 m.","Außerhalb einer Jagd schützt Räucherwerk 60 s."],"testler":["Jagt er 60–90 s nach dem Räuchern, ist es höchstwahrscheinlich ein Dämon.","Neue Jagd 20–25 s nach dem Ende der vorigen → Dämon.","Brennt ein Kruzifix auf größere Entfernung als normal, ist es ein Dämon."],"video":"nuVUR0CL1HI","renk":"#ff4a4a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yurei","ad":"Yurei","koken":"Ein japanischer Geist","kanit":["orb","buz","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Knallt Türen zu und senkt den Verstand aller in der Nähe.","guclu":"Fähigkeit: knallt die Tür seines Raums zu, alle innerhalb von 7,5 m verlieren 15 % Verstand.","zayif":"Verlässt nach dem Räuchern 90 s lang seinen Raum nicht.","ozellikler":["Seine Fähigkeit wirkt nur bei offener Tür; ist sie zu, passiert nichts.","Nach dem Räuchern wandert er nicht, kehrt in seinen Raum zurück und zeigt keinen D.O.T.S.","Seit Resonance (November 2026) kann er bei Jagden Türen öffnen und schließen und bewegt sie schneller."],"testler":["Knallt eine Tür zu und dein Verstand sinkt um 15 %, ist es ein Yurei.","Räuchere in seinem Raum: Kommt er 90 s nicht heraus, ist es ein Yurei."],"video":"ZnDfXsr-oEg","renk":"#d0f0ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"oni","ad":"Oni","koken":"Ein japanischer Dämon","kanit":["emf","buz","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Sehr aktiv und bei Jagden gut sichtbar.","guclu":"Wird mit Spielern in der Nähe viel aktiver.","zayif":"Leicht zu erkennen, da er bei Jagden gut sichtbar ist.","ozellikler":["Berührt er dich bei einem Ereignis, kostet das 20 % Verstand (sonst 10 %).","Macht nie das Nebelereignis und nie das „Airball“-Ereignis.","Bei Jagden etwa 64 % der Zeit sichtbar (sonst 31 %)."],"testler":["20 % Verlust nach einer Berührung bei einem Ereignis → Oni.","Ist er bei einer Jagd fast ständig sichtbar, ist es ein Oni.","Hast du ein Nebel-/Rauchereignis gesehen, ist es KEIN Oni."],"video":"B70sTBvtxNM","renk":"#ff6b3d","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yokai","ad":"Yokai","koken":"Ein japanischer Spukgeist","kanit":["sb","orb","dots"],"av":[50,80],"avNot":"80 %, wenn in seinem Raum gesprochen wird, 50 % bei Stille","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Reden macht ihn wütend, aber bei Jagden hört er schlecht.","guclu":"Kann sehr früh (80 %) jagen, wenn in seinem Raum gesprochen wird.","zayif":"Hört bei Jagden Stimmen und Elektronik nur innerhalb von 2,5 m.","ozellikler":["Seine Aktivität steigt, wenn jemand in seinem Raum spricht.","Reagiert auf die Spieluhr bei 2,5 m und zerbricht sie bei 0,5 m."],"testler":["Jagt er über 75 %, nachdem in seinem Raum gesprochen wurde, ist es ein Yokai.","Findet er dich bei einer Jagd nicht, obwohl du direkt neben ihm sprichst, ist es ein Yokai."],"video":"VV_WLBGfAPA","renk":"#c5ff7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"hantu","ad":"Hantu","koken":"Ein malaiischer Geist","kanit":["uv","orb","buz"],"zorunlu":"buz","av":[50],"avNot":"50 %","hiz":["yavas","normal","hizli"],"hizNot":"Schnell bei Kälte (2,7), langsam bei Wärme (1,4)","gorus":false,"tutsu":90,"ozet":"In kalten Räumen schneller, in warmen langsamer.","guclu":"Bewegt sich in kalten Räumen sehr schnell.","zayif":"In warmen Räumen langsam; lass den Strom an.","ozellikler":["Tempo je nach Raumtemperatur: ≥15 °C 1,4 · 12–15 1,75 · 9–12 2,1 · 6–9 2,3 · 3–6 2,4 · 0–3 2,5 · ≤0 2,7 m/s.","Keine Beschleunigung bei Sicht.","Nutzt den Sicherungskasten öfter und schaltet ihn nur AUS.","Atmet bei ausgeschaltetem Strom während Jagden eisigen Atem aus.","Behält auf Albtraum/Wahnsinn immer den Beweis Gefriertemperaturen."],"testler":["Siehst du bei ausgeschaltetem Strom während einer Jagd eisigen Atem, ist es ein Hantu.","Ändert sich sein Tempo von Raum zu Raum, ist es ein Hantu."],"video":"_0N5fE0mKgw","renk":"#a6f0ff","ms":{"tur":"aralik","v":[1.4,2.7],"los":null,"yazi":null}},{"id":"goryo","ad":"Goryo","koken":"Ein rachsüchtiger Geist","kanit":["emf","uv","dots"],"zorunlu":"dots","av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Verlässt seinen Raum kaum; zeigt sich im D.O.T.S. nur bei leerem Raum.","guclu":"Entfernt sich nicht von seinem Raum, daher ist D.O.T.S. schwer zu erwischen.","zayif":"Leicht zu finden, weil er immer im selben Raum bleibt.","ozellikler":["Sein Lieblingsraum ändert sich nie. Seit Resonance ändert ihn nicht einmal der Verstandswunsch der Affenpfote.","D.O.T.S. erscheint nur in seinem Lieblingsraum und nur, wenn niemand drin ist.","Behält auf Albtraum/Wahnsinn immer den Beweis D.O.T.S."],"testler":["Siehst du D.O.T.S. nur über die Kamera und bei leerem Raum, ist es ein Goryo.","Wurde D.O.T.S. mit jemandem im Raum gesehen, ist es KEIN Goryo."],"video":"GJX20slxcJI","renk":"#ffd6a5","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"myling","ad":"Myling","koken":"Ein skandinavischer Kindergeist","kanit":["emf","uv","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Bei Jagden sehr leise, außerhalb sehr laut.","guclu":"Seine Schritte bei Jagden sind nur innerhalb von 12 m hörbar (sonst 20 m).","zayif":"Gibt im Parabolmikrofon oft paranormale Geräusche von sich.","ozellikler":["Paranormale Geräusche alle 64–127 s (sonst 80–127)."],"testler":["Knistert Elektronik bei einer Jagd, aber du hörst keine Schritte, ist es ein Myling.","Kommen zwei paranormale Geräusche weniger als 80 s auseinander, ist es ein Myling."],"video":"5ljMOWvl2GM","renk":"#b5e3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"onryo","ad":"Onryo","koken":"Ein grollender Geist","kanit":["sb","orb","buz"],"av":[40,60],"avNot":"60 % (40 %, wenn in der Nähe eine Flamme brennt); bei der 3. Flamme bei jedem Verstand","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Fürchtet Feuer; startet nach jeder 3. gelöschten Flamme eine Jagd.","guclu":"Jagt bei jeder dritten gelöschten Flamme unabhängig vom Verstand.","zayif":"Eine von ihm gestartete Jagd wird abgebrochen, solange innerhalb von 4 m eine Flamme brennt.","ozellikler":["Löscht Flammen innerhalb von 5 m; je mehr Spieler sterben, desto öfter.","Die Flammenprüfung kommt vor dem Kruzifix.","Zündet nie Feuer an."],"testler":["Gehen bei niedrigem Verstand Kerzen/Feuer aus statt einer Jagd, ist es ein Onryo.","Jagd direkt nach dem Löschen der dritten Flamme → Onryo."],"video":"NGttbfSnfnc","renk":"#ff9a7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"twins","ad":"Die Zwillinge (The Twins)","koken":"Die Zwillinge","kanit":["emf","sb","buz"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"1,5 oder 1,9 m/s pro Jagd","gorus":true,"tutsu":90,"ozet":"Wie zwei Geister: interagiert an zwei Orten gleichzeitig.","guclu":"Kann aus der Ferne eine zweite Interaktion auslösen, um dich zu verwirren.","zayif":"Verrät sich, wenn zwei Interaktionen 1–2 s auseinander kommen.","ozellikler":["3/10 der Interaktionen kommen aus der Ferne mit 1–2 s Verzögerung.","Startet jede Jagd entweder langsam (1,5) oder schnell (1,9)."],"testler":["Tür-/Gegenstandsbewegung an zwei Orten im Abstand von 1–2 s → Zwillinge.","Ändert sich sein Tempo von Jagd zu Jagd, sind es die Zwillinge."],"video":"MwPeQBtExjw","renk":"#ffe08a","ms":{"tur":"kosullu","v":[1.5,1.9],"los":3.01,"yazi":null}},{"id":"raiju","ad":"Raiju","koken":"Ein Donnerbiest","kanit":["emf","orb","dots"],"av":[50,65],"avNot":"65 %, wenn aktive Elektronik in der Nähe ist","hiz":["hizli","normal"],"hizNot":"Konstant 2,5 m/s in der Nähe von Elektronik","gorus":true,"tutsu":90,"ozet":"Ernährt sich von Elektronik und wird in der Nähe aktiver Geräte schneller.","guclu":"Jagt in der Nähe aktiver Elektronik schnell und früh.","zayif":"Verhält sich wie ein normaler Geist, wenn Elektronik weit weg ist.","ozellikler":["Elektronik-Reichweite: kleine Karte 6 m, mittlere 8 m, große 10 m.","Stört Elektronik aus 15 m (sonst 10 m). Sein Herzschlag ist aus 15 m hörbar.","Zählt nicht als Elektronik: Thermometer 1, UV 2, Fotokamera 1, Lagerfeuer, Feuerzeug, Kruzifix, Salz, Räucherwerk, Medikamente, Stativ."],"testler":["Geräte beginnen bei einer Jagd schon in 15 m Entfernung zu flackern → Raiju.","Läuft er neben Elektronik konstant schnell, ist es ein Raiju."],"video":"_NkNUq54k5g","renk":"#ffe94a","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"obake","ad":"Obake","koken":"Ein Gestaltwandler","kanit":["emf","orb","uv"],"zorunlu":"uv","av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, beschleunigt bei Sicht","gorus":true,"tutsu":90,"ozet":"Hinterlässt sechsfingrige Handabdrücke und wechselt bei Jagden die Gestalt.","guclu":"Hinterlässt weniger Fingerabdrücke und sie verblassen schnell.","zayif":"Hinterlässt manchmal seltsame Abdrücke mit sechs Fingern.","ozellikler":["Etwa 1/6 seiner Abdrücke sind seltsam: Hand mit sechs Fingern oder 2 bzw. 5 Fingerkuppen.","Verwandelt sich bei bestimmten Blinkphasen einer Jagd in ein anderes Geistermodell.","Außerhalb von Jagden sind ~1/4 seiner Schritte lautlos und hinterlassen keine Spuren im Salz.","Behält auf Albtraum/Wahnsinn immer den Beweis UV."],"testler":["Hast du einen sechsfingrigen Handabdruck gesehen, ist es sicher ein Obake.","Hat sich das Aussehen des Geistes bei einer Jagd kurz verändert, ist es ein Obake."],"video":"AzMpyyuoQK0","renk":"#ffc2e0","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"mimic","ad":"Mimik (The Mimic)","koken":"Ein Nachahmer","kanit":["sb","uv","buz"],"ekstra":"orb","av":[10,35,40,50,60,65,70,74,80],"avNot":"Je nach nachgeahmtem Geist","hiz":["yavas","normal","hizli"],"hizNot":"Je nach nachgeahmtem Geist","gorus":true,"tutsu":90,"ozet":"Ahmt andere Geister nach; hinterlässt immer Geisterkugeln.","guclu":"Kopiert alle 30–120 s das Verhalten eines anderen Geistes.","zayif":"Geisterkugeln sind nicht sein echter Beweis, erscheinen aber immer: ein Verräter.","ozellikler":["Geisterkugeln erscheinen immer (wie ein 4. Beweis). Die Kugel bleibt auch bei weniger Beweisen.","Nutzt Räucherzeit, Kruzifix-Reichweite und Jagdschwelle des kopierten Geistes.","Ist er männlich, ahmt er weder Banshee noch Dayan nach."],"testler":["Spirit Box + UV + Gefriertemperaturen + KUGEL → sicher die Mimik.","Siehst du auf Albtraum 1 Beweis + Kugeln, denk an die Mimik."],"video":"KHVUP_HrPBM","renk":"#c0a0ff","ms":{"tur":"kosullu","v":[0.4,3.71],"los":3.71,"yazi":"0,4–3,71 m/s (je nach Nachahmung)"}},{"id":"moroi","ad":"Moroi","koken":"Ein rumänischer Vampirgeist","kanit":["sb","yazi","buz"],"zorunlu":"sb","av":[50],"avNot":"50 %","hiz":["yavas","normal","hizli"],"hizNot":"Wird schneller, je tiefer der Verstand des Teams sinkt (1,5 → 2,25 m/s)","gorus":true,"tutsu":90,"ozet":"Verflucht, wird schneller, je tiefer der Verstand sinkt; schwach gegen Räucherwerk.","guclu":"Verflucht, wer eine Spirit-Box-Antwort bekommt: Dessen Verstand sinkt doppelt so schnell.","zayif":"Räucherwerk stoppt ihn bei einer Jagd 7 s lang (sonst 5).","ozellikler":["Ein verfluchter Spieler verliert auch in beleuchteten Räumen Verstand. Medikamente heben den Fluch auf.","Tempo: 1,5 ab 45 % Verstand; mit jedem 5-%-Verlust etwas schneller, unter 5 % 2,25 m/s (~3,7 bei Sicht).","Behält auf Albtraum/Wahnsinn immer den Beweis Spirit Box."],"testler":["Hat Räucherwerk ihn bei einer Jagd länger als 7 s gestoppt, ist es ein Moroi.","Werden die Jagden schneller, je tiefer der Verstand sinkt, ist es ein Moroi."],"video":"x-Ot77XIuAg","renk":"#c45cff","ms":{"tur":"aralik","v":[1.5,2.25],"los":3.71,"yazi":null}},{"id":"deogen","ad":"Deogen","koken":"Der Allsehende","kanit":["sb","yazi","dots"],"zorunlu":"sb","av":[40],"avNot":"40 %","hiz":["hizli","yavas"],"hizNot":"3 m/s aus der Ferne, 0,4 m/s aus der Nähe","gorus":false,"tutsu":90,"ozet":"Weiß immer, wo du bist, wird aber in deiner Nähe sehr langsam.","guclu":"Kennt bei Jagden immer den Standort des nächsten Spielers; Verstecken bringt nichts.","zayif":"Wird beim Näherkommen sehr langsam; du kannst ihn umkreisen und entkommen.","ozellikler":["Tempo nach Entfernung: >5,3 m 3,0 · ~5 m 2,4 · ~4 m 1,2 · ~3 m 0,6 · \u003c2,4 m 0,4 m/s.","Kann innerhalb von 1 m mit schwerem Atmen auf die Spirit Box antworten (1/3).","Behält auf Albtraum/Wahnsinn immer den Beweis Spirit Box."],"testler":["Kommt schweres, röchelndes Atmen aus der Spirit Box, ist es ein Deogen.","Steuert er bei einer Jagd direkt dein Versteck an und wird neben dir langsam, ist es ein Deogen."],"video":"zCpJdmUJeOw","renk":"#ff7070","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}},{"id":"thaye","ad":"Thaye","koken":"Ein alternder Geist","kanit":["orb","yazi","dots"],"av":[14,74],"avNot":"Jung 74 %, mit dem Alter bis 14 %","hiz":["hizli","normal","yavas"],"hizNot":"Jung 2,75 m/s, mit dem Alter 1 m/s","gorus":false,"tutsu":90,"ozet":"Anfangs sehr aktiv und schnell, altert und wird langsamer, je länger du bei ihm bleibst.","guclu":"Anfangs sehr schnell und jagt sehr früh.","zayif":"Altert, solange du in seiner Nähe bist: wird langsamer und jagt selten.","ozellikler":["Altert alle 60–120 s, solange ein Spieler innerhalb von 3 m ist (bis zu 10-mal).","Jedes Alter senkt die Jagdschwelle um 6 % und das Tempo um 0,175 m/s. Keine Beschleunigung bei Sicht.","Das Alter, das er dem Ouija-Brett nennt, steigt mit dem Altern."],"testler":["Ist die erste Jagd sehr schnell und die späteren immer langsamer, ist es ein Thaye.","Frag das Ouija-Brett zweimal nach seinem Alter: Ist es gestiegen, ist es ein Thaye."],"video":"wndazFO_zV0","renk":"#e8d9a8","ms":{"tur":"aralik","v":[1,2.75],"los":null,"yazi":null}},{"id":"gallu","ad":"Gallu","koken":"Ein sumerischer Dämon","kanit":["emf","uv","sb"],"av":[40,50,60],"avNot":"Wütend 60 %, normal 50 %, müde 40 %","hiz":["hizli","normal","yavas"],"hizNot":"Wütend 1,955 · normal 1,7 · müde 1,36 m/s","gorus":true,"tutsu":90,"ozet":"Schutzgegenstände machen ihn wütend; endet die Wut, wird er müde.","guclu":"Salz, Räucherwerk oder Kruzifix machen ihn wütend: Er wird schneller und jagt früh.","zayif":"Nach einer wütenden Jagd wird er müde: langsam und jagt spät.","ozellikler":["Er hat drei Zustände: normal → (Gegenstand benutzt) wütend → (Jagd endet) müde → (Gegenstand benutzt) normal.","Kruzifix-Reichweite wütend sehr kurz: 1 / 2 / 3 m; müde lang: 4 / 5 / 6 m.","Räucherwerk stoppt ihn bei Jagden 4 / 5 / 6 s (wütend / normal / müde).","Wütend tritt er ins Salz, ohne es zu verwischen."],"testler":["Ist der Geist nach dem Salzstreuen hindurchgegangen, ohne es zu verwischen, ist es ein Gallu (oder ein Gespenst).","Brennt ein Kruzifix selbst aus nächster Nähe nicht, ist es ein Gallu."],"video":"b6D6ZDEHIlQ","renk":"#ff5d5d","ms":{"tur":"kosullu","v":[1.36,1.7,1.955],"los":3.23,"yazi":null}},{"id":"dayan","ad":"Dayan","koken":"Eine Hexe","kanit":["emf","orb","sb"],"av":[45,50,65],"avNot":"65 %, wenn sich der nächste Spieler innerhalb von 10 m bewegt, 45 %, wenn er stillsteht","hiz":["hizli","yavas","normal"],"hizNot":"2,25 wenn du dich bewegst, 1,2 m/s wenn du stillstehst","gorus":true,"tutsu":90,"ozet":"Wird schneller, wenn du dich bewegst, und langsamer, wenn du stillstehst.","guclu":"Jagt schnell und früh, wenn sich ein Spieler in der Nähe bewegt.","zayif":"Wird sehr langsam, wenn du dich gar nicht bewegst.","ozellikler":["Achtet nur auf den nächsten Spieler (auch durch Wände oder Stockwerke).","Bewegung = eine Lauftaste drücken; sogar gegen eine Wand laufen zählt.","Immer weiblich."],"testler":["Bleib bei einer Jagd stehen und rühr dich nicht: Wird der Geist deutlich langsamer, ist es eine Dayan.","Ist der Geist männlich, ist es sicher KEINE Dayan."],"video":"lo9QZfUVNk4","renk":"#ff9ad5","ms":{"tur":"kosullu","v":[1.2,1.7,2.25],"los":2.81,"yazi":null}},{"id":"obambo","ad":"Obambo","koken":"Ein zentralafrikanischer Geist","kanit":["yazi","uv","dots"],"av":[10,65],"avNot":"Ruhig 10 %, aggressiv 65 %","hiz":["yavas","hizli"],"hizNot":"Ruhig 1,445 · aggressiv 1,955 m/s","gorus":true,"tutsu":90,"ozet":"Wechselt alle 2 Minuten zwischen ruhigem und aggressivem Zustand.","guclu":"Jagt im aggressiven Zustand sehr früh und schnell.","zayif":"Im ruhigen Zustand jagt er fast nie (10 %).","ozellikler":["In den ersten 60 s nach dem Öffnen der Tür ruhig, danach wechselt er alle 120 s den Zustand.","Aggressive Jagden sind 20 % kürzer.","Wechselt er mitten in der Jagd den Zustand, ändert sich auch sein Tempo."],"testler":["Steigt und fällt die Aktivität in 2-Minuten-Wellen, ist es ein Obambo.","Ändert sich sein Tempo mitten in der Jagd plötzlich, ist es ein Obambo."],"video":"z_Re-5a6lsw","renk":"#7ae0b0","ms":{"tur":"kosullu","v":[1.445,1.955],"los":3.23,"yazi":null}},{"id":"aswang","ad":"Aswang","koken":"Ein philippinisches Monster","kanit":["buz","yazi","dots"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"Startet mit 1,53 m/s, schnellste Beschleunigung bei Sicht","gorus":true,"tutsu":90,"ozet":"Startet langsam, hat aber bei Sicht die schnellste Beschleunigung im Spiel.","guclu":"Beschleunigt bei Sicht schneller als jeder andere Geist (Höchsttempo in ~8,7 s).","zayif":"Kann keinen Spieler töten, der sich in einem Spind/Schrank versteckt: Die Jagd endet.","ozellikler":["Höchsttempo ~2,52 m/s. Wird nach Sichtverlust nur sehr langsam langsamer (~65 s).","Merkt sich den Spieler, den er im Spind gefunden hat; geht bei der nächsten Jagd direkt auf ihn los."],"testler":["Hast du dich im Spind versteckt und die Jagd endete plötzlich, ist es ein Aswang.","Steuert die nächste Jagd direkt auf denselben Spieler zu, ist es ein Aswang."],"video":"d6ASwOk-tIs","renk":"#d96b6b","ms":{"tur":"sabit","v":[1.53],"los":2.53,"yazi":null}},{"id":"kormos","ad":"Kormos","koken":"Ein Geräuschjäger","kanit":["orb","sb","uv"],"av":[50,70],"avNot":"70 %, wenn jemand in seinem Raum rennt","hiz":["normal","hizli"],"hizNot":"1,7 m/s; steigt beim Verfolgen von Geräuschen von 2,2 auf 3,65","gorus":true,"tutsu":90,"ozet":"Hört bei Jagden Schritte aus großer Entfernung; nimmt den rennenden Spieler ins Visier.","guclu":"Rennen hört er aus 30 m, Gehen aus 15 m, Schleichen aus 10 m (gleiches Stockwerk).","zayif":"Sichtweite nur 5 m; erreicht Spieler schwer, die leise bleiben.","ozellikler":["Zielt zuerst auf Rennende, dann auf Gehende, dann auf Schleichende.","Tötet durch Berührung: wer auch immer innerhalb von 0,5 m ist.","Macht nur Gesangs-, Licht- und Erscheinungsereignisse im Raum."],"testler":["Geht er bei einer Jagd auf einen fernen Rennenden statt auf einen nahen Gehenden los, ist es ein Kormos.","Jagt er bei 70 %, wenn du in seinem Raum rennst, ist es ein Kormos."],"video":"AVukP0nnyzo","renk":"#8fd3ff","ms":{"tur":"kosullu","v":[1.7,2.21],"los":3.65,"yazi":null}},{"id":"deildegast","ad":"Deildegast","koken":"Ein norwegischer Grenzgeist","kanit":["emf","yazi","dots"],"av":[50],"avNot":"50 %","hiz":["hizli","normal","yavas"],"hizNot":"Startet mit 3 m/s, sinkt pro benutztem Gegenstand um 0,1 (mindestens 0,4)","gorus":false,"tutsu":90,"ozet":"Je weniger im Haus angefasst wurde, desto schneller ist er. Wird langsamer, je mehr ihr benutzt.","guclu":"Seine erste Jagd ist sehr schnell (3 m/s).","zayif":"Wird langsamer, je mehr Gegenstände das Team benutzt (Schalter, Wasserhähne, Sicherungskasten...).","ozellikler":["Jeder ANDERE benutzte Gegenstand senkt das Tempo um 0,1 (Minimum 0,4 m/s bei 26 Gegenständen).","Türen, Ausrüstung und verfluchte Gegenstände zählen nicht. Das Tempo springt auf 3 zurück, wenn eine Jagd endet oder ein Kruzifix ihn stoppt.","Spielt selten mit Türen und Lichtschaltern (10 %)."],"testler":["Ist die erste Jagd sehr schnell und er wird nach Benutzung von Lichtern und Wasserhähnen langsamer, ist es ein Deildegast."],"video":"","renk":"#b0c4ff","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}}],"msTur":{"sabit":"Konstant","aralik":"Spanne","kosullu":"Bedingt"}};for(var k in T)PH[k]=T[k];var sayi=function(x){return String(x).replace(".",",")};PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};PH.msLos=function(h){return h.ms.los?"bis § m/s bei Sichtkontakt".replace("§",sayi(h.ms.los)):"keine Beschleunigung bei Sicht"};})(typeof window!=="undefined"?window:globalThis);

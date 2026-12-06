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

;(function(g){var PH=g.PH;var T={"kanitlar":[{"id":"emf","ad":"EMF Level 5","kisa":"EMF 5","renk":"#ff5a4e","ekipman":"EMF Reader"},{"id":"dots","ad":"D.O.T.S. Projector","kisa":"D.O.T.S","renk":"#7bf04a","ekipman":"D.O.T.S. Projector"},{"id":"uv","ad":"Ultraviolet (Fingerprints)","kisa":"UV","renk":"#b98bff","ekipman":"UV Light"},{"id":"orb","ad":"Ghost Orb","kisa":"Orb","renk":"#ffd23f","ekipman":"Video Camera"},{"id":"yazi","ad":"Ghost Writing","kisa":"Writing","renk":"#4fc3ff","ekipman":"Ghost Writing Book"},{"id":"sb","ad":"Spirit Box","kisa":"Spirit Box","renk":"#ff9f43","ekipman":"Spirit Box"},{"id":"buz","ad":"Freezing Temperatures","kisa":"Freezing","renk":"#9ff3ff","ekipman":"Thermometer"}],"hayaletler":[{"id":"spirit","ad":"Spirit","koken":"A restless soul","kanit":["emf","sb","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":180,"ozet":"The most ordinary ghost. Its only difference is a weakness to incense.","guclu":"No special power.","zayif":"Cannot hunt for 180 seconds after being smudged (normally 90 s).","ozellikler":["Outside a hunt, incense protects for 180 s; a second incense in that time changes nothing.","During a hunt, incense blinds it for 5 s and starts the 180 s protection.","A hunt started by a cursed possession ignores incense."],"testler":["Smudge it and start a stopwatch: if it hunts between 90 and 180 s, it is NOT a Spirit.","Lighting two incenses 160–170 s apart is a safe test window."],"video":"KHwq7imT6mM","renk":"#9fe8ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"wraith","ad":"Wraith","koken":"A vengeful specter","kanit":["emf","sb","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Teleports next to a player and never steps in salt.","guclu":"Can teleport within 3 m of a random living player.","zayif":"Leaves EMF where it teleports, so it is easy to catch.","ozellikler":["It does not teleport during a hunt, or if the target is dead or outside (including the truck).","Never steps in salt piles and leaves no footprints.","Tier 3 salt does not slow it down during a hunt."],"testler":["An EMF reading next to a player far from the ghost room → suspect a Wraith.","Pour salt in a doorway: if the ghost passes and the salt stays untouched, it is a Wraith."],"video":"ID0DE-5txIQ","renk":"#c9d3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"phantom","ad":"Phantom","koken":"An apparition","kanit":["sb","uv","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Barely visible during hunts; looking at it drains sanity.","guclu":"Looking at it drains your sanity quickly.","zayif":"Disappears when photographed; blinks very rarely during hunts.","ozellikler":["Visible about 12% of the time during hunts (31% for a normal ghost). Blinks are 1.1–2.0 s apart.","Each player who hears its heartbeat (10 m, clear line of sight) adds 0.5% extra sanity drain per second to the team.","Outside hunts it walks to a random player, stops within 5 m and leaves EMF."],"testler":["Gaps between blinks longer than 1 second during a hunt → Phantom.","Take a photo while it is visible: if it vanishes instantly, it is a Phantom."],"video":"0-PzkYOusME","renk":"#e6e6ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"poltergeist","ad":"Poltergeist","koken":"A noisy ghost","kanit":["sb","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Throws objects; can launch several things at once.","guclu":"Throws every nearby object at once and drains sanity.","zayif":"Its power is useless with no objects around.","ozellikler":["Explosion power: each object in range costs everyone in the room 2% sanity.","Throws an object every half second during hunts (~2 per second, normally ~1).","Objects it throws fly much harder than normal.","Since Resonance (November 2026) it can also touch objects instead of only throwing them."],"testler":["Pile up lots of objects: if several fly at once and your sanity drops 2% each, it is a Poltergeist.","Objects constantly flying around during a hunt is a strong sign."],"video":"HQqfvBgYdL4","renk":"#ffcf8a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"banshee","ad":"Banshee","koken":"A wailing woman","kanit":["uv","orb","dots"],"av":[50],"avNot":"Its target's own sanity 50%","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Picks a single player as its target; ignores the team average.","guclu":"Only checks its target's sanity; walks past other players.","zayif":"Makes unique screams on the parabolic microphone.","ozellikler":["Always female.","Picks a new target if its target dies, leaves, or a hunt starts with no target.","1/3 of its events are singing; touching the singing costs 15% sanity (normally 10%).","About 1/3 of its paranormal sounds are its unique scream."],"testler":["If you hear a scream on the parabolic microphone, it is a Banshee.","If during a hunt it walks past the player next to it to chase someone else, it is a Banshee.","If the ghost is male, it is definitely NOT a Banshee."],"video":"EPfT1v5pdGs","renk":"#ffb3d9","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"jinn","ad":"Jinn","koken":"A genie","kanit":["emf","uv","buz"],"av":[50],"avNot":"50%","hiz":["hizli","normal"],"hizNot":"A constant 2.5 m/s with the power on and while you are farther than 3 m","gorus":true,"tutsu":90,"ozet":"With the power on, it comes very fast from a distance.","guclu":"With the power on, it rushes a distant target at 2.5 m/s.","zayif":"Turn off the breaker and it loses both its speed and its power.","ozellikler":["Its power (with the power on): takes 25% sanity from a player in its room or within 3 m, and leaves EMF on the breaker.","Never turns off the breaker (it can turn it on).","Drops to normal speed within 3 m, then line-of-sight speed-up kicks in."],"testler":["With the power on, if it comes very fast from afar during a hunt and slows down when close, it is a Jinn.","Sanity suddenly dropped exactly 25% → suspect a Jinn.","If the breaker turns off by itself, it is NOT a Jinn."],"video":"fLkiIBm-2ao","renk":"#ff8f5e","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"mare","ad":"Mare","koken":"Nightmare","kanit":["sb","orb","yazi"],"av":[40,60],"avNot":"60% if its room is dark, 40% if the light is on","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Loves the dark and turns off lights you switch on right away.","guclu":"Hunts earlier (60%) in the dark.","zayif":"Hunts later (40%) in a lit room.","ozellikler":["Never turns on lights.","Can immediately turn off a light you switched on if it is near (within 4 m, 1/7 chance).","Usually bursts the bulbs during light events (5/9).","Lamps and wall switches count as lights; TVs, computers and campfires do not."],"testler":["Turn on a light: if it turns off immediately while the ghost is near, it is a Mare.","If it hunts at 60% with the light on, it is NOT a Mare."],"video":"oAefsnKCr_k","renk":"#8f7bff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"revenant","ad":"Revenant","koken":"One who returns","kanit":["orb","yazi","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"1 m/s with no target, 3 m/s once it sees you","gorus":false,"tutsu":90,"ozet":"Becomes the fastest ghost in the game when it sees you during a hunt.","guclu":"Rushes at 3 m/s the moment it sees its target.","zayif":"Very slow (1 m/s) without a target; hiding is the best defense.","ozellikler":["The speed-up is instant, not gradual.","Slows down quickly once it loses sight of you (1 m/s in ~2.7 s).","Searches within 4 m of where it last saw you.","Tier 3 salt slows it to half speed for 2 s."],"testler":["If it walks very slowly during a hunt and suddenly bolts when it sees you, it is a Revenant."],"video":"IqK-2cISDOs","renk":"#9bd17b","ms":{"tur":"kosullu","v":[1,3],"los":null,"yazi":null}},{"id":"shade","ad":"Shade","koken":"A shadow","kanit":["emf","yazi","buz"],"av":[35],"avNot":"35% (won't hunt while a player is in its room)","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"A shy ghost. Does almost nothing while you are near.","guclu":"Hides while a player is in its room, making evidence harder to find.","zayif":"Hunts late (35%); won't start a hunt while someone is in its room.","ozellikler":["With a player in its room it does no doors, lights, objects, events, breaker or writing.","Invisible in most of its events; if it shows up, usually as a shadow.","Never does the singing event. Only writes when the room is empty."],"testler":["If activity stops completely when you enter the room, it is a Shade.","If it hunted above 35%, it is NOT a Shade."],"video":"CMOvdznzsG0","renk":"#7d8597","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"demon","ad":"Demon","koken":"A fiend","kanit":["uv","yazi","buz"],"av":[70],"avNot":"70% (with its power at any sanity)","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":60,"ozet":"The most aggressive ghost: hunts early and often.","guclu":"With its power it can start a hunt regardless of sanity.","zayif":"Incense protects for only 60 s, but its crucifix range is larger.","ozellikler":["Cooldown between hunts is 20 s (normally 25).","Crucifix range ×1.5: 4.5 / 6 / 7.5 m.","Outside a hunt, incense protects for 60 s."],"testler":["If it hunted 60–90 s after smudging, it is most likely a Demon.","A new hunt 20–25 s after the previous one ended → Demon.","If a crucifix burned at a longer range than normal, it is a Demon."],"video":"nuVUR0CL1HI","renk":"#ff4a4a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yurei","ad":"Yurei","koken":"A Japanese spirit","kanit":["orb","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Slams doors shut and drains the sanity of those nearby.","guclu":"Its power: slams its room's door and everyone within 7.5 m loses 15% sanity.","zayif":"Stays in its room for 90 s after being smudged.","ozellikler":["Its power only works on an open door; nothing happens if the door is closed.","After smudging it doesn't wander, returns to its room and shows no D.O.T.S.","Since Resonance (November 2026) it can open and close doors during hunts and moves doors faster."],"testler":["If a door slammed and your sanity dropped 15%, it is a Yurei.","Smudge it in its room: if it doesn't leave for 90 s, it is a Yurei."],"video":"ZnDfXsr-oEg","renk":"#d0f0ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"oni","ad":"Oni","koken":"A Japanese demon","kanit":["emf","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Very active and very visible during hunts.","guclu":"Becomes much more active with players nearby.","zayif":"Easy to spot because it is very visible during hunts.","ozellikler":["Touching you during an event costs 20% sanity (normally 10%).","Never does the mist event or the \"airball\" event.","Visible about 64% of the time during hunts (normally 31%)."],"testler":["20% loss after being touched in an event → Oni.","If it is visible almost constantly during a hunt, it is an Oni.","If you saw a mist/smoke event, it is NOT an Oni."],"video":"B70sTBvtxNM","renk":"#ff6b3d","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yokai","ad":"Yokai","koken":"A Japanese spirit","kanit":["sb","orb","dots"],"av":[50,80],"avNot":"80% if people talk in its room, 50% if quiet","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Talking angers it, but it hears poorly during hunts.","guclu":"Can hunt very early (80%) when people talk in its room.","zayif":"During hunts it only hears voices and electronics within 2.5 m.","ozellikler":["Its activity increases when someone talks in its room.","Reacts to the music box at 2.5 m and breaks it at 0.5 m."],"testler":["If it hunted above 75% after you talked in its room, it is a Yokai.","If it can't find you during a hunt even though you are talking next to it, it is a Yokai."],"video":"VV_WLBGfAPA","renk":"#c5ff7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"hantu","ad":"Hantu","koken":"A Malay ghost","kanit":["uv","orb","buz"],"zorunlu":"buz","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"Fast in the cold (2.7), slow in the warmth (1.4)","gorus":false,"tutsu":90,"ozet":"Faster in cold rooms, slower in warm ones.","guclu":"Moves very fast in cold rooms.","zayif":"Slow in warm rooms; keep the power on.","ozellikler":["Speed depends on room temperature: ≥15°C 1.4 · 12–15 1.75 · 9–12 2.1 · 6–9 2.3 · 3–6 2.4 · 0–3 2.5 · ≤0 2.7 m/s.","No line-of-sight speed-up.","Uses the breaker more often and only turns it OFF.","Breathes out freezing breath during hunts when the power is off.","On Nightmare/Insanity it always keeps the freezing temperatures evidence."],"testler":["If you see freezing breath during a hunt with the power off, it is a Hantu.","If its speed changes from room to room, it is a Hantu."],"video":"_0N5fE0mKgw","renk":"#a6f0ff","ms":{"tur":"aralik","v":[1.4,2.7],"los":null,"yazi":null}},{"id":"goryo","ad":"Goryo","koken":"A vengeful spirit","kanit":["emf","uv","dots"],"zorunlu":"dots","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Rarely leaves its room; only shows on D.O.T.S. when the room is empty.","guclu":"Doesn't stray far from its room, so D.O.T.S. is hard to catch.","zayif":"Easy to locate because it always stays in the same room.","ozellikler":["Its favorite room never changes. Since Resonance, even the Monkey Paw sanity wish doesn't change it.","D.O.T.S. only appears in its favorite room with nobody inside.","On Nightmare/Insanity it always keeps the D.O.T.S. evidence."],"testler":["If you only see D.O.T.S. on camera while the room is empty, it is a Goryo.","If D.O.T.S. was seen with someone in the room, it is NOT a Goryo."],"video":"GJX20slxcJI","renk":"#ffd6a5","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"myling","ad":"Myling","koken":"A Scandinavian child spirit","kanit":["emf","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Very quiet during hunts, very noisy outside them.","guclu":"Its footsteps during hunts can only be heard within 12 m (normally 20 m).","zayif":"Gives frequent paranormal sounds on the parabolic microphone.","ozellikler":["Paranormal sounds 64–127 s apart (normally 80–127)."],"testler":["If electronics crackle during a hunt but you can't hear footsteps, it is a Myling.","If two paranormal sounds came less than 80 s apart, it is a Myling."],"video":"5ljMOWvl2GM","renk":"#b5e3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"onryo","ad":"Onryo","koken":"A spiteful spirit","kanit":["sb","orb","buz"],"av":[40,60],"avNot":"60% (40% if a flame is lit nearby); at any sanity on the 3rd flame","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Fears fire; starts a hunt every 3 flames it blows out.","guclu":"Hunts regardless of sanity on every third flame it blows out.","zayif":"A hunt it starts is cancelled while a flame is lit within 4 m.","ozellikler":["Blows out flames within 5 m; does it more often as more players die.","The flame check happens before the crucifix.","Never lights fires."],"testler":["If candles/fire go out instead of a hunt at low sanity, it is an Onryo.","A hunt right after the third flame goes out → Onryo."],"video":"NGttbfSnfnc","renk":"#ff9a7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"twins","ad":"The Twins","koken":"The twins","kanit":["emf","sb","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"1.5 or 1.9 m/s each hunt","gorus":true,"tutsu":90,"ozet":"Like two ghosts: interacts in two different places at once.","guclu":"Can make a second interaction from afar to confuse you.","zayif":"Gives itself away when two interactions come 1–2 s apart.","ozellikler":["3/10 of its interactions come from afar with a 1–2 s delay.","Each hunt it starts either slow (1.5) or fast (1.9)."],"testler":["Door/object movement in two different places 1–2 s apart → Twins.","If its speed changes from hunt to hunt, it is The Twins."],"video":"MwPeQBtExjw","renk":"#ffe08a","ms":{"tur":"kosullu","v":[1.5,1.9],"los":3.01,"yazi":null}},{"id":"raiju","ad":"Raiju","koken":"A thunder beast","kanit":["emf","orb","dots"],"av":[50,65],"avNot":"65% if active electronics are nearby","hiz":["hizli","normal"],"hizNot":"A constant 2.5 m/s near electronics","gorus":true,"tutsu":90,"ozet":"Feeds on electronics and speeds up near active devices.","guclu":"Hunts fast and early when near active electronics.","zayif":"Behaves like a normal ghost when electronics are far away.","ozellikler":["Electronics range: small map 6 m, medium 8 m, large 10 m.","Disrupts electronics from 15 m (normally 10 m). Its heartbeat can be heard from 15 m.","Not counted as electronics: Thermometer 1, UV 2, Photo 1, campfire, igniter, crucifix, salt, incense, sanity medication, tripod."],"testler":["Devices start glitching from 15 m away during a hunt → Raiju.","If it runs at a constant high speed next to electronics, it is a Raiju."],"video":"_NkNUq54k5g","renk":"#ffe94a","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"obake","ad":"Obake","koken":"A shapeshifter","kanit":["emf","orb","uv"],"zorunlu":"uv","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, speeds up with line of sight","gorus":true,"tutsu":90,"ozet":"Leaves six-fingered handprints and shapeshifts during hunts.","guclu":"Leaves fewer fingerprints and they fade quickly.","zayif":"Sometimes leaves strange six-fingered prints.","ozellikler":["About 1/6 of its prints are odd: a six-fingered hand, or 2 or 5 fingertips.","On certain blinks during a hunt it turns into another ghost model.","Outside hunts ~1/4 of its footsteps are silent and leave no prints in salt.","On Nightmare/Insanity it always keeps the UV evidence."],"testler":["If you saw a six-fingered handprint, it is definitely an Obake.","If the ghost's model changed for a moment during a hunt, it is an Obake."],"video":"AzMpyyuoQK0","renk":"#ffc2e0","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"mimic","ad":"The Mimic","koken":"A copycat","kanit":["sb","uv","buz"],"ekstra":"orb","av":[10,35,40,50,60,65,70,74,80],"avNot":"Depends on the ghost it mimics","hiz":["yavas","normal","hizli"],"hizNot":"Depends on the ghost it mimics","gorus":true,"tutsu":90,"ozet":"Mimics other ghosts; always leaves ghost orbs.","guclu":"Copies another ghost's behavior every 30–120 s.","zayif":"Ghost orbs are not its real evidence but they always appear: a giveaway.","ozellikler":["Ghost orbs always appear (like a 4th evidence). The orb stays even with reduced evidence.","Uses the incense time, crucifix range and hunt threshold of the ghost it copies.","If male, it doesn't mimic the Banshee or the Dayan."],"testler":["Spirit Box + UV + Freezing Temperatures + ORB → definitely The Mimic.","On Nightmare, if you see 1 evidence + orbs, consider The Mimic."],"video":"KHVUP_HrPBM","renk":"#c0a0ff","ms":{"tur":"kosullu","v":[0.4,3.71],"los":3.71,"yazi":"0.4–3.71 m/s (depends on mimicked ghost)"}},{"id":"moroi","ad":"Moroi","koken":"A Romanian vampire spirit","kanit":["sb","yazi","buz"],"zorunlu":"sb","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"Speeds up as the team's sanity drops (1.5 → 2.25 m/s)","gorus":true,"tutsu":90,"ozet":"Curses, speeds up as sanity drops; weak to incense.","guclu":"Curses whoever gets a Spirit Box response: their sanity drops twice as fast.","zayif":"Incense stops it for 7 s during a hunt (normally 5).","ozellikler":["A cursed player loses sanity even in a lit room. Sanity medication lifts the curse.","Speed: 1.5 at 45%+ sanity; a little faster every 5% drop, 2.25 m/s below 5% (~3.7 with line of sight).","On Nightmare/Insanity it always keeps the Spirit Box evidence."],"testler":["If incense stopped it for more than 7 s during a hunt, it is a Moroi.","If hunts get faster as sanity drops, it is a Moroi."],"video":"x-Ot77XIuAg","renk":"#c45cff","ms":{"tur":"aralik","v":[1.5,2.25],"los":3.71,"yazi":null}},{"id":"deogen","ad":"Deogen","koken":"The all-seeing","kanit":["sb","yazi","dots"],"zorunlu":"sb","av":[40],"avNot":"40%","hiz":["hizli","yavas"],"hizNot":"3 m/s from afar, 0.4 m/s up close","gorus":false,"tutsu":90,"ozet":"Always knows where you are but slows down a lot when it gets close.","guclu":"Always knows the nearest player's location during hunts; hiding doesn't work.","zayif":"Slows down a lot as it approaches; you can loop around it to escape.","ozellikler":["Speed by distance: >5.3 m 3.0 · ~5 m 2,4 · ~4 m 1,2 · ~3 m 0,6 · \u003c2.4 m 0.4 m/s.","Can answer the Spirit Box with heavy breathing from within 1 m (1/3).","On Nightmare/Insanity it always keeps the Spirit Box evidence."],"testler":["If heavy, raspy breathing comes from the Spirit Box, it is a Deogen.","If it heads straight for your hiding spot during a hunt and slows right next to you, it is a Deogen."],"video":"zCpJdmUJeOw","renk":"#ff7070","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}},{"id":"thaye","ad":"Thaye","koken":"An aging spirit","kanit":["orb","yazi","dots"],"av":[14,74],"avNot":"74% when young, down to 14% as it ages","hiz":["hizli","normal","yavas"],"hizNot":"2.75 m/s when young, 1 m/s as it ages","gorus":false,"tutsu":90,"ozet":"Very active and fast at first, then ages and slows down the longer you stay near it.","guclu":"Very fast and hunts very early at first.","zayif":"Ages as you stay near it: slows down and hunts rarely.","ozellikler":["Ages every 60–120 s while a player is within 3 m (up to 10 times).","Each age lowers the hunt threshold by 6% and speed by 0.175 m/s. No line-of-sight speed-up.","The age it tells the Ouija increases as it ages."],"testler":["If the first hunt is very fast and later ones get slower, it is a Thaye.","Ask the Ouija its age twice: if it went up, it is a Thaye."],"video":"wndazFO_zV0","renk":"#e8d9a8","ms":{"tur":"aralik","v":[1,2.75],"los":null,"yazi":null}},{"id":"gallu","ad":"Gallu","koken":"A Sumerian demon","kanit":["emf","uv","sb"],"av":[40,50,60],"avNot":"Enraged 60%, normal 50%, tired 40%","hiz":["hizli","normal","yavas"],"hizNot":"Enraged 1.955 · normal 1.7 · tired 1.36 m/s","gorus":true,"tutsu":90,"ozet":"Protective items enrage it; when the rage ends, it gets tired.","guclu":"Salt, incense or a crucifix enrage it: it speeds up and hunts early.","zayif":"After an enraged hunt it gets tired: slow and hunts late.","ozellikler":["It has three states: normal → (item used) enraged → (hunt ends) tired → (item used) normal.","Crucifix range is very short when enraged: 1 / 2 / 3 m; long when tired: 4 / 5 / 6 m.","Incense stops it during a hunt for 4 / 5 / 6 s (enraged / normal / tired).","When enraged it steps in salt without disturbing it."],"testler":["If the ghost walked through salt without disturbing it, it is a Gallu (or a Wraith).","If a crucifix didn't burn even very close, it is a Gallu."],"video":"b6D6ZDEHIlQ","renk":"#ff5d5d","ms":{"tur":"kosullu","v":[1.36,1.7,1.955],"los":3.23,"yazi":null}},{"id":"dayan","ad":"Dayan","koken":"A witch","kanit":["emf","orb","sb"],"av":[45,50,65],"avNot":"65% if the nearest player within 10 m is moving, 45% if standing still","hiz":["hizli","yavas","normal"],"hizNot":"2.25 if you move, 1.2 m/s if you stand still","gorus":true,"tutsu":90,"ozet":"Speeds up if you move, slows down if you freeze.","guclu":"Hunts fast and early if a nearby player moves.","zayif":"Slows down a lot if you don't move at all.","ozellikler":["Only checks the nearest player (even through walls or floors).","Moving = pressing a walk key; even walking into a wall counts.","Always female."],"testler":["Stop and stay still during a hunt: if the ghost clearly slows down, it is a Dayan.","If the ghost is male, it is definitely NOT a Dayan."],"video":"lo9QZfUVNk4","renk":"#ff9ad5","ms":{"tur":"kosullu","v":[1.2,1.7,2.25],"los":2.81,"yazi":null}},{"id":"obambo","ad":"Obambo","koken":"A Central African spirit","kanit":["yazi","uv","dots"],"av":[10,65],"avNot":"Calm 10%, aggressive 65%","hiz":["yavas","hizli"],"hizNot":"Calm 1.445 · aggressive 1.955 m/s","gorus":true,"tutsu":90,"ozet":"Switches between calm and aggressive states every 2 minutes.","guclu":"Hunts very early and fast in its aggressive state.","zayif":"Almost never hunts in its calm state (10%).","ozellikler":["Calm for the first 60 s after the door opens, then switches state every 120 s.","Aggressive hunts are 20% shorter.","If its state changes mid-hunt, its speed changes too."],"testler":["If activity rises and falls in 2-minute waves, it is an Obambo.","If its speed suddenly changes mid-hunt, it is an Obambo."],"video":"z_Re-5a6lsw","renk":"#7ae0b0","ms":{"tur":"kosullu","v":[1.445,1.955],"los":3.23,"yazi":null}},{"id":"aswang","ad":"Aswang","koken":"A Filipino monster","kanit":["buz","yazi","dots"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"Starts at 1.53 m/s, fastest line-of-sight acceleration","gorus":true,"tutsu":90,"ozet":"Starts slow, but has the fastest line-of-sight acceleration in the game.","guclu":"Accelerates faster than any ghost with line of sight (top speed in ~8.7 s).","zayif":"Cannot kill a player hiding in a locker/closet: the hunt ends.","ozellikler":["Top speed ~2.52 m/s. Slows down very gradually after losing sight (~65 s).","Remembers the player it found in a locker; goes straight for them next hunt."],"testler":["If you hid in a locker and the hunt suddenly ended, it is an Aswang.","If the next hunt heads straight for the same player, it is an Aswang."],"video":"d6ASwOk-tIs","renk":"#d96b6b","ms":{"tur":"sabit","v":[1.53],"los":2.53,"yazi":null}},{"id":"kormos","ad":"Kormos","koken":"A sound hunter","kanit":["orb","sb","uv"],"av":[50,70],"avNot":"70% if someone runs in its room","hiz":["normal","hizli"],"hizNot":"1.7 m/s; rises from 2.2 to 3.65 while following sound","gorus":true,"tutsu":90,"ozet":"Hears footsteps from very far during hunts; targets the player who is running.","guclu":"Running is heard from 30 m, walking from 15 m, crouching from 10 m (same floor).","zayif":"Sight range is only 5 m; struggles to reach players who stay quiet.","ozellikler":["Targets runners first, then walkers, then crouchers.","Kills by touch: whoever is within 0.5 m.","Only does singing, light and room-appearance events."],"testler":["If during a hunt it goes for a distant runner rather than a nearby walker, it is a Kormos.","If it hunts at 70% when you run in its room, it is a Kormos."],"video":"AVukP0nnyzo","renk":"#8fd3ff","ms":{"tur":"kosullu","v":[1.7,2.21],"los":3.65,"yazi":null}},{"id":"deildegast","ad":"Deildegast","koken":"A Norwegian boundary ghost","kanit":["emf","yazi","dots"],"av":[50],"avNot":"50%","hiz":["hizli","normal","yavas"],"hizNot":"Starts at 3 m/s, drops 0.1 for each object used (minimum 0.4)","gorus":false,"tutsu":90,"ozet":"The less the house has been touched, the faster it is. It slows down as you use things.","guclu":"Its first hunt is very fast (3 m/s).","zayif":"Slows down as the team uses objects (switches, taps, breaker...).","ozellikler":["Each DIFFERENT object used lowers its speed by 0.1 (lowest 0.4 m/s at 26 objects).","Doors, equipment and cursed possessions don't count. Speed resets to 3 when a hunt ends or a crucifix stops it.","Rarely plays with doors and light switches (10%)."],"testler":["If the first hunt is very fast and it slows down after you use lights and taps, it is a Deildegast."],"video":"","renk":"#b0c4ff","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}}],"msTur":{"sabit":"Constant","aralik":"Range","kosullu":"Conditional"}};for(var k in T)PH[k]=T[k];var sayi=function(x){return String(x).replace(".",".")};PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};PH.msLos=function(h){return h.ms.los?"up to § m/s with line of sight".replace("§",sayi(h.ms.los)):"no line-of-sight speed-up"};})(typeof window!=="undefined"?window:globalThis);

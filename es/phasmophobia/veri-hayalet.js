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

;(function(g){var PH=g.PH;var T={"kanitlar":[{"id":"emf","ad":"EMF nivel 5","kisa":"EMF 5","renk":"#ff5a4e","ekipman":"Lector EMF"},{"id":"dots","ad":"Proyector D.O.T.S.","kisa":"D.O.T.S","renk":"#7bf04a","ekipman":"Proyector D.O.T.S."},{"id":"uv","ad":"Ultravioleta (huellas)","kisa":"UV","renk":"#b98bff","ekipman":"Linterna UV"},{"id":"orb","ad":"Orbe espectral","kisa":"Orbe","renk":"#ffd23f","ekipman":"Videocámara"},{"id":"yazi","ad":"Escritura fantasma","kisa":"Escritura","renk":"#4fc3ff","ekipman":"Libro de escritura fantasma"},{"id":"sb","ad":"Caja espectral (Spirit Box)","kisa":"Spirit Box","renk":"#ff9f43","ekipman":"Spirit Box"},{"id":"buz","ad":"Temperaturas bajo cero","kisa":"Frío","renk":"#9ff3ff","ekipman":"Termómetro"}],"hayaletler":[{"id":"spirit","ad":"Espíritu (Spirit)","koken":"Un alma inquieta","kanit":["emf","sb","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":180,"ozet":"El fantasma más común. Su única diferencia es su debilidad al incienso.","guclu":"No tiene un poder especial.","zayif":"No puede iniciar una cacería durante 180 segundos después de usar incienso (normalmente 90 s).","ozellikler":["Fuera de una cacería, el incienso protege 180 s; un segundo incienso en ese tiempo no cambia nada.","Durante una cacería, el incienso lo ciega 5 s e inicia la protección de 180 s.","Una cacería iniciada por un objeto maldito ignora el incienso."],"testler":["Usa incienso e inicia un cronómetro: si hay cacería entre 90 y 180 s, NO es un Espíritu.","Encender dos inciensos con 160–170 s de diferencia es una ventana de prueba segura."],"video":"KHwq7imT6mM","renk":"#9fe8ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"wraith","ad":"Espectro (Wraith)","koken":"Un espectro vengativo","kanit":["emf","sb","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Se teletransporta junto a un jugador y nunca pisa la sal.","guclu":"Puede teletransportarse a menos de 3 m de un jugador vivo al azar.","zayif":"Deja EMF donde se teletransporta, así que es fácil de pillar.","ozellikler":["No se teletransporta durante una cacería, ni si el objetivo está muerto o fuera (camión incluido).","Nunca pisa la sal ni deja huellas en ella.","La sal de nivel 3 no lo ralentiza durante una cacería."],"testler":["Lectura de EMF junto a un jugador lejos de la habitación del fantasma → sospecha de Espectro.","Echa sal en una puerta: si el fantasma pasa y la sal sigue intacta, es un Espectro."],"video":"ID0DE-5txIQ","renk":"#c9d3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"phantom","ad":"Ente (Phantom)","koken":"Una aparición","kanit":["sb","uv","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Casi no se ve durante las cacerías; mirarlo te quita cordura.","guclu":"Mirarlo reduce tu cordura rápidamente.","zayif":"Desaparece al fotografiarlo; parpadea muy poco durante las cacerías.","ozellikler":["Es visible alrededor del 12 % del tiempo en las cacerías (31 % en un fantasma normal). Parpadea cada 1,1–2,0 s.","Cada jugador que oye su latido (10 m, línea de visión) suma al equipo un 0,5 % extra de pérdida de cordura por segundo.","Fuera de las cacerías camina hacia un jugador al azar, se detiene a menos de 5 m y deja EMF."],"testler":["Parpadeos separados por más de 1 segundo durante una cacería → Ente.","Hazle una foto mientras es visible: si desaparece al instante, es un Ente."],"video":"0-PzkYOusME","renk":"#e6e6ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"poltergeist","ad":"Poltergeist","koken":"Un fantasma ruidoso","kanit":["sb","uv","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Lanza objetos; puede lanzar varias cosas a la vez.","guclu":"Lanza todos los objetos cercanos a la vez y baja la cordura.","zayif":"Su poder no sirve si no hay objetos cerca.","ozellikler":["Poder de explosión: cada objeto al alcance quita un 2 % de cordura a todos los de la habitación.","Durante una cacería lanza un objeto cada medio segundo (~2 por segundo, normalmente ~1).","Los objetos que lanza salen mucho más fuerte de lo normal.","Desde Resonance (noviembre de 2026) también puede tocar objetos en lugar de solo lanzarlos."],"testler":["Amontona muchos objetos: si varios salen volando a la vez y tu cordura baja un 2 % por cada uno, es un Poltergeist.","Que los objetos vuelen sin parar durante una cacería es una señal clara."],"video":"HQqfvBgYdL4","renk":"#ffcf8a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"banshee","ad":"Banshee","koken":"Una mujer que gime","kanit":["uv","orb","dots"],"av":[50],"avNot":"Cordura de su objetivo: 50 %","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Elige a un solo jugador como objetivo; ignora la media del equipo.","guclu":"Solo mira la cordura de su objetivo; pasa de largo a los demás jugadores.","zayif":"Emite gritos únicos en el micrófono parabólico.","ozellikler":["Siempre es mujer.","Elige un nuevo objetivo si el suyo muere, sale o si empieza una cacería sin objetivo.","1/3 de sus eventos son de canto; tocar el canto quita un 15 % de cordura (normalmente 10 %).","Alrededor de 1/3 de sus sonidos paranormales son su grito único."],"testler":["Si oyes un grito en el micrófono parabólico, es una Banshee.","Si en una cacería pasa junto a un jugador para perseguir a otro, es una Banshee.","Si el fantasma es hombre, seguro que NO es una Banshee."],"video":"EPfT1v5pdGs","renk":"#ffb3d9","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"jinn","ad":"Jinn","koken":"Un genio","kanit":["emf","uv","buz"],"av":[50],"avNot":"50 %","hiz":["hizli","normal"],"hizNot":"2,5 m/s constantes con la luz encendida y si estás a más de 3 m","gorus":true,"tutsu":90,"ozet":"Con la luz encendida llega muy rápido desde lejos.","guclu":"Con la luz encendida corre hacia un objetivo lejano a 2,5 m/s.","zayif":"Si apagas la caja de fusibles, pierde tanto su velocidad como su poder.","ozellikler":["Su poder (con la luz encendida): quita un 25 % de cordura a un jugador en su habitación o a menos de 3 m y deja EMF en la caja de fusibles.","Nunca apaga la caja de fusibles (sí puede encenderla).","A menos de 3 m baja a velocidad normal y entra en juego la aceleración por línea de visión."],"testler":["Con la luz encendida, si en una cacería llega muy rápido desde lejos y frena al acercarse, es un Jinn.","¿La cordura bajó de golpe exactamente un 25 %? → sospecha de Jinn.","Si la caja de fusibles se apaga sola, NO es un Jinn."],"video":"fLkiIBm-2ao","renk":"#ff8f5e","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"mare","ad":"Pesadilla (Mare)","koken":"Pesadilla","kanit":["sb","orb","yazi"],"av":[40,60],"avNot":"60 % si su habitación está a oscuras, 40 % si la luz está encendida","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Ama la oscuridad y apaga enseguida las luces que enciendes.","guclu":"Caza antes (60 %) a oscuras.","zayif":"Caza más tarde (40 %) en una habitación iluminada.","ozellikler":["Nunca enciende luces.","Puede apagar al instante una luz que enciendas si está cerca (a menos de 4 m, 1/7 de probabilidad).","En los eventos de luz suele reventar las bombillas (5/9).","Las lámparas y los interruptores de pared cuentan como luces; televisores, ordenadores y hogueras no."],"testler":["Enciende una luz: si se apaga enseguida con el fantasma cerca, es una Pesadilla.","Si caza al 60 % con la luz encendida, NO es una Pesadilla."],"video":"oAefsnKCr_k","renk":"#8f7bff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"revenant","ad":"Revenant","koken":"El que regresa","kanit":["orb","yazi","buz"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"1 m/s sin objetivo, 3 m/s cuando te ve","gorus":false,"tutsu":90,"ozet":"Se vuelve el fantasma más rápido del juego cuando te ve durante una cacería.","guclu":"Corre a 3 m/s en cuanto ve a su objetivo.","zayif":"Muy lento (1 m/s) sin objetivo; esconderse es la mejor defensa.","ozellikler":["La aceleración es instantánea, no gradual.","Frena rápido cuando te pierde de vista (1 m/s en ~2,7 s).","Busca en un radio de 4 m de donde te vio por última vez.","La sal de nivel 3 lo reduce a media velocidad durante 2 s."],"testler":["Si camina muy despacio en una cacería y de repente sale disparado al verte, es un Revenant."],"video":"IqK-2cISDOs","renk":"#9bd17b","ms":{"tur":"kosullu","v":[1,3],"los":null,"yazi":null}},{"id":"shade","ad":"Sombra (Shade)","koken":"Una silueta oscura","kanit":["emf","yazi","buz"],"av":[35],"avNot":"35 % (no caza si hay un jugador en su habitación)","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Un fantasma tímido. Casi no hace nada cuando estás cerca.","guclu":"Se esconde si hay un jugador en su habitación, lo que dificulta encontrar pruebas.","zayif":"Caza tarde (35 %); no inicia una cacería si hay alguien en su habitación.","ozellikler":["Con un jugador en su habitación no mueve puertas, luces ni objetos, ni hace eventos, ni toca la caja de fusibles ni escribe.","Es invisible en la mayoría de sus eventos; si aparece, suele ser como sombra.","Nunca hace el evento de canto. Solo escribe cuando la habitación está vacía."],"testler":["Si la actividad se detiene por completo al entrar en la habitación, es una Sombra.","Si cazó por encima del 35 %, NO es una Sombra."],"video":"CMOvdznzsG0","renk":"#7d8597","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"demon","ad":"Demon","koken":"Un ente infernal","kanit":["uv","yazi","buz"],"av":[70],"avNot":"70 % (con su poder, a cualquier cordura)","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":60,"ozet":"El fantasma más agresivo: caza pronto y a menudo.","guclu":"Con su poder puede iniciar una cacería sin importar la cordura.","zayif":"El incienso solo lo frena 60 s, pero el alcance del crucifijo es mayor.","ozellikler":["Tiempo entre cacerías: 20 s (normalmente 25).","Alcance del crucifijo ×1,5: 4,5 / 6 / 7,5 m.","Fuera de una cacería, el incienso protege 60 s."],"testler":["Si cazó 60–90 s después del incienso, lo más probable es que sea un Demon.","Una nueva cacería 20–25 s después de que termine la anterior → Demon.","Si un crucifijo se quemó a más distancia de lo normal, es un Demon."],"video":"nuVUR0CL1HI","renk":"#ff4a4a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yurei","ad":"Yurei","koken":"Un espíritu japonés","kanit":["orb","buz","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Cierra puertas de golpe y baja la cordura de quienes están cerca.","guclu":"Su poder: cierra de golpe la puerta de su habitación y todos a menos de 7,5 m pierden un 15 % de cordura.","zayif":"No sale de su habitación durante 90 s tras el incienso.","ozellikler":["Su poder solo funciona con una puerta abierta; si está cerrada, no pasa nada.","Tras el incienso no deambula, vuelve a su habitación y no muestra D.O.T.S.","Desde Resonance (noviembre de 2026) puede abrir y cerrar puertas durante las cacerías y las mueve más rápido."],"testler":["Si una puerta se cerró de golpe y tu cordura bajó un 15 %, es un Yurei.","Usa incienso en su habitación: si no sale durante 90 s, es un Yurei."],"video":"ZnDfXsr-oEg","renk":"#d0f0ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"oni","ad":"Oni","koken":"Un demonio japonés","kanit":["emf","buz","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Muy activo y muy visible durante las cacerías.","guclu":"Se vuelve mucho más activo con jugadores cerca.","zayif":"Fácil de detectar porque es muy visible durante las cacerías.","ozellikler":["Si te toca en un evento, pierdes un 20 % de cordura (normalmente 10 %).","Nunca hace el evento de niebla ni el de «bola de aire».","Es visible alrededor del 64 % del tiempo en las cacerías (normalmente 31 %)."],"testler":["Pérdida del 20 % tras tocarte en un evento → Oni.","Si se ve casi todo el tiempo durante una cacería, es un Oni.","Si viste un evento de niebla/humo, NO es un Oni."],"video":"B70sTBvtxNM","renk":"#ff6b3d","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yokai","ad":"Yokai","koken":"Un espíritu japonés","kanit":["sb","orb","dots"],"av":[50,80],"avNot":"80 % si se habla en su habitación, 50 % si hay silencio","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Hablar lo enfada, pero oye mal durante las cacerías.","guclu":"Puede cazar muy pronto (80 %) si se habla en su habitación.","zayif":"Durante las cacerías solo oye voces y aparatos electrónicos a menos de 2,5 m.","ozellikler":["Su actividad aumenta cuando alguien habla en su habitación.","Reacciona a la caja de música a 2,5 m y la rompe a 0,5 m."],"testler":["Si cazó por encima del 75 % después de hablar en su habitación, es un Yokai.","Si en una cacería no te encuentra aunque hables a su lado, es un Yokai."],"video":"VV_WLBGfAPA","renk":"#c5ff7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"hantu","ad":"Hantu","koken":"Un fantasma malayo","kanit":["uv","orb","buz"],"zorunlu":"buz","av":[50],"avNot":"50 %","hiz":["yavas","normal","hizli"],"hizNot":"Rápido con frío (2,7), lento con calor (1,4)","gorus":false,"tutsu":90,"ozet":"Más rápido en habitaciones frías, más lento en las cálidas.","guclu":"Se mueve muy rápido en habitaciones frías.","zayif":"Es lento en habitaciones cálidas; mantén la luz encendida.","ozellikler":["Velocidad según la temperatura: ≥15 °C 1,4 · 12–15 1,75 · 9–12 2,1 · 6–9 2,3 · 3–6 2,4 · 0–3 2,5 · ≤0 2,7 m/s.","No acelera al verte.","Usa la caja de fusibles más a menudo y solo la APAGA.","Con la luz apagada, suelta aliento helado durante las cacerías.","En Pesadilla/Locura siempre mantiene la prueba de temperaturas bajo cero."],"testler":["Si con la luz apagada ves su aliento helado durante una cacería, es un Hantu.","Si su velocidad cambia de una habitación a otra, es un Hantu."],"video":"_0N5fE0mKgw","renk":"#a6f0ff","ms":{"tur":"aralik","v":[1.4,2.7],"los":null,"yazi":null}},{"id":"goryo","ad":"Goryo","koken":"Un espíritu vengativo","kanit":["emf","uv","dots"],"zorunlu":"dots","av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Casi no sale de su habitación; solo aparece en el D.O.T.S. cuando la habitación está vacía.","guclu":"No se aleja de su habitación, así que el D.O.T.S. es difícil de pillar.","zayif":"Fácil de localizar porque siempre está en la misma habitación.","ozellikler":["Su habitación favorita nunca cambia. Desde Resonance, ni el deseo de cordura de la Pata de mono la cambia.","El D.O.T.S. solo aparece en su habitación favorita y sin nadie dentro.","En Pesadilla/Locura siempre mantiene la prueba D.O.T.S."],"testler":["Si solo ves el D.O.T.S. por la cámara con la habitación vacía, es un Goryo.","Si se vio el D.O.T.S. con alguien en la habitación, NO es un Goryo."],"video":"GJX20slxcJI","renk":"#ffd6a5","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"myling","ad":"Myling","koken":"Un espíritu infantil escandinavo","kanit":["emf","uv","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Muy silencioso en las cacerías, muy ruidoso fuera de ellas.","guclu":"Sus pasos en las cacerías solo se oyen a menos de 12 m (normalmente 20 m).","zayif":"Da sonidos paranormales frecuentes en el micrófono parabólico.","ozellikler":["Sonidos paranormales cada 64–127 s (normalmente 80–127)."],"testler":["Si los aparatos electrónicos chisporrotean en una cacería pero no oyes pasos, es un Myling.","Si dos sonidos paranormales llegaron con menos de 80 s de diferencia, es un Myling."],"video":"5ljMOWvl2GM","renk":"#b5e3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"onryo","ad":"Onryo","koken":"Un espíritu rencoroso","kanit":["sb","orb","buz"],"av":[40,60],"avNot":"60 % (40 % si hay una llama encendida cerca); a cualquier cordura con la 3.ª llama","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Teme al fuego; inicia una cacería cada 3 llamas que apaga.","guclu":"Caza sin importar la cordura cada tercera llama que apaga.","zayif":"Una cacería que inicia se cancela si hay una llama encendida a menos de 4 m.","ozellikler":["Apaga llamas a menos de 5 m; lo hace más a menudo cuantos más jugadores mueren.","La comprobación de la llama ocurre antes que la del crucifijo.","Nunca enciende fuego."],"testler":["Si con poca cordura se apagan velas/fuego en lugar de empezar una cacería, es un Onryo.","Una cacería justo después de apagarse la tercera llama → Onryo."],"video":"NGttbfSnfnc","renk":"#ff9a7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"twins","ad":"Los Gemelos (The Twins)","koken":"Los gemelos","kanit":["emf","sb","buz"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"1,5 o 1,9 m/s en cada cacería","gorus":true,"tutsu":90,"ozet":"Como dos fantasmas: interactúa en dos sitios a la vez.","guclu":"Puede hacer una segunda interacción desde lejos para confundirte.","zayif":"Se delata cuando llegan dos interacciones con 1–2 s de diferencia.","ozellikler":["3/10 de sus interacciones llegan desde lejos con 1–2 s de retraso.","En cada cacería empieza lento (1,5) o rápido (1,9)."],"testler":["Puerta/objeto moviéndose en dos sitios distintos con 1–2 s de diferencia → Gemelos.","Si su velocidad cambia de una cacería a otra, son Los Gemelos."],"video":"MwPeQBtExjw","renk":"#ffe08a","ms":{"tur":"kosullu","v":[1.5,1.9],"los":3.01,"yazi":null}},{"id":"raiju","ad":"Raiju","koken":"Una bestia del trueno","kanit":["emf","orb","dots"],"av":[50,65],"avNot":"65 % si hay electrónica encendida cerca","hiz":["hizli","normal"],"hizNot":"2,5 m/s constantes cerca de la electrónica","gorus":true,"tutsu":90,"ozet":"Se alimenta de la electrónica y acelera cerca de aparatos encendidos.","guclu":"Caza rápido y pronto cerca de electrónica encendida.","zayif":"Se comporta como un fantasma normal si la electrónica está lejos.","ozellikler":["Alcance de la electrónica: mapa pequeño 6 m, mediano 8 m, grande 10 m.","Interfiere con la electrónica desde 15 m (normalmente 10 m). Su latido se oye desde 15 m.","No cuentan como electrónica: termómetro 1, UV 2, cámara de fotos 1, hoguera, encendedor, crucifijo, sal, incienso, medicación y trípode."],"testler":["Los aparatos empiezan a fallar a 15 m durante una cacería → Raiju.","Si corre rápido y constante junto a la electrónica, es un Raiju."],"video":"_NkNUq54k5g","renk":"#ffe94a","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"obake","ad":"Obake","koken":"Un cambiaformas","kanit":["emf","orb","uv"],"zorunlu":"uv","av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, acelera al verte","gorus":true,"tutsu":90,"ozet":"Deja huellas de mano de seis dedos y cambia de forma en las cacerías.","guclu":"Deja menos huellas y desaparecen rápido.","zayif":"A veces deja huellas raras de seis dedos.","ozellikler":["Alrededor de 1/6 de sus huellas son raras: mano de seis dedos o 2 o 5 yemas.","En ciertos parpadeos de la cacería se convierte en otro modelo de fantasma.","Fuera de las cacerías ~1/4 de sus pasos son silenciosos y no dejan huella en la sal.","En Pesadilla/Locura siempre mantiene la prueba UV."],"testler":["Si viste una huella de mano de seis dedos, es un Obake seguro.","Si el aspecto del fantasma cambió un instante durante una cacería, es un Obake."],"video":"AzMpyyuoQK0","renk":"#ffc2e0","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"mimic","ad":"Mímico (The Mimic)","koken":"Un imitador","kanit":["sb","uv","buz"],"ekstra":"orb","av":[10,35,40,50,60,65,70,74,80],"avNot":"Según el fantasma que imita","hiz":["yavas","normal","hizli"],"hizNot":"Según el fantasma que imita","gorus":true,"tutsu":90,"ozet":"Imita a otros fantasmas; siempre deja orbes espectrales.","guclu":"Copia el comportamiento de otro fantasma cada 30–120 s.","zayif":"Los orbes no son su prueba real, pero siempre aparecen: lo delatan.","ozellikler":["Los orbes siempre aparecen (como una 4.ª prueba). El orbe se mantiene aunque haya menos pruebas.","Usa el tiempo de incienso, el alcance del crucifijo y el umbral de cacería del fantasma que copia.","Si es hombre, no imita a la Banshee ni a la Dayan."],"testler":["Spirit Box + UV + Temperaturas bajo cero + ORBE → Mímico seguro.","En Pesadilla, si ves 1 prueba + orbes, piensa en el Mímico."],"video":"KHVUP_HrPBM","renk":"#c0a0ff","ms":{"tur":"kosullu","v":[0.4,3.71],"los":3.71,"yazi":"0,4–3,71 m/s (según el imitado)"}},{"id":"moroi","ad":"Moroi","koken":"Un espíritu vampírico rumano","kanit":["sb","yazi","buz"],"zorunlu":"sb","av":[50],"avNot":"50 %","hiz":["yavas","normal","hizli"],"hizNot":"Acelera según baja la cordura del equipo (1,5 → 2,25 m/s)","gorus":true,"tutsu":90,"ozet":"Maldice, acelera a medida que baja la cordura; débil al incienso.","guclu":"Maldice a quien recibe una respuesta de la Spirit Box: su cordura baja el doble de rápido.","zayif":"El incienso lo detiene 7 s durante una cacería (normalmente 5).","ozellikler":["Un jugador maldito pierde cordura incluso en una habitación iluminada. La medicación quita la maldición.","Velocidad: 1,5 con 45 %+ de cordura; algo más rápido por cada 5 % que baja, 2,25 m/s por debajo del 5 % (~3,7 con línea de visión).","En Pesadilla/Locura siempre mantiene la prueba Spirit Box."],"testler":["Si el incienso lo detuvo más de 7 s en una cacería, es un Moroi.","Si las cacerías son más rápidas a medida que baja la cordura, es un Moroi."],"video":"x-Ot77XIuAg","renk":"#c45cff","ms":{"tur":"aralik","v":[1.5,2.25],"los":3.71,"yazi":null}},{"id":"deogen","ad":"Deogen","koken":"El que todo lo ve","kanit":["sb","yazi","dots"],"zorunlu":"sb","av":[40],"avNot":"40 %","hiz":["hizli","yavas"],"hizNot":"3 m/s de lejos, 0,4 m/s de cerca","gorus":false,"tutsu":90,"ozet":"Siempre sabe dónde estás, pero frena mucho al acercarse.","guclu":"En las cacerías siempre sabe dónde está el jugador más cercano; esconderse no sirve.","zayif":"Frena mucho al acercarse; puedes rodearlo para escapar.","ozellikler":["Velocidad según la distancia: >5,3 m 3,0 · ~5 m 2,4 · ~4 m 1,2 · ~3 m 0,6 · \u003c2,4 m 0,4 m/s.","Puede responder a la Spirit Box con una respiración pesada a menos de 1 m (1/3).","En Pesadilla/Locura siempre mantiene la prueba Spirit Box."],"testler":["Si por la Spirit Box se oye una respiración pesada y ronca, es un Deogen.","Si en una cacería va directo a tu escondite y se vuelve lento a tu lado, es un Deogen."],"video":"zCpJdmUJeOw","renk":"#ff7070","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}},{"id":"thaye","ad":"Thaye","koken":"Un espíritu que envejece","kanit":["orb","yazi","dots"],"av":[14,74],"avNot":"74 % de joven, baja hasta el 14 % al envejecer","hiz":["hizli","normal","yavas"],"hizNot":"2,75 m/s de joven, 1 m/s al envejecer","gorus":false,"tutsu":90,"ozet":"Al principio muy activo y rápido; envejece y se vuelve lento cuanto más tiempo pasas cerca.","guclu":"Al principio es muy rápido y caza muy pronto.","zayif":"Envejece mientras estás cerca: se vuelve lento y caza poco.","ozellikler":["Envejece cada 60–120 s mientras haya un jugador a menos de 3 m (hasta 10 veces).","Cada edad baja el umbral de cacería un 6 % y la velocidad 0,175 m/s. No acelera al verte.","La edad que dice en la Ouija aumenta al envejecer."],"testler":["Si la primera cacería es muy rápida y las siguientes cada vez más lentas, es un Thaye.","Pregunta su edad a la Ouija dos veces: si ha subido, es un Thaye."],"video":"wndazFO_zV0","renk":"#e8d9a8","ms":{"tur":"aralik","v":[1,2.75],"los":null,"yazi":null}},{"id":"gallu","ad":"Gallu","koken":"Un demonio sumerio","kanit":["emf","uv","sb"],"av":[40,50,60],"avNot":"Furioso 60 %, normal 50 %, cansado 40 %","hiz":["hizli","normal","yavas"],"hizNot":"Furioso 1,955 · normal 1,7 · cansado 1,36 m/s","gorus":true,"tutsu":90,"ozet":"Los objetos de protección lo enfurecen; cuando se le pasa la furia, se cansa.","guclu":"La sal, el incienso o el crucifijo lo enfurecen: acelera y caza pronto.","zayif":"Tras una cacería furiosa se cansa: lento y caza tarde.","ozellikler":["Tiene tres estados: normal → (se usa un objeto) furioso → (termina la cacería) cansado → (se usa un objeto) normal.","Alcance del crucifijo muy corto si está furioso: 1 / 2 / 3 m; largo si está cansado: 4 / 5 / 6 m.","El incienso lo detiene en la cacería 4 / 5 / 6 s (furioso / normal / cansado).","Furioso, pisa la sal sin alterarla."],"testler":["Si tras echar sal el fantasma la cruzó sin alterarla, es un Gallu (o un Espectro).","Si un crucifijo no se quemó ni muy de cerca, es un Gallu."],"video":"b6D6ZDEHIlQ","renk":"#ff5d5d","ms":{"tur":"kosullu","v":[1.36,1.7,1.955],"los":3.23,"yazi":null}},{"id":"dayan","ad":"Dayan","koken":"Una bruja","kanit":["emf","orb","sb"],"av":[45,50,65],"avNot":"65 % si el jugador más cercano a menos de 10 m se mueve, 45 % si está quieto","hiz":["hizli","yavas","normal"],"hizNot":"2,25 si te mueves, 1,2 m/s si estás quieto","gorus":true,"tutsu":90,"ozet":"Acelera si te mueves y frena si te quedas quieto.","guclu":"Caza rápido y pronto si un jugador cercano se mueve.","zayif":"Frena mucho si no te mueves nada.","ozellikler":["Solo mira al jugador más cercano (incluso a través de paredes o pisos).","Moverse = pulsar una tecla de caminar; incluso caminar contra una pared cuenta.","Siempre es mujer."],"testler":["Párate y no te muevas en una cacería: si el fantasma frena claramente, es una Dayan.","Si el fantasma es hombre, seguro que NO es una Dayan."],"video":"lo9QZfUVNk4","renk":"#ff9ad5","ms":{"tur":"kosullu","v":[1.2,1.7,2.25],"los":2.81,"yazi":null}},{"id":"obambo","ad":"Obambo","koken":"Un espíritu de África central","kanit":["yazi","uv","dots"],"av":[10,65],"avNot":"Tranquilo 10 %, agresivo 65 %","hiz":["yavas","hizli"],"hizNot":"Tranquilo 1,445 · agresivo 1,955 m/s","gorus":true,"tutsu":90,"ozet":"Alterna entre un estado tranquilo y uno agresivo cada 2 minutos.","guclu":"En estado agresivo caza muy pronto y muy rápido.","zayif":"En estado tranquilo casi nunca caza (10 %).","ozellikler":["Tranquilo los primeros 60 s tras abrir la puerta; después cambia de estado cada 120 s.","Las cacerías agresivas duran un 20 % menos.","Si cambia de estado en mitad de una cacería, también cambia su velocidad."],"testler":["Si la actividad sube y baja en oleadas de 2 minutos, es un Obambo.","Si su velocidad cambia de golpe en mitad de una cacería, es un Obambo."],"video":"z_Re-5a6lsw","renk":"#7ae0b0","ms":{"tur":"kosullu","v":[1.445,1.955],"los":3.23,"yazi":null}},{"id":"aswang","ad":"Aswang","koken":"Un monstruo filipino","kanit":["buz","yazi","dots"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"Empieza a 1,53 m/s; la aceleración más rápida al verte","gorus":true,"tutsu":90,"ozet":"Empieza lento, pero al verte tiene la aceleración más rápida del juego.","guclu":"Con línea de visión acelera más rápido que nadie (velocidad máxima en ~8,7 s).","zayif":"No puede matar a un jugador escondido en una taquilla/armario: la cacería termina.","ozellikler":["Velocidad máxima ~2,52 m/s. Al perderte de vista frena muy poco a poco (~65 s).","Recuerda al jugador que encontró en una taquilla; en la siguiente cacería va directo a por él."],"testler":["Si te escondiste en una taquilla y la cacería terminó de repente, es un Aswang.","Si la siguiente cacería va directa al mismo jugador, es un Aswang."],"video":"d6ASwOk-tIs","renk":"#d96b6b","ms":{"tur":"sabit","v":[1.53],"los":2.53,"yazi":null}},{"id":"kormos","ad":"Kormos","koken":"Un cazador de sonidos","kanit":["orb","sb","uv"],"av":[50,70],"avNot":"70 % si alguien corre en su habitación","hiz":["normal","hizli"],"hizNot":"1,7 m/s; sube de 2,2 a 3,65 mientras sigue un sonido","gorus":true,"tutsu":90,"ozet":"En las cacerías oye los pasos desde muy lejos; elige al jugador que corre.","guclu":"Correr se oye desde 30 m, caminar desde 15 m y agachado desde 10 m (mismo piso).","zayif":"Solo ve a 5 m; le cuesta alcanzar a quien se queda en silencio.","ozellikler":["Prioriza a quien corre, luego a quien camina y luego a quien va agachado.","Mata al tocar: a quien esté a menos de 0,5 m, sea quien sea.","Solo hace eventos de canto, de luces y de aparición en la habitación."],"testler":["Si en una cacería va a por alguien que corre lejos en lugar de a quien camina cerca, es un Kormos.","Si caza al 70 % cuando corres en su habitación, es un Kormos."],"video":"AVukP0nnyzo","renk":"#8fd3ff","ms":{"tur":"kosullu","v":[1.7,2.21],"los":3.65,"yazi":null}},{"id":"deildegast","ad":"Deildegast","koken":"Un fantasma noruego de los límites","kanit":["emf","yazi","dots"],"av":[50],"avNot":"50 %","hiz":["hizli","normal","yavas"],"hizNot":"Empieza a 3 m/s y baja 0,1 por cada objeto usado (mínimo 0,4)","gorus":false,"tutsu":90,"ozet":"Cuanto menos se haya tocado la casa, más rápido es. Se vuelve lento a medida que usas cosas.","guclu":"Su primera cacería es muy rápida (3 m/s).","zayif":"Se vuelve lento a medida que el equipo usa objetos (interruptores, grifos, caja de fusibles...).","ozellikler":["Cada objeto DISTINTO que se usa baja su velocidad 0,1 (mínimo 0,4 m/s con 26 objetos).","No cuentan puertas, equipo ni objetos malditos. La velocidad vuelve a 3 al terminar la cacería o si un crucifijo la detiene.","Rara vez toca puertas o interruptores de luz (10 %)."],"testler":["Si la primera cacería es muy rápida y luego frena tras usar luces y grifos, es un Deildegast."],"video":"","renk":"#b0c4ff","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}}],"msTur":{"sabit":"Constante","aralik":"Rango","kosullu":"Condicional"}};for(var k in T)PH[k]=T[k];var sayi=function(x){return String(x).replace(".",",")};PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};PH.msLos=function(h){return h.ms.los?"hasta § m/s con línea de visión".replace("§",sayi(h.ms.los)):"no acelera al verte"};})(typeof window!=="undefined"?window:globalThis);

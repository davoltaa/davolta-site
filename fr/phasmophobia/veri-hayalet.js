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

;(function(g){var PH=g.PH;var T={"kanitlar":[{"id":"emf","ad":"EMF niveau 5","kisa":"EMF 5","renk":"#ff5a4e","ekipman":"Lecteur EMF"},{"id":"dots","ad":"Projecteur D.O.T.S.","kisa":"D.O.T.S","renk":"#7bf04a","ekipman":"Projecteur D.O.T.S."},{"id":"uv","ad":"Ultraviolet (empreintes)","kisa":"UV","renk":"#b98bff","ekipman":"Lampe UV"},{"id":"orb","ad":"Orbe fantomatique","kisa":"Orbe","renk":"#ffd23f","ekipman":"Caméra vidéo"},{"id":"yazi","ad":"Écriture fantomatique","kisa":"Écriture","renk":"#4fc3ff","ekipman":"Livre d'écriture fantomatique"},{"id":"sb","ad":"Spirit Box","kisa":"Spirit Box","renk":"#ff9f43","ekipman":"Spirit Box"},{"id":"buz","ad":"Températures glaciales","kisa":"Froid","renk":"#9ff3ff","ekipman":"Thermomètre"}],"hayaletler":[{"id":"spirit","ad":"Esprit (Spirit)","koken":"Une âme errante","kanit":["emf","sb","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":180,"ozet":"Le fantôme le plus ordinaire. Sa seule différence : une faiblesse face à l'encens.","guclu":"Aucun pouvoir particulier.","zayif":"Ne peut pas chasser pendant 180 secondes après l'encens (90 s normalement).","ozellikler":["Hors chasse, l'encens protège 180 s ; un second encens pendant ce temps ne change rien.","Pendant une chasse, l'encens l'aveugle 5 s et lance la protection de 180 s.","Une chasse déclenchée par un objet maudit ignore l'encens."],"testler":["Utilisez l'encens et lancez un chrono : s'il chasse entre 90 et 180 s, ce n'est PAS un Esprit.","Allumer deux encens à 160–170 s d'intervalle est une fenêtre de test sûre."],"video":"KHwq7imT6mM","renk":"#9fe8ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"wraith","ad":"Spectre (Wraith)","koken":"Un spectre vengeur","kanit":["emf","sb","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Se téléporte près d'un joueur et ne marche jamais dans le sel.","guclu":"Peut se téléporter à moins de 3 m d'un joueur vivant au hasard.","zayif":"Laisse de l'EMF là où il se téléporte, donc facile à repérer.","ozellikler":["Ne se téléporte pas pendant une chasse, ni si la cible est morte ou dehors (camion compris).","Ne marche jamais dans le sel et ne laisse pas d'empreintes.","Le sel de niveau 3 ne le ralentit pas pendant une chasse."],"testler":["Relevé EMF près d'un joueur, loin de la pièce du fantôme → soupçon de Spectre.","Versez du sel dans une porte : si le fantôme passe et que le sel reste intact, c'est un Spectre."],"video":"ID0DE-5txIQ","renk":"#c9d3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"phantom","ad":"Fantôme (Phantom)","koken":"Une apparition","kanit":["sb","uv","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"À peine visible pendant les chasses ; le regarder fait perdre de la santé mentale.","guclu":"Le regarder fait chuter votre santé mentale rapidement.","zayif":"Disparaît quand on le prend en photo ; clignote très rarement pendant les chasses.","ozellikler":["Visible environ 12 % du temps pendant les chasses (31 % pour un fantôme normal). Clignote toutes les 1,1–2,0 s.","Chaque joueur qui entend son battement de cœur (10 m, ligne de vue) ajoute 0,5 % de perte de santé mentale par seconde à l'équipe.","Hors chasse, il marche vers un joueur au hasard, s'arrête à moins de 5 m et laisse de l'EMF."],"testler":["Clignotements espacés de plus d'1 seconde pendant une chasse → Fantôme (Phantom).","Prenez-le en photo quand il est visible : s'il disparaît aussitôt, c'est un Fantôme (Phantom)."],"video":"0-PzkYOusME","renk":"#e6e6ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"poltergeist","ad":"Poltergeist","koken":"Un esprit tapageur","kanit":["sb","uv","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Lance des objets ; peut en projeter plusieurs à la fois.","guclu":"Projette tous les objets proches d'un coup et fait baisser la santé mentale.","zayif":"Sans objets autour, son pouvoir ne sert à rien.","ozellikler":["Pouvoir d'explosion : chaque objet à portée coûte 2 % de santé mentale à tous ceux dans la pièce.","Lance un objet toutes les demi-secondes pendant une chasse (~2 par seconde, ~1 normalement).","Les objets qu'il lance volent bien plus fort que la normale.","Depuis Resonance (novembre 2026), il peut aussi toucher des objets au lieu de seulement les lancer."],"testler":["Rassemblez beaucoup d'objets : si plusieurs volent en même temps et que votre santé mentale baisse de 2 % chacun, c'est un Poltergeist.","Des objets qui volent sans arrêt pendant une chasse : signe fort."],"video":"HQqfvBgYdL4","renk":"#ffcf8a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"banshee","ad":"Banshee","koken":"Une femme qui gémit","kanit":["uv","orb","dots"],"av":[50],"avNot":"Santé mentale de sa cible : 50 %","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Choisit un seul joueur comme cible ; ignore la moyenne de l'équipe.","guclu":"Ne regarde que la santé mentale de sa cible ; passe à côté des autres joueurs.","zayif":"Pousse des cris uniques au micro parabolique.","ozellikler":["Toujours une femme.","Choisit une nouvelle cible si la sienne meurt, sort ou si une chasse commence sans cible.","1/3 de ses événements sont des chants ; toucher le chant coûte 15 % de santé mentale (10 % normalement).","Environ 1/3 de ses sons paranormaux sont son cri unique."],"testler":["Si vous entendez un cri au micro parabolique, c'est une Banshee.","Si pendant une chasse elle passe devant le joueur à côté pour en poursuivre un autre, c'est une Banshee.","Si le fantôme est un homme, ce n'est sûrement PAS une Banshee."],"video":"EPfT1v5pdGs","renk":"#ffb3d9","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"jinn","ad":"Djinn (Jinn)","koken":"Un génie","kanit":["emf","uv","buz"],"av":[50],"avNot":"50 %","hiz":["hizli","normal"],"hizNot":"2,5 m/s constants si le courant est allumé et que vous êtes à plus de 3 m","gorus":true,"tutsu":90,"ozet":"Courant allumé, il arrive très vite de loin.","guclu":"Courant allumé, il fonce sur une cible éloignée à 2,5 m/s.","zayif":"Coupez le disjoncteur : il perd sa vitesse et son pouvoir.","ozellikler":["Son pouvoir (courant allumé) : prend 25 % de santé mentale à un joueur dans sa pièce ou à moins de 3 m, et laisse de l'EMF sur le disjoncteur.","Ne coupe jamais le disjoncteur (il peut l'allumer).","À moins de 3 m, il revient à la vitesse normale et l'accélération en ligne de vue prend le relais."],"testler":["Courant allumé, s'il arrive très vite de loin pendant une chasse et ralentit en s'approchant, c'est un Djinn.","Santé mentale soudain en baisse de exactement 25 % → soupçon de Djinn.","Si le disjoncteur se coupe tout seul, ce n'est PAS un Djinn."],"video":"fLkiIBm-2ao","renk":"#ff8f5e","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"mare","ad":"Cauchemar (Mare)","koken":"Cauchemar","kanit":["sb","orb","yazi"],"av":[40,60],"avNot":"60 % si sa pièce est sombre, 40 % si la lumière est allumée","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Aime l'obscurité et éteint aussitôt les lumières que vous allumez.","guclu":"Chasse plus tôt (60 %) dans le noir.","zayif":"Chasse plus tard (40 %) dans une pièce éclairée.","ozellikler":["N'allume jamais la lumière.","Peut éteindre aussitôt une lumière que vous avez allumée s'il est proche (moins de 4 m, 1 chance sur 7).","Fait souvent éclater les ampoules lors des événements de lumière (5/9).","Lampes et interrupteurs muraux comptent comme lumières ; télévisions, ordinateurs et feux de camp non."],"testler":["Allumez une lumière : si elle s'éteint aussitôt avec le fantôme à proximité, c'est un Cauchemar.","S'il chasse à 60 % lumière allumée, ce n'est PAS un Cauchemar."],"video":"oAefsnKCr_k","renk":"#8f7bff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"revenant","ad":"Revenant","koken":"Celui qui revient","kanit":["orb","yazi","buz"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"1 m/s sans cible, 3 m/s quand il vous voit","gorus":false,"tutsu":90,"ozet":"Devient le fantôme le plus rapide du jeu quand il vous voit pendant une chasse.","guclu":"Fonce à 3 m/s dès qu'il voit sa cible.","zayif":"Très lent (1 m/s) sans cible ; se cacher est la meilleure défense.","ozellikler":["L'accélération est instantanée, pas progressive.","Ralentit vite quand il vous perd de vue (1 m/s en ~2,7 s).","Fouille dans un rayon de 4 m autour de l'endroit où il vous a vu en dernier.","Le sel de niveau 3 le ralentit à mi-vitesse pendant 2 s."],"testler":["S'il marche très lentement pendant une chasse et fonce d'un coup en vous voyant, c'est un Revenant."],"video":"IqK-2cISDOs","renk":"#9bd17b","ms":{"tur":"kosullu","v":[1,3],"los":null,"yazi":null}},{"id":"shade","ad":"Ombre (Shade)","koken":"Une silhouette sombre","kanit":["emf","yazi","buz"],"av":[35],"avNot":"35 % (ne chasse pas si un joueur est dans sa pièce)","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Un fantôme timide. Ne fait presque rien quand vous êtes près.","guclu":"Se cache quand un joueur est dans sa pièce, ce qui complique la recherche de preuves.","zayif":"Chasse tard (35 %) ; ne lance pas de chasse si quelqu'un est dans sa pièce.","ozellikler":["Avec un joueur dans sa pièce : ni portes, ni lumières, ni objets, ni événements, ni disjoncteur, ni écriture.","Invisible dans la plupart de ses événements ; s'il apparaît, c'est souvent sous forme d'ombre.","Ne fait jamais l'événement de chant. N'écrit que quand la pièce est vide."],"testler":["Si l'activité s'arrête complètement quand vous entrez dans la pièce, c'est une Ombre.","S'il a chassé au-dessus de 35 %, ce n'est PAS une Ombre."],"video":"CMOvdznzsG0","renk":"#7d8597","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"demon","ad":"Démon (Demon)","koken":"Un être infernal","kanit":["uv","yazi","buz"],"av":[70],"avNot":"70 % (avec son pouvoir, à toute santé mentale)","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":60,"ozet":"Le fantôme le plus agressif : chasse tôt et souvent.","guclu":"Avec son pouvoir, il peut lancer une chasse quelle que soit la santé mentale.","zayif":"L'encens ne le bloque que 60 s, mais la portée du crucifix est plus grande.","ozellikler":["Délai entre deux chasses : 20 s (25 normalement).","Portée du crucifix ×1,5 : 4,5 / 6 / 7,5 m.","Hors chasse, l'encens protège 60 s."],"testler":["S'il a chassé 60–90 s après l'encens, c'est très probablement un Démon.","Nouvelle chasse 20–25 s après la fin de la précédente → Démon.","Si un crucifix a brûlé à une distance plus grande que la normale, c'est un Démon."],"video":"nuVUR0CL1HI","renk":"#ff4a4a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yurei","ad":"Yurei","koken":"Un esprit japonais","kanit":["orb","buz","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Claque les portes et fait baisser la santé mentale de ceux qui sont proches.","guclu":"Son pouvoir : claque la porte de sa pièce et tout le monde à moins de 7,5 m perd 15 % de santé mentale.","zayif":"Ne quitte pas sa pièce pendant 90 s après l'encens.","ozellikler":["Son pouvoir ne marche qu'avec une porte ouverte ; porte fermée, rien ne se passe.","Après l'encens, il n'erre pas, retourne dans sa pièce et ne montre pas de D.O.T.S.","Depuis Resonance (novembre 2026), il peut ouvrir et fermer des portes pendant les chasses et les bouge plus vite."],"testler":["Si une porte a claqué et que votre santé mentale a baissé de 15 %, c'est un Yurei.","Utilisez l'encens dans sa pièce : s'il ne sort pas pendant 90 s, c'est un Yurei."],"video":"ZnDfXsr-oEg","renk":"#d0f0ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"oni","ad":"Oni","koken":"Un démon japonais","kanit":["emf","buz","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Très actif et très visible pendant les chasses.","guclu":"Devient bien plus actif avec des joueurs à proximité.","zayif":"Facile à repérer car très visible pendant les chasses.","ozellikler":["S'il vous touche lors d'un événement : 20 % de santé mentale (10 % normalement).","Ne fait jamais l'événement de brume ni celui de « l'airball ».","Visible environ 64 % du temps pendant les chasses (31 % normalement)."],"testler":["Perte de 20 % après un contact lors d'un événement → Oni.","S'il est visible presque en permanence pendant une chasse, c'est un Oni.","Si vous avez vu un événement de brume/fumée, ce n'est PAS un Oni."],"video":"B70sTBvtxNM","renk":"#ff6b3d","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yokai","ad":"Yokai","koken":"Un esprit japonais","kanit":["sb","orb","dots"],"av":[50,80],"avNot":"80 % si on parle dans sa pièce, 50 % en silence","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Parler l'énerve, mais il entend mal pendant les chasses.","guclu":"Peut chasser très tôt (80 %) quand on parle dans sa pièce.","zayif":"Pendant les chasses, il n'entend les voix et l'électronique qu'à moins de 2,5 m.","ozellikler":["Son activité augmente quand quelqu'un parle dans sa pièce.","Réagit à la boîte à musique à 2,5 m et la casse à 0,5 m."],"testler":["S'il a chassé au-dessus de 75 % après que vous avez parlé dans sa pièce, c'est un Yokai.","S'il ne vous trouve pas pendant une chasse alors que vous parlez à côté, c'est un Yokai."],"video":"VV_WLBGfAPA","renk":"#c5ff7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"hantu","ad":"Hantu","koken":"Un fantôme malais","kanit":["uv","orb","buz"],"zorunlu":"buz","av":[50],"avNot":"50 %","hiz":["yavas","normal","hizli"],"hizNot":"Rapide au froid (2,7), lent au chaud (1,4)","gorus":false,"tutsu":90,"ozet":"Plus rapide dans les pièces froides, plus lent dans les pièces chaudes.","guclu":"Se déplace très vite dans les pièces froides.","zayif":"Lent dans les pièces chaudes ; gardez le courant allumé.","ozellikler":["Vitesse selon la température de la pièce : ≥15 °C 1,4 · 12–15 1,75 · 9–12 2,1 · 6–9 2,3 · 3–6 2,4 · 0–3 2,5 · ≤0 2,7 m/s.","Pas d'accélération en ligne de vue.","Utilise plus souvent le disjoncteur et ne fait que le COUPER.","Courant coupé, il souffle un air glacé pendant les chasses.","En Cauchemar/Folie, il conserve toujours la preuve Températures glaciales."],"testler":["Si, courant coupé, vous voyez un souffle glacé pendant une chasse, c'est un Hantu.","Si sa vitesse change d'une pièce à l'autre, c'est un Hantu."],"video":"_0N5fE0mKgw","renk":"#a6f0ff","ms":{"tur":"aralik","v":[1.4,2.7],"los":null,"yazi":null}},{"id":"goryo","ad":"Goryo","koken":"Un esprit vengeur","kanit":["emf","uv","dots"],"zorunlu":"dots","av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Quitte rarement sa pièce ; n'apparaît au D.O.T.S. que quand la pièce est vide.","guclu":"Ne s'éloigne pas de sa pièce, donc le D.O.T.S. est difficile à capter.","zayif":"Facile à localiser car il reste toujours dans la même pièce.","ozellikler":["Sa pièce favorite ne change jamais. Depuis Resonance, même le vœu de santé mentale de la Patte de singe ne la change pas.","Le D.O.T.S. n'apparaît que dans sa pièce favorite, sans personne dedans.","En Cauchemar/Folie, il conserve toujours la preuve D.O.T.S."],"testler":["Si vous ne voyez le D.O.T.S. qu'à la caméra, pièce vide, c'est un Goryo.","Si le D.O.T.S. a été vu avec quelqu'un dans la pièce, ce n'est PAS un Goryo."],"video":"GJX20slxcJI","renk":"#ffd6a5","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"myling","ad":"Myling","koken":"Un esprit d'enfant scandinave","kanit":["emf","uv","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Très silencieux pendant les chasses, très bruyant en dehors.","guclu":"Ses pas pendant les chasses ne s'entendent qu'à moins de 12 m (20 m normalement).","zayif":"Émet souvent des sons paranormaux au micro parabolique.","ozellikler":["Sons paranormaux toutes les 64–127 s (80–127 normalement)."],"testler":["Si l'électronique grésille pendant une chasse mais que vous n'entendez pas de pas, c'est un Myling.","Si deux sons paranormaux arrivent à moins de 80 s d'écart, c'est un Myling."],"video":"5ljMOWvl2GM","renk":"#b5e3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"onryo","ad":"Onryo","koken":"Un esprit rancunier","kanit":["sb","orb","buz"],"av":[40,60],"avNot":"60 % (40 % si une flamme est allumée à proximité) ; à toute santé mentale à la 3e flamme","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Craint le feu ; lance une chasse toutes les 3 flammes qu'il éteint.","guclu":"Chasse quelle que soit la santé mentale à chaque troisième flamme éteinte.","zayif":"Une chasse qu'il lance est annulée si une flamme est allumée à moins de 4 m.","ozellikler":["Éteint les flammes à moins de 5 m ; le fait plus souvent à mesure que des joueurs meurent.","La vérification de la flamme a lieu avant celle du crucifix.","N'allume jamais de feu."],"testler":["Si à faible santé mentale des bougies/feux s'éteignent au lieu d'une chasse, c'est un Onryo.","Chasse juste après l'extinction de la troisième flamme → Onryo."],"video":"NGttbfSnfnc","renk":"#ff9a7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"twins","ad":"Les Jumeaux (The Twins)","koken":"Les jumeaux","kanit":["emf","sb","buz"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"1,5 ou 1,9 m/s à chaque chasse","gorus":true,"tutsu":90,"ozet":"Comme deux fantômes : interagit à deux endroits en même temps.","guclu":"Peut faire une seconde interaction à distance pour vous embrouiller.","zayif":"Se trahit quand deux interactions arrivent à 1–2 s d'écart.","ozellikler":["3/10 de ses interactions viennent de loin avec 1–2 s de décalage.","Chaque chasse commence soit lente (1,5), soit rapide (1,9)."],"testler":["Porte/objet qui bouge à deux endroits différents à 1–2 s d'écart → Jumeaux.","Si sa vitesse change d'une chasse à l'autre, ce sont les Jumeaux."],"video":"MwPeQBtExjw","renk":"#ffe08a","ms":{"tur":"kosullu","v":[1.5,1.9],"los":3.01,"yazi":null}},{"id":"raiju","ad":"Raiju","koken":"Une bête du tonnerre","kanit":["emf","orb","dots"],"av":[50,65],"avNot":"65 % si de l'électronique allumée est à proximité","hiz":["hizli","normal"],"hizNot":"2,5 m/s constants près de l'électronique","gorus":true,"tutsu":90,"ozet":"Se nourrit d'électronique et accélère près des appareils allumés.","guclu":"Chasse vite et tôt près de l'électronique allumée.","zayif":"Se comporte comme un fantôme normal quand l'électronique est loin.","ozellikler":["Portée de l'électronique : petite carte 6 m, moyenne 8 m, grande 10 m.","Perturbe l'électronique à 15 m (10 m normalement). Son battement de cœur s'entend à 15 m.","Ne comptent pas comme électronique : thermomètre 1, UV 2, appareil photo 1, feu de camp, briquet, crucifix, sel, encens, médicaments, trépied."],"testler":["Les appareils grésillent dès 15 m pendant une chasse → Raiju.","S'il court vite et à vitesse constante près de l'électronique, c'est un Raiju."],"video":"_NkNUq54k5g","renk":"#ffe94a","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"obake","ad":"Obake","koken":"Un métamorphe","kanit":["emf","orb","uv"],"zorunlu":"uv","av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 m/s, accélère en vous voyant","gorus":true,"tutsu":90,"ozet":"Laisse des empreintes de main à six doigts et change de forme pendant les chasses.","guclu":"Laisse moins d'empreintes et elles s'effacent vite.","zayif":"Laisse parfois d'étranges empreintes à six doigts.","ozellikler":["Environ 1/6 de ses empreintes sont étranges : main à six doigts, ou 2 ou 5 bouts de doigts.","À certains clignotements d'une chasse, il prend le modèle d'un autre fantôme.","Hors chasse, ~1/4 de ses pas sont silencieux et ne laissent pas de trace dans le sel.","En Cauchemar/Folie, il conserve toujours la preuve UV."],"testler":["Si vous avez vu une empreinte de main à six doigts, c'est forcément un Obake.","Si l'apparence du fantôme a changé un instant pendant une chasse, c'est un Obake."],"video":"AzMpyyuoQK0","renk":"#ffc2e0","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"mimic","ad":"Le Mimic","koken":"Un imitateur","kanit":["sb","uv","buz"],"ekstra":"orb","av":[10,35,40,50,60,65,70,74,80],"avNot":"Selon le fantôme imité","hiz":["yavas","normal","hizli"],"hizNot":"Selon le fantôme imité","gorus":true,"tutsu":90,"ozet":"Imite les autres fantômes ; laisse toujours des orbes fantomatiques.","guclu":"Copie le comportement d'un autre fantôme toutes les 30–120 s.","zayif":"Les orbes ne sont pas sa vraie preuve, mais ils apparaissent toujours : ils le trahissent.","ozellikler":["Les orbes apparaissent toujours (comme une 4e preuve). L'orbe reste même avec moins de preuves.","Utilise la durée d'encens, la portée du crucifix et le seuil de chasse du fantôme copié.","S'il est un homme, il n'imite ni la Banshee ni la Dayan."],"testler":["Spirit Box + UV + Températures glaciales + ORBE → forcément le Mimic.","En Cauchemar, si vous voyez 1 preuve + des orbes, pensez au Mimic."],"video":"KHVUP_HrPBM","renk":"#c0a0ff","ms":{"tur":"kosullu","v":[0.4,3.71],"los":3.71,"yazi":"0,4–3,71 m/s (selon l'imitation)"}},{"id":"moroi","ad":"Moroï (Moroi)","koken":"Un esprit vampire roumain","kanit":["sb","yazi","buz"],"zorunlu":"sb","av":[50],"avNot":"50 %","hiz":["yavas","normal","hizli"],"hizNot":"Accélère quand la santé mentale de l'équipe baisse (1,5 → 2,25 m/s)","gorus":true,"tutsu":90,"ozet":"Maudit, accélère quand la santé mentale baisse ; faible face à l'encens.","guclu":"Maudit celui qui obtient une réponse à la Spirit Box : sa santé mentale baisse deux fois plus vite.","zayif":"L'encens l'arrête 7 s pendant une chasse (5 normalement).","ozellikler":["Un joueur maudit perd de la santé mentale même dans une pièce éclairée. Les médicaments lèvent la malédiction.","Vitesse : 1,5 à 45 %+ de santé mentale ; un peu plus rapide tous les 5 % perdus, 2,25 m/s sous 5 % (~3,7 en ligne de vue).","En Cauchemar/Folie, il conserve toujours la preuve Spirit Box."],"testler":["Si l'encens l'a arrêté plus de 7 s pendant une chasse, c'est un Moroï.","Si les chasses deviennent plus rapides quand la santé mentale baisse, c'est un Moroï."],"video":"x-Ot77XIuAg","renk":"#c45cff","ms":{"tur":"aralik","v":[1.5,2.25],"los":3.71,"yazi":null}},{"id":"deogen","ad":"Deogen","koken":"Celui qui voit tout","kanit":["sb","yazi","dots"],"zorunlu":"sb","av":[40],"avNot":"40 %","hiz":["hizli","yavas"],"hizNot":"3 m/s de loin, 0,4 m/s de près","gorus":false,"tutsu":90,"ozet":"Sait toujours où vous êtes, mais ralentit beaucoup en s'approchant.","guclu":"Pendant les chasses, il sait toujours où est le joueur le plus proche ; se cacher ne sert à rien.","zayif":"Ralentit beaucoup en approchant ; vous pouvez tourner autour pour lui échapper.","ozellikler":["Vitesse selon la distance : >5,3 m 3,0 · ~5 m 2,4 · ~4 m 1,2 · ~3 m 0,6 · \u003c2,4 m 0,4 m/s.","Peut répondre à la Spirit Box par une respiration lourde à moins d'1 m (1/3).","En Cauchemar/Folie, il conserve toujours la preuve Spirit Box."],"testler":["Si une respiration lourde et rauque sort de la Spirit Box, c'est un Deogen.","S'il va droit à votre cachette pendant une chasse et ralentit juste à côté de vous, c'est un Deogen."],"video":"zCpJdmUJeOw","renk":"#ff7070","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}},{"id":"thaye","ad":"Thayé (Thaye)","koken":"Un esprit qui vieillit","kanit":["orb","yazi","dots"],"av":[14,74],"avNot":"74 % jeune, descend jusqu'à 14 % en vieillissant","hiz":["hizli","normal","yavas"],"hizNot":"2,75 m/s jeune, 1 m/s en vieillissant","gorus":false,"tutsu":90,"ozet":"Très actif et rapide au début, il vieillit et ralentit à mesure que vous restez près de lui.","guclu":"Très rapide au début et chasse très tôt.","zayif":"Vieillit tant que vous restez près de lui : ralentit et chasse rarement.","ozellikler":["Vieillit toutes les 60–120 s tant qu'un joueur est à moins de 3 m (jusqu'à 10 fois).","Chaque âge baisse le seuil de chasse de 6 % et la vitesse de 0,175 m/s. Pas d'accélération en ligne de vue.","L'âge qu'il donne à la Ouija augmente en vieillissant."],"testler":["Si la première chasse est très rapide et les suivantes de plus en plus lentes, c'est un Thayé.","Demandez deux fois son âge à la Ouija : s'il a augmenté, c'est un Thayé."],"video":"wndazFO_zV0","renk":"#e8d9a8","ms":{"tur":"aralik","v":[1,2.75],"los":null,"yazi":null}},{"id":"gallu","ad":"Gallu","koken":"Un démon sumérien","kanit":["emf","uv","sb"],"av":[40,50,60],"avNot":"Enragé 60 %, normal 50 %, fatigué 40 %","hiz":["hizli","normal","yavas"],"hizNot":"Enragé 1,955 · normal 1,7 · fatigué 1,36 m/s","gorus":true,"tutsu":90,"ozet":"Les objets de protection le mettent en rage ; quand la rage retombe, il se fatigue.","guclu":"Le sel, l'encens ou un crucifix le mettent en rage : il accélère et chasse tôt.","zayif":"Après une chasse enragée, il se fatigue : lent et chasse tard.","ozellikler":["Il a trois états : normal → (objet utilisé) enragé → (fin de chasse) fatigué → (objet utilisé) normal.","Portée du crucifix très courte s'il est enragé : 1 / 2 / 3 m ; longue s'il est fatigué : 4 / 5 / 6 m.","L'encens l'arrête pendant une chasse 4 / 5 / 6 s (enragé / normal / fatigué).","Enragé, il marche dans le sel sans le déranger."],"testler":["Si le fantôme a traversé le sel sans le déranger, c'est un Gallu (ou un Spectre).","Si un crucifix n'a pas brûlé même tout près, c'est un Gallu."],"video":"b6D6ZDEHIlQ","renk":"#ff5d5d","ms":{"tur":"kosullu","v":[1.36,1.7,1.955],"los":3.23,"yazi":null}},{"id":"dayan","ad":"Dayan","koken":"Une sorcière","kanit":["emf","orb","sb"],"av":[45,50,65],"avNot":"65 % si le joueur le plus proche à moins de 10 m bouge, 45 % s'il est immobile","hiz":["hizli","yavas","normal"],"hizNot":"2,25 si vous bougez, 1,2 m/s si vous restez immobile","gorus":true,"tutsu":90,"ozet":"Accélère si vous bougez, ralentit si vous restez figé.","guclu":"Chasse vite et tôt si un joueur proche bouge.","zayif":"Ralentit beaucoup si vous ne bougez pas du tout.","ozellikler":["Ne regarde que le joueur le plus proche (même à travers murs et étages).","Bouger = appuyer sur une touche de marche ; même marcher contre un mur compte.","Toujours une femme."],"testler":["Arrêtez-vous et ne bougez plus pendant une chasse : si le fantôme ralentit nettement, c'est une Dayan.","Si le fantôme est un homme, ce n'est sûrement PAS une Dayan."],"video":"lo9QZfUVNk4","renk":"#ff9ad5","ms":{"tur":"kosullu","v":[1.2,1.7,2.25],"los":2.81,"yazi":null}},{"id":"obambo","ad":"Obambo","koken":"Un esprit d'Afrique centrale","kanit":["yazi","uv","dots"],"av":[10,65],"avNot":"Calme 10 %, agressif 65 %","hiz":["yavas","hizli"],"hizNot":"Calme 1,445 · agressif 1,955 m/s","gorus":true,"tutsu":90,"ozet":"Alterne entre un état calme et un état agressif toutes les 2 minutes.","guclu":"En état agressif, il chasse très tôt et très vite.","zayif":"En état calme, il ne chasse presque jamais (10 %).","ozellikler":["Calme les 60 premières secondes après l'ouverture de la porte, puis change d'état toutes les 120 s.","Les chasses agressives sont 20 % plus courtes.","S'il change d'état en pleine chasse, sa vitesse change aussi."],"testler":["Si l'activité monte et descend par vagues de 2 minutes, c'est un Obambo.","Si sa vitesse change d'un coup en pleine chasse, c'est un Obambo."],"video":"z_Re-5a6lsw","renk":"#7ae0b0","ms":{"tur":"kosullu","v":[1.445,1.955],"los":3.23,"yazi":null}},{"id":"aswang","ad":"Aswang","koken":"Un monstre philippin","kanit":["buz","yazi","dots"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"Démarre à 1,53 m/s, accélération en ligne de vue la plus rapide","gorus":true,"tutsu":90,"ozet":"Démarre lentement, mais a l'accélération en ligne de vue la plus rapide du jeu.","guclu":"En ligne de vue, accélère plus vite que tous les autres (vitesse max en ~8,7 s).","zayif":"Ne peut pas tuer un joueur caché dans un casier/placard : la chasse se termine.","ozellikler":["Vitesse max ~2,52 m/s. Ralentit très progressivement après vous avoir perdu de vue (~65 s).","Se souvient du joueur trouvé dans un casier ; va droit sur lui à la chasse suivante."],"testler":["Si vous vous êtes caché dans un casier et que la chasse s'est arrêtée d'un coup, c'est un Aswang.","Si la chasse suivante va droit sur le même joueur, c'est un Aswang."],"video":"d6ASwOk-tIs","renk":"#d96b6b","ms":{"tur":"sabit","v":[1.53],"los":2.53,"yazi":null}},{"id":"kormos","ad":"Kormos","koken":"Un chasseur de sons","kanit":["orb","sb","uv"],"av":[50,70],"avNot":"70 % si quelqu'un court dans sa pièce","hiz":["normal","hizli"],"hizNot":"1,7 m/s ; monte de 2,2 à 3,65 en suivant un son","gorus":true,"tutsu":90,"ozet":"Entend les pas de très loin pendant les chasses ; cible le joueur qui court.","guclu":"Il entend la course à 30 m, la marche à 15 m et l'accroupi à 10 m (même étage).","zayif":"Ne voit qu'à 5 m ; a du mal à atteindre ceux qui restent silencieux.","ozellikler":["Cible d'abord ceux qui courent, puis ceux qui marchent, puis ceux qui sont accroupis.","Tue au contact : n'importe qui à moins de 0,5 m.","Ne fait que des événements de chant, de lumière et d'apparition dans la pièce."],"testler":["Si pendant une chasse il fonce sur un joueur qui court au loin plutôt que sur celui qui marche à côté, c'est un Kormos.","S'il chasse à 70 % quand vous courez dans sa pièce, c'est un Kormos."],"video":"AVukP0nnyzo","renk":"#8fd3ff","ms":{"tur":"kosullu","v":[1.7,2.21],"los":3.65,"yazi":null}},{"id":"deildegast","ad":"Deildegast","koken":"Un fantôme norvégien des frontières","kanit":["emf","yazi","dots"],"av":[50],"avNot":"50 %","hiz":["hizli","normal","yavas"],"hizNot":"Démarre à 3 m/s, perd 0,1 par objet utilisé (minimum 0,4)","gorus":false,"tutsu":90,"ozet":"Moins la maison a été touchée, plus il est rapide. Il ralentit à mesure que vous utilisez des choses.","guclu":"Sa première chasse est très rapide (3 m/s).","zayif":"Ralentit à mesure que l'équipe utilise des objets (interrupteurs, robinets, disjoncteur...).","ozellikler":["Chaque objet DIFFÉRENT utilisé baisse sa vitesse de 0,1 (minimum 0,4 m/s à 26 objets).","Les portes, l'équipement et les objets maudits ne comptent pas. La vitesse revient à 3 à la fin d'une chasse ou si un crucifix l'arrête.","Touche rarement aux portes et aux interrupteurs (10 %)."],"testler":["Si la première chasse est très rapide et qu'il ralentit après l'usage des lumières et robinets, c'est un Deildegast."],"video":"","renk":"#b0c4ff","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}}],"msTur":{"sabit":"Constante","aralik":"Plage","kosullu":"Conditionnelle"}};for(var k in T)PH[k]=T[k];var sayi=function(x){return String(x).replace(".",",")};PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};PH.msLos=function(h){return h.ms.los?"jusqu'à § m/s en ligne de vue".replace("§",sayi(h.ms.los)):"pas d'accélération en ligne de vue"};})(typeof window!=="undefined"?window:globalThis);

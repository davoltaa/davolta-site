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

;(function(g){var PH=g.PH;var T={"kanitlar":[{"id":"emf","ad":"EMFレベル5","kisa":"EMF5","renk":"#ff5a4e","ekipman":"EMFリーダー"},{"id":"dots","ad":"D.O.T.S.プロジェクター","kisa":"D.O.T.S","renk":"#7bf04a","ekipman":"D.O.T.S.プロジェクター"},{"id":"uv","ad":"紫外線（指紋）","kisa":"紫外線","renk":"#b98bff","ekipman":"UVライト"},{"id":"orb","ad":"ゴーストオーブ","kisa":"オーブ","renk":"#ffd23f","ekipman":"ビデオカメラ"},{"id":"yazi","ad":"ゴーストライティング","kisa":"ライティング","renk":"#4fc3ff","ekipman":"ゴーストライティングブック"},{"id":"sb","ad":"スピリットボックス","kisa":"スピリットボックス","renk":"#ff9f43","ekipman":"スピリットボックス"},{"id":"buz","ad":"氷点下の温度","kisa":"氷点下","renk":"#9ff3ff","ekipman":"温度計"}],"hayaletler":[{"id":"spirit","ad":"スピリット (Spirit)","koken":"さまよう魂","kanit":["emf","sb","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":180,"ozet":"最も平凡なゴースト。唯一の違いは浄化香に弱いこと。","guclu":"特別な能力はない。","zayif":"浄化香を焚かれると180秒間ハントできない（通常は90秒）。","ozellikler":["ハント外では浄化香の効果は180秒。その間に2本目を焚いても変化なし。","ハント中に浄化香を焚くと5秒間目くらましになり、180秒の効果が始まる。","呪物で始まったハントには浄化香が効かない。"],"testler":["浄化香を焚いてストップウォッチを開始：90〜180秒の間にハントしたらスピリットではない。","160〜170秒間隔で浄化香を2回焚くのが安全なテスト方法。"],"video":"KHwq7imT6mM","renk":"#9fe8ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"wraith","ad":"レイス (Wraith)","koken":"復讐の亡霊","kanit":["emf","sb","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"プレイヤーの近くにテレポートし、塩を絶対に踏まない。","guclu":"ランダムな生存プレイヤーの3 m以内にテレポートできる。","zayif":"テレポート先にEMFを残すので見つけやすい。","ozellikler":["ハント中、またはターゲットが死亡・屋外（トラック含む）の場合はテレポートしない。","まいた塩を絶対に踏まず、足跡を残さない。","ティア3の塩でもハント中に減速しない。"],"testler":["ゴースト部屋から離れたプレイヤーのそばでEMF反応 → レイスの疑い。","ドア前に塩をまく：ゴーストが通っても塩が無事ならレイス。"],"video":"ID0DE-5txIQ","renk":"#c9d3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"phantom","ad":"ファントム (Phantom)","koken":"幻影","kanit":["sb","uv","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"ハント中ほとんど見えず、見ると正気度が減る。","guclu":"見ていると正気度が急速に下がる。","zayif":"写真を撮ると消える。ハント中の点滅がとても少ない。","ozellikler":["ハント中に見える時間は約12%（通常のゴーストは31%）。点滅間隔は1.1〜2.0秒。","心音が聞こえるプレイヤー（10 m、視線が通る）1人ごとに、チームの正気度が毎秒0.5%余分に減る。","ハント外ではランダムなプレイヤーへ歩き、5 m以内で止まってEMFを残す。"],"testler":["ハント中の点滅間隔が1秒より長い → ファントム。","見えている間に写真を撮る：すぐ消えたらファントム。"],"video":"0-PzkYOusME","renk":"#e6e6ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"poltergeist","ad":"ポルターガイスト (Poltergeist)","koken":"騒がしい霊","kanit":["sb","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"物を投げる。複数の物を同時に飛ばせる。","guclu":"周囲の物を一度にすべて投げ、正気度を下げる。","zayif":"周りに物がないと能力が役に立たない。","ozellikler":["爆発能力：範囲内の物1個ごとに、部屋にいる全員の正気度が2%減る。","ハント中は0.5秒ごとに物を投げる（毎秒約2個、通常は約1個）。","投げた物が通常よりずっと強く飛ぶ。","Resonance（2026年11月）以降、投げるだけでなく物に触れることもある。"],"testler":["物をたくさん集める：複数が同時に飛び、1個ごとに正気度が2%減ったらポルターガイスト。","ハント中に物が飛び続けるなら有力なサイン。"],"video":"HQqfvBgYdL4","renk":"#ffcf8a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"banshee","ad":"バンシー (Banshee)","koken":"泣き叫ぶ女","kanit":["uv","orb","dots"],"av":[50],"avNot":"ターゲット本人の正気度50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"プレイヤー1人をターゲットに選び、チーム平均は見ない。","guclu":"ターゲットの正気度だけを見て、他のプレイヤーは素通りする。","zayif":"パラボラマイクで独特の悲鳴を上げる。","ozellikler":["必ず女性。","ターゲットが死亡・退出したり、ターゲット不在でハントが始まると新しいターゲットを選ぶ。","イベントの1/3は歌。歌に触れると正気度15%減（通常10%）。","超常音の約1/3が独特の悲鳴。"],"testler":["パラボラマイクで悲鳴が聞こえたらバンシー。","ハント中、近くのプレイヤーを素通りして別の人を追うならバンシー。","ゴーストが男性なら絶対にバンシーではない。"],"video":"EPfT1v5pdGs","renk":"#ffb3d9","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"jinn","ad":"ジン (Jinn)","koken":"魔神","kanit":["emf","uv","buz"],"av":[50],"avNot":"50%","hiz":["hizli","normal"],"hizNot":"電源オンかつ3 mより遠いと一定2.5 m/s","gorus":true,"tutsu":90,"ozet":"電源がオンだと遠くからとても速く来る。","guclu":"電源オンだと遠くのターゲットへ2.5 m/sで突進する。","zayif":"ブレーカーを落とすと速度も能力も失う。","ozellikler":["能力（電源オン時）：部屋内または3 m以内のプレイヤーから正気度25%を奪い、ブレーカーにEMFを残す。","ブレーカーを絶対に落とさない（入れることはある）。","3 m以内に入ると通常速度に戻り、視認加速が始まる。"],"testler":["電源オンのハントで遠くから速く来て、近づくと遅くなるならジン。","正気度が突然ちょうど25%減った → ジンの疑い。","ブレーカーが勝手に落ちたらジンではない。"],"video":"fLkiIBm-2ao","renk":"#ff8f5e","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"mare","ad":"メアー (Mare)","koken":"ナイトメア","kanit":["sb","orb","yazi"],"av":[40,60],"avNot":"部屋が暗いと60%、明かりがついていると40%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"暗闇を好み、点けた明かりをすぐ消す。","guclu":"暗いと早め（60%）にハントする。","zayif":"明るい部屋では遅め（40%）にハントする。","ozellikler":["明かりを絶対に点けない。","近くにいると、点けた明かりをすぐ消すことがある（4 m以内、1/7の確率）。","ライトイベントで電球を割ることが多い（5/9）。","ランプと壁のスイッチは明かりに数える。テレビ、パソコン、焚き火は数えない。"],"testler":["明かりを点ける：ゴーストが近くにいてすぐ消えたらメアー。","明かりがついているのに60%でハントしたらメアーではない。"],"video":"oAefsnKCr_k","renk":"#8f7bff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"revenant","ad":"レヴナント (Revenant)","koken":"蘇りし者","kanit":["orb","yazi","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"ターゲットなしで1 m/s、見つけると3 m/s","gorus":false,"tutsu":90,"ozet":"ハント中にプレイヤーを見つけるとゲーム最速のゴーストになる。","guclu":"ターゲットを見た瞬間に3 m/sで走る。","zayif":"ターゲットがいないと非常に遅い（1 m/s）。隠れるのが一番の防御。","ozellikler":["加速は徐々にではなく一瞬で起こる。","見失うとすぐに減速する（約2.7秒で1 m/s）。","最後に見た場所の半径4 mを探す。","ティア3の塩で2秒間半分の速度になる。"],"testler":["ハント中とても遅く歩き、プレイヤーを見ると急に走り出すならレヴナント。"],"video":"IqK-2cISDOs","renk":"#9bd17b","ms":{"tur":"kosullu","v":[1,3],"los":null,"yazi":null}},{"id":"shade","ad":"シェード (Shade)","koken":"影","kanit":["emf","yazi","buz"],"av":[35],"avNot":"35%（部屋にプレイヤーがいるとハントしない）","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"恥ずかしがり屋のゴースト。近くにいるとほとんど何もしない。","guclu":"部屋にプレイヤーがいると隠れ、証拠集めを難しくする。","zayif":"ハントが遅い（35%）。部屋に誰かいるとハントを始めない。","ozellikler":["部屋にプレイヤーがいると、ドア・照明・物・イベント・ブレーカー・ライティングを一切しない。","ほとんどのイベントで姿が見えない。見えるときは大抵影の姿。","歌うイベントをしない。ライティングは部屋が空のときだけ。"],"testler":["部屋に入ると活動が完全に止まるならシェード。","35%より上でハントしたらシェードではない。"],"video":"CMOvdznzsG0","renk":"#7d8597","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"demon","ad":"デーモン (Demon)","koken":"悪鬼","kanit":["uv","yazi","buz"],"av":[70],"avNot":"70%（能力ならどの正気度でも）","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":60,"ozet":"最も攻撃的なゴースト：早く、頻繁にハントする。","guclu":"能力で正気度に関係なくハントを始められる。","zayif":"浄化香の効果は60秒だけだが、十字架の範囲が広い。","ozellikler":["ハント間の待ち時間20秒（通常25秒）。","十字架の範囲1.5倍：4.5 / 6 / 7.5 m。","ハント外では浄化香の効果は60秒。"],"testler":["浄化香から60〜90秒後にハントしたらデーモンの可能性大。","前のハント終了から20〜25秒後に次のハント → デーモン。","十字架が通常より遠い距離で燃えたらデーモン。"],"video":"nuVUR0CL1HI","renk":"#ff4a4a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yurei","ad":"幽霊 (Yurei)","koken":"日本の霊","kanit":["orb","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"ドアを激しく閉めて近くの人の正気度を下げる。","guclu":"能力：部屋のドアを激しく閉め、7.5 m以内の全員が正気度15%を失う。","zayif":"浄化香を焚かれると90秒間部屋から出ない。","ozellikler":["能力は開いたドアにしか効かない。ドアが閉まっていれば何も起きない。","浄化香の後はうろつかず部屋に戻り、D.O.T.S.に映らない。","Resonance（2026年11月）以降、ハント中にドアを開け閉めでき、動かすのも速くなった。"],"testler":["ドアが激しく閉まって正気度が15%下がったら幽霊。","部屋で浄化香を焚く：90秒出てこなければ幽霊。"],"video":"ZnDfXsr-oEg","renk":"#d0f0ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"oni","ad":"鬼 (Oni)","koken":"日本の鬼","kanit":["emf","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"とても活発で、ハント中によく見える。","guclu":"近くにプレイヤーがいるとずっと活発になる。","zayif":"ハント中によく見えるので気づきやすい。","ozellikler":["イベントで触られると正気度20%減（通常10%）。","霧のイベントもエアボールのイベントもしない。","ハント中に見える時間は約64%（通常31%）。"],"testler":["イベントで触られた後に20%減 → 鬼。","ハント中ほぼずっと見えているなら鬼。","霧/煙のイベントを見たら鬼ではない。"],"video":"B70sTBvtxNM","renk":"#ff6b3d","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yokai","ad":"妖怪 (Yokai)","koken":"日本の物の怪","kanit":["sb","orb","dots"],"av":[50,80],"avNot":"部屋で話すと80%、静かなら50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"話し声に怒るが、ハント中は耳が悪い。","guclu":"部屋で話すととても早く（80%）ハントすることがある。","zayif":"ハント中は2.5 m以内の声と電子機器しか聞こえない。","ozellikler":["部屋で誰かが話すと活動が増える。","オルゴールに2.5 mで反応し、0.5 mで壊す。"],"testler":["部屋で話した後に75%より上でハントしたら妖怪。","ハント中、すぐ隣で話しても見つけられないなら妖怪。"],"video":"VV_WLBGfAPA","renk":"#c5ff7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"hantu","ad":"ハントゥ (Hantu)","koken":"マレーの霊","kanit":["uv","orb","buz"],"zorunlu":"buz","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"寒いと速い（2.7）、暖かいと遅い（1.4）","gorus":false,"tutsu":90,"ozet":"寒い部屋では速く、暖かい部屋では遅い。","guclu":"寒い部屋ではとても速く動く。","zayif":"暖かい部屋では遅い。電源を入れたままにしよう。","ozellikler":["速度は部屋の温度次第：15°C以上 1.4 · 12–15 1.75 · 9–12 2.1 · 6–9 2.3 · 3–6 2.4 · 0–3 2.5 · 0以下 2.7 m/s。","視認加速なし。","ブレーカーをよく操作し、必ずオフにする。","電源オフだとハント中に白い息を吐く。","ナイトメア/インサニティで氷点下の温度の証拠が必ず残る。"],"testler":["電源オフのハント中に白い息が見えたらハントゥ。","部屋ごとに速度が変わるならハントゥ。"],"video":"_0N5fE0mKgw","renk":"#a6f0ff","ms":{"tur":"aralik","v":[1.4,2.7],"los":null,"yazi":null}},{"id":"goryo","ad":"御霊 (Goryo)","koken":"怨みを持つ霊","kanit":["emf","uv","dots"],"zorunlu":"dots","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"部屋からほとんど出ない。D.O.T.S.には部屋が空のときだけ映る。","guclu":"部屋から離れないので、D.O.T.S.を捉えにくい。","zayif":"いつも同じ部屋にいるので場所は見つけやすい。","ozellikler":["お気に入りの部屋は変わらない。Resonance以降は猿の手の正気度の願いでも変わらない。","D.O.T.S.はお気に入りの部屋で、誰もいないときだけ出る。","ナイトメア/インサニティでD.O.T.S.の証拠が必ず残る。"],"testler":["部屋が空のときにカメラ越しでしかD.O.T.S.が見えないなら御霊。","部屋に人がいるときにD.O.T.S.が見えたら御霊ではない。"],"video":"GJX20slxcJI","renk":"#ffd6a5","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"myling","ad":"マイリング (Myling)","koken":"北欧の子どもの霊","kanit":["emf","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"ハント中はとても静かで、ハント外はとても騒がしい。","guclu":"ハント中の足音は12 m以内でしか聞こえない（通常20 m）。","zayif":"パラボラマイクでよく超常音を出す。","ozellikler":["超常音の間隔は64〜127秒（通常80〜127）。"],"testler":["ハント中に電子機器がノイズを出すのに足音が聞こえないならマイリング。","超常音が80秒未満の間隔で2回聞こえたらマイリング。"],"video":"5ljMOWvl2GM","renk":"#b5e3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"onryo","ad":"怨霊 (Onryo)","koken":"恨みを抱く霊","kanit":["sb","orb","buz"],"av":[40,60],"avNot":"60%（近くで火が灯っていれば40%）。3回目の火ではどの正気度でも","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"火を恐れる。火を3回消すごとにハントを始める。","guclu":"3回目の火を消すたびに正気度に関係なくハントする。","zayif":"4 m以内に火が灯っていると、始めたハントがキャンセルされる。","ozellikler":["5 m以内の火を消す。死んだプレイヤーが増えるほど頻繁に消す。","火のチェックは十字架より先に行われる。","火を点けることはない。"],"testler":["正気度が低いのにハントの代わりにろうそく/火が消えるなら怨霊。","3つ目の火が消えた直後にハント → 怨霊。"],"video":"NGttbfSnfnc","renk":"#ff9a7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"twins","ad":"ツインズ (The Twins)","koken":"双子","kanit":["emf","sb","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"ハントごとに1.5または1.9 m/s","gorus":true,"tutsu":90,"ozet":"2体のゴーストのように、2か所で同時に干渉する。","guclu":"遠くで2つ目の干渉をして混乱させることがある。","zayif":"2つの干渉が1〜2秒間隔で起きると正体がばれる。","ozellikler":["干渉の3/10は遠くから1〜2秒遅れて起きる。","各ハントで遅い（1.5）か速い（1.9）かのどちらかで始まる。"],"testler":["2か所で1〜2秒間隔でドア/物が動く → ツインズ。","ハントごとに速度が変わるならツインズ。"],"video":"MwPeQBtExjw","renk":"#ffe08a","ms":{"tur":"kosullu","v":[1.5,1.9],"los":3.01,"yazi":null}},{"id":"raiju","ad":"雷獣 (Raiju)","koken":"雷の獣","kanit":["emf","orb","dots"],"av":[50,65],"avNot":"近くで電子機器が作動していれば65%","hiz":["hizli","normal"],"hizNot":"電子機器の近くで一定2.5 m/s","gorus":true,"tutsu":90,"ozet":"電子機器を糧にし、動いている機器の近くで加速する。","guclu":"作動中の電子機器の近くでは速く、早くハントする。","zayif":"電子機器が遠いと普通のゴーストと同じ。","ozellikler":["電子機器の範囲：小マップ6 m、中8 m、大10 m。","15 mから電子機器を妨害する（通常10 m）。心音は15 mから聞こえる。","電子機器に数えないもの：温度計1、UV 2、写真カメラ1、焚き火、点火器、十字架、塩、浄化香、正気度回復薬、三脚。"],"testler":["ハント中に15 m先から機器がノイズを出し始める → 雷獣。","電子機器のそばで一定の速さで速く走るなら雷獣。"],"video":"_NkNUq54k5g","renk":"#ffe94a","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"obake","ad":"化け狐 (Obake)","koken":"変化する者","kanit":["emf","orb","uv"],"zorunlu":"uv","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s、視認で加速","gorus":true,"tutsu":90,"ozet":"6本指の手形を残し、ハント中に姿を変える。","guclu":"指紋を残す回数が少なく、すぐ消える。","zayif":"ときどき6本指の奇妙な跡を残す。","ozellikler":["跡の約1/6は奇妙：6本指の手、または指先2つか5つ。","ハント中の特定の点滅で別のゴーストのモデルに変わる。","ハント外では足音の約1/4が無音で、塩に跡を残さない。","ナイトメア/インサニティで紫外線の証拠が必ず残る。"],"testler":["6本指の手形を見たら確実に化け狐。","ハント中にゴーストの見た目が一瞬変わったら化け狐。"],"video":"AzMpyyuoQK0","renk":"#ffc2e0","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"mimic","ad":"ミミック (The Mimic)","koken":"模倣者","kanit":["sb","uv","buz"],"ekstra":"orb","av":[10,35,40,50,60,65,70,74,80],"avNot":"真似ているゴーストによる","hiz":["yavas","normal","hizli"],"hizNot":"真似ているゴーストによる","gorus":true,"tutsu":90,"ozet":"他のゴーストを真似る。必ずゴーストオーブを残す。","guclu":"30〜120秒ごとに別のゴーストの行動をコピーする。","zayif":"オーブは本来の証拠ではないが必ず出るので、正体がばれる。","ozellikler":["オーブは必ず出る（4つ目の証拠のように）。証拠数が減ってもオーブは残る。","コピーしたゴーストの浄化香時間、十字架範囲、ハント開始の正気度を使う。","男性ならバンシーやダヤンを真似ない。"],"testler":["スピリットボックス + 紫外線 + 氷点下 + オーブ → 確実にミミック。","ナイトメアで証拠1つ + オーブが見えたらミミックを疑おう。"],"video":"KHVUP_HrPBM","renk":"#c0a0ff","ms":{"tur":"kosullu","v":[0.4,3.71],"los":3.71,"yazi":"0.4〜3.71 m/s（模倣先による）"}},{"id":"moroi","ad":"モーロイ (Moroi)","koken":"ルーマニアの吸血霊","kanit":["sb","yazi","buz"],"zorunlu":"sb","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"チームの正気度が下がるほど速くなる（1.5 → 2.25 m/s）","gorus":true,"tutsu":90,"ozet":"呪いをかけ、正気度が下がるほど速くなる。浄化香に弱い。","guclu":"スピリットボックスで返事をもらった人を呪う：その人の正気度が2倍速く減る。","zayif":"ハント中、浄化香で7秒止まる（通常5秒）。","ozellikler":["呪われたプレイヤーは明るい部屋でも正気度が減る。正気度回復薬で呪いが解ける。","速度：正気度45%以上で1.5。5%下がるごとに少し速くなり、5%未満で2.25 m/s（視認時約3.7）。","ナイトメア/インサニティでスピリットボックスの証拠が必ず残る。"],"testler":["ハント中に浄化香で7秒より長く止まったらモーロイ。","正気度が下がるほどハントが速くなるならモーロイ。"],"video":"x-Ot77XIuAg","renk":"#c45cff","ms":{"tur":"aralik","v":[1.5,2.25],"los":3.71,"yazi":null}},{"id":"deogen","ad":"デオヘン (Deogen)","koken":"すべてを見通す者","kanit":["sb","yazi","dots"],"zorunlu":"sb","av":[40],"avNot":"40%","hiz":["hizli","yavas"],"hizNot":"遠くで3 m/s、近くで0.4 m/s","gorus":false,"tutsu":90,"ozet":"常に居場所を知っているが、近づくととても遅くなる。","guclu":"ハント中は一番近いプレイヤーの位置を常に知っている。隠れても無駄。","zayif":"近づくとかなり遅くなるので、周りを回って逃げられる。","ozellikler":["距離ごとの速度：>5.3 m 3.0 · ~5 m 2,4 · ~4 m 1,2 · ~3 m 0,6 · \u003c2.4 m 0.4 m/s。","1 m以内だとスピリットボックスに重い息づかいで答えることがある（1/3）。","ナイトメア/インサニティでスピリットボックスの証拠が必ず残る。"],"testler":["スピリットボックスから荒く重い息づかいが聞こえたらデオヘン。","ハント中に隠れ場所へまっすぐ来て、すぐそばで遅くなるならデオヘン。"],"video":"zCpJdmUJeOw","renk":"#ff7070","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}},{"id":"thaye","ad":"セーイ (Thaye)","koken":"年を取る霊","kanit":["orb","yazi","dots"],"av":[14,74],"avNot":"若いと74%、年を取ると14%まで下がる","hiz":["hizli","normal","yavas"],"hizNot":"若いと2.75 m/s、年を取ると1 m/s","gorus":false,"tutsu":90,"ozet":"最初はとても活発で速いが、近くにいるほど年を取り遅くなる。","guclu":"最初はとても速く、とても早くハントする。","zayif":"近くにいる間に年を取り、遅くなってハントも減る。","ozellikler":["3 m以内にプレイヤーがいると60〜120秒ごとに年を取る（最大10回）。","1歳ごとにハント開始の正気度が6%、速度が0.175 m/s下がる。視認加速なし。","ウィジャボードに答える年齢は年を取るほど増える。"],"testler":["最初のハントがとても速く、その後だんだん遅くなるならセーイ。","ウィジャボードに年齢を2回聞く：増えていたらセーイ。"],"video":"wndazFO_zV0","renk":"#e8d9a8","ms":{"tur":"aralik","v":[1,2.75],"los":null,"yazi":null}},{"id":"gallu","ad":"ガルル (Gallu)","koken":"シュメールの悪魔","kanit":["emf","uv","sb"],"av":[40,50,60],"avNot":"激怒60%、通常50%、疲労40%","hiz":["hizli","normal","yavas"],"hizNot":"激怒 1.955 · 通常 1.7 · 疲労 1.36 m/s","gorus":true,"tutsu":90,"ozet":"守りのアイテムで激怒し、怒りが収まると疲れる。","guclu":"塩、浄化香、十字架で激怒し、速く早くハントする。","zayif":"激怒のハント後は疲れて、遅く、ハントも遅くなる。","ozellikler":["状態は3つ：通常 →（アイテム使用）激怒 →（ハント終了）疲労 →（アイテム使用）通常。","十字架の範囲は激怒時とても短い：1 / 2 / 3 m、疲労時は長い：4 / 5 / 6 m。","ハント中の浄化香で止まる時間は4 / 5 / 6秒（激怒 / 通常 / 疲労）。","激怒時は塩を踏んでも崩さない。"],"testler":["塩をまいた後、ゴーストが通っても崩れていなければガルル（またはレイス）。","十字架がすぐ近くでも燃えなければガルル。"],"video":"b6D6ZDEHIlQ","renk":"#ff5d5d","ms":{"tur":"kosullu","v":[1.36,1.7,1.955],"los":3.23,"yazi":null}},{"id":"dayan","ad":"ダヤン (Dayan)","koken":"魔女","kanit":["emf","orb","sb"],"av":[45,50,65],"avNot":"10 m以内の一番近いプレイヤーが動いていれば65%、止まっていれば45%","hiz":["hizli","yavas","normal"],"hizNot":"動くと2.25、止まると1.2 m/s","gorus":true,"tutsu":90,"ozet":"動くと速くなり、止まると遅くなる。","guclu":"近くのプレイヤーが動くと速く、早くハントする。","zayif":"まったく動かなければとても遅くなる。","ozellikler":["一番近いプレイヤーだけを見る（壁や階をはさんでも）。","動く = 歩行キーを押すこと。壁に向かって歩いても動いたことになる。","必ず女性。"],"testler":["ハント中に立ち止まって動かない：ゴーストがはっきり遅くなればダヤン。","ゴーストが男性なら絶対にダヤンではない。"],"video":"lo9QZfUVNk4","renk":"#ff9ad5","ms":{"tur":"kosullu","v":[1.2,1.7,2.25],"los":2.81,"yazi":null}},{"id":"obambo","ad":"オバンボ (Obambo)","koken":"中央アフリカの霊","kanit":["yazi","uv","dots"],"av":[10,65],"avNot":"落ち着き10%、攻撃的65%","hiz":["yavas","hizli"],"hizNot":"落ち着き 1.445 · 攻撃的 1.955 m/s","gorus":true,"tutsu":90,"ozet":"2分ごとに落ち着いた状態と攻撃的な状態を行き来する。","guclu":"攻撃的な状態ではとても早く、速くハントする。","zayif":"落ち着いた状態ではほとんどハントしない（10%）。","ozellikler":["ドアが開いてから最初の60秒は落ち着いていて、その後120秒ごとに状態が変わる。","攻撃的なハントは20%短い。","ハント中に状態が変わると速度も変わる。"],"testler":["活動が2分周期で増えたり減ったりするならオバンボ。","ハント途中で急に速度が変わるならオバンボ。"],"video":"z_Re-5a6lsw","renk":"#7ae0b0","ms":{"tur":"kosullu","v":[1.445,1.955],"los":3.23,"yazi":null}},{"id":"aswang","ad":"アスワング (Aswang)","koken":"フィリピンの怪物","kanit":["buz","yazi","dots"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"1.53 m/sで開始、視認加速が最速","gorus":true,"tutsu":90,"ozet":"最初は遅いが、視認時の加速はゲーム最速。","guclu":"視線が通るとどのゴーストよりも速く加速する（約8.7秒で最高速）。","zayif":"ロッカー/クローゼットに隠れたプレイヤーは殺せず、ハントが終わる。","ozellikler":["最高速度約2.52 m/s。見失った後はとてもゆっくり減速する（約65秒）。","ロッカーで見つけたプレイヤーを覚えていて、次のハントでまっすぐ向かう。"],"testler":["ロッカーに隠れたらハントが急に終わった → アスワング。","次のハントで同じプレイヤーへまっすぐ向かうならアスワング。"],"video":"d6ASwOk-tIs","renk":"#d96b6b","ms":{"tur":"sabit","v":[1.53],"los":2.53,"yazi":null}},{"id":"kormos","ad":"コルモス (Kormos)","koken":"音の狩人","kanit":["orb","sb","uv"],"av":[50,70],"avNot":"部屋で誰かが走ると70%","hiz":["normal","hizli"],"hizNot":"1.7 m/s。音を追う間は2.2から3.65まで上がる","gorus":true,"tutsu":90,"ozet":"ハント中、足音をとても遠くから聞き、走っているプレイヤーを狙う。","guclu":"走る音は30 m、歩く音は15 m、しゃがみは10 mから聞こえる（同じ階）。","zayif":"視界は5 mだけ。静かにしているプレイヤーにはなかなか届かない。","ozellikler":["走る人 → 歩く人 → しゃがむ人の順に狙う。","触れて殺す：0.5 m以内なら誰でも。","歌、照明、部屋での出現のイベントしかしない。"],"testler":["ハント中、近くで歩く人より遠くで走る人を追うならコルモス。","部屋で走ると70%でハントするならコルモス。"],"video":"AVukP0nnyzo","renk":"#8fd3ff","ms":{"tur":"kosullu","v":[1.7,2.21],"los":3.65,"yazi":null}},{"id":"deildegast","ad":"ディルデガスト (Deildegast)","koken":"ノルウェーの境界の霊","kanit":["emf","yazi","dots"],"av":[50],"avNot":"50%","hiz":["hizli","normal","yavas"],"hizNot":"3 m/sで開始、物を1つ使うごとに0.1下がる（最低0.4）","gorus":false,"tutsu":90,"ozet":"家が手つかずなほど速い。物を使うほど遅くなる。","guclu":"最初のハントはとても速い（3 m/s）。","zayif":"チームが物（スイッチ、蛇口、ブレーカーなど）を使うほど遅くなる。","ozellikler":["「別の」物を1つ使うごとに速度が0.1下がる（26個で最低0.4 m/s）。","ドア、装備、呪物は数えない。ハント終了時や十字架で止められると速度は3に戻る。","ドアや照明スイッチにはめったに触らない（10%）。"],"testler":["最初のハントがとても速く、照明や蛇口を使った後に遅くなるならディルデガスト。"],"video":"","renk":"#b0c4ff","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}}],"msTur":{"sabit":"一定","aralik":"範囲","kosullu":"条件付き"}};for(var k in T)PH[k]=T[k];var sayi=function(x){return String(x).replace(".",".")};PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};PH.msLos=function(h){return h.ms.los?"視認時 最大 § m/s".replace("§",sayi(h.ms.los)):"視認加速なし"};})(typeof window!=="undefined"?window:globalThis);

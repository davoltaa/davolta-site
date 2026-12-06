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

;(function(g){var PH=g.PH;var T={"kanitlar":[{"id":"emf","ad":"EMF 5단계","kisa":"EMF 5","renk":"#ff5a4e","ekipman":"EMF 측정기"},{"id":"dots","ad":"D.O.T.S. 프로젝터","kisa":"D.O.T.S","renk":"#7bf04a","ekipman":"D.O.T.S. 프로젝터"},{"id":"uv","ad":"자외선 (지문)","kisa":"UV","renk":"#b98bff","ekipman":"UV 손전등"},{"id":"orb","ad":"고스트 오브","kisa":"오브","renk":"#ffd23f","ekipman":"비디오 카메라"},{"id":"yazi","ad":"고스트 라이팅","kisa":"라이팅","renk":"#4fc3ff","ekipman":"고스트 라이팅 책"},{"id":"sb","ad":"주파수 측정기 (Spirit Box)","kisa":"Spirit Box","renk":"#ff9f43","ekipman":"Spirit Box"},{"id":"buz","ad":"영하의 온도","kisa":"영하","renk":"#9ff3ff","ekipman":"온도계"}],"hayaletler":[{"id":"spirit","ad":"스피릿 (Spirit)","koken":"떠도는 영혼","kanit":["emf","sb","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":180,"ozet":"가장 평범한 유령. 유일한 차이는 향에 약하다는 점.","guclu":"특별한 능력이 없습니다.","zayif":"향을 피우면 180초 동안 사냥할 수 없습니다 (보통 90초).","ozellikler":["사냥 밖에서 향은 180초 동안 보호합니다. 그 사이 두 번째 향은 효과가 없습니다.","사냥 중 향은 5초 동안 눈을 멀게 하고 180초 보호를 시작합니다.","저주받은 물건으로 시작된 사냥에는 향이 통하지 않습니다."],"testler":["향을 피우고 스톱워치 시작: 90~180초 사이에 사냥하면 스피릿이 아닙니다.","160~170초 간격으로 향을 두 번 피우는 것이 안전한 테스트 방법입니다."],"video":"KHwq7imT6mM","renk":"#9fe8ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"wraith","ad":"레이스 (Wraith)","koken":"복수심 가득한 망령","kanit":["emf","sb","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"플레이어 옆으로 순간이동하고 소금을 절대 밟지 않습니다.","guclu":"무작위 생존 플레이어의 3 m 이내로 순간이동할 수 있습니다.","zayif":"순간이동한 곳에 EMF를 남겨 잡기 쉽습니다.","ozellikler":["사냥 중이거나 대상이 죽었거나 밖(트럭 포함)에 있으면 순간이동하지 않습니다.","뿌린 소금을 절대 밟지 않고 발자국도 남기지 않습니다.","3단계 소금도 사냥 중 속도를 늦추지 못합니다."],"testler":["유령 방에서 먼 플레이어 옆에서 EMF 반응 → 레이스 의심.","문 앞에 소금을 뿌리세요: 유령이 지나갔는데 소금이 그대로면 레이스."],"video":"ID0DE-5txIQ","renk":"#c9d3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"phantom","ad":"팬텀 (Phantom)","koken":"환영","kanit":["sb","uv","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"사냥 중 거의 보이지 않고, 바라보면 정신력이 줄어듭니다.","guclu":"바라보면 정신력이 빠르게 떨어집니다.","zayif":"사진을 찍으면 사라지고, 사냥 중 깜빡임이 매우 드뭅니다.","ozellikler":["사냥 중 보이는 시간은 약 12% (일반 유령은 31%). 깜빡임 간격은 1.1~2.0초.","심장 박동을 듣는 플레이어(10 m, 시야 확보) 한 명마다 팀 정신력이 초당 0.5%씩 추가로 줄어듭니다.","사냥 밖에서는 무작위 플레이어에게 걸어가 5 m 이내에서 멈추고 EMF를 남깁니다."],"testler":["사냥 중 깜빡임 간격이 1초보다 길면 → 팬텀.","보일 때 사진을 찍으세요: 바로 사라지면 팬텀."],"video":"0-PzkYOusME","renk":"#e6e6ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"poltergeist","ad":"Poltergeist","koken":"시끄러운 영혼","kanit":["sb","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"물건을 던지며, 여러 개를 동시에 날릴 수 있습니다.","guclu":"주변 물건을 한꺼번에 던져 정신력을 떨어뜨립니다.","zayif":"주변에 물건이 없으면 능력이 쓸모없습니다.","ozellikler":["폭발 능력: 범위 안의 물건 하나마다 방 안 모든 사람의 정신력이 2% 줄어듭니다.","사냥 중 0.5초마다 물건을 던집니다 (초당 약 2개, 보통 약 1개).","던진 물건이 평소보다 훨씬 세게 날아갑니다.","Resonance(2026년 11월) 이후로는 던지기만 하지 않고 물건을 건드리기도 합니다."],"testler":["물건을 잔뜩 모아 두세요: 여러 개가 동시에 날아가고 물건마다 정신력이 2%씩 떨어지면 Poltergeist.","사냥 중 물건이 계속 날아다니면 강한 신호입니다."],"video":"HQqfvBgYdL4","renk":"#ffcf8a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"banshee","ad":"밴시 (Banshee)","koken":"울부짖는 여인","kanit":["uv","orb","dots"],"av":[50],"avNot":"대상 본인의 정신력 50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"플레이어 한 명을 대상으로 고르며 팀 평균은 보지 않습니다.","guclu":"대상의 정신력만 보고 다른 플레이어는 그냥 지나칩니다.","zayif":"파라볼릭 마이크에서 고유한 비명을 지릅니다.","ozellikler":["항상 여성.","대상이 죽거나 나가거나, 대상 없이 사냥이 시작되면 새 대상을 고릅니다.","이벤트의 1/3이 노래이며, 노래에 닿으면 정신력 15% 감소 (보통 10%).","초자연 소리의 약 1/3이 고유한 비명입니다."],"testler":["파라볼릭 마이크로 비명이 들리면 밴시.","사냥 중 옆의 플레이어를 지나쳐 다른 사람을 쫓으면 밴시.","유령이 남성이면 절대 밴시가 아닙니다."],"video":"EPfT1v5pdGs","renk":"#ffb3d9","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"jinn","ad":"Jinn","koken":"정령","kanit":["emf","uv","buz"],"av":[50],"avNot":"50%","hiz":["hizli","normal"],"hizNot":"전기가 켜져 있고 3 m보다 멀면 일정 2.5 m/s","gorus":true,"tutsu":90,"ozet":"전기가 켜져 있으면 멀리서 매우 빠르게 다가옵니다.","guclu":"전기가 켜져 있으면 먼 대상에게 2.5 m/s로 돌진합니다.","zayif":"차단기를 내리면 속도와 능력을 모두 잃습니다.","ozellikler":["능력 (전기 켜짐): 자기 방 또는 3 m 이내 플레이어의 정신력 25%를 빼앗고 차단기에 EMF를 남깁니다.","차단기를 절대 내리지 않습니다 (올릴 수는 있음).","3 m 이내로 들어오면 보통 속도로 떨어지고 발견 시 가속이 적용됩니다."],"testler":["전기가 켜진 상태의 사냥에서 멀리서 빠르게 오다가 가까워지면 느려지면 Jinn.","정신력이 갑자기 정확히 25% 떨어졌다 → Jinn 의심.","차단기가 저절로 내려가면 Jinn이 아닙니다."],"video":"fLkiIBm-2ao","renk":"#ff8f5e","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"mare","ad":"메어 (Mare)","koken":"악몽","kanit":["sb","orb","yazi"],"av":[40,60],"avNot":"방이 어두우면 60%, 불이 켜져 있으면 40%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"어둠을 좋아해 켠 불을 바로 끕니다.","guclu":"어두우면 일찍(60%) 사냥합니다.","zayif":"밝은 방에서는 늦게(40%) 사냥합니다.","ozellikler":["불을 절대 켜지 않습니다.","근처에 있으면 켠 불을 바로 끌 수 있습니다 (4 m 이내, 1/7 확률).","조명 이벤트에서 전구를 자주 터뜨립니다 (5/9).","램프와 벽 스위치는 조명으로 칩니다. TV, 컴퓨터, 모닥불은 아닙니다."],"testler":["불을 켜 보세요: 유령이 근처에 있을 때 바로 꺼지면 메어.","불이 켜져 있는데 60%에서 사냥하면 메어가 아닙니다."],"video":"oAefsnKCr_k","renk":"#8f7bff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"revenant","ad":"레버넌트 (Revenant)","koken":"되돌아온 자","kanit":["orb","yazi","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"대상이 없으면 1 m/s, 플레이어를 보면 3 m/s","gorus":false,"tutsu":90,"ozet":"사냥 중 플레이어를 보면 게임에서 가장 빠른 유령이 됩니다.","guclu":"대상을 보는 순간 3 m/s로 달립니다.","zayif":"대상이 없으면 매우 느립니다 (1 m/s). 숨는 것이 최선의 방어입니다.","ozellikler":["가속은 점진적이지 않고 즉시 일어납니다.","시야에서 놓치면 빠르게 느려집니다 (약 2.7초 만에 1 m/s).","마지막으로 본 곳의 반경 4 m를 수색합니다.","3단계 소금은 2초 동안 속도를 절반으로 줄입니다."],"testler":["사냥 중 아주 느리게 걷다가 플레이어를 보고 갑자기 달려들면 레버넌트."],"video":"IqK-2cISDOs","renk":"#9bd17b","ms":{"tur":"kosullu","v":[1,3],"los":null,"yazi":null}},{"id":"shade","ad":"셰이드 (Shade)","koken":"그림자","kanit":["emf","yazi","buz"],"av":[35],"avNot":"35% (방에 플레이어가 있으면 사냥하지 않음)","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"수줍은 유령. 가까이 있으면 거의 아무것도 하지 않습니다.","guclu":"방에 플레이어가 있으면 숨어서 증거 찾기를 어렵게 만듭니다.","zayif":"늦게 사냥합니다 (35%). 방에 누군가 있으면 사냥을 시작하지 않습니다.","ozellikler":["방에 플레이어가 있으면 문, 조명, 물건, 이벤트, 차단기, 라이팅을 하지 않습니다.","대부분의 이벤트에서 보이지 않고, 보일 때는 주로 그림자 형태입니다.","노래 이벤트를 하지 않습니다. 라이팅은 방이 비었을 때만 합니다."],"testler":["방에 들어가자 활동이 완전히 멈추면 셰이드.","35% 초과에서 사냥했다면 셰이드가 아닙니다."],"video":"CMOvdznzsG0","renk":"#7d8597","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"demon","ad":"데몬 (Demon)","koken":"악귀","kanit":["uv","yazi","buz"],"av":[70],"avNot":"70% (능력으로는 정신력과 무관)","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":60,"ozet":"가장 공격적인 유령: 일찍, 자주 사냥합니다.","guclu":"능력으로 정신력과 상관없이 사냥을 시작할 수 있습니다.","zayif":"향은 60초만 막아 주지만 십자가 범위가 더 넓습니다.","ozellikler":["사냥 간 대기 시간 20초 (보통 25초).","십자가 범위 1.5배: 4.5 / 6 / 7.5 m.","사냥 밖에서 향은 60초 동안 보호합니다."],"testler":["향을 피우고 60~90초 뒤에 사냥했다면 데몬일 가능성이 높습니다.","이전 사냥이 끝나고 20~25초 뒤 새 사냥 → 데몬.","십자가가 평소보다 먼 거리에서 탔다면 데몬."],"video":"nuVUR0CL1HI","renk":"#ff4a4a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yurei","ad":"Yurei","koken":"일본의 원령","kanit":["orb","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"문을 세게 닫아 근처 사람의 정신력을 떨어뜨립니다.","guclu":"능력: 자기 방 문을 세게 닫아 7.5 m 이내 모든 사람의 정신력이 15% 줄어듭니다.","zayif":"향을 피우면 90초 동안 방에서 나오지 않습니다.","ozellikler":["능력은 열린 문에만 통합니다. 문이 닫혀 있으면 아무 일도 없습니다.","향을 피운 뒤에는 돌아다니지 않고 방으로 돌아가며 D.O.T.S.에 보이지 않습니다.","Resonance(2026년 11월) 이후 사냥 중 문을 열고 닫을 수 있으며 더 빠르게 움직입니다."],"testler":["문이 세게 닫히고 정신력이 15% 떨어졌다면 Yurei.","방에서 향을 피우세요: 90초 동안 나오지 않으면 Yurei."],"video":"ZnDfXsr-oEg","renk":"#d0f0ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"oni","ad":"오니 (Oni)","koken":"일본의 도깨비","kanit":["emf","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"매우 활발하고 사냥 중 잘 보입니다.","guclu":"근처에 플레이어가 있으면 훨씬 활발해집니다.","zayif":"사냥 중 잘 보여서 알아차리기 쉽습니다.","ozellikler":["이벤트에서 접촉하면 정신력 20% 감소 (보통 10%).","안개 이벤트와 '에어볼' 이벤트를 하지 않습니다.","사냥 중 보이는 시간은 약 64% (보통 31%)."],"testler":["이벤트에서 접촉 후 20% 감소 → 오니.","사냥 중 거의 계속 보이면 오니.","안개/연기 이벤트를 봤다면 오니가 아닙니다."],"video":"B70sTBvtxNM","renk":"#ff6b3d","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yokai","ad":"Yokai","koken":"일본의 요괴","kanit":["sb","orb","dots"],"av":[50,80],"avNot":"방에서 말하면 80%, 조용하면 50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"말소리에 화를 내지만 사냥 중에는 잘 듣지 못합니다.","guclu":"방에서 말하면 아주 일찍(80%) 사냥할 수 있습니다.","zayif":"사냥 중에는 2.5 m 이내의 목소리와 전자기기만 듣습니다.","ozellikler":["방에서 누군가 말하면 활동이 늘어납니다.","오르골에 2.5 m에서 반응하고 0.5 m에서 부숩니다."],"testler":["방에서 말한 뒤 75% 초과에서 사냥했다면 Yokai.","사냥 중 바로 옆에서 말해도 찾지 못하면 Yokai."],"video":"VV_WLBGfAPA","renk":"#c5ff7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"hantu","ad":"한투 (Hantu)","koken":"말레이의 유령","kanit":["uv","orb","buz"],"zorunlu":"buz","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"추우면 빠름 (2.7), 따뜻하면 느림 (1.4)","gorus":false,"tutsu":90,"ozet":"추운 방에서는 빠르고 따뜻한 방에서는 느립니다.","guclu":"추운 방에서 매우 빠르게 움직입니다.","zayif":"따뜻한 방에서는 느립니다. 전기를 켜 두세요.","ozellikler":["속도는 방 온도에 따라: 15°C 이상 1.4 · 12–15 1.75 · 9–12 2.1 · 6–9 2.3 · 3–6 2.4 · 0–3 2.5 · 0 이하 2.7 m/s.","발견 시 가속 없음.","차단기를 더 자주 사용하며 끄기만 합니다.","전기가 꺼져 있으면 사냥 중 차가운 입김을 내뿜습니다.","악몽/광기에서 영하의 온도 증거가 항상 남습니다."],"testler":["전기가 꺼진 사냥에서 입김이 보이면 한투.","방마다 속도가 달라지면 한투."],"video":"_0N5fE0mKgw","renk":"#a6f0ff","ms":{"tur":"aralik","v":[1.4,2.7],"los":null,"yazi":null}},{"id":"goryo","ad":"고료 (Goryo)","koken":"원한을 품은 영혼","kanit":["emf","uv","dots"],"zorunlu":"dots","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"방을 거의 떠나지 않고, 방이 비었을 때만 D.O.T.S.에 보입니다.","guclu":"방에서 멀어지지 않아 D.O.T.S.를 잡기 어렵습니다.","zayif":"항상 같은 방에 있어서 위치를 찾기 쉽습니다.","ozellikler":["선호 방이 바뀌지 않습니다. Resonance 이후로는 원숭이 손의 정신력 소원으로도 바뀌지 않습니다.","D.O.T.S.는 선호 방에서, 아무도 없을 때만 나타납니다.","악몽/광기에서 D.O.T.S. 증거가 항상 남습니다."],"testler":["방이 비었을 때 카메라로만 D.O.T.S.가 보이면 고료.","방에 사람이 있을 때 D.O.T.S.가 보였다면 고료가 아닙니다."],"video":"GJX20slxcJI","renk":"#ffd6a5","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"myling","ad":"마일링 (Myling)","koken":"스칸디나비아의 아이 유령","kanit":["emf","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"사냥 중에는 매우 조용하고, 사냥 밖에서는 매우 시끄럽습니다.","guclu":"사냥 중 발소리는 12 m 이내에서만 들립니다 (보통 20 m).","zayif":"파라볼릭 마이크에 초자연 소리가 자주 잡힙니다.","ozellikler":["초자연 소리 간격 64~127초 (보통 80~127)."],"testler":["사냥 중 전자기기가 지직거리는데 발소리가 안 들리면 마일링.","초자연 소리 두 번이 80초 미만 간격으로 들렸다면 마일링."],"video":"5ljMOWvl2GM","renk":"#b5e3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"onryo","ad":"Onryo","koken":"원한에 찬 영혼","kanit":["sb","orb","buz"],"av":[40,60],"avNot":"60% (근처에 불이 켜져 있으면 40%). 3번째 불에서는 정신력과 무관","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"불을 두려워하며, 불을 3번 끌 때마다 사냥을 시작합니다.","guclu":"세 번째 불을 끌 때마다 정신력과 상관없이 사냥합니다.","zayif":"4 m 이내에 불이 켜져 있으면 시작한 사냥이 취소됩니다.","ozellikler":["5 m 이내의 불을 끄며, 죽은 플레이어가 많을수록 더 자주 끕니다.","불 확인은 십자가보다 먼저 일어납니다.","불을 절대 켜지 않습니다."],"testler":["정신력이 낮은데 사냥 대신 양초/불이 꺼지면 Onryo.","세 번째 불이 꺼진 직후 사냥 → Onryo."],"video":"NGttbfSnfnc","renk":"#ff9a7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"twins","ad":"트윈스 (The Twins)","koken":"쌍둥이","kanit":["emf","sb","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"사냥마다 1.5 또는 1.9 m/s","gorus":true,"tutsu":90,"ozet":"유령 두 마리처럼 두 곳에서 동시에 상호작용합니다.","guclu":"멀리서 두 번째 상호작용을 해 혼란을 줄 수 있습니다.","zayif":"두 상호작용이 1~2초 간격으로 일어나면 정체가 드러납니다.","ozellikler":["상호작용의 3/10은 멀리서 1~2초 늦게 일어납니다.","사냥마다 느리게(1.5) 또는 빠르게(1.9) 시작합니다."],"testler":["두 곳에서 1~2초 간격으로 문/물건이 움직임 → 트윈스.","사냥마다 속도가 달라지면 트윈스."],"video":"MwPeQBtExjw","renk":"#ffe08a","ms":{"tur":"kosullu","v":[1.5,1.9],"los":3.01,"yazi":null}},{"id":"raiju","ad":"라이주 (Raiju)","koken":"천둥의 짐승","kanit":["emf","orb","dots"],"av":[50,65],"avNot":"근처에 켜진 전자기기가 있으면 65%","hiz":["hizli","normal"],"hizNot":"전자기기 근처에서 일정 2.5 m/s","gorus":true,"tutsu":90,"ozet":"전자기기를 먹고 살며, 켜진 기기 근처에서 빨라집니다.","guclu":"켜진 전자기기 근처에서 빠르고 일찍 사냥합니다.","zayif":"전자기기가 멀면 일반 유령처럼 행동합니다.","ozellikler":["전자기기 범위: 소형 맵 6 m, 중형 8 m, 대형 10 m.","15 m에서 전자기기를 방해합니다 (보통 10 m). 심장 박동이 15 m에서 들립니다.","전자기기로 치지 않는 것: 온도계 1, UV 2, 사진기 1, 모닥불, 점화기, 십자가, 소금, 향, 정신력 약, 삼각대."],"testler":["사냥 중 15 m 밖에서부터 기기가 지직거리기 시작 → 라이주.","전자기기 옆에서 일정하게 빠르게 달리면 라이주."],"video":"_NkNUq54k5g","renk":"#ffe94a","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"obake","ad":"오바케 (Obake)","koken":"둔갑하는 자","kanit":["emf","orb","uv"],"zorunlu":"uv","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s, 발견 시 가속","gorus":true,"tutsu":90,"ozet":"여섯 손가락 손자국을 남기고 사냥 중 모습을 바꿉니다.","guclu":"지문을 덜 남기고 금방 사라집니다.","zayif":"가끔 여섯 손가락의 이상한 자국을 남깁니다.","ozellikler":["자국의 약 1/6이 이상합니다: 여섯 손가락 손, 또는 손가락 끝 2개나 5개.","사냥 중 특정 깜빡임에서 다른 유령 모델로 바뀝니다.","사냥 밖에서는 발소리의 약 1/4이 무음이며 소금에 자국을 남기지 않습니다.","악몽/광기에서 UV 증거가 항상 남습니다."],"testler":["여섯 손가락 손자국을 봤다면 확실히 오바케.","사냥 중 유령의 모습이 순간 바뀌었다면 오바케."],"video":"AzMpyyuoQK0","renk":"#ffc2e0","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"mimic","ad":"미믹 (The Mimic)","koken":"흉내쟁이","kanit":["sb","uv","buz"],"ekstra":"orb","av":[10,35,40,50,60,65,70,74,80],"avNot":"흉내 내는 유령에 따라 다름","hiz":["yavas","normal","hizli"],"hizNot":"흉내 내는 유령에 따라 다름","gorus":true,"tutsu":90,"ozet":"다른 유령을 흉내 내며, 항상 고스트 오브를 남깁니다.","guclu":"30~120초마다 다른 유령의 행동을 복사합니다.","zayif":"오브는 진짜 증거가 아니지만 항상 나타나서 정체를 드러냅니다.","ozellikler":["오브는 항상 나타납니다 (4번째 증거처럼). 증거 수가 줄어도 오브는 남습니다.","복사한 유령의 향 시간, 십자가 범위, 사냥 시작 정신력을 사용합니다.","남성이면 밴시나 Dayan을 흉내 내지 않습니다."],"testler":["Spirit Box + UV + 영하의 온도 + 오브 → 확실히 미믹.","악몽에서 증거 1개 + 오브가 보이면 미믹을 의심하세요."],"video":"KHVUP_HrPBM","renk":"#c0a0ff","ms":{"tur":"kosullu","v":[0.4,3.71],"los":3.71,"yazi":"0.4~3.71 m/s (흉내에 따라)"}},{"id":"moroi","ad":"모로이 (Moroi)","koken":"루마니아의 흡혈 영혼","kanit":["sb","yazi","buz"],"zorunlu":"sb","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"팀 정신력이 떨어질수록 빨라짐 (1.5 → 2.25 m/s)","gorus":true,"tutsu":90,"ozet":"저주를 걸고, 정신력이 떨어질수록 빨라지며, 향에 약합니다.","guclu":"Spirit Box 응답을 받은 사람을 저주합니다: 그 사람의 정신력이 2배 빨리 떨어집니다.","zayif":"사냥 중 향으로 7초 멈춥니다 (보통 5초).","ozellikler":["저주받은 플레이어는 밝은 방에서도 정신력을 잃습니다. 정신력 약으로 저주가 풀립니다.","속도: 정신력 45% 이상이면 1.5, 5% 떨어질 때마다 조금씩 빨라져 5% 미만에서 2.25 m/s (발견 시 약 3.7).","악몽/광기에서 Spirit Box 증거가 항상 남습니다."],"testler":["사냥 중 향으로 7초보다 오래 멈췄다면 모로이.","정신력이 떨어질수록 사냥이 빨라지면 모로이."],"video":"x-Ot77XIuAg","renk":"#c45cff","ms":{"tur":"aralik","v":[1.5,2.25],"los":3.71,"yazi":null}},{"id":"deogen","ad":"데오겐 (Deogen)","koken":"모든 것을 보는 자","kanit":["sb","yazi","dots"],"zorunlu":"sb","av":[40],"avNot":"40%","hiz":["hizli","yavas"],"hizNot":"멀면 3 m/s, 가까우면 0.4 m/s","gorus":false,"tutsu":90,"ozet":"항상 플레이어 위치를 알지만 가까이 오면 매우 느려집니다.","guclu":"사냥 중 가장 가까운 플레이어의 위치를 항상 압니다. 숨어도 소용없습니다.","zayif":"다가오면 크게 느려져서 주위를 돌며 도망칠 수 있습니다.","ozellikler":["거리별 속도: >5.3 m 3.0 · ~5 m 2,4 · ~4 m 1,2 · ~3 m 0,6 · \u003c2.4 m 0.4 m/s.","1 m 이내에서 Spirit Box에 무거운 숨소리로 답할 수 있습니다 (1/3).","악몽/광기에서 Spirit Box 증거가 항상 남습니다."],"testler":["Spirit Box에서 거칠고 무거운 숨소리가 들리면 데오겐.","사냥 중 숨은 곳으로 곧장 와서 바로 옆에서 느려지면 데오겐."],"video":"zCpJdmUJeOw","renk":"#ff7070","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}},{"id":"thaye","ad":"타예 (Thaye)","koken":"늙어 가는 영혼","kanit":["orb","yazi","dots"],"av":[14,74],"avNot":"젊을 때 74%, 늙을수록 14%까지 내려감","hiz":["hizli","normal","yavas"],"hizNot":"젊을 때 2.75 m/s, 늙으면 1 m/s","gorus":false,"tutsu":90,"ozet":"처음엔 매우 활발하고 빠르지만, 옆에 오래 있을수록 늙어서 느려집니다.","guclu":"처음에는 매우 빠르고 아주 일찍 사냥합니다.","zayif":"옆에 있을수록 늙어서 느려지고 사냥도 드물어집니다.","ozellikler":["3 m 이내에 플레이어가 있으면 60~120초마다 늙습니다 (최대 10번).","나이가 들 때마다 사냥 시작 정신력이 6%, 속도가 0.175 m/s 줄어듭니다. 발견 시 가속 없음.","위자 보드에 말하는 나이가 늙을수록 늘어납니다."],"testler":["첫 사냥이 매우 빠르고 이후 점점 느려지면 타예.","위자 보드에 나이를 두 번 물어보세요: 늘었다면 타예."],"video":"wndazFO_zV0","renk":"#e8d9a8","ms":{"tur":"aralik","v":[1,2.75],"los":null,"yazi":null}},{"id":"gallu","ad":"Gallu","koken":"수메르의 악마","kanit":["emf","uv","sb"],"av":[40,50,60],"avNot":"분노 60%, 보통 50%, 지침 40%","hiz":["hizli","normal","yavas"],"hizNot":"분노 1.955 · 보통 1.7 · 지침 1.36 m/s","gorus":true,"tutsu":90,"ozet":"보호 아이템에 분노하고, 분노가 끝나면 지칩니다.","guclu":"소금, 향, 십자가에 분노해 빨라지고 일찍 사냥합니다.","zayif":"분노한 사냥이 끝나면 지쳐서 느리고 늦게 사냥합니다.","ozellikler":["상태는 세 가지: 보통 → (아이템 사용) 분노 → (사냥 종료) 지침 → (아이템 사용) 보통.","십자가 범위는 분노 시 매우 짧고 (1 / 2 / 3 m), 지침 시 깁니다 (4 / 5 / 6 m).","사냥 중 향으로 멈추는 시간 4 / 5 / 6초 (분노 / 보통 / 지침).","분노 상태에서는 소금을 밟아도 흐트러뜨리지 않습니다."],"testler":["소금을 뿌린 뒤 유령이 지나갔는데 소금이 그대로면 Gallu (또는 레이스).","십자가가 아주 가까이에서도 타지 않았다면 Gallu."],"video":"b6D6ZDEHIlQ","renk":"#ff5d5d","ms":{"tur":"kosullu","v":[1.36,1.7,1.955],"los":3.23,"yazi":null}},{"id":"dayan","ad":"Dayan","koken":"마녀","kanit":["emf","orb","sb"],"av":[45,50,65],"avNot":"10 m 이내 가장 가까운 플레이어가 움직이면 65%, 멈춰 있으면 45%","hiz":["hizli","yavas","normal"],"hizNot":"움직이면 2.25, 멈추면 1.2 m/s","gorus":true,"tutsu":90,"ozet":"움직이면 빨라지고, 멈추면 느려집니다.","guclu":"근처 플레이어가 움직이면 빠르고 일찍 사냥합니다.","zayif":"전혀 움직이지 않으면 크게 느려집니다.","ozellikler":["가장 가까운 플레이어만 봅니다 (벽이나 층을 사이에 둬도).","움직임 = 이동 키를 누르는 것. 벽을 향해 걸어도 움직임으로 칩니다.","항상 여성."],"testler":["사냥 중 멈춰서 움직이지 마세요: 유령이 확실히 느려지면 Dayan.","유령이 남성이면 절대 Dayan이 아닙니다."],"video":"lo9QZfUVNk4","renk":"#ff9ad5","ms":{"tur":"kosullu","v":[1.2,1.7,2.25],"los":2.81,"yazi":null}},{"id":"obambo","ad":"Obambo","koken":"중앙아프리카의 영혼","kanit":["yazi","uv","dots"],"av":[10,65],"avNot":"차분 10%, 공격적 65%","hiz":["yavas","hizli"],"hizNot":"차분 1.445 · 공격적 1.955 m/s","gorus":true,"tutsu":90,"ozet":"2분마다 차분한 상태와 공격적인 상태를 오갑니다.","guclu":"공격적인 상태에서는 아주 일찍, 빠르게 사냥합니다.","zayif":"차분한 상태에서는 거의 사냥하지 않습니다 (10%).","ozellikler":["문이 열린 뒤 처음 60초는 차분하고, 이후 120초마다 상태가 바뀝니다.","공격적인 사냥은 20% 더 짧습니다.","사냥 도중 상태가 바뀌면 속도도 바뀝니다."],"testler":["활동이 2분 주기로 늘었다 줄었다 하면 Obambo.","사냥 도중 속도가 갑자기 바뀌면 Obambo."],"video":"z_Re-5a6lsw","renk":"#7ae0b0","ms":{"tur":"kosullu","v":[1.445,1.955],"los":3.23,"yazi":null}},{"id":"aswang","ad":"Aswang","koken":"필리핀의 괴물","kanit":["buz","yazi","dots"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"1.53 m/s로 시작, 발견 시 가장 빠른 가속","gorus":true,"tutsu":90,"ozet":"느리게 시작하지만, 플레이어를 보면 게임에서 가장 빠르게 가속합니다.","guclu":"시야가 확보되면 어떤 유령보다 빠르게 가속합니다 (약 8.7초 만에 최고 속도).","zayif":"사물함/옷장에 숨은 플레이어는 죽이지 못하고 사냥이 끝납니다.","ozellikler":["최고 속도 약 2.52 m/s. 시야를 잃으면 아주 천천히 느려집니다 (약 65초).","사물함에서 찾은 플레이어를 기억하고, 다음 사냥에서 곧장 그 사람에게 갑니다."],"testler":["사물함에 숨었더니 사냥이 갑자기 끝났다면 Aswang.","다음 사냥에서 같은 플레이어에게 곧장 간다면 Aswang."],"video":"d6ASwOk-tIs","renk":"#d96b6b","ms":{"tur":"sabit","v":[1.53],"los":2.53,"yazi":null}},{"id":"kormos","ad":"Kormos","koken":"소리 사냥꾼","kanit":["orb","sb","uv"],"av":[50,70],"avNot":"방에서 누군가 달리면 70%","hiz":["normal","hizli"],"hizNot":"1.7 m/s, 소리를 쫓는 동안 2.2에서 3.65까지 상승","gorus":true,"tutsu":90,"ozet":"사냥 중 발소리를 아주 멀리서 듣고, 달리는 플레이어를 노립니다.","guclu":"달리기는 30 m, 걷기는 15 m, 웅크리기는 10 m에서 들립니다 (같은 층).","zayif":"시야는 5 m뿐이라 조용히 있는 플레이어에게 닿기 어렵습니다.","ozellikler":["달리는 사람 → 걷는 사람 → 웅크린 사람 순으로 노립니다.","닿아서 죽입니다: 0.5 m 이내라면 누구든지.","노래, 조명, 방 안 출현 이벤트만 합니다."],"testler":["사냥 중 가까이 걷는 사람보다 멀리 달리는 사람에게 간다면 Kormos.","방에서 달리면 70%에서 사냥한다면 Kormos."],"video":"AVukP0nnyzo","renk":"#8fd3ff","ms":{"tur":"kosullu","v":[1.7,2.21],"los":3.65,"yazi":null}},{"id":"deildegast","ad":"Deildegast","koken":"노르웨이의 경계 유령","kanit":["emf","yazi","dots"],"av":[50],"avNot":"50%","hiz":["hizli","normal","yavas"],"hizNot":"3 m/s로 시작, 물건을 하나 쓸 때마다 0.1 감소 (최소 0.4)","gorus":false,"tutsu":90,"ozet":"집을 덜 건드렸을수록 빠르고, 물건을 쓸수록 느려집니다.","guclu":"첫 사냥이 매우 빠릅니다 (3 m/s).","zayif":"팀이 물건(스위치, 수도꼭지, 차단기 등)을 쓸수록 느려집니다.","ozellikler":["서로 다른 물건을 하나 쓸 때마다 속도가 0.1 줄어듭니다 (26개에서 최저 0.4 m/s).","문, 장비, 저주받은 물건은 세지 않습니다. 사냥이 끝나거나 십자가가 막으면 속도가 3으로 돌아갑니다.","문과 조명 스위치는 거의 건드리지 않습니다 (10%)."],"testler":["첫 사냥이 매우 빠르고 조명과 수도꼭지를 쓴 뒤 느려지면 Deildegast."],"video":"","renk":"#b0c4ff","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}}],"msTur":{"sabit":"일정","aralik":"범위","kosullu":"조건부"}};for(var k in T)PH[k]=T[k];var sayi=function(x){return String(x).replace(".",".")};PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};PH.msLos=function(h){return h.ms.los?"시야 확보 시 최대 § m/s".replace("§",sayi(h.ms.los)):"발견 시 가속 없음"};})(typeof window!=="undefined"?window:globalThis);

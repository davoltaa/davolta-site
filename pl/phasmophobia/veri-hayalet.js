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

;(function(g){var PH=g.PH;var T={"kanitlar":[{"id":"emf","ad":"EMF poziom 5","kisa":"EMF 5","renk":"#ff5a4e","ekipman":"Czytnik EMF"},{"id":"dots","ad":"Projektor D.O.T.S.","kisa":"D.O.T.S","renk":"#7bf04a","ekipman":"Projektor D.O.T.S."},{"id":"uv","ad":"Ultrafiolet (odciski)","kisa":"UV","renk":"#b98bff","ekipman":"Latarka UV"},{"id":"orb","ad":"Kula ducha","kisa":"Kula","renk":"#ffd23f","ekipman":"Kamera wideo"},{"id":"yazi","ad":"Pismo ducha","kisa":"Pismo","renk":"#4fc3ff","ekipman":"Książka do pisma ducha"},{"id":"sb","ad":"Spirit Box","kisa":"Spirit Box","renk":"#ff9f43","ekipman":"Spirit Box"},{"id":"buz","ad":"Ujemne temperatury","kisa":"Zimno","renk":"#9ff3ff","ekipman":"Termometr"}],"hayaletler":[{"id":"spirit","ad":"Duch (Spirit)","koken":"Niespokojna dusza","kanit":["emf","sb","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":180,"ozet":"Najzwyklejszy duch. Jedyna różnica to słabość do kadzidła.","guclu":"Nie ma specjalnej mocy.","zayif":"Po kadzidle nie może polować przez 180 sekund (normalnie 90 s).","ozellikler":["Poza polowaniem kadzidło chroni 180 s; drugie kadzidło w tym czasie niczego nie zmienia.","Podczas polowania kadzidło oślepia go na 5 s i uruchamia 180-sekundową ochronę.","Polowanie wywołane przez przeklęty przedmiot ignoruje kadzidło."],"testler":["Użyj kadzidła i włącz stoper: jeśli zapoluje między 90 a 180 s, to NIE jest Duch.","Dwa kadzidła w odstępie 160–170 s to bezpieczne okno testowe."],"video":"KHwq7imT6mM","renk":"#9fe8ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"wraith","ad":"Upiór (Wraith)","koken":"Mściwa zjawa","kanit":["emf","sb","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Teleportuje się obok gracza i nigdy nie wchodzi w sól.","guclu":"Może teleportować się na 3 m od losowego żywego gracza.","zayif":"Zostawia EMF w miejscu teleportacji, więc łatwo go złapać.","ozellikler":["Nie teleportuje się podczas polowania ani gdy cel nie żyje lub jest na zewnątrz (także w furgonetce).","Nigdy nie wchodzi w sól i nie zostawia śladów.","Sól poziomu 3 nie spowalnia go podczas polowania."],"testler":["Odczyt EMF obok gracza z dala od pokoju ducha → podejrzenie Upiora.","Wysyp sól w drzwiach: jeśli duch przeszedł, a sól jest nietknięta, to Upiór."],"video":"ID0DE-5txIQ","renk":"#c9d3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"phantom","ad":"Phantom","koken":"Widziadło","kanit":["sb","uv","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Podczas polowania prawie niewidoczny; patrzenie na niego odbiera poczytalność.","guclu":"Patrzenie na niego szybko obniża poczytalność.","zayif":"Znika po zrobieniu zdjęcia; podczas polowania miga bardzo rzadko.","ozellikler":["Podczas polowania widoczny przez ok. 12% czasu (zwykły duch 31%). Miga co 1,1–2,0 s.","Każdy gracz, który słyszy jego bicie serca (10 m, w polu widzenia), dodaje drużynie 0,5% utraty poczytalności na sekundę.","Poza polowaniem idzie do losowego gracza, zatrzymuje się w promieniu 5 m i zostawia EMF."],"testler":["Przerwy między mignięciami dłuższe niż 1 sekunda podczas polowania → Phantom.","Zrób mu zdjęcie, gdy jest widoczny: jeśli od razu zniknie, to Phantom."],"video":"0-PzkYOusME","renk":"#e6e6ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"poltergeist","ad":"Poltergeist","koken":"Hałaśliwy duch","kanit":["sb","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Rzuca przedmiotami; potrafi cisnąć kilkoma naraz.","guclu":"Rzuca naraz wszystkimi przedmiotami w pobliżu i obniża poczytalność.","zayif":"Bez przedmiotów w pobliżu jego moc jest bezużyteczna.","ozellikler":["Moc wybuchu: każdy przedmiot w zasięgu zabiera 2% poczytalności wszystkim w pokoju.","Podczas polowania rzuca przedmiotem co pół sekundy (~2 na sekundę, normalnie ~1).","Rzucone przez niego przedmioty lecą dużo mocniej niż zwykle.","Od Resonance (listopad 2026) może też dotykać przedmiotów, a nie tylko nimi rzucać."],"testler":["Zbierz w jednym miejscu dużo przedmiotów: jeśli kilka poleci naraz, a poczytalność spadnie o 2% za każdy, to Poltergeist.","Ciągle latające przedmioty podczas polowania to mocny znak."],"video":"HQqfvBgYdL4","renk":"#ffcf8a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"banshee","ad":"Zmora (Banshee)","koken":"Zawodząca kobieta","kanit":["uv","orb","dots"],"av":[50],"avNot":"Poczytalność jej celu 50%","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Wybiera jednego gracza jako cel; średnia drużyny jest bez znaczenia.","guclu":"Patrzy tylko na poczytalność swojego celu; mija innych graczy.","zayif":"Wydaje unikalne krzyki w mikrofonie parabolicznym.","ozellikler":["Zawsze kobieta.","Wybiera nowy cel, gdy jej cel zginie, wyjdzie albo polowanie zacznie się bez celu.","1/3 jej zdarzeń to śpiew; dotknięcie śpiewającej kosztuje 15% poczytalności (normalnie 10%).","Około 1/3 jej paranormalnych dźwięków to jej unikalny krzyk."],"testler":["Jeśli słyszysz krzyk w mikrofonie parabolicznym, to Zmora.","Jeśli podczas polowania mija gracza obok, by gonić kogoś innego, to Zmora.","Jeśli duch jest mężczyzną, na pewno NIE jest to Zmora."],"video":"EPfT1v5pdGs","renk":"#ffb3d9","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"jinn","ad":"Jinn","koken":"Dżin","kanit":["emf","uv","buz"],"av":[50],"avNot":"50%","hiz":["hizli","normal"],"hizNot":"Stałe 2,5 m/s przy włączonym prądzie, gdy jesteś dalej niż 3 m","gorus":true,"tutsu":90,"ozet":"Przy włączonym prądzie bardzo szybko nadchodzi z daleka.","guclu":"Przy włączonym prądzie pędzi do odległego celu z prędkością 2,5 m/s.","zayif":"Wyłącz skrzynkę z bezpiecznikami, a straci i prędkość, i moc.","ozellikler":["Jego moc (przy włączonym prądzie): zabiera 25% poczytalności graczowi w swoim pokoju lub w promieniu 3 m i zostawia EMF na skrzynce z bezpiecznikami.","Nigdy nie wyłącza bezpieczników (może je włączyć).","W promieniu 3 m wraca do normalnej prędkości, potem działa przyspieszenie w polu widzenia."],"testler":["Jeśli przy włączonym prądzie podczas polowania nadchodzi z daleka bardzo szybko i zwalnia w pobliżu, to Jinn.","Poczytalność nagle spadła dokładnie o 25% → podejrzenie Jinna.","Jeśli bezpieczniki wyłączą się same, to NIE Jinn."],"video":"fLkiIBm-2ao","renk":"#ff8f5e","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"mare","ad":"Mara (Mare)","koken":"Koszmar","kanit":["sb","orb","yazi"],"av":[40,60],"avNot":"60%, gdy w jej pokoju jest ciemno, 40%, gdy światło jest włączone","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Kocha ciemność i od razu gasi zapalone przez ciebie światło.","guclu":"W ciemności poluje wcześniej (60%).","zayif":"W oświetlonym pokoju poluje później (40%).","ozellikler":["Nigdy nie zapala światła.","Może od razu zgasić zapalone przez ciebie światło, jeśli jest blisko (do 4 m, szansa 1/7).","Podczas zdarzeń świetlnych zwykle rozbija żarówki (5/9).","Lampy i włączniki ścienne liczą się jako światło; telewizory, komputery i ogniska nie."],"testler":["Zapal światło: jeśli od razu zgaśnie, gdy duch jest blisko, to Mara.","Jeśli poluje przy 60% przy zapalonym świetle, to NIE Mara."],"video":"oAefsnKCr_k","renk":"#8f7bff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"revenant","ad":"Revenant","koken":"Ten, który wraca","kanit":["orb","yazi","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"1 m/s bez celu, 3 m/s, gdy cię zobaczy","gorus":false,"tutsu":90,"ozet":"Gdy zobaczy cię podczas polowania, staje się najszybszym duchem w grze.","guclu":"Rusza z prędkością 3 m/s, gdy tylko zobaczy cel.","zayif":"Bez celu bardzo wolny (1 m/s); ukrycie się to najlepsza obrona.","ozellikler":["Przyspieszenie jest natychmiastowe, nie stopniowe.","Szybko zwalnia, gdy straci cię z oczu (1 m/s w ~2,7 s).","Przeszukuje teren w promieniu 4 m od miejsca, w którym ostatnio cię widział.","Sól poziomu 3 spowalnia go o połowę na 2 s."],"testler":["Jeśli podczas polowania idzie bardzo wolno i nagle rusza, gdy cię zobaczy, to Revenant."],"video":"IqK-2cISDOs","renk":"#9bd17b","ms":{"tur":"kosullu","v":[1,3],"los":null,"yazi":null}},{"id":"shade","ad":"Ułuda (Shade)","koken":"Cień","kanit":["emf","yazi","buz"],"av":[35],"avNot":"35% (nie poluje, gdy w jego pokoju jest gracz)","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Nieśmiały duch. Prawie nic nie robi, gdy jesteś obok.","guclu":"Ukrywa się, gdy w jego pokoju jest gracz, przez co trudniej znaleźć dowody.","zayif":"Poluje późno (35%); nie zaczyna polowania, gdy ktoś jest w jego pokoju.","ozellikler":["Z graczem w pokoju nie rusza drzwi, świateł, przedmiotów, bezpieczników, nie robi zdarzeń ani nie pisze.","W większości zdarzeń jest niewidoczny; jeśli się pokazuje, to zwykle jako cień.","Nigdy nie robi zdarzenia ze śpiewem. Pisze tylko w pustym pokoju."],"testler":["Jeśli aktywność całkiem ustaje, gdy wchodzisz do pokoju, to Ułuda.","Jeśli zapolował powyżej 35%, to NIE Ułuda."],"video":"CMOvdznzsG0","renk":"#7d8597","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"demon","ad":"Demon","koken":"Diabelski byt","kanit":["uv","yazi","buz"],"av":[70],"avNot":"70% (swoją mocą przy każdej poczytalności)","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":60,"ozet":"Najbardziej agresywny duch: poluje wcześnie i często.","guclu":"Swoją mocą może zacząć polowanie bez względu na poczytalność.","zayif":"Kadzidło chroni przed nim tylko 60 s, ale zasięg krucyfiksu jest większy.","ozellikler":["Przerwa między polowaniami 20 s (normalnie 25).","Zasięg krucyfiksu ×1,5: 4,5 / 6 / 7,5 m.","Poza polowaniem kadzidło chroni 60 s."],"testler":["Jeśli zapolował 60–90 s po kadzidle, to najpewniej Demon.","Nowe polowanie 20–25 s po końcu poprzedniego → Demon.","Jeśli krucyfiks spłonął z większej odległości niż zwykle, to Demon."],"video":"nuVUR0CL1HI","renk":"#ff4a4a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yurei","ad":"Yurei","koken":"Japoński duch","kanit":["orb","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Trzaska drzwiami i obniża poczytalność osób w pobliżu.","guclu":"Moc: trzaska drzwiami swojego pokoju, a wszyscy w promieniu 7,5 m tracą 15% poczytalności.","zayif":"Po kadzidle przez 90 s nie wychodzi ze swojego pokoju.","ozellikler":["Moc działa tylko przy otwartych drzwiach; przy zamkniętych nic się nie dzieje.","Po kadzidle nie wędruje, wraca do pokoju i nie pokazuje się w D.O.T.S.","Od Resonance (listopad 2026) może podczas polowania otwierać i zamykać drzwi i rusza nimi szybciej."],"testler":["Jeśli drzwi trzasnęły, a twoja poczytalność spadła o 15%, to Yurei.","Użyj kadzidła w jego pokoju: jeśli przez 90 s nie wyjdzie, to Yurei."],"video":"ZnDfXsr-oEg","renk":"#d0f0ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"oni","ad":"Oni","koken":"Japoński demon","kanit":["emf","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Bardzo aktywny i dobrze widoczny podczas polowania.","guclu":"Z graczami w pobliżu staje się dużo bardziej aktywny.","zayif":"Łatwo go zauważyć, bo podczas polowania jest dobrze widoczny.","ozellikler":["Dotknięcie w zdarzeniu kosztuje 20% poczytalności (normalnie 10%).","Nigdy nie robi zdarzenia z mgłą ani zdarzenia „airball”.","Podczas polowania widoczny przez ok. 64% czasu (normalnie 31%)."],"testler":["Utrata 20% po dotknięciu w zdarzeniu → Oni.","Jeśli podczas polowania widać go prawie cały czas, to Oni.","Jeśli widziałeś zdarzenie z mgłą/dymem, to NIE Oni."],"video":"B70sTBvtxNM","renk":"#ff6b3d","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yokai","ad":"Yokai","koken":"Japońska zjawa","kanit":["sb","orb","dots"],"av":[50,80],"avNot":"80%, gdy w jego pokoju się rozmawia, 50% w ciszy","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Rozmowy go złoszczą, ale podczas polowania słabo słyszy.","guclu":"Może zapolować bardzo wcześnie (80%), gdy w jego pokoju się rozmawia.","zayif":"Podczas polowania słyszy głosy i elektronikę tylko z 2,5 m.","ozellikler":["Jego aktywność rośnie, gdy ktoś mówi w jego pokoju.","Reaguje na pozytywkę z 2,5 m i psuje ją z 0,5 m."],"testler":["Jeśli po rozmowie w jego pokoju zapolował powyżej 75%, to Yokai.","Jeśli podczas polowania nie może cię znaleźć, choć mówisz tuż obok, to Yokai."],"video":"VV_WLBGfAPA","renk":"#c5ff7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"hantu","ad":"Hantu","koken":"Malajski duch","kanit":["uv","orb","buz"],"zorunlu":"buz","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"Szybki w zimnie (2,7), wolny w cieple (1,4)","gorus":false,"tutsu":90,"ozet":"Szybszy w zimnych pokojach, wolniejszy w ciepłych.","guclu":"W zimnych pokojach porusza się bardzo szybko.","zayif":"W ciepłych pokojach jest wolny; trzymaj prąd włączony.","ozellikler":["Prędkość zależy od temperatury pokoju: ≥15°C 1,4 · 12–15 1,75 · 9–12 2,1 · 6–9 2,3 · 3–6 2,4 · 0–3 2,5 · ≤0 2,7 m/s.","Nie przyspiesza w polu widzenia.","Częściej używa bezpieczników i tylko je WYŁĄCZA.","Przy wyłączonym prądzie podczas polowania widać jego mroźny oddech.","Na Koszmarze/Szaleństwie zawsze zostawia dowód ujemnych temperatur."],"testler":["Jeśli przy wyłączonym prądzie widzisz podczas polowania mroźny oddech, to Hantu.","Jeśli jego prędkość zmienia się z pokoju na pokój, to Hantu."],"video":"_0N5fE0mKgw","renk":"#a6f0ff","ms":{"tur":"aralik","v":[1.4,2.7],"los":null,"yazi":null}},{"id":"goryo","ad":"Goryo","koken":"Mściwy duch","kanit":["emf","uv","dots"],"zorunlu":"dots","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Rzadko wychodzi z pokoju; w D.O.T.S. widać go tylko, gdy pokój jest pusty.","guclu":"Nie oddala się od pokoju, więc trudno złapać D.O.T.S.","zayif":"Łatwo go namierzyć, bo zawsze siedzi w tym samym pokoju.","ozellikler":["Jego ulubiony pokój nigdy się nie zmienia. Od Resonance nie zmienia go nawet życzenie poczytalności z Małpiej łapy.","D.O.T.S. pojawia się tylko w jego ulubionym pokoju i tylko gdy nikogo tam nie ma.","Na Koszmarze/Szaleństwie zawsze zostawia dowód D.O.T.S."],"testler":["Jeśli widzisz D.O.T.S. tylko przez kamerę i w pustym pokoju, to Goryo.","Jeśli D.O.T.S. pojawił się, gdy ktoś był w pokoju, to NIE Goryo."],"video":"GJX20slxcJI","renk":"#ffd6a5","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"myling","ad":"Myling","koken":"Skandynawski duch dziecka","kanit":["emf","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Podczas polowania bardzo cichy, poza nim bardzo głośny.","guclu":"Jego kroki podczas polowania słychać tylko z 12 m (normalnie 20 m).","zayif":"Często wydaje paranormalne dźwięki w mikrofonie parabolicznym.","ozellikler":["Paranormalne dźwięki co 64–127 s (normalnie 80–127)."],"testler":["Jeśli podczas polowania elektronika trzeszczy, ale nie słychać kroków, to Myling.","Jeśli dwa paranormalne dźwięki padły w odstępie krótszym niż 80 s, to Myling."],"video":"5ljMOWvl2GM","renk":"#b5e3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"onryo","ad":"Onryo","koken":"Pełen urazy duch","kanit":["sb","orb","buz"],"av":[40,60],"avNot":"60% (40%, gdy w pobliżu pali się płomień); przy 3. płomieniu przy każdej poczytalności","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Boi się ognia; co 3 zgaszone płomienie zaczyna polowanie.","guclu":"Przy co trzecim zgaszonym płomieniu poluje bez względu na poczytalność.","zayif":"Rozpoczęte przez niego polowanie zostaje przerwane, gdy w promieniu 4 m pali się płomień.","ozellikler":["Gasi płomienie w promieniu 5 m; im więcej graczy zginie, tym częściej.","Sprawdzenie płomienia następuje przed krucyfiksem.","Nigdy nie zapala ognia."],"testler":["Jeśli przy niskiej poczytalności zamiast polowania gasną świece/ogień, to Onryo.","Polowanie tuż po zgaszeniu trzeciego płomienia → Onryo."],"video":"NGttbfSnfnc","renk":"#ff9a7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"twins","ad":"Bliźniaki (The Twins)","koken":"Bliźnięta","kanit":["emf","sb","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"1,5 albo 1,9 m/s w każdym polowaniu","gorus":true,"tutsu":90,"ozet":"Jak dwa duchy: działa w dwóch miejscach naraz.","guclu":"Może z daleka wywołać drugą interakcję, żeby cię zmylić.","zayif":"Zdradza się, gdy dwie interakcje następują w odstępie 1–2 s.","ozellikler":["3/10 interakcji następuje z daleka z opóźnieniem 1–2 s.","Każde polowanie zaczyna albo wolno (1,5), albo szybko (1,9)."],"testler":["Ruch drzwi/przedmiotów w dwóch różnych miejscach w odstępie 1–2 s → Bliźniaki.","Jeśli prędkość zmienia się z polowania na polowanie, to Bliźniaki."],"video":"MwPeQBtExjw","renk":"#ffe08a","ms":{"tur":"kosullu","v":[1.5,1.9],"los":3.01,"yazi":null}},{"id":"raiju","ad":"Raiju","koken":"Bestia gromu","kanit":["emf","orb","dots"],"av":[50,65],"avNot":"65%, gdy w pobliżu działa elektronika","hiz":["hizli","normal"],"hizNot":"Stałe 2,5 m/s przy elektronice","gorus":true,"tutsu":90,"ozet":"Żywi się elektroniką i przyspiesza przy włączonych urządzeniach.","guclu":"Przy włączonej elektronice poluje szybko i wcześnie.","zayif":"Gdy elektronika jest daleko, zachowuje się jak zwykły duch.","ozellikler":["Zasięg elektroniki: mała mapa 6 m, średnia 8 m, duża 10 m.","Zakłóca elektronikę z 15 m (normalnie 10 m). Jego bicie serca słychać z 15 m.","Nie liczą się jako elektronika: termometr 1, UV 2, aparat 1, ognisko, zapalniczka, krucyfiks, sól, kadzidło, leki, statyw."],"testler":["Urządzenia zaczynają wariować już z 15 m podczas polowania → Raiju.","Jeśli przy elektronice biegnie szybko ze stałą prędkością, to Raiju."],"video":"_NkNUq54k5g","renk":"#ffe94a","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"obake","ad":"Obake","koken":"Zmiennokształtny","kanit":["emf","orb","uv"],"zorunlu":"uv","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, przyspiesza, gdy cię widzi","gorus":true,"tutsu":90,"ozet":"Zostawia odciski dłoni z sześcioma palcami i zmienia postać podczas polowania.","guclu":"Zostawia mniej odcisków i szybko znikają.","zayif":"Czasem zostawia dziwne odciski z sześcioma palcami.","ozellikler":["Około 1/6 jego odcisków jest dziwnych: dłoń z sześcioma palcami albo 2 lub 5 opuszków.","Przy niektórych mignięciach podczas polowania zmienia się w model innego ducha.","Poza polowaniem ~1/4 jego kroków jest bezgłośna i nie zostawia śladów w soli.","Na Koszmarze/Szaleństwie zawsze zostawia dowód UV."],"testler":["Jeśli widziałeś odcisk dłoni z sześcioma palcami, to na pewno Obake.","Jeśli wygląd ducha zmienił się na chwilę podczas polowania, to Obake."],"video":"AzMpyyuoQK0","renk":"#ffc2e0","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"mimic","ad":"Mimik (The Mimic)","koken":"Naśladowca","kanit":["sb","uv","buz"],"ekstra":"orb","av":[10,35,40,50,60,65,70,74,80],"avNot":"Zależy od naśladowanego ducha","hiz":["yavas","normal","hizli"],"hizNot":"Zależy od naśladowanego ducha","gorus":true,"tutsu":90,"ozet":"Naśladuje inne duchy; zawsze zostawia kule ducha.","guclu":"Co 30–120 s kopiuje zachowanie innego ducha.","zayif":"Kule nie są jego prawdziwym dowodem, ale zawsze się pojawiają: to go zdradza.","ozellikler":["Kule pojawiają się zawsze (jak 4. dowód). Kula zostaje nawet przy mniejszej liczbie dowodów.","Używa czasu kadzidła, zasięgu krucyfiksu i progu polowania kopiowanego ducha.","Jeśli jest mężczyzną, nie naśladuje Zmory ani Dayan."],"testler":["Spirit Box + UV + Ujemne temperatury + KULA → na pewno Mimik.","Jeśli na Koszmarze widzisz 1 dowód + kule, pomyśl o Mimiku."],"video":"KHVUP_HrPBM","renk":"#c0a0ff","ms":{"tur":"kosullu","v":[0.4,3.71],"los":3.71,"yazi":"0,4–3,71 m/s (zależnie od naśladowanego)"}},{"id":"moroi","ad":"Moroi","koken":"Rumuński duch wampira","kanit":["sb","yazi","buz"],"zorunlu":"sb","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"Przyspiesza wraz ze spadkiem poczytalności drużyny (1,5 → 2,25 m/s)","gorus":true,"tutsu":90,"ozet":"Rzuca klątwy, przyspiesza wraz ze spadkiem poczytalności; słaby wobec kadzidła.","guclu":"Przeklina tego, kto dostanie odpowiedź ze Spirit Boxa: jego poczytalność spada dwa razy szybciej.","zayif":"Kadzidło zatrzymuje go podczas polowania na 7 s (normalnie 5).","ozellikler":["Przeklęty gracz traci poczytalność nawet w oświetlonym pokoju. Leki zdejmują klątwę.","Prędkość: 1,5 przy poczytalności 45%+; trochę szybciej co 5% spadku, 2,25 m/s poniżej 5% (~3,7 w polu widzenia).","Na Koszmarze/Szaleństwie zawsze zostawia dowód Spirit Box."],"testler":["Jeśli kadzidło zatrzymało go podczas polowania na dłużej niż 7 s, to Moroi.","Jeśli polowania przyspieszają wraz ze spadkiem poczytalności, to Moroi."],"video":"x-Ot77XIuAg","renk":"#c45cff","ms":{"tur":"aralik","v":[1.5,2.25],"los":3.71,"yazi":null}},{"id":"deogen","ad":"Deogen","koken":"Wszystkowidzący","kanit":["sb","yazi","dots"],"zorunlu":"sb","av":[40],"avNot":"40%","hiz":["hizli","yavas"],"hizNot":"3 m/s z daleka, 0,4 m/s z bliska","gorus":false,"tutsu":90,"ozet":"Zawsze wie, gdzie jesteś, ale blisko bardzo zwalnia.","guclu":"Podczas polowania zawsze zna położenie najbliższego gracza; ukrywanie się nie działa.","zayif":"Bardzo zwalnia, gdy się zbliża; możesz uciec, okrążając go.","ozellikler":["Prędkość wg odległości: >5,3 m 3,0 · ~5 m 2,4 · ~4 m 1,2 · ~3 m 0,6 · \u003c2,4 m 0,4 m/s.","Może odpowiedzieć przez Spirit Box ciężkim oddechem z odległości do 1 m (1/3).","Na Koszmarze/Szaleństwie zawsze zostawia dowód Spirit Box."],"testler":["Jeśli ze Spirit Boxa słychać ciężki, chrapliwy oddech, to Deogen.","Jeśli podczas polowania idzie prosto do twojej kryjówki i zwalnia tuż przy tobie, to Deogen."],"video":"zCpJdmUJeOw","renk":"#ff7070","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}},{"id":"thaye","ad":"Thaye","koken":"Starzejący się duch","kanit":["orb","yazi","dots"],"av":[14,74],"avNot":"74% za młodu, z wiekiem spada do 14%","hiz":["hizli","normal","yavas"],"hizNot":"2,75 m/s za młodu, z wiekiem 1 m/s","gorus":false,"tutsu":90,"ozet":"Na początku bardzo aktywny i szybki; starzeje się i zwalnia, im dłużej jesteś obok.","guclu":"Na początku bardzo szybki i poluje bardzo wcześnie.","zayif":"Starzeje się, gdy przebywasz obok: zwalnia i rzadko poluje.","ozellikler":["Starzeje się co 60–120 s, gdy gracz jest w promieniu 3 m (do 10 razy).","Każdy wiek obniża próg polowania o 6% i prędkość o 0,175 m/s. Nie przyspiesza w polu widzenia.","Wiek, który podaje tablicy Ouija, rośnie, gdy się starzeje."],"testler":["Jeśli pierwsze polowanie jest bardzo szybkie, a kolejne coraz wolniejsze, to Thaye.","Zapytaj tablicę Ouija dwa razy o jego wiek: jeśli wzrósł, to Thaye."],"video":"wndazFO_zV0","renk":"#e8d9a8","ms":{"tur":"aralik","v":[1,2.75],"los":null,"yazi":null}},{"id":"gallu","ad":"Gallu","koken":"Sumeryjski demon","kanit":["emf","uv","sb"],"av":[40,50,60],"avNot":"Wściekły 60%, normalny 50%, zmęczony 40%","hiz":["hizli","normal","yavas"],"hizNot":"Wściekły 1,955 · normalny 1,7 · zmęczony 1,36 m/s","gorus":true,"tutsu":90,"ozet":"Przedmioty ochronne go rozwścieczają; gdy wściekłość mija, męczy się.","guclu":"Sól, kadzidło lub krucyfiks go rozwścieczają: przyspiesza i poluje wcześnie.","zayif":"Po wściekłym polowaniu się męczy: jest wolny i poluje późno.","ozellikler":["Ma trzy stany: normalny → (użyto przedmiotu) wściekły → (koniec polowania) zmęczony → (użyto przedmiotu) normalny.","Zasięg krucyfiksu bardzo krótki, gdy jest wściekły: 1 / 2 / 3 m; długi, gdy zmęczony: 4 / 5 / 6 m.","Kadzidło zatrzymuje go podczas polowania na 4 / 5 / 6 s (wściekły / normalny / zmęczony).","Wściekły wchodzi w sól, nie naruszając jej."],"testler":["Jeśli po wysypaniu soli duch przeszedł przez nią, nie naruszając jej, to Gallu (albo Upiór).","Jeśli krucyfiks nie spłonął nawet z bardzo bliska, to Gallu."],"video":"b6D6ZDEHIlQ","renk":"#ff5d5d","ms":{"tur":"kosullu","v":[1.36,1.7,1.955],"los":3.23,"yazi":null}},{"id":"dayan","ad":"Dayan","koken":"Wiedźma","kanit":["emf","orb","sb"],"av":[45,50,65],"avNot":"65%, gdy najbliższy gracz w promieniu 10 m się rusza, 45%, gdy stoi","hiz":["hizli","yavas","normal"],"hizNot":"2,25, gdy się ruszasz, 1,2 m/s, gdy stoisz","gorus":true,"tutsu":90,"ozet":"Przyspiesza, gdy się ruszasz, i zwalnia, gdy zamierasz.","guclu":"Poluje szybko i wcześnie, gdy pobliski gracz się rusza.","zayif":"Bardzo zwalnia, gdy w ogóle się nie ruszasz.","ozellikler":["Patrzy tylko na najbliższego gracza (nawet przez ściany i piętra).","Ruch = wciśnięcie klawisza chodzenia; nawet chodzenie w ścianę się liczy.","Zawsze kobieta."],"testler":["Zatrzymaj się podczas polowania i nie ruszaj: jeśli duch wyraźnie zwolni, to Dayan.","Jeśli duch jest mężczyzną, na pewno NIE jest to Dayan."],"video":"lo9QZfUVNk4","renk":"#ff9ad5","ms":{"tur":"kosullu","v":[1.2,1.7,2.25],"los":2.81,"yazi":null}},{"id":"obambo","ad":"Obambo","koken":"Duch z Afryki Środkowej","kanit":["yazi","uv","dots"],"av":[10,65],"avNot":"Spokojny 10%, agresywny 65%","hiz":["yavas","hizli"],"hizNot":"Spokojny 1,445 · agresywny 1,955 m/s","gorus":true,"tutsu":90,"ozet":"Co 2 minuty przełącza się między stanem spokojnym a agresywnym.","guclu":"W stanie agresywnym poluje bardzo wcześnie i bardzo szybko.","zayif":"W stanie spokojnym prawie nigdy nie poluje (10%).","ozellikler":["Przez pierwsze 60 s po otwarciu drzwi jest spokojny, potem co 120 s zmienia stan.","Agresywne polowania są o 20% krótsze.","Jeśli zmieni stan w trakcie polowania, zmienia się też jego prędkość."],"testler":["Jeśli aktywność rośnie i spada falami co 2 minuty, to Obambo.","Jeśli w trakcie polowania jego prędkość nagle się zmienia, to Obambo."],"video":"z_Re-5a6lsw","renk":"#7ae0b0","ms":{"tur":"kosullu","v":[1.445,1.955],"los":3.23,"yazi":null}},{"id":"aswang","ad":"Aswang","koken":"Filipiński potwór","kanit":["buz","yazi","dots"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"Zaczyna od 1,53 m/s; najszybsze przyspieszenie w polu widzenia","gorus":true,"tutsu":90,"ozet":"Zaczyna wolno, ale gdy cię widzi, przyspiesza najszybciej w grze.","guclu":"W polu widzenia przyspiesza szybciej niż jakikolwiek duch (maksimum w ~8,7 s).","zayif":"Nie może zabić gracza ukrytego w szafce/szafie: polowanie się kończy.","ozellikler":["Maks. prędkość ~2,52 m/s. Po utracie kontaktu wzrokowego zwalnia bardzo powoli (~65 s).","Pamięta gracza znalezionego w szafce; w następnym polowaniu idzie prosto do niego."],"testler":["Jeśli schowałeś się w szafce, a polowanie nagle się skończyło, to Aswang.","Jeśli kolejne polowanie od razu kieruje się do tego samego gracza, to Aswang."],"video":"d6ASwOk-tIs","renk":"#d96b6b","ms":{"tur":"sabit","v":[1.53],"los":2.53,"yazi":null}},{"id":"kormos","ad":"Kormos","koken":"Łowca dźwięków","kanit":["orb","sb","uv"],"av":[50,70],"avNot":"70%, gdy ktoś biega w jego pokoju","hiz":["normal","hizli"],"hizNot":"1,7 m/s; podążając za dźwiękiem, rośnie z 2,2 do 3,65","gorus":true,"tutsu":90,"ozet":"Podczas polowania słyszy kroki z bardzo daleka; wybiera biegnącego gracza.","guclu":"Bieg słychać z 30 m, chód z 15 m, kucanie z 10 m (to samo piętro).","zayif":"Widzi tylko na 5 m; trudno mu dotrzeć do cichych graczy.","ozellikler":["Najpierw celuje w biegnących, potem w idących, potem w kucających.","Zabija dotykiem: każdego w promieniu 0,5 m.","Robi tylko zdarzenia ze śpiewem, światłem i pojawieniem się w pokoju."],"testler":["Jeśli podczas polowania idzie do odległego biegnącego zamiast do idącego obok, to Kormos.","Jeśli zapoluje przy 70%, gdy biegasz w jego pokoju, to Kormos."],"video":"AVukP0nnyzo","renk":"#8fd3ff","ms":{"tur":"kosullu","v":[1.7,2.21],"los":3.65,"yazi":null}},{"id":"deildegast","ad":"Deildegast","koken":"Norweski duch granic","kanit":["emf","yazi","dots"],"av":[50],"avNot":"50%","hiz":["hizli","normal","yavas"],"hizNot":"Zaczyna od 3 m/s, za każdy użyty przedmiot −0,1 (minimum 0,4)","gorus":false,"tutsu":90,"ozet":"Im mniej dotykano w domu, tym jest szybszy. Zwalnia, gdy używacie rzeczy.","guclu":"Jego pierwsze polowanie jest bardzo szybkie (3 m/s).","zayif":"Zwalnia, gdy drużyna używa przedmiotów (włączniki, krany, bezpieczniki...).","ozellikler":["Każdy INNY użyty przedmiot obniża prędkość o 0,1 (minimum 0,4 m/s przy 26 przedmiotach).","Drzwi, sprzęt i przeklęte przedmioty się nie liczą. Prędkość wraca do 3 po polowaniu lub gdy zatrzyma go krucyfiks.","Rzadko rusza drzwi i włączniki światła (10%)."],"testler":["Jeśli pierwsze polowanie jest bardzo szybkie, a po użyciu świateł i kranów zwalnia, to Deildegast."],"video":"","renk":"#b0c4ff","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}}],"msTur":{"sabit":"Stała","aralik":"Zakres","kosullu":"Warunkowa"}};for(var k in T)PH[k]=T[k];var sayi=function(x){return String(x).replace(".",",")};PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};PH.msLos=function(h){return h.ms.los?"do § m/s przy kontakcie wzrokowym".replace("§",sayi(h.ms.los)):"nie przyspiesza w polu widzenia"};})(typeof window!=="undefined"?window:globalThis);

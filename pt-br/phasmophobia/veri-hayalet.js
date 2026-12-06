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

;(function(g){var PH=g.PH;var T={"kanitlar":[{"id":"emf","ad":"EMF Nível 5","kisa":"EMF 5","renk":"#ff5a4e","ekipman":"Leitor de EMF"},{"id":"dots","ad":"Projetor D.O.T.S.","kisa":"D.O.T.S","renk":"#7bf04a","ekipman":"Projetor D.O.T.S."},{"id":"uv","ad":"Ultravioleta (digitais)","kisa":"UV","renk":"#b98bff","ekipman":"Lanterna UV"},{"id":"orb","ad":"Orbe Fantasma","kisa":"Orbe","renk":"#ffd23f","ekipman":"Câmera de Vídeo"},{"id":"yazi","ad":"Escrita Fantasma","kisa":"Escrita","renk":"#4fc3ff","ekipman":"Livro de Escrita Fantasma"},{"id":"sb","ad":"Spirit Box","kisa":"Spirit Box","renk":"#ff9f43","ekipman":"Spirit Box"},{"id":"buz","ad":"Temperaturas Congelantes","kisa":"Frio","renk":"#9ff3ff","ekipman":"Termômetro"}],"hayaletler":[{"id":"spirit","ad":"Espírito (Spirit)","koken":"Uma alma inquieta","kanit":["emf","sb","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":180,"ozet":"O fantasma mais comum. A única diferença é a fraqueza ao incenso.","guclu":"Não tem poder especial.","zayif":"Não pode caçar por 180 segundos depois do incenso (normalmente 90 s).","ozellikler":["Fora da caçada, o incenso protege por 180 s; um segundo incenso nesse tempo não muda nada.","Durante a caçada, o incenso o cega por 5 s e inicia a proteção de 180 s.","Uma caçada iniciada por item amaldiçoado ignora o incenso."],"testler":["Use incenso e inicie um cronômetro: se caçar entre 90 e 180 s, NÃO é um Espírito.","Acender dois incensos com 160–170 s de intervalo é uma janela de teste segura."],"video":"KHwq7imT6mM","renk":"#9fe8ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"wraith","ad":"Espectro (Wraith)","koken":"Um espectro vingativo","kanit":["emf","sb","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Se teleporta para perto de um jogador e nunca pisa no sal.","guclu":"Pode se teleportar para até 3 m de um jogador vivo aleatório.","zayif":"Deixa EMF onde se teleporta, então é fácil de pegar.","ozellikler":["Não se teleporta durante a caçada, nem se o alvo estiver morto ou fora (inclusive no caminhão).","Nunca pisa no sal e não deixa pegadas.","Sal de nível 3 não o desacelera na caçada."],"testler":["Leitura de EMF perto de um jogador, longe da sala do fantasma → suspeita de Espectro.","Jogue sal numa porta: se o fantasma passar e o sal continuar intacto, é um Espectro."],"video":"ID0DE-5txIQ","renk":"#c9d3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"phantom","ad":"Aparição (Phantom)","koken":"Uma visagem","kanit":["sb","uv","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Quase invisível na caçada; olhar para ele tira sanidade.","guclu":"Olhar para ele derruba sua sanidade rapidamente.","zayif":"Some quando é fotografado; pisca muito pouco na caçada.","ozellikler":["Fica visível cerca de 12% do tempo na caçada (31% num fantasma normal). Pisca a cada 1,1–2,0 s.","Cada jogador que ouve o batimento cardíaco (10 m, linha de visão) adiciona 0,5% de perda extra de sanidade por segundo para a equipe.","Fora da caçada anda até um jogador aleatório, para a menos de 5 m e deixa EMF."],"testler":["Intervalo entre piscadas maior que 1 segundo na caçada → Aparição.","Tire uma foto enquanto ele está visível: se sumir na hora, é uma Aparição."],"video":"0-PzkYOusME","renk":"#e6e6ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"poltergeist","ad":"Poltergeist","koken":"Um fantasma barulhento","kanit":["sb","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Arremessa objetos; pode lançar várias coisas ao mesmo tempo.","guclu":"Arremessa todos os objetos próximos de uma vez e derruba a sanidade.","zayif":"Sem objetos por perto, o poder não serve para nada.","ozellikler":["Poder de explosão: cada objeto no alcance tira 2% de sanidade de todos na sala.","Na caçada arremessa um objeto a cada meio segundo (~2 por segundo, normalmente ~1).","Os objetos que ele arremessa voam com muito mais força que o normal.","Desde Resonance (novembro de 2026) também pode tocar em objetos em vez de só arremessá-los."],"testler":["Junte vários objetos num lugar: se vários voarem de uma vez e sua sanidade cair 2% por objeto, é um Poltergeist.","Objetos voando sem parar durante a caçada é um sinal forte."],"video":"HQqfvBgYdL4","renk":"#ffcf8a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"banshee","ad":"Banshee","koken":"Uma mulher que lamenta","kanit":["uv","orb","dots"],"av":[50],"avNot":"Sanidade do próprio alvo 50%","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Escolhe um único jogador como alvo; ignora a média da equipe.","guclu":"Só olha a sanidade do alvo; passa direto pelos outros jogadores.","zayif":"Solta gritos únicos no microfone parabólico.","ozellikler":["Sempre feminina.","Escolhe um novo alvo se o alvo morrer, sair, ou se uma caçada começar sem alvo.","1/3 dos eventos são de canto; tocar no canto tira 15% de sanidade (normalmente 10%).","Cerca de 1/3 dos sons paranormais são o grito único dela."],"testler":["Se ouvir um grito no microfone parabólico, é uma Banshee.","Se na caçada ela passa pelo jogador ao lado para perseguir outro, é uma Banshee.","Se o fantasma for homem, com certeza NÃO é uma Banshee."],"video":"EPfT1v5pdGs","renk":"#ffb3d9","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"jinn","ad":"Jinn","koken":"Um gênio","kanit":["emf","uv","buz"],"av":[50],"avNot":"50%","hiz":["hizli","normal"],"hizNot":"2,5 m/s constantes com a energia ligada e se você estiver a mais de 3 m","gorus":true,"tutsu":90,"ozet":"Com a energia ligada, chega muito rápido de longe.","guclu":"Com a energia ligada, corre até um alvo distante a 2,5 m/s.","zayif":"Se você desligar o disjuntor, ele perde a velocidade e o poder.","ozellikler":["Poder (com a energia ligada): tira 25% de sanidade de um jogador na sala dele ou a até 3 m e deixa EMF no disjuntor.","Nunca desliga o disjuntor (mas pode ligá-lo).","A menos de 3 m volta à velocidade normal e a aceleração por linha de visão entra em ação."],"testler":["Com a energia ligada, se na caçada ele chega muito rápido de longe e desacelera ao se aproximar, é um Jinn.","A sanidade caiu de repente exatamente 25%? → suspeita de Jinn.","Se o disjuntor desligar sozinho, NÃO é um Jinn."],"video":"fLkiIBm-2ao","renk":"#ff8f5e","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"mare","ad":"Mare","koken":"Pesadelo","kanit":["sb","orb","yazi"],"av":[40,60],"avNot":"60% se a sala estiver escura, 40% se a luz estiver acesa","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Adora o escuro e apaga na hora as luzes que você acende.","guclu":"Caça mais cedo (60%) no escuro.","zayif":"Caça mais tarde (40%) em sala iluminada.","ozellikler":["Nunca acende luzes.","Pode apagar na hora uma luz que você acendeu se estiver perto (até 4 m, 1/7 de chance).","Em eventos de luz costuma estourar as lâmpadas (5/9).","Abajures e interruptores contam como luz; TV, computador e fogueira não."],"testler":["Acenda uma luz: se ela apagar na hora com o fantasma perto, é uma Mare.","Se caçar a 60% com a luz acesa, NÃO é uma Mare."],"video":"oAefsnKCr_k","renk":"#8f7bff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"revenant","ad":"Revenant","koken":"Aquele que retorna","kanit":["orb","yazi","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"1 m/s sem alvo, 3 m/s quando te vê","gorus":false,"tutsu":90,"ozet":"Vira o fantasma mais rápido do jogo quando te vê durante a caçada.","guclu":"Corre a 3 m/s assim que vê o alvo.","zayif":"Muito lento (1 m/s) sem alvo; se esconder é a melhor defesa.","ozellikler":["A aceleração é instantânea, não gradual.","Desacelera rápido quando te perde de vista (1 m/s em ~2,7 s).","Procura num raio de 4 m de onde te viu pela última vez.","Sal de nível 3 o deixa com metade da velocidade por 2 s."],"testler":["Se anda muito devagar na caçada e de repente dispara ao te ver, é um Revenant."],"video":"IqK-2cISDOs","renk":"#9bd17b","ms":{"tur":"kosullu","v":[1,3],"los":null,"yazi":null}},{"id":"shade","ad":"Sombra (Shade)","koken":"Um vulto","kanit":["emf","yazi","buz"],"av":[35],"avNot":"35% (não caça com um jogador na sala dele)","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Um fantasma tímido. Quase não faz nada quando você está perto.","guclu":"Se esconde quando há um jogador na sala dele, dificultando achar evidências.","zayif":"Caça tarde (35%); não inicia caçada com alguém na sala dele.","ozellikler":["Com um jogador na sala dele não mexe em portas, luzes, objetos, eventos, disjuntor nem escrita.","Fica invisível na maioria dos eventos; quando aparece, costuma ser como sombra.","Nunca faz o evento de canto. Só escreve com a sala vazia."],"testler":["Se a atividade para por completo quando você entra na sala, é uma Sombra.","Se caçou acima de 35%, NÃO é uma Sombra."],"video":"CMOvdznzsG0","renk":"#7d8597","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"demon","ad":"Demônio (Demon)","koken":"Uma criatura infernal","kanit":["uv","yazi","buz"],"av":[70],"avNot":"70% (com o poder, em qualquer sanidade)","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":60,"ozet":"O fantasma mais agressivo: caça cedo e com frequência.","guclu":"Com o poder pode iniciar uma caçada independente da sanidade.","zayif":"O incenso só o segura por 60 s, mas o alcance do crucifixo é maior.","ozellikler":["Espera entre caçadas de 20 s (normalmente 25).","Alcance do crucifixo ×1,5: 4,5 / 6 / 7,5 m.","Fora da caçada, o incenso protege por 60 s."],"testler":["Se caçou 60–90 s depois do incenso, provavelmente é um Demônio.","Nova caçada 20–25 s depois do fim da anterior → Demônio.","Se um crucifixo queimou a uma distância maior que o normal, é um Demônio."],"video":"nuVUR0CL1HI","renk":"#ff4a4a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yurei","ad":"Yurei","koken":"Um espírito japonês","kanit":["orb","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Bate portas com força e derruba a sanidade de quem está perto.","guclu":"Poder: bate a porta da sala dele e todos a até 7,5 m perdem 15% de sanidade.","zayif":"Não sai da sala por 90 s depois do incenso.","ozellikler":["O poder só funciona com a porta aberta; com a porta fechada, nada acontece.","Depois do incenso não vagueia, volta para a sala e não mostra D.O.T.S.","Desde Resonance (novembro de 2026) pode abrir e fechar portas na caçada e mexe nelas mais rápido."],"testler":["Se uma porta bateu com força e sua sanidade caiu 15%, é um Yurei.","Use incenso na sala dele: se não sair por 90 s, é um Yurei."],"video":"ZnDfXsr-oEg","renk":"#d0f0ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"oni","ad":"Oni","koken":"Um demônio japonês","kanit":["emf","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Muito ativo e muito visível na caçada.","guclu":"Fica bem mais ativo com jogadores por perto.","zayif":"Fácil de notar porque fica muito visível na caçada.","ozellikler":["Se te tocar num evento, tira 20% de sanidade (normalmente 10%).","Nunca faz o evento de névoa nem o de \"bola de ar\".","Fica visível cerca de 64% do tempo na caçada (normalmente 31%)."],"testler":["Perda de 20% depois de te tocar num evento → Oni.","Se fica visível quase o tempo todo na caçada, é um Oni.","Se você viu um evento de névoa/fumaça, NÃO é um Oni."],"video":"B70sTBvtxNM","renk":"#ff6b3d","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yokai","ad":"Yokai","koken":"Um espírito japonês","kanit":["sb","orb","dots"],"av":[50,80],"avNot":"80% se falarem na sala dele, 50% em silêncio","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Falar o irrita, mas ele ouve mal durante a caçada.","guclu":"Pode caçar muito cedo (80%) quando falam na sala dele.","zayif":"Na caçada só ouve vozes e eletrônicos a até 2,5 m.","ozellikler":["A atividade aumenta quando alguém fala na sala dele.","Reage à caixa de música a 2,5 m e a quebra a 0,5 m."],"testler":["Se caçou acima de 75% depois de vocês falarem na sala, é um Yokai.","Se na caçada não te encontra mesmo você falando do lado, é um Yokai."],"video":"VV_WLBGfAPA","renk":"#c5ff7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"hantu","ad":"Hantu","koken":"Um fantasma malaio","kanit":["uv","orb","buz"],"zorunlu":"buz","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"Rápido no frio (2,7), lento no calor (1,4)","gorus":false,"tutsu":90,"ozet":"Mais rápido em salas frias, mais lento nas quentes.","guclu":"Se move muito rápido em salas frias.","zayif":"É lento em salas quentes; mantenha a energia ligada.","ozellikler":["Velocidade conforme a temperatura da sala: ≥15°C 1,4 · 12–15 1,75 · 9–12 2,1 · 6–9 2,3 · 3–6 2,4 · 0–3 2,5 · ≤0 2,7 m/s.","Não acelera ao te ver.","Usa o disjuntor com mais frequência e só o DESLIGA.","Com a energia desligada, solta respiração gelada na caçada.","No Pesadelo/Insanidade sempre mantém a evidência de temperaturas congelantes."],"testler":["Se com a energia desligada você vê respiração gelada na caçada, é um Hantu.","Se a velocidade muda de sala para sala, é um Hantu."],"video":"_0N5fE0mKgw","renk":"#a6f0ff","ms":{"tur":"aralik","v":[1.4,2.7],"los":null,"yazi":null}},{"id":"goryo","ad":"Goryo","koken":"Um espírito vingativo","kanit":["emf","uv","dots"],"zorunlu":"dots","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Quase não sai da sala; só aparece no D.O.T.S. com a sala vazia.","guclu":"Não se afasta da sala, então é difícil pegar o D.O.T.S.","zayif":"Fácil de achar porque fica sempre na mesma sala.","ozellikler":["A sala favorita nunca muda. Desde Resonance, nem o desejo de sanidade da Pata de Macaco a muda.","O D.O.T.S. só aparece na sala favorita e sem ninguém dentro.","No Pesadelo/Insanidade sempre mantém a evidência D.O.T.S."],"testler":["Se você só vê o D.O.T.S. pela câmera e com a sala vazia, é um Goryo.","Se o D.O.T.S. apareceu com alguém na sala, NÃO é um Goryo."],"video":"GJX20slxcJI","renk":"#ffd6a5","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"myling","ad":"Myling","koken":"Um espírito infantil escandinavo","kanit":["emf","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Muito silencioso na caçada, muito barulhento fora dela.","guclu":"Os passos na caçada só são ouvidos a até 12 m (normalmente 20 m).","zayif":"Faz sons paranormais com frequência no microfone parabólico.","ozellikler":["Sons paranormais a cada 64–127 s (normalmente 80–127)."],"testler":["Se os eletrônicos chiam na caçada mas você não ouve passos, é um Myling.","Se dois sons paranormais vieram com menos de 80 s de intervalo, é um Myling."],"video":"5ljMOWvl2GM","renk":"#b5e3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"onryo","ad":"Onryo","koken":"Um espírito rancoroso","kanit":["sb","orb","buz"],"av":[40,60],"avNot":"60% (40% se houver chama acesa perto); em qualquer sanidade na 3ª chama","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Tem medo de fogo; inicia uma caçada a cada 3 chamas que apaga.","guclu":"Caça independente da sanidade a cada terceira chama que apaga.","zayif":"Uma caçada que ele inicia é cancelada se houver chama acesa a até 4 m.","ozellikler":["Apaga chamas a até 5 m; faz isso com mais frequência conforme mais jogadores morrem.","A checagem da chama acontece antes do crucifixo.","Nunca acende fogo."],"testler":["Se com sanidade baixa velas/fogo se apagam em vez de vir uma caçada, é um Onryo.","Caçada logo depois que a terceira chama se apaga → Onryo."],"video":"NGttbfSnfnc","renk":"#ff9a7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"twins","ad":"Os Gêmeos (The Twins)","koken":"Os gêmeos","kanit":["emf","sb","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"1,5 ou 1,9 m/s a cada caçada","gorus":true,"tutsu":90,"ozet":"Como dois fantasmas: interage em dois lugares ao mesmo tempo.","guclu":"Pode fazer uma segunda interação de longe para te confundir.","zayif":"Se entrega quando duas interações acontecem com 1–2 s de intervalo.","ozellikler":["3/10 das interações vêm de longe, com 1–2 s de atraso.","Em cada caçada começa lento (1,5) ou rápido (1,9)."],"testler":["Porta/objeto se mexendo em dois lugares diferentes com 1–2 s de intervalo → Gêmeos.","Se a velocidade muda de uma caçada para outra, são Os Gêmeos."],"video":"MwPeQBtExjw","renk":"#ffe08a","ms":{"tur":"kosullu","v":[1.5,1.9],"los":3.01,"yazi":null}},{"id":"raiju","ad":"Raiju","koken":"Uma fera do trovão","kanit":["emf","orb","dots"],"av":[50,65],"avNot":"65% se houver eletrônicos ligados por perto","hiz":["hizli","normal"],"hizNot":"2,5 m/s constantes perto de eletrônicos","gorus":true,"tutsu":90,"ozet":"Se alimenta de eletrônicos e acelera perto de aparelhos ligados.","guclu":"Caça rápido e cedo perto de eletrônicos ligados.","zayif":"Com os eletrônicos longe, age como um fantasma normal.","ozellikler":["Alcance dos eletrônicos: mapa pequeno 6 m, médio 8 m, grande 10 m.","Interfere nos eletrônicos a 15 m (normalmente 10 m). O batimento cardíaco é ouvido a 15 m.","Não contam como eletrônicos: Termômetro 1, UV 2, Câmera Fotográfica 1, fogueira, isqueiro, crucifixo, sal, incenso, remédio e tripé."],"testler":["Aparelhos começam a falhar a 15 m durante a caçada → Raiju.","Se corre rápido e constante perto de eletrônicos, é um Raiju."],"video":"_NkNUq54k5g","renk":"#ffe94a","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"obake","ad":"Obake","koken":"Um metamorfo","kanit":["emf","orb","uv"],"zorunlu":"uv","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1,7 m/s, acelera ao te ver","gorus":true,"tutsu":90,"ozet":"Deixa marcas de mão com seis dedos e muda de forma na caçada.","guclu":"Deixa menos digitais e elas somem rápido.","zayif":"Às vezes deixa marcas estranhas de seis dedos.","ozellikler":["Cerca de 1/6 das marcas são estranhas: mão de seis dedos ou 2 ou 5 pontas de dedos.","Em certas piscadas na caçada vira outro modelo de fantasma.","Fora da caçada ~1/4 dos passos são silenciosos e não deixam marca no sal.","No Pesadelo/Insanidade sempre mantém a evidência UV."],"testler":["Se viu uma marca de mão com seis dedos, com certeza é um Obake.","Se a aparência do fantasma mudou por um instante na caçada, é um Obake."],"video":"AzMpyyuoQK0","renk":"#ffc2e0","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"mimic","ad":"Mímico (The Mimic)","koken":"Um imitador","kanit":["sb","uv","buz"],"ekstra":"orb","av":[10,35,40,50,60,65,70,74,80],"avNot":"Depende do fantasma imitado","hiz":["yavas","normal","hizli"],"hizNot":"Depende do fantasma imitado","gorus":true,"tutsu":90,"ozet":"Imita outros fantasmas; sempre deixa orbes fantasma.","guclu":"Copia o comportamento de outro fantasma a cada 30–120 s.","zayif":"Os orbes não são a evidência real dele, mas sempre aparecem: isso o entrega.","ozellikler":["Orbes sempre aparecem (como uma 4ª evidência). O orbe fica mesmo com menos evidências.","Usa o tempo de incenso, o alcance do crucifixo e o limite de caçada do fantasma que copia.","Se for homem, não imita a Banshee nem a Dayan."],"testler":["Spirit Box + UV + Temperaturas Congelantes + ORBE → com certeza Mímico.","No Pesadelo, se vir 1 evidência + orbes, considere o Mímico."],"video":"KHVUP_HrPBM","renk":"#c0a0ff","ms":{"tur":"kosullu","v":[0.4,3.71],"los":3.71,"yazi":"0,4–3,71 m/s (depende do imitado)"}},{"id":"moroi","ad":"Moroi","koken":"Um espírito vampiro romeno","kanit":["sb","yazi","buz"],"zorunlu":"sb","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"Acelera conforme a sanidade da equipe cai (1,5 → 2,25 m/s)","gorus":true,"tutsu":90,"ozet":"Amaldiçoa, acelera conforme a sanidade cai; fraco ao incenso.","guclu":"Amaldiçoa quem recebe resposta da Spirit Box: a sanidade dessa pessoa cai duas vezes mais rápido.","zayif":"O incenso o para por 7 s na caçada (normalmente 5).","ozellikler":["Um jogador amaldiçoado perde sanidade mesmo em sala iluminada. O remédio tira a maldição.","Velocidade: 1,5 com 45%+ de sanidade; um pouco mais rápido a cada 5% a menos, 2,25 m/s abaixo de 5% (~3,7 com linha de visão).","No Pesadelo/Insanidade sempre mantém a evidência Spirit Box."],"testler":["Se o incenso o parou por mais de 7 s na caçada, é um Moroi.","Se as caçadas ficam mais rápidas conforme a sanidade cai, é um Moroi."],"video":"x-Ot77XIuAg","renk":"#c45cff","ms":{"tur":"aralik","v":[1.5,2.25],"los":3.71,"yazi":null}},{"id":"deogen","ad":"Deogen","koken":"Aquele que tudo vê","kanit":["sb","yazi","dots"],"zorunlu":"sb","av":[40],"avNot":"40%","hiz":["hizli","yavas"],"hizNot":"3 m/s de longe, 0,4 m/s de perto","gorus":false,"tutsu":90,"ozet":"Sempre sabe onde você está, mas desacelera muito quando chega perto.","guclu":"Na caçada sempre sabe onde está o jogador mais próximo; se esconder não adianta.","zayif":"Desacelera muito ao se aproximar; dá para fugir dando voltas ao redor dele.","ozellikler":["Velocidade pela distância: >5,3 m 3,0 · ~5 m 2,4 · ~4 m 1,2 · ~3 m 0,6 · \u003c2,4 m 0,4 m/s.","Pode responder à Spirit Box com respiração pesada a até 1 m (1/3).","No Pesadelo/Insanidade sempre mantém a evidência Spirit Box."],"testler":["Se vier uma respiração pesada e rouca pela Spirit Box, é um Deogen.","Se na caçada ele vai direto ao seu esconderijo e fica lento do seu lado, é um Deogen."],"video":"zCpJdmUJeOw","renk":"#ff7070","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}},{"id":"thaye","ad":"Thaye","koken":"Um espírito que envelhece","kanit":["orb","yazi","dots"],"av":[14,74],"avNot":"74% quando jovem, cai até 14% ao envelhecer","hiz":["hizli","normal","yavas"],"hizNot":"2,75 m/s quando jovem, 1 m/s ao envelhecer","gorus":false,"tutsu":90,"ozet":"No começo é muito ativo e rápido; envelhece e fica lento quanto mais tempo você passa perto.","guclu":"No começo é muito rápido e caça muito cedo.","zayif":"Envelhece enquanto você fica perto: fica lento e caça pouco.","ozellikler":["Envelhece a cada 60–120 s enquanto houver um jogador a até 3 m (até 10 vezes).","Cada idade reduz o limite de caçada em 6% e a velocidade em 0,175 m/s. Não acelera ao te ver.","A idade que ele diz no Ouija aumenta conforme envelhece."],"testler":["Se a primeira caçada é muito rápida e as seguintes vão ficando lentas, é um Thaye.","Pergunte a idade no Tabuleiro Ouija duas vezes: se aumentou, é um Thaye."],"video":"wndazFO_zV0","renk":"#e8d9a8","ms":{"tur":"aralik","v":[1,2.75],"los":null,"yazi":null}},{"id":"gallu","ad":"Gallu","koken":"Um demônio sumério","kanit":["emf","uv","sb"],"av":[40,50,60],"avNot":"Furioso 60%, normal 50%, cansado 40%","hiz":["hizli","normal","yavas"],"hizNot":"Furioso 1,955 · normal 1,7 · cansado 1,36 m/s","gorus":true,"tutsu":90,"ozet":"Itens de proteção o enfurecem; quando a fúria passa, ele se cansa.","guclu":"Sal, incenso ou crucifixo o enfurecem: acelera e caça cedo.","zayif":"Depois de uma caçada furiosa fica cansado: lento e caça tarde.","ozellikler":["Tem três estados: normal → (item usado) furioso → (fim da caçada) cansado → (item usado) normal.","Alcance do crucifixo bem curto quando furioso: 1 / 2 / 3 m; longo quando cansado: 4 / 5 / 6 m.","O incenso o para na caçada por 4 / 5 / 6 s (furioso / normal / cansado).","Furioso, pisa no sal sem mexer nele."],"testler":["Se depois de jogar sal o fantasma passou por ele sem mexer, é um Gallu (ou um Espectro).","Se um crucifixo não queimou nem bem perto, é um Gallu."],"video":"b6D6ZDEHIlQ","renk":"#ff5d5d","ms":{"tur":"kosullu","v":[1.36,1.7,1.955],"los":3.23,"yazi":null}},{"id":"dayan","ad":"Dayan","koken":"Uma bruxa","kanit":["emf","orb","sb"],"av":[45,50,65],"avNot":"65% se o jogador mais próximo a até 10 m estiver se mexendo, 45% se estiver parado","hiz":["hizli","yavas","normal"],"hizNot":"2,25 se você se mexe, 1,2 m/s se fica parado","gorus":true,"tutsu":90,"ozet":"Acelera se você se mexe, desacelera se você fica parado.","guclu":"Caça rápido e cedo se um jogador próximo se mexe.","zayif":"Desacelera muito se você não se mexer nada.","ozellikler":["Só olha o jogador mais próximo (mesmo atrás de paredes ou andares).","Mexer-se = apertar uma tecla de andar; até andar contra a parede conta.","Sempre feminina."],"testler":["Pare e fique imóvel na caçada: se o fantasma desacelerar claramente, é uma Dayan.","Se o fantasma for homem, com certeza NÃO é uma Dayan."],"video":"lo9QZfUVNk4","renk":"#ff9ad5","ms":{"tur":"kosullu","v":[1.2,1.7,2.25],"los":2.81,"yazi":null}},{"id":"obambo","ad":"Obambo","koken":"Um espírito da África Central","kanit":["yazi","uv","dots"],"av":[10,65],"avNot":"Calmo 10%, agressivo 65%","hiz":["yavas","hizli"],"hizNot":"Calmo 1,445 · agressivo 1,955 m/s","gorus":true,"tutsu":90,"ozet":"Alterna entre um estado calmo e um agressivo a cada 2 minutos.","guclu":"No estado agressivo caça muito cedo e muito rápido.","zayif":"No estado calmo quase nunca caça (10%).","ozellikler":["Calmo nos primeiros 60 s depois que a porta abre; depois troca de estado a cada 120 s.","Caçadas agressivas são 20% mais curtas.","Se o estado muda no meio da caçada, a velocidade muda também."],"testler":["Se a atividade sobe e desce em ondas de 2 minutos, é um Obambo.","Se a velocidade muda de repente no meio da caçada, é um Obambo."],"video":"z_Re-5a6lsw","renk":"#7ae0b0","ms":{"tur":"kosullu","v":[1.445,1.955],"los":3.23,"yazi":null}},{"id":"aswang","ad":"Aswang","koken":"Um monstro filipino","kanit":["buz","yazi","dots"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"Começa a 1,53 m/s; a aceleração mais rápida ao te ver","gorus":true,"tutsu":90,"ozet":"Começa lento, mas ao te ver tem a aceleração mais rápida do jogo.","guclu":"Com linha de visão acelera mais rápido que qualquer um (velocidade máxima em ~8,7 s).","zayif":"Não consegue matar jogador escondido em armário: a caçada termina.","ozellikler":["Velocidade máxima ~2,52 m/s. Desacelera bem devagar depois de te perder de vista (~65 s).","Lembra do jogador que encontrou no armário; na próxima caçada vai direto nele."],"testler":["Se você se escondeu no armário e a caçada acabou de repente, é um Aswang.","Se a caçada seguinte vai direto para o mesmo jogador, é um Aswang."],"video":"d6ASwOk-tIs","renk":"#d96b6b","ms":{"tur":"sabit","v":[1.53],"los":2.53,"yazi":null}},{"id":"kormos","ad":"Kormos","koken":"Um caçador de sons","kanit":["orb","sb","uv"],"av":[50,70],"avNot":"70% se alguém correr na sala dele","hiz":["normal","hizli"],"hizNot":"1,7 m/s; sobe de 2,2 para 3,65 enquanto segue um som","gorus":true,"tutsu":90,"ozet":"Na caçada ouve passos de muito longe; escolhe o jogador que está correndo.","guclu":"Correr é ouvido a 30 m, andar a 15 m e agachado a 10 m (mesmo andar).","zayif":"Só enxerga a 5 m; tem dificuldade de alcançar quem fica em silêncio.","ozellikler":["Prioriza quem corre, depois quem anda, depois quem está agachado.","Mata pelo toque: quem estiver a até 0,5 m, seja quem for.","Só faz eventos de canto, de luz e de aparição na sala."],"testler":["Se na caçada ele vai atrás de quem corre longe em vez de quem anda perto, é um Kormos.","Se caça a 70% quando você corre na sala dele, é um Kormos."],"video":"AVukP0nnyzo","renk":"#8fd3ff","ms":{"tur":"kosullu","v":[1.7,2.21],"los":3.65,"yazi":null}},{"id":"deildegast","ad":"Deildegast","koken":"Um fantasma norueguês das fronteiras","kanit":["emf","yazi","dots"],"av":[50],"avNot":"50%","hiz":["hizli","normal","yavas"],"hizNot":"Começa a 3 m/s e cai 0,1 a cada objeto usado (mínimo 0,4)","gorus":false,"tutsu":90,"ozet":"Quanto menos a casa foi mexida, mais rápido ele é. Fica lento conforme vocês usam as coisas.","guclu":"A primeira caçada é muito rápida (3 m/s).","zayif":"Fica lento conforme a equipe usa objetos (interruptores, torneiras, disjuntor...).","ozellikler":["Cada objeto DIFERENTE usado reduz a velocidade em 0,1 (mínimo 0,4 m/s com 26 objetos).","Portas, equipamentos e itens amaldiçoados não contam. A velocidade volta a 3 quando a caçada termina ou um crucifixo o para.","Raramente mexe em portas e interruptores (10%)."],"testler":["Se a primeira caçada é muito rápida e ele desacelera depois de vocês usarem luzes e torneiras, é um Deildegast."],"video":"","renk":"#b0c4ff","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}}],"msTur":{"sabit":"Constante","aralik":"Faixa","kosullu":"Condicional"}};for(var k in T)PH[k]=T[k];var sayi=function(x){return String(x).replace(".",",")};PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};PH.msLos=function(h){return h.ms.los?"até § m/s com linha de visão".replace("§",sayi(h.ms.los)):"não acelera ao te ver"};})(typeof window!=="undefined"?window:globalThis);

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

;(function(g){var PH=g.PH;var T={"kanitlar":[{"id":"emf","ad":"ЭМП 5 уровня","kisa":"ЭМП 5","renk":"#ff5a4e","ekipman":"Детектор ЭМП"},{"id":"dots","ad":"Лазерный проектор (D.O.T.S.)","kisa":"D.O.T.S","renk":"#7bf04a","ekipman":"Лазерный проектор (D.O.T.S.)"},{"id":"uv","ad":"Ультрафиолет (отпечатки)","kisa":"УФ","renk":"#b98bff","ekipman":"УФ-фонарик"},{"id":"orb","ad":"Призрачный огонёк","kisa":"Огонёк","renk":"#ffd23f","ekipman":"Видеокамера"},{"id":"yazi","ad":"Записи в блокноте","kisa":"Записи","renk":"#4fc3ff","ekipman":"Блокнот"},{"id":"sb","ad":"Радиоприёмник (Spirit Box)","kisa":"Spirit Box","renk":"#ff9f43","ekipman":"Spirit Box"},{"id":"buz","ad":"Минусовая температура","kisa":"Холод","renk":"#9ff3ff","ekipman":"Термометр"}],"hayaletler":[{"id":"spirit","ad":"Дух (Spirit)","koken":"Неупокоенная душа","kanit":["emf","sb","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":180,"ozet":"Самый обычный призрак. Единственное отличие — слабость к благовониям.","guclu":"Особой способности нет.","zayif":"После благовония не может начать охоту 180 секунд (обычно 90 с).","ozellikler":["Вне охоты благовоние защищает 180 с; второе благовоние в это время ничего не меняет.","Во время охоты благовоние ослепляет его на 5 с и запускает защиту на 180 с.","Охота, вызванная проклятым предметом, игнорирует благовоние."],"testler":["Зажгите благовоние и запустите секундомер: если охота началась через 90–180 с, это НЕ Дух.","Два благовония с интервалом 160–170 с — безопасное окно для теста."],"video":"KHwq7imT6mM","renk":"#9fe8ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"wraith","ad":"Мираж (Wraith)","koken":"Мстительный дух","kanit":["emf","sb","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Телепортируется к игроку и никогда не наступает на соль.","guclu":"Может телепортироваться в пределах 3 м от случайного живого игрока.","zayif":"Оставляет ЭМП в точке телепорта, поэтому его легко поймать.","ozellikler":["Не телепортируется во время охоты, а также если цель мертва или снаружи (включая фургон).","Никогда не наступает на соль и не оставляет следов.","Соль 3 уровня не замедляет его во время охоты."],"testler":["Показание ЭМП рядом с игроком далеко от комнаты призрака → подозрение на Миража.","Насыпьте соль в дверном проёме: если призрак прошёл, а соль не тронута, это Мираж."],"video":"ID0DE-5txIQ","renk":"#c9d3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"phantom","ad":"Фантом (Phantom)","koken":"Призрачное видение","kanit":["sb","uv","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Почти невидим во время охоты; взгляд на него отнимает рассудок.","guclu":"Взгляд на него быстро снижает рассудок.","zayif":"Исчезает при фотографировании; во время охоты мерцает очень редко.","ozellikler":["Во время охоты виден около 12 % времени (у обычного призрака 31 %). Мигает раз в 1,1–2,0 с.","Каждый игрок, слышащий его сердцебиение (10 м, прямая видимость), добавляет команде 0,5 % потери рассудка в секунду.","Вне охоты идёт к случайному игроку, останавливается в пределах 5 м и оставляет ЭМП."],"testler":["Паузы между миганиями дольше 1 секунды во время охоты → Фантом.","Сфотографируйте его, пока он виден: если сразу исчез, это Фантом."],"video":"0-PzkYOusME","renk":"#e6e6ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"poltergeist","ad":"Полтергейст (Poltergeist)","koken":"Шумный дух","kanit":["sb","uv","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Бросает предметы; может швырнуть несколько вещей сразу.","guclu":"Швыряет все предметы рядом разом и снижает рассудок.","zayif":"Если рядом нет предметов, его способность бесполезна.","ozellikler":["Способность «взрыв»: каждый предмет в радиусе отнимает 2 % рассудка у всех в комнате.","Во время охоты бросает предмет каждые полсекунды (~2 в секунду, обычно ~1).","Брошенные им предметы летят гораздо сильнее обычного.","После Resonance (ноябрь 2026) он может и трогать предметы, а не только бросать их."],"testler":["Сложите много предметов в одном месте: если несколько полетели сразу и рассудок упал на 2 % за каждый, это Полтергейст.","Постоянно летающие предметы во время охоты — сильный признак."],"video":"HQqfvBgYdL4","renk":"#ffcf8a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"banshee","ad":"Банши (Banshee)","koken":"Плачущая женщина","kanit":["uv","orb","dots"],"av":[50],"avNot":"Рассудок её цели 50 %","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Выбирает целью одного игрока; на средний рассудок команды не смотрит.","guclu":"Смотрит только на рассудок цели; проходит мимо других игроков.","zayif":"Издаёт уникальные крики в направленный микрофон.","ozellikler":["Всегда женского пола.","Выбирает новую цель, если цель погибла, вышла или охота началась без цели.","1/3 её событий — пение; прикосновение к поющей отнимает 15 % рассудка (обычно 10 %).","Около 1/3 её паранормальных звуков — её уникальный крик."],"testler":["Если слышите крик в направленный микрофон, это Банши.","Если во время охоты она проходит мимо игрока рядом и гонится за другим, это Банши.","Если призрак мужского пола, это точно НЕ Банши."],"video":"EPfT1v5pdGs","renk":"#ffb3d9","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"jinn","ad":"Джинн (Jinn)","koken":"Дух-джинн","kanit":["emf","uv","buz"],"av":[50],"avNot":"50 %","hiz":["hizli","normal"],"hizNot":"Постоянно 2,5 м/с при включённом электричестве, если вы дальше 3 м","gorus":true,"tutsu":90,"ozet":"При включённом электричестве очень быстро приближается издалека.","guclu":"При включённом электричестве несётся к далёкой цели со скоростью 2,5 м/с.","zayif":"Выключите щиток — он лишится и скорости, и способности.","ozellikler":["Способность (при включённом электричестве): отнимает 25 % рассудка у игрока в своей комнате или в пределах 3 м и оставляет ЭМП на щитке.","Никогда не выключает щиток (но может включить).","В пределах 3 м переходит на обычную скорость, затем работает ускорение при виде игрока."],"testler":["Если при включённом электричестве он на охоте быстро приближается издалека и замедляется рядом, это Джинн.","Рассудок резко упал ровно на 25 % → подозрение на Джинна.","Если щиток выключился сам, это НЕ Джинн."],"video":"fLkiIBm-2ao","renk":"#ff8f5e","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"mare","ad":"Мара (Mare)","koken":"Кошмар","kanit":["sb","orb","yazi"],"av":[40,60],"avNot":"60 %, если в комнате темно, 40 %, если свет включён","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Любит темноту и сразу выключает включённый вами свет.","guclu":"В темноте охотится раньше (60 %).","zayif":"В освещённой комнате охотится позже (40 %).","ozellikler":["Никогда не включает свет.","Может сразу выключить включённый вами свет, если рядом (в пределах 4 м, шанс 1/7).","При световых событиях обычно взрывает лампочки (5/9).","Лампы и настенные выключатели считаются светом; телевизоры, компьютеры и костры — нет."],"testler":["Включите свет: если он сразу гаснет, пока призрак рядом, это Мара.","Если охотится на 60 % при включённом свете, это НЕ Мара."],"video":"oAefsnKCr_k","renk":"#8f7bff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"revenant","ad":"Ревенант (Revenant)","koken":"Вернувшийся","kanit":["orb","yazi","buz"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"1 м/с без цели, 3 м/с, когда видит вас","gorus":false,"tutsu":90,"ozet":"Становится самым быстрым призраком в игре, когда видит вас на охоте.","guclu":"Мчится со скоростью 3 м/с, как только видит цель.","zayif":"Без цели очень медленный (1 м/с); лучшая защита — спрятаться.","ozellikler":["Ускорение мгновенное, а не постепенное.","Быстро замедляется, потеряв вас из виду (1 м/с примерно за 2,7 с).","Ищет в радиусе 4 м от места, где видел вас в последний раз.","Соль 3 уровня замедляет его вдвое на 2 с."],"testler":["Если на охоте он идёт очень медленно и вдруг срывается, увидев вас, это Ревенант."],"video":"IqK-2cISDOs","renk":"#9bd17b","ms":{"tur":"kosullu","v":[1,3],"los":null,"yazi":null}},{"id":"shade","ad":"Тень (Shade)","koken":"Тёмный силуэт","kanit":["emf","yazi","buz"],"av":[35],"avNot":"35 % (не охотится, пока в его комнате игрок)","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Застенчивый призрак. Почти ничего не делает, когда вы рядом.","guclu":"Прячется, когда в его комнате игрок, и мешает искать улики.","zayif":"Охотится поздно (35 %); не начинает охоту, пока кто-то в его комнате.","ozellikler":["Пока в комнате игрок, не трогает двери, свет, предметы, щиток, не устраивает событий и не пишет.","В большинстве событий невидим; если появляется, то обычно в виде тени.","Никогда не устраивает событие с пением. Пишет только в пустой комнате."],"testler":["Если активность полностью прекращается, когда вы входите в комнату, это Тень.","Если охота была выше 35 %, это НЕ Тень."],"video":"CMOvdznzsG0","renk":"#7d8597","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"demon","ad":"Демон (Demon)","koken":"Исчадие ада","kanit":["uv","yazi","buz"],"av":[70],"avNot":"70 % (способностью — при любом рассудке)","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":60,"ozet":"Самый агрессивный призрак: охотится рано и часто.","guclu":"Способностью может начать охоту при любом рассудке.","zayif":"Благовоние сдерживает его только 60 с, зато радиус распятия больше.","ozellikler":["Пауза между охотами 20 с (обычно 25).","Радиус распятия ×1,5: 4,5 / 6 / 7,5 м.","Вне охоты благовоние защищает 60 с."],"testler":["Если охота началась через 60–90 с после благовония, скорее всего это Демон.","Новая охота через 20–25 с после окончания предыдущей → Демон.","Если распятие сгорело на большем расстоянии, чем обычно, это Демон."],"video":"nuVUR0CL1HI","renk":"#ff4a4a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yurei","ad":"Юрэй (Yurei)","koken":"Японский дух","kanit":["orb","buz","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Захлопывает двери и снижает рассудок тех, кто рядом.","guclu":"Способность: захлопывает дверь своей комнаты, и все в пределах 7,5 м теряют 15 % рассудка.","zayif":"После благовония 90 с не выходит из своей комнаты.","ozellikler":["Способность работает только с открытой дверью; если дверь закрыта, ничего не происходит.","После благовония не бродит, возвращается в комнату и не показывается в D.O.T.S.","После Resonance (ноябрь 2026) может открывать и закрывать двери на охоте и двигает их быстрее."],"testler":["Если дверь захлопнулась и рассудок упал на 15 %, это Юрэй.","Зажгите благовоние в его комнате: если 90 с не выходит, это Юрэй."],"video":"ZnDfXsr-oEg","renk":"#d0f0ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"oni","ad":"Они (Oni)","koken":"Японский демон","kanit":["emf","buz","dots"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Очень активен и хорошо виден на охоте.","guclu":"Становится намного активнее, когда рядом игроки.","zayif":"Его легко заметить, потому что на охоте он хорошо виден.","ozellikler":["Прикосновение в событии отнимает 20 % рассудка (обычно 10 %).","Никогда не устраивает событие с туманом и событие «воздушный шар».","На охоте виден около 64 % времени (обычно 31 %)."],"testler":["Потеря 20 % после прикосновения в событии → Они.","Если на охоте он виден почти всё время, это Они.","Если вы видели событие с туманом/дымом, это НЕ Они."],"video":"B70sTBvtxNM","renk":"#ff6b3d","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yokai","ad":"Ёкай (Yokai)","koken":"Японский дух","kanit":["sb","orb","dots"],"av":[50,80],"avNot":"80 %, если в его комнате говорят, 50 % в тишине","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Разговоры его злят, но на охоте он плохо слышит.","guclu":"Может начать охоту очень рано (80 %), если в его комнате говорят.","zayif":"На охоте слышит голоса и электронику только в пределах 2,5 м.","ozellikler":["Его активность растёт, когда кто-то говорит в его комнате.","Реагирует на музыкальную шкатулку на 2,5 м и ломает её на 0,5 м."],"testler":["Если после разговора в его комнате охота началась выше 75 %, это Ёкай.","Если на охоте он не находит вас, хотя вы говорите рядом, это Ёкай."],"video":"VV_WLBGfAPA","renk":"#c5ff7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"hantu","ad":"Ханту (Hantu)","koken":"Малайский призрак","kanit":["uv","orb","buz"],"zorunlu":"buz","av":[50],"avNot":"50 %","hiz":["yavas","normal","hizli"],"hizNot":"В холоде быстрый (2,7), в тепле медленный (1,4)","gorus":false,"tutsu":90,"ozet":"Быстрее в холодных комнатах, медленнее в тёплых.","guclu":"В холодных комнатах двигается очень быстро.","zayif":"В тёплых комнатах медленный; держите электричество включённым.","ozellikler":["Скорость зависит от температуры комнаты: ≥15 °C 1,4 · 12–15 1,75 · 9–12 2,1 · 6–9 2,3 · 3–6 2,4 · 0–3 2,5 · ≤0 2,7 м/с.","Не ускоряется при виде игрока.","Чаще пользуется щитком и только ВЫКЛЮЧАЕТ его.","При выключенном электричестве на охоте у него видно морозное дыхание.","На Кошмаре/Безумии всегда оставляет улику «минусовая температура»."],"testler":["Если при выключенном электричестве на охоте видно морозное дыхание, это Ханту.","Если его скорость меняется от комнаты к комнате, это Ханту."],"video":"_0N5fE0mKgw","renk":"#a6f0ff","ms":{"tur":"aralik","v":[1.4,2.7],"los":null,"yazi":null}},{"id":"goryo","ad":"Горё (Goryo)","koken":"Мстительный дух","kanit":["emf","uv","dots"],"zorunlu":"dots","av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Почти не выходит из своей комнаты; в D.O.T.S. виден только в пустой комнате.","guclu":"Не отходит от своей комнаты, поэтому D.O.T.S. трудно поймать.","zayif":"Его легко найти, потому что он всегда в одной комнате.","ozellikler":["Его любимая комната никогда не меняется. После Resonance её не меняет даже желание рассудка у Обезьяньей лапы.","D.O.T.S. появляется только в его любимой комнате, когда там никого нет.","На Кошмаре/Безумии всегда оставляет улику D.O.T.S."],"testler":["Если D.O.T.S. виден только через камеру и в пустой комнате, это Горё.","Если D.O.T.S. видели, когда в комнате кто-то был, это НЕ Горё."],"video":"GJX20slxcJI","renk":"#ffd6a5","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"myling","ad":"Мюлинг (Myling)","koken":"Скандинавский дух ребёнка","kanit":["emf","uv","yazi"],"av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"На охоте очень тихий, вне охоты очень шумный.","guclu":"Его шаги на охоте слышны только в пределах 12 м (обычно 20 м).","zayif":"Часто издаёт паранормальные звуки в направленный микрофон.","ozellikler":["Паранормальные звуки раз в 64–127 с (обычно 80–127)."],"testler":["Если на охоте электроника трещит, а шагов не слышно, это Мюлинг.","Если два паранормальных звука прозвучали с интервалом меньше 80 с, это Мюлинг."],"video":"5ljMOWvl2GM","renk":"#b5e3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"onryo","ad":"Онрё (Onryo)","koken":"Злопамятный дух","kanit":["sb","orb","buz"],"av":[40,60],"avNot":"60 % (40 %, если рядом горит огонь); на 3-м огне — при любом рассудке","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Боится огня; начинает охоту каждые 3 потушенных огня.","guclu":"Охотится при любом рассудке на каждом третьем потушенном огне.","zayif":"Начатая им охота отменяется, если в пределах 4 м горит огонь.","ozellikler":["Тушит огонь в пределах 5 м; чем больше игроков погибло, тем чаще.","Проверка огня идёт раньше распятия.","Никогда не зажигает огонь."],"testler":["Если при низком рассудке вместо охоты гаснут свечи/огонь, это Онрё.","Охота сразу после того, как погас третий огонь → Онрё."],"video":"NGttbfSnfnc","renk":"#ff9a7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"twins","ad":"Близнецы (The Twins)","koken":"Близнецы","kanit":["emf","sb","buz"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"1,5 или 1,9 м/с в каждой охоте","gorus":true,"tutsu":90,"ozet":"Как два призрака: взаимодействует в двух местах одновременно.","guclu":"Может сделать второе взаимодействие издалека, чтобы запутать вас.","zayif":"Выдаёт себя, когда два взаимодействия происходят с интервалом 1–2 с.","ozellikler":["3/10 взаимодействий происходят издалека с задержкой 1–2 с.","Каждую охоту начинает либо медленно (1,5), либо быстро (1,9)."],"testler":["Движение дверей/предметов в двух разных местах с интервалом 1–2 с → Близнецы.","Если скорость меняется от охоты к охоте, это Близнецы."],"video":"MwPeQBtExjw","renk":"#ffe08a","ms":{"tur":"kosullu","v":[1.5,1.9],"los":3.01,"yazi":null}},{"id":"raiju","ad":"Райдзю (Raiju)","koken":"Громовой зверь","kanit":["emf","orb","dots"],"av":[50,65],"avNot":"65 %, если рядом работает электроника","hiz":["hizli","normal"],"hizNot":"Постоянно 2,5 м/с рядом с электроникой","gorus":true,"tutsu":90,"ozet":"Питается электроникой и ускоряется рядом с работающими приборами.","guclu":"Рядом с работающей электроникой охотится быстро и рано.","zayif":"Если электроника далеко, ведёт себя как обычный призрак.","ozellikler":["Радиус электроники: малая карта 6 м, средняя 8 м, большая 10 м.","Сбивает электронику с 15 м (обычно 10 м). Его сердцебиение слышно с 15 м.","Не считаются электроникой: термометр 1, УФ 2, фотоаппарат 1, костёр, зажигалка, распятие, соль, благовоние, успокоительное, штатив."],"testler":["Приборы начинают сбоить уже за 15 м во время охоты → Райдзю.","Если рядом с электроникой он бежит быстро и с постоянной скоростью, это Райдзю."],"video":"_NkNUq54k5g","renk":"#ffe94a","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"obake","ad":"Обакэ (Obake)","koken":"Оборотень","kanit":["emf","orb","uv"],"zorunlu":"uv","av":[50],"avNot":"50 %","hiz":["normal"],"hizNot":"1,7 м/с, ускоряется при виде игрока","gorus":true,"tutsu":90,"ozet":"Оставляет отпечатки ладони с шестью пальцами и меняет облик на охоте.","guclu":"Оставляет меньше отпечатков, и они быстро исчезают.","zayif":"Иногда оставляет странные отпечатки с шестью пальцами.","ozellikler":["Около 1/6 его отпечатков странные: ладонь с шестью пальцами или 2 либо 5 подушечек пальцев.","При некоторых миганиях на охоте превращается в модель другого призрака.","Вне охоты ~1/4 его шагов беззвучны и не оставляют следов в соли.","На Кошмаре/Безумии всегда оставляет улику УФ."],"testler":["Если вы видели отпечаток ладони с шестью пальцами, это точно Обакэ.","Если облик призрака на мгновение изменился во время охоты, это Обакэ."],"video":"AzMpyyuoQK0","renk":"#ffc2e0","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"mimic","ad":"Мимик (The Mimic)","koken":"Подражатель","kanit":["sb","uv","buz"],"ekstra":"orb","av":[10,35,40,50,60,65,70,74,80],"avNot":"Зависит от призрака, которому подражает","hiz":["yavas","normal","hizli"],"hizNot":"Зависит от призрака, которому подражает","gorus":true,"tutsu":90,"ozet":"Подражает другим призракам; всегда оставляет призрачные огоньки.","guclu":"Каждые 30–120 с копирует поведение другого призрака.","zayif":"Огоньки — не его настоящая улика, но появляются всегда и выдают его.","ozellikler":["Огоньки появляются всегда (как 4-я улика). Огонёк остаётся даже при меньшем числе улик.","Использует время благовония, радиус распятия и порог охоты копируемого призрака.","Если он мужского пола, не подражает Банши и Дайан."],"testler":["Spirit Box + УФ + минусовая температура + ОГОНЁК → точно Мимик.","Если на Кошмаре видите 1 улику + огоньки, подумайте о Мимике."],"video":"KHVUP_HrPBM","renk":"#c0a0ff","ms":{"tur":"kosullu","v":[0.4,3.71],"los":3.71,"yazi":"0,4–3,71 м/с (зависит от подражания)"}},{"id":"moroi","ad":"Морой (Moroi)","koken":"Румынский дух-вампир","kanit":["sb","yazi","buz"],"zorunlu":"sb","av":[50],"avNot":"50 %","hiz":["yavas","normal","hizli"],"hizNot":"Ускоряется по мере падения рассудка команды (1,5 → 2,25 м/с)","gorus":true,"tutsu":90,"ozet":"Проклинает, ускоряется с падением рассудка; слаб к благовониям.","guclu":"Проклинает того, кто получил ответ через Spirit Box: его рассудок падает вдвое быстрее.","zayif":"Благовоние останавливает его на охоте на 7 с (обычно 5).","ozellikler":["Проклятый игрок теряет рассудок даже в освещённой комнате. Успокоительное снимает проклятие.","Скорость: 1,5 при рассудке от 45 %; чуть быстрее за каждые 5 % потери, 2,25 м/с ниже 5 % (~3,7 при прямой видимости).","На Кошмаре/Безумии всегда оставляет улику Spirit Box."],"testler":["Если благовоние остановило его на охоте дольше 7 с, это Морой.","Если охоты становятся быстрее с падением рассудка, это Морой."],"video":"x-Ot77XIuAg","renk":"#c45cff","ms":{"tur":"aralik","v":[1.5,2.25],"los":3.71,"yazi":null}},{"id":"deogen","ad":"Деоген (Deogen)","koken":"Всевидящий","kanit":["sb","yazi","dots"],"zorunlu":"sb","av":[40],"avNot":"40 %","hiz":["hizli","yavas"],"hizNot":"3 м/с издалека, 0,4 м/с вблизи","gorus":false,"tutsu":90,"ozet":"Всегда знает, где вы, но рядом сильно замедляется.","guclu":"На охоте всегда знает, где ближайший игрок; прятаться бесполезно.","zayif":"При приближении сильно замедляется; можно убежать, обходя его по кругу.","ozellikler":["Скорость по расстоянию: >5,3 м 3,0 · ~5 м 2,4 · ~4 м 1,2 · ~3 м 0,6 · \u003c2,4 м 0,4 м/с.","Может ответить через Spirit Box тяжёлым дыханием в пределах 1 м (1/3).","На Кошмаре/Безумии всегда оставляет улику Spirit Box."],"testler":["Если из Spirit Box слышно тяжёлое хриплое дыхание, это Деоген.","Если на охоте он идёт прямо к вашему укрытию и рядом с вами замедляется, это Деоген."],"video":"zCpJdmUJeOw","renk":"#ff7070","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}},{"id":"thaye","ad":"Тайэ (Thaye)","koken":"Стареющий дух","kanit":["orb","yazi","dots"],"av":[14,74],"avNot":"74 % в молодости, с возрастом снижается до 14 %","hiz":["hizli","normal","yavas"],"hizNot":"2,75 м/с в молодости, 1 м/с с возрастом","gorus":false,"tutsu":90,"ozet":"Сначала очень активный и быстрый, стареет и замедляется, чем дольше вы рядом.","guclu":"Сначала очень быстрый и охотится очень рано.","zayif":"Стареет, пока вы рядом: замедляется и охотится редко.","ozellikler":["Стареет каждые 60–120 с, пока игрок в пределах 3 м (до 10 раз).","Каждый возраст снижает порог охоты на 6 % и скорость на 0,175 м/с. Не ускоряется при виде игрока.","Возраст, который он называет Доске Уиджи, растёт по мере старения."],"testler":["Если первая охота очень быстрая, а следующие всё медленнее, это Тайэ.","Спросите у Доски Уиджи его возраст дважды: если вырос, это Тайэ."],"video":"wndazFO_zV0","renk":"#e8d9a8","ms":{"tur":"aralik","v":[1,2.75],"los":null,"yazi":null}},{"id":"gallu","ad":"Галлу (Gallu)","koken":"Шумерский демон","kanit":["emf","uv","sb"],"av":[40,50,60],"avNot":"В ярости 60 %, обычно 50 %, усталый 40 %","hiz":["hizli","normal","yavas"],"hizNot":"В ярости 1,955 · обычно 1,7 · усталый 1,36 м/с","gorus":true,"tutsu":90,"ozet":"Защитные предметы приводят его в ярость; когда ярость проходит, он устаёт.","guclu":"Соль, благовоние или распятие приводят его в ярость: ускоряется и охотится рано.","zayif":"После охоты в ярости устаёт: медленный и охотится поздно.","ozellikler":["У него три состояния: обычное → (использован предмет) ярость → (охота закончилась) усталость → (использован предмет) обычное.","Радиус распятия в ярости очень маленький: 1 / 2 / 3 м; в усталости большой: 4 / 5 / 6 м.","Благовоние останавливает его на охоте на 4 / 5 / 6 с (ярость / обычно / усталость).","В ярости наступает на соль, не тревожа её."],"testler":["Если призрак прошёл по соли, не потревожив её, это Галлу (или Мираж).","Если распятие не сгорело даже совсем рядом, это Галлу."],"video":"b6D6ZDEHIlQ","renk":"#ff5d5d","ms":{"tur":"kosullu","v":[1.36,1.7,1.955],"los":3.23,"yazi":null}},{"id":"dayan","ad":"Дайан (Dayan)","koken":"Ведьма","kanit":["emf","orb","sb"],"av":[45,50,65],"avNot":"65 %, если ближайший игрок в пределах 10 м двигается, 45 %, если стоит","hiz":["hizli","yavas","normal"],"hizNot":"2,25, если вы двигаетесь, 1,2 м/с, если стоите","gorus":true,"tutsu":90,"ozet":"Ускоряется, если вы двигаетесь, и замедляется, если замираете.","guclu":"Охотится быстро и рано, если ближайший игрок двигается.","zayif":"Сильно замедляется, если вы совсем не двигаетесь.","ozellikler":["Смотрит только на ближайшего игрока (даже через стены и этажи).","Движение = нажатие клавиши ходьбы; даже ходьба в стену считается.","Всегда женского пола."],"testler":["Остановитесь на охоте и не шевелитесь: если призрак заметно замедлился, это Дайан.","Если призрак мужского пола, это точно НЕ Дайан."],"video":"lo9QZfUVNk4","renk":"#ff9ad5","ms":{"tur":"kosullu","v":[1.2,1.7,2.25],"los":2.81,"yazi":null}},{"id":"obambo","ad":"Обамбо (Obambo)","koken":"Дух Центральной Африки","kanit":["yazi","uv","dots"],"av":[10,65],"avNot":"Спокойный 10 %, агрессивный 65 %","hiz":["yavas","hizli"],"hizNot":"Спокойный 1,445 · агрессивный 1,955 м/с","gorus":true,"tutsu":90,"ozet":"Каждые 2 минуты переключается между спокойным и агрессивным состоянием.","guclu":"В агрессивном состоянии охотится очень рано и быстро.","zayif":"В спокойном состоянии почти никогда не охотится (10 %).","ozellikler":["Первые 60 с после открытия двери спокоен, затем меняет состояние каждые 120 с.","Агрессивные охоты на 20 % короче.","Если состояние меняется посреди охоты, меняется и скорость."],"testler":["Если активность растёт и падает волнами по 2 минуты, это Обамбо.","Если скорость резко меняется посреди охоты, это Обамбо."],"video":"z_Re-5a6lsw","renk":"#7ae0b0","ms":{"tur":"kosullu","v":[1.445,1.955],"los":3.23,"yazi":null}},{"id":"aswang","ad":"Асванг (Aswang)","koken":"Филиппинское чудовище","kanit":["buz","yazi","dots"],"av":[50],"avNot":"50 %","hiz":["yavas","hizli"],"hizNot":"Начинает с 1,53 м/с, самое быстрое ускорение при виде игрока","gorus":true,"tutsu":90,"ozet":"Начинает медленно, но при виде игрока ускоряется быстрее всех в игре.","guclu":"При прямой видимости ускоряется быстрее любого призрака (максимум примерно за 8,7 с).","zayif":"Не может убить игрока, спрятавшегося в шкафчике/шкафу: охота заканчивается.","ozellikler":["Максимальная скорость ~2,52 м/с. Потеряв вас из виду, замедляется очень постепенно (~65 с).","Запоминает игрока, найденного в шкафчике; на следующей охоте идёт прямо к нему."],"testler":["Если вы спрятались в шкафчике и охота вдруг закончилась, это Асванг.","Если следующая охота сразу направлена на того же игрока, это Асванг."],"video":"d6ASwOk-tIs","renk":"#d96b6b","ms":{"tur":"sabit","v":[1.53],"los":2.53,"yazi":null}},{"id":"kormos","ad":"Кормос (Kormos)","koken":"Охотник на звуки","kanit":["orb","sb","uv"],"av":[50,70],"avNot":"70 %, если в его комнате кто-то бегает","hiz":["normal","hizli"],"hizNot":"1,7 м/с; следуя за звуком, разгоняется с 2,2 до 3,65","gorus":true,"tutsu":90,"ozet":"На охоте слышит шаги очень издалека; выбирает бегущего игрока.","guclu":"Бег слышен с 30 м, ходьба с 15 м, на корточках с 10 м (на том же этаже).","zayif":"Видит только на 5 м; тихих игроков находит с трудом.","ozellikler":["Сначала цель — бегущие, затем идущие, затем крадущиеся.","Убивает касанием: любого в пределах 0,5 м.","Устраивает только события с пением, светом и появлением в комнате."],"testler":["Если на охоте он идёт к далёкому бегущему, а не к идущему рядом, это Кормос.","Если охота начинается на 70 %, когда вы бегаете в его комнате, это Кормос."],"video":"AVukP0nnyzo","renk":"#8fd3ff","ms":{"tur":"kosullu","v":[1.7,2.21],"los":3.65,"yazi":null}},{"id":"deildegast","ad":"Дейльдегаст (Deildegast)","koken":"Норвежский дух границ","kanit":["emf","yazi","dots"],"av":[50],"avNot":"50 %","hiz":["hizli","normal","yavas"],"hizNot":"Начинает с 3 м/с, за каждый использованный предмет −0,1 (минимум 0,4)","gorus":false,"tutsu":90,"ozet":"Чем меньше трогали дом, тем он быстрее. Замедляется по мере использования предметов.","guclu":"Первая охота очень быстрая (3 м/с).","zayif":"Замедляется по мере того, как команда пользуется предметами (выключатели, краны, щиток...).","ozellikler":["Каждый РАЗНЫЙ использованный предмет снижает скорость на 0,1 (минимум 0,4 м/с при 26 предметах).","Двери, снаряжение и проклятые предметы не считаются. Скорость возвращается к 3 после охоты или когда его остановило распятие.","Редко трогает двери и выключатели (10 %)."],"testler":["Если первая охота очень быстрая, а после включения света и кранов он замедляется, это Дейльдегаст."],"video":"","renk":"#b0c4ff","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}}],"msTur":{"sabit":"Постоянная","aralik":"Диапазон","kosullu":"Условная"}};for(var k in T)PH[k]=T[k];var sayi=function(x){return String(x).replace(".",",")};PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};PH.msLos=function(h){return h.ms.los?"до § м/с при прямой видимости".replace("§",sayi(h.ms.los)):"не ускоряется при виде игрока"};})(typeof window!=="undefined"?window:globalThis);

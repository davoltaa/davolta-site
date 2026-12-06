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

;(function(g){var PH=g.PH;var T={"kanitlar":[{"id":"emf","ad":"EMF 5级","kisa":"EMF 5","renk":"#ff5a4e","ekipman":"EMF 探测器"},{"id":"dots","ad":"点阵投影仪 (D.O.T.S.)","kisa":"点阵","renk":"#7bf04a","ekipman":"点阵投影仪 (D.O.T.S.)"},{"id":"uv","ad":"紫外线（指纹）","kisa":"紫外线","renk":"#b98bff","ekipman":"紫外线手电"},{"id":"orb","ad":"灵球","kisa":"灵球","renk":"#ffd23f","ekipman":"摄像机"},{"id":"yazi","ad":"鬼魂笔迹","kisa":"笔迹","renk":"#4fc3ff","ekipman":"鬼魂笔记本"},{"id":"sb","ad":"通灵盒 (Spirit Box)","kisa":"通灵盒","renk":"#ff9f43","ekipman":"通灵盒"},{"id":"buz","ad":"刺骨寒温","kisa":"寒温","renk":"#9ff3ff","ekipman":"温度计"}],"hayaletler":[{"id":"spirit","ad":"魂魄 (Spirit)","koken":"不安的灵魂","kanit":["emf","sb","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":180,"ozet":"最普通的鬼魂。唯一的区别是怕熏香。","guclu":"没有特殊能力。","zayif":"被熏香后 180 秒内无法猎杀（通常为 90 秒）。","ozellikler":["非猎杀时熏香保护 180 秒；期间再点一次熏香没有任何变化。","猎杀中熏香会让它失明 5 秒，并开始 180 秒保护。","诅咒物品引发的猎杀不受熏香影响。"],"testler":["点燃熏香并开始计时：如果在 90–180 秒之间猎杀，就不是魂魄。","间隔 160–170 秒点两次熏香是安全的测试窗口。"],"video":"KHwq7imT6mM","renk":"#9fe8ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"wraith","ad":"魅影 (Wraith)","koken":"复仇的怨魂","kanit":["emf","sb","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"会瞬移到玩家身边，从不踩盐。","guclu":"可以瞬移到随机一名存活玩家 3 米以内。","zayif":"瞬移处会留下 EMF，很容易被抓到。","ozellikler":["猎杀中不会瞬移；目标死亡或在室外（包括卡车）时也不会。","从不踩盐，也不留脚印。","3 级盐在猎杀中也无法让它减速。"],"testler":["远离鬼房的玩家身边出现 EMF 读数 → 怀疑是魅影。","在门口撒盐：鬼魂经过但盐没有被踩，就是魅影。"],"video":"ID0DE-5txIQ","renk":"#c9d3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"phantom","ad":"幻影 (Phantom)","koken":"幽影","kanit":["sb","uv","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"猎杀时几乎看不见；看它会掉理智。","guclu":"看着它会让理智迅速下降。","zayif":"拍照后会消失；猎杀时很少闪烁。","ozellikler":["猎杀时约 12% 的时间可见（普通鬼魂为 31%）。闪烁间隔 1.1–2.0 秒。","每名听到它心跳的玩家（10 米、视线可见）会让团队每秒额外损失 0.5% 理智。","非猎杀时会走向随机玩家，停在 5 米以内并留下 EMF。"],"testler":["猎杀时闪烁间隔超过 1 秒 → 幻影。","在它可见时拍照：立刻消失就是幻影。"],"video":"0-PzkYOusME","renk":"#e6e6ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"poltergeist","ad":"骚灵 (Poltergeist)","koken":"吵闹的鬼","kanit":["sb","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"会扔物品；能同时让多个物品飞起来。","guclu":"一次性扔出周围所有物品并降低理智。","zayif":"周围没有物品时能力毫无用处。","ozellikler":["爆发能力：范围内每个物品都会让房间里所有人损失 2% 理智。","猎杀时每半秒扔一个物品（每秒约 2 个，通常约 1 个）。","它扔出的物品比平常飞得猛得多。","Resonance（2026 年 11 月）之后，它除了扔物品也会触碰物品。"],"testler":["在一处堆很多物品：如果多个同时飞起且每个让你掉 2% 理智，就是骚灵。","猎杀时物品不停乱飞是强烈信号。"],"video":"HQqfvBgYdL4","renk":"#ffcf8a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"banshee","ad":"女妖 (Banshee)","koken":"哀嚎的女人","kanit":["uv","orb","dots"],"av":[50],"avNot":"目标本人的理智 50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"只选一名玩家作为目标；不看团队平均。","guclu":"只看目标的理智；会从其他玩家身边走过。","zayif":"在抛物面麦克风中发出独特的尖叫。","ozellikler":["始终是女性。","目标死亡、离开，或猎杀开始时没有目标，就会重新选目标。","1/3 的事件是唱歌；碰到唱歌的鬼会掉 15% 理智（通常 10%）。","约 1/3 的灵异声音是它独特的尖叫。"],"testler":["抛物面麦克风听到尖叫就是女妖。","猎杀中如果它经过身边的玩家去追别人，就是女妖。","鬼魂是男性的话，肯定不是女妖。"],"video":"EPfT1v5pdGs","renk":"#ffb3d9","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"jinn","ad":"巨灵 (Jinn)","koken":"精灵","kanit":["emf","uv","buz"],"av":[50],"avNot":"50%","hiz":["hizli","normal"],"hizNot":"通电且你在 3 米外时恒定 2.5 m/s","gorus":true,"tutsu":90,"ozet":"通电时会从远处极快地冲过来。","guclu":"通电时以 2.5 m/s 冲向远处的目标。","zayif":"关掉电闸，它的速度和能力都会消失。","ozellikler":["能力（通电时）：吸走所在房间或 3 米内一名玩家 25% 理智，并在电闸上留下 EMF。","从不关电闸（但会打开）。","进入 3 米内降为正常速度，然后视线加速开始生效。"],"testler":["通电时猎杀中从远处很快冲来、靠近后减速，就是巨灵。","理智突然正好下降 25% → 怀疑巨灵。","电闸自己断开，就不是巨灵。"],"video":"fLkiIBm-2ao","renk":"#ff8f5e","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"mare","ad":"梦魇 (Mare)","koken":"噩梦","kanit":["sb","orb","yazi"],"av":[40,60],"avNot":"房间黑暗时 60%，开灯时 40%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"喜欢黑暗，你开的灯会马上被关掉。","guclu":"黑暗中更早（60%）猎杀。","zayif":"有灯的房间里更晚（40%）猎杀。","ozellikler":["从不开灯。","离得近时会立刻关掉你开的灯（4 米内，1/7 几率）。","灯光事件中经常把灯泡弄爆（5/9）。","台灯和墙上开关算作灯；电视、电脑和篝火不算。"],"testler":["开一盏灯：鬼魂在附近时灯立刻熄灭，就是梦魇。","开着灯却在 60% 猎杀，就不是梦魇。"],"video":"oAefsnKCr_k","renk":"#8f7bff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"revenant","ad":"亡魂 (Revenant)","koken":"归来者","kanit":["orb","yazi","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"无目标时 1 m/s，看到你后 3 m/s","gorus":false,"tutsu":90,"ozet":"猎杀中看到你时会成为游戏里最快的鬼魂。","guclu":"一看到目标就以 3 m/s 冲过来。","zayif":"无目标时非常慢（1 m/s）；躲起来是最好的防御。","ozellikler":["加速是瞬间的，不是逐渐的。","失去视线后迅速减速（约 2.7 秒降到 1 m/s）。","在最后看到你的位置周围 4 米内搜索。","3 级盐会让它在 2 秒内速度减半。"],"testler":["猎杀中走得很慢、看到你后突然冲刺，就是亡魂。"],"video":"IqK-2cISDOs","renk":"#9bd17b","ms":{"tur":"kosullu","v":[1,3],"los":null,"yazi":null}},{"id":"shade","ad":"暗影 (Shade)","koken":"影子","kanit":["emf","yazi","buz"],"av":[35],"avNot":"35%（房间里有玩家时不猎杀）","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"害羞的鬼魂。你在附近时几乎什么都不做。","guclu":"房间里有玩家时会躲起来，让你难以找到证据。","zayif":"猎杀较晚（35%）；房间里有人时不会开始猎杀。","ozellikler":["房间里有玩家时，不会开关门、开关灯、动物品、触发事件、动电闸或写字。","大多数事件中不可见；如果现身，通常是影子形态。","从不触发唱歌事件。只在房间无人时写字。"],"testler":["一进房间活动就完全停止，就是暗影。","在 35% 以上猎杀，就不是暗影。"],"video":"CMOvdznzsG0","renk":"#7d8597","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"demon","ad":"恶魔 (Demon)","koken":"恶鬼","kanit":["uv","yazi","buz"],"av":[70],"avNot":"70%（用能力时任何理智都可）","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":60,"ozet":"最具攻击性的鬼魂：猎杀早且频繁。","guclu":"可用能力在任何理智下发起猎杀。","zayif":"熏香只能挡它 60 秒，但十字架范围更大。","ozellikler":["猎杀冷却 20 秒（通常 25 秒）。","十字架范围 ×1.5：4.5 / 6 / 7.5 米。","非猎杀时熏香保护 60 秒。"],"testler":["熏香后 60–90 秒就猎杀，大概率是恶魔。","上一次猎杀结束 20–25 秒后再次猎杀 → 恶魔。","十字架在比平常更远的距离燃烧，就是恶魔。"],"video":"nuVUR0CL1HI","renk":"#ff4a4a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yurei","ad":"幽灵 (Yurei)","koken":"日本的亡灵","kanit":["orb","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"猛地关门，降低附近玩家的理智。","guclu":"能力：猛关自己房间的门，7.5 米内所有人损失 15% 理智。","zayif":"被熏香后 90 秒内不离开房间。","ozellikler":["能力只对开着的门有效；门关着就什么也不会发生。","熏香后不游荡，回到房间，点阵中也不会出现。","Resonance（2026 年 11 月）后，猎杀中可以开关门，门动得也更快。"],"testler":["门被猛地关上且理智掉了 15%，就是幽灵。","在它房间点熏香：90 秒不出来就是幽灵。"],"video":"ZnDfXsr-oEg","renk":"#d0f0ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"oni","ad":"赤鬼 (Oni)","koken":"日本的恶鬼","kanit":["emf","buz","dots"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"非常活跃，猎杀中很显眼。","guclu":"附近有玩家时会活跃得多。","zayif":"猎杀中很显眼，容易发现。","ozellikler":["事件中触碰你会损失 20% 理智（通常 10%）。","从不触发雾气事件，也不触发“气球”事件。","猎杀中约 64% 的时间可见（通常 31%）。"],"testler":["事件中被触碰后损失 20% → 赤鬼。","猎杀中几乎一直可见，就是赤鬼。","看到雾气/烟雾事件，就不是赤鬼。"],"video":"B70sTBvtxNM","renk":"#ff6b3d","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"yokai","ad":"妖怪 (Yokai)","koken":"日本的妖物","kanit":["sb","orb","dots"],"av":[50,80],"avNot":"房间里有人说话 80%，安静时 50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"说话会激怒它，但猎杀时它听力很差。","guclu":"房间里有人说话时可能很早（80%）猎杀。","zayif":"猎杀中只能听到 2.5 米内的声音和电子设备。","ozellikler":["有人在它房间说话时活动会增加。","在 2.5 米对八音盒有反应，0.5 米时会弄坏它。"],"testler":["在它房间说话后在 75% 以上猎杀，就是妖怪。","猎杀中你就在旁边说话它也找不到你，就是妖怪。"],"video":"VV_WLBGfAPA","renk":"#c5ff7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"hantu","ad":"寒魔 (Hantu)","koken":"马来西亚的鬼","kanit":["uv","orb","buz"],"zorunlu":"buz","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"冷时快（2.7），暖时慢（1.4）","gorus":false,"tutsu":90,"ozet":"冷的房间更快，暖的房间更慢。","guclu":"在冷的房间移动非常快。","zayif":"在暖的房间很慢；保持通电。","ozellikler":["速度取决于房间温度：≥15°C 1.4 · 12–15 1.75 · 9–12 2.1 · 6–9 2.3 · 3–6 2.4 · 0–3 2.5 · ≤0 2.7 m/s。","看到玩家不加速。","更常操作电闸，而且只会关闸。","断电时猎杀中会呼出寒气。","噩梦/疯狂难度下始终保留刺骨寒温证据。"],"testler":["断电时猎杀中看到它呼出寒气，就是寒魔。","速度随房间变化，就是寒魔。"],"video":"_0N5fE0mKgw","renk":"#a6f0ff","ms":{"tur":"aralik","v":[1.4,2.7],"los":null,"yazi":null}},{"id":"goryo","ad":"御灵 (Goryo)","koken":"复仇之灵","kanit":["emf","uv","dots"],"zorunlu":"dots","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"很少离开房间；只有房间无人时才在点阵中出现。","guclu":"不离开房间附近，所以很难拍到点阵。","zayif":"总在同一个房间，很容易找到位置。","ozellikler":["最爱房间永不改变。Resonance 后，连猴爪的理智愿望也无法改变。","点阵只在它的最爱房间且无人时出现。","噩梦/疯狂难度下始终保留点阵证据。"],"testler":["只在房间无人时通过摄像机看到点阵，就是御灵。","房间里有人时看到了点阵，就不是御灵。"],"video":"GJX20slxcJI","renk":"#ffd6a5","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"myling","ad":"鬼婴 (Myling)","koken":"斯堪的纳维亚的孩童之灵","kanit":["emf","uv","yazi"],"av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"猎杀中很安静，平时很吵。","guclu":"猎杀时脚步声只能在 12 米内听到（通常 20 米）。","zayif":"在抛物面麦克风中经常发出灵异声音。","ozellikler":["灵异声音间隔 64–127 秒（通常 80–127）。"],"testler":["猎杀中电子设备有杂音但听不到脚步声，就是鬼婴。","两次灵异声音间隔不到 80 秒，就是鬼婴。"],"video":"5ljMOWvl2GM","renk":"#b5e3ff","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"onryo","ad":"怨灵 (Onryo)","koken":"心怀怨恨的灵","kanit":["sb","orb","buz"],"av":[40,60],"avNot":"60%（附近有火光时 40%）；第 3 次吹灭火时任何理智都可","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"怕火；每吹灭 3 次火就发起猎杀。","guclu":"每第三次吹灭火时，无论理智多少都会猎杀。","zayif":"4 米内有火光时，它发起的猎杀会被取消。","ozellikler":["会吹灭 5 米内的火；死亡玩家越多，吹灭越频繁。","火焰检定先于十字架。","从不点火。"],"testler":["低理智时不猎杀而是蜡烛/火熄灭，就是怨灵。","第三次火熄灭后立刻猎杀 → 怨灵。"],"video":"NGttbfSnfnc","renk":"#ff9a7a","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"twins","ad":"孪魂 (The Twins)","koken":"双胞胎","kanit":["emf","sb","buz"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"每次猎杀 1.5 或 1.9 m/s","gorus":true,"tutsu":90,"ozet":"像两只鬼：同时在两个地方互动。","guclu":"会在远处制造第二次互动来迷惑你。","zayif":"两次互动间隔 1–2 秒时会暴露身份。","ozellikler":["3/10 的互动来自远处，延迟 1–2 秒。","每次猎杀要么慢速（1.5）开始，要么快速（1.9）开始。"],"testler":["两个地方间隔 1–2 秒有门/物品移动 → 孪魂。","每次猎杀速度都不同，就是孪魂。"],"video":"MwPeQBtExjw","renk":"#ffe08a","ms":{"tur":"kosullu","v":[1.5,1.9],"los":3.01,"yazi":null}},{"id":"raiju","ad":"雷魂 (Raiju)","koken":"雷之兽","kanit":["emf","orb","dots"],"av":[50,65],"avNot":"附近有开着的电子设备时 65%","hiz":["hizli","normal"],"hizNot":"靠近电子设备时恒定 2.5 m/s","gorus":true,"tutsu":90,"ozet":"以电子设备为食，靠近开着的设备时会加速。","guclu":"靠近开着的电子设备时猎杀又快又早。","zayif":"电子设备离得远时表现和普通鬼魂一样。","ozellikler":["电子设备范围：小地图 6 米，中地图 8 米，大地图 10 米。","从 15 米外干扰电子设备（通常 10 米）。心跳声 15 米外就能听到。","不算电子设备的：1 级温度计、2 级紫外线手电、1 级照相机、篝火、点火器、十字架、盐、熏香、理智药、三脚架。"],"testler":["猎杀时 15 米外设备就开始故障 → 雷魂。","在电子设备旁以恒定高速奔跑，就是雷魂。"],"video":"_NkNUq54k5g","renk":"#ffe94a","ms":{"tur":"kosullu","v":[1.7,2.5],"los":2.81,"yazi":null}},{"id":"obake","ad":"幻妖 (Obake)","koken":"变形者","kanit":["emf","orb","uv"],"zorunlu":"uv","av":[50],"avNot":"50%","hiz":["normal"],"hizNot":"1.7 m/s，看到玩家时加速","gorus":true,"tutsu":90,"ozet":"会留下六指手印，猎杀中会变形。","guclu":"留下的指纹更少，而且消失得快。","zayif":"有时会留下奇怪的六指痕迹。","ozellikler":["约 1/6 的痕迹很怪：六指手印，或 2 个、5 个指尖。","猎杀中某些闪烁时会变成其他鬼魂的模型。","非猎杀时约 1/4 的脚步无声，在盐上不留脚印。","噩梦/疯狂难度下始终保留紫外线证据。"],"testler":["看到六指手印，肯定是幻妖。","猎杀中鬼魂外形突然变了一下，就是幻妖。"],"video":"AzMpyyuoQK0","renk":"#ffc2e0","ms":{"tur":"sabit","v":[1.7],"los":2.81,"yazi":null}},{"id":"mimic","ad":"拟魂 (The Mimic)","koken":"模仿者","kanit":["sb","uv","buz"],"ekstra":"orb","av":[10,35,40,50,60,65,70,74,80],"avNot":"取决于模仿的鬼魂","hiz":["yavas","normal","hizli"],"hizNot":"取决于模仿的鬼魂","gorus":true,"tutsu":90,"ozet":"模仿其他鬼魂；总会留下灵球。","guclu":"每 30–120 秒复制另一种鬼魂的行为。","zayif":"灵球不是它的真正证据，但总会出现，会暴露它。","ozellikler":["灵球总会出现（像第 4 个证据）。证据数减少灵球也会保留。","使用所复制鬼魂的熏香时间、十字架范围和猎杀阈值。","如果是男性，不会模仿女妖和达彦。"],"testler":["通灵盒 + 紫外线 + 刺骨寒温 + 灵球 → 肯定是拟魂。","噩梦难度下看到 1 个证据 + 灵球，要考虑拟魂。"],"video":"KHVUP_HrPBM","renk":"#c0a0ff","ms":{"tur":"kosullu","v":[0.4,3.71],"los":3.71,"yazi":"0.4–3.71 m/s（取决于模仿对象）"}},{"id":"moroi","ad":"魔洛伊 (Moroi)","koken":"罗马尼亚吸血鬼之灵","kanit":["sb","yazi","buz"],"zorunlu":"sb","av":[50],"avNot":"50%","hiz":["yavas","normal","hizli"],"hizNot":"团队理智越低越快（1.5 → 2.25 m/s）","gorus":true,"tutsu":90,"ozet":"会诅咒，理智越低越快；怕熏香。","guclu":"诅咒得到通灵盒回应的人：其理智下降速度翻倍。","zayif":"猎杀中熏香能让它停 7 秒（通常 5 秒）。","ozellikler":["被诅咒的玩家在亮着灯的房间也会掉理智。理智药可解除诅咒。","速度：理智 45% 以上为 1.5；每降 5% 快一点，低于 5% 为 2.25 m/s（视线加速约 3.7）。","噩梦/疯狂难度下始终保留通灵盒证据。"],"testler":["猎杀中熏香让它停了超过 7 秒，就是魔洛伊。","理智越低猎杀越快，就是魔洛伊。"],"video":"x-Ot77XIuAg","renk":"#c45cff","ms":{"tur":"aralik","v":[1.5,2.25],"los":3.71,"yazi":null}},{"id":"deogen","ad":"雾影 (Deogen)","koken":"全知者","kanit":["sb","yazi","dots"],"zorunlu":"sb","av":[40],"avNot":"40%","hiz":["hizli","yavas"],"hizNot":"远处 3 m/s，近处 0.4 m/s","gorus":false,"tutsu":90,"ozet":"总知道你在哪里，但靠近后会大幅减速。","guclu":"猎杀中总知道最近玩家的位置；躲藏没用。","zayif":"靠近时大幅减速，可以绕着它逃跑。","ozellikler":["按距离的速度：>5.3 米 3.0 · ~5 m 2,4 · ~4 m 1,2 · ~3 m 0,6 · \u003c2.4 米 0.4 m/s。","在 1 米内可能用沉重的呼吸声回应通灵盒（1/3）。","噩梦/疯狂难度下始终保留通灵盒证据。"],"testler":["通灵盒传出沉重沙哑的呼吸声，就是雾影。","猎杀中直奔你的藏身处、在你身边变慢，就是雾影。"],"video":"zCpJdmUJeOw","renk":"#ff7070","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}},{"id":"thaye","ad":"刹耶 (Thaye)","koken":"会衰老的灵","kanit":["orb","yazi","dots"],"av":[14,74],"avNot":"年轻时 74%，变老后降到 14%","hiz":["hizli","normal","yavas"],"hizNot":"年轻时 2.75 m/s，变老后 1 m/s","gorus":false,"tutsu":90,"ozet":"起初非常活跃且快，你在它身边越久它越老越慢。","guclu":"起初非常快，猎杀非常早。","zayif":"你待在旁边它就会变老：变慢，很少猎杀。","ozellikler":["3 米内有玩家时每 60–120 秒衰老一次（最多 10 次）。","每老一岁，猎杀阈值降 6%，速度降 0.175 m/s。看到玩家不加速。","它在通灵板上说的年龄会随衰老增加。"],"testler":["第一次猎杀非常快、之后越来越慢，就是刹耶。","用通灵板问两次年龄：变大了就是刹耶。"],"video":"wndazFO_zV0","renk":"#e8d9a8","ms":{"tur":"aralik","v":[1,2.75],"los":null,"yazi":null}},{"id":"gallu","ad":"加鲁 (Gallu)","koken":"苏美尔恶魔","kanit":["emf","uv","sb"],"av":[40,50,60],"avNot":"狂怒 60%，正常 50%，疲惫 40%","hiz":["hizli","normal","yavas"],"hizNot":"狂怒 1.955 · 正常 1.7 · 疲惫 1.36 m/s","gorus":true,"tutsu":90,"ozet":"防护物品会激怒它；怒气消退后它会疲惫。","guclu":"盐、熏香或十字架会激怒它：加速并提早猎杀。","zayif":"狂怒猎杀结束后会疲惫：变慢，猎杀变晚。","ozellikler":["共三种状态：正常 →（使用物品）狂怒 →（猎杀结束）疲惫 →（使用物品）正常。","狂怒时十字架范围很短：1 / 2 / 3 米；疲惫时很长：4 / 5 / 6 米。","猎杀中熏香让它停止 4 / 5 / 6 秒（狂怒 / 正常 / 疲惫）。","狂怒时踩盐也不会弄乱。"],"testler":["撒盐后鬼魂走过却没弄乱盐，就是加鲁（或魅影）。","十字架离得很近也没烧，就是加鲁。"],"video":"b6D6ZDEHIlQ","renk":"#ff5d5d","ms":{"tur":"kosullu","v":[1.36,1.7,1.955],"los":3.23,"yazi":null}},{"id":"dayan","ad":"达彦 (Dayan)","koken":"女巫","kanit":["emf","orb","sb"],"av":[45,50,65],"avNot":"10 米内最近的玩家在移动时 65%，静止时 45%","hiz":["hizli","yavas","normal"],"hizNot":"移动时 2.25，静止时 1.2 m/s","gorus":true,"tutsu":90,"ozet":"你动它就加速，你不动它就减速。","guclu":"附近玩家移动时猎杀又快又早。","zayif":"完全不动时会大幅减速。","ozellikler":["只看最近的玩家（隔着墙或楼层也一样）。","移动 = 按下行走键；就算对着墙走也算。","始终是女性。"],"testler":["猎杀中停下别动：鬼魂明显变慢，就是达彦。","鬼魂是男性的话，肯定不是达彦。"],"video":"lo9QZfUVNk4","renk":"#ff9ad5","ms":{"tur":"kosullu","v":[1.2,1.7,2.25],"los":2.81,"yazi":null}},{"id":"obambo","ad":"奥班博 (Obambo)","koken":"中非之灵","kanit":["yazi","uv","dots"],"av":[10,65],"avNot":"平静 10%，狂暴 65%","hiz":["yavas","hizli"],"hizNot":"平静 1.445 · 狂暴 1.955 m/s","gorus":true,"tutsu":90,"ozet":"每 2 分钟在平静和狂暴状态间切换。","guclu":"狂暴状态下猎杀非常早且非常快。","zayif":"平静状态下几乎不猎杀（10%）。","ozellikler":["开门后的前 60 秒保持平静，之后每 120 秒切换一次状态。","狂暴状态的猎杀短 20%。","猎杀中途切换状态时，速度也会改变。"],"testler":["活动以 2 分钟为周期起伏，就是奥班博。","猎杀中途速度突然改变，就是奥班博。"],"video":"z_Re-5a6lsw","renk":"#7ae0b0","ms":{"tur":"kosullu","v":[1.445,1.955],"los":3.23,"yazi":null}},{"id":"aswang","ad":"阿斯旺 (Aswang)","koken":"菲律宾怪物","kanit":["buz","yazi","dots"],"av":[50],"avNot":"50%","hiz":["yavas","hizli"],"hizNot":"起步 1.53 m/s，视线加速最快","gorus":true,"tutsu":90,"ozet":"起步慢，但看到你后的加速是全游戏最快。","guclu":"视线可见时加速比任何鬼魂都快（约 8.7 秒达到最高速）。","zayif":"杀不了躲在储物柜/衣柜里的玩家：猎杀会结束。","ozellikler":["最高速度约 2.52 m/s。失去视线后减速非常缓慢（约 65 秒）。","记住在柜子里找到的玩家；下次猎杀直奔他而去。"],"testler":["你躲进柜子后猎杀突然结束，就是阿斯旺。","下一次猎杀直奔同一名玩家，就是阿斯旺。"],"video":"d6ASwOk-tIs","renk":"#d96b6b","ms":{"tur":"sabit","v":[1.53],"los":2.53,"yazi":null}},{"id":"kormos","ad":"盲灵 (Kormos)","koken":"声音猎手","kanit":["orb","sb","uv"],"av":[50,70],"avNot":"有人在它房间奔跑时 70%","hiz":["normal","hizli"],"hizNot":"1.7 m/s；追踪声音时从 2.2 升到 3.65","gorus":true,"tutsu":90,"ozet":"猎杀中能从很远听到脚步声；会锁定正在奔跑的玩家。","guclu":"奔跑 30 米、行走 15 米、蹲行 10 米内能听到（同一楼层）。","zayif":"视距只有 5 米；很难找到保持安静的玩家。","ozellikler":["优先目标：奔跑者 → 行走者 → 蹲行者。","触碰即杀：0.5 米内无论是谁。","只触发唱歌、灯光和房间现身事件。"],"testler":["猎杀中不追附近行走的人而是追远处奔跑的人，就是盲灵。","你在它房间奔跑时在 70% 猎杀，就是盲灵。"],"video":"AVukP0nnyzo","renk":"#8fd3ff","ms":{"tur":"kosullu","v":[1.7,2.21],"los":3.65,"yazi":null}},{"id":"deildegast","ad":"界灵 (Deildegast)","koken":"挪威的边界之灵","kanit":["emf","yazi","dots"],"av":[50],"avNot":"50%","hiz":["hizli","normal","yavas"],"hizNot":"起步 3 m/s，每使用一件物品降 0.1（最低 0.4）","gorus":false,"tutsu":90,"ozet":"房子越少被动过，它越快。你们使用的东西越多，它越慢。","guclu":"第一次猎杀非常快（3 m/s）。","zayif":"团队使用物品（开关、水龙头、电闸……）越多，它越慢。","ozellikler":["每使用一件“不同”的物品，速度降 0.1（26 件时最低 0.4 m/s）。","门、装备和诅咒物品不算。猎杀结束或被十字架阻止后速度回到 3。","很少动门和电灯开关（10%）。"],"testler":["第一次猎杀非常快，开灯、用水龙头后变慢，就是界灵。"],"video":"","renk":"#b0c4ff","ms":{"tur":"aralik","v":[0.4,3],"los":null,"yazi":null}}],"msTur":{"sabit":"恒定","aralik":"区间","kosullu":"有条件"}};for(var k in T)PH[k]=T[k];var sayi=function(x){return String(x).replace(".",".")};PH.msYazi=function(h){return h.ms.yazi||(h.ms.tur==="aralik"?h.ms.v.map(sayi).join("–"):h.ms.v.map(sayi).join(" / "))+" m/s"};PH.msLos=function(h){return h.ms.los?"看到玩家时最高 § m/s".replace("§",sayi(h.ms.los)):"看到玩家不加速"};})(typeof window!=="undefined"?window:globalThis);

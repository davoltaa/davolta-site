// Basit küfür/argo filtresi: klip ve yayın başlıkları için. DV_KUFUR.var(metin) -> true ise gizle.
// Türkçe küçük harfe çevirir (I->ı, İ->i), rakamla yazılan harfleri (4->a, 0->o, 1->i...) ve
// uzatılan harfleri (amkkk, yarrak) toplar. "sık" (ı) ile "sik" (i) ayrı tutulur: "sık sık", "sıkıntı" geçer.
(function(g){
  // Kelimenin tamamı (kelime başı ve sonu) eşleşmeli; harf tekrarları önceden teke indirilir.
  const KELIME=[
    /^a?m[kq]$/, /^aq$/, /^amc[ıi]k/, /^am[ıi]n[ae]/, /^amanan[ıi]$/, /^amq/,
    /^sik(ik\S*|im|in|iyim|eyim|erim|er|em|mek|tir\S*|tim|ti|i[şs]\S*|o|ic[ıi]|ecem|icem|ilm[ıi][şs]|ey[ıi]m)?$/,
    /^s[ıi]kt[ıi]r/, /^sktr$/, /^skt[ıi]r$/, /^skm$/, /^sikerim/, /^s[ıi]k[ıi]y[ıi]m$/,
    /^ana?s+k+n?m$/, /^anan?[ıi]?s[ıi]k/, /^anas[ıi]n[ıi]s[ıi]k/,
    /^or[oa]s[pb]u/, /^oç$/, /^oc$/, /^piç(lik|ler|in|e|i)?$/,
    /^yara[kğg]/, /^dalyara/, /^pezeven/, /^kahpe/, /^gavat/, /^kaltak/, /^[iı][bp]ne/,
    /^göt(ü|ün|e|veren|lek|oş|lük|ten)?$/, /^ta[şs]a[kğ]/, /^yav[şs]a[kğ]/, /^[şs]erefs[ıi]z/,
    /^bok(tan|lu|u|un|a)?$/,
    /^fuck/, /^fck$/, /^fuk$/, /^shit/, /^bitch/, /^motherf/, /^cunt/, /^dick$/, /^niga$/, /^fag/
  ];
  // Harfler arasına nokta/boşluk konsa da yakalansın: tüm harfler birleşik metinde aranır.
  const ICINDE=["orospu","orosbu","amınako","aminako","siktir","pezeven","fuck","anasınısik","anasinisik","ananısik","ananisik","anasknm"];
  const LEET={"0":"o","1":"i","3":"e","4":"a","5":"s","7":"t","@":"a","$":"s","€":"e"};
  const tek=s=>s.replace(/(.)\1+/g,"$1");
  function norm(s){
    return String(s==null?"":s).toLocaleLowerCase("tr")
      .replace(/[013457@$€]/g,c=>LEET[c]).normalize("NFC");
  }
  function varMi(metin){
    const n=norm(metin); if(!n.trim()) return false;
    const ham=n.split(/[^a-zçğıöşüâîû]+/).filter(Boolean), kelimeler=ham.map(tek);
    // "a.m.k", "p i ç": tek harfli parçalar art arda gelirse birleştirip kelime say
    let dizi=""; for(const k of ham.concat("--")){ if(k.length===1) dizi+=k; else { if(dizi.length>1) kelimeler.push(tek(dizi)); dizi=""; } }
    if(kelimeler.some(k=>KELIME.some(r=>r.test(k)))) return true;
    const bitisik=tek(n.replace(/[^a-zçğıöşüâîû]+/g,""));
    return ICINDE.some(w=>bitisik.includes(tek(w)));
  }
  g.DV_KUFUR={var:varMi};
})(typeof window!=="undefined"?window:self);

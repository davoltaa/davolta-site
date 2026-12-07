const EN={
 skip:"Skip to content", nav_cm:"Community",m_ay:"Top of month",m_vod:"Streams",cm_h:"Most loyal viewers <span class=\"tz\">· all time</span>",th_user:"User",th_lvl:"Level",th_hrs:"Watched",th_gift:"Gifted subs",th_score:"Score",th_msg:"Messages",th_since:"Following",th_coin:"🪙 This month",gift_h:"Top sub gifters",
 cm_note:"Score = watch hours + chat XP + gifted subs. Data from Botrix and Kick.",
 nav_live:"Live",nav_ct:"Content",nav_oyun:"Games",nav_kamp:"Camp",nav_bayrak:"Flag Quiz",nav_bilek:"Arm Wrestling",m_sira:"Ranking",m_vid:"Videos",nav_cl:"Clips",nav_br:"Collab",nav_links:"Links",nav_gb:"Feedback",
 live:"Live every day at <span data-saat>21:00</span> (TRT) · Kick",
 lead:"A site we're building together to make the streams more interactive and more fun. Tell us what you'd like added in the feedback section and we'll add it!",
 yap_h:"What can you do here?",
 y1:"Create your character",y1p:"Design your own pixel character to represent you everywhere.",y_oyun:"Games",y_oyunp:"Mini games you can play right here. Pick one and jump in.",
 y3:"Earn DavCoin",y3p:"Collect DavCoin as you watch the stream and chat.",y4:"Suggest & vote games",y4p:"Pick the next game on stream.",
 y5:"Clip of the month",y5p:"We pick the best moment together by vote.",y6:"Collect badges",y6p:"Unlock badges with follow time, watch hours and chat.",
 y7:"Climb the podium",y7p:"The month's most active viewers take the podium and a crown.",
 oy_kamp:"Join the campfire with your character",oy_bayrak:"196 countries, 2 modes",oy_bilek:"Online 1v1 or against the bot",nav_ouija:"Ouija",oy_ouija:"Ask the spirit, find out who it is",y10:"Send feedback",y10p:"For suggestions, opinions and bugs.",
 g1:"Stream",g1s:"Live stream and camp",g2:"Community",g2s:"Rankings, votes and games",g3:"Content",g3s:"Videos, past streams and clips",g4:"Collab",g4s:"For brands and game studios",
 hos_t:"Welcome to the camp!",hos_p:"Connect with Kick, create your character, take your spot in the camp and level up your character.",hos_b:"Create my character",hos_k:"Later",
 cta_watch:"Watch the stream",cta_join:"Create your character",tag:"followers, 4 platforms",
 ch_h:"All my socials.",
 live_h:"The stream lives here.",live_more:"Open on Kick →",sinema_btn:"🎬 Cinema mode",live_sub:"Every day, Turkey time. When offline, the last stream shows.",chat_h:"Live chat",dc_n:"Join",dc_h:"Community server",follow:"Follow",donate:"Donate",
 top_h:"Most watched.",all_shorts:"All Shorts →",
 v1:"NFS 2 online in the browser",v2:"Phasmophobia ghost guide: Jinn",v3:"Phasmophobia ghost guide: Spirit",v4:"Havit GK65 microphone review",review:"Review",
 long_h:"Fresh uploads.",all_videos:"All videos →",all_videos2:"All videos",all_site_vods:"All streams and clips on the site →",
 d1:"143 views · 2 days ago",l2:"GTA 6 with Turkish subtitles · Episode 1",d2:"37 views · 11 days ago",d3:"56 views · 13 days ago",l4:"Escape The Backrooms · all endings, one sitting",d4:"234 views · 2 months ago",
 sy_h:"Stars of the last stream.",sy_chat:"Most active in chat",
 vod_h:"Latest streams.",all_vods:"All past streams →",
 clip_h:"Clips.",kick_clips:"Latest on Kick",kb_clips:"Latest on KickBot",
 kb1:"Clipped by chrisjericho46",kb2:"Clipped by Nerisssaa",kb4:"Clipped by SoniK0002",all_clips:"All clips on KickBot →",all_kclips:"All Kick clips →",
 br_h:"Sponsorships & collaborations.",br_p:"Promotion on Kick, YouTube, Instagram and TikTok for brands and game studios.",
 sp_kitle:"Audience & channels",sp_top:"total followers, 4 platforms",sp_izl:"total YouTube views",sp_ic:"long videos · Shorts",sp_canli_b:"Daily",sp_canli:"live on Kick at <span data-saat>21:00</span> (TRT)",
 sp_ornek:"Selected work",sp_o1:"Game first look: Karahan Online",sp_o2:"Product review: Havit GK65 microphone",sp_o3:"Phasmophobia guide Shorts series",sp_o3s:"Short, searchable, evergreen content",sp_izlenme:"views",sp_tur:"Ways to work together",
 o1h:"In-stream promotion",o1p:"Brand visibility on Kick streams, mentions in chat, link sharing via panel and chat command.",
 o2h:"Game sponsorship",o2p:"Live first look, gameplay video and highlight clips for new and indie games.",
 o3h:"Product placement & review",o3p:"Honest review videos and real on-stream use for streaming gear, peripherals and software.",
 o4h:"Short-form pack",o4p:"Vertical videos published together on YouTube Shorts, Instagram Reels and TikTok.",
 o5h:"Community campaign",o5p:"Giveaways, on-stream events and brand visibility in the site's community area.",
 o6h:"Custom package",o6p:"Scope, timing and deliverables are set together around your goals.",
 c_h:"Let's work together.",c_p:"Email for sponsorships, product promotion and game collaborations. We'll settle the offer and details by email.",all_links:"All links",ft_h:"Business & sponsorships"
};
const EN_N={"37B":"37K","53B":"53K","5B":"5K","4,5B":"4.5K","3,3B":"3.3K"};
const els=[...document.querySelectorAll("[data-i18n]")];els.forEach(e=>e.dataset.tr=e.innerHTML);
const nums=[...document.querySelectorAll("[data-n]")];nums.forEach(v=>v.dataset.tr=v.textContent);
function setLang(l){
  l=l==="en"?"en":"tr";
  document.documentElement.lang=l;
  // Yalnızca değişeni yaz: açılışta TR->TR yeniden yazım, hero yazısını yeniden boyatıp LCP'yi geciktiriyordu
  els.forEach(e=>{ const v=(l==="en"&&EN[e.dataset.i18n])?EN[e.dataset.i18n]:e.dataset.tr; if(e.innerHTML!==v) e.innerHTML=v; });
  nums.forEach(v=>{ const x=l==="en"?(EN_N[v.dataset.tr]||v.dataset.tr):v.dataset.tr; if(v.textContent!==x) v.textContent=x; });
  document.querySelectorAll(".lang button").forEach(b=>{ const on=b.dataset.lang===l; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
  try{localStorage.setItem("lang",l)}catch(e){}
  // Dinamik bölümler (kürsü, topluluk, yayınlar, yıldızlar, canlı) bu olayla yeniden çizilir
  document.dispatchEvent(new CustomEvent("dil",{detail:l}));
}
document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",()=>setLang(b.dataset.lang)));
(function(){ let saved=null; try{saved=localStorage.getItem("lang")}catch(e){}
  // /en/ adresi buraya ?lang=en ile gelir; adres parametresi kayıtlı tercihten önce gelir
  let q=null; try{q=new URLSearchParams(location.search).get("lang")}catch(e){}
  if(q==="en"||q==="tr") saved=q;
  setLang(saved||((navigator.language||"tr").toLowerCase().startsWith("tr")?"tr":"en")); })();

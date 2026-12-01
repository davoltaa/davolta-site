const EN={
 nav_cm:"Community",m_ay:"Top of month",m_vod:"Streams",ay_h:"Most active this month.",ay_sub:"Watch time + chat + gifted subs, all in one score.",ay_sub0:"Monthly counting starts on December 1. All-time ranking for now.",cm_h:"Most loyal viewers.",th_user:"User",th_lvl:"Level",th_hrs:"Watched",th_gift:"Gifted subs",th_score:"Score",th_msg:"Messages",th_since:"Following",d_s:"days",gift_h:"Top sub gifters",
 crown:"Most loyal",r1:"place",r2:"place",lvl:"Level",hrs:"hours watched",gft:"gifted subs",h_s:"h",sub_s:"subs",gm:"Gifter of the month",gm_none:"Nobody yet, be the first",
 cm_note:"Score = watch hours + chat XP + gifted subs. Data from Botrix and Kick.",
 nav_live:"Live",nav_ct:"Videos",nav_cl:"Clips",nav_br:"For brands",nav_links:"Links",
 live:"Live every day at 22:00 (TRT) · Kick",
 lead:"Turkish streamer jumping into games he knows nothing about. Let's see what happens.",
 cta_watch:"Watch the stream",cta_brand:"Work with me",tag:"followers, 4 platforms",
 ch_h:"All my socials.",
 live_h:"The stream lives here.",live_more:"Open on Kick →",live_sub:"Every day, Turkey time. When offline, the last stream shows.",chat_h:"Live chat",dc_n:"Join",dc_h:"Community server",follow:"Follow",donate:"Donate",
 top_h:"Most watched.",all_shorts:"All Shorts →",
 v1:"NFS 2 online in the browser",v2:"Phasmophobia ghost guide: Jinn",v3:"Phasmophobia ghost guide: Spirit",v4:"Havit GK65 microphone review",review:"Review",
 long_h:"Fresh uploads.",all_videos:"All videos →",all_videos2:"All videos",all_site_vods:"All streams and clips on the site →",
 d1:"143 views · 2 days ago",l2:"GTA 6 with Turkish subtitles · Episode 1",d2:"37 views · 11 days ago",d3:"56 views · 13 days ago",l4:"Escape The Backrooms · all endings, one sitting",d4:"234 views · 2 months ago",
 sy_h:"Stars of the last stream.",sy_chat:"Most active in chat",
 vod_h:"Latest streams.",all_vods:"All past streams →",
 vd1:"Nov 29",vd2:"Nov 28",vd3:"Nov 27",vd4:"Nov 26",h754:"7h 54m",h745:"7h 45m",h456:"4h 56m",h335:"3h 35m",w72:"72 views",w68:"68 views",w92:"92 views",w56:"56 views",
 clip_h:"Clips.",kick_clips:"Latest on Kick",kb_clips:"Latest on KickBot",
 kb1:"Clipped by chrisjericho46",kb2:"Clipped by Nerisssaa",kb4:"Clipped by SoniK0002",kbd1:"2 days ago",kbd2:"3 days ago",kbd3:"12 days ago",kbd4:"14 days ago",all_clips:"All 93 clips →",all_kclips:"All Kick clips →",
 br_h:"Someone who actually uses your product.",
 o1h:"Product review",o1p:"An honest, simple review video plus 2–3 Shorts. Headsets, microphones, keyboards, streaming gear.",
 o2h:"Live integration",o2p:"Using the product on Kick streams, talking about it in chat, sharing the link via panel and chat command.",
 o3h:"Game showcase",o3p:"New and indie games, especially horror and co-op. Live first look plus highlight clips.",
 o4h:"Short-form pack",o4p:"Vertical videos published together on YouTube Shorts, Instagram Reels and TikTok.",
 p1b:"3.3K",p1s:"views on a Havit microphone review he bought with his own money",p2s:"Phasmophobia guide Shorts",p3b:"Daily",p3s:"live streams at 22:00",
 c_h:"Let's make something together.",c_p:"Write for collaborations, sponsorships and promotions.",all_links:"All links"
};
const EN_N={"53B":"53K","5B":"5K","4,5B":"4.5K","3,3B":"3.3K"};
const els=[...document.querySelectorAll("[data-i18n]")];els.forEach(e=>e.dataset.tr=e.innerHTML);
const nums=[...document.querySelectorAll("[data-n]")];nums.forEach(v=>v.dataset.tr=v.textContent);
function setLang(l){
  document.documentElement.lang=l;
  els.forEach(e=>e.innerHTML=(l==="en"&&EN[e.dataset.i18n])?EN[e.dataset.i18n]:e.dataset.tr);
  nums.forEach(v=>v.textContent=l==="en"?(EN_N[v.dataset.tr]||v.dataset.tr):v.dataset.tr);
  document.querySelectorAll(".lang button").forEach(b=>b.classList.toggle("on",b.dataset.lang===l));
  try{localStorage.setItem("lang",l)}catch(e){}
}
document.querySelectorAll(".lang button").forEach(b=>b.onclick=()=>{setLang(b.dataset.lang); if(window.renderAyin) renderAyin(); if(window.renderSY) renderSY(); if(window.renderVods) renderVods();});
let saved=null;try{saved=localStorage.getItem("lang")}catch(e){}
setLang(saved || ((navigator.language||"tr").toLowerCase().startsWith("tr") ? "tr" : "en")); if(window.renderAyin) renderAyin(); if(window.renderSY) renderSY();

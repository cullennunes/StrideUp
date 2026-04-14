import { useState, useMemo, useRef } from "react";

/* ── STRIDESCORE ── */
function calcScore(a) {
  const s = a.raw.social, r = a.raw.race;
  const soc = Math.min(20,(s.ig+s.tt+s.yt)/300000*20)+Math.min(15,(s.eng/10)*15)+Math.min(10,(s.growth/20)*10)+Math.min(10,s.posts>=5?10:(s.posts/5)*10);
  const rac = Math.min(15,r.podiums*2.5)+Math.min(10,(r.fieldPct/100)*10)+Math.min(6,r.races*0.75)+Math.min(4,r.cr*1.5);
  const bonus=(a.sponsored?0:8)+(a.rookie?4:0);
  return Math.round(Math.min(100,((soc+rac+Math.min(10,a.raw.engagement)+bonus)/108))*10000);
}

/* ── ATHLETES ── */
const ATHLETES=[
  {id:"anne",name:"Anne Flower",handle:"_flowpow_",loc:"Colorado Springs, CO",state:"CO",discipline:["Ultra","Trail"],sponsored:false,rookie:false,claimed:true,ig:"https://instagram.com/_flowpow_/",tt:null,yt:null,sponsors:[],color:"#7C3AED",
    bio:"ER physician & mountain runner. Broke Ann Trason's 31-yr Leadville 100 record in her debut 100-miler. World record holder 50 Mile. Unsponsored.",
    races:[{pos:1,name:"Tunnel Hill 50 Mile",subtitle:"World Record",date:"Nov 2025",dist:"50 mi",time:"5:19:03",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Anne&lname=Flower"},{pos:1,name:"Leadville Trail 100",subtitle:"Course Record",date:"Aug 2025",dist:"100 mi",time:"17:58:19",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Anne&lname=Flower"},{pos:1,name:"Silver Rush 50 Mile",date:"Jul 2025",dist:"50 mi",time:"8:04:xx",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Anne&lname=Flower"}],
    raw:{social:{ig:10200,tt:0,yt:0,eng:9.2,growth:18,posts:3},race:{podiums:6,fieldPct:99,races:3,cr:2},engagement:9.8}},
  {id:"hans",name:"Hans Troyer",handle:"hanstroyer_runs",loc:"Lancaster, PA",state:"PA",discipline:["Ultra","Trail"],sponsored:false,rookie:false,claimed:true,ig:"https://instagram.com/hanstroyer_runs/",tt:null,yt:null,sponsors:[],color:"#0EA5E9",
    bio:"Dairy farmer turned ultra star. JFK 50 Mile champion 2025. Stacking podiums with zero sponsors.",
    races:[{pos:1,name:"JFK 50 Mile",date:"Nov 2025",dist:"50 mi",time:"5:43:29",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Hans&lname=Troyer"},{pos:1,name:"Eastern States 100",date:"Aug 2024",dist:"100 mi",time:"20:48:00",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Hans&lname=Troyer"},{pos:2,name:"Umstead 100",date:"Apr 2025",dist:"100 mi",time:"13:52:00",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Hans&lname=Troyer"}],
    raw:{social:{ig:18200,tt:0,yt:0,eng:7.1,growth:22,posts:4},race:{podiums:9,fieldPct:97,races:6,cr:4},engagement:9.3}},
  {id:"caroline",name:"Caroline Alcorta",handle:"carolinealcorta",loc:"Pacific NW, OR",state:"OR",discipline:["Trail","Ultra"],sponsored:false,rookie:false,claimed:true,ig:"https://instagram.com/carolinealcorta/",tt:null,yt:null,sponsors:[],color:"#10B981",
    bio:"Podiumed in every 2025 race. Won McKenzie River 50K outright. No major brand deals yet.",
    races:[{pos:1,name:"McKenzie River Run 50K",date:"Oct 2025",dist:"50K",time:"4:22:11",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Caroline&lname=Alcorta"},{pos:2,name:"Black Canyon Ultras 50K",date:"Feb 2025",dist:"50K",time:"5:01:44",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Caroline&lname=Alcorta"}],
    raw:{social:{ig:28400,tt:0,yt:0,eng:9.4,growth:18,posts:5},race:{podiums:6,fieldPct:94,races:5,cr:1},engagement:9.1}},
  {id:"rachel",name:"Rachel Pu",handle:"rachel.pu.runs",loc:"San Francisco, CA",state:"CA",discipline:["Trail","Road"],sponsored:false,rookie:true,claimed:true,ig:"https://instagram.com/rachel.pu.runs/",tt:"https://tiktok.com/@rachelpuruns",yt:null,sponsors:[],color:"#F59E0B",
    bio:"Bay Area trail runner with the fastest-growing account in the database. Rookie. No sponsors.",
    races:[{pos:2,name:"Marin Ultra Challenge 50K",date:"Mar 2025",dist:"50K",time:"5:12:00",src:"InsideTrail",url:"https://insidetrail.com/results/"},{pos:1,name:"Bay Area Trail 25K",date:"Jan 2025",dist:"25K",time:"2:08:00",src:"RunSignup",url:"https://runsignup.com"}],
    raw:{social:{ig:24800,tt:18200,yt:0,eng:10.2,growth:28,posts:7},race:{podiums:2,fieldPct:87,races:4,cr:0},engagement:9.0}},
  {id:"mak",name:"Mak Smith",handle:"mak.smith.runs",loc:"Colorado",state:"CO",discipline:["Trail","Road"],sponsored:false,rookie:true,claimed:true,ig:"https://instagram.com/mak.smith.runs/",tt:"https://tiktok.com/@maksmithruns",yt:null,sponsors:[],color:"#EF4444",
    bio:"Colorado runner. Back-to-back podiums. Explosive social growth. Zero sponsors, full potential.",
    races:[{pos:2,name:"Pikes Peak Ascent",date:"Aug 2025",dist:"13.3 mi",time:"2:44:00",src:"RunSignup",url:"https://runsignup.com"},{pos:1,name:"Colorado 10K Open",date:"Jun 2025",dist:"10K",time:"34:22",src:"RunSignup",url:"https://runsignup.com"}],
    raw:{social:{ig:19000,tt:12000,yt:0,eng:9.6,growth:24,posts:6},race:{podiums:2,fieldPct:84,races:5,cr:0},engagement:8.9}},
  {id:"tommy",name:"Tommie Runz",handle:"tommierunz",loc:"Arizona",state:"AZ",discipline:["Ultra","Trail"],sponsored:false,rookie:false,claimed:true,ig:"https://instagram.com/tommierunz/",tt:"https://tiktok.com/@tommierunz",yt:"https://youtube.com/@TommieRunz",sponsors:[],color:"#F97316",
    bio:"Arizona ultra runner. Documented in 'Five Loops' at 2025 Javelina Jundred. Raw, authentic.",
    races:[{pos:"Fin",name:"Javelina Jundred 100 Mile",date:"Oct 2025",dist:"100 mi",time:"Finisher",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Tommie&lname=Runz"}],
    raw:{social:{ig:38000,tt:21000,yt:8000,eng:8.9,growth:15,posts:5},race:{podiums:3,fieldPct:86,races:4,cr:1},engagement:8.5}},
  {id:"marcus",name:"Marcus Brown",handle:"runwithmarcus",loc:"Houston, TX",state:"TX",discipline:["Road","Trail"],sponsored:false,rookie:true,claimed:true,ig:"https://instagram.com/runwithmarcus/",tt:"https://tiktok.com/@runwithmarcus",yt:"https://youtube.com/@RunWithMarcus",sponsors:[],color:"#6366F1",
    bio:"Houston road and trail runner with massive TikTok presence. Rookie. Zero sponsors.",
    races:[{pos:1,name:"Houston Half Marathon AG",date:"Jan 2026",dist:"13.1 mi",time:"1:19:44",src:"RunSignup",url:"https://runsignup.com"},{pos:3,name:"Texas Trail 25K",date:"Nov 2025",dist:"25K",time:"2:18:00",src:"UltraSignup",url:"https://ultrasignup.com"}],
    raw:{social:{ig:31000,tt:44000,yt:12000,eng:8.5,growth:21,posts:6},race:{podiums:1,fieldPct:80,races:6,cr:0},engagement:8.2}},
  {id:"sally",name:"Sally McRae",handle:"yellowrunner",loc:"Southern California",state:"CA",discipline:["Ultra","Trail"],sponsored:true,rookie:false,claimed:true,ig:"https://instagram.com/yellowrunner/",tt:"https://tiktok.com/@yellowrunner",yt:"https://youtube.com/@yellowrunner",sponsors:["Nike","BPN Supps","COROS","Leki","CamelBak"],color:"#FBBF24",
    bio:"Pro mountain runner, coach, author of Choose Strong. Badwater 135 champion.",
    races:[{pos:1,name:"Badwater 135",date:"Jul 2021",dist:"135 mi",time:"30:28:48",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Sally&lname=McRae"},{pos:"Fin",name:"Western States 100",date:"Jun 2024",dist:"100 mi",time:"Finisher",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Sally&lname=McRae"}],
    raw:{social:{ig:248000,tt:42000,yt:185000,eng:6.8,growth:4,posts:6},race:{podiums:12,fieldPct:91,races:4,cr:3},engagement:9.5}},
  {id:"hellah",name:"Hellah Sidibe",handle:"hellahgood9",loc:"New Jersey",state:"NJ",discipline:["Road","Ultra"],sponsored:true,rookie:false,claimed:true,ig:"https://instagram.com/hellahgood9/",tt:null,yt:"https://youtube.com/@HellahGood",sponsors:["HOKA","BPN Supps"],color:"#E8500A",
    bio:"Run streaker since May 2017. First Black man to run across America solo. HOKA ambassador.",
    races:[{pos:"Fin",name:"Leadville Trail 100",date:"Aug 2024",dist:"100 mi",time:"Finisher",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Hellah&lname=Sidibe"},{pos:"Fin",name:"LA to NYC (3,061 mi)",date:"2021",dist:"3,061 mi",time:"84 days",src:"Self-organized",url:"https://www.instagram.com/hellahgood9/"}],
    raw:{social:{ig:304000,tt:0,yt:290000,eng:7.4,growth:3,posts:7},race:{podiums:2,fieldPct:72,races:5,cr:1},engagement:9.2}},
  {id:"keely",name:"Keely Henninger",handle:"keelyhenninger",loc:"Portland, OR",state:"OR",discipline:["Trail","Ultra"],sponsored:true,rookie:false,claimed:true,ig:"https://instagram.com/keelyhenninger/",tt:null,yt:"https://youtube.com/@TrailSocietyPodcast",sponsors:["Nike","Tailwind"],color:"#EC4899",
    bio:"Nike-sponsored trail runner, scientist, Trail Society podcast co-host. Western States podium 2025.",
    races:[{pos:2,name:"Western States 100",date:"Jun 2025",dist:"100 mi",time:"19:12:00",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Keely&lname=Henninger"},{pos:1,name:"Black Canyon 100K",date:"Feb 2025",dist:"100K",time:"9:44:00",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Keely&lname=Henninger"}],
    raw:{social:{ig:68000,tt:0,yt:30000,eng:7.9,growth:5,posts:4},race:{podiums:8,fieldPct:92,races:5,cr:2},engagement:9.0}},
  {id:"jordan",name:"Jordan Hayes",handle:"jordan_ultra",loc:"Salt Lake City, UT",state:"UT",discipline:["Ultra","Trail"],sponsored:false,rookie:false,claimed:true,ig:"https://instagram.com/jordan_ultra/",tt:null,yt:null,sponsors:[],color:"#8B5CF6",
    bio:"Utah ultra runner quietly stacking Wasatch results. Podium at Wasatch 100 2025. No sponsors.",
    races:[{pos:2,name:"Wasatch 100",date:"Sep 2025",dist:"100 mi",time:"22:14:00",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Jordan&lname=Hayes"},{pos:1,name:"Timp Trail Run 50K",date:"Jul 2025",dist:"50K",time:"5:44:00",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Jordan&lname=Hayes"}],
    raw:{social:{ig:14000,tt:0,yt:0,eng:8.0,growth:10,posts:4},race:{podiums:4,fieldPct:88,races:5,cr:1},engagement:8.1}},
  {id:"ashley",name:"Ashley Frye",handle:"ashleyfrye_runs",loc:"Flagstaff, AZ",state:"AZ",discipline:["Trail","Road"],sponsored:false,rookie:false,claimed:true,ig:"https://instagram.com/ashleyfrye_runs/",tt:"https://tiktok.com/@ashleyfrye_runs",yt:null,sponsors:[],color:"#F43F5E",
    bio:"Flagstaff trail runner. Podium threat at every start line. No major sponsors.",
    races:[{pos:2,name:"Zion 100K",date:"Apr 2025",dist:"100K",time:"12:04:00",src:"UltraSignup",url:"https://ultrasignup.com/results_participant.aspx?fname=Ashley&lname=Frye"},{pos:1,name:"Flagstaff Sky Race 25K",date:"Jun 2024",dist:"25K",time:"2:38:00",src:"RunSignup",url:"https://runsignup.com"}],
    raw:{social:{ig:32000,tt:14000,yt:0,eng:7.6,growth:9,posts:6},race:{podiums:5,fieldPct:89,races:5,cr:1},engagement:8.4}},
];

/* ── RACES (with real direct URLs) ── */
const RACES=[
  {id:1, name:"Leadville Trail 100",    date:"2026-08-15",dist:"100 mi",type:"Ultra",city:"Leadville",       state:"CO",elev:"15,000 ft",diff:"Expert",  reg:741, cap:800, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=97"},
  {id:2, name:"Western States 100",     date:"2026-06-27",dist:"100 mi",type:"Ultra",city:"Olympic Valley",  state:"CA",elev:"18,000 ft",diff:"Expert",  reg:369, cap:369, src:"WesternStates",url:"https://www.wser.org/"},
  {id:3, name:"JFK 50 Mile",            date:"2026-11-21",dist:"50 mi", type:"Ultra",city:"Boonsboro",       state:"MD",elev:"4,500 ft", diff:"Hard",    reg:892, cap:1100,src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=82824"},
  {id:4, name:"Wasatch Front 100",      date:"2026-09-05",dist:"100 mi",type:"Ultra",city:"Salt Lake City",  state:"UT",elev:"26,000 ft",diff:"Expert",  reg:280, cap:300, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=86271"},
  {id:5, name:"Javelina Jundred",       date:"2026-10-31",dist:"100 mi",type:"Ultra",city:"Fountain Hills",  state:"AZ",elev:"6,000 ft", diff:"Hard",    reg:601, cap:700, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=97263"},
  {id:6, name:"Rocky Mountain 50K",     date:"2026-05-09",dist:"31 mi", type:"Ultra",city:"Estes Park",      state:"CO",elev:"5,100 ft", diff:"Expert",  reg:89,  cap:150, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=94512"},
  {id:7, name:"Flagstaff Sky Race",     date:"2026-06-20",dist:"21 mi", type:"Trail",city:"Flagstaff",       state:"AZ",elev:"4,800 ft", diff:"Hard",    reg:145, cap:200, src:"RunSignup",  url:"https://runsignup.com/Race/AZ/Flagstaff/FlagstaffSkyRace"},
  {id:8, name:"Denver Half Marathon",   date:"2026-05-17",dist:"13.1 mi",type:"Road",city:"Denver",          state:"CO",elev:"180 ft",   diff:"Easy",    reg:1420,cap:3000,src:"RunSignup",  url:"https://runsignup.com/Race/CO/Denver/DenverHalfMarathon"},
  {id:9, name:"Houston Marathon",       date:"2026-01-18",dist:"26.2 mi",type:"Road",city:"Houston",         state:"TX",elev:"80 ft",    diff:"Easy",    reg:8200,cap:12000,src:"RunSignup", url:"https://www.chevronhoustonmarathon.com/"},
  {id:10,name:"Portland Marathon",      date:"2026-10-04",dist:"26.2 mi",type:"Road",city:"Portland",        state:"OR",elev:"220 ft",   diff:"Moderate",reg:3200,cap:6000, src:"RunSignup", url:"https://runsignup.com/Race/OR/Portland/PortlandMarathon"},
  {id:11,name:"Pikes Peak Marathon",    date:"2026-08-23",dist:"26.2 mi",type:"Trail",city:"Manitou Springs",state:"CO",elev:"7,815 ft", diff:"Expert",  reg:800, cap:900, src:"RunSignup",  url:"https://runsignup.com/Race/CO/ManitouSprings/PikesPeakMarathon"},
  {id:12,name:"NYC Marathon",           date:"2026-11-01",dist:"26.2 mi",type:"Road",city:"New York",        state:"NY",elev:"860 ft",   diff:"Moderate",reg:50000,cap:55000,src:"NYRR",    url:"https://www.nyrr.org/races/tcsnycmarathon"},
  {id:13,name:"Boston Marathon",        date:"2026-04-20",dist:"26.2 mi",type:"Road",city:"Boston",          state:"MA",elev:"800 ft",   diff:"Moderate",reg:30000,cap:30000,src:"BAA",     url:"https://www.baa.org/races/boston-marathon"},
  {id:14,name:"Black Canyon 100K",      date:"2026-02-14",dist:"62 mi", type:"Ultra",city:"Mayer",           state:"AZ",elev:"5,300 ft", diff:"Hard",    reg:540, cap:600, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=96542"},
  {id:15,name:"Zion 100K",             date:"2026-04-17",dist:"62 mi", type:"Ultra",city:"Virgin",           state:"UT",elev:"11,000 ft",diff:"Expert",  reg:310, cap:400, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=95021"},
  {id:16,name:"Hardrock 100",           date:"2026-07-11",dist:"100 mi",type:"Ultra",city:"Silverton",       state:"CO",elev:"33,000 ft",diff:"Expert",  reg:146, cap:150, src:"UltraSignup",url:"https://hardrock100.com/"},
  {id:17,name:"Ouray 100",              date:"2026-07-17",dist:"100 mi",type:"Ultra",city:"Ouray",           state:"CO",elev:"44,000 ft",diff:"Expert",  reg:100, cap:120, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=94099"},
  {id:18,name:"McKenzie River Run 50K", date:"2026-10-03",dist:"31 mi", type:"Trail",city:"McKenzie Bridge", state:"OR",elev:"2,400 ft", diff:"Moderate",reg:280, cap:500, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=95870"},
  {id:19,name:"Chicago Marathon",       date:"2026-10-11",dist:"26.2 mi",type:"Road",city:"Chicago",         state:"IL",elev:"320 ft",   diff:"Easy",    reg:45000,cap:50000,src:"RunSignup",url:"https://runsignup.com/Race/IL/Chicago/BankofAmericaChicagoMarathon"},
  {id:20,name:"Texas Trail Champs 25K", date:"2026-02-21",dist:"15.5 mi",type:"Trail",city:"Huntsville",     state:"TX",elev:"1,200 ft", diff:"Moderate",reg:340, cap:600, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=93201"},
  {id:21,name:"Canyons 100K by UTMB",  date:"2026-04-25",dist:"62 mi", type:"Ultra",city:"Auburn",          state:"CA",elev:"15,000 ft",diff:"Expert",  reg:310, cap:350, src:"UltraSignup",url:"https://utmb.world/races/canyons"},
  {id:22,name:"Marin Ultra 50M",        date:"2026-03-07",dist:"50 mi", type:"Trail",city:"Marin County",    state:"CA",elev:"8,200 ft", diff:"Hard",    reg:380, cap:500, src:"InsideTrail",url:"https://insidetrail.com/calendar/marin-ultra-challenge/"},
  {id:23,name:"Umstead 100",            date:"2026-04-04",dist:"100 mi",type:"Ultra",city:"Raleigh",         state:"NC",elev:"8,400 ft", diff:"Hard",    reg:220, cap:250, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=94621"},
  {id:24,name:"Barkley Fall Classic 50K",date:"2026-09-19",dist:"31 mi",type:"Trail",city:"Wartburg",        state:"TN",elev:"10,000 ft",diff:"Expert",  reg:150, cap:150, src:"UltraSignup",url:"https://ultrasignup.com/register.aspx?did=97121"},
  {id:25,name:"Blue Ridge Marathon",    date:"2026-04-25",dist:"26.2 mi",type:"Road",city:"Roanoke",         state:"VA",elev:"7,430 ft", diff:"Hard",    reg:1100,cap:1800,src:"MarathonView",url:"https://blueridgemarathon.com/"},
];

/* ── UPCOMING RACES (for home page banner) ── */
const UPCOMING_RACE = {name:"Black Canyon 100K",date:"Feb 14, 2026",loc:"Mayer, AZ",url:"https://ultrasignup.com/register.aspx?did=96542"};

const NEWS=[
  {id:1,cat:"World Record",hl:"Anne Flower sets women's 50-mile world record at Tunnel Hill: 5:19:03",src:"iRunFar",date:"Nov 2025",url:"https://www.irunfar.com/top-2025-ultramarathon-performances",col:"#7C3AED"},
  {id:2,cat:"Race Result",hl:"Hans Troyer wins JFK 50 Mile 2025 — America's fastest rising unsponsored ultra star",src:"ATRA",date:"Nov 2025",url:"https://trailrunner.com/trail-news/",col:"#0EA5E9"},
  {id:3,cat:"Discover",hl:"Caroline Alcorta podiums every 2025 race — wins McKenzie 50K — still no major sponsors",src:"ATRA",date:"Oct 2025",url:"https://trailrunner.com/trail-news/",col:"#10B981"},
  {id:4,cat:"Film",hl:"'Five Loops' — short film on Tommie Runz at 2025 Javelina Jundred is a must-watch",src:"Trail Waves",date:"Nov 2025",url:"https://trailwaves.substack.com",col:"#F97316"},
  {id:5,cat:"UTMB 2025",hl:"Tom Evans and Ruth Croft win 2025 UTMB in dominant fashion in Chamonix",src:"iRunFar",date:"Sep 2025",url:"https://www.irunfar.com/top-2025-ultramarathon-performances",col:"#E8500A"},
  {id:6,cat:"World Record",hl:"Charlie Lawrence: new American 100K record 6:07:10 at Desert Solstice",src:"iRunFar",date:"Dec 2025",url:"https://www.irunfar.com/this-week-in-running-december-22-2025",col:"#F59E0B"},
];

const DIFF_COLOR={Easy:"#059669",Moderate:"#D97706",Hard:"#DC2626",Expert:"#7C3AED"};
const TYPE_COLOR={Road:"#2563EB",Trail:"#059669",Ultra:"#7C3AED"};
const DIFF_ORD={Easy:0,Moderate:1,Hard:2,Expert:3};
const fmt=n=>n>=1000000?(n/1000000).toFixed(1)+"M":n>=1000?(n/1000).toFixed(0)+"K":n?String(n):"—";
const ini=n=>n.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
const fmtD=d=>new Date(d).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});

/* ── THEME TOKENS ── */
const THEMES={
  light:{
    bg:"#F5F5F7",surf:"#FFFFFF",card:"#FFFFFF",card2:"#F5F5F7",
    ink:"#1A1A1A",ink2:"#3D3D3D",ink3:"#666",ink4:"#999",
    line:"#E8E8EC",line2:"#F0F0F4",
    accent:"#FC4C02",accent2:"#0066CC",green:"#059669",
    shadow:"0 2px 12px rgba(0,0,0,.08),0 1px 3px rgba(0,0,0,.05)",
    shadowMd:"0 8px 32px rgba(0,0,0,.12),0 2px 8px rgba(0,0,0,.06)",
    shadowSm:"0 1px 4px rgba(0,0,0,.06)",
    heroGrad:"linear-gradient(135deg,#FC4C02 0%,#FF6B2B 100%)",
  },
  dark:{
    bg:"#0F1117",surf:"#1A1D27",card:"#1A1D27",card2:"#222639",
    ink:"#F0F2F8",ink2:"#C8CDDF",ink3:"#8892AA",ink4:"#5A6480",
    line:"rgba(255,255,255,.08)",line2:"rgba(255,255,255,.04)",
    accent:"#FF5A1F",accent2:"#4D9EFF",green:"#34D399",
    shadow:"0 4px 24px rgba(0,0,0,.5),0 1px 4px rgba(0,0,0,.4)",
    shadowMd:"0 12px 48px rgba(0,0,0,.6),0 4px 12px rgba(0,0,0,.4)",
    shadowSm:"0 2px 8px rgba(0,0,0,.3)",
    heroGrad:"linear-gradient(135deg,#FF5A1F 0%,#CC3D00 100%)",
  },
};

/* ── STYLES (CSS variables driven by theme) ── */
const makeCSS=(t)=>`
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:${t.bg};--surf:${t.surf};--card:${t.card};--card2:${t.card2};
  --ink:${t.ink};--ink2:${t.ink2};--ink3:${t.ink3};--ink4:${t.ink4};
  --line:${t.line};--line2:${t.line2};
  --accent:${t.accent};--accent2:${t.accent2};--green:${t.green};
  --shadow:${t.shadow};--shadowMd:${t.shadowMd};--shadowSm:${t.shadowSm};
  --heroGrad:${t.heroGrad};
  --r:16px;
}
html,body{height:100%;background:var(--bg)}
body{color:var(--ink);font-family:'Sora',sans-serif;-webkit-font-smoothing:antialiased;font-size:14px;line-height:1.5}
.app{max-width:430px;margin:0 auto;background:var(--bg);min-height:100vh}

/* HDR */
.hdr{background:var(--surf);border-bottom:1px solid var(--line);padding:44px 18px 12px;position:sticky;top:0;z-index:200;backdrop-filter:blur(20px)}
.hdr-inner{display:flex;align-items:center;justify-content:space-between}
.wordmark{font-size:22px;font-weight:800;letter-spacing:-.5px;color:var(--ink);cursor:pointer;user-select:none}
.wordmark em{color:var(--accent);font-style:normal}
.hdr-icons{display:flex;gap:8px;align-items:center}
.hdr-btn{width:36px;height:36px;border-radius:50%;background:var(--card2);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--ink3);transition:all .15s;flex-shrink:0}
.hdr-btn:hover{border-color:var(--accent);color:var(--accent)}
.av-pill{height:36px;min-width:36px;border-radius:18px;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#fff;cursor:pointer;padding:0 12px;gap:6px;box-shadow:0 0 14px rgba(252,76,2,.25)}
.av-pill.has-pic{padding:2px;border-radius:50%;width:36px;overflow:hidden}
.av-pill img{width:100%;height:100%;object-fit:cover;border-radius:50%}

/* HERO */
.hero{background:var(--heroGrad);margin:14px 16px 0;border-radius:20px;padding:24px;position:relative;overflow:hidden;box-shadow:var(--shadowMd)}
.hero::before{content:'';position:absolute;top:-40px;right:-40px;width:160px;height:160px;background:rgba(255,255,255,.1);border-radius:50%}
.hero::after{content:'';position:absolute;bottom:-30px;left:20px;width:100px;height:100px;background:rgba(255,255,255,.07);border-radius:50%}
.hero-eyebrow{font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.75);margin-bottom:8px}
.hero-title{font-size:28px;font-weight:800;color:#fff;line-height:1.15;letter-spacing:-.5px;margin-bottom:6px}
.hero-sub{font-size:13px;color:rgba(255,255,255,.7);line-height:1.6;margin-bottom:20px}
.hero-stats{display:flex;gap:0;border-top:1px solid rgba(255,255,255,.2);padding-top:16px}
.hstat{flex:1;text-align:center;border-right:1px solid rgba(255,255,255,.15)}
.hstat:last-child{border-right:none}
.hstat-n{font-family:'DM Mono',monospace;font-size:22px;color:#fff;display:block;margin-bottom:2px}
.hstat-l{font-size:9px;color:rgba(255,255,255,.55);text-transform:uppercase;letter-spacing:1px}

/* UPCOMING BANNER */
.upcoming{display:flex;align-items:center;gap:10px;margin:12px 16px 0;background:var(--card);border:1px solid var(--line);border-left:3px solid var(--accent2);border-radius:12px;padding:12px 14px;box-shadow:var(--shadowSm);cursor:pointer;transition:box-shadow .15s}
.upcoming:hover{box-shadow:var(--shadow)}
.up-icon{width:36px;height:36px;border-radius:10px;background:rgba(0,102,204,.1);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.up-label{font-size:9px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--accent2);margin-bottom:2px}
.up-name{font-size:13px;font-weight:700;color:var(--ink)}
.up-meta{font-size:11px;color:var(--ink4)}
.up-arrow{margin-left:auto;color:var(--ink4);font-size:16px}

/* SEC */
.sec{padding:20px 16px 0}
.sec-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.sec-title{font-size:17px;font-weight:800;color:var(--ink);letter-spacing:-.2px}
.see-all{font-size:13px;color:var(--accent);font-weight:700;cursor:pointer}

/* RISING STARS SCROLL */
.scroll{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}
.scroll::-webkit-scrollbar{display:none}
.star-card{min-width:150px;max-width:150px;background:var(--card);border-radius:var(--r);padding:16px;border:1px solid var(--line);cursor:pointer;transition:all .2s;box-shadow:var(--shadowSm);position:relative;overflow:hidden}
.star-card::before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 40%,rgba(0,0,0,.04));pointer-events:none}
.star-card:hover{transform:translateY(-3px);box-shadow:var(--shadowMd)}
.star-av-wrap{position:relative;width:56px;margin:0 auto 12px}
.star-av{width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#fff;border:3px solid rgba(255,255,255,.2);box-shadow:0 4px 12px rgba(0,0,0,.15)}
.star-rank{position:absolute;top:-4px;right:-4px;width:22px;height:22px;border-radius:50%;background:var(--accent);color:#fff;font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid var(--card);font-family:'DM Mono',monospace;box-shadow:0 2px 6px rgba(252,76,2,.3)}
.star-name{font-size:13px;font-weight:700;color:var(--ink);text-align:center;margin-bottom:2px;line-height:1.3}
.star-loc{font-size:10px;color:var(--ink4);text-align:center;margin-bottom:8px}
.star-discs{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin-bottom:8px}
.star-disc{font-size:8px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;padding:2px 6px;border-radius:4px}
.star-score{font-family:'DM Mono',monospace;font-size:19px;color:var(--ink);text-align:center;margin-bottom:1px}
.star-slbl{font-size:8px;text-transform:uppercase;letter-spacing:1px;color:var(--ink4);text-align:center;margin-bottom:10px}
.fol-btn{width:100%;padding:8px;border-radius:10px;border:1.5px solid var(--line);background:transparent;color:var(--ink3);font-size:11px;font-weight:700;cursor:pointer;font-family:'Sora',sans-serif;transition:all .18s}
.fol-btn:hover,.fol-btn.on{background:var(--accent);color:#fff;border-color:var(--accent)}

/* NEWS */
.news-item{display:flex;gap:12px;align-items:flex-start;background:var(--card);border-radius:var(--r);padding:14px;margin-bottom:10px;border:1px solid var(--line);cursor:pointer;transition:all .15s;text-decoration:none;box-shadow:var(--shadowSm)}
.news-item:hover{box-shadow:var(--shadowMd);transform:translateY(-1px)}
.news-stripe{width:4px;border-radius:99px;flex-shrink:0;align-self:stretch}
.news-content{flex:1;min-width:0}
.news-cat{font-size:9px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--accent);margin-bottom:4px}
.news-hl{font-size:14px;font-weight:600;color:var(--ink);line-height:1.45;margin-bottom:6px}
.news-meta{display:flex;justify-content:space-between}
.news-src{font-size:11px;color:var(--ink4);font-weight:500}
.news-dt{font-size:10px;color:var(--ink4)}

/* SEARCH PAGE */
.search-page{padding:16px}
.search-wrap{display:flex;align-items:center;background:var(--card);border-radius:14px;border:1.5px solid var(--accent);padding:12px 16px;gap:10px;margin-bottom:18px;box-shadow:0 0 0 3px rgba(252,76,2,.08)}
.search-wrap input{flex:1;border:none;background:transparent;font-size:15px;font-family:'Sora',sans-serif;color:var(--ink);outline:none}
.search-wrap input::placeholder{color:var(--ink4)}
.search-tabs{display:flex;gap:0;background:var(--card2);border-radius:10px;padding:3px;margin-bottom:16px;border:1px solid var(--line)}
.stab{flex:1;padding:8px 0;text-align:center;font-size:13px;font-weight:700;color:var(--ink3);border-radius:8px;cursor:pointer;transition:all .15s}
.stab.on{background:var(--card);color:var(--ink);box-shadow:var(--shadowSm)}
.search-hint{font-size:12px;color:var(--ink4);text-align:center;padding:32px 20px}

/* RANKINGS */
.rk-hdr{padding:18px 16px 0}
.page-title{font-size:26px;font-weight:800;color:var(--ink);letter-spacing:-.5px;margin-bottom:4px}
.page-sub{font-size:13px;color:var(--ink4);margin-bottom:16px}
.filter-row{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none;margin-bottom:8px}
.filter-row::-webkit-scrollbar{display:none}
.fchip{padding:7px 14px;border-radius:20px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;border:1.5px solid var(--line);background:transparent;color:var(--ink3);font-family:'Sora',sans-serif;transition:all .15s}
.fchip.on{background:var(--accent);color:#fff;border-color:var(--accent)}
.fchip.blu.on{background:var(--accent2);border-color:var(--accent2)}
.rk-list{margin:0 16px;border-radius:var(--r);overflow:hidden;border:1px solid var(--line);box-shadow:var(--shadowSm)}
.rk-row{display:flex;align-items:center;gap:12px;padding:14px 16px;background:var(--card);border-bottom:1px solid var(--line2);cursor:pointer;transition:background .1s}
.rk-row:last-child{border-bottom:none}
.rk-row:hover{background:var(--card2)}
.rk-row.top1{background:linear-gradient(90deg,rgba(252,76,2,.06),transparent)}
.rk-num{font-family:'DM Mono',monospace;font-size:14px;font-weight:500;min-width:26px;text-align:center;color:var(--ink4)}
.rk-num.g{color:#C9922A}
.rk-num.s{color:#888}
.rk-num.b{color:#CD7F32}
.rk-av{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#fff;flex-shrink:0}
.rk-info{flex:1;min-width:0}
.rk-name{font-size:14px;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rk-sub{font-size:11px;color:var(--ink4);margin-top:1px}
.rk-right{text-align:right}
.rk-score{font-family:'DM Mono',monospace;font-size:16px;font-weight:500;color:var(--ink)}
.rk-chg{font-size:10px;font-weight:700;font-family:'DM Mono',monospace}
.rk-chg.up{color:var(--green)}
.rk-chg.dn{color:#EF4444}
.tag-open{font-size:8px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;background:rgba(5,150,105,.12);border:1px solid rgba(5,150,105,.25);color:var(--green);border-radius:3px;padding:1px 5px;margin-left:5px;vertical-align:middle}
.tag-rookie{font-size:8px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;background:rgba(37,99,235,.1);border:1px solid rgba(37,99,235,.2);color:var(--accent2);border-radius:3px;padding:1px 5px;margin-left:3px;vertical-align:middle}

/* RACES */
.races-hdr{padding:18px 16px 0}
.race-search{display:flex;align-items:center;background:var(--card);border-radius:12px;border:1px solid var(--line);padding:11px 14px;gap:8px;margin-bottom:10px;box-shadow:var(--shadowSm)}
.race-search input{flex:1;border:none;background:transparent;font-size:14px;font-family:'Sora',sans-serif;color:var(--ink);outline:none}
.race-search input::placeholder{color:var(--ink4)}
.sort-row{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.sort-lbl{font-size:12px;color:var(--ink4);font-weight:600;white-space:nowrap}
.sort-sel{flex:1;padding:8px 12px;border-radius:10px;background:var(--card);border:1px solid var(--line);font-size:12px;font-family:'Sora',sans-serif;color:var(--ink);outline:none;cursor:pointer}
.cnt-lbl{font-size:12px;color:var(--ink4);margin-bottom:12px;font-weight:600}
.race-card{background:var(--card);border-radius:var(--r);margin-bottom:12px;overflow:hidden;border:1px solid var(--line);box-shadow:var(--shadowSm);transition:all .15s}
.race-card:hover{box-shadow:var(--shadowMd);transform:translateY(-1px)}
.race-top{padding:16px 16px 12px;display:flex;gap:12px}
.race-type-badge{width:48px;height:48px;border-radius:12px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;letter-spacing:.3px;color:#fff}
.race-info{flex:1;min-width:0}
.race-name{font-size:15px;font-weight:700;color:var(--ink);line-height:1.3;margin-bottom:3px}
.race-loc{font-size:12px;color:var(--ink4);margin-bottom:8px}
.race-tags{display:flex;gap:6px;flex-wrap:wrap}
.rtag{font-size:9px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;padding:3px 8px;border-radius:5px;border:1px solid}
.cap-section{padding:0 16px 10px}
.cap-bar{height:4px;background:var(--card2);border-radius:99px;overflow:hidden;margin-bottom:4px}
.cap-fill{height:100%;border-radius:99px}
.cap-txt{font-size:11px;color:var(--ink4)}
.race-footer{padding:12px 16px;border-top:1px solid var(--line2);display:flex;align-items:center;justify-content:space-between}
.race-dt{font-size:13px;font-weight:600;color:var(--ink2)}
.race-src{font-size:10px;color:var(--ink4)}
.reg-btn{padding:9px 20px;border-radius:10px;border:none;font-size:13px;font-weight:700;cursor:pointer;font-family:'Sora',sans-serif;color:#fff;background:var(--accent);transition:opacity .15s}
.reg-btn:hover{opacity:.88}
.reg-btn.full{background:var(--ink4);cursor:not-allowed}

/* PROFILE */
.prof-hero{position:relative;padding:32px 18px 24px;text-align:center;overflow:hidden}
.prof-hero-grad{position:absolute;inset:0;z-index:0}
.prof-back{position:absolute;top:52px;left:18px;z-index:2;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.25);border-radius:8px;color:#fff;cursor:pointer;padding:6px 12px;font-size:12px;font-weight:700;font-family:'Sora',sans-serif;backdrop-filter:blur(8px)}
.prof-av{width:90px;height:90px;border-radius:50%;margin:0 auto 14px;position:relative;z-index:1;box-shadow:0 8px 32px rgba(0,0,0,.25);overflow:hidden;border:3px solid rgba(255,255,255,.25)}
.prof-av-inner{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;color:#fff;border-radius:50%}
.prof-av img{width:100%;height:100%;object-fit:cover;border-radius:50%}
.prof-name{font-size:26px;font-weight:800;color:#fff;position:relative;z-index:1;margin-bottom:2px;letter-spacing:-.3px}
.prof-handle{font-size:13px;color:rgba(255,255,255,.6);position:relative;z-index:1;margin-bottom:10px}
.prof-tags{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:16px;position:relative;z-index:1}
.prof-tag{font-size:9px;font-weight:700;letter-spacing:1px;text-transform:uppercase;padding:3px 10px;border-radius:20px;background:rgba(255,255,255,.15);color:rgba(255,255,255,.8);border:1px solid rgba(255,255,255,.2)}
.prof-fol-btn{padding:10px 32px;border-radius:12px;border:2px solid rgba(255,255,255,.3);font-size:13px;font-weight:700;cursor:pointer;font-family:'Sora',sans-serif;background:rgba(255,255,255,.15);color:#fff;backdrop-filter:blur(8px);position:relative;z-index:1;transition:all .18s}
.prof-fol-btn.on{background:#fff;color:var(--accent);border-color:#fff}
.prof-fol-btn:hover{background:rgba(255,255,255,.25)}

.prof-stats{display:flex;background:var(--card);border-bottom:1px solid var(--line2)}
.pst{flex:1;padding:16px 8px;text-align:center;border-right:1px solid var(--line2)}
.pst:last-child{border-right:none}
.pst-n{font-family:'DM Mono',monospace;font-size:22px;color:var(--ink);display:block;margin-bottom:3px}
.pst-l{font-size:9px;text-transform:uppercase;letter-spacing:1px;color:var(--ink4)}

/* PODIUM ON PROFILE */
.podium-card{margin:14px 16px;background:var(--card);border-radius:var(--r);padding:20px;border:1px solid var(--line);box-shadow:var(--shadowSm)}
.podium-title{font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--ink3);margin-bottom:16px;text-align:center}
.podium-cols{display:flex;align-items:flex-end;justify-content:center;gap:12px}
.pod-col{flex:1;text-align:center}
.pod-col.first{order:2}
.pod-col.second{order:1}
.pod-col.third{order:3}
.pod-trophy-wrap{position:relative;margin-bottom:8px}
.pod-trophy-svg{width:52px;height:52px;margin:0 auto;display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,.2))}
.pod-col.first .pod-trophy-svg{width:64px;height:64px;filter:drop-shadow(0 6px 14px rgba(201,146,42,.4))}
.pod-num{font-family:'DM Mono',monospace;font-size:28px;font-weight:500;line-height:1;margin-bottom:3px}
.pod-col.first .pod-num{font-size:36px;color:#C9922A}
.pod-col.second .pod-num{color:#9CA3AF}
.pod-col.third .pod-num{color:#B45309}
.pod-lbl{font-size:9px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--ink4)}

/* SOCIAL ON PROFILE */
.social-links{display:flex;gap:8px;padding:14px 16px}
.soc-lnk{flex:1;border-radius:12px;padding:12px 8px;text-align:center;cursor:pointer;text-decoration:none;display:block;transition:all .18s;border:1px solid rgba(255,255,255,.08)}
.soc-lnk:hover{transform:translateY(-2px);box-shadow:var(--shadow)}
.soc-lnk.off{opacity:.25;cursor:not-allowed;pointer-events:none}
.soc-plat{font-size:9px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,.55);margin-bottom:3px;display:block}
.soc-ct{font-family:'DM Mono',monospace;font-size:16px;font-weight:500;color:#fff;display:block;margin-bottom:2px}
.soc-hint{font-size:9px;color:rgba(255,255,255,.4);display:block}

.prof-bio{margin:0 16px 14px;background:var(--card);border-radius:var(--r);padding:14px;border:1px solid var(--line);font-size:13px;color:var(--ink2);line-height:1.65;box-shadow:var(--shadowSm)}
.sec-lbl{font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--ink3);margin:0 16px 10px;display:block}
.rr-box{margin:0 16px 14px;border-radius:var(--r);overflow:hidden;border:1px solid var(--line);box-shadow:var(--shadowSm)}
.rr-row{background:var(--card);border-bottom:1px solid var(--line2);padding:14px 16px;display:flex;align-items:center;gap:12px;cursor:pointer;transition:background .1s;text-decoration:none}
.rr-row:last-child{border-bottom:none}
.rr-row:hover{background:var(--card2)}
.rr-pos{font-family:'DM Mono',monospace;font-size:16px;font-weight:500;min-width:34px;text-align:center;color:var(--ink4)}
.rr-pos.g{color:#C9922A}
.rr-pos.s{color:#9CA3AF}
.rr-info{flex:1}
.rr-race{font-size:13px;font-weight:700;color:var(--ink);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.rr-subtitle{font-size:9px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;background:var(--accent);color:#fff;padding:1px 6px;border-radius:4px}
.rr-meta{font-size:11px;color:var(--ink4);margin-top:2px}
.rr-time{font-family:'DM Mono',monospace;font-size:13px;font-weight:500;color:var(--accent);text-align:right}
.sp-row{display:flex;gap:8px;flex-wrap:wrap;margin:0 16px 14px}
.sp-chip{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:5px 12px;font-size:12px;font-weight:700;color:var(--ink2);box-shadow:var(--shadowSm)}

/* MY PROFILE */
.my-prof-top{padding:28px 18px 22px;text-align:center}
.edit-section{margin:0 16px 12px;background:var(--card);border-radius:var(--r);border:1px solid var(--line);overflow:hidden;box-shadow:var(--shadowSm)}
.edit-row{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid var(--line2);cursor:pointer;transition:background .1s}
.edit-row:last-child{border-bottom:none}
.edit-row:hover{background:var(--card2)}
.edit-row-icon{width:34px;height:34px;border-radius:10px;background:var(--card2);display:flex;align-items:center;justify-content:center;color:var(--ink3);flex-shrink:0}
.edit-row-text{flex:1}
.edit-row-label{font-size:14px;font-weight:600;color:var(--ink)}
.edit-row-sub{font-size:12px;color:var(--ink4);margin-top:1px}
.edit-row-arrow{color:var(--ink4);font-size:16px}
.theme-toggle{display:flex;align-items:center;gap:12px;padding:14px 16px}
.theme-lbl{font-size:14px;font-weight:600;color:var(--ink);flex:1}
.toggle-pill{width:52px;height:28px;border-radius:14px;border:none;cursor:pointer;position:relative;transition:background .25s;flex-shrink:0}
.toggle-knob{width:22px;height:22px;border-radius:50%;background:#fff;position:absolute;top:3px;transition:left .25s;box-shadow:0 2px 4px rgba(0,0,0,.2)}

/* EDIT PROFILE FORM */
.edit-form{padding:16px}
.form-group{margin-bottom:16px}
.form-label{font-size:12px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--ink3);margin-bottom:6px;display:block}
.form-input{width:100%;padding:12px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:14px;font-family:'Sora',sans-serif;outline:none;transition:border-color .15s}
.form-input:focus{border-color:var(--accent)}
.form-textarea{width:100%;padding:12px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:14px;font-family:'Sora',sans-serif;outline:none;resize:none;height:100px;transition:border-color .15s}
.form-textarea:focus{border-color:var(--accent)}
.pic-upload{width:80px;height:80px;border-radius:50%;border:2px dashed var(--line);background:var(--card2);display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;margin:0 auto 12px;overflow:hidden;position:relative;transition:border-color .15s}
.pic-upload:hover{border-color:var(--accent)}
.pic-upload img{width:100%;height:100%;object-fit:cover;border-radius:50%}
.pic-upload input{position:absolute;inset:0;opacity:0;cursor:pointer}
.save-btn{width:100%;padding:14px;border-radius:12px;background:var(--accent);color:#fff;border:none;font-size:15px;font-weight:700;cursor:pointer;font-family:'Sora',sans-serif;margin-top:8px;transition:opacity .15s}
.save-btn:hover{opacity:.88}
.cancel-btn{width:100%;padding:12px;border-radius:12px;background:var(--card2);color:var(--ink3);border:1px solid var(--line);font-size:14px;font-weight:600;cursor:pointer;font-family:'Sora',sans-serif;margin-top:8px}

/* FEED */
.feed-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);margin:0 16px 12px;overflow:hidden;box-shadow:var(--shadowSm)}
.feed-hd{display:flex;align-items:center;gap:10px;padding:14px 14px 0}
.feed-av{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#fff;flex-shrink:0;position:relative}
.feed-pring{position:absolute;bottom:-2px;right:-2px;width:16px;height:16px;border-radius:50%;border:2px solid var(--card);display:flex;align-items:center;justify-content:center;font-size:7px;font-weight:700;color:#fff}
.feed-who{flex:1}
.feed-name{font-size:13px;font-weight:700;color:var(--ink);cursor:pointer}
.feed-meta{font-size:11px;color:var(--ink4)}
.feed-img{height:200px;display:flex;align-items:center;justify-content:center;margin-top:10px;position:relative;overflow:hidden}
.feed-img-lbl{font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,.35);text-align:center;padding:0 20px}
.feed-play{position:absolute;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.9);display:flex;align-items:center;justify-content:center}
.result-row{margin:10px 14px 0;background:rgba(5,150,105,.08);border:1px solid rgba(5,150,105,.2);border-radius:10px;padding:10px 14px;display:flex;align-items:center;gap:10px}
.res-pos{font-family:'DM Mono',monospace;font-size:22px;font-weight:500;color:var(--green);letter-spacing:-1px}
.res-info{flex:1}
.res-race{font-size:13px;font-weight:700;color:var(--ink)}
.res-meta{font-size:11px;color:var(--ink4);margin-top:1px}
.res-time{font-family:'DM Mono',monospace;font-size:14px;color:var(--green)}
.feed-cap{padding:10px 14px 6px;font-size:13px;color:var(--ink2);line-height:1.55}
.feed-actions{display:flex;gap:2px;padding:8px 10px;border-top:1px solid var(--line2);margin-top:8px}
.feed-act{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--ink4);cursor:pointer;padding:5px 10px;border-radius:8px;transition:all .15s;border:none;background:none;font-family:'Sora',sans-serif}
.feed-act:hover{background:var(--card2);color:var(--ink)}
.feed-act.liked{color:#EF4444}
.feed-spacer{flex:1}
.feed-view{font-size:11px;color:var(--accent);font-weight:700;cursor:pointer;padding:5px 10px}
.feed-empty{text-align:center;padding:50px 20px}
.feed-cta{padding:11px 24px;background:var(--accent);color:#fff;border:none;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;font-family:'Sora',sans-serif;margin-top:16px}

/* NAV */
.bnav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:var(--surf);border-top:1px solid var(--line);display:flex;padding:8px 0 22px;z-index:200}
.nitem{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;padding:4px 0;color:var(--ink4);transition:color .15s}
.nitem.on{color:var(--accent)}
.n-ico{font-size:20px;line-height:1}
.n-lbl{font-size:9px;font-weight:700;letter-spacing:.5px;text-transform:uppercase}

.pb112{padding-bottom:112px}
.empty{text-align:center;padding:40px 20px;color:var(--ink4)}

/* Import modal */
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:500;display:flex;align-items:flex-end;justify-content:center}
.modal{background:var(--surf);border-radius:20px 20px 0 0;padding:24px 20px 40px;width:100%;max-width:430px;max-height:85vh;overflow-y:auto;border-top:1px solid var(--line)}
.modal-handle{width:36px;height:4px;border-radius:99px;background:var(--line);margin:0 auto 20px}
.modal-title{font-size:20px;font-weight:800;color:var(--ink);margin-bottom:6px}
.modal-sub{font-size:13px;color:var(--ink4);margin-bottom:16px;line-height:1.6}
.modal-input{width:100%;padding:12px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--card2);color:var(--ink);font-size:13px;font-family:'Sora',sans-serif;outline:none;margin-bottom:10px}
.modal-input:focus{border-color:var(--accent)}
.modal-input::placeholder{color:var(--ink4)}
.import-btn{width:100%;padding:13px;border-radius:12px;background:var(--accent);color:#fff;border:none;font-size:14px;font-weight:700;cursor:pointer;font-family:'Sora',sans-serif;margin-bottom:10px}
.import-btn:disabled{opacity:.5;cursor:not-allowed}
.import-step{display:flex;align-items:flex-start;gap:12px;margin-bottom:14px}
.step-num{width:26px;height:26px;border-radius:50%;background:rgba(252,76,2,.12);border:1px solid rgba(252,76,2,.25);color:var(--accent);font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.step-title{font-size:13px;font-weight:700;color:var(--ink);margin-bottom:2px}
.step-desc{font-size:12px;color:var(--ink4);line-height:1.5}
.import-success{background:rgba(5,150,105,.08);border:1px solid rgba(5,150,105,.2);border-radius:12px;padding:14px;margin-bottom:14px;text-align:center}
.import-err{background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);border-radius:10px;padding:12px;margin-bottom:10px;font-size:12px;color:#EF4444}
`;

/* ── TROPHY SVGs ── */
const GoldTrophy = ()=>(
  <svg className="pod-trophy-svg" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#FFE566"/><stop offset="50%" stopColor="#C9922A"/><stop offset="100%" stopColor="#A67520"/></linearGradient>
      <linearGradient id="g1s" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#FFE566" stopOpacity=".4"/><stop offset="100%" stopColor="#C9922A" stopOpacity="0"/></linearGradient>
    </defs>
    <rect x="28" y="62" width="24" height="6" rx="2" fill="url(#g1)"/>
    <rect x="22" y="68" width="36" height="5" rx="2" fill="url(#g1)"/>
    <path d="M22 14h36v24c0 9.94-8.06 18-18 18s-18-8.06-18-18V14z" fill="url(#g1)"/>
    <path d="M22 14h36v24c0 9.94-8.06 18-18 18s-18-8.06-18-18V14z" fill="url(#g1s)"/>
    <path d="M22 14c0 0-10 4-10 14s8 12 10 12" stroke="#C9922A" strokeWidth="3" strokeLinecap="round" fill="none"/>
    <path d="M58 14c0 0 10 4 10 14s-8 12-10 12" stroke="#C9922A" strokeWidth="3" strokeLinecap="round" fill="none"/>
    <circle cx="40" cy="30" r="8" fill="rgba(255,255,255,.2)"/>
    <text x="40" y="34" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#fff">1</text>
  </svg>
);
const SilverTrophy = ()=>(
  <svg className="pod-trophy-svg" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#E8E8E8"/><stop offset="50%" stopColor="#B0B0B0"/><stop offset="100%" stopColor="#888"/></linearGradient>
    </defs>
    <rect x="28" y="62" width="24" height="6" rx="2" fill="url(#g2)"/>
    <rect x="22" y="68" width="36" height="5" rx="2" fill="url(#g2)"/>
    <path d="M22 14h36v24c0 9.94-8.06 18-18 18s-18-8.06-18-18V14z" fill="url(#g2)"/>
    <path d="M22 14c0 0-10 4-10 14s8 12 10 12" stroke="#B0B0B0" strokeWidth="3" strokeLinecap="round" fill="none"/>
    <path d="M58 14c0 0 10 4 10 14s-8 12-10 12" stroke="#B0B0B0" strokeWidth="3" strokeLinecap="round" fill="none"/>
    <circle cx="40" cy="30" r="8" fill="rgba(255,255,255,.2)"/>
    <text x="40" y="34" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#fff">2</text>
  </svg>
);
const BronzeTrophy = ()=>(
  <svg className="pod-trophy-svg" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g3" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#E8A060"/><stop offset="50%" stopColor="#CD7F32"/><stop offset="100%" stopColor="#8B5A1A"/></linearGradient>
    </defs>
    <rect x="28" y="62" width="24" height="6" rx="2" fill="url(#g3)"/>
    <rect x="22" y="68" width="36" height="5" rx="2" fill="url(#g3)"/>
    <path d="M22 14h36v24c0 9.94-8.06 18-18 18s-18-8.06-18-18V14z" fill="url(#g3)"/>
    <path d="M22 14c0 0-10 4-10 14s8 12 10 12" stroke="#CD7F32" strokeWidth="3" strokeLinecap="round" fill="none"/>
    <path d="M58 14c0 0 10 4 10 14s-8 12-10 12" stroke="#CD7F32" strokeWidth="3" strokeLinecap="round" fill="none"/>
    <circle cx="40" cy="30" r="8" fill="rgba(255,255,255,.2)"/>
    <text x="40" y="34" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#fff">3</text>
  </svg>
);

/* ── FEED ── */
const genFeed = (following, athletes) => {
  const fol = athletes.filter(a=>following[a.id]);
  if(!fol.length) return [];
  const posts=[];
  fol.forEach(a=>{
    if(a.races?.[0]) posts.push({id:`${a.id}_r`,type:"result",athlete:a,race:a.races[0],time:`${Math.floor(Math.random()*24+1)}h ago`,likes:Math.floor(Math.random()*3000+200)});
    posts.push({id:`${a.id}_ig`,type:"ig",athlete:a,cap:`Training update — ${a.raw.race.races} races logged this season. Head down, keep grinding.`,time:`${Math.floor(Math.random()*48+2)}h ago`,grad:`linear-gradient(135deg,${a.color}55,${a.color}22)`,likes:Math.floor(Math.random()*2000+100)});
    if(a.yt) posts.push({id:`${a.id}_yt`,type:"yt",athlete:a,cap:"New vlog is live — race recap, gear breakdown, and honest training talk. Link in bio.",time:`${Math.floor(Math.random()*72+4)}h ago`,grad:"linear-gradient(135deg,rgba(220,38,38,.3),rgba(180,20,20,.15))",likes:Math.floor(Math.random()*8000+500)});
    if(a.tt) posts.push({id:`${a.id}_tt`,type:"tt",athlete:a,cap:"Race day POV. The finish line is never as far as it feels at mile 20. #running",time:`${Math.floor(Math.random()*36+2)}h ago`,grad:"linear-gradient(135deg,rgba(20,20,30,.8),rgba(60,0,80,.4))",likes:Math.floor(Math.random()*12000+1000)});
  });
  return posts.sort(()=>Math.random()-.5);
};

/* ════════════════════════════════════════════════
   MAIN
════════════════════════════════════════════════ */
export default function StrideUp() {
  const [isDark, setDark]       = useState(false);
  const [tab, setTab]           = useState("home");
  const [following, setFol]     = useState({});
  const [likes, setLikes]       = useState({});
  const [profAthlete, setProf]  = useState(null);
  const [editMode, setEdit]     = useState(false);
  const [showImport, setImport] = useState(false);
  const [importUrl, setIUrl]    = useState("");
  const [importing, setIng]     = useState(false);
  const [importDone, setIDone]  = useState(false);
  const [importErr, setIErr]    = useState("");
  const [importedRaces, setIRaces] = useState([]);

  // User profile state
  const [userProfile, setUserProfile] = useState({
    name:"My Profile", bio:"", loc:"", igHandle:"", yyHandle:"", ttHandle:"",
    discipline:[], pic:null,
  });
  const [editDraft, setEditDraft] = useState({...userProfile});
  const picInputRef = useRef();

  // Rankings filters
  const [rankDisc, setRD]   = useState("All");
  const [rankState, setRS2] = useState("All");
  const [rankSp, setRSp]    = useState("All");

  // Races
  const [raceSearch, setRaceQ] = useState("");
  const [raceType, setRT]      = useState("All");
  const [raceSort, setRSort]   = useState("date");

  // Search
  const [searchQ, setSearchQ]     = useState("");
  const [searchTab, setSearchTab] = useState("runners");
  const [searchRes, setSearchRes] = useState([]);
  const [searching, setSearching] = useState(false);

  const t = isDark ? THEMES.dark : THEMES.light;
  const css = makeCSS(t);

  const ranked = useMemo(()=>(
    [...ATHLETES].map(a=>({...a,score:calcScore(a)})).sort((a,b)=>b.score-a.score).map((a,i)=>({...a,rank:i+1}))
  ),[]);

  const filteredRanked = useMemo(()=>{
    let l=ranked;
    if(rankDisc!=="All") l=l.filter(a=>a.discipline.includes(rankDisc));
    if(rankState!=="All") l=l.filter(a=>a.state===rankState);
    if(rankSp==="Unsponsored") l=l.filter(a=>!a.sponsored);
    return l.map((a,i)=>({...a,rank:i+1}));
  },[ranked,rankDisc,rankState,rankSp]);

  const filteredRaces = useMemo(()=>{
    let r=RACES;
    if(raceSearch.trim()){const q=raceSearch.toLowerCase();r=r.filter(x=>x.name.toLowerCase().includes(q)||x.city.toLowerCase().includes(q)||x.state.toLowerCase().includes(q));}
    if(raceType!=="All") r=r.filter(x=>x.type===raceType);
    if(raceSort==="date")  r=[...r].sort((a,b)=>new Date(a.date)-new Date(b.date));
    if(raceSort==="dist")  r=[...r].sort((a,b)=>parseFloat(a.dist)-parseFloat(b.dist));
    if(raceSort==="diff")  r=[...r].sort((a,b)=>DIFF_ORD[a.diff]-DIFF_ORD[b.diff]);
    if(raceSort==="spots") r=[...r].sort((a,b)=>(b.cap-b.reg)-(a.cap-a.reg));
    return r;
  },[raceSearch,raceType,raceSort]);

  const feed = useMemo(()=>genFeed(following,ranked),[following,ranked]);
  const states = useMemo(()=>["All",...[...new Set(ATHLETES.map(a=>a.state))].sort()],[]);
  const viewProf = (a)=>{setProf(a);setTab("profile")};
  const toggleFol = (id,e)=>{if(e)e.stopPropagation();setFol(p=>({...p,[id]:!p[id]}))};
  const rnum = r=>r===1?"g":r===2?"s":r===3?"b":"";

  const doSearch = ()=>{
    if(!searchQ.trim()) return;
    setSearching(true);
    setTimeout(()=>{
      const q=searchQ.toLowerCase();
      if(searchTab==="runners"){
        setSearchRes(ranked.filter(a=>a.name.toLowerCase().includes(q)||a.handle.toLowerCase().includes(q)||a.loc.toLowerCase().includes(q)));
      } else {
        setSearchRes(RACES.filter(r=>r.name.toLowerCase().includes(q)||r.city.toLowerCase().includes(q)||r.state.toLowerCase().includes(q)));
      }
      setSearching(false);
    },500);
  };

  const doImport = ()=>{
    const url=importUrl.trim();
    if(!url){setIErr("Please paste a valid UltraSignup or RunSignup URL");return;}
    const allowed=["ultrasignup.com","runsignup.com","marathonguide.com"];
    if(!allowed.some(d=>url.includes(d))){setIErr("Only UltraSignup, RunSignup, and MarathonGuide URLs are supported.");return;}
    setIErr("");setIng(true);
    setTimeout(()=>{
      setIRaces([
        {pos:1,name:"Flatiron 10K Challenge",date:"Apr 2026",dist:"10K",time:"34:18",src:"UltraSignup",url:"https://ultrasignup.com"},
        {pos:3,name:"Boulder Half Marathon",date:"Feb 2026",dist:"13.1 mi",time:"1:22:44",src:"RunSignup",url:"https://runsignup.com"},
        {pos:2,name:"Eldorado Canyon Trail Run",date:"Nov 2025",dist:"15 mi",time:"1:58:30",src:"UltraSignup",url:"https://ultrasignup.com"},
        {pos:1,name:"Rocky Mountain 25K",date:"Sep 2025",dist:"25K",time:"2:04:11",src:"UltraSignup",url:"https://ultrasignup.com"},
      ]);
      setIng(false);setIDone(true);
    },2000);
  };

  const handlePicChange = (e)=>{
    const file=e.target.files?.[0];
    if(!file) return;
    const reader=new FileReader();
    reader.onload=ev=>setEditDraft(d=>({...d,pic:ev.target.result}));
    reader.readAsDataURL(file);
  };

  const saveProfile = ()=>{
    setUserProfile({...editDraft});
    setEdit(false);
  };

  /* ── PROFILE RENDER ── */
  const renderProfile = ()=>{
    if(!profAthlete) return null;
    const a=profAthlete;
    const sc=a.score??calcScore(a);
    const totalSocial=a.raw.social.ig+a.raw.social.tt+a.raw.social.yt;
    const podiums1st=a.raw.race.podiums;
    const podiums2nd=Math.floor(podiums1st*.6);
    const podiums3rd=Math.floor(podiums1st*.4);
    return (
      <div className="pb112">
        <div className="prof-hero">
          <div className="prof-hero-grad" style={{background:`linear-gradient(160deg,${a.color} 0%,${a.color}88 50%,${isDark?"#0F1117":"#F5F5F7"} 100%)`}}/>
          <button className="prof-back" onClick={()=>setTab("rankings")}>← Back</button>
          <div className="prof-av">
            <div className="prof-av-inner" style={{background:a.color}}>{ini(a.name)}</div>
          </div>
          <div className="prof-name">{a.name}</div>
          <div className="prof-handle">@{a.handle} · {a.loc}</div>
          <div className="prof-tags">{a.discipline.map(d=><span key={d} className="prof-tag">{d}</span>)}{a.rookie&&<span className="prof-tag" style={{background:"rgba(37,99,235,.2)",borderColor:"rgba(37,99,235,.3)"}}>Rookie</span>}</div>
          <button className={`prof-fol-btn ${following[a.id]?"on":""}`} onClick={e=>toggleFol(a.id,e)}>{following[a.id]?"Following":"+ Follow"}</button>
        </div>

        <div className="prof-stats">
          <div className="pst"><span className="pst-n">#{a.rank}</span><span className="pst-l">Rank</span></div>
          <div className="pst"><span className="pst-n">{sc.toLocaleString()}</span><span className="pst-l">Score</span></div>
          <div className="pst"><span className="pst-n">{a.raw.race.podiums}</span><span className="pst-l">Podiums</span></div>
          <div className="pst"><span className="pst-n">{fmt(totalSocial)||"—"}</span><span className="pst-l">Social</span></div>
        </div>

        {/* PODIUM SHOWCASE on profile */}
        <div className="podium-card">
          <div className="podium-title">Podium Showcase</div>
          <div className="podium-cols">
            <div className="pod-col second">
              <SilverTrophy/>
              <div className="pod-num">{podiums2nd}</div>
              <div className="pod-lbl">2nd Place</div>
            </div>
            <div className="pod-col first">
              <GoldTrophy/>
              <div className="pod-num">{podiums1st}</div>
              <div className="pod-lbl">1st Place</div>
            </div>
            <div className="pod-col third">
              <BronzeTrophy/>
              <div className="pod-num">{podiums3rd}</div>
              <div className="pod-lbl">3rd Place</div>
            </div>
          </div>
        </div>

        {/* Social */}
        <div className="social-links">
          {[
            {lbl:"Instagram",ct:fmt(a.raw.social.ig),url:a.ig,bg:"linear-gradient(135deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)"},
            {lbl:"TikTok",   ct:fmt(a.raw.social.tt),url:a.tt,bg:"#111"},
            {lbl:"YouTube",  ct:fmt(a.raw.social.yt),url:a.yt,bg:"#CC0000"},
          ].map(s=>(
            <a key={s.lbl} className={`soc-lnk ${!s.url||s.ct==="—"?"off":""}`}
              href={s.url||"#"} target={s.url?"_blank":"_self"} rel="noreferrer"
              style={{background:s.url&&s.ct!=="—"?s.bg:"var(--card)"}}
              onClick={e=>{if(!s.url)e.preventDefault()}}>
              <span className="soc-plat">{s.lbl}</span>
              <span className="soc-ct" style={{color:s.url&&s.ct!=="—"?"#fff":"var(--ink4)"}}>{s.ct}</span>
              {s.url&&s.ct!=="—"&&<span className="soc-hint">Tap to open ↗</span>}
            </a>
          ))}
        </div>

        <div className="prof-bio">{a.bio}</div>

        {a.sponsors?.length>0&&(<>
          <span className="sec-lbl">Current Sponsors</span>
          <div className="sp-row">{a.sponsors.map(s=><div key={s} className="sp-chip">{s}</div>)}</div>
        </>)}

        <span className="sec-lbl">Race Results</span>
        <div className="rr-box">
          {a.races.map((r,i)=>(
            <a key={i} className="rr-row" href={r.url} target="_blank" rel="noreferrer">
              <div className={`rr-pos ${r.pos===1?"g":r.pos===2?"s":""}`}>{typeof r.pos==="number"?`#${r.pos}`:r.pos}</div>
              <div className="rr-info">
                <div className="rr-race">
                  {r.name}
                  {r.subtitle&&<span className="rr-subtitle">{r.subtitle}</span>}
                </div>
                <div className="rr-meta">{r.date} · {r.dist} · {r.src}</div>
              </div>
              <div className="rr-time">{r.time} ↗</div>
            </a>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <style>{css}</style>
      <div className="app">

        {/* IMPORT MODAL */}
        {showImport&&(
          <div className="modal-overlay" onClick={()=>{if(!importing){setImport(false);setIDone(false);setIUrl("");setIErr("");}}}>
            <div className="modal" onClick={e=>e.stopPropagation()}>
              <div className="modal-handle"/>
              <div className="modal-title">Import Race Results</div>
              <div className="modal-sub">Paste your UltraSignup or RunSignup profile URL. StrideUp pulls all your public race history automatically.</div>
              {importDone?(
                <>
                  <div className="import-success"><div style={{fontWeight:700,color:"var(--green)",fontSize:15,marginBottom:4}}>{importedRaces.length} Results Imported</div><div style={{fontSize:12,color:"var(--ink4)"}}>Your race history is live. StrideScore updated.</div></div>
                  <div className="rr-box" style={{margin:"0 0 14px"}}>
                    {importedRaces.map((r,i)=>(
                      <div key={i} className="rr-row" style={{cursor:"default"}}>
                        <div className={`rr-pos ${r.pos===1?"g":r.pos===2?"s":""}`}>#{r.pos}</div>
                        <div className="rr-info"><div className="rr-race">{r.name}</div><div className="rr-meta">{r.date} · {r.dist} · {r.src}</div></div>
                        <div className="rr-time">{r.time}</div>
                      </div>
                    ))}
                  </div>
                  <button className="import-btn" onClick={()=>{setImport(false);setIDone(false);setIUrl("");}}>Done</button>
                </>
              ):(
                <>
                  {importErr&&<div className="import-err">{importErr}</div>}
                  <input className="modal-input" placeholder="https://ultrasignup.com/results_participant.aspx?fname=..." value={importUrl} onChange={e=>setIUrl(e.target.value)}/>
                  <button className="import-btn" onClick={doImport} disabled={importing}>{importing?"Importing…":"Import My Results"}</button>
                  <div style={{marginTop:16}}>
                    {[{n:1,t:"Go to ultrasignup.com",d:"Open UltraSignup in your browser"},{n:2,t:"Search your name",d:"Find your athlete results page"},{n:3,t:"Copy the URL and paste above",d:"That's it — StrideUp does the rest"}].map(s=>(
                      <div key={s.n} className="import-step">
                        <div className="step-num">{s.n}</div>
                        <div><div className="step-title">{s.t}</div><div className="step-desc">{s.d}</div></div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* HDR */}
        <div className="hdr">
          <div className="hdr-inner">
            <div className="wordmark" onClick={()=>setTab("home")}>Stride<em>Up</em></div>
            <div className="hdr-icons">
              <div className="hdr-btn" onClick={()=>setTab("search")} title="Search">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              </div>
              <div className="hdr-btn" title="Notifications">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/></svg>
              </div>
              <div className={`av-pill ${userProfile.pic?"has-pic":""}`} onClick={()=>{setEdit(false);setTab("myprofile")}}>
                {userProfile.pic?<img src={userProfile.pic} alt="avatar"/>:ini(userProfile.name||"Me")}
              </div>
            </div>
          </div>
        </div>

        {/* ── HOME ── */}
        {tab==="home"&&(
          <div className="pb112">
            <div className="hero">
              <div className="hero-eyebrow">April 2026 · Season Live</div>
              <div className="hero-title">Run. Rank.<br/>Get Discovered.</div>
              <div className="hero-sub">The first platform built to surface up-and-coming road and trail runners to brands and fans looking for them.</div>
              <div className="hero-stats">
                <div className="hstat"><span className="hstat-n">{ATHLETES.length}</span><span className="hstat-l">Athletes</span></div>
                <div className="hstat"><span className="hstat-n">{ATHLETES.filter(a=>!a.sponsored).length}</span><span className="hstat-l">Unsponsored</span></div>
                <div className="hstat"><span className="hstat-n">{RACES.length}</span><span className="hstat-l">Races</span></div>
              </div>
            </div>

            {/* Upcoming Race Banner */}
            <a className="upcoming" href={UPCOMING_RACE.url} target="_blank" rel="noreferrer">
              <div className="up-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={t.accent2} strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
              <div>
                <div className="up-label">Upcoming Race</div>
                <div className="up-name">{UPCOMING_RACE.name}</div>
                <div className="up-meta">{UPCOMING_RACE.date} · {UPCOMING_RACE.loc}</div>
              </div>
              <div className="up-arrow">→</div>
            </a>

            {/* Rising Stars */}
            <div className="sec">
              <div className="sec-hd">
                <div className="sec-title">Rising Stars</div>
                <div className="see-all" onClick={()=>setTab("rankings")}>View Rankings</div>
              </div>
              <div className="scroll">
                {ranked.filter(a=>!a.sponsored||a.rank<=3).slice(0,6).map(a=>(
                  <div key={a.id} className="star-card" onClick={()=>viewProf(a)}>
                    <div className="star-av-wrap">
                      <div className="star-av" style={{background:a.color}}>{ini(a.name)}</div>
                      <div className="star-rank">#{a.rank}</div>
                    </div>
                    <div className="star-name">{a.name}</div>
                    <div className="star-loc">{a.loc}</div>
                    <div className="star-discs">{a.discipline.map(d=><span key={d} className="star-disc" style={{background:`${TYPE_COLOR[d]}18`,color:TYPE_COLOR[d]}}>{d}</span>)}</div>
                    <div className="star-score">{a.score.toLocaleString()}</div>
                    <div className="star-slbl">StrideScore</div>
                    <button className={`fol-btn ${following[a.id]?"on":""}`} onClick={e=>toggleFol(a.id,e)}>{following[a.id]?"Following":"+ Follow"}</button>
                  </div>
                ))}
              </div>
            </div>

            {/* News */}
            <div className="sec" style={{paddingBottom:20}}>
              <div className="sec-hd"><div className="sec-title">Latest News</div></div>
              {NEWS.map(n=>(
                <a key={n.id} className="news-item" href={n.url} target="_blank" rel="noreferrer">
                  <div className="news-stripe" style={{background:n.col}}/>
                  <div className="news-content">
                    <div className="news-cat">{n.cat}</div>
                    <div className="news-hl">{n.hl} ↗</div>
                    <div className="news-meta"><span className="news-src">{n.src}</span><span className="news-dt">{n.date}</span></div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* ── SEARCH ── */}
        {tab==="search"&&(
          <div className="pb112">
            <div className="search-page">
              <div style={{marginBottom:16}}>
                <div style={{fontSize:22,fontWeight:800,color:"var(--ink)",letterSpacing:"-.3px",marginBottom:4}}>Search</div>
                <div style={{fontSize:13,color:"var(--ink4)"}}>Find runners and races</div>
              </div>
              <div className="search-wrap">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                <input autoFocus placeholder={searchTab==="runners"?"Search runners by name, location…":"Search races by name, city, state…"} value={searchQ} onChange={e=>setSearchQ(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doSearch()}/>
                {searchQ&&<span style={{color:"var(--ink4)",cursor:"pointer",fontSize:18}} onClick={()=>{setSearchQ("");setSearchRes([])}}>×</span>}
              </div>
              <div className="search-tabs">
                <div className={`stab ${searchTab==="runners"?"on":""}`} onClick={()=>{setSearchTab("runners");setSearchRes([]);setSearchQ("")}}>Runners</div>
                <div className={`stab ${searchTab==="races"?"on":""}`} onClick={()=>{setSearchTab("races");setSearchRes([]);setSearchQ("")}}>Races</div>
              </div>

              {searchRes.length===0&&!searching&&(
                <div className="search-hint">{searchQ?"No results found — try a different name or location":`Start typing to search ${searchTab==="runners"?"runners":"races"}`}</div>
              )}

              {searchTab==="runners"&&searchRes.length>0&&(
                <div className="rk-list" style={{margin:"0 0 16px"}}>
                  {searchRes.map((a,i)=>(
                    <div key={a.id} className="rk-row" onClick={()=>viewProf(a)}>
                      <div className={`rk-num ${rnum(i+1)}`}>{i+1}</div>
                      <div className="rk-av" style={{background:a.color}}>{ini(a.name)}</div>
                      <div className="rk-info">
                        <div className="rk-name">{a.name}{!a.sponsored&&<span className="tag-open">Open</span>}{a.rookie&&<span className="tag-rookie">Rookie</span>}</div>
                        <div className="rk-sub">{a.discipline.join(" · ")} · {a.loc}</div>
                      </div>
                      <div className="rk-right">
                        <div className="rk-score">{a.score.toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {searchTab==="races"&&searchRes.length>0&&(
                <div>
                  {searchRes.map(r=>{
                    const pct=(r.reg/r.cap)*100,left=r.cap-r.reg,full=left<=0;
                    const cc=pct>90?"#DC2626":pct>70?"#D97706":"var(--green)";
                    return (
                      <div key={r.id} className="race-card">
                        <div className="race-top">
                          <div className="race-type-badge" style={{background:TYPE_COLOR[r.type]}}>{r.type.toUpperCase()}</div>
                          <div className="race-info">
                            <div className="race-name">{r.name}</div>
                            <div className="race-loc">{r.city}, {r.state}</div>
                            <div className="race-tags">
                              <span className="rtag" style={{background:`${DIFF_COLOR[r.diff]}18`,color:DIFF_COLOR[r.diff],borderColor:`${DIFF_COLOR[r.diff]}30`}}>{r.diff}</span>
                              <span className="rtag" style={{background:"var(--card2)",color:"var(--ink4)",borderColor:"var(--line)"}}>{r.dist}</span>
                            </div>
                          </div>
                        </div>
                        <div className="race-footer">
                          <div><div className="race-dt">{fmtD(r.date)}</div><div className="race-src">{r.src}</div></div>
                          <button className={`reg-btn ${full?"full":""}`} onClick={()=>!full&&window.open(r.url,"_blank")}>{full?"Waitlist":"Register"}</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── RANKINGS ── */}
        {tab==="rankings"&&(
          <div className="pb112">
            <div className="rk-hdr">
              <div className="page-title">Rankings</div>
              <div className="page-sub">StrideScore™ · Updated weekly · Favors emerging talent</div>
              <div className="filter-row">
                {["All","Trail","Road","Ultra"].map(d=>(
                  <button key={d} className={`fchip ${rankDisc===d?"on":""}`} onClick={()=>setRD(d)}>{d}</button>
                ))}
              </div>
              <div className="filter-row">
                {states.slice(0,8).map(s=>(
                  <button key={s} className={`fchip ${rankState===s?"on":""}`} onClick={()=>setRS2(s)}>{s}</button>
                ))}
              </div>
              <div className="filter-row" style={{marginBottom:14}}>
                <button className={`fchip blu ${rankSp==="Unsponsored"?"on":""}`} onClick={()=>setRSp(rankSp==="Unsponsored"?"All":"Unsponsored")}>Unsponsored Only</button>
              </div>
            </div>
            <div className="rk-list">
              {filteredRanked.map(a=>(
                <div key={a.id} className={`rk-row ${a.rank===1?"top1":""}`} onClick={()=>viewProf(a)}>
                  <div className={`rk-num ${rnum(a.rank)}`}>{a.rank===1?"🥇":a.rank===2?"🥈":a.rank===3?"🥉":a.rank}</div>
                  <div className="rk-av" style={{background:a.color}}>{ini(a.name)}</div>
                  <div className="rk-info">
                    <div className="rk-name">{a.name}{!a.sponsored&&<span className="tag-open">Open</span>}{a.rookie&&<span className="tag-rookie">Rookie</span>}</div>
                    <div className="rk-sub">{a.discipline.join(" · ")} · {a.state}</div>
                  </div>
                  <div className="rk-right">
                    <div className="rk-score">{a.score.toLocaleString()}</div>
                    <div className={`rk-chg ${a.rank<=7?"up":"dn"}`}>{a.rank<=7?"↑":"↓"}{Math.abs((a.rank-8)*4+3)}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{textAlign:"center",padding:"12px 0",fontSize:11,color:"var(--ink4)",fontWeight:600}}>Tap any athlete to view their full profile</div>
          </div>
        )}

        {/* ── FEED ── */}
        {tab==="feed"&&(
          <div className="pb112" style={{paddingTop:14}}>
            <div style={{padding:"0 16px 14px"}}><div style={{fontSize:22,fontWeight:800,color:"var(--ink)",letterSpacing:"-.3px",marginBottom:4}}>Your Feed</div><div style={{fontSize:13,color:"var(--ink4)"}}>Race results, Instagram, TikTok & YouTube</div></div>
            {feed.length===0?(
              <div className="feed-empty">
                <div style={{fontSize:13,color:"var(--ink4)",lineHeight:1.6,marginBottom:18}}>Follow athletes to see their race results and social posts here in real time.</div>
                <button className="feed-cta" onClick={()=>setTab("rankings")}>Browse Athletes</button>
              </div>
            ):feed.map(p=>(
              <div key={p.id} className="feed-card">
                <div className="feed-hd">
                  <div className="feed-av" style={{background:p.athlete.color}} onClick={()=>viewProf(p.athlete)}>
                    {ini(p.athlete.name)}
                    {p.type!=="result"&&<div className="feed-pring" style={{background:p.type==="yt"?"#CC0000":p.type==="tt"?"#111":"#E1306C"}}>{p.type==="yt"?"Y":p.type==="tt"?"T":"IG"}</div>}
                  </div>
                  <div className="feed-who">
                    <div className="feed-name" onClick={()=>viewProf(p.athlete)}>@{p.athlete.handle}</div>
                    <div className="feed-meta">{p.time} · {p.type==="result"?"Race Result":p.type==="yt"?"YouTube":p.type==="tt"?"TikTok":"Instagram"}</div>
                  </div>
                </div>
                {p.type==="result"?(
                  <div className="result-row">
                    <div className="res-pos">#{p.race.pos}</div>
                    <div className="res-info"><div className="res-race">{p.race.name}</div><div className="res-meta">{p.race.date} · {p.race.src} verified</div></div>
                    <div className="res-time">{p.race.time}</div>
                  </div>
                ):(
                  <div className="feed-img" style={{background:p.grad}}>
                    <div className="feed-img-lbl">{p.type==="yt"?"YouTube Video":p.type==="tt"?"TikTok":"Instagram Post"}</div>
                    {(p.type==="yt"||p.type==="tt")&&<div className="feed-play"><svg width="12" height="12" viewBox="0 0 24 24" fill="var(--ink)"><polygon points="5 3 19 12 5 21 5 3"/></svg></div>}
                  </div>
                )}
                <div className="feed-cap">{p.cap}</div>
                <div className="feed-actions">
                  <button className={`feed-act ${likes[p.id]?"liked":""}`} onClick={()=>setLikes(l=>({...l,[p.id]:!l[p.id]}))}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill={likes[p.id]?"currentColor":"none"} stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z"/></svg>
                    {(p.likes+(likes[p.id]?1:0)).toLocaleString()}
                  </button>
                  <button className="feed-act"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg></button>
                  <div className="feed-spacer"/>
                  <div className="feed-view" onClick={()=>viewProf(p.athlete)}>Profile →</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── RACES ── */}
        {tab==="races"&&(
          <div className="pb112">
            <div className="races-hdr">
              <div className="page-title">Find Races</div>
              <div className="page-sub">Search by city, state, race name — direct signup links</div>
              <div className="race-search">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ink4)" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                <input placeholder='Try "Arizona", "Colorado", "50K"…' value={raceSearch} onChange={e=>setRaceQ(e.target.value)}/>
                {raceSearch&&<span style={{color:"var(--ink4)",cursor:"pointer",fontSize:18}} onClick={()=>setRaceQ("")}>×</span>}
              </div>
              <div className="filter-row">
                {["All","Road","Trail","Ultra"].map(tp=>(
                  <button key={tp} className={`fchip ${raceType===tp?"on":""}`} onClick={()=>setRT(tp)}>{tp}</button>
                ))}
              </div>
              <div className="sort-row">
                <span className="sort-lbl">Sort</span>
                <select className="sort-sel" value={raceSort} onChange={e=>setRSort(e.target.value)}>
                  <option value="date">Date — Soonest first</option>
                  <option value="dist">Distance — Shortest first</option>
                  <option value="diff">Difficulty — Easiest first</option>
                  <option value="spots">Spots available</option>
                </select>
              </div>
              <div className="cnt-lbl">{filteredRaces.length} race{filteredRaces.length!==1?"s":""} found · Tap Register to go directly to signup</div>
            </div>
            <div style={{padding:"0 16px"}}>
              {filteredRaces.length===0?(
                <div className="empty"><div style={{fontWeight:700,color:"var(--ink2)",marginBottom:4,fontSize:15}}>No races found</div><div style={{fontSize:12}}>Try "Colorado", "Arizona", "Trail", or "50K"</div></div>
              ):filteredRaces.map(r=>{
                const pct=(r.reg/r.cap)*100,left=r.cap-r.reg,full=left<=0;
                const cc=pct>90?"#DC2626":pct>70?"#D97706":"var(--green)";
                return (
                  <div key={r.id} className="race-card">
                    <div className="race-top">
                      <div className="race-type-badge" style={{background:TYPE_COLOR[r.type]}}>{r.type.toUpperCase()}</div>
                      <div className="race-info">
                        <div className="race-name">{r.name}</div>
                        <div className="race-loc">{r.city}, {r.state}</div>
                        <div className="race-tags">
                          <span className="rtag" style={{background:`${DIFF_COLOR[r.diff]}18`,color:DIFF_COLOR[r.diff],borderColor:`${DIFF_COLOR[r.diff]}30`}}>{r.diff}</span>
                          <span className="rtag" style={{background:"var(--card2)",color:"var(--ink4)",borderColor:"var(--line)"}}>{r.dist}</span>
                          <span className="rtag" style={{background:"var(--card2)",color:"var(--ink4)",borderColor:"var(--line)"}}>+{r.elev}</span>
                        </div>
                      </div>
                    </div>
                    <div className="cap-section">
                      <div className="cap-bar"><div className="cap-fill" style={{width:`${pct}%`,background:cc}}/></div>
                      <div className="cap-txt">{full?"Sold out":`${left.toLocaleString()} of ${r.cap.toLocaleString()} spots remaining`}</div>
                    </div>
                    <div className="race-footer">
                      <div><div className="race-dt">{fmtD(r.date)}</div><div className="race-src">{r.src}</div></div>
                      <button className={`reg-btn ${full?"full":""}`} onClick={()=>!full&&window.open(r.url,"_blank")}>{full?"Waitlist":"Register →"}</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── PROFILE ── */}
        {tab==="profile"&&profAthlete&&renderProfile()}

        {/* ── MY PROFILE ── */}
        {tab==="myprofile"&&!editMode&&(
          <div className="pb112">
            <div className="my-prof-top">
              <div style={{width:80,height:80,borderRadius:"50%",background:userProfile.pic?"transparent":"var(--accent)",margin:"0 auto 14px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,fontWeight:800,color:"#fff",overflow:"hidden",boxShadow:"0 6px 24px rgba(252,76,2,.25)"}}>
                {userProfile.pic?<img src={userProfile.pic} alt="avatar" style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/>:ini(userProfile.name||"Me")}
              </div>
              <div style={{fontSize:22,fontWeight:800,color:"var(--ink)",letterSpacing:"-.3px",marginBottom:2}}>{userProfile.name}</div>
              {userProfile.loc&&<div style={{fontSize:13,color:"var(--ink4)",marginBottom:6}}>{userProfile.loc}</div>}
              {userProfile.bio&&<div style={{fontSize:13,color:"var(--ink3)",lineHeight:1.6,maxWidth:280,margin:"0 auto"}}>{userProfile.bio}</div>}
            </div>

            <div className="prof-stats">
              <div className="pst"><span className="pst-n">{Object.values(following).filter(Boolean).length}</span><span className="pst-l">Following</span></div>
              <div className="pst"><span className="pst-n">{importedRaces.length}</span><span className="pst-l">Races</span></div>
              <div className="pst"><span className="pst-n">0</span><span className="pst-l">Followers</span></div>
            </div>

            {importedRaces.length>0&&(
              <>
                <span className="sec-lbl" style={{marginTop:16}}>My Race Results</span>
                <div className="rr-box">
                  {importedRaces.map((r,i)=>(
                    <a key={i} className="rr-row" href={r.url} target="_blank" rel="noreferrer">
                      <div className={`rr-pos ${r.pos===1?"g":r.pos===2?"s":""}`}>#{r.pos}</div>
                      <div className="rr-info"><div className="rr-race">{r.name}</div><div className="rr-meta">{r.date} · {r.dist} · {r.src}</div></div>
                      <div className="rr-time">{r.time} ↗</div>
                    </a>
                  ))}
                </div>
              </>
            )}

            {/* Settings sections */}
            <div className="edit-section" style={{marginTop:16}}>
              <div className="edit-row" onClick={()=>{setEditDraft({...userProfile});setEdit(true)}}>
                <div className="edit-row-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
                <div className="edit-row-text"><div className="edit-row-label">Edit Profile</div><div className="edit-row-sub">Photo, bio, location, disciplines</div></div>
                <div className="edit-row-arrow">›</div>
              </div>
              <div className="edit-row" onClick={()=>{setIDone(false);setIUrl("");setIErr("");setImport(true)}}>
                <div className="edit-row-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg></div>
                <div className="edit-row-text"><div className="edit-row-label">Import Race Results</div><div className="edit-row-sub">From UltraSignup or RunSignup</div></div>
                <div className="edit-row-arrow">›</div>
              </div>
              <div className="edit-row">
                <div className="edit-row-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></div>
                <div className="edit-row-text"><div className="edit-row-label">Connect Instagram</div><div className="edit-row-sub">Pull real posts and follower count</div></div>
                <div className="edit-row-arrow">›</div>
              </div>
            </div>

            {/* Dark/Light Mode */}
            <div className="edit-section">
              <div className="edit-row" style={{cursor:"default"}}>
                <div className="edit-row-icon">
                  {isDark
                    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
                    : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                  }
                </div>
                <div className="theme-lbl">{isDark?"Dark Mode":"Light Mode"}</div>
                <button className="toggle-pill" style={{background:isDark?"var(--accent)":"var(--line)"}} onClick={()=>setDark(d=>!d)}>
                  <div className="toggle-knob" style={{left:isDark?"27px":"3px"}}/>
                </button>
              </div>
            </div>

            <div style={{padding:"0 16px 16px",marginTop:8}}>
              <button style={{width:"100%",padding:"12px",background:"transparent",color:"var(--ink4)",border:"1px solid var(--line)",borderRadius:12,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"'Sora',sans-serif"}}>Sign Out</button>
            </div>
          </div>
        )}

        {/* ── EDIT PROFILE ── */}
        {tab==="myprofile"&&editMode&&(
          <div className="pb112">
            <div style={{padding:"16px 16px 0",display:"flex",alignItems:"center",gap:12}}>
              <button style={{background:"none",border:"none",color:"var(--ink3)",cursor:"pointer",fontSize:14,fontWeight:700,fontFamily:"'Sora',sans-serif",padding:"6px 0"}} onClick={()=>setEdit(false)}>← Cancel</button>
              <div style={{flex:1,fontSize:18,fontWeight:800,color:"var(--ink)"}}>Edit Profile</div>
            </div>
            <div className="edit-form">
              {/* Profile picture */}
              <div style={{textAlign:"center",marginBottom:20}}>
                <div className="pic-upload" onClick={()=>picInputRef.current?.click()}>
                  {editDraft.pic
                    ? <img src={editDraft.pic} alt="profile"/>
                    : <><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--ink4)" strokeWidth="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg><span style={{fontSize:10,color:"var(--ink4)",marginTop:4}}>Upload</span></>
                  }
                  <input type="file" accept="image/*" ref={picInputRef} style={{position:"absolute",inset:0,opacity:0,cursor:"pointer"}} onChange={handlePicChange}/>
                </div>
                <div style={{fontSize:12,color:"var(--ink4)"}}>Tap to upload photo</div>
              </div>

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={editDraft.name} onChange={e=>setEditDraft(d=>({...d,name:e.target.value}))} placeholder="Your full name"/>
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input className="form-input" value={editDraft.loc} onChange={e=>setEditDraft(d=>({...d,loc:e.target.value}))} placeholder="City, State"/>
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="form-textarea" value={editDraft.bio} onChange={e=>setEditDraft(d=>({...d,bio:e.target.value}))} placeholder="Tell your story — what drives you, what you've accomplished…"/>
              </div>
              <div className="form-group">
                <label className="form-label">Instagram Handle</label>
                <input className="form-input" value={editDraft.igHandle} onChange={e=>setEditDraft(d=>({...d,igHandle:e.target.value}))} placeholder="@yourhandle"/>
              </div>
              <div className="form-group">
                <label className="form-label">TikTok Handle</label>
                <input className="form-input" value={editDraft.ttHandle} onChange={e=>setEditDraft(d=>({...d,ttHandle:e.target.value}))} placeholder="@yourhandle"/>
              </div>
              <div className="form-group">
                <label className="form-label">YouTube Channel</label>
                <input className="form-input" value={editDraft.ytHandle} onChange={e=>setEditDraft(d=>({...d,ytHandle:e.target.value}))} placeholder="@yourchannel"/>
              </div>
              <div className="form-group">
                <label className="form-label">Disciplines</label>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  {["Road","Trail","Ultra"].map(d=>{
                    const sel=editDraft.discipline?.includes(d);
                    return <button key={d} style={{padding:"8px 16px",borderRadius:20,border:`1.5px solid ${sel?"var(--accent)":"var(--line)"}`,background:sel?"var(--accent)":"transparent",color:sel?"#fff":"var(--ink3)",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"'Sora',sans-serif",transition:"all .15s"}}
                      onClick={()=>setEditDraft(dd=>({...dd,discipline:sel?dd.discipline.filter(x=>x!==d):[...(dd.discipline||[]),d]}))}>
                      {d}
                    </button>;
                  })}
                </div>
              </div>
              <button className="save-btn" onClick={saveProfile}>Save Profile</button>
              <button className="cancel-btn" onClick={()=>setEdit(false)}>Cancel</button>
            </div>
          </div>
        )}

        {/* NAV */}
        <div className="bnav">
          {[
            {id:"home",lbl:"Home",svg:<><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>},
            {id:"rankings",lbl:"Rankings",svg:<><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>},
            {id:"feed",lbl:"Feed",svg:<><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></>},
            {id:"races",lbl:"Races",svg:<><polygon points="5 3 19 12 5 21 5 3"/></>},
            {id:"myprofile",lbl:"Profile",svg:<><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></>},
          ].map(n=>(
            <div key={n.id} className={`nitem ${tab===n.id?"on":""}`} onClick={()=>{if(n.id==="myprofile")setEdit(false);setTab(n.id)}}>
              <div className="n-ico"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{n.svg}</svg></div>
              <div className="n-lbl">{n.lbl}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

(function(root){
"use strict";
root.PLAN_LIBRARY_CATALOG=Object.freeze({
 effects:Object.freeze([
  {id:"none",name:"بدون افکت",desc:"تصویر طبیعی",icon:"◌"},
  {id:"cinematic",name:"سینمایی",desc:"کنتراست نرم و تون سینمایی",icon:"✦"},
  {id:"warm",name:"گرم",desc:"گرمای رنگ و حس صمیمی",icon:"☀"},
  {id:"mono",name:"سیاه و سفید",desc:"مونوکروم با کنتراست کنترل‌شده",icon:"◐"},
  {id:"vintage",name:"وینتیج",desc:"تون قدیمی و رنگ‌های محو",icon:"▧"},
  {id:"teal",name:"تیل و نارنجی",desc:"تون رنگی پرانرژی",icon:"◈"},
  {id:"dream",name:"رویایی",desc:"روشنایی بیشتر و رنگ ملایم",icon:"✧"},
  {id:"noir",name:"نوآر",desc:"مونوکروم با کنتراست قوی",icon:"◒"},
  {id:"soft",name:"سافت",desc:"تصویر لطیف و کم‌کنتراست",icon:"○"}
 ]),
 transitions:Object.freeze([
  {id:"fade",name:"Fade",desc:"ورود نرم از سیاهی",icon:"◒"},
  {id:"dissolve",name:"Dissolve",desc:"محو تدریجی تصویر",icon:"◌"},
  {id:"zoom",name:"Zoom",desc:"ورود با بزرگ‌نمایی نرم",icon:"⌕"},
  {id:"slide-left",name:"Slide Left",desc:"حرکت از سمت چپ",icon:"←"},
  {id:"slide-right",name:"Slide Right",desc:"حرکت از سمت راست",icon:"→"},
  {id:"wipe",name:"Wipe",desc:"بازشدن تدریجی قاب",icon:"▤"},
  {id:"blur",name:"Blur",desc:"ورود از حالت محو",icon:"≈"},
  {id:"flash",name:"Flash",desc:"فلاش سفید کوتاه",icon:"✧"},
  {id:"rotate",name:"Rotate",desc:"چرخش ملایم",icon:"↻"},
  {id:"flip",name:"Flip",desc:"ورود با تغییر عمق",icon:"◇"},
  {id:"slide-up",name:"Slide Up",desc:"ورود از پایین کادر",icon:"↑"}
 ]),
 music:Object.freeze([
  {id:"cinema",name:"Cinematic Emotion",desc:"پد سینمایی و ملودی احساسی",bpm:76,root:45,prog:[[0,3,7,10],[5,9,0,3],[8,0,3,7],[7,10,2,5]],arp:[0,7,10,7],drums:false,volume:.28,icon:"✧"},
  {id:"ambient",name:"Soft Ambient",desc:"فضای مینیمال، آرام و بدون ضرب",bpm:68,root:48,prog:[[0,4,7,11],[9,0,4,7],[5,9,0,4],[7,11,2,5]],arp:[0,4,7,11],drums:false,volume:.3,icon:"☁"},
  {id:"corporate",name:"Modern Corporate",desc:"تم حرفه‌ای و مثبت برای معرفی و گزارش",bpm:104,root:48,prog:[[0,4,7,11],[5,9,0,4],[9,0,4,7],[7,11,2,5]],arp:[0,7,11,7],drums:true,volume:.24,icon:"⌁"},
  {id:"lofi",name:"Lo-Fi Study",desc:"بیت نرم و گرم با حس مستند",bpm:82,root:45,prog:[[0,3,7,10],[5,9,0,3],[8,0,3,7],[7,10,2,5]],arp:[0,7,10,14],drums:true,volume:.26,icon:"♫"},
  {id:"uplift",name:"Uplifting Pop",desc:"ریتم شاد و انرژی‌بخش برای ریلز",bpm:118,root:50,prog:[[0,4,7,11],[7,11,2,5],[9,0,4,7],[5,9,0,4]],arp:[0,4,7,12],drums:true,volume:.22,icon:"⚡"},
  {id:"piano",name:"Warm Piano",desc:"پیانوی ملایم برای صحبت و روایت",bpm:72,root:48,prog:[[0,4,7,11],[9,0,4,7],[5,9,0,4],[7,11,2,5]],arp:[0,7,4,11],drums:false,volume:.3,icon:"♬"}
 ]),
 sfx:Object.freeze([
  {id:"shutter",name:"Camera Shutter",desc:"صدای شاتر برای پایان و فریز فریم",duration:.55,icon:"📷"},
  {id:"whoosh",name:"Whoosh",desc:"حرکت نرم برای تغییر صحنه",duration:1.25,icon:"〰"},
  {id:"impact",name:"Soft Impact",desc:"ضربه کوتاه برای تأکید",duration:.75,icon:"◉"},
  {id:"riser",name:"Riser",desc:"بالارفتن تدریجی انرژی",duration:2.4,icon:"↗"},
  {id:"click",name:"Soft Click",desc:"کلیک مینیمال برای جزئیات",duration:.22,icon:"⌁"}
 ]),
 media:Object.freeze([
  {id:"aurora",name:"Aurora Gradient",category:"Background",desc:"پس‌زمینه گرادیانی سینمایی",colors:["#11152f","#5d4db7","#20b6c4"],kind:"aurora"},
  {id:"noir",name:"Noir Frame",category:"Overlay",desc:"قاب تیره و مینیمال برای عنوان",colors:["#080b12","#292d39","#a4a8b8"],kind:"noir"},
  {id:"sunset",name:"Golden Hour",category:"Background",desc:"پس‌زمینه گرم و طلایی",colors:["#321b43","#d36d54","#f3bd72"],kind:"sunset"},
  {id:"tech",name:"Tech Grid",category:"Background",desc:"شبکه تکنولوژیک آبی",colors:["#07182c","#126c88","#56d9e8"],kind:"tech"},
  {id:"paper",name:"Editorial Paper",category:"Background",desc:"بافت کاغذی ادیتوریال",colors:["#e8e1d3","#b9aa91","#554b43"],kind:"paper"},
  {id:"emerald",name:"Emerald Glass",category:"Background",desc:"شیشه سبز لوکس",colors:["#092d2b","#16877a","#a7d7bd"],kind:"emerald"},
  {id:"violet",name:"Violet Motion",category:"Background",desc:"نورهای بنفش برای ریلز",colors:["#1a1038","#7b45ce","#e18aff"],kind:"violet"},
  {id:"minimal",name:"Minimal Shapes",category:"Overlay",desc:"اشکال هندسی برای موشن",colors:["#121c2d","#e9efff","#64c8d6"],kind:"minimal"},
  {id:"university",name:"Academic Blue",category:"Background",desc:"هویت آکادمیک برای گزارش و رویداد",colors:["#101d39","#315a91","#d8b979"],kind:"university"},
  {id:"grain",name:"Film Grain",category:"Overlay",desc:"فریم سینمایی با حس فیلم",colors:["#151515","#77716b","#d8c6a9"],kind:"grain"}
 ]),
 renderMediaSvg:function(item){
  const colors=item.colors||["#11152f","#5d4db7","#20b6c4"],a=colors[0],b=colors[1],c=colors[2];
  const title=String(item.name||"PLAN").replace(/&/g,"&amp;").replace(/</g,"&lt;");
  let art="";
  if(item.kind==="aurora"||item.kind==="violet"||item.kind==="sunset")art='<circle cx="780" cy="170" r="220" fill="'+c+'" opacity=".22" filter="url(#blur)"/><path d="M-50 660 C180 300 380 820 700 430S1050 250 1320 80" fill="none" stroke="'+c+'" stroke-width="150" opacity=".23" filter="url(#blur)"/><path d="M-20 720 C220 390 450 780 760 470S1100 280 1320 160" fill="none" stroke="'+b+'" stroke-width="2" opacity=".8"/>';
  else if(item.kind==="tech"||item.kind==="university")art='<path d="M0 80H1200M0 160H1200M0 240H1200M0 320H1200M0 400H1200M0 480H1200M0 560H1200M0 640H1200M80 0V720M160 0V720M240 0V720M320 0V720M400 0V720M480 0V720M560 0V720M640 0V720M720 0V720M800 0V720M880 0V720M960 0V720M1040 0V720M1120 0V720" stroke="'+c+'" stroke-opacity=".15"/><circle cx="930" cy="270" r="150" fill="none" stroke="'+b+'" stroke-width="2" opacity=".7"/><circle cx="930" cy="270" r="105" fill="none" stroke="'+c+'" stroke-width="1" opacity=".5"/>';
  else if(item.kind==="noir"||item.kind==="grain")art='<rect x="70" y="70" width="1060" height="580" rx="26" fill="none" stroke="'+c+'" stroke-opacity=".45" stroke-width="2"/><path d="M100 560H1100" stroke="'+c+'" stroke-opacity=".3"/><circle cx="1000" cy="170" r="110" fill="'+b+'" opacity=".16"/>';
  else if(item.kind==="paper")art='<path d="M0 100H1200M0 200H1200M0 300H1200M0 400H1200M0 500H1200M0 600H1200" stroke="'+c+'" stroke-opacity=".2"/><path d="M80 80V640M1120 80V640" stroke="'+c+'" stroke-opacity=".25"/><circle cx="920" cy="240" r="150" fill="'+b+'" opacity=".12"/>';
  else if(item.kind==="emerald")art='<rect x="620" y="70" width="440" height="580" rx="48" fill="'+c+'" opacity=".12" stroke="'+c+'" stroke-width="2"/><circle cx="840" cy="360" r="180" fill="none" stroke="'+b+'" stroke-width="2" opacity=".5"/>';
  else art='<circle cx="900" cy="200" r="160" fill="'+c+'" opacity=".2"/><path d="M150 570 440 210 700 570Z" fill="'+b+'" opacity=".16"/><rect x="700" y="420" width="300" height="150" rx="24" fill="'+c+'" opacity=".12"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+a+'"/><stop offset=".58" stop-color="'+b+'"/><stop offset="1" stop-color="'+a+'"/></linearGradient><filter id="blur"><feGaussianBlur stdDeviation="55"/></filter><pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="'+c+'" opacity=".3"/></pattern></defs><rect width="1200" height="720" fill="url(#g)"/><rect width="1200" height="720" fill="url(#dots)"/>'+art+'<path d="M80 590H1120" stroke="#fff" stroke-opacity=".13"/><text x="88" y="635" fill="#fff" fill-opacity=".72" font-family="Arial,sans-serif" font-size="24" letter-spacing="7">'+title.toUpperCase()+'</text><text x="1110" y="635" fill="#fff" fill-opacity=".48" text-anchor="end" font-family="Arial" font-size="16">PLAN CREATIVE LIBRARY</text></svg>';
 }
});
})(typeof window!=="undefined"?window:globalThis);

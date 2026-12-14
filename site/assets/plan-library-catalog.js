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
 ])
});
})(typeof window!=="undefined"?window:globalThis);

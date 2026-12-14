(()=>{"use strict";
const KEY="plan-onboarding-v2";
const steps=[
{eyebrow:"شروع با PLAN",title:"فضای رسانه‌ای تو، یک‌جا",body:"PLAN مسیر جمع‌آوری، بازبینی و آماده‌سازی رسانه‌ها را ساده می‌کند. از همین کتابخانه شروع کن؛ بدون ساخت حساب کاربری.",action:"بعدی",icon:"sparkles"},
{eyebrow:"۰۱ · فضاهای کاری",title:"برای هر پروژه یک فضا بساز",body:"برای هر رویداد، شماره نشریه یا پروژه رسانه‌ای یک فضای کاری جدا داشته باش تا فایل‌ها مرتب بمانند.",action:"بعدی",icon:"folder"},
{eyebrow:"۰۲ · بارگذاری رسانه",title:"رسانه‌ها را وارد کن",body:"چند عکس، ویدئو یا فایل صوتی را با هم انتخاب کن یا آن‌ها را روی کتابخانه بکش و رها کن. فایل اصلی بدون فشرده‌سازی در مرورگر ذخیره می‌شود.",action:"بعدی",icon:"upload"},
{eyebrow:"۰۳ · تدوین و انتشار",title:"برای تدوین وارد Studio شو",body:"رسانه‌های آماده را در PLAN Studio به تایم‌لاین ببر، تدوین کن و خروجی بگیر. پروژه و فایل‌ها در این نسخه روی همین دستگاه باقی می‌مانند.",action:"بازکردن Studio",target:"studio",icon:"play"}
];
let index=0,root=null,lastFocus=null;
function done(){try{localStorage.setItem(KEY,"done")}catch(e){}}
function close(mark){if(!root)return;root.classList.remove("is-visible");root.setAttribute("aria-hidden","true");if(mark)done();if(lastFocus&&typeof lastFocus.focus==="function")lastFocus.focus()}
function render(){
 const s=steps[index],dots=steps.map((_,i)=>'<i class="'+(i===index?"active":i<index?"done":"")+'"></i>').join("");
 root.innerHTML='<div class="plan-guide-backdrop" data-guide-close></div><section class="plan-guide-dialog" role="dialog" aria-modal="true" aria-labelledby="planGuideTitle" aria-describedby="planGuideBody">'+
 '<button type="button" class="plan-guide-close" data-guide-close aria-label="بستن راهنما">×</button>'+
 '<div class="plan-guide-art">'+(window.PLANIcons?window.PLANIcons.svg(s.icon):"")+'<span class="plan-guide-orbit orbit-a"></span><span class="plan-guide-orbit orbit-b"></span></div>'+
 '<div class="plan-guide-content"><span class="plan-guide-eyebrow">'+s.eyebrow+'</span><h2 id="planGuideTitle">'+s.title+'</h2><p id="planGuideBody">'+s.body+'</p>'+
 '<div class="plan-guide-progress" aria-label="مرحله '+(index+1)+' از '+steps.length+'">'+dots+'</div>'+
 '<div class="plan-guide-actions"><button type="button" class="plan-guide-skip" data-guide-skip>فعلاً نه</button><button type="button" class="plan-guide-next" data-guide-next>'+s.action+(window.PLANIcons?window.PLANIcons.svg("arrow"):"")+'</button></div>'+
 '<small class="plan-guide-note">نکته: فایل‌ها فعلاً فقط روی همین مرورگر و دستگاه ذخیره می‌شوند.</small></div></section>';
 root.querySelector("[data-guide-next]").addEventListener("click",()=>{
  if(s.target==="studio"){done();window.location.href="./studio.html";return}
  if(s.target){close(true);const target=document.getElementById(s.target);if(target)target.click();return}
  if(index<steps.length-1){index++;render()}else close(true);
 });
 root.querySelectorAll("[data-guide-close],[data-guide-skip]").forEach(el=>el.addEventListener("click",()=>close(true)));
}
function open(){lastFocus=document.activeElement;index=0;render();root.classList.add("is-visible");root.setAttribute("aria-hidden","false");const btn=root.querySelector("[data-guide-next]");if(btn)btn.focus()}
function mount(){
 if(document.getElementById("planGuideRoot"))return;
 root=document.createElement("div");root.id="planGuideRoot";root.className="plan-guide-root";root.setAttribute("aria-hidden","true");document.body.appendChild(root);
 const trigger=document.getElementById("planGuideBtn");if(trigger)trigger.addEventListener("click",open);
 document.addEventListener("keydown",e=>{if(!root.classList.contains("is-visible"))return;if(e.key==="Escape"){e.preventDefault();close(false);return}if(e.key==="Tab"){const focusable=[...root.querySelectorAll("button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex=\"-1\"])")].filter(el=>el.offsetParent!==null);if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
 let seen=false;try{seen=localStorage.getItem(KEY)==="done"}catch(e){}
 if(!seen)window.setTimeout(open,650);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
window.PLANOnboarding=Object.freeze({open});
})();
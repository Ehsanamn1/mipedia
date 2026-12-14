(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;if(root)root.PLANAgentCore=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const digits=s=>String(s??"").replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function parsePrompt(raw,duration){
 const text=digits(raw).toLowerCase(),ops=[],result={ratio:null,start:null,end:null,targetDuration:null,mute:null,speed:null,useScenes:false,addCaptions:false};
 if(/9\s*[:x×/]\s*16|عمودی|ریلز|استوری/.test(text)){result.ratio="9:16";ops.push("تنظیم قاب عمودی ۹:۱۶");}
 else if(/16\s*[:x×/]\s*9|افقی|یوتیوب/.test(text)){result.ratio="16:9";ops.push("تنظیم قاب افقی ۱۶:۹");}
 else if(/1\s*[:x×/]\s*1|مربعی|square/.test(text)){result.ratio="1:1";ops.push("تنظیم قاب مربعی ۱:۱");}
 const range=text.match(/(?:از\s*)?(\d+(?:\.\d+)?)\s*(?:تا|الی|-)\s*(\d+(?:\.\d+)?)\s*(?:ثانیه|ثانیه‌ای|s|sec)?/);
 if(range){result.start=clamp(Number(range[1]),0,duration);result.end=clamp(Number(range[2]),result.start+.2,duration);ops.push(`انتخاب بازه ${result.start.toFixed(1)} تا ${result.end.toFixed(1)} ثانیه`);}
 const target=text.match(/(\d+(?:\.\d+)?)\s*(?:ثانیه|ثانیه‌ای|s|sec)/);
 if(!range&&target&&/(کوتاه|مدت|طول|ثانیه|second)/.test(text)){result.targetDuration=clamp(Number(target[1]),1,duration);ops.push(`تنظیم مدت خروجی روی ${result.targetDuration.toFixed(1)} ثانیه`);}
 if(/بی.?صدا|بدون صدا|mute|صدا را حذف/.test(text)){result.mute=true;ops.push("حذف صدای اصلی");}
 if(/صدا(?:ی اصلی)? را نگه دار|با صدا|unmute/.test(text)){result.mute=false;ops.push("حفظ صدای اصلی");}
 const speed=text.match(/سرعت\s*(\d+(?:\.\d+)?)|(?:speed\s*)(\d+(?:\.\d+)?)/);
 if(speed){result.speed=clamp(Number(speed[1]||speed[2]),.5,2);ops.push(`تنظیم سرعت روی ${result.speed}×`);}
 if(/صحنه|کات|بهترین بخش|هایلایت|highlight|scene/.test(text)){result.useScenes=true;ops.push("استفاده از مرزهای تغییر صحنه برای تدوین اولیه");}
 if(/زیرنویس|کپشن|caption|subtitle/.test(text)){result.addCaptions=true;ops.push("افزودن زیرنویس از متن واردشده");}
 if(!ops.length)ops.push("تحلیل دستور انجام شد؛ برای اجرای تغییر مشخص، نسبت تصویر، بازه زمانی یا زیرنویس را تعیین کن.");
 return {settings:result,operations:ops};
}
function buildCaptions(raw,totalDuration){
 const lines=String(raw||"").split(/\n+/).flatMap(line=>line.split(/(?<=[.!?؟؛])\s+/)).map(s=>s.trim()).filter(Boolean);
 if(!lines.length||!Number.isFinite(totalDuration)||totalDuration<=0)return [];
 const weights=lines.map(s=>Math.max(1,s.replace(/\s/g,"").length)),sum=weights.reduce((a,b)=>a+b,0);let cursor=0;
 return lines.map((text,i)=>{const span=totalDuration*weights[i]/sum,item={text,start:cursor,end:cursor+span};cursor+=span;return item;});
}
function detectCuts(samples,threshold){const limit=Number.isFinite(threshold)?threshold:.22,cuts=[];for(let i=1;i<samples.length;i++){const a=samples[i-1].data,b=samples[i].data;if(!a||!b||a.length!==b.length)continue;let diff=0;for(let p=0;p<a.length;p+=4)diff+=(Math.abs(a[p]-b[p])+Math.abs(a[p+1]-b[p+1])+Math.abs(a[p+2]-b[p+2]))/3;diff/=Math.max(1,a.length/4*255);if(diff>limit)cuts.push({time:samples[i].time,score:diff});}return cuts;}
function makeSegments(duration,cuts){const points=[0,...(cuts||[]).map(c=>c.time).filter(t=>t>.25&&t<duration-.25),duration].sort((a,b)=>a-b),out=[];for(let i=1;i<points.length;i++)if(points[i]-points[i-1]>.2)out.push({start:points[i-1],end:points[i],selected:true});return out;}
function formatTime(s){s=Math.max(0,Number(s)||0);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0");}
return Object.freeze({digits,parsePrompt,buildCaptions,detectCuts,makeSegments,formatTime,clamp});
});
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
 if(!ops.length)ops.push("برای اجرای تغییر مشخص، نسبت تصویر، بازه زمانی، مدت یا زیرنویس را تعیین کن.");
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
function createProject(input={}){
 const duration=Math.max(.2,Number(input.duration)||.2),segments=(input.segments||[]).map(s=>({start:clamp(Number(s.start)||0,0,duration),end:clamp(Number(s.end)||0,0,duration),selected:s.selected!==false})).filter(s=>s.end-s.start>=.2);
 const captions=(input.captions||[]).map(c=>({text:String(c.text||"").trim().slice(0,500),start:clamp(Number(c.start)||0,0,duration),end:clamp(Number(c.end)||0,0,duration)})).filter(c=>c.text&&c.end>c.start);
 return {format:"planproj",schemaVersion:2,updatedAt:new Date().toISOString(),name:String(input.name||"پروژه بدون عنوان").slice(0,120),sourceName:String(input.sourceName||"").slice(0,255),duration,width:Math.max(0,Math.round(Number(input.width)||0)),height:Math.max(0,Math.round(Number(input.height)||0)),ratio:["9:16","16:9","1:1"].includes(input.ratio)?input.ratio:"9:16",speed:clamp(Number(input.speed)||1,.5,2),mute:Boolean(input.mute),segments,captions};
}
function validateProject(value){
 if(!value||typeof value!=="object"||value.format!=="planproj"||![1,2].includes(value.schemaVersion))throw new Error("فرمت فایل پروژه PLAN معتبر نیست.");
 const duration=Number(value.duration);if(!Number.isFinite(duration)||duration<=0||duration>86400)throw new Error("مدت پروژه معتبر نیست.");
 const project=createProject({...value,duration});if(!project.segments.length)throw new Error("پروژه هیچ بخش ویدیویی معتبری ندارد.");
 return project;
}
function timestamp(seconds){const ms=Math.max(0,Math.round(seconds*1000)),h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000),r=ms%1000;return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")+","+String(r).padStart(3,"0");}
function serializeSrt(captions){return (captions||[]).map((c,i)=>String(i+1)+"\n"+timestamp(c.start)+" --> "+timestamp(c.end)+"\n"+String(c.text||"").replace(/\r?\n/g," ")+"\n").join("\n");}
function parseTimestamp(raw){const m=String(raw).trim().replace(",",".").match(/^(\d{1,2}):(\d{2}):(\d{2})\.(\d{1,3})$/);if(!m)return NaN;return Number(m[1])*3600+Number(m[2])*60+Number(m[3])+Number(m[4].padEnd(3,"0"))/1000;}
function parseSrt(raw,duration=Infinity){
 const blocks=String(raw||"").replace(/^\uFEFF/,"").replace(/\r/g,"").trim().split(/\n\s*\n/),out=[];
 for(const block of blocks){const lines=block.split("\n"),index=lines.findIndex(line=>line.includes("-->"));if(index<0)continue;const times=lines[index].split("-->").map(parseTimestamp);if(times.length!==2||!times.every(Number.isFinite))continue;const start=clamp(times[0],0,duration),end=clamp(times[1],0,duration),text=lines.slice(index+1).join(" ").trim();if(text&&end>start)out.push({text,start,end});}
 return out.sort((a,b)=>a.start-b.start);
}
function preflight(input){
 const p=createProject(input),warnings=[],selected=p.segments.filter(s=>s.selected),total=selected.reduce((sum,s)=>sum+(s.end-s.start)/p.speed,0);
 if(!selected.length)warnings.push({level:"error",code:"NO_VIDEO",message:"هیچ بخشی برای خروجی انتخاب نشده است."});
 if(p.width&&p.height&&p.width*p.height>3840*2160)warnings.push({level:"warning",code:"LARGE_SOURCE",message:"رزولوشن ورودی بسیار بالاست؛ رندر ممکن است حافظه زیادی مصرف کند."});
 if(total>600)warnings.push({level:"warning",code:"LONG_RENDER",message:"مدت خروجی بیش از ۱۰ دقیقه است؛ ابتدا یک بخش کوتاه آزمایش کن."});
 if(p.captions.some(c=>c.text.length>90))warnings.push({level:"warning",code:"LONG_CAPTION",message:"حداقل یک زیرنویس طولانی است و ممکن است روی تصویر خوانایی خوبی نداشته باشد."});
 if(p.captions.some(c=>c.end>total+.05))warnings.push({level:"warning",code:"CAPTION_RANGE",message:"زمان پایان برخی زیرنویس‌ها از مدت توالی خروجی بیشتر است."});
 if(p.captions.some((c,i)=>i&&c.start<p.captions[i-1].end-.05))warnings.push({level:"warning",code:"CAPTION_OVERLAP",message:"بازه زمانی بعضی زیرنویس‌ها هم‌پوشانی دارد."});
 return {ok:!warnings.some(w=>w.level==="error"),duration:total,selectedSegments:selected.length,captionCount:p.captions.length,warnings};
}
return Object.freeze({digits,parsePrompt,buildCaptions,detectCuts,makeSegments,formatTime,clamp,createProject,validateProject,serializeSrt,parseSrt,preflight});
});
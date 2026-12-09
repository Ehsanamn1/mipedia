(function(root,factory){
 "use strict";
 const api=factory();
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(root)globalThis.PLANStudioPro=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const finite=(v,f=0)=>v===null||v===undefined||v===""?f:Number.isFinite(Number(v))?Number(v):f;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const PROPERTIES=["opacity","scale","x","y","volume","speed"];
 const SPEED_MIN=.25,SPEED_MAX=4;

 function normalizeSpeedCurve(input,duration,baseSpeed){
  const limit=Math.max(.05,finite(duration,.05)),base=clamp(finite(baseSpeed,1),SPEED_MIN,SPEED_MAX);
  const frames=(Array.isArray(input)?input:[]).map((p,i)=>({
   time:clamp(finite(p&&p.time,NaN),0,limit),value:clamp(finite(p&&p.value,NaN),SPEED_MIN,SPEED_MAX),
   interpolation:["linear","hold","ease"].includes(p&&p.interpolation)?p.interpolation:"linear",_index:i
  })).filter(p=>Number.isFinite(p.time)&&Number.isFinite(p.value)).sort((a,b)=>a.time-b.time||a._index-b._index);
  const out=[];
  for(const p of frames){const q={time:p.time,value:p.value,interpolation:p.interpolation};if(out.length&&Math.abs(out[out.length-1].time-q.time)<.0001)out[out.length-1]=q;else out.push(q)}
  if(!out.length)return [{time:0,value:base,interpolation:"linear"},{time:limit,value:base,interpolation:"linear"}];
  if(out[0].time>0)out.unshift({time:0,value:base,interpolation:"linear"});
  if(out[out.length-1].time<limit)out.push({time:limit,value:out[out.length-1].value,interpolation:"linear"});
  return out;
 }
 function evaluatePoints(points,time,fallback){
  if(!Array.isArray(points)||!points.length)return finite(fallback,0);
  const p=points.slice().sort((a,b)=>finite(a.time)-finite(b.time)),t=Math.max(0,finite(time));
  if(t<=finite(p[0].time))return finite(p[0].value,fallback);
  if(t>=finite(p[p.length-1].time))return finite(p[p.length-1].value,fallback);
  for(let i=0;i<p.length-1;i++){
   const a=p[i],b=p[i+1],at=finite(a.time),bt=finite(b.time);
   if(t>=at&&t<=bt){
    const raw=clamp((t-at)/Math.max(.0001,bt-at),0,1),mode=a.interpolation||"linear";
    const k=mode==="hold"?0:mode==="ease"?raw*raw*(3-2*raw):raw;
    return finite(a.value,fallback)+(finite(b.value,fallback)-finite(a.value,fallback))*k;
   }
  }
  return finite(fallback,0);
 }
 function speedAt(curve,time,baseSpeed,duration){
  const points=Array.isArray(curve)&&curve.length?curve:normalizeSpeedCurve([],duration||Math.max(.05,finite(time,.05)),baseSpeed);
  return clamp(evaluatePoints(points,time,baseSpeed),SPEED_MIN,SPEED_MAX);
 }
 function integrateSpeed(curve,time,baseSpeed,duration){
  const t=Math.max(0,finite(time)),points=Array.isArray(curve)&&curve.length?curve:normalizeSpeedCurve([],duration||Math.max(.05,t),baseSpeed);
  if(t<=0)return 0;
  let total=0,prevT=0,prevV=speedAt(points,0,baseSpeed,duration),end=Math.min(t,duration||t);
  const breaks=points.filter(p=>p.time>0&&p.time<end).map(p=>p.time).concat([end]);
  for(const at of breaks){const v=speedAt(points,at,baseSpeed,duration);total+=(prevV+v)*.5*(at-prevT);prevT=at;prevV=v}
  if(t>end)total+=(t-end)*speedAt(points,end,baseSpeed,duration);
  return total;
 }
 function retimeSpeedCurve(curve,oldDuration,sourceSpan,baseSpeed){
  const duration=Math.max(.05,finite(oldDuration,.05)),span=Math.max(.05,finite(sourceSpan,.05));
  const points=normalizeSpeedCurve(curve,duration,baseSpeed),consumed=Math.max(.01,integrateSpeed(points,duration,baseSpeed,duration));
  const nextDuration=clamp(duration*span/consumed,.05,Math.max(7200,duration*8)),factor=nextDuration/duration;
  return {duration:nextDuration,curve:points.map(point=>({...point,time:point.time*factor})),averageSpeed:span/nextDuration};
 }
 function splitSpeedCurve(curve,splitTime,duration,baseSpeed){
  const points=normalizeSpeedCurve(curve,duration,baseSpeed),t=clamp(finite(splitTime),.001,Math.max(.002,duration-.001));
  const splitValue=speedAt(points,t,baseSpeed,duration);
  return {
   left:points.filter(p=>p.time<t).map(p=>({...p})).concat([{time:t,value:splitValue,interpolation:"linear"}]),
   right:[{time:0,value:splitValue,interpolation:"linear"},...points.filter(p=>p.time>t).map(p=>({...p,time:p.time-t}))]
  };
 }
 function parseTimestamp(raw){
  const m=String(raw||"").trim().replace(",",".").match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\.(\d{1,3})$/);
  if(!m)return NaN;
  return finite(m[1],0)*3600+finite(m[2])*60+finite(m[3])+finite((m[4]+"00").slice(0,3))/1000;
 }
 function parseSubtitles(text){
  const src=String(text||"").replace(/^\uFEFF/,"").replace(/\r/g,"").replace(/^WEBVTT[^\n]*\n?/i,"");
  const blocks=src.split(/\n\s*\n/),items=[];
  for(const block of blocks){
   const lines=block.split("\n").map(x=>x.trimEnd());const idx=lines.findIndex(x=>x.includes("-->"));
   if(idx<0)continue;
   const parts=lines[idx].split("-->");if(parts.length<2)continue;
   const start=parseTimestamp(parts[0]),end=parseTimestamp(parts[1].trim().split(/\s+/)[0]);
   const body=lines.slice(idx+1).join("\n").replace(/<[^>]*>/g,"").trim();
   if(Number.isFinite(start)&&Number.isFinite(end)&&end>start&&body)items.push({start,end,text:body});
  }
  return items.sort((a,b)=>a.start-b.start);
 }
 function timestampSrt(sec){
  const ms=Math.max(0,Math.round(finite(sec)*1000)),h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000),r=ms%1000;
  return [h,m,s].map(v=>String(v).padStart(2,"0")).join(":")+","+String(r).padStart(3,"0");
 }
 function buildSrt(items){
  return (Array.isArray(items)?items:[]).filter(x=>x&&String(x.text||"").trim()).sort((a,b)=>finite(a.start)-finite(b.start))
   .map((x,i)=>(i+1)+"\n"+timestampSrt(x.start)+" --> "+timestampSrt(x.end)+"\n"+String(x.text).trim()).join("\n\n")+"\n";
 }
 function detectSilence(samples,sampleRate,options){
  const sr=Math.max(1,finite(sampleRate,48000)),thresholdDb=finite(options&&options.thresholdDb,-42),minSilence=Math.max(.05,finite(options&&options.minSilence,.35)),windowMs=clamp(finite(options&&options.windowMs,20),5,100),padding=Math.max(0,finite(options&&options.padding,.08));
  const size=Math.max(1,Math.round(sr*windowMs/1000)),threshold=Math.pow(10,thresholdDb/20),ranges=[];
  let activeStart=-1,quietStart=-1;
  for(let offset=0;offset<samples.length;offset+=size){
   let sum=0,count=Math.min(size,samples.length-offset);
   for(let i=0;i<count;i++){const value=finite(samples[offset+i]);sum+=value*value}
   const rms=Math.sqrt(sum/Math.max(1,count)),quiet=rms<threshold,at=offset/sr,end=(offset+count)/sr;
   if(quiet&&quietStart<0)quietStart=at;
   if(!quiet&&quietStart>=0){if(end-quietStart>=minSilence)ranges.push({start:Math.max(0,quietStart+padding),end:Math.max(0,at-padding),duration:at-quietStart,db:20*Math.log10(Math.max(1e-8,rms))});quietStart=-1}
  }
  if(quietStart>=0){const end=samples.length/sr;if(end-quietStart>=minSilence)ranges.push({start:Math.max(0,quietStart+padding),end:Math.max(0,end-padding),duration:end-quietStart,db:thresholdDb})}
  return ranges.filter(r=>r.end-r.start>=.025);
 }
 function keptSegments(duration,silences){
  const d=Math.max(0,finite(duration)),ranges=(Array.isArray(silences)?silences:[]).map(r=>({start:clamp(finite(r.start),0,d),end:clamp(finite(r.end),0,d)})).filter(r=>r.end>r.start).sort((a,b)=>a.start-b.start);
  const merged=[];
  for(const r of ranges){if(merged.length&&r.start<=merged[merged.length-1].end)merged[merged.length-1].end=Math.max(merged[merged.length-1].end,r.end);else merged.push({...r})}
  const out=[];let cursor=0;
  for(const r of merged){if(r.start>cursor)out.push({start:cursor,end:r.start,duration:r.start-cursor});cursor=Math.max(cursor,r.end)}
  if(cursor<d)out.push({start:cursor,end:d,duration:d-cursor});
  return out.filter(x=>x.duration>=.025);
 }
 function mapTimeThroughCuts(time,cuts){
  let t=Math.max(0,finite(time)),removed=0;
  for(const c of cuts.slice().sort((a,b)=>a.start-b.start)){
   if(t>=c.end)removed+=c.end-c.start;
   else if(t>c.start)return Math.max(0,c.start-removed);
   else break;
  }
  return Math.max(0,t-removed);
 }
 function splitKeyframesAt(keyframes,splitTime,duration){
  const left={},right={};
  for(const prop of PROPERTIES.filter(p=>p!=="speed")){
   const frames=Array.isArray(keyframes&&keyframes[prop])?keyframes[prop]:[];
   if(!frames.length)continue;
   const value=evaluatePoints(frames,splitTime,prop==="opacity"?100:prop==="scale"||prop==="volume"?1:0);
   const prev=frames.filter(f=>finite(f.time)<=splitTime).at(-1);
   left[prop]=frames.filter(f=>finite(f.time)<splitTime).map(f=>({...f})).concat([{time:splitTime,value,interpolation:prev&&prev.interpolation||"linear"}]);
   right[prop]=[{time:0,value,interpolation:prev&&prev.interpolation||"linear"},...frames.filter(f=>finite(f.time)>splitTime).map(f=>({...f,time:finite(f.time)-splitTime}))];
  }
  return {left,right};
 }
 function gradePixelData(data,grade){
  const exposure=Math.pow(2,clamp(finite(grade&&grade.exposure),-4,4)),contrast=clamp(finite(grade&&grade.contrast,1),.1,3),temperature=clamp(finite(grade&&grade.temperature),-100,100)/100,tint=clamp(finite(grade&&grade.tint),-100,100)/100,saturation=clamp(finite(grade&&grade.saturation,1),0,3),highlights=clamp(finite(grade&&grade.highlights),-1,1),shadows=clamp(finite(grade&&grade.shadows),-1,1),gamma=clamp(finite(grade&&grade.gamma,1),.25,3);
  for(let i=0;i<data.length;i+=4){
   let r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255;
   r*=exposure*(1+temperature*.18+tint*.04);g*=exposure*(1-tint*.10);b*=exposure*(1-temperature*.18+tint*.04);
   const lum=.2126*r+.7152*g+.0722*b,shadow=(1-clamp(lum,0,1))**2,high=clamp(lum,0,1)**2;
   const lift=shadows*shadow+highlights*high;r+=lift;g+=lift;b+=lift;
   r=(r-.5)*contrast+.5;g=(g-.5)*contrast+.5;b=(b-.5)*contrast+.5;
   r=Math.pow(clamp(r,0,1),1/gamma);g=Math.pow(clamp(g,0,1),1/gamma);b=Math.pow(clamp(b,0,1),1/gamma);
   const y=.2126*r+.7152*g+.0722*b;r=y+(r-y)*saturation;g=y+(g-y)*saturation;b=y+(b-y)*saturation;
   data[i]=Math.round(clamp(r,0,1)*255);data[i+1]=Math.round(clamp(g,0,1)*255);data[i+2]=Math.round(clamp(b,0,1)*255);
  }
  return data;
 }
 function hexRgb(hex){const s=String(hex||"#00ff00").replace("#","");const v=s.length===3?s.split("").map(x=>x+x).join(""):s;return [parseInt(v.slice(0,2),16)||0,parseInt(v.slice(2,4),16)||0,parseInt(v.slice(4,6),16)||0]}
 function chromaPixelData(data,key,tolerance,softness,spill){
  const [kr,kg,kb]=hexRgb(key),tol=clamp(finite(tolerance,45),0,255),soft=Math.max(1,finite(softness,35)),despill=clamp(finite(spill,.3),0,1);
  for(let i=0;i<data.length;i+=4){
   const dr=data[i]-kr,dg=data[i+1]-kg,db=data[i+2]-kb,dist=Math.sqrt(dr*dr+dg*dg+db*db);
   const alpha=clamp((dist-tol)/soft,0,1);data[i+3]=Math.round(data[i+3]*alpha);
   if(alpha<1){const neutral=(data[i]*.3+data[i+1]*.59+data[i+2]*.11);data[i]=Math.round(data[i]*(1-despill)+neutral*despill);data[i+1]=Math.round(data[i+1]*(1-despill)+neutral*despill);data[i+2]=Math.round(data[i+2]*(1-despill)+neutral*despill)}
  }
  return data;
 }
 function maskPixelData(data,width,height,mask){
  if(!mask||mask.enabled===false||mask.type==="none")return data;
  const type=mask.type||"ellipse",cx=clamp(finite(mask.x,.5),0,1)*width,cy=clamp(finite(mask.y,.5),0,1)*height,rx=Math.max(1,clamp(finite(mask.width,.75),.02,1)*width/2),ry=Math.max(1,clamp(finite(mask.height,.75),.02,1)*height/2),feather=Math.max(0,finite(mask.feather,0)),invert=!!mask.invert;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const nx=Math.abs(x-cx)/rx,ny=Math.abs(y-cy)/ry;
   let d=type==="rectangle"?Math.max(nx,ny):type==="linear"?clamp((y/height-finite(mask.position,.5))*4+.5,0,1):Math.sqrt(nx*nx+ny*ny);
   let alpha=feather>0?clamp((1-d)*Math.max(width,height)/feather+.5,0,1):(d<=1?1:0);
   if(invert)alpha=1-alpha;data[(y*width+x)*4+3]=Math.round(data[(y*width+x)*4+3]*alpha);
  }
  return data;
 }
 function patchMatch(previous,next,width,height,point,options){
  const radius=Math.max(2,Math.round(finite(options&&options.patchRadius,5))),search=Math.max(2,Math.round(finite(options&&options.searchRadius,22))),step=Math.max(1,Math.round(finite(options&&options.step,2)));
  const sample=(data,x,y)=>{const i=(y*width+x)*4;return .2126*data[i]+.7152*data[i+1]+.0722*data[i+2]};
  const cx=clamp(Math.round(point.x),radius,width-radius-1),cy=clamp(Math.round(point.y),radius,height-radius-1);
  const best={x:cx,y:cy,score:Infinity};
  for(let y=Math.max(radius,cy-search);y<=Math.min(height-radius-1,cy+search);y+=step){
   for(let x=Math.max(radius,cx-search);x<=Math.min(width-radius-1,cx+search);x+=step){
    let error=0,count=0;
    for(let py=-radius;py<=radius;py+=2)for(let px=-radius;px<=radius;px+=2){error+=Math.abs(sample(previous,cx+px,cy+py)-sample(next,x+px,y+py));count++}
    const score=error/Math.max(1,count);if(score<best.score){best.x=x;best.y=y;best.score=score}
   }
  }
  return best;
 }
 let scratch=null;
 function renderProcessed(ctx,source,w,h,clip,drawBase){
  const grade=clip&&clip.grade,chroma=clip&&clip.chromaKey,mask=clip&&clip.mask;
  const needs=grade&&(Math.abs(finite(grade.exposure))>.0001||Math.abs(finite(grade.temperature))>.0001||Math.abs(finite(grade.tint))>.0001||Math.abs(finite(grade.highlights))>.0001||Math.abs(finite(grade.shadows))>.0001||Math.abs(finite(grade.gamma,1)-1)>.0001||Math.abs(finite(grade.contrast,1)-1)>.0001||Math.abs(finite(grade.saturation,1)-1)>.0001)||chroma&&chroma.enabled||mask&&mask.enabled&&mask.type!=="none";
  if(!needs){drawBase(ctx);return}
  if(!scratch)scratch=document.createElement("canvas");
  if(scratch.width!==w||scratch.height!==h){scratch.width=w;scratch.height=h}
  const sc=scratch.getContext("2d",{willReadFrequently:true});sc.clearRect(0,0,w,h);drawBase(sc);
  try{
   const image=sc.getImageData(0,0,w,h);
   if(grade)gradePixelData(image.data,grade);
   if(chroma&&chroma.enabled)chromaPixelData(image.data,chroma.color,chroma.tolerance,chroma.softness,chroma.despill);
   if(mask&&mask.enabled)maskPixelData(image.data,w,h,mask);
   sc.putImageData(image,0,0);ctx.drawImage(scratch,0,0,w,h);
  }catch(error){ctx.drawImage(scratch,0,0,w,h)}
 }

 function createZip(files){
  const crcTable=(()=>{const table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;table[n]=c>>>0}return table})();
  const crc32=bytes=>{let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0};
  const u16=n=>{const b=new Uint8Array(2);new DataView(b.buffer).setUint16(0,n,true);return b};
  const u32=n=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n>>>0,true);return b};
  const enc=new TextEncoder(),locals=[],centrals=[];let offset=0;
  for(const file of files){
   const name=enc.encode(file.name),bytes=file.bytes instanceof Uint8Array?file.bytes:new Uint8Array(file.bytes),crc=crc32(bytes);
   const local=[u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(bytes.length),u32(bytes.length),u16(name.length),u16(0),name,bytes];
   const localLen=local.reduce((n,x)=>n+x.length,0);locals.push(...local);
   const central=[u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(bytes.length),u32(bytes.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name];
   centrals.push(...central);offset+=localLen;
  }
  const centralSize=centrals.reduce((n,x)=>n+x.length,0),end=[u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(centralSize),u32(offset),u16(0)];
  return new Blob([...locals,...centrals,...end],{type:"application/zip"});
 }

 function speedCurveForClip(clip){
  return normalizeSpeedCurve(clip.speedCurve,clip.duration,clip.speed);
 }
 function renderGraph(canvas,clip,property){
  const ctx=canvas.getContext("2d"),w=canvas.width=canvas.clientWidth*devicePixelRatio,h=canvas.height=canvas.clientHeight*devicePixelRatio;
  ctx.clearRect(0,0,w,h);ctx.fillStyle="#101722";ctx.fillRect(0,0,w,h);
  const range=property==="opacity"?[0,100]:property==="scale"?[.1,3]:property==="x"||property==="y"?[-100,100]:property==="volume"?[0,2]:[.25,4];
  const duration=Math.max(.05,finite(clip.duration,.05)),points=property==="speed"?speedCurveForClip(clip):Array.isArray(clip.keyframes&&clip.keyframes[property])?clip.keyframes[property]:[];
  const pad=18*devicePixelRatio,iw=w-pad*2,ih=h-pad*2;
  ctx.strokeStyle="#344457";ctx.lineWidth=devicePixelRatio;
  for(let i=0;i<=4;i++){const y=pad+ih*i/4;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(w-pad,y);ctx.stroke()}
  const xy=p=>({x:pad+clamp(finite(p.time)/duration,0,1)*iw,y:pad+(1-clamp((finite(p.value)-range[0])/(range[1]-range[0]),0,1))*ih});
  if(points.length){
   ctx.strokeStyle="#58b9f4";ctx.lineWidth=2*devicePixelRatio;ctx.beginPath();
   points.forEach((p,i)=>{const q=xy(p);if(!i)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y)});ctx.stroke();
   points.forEach((p,i)=>{const q=xy(p);ctx.beginPath();ctx.fillStyle="#d8efff";ctx.arc(q.x,q.y,4*devicePixelRatio,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#278bcf";ctx.stroke()});
  }
 }
 function getGraphRange(property){
  return property==="opacity"?[0,100]:property==="scale"?[.1,3]:property==="x"||property==="y"?[-100,100]:property==="volume"?[0,2]:[.25,4];
 }
 function downloadText(text,name,mime){
  const blob=new Blob([text],{type:mime||"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
 }
 let attachedInstance=null;
 function attach(api){
  if(attachedInstance&&attachedInstance.state===api.state)return attachedInstance.value;
  let silenceResult=null,speech=null,trackPick=false,trackTarget=null,proxyBusy=false;
  const $=api.$,state=api.state;
  const toast=api.toast;
  function captions(){return state.project.clips.filter(c=>c.text).sort((a,b)=>a.start-b.start).map(c=>({start:c.start,end:c.start+c.duration,text:c.text,clip:c}))}
  function addCaptionItems(items){
   if(!items.length){toast("فایل زیرنویس معتبر نبود یا متن نداشت.");return}
   api.pushHistory();
   items.forEach(item=>api.addText(item.text,item.start,Math.max(.12,item.end-item.start),"T1"));
   api.renderAll();api.scheduleSave();toast(faNumber(items.length)+" زیرنویس به تایم‌لاین اضافه شد.");
  }
  function faNumber(n){return new Intl.NumberFormat("fa-IR").format(n)}
  function exportCaptions(){const data=buildSrt(captions());downloadText(data,(state.project.name||"PLAN")+".srt","text/srt;charset=utf-8");toast("فایل SRT ساخته شد.")}
  function startLiveSpeech(){
   const Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
   if(!Recognition){toast("این مرورگر Speech Recognition را پشتیبانی نمی‌کند. از ورود SRT/VTT استفاده کن.");return}
   if(speech){try{speech.stop()}catch(e){}speech=null;toast("رونویسی زنده متوقف شد.");return}
   const rec=new Recognition();speech=rec;rec.lang="fa-IR";rec.continuous=true;rec.interimResults=true;
   rec.onresult=e=>{
    let added=0;
    for(let i=e.resultIndex;i<e.results.length;i++){
     const result=e.results[i];if(!result.isFinal)continue;
     const text=String(result[0]&&result[0].transcript||"").trim();if(!text)continue;
     const start=Math.max(0,state.playhead);api.addText(text,start,Math.max(1.6,Math.min(6,text.length*.11)),"T1");added++;
    }
    if(added)api.renderTimeline();
   };
   rec.onerror=e=>{toast("خطای Speech Recognition: "+e.error);speech=null};
   rec.onend=()=>{speech=null};
   try{rec.start();toast("رونویسی زنده فعال شد؛ میکروفون مرورگر گفتار را دریافت می‌کند.")}catch(e){speech=null;toast("شروع Speech Recognition ناموفق بود.")}
  }
  async function analyseSilence(){
   const clip=api.selected(),asset=clip&&!clip.text&&state.assets.get(clip.assetId);
   if(!clip||!asset||asset.type!=="audio"){toast("برای تشخیص سکوت، یک کلیپ صوتی انتخاب کن.");return}
   try{
    toast("در حال تحلیل سکوت فایل صوتی…");
    const audioContext=state.audioCtx||api.ensureAudio();const buffer=await audioContext.decodeAudioData(await asset.blob.arrayBuffer());
    const from=Math.floor(clip.sourceIn*buffer.sampleRate),to=Math.min(buffer.length,Math.floor(clip.sourceOut*buffer.sampleRate));
    const data=new Float32Array(Math.max(0,to-from)),channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
    for(let i=0;i<data.length;i++){let sum=0;for(const channel of channels)sum+=channel[from+i]||0;data[i]=sum/channels.length}
    const threshold=Number($("proSilenceThreshold").value),minSilence=Number($("proSilenceMin").value),padding=Number($("proSilencePad").value);
    silenceResult={clipId:clip.id,assetId:asset.id,sourceIn:clip.sourceIn,sourceOut:clip.sourceOut,speed:clip.speed,duration:data.length/buffer.sampleRate,ranges:detectSilence(data,buffer.sampleRate,{thresholdDb:threshold,minSilence,padding}),sampleRate:buffer.sampleRate};
    const output=$("proSilenceResult");output.textContent=silenceResult.ranges.length?faNumber(silenceResult.ranges.length)+" سکوت شناسایی شد · "+silenceResult.ranges.map(r=>short(r.start)+"–"+short(r.end)).join("، "):"سکوت قابل‌توجهی پیدا نشد.";
    $("proRemoveSilence").disabled=!silenceResult.ranges.length;
    toast("تحلیل سکوت تمام شد.");
   }catch(error){console.error(error);toast("تحلیل صوت ناموفق بود: "+error.message)}
  }
  function short(sec){return sec.toFixed(2)+"s"}
  function applySilenceRemoval(){
   const clip=api.selected(),r=silenceResult;
   if(!clip||!r||clip.id!==r.clipId){toast("ابتدا همان کلیپ صوتی تحلیل‌شده را انتخاب کن.");return}
   if(clip.speedCurve&&clip.speedCurve.length){toast("برای حذف سکوت، ابتدا Speed Curve را به سرعت ثابت تبدیل کن.");return}
   const kept=keptSegments(r.duration,r.ranges),removed=r.ranges.reduce((a,x)=>a+Math.max(0,x.end-x.start),0);
   if(!kept.length||removed<=0){toast("بخش غیرساکت کافی برای حفظ وجود ندارد.");return}
   api.pushHistory();
   const original=api.clone(clip),parts=kept.map((part,index)=>{
    const c=api.clone(original);c.id=api.uid();c.sourceIn=original.sourceIn+part.start;c.sourceOut=original.sourceIn+part.end;
    c.duration=(part.end-part.start)/original.speed;c.start=original.start+kept.slice(0,index).reduce((a,x)=>a+(x.end-x.start)/original.speed,0);
    c.keyframes={};c.speedCurve=[];delete c.transitionPreviousId;delete c.transitionOverlap;delete c.transitionAddedDuration;
    return c;
   });
   const cuts=r.ranges.map(x=>({start:original.start+x.start/original.speed,end:original.start+x.end/original.speed}));
   state.project.clips=state.project.clips.filter(c=>c.id!==original.id).map(c=>{
    const start=mapTimeThroughCuts(c.start,cuts),end=mapTimeThroughCuts(c.start+c.duration,cuts);
    return {...c,start,duration:Math.max(.05,end-start)};
   }).concat(parts);
   state.project.markers=(state.project.markers||[]).map(m=>({...m,time:mapTimeThroughCuts(m.time,cuts)}));
   state.selectedClip=parts[0].id;state.playhead=mapTimeThroughCuts(state.playhead,cuts);
   silenceResult=null;api.renderAll();api.scheduleSave();toast(faNumber(parts.length)+" بخش صوتی نگه داشته شد و سکوت‌ها حذف شدند.");
  }
  async function createProxy(asset){
   const setProxyProgress=value=>{const el=$("proProxyProgress");if(el)el.textContent=value};
   if(proxyBusy){toast("یک ساخت Proxy در حال اجراست.");return}
   if(!asset||asset.type!=="video"){toast("Proxy فقط برای ویدئو ساخته می‌شود.");return}
   if(!globalThis.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){toast("این مرورگر از ساخت Proxy پشتیبانی نمی‌کند.");return}
   proxyBusy=true;
   const video=document.createElement("video"),canvas=document.createElement("canvas");video.muted=true;video.preload="auto";video.src=api.assetUrl(asset,true);
   const waitEvent=(el,event)=>new Promise((resolve,reject)=>{const done=()=>{cleanup();resolve()},fail=()=>{cleanup();reject(el.error||Error("Media decode failed"))},cleanup=()=>{el.removeEventListener(event,done);el.removeEventListener("error",fail)};el.addEventListener(event,done,{once:true});el.addEventListener("error",fail,{once:true})});
   try{
    await waitEvent(video,"loadedmetadata");const scale=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight));canvas.width=Math.max(2,Math.round(video.videoWidth*scale/2)*2);canvas.height=Math.max(2,Math.round(video.videoHeight*scale/2)*2);
    const ctx=canvas.getContext("2d"),stream=canvas.captureStream(20),mime=["video/webm;codecs=vp8","video/webm"].find(m=>MediaRecorder.isTypeSupported(m));
    if(!mime)throw Error("WebM codec unavailable");
    const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:1200000}),chunks=[];
    const stopped=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};recorder.onstop=resolve;recorder.onerror=e=>reject(e.error||Error("Proxy recorder failed"))});
    recorder.start(500);await video.play();
    await new Promise((resolve,reject)=>{
     const frame=()=>{
      if(video.ended||video.currentTime>=video.duration-.04){recorder.stop();resolve();return}
      ctx.drawImage(video,0,0,canvas.width,canvas.height);setProxyProgress(faNumber(Math.round(video.currentTime/video.duration*100))+"٪");requestAnimationFrame(frame);
     };
     video.addEventListener("error",()=>{try{recorder.stop()}catch(e){}reject(video.error||Error("Proxy video error"))},{once:true});requestAnimationFrame(frame);
    });
    await stopped;stream.getTracks().forEach(t=>t.stop());video.pause();
    const blob=new Blob(chunks,{type:mime});if(blob.size<1000)throw Error("Proxy output is empty");
    asset.proxyBlob=blob;asset.proxyMime=mime;asset.proxySize=blob.size;asset.proxyCreatedAt=Date.now();await api.dbPut("assets",asset);
    setProxyProgress("Proxy آماده · "+(blob.size/1048576).toFixed(1)+" MB");toast("Proxy محلی ساخته شد؛ فایل اصلی حفظ شده است.");
   }catch(error){console.error(error);toast("ساخت Proxy ناموفق بود: "+error.message)}
   finally{proxyBusy=false;video.pause();video.removeAttribute("src");video.load()}
  }
  async function refreshOfflineMp4Availability(button,status){
   const media=globalThis.PLANMediabunny;
   if(!media){button.disabled=true;status.textContent="موتور MP4 در این نسخه بارگذاری نشده؛ PNG Sequence در دسترس است.";return}
   if(!media.getEncodableVideoCodecs||!media.Quality){button.disabled=true;status.textContent="نسخهٔ موتور MP4 کامل نیست.";return}
   try{
    const w=$("preview").width,h=$("preview").height,fps=clamp(finite(state.project.fps,30),1,60);
    const encodable=await media.getEncodableVideoCodecs(["avc"],{width:w,height:h,frameRate:fps,quality:new media.Quality({bitrate:Math.min(16e6,Math.max(3e6,w*h*4))})});
    button.disabled=!encodable.includes("avc");
    status.textContent=button.disabled?"Encoder سخت‌افزاری/نرم‌افزاری AVC در این مرورگر در دسترس نیست؛ از PNG Sequence یا خروجی سازگار مرورگر استفاده کن.":"Encoder AVC/H.264 آماده است؛ خروجی MP4 آفلاین فعال شد.";
   }catch(error){button.disabled=true;status.textContent="بررسی H.264 ناموفق بود: "+error.message}
  }
  async function renderTimelineAudioBuffer(duration,sampleRate){
   const clips=state.project.clips.filter(c=>!c.text&&!c.muted&&c.duration>0&&c.start<duration);
   if(!clips.length||!globalThis.OfflineAudioContext)return null;
   const frameCount=Math.max(1,Math.ceil(duration*sampleRate)),offline=new OfflineAudioContext(2,frameCount,sampleRate),cache=new Map();
   const voiceClips=clips.filter(c=>c.voice);
   let connected=0;
   for(const clip of clips){
    const asset=state.assets.get(clip.assetId);if(!asset||!["audio","video"].includes(asset.type))continue;
    let buffer=cache.get(asset.id);
    if(!buffer){
     try{buffer=await offline.decodeAudioData(await asset.blob.arrayBuffer());cache.set(asset.id,buffer)}
     catch(error){console.info("PLAN offline MP4: no audio track in",asset.name);continue}
    }
    const start=clamp(finite(clip.start),0,duration),end=clamp(finite(clip.start)+finite(clip.duration),0,duration),clipDuration=end-start;
    if(clipDuration<=.005||finite(clip.sourceIn)>=buffer.duration)continue;
    const source=offline.createBufferSource();source.buffer=buffer;
    const count=128,speeds=new Float32Array(count),volumes=new Float32Array(count);
    for(let i=0;i<count;i++){
     const local=clipDuration*i/(count-1),timelineTime=start+local;
     speeds[i]=clamp(speedAt(clip.speedCurve,local,clip.speed,clip.duration),.25,4);
     let volume=clip.muted?0:(api.keyframeValue?api.keyframeValue(clip,"volume",local,clip.volume):finite(clip.volume,1));
     if(clip.fadeIn>0)volume*=Math.min(1,local/clip.fadeIn);
     if(clip.fadeOut>0)volume*=Math.min(1,(clip.duration-local)/clip.fadeOut);
     if(clip.noiseGate>0){
      const offset=clip.sourceIn+integrateSpeed(clip.speedCurve,local,clip.speed,clip.duration);
      const ix=Math.max(0,Math.min(buffer.length-1,Math.floor(offset*buffer.sampleRate)));
      let energy=0,samples=0;
      for(let j=0;j<Math.round(buffer.sampleRate*.02)&&ix+j<buffer.length;j+=4){
       let value=0;for(let ch=0;ch<buffer.numberOfChannels;ch++)value+=buffer.getChannelData(ch)[ix+j]||0;
       value/=buffer.numberOfChannels;energy+=value*value;samples++;
      }
      const rms=Math.sqrt(energy/Math.max(1,samples));if(rms<clip.noiseGate)volume*=.16;
     }
     if(clip.autoDuck&&voiceClips.some(voice=>voice.id!==clip.id&&timelineTime>=voice.start&&timelineTime<voice.start+voice.duration))volume*=.24;
     volumes[i]=Math.max(0,Math.min(2,volume));
    }
    if(speeds.length>1)source.playbackRate.setValueCurveAtTime(speeds,start,clipDuration);
    const filter=offline.createBiquadFilter(),fx=clip.audioEffect||"none";
    filter.type=fx==="radio"?"bandpass":fx==="clarity"?"highpass":fx==="warm"||fx==="bass"?"lowshelf":"peaking";
    filter.frequency.value=fx==="radio"?1500:fx==="clarity"?95:fx==="bass"?120:fx==="warm"?180:1200;
    filter.Q.value=fx==="radio"?1.1:.7;filter.gain.value=fx==="warm"?3:fx==="bass"?5:fx==="clarity"?1:0;
    const compressor=offline.createDynamicsCompressor();compressor.ratio.value=clip.compression?5:1;compressor.threshold.value=clip.compression?-26:-6;
    const gain=offline.createGain();gain.gain.setValueCurveAtTime(volumes,start,clipDuration);
    source.connect(filter);filter.connect(compressor);compressor.connect(gain);gain.connect(offline.destination);
    source.start(start,Math.max(0,clip.sourceIn));source.stop(end);connected++;
   }
   if(!connected)return null;
   return offline.startRendering();
  }
  async function renderOfflineMp4(){
   const media=globalThis.PLANMediabunny;
   if(!media){toast("موتور Mediabunny بارگذاری نشده است؛ PNG Sequence در دسترس است.");return}
   if(!state.project.clips.length){toast("تایم‌لاین خالی است.");return}
   const {Output,Mp4OutputFormat,BufferTarget,CanvasSource,AudioBufferSource,Quality,getEncodableVideoCodecs,getEncodableAudioCodecs}=media;
   const fps=clamp(finite(state.project.fps,30),1,60),duration=api.projectDuration(),count=Math.ceil(duration*fps),canvas=$("preview"),width=canvas.width,height=canvas.height;
   if(count>2400&&!globalThis.confirm("این خروجی "+faNumber(count)+" فریم دارد؛ رندر آفلاین ممکن است زمان‌بر باشد. ادامه می‌دهی؟"))return;
   const previousTime=state.playhead,wasPlaying=state.playing,wasExporting=state.exporting,oldProgress=$("proOfflineMp4Progress");
   let output=null,videoSource=null,audioSource=null,finalized=false;
   state.exporting=true;if(wasPlaying)api.stopPlayback();api.disposeAllMediaNodes();api.drawFrame();
   const setProgress=text=>{const el=$("proOfflineMp4Progress");if(el)el.textContent=text};
   try{
    const quality=new Quality({bitrate:Math.min(24e6,Math.max(3e6,width*height*4)),bitrateMode:"variable"});
    const encodable=await getEncodableVideoCodecs(["avc"],{width,height,frameRate:fps,quality});
    if(!encodable.includes("avc"))throw Error("این دستگاه Encoder سازگار با AVC/H.264 ندارد.");
    const format=new Mp4OutputFormat(),target=new BufferTarget();
    output=new Output({format,target});
    videoSource=new CanvasSource(canvas,{codec:"avc",quality,latencyMode:"quality",keyFrameInterval:2});
    output.addVideoTrack(videoSource,{frameRate:fps});
    let audioBuffer=null;
    try{audioBuffer=await renderTimelineAudioBuffer(duration,48000)}catch(audioError){console.warn("PLAN offline audio mix",audioError);setProgress("هشدار: میکس صوتی آماده نشد؛ ویدئو بدون صدا رندر می‌شود.")}
    if(audioBuffer){
     try{
      const audioCodecs=await getEncodableAudioCodecs(["aac"],{numberOfChannels:2,sampleRate:48000,quality:new Quality({bitrate:160000})});
      if(audioCodecs.includes("aac")){
       audioSource=new AudioBufferSource({codec:"aac",quality:new Quality({bitrate:160000})});
       output.addAudioTrack(audioSource);
      }else setProgress("AAC در این دستگاه موجود نیست؛ خروجی MP4 تصویرمحور خواهد بود.");
     }catch(audioError){console.warn("PLAN offline AAC unavailable",audioError)}
    }
    await output.start();
    if(audioSource){await audioSource.add(audioBuffer);audioSource.close()}
    for(let i=0;i<count;i++){
     const timestamp=i/fps;api.setPlayhead(timestamp);
     const pending=[...state.mediaNodes.values()].map(node=>node.el).filter(el=>el&&el.tagName==="VIDEO"&&el.seeking);
     if(pending.length)await Promise.all(pending.map(el=>new Promise(resolve=>{const done=()=>resolve();el.addEventListener("seeked",done,{once:true});setTimeout(done,300)})));
     await new Promise(resolve=>requestAnimationFrame(()=>resolve()));
     api.drawFrame();await videoSource.add(timestamp,1/fps);
     if(i%8===0)setProgress("رندر H.264 · "+faNumber(Math.round((i+1)/count*100))+"٪ · "+faNumber(i+1)+"/"+faNumber(count));
    }
    videoSource.close();setProgress("در حال نهایی‌کردن MP4…");await output.finalize();finalized=true;
    const buffer=target.buffer;if(!buffer||!buffer.byteLength)throw Error("فایل MP4 خالی ساخته شد.");
    const blob=new Blob([buffer],{type:"video/mp4"});api.downloadBlob(blob,(state.project.name||"PLAN-Reel").replace(/[\\/:*?"<>|]/g,"_")+"_H264.mp4");
    setProgress("MP4 آفلاین آماده · "+(blob.size/1048576).toFixed(2)+" MB");toast("رندر آفلاین H.264 تمام شد · "+niceSize(blob.size));
   }catch(error){
    console.error("PLAN offline MP4 failed",error);setProgress("رندر MP4 ناموفق: "+error.message);toast("رندر آفلاین MP4 ناموفق بود: "+error.message);
    if(output&&!finalized){try{await output.cancel()}catch(e){}}
   }finally{
    try{if(videoSource&&!finalized)videoSource.close()}catch(e){}
    try{if(audioSource&&!finalized)audioSource.close()}catch(e){}
    state.exporting=wasExporting;api.disposeAllMediaNodes();api.renderAll();api.setPlayhead(previousTime);if(wasPlaying)api.play();
   }
  }
  async function renderOfflineSequence(){
   if(!state.project.clips.length){toast("تایم‌لاین خالی است.");return}
   const fps=clamp(finite(state.project.fps,30),1,60),duration=api.projectDuration(),count=Math.ceil(duration*fps);
   if(count>1800&&!globalThis.confirm("این خروجی "+faNumber(count)+" فریم دارد و ممکن است فضای زیادی اشغال کند. ادامه می‌دهی؟"))return;
   const files=[],oldTime=state.playhead,wasPlaying=state.playing,wasExporting=state.exporting;
   if(wasPlaying)api.stopPlayback();state.exporting=true;api.disposeAllMediaNodes();api.drawFrame();
   $("proOfflineProgress").textContent="در حال رندر فریم‌ها…";
   try{
    for(let i=0;i<count;i++){
     const t=i/fps;api.setPlayhead(t);
     const pending=[...state.mediaNodes.values()].map(node=>node.el).filter(el=>el&&el.tagName==="VIDEO"&&el.seeking);
     if(pending.length)await Promise.all(pending.map(el=>new Promise(resolve=>{const done=()=>resolve();el.addEventListener("seeked",done,{once:true});setTimeout(done,250)})));
     await new Promise(resolve=>requestAnimationFrame(()=>resolve()));
     api.drawFrame();
     const blob=await new Promise(resolve=>$("preview").toBlob(resolve,"image/png"));
     if(!blob)throw Error("PNG frame encode failed");
     files.push({name:"frame-"+String(i).padStart(6,"0")+".png",bytes:new Uint8Array(await blob.arrayBuffer())});
     if(i%10===0)$("proOfflineProgress").textContent=faNumber(Math.round((i+1)/count*100))+"٪ · "+faNumber(i+1)+"/"+faNumber(count);
    }
    const zip=createZip(files);api.downloadBlob(zip,(state.project.name||"PLAN")+"_frames.zip");
    toast("Sequence آفلاین آماده شد · "+faNumber(count)+" فریم PNG");
   }catch(error){console.error(error);toast("رندر Sequence ناموفق بود: "+error.message)}
   finally{state.exporting=wasExporting;api.disposeAllMediaNodes();api.renderAll();api.setPlayhead(oldTime);if(wasPlaying)api.play()}
  }
  function renderTools(host){
   const clip=api.selected(),asset=clip&&!clip.text&&state.assets.get(clip.assetId);
   host.innerHTML='<div class="pro-tools">'+
    '<div class="library-intro"><b>PLAN Pro Tools</b><br>ابزارهای تدوین پیشرفته؛ پردازش رسانه روی همین دستگاه انجام می‌شود.</div>'+
    '<section class="pro-tool-card"><div class="section-title">زیرنویس و Transcript</div><div class="tool-row"><input id="proSubtitleFile" type="file" accept=".srt,.vtt,text/vtt,application/x-subrip" hidden><button class="btn primary" id="proImportSubtitle">ورود SRT / VTT</button><button class="btn" id="proExportSubtitle">خروجی SRT</button></div><div class="tool-row"><button class="btn" id="proSpeech">رونویسی زنده با میکروفون</button></div><p class="muted">ورود زیرنویس فایل و ویرایش متن‌ها از طریق کلیپ‌های T1. رونویسی زنده از Speech Recognition مرورگر استفاده می‌کند و رونویسی آفلاین فایل صوتی نیست.</p></section>'+
    '<section class="pro-tool-card"><div class="section-title">تشخیص سکوت و حذف مکث</div><div class="field"><label>آستانهٔ سکوت · <b id="proSilenceThresholdLabel">-42 dB</b></label><input id="proSilenceThreshold" type="range" min="-65" max="-20" value="-42"></div><div class="field"><label>حداقل مدت سکوت</label><input id="proSilenceMin" type="number" min=".1" max="3" step=".05" value=".35"></div><div class="field"><label>حاشیهٔ حفظ‌شده</label><input id="proSilencePad" type="number" min="0" max=".3" step=".01" value=".08"></div><button class="btn primary" id="proAnalyseSilence" '+(asset&&asset.type==="audio"?"":"disabled")+'>تحلیل کلیپ صوتی انتخاب‌شده</button><p id="proSilenceResult" class="muted">یک کلیپ صوتی انتخاب کن.</p><button class="btn" id="proRemoveSilence" disabled>حذف سکوت‌ها و Ripple</button></section>'+
    '<section class="pro-tool-card"><div class="section-title">Proxy و فایل‌های حجیم</div><label class="field-check"><input type="checkbox" id="proUseProxy" '+(state.project.useProxy?"checked":"")+'> استفاده از Proxy برای پیش‌نمایش (در صورت وجود)</label><button class="btn" id="proCreateProxy" '+(asset&&asset.type==="video"?"":"disabled")+'>ساخت Proxy برای ویدئوی انتخاب‌شده</button><p id="proProxyProgress" class="muted">'+(asset&&asset.proxyBlob?"Proxy موجود · "+(asset.proxySize/1048576).toFixed(1)+" MB":"Proxy محلی 640px · فایل اصلی برای خروجی حفظ می‌شود.")+'</p></section>'+
    '<section class="pro-tool-card"><div class="section-title">رندر آفلاین MP4 / H.264</div><p class="muted">با WebCodecs و Mediabunny. فقط وقتی Encoder سخت‌افزاری/نرم‌افزاری AVC در مرورگر موجود باشد فعال می‌شود؛ خروجی در زمان واقعی ضبط نمی‌شود.</p><button class="btn primary" id="proOfflineMp4" disabled>رندر Offline MP4 (H.264)</button><p id="proOfflineMp4Progress" class="muted">در حال بررسی Codec…</p></section>'+
    '<section class="pro-tool-card"><div class="section-title">رندر آفلاین فریم‌ها</div><p class="muted">Fallback تصویری برای دستگاه‌هایی که H.264 ندارند؛ فریم‌ها در ZIP ذخیره می‌شوند.</p><button class="btn" id="proOfflineRender">رندر Offline PNG Sequence</button><p id="proOfflineProgress" class="muted"></p></section>'+
    '<section class="pro-tool-card"><div class="section-title">سازگاری خروجی ویدئو</div><p id="proCodecStatus" class="muted"></p></section>'+
    '</div>';
   const by=id=>$(id);
   by("proImportSubtitle").onclick=()=>by("proSubtitleFile").click();
   by("proSubtitleFile").onchange=async e=>{try{const file=e.target.files[0];if(file){const parsed=parseSubtitles(await file.text());addCaptionItems(parsed)}}catch(error){toast("خواندن زیرنویس ناموفق بود: "+error.message)}e.target.value=""};
   by("proExportSubtitle").onclick=exportCaptions;by("proSpeech").onclick=startLiveSpeech;
   by("proSilenceThreshold").oninput=e=>by("proSilenceThresholdLabel").textContent=e.target.value+" dB";
   by("proAnalyseSilence").onclick=analyseSilence;by("proRemoveSilence").onclick=applySilenceRemoval;
   by("proCreateProxy").onclick=()=>asset&&createProxy(asset);
   by("proUseProxy").onchange=e=>{api.pushHistory();state.project.useProxy=e.target.checked;api.disposeAllMediaNodes();api.renderAll();api.scheduleSave()};
   by("proOfflineRender").onclick=renderOfflineSequence;by("proOfflineMp4").onclick=renderOfflineMp4;
   by("proCodecStatus").textContent=codecReport();refreshOfflineMp4Availability(by("proOfflineMp4"),by("proOfflineMp4Progress"));
  }
  function codecReport(){
   if(!globalThis.MediaRecorder)return "MediaRecorder در این مرورگر در دسترس نیست.";
   const mp4=MediaRecorder.isTypeSupported("video/mp4"),webm=MediaRecorder.isTypeSupported("video/webm");
   const h264=typeof globalThis.VideoEncoder!=="undefined";
   return "MP4/MediaRecorder: "+(mp4?"پشتیبانی می‌شود":"در دسترس نیست؛ خروجی WebM استفاده می‌شود")+" · WebM: "+(webm?"پشتیبانی می‌شود":"خیر")+" · WebCodecs: "+(h264?"قابل بررسی":"در دسترس نیست")+". تضمین H.264 بین همهٔ دستگاه‌ها ممکن نیست.";
  }
  function renderInspector(){
   const clip=api.selected();if(!clip)return;
   const host=$("inspector");
   const section=document.createElement("section");section.className="inspector-section pro-inspector";
   const isAudio=!clip.text&&clip.trackId.startsWith("A")||clip.trackId==="SFX";
   const properties=clip.text?["opacity","scale","x","y"]:isAudio?["volume","speed"]:["opacity","scale","x","y","speed"];
   section.innerHTML='<div class="section-title">PLAN Pro · Graph Editor و Speed Ramp</div>'+
    '<div class="field"><label>منحنی / پارامتر</label><select id="proGraphProperty">'+properties.map(p=>'<option value="'+p+'">'+({opacity:"Opacity",scale:"Scale",x:"Position X",y:"Position Y",volume:"Volume",speed:"Speed Ramp"}[p])+'</option>').join("")+'</select></div>'+
    '<canvas id="proGraph" class="pro-graph" width="640" height="180" aria-label="Graph Editor"></canvas><div class="tool-row"><button class="btn" id="proGraphAdd">افزودن نقطه در Playhead</button><button class="btn" id="proGraphRemove">حذف نزدیک‌ترین نقطه</button></div>'+
    '<div class="section-title">Color Grading حرفه‌ای</div>'+
    '<div class="field"><label>Exposure · <b id="proExposureValue"></b></label><input id="proExposure" type="range" min="-3" max="3" step=".05"></div>'+
    '<div class="field"><label>Temperature</label><input id="proTemperature" type="range" min="-100" max="100" step="1"></div>'+
    '<div class="field"><label>Tint</label><input id="proTint" type="range" min="-100" max="100" step="1"></div>'+
    '<div class="field"><label>Highlights</label><input id="proHighlights" type="range" min="-1" max="1" step=".02"></div>'+
    '<div class="field"><label>Shadows</label><input id="proShadows" type="range" min="-1" max="1" step=".02"></div>'+
    '<div class="field"><label>Gamma</label><input id="proGamma" type="range" min=".5" max="1.8" step=".02"></div>'+
    '<div class="section-title">Mask و Chroma Key</div>'+
    '<div class="field"><label>نوع ماسک</label><select id="proMask"><option value="none">بدون ماسک</option><option value="ellipse">Ellipse</option><option value="rectangle">Rectangle</option><option value="linear">Linear</option></select></div>'+
    '<div class="field-row"><div class="field"><label>مرکز X</label><input id="proMaskX" type="range" min="0" max="100" value="50"></div><div class="field"><label>مرکز Y</label><input id="proMaskY" type="range" min="0" max="100" value="50"></div></div>'+
    '<div class="field-row"><div class="field"><label>عرض</label><input id="proMaskWidth" type="range" min="5" max="100" value="78"></div><div class="field"><label>ارتفاع</label><input id="proMaskHeight" type="range" min="5" max="100" value="78"></div></div>'+
    '<div class="field"><label>Feather</label><input id="proMaskFeather" type="range" min="0" max="120" value="0"></div><label class="field-check"><input type="checkbox" id="proMaskInvert"> معکوس‌کردن ماسک</label>'+
    '<label class="field-check"><input type="checkbox" id="proChromaEnabled"> فعال‌سازی Chroma Key</label><div class="field-row"><div class="field"><label>رنگ کلید</label><input id="proChromaColor" type="color" value="#00ff00"></div><div class="field"><label>Spill</label><input id="proChromaSpill" type="range" min="0" max="1" step=".05" value=".3"></div></div><div class="field"><label>Tolerance</label><input id="proChromaTolerance" type="range" min="0" max="180" value="45"></div><div class="field"><label>Softness</label><input id="proChromaSoftness" type="range" min="1" max="120" value="35"></div>'+
    '<div class="section-title">Motion Tracking</div><button class="btn" id="proPickTrack">۱. انتخاب نقطه روی Preview</button><button class="btn primary" id="proRunTrack" '+(api.state.assets.get(clip.assetId)?.type==="video"?"":"disabled")+'>۲. رهگیری Patch و ساخت Keyframe</button><p class="muted" id="proTrackStatus">نقطه‌ای با بافت مشخص انتخاب کن؛ این رهگیری تطبیق Patch است، نه تشخیص معنایی انسان/شیء.</p>'+
    '<div class="section-title">Audio Restoration</div>'+
    '<div class="field"><label>Noise Gate · <b id="proNoiseValue"></b></label><input id="proNoise" type="range" min="0" max=".08" step=".002" value="'+finite(clip.noiseGate,0)+'"></div>'+
    '<label class="field-check"><input type="checkbox" id="proVoice" '+(clip.voice?"checked":"")+'> این کلیپ صدای گفتار است</label><label class="field-check"><input type="checkbox" id="proDucking" '+(clip.autoDuck?"checked":"")+'> کاهش خودکار موسیقی هنگام گفتار</label>'+
    (isAudio?'<label class="field-check"><input type="checkbox" id="proCompression" '+(clip.compression?"checked":"")+'> Compressor پویا</label>':'')+
    (api.state.assets.get(clip.assetId)?.type==="video"?'<button class="btn" id="proProxySelected">ساخت Proxy 640px</button>':"");
   host.append(section);
   bindInspector(section,clip,isAudio);
  }
  function commitSpeedCurveDuration(clip){
   const oldDuration=Math.max(.05,finite(clip.duration,.05)),start=finite(clip.start),end=start+oldDuration;
   const sourceSpan=Math.max(.05,finite(clip.sourceOut,clip.sourceIn+oldDuration*clip.speed)-finite(clip.sourceIn));
   const retimed=retimeSpeedCurve(clip.speedCurve,oldDuration,sourceSpan,clip.speed),newDuration=retimed.duration;
   clip.speedCurve=retimed.curve;clip.duration=newDuration;
   const delta=newDuration-oldDuration;
   if(Math.abs(delta)>.001){
    state.project.clips.forEach(other=>{if(other.id!==clip.id&&other.start>=end-.0001)other.start=Math.max(0,other.start+delta)});
    state.project.markers=(state.project.markers||[]).map(marker=>({...marker,time:marker.time>=end?Math.max(0,marker.time+delta):marker.time}));
    if(state.playhead>=end)state.playhead=Math.max(0,state.playhead+delta);
   }
   return delta;
  }
  function bindInspector(section,clip,isAudio){
   const q=id=>section.querySelector("#"+id),grade=clip.grade||(clip.grade={exposure:0,temperature:0,tint:0,highlights:0,shadows:0,gamma:1});
   ["Exposure","Temperature","Tint","Highlights","Shadows","Gamma"].forEach(name=>{
    const key=name.toLowerCase(),el=q("pro"+name);el.value=finite(grade[key],key==="gamma"?1:0);
    const update=()=>{grade[key]=Number(el.value);if(name==="Exposure")q("proExposureValue").textContent=el.value;api.drawFrame();api.scheduleSave()};
    el.onpointerdown=()=>api.pushHistory();el.oninput=update;update();
   });
   const mask=clip.mask||(clip.mask={enabled:false,type:"none",x:.5,y:.5,width:.78,height:.78,feather:0,invert:false});
   q("proMask").value=mask.type||"none";q("proMaskX").value=Math.round(finite(mask.x,.5)*100);q("proMaskY").value=Math.round(finite(mask.y,.5)*100);q("proMaskWidth").value=Math.round(finite(mask.width,.78)*100);q("proMaskHeight").value=Math.round(finite(mask.height,.78)*100);q("proMaskFeather").value=mask.feather||0;q("proMaskInvert").checked=!!mask.invert;
   q("proMask").onchange=()=>{api.pushHistory();mask.type=q("proMask").value;mask.enabled=mask.type!=="none";api.drawFrame();api.scheduleSave()};
   ["X","Y","Width","Height"].forEach(name=>{const el=q("proMask"+name);el.onpointerdown=()=>api.pushHistory();el.oninput=()=>{mask[name.toLowerCase()]=Number(el.value)/100;mask.enabled=mask.type!=="none";api.drawFrame();api.scheduleSave()}});
   q("proMaskFeather").onpointerdown=()=>api.pushHistory();q("proMaskFeather").oninput=()=>{mask.feather=Number(q("proMaskFeather").value);mask.enabled=mask.type!=="none";api.drawFrame();api.scheduleSave()};
   q("proMaskInvert").onchange=()=>{api.pushHistory();mask.invert=q("proMaskInvert").checked;api.drawFrame();api.scheduleSave()};
   const chroma=clip.chromaKey||(clip.chromaKey={enabled:false,color:"#00ff00",tolerance:45,softness:35,despill:.3});
   q("proChromaEnabled").checked=!!chroma.enabled;q("proChromaColor").value=chroma.color;q("proChromaTolerance").value=chroma.tolerance;q("proChromaSoftness").value=chroma.softness;q("proChromaSpill").value=chroma.despill;
   q("proChromaEnabled").onchange=()=>{api.pushHistory();chroma.enabled=q("proChromaEnabled").checked;api.drawFrame();api.scheduleSave()};
   ["Color","Tolerance","Softness","Spill"].forEach(name=>{const el=q("proChroma"+name),key={Color:"color",Tolerance:"tolerance",Softness:"softness",Spill:"despill"}[name];el.onpointerdown=()=>api.pushHistory();el.oninput=()=>{chroma[key]=name==="Color"?el.value:Number(el.value);api.drawFrame();api.scheduleSave()}});
   const prop=q("proGraphProperty"),canvas=q("proGraph");
   let drag=-1;
   function points(){return prop.value==="speed"?speedCurveForClip(clip):(clip.keyframes&&clip.keyframes[prop.value])||[]}
   function savePoints(list){if(prop.value==="speed")clip.speedCurve=normalizeSpeedCurve(list,clip.duration,clip.speed);else{clip.keyframes=clip.keyframes||{};clip.keyframes[prop.value]=list.sort((a,b)=>a.time-b.time)}}
   function draw(){renderGraph(canvas,clip,prop.value)}
   prop.onchange=draw;
   canvas.onpointerdown=e=>{
    const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top,range=getGraphRange(prop.value),dur=Math.max(.05,clip.duration);
    const px=x/rect.width*dur,value=range[0]+(1-y/rect.height)*(range[1]-range[0]),list=points();
    drag=list.reduce((best,p,i)=>Math.abs(finite(p.time)-px)<Math.abs(finite(list[best]?.time,1e9)-px)?i:best,-1);
    const distance=drag>=0?Math.abs(finite(list[drag].time)-px):1e9;
    api.pushHistory();
    if(distance>dur*.04){list.push({time:px,value,interpolation:"linear"});drag=list.length-1;savePoints(list)}
    canvas.setPointerCapture(e.pointerId);draw();
   };
   canvas.onpointermove=e=>{if(drag<0)return;const rect=canvas.getBoundingClientRect(),range=getGraphRange(prop.value),dur=Math.max(.05,clip.duration),list=points();
    list[drag]={...list[drag],time:clamp((e.clientX-rect.left)/rect.width*dur,0,dur),value:clamp(range[0]+(1-(e.clientY-rect.top)/rect.height)*(range[1]-range[0]),range[0],range[1])};
    savePoints(list);draw();api.drawFrame();api.scheduleSave()
   };
   const end=()=>{if(drag>=0){drag=-1;if(prop.value==="speed")commitSpeedCurveDuration(clip);api.renderTimeline();api.drawFrame();api.scheduleSave()}};
   canvas.onpointerup=end;canvas.onpointercancel=end;
   q("proGraphAdd").onclick=()=>{
    api.pushHistory();const p=prop.value,list=points(),time=clamp(state.playhead-clip.start,0,clip.duration),base=p==="speed"?speedAt(list,time,clip.speed,clip.duration):finite(clip[p],p==="opacity"?100:1);
    list.push({time,value:base,interpolation:"linear"});savePoints(list);if(p==="speed")commitSpeedCurveDuration(clip);draw();api.renderAll();api.scheduleSave();
   };
   q("proGraphRemove").onclick=()=>{
    const list=points();if(list.length<=2){toast("حداقل دو نقطه برای منحنی لازم است.");return}
    const t=state.playhead-clip.start,idx=list.reduce((best,p,i)=>Math.abs(p.time-t)<Math.abs(list[best].time-t)?i:best,0);
    api.pushHistory();list.splice(idx,1);savePoints(list);if(p==="speed")commitSpeedCurveDuration(clip);draw();api.renderAll();api.scheduleSave();
   };
   q("proNoise").onpointerdown=()=>api.pushHistory();q("proNoise").oninput=()=>{clip.noiseGate=Number(q("proNoise").value);q("proNoiseValue").textContent=clip.noiseGate.toFixed(3);api.scheduleSave()};q("proNoiseValue").textContent=finite(clip.noiseGate).toFixed(3);
   q("proVoice").onchange=()=>{api.pushHistory();clip.voice=q("proVoice").checked;api.scheduleSave()};
   q("proDucking").onchange=()=>{api.pushHistory();clip.autoDuck=q("proDucking").checked;api.scheduleSave()};
   if(isAudio&&q("proCompression"))q("proCompression").onchange=()=>{api.pushHistory();clip.compression=q("proCompression").checked;api.scheduleSave()};
   q("proPickTrack").onclick=()=>{trackPick=true;trackTarget=null;q("proTrackStatus").textContent="اکنون روی سوژه در Preview کلیک کن.";toast("روی نقطهٔ موردنظر در Preview کلیک کن.")};
   q("proRunTrack").onclick=async()=>{if(!trackTarget){toast("ابتدا نقطهٔ رهگیری را روی Preview انتخاب کن.");return}try{q("proTrackStatus").textContent="در حال رهگیری فریم‌ها…";await trackClip(clip,trackTarget,q("proTrackStatus"));q("proTrackStatus").textContent="رهگیری تمام شد؛ Keyframeهای X/Y ساخته شدند.";api.renderTimeline();api.drawFrame();api.scheduleSave()}catch(error){console.error(error);q("proTrackStatus").textContent="رهگیری ناموفق: "+error.message}};
   const proxyButton=q("proProxySelected");if(proxyButton)proxyButton.onclick=()=>createProxy(api.state.assets.get(clip.assetId));
   draw();
  }
  async function trackClip(clip,target,status){
   const asset=state.assets.get(clip.assetId);if(!asset||asset.type!=="video")throw Error("Select a video clip");
   const video=document.createElement("video");video.muted=true;video.preload="auto";video.src=api.assetUrl(asset,true);
   const wait=()=>new Promise((resolve,reject)=>{video.onloadeddata=resolve;video.onerror=()=>reject(video.error||Error("Video decode failed"))});
   await wait();const width=320,height=Math.max(90,Math.round(320*video.videoHeight/video.videoWidth)),canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;const ctx=canvas.getContext("2d",{willReadFrequently:true});
   const seek=async time=>{video.currentTime=clamp(time,0,Math.max(0,video.duration-.04));await new Promise(resolve=>{if(video.seeking)video.addEventListener("seeked",resolve,{once:true});else{const cb=()=>{video.removeEventListener("seeked",cb);resolve()};video.addEventListener("seeked",cb,{once:true});setTimeout(resolve,120)}});ctx.drawImage(video,0,0,width,height);return ctx.getImageData(0,0,width,height).data};
   const localTarget={x:clamp(target.x,0,1)*width,y:clamp(target.y,0,1)*height};
   let previous=await seek(clip.sourceIn),point=localTarget,reference=localTarget,frames=[],step=Math.max(.25,1/Math.max(1,finite(state.project.fps,30))*12);
   for(let t=0;t<=clip.duration+.001;t+=step){
    const sourceTime=clip.sourceIn+integrateSpeed(clip.speedCurve,t,clip.speed,clip.duration);
    const current=await seek(sourceTime),match=patchMatch(previous,current,width,height,point,{patchRadius:5,searchRadius:24,step:2});
    point={x:match.x,y:match.y};frames.push({time:Math.min(t,clip.duration),valueX:(reference.x-point.x)/width*100,valueY:(reference.y-point.y)/height*100,score:match.score});
    previous=current;if(status)status.textContent="رهگیری "+faNumber(Math.min(100,Math.round(t/clip.duration*100)))+"٪ · خطای Patch "+match.score.toFixed(1);
   }
   video.removeAttribute("src");video.load();
   clip.keyframes=clip.keyframes||{};
   clip.keyframes.x=frames.map(p=>({time:p.time,value:finite(clip.x)+p.valueX,interpolation:"linear"}));
   clip.keyframes.y=frames.map(p=>({time:p.time,value:finite(clip.y)+p.valueY,interpolation:"linear"}));
   return frames;
  }
  const preview=$("preview");
  if(preview)preview.addEventListener("click",e=>{
   if(!trackPick)return;trackPick=false;const r=preview.getBoundingClientRect();trackTarget={x:clamp((e.clientX-r.left)/r.width,0,1),y:clamp((e.clientY-r.top)/r.height,0,1)};
   const status=$("proTrackStatus");if(status)status.textContent="نقطه انتخاب شد: "+Math.round(trackTarget.x*100)+"٪ / "+Math.round(trackTarget.y*100)+"٪";
  });
  const instance={renderTools,renderInspector,exportCaptions,parseSubtitles,detectSilence,createProxy,renderOfflineSequence,getTrackTarget:()=>trackTarget};attachedInstance={state:api.state,value:instance};return instance;
 }
 return Object.freeze({PROPERTIES,normalizeSpeedCurve,speedAt,integrateSpeed,retimeSpeedCurve,splitSpeedCurve,parseTimestamp,parseSubtitles,timestampSrt,buildSrt,detectSilence,keptSegments,mapTimeThroughCuts,splitKeyframesAt,gradePixelData,chromaPixelData,maskPixelData,patchMatch,renderProcessed,createZip,attach});
});

(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;if(root)root.PLANStudioWorkflow=api})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const OUTPUT_PRESETS=[{id:"reels",label:"Reels / Story",description:"ویدئوی عمودی",aspect:"9:16",quality:1080},{id:"youtube",label:"YouTube",description:"ویدئوی افقی",aspect:"16:9",quality:1080},{id:"square",label:"Square",description:"پست مربعی",aspect:"1:1",quality:1080},{id:"portrait",label:"Portrait 4:5",description:"پست پرتره",aspect:"4:5",quality:1080}];
const TITLE_STYLES={lower:{position:"bottom",fontSize:54,color:"#ffffff",textBg:true,stroke:true,fadeIn:.3,fadeOut:.35,align:"right"},headline:{position:"center",fontSize:78,color:"#ffffff",textBg:false,stroke:true,fadeIn:.35,fadeOut:.35,align:"center"},chapter:{position:"top",fontSize:58,color:"#ffe1a6",textBg:true,stroke:true,fadeIn:.25,fadeOut:.3,align:"center"}};
const CAPTION_STYLES={clean:{fontSize:42,color:"#ffffff",textBg:false,stroke:true,position:"bottom",align:"center"},boxed:{fontSize:40,color:"#ffffff",textBg:true,stroke:false,position:"bottom",align:"center"},cinematic:{fontSize:46,color:"#ffe3b0",textBg:true,stroke:true,position:"bottom",align:"center"},editorial:{fontSize:38,color:"#f3f6fb",textBg:false,stroke:true,position:"center",align:"center"}};
const CHECKLIST=[{id:"story",label:"روایت و ترتیب نماها بازبینی شد"},{id:"audio",label:"صدای گفتار و موسیقی کنترل شد"},{id:"captions",label:"زیرنویس و املای نام‌ها بررسی شد"},{id:"branding",label:"لوگو و هویت بصری بررسی شد"},{id:"ending",label:"پایان‌بندی و فریم آخر کنترل شد"},{id:"backup",label:"نسخه پشتیبان پروژه ذخیره شد"}];
const ASSOCIATION_EVENT_BLUEPRINT={
 name:"گزارش مراسم | انجمن علمی مدیریت صنعتی",duration:45,aspect:"9:16",quality:1080,fps:30,exportProfile:"reels",
 markers:[
  {time:0,label:"شروع · بنر و نمای باز",color:"#e7bd72"},
  {time:4.5,label:"فضای مراسم و ورود",color:"#78c69a"},
  {time:9,label:"گزیده سخنرانی‌ها",color:"#e9a86b"},
  {time:24,label:"واکنش حضار و تعامل",color:"#70b7e5"},
  {time:33,label:"جمع‌بندی و عکس گروهی",color:"#78c69a"},
  {time:39.5,label:"فریزفریم و شاتر",color:"#e7bd72"},
  {time:44.5,label:"پایان و هویت انجمن",color:"#d8879b"}
 ],
 shots:[
  {start:0,end:4.5,label:"افتتاحیه",instruction:"بنر انجمن، نمای باز سالن و یک یا دو جزئیات هویتی؛ کات‌ها کوتاه و واضح باشند."},
  {start:4.5,end:9,label:"فضای مراسم",instruction:"ورود، آماده‌سازی، حضار و جزئیات محیط؛ از نماهای لرزان یا تکراری صرف‌نظر کن."},
  {start:9,end:24,label:"سخنرانی",instruction:"دو یا سه گزیده کوتاه و پیوسته از نکات مهم؛ صدای گفتار واضح و نام/سمت سخنران فقط پس از تطبیق ثبت شود."},
  {start:24,end:33,label:"واکنش و تعامل",instruction:"واکنش مخاطبان، پرسش‌وپاسخ، تشویق و تعامل واقعی؛ نماها را با ریتم موسیقی هماهنگ کن."},
  {start:33,end:39.5,label:"جمع‌بندی",instruction:"نمای گروهی، تشکر یا لحظه پایانی مستند؛ از ساختن رویداد یا نقل‌قول غیرواقعی خودداری کن."},
  {start:39.5,end:45,label:"پایان",instruction:"بهترین فریم واقعی را Freeze کن، شاتر را روی آن نگه دار و هویت انجمن را نمایش بده."}
 ],
 titles:[
  {text:"گزارش تصویری مراسم",start:.3,duration:3.5,style:"headline"},
  {text:"انجمن علمی مدیریت صنعتی",start:.45,duration:3.35,style:"lower"},
  {text:"گزیده سخنرانی",start:9.2,duration:2.4,style:"chapter"},
  {text:"تعامل و واکنش‌ها",start:24.2,duration:2.5,style:"chapter"},
  {text:"لحظه‌های پایانی",start:33.2,duration:2.4,style:"chapter"},
  {text:"انجمن علمی مدیریت صنعتی",start:40.25,duration:4.25,style:"lower"}
 ],
 brief:[
  "خروجی هدف: Reels عمودی 9:16، وضوح 1080، نرخ 30fps و مدت 45 ثانیه.",
  "۰–۴٫۵ ثانیه: بنر انجمن و نمای باز سالن؛ هویت رویداد باید از همان ابتدا روشن باشد.",
  "۴٫۵–۹ ثانیه: فضای مراسم، ورود و جزئیات؛ از نماهای واقعی و کوتاه استفاده کن.",
  "۹–۲۴ ثانیه: ۲ یا ۳ گزیده قوی از سخنرانی. جمله‌ها را از وسط معنا قطع نکن؛ صدای اصلی را بر موسیقی مقدم کن.",
  "پس از انتخاب سخنران، یک Lower Third اضافه کن و نام و سمت را فقط از منبع معتبر وارد کن.",
  "۲۴–۳۳ ثانیه: واکنش حضار، پرسش‌وپاسخ و تعامل؛ کات‌ها را با ضرب موسیقی هماهنگ کن. ابتدا موسیقی را وارد و BPM واقعی آن را مشخص کن.",
  "۳۳–۳۹٫۵ ثانیه: جمع‌بندی، تشویق یا عکس گروهی؛ از تصاویر تکراری پرهیز کن.",
  "۳۹٫۵–۴۵ ثانیه: روی بهترین فریم واقعی توقف کن، Freeze Frame بزن و پایان را با شاتر و نام انجمن ببند.",
  "میکس: موسیقی زیر گفتار Duck شود؛ Peak صدای کلیپ مستقل را در صورت نیاز تنظیم کن؛ قبل از خروجی Preflight و بازبینی شنیداری انجام بده.",
  "این پروژه فوتیج واقعی ندارد و فقط ساختار تدوین، عنوان‌ها، Markerها و افکت شاتر را آماده می‌کند."
 ].join("\n")
};
function buildAssociationEventBlueprint(){return JSON.parse(JSON.stringify(ASSOCIATION_EVENT_BLUEPRINT));}
let A=null,lastAuto=0,overlay=null,listener=false;const q=id=>document.getElementById(id),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),copy=x=>JSON.parse(JSON.stringify(x));
function beatGridTimes(duration,bpm,subdivision,offset){const tempo=clamp(Number(bpm)||120,30,300),div=clamp(Number(subdivision)||1,1,4),step=60/tempo/div,start=Math.max(0,Number(offset)||0),end=Math.max(0,Number(duration)||0),out=[];for(let i=0,t=start;t<=end+1e-6&&out.length<240;i++,t=start+i*step)out.push(Number(t.toFixed(4)));return out}
function validateProject(project,assets){const issues=[],clips=Array.isArray(project&&project.clips)?project.clips:[],tracks=new Set((project&&project.tracks||[]).map(t=>t.id)),map=assets instanceof Map?assets:new Map((Array.isArray(assets)?assets:[]).map(a=>[a.id,a]));const add=(level,code,message,clipId)=>issues.push({level,code,message,clipId:clipId||null});if(!clips.length)add("warning","empty","تایم‌لاین خالی است.");let visual=0,text=0,audio=0;clips.forEach((c,i)=>{const label=c.text?"متن "+(i+1):"کلیپ "+(i+1);if(!Number.isFinite(Number(c.start))||Number(c.start)<0)add("error","invalid-start",label+" شروع زمانی معتبر ندارد.",c.id);if(!Number.isFinite(Number(c.duration))||Number(c.duration)<=0)add("error","invalid-duration",label+" مدت معتبر ندارد.",c.id);if(c.text){text++;if(!String(c.text).trim())add("warning","empty-title",label+" خالی است.",c.id)}else{const asset=map.get(c.assetId);if(!asset)add("error","missing-media",label+" فایل اصلی آن در دسترس نیست.",c.id);else{if(asset.type==="audio")audio++;else visual++;if(asset.duration>0&&asset.type!=="image"&&Number(c.sourceOut)>asset.duration+.25)add("warning","source-overrun",label+" از انتهای فایل اصلی جلوتر می‌رود.",c.id);if(Number(c.sourceIn)<0)add("error","invalid-source-in",label+" نقطه شروع منبع منفی دارد.",c.id)}}if(c.trackId&&!tracks.has(c.trackId))add("warning","missing-track",label+" به ترک ناموجود متصل است.",c.id)});if(!visual)add("warning","no-visual","کلیپ تصویری وجود ندارد.");if(!text)add("info","no-text","لایه عنوان یا زیرنویس وجود ندارد.");if(!audio)add("info","no-audio-lane","کلیپ صوتی مستقل وجود ندارد؛ صدای داخل ویدئو ممکن است کافی باشد.");const unused=Array.from(map.keys()).filter(id=>!clips.some(c=>c.assetId===id));if(unused.length)add("info","unused-media",unused.length+" رسانه استفاده نشده در Bin وجود دارد.");if(!["9:16","16:9","1:1","4:5"].includes(project&&project.aspect))add("warning","aspect","نسبت تصویر پروژه ناشناخته است.");return{issues,errors:issues.filter(x=>x.level==="error"),warnings:issues.filter(x=>x.level==="warning"),info:issues.filter(x=>x.level==="info"),ok:!issues.some(x=>x.level==="error"),clipCount:clips.length,assetCount:map.size}}
function applyTextStyle(clip,style){return Object.assign({},clip,{fontSize:style.fontSize,color:style.color,textBg:!!style.textBg,stroke:!!style.stroke,position:style.position||"bottom",align:style.align||"center"})}
function createMarker(time,label,color,uid){return{id:uid?uid():"marker-"+Math.round(time*1000),time:Math.max(0,Number(time)||0),label:String(label||"Marker").slice(0,48),color:color||"#e7bd72"}}
function ensureOverlay(){if(overlay&&overlay.isConnected)return overlay;const host=document.querySelector(".monitor-wrap");if(!host)return null;host.classList.add("wf-monitor-host");overlay=document.createElement("div");overlay.id="wfGuidesOverlay";overlay.className="wf-guide-overlay";overlay.setAttribute("aria-hidden","true");overlay.innerHTML='<i class="wf-guide-v v1"></i><i class="wf-guide-v v2"></i><i class="wf-guide-h h1"></i><i class="wf-guide-h h2"></i><i class="wf-guide-safe"></i><span>SAFE AREA · PREVIEW ONLY</span>';host.append(overlay);return overlay}
function updateGuides(on){const el=ensureOverlay();if(el){el.classList.toggle("is-visible",!!on);el.setAttribute("aria-hidden",on?"false":"true")}}
function deleteSnapshots(ids){if(!A||!A.state.db||!ids.length)return Promise.resolve();return new Promise((ok,no)=>{const tx=A.state.db.transaction("snapshots","readwrite"),store=tx.objectStore("snapshots");ids.forEach(id=>store.delete(id));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})}
async function createSnapshot(silent){if(!A||!A.state.db)throw Error("ذخیره‌سازی آماده نیست");const p=A.state.project,record={id:A.uid(),projectId:p.id,projectName:p.name||"پروژه بدون نام",createdAt:Date.now(),project:copy(p)};await A.dbPut("snapshots",record);const all=(await A.dbAll("snapshots")).filter(x=>x.projectId===p.id).sort((a,b)=>b.createdAt-a.createdAt);if(all.length>10)await deleteSnapshots(all.slice(10).map(x=>x.id));lastAuto=Date.now();if(!silent)A.toast("نسخه پشتیبان ذخیره شد.");return record}
async function loadSnapshots(allProjects){if(!A||!A.state.db)return[];const items=await A.dbAll("snapshots");return items.filter(x=>allProjects||x.projectId===A.state.project.id).sort((a,b)=>b.createdAt-a.createdAt).slice(0,allProjects?50:10)}
async function captureOnSave(){if(!A||!A.state.db)return;const p=A.state.project,now=Date.now();if((!p.clips||!p.clips.length)&&!p.productionBrief)return;if(now-lastAuto<180000)return;const recent=await loadSnapshots();if(recent.length&&now-recent[0].createdAt<180000){lastAuto=recent[0].createdAt;return}lastAuto=now;try{await createSnapshot(true)}catch(e){lastAuto=0;throw e}}
function renderMarkers(){const host=q("wfMarkerList");if(!A||!host)return;host.innerHTML="";const markers=(A.state.project.markers||[]).slice().sort((a,b)=>a.time-b.time);if(!markers.length){const p=document.createElement("p");p.className="wf-muted";p.textContent="هنوز Marker ثبت نشده است.";host.append(p);return}markers.forEach((m,i)=>{const row=document.createElement("div");row.className="wf-marker";const jump=document.createElement("button");jump.className="wf-marker-jump";jump.textContent=stamp(m.time);jump.onclick=()=>A.setPlayhead(m.time);const name=document.createElement("input");name.className="wf-marker-name";name.value=m.label||"Marker "+(i+1);name.maxLength=48;name.onchange=()=>{A.pushHistory();m.label=name.value.trim()||"Marker "+(i+1);A.renderTimeline();A.scheduleSave()};const color=document.createElement("input");color.type="color";color.className="wf-marker-color";color.value=/^#[0-9a-f]{6}$/i.test(m.color||"")?m.color:"#e7bd72";color.onchange=()=>{A.pushHistory();m.color=color.value;A.renderTimeline();A.scheduleSave()};const del=document.createElement("button");del.className="wf-icon-btn";del.textContent="×";del.onclick=()=>{A.pushHistory();A.state.project.markers=A.state.project.markers.filter(x=>x!==m);A.renderTimeline();A.scheduleSave();renderMarkers()};row.append(jump,name,color,del);host.append(row)})}
function stamp(t){const n=Math.max(0,Number(t)||0);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(Math.floor(n%60)).padStart(2,"0")+"."+String(Math.floor(n%1*100)).padStart(2,"0")}
function renderSnapshotOptions(items){const sel=q("wfSnapshotSelect");if(!sel)return;sel.innerHTML="";const first=document.createElement("option");first.value="";first.textContent=items.length?"انتخاب نسخه قبلی":"نسخه‌ای وجود ندارد";sel.append(first);items.forEach(x=>{const op=document.createElement("option");op.value=x.id;op.textContent=new Date(x.createdAt).toLocaleString("fa-IR")+" · "+x.projectName;sel.append(op)});q("wfSnapshotCount").textContent=items.length+" نسخه"}
async function refreshSnapshots(){try{const x=await loadSnapshots(true);renderSnapshotOptions(x);return x}catch(e){if(q("wfSnapshotStatus"))q("wfSnapshotStatus").textContent="خطا: "+e.message;return[]}}
function renderChecklist(){const host=q("wfChecklist");if(!host||!A)return;host.innerHTML="";const checks=A.state.project.productionChecks||{};CHECKLIST.forEach(item=>{const label=document.createElement("label");label.className="wf-check";const input=document.createElement("input");input.type="checkbox";input.checked=!!checks[item.id];input.onchange=()=>{A.pushHistory();A.state.project.productionChecks=A.state.project.productionChecks||{};A.state.project.productionChecks[item.id]=input.checked;A.scheduleSave();renderChecklist()};const span=document.createElement("span");span.textContent=item.label;label.append(input,span);host.append(label)});const n=CHECKLIST.filter(x=>checks[x.id]).length,foot=document.createElement("span");foot.className="wf-muted";foot.textContent=n+" از "+CHECKLIST.length+" مورد انجام شده";host.append(foot)}
function updateNormalizeButton(){const b=q("wfNormalize");if(!b||!A)return;const c=A.selected(),a=c&&A.state.assets.get(c.assetId);b.disabled=!(a&&a.type==="audio")}
function renderTools(host){if(!A||!host)return;host.classList.add("wf-tools");host.innerHTML=[
 '<section class="wf-card wf-association-card"><b>قالب آماده گزارش مراسم انجمن</b><p class="wf-muted">پروژه ۴۵ ثانیه‌ای 9:16 با ۷ Marker، ۶ لایه عنوان، ساختار نماها و افکت شاتر. پروژه فعلی پیش از جایگزینی Snapshot می‌شود؛ رسانه‌های کتابخانه دست‌نخورده می‌مانند.</p><button class="btn primary" id="wfBuildAssociationTemplate">ساخت پروژه آماده مراسم انجمن</button><span id="wfAssociationStatus" class="wf-muted">بعد از ساخت، ویدئوهای اصلی را روی ترک‌های V1/V2 قرار بده و متن‌های لازم را اصلاح کن.</span></section>',

'<section class="wf-card"><b>۱ · Markerهای هوشمند</b><div class="wf-row"><input id="wfMarkerLabel" maxlength="48" placeholder="نام نشانگر"><input id="wfMarkerColor" type="color" value="#e7bd72"><button class="btn primary" id="wfAddMarker">ثبت در Playhead</button></div><div id="wfMarkerList" class="wf-marker-list"></div></section>',
'<section class="wf-card"><b>۲ · Beat Grid</b><div class="wf-fields"><label>BPM<input id="wfBpm" type="number" min="30" max="300" value="'+(A.state.project.tempo&&A.state.project.tempo.bpm||100)+'"></label><label>تقسیم ضرب<select id="wfSubdivision"><option value="1">هر ضرب</option><option value="2">نیم‌ضرب</option><option value="4">ربع‌ضرب</option></select></label><label>Offset<input id="wfBeatOffset" type="number" min="0" step=".01" value="'+(A.state.project.tempo&&A.state.project.tempo.offset||0)+'"></label></div><button class="btn" id="wfBeatBuild">ساخت Markerهای ضرب</button><span id="wfBeatStatus" class="wf-muted"></span></section>',
'<section class="wf-card"><b>۳ · کنترل کیفیت پیش از خروجی</b><p class="wf-muted">رسانه گم‌شده، زمان نامعتبر، عبور از محدوده فایل اصلی و فایل‌های استفاده‌نشده.</p><button class="btn primary" id="wfRunQC">اجرای Preflight</button><div id="wfQCResults" class="wf-qc-results"></div></section>',
'<section class="wf-card"><b>۴ · Brief و چک‌لیست تولید</b><textarea id="wfBrief" rows="3" placeholder="هدف، مخاطب، پیام اصلی، ترتیب نماها و نکات تحریریه…"></textarea><div id="wfChecklist" class="wf-checklist"></div></section>',
'<section class="wf-card"><b>۵ · پروفایل خروجی</b><div class="wf-profile-grid">'+OUTPUT_PRESETS.map(p=>'<button class="wf-profile" data-profile="'+p.id+'"><b>'+p.label+'</b><small>'+p.description+' · '+p.aspect+' · '+p.quality+'p</small></button>').join("")+'</div><p class="wf-muted">نسبت قاب و وضوح پروژه تغییر می‌کند؛ کدک تابع پشتیبانی مرورگر است.</p></section>',
'<section class="wf-card"><b>۶ · Safe Area و ترکیب‌بندی</b><label class="wf-toggle"><input id="wfGuidesToggle" type="checkbox"> نمایش خطوط یک‌سوم و محدوده امن</label><p class="wf-muted">فقط روی Preview؛ وارد خروجی نمی‌شود.</p></section>',
'<section class="wf-card"><b>۷ · عنوان و Lower Third</b><input id="wfTitleText" maxlength="100" value="نام سخنران یا عنوان بخش"><div class="wf-fields"><label>قالب<select id="wfTitlePreset"><option value="lower">Lower Third</option><option value="headline">عنوان مرکزی</option><option value="chapter">عنوان فصل</option></select></label><label>مدت<input id="wfTitleDuration" type="number" min=".5" max="30" step=".5" value="4"></label></div><button class="btn primary" id="wfAddTitle">افزودن عنوان</button></section>',
'<section class="wf-card"><b>۸ · یکپارچه‌سازی زیرنویس</b><div class="wf-row"><select id="wfCaptionStyle"><option value="clean">Clean</option><option value="boxed">Boxed</option><option value="cinematic">Cinematic</option><option value="editorial">Editorial</option></select><button class="btn" id="wfApplyCaption">اعمال روی تمام متن‌ها</button></div><span id="wfCaptionStatus" class="wf-muted"></span></section>',
'<section class="wf-card"><b>۹ · نرمال‌سازی Peak صدا</b><div class="wf-row"><label>Target dBFS<input id="wfTargetDb" type="number" min="-12" max="-.1" step=".5" value="-1"></label><button class="btn" id="wfNormalize">نرمال‌سازی کلیپ انتخاب‌شده</button></div><span id="wfNormalizeStatus" class="wf-muted">برای کلیپ صوتی مستقل؛ LUFS یا حذف نویز نیست.</span></section>',
'<section class="wf-card"><b>۱۰ · نسخه‌های پشتیبان و بازیابی</b><div class="wf-row"><button class="btn primary" id="wfCreateSnapshot">ذخیره Snapshot</button><button class="btn" id="wfRefreshSnapshots">تازه‌سازی فهرست</button></div><select id="wfSnapshotSelect"></select><div class="wf-row"><button class="btn" id="wfRestoreSnapshot">بازیابی نسخه</button><span id="wfSnapshotCount" class="wf-muted"></span></div><span id="wfSnapshotStatus" class="wf-muted">خودکار پس از ذخیره، حداقل هر ۳ دقیقه؛ نگهداری ۱۰ نسخه اخیر.</span></section>'
].join("");bindTools();renderMarkers();renderChecklist();q("wfBrief").value=A.state.project.productionBrief||"";const setting=A.state.project.workflowSettings||{};q("wfGuidesToggle").checked=!!setting.showGuides;updateGuides(!!setting.showGuides);refreshSnapshots();updateNormalizeButton()}
function bindTools(){
q("wfBuildAssociationTemplate").onclick=createAssociationEventProject;
q("wfAddMarker").onclick=()=>{A.pushHistory();A.state.project.markers=A.state.project.markers||[];const label=q("wfMarkerLabel").value.trim()||"Marker "+(A.state.project.markers.length+1);A.state.project.markers.push(createMarker(A.state.playhead,label,q("wfMarkerColor").value,A.uid));A.renderTimeline();A.scheduleSave();renderMarkers()};
q("wfBeatBuild").onclick=()=>{const bpm=clamp(Number(q("wfBpm").value)||100,30,300),sub=Number(q("wfSubdivision").value)||1,offset=Math.max(0,Number(q("wfBeatOffset").value)||0),duration=Math.max(1,A.projectDuration()||45),times=beatGridTimes(duration,bpm,sub,offset);A.pushHistory();A.state.project.tempo={bpm,subdivision:sub,offset};const markers=A.state.project.markers||[],fresh=times.filter(t=>!markers.some(m=>Math.abs(Number(m.time)-t)<.035));fresh.forEach((t,i)=>markers.push(createMarker(t,"♩ "+bpm+" · "+(i+1),"#58a6d8",A.uid)));A.state.project.markers=markers;A.renderTimeline();A.scheduleSave();renderMarkers();q("wfBeatStatus").textContent=fresh.length+" نشانگر تازه از "+times.length+" ضرب."};
q("wfRunQC").onclick=()=>{const r=validateProject(A.state.project,A.state.assets),host=q("wfQCResults");host.innerHTML="";const sum=document.createElement("div");sum.className="wf-qc-summary";sum.textContent=r.errors.length+" خطا · "+r.warnings.length+" هشدار · "+r.info.length+" نکته";host.append(sum);if(!r.issues.length){const p=document.createElement("p");p.className="wf-ok";p.textContent="مشکل شناخته‌شده‌ای پیدا نشد؛ بازبینی انسانی همچنان لازم است.";host.append(p)}r.issues.forEach(issue=>{const row=document.createElement("div");row.className="wf-qc-item "+issue.level;const text=document.createElement("span");text.textContent=issue.message;row.append(text);if(issue.clipId){const go=document.createElement("button");go.className="wf-icon-btn";go.textContent="رفتن";go.onclick=()=>{const c=A.state.project.clips.find(x=>x.id===issue.clipId);if(c){A.state.selectedClip=c.id;A.setPlayhead(c.start);A.renderAll()}};row.append(go)}host.append(row)})};
q("wfBrief").oninput=()=>{A.state.project.productionBrief=q("wfBrief").value.slice(0,4000);A.scheduleSave()};
document.querySelectorAll("[data-profile]").forEach(b=>b.onclick=()=>{const p=OUTPUT_PRESETS.find(x=>x.id===b.dataset.profile);if(!p)return;A.pushHistory();A.state.project.aspect=p.aspect;A.state.project.quality=p.quality;A.state.project.exportProfile=p.id;q("aspect").value=p.aspect;q("quality").value=String(p.quality);A.setCanvasSize();A.renderAll();A.scheduleSave();A.toast("پروفایل "+p.label+" اعمال شد.")});
q("wfGuidesToggle").onchange=()=>{A.state.project.workflowSettings=A.state.project.workflowSettings||{};A.state.project.workflowSettings.showGuides=q("wfGuidesToggle").checked;updateGuides(q("wfGuidesToggle").checked);A.scheduleSave()};
q("wfAddTitle").onclick=()=>{const text=q("wfTitleText").value.trim();if(!text){A.toast("متن عنوان را وارد کن.");return}A.pushHistory();const clip=A.addText(text,A.state.playhead,clamp(Number(q("wfTitleDuration").value)||4,.5,30),"T1");Object.assign(clip,copy(TITLE_STYLES[q("wfTitlePreset").value]||TITLE_STYLES.lower));clip.fontFamily="Vazirmatn";A.state.selectedClip=clip.id;A.renderAll();A.scheduleSave()};
q("wfApplyCaption").onclick=()=>{const style=CAPTION_STYLES[q("wfCaptionStyle").value]||CAPTION_STYLES.clean,targets=A.state.project.clips.filter(c=>c.text);if(!targets.length){q("wfCaptionStatus").textContent="لایه متنی وجود ندارد.";return}A.pushHistory();targets.forEach(c=>Object.assign(c,applyTextStyle(c,style)));A.renderAll();A.scheduleSave();q("wfCaptionStatus").textContent="استایل روی "+targets.length+" لایه اعمال شد."};
q("wfNormalize").onclick=normalizeAudio;
q("wfCreateSnapshot").onclick=async()=>{try{await createSnapshot(false);await refreshSnapshots();q("wfSnapshotStatus").textContent="Snapshot ذخیره شد."}catch(e){q("wfSnapshotStatus").textContent="خطا: "+e.message}};
q("wfRefreshSnapshots").onclick=refreshSnapshots;
q("wfRestoreSnapshot").onclick=async()=>{const id=q("wfSnapshotSelect").value;if(!id){A.toast("یک نسخه را انتخاب کن.");return}const item=(await loadSnapshots(true)).find(x=>x.id===id);if(!item){await refreshSnapshots();return}if(!window.confirm("پروژه فعلی با نسخه انتخابی جایگزین شود؟ قبل از آن از وضعیت فعلی Snapshot می‌گیریم."))return;try{await createSnapshot(true);A.stopPlayback();A.pushHistory();A.state.project=copy(item.project);A.state.selectedClip=null;A.state.playhead=0;A.renderAll();A.scheduleSave();await refreshSnapshots();q("wfSnapshotStatus").textContent="نسخه بازیابی شد."}catch(e){q("wfSnapshotStatus").textContent="خطا: "+e.message}};
q("wfTargetDb").onchange=()=>{q("wfTargetDb").value=String(clamp(Number(q("wfTargetDb").value)||-1,-12,-.1))};
}
async function createAssociationEventProject(){
 if(!A||!A.state.db){if(A)A.toast("ذخیره‌سازی پروژه هنوز آماده نیست.");return}
 if(!window.confirm("یک پروژه تازه ۴۵ ثانیه‌ای برای گزارش مراسم انجمن ساخته شود؟ پروژه فعلی ابتدا ذخیره و Snapshot می‌شود؛ رسانه‌های واردشده حذف نمی‌شوند."))return;
 const status=q("wfAssociationStatus");
 if(status)status.textContent="در حال ذخیره پروژه قبلی و ساخت قالب…";
 const blueprint=buildAssociationEventBlueprint();
 try{
  const previous=A.state.project;
  previous.updatedAt=Date.now();
  previous.name=q("projectName")?q("projectName").value.trim()||previous.name:previous.name;
  await A.dbPut("projects",previous);
  if((previous.clips&&previous.clips.length)||(previous.markers&&previous.markers.length)||previous.productionBrief)await createSnapshot(true);
  const tracks=copy(previous.tracks||[]);
  if(!tracks.some(t=>t.kind==="text"))tracks.push({id:"T1",name:"متن و زیرنویس",kind:"text"});
  if(!tracks.some(t=>t.id==="SFX"))tracks.push({id:"SFX",name:"افکت صوتی",kind:"audio"});
  const textTrack=tracks.find(t=>t.kind==="text").id;
  A.stopPlayback();
  A.state.project={
   id:A.uid(),name:blueprint.name,aspect:blueprint.aspect,quality:blueprint.quality,fps:blueprint.fps,
   duration:blueprint.duration,tracks,clips:[],markers:blueprint.markers.map(m=>createMarker(m.time,m.label,m.color,A.uid)),
   assets:[],updatedAt:Date.now(),exportProfile:blueprint.exportProfile,productionBrief:blueprint.brief,
   productionShotPlan:copy(blueprint.shots),productionChecks:Object.fromEntries(CHECKLIST.map(item=>[item.id,false])),
   workflowSettings:{showGuides:true}
  };
  A.state.selectedClip=null;A.state.playhead=0;if(A.$("aspect"))A.$("aspect").value=blueprint.aspect;if(A.$("quality"))A.$("quality").value=String(blueprint.quality);A.setCanvasSize();A.pushHistory();A.renderAll();
  let selectedTitle=null;
  blueprint.titles.forEach(item=>{
   const clip=A.addText(item.text,item.start,item.duration,textTrack);
   Object.assign(clip,copy(TITLE_STYLES[item.style]||TITLE_STYLES.lower));
   clip.fontFamily="Vazirmatn";selectedTitle=clip;
  });
  A.setPlayhead(40.1);
  if(typeof A.addSfxPreset==="function")await A.addSfxPreset("shutter");
  A.state.project.duration=blueprint.duration;
  if(selectedTitle)A.state.selectedClip=selectedTitle.id;
  A.state.playhead=0;A.setCanvasSize();A.renderAll();A.scheduleSave();
  await refreshSnapshots();
  if(q("wfAssociationStatus"))q("wfAssociationStatus").textContent="قالب ساخته شد: ۶ عنوان، ۷ Marker، Shot List و شاتر. برای بازیابی پروژه قبلی از فهرست Snapshotها استفاده کن.";
  A.toast("پروژه آماده گزارش مراسم انجمن ساخته شد؛ فوتیج‌های واقعی را وارد کن.");
 }catch(error){
  if(q("wfAssociationStatus"))q("wfAssociationStatus").textContent="ساخت قالب کامل نشد: "+error.message;
  A.toast("خطا در ساخت قالب گزارش مراسم: "+error.message);
  console.error("PLAN association template failed",error);
 }
}
async function normalizeAudio(){const clip=A.selected(),asset=clip&&A.state.assets.get(clip.assetId);if(!asset||asset.type!=="audio"){A.toast("یک کلیپ صوتی مستقل انتخاب کن.");return}const status=q("wfNormalizeStatus"),targetDb=clamp(Number(q("wfTargetDb").value)||-1,-12,-.1),target=Math.pow(10,targetDb/20);status.textContent="در حال تحلیل صدا…";q("wfNormalize").disabled=true;let ctx;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Web Audio پشتیبانی نمی‌شود.");ctx=new AC();const buffer=await ctx.decodeAudioData(await asset.blob.arrayBuffer());let peak=0;for(let c=0;c<buffer.numberOfChannels;c++){const d=buffer.getChannelData(c);for(let i=0;i<d.length;i++)peak=Math.max(peak,Math.abs(d[i]))}if(peak<1e-6)throw Error("فایل تقریباً سکوت کامل است.");const needed=target/peak,gain=Math.min(2,needed),actual=20*Math.log10(Math.max(1e-8,peak*gain));A.pushHistory();clip.volume=Number(gain.toFixed(4));A.renderInspector();A.renderTimeline();A.scheduleSave();status.textContent=needed>2?"Gain به سقف ۲ رسید؛ سطح نهایی "+actual.toFixed(1)+" dBFS است.":"Peak به "+actual.toFixed(1)+" dBFS تنظیم شد؛ LUFS نیست."}catch(e){status.textContent="نرمال‌سازی ناموفق: "+e.message}finally{if(ctx)try{await ctx.close()}catch(e){}updateNormalizeButton()}}
function attach(api){A=api;ensureOverlay();if(!listener){document.addEventListener("click",e=>{if(e.target&&e.target.closest&&e.target.closest(".clip"))updateNormalizeButton()});listener=true}return{renderTools,captureOnSave,createSnapshot,refreshSnapshots,updateGuides}}
return Object.freeze({OUTPUT_PRESETS,TITLE_STYLES,CAPTION_STYLES,CHECKLIST,ASSOCIATION_EVENT_BLUEPRINT,buildAssociationEventBlueprint,beatGridTimes,validateProject,applyTextStyle,createMarker,attach,captureOnSave,updateNormalizeButton});
});
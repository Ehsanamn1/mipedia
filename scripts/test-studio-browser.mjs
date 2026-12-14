import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root=process.cwd();
const mimeFor=file=>file.endsWith(".html")?"text/html; charset=utf-8":
 file.endsWith(".js")?"text/javascript; charset=utf-8":
 file.endsWith(".css")?"text/css; charset=utf-8":
 file.endsWith(".svg")?"image/svg+xml":
 file.endsWith(".webmanifest")?"application/manifest+json":"application/octet-stream";
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url||"/","http://127.0.0.1").pathname);
  const target=path.resolve(root,"."+pathname);
  if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end("Forbidden");return}
  const data=await readFile(target);
  res.writeHead(200,{"content-type":mimeFor(target),"cache-control":"no-store"});
  res.end(data);
 }catch(error){res.writeHead(404);res.end("Not found")}
});
await new Promise(resolve=>server.listen(4173,"127.0.0.1",resolve));
let browser;
try{
 browser=await chromium.launch({headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const pageErrors=[];
 page.on("pageerror",error=>pageErrors.push(error.message));
 await page.goto("http://127.0.0.1:4173/site/studio.html",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.querySelector("#toast")?.textContent.includes("PLAN Studio آماده"),{timeout:15000});

 // Create a valid one-second mono PCM WAV for the real import/decode/waveform path.
 const rate=48000,samples=rate,dataSize=samples*2,wav=Buffer.alloc(44+dataSize);
 wav.write("RIFF",0);wav.writeUInt32LE(36+dataSize,4);wav.write("WAVE",8);wav.write("fmt ",12);
 wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
 wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);
 wav.writeUInt16LE(16,34);wav.write("data",36);wav.writeUInt32LE(dataSize,40);
 for(let i=0;i<samples;i++)wav.writeInt16LE(Math.round(Math.sin(2*Math.PI*440*i/rate)*7000),44+i*2);
 await page.locator("#mediaFiles").setInputFiles({name:"plan-test-tone.wav",mimeType:"audio/wav",buffer:wav});
 await page.locator("#mediaList .media-item").first().waitFor({timeout:15000});
 await page.locator("#mediaList .media-item").first().dblclick();
 await page.locator("#trackRows .clip").first().waitFor({timeout:10000});
 await page.waitForSelector("#trackRows canvas.waveform-canvas",{timeout:20000});
 assert.equal(await page.locator("#trackRows .clip").count(),1,"audio import should create one timeline clip");

 // Ctrl+S must save without splitting the selected audio clip.
 await page.keyboard.press("Control+s");
 await page.waitForFunction(()=>document.querySelector("#saveState")?.textContent.includes("ذخیره شد"),{timeout:10000});
 assert.equal(await page.locator("#trackRows .clip").count(),1,"Ctrl+S must not split a clip");

 // Copy / paste creates a second clip, and Ripple Delete closes it back to one.
 await page.keyboard.press("Control+c");
 await page.keyboard.press("Control+v");
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .clip").length===2,{timeout:10000});
 await page.keyboard.press("Shift+Delete");
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .clip").length===1,{timeout:10000});

 // Text keyframes must be editable and visibly represented on the timeline.
 await page.locator("#addTitle").click();
 await page.locator("#kfAdd").waitFor({timeout:10000});
 await page.locator("#kfValue").fill("100");
 await page.locator("#kfAdd").click();
 await page.keyboard.press("ArrowRight");
 await page.locator("#kfValue").fill("0");
 await page.locator("#kfAdd").click();
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .keyframe-marker").length>=2,{timeout:10000});
 assert.ok((await page.locator("#kfCount").textContent()).includes("2"),"two keyframes should be recorded");

 // Import a real SVG image and verify that asynchronous image decoding reaches Canvas.
 const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#ff0055"/></svg>');
 await page.locator("#mediaFiles").setInputFiles({name:"plan-test-frame.svg",mimeType:"image/svg+xml",buffer:svg});
 await page.waitForFunction(()=>document.querySelectorAll("#mediaList .media-item").length===2,{timeout:10000});
 await page.locator("#toStart").click();
 await page.locator("#mediaList .media-item").nth(1).dblclick();
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .clip").length>=3,{timeout:10000});
 await page.waitForFunction(()=>{
  const canvas=document.querySelector("#preview");if(!canvas)return false;
  const p=canvas.getContext("2d").getImageData(Math.floor(canvas.width/2),Math.floor(canvas.height/2),1,1).data;
  return p[0]>220&&p[1]<40&&p[2]>50&&p[2]<100;
 },{timeout:10000});

 // Generate a short WebM video in Chromium to exercise video metadata, playback and timeline rendering.
 const generatedVideo=await page.evaluate(async()=>{
  const canvas=document.createElement("canvas");canvas.width=160;canvas.height=90;
  const ctx=canvas.getContext("2d"),stream=canvas.captureStream(12);
  const mime=["video/webm;codecs=vp8","video/webm"].find(type=>MediaRecorder.isTypeSupported(type));
  if(!mime)throw new Error("Chromium has no WebM MediaRecorder codec");
  const recorder=new MediaRecorder(stream,{mimeType:mime}),chunks=[];
  const stopped=new Promise((resolve,reject)=>{
   recorder.ondataavailable=event=>{if(event.data&&event.data.size)chunks.push(event.data)};
   recorder.onstop=resolve;recorder.onerror=event=>reject(event.error||new Error("video recorder failed"));
  });
  recorder.start();
  for(let frame=0;frame<18;frame++){
   ctx.fillStyle=frame%2?"#16a085":"#f39c12";ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.fillStyle="#ffffff";ctx.fillRect(frame*7,20,24,24);
   await new Promise(resolve=>setTimeout(resolve,85));
  }
  recorder.stop();await stopped;stream.getTracks().forEach(track=>track.stop());
  const blob=new Blob(chunks,{type:mime}),bytes=new Uint8Array(await blob.arrayBuffer());
  let binary="";for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  return {base64:btoa(binary),mime,size:blob.size};
 });
 assert.ok(generatedVideo.size>1000,"generated video fixture must not be empty");
 await page.locator("#mediaFiles").setInputFiles({name:"plan-test-motion.webm",mimeType:"video/webm",buffer:Buffer.from(generatedVideo.base64,"base64")});
 await page.waitForFunction(()=>document.querySelectorAll("#mediaList .media-item").length===3,{timeout:10000});
 await page.locator("#mediaList .media-item").nth(2).dblclick();
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .clip").length>=4,{timeout:15000});
 await page.locator("#toEnd").click();
 await page.locator("#toStart").click();

 // Analyze and ripple-remove actual silence from a second WAV clip.
 const sr=16000,seconds=1.6,frames=Math.round(sr*seconds),silenceWav=Buffer.alloc(44+frames*2),dataStart=44;
 silenceWav.write("RIFF",0);silenceWav.writeUInt32LE(36+frames*2,4);silenceWav.write("WAVE",8);silenceWav.write("fmt ",12);
 silenceWav.writeUInt32LE(16,16);silenceWav.writeUInt16LE(1,20);silenceWav.writeUInt16LE(1,22);
 silenceWav.writeUInt32LE(sr,24);silenceWav.writeUInt32LE(sr*2,28);silenceWav.writeUInt16LE(2,32);
 silenceWav.writeUInt16LE(16,34);silenceWav.write("data",36);silenceWav.writeUInt32LE(frames*2,40);
 for(let i=0;i<frames;i++){const t=i/sr,v=(t<.42||t>.98)?Math.sin(2*Math.PI*320*t)*.22:0;silenceWav.writeInt16LE(Math.round(v*32767),dataStart+i*2)}
 await page.locator("#mediaFiles").setInputFiles({name:"plan-silence-test.wav",mimeType:"audio/wav",buffer:silenceWav});
 await page.waitForFunction(()=>document.querySelectorAll("#mediaList .media-item").length===4,{timeout:10000});
 await page.locator("#timelineSeekSeconds").fill("2.00");
 await page.locator("#timelineSeekSeconds").press("Enter");
 await page.locator("#mediaList .media-item").nth(3).dblclick();
 await page.locator('[data-tab="pro"]').click();
 await page.locator("#proAnalyseSilence").waitFor({timeout:10000});
 await page.locator("#proAnalyseSilence").click();
 await page.waitForFunction(()=>document.querySelector("#proSilenceResult")?.textContent.includes("سکوت شناسایی شد"),{timeout:15000});
 await page.locator("#proRemoveSilence").click();
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .clip.audio").length>=3,{timeout:10000});

 // Import and export a subtitle file through the transcript tools.
 const srt=Buffer.from("1\n00:00:00,250 --> 00:00:01,100\nآزمایش زیرنویس اول\n\n2\n00:00:01,300 --> 00:00:02,100\nPLAN Pro Caption");
 await page.locator("#proSubtitleFile").setInputFiles({name:"plan-captions.srt",mimeType:"application/x-subrip",buffer:srt});
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .clip.text").length>=3,{timeout:10000});
 const srtDownloadPromise=page.waitForEvent("download",{timeout:10000});
 await page.locator("#proExportSubtitle").click();
 const srtDownload=await srtDownloadPromise;
 assert.ok((await readFile(await srtDownload.path())).length>40,"subtitle export should contain SRT cues");

 // Speed ramp, professional grading, mask and chroma key must attach to the selected video clip.
 const videoClip=page.locator("#trackRows .clip").filter({hasText:"plan-test-motion.webm"}).first();
 await videoClip.click();
 await page.locator("#proGraphProperty").selectOption("speed");
 await page.locator("#proGraph").click({position:{x:120,y:90}});
 await page.locator("#proExposure").evaluate(el=>{el.value="0.5";el.dispatchEvent(new Event("input",{bubbles:true}))});
 await page.locator("#proMask").selectOption("ellipse");
 await page.locator("#proMaskFeather").evaluate(el=>{el.value="12";el.dispatchEvent(new Event("input",{bubbles:true}))});
 await page.locator("#proChromaEnabled").check();
 await page.locator("#proChromaEnabled").uncheck();
 await page.locator("#proMask").selectOption("none");

 // Run point tracking against the locally imported WebM clip.
 await page.locator("#proPickTrack").click();
 await page.locator("#preview").click({position:{x:220,y:350}});
 await page.locator("#proRunTrack").click();
 await page.waitForFunction(()=>document.querySelector("#proTrackStatus")?.textContent.includes("رهگیری تمام شد"),{timeout:20000});

 // Generate a reduced local preview proxy and verify that proxy mode can be enabled.
 await page.locator("#proProxySelected").click();
 await page.waitForFunction(()=>document.querySelector("#proProxyProgress")?.textContent.includes("Proxy آماده"),{timeout:20000});
 await page.locator("#proUseProxy").check();

 // Render a frame-by-frame offline PNG sequence and verify the resulting ZIP download.
 const sequenceDownloadPromise=page.waitForEvent("download",{timeout:45000});
 await page.locator("#proOfflineRender").click();
 const sequenceDownload=await sequenceDownloadPromise;
 const sequenceBytes=await readFile(await sequenceDownload.path());
 assert.ok(sequenceBytes.length>1000,"offline frame sequence ZIP must not be empty");
 assert.equal(sequenceBytes[0],0x50,"offline sequence should be a ZIP file");

 // Check the separately bundled Mediabunny/WebCodecs MP4 path.
 const mp4Capability=await page.evaluate(async()=>{
  const media=window.PLANMediabunny;
  if(!media)return {loaded:false,encodable:[]};
  const canvas=document.querySelector("#preview");const codecs=await media.getEncodableVideoCodecs(["avc"],{width:canvas.width,height:canvas.height,frameRate:30,quality:new media.Quality({bitrate:6000000})});
  return {loaded:true,encodable:codecs};
 });
 assert.equal(mp4Capability.loaded,true,"Mediabunny bundle must load in the browser");
 let offlineMp4Result="AVC unavailable; PNG Sequence fallback verified";
 if(mp4Capability.encodable.includes("avc")){
  await page.waitForFunction(()=>document.querySelector("#proOfflineMp4")&&!document.querySelector("#proOfflineMp4").disabled,{timeout:10000});
  const mp4DownloadPromise=page.waitForEvent("download",{timeout:120000});
  await page.locator("#proOfflineMp4").click();
  const mp4Download=await mp4DownloadPromise;
  const mp4Bytes=await readFile(await mp4Download.path());
  assert.ok(mp4Bytes.length>4000,"offline MP4 file must not be empty");
  assert.equal(mp4Bytes.toString("ascii",4,8),"ftyp","offline output must be an ISO BMFF/MP4 file");
  offlineMp4Result="Offline AVC/H.264 MP4 encoded and verified ("+mp4Bytes.length+" bytes)";
 }else{
  await page.waitForFunction(()=>document.querySelector("#proOfflineMp4")?.disabled===true,{timeout:10000});
  assert.ok((await page.locator("#proOfflineMp4Progress").textContent()).includes("AVC"),"unsupported H.264 must be explained and leave PNG Sequence fallback available");
  offlineMp4Result="AVC unsupported in this Chromium build; button disabled and PNG fallback verified";
 }

 // Exercise production workflow tools and project snapshots.
 await page.locator('[data-tab="workflow"]').click();
 await page.locator("#wfBrief").fill("گزارش تصویری مراسم انجمن علمی؛ مخاطب دانشجویان و استادان.");
 await page.locator("#wfMarkerLabel").fill("شروع سخنرانی");
 await page.locator("#wfAddMarker").click();
 await page.waitForFunction(()=>document.querySelectorAll("#wfMarkerList .wf-marker").length>=1,{timeout:10000});
 await page.locator("#wfBpm").fill("120");
 await page.locator("#wfBeatBuild").click();
 await page.waitForFunction(()=>document.querySelectorAll("#wfMarkerList .wf-marker").length>2,{timeout:10000});
 await page.locator("#wfRunQC").click();
 assert.ok((await page.locator("#wfQCResults").textContent()).includes("خطا"),"preflight should show an issue summary");
 await page.locator("#wfGuidesToggle").check();
 assert.ok(await page.locator("#wfGuidesOverlay").evaluate(el=>el.classList.contains("is-visible")),"safe-area guide should appear");
 await page.locator("#wfTitleText").fill("گفت‌وگو با دبیر انجمن");
 await page.locator("#wfAddTitle").click();
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .clip.text").length>=4,{timeout:10000});
 await page.locator("#wfCaptionStyle").selectOption("cinematic");
 await page.locator("#wfApplyCaption").click();
 assert.ok((await page.locator("#wfCaptionStatus").textContent()).includes("اعمال شد"),"caption style should apply");
 await page.locator("#trackRows .clip.audio").first().click();
 await page.locator("#wfNormalize").click();
 await page.waitForFunction(()=>{const status=document.querySelector("#wfNormalizeStatus")?.textContent||"";return status.includes("dBFS")||status.includes("نرمال‌سازی ناموفق")},null,{timeout:15000});
 const normalizationStatus=await page.locator("#wfNormalizeStatus").textContent();
 assert.ok(normalizationStatus.includes("dBFS"),"peak normalization should complete successfully: "+normalizationStatus);
 await page.locator('[data-profile="youtube"]').click();
 assert.equal(await page.locator("#aspect").inputValue(),"16:9","YouTube profile should set 16:9");
 await page.locator("#wfCreateSnapshot").click();
 await page.waitForFunction(()=>document.querySelectorAll("#wfSnapshotSelect option").length>=2,{timeout:10000});
 // Saving the edited project must still succeed after Pro tools are used.
 await page.locator("#saveProject").click();
 await page.waitForFunction(()=>document.querySelector("#saveState")?.textContent.includes("ذخیره شد"),{timeout:10000});

 // Exercise the real Canvas + MediaRecorder export path and capture detailed diagnostics on failure.
 const browserErrors=[];
 page.on("console",message=>{if(message.type()==="error")browserErrors.push(message.text())});
 const downloadPromise=page.waitForEvent("download",{timeout:45000}).catch(error=>({downloadTimeout:error.message}));
 await page.locator("#exportVideo").click();
 const downloadResult=await downloadPromise;
 if(downloadResult&&downloadResult.downloadTimeout){
  const diagnostic=await page.evaluate(()=>{
   const clipEls=[...document.querySelectorAll("#trackRows .clip")];
   const mimeCandidates=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
   return {
    toast:document.querySelector("#toast")?.textContent||"",
    progressClass:document.querySelector("#progress")?.className||"",
    progressText:document.querySelector("#progressText")?.textContent||"",
    progressWidth:document.querySelector("#progressBar")?.style.width||"",
    duration:document.querySelector("#durationLabel")?.textContent||"",
    timelineStats:document.querySelector("#timelineStats")?.textContent||"",
    clips:clipEls.map(el=>({name:el.querySelector(".clip-name")?.textContent||"",left:el.style.left,width:el.style.width,track:el.parentElement?.dataset.trackRow||""})),
    exportDisabled:document.querySelector("#exportVideo")?.disabled,
    recorder:typeof MediaRecorder,
    captureStream:typeof HTMLCanvasElement.prototype.captureStream,
    supportedMimes:typeof MediaRecorder==="undefined"?[]:mimeCandidates.filter(type=>MediaRecorder.isTypeSupported(type))
   };
  });
  throw new Error("PLAN export did not download. Diagnostics: "+JSON.stringify({diagnostic,browserErrors,pageErrors}));
 }
 const download=downloadResult;
 const downloadPath=await download.path();
 assert.ok(downloadPath,"export must produce a downloadable file");
 const exported=await readFile(downloadPath);
 assert.ok(exported.length>2000,"exported video file must contain encoded media data");
 await page.waitForFunction(()=>!document.querySelector("#progress")?.classList.contains("open"),{timeout:10000});
 assert.deepEqual(pageErrors,[],"browser runtime must not throw uncaught page errors");
 assert.deepEqual(browserErrors,[],"browser console must not contain media/export errors");

 // Build the association's 45-second ready-to-edit project after the video-export fixture has completed.
 page.once("dialog",dialog=>dialog.accept());
 await page.locator("#wfBuildAssociationTemplate").click();
 await page.waitForFunction(()=>document.querySelector("#wfAssociationStatus")?.textContent.includes("قالب ساخته شد"),{timeout:20000});
 assert.equal(await page.locator("#aspect").inputValue(),"9:16","association template must be vertical 9:16");
 assert.equal(await page.locator("#projectName").inputValue(),"گزارش مراسم | انجمن علمی مدیریت صنعتی");
 assert.equal(await page.locator("#trackRows .clip.text").count(),6,"association template should add six editable titles");
 assert.equal(await page.locator('#trackRows [data-track-row="SFX"] .clip.audio').count(),1,"association template should add one generated shutter SFX");
 assert.equal(await page.locator("#wfMarkerList .wf-marker").count(),7,"association template should add seven chapter markers");
 assert.ok((await page.locator("#wfBrief").inputValue()).includes("بنر انجمن"),"association shot brief should be saved in the project");
 assert.ok((await page.locator("#wfSnapshotSelect").textContent()).includes("پروژه تدوین جدید"),"previous project snapshot should remain available after creating a new project");
 await page.locator("#saveProject").click();
 await page.waitForFunction(()=>document.querySelector("#saveState")?.textContent.includes("ذخیره شد"),{timeout:10000});
 const projectDownloadPromise=page.waitForEvent("download",{timeout:15000});
 await page.locator("#exportProject").click();
 const projectDownload=await projectDownloadPromise;
 const projectPackage=JSON.parse(await readFile(await projectDownload.path(),"utf8"));
 assert.equal(projectPackage.format,"PLANPROJ","association template must be portable as a PLAN project");
 assert.equal(projectPackage.project.productionShotPlan.length,6,"portable project should contain the complete shot list");
 assert.equal(projectPackage.project.markers.length,7,"portable project should retain all chapter markers");
 assert.ok(projectPackage.assets.some(asset=>asset.name.includes("Camera Shutter")&&asset.type==="audio"),"portable project should embed its generated shutter sound");

 // Verify the mobile workbench layout and touch interaction at a real phone viewport.
 const mobilePage=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const mobileErrors=[];mobilePage.on("pageerror",error=>mobileErrors.push(error.message));
 await mobilePage.goto("http://127.0.0.1:4173/site/studio.html",{waitUntil:"domcontentloaded"});
 await mobilePage.waitForFunction(()=>document.querySelector("#toast")?.textContent.includes("PLAN Studio آماده"),{timeout:15000});
 const mobileLayout=await mobilePage.evaluate(()=>{
  const rect=selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {top:r.top,left:r.left,right:r.right,width:r.width,height:r.height}};
  const clipStyle=document.querySelector(".clip"),rowStyle=document.querySelector(".track-row");
  return {
   viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,
   center:rect(".workspace>.center"),timeline:rect(".workspace>.timeline"),media:rect(".workspace>.left"),inspector:rect(".workspace>.right"),
   timelineClient:document.querySelector("#timelineScroll").clientWidth,timelineScroll:document.querySelector("#timelineScroll").scrollWidth,
   seek:rect("#timelineSeekSeconds"),clipTouch:clipStyle?getComputedStyle(clipStyle).touchAction:null,rowTouch:rowStyle?getComputedStyle(rowStyle).touchAction:null
  };
 });
 assert.ok(mobileLayout.documentWidth<=mobileLayout.viewport+1,"mobile document must not overflow horizontally: "+JSON.stringify(mobileLayout));
 assert.ok(mobileLayout.center.top<mobileLayout.timeline.top&&mobileLayout.timeline.top<mobileLayout.media.top&&mobileLayout.media.top<mobileLayout.inspector.top,"mobile panels should stack preview, timeline, media, inspector in that order");
 assert.ok(mobileLayout.timelineScroll>mobileLayout.timelineClient,"timeline should retain its own horizontal scroll surface on mobile");
 assert.ok(mobileLayout.seek.right<=mobileLayout.viewport+1,"precise seek input must remain inside the phone viewport");
 assert.equal(mobileLayout.rowTouch,"pan-x pan-y","blank timeline rows should support horizontal and vertical touch scrolling");
 assert.equal(mobileLayout.clipTouch,"pan-y","touching a clip should still allow vertical page scrolling");
 const mobileSvg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#2878c8"/></svg>');
 await mobilePage.locator("#mediaFiles").setInputFiles({name:"mobile-timeline.svg",mimeType:"image/svg+xml",buffer:mobileSvg});
 await mobilePage.waitForFunction(()=>document.querySelectorAll("#mediaList .media-item").length===1,{timeout:10000});
 await mobilePage.locator("#timelineSeekSeconds").fill("2.00");
 await mobilePage.locator("#timelineSeekSeconds").press("Enter");
 await mobilePage.locator("#mediaList .media-item").first().dblclick();
 await mobilePage.waitForFunction(()=>document.querySelector("#trackRows .clip"),{timeout:10000});
 const mobileClip=mobilePage.locator("#trackRows .clip").first();
 const beforeMobileDrag=await mobileClip.evaluate(el=>parseFloat(el.style.left));
 await mobileClip.evaluate(el=>{
  const r=el.getBoundingClientRect(),x=r.left+Math.min(28,r.width/2),y=r.top+r.height/2;
  el.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,cancelable:true,pointerId:91,pointerType:"touch",isPrimary:true,button:0,clientX:x,clientY:y}));
  el.dispatchEvent(new PointerEvent("pointermove",{bubbles:true,cancelable:true,pointerId:91,pointerType:"touch",isPrimary:true,button:0,clientX:x+70,clientY:y}));
  el.dispatchEvent(new PointerEvent("pointerup",{bubbles:true,cancelable:true,pointerId:91,pointerType:"touch",isPrimary:true,button:0,clientX:x+70,clientY:y}));
 });
 await mobilePage.waitForFunction(before=>{const el=document.querySelector("#trackRows .clip");return el&&parseFloat(el.style.left)>=before+60},beforeMobileDrag,{timeout:10000});
 await mobilePage.mouse.wheel(0,700);
 await mobilePage.waitForFunction(()=>scrollY>0,{timeout:5000});
 assert.deepEqual(mobileErrors,[],"mobile editor should not throw browser runtime errors");
 await mobilePage.close();
 console.log("PLAN Studio Chromium E2E passed: base editor, Pro engines, production workflow markers/beat grid/QC/brief/guides/titles/captions/peak normalization/output profile/snapshots, PNG sequence ZIP, "+offlineMp4Result+", save and real video export ("+exported.length+" bytes).");
}finally{
 if(browser)await browser.close();
 await new Promise(resolve=>server.close(resolve));
}

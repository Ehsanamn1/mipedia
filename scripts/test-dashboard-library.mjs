import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root=process.cwd();
function makeWavBuffer(){
 const rate=8000,samples=rate,data=Buffer.alloc(44+samples*2);
 data.write("RIFF",0);data.writeUInt32LE(36+samples*2,4);data.write("WAVE",8);data.write("fmt ",12);
 data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(1,22);data.writeUInt32LE(rate,24);
 data.writeUInt32LE(rate*2,28);data.writeUInt16LE(2,32);data.writeUInt16LE(16,34);data.write("data",36);data.writeUInt32LE(samples*2,40);
 for(let i=0;i<samples;i++)data.writeInt16LE(Math.round(Math.sin(2*Math.PI*523.25*i/rate)*5000),44+i*2);
 return data;
}
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url||"/","http://127.0.0.1").pathname);
  const target=path.resolve(root,"."+pathname);
  if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end("Forbidden");return}
  const data=await readFile(target);
  const mime=target.endsWith(".html")?"text/html; charset=utf-8":
   target.endsWith(".js")?"text/javascript; charset=utf-8":
   target.endsWith(".css")?"text/css; charset=utf-8":
   target.endsWith(".svg")?"image/svg+xml":
   target.endsWith(".webmanifest")?"application/manifest+json":"application/octet-stream";
  res.writeHead(200,{"content-type":mime,"cache-control":"no-store"});res.end(data);
 }catch{res.writeHead(404);res.end("Not found")}
});
await new Promise(resolve=>server.listen(4175,"127.0.0.1",resolve));
let browser;
try{
 browser=await chromium.launch({headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 // The first-run onboarding has its own focused UI test; keep this library E2E isolated.
 await page.addInitScript(()=>{try{localStorage.setItem("plan-onboarding-v2","done")}catch{}});
 const pageErrors=[];page.on("pageerror",error=>pageErrors.push(error.message));
 const consoleErrors=[];page.on("console",msg=>{if(msg.type()==="error")consoleErrors.push(msg.text())});

 // Build an older PLAN Studio database before opening the current dashboard.
 await page.route("http://127.0.0.1:4175/seed.html",route=>route.fulfill({status:200,contentType:"text/html; charset=utf-8",body:"<!doctype html><html><body>seed</body></html>"}));
 await page.goto("http://127.0.0.1:4175/seed.html");
 await page.evaluate(async()=>{
  const rate=8000,samples=rate,bytes=new ArrayBuffer(44+samples*2),view=new DataView(bytes);
  const write=(text,offset)=>{for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i))};
  write("RIFF",0);view.setUint32(4,36+samples*2,true);write("WAVE",8);write("fmt ",12);
  view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);
  view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write("data",36);view.setUint32(40,samples*2,true);
  for(let i=0;i<samples;i++)view.setInt16(44+i*2,Math.round(Math.sin(2*Math.PI*440*i/rate)*5000),true);
  const blob=new Blob([bytes],{type:"audio/wav"});
  const db=await new Promise((resolve,reject)=>{
   const request=indexedDB.open("plan-studio-workspace",2);
   request.onupgradeneeded=()=>{const d=request.result;for(const name of ["assets","projects","snapshots"])if(!d.objectStoreNames.contains(name))d.createObjectStore(name,{keyPath:"id"})};
   request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
  });
  const tx=db.transaction(["assets","projects","snapshots"],"readwrite");
  tx.objectStore("assets").put({id:"legacy-music-fixture",name:"Legacy PLAN audio.wav",type:"audio",mime:"audio/wav",size:blob.size,duration:1,blob,addedAt:Date.now(),libraryKind:"music"});
  tx.objectStore("projects").put({id:"legacy-project-fixture",name:"Legacy PLAN Migration QA",aspect:"9:16",quality:720,fps:30,duration:0,tracks:[],clips:[],markers:[],updatedAt:Date.now()});
  tx.objectStore("snapshots").put({id:"legacy-snapshot-fixture",projectId:"legacy-project-fixture",name:"Legacy snapshot",createdAt:Date.now(),project:{id:"legacy-project-fixture",name:"Legacy PLAN Migration QA",tracks:[],clips:[]}});
  await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});
  db.close();
 });

 // Dashboard should migrate legacy Studio assets, expose music and effect libraries,
 // and allow the audio source to be played from a media card.
 await page.goto("http://127.0.0.1:4175/site/index.html",{waitUntil:"domcontentloaded"});
 await page.locator("#mediaGrid").waitFor({timeout:20000});
 await page.locator("#fileInput").setInputFiles({name:"Dashboard upload.wav",mimeType:"audio/wav",buffer:makeWavBuffer()});
 await page.waitForFunction(()=>document.querySelectorAll("#mediaGrid .media-card").length>=12,{timeout:15000});
 await page.waitForFunction(()=>document.querySelectorAll("#mediaGrid .media-card").length>=10,{timeout:15000});
 assert.ok(await page.locator("#mediaGrid .media-card").count()>=10,"the dashboard media library must be populated on first launch");
 await page.locator('[data-filter="music"]').click();
 assert.ok(await page.locator(".library-preset-card").count()>=6,"dashboard must show built-in PLAN music presets");
 assert.ok(await page.locator(".media-card-audio audio").count()>=2,"legacy Studio and newly uploaded audio must appear in Dashboard library");
 await page.locator(".media-card-audio audio").first().waitFor({timeout:10000});
 await page.locator('[data-filter="effects"]').click();
 assert.ok(await page.locator(".library-preset-card").count()>=14,"dashboard must show SFX and visual effect presets");
 await page.locator('[data-filter="music"]').click();
 await page.locator(".media-card-audio audio").first().waitFor({timeout:10000});
 assert.ok(await page.locator(".media-card-audio audio").first().evaluate(el=>el.controls),"audio cards need visible playback controls");

 // Use a built-in music card to open the corresponding Studio library and preset.
 await page.locator(".library-preset-card button").first().click();
 await page.waitForURL(/studio\.html\?tab=music&preset=/,{timeout:15000});
 await page.waitForFunction(()=>document.querySelector("#toast")?.textContent.includes("PLAN Studio آماده"),{timeout:20000});
 assert.equal(await page.locator("#projectName").inputValue(),"Legacy PLAN Migration QA","legacy project should migrate to the shared workspace");
 await page.locator('[data-tab="media"]').click();
 assert.ok(await page.locator('#mediaList .media-item').filter({hasText:"Legacy PLAN audio.wav"}).count()===1,"Dashboard media must be visible in Studio media bin");
 await page.locator('[data-tab="music"]').click();

 // Music and SFX are playable inside Studio, not just static catalog cards.
 assert.ok(await page.locator('[data-tab="music"]').getAttribute("class").then(v=>v.includes("active")),"deep link should open the music tab");
 await page.locator(".library-card-actions button").first().click();
 await page.locator("#libraryAudioPreview audio").waitFor({timeout:20000});
 assert.ok(await page.locator("#libraryAudioPreview audio").evaluate(el=>el.controls),"generated music preview must have visible transport controls");
 await page.locator('[data-tab="transitions"]').click();
 assert.equal(await page.locator(".transition-card").count(),11,"all transition presets must have visual preview cards");
 const sampleCanvas=page.locator(".transition-card-canvas").first();
 const before=await sampleCanvas.evaluate(c=>Array.from(c.getContext("2d").getImageData(60,60,1,1).data));
 await page.locator(".transition-card-actions button").first().click();
 await page.waitForTimeout(180);
 const after=await sampleCanvas.evaluate(c=>Array.from(c.getContext("2d").getImageData(60,60,1,1).data));
 assert.notDeepEqual(after,before,"transition sample animation should update canvas pixels");

 // Import two local stills, place them at exact points on the timeline and
 // verify a real overlap transition is applied rather than a decorative badge.
 await page.locator('[data-tab="media"]').click();
 const svgA=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#287bd5"/><circle cx="250" cy="170" r="90" fill="#fff"/></svg>');
 const svgB=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#9b5b79"/><circle cx="390" cy="170" r="90" fill="#f3d48f"/></svg>');
 await page.locator("#mediaFiles").setInputFiles([
  {name:"plan-timeline-a.svg",mimeType:"image/svg+xml",buffer:svgA},
  {name:"plan-timeline-b.svg",mimeType:"image/svg+xml",buffer:svgB}
 ]);
 await page.locator("#mediaList .media-item").filter({hasText:"plan-timeline-a.svg"}).waitFor({timeout:10000});
 await page.locator("#mediaList .media-item").filter({hasText:"plan-timeline-a.svg"}).dblclick();
 await page.locator("#trackRows .clip").waitFor({timeout:10000});
 await page.locator("#timelineSeekSeconds").fill("4.00");
 await page.locator("#timelineSeekSeconds").press("Enter");
 await page.locator("#mediaList .media-item").filter({hasText:"plan-timeline-b.svg"}).dblclick();
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .clip").length===2,{timeout:10000});
 const starts=await page.evaluate(()=>window.PLANStudioStockAPI.state.project.clips.filter(c=>c.trackId==="V1").map(c=>c.start).sort((a,b)=>a-b));
 assert.deepEqual(starts,[0,4],"media added from the bin must be placed at the exact playhead second");
 assert.equal(await page.locator("#timelineSeekSeconds").inputValue(),"4.00","timeline time input must seek by exact seconds");
 await page.locator('[data-tab="transitions"]').click();
 await page.locator(".transition-card-actions button").nth(1).click();
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .clip.has-transition").length===1,{timeout:10000});
 assert.ok(await page.locator("#timelineStats").textContent().then(x=>x.includes("۲ کلیپ")||x.includes("2 کلیپ")),"timeline should retain two clips after applying transition");
 await page.locator("#transitionPlayOnClip").click();
 await page.waitForTimeout(950);
 assert.equal(await page.locator("#trackRows .clip").count(),2,"transition preview should restore the timeline without changing source clips");

 // Color Look cards and preview action should also be available.
 await page.locator('[data-tab="effects"]').click();
 assert.equal(await page.locator(".effect-card").count(),9,"visual effect library must contain nine Color Looks");
 await page.locator(".effect-card-actions button").first().click();
 await page.waitForTimeout(120);
 assert.ok(await page.locator("#preview").evaluate(c=>c.width>0&&c.height>0),"effect preview should use the real project monitor");

 assert.deepEqual(pageErrors,[],"uncaught browser errors: "+pageErrors.join("; "));
 console.log("PLAN shared library/timeline Chromium E2E passed: v2 asset+project migration, dashboard music/SFX catalogs, shared audio controls, Studio music playback, 11 visual transition samples, exact-second seek, real overlap transition, timeline preview restore and nine Color Looks.");
}finally{
 if(browser)await browser.close();
 await new Promise(resolve=>server.close(resolve));
}

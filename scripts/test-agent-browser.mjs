import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
const root=process.cwd();
const mimeFor=file=>file.endsWith(".html")?"text/html; charset=utf-8":file.endsWith(".js")?"text/javascript; charset=utf-8":file.endsWith(".css")?"text/css; charset=utf-8":file.endsWith(".svg")?"image/svg+xml":"application/octet-stream";
const server=createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url||"/","http://127.0.0.1").pathname),target=path.resolve(root,"."+pathname);if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end("Forbidden");return;}const data=await readFile(target);res.writeHead(200,{"content-type":mimeFor(target),"cache-control":"no-store"});res.end(data);}catch{res.writeHead(404);res.end("Not found");}});
await new Promise(resolve=>server.listen(4174,"127.0.0.1",resolve));let browser;
try{
 browser=await chromium.launch({headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--autoplay-policy=no-user-gesture-required"]});
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on("pageerror",error=>errors.push(error.message));
 await page.goto("http://127.0.0.1:4174/site/agent.html",{waitUntil:"domcontentloaded"});
 // Build a short, real WebM test clip with three distinct visual scenes.
 const encoded=await page.evaluate(async()=>{
  const canvas=document.createElement("canvas");canvas.width=320;canvas.height=180;
  const c=canvas.getContext("2d"),stream=canvas.captureStream(15),mime="video/webm";
  if(!MediaRecorder.isTypeSupported(mime))throw new Error("WebM MediaRecorder unavailable");
  const rec=new MediaRecorder(stream,{mimeType:mime}),chunks=[];
  const stopped=new Promise((resolve,reject)=>{rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=resolve;rec.onerror=e=>reject(e.error||new Error("recorder error"));});
  rec.start();const started=performance.now();
  while(performance.now()-started<3000){const t=(performance.now()-started)/1000,scene=Math.min(2,Math.floor(t));c.fillStyle=["#152b78","#08a8ad","#b42c8e"][scene];c.fillRect(0,0,320,180);c.fillStyle="#fff";c.fillRect(30+scene*70,55,80,70);c.fillStyle="#fff";c.font="20px Arial";c.fillText("SCENE "+scene,105,155);await new Promise(resolve=>setTimeout(resolve,70));}
  rec.stop();await stopped;stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:mime}),bytes=new Uint8Array(await blob.arrayBuffer());let binary="";for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary);
 });
 await page.locator("#fileInput").setInputFiles({name:"plan-scenes.webm",mimeType:"video/webm",buffer:Buffer.from(encoded,"base64")});
 await page.waitForFunction(()=>document.querySelector("#sourceVideo").readyState>=1&&document.querySelector("#metricDuration").textContent!=="—",{timeout:15000});
 assert.ok((await page.locator("#sourceName").textContent()).includes("plan-scenes"));
 console.log("Agent test: source video loaded");
 await page.locator("#analyzeBtn").click();
 await page.waitForFunction(()=>document.querySelector("#analysisState").textContent.includes("تغییر صحنه"),{timeout:20000});
 assert.ok(await page.locator("#sceneList .scene-item").count()>=1,"scene detector should find at least one visual cut");
 console.log("Agent test: scene detection complete");
 await page.locator("#commandInput").fill("از ثانیه ۰ تا ۱ را نگه دار و قاب عمودی بساز");
 await page.locator("#sendCommand").click();
 assert.equal(await page.locator(".ratio-switch button.active").getAttribute("data-ratio"),"9:16");
 assert.ok((await page.locator("#sequenceDuration").textContent()).includes("00:01"));
 await page.locator("#transcriptInput").fill("به PLAN خوش آمدید\nاز ایده تا انتشار");
 await page.locator("#buildCaptions").click();
 assert.equal(await page.locator(".caption-segment").count(),2);
 console.log("Agent test: command parser and captions complete");
 await page.locator("#renderBtn").click();
 await page.waitForFunction(()=>!document.querySelector("#downloadOutput").classList.contains("hidden"),{timeout:25000});
 assert.equal(await page.locator("#renderPercent").textContent(),"100%");
 assert.ok((await page.locator("#downloadOutput").getAttribute("href")).startsWith("blob:"));
 assert.deepEqual(errors,[],"PLAN Agent must not throw browser runtime errors");
 console.log("PLAN Agent Chromium E2E passed: video import, scene analysis, Persian command execution, captions and WebM render.");
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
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

 // Saving the edited project must still succeed after media, ripple and keyframe operations.
 await page.locator("#saveProject").click();
 await page.waitForFunction(()=>document.querySelector("#saveState")?.textContent.includes("ذخیره شد"),{timeout:10000});
 assert.deepEqual(pageErrors,[],"browser runtime must not throw uncaught page errors");
 console.log("PLAN Studio Chromium smoke test passed: audio import, waveform, copy/paste, ripple delete, keyframes and save.");
}finally{
 if(browser)await browser.close();
 await new Promise(resolve=>server.close(resolve));
}

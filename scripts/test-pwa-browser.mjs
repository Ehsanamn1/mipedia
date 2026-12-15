import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root=process.cwd();
const routes=["/site/index.html","/site/studio.html","/site/agent.html","/site/cloud.html","/site/upload.html","/site/view.html"];
const server=createServer(async(req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url||"/","http://127.0.0.1").pathname);
    const target=path.resolve(root,"."+pathname);
    if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end("Forbidden");return}
    const data=await readFile(target);
    const mime=target.endsWith(".html")?"text/html; charset=utf-8":
      target.endsWith(".js")||target.endsWith(".mjs")?"text/javascript; charset=utf-8":
      target.endsWith(".css")?"text/css; charset=utf-8":
      target.endsWith(".svg")?"image/svg+xml":
      target.endsWith(".webmanifest")?"application/manifest+json":"application/octet-stream";
    res.writeHead(200,{"content-type":mime,"cache-control":"no-store"});res.end(data);
  }catch{res.writeHead(404);res.end("Not found")}
});
await new Promise(resolve=>server.listen(4179,"127.0.0.1",resolve));
let browser;
try{
  browser=await chromium.launch({headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const context=await browser.newContext();
  const page=await context.newPage();
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  for(const route of routes){
    await page.goto("http://127.0.0.1:4179"+route,{waitUntil:"domcontentloaded"});
    await page.waitForTimeout(120);
  }
  await page.goto("http://127.0.0.1:4179/site/index.html",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{timeout:10000});
  const registration=await page.evaluate(async()=>{
    const reg=await navigator.serviceWorker.getRegistration("./");
    return {active:!!reg?.active,scope:reg?.scope,controller:!!navigator.serviceWorker.controller};
  });
  assert.equal(registration.active,true,"PLAN service worker must activate");
  assert.equal(registration.controller,true,"PLAN pages must be controlled by the offline worker");
  await context.setOffline(true);
  for(const route of ["/site/index.html","/site/studio.html","/site/agent.html"]){
    const response=await page.goto("http://127.0.0.1:4179"+route,{waitUntil:"domcontentloaded"});
    assert.ok(response?.ok(),route+" must load from the offline app shell");
    assert.ok(await page.locator("body").count(),route+" must render a document offline");
  }
  const policy=await page.evaluate(async()=>{
    const cache=await caches.open("plan-shell-v1");
    return {
      cachedStudio:!!await cache.match(new URL("./studio.html",location.href).href),
      cachedAgent:!!await cache.match(new URL("./agent.html",location.href).href),
      apiBypass:cache.keys().then(keys=>keys.every(key=>!new URL(key.url).pathname.includes("/api/")))
    };
  });
  assert.equal(policy.cachedStudio,true);
  assert.equal(policy.cachedAgent,true);
  assert.equal(await policy.apiBypass,true,"API responses must never be written to the app-shell cache");
  assert.deepEqual(errors,[],"Offline PWA navigation must not introduce uncaught page errors");
  console.log("PLAN PWA browser test passed: service worker activation, cached app pages and offline navigation.");
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}

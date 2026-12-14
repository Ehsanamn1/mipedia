import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root=process.cwd();
const routes=[
  "/site/index.html",
  "/site/studio.html",
  "/site/agent.html",
  "/site/upload.html",
  "/site/view.html",
  "/site/cloud.html"
];
const widths=[320,360,390,768];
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
await new Promise(resolve=>server.listen(4177,"127.0.0.1",resolve));
let browser;
try{
  browser=await chromium.launch({headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  await page.addInitScript(()=>{try{localStorage.setItem("plan-onboarding-v2","done")}catch{}});
  const failures=[];
  for(const width of widths){
    await page.setViewportSize({width,height:844});
    for(const route of routes){
      await page.goto("http://127.0.0.1:4177"+route,{waitUntil:"domcontentloaded"});
      await page.waitForTimeout(80);
      const metrics=await page.evaluate(()=>({
        viewport:innerWidth,
        document:document.documentElement.scrollWidth,
        body:document.body?.scrollWidth||0,
        bodyClient:document.body?.clientWidth||0,
        rootClient:document.documentElement.clientWidth,
        offenders:[...document.querySelectorAll("body *")].map(el=>{const r=el.getBoundingClientRect();return {tag:el.tagName,cls:typeof el.className==="string"?el.className:"",id:el.id,left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,position:getComputedStyle(el).position,overflow:getComputedStyle(el).overflowX}}).filter(x=>x.width>0&&(x.left< -1||x.right>innerWidth+1)).slice(0,30)
      }));
      assert.ok(metrics.document<=width+1,
        route+" at "+width+"px has document horizontal overflow: "+JSON.stringify(metrics));
      assert.ok(metrics.body<=width+1,
        route+" at "+width+"px has body horizontal overflow: "+JSON.stringify(metrics));
    }
  }

  await page.setViewportSize({width:390,height:844});
  await page.goto("http://127.0.0.1:4177/site/index.html",{waitUntil:"domcontentloaded"});
  await page.locator(".mobile-brand").waitFor({state:"visible"});
  await page.locator(".mobile-brand").click();
  await page.locator("#sidebar.open").waitFor({state:"attached"});
  assert.equal(await page.locator(".mobile-brand").getAttribute("aria-expanded"),"true",
    "mobile navigation trigger must expose its open state");
  const backdropState=await page.evaluate(()=>{const el=document.querySelector(".sidebar-backdrop");if(!el)return null;const style=getComputedStyle(el),rect=el.getBoundingClientRect();return {viewport:innerWidth,mobile:matchMedia("(max-width:650px)").matches,className:el.className,display:style.display,visibility:style.visibility,opacity:style.opacity,pointerEvents:style.pointerEvents,width:rect.width,height:rect.height,zIndex:style.zIndex,bodyClass:document.body.className,sidebarOpen:document.querySelector("#sidebar")?.classList.contains("open")}});
  assert.ok(await page.locator(".sidebar-backdrop.visible").isVisible(),
    "mobile navigation backdrop must be visibly rendered and dismissible: "+JSON.stringify(backdropState));
  await page.keyboard.press("Escape");
  await page.waitForFunction(()=>!document.querySelector("#sidebar")?.classList.contains("open"));
  assert.equal(await page.locator(".mobile-brand").getAttribute("aria-expanded"),"false",
    "Escape must close the mobile navigation and reset aria-expanded");

  await page.setViewportSize({width:768,height:844});
  await page.goto("http://127.0.0.1:4177/site/index.html",{waitUntil:"domcontentloaded"});
  await page.locator(".sidebar-backdrop").waitFor({state:"attached"});
  assert.equal(await page.locator(".sidebar-backdrop").isVisible(),false,
    "mobile navigation backdrop must be absent from desktop layout");

  await page.setViewportSize({width:390,height:844});
  await page.goto("http://127.0.0.1:4177/site/agent.html",{waitUntil:"domcontentloaded"});
  await page.locator(".plan-theme-toggle").waitFor({state:"visible"});
  assert.equal(await page.locator("html").getAttribute("data-plan-theme"),"light","Agent must initialize the quiet light theme on a fresh browser");
  await page.locator(".plan-theme-toggle").click();
  await page.waitForFunction(()=>document.documentElement.dataset.planTheme==="dark");
  await page.locator(".plan-theme-toggle").click();
  await page.waitForFunction(()=>document.documentElement.dataset.planTheme==="light");

  await page.setViewportSize({width:390,height:844});
  await page.goto("http://127.0.0.1:4177/site/studio.html",{waitUntil:"domcontentloaded"});
  const studioLayout=await page.evaluate(()=>({
    app:document.querySelector(".app")?.getBoundingClientRect().width,
    viewport:innerWidth,
    minWidth:getComputedStyle(document.querySelector(".app")).minWidth,
    timelineOverflow:getComputedStyle(document.querySelector(".track-canvas")||document.body).overflowX
  }));
  assert.ok(studioLayout.app<=studioLayout.viewport+1,
    "Studio shell must fit phone width: "+JSON.stringify(studioLayout));
  assert.equal(studioLayout.minWidth,"0px",
    "Studio must not preserve its desktop min-width on phones");
  assert.ok(["auto","scroll"].includes(studioLayout.timelineOverflow),
    "Timeline must keep its own horizontal scrolling instead of widening the page");

  console.log("PLAN mobile responsive checks passed for "+routes.length+" pages at "+widths.join(", ")+"px, including drawer accessibility and Studio timeline scrolling.");
}finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
}

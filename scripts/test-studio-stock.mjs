import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root=process.cwd();
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url||"/","http://127.0.0.1").pathname);
  const target=path.resolve(root,"."+pathname);
  if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end("Forbidden");return}
  const data=await readFile(target);
  const mime=target.endsWith(".html")?"text/html; charset=utf-8":target.endsWith(".js")?"text/javascript; charset=utf-8":target.endsWith(".css")?"text/css; charset=utf-8":target.endsWith(".svg")?"image/svg+xml":"application/octet-stream";
  res.writeHead(200,{"content-type":mime,"cache-control":"no-store"});res.end(data);
 }catch{res.writeHead(404);res.end("Not found")}
});
await new Promise(resolve=>server.listen(4174,"127.0.0.1",resolve));
let browser;
try{
 browser=await chromium.launch({headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.route("https://api.openverse.org/v1/images/**",route=>route.fulfill({status:200,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify({result_count:2,results:[
  {id:"plan-qa-cc0",title:"University campus stock test",creator:"PLAN QA",url:"https://cdn.openverse.test/qa.svg",thumbnail:"https://cdn.openverse.test/qa.svg",foreign_landing_url:"https://openverse.org/image/plan-qa-cc0",license:"cc0",license_version:"1.0",license_url:"https://creativecommons.org/publicdomain/zero/1.0/",attribution:""},
  {id:"plan-qa-nc",title:"Non-commercial item must be excluded",creator:"PLAN QA",url:"https://cdn.openverse.test/nc.svg",thumbnail:"https://cdn.openverse.test/nc.svg",foreign_landing_url:"https://openverse.org/image/plan-qa-nc",license:"by-nc",license_version:"4.0",license_url:"https://creativecommons.org/licenses/by-nc/4.0/",attribution:""}
 ]})}));
 await page.route("https://commons.wikimedia.org/w/api.php**",route=>route.fulfill({status:200,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify({query:{pages:[
  {pageid:11,title:"File:allowed.webm",imageinfo:[{url:"https://cdn.openverse.test/allowed.webm",thumburl:"https://cdn.openverse.test/qa.svg",extmetadata:{LicenseShortName:{value:"CC BY-SA 4.0"},Artist:{value:"PLAN QA"},LicenseUrl:{value:"https://creativecommons.org/licenses/by-sa/4.0/"}}}]},
  {pageid:12,title:"File:noncommercial.webm",imageinfo:[{url:"https://cdn.openverse.test/nc.webm",thumburl:"https://cdn.openverse.test/qa.svg",extmetadata:{LicenseShortName:{value:"CC BY-NC-SA 4.0"}}}]},
  {pageid:13,title:"File:no-derivatives.webm",imageinfo:[{url:"https://cdn.openverse.test/nd.webm",thumburl:"https://cdn.openverse.test/qa.svg",extmetadata:{LicenseShortName:{value:"CC BY-ND 4.0"}}}]}
 ]}})}));
 await page.route("https://cdn.openverse.test/**",route=>route.fulfill({status:200,contentType:"image/svg+xml",headers:{"access-control-allow-origin":"*"},body:'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#287bd5"/></svg>'}));
 await page.goto("http://127.0.0.1:4174/site/studio.html",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.querySelector("#toast")?.textContent.includes("PLAN Studio آماده"),{timeout:20000});
 await page.locator('[data-tab="stock"]').click();
 await page.locator("#planStockQuery").fill("university campus");
 await page.locator("#planStockKind").selectOption("image");
 await page.locator("#planStockSearch").click();
 await page.locator(".stock-result").waitFor({timeout:15000});
 assert.equal(await page.locator(".stock-result").count(),1,"non-commercial stock results must be filtered out");
 assert.ok(await page.locator(".stock-result").first().innerText().then(x=>x.includes("CC0")),"license must be visible");
 await page.locator(".stock-result button.primary").click();
 await page.waitForFunction(()=>document.querySelectorAll("#trackRows .clip").length===1,{timeout:15000});
 const imported=await page.evaluate(()=>[...window.PLANStudioStockAPI.state.assets.values()].find(x=>x.importedFromStock));
 assert.ok(imported,"downloaded media must be stored as a project asset");
 assert.equal(imported.licenseCode,"cc0");
 assert.equal(imported.sourceUrl,"https://openverse.org/image/plan-qa-cc0");
 assert.equal(imported.source,"Openverse");
 assert.equal(await page.locator(".stock-result").count(),1,"search results should remain visible after importing an asset");
 await page.locator("#planStockKind").selectOption("video");
 await page.locator("#planStockQuery").fill("university");
 await page.locator("#planStockSearch").click();
 await page.locator(".stock-result").waitFor({timeout:15000});
 assert.equal(await page.locator(".stock-result").count(),1,"Wikimedia NC and ND files must be excluded");
 assert.ok(await page.locator(".stock-result").first().innerText().then(x=>x.includes("CC BY-SA")),"Wikimedia CC BY-SA license must be shown");
 assert.ok(!errors.length,"browser page errors: "+errors.join("; "));
 console.log("PLAN stock library browser test passed: online search, license filtering, direct import, timeline insertion and source metadata.");
}finally{
 if(browser)await browser.close();
 await new Promise(resolve=>server.close(resolve));
}

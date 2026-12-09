import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { Script } from "node:vm";

const html = readFileSync("site/index.html", "utf8");
const manifest = JSON.parse(readFileSync("site/manifest.webmanifest", "utf8"));
assert.ok(html.includes('<html lang="fa" dir="rtl">'));
assert.ok(html.includes("Vazirmatn"));
assert.ok(html.includes('id="mediaGrid"'));
assert.ok(html.includes('id="uploadBtn"'));
assert.ok(html.includes("indexedDB.open"));
assert.ok(html.includes('href="./cloud.html"'));
assert.ok(html.includes('src="./config.js"'));
assert.ok(existsSync("site/assets/plan-mark.svg"));
assert.equal(manifest.lang,"fa");
assert.equal(manifest.dir,"rtl");
assert.equal(manifest.display,"standalone");

for (const page of ["site/index.html","site/upload.html","site/view.html","site/cloud.html","site/studio.html"]) {
  const source=readFileSync(page,"utf8");
  assert.ok(source.includes('<html lang="fa" dir="rtl">'),page+" must be Persian RTL");
  assert.ok(source.includes("Vazirmatn"),page+" must load Vazirmatn");
  const inlineScripts=source.split("<script>").slice(1).map(block=>block.split("</script>")[0]);
  for (const [index,script] of inlineScripts.entries()) {
    new Script(script,{filename:page+"#script-"+(index+1)});
  }
}
const worker=readFileSync("cloudflare/src/index.js","utf8");
new Script(worker.replace("export default","const workerDefault ="),{filename:"cloudflare/src/index.js"});
const schema=readFileSync("cloudflare/migrations/0001_init.sql","utf8");
for(const table of ["spaces","upload_links","uploads","assets"]) assert.ok(schema.includes("CREATE TABLE IF NOT EXISTS "+table),"Missing table "+table);
assert.ok(worker.includes("createMultipartUpload"));
assert.ok(worker.includes("content-range"));
assert.ok(worker.includes("assetShareMatch"));
assert.ok(worker.includes("RETENTION_MS = 72 * 60 * 60 * 1000"));
assert.ok(worker.includes("async scheduled(controller,env,ctx)"));
assert.ok(worker.includes("DELETE FROM assets WHERE id=? AND expires_at<=?"));
assert.ok(worker.includes("assetExtendMatch"));
assert.ok(readFileSync("cloudflare/wrangler.toml","utf8").includes('crons = ["0 * * * *"]'));
assert.ok(readFileSync("cloudflare/migrations/0002_temporary_retention.sql","utf8").includes("259200000"));
assert.ok(readFileSync("site/view.html","utf8").includes("d.expiresAt"));
assert.ok(readFileSync("site/cloud.html","utf8").includes("تمدید ۷۲ ساعت"));
assert.ok(readFileSync("site/upload.html","utf8").includes("/api/upload/init"));
assert.ok(readFileSync("site/view.html","utf8").includes("/api/share/"));
const studio = readFileSync("site/studio.html","utf8");
assert.ok(studio.includes("PLAN Studio"));
assert.ok(studio.includes("MediaRecorder"));
assert.ok(studio.includes("splitSelected"));
assert.ok(studio.includes("makeReelTemplate"));
assert.ok(studio.includes("freezeFrame"));
assert.ok(studio.includes("indexedDB.open"));
console.log("PLAN validation passed: Persian RTL pages, inline JavaScript, Worker syntax, D1 schema, and cloud upload/share routes.");

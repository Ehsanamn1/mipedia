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

const stockLibrary=readFileSync("site/assets/plan-stock-library.js","utf8");
new Script(stockLibrary,{filename:"site/assets/plan-stock-library.js"});
assert.ok(stockLibrary.includes("license_type"));
assert.ok(stockLibrary.includes("commercial,modification"));
assert.ok(stockLibrary.includes('s.includes("nc")'));
assert.ok(stockLibrary.includes('s.includes("nd")'));
assert.ok(stockLibrary.includes("searchCommonsVideo"));
assert.ok(stockLibrary.includes("importedFromStock"));
assert.ok(stockLibrary.includes("YouTube Audio Library"));
assert.ok(existsSync("scripts/test-studio-stock.mjs"));
const studio=readFileSync("site/studio.html","utf8");
assert.ok(studio.includes("PLAN Studio"));
assert.ok(studio.includes('data-tab="stock"'));
assert.ok(studio.includes("plan-stock-library.js"));
assert.ok(studio.includes("PLANStudioStockAPI=proApi"));
assert.ok(studio.includes("MediaRecorder"));
assert.ok(studio.includes("splitSelected"));
assert.ok(studio.includes("makeReelTemplate"));
assert.ok(studio.includes("freezeFrame"));
assert.ok(studio.includes("indexedDB.open"));
assert.ok(studio.includes('src="./assets/plan-studio-core.js"'),"Studio must load the tested core module");
assert.ok(studio.includes("function renderFrame(){drawFrame()}"),"Studio must provide the renderFrame alias");
assert.ok(studio.includes("el.playbackRate!==speedCurve"),"Variable playback speed must reach the media element");
assert.ok(studio.includes("window.PLANStudioPro.integrateSpeed"),"Timeline source position must integrate the speed curve");
assert.ok(studio.includes("node.compressor"),"Audio path must support dynamics compression");
assert.ok(studio.includes("function normalizeLoadedProject()"),"Saved projects must be normalized before rendering");
assert.ok(studio.includes('raw>1?raw/100:raw'),"Opacity values must be normalized to Canvas alpha");
assert.ok(studio.includes('setPlayhead(Math.max(0,(e.clientX-r.left+$("timelineScroll").scrollLeft)/px))'),"Timeline ruler scrubbing must sync media");
assert.ok(studio.includes("PLAN_MUSIC_LIBRARY"));
assert.ok(studio.includes("TRANSITION_PRESETS"));
assert.ok(studio.includes("EFFECT_PRESETS"));
assert.ok(studio.includes("decorateStudioControls"));
assert.ok(studio.includes("syncMedia(true)"),"Timeline seeking must request exact media synchronization");
assert.ok(studio.includes('addEventListener("seeked"'),"Video preview must redraw after seeking");
assert.ok(studio.includes("studioCore.leftTrim"),"Left trim must use tested non-negative source-time bounds");
assert.ok(studio.includes("timelineSnapTime"),"Timeline move and trim must use snapping");
assert.ok(studio.includes('در حال لغو و آزادسازی منابع'),"Export cancellation must wait for resource cleanup");
assert.ok(studio.includes("function extractWaveform("));
assert.ok(studio.includes("function scheduleWaveform("));
assert.ok(studio.includes("function drawAudioWaveform("));
assert.ok(studio.includes("waveform-canvas"));
assert.ok(studio.includes("function keyframeValue("));
assert.ok(studio.includes("function insertKeyframe("));
assert.ok(studio.includes("function splitClipKeyframes("));
assert.ok(studio.includes('id="kfAdd"'));
assert.ok(studio.includes("transformScale"),"Text layers must apply animated transforms");
assert.ok(studio.includes("function rippleDeleteSelected("));
assert.ok(studio.includes("studioCore.rippleShiftClips"));
assert.ok(studio.includes("function copySelectedClip(")&&studio.includes("function pasteClip("));
assert.ok(studio.includes("configureTransitionOverlap(")&&studio.includes("studioCore.planTransitionOverlap("));
assert.ok(studio.includes('tr.disabled=isAudio;dur.disabled=isAudio'));
assert.ok(studio.includes('if(mod&&key==="s")'),"Ctrl+S must save and not trigger Split");
assert.ok(studio.includes("minFrame=1/Math.max(1,Number(state.project.fps)||30)"));
assert.ok(studio.includes("state.waveformJobs=new Set()"));
assert.ok(studio.includes("decodedBytes>256*1024*1024"));
assert.ok(studio.includes('sort((a,b)=>trackIndex(a.trackId)-trackIndex(b.trackId)||a.start-b.start)'));

const studioCore=readFileSync("site/assets/plan-studio-core.js","utf8");
new Script(studioCore,{filename:"site/assets/plan-studio-core.js"});
for(const name of ["normalizeKeyframes","keyframeValue","animatedClip","splitClipKeyframes","leftTrim","snapTime","planTransitionOverlap","rippleShiftClips","rippleShiftMarkers"]) {
  assert.ok(studioCore.includes("function "+name+"("),"Missing tested Studio core function: "+name);
}
assert.ok(existsSync("scripts/test-studio-core.mjs"));
assert.ok(existsSync("scripts/test-studio-browser.mjs"));
assert.ok(existsSync("scripts/test-studio-pro.mjs"));
const proEngine=readFileSync("site/assets/plan-studio-pro.js","utf8");
new Script(proEngine,{filename:"site/assets/plan-studio-pro.js"});
assert.ok(readFileSync("site/studio.html","utf8").includes("plan-studio-pro.js"),"Studio must load Pro engine");
assert.ok(readFileSync("site/studio.html","utf8").includes("data-tab=\"pro\""),"Studio must expose Pro tools tab");
assert.ok(readFileSync("site/studio.html","utf8").includes("plan-studio-pro.css"),"Studio must load Pro styles");
assert.ok(readFileSync("site/studio.html","utf8").includes("mediabunny.bundle.js"),"Studio must load the offline MP4 bundle");
assert.ok(existsSync("site/assets/plan-muxer-entry.js"));
assert.ok(existsSync("site/assets/mediabunny.bundle.js"),"CI must bundle Mediabunny before validation");
assert.ok(proEngine.includes("async function renderOfflineMp4("),"Pro engine must expose offline H.264 MP4 rendering");
assert.ok(proEngine.includes("new Mp4OutputFormat()")&&proEngine.includes('codec:"avc"'),"Offline MP4 export must mux AVC video into MP4");
assert.ok(proEngine.includes("getEncodableVideoCodecs"),"H.264 export must check runtime encoder support");
assert.ok(proEngine.includes("new AudioBufferSource({codec:"), "Offline render must support an AAC audio source when available");
const workflowText=readFileSync(".github/workflows/pages.yml","utf8");
assert.ok(workflowText.includes("mediabunny@1.66.5")&&workflowText.includes("mediabunny.bundle.js"),"Pages workflow must build the browser MP4 bundle");

assert.ok(readFileSync(".github/workflows/pages.yml","utf8").includes("node --test scripts/test-studio-pro.mjs"),"Deploy must run Pro unit tests");

const pagesWorkflow=readFileSync(".github/workflows/pages.yml","utf8");
assert.ok(pagesWorkflow.includes("node --test scripts/test-studio-core.mjs"));
assert.ok(pagesWorkflow.includes("node scripts/test-studio-browser.mjs"));

const themeCss=readFileSync("site/assets/plan-theme.css","utf8");
const themeJs=readFileSync("site/assets/plan-theme.js","utf8");
assert.ok(themeCss.includes('html[data-plan-theme="light"]'));
assert.ok(themeCss.includes('html[data-plan-theme="dark"]'));
new Script(themeJs,{filename:"site/assets/plan-theme.js"});
for(const page of ["site/index.html","site/upload.html","site/view.html","site/cloud.html","site/studio.html"]){
  const source=readFileSync(page,"utf8");
  assert.ok(source.includes("./assets/plan-theme.css"),page+" must load shared theme CSS");
  assert.ok(source.includes("./assets/plan-theme.js"),page+" must load shared theme JS");
}
console.log("PLAN validation passed: RTL pages, editor and media logic, waveform/keyframe/timeline helpers, cloud Worker and shared themes.");

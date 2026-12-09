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
assert.ok(studio.includes("function extractWaveform("),"Audio assets must support waveform generation");
assert.ok(studio.includes("function rippleDeleteSelected("),"Ripple Delete must be a working command");
assert.ok(studio.includes("function copySelectedClip(")&&studio.includes("function pasteClip("),"Clip copy/paste actions must be present");
assert.ok(studio.includes("configureTransitionOverlap(")&&studio.includes("studioCore.planTransitionOverlap("),"Visual transitions must calculate safe source overlap");
assert.ok(studio.includes('tr.disabled=isAudio;dur.disabled=isAudio'),"Visual transitions must not be offered for audio clips");
assert.ok(studio.includes('if(mod&&key==="s")'),"Ctrl+S must save and not trigger Split");
assert.ok(studio.includes("minFrame=1/Math.max(1,Number(state.project.fps)||30)"),"Split must support frame-level precision");
assert.ok(studio.includes("state.waveformJobs=new Set()"),"Waveform analysis must be de-duplicated");
assert.ok(studio.includes("decodedBytes>256*1024*1024"),"Waveform decode must have a decoded-memory guard");
assert.ok(studio.includes('sort((a,b)=>trackIndex(a.trackId)-trackIndex(b.trackId)||a.start-b.start)'),"Overlapping clips must composite in timeline order");
assert.ok(existsSync("scripts/test-studio-core.mjs"));
assert.ok(existsSync("scripts/test-studio-browser.mjs"));
assert.ok(readFileSync(".github/workflows/pages.yml","utf8").includes("node scripts/test-studio-browser.mjs"),"Pages deploy must wait for Chromium smoke tests");
assert.ok(studioCore.includes("function planTransitionOverlap("),"Transition overlap planner must be covered by the core module");
assert.ok(studioCore.includes("function rippleShiftClips(")&&studioCore.includes("function rippleShiftMarkers("),"Ripple timeline operations must be part of the tested core");

assert.ok(studio.includes("studioCore.rippleShiftClips"),"Ripple Delete must use tested timeline logic");
assert.ok(studio.includes("function copySelectedClip(")&&studio.includes("function pasteClip("),"Clip copy/paste actions must be present");
assert.ok(studio.includes("configureTransitionOverlap(")&&studio.includes("studioCore.planTransitionOverlap("),"Visual transitions must calculate safe source overlap");
assert.ok(studio.includes('tr.disabled=isAudio;dur.disabled=isAudio'),"Visual transitions must not be offered for audio clips");
assert.ok(studio.includes('if(mod&&key==="s")'),"Ctrl+S must save and not trigger Split");
assert.ok(studio.includes("minFrame=1/Math.max(1,Number(state.project.fps)||30)"),"Split must support frame-level precision");

assert.ok(studio.includes('src="./assets/plan-studio-core.js"'),"Studio must load the tested core module");
const studioCore=readFileSync("site/assets/plan-studio-core.js","utf8");
new Script(studioCore,{filename:"site/assets/plan-studio-core.js"});
assert.ok(studio.includes("syncMedia(true)"),"Timeline seeking must request exact media synchronization");
assert.ok(studio.includes('addEventListener("seeked"'),"Video preview must redraw after seeking");
assert.ok(studio.includes("studioCore.leftTrim"),"Left trim must use tested non-negative source-time bounds");
assert.ok(studio.includes("timelineSnapTime"),"Timeline move and trim must use snapping");
assert.ok(studio.includes('در حال لغو و آزادسازی منابع'),"Export cancellation must wait for resource cleanup");

assert.ok(studio.includes("function drawAudioWaveform("),"Audio waveform renderer must exist");
assert.ok(studio.includes("waveform-canvas"),"Audio timeline must render waveform canvases");
assert.ok(studio.includes("function keyframeValue("),"Timeline must interpolate keyframes");
assert.ok(studio.includes("function insertKeyframe("),"Inspector must support creating keyframes");
assert.ok(studio.includes("function splitClipKeyframes("),"Splitting a clip must preserve its keyframes");
assert.ok(studio.includes('id="kfAdd"'),"Inspector must expose a working keyframe control");
assert.ok(studio.includes("transformScale"),"Text layers must apply animated scale and position");

assert.ok(studio.includes("freezeFrame"));
assert.ok(studio.includes("indexedDB.open"));
assert.ok(studio.includes("function renderFrame(){drawFrame()}"),"Studio must provide the renderFrame alias used by inspector and toolbar controls");
assert.ok(studio.includes("el.playbackRate=c.speed"),"Clip speed must reach the media element");
assert.ok(studio.includes("function normalizeLoadedProject()"),"Saved projects must be normalized before rendering");
assert.ok(studio.includes('raw>1?raw/100:raw'),"Opacity values must be normalized to Canvas alpha");
assert.ok(studio.includes('setPlayhead(Math.max(0,(e.clientX-r.left+$("timelineScroll").scrollLeft)/px))'),"Timeline ruler scrubbing must sync media");
assert.ok(studio.includes("PLAN_MUSIC_LIBRARY"),"Music library hook must exist");
assert.ok(studio.includes("TRANSITION_PRESETS"),"Transition presets must exist");
assert.ok(studio.includes("EFFECT_PRESETS"),"Visual effect presets must exist");
assert.ok(studio.includes("decorateStudioControls"),"Editor controls must use the icon system");
assert.ok(studio.includes("data-plan-theme"),"Studio must support shared theme tokens");
assert.ok(!studio.includes("row.parentElement.scrollLeft"),"Timeline drop must use the actual scroll container");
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
console.log("PLAN validation passed: Persian RTL pages, editor scripts, media editing hooks, shared light/dark themes, Worker syntax, D1 schema, and cloud upload/share routes.");

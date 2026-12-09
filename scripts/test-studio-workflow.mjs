import test from "node:test";
import assert from "node:assert/strict";
import wf from "../site/assets/plan-studio-workflow.js";
test("beat grid uses BPM and subdivisions",()=>{assert.deepEqual(wf.beatGridTimes(3,120,1,0),[0,.5,1,1.5,2,2.5,3]);assert.deepEqual(wf.beatGridTimes(1,120,2,0),[0,.25,.5,.75,1])});
test("beat grid clamps tempo and caps output count",()=>{const x=wf.beatGridTimes(1000,900,1,0);assert.equal(x.length,240);assert.equal(x[1]-x[0],.2)});
test("preflight reports missing assets, bad time ranges and source overruns",()=>{const r=wf.validateProject({aspect:"9:16",tracks:[{id:"V1"}],clips:[{id:"broken",assetId:"missing",trackId:"V1",start:-1,duration:0},{id:"fine",assetId:"v",trackId:"V1",start:0,duration:3,sourceIn:0,sourceOut:9}]},new Map([["v",{id:"v",type:"video",duration:5}]]));assert.ok(r.errors.some(x=>x.code==="missing-media"));assert.ok(r.errors.some(x=>x.code==="invalid-start"));assert.ok(r.errors.some(x=>x.code==="invalid-duration"));assert.ok(r.warnings.some(x=>x.code==="source-overrun"));assert.equal(r.ok,false)});
test("preflight keeps valid clips and identifies unused assets",()=>{const r=wf.validateProject({aspect:"9:16",tracks:[{id:"V1"},{id:"T1"}],clips:[{id:"v",assetId:"v",trackId:"V1",start:0,duration:3,sourceIn:0,sourceOut:3},{id:"t",trackId:"T1",start:0,duration:2,text:"عنوان"}]},new Map([["v",{id:"v",type:"video",duration:3}],["unused",{id:"unused",type:"audio",duration:2}]]));assert.equal(r.ok,true);assert.ok(r.info.some(x=>x.code==="unused-media"))});
test("caption styling preserves original text and timing",()=>{const c={id:"x",text:"سلام",start:4,opacity:80},n=wf.applyTextStyle(c,wf.CAPTION_STYLES.cinematic);assert.equal(n.fontSize,46);assert.equal(n.position,"bottom");assert.equal(n.text,"سلام");assert.equal(n.start,4);assert.equal(c.fontSize,undefined)});
test("output presets use supported project aspect ratios",()=>{assert.deepEqual(wf.OUTPUT_PRESETS.map(x=>x.aspect),["9:16","16:9","1:1","4:5"]);assert.ok(wf.OUTPUT_PRESETS.every(x=>x.quality===1080))});

test("association event pack defines a complete 45-second vertical editorial blueprint",()=>{
 const pack=wf.buildAssociationEventBlueprint();
 assert.equal(pack.duration,45);
 assert.equal(pack.aspect,"9:16");
 assert.equal(pack.quality,1080);
 assert.equal(pack.fps,30);
 assert.equal(pack.markers.length,7);
 assert.equal(pack.titles.length,6);
 assert.equal(pack.shots.length,6);
 assert.equal(pack.shots[0].start,0);
 assert.equal(pack.shots.at(-1).end,45);
 assert.ok(pack.shots.every((shot,index)=>index===0||Math.abs(shot.start-pack.shots[index-1].end)<1e-9));
 assert.ok(pack.titles.every(title=>title.start>=0&&title.start+title.duration<=pack.duration));
 assert.ok(pack.brief.includes("فوتیج واقعی ندارد"));
});
test("association blueprint is returned as an independent copy",()=>{
 const first=wf.buildAssociationEventBlueprint();
 first.markers[0].label="mutated";
 const second=wf.buildAssociationEventBlueprint();
 assert.notEqual(second.markers[0].label,"mutated");
});

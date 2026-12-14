import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require=createRequire(import.meta.url);
const core=require("../site/assets/plan-studio-core.js");

test("normalizes keyframes, sorts them, deduplicates timestamps and rejects invalid points",()=>{
 const normalized=core.normalizeKeyframes({
  opacity:[
   {time:2,value:40,interpolation:"linear"},
   {time:1,value:20},
   {time:1,value:25,interpolation:"hold"},
   {time:NaN,value:30},
   null,
   {time:5,value:10},
   {time:0,value:100}
  ],
  unknown:[{time:0,value:1}],
  scale:[{time:-1,value:1},{time:1,value:2}]
 },3);
 assert.deepEqual(normalized.opacity,[
  {time:0,value:100,interpolation:"ease"},
  {time:1,value:25,interpolation:"hold"},
  {time:2,value:40,interpolation:"linear"}
 ]);
 assert.deepEqual(normalized.scale,[{time:1,value:2,interpolation:"ease"}]);
 assert.equal("unknown" in normalized,false);
});

test("interpolates eased, linear and hold keyframes deterministically",()=>{
 const clip={keyframes:{opacity:[
  {time:0,value:0,interpolation:"linear"},
  {time:10,value:100,interpolation:"linear"}
 ]}};
 assert.equal(core.keyframeValue(clip,"opacity",5,0),50);
 clip.keyframes.opacity[0].interpolation="ease";
 assert.equal(core.keyframeValue(clip,"opacity",5,0),50);
 assert.ok(Math.abs(core.keyframeValue(clip,"opacity",2.5,0)-15.625)<1e-8);
 clip.keyframes.opacity[0].interpolation="hold";
 assert.equal(core.keyframeValue(clip,"opacity",5,0),0);
 assert.equal(core.keyframeValue(clip,"opacity",12,0),100);
 assert.equal(core.keyframeValue(clip,"volume",5,.75),.75);
});

test("animated clip evaluates keyframes relative to its timeline start",()=>{
 const clip={start:8,duration:4,opacity:100,keyframes:{opacity:[
  {time:0,value:100,interpolation:"linear"},
  {time:4,value:0,interpolation:"linear"}
 ]}};
 assert.equal(core.animatedClip(clip,8).opacity,100);
 assert.equal(core.animatedClip(clip,10).opacity,50);
 assert.equal(core.animatedClip(clip,12).opacity,0);
 assert.equal(clip.opacity,100,"evaluation must not mutate source clip");
});

test("splitting a clip preserves animated value and rebases right-side keyframes",()=>{
 const source={opacity:100,keyframes:{opacity:[
  {time:0,value:100,interpolation:"linear"},
  {time:2,value:50,interpolation:"linear"},
  {time:4,value:0,interpolation:"ease"}
 ]}};
 const left={duration:2},right={duration:2};
 core.splitClipKeyframes(source,left,right,2);
 assert.equal(core.keyframeValue(left,"opacity",2,100),50);
 assert.equal(core.keyframeValue(right,"opacity",0,100),50);
 assert.equal(core.keyframeValue(right,"opacity",2,100),0);
 assert.deepEqual(right.keyframes.opacity.map(frame=>frame.time),[0,2]);
});

test("left trim never creates negative source time or violates minimum duration",()=>{
 const noHeadroom=core.leftTrim({start:10,sourceIn:0,duration:5,speed:1},-3,.2);
 assert.deepEqual(noHeadroom,{delta:0,start:10,sourceIn:0,duration:5});
 const trimmed=core.leftTrim({start:10,sourceIn:5,duration:5,speed:2},-8,.2);
 assert.deepEqual(trimmed,{delta:-2.5,start:7.5,sourceIn:0,duration:7.5});
 const min=core.leftTrim({start:0,sourceIn:0,duration:1,speed:1},10,.2);
 assert.equal(min.duration,.2);
 assert.ok(min.start>=0&&min.sourceIn>=0);
});

test("snap chooses the nearest point only inside tolerance",()=>{
 assert.equal(core.snapTime(4.96,[0,5,8],.05),5);
 assert.equal(core.snapTime(4.94,[0,5,8],.05),4.94);
 assert.equal(core.snapTime(2.01,[2,2.02],.03),2,"equidistant snap points prefer the first timeline marker");
});

console.log("PLAN Studio core tests: 8 scenarios passed.");

test("ripple delete shifts later clips across tracks and removes marks inside the gap",()=>{
 const clips=[
  {id:"removed",trackId:"V1",start:4,duration:3},
  {id:"before",trackId:"A1",start:1,duration:8},
  {id:"later-video",trackId:"V1",start:8,duration:2},
  {id:"later-audio",trackId:"A2",start:10,duration:1}
 ];
 const shifted=core.rippleShiftClips(clips.filter(c=>c.id!=="removed"),4,3);
 assert.deepEqual(shifted.map(c=>c.start),[1,5,7]);
 assert.deepEqual(clips.map(c=>c.start),[4,1,8,10],"ripple operation must not mutate project source data");
 const markers=core.rippleShiftMarkers([{time:2,label:"A"},{time:5,label:"inside"},{time:9,label:"B"}],4,3);
 assert.deepEqual(markers,[{time:2,label:"A"},{time:6,label:"B"}]);
});

test("plans real transitions only when adjacent media has safe overlap handles",()=>{
 assert.deepEqual(core.planTransitionOverlap({previousStart:0,previousDuration:4,incomingStart:4,requested:.65,mediaType:"image"}),{existing:0,added:.65,overlap:.65,gap:0,capacity:Number.POSITIVE_INFINITY});
 const video=core.planTransitionOverlap({previousStart:0,previousDuration:4,incomingStart:4,requested:.65,mediaType:"video",mediaDuration:10,sourceOut:9.25,speed:1.5});
 assert.equal(video.added,.5);
 assert.equal(video.overlap,.5);
 assert.equal(core.planTransitionOverlap({previousStart:0,previousDuration:4,incomingStart:4,requested:.65,mediaType:"video",mediaDuration:4,sourceOut:4,speed:1}).overlap,0);
 assert.equal(core.planTransitionOverlap({previousStart:0,previousDuration:5,incomingStart:4,requested:.5,mediaType:"video",mediaDuration:10,sourceOut:10,speed:1}).overlap,1);
 const stillGap=core.planTransitionOverlap({previousStart:0,previousDuration:3,incomingStart:4,requested:.5,mediaType:"image"});
 assert.equal(stillGap.added,1.5,"a still image can extend across the gap and provide the requested transition handle");
 assert.equal(stillGap.overlap,.5);
 const videoGap=core.planTransitionOverlap({previousStart:0,previousDuration:3,incomingStart:4,requested:.5,mediaType:"video",mediaDuration:5,sourceOut:3.8,speed:1});
 assert.ok(Math.abs(videoGap.overlap-.2)<1e-8,"video overlap must account for the one-second gap and remaining source handle");
 assert.equal(core.planTransitionOverlap({previousStart:0,previousDuration:3,incomingStart:4,requested:.5,mediaType:"video",mediaDuration:3.8,sourceOut:3.8,speed:1}).overlap,0,"a video with no tail handles cannot invent frames");
});

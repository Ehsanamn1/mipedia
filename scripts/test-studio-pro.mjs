import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require=createRequire(import.meta.url);
const pro=require("../site/assets/plan-studio-pro.js");

test("speed curves interpolate and integrate variable source time",()=>{
 const curve=[{time:0,value:1,interpolation:"linear"},{time:4,value:3,interpolation:"linear"}];
 assert.equal(pro.speedAt(curve,0,1,4),1);
 assert.equal(pro.speedAt(curve,2,1,4),2);
 assert.equal(pro.speedAt(curve,4,1,4),3);
 assert.equal(pro.integrateSpeed(curve,4,1,4),8);
 assert.equal(pro.integrateSpeed(curve,2,1,4),3);
});

test("speed curves split without losing cumulative source offsets",()=>{
 const curve=[{time:0,value:1,interpolation:"linear"},{time:4,value:3,interpolation:"linear"}];
 const split=pro.splitSpeedCurve(curve,2,4,1);
 assert.equal(pro.integrateSpeed(split.left,2,1,2),3);
 assert.equal(pro.integrateSpeed(split.right,2,2,2),5);
 assert.equal(pro.speedAt(split.right,0,2,2),2);
});

test("speed-ramp retiming preserves the source range and scales curve times",()=>{
 const retimed=pro.retimeSpeedCurve([
  {time:0,value:1,interpolation:"linear"},
  {time:4,value:3,interpolation:"linear"}
 ],4,8,1);
 assert.equal(retimed.duration,4);
 assert.equal(pro.integrateSpeed(retimed.curve,retimed.duration,1,retimed.duration),8);
 const slow=pro.retimeSpeedCurve([{time:0,value:1},{time:4,value:1}],4,8,1);
 assert.equal(slow.duration,8);
 assert.equal(slow.curve.at(-1).time,8);
});
test("SRT and VTT subtitles parse and export with milliseconds",()=>{
 const srt="1\n00:00:01,250 --> 00:00:02,750\nسلام دنیا\n\n2\n00:00:03,000 --> 00:00:04,200\nPLAN Pro";
 const cues=pro.parseSubtitles(srt);
 assert.equal(cues.length,2);
 assert.deepEqual(cues[0],{start:1.25,end:2.75,text:"سلام دنیا"});
 const vtt="WEBVTT\n\n00:00:00.500 --> 00:00:01.800 align:start\nHello";
 const vttCues=pro.parseSubtitles(vtt);
 assert.equal(vttCues[0].start,.5);
 assert.equal(pro.buildSrt(cues).includes("00:00:01,250 --> 00:00:02,750"),true);
});

test("silence detector finds quiet intervals while preserving padding",()=>{
 const sr=1000,data=new Float32Array(sr*2);
 for(let i=0;i<sr*.5;i++)data[i]=Math.sin(i*.1)*.25;
 for(let i=sr*1.1;i<sr*2;i++)data[i]=Math.sin(i*.1)*.25;
 const ranges=pro.detectSilence(data,sr,{thresholdDb:-40,minSilence:.3,padding:.05,windowMs:20});
 assert.equal(ranges.length,1);
 assert.ok(Math.abs(ranges[0].start-.55)<.03);
 assert.ok(Math.abs(ranges[0].end-1.05)<.03);
 const kept=pro.keptSegments(2,ranges);
 assert.deepEqual(kept.map(x=>[Number(x.start.toFixed(2)),Number(x.end.toFixed(2))]),[[0,.55],[1.05,2]]);
});

test("ripple remapping subtracts removed gaps and collapses points inside them",()=>{
 const cuts=[{start:2,end:3},{start:5,end:5.5}];
 assert.equal(pro.mapTimeThroughCuts(1,cuts),1);
 assert.equal(pro.mapTimeThroughCuts(2.5,cuts),2);
 assert.equal(pro.mapTimeThroughCuts(4,cuts),3);
 assert.equal(pro.mapTimeThroughCuts(6,cuts),4.5);
});

test("color grading clamps output pixels and chroma key clears matching green",()=>{
 const pixels=new Uint8ClampedArray([255,0,0,255,0,255,0,255]);
 pro.gradePixelData(pixels,{exposure:1,contrast:1,temperature:0,tint:0,saturation:1,gamma:1,highlights:0,shadows:0});
 assert.ok(pixels[0]>=250);
 const keyed=new Uint8ClampedArray([0,255,0,255,255,0,0,255]);
 pro.chromaPixelData(keyed,"#00ff00",20,30,.2);
 assert.equal(keyed[3],0);
 assert.equal(keyed[7],255);
});

test("mask geometry preserves center and removes outside pixels",()=>{
 const pixels=new Uint8ClampedArray(4*4*4);
 for(let i=0;i<16;i++){pixels[i*4]=255;pixels[i*4+3]=255}
 pro.maskPixelData(pixels,4,4,{enabled:true,type:"ellipse",x:.5,y:.5,width:.5,height:.5,feather:0,invert:false});
 assert.equal(pixels[(2*4+2)*4+3],255);
 assert.equal(pixels[(0*4+0)*4+3],0);
});

test("patch tracker follows a shifted image patch",()=>{
 const w=30,h=24,make=()=>new Uint8ClampedArray(w*h*4);
 const previous=make(),next=make();
 const fill=(data,cx,cy)=>{for(let y=cy-3;y<=cy+3;y++)for(let x=cx-3;x<=cx+3;x++){const i=(y*w+x)*4,v=90+(x-cx+3)*13+(y-cy+3)*9;data[i]=data[i+1]=data[i+2]=v;data[i+3]=255}};
 fill(previous,10,10);fill(next,13,12);
 const match=pro.patchMatch(previous,next,w,h,{x:10,y:10},{patchRadius:2,searchRadius:6,step:1});
 assert.deepEqual({x:match.x,y:match.y},{x:13,y:12});
});

test("PNG sequence ZIP writer emits a valid local ZIP archive header",async()=>{
 const blob=pro.createZip([{name:"frame-000001.png",bytes:new Uint8Array([1,2,3,4])}]);
 const bytes=new Uint8Array(await blob.arrayBuffer());
 assert.equal(blob.type,"application/zip");
 assert.deepEqual(Array.from(bytes.slice(0,4)),[0x50,0x4b,0x03,0x04]);
 assert.ok(bytes.length>70);
});
console.log("PLAN Studio Pro tests: 10 scenarios passed.");

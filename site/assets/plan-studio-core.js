(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.PLANStudioCore=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const PROPERTIES=["opacity","scale","x","y","volume"];
  const finite=(value,fallback)=>value===null||value===undefined||value===""?fallback:Number.isFinite(Number(value))?Number(value):fallback;
  function normalizeKeyframes(input,duration){
    const limit=Math.max(.05,finite(duration,.05)),result={};
    for(const property of PROPERTIES){
      const incoming=Array.isArray(input&&input[property])?input[property]:[];
      const valid=incoming.map((frame,index)=>({
        time:finite(frame&&frame.time,NaN),
        value:finite(frame&&frame.value,NaN),
        interpolation:["linear","hold","ease"].includes(frame&&frame.interpolation)?frame.interpolation:"ease",
        _index:index
      })).filter(frame=>Number.isFinite(frame.time)&&Number.isFinite(frame.value)&&frame.time>=0&&frame.time<=limit+.001)
        .sort((a,b)=>a.time-b.time||a._index-b._index);
      const deduped=[];
      for(const frame of valid){
        const clean={time:Math.min(limit,frame.time),value:frame.value,interpolation:frame.interpolation};
        if(deduped.length&&Math.abs(deduped[deduped.length-1].time-clean.time)<.0001)deduped[deduped.length-1]=clean;
        else deduped.push(clean);
      }
      if(deduped.length)result[property]=deduped;
    }
    return result;
  }
  function keyframeValue(clip,property,localTime,baseValue){
    const frames=clip&&clip.keyframes&&Array.isArray(clip.keyframes[property])?clip.keyframes[property]:[];
    const fallback=finite(baseValue,0);
    if(!frames.length)return fallback;
    const ordered=frames.slice().sort((a,b)=>finite(a.time,0)-finite(b.time,0));
    const time=Math.max(0,finite(localTime,0));
    if(time<finite(ordered[0].time,0))return fallback;
    if(time>=finite(ordered[ordered.length-1].time,0))return finite(ordered[ordered.length-1].value,fallback);
    for(let i=0;i<ordered.length-1;i++){
      const left=ordered[i],right=ordered[i+1],lt=finite(left.time,0),rt=finite(right.time,lt);
      if(time>=lt&&time<=rt){
        const raw=Math.max(0,Math.min(1,(time-lt)/Math.max(.0001,rt-lt)));
        const mode=left.interpolation||"ease";
        const progress=mode==="hold"?0:mode==="linear"?raw:raw*raw*(3-2*raw);
        return finite(left.value,fallback)+(finite(right.value,fallback)-finite(left.value,fallback))*progress;
      }
    }
    return fallback;
  }
  function animatedClip(clip,t){
    const local=Math.max(0,Math.min(finite(clip&&clip.duration,0),finite(t,0)-finite(clip&&clip.start,0)));
    const copy={...clip};
    for(const property of PROPERTIES){
      if(clip&&clip.keyframes&&Array.isArray(clip.keyframes[property])&&clip.keyframes[property].length){
        const base=clip[property]==null?(property==="opacity"?100:property==="scale"||property==="volume"?1:0):clip[property];
        copy[property]=keyframeValue(clip,property,local,base);
      }
    }
    return copy;
  }
  function splitClipKeyframes(source,left,right,splitTime){
    const input=source&&source.keyframes||{};
    left.keyframes={};right.keyframes={};
    for(const property of PROPERTIES){
      const frames=Array.isArray(input[property])?input[property]:[];
      if(!frames.length)continue;
      const base=source[property]==null?(property==="opacity"?100:property==="scale"||property==="volume"?1:0):source[property];
      const value=keyframeValue(source,property,splitTime,base);
      let previous=frames[0];
      for(const frame of frames){if(finite(frame.time,0)<=splitTime)previous=frame;else break}
      const interpolation=previous&&previous.interpolation||"ease";
      left.keyframes[property]=frames.filter(frame=>finite(frame.time,0)<splitTime).map(frame=>({...frame}));
      left.keyframes[property].push({time:splitTime,value,interpolation});
      right.keyframes[property]=[{time:0,value,interpolation},...frames.filter(frame=>finite(frame.time,0)>splitTime).map(frame=>({...frame,time:finite(frame.time,0)-splitTime}))];
    }
  }
  function leftTrim(state,requestedDelta,minDuration){
    const start=Math.max(0,finite(state&&state.start,0));
    const sourceIn=Math.max(0,finite(state&&state.sourceIn,0));
    const duration=Math.max(.05,finite(state&&state.duration,.05));
    const speed=Math.max(.01,finite(state&&state.speed,1));
    const minimum=Math.max(.05,finite(minDuration,.2));
    const lower=Math.max(-start,-sourceIn/speed);
    const upper=Math.max(lower,duration-minimum);
    const delta=Math.max(lower,Math.min(upper,finite(requestedDelta,0)));
    return {
      delta:Object.is(delta,-0)?0:delta,
      start:Math.max(0,start+delta),
      sourceIn:Math.max(0,sourceIn+delta*speed),
      duration:Math.max(minimum,duration-delta)
    };
  }
  function snapTime(time,points,tolerance){
    const target=finite(time,0),limit=Math.max(0,finite(tolerance,0));
    let best=target,bestDistance=limit+Number.EPSILON;
    for(const point of Array.isArray(points)?points:[]){
      const candidate=finite(point,NaN);
      if(!Number.isFinite(candidate))continue;
      const distance=Math.abs(candidate-target);
      if(distance<=bestDistance){best=candidate;bestDistance=distance}
    }
    return best;
  }
  function planTransitionOverlap(input){
    const previousEnd=finite(input&&input.previousStart,0)+Math.max(0,finite(input&&input.previousDuration,0));
    const incomingStart=finite(input&&input.incomingStart,0),requested=Math.max(0,finite(input&&input.requested,0));
    const gap=incomingStart-previousEnd,type=input&&input.mediaType;
    const existing=Math.max(0,-gap);
    const mediaCapacity=type==="image"||type==="text"?Number.POSITIVE_INFINITY:type==="video"?
      Math.max(0,(finite(input.mediaDuration,0)-finite(input.sourceOut,0))/Math.max(.01,finite(input.speed,1))):0;
    const needed=gap>0?gap+requested:Math.max(0,requested-existing);
    const added=Math.min(needed,mediaCapacity);
    const overlap=gap>0?Math.max(0,added-gap):existing+added;
    return {existing,added,overlap,gap,capacity:mediaCapacity};
  }
  function rippleShiftClips(clips,removedStart,removedDuration){
    const start=Math.max(0,finite(removedStart,0)),duration=Math.max(0,finite(removedDuration,0)),end=start+duration;
    return (Array.isArray(clips)?clips:[]).map(clip=>{
      if(!clip||typeof clip!=="object")return clip;
      const at=Math.max(0,finite(clip.start,0));
      return {...clip,start:at>=end-.0001?Math.max(0,at-duration):at};
    });
  }
  function rippleShiftMarkers(markers,removedStart,removedDuration){
    const start=Math.max(0,finite(removedStart,0)),duration=Math.max(0,finite(removedDuration,0)),end=start+duration;
    return (Array.isArray(markers)?markers:[]).filter(marker=>{
      const at=finite(marker&&marker.time,NaN);return Number.isFinite(at)&&(at<=start||at>=end);
    }).map(marker=>({...marker,time:finite(marker.time,0)>=end?Math.max(0,finite(marker.time,0)-duration):finite(marker.time,0)}));
  }
  return Object.freeze({PROPERTIES,normalizeKeyframes,keyframeValue,animatedClip,splitClipKeyframes,leftTrim,snapTime,planTransitionOverlap,rippleShiftClips,rippleShiftMarkers});
});

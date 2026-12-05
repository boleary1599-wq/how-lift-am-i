// 029N experimental melody-sequence matcher.
// Input: arrays of {pitch, start, duration}. Pitch is MIDI; timing is seconds.
// Uses transposition-invariant intervals, contour direction, and relative rhythm.
// This is a research prototype, not a lift verdict or probability.
function features(notes){
 if(!Array.isArray(notes)||notes.length<3)throw Error('At least three notes required');
 const sorted=[...notes].sort((a,b)=>a.start-b.start);
 for(const n of sorted)if(!Number.isFinite(n.pitch)||!Number.isFinite(n.start)||!Number.isFinite(n.duration)||n.duration<=0)throw Error('Invalid note event');
 return sorted.slice(1).map((n,i)=>{
   const p=sorted[i],next=sorted[i+2];
   const interval=n.pitch-p.pitch;
   const io=n.start-p.start;
   const prevIO=i? p.start-sorted[i-1].start:io;
   const rhythm=Math.log2(io/prevIO);
   return {interval,contour:Math.sign(interval),rhythm,durationRatio:n.duration/io};
 });
}
function localCost(a,b){
 const interval=Math.min(1,Math.abs(a.interval-b.interval)/7);
 const contour=a.contour===b.contour?0:1;
 const rhythm=Math.min(1,Math.abs(a.rhythm-b.rhythm)/2);
 const duration=Math.min(1,Math.abs(Math.log2(Math.max(.05,a.durationRatio)/Math.max(.05,b.durationRatio)))/2);
 return .55*interval+.2*contour+.15*rhythm+.1*duration;
}
export function sequenceDistance(query,target){
 const a=features(query),b=features(target);
 let prev=Array(b.length+1).fill(Infinity);prev[0]=0;
 for(let i=1;i<=a.length;i++){
   const row=Array(b.length+1).fill(Infinity);
   for(let j=1;j<=b.length;j++){
     const cost=localCost(a[i-1],b[j-1]);
     row[j]=cost+Math.min(prev[j]+.08,row[j-1]+.08,prev[j-1]);
   }
   prev=row;
 }
 return prev[b.length]/Math.max(a.length,b.length);
}
export function bestLocalMatch(query,target){
 const q=features(query); // validate and determine expected duration
 const qDuration=query.at(-1).start+query.at(-1).duration-query[0].start;
 let best={distance:Infinity};
 for(let start=0;start<target.length-2;start++){
   for(let end=start+3;end<=target.length;end++){
     const candidate=target.slice(start,end);
     if(candidate.length<query.length*.75||candidate.length>query.length*1.25)continue;
     const duration=candidate.at(-1).start+candidate.at(-1).duration-candidate[0].start;
     const ratio=duration/qDuration;
     if(ratio<.65||ratio>1.55)continue;
     const distance=sequenceDistance(query,candidate);
     if(distance<best.distance)best={distance,start,end,tempoRatio:ratio};
   }
 }
 return best;
}

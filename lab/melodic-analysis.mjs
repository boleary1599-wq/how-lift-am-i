// 030A: interpretable melodic comparison. Research tool only; not a verdict.
function ordered(notes){
 if(!Array.isArray(notes)||notes.length<3)throw Error('At least three notes required');
 const sorted=[...notes].sort((a,b)=>a.start-b.start);
 for(const n of sorted)if(!Number.isFinite(n.pitch)||!Number.isFinite(n.start)||!Number.isFinite(n.duration)||n.duration<=0)throw Error('Invalid note event');
 for(let i=1;i<sorted.length;i++)if(sorted[i].start<=sorted[i-1].start)throw Error('Note onsets must be strictly increasing');
 return sorted;
}
function features(notes){
 const sorted=ordered(notes);
 return sorted.slice(1).map((n,i)=>{
  const p=sorted[i],next=sorted[i+2];
  const interval=n.pitch-p.pitch,io=n.start-p.start;
  const prevIO=i?p.start-sorted[i-1].start:io;
  return {interval,contour:Math.sign(interval),rhythm:Math.log2(io/prevIO),durationRatio:n.duration/io};
 });
}
function localCost(a,b){
 const interval=Math.min(1,Math.abs(a.interval-b.interval)/7);
 const contour=a.contour===b.contour?0:1;
 const rhythm=Math.min(1,Math.abs(a.rhythm-b.rhythm)/2);
 const duration=Math.min(1,Math.abs(Math.log2(Math.max(.05,a.durationRatio)/Math.max(.05,b.durationRatio)))/2);
 return .55*interval+.2*contour+.15*rhythm+.1*duration;
}
function dynamicDistance(a,b){
 let prev=Array(b.length+1).fill(Infinity);prev[0]=0;
 for(let i=1;i<=a.length;i++){
  const row=Array(b.length+1).fill(Infinity);
  for(let j=1;j<=b.length;j++){
   row[j]=localCost(a[i-1],b[j-1])+Math.min(prev[j]+.08,row[j-1]+.08,prev[j-1]);
  }
  prev=row;
 }
 return prev[b.length]/Math.max(a.length,b.length);
}
const median=values=>{const a=[...values].sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:null;};
export function compareMelodies(query,target){
 const q=ordered(query),t=ordered(target),a=features(q),b=features(t);
 const n=Math.min(a.length,b.length);
 const intervalErrors=a.slice(0,n).map((x,i)=>Math.abs(x.interval-b[i].interval));
 const contourMatches=a.slice(0,n).filter((x,i)=>x.contour===b[i].contour).length;
 const rhythmErrors=a.slice(0,n).map((x,i)=>Math.abs(x.rhythm-b[i].rhythm));
 const offsets=q.slice(0,Math.min(q.length,t.length)).map((x,i)=>t[i].pitch-x.pitch);
 const transposition=median(offsets);
 const durationQ=q.at(-1).start+q.at(-1).duration-q[0].start;
 const durationT=t.at(-1).start+t.at(-1).duration-t[0].start;
 return {
  distance:dynamicDistance(a,b),
  transpositionSemitones:transposition,
  intervalMatchRate:intervalErrors.length?Number((intervalErrors.filter(x=>x===0).length/intervalErrors.length).toFixed(3)):0,
  meanAbsoluteIntervalError:intervalErrors.length?Number((intervalErrors.reduce((s,x)=>s+x,0)/intervalErrors.length).toFixed(3)):null,
  contourAgreement: n?Number((contourMatches/n).toFixed(3)):0,
  rhythmicLogDistance:rhythmErrors.length?Number((rhythmErrors.reduce((s,x)=>s+x,0)/rhythmErrors.length).toFixed(3)):null,
  durationRatio:Number((durationT/durationQ).toFixed(3)),
  queryNotes:q.length,targetNotes:t.length,
  interpretation:'Intervals are transposition-invariant; rhythm is relative to neighbouring onset spacing. This score is not a probability or a claim of borrowing.'
 };
}
export function sequenceDistance(query,target){
 return compareMelodies(query,target).distance;
}
export function bestLocalMatch(query,target){
 const q=ordered(query),t=ordered(target),qf=features(q);
 const qDuration=q.at(-1).start+q.at(-1).duration-q[0].start;
 let best={distance:Infinity};
 for(let start=0;start<t.length-2;start++){
  for(let end=start+3;end<=t.length;end++){
   const candidate=t.slice(start,end);
   if(candidate.length<q.length*.75||candidate.length>q.length*1.25)continue;
   const duration=candidate.at(-1).start+candidate.at(-1).duration-candidate[0].start;
   const ratio=duration/qDuration;
   if(ratio<.65||ratio>1.55)continue;
   const distance=dynamicDistance(qf,features(candidate));
   if(distance<best.distance)best={distance,start,end,tempoRatio:ratio,comparison:compareMelodies(q,candidate)};
  }
 }
 return best;
}

export const matcherSource="const median="+median.toString()+";"+[ordered,features,localCost,dynamicDistance,compareMelodies,sequenceDistance,bestLocalMatch].map(f=>f.toString()).join('\n')
export const matcherVersion=async()=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(matcherSource)))).map(b=>b.toString(16).padStart(2,'0')).join('')

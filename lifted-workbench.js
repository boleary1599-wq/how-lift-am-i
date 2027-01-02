(function(root){
'use strict';
const MAX_EVENTS=192,MAX_SECONDS=15;
const median=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
function normalize(events){
 if(!Array.isArray(events)||events.length>MAX_EVENTS)throw Error('Use at most 192 notes per passage.');
 let end=-1;
 return events.map(e=>{
  const p=Number(e.pitch),start=Number(e.start),duration=Number(e.duration);
  if(!Number.isInteger(p)||p<0||p>127||!Number.isFinite(start)||start<0||!Number.isFinite(duration)||duration<=0||start<end-0.001)throw Error('Invalid or overlapping note events. Use a monophonic passage.');
  end=start+duration;
  return {pitch:p,start,duration,confidence:Number.isFinite(e.confidence)?e.confidence:null};
 });
}
function framesToEvents(frames,hop=.032){
 const out=[];let group=[];
 function flush(){
  if(group.length>=3){
   const start=group[0].time,stop=group.at(-1).time+hop;
   const p=Math.round(median(group.map(f=>f.midi)));
   if(p>=0&&p<=127)out.push({pitch:p,start,duration:stop-start,confidence:median(group.map(f=>f.confidence))});
  }
  group=[];
 }
 for(const f of frames){
  if(!Number.isFinite(f.time)||f.time<0||!Number.isFinite(f.midi)||f.midi<0||f.midi>127||!Number.isFinite(f.confidence)||f.confidence<0.85||f.confidence>1.000001){flush();continue;}
  if(group.length&&f.time<=group.at(-1).time){flush();continue;}
  if(group.length&&(f.time-group.at(-1).time>hop*1.6||Math.abs(f.midi-median(group.map(x=>x.midi)))>.75))flush();
  group.push(f);
 }
 flush();
 for(let i=0;i+1<out.length;i++)out[i].duration=Math.min(out[i].duration,out[i+1].start-out[i].start);
 return normalize(out.slice(0,MAX_EVENTS));
}
const str=s=>Array.from(s,c=>c.charCodeAt(0));
const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
function vlq(n){if(!Number.isInteger(n)||n<0||n>0x0fffffff)throw Error('Invalid MIDI delta');const b=[n&127];while(n>>=7)b.unshift((n&127)|128);return b}
function encodeMidi(events){
 const notes=normalize(events),track=[0,255,81,3,7,161,32];let prev=0;
 for(const n of notes){
  const start=Math.max(prev,Math.round(n.start*960)),end=Math.max(start+1,Math.round((n.start+n.duration)*960));
  track.push(...vlq(start-prev),0x90,n.pitch,80,...vlq(end-start),0x80,n.pitch,0);prev=end;
 }
 track.push(0,255,47,0);
 return new Uint8Array([...str('MThd'),0,0,0,6,0,0,0,1,1,224,...str('MTrk'),...u32(track.length),...track]);
}
// Strict type-0 monophonic SMF reader. Reject overlapping notes and unsupported divisions.
function parseMidi(bytes){
 const a=new Uint8Array(bytes);let i=0,limit=a.length;
 const need=n=>{if(i+n>limit)throw Error('Truncated MIDI file')};
 const read=()=>{need(1);return a[i++]};
 const number=n=>{let v=0;for(let j=0;j<n;j++)v=v*256+read();return v};
 const tag=()=>String.fromCharCode(read(),read(),read(),read());
 const delta=()=>{let v=0;for(let j=0;j<4;j++){let b=read();v=v*128+(b&127);if(!(b&128))return v}throw Error('Invalid MIDI delta')};
 if(tag()!=='MThd'||number(4)!==6||number(2)!==0||number(2)!==1)throw Error('Use a Standard MIDI type-0, single-track file.');
 const ppq=number(2);if(!ppq||ppq&0x8000)throw Error('Unsupported MIDI timing division');
 if(tag()!=='MTrk')throw Error('Missing MIDI track');
 const len=number(4);if(i+len!==a.length)throw Error('Invalid MIDI track length');limit=i+len;
 let time=0,tempo=500000,running=0,active=null,done=false;const notes=[];
 while(i<limit){
  time+=delta()*tempo/(ppq*1e6);if(time>600)throw Error('Passage exceeds 10 minutes');
  let status=read(),first=null;
  if(status<128){if(!running)throw Error('Invalid running status');first=status;status=running}
  if(status===255){
   running=0;let type=read(),n=delta();need(n);
   if(type===81){if(n!==3)throw Error('Invalid tempo event');tempo=number(3);if(!tempo)throw Error('Invalid tempo');}
   else {if(type===47){if(n!==0||i!==limit)throw Error('Invalid end of track');done=true;}i+=n}
   continue;
  }
  if(status>=240)throw Error('Unsupported MIDI system message');
  running=status;const kind=status&240,channel=status&15,d1=first===null?read():first,d2=kind===192||kind===208?null:read();
  if(d1>127||(d2!==null&&d2>127))throw Error('Invalid MIDI data byte');
  if(kind===144&&d2>0){if(channel===9)throw Error('Percussion channel unsupported');if(active)throw Error('Polyphonic MIDI is unsupported');active={pitch:d1,start:time,channel};}
  else if(kind===128||(kind===144&&d2===0)){
   if(!active||active.pitch!==d1||active.channel!==channel)throw Error('Unmatched MIDI note-off');
   const duration=time-active.start;if(duration<=0)throw Error('Zero-duration MIDI note');
   notes.push({pitch:d1,start:active.start,duration,confidence:null});active=null;
   if(notes.length>MAX_EVENTS)throw Error('Use a MIDI excerpt of no more than 192 notes.');
  }
 }
 if(active||!done)throw Error('Incomplete MIDI track');return normalize(notes);
}
// Interpret actual isolated-stem samples, serialize the inferred notes as MIDI,
// then read the MIDI back before comparison. Never inject fixture reference notes.
function transcribeMidi(samples,sr){
 if(!Number.isFinite(sr)||sr<=0)throw Error('Invalid sample rate');
 const hop=256*Math.max(1,Math.round(sr/8000))/sr;
 const estimated=framesToEvents(root.HowLiftPitch.extractPitch(samples,sr),hop);
 const midi=encodeMidi(estimated);
 return {midi,events:parseMidi(midi)};
}
function compare(a,b,n=8){
 a=normalize(a);b=normalize(b);
 if(!Number.isInteger(n)||n<6||n>12||a.length<n||b.length<n)throw Error('Both passages need at least '+n+' notes.');
 function features(x,i){
  const notes=x.slice(i,i+n),steps=notes.slice(1).map((z,j)=>z.pitch-notes[j].pitch),gaps=notes.slice(1).map((z,j)=>z.start-notes[j].start),total=gaps.reduce((s,v)=>s+v,0);
  return {distinct:new Set(notes.map(z=>z.pitch)).size,steps,contour:steps.map(Math.sign),gaps:gaps.map(v=>v/total),start:notes[0].start,durations:notes.map(z=>z.duration),total};
 }
 const aa=Array.from({length:a.length-n+1},(_,i)=>features(a,i)),bb=Array.from({length:b.length-n+1},(_,i)=>features(b,i));let best,checked=0;
 for(let i=0;i<aa.length;i++)for(let j=0;j<bb.length;j++){
  const x=aa[i],y=bb[j],k=n-1;
  if(x.distinct<3||y.distinct<3)continue;checked++;
  const intervalError=x.steps.reduce((s,v,l)=>s+Math.abs(v-y.steps[l]),0)/k;
  const contourAgreement=x.contour.reduce((s,v,l)=>s+Number(v===y.contour[l]),0)/k;
  const rhythmDistance=x.gaps.reduce((s,v,l)=>s+Math.abs(v-y.gaps[l]),0)/2;
  const patternFlags=[];
  if(new Set(x.steps).size<=2||new Set(y.steps).size<=2)patternFlags.push('limited interval vocabulary');
  if(x.contour.every(v=>v>=0)||x.contour.every(v=>v<=0)||y.contour.every(v=>v>=0)||y.contour.every(v=>v<=0))patternFlags.push('unidirectional contour');
  if(rhythmDistance>0.25)patternFlags.push('substantial onset rhythm difference');
  // Heuristic ordering, not empirical score; report component measurements individually.
  const rank=intervalError/12+(1-contourAgreement)+rhythmDistance;
  if(!best||rank<best.rank)best={rank,intervalError,contourAgreement,rhythmDistance,patternFlags,indexA:i,indexB:j,startA:x.start,startB:y.start,stepsA:x.steps,stepsB:y.steps,tempoRatio:y.total/x.total,transpose:b[j].pitch-a[i].pitch,windowsCompared:0,notes:n};
 }
 if(!best)throw Error("No eligible windows with at least three distinct pitches in each passage.");
 const {rank,...result}=best;result.windowsCompared=checked;return result;
}
// Bounded single-note omission on either side, inspired by gap-tolerant alignment.
// Compare the intervals between retained note onsets, including the net interval
// across a skipped ornament. Penalty is heuristic; this does not replace baseline.
function compareGap(a,b,n=8){
 a=normalize(a);b=normalize(b);
 if(!Number.isInteger(n)||n<6||n>12||a.length<n||b.length<n)throw Error('Both passages need at least '+n+' notes.');
 function variants(seq,allowSkip){
  const out=[];
  for(let i=0;i<=seq.length-n;i++){
   for(let skip=-1;skip<(allowSkip&&i+n<seq.length?n:0);skip++){
    if(skip===0)continue; // never delete the initial anchor
    const notes=seq.slice(i,i+n+(skip>=0?1:0)).filter((_,j)=>j!==skip);
    if(notes.length!==n||new Set(notes.map(z=>z.pitch)).size<3)continue;
    const total=notes.at(-1).start-notes[0].start;
    if(total<=0)continue;
    const steps=notes.slice(1).map((z,j)=>z.pitch-notes[j].pitch);
    const times=notes.map(z=>(z.start-notes[0].start)/total);
    out.push({index:i,skip,steps,times,start:notes[0].start,end:notes.at(-1).start});
   }
  }return out;
 }
 const A=variants(a,true),B=variants(b,true);let best=null,checked=0;
 for(const x of A)for(const y of B){
  if(x.skip>=0&&y.skip>=0)continue;
  let err=0,contour=0,rhythm=0;
  for(let j=0;j<n-1;j++){
   err+=Math.abs(x.steps[j]-y.steps[j]);contour+=Number(Math.sign(x.steps[j])===Math.sign(y.steps[j]));
   rhythm+=Math.abs((x.times[j+1]-x.times[j])-(y.times[j+1]-y.times[j]));
  }
  checked++;
  const intervalError=err/(n-1),contourAgreement=contour/(n-1),rhythmDistance=rhythm/2;
  const gapSide=x.skip>=0?'target':y.skip>=0?'candidate':null;
  const rank=intervalError/12+1-contourAgreement+rhythmDistance+(gapSide?0.15:0);
  if(!best||rank<best.rank-1e-10)best={rank,intervalError,contourAgreement,rhythmDistance,gapSide,skippedIndex:gapSide==='target'?x.index+x.skip:gapSide==='candidate'?y.index+y.skip:null,startA:x.start,startB:y.start,endA:x.end,endB:y.end,notes:n};
 }
 if(!best)throw Error('No eligible gap comparison');
 const {rank,...result}=best;return {...result,windowsCompared:checked};
}
function demoPair(){
 const melody=[61,65,62,69,64,71,68,63].map((pitch,i)=>({pitch,start:i*.5,duration:.15}));
 const variant=melody.map(e=>({...e,pitch:e.pitch+5,start:e.start*1.2,duration:e.duration*1.2}));
 variant.splice(4,0,{pitch:80,start:2.1,duration:.1});
 return {target:encodeMidi(melody),candidate:encodeMidi(variant)};
}
function comparePassages(a,b,n=8){
 let best=null,windows=0,eligible=0;
 for(let passageIndexA=0;passageIndexA<a.length;passageIndexA++)for(let passageIndexB=0;passageIndexB<b.length;passageIndexB++){
  const x=a[passageIndexA],y=b[passageIndexB];
  if(x.length<n||y.length<n)continue;
  let m;try{m=compare(x,y,n)}catch(e){if(e.message.startsWith('No eligible windows'))continue;throw e}
  eligible++;windows+=m.windowsCompared;
  const rank=m.intervalError/12+1-m.contourAgreement+m.rhythmDistance;
  if(!best||rank<best.rank)best={rank,...m,passageIndexA,passageIndexB};
 }
 if(!best)throw Error('No eligible passage pairs');
 const {rank,...result}=best;return {...result,windowsCompared:windows,passagePairsCompared:eligible};
}
function validateReport(r){
 if(!r||r.schema!=='lifted-spock-pattern-v1'||!['audio','midi'].includes(r.inputA)||!['audio','midi'].includes(r.inputB)||typeof r.target!=='string'||typeof r.candidate!=='string'||!r.target.trim()||!r.candidate.trim()||r.target.length>250||r.candidate.length>250)throw Error('Not a recognized Spock report');
 const x=r.result;
 if(!x||!Number.isInteger(x.notes)||x.notes<6||x.notes>12||!Number.isInteger(x.windowsCompared)||x.windowsCompared<1||x.windowsCompared>MAX_EVENTS**2||!Number.isFinite(x.intervalError)||x.intervalError<0||x.intervalError>254||!Number.isFinite(x.contourAgreement)||x.contourAgreement<0||x.contourAgreement>1||!Number.isFinite(x.rhythmDistance)||x.rhythmDistance<0||x.rhythmDistance>1+1e-9||!Number.isFinite(x.startA)||x.startA<0||!Number.isFinite(x.startB)||x.startB<0)throw Error('Invalid Spock metrics');
 return r;
}
function summary(r){const x=validateReport(r).result;return x.notes+'-note windows · mean interval difference '+x.intervalError.toFixed(2)+' semitones · contour agreement '+(100*x.contourAgreement).toFixed(0)+'% · normalized onset-rhythm distance '+x.rhythmDistance.toFixed(3)+' (0 = identical) · '+x.windowsCompared+' windows checked.'}
root.LiftedWorkbench={transcribeMidi,framesToEvents,encodeMidi,parseMidi,compare,compareGap,demoPair,comparePassages,validateReport,summary,MAX_SECONDS};
if(typeof module!=='undefined')module.exports=root.LiftedWorkbench;
})(typeof window!=='undefined'?window:globalThis);

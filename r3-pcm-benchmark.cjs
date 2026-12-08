// R3: deterministic synthetic PCM benchmark of actual production modules.
const {extractPitch}=require('./local-pitch.js');
const {notes,compare}=require('./local-compare.js');
const assert=require('node:assert/strict');
const melody=[60,64,62,67,65,69,63,66,61,68,64,60];
const other=[60,61,62,63,64,65,66,67,68,69,70,71];
function pcm(seq,sr=8000,dur=.32,competing=false){
 const n=Math.round(sr*dur), out=new Float32Array(n*seq.length);
 seq.forEach((p,j)=>{for(let i=0;i<n;i++){const t=i/sr,f=440*2**((p-69)/12);const env=Math.min(1,i/80,(n-i)/80);out[j*n+i]=env*(.35*Math.sin(2*Math.PI*f*t)+(competing?.5*Math.sin(2*Math.PI*110*t):0));}});
 return out;
}
function track(seq,sr,dur,mix){return notes(extractPitch(pcm(seq,sr,dur,mix),sr));}
const a=track(melody,8000,.32,false);
const cases=[['identity',a],['transposed',track(melody.map(p=>p+5),8000,.32,false)],['tempo',track(melody,8000,.48,false)],['unrelated',track(other,8000,.32,false)],['competing bass',track(melody,8000,.32,true)],['44.1kHz',track(melody,44100,.32,false)]];
const report=cases.map(([name,b])=>({name,extracted:b.map(x=>x.pitch),match:compare(a,b)}));
console.log(JSON.stringify(report,null,2));
assert.ok(a.length>=6,'baseline extraction must yield six notes');
assert.equal(report[0].match.distance,0);
assert.ok(report[1].match && report[1].match.distance<.15,'transposition control');
assert.ok(report[2].match && report[2].match.distance<.15,'tempo control');
assert.ok(report[3].match && report[3].match.distance>.15,'unrelated control');
// Competing bass and sample-rate results are diagnostic, not validated acceptance.

assert.deepEqual(report[1].extracted,melody.map(p=>p+5),'R4 exact transposed synthetic note recovery');
assert.ok(report[1].match.distance<.01,'R4 transposition distance improvement');

// R5: amplitude sweep, measure exact sequence recovery via edit distance.
function edit(a,b){let d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));return d[a.length][b.length];}
for(const ratio of [0,.1,.25,.5,.75,1,1.5,2]){const x=pcm(melody);for(let i=0;i<x.length;i++)x[i]+=.35*ratio*Math.sin(2*Math.PI*110*i/8000);const b=notes(extractPitch(x,8000));const pitches=b.map(z=>z.pitch);console.log('R5 '+JSON.stringify({ratio,pitches,editDistance:edit(melody,pitches),match:compare(a,b)}));if(ratio===0)assert.equal(edit(melody,pitches),0);}

// R6 experimental cascaded high-pass, never applied to production automatically.
function hp(x,sr,hz){let y=Float32Array.from(x);const a=Math.exp(-2*Math.PI*hz/sr);for(let pass=0;pass<2;pass++){let prev=0,out=0;for(let i=0;i<y.length;i++){const v=y[i];out=a*(out+v-prev);prev=v;y[i]=out;}}return y;}
for(const seq of [melody,melody.map(p=>p-12)])for(const ratio of [0,.25,.5,1,2]){const x=pcm(seq);for(let i=0;i<x.length;i++)x[i]+=.35*ratio*Math.sin(2*Math.PI*110*i/8000);const results=[0,120,180,240,320].map(hz=>{const p=notes(extractPitch(hz?hp(x,8000,hz):x,8000)).map(z=>z.pitch);return {hz,errors:edit(seq,p),pitches:p};});console.log('R6 '+JSON.stringify({register:seq[0],ratio,results}));if(!ratio)assert.equal(results[0].errors,0);}

// R7: symmetric filter-bank search; choose by matcher rank, never by ground truth.
function bank(x){return [0,120,180,240,320].map(hz=>({hz,notes:notes(extractPitch(hz?hp(x,8000,hz):x,8000))}));}
function bankCompare(a,b){let best=null;for(const x of a)for(const y of b){const m=compare(x.notes,y.notes);if(m&&(!best||m.rank<best.rank))best={...m,targetHz:x.hz,candidateHz:y.hz};}return best;}
const controls=[other,[60,67,60,67,60,67,60,67,60,67,60,67],[60,62,64,65,67,69,71,72,71,69,67,65]];
for(const seq of [melody,melody.map(p=>p-12)]){const target=bank(pcm(seq));for(const ratio of [0,.25,.5,1,2]){for(const [label,candidate] of [['same',seq],...controls.map((s,i)=>['negative'+i,s.map(p=>p+seq[0]-60)])]){const x=pcm(candidate);for(let i=0;i<x.length;i++)x[i]+=.35*ratio*Math.sin(2*Math.PI*110*i/8000);const match=bankCompare(target,bank(x));console.log('R7 '+JSON.stringify({register:seq[0],ratio,label,match}));if(ratio===0&&label==='same')assert.equal(match.distance,0);}}}

// R8: require agreement across distinct target and candidate bands.
function consensus(a,b){const hits=[];for(const x of a)for(const y of b){const m=compare(x.notes,y.notes);if(m&&m.notes>=8&&m.distance<=.10)hits.push({...m,x:x.hz,y:y.hz});}hits.sort((a,b)=>a.rank-b.rank);for(const h of hits){const peers=hits.filter(m=>Math.abs(m.shift-h.shift)<=1&&Math.abs(m.targetStart-h.targetStart)<=.12&&Math.abs(m.candidateStart-h.candidateStart)<=.12&&Math.abs(m.tempoRatio-h.tempoRatio)<=.15);if(new Set(peers.map(m=>m.x)).size>=2&&new Set(peers.map(m=>m.y)).size>=2)return {...h,support:peers.length};}return null;}
let tp=0,fp=0,fn=0,tn=0;for(const seq of [melody,melody.map(p=>p-12)]){const target=bank(pcm(seq));for(const ratio of [0,.25,.5,1,2])for(const [label,candidate] of [['same',seq],...controls.map((s,i)=>['negative'+i,s.map(p=>p+seq[0]-60)])]){const x=pcm(candidate);for(let i=0;i<x.length;i++)x[i]+=.35*ratio*Math.sin(2*Math.PI*110*i/8000);const match=consensus(target,bank(x));if(label==='same'){if(match)tp++;else fn++;}else{if(match)fp++;else tn++;}console.log('R8 '+JSON.stringify({register:seq[0],ratio,label,match}));}}console.log('R8_SUMMARY '+JSON.stringify({tp,fp,fn,tn}));assert.equal(fp,0,'no accepted negative controls');assert.ok(tp>=5,'retain at least five positive controls');

// R9 frozen R8 thresholds; deterministic new melodies and variable durations.
let seed=912026;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function newSeq(){return Array.from({length:12},()=>48+Math.floor(rand()*24));}
let held={tp:0,fp:0,fn:0,tn:0};for(let k=0;k<12;k++){const s=newSeq(),negative=newSeq(),shift=k%2?3:-2;const target=bank(pcm(s));for(const ratio of [0,.25,.5,1])for(const [label,seq] of [['same',s.map(p=>p+shift)],['negative',negative]]){const x=pcm(seq,8000,k%2?.40:.28);for(let i=0;i<x.length;i++)x[i]+=.35*ratio*Math.sin(2*Math.PI*(90+5*k)*i/8000);const m=consensus(target,bank(x));held[label==='same'?(m?'tp':'fn'):(m?'fp':'tn')]++;console.log('R9 '+JSON.stringify({k,ratio,label,match:m}));}}console.log('R9_SUMMARY '+JSON.stringify(held));assert.equal(held.fp,0,'held-out synthetic negatives');assert.ok(held.tp>=24,'held-out positive recall >=50%');

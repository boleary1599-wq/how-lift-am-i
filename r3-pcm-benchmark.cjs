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

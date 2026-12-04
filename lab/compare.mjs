import {readFileSync} from 'node:fs';
import {detect} from './engine.mjs';
function extract(path){const raw=readFileSync(path),out=[];for(let offset=0;offset+1920<=raw.length/2;offset+=4800){const x=Float64Array.from({length:1920},(_,i)=>raw.readInt16LE(2*(offset+i))/32768);out.push(detect(x));}return out}
function distance(a,b){if(!a||!b)return 1;return (1- a.notes.filter(n=>b.notes.includes(n)).length/2);}
function dtw(a,b){let prev=Array(b.length+1).fill(Infinity);prev[0]=0;for(const x of a){let row=Array(b.length+1).fill(Infinity);for(let j=1;j<=b.length;j++)row[j]=distance(x,b[j-1])+Math.min(prev[j],row[j-1],prev[j-1]);prev=row}return prev[b.length]/Math.max(a.length,b.length)}
const [a,b,c]=process.argv.slice(2,5).map(extract);console.log(JSON.stringify({frames:[a.length,b.length,c.length],self:dtw(a,a),sameMovement:dtw(a,b),differentMovement:dtw(a,c)}));
function shift(a,k){return a.map(x=>x?{...x,notes:x.notes.map(n=>n+k)}:null)}
function bestShift(a,b){return Array.from({length:25},(_,i)=>({shift:i-12,distance:dtw(a,shift(b,i-12))})).sort((x,y)=>x.distance-y.distance||Math.abs(x.shift)-Math.abs(y.shift))[0]}
const shifted=bestShift(a,shift(a,5));
if(shifted.distance!==0||shifted.shift!==-5)throw Error('Transposition control failed');
console.log(JSON.stringify({transpositionControl:shifted,sameMovementShift:bestShift(a,b),differentMovementShift:bestShift(a,c)}));

if(process.argv[5]){
 const p=extract(process.argv[5]);
 const result=bestShift(a,p);
 const unshifted=dtw(a,p);
 const negative=bestShift(a,c);
 const pass=result.shift===-5 && result.distance<negative.distance && result.distance<unshifted;
 console.log(JSON.stringify({waveformTransposition:{frames:p.length,expectedShift:-5,...result,unshifted,negativeDistance:negative.distance,pass}}));
 if(!pass)throw Error('Waveform transposition ranking gate failed');
}

if(process.argv.length>6){
 const controls=process.argv.slice(6).map(arg=>{const [label,key,path]=arg.split(':');const frames=extract(path);return {label,expectedShift:Number(key),frames:frames.length,...bestShift(a,frames),unshifted:dtw(a,frames)}});
 const negative=bestShift(a,c).distance;
 console.log(JSON.stringify({robustness029E:{negativeDistance:negative,independentPerformance:bestShift(a,b),controls:controls.map(x=>({...x,pass:x.shift===x.expectedShift&&x.distance<negative}))}}));
}

// 029F: deterministic separately synthesized two-voice musical controls.
if(process.env.ROBUSTNESS_029F==='1'){
 const base=[60,62,64,67,65,64,62,60,64,67,69,67];
 function render(seq,style=0){return seq.map((m,i)=>{const bass=48+[0,0,5,5,7,7,0,0,5,5,7,0][i];const x=Float64Array.from({length:1920},(_,j)=>{const t=j/16000;const f=440*2**((m-69)/12),g=440*2**((bass-69)/12);return .45*Math.sin(2*Math.PI*f*t+style*.7)+.28*Math.sin(2*Math.PI*g*t+style*.3)+style*.08*Math.sin(4*Math.PI*f*t)});return detect(x)})}
 const ref=render(base),other=render(base,1),altered=render(base.map((m,i)=>i===3||i===8?m+2:m),1);
 const negatives=[[67,65,63,61,63,65,67,69,71,69,65,63],[60,60,67,67,69,69,67,65,65,64,64,62],[72,69,65,62,59,62,65,69,72,71,68,65]].map(s=>bestShift(ref,render(s,1)));
 const same=bestShift(ref,other),changed=bestShift(ref,altered),minNegative=Math.min(...negatives.map(x=>x.distance));
 console.log(JSON.stringify({robustness029F:{same,changed,negatives,minNegative,pass:same.shift===0&&same.distance<changed.distance&&changed.distance<minNegative}}));
}

if(process.env.ROBUSTNESS_029F==='1'){
 // Exhaustive local windows with bounded duration ratio and global pitch correction.
 function local(q,t){let best={distance:Infinity};for(let start=0;start<t.length;start++)for(let len=Math.ceil(q.length*.75);len<=Math.floor(q.length*1.75)&&start+len<=t.length;len++){const s=bestShift(q,t.slice(start,start+len));if(s.distance<best.distance)best={...s,start,end:start+len};}return best}
 const motif=[60,63,65,62,67,64,69,65];
 function synth(m,style){const bass=m-12;return detect(Float64Array.from({length:1920},(_,j)=>{const t=j/16000,f=440*2**((m-69)/12),g=440*2**((bass-69)/12);return .45*Math.sin(2*Math.PI*f*t+style*.7)+.28*Math.sin(2*Math.PI*g*t)+style*.07*Math.sin(4*Math.PI*f*t)}))}
 const query=motif.map(m=>synth(m,0));
 const embedded=motif.flatMap((m,i)=>Array(i%2?2:1).fill(m+5));
 const candidates=[{id:'A',notes:[65,67,70,66,68,71,69,72,67,66,70,73,71,68,65,69,67,66]},{id:'B',notes:[72,70,68,71,...embedded,73,70,72]},{id:'C',notes:[62,65,67,64,69,66,70,67,62,65,69,71,68,65,63,66,68,70]}];
 const ranked=candidates.map(c=>({id:c.id,...local(query,c.notes.map(m=>synth(m,1)))})).sort((a,b)=>a.distance-b.distance);
 const winner=ranked[0],pass=winner.id==='B'&&winner.shift===-5&&Math.abs(winner.start-4)<=1&&Math.abs(winner.end-16)<=1&&winner.distance<ranked[1].distance;
 console.log(JSON.stringify({robustness029H:{ranked,expected:{id:'B',shift:-5,start:4,end:16},pass}}));
 if(!pass)throw Error('029H hidden motif ranking/location gate failed');
}

if(process.env.REAL_LOCAL_029I==='1'){
 function localReal(q,t){let best={distance:Infinity};for(let start=0;start<t.length;start++)for(let len=Math.ceil(q.length*.75);len<=Math.floor(q.length*1.75)&&start+len<=t.length;len++){const s=bestShift(q,t.slice(start,start+len));if(s.distance<best.distance)best={...s,start,end:start+len};}return best}
 const query=a.slice(3,23),positive=localReal(query,b),negative=localReal(query,c);
 const margin=negative.distance-positive.distance;
 console.log(JSON.stringify({realLocal029I:{query:[3,23],positive,negative,margin,pass:margin>=0.15&&positive.shift===0}}));
}

if(process.env.ROBUSTNESS_029F==='1'){
 const cases=[];for(const [lo,hi] of [[48,60],[51,63],[53,65],[50,62],[55,67],[52,64],[57,69],[53,65],[48,67],[55,64],[60,61],[60,67]])for(const style of [0,1]){
 const x=Float64Array.from({length:1920},(_,j)=>{const t=j/16000,f=440*2**((hi-69)/12),g=440*2**((lo-69)/12);return .45*Math.sin(2*Math.PI*f*t+style*.7)+.28*Math.sin(2*Math.PI*g*t)+style*.07*Math.sin(4*Math.PI*f*t)});
 const actual=detect(x),expected=[lo,hi];cases.push({expected,style,actual:actual?.notes??null,residual:actual?.residual??null,exact:actual?.notes.join(',')===expected.join(',')});}
 console.log(JSON.stringify({noteAudit029J:{total:cases.length,exact:cases.filter(x=>x.exact).length,cases}}));
}

if(process.env.REAL_LOCAL_029I==='1'){
 // Exploratory upper-voice proxy, not a validated melody extractor.
 const upper=xs=>xs.map(x=>x?Math.max(...x.notes):null);
 function melody(q,t,k){let prev=Array(t.length+1).fill(Infinity);prev[0]=0;for(const x of q){const row=Array(t.length+1).fill(Infinity);for(let j=1;j<=t.length;j++){const y=t[j-1],cost=x===null||y===null?1:Math.min(1,Math.abs(x-y-k)/3);row[j]=cost+Math.min(prev[j],row[j-1],prev[j-1]);}prev=row;}return prev[t.length]/Math.max(q.length,t.length)}
 function search(q,t){let best={distance:Infinity};for(let start=0;start<t.length;start++)for(let len=Math.ceil(q.length*.75);len<=Math.floor(q.length*1.75)&&start+len<=t.length;len++)for(let k=-12;k<=12;k++){const d=melody(q,t.slice(start,start+len),k);if(d<best.distance)best={distance:d,shift:k,start,end:start+len};}return best}
 const q=upper(a.slice(3,23)),positive=search(q,upper(b)),negative=search(q,upper(c));console.log(JSON.stringify({upperVoice029L:{query:q,positive,negative,margin:negative.distance-positive.distance,pass:positive.shift===0&&negative.distance-positive.distance>=.15}}));
}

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

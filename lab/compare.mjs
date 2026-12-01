import {readFileSync} from 'node:fs';
import {detect} from './engine.mjs';
function extract(path){const raw=readFileSync(path),out=[];for(let offset=0;offset+1920<=raw.length/2;offset+=4800){const x=Float64Array.from({length:1920},(_,i)=>raw.readInt16LE(2*(offset+i))/32768);out.push(detect(x));}return out}
function distance(a,b){if(!a||!b)return 1;return (1- a.notes.filter(n=>b.notes.includes(n)).length/2);}
function dtw(a,b){let prev=Array(b.length+1).fill(Infinity);prev[0]=0;for(const x of a){let row=Array(b.length+1).fill(Infinity);for(let j=1;j<=b.length;j++)row[j]=distance(x,b[j-1])+Math.min(prev[j],row[j-1],prev[j-1]);prev=row}return prev[b.length]/Math.max(a.length,b.length)}
const [a,b,c]=process.argv.slice(2).map(extract);console.log(JSON.stringify({frames:[a.length,b.length,c.length],self:dtw(a,a),sameMovement:dtw(a,b),differentMovement:dtw(a,c)}));